# Motion

Timings in milliseconds, easings from `lib/motion.ts`. Function names are those of `reference/prototype/script.js`: read the function before porting it.

A click, Enter, Space or Escape during any sequence jumps to its end (`hurry`). With reduced motion every duration becomes 1 and the loading does not exist.

## A card opens (`open`, `ready`, `stage`, `land`)

1. The other cards slide under the chosen one: 260, class `gather`.
2. Everything dips a little, then the page flies up and the card stops in the middle of the screen: 380, `smooth`. Deck +14px then to the centre, hero +16px then up 80% of the height and 1.25 times bigger, header up 170px, bar down 150px.
3. The room takes the colour of the card while the card turns white: 260.
4. The white card tilts to 11 degrees: 230, `back`. Pause 60.
5. It becomes the main element of the page: size, place, colour and corners, 440, `smooth`. The colour behind fades in 380, the other elements rise from below with a 55 delay between them (`.d`, `--i`).
6. The content of that element fades in: 240.

Speed: first time 1 on desktop and 0.68 on phones, then 0.65 and 0.55.

## Page to page (`swap`)

The colour of the next page comes in from the side you are heading to (right if it comes later in the menu): 340, `smooth`. The white card arrives from the same side: 380. The old page moves 12% the other way. Then steps 4 to 6. Contact always uses this one, with a black card.

## Back home (`home`)

The pile waits half a screen lower, then spreads into the fan: 460. No veil. On phones the card of the page you left is in front.

## Loading (`load`, `deal`, `finale`)

Plays when the site is opened on `/`. Not when coming back to `/`, not on other routes.

1. Five cards fall one by one from above, 175 apart, 460 each, `out`. They show their names. The logo card lands last.
2. If fonts and pictures are not ready, the logo card taps the pile until they are. Never longer than 5 seconds.
3. The logo card shrinks into the header logo: 640, `settle`. Its purple and yellow cards then open behind it.
4. The pile becomes the fan: 760, `settle`, 34 more for each step away from the middle.
5. First line at 260, black label at 400 with `pop`, text at 470, buttons at 540, bar at 480. On phones all of these wait 170 more, so the logo does not fly over the headline.

A small script before the content adds `load` to the body, otherwise the finished page flashes first. See `node_modules/next/dist/docs/app/guides/preventing-flash-before-hydration.md`.

## Home

- **Pointing at a card** (mouse or keyboard): the card rises 18px, the number rolls up into an arrow, the headline becomes the title of that page and its label takes the colour of the card. Delay 40 in, 160 out.
- **Phones:** the fan follows the finger, with resistance at both ends (0.3), then settles in 420, `out`. More than half a step, or a flick faster than 0.25px per ms, changes the card. Tapping a side card brings it to the front, tapping the front card opens it.
- **Lean:** 0.9 and 6 seconds after the loading, the fan leans by 0.34 and returns, until the first swipe.

## Pages

- **Websites, desktop:** the wheel moves the row sideways, smoothed by 14% per frame. Arrow keys jump from project to project, the mouse can drag. The dots in the navbar follow.
- **Websites, phones:** native scroll snap sideways, each project scrolls down by itself. On the first visit the row moves 46px and returns, as a hint.
- **AI that sees:** the line follows the pointer. A hidden range input does the same for the keyboard.
- **My next trick:** one step per wheel move, 320 between two steps. Arrow keys and clicks too.
- **Meet the dealer:** the greeting changes every 2.4 seconds.
- **Contact:** picking a card lifts it 12px and straightens it, 280, `out`. The big card changes colour in 280 and lands again from 14px lower and 2.4 degrees, 380, `back`.
- **Black bar, phones:** leaves when reading down, returns when scrolling up or at the end.
- **End message:** two scrolls with nowhere to go show it for 2.8 seconds.
