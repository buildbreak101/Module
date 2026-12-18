import { migrate, migrations as defaultMigrations, type Migration } from './migrations';
import { CURRENT_VERSION, defaultData, isValidData, type AppData } from './schema';

export const STORAGE_KEY = 'pomodoro.state';

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export interface LoadResult {
  data: AppData;
  /** Saved data existed but couldn't be read; it was backed up and the app started fresh. */
  recovered: boolean;
}

interface LoadOptions {
  migrations?: Record<number, Migration>;
  now?: number;
}

/** localStorage when usable, otherwise an in-memory stand-in (e.g. storage disabled). */
export function browserStorage(): StorageLike {
  try {
    const ls = window.localStorage;
    const probe = `${STORAGE_KEY}.probe`;
    ls.setItem(probe, '1');
    ls.removeItem(probe);
    return ls;
  } catch {
    const mem = new Map<string, string>();
    return { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => void mem.set(k, v) };
  }
}

export function load(store: StorageLike, opts: LoadOptions = {}): LoadResult {
  const raw = store.getItem(STORAGE_KEY);
  if (raw === null) return { data: defaultData(), recovered: false };

  try {
    const parsed = JSON.parse(raw);
    if (typeof parsed?.version !== 'number') throw new Error('Missing version');
    const data = migrate(parsed, CURRENT_VERSION, opts.migrations ?? defaultMigrations);
    if (!isValidData(data)) throw new Error('Invalid shape');
    return { data, recovered: false };
  } catch (err) {
    console.warn('Saved data could not be read; starting fresh.', err);
    try {
      store.setItem(`${STORAGE_KEY}.backup-${opts.now ?? Date.now()}`, raw);
    } catch {
      // Out of space for a backup; still start fresh.
    }
    return { data: defaultData(), recovered: true };
  }
}

export function save(store: StorageLike, data: AppData): boolean {
  try {
    store.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch (err) {
    console.warn('Could not save data.', err);
    return false;
  }
}
