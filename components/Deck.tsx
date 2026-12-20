import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type Ref,
  type RefObject,
} from "react";
import Link from "next/link";
import { cards, site, type Card } from "@/content/site";
import { fanPose, geometry, isSlim, pilePose, type Pose } from "@/lib/deck";
import { travel, type Show } from "@/lib/travel";
import { Face } from "./Face";
import { Logo } from "./Logo";
import { useTravelLink } from "./useTravel";

type Say = (index: number) => void;
type Props = {
  ref: Ref<Show["deck"]>;
  heroRef: RefObject<HTMLElement | null>;
  open: boolean; // a page is showing
  page: number; // which card that page belongs to, -1 for none
  menu: boolean; // the phone menu is showing
  say: Say;
};

// no window on the server, so no positions: the first layout effect places the cards, then shows them
const UNPLACED = { visibility: "hidden" } as const;

export function Deck({ ref, heroRef, open, page, menu, say }: Props) {
  const nav = useRef<HTMLElement>(null);
  const middle = useRef(0); // phones: the card in front. The desktop fan ignores it
  const [front, setFront] = useState(0); // the same card, but it also follows the finger
  const moved = useRef(false); // someone swiped: no more hints
  const held = useRef(false); // a finger is on the fan

  const measure = useCallback(() => {
    const words = heroRef.current!;
    return geometry({ w: innerWidth, h: innerHeight, heroBottom: words.offsetTop + words.offsetHeight });
  }, [heroRef]);

  const pose = useCallback((of: (index: number) => Pose) => {
    const put = (el: HTMLElement, index: number) => {
      const { transform, zIndex, opacity } = of(index);
      Object.assign(el.style, { transform, zIndex, opacity });
    };
    nav.current!.querySelectorAll<HTMLElement>(".card").forEach(put);
    nav.current!.querySelectorAll<HTMLElement>(".blank").forEach((el, i) => put(el, i ? 5 : -1));
  }, []);

  /** Writes the positions straight on the elements: a finger does this on every frame. `at` may be between two cards. */
  const place = useCallback(
    (at = middle.current) => {
      const g = measure();
      pose((index) => fanPose(g, index, at));
      setFront(cards.findIndex((_, i) => Math.abs(i - at) < 0.5));
    },
    [measure, pose],
  );

  const pile = useCallback(
    (index: number, dy = 0) => {
      const g = measure();
      pose((i) => pilePose(g, i, index, dy));
      setFront(index);
      return g;
    },
    [measure, pose],
  );

  /** Moves the cards without the transition: the fan, unless told otherwise. */
  const jump = useCallback(
    (to: () => void = place) => {
      const deck = nav.current!;
      deck.classList.add("inst");
      to();
      void deck.offsetWidth; // apply the positions before transitions come back
      deck.classList.remove("inst");
    },
    [place],
  );

  // phones: the fan leans over, until someone swipes. The loading says when
  const quiet = useRef(false);
  useEffect(() => {
    quiet.current = open || menu;
  }, [open, menu]);
  const lean = useCallback(() => {
    if (quiet.current || travel.busy || moved.current || held.current || !isSlim(innerWidth)) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    place(middle.current + 0.34);
    window.setTimeout(() => {
      if (!quiet.current && !travel.busy && !held.current) place();
    }, 430);
  }, [place]);

  useImperativeHandle(
    ref,
    () => ({
      measure,
      pile,
      spread: (index, dy) => {
        jump(() => pile(index, dy));
        place();
      },
      fan: () => {
        place();
        return isSlim(innerWidth) ? middle.current : 2;
      },
      hint: (delay) => void window.setTimeout(lean, delay),
    }),
    [measure, pile, jump, place, lean],
  );

  const bring = (index: number) => {
    middle.current = index;
    if (!travel.busy) place(); // a sequence ends with the fan
  };

  useLayoutEffect(() => {
    if (!travel.busy) jump(); // Strict Mode comes here twice, the second time during the loading
    nav.current!.style.visibility = "";
    // fonts can change the height of the words, and the cards sit under them
    let gone = false;
    document.fonts.ready.then(() => gone || travel.busy || place());
    const resize = () => travel.busy || place();
    addEventListener("resize", resize);
    return () => {
      gone = true;
      removeEventListener("resize", resize);
    };
  }, [jump, place]);

  // back home, the card of the page you left is in front
  const last = useRef({ open, page });
  useLayoutEffect(() => {
    if (!open && last.current.open) {
      if (last.current.page >= 0) middle.current = last.current.page;
      jump(); // a sequence may have left them in a pile
    }
    last.current = { open, page };
  }, [open, page, jump]);

  // phones: the fan follows the finger
  useEffect(() => {
    if (open || menu) return;
    const deck = nav.current!;
    let hold: { x: number; y: number; t: number; d: number; on: boolean } | null = null;
    const step = () => {
      const g = measure();
      return g.gap * g.s;
    };
    const start = (e: TouchEvent) => {
      const t = e.touches[0];
      hold =
        e.touches.length === 1 && !travel.busy && isSlim(innerWidth)
          ? { x: t.clientX, y: t.clientY, t: e.timeStamp, d: 0, on: false }
          : null;
      held.current = !!hold;
    };
    const move = (e: TouchEvent) => {
      if (!hold) return;
      const t = e.touches[0];
      const d = t.clientX - hold.x;
      const down = Math.abs(t.clientY - hold.y);
      if (!hold.on) {
        if (Math.abs(d) < 8 && down < 8) return;
        if (down > Math.abs(d)) {
          hold = null;
          held.current = false;
          return;
        }
        hold.on = moved.current = true;
        deck.classList.add("inst");
      }
      hold.d = d;
      const c = middle.current - d / step();
      place(c < 0 ? c * 0.3 : c > 4 ? 4 + (c - 4) * 0.3 : c); // resistance at both ends
    };
    const drop = (e: TouchEvent) => {
      if (!hold) return;
      const { d, t, on } = hold;
      hold = null;
      held.current = false;
      if (!on) return;
      void deck.offsetWidth;
      deck.classList.remove("inst");
      const flick = Math.abs(d) / Math.max(1, e.timeStamp - t) > 0.25 && Math.abs(d) > 20;
      const was = middle.current;
      let k = Math.round(was - d / step());
      if (k === was && flick) k -= Math.sign(d);
      middle.current = Math.max(0, Math.min(4, k));
      place();
      if (middle.current !== was) say(middle.current);
    };
    addEventListener("touchstart", start, { passive: true });
    addEventListener("touchmove", move, { passive: true });
    addEventListener("touchend", drop, { passive: true });
    addEventListener("touchcancel", drop, { passive: true });
    return () => {
      held.current = false;
      deck.classList.remove("inst");
      removeEventListener("touchstart", start);
      removeEventListener("touchmove", move);
      removeEventListener("touchend", drop);
      removeEventListener("touchcancel", drop);
    };
  }, [open, menu, measure, place, say]);

  return (
    <nav
      ref={nav}
      id="deck"
      className={open ? "gone" : undefined}
      style={UNPLACED}
      inert={open || menu}
      aria-label={site.labels.deck}
    >
      {cards.map((card, i) => (
        <DeckCard key={card.key} card={card} index={i} front={front === i} bring={bring} say={say} />
      ))}
      <div className="blank" aria-hidden="true" />
      <div className="blank" aria-hidden="true" />
      {/* the logo card of the loading */}
      <div id="ld" aria-hidden="true">
        <Logo />
      </div>
    </nav>
  );
}

type CardProps = { card: Card; index: number; front: boolean; bring: (index: number) => void; say: Say };

function DeckCard({ card, index, front, bring, say }: CardProps) {
  const [on, setOn] = useState(false);
  const travelTo = useTravelLink(`/${card.key}`);
  const point = () => {
    setOn(true);
    say(index);
  };
  const leave = () => {
    setOn(false);
    say(-1);
  };

  return (
    <Link
      className={`card${front ? " mid" : ""}${on ? " on" : ""}`}
      href={`/${card.key}`}
      data-card={card.key}
      aria-label={`${card.face.join(" ")}. ${card.fact}`}
      onPointerOver={(e) => {
        if (e.pointerType === "mouse" && !travel.busy) point();
      }}
      onPointerLeave={() => {
        setOn(false);
        if (!isSlim(innerWidth)) say(-1);
      }}
      onFocus={(e) => {
        if (!e.currentTarget.matches(":focus-visible")) return;
        point();
        if (isSlim(innerWidth)) bring(index);
      }}
      onBlur={leave}
      onClick={(e) => {
        // phones: a tap on a side card brings it to the front, a second tap opens it
        if (!isSlim(innerWidth) || front) return;
        e.preventDefault();
        bring(index);
        say(index);
      }}
      onNavigate={(e) => {
        setOn(false); // the headline stays until the page has opened
        travelTo(e);
      }}
    >
      <span className="face" style={{ background: card.color, color: card.ink }}>
        <Face index={index} />
      </span>
    </Link>
  );
}
