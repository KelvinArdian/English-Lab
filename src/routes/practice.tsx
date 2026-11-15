import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState, useMemo } from "react";
import { Mic, Square, Info } from "lucide-react";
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
      { name: "description", content: "Dengarkan, tirukan, dan rekam pengucapan kata bahasa Inggris." },
      { property: "og:title", content: "Latihan Pengucapan — PronounceUp" },
      { property: "og:description", content: "Rekam suaramu dan bandingkan dengan contoh pengucapan." },
    ],
  }),
  component: PracticePage,
});

type Status = "idle" | "requesting" | "recording" | "done" | "error";

function PracticePage() {
  const { word: wordParam } = Route.useSearch();
  const navigate = useNavigate({ from: "/practice" });
  
  const currentWord = (wordParam ? getWord(wordParam) : undefined) ?? VOCABULARY[0]!;

  // Ambil daftar topik unik dari VOCABULARY
  const topics = useMemo(() => {
    const set = new Set(VOCABULARY.map((w) => (w as any).topic || "Umum"));
    return Array.from(set) as string[];
  }, []);

  // State untuk topik yang dipilih (default ke topik kata saat ini)
  const [selectedTopic, setSelectedTopic] = useState<string>(
    (currentWord as any).topic || topics[0] || "Umum"
  );

  // Filter kata berdasarkan topik yang dipilih
  const filteredWords = useMemo(() => {
    return VOCABULARY.filter((w) => ((w as any).topic || "Umum") === selectedTopic);
  }, [selectedTopic]);

  const word = filteredWords.find((w) => w.id === currentWord.id) ?? filteredWords[0] ?? currentWord;
  const { addSession } = useProgress();

  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [seconds, setSeconds] = useState(0);
  const recRef = useRef<MediaRecorder | null>(null);
  const startRef = useRef(0);

  // Jika topik berubah, otomatis arahkan ke kata pertama di topik tersebut jika kata aktif tidak sesuai
  useEffect(() => {
    if (!filteredWords.some((w) => w.id === word.id) && filteredWords[0]) {
      navigate({ search: { word: filteredWords[0].id } });
    }
  }, [selectedTopic]);

  useEffect(() => {
    if (status !== "recording") return;
    const t = setInterval(() => setSeconds(Math.round((Date.now() - startRef.current) / 1000)), 250);
    return () => clearInterval(t);
  }, [status]);

  useEffect(() => {
    recRef.current?.state === "recording" && recRef.current.stop();
    setStatus("idle");
    setAudioUrl(null);
    setSeconds(0);
  }, [word.id]);

  useEffect(() => () => { if (audioUrl) URL.revokeObjectURL(audioUrl); }, [audioUrl]);

  async function start() {
    setError("");
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setStatus("error");
      setError("Browser ini tidak mendukung perekaman suara. Coba Chrome, Edge, atau Safari terbaru.");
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
        const dur = Math.max(1, Math.round((Date.now() - startRef.current) / 1000));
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
      setError("Izin mikrofon ditolak atau mikrofon tidak ditemukan. Periksa pengaturan browser lalu coba lagi.");
    }
  }

  function stop() {
    recRef.current?.stop();
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="font-display text-4xl text-foreground">Latihan Pengucapan</h1>
      <p className="mt-2 text-muted-foreground">1. Pilih Topik & Kata. 2. Dengarkan & Rekam. 3. Putar ulang.</p>

      {/* Pilihan Topik */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-semibold text-foreground" htmlFor="topic-select">Pilih Topik</label>
          <select
            id="topic-select"
            className="mt-1 w-full rounded-xl border bg-card px-4 py-3 text-foreground"
            value={selectedTopic}
            onChange={(e) => setSelectedTopic(e.target.value)}
          >
            {topics.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>

        {/* Pilihan Kata berdasarkan Topik */}
        <div>
          <label className="block text-sm font-semibold text-foreground" htmlFor="word-select">Pilih Kata</label>
          <select
            id="word-select"
            className="mt-1 w-full rounded-xl border bg-card px-4 py-3 text-foreground"
            value={word.id}
            onChange={(e) => navigate({ search: { word: e.target.value } })}
          >
            {filteredWords.map((w) => <option key={w.id} value={w.id}>{w.word}</option>)}
          </select>
        </div>
      </div>

      <section className="card mt-6 text-center">
        <p className="font-display text-5xl text-foreground md:text-6xl" lang="en">{word.word}</p>
        <p className="mt-2 font-mono text-lg text-primary">{word.ipa}</p>
        <p className="mt-4 text-lg text-foreground" lang="en">"{word.example}"</p>
        <p className="text-sm text-muted-foreground">{word.exampleId}</p>
        {word.tip && <p className="mt-3 text-sm text-muted-foreground">💡 {word.tip}</p>}
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <SpeakButton text={word.word} label="Dengar kata" />
          <SpeakButton text={word.example} label="Dengar kalimat" />
        </div>

        <div className="mt-8 border-t pt-6">
          {status === "recording" ? (
            <button className="btn-danger" onClick={stop}><Square className="h-4 w-4" /> Berhenti merekam</button>
          ) : (
            <button className="btn-primary" onClick={start} disabled={status === "requesting"}>
              <Mic className="h-4 w-4" /> {status === "requesting" ? "Meminta izin mikrofon..." : status === "done" ? "Rekam lagi" : "Mulai merekam"}
            </button>
          )}
          <p className="mt-3 text-sm" aria-live="polite">
            {status === "recording" && <span className="font-semibold text-destructive">● Sedang merekam... {seconds} detik</span>}
            {status === "done" && <span className="font-semibold text-primary">Rekaman tersimpan untuk sesi ini. Putar ulang di bawah.</span>}
            {status === "error" && <span className="text-destructive">{error}</span>}
          </p>
          {audioUrl && <audio className="mx-auto mt-3 w-full max-w-sm" controls src={audioUrl} />}
        </div>
      </section>

      <div className="mt-6 flex gap-3 rounded-2xl border bg-muted p-4 text-sm text-muted-foreground">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden />
        <p>
          <strong className="text-foreground">Catatan:</strong> Rekaman hanya untuk didengar ulang dan dibandingkan sendiri. PronounceUp belum menilai pengucapan secara otomatis.
        </p>
      </div>
    </div>
  );
}
