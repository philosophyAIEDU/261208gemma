import { createContext, useContext, useEffect, type ReactNode } from 'react';
import { STORAGE_KEYS } from '@/utils/storage';
import { useLocalStorage } from './useLocalStorage';

export type ThemeMode = 'light' | 'dark' | 'system';
export interface Settings {
  theme: ThemeMode;
  largeText: boolean;
}

const DEFAULTS: Settings = { theme: 'system', largeText: false };

interface Ctx {
  settings: Settings;
  setTheme: (t: ThemeMode) => void;
  toggleLargeText: () => void;
  resolvedDark: boolean;
}

const SettingsContext = createContext<Ctx>({
  settings: DEFAULTS,
  setTheme: () => {},
  toggleLargeText: () => {},
  resolvedDark: false,
});

function prefersDark() {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches;
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings, loaded] = useLocalStorage<Settings>(STORAGE_KEYS.settings, DEFAULTS);
  const resolvedDark = settings.theme === 'dark' || (settings.theme === 'system' && !!prefersDark());

  useEffect(() => {
    if (!loaded) return;
    const root = document.documentElement;
    root.classList.toggle('dark', resolvedDark);
    root.classList.toggle('large-text', settings.largeText);
  }, [resolvedDark, settings.largeText, loaded]);

  return (
    <SettingsContext.Provider
      value={{
        settings,
        resolvedDark,
        setTheme: (theme) => setSettings((s) => ({ ...s, theme })),
        toggleLargeText: () => setSettings((s) => ({ ...s, largeText: !s.largeText })),
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export const useSettings = () => useContext(SettingsContext);
