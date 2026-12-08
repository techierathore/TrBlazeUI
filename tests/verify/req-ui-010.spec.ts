// Acceptance test for REQ-UI-010 Theming & dark mode:
// "swapping theme variables restyles all components; dark mode toggles."
//
// 2026-12-04 defect: the demo's own theme.css overrides the library's :where(:root) tokens and still
// carried the pre-2.1.0 palette, so in dark mode a Destructive button drew white text on its red
// (2.77:1, under the 3:1 floor) although the library's own tokens pass. This test toggles dark mode
// through the demo's real switch and measures the Destructive button in both themes.
//
// The title starts with the checklist row id, which is how tf-verify-tests.sh maps a test to a row.
// Base URL: BASE_URL, else the demo's default http://localhost:5213.
import { setting } from './_settings';
import { test, expect, Page, Locator } from '@playwright/test';

const BASE = setting('BASE_URL') || 'http://localhost:5213';

async function open(aPage: Page, aRoute: string): Promise<void> {
  await aPage.goto(`${BASE}${aRoute}`, { waitUntil: 'networkidle' });
  await aPage.waitForTimeout(1500);
}

// Sample a CSS colour value into sRGB [r,g,b,a] by drawing it on a canvas (resolves oklch()).
async function sampleColor(aPage: Page, aColor: string): Promise<[number, number, number, number]> {
  return aPage.evaluate((aColorValue) => {
    const vCanvas = document.createElement('canvas');
    vCanvas.width = 1;
    vCanvas.height = 1;
    const vCtx = vCanvas.getContext('2d')!;
    vCtx.fillStyle = aColorValue;
    vCtx.fillRect(0, 0, 1, 1);
    return Array.from(vCtx.getImageData(0, 0, 1, 1).data) as [number, number, number, number];
  }, aColor);
}

function luminance(aR: number, aG: number, aB: number): number {
  const vChannel = (aValue: number) => {
    const vS = aValue / 255;
    return vS <= 0.03928 ? vS / 12.92 : Math.pow((vS + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * vChannel(aR) + 0.7152 * vChannel(aG) + 0.0722 * vChannel(aB);
}

async function textContrast(aPage: Page, aTarget: Locator): Promise<number> {
  const vFg = await sampleColor(aPage, await aTarget.evaluate(aNode => getComputedStyle(aNode).color));
  const vBg = await sampleColor(aPage, await aTarget.evaluate(aNode => getComputedStyle(aNode).backgroundColor));
  const vL1 = luminance(vFg[0], vFg[1], vFg[2]);
  const vL2 = luminance(vBg[0], vBg[1], vBg[2]);
  return (Math.max(vL1, vL2) + 0.05) / (Math.min(vL1, vL2) + 0.05);
}

test.describe('Theming & dark mode', () => {
  test('REQ-UI-010 dark mode toggles, restyles components and keeps Destructive text above 3:1', async ({ page }) => {
    await open(page, '/components/button');
    const vHtml = page.locator('html');
    const vButton = page.getByRole('button', { name: 'Destructive', exact: true }).first();
    await expect(vButton).toBeVisible();

    // Start from light whatever the demo remembered.
    if (await vHtml.evaluate(aNode => aNode.classList.contains('dark'))) {
      await page.getByRole('switch', { name: 'Toggle dark mode' }).first().click();
      await expect(vHtml).not.toHaveClass(/\bdark\b/);
    }
    const vLightBody = await page.locator('body').evaluate(aNode => getComputedStyle(aNode).backgroundColor);
    const vLightRatio = await textContrast(page, vButton);
    expect(vLightRatio, `light Destructive contrast ${vLightRatio.toFixed(2)}:1`).toBeGreaterThanOrEqual(3);

    // Dark mode toggles through the demo's own switch.
    await page.getByRole('switch', { name: 'Toggle dark mode' }).first().click();
    await expect(vHtml).toHaveClass(/\bdark\b/);
    await page.waitForTimeout(300);

    // Swapping the theme variables restyles the page and the component.
    const vDarkBody = await page.locator('body').evaluate(aNode => getComputedStyle(aNode).backgroundColor);
    expect(vDarkBody, 'the page background changes with the theme').not.toBe(vLightBody);
    const vDarkRatio = await textContrast(page, vButton);
    expect(vDarkRatio, `dark Destructive contrast ${vDarkRatio.toFixed(2)}:1`).toBeGreaterThanOrEqual(3);

    // Leave the demo in light mode for the next test.
    await page.getByRole('switch', { name: 'Toggle dark mode' }).first().click();
    await expect(vHtml).not.toHaveClass(/\bdark\b/);
  });
});
