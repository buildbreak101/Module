import { Celebration, useRecent } from '../components/Celebration';
import { CurrentTaskPicker } from '../components/CurrentTaskPicker';
import type { MooMood } from '../components/Moo';
import { PresetToggle } from '../components/PresetToggle';
import { TimerControls } from '../components/TimerControls';
import { TimerDial } from '../components/TimerDial';
import { TodayPanel } from '../components/TodayPanel';
import { TodayStats } from '../components/TodayStats';
import { greeting } from '../domain/format';
import { phaseLength } from '../domain/presets';
import { pomodorosByTask } from '../domain/stats';
import { useApp } from '../state/AppStore';

interface Props {
  now: number;
  remaining: number;
  onOpenTasks: () => void;
}

const CHEER_MS = 2500;

export function TimerScreen({ now, remaining, onOpenTasks }: Props) {
  const { state, celebration, timer, setCurrentTask, toggleTask, addTask } = useApp();
  const { data } = state;
  const t = data.timer;
  const name = data.settings.name;
  const phase = t.status === 'idle' ? 'focus' : t.phase;
  const preset = t.status === 'idle' ? data.activePreset : t.preset;
  const currentTask = data.tasks.find((task) => task.id === data.currentTaskId);
  const counts = pomodorosByTask(data.sessions);
  const cheering = useRecent(celebration, CHEER_MS);

  const mood: MooMood = cheering
    ? 'cheer'
    : t.status === 'idle'
      ? 'sleep'
      : t.status === 'paused'
        ? 'paused'
        : phase === 'focus'
          ? 'focus'
          : 'break';

  const label = t.status === 'idle' ? 'Ready' : t.status === 'paused' ? 'Paused' : phase === 'focus' ? 'Focus' : 'Break';
  const message = cheering
    ? `Moo-velous, ${name}! That’s one more in the bag.`
    : t.status === 'idle'
      ? 'Moo’s napping. Ready when you are.'
      : t.status === 'paused'
        ? 'Paused. Pick up whenever you’re ready.'
        : phase === 'break'
          ? `Rest your eyes, ${name}. Stretch, sip some water.`
          : currentTask
            ? `Focusing on “${currentTask.title}”`
            : 'One thing at a time.';

  return (
    <section className="screen timer-layout">
      <div className="timer-screen">
        <p className="greeting">
          {greeting(now)}, <strong>{name}</strong>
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
          mood={mood}
          bounceKey={cheering ? celebration : 0}
        >
          <Celebration burstKey={cheering ? celebration : 0} />
        </TimerDial>

        <p className="timer-message" aria-live="polite">
          {message}
        </p>

        <TimerControls status={t.status} onEvent={timer} />

        <div className="timer-extras">
          <CurrentTaskPicker
            tasks={data.tasks}
            counts={counts}
            currentTaskId={data.currentTaskId}
            onChange={setCurrentTask}
            onOpenTasks={onOpenTasks}
          />
          <TodayStats sessions={data.sessions} now={now} />
        </div>
      </div>

      <TodayPanel
        now={now}
        sessions={data.sessions}
        tasks={data.tasks}
        counts={counts}
        currentTaskId={data.currentTaskId}
        onSetCurrent={setCurrentTask}
        onToggle={toggleTask}
        onAdd={addTask}
      />
    </section>
  );
}
