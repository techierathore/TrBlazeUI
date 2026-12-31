// Acceptance tests for the consumer feedback of 7 Dec 2026 (TR-023, TR-029 to TR-032),
// rows REQ-UI-101 to REQ-UI-105.
//
// Page: /verify-dec07. The title starts with the checklist row id (tf-verify-tests.sh).
// Base URL: BASE_URL, else the demo's default http://localhost:5213.
// REQ-UI-105 runs here in Chromium; tests/verify/tools/zoom-webkit.swift runs it in WKWebView.
import { setting } from './_settings';
import { test, expect, type Page } from '@playwright/test';

const BASE = setting('BASE_URL') || 'http://localhost:5213';

async function openPage(aPage: Page): Promise<string[]> {
  const vErrors: string[] = [];
  aPage.on('pageerror', (e) => vErrors.push(e.message));
  // The demo's own app.css is gitignored and answers 404 on a fresh machine; it is not the library's.
  aPage.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('404')) vErrors.push(m.text()); });
  await aPage.goto(`${BASE}/verify-dec07`, { waitUntil: 'networkidle' });
  await aPage.waitForSelector('[data-testid="verify-heading"]');
  await aPage.waitForTimeout(1500);
  return vErrors;
}

const titles = (aPage: Page) =>
  aPage.getByTestId('ticket-table').locator('tbody tr td:first-child').allInnerTexts();

test('REQ-UI-101 the page that cuts its own rows sorts the whole list and the table keeps its order', async ({ page }) => {
  const vErrors = await openPage(page);
  const vHeader = page.getByTestId('ticket-table').locator('th', { hasText: 'Priority' });

  await vHeader.click();
  await expect(page.getByTestId('sort-echo')).toHaveText('priority Ascending');
  // Rank order over all seven rows, first three: Low, by title.
  await expect.poll(() => titles(page)).toEqual(['Alpha', 'Delta', 'Foxtrot']);
  await expect(vHeader).toHaveAttribute('aria-sort', 'ascending');

  await vHeader.click();
  await expect(page.getByTestId('sort-echo')).toHaveText('priority Descending');
  // High first: spelled order would put Medium first.
  await expect.poll(() => titles(page)).toEqual(['Bravo', 'Echo', 'Charlie']);

  await vHeader.click();
  await expect(page.getByTestId('sort-echo')).toHaveText(/ None$/);
  await expect.poll(() => titles(page)).toEqual(['Golf', 'Foxtrot', 'Echo']);
  expect(vErrors).toEqual([]);
});

test('REQ-UI-102 the year list runs from MinDate to MaxDate and a year before 1976 can be picked', async ({ page }) => {
  const vErrors = await openPage(page);
  const vThisYear = new Date().getFullYear();

  await page.getByTestId('birth-trigger').click();
  const vYearBox = page.locator('[data-portal-content]').getByRole('combobox').nth(1);
  await expect(vYearBox).toHaveText(String(vThisYear));
  await vYearBox.click();
  const vYears = page.getByRole('option').filter({ hasText: /^\d{4}$/ });
  await expect(vYears.first()).toHaveText('1900');
  await expect(vYears.last()).toHaveText(String(vThisYear));
  await expect(vYears).toHaveCount(vThisYear - 1900 + 1);
  await page.getByRole('option', { name: '1950', exact: true }).click();
  await expect(vYearBox).toHaveText('1950');
  await expect(page.getByTestId('birth-echo')).toHaveText('');   // picking a year picks no day
  await page.locator('[data-portal-content]').getByRole('button', { name: '15', exact: true }).click();
  await page.locator('[data-portal-content]').getByRole('button', { name: 'OK', exact: true }).click();   // the day is taken on OK
  await expect(page.getByTestId('birth-echo')).toHaveText(/^1950-\d\d-15$/);
  expect(vErrors).toEqual([]);
});

test('REQ-UI-102 a calendar with no limits keeps fifty years each side and always lists the year it shows', async ({ page }) => {
  await openPage(page);
  const vThisYear = new Date().getFullYear();

  await page.getByTestId('open-calendar').getByRole('combobox').nth(1).click();
  const vYears = page.getByRole('option').filter({ hasText: /^\d{4}$/ });
  await expect(vYears).toHaveCount(101);
  await expect(vYears.first()).toHaveText(String(vThisYear - 50));
  await page.keyboard.press('Escape');
  await expect(vYears).toHaveCount(0);

  await page.getByTestId('old-calendar').getByRole('combobox').nth(1).click();
  await expect(vYears.first()).toHaveText('1850');
});

test('REQ-UI-103 only a disabled list item carries a disabled attribute', async ({ page }) => {
  await openPage(page);

  await page.locator('#pick-person').click();
  const vItems = page.getByRole('option').filter({ hasText: /Ann Lee|Bartholomew|Cy Dunn/ });
  await expect(vItems).toHaveCount(3);
  for (const vItem of await vItems.all()) {
    expect(await vItem.getAttribute('data-disabled')).toBeNull();
    expect(await vItem.getAttribute('aria-disabled')).toBeNull();
    await expect(vItem).toBeEnabled();
  }

  const vPlain = page.getByTestId('plain-command');
  await expect(vPlain.getByRole('option', { name: 'Available', exact: true })).toBeEnabled();
  const vOff = vPlain.getByRole('option', { name: 'Unavailable' });
  await expect(vOff).toHaveAttribute('aria-disabled', 'true');
  await expect(vOff).toHaveAttribute('data-disabled', 'true');
});

test('REQ-UI-104 a Combobox with AutoWidth grows to its longest item inside a 390 px window', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const vErrors = await openPage(page);

  await page.locator('#pick-person').click();
  const vLong = page.getByRole('option').filter({ hasText: 'Bartholomew' });
  await expect(vLong).toBeVisible();
  await page.waitForTimeout(500);
  const vBox = await vLong.evaluate((e) => {
    const vList = e.closest('[data-portal-content]') as HTMLElement;
    const r = vList.getBoundingClientRect();
    const t = document.getElementById('pick-person')!.getBoundingClientRect();
    return { width: r.width, left: r.left, right: r.right, trigger: t.width, itemHeight: e.getBoundingClientRect().height };
  });
  expect(vBox.width).toBeGreaterThan(vBox.trigger + 20);
  expect(vBox.itemHeight).toBeLessThan(40);   // one line
  expect(vBox.left).toBeGreaterThanOrEqual(0);
  expect(vBox.right).toBeLessThanOrEqual(390);

  await vLong.click();
  await expect(page.getByTestId('person-echo')).toHaveText('2');
  expect(vErrors).toEqual([]);
});

for (const vZoom of [1, 1.3, 0.8]) {
  for (const [vName, vTrigger, vList] of [
    ['Select', 'zoom-trigger', 'zoom-list'],
    ['Popover', 'zoom-popover-trigger', 'zoom-popover'],
  ]) {
    test(`REQ-UI-105 a ${vName} opens under its box at CSS zoom ${vZoom}`, async ({ page }) => {
      await openPage(page);
      await page.evaluate((z) => { document.documentElement.style.zoom = String(z); }, vZoom);
      await page.getByTestId(vTrigger).click();
      await expect(page.getByTestId(vList)).toBeVisible();
      await page.waitForTimeout(600);
      const vTriggerBox = (await page.getByTestId(vTrigger).boundingBox())!;
      const vListBox = (await page.getByTestId(vList).boundingBox())!;
      await test.info().attach('zoom', { body: await page.screenshot(), contentType: 'image/png' });
      expect(Math.abs(vListBox.x - vTriggerBox.x)).toBeLessThan(6);
      const vGap = vListBox.y - (vTriggerBox.y + vTriggerBox.height);
      const vGapAbove = vTriggerBox.y - (vListBox.y + vListBox.height);
      expect(Math.min(Math.abs(vGap), Math.abs(vGapAbove))).toBeLessThan(10);
    });
  }
}
