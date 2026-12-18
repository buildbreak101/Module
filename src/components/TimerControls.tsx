import type { TimerEvent } from '../domain/timer';
import type { TimerState } from '../domain/types';
import { playCue, unlockAudio, type Cue } from '../effects/sound';
import { PauseIcon, PlayIcon, StopIcon } from './icons';

export function TimerControls({ status, onEvent }: { status: TimerState['status']; onEvent: (e: TimerEvent) => void }) {
  const primary =
    status === 'idle'
      ? { label: 'Start', icon: <PlayIcon />, event: { type: 'START' } as const, cue: 'start' as Cue }
      : status === 'running'
        ? { label: 'Pause', icon: <PauseIcon />, event: { type: 'PAUSE' } as const, cue: 'pause' as Cue }
        : { label: 'Resume', icon: <PlayIcon />, event: { type: 'RESUME' } as const, cue: 'start' as Cue };

  // Each click is a user gesture, which also keeps audio unlocked for the phase-end chime.
  const press = (event: TimerEvent, cue: Cue) => {
    unlockAudio();
    playCue(cue);
    onEvent(event);
  };

  return (
    <div className="controls">
      <button type="button" className="btn btn-primary btn-big" onClick={() => press(primary.event, primary.cue)}>
        {primary.icon}
        {primary.label}
      </button>
      <button
        type="button"
        className="btn btn-quiet btn-big"
        disabled={status === 'idle'}
        onClick={() => press({ type: 'STOP' }, 'stop')}
      >
        <StopIcon />
        Stop
      </button>
    </div>
  );
}
