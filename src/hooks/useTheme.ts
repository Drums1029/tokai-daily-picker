"use client";

import { useCallback, useEffect, useState } from "react";
import {
  type AccentThemeId,
  type ColorMode,
  DEFAULT_THEME,
  type ThemePreference,
  applyThemeToDocument,
  loadThemePreference,
  saveThemePreference,
} from "@/lib/theme";

export function useTheme() {
  const [theme, setTheme] = useState<ThemePreference>(DEFAULT_THEME);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const stored = loadThemePreference();
    setTheme(stored);
    applyThemeToDocument(stored);
    setReady(true);
  }, []);

  const setAccent = useCallback((accent: AccentThemeId) => {
    setTheme((prev) => {
      const next: ThemePreference = { ...prev, accent };
      saveThemePreference(next);
      applyThemeToDocument(next);
      return next;
    });
  }, []);

  const setMode = useCallback((mode: ColorMode) => {
    setTheme((prev) => {
      const next: ThemePreference = { ...prev, mode };
      saveThemePreference(next);
      applyThemeToDocument(next);
      return next;
    });
  }, []);

  const toggleMode = useCallback(() => {
    setTheme((prev) => {
      const next: ThemePreference = {
        ...prev,
        mode: prev.mode === "dark" ? "light" : "dark",
      };
      saveThemeToDocument(next);
      return next;
    });
  }, []);

  return {
    theme,
    ready,
    setAccent,
    setMode,
    toggleMode,
  };
}

function saveThemeToDocument(next: ThemePreference) {
  saveThemePreference(next);
  applyThemeToDocument(next);
}
