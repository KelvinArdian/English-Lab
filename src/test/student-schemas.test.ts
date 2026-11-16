import { describe, expect, it } from "vitest";
import { answersSchema, profileSchema, sessionSchema, wordSchema, importSchema } from "@/lib/student-schemas";

describe("input validation", () => {
  it("rejects unknown word ids", () => expect(wordSchema.safeParse({ wordId: "hack", reviewed: true }).success).toBe(false));
  it("accepts known word ids", () => expect(wordSchema.safeParse({ wordId: "birthday", reviewed: true }).success).toBe(true));
  it("practice duration must be 1–600 seconds", () => {
    expect(sessionSchema.safeParse({ wordId: "birthday", durationSec: 0 }).success).toBe(false);
    expect(sessionSchema.safeParse({ wordId: "birthday", durationSec: 601 }).success).toBe(false);
    expect(sessionSchema.safeParse({ wordId: "birthday", durationSec: 30 }).success).toBe(true);
  });
  it("empty assessment submission is rejected", () => expect(answersSchema.safeParse({ answers: {} }).success).toBe(false));
  it("assessment answers to unknown questions are rejected", () => expect(answersSchema.safeParse({ answers: { zz: 1 } }).success).toBe(false));
  it("display name max 60, note max 300", () => {
    const base = { displayName: "Ana", levelSelf: null, goals: [], note: "" };
    expect(profileSchema.safeParse(base).success).toBe(true);
    expect(profileSchema.safeParse({ ...base, displayName: "x".repeat(61) }).success).toBe(false);
    expect(profileSchema.safeParse({ ...base, note: "x".repeat(301) }).success).toBe(false);
  });
  it("import requires at least one attempt", () => expect(importSchema.safeParse({ attempts: [] }).success).toBe(false));
});
