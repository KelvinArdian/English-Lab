import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import {
  BookOpen,
  Clock,
  Sparkles,
  ArrowLeft,
  ArrowRight,
  Lightbulb,
  Search,
} from "lucide-react";
import { SKILL_LABELS, type Cefr } from "@/data/assessment";
import { EXERCISES, type LearningExercise } from "@/data/learning-exercises";
import { assessmentOverview, exerciseLevel } from "@/lib/learning-path";
import { useProgress } from "@/lib/progress-store";
import { GOAL_LABELS, GOAL_KEYS } from "@/lib/student-schemas";
import { LearningRecommendations } from "@/components/LearningRecommendations";
import { SpeakButton } from "@/components/SpeakButton";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/learning")({
  head: () => ({
    meta: [
      { title: "Jalur Belajar Personal — PronounceUp" },
      {
        name: "description",
        content:
          "Latihan sesuai hasil penempatan tersimpan, tujuan belajar, dan materi tata bahasa umum.",
      },
      { property: "og:title", content: "Jalur Belajar Personal — PronounceUp" },
      {
        property: "og:description",
        content:
          "Pelajaran yang dijelaskan, latihan per keterampilan, dan materi umum bahasa Inggris.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LearningPage,
});

type MaterialBlock = {
  heading?: string;
  text?: string;
  items?: string[];
  formula?: string[];
  remember?: string[];
  audioExample?: string;
};

type MaterialSection = {
  code: string;
  title: string;
  summary?: string;
  blocks: MaterialBlock[];
};

type GeneralTopicId = "parts-of-speech" | "tenses" | "modal-verbs";

type GeneralTopic = {
  id: GeneralTopicId;
  title: string;
  subtitle: string;
  description: string;
  badge: string;
  sections: MaterialSection[];
};

const GENERAL_TOPICS: GeneralTopic[] = [
  {
    id: "parts-of-speech",
    title: "Dasar Kalimat dan Jenis Kata",
    subtitle: "Parts of Speech",
    description:
      "Pelajari unsur pembentuk kalimat (S + P + O) serta 9 jenis kata dasar: Noun, Pronoun, Verb, Adjective, Adverb, Preposition, Conjunction, Interjection, dan Determiner.",
    badge: "9 Sub-materi",
    sections: [
      {
        code: "1.1",
        title: "Unsur-unsur Kalimat",
        summary:
          "Kalimat bahasa Inggris yang lengkap minimal punya subject (pelaku) dan predicate (kata kerja atau keterangan tentang subject). Urutan paling umum adalah S + P + O (Subject, Predicate/Verb, Object).",
        blocks: [
          {
            heading: "Contoh Kalimat Dasar",
            text: "Rina reads a book. (Rina adalah subject, reads adalah verb, a book adalah object.)",
            audioExample: "Rina reads a book.",
          },
          {
            heading: "Unsur-unsur Kalimat",
            items: [
              "Subject: orang atau benda yang melakukan atau yang sedang dibicarakan. Contoh: The students study.",
              "Verb: kata kerja, menunjukkan tindakan atau keadaan. Contoh: Rina writes.",
              "Object: yang dikenai tindakan. Contoh: Rina writes a letter.",
              "Complement: pelengkap, biasanya setelah to be atau linking verb. Contoh: She is a teacher. / The soup tastes good.",
              "Adverbial (keterangan): menjelaskan kapan, di mana, bagaimana, mengapa. Contoh: She studies at home every night.",
            ],
          },
          {
            remember: [
              "Dalam bahasa Inggris, kalimat wajib punya subject. Dalam bahasa Indonesia kita boleh bilang 'Sedang hujan', tetapi dalam bahasa Inggris harus 'It is raining.' (it di sini hanya subject formal).",
            ],
          },
        ],
      },
      {
        code: "1.2",
        title: "Noun (Kata Benda)",
        summary:
          "Kata yang menyebut nama orang, benda, tempat, binatang, atau ide. Contoh: teacher, book, Semarang, cat, happiness.",
        blocks: [
          {
            heading: "Jenis-jenis Noun",
            items: [
              "Common noun: nama umum, ditulis huruf kecil di tengah kalimat (city, girl, school).",
              "Proper noun: nama khusus, selalu diawali huruf kapital (Indonesia, Rina, Monday, Borobudur).",
              "Countable noun: bisa dihitung, punya bentuk tunggal dan jamak (one book, two books).",
              "Uncountable noun: tidak bisa dihitung satu per satu, tidak punya bentuk jamak (water, rice, information, advice, furniture, money). Salah: two informations → Benar: two pieces of information.",
              "Abstract noun: sesuatu yang tidak bisa disentuh (love, freedom, honesty).",
              "Collective noun: nama kelompok (team, family, class, audience).",
              "Compound noun: gabungan dua kata (toothbrush, classroom, bus stop).",
            ],
          },
          {
            heading: "Cara Membuat Bentuk Jamak (Plural)",
            items: [
              "Umumnya tambah -s: book → books.",
              "Berakhiran s, x, z, ch, sh tambah -es: bus → buses, box → boxes, watch → watches.",
              "Berakhiran konsonan + y, ubah y menjadi -ies: baby → babies, city → cities.",
              "Berakhiran vokal + y, tambah -s: boy → boys, day → days.",
              "Berakhiran f atau fe, biasanya menjadi -ves: leaf → leaves, knife → knives.",
              "Berakhiran o: ada yang -es (tomato → tomatoes) dan ada yang -s (photo → photos, piano → pianos).",
              "Tidak beraturan: man → men, woman → women, child → children, foot → feet, tooth → teeth, mouse → mice, person → people.",
              "Bentuk tunggal dan jamak sama: sheep, fish, deer.",
            ],
          },
        ],
      },
      {
        code: "1.3",
        title: "Pronoun (Kata Ganti)",
        summary: "Kata pengganti noun supaya tidak mengulang-ulang kata yang sama.",
        blocks: [
          {
            heading: "Jenis-jenis Pronoun",
            items: [
              "Subject pronoun (sebagai subject): I, you, he, she, it, we, they. Contoh: She studies hard.",
              "Object pronoun (sebagai object atau setelah preposition): me, you, him, her, it, us, them. Contoh: Rina helps me. / This gift is for them.",
              "Possessive adjective (kepemilikan, diikuti noun): my, your, his, her, its, our, their. Contoh: This is my book.",
              "Possessive pronoun (berdiri sendiri, menggantikan possessive adjective + noun): mine, yours, his, hers, ours, theirs. Contoh: This book is mine.",
              "Reflexive pronoun (pelaku dan objek sama): myself, yourself, himself, herself, itself, ourselves, yourselves, themselves. Contoh: She taught herself English.",
              "Demonstrative pronoun (menunjuk): this (dekat, tunggal), that (jauh, tunggal), these (dekat, jamak), those (jauh, jamak). Contoh: These are my shoes.",
              "Relative pronoun (menghubungkan klausa): who (orang), whom (orang sebagai objek), whose (kepemilikan), which (benda), that (orang/benda). Contoh: The girl who sits beside me is my friend.",
              "Indefinite pronoun (tidak spesifik): someone, anyone, everyone, no one, something, anything, nothing, everything. Contoh: Everyone is here.",
              "Interrogative pronoun (kata tanya): who, whom, whose, what, which.",
            ],
            audioExample: "She taught herself English.",
          },
          {
            remember: [
              "'its' (milik it) tidak memakai apostrof, sedangkan 'it's' adalah singkatan dari 'it is' atau 'it has'.",
            ],
          },
        ],
      },
      {
        code: "1.4",
        title: "Verb (Kata Kerja)",
        summary: "Kata yang menyatakan tindakan, keadaan, atau kejadian.",
        blocks: [
          {
            heading: "Jenis-jenis Verb",
            items: [
              "Action verb: menyatakan tindakan (run, eat, write).",
              "Linking verb: menghubungkan subject dengan complement (be, seem, become, look, feel, taste, smell, sound). Contoh: The cake smells good.",
              "Auxiliary verb (kata kerja bantu): membentuk tense, negatif, tanya — be (am, is, are, was, were), have (has, had), do (does, did), will.",
              "Modal verb: menyatakan kemampuan, kemungkinan, izin, kewajiban (can, could, may, might, must, should, will, would).",
              "Transitive verb: butuh objek. Contoh: She bought a bag.",
              "Intransitive verb: tidak butuh objek. Contoh: The baby sleeps.",
              "Regular & irregular verb: V2 dan V3 regular berakhiran -ed, sedangkan irregular berubah bentuk dan perlu dihafal.",
              "Stative verb (verb keadaan): tidak umum dipakai dalam bentuk -ing (know, like, love, want, need, believe, understand).",
              "Phrasal verb: verb + preposition/adverb dengan arti baru — look up (mencari), give up (menyerah), turn off (mematikan).",
            ],
          },
          {
            heading: "Penggunaan To Be (am, is, are, was, were, been, being)",
            items: [
              "I memakai am: I am a student.",
              "He, she, it, dan subject tunggal memakai is: She is happy.",
              "You, we, they, dan subject jamak memakai are: They are friends.",
              "Masa lampau: I, he, she, it memakai was; you, we, they memakai were.",
              "Bentuk negatif: tambah not (am not, isn't, aren't, wasn't, weren't).",
              "Bentuk tanya: balik urutan, to be di depan subject (Is she a nurse?).",
            ],
            audioExample: "The cake smells good.",
          },
        ],
      },
      {
        code: "1.5",
        title: "Adjective (Kata Sifat)",
        summary:
          "Kata yang menerangkan noun atau pronoun. Contoh: a beautiful garden, He is tall.",
        blocks: [
          {
            heading: "Posisi & Urutan Adjective (OSASCOMP)",
            items: [
              "Sebelum noun: a red car.",
              "Setelah linking verb atau to be: The car is red.",
              "Urutan jika lebih dari satu (OSASCOMP): Opinion (pendapat) → Size (ukuran) → Age (umur) → Shape (bentuk) → Color (warna) → Origin (asal) → Material (bahan) → Purpose (kegunaan).",
              "Contoh: a lovely small old round brown Javanese wooden table. (Dalam percakapan sehari-hari, jarang lebih dari tiga adjective.)",
            ],
          },
          {
            heading: "Degrees of Comparison (Tingkat Perbandingan)",
            formula: [
              "Positive (setara): as + adjective + as → She is as tall as her sister.",
              "Comparative (lebih): pendek + -er + than / more + panjang + than → He is taller than me. / This book is more interesting than that one.",
              "Superlative (paling): the + pendek + -est / the most + panjang → She is the tallest in the class. / This is the most beautiful place.",
            ],
          },
          {
            heading: "Aturan -er/-est vs more/most",
            items: [
              "Satu suku kata: pakai -er/-est (big, bigger, biggest).",
              "Dua suku kata berakhiran -y: ubah y menjadi i lalu -er/-est (happy, happier, happiest).",
              "Dua suku kata lain dan lebih: pakai more/most (careful, more careful, most careful).",
              "Tidak beraturan: good → better → best | bad → worse → worst | far → farther/further → farthest/furthest | little → less → least | many/much → more → most.",
            ],
          },
        ],
      },
      {
        code: "1.6",
        title: "Adverb (Kata Keterangan)",
        summary:
          "Kata yang menerangkan verb, adjective, atau adverb lain. Menjawab pertanyaan bagaimana, kapan, di mana, dan seberapa sering.",
        blocks: [
          {
            heading: "Jenis Adverb",
            items: [
              "Manner (cara): carefully, slowly, quickly, well. Contoh: She sings beautifully.",
              "Time (waktu): now, yesterday, soon, today.",
              "Place (tempat): here, there, outside, upstairs.",
              "Frequency (keseringan): always, usually, often, sometimes, rarely, never.",
              "Degree (tingkat): very, too, quite, extremely, so, enough.",
            ],
            audioExample: "She sings beautifully.",
          },
          {
            remember: [
              "Adverb of manner umumnya dibentuk dari adjective + -ly (quick → quickly). Pengecualian: good → well, fast tetap fast, hard tetap hard (She works hard, bukan hardly; hardly artinya hampir tidak).",
              "Posisi adverb of frequency: sebelum verb utama, tetapi sesudah to be (He always comes early. / He is always early.).",
            ],
          },
        ],
      },
      {
        code: "1.7",
        title: "Preposition (Kata Depan)",
        summary:
          "Kata yang menunjukkan hubungan antara noun dengan kata lain dalam kalimat, seperti waktu, tempat, dan arah.",
        blocks: [
          {
            heading: "Penggunaan Preposition Umum",
            items: [
              "Waktu: at untuk jam/saat tertentu (at 7 o'clock, at night); on untuk hari/tanggal (on Monday, on 17 August); in untuk bulan, tahun, abad, bagian hari (in May, in 2025, in the morning). Juga: for (durasi), since (titik awal), during (selama), by (paling lambat), until (sampai).",
              "Tempat: at untuk titik lokasi (at the bus stop); on untuk permukaan (on the table); in untuk ruang tertutup atau wilayah (in the room, in Indonesia).",
              "Arah: to, into, out of, through, across, along, toward, up, down.",
              "Posisi: in front of, behind, next to, beside, between, among, above, below, under, opposite.",
              "Pasangan kata tertentu: interested in, good at, afraid of, depend on, listen to, married to, different from, wait for.",
            ],
          },
        ],
      },
      {
        code: "1.8",
        title: "Conjunction (Kata Hubung)",
        summary: "Kata yang menghubungkan kata, frasa, atau klausa.",
        blocks: [
          {
            heading: "Jenis Conjunction",
            items: [
              "Coordinating conjunction (unsur sederajat) — FANBOYS: for (karena), and (dan), nor (juga tidak), but (tetapi), or (atau), yet (namun), so (jadi).",
              "Subordinating conjunction (klausa utama + bawahan): because, although/though, if, when, while, since, unless, so that, before, after.",
              "Correlative conjunction (berpasangan): both...and, either...or, neither...nor, not only...but also, whether...or.",
              "Conjunctive adverb (penghubung antarkalimat/klausa): however, therefore, moreover, otherwise, meanwhile, consequently.",
            ],
            audioExample: "Although it rained, we went to the beach.",
          },
          {
            remember: [
              "Jika klausa dengan although/because/if diletakkan di awal kalimat, gunakan tanda koma sebelum klausa utama: Although it rained, we went to the beach.",
            ],
          },
        ],
      },
      {
        code: "1.9",
        title: "Interjection dan Determiner",
        summary: "Kata seru perasaan dan kata penentu sebelum kata benda (noun).",
        blocks: [
          {
            items: [
              "Interjection: seruan perasaan. Contoh: Wow! Oh no! Hooray! Ouch!",
              "Determiner: kata yang mendahului noun untuk menentukan atau membatasi. Meliputi article (a, an, the), demonstrative (this, that), possessive (my, your), quantifier (some, any, many, much, few, little, all), dan angka (one, two, first).",
            ],
          },
        ],
      },
    ],
  },
  {
    id: "tenses",
    title: "Bentuk Waktu",
    subtitle: "12 Tenses",
    description:
      "Pahami pengelompokan 12 tense, aturan ejaan kata kerja (-s/-es, -ing, -ed), rumus positif/negatif/tanya, signal words, serta cara mudah membedakannya.",
    badge: "14 Sub-materi",
    sections: [
      {
        code: "2.0",
        title: "Pengantar Tenses & Aturan Ejaan",
        summary:
          "Tense menunjukkan kapan suatu kejadian terjadi (present, past, future) dan bagaimana sifat kejadiannya (simple, continuous, perfect, perfect continuous).",
        blocks: [
          {
            heading: "Cara Mudah Mengingat 4 Sifat Tense",
            items: [
              "Simple: kejadian biasa, kebiasaan, fakta, atau kejadian yang selesai.",
              "Continuous: kejadian sedang berlangsung (pakai V-ing).",
              "Perfect: kejadian yang sudah selesai sebelum titik waktu tertentu (pakai V3).",
              "Perfect continuous: kejadian yang sudah berlangsung selama beberapa waktu dan menekankan durasinya (pakai been + V-ing).",
            ],
          },
          {
            heading: "Aturan Menambah -s / -es (untuk he, she, it di Simple Present)",
            items: [
              "Umumnya tambah -s: work → works, read → reads.",
              "Berakhiran s, sh, ch, x, z, o, tambah -es: pass → passes, wash → washes, watch → watches, fix → fixes, go → goes.",
              "Berakhiran konsonan + y, ubah y menjadi -ies: study → studies, carry → carries.",
              "Berakhiran vokal + y, tambah -s: play → plays, enjoy → enjoys.",
              "Pengecualian: have → has.",
            ],
          },
          {
            heading: "Aturan Menambah -ing",
            items: [
              "Umumnya tambah -ing: work → working.",
              "Berakhiran -e, hilangkan e: make → making, write → writing.",
              "Berakhiran -ie, ubah menjadi -ying: lie → lying, die → dying.",
              "Satu suku kata berpola konsonan-vokal-konsonan, gandakan konsonan akhir: run → running, sit → sitting, swim → swimming.",
              "Dua suku kata dengan tekanan di suku kata akhir, gandakan konsonan akhir: begin → beginning, prefer → preferring.",
            ],
          },
          {
            heading: "Aturan Menambah -ed (V2 & V3 Verb Beraturan)",
            items: [
              "Umumnya tambah -ed: work → worked.",
              "Berakhiran -e, tambah -d: love → loved.",
              "Berakhiran konsonan + y, ubah menjadi -ied: study → studied.",
              "Berakhiran vokal + y, tambah -ed: play → played.",
              "Satu suku kata berpola konsonan-vokal-konsonan, gandakan konsonan: stop → stopped, plan → planned.",
            ],
          },
        ],
      },
      {
        code: "2.1",
        title: "Simple Present Tense",
        summary: "Tense yang dipakai untuk kejadian yang bersifat kebiasaan, tetap, atau fakta.",
        blocks: [
          {
            heading: "Fungsi",
            items: [
              "Kebiasaan atau rutinitas: She goes to campus every day.",
              "Fakta atau kebenaran umum: Water boils at 100 degrees Celsius. / The sun rises in the east.",
              "Jadwal tetap (kereta, pesawat, kelas): The train leaves at 7 a.m.",
              "Keadaan permanen: My uncle lives in Surabaya.",
              "Perasaan dan pendapat dengan stative verb: I love this song. / I think it is a good idea.",
            ],
            audioExample: "She goes to campus every day.",
          },
          {
            heading: "Rumus Kalimat Verbal & Nominal",
            formula: [
              "(+) S + V1 (+ s/es untuk he, she, it) → They study English every night. / She studies English every night.",
              "(-) S + do/does + not + V1 → They don't study English. / She doesn't study English.",
              "(?) Do/Does + S + V1? → Do they study English? / Does she study English?",
              "Nominal (tanpa verb biasa): He is a nurse. / He is not a nurse. / Is he a nurse?",
            ],
          },
          {
            heading: "Signal Words",
            text: "always, usually, often, sometimes, seldom, rarely, never, every day, every week, every month, once a week, twice a year, on Mondays, in the morning.",
          },
          {
            remember: [
              "Kalau sudah memakai does, verb kembali ke bentuk dasar tanpa -s (Benar: Does she go? — Salah: Does she goes?).",
              "Jangan memakai to be bersama verb biasa (Benar: She goes to school. — Salah: She is go to school.).",
              "Adverb of frequency diletakkan sebelum verb utama tetapi setelah to be: She always wakes up early. / She is always on time.",
            ],
          },
        ],
      },
      {
        code: "2.2",
        title: "Present Continuous Tense",
        summary: "Tense untuk kejadian yang sedang berlangsung saat ini.",
        blocks: [
          {
            heading: "Fungsi",
            items: [
              "Sedang terjadi saat berbicara: I am studying now.",
              "Sedang berlangsung di periode sekarang (tidak harus tepat saat bicara): She is writing her thesis this semester.",
              "Rencana pasti di masa depan dekat: We are meeting them tomorrow.",
              "Perubahan yang sedang terjadi: The weather is getting colder.",
              "Kebiasaan yang mengganggu (biasanya dengan always): He is always losing his keys.",
            ],
            audioExample: "The children are playing outside.",
          },
          {
            heading: "Rumus",
            formula: [
              "(+) S + am/is/are + V-ing → The children are playing outside.",
              "(-) S + am/is/are + not + V-ing → The children aren't playing outside.",
              "(?) Am/Is/Are + S + V-ing? → Are the children playing outside? / What are you doing?",
            ],
          },
          {
            heading: "Signal Words",
            text: "now, right now, at the moment, at present, currently, today, this week, this month, look!, listen!, tonight, tomorrow (untuk rencana).",
          },
          {
            remember: [
              "Stative verb tidak dipakai dalam continuous (know, understand, believe, want, need, like, love, hate, prefer, own, belong, seem, remember, mean). Benar: I know the answer.",
              "Jangan lupa to be-nya (Benar: She is studying. — Salah: She studying.).",
              "Jangan lupa menggandakan konsonan akhir pada kata seperti run (running) dan sit (sitting).",
            ],
          },
        ],
      },
      {
        code: "2.3",
        title: "Present Perfect Tense",
        summary:
          "Tense untuk kejadian yang sudah selesai tetapi masih berhubungan atau berdampak pada saat ini, tanpa menyebut waktu spesifik yang sudah lewat.",
        blocks: [
          {
            heading: "Fungsi",
            items: [
              "Kejadian lampau yang hasilnya terasa sekarang: I have lost my wallet. (Sekarang dompetnya hilang.)",
              "Pengalaman hidup: She has visited Bali twice.",
              "Berlangsung dari masa lalu sampai sekarang (dengan for atau since): They have lived here since 2020.",
              "Baru saja terjadi (just), sudah (already), belum (yet): I have just finished my homework.",
              "Hasil sekarang dari kejadian lampau: He has broken his leg, so he cannot walk.",
            ],
            audioExample: "She has visited Bali twice.",
          },
          {
            heading: "Rumus",
            formula: [
              "(+) S + have/has + V3 → I have eaten lunch. / She has eaten lunch. (has untuk he, she, it)",
              "(-) S + have/has + not + V3 → I haven't eaten lunch. / She hasn't eaten lunch.",
              "(?) Have/Has + S + V3? → Have you eaten lunch?",
            ],
          },
          {
            heading: "Signal Words & Perbedaan For vs Since",
            items: [
              "Signal words: just, already, yet, ever, never, so far, up to now, recently, lately, for, since, how long, many times, several times.",
              "for diikuti durasi (berapa lama): for two years, for ten minutes, for a long time.",
              "since diikuti titik awal waktu: since 2020, since Monday, since I was a child.",
            ],
          },
          {
            remember: [
              "Present perfect tidak boleh memakai keterangan waktu lampau spesifik seperti yesterday, last week, in 2019, two days ago (pakai simple past: I saw him yesterday).",
              "Setelah have/has selalu V3, bukan V2 (Benar: I have gone. — Salah: I have went.).",
              "'have been to' = pernah pergi dan sudah kembali; 'have gone to' = pergi dan belum kembali.",
            ],
          },
        ],
      },
      {
        code: "2.4",
        title: "Present Perfect Continuous Tense",
        summary:
          "Tense untuk kegiatan yang dimulai di masa lalu, masih berlangsung sampai sekarang (atau baru berhenti), dengan penekanan pada durasi atau prosesnya.",
        blocks: [
          {
            heading: "Fungsi",
            items: [
              "Kegiatan yang masih berlangsung: I have been studying for three hours.",
              "Kegiatan yang baru berhenti dan hasilnya terlihat: Her eyes are red. She has been crying.",
              "Kegiatan berulang dalam periode sampai sekarang: He has been going to the gym lately.",
            ],
            audioExample: "We have been waiting since 9 o'clock.",
          },
          {
            heading: "Rumus",
            formula: [
              "(+) S + have/has + been + V-ing → We have been waiting since 9 o'clock.",
              "(-) S + have/has + not + been + V-ing → We haven't been waiting long.",
              "(?) Have/Has + S + been + V-ing? → How long have you been learning English?",
            ],
          },
          {
            heading: "Signal Words",
            text: "for, since, all day, all morning, lately, recently, how long.",
          },
          {
            remember: [
              "Present perfect continuous menekankan proses/lamanya (I have been reading this book for a week), sedangkan present perfect biasa menekankan hasil/jumlah (I have read five chapters).",
              "Stative verb tetap memakai present perfect biasa: I have known her for years (bukan have been knowing).",
            ],
          },
        ],
      },
      {
        code: "2.5",
        title: "Simple Past Tense",
        summary: "Tense untuk kejadian yang sudah selesai pada waktu tertentu di masa lalu.",
        blocks: [
          {
            heading: "Fungsi",
            items: [
              "Kejadian yang sudah selesai di waktu tertentu: We visited Bali last year.",
              "Kebiasaan di masa lalu yang sekarang sudah tidak dilakukan: When I was a child, I played outside every day.",
              "Rangkaian kejadian berurutan: He woke up, took a shower, and left for school.",
            ],
            audioExample: "She bought a new bag yesterday.",
          },
          {
            heading: "Rumus",
            formula: [
              "(+) S + V2 → She bought a new bag yesterday.",
              "(-) S + did + not + V1 → She did not (didn't) buy a new bag.",
              "(?) Did + S + V1? → Did she buy a new bag?",
              "To be: They were at home last night. / They weren't at home. / Were they at home? (was untuk I, he, she, it; were untuk you, we, they)",
            ],
          },
          {
            heading: "Signal Words",
            text: "yesterday, last night, last week, last month, last year, two days ago, in 2020, when I was a child, just now, once, then.",
          },
          {
            remember: [
              "Setelah did (kalimat negatif & tanya), verb kembali ke V1 (Benar: Did she buy? — Salah: Did she bought?).",
              "Verb irregular harus dihafal (go → went, eat → ate, buy → bought; bukan goed, eated).",
              "Kalimat to be tidak memakai did: Was she happy? (bukan Did she was happy?).",
            ],
          },
        ],
      },
      {
        code: "2.6",
        title: "Past Continuous Tense",
        summary:
          "Tense untuk kejadian yang sedang berlangsung pada suatu waktu tertentu di masa lalu.",
        blocks: [
          {
            heading: "Fungsi",
            items: [
              "Sedang berlangsung pada waktu tertentu di masa lalu: At 8 p.m. last night, I was studying.",
              "Kegiatan panjang yang terpotong kejadian pendek (simple past): I was cooking when the phone rang.",
              "Dua kegiatan berlangsung bersamaan (dengan while): She was reading while he was cooking.",
              "Latar suasana dalam cerita (narrative): The sun was shining and the birds were singing.",
            ],
            audioExample: "I was cooking when the phone rang.",
          },
          {
            heading: "Rumus & Pola Kalimat",
            formula: [
              "(+) S + was/were + V-ing → They were playing football at 4 p.m.",
              "(-) S + was/were + not + V-ing → They weren't playing football.",
              "(?) Was/Were + S + V-ing? → Were they playing football?",
              "While + past continuous, simple past: While I was walking home, it started to rain.",
              "When + simple past, past continuous: When he arrived, we were having dinner.",
            ],
          },
          {
            heading: "Signal Words",
            text: "while, when, as, at that time, at 5 o'clock yesterday, all day yesterday, the whole evening.",
          },
          {
            remember: [
              "Gunakan was untuk I, he, she, it dan were untuk you, we, they.",
              "Stative verb tetap tidak dipakai dalam continuous (Benar: I knew him. — Salah: I was knowing him.).",
            ],
          },
        ],
      },
      {
        code: "2.7",
        title: "Past Perfect Tense",
        summary:
          "Tense untuk kejadian yang sudah selesai sebelum kejadian lampau lainnya. Dipakai saat ada dua kejadian di masa lalu untuk menunjukkan mana yang terjadi lebih dulu.",
        blocks: [
          {
            heading: "Fungsi",
            items: [
              "Kejadian yang lebih dulu dari kejadian lampau lain: When I arrived, the class had started. (Kelas mulai dulu, baru saya datang.)",
              "Sebab dari suatu kejadian lampau: She was sad because she had failed the exam.",
              "Dalam reported speech: He said that he had finished his work.",
            ],
            audioExample: "When I arrived, the class had started.",
          },
          {
            heading: "Rumus & Pola Kalimat",
            formula: [
              "(+) S + had + V3 → The movie had begun before we got there.",
              "(-) S + had + not + V3 → I hadn't eaten anything before the test.",
              "(?) Had + S + V3? → Had you finished your homework before dinner?",
              "After + past perfect, simple past: After she had finished her work, she went home.",
              "Before + simple past, past perfect: Before I arrived, the guests had left.",
            ],
          },
          {
            heading: "Signal Words",
            text: "before, after, by the time, already, just, never, when, until, as soon as, by + waktu lampau.",
          },
          {
            remember: [
              "Had dipakai untuk semua subject (I, he, she, they) tanpa perubahan, dan selalu diikuti V3 (had gone, had eaten, had written).",
              "Kejadian yang lebih dulu memakai past perfect; kejadian yang lebih akhir memakai simple past.",
            ],
          },
        ],
      },
      {
        code: "2.8",
        title: "Past Perfect Continuous Tense",
        summary:
          "Tense untuk kegiatan yang sudah berlangsung selama beberapa waktu sebelum kejadian lampau lain, dengan penekanan pada durasi atau prosesnya.",
        blocks: [
          {
            heading: "Fungsi",
            items: [
              "Kegiatan yang sudah berlangsung lama sebelum kejadian lampau lain: He had been waiting for an hour when the bus came.",
              "Sebab dari suatu keadaan di masa lalu: Her clothes were wet because she had been walking in the rain.",
            ],
            audioExample: "He had been waiting for an hour when the bus came.",
          },
          {
            heading: "Rumus",
            formula: [
              "(+) S + had + been + V-ing → They had been working for five hours before they took a break.",
              "(-) S + had + not + been + V-ing → I hadn't been sleeping well before the exam.",
              "(?) Had + S + been + V-ing? → Had you been studying before I called?",
            ],
          },
          {
            heading: "Signal Words",
            text: "for, since, how long, before, until, by the time.",
          },
          {
            remember: [
              "Past perfect menekankan hasil/selesainya, sedangkan past perfect continuous menekankan prosesnya yang berlangsung lama (sering muncul di narrative text).",
            ],
          },
        ],
      },
      {
        code: "2.9",
        title: "Simple Future Tense",
        summary:
          "Tense untuk kejadian yang akan terjadi di masa depan, dibentuk memakai will atau be going to.",
        blocks: [
          {
            heading: "Perbedaan Will vs Be Going To",
            items: [
              "will — keputusan spontan saat berbicara: The phone is ringing. I will answer it.",
              "will — janji: I will help you.",
              "will — prediksi/pendapat tanpa bukti kuat: I think it will rain tomorrow.",
              "will — tawaran dan permintaan: Will you open the door, please?",
              "be going to — rencana yang sudah diputuskan sebelumnya: We are going to visit Bali next month.",
              "be going to — prediksi berdasarkan bukti yang terlihat: Look at those dark clouds! It is going to rain.",
            ],
            audioExample: "We are going to visit Bali next month.",
          },
          {
            heading: "Rumus",
            formula: [
              "Dengan will: (+) S + will + V1 | (-) S + will not (won't) + V1 | (?) Will + S + V1?",
              "Contoh: She will call you tomorrow. / She won't call you tomorrow. / Will she call you tomorrow?",
              "Dengan be going to: (+) S + am/is/are + going to + V1 | (-) S + am/is/are + not + going to + V1 | (?) Am/Is/Are + S + going to + V1?",
              "Contoh: I am going to study tonight. / Are you going to study tonight?",
            ],
          },
          {
            heading: "Signal Words",
            text: "tomorrow, next week, next month, next year, soon, in the future, tonight, in two days, later, someday, in 2030.",
          },
          {
            remember: [
              "Setelah will langsung V1 tanpa to (Benar: will go — Salah: will to go).",
              "Dalam klausa waktu atau kondisi (if, when, before, after, as soon as), jangan pakai will (Benar: If it rains, I will stay home.).",
              "Dalam percakapan sehari-hari, will sering disingkat menjadi 'll (I'll, she'll).",
            ],
          },
        ],
      },
      {
        code: "2.10",
        title: "Future Continuous Tense",
        summary:
          "Tense untuk kejadian yang akan sedang berlangsung pada waktu tertentu di masa depan.",
        blocks: [
          {
            heading: "Fungsi",
            items: [
              "Sedang berlangsung pada waktu tertentu di masa depan: This time tomorrow, I will be flying to Jakarta.",
              "Kegiatan yang sudah terjadwal atau pasti: The students will be taking the test at 9 o'clock.",
              "Bertanya rencana orang lain dengan sopan: Will you be using the car tonight?",
            ],
            audioExample: "This time tomorrow, I will be flying to Jakarta.",
          },
          {
            heading: "Rumus",
            formula: [
              "(+) S + will be + V-ing → I will be studying at 8 p.m.",
              "(-) S + will not be + V-ing → I won't be studying at 8 p.m.",
              "(?) Will + S + be + V-ing? → Will you be studying at 8 p.m.?",
            ],
          },
          {
            heading: "Signal Words & Contoh Tambahan",
            text: "at this time tomorrow, at 8 p.m. tomorrow, next week at this time, when you arrive, this time next year. Contoh: When you arrive, I will be waiting at the station.",
          },
          {
            remember: [
              "Setelah will be, verb memakai -ing, dan stative verb tidak dipakai di sini (I will know, bukan I will be knowing).",
            ],
          },
        ],
      },
      {
        code: "2.11",
        title: "Future Perfect Tense",
        summary:
          "Tense untuk kejadian yang sudah selesai sebelum titik waktu tertentu di masa depan (seolah berdiri di masa depan dan melihat ke belakang).",
        blocks: [
          {
            heading: "Fungsi & Rumus",
            text: "Menyatakan bahwa suatu hal sudah rampung pada atau sebelum waktu tertentu di masa depan.",
            formula: [
              "(+) S + will have + V3 → By 2028, she will have graduated.",
              "(-) S + will not have + V3 → I won't have finished by noon.",
              "(?) Will + S + have + V3? → Will you have finished by noon?",
            ],
            audioExample: "I will have finished the report by Friday.",
          },
          {
            heading: "Signal Words",
            text: "by + waktu (by tomorrow, by 5 p.m., by next month, by 2030), by the time, before. Contoh tambahan: I will have finished the report by Friday.",
          },
          {
            remember: [
              "Kata 'by' sangat penting karena artinya 'paling lambat pada waktu itu', sedangkan 'until' artinya 'terus sampai waktu itu'.",
            ],
          },
        ],
      },
      {
        code: "2.12",
        title: "Future Perfect Continuous Tense",
        summary:
          "Tense untuk kegiatan yang berlangsung terus-menerus sampai titik waktu tertentu di masa depan, dengan penekanan pada durasi.",
        blocks: [
          {
            heading: "Fungsi & Rumus",
            text: "Menyatakan sudah berapa lama suatu kegiatan akan berlangsung ketika sampai pada waktu tertentu di masa depan.",
            formula: [
              "(+) S + will have been + V-ing → By June, I will have been teaching for ten years.",
              "(-) S + will not have been + V-ing → She won't have been working long.",
              "(?) Will + S + have been + V-ing? → Will you have been studying for two hours by then?",
            ],
            audioExample: "By the time he arrives, we will have been waiting for two hours.",
          },
          {
            heading: "Signal Words",
            text: "by + waktu + for + durasi, by the time. Contoh: By the time he arrives, we will have been waiting for two hours.",
          },
          {
            remember: [
              "Tense ini jarang dipakai dalam percakapan sehari-hari, tetapi sering muncul dalam soal ujian dan teks formal.",
            ],
          },
        ],
      },
      {
        code: "2.13",
        title: "Cara Membedakan Semua Tense",
        summary: "Gunakan dua pertanyaan kunci agar tidak bingung memilih tense yang tepat.",
        blocks: [
          {
            heading: "Pertanyaan 1: Kapan Terjadinya? & Pertanyaan 2: Bagaimana Sifatnya?",
            items: [
              "Kapan: Sekarang/kebiasaan (Present) | Sudah lewat (Past) | Belum terjadi (Future).",
              "Sifat: Biasa/fakta/selesai (Simple) | Sedang berlangsung (Continuous: to be + V-ing) | Selesai terkait waktu lain (Perfect: have/had/will have + V3) | Berlangsung lama dengan durasi (Perfect Continuous: have/had/will have + been + V-ing).",
            ],
          },
          {
            heading: "Rangkuman Rumus Positif & Contoh Kata 'study'",
            formula: [
              "Simple present (S + V1+s/es): I study English every day. (kebiasaan)",
              "Present continuous (S + am/is/are + V-ing): I am studying English now. (sedang berlangsung)",
              "Present perfect (S + have/has + V3): I have studied English for two years. (terkait sekarang)",
              "Present perfect continuous (S + have/has + been + V-ing): I have been studying English since morning. (durasi sampai sekarang)",
              "Simple past (S + V2): I studied English yesterday. (selesai di masa lalu)",
              "Past continuous (S + was/were + V-ing): I was studying English at 8 p.m. last night. (sedang berlangsung di masa lalu)",
              "Past perfect (S + had + V3): I had studied English before he came. (selesai lebih dulu)",
              "Past perfect continuous (S + had + been + V-ing): I had been studying English for two hours before he came.",
              "Simple future (S + will + V1): I will study English tomorrow. (rencana masa depan)",
              "Future continuous (S + will be + V-ing): I will be studying English at 8 p.m. tomorrow.",
              "Future perfect (S + will have + V3): I will have studied English by next month.",
              "Future perfect continuous (S + will have been + V-ing): I will have been studying English for a year by next month.",
            ],
          },
        ],
      },
    ],
  },
  {
    id: "modal-verbs",
    title: "Kata Kerja Modal",
    subtitle: "Modal Verbs",
    description:
      "Pelajari ciri khas modal verb, fungsi tiap modal (can, could, may, might, must, have to, should, will, would), perbedaan yang sering tertukar, hingga modal perfect.",
    badge: "5 Sub-materi",
    sections: [
      {
        code: "3.1",
        title: "Pengertian dan Ciri-ciri Modal Verbs",
        summary:
          "Modal verb adalah kata kerja bantu yang menambah makna pada verb utama, seperti kemampuan, kemungkinan, izin, kewajiban, saran, dan permintaan. Modal yang umum: can, could, may, might, must, should, will, would, shall, ought to, had better, need to, have to.",
        blocks: [
          {
            heading: "Ciri-ciri Modal",
            items: [
              "Selalu diikuti verb bentuk dasar (V1) tanpa to: She can swim. (bukan She can to swim)",
              "Tidak memakai -s untuk he, she, it: He can swim. (bukan He cans)",
              "Negatif dengan menambah not setelah modal: She cannot swim. / You must not enter.",
              "Tanya dengan memindahkan modal ke depan subject: Can she swim?",
              "Tidak punya bentuk -ing atau V3, sehingga kadang diganti ungkapan lain (be able to, have to).",
            ],
            audioExample: "She can swim.",
          },
        ],
      },
      {
        code: "3.2",
        title: "Fungsi Tiap Modal",
        summary: "Kegunaan spesifik masing-masing modal verb beserta contoh kalimatnya.",
        blocks: [
          {
            heading: "Kemampuan, Izin, dan Kemungkinan",
            items: [
              "Can: kemampuan sekarang (I can speak English.), izin informal (Can I borrow your pen?), kemungkinan umum (Rain can be heavy in this area.). Negatif: cannot / can't.",
              "Could: kemampuan masa lalu (I could swim when I was five.), permintaan sopan (Could you help me, please?), kemungkinan (It could be true.). Negatif: couldn't.",
              "May: izin formal (May I come in?), kemungkinan ~50% (It may rain this afternoon.). Negatif: may not.",
              "Might: kemungkinan lebih kecil dari may (She might be late.). Negatif: might not.",
            ],
            audioExample: "Could you help me, please?",
          },
          {
            heading: "Kewajiban, Saran, Ajakan, dan Kebiasaan",
            items: [
              "Must: kewajiban kuat dari pembicara (You must finish this today.), kesimpulan logis (He must be tired. He has worked all day.), larangan dengan must not (You must not smoke here.).",
              "Have to: keharusan karena aturan/keadaan luar (I have to wear a uniform at school.). Lampau: had to; masa depan: will have to. Negatif don't/doesn't have to = tidak perlu.",
              "Should & ought to: saran atau nasihat (You should see a doctor. / We ought to respect elders.). Negatif: shouldn't, ought not to.",
              "Had better: saran kuat, ada akibat buruk jika diabaikan (You had better hurry, or you will be late.).",
              "Shall: tawaran atau ajakan dengan subject I atau we (Shall we go? / Shall I open the window?).",
              "Will & would: will untuk janji, keputusan spontan, prediksi (I will call you.); would untuk tawaran sopan (Would you like some tea?), kebiasaan masa lalu (We would play here every summer.), dan bentuk lampau will di reported speech.",
              "Need to: kebutuhan (You need to submit it today.). Negatif: don't need to atau needn't.",
            ],
          },
        ],
      },
      {
        code: "3.3",
        title: "Perbedaan yang Sering Membingungkan",
        summary: "Membedakan pasangan modal yang sekilas mirip tetapi maknanya berbeda jauh.",
        blocks: [
          {
            heading: "Must not vs Don't have to",
            items: [
              "You must not smoke here. → berarti DILARANG.",
              "You don't have to come early. → berarti TIDAK PERLU (boleh datang atau tidak).",
            ],
          },
          {
            heading: "Must vs Have to",
            items: [
              "must: kewajiban yang datang dari perasaan atau keputusan pembicara (I must study harder.).",
              "have to: kewajiban dari aturan atau keadaan luar (I have to wear a helmet. It's the law.).",
            ],
          },
          {
            heading: "Meminta Izin & Tingkat Kepastian",
            items: [
              "Meminta izin: Can I...? (informal, teman dekat) → Could I...? (lebih sopan) → May I...? (paling formal).",
              "Sangat yakin benar (must): She must be at home. The lights are on.",
              "Mungkin (may / could): She may be at home.",
              "Kurang yakin (might): She might be at home.",
              "Yakin tidak (can't, bukan mustn't): She can't be at home. Her car is gone.",
            ],
            audioExample: "You don't have to come early.",
          },
        ],
      },
      {
        code: "3.4",
        title: "Modal Perfect (Modal + have + V3)",
        summary: "Bentuk modal yang dipakai untuk membicarakan kejadian di masa lalu.",
        blocks: [
          {
            heading: "Pola dan Makna Modal Perfect",
            formula: [
              "should have + V3: seharusnya dilakukan (tetapi tidak) → You should have studied harder.",
              "shouldn't have + V3: seharusnya tidak dilakukan (tetapi sudah terjadi) → I shouldn't have said that.",
              "could have + V3: sebenarnya bisa (tetapi tidak dilakukan) → She could have won the race.",
              "must have + V3: pasti sudah terjadi → He must have forgotten the date.",
              "might have / may have + V3: mungkin sudah terjadi → They might have left already.",
              "can't have + V3: tidak mungkin sudah terjadi → She can't have seen us.",
              "would have + V3: akan sudah terjadi (conditional type 3) → I would have helped you.",
            ],
            audioExample: "You should have studied harder.",
          },
        ],
      },
      {
        code: "3.5",
        title: "Pengganti Modal",
        summary:
          "Karena modal tidak punya semua bentuk (seperti V2, V3, atau bentuk future), digunakan ungkapan pengganti.",
        blocks: [
          {
            items: [
              "can diganti be able to: She will be able to drive next year.",
              "must diganti have to untuk masa lalu dan masa depan: I had to leave early yesterday.",
              "may (izin) diganti be allowed to: Students are allowed to use phones.",
            ],
            audioExample: "She will be able to drive next year.",
          },
        ],
      },
    ],
  },
];

const TOPIC_ICONS: Record<GeneralTopicId, typeof BookOpen> = {
  "parts-of-speech": BookOpen,
  tenses: Clock,
  "modal-verbs": Sparkles,
};

function Exercise({ exercise }: { exercise: LearningExercise }) {
  const [answer, setAnswer] = useState<number | null>(null);
  return (
    <>
      <p className="mt-4 font-semibold" lang="en">
        {exercise.prompt}
      </p>
      {exercise.audioText && (
        <div className="mt-3">
          <SpeakButton text={exercise.audioText} label="Dengar latihan" />
        </div>
      )}
      <div className="mt-3 flex flex-col gap-2">
        {exercise.options.map((option, i) => (
          <Button
            key={option}
            variant={answer === i ? "secondary" : "outline"}
            className="h-auto min-h-10 justify-start whitespace-normal text-left"
            aria-pressed={answer === i}
            onClick={() => setAnswer(i)}
          >
            {option}
          </Button>
        ))}
      </div>
      {answer !== null && (
        <p className="mt-3 text-sm text-muted-foreground" role="status">
          {answer === exercise.answer ? "Benar. " : "Belum tepat. "}
          {exercise.explanation}
        </p>
      )}
    </>
  );
}

function GeneralMaterialsSection() {
  const [selectedTopicId, setSelectedTopicId] = useState<GeneralTopicId | null>(null);
  const [query, setQuery] = useState("");

  const activeTopic = useMemo(
    () => GENERAL_TOPICS.find((t) => t.id === selectedTopicId) ?? null,
    [selectedTopicId]
  );

  const filteredSections = useMemo(() => {
    if (!activeTopic) return [];
    const q = query.trim().toLowerCase();
    if (!q) return activeTopic.sections;
    return activeTopic.sections.filter((sec) => {
      if (
        sec.title.toLowerCase().includes(q) ||
        sec.code.toLowerCase().includes(q) ||
        (sec.summary ?? "").toLowerCase().includes(q)
      ) {
        return true;
      }
      return sec.blocks.some(
        (b) =>
          (b.heading ?? "").toLowerCase().includes(q) ||
          (b.text ?? "").toLowerCase().includes(q) ||
          (b.items ?? []).some((item) => item.toLowerCase().includes(q)) ||
          (b.formula ?? []).some((f) => f.toLowerCase().includes(q)) ||
          (b.remember ?? []).some((r) => r.toLowerCase().includes(q))
      );
    });
  }, [activeTopic, query]);

  if (!activeTopic) {
    return (
      <section className="mt-8 border-t pt-6">
        <h2 className="font-display text-2xl">Materi Umum</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Pilih salah satu dari 3 materi tata bahasa dasar berikut untuk mempelajari pengertian, rumus, contoh kalimat, dan catatan pentingnya.
        </p>

        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {GENERAL_TOPICS.map((topic) => {
            const Icon = TOPIC_ICONS[topic.id];
            return (
              <button
                key={topic.id}
                type="button"
                onClick={() => {
                  setSelectedTopicId(topic.id);
                  setQuery("");
                }}
                className="card group flex flex-col items-start text-left transition-all hover:border-primary hover:shadow-md cursor-pointer"
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    <Icon className="h-5 w-5" aria-hidden />
                  </div>
                  <span className="chip text-xs">{topic.badge}</span>
                </div>
                <h3 className="mt-4 font-display text-xl text-foreground">
                  {topic.title}
                </h3>
                <p className="text-xs font-semibold uppercase tracking-wide text-primary">
                  {topic.subtitle}
                </p>
                <p className="mt-2 text-sm text-muted-foreground">
                  {topic.description}
                </p>
                <span className="mt-auto inline-flex items-center gap-1 pt-4 text-xs font-semibold text-primary">
                  Buka Materi <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                </span>
              </button>
            );
          })}
        </div>
      </section>
    );
  }

  return (
    <section className="mt-8 border-t pt-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            setSelectedTopicId(null);
            setQuery("");
          }}
          className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden /> Kembali ke Pilihan Materi Umum
        </button>

        <div className="flex flex-wrap gap-2">
          {GENERAL_TOPICS.map((t) => (
            <Button
              key={t.id}
              type="button"
              size="sm"
              variant={t.id === activeTopic.id ? "default" : "outline"}
              onClick={() => {
                setSelectedTopicId(t.id);
                setQuery("");
              }}
            >
              {t.subtitle}
            </Button>
          ))}
        </div>
      </div>

      <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="chip">{activeTopic.subtitle}</span>
          <h2 className="mt-2 font-display text-3xl text-foreground">
            {activeTopic.title}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {activeTopic.description}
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
            placeholder="Cari sub-materi atau kata kunci..."
            className="w-full rounded-xl border bg-card py-2.5 pl-10 pr-4 text-sm text-foreground"
          />
        </div>
      </div>

      {!query && (
        <div className="mt-5 flex flex-wrap gap-2">
          {activeTopic.sections.map((sec) => (
            <a
              key={sec.code}
              href={`#materi-${sec.code}`}
              className="rounded-full border bg-card px-3 py-1 text-xs font-medium text-foreground transition-colors hover:border-primary hover:text-primary"
            >
              {sec.code} {sec.title}
            </a>
          ))}
        </div>
      )}

      <div className="mt-6 space-y-5">
        {filteredSections.length === 0 ? (
          <div className="rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">
            Tidak ada sub-materi yang cocok dengan pencarian "{query}".
          </div>
        ) : (
          filteredSections.map((sec) => (
            <article
              key={sec.code}
              id={`materi-${sec.code}`}
              className="card scroll-mt-24 space-y-4"
            >
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="rounded-lg bg-primary/10 px-2.5 py-1 font-mono text-xs font-bold text-primary">
                  {sec.code}
                </span>
                <h3 className="font-display text-xl text-foreground">
                  {sec.title}
                </h3>
              </div>

              {sec.summary && (
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {sec.summary}
                </p>
              )}

              <div className="space-y-4">
                {sec.blocks.map((block, idx) => (
                  <div key={idx} className="space-y-2">
                    {block.heading && (
                      <h4 className="text-sm font-semibold text-foreground">
                        {block.heading}
                      </h4>
                    )}

                    {block.text && (
                      <p className="text-sm leading-relaxed text-foreground">
                        {block.text}
                      </p>
                    )}

                    {block.formula && block.formula.length > 0 && (
                      <div className="rounded-xl border bg-muted/60 p-3.5 space-y-1.5">
                        {block.formula.map((line, fIdx) => (
                          <p
                            key={fIdx}
                            className="font-mono text-xs leading-relaxed text-foreground sm:text-sm"
                          >
                            {line}
                          </p>
                        ))}
                      </div>
                    )}

                    {block.items && block.items.length > 0 && (
                      <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-foreground">
                        {block.items.map((item, iIdx) => (
                          <li key={iIdx}>{item}</li>
                        ))}
                      </ul>
                    )}

                    {block.audioExample && (
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <SpeakButton
                          text={block.audioExample}
                          label={`Dengar contoh: "${block.audioExample}"`}
                        />
                      </div>
                    )}

                    {block.remember && block.remember.length > 0 && (
                      <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-sm text-amber-950 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-100">
                        <p className="mb-1.5 flex items-center gap-1.5 font-semibold">
                          <Lightbulb className="h-4 w-4 shrink-0" aria-hidden />
                          Hal yang harus diingat
                        </p>
                        <ul className="list-disc space-y-1 pl-5 text-xs leading-relaxed sm:text-sm">
                          {block.remember.map((note, rIdx) => (
                            <li key={rIdx}>{note}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  );
}

function LearningPage() {
  const { data, mode, error, reviewed } = useProgress();
  const { latest } = assessmentOverview(data?.attempts ?? []);
  const goals = data?.goals.map((g) => g.goalKey) ?? [];
  if (mode === "loading")
    return (
      <p className="mx-auto max-w-6xl px-4 py-10" role="status">
        Memuat jalur belajar...
      </p>
    );
  if (error)
    return (
      <p role="alert" className="mx-auto max-w-6xl px-4 py-10 text-destructive">
        {error}
      </p>
    );

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl">Jalur Belajar Personal</h1>
          <p className="mt-2 text-muted-foreground">
            {latest
              ? `Berdasarkan tes ${new Date(latest.completedAt).toLocaleDateString("id-ID")} · ${latest.version}`
              : "Belum ada hasil tes tersimpan untuk menentukan level latihan."}
          </p>
        </div>
        <Button variant="outline" asChild>
          <Link to={mode === "guest" ? "/auth" : "/profile"}>
            Ubah tujuan belajar
          </Link>
        </Button>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {GOAL_KEYS.filter((key) => goals.includes(key)).map((key) => (
          <span className="chip" key={key}>
            {GOAL_LABELS[key]}
          </span>
        ))}
      </div>
      {!goals.length && (
        <p className="mt-3 text-sm text-muted-foreground">
          Belum ada tujuan dipilih.
        </p>
      )}
      {latest?.source === "device_import" && (
        <p className="mt-3 text-sm text-muted-foreground">
          Hasil dipindahkan dari perangkat dan tidak diverifikasi ulang.
        </p>
      )}

      <LearningRecommendations showLink={false} />

      <section className="mt-8 border-t pt-6">
        <h2 className="font-display text-2xl">Latihan per keterampilan</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Jawaban latihan tidak mengubah skor penempatan. Materi latihan contoh; bukan tes resmi.
        </p>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {(["vocabulary", "grammar", "listening"] as const).map((skill) => {
            const level = exerciseLevel(latest, skill);
            return (
              <article className="rounded-lg border bg-card p-5" key={skill}>
                <h3 className="font-semibold">{SKILL_LABELS[skill]}</h3>
                {level ? (
                  <>
                    <span className="chip mt-2">{level}</span>
                    <Exercise
                      key={`${latest?.id}-${skill}-${level}`}
                      exercise={EXERCISES[skill][level]}
                    />
                    {skill === "vocabulary" && (
                      <p className="mt-4 text-sm text-muted-foreground">
                        {reviewed.size} kata ditandai dipelajari ·{" "}
                        <Link to="/vocabulary" className="text-primary underline">
                          Koleksi kosakata dasar
                        </Link>
                      </p>
                    )}
                  </>
                ) : (
                  <p className="mt-3 text-muted-foreground">
                    Belum ada jawaban tes untuk keterampilan ini.
                  </p>
                )}
              </article>
            );
          })}
        </div>
      </section>

      <GeneralMaterialsSection />
    </div>
  );
}
