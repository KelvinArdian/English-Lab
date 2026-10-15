import { createFileRoute, Link } from "@tanstack/react-router";
import { LESSONS, VOCABULARY, getWord } from "@/data/vocabulary";
import { useProgress } from "@/lib/progress-store";

export const Route = createFileRoute("/progress")({
  head: () => ({
    meta: [
      { title: "Progres Belajar — PronounceUp" },
      { name: "description", content: "Lihat pelajaran yang selesai, kosakata yang dipelajari, dan riwayat latihanmu." },
      { property: "og:title", content: "Progres Belajar — PronounceUp" },
      { property: "og:description", content: "Pantau perkembangan belajar bahasa Inggrismu." },
    ],
  }),
  component: ProgressPage,
});

function ProgressPage() {
  const { reviewed, completedLessons, sessions, mode, error } = useProgress();
  if (mode === "loading") return <div className="mx-auto max-w-4xl px-4 py-10 text-muted-foreground">Memuat progres...</div>;
  const stats = [
    { label: "Pelajaran selesai", value: `${completedLessons.size}/${LESSONS.length}` },
    { label: "Kata dipelajari", value: `${reviewed.size}/${VOCABULARY.length}` },
    { label: "Sesi rekaman", value: String(sessions.length) },
  ];
  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="font-display text-4xl text-foreground">Progres Belajar</h1>
      {mode === "guest" ? (
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-accent px-4 py-3 text-sm text-accent-foreground">
          <span>Kamu belum masuk. Data di bawah hanya dari kunjungan ini dan hilang jika halaman dimuat ulang. Masuk untuk menyimpan progres.</span>
          <Link to="/auth" className="btn-primary">Masuk</Link>
        </div>
      ) : (
        <p className="mt-2 text-sm text-muted-foreground">Data tersimpan di akunmu.</p>
      )}
      {error && <p className="mt-3 rounded-xl bg-destructive/10 p-3 text-sm text-destructive" role="alert">{error}</p>}

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label} className="card">
            <p className="font-display text-4xl text-primary">{s.value}</p>
            <p className="mt-1 text-sm text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      <section className="card mt-6">
        <h2 className="text-xl font-bold text-foreground">Kosakata yang dipelajari</h2>
        {reviewed.size === 0 ? (
          <Empty text="Belum ada kata yang ditandai." to="/vocabulary" cta="Buka Kosakata" />
        ) : (
          <div className="mt-3 flex flex-wrap gap-2" lang="en">
            {[...reviewed].map((id) => <span key={id} className="chip">{getWord(id)?.word}</span>)}
          </div>
        )}
      </section>

      <section className="card mt-6">
        <h2 className="text-xl font-bold text-foreground">Pelajaran selesai</h2>
        {completedLessons.size === 0 ? (
          <Empty text="Belum ada pelajaran yang diselesaikan." to="/" cta="Lihat Pelajaran" />
        ) : (
          <ul className="mt-3 space-y-1">
            {LESSONS.filter((l) => completedLessons.has(l.id)).map((l) => <li key={l.id} className="text-foreground">✓ {l.title}</li>)}
          </ul>
        )}
      </section>

      <section className="card mt-6">
        <h2 className="text-xl font-bold text-foreground">Riwayat latihan</h2>
        {sessions.length === 0 ? (
          <Empty text="Belum ada rekaman latihan." to="/practice" cta="Mulai Berlatih" />
        ) : (
          <ul className="mt-3 divide-y">
            {sessions.map((s) => (
              <li key={s.id} className="flex justify-between py-2 text-sm">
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
