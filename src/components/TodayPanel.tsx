import { dayKey } from '../domain/dates';
import { dailyHistory } from '../domain/stats';
import type { FocusSession, Task } from '../domain/types';
import { AddTaskForm } from './AddTaskForm';
import { DayBars } from './DayBars';
import { CheckIcon } from './icons';
import { TodayStats } from './TodayStats';

interface Props {
  now: number;
  sessions: FocusSession[];
  tasks: Task[];
  counts: Record<string, number>;
  currentTaskId: string | null;
  onSetCurrent: (id: string | null) => void;
  onToggle: (id: string) => void;
  onAdd: (title: string) => void;
}

const QUICK = 6;

/** Desktop side panel: today's numbers, the last 7 days, and a quick task list. */
export function TodayPanel({ now, sessions, tasks, counts, currentTaskId, onSetCurrent, onToggle, onAdd }: Props) {
  const open = tasks.filter((t) => !t.done).slice(0, QUICK);
  return (
    <aside className="today-panel" aria-label="Today">
      <section className="panel-card">
        <h2 className="panel-title">Today</h2>
        <TodayStats sessions={sessions} now={now} />
      </section>

      <section className="panel-card">
        <h2 className="panel-title">This week</h2>
        <DayBars days={dailyHistory(sessions, now, 7)} todayKey={dayKey(now)} label="Focus time, last 7 days" height={96} />
      </section>

      <section className="panel-card">
        <h2 className="panel-title">Tasks</h2>
        {open.length === 0 ? (
          <p className="panel-empty">Nothing on the menu yet.</p>
        ) : (
          <ul className="quick-tasks">
            {open.map((t) => {
              const current = t.id === currentTaskId;
              return (
                <li key={t.id} className={current ? 'is-current' : undefined}>
                  <button
                    type="button"
                    className="round-check"
                    aria-label={`Mark “${t.title}” done`}
                    onClick={() => onToggle(t.id)}
                  >
                    <CheckIcon size={14} />
                  </button>
                  <button
                    type="button"
                    className="quick-title"
                    aria-pressed={current}
                    title={current ? 'Current task' : 'Work on this'}
                    onClick={() => onSetCurrent(current ? null : t.id)}
                  >
                    {t.title}
                  </button>
                  {current && <span className="now-chip">Now</span>}
                  {(counts[t.id] ?? 0) > 0 && <span className="quick-count">{counts[t.id]}</span>}
                </li>
              );
            })}
          </ul>
        )}
        <AddTaskForm onAdd={onAdd} compact />
      </section>
    </aside>
  );
}
