import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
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
  
  // Ambil daftar topik unik
  const topics = useMemo(() => {
    const set = new Set(VOCABULARY.map((w) => (w as any).topic || "Umum"));
    return ["Semua Topik", ...Array.from(set)] as string[];
  }, []);

  const [selectedTopic, setSelectedTopic] = useState<string>("Semua Topik");

  // Filter kosakata berdasarkan topik yang dipilih
  const filteredVocabulary = useMemo(() => {
    if (selectedTopic === "Semua Topik") return VOCABULARY;
    return VOCABULARY.filter((w) => ((w as any).topic || "Umum") === selectedTopic);
  }, [selectedTopic]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="font-display text-4xl text-foreground">Kosakata</h1>
      <p className="mt-2 text-muted-foreground">
        Pilih topik, dengarkan setiap kata, baca contoh kalimatnya, lalu tandai jika sudah kamu pelajari.
      </p>
      
      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
        <p className="chip w-fit" aria-live="polite">
          {reviewed.size} dari {VOCABULARY.length} kata sudah dipelajari
        </p>

        {/* Filter Topik berupa tombol tab / pill */}
        <div className="flex flex-wrap gap-2">
          {topics.map((topic) => (
            <button
              key={topic}
              onClick={() => setSelectedTopic(topic)}
              className={`rounded-xl px-4 py-2 text-sm font-medium transition-colors ${
                selectedTopic === topic
                  ? "bg-primary text-primary-foreground shadow"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              }`}
            >
              {topic}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filteredVocabulary.map((w) => <WordCard key={w.id} word={w} />)}
      </div>
    </div>
  );
}
