import { expect, it } from 'vitest';
import { dayLabel, formatClock, formatDuration } from './format';

it('formats the clock, rounding up to whole seconds', () => {
  expect(formatClock(25 * 60_000)).toBe('25:00');
  expect(formatClock(1)).toBe('00:01');
  expect(formatClock(0)).toBe('00:00');
  expect(formatClock(-5)).toBe('00:00');
  expect(formatClock(18 * 60_000 + 41_200)).toBe('18:42');
});

it('formats durations', () => {
  expect(formatDuration(25 * 60_000)).toBe('25 min');
  expect(formatDuration(120 * 60_000)).toBe('2 h');
  expect(formatDuration(75 * 60_000)).toBe('1 h 15 min');
});

it('labels today and yesterday', () => {
  expect(dayLabel('2026-12-18', '2026-12-18')).toBe('Today');
  expect(dayLabel('2026-12-17', '2026-12-18')).toBe('Yesterday');
});
