import { test, expect } from '@playwright/test';
import { setting } from './_settings';
import { checkPlacement } from './_placement';
test.use({ baseURL: setting('BASE_URL') || 'http://localhost:5213' });

for (const vOffline of [false, true]) {
test.describe(vOffline ? 'fallback placement' : 'normal placement', () => {
checkPlacement(vOffline);
test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 950, height: 546 });
});

for (const vSample of ['edge', 'matched']) {
  test(`REQ-UI-108 right edge popover width: ${vSample}`, async ({ page }) => {
    await page.goto(`/examples/short-filter?sample=${vSample}`, { waitUntil: 'networkidle' });
    const vTrigger = page.getByRole('button', { name: 'Filter options' });
    await vTrigger.click();
    const vPortal = page.locator('[data-portal-content]').filter({ hasText: 'Filter choices' });
    const vPanel = vPortal.getByRole('group');
    await expect(vPanel).toBeInViewport({ ratio: 1 });
    await expect(vPortal).toHaveAttribute('data-placement-engine', vOffline ? 'fallback' : 'local');
    const vAnchor = (await vTrigger.boundingBox())!;
    expect(vAnchor.x + vAnchor.width).toBeCloseTo(942, 0);
    await expect.poll(async () => {
      const vBox = (await vPanel.boundingBox())!;
      return [vBox.width, vBox.x + vBox.width, vBox.y - vAnchor.y - vAnchor.height].map(Math.round);
    }).toEqual([vSample === 'edge' ? 288 : Math.round(vAnchor.width), 942, 4]);
  });
}

for (const vId of ['topics', 'custom', 'growing', 'matched']) {
  test(`REQ-UI-002 right edge MultiSelect width: ${vId}`, async ({ page }) => {
    await page.goto('/verify-multi', { waitUntil: 'networkidle' });
    const vTrigger = page.locator(`#${vId}`);
    await vTrigger.evaluate(aButton => {
      // The field border adds one pixel outside the actual combobox anchor.
      Object.assign(aButton.parentElement!.style, { position: 'fixed', top: '50px', right: '7px', width: '190px' });
    });
    await vTrigger.click();
    const vPanel = page.locator(`#${vId}-content`);
    const vPortal = page.locator('[data-portal-content]').filter({ has: vPanel });
    await expect(vPanel.getByRole('textbox')).toBeFocused();
    await expect(vPanel).toBeInViewport({ ratio: 1 });
    await expect(vPortal).toHaveAttribute('data-placement-engine', vOffline ? 'fallback' : 'local');
    const vAnchor = (await vTrigger.boundingBox())!;
    const vBox = (await vPanel.boundingBox())!;
    expect(vAnchor.x + vAnchor.width).toBeCloseTo(942, 0);
    if (vId === 'growing') expect(vBox.width).toBeGreaterThan(300);
    else expect(vBox.width).toBeCloseTo(vId === 'matched' ? vAnchor.width : vId === 'custom' ? 256 : 300, 0);
    expect(vBox.x + vBox.width).toBeCloseTo(942, 0);
    expect(vBox.y - vAnchor.y - vAnchor.height).toBeCloseTo(4, 0);
    await expect(vPanel.getByRole('option').filter({ hasText: 'A very long' })).toBeInViewport({ ratio: 1 });
  });
}

for (const vSample of ['default', 'overlap']) {
  test(`REQ-UI-108 short window popover: ${vSample}`, async ({ page }) => {
    await page.goto(`/examples/short-filter?sample=${vSample}`, { waitUntil: 'networkidle' });
    const vTrigger = page.getByRole('button', { name: 'Filter options' });
    await vTrigger.click();
    const vPanel = page.locator('[data-portal-content]').filter({ hasText: 'This panel' });
    await expect(vPanel).toBeInViewport();
    const vAnchor = (await vTrigger.boundingBox())!;
    if (vSample === 'default') {
      const vBox = (await vPanel.boundingBox())!;
      expect(vBox.y >= vAnchor.y + vAnchor.height || vBox.y + vBox.height <= vAnchor.y).toBe(true);
    } else {
      await expect(vPanel).toBeInViewport({ ratio: 1 });
      expect((await vPanel.boundingBox())!.y).toBeLessThan(vAnchor.y);
    }
  });
}

test('REQ-UI-109 short range filter keeps actions in reach', async ({ page }) => {
  await page.goto('/examples/short-filter?sample=range', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Select date range' }).click();
  const vCancel = page.getByRole('button', { name: 'Cancel', exact: true });
  await expect(page.getByRole('button', { name: 'Apply', exact: true })).toBeInViewport({ ratio: 1 });
  await expect(vCancel).toBeInViewport({ ratio: 1 });
  await vCancel.click();
  await expect(vCancel).toBeHidden();
});

test('REQ-UI-108 short To filter', async ({ page }) => {
  await page.goto('/examples/short-filter', { waitUntil: 'networkidle' });
  const vTrigger = page.locator('section button[aria-haspopup=true]');
  await vTrigger.click();
  const vOk = page.getByRole('button', { name: 'OK', exact: true });
  const vCancel = page.getByRole('button', { name: 'Cancel', exact: true });
  const vDay = page.locator('button').filter({ hasText: /^30$/ }).last();
  await expect(vOk).toBeVisible();
  await page.waitForTimeout(400);
  console.log('Trigger, day, OK, Cancel:', await Promise.all([vTrigger,vDay,vOk,vCancel].map(aItem => aItem.boundingBox())));
  await page.screenshot({ path: `tests/.artifacts/filter${vOffline ? '-offline' : ''}.png` });
  expect((await vTrigger.boundingBox())!.y).toBeCloseTo(180, 0);
  for (const vItem of [vDay,vOk,vCancel]) await expect(vItem).toBeInViewport({ ratio: 1, timeout: 1500 });
  await vDay.click();
  await vOk.click();
  await expect(page.locator('section output')).toHaveText('2026-11-30');
  await vTrigger.click();
  await page.locator('button').filter({ hasText: /^15$/ }).click();
  await vCancel.click();
  await expect(vCancel).toBeHidden();
  await expect(page.locator('section output')).toHaveText('2026-11-30');
});
});
}
