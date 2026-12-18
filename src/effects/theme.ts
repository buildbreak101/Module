import type { Theme } from '../domain/types';

const darkQuery = () => window.matchMedia('(prefers-color-scheme: dark)');

const BAR_COLOR = { light: '#f7f5f0', dark: '#1b1c1a' } as const;

export function resolveTheme(theme: Theme): 'light' | 'dark' {
  if (theme !== 'system') return theme;
  return darkQuery().matches ? 'dark' : 'light';
}

/** Sets `data-theme` on <html> (which the CSS tokens key off) and the browser bar colour. */
export function applyTheme(theme: Theme): void {
  const resolved = resolveTheme(theme);
  document.documentElement.dataset.theme = resolved;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', BAR_COLOR[resolved]);
}

/** While the theme is "system", follow OS changes live. Returns a cleanup function. */
export function followSystemTheme(theme: Theme): () => void {
  if (theme !== 'system') return () => {};
  const mq = darkQuery();
  const onChange = () => applyTheme('system');
  mq.addEventListener('change', onChange);
  return () => mq.removeEventListener('change', onChange);
}
