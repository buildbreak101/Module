import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import type { Task } from '../domain/types';
import { ChevronIcon } from './icons';

interface Props {
  tasks: Task[];
  counts: Record<string, number>;
  value: string | null;
  onChange: (id: string | null) => void;
  label: string;
}

/**
 * A button that opens a styled listbox (the ARIA "select-only combobox" pattern, simplified):
 * arrow keys, Home/End, Enter or Space to choose, Escape or Tab to close, click outside to close.
 */
export function TaskSelect({ tasks, counts, value, onChange, label }: Props) {
  const options = [{ id: null as string | null, title: 'No task' }, ...tasks.map((t) => ({ id: t.id as string | null, title: t.title }))];
  const selectedIndex = Math.max(0, options.findIndex((o) => o.id === value));
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(selectedIndex);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const id = useId();

  const show = (index = selectedIndex) => {
    setActive(index);
    setOpen(true);
  };
  const close = (refocus = true) => {
    setOpen(false);
    if (refocus) button.current?.focus();
  };
  const choose = (index: number) => {
    onChange(options[index].id);
    close();
  };

  useEffect(() => {
    if (!open) return;
    list.current?.focus();
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open]);

  useEffect(() => {
    if (open) document.getElementById(`${id}-opt-${active}`)?.scrollIntoView({ block: 'nearest' });
  }, [open, active, id]);

  const onListKey = (e: KeyboardEvent) => {
    const last = options.length - 1;
    const moves: Record<string, () => void> = {
      ArrowDown: () => setActive((a) => Math.min(last, a + 1)),
      ArrowUp: () => setActive((a) => Math.max(0, a - 1)),
      Home: () => setActive(0),
      End: () => setActive(last),
      Enter: () => choose(active),
      ' ': () => choose(active),
      Escape: () => close(),
    };
    if (e.key === 'Tab') return setOpen(false);
    const move = moves[e.key];
    if (move) {
      e.preventDefault();
      move();
    }
  };

  const current = options[selectedIndex];

  return (
    <div className="select" ref={root}>
      <button
        ref={button}
        type="button"
        className="select-button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-label={`${label}: ${current.title}`}
        onClick={() => (open ? close() : show())}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            show();
          }
        }}
      >
        <span className={`select-value${current.id === null ? ' is-placeholder' : ''}`}>{current.title}</span>
        <ChevronIcon size={18} />
      </button>
      {open && (
        <ul
          ref={list}
          id={`${id}-list`}
          className="select-list"
          role="listbox"
          tabIndex={-1}
          aria-label={label}
          aria-activedescendant={`${id}-opt-${active}`}
          onKeyDown={onListKey}
        >
          {options.map((o, i) => (
            <li
              key={o.id ?? 'none'}
              id={`${id}-opt-${i}`}
              role="option"
              aria-selected={i === selectedIndex}
              className={`select-option${i === active ? ' is-active' : ''}`}
              onPointerEnter={() => setActive(i)}
              onClick={() => choose(i)}
            >
              <span className="select-option-title">{o.title}</span>
              {o.id !== null && (counts[o.id] ?? 0) > 0 && <span className="select-option-count">{counts[o.id]}</span>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
