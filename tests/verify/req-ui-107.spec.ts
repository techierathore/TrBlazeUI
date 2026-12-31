// Owner's decision of 16 Dec 2026 (BRD-8): what is picked inside the TimePicker, DatePicker and
// DateRangePicker pop-ups reaches the form only when OK (Apply) is pressed. Cancel, Escape and a
// click outside close the pop-up and keep the value that was there before.
//
// Pages: /components/time-picker, /components/date-picker, /components/date-range-picker.
// The title starts with the checklist row id, which is how tf-verify-tests.sh maps a test to a row.
import { setting } from './_settings';
import { test, expect, Page, Locator } from '@playwright/test';

const BASE = setting('BASE_URL') || 'http://localhost:5213';
const VIEWS = [
  { name: 'desktop light', width: 1280, height: 900, dark: false },
  { name: 'desktop dark', width: 1280, height: 900, dark: true },
  { name: 'phone light', width: 390, height: 844, dark: false },
  { name: 'phone dark', width: 390, height: 844, dark: true },
];
type View = (typeof VIEWS)[number];
const DESKTOP = VIEWS[0];

async function openPage(aPage: Page, aRoute: string, aView: View): Promise<void> {
  aPage.on('console', aMessage => {
    if (aMessage.text().startsWith('Dismissal')) console.log(aMessage.text());
  });
  await aPage.setViewportSize({ width: aView.width, height: aView.height });
  await aPage.goto(`${BASE}/components/${aRoute}`, { waitUntil: 'networkidle' });
  await aPage.waitForTimeout(1500);
  await aPage.evaluate((aDark) => document.documentElement.classList.toggle('dark', aDark), aView.dark);
}

// The picker's button under a heading of the demo page, held by its id: its text changes.
async function pickerUnder(aPage: Page, aHeading: string | RegExp, aIndex = 0): Promise<Locator> {
  const vSection = aPage.locator('div.space-y-4').filter({ has: aPage.getByRole('heading', { name: aHeading, level: 2 }) }).last();
  const vId = await vSection.locator('button[aria-haspopup="true"]').nth(aIndex).getAttribute('id');
  expect(vId, 'the button carries its trigger id').toBeTruthy();
  return aPage.locator(`[id="${vId}"]`);
}

async function open(aPage: Page, aButton: Locator): Promise<Locator> {
  await aButton.click();
  const vPopup = aPage.locator(`[id="${await aButton.getAttribute('aria-controls')}"]`);
  await expect(vPopup).toBeVisible();
  await expect(vPopup.locator(':scope > div').first(), 'the focus moves into the pop-up').toBeFocused();
  return vPopup;
}

const button = (aPopup: Locator, aName: string) => aPopup.getByRole('button', { name: aName, exact: true });

// Escape, Cancel and a click on an empty place: the three ways out that keep the old value.
const WAYS_OUT: Record<string, (aPage: Page, aPopup: Locator) => Promise<void>> = {
  Cancel: (_aPage, aPopup) => button(aPopup, 'Cancel').click(),
  Escape: (aPage) => aPage.keyboard.press('Escape'),
  'a click outside': async (aPage, aPopup) => {
    await test.info().attach('before-dismissal', { body: await aPage.screenshot(), contentType: 'image/png' });
    const vPoint = await aPopup.evaluate(aPanel => {
      const vRoot = aPanel.closest('[data-portal-content]') || aPanel;
      for (const [x,y] of [[3,innerHeight-3],[3,3],[innerWidth-3,3],[innerWidth-3,innerHeight-3]]) {
        const vTarget = document.elementFromPoint(x,y);
        console.log('Dismissal', x,y,vTarget?.outerHTML.slice(0,180),vRoot.contains(vTarget));
        if (vTarget && !vRoot.contains(vTarget) && !vTarget.closest('button,a,input,[data-portal-content]')) return {x,y};
      }
      throw Error('No outside point');
    });
    await aPage.mouse.click(vPoint.x, vPoint.y);
  },
};

async function expectInsideWindow(aPage: Page, aPopup: Locator, aNames: string[]): Promise<void> {
  const vView = aPage.viewportSize()!;
  for (const vName of aNames) {
    const vBox = (await button(aPopup, vName).boundingBox())!;
    expect(vBox.x, `${vName} starts inside the window`).toBeGreaterThanOrEqual(0);
    expect(vBox.x + vBox.width, `${vName} ends inside the window`).toBeLessThanOrEqual(vView.width);
    // elementFromPoint: the button is what a finger would hit, not something on top of it.
    await button(aPopup, vName).click({ trial: true });
  }
}

async function tabTo(aPage: Page, aTarget: Locator): Promise<void> {
  for (let i = 0; i < 60; i++) {
    if (await aTarget.evaluate((aElement) => document.activeElement === aElement)) return;
    await aPage.keyboard.press('Tab');
  }
  throw new Error('Tab never reached the button');
}

const digits = (aPopup: Locator) => aPopup.locator('span.tabular-nums').allInnerTexts();
// Buttons inside a time column: 0 hour up, 1 hour down, 2 minute up, 3 minute down.
const arrow = (aPopup: Locator, aIndex: number) => aPopup.locator('button:has(svg)').nth(aIndex);

for (const vView of VIEWS) {
  test(`REQ-UI-107 ${vView.name}: the time reaches the form on OK only`, async ({ page }) => {
    await openPage(page, 'time-picker', vView);
    const vFilled = await pickerUnder(page, 'Pre-selected Value');
    const vEmpty = await pickerUnder(page, /^12-Hour Format/);

    for (const [vName, vLeave] of Object.entries(WAYS_OUT)) {
      for (const [vButton, vOld] of [[vFilled, '02:30 PM'], [vEmpty, 'Select time']] as const) {
        const vPopup = await open(page, vButton);
        await arrow(vPopup, 0).click();
        await arrow(vPopup, 2).click();
        await expect.poll(async () => (await digits(vPopup)).join(':')).toBe(vButton === vFilled ? '03:31' : '01:01');
        await expect(vButton, 'nothing reaches the form while it is open').toContainText(vOld);
        await vLeave(page, vPopup);
        await expect(vPopup, `${vName} closes`).toBeHidden();
        await expect(vButton, `${vName} keeps the old value`).toContainText(vOld);
        // Reopening shows the form's value, not the abandoned one.
        const vAgain = await open(page, vButton);
        expect((await digits(vAgain)).join(':')).toBe(vButton === vFilled ? '02:30' : '--:--');
        await page.keyboard.press('Escape');
        await expect(vAgain).toBeHidden();
      }
    }

    const vPopup = await open(page, vFilled);
    await expectInsideWindow(page, vPopup, ['Now', 'Clear', 'Cancel', 'OK']);
    await arrow(vPopup, 0).click();
    await button(vPopup, 'AM').click();
    await button(vPopup, 'OK').click();
    await expect(vPopup).toBeHidden();
    await expect(vFilled).toContainText('03:30 AM');
    await expect(vFilled, 'the focus is back on the button').toBeFocused();
    await expect(page.getByText('Selected: 03:30 AM')).toBeVisible();
  });

  test(`REQ-UI-108 ${vView.name}: the day reaches the form on OK only`, async ({ page }) => {
    await openPage(page, 'date-picker', vView);
    const vFilled = await pickerUnder(page, 'Preselected Date');
    const vEmpty = await pickerUnder(page, 'Basic Example');
    // A day that is not today, in the month on show.
    const vDay = new Date().getDate() === 15 ? '16' : '15';

    for (const [vName, vLeave] of Object.entries(WAYS_OUT)) {
      for (const vButton of [vFilled, vEmpty]) {
        const vOld = (await vButton.innerText()).trim();
        const vPopup = await open(page, vButton);
        const vChosen = vPopup.locator('td[aria-selected="true"] button');
        const vBefore = await vChosen.allInnerTexts();
        await vPopup.locator('td button', { hasText: new RegExp(`^${vDay}$`) }).click();
        await expect(vChosen, 'the chosen day is marked').toHaveText(vDay);
        await expect(vPopup, 'choosing a day keeps the calendar open').toBeVisible();
        await expect(vButton).toHaveText(vOld);
        await vLeave(page, vPopup);
        await expect(vPopup, `${vName} closes`).toBeHidden();
        await expect(vButton, `${vName} keeps the old value`).toHaveText(vOld);
        const vAgain = await open(page, vButton);
        expect(await vAgain.locator('td[aria-selected="true"] button').allInnerTexts()).toEqual(vBefore);
        await page.keyboard.press('Escape');
        await expect(vAgain).toBeHidden();
      }
    }

    const vPopup = await open(page, vEmpty);
    await expectInsideWindow(page, vPopup, ['Cancel', 'OK']);
    await vPopup.locator('td button', { hasText: new RegExp(`^${vDay}$`) }).click();
    await button(vPopup, 'OK').click();
    await expect(vPopup).toBeHidden();
    await expect(vEmpty).toContainText(`${vDay},`);
    await expect(vEmpty, 'the focus is back on the button').toBeFocused();
  });

  test(`REQ-UI-109 ${vView.name}: the range reaches the form on Apply only`, async ({ page }) => {
    await openPage(page, 'date-range-picker', vView);
    const vFilled = await pickerUnder(page, 'Pre-selected Value');
    const vEmpty = await pickerUnder(page, 'Single Month View');

    for (const [vName, vLeave] of Object.entries(WAYS_OUT)) {
      for (const vButton of [vFilled, vEmpty]) {
        const vOld = (await vButton.innerText()).trim();
        const vPopup = await open(page, vButton);
        await button(vPopup, 'Last month').click();
        await expect(vButton).toHaveText(vOld);
        await vLeave(page, vPopup);
        await expect(vPopup, `${vName} closes`).toBeHidden();
        await expect(vButton, `${vName} keeps the old value`).toHaveText(vOld);
        const vAgain = await open(page, vButton);
        await expect(vAgain.getByText(/day\(s\) selected/)).toHaveText(vButton === vFilled ? ['7 day(s) selected'] : []);
        await page.keyboard.press('Escape');
        await expect(vAgain).toBeHidden();
      }
    }

    const vOld = (await vFilled.innerText()).trim();
    let vPopup = await open(page, vFilled);
    await expectInsideWindow(page, vPopup, ['Clear', 'Cancel', 'Apply']);
    await button(vPopup, 'Clear').click();
    await expect(vFilled, 'Clear waits for Apply').toHaveText(vOld);
    await button(vPopup, 'Cancel').click();
    await expect(vFilled).toHaveText(vOld);
    vPopup = await open(page, vFilled);
    await button(vPopup, 'Clear').click();
    await button(vPopup, 'Apply').click();
    await expect(vPopup).toBeHidden();
    await expect(vFilled).toHaveText('Select date range');

    vPopup = await open(page, vEmpty);
    await button(vPopup, 'Today').click();
    await button(vPopup, 'Apply').click();
    await expect(vEmpty).not.toContainText('Select date range');
    await expect(vEmpty, 'the focus is back on the button').toBeFocused();
  });
}

test('REQ-UI-107 Now and Clear change only the pop-up until OK', async ({ page }) => {
  await openPage(page, 'time-picker', DESKTOP);
  const vButton = await pickerUnder(page, 'Pre-selected Value');
  let vPopup = await open(page, vButton);
  await button(vPopup, 'Now').click();
  await button(vPopup, 'Clear').click();
  await expect.poll(async () => (await digits(vPopup)).join(':')).toBe('--:--');
  await expect(vButton).toContainText('02:30 PM');
  await button(vPopup, 'Cancel').click();
  await expect(vButton).toContainText('02:30 PM');

  vPopup = await open(page, vButton);
  await button(vPopup, 'Clear').click();
  await button(vPopup, 'OK').click();
  await expect(vButton).toContainText('Select time');

  vPopup = await open(page, vButton);
  await button(vPopup, 'Now').click();
  await expect.poll(async () => (await digits(vPopup)).join(':')).not.toContain('--');
  const vShown = (await digits(vPopup)).join(':');
  await expect(vButton).toContainText('Select time');
  await button(vPopup, 'OK').click();
  await expect(vButton).toContainText(vShown);

  // Noon and midnight can be chosen from an empty pop-up.
  vPopup = await open(page, vButton);
  await button(vPopup, 'Clear').click();
  await button(vPopup, 'PM').click();
  await button(vPopup, 'OK').click();
  await expect(vButton).toContainText('12:00 PM');
});

test('REQ-UI-107 the minimum and maximum time hold', async ({ page }) => {
  await openPage(page, 'time-picker', DESKTOP);
  const vButton = await pickerUnder(page, /^Business Hours/);
  let vPopup = await open(page, vButton);
  await button(vPopup, 'AM').click(); // midnight, before 9:00 AM
  await button(vPopup, 'OK').click();
  await expect(vButton).toContainText('09:00 AM');
  vPopup = await open(page, vButton);
  await button(vPopup, 'PM').click(); // 9:00 PM, after 5:00 PM
  await button(vPopup, 'OK').click();
  await expect(vButton).toContainText('05:00 PM');
});

test('REQ-UI-107 the keyboard reaches Cancel and OK', async ({ page }) => {
  await openPage(page, 'time-picker', DESKTOP);
  const vButton = await pickerUnder(page, 'Pre-selected Value');
  await vButton.focus();
  await page.keyboard.press('Enter');
  const vPopup = page.locator(`[id="${await vButton.getAttribute('aria-controls')}"]`);
  await expect(vPopup.locator(':scope > div').first()).toBeFocused();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter'); // hour up
  await tabTo(page, button(vPopup, 'Cancel'));
  await page.keyboard.press('Tab');
  await expect(button(vPopup, 'OK')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(vPopup).toBeHidden();
  await expect(vButton).toContainText('03:30 PM');
  await expect(vButton).toBeFocused();
});

test('REQ-UI-108 the minimum and maximum date hold and the keyboard reaches both buttons', async ({ page }) => {
  await openPage(page, 'date-picker', DESKTOP);
  const vButton = await pickerUnder(page, 'Date Constraints', 2); // next 30 days only
  const vPopup = await open(page, vButton);
  const vFar = vPopup.getByRole('button', { name: 'Go to next month' });
  await vFar.click();
  await vFar.click();
  const vDays = vPopup.locator('td button');
  await expect(vDays.first()).toBeVisible();
  await expect(vPopup.locator('td button:not([disabled])'), 'no day past the limit can be chosen').toHaveCount(0);
  await tabTo(page, button(vPopup, 'Cancel'));
  await page.keyboard.press('Tab');
  await expect(button(vPopup, 'OK')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(vPopup).toBeHidden();
  await expect(vButton, 'OK with nothing chosen leaves an empty form empty').toContainText('Pick a date');
});
