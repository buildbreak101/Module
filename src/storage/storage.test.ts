import { describe, expect, it, vi } from 'vitest';
import { migrate } from './migrations';
import { defaultData, type AppData } from './schema';
import { STORAGE_KEY, load, save, type StorageLike } from './storage';

function fakeStore(initial: Record<string, string> = {}) {
  const map = new Map(Object.entries(initial));
  const store: StorageLike = {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => void map.set(k, v),
  };
  return { store, map };
}

const sample = (): AppData => ({
  ...defaultData(),
  settings: { name: 'Sam', defaultPreset: '50/10', onboarded: true, theme: 'dark' },
  activePreset: '50/10',
  currentTaskId: 't1',
  tasks: [{ id: 't1', title: 'Write report', done: false, createdAt: 1 }],
  sessions: [{ id: 's1', completedAt: 2, durationMs: 1500000, preset: '25/5', taskId: 't1' }],
  timer: { status: 'running', phase: 'focus', preset: '50/10', endsAt: 3 },
});

describe('load', () => {
  vi.spyOn(console, 'warn').mockImplementation(() => {});

  it('returns defaults on a fresh browser', () => {
    expect(load(fakeStore().store)).toEqual({ data: defaultData(), recovered: false });
  });

  it('round-trips saved data', () => {
    const { store } = fakeStore();
    expect(save(store, sample())).toBe(true);
    expect(load(store)).toEqual({ data: sample(), recovered: false });
  });

  it.each([
    ['corrupt JSON', '{not json'],
    ['wrong shape', JSON.stringify({ version: 1, settings: null })],
    ['no version', JSON.stringify({ settings: {} })],
    ['a future version', JSON.stringify({ ...sample(), version: 99 })],
  ])('backs up and resets on %s', (_label, raw) => {
    const { store, map } = fakeStore({ [STORAGE_KEY]: raw });
    expect(load(store, { now: 42 })).toEqual({ data: defaultData(), recovered: true });
    expect(map.get(`${STORAGE_KEY}.backup-42`)).toBe(raw);
  });

  it('upgrades a v1 document to v2, keeping everything and adding the system theme', () => {
    const { version: _v, settings, ...rest } = sample();
    const { theme: _t, ...v1Settings } = settings;
    const v1 = { version: 1, settings: v1Settings, ...rest };
    const { store } = fakeStore({ [STORAGE_KEY]: JSON.stringify(v1) });
    expect(load(store)).toEqual({
      data: { ...sample(), settings: { ...sample().settings, theme: 'system' } },
      recovered: false,
    });
  });
});

describe('migrate', () => {
  it('applies each step in order', () => {
    const table = {
      0: (d: { version: number; a: number }) => ({ ...d, version: 1, b: d.a + 1 }),
      1: (d: { version: number; b: number }) => ({ ...d, version: 2, c: d.b * 10 }),
    };
    expect(migrate({ version: 0, a: 1 }, 2, table)).toEqual({ version: 2, a: 1, b: 2, c: 20 });
  });

  it('fails on a missing step or a step that forgets the version', () => {
    expect(() => migrate({ version: 0 }, 2, { 0: (d) => ({ ...d, version: 1 }) })).toThrow('No migration from v1');
    expect(() => migrate({ version: 0 }, 1, { 0: (d) => d })).toThrow('did not bump');
  });
});
