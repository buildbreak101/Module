import { keyToDate } from '../domain/dates';
import { dayLabel, formatDuration } from '../domain/format';
import type { DaySummary } from '../domain/stats';

interface Props {
  /** Newest first, as dailyHistory returns them. */
  days: DaySummary[];
  todayKey: string;
  label: string;
  height?: number;
}

/**
 * One-series column chart of focus time per day. One hue (no legend), 4px rounded caps on a
 * single baseline, a hover/focus tooltip per column; the day list beside it is the table view.
 */
export function DayBars({ days, todayKey, label, height = 120 }: Props) {
  const ordered = [...days].reverse();
  const max = Math.max(...ordered.map((d) => d.totalMs), 1);
  return (
    <div className="bars" role="group" aria-label={label} style={{ height }}>
      {ordered.map((d) => {
        const date = keyToDate(d.day);
        const isToday = d.day === todayKey;
        const pct = d.totalMs === 0 ? 0 : Math.max(6, (d.totalMs / max) * 100);
        const summary =
          d.count === 0 ? 'no sessions' : `${d.count} session${d.count === 1 ? '' : 's'}, ${formatDuration(d.totalMs)}`;
        return (
          <div
            key={d.day}
            className={`bar-col${isToday ? ' is-today' : ''}`}
            tabIndex={0}
            aria-label={`${dayLabel(d.day, todayKey)}: ${summary}`}
          >
            <div className="bar-track">
              {d.count > 0 ? <span className="bar" style={{ height: `${pct}%` }} /> : <span className="bar-empty" />}
              <span className="bar-tip" role="tooltip">
                <strong>{dayLabel(d.day, todayKey)}</strong>
                {summary}
              </span>
            </div>
            <span className="bar-label" aria-hidden="true">
              {isToday && ordered.length <= 7 ? 'Today' : date.toLocaleDateString(undefined, { weekday: 'narrow' })}
            </span>
          </div>
        );
      })}
    </div>
  );
}
