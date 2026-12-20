import { createServer } from "node:http";
import { readFile, mkdir } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { chromium } from "playwright";

export const OUT = ".compare";
export const NEXT = process.env.NEXT_URL ?? "http://localhost:3000";

/** Our routes, and the hash of the same page in the prototype. */
export const PAGES = {
  home: ["/", "home"],
  websites: ["/websites", "work"],
  "how-its-done": ["/how-its-done", "stack"],
  "ai-that-sees": ["/ai-that-sees", "lab"],
  "my-next-trick": ["/my-next-trick", "study"],
  "meet-the-dealer": ["/meet-the-dealer", "about"],
  contact: ["/contact", "contact"],
};

/** desktop is Achref's own screen. short is an iPhone with the browser bars showing. */
export const SIZES = {
  desktop: { width: 1536, height: 818 },
  laptop: { width: 1280, height: 720 },
  phone: { width: 390, height: 844 },
  short: { width: 390, height: 664 },
  tablet: { width: 768, height: 1024 },
};

const TYPES = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".webp": "image/webp", ".woff2": "font/woff2", ".pdf": "application/pdf" };

/** Serves reference/prototype on a free port. */
export async function servePrototype() {
  const root = join(process.cwd(), "reference", "prototype");
  const server = createServer(async (req, res) => {
    const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, "");
    try {
      const body = await readFile(join(root, path || "index.html"));
      res.writeHead(200, { "content-type": TYPES[extname(path || "index.html")] ?? "application/octet-stream" }).end(body);
    } catch {
      res.writeHead(404).end();
    }
  });
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  return { url: `http://127.0.0.1:${server.address().port}/`, close: () => server.close() };
}

export async function start() {
  await mkdir(OUT, { recursive: true });
  const up = await fetch(NEXT).then(() => true, () => false);
  if (!up) {
    console.error(`Nothing answers on ${NEXT}. Run "npm run dev" in another terminal first.`);
    process.exit(1);
  }
  const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}).catch(() => {
    console.error('No browser for the screenshots. Run "npx playwright install chromium" once.');
    process.exit(1);
  });
  return { browser, proto: await servePrototype() };
}

export const context = (browser, size, extra = {}) => {
  const phone = size.width < 900;
  return browser.newContext({ viewport: size, isMobile: phone, hasTouch: phone, ...extra });
};

/** Hides the Next.js development badge, which would count as a difference. */
export const clean = (page) => page.addStyleTag({ content: "nextjs-portal{display:none!important}" }).catch(() => {});

/** The names given on the command line, or the default ones. */
export const pick = (all, fallback) => {
  const asked = process.argv.slice(2).filter((a) => a in all);
  return asked.length ? asked : fallback;
};
