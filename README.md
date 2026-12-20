# Achref's portfolio, starter for Claude Code

## Start

1. Unzip, open the folder `achref-portfolio` in VS Code, then in the terminal:

   ```
   npm install
   npx playwright install chromium
   git init
   git add .
   git commit -m "Start"
   npm run dev
   ```

2. Open http://localhost:3000: you see plain text. That is normal, the pages are not built yet.
3. To see the goal, run `npx serve reference/prototype` in a second terminal.
4. Open Claude Code in VS Code and paste the first prompt of `docs/plan.md`.

## What is inside

| Folder | What it is |
|---|---|
| `CLAUDE.md` | The rules. Claude Code reads it at the start of every conversation |
| `docs/` | The plan, the architecture, the motion and the design decisions |
| `reference/prototype/` | The working original. The goal |
| `app/site.css` | The whole look, already here |
| `content/site.ts` | All words, links and colours |
| `lib/` | Card positions and timing, checked against the prototype |
| `scripts/` | Take pictures of both versions so Claude Code can compare them |
| `.claude/skills/match/` | Type `/match websites` to compare a page and fix it |

## Habits that help

- One step, one conversation. Start a new one with `/clear`.
- Start big steps with `/plan` and read the plan before saying yes.
- Commit after each step. If a step goes wrong, you can go back.
- Show problems with a screenshot instead of describing them.

## To fill in

In `content/site.ts`: `PHOTO`, `EMAIL` and the real address of the site.

Fonts: Outfit and Instrument Sans, both under the SIL Open Font License.
