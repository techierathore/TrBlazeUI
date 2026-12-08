// Acceptance tests for AstroLyfe TR-033 (DataTable keeps its header when no row matches) and TR-034
// (a switched-on Switch keeps its thumb inside its track), on /verify-astrolyfe-tr033.
// Base URL: BASE_URL, else the demo's default http://localhost:5213.
import { setting } from './_settings';
import { test, expect, Page } from '@playwright/test';

const BASE = setting('BASE_URL') || 'http://localhost:5213';

async function open(aPage: Page): Promise<void> {
  await aPage.goto(`${BASE}/verify-astrolyfe-tr033`, { waitUntil: 'networkidle' });
  await aPage.waitForTimeout(1500);
}

test('REQ-UI-005 TR-033 a filter that matches nothing keeps the header and its search box', async ({ page }) => {
  await open(page);
  const vGrid = page.getByTestId('rule-grid');
  await expect(vGrid.locator('tbody tr')).toHaveCount(3);
  await page.getByTestId('field-filter').pressSequentially('no such rule');
  await expect(vGrid.locator('[data-slot="datatable-empty-row"]')).toHaveCount(1);
  await expect(vGrid.locator('thead th')).toHaveCount(5);
  await expect(page.getByTestId('field-filter')).toBeVisible();
  await expect(page.getByTestId('field-filter')).toHaveValue('no such rule');
  await expect(vGrid.locator('[data-slot="datatable-empty-cell"]')).toHaveAttribute('colspan', '5');
  await expect(vGrid.locator('[data-slot="datatable-empty-cell"]')).toContainText('No results found');
});

test('REQ-UI-005 TR-033 clearing the search box brings the rows back', async ({ page }) => {
  await open(page);
  const vFilter = page.getByTestId('field-filter');
  await vFilter.pressSequentially('zzz');
  await expect(page.locator('[data-slot="datatable-empty-row"]')).toHaveCount(1);
  await vFilter.fill('');
  await vFilter.dispatchEvent('input');
  await expect(page.getByTestId('rule-grid').locator('tbody tr')).toHaveCount(3);
  await expect(page.locator('[data-slot="datatable-empty-row"]')).toHaveCount(0);
});

/** Every switch's track and thumb boxes, and how far its content runs past its inner width. */
async function switchBoxes(aPage: Page) {
  return aPage.evaluate(() => [...document.querySelectorAll<HTMLElement>('[data-testid="rule-grid"] button[role="switch"]')].map((aRoot) => {
    const vThumb = aRoot.firstElementChild as HTMLElement;
    const vTrack = aRoot.getBoundingClientRect();
    const vBox = vThumb.getBoundingClientRect();
    return {
      id: aRoot.dataset.testid, checked: aRoot.getAttribute('aria-checked'),
      trackLeft: vTrack.left, trackRight: vTrack.right, thumbLeft: vBox.left, thumbRight: vBox.right,
      overflow: aRoot.scrollWidth - aRoot.clientWidth,
    };
  }));
}

for (const vWidth of [1280, 390]) {
  test(`REQ-UI-002 TR-034 every thumb, on and off, ends inside its track at ${vWidth} px`, async ({ page }) => {
    await page.setViewportSize({ width: vWidth, height: 900 });
    await open(page);
    // let the thumbs' transitions finish before measuring
    await page.waitForTimeout(400);
    const vBoxes = await switchBoxes(page);
    expect(vBoxes.length).toBe(9);
    expect(vBoxes.some((aBox) => aBox.checked === 'true')).toBe(true);
    for (const vBox of vBoxes) {
      expect(vBox.thumbLeft, `${vBox.id} ${vBox.checked}`).toBeGreaterThanOrEqual(vBox.trackLeft);
      expect(vBox.thumbRight, `${vBox.id} ${vBox.checked}`).toBeLessThanOrEqual(vBox.trackRight);
      expect(vBox.overflow, `${vBox.id} ${vBox.checked}`).toBeLessThanOrEqual(0);
    }
  });
}

test('REQ-UI-002 TR-034 a thumb switched on by a click ends inside its track', async ({ page }) => {
  await open(page);
  const vOff = page.getByTestId('rule-on').nth(1);
  await expect(vOff).toHaveAttribute('aria-checked', 'false');
  await vOff.click();
  await expect(vOff).toHaveAttribute('aria-checked', 'true');
  await page.waitForTimeout(400);
  const vBox = (await switchBoxes(page)).filter((aBox) => aBox.id === 'rule-on')[1];
  expect(vBox.thumbRight).toBeLessThanOrEqual(vBox.trackRight);
  expect(vBox.thumbLeft - vBox.trackLeft).toBeGreaterThan(10);
});
