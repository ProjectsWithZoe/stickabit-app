# CLAUDE.md

Guidance for Claude when working in this repository. Update it in the same commit as any change it describes.

## What this is

A static Next.js site (`output: 'export'`, no server) for people in the UK paying off debt and saving. The design is in `docs/superpowers/specs/`, the build plan in `docs/superpowers/plans/`.

## Rules that must hold

- Personal data never leaves the browser. No analytics, and no requests to other sites at runtime.
- Never recommend a debt option, say which debt to pay first, or match a story to someone's own debts. This keeps the app clear of regulated debt advice.
- No streaks, no mention of missed days, no blame, no red warnings.
- A Help link is on every screen, closing screens included.
- Amounts are whole pence. Interest is never calculated.
- The research files (`r-*-posts-only-*.md`) contain other people's posts and usernames. Never commit, quote or copy from them.
- Contrast at least 4.5:1, targets at least 44px, text at least 13px, full keyboard use.

## Layout

- `src/domain`: pure rules. No React, no storage.
- `src/data`: saving on the device.
- `src/ui`: shared pieces in the sticker look, each with a CSS module. Colours come from the tokens in `src/app/globals.css`.
- `src/features`: one folder per screen. `src/app` holds thin routes.
- `content/stories`: story files. Only `"status": "ready"` ones are built, and a build with none stops. Never mark one ready, or set `adviserChecked`, unless a person says it has been checked. `lastChecked` is the day they checked it.
- `scripts/make-sw.mjs`: runs after each build and writes `out/sw.js` from `sw.template.js`, so the site opens offline. A new version takes over once the old one is closed.
- `src/config.ts`: app name and help contacts, with the date the numbers were read.

## Commands

`npm run dev:drafts`, `npm test`, `npm run typecheck`, `npm run lint`, `npm run build:drafts && npm run e2e`

The `:drafts` versions show draft stories. Use plain `npm run build` for the public site.

TypeScript stays on 6.0 and ESLint on 9 until `eslint-config-next` supports newer ones.
