import questionBank from "../../content/questions.json";

export type Question = {
  id: string;
  prompt: string;
  difficulty: "easy" | "medium" | "hard";
  domain: string;
};

// Puzzle #1 is this date. Players get the puzzle for their own local calendar date.
const EPOCH = Date.UTC(2026, 11, 13);
const DAY_MS = 86_400_000;

export const QUESTIONS_PER_DAY = 3;

const days = questionBank.days as { day: number; questions: Question[] }[];

export function isValidDateKey(dateKey: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) return false;
  const t = Date.parse(dateKey + "T00:00:00Z");
  if (Number.isNaN(t)) return false;
  if (process.env.NODE_ENV !== "production") return true; // dev: allow ?day=N testing
  // Allow time zones: server UTC date ±1 day.
  const today = Math.floor(Date.now() / DAY_MS) * DAY_MS;
  return Math.abs(t - today) <= DAY_MS;
}

export function getPuzzle(dateKey: string) {
  const t = Date.parse(dateKey + "T00:00:00Z");
  const number = Math.floor((t - EPOCH) / DAY_MS) + 1;
  // Cycle through the bank until more days are added.
  const idx = (((number - 1) % days.length) + days.length) % days.length;
  return { number, questions: days[idx].questions };
}

export function dateKeyForDay(day: number): string {
  return new Date(EPOCH + (day - 1) * DAY_MS).toISOString().slice(0, 10);
}

export function localDateKey(d = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
