// The site opens on /: the cards are dealt, then the pile becomes the home page.
// Ported from the prototype: load, deal, finale. Timings: docs/motion.md.
import { site } from "@/content/site";
import { CARD, PILE_TILT, isSlim, miniScale, miniTransform } from "./deck";
import { ease } from "./motion";
import { $, clock, travel, type Show } from "./travel";

/**
 * Runs before the first paint, as plain text in the HTML: `load` hides the finished page.
 * If the rest of the code never arrives, the page shows itself after 6 seconds.
 */
export const EARLY = `if(location.pathname==="/"&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
document.body.classList.add("load");
setTimeout(function(){document.body.classList.contains("dealing")||document.body.classList.remove("load")},6000)}`;

const PATIENCE = 5000;

/** Fonts and the page itself, never longer than 5 seconds. */
function arrival() {
  const state = { done: false };
  const complete = new Promise<unknown>((r) =>
    document.readyState === "complete" ? r(0) : addEventListener("load", r, { once: true }),
  );
  Promise.race([Promise.all([document.fonts.ready, complete]), new Promise((r) => setTimeout(r, PATIENCE))]).then(
    () => (state.done = true),
  );
  return state;
}

/** Five cards, then the logo card, fall one by one on a pile. `rest` is where each one stays. */
async function deal(six: HTMLElement[], rest: string[]) {
  const [w, h] = [innerWidth, innerHeight];
  const falling = six.map((el, i) => {
    const side = i % 2 ? 1 : -1;
    const above = miniTransform(w, h, side * 260, (-h / miniScale(h)) * 0.75, side * 70);
    el.style.zIndex = `${10 + i}`;
    el.style.transform = above;
    return clock.play(el, [{ transform: above }, { transform: rest[i] }], 460, ease.out, 120 + i * (i === 5 ? 185 : 175));
  });
  await falling[5].finished;
}

/** The logo card goes to the header, the pile to the fan, the words on the page. */
async function finale(cards: HTMLElement[], rest: string[], deck: Show["deck"]) {
  const logo = $(".logo");
  const ld = $("#ld");
  const slim = isSlim(innerWidth);
  const goal = logo.querySelector("i")!.getBoundingClientRect();
  clock.play($("#ldt"), [{ opacity: 1 }, { opacity: 0 }], 160, "linear");
  document.body.classList.add("end");
  const middle = deck.fan();
  ld.style.zIndex = "95";

  const all = cards.map((card, i) =>
    clock.play(card, [{ transform: rest[i] }, { transform: card.style.transform }], 760, ease.settle, Math.abs(i - middle) * 34),
  );
  for (const blank of document.querySelectorAll<HTMLElement>(".blank")) {
    all.push(clock.play(blank, [{ transform: rest[5] }, { transform: blank.style.transform }], 760, ease.settle, 70));
    clock.play(blank, [{ opacity: 0 }, { opacity: 1 }], 300, "linear", 200);
  }
  if (!slim)
    for (const card of cards)
      clock.play(card.querySelector(".face")!, [{ bottom: 0 }, { bottom: "-110px" }], 700, ease.settle);

  const flight = clock.play(
    ld,
    [
      { width: `${CARD.w}px`, height: `${CARD.h}px`, borderRadius: `${CARD.radius}px`, transform: rest[5] },
      {
        width: `${goal.width}px`,
        height: `${goal.height}px`,
        borderRadius: "14px",
        transform: `translate(${goal.left}px,${goal.top}px) rotate(0deg) scale(1) translate(0px,0px)`,
      },
    ],
    640,
    ease.settle,
  );
  logo.classList.add("flat"); // its two coloured cards wait behind it
  all.push(flight);
  flight.finished.then(() => {
    logo.style.opacity = "1";
    ld.style.visibility = "hidden";
    requestAnimationFrame(() => requestAnimationFrame(() => logo.classList.remove("flat")));
  });

  const late = slim ? 170 : 0; // the logo must not fly over the headline
  const enter = (el: string, delay: number, from: Keyframe, to: Keyframe, duration = 420, easing: string = ease.out) =>
    all.push(clock.play($(el), [from, to], duration, easing, delay + late));
  const below = { opacity: 0, transform: "translateY(12px)" };
  const there = { opacity: 1, transform: "none" };
  enter("#l1", 260, { opacity: 0, transform: "translateY(.45em)" }, there);
  enter(
    "#l2",
    400,
    { opacity: 0, transform: "rotate(7deg) scale(1.28)" },
    { opacity: 1, transform: "rotate(-2.5deg) scale(1)" },
    360,
    ease.pop,
  );
  enter("#hero p", 470, below, there);
  enter(".links", 540, below, there);
  enter(".get", 520, { opacity: 0 }, { opacity: 1 });
  enter("#nav", 520, { opacity: 0 }, { opacity: 1 });
  $("#bar").style.visibility = "visible";
  enter("#bar", 480, { transform: "translate(-50%,130px)" }, { transform: "translate(-50%,0)" }, 520);
  await Promise.all(all.map((a) => a.finished));
}

/** Plays once, when the early script asked for it. Resolves to false when there is nothing to play. */
export async function load(deck: Show["deck"]) {
  const body = document.body.classList;
  // `dealing` lives on the body and not in React: Strict Mode starts effects twice
  if (!body.contains("load") || body.contains("dealing")) return false;
  travel.busy = true;
  body.add("dealing");
  const nav = $("#deck");
  const ld = $("#ld");
  const cards = [...nav.querySelectorAll<HTMLElement>(".card")];
  const blanks = nav.querySelectorAll<HTMLElement>(".blank");
  try {
    const [w, h] = [innerWidth, innerHeight];
    const ready = arrival();
    const rest = PILE_TILT.map((tilt) => miniTransform(w, h, 0, 0, tilt));
    blanks.forEach((b) => (b.style.opacity = "0"));
    const words = $("#ldt");
    words.textContent = site.loading;
    words.style.top = `${h / 2 - 14 + miniScale(h) * 240 + 40}px`;
    clock.play(words, [{ opacity: 0 }, { opacity: 1 }], 300, "linear");
    await deal([...cards, ld], rest);
    // slow connection: the logo card taps the pile while the rest arrives
    const up = miniTransform(w, h, 0, -34, 4);
    while (!ready.done) {
      await clock.play(ld, [{ transform: rest[5] }, { transform: up }], 260, ease.out).finished;
      await clock.play(ld, [{ transform: up }, { transform: rest[5] }], 200, "cubic-bezier(.5,0,.8,.4)").finished;
      await clock.wait(260);
    }
    await finale(cards, rest, deck);
  } finally {
    nav.classList.add("inst");
    body.remove("load", "end", "dealing");
    deck.fan();
    const moved = [nav, $("#hero"), $("header"), $("#bar"), $("#ldt")];
    moved.forEach((el) => el.getAnimations({ subtree: true }).forEach((a) => a.cancel()));
    $(".logo").style.opacity = "";
    $("#bar").style.visibility = "";
    void nav.offsetWidth; // apply the positions before transitions come back
    nav.classList.remove("inst");
    clock.reset();
    travel.busy = false;
  }
  return true;
}
