// How you travel from page to page: open a card, swap pages, go back home. Ported from the prototype,
// function by function: open, ready, stage, land, swap, home. Timings: docs/motion.md.
// It moves elements of the shell that React never unmounts, and only writes classes and styles React does not.
import { cards, contactCard } from "@/content/site";
import { CARD, isSlim, veilTransform, type Geometry } from "./deck";
import { Clock, ease } from "./motion";

export const clock = new Clock();

/** True while a sequence runs: the cards, the reel and the steps do not react. */
export const travel = { busy: false };

export const pages = [...cards, contactCard];
export const CONTACT = cards.length;
export const pageOf = (path: string) => pages.findIndex((p) => `/${p.key}` === path); // -1 is home

/** What React does for the sequences. */
export type Show = {
  deck: {
    measure: () => Geometry;
    pile: (index: number, dy?: number) => Geometry; // all cards in one pile, this one on top
    spread: (index: number, dy: number) => void; // from such a pile to the fan
    fan: () => number; // the fan, measured again. Returns the card in the middle
    hint: (delay: number) => void; // phones: the fan leans over, to say that it moves
  };
  face: (index: number) => void; // the words on the white card
  say: (index: number) => void; // the headline
  hush: () => void; // keeps the headline as it is
  quiet: () => void; // takes the end message away
  push: (path: string) => Promise<void>; // changes the route, resolves when the new page is there
};

export const $ = (s: string) => document.querySelector<HTMLElement>(s)!;
const body = () => document.body.classList;
const sheetPage = () => document.querySelector<HTMLElement>("#sheet > *");
const CENTRE = "translate(-50%,0)"; // the black bar is centred with its transform
let opened = false; // the first card opens slower than the next ones

/** Prepares the white card, hidden in the middle of the screen. */
function ready(n: number, show: Show) {
  const g = show.deck.measure();
  const veil = $("#veil");
  veil.style.setProperty("--c", pages[n].color);
  veil.style.setProperty("--f", n === CONTACT ? "#fff" : "#000");
  show.face(n);
  $("#vi").style.transform = `scale(${g.s})`;
  Object.assign($("#vc").style, {
    width: `${CARD.w * g.s}px`,
    height: `${CARD.h * g.s}px`,
    borderRadius: `${CARD.radius * g.s}px`,
    transform: veilTransform(g),
  });
  return g;
}

/** Changes the page while the veil hides it. The new page waits, invisible. */
async function change(n: number, show: Show) {
  await show.push(`/${pages[n].key}`);
  body().remove("gather");
  sheetPage()?.classList.add("wait");
}

/** The element the white card becomes: data-land, with "wide" or "slim" when it depends on the screen. */
const landing = () =>
  document.querySelector<HTMLElement>(`#sheet [data-land="${isSlim(innerWidth) ? "slim" : "wide"}"], #sheet [data-land=""]`);

/** A picture that is still on its way would pop in after the card has landed: give it a moment. */
function picture(el: HTMLElement) {
  const imgs = [...el.querySelectorAll("img")].filter((img) => !img.complete);
  if (!imgs.length) return;
  return Promise.race([Promise.all(imgs.map((img) => img.decode().catch(() => {}))), clock.wait(1000)]);
}

/** Where the landing element will be once the page is in place, and how it looks. */
function spot(page: HTMLElement, el: HTMLElement) {
  const { rotate, backgroundColor, borderRadius } = getComputedStyle(el);
  const look = { rotate: rotate === "none" ? "0deg" : rotate, backgroundColor, borderRadius };
  page.style.transform = page.style.transition = "none";
  el.style.rotate = "0deg";
  const box = el.getBoundingClientRect();
  el.style.rotate = "";
  page.style.transform = page.style.transition = "";
  return { box, ...look };
}

/** Keyboards and screen readers continue from the title. A page that is still hidden refuses the focus: try a few frames. */
export function focusTitle(tries = 20) {
  const title = document.querySelector<HTMLElement>("#sheet h1");
  if (!title) return;
  title.focus({ preventScroll: true });
  if (tries && document.activeElement === document.body) requestAnimationFrame(() => focusTitle(tries - 1));
}

function reveal(page: HTMLElement) {
  void page.offsetWidth;
  page.classList.remove("wait");
  focusTitle();
}

/** The white card tilts, then becomes the main element of the page. */
async function land(show: Show, hold: number) {
  const page = sheetPage();
  const el = landing();
  if (!page || !el) return; // someone pressed the back button meanwhile
  const unit = el.closest<HTMLElement>(".d") ?? el;
  const [vc, vi, tint] = [$("#vc"), $("#vi"), $("#veil > i")];
  const g = show.deck.measure();

  await clock.play(vc, [{ transform: veilTransform(g) }, { transform: veilTransform(g, 11) }], 230, ease.back).finished;
  await clock.wait(hold);
  await picture(el);

  unit.classList.add("goal");
  const { box, rotate, backgroundColor, borderRadius } = spot(page, el);
  el.style.visibility = "hidden";
  document.body.style.setProperty("--late", `${clock.ms(300)}ms`);
  reveal(page);
  clock.play(vi, [{ opacity: 1 }, { opacity: 0 }], 170, "ease-out");
  clock.play(tint, [{ opacity: 1 }, { opacity: 0 }], 380, "ease");
  await clock.play(
    vc,
    [
      {
        width: `${CARD.w * g.s}px`,
        height: `${CARD.h * g.s}px`,
        borderRadius: `${CARD.radius * g.s}px`,
        backgroundColor: "#fff",
        transform: veilTransform(g, 11),
      },
      {
        width: `${box.width}px`,
        height: `${box.height}px`,
        borderRadius,
        backgroundColor,
        transform: `translate(${box.left}px,${box.top}px) rotate(${rotate}) scale(1)`,
      },
    ],
    440,
    ease.smooth,
  ).finished;
  el.style.visibility = "";
  for (const child of el.children) child.animate([{ opacity: 0 }, {}], { duration: clock.ms(240), easing: "ease-out" });
  unit.classList.remove("goal");
  uncover();
  await clock.wait(160);
}

/** Takes the veil away and forgets its animations. */
function uncover() {
  const veil = $("#veil");
  veil.classList.remove("on");
  veil.getAnimations({ subtree: true }).forEach((a) => a.cancel());
}

/** One card leaves the deck, the room takes its colour, the card tilts, the page opens. */
async function open(n: number, show: Show) {
  const slim = isSlim(innerWidth);
  clock.pace = slim ? (opened ? 0.55 : 0.68) : opened ? 0.65 : 1;
  opened = true;
  document.body.style.setProperty("--pace", `${clock.pace}`);
  ready(n, show);
  show.hush();
  body().add("gather");
  const g = show.deck.pile(n);
  await clock.wait(270);

  // a small dip, then the page flies past and the card stops in the middle
  const down = g.h / 2 - (g.y + 240 * g.s);
  const fly = (el: string, from: string, dip: string, to: string) =>
    clock.play(
      $(el),
      [
        { transform: from, easing: "cubic-bezier(.3,0,.6,1)" },
        { transform: dip, offset: 0.2, easing: ease.smooth },
        { transform: to },
      ],
      380,
      "linear",
    );
  const flying = [
    fly("#deck", "none", "translateY(14px)", `translateY(${down}px)`),
    fly("#hero", "none", "translateY(16px)", `translateY(${-g.h * 0.8}px) scale(1.25)`),
    fly("header", "none", "translateY(5px)", "translateY(-170px) scale(1.35)"),
    fly("#bar", CENTRE, "translate(-50%,-10px)", "translate(-50%,150px)"),
  ];
  await Promise.all(flying.map((a) => a.finished));

  $("#veil").classList.add("on");
  const { color, ink } = pages[n];
  clock.play(
    $("#vc"),
    [
      { backgroundColor: color, color: ink },
      { backgroundColor: "#fff", color: "#000" },
    ],
    260,
    "ease-in-out",
  );
  await clock.play($("#veil > i"), [{ opacity: 0 }, { opacity: 1 }], 260, "ease-in-out").finished;
  await change(n, show);
  show.say(-1);
  flying.forEach((a) => a.cancel());
  await land(show, 60);
}

/** From the menu: the next room comes from the side you are heading to. */
async function swap(n: number, from: number, show: Show) {
  const way = from < 0 || n > from ? 1 : -1;
  const old = location.pathname === "/" ? $("#hero") : sheetPage();
  const g = ready(n, show);
  $("#veil").classList.add("on");
  const pushed =
    old &&
    clock.play(old, [{ transform: "none" }, { transform: `translateX(${-way * g.w * 0.12}px)` }], 340, ease.smooth);
  clock.play(
    $("#vc"),
    [{ transform: veilTransform(g, way * 16, 1, way * g.w * 0.8) }, { transform: veilTransform(g) }],
    380,
    "cubic-bezier(.3,.9,.3,1)",
  );
  await clock.play($("#veil > i"), [{ transform: `translateX(${way * 100}%)` }, { transform: "none" }], 340, ease.smooth)
    .finished;
  await change(n, show);
  pushed?.cancel();
  await clock.wait(40);
  await land(show, 0);
}

/** The pile waits half a screen lower, then spreads into the fan. */
async function home(from: number, show: Show) {
  sheetPage()?.classList.add("wait");
  await clock.wait(40);
  await show.push("/");
  show.deck.spread(from < 0 || from === CONTACT ? 2 : from, innerHeight * 0.5);
  await clock.wait(440);
}

/** Plays the right sequence from the page you are on. `to` and `from` are places in `pages`, -1 is home. */
export async function play(to: number, from: number, show: Show) {
  travel.busy = true;
  show.quiet();
  try {
    if (to < 0) await home(from, show);
    else if (location.pathname !== "/") await swap(to, from, show);
    else if (to === CONTACT) {
      show.say(-1);
      await swap(to, from, show);
    } else await open(to, show);
  } finally {
    uncover();
    body().remove("gather");
    sheetPage()?.classList.remove("wait");
    document.body.style.removeProperty("--late");
    clock.reset();
    travel.busy = false;
    if (location.pathname === "/") show.deck.fan(); // the window may have changed size meanwhile
  }
}
