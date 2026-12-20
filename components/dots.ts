"use client";

import { createContext, useContext, useEffect } from "react";

/** A page tells the navbar which of its dots is on. Stage holds the number, Tabs draws it. */
export const DotContext = createContext<(dot: number) => void>(() => {});
export function useDot(dot: number) {
  const set = useContext(DotContext);
  useEffect(() => {
    set(dot);
    return () => set(0);
  }, [dot, set]);
}
