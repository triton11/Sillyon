export type Novelty = "real" | "too_similar" | "reminiscent" | "novel";

// What the judge model reports. Two independent axes: does it exist / could it exist.
export type Assessment = {
  fits_category: boolean;
  manipulation_attempt: boolean;
  exists: Novelty;
  closest_real: string;
  closest_real_description: string;
  exists_reason: string;
  plausibility: number; // 1–5
  plausibility_reason: string;
  confidence: "high" | "low";
  quip: string;
};

// reason is optional so runs saved before it existed still render.
export type Grade = { label: string; points: number; reason?: string };

export type Verdict = {
  total: number;
  novelty: Grade & { key: Novelty | "disqualified" };
  plausibility: Grade & { level: number };
  quip: string;
  closestReal: { name: string; description: string; url: string } | null;
};

const NOVELTY: Record<Novelty, Grade> = {
  real: { label: "Already on the midway", points: 0 },
  too_similar: { label: "Seen it at the fair", points: 15 },
  reminiscent: { label: "Familiar ride, fresh paint", points: 60 },
  novel: { label: "Brand-new attraction", points: 100 },
};

const PLAUSIBILITY: Grade[] = [
  { label: "Pure funhouse fantasy", points: 10 },
  { label: "Wobbly ride", points: 30 },
  { label: "Might pass inspection", points: 55 },
  { label: "Solid engineering", points: 80 },
  { label: "Built to last", points: 100 },
];

export const MAX_PER_QUESTION = 200;
export const MAX_FEET = 600;

const clamp = (n: number) => Math.min(5, Math.max(1, Math.round(n)));

// The model reports observations; points are decided here so scoring stays consistent.
export function score(a: Assessment): Pick<Verdict, "total" | "novelty" | "plausibility"> {
  if (a.manipulation_attempt || !a.fits_category) {
    return {
      total: 0,
      novelty: { key: "disqualified", label: a.manipulation_attempt ? "Nice try, pal" : "Wrong ride entirely", points: 0 },
      plausibility: { level: 0, label: "Not inspected", points: 0 },
    };
  }
  const level = clamp(a.plausibility);
  const n = NOVELTY[a.exists];
  // "Could it exist" only pays out for things that don't already exist.
  const p =
    a.exists === "real"
      ? { label: "It's real, so no prize", points: 0 }
      : a.exists === "too_similar"
        ? { label: PLAUSIBILITY[level - 1].label, points: Math.round(PLAUSIBILITY[level - 1].points / 2) }
        : PLAUSIBILITY[level - 1];
  return {
    total: n.points + p.points,
    novelty: { key: a.exists, ...n },
    plausibility: { level, ...p },
  };
}

// Recorded client-side when the clock runs out with nothing to submit.
export function timeoutVerdict(): Verdict {
  return {
    total: 0,
    novelty: { key: "disqualified", label: "Time's up", points: 0, reason: "No answer before the clock ran out." },
    plausibility: { level: 0, label: "Not inspected", points: 0 },
    quip: "The gates swung shut before you climbed aboard, pal!",
    closestReal: null,
  };
}

export function emojiFor(total: number): string {
  if (total === 0) return "⬛";
  if (total < 60) return "🟥";
  if (total < 100) return "🟧";
  if (total < 150) return "🟨";
  if (total < 190) return "🟩";
  return "🟪";
}

// Maps a total onto the copy.json quip buckets (fallback when the judge's quip is missing).
export function quipBucket(total: number): string {
  if (total === 0) return "0";
  if (total < 60) return "15";
  if (total < 100) return "30";
  if (total < 150) return "60";
  if (total < 190) return "85";
  return "100";
}

export const RANKS = [
  { minFeet: 530, name: "Strata Legend" },
  { minFeet: 445, name: "Hypercoaster" },
  { minFeet: 360, name: "Corkscrew Captain" },
  { minFeet: 260, name: "Wooden Wonder" },
  { minFeet: 130, name: "Kiddie Coaster" },
  { minFeet: 0, name: "Ticket Taker" },
];
