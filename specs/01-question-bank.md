# Spec 01 — Daily Question Bank

**Model:** Sonnet · **Output:** `content/questions.json`

## Context
Sillyon is a daily game. Every day all players get the same 3 prompts of the form "Name a …".
The player must answer with a short description of something that **fits the category but does not
actually exist**, while still sounding real and well-conceived. An AI judge scores answers on
(a) does it already exist (or is it too close to something real) and (b) is it plausible.

Examples from the game designer:
- Good: "Name a country south of the equator" → "Hornica – a cape-shaped island off the coast of South Africa"
- Good: "Name something that can be burned" → "A fire bath bomb that can be lit and floats in your tub, scenting the air while making suds"
- Bad: "Name something that can be burned" → "A sugary dessert you char over a fire" (that's a marshmallow)

## What makes a good prompt
1. **Big invention space.** Players must be able to invent a plausible fake. ("Name a kitchen gadget" ✓.
   "Name a prime number" ✗ — nothing fake can be plausible.)
2. **Checkable.** The category has a known set of real members so "does this exist?" is meaningful.
3. **Concrete nouns.** Objects, places, creatures, foods, inventions, sports, holidays, jobs, festivals,
   tools, games, vehicles, rituals, laws, dishes, instruments, buildings, plants, etc.
4. **Phrasing:** starts with "Name a/an/something …", ≤ 80 characters, no trailing punctuation, plain
   English, no ambiguity.
5. **Favor things people could build or play.** Gadgets, tools, sports, games, foods, products, events
   and creatures work best. Avoid real-world geography and political entities (countries, capitals,
   cities, islands): playtesting found them too hard to invent convincingly.
6. **Safe & neutral.** PG. No real people, no living-person-adjacent prompts ("a celebrity's pet"), no
   politics, religion-specific doctrine, weapons, drugs, medical treatments, or tragedies.
7. **Variety within a day.** The 3 prompts in one day must use 3 different domains (e.g. not
   two food prompts on the same day).

## Difficulty mix (per day, in this order)
- Q1 **easy**: broad ("Name something that flies", "Name a board game")
- Q2 **medium**: constrained ("Name a dessert served at weddings", "Name a tool used by beekeepers")
- Q3 **hard**: tightly constrained or crowded with real members, so inventing a convincing fake takes
  skill ("Name a piece of exercise equipment", "Name a kitchen appliance", "Name an Olympic sport")

## Uniqueness
- No prompt may repeat across the whole file, including near-duplicates ("Name something that flies" vs
  "Name a thing that can fly"). Same domain is fine if the constraint differs meaningfully.
- Avoid overusing templates like "Name something you find in a ___" — at most once per 10 days.

## Output format (exact)
```json
{
  "version": 1,
  "days": [
    {
      "day": 1,
      "questions": [
        { "id": "d001-q1", "prompt": "Name something that flies", "difficulty": "easy", "domain": "objects" }
      ]
    }
  ]
}
```
- `domain` is one lowercase word from: objects, places, creatures, food, drink, inventions, sports, games,
  holidays, jobs, tools, vehicles, buildings, plants, music, fashion, science, nature, customs, media, home,
  body, transport, weather, toys, school, work.
- Exactly 3 questions per day. IDs zero-padded to 3 digits.
- Valid JSON, nothing else in the file.

## Self-check before finishing
Run `node -e` to parse the file and assert: day count, 3 questions/day, unique ids, unique lowercase
prompts, difficulty order easy,medium,hard, every prompt ≤ 80 chars.
