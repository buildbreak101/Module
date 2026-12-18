import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// Tests run in a zone with daylight saving so the DST edge cases are real.
// Test workers inherit this from the config process.
process.env.TZ = 'America/New_York';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
});
