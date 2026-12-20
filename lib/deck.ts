// Where every card sits. Pure functions taken from the prototype: no DOM, no React.
// All card coordinates are in card units: a card is 380 x 480 and is scaled by `s`.
export const CARD = { w: 380, h: 480, radius: 34 } as const;

export type Stage = {
  w: number; // innerWidth
  h: number; // innerHeight
  heroBottom: number; // hero.offsetTop + hero.offsetHeight, measured, not guessed
};

export type Geometry = { w: number; h: number; slim: boolean; side: boolean; s: number; x: number; y: number; gap: number };
export type Pose = { transform: string; zIndex: number; opacity: number; front: boolean };

export const isSlim = (w: number) => w < 900;

export function geometry({ w, h, heroBottom }: Stage): Geometry {
  const slim = isSlim(w);
  const side = slim && h <= 500 && w > h; // a phone on its side: words left, cards right
  if (!slim) {
    const s = Math.min(w / 1920, h / 1000);
    return { w, h, slim, side, s, x: w / 2, gap: 344, y: Math.max(heroBottom + Math.max(34, Math.min(76, h * 0.064)), h - 250 * s - 112) };
  }
  // phones: the front card fills what is left between the words and the black bar
  const top = side ? 70 : heroBottom + Math.max(16, h * 0.03);
  const bottom = side ? h - 24 : h - 76 - Math.max(14, h * 0.022);
  const s = Math.max(0.4, Math.min(0.8, (side ? w * 0.3 : w * 0.63) / CARD.w, (bottom - top) / CARD.h));
  return { w, h, slim, side, s, x: side ? w * 0.76 : w / 2, gap: side ? 150 : 322, y: top + Math.max(0, bottom - top - CARD.h * s) / 2 };
}

/** x is the centre of the card, y its top edge. Keep this exact function list: the animations interpolate it term by term. */
export const cardTransform = (x: number, y: number, rotate: number, s: number) =>
  `translate(${x}px,${y + 240 * s}px) rotate(${rotate}deg) scale(${s}) translate(-190px,-240px)`;

// desktop: who lies on whom. AI on top, Websites over How it's done, My next trick over Meet the dealer
const OVER = [4, 2, 9, 5, 3];

/**
 * The fan. `index` 0 to 4 are the cards, -1 and 5 the pale empty cards at both ends.
 * `middle` is the card in front: always 2 on desktop, the swiped one on phones. It may be fractional while a finger drags.
 */
export function fanPose(g: Geometry, index: number, middle: number): Pose {
  const c = g.slim ? middle : 2;
  const o = index - c;
  const a = Math.abs(o);
  const far = !g.slim && a > 2;
  const sign = Math.sign(o);
  const blank = index < 0 || index > 4;
  return {
    transform: cardTransform(
      g.x + (far ? sign * 930 : o * g.gap) * g.s,
      g.y + (g.slim ? a * a * 58 : far ? 215 : a * a * 15) * g.s,
      g.slim ? o * 16 : far ? sign * 27 : o * 6,
      g.s,
    ),
    zIndex: blank ? 1 : g.slim ? 90 - Math.round(a * 10) : OVER[index],
    opacity: g.side && a > 1.4 ? 0 : 1,
    front: !g.slim || a < 0.5,
  };
}

/** All cards in one pile, the opened one on top: first move of a page transition. */
export function pilePose(g: Geometry, index: number, opened: number, dy = 0): Pose {
  const blank = index < 0 || index > 4;
  return {
    transform: cardTransform(g.w / 2, g.y + dy, 0, g.s),
    zIndex: blank ? 0 : index === opened ? 9 : 5 - Math.abs(index - opened),
    opacity: 1,
    front: index === opened,
  };
}

/** The white card of the transition, centred on the screen. Its box is CARD * s, its origin the centre. */
export const veilTransform = (g: Geometry, rotate = 0, scale = 1, dx = 0, dy = 0) =>
  `translate(${g.w / 2 - 190 * g.s + dx}px,${g.h / 2 - 240 * g.s + dy}px) rotate(${rotate}deg) scale(${scale})`;

/** Loading: the small deck in the middle of the screen. Offsets are in card units. */
export const miniScale = (h: number) => Math.min(250, h * 0.32) / CARD.h;
export const miniTransform = (w: number, h: number, dx = 0, dy = 0, rotate = 0) => {
  const s = miniScale(h);
  return cardTransform(w / 2 + dx * s, h / 2 - 14 + dy * s - 240 * s, rotate, s);
};
/** How each of the five cards, then the logo card, rests on the pile. */
export const PILE_TILT = [-5, 4, -3, 6, -7, 0];
