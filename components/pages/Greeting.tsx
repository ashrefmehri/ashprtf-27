"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { about } from "@/content/site";

/** Hello in the three languages Achref speaks, one after the other. */
export function Greeting() {
  const ref = useRef<HTMLSpanElement>(null);
  const [now, setNow] = useState(0);

  useEffect(() => {
    const next = async () => {
      const hey = ref.current;
      if (!hey || document.hidden || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const out = hey.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: "forwards" });
      await out.finished;
      flushSync(() => setNow((k) => (k + 1) % about.hello.length));
      hey.animate(
        [
          { opacity: 0, transform: "translateY(6px)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 220, easing: "ease-out" },
      );
      out.cancel();
    };
    const id = setInterval(next, 2400);
    return () => clearInterval(id);
  }, []);

  return (
    <span ref={ref} className="hey" aria-hidden="true">
      {about.hello[now]}
    </span>
  );
}
