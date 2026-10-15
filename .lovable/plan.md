# Tes Penempatan (Placement Assessment) + Hasil Awal

Existing pages, styles and menu stay as they are. One new menu item "Tes Penempatan" is added.

## What students will see

1. **Welcome page** (`/assessment`) — in Indonesian: purpose of the test, ~15 minutes, answer on your own without help, short test = estimate only (not a CEFR certificate), results saved on this device only.
2. **Test** (`/assessment/test`) — four sections in order:
   - Kosakata: 10 multiple-choice questions (2 per level A1–C1)
   - Tata Bahasa: 10 multiple-choice questions (2 per level)
   - Mendengarkan: 5 short passages read aloud by the browser voice (A1–C1), 1 question each, replay allowed
   - Berbicara: 3 prompts (read a sentence, describe your day, give an opinion), record and play back — marked "Belum dinilai"
   - Progress bar + "Soal 7 dari 28", Back/Next, jump between sections, review screen listing unanswered questions before submitting. Submit is only possible from the review screen; unanswered questions count as wrong and are shown in a warning first.
3. **Results** (`/assessment/results`) — per skill: score, correct/wrong, provisional CEFR level; Speaking shown as "Belum dinilai" with reason. Strengths / needs improvement, recommended existing lessons, and a "How levels were determined" box. Objective quiz scores visually separated from qualitative tips.
4. **History** on the results page — baseline marked "Hasil Awal", later attempts listed separately with date; "Ulangi tes" button.

## Scoring rules (documented on the results page)

Per skill, levels are checked from A1 upward: a level is "passed" when the student gets at least half of that level's questions right (1 of 2 for vocab/grammar, the single question for listening). The estimate is the highest level passed in an unbroken run from A1. None passed = "Di bawah A1 (Pra-A1)". Lessons are recommended from the weakest skill.

## Saving

- Saved in the browser on this device (local storage). Clearly stated: not in the cloud, lost if browser data is cleared, not shared between devices.
- The first submitted attempt becomes the baseline and is never overwritten; every retake is added as a new entry.
- An in-progress test is never saved as a result. Each record stores date/time, version ("v1"), per-skill scores, answered count, correct/incorrect, CEFR estimate, and unassessed skills with reasons.
- Recordings are not saved (they are played back only during the test).

## Not in this phase
Database, accounts, automatic speaking scoring, AI speaking partner.

## Technical details
- `src/data/assessment.ts`: question bank + answer keys + version.
- `src/lib/assessment-scoring.ts`: pure scoring/CEFR/recommendation functions.
- `src/lib/assessment-storage.ts`: localStorage read/write (useEffect-only, SSR safe), append-only list with `isBaseline` on the first.
- Routes: `assessment.index.tsx`, `assessment.test.tsx`, `assessment.results.tsx` + `assessment.tsx` layout with `<Outlet />`.
- Vitest tests: CEFR mapping, scoring, incomplete-not-saved, baseline creation, retake keeps baseline, empty state. Playwright check on desktop and mobile widths.
