import { useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { UPWORK, contactCard, site } from "@/content/site";
import { isSlim } from "@/lib/deck";
import { Copy } from "./Icons";
import { Logo } from "./Logo";
import { useTravelLink } from "./useTravel";

const href = `/${contactCard.key}`;

/** Phones: `down` on the body while you read. It comes back when you scroll up, at the end, and on every new page. */
function useReading(pathname: string) {
  useEffect(() => {
    const body = document.body.classList;
    let last = 0;
    const scroll = (e: Event) => {
      const el = e.target as Element;
      if (el.id === "reel") return body.remove("down"); // another project
      if (!isSlim(innerWidth) || !el.matches?.(".page,.proj")) return;
      const y = el.scrollTop;
      const d = y - last;
      if (Math.abs(d) < 6) return;
      last = y;
      body.toggle("down", d > 0 && y > 24 && y + el.clientHeight < el.scrollHeight - 8);
    };
    const opts = { capture: true, passive: true };
    document.addEventListener("scroll", scroll, opts);
    return () => {
      document.removeEventListener("scroll", scroll, opts);
      body.remove("down");
    };
  }, [pathname]);
}

/** Copies the Upwork link and says so for a moment. */
function useCopy() {
  const [said, setSaid] = useState({ text: "", on: false });
  const timer = useRef(0);
  const copy = async () => {
    let text: string = site.copied;
    try {
      await navigator.clipboard.writeText(UPWORK);
    } catch {
      text = site.notCopied;
    }
    setSaid({ text, on: true });
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setSaid({ text, on: false }), 1800);
  };
  return { said, copy };
}

type Props = { pathname: string; color?: string; menu: boolean };

/** `color` is the card you point at: the round avatar takes it. */
export function Bar({ pathname, color, menu }: Props) {
  const travelTo = useTravelLink(href);
  const { said, copy } = useCopy();
  useReading(pathname);
  return (
    <div
      id="bar"
      className={said.on ? "did" : undefined}
      style={color ? ({ "--ava": color } as CSSProperties) : undefined}
      inert={menu}
    >
      <Link className="main" href={href} onNavigate={travelTo}>
        <span className="ava">
          <Logo />
        </span>
        <span className="say">
          <span>{site.bar}</span>
          <span id="barMsg" role="status">
            {said.text}
          </span>
        </span>
      </Link>
      <button className="ic" id="copyLink" type="button" aria-label={site.labels.copy} onClick={copy}>
        <Copy className="ln" />
      </button>
    </div>
  );
}
