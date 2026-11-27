"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

/** A lightweight "sample tray": visitors collect tile codes, then request them in one inquiry. */
type Tray = {
  codes: string[];
  toggle: (code: string) => void;
  has: (code: string) => boolean;
  clear: () => void;
};

const Ctx = createContext<Tray | null>(null);
const KEY = "ideva.samples";
export const MAX_SAMPLES = 8;

export function SampleTrayProvider({ children }: { children: React.ReactNode }) {
  const [codes, setCodes] = useState<string[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate from storage once on mount
      if (raw) setCodes(JSON.parse(raw));
    } catch {}
  }, []);

  const persist = (next: string[]) => {
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {}
    return next;
  };

  const toggle = useCallback(
    (code: string) =>
      setCodes((c) =>
        persist(c.includes(code) ? c.filter((x) => x !== code) : c.length >= MAX_SAMPLES ? c : [...c, code]),
      ),
    [],
  );
  const clear = useCallback(() => setCodes(persist([])), []);
  const value = useMemo(() => ({ codes, toggle, clear, has: (c: string) => codes.includes(c) }), [codes, toggle, clear]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSampleTray() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useSampleTray outside provider");
  return v;
}
