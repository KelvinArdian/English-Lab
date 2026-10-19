import { describe, expect, it } from "vitest";
import { buildResult } from "@/lib/assessment-scoring";
import { SCORED_QUESTIONS } from "@/data/assessment";
import { assessmentOverview, exerciseLevel, learningPath } from "@/lib/learning-path";
import { EXERCISES, speakingPrompt } from "@/data/learning-exercises";

const answers = Object.fromEntries(SCORED_QUESTIONS.map((q) => [q.id, q.level === "A1" ? q.answer : (q.answer + 1) % q.options.length]));
const base = buildResult(answers, { isBaseline: true, id: "base", now: new Date("2026-01-01") });
const perfect = buildResult(Object.fromEntries(SCORED_QUESTIONS.map((q) => [q.id, q.answer])), { isBaseline: false, id: "next", now: new Date("2026-02-01") });

describe("personalized learning evidence", () => {
  it("has no recommendations or measured levels without assessment data", () => {
    expect(learningPath([], ["school"], new Set())).toEqual([]);
    expect(exerciseLevel(null, "grammar")).toBeNull();
    expect(assessmentOverview([])).toMatchObject({ baseline: null, latest: null });
  });
  it("prioritizes beginner daily words for A1 vocabulary", () => {
    expect(base.skills.find((s) => s.skill === "vocabulary")?.cefr).toBe("A1");
    const path = learningPath([base], ["school"], new Set());
    expect(path[0]?.lesson.id).toBe("daily-words");
    expect(path[0]?.lesson.level).toBe("Pemula");
  });
  it("uses goals for oral practice and speaking topics", () => {
    expect(learningPath([base], [], new Set()).some((r) => r.lesson.id === "th-sound")).toBe(false);
    expect(learningPath([base], ["work"], new Set()).some((r) => r.lesson.id === "th-sound")).toBe(true);
    expect(speakingPrompt("B2", ["travel"])).not.toEqual(speakingPrompt("B2", ["work"]));
  });
  it("recalculates from latest result, preserving the original baseline", () => {
    const input = [perfect, base];
    expect(assessmentOverview(input).baseline?.id).toBe("base");
    expect(assessmentOverview(input).latest?.id).toBe("next");
    expect(learningPath(input, [], new Set())).toEqual([]);
    expect(input[0]?.id).toBe("next");
  });
  it("marks completed lessons and puts unfinished recommendations first without raising levels", () => {
    const path = learningPath([base], ["school"], new Set(["daily-words"]));
    expect(path[0]?.completed).toBe(false);
    expect(path.find((p) => p.lesson.id === "daily-words")?.completed).toBe(true);
    expect(exerciseLevel(base, "vocabulary")).toBe("A1");
  });
  it("compares real complete same-version quiz scores in percentage points", () => {
    const vocab = assessmentOverview([base, perfect]).comparisons.find((s) => s.skill === "vocabulary");
    expect(vocab?.baseline?.percent).toBe(20);
    expect(vocab?.latest?.percent).toBe(100);
    expect(vocab?.delta).toBe(80);
  });
  it("does not infer change from one attempt, imports or incompatible versions", () => {
    expect(assessmentOverview([base]).comparisons.every((s) => s.delta === null)).toBe(true);
    expect(assessmentOverview([base, { ...perfect, source: "device_import" }]).comparisons.every((s) => s.delta === null)).toBe(true);
    expect(assessmentOverview([base, { ...perfect, version: "v2" }]).comparisons.every((s) => s.delta === null)).toBe(true);
  });
  it("does not label unanswered skills measured or compare partial quizzes", () => {
    const partial = buildResult({ v1: 1 }, { isBaseline: false, id: "partial", now: new Date("2026-03-01") });
    expect(exerciseLevel(partial, "grammar")).toBeNull();
    expect(assessmentOverview([base, partial]).comparisons.every((s) => s.delta === null)).toBe(true);
  });
  it("matches exercise difficulty independently for each measured skill", () => {
    expect(exerciseLevel(base, "listening")).toBe("A1");
    expect(exerciseLevel(perfect, "grammar")).toBe("C1");
    expect(EXERCISES.grammar.A1).not.toEqual(EXERCISES.grammar.C1);
  });
});