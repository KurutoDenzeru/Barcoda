"use client";

import * as React from "react";

export function usePersistedState<T>(
  key: string,
  initial: T,
  revive?: (stored: unknown) => T
): [T, React.Dispatch<React.SetStateAction<T>>] {
  const [state, setState] = React.useState<T>(initial);
  const [hydrated, setHydrated] = React.useState(false);

  React.useEffect(() => {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        setState(revive ? revive(parsed) : (parsed as T));
      }
    } catch {
      // ignore unreadable localStorage data
    }
    setHydrated(true);
  }, [key, revive]);

  React.useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(key, JSON.stringify(state));
    } catch {
      // ignore quota and privacy-mode errors
    }
  }, [hydrated, key, state]);

  return [state, setState];
}
