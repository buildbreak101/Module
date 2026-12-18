import type { Task } from '../domain/types';
import { TaskSelect } from './TaskSelect';

interface Props {
  tasks: Task[];
  counts: Record<string, number>;
  currentTaskId: string | null;
  onChange: (id: string | null) => void;
  onOpenTasks: () => void;
}

export function CurrentTaskPicker({ tasks, counts, currentTaskId, onChange, onOpenTasks }: Props) {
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
    <div className="task-picker">
      <span className="task-picker-label" aria-hidden="true">
        Working on
      </span>
      <TaskSelect label="Working on" tasks={open} counts={counts} value={currentTaskId} onChange={onChange} />
    </div>
  );
}
