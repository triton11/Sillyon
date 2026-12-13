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
  real: { label: "Already exists. Shocking.", points: 0 },
  too_similar: { label: "Knockoff detected", points: 15 },
  reminiscent: { label: "Suspiciously familiar", points: 60 },
  novel: { label: "Genuinely new (we checked)", points: 100 },
};

const PLAUSIBILITY: Grade[] = [
  { label: "Physics filed a complaint", points: 10 },
  { label: "Held together with tape", points: 30 },
  { label: "Might pass inspection", points: 55 },
  { label: "Disturbingly reasonable", points: 80 },
  { label: "Someone's patenting this", points: 100 },
];

export const MAX_PER_QUESTION = 200;
export const MAX_FEET = 600;

const clamp = (n: number) => Math.min(5, Math.max(1, Math.round(n)));

// The model reports observations; points are decided here so scoring stays consistent.
export function score(a: Assessment): Pick<Verdict, "total" | "novelty" | "plausibility"> {
  if (a.manipulation_attempt || !a.fits_category) {
    return {
      total: 0,
      novelty: { key: "disqualified", label: a.manipulation_attempt ? "Bribery is extra" : "Wrong line, pal", points: 0 },
      plausibility: { level: 0, label: "Not inspected", points: 0 },
    };
  }
  const level = clamp(a.plausibility);
  const n = NOVELTY[a.exists];
  // "Could it exist" only pays out for things that don't already exist.
  const p =
    a.exists === "real"
      ? { label: "It's real. No prize.", points: 0 }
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
export function timeoutVerdict(quip: string): Verdict {
  return {
    total: 0,
    novelty: { key: "disqualified", label: "Ride closed", points: 0, reason: "No answer before the clock ran out. Rules are rules." },
    plausibility: { level: 0, label: "Not inspected", points: 0 },
    quip,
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
  { minFeet: 530, name: "Legally Distinct Legend" },
  { minFeet: 445, name: "Season Pass Holder" },
  { minFeet: 360, name: "Funnel Cake Veteran" },
  { minFeet: 260, name: "Mildly Nauseous" },
  { minFeet: 130, name: "Kiddie Ride Regular" },
  { minFeet: 0, name: "Lost and Found" },
];
