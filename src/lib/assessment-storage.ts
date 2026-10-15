import { buildResult, type Answers, type AssessmentResult } from "./assessment-scoring";
import { SCORED_QUESTIONS } from "@/data/assessment";

// Device-only persistence (localStorage). Call only from effects/handlers.
export const STORAGE_KEY = "pronounceup.assessments.v1";

type StorageLike = Pick<Storage, "getItem" | "setItem">;
const defaultStorage = (): StorageLike | null => {
  try {
    return typeof window !== "undefined" ? window.localStorage : null;
  } catch {
    return null;
  }
};

export function loadResults(storage: StorageLike | null = defaultStorage()): AssessmentResult[] {
  if (!storage) return [];
  try {
    const raw = storage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export class IncompleteAssessmentError extends Error {}

/**
 * Append a submitted attempt. First saved attempt becomes the baseline; earlier entries are never modified.
 * `submitted` must be true (user confirmed on the review screen); otherwise nothing is recorded.
 */
export function saveSubmittedAttempt(
  answers: Answers,
  submitted: boolean,
  storage: StorageLike | null = defaultStorage(),
  now: Date = new Date(),
): { result: AssessmentResult; persisted: boolean } {
  if (!submitted) throw new IncompleteAssessmentError("Tes belum dikirim.");
  if (!SCORED_QUESTIONS.some((q) => answers[q.id] !== undefined)) {
    throw new IncompleteAssessmentError("Belum ada soal yang dijawab.");
  }
  const existing = loadResults(storage);
  const result = buildResult(answers, { isBaseline: !existing.some((r) => r.isBaseline), now });
  let persisted = false;
  if (storage) {
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify([...existing, result]));
      persisted = true;
    } catch {
      persisted = false;
    }
  }
  return { result, persisted };
}

/** Remove device-only results after they were moved into an account. */
export function clearDeviceResults(storage: Pick<Storage, "removeItem"> | null = (typeof window !== "undefined" ? window.localStorage : null)) {
  try {
    storage?.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
}
