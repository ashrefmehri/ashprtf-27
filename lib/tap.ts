/** Call it on `pointerdown`: the rest of that tap must not swipe the fan or open what lies under it. */
export function swallowTap() {
  const rest = new AbortController();
  const swallow = (e: Event) => {
    e.stopPropagation();
    if (e.cancelable) e.preventDefault();
  };
  const opts = { capture: true, signal: rest.signal };
  addEventListener("click", swallow, opts);
  addEventListener("touchstart", (e) => e.stopPropagation(), { ...opts, passive: true });
  // the next tap or key is a new one
  setTimeout(() => {
    addEventListener("pointerdown", () => rest.abort(), opts);
    addEventListener("keydown", () => rest.abort(), opts);
  });
}
