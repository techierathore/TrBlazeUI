(async () => {
  // Run in WKWebView by zoom-webkit.swift on /verify-dec07: each list must open under its box.
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const find = (id) => document.querySelector(`[data-testid="${id}"]`);
  const out = [];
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
      // Left edges line up; right edges instead only when the list would not fit to the right.
      const fits = l && t.left + l.width <= innerWidth - 8 * zoom;
      const dx = l ? (fits ? l.left - t.left : l.right - t.right) : NaN;
      const gap = l ? Math.min(Math.abs(l.top - t.bottom), Math.abs(t.top - l.bottom)) : NaN;
      out.push(`${Math.abs(dx) < 6 && gap < 10 ? 'PASS' : 'FAIL'} ${name} zoom ${zoom}: dx ${dx.toFixed(1)} gap ${gap.toFixed(1)}`);
      find(triggerId).click();
      await wait(500);
    }
  }
  return out.join('\n');
})()
