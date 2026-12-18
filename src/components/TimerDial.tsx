import { formatClock } from '../domain/format';

interface Props {
  remainingMs: number;
  totalMs: number;
  label: string;
  active: boolean;
}

const R = 46;
const C = 2 * Math.PI * R;

/** Ring that empties as the phase runs, with the phase label and time inside. */
export function TimerDial({ remainingMs, totalMs, label, active }: Props) {
  const progress = active && totalMs > 0 ? Math.min(1, Math.max(0, 1 - remainingMs / totalMs)) : 0;
  return (
    <div className="dial">
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle className="dial-track" cx="50" cy="50" r={R} />
        <circle
          className="dial-progress"
          cx="50"
          cy="50"
          r={R}
          strokeDasharray={C}
          strokeDashoffset={C * progress}
        />
      </svg>
      <div className="dial-text">
        <span className="phase-label">{label}</span>
        <span className="time" role="timer" aria-label={`${formatClock(remainingMs)} remaining`}>
          {formatClock(remainingMs)}
        </span>
      </div>
    </div>
  );
}
