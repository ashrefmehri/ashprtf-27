import type { Ref } from "react";
import { GITHUB, UPWORK, site, type Card } from "@/content/site";
import { GitHub, Upwork } from "./Icons";

type Props = { ref: Ref<HTMLElement>; card?: Card; swapping: boolean; open: boolean; menu: boolean };

export function Hero({ ref, card, swapping, open, menu }: Props) {
  const [first, second] = card?.lines ?? site.hero.lines;
  const words = (
    <>
      <span id="l1" aria-hidden="true">
        {first}
      </span>
      <span className="lc" aria-hidden="true">
        <b id="l2" style={card && { background: card.color, color: card.ink }}>
          {second}
        </b>
      </span>
    </>
  );

  return (
    <section ref={ref} id="hero" className={swapping ? "swap" : undefined} inert={open || menu}>
      {/* the open page brings its own h1 */}
      {open ? <div>{words}</div> : <h1 aria-label={site.hero.lines.join(" ")}>{words}</h1>}
      <p>{site.description}</p>
      <ul className="links">
        <li>
          <a href={GITHUB} target="_blank" rel="noopener" aria-label={site.links.github}>
            <GitHub />
            <span aria-hidden="true">{site.links.github}</span>
          </a>
        </li>
        <li>
          <a href={UPWORK} target="_blank" rel="noopener" aria-label={site.links.upwork}>
            <Upwork />
            <span aria-hidden="true">{site.links.upwork}</span>
          </a>
        </li>
      </ul>
    </section>
  );
}
