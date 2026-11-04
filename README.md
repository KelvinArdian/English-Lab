# Welcome to your Lovable project

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Open your project in the [Lovable editor](https://lovable.dev) and keep building.

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: connect the project to GitHub and every change made in Lovable is committed straight to your repository.
- **Full ownership**: this code is yours. Push to your repository and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Built with

- TanStack Start
- TypeScript
- React
- Tailwind CSS

## Post-tests

- Account-owned post-test preferences are stored on profiles via the additive `post_test_preferences` migration; existing assessments remain append-only.
- Default eligibility: 14 days after the original baseline. Students may select 1–365 days or 1–3 completed lessons after that baseline. Completion timestamps, not aggregate counts, determine the milestone.
- `post-v1` is a parallel 25-item objective form matching placement v1 skill counts and CEFR bands. All objective items must be answered. Server-side scoring and eligibility checks use the authenticated student's records.
- Equivalent difficulty is nominal, not empirically calibrated. Teacher review and psychometric calibration are still needed for high-stakes use. Comparisons reject unknown forms, invalid/incomplete scores and unverified imports. Speaking/pronunciation remain unavailable without valid measured scores; AI text feedback is not a score.
- No additional keys or external services are needed. Publish the updated app to deploy these changes.
- Authenticated end-to-end verification requires a registered student account; none existed during this change. No accounts or improvement records were fabricated.
