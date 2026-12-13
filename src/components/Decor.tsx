const COLORS = ["#d7263d", "#1b998b", "#f4b942", "#2e294e"];

// Pennant string under the marquee.
export function Bunting() {
  const flags = 14;
  return (
    <svg viewBox="0 0 280 26" className="w-full h-6 sway" aria-hidden>
      <path d="M0 4 Q140 16 280 4" fill="none" stroke="#2e294e" strokeOpacity=".4" strokeWidth="1" />
      {Array.from({ length: flags }, (_, i) => {
        const x = 6 + i * 19.5;
        const y = 4 + Math.sin((x / 280) * Math.PI) * 6;
        return <path key={i} d={`M${x} ${y} l12 0 l-6 13 z`} fill={COLORS[i % COLORS.length]} />;
      })}
    </svg>
  );
}

function Wheel({ size, className = "" }: { size: number; className?: string }) {
  const spokes = 8;
  return (
    <svg viewBox="-100 -100 200 200" width={size} height={size} className={className} aria-hidden>
      <g className="spin-slow">
        <circle r="80" fill="none" stroke="#2e294e" strokeWidth="4" />
        <circle r="62" fill="none" stroke="#2e294e" strokeWidth="2" strokeDasharray="4 6" />
        <circle r="10" fill="#d7263d" />
        {Array.from({ length: spokes }, (_, i) => {
          const a = (i / spokes) * Math.PI * 2;
          const x = Math.cos(a) * 80;
          const y = Math.sin(a) * 80;
          return (
            <g key={i}>
              <line x1="0" y1="0" x2={x} y2={y} stroke="#2e294e" strokeWidth="2" />
              <rect x={x - 9} y={y - 7} width="18" height="14" rx="4" fill={COLORS[i % 3]} />
            </g>
          );
        })}
      </g>
    </svg>
  );
}

// Big slow wheel in the background corner.
export function FerrisWheel() {
  return (
    <div className="pointer-events-none fixed -bottom-24 -right-24 opacity-[0.09] -z-10" aria-hidden>
      <Wheel size={420} />
    </div>
  );
}

export function Spinner() {
  return <Wheel size={22} className="spin-fast inline-block" />;
}

// Deterministic pseudo-random confetti burst.
export function Confetti({ pieces = 30 }: { pieces?: number }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {Array.from({ length: pieces }, (_, i) => {
        const r = (n: number) => ((i * 9301 + n * 49297) % 233280) / 233280;
        return (
          <span
            key={i}
            className="confetti"
            style={{
              left: `${r(1) * 100}%`,
              background: COLORS[i % COLORS.length],
              animationDelay: `${r(2) * 0.4}s`,
              animationDuration: `${1.4 + r(3) * 1.2}s`,
              transform: `rotate(${r(4) * 360}deg)`,
              width: `${6 + r(5) * 6}px`,
            }}
          />
        );
      })}
    </div>
  );
}
