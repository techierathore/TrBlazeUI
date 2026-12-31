import { test, expect } from '@playwright/test';
import { setting } from './_settings';

for (const vName of ['WASM_URL', 'AUTO_URL', 'BASE_URL']) {
  test(`REQ-UI-119 ${vName} first PIN cannot race the focus module`, async ({ page }, aInfo) => {
    const vBase = new URL(setting(vName)).origin;
    await page.route('**/*', async aRoute => {
      const vUrl = new URL(aRoute.request().url());
      if (vUrl.origin !== vBase) return aRoute.abort();
      if (vUrl.pathname.endsWith('/input-otp.js')) {
        // Simulate a cold asset cache, not a delay between keystrokes.
        await new Promise(aResolve => setTimeout(aResolve, 1800));
      }
      await aRoute.continue();
    });
    await page.goto(`${vBase}/components/input-otp`, { waitUntil: 'domcontentloaded' });
    const vGroup = page.getByTestId('otp-retry');
    await vGroup.locator('input').first().click({ timeout: 20000 });
    await page.keyboard.type('2468');
    await expect.soft(vGroup).toContainText('Code: 2468 · Completed: 1');
    await vGroup.screenshot({ path: aInfo.outputPath(`${vName}.png`) });
  });
}
