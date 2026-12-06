import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
  ChevronLeft,
  ChevronRight,
  Mic,
  Square,
  AlertTriangle,
  Coins,
  Lock,
  ClipboardCheck,
} from "lucide-react";
import {
  ALL_QUESTIONS,
  SECTIONS,
  SKILL_LABELS,
  type Question,
} from "@/data/assessment";
import { SpeakButton } from "@/components/SpeakButton";
import { saveSubmittedAttempt } from "@/lib/assessment-storage";
import type { Answers } from "@/lib/assessment-scoring";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { submitAssessment } from "@/lib/student.functions";
import { STUDENT_KEY, useProgress } from "@/lib/progress-store";
import { POST_QUESTIONS, POST_SECTIONS } from "@/data/post-assessment";
import { DEFAULT_POST_RULE, postTestEligibility } from "@/lib/post-test";
import { Button } from "@/components/ui/button";
import { CREDIT_COSTS, useCredits } from "@/lib/credits";

export const Route = createFileRoute("/assessment/take")({
  validateSearch: (search: Record<string, unknown>): { post?: boolean } => ({
    post: search["post"] === true || search["post"] === "true",
  }),
  head: () => ({
    meta: [
      { title: "Mengerjakan Tes Penempatan — EnglishLab" },
      {
        name: "description",
        content:
          "Kerjakan tes penempatan kosakata, tata bahasa, mendengarkan, dan berbicara.",
      },
      { property: "og:title", content: "Mengerjakan Tes Penempatan — EnglishLab" },
      {
        property: "og:description",
        content: "Tes penempatan bahasa Inggris untuk pelajar Indonesia.",
      },
    ],
  }),
  component: TestPage,
});

const TOTAL = ALL_QUESTIONS.length;
const isMc = (q: Question) => q.skill !== "speaking";

function TestPage() {
  const { post } = Route.useSearch();
  const questions = post ? POST_QUESTIONS : ALL_QUESTIONS;
  const sections = post ? POST_SECTIONS : SECTIONS;
  const { data, mode } = useProgress();
  const { credits, ready: creditsReady, spendCredits } = useCredits();
  const [hasStarted, setHasStarted] = useState(false);

  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
  }, []);
  const navigate = useNavigate();
  const [idx, setIdx] = useState(0); // TOTAL = review screen
  const [answers, setAnswers] = useState<Answers>({});
  const [recorded, setRecorded] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const { user } = useAuth();
  const submitFn = useServerFn(submitAssessment);
  const qc = useQueryClient();
  const reviewing = idx === TOTAL;
  const q = questions[idx];
  const unanswered = questions.filter((x) => isMc(x) && answers[x.id] === undefined);

  async function submit() {
    setError("");
    const clean = Object.fromEntries(
      Object.entries(answers).filter(([, v]) => v !== undefined)
    ) as Record<string, number>;
    if (Object.keys(clean).length === 0)
      return setError("Belum ada soal yang dijawab.");
    if (post && unanswered.length)
      return setError(
        "Jawab seluruh 25 soal objektif sebelum mengirim tes akhir."
      );
    setBusy(true);
    try {
      if (user) {
        await submitFn({ data: { answers: clean, version: post ? "post-v1" : "v1" } });
        await qc.invalidateQueries({ queryKey: STUDENT_KEY });
      } else {
        const saved = saveSubmittedAttempt(answers, true);
        if (!saved.persisted)
          throw new Error(
            "Hasil tidak dapat disimpan. Aktifkan penyimpanan browser atau masuk ke akun."
          );
      }
      navigate({ to: "/assessment/results" });
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Gagal menyimpan hasil. Jawabanmu masih ada — coba kirim lagi."
      );
    } finally {
      setBusy(false);
    }
  }

  const eligibility = now
    ? postTestEligibility(
        data?.attempts.find((a) => a.isBaseline) ?? null,
        data?.postTestRule ?? DEFAULT_POST_RULE,
        data?.lessonHistory ?? [],
        now
      )
    : null;
  if (post && (mode !== "account" || !eligibility?.ready))
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <h1 className="font-display text-3xl">Tes akhir belum tersedia</h1>
        <p className="mt-3 text-muted-foreground">
          {mode === "guest"
            ? "Masuk untuk mengerjakan tes akhir."
            : eligibility?.reason ?? "Memuat jadwal..."}
        </p>
        <Button className="mt-4" onClick={() => navigate({ to: "/assessment" })}>
          Kembali ke tes
        </Button>
      </div>
    );

  function handleStartTest() {
    if (!spendCredits(CREDIT_COSTS.assessment)) {
      toast.error(
        `Kredit tidak cukup (butuh ${CREDIT_COSTS.assessment} kredit). Silakan top up terlebih dahulu.`
      );
      return;
    }
    setHasStarted(true);
    toast.success(`${CREDIT_COSTS.assessment} kredit digunakan. Selamat mengerjakan tes!`);
  }

  if (!hasStarted) {
    const enough = credits >= CREDIT_COSTS.assessment;
    return (
      <div className="mx-auto max-w-xl px-4 py-12">
        <div className="card text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            {enough ? (
              <ClipboardCheck className="h-6 w-6" aria-hidden />
            ) : (
              <Lock className="h-6 w-6" aria-hidden />
            )}
          </div>
          <h1 className="mt-4 font-display text-3xl text-foreground">
            {post ? "Konfirmasi Tes Akhir" : "Konfirmasi Tes Penempatan"}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Mengerjakan tes penuh membutuhkan{" "}
            <strong className="text-foreground">
              {CREDIT_COSTS.assessment} kredit
            </strong>
            . Saldo kamu saat ini:{" "}
            <strong className="text-primary">
              {creditsReady ? `${credits} kredit` : "Memuat..."}
            </strong>
            .
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {enough ? (
              <Button
                type="button"
                onClick={handleStartTest}
                disabled={!creditsReady}
              >
                <Coins className="h-4 w-4" aria-hidden />
                Gunakan {CREDIT_COSTS.assessment} Kredit & Mulai Tes
              </Button>
            ) : (
              <Button asChild>
                <Link to="/topup">
                  <Coins className="h-4 w-4" aria-hidden />
                  Kredit Kurang — Top Up Sekarang
                </Link>
              </Button>
            )}
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate({ to: "/assessment" })}
            >
              Kembali
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      {post && <h1 className="mb-4 font-display text-2xl">Tes akhir</h1>}
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>
          {reviewing ? "Periksa jawaban" : `Soal ${idx + 1} dari ${TOTAL}`}
        </span>
        <span>{Object.keys(answers).length} terjawab</span>
      </div>
      <div
        className="mt-2 h-2 overflow-hidden rounded-full bg-muted"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={TOTAL}
        aria-valuenow={idx}
      >
        <div
          className="h-full bg-primary transition-all"
          style={{ width: `${(idx / TOTAL) * 100}%` }}
        />
      </div>
      <nav className="mt-4 flex flex-wrap gap-2" aria-label="Bagian tes">
        {sections.map((s) => {
          const start = questions.findIndex((q) => q.skill === s.skill);
          const active = q?.skill === s.skill;
          return (
            <button
              key={s.skill}
              className={active ? "nav-link nav-link-active" : "nav-link"}
              onClick={() => setIdx(start)}
            >
              {SKILL_LABELS[s.skill]}
            </button>
          );
        })}
        <button
          className={reviewing ? "nav-link nav-link-active" : "nav-link"}
          onClick={() => setIdx(TOTAL)}
        >
          Periksa & kirim
        </button>
      </nav>

      {reviewing ? (
        <section className="card mt-6">
          <h1 className="font-display text-3xl text-foreground">
            Periksa sebelum mengirim
          </h1>
          {sections
            .filter((s) => s.skill !== "speaking")
            .map((s) => (
              <div key={s.skill} className="mt-4">
                <h2 className="font-semibold text-foreground">
                  {SKILL_LABELS[s.skill]}
                </h2>
                <div className="mt-2 flex flex-wrap gap-2">
                  {s.questions.map((x) => {
                    const i = questions.findIndex((q) => q.id === x.id);
                    const done = answers[x.id] !== undefined;
                    return (
                      <button
                        key={x.id}
                        onClick={() => setIdx(i)}
                        className={
                          done ? "btn-done px-3 py-1" : "btn-outline px-3 py-1"
                        }
                        aria-label={`Soal ${i + 1} ${done ? "terjawab" : "belum dijawab"}`}
                      >
                        {i + 1}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          <p className="mt-4 text-sm text-muted-foreground">
            Berbicara: {Object.keys(recorded).length} dari 3 direkam (tidak dinilai).
          </p>
          {unanswered.length > 0 && (
            <p className="mt-4 flex gap-2 rounded-xl bg-destructive/10 p-3 text-sm text-destructive">
              <AlertTriangle className="h-4 w-4 shrink-0" /> {unanswered.length} soal belum dijawab dan akan dihitung salah.
            </p>
          )}
          {error && (
            <p className="mt-3 text-sm text-destructive" role="alert">
              {error}
            </p>
          )}
          {!user && (
            <p className="mt-4 text-sm text-muted-foreground">
              Kamu belum masuk: hasil akan disimpan di perangkat ini saja, dan bisa dipindahkan ke akun setelah masuk.
            </p>
          )}
          <Button
            className="mt-6 h-auto min-h-10 whitespace-normal"
            onClick={submit}
            disabled={busy}
          >
            {busy ? "Menyimpan..." : "Kirim jawaban & lihat hasil"}
          </Button>
        </section>
      ) : q && isMc(q) && "options" in q ? (
        <section className="card mt-6">
          <span className="chip">{SKILL_LABELS[q.skill]}</span>
          {q.audioText && (
            <div className="mt-4">
              <p className="text-sm text-muted-foreground">
                Dengarkan audio (boleh diulang), lalu jawab pertanyaannya.
              </p>
              <div className="mt-2">
                <SpeakButton text={q.audioText} label="Putar audio" />
              </div>
            </div>
          )}
          <h1 className="mt-4 text-xl font-semibold text-foreground" lang="en">
            {q.prompt}
          </h1>
          <fieldset className="mt-4 grid gap-2">
            <legend className="sr-only">Pilihan jawaban</legend>
            {q.options.map((o, i) => (
              <label
                key={o}
                className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 ${
                  answers[q.id] === i
                    ? "border-primary bg-secondary"
                    : "bg-card hover:bg-muted"
                }`}
              >
                <input
                  type="radio"
                  name={q.id}
                  checked={answers[q.id] === i}
                  onChange={() => setAnswers({ ...answers, [q.id]: i })}
                  className="accent-primary"
                />
                <span lang="en" className="text-foreground">
                  {o}
                </span>
              </label>
            ))}
          </fieldset>
        </section>
      ) : q ? (
        <SpeakingCard
          key={q.id}
          q={q}
          url={recorded[q.id]}
          onRecorded={(u) => setRecorded({ ...recorded, [q.id]: u })}
        />
      ) : null}

      {!reviewing && (
        <div className="mt-6 flex justify-between">
          <button
            className="btn-soft"
            onClick={() => setIdx(idx - 1)}
            disabled={idx === 0}
          >
            <ChevronLeft className="h-4 w-4" /> Sebelumnya
          </button>
          <button
            className="btn-primary"
            onClick={() => setIdx(idx + 1)}
          >
            {idx === TOTAL - 1 ? "Periksa jawaban" : "Berikutnya"}{" "}
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}

function SpeakingCard({
  q,
  url,
  onRecorded,
}: {
  q: Question;
  url?: string | undefined;
  onRecorded: (u: string) => void;
}) {
  const [state, setState] = useState<"idle" | "recording" | "error">("idle");
  const rec = useRef<MediaRecorder | null>(null);
  useEffect(
    () => () => {
      if (rec.current?.state === "recording") rec.current.stop();
    },
    []
  );
  async function start() {
    if (
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    )
      return setState("error");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const r = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      r.ondataavailable = (e) => {
        if (e.data.size) chunks.push(e.data);
      };
      r.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        onRecorded(
          URL.createObjectURL(new Blob(chunks, { type: r.mimeType || "audio/webm" }))
        );
        setState("idle");
      };
      rec.current = r;
      r.start();
      setState("recording");
    } catch {
      setState("error");
    }
  }
  return (
    <section className="card mt-6">
      <span className="chip">{SKILL_LABELS.speaking}</span>
      <span className="ml-2 rounded-full bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground">
        Belum dinilai
      </span>
      <h1 className="mt-4 text-xl font-semibold text-foreground">{q.prompt}</h1>
      {"modelText" in q && q.modelText && (
        <div className="mt-3">
          <p className="text-lg text-foreground" lang="en">
            "{q.modelText}"
          </p>
          <div className="mt-2">
            <SpeakButton text={q.modelText} label="Dengar contoh" />
          </div>
        </div>
      )}
      <div className="mt-5">
        {state === "recording" ? (
          <button className="btn-danger" onClick={() => rec.current?.stop()}>
            <Square className="h-4 w-4" /> Berhenti
          </button>
        ) : (
          <button className="btn-primary" onClick={start}>
            <Mic className="h-4 w-4" /> {url ? "Rekam ulang" : "Mulai merekam"}
          </button>
        )}
        <p className="mt-2 text-sm" aria-live="polite">
          {state === "recording" && (
            <span className="font-semibold text-destructive">
              ● Sedang merekam...
            </span>
          )}
          {state === "error" && (
            <span className="text-destructive">
              Mikrofon tidak tersedia atau izin ditolak. Kamu tetap bisa lanjut.
            </span>
          )}
        </p>
        {url && <audio className="mt-2 w-full max-w-sm" controls src={url} />}
      </div>
      <p className="mt-4 text-sm text-muted-foreground">
        Bagian ini opsional. Rekaman tidak disimpan atau dikirim; pengucapan belum dinilai otomatis.
      </p>
    </section>
  );
}
