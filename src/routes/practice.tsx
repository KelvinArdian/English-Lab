import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState, useMemo } from "react";
import { toast } from "sonner";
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
  Coins,
  Lock,
  CheckCircle2,
  Sparkles,
  X,
} from "lucide-react";
import { VOCABULARY, getWord } from "@/data/vocabulary";
import { SpeakButton } from "@/components/SpeakButton";
import { useProgress } from "@/lib/progress-store";
import { Button } from "@/components/ui/button";

type Search = { word?: string | undefined };

export const Route = createFileRoute("/practice")({
  validateSearch: (s: Record<string, unknown>): Search => ({
    word: typeof s["word"] === "string" ? s["word"] : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Latihan Pengucapan — EnglishLab" },
      {
        name: "description",
        content: "Dengarkan, tirukan, dan rekam pengucapan kata bahasa Inggris.",
      },
    ],
  }),
  component: PracticePage,
});

type Status = "idle" | "requesting" | "recording" | "done" | "error";

const INITIAL_FREE_CREDITS = 5;
const CREDITS_STORAGE_KEY = "englishlab_practice_credits";

type CreditPackage = {
  id: string;
  name: string;
  credits: number;
  priceLabel: string;
  perCreditLabel: string;
  popular?: boolean;
  description: string;
};

const CREDIT_PACKAGES: CreditPackage[] = [
  {
    id: "starter",
    name: "Paket Starter",
    credits: 15,
    priceLabel: "Rp 10.000",
    perCreditLabel: "Rp 667 / latihan",
    description: "Cocok untuk latihan rutin mingguan.",
  },
  {
    id: "popular",
    name: "Paket Populer",
    credits: 50,
    priceLabel: "Rp 25.000",
    perCreditLabel: "Rp 500 / latihan",
    popular: true,
    description: "Paling hemat untuk menguasai beberapa topik sekaligus.",
  },
  {
    id: "pro",
    name: "Paket Intensif",
    credits: 200,
    priceLabel: "Rp 59.000",
    perCreditLabel: "Rp 295 / latihan",
    description: "Untuk persiapan ujian dan latihan pengucapan penuh.",
  },
];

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

  // State kredit latihan (SSR-safe via useEffect)
  const [credits, setCredits] = useState<number>(INITIAL_FREE_CREDITS);
  const [creditsReady, setCreditsReady] = useState(false);
  const [showTopUp, setShowTopUp] = useState(false);
  const [selectedPkgId, setSelectedPkgId] = useState<string>("popular");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const raw = window.localStorage.getItem(CREDITS_STORAGE_KEY);
    if (raw !== null && !Number.isNaN(Number(raw))) {
      setCredits(Math.max(0, Math.floor(Number(raw))));
    } else {
      window.localStorage.setItem(
        CREDITS_STORAGE_KEY,
        String(INITIAL_FREE_CREDITS)
      );
      setCredits(INITIAL_FREE_CREDITS);
    }
    setCreditsReady(true);
  }, []);

  function updateCredits(nextValue: number) {
    const safeValue = Math.max(0, Math.floor(nextValue));
    setCredits(safeValue);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(CREDITS_STORAGE_KEY, String(safeValue));
    }
  }

  function handleActivatePackage(pkg: CreditPackage) {
    const nextTotal = credits + pkg.credits;
    updateCredits(nextTotal);
    setShowTopUp(false);
    toast.success(
      `${pkg.name} aktif! +${pkg.credits} kredit ditambahkan. Total kredit: ${nextTotal}.`
    );
  }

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
    if (credits <= 0) {
      setShowTopUp(true);
      toast.error("Kredit latihanmu habis. Pilih paket kredit untuk melanjutkan.");
      return;
    }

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
      updateCredits(credits - 1);
      setStatus("recording");
    } catch {
      setStatus("error");
      setError("Izin mikrofon ditolak atau mikrofon tidak ditemukan.");
    }
  }

  function stop() {
    recRef.current?.stop();
  }

  const creditBadge = (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-card px-4 py-3 shadow-xs">
      <div className="flex items-center gap-2.5">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Coins className="h-5 w-5" aria-hidden />
        </div>
        <div>
          <p className="text-xs text-muted-foreground">Sisa Kredit Latihan</p>
          <p className="text-sm font-bold text-foreground">
            {creditsReady ? `${credits} Kredit` : "Memuat..."}
            <span className="ml-1.5 font-normal text-muted-foreground">
              (1 kredit / sesi rekaman)
            </span>
          </p>
        </div>
      </div>
      <Button
        type="button"
        size="sm"
        variant={credits <= 0 ? "default" : "outline"}
        onClick={() => setShowTopUp(true)}
      >
        <Sparkles className="h-3.5 w-3.5" aria-hidden />
        {credits <= 0 ? "Isi Kredit Sekarang" : "Tambah Kredit"}
      </Button>
    </div>
  );

  const topUpModal = showTopUp && (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="topup-title"
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border bg-background p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="chip">Akses Latihan Berbayar</span>
            <h2
              id="topup-title"
              className="mt-2 font-display text-2xl text-foreground"
            >
              Isi Kredit Latihan Pengucapan
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Setiap sesi rekaman membutuhkan 1 kredit. Pilih paket kredit di bawah untuk melanjutkan latihan.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowTopUp(false)}
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
            aria-label="Tutup jendela isi kredit"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {CREDIT_PACKAGES.map((pkg) => {
            const active = selectedPkgId === pkg.id;
            return (
              <button
                key={pkg.id}
                type="button"
                onClick={() => setSelectedPkgId(pkg.id)}
                className={`relative flex flex-col items-start rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                  active
                    ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                    : "bg-card hover:border-primary/50"
                }`}
              >
                {pkg.popular && (
                  <span className="mb-2 rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-primary-foreground">
                    Terlaris
                  </span>
                )}
                <p className="font-semibold text-foreground">{pkg.name}</p>
                <p className="mt-1 font-display text-2xl text-primary">
                  {pkg.credits} Kredit
                </p>
                <p className="mt-1 text-base font-bold text-foreground">
                  {pkg.priceLabel}
                </p>
                <p className="text-xs text-muted-foreground">
                  {pkg.perCreditLabel}
                </p>
                <p className="mt-2 text-xs text-muted-foreground">
                  {pkg.description}
                </p>
              </button>
            );
          })}
        </div>

        {(() => {
          const chosen =
            CREDIT_PACKAGES.find((p) => p.id === selectedPkgId) ??
            CREDIT_PACKAGES[1]!;
          return (
            <div className="mt-6 rounded-xl border bg-muted/50 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs text-muted-foreground">Paket dipilih</p>
                  <p className="font-semibold text-foreground">
                    {chosen.name} ({chosen.credits} Kredit) — {chosen.priceLabel}
                  </p>
                </div>
                <Button
                  type="button"
                  onClick={() => handleActivatePackage(chosen)}
                >
                  <CheckCircle2 className="h-4 w-4" aria-hidden />
                  Aktifkan Paket (Simulasi Bayar)
                </Button>
              </div>
              <p className="mt-3 text-xs text-muted-foreground">
                Catatan: Tombol di atas menggunakan simulasi pembayaran instan untuk uji coba. Untuk pembayaran nyata, hubungkan ke QRIS, Midtrans, atau konfirmasi WhatsApp admin.
              </p>
            </div>
          );
        })()}
      </div>
    </div>
  );

  if (!selectedTopic) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10">
        {topUpModal}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-display text-4xl text-foreground">
              Latihan Pengucapan
            </h1>
            <p className="mt-2 text-muted-foreground">
              Pilih topik terlebih dahulu untuk mulai berlatih pengucapan kata.
            </p>
          </div>
        </div>

        <div className="mt-5">{creditBadge}</div>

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
      {topUpModal}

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

      <div className="mb-6">{creditBadge}</div>

      <h1 className="font-display text-4xl text-foreground">
        Latihan: {selectedTopic}
      </h1>
      <p className="mt-2 text-muted-foreground">
        1. Pilih kata. 2. Dengarkan contoh. 3. Rekam & bandingkan (1 kredit per sesi rekaman).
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
          {credits <= 0 && status !== "recording" ? (
            <div className="mx-auto max-w-md rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-center dark:border-amber-900/60 dark:bg-amber-950/30">
              <p className="flex items-center justify-center gap-1.5 text-sm font-semibold text-amber-950 dark:text-amber-100">
                <Lock className="h-4 w-4" aria-hidden />
                Kredit Latihan Habis
              </p>
              <p className="mt-1 text-xs text-amber-900/80 dark:text-amber-200/80">
                Kamu membutuhkan minimal 1 kredit untuk mulai merekam dan menyimpan sesi latihan.
              </p>
              <button
                type="button"
                onClick={() => setShowTopUp(true)}
                className="btn-primary mt-3"
              >
                <Coins className="h-4 w-4" aria-hidden />
                Isi Kredit Sekarang
              </button>
            </div>
          ) : status === "recording" ? (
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
                ? "Rekam lagi (1 Kredit)"
                : "Mulai merekam (1 Kredit)"}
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
          <strong className="text-foreground">Catatan:</strong> Setiap akun mendapatkan{" "}
          {INITIAL_FREE_CREDITS} kredit gratis di awal. Rekaman hanya untuk didengar ulang dan dibandingkan sendiri.
        </p>
      </div>
    </div>
  );
}
