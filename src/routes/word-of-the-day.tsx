import { createFileRoute, Link, useHydrated } from "@tanstack/react-router";
import { wordOfTheDay } from "@/data/vocabulary";
import { WordCard } from "@/components/WordCard";

export const Route = createFileRoute("/word-of-the-day")({
  head: () => ({
    meta: [
      { title: "Kata Hari Ini — PronounceUp" },
      { name: "description", content: "Satu kata bahasa Inggris baru setiap hari, dengan IPA, arti, dan contoh kalimat." },
      { property: "og:title", content: "Kata Hari Ini — PronounceUp" },
      { property: "og:description", content: "Pelajari satu kata bahasa Inggris baru setiap hari." },
    ],
  }),
  component: WotdPage,
});

function WotdPage() {
  const hydrated = useHydrated();
  const word = hydrated ? wordOfTheDay(new Date()) : null;
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="font-display text-4xl text-foreground">Kata Hari Ini</h1>
      <p className="mt-2 text-muted-foreground">
        Kata baru setiap hari dari kumpulan kosakata contoh. Ucapkan dengan keras 3 kali!
      </p>
      <div className="mt-8">{word ? <WordCard word={word} large /> : <div className="card text-muted-foreground">Memuat...</div>}</div>
      {word && (
        <Link to="/practice" search={{ word: word.id }} className="btn-primary mt-6">Latih kata ini</Link>
      )}
    </div>
  );
}
