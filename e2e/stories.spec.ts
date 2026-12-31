import { readdirSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const PARTS = 4;

/** Every story's address, taken from the list after opening all of it. */
async function allStories(page: Page) {
  await page.goto('/stories');
  const links = page.getByRole('main').getByRole('link').filter({ has: page.getByRole('heading', { level: 2 }) });
  const total = Number.parseInt((await page.getByRole('status').textContent())!, 10);
  const more = page.getByRole('button', { name: 'Show more' });
  while (await links.count() < total) {
    const before = await links.count();
    await more.click();
    await expect.poll(() => links.count()).toBeGreaterThan(before);
  }
  await expect(more).toHaveCount(0);
  return links.evaluateAll((as) => as.map((a) => a.getAttribute('href')!));
}

test('the whole list can be opened, has every story once and stays accessible', async ({ page }) => {
  const built = readdirSync('out/stories').filter((f) => f.endsWith('.html')).map((f) => `/stories/${f.slice(0, -5)}`);
  expect((await allStories(page)).sort()).toEqual(built.sort());
  expect((await new AxeBuilder({ page }).analyze()).violations.map((v) => v.id)).toEqual([]);
});

for (let part = 0; part < PARTS; part++) {
  test(`every story opens and is accessible, part ${part + 1} of ${PARTS}`, async ({ page }) => {
    test.setTimeout(300_000);
    const links = (await allStories(page)).filter((_, i) => i % PARTS === part);
    for (const href of links) {
      await page.goto(href);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      expect((await new AxeBuilder({ page }).analyze()).violations.map((v) => `${href} ${v.id}`)).toEqual([]);
    }
  });
}

test('a step picked on a story can be ticked on Today', async ({ page }) => {
  await page.goto('/stories');
  await page.getByRole('main').getByRole('link').filter({ hasText: 'Can I save' }).click();
  await page.getByRole('button', { name: 'Pick a small step for today' }).click();
  await page.getByRole('button', { name: 'Check a balance' }).click();
  await page.getByRole('link', { name: 'Go to Today' }).click();
  await page.getByRole('checkbox', { name: 'Check a balance' }).click();
  await expect(page.getByRole('dialog', { name: 'Small step done.' })).toBeVisible();
});
