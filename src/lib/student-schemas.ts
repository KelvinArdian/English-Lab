import { z } from "zod";
import { VOCABULARY, LESSONS } from "@/data/vocabulary";
import { SCORED_QUESTIONS, CEFR_LEVELS } from "@/data/assessment";

const wordIds = VOCABULARY.map((w) => w.id) as [string, ...string[]];
const lessonIds = LESSONS.map((l) => l.id) as [string, ...string[]];
const questionIds = new Set(SCORED_QUESTIONS.map((q) => q.id));

export const GOAL_KEYS = ["school", "work", "travel", "exam", "conversation", "other"] as const;
export const GOAL_LABELS: Record<(typeof GOAL_KEYS)[number], string> = {
  school: "Sekolah / kuliah",
  work: "Pekerjaan",
  travel: "Bepergian",
  exam: "Ujian (TOEFL/IELTS)",
  conversation: "Percakapan sehari-hari",
  other: "Lainnya",
};

export const wordSchema = z.object({ wordId: z.enum(wordIds), reviewed: z.boolean() });
export const lessonSchema = z.object({ lessonId: z.enum(lessonIds) });
export const sessionSchema = z.object({
  wordId: z.enum(wordIds),
  durationSec: z.number().int().min(1).max(600),
});

export const answersSchema = z.object({
  answers: z
    .record(z.string(), z.number().int().min(0).max(10))
    .refine((a) => Object.keys(a).every((k) => questionIds.has(k)), "Jawaban tidak valid.")
    .refine((a) => Object.keys(a).length > 0, "Belum ada soal yang dijawab."),
});

const cefrEst = z.enum([...CEFR_LEVELS, "Pra-A1"]);
const skillResult = z.object({
  skill: z.enum(["vocabulary", "grammar", "listening"]),
  total: z.number().int().min(0).max(50),
  answered: z.number().int().min(0).max(50),
  correct: z.number().int().min(0).max(50),
  incorrect: z.number().int().min(0).max(50),
  percent: z.number().min(0).max(100),
  cefr: cefrEst,
});
export const deviceAttemptSchema = z.object({
  version: z.string().max(10),
  completedAt: z.string().datetime(),
  questionsAnswered: z.number().int().min(1).max(100),
  skills: z.array(skillResult).length(3),
  unassessed: z.array(z.object({ skill: z.literal("speaking"), reason: z.string().max(300) })).max(4),
});
export const importSchema = z.object({ attempts: z.array(deviceAttemptSchema).min(1).max(50) });

export const profileSchema = z.object({
  displayName: z.string().trim().min(1, "Nama wajib diisi.").max(60, "Nama maksimal 60 karakter."),
  levelSelf: z.enum(CEFR_LEVELS).nullable(),
  goals: z.array(z.enum(GOAL_KEYS)).max(GOAL_KEYS.length),
  note: z.string().trim().max(300, "Catatan maksimal 300 karakter."),
});

export const guestSyncSchema = z.object({
  reviewed: z.array(z.enum(wordIds)).max(VOCABULARY.length),
  lessons: z.array(z.enum(lessonIds)).max(LESSONS.length),
  sessions: z.array(sessionSchema).max(100),
});

export const conversationIdSchema = z.object({ id: z.string().uuid() });
export const conversationCreateSchema = z.object({ topic: z.string().trim().min(1).max(80) });
export const conversationTurnSchema = conversationIdSchema.extend({ text: z.string().trim().min(1).max(1200) });
export const conversationSpeechSchema = conversationIdSchema.extend({ messageId: z.string().min(1).max(150) });
