import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

// Session-only progress (in memory). Replace with a database-backed store later.
export type PracticeSession = {
  id: string;
  wordId: string;
  word: string;
  durationSec: number;
  at: Date;
};

type ProgressState = {
  reviewed: Set<string>;
  completedLessons: Set<string>;
  sessions: PracticeSession[];
  toggleReviewed: (id: string) => void;
  completeLesson: (id: string) => void;
  addSession: (s: Omit<PracticeSession, "id" | "at">) => void;
};

const Ctx = createContext<ProgressState | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [reviewed, setReviewed] = useState<Set<string>>(() => new Set());
  const [completedLessons, setCompleted] = useState<Set<string>>(() => new Set());
  const [sessions, setSessions] = useState<PracticeSession[]>([]);

  const toggleReviewed = useCallback((id: string) => {
    setReviewed((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);
  const completeLesson = useCallback((id: string) => {
    setCompleted((prev) => new Set(prev).add(id));
  }, []);
  const addSession = useCallback((s: Omit<PracticeSession, "id" | "at">) => {
    setSessions((prev) => [{ ...s, id: `${Date.now()}-${prev.length}`, at: new Date() }, ...prev]);
  }, []);

  const value = useMemo(
    () => ({ reviewed, completedLessons, sessions, toggleReviewed, completeLesson, addSession }),
    [reviewed, completedLessons, sessions, toggleReviewed, completeLesson, addSession],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useProgress() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useProgress must be used inside ProgressProvider");
  return v;
}
