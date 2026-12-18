import type { FocusSession, PresetId, Settings, Task, Theme, TimerState } from '../domain/types';

export const CURRENT_VERSION = 2;

/** v1 had no theme setting. Kept for reference by the v1 → v2 migration. */
export interface AppDataV1 {
  version: 1;
  settings: Omit<Settings, 'theme'>;
  activePreset: PresetId;
  currentTaskId: string | null;
  tasks: Task[];
  sessions: FocusSession[];
  timer: TimerState;
}

/** v2 adds `settings.theme`. */
export interface AppDataV2 extends Omit<AppDataV1, 'version' | 'settings'> {
  version: 2;
  settings: Settings;
}

/** The current schema. When adding a version, point this at it and add a migration. */
export type AppData = AppDataV2;

export function defaultData(): AppData {
  return {
    version: 2,
    settings: { name: '', defaultPreset: '25/5', onboarded: false, theme: 'system' },
    activePreset: '25/5',
    currentTaskId: null,
    tasks: [],
    sessions: [],
    timer: { status: 'idle' },
  };
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;
const isPreset = (v: unknown): v is PresetId => v === '25/5' || v === '50/10';
const isTheme = (v: unknown): v is Theme => v === 'system' || v === 'light' || v === 'dark';
const isPhase = (v: unknown) => v === 'focus' || v === 'break';
const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

function isTimer(v: unknown): v is TimerState {
  if (!isObj(v)) return false;
  if (v.status === 'idle') return true;
  if (v.status === 'running') return isPhase(v.phase) && isPreset(v.preset) && isNum(v.endsAt);
  if (v.status === 'paused') return isPhase(v.phase) && isPreset(v.preset) && isNum(v.remainingMs);
  return false;
}

const isTask = (v: unknown): v is Task =>
  isObj(v) && typeof v.id === 'string' && typeof v.title === 'string' && typeof v.done === 'boolean' && isNum(v.createdAt);

const isSession = (v: unknown): v is FocusSession =>
  isObj(v) &&
  typeof v.id === 'string' &&
  isNum(v.completedAt) &&
  isNum(v.durationMs) &&
  isPreset(v.preset) &&
  (v.taskId === null || typeof v.taskId === 'string');

export function isValidData(v: unknown): v is AppData {
  if (!isObj(v) || v.version !== CURRENT_VERSION) return false;
  const s = v.settings;
  return (
    isObj(s) &&
    typeof s.name === 'string' &&
    isPreset(s.defaultPreset) &&
    typeof s.onboarded === 'boolean' &&
    isTheme(s.theme) &&
    isPreset(v.activePreset) &&
    (v.currentTaskId === null || typeof v.currentTaskId === 'string') &&
    Array.isArray(v.tasks) &&
    v.tasks.every(isTask) &&
    Array.isArray(v.sessions) &&
    v.sessions.every(isSession) &&
    isTimer(v.timer)
  );
}
