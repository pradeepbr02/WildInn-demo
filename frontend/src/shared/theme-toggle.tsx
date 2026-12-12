'use client';

import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { applySavedTheme, defaultThemes, type ThemeArea } from './site-theme';

export function ThemeToggle({ area, className }: { area: ThemeArea; className?: string }) {
  const [theme, setTheme] = useState(defaultThemes[area]);
  const key = `wild-inn-${area}-theme`;
  const next = theme === 'light' ? 'dark' : 'light';
  const label = `Switch ${area === 'store' ? 'Store' : 'Safari'} to ${next} theme`;

  useEffect(() => {
    setTheme(applySavedTheme(area));
    function sync(event: StorageEvent) {
      if (event.key === key || event.key === null) setTheme(applySavedTheme(area));
    }
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, [area, key]);

  function toggle() {
    document.documentElement.setAttribute(`data-${area}-theme`, next);
    setTheme(next);
    try {
      localStorage.setItem(key, next);
    } catch {
      // The theme still changes for this visit when storage is disabled.
    }
  }

  return (
    <button type="button" className={className} aria-label={label} title={label} onClick={toggle}>
      {next === 'light' ? <Sun size={19} aria-hidden="true" /> : <Moon size={19} aria-hidden="true" />}
    </button>
  );
}
