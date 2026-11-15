import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { VOCABULARY } from "@/data/vocabulary";
import { WordCard } from "@/components/WordCard";
import { useProgress } from "@/lib/progress-store";
import { 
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
  ArrowLeft
} from "lucide-react";

export const Route = createFileRoute("/vocabulary")({
  head: () => ({
    meta: [
      { title: "Kosakata — PronounceUp" },
      { name: "description", content: "Daftar kosakata bahasa Inggris lengkap dengan topik, IPA, arti, dan contoh kalimat." },
      { property: "og:title", content: "Kosakata — PronounceUp" },
      { property: "og:description", content: "Kosakata pemula dengan IPA, arti bahasa Indonesia, dan audio." },
    ],
  }),
  component: VocabularyPage,
});

// Daftar 12 topik beserta ikon dan deskripsinya
const TOPICS = [
  { name: "Birthday", icon: Gift, desc: "Perayaan, ucapan, dan hadiah" },
  { name: "Technology", icon: Cpu, desc: "Gadget, internet, dan perangkat" },
  { name: "Hospital", icon: Building2, desc: "Kesehatan, medis, dan fasilitas" },
  { name: "Cafe", icon: Coffee, desc: "Makanan, minuman, dan bersantai" },
  { name: "Traveling", icon: Plane, desc: "Liburan, transportasi, dan tempat" },
  { name: "Family", icon: Users, desc: "Anggota keluarga dan hubungan" },
  { name: "Daily Life", icon: Sun, desc: "Aktivitas dan rutinitas sehari-hari" },
  { name: "Job", icon: Briefcase, desc: "Pekerjaan, kantor, dan profesi" },
  { name: "Feelings and emotions", icon: Smile, desc: "Ekspresi perasaan dan suasana hati" },
  { name: "Shopping", icon: ShoppingBag, desc: "Belanja, harga, dan transaksi" },
  { name: "Places and Directions", icon: MapPin, desc: "Lokasi, arah, dan bangunan" },
  { name: "School", icon: GraduationCap, desc: "Pendidikan, kelas, dan perlengkapan" },
];

function VocabularyPage() {
  const { reviewed } = useProgress();
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);

  // Filter kosakata berdasarkan topik yang sedang dipilih
  const filteredVocabulary = useMemo(() => {
    if (!selectedTopic) return [];
    return VOCABULARY.filter(
      (w) => ((w as any).topic || "").toLowerCase() === selectedTopic.toLowerCase()
    );
  }, [selectedTopic]);

  // Jika belum memilih topik, tampilkan menu grid 12 topik
  if (!selectedTopic) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10">
        <h1 className="font-display text-4xl text-foreground">Kosakata Berdasarkan Topik</h1>
        <p className="mt-2 text-muted-foreground">
          Pilih salah satu dari 12 topik di bawah ini untuk mulai mempelajari kosa katanya.
        </p>
        <p className="mt-3 chip w-fit" aria-live="polite">
          Total {reviewed.size} dari {VOCABULARY.length} kata sudah dipelajari secara keseluruhan
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {TOPICS.map((t) => {
            const IconComponent = t.icon;
            // Hitung jumlah kata untuk topik ini di data VOCABULARY (jika ada)
            const count = VOCABULARY.filter(
              (w) => ((w as any).topic || "").toLowerCase() === t.name.toLowerCase()
            ).length;

            return (
              <button
                key={t.name}
                onClick={() => setSelectedTopic(t.name)}
                className="card flex flex-col items-start text-left transition-all hover:border-primary hover:shadow-md cursor-pointer group"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                  <IconComponent className="h-6 w-6" />
                </div>
                <h3 className="mt-4 font-display text-xl text-foreground">{t.name}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{t.desc}</p>
                <span className="mt-4 text-xs font-semibold text-primary">
                  {count > 0 ? `${count} Kosakata tersedia` : "Segera diisi datanya"} →
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // Jika topik sudah dipilih, tampilkan daftar kata dalam topik tersebut
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <button
        onClick={() => setSelectedTopic(null)}
        className="mb-6 flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
      >
        <ArrowLeft className="h-4 w-4" /> Kembali ke Pilih Topik
      </button>

      <h1 className="font-display text-4xl text-foreground">Topik: {selectedTopic}</h1>
      <p className="mt-2 text-muted-foreground">
        Dengarkan setiap kata, baca contoh kalimatnya, lalu tandai jika sudah kamu pelajari.
      </p>
      
      <p className="mt-3 chip w-fit" aria-live="polite">
        Menampilkan {filteredVocabulary.length} kata untuk topik {selectedTopic}
      </p>

      {filteredVocabulary.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-dashed p-12 text-center text-muted-foreground">
          <p>Belum ada data kosakata untuk topik <strong>{selectedTopic}</strong>.</p>
          <p className="mt-1 text-sm">Silakan kirimkan daftar vocabnya nanti agar bisa dimasukkan ke sistem!</p>
        </div>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredVocabulary.map((w) => <WordCard key={w.id} word={w} />)}
        </div>
      )}
    </div>
  );
}
