import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Analytics } from '@vercel/analytics/react';
import { App } from './App';
import { setFastMode } from './domain/presets';
import { applyTheme } from './effects/theme';
import { AppStoreProvider, loadInitialState } from './state/AppStore';
import { browserStorage } from './storage/storage';
import '@fontsource-variable/fredoka/wght.css';
import '@fontsource-variable/nunito/wght.css';
import './styles/tokens.css';
import './styles/base.css';
import './styles/layout.css';
import './styles/timer.css';
import './styles/tasks.css';
import './styles/history.css';
import './styles/onboarding.css';
import './styles/moo.css';

// Dev only: `?fast=1` shortens phases to seconds. Stripped from production builds.
if (import.meta.env.DEV && new URLSearchParams(location.search).has('fast')) {
  setFastMode(true);
}

const store = browserStorage();
const initial = loadInitialState(store);
// Before the first render, so there's no flash of the wrong theme.
applyTheme(initial.data.settings.theme);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppStoreProvider initial={initial} store={store}>
      <App />
      {/* Anonymous, cookieless page views on Vercel. In dev it only logs to the console. */}
      <Analytics />
    </AppStoreProvider>
  </StrictMode>,
);
