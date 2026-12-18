import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { DEFAULT_THEME, THEME_STORAGE_KEY } from "../constants/constants";
import type { ThemeMode } from "../constants/constants";
import { runThemeTransition } from "./themeTransition";

const isThemeMode = (value: unknown): value is ThemeMode =>
  value === "light" || value === "dark";

const readStoredTheme = (): ThemeMode => {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    return isThemeMode(stored) ? stored : DEFAULT_THEME;
  } catch {
    return DEFAULT_THEME;
  }
};

const persistTheme = (mode: ThemeMode) => {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, mode);
  } catch {
    // Storage may be blocked; the theme still applies for this session.
  }
};

export const useTheme = () => {
  const [theme, setThemeState] = useState<ThemeMode>(readStoredTheme);
  // The newest theme asked for. State only catches up when the view transition
  // calls back, so rapid toggles read from here instead of from `theme`.
  const requested = useRef(theme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const setTheme = useCallback((mode: ThemeMode) => {
    if (requested.current === mode) return;
    requested.current = mode;
    persistTheme(mode);
    runThemeTransition(() => {
      // The transition snapshots the new page right after this callback, so the
      // attribute and the React tree (the toggle's icon and label) must both be
      // current when it returns.
      const latest = requested.current;
      document.documentElement.dataset.theme = latest;
      flushSync(() => setThemeState(latest));
    });
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(requested.current === "dark" ? "light" : "dark");
  }, [setTheme]);

  return { theme, toggleTheme, setTheme };
};
