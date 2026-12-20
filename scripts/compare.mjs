// Still pictures: prototype on the left, our page in the middle, differences in red on the right.
//   npm run compare                        every page, on desktop and phone
//   npm run compare -- websites short      one page, one size
import { writeFile } from "node:fs/promises";
import pixelmatch from "pixelmatch";
import { PNG } from "pngjs";
import { NEXT, OUT, PAGES, SIZES, clean, context, pick, start } from "./shared.mjs";

const pages = pick(PAGES, Object.keys(PAGES));
const sizes = pick(SIZES, ["desktop", "phone"]);
const { browser, proto } = await start();

for (const size of sizes) {
  // reduced motion: no loading, no greeting change, so both pictures are still
  const ctx = await context(browser, SIZES[size], { reducedMotion: "reduce" });
  for (const name of pages) {
    const [route, hash] = PAGES[name];
    const shoot = async (url) => {
      const page = await ctx.newPage();
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
      await page.goto(url, { waitUntil: "load" });
      await page.evaluate(() => document.fonts.ready);
      await clean(page);
      await page.waitForTimeout(700);
      const png = PNG.sync.read(await page.screenshot());
      await page.close();
      return { png, errors };
    };
    const a = (await shoot(`${proto.url}#${hash}`)).png;
    const { png: b, errors } = await shoot(NEXT + route);
    const { width, height } = a;
    const diff = new PNG({ width, height });
    const changed = pixelmatch(a.data, b.data, diff.data, width, height, { threshold: 0.12 });
    const sheet = new PNG({ width: width * 3 + 40, height });
    sheet.data.fill(128);
    [a, b, diff].forEach((img, i) => PNG.bitblt(img, sheet, 0, 0, width, height, i * (width + 20), 0));
    const file = `${OUT}/${name}-${size}.png`;
    await writeFile(file, PNG.sync.write(sheet));
    console.log(`${((changed / (width * height)) * 100).toFixed(2).padStart(6)} % different  ${file}${errors.length ? `  ERRORS: ${errors.join(" | ").slice(0, 300)}` : ""}`);
  }
  await ctx.close();
}
await browser.close();
proto.close();
