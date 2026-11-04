import { SCORED_QUESTIONS } from "@/data/assessment";
import { POST_SCORED, POST_VERSION } from "@/data/post-assessment";
import type { AssessmentResult, SkillResult } from "./assessment-scoring";

export type PostTestRule = { mode: "days" | "lessons"; days: number; lessons: number };
export const DEFAULT_POST_RULE: PostTestRule = { mode: "days", days: 14, lessons: 3 };
export function assessmentBank(version: string) {
  return version === "v1" ? SCORED_QUESTIONS : version === POST_VERSION ? POST_SCORED : null;
}
export function postTestEligibility(baseline: AssessmentResult | null, rule: PostTestRule, completions: { at: string }[], now: Date) {
  if (!baseline) return { ready: false, reason: "Selesaikan tes penempatan terlebih dahulu." };
  const start = Date.parse(baseline.completedAt);
  if (!assessmentBank(baseline.version) || !Number.isFinite(start)) return { ready: false, reason: "Metode hasil awal tidak dikenali; tes akhir yang sebanding belum tersedia." };
  if (rule.mode === "days") {
    const due = start + rule.days * 86400000;
    return { ready: now.getTime() >= due, reason: `Tersedia mulai ${new Date(due).toLocaleDateString("id-ID")} (${rule.days} hari setelah hasil awal).` };
  }
  const count = completions.filter((c) => Date.parse(c.at) > start && Date.parse(c.at) <= now.getTime()).length;
  return { ready: count >= rule.lessons, reason: `${count}/${rule.lessons} pelajaran selesai setelah tes awal.` };
}
type Saved = AssessmentResult & { source?: string };
export function compareAssessments(baseline: Saved | null, latest: Saved | null) {
  return (["vocabulary", "grammar", "listening", "speaking", "pronunciation"] as const).map((skill) => {
    const first = baseline?.skills.find((s) => s.skill === skill) ?? null;
    const last = latest?.skills.find((s) => s.skill === skill) ?? null;
    let reason: string | null = null;
    if (skill === "speaking" || skill === "pronunciation") reason = "Tidak ada pengukuran objektif yang valid pada kedua tes. Rekaman dan masukan AI bukan skor kemampuan.";
    else if (!baseline || !latest || baseline.id === latest.id) reason = "Perlu hasil awal dan satu hasil tes berikutnya.";
    else if (Date.parse(latest.completedAt) <= Date.parse(baseline.completedAt)) reason = "Hasil pembanding harus sesudah tes awal.";
    else if (baseline.source === "device_import" || latest.source === "device_import") reason = "Hasil impor perangkat tidak diverifikasi ulang.";
    else {
      const a = assessmentBank(baseline.version)?.filter((q) => q.skill === skill);
      const b = assessmentBank(latest.version)?.filter((q) => q.skill === skill);
      if (!a || !b || a.length !== b.length || a.some((q, i) => q.level !== b[i]?.level)) reason = "Metode, blueprint, atau tingkat kesulitan tidak sebanding / tidak dikenali.";
      else if (!valid(first, a.length) || !valid(last, b.length)) reason = "Skor tidak lengkap atau tidak valid untuk keterampilan ini.";
    }
    return { skill, baseline: first, latest: last, delta: !reason && first && last ? last.percent - first.percent : null, reason };
  });
}
function valid(s: SkillResult | null, total: number) {
  return Boolean(s && s.total === total && s.answered === total && Number.isInteger(s.correct) && s.correct >= 0 && s.correct <= total && s.incorrect === total - s.correct && s.percent === Math.round(s.correct / total * 100));
}