"use client";

import { useEffect, useState } from "react";
import { MAX_FEET } from "@/lib/scoring";

// Track climbs from bottom-left to the crest, then drops off the right edge.
const START = { x: 24, y: 168 };
const CREST = { x: 300, y: 30 };
const DROP_END = { x: 349, y: 168 };
const SLOPE = (Math.atan2(CREST.y - START.y, CREST.x - START.x) * 180) / Math.PI;

const along = (t: number) => ({ x: START.x + (CREST.x - START.x) * t, y: START.y + (CREST.y - START.y) * t });

type Props = { feet: number; stops: number; totalStops: number; finished?: boolean; judging?: boolean };

export default function LiftHill({ feet, stops, totalStops, finished = false, judging = false }: Props) {
  // 0 = on the lift, 1 = at the crest, 2 = down the drop
  const [stage, setStage] = useState(0);
  useEffect(() => {
    if (!finished) return setStage(0);
    const a = setTimeout(() => setStage(1), 400);
    const b = setTimeout(() => setStage(2), 1500);
    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
  }, [finished]);

  const pos = stage === 2 ? DROP_END : stage === 1 ? CREST : along(Math.min(1, feet / MAX_FEET));
  const angle = stage === 2 ? 72 : stage === 1 ? 0 : SLOPE;
  const supports = Array.from({ length: 9 }, (_, i) => START.x + 20 + i * 30);

  return (
    <figure className="w-full" aria-label={`Lift hill: ${feet} of ${MAX_FEET} feet climbed`}>
      <svg viewBox="0 0 360 190" className="w-full h-auto overflow-visible" role="img">
        {/* sky details */}
        <g className="drift" fill="#fff" opacity=".9">
          <ellipse cx="70" cy="40" rx="22" ry="8" />
          <ellipse cx="84" cy="34" rx="14" ry="8" />
        </g>
        <g className="drift drift-slow" fill="#fff" opacity=".8">
          <ellipse cx="200" cy="22" rx="18" ry="6" />
          <ellipse cx="212" cy="17" rx="10" ry="6" />
        </g>
        <circle cx="30" cy="30" r="12" fill="#f4b942" opacity=".85" />

        <line x1="0" y1="180" x2="360" y2="180" stroke="#1b998b" strokeWidth="4" />
        {supports.map((x) => {
          const y = START.y + ((x - START.x) / (CREST.x - START.x)) * (CREST.y - START.y);
          return <line key={x} x1={x} y1={y} x2={x} y2={180} stroke="#2e294e" strokeOpacity="0.25" strokeWidth="2" />;
        })}
        <line x1="315" y1="40" x2="315" y2="180" stroke="#2e294e" strokeOpacity="0.2" strokeWidth="2" />

        {/* crooked warning sign */}
        <g transform="translate(150 150) rotate(-5)">
          <line x1="37" y1="18" x2="37" y2="32" stroke="#2e294e" strokeWidth="2" />
          <rect x="0" y="0" width="74" height="18" rx="2" fill="#fffdf8" stroke="#2e294e" strokeWidth="1.5" />
          <text x="37" y="12" textAnchor="middle" fontSize="7" fill="#d7263d" fontFamily="var(--font-display)">
            RIDE AT OWN RISK
          </text>
        </g>
        {/* duct-tape patch on the track */}
        <rect x="118" y="114" width="14" height="7" fill="#9ca3af" opacity=".85" transform="rotate(-27 125 117)" />

        <path
          d={`M ${START.x} ${START.y} L ${CREST.x} ${CREST.y} Q 318 20 330 50 L ${DROP_END.x + 3} 180`}
          fill="none"
          stroke="#d7263d"
          strokeWidth="5"
          strokeLinecap="round"
        />
        {/* moving lift chain */}
        <line
          x1={START.x}
          y1={START.y + 3}
          x2={CREST.x}
          y2={CREST.y + 3}
          stroke="#2e294e"
          strokeWidth="1.5"
          className={finished ? "" : "chain"}
          strokeDasharray="2 5"
        />

        {/* pennant at each checkpoint, raised once answered */}
        {Array.from({ length: totalStops }, (_, i) => {
          const p = along((i + 1) / totalStops);
          const done = i < stops;
          return (
            <g key={i} transform={`translate(${p.x} ${p.y - 4})`}>
              <line x1="0" y1="0" x2="0" y2="-18" stroke="#2e294e" strokeWidth="1.5" />
              <path
                d="M0 -18 l12 4 l-12 4 z"
                fill={done ? "#f4b942" : "#2e294e"}
                opacity={done ? 1 : 0.25}
                className={done ? "flag-wave" : ""}
              />
            </g>
          );
        })}

        <g
          style={{
            transition:
              stage === 2 ? "transform 0.7s cubic-bezier(.6,0,.9,.6)" : "transform 1.2s cubic-bezier(.3,1.4,.5,1)",
          }}
          transform={`translate(${pos.x} ${pos.y}) rotate(${angle})`}
        >
          <g className={judging ? "wiggle" : ""}>
            {/* rider */}
            <circle cx="-2" cy="-25" r="4" fill="#f4b942" />
            {finished && (
              <path d="M-6 -22 l-5 -8 M2 -22 l5 -8" stroke="#2e294e" strokeWidth="2" strokeLinecap="round" />
            )}
            <rect x="-14" y="-18" width="28" height="13" rx="4" fill="#2e294e" />
            <rect x="-14" y="-18" width="28" height="4" rx="2" fill="#d7263d" />
            <circle cx="-8" cy="-3" r="3" fill="#d7263d" stroke="#2e294e" />
            <circle cx="8" cy="-3" r="3" fill="#d7263d" stroke="#2e294e" />
          </g>
        </g>

        <text x="350" y="16" textAnchor="end" fontSize="14" fill="#2e294e" fontFamily="var(--font-display)">
          {feet} FT
        </text>
      </svg>
    </figure>
  );
}
