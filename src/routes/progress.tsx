import { createFileRoute, Link } from "@tanstack/react-router";
import { LESSONS, VOCABULARY, getWord } from "@/data/vocabulary";
import { useProgress } from "@/lib/progress-store";
import { SKILL_LABELS } from "@/data/assessment";
import { assessmentOverview } from "@/lib/learning-path";
import { GOAL_KEYS, GOAL_LABELS } from "@/lib/student-schemas";
import { LearningRecommendations } from "@/components/LearningRecommendations";
import { Button } from "@/components/ui/button";
import { PostTestPanel } from "@/components/PostTestPanel";

export const Route = createFileRoute("/progress")({
  head: () => ({
    meta: [
      { title: "Progres Belajar — PronounceUp" },
      { name: "description", content: "Lihat pelajaran yang selesai, kosakata yang dipelajari, dan riwayat latihanmu." },
      { property: "og:title", content: "Progres Belajar — PronounceUp" },
      { property: "og:description", content: "Pantau perkembangan belajar bahasa Inggrismu." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProgressPage,
});

function ProgressPage() {
  const { reviewed, completedLessons, sessions, mode, error, data } = useProgress();
  if (mode === "loading") return <div className="mx-auto max-w-4xl px-4 py-10 text-muted-foreground">Memuat progres...</div>;
  if (error) return <p role="alert" className="mx-auto max-w-4xl px-4 py-10 text-destructive">{error}</p>;
  const overview = assessmentOverview(data?.attempts ?? []);
  const goals = data?.goals.map((g) => g.goalKey) ?? [];
  const stats = [
    { label: "Pelajaran selesai", value: `${completedLessons.size}/${LESSONS.length}` },
    { label: "Kata dipelajari", value: `${reviewed.size}/${VOCABULARY.length}` },
    { label: "Sesi rekaman", value: String(sessions.length) },
  ];
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="font-display text-4xl text-foreground">Progres Belajar</h1>
      {mode === "guest" ? (
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-accent px-4 py-3 text-sm text-accent-foreground">
          <span>Kamu belum masuk. Data di bawah hanya dari kunjungan ini dan hilang jika halaman dimuat ulang. Masuk untuk menyimpan progres.</span>
          <Link to="/auth" className="btn-primary">Masuk</Link>
        </div>
      ) : (
        <p className="mt-2 text-sm text-muted-foreground">Data tersimpan di akunmu.</p>
      )}
      <section className="mt-8 border-t pt-6">
        <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-display text-2xl">Tujuan belajar</h2><Button variant="outline" asChild><Link to={mode === "guest" ? "/auth" : "/profile"}>Ubah preferensi</Link></Button></div>
        <div className="mt-3 flex flex-wrap gap-2">{GOAL_KEYS.filter((key) => goals.includes(key)).map((key) => <span key={key} className="chip">{GOAL_LABELS[key]}</span>)}</div>
        {!goals.length && <p className="mt-2 text-muted-foreground">Belum ada tujuan belajar tersimpan.</p>}
        {data?.goals.filter((g) => g.note).map((g) => <p key={g.goalKey} className="mt-2 break-words text-sm text-muted-foreground">{g.note}</p>)}
      </section>
      <section className="mt-8 border-t pt-6">
        <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-display text-2xl">Kemampuan yang diukur</h2><Button variant="outline" asChild><Link to="/assessment">{overview.latest ? "Tes ulang" : "Mulai tes"}</Link></Button></div>
        <p className="mt-2 text-sm text-muted-foreground">Perkiraan sementara dari kuis penempatan, bukan sertifikat CEFR. Hasil awal tetap dipertahankan.</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{overview.comparisons.map(({ skill, baseline, latest, delta }) => <article key={skill} className="rounded-lg border bg-card p-5">
          <h3 className="font-semibold">{SKILL_LABELS[skill]}</h3>
          <dl className="mt-3 grid grid-cols-2 gap-3"><div><dt className="text-xs text-muted-foreground">Hasil awal</dt><dd className="mt-1 text-xl font-semibold">{baseline && baseline.answered > 0 ? baseline.cefr : "Belum dinilai"}</dd><dd className="text-sm text-muted-foreground">{baseline ? `${baseline.percent}% · ${baseline.answered}/${baseline.total} dijawab` : "Belum ada hasil"}</dd></div><div><dt className="text-xs text-muted-foreground">Terbaru</dt><dd className="mt-1 text-xl font-semibold text-primary">{latest && latest.answered > 0 ? latest.cefr : "Belum dinilai"}</dd><dd className="text-sm text-muted-foreground">{latest ? `${latest.percent}% · ${latest.answered}/${latest.total} dijawab` : "Belum ada hasil"}</dd></div></dl>
          {latest && latest.answered > 0 && <meter className="score-meter mt-4 w-full" min={0} max={100} value={latest.percent} aria-label={`${SKILL_LABELS[skill]} skor terbaru ${latest.percent}%`}>{latest.percent}%</meter>}
          <p className="mt-3 text-xs text-muted-foreground">{delta === null ? overview.comparisons.find((c) => c.skill === skill)?.reason : `Perubahan dari hasil awal: ${delta > 0 ? "+" : ""}${delta} poin persentase.`}</p>
        </article>)}{["Berbicara", "Pengucapan"].map((label) => <article key={label} className="rounded-lg border border-dashed p-5"><h3 className="font-semibold">{label}</h3><p className="mt-3 text-xl text-muted-foreground">Belum dinilai</p><p className="mt-2 text-sm text-muted-foreground">Belum ada layanan penilaian terhubung. Jumlah rekaman tidak menunjukkan peningkatan kemampuan.</p></article>)}</div>
        <p className="mt-4 text-sm text-muted-foreground">Masukan AI kualitatif: belum tersedia. Rekomendasi menggunakan aturan hasil kuis dan tujuan, bukan analisis AI.</p>
      </section>
      <LearningRecommendations />
      <PostTestPanel />
      <section className="mt-8 border-t pt-6">
        <h2 className="font-display text-2xl">Riwayat skor kuis</h2>
        {overview.ordered.length === 0 ? <p className="mt-3 text-muted-foreground">Belum ada hasil penempatan di akun. Hasil perangkat tersedia di <Link to="/assessment/results" className="text-primary underline">Hasil tes</Link> dan dapat dipindahkan setelah masuk.</p> : <div className="mt-4 overflow-x-auto"><table className="w-full min-w-[620px] text-left text-sm"><caption className="pb-3 text-left text-xs text-muted-foreground">Setiap baris adalah hasil tes tersimpan. Impor perangkat tidak diverifikasi ulang; soal kosong dihitung salah.</caption><thead><tr className="border-b"><th className="p-3">Tanggal / sumber</th>{overview.comparisons.map(({ skill }) => <th className="p-3" key={skill}>{SKILL_LABELS[skill]}</th>)}</tr></thead><tbody>{[...overview.ordered].reverse().map((attempt) => <tr className="border-b" key={attempt.id}><td className="p-3">{new Date(attempt.completedAt).toLocaleDateString("id-ID")}<p className="text-xs text-muted-foreground">{attempt.isBaseline ? "Hasil awal" : attempt.version === "post-v1" ? "Tes akhir" : "Tes ulang"} · {attempt.version} · {attempt.source === "device_import" ? "Impor perangkat" : "Kuis aplikasi"}</p></td>{overview.comparisons.map(({ skill }) => { const score = attempt.skills.find((s) => s.skill === skill); return <td className="p-3" key={skill}>{score ? `${score.cefr} · ${score.percent}% (${score.correct}/${score.total})` : "Belum ada"}</td>; })}</tr>)}</tbody></table></div>}
      </section>
      <h2 className="mt-8 border-t pt-6 font-display text-2xl">Aktivitas belajar</h2>
      <p className="mt-2 text-sm text-muted-foreground">Pelajaran selesai dan kata ditandai adalah aktivitas, bukan bukti penguasaan bahasa. Riwayat menampilkan hingga 200 sesi terbaru; audio tidak disimpan di akun.</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label} className="card">
            <p className="font-display text-4xl text-primary">{s.value}</p>
            <p className="mt-1 text-sm text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      <section className="mt-6 border-t pt-6">
        <h2 className="text-xl font-bold text-foreground">Kosakata yang dipelajari</h2>
        {reviewed.size === 0 ? (
          <Empty text="Belum ada kata yang ditandai." to="/vocabulary" cta="Buka Kosakata" />
        ) : (
          <div className="mt-3 flex flex-wrap gap-2" lang="en">
            {[...reviewed].map((id) => <span key={id} className="chip">{getWord(id)?.word}</span>)}
          </div>
        )}
      </section>

      <section className="mt-6 border-t pt-6">
        <h2 className="text-xl font-bold text-foreground">Pelajaran selesai</h2>
        {completedLessons.size === 0 ? (
          <Empty text="Belum ada pelajaran yang diselesaikan." to="/" cta="Lihat Pelajaran" />
        ) : (
          <ul className="mt-3 space-y-1">
            {LESSONS.filter((l) => completedLessons.has(l.id)).map((l) => <li key={l.id} className="text-foreground">✓ {l.title}</li>)}
          </ul>
        )}
      </section>

      <section className="mt-6 border-t pt-6">
        <h2 className="text-xl font-bold text-foreground">Riwayat latihan</h2>
        {sessions.length === 0 ? (
          <Empty text="Belum ada rekaman latihan." to="/practice" cta="Mulai Berlatih" />
        ) : (
          <ul className="mt-3 divide-y">
            {sessions.map((s) => (
              <li key={s.id} className="flex flex-wrap justify-between gap-2 py-2 text-sm">
                <span className="font-semibold text-foreground" lang="en">{s.word}</span>
                <span className="text-muted-foreground">{s.durationSec} detik · {s.at.toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" })}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function Empty({ text, to, cta }: { text: string; to: "/" | "/vocabulary" | "/practice"; cta: string }) {
  return (
    <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed p-4">
      <p className="text-muted-foreground">{text}</p>
      <Link to={to} className="btn-soft">{cta}</Link>
    </div>
  );
}
