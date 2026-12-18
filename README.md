# PoMoo

PoMoo is a calm, personal Pomodoro timer. No backend: everything is stored in this browser's localStorage.

```sh
npm install
npm run dev        # http://localhost:5173  (add ?fast=1 for 10 s / 5 s phases while testing)
npm test           # domain + storage tests (run in America/New_York so DST cases are real)
npm run build      # type-check + production build into dist/
npm run preview    # serve the build
```

## Layout

- `src/domain/`: pure logic, unit-tested: timer state machine (`timer.ts`), streak and daily stats (`stats.ts`), local-day helpers (`dates.ts`).
- `src/storage/`: versioned schema, migrations, load/save with backup on corrupt data.
- `src/state/`: React store (context + reducer) and hooks that schedule ticks from timestamps.
- `src/effects/`: notifications and the Web Audio chime.
- `src/screens/`, `src/components/`: UI.

## Changing the data schema

Bump `CURRENT_VERSION` in `storage/schema.ts`, add the new type, and add `migrations[oldVersion]` in
`storage/migrations.ts` plus a test. Unreadable data is copied to `pomodoro.state.backup-<time>` before the app starts fresh.

## Notes

- Notifications need https or localhost. On Android Chrome and iOS Safari, page notifications generally don't work
  without a service worker / installed web app; the chime and tab title still do.
