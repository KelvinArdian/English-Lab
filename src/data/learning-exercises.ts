import type { Cefr } from "@/data/assessment";

export type LearningExercise = { prompt: string; options: string[]; answer: number; explanation: string; audioText?: string };
// Practice content is independent of the placement bank; it never changes placement estimates.
export const EXERCISES: Record<"vocabulary" | "grammar" | "listening", Record<Cefr, LearningExercise>> = {
  vocabulary: {
    A1: { prompt: "Choose the word for ‘rumah’.", options: ["house", "street", "garden"], answer: 0, explanation: "House berarti rumah." },
    A2: { prompt: "Could you ___ me your pen?", options: ["borrow", "lend", "keep"], answer: 1, explanation: "Lend berarti meminjamkan kepada orang lain." },
    B1: { prompt: "The flight was ___ because of the storm.", options: ["delayed", "expanded", "invited"], answer: 0, explanation: "Delayed berarti tertunda." },
    B2: { prompt: "The proposal is feasible. It is ___.", options: ["impossible", "practical", "irrelevant"], answer: 1, explanation: "Feasible berarti dapat dilaksanakan." },
    C1: { prompt: "Her explanation was unequivocal: it was ___.", options: ["ambiguous", "unmistakably clear", "incomplete"], answer: 1, explanation: "Unequivocal berarti jelas dan tidak ambigu." },
  },
  grammar: {
    A1: { prompt: "They ___ happy today.", options: ["is", "are", "am"], answer: 1, explanation: "They memakai bentuk be ‘are’." },
    A2: { prompt: "We ___ dinner when the phone rang.", options: ["were having", "have", "are having"], answer: 0, explanation: "Past continuous menyatakan kegiatan yang sedang berlangsung saat kejadian lampau lain terjadi." },
    B1: { prompt: "You ___ wear a seatbelt. It is required.", options: ["might", "must", "would"], answer: 1, explanation: "Must menyatakan kewajiban." },
    B2: { prompt: "I wish I ___ more time to study.", options: ["have", "had", "will have"], answer: 1, explanation: "Wish + past simple untuk keadaan sekarang yang diharapkan berbeda." },
    C1: { prompt: "Not only ___ the project, but she also funded it.", options: ["she led", "did she lead", "she did lead"], answer: 1, explanation: "Not only di awal klausa memerlukan inversi: did she lead." },
  },
  listening: {
    A1: { audioText: "Anna has a small dog. Its name is Max.", prompt: "What pet does Anna have?", options: ["A cat", "A dog", "A bird"], answer: 1, explanation: "Anna mengatakan ‘a small dog’." },
    A2: { audioText: "Our train leaves at half past eight. Let's meet at the station at eight.", prompt: "When will they meet?", options: ["8:00", "8:30", "9:00"], answer: 0, explanation: "Mereka bertemu pukul delapan sebelum keberangkatan." },
    B1: { audioText: "I enjoyed the film, but the ending seemed rather predictable. The actors were excellent though.", prompt: "What disappointed the speaker?", options: ["The acting", "The ending", "The music"], answer: 1, explanation: "Pembicara menilai akhir cerita mudah ditebak." },
    B2: { audioText: "The museum will waive admission fees for local residents, provided they bring proof of address.", prompt: "What must residents bring?", options: ["A membership card", "Proof of address", "An advance booking"], answer: 1, explanation: "Pembebasan biaya mensyaratkan bukti alamat." },
    C1: { audioText: "The initiative has been praised for its ambition, yet its reliance on voluntary contributions casts doubt on its long-term viability.", prompt: "What undermines the initiative's prospects?", options: ["Lack of ambition", "Dependence on voluntary funding", "Excessive regulation"], answer: 1, explanation: "Ketergantungan pada kontribusi sukarela menimbulkan keraguan keberlanjutan." },
  },
};

export function speakingPrompt(level: Cefr, goals: string[]) {
  const topic = goals.includes("work") ? "your work or a job you would like" : goals.includes("travel") ? "a place you would like to visit" : goals.includes("exam") ? "the advantages and disadvantages of online learning" : goals.includes("school") ? "your school or a subject you enjoy" : "your daily routine";
  const task: Record<Cefr, string> = { A1: "Say three simple sentences about", A2: "Describe, using present and past sentences,", B1: "Explain your experience and give reasons about", B2: "Compare two perspectives and justify your view on", C1: "Develop a nuanced argument, including a counterargument, about" };
  return `${task[level]} ${topic}.`;
}