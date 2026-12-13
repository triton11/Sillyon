import { NextResponse } from "next/server";
import { judge } from "@/lib/judge";
import { getPuzzle, isValidDateKey, QUESTIONS_PER_DAY } from "@/lib/puzzle";

export const maxDuration = 60;

const MIN_LEN = 3;
const MAX_LEN = 300;

// Best-effort per-IP limit (per server instance). Fine for a friends-scale game;
// the hard cost ceiling is the API key's spend limit in the Anthropic Console.
const WINDOW_MS = 60 * 60 * 1000;
const MAX_PER_WINDOW = 40;
const hits = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > MAX_PER_WINDOW;
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (rateLimited(ip)) {
    return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  }

  let body: { date?: unknown; index?: unknown; answer?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }
  const { date, index, answer } = body;
  if (typeof date !== "string" || !isValidDateKey(date)) {
    return NextResponse.json({ error: "bad_date" }, { status: 400 });
  }
  if (typeof index !== "number" || !Number.isInteger(index) || index < 0 || index > QUESTIONS_PER_DAY - 1) {
    return NextResponse.json({ error: "bad_index" }, { status: 400 });
  }
  if (typeof answer !== "string") {
    return NextResponse.json({ error: "bad_answer" }, { status: 400 });
  }
  const text = answer.trim();
  if (text.length < MIN_LEN) return NextResponse.json({ error: "too_short" }, { status: 400 });
  if (text.length > MAX_LEN) return NextResponse.json({ error: "too_long" }, { status: 400 });

  // The prompt comes from the server's puzzle, never from the client.
  const { questions } = getPuzzle(date);
  try {
    const verdict = await judge(questions[index].prompt, text);
    return NextResponse.json(verdict);
  } catch (err) {
    console.error("judge failed", err);
    return NextResponse.json({ error: "judge_failed" }, { status: 502 });
  }
}
