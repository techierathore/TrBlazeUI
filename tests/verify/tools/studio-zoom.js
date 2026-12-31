(async () => {
    document.documentElement.style.zoom = '1.5';
    if (innerWidth !== 900 || innerHeight !== 900 || Number(getComputedStyle(document.documentElement).zoom) !== 1.5)
        throw Error(`Expected 900x900 at 150%, got ${innerWidth}x${innerHeight} zoom ${getComputedStyle(document.documentElement).zoom}`);
    const vResults = [];
    const vPause = () => new Promise(aResolve => setTimeout(aResolve, 700));
    for (const vId of ['choice', 'actions']) {
        const vButton = document.querySelector(`[data-testid="${vId}"]`);
        vButton.click();
        await vPause();
        const vTrigger = vButton.getBoundingClientRect();
        const vPanel = document.querySelector(`[data-testid="${vId}-list"]`).getBoundingClientRect();
        const vGap = Math.min(Math.abs(vTrigger.bottom - vPanel.top), Math.abs(vPanel.bottom - vTrigger.top));
        if (!vPanel.height || vPanel.left < 0 || vPanel.right > innerWidth || vPanel.top < 0 ||
            vPanel.bottom > innerHeight || vGap > 12 || vPanel.left >= vTrigger.right ||
            vPanel.right <= vTrigger.left || (vId === 'choice' && Math.abs(vPanel.width - vTrigger.width) > 3)) {
            throw Error(`${vId}: ${JSON.stringify({ vTrigger, vPanel })}`);
        }
        const vOutput = document.querySelector('output');
        if (vId === 'actions' && vOutput.textContent.trim() !== '') throw Error('Expected empty action output');
        const vItems = document.querySelectorAll(`[data-testid="${vId}-list"] [role="${vId === 'choice' ? 'option' : 'menuitem'}"]`);
        const vExpected = vId === 'choice' ? 'Two' : 'Close';
        Array.from(vItems).find(aItem => aItem.textContent.trim() === vExpected).click();
        await vPause();
        const vActual = (vId === 'choice' ? vButton : document.querySelector('output')).textContent.trim();
        if (document.querySelector(`[data-testid="${vId}-list"]`) || vActual !== vExpected) {
            throw Error(`${vId}: expected dismissal and ${vExpected}, got ${vActual}`);
        }
        vResults.push({ vId, vTrigger, vPanel, vGap, vActual });
    }
    return JSON.stringify(vResults);
})()
