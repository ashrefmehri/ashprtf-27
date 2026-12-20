import { useEffect, useRef, useState, type Ref } from "react";
import Link from "next/link";
import { GITHUB, RESUME, site } from "@/content/site";
import { Arrow, Code, Download } from "./Icons";
import { Logo } from "./Logo";
import { useTravelLink } from "./useTravel";

type Props = { pathname: string; menu: boolean; button: Ref<HTMLButtonElement>; onMenu: () => void };

export function Header({ pathname, menu, button, onMenu }: Props) {
  const travelTo = useTravelLink("/");
  return (
    <header>
      <button
        ref={button}
        id="nav"
        type="button"
        aria-label={menu ? site.labels.closeMenu : site.labels.openMenu}
        aria-expanded={menu}
        aria-controls="tabs"
        onClick={onMenu}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M9 7H19" />
          <path d="M5 12H19" />
          <path d="M5 17H14" />
        </svg>
      </button>
      <Link className="logo" href="/" onNavigate={travelTo} aria-label={site.labels.logo}>
        <i />
        <Logo />
      </Link>
      {/* a new page closes the menu */}
      <ResumeMenu key={pathname} />
    </header>
  );
}

function ResumeMenu() {
  const [on, setOn] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const { menu } = site;

  useEffect(() => {
    if (!on) return;
    const outside = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOn(false);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOn(false);
      button.current?.focus();
    };
    addEventListener("pointerdown", outside);
    addEventListener("keydown", escape);
    return () => {
      removeEventListener("pointerdown", outside);
      removeEventListener("keydown", escape);
    };
  }, [on]);

  return (
    <div
      ref={box}
      id="get"
      className={on ? "get on" : "get"}
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOn(false);
      }}
    >
      <button
        ref={button}
        id="getBtn"
        type="button"
        aria-label={menu.button}
        aria-expanded={on}
        aria-controls="getMenu"
        onClick={() => setOn(!on)}
      >
        <span>{menu.button}</span>
        <i aria-hidden="true">
          <Arrow />
          <Arrow />
        </i>
        <i className="dl" aria-hidden="true">
          <Download />
        </i>
      </button>
      <div id="getMenu">
        <a href={RESUME} download>
          <Download />
          <span>
            <b>{menu.resume[0]}</b>
            <small>{menu.resume[1]}</small>
          </span>
        </a>
        <a href={GITHUB} target="_blank" rel="noopener">
          <Code />
          <span>
            <b>{menu.code[0]}</b>
            <small>{menu.code[1]}</small>
          </span>
        </a>
        <p className="by">
          {site.credit.menu[0]}
          <br />
          {site.credit.menu[1]}
        </p>
      </div>
    </div>
  );
}
