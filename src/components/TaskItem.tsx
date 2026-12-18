import { useState } from 'react';
import type { Task } from '../domain/types';
import { CheckIcon, TrashIcon } from './icons';

interface Props {
  task: Task;
  count: number;
  isCurrent: boolean;
  onToggle: () => void;
  onEdit: (title: string) => void;
  onDelete: () => void;
  onSetCurrent: (current: boolean) => void;
}

const MAX_DOTS = 5;

export function TaskItem({ task, count, isCurrent, onToggle, onEdit, onDelete, onSetCurrent }: Props) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(task.title);

  const finish = (saveIt: boolean) => {
    if (saveIt && draft.trim() && draft.trim() !== task.title) onEdit(draft);
    else setDraft(task.title);
    setEditing(false);
  };

  return (
    <li className={`task${isCurrent ? ' is-current' : ''}${task.done ? ' is-done' : ''}`}>
      <label className="task-check">
        <input
          type="checkbox"
          checked={task.done}
          onChange={onToggle}
          aria-label={task.done ? `Mark “${task.title}” not done` : `Mark “${task.title}” done`}
        />
        <span className="task-check-box" aria-hidden="true">
          <CheckIcon size={16} />
        </span>
      </label>
      <div className="task-main">
        {editing ? (
          <form
            className="task-edit"
            onSubmit={(e) => {
              e.preventDefault();
              finish(true);
            }}
          >
            <input
              autoFocus
              value={draft}
              maxLength={200}
              aria-label="Task title"
              onChange={(e) => setDraft(e.target.value)}
              onBlur={() => finish(true)}
              onKeyDown={(e) => e.key === 'Escape' && finish(false)}
            />
          </form>
        ) : (
          <button type="button" className="task-title" onClick={() => setEditing(true)} title="Click to edit">
            {task.title}
          </button>
        )}
        {count > 0 && (
          <span className="task-count" title={`${count} pomodoro${count === 1 ? '' : 's'}`}>
            <span className="visually-hidden">{count} pomodoros</span>
            {count > MAX_DOTS ? (
              <span aria-hidden="true" className="task-count-num">
                <span className="task-count-dot" />×{count}
              </span>
            ) : (
              Array.from({ length: count }, (_, i) => <span key={i} aria-hidden="true" className="task-count-dot" />)
            )}
          </span>
        )}
      </div>
      {!task.done && (
        <button
          type="button"
          className={`chip${isCurrent ? ' chip-on' : ''}`}
          aria-pressed={isCurrent}
          onClick={() => onSetCurrent(!isCurrent)}
        >
          {isCurrent ? 'Now' : 'Work on this'}
        </button>
      )}
      <button
        type="button"
        className="icon-btn task-delete"
        aria-label={`Delete “${task.title}”`}
        onClick={() => {
          if (count === 0 || window.confirm(`Delete “${task.title}”? Its ${count} session${count === 1 ? '' : 's'} stay in your history.`)) {
            onDelete();
          }
        }}
      >
        <TrashIcon size={18} />
      </button>
    </li>
  );
}
