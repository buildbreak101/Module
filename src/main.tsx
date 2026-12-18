import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { setFastMode } from './domain/presets';
import { applyTheme } from './effects/theme';
import { AppStoreProvider, loadInitialState } from './state/AppStore';
import { browserStorage } from './storage/storage';
import './styles/tokens.css';
import './styles/global.css';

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
    </AppStoreProvider>
  </StrictMode>,
);
