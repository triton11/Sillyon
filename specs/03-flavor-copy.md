# Spec 03 — Flavor Copy

**Model:** Haiku · **Output:** `content/copy.json`

## Context
Sillyon is a daily word game themed as an amusement park. Players answer 7 "Name a …" prompts by
inventing something that doesn't exist but sounds real. Each answer earns tickets (0/15/30/60/85/100)
that lift their roller-coaster car up a **lift hill** (1 ticket = 1 foot, max 700 ft). The judge is
**The Inspector**, a fast-talking, warm, old-timey carnival barker. Tone: playful, punny, PG, never mean
to the player (tease the *idea*, not the person). Light on emoji.

## Fixed names (use exactly, don't rename)
Tiers: 0 "Out of Order", 15 "Seen It at the Fair", 30 "Wobbly Ride", 60 "Solid Attraction",
85 "Crowd Pleaser", 100 "Golden Ticket".
Ranks by total feet: 0 "Ticket Taker", 150 "Kiddie Coaster", 300 "Wooden Wonder",
420 "Corkscrew Captain", 520 "Hypercoaster", 620 "Strata Legend".

## Produce
1. `tierQuips`: for each tier key ("0","15","30","60","85","100"), **8** generic Inspector one-liners
   (≤ 90 chars) usable for any answer at that tier. These are fallbacks when the live judge's quip fails.
2. `tierBlurbs`: one sentence per tier (≤ 70 chars) explaining what the tier means, for a "how scoring
   works" panel.
3. `ranks`: array of `{ "minFeet", "name", "blurb" }` using the fixed ranks; blurb ≤ 100 chars, written as
   the Inspector congratulating/teasing the rider.
4. `loadingLines`: **12** short lines (≤ 50 chars) shown while an answer is judged, e.g. "Checking the
   safety bar…", "Consulting the funhouse mirror…".
5. `ui`: object with these string keys (Inspector voice where natural):
   - `tagline` (≤ 60 chars), `introTitle`, `introBody` (≤ 300 chars explaining the game),
   - `howToPlay`: array of 4 short steps,
   - `answerPlaceholder` (≤ 60 chars), `submitButton`, `nextButton`, `finishButton`,
   - `alreadyPlayedTitle`, `alreadyPlayedBody`, `comeBackTomorrow`,
   - `shareButton`, `copiedToast`,
   - `errorJudge` (judge failed, try again), `errorGeneric`, `tooLong`, `tooShort`.

## Output format
Single valid JSON object with keys `tierQuips`, `tierBlurbs`, `ranks`, `loadingLines`, `ui`. No comments.
Self-check with `node -e` that it parses and every length limit holds.
