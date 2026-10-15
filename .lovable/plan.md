# Student Accounts + Saved Data (Lovable Cloud)

## Current state
- Progress (studied words, finished lessons, practice sessions) is kept in memory only and disappears on refresh.
- Placement test results are saved in the browser on one device only.
- No accounts. Lessons and vocabulary are built-in sample content (they stay built-in and are labelled as sample content).

## Recommendation
Turn on **Lovable Cloud**: database, sign-in and server code built in. No outside accounts or API keys to set up.

## What students will get
- **Daftar / Masuk / Keluar** page (`/auth`) with email + password and Google sign-in. A "Lupa kata sandi" link and a `/reset-password` page.
- Header shows "Masuk" when signed out, or the student's name with a menu and "Keluar" when signed in.
- **Profil** page (`/profile`): display name, current level (optional), learning goals (choose from a list + free-text note, length-limited).
- Studying words, finishing lessons, recording practice and taking the placement test all **save to the student's account** and are still there after refresh or on another device.
- Pages stay open to everyone. When signed out, the Progres and test results pages show "Masuk untuk menyimpan progres" instead of saved data. Saving actions ask the student to sign in. No fake history is ever shown.
- Each page shows loading, empty, saved and error messages in Indonesian.

## Moving existing data
- **Test results already saved on this device:** after sign-in, if any exist, a banner offers "Pindahkan N hasil tes ke akun". They are imported with their original dates and marked "dipindahkan dari perangkat". The earliest one becomes the baseline only if the account has no baseline yet. The device copy is kept until the import succeeds, then removed. Nothing is deleted without the student confirming.
- In-memory progress can't be recovered after a refresh, so there is nothing to move. A student who studies before signing in is offered "Simpan ke akun" on sign-in for the current session.

## Data rules
- Every record belongs to one student. Database access rules let students read and write **only their own** rows.
- The baseline can't be changed or deleted, and each student has exactly one, enforced by the database. Retakes are new rows.
- Test scores are calculated on the server from the submitted answers, so a student can't write their own score.
- Practice recordings are still **not** uploaded. Only the word, duration and time are saved.

## Not in this phase
AI conversation, automatic pronunciation scoring, teacher/admin accounts.

## Technical details
- Enable Lovable Cloud and turn on email sign-in. Configure Google sign-in through the managed broker.
- Tables (all `user_id uuid references auth.users on delete cascade`, RLS `auth.uid() = user_id`, GRANTs to authenticated/service_role, no anon):
  - `profiles` (id = user id, display_name, level_self, created via trigger on signup)
  - `learning_goals` (goal key, note ≤ 300 chars)
  - `assessment_attempts` (version, completed_at, is_baseline, questions_answered, skills jsonb, unassessed jsonb, source 'app'|'device_import'); partial unique index on (user_id) where is_baseline; trigger blocks UPDATE/DELETE of baseline rows; trigger sets is_baseline = true when it is the first row.
  - `lesson_completions` (lesson_id, unique per user)
  - `reviewed_words` (word_id, unique per user)
  - `practice_sessions` (word_id, word, duration_sec 1–600, created_at)
- Server functions with `requireSupabaseAuth` + zod validation: submitAssessment (scores server-side with existing pure scoring), importDeviceAttempts, list/toggle reviewed, completeLesson, addSession, get/update profile and goals. Reads through TanStack Query.
- `progress-store` is rewritten to use these queries when signed in. When signed out it keeps the current in-memory behaviour so existing pages keep working.
- Protected pages (`/profile`) go under the managed `_authenticated` layout. Other pages stay public.
- Tests: scoring tests are kept, plus validation schema tests. Playwright checks sign-up, sign-in, refresh persistence, sign-out, retake history, and a second account that sees none of the first account's data. RLS isolation is also checked directly with two sessions.
- Manual setup: none needed for email/Google. Publish after testing so the live site gets the database changes.
