import { LESSONS, getWord } from "@/data/vocabulary";
import { assessmentOverview, exerciseLevel, learningPath } from "@/lib/learning-path";
import type { StudentData } from "@/lib/student.functions";
import type { UIMessage } from "ai";

export const SPEAKING_TOPICS = ["Daily routine", "Food and drinks", "School and study", "Travel", "Work", "Hobbies"];
export const SPEAKING_LIMITS = { requestsPerDay: 60, turnsPerSession: 40, recordingSeconds: 60, audioBytes: 8 * 1024 * 1024 };
export function speakingContext(student: StudentData) {
  const { latest } = assessmentOverview(student.attempts);
  const levels = { vocabulary: exerciseLevel(latest, "vocabulary"), grammar: exerciseLevel(latest, "grammar"), listening: exerciseLevel(latest, "listening") };
  const lessons = LESSONS.filter((l) => student.lessons.includes(l.id));
  const words = [...new Set(lessons.flatMap((l) => l.wordIds))].flatMap((id) => { const word = getWord(id); return word ? [{ word: word.word, expression: word.example }] : []; });
  return { levels, assessmentId: latest?.id ?? null, goals: student.goals.map((g) => g.goalKey), lessons: lessons.map((l) => ({ id: l.id, title: l.title })), words, nextLessons: learningPath(student.attempts, student.goals.map((g) => g.goalKey), new Set(student.lessons)).filter((l) => !l.completed).map((l) => ({ id: l.lesson.id, title: l.lesson.title, reason: l.reason })) };
}
export type SpeakingContext = ReturnType<typeof speakingContext>;
export type SpeakingConversation = { id: string; topic: string; context: SpeakingContext; messages: UIMessage[]; endedAt: string | null; createdAt: string };
export function messageText(message: UIMessage) { return message.parts.flatMap((p) => p.type === "text" ? [p.text] : []).join("\n"); }
export function practicedExpressions(messages: UIMessage[], context: SpeakingContext) {
  const spoken = messages.filter((m) => m.role === "user").map(messageText).join(" ").toLowerCase();
  return context.words.filter((w) => new RegExp(`\\b${w.word}\\b`, "i").test(spoken));
}