"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { study } from "@/content/site";
import { isSlim } from "@/lib/deck";
import { atBottom, edge } from "@/lib/edge";
import { travel } from "@/lib/travel";
import { useDot } from "../dots";
import { nth } from "../Page";

const LAST = study.steps.length - 1;

/** The six steps and their stair. Click one; on desktop the wheel and the arrow keys work too. */
export function Steps() {
  const [now, setNow] = useState(study.now);
  const at = useRef(now); // the same number, for the listeners
  const setDot = useDot();

  const go = useCallback((k: number) => {
    at.current = Math.max(0, Math.min(LAST, k));
    setNow(at.current);
  }, []);

  useEffect(() => {
    setDot(now);
  }, [now, setDot]);
  useEffect(() => () => setDot(0), [setDot]);

  useEffect(() => {
    let roll = 0;
    let rest = 0;
    // desktop: the six steps come first
    edge.low = () =>
      (isSlim(innerWidth) || (at.current === LAST && performance.now() >= rest)) &&
      atBottom(document.querySelector("#p-study")!);
    const wheel = (e: WheelEvent) => {
      const t = performance.now();
      if (travel.busy || isSlim(innerWidth) || t < rest) return;
      roll += e.deltaY * (e.deltaMode ? 32 : 1);
      if (Math.abs(roll) < 50) return;
      const d = Math.sign(roll);
      roll = 0;
      if (at.current + d < 0 || at.current + d > LAST) return;
      rest = t + 320; // one step per movement of the wheel
      go(at.current + d);
    };
    const key = (e: KeyboardEvent) => {
      if (travel.busy || isSlim(innerWidth) || e.altKey || e.ctrlKey || e.metaKey) return;
      const next = /^(ArrowRight|ArrowDown)$/.test(e.key);
      if (!next && !/^(ArrowLeft|ArrowUp)$/.test(e.key)) return;
      e.preventDefault();
      go(at.current + (next ? 1 : -1));
    };
    addEventListener("wheel", wheel, { passive: true });
    addEventListener("keydown", key);
    return () => {
      edge.low = null;
      removeEventListener("wheel", wheel);
      removeEventListener("keydown", key);
    };
  }, [go]);

  return (
    <>
      <ol className="way">
        {study.steps.map(({ when, name, text }, i) => (
          <li key={name} aria-current={i === now ? "step" : undefined}>
            <button type="button" onClick={() => go(i)}>
              <span>{when}</span>
              <b>{name}</b>
              <small>
                <em>{text}</em>
              </small>
            </button>
          </li>
        ))}
      </ol>
      <ol className="steps" aria-hidden="true">
        {study.steps.map(({ name }, i) => (
          <li key={name} className={i === now ? "d now" : "d"} style={nth(i)} data-land={i ? undefined : ""}>
            {i + 1}
          </li>
        ))}
      </ol>
    </>
  );
}
