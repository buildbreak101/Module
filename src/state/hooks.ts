import { useEffect, useState } from 'react';
import type { TimerState } from '../domain/types';

/** Current time, refreshed on an interval and whenever the tab becomes visible or focused. */
export function useNow(intervalMs: number): number {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const update = () => setNow(Date.now());
    update();
    const id = window.setInterval(update, intervalMs);
    document.addEventListener('visibilitychange', update);
    window.addEventListener('focus', update);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', update);
      window.removeEventListener('focus', update);
    };
  }, [intervalMs]);
  return now;
}

/**
 * Fires `tick` when a running phase reaches its end. Accuracy comes from the
 * stored `endsAt`; the timeout and visibility checks only decide when to look.
 */
export function useTimerEngine(timer: TimerState, tick: () => void): void {
  useEffect(() => {
    if (timer.status !== 'running') return;
    const { endsAt } = timer;
    const check = () => {
      if (Date.now() >= endsAt) tick();
    };
    const id = window.setTimeout(tick, Math.max(0, endsAt - Date.now()) + 20);
    document.addEventListener('visibilitychange', check);
    window.addEventListener('focus', check);
    return () => {
      window.clearTimeout(id);
      document.removeEventListener('visibilitychange', check);
      window.removeEventListener('focus', check);
    };
  }, [timer, tick]);
}

export function useDocumentTitle(title: string): void {
  useEffect(() => {
    document.title = title;
  }, [title]);
}
