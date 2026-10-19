import { CEFR_LEVELS, type Cefr } from "@/data/assessment";
import { LESSONS } from "@/data/vocabulary";
import type { AssessmentResult, ScoredSkill } from "@/lib/assessment-scoring";

export type SavedAttempt = AssessmentResult & { source?: string };
export function assessmentOverview(attempts: SavedAttempt[]) {
  const ordered = [...attempts].sort((a, b) => a.completedAt.localeCompare(b.completedAt));
  const baseline = ordered.find((a) => a.isBaseline) ?? null;
  const latest = ordered.at(-1) ?? null;
  const comparisons = (["vocabulary", "grammar", "listening"] as const).map((skill) => {
    const first = baseline?.skills.find((s) => s.skill === skill);
    const last = latest?.skills.find((s) => s.skill === skill);
    const comparable = Boolean(first && last && baseline && latest && baseline.id !== latest.id && baseline.version === latest.version && first.total === last.total && first.answered === first.total && last.answered === last.total && baseline.source !== "device_import" && latest.source !== "device_import");
    return { skill, baseline: first ?? null, latest: last ?? null, delta: comparable && first && last ? last.percent - first.percent : null };
  });
  return { ordered, baseline, latest, comparisons };
}

export function exerciseLevel(result: AssessmentResult | null, skill: ScoredSkill): Cefr | null {
  const measured = result?.skills.find((s) => s.skill === skill);
  if (!measured || measured.answered === 0) return null;
  return measured.cefr === "Pra-A1" ? "A1" : measured.cefr;
}

export function learningPath(attempts: SavedAttempt[], goals: string[], completed: Set<string>) {
  const { latest } = assessmentOverview(attempts);
  if (!latest) return [];
  const vocab = exerciseLevel(latest, "vocabulary");
  const listening = exerciseLevel(latest, "listening");
  const rank = (level: Cefr) => CEFR_LEVELS.indexOf(level);
  const suggestions = LESSONS.flatMap((lesson) => {
    let reason = "";
    let priority = 3;
    if (lesson.id === "daily-words" && vocab && rank(vocab) < rank("B1")) {
      reason = `Kosakata terakhirmu ${latest.skills.find((s) => s.skill === "vocabulary")?.cefr}; mulai dengan kata dasar.`;
      priority = vocab === "A1" ? 0 : 1;
    }
    if (lesson.id === "silent-syllables" && listening && rank(listening) < rank("B1")) {
      reason = `Mendengarkan terakhirmu ${latest.skills.find((s) => s.skill === "listening")?.cefr}; kenali bentuk bunyi kata.`;
      priority = 2;
    }
    if (lesson.id === "th-sound" && goals.some((g) => ["conversation", "school", "travel", "work"].includes(g))) {
      reason = "Tujuanmu melibatkan komunikasi lisan. Latihan TH adalah latihan dasar, bukan bukti kelemahan pengucapan.";
    }
    if (!reason) return [];
    const context = goals.includes("school") && lesson.id === "daily-words" ? " Kata ‘school’ mendukung tujuan sekolahmu." : goals.includes("travel") && lesson.id === "daily-words" ? " Kata ‘water’ dapat dipakai saat bepergian." : "";
    return [{ lesson, reason: reason + context, priority, completed: completed.has(lesson.id) }];
  });
  return suggestions.sort((a, b) => Number(a.completed) - Number(b.completed) || a.priority - b.priority);
}