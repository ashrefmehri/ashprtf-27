import type { Metadata } from "next";
import Image from "next/image";
import { Arrow } from "@/components/Icons";
import { Page, Title, nth } from "@/components/Page";
import { Reel } from "@/components/pages/Reel";
import { cards, projects, projectsDescription, type Project, type Shot } from "@/content/site";

const card = cards[0];

export const metadata: Metadata = { title: card.nav, description: projectsDescription };

export default function Websites() {
  return (
    <Page id="p-work" card={card}>
      <Reel>
        {projects.map((p, i) => (
          <Work key={p.name} project={p} first={i === 0} />
        ))}
      </Reel>
    </Page>
  );
}

// how wide each kind of picture is shown, so that the browser takes the right file
const SIZES = {
  big: "(min-width: 900px) 62vw, min(100vw, 560px)",
  duo: "(min-width: 900px) 31vw, 1px",
  fan: "(min-width: 900px) 1px, 200px",
};

function Picture({ shot, size, eager }: { shot: Shot; size: keyof typeof SIZES; eager?: boolean }) {
  return (
    <Image src={shot.src} alt={shot.alt} fill sizes={SIZES[size]} loading={eager ? "eager" : "lazy"} draggable={false} />
  );
}

/** The first project carries the h1 of the page, and its parts (.d) are dealt one after the other. */
function Work({ project: { lead, name, text, tags, cta, href, wide, phone }, first }: { project: Project; first: boolean }) {
  const part = (className: string, i: number) =>
    first ? { className: `${className} d`, style: nth(i) } : { className };
  const site = { href, target: "_blank", rel: "noopener" };
  // the pictures open the same site as the button: one link is enough for keyboards and screen readers
  const again = { ...site, tabIndex: -1, "aria-hidden": true };

  return (
    <article className="proj">
      <div {...part("pjx", 0)}>
        <Title lines={[lead, name]} label={name} as={first ? "h1" : "h2"} />
        <p>{text}</p>
        <ul>
          {tags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
        <a className="go" {...site}>
          {cta}
          <i>
            <Arrow />
          </i>
        </a>
      </div>
      <div {...part("fan", 0)}>
        <span className="sh s2">
          <Picture shot={phone[1]} size="fan" eager={first} />
        </span>
        <span className="sh s3">
          <Picture shot={phone[2]} size="fan" eager={first} />
        </span>
        <a {...again} className="sh s1" data-land={first ? "slim" : undefined}>
          <Picture shot={phone[0]} size="fan" eager={first} />
        </a>
      </div>
      <a {...again} {...part("sh big", 0)} data-land={first ? "wide" : undefined}>
        <Picture shot={wide[0]} size="big" eager={first} />
      </a>
      <div {...part("duo", 1)}>
        <span className="sh">
          <Picture shot={wide[1]} size="duo" eager={first} />
        </span>
        <span className="sh">
          <Picture shot={wide[2]} size="duo" eager={first} />
        </span>
      </div>
    </article>
  );
}
