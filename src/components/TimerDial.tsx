import { useId, type ReactNode } from 'react';
import { formatClock } from '../domain/format';
import { Moo, type MooMood } from './Moo';

interface Props {
  remainingMs: number;
  totalMs: number;
  label: string;
  active: boolean;
  mood: MooMood;
  /** Changes when a focus session finishes, to replay the bounce. */
  bounceKey?: number;
  children?: ReactNode;
}

const SIZE = 200;
const MID = SIZE / 2;
const R = 84;
const C = 2 * Math.PI * R;
const TICKS = Array.from({ length: 12 }, (_, i) => i * 30);

/** Ring that empties as the phase runs, with Moo on top and the time inside. */
export function TimerDial({ remainingMs, totalMs, label, active, mood, bounceKey = 0, children }: Props) {
  const gradient = useId();
  const progress = active && totalMs > 0 ? Math.min(1, Math.max(0, 1 - remainingMs / totalMs)) : 0;
  // The visible arc runs clockwise from 12 o'clock; the knob sits at its end.
  const angle = (1 - progress) * 2 * Math.PI;
  const knob = { x: MID + R * Math.sin(angle), y: MID - R * Math.cos(angle) };

  return (
    <div className="dial" key={bounceKey} data-bounce={bounceKey > 0 || undefined}>
      <Moo mood={mood} size={112} className="dial-moo" />
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} aria-hidden="true">
        <defs>
          <linearGradient id={gradient} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--accent)" />
            <stop offset="100%" stopColor="var(--accent-strong)" />
          </linearGradient>
        </defs>
        <circle className="dial-face" cx={MID} cy={MID} r={R + 10} />
        <g className="dial-ticks">
          {TICKS.map((deg) => (
            <line key={deg} x1={MID} y1={MID - R + 16} x2={MID} y2={MID - R + (deg % 90 === 0 ? 24 : 21)} transform={`rotate(${deg} ${MID} ${MID})`} />
          ))}
        </g>
        <circle className="dial-track" cx={MID} cy={MID} r={R} />
        <circle
          className="dial-progress"
          cx={MID}
          cy={MID}
          r={R}
          stroke={`url(#${gradient})`}
          strokeDasharray={C}
          strokeDashoffset={C * progress}
          transform={`rotate(-90 ${MID} ${MID})`}
        />
        {active && progress < 1 && <circle className="dial-knob" cx={knob.x} cy={knob.y} r="9" />}
      </svg>
      <div className="dial-text">
        <span className="phase-chip">{label}</span>
        <span className="time" role="timer" aria-label={`${formatClock(remainingMs)} remaining`}>
          {formatClock(remainingMs)}
        </span>
      </div>
      {children}
    </div>
  );
}
