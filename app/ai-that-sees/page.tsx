import type { Metadata } from "next";
import { Page, Title, nth } from "@/components/Page";
import { Eye } from "@/components/pages/Eye";
import { cards, eye } from "@/content/site";

const card = cards[2];

export const metadata: Metadata = { title: card.nav, description: `${eye.text[0]} ${eye.verb.mouse} ${eye.text[1]}` };

export default function AiThatSees() {
  return (
    <Page id="p-lab" card={card}>
      <div className="head">
        <Title lines={card.lines} />
        <p>
          {eye.text[0]} <span className="wd">{eye.verb.mouse}</span>
          <span className="ph">{eye.verb.touch}</span> {eye.text[1]}
        </p>
      </div>
      <div className="cap d" style={nth(0)} aria-hidden="true">
        <span>{eye.labels[0]}</span>
        <span>{eye.labels[1]}</span>
      </div>
      <Eye />
      {eye.facts.map(({ value, text }, i) => (
        <p key={value} className={`fct ${i ? "r" : "l"} d`} style={nth(2)}>
          <b>{value}</b>
          <span>{text}</span>
        </p>
      ))}
    </Page>
  );
}
