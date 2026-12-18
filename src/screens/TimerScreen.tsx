import { CurrentTaskPicker } from '../components/CurrentTaskPicker';
import { PresetToggle } from '../components/PresetToggle';
import { TimerControls } from '../components/TimerControls';
import { TimerDial } from '../components/TimerDial';
import { TodayStats } from '../components/TodayStats';
import { greeting } from '../domain/format';
import { phaseLength } from '../domain/presets';
import { useApp } from '../state/AppStore';

interface Props {
  now: number;
  remaining: number;
  onOpenTasks: () => void;
}

export function TimerScreen({ now, remaining, onOpenTasks }: Props) {
  const { state, timer, setCurrentTask } = useApp();
  const { data } = state;
  const t = data.timer;
  const name = data.settings.name;
  const phase = t.status === 'idle' ? 'focus' : t.phase;
  const preset = t.status === 'idle' ? data.activePreset : t.preset;
  const currentTask = data.tasks.find((task) => task.id === data.currentTaskId);

  const label = t.status === 'idle' ? 'Ready' : phase === 'focus' ? 'Focus' : 'Break';
  const message =
    t.status === 'idle'
      ? 'Ready when you are.'
      : t.status === 'paused'
        ? 'Paused. Pick up whenever you’re ready.'
        : phase === 'break'
          ? `Rest your eyes, ${name}. Stretch, sip some water.`
          : currentTask
            ? `Focusing on “${currentTask.title}”`
            : 'One thing at a time.';

  return (
    <section className="screen timer-screen">
      <p className="greeting">
        {greeting(now)}, {name}
      </p>

      <PresetToggle
        label="Timer mode"
        value={data.activePreset}
        disabled={t.status === 'running'}
        onChange={(p) => timer({ type: 'SET_PRESET', preset: p })}
      />

      <TimerDial
        remainingMs={remaining}
        totalMs={phaseLength(preset, phase)}
        label={label}
        active={t.status !== 'idle'}
      />

      <p className="timer-message" aria-live="polite">
        {message}
      </p>

      <TimerControls status={t.status} onEvent={timer} />

      <CurrentTaskPicker
        tasks={data.tasks}
        currentTaskId={data.currentTaskId}
        onChange={setCurrentTask}
        onOpenTasks={onOpenTasks}
      />

      <TodayStats sessions={data.sessions} now={now} />
    </section>
  );
}
