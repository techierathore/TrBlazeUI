import { expect, test } from '@playwright/test';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { setting } from './_settings';

test.beforeEach(async ({ page }) => {
  // Prefer a local Quill distribution when running without CDN access.
  const vDist = 'node_modules/quill/dist';
  if (existsSync(join(vDist, 'quill.js'))) {
    await page.route('**/quill@2/dist/*', aRoute =>
      aRoute.fulfill({ path: join(vDist, new URL(aRoute.request().url()).pathname.split('/').pop()!) }));
  }
  await page.goto('/components/rich-text-editor');
  await expect(page.getByTestId('rich-basic').locator('.ql-editor')).toBeVisible();
  expect(await page.evaluate(() => (window as any).Quill.version)).toBe('2.0.3');
});

test('[REQ-UI-114] Typed words wrap in bound and requested HTML', async ({ page }, aInfo) => {
  const vText = 'Ordinary spaces allow these words to wrap between lines.';
  const vBasic = page.getByTestId('rich-basic');
  await vBasic.locator('.ql-editor').pressSequentially(vText);
  const vBound = page.getByTestId('rich-bound').locator('pre');
  await expect(vBound).toContainText('lines.');
  await page.getByTestId('rich-read').click();
  const vSnapshot = page.getByTestId('rich-snapshot');
  await expect(vSnapshot).toContainText('lines.');
  await vBasic.screenshot({ path: join(setting('OUT_DIR') || aInfo.outputDir, '005.png') });
  for (const vOutput of [vBound, vSnapshot]) {
    const vHtml = await vOutput.textContent();
    const vMetrics = await page.evaluate(aHtml => {
      const vProbe = document.createElement('div');
      vProbe.style.cssText = 'width:160px;line-height:20px;white-space:normal;overflow-wrap:normal';
      vProbe.textContent = new DOMParser().parseFromString(aHtml!, 'text/html').body.textContent;
      document.body.append(vProbe);
      const vResult = { lines: vProbe.offsetHeight / 20, overflow: vProbe.scrollWidth > vProbe.clientWidth };
      vProbe.remove();
      return vResult;
    }, vHtml);
    console.log('Quill 2.0.3', vHtml, vMetrics);
    expect.soft(vHtml).toBe(`<p>${vText}</p>`);
    expect.soft(vMetrics.lines).toBeGreaterThan(1);
    expect.soft(vMetrics.overflow).toBe(false);
  }
});

test('[REQ-UI-114] Keep deliberate NBSP, semantic formatting, escaping and link attributes', async ({ page }) => {
  await page.getByTestId('rich-basic').locator('.ql-container').evaluate(aContainer => {
    const vQuill = (window as any).Quill.find(aContainer);
    vQuill.setContents([
      { insert: 'Dr\u00a0Lee writes ', attributes: { bold: true } },
      { insert: '<b> &nbsp; ' },
      { insert: 'read more', attributes: { link: 'https://example.org/a\u00a0b' } },
      { insert: '\n', attributes: { list: 'bullet' } }
    ], 'user');
  });
  const vBound = page.getByTestId('rich-bound').locator('pre');
  await expect(vBound).toContainText('</ul>');
  await page.getByTestId('rich-read').click();
  const vSnapshot = page.getByTestId('rich-snapshot');
  await expect(vSnapshot).toContainText('</ul>');
  const vHtml = await vBound.textContent();
  console.log('Formatted HTML:', vHtml);
  expect(await vSnapshot.textContent()).toBe(vHtml);
  expect(vHtml).toContain('href="https://example.org/a&nbsp;b"');
  expect(vHtml).toContain('<ul><li><strong>Dr\u00a0Lee writes </strong>&lt;b&gt; &amp;nbsp; ');
  expect(vHtml).toContain('>read more</a>');
});
