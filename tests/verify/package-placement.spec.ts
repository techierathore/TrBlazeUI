import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

for (const vPreload of [false, true]) {
  test(`REQ-UI-105 package consumer without external requests, preload ${vPreload}`, async ({ page, baseURL }) => {
    const vOrigin = new URL(baseURL!).origin;
    const vRun = process.env.TF_VERIFY_RUN;
    test.skip(!vRun, 'Requires the isolated package consumer from start.py');
    const vRoot = join('tests/.artifacts', vRun!);
    const vGraph = JSON.parse(readFileSync(join(vRoot, 'fixture/consumer/obj/project.assets.json'), 'utf8'));
    const vKey = Object.keys(vGraph.libraries).find(aKey => aKey.startsWith('TrBlazeUI.Primitives/'))!;
    expect(vGraph.libraries[vKey].type).toBe('package');
    const vAssets = join(vRoot, 'packages', vGraph.libraries[vKey].path, 'staticwebassets/js/primitives');
    expect(readFileSync(join(vAssets, 'floating-ui/NOTICE.txt'), 'utf8')).toContain('Copyright');
    const vRequests: string[] = [];
    // Serve only files installed by NuGet into this consumer, never the demo or source tree.
    await page.route('**/*', async aRoute => {
      const vUrl = new URL(aRoute.request().url());
      vRequests.push(vUrl.href);
      if (vUrl.origin !== vOrigin) return aRoute.abort();
      if (vUrl.pathname === '/') return aRoute.fulfill({ contentType: 'text/html',
        body: '<button id="anchor">Choices</button><div style="position:fixed" id="panel">Example</div>' });
      return aRoute.fulfill({ path: join(vAssets, vUrl.pathname), contentType: 'text/javascript' });
    });
    await page.goto('/');
    const vEngine = await page.evaluate(async aPreload => {
      const vImport = (aPath: string) => import(aPath);
      if (aPreload) (window as any).FloatingUIDOM = await vImport('/floating-ui/dom.js');
      const vModule = await vImport('/positioning.js');
      const vAnchor = document.querySelector('button')!;
      const vPanel = document.querySelector('div')!;
      const vResult = await vModule.computePosition(vAnchor, vPanel, { placement: 'bottom-start', strategy: 'fixed' });
      vModule.applyPosition(vPanel, vResult);
      return vPanel.dataset.placementEngine;
    }, vPreload);
    console.log(vRequests);
    expect(vEngine).toBe(vPreload ? 'preload' : 'local');
    expect(vRequests.every(aUrl => new URL(aUrl).origin === vOrigin)).toBe(true);
    const vButton = (await page.locator('button').boundingBox())!;
    const vBox = (await page.locator('div').boundingBox())!;
    expect(vBox.x).toBeCloseTo(vButton.x, 0);
    expect(vBox.y - vButton.y - vButton.height).toBeCloseTo(8, 0);
  });
}
