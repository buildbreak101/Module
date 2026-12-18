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
    t.status === 'idle' ? 'Pomodoro' : `${t.status === 'paused' ? '⏸ ' : ''}${formatClock(remaining)} · ${phaseName}`,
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

  if (!data.settings.onboarded) return <Onboarding />;

  return (
    <div className="app">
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
