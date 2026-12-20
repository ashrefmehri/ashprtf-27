import { useContext, type CSSProperties } from "react";
import Link from "next/link";
import { RESUME, cards, contactCard, site } from "@/content/site";
import { Download } from "./Icons";
import { TravelContext } from "./useTravel";

const tabs = [
  { href: "/", nav: site.home, color: "#000", dots: 1 },
  ...[...cards, contactCard].map(({ key, nav, color, dots }) => ({ href: `/${key}`, nav, color, dots })),
];

/** The navbar on desktop, the drawer on phones. */
export function Tabs({ pathname, dot, onPick }: { pathname: string; dot: number; onPick: () => void }) {
  const go = useContext(TravelContext);
  return (
    <nav
      id="tabs"
      className={pathname === "/" ? undefined : "show"}
      aria-label={site.labels.tabs}
      onClick={(e) => {
        if ((e.target as Element).closest("a")) onPick();
      }}
    >
      {tabs.map(({ href, nav, color, dots }) => (
        <Link
          key={href}
          href={href}
          onNavigate={(e) => {
            e.preventDefault();
            go(href);
          }}
          data-t={nav}
          style={{ "--c": color } as CSSProperties}
          aria-current={href === pathname ? "page" : undefined}
        >
          <span className="peek" aria-hidden="true">
            <i />
            <i />
          </span>
          <b>{nav}</b>
          <span className="dots" aria-hidden="true">
            {Array.from({ length: dots }, (_, i) => (
              <i key={i} className={i === (href === pathname ? dot : 0) ? "on" : undefined} />
            ))}
          </span>
        </Link>
      ))}
      <a className="dw" href={RESUME} download data-t={site.menu.drawer}>
        <b>{site.menu.drawer}</b>
        <Download />
      </a>
    </nav>
  );
}
