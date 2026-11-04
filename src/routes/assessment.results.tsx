import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Info } from "lucide-react";
import { SKILL_LABELS } from "@/data/assessment";
import { loadResults } from "@/lib/assessment-storage";
import { useAuth } from "@/hooks/use-auth";
import { useProgress } from "@/lib/progress-store";
import { strengthsAndWeaknesses, type AssessmentResult } from "@/lib/assessment-scoring";
import { learningPath } from "@/lib/learning-path";
import { Button } from "@/components/ui/button";
import { OutcomeComparison } from "@/components/OutcomeComparison";
import { PostTestPanel } from "@/components/PostTestPanel";

export const Route = createFileRoute("/assessment/results")({
  head: () => ({
    meta: [
      { title: "Hasil Tes Penempatan — PronounceUp" },
      { name: "description", content: "Perkiraan level CEFR per keterampilan, hasil awal, dan rekomendasi pelajaran." },
      { property: "og:title", content: "Hasil Tes Penempatan — PronounceUp" },
      { property: "og:description", content: "Lihat hasil awal dan riwayat tes penempatanmu." },
    ],
  }),
  component: ResultsPage,
});

const fmt = (iso: string) => new Date(iso).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });

function ResultsPage() {
  const { user, loading } = useAuth();
  const { data, mode, error } = useProgress();
  const [device, setDevice] = useState<AssessmentResult[] | null>(null);
  const [selId, setSelId] = useState<string | null>(null);
  useEffect(() => setDevice(loadResults()), []);
  const results: (AssessmentResult & { source?: string })[] | null = loading || mode === "loading" ? null : user ? (data?.attempts ?? null) : device;

  if (error) return <div className="mx-auto max-w-3xl px-4 py-10 text-destructive" role="alert">{error}</div>;
  if (results === null) return <div className="mx-auto max-w-3xl px-4 py-10 text-muted-foreground">Memuat...</div>;
  if (results.length === 0)
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <h1 className="font-display text-4xl text-foreground">Belum ada hasil</h1>
        <p className="mt-2 text-muted-foreground">{user ? "Belum ada hasil tes di akunmu." : "Kamu belum masuk dan belum ada hasil tes di perangkat ini."}</p>
        <Link to="/assessment" className="btn-primary mt-6">Mulai tes</Link>
      </div>
    );

  const r = results.find((x) => x.id === selId) ?? results.at(-1);
  if (!r) return null;
  const { strengths, weaknesses } = strengthsAndWeaknesses(r);
  const lessons = learningPath([r], data?.goals.map((g) => g.goalKey) ?? [], new Set());
  const baseline = results.find((x) => x.isBaseline);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      {!user && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-accent px-4 py-3 text-sm text-accent-foreground">
          <span>Hasil ini hanya tersimpan di perangkat ini. Masuk untuk menyimpan progres ke akunmu.</span>
          <Link to="/auth" className="btn-primary">Masuk</Link>
        </div>
      )}
      <span className="chip">{r.isBaseline ? "Hasil Awal (baseline)" : r.version === "post-v1" ? "Tes akhir" : "Tes ulang"}</span>
      {r.source === "device_import" && <span className="ml-2 text-xs text-muted-foreground">dipindahkan dari perangkat</span>}
      <h1 className="mt-3 font-display text-4xl text-foreground">Hasil Tes Penempatan</h1>
      <p className="mt-1 text-sm text-muted-foreground">{fmt(r.completedAt)} · Versi tes {r.version} · {r.questionsAnswered} dari 25 soal dijawab</p>

      <h2 className="mt-8 text-lg font-semibold text-foreground">Skor objektif (dinilai otomatis)</h2>
      <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {r.skills.map((s) => {
          const base = baseline?.skills.find((b) => b.skill === s.skill);
          return (
            <div key={s.skill} className="card">
              <p className="text-sm font-semibold text-muted-foreground">{SKILL_LABELS[s.skill]}</p>
              <p className="mt-1 font-display text-4xl text-primary">{s.cefr}</p>
              <p className="text-sm text-foreground">{s.correct}/{s.total} benar ({s.percent}%)</p>
              <p className="text-xs text-muted-foreground">{s.incorrect} salah/kosong · {s.answered} dijawab</p>
              {!r.isBaseline && base && <p className="mt-1 text-xs text-muted-foreground">Hasil awal: {base.cefr} ({base.percent}%)</p>}
            </div>
          );
        })}
        {r.unassessed.map((u) => (
          <div key={u.skill} className="card border-dashed">
            <p className="text-sm font-semibold text-muted-foreground">{SKILL_LABELS[u.skill]}</p>
            <p className="mt-1 font-display text-2xl text-muted-foreground">Belum dinilai</p>
            <p className="mt-1 text-xs text-muted-foreground">{u.reason}</p>
          </div>
        ))}
      </div>

      <OutcomeComparison baseline={baseline ?? null} latest={r} />
      <PostTestPanel />
      <h2 className="mt-10 text-lg font-semibold text-foreground">Ringkasan aturan kuis (bukan AI)</h2>
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div className="card">
          <h3 className="font-semibold text-foreground">Kekuatan</h3>
          {strengths.length ? (
            <ul className="mt-2 list-inside list-disc text-sm text-foreground">{strengths.map((s) => <li key={s.skill}>{SKILL_LABELS[s.skill]} — perkiraan {s.cefr}</li>)}</ul>
          ) : <p className="mt-2 text-sm text-muted-foreground">Belum ada keterampilan dengan skor 60% ke atas. Tidak apa-apa — semua orang mulai dari suatu tempat!</p>}
        </div>
        <div className="card">
          <h3 className="font-semibold text-foreground">Perlu ditingkatkan</h3>
          {weaknesses.length ? (
            <ul className="mt-2 list-inside list-disc text-sm text-foreground">{weaknesses.map((s) => <li key={s.skill}>{SKILL_LABELS[s.skill]} — {s.percent}%</li>)}</ul>
          ) : <p className="mt-2 text-sm text-muted-foreground">Semua keterampilan yang dinilai di atas 60%.</p>}
          <p className="mt-2 text-sm text-muted-foreground">Pengucapan: latih bunyi sulit secara rutin di halaman Latihan.</p>
        </div>
      </div>

      <h2 className="mt-10 text-lg font-semibold text-foreground">Pelajaran yang disarankan</h2>
      <p className="mt-2 text-sm text-muted-foreground">Untuk hasil tes yang sedang ditampilkan. <Link to="/learning" className="text-primary underline">Buka jalur personal berdasarkan hasil akun terbaru</Link>.</p>
      {lessons.length ? (
        <div className="mt-3 grid gap-4 md:grid-cols-3">
          {lessons.map(({ lesson: l, reason }) => (
            <div key={l.id} className="card">
              <span className="chip">{l.level}</span>
              <h3 className="mt-2 font-semibold text-foreground">{l.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{l.description}</p>
              <p className="mt-2 text-sm text-muted-foreground">{reason}</p>
              <Button variant="secondary" asChild className="mt-3"><Link to="/practice" search={{ word: l.wordIds[0] }}>Mulai latihan</Link></Button>
            </div>
          ))}
        </div>
      ) : <p className="mt-2 text-sm text-muted-foreground">Hasilmu di atas level pemula; pelajaran lanjutan belum tersedia di prototipe ini.</p>}

      <div className="mt-10 flex gap-3 rounded-2xl border bg-muted p-4 text-sm text-muted-foreground">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden />
        <div className="space-y-2">
          <p><strong className="text-foreground">Cara level ditentukan:</strong> Setiap keterampilan punya soal untuk level A1, A2, B1, B2, dan C1. Sebuah level dianggap lulus jika minimal setengah soal di level itu benar. Perkiraanmu adalah level tertinggi yang lulus secara berurutan mulai dari A1. Jika A1 belum lulus, hasilnya "Pra-A1". Soal kosong dihitung salah.</p>
          <p>Ini hanya <strong className="text-foreground">perkiraan sementara</strong> dari tes singkat dan bukan sertifikat CEFR resmi. {user ? "Hasil tersimpan di akunmu; hasil awal tidak bisa diubah, dan setiap tes ulang disimpan terpisah." : "Hasil disimpan hanya di browser perangkat ini (bukan di cloud)."}</p>
        </div>
      </div>

      <h2 className="mt-10 text-lg font-semibold text-foreground">Riwayat tes</h2>
      <ul className="mt-3 divide-y rounded-2xl border bg-card">
        {[...results].reverse().map((x) => (
          <li key={x.id}>
            <Button variant="ghost" className={`h-auto w-full flex-wrap justify-between gap-2 whitespace-normal rounded-none p-4 text-left hover:bg-muted ${x.id === r.id ? "bg-secondary" : ""}`} onClick={() => setSelId(x.id)}>
              <span className="text-sm text-foreground">{fmt(x.completedAt)} {x.isBaseline && <span className="chip ml-2">Hasil Awal</span>}</span>
              <span className="text-sm text-muted-foreground">{x.skills.map((s) => `${SKILL_LABELS[s.skill]} ${s.cefr}`).join(" · ")}</span>
            </Button>
          </li>
        ))}
      </ul>
      <Link to="/assessment/take" className="btn-primary mt-6">Ulangi tes</Link>
    </div>
  );
}
