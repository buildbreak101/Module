import { describe, expect, it } from 'vitest';
import { GRACE_MS, hydrate, remainingMs, timerReducer, type TimerModel } from './timer';

const MIN = 60_000;
const NOW = 1_800_000_000_000;

const idle = (activePreset: TimerModel['activePreset'] = '25/5'): TimerModel => ({
  timer: { status: 'idle' },
  activePreset,
});

const runningFocus = (endsAt = NOW + 25 * MIN): TimerModel => ({
  timer: { status: 'running', phase: 'focus', preset: '25/5', endsAt },
  activePreset: '25/5',
});

const runningBreak = (endsAt: number): TimerModel => ({
  timer: { status: 'running', phase: 'break', preset: '25/5', endsAt },
  activePreset: '25/5',
});

const paused = (remainingMs: number, phase: 'focus' | 'break' = 'focus'): TimerModel => ({
  timer: { status: 'paused', phase, preset: '25/5', remainingMs },
  activePreset: '25/5',
});

describe('START', () => {
  it('starts a focus phase from idle with the active preset', () => {
    expect(timerReducer(idle(), { type: 'START' }, NOW)).toEqual({
      model: { ...idle(), timer: { status: 'running', phase: 'focus', preset: '25/5', endsAt: NOW + 25 * MIN } },
      effects: [],
    });
    const long = timerReducer(idle('50/10'), { type: 'START' }, NOW).model.timer;
    expect(long).toMatchObject({ preset: '50/10', endsAt: NOW + 50 * MIN });
  });

  it('does nothing when not idle', () => {
    const m = runningFocus();
    expect(timerReducer(m, { type: 'START' }, NOW).model).toBe(m);
  });
});

describe('PAUSE / RESUME', () => {
  it('keeps the remaining time across a pause', () => {
    const p = timerReducer(runningFocus(), { type: 'PAUSE' }, NOW + 10 * MIN).model;
    expect(p.timer).toEqual({ status: 'paused', phase: 'focus', preset: '25/5', remainingMs: 15 * MIN });

    const r = timerReducer(p, { type: 'RESUME' }, NOW + 60 * MIN).model;
    expect(r.timer).toEqual({ status: 'running', phase: 'focus', preset: '25/5', endsAt: NOW + 75 * MIN });
  });

  it('ignores PAUSE when idle and RESUME when running', () => {
    const i = idle();
    expect(timerReducer(i, { type: 'PAUSE' }, NOW).model).toBe(i);
    const r = runningFocus();
    expect(timerReducer(r, { type: 'RESUME' }, NOW).model).toBe(r);
  });
});

describe('STOP', () => {
  it('returns to idle from running and paused without recording', () => {
    for (const m of [runningFocus(), paused(MIN)]) {
      const r = timerReducer(m, { type: 'STOP' }, NOW);
      expect(r.model.timer).toEqual({ status: 'idle' });
      expect(r.effects).toEqual([]);
    }
  });

  it('does nothing when idle', () => {
    const i = idle();
    expect(timerReducer(i, { type: 'STOP' }, NOW).model).toBe(i);
  });
});

describe('SET_PRESET', () => {
  it('changes the active preset when idle', () => {
    expect(timerReducer(idle(), { type: 'SET_PRESET', preset: '50/10' }, NOW).model).toEqual(idle('50/10'));
  });

  it('is refused while running', () => {
    const m = runningFocus();
    expect(timerReducer(m, { type: 'SET_PRESET', preset: '50/10' }, NOW).model).toBe(m);
  });

  it('resets a paused phase to the new length', () => {
    const r = timerReducer(paused(3 * MIN, 'break'), { type: 'SET_PRESET', preset: '50/10' }, NOW).model;
    expect(r).toEqual({
      activePreset: '50/10',
      timer: { status: 'paused', phase: 'break', preset: '50/10', remainingMs: 10 * MIN },
    });
  });
});

describe('TICK', () => {
  it('does nothing before the phase ends', () => {
    const m = runningFocus();
    expect(timerReducer(m, { type: 'TICK' }, NOW + MIN).model).toBe(m);
  });

  it('chains focus into break from the previous end and records the session', () => {
    const end = NOW + 25 * MIN;
    const r = timerReducer(runningFocus(end), { type: 'TICK' }, end + 30_000);
    expect(r.model.timer).toEqual({ status: 'running', phase: 'break', preset: '25/5', endsAt: end + 5 * MIN });
    expect(r.effects).toEqual([
      { type: 'phaseEnded', phase: 'focus', preset: '25/5' },
      { type: 'recordSession', completedAt: end, durationMs: 25 * MIN, preset: '25/5' },
    ]);
  });

  it('chains break into focus without recording', () => {
    const end = NOW + 5 * MIN;
    const r = timerReducer(runningBreak(end), { type: 'TICK' }, end);
    expect(r.model.timer).toEqual({ status: 'running', phase: 'focus', preset: '25/5', endsAt: end + 25 * MIN });
    expect(r.effects).toEqual([{ type: 'phaseEnded', phase: 'break', preset: '25/5' }]);
  });

  it('counts an end noticed exactly at the grace limit', () => {
    const end = NOW;
    const r = timerReducer(runningFocus(end), { type: 'TICK' }, end + GRACE_MS);
    expect(r.effects.map((e) => e.type)).toEqual(['phaseEnded', 'recordSession']);
  });

  it('discards an end noticed beyond the grace period', () => {
    const end = NOW;
    const r = timerReducer(runningFocus(end), { type: 'TICK' }, end + GRACE_MS + 1);
    expect(r.model.timer).toEqual({ status: 'idle' });
    expect(r.effects).toEqual([{ type: 'missed' }]);
  });

  it('settles a passed end before a user action', () => {
    const end = NOW;
    const r = timerReducer(runningFocus(end), { type: 'PAUSE' }, end + 10_000);
    expect(r.effects.map((e) => e.type)).toEqual(['phaseEnded', 'recordSession']);
    expect(r.model.timer).toEqual({ status: 'paused', phase: 'break', preset: '25/5', remainingMs: 5 * MIN - 10_000 });
  });
});

describe('hydrate', () => {
  it('keeps a running phase whose end is in the future', () => {
    const m = runningFocus(NOW + MIN);
    expect(hydrate(m, NOW)).toEqual({ model: m, missed: false });
  });

  it('discards a running phase whose end passed while closed', () => {
    expect(hydrate(runningFocus(NOW - 1), NOW)).toEqual({ model: idle(), missed: true });
  });

  it('keeps paused and idle states', () => {
    const p = paused(MIN);
    expect(hydrate(p, NOW)).toEqual({ model: p, missed: false });
    expect(hydrate(idle(), NOW).missed).toBe(false);
  });
});

describe('remainingMs', () => {
  it('reports each state', () => {
    expect(remainingMs(idle('50/10'), NOW)).toBe(50 * MIN);
    expect(remainingMs(runningFocus(NOW + 90_000), NOW)).toBe(90_000);
    expect(remainingMs(runningFocus(NOW - 5), NOW)).toBe(0);
    expect(remainingMs(paused(42_000), NOW)).toBe(42_000);
  });
});
