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
