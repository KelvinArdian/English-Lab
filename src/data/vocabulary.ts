// Sample learning content for the prototype. Keep content here, not in UI components.
export type Word = {
  id: string;
  word: string;
  ipa: string;
  meaning: string;
  example: string;
  exampleId: string;
  tip?: string;
};

export const VOCABULARY: Word[] = [
  { id: "apple", word: "apple", ipa: "/ˈæp.əl/", meaning: "apel", example: "I eat an apple every morning.", exampleId: "Saya makan sebuah apel setiap pagi.", tip: "Bunyi 'a' seperti 'e' yang dibuka lebar." },
  { id: "school", word: "school", ipa: "/skuːl/", meaning: "sekolah", example: "My school is near my house.", exampleId: "Sekolah saya dekat rumah saya.", tip: "Huruf 'ch' dibaca 'k', bukan 'c'." },
  { id: "think", word: "think", ipa: "/θɪŋk/", meaning: "berpikir", example: "I think English is fun.", exampleId: "Saya pikir bahasa Inggris itu menyenangkan.", tip: "Bunyi 'th' /θ/: letakkan lidah di antara gigi, lalu hembuskan udara." },
  { id: "three", word: "three", ipa: "/θriː/", meaning: "tiga", example: "She has three cats.", exampleId: "Dia punya tiga ekor kucing.", tip: "Jangan dibaca 'tri' — gunakan bunyi /θ/." },
  { id: "water", word: "water", ipa: "/ˈwɔː.tər/", meaning: "air", example: "Please drink more water.", exampleId: "Tolong minum lebih banyak air.", tip: "Suku kata pertama ditekan: WA-ter." },
  { id: "comfortable", word: "comfortable", ipa: "/ˈkʌmf.tə.bəl/", meaning: "nyaman", example: "This chair is very comfortable.", exampleId: "Kursi ini sangat nyaman.", tip: "Biasanya diucapkan 3 suku kata: KUMF-tuh-bul." },
  { id: "vegetable", word: "vegetable", ipa: "/ˈvedʒ.tə.bəl/", meaning: "sayuran", example: "Carrots are my favorite vegetable.", exampleId: "Wortel adalah sayuran favorit saya.", tip: "Bunyi 'v' dengan gigi atas menyentuh bibir bawah." },
  { id: "world", word: "world", ipa: "/wɜːld/", meaning: "dunia", example: "I want to travel around the world.", exampleId: "Saya ingin berkeliling dunia." },
];

export type Lesson = {
  id: string;
  title: string;
  description: string;
  level: string;
  wordIds: string[];
};

export const LESSONS: Lesson[] = [
  { id: "th-sound", title: "Bunyi 'TH'", description: "Latih bunyi /θ/ yang sering sulit bagi penutur bahasa Indonesia.", level: "Pemula", wordIds: ["think", "three"] },
  { id: "daily-words", title: "Kata Sehari-hari", description: "Kosakata dasar untuk kegiatan sehari-hari.", level: "Pemula", wordIds: ["apple", "water", "school"] },
  { id: "silent-syllables", title: "Suku Kata Tersembunyi", description: "Kata panjang yang diucapkan lebih pendek dari tulisannya.", level: "Pemula", wordIds: ["comfortable", "vegetable"] },
];

export function getWord(id: string) {
  return VOCABULARY.find((w) => w.id === id);
}

/** Deterministic word for a given date (same word for everyone on the same day). */
export function wordOfTheDay(date: Date): Word {
  const day = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
  return VOCABULARY[day % VOCABULARY.length]!;
}
