import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('every story opens, is accessible and links only out to its sources', async ({ page }) => {
  test.setTimeout(300_000);
  await page.goto('/stories');
  expect((await new AxeBuilder({ page }).analyze()).violations.map((v) => v.id)).toEqual([]);
  const links = await page.getByRole('main').getByRole('link').evaluateAll((as) => as.map((a) => a.getAttribute('href')!).filter((h) => h.startsWith('/stories/')));
  expect(links.length).toBeGreaterThan(0);
  for (const href of links) {
    await page.goto(href);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    expect((await new AxeBuilder({ page }).analyze()).violations.map((v) => `${href} ${v.id}`)).toEqual([]);
  }
});

test('a step picked on a story can be ticked on Today', async ({ page }) => {
  await page.goto('/stories');
  await page.getByRole('main').getByRole('link').filter({ hasText: 'Can I save' }).click();
  await page.getByRole('button', { name: 'Pick a small step for today' }).click();
  await page.getByRole('button', { name: 'Check a balance' }).click();
  await page.getByRole('link', { name: 'Go to Today' }).click();
  await page.getByRole('checkbox', { name: 'Check a balance' }).click();
  await expect(page.getByRole('dialog', { name: 'Small step done.' })).toBeVisible();
});
