import { useEffect, useState, type CSSProperties } from 'react';

const PIECES = 14;

/** Pre-computed burst: each piece flies out at its own angle and distance. */
const BURST = Array.from({ length: PIECES }, (_, i) => {
  const angle = (i / PIECES) * 360 + (i % 2 ? 8 : -6);
  return {
    angle,
    distance: 120 + ((i * 37) % 50),
    delay: (i % 4) * 30,
    kind: i % 3 === 0 ? 'heart' : i % 3 === 1 ? 'spot' : 'flower',
    scale: 0.7 + ((i * 13) % 6) / 10,
  };
});

/** A one-second burst of spots, hearts and little flowers around the dial. Decorative. */
export function Celebration({ burstKey }: { burstKey: number }) {
  if (burstKey === 0) return null;
  return (
    <div className="burst" key={burstKey} aria-hidden="true">
      {BURST.map((p, i) => (
        <span
          key={i}
          className={`burst-piece burst-${p.kind}`}
          style={
            {
              '--angle': `${p.angle}deg`,
              '--distance': `${p.distance}px`,
              '--delay': `${p.delay}ms`,
              '--scale': p.scale,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

/** True for `ms` after `count` changes (not on first render). */
export function useRecent(count: number, ms: number): boolean {
  const [on, setOn] = useState(false);
  const [seen, setSeen] = useState(count);
  if (count !== seen) {
    setSeen(count);
    if (count > 0) setOn(true);
  }
  useEffect(() => {
    if (!on) return;
    const id = setTimeout(() => setOn(false), ms);
    return () => clearTimeout(id);
  }, [on, count, ms]);
  return on;
}
