import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const tabs = [
  { path: '/', tab: 'Today' },
  { path: '/plan', tab: 'Plan' },
  { path: '/stories', tab: 'Stories' },
];

for (const { path, tab } of tabs) {
  test(`${path} marks the ${tab} tab`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: tab })).toHaveAttribute('aria-current', 'page');
  });
}

for (const path of ['/', '/plan', '/stories', '/help', '/settings', '/privacy', '/offline', '/stories/gone']) {
  test(`${path} offers help and is accessible`, async ({ page }) => {
    await page.goto(path);
    if (path !== '/help') await expect(page.getByRole('link', { name: 'Help', exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([]);
  });
}
