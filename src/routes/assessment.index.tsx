import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ClipboardCheck, Coins, Info, Sparkles } from "lucide-react";
import { loadResults } from "@/lib/assessment-storage";
import { useAuth } from "@/hooks/use-auth";
import { useProgress } from "@/lib/progress-store";
import { PostTestPanel } from "@/components/PostTestPanel";
import { CREDIT_COSTS, useCredits } from "@/lib/credits";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/assessment/")({
  head: () => ({
    meta: [
      { title: "Tes Penempatan Bahasa Inggris — EnglishLab" },
      {
        name: "description",
        content:
          "Tes singkat untuk memperkirakan level CEFR kosakata, tata bahasa, dan mendengarkan.",
      },
      { property: "og:title", content: "Tes Penempatan Bahasa Inggris — EnglishLab" },
      {
        property: "og:description",
        content:
          "Ketahui perkiraan level bahasa Inggrismu dan dapatkan rekomendasi pelajaran.",
      },
    ],
  }),
  component: Welcome,
});

function Welcome() {
  const [deviceCount, setDeviceCount] = useState(0);
  const { user } = useAuth();
  const { data } = useProgress();
  const { credits, ready: creditsReady } = useCredits();

  useEffect(() => setDeviceCount(loadResults().length), []);
  const count = user ? (data?.attempts.length ?? 0) : deviceCount;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <span className="chip">Tes Penempatan</span>
      <h1 className="mt-3 font-display text-4xl text-foreground">
        Cari tahu level bahasa Inggrismu
      </h1>
      <p className="mt-3 text-lg text-muted-foreground">
        Tes ini membantu kami memperkirakan kemampuanmu (level A1 sampai C1) supaya kamu bisa mulai dari pelajaran yang paling cocok.
      </p>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-card px-4 py-3 shadow-xs">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Coins className="h-5 w-5" aria-hidden />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Biaya & Saldo Kredit</p>
            <p className="text-sm font-bold text-foreground">
              {creditsReady ? `${credits} Kredit tersedia` : "Memuat..."}
              <span className="ml-1.5 font-normal text-muted-foreground">
                (Butuh {CREDIT_COSTS.assessment} kredit / tes)
              </span>
            </p>
          </div>
        </div>
        <Button
          asChild
          size="sm"
          variant={credits < CREDIT_COSTS.assessment ? "default" : "outline"}
        >
          <Link to="/topup">
            <Sparkles className="h-3.5 w-3.5" aria-hidden />
            {credits < CREDIT_COSTS.assessment ? "Top Up Kredit" : "Tambah Kredit"}
          </Link>
        </Button>
      </div>

      <section className="card mt-6 space-y-3">
        <h2 className="text-lg font-semibold text-foreground">
          Yang akan kamu kerjakan (±15 menit)
        </h2>
        <ul className="list-inside list-disc space-y-1 text-foreground">
          <li>
            <strong>Kosakata</strong> — 10 soal pilihan ganda
          </li>
          <li>
            <strong>Tata Bahasa</strong> — 10 soal pilihan ganda
          </li>
          <li>
            <strong>Mendengarkan</strong> — 5 audio pendek, masing-masing 1 soal
          </li>
          <li>
            <strong>Berbicara</strong> — 3 rekaman suara (belum dinilai otomatis)
          </li>
        </ul>
        <p className="rounded-xl bg-secondary p-3 text-sm text-secondary-foreground">
          🙋 Kerjakan <strong>sendiri</strong> tanpa bantuan teman, kamus, atau penerjemah, agar hasilnya benar-benar menggambarkan kemampuanmu.
        </p>
      </section>
      <div className="mt-6 flex gap-3 rounded-2xl border bg-muted p-4 text-sm text-muted-foreground">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden />
        <p>
          Hasil tes singkat ini hanya{" "}
          <strong className="text-foreground">perkiraan sementara</strong>, bukan sertifikat CEFR resmi.{" "}
          {user ? (
            <>
              Hasilmu <strong className="text-foreground">tersimpan di akunmu</strong>.
            </>
          ) : (
            <>
              Kamu belum masuk, jadi hasil disimpan{" "}
              <strong className="text-foreground">hanya di browser perangkat ini</strong>. Masuk agar hasil tersimpan di akun.
            </>
          )}
        </p>
      </div>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link to="/assessment/take" className="btn-primary">
          <ClipboardCheck className="h-4 w-4" />{" "}
          {count ? `Ulangi tes (${CREDIT_COSTS.assessment} Kredit)` : `Mulai tes (${CREDIT_COSTS.assessment} Kredit)`}
        </Link>
        {count > 0 && (
          <Link to="/assessment/results" className="btn-outline">
            Lihat hasil ({count})
          </Link>
        )}
      </div>
      <PostTestPanel />
    </div>
  );
}
