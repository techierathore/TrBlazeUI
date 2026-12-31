import { expect, test, type Page } from '@playwright/test';
import { setting } from './_settings';

const Base = setting('BASE_URL') || 'http://localhost:5213';

function toolbar(aPage: Page, aName: string) {
  return aPage.getByRole('toolbar', { name: aName, exact: true });
}

test.beforeEach(async ({ page }) => {
  await page.goto(`${Base}/components/toolbar`, { waitUntil: 'networkidle' });
  await expect(page.getByRole('heading', { level: 1, name: 'Toolbar' })).toBeVisible();
});

/** Each example must contain a rendered toolbar, not just its documentation. */
test('REQ-UI-007 ToolbarExamples', async ({ page }) => {
  const vExamples = [
    'Basic Toolbar', 'Multiple Groups with Separators', 'Toolbar Variants',
    'Toolbar with Text Buttons', 'Toggle Buttons', 'Toolbar with Dropdowns',
    'Vertical Toolbar', 'Toolbar Button Variants', 'Disabled State',
    'Real-World Example: Document Editor Toolbar', 'Real-World Example: IDE-Style Toolbar',
  ];
  for (const vName of vExamples) {
    const vSection = page.locator('section').filter({ has: page.getByRole('heading', { name: vName, exact: true }) });
    await expect(vSection.getByRole('toolbar').first()).toBeVisible();
  }
  await expect(page.getByRole('heading', { name: 'Usage Notes' })).toBeVisible();
  await expect(toolbar(page, 'Actions with labels').getByRole('button', { name: 'Print' })).toHaveText('Print');
  await expect(toolbar(page, 'Toolbar with disabled buttons').getByRole('button', { name: 'Paste' })).toBeDisabled();
});

/** Compare actual spacing and the direction of both bars and their dividing lines. */
test('REQ-UI-007 ToolbarLayout', async ({ page }) => {
  const vDocument = toolbar(page, 'Document toolbar');
  await expect(vDocument.getByRole('group')).toHaveCount(3);
  await expect(vDocument).toHaveAttribute('aria-orientation', 'horizontal');
  await expect(vDocument.getByRole('separator').and(page.locator('[aria-orientation="vertical"]'))).toHaveCount(2);
  const vSide = toolbar(page, 'Side tools');
  await expect(vSide).toHaveAttribute('aria-orientation', 'vertical');
  await expect(vSide).toHaveCSS('flex-direction', 'column');
  await expect(vSide.getByRole('separator').and(page.locator('[aria-orientation="horizontal"]'))).toHaveCount(2);
  const vPadding = await Promise.all(['Default', 'Compact', 'Dense'].map(aName =>
    toolbar(page, `${aName} variant toolbar`).evaluate(aBar => parseFloat(getComputedStyle(aBar).paddingTop))));
  expect(vPadding[0]).toBeGreaterThan(vPadding[1]);
  expect(vPadding[1]).toBeGreaterThan(vPadding[2]);
});

/** Check the consumer's bound output in both directions as well as the ARIA state. */
test('REQ-UI-007 ToolbarActions', async ({ page }) => {
  await toolbar(page, 'File actions').getByRole('button', { name: 'New file' }).click();
  await expect(page.getByText('Last action: New file', { exact: true })).toBeVisible();
  const vBold = toolbar(page, 'Text formatting').getByRole('button', { name: 'Bold' });
  await expect(vBold).toHaveAttribute('aria-pressed', 'false');
  for (const vIsPressed of [true, false]) {
    await vBold.click();
    await expect(vBold).toHaveAttribute('aria-pressed', String(vIsPressed));
    await expect(page.getByText(vIsPressed ? 'Active: Bold' : 'Active: None', { exact: true })).toBeVisible();
  }
  const vIde = toolbar(page, 'IDE toolbar').filter({ has: page.getByRole('button', { name: 'Platform target' }) });
  await vIde.getByRole('button', { name: 'Build configuration' }).click();
  const vRelease = page.getByRole('menuitem', { name: 'Release', exact: true });
  await expect(vRelease).toBeVisible();
  await vRelease.click();
  await expect(vRelease).toBeHidden();
});
