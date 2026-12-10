"use client";

import { useCallback, useEffect, useState } from "react";
import {
  type AccentThemeId,
  DEFAULT_ACCENT,
  applyAccentToDocument,
  loadAccentTheme,
  saveAccentTheme,
} from "@/lib/theme";

export function useTheme() {
  const [accent, setAccentState] = useState<AccentThemeId>(DEFAULT_ACCENT);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const stored = loadAccentTheme();
    setAccentState(stored);
    applyAccentToDocument(stored);
    setReady(true);
  }, []);

  const setAccent = useCallback((next: AccentThemeId) => {
    setAccentState(next);
    saveAccentTheme(next);
    applyAccentToDocument(next);
  }, []);

  return {
    accent,
    ready,
    setAccent,
  };
}
