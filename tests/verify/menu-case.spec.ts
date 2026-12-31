import { expect, test } from '@playwright/test';
import { setting } from './_settings';

const BASE = setting('BASE_URL') || 'http://localhost:5213';

test.beforeEach(async ({ page }) => {
  await page.goto(`${BASE}/menu-case/home`, { waitUntil: 'networkidle' });
});

for (const vTriggerFocus of [false, true]) {
  test(`REQ-UI-003 AstroLyfe TR-036 first click after navigation and Escape (${vTriggerFocus ? 'trigger' : 'list'} focus)`, async ({ page }) => {
    const vBar = page.getByTestId('case-bar');
    const vMenu = vBar.getByRole('menu');
    await vBar.getByText('Charts').click();
    await vMenu.getByText('Places').click();
    await expect(page).toHaveURL(/\/menu-case\/places$/);
    await expect(page.getByRole('heading', { name: 'places', exact: true })).toBeVisible();
    const vRules = vBar.getByText('Rules', { exact: true });
    await vRules.click();
    await expect(vMenu).toHaveText('Rules overview');
    if (vTriggerFocus) {
      // Reproduce the reported focus race even when the local server already moved focus.
      await vRules.focus();
      await expect(vRules).toBeFocused();
    } else {
      await expect(vMenu).toBeFocused();
    }
    await page.keyboard.press('Escape');
    await expect.soft(vMenu).toHaveCount(0);
    await vBar.getByText('Testing', { exact: true }).click();
    await expect(vMenu).toHaveText('Testing overview');
    await expect(vMenu).toBeFocused();
  });
}

test('REQ-UI-003 AstroLyfe TR-036 one click after navigation and Escape with natural focus', async ({ page }) => {
  const vBar = page.getByTestId('case-bar');
  const vMenu = vBar.getByRole('menu');
  await vBar.getByText('Charts').click();
  await vMenu.getByText('Places').click();
  await expect(page).toHaveURL(/\/menu-case\/places$/);
  await expect(page.getByRole('heading', { name: 'places', exact: true })).toBeVisible();

  // Record the actual Escape target, not a focus sample taken before or after the key.
  await page.evaluate(() => {
    document.addEventListener('keydown', aEvent => {
      if (aEvent.key !== 'Escape') return;
      const vFocus = document.activeElement;
      console.log(`TR-036 Escape focus: ${vFocus?.tagName} role=${vFocus?.getAttribute('role')}`);
    }, { capture: true, once: true });
  });
  page.on('console', aMessage => {
    if (aMessage.text().startsWith('TR-036 Escape focus:')) console.log(aMessage.text());
  });
  await vBar.getByText('Rules', { exact: true }).click();
  await expect(vMenu).toHaveText('Rules overview');
  await page.keyboard.press('Escape');
  await expect(vMenu).toHaveCount(0);
  const vTesting = vBar.getByText('Testing', { exact: true });
  await vTesting.click();
  await expect(vTesting).toHaveAttribute('data-state', 'open');
  await expect(vMenu).toHaveText('Testing overview');
});

test('REQ-UI-106 AstroLyfe TR-039 editor preview matches the read-only Markdown view', async ({ page }) => {
  const vReference = page.getByTestId('reference');
  await expect(vReference.locator('h2')).toHaveText('A heading');
  await page.getByRole('tab', { name: 'Preview' }).click();
  const vPreview = page.getByRole('tabpanel').filter({ hasText: 'First line' });
  await expect(vPreview.locator('p')).toHaveText('First line Second line');
  const vHeading = await vReference.locator('h2').evaluate(aNode => getComputedStyle(aNode).fontWeight);
  await expect.soft(vPreview.locator('h2')).toHaveCSS('font-weight', vHeading);
  await expect(vPreview.locator('[data-slot="prose"]')).toHaveJSProperty('innerHTML', await vReference.innerHTML());

  await page.getByRole('tab', { name: 'Write' }).click();
  await page.locator('[data-slot="markdown-editor"] textarea').fill('## Revised heading\n\nAlpha\nBeta  \nGamma');
  await expect(vReference.locator('h2')).toHaveText('Revised heading');
  await page.getByRole('tab', { name: 'Preview' }).click();
  const vEdited = page.getByRole('tabpanel').locator('[data-slot="prose"]');
  await expect(vEdited.locator('h2')).toHaveText('Revised heading');
  for (const vProperty of ['font-size', 'font-weight']) {
    const vExpected = await vReference.locator('h2').evaluate((aNode, aProperty) =>
      getComputedStyle(aNode).getPropertyValue(aProperty), vProperty);
    await expect(vEdited.locator('h2')).toHaveCSS(vProperty, vExpected);
  }
  await expect(vReference.locator('p')).toHaveJSProperty('innerText', 'Alpha Beta\nGamma');
  await expect(vEdited.locator('p')).toHaveJSProperty('innerText', await vReference.locator('p').innerText());
  await expect(vEdited).toHaveJSProperty('innerHTML', await vReference.innerHTML());
});
