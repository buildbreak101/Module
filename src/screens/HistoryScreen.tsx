import { dayKey } from '../domain/dates';
import { dayLabel, formatDuration } from '../domain/format';
import { dailyHistory, streak, todayCount } from '../domain/stats';
import { useApp } from '../state/AppStore';

const DAYS = 14;
const RECENT = 10;

export function HistoryScreen({ now }: { now: number }) {
  const { state } = useApp();
  const { sessions, tasks } = state.data;
  const history = dailyHistory(sessions, now, DAYS);
  const max = Math.max(...history.map((d) => d.totalMs), 1);
  const total = history.reduce((sum, d) => sum + d.totalMs, 0);
  const today = dayKey(now);
  const taskTitle = (id: string | null) =>
    id === null ? null : (tasks.find((t) => t.id === id)?.title ?? 'Deleted task');
  const recent = [...sessions].sort((a, b) => b.completedAt - a.completedAt).slice(0, RECENT);

  return (
    <section className="screen">
      <h1 className="screen-title">History</h1>

      <div className="summary">
        <div className="stat">
          <span className="stat-value">{todayCount(sessions, now)}</span>
          <span className="stat-label">today</span>
        </div>
        <div className="stat">
          <span className="stat-value">{streak(sessions, now)}</span>
          <span className="stat-label">day streak</span>
        </div>
        <div className="stat">
          <span className="stat-value">{formatDuration(total)}</span>
          <span className="stat-label">last {DAYS} days</span>
        </div>
      </div>

      {sessions.length === 0 ? (
        <p className="empty">Your finished focus sessions will show up here.</p>
      ) : (
        <>
          <ul className="day-list">
            {history.map((d) => (
              <li key={d.day} className={`day-row${d.count === 0 ? ' is-empty' : ''}`}>
                <span className="day-name">{dayLabel(d.day, today)}</span>
                <span className="day-bar" aria-hidden="true">
                  <span style={{ width: `${(d.totalMs / max) * 100}%` }} />
                </span>
                <span className="day-figures">
                  {d.count === 0 ? '–' : `${d.count} · ${formatDuration(d.totalMs)}`}
                </span>
              </li>
            ))}
          </ul>

          <h2 className="section-title">Recent sessions</h2>
          <ul className="session-list">
            {recent.map((s) => (
              <li key={s.id}>
                <span className="session-time">
                  {new Date(s.completedAt).toLocaleString(undefined, {
                    weekday: 'short',
                    hour: 'numeric',
                    minute: '2-digit',
                  })}
                </span>
                <span className="session-task">{taskTitle(s.taskId) ?? <em>No task</em>}</span>
                <span className="session-len">{formatDuration(s.durationMs)}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
