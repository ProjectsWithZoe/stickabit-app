import { cpSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { serve } from '../scripts/serve-out.mjs';
import { writeServiceWorker } from '../scripts/make-sw.mjs';

const ready = (page: Page) => page.evaluate(() => navigator.serviceWorker.ready.then((r) => new Promise<void>((done) => (r.active!.state === 'activated' ? done() : r.active!.addEventListener('statechange', () => done())))));

test('after one visit, everything opens offline and a log survives a reload', async ({ page, context }) => {
  await page.goto('/');
  await ready(page);
  await context.setOffline(true);
  for (const path of ['/plan', '/stories', '/stories/save-in-debt', '/help', '/settings', '/privacy', '/']) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  }
  await page.getByRole('button', { name: 'Try with sample data' }).click();
  await page.getByRole('link', { name: 'Stories' }).click();
  await expect(page.getByRole('heading', { name: 'People like me' })).toBeVisible();
  await page.getByRole('link', { name: 'Today', exact: true }).click();
  await page.getByRole('button', { name: 'Just a hard day', exact: true }).click();
  await page.getByRole('button', { name: 'Stick it on the sheet' }).click();
  await page.reload();
  await expect(page.getByRole('button', { name: /today, just a hard day/ })).toBeVisible();
});

test('a new version replaces the old one on the next visit', async ({ context }) => {
  const dir = mkdtempSync(join(tmpdir(), 'site-'));
  cpSync('out', dir, { recursive: true });
  const server = await serve(dir, 0);
  const url = `http://localhost:${server.port}/help`;
  try {
    const first = await context.newPage();
    await first.goto(url);
    await ready(first);
    const file = join(dir, 'help.html');
    writeFileSync(file, readFileSync(file, 'utf8').replaceAll('116 123', '999 999'));
    writeServiceWorker(dir);
    await first.reload();
    await first.evaluate(async () => {
      const r = (await navigator.serviceWorker.getRegistration())!;
      await r.update();
      const next = r.installing ?? r.waiting;
      if (next && next.state !== 'installed') await new Promise<void>((done) => next.addEventListener('statechange', () => { if (next.state === 'installed') done(); }));
    });
    await first.close();
    const second = await context.newPage();
    await expect(async () => {
      const page = await context.newPage();
      const html = await page.goto(url).then((r) => r!.text());
      await page.close();
      expect(html).toContain('999 999');
    }).toPass({ timeout: 8000 });
    await second.goto(url);
    await ready(second);
    expect(await second.evaluate(async () => (await caches.keys()).length)).toBe(1);
  } finally {
    server.close();
  }
});

test('the app can be installed', async ({ page, request }) => {
  await page.goto('/');
  const href = await page.locator('link[rel=manifest]').getAttribute('href');
  const manifest = await (await request.get(href!)).json();
  expect(manifest).toMatchObject({ name: 'Sticker Sheet', display: 'standalone', start_url: '/' });
  for (const icon of manifest.icons) expect((await request.get(icon.src)).ok()).toBe(true);
  expect(readdirSync('out')).toContain('sw.js');
});
