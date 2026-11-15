<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Rules
- Placement assessment: questions/answer keys in src/data/assessment.ts, pure scoring in src/lib/assessment-scoring.ts, device storage in src/lib/assessment-storage.ts — keeps scoring testable and storage swappable for a database later.
- Never name route files *.test.tsx — vitest picks them up as test files.
- Student data lives in Lovable Cloud; all reads/writes go through src/lib/student.functions.ts (requireSupabaseAuth + zod schemas in src/lib/student-schemas.ts) — keeps validation and server-side scoring in one place.
- progress-store uses account data when signed in and in-memory guest state when signed out — public pages keep working without an account.
- assessment_attempts is append-only; the DB trigger sets is_baseline on a student's first row and blocks changing/deleting it — baseline integrity doesn't depend on client code.
- Personalized recommendations and historical comparisons are pure functions in src/lib/learning-path.ts consuming account records; this makes evidence rules testable without changing stored assessments.
- Practice exercises live in src/data/learning-exercises.ts separately from placement questions; answering practice must never modify placement estimates.
- Post-test form definitions live in src/data/post-assessment.ts; src/lib/post-test.ts owns eligibility and comparability, shared by server submission and UI so unsupported measurements never produce deltas.
- Vocabulary topic labels and word assignments live in src/data/vocabulary-topics.ts, shared by the vocabulary and practice pages so both require the same topic choice.
