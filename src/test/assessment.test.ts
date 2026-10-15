import { describe, expect, it } from "vitest";
import { SCORED_QUESTIONS, GRAMMAR } from "@/data/assessment";
import { estimateCefr, scoreSkill, recommendLessons } from "@/lib/assessment-scoring";
import { loadResults, saveSubmittedAttempt, IncompleteAssessmentError } from "@/lib/assessment-storage";

const mem = () => {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
};
const allCorrect = Object.fromEntries(SCORED_QUESTIONS.map((q) => [q.id, q.answer]));
const allWrong = Object.fromEntries(SCORED_QUESTIONS.map((q) => [q.id, (q.answer + 1) % q.options.length]));

describe("CEFR mapping", () => {
  it("all correct grammar → C1", () => expect(estimateCefr(GRAMMAR, allCorrect)).toBe("C1"));
  it("none correct → Pra-A1", () => expect(estimateCefr(GRAMMAR, allWrong)).toBe("Pra-A1"));
  it("1 of 2 per level passes that level", () => {
    const a = { ...allWrong, g1: 1, g3: 1 };
    expect(estimateCefr(GRAMMAR, a)).toBe("A2");
  });
  it("a failed level stops the run even if higher levels are right", () => {
    const a = { ...allWrong, g1: 1, g9: 0, g10: 1 };
    expect(estimateCefr(GRAMMAR, a)).toBe("A1");
  });
});

describe("scoring", () => {
  it("counts unanswered as incorrect", () => {
    const r = scoreSkill("vocabulary", { v1: 1, v2: 0 });
    expect(r).toMatchObject({ total: 10, answered: 2, correct: 1, incorrect: 9, percent: 10 });
  });
  it("recommends beginner lessons for low results and none for strong ones", () => {
    const store = mem();
    const low = saveSubmittedAttempt({ v1: 0 }, true, store).result;
    expect(recommendLessons(low).length).toBeGreaterThan(0);
    const high = saveSubmittedAttempt(allCorrect, true, store).result;
    expect(recommendLessons(high)).toEqual([]);
  });
});

describe("baseline persistence", () => {
  it("empty storage → no results", () => expect(loadResults(mem())).toEqual([]));
  it("unsubmitted test is not recorded", () => {
    const store = mem();
    expect(() => saveSubmittedAttempt(allCorrect, false, store)).toThrow(IncompleteAssessmentError);
    expect(loadResults(store)).toEqual([]);
  });
  it("submission with no answers is not recorded", () => {
    const store = mem();
    expect(() => saveSubmittedAttempt({}, true, store)).toThrow(IncompleteAssessmentError);
    expect(loadResults(store)).toEqual([]);
  });
  it("first attempt is baseline; retake is appended without overwriting", () => {
    const store = mem();
    const first = saveSubmittedAttempt(allWrong.v1 !== undefined ? { v1: 1 } : {}, true, store, new Date("2026-01-01")).result;
    saveSubmittedAttempt(allCorrect, true, store, new Date("2026-02-01"));
    const all = loadResults(store);
    expect(all).toHaveLength(2);
    expect(all[0]).toEqual(first);
    expect(all[0]!.isBaseline).toBe(true);
    expect(all[1]!.isBaseline).toBe(false);
    expect(all[0]!.version).toBe("v1");
    expect(all[0]!.unassessed[0]!.skill).toBe("speaking");
  });
});
