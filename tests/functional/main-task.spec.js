import { test, expect } from '@playwright/test';

async function tabTo(page, locator) {
  for (let i = 0; i < 100; i += 1) {
    if (await locator.evaluate((el) => el === document.activeElement)) return;
    await page.keyboard.press('Tab');
  }
  throw new Error('not reachable by keyboard');
}

test.beforeEach(({ page }) => page.route('https://openrouter.ai/**', (r) => r.fulfill({ json: { data: [] }, headers: { 'access-control-allow-origin': '*' } }))); // tabbing may pass the assistant

test('paste, follow a fix, raise the score and pin it by keyboard', async ({ page }) => {
  await page.goto('./#/');
  const box = page.getByLabel('Your README, in Markdown');
  await tabTo(page, box);
  await page.keyboard.type('# Tool\n\nA small tool that sorts the receipts I scan each month.');
  const points = page.locator('.count strong');
  await expect(points).toBeVisible();
  const before = Number(await points.textContent());
  await tabTo(page, page.getByRole('button', { name: /The stack is named/ }));
  await page.keyboard.press('Enter');
  await expect(box).toBeFocused();
  await page.keyboard.press('Control+End');
  await page.keyboard.type('\n\n## Stack\n\nPython.');
  await expect.poll(async () => Number(await points.textContent())).toBe(before + 4);
  await tabTo(page, page.getByLabel('Project name'));
  await page.keyboard.type('Tool');
  await page.keyboard.press('Enter');
  await expect(page.getByText('Saved to My Three.')).toBeVisible();
});
