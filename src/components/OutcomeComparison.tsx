import type { AssessmentResult } from "@/lib/assessment-scoring";
import { compareAssessments } from "@/lib/post-test";
import { SKILL_LABELS } from "@/data/assessment";

export function OutcomeComparison({ baseline, latest }: { baseline: (AssessmentResult & { source?: string }) | null; latest: (AssessmentResult & { source?: string }) | null }) {
  const comparisons = compareAssessments(baseline, latest);
  return <section className="mt-8 border-t pt-6">
    <h2 className="font-display text-2xl">Perbandingan dengan hasil awal</h2>
    <p className="mt-2 text-sm text-muted-foreground">Skor objektif kuis · perubahan dalam poin persentase, bukan persentase peningkatan kemampuan.</p>
    <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{comparisons.map((c) => <article className="rounded-lg border bg-card p-4" key={c.skill}>
      <h3 className="font-semibold">{c.skill === "pronunciation" ? "Pengucapan" : c.skill === "speaking" ? "Berbicara" : SKILL_LABELS[c.skill]}</h3>
      <p className="mt-3 text-sm text-muted-foreground">Awal: {c.baseline ? `${c.baseline.percent}%` : "Belum dinilai"} · Dipilih: {c.latest ? `${c.latest.percent}%` : "Belum dinilai"}</p>
      <p className="mt-2 text-xl font-semibold text-primary">{c.delta === null ? "Tidak tersedia" : `${c.delta > 0 ? "+" : ""}${c.delta} poin`}</p>
      <p className="mt-2 text-xs text-muted-foreground">{c.reason ?? (c.delta !== null && c.delta > 0 ? "Skor kuis lebih tinggi daripada hasil awal." : c.delta === 0 ? "Skor kuis sama dengan hasil awal." : "Skor kuis lebih rendah; tinjau kembali materi keterampilan ini.")}</p>
    </article>)}</div>
    <p className="mt-4 text-sm text-muted-foreground">Formulir setara berdasarkan blueprint dan tingkat soal, belum diuji kesetaraannya secara statistik. Tes ulang dengan soal sama dapat dipengaruhi ingatan.</p>
    <p className="mt-2 text-sm text-muted-foreground">Masukan AI kualitatif tidak masuk perhitungan skor ini. Kenaikan dapat dipengaruhi belajar di luar aplikasi dan kondisi tes, bukan hanya aplikasi.</p>
  </section>;
}