"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { projects, site } from "@/content/site";
import { isSlim } from "@/lib/deck";
import { atBottom, edge } from "@/lib/edge";
import { travel } from "@/lib/travel";
import { useDot } from "../dots";

const wide = () => !isSlim(innerWidth);
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
let nudged = false; // the hint on phones plays on the first visit only

/** The row of projects. Desktop: wheel, arrows and mouse move it sideways. Phones: native scroll snap. */
export function Reel({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [now, setNow] = useState(0);
  const setDot = useDot();

  useEffect(() => {
    setDot(now);
  }, [now, setDot]);
  useEffect(() => () => setDot(0), [setDot]);

  useEffect(() => {
    const reel = ref.current!;
    const projs = [...reel.children] as HTMLElement[];
    const far = () => reel.scrollWidth - reel.clientWidth;
    const starts = () => projs.map((p) => p.offsetLeft - projs[0].offsetLeft);
    let want = 0;
    let pos = 0;
    let frame = 0; // not 0 while gliding

    const here = () => Math.max(0, starts().findLastIndex((s) => reel.scrollLeft >= s - innerWidth * 0.45));
    const tell = () => setNow(here());
    // the end of the row, or of the project on phones
    edge.low = () =>
      wide() ? reel.scrollLeft >= far() - 4 && (!frame || want >= far() - 1) : atBottom(projs[here()]);

    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };
    const glide = (x: number) => {
      want = Math.max(0, Math.min(far(), x));
      if (calm()) {
        reel.scrollLeft = want;
        return;
      }
      if (frame) return;
      pos = reel.scrollLeft;
      const step = () => {
        pos += (want - pos) * 0.14;
        const there = Math.abs(want - pos) < 0.6;
        reel.scrollLeft = there ? want : pos;
        frame = there ? 0 : requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    };
    const target = () => (frame ? want : reel.scrollLeft);

    const wheel = (e: WheelEvent) => {
      if (travel.busy || !wide() || Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.ctrlKey) return;
      e.preventDefault();
      glide(target() + e.deltaY * (e.deltaMode ? 32 : 1) * 1.25);
    };
    const key = (e: KeyboardEvent) => {
      if (travel.busy || !wide() || e.altKey || e.ctrlKey || e.metaKey) return;
      const next = /^(ArrowRight|ArrowDown|PageDown)$/.test(e.key);
      if (!next && !/^(ArrowLeft|ArrowUp|PageUp)$/.test(e.key)) return;
      e.preventDefault();
      const x = target();
      glide(next ? (starts().find((s) => s > x + 8) ?? far()) : (starts().findLast((s) => s < x - 8) ?? 0));
    };

    let grab: { x: number; from: number } | null = null;
    const down = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0 || !wide()) return;
      grab = { x: e.clientX, from: reel.scrollLeft };
      stop();
    };
    const move = (e: PointerEvent) => {
      if (!grab) return;
      const d = e.clientX - grab.x;
      if (Math.abs(d) > 6) reel.classList.add("drag");
      if (reel.classList.contains("drag")) reel.scrollLeft = grab.from - d;
    };
    const up = () => {
      if (!grab) return;
      grab = null;
      setTimeout(() => reel.classList.remove("drag")); // after the click, so that a drag never opens a link
    };

    const focus = (e: FocusEvent) => {
      const el = e.target as HTMLElement;
      const i = projs.findIndex((p) => p.contains(el));
      if (i >= 0 && !travel.busy && wide() && el.matches(":focus-visible")) glide(starts()[i]);
    };
    // the word of this page in the navbar brings back the first project
    const again = (e: MouseEvent) => {
      if ((e.target as Element).closest('#tabs [aria-current="page"]')) glide(0);
    };

    const hint = setTimeout(() => {
      if (nudged || wide() || calm()) return;
      nudged = true;
      if (reel.scrollLeft >= 4) return;
      for (const p of projs.slice(0, 2))
        p.animate([{ transform: "none" }, { transform: "translateX(-46px)", offset: 0.45 }, { transform: "none" }], {
          duration: 900,
          easing: "cubic-bezier(.65,0,.15,1)",
        });
    }, 2100);

    const gone = new AbortController();
    const { signal } = gone;
    reel.addEventListener("scroll", tell, { passive: true, signal });
    reel.addEventListener("pointerdown", down, { signal });
    reel.addEventListener("focusin", focus, { signal });
    addEventListener("wheel", wheel, { passive: false, signal });
    addEventListener("keydown", key, { signal });
    addEventListener("pointermove", move, { signal });
    addEventListener("pointerup", up, { signal });
    addEventListener("resize", tell, { signal });
    document.addEventListener("click", again, { signal });
    return () => {
      gone.abort();
      edge.low = null;
      clearTimeout(hint);
      stop();
    };
  }, []);

  return (
    <>
      <div className="pager" aria-hidden="true">
        {projects.map((p, i) => (
          <i key={p.name} className={i === now ? "on" : undefined} />
        ))}
      </div>
      <div ref={ref} className="reel" id="reel" tabIndex={0} role="region" aria-label={site.labels.reel}>
        {children}
      </div>
    </>
  );
}
