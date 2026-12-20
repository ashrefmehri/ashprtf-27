// Moving pictures: slows everything down, takes 12 frames, prototype on the top rows, ours below.
//   npm run film -- loading
//   npm run film -- open phone       a card opens into its page
//   npm run film -- swap             from one page to the next, with the menu
//   npm run film -- home             back to the fan
import { NEXT, OUT, SIZES, clean, context, pick, start } from "./shared.mjs";

const SLOW = 6;
const FRAMES = 12;
const card = { proto: '.card[href="#work"]', ours: '[data-card="websites"]' };
const moves = {
  loading: { length: 3000, from: { proto: "", ours: "/" }, loading: true },
  open: { length: 2300, from: { proto: "", ours: "/" }, click: card },
  swap: { length: 1500, from: { proto: "#work", ours: "/websites" }, click: { proto: '#tabs a[href="#stack"]', ours: '#tabs a[href="/how-its-done"]' } },
  home: { length: 1000, from: { proto: "#work", ours: "/websites" }, click: { proto: ".logo", ours: ".logo" } },
};

const { browser, proto } = await start();
for (const size of pick(SIZES, ["desktop"])) {
  for (const name of pick(moves, ["open"])) {
    const move = moves[name];
    const rows = [];
    for (const side of ["proto", "ours"]) {
      const ctx = await context(browser, SIZES[size]);
      const page = await ctx.newPage();
      const cdp = await ctx.newCDPSession(page);
      const slow = async () => {
        await cdp.send("Animation.enable");
        await cdp.send("Animation.setPlaybackRate", { playbackRate: 1 / SLOW });
      };
      const slowTimers = `(() => { const real = window.setTimeout; window.setTimeout = (f, t, ...a) => real(f, (t || 0) * ${SLOW}, ...a); })()`;
      const url = (side === "proto" ? proto.url : NEXT) + move.from[side];
      if (move.loading) {
        await page.addInitScript(slowTimers);
        await slow();
        await page.goto(url, { waitUntil: "commit" });
        await slow();
      } else {
        await page.goto(url, { waitUntil: "load" });
        await clean(page);
        await page.waitForTimeout(3600); // the loading is over
        await page.evaluate(slowTimers);
        await slow();
        const target = await page.$(move.click[side]);
        if (!target) {
          console.log(`${name}: ${side} has no ${move.click[side]} yet`);
          await ctx.close();
          continue;
        }
        await target.evaluate((el) => el.click());
      }
      const t0 = Date.now();
      const shots = [];
      for (let i = 0; i < FRAMES; i++) {
        const left = t0 + (i * move.length * SLOW) / (FRAMES - 1) - Date.now();
        if (left > 0) await new Promise((r) => setTimeout(r, left));
        shots.push((await page.screenshot({ type: "jpeg", quality: 70 })).toString("base64"));
      }
      rows.push({ side, shots });
      await ctx.close();
    }
    const phone = SIZES[size].width < 900;
    const cols = phone ? 12 : 6;
    const page = await browser.newPage({ viewport: { width: 1800, height: 600 } });
    await page.setContent(
      `<body style="margin:0;background:#888;font:600 18px sans-serif">${rows
        .map((r) => `<p style="margin:10px">${r.side === "proto" ? "Prototype" : "Ours"}</p><div style="display:grid;grid-template-columns:repeat(${cols},1fr);gap:6px">${r.shots.map((s) => `<img style="width:100%;display:block" src="data:image/jpeg;base64,${s}">`).join("")}</div>`)
        .join("")}</body>`,
    );
    const file = `${OUT}/film-${name}-${size}.png`;
    await page.screenshot({ path: file, fullPage: true });
    await page.close();
    console.log(file);
  }
}
await browser.close();
proto.close();
