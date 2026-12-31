import { expect, test, type Locator } from '@playwright/test';
import { setting } from './_settings';

test.beforeEach(async ({ page }) => {
  await page.goto(`${setting('BASE_URL') || 'http://localhost:5213'}/verify-editor-case`);
  await expect(page.getByTestId('ready')).toBeVisible();
});

async function expectAligned(aInput: Locator) {
  await expect.poll(() => aInput.evaluate((aNode: HTMLTextAreaElement) => {
    const vGutter = aNode.closest('[data-slot=code-editor-body]')!
      .querySelector<HTMLElement>('[data-slot=code-editor-gutter]')!;
    const vStyle = getComputedStyle(aNode);
    const vHeight = parseFloat(vStyle.lineHeight);
    const vStart = aNode.getBoundingClientRect().top + parseFloat(vStyle.paddingTop) - aNode.scrollTop;
    const vTop = aNode.getBoundingClientRect().top;
    const vFirst = Math.ceil((vTop - vStart) / vHeight);
    const vEnd = Math.min(Math.floor((vTop + aNode.clientHeight - vStart) / vHeight), 320);
    if (vGutter.clientHeight !== aNode.clientHeight || vFirst >= vEnd) return false;
    for (let vIndex = vFirst; vIndex < vEnd; vIndex++) {
      const vLine = vGutter.children[vIndex];
      if (vLine?.textContent !== String(vIndex + 1) ||
        Math.abs(vLine.getBoundingClientRect().top - vStart - vIndex * vHeight) >= 1) return false;
    }
    return true;
  })).toBe(true);
}

test('REQ-UI-022 gutter follows Rows and CSS height while scrolled', async ({ page }) => {
  const vInput = page.locator('#source');
  await expectAligned(vInput);
  await vInput.evaluate((aNode: HTMLTextAreaElement) => { aNode.scrollTop = aNode.scrollHeight; });
  await expectAligned(vInput);
  await page.getByTestId('rows').click();
  await expect(vInput).toHaveAttribute('rows', '12');
  await expectAligned(vInput);
  await page.getByTestId('css-height').click();
  await expect(vInput).toHaveCSS('height', '600px');
  await expectAligned(vInput);
  await vInput.evaluate((aNode: HTMLTextAreaElement) => { aNode.scrollTop = 2047; });
  await expectAligned(vInput);
  await page.getByTestId('css-height').click();
  await expect(vInput).not.toHaveCSS('height', '600px');
  await expectAligned(vInput);
});

for (const vSize of ['Rows', '600px']) {
  test(`REQ-UI-022 Chatur TR-031 ${vSize} reveals line 300 and places a collapsed caret at column four`, async ({ page }) => {
    const vInput = page.locator('#source');
    if (vSize === '600px') {
      await page.getByTestId('css-height').click();
      await expect(vInput).toHaveCSS('height', '600px');
    }
    await page.getByTestId('jump').click();
    await expect(vInput).toBeFocused();
    await expect.poll(() => vInput.evaluate((aNode: HTMLTextAreaElement) => {
      const vOffset = aNode.value.indexOf('Line 300') + 3;
      const vHeight = parseFloat(getComputedStyle(aNode).lineHeight);
      const vTop = 299 * vHeight + parseFloat(getComputedStyle(aNode).paddingTop) - aNode.scrollTop;
      return aNode.selectionStart === vOffset && aNode.selectionEnd === vOffset &&
        vTop >= 0 && vTop + vHeight <= aNode.clientHeight;
    })).toBe(true);
    await expect(page.locator('[data-slot=code-editor-gutter] > div').nth(299)).toBeInViewport();
    await expectAligned(vInput);
  });
}

for (const action of ['blur', 'switch', 'dispose']) {
  test(`REQ-UI-022 Chatur TR-032 ${action} delivers the last edit once to the original file`, async ({ page }) => {
    const input = page.locator('#source');
    await input.fill('draft');
    await input.fill('revised');
    const second = page.getByTestId('files').getByRole('button', { name: 'Second.txt', exact: true });
    // Programmatic activation switches/removes the control without relying on a preceding blur.
    if (action === 'blur') await input.blur();
    if (action === 'switch') await second.evaluate(node => node.click());
    if (action === 'dispose') await page.getByTestId('close-editor').evaluate(node => node.click());
    await expect(page.getByTestId('saved')).toHaveText('1:a:revised', { timeout: 1500 });
    if (action === 'dispose') await expect(input).toHaveCount(0);
    if (action === 'blur') await second.click();
    if (action !== 'dispose') await expect(input).toHaveValue('Other file');
    // Cross the original timer deadline to detect a second, late delivery.
    await page.waitForTimeout(2600);
    await expect(page.getByTestId('other')).toHaveText('Other file');
    await expect(page.getByTestId('saved')).toHaveText('1:a:revised');
  });
}

test('REQ-UI-022 Chatur TR-034 dot defaults before the name and can follow it', async ({ page }) => {
  for (const id of ['files', 'trailing']) {
    const strip = page.getByTestId(id);
    const label = strip.locator('[data-tab-id=a] [data-slot=editor-tab-label]');
    await expect(label).toHaveAccessibleName(/First.txt.*unsaved changes/);
    await expect(strip.locator('[data-slot=editor-tab-dirty]')).toHaveCount(1);
    const after = await label.evaluate(node =>
      node.querySelector('[data-slot=editor-tab-dirty]')!.getBoundingClientRect().left >
      node.querySelector('.truncate')!.getBoundingClientRect().right);
    expect(after).toBe(id === 'trailing');
  }
});
