"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { usePathname } from "next/navigation";
import { cards } from "@/content/site";
import { isSlim } from "@/lib/deck";
import { swallowTap } from "@/lib/tap";
import type { Show } from "@/lib/travel";
import { Bar } from "./Bar";
import { Deck } from "./Deck";
import { DotContext } from "./dots";
import { EndNote, useEndNote } from "./EndNote";
import { Veil } from "./Face";
import { Header } from "./Header";
import { Hero } from "./Hero";
import { Tabs } from "./Tabs";
import { TravelContext, useTravel } from "./useTravel";

/** The headline answers the card you point at. `say(-1)` brings back "Pick a card, any card". */
function useHeadline() {
  const [shown, setShown] = useState(-1);
  const [swapping, setSwapping] = useState(false);
  const now = useRef(-1);
  const later = useRef(0);

  const hush = useCallback(() => window.clearTimeout(later.current), []);
  const say = useCallback((index: number) => {
    if (document.body.classList.contains("gather")) return; // a card is opening: its title stays
    window.clearTimeout(later.current);
    later.current = window.setTimeout(
      () => {
        if (index === now.current) return;
        now.current = index;
        setSwapping(true);
        const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.setTimeout(
          () => {
            setShown(index);
            setSwapping(false);
          },
          calm ? 0 : 100,
        );
      },
      index < 0 ? 160 : 40,
    );
  }, []);

  return { card: cards[shown], swapping, say, hush };
}

/** The phone menu. Closes with a tap outside, Escape, a link, or when the window becomes wide. */
function useDrawer() {
  const [menu, setMenu] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!menu) return;
    const close = () => setMenu(false);
    // a tap outside only closes the menu
    const outside = (e: PointerEvent) => {
      if ((e.target as Element).closest("#tabs,#nav")) return;
      swallowTap();
      close();
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      close();
      button.current?.focus();
    };
    const resize = () => isSlim(innerWidth) || close();
    document.body.classList.add("menu");
    addEventListener("pointerdown", outside);
    addEventListener("keydown", escape);
    addEventListener("resize", resize);
    return () => {
      document.body.classList.remove("menu");
      removeEventListener("pointerdown", outside);
      removeEventListener("keydown", escape);
      removeEventListener("resize", resize);
    };
  }, [menu]);

  return { menu, setMenu, button };
}

/** The shell. It never unmounts: each route only changes what is inside #sheet. */
export function Stage({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const open = pathname !== "/";
  const talk = pathname === "/contact";
  const hero = useRef<HTMLElement>(null);
  const deck = useRef<Show["deck"]>(null);
  const { card, swapping, say, hush } = useHeadline();
  const { menu, setMenu, button } = useDrawer();
  const { text, on, hide } = useEndNote();
  const [dot, setDot] = useState(0);
  const page = cards.findIndex((c) => `/${c.key}` === pathname);
  const [face, setFace] = useState(-1); // the card on the veil
  const go = useTravel({
    deck: {
      measure: () => deck.current!.measure(),
      pile: (index, dy) => deck.current!.pile(index, dy),
      spread: (index, dy) => deck.current!.spread(index, dy),
      fan: () => deck.current!.fan(),
      hint: (delay) => deck.current!.hint(delay),
    },
    face: (index) => flushSync(() => setFace(index)),
    say,
    hush,
    quiet: hide,
  });

  return (
    <TravelContext value={go}>
      <div className={`stage${open ? " open" : ""}${talk ? " talk" : ""}`}>
        <Header
          pathname={pathname}
          menu={menu}
          button={button}
          onMenu={() => {
            hide();
            setMenu(!menu);
          }}
        />
        <Tabs pathname={pathname} dot={dot} onPick={() => setMenu(false)} />
        <main>
          <Hero ref={hero} card={card} swapping={swapping} open={open} menu={menu} />
          <Deck ref={deck} heroRef={hero} open={open} page={page} menu={menu} say={say} />
          <div id="sheet" className={open ? "show" : undefined} inert={menu}>
            <DotContext value={setDot}>{children}</DotContext>
          </div>
        </main>
        <Bar pathname={pathname} color={card?.color} menu={menu} />
        <EndNote text={text} on={on} />
        <Veil index={face} />
        {/* the loading writes its words here */}
        <p id="ldt" role="status" />
      </div>
    </TravelContext>
  );
}
