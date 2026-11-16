import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import {
  Search,
  Mic,
  ArrowLeft,
  Gift,
  Cpu,
  Building2,
  Coffee,
  Plane,
  Users,
  Sun,
  Briefcase,
  Smile,
  ShoppingBag,
  MapPin,
  GraduationCap,
} from "lucide-react";
import { VOCABULARY } from "@/data/vocabulary";
import { SpeakButton } from "@/components/SpeakButton";

export const Route = createFileRoute("/vocabulary")({
  head: () => ({
    meta: [
      { title: "Daftar Kosakata — PronounceUp" },
      {
        name: "description",
        content: "Pelajari 600 kosakata bahasa Inggris berdasarkan 12 topik sehari-hari.",
      },
    ],
  }),
  component: VocabularyPage,
});

const TOPICS = [
  { name: "Birthday", icon: Gift },
  { name: "Technology", icon: Cpu },
  { name: "Hospital", icon: Building2 },
  { name: "Cafe", icon: Coffee },
  { name: "Traveling", icon: Plane },
  { name: "Family", icon: Users },
  { name: "Daily Life", icon: Sun },
  { name: "Job", icon: Briefcase },
  { name: "Feelings and emotions", icon: Smile },
  { name: "Shopping", icon: ShoppingBag },
  { name: "Places and Directions", icon: MapPin },
  { name: "School", icon: GraduationCap },
];

function VocabularyPage() {
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  const filteredWords = useMemo(() => {
    if (!selectedTopic) return [];
    const q = query.trim().toLowerCase();
    return VOCABULARY.filter((w) => {
      const topicName = ((w as any).topic || "").toLowerCase();
      if (topicName !== selectedTopic.toLowerCase()) return false;
      if (!q) return true;
      const meaningText = ((w as any).meaning || "").toLowerCase();
      return (
        w.word.toLowerCase().includes(q) ||
        meaningText.includes(q) ||
        w.example.toLowerCase().includes(q) ||
        w.exampleId.toLowerCase().includes(q)
      );
    });
  }, [selectedTopic, query]);

  if (!selectedTopic) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10">
        <h1 className="font-display text-4xl text-foreground">Daftar Kosakata</h1>
        <p className="mt-2 text-muted-foreground">
          Pilih topik terlebih dahulu untuk melihat daftar kosakata, arti, dan cara pengucapannya.
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {TOPICS.map((t) => {
            const IconComponent = t.icon;
            const count = VOCABULARY.filter(
              (w) => ((w as any).topic || "").toLowerCase() === t.name.toLowerCase()
            ).length;

            return (
              <button
                key={t.name}
                type="button"
                onClick={() => {
                  setSelectedTopic(t.name);
                  setQuery("");
                }}
                className="card flex flex-col items-start text-left transition-all hover:border-primary hover:shadow-md cursor-pointer group"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                  <IconComponent className="h-6 w-6" />
                </div>
                <h3 className="mt-4 font-display text-xl text-foreground">{t.name}</h3>
                <span className="mt-2 text-xs font-semibold text-primary">
                  {count > 0 ? `${count} Kata tersedia` : "Belum ada kata"} →
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <button
        type="button"
        onClick={() => {
          setSelectedTopic(null);
          setQuery("");
        }}
        className="mb-6 flex items-center gap-2 text-sm font-semibold text-primary hover:underline cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" /> Ganti Topik
      </button>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-4xl text-foreground">
            Kosakata: {selectedTopic}
          </h1>
          <p className="mt-2 text-muted-foreground">
            Menampilkan {filteredWords.length} kosakata untuk topik {selectedTopic}.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari kata atau arti..."
            className="w-full rounded-xl border bg-card py-2.5 pl-10 pr-4 text-sm text-foreground"
          />
        </div>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {filteredWords.map((w) => (
          <article key={w.id} className="card flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="font-display text-2xl text-foreground" lang="en">
                    {w.word}
                  </h2>
                  <p className="font-mono text-sm text-primary">{w.ipa}</p>
                </div>
                <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                  {(w as any).meaning || w.exampleId}
                </span>
              </div>

              <p className="mt-4 text-sm text-foreground" lang="en">
                "{w.example}"
              </p>
              <p className="mt-1 text-xs text-muted-foreground">{w.exampleId}</p>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2 border-t pt-4">
              <SpeakButton text={w.word} label="Dengar" />
              <Link
                to="/practice"
                search={{ word: w.id }}
                className="btn-primary ml-auto inline-flex items-center gap-1.5 text-xs"
              >
                <Mic className="h-3.5 w-3.5" /> Latih Kata Ini
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
