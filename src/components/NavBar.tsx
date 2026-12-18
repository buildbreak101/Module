export type View = 'timer' | 'tasks' | 'history' | 'settings';

const ITEMS: { view: View; label: string }[] = [
  { view: 'timer', label: 'Timer' },
  { view: 'tasks', label: 'Tasks' },
  { view: 'history', label: 'History' },
  { view: 'settings', label: 'Settings' },
];

export function NavBar({ view, onChange }: { view: View; onChange: (v: View) => void }) {
  return (
    <nav className="nav" aria-label="Main">
      {ITEMS.map((item) => (
        <button
          key={item.view}
          type="button"
          className="nav-item"
          aria-current={item.view === view ? 'page' : undefined}
          onClick={() => onChange(item.view)}
        >
          {item.label}
        </button>
      ))}
    </nav>
  );
}
