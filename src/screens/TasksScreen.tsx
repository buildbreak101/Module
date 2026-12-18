import { AddTaskForm } from '../components/AddTaskForm';
import { ChevronIcon } from '../components/icons';
import { Moo } from '../components/Moo';
import { TaskItem } from '../components/TaskItem';
import { pomodorosByTask } from '../domain/stats';
import type { Task } from '../domain/types';
import { useApp } from '../state/AppStore';

export function TasksScreen() {
  const { state, addTask, editTask, toggleTask, deleteTask, setCurrentTask } = useApp();
  const { tasks, sessions, currentTaskId } = state.data;
  const counts = pomodorosByTask(sessions);
  const open = tasks.filter((t) => !t.done);
  const done = tasks.filter((t) => t.done).sort((a, b) => (b.completedAt ?? 0) - (a.completedAt ?? 0));

  const item = (t: Task) => (
    <TaskItem
      key={t.id}
      task={t}
      count={counts[t.id] ?? 0}
      isCurrent={t.id === currentTaskId}
      onToggle={() => toggleTask(t.id)}
      onEdit={(title) => editTask(t.id, title)}
      onDelete={() => deleteTask(t.id)}
      onSetCurrent={(on) => setCurrentTask(on ? t.id : null)}
    />
  );

  return (
    <section className="screen narrow">
      <h1 className="screen-title">Tasks</h1>
      <AddTaskForm onAdd={addTask} />

      {open.length === 0 ? (
        <div className="empty">
          <Moo mood={done.length ? 'happy' : 'paused'} size={104} />
          <p>
            {done.length
              ? 'All done! Moo is very proud of you.'
              : 'Nothing on the menu yet. Add a task to get grazing.'}
          </p>
        </div>
      ) : (
        <ul className="task-list">{open.map(item)}</ul>
      )}

      {done.length > 0 && (
        <details className="done-section">
          <summary>
            <ChevronIcon size={18} />
            Done <span className="done-count">{done.length}</span>
          </summary>
          <ul className="task-list">{done.map(item)}</ul>
        </details>
      )}
    </section>
  );
}
