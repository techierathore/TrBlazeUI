import { test, expect, type Page } from '@playwright/test';

const directory = '/_content/TrBlazeUI.Primitives/js/primitives/floating-ui/';
const entry = `${directory}dom.js`;

// A visibility event is required on both paths, not evidence that Floating UI ran.
export function checkPlacement(aBlocked: boolean) {
  const vRequests = new WeakMap<Page, Set<string>>();
  test.beforeEach(async ({ page }) => {
    const vEvidence = new Set<string>();
    vRequests.set(page, vEvidence);
    page.on('response', aResponse => {
      const vUrl = new URL(aResponse.url());
      if (aResponse.ok() && vUrl.pathname.endsWith(entry)) vEvidence.add(vUrl.origin);
    });
    if (aBlocked) {
      await page.route(aUrl => aUrl.pathname.endsWith(entry), async aRoute => {
        vEvidence.add(`blocked:${new URL(aRoute.request().url()).origin}`);
        await aRoute.abort();
      });
    }
    await page.addInitScript(() => document.addEventListener('trblazeui:visible', aEvent => {
      if (!(aEvent.target instanceof HTMLElement)) return;
      const vEngine = aEvent.target.dataset.placementEngine;
      if (vEngine) document.documentElement.dataset.visibleEngine = vEngine;
    }));
  });

  test.afterEach(async ({ page }) => {
    const vOrigin = new URL(page.url()).origin;
    expect([...vRequests.get(page)!]).toEqual([aBlocked ? `blocked:${vOrigin}` : vOrigin]);
    await expect(page.locator('html')).toHaveAttribute('data-visible-engine', aBlocked ? 'fallback' : 'local');
  });
}
