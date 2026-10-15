// Placement assessment question bank. Answer keys live here; bump ASSESSMENT_VERSION when questions change.
export const ASSESSMENT_VERSION = "v1";

export const CEFR_LEVELS = ["A1", "A2", "B1", "B2", "C1"] as const;
export type Cefr = (typeof CEFR_LEVELS)[number];

export type SkillId = "vocabulary" | "grammar" | "listening" | "speaking";

export type McQuestion = {
  id: string;
  skill: "vocabulary" | "grammar" | "listening";
  level: Cefr;
  prompt: string;
  /** Listening only: text read aloud by the browser voice. */
  audioText?: string;
  options: string[];
  answer: number; // index into options
};

export type SpeakingPrompt = { id: string; skill: "speaking"; level: Cefr; prompt: string; modelText?: string };

export type Question = McQuestion | SpeakingPrompt;

export const SKILL_LABELS: Record<SkillId, string> = {
  vocabulary: "Kosakata",
  grammar: "Tata Bahasa",
  listening: "Mendengarkan",
  speaking: "Berbicara & Pengucapan",
};

export const VOCAB: McQuestion[] = [
  { id: "v1", skill: "vocabulary", level: "A1", prompt: "What is the English word for 'kucing'?", options: ["dog", "cat", "bird", "fish"], answer: 1 },
  { id: "v2", skill: "vocabulary", level: "A1", prompt: "Choose the opposite of 'big'.", options: ["tall", "long", "small", "fat"], answer: 2 },
  { id: "v3", skill: "vocabulary", level: "A2", prompt: "I need to ___ a ticket for the train.", options: ["book", "read", "write", "open"], answer: 0 },
  { id: "v4", skill: "vocabulary", level: "A2", prompt: "A person who works in a hospital and takes care of patients is a ___.", options: ["pilot", "farmer", "nurse", "chef"], answer: 2 },
  { id: "v5", skill: "vocabulary", level: "B1", prompt: "She was ___ about the exam, so she couldn't sleep.", options: ["anxious", "generous", "curious", "patient"], answer: 0 },
  { id: "v6", skill: "vocabulary", level: "B1", prompt: "The company decided to ___ its prices next month.", options: ["rise", "raise", "arise", "grow"], answer: 1 },
  { id: "v7", skill: "vocabulary", level: "B2", prompt: "The new policy had a ___ effect on small businesses.", options: ["considerate", "detrimental", "dutiful", "tentative"], answer: 1 },
  { id: "v8", skill: "vocabulary", level: "B2", prompt: "Choose the word closest in meaning to 'reluctant'.", options: ["eager", "unwilling", "confident", "careless"], answer: 1 },
  { id: "v9", skill: "vocabulary", level: "C1", prompt: "His argument was so ___ that nobody could find a flaw in it.", options: ["cogent", "candid", "callous", "copious"], answer: 0 },
  { id: "v10", skill: "vocabulary", level: "C1", prompt: "To 'exacerbate' a problem means to ___ it.", options: ["solve", "ignore", "worsen", "explain"], answer: 2 },
];

export const GRAMMAR: McQuestion[] = [
  { id: "g1", skill: "grammar", level: "A1", prompt: "She ___ a student.", options: ["am", "is", "are", "be"], answer: 1 },
  { id: "g2", skill: "grammar", level: "A1", prompt: "I ___ rice every day.", options: ["eats", "eating", "eat", "am eat"], answer: 2 },
  { id: "g3", skill: "grammar", level: "A2", prompt: "Yesterday we ___ to the beach.", options: ["go", "went", "gone", "going"], answer: 1 },
  { id: "g4", skill: "grammar", level: "A2", prompt: "This book is ___ than that one.", options: ["interesting", "more interesting", "most interesting", "interestinger"], answer: 1 },
  { id: "g5", skill: "grammar", level: "B1", prompt: "I have lived here ___ 2019.", options: ["for", "since", "from", "during"], answer: 1 },
  { id: "g6", skill: "grammar", level: "B1", prompt: "If it rains tomorrow, we ___ at home.", options: ["stay", "stayed", "will stay", "would stayed"], answer: 2 },
  { id: "g7", skill: "grammar", level: "B2", prompt: "If I ___ about the meeting, I would have come.", options: ["knew", "had known", "have known", "would know"], answer: 1 },
  { id: "g8", skill: "grammar", level: "B2", prompt: "The report ___ by the manager before the meeting started.", options: ["has reviewed", "was reviewing", "had been reviewed", "reviews"], answer: 2 },
  { id: "g9", skill: "grammar", level: "C1", prompt: "___ had I arrived than the phone rang.", options: ["No sooner", "Hardly", "As soon", "Barely"], answer: 0 },
  { id: "g10", skill: "grammar", level: "C1", prompt: "It's high time we ___ a decision.", options: ["make", "made", "will make", "have made"], answer: 1 },
];

export const LISTENING: McQuestion[] = [
  { id: "l1", skill: "listening", level: "A1", audioText: "Hello, my name is Tom. I am ten years old and I have a red bike.", prompt: "What colour is Tom's bike?", options: ["Blue", "Red", "Green", "Black"], answer: 1 },
  { id: "l2", skill: "listening", level: "A2", audioText: "The shop opens at nine in the morning and closes at six in the evening, but on Sunday it is closed.", prompt: "When is the shop closed?", options: ["Saturday", "Every evening at nine", "Sunday", "Monday morning"], answer: 2 },
  { id: "l3", skill: "listening", level: "B1", audioText: "I was going to take the bus to work, but it was so late that I decided to walk instead. Luckily, it only took twenty minutes.", prompt: "Why did the speaker walk?", options: ["The bus was late", "Walking is healthy", "The bus was full", "Work is next door"], answer: 0 },
  { id: "l4", skill: "listening", level: "B2", audioText: "Although the city council approved the new park, several residents argued that the money would have been better spent on repairing roads.", prompt: "What did some residents think?", options: ["The park was too small", "Roads should have been the priority", "The council should resign", "The park should be free"], answer: 1 },
  { id: "l5", skill: "listening", level: "C1", audioText: "While remote work undeniably offers flexibility, critics contend that it gradually erodes the informal exchanges through which much organisational knowledge is transmitted.", prompt: "What concern do critics raise?", options: ["Remote work is too expensive", "Workers become less flexible", "Informal knowledge sharing declines", "Offices are overcrowded"], answer: 2 },
];

export const SPEAKING: SpeakingPrompt[] = [
  { id: "s1", skill: "speaking", level: "A1", prompt: "Bacalah kalimat ini dengan suara keras:", modelText: "I think three of my friends are coming to school today." },
  { id: "s2", skill: "speaking", level: "A2", prompt: "Ceritakan dalam bahasa Inggris apa yang kamu lakukan kemarin (30–60 detik)." },
  { id: "s3", skill: "speaking", level: "B1", prompt: "Give your opinion: Should students use phones at school? Why? (30–60 detik)" },
];

export const SECTIONS: { skill: SkillId; questions: Question[] }[] = [
  { skill: "vocabulary", questions: VOCAB },
  { skill: "grammar", questions: GRAMMAR },
  { skill: "listening", questions: LISTENING },
  { skill: "speaking", questions: SPEAKING },
];

export const ALL_QUESTIONS: Question[] = SECTIONS.flatMap((s) => s.questions);
export const SCORED_QUESTIONS: McQuestion[] = [...VOCAB, ...GRAMMAR, ...LISTENING];

export const SPEAKING_UNASSESSED_REASON =
  "Belum ada layanan penilaian pengucapan yang terhubung. Rekaman hanya untuk latihan dan tidak dinilai.";
