# CLAUDE.md

Guidance for Claude when working in this repository. Update it in the same commit as any change it describes.

## What this is

A static Next.js site (`output: 'export'`, no server) for people in the UK paying off debt and saving. The design is in `docs/superpowers/specs/`, the build plan in `docs/superpowers/plans/`.

## Rules that must hold

- Personal data never leaves the browser. No requests to other sites at runtime. The one exception to "no analytics" is Vercel Web Analytics, added at Zoe's request on 31 Dec 2026. It counts page visits from the site's own address (`/_vercel/insights`), runs only in production builds, and must never be sent amounts, names or anything typed in. The Privacy page says what it records.
- Never recommend a debt option, say which debt to pay first, or match a story to someone's own debts. This keeps the app clear of regulated debt advice.
- No streaks, no mention of missed days, no blame, no red warnings.
- A Help link is on every screen, closing screens included.
- Amounts are whole pence. Interest is never calculated.
- The research files (`r-*-posts-only-*`, Markdown or JSON) contain other people's posts and usernames. Never commit, quote or copy from them. Stories may be reworded, rounded summaries of them only, at Zoe's request on 31 Dec 2026.
- Stories hold money facts and decisions only. No feelings, mood or health in any section. The support block, the Help page and "Just a hard day" are safety features and stay.
- Contrast at least 4.5:1, targets at least 44px, text at least 13px, full keyboard use.

## Layout

- `src/domain`: pure rules. No React, no storage.
- `src/data`: saving on the device. The database and channel are still called `sticker-sheet`, the app's first name, and everything is saved under the key `real`. Do not rename them, or saved data is lost. There is no sample data (removed on 31 Dec 2026). An old `sample` record from an earlier version is deleted when data is replaced or deleted.
- `src/domain/fixtures.ts`: made-up data for tests only. `e2e/seed.ts` puts it in the browser for the e2e tests.
- `src/ui`: shared pieces in the sticker look, each with a CSS module. Colours come from the tokens in `src/app/globals.css`.
- `src/features`: one folder per screen. `src/app` holds thin routes.
- `content/stories`: story files, one per story, all with the same sections. `README.md` there explains each one, and `content/story-template.json` is a blank to copy. `scripts/story-rules.mjs` holds the checks. Only `"status": "ready"` ones are built, and a build with none stops. Never mark one ready, or set `adviserChecked`, unless a person says it has been checked. Zoe approved all 258 on 31 Dec 2026. That was not an adviser check, so `adviserChecked` is false on every one. 237 are ready, and the README lists the 21 still waiting for a source. A source for another country, or for one US state, says so in its title. `lastChecked` is the day a story was approved and its sources read. The list shows UK stories first, then `null`, then US and other, by `order` within each. The order is the same for everyone and never uses their own numbers.
- `scripts/make-sw.mjs`: runs after each build and writes `out/sw.js` from `sw.template.js`, so the site opens offline. A first visit saves the main screens and the story list, not the stories. Each story is saved when it is opened, and "Delete everything" in Settings removes the saved ones. A new version takes over once the old one is closed.
- `public/logo.svg`: the full logo. `public/icon-192.png`, `public/icon-512.png`, `public/icon-maskable.png` and `src/app/apple-icon.png` are exports of it, so change them together. `src/app/icon.svg` is a simpler drawing for the browser tab.
- `src/config.ts`: app name (Stickabit, chosen by Zoe on 31 Dec 2026, with the sticker sheet logo) and help contacts, with the date the numbers were read.

## Commands

`npm run dev:drafts`, `npm test`, `npm run typecheck`, `npm run lint`, `npm run check:stories`, `npm run build:drafts && npm run e2e`

The `:drafts` versions show draft stories. Use plain `npm run build` for the public site.

TypeScript stays on 6.0 and ESLint on 9 until `eslint-config-next` supports newer ones.
