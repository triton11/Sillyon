"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import copy from "../../content/copy.json";
import LiftHill from "./LiftHill";
import { Bunting, Confetti, FerrisWheel, Spinner } from "./Decor";
import { dateKeyForDay, getPuzzle, localDateKey, QUESTIONS_PER_DAY } from "@/lib/puzzle";
import { MAX_FEET, RANKS, emojiFor, timeoutVerdict, type Verdict } from "@/lib/scoring";

type Entry = { answer: string; verdict: Verdict };
// questionStartedAt is persisted so a refresh doesn't reset the clock.
type Run = { entries: Entry[]; started: boolean; questionStartedAt?: number };

const TIME_LIMIT_MS = 2 * 60 * 1000;
const TIMED_OUT_ANSWER = "(time ran out)";

const ui = copy.ui;
const storageKey = (date: string) => `sillyon:v2:run:${date}`;

function loadRun(date: string): Run {
  try {
    const raw = localStorage.getItem(storageKey(date));
    if (raw) return JSON.parse(raw) as Run;
  } catch {}
  return { entries: [], started: false };
}

function saveRun(date: string, run: Run) {
  try {
    localStorage.setItem(storageKey(date), JSON.stringify(run));
  } catch {}
}

const ERRORS: Record<string, string> = {
  too_short: ui.tooShort,
  too_long: ui.tooLong,
  judge_failed: ui.errorJudge,
  rate_limited: ui.rateLimited,
};

function useCountUp(target: number, ms = 900) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setV(target);
    let raf = 0;
    const start = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / ms);
      setV(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return v;
}

export default function Game() {
  const [date, setDate] = useState<string | null>(null);
  const [run, setRun] = useState<Run>({ entries: [], started: false });
  const [answer, setAnswer] = useState("");
  const [judging, setJudging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showVerdict, setShowVerdict] = useState(false);
  const [lineIdx, setLineIdx] = useState(0);
  const [copied, setCopied] = useState(false);

  // Date and saved run are browser-only; resolve after mount.
  useEffect(() => {
    const devDay = Number(new URLSearchParams(window.location.search).get("day"));
    const d = process.env.NODE_ENV !== "production" && devDay > 0 ? dateKeyForDay(devDay) : localDateKey();
    setDate(d);
    setRun(loadRun(d));
  }, []);

  // Rotate loading lines while the Inspector deliberates.
  useEffect(() => {
    if (!judging) return;
    setLineIdx(Math.floor(Math.random() * copy.loadingLines.length));
    const t = setInterval(() => setLineIdx((i) => (i + 1) % copy.loadingLines.length), 1600);
    return () => clearInterval(t);
  }, [judging]);

  const puzzle = useMemo(() => (date ? getPuzzle(date) : null), [date]);
  const feet = run.entries.reduce((s, e) => s + e.verdict.total, 0);
  const done = run.entries.length === QUESTIONS_PER_DAY && !showVerdict;
  const asking = run.started && !showVerdict && run.entries.length < QUESTIONS_PER_DAY;

  function update(next: Run) {
    setRun(next);
    if (date) saveRun(date, next);
  }

  // Start the clock when a question appears.
  useEffect(() => {
    if (asking && !run.questionStartedAt) update({ ...run, questionStartedAt: Date.now() });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [asking, run.questionStartedAt]);

  // Tick while answering (paused while the Inspector judges).
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!asking || judging) return;
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(t);
  }, [asking, judging]);

  const remaining = run.questionStartedAt
    ? Math.min(TIME_LIMIT_MS, Math.max(0, TIME_LIMIT_MS - (now - run.questionStartedAt)))
    : TIME_LIMIT_MS;
  const expired = asking && remaining === 0;

  // When time runs out: submit what's typed, or record a zero. Fires once per question.
  const expiredHandled = useRef(-1);
  useEffect(() => {
    if (!expired || judging || expiredHandled.current === run.entries.length) return;
    expiredHandled.current = run.entries.length;
    if (answer.trim().length >= 3) void judgeAnswer(answer.trim());
    else {
      update({
        ...run,
        entries: [...run.entries, { answer: TIMED_OUT_ANSWER, verdict: timeoutVerdict(ui.timeUpQuip) }],
        questionStartedAt: undefined,
      });
      setAnswer("");
      setShowVerdict(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expired, judging]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const text = answer.trim();
    if (text.length < 3) return setError(ui.tooShort);
    await judgeAnswer(text);
  }

  async function judgeAnswer(text: string) {
    if (!date || judging) return;
    setError(null);
    setJudging(true);
    try {
      const res = await fetch("/api/judge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date, index: run.entries.length, answer: text }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "generic");
      update({
        ...run,
        entries: [...run.entries, { answer: text, verdict: data as Verdict }],
        questionStartedAt: undefined,
      });
      setAnswer("");
      setShowVerdict(true);
    } catch (err) {
      setError(ERRORS[(err as Error).message] ?? ui.errorGeneric);
    } finally {
      setJudging(false);
    }
  }

  async function share() {
    if (!puzzle) return;
    const text =
      `🎢 Sillyon #${puzzle.number} — ${feet}/${MAX_FEET} ft (no refunds)\n` +
      run.entries.map((e) => emojiFor(e.verdict.total)).join("") +
      `\n${window.location.origin}`;
    try {
      if (navigator.share) await navigator.share({ text });
      else {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {}
  }

  if (!puzzle) return <Shell />;

  const idx = run.entries.length;
  const last = run.entries[idx - 1];
  const q = puzzle.questions[idx];

  return (
    <Shell number={puzzle.number}>
      <LiftHill feet={feet} stops={idx} totalStops={QUESTIONS_PER_DAY} finished={done} judging={judging} />

      {!run.started && idx === 0 ? (
        <section className="ticket p-6 space-y-4 pop">
          <h2 className="font-display text-xl text-cherry">{ui.introTitle}</h2>
          <p>{ui.introBody}</p>
          <ul className="grid grid-cols-2 gap-3 text-sm">
            <li className="rounded-xl bg-teal/10 p-3">
              <b className="text-teal">Does it exist?</b>
              <br />
              Up to 100 ft if it&apos;s actually new. We check. Sometimes.
            </li>
            <li className="rounded-xl bg-gold/20 p-3">
              <b className="text-navy">Could it exist?</b>
              <br />
              Up to 100 ft if it obeys physics and most local ordinances.
            </li>
          </ul>
          <p className="text-xs opacity-70">⏱️ 2 minutes per prompt. When time&apos;s up, whatever you typed gets inspected. No refunds.</p>
          <Button onClick={() => update({ ...run, started: true })}>{ui.boardButton}</Button>
        </section>
      ) : done ? (
        <>
          <Results entries={run.entries} prompts={puzzle.questions.map((x) => x.prompt)} feet={feet} onShare={share} copied={copied} />
          {process.env.NODE_ENV !== "production" && (
            <button
              className="block mx-auto text-xs underline opacity-60"
              onClick={() => {
                expiredHandled.current = -1;
                update({ entries: [], started: false });
              }}
            >
              ↺ Replay this day (dev only)
            </button>
          )}
        </>
      ) : showVerdict && last ? (
        <VerdictCard
          v={last.verdict}
          onNext={() => setShowVerdict(false)}
          nextLabel={idx === QUESTIONS_PER_DAY ? ui.finishButton : ui.nextButton}
        />
      ) : (
        <form key={idx} onSubmit={submit} className="ticket p-6 space-y-4 slide-in">
          <p className="text-xs uppercase tracking-widest opacity-70">
            Stop {idx + 1} of {QUESTIONS_PER_DAY} · {q.difficulty}
          </p>
          <RideTimer remainingMs={remaining} />
          <h2 className="font-display text-2xl leading-tight">{q.prompt}</h2>
          <textarea
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            maxLength={300}
            rows={3}
            disabled={judging || expired}
            placeholder={ui.answerPlaceholder}
            className="w-full rounded-xl border-2 border-navy/20 bg-white p-3 focus:outline-none focus:border-teal disabled:opacity-60"
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                e.currentTarget.form?.requestSubmit();
              }
            }}
          />
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs opacity-60">{answer.length}/300</span>
            <Button type="submit" disabled={judging || answer.trim().length < 3}>
              {judging ? (
                <span className="inline-flex items-center gap-2">
                  <Spinner /> {copy.loadingLines[lineIdx]}
                </span>
              ) : (
                ui.submitButton
              )}
            </Button>
          </div>
          {error && <p className="text-sm text-cherry-dark">{error}</p>}
        </form>
      )}
    </Shell>
  );
}

function RideTimer({ remainingMs }: { remainingMs: number }) {
  const secs = Math.ceil(remainingMs / 1000);
  const low = secs <= 20;
  const label = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}`;
  return (
    <div className="flex items-center gap-3" role="timer" aria-label={`${secs} seconds left`}>
      <div className="h-2.5 flex-1 rounded-full bg-navy/10 overflow-hidden">
        <div
          className={`h-full rounded-full transition-[width] duration-300 ease-linear ${low ? "bg-cherry" : "bg-teal"}`}
          style={{ width: `${(remainingMs / TIME_LIMIT_MS) * 100}%` }}
        />
      </div>
      <span className={`font-display text-sm tabular-nums ${low ? "text-cherry pulse" : ""}`}>⏱ {label}</span>
    </div>
  );
}

function VerdictCard({ v, onNext, nextLabel }: { v: Verdict; onNext: () => void; nextLabel: string }) {
  const total = useCountUp(v.total);
  return (
    <section className="ticket p-6 space-y-4 text-center pop relative overflow-hidden" aria-live="polite">
      {v.total >= 170 && <Confetti />}
      <div className="text-[10px] uppercase tracking-[0.25em] opacity-70 border-b border-dashed border-navy/30 pb-2">
        Official Ride Inspection · Form 404-B
        <br />
        Inspector #47 · Paid in corn dogs
      </div>
      <div className="stamp inline-block font-display text-4xl text-cherry border-4 border-cherry rounded-xl px-4 py-1">
        +{total} FT
      </div>
      <p className="italic text-lg">“{v.quip}”</p>
      <Grades v={v} />
      {v.closestReal && <ClosestReal c={v.closestReal} />}
      <Button onClick={onNext}>{nextLabel}</Button>
    </section>
  );
}

function Grades({ v }: { v: Verdict }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
      <Meter title="Does it exist?" grade={v.novelty} color="bg-teal" />
      <Meter title="Could it exist?" grade={v.plausibility} color="bg-gold" />
    </div>
  );
}

function Meter({ title, grade, color }: { title: string; grade: Verdict["novelty"] | Verdict["plausibility"]; color: string }) {
  return (
    <div className="rounded-xl bg-cream/80 p-3 border border-navy/10 flex flex-col">
      <div className="flex items-baseline justify-between gap-2">
        <p className="text-[10px] uppercase tracking-widest opacity-70">{title}</p>
        <p className="text-xs font-display shrink-0">{grade.points} ft</p>
      </div>
      <p className="font-semibold text-sm leading-tight">{grade.label}</p>
      <div className="mt-2 h-2 rounded-full bg-navy/10 overflow-hidden">
        <div className={`h-full ${color} meter-fill`} style={{ width: `${grade.points}%` }} />
      </div>
      {grade.reason && <p className="text-xs mt-2 leading-snug opacity-80">{grade.reason}</p>}
    </div>
  );
}

function ClosestReal({ c }: { c: NonNullable<Verdict["closestReal"]> }) {
  return (
    <div className="rounded-xl border-2 border-dashed border-teal/50 bg-teal/5 p-3 text-left text-sm space-y-1">
      <p className="text-[10px] uppercase tracking-widest text-teal font-bold">Closest real-life ride</p>
      <p>
        <span className="font-semibold">{c.name}</span>
        {c.description && <> — {c.description}</>}
      </p>
      <a href={c.url} target="_blank" rel="noopener noreferrer" className="text-teal font-semibold underline underline-offset-2">
        Look it up ↗
      </a>
    </div>
  );
}

function Results({
  entries,
  prompts,
  feet,
  onShare,
  copied,
}: {
  entries: Entry[];
  prompts: string[];
  feet: number;
  onShare: () => void;
  copied: boolean;
}) {
  const shown = useCountUp(feet, 1600);
  const rank = RANKS.find((r) => feet >= r.minFeet)!;
  const blurb = copy.ranks.find((r) => r.name === rank.name)?.blurb;
  return (
    <section className="space-y-4">
      <div className="ticket p-6 text-center space-y-2 pop relative overflow-hidden">
        {feet >= 445 && <Confetti pieces={40} />}
        <p className="text-sm uppercase tracking-widest">You topped out at</p>
        <p className="font-display text-5xl text-cherry">
          {shown}
          <span className="text-2xl"> / {MAX_FEET} ft</span>
        </p>
        <p className="font-display text-lg">{rank.name}</p>
        {blurb && <p className="text-sm">{blurb}</p>}
        <p className="text-xs italic opacity-70">{copy.souvenirLines[feet % copy.souvenirLines.length]}</p>
        <p className="text-2xl tracking-widest">{entries.map((e) => emojiFor(e.verdict.total)).join("")}</p>
        <Button onClick={onShare}>{copied ? ui.copiedToast : ui.shareButton}</Button>
        <p className="text-xs opacity-70 pt-2">{ui.comeBackTomorrow}</p>
      </div>
      <ul className="space-y-3">
        {entries.map((e, i) => (
          <li key={i} className="ticket p-4 text-sm space-y-3 slide-in" style={{ animationDelay: `${0.2 + i * 0.15}s` }}>
            <div className="flex justify-between gap-2 items-start">
              <span className="font-display">{prompts[i]}</span>
              <span className="shrink-0 font-display text-cherry">+{e.verdict.total} ft</span>
            </div>
            <p className="text-base">“{e.answer}”</p>
            <p className="italic opacity-80">The Inspector: “{e.verdict.quip}”</p>
            <Grades v={e.verdict} />
            {e.verdict.closestReal && <ClosestReal c={e.verdict.closestReal} />}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Shell({ number, children }: { number?: number; children?: React.ReactNode }) {
  // Deterministic picks (by puzzle number) so server and client render the same thing.
  const n = number ?? 0;
  const sign = copy.parkSigns[n % copy.parkSigns.length];
  const fine = copy.finePrint[(n * 3) % copy.finePrint.length];
  return (
    <main className="mx-auto max-w-xl px-4 pt-8 pb-10 space-y-5">
      <FerrisWheel />
      <header className="text-center space-y-1">
        <p className="text-[10px] uppercase tracking-[0.3em] opacity-60">Est. 1974 · Under New Management (Again)</p>
        <div className="bulbs" />
        <h1 className="font-display text-5xl text-cherry tracking-wide marquee">
          SILLY<span className="flicker">O</span>N<sup className="text-lg align-super">™</sup>
        </h1>
        <p className="text-sm">
          {ui.tagline}
          {number ? ` · #${number}` : ""}
        </p>
        <div className="bulbs" />
        <Bunting />
        <p className="inline-block -rotate-2 rounded border-2 border-navy/40 bg-paper px-3 py-1 text-xs font-display shadow-sm">
          {sign}
        </p>
      </header>
      {children}
      <footer className="pt-6 text-center text-[10px] leading-relaxed opacity-60">
        <p>{fine}</p>
        <p>Sillyon™ is a parody. No inspectors were properly compensated in the making of this game.</p>
      </footer>
    </main>
  );
}

function Button(props: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className="rounded-full bg-cherry px-5 py-2.5 font-display text-sm text-cream shadow-[0_4px_0_var(--color-cherry-dark)] transition hover:-translate-y-0.5 hover:bg-cherry-dark active:translate-y-1 active:shadow-none disabled:opacity-60 disabled:hover:translate-y-0"
    />
  );
}
