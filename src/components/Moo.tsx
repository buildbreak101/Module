import { useId } from 'react';

export type MooMood = 'sleep' | 'focus' | 'break' | 'paused' | 'cheer' | 'wave' | 'bell' | 'happy';

interface Props {
  mood: MooMood;
  size?: number;
  className?: string;
}

/** Eye shapes, drawn at the left (45) and right (75) eye positions. */
function Eyes({ mood }: { mood: MooMood }) {
  if (mood === 'sleep') {
    return (
      <g className="moo-stroke" fill="none">
        <path d="M39 58 Q45 60.5 51 58" />
        <path d="M69 58 Q75 60.5 81 58" />
      </g>
    );
  }
  if (mood === 'break') {
    return (
      <g className="moo-stroke" fill="none">
        <path d="M39 55.5 Q45 62 51 55.5" />
        <path d="M69 55.5 Q75 62 81 55.5" />
      </g>
    );
  }
  if (mood === 'cheer' || mood === 'wave' || mood === 'happy') {
    return (
      <g className="moo-stroke" fill="none">
        <path d="M39 59 Q45 51 51 59" />
        <path d="M69 59 Q75 51 81 59" />
      </g>
    );
  }
  // Open eyes; "paused" glances up and to the side.
  const look = mood === 'paused' ? { x: 1.5, y: -1.5 } : { x: 0, y: 0 };
  return (
    <g className="moo-eyes">
      {[45, 75].map((x) => (
        <g key={x}>
          <circle cx={x + look.x} cy={57 + look.y} r="5" fill="var(--cow-line)" />
          <circle cx={x + look.x + 1.6} cy={55.4 + look.y} r="1.6" fill="#fff" />
        </g>
      ))}
    </g>
  );
}

function Mouth({ mood }: { mood: MooMood }) {
  if (mood === 'cheer') {
    return (
      <g>
        <path d="M52 85 Q60 97 68 85 Z" fill="var(--cow-line)" />
        <path d="M55.5 90 Q60 95 64.5 90 Q60 88 55.5 90 Z" fill="var(--cow-blush)" />
      </g>
    );
  }
  if (mood === 'paused') return <ellipse cx="60" cy="87" rx="2.6" ry="2.2" fill="var(--cow-line)" />;
  if (mood === 'focus') return <path className="moo-stroke" fill="none" d="M55 87 L65 87" />;
  return <path className="moo-stroke" fill="none" d="M54 86 Q60 90.5 66 86" />;
}

/**
 * Moo, PoMoo's cow. Decorative only: every state Moo shows is also written out in text nearby.
 * Pure SVG; colours come from the --cow-* tokens so Moo follows light and dark themes.
 */
export function Moo({ mood, size = 120, className = '' }: Props) {
  const clip = useId();
  const blush = mood !== 'sleep' && mood !== 'focus' && mood !== 'paused';
  const tilt = mood === 'paused' ? 'rotate(-8 60 62)' : undefined;

  return (
    <svg
      className={`moo moo-${mood} ${className}`}
      width={size}
      height={size}
      viewBox="0 0 120 120"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <clipPath id={clip}>
          <ellipse cx="60" cy="60" rx="36" ry="33" />
        </clipPath>
      </defs>

      {mood === 'sleep' && (
        <g className="moo-zzz" fill="var(--muted)" fontFamily="var(--font-display)" fontWeight="600">
          <text x="92" y="30" fontSize="11">z</text>
          <text x="101" y="18" fontSize="14">z</text>
          <text x="109" y="5" fontSize="17">z</text>
        </g>
      )}

      {mood === 'cheer' && (
        <g className="moo-hearts" fill="var(--cow-blush)">
          <path d="M16 22 c-3-4-9-1-6 4 l6 6 6-6 c3-5-3-8-6-4z" />
          <path d="M104 16 c-2.4-3.2-7.2-.8-4.8 3.2 l4.8 4.8 4.8-4.8 c2.4-4-2.4-6.4-4.8-3.2z" />
          <path d="M110 46 c-2-2.6-6-.6-4 2.6 l4 4 4-4 c2-3.2-2-5.2-4-2.6z" />
        </g>
      )}

      <g className="moo-head" transform={tilt}>
        {mood === 'focus' && (
          <g transform="translate(96 28) rotate(38)">
           <g className="moo-pencil">
            <rect x="-3.5" y="-18" width="7" height="30" rx="1.5" fill="var(--butter)" stroke="var(--cow-line)" strokeWidth="2" />
            <rect x="-3.5" y="-22" width="7" height="6" rx="2" fill="var(--cow-blush)" stroke="var(--cow-line)" strokeWidth="2" />
            <path d="M-3.5 12 L0 20 L3.5 12 Z" fill="var(--cow-horn)" stroke="var(--cow-line)" strokeWidth="2" strokeLinejoin="round" />
           </g>
          </g>
        )}

        {/* Horns */}
        <g fill="var(--cow-horn)" stroke="var(--cow-line)" strokeWidth="2.5" strokeLinejoin="round">
          <path d="M42 33 C38 25 36 19 31 16 C30 23 33 31 38 37 Z" />
          <path d="M78 33 C82 25 84 19 89 16 C90 23 87 31 82 37 Z" />
        </g>

        {/* Ears */}
        <g className="moo-ear moo-ear-left">
          <ellipse cx="22" cy="47" rx="14" ry="7.5" transform="rotate(-22 22 47)" fill="var(--cow)" stroke="var(--cow-line)" strokeWidth="2.5" />
          <ellipse cx="22" cy="47" rx="7.5" ry="3.4" transform="rotate(-22 22 47)" fill="var(--cow-muzzle)" />
        </g>
        <g className="moo-ear moo-ear-right">
          <ellipse cx="98" cy="47" rx="14" ry="7.5" transform="rotate(22 98 47)" fill="var(--cow)" stroke="var(--cow-line)" strokeWidth="2.5" />
          <ellipse cx="98" cy="47" rx="7.5" ry="3.4" transform="rotate(22 98 47)" fill="var(--cow-muzzle)" />
        </g>

        {/* Head with spots clipped to it */}
        <ellipse cx="60" cy="60" rx="36" ry="33" fill="var(--cow)" />
        <g clipPath={`url(#${clip})`} fill="var(--cow-spot)">
          <path d="M22 44 C27 27 47 22 51 33 C55 43 44 50 33 50 C27 50 23 49 22 44 Z" />
          <ellipse cx="92" cy="50" rx="11" ry="13" />
          <circle cx="70" cy="31" r="4" />
        </g>
        <ellipse cx="60" cy="60" rx="36" ry="33" fill="none" stroke="var(--cow-line)" strokeWidth="2.5" />

        {mood === 'focus' && (
          <g className="moo-stroke" fill="none">
            <path d="M38 47 L50 50" />
            <path d="M82 47 L70 50" />
          </g>
        )}
        {mood === 'paused' && <path className="moo-stroke" fill="none" d="M69 46 Q75 42 81 45" />}

        <Eyes mood={mood} />

        {blush && (
          <g fill="var(--cow-blush)" opacity="0.75">
            <ellipse cx="35" cy="68" rx="5.5" ry="3.2" />
            <ellipse cx="85" cy="68" rx="5.5" ry="3.2" />
          </g>
        )}

        {/* Muzzle */}
        <ellipse cx="60" cy="80" rx="25" ry="15.5" fill="var(--cow-muzzle)" stroke="var(--cow-line)" strokeWidth="2.5" />
        <ellipse cx="51" cy="77" rx="3" ry="2.3" fill="var(--cow-line)" opacity="0.75" />
        <ellipse cx="69" cy="77" rx="3" ry="2.3" fill="var(--cow-line)" opacity="0.75" />
        <Mouth mood={mood} />

        {mood === 'bell' && (
          <g className="moo-bell">
            <path d="M42 93 Q60 101 78 93" fill="none" stroke="var(--grass-strong)" strokeWidth="4" strokeLinecap="round" />
            <path
              d="M53 99 Q53 95 60 95 Q67 95 67 99 L70 111 Q60 114 50 111 Z"
              fill="var(--butter)"
              stroke="var(--cow-line)"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <circle cx="60" cy="113" r="2.4" fill="var(--cow-line)" />
          </g>
        )}
      </g>

      {mood === 'break' && (
        <g className="moo-milk">
          <path d="M84 86 L92 70" stroke="var(--sky-strong)" strokeWidth="2.5" strokeLinecap="round" />
          <g transform="translate(88 84)">
            <path d="M0 8 L4 0 L16 0 L20 8 Z" fill="var(--sky-soft)" stroke="var(--cow-line)" strokeWidth="2.2" strokeLinejoin="round" />
            <rect x="0" y="8" width="20" height="24" rx="2" fill="#fffdf8" stroke="var(--cow-line)" strokeWidth="2.2" />
            <rect x="0" y="15" width="20" height="9" fill="var(--sky)" />
            <rect x="0" y="8" width="20" height="24" rx="2" fill="none" stroke="var(--cow-line)" strokeWidth="2.2" />
          </g>
        </g>
      )}

      {mood === 'wave' && (
        <g className="moo-hoof">
          <rect x="4" y="74" width="16" height="26" rx="8" fill="var(--cow)" stroke="var(--cow-line)" strokeWidth="2.5" />
          <path d="M4.5 92 Q12 96 19.5 92 L19.5 92 Q19 100 12 100 Q5 100 4.5 92 Z" fill="var(--cow-spot)" />
        </g>
      )}
    </svg>
  );
}
