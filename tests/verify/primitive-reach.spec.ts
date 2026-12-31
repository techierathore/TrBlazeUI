import { test, expect } from '@playwright/test';
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { localScanner } from './_settings';

test('REQ-NFR-001 Tab reaches visible sequential controls on primitive demos and axe finds no violations', async ({ page }) => {
  test.setTimeout(420000);
  const vAxe = localScanner();
  test.skip(!vAxe, 'No project-local accessibility scanner');
  const vRoot = 'demos/TrBlazeUI.Demo.Shared/Pages/Primitives';
  const vResults = [];
  const vRun = process.env.TF_VERIFY_RUN;
  const vDirectory = vRun && /^verify-[\w-]+$/.test(vRun)
    ? join('tests/.artifacts', vRun, 'accessibility')
    : test.info().outputPath('accessibility');
  mkdirSync(vDirectory, { recursive: true });
  for (const vFile of readdirSync(vRoot).filter(aName => aName.endsWith('.razor')).sort()) {
    const vRoute = readFileSync(`${vRoot}/${vFile}`, 'utf8').match(/@page "(\/primitives\/[^"]+)"/)?.[1];
    if (!vRoute) continue;
    await page.goto(vRoute, { waitUntil: 'networkidle' });
    const vHeading = page.locator('h1:visible').first();
    await expect(vHeading).toBeVisible();
    const vControls = await vHeading.evaluateHandle(aHeading => {
      const vPanel = aHeading.closest('.overflow-auto.p-6')!;
      return Array.from(vPanel.querySelectorAll<HTMLElement>('button,input,textarea,select,a[href],[tabindex],summary'))
        .filter(aControl => aControl.tabIndex >= 0 && !aControl.matches(':disabled') &&
          !aControl.closest('[inert]') && aControl.getClientRects().length && getComputedStyle(aControl).visibility === 'visible');
    });
    const vNames = await vControls.evaluate(aList => aList.map(aNode => aNode.outerHTML.slice(0, 300)));
    const vSeen = new Set<number>();
    const vOrder = [];
    const vLimit = await page.locator('button,input,textarea,select,a[href],[tabindex],summary').count();
    for (let vStep = 0; vStep < vLimit + 5 && vSeen.size < vNames.length; vStep++) {
      await page.keyboard.press('Tab');
      const vIndex = await vControls.evaluate(aList => aList.indexOf(document.activeElement as HTMLElement));
      vOrder.push(vIndex);
      if (vIndex >= 0) vSeen.add(vIndex);
    }
    const vMissing = vNames.filter((_, aIndex) => !vSeen.has(aIndex));
    const vScan = await new vAxe({ page }).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
    const vViolations = vScan.violations.map(({id, impact, nodes}) => ({id, impact, targets: nodes.map(aNode => aNode.target)}));
    vResults.push({route: vRoute, controls: vNames, tabOrder: vOrder, missing: vMissing, violations: vViolations});
    writeFileSync(`${vDirectory}/primitive-routes.json`, JSON.stringify(vResults, null, 2));
    expect.soft(vMissing, vRoute).toEqual([]);
    expect.soft(vViolations, vRoute).toEqual([]);
  }
  expect(vResults.length).toBeGreaterThan(0);
  await test.info().attach('primitive-routes', { path: `${vDirectory}/primitive-routes.json`, contentType: 'application/json' });
  expect(vResults.some(aRow => aRow.tabOrder.length)).toBeTruthy();
});
