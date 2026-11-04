import {
  ASSESSMENT_VERSION,
  CEFR_LEVELS,
  SCORED_QUESTIONS,
  SPEAKING_UNASSESSED_REASON,
  type Cefr,
  type McQuestion,
} from "@/data/assessment";
import { LESSONS, type Lesson } from "@/data/vocabulary";
import { POST_SCORED, POST_VERSION } from "@/data/post-assessment";

export type Answers = Record<string, number | undefined>;
export type CefrEstimate = Cefr | "Pra-A1";
export type ScoredSkill = "vocabulary" | "grammar" | "listening";

export type SkillResult = {
  skill: ScoredSkill;
  total: number;
  answered: number;
  correct: number;
  incorrect: number; // includes unanswered
  percent: number;
  cefr: CefrEstimate;
};

export type AssessmentResult = {
  id: string;
  version: string;
  completedAt: string; // ISO
  isBaseline: boolean;
  questionsAnswered: number;
  skills: SkillResult[];
  unassessed: { skill: "speaking"; reason: string }[];
};

/**
 * Rule: a level is passed when at least half of that level's questions are correct.
 * The estimate is the highest level passed in an unbroken run from A1; none = Pra-A1.
 */
export function estimateCefr(questions: McQuestion[], answers: Answers): CefrEstimate {
  let est: CefrEstimate = "Pra-A1";
  for (const lvl of CEFR_LEVELS) {
    const qs = questions.filter((q) => q.level === lvl);
    if (qs.length === 0) continue;
    const right = qs.filter((q) => answers[q.id] === q.answer).length;
    if (right * 2 >= qs.length) est = lvl;
    else break;
  }
  return est;
}

export function scoreSkill(skill: ScoredSkill, answers: Answers, bank: McQuestion[] = SCORED_QUESTIONS): SkillResult {
  const qs = bank.filter((q) => q.skill === skill);
  const answered = qs.filter((q) => answers[q.id] !== undefined).length;
  const correct = qs.filter((q) => answers[q.id] === q.answer).length;
  return {
    skill,
    total: qs.length,
    answered,
    correct,
    incorrect: qs.length - correct,
    percent: qs.length ? Math.round((correct / qs.length) * 100) : 0,
    cefr: estimateCefr(qs, answers),
  };
}

export function buildResult(answers: Answers, opts: { isBaseline: boolean; now?: Date; id?: string; version?: "v1" | "post-v1" }): AssessmentResult {
  const now = opts.now ?? new Date();
  const skills = (["vocabulary", "grammar", "listening"] as const).map((s) => scoreSkill(s, answers, opts.version === POST_VERSION ? POST_SCORED : SCORED_QUESTIONS));
  return {
    id: opts.id ?? `${now.getTime()}`,
    version: opts.version ?? ASSESSMENT_VERSION,
    completedAt: now.toISOString(),
    isBaseline: opts.isBaseline,
    questionsAnswered: skills.reduce((n, s) => n + s.answered, 0),
    skills,
    unassessed: [{ skill: "speaking", reason: SPEAKING_UNASSESSED_REASON }],
  };
}

const rank = (c: CefrEstimate) => (c === "Pra-A1" ? -1 : CEFR_LEVELS.indexOf(c));

export function strengthsAndWeaknesses(r: AssessmentResult) {
  const sorted = [...r.skills].sort((a, b) => b.percent - a.percent);
  const strengths = sorted.filter((s) => s.percent >= 60);
  const weaknesses = sorted.filter((s) => s.percent < 60).reverse();
  return { strengths, weaknesses, weakest: sorted[sorted.length - 1]! };
}

/** Beginner lessons recommended from actual results. */
export function recommendLessons(r: AssessmentResult): Lesson[] {
  const lowest = Math.min(...r.skills.map((s) => rank(s.cefr)));
  if (lowest >= rank("B1")) return [];
  const ids = new Set<string>(["th-sound"]); // pronunciation is always unassessed → practise core sound
  const byId = Object.fromEntries(r.skills.map((s) => [s.skill, s]));
  if (rank(byId["vocabulary"]!.cefr) < rank("A2")) ids.add("daily-words");
  if (rank(byId["listening"]!.cefr) < rank("B1") || rank(byId["grammar"]!.cefr) < rank("B1")) ids.add("silent-syllables");
  if (rank(byId["vocabulary"]!.cefr) < rank("B1")) ids.add("daily-words");
  return LESSONS.filter((l) => ids.has(l.id));
}
