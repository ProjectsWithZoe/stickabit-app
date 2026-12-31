import { expect, type Page } from '@playwright/test';
import { dayKey } from '../src/domain/days';
import { plannedData } from '../src/domain/fixtures';

/** Saves a made-up person's data in the browser, as if they had used the app, then opens Today. */
export async function seed(page: Page) {
  await page.goto('/');
  await page.evaluate((data) => new Promise<void>((done, fail) => {
    const req = indexedDB.open('sticker-sheet', 1);
    req.onupgradeneeded = () => req.result.createObjectStore('records');
    req.onerror = () => fail(req.error);
    req.onsuccess = () => {
      const tx = req.result.transaction('records', 'readwrite');
      tx.objectStore('records').put(data, 'real');
      tx.oncomplete = () => { req.result.close(); done(); };
      tx.onerror = () => fail(tx.error);
    };
  }), plannedData(dayKey(new Date())));
  await page.reload();
  await expect(page.getByText('£2,700', { exact: true })).toBeVisible();
}
