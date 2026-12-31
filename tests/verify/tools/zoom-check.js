(async () => {
  // Run in WKWebView by zoom-webkit.swift on /verify-dec07: each list must open under its box.
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const find = (id) => document.querySelector(`[data-testid="${id}"]`);
  const out = [];
  if (window.localOnly) {
    const blocked = new Promise(resolve => document.addEventListener('securitypolicyviolation', event => {
      if (event.blockedURI.includes('example.invalid')) resolve(true);
    }));
    await fetch('https://example.invalid/probe').catch(() => {});
    if (!await Promise.race([blocked, wait(2000)])) throw Error('Missing WebKit CSP block');
  }
  for (const zoom of [1, 1.3, 0.8]) {
    for (const [name, triggerId, listId] of [['Select', 'zoom-trigger', 'zoom-list'], ['Popover', 'zoom-popover-trigger', 'zoom-popover']]) {
      document.documentElement.style.zoom = String(zoom);
      await wait(300);
      find(triggerId).click();
      for (let i = 0; i < 40 && !(find(listId) && find(listId).getBoundingClientRect().left > -1000); i++) await wait(100);
      await wait(600);
      const t = find(triggerId).getBoundingClientRect();
      const list = find(listId);
      const l = list && list.getBoundingClientRect();
      if (zoom === 1.3 && name === 'Popover') await window.webkit.messageHandlers.capturePopover.postMessage(null);
      // Floating UI flips start to end. The basic fallback shifts to the viewport inset.
      const engine = list?.closest('[data-placement-engine]')?.dataset.placementEngine;
      const fits = l && t.left + l.width <= innerWidth - 8 * zoom;
      const dx = !l ? NaN : fits ? l.left - t.left :
        engine === 'fallback' ? l.right - (innerWidth - 8 * zoom) : l.right - t.right;
      const gap = l ? Math.min(Math.abs(l.top - t.bottom), Math.abs(t.top - l.bottom)) : NaN;
      const vIsPlaced = Number(getComputedStyle(document.documentElement).zoom) === zoom &&
        l && l.width > 0 && l.height > 0 && l.left >= 0 && l.right <= innerWidth &&
        l.left < t.right && l.right > t.left && Math.abs(dx) < 6 && gap < 10;
      // The open trigger ignores pointer clicks but handles Escape.
      if (name === 'Popover') find(triggerId).dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      else find(triggerId).click();
      await wait(500);
      const vIsClosed = !find(listId)?.getClientRects().length;
      out.push(`${vIsPlaced && vIsClosed ? 'PASS' : 'FAIL'} ${name} zoom ${zoom}: dx ${dx.toFixed(1)} gap ${gap.toFixed(1)} closed ${vIsClosed} ${JSON.stringify({trigger:t,popup:l,viewport:[innerWidth,innerHeight],fits,dx,gap,engine,blockedProbe:!!window.localOnly})}`);
    }
  }
  return out.join('\n');
})()
