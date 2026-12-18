import { phaseLength } from './presets';
import type { Phase, PresetId, TimerState } from './types';

/**
 * How late a phase end may be noticed and still count. Covers background-tab
 * timer throttling (up to ~1 min) but not sleep or a suspended tab.
 */
export const GRACE_MS = 2 * 60_000;

export interface TimerModel {
  timer: TimerState;
  /** The preset toggle on the timer screen; used by the next START. */
  activePreset: PresetId;
}

export type TimerEvent =
  | { type: 'START' }
  | { type: 'PAUSE' }
  | { type: 'RESUME' }
  | { type: 'STOP' }
  | { type: 'TICK' }
  | { type: 'SET_PRESET'; preset: PresetId };

export type TimerEffect =
  | { type: 'phaseEnded'; phase: Phase; preset: PresetId }
  | { type: 'recordSession'; completedAt: number; durationMs: number; preset: PresetId }
  | { type: 'missed' };

export interface TimerResult {
  model: TimerModel;
  effects: TimerEffect[];
}

const otherPhase = (p: Phase): Phase => (p === 'focus' ? 'break' : 'focus');

export function timerReducer(model: TimerModel, event: TimerEvent, now: number): TimerResult {
  const t = model.timer;
  // A user action that arrives after the phase ended (before the scheduled
  // tick fired) first settles that ending, so the session isn't lost.
  if (event.type !== 'TICK' && t.status === 'running' && now >= t.endsAt) {
    const settled = tick(model, now);
    const next = timerReducer(settled.model, event, now);
    return { model: next.model, effects: [...settled.effects, ...next.effects] };
  }

  const unchanged: TimerResult = { model, effects: [] };
  const withTimer = (timer: TimerState, effects: TimerEffect[] = []): TimerResult => ({
    model: { ...model, timer },
    effects,
  });

  switch (event.type) {
    case 'START':
      if (t.status !== 'idle') return unchanged;
      return withTimer({
        status: 'running',
        phase: 'focus',
        preset: model.activePreset,
        endsAt: now + phaseLength(model.activePreset, 'focus'),
      });

    case 'PAUSE':
      if (t.status !== 'running') return unchanged;
      return withTimer({
        status: 'paused',
        phase: t.phase,
        preset: t.preset,
        remainingMs: Math.max(0, t.endsAt - now),
      });

    case 'RESUME':
      if (t.status !== 'paused') return unchanged;
      return withTimer({
        status: 'running',
        phase: t.phase,
        preset: t.preset,
        endsAt: now + t.remainingMs,
      });

    case 'STOP':
      if (t.status === 'idle') return unchanged;
      return withTimer({ status: 'idle' });

    case 'SET_PRESET':
      if (t.status === 'running' || event.preset === model.activePreset) return unchanged;
      if (t.status === 'paused') {
        return {
          model: {
            activePreset: event.preset,
            timer: { ...t, preset: event.preset, remainingMs: phaseLength(event.preset, t.phase) },
          },
          effects: [],
        };
      }
      return { model: { ...model, activePreset: event.preset }, effects: [] };

    case 'TICK':
      return tick(model, now);
  }
}

function tick(model: TimerModel, now: number): TimerResult {
  const t = model.timer;
  if (t.status !== 'running' || now < t.endsAt) return { model, effects: [] };

  const idle = (effects: TimerEffect[]): TimerResult => ({
    model: { ...model, timer: { status: 'idle' } },
    effects,
  });

  if (now - t.endsAt > GRACE_MS) return idle([{ type: 'missed' }]);

  const effects: TimerEffect[] = [{ type: 'phaseEnded', phase: t.phase, preset: t.preset }];
  if (t.phase === 'focus') {
    effects.push({
      type: 'recordSession',
      completedAt: t.endsAt,
      durationMs: phaseLength(t.preset, 'focus'),
      preset: t.preset,
    });
  }

  const next = otherPhase(t.phase);
  // Chain from the previous end, not from `now`, so late ticks don't drift.
  const endsAt = t.endsAt + phaseLength(t.preset, next);
  if (endsAt <= now) return idle(effects);

  return {
    model: { ...model, timer: { status: 'running', phase: next, preset: t.preset, endsAt } },
    effects,
  };
}

/**
 * Restores a saved timer on page load. A running phase whose end passed while
 * the app was closed is discarded rather than recorded.
 */
export function hydrate(model: TimerModel, now: number): { model: TimerModel; missed: boolean } {
  const t = model.timer;
  if (t.status === 'running' && now >= t.endsAt) {
    return { model: { ...model, timer: { status: 'idle' } }, missed: true };
  }
  return { model, missed: false };
}

/** What the clock should show. Idle shows the full focus length of the active preset. */
export function remainingMs(model: TimerModel, now: number): number {
  const t = model.timer;
  if (t.status === 'running') return Math.max(0, t.endsAt - now);
  if (t.status === 'paused') return t.remainingMs;
  return phaseLength(model.activePreset, 'focus');
}
