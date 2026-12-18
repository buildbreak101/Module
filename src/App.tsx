import { useCallback, useEffect, useState } from 'react';
import { Banner } from './components/Banner';
import { NavBar, type View } from './components/NavBar';
import { formatClock } from './domain/format';
import { remainingMs } from './domain/timer';
import { applyTheme, followSystemTheme } from './effects/theme';
import { Onboarding } from './screens/Onboarding/Onboarding';
import { HistoryScreen } from './screens/HistoryScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { TasksScreen } from './screens/TasksScreen';
import { TimerScreen } from './screens/TimerScreen';
import { useApp } from './state/AppStore';
import { useDocumentTitle, useNow, useTimerEngine } from './state/hooks';

/** Faint cow-spot blobs behind everything, tinted by the phase. */
function Meadow() {
  return (
    <svg className="meadow" viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <path d="M80 120c60-70 190-40 200 40s-80 120-150 100S20 190 80 120Z" />
      <path d="M820 80c70-20 150 40 120 110s-120 70-160 30-30-120 40-140Z" />
      <path d="M880 620c50 40 40 140-30 160s-140-30-130-90 110-110 160-70Z" />
      <path d="M120 760c50-50 160-30 170 40s-70 110-130 100-90-90-40-140Z" />
      <circle cx="560" cy="930" r="40" />
      <circle cx="430" cy="70" r="26" />
    </svg>
  );
}

export function App() {
  const { state, timer, dismissBanner } = useApp();
  const { data, banner } = state;
  const t = data.timer;
  const [view, setView] = useState<View>('timer');

  // Fast refresh while running (smooth display); slow otherwise (day rollover).
  const now = useNow(t.status === 'running' ? 250 : 30_000);
  const tick = useCallback(() => timer({ type: 'TICK' }), [timer]);
  useTimerEngine(t, tick);

  const remaining = remainingMs({ timer: t, activePreset: data.activePreset }, now);
  const phaseName = t.status === 'idle' ? null : t.phase === 'focus' ? 'Focus' : 'Break';
  useDocumentTitle(
    t.status === 'idle' ? 'PoMoo' : `${t.status === 'paused' ? '⏸ ' : ''}${formatClock(remaining)} · ${phaseName}`,
  );

  const phase = t.status === 'idle' ? 'idle' : t.phase;
  useEffect(() => {
    document.documentElement.dataset.phase = phase;
  }, [phase]);

  const theme = data.settings.theme;
  useEffect(() => {
    applyTheme(theme);
    return followSystemTheme(theme);
  }, [theme]);

  if (!data.settings.onboarded) {
    return (
      <>
        <Meadow />
        <Onboarding />
      </>
    );
  }

  return (
    <div className="app">
      <Meadow />
      <NavBar view={view} onChange={setView} />
      <main className="main">
        {banner && <Banner text={banner} onDismiss={dismissBanner} />}
        {view === 'timer' && <TimerScreen now={now} remaining={remaining} onOpenTasks={() => setView('tasks')} />}
        {view === 'tasks' && <TasksScreen />}
        {view === 'history' && <HistoryScreen now={now} />}
        {view === 'settings' && <SettingsScreen />}
      </main>
    </div>
  );
}
