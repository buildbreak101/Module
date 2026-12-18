export type PresetId = '25/5' | '50/10';
export type Phase = 'focus' | 'break';
export type Theme = 'system' | 'light' | 'dark';

export interface Settings {
  name: string;
  defaultPreset: PresetId;
  onboarded: boolean;
  theme: Theme;
}

export interface Task {
  id: string;
  title: string;
  done: boolean;
  createdAt: number;
  completedAt?: number;
}

export interface FocusSession {
  id: string;
  /** Epoch ms when the focus phase ended. The session belongs to this local day. */
  completedAt: number;
  /** Planned focus length; paused time is not included. */
  durationMs: number;
  preset: PresetId;
  /** The current task at the moment the session completed. */
  taskId: string | null;
}

export type TimerState =
  | { status: 'idle' }
  | { status: 'running'; phase: Phase; preset: PresetId; endsAt: number }
  | { status: 'paused'; phase: Phase; preset: PresetId; remainingMs: number };
