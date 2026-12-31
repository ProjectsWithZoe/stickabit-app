import { cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { serve } from '../scripts/serve-out.mjs';
import { writeServiceWorker } from '../scripts/make-sw.mjs';

const ready = (page: Page) => page.evaluate(() => navigator.serviceWorker.ready.then((r) => new Promise<void>((done) => (r.active!.state === 'activated' ? done() : r.active!.addEventListener('statechange', () => done())))));

const saved = (page: Page) => page.evaluate(async () => {
  const names = (await caches.keys()).filter((k) => k.startsWith('stories-'));
  return (await Promise.all(names.map(async (k) => (await (await caches.open(k)).keys()).map((r) => new URL(r.url).pathname)))).flat();
});

test('after one visit, every screen and an opened story work offline, and a log survives a reload', async ({ page, context }) => {
  await page.goto('/');
  await ready(page);
  await page.goto('/stories/save-in-debt');
  await expect.poll(() => saved(page)).toEqual(['/stories/save-in-debt']);
  await context.setOffline(true);
  for (const path of ['/plan', '/stories', '/stories/save-in-debt', '/help', '/settings', '/privacy', '/']) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    expect(new URL(page.url()).pathname).toBe(path);
  }
  await page.getByRole('button', { name: 'Add a debt or savings goal' }).click();
  await page.getByRole('button', { name: 'A debt', exact: true }).click();
  await page.getByLabel('Name').fill('Card');
  await page.getByLabel('What do you owe now?').fill('500');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await page.getByRole('link', { name: 'Stories' }).click();
  await expect(page.getByRole('heading', { name: 'People like me' })).toBeVisible();
  await page.getByRole('link', { name: 'Today', exact: true }).click();
  await page.getByRole('button', { name: 'Just a hard day', exact: true }).click();
  await page.getByRole('button', { name: 'Stick it on the sheet' }).click();
  await page.reload();
  await expect(page.getByRole('button', { name: /today, just a hard day/ })).toBeVisible();
});

test('a story opened from the list is saved, and one not opened yet says why it cannot open offline', async ({ page, context }) => {
  await page.goto('/stories');
  await ready(page);
  const links = page.getByRole('main').getByRole('link').filter({ has: page.getByRole('heading', { level: 2 }) });
  const title = (await links.first().getByRole('heading').textContent())!;
  const other = (await links.nth(1).getAttribute('href'))!;
  await links.first().click();
  await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
  await expect.poll(async () => (await saved(page)).length).toBe(1);
  await page.goto('/stories');
  await context.setOffline(true);
  await links.first().click();
  await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
  await page.goto(other);
  await expect(page.getByRole('heading', { level: 1, name: 'No connection' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Help', exact: true })).toBeVisible();
});

test('the first download leaves the stories out and stays small', () => {
  const list: string[] = JSON.parse(readFileSync('out/sw.js', 'utf8').match(/const FILES = (\[.*\]);/)![1]!);
  expect(list).toEqual(expect.arrayContaining(['/', '/plan', '/stories', '/help', '/settings', '/privacy', '/offline']));
  expect(list.filter((f) => /^\/stories\/(?!__next)/.test(f))).toEqual([]);
  const size = list.reduce((sum, f) => sum + statSync(['', '.html', '/index.html'].map((end) => `out${f}${end}`).find((p) => existsSync(p) && statSync(p).isFile())!).size, 0);
  expect(size).toBeLessThan(2_500_000);
});

test('deleting everything also removes the saved stories', async ({ page }) => {
  await page.goto('/stories/save-in-debt');
  await ready(page);
  await expect.poll(async () => (await saved(page)).length).toBe(1);
  await page.goto('/settings');
  await page.getByRole('button', { name: 'Delete everything' }).click();
  await page.getByRole('button', { name: 'Yes, delete everything' }).click();
  await expect(page.getByRole('status')).toHaveText('Everything is deleted from this device.');
  expect(await saved(page)).toEqual([]);
});

test('a new version replaces the old one on the next visit, saved stories included', async ({ context }) => {
  const dir = mkdtempSync(join(tmpdir(), 'site-'));
  cpSync('out', dir, { recursive: true });
  const server = await serve(dir, 0);
  const url = `http://localhost:${server.port}/help`;
  try {
    const first = await context.newPage();
    await first.goto(url);
    await ready(first);
    const story = `http://localhost:${server.port}/stories/save-in-debt`;
    await first.goto(story);
    await expect.poll(async () => (await saved(first)).length).toBe(1);
    await first.goto(url);
    for (const [name, from, to] of [['help.html', '116 123', '999 999'], ['stories/save-in-debt.html', 'Ask yourself', 'Ask again']] as const) {
      const file = join(dir, name);
      writeFileSync(file, readFileSync(file, 'utf8').replaceAll(from, to));
    }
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
    const names = await second.evaluate(() => caches.keys());
    expect(names.map((n) => n.replace(/-.*/, '')).sort()).toEqual(['site', 'stories']);
    expect(new Set(names.map((n) => n.replace(/.*-/, ''))).size).toBe(1);
    await context.setOffline(true);
    expect(await second.goto(story).then((r) => r!.text())).toContain('Ask again');
  } finally {
    server.close();
  }
});

test('the app can be installed', async ({ page, request }) => {
  await page.goto('/');
  const href = await page.locator('link[rel=manifest]').getAttribute('href');
  const manifest = await (await request.get(href!)).json();
  expect(manifest).toMatchObject({ name: 'Stickabit', display: 'standalone', start_url: '/' });
  for (const icon of manifest.icons) expect((await request.get(icon.src)).ok()).toBe(true);
  expect(readdirSync('out')).toContain('sw.js');
});
