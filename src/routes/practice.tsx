import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState, useMemo } from "react";
import {
  Mic,
  Square,
  Info,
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
import { VOCABULARY, getWord } from "@/data/vocabulary";
import { SpeakButton } from "@/components/SpeakButton";
import { useProgress } from "@/lib/progress-store";

type Search = { word?: string | undefined };

export const Route = createFileRoute("/practice")({
  validateSearch: (s: Record<string, unknown>): Search => ({
    word: typeof s["word"] === "string" ? s["word"] : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Latihan Pengucapan — PronounceUp" },
      {
        name: "description",
        content: "Dengarkan, tirukan, dan rekam pengucapan kata bahasa Inggris.",
      },
    ],
  }),
  component: PracticePage,
});

type Status = "idle" | "requesting" | "recording" | "done" | "error";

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

function PracticePage() {
  const { word: wordParam } = Route.useSearch();
  const navigate = useNavigate({ from: "/practice" });

  const currentWord = wordParam ? getWord(wordParam) : undefined;

  const [selectedTopic, setSelectedTopic] = useState<string | null>(
    currentWord ? ((currentWord as any).topic || "Birthday") : null
  );

  useEffect(() => {
    if (wordParam && (currentWord as any)?.topic) {
      setSelectedTopic((currentWord as any).topic);
    }
  }, [wordParam, (currentWord as any)?.topic]);

  const filteredWords = useMemo(() => {
    if (!selectedTopic) return [];
    return VOCABULARY.filter(
      (w) => ((w as any).topic || "").toLowerCase() === selectedTopic.toLowerCase()
    );
  }, [selectedTopic]);

  const word =
    currentWord &&
    (!selectedTopic ||
      ((currentWord as any).topic || "").toLowerCase() === selectedTopic.toLowerCase())
      ? currentWord
      : (filteredWords[0] ?? VOCABULARY[0]!);

  const { addSession } = useProgress();

  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [seconds, setSeconds] = useState(0);
  const recRef = useRef<MediaRecorder | null>(null);
  const startRef = useRef(0);

  useEffect(() => {
    if (status !== "recording") return;
    const t = setInterval(
      () => setSeconds(Math.round((Date.now() - startRef.current) / 1000)),
      250
    );
    return () => clearInterval(t);
  }, [status]);

  useEffect(() => {
    recRef.current?.state === "recording" && recRef.current.stop();
    setStatus("idle");
    setAudioUrl(null);
    setSeconds(0);
  }, [word?.id]);

  useEffect(
    () => () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    },
    [audioUrl]
  );

  async function start() {
    setError("");
    if (
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      setStatus("error");
      setError("Browser ini tidak mendukung perekaman suara.");
      return;
    }
    setStatus("requesting");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunks, { type: rec.mimeType || "audio/webm" });
        setAudioUrl(URL.createObjectURL(blob));
        const dur = Math.max(
          1,
          Math.round((Date.now() - startRef.current) / 1000)
        );
        addSession({ wordId: word.id, word: word.word, durationSec: dur });
        setStatus("done");
      };
      recRef.current = rec;
      startRef.current = Date.now();
      setSeconds(0);
      setAudioUrl(null);
      rec.start();
      setStatus("recording");
    } catch {
      setStatus("error");
      setError("Izin mikrofon ditolak atau mikrofon tidak ditemukan.");
    }
  }

  function stop() {
    recRef.current?.stop();
  }

  if (!selectedTopic) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10">
        <h1 className="font-display text-4xl text-foreground">
          Latihan Pengucapan
        </h1>
        <p className="mt-2 text-muted-foreground">
          Pilih topik terlebih dahulu untuk mulai berlatih pengucapan kata.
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
                  const firstInTopic = VOCABULARY.find(
                    (w) => ((w as any).topic || "").toLowerCase() === t.name.toLowerCase()
                  );
                  if (firstInTopic) {
                    navigate({ search: { word: firstInTopic.id } });
                  }
                }}
                className="card flex flex-col items-start text-left transition-all hover:border-primary hover:shadow-md cursor-pointer group"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                  <IconComponent className="h-6 w-6" />
                </div>
                <h3 className="mt-4 font-display text-xl text-foreground">
                  {t.name}
                </h3>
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
    <div className="mx-auto max-w-3xl px-4 py-10">
      <button
        type="button"
        onClick={() => {
          setSelectedTopic(null);
          navigate({ search: { word: undefined } });
        }}
        className="mb-6 flex items-center gap-2 text-sm font-semibold text-primary hover:underline cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" /> Ganti Topik
      </button>

      <h1 className="font-display text-4xl text-foreground">
        Latihan: {selectedTopic}
      </h1>
      <p className="mt-2 text-muted-foreground">
        1. Pilih kata. 2. Dengarkan contoh. 3. Rekam & bandingkan.
      </p>

      <div className="mt-6">
        <label
          className="block text-sm font-semibold text-foreground"
          htmlFor="word-select"
        >
          Pilih Kata dalam Topik Ini ({filteredWords.length} kata)
        </label>
        <select
          id="word-select"
          className="mt-1 w-full rounded-xl border bg-card px-4 py-3 text-foreground sm:w-96"
          value={word.id}
          onChange={(e) => navigate({ search: { word: e.target.value } })}
        >
          {filteredWords.map((w) => (
            <option key={w.id} value={w.id}>
              {w.word} — ({(w as any).meaning || w.exampleId})
            </option>
          ))}
        </select>
      </div>

      <section className="card mt-6 text-center">
        <span className="inline-block rounded-full bg-primary/10 px-3.5 py-1 text-xs font-semibold text-primary">
          {(word as any).meaning || selectedTopic}
        </span>
        <p
          className="mt-3 font-display text-5xl text-foreground md:text-6xl"
          lang="en"
        >
          {word.word}
        </p>
        <p className="mt-2 font-mono text-lg text-primary">{word.ipa}</p>
        <p className="mt-4 text-lg text-foreground" lang="en">
          "{word.example}"
        </p>
        <p className="text-sm text-muted-foreground">{word.exampleId}</p>
        {word.tip && (
          <p className="mt-3 text-sm text-muted-foreground">💡 {word.tip}</p>
        )}
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <SpeakButton text={word.word} label="Dengar kata" />
          <SpeakButton text={word.example} label="Dengar kalimat" />
        </div>

        <div className="mt-8 border-t pt-6">
          {status === "recording" ? (
            <button className="btn-danger" onClick={stop}>
              <Square className="h-4 w-4" /> Berhenti merekam
            </button>
          ) : (
            <button
              className="btn-primary"
              onClick={start}
              disabled={status === "requesting"}
            >
              <Mic className="h-4 w-4" />{" "}
              {status === "requesting"
                ? "Meminta izin mikrofon..."
                : status === "done"
                ? "Rekam lagi"
                : "Mulai merekam"}
            </button>
          )}
          <p className="mt-3 text-sm" aria-live="polite">
            {status === "recording" && (
              <span className="font-semibold text-destructive">
                ● Sedang merekam... {seconds} detik
              </span>
            )}
            {status === "done" && (
              <span className="font-semibold text-primary">
                Rekaman tersimpan untuk sesi ini. Putar ulang di bawah.
              </span>
            )}
            {status === "error" && (
              <span className="text-destructive">{error}</span>
            )}
          </p>
          {audioUrl && (
            <audio
              className="mx-auto mt-3 w-full max-w-sm"
              controls
              src={audioUrl}
            />
          )}
        </div>
      </section>

      <div className="mt-6 flex gap-3 rounded-2xl border bg-muted p-4 text-sm text-muted-foreground">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden />
        <p>
          <strong className="text-foreground">Catatan:</strong> Rekaman hanya
          untuk didengar ulang dan dibandingkan sendiri.
        </p>
      </div>
    </div>
  );
}
