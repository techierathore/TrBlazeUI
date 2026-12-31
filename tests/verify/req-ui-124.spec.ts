import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/verify-editor-case');
  await expect(page.getByTestId('ready')).toBeVisible();
  await expect(page.locator('[data-slot=code-editor-body]')).toHaveAttribute('style', /visible-height/);
});

test('REQ-UI-124 gutter activation reports the logical line and updates markers', async ({ page }, aInfo) => {
  const vGutter = page.locator('[data-slot=code-editor-gutter]');
  await page.screenshot({ path: aInfo.outputPath('editor.png') });
  await vGutter.locator(':scope > div').nth(3).click();
  await expect(page.getByTestId('gutter-line')).toHaveText('4');
  const vButton = vGutter.getByRole('button', { name: 'Line 4: Breakpoint', exact: true });
  await expect(vButton).toHaveAttribute('title', 'Breakpoint');
  await vButton.press('Enter');
  await expect(vGutter.getByRole('button', { name: 'Line 4', exact: true })).toBeVisible();
  await expect(page.getByTestId('saved')).toBeEmpty();
});

test('REQ-UI-124 marker kinds and tooltips survive scrolling to a stopped breakpoint', async ({ page }, aInfo) => {
  const vGutter = page.locator('[data-slot=code-editor-gutter]');
  await expect(vGutter.locator('[data-kind=breakpoint]').first()).toHaveAttribute('title', 'Breakpoint');
  await expect(vGutter.locator('[data-kind=unbound]')).toHaveAttribute('title', 'Not bound');
  await page.getByTestId('select-stop').click();
  const vStop = vGutter.locator('[data-kind=stopped]');
  await expect(vStop).toHaveAttribute('title', 'Stopped here');
  await expect(vStop).toBeInViewport();
  await expect(vGutter.getByRole('button', { name: 'Line 300: Breakpoint, Stopped here' })).toBeInViewport();
  await expect(page.getByTestId('caret-line')).toHaveText('300');
  const vInput = page.locator('#source');
  await expect(vInput).toBeFocused();
  expect(await vInput.evaluate((aInput: HTMLTextAreaElement) =>
    aInput.value.slice(aInput.selectionStart, aInput.selectionEnd))).toBe('Line 300');
  await page.screenshot({ path: aInfo.outputPath('selected.png') });
  await vStop.click();
  await expect(page.getByTestId('gutter-line')).toHaveText('300');
  await expect(vStop).toBeInViewport();
  await expect(vGutter.getByRole('button', { name: 'Line 300: Stopped here' })).toBeVisible();
});

test('REQ-UI-124 caret binding tracks jumps, keyboard, mouse and edits without replacing text', async ({ page }) => {
  const vInput = page.locator('#source');
  const vLine = page.getByTestId('caret-line');
  await page.getByTestId('jump').click();
  await expect(vLine).toHaveText('300');
  await vInput.press('ArrowDown');
  await expect(vLine).toHaveText('301');
  await vInput.press('Enter');
  await expect(vLine).toHaveText('302');
  await vInput.fill('first\nsecond\nthird\n');
  await expect(vLine).toHaveText('4');
  await vInput.click({ position: { x: 20, y: 35 } });
  await expect(vLine).toHaveText('2');
  await expect(vInput).toHaveValue('first\nsecond\nthird\n');
  await page.getByTestId('select-stop').click();
  await expect(vLine).toHaveText('4');
  expect(await vInput.evaluate((aInput: HTMLTextAreaElement) =>
    aInput.selectionStart === aInput.value.length && aInput.selectionEnd === aInput.value.length)).toBe(true);
});
