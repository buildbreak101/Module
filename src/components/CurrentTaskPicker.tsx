import type { Task } from '../domain/types';

interface Props {
  tasks: Task[];
  currentTaskId: string | null;
  onChange: (id: string | null) => void;
  onOpenTasks: () => void;
}

export function CurrentTaskPicker({ tasks, currentTaskId, onChange, onOpenTasks }: Props) {
  const open = tasks.filter((t) => !t.done);
  if (open.length === 0) {
    return (
      <p className="task-picker-empty">
        No tasks yet.{' '}
        <button type="button" className="link" onClick={onOpenTasks}>
          Add one
        </button>{' '}
        to link your sessions to it.
      </p>
    );
  }
  return (
    <label className="task-picker">
      <span className="task-picker-label">Working on</span>
      <select value={currentTaskId ?? ''} onChange={(e) => onChange(e.target.value || null)}>
        <option value="">No task</option>
        {open.map((t) => (
          <option key={t.id} value={t.id}>
            {t.title}
          </option>
        ))}
      </select>
    </label>
  );
}
