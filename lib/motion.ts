// One clock for every sequence, so that a tap can skip it and reduced motion can cancel it.
export const ease = {
  out: "cubic-bezier(.23,1,.32,1)", // things that arrive
  inOut: "cubic-bezier(.77,0,.175,1)", // things that move across the screen
  smooth: "cubic-bezier(.65,0,.15,1)", // the page transition
  settle: "cubic-bezier(.6,0,.2,1)", // the pile becoming the fan
  back: "cubic-bezier(.3,1.5,.5,1)", // the white card tilting
  pop: "cubic-bezier(.3,1.35,.5,1)", // the black label landing
  drawer: "cubic-bezier(.32,.72,0,1)", // the phone menu
} as const;

export class Clock {
  /** 1 is normal speed. 0.65 plays a sequence faster. */
  pace = 1;
  private rushing = false;
  private wake = () => {};

  private get still() {
    return this.rushing || matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  ms(duration: number) {
    return this.still ? 1 : duration * this.pace;
  }

  wait(duration: number) {
    return new Promise<void>((resolve) => {
      const id = setTimeout(resolve, this.ms(duration));
      this.wake = () => {
        clearTimeout(id);
        resolve();
      };
    });
  }

  /** fill is "both": cancel the animation when the sequence ends, after the final styles are in place. */
  play(el: Element, keyframes: Keyframe[], duration: number, easing: string = ease.inOut, delay = 0) {
    return el.animate(keyframes, { duration: this.ms(duration), delay: this.still ? 0 : delay * this.pace, easing, fill: "both" });
  }

  /** Jump to the end of the running sequence. */
  hurry() {
    if (this.rushing) return;
    this.rushing = true;
    this.wake();
    for (const a of document.getAnimations()) {
      try {
        a.finish();
      } catch {
        // endless animations cannot finish
      }
    }
  }

  reset() {
    this.rushing = false;
    this.pace = 1;
  }
}
