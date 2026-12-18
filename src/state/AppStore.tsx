import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { phaseMinutes } from '../domain/presets';
import { hydrate, timerReducer, type TimerEffect, type TimerEvent } from '../domain/timer';
import type { PresetId, Theme } from '../domain/types';
import { notify } from '../effects/notify';
import { playChime } from '../effects/sound';
import type { AppData } from '../storage/schema';
import { load, save, type StorageLike } from '../storage/storage';

interface OutboxItem {
  seq: number;
  effect: TimerEffect;
}

export interface AppState {
  data: AppData;
  banner: string | null;
  /** Side effects (sound, notifications) waiting to run outside the reducer. */
  outbox: OutboxItem[];
  seq: number;
}

type Action =
  | { type: 'timer'; event: TimerEvent; now: number; id: string }
  | { type: 'completeOnboarding'; name: string; preset: PresetId; firstTask: string | null; now: number; id: string }
  | { type: 'addTask'; title: string; now: number; id: string }
  | { type: 'editTask'; id: string; title: string }
  | { type: 'toggleTask'; id: string; now: number }
  | { type: 'deleteTask'; id: string }
  | { type: 'setCurrentTask'; id: string | null }
  | { type: 'updateSettings'; name?: string; defaultPreset?: PresetId; theme?: Theme }
  | { type: 'dismissBanner' }
  | { type: 'ackOutbox'; upTo: number };

export function newId(): string {
  // randomUUID needs a secure context; plain http on a LAN phone doesn't have one.
  return crypto.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

const missedText = (name: string) =>
  `Welcome back${name ? `, ${name}` : ''}. That session ended while you were away, so it wasn't counted.`;

function applyTimer(state: AppState, event: TimerEvent, now: number, id: string): AppState {
  const { data } = state;
  const before = { timer: data.timer, activePreset: data.activePreset };
  const { model, effects } = timerReducer(before, event, now);
  if (model === before && effects.length === 0) return state;

  let next: AppData = { ...data, timer: model.timer, activePreset: model.activePreset };
  let banner = state.banner;
  for (const e of effects) {
    if (e.type === 'recordSession') {
      next = {
        ...next,
        sessions: [
          ...next.sessions,
          { id, completedAt: e.completedAt, durationMs: e.durationMs, preset: e.preset, taskId: data.currentTaskId },
        ],
      };
    } else if (e.type === 'missed') {
      banner = missedText(data.settings.name);
    }
  }
  // Starting a new phase clears any old banner.
  if (event.type === 'START' || event.type === 'RESUME') banner = null;

  const outbox = [...state.outbox];
  let seq = state.seq;
  for (const effect of effects) if (effect.type === 'phaseEnded') outbox.push({ seq: ++seq, effect });

  return { data: next, banner, outbox, seq };
}

function reducer(state: AppState, action: Action): AppState {
  const { data } = state;
  const setData = (d: Partial<AppData>): AppState => ({ ...state, data: { ...data, ...d } });

  switch (action.type) {
    case 'timer':
      return applyTimer(state, action.event, action.now, action.id);

    case 'completeOnboarding': {
      const title = action.firstTask?.trim();
      const tasks = title ? [{ id: action.id, title, done: false, createdAt: action.now }] : [];
      return setData({
        settings: { ...data.settings, name: action.name.trim(), defaultPreset: action.preset, onboarded: true },
        activePreset: action.preset,
        tasks,
        currentTaskId: tasks[0]?.id ?? null,
      });
    }

    case 'addTask': {
      const title = action.title.trim();
      if (!title) return state;
      return setData({ tasks: [...data.tasks, { id: action.id, title, done: false, createdAt: action.now }] });
    }

    case 'editTask': {
      const title = action.title.trim();
      if (!title) return state;
      return setData({ tasks: data.tasks.map((t) => (t.id === action.id ? { ...t, title } : t)) });
    }

    case 'toggleTask': {
      const task = data.tasks.find((t) => t.id === action.id);
      if (!task) return state;
      const done = !task.done;
      return setData({
        tasks: data.tasks.map((t) =>
          t.id === action.id ? { ...t, done, completedAt: done ? action.now : undefined } : t,
        ),
        currentTaskId: done && data.currentTaskId === action.id ? null : data.currentTaskId,
      });
    }

    case 'deleteTask':
      return setData({
        tasks: data.tasks.filter((t) => t.id !== action.id),
        currentTaskId: data.currentTaskId === action.id ? null : data.currentTaskId,
      });

    case 'setCurrentTask':
      return setData({ currentTaskId: action.id });

    case 'updateSettings': {
      const name = action.name?.trim() || data.settings.name;
      const defaultPreset = action.defaultPreset ?? data.settings.defaultPreset;
      const theme = action.theme ?? data.settings.theme;
      return setData({
        settings: { ...data.settings, name, defaultPreset, theme },
        // An idle timer follows the new default straight away.
        activePreset: action.defaultPreset && data.timer.status === 'idle' ? action.defaultPreset : data.activePreset,
      });
    }

    case 'dismissBanner':
      return { ...state, banner: null };

    case 'ackOutbox':
      return { ...state, outbox: state.outbox.filter((o) => o.seq > action.upTo) };
  }
}

/** Reads saved data once, before React renders, and restores the timer. */
export function loadInitialState(store: StorageLike, now = Date.now()): AppState {
  const { data, recovered } = load(store, { now });
  const { model, missed } = hydrate({ timer: data.timer, activePreset: data.activePreset }, now);
  // An idle app opens on the default mode.
  const activePreset = model.timer.status === 'idle' ? data.settings.defaultPreset : model.activePreset;
  const banner = recovered
    ? "Your saved data couldn't be read, so the app started fresh. A backup copy was kept in this browser."
    : missed
      ? missedText(data.settings.name)
      : null;
  return { data: { ...data, timer: model.timer, activePreset }, banner, outbox: [], seq: 0 };
}

interface AppContextValue {
  state: AppState;
  /** Goes up by one each time a focus session finishes while the app is open. Not persisted. */
  celebration: number;
  timer: (event: TimerEvent) => void;
  completeOnboarding: (name: string, preset: PresetId, firstTask: string | null) => void;
  addTask: (title: string) => void;
  editTask: (id: string, title: string) => void;
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;
  setCurrentTask: (id: string | null) => void;
  updateSettings: (patch: { name?: string; defaultPreset?: PresetId; theme?: Theme }) => void;
  dismissBanner: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppStoreProvider({ initial, store, children }: { initial: AppState; store: StorageLike; children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initial);
  const [celebration, setCelebration] = useState(0);

  // Persist every data change.
  useEffect(() => {
    save(store, state.data);
  }, [store, state.data]);

  // Run sound and notifications for phase ends, once each.
  const handled = useRef(0);
  const nameRef = useRef(state.data.settings.name);
  nameRef.current = state.data.settings.name;
  useEffect(() => {
    const pending = state.outbox.filter((o) => o.seq > handled.current);
    if (pending.length === 0) return;
    handled.current = pending[pending.length - 1].seq;
    for (const { effect } of pending) {
      if (effect.type !== 'phaseEnded') continue;
      announcePhaseEnd(effect.phase, effect.preset, nameRef.current);
      if (effect.phase === 'focus') setCelebration((c) => c + 1);
    }
    dispatch({ type: 'ackOutbox', upTo: handled.current });
  }, [state.outbox]);

  const timer = useCallback((event: TimerEvent) => dispatch({ type: 'timer', event, now: Date.now(), id: newId() }), []);

  const value = useMemo<AppContextValue>(
    () => ({
      state,
      celebration,
      timer,
      completeOnboarding: (name, preset, firstTask) =>
        dispatch({ type: 'completeOnboarding', name, preset, firstTask, now: Date.now(), id: newId() }),
      addTask: (title) => dispatch({ type: 'addTask', title, now: Date.now(), id: newId() }),
      editTask: (id, title) => dispatch({ type: 'editTask', id, title }),
      toggleTask: (id) => dispatch({ type: 'toggleTask', id, now: Date.now() }),
      deleteTask: (id) => dispatch({ type: 'deleteTask', id }),
      setCurrentTask: (id) => dispatch({ type: 'setCurrentTask', id }),
      updateSettings: (patch) => dispatch({ type: 'updateSettings', ...patch }),
      dismissBanner: () => dispatch({ type: 'dismissBanner' }),
    }),
    [state, celebration, timer],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

function announcePhaseEnd(phase: 'focus' | 'break', preset: PresetId, name: string) {
  playChime();
  const who = name || 'friend';
  if (phase === 'focus') {
    notify(`Nice work, ${who}! Time for a break.`, `Your ${phaseMinutes(preset, 'break')}-minute break has started.`);
  } else {
    notify(`Break's over, ${who}.`, `Ready to focus? Your ${phaseMinutes(preset, 'focus')}-minute session has started.`);
  }
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppStoreProvider');
  return ctx;
}
