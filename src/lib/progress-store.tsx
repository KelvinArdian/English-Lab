import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { useAuth } from "@/hooks/use-auth";
import {
  addPracticeSession,
  completeLessonFn,
  getStudentData,
  setWordReviewed,
  syncGuestProgress,
  type StudentData,
} from "@/lib/student.functions";

// Signed in: data comes from the student's account. Signed out: kept in memory for this visit only.
export type PracticeSession = { id: string; wordId: string; word: string; durationSec: number; at: Date };

type Mode = "loading" | "guest" | "account";

type ProgressState = {
  mode: Mode;
  error: string | null;
  data: StudentData | null;
  reviewed: Set<string>;
  completedLessons: Set<string>;
  sessions: PracticeSession[];
  toggleReviewed: (id: string) => void;
  completeLesson: (id: string) => void;
  addSession: (s: Omit<PracticeSession, "id" | "at">) => void;
  guestHasData: boolean;
  saveGuestToAccount: () => Promise<void>;
  discardGuest: () => void;
};

export const STUDENT_KEY = ["student"] as const;
const Ctx = createContext<ProgressState | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const qc = useQueryClient();
  const fetchData = useServerFn(getStudentData);
  const query = useQuery({ queryKey: [...STUDENT_KEY, user?.id], queryFn: () => fetchData(), enabled: !!user });

  const [gReviewed, setGReviewed] = useState<Set<string>>(() => new Set());
  const [gLessons, setGLessons] = useState<Set<string>>(() => new Set());
  const [gSessions, setGSessions] = useState<PracticeSession[]>([]);

  const wordFn = useServerFn(setWordReviewed);
  const lessonFn = useServerFn(completeLessonFn);
  const sessionFn = useServerFn(addPracticeSession);
  const syncFn = useServerFn(syncGuestProgress);
  const invalidate = () => qc.invalidateQueries({ queryKey: STUDENT_KEY });
  const onError = (e: unknown) => toast.error(e instanceof Error ? e.message : "Gagal menyimpan.");

  const wordM = useMutation({ mutationFn: wordFn, onSuccess: invalidate, onError });
  const lessonM = useMutation({ mutationFn: lessonFn, onSuccess: () => { invalidate(); toast.success("Pelajaran ditandai selesai."); }, onError });
  const sessionM = useMutation({ mutationFn: sessionFn, onSuccess: invalidate, onError });

  const mode: Mode = loading || (user && query.isPending) ? "loading" : user ? "account" : "guest";
  const data = user ? (query.data ?? null) : null;

  const reviewed = useMemo(() => (user ? new Set(data?.reviewed ?? []) : gReviewed), [user, data, gReviewed]);
  const completedLessons = useMemo(() => (user ? new Set(data?.lessons ?? []) : gLessons), [user, data, gLessons]);
  const sessions = useMemo<PracticeSession[]>(
    () => (user ? (data?.sessions ?? []).map((s) => ({ ...s, at: new Date(s.at) })) : gSessions),
    [user, data, gSessions],
  );

  const toggleReviewed = useCallback(
    (id: string) => {
      if (user) return wordM.mutate({ data: { wordId: id, reviewed: !reviewed.has(id) } });
      setGReviewed((prev) => {
        const next = new Set(prev);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        return next;
      });
    },
    [user, reviewed, wordM],
  );
  const completeLesson = useCallback(
    (id: string) => {
      if (user) return lessonM.mutate({ data: { lessonId: id } });
      setGLessons((prev) => new Set(prev).add(id));
    },
    [user, lessonM],
  );
  const addSession = useCallback(
    (s: Omit<PracticeSession, "id" | "at">) => {
      if (user) return sessionM.mutate({ data: { wordId: s.wordId, durationSec: Math.min(600, s.durationSec) } });
      setGSessions((prev) => [{ ...s, id: `${Date.now()}-${prev.length}`, at: new Date() }, ...prev]);
    },
    [user, sessionM],
  );

  const discardGuest = useCallback(() => {
    setGReviewed(new Set());
    setGLessons(new Set());
    setGSessions([]);
  }, []);
  const guestHasData = gReviewed.size + gLessons.size + gSessions.length > 0;
  const saveGuestToAccount = useCallback(async () => {
    await syncFn({
      data: {
        reviewed: [...gReviewed],
        lessons: [...gLessons],
        sessions: gSessions.slice(0, 100).map((s) => ({ wordId: s.wordId, durationSec: Math.min(600, s.durationSec) })),
      },
    });
    discardGuest();
    await invalidate();
  }, [gReviewed, gLessons, gSessions, syncFn, discardGuest]);

  const value: ProgressState = {
    mode,
    error: query.error ? (query.error as Error).message : null,
    data,
    reviewed,
    completedLessons,
    sessions,
    toggleReviewed,
    completeLesson,
    addSession,
    guestHasData,
    saveGuestToAccount,
    discardGuest,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useProgress() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useProgress must be used inside ProgressProvider");
  return v;
}
