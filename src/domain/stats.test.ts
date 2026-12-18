import { describe, expect, it } from 'vitest';
import { addDays, dayKey } from './dates';
import { dailyHistory, pomodorosByTask, streak, todayCount } from './stats';
import type { FocusSession } from './types';

const MIN = 60_000;
/** Local time. Month is 1-based. */
const at = (y: number, m: number, d: number, h = 12, min = 0) =>
  new Date(y, m - 1, d, h, min).getTime();

let n = 0;
const session = (completedAt: number, taskId: string | null = null): FocusSession => ({
  id: `s${n++}`,
  completedAt,
  durationMs: 25 * MIN,
  preset: '25/5',
  taskId,
});

it('runs in a zone with daylight saving', () => {
  expect(Intl.DateTimeFormat().resolvedOptions().timeZone).toBe('America/New_York');
});

describe('dayKey / addDays', () => {
  it('uses local days around midnight', () => {
    expect(dayKey(at(2026, 12, 17, 23, 59))).toBe('2026-12-17');
    expect(dayKey(at(2026, 12, 18, 0, 1))).toBe('2026-12-18');
  });

  it('crosses month, year and leap-day boundaries', () => {
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
    expect(addDays('2028-03-01', -1)).toBe('2028-02-29');
    expect(addDays('2026-01-01', -1)).toBe('2025-12-31');
    expect(addDays('2025-12-31', 1)).toBe('2026-01-01');
  });

  it('crosses DST changes', () => {
    // US DST 2026: starts Sun 8 Mar, ends Sun 1 Nov.
    expect(addDays('2026-03-09', -1)).toBe('2026-03-08');
    expect(addDays('2026-03-08', -1)).toBe('2026-03-07');
    expect(addDays('2026-11-02', -1)).toBe('2026-11-01');
    expect(addDays('2026-11-01', -1)).toBe('2026-10-31');
    // 23:30 on the 25-hour fall-back day is still that day.
    expect(dayKey(at(2026, 11, 1, 23, 30))).toBe('2026-11-01');
  });
});

describe('todayCount', () => {
  it('counts only sessions completed today', () => {
    const sessions = [
      session(at(2026, 12, 17, 23, 59)),
      session(at(2026, 12, 18, 0, 1)),
      session(at(2026, 12, 18, 9)),
    ];
    expect(todayCount(sessions, at(2026, 12, 18, 10))).toBe(2);
    expect(todayCount(sessions, at(2026, 12, 19, 10))).toBe(0);
  });
});

describe('streak', () => {
  const now = at(2026, 12, 18, 15);

  it('is 0 with no sessions', () => {
    expect(streak([], now)).toBe(0);
  });

  it('is 1 with a session only today', () => {
    expect(streak([session(at(2026, 12, 18, 9))], now)).toBe(1);
  });

  it("keeps yesterday's streak while today has no session yet", () => {
    expect(streak([session(at(2026, 12, 17))], now)).toBe(1);
    expect(
      streak([session(at(2026, 12, 15)), session(at(2026, 12, 16)), session(at(2026, 12, 17))], now),
    ).toBe(3);
  });

  it('is 0 when the last session was the day before yesterday', () => {
    expect(streak([session(at(2026, 12, 16))], now)).toBe(0);
  });

  it('includes today once a session is done', () => {
    const sessions = [session(at(2026, 12, 16)), session(at(2026, 12, 17)), session(at(2026, 12, 18))];
    expect(streak(sessions, now)).toBe(3);
  });

  it('breaks on a missed day', () => {
    const sessions = [session(at(2026, 12, 14)), session(at(2026, 12, 15)), session(at(2026, 12, 17))];
    expect(streak(sessions, now)).toBe(1);
  });

  it('counts a day with several sessions once', () => {
    const sessions = [
      session(at(2026, 12, 17, 9)),
      session(at(2026, 12, 17, 11)),
      session(at(2026, 12, 17, 16)),
      session(at(2026, 12, 18, 9)),
    ];
    expect(streak(sessions, now)).toBe(2);
  });

  it('splits 23:59 and 00:01 into separate days', () => {
    const sessions = [session(at(2026, 12, 17, 23, 59)), session(at(2026, 12, 18, 0, 1))];
    expect(streak(sessions, at(2026, 12, 18, 8))).toBe(2);
  });

  it('rolls over at midnight without a session', () => {
    const sessions = [session(at(2026, 12, 17, 10))];
    expect(streak(sessions, at(2026, 12, 17, 23, 59))).toBe(1);
    expect(streak(sessions, at(2026, 12, 18, 0, 1))).toBe(1);
    expect(streak(sessions, at(2026, 12, 19, 0, 1))).toBe(0);
  });

  it('spans the spring-forward day', () => {
    const sessions = [session(at(2026, 3, 7, 0, 30)), session(at(2026, 3, 8, 0, 30)), session(at(2026, 3, 9, 0, 30))];
    expect(streak(sessions, at(2026, 3, 9, 12))).toBe(3);
  });

  it('spans the fall-back day', () => {
    const sessions = [session(at(2026, 10, 31, 23, 30)), session(at(2026, 11, 1, 23, 30)), session(at(2026, 11, 2, 0, 30))];
    expect(streak(sessions, at(2026, 11, 2, 12))).toBe(3);
  });

  it('spans a year boundary', () => {
    const sessions = [session(at(2025, 12, 31)), session(at(2026, 1, 1))];
    expect(streak(sessions, at(2026, 1, 1, 18))).toBe(2);
    expect(streak(sessions, at(2026, 1, 2, 8))).toBe(2);
  });
});

describe('dailyHistory', () => {
  it('returns 14 days newest first, including empty days', () => {
    const sessions = [
      session(at(2026, 12, 18, 9)),
      session(at(2026, 12, 18, 10)),
      session(at(2026, 12, 16, 9)),
      session(at(2026, 11, 1, 9)), // outside the window
    ];
    const history = dailyHistory(sessions, at(2026, 12, 18, 12));
    expect(history).toHaveLength(14);
    expect(history[0]).toEqual({ day: '2026-12-18', count: 2, totalMs: 50 * MIN });
    expect(history[1]).toEqual({ day: '2026-12-17', count: 0, totalMs: 0 });
    expect(history[2]).toEqual({ day: '2026-12-16', count: 1, totalMs: 25 * MIN });
    expect(history[13].day).toBe('2026-12-05');
  });
});

describe('pomodorosByTask', () => {
  it('counts sessions per task and ignores unlinked ones', () => {
    const sessions = [session(1, 'a'), session(2, 'a'), session(3, 'b'), session(4, null)];
    expect(pomodorosByTask(sessions)).toEqual({ a: 2, b: 1 });
  });
});
