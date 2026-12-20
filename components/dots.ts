"use client";

import { createContext, useContext } from "react";

/** A page tells the navbar which of its dots is on. Stage holds the number, Tabs draws it. */
export const DotContext = createContext<(dot: number) => void>(() => {});
export const useDot = () => useContext(DotContext);
