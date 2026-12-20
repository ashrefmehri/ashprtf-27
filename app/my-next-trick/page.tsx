import type { Metadata } from "next";
import { Page, Title } from "@/components/Page";
import { Steps } from "@/components/pages/Steps";
import { cards, study } from "@/content/site";

const card = cards[3];

export const metadata: Metadata = { title: card.nav, description: study.text.wide };

export default function MyNextTrick() {
  return (
    <Page id="p-study" card={card}>
      <div className="head">
        <Title lines={card.lines} />
        <p>
          <span className="wd">{study.text.wide}</span>
          <span className="ph">{study.text.phone}</span>
        </p>
      </div>
      <Steps />
    </Page>
  );
}
