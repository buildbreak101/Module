import type { TimerEvent } from '../domain/timer';
import type { TimerState } from '../domain/types';
import { unlockAudio } from '../effects/sound';

export function TimerControls({ status, onEvent }: { status: TimerState['status']; onEvent: (e: TimerEvent) => void }) {
  const primary =
    status === 'idle'
      ? { label: 'Start', event: { type: 'START' } as const }
      : status === 'running'
        ? { label: 'Pause', event: { type: 'PAUSE' } as const }
        : { label: 'Resume', event: { type: 'RESUME' } as const };

  return (
    <div className="controls">
      <button
        type="button"
        className="btn btn-primary"
        onClick={() => {
          if (primary.event.type !== 'PAUSE') unlockAudio();
          onEvent(primary.event);
        }}
      >
        {primary.label}
      </button>
      <button
        type="button"
        className="btn btn-quiet"
        disabled={status === 'idle'}
        onClick={() => onEvent({ type: 'STOP' })}
      >
        Stop
      </button>
    </div>
  );
}
