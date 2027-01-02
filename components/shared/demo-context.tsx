"use client";

import * as React from "react";

interface DemoContextValue {
  isDemoMode: boolean;
  demoPinHint: string | null;
}

const DemoContext = React.createContext<DemoContextValue>({
  isDemoMode: false,
  demoPinHint: null,
});

export function DemoProvider({
  isDemoMode,
  demoPinHint,
  children,
}: DemoContextValue & { children: React.ReactNode }) {
  return (
    <DemoContext.Provider value={{ isDemoMode, demoPinHint }}>
      {children}
    </DemoContext.Provider>
  );
}

export function DemoPinHint() {
  const { isDemoMode, demoPinHint } = React.useContext(DemoContext);

  if (!isDemoMode || !demoPinHint) return null;

  return (
    <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-md px-2.5 py-1.5 text-center">
      Demo PIN: <span className="font-mono font-semibold">{demoPinHint}</span>
    </p>
  );
}
