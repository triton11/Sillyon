# Sillyon 🎢

A daily game: answer 3 "Name a …" prompts (2 minutes each) with something that **doesn't exist but sounds like it should**.
The Inspector (Claude Haiku 5.5) grades each answer on two axes — does it exist? and could it exist? — up to 100 ft each, lifting your coaster car up the lift hill (max 600 ft).

## Run locally
```bash
npm install
npm run dev          # http://localhost:3000
```
Without an API key the game uses a **mock judge** (random-ish scores) so you can play-test the UI.
For the real judge, create `.env.local` (git-ignored) containing `ANTHROPIC_API_KEY=sk-ant-...`.

## Layout
- `content/questions.json` — daily prompts (cycles if there are fewer days than elapsed). Puzzle #1 = 2026-12-13 (launch day). In dev, add `?day=N` to play any day.
- `content/copy.json` — Inspector voice copy, ranks, loading lines.
- `evals/calibration.json` — labelled answers for tuning the judge; run `npm run eval`.
- `src/lib/judge.ts` — judge prompt + calls (web search only when the first pass is unsure).
- `src/lib/scoring.ts` — tier mapping (the model reports observations; code picks the tier).
- `specs/` — handoff specs for generating content with cheaper models.

## Deploy (Vercel)
1. Push to a GitHub repo, import it at vercel.com/new (framework auto-detected).
2. Add env var `ANTHROPIC_API_KEY` in Project → Settings → Environment Variables.
3. Set a monthly spend limit on the key in the Anthropic Console — that's the cost ceiling.

Progress is stored in each player's browser (no accounts, no database).
