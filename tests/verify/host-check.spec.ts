import { test, expect } from '@playwright/test';
import { setting } from './_settings';

for (const vHost of ['WASM_URL','AUTO_URL']) {
  test(`${vHost} rapid entry, mobile links and editor interop`, async ({page}) => {
    test.setTimeout(90000);
    const vBase = setting(vHost);
    await page.route('**/*', aRoute => new URL(aRoute.request().url()).origin === vBase ? aRoute.continue() : aRoute.abort());
    await page.goto(`${vBase}/components/input-otp`,{waitUntil:'networkidle'});
    const vCode = page.getByTestId('otp-retry');
    await vCode.locator('input').first().click();
    await page.keyboard.type('2468');
    await expect(vCode).toContainText('Code: 2468 · Completed: 1');
    await vCode.getByRole('button').click();
    await expect(vCode.locator('input').last()).toHaveValue('');
    await page.goto(`${vBase}/verify-kal-input`,{waitUntil:'networkidle'});
    await page.locator('#line').fill('Hello');
    await expect(page.getByTestId('live')).toHaveText('Hello');
    await page.locator('#line').press('Enter');
    await expect(page.locator('#next')).toBeFocused();
    await page.goto(`${vBase}/verify-editor-case`,{waitUntil:'networkidle'});
    await page.getByTestId('select-stop').click();
    await expect(page.getByTestId('caret-line')).toHaveText('300');
    await page.setViewportSize({width:402,height:844});
    await page.goto(`${vBase}/phone-shell`,{waitUntil:'networkidle'});
    await page.getByTestId('phone-trigger').click();
    await page.getByTestId('habits-link').click();
    await expect(page.locator('h1')).toHaveText('Habits');
    await expect(page.getByTestId('phone-menu')).toHaveCount(0);
  });
}
