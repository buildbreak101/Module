/* eslint-disable @typescript-eslint/no-explicit-any */

/** Turns a version-n document into a version-(n+1) document. */
export type Migration = (doc: any) => any;

/** `migrations[n]` upgrades a version-n document to version n+1. */
export const migrations: Record<number, Migration> = {
  // v2: add the theme setting, following the OS by default.
  1: (d) => ({ ...d, version: 2, settings: { ...d.settings, theme: 'system' } }),
};

export function migrate(doc: any, target: number, table: Record<number, Migration> = migrations): any {
  let d = doc;
  while (d.version < target) {
    const step = table[d.version];
    if (!step) throw new Error(`No migration from v${d.version}`);
    const next = step(d);
    if (next?.version !== d.version + 1) throw new Error(`Migration from v${d.version} did not bump the version`);
    d = next;
  }
  if (d.version !== target) throw new Error(`Unsupported version v${d.version}`);
  return d;
}
