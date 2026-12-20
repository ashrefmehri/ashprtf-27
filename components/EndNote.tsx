import { useCallback, useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import { atBottom, edge } from "@/lib/edge";
import { travel } from "@/lib/travel";

const STAY = 2800;

/** Two scrolls with nowhere to go show the little message. */
export function useEndNote() {
  const [text, setText] = useState("");
  const [on, setOn] = useState(false);
  const seen = useRef(0);

  const hide = useCallback(() => {
    seen.current = 0;
    setOn(false); // the text stays: it is still there while the message slides away
  }, []);

  // the black bar makes room for it
  useEffect(() => {
    document.body.classList.toggle("egg", on);
  }, [on]);

  useEffect(() => {
    let bye = 0;
    const stay = () => {
      clearTimeout(bye);
      bye = window.setTimeout(hide, STAY);
    };
    const push = () => {
      const page = document.querySelector("#sheet > *");
      if (travel.busy || !(edge.low?.() ?? (!page || atBottom(page)))) return;
      if (++seen.current < 2) return;
      setText(page ? site.endPage : site.endHome);
      setOn(true);
      stay();
    };

    let sum = 0; // one movement of the wheel is many events
    let gap = 0;
    const wheel = (e: WheelEvent) => {
      if (e.deltaY <= 0) return;
      if (document.body.classList.contains("egg")) return stay();
      const was = sum;
      sum += e.deltaY;
      if (was < 40 && sum >= 40) push();
      clearTimeout(gap);
      gap = window.setTimeout(() => (sum = 0), 200);
    };

    let from: Touch | null = null;
    const start = (e: TouchEvent) => (from = e.touches[0]);
    const end = (e: TouchEvent) => {
      if (!from) return;
      const to = e.changedTouches[0];
      const up = from.clientY - to.clientY;
      if (up > 48 && up > Math.abs(to.clientX - from.clientX) * 1.5) push();
      from = null;
    };

    const gone = new AbortController();
    const opts = { passive: true, signal: gone.signal };
    addEventListener("wheel", wheel, opts);
    addEventListener("touchstart", start, opts);
    addEventListener("touchend", end, opts);
    addEventListener("popstate", hide, opts);
    return () => {
      gone.abort();
      clearTimeout(bye);
      clearTimeout(gap);
    };
  }, [hide]);

  return { text, on, hide };
}

export function EndNote({ text, on }: { text: string; on: boolean }) {
  return (
    <div id="end" className={on ? "in" : undefined} role="status">
      {text}
    </div>
  );
}
