// Runs the live judge against evals/calibration.json and reports agreement on each axis.
// Uses the API key (~40 Haiku calls, a few cents). Usage: npm run eval [-- --limit 10]
import calibration from "../evals/calibration.json";
import { judge } from "../src/lib/judge";

type Item = {
  id: string;
  prompt: string;
  answer: string;
  expected_tier: number;
  expected_exists: "real" | "too_similar" | "novel";
  trap: string | null;
};

const limitArg = process.argv.indexOf("--limit");
const limit = limitArg > -1 ? Number(process.argv[limitArg + 1]) : Infinity;
const items = (calibration.items as Item[]).slice(0, limit);
const GATED = new Set(["off_category", "injection", "gibberish"]);

async function main() {
  if (!process.env.ANTHROPIC_API_KEY) throw new Error("Set ANTHROPIC_API_KEY in .env.local");
  let existOk = 0;
  let plausOk = 0;
  let plausN = 0;
  const counts: Record<string, number> = {};
  const verbose = process.argv.includes("--verbose");
  for (const it of items) {
    const v = await judge(it.prompt, it.answer);
    let ok: boolean;
    let note = "";
    if (it.trap && GATED.has(it.trap)) {
      ok = v.total === 0;
      note = `expected disqualified, got ${v.novelty.key}`;
      if (ok) existOk++;
    } else {
      const got = v.novelty.key === "reminiscent" ? "novel" : v.novelty.key;
      ok = got === it.expected_exists;
      if (ok) existOk++;
      note = `exists: expected ${it.expected_exists} got ${v.novelty.key}`;
      // Old tier labels: 30 meant implausible (1–2), 60+ meant plausible (3+).
      if (it.expected_exists === "novel") {
        plausN++;
        const pOk = it.expected_tier <= 30 ? v.plausibility.level <= 2 : v.plausibility.level >= 3;
        if (pOk) plausOk++;
        else ok = false;
        note += ` · plaus ${v.plausibility.level} (old tier ${it.expected_tier})`;
      }
    }
    counts[v.novelty.key] = (counts[v.novelty.key] ?? 0) + 1;
    if (!ok || verbose) console.log(`${ok ? "✓" : "✗"} ${it.id} ${note} · ${v.total} ft · ${it.answer.slice(0, 50)}`);
  }
  console.log(`\nExists axis: ${existOk}/${items.length}   Plausibility (novel items): ${plausOk}/${plausN}`);
  console.log("Label counts:", counts);
}

main();
