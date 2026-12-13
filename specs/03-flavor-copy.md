# Spec 03: Flavor Copy

**Model:** Haiku · **Output:** `content/copy.json` (overwrite the existing file completely)

## Context
Sillyon is a daily word game and an obvious **parody of a run-down amusement park**. Players answer 3
"Name a …" prompts by inventing something that doesn't exist but sounds real. Each answer earns up to
200 ft of height on a roller-coaster **lift hill** (max 600 ft).

The judge is **The Inspector**: a jaded, underpaid ride-safety inspector at a slightly sketchy park that
is "Under New Management (Again)". He's seen everything, been impressed by nothing, and is paid in
corn dogs.

**Tone:** sarcastic, deadpan and dry, in the style of a cynical animated-sitcom carnival. Think mock
disappointment, grudging respect, corporate cheapness, questionable safety standards, liability
disclaimers, overpriced concessions and rides held together with duct tape.

Rules:
- PG-13 at most. No profanity.
- Roast the ideas, the park and the management, never the player's intelligence or identity.
- No references to real TV shows, characters, brands or people. The parody must be original.
- Light on emoji.

## Fixed names (use these exactly; don't rename them)
Ranks, keyed by minimum total feet:
- 0 "Lost and Found"
- 130 "Kiddie Ride Regular"
- 260 "Mildly Nauseous"
- 360 "Funnel Cake Veteran"
- 445 "Season Pass Holder"
- 530 "Legally Distinct Legend"

## Produce
1. `tierQuips`: for each key ("0","15","30","60","85","100"), **8** generic Inspector one-liners
   (≤ 100 chars) reacting to an answer scoring at that level. Score meanings:
   - "0": real, off-topic or nothing.
   - "15": a knockoff of something real.
   - "30": weak.
   - "60": okay.
   - "85": good.
   - "100": great. Even here he is grudging ("Fine. It's good. Don't tell anyone I said that.").
2. `ranks`: an array of `{ "minFeet", "name", "blurb" }` using the fixed ranks. Each blurb is ≤ 100 chars,
   a backhanded compliment from the Inspector.
3. `loadingLines`: **12** short lines (≤ 45 chars) shown while an answer is judged. Examples:
   "Finding the Inspector's reading glasses…", "Checking the bolts (most of them)…".
4. `finePrint`: **10** mock legal disclaimers (≤ 90 chars each) for the footer. Example:
   "Sillyon is not responsible for lost dignity, items, or children."
5. `parkSigns`: **8** short park signs (≤ 40 chars). Examples: "You must be this imaginative to ride",
   "Now with 40% fewer incidents".
6. `souvenirLines`: **6** results-screen upsells (≤ 70 chars). Example: "Your souvenir photo is available for $24.99."
7. `ui`: an object with these string keys, written in the Inspector's or the park's voice:
   - `tagline` (≤ 60 chars)
   - `introTitle` (≤ 40 chars)
   - `introBody` (≤ 220 chars): explains that you invent things that don't exist but could, that you're
     graded on "does it exist?" and "could it exist?", and that you get 2 minutes per prompt.
   - `boardButton` (≤ 24 chars)
   - `answerPlaceholder` (≤ 60 chars)
   - `submitButton` (≤ 24 chars), `nextButton` (≤ 24 chars), `finishButton` (≤ 24 chars)
   - `comeBackTomorrow` (≤ 80 chars)
   - `shareButton` (≤ 24 chars), `copiedToast` (≤ 50 chars)
   - `errorJudge` (judge failed, try again), `errorGeneric`, `tooLong`, `tooShort`, `rateLimited`
     (each ≤ 90 chars)
   - `timeUpQuip` (≤ 90 chars): the Inspector's line when the player runs out of time with no answer.

## Output format
A single valid JSON object with the keys `tierQuips`, `ranks`, `loadingLines`, `finePrint`, `parkSigns`,
`souvenirLines` and `ui`. No comments.

Self-check with `node -e` that the file parses, that every key and count is present, and that every
length limit holds.
