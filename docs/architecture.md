# Architecture

## Routes

| Route | Page in the prototype | Section id |
|---|---|---|
| `/` | `#home` | `#hero` and `#deck` |
| `/websites` | `#work` | `#p-work` |
| `/how-its-done` | `#stack` | `#p-stack` |
| `/ai-that-sees` | `#lab` | `#p-lab` |
| `/my-next-trick` | `#study` | `#p-study` |
| `/meet-the-dealer` | `#about` | `#p-about` |
| `/contact` | `#contact` | `#p-contact` |

The prototype keeps all pages in one document and shows one. Here each page is a real route, rendered inside a shell that never unmounts.

## The shell

```
app/layout.tsx            server. Fonts, metadata, the early script of the loading, <Stage>
  components/Stage.tsx    client. The wrapper <div class="stage">, owns the sequences
    Header                logo, resume and code menu, phone menu button
    Tabs                  desktop navbar, also the phone drawer
    Hero                  headline, text, GitHub and Upwork
    Deck                  five cards, two pale cards, the loading logo card
    <div id="sheet">      {children}: the current page
    Bar                   "Got an idea? Deal me in" and copy link
    EndNote, Veil
app/<route>/page.tsx      server. <section class="page pg" id="p-...">
  components/pages/*      client parts only: Reel, Eye, Steps, Greeting, Brief
```

`Hero` and `Deck` stay mounted on every route, because the cards must be there when someone comes back. Away from `/` they are hidden with the `open` class and `inert`, and the hero title is a `<div>` (the `#hero p` rules would restyle a `<p>`), so each page has exactly one `<h1>`. On inner pages the prototype uses `<h2>`: use `<h1>` and extend the `h2` selectors in `app/site.css`.

## Classes that carry state

The CSS expects these names on an ancestor.

| Class | Set by | Meaning |
|---|---|---|
| `open` | React, on `.stage`, when the route is not `/` | a page is showing |
| `talk` | React, on `.stage`, on `/contact` | the black bar is hidden |
| `show` | React, on `#sheet` and `#tabs` | visible with `open` |
| `gather`, `load`, `dealing`, `end` | sequences, on `body` | cards in a pile, loading |
| `menu` | drawer, on `body` | phone menu open |
| `down`, `egg` | scroll, on `body` | bar hidden while reading, end message |

Keep the two groups apart. A class toggled by hand on an element whose `className` React renders disappears at the next render.

A direct visit to `/websites` must be right in the server HTML, before any script runs. That is why `open` comes from `usePathname()` and not from an effect.

## Changing page

Links are real `<Link href>` so they work without the animation, in a new tab and for search engines. On a plain click, Stage takes over:

1. `event.preventDefault()`, then run the first half of the sequence until the veil covers the screen.
2. `router.push(href)`, then wait until the new page is in `#sheet`. Resolve a promise from a layout effect that watches the pathname.
3. Find the landing element of the new page (`data-land`), run the second half, uncover.

Leave modified clicks alone (Ctrl, Cmd, Shift, middle button). The browser's back and forward buttons change the pathname without a click: show the page at once, no animation.

Give every landing element `data-land`: the big screenshot on desktop and the front phone shot on phones, the first mini card, the eye, the first stair, the logo card, the contact panel.

Cards have `data-card={card.key}`: the film script looks for it.

## Positions

`Deck` measures `heroBottom` in a layout effect and calls `geometry()` then `fanPose()`. It writes `style.transform` and `zIndex` straight on the elements, because a finger drag updates them on every frame. Recalculate after `document.fonts.ready` and on resize, except while a sequence runs.

On the server there is no window. Render the cards without a position and keep the deck invisible until the first layout effect placed them, so nothing jumps.

## Traps we already fell into

- **Resize during the loading.** Phones fire `resize` while the bars move. Recalculating then puts a blue card on top of the pile. Ignore resize while `load` is set.
- **Animations left in place.** `fill: "both"` wins over styles. Write the final styles first, then cancel the animation.
- **React Strict Mode** runs effects twice in development. The loading must not play twice: guard it outside the component state.
- **Transform lists.** Two transforms blend nicely only with the same functions in the same order. Always build them with `lib/deck.ts`.
- **Hover on touch screens.** Every hover effect sits inside `@media (hover: hover)`, and pointer events check `pointerType === "mouse"`.
- **Vertical swipes.** The deck and the eye use `touch-action: pan-y`, otherwise the page cannot scroll over them.
- **`overflow: hidden` on the body.** The site never scrolls as a whole. Each page scrolls inside `#sheet`.
