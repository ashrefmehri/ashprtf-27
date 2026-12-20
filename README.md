# Achref Mehri, portfolio

My portfolio is a fan of five cards. Pick one and it opens into a full page.

![The home page: "Pick a card, any card" above five coloured cards in a fan](app/opengraph-image.png)

| Card | What is behind it |
|---|---|
| Websites | Four projects: an online store, a landing page, a carpooling app and an AI product |
| How it's done | The tools I use, from the interface to the database |
| AI that sees | An AI that reads eye photos. It is a learning prototype, not a medical device |
| My next trick | What I am learning now: twelve weeks of Python |
| Meet the dealer | Who I am |

There is also a contact page, where you pick a card and write on it.

## Stack

- **Next.js** (App Router) and **React**: every page is static, with its own address.
- **TypeScript**
- **Plain CSS**: no framework and no UI kit.
- **Web Animations API**: the cards move with the browser's own `element.animate`, without an animation library.

The site works with the keyboard and respects the reduced motion setting.

## Run it

You need Node.js 20.9 or newer.

```
git clone https://github.com/ashrefmehri/ashprtf-27.git
cd ashprtf-27
npm install
npm run dev
```

Then open http://localhost:3000. For the production version, run `npm run build`, then `npm start`.

## Where things are

| Folder | What it holds |
|---|---|
| `app/` | The pages and the stylesheet |
| `components/` | The cards, the menu and the moving parts |
| `content/site.ts` | Every word, link and colour |
| `lib/` | Card positions, timing and page transitions |
| `reference/prototype/` | The first version, in plain HTML, CSS and JavaScript |

## Licence

© 2027 Achref Mehri. All rights reserved. The fonts, Outfit and Instrument Sans, are under the SIL Open Font License.
