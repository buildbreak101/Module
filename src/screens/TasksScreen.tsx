import { AddTaskForm } from '../components/AddTaskForm';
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
    <section className="screen">
      <h1 className="screen-title">Tasks</h1>
      <AddTaskForm onAdd={addTask} />

      {open.length === 0 ? (
        <p className="empty">{done.length ? 'Everything’s done. Nice.' : 'Add something you’d like to focus on.'}</p>
      ) : (
        <ul className="task-list">{open.map(item)}</ul>
      )}

      {done.length > 0 && (
        <details className="done-section">
          <summary>Done ({done.length})</summary>
          <ul className="task-list">{done.map(item)}</ul>
        </details>
      )}
    </section>
  );
}
