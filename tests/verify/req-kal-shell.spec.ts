import { expect, test, Page } from '@playwright/test';

async function openShell(aPage: Page, aWidth = 402) {
  await aPage.setViewportSize({ width: aWidth, height: 844 });
  await aPage.goto('/phone-shell', { waitUntil: 'networkidle' });
  await expect(aPage.getByRole('heading', { name: 'Overview' })).toBeVisible();
  if (aWidth < 768) await expect(aPage.getByTestId('phone-menu')).toHaveCount(0);
}

async function capture(aPage: Page, aName: string) {
  await aPage.screenshot({ path: test.info().outputPath(`${aName}.png`), animations: 'disabled' });
}

test('REQ-UI-112 phone menu mounts only while open', async ({ page }) => {
  await openShell(page, 390);
  const vLink = page.getByTestId('habits-link');
  await expect(vLink).toHaveCount(0);
  await capture(page, 'TR-UI-003-closed');
  await page.getByTestId('phone-trigger').click();
  await expect(vLink).toBeVisible();
  await capture(page, 'TR-UI-003-open');
  await vLink.press('Escape');
  await expect(page.getByTestId('phone-menu')).toHaveCount(0);
});

test('REQ-UI-120 navigating on a phone dismisses the sheet', async ({ page }) => {
  await openShell(page);
  await page.getByTestId('phone-trigger').click();
  await page.getByTestId('habits-link').click();
  await expect(page.locator('h1')).toHaveText('Habits');
  await expect.soft(page.getByTestId('phone-menu')).toHaveCount(0);
  await capture(page, 'TR-UI-011');
  await expect(page.getByTestId('phone-trigger')).toBeVisible();
});

test('REQ-UI-120 opting out keeps the sheet open', async ({ page }) => {
  await openShell(page);
  await page.getByTestId('pin-sheet').check();
  await page.getByTestId('phone-trigger').click();
  await page.getByTestId('habits-link').click();
  await expect(page.locator('h1')).toHaveText('Habits');
  await expect(page.getByTestId('habits-link')).toBeVisible();
});

test('REQ-UI-120 desktop navigation preserves the expanded sidebar', async ({ page }) => {
  await openShell(page, 1024);
  await page.getByTestId('habits-link').click();
  await expect(page.locator('h1')).toHaveText('Habits');
  await expect(page.locator('aside')).toHaveAttribute('data-state', 'expanded');
});

test('REQ-UI-121 keyboard focus rings fit inside the dialog scrollport', async ({ page }) => {
  await openShell(page, 800);
  await page.getByTestId('add-habit').click();
  const vLast = page.getByTestId('habit-goal');
  await vLast.press('Shift+Tab');
  for (const vName of ['habit-name', 'habit-goal']) {
    const vField = page.getByTestId(vName);
    await expect(vField).toBeFocused();
    await capture(page, `TR-UI-012-${vName}`);
    const vEdges = await vField.evaluate(aInput => {
      const vBox = aInput.getBoundingClientRect();
      const vBody = aInput.parentElement!.getBoundingClientRect();
      return [vBox.top - vBody.top, vBody.bottom - vBox.bottom,
        vBox.left - vBody.left, vBody.right - vBox.right];
    });
    console.log(vName, 'clearance', vEdges);
    await expect(vField).toHaveCSS('box-shadow', / 2px/);
    expect.soft(Math.min(...vEdges)).toBeGreaterThanOrEqual(2);
    await vField.press('Tab');
  }
});

test('REQ-UI-122 success matches explicit tint and leaves error and default distinct', async ({ page }) => {
  await openShell(page, 1024);
  await page.getByTestId('compare-toasts').click();
  const vAlerts = page.getByRole('alert');
  await expect(vAlerts).toHaveCount(4);
  await capture(page, 'TR-UI-013');
  const vStyles = await vAlerts.evaluateAll(aItems => Object.fromEntries(aItems.map(aItem => {
    const vStyle = getComputedStyle(aItem);
    return [aItem.firstElementChild!.textContent, [vStyle.backgroundColor, vStyle.borderColor, vStyle.color]];
  })));
  console.log('toast paints', vStyles);
  expect(vStyles.Saved).toEqual(vStyles['Explicit success']);
  expect(vStyles.Saved[0]).not.toBe(vStyles.Neutral[0]);
  expect(vStyles.Saved[1]).not.toBe(vStyles.Neutral[1]);
  await expect(vAlerts.filter({ hasText: 'Failed' })).toHaveClass(/\bbg-destructive\b/);
});
