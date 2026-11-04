import { GRAMMAR, LISTENING, VOCAB, SPEAKING, type McQuestion, type Question, type SkillId } from "./assessment";

// Parallel form: same skill, CEFR band, item count and scoring rule as placement v1.
// Nominal equivalence, not psychometric calibration or an official CEFR examination.
export const POST_VERSION = "post-v1";
const vocabulary: [string, string[], number][] = [
  ["What is the English word for 'anjing'?", ["cat", "dog", "bird", "fish"], 1],
  ["Choose the opposite of 'hot'.", ["warm", "long", "cold", "fast"], 2],
  ["I need to ___ a room at the hotel.", ["book", "read", "write", "open"], 0],
  ["A person who prepares meals in a restaurant is a ___.", ["pilot", "farmer", "nurse", "chef"], 3],
  ["He was ___ about his interview and could not relax.", ["anxious", "generous", "curious", "patient"], 0],
  ["The store plans to ___ its prices next week.", ["rise", "raise", "arise", "grow"], 1],
  ["Pollution has a ___ effect on wildlife.", ["considerate", "detrimental", "dutiful", "tentative"], 1],
  ["Choose the word closest in meaning to 'hesitant'.", ["eager", "uncertain", "confident", "careless"], 1],
  ["Her explanation was ___: clear, convincing, and logically sound.", ["cogent", "candid", "callous", "copious"], 0],
  ["To 'aggravate' a difficulty means to ___ it.", ["solve", "ignore", "worsen", "explain"], 2],
];
const grammar: [string, string[], number][] = [
  ["He ___ a teacher.", ["am", "is", "are", "be"], 1],
  ["We ___ breakfast every morning.", ["eats", "eating", "eat", "am eat"], 2],
  ["Last week they ___ to the museum.", ["go", "went", "gone", "going"], 1],
  ["This film is ___ than that one.", ["interesting", "more interesting", "most interesting", "interestinger"], 1],
  ["He has worked here ___ 2020.", ["for", "since", "from", "during"], 1],
  ["If it snows tonight, we ___ indoors tomorrow.", ["stay", "stayed", "will stay", "would stayed"], 2],
  ["If she ___ about the concert, she would have attended.", ["knew", "had known", "have known", "would know"], 1],
  ["The documents ___ before the director arrived.", ["has checked", "was checking", "had been checked", "checks"], 2],
  ["___ had we left than the rain began.", ["No sooner", "Hardly", "As soon", "Barely"], 0],
  ["It's high time they ___ responsibility.", ["take", "took", "will take", "have taken"], 1],
];
const listening: [string, string, string[], number][] = [
  ["My name is Anna. I am eleven years old and I have a green bag.", "What colour is Anna's bag?", ["Blue", "Red", "Green", "Black"], 2],
  ["The library opens at eight in the morning and closes at five in the afternoon. It is closed on Monday.", "When is the library closed?", ["Monday", "Sunday", "Every afternoon at eight", "Saturday"], 0],
  ["I planned to take the train to college, but it was delayed. I walked instead, and the journey took thirty minutes.", "Why did the speaker walk?", ["The train was delayed", "Walking is healthy", "The train was full", "College is next door"], 0],
  ["Although the council approved a new stadium, some residents argued that the funds should have been used to improve hospitals.", "What did some residents prefer?", ["A smaller stadium", "Better hospitals", "A new council", "Free stadium tickets"], 1],
  ["While online courses offer convenient access, critics argue that they weaken the spontaneous discussions through which students often develop a deeper understanding.", "What concern do critics raise?", ["Courses cost too much", "Students lose convenience", "Spontaneous learning discussions decline", "Classrooms are overcrowded"], 2],
];
function parallel(bank: McQuestion[], items: [string, string[], number][]): McQuestion[] {
  return bank.map((q, i) => {
    const item = items[i];
    if (!item) throw new Error("Missing parallel assessment item");
    return { ...q, id: `p-${q.id}`, prompt: item[0], options: item[1], answer: item[2] };
  });
}
export const POST_SCORED = [...parallel(VOCAB, vocabulary), ...parallel(GRAMMAR, grammar), ...LISTENING.map((q, i) => {
  const item = listening[i];
  if (!item) throw new Error("Missing listening item");
  return { ...q, id: `p-${q.id}`, audioText: item[0], prompt: item[1], options: item[2], answer: item[3] };
})];
export const POST_SECTIONS: { skill: SkillId; questions: Question[] }[] = [
  ...(["vocabulary", "grammar", "listening"] as const).map((skill) => ({ skill, questions: POST_SCORED.filter((q) => q.skill === skill) })),
  { skill: "speaking" as const, questions: SPEAKING.map((q) => ({ ...q, id: `p-${q.id}` })) },
];
export const POST_QUESTIONS = POST_SECTIONS.flatMap((s) => s.questions);