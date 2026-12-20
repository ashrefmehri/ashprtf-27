# Plan

One step per conversation. Paste the prompt, look at the result, commit, then start a new conversation for the next step. Tick the box when it is done.

## [x] 1. The frame and the home page, desktop

> /plan Read docs/architecture.md and docs/design.md. Build step 1 of docs/plan.md: the shell (Stage, Header with its resume menu, Tabs, Hero, Deck, Bar) and the home page on desktop, with the headline that answers the card you point at. No transitions yet: links just navigate. Pages keep their placeholder text inside #sheet.

Done when `compare -- home desktop laptop` matches, and pointing at a card or reaching it with Tab changes the headline.

## [x] 2. The home page on phones

> /plan Read docs/motion.md, part "Home". Build step 2 of docs/plan.md: the fan you swipe, the drawer menu and the header for phones.

Done when `compare -- home phone short tablet` matches, the fan follows the finger, a tap on a side card brings it forward, and the drawer closes with a tap outside, Escape or a link.

## [x] 3. Websites

> /plan Build step 3 of docs/plan.md: the /websites page, desktop and phone, with next/image. Desktop moves sideways with wheel, arrows and drag. Phones use scroll snap.

Done when `compare -- websites desktop laptop phone short` matches, all four projects can be reached with wheel, keyboard, mouse and finger, and the dots follow.

## [x] 4. The four quiet pages

> Build step 4 of docs/plan.md: /how-its-done, /ai-that-sees, /my-next-trick and /meet-the-dealer. Finish and compare one page before starting the next.

Done when compare matches for the four pages on desktop, phone and short, and the eye and the steps work with the keyboard.

## [x] 5. Contact

> Build step 5 of docs/plan.md: the /contact page. Four cards to pick from (radio buttons) and one big card to write on, which takes the colour of the picked card. The message is copied, then Upwork opens. Keep the draft in sessionStorage like the prototype, and say clearly when copying fails.

Done when compare matches on desktop, phone and short, the cards work with the arrow keys, and the copied text is exactly `contact.message(...)`.

## [x] 6. The transitions

> /plan Read docs/architecture.md, part "Changing page", docs/motion.md, and open, ready, stage, land, swap and home in reference/prototype/script.js. Build step 6 of docs/plan.md.

The hardest step. Build `open` first and film it, then `swap`, then `home`.

Done when `film -- open swap home desktop phone` matches frame by frame, a click skips any of them, back and forward work, and Ctrl+click opens a new tab.

## [x] 7. The loading

> /plan Read docs/motion.md, part "Loading", and load, deal and finale in reference/prototype/script.js. Build step 7 of docs/plan.md.

Done when `film -- loading desktop phone` matches, nothing flashes before the first card, it plays once on opening `/` and never when coming back to it, and a tap skips it.

## [x] 8. The small things

> Build step 8 of docs/plan.md: the end message, the black bar that leaves while reading on phones, the greeting, the copy link feedback. Then test every page with the keyboard only and with reduced motion, and fix what fails.

Done when everything in docs/motion.md exists, and there are no errors in the console.

## [ ] 9. Going live

> Build step 9 of docs/plan.md: metadata for every page, a social picture with the fan of cards, sitemap, robots and a 404 page in the same style ("This card is not in the deck."). Then run a production build and check Lighthouse on phone.

Before this step, Achref fills in `content/site.ts`: the real address of the site, `PHOTO` and `EMAIL`. Then push to GitHub and import the repository on Vercel.
