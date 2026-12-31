# Sticker Sheet

A free UK web app for people paying off debt and building savings. Log one small thing a day and it earns a sticker. Everything stays on your device, with no account and no tracking.

The name is a placeholder. It lives in `src/config.ts`.

## Run it

Needs Node 22.22.2 or newer.

```bash
npm install
npm run dev:drafts     # http://localhost:3000, with the draft stories showing
```

## Stories

Each story is a file in `content/stories`, all with the same sections. The first 15 are made-up examples. The rest are reworded, rounded summaries of posts people shared online. [How to add more](content/stories/README.md). All start as drafts. When one has been read and checked, set `"status": "ready"` and `"lastChecked"` to that day. Set `"adviserChecked": true` only if an adviser really read it.

`npm run build` includes ready stories only, and stops if there are none. `npm run build:drafts` includes them all, for reading.

## Check it

```bash
npm run typecheck
npm run lint
npm test
npm run check:stories
npm run build:drafts && npm run e2e
```

The first `npm run e2e` needs a browser: `npx playwright install chromium`, or set `PW_CHROMIUM` to one you have.

## Put it online

`npm run build` writes a plain website to `out/`. Any static host can serve it, as long as `/plan` opens `plan.html` and `sw.js` is not cached for long. `npm start` serves `out/` on your own computer at http://localhost:4173.

Before a public launch: find sources for the 22 draft stories or leave them out, check the help numbers in `src/config.ts` again, confirm the reading of the FCA guidance in the design document, and choose a name.
