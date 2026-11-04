import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ClipboardCheck, Info } from "lucide-react";
import { loadResults } from "@/lib/assessment-storage";
import { useAuth } from "@/hooks/use-auth";
import { useProgress } from "@/lib/progress-store";
import { PostTestPanel } from "@/components/PostTestPanel";

export const Route = createFileRoute("/assessment/")({
  head: () => ({
    meta: [
      { title: "Tes Penempatan Bahasa Inggris — PronounceUp" },
      { name: "description", content: "Tes singkat untuk memperkirakan level CEFR kosakata, tata bahasa, dan mendengarkan." },
      { property: "og:title", content: "Tes Penempatan Bahasa Inggris — PronounceUp" },
      { property: "og:description", content: "Ketahui perkiraan level bahasa Inggrismu dan dapatkan rekomendasi pelajaran." },
    ],
  }),
  component: Welcome,
});

function Welcome() {
  const [deviceCount, setDeviceCount] = useState(0);
  const { user } = useAuth();
  const { data } = useProgress();
  useEffect(() => setDeviceCount(loadResults().length), []);
  const count = user ? (data?.attempts.length ?? 0) : deviceCount;
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <span className="chip">Tes Penempatan</span>
      <h1 className="mt-3 font-display text-4xl text-foreground">Cari tahu level bahasa Inggrismu</h1>
      <p className="mt-3 text-lg text-muted-foreground">
        Tes ini membantu kami memperkirakan kemampuanmu (level A1 sampai C1) supaya kamu bisa mulai dari pelajaran yang paling cocok.
      </p>
      <section className="card mt-6 space-y-3">
        <h2 className="text-lg font-semibold text-foreground">Yang akan kamu kerjakan (±15 menit)</h2>
        <ul className="list-inside list-disc space-y-1 text-foreground">
          <li><strong>Kosakata</strong> — 10 soal pilihan ganda</li>
          <li><strong>Tata Bahasa</strong> — 10 soal pilihan ganda</li>
          <li><strong>Mendengarkan</strong> — 5 audio pendek, masing-masing 1 soal</li>
          <li><strong>Berbicara</strong> — 3 rekaman suara (belum dinilai otomatis)</li>
        </ul>
        <p className="rounded-xl bg-secondary p-3 text-sm text-secondary-foreground">
          🙋 Kerjakan <strong>sendiri</strong> tanpa bantuan teman, kamus, atau penerjemah, agar hasilnya benar-benar menggambarkan kemampuanmu.
        </p>
      </section>
      <div className="mt-6 flex gap-3 rounded-2xl border bg-muted p-4 text-sm text-muted-foreground">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden />
        <p>
          Hasil tes singkat ini hanya <strong className="text-foreground">perkiraan sementara</strong>, bukan sertifikat CEFR resmi. {user ? <>Hasilmu <strong className="text-foreground">tersimpan di akunmu</strong>.</> : <>Kamu belum masuk, jadi hasil disimpan <strong className="text-foreground">hanya di browser perangkat ini</strong>. Masuk agar hasil tersimpan di akun.</>}
        </p>
      </div>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link to="/assessment/take" className="btn-primary"><ClipboardCheck className="h-4 w-4" /> {count ? "Ulangi tes" : "Mulai tes"}</Link>
        {count > 0 && <Link to="/assessment/results" className="btn-outline">Lihat hasil ({count})</Link>}
      </div>
      <PostTestPanel />
    </div>
  );
}
