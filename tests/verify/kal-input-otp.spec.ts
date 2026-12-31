import { expect, test, type Locator } from '@playwright/test';

async function digits(aGroup: Locator) {
  return aGroup.locator('input').evaluateAll(aBoxes => aBoxes.map(aBox => aBox.value));
}

test.beforeEach(async ({ page, baseURL }) => {
  await page.route('**/*', aRoute => new URL(aRoute.request().url()).origin === new URL(baseURL!).origin
    ? aRoute.continue() : aRoute.abort());
  // Keep Server real, but make focus that relies on a network round trip fail deterministically.
  await page.routeWebSocket(/\/_blazor\?/, aSocket => {
    const vServer = aSocket.connectToServer();
    let vIsClosed = false;
    vServer.onMessage(aMessage => setTimeout(() => {
      if (!vIsClosed) aSocket.send(aMessage);
    }, 90));
    aSocket.onClose(() => { vIsClosed = true; vServer.close(); });
  });
  await page.goto('/components/input-otp', { waitUntil: 'networkidle' });
});

test('REQ-UI-117 clear and retry on the same inputs', async ({ page }, aInfo) => {
  const vGroup = page.getByTestId('otp-retry');
  const vFirst = vGroup.locator('input').first();
  const vOriginal = await vFirst.elementHandle();
  await vFirst.click();
  await page.keyboard.type('1357', { delay: 250 });
  await expect(vGroup).toContainText('Code: 1357');
  await vGroup.getByRole('button').click();
  await expect(vGroup).toContainText('Code: empty');
  await vGroup.screenshot({ path: aInfo.outputPath('TR-UI-008.png') });
  await expect.poll(() => digits(vGroup)).toEqual(['', '', '', '']);
  expect(await vOriginal!.evaluate(aBox => aBox.isConnected)).toBe(true);
  await vFirst.click();
  await page.keyboard.type('8642', { delay: 250 });
  await expect(vGroup).toContainText('Code: 8642 · Completed: 2');
});

test('REQ-UI-118 masked numeric PIN binds, completes and clears', async ({ page }, aInfo) => {
  const vGroup = page.getByTestId('otp-masked');
  const vBoxes = vGroup.locator('input');
  await vBoxes.first().click();
  await page.keyboard.type('0246', { delay: 250 });
  await expect(vGroup).toContainText('Digits: 4 / 4');
  await vGroup.screenshot({ path: aInfo.outputPath('TR-UI-009.png') });
  for (const vBox of await vBoxes.all()) {
    await expect(vBox).toHaveAttribute('type', 'password');
    await expect(vBox).toHaveAttribute('inputmode', 'numeric');
  }
  await expect(vGroup).toContainText('PIN complete');
  await expect(vGroup).not.toContainText('0246');
  expect(await digits(vGroup)).toEqual(['0', '2', '4', '6']);
  await vGroup.getByRole('button').click();
  await expect.poll(() => digits(vGroup)).toEqual(['', '', '', '']);
  await vBoxes.first().click();
  await page.keyboard.type('7890');
  await expect(vGroup).toContainText('PIN complete');
  expect(await digits(vGroup)).toEqual(['7', '8', '9', '0']);
});

test('REQ-UI-119 zero-delay 2468 reaches the model in order exactly once', async ({ page }, aInfo) => {
  const vGroup = page.getByTestId('otp-retry');
  await vGroup.locator('input').first().click();
  await page.keyboard.type('2468');
  try {
    await expect(vGroup).toContainText('Code: 2468 · Completed: 1');
    expect(await digits(vGroup)).toEqual(['2', '4', '6', '8']);
  } finally {
    await vGroup.screenshot({ path: aInfo.outputPath('TR-UI-010.png') });
  }
});

test('InputOTP compatibility: default text, grouping, disabled preset, keyboard navigation', async ({ page }) => {
  const vBasic = page.getByRole('heading', { name: 'Basic Example' }).locator('../..');
  const vBoxes = vBasic.locator('input');
  await expect(vBoxes).toHaveCount(6);
  await expect(vBoxes.first()).toHaveAttribute('type', 'text');
  await expect(vBasic.getByText('-', { exact: true })).toHaveCount(1);
  await expect(page.locator('input:disabled')).toHaveCount(6);
  expect(await digits(page.getByRole('heading', { name: 'Disabled' }).locator('../..'))).toEqual([...'123456']);
  await vBoxes.first().click();
  await page.keyboard.type('1');
  await expect(vBoxes.nth(1)).toBeFocused();
  await page.keyboard.press('Backspace');
  await expect(vBoxes.first()).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(vBoxes.nth(1)).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await expect(vBoxes.first()).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(vBoxes.nth(1)).toBeFocused();
  await page.keyboard.type('23456', { delay: 250 });
  await expect(vBasic).toContainText('Value: 123456');
});

test('REQ-UI-119 ignores non-digits and preserves empty middle slots when editing', async ({ page }) => {
  const vGroup = page.getByTestId('otp-retry');
  const vBoxes = vGroup.locator('input');
  await vBoxes.first().click();
  await page.keyboard.type('1x2-34');
  await expect(vGroup).toContainText('Code: 1234 · Completed: 1');
  await vBoxes.nth(1).click();
  await page.keyboard.press('Backspace');
  await expect(vGroup).toContainText('Code: 134');
  expect(await digits(vGroup)).toEqual(['1', '', '3', '4']);
  await page.keyboard.type('9');
  await expect(vGroup).toContainText('Code: 1934 · Completed: 2');
});
