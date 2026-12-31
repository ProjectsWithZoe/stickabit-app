import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('a new visitor adds a debt and logs a hard day in under a minute', async ({ page }) => {
  const started = Date.now();
  await page.goto('/');
  await page.getByRole('button', { name: 'Add a debt or savings goal' }).click();
  await page.getByRole('button', { name: 'A debt', exact: true }).click();
  await page.getByLabel('Name').fill('Credit card');
  await page.getByLabel('What do you owe now?').fill('900');
  await page.getByRole('button', { name: 'Save' }).click();
  await page.getByRole('button', { name: 'Just a hard day' }).click();
  await expect(page.getByRole('dialog', { name: 'Hard days count too.' })).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations.map((v) => v.id)).toEqual([]);
  await page.getByRole('button', { name: 'Stick it on the sheet' }).click();
  await expect(page.getByRole('button', { name: /today, just a hard day/ })).toBeVisible();
  expect(Date.now() - started).toBeLessThan(60_000);
  await page.reload();
  await expect(page.getByRole('button', { name: /today, just a hard day/ })).toBeVisible();
});
