import type { Metadata } from "next";
import { Upwork } from "@/components/Icons";
import { Logo } from "@/components/Logo";
import { Page, Title, nth } from "@/components/Page";
import { Greeting } from "@/components/pages/Greeting";
import { PHOTO, UPWORK, about, cards } from "@/content/site";

const card = cards[4];

export const metadata: Metadata = { title: card.nav, description: about.text };

export default function MeetTheDealer() {
  return (
    <Page id="p-about" card={card}>
      <div className="head">
        <Title lines={card.lines} />
        <p>{about.text}</p>
        <p className="into">{about.into}</p>
        <ul className="tags">
          {about.tags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
      </div>
      <a className="ping d" style={nth(2)} href={UPWORK} target="_blank" rel="noopener">
        <Upwork />
        <span>
          <small>{about.open[0]}</small>
          {about.open[1]}
        </span>
      </a>
      <div className="port d" style={nth(0)}>
        <div
          className={PHOTO ? "me photo" : "me"}
          data-land=""
          style={PHOTO ? { backgroundImage: `url(${PHOTO})` } : undefined}
        >
          <Logo />
        </div>
        <Greeting />
      </div>
    </Page>
  );
}
