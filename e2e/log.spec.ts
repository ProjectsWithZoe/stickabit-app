import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('with sample data, a payment moves the total and focus comes back', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Try with sample data' }).click();
  await expect(page.getByText('£2,700', { exact: true })).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations.map((v) => v.id)).toEqual([]);
  await page.getByRole('button', { name: 'Paid some debt', exact: true }).click();
  await page.getByRole('radio', { name: /Credit card/ }).check();
  await page.getByLabel('How much?').fill('50');
  expect((await new AxeBuilder({ page }).analyze()).violations.map((v) => v.id)).toEqual([]);
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await page.getByRole('button', { name: 'Stick it on the sheet' }).click();
  await expect(page.getByText('£2,750', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Paid some debt', exact: true })).toBeFocused();
});
