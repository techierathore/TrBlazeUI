import { expect, test } from '@playwright/test';
import { setting } from './_settings';

const base = setting('BASE_URL') || 'http://localhost:5213';

test.beforeEach(async ({ page }) => {
  await page.goto(`${base}/verify-multi`, { waitUntil: 'networkidle' });
});

test('REQ-UI-002 AstroLyfe TR-038 modal list opens and commits multiple choices', async ({ page }) => {
  await page.getByRole('button', { name: 'Choose colours' }).click();
  const dialog = page.getByRole('dialog');
  const trigger = dialog.getByRole('combobox');
  await trigger.click();
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator(`#${await trigger.getAttribute('aria-controls')}`)).toBeVisible();
  for (const colour of ['Blue', 'Green']) {
    await page.getByRole('option').filter({ hasText: colour }).click();
  }
  await expect(dialog.getByTestId('selection')).toHaveText('Blue, Green');
  await expect(dialog).toBeVisible();
});

test('REQ-UI-002 AstroLyfe TR-041 external label activates trigger and AriaLabel names it', async ({ page }) => {
  await page.getByRole('button', { name: 'Choose colours' }).click();
  await expect.soft(page.getByRole('dialog').getByRole('combobox')).toHaveAccessibleName('Pick colours');
  await page.reload({ waitUntil: 'networkidle' });
  const trigger = page.getByTestId('narrow').getByRole('combobox');
  await expect(trigger).toHaveAccessibleName('Topics');
  await page.locator('label[for="topics"]').click();
  await expect(page.getByRole('listbox')).toBeVisible();
});

test('REQ-UI-002 AstroLyfe TR-041 long tag wraps inside the narrow field', async ({ page }) => {
  const field = page.getByTestId('narrow');
  await expect(field.getByText(/^A very long/).first()).toBeVisible();
  expect(await field.evaluate(aField => aField.scrollWidth <= aField.clientWidth)).toBe(true);
});

for (const vId of ['topics', 'explicit', 'custom', 'growing', 'matched', 'both']) {
  test(`REQ-UI-002 AstroLyfe TR-041 ${vId}: list width and entire long option`, async ({ page }) => {
    for (const vWidth of [1280, 390]) {
      await page.setViewportSize({ width: vWidth, height: 844 });
      const vTrigger = page.locator(`#${vId}`);
      await vTrigger.click();
      const vPanel = page.locator(`#${vId}-content`);
      await expect(vPanel).toBeInViewport({ ratio: 1 });
      await expect(vPanel.getByRole('textbox')).toBeFocused();
      const vTriggerWidth = (await vTrigger.boundingBox())!.width;
      expect(vTriggerWidth).toBeLessThanOrEqual(190);
      const vPanelWidth = (await vPanel.boundingBox())!.width;
      if (vId === 'growing') {
        expect(vPanelWidth).toBeGreaterThan(300);
        expect(vPanelWidth).toBeLessThanOrEqual(vWidth - 16);
      } else {
        const vExpected = ['matched', 'both'].includes(vId) ? vTriggerWidth : vId === 'custom' ? 256 : 300;
        expect(vPanelWidth).toBeCloseTo(vExpected, 0);
      }
      const vOption = vPanel.getByRole('option').filter({ hasText: 'A very long' });
      const vLabel = vOption.getByText(/^A very long/);
      await expect(vLabel).toBeInViewport({ ratio: 1 });
      expect(await vLabel.evaluate(aNode => aNode.scrollWidth <= aNode.clientWidth &&
        aNode.scrollHeight <= aNode.clientHeight)).toBe(true);
      expect(await vOption.evaluate(aNode => aNode.scrollWidth <= aNode.clientWidth)).toBe(true);
      if (vId === 'growing' && vWidth === 1280) {
        expect((await vOption.boundingBox())!.height).toBeLessThan(45);
      }
      await page.keyboard.press('Escape');
      await expect(vPanel).toBeHidden();
    }
  });
}

test('REQ-UI-002 AstroLyfe TR-041 independent remove and clear buttons', async ({ page }) => {
  const field = page.getByTestId('narrow');
  await expect(field.locator('button button')).toHaveCount(0);
  await field.getByRole('button', { name: 'Remove Blue' }).click();
  await expect(field.getByRole('button', { name: 'Remove Blue' })).toHaveCount(0);
  await field.getByRole('button', { name: 'Clear all' }).click();
  await expect(field.getByText('Select items...')).toBeVisible();
  await expect(field.getByRole('combobox')).toHaveAttribute('aria-expanded', 'false');
});
