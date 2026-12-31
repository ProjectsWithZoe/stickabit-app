import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { seed } from './seed';

const paths = ['/', '/plan', '/stories', '/stories/gambled-it', '/stories/uneven-income-ten-debts', '/help', '/settings', '/privacy'];
const violations = async (page: Page) => (await new AxeBuilder({ page }).analyze()).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`);

test('nothing is asked of any other site', async ({ page }) => {
  const elsewhere: string[] = [];
  const counted: string[] = [];
  page.on('request', (r) => {
    if (!/^(http:\/\/localhost:4173|blob:|data:)/.test(r.url())) elsewhere.push(r.url());
    if (new URL(r.url()).pathname.startsWith('/_vercel/insights')) counted.push(new URL(r.url()).pathname);
  });
  await seed(page);
  for (const path of paths) await page.goto(path);
  await page.waitForLoadState('networkidle');
  expect(elsewhere).toEqual([]);
  // Vercel Web Analytics loads from the site's own address. Here no host answers, so nothing is counted.
  expect(counted).toContain('/_vercel/insights/script.js');
});

test('no screen scrolls sideways at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  const sideways = () => page.evaluate(() => {
    const wide = [...document.querySelectorAll('main *, nav *, dialog *')].filter((e) => {
      const r = e.getBoundingClientRect();
      return r.width > 1 && getComputedStyle(e).clipPath === 'none' && (r.right > innerWidth + 1 || r.left < -1);
    });
    return { page: document.scrollingElement!.scrollWidth, wide: wide.map((e) => e.className || e.tagName) };
  });
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Add a debt or savings goal' })).toBeVisible();
  expect(await sideways()).toEqual({ page: 320, wide: [] });
  await seed(page);
  for (const path of paths) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    if (path === '/') await expect(page.getByText('£2,700', { exact: true })).toBeVisible();
    expect(await sideways(), path).toEqual({ page: 320, wide: [] });
  }
});

test('every dialog is accessible', async ({ page }) => {
  await seed(page);
  const open = async (name: string | RegExp, exact = true) => {
    await page.getByRole('button', { name, exact }).click();
    expect(await violations(page), String(name)).toEqual([]);
  };
  const close = () => page.getByRole('button', { name: 'Close' }).click();
  await open(/, today$/);
  await close();
  await open(/^Credit card/);
  await open('Update balance');
  await close();
  await open('Add a debt or savings goal');
  await open('A debt');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  expect(await violations(page)).toEqual([]);
  await close();
  await page.getByRole('link', { name: 'Plan' }).click();
  await open('Change my numbers');
  await close();
  await open(/^Rainy day/);
  await open('Take money out');
});

test('a first visit works by keyboard alone', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Add a debt or savings goal' })).toBeVisible();
  const reach = async (name: string | RegExp, role: 'button' | 'link' | 'textbox' = 'button') => {
    const target = page.getByRole(role, { name, exact: typeof name === 'string' });
    for (let i = 0; i < 60; i++) {
      if (await target.evaluate((e) => e === document.activeElement).catch(() => false)) return;
      await page.keyboard.press('Tab');
    }
    throw new Error(`Could not reach ${name}`);
  };
  const press = async (name: string | RegExp) => { await reach(name); await page.keyboard.press('Enter'); };
  await press('Add a debt or savings goal');
  await press('A debt');
  await reach('Name', 'textbox');
  await page.keyboard.type('Credit card');
  await reach('What do you owe now?', 'textbox');
  await page.keyboard.type('900');
  await page.keyboard.press('Enter');
  await press('Paid some debt');
  await reach('How much?', 'textbox');
  await page.keyboard.type('50');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog', { name: '£50 paid.' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByRole('button', { name: /^Credit card/ })).toContainText('£850 left');
});

test('two tabs keep both logs', async ({ page, context }) => {
  await seed(page);
  const other = await context.newPage();
  await seed(other);
  await Promise.all([page, other].map((p) => p.getByRole('button', { name: 'Skipped a spend', exact: true }).click()));
  await page.getByRole('button', { name: 'Stick it on the sheet' }).click();
  await page.getByRole('button', { name: /, today, skipped a spend$/ }).click();
  await expect(page.getByRole('dialog').getByRole('listitem')).toHaveCount(2);
});
