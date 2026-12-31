import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/verify-kal-input');
  await expect(page.getByTestId('kal-input')).toHaveAttribute('data-ready', 'True');
});

test.afterEach(async ({ page }, info) => {
  await page.screenshot({ path: info.outputPath(`${info.title.split(' ')[1]}.png`) });
});

test('REQ-UI-110 TR-UI-001 Href creates a keyboard link unless AsChild overrides it', async ({ page }) => {
  await expect(page.locator('div[data-testid=plain]')).toBeVisible();
  await expect(page.getByTestId('anchor')).toHaveAttribute('href', '#notes');
  await expect(page.locator('button[data-testid=action]')).not.toHaveAttribute('href');
  const goal = page.getByTestId('goal');
  await goal.focus();
  await expect(goal).toBeFocused();
  await expect(goal).toHaveRole('link');
  await goal.press('Enter');
  await expect(page).toHaveURL(/\/verify-kal-input\?year=2027&quarter=1&slot=1$/);
});

test('REQ-UI-111 TR-UI-002 explicit and default binding report live values and save', async ({ page }) => {
  await page.locator('#next').pressSequentially('ordinary');
  await expect(page.getByTestId('second')).toHaveText('ordinary');
  await page.locator('#line').pressSequentially('first note');
  await expect.soft(page.getByTestId('live')).toHaveText('first note');
  await page.getByTestId('save').click();
  await expect(page.getByTestId('saved')).toHaveText('first note');
});

test('REQ-UI-115 TR-UI-006 Enter moves focus to Input and then Textarea', async ({ page }) => {
  await page.locator('#line').press('Enter');
  await expect.soft(page.locator('#next')).toBeFocused();
  await page.locator('#next').press('Enter');
  await expect(page.locator('#notes')).toBeFocused();
});

for (const name of ['Manual single', 'Manual pair', 'Quick single', 'Quick pair']) {
  test(`REQ-UI-116 TR-UI-007 ${name} trigger and named month controls`, async ({ page }) => {
    const trigger = page.getByRole('button', { name, exact: true });
    await trigger.click();
    await expect.soft(trigger).toHaveAttribute('data-testid', name, { timeout: 1000 });
    await expect.soft(trigger).toHaveAttribute('title', name, { timeout: 1000 });
    const previous = page.getByRole('button', { name: 'Previous month', exact: true });
    const next = page.getByRole('button', { name: 'Next month', exact: true });
    await expect.soft(previous).toBeVisible({ timeout: 2000 });
    await expect(next).toBeVisible();
    const month = previous.locator('+ span');
    const initial = await month.innerText();
    await next.click();
    await expect(month).not.toHaveText(initial);
    await previous.click();
    await expect(month).toHaveText(initial);
  });
}
