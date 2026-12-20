// The picture people see when the site is shared: the home page itself, with its fan of cards.
//   npm run social      run it again when the headline or the cards change
import { writeFile } from "node:fs/promises";
import { NEXT, clean, context, start } from "./shared.mjs";

const { browser, proto } = await start();
const ctx = await context(browser, { width: 1200, height: 630 }, { reducedMotion: "reduce" });
const page = await ctx.newPage();
await page.goto(NEXT, { waitUntil: "load" });
await page.evaluate(() => document.fonts.ready);
await clean(page);
await page.addStyleTag({ content: "#get,#bar,.links{visibility:hidden}" }); // nothing to press in a picture
await page.waitForTimeout(700);
await writeFile("app/opengraph-image.png", await page.screenshot());
await browser.close();
proto.close();
