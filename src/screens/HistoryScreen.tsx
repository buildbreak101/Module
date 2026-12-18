import { DayBars } from '../components/DayBars';
import { SproutIcon, StreakIcon, TimerIcon } from '../components/icons';
import { Moo } from '../components/Moo';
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
  const week = history.slice(0, 7).reduce((sum, d) => sum + d.totalMs, 0);
  const today = dayKey(now);
  const taskTitle = (id: string | null) =>
    id === null ? null : (tasks.find((t) => t.id === id)?.title ?? 'Deleted task');
  const recent = [...sessions].sort((a, b) => b.completedAt - a.completedAt).slice(0, RECENT);
  const days = streak(sessions, now);

  return (
    <section className="screen narrow">
      <h1 className="screen-title">History</h1>

      <div className="summary">
        <div className="stat-card stat-streak">
          <StreakIcon size={24} />
          <span className="stat-value">{days}</span>
          <span className="stat-label">day streak</span>
        </div>
        <div className="stat-card">
          <TimerIcon size={24} />
          <span className="stat-value">{formatDuration(week)}</span>
          <span className="stat-label">this week</span>
        </div>
        <div className="stat-card stat-sessions">
          <SproutIcon size={24} />
          <span className="stat-value">{todayCount(sessions, now)}</span>
          <span className="stat-label">today</span>
        </div>
      </div>

      {sessions.length === 0 ? (
        <div className="empty">
          <Moo mood="sleep" size={104} />
          <p>Your first session will show up here.</p>
        </div>
      ) : (
        <>
          <section className="card chart-card">
            <h2 className="card-title">Focus time, last {DAYS} days</h2>
            <DayBars days={history} todayKey={today} label={`Focus time, last ${DAYS} days`} height={150} />
          </section>

          <h2 className="section-title">By day</h2>
          <ul className="day-list card">
            {history.map((d) => (
              <li key={d.day} className={`day-row${d.count === 0 ? ' is-empty' : ''}${d.day === today ? ' is-today' : ''}`}>
                <span className="day-name">{dayLabel(d.day, today)}</span>
                <span className="day-figures">
                  {d.count === 0 ? '–' : `${d.count} session${d.count === 1 ? '' : 's'} · ${formatDuration(d.totalMs)}`}
                </span>
              </li>
            ))}
          </ul>

          <h2 className="section-title">Recent sessions</h2>
          <ul className="session-list card">
            {recent.map((s) => (
              <li key={s.id}>
                <span className="session-dot" aria-hidden="true" />
                <span className="session-task">{taskTitle(s.taskId) ?? <em>No task</em>}</span>
                <span className="session-time">
                  {new Date(s.completedAt).toLocaleString(undefined, {
                    weekday: 'short',
                    hour: 'numeric',
                    minute: '2-digit',
                  })}
                </span>
                <span className="session-len">{formatDuration(s.durationMs)}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
