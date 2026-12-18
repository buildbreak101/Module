import type { ReactNode } from 'react';
import { HistoryIcon, SettingsIcon, TasksIcon, TimerIcon } from './icons';
import { Logo } from './Logo';

export type View = 'timer' | 'tasks' | 'history' | 'settings';

const ITEMS: { view: View; label: string; icon: ReactNode }[] = [
  { view: 'timer', label: 'Timer', icon: <TimerIcon /> },
  { view: 'tasks', label: 'Tasks', icon: <TasksIcon /> },
  { view: 'history', label: 'History', icon: <HistoryIcon /> },
  { view: 'settings', label: 'Settings', icon: <SettingsIcon /> },
];

/** Header with the logo on wide screens; a bottom tab bar on phones. */
export function NavBar({ view, onChange }: { view: View; onChange: (v: View) => void }) {
  return (
    <header className="topbar">
      <button type="button" className="topbar-logo" onClick={() => onChange('timer')} aria-label="PoMoo, go to timer">
        <Logo />
      </button>
      <nav className="nav" aria-label="Main">
        {ITEMS.map((item) => (
          <button
            key={item.view}
            type="button"
            className="nav-item"
            aria-current={item.view === view ? 'page' : undefined}
            onClick={() => onChange(item.view)}
          >
            <span className="nav-icon">{item.icon}</span>
            <span className="nav-label">{item.label}</span>
          </button>
        ))}
      </nav>
    </header>
  );
}
