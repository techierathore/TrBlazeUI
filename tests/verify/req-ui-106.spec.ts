// Acceptance tests for REQ-UI-106, the read-only Markdown view (docs/TrBlazeUI-Checklist.md).
// Driven against /verify-markdown. Base URL: BASE_URL, else the demo's default http://localhost:5213.
import { setting } from './_settings';
import { test, expect, Page } from '@playwright/test';

const BASE = setting('BASE_URL') || 'http://localhost:5213';

async function open(aPage: Page): Promise<void> {
  await aPage.goto(`${BASE}/verify-markdown`, { waitUntil: 'networkidle' });
  await aPage.waitForTimeout(1800);
}

test('REQ-UI-106 a reply is shown formatted inside Prose', async ({ page }) => {
  await open(page);
  const vReply = page.getByTestId('reply');
  await expect(vReply).toHaveAttribute('data-slot', 'prose');
  await expect(vReply.locator('h2')).toHaveText('Weekly summary');
  await expect(vReply.locator('strong')).toHaveText('ready for review');
  await expect(vReply.locator('ul > li')).toHaveCount(2);
  await expect(vReply.locator('pre code')).toContainText('GetSummaryAsync');
  await expect(vReply.locator('table tbody tr')).toHaveCount(1);
  await expect(vReply.locator('ul')).toHaveCSS('list-style-type', 'disc');
  await expect(vReply.locator('th').first()).toHaveCSS('border-top-width', '1px');
});

test('REQ-UI-106 raw HTML is shown as text and does not run', async ({ page }) => {
  await open(page);
  const vReply = page.getByTestId('reply');
  await expect(vReply).toContainText('<img src="x" onerror="window.markdownInjected = true">');
  await expect(vReply).toContainText('<script>window.markdownInjected = true</script>');
  await expect(vReply.locator('img, script')).toHaveCount(0);
  expect(await page.evaluate(() => 'markdownInjected' in window)).toBe(false);
});

test('REQ-UI-106 a reply cannot give its own elements a style or class', async ({ page }) => {
  await open(page);
  const vReply = page.getByTestId('reply');
  await expect(vReply.locator('em')).toHaveText('here');
  expect(await vReply.locator('em').evaluate((e) => e.getAttributeNames().filter((n) => !n.startsWith('b-')))).toEqual([]);
  await expect(vReply).toContainText('{style="position:fixed;inset:0" class="fixed"}');
});

test('REQ-UI-106 an unsafe link has no address', async ({ page }) => {
  await open(page);
  const vReply = page.getByTestId('reply');
  const vUnsafe = vReply.locator('a', { hasText: 'unsafe link' });
  await expect(vUnsafe).toHaveCount(1);
  expect(await vUnsafe.getAttribute('href')).toBeNull();
  await expect(vReply.locator('a', { hasText: /^Safe link$/ })).toHaveAttribute('href', 'https://example.com/docs');
});

test('REQ-UI-106 empty text draws nothing', async ({ page }) => {
  await open(page);
  await expect(page.getByTestId('empty-reply')).toHaveCount(0);
  await expect(page.getByTestId('empty-block').locator('[data-slot="prose"]')).toHaveCount(0);
});

for (const vTheme of ['light', 'dark']) {
  test(`REQ-UI-106 a wide table and code do not widen a 390 px page in ${vTheme}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page);
    await page.evaluate((aDark) => document.documentElement.classList.toggle('dark', aDark), vTheme === 'dark');
    await page.waitForTimeout(400);
    const vOverflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(vOverflow).toBeLessThanOrEqual(0);
    const vReply = page.getByTestId('reply');
    for (const vSelector of ['pre', 'table']) {
      const vBox = await vReply.locator(vSelector).boundingBox();
      expect(vBox!.x + vBox!.width).toBeLessThanOrEqual(390);
    }
  });
}
