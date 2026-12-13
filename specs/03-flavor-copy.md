# Spec 03: Flavor Copy

**Model:** Haiku · **Output:** `content/copy.json` (overwrite the existing file completely)

## Context
Sillyon is a daily word game with an amusement-park theme. Players get 3 "Name a …" prompts and answer
each one by **making something up**: a fake thing that fits the category but doesn't exist, while
sounding believable. A computer judge, **The Inspector**, then solemnly grades the made-up thing on
"does it exist?" and "could it exist?".

Each answer lifts the player's roller-coaster car up a **lift hill**, up to 200 ft per answer and
600 ft max.

**Tone:** dry, wry and self-aware about how silly and ridiculous the premise is. Lean into these jokes:
- you are lying on purpose and being rewarded for it;
- a computer is earnestly fact-checking your nonsense;
- points are measured in feet of roller coaster for no good reason;
- the whole thing is a very serious competition about made-up stuff.

Avoid:
- framing the game as genuine inventing or innovation;
- jokes about the park being run-down or cheap: no shoddy safety, management, lawyers, prices,
  refunds or souvenirs;
- references to real TV shows, characters, brands or people.

Gently sarcastic is fine. PG, no profanity, and never insulting to the player. Light on emoji.

## Fixed names (use these exactly; don't rename them)
Ranks, keyed by minimum total feet:
- 0 "Stuck at the Turnstile"
- 130 "Kiddie Ride Regular"
- 260 "Mildly Nauseous"
- 360 "Funnel Cake Veteran"
- 445 "Front-Row Screamer"
- 530 "Grand Master of Nonsense"

## Produce
1. `tierQuips`: for each key ("0","15","30","60","85","100"), **8** one-liners from the Inspector
   (≤ 100 chars) reacting to an answer at that level. Score meanings:
   - "0": real, off-topic or nothing.
   - "15": basically a real thing.
   - "30": weak nonsense.
   - "60": okay nonsense.
   - "85": good nonsense.
   - "100": magnificent nonsense.
2. `ranks`: an array of `{ "minFeet", "name", "blurb" }` using the fixed ranks. Each blurb is ≤ 100 chars.
3. `loadingLines`: **12** short lines (≤ 45 chars) shown while the judge deliberates. Examples:
   "Fact-checking your nonsense…", "Googling something that doesn't exist…".
4. `parkSigns`: **8** short signs (≤ 40 chars). Example: "You must be this imaginative to ride".
5. `footerLines`: **6** self-aware one-liners (≤ 90 chars) describing the game. Example:
   "Sillyon: the only game where lying is the whole point."
6. `ui`: an object with these string keys:
   - `tagline` (≤ 60 chars)
   - `introTitle` (≤ 40 chars)
   - `introBody` (≤ 220 chars): explains making up things that don't exist but could, the two grades,
     and the 2-minute limit per prompt.
   - `boardButton` (≤ 24 chars)
   - `answerPlaceholder` (≤ 60 chars)
   - `submitButton` (≤ 24 chars), `nextButton` (≤ 24 chars), `finishButton` (≤ 24 chars)
   - `comeBackTomorrow` (≤ 80 chars)
   - `shareButton` (≤ 24 chars), `copiedToast` (≤ 50 chars)
   - `errorJudge` (judge failed, try again), `errorGeneric`, `tooLong`, `tooShort`, `rateLimited`
     (each ≤ 90 chars)
   - `timeUpQuip` (≤ 90 chars): the line shown when the player runs out of time with no answer.

## Output format
A single valid JSON object with the keys `tierQuips`, `ranks`, `loadingLines`, `parkSigns`, `footerLines`
and `ui`. No comments.

Self-check with `node -e` that the file parses, that every key and count is present, and that every
length limit holds.
