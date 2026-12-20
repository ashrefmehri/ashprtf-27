import type { CSSProperties, ReactNode } from "react";
import type { Card } from "@/content/site";

/** The frame of an opened card. `id` is the one the CSS knows from the prototype. */
export function Page({ id, card, children }: { id: string; card: Pick<Card, "color" | "ink">; children: ReactNode }) {
  return (
    <section className="page pg" id={id} style={{ "--c": card.color, "--ink": card.ink } as CSSProperties}>
      {children}
    </section>
  );
}

/** A title in two parts, the second on the black label. Screen readers get it as one sentence. */
export function Title({ lines, label, as: Tag = "h1" }: { lines: readonly [string, string]; label?: string; as?: "h1" | "h2" }) {
  return (
    <Tag tabIndex={Tag === "h1" ? -1 : undefined} aria-label={label ?? lines.join(" ")}>
      <span aria-hidden="true">{lines[0]}</span>
      <span className="lc" aria-hidden="true">
        <b>{lines[1]}</b>
      </span>
    </Tag>
  );
}

/** The order in which the parts of a page are dealt from below (class d). */
export const nth = (i: number) => ({ "--i": i }) as CSSProperties;
