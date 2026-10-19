import { createFileRoute, Link } from "@tanstack/react-router";
import { useHydrated } from "@tanstack/react-router";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { LESSONS, getWord, wordOfTheDay } from "@/data/vocabulary";
import { useProgress } from "@/lib/progress-store";
import { SpeakButton } from "@/components/SpeakButton";
import { LearningRecommendations } from "@/components/LearningRecommendations";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "PronounceUp — Belajar Pengucapan Bahasa Inggris" },
      { name: "description", content: "Latih pengucapan dan kosakata bahasa Inggris dengan percaya diri. Dibuat untuk pelajar Indonesia." },
      { property: "og:title", content: "PronounceUp — Speak English with Confidence" },
      { property: "og:description", content: "Latihan pengucapan dan kosakata bahasa Inggris untuk pelajar Indonesia." },
    ],
  }),
  component: Index,
});

function Index() {
  const hydrated = useHydrated();
  const daily = hydrated ? wordOfTheDay(new Date()) : null;
  const { completedLessons, completeLesson } = useProgress();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 md:py-16">
      <section className="grid items-center gap-8 md:grid-cols-[1.3fr_1fr]">
        <div>
          <p className="chip">Untuk pelajar Indonesia</p>
          <h1 className="mt-4 font-display text-4xl leading-tight text-foreground md:text-6xl" lang="en">
            Speak English with Confidence!
          </h1>
          <p className="mt-4 max-w-xl text-lg text-muted-foreground">
            PronounceUp membantu kamu melatih pengucapan dan kosakata bahasa Inggris langkah demi langkah — dengarkan, tirukan, dan rekam suaramu sendiri.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/practice" className="btn-primary">Mulai Berlatih <ArrowRight className="h-4 w-4" /></Link>
            <Link to="/vocabulary" className="btn-outline">Lihat Kosakata</Link>
          </div>
        </div>
        <aside className="card bg-accent">
          <p className="text-sm font-semibold uppercase tracking-wide text-primary">Kata Hari Ini</p>
          {daily ? (
            <>
              <p className="mt-2 font-display text-4xl text-foreground" lang="en">{daily.word}</p>
              <p className="font-mono text-primary">{daily.ipa}</p>
              <p className="mt-1 text-muted-foreground">Arti: {daily.meaning}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <SpeakButton text={daily.word} />
                <Link to="/word-of-the-day" className="btn-outline">Detail</Link>
              </div>
            </>
          ) : (
            <p className="mt-2 text-muted-foreground">Memuat...</p>
          )}
        </aside>
      </section>

      <LearningRecommendations />

      <section className="mt-14">
        <h2 className="font-display text-2xl text-foreground md:text-3xl">Pelajaran untuk Pemula</h2>
        <p className="mt-1 text-muted-foreground">Pilih satu pelajaran, latih kata-katanya, lalu tandai selesai.</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {LESSONS.map((l) => {
            const done = completedLessons.has(l.id);
            return (
              <article key={l.id} className="card flex flex-col gap-3">
                <span className="chip w-fit">{l.level}</span>
                <h3 className="text-xl font-bold text-foreground">{l.title}</h3>
                <p className="text-sm text-muted-foreground">{l.description}</p>
                <p className="text-sm" lang="en">
                  {l.wordIds.map((id) => getWord(id)?.word).join(" · ")}
                </p>
                <div className="mt-auto flex flex-wrap gap-2 pt-2">
                  <Link to="/practice" search={{ word: l.wordIds[0] }} className="btn-soft">Latih</Link>
                  <button className={done ? "btn-done" : "btn-outline"} onClick={() => completeLesson(l.id)} disabled={done}>
                    <CheckCircle2 className="h-4 w-4" /> {done ? "Selesai" : "Tandai selesai"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
