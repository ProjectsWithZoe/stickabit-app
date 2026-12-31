# Sticker Sheet

A free UK web app for people paying off debt and building savings. Log one small thing a day and it earns a sticker. Everything stays on your device.

The name is a placeholder. It lives in `src/config.ts`.

## Run it

Needs Node 22.22.2 or newer.

```bash
npm install
npm run dev        # http://localhost:3000
```

## Check it

```bash
npm run typecheck
npm run lint
npm test
npm run build && npm run e2e
```

The first `npm run e2e` needs a browser: `npx playwright install chromium`, or set `PW_CHROMIUM` to one you have.
