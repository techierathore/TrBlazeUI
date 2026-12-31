import { test, expect } from '@playwright/test';
import { setting } from './_settings';

test.use({ baseURL: setting('BASE_URL') || 'http://localhost:5213', viewport: { width: 1440, height: 900 } });
test.beforeEach(async ({ page }) => {
  await page.goto('/examples/controls', { waitUntil: 'networkidle' });
});

test('REQ-UI-034 TrStudio TR-017 default Cancel', async ({ page }) => {
  await page.getByRole('button', { name: 'Disconnect' }).click();
  const vConfirm = page.getByRole('button', { name: 'Confirm' });
  await expect(vConfirm).toBeVisible();
  const vCancel = page.getByRole('button', { name: 'Cancel' });
  await expect(vCancel).toBeVisible({ timeout: 2000 });
  const vBox = (await vCancel.boundingBox())!;
  expect(vBox.x + vBox.width).toBeLessThan((await vConfirm.boundingBox())!.x);
  await vCancel.click();
  await expect(vConfirm).toBeHidden();
});

for (const vMode of ['text', 'icon', 'button', 'wrapped', 'child']) {
  test(`REQ-UI-034 TrStudio TR-017 ${vMode} cancel activates once and honors PreventClose`, async ({ page }) => {
    await page.getByTestId('cancel-mode').selectOption(vMode);
    const vFooter = page.getByTestId('disconnect-footer');
    const vCancel = vFooter.getByRole('button', { name: 'Cancel', exact: true });
    const vCount = page.getByTestId('cancel-count');
    let vExpected = 0;
    for (const vPrevent of [false, true]) {
      await page.getByTestId('prevent-close').setChecked(vPrevent);
      for (const vInput of ['click', 'Enter', 'Space']) {
        if (!vPrevent || vInput === 'click') {
          await page.getByRole('button', { name: 'Disconnect', exact: true }).click();
        }
        await expect(vFooter.locator('button')).toHaveCount(2); // Cancel and Confirm only.
        await expect(vCancel).toHaveCount(1);
        await expect(vCancel).toHaveJSProperty('tabIndex', 0);
        if (vMode === 'icon' || vMode === 'wrapped') await expect(vCancel.locator('svg')).toBeVisible();
        if (vMode === 'button' || vMode === 'child') await expect(vCancel).toHaveAttribute('data-testid', 'custom-cancel');
        if (vInput === 'click') await vCancel.click();
        else {
          await vFooter.getByRole('button', { name: 'Confirm' }).focus();
          await page.keyboard.press('Shift+Tab');
          await expect(vCancel).toBeFocused();
          await page.keyboard.press(vInput);
        }
        await expect(vCount).toHaveText(String(++vExpected));
        await expect(vFooter).toBeVisible({ visible: vPrevent });
      }
    }
    await vFooter.getByRole('button', { name: 'Confirm' }).click();
    await expect(vFooter).toBeHidden();
    await expect(vCount).toHaveText(String(vExpected));
  });
}

for (const vId of ['choice', 'actions']) {
  test(`REQ-UI-105 TrStudio TR-018 ${vId} at 150%`, async ({ page }) => {
    await page.setViewportSize({ width: 900, height: 900 });
    await page.evaluate(() => document.documentElement.style.zoom = '1.5');
    await expect(page.locator('html')).toHaveCSS('zoom', '1.5');
    const vOutput = page.locator('output');
    if (vId === 'actions') await expect(vOutput).toHaveText('');
    const vTrigger = page.getByTestId(vId);
    await vTrigger.click();
    const vList = page.getByTestId(`${vId}-list`);
    await expect(vList).toBeInViewport({ ratio: 1 });
    await page.waitForTimeout(450);
    const vButton = (await vTrigger.boundingBox())!;
    const vPanel = (await vList.boundingBox())!;
    console.log(vId, vButton, vPanel);
    expect(Math.min(Math.abs(vPanel.y - vButton.y - vButton.height),
      Math.abs(vButton.y - vPanel.y - vPanel.height))).toBeLessThan(12);
    expect(vPanel.x).toBeLessThan(vButton.x + vButton.width);
    expect(vPanel.x + vPanel.width).toBeGreaterThan(vButton.x);
    if (vId === 'choice') expect(Math.abs(vPanel.width - vButton.width)).toBeLessThan(3);
    await vList.getByText(vId === 'choice' ? 'Two' : 'Close', { exact: true }).click();
    await expect(vList).toBeHidden();
    if (vId === 'choice') await expect(vTrigger).toContainText('Two');
    else await expect(vOutput).toHaveText('Close');
  });
}

test('REQ-UI-070 TrStudio TR-019 badge text gap', async ({ page }) => {
  const vGap = await page.getByTestId('status').evaluate(aBadge => {
    const vRange = document.createRange();
    vRange.selectNodeContents(Array.from(aBadge.childNodes).find(aNode => aNode.textContent?.includes('Connected'))!);
    return vRange.getBoundingClientRect().left - aBadge.querySelector('span')!.getBoundingClientRect().right;
  });
  console.log('Gap:', vGap);
  expect(vGap).toBeGreaterThanOrEqual(4);
});
