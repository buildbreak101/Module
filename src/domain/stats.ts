import { addDays, dayKey } from './dates';
import type { FocusSession } from './types';

export function todayCount(sessions: readonly FocusSession[], now: number): number {
  const today = dayKey(now);
  return sessions.filter((s) => dayKey(s.completedAt) === today).length;
}

/**
 * Consecutive local days with at least one completed focus session.
 * If today has none yet, the streak ending yesterday still counts.
 */
export function streak(sessions: readonly FocusSession[], now: number): number {
  const days = new Set(sessions.map((s) => dayKey(s.completedAt)));
  const today = dayKey(now);
  let day = days.has(today) ? today : addDays(today, -1);
  let count = 0;
  while (days.has(day)) {
    count++;
    day = addDays(day, -1);
  }
  return count;
}

export interface DaySummary {
  day: string;
  count: number;
  totalMs: number;
}

/** The last `days` days including today, newest first. Empty days are included. */
export function dailyHistory(
  sessions: readonly FocusSession[],
  now: number,
  days = 14,
): DaySummary[] {
  const byDay = new Map<string, DaySummary>();
  let day = dayKey(now);
  const result: DaySummary[] = [];
  for (let i = 0; i < days; i++) {
    const summary = { day, count: 0, totalMs: 0 };
    byDay.set(day, summary);
    result.push(summary);
    day = addDays(day, -1);
  }
  for (const s of sessions) {
    const summary = byDay.get(dayKey(s.completedAt));
    if (summary) {
      summary.count++;
      summary.totalMs += s.durationMs;
    }
  }
  return result;
}

export function pomodorosByTask(sessions: readonly FocusSession[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const s of sessions) {
    if (s.taskId) counts[s.taskId] = (counts[s.taskId] ?? 0) + 1;
  }
  return counts;
}
