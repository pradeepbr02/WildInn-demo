export type ThemeArea = 'store' | 'safari';
export type SiteTheme = 'light' | 'dark';

export const defaultThemes: Record<ThemeArea, SiteTheme> = { store: 'light', safari: 'dark' };

export function applySavedTheme(area: ThemeArea): SiteTheme {
  let theme = defaultThemes[area];
  try {
    const saved = localStorage.getItem(`wild-inn-${area}-theme`);
    if (saved === 'light' || saved === 'dark') theme = saved;
  } catch {
    const current = document.documentElement.getAttribute(`data-${area}-theme`);
    if (current === 'light' || current === 'dark') theme = current;
  }
  document.documentElement.setAttribute(`data-${area}-theme`, theme);
  return theme;
}
