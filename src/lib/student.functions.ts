import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { getWord } from "@/data/vocabulary";
import { buildResult, type AssessmentResult, type SkillResult } from "@/lib/assessment-scoring";
import {
  answersSchema,
  conversationCreateSchema,
  conversationIdSchema,
  guestSyncSchema,
  importSchema,
  lessonSchema,
  profileSchema,
  postTestRuleSchema,
  sessionSchema,
  wordSchema,
} from "@/lib/student-schemas";
import { SPEAKING_TOPICS, speakingContext } from "@/lib/speaking-context";
import type { Json } from "@/integrations/supabase/types";
import { DEFAULT_POST_RULE, postTestEligibility, type PostTestRule } from "@/lib/post-test";

function fail(context: string, error: unknown): never {
  console.error(`[student] ${context}`, error);
  throw new Error("Gagal menyimpan atau memuat data. Coba lagi sebentar lagi.");
}

export type StudentData = {
  postTestRule?: PostTestRule;
  lessonHistory?: { id: string; at: string }[];
  profile: { displayName: string; levelSelf: string | null };
  goals: { goalKey: string; note: string | null }[];
  reviewed: string[];
  lessons: string[];
  sessions: { id: string; wordId: string; word: string; durationSec: number; at: string }[];
  attempts: (AssessmentResult & { source: "app" | "device_import" })[];
};

export const getStudentData = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<StudentData> => {
    const sb = context.supabase;
    const uid = context.userId;
    const [p, g, w, l, s, a] = await Promise.all([
      sb.from("profiles").select("display_name, level_self, post_test_rule").eq("id", uid).maybeSingle(),
      sb.from("learning_goals").select("goal_key, note").eq("user_id", uid),
      sb.from("reviewed_words").select("word_id").eq("user_id", uid),
      sb.from("lesson_completions").select("lesson_id, completed_at").eq("user_id", uid),
      sb.from("practice_sessions").select("id, word_id, word, duration_sec, created_at").eq("user_id", uid).order("created_at", { ascending: false }).limit(200),
      sb.from("assessment_attempts").select("*").eq("user_id", uid).order("completed_at", { ascending: true }),
    ]);
    const err = p.error ?? g.error ?? w.error ?? l.error ?? s.error ?? a.error;
    if (err) fail("load", err);
    return {
      postTestRule: postTestRuleSchema.safeParse(p.data?.post_test_rule).data ?? DEFAULT_POST_RULE,
      lessonHistory: (l.data ?? []).map((x) => ({ id: x.lesson_id, at: x.completed_at })),
      profile: { displayName: p.data?.display_name ?? "", levelSelf: p.data?.level_self ?? null },
      goals: (g.data ?? []).map((x) => ({ goalKey: x.goal_key, note: x.note })),
      reviewed: (w.data ?? []).map((x) => x.word_id),
      lessons: (l.data ?? []).map((x) => x.lesson_id),
      sessions: (s.data ?? []).map((x) => ({ id: x.id, wordId: x.word_id, word: x.word, durationSec: x.duration_sec, at: x.created_at })),
      attempts: (a.data ?? []).map((x) => ({
        id: x.id,
        version: x.version,
        completedAt: x.completed_at,
        isBaseline: x.is_baseline,
        questionsAnswered: x.questions_answered,
        skills: x.skills as unknown as SkillResult[],
        unassessed: x.unassessed as unknown as AssessmentResult["unassessed"],
        source: x.source as "app" | "device_import",
      })),
    };
  });

export const setWordReviewed = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => wordSchema.parse(d))
  .handler(async ({ data, context }) => {
    const sb = context.supabase;
    const { error } = data.reviewed
      ? await sb.from("reviewed_words").upsert({ user_id: context.userId, word_id: data.wordId }, { onConflict: "user_id,word_id", ignoreDuplicates: true })
      : await sb.from("reviewed_words").delete().eq("user_id", context.userId).eq("word_id", data.wordId);
    if (error) fail("word", error);
    return { ok: true };
  });

export const completeLessonFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => lessonSchema.parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("lesson_completions")
      .upsert({ user_id: context.userId, lesson_id: data.lessonId }, { onConflict: "user_id,lesson_id", ignoreDuplicates: true });
    if (error) fail("lesson", error);
    return { ok: true };
  });

export const addPracticeSession = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => sessionSchema.parse(d))
  .handler(async ({ data, context }) => {
    const word = getWord(data.wordId)!;
    const { error } = await context.supabase
      .from("practice_sessions")
      .insert({ user_id: context.userId, word_id: word.id, word: word.word, duration_sec: data.durationSec });
    if (error) fail("session", error);
    return { ok: true };
  });

/** Scores on the server from raw answers so students can't write their own score. */
export const submitAssessment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => answersSchema.parse(d))
  .handler(async ({ data, context }) => {
    if (data.version === "post-v1") {
      const sb = context.supabase;
      const [a, p, l] = await Promise.all([
        sb.from("assessment_attempts").select("*").eq("user_id", context.userId).eq("is_baseline", true).maybeSingle(),
        sb.from("profiles").select("post_test_rule").eq("id", context.userId).maybeSingle(),
        sb.from("lesson_completions").select("completed_at").eq("user_id", context.userId),
      ]);
      if (a.error || p.error || l.error) fail("post-test eligibility", a.error ?? p.error ?? l.error);
      const baseline = a.data ? { id: a.data.id, version: a.data.version, completedAt: a.data.completed_at } as AssessmentResult : null;
      const rule = postTestRuleSchema.safeParse(p.data?.post_test_rule).data ?? DEFAULT_POST_RULE;
      const eligible = postTestEligibility(baseline, rule, (l.data ?? []).map((x) => ({ at: x.completed_at })), new Date());
      if (!eligible.ready) throw new Error(eligible.reason);
    }
    const r = buildResult(data.answers, { isBaseline: false, version: data.version });
    const { data: row, error } = await context.supabase
      .from("assessment_attempts")
      .insert({
        user_id: context.userId,
        version: r.version,
        questions_answered: r.questionsAnswered,
        skills: r.skills,
        unassessed: r.unassessed,
        source: "app",
      })
      .select("id, is_baseline")
      .single();
    if (error) fail("assessment", error);
    return { id: row.id, isBaseline: row.is_baseline };
  });

export const importDeviceAttempts = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => importSchema.parse(d))
  .handler(async ({ data, context }) => {
    const sorted = [...data.attempts].sort((a, b) => a.completedAt.localeCompare(b.completedAt));
    // Insert one by one, oldest first, so the DB trigger picks the earliest as baseline when none exists.
    for (const a of sorted) {
      const { error } = await context.supabase.from("assessment_attempts").insert({
        user_id: context.userId,
        version: a.version,
        completed_at: a.completedAt,
        questions_answered: a.questionsAnswered,
        skills: a.skills,
        unassessed: a.unassessed,
        source: "device_import",
      });
      if (error) fail("import", error);
    }
    return { imported: sorted.length };
  });

export const updatePostTestRule = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => postTestRuleSchema.parse(d))
  .handler(async ({ data, context }) => {
    const { data: row, error } = await context.supabase.from("profiles").update({ post_test_rule: data, updated_at: new Date().toISOString() }).eq("id", context.userId).select("id").single();
    if (error || !row) fail("post-test preference", error);
    return { ok: true };
  });

export const syncGuestProgress = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => guestSyncSchema.parse(d))
  .handler(async ({ data, context }) => {
    const sb = context.supabase;
    const uid = context.userId;
    if (data.reviewed.length) {
      const { error } = await sb.from("reviewed_words").upsert(data.reviewed.map((word_id) => ({ user_id: uid, word_id })), { onConflict: "user_id,word_id", ignoreDuplicates: true });
      if (error) fail("sync words", error);
    }
    if (data.lessons.length) {
      const { error } = await sb.from("lesson_completions").upsert(data.lessons.map((lesson_id) => ({ user_id: uid, lesson_id })), { onConflict: "user_id,lesson_id", ignoreDuplicates: true });
      if (error) fail("sync lessons", error);
    }
    if (data.sessions.length) {
      const { error } = await sb.from("practice_sessions").insert(data.sessions.map((s) => ({ user_id: uid, word_id: s.wordId, word: getWord(s.wordId)!.word, duration_sec: s.durationSec })));
      if (error) fail("sync sessions", error);
    }
    return { ok: true };
  });

export const updateProfile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => profileSchema.parse(d))
  .handler(async ({ data, context }) => {
    const sb = context.supabase;
    const uid = context.userId;
    const { error: pe } = await sb.from("profiles").upsert({ id: uid, display_name: data.displayName, level_self: data.levelSelf, updated_at: new Date().toISOString() });
    if (pe) fail("profile", pe);
    const { error: de } = await sb.from("learning_goals").delete().eq("user_id", uid);
    if (de) fail("goals delete", de);
    if (data.goals.length) {
      const { error } = await sb.from("learning_goals").insert(data.goals.map((goal_key, i) => ({ user_id: uid, goal_key, note: i === 0 && data.note ? data.note : null })));
      if (error) fail("goals", error);
    } else if (data.note) {
      const { error } = await sb.from("learning_goals").insert({ user_id: uid, goal_key: "other", note: data.note });
      if (error) fail("goals", error);
    }
    return { ok: true };
  });

export const listSpeakingConversations = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase.from("speaking_conversations").select("id,topic,created_at,ended_at").eq("user_id", context.userId).order("created_at", { ascending: false }).limit(100);
    if (error) fail("speaking history", error);
    return data ?? [];
  });

export const getSpeakingConversation = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => conversationIdSchema.parse(d))
  .handler(async ({ data, context }) => {
    const { loadConversation } = await import("@/lib/student-speaking.server");
    const conversation = await loadConversation(context.supabase, context.userId, data.id);
    return { ...conversation, messages: conversation.messages.map((message) => ({ id: message.id, role: message.role, parts: message.parts.filter((part) => part.type === "text").map((part) => ({ type: "text" as const, text: part.text })) })) };
  });

export const createSpeakingConversation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => conversationCreateSchema.parse(d))
  .handler(async ({ data, context }) => {
    // Load adaptation evidence as the current student, never trust a client-provided level.
    const sb = context.supabase;
    const [a, l, g] = await Promise.all([
      sb.from("assessment_attempts").select("*").eq("user_id", context.userId).order("completed_at", { ascending: true }),
      sb.from("lesson_completions").select("lesson_id").eq("user_id", context.userId),
      sb.from("learning_goals").select("goal_key,note").eq("user_id", context.userId),
    ]);
    if (a.error || l.error || g.error) fail("speaking context", a.error ?? l.error ?? g.error);
    const { LESSONS } = await import("@/data/vocabulary");
    const completed = (l.data ?? []).map((x) => x.lesson_id);
    const allowed = [...SPEAKING_TOPICS, ...LESSONS.filter((lesson) => completed.includes(lesson.id)).map((lesson) => lesson.title)];
    if (!allowed.includes(data.topic)) throw new Error("Pilih topik yang tersedia atau pelajaran yang sudah selesai.");
    const student: StudentData = { profile: { displayName: "", levelSelf: null }, goals: (g.data ?? []).map((x) => ({ goalKey: x.goal_key, note: x.note })), lessons: completed, reviewed: [], sessions: [], attempts: (a.data ?? []).map((x) => ({ id: x.id, version: x.version, completedAt: x.completed_at, isBaseline: x.is_baseline, questionsAnswered: x.questions_answered, skills: x.skills as unknown as SkillResult[], unassessed: x.unassessed as unknown as AssessmentResult["unassessed"], source: x.source as "app" | "device_import" })) };
    const { data: row, error } = await sb.from("speaking_conversations").insert({ user_id: context.userId, topic: data.topic, level_context: speakingContext(student) as unknown as Json }).select("id").single();
    if (error || !row) fail("create speaking session", error);
    return { id: row.id };
  });

export const endSpeakingConversation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => conversationIdSchema.parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("speaking_conversations").update({ ended_at: new Date().toISOString() }).eq("id", data.id).eq("user_id", context.userId).is("ended_at", null);
    if (error) fail("end speaking session", error);
    return { ok: true };
  });
