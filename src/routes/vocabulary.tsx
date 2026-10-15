import { createFileRoute } from "@tanstack/react-router";
import { VOCABULARY } from "@/data/vocabulary";
import { WordCard } from "@/components/WordCard";
import { useProgress } from "@/lib/progress-store";

export const Route = createFileRoute("/vocabulary")({
  head: () => ({
    meta: [
      { title: "Kosakata — PronounceUp" },
      { name: "description", content: "Daftar kosakata bahasa Inggris untuk pemula lengkap dengan IPA, arti, dan contoh kalimat." },
      { property: "og:title", content: "Kosakata — PronounceUp" },
      { property: "og:description", content: "Kosakata pemula dengan IPA, arti bahasa Indonesia, dan audio." },
    ],
  }),
  component: VocabularyPage,
});

function VocabularyPage() {
  const { reviewed } = useProgress();
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="font-display text-4xl text-foreground">Kosakata</h1>
      <p className="mt-2 text-muted-foreground">
        Dengarkan setiap kata, baca contoh kalimatnya, lalu tandai jika sudah kamu pelajari.
      </p>
      <p className="mt-3 chip w-fit" aria-live="polite">
        {reviewed.size} dari {VOCABULARY.length} kata sudah dipelajari
      </p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {VOCABULARY.map((w) => <WordCard key={w.id} word={w} />)}
      </div>
    </div>
  );
}
