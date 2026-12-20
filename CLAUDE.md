@AGENTS.md

# Achref's portfolio

A one-screen portfolio: five coloured cards in a fan, each one opens into a full page. The design is finished and approved. The job is to rebuild it in Next.js so that nobody can tell the difference, with real routes, real HTML and clean code.

## The reference decides

`reference/prototype/` is the working original in plain HTML, CSS and JS. When a document, a habit or good taste disagrees with it, the prototype wins. Open the part you are building before you write it.

- Do not redesign, restyle, reword or "improve" anything. If something looks wrong, say so and ask.
- Never edit `reference/`.
- The look is already in `app/site.css` with the same class names and ids as the prototype. Reuse them. Write the markup that fits the CSS, not new CSS for new markup.
- Words, links and colours live in `content/site.ts`. Never hardcode them in a component.
- Card positions live in `lib/deck.ts`, timing in `lib/motion.ts`. Both are already checked against the prototype. Do not recalculate them.

## Commands

- `npm run dev` starts the site on port 3000. Compare and film need it running.
- `npm run compare -- websites desktop phone` puts prototype, our page and the differences side by side in `.compare/`.
- `npm run film -- open phone` does the same for a movement: `loading`, `open`, `swap`, `home`.
- `npm run typecheck`, `npm run lint`, `npm run build`.

## Done means seen

A task is finished only when you ran compare (and film if something moves), opened the pictures with the Read tool, fixed what differs, and typecheck, lint and build pass. Look at desktop, phone and short. The percentage is a hint: an almost empty page also scores low, so trust the picture.

## Stack

Next.js App Router, TypeScript, React, plain CSS. Every page is static.

- No Tailwind, no Motion or GSAP, no UI kit. The CSS is written and the animations use the browser's own `element.animate`. Ask before adding any dependency.
- Pages are Server Components. Only what moves or listens is a Client Component.
- `cacheComponents` stays off (reason in `next.config.ts`).

## Read when you need it

- `docs/plan.md`: the steps, in order. Do one step at a time and stop at its end.
- `docs/architecture.md`: components, routes and state. Read before steps 1, 2, 6 and 7.
- `docs/motion.md`: every sequence with its timing. Read before steps 2, 6, 7 and 8.
- `docs/design.md`: decisions Achref already made. Read before touching anything visual.

## Working with Achref

He wants results, not long explanations. Answer in simple English: what changed, what to look at, what is left. Never invent facts about him, his clients or his numbers. The eye AI is a learning prototype and must always be described as not a medical device.
