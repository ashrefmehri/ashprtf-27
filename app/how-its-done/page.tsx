import type { Metadata } from "next";
import { Page, Title, nth } from "@/components/Page";
import { cards, stack } from "@/content/site";

const card = cards[1];

export const metadata: Metadata = { title: card.nav, description: stack.text };

export default function HowItsDone() {
  return (
    <Page id="p-stack" card={card}>
      <div className="head">
        <Title lines={card.lines} />
        <p>{stack.text}</p>
      </div>
      <ol className="lays">
        {stack.layers.map(({ title, tools, link, href }, i) => (
          <li key={title} className="d" style={nth(i)}>
            <span className="mini" aria-hidden="true">
              <i data-land={i ? undefined : ""}>{i + 1}</i>
            </span>
            <div>
              <b>{title}</b>
              <small>{tools}</small>
              <a href={href} target="_blank" rel="noopener">
                {link}
              </a>
            </div>
          </li>
        ))}
      </ol>
    </Page>
  );
}
