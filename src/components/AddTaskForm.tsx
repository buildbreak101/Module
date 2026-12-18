import { useState } from 'react';
import { PlusIcon } from './icons';

export function AddTaskForm({ onAdd, compact = false }: { onAdd: (title: string) => void; compact?: boolean }) {
  const [title, setTitle] = useState('');
  return (
    <form
      className={`add-task${compact ? ' is-compact' : ''}`}
      onSubmit={(e) => {
        e.preventDefault();
        if (!title.trim()) return;
        onAdd(title);
        setTitle('');
      }}
    >
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder={compact ? 'Add a task' : 'Add a task…'}
        aria-label="New task"
        maxLength={200}
      />
      <button type="submit" className="btn btn-primary" disabled={!title.trim()} aria-label={compact ? 'Add task' : undefined}>
        <PlusIcon size={20} />
        {!compact && 'Add'}
      </button>
    </form>
  );
}
