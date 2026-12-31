import { expect, test, type Page } from '@playwright/test';
import { setting } from './_settings';

const Hosts = [
  { name: 'Server', url: setting('BASE_URL'), marker: /<!--Blazor:\s*\{[^}]*"type":"server"/ },
  { name: 'Wasm', url: setting('WASM_URL'), marker: /<script[^>]+src="[^"]*blazor\.webassembly\.js"/ },
  { name: 'Auto', url: setting('AUTO_URL'), marker: /<!--Blazor:\s*\{[^}]*"type":"auto"/ },
];

/** A prerendered page is not interactive yet. Retry only an idempotent command. */
async function confirmInteractiveAsync(aPage: Page) {
  const vFiles = aPage.getByRole('toolbar', { name: 'File actions', exact: true });
  await expect(vFiles).toBeVisible({ timeout: 60000 });
  await expect(async () => {
    await vFiles.getByRole('button', { name: 'New file' }).click({ timeout: 3000 });
    await expect(aPage.getByText('Last action: New file', { exact: true })).toBeVisible({ timeout: 2000 });
  }).toPass({ timeout: 20000 });
}

/** Check real navigation replacement rather than just the switch's own checked state. */
async function checkLayoutAsync(aPage: Page, aIsHorizontal: boolean) {
  const vNav = aPage.locator('header nav').getByRole('link', { name: 'Architecture' });
  const vManager = aPage.getByRole('toolbar', { name: 'Document manager toolbar' });
  await expect(aPage.getByLabel('Toggle layout mode')).toHaveAttribute('aria-checked', String(aIsHorizontal));
  await expect(vNav).toBeVisible({ visible: aIsHorizontal });
  await expect(vManager).toBeVisible({ visible: aIsHorizontal });
  await expect(aPage.getByRole('link', { name: 'Architecture', exact: true })).toBeVisible();
}

for (const vHost of Hosts) {
  test(`REQ-UI-011 ${vHost.name}LayoutRoundTrip`, async ({ page }) => {
    test.setTimeout(120000);
    await page.setViewportSize({ width: 1600, height: 1000 });
    const vResponse = await page.goto(`${vHost.url}/components/toolbar`, { waitUntil: 'domcontentloaded' });
    expect(vResponse?.ok()).toBe(true);
    expect(await vResponse!.text(), vHost.name).toMatch(vHost.marker);
    await confirmInteractiveAsync(page);
    await checkLayoutAsync(page, false);
    for (const vIsHorizontal of [true, false]) {
      await page.getByLabel('Toggle layout mode').click();
      await checkLayoutAsync(page, vIsHorizontal);
      const vFiles = page.getByRole('toolbar', { name: 'File actions', exact: true });
      const vAction = vIsHorizontal ? 'Open file' : 'Save';
      await vFiles.getByRole('button', { name: vAction, exact: true }).click();
      await expect(page.getByText(`Last action: ${vAction}`, { exact: true })).toBeVisible();
    }
  });
}
