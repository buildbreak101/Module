import type { Phase, PresetId } from './types';

const MIN = 60_000;

export const PRESET_IDS: readonly PresetId[] = ['25/5', '50/10'];

const NORMAL: Record<PresetId, Record<Phase, number>> = {
  '25/5': { focus: 25 * MIN, break: 5 * MIN },
  '50/10': { focus: 50 * MIN, break: 10 * MIN },
};

// Dev-only `?fast=1`: short phases for checking notifications and auto-chaining.
const FAST: Record<PresetId, Record<Phase, number>> = {
  '25/5': { focus: 10_000, break: 5_000 },
  '50/10': { focus: 20_000, break: 10_000 },
};

let fast = false;

export function setFastMode(on: boolean): void {
  fast = on;
}

export function phaseLength(preset: PresetId, phase: Phase): number {
  return (fast ? FAST : NORMAL)[preset][phase];
}

/** Nominal minutes, used in copy ("Time for a 5-minute break"). */
export function phaseMinutes(preset: PresetId, phase: Phase): number {
  return NORMAL[preset][phase] / MIN;
}
