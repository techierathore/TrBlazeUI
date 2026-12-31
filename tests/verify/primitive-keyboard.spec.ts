import { expect, test, type Locator, type Page } from '@playwright/test';

async function tabTo(aPage: Page, aTarget: Locator) {
  await expect(aTarget).toBeVisible();
  const vLimit = await aPage.locator('button,input,textarea,select,a[href],[tabindex],summary').count();
  for (let vStep = 0; vStep <= vLimit; vStep++) {
    await aPage.keyboard.press('Tab');
    if (await aTarget.evaluate(aElement => document.activeElement === aElement)) return;
  }
  await expect(aTarget).toBeFocused();
}

test.describe('REQ-NFR-001', () => {
  test('RadioActivationAndExit', async ({ page }) => {
    await page.goto('/primitives/radio-group', { waitUntil: 'networkidle' });
    const vGroup = page.getByRole('radiogroup', { name: 'Size selection' });
    const vMedium = page.locator('#size-Medium');
    await tabTo(page, vMedium);
    let vCount = 0;
    for (const vKey of ['Enter', 'Space']) {
      for (const vForward of [true, false]) {
        await page.keyboard.press(vKey);
        await page.keyboard.press(vForward ? 'Tab' : 'Shift+Tab');
        await expect(vForward ? page.locator('#nav-North') :
          page.getByRole('button', { name: 'Select Large' })).toBeFocused();
        await expect(vGroup).toHaveAttribute('data-selection-count', String(++vCount));
        await page.keyboard.press(vForward ? 'Shift+Tab' : 'Tab');
        await expect(vMedium).toBeFocused();
      }
    }

    await vGroup.evaluate(aGroup => aGroup.scrollIntoView({ block: 'center' }));
    const vTop = () => vGroup.evaluate(aGroup => aGroup.getBoundingClientRect().top);
    const vStart = await vTop();
    for (const [vKey, vSize] of [['ArrowDown', 'Large'], ['ArrowRight', 'Small'],
      ['ArrowUp', 'Large'], ['ArrowLeft', 'Medium']]) {
      await page.keyboard.press(vKey);
      const vItem = page.locator(`#size-${vSize}`);
      await expect(vItem).toBeFocused();
      await expect(vItem).toBeChecked();
      await expect(vGroup.locator('[tabindex="0"]')).toHaveCount(1);
      await expect(vGroup.getByRole('radio', { checked: true })).toHaveCount(1);
      await expect(vGroup).toHaveAttribute('data-selection-count', String(++vCount));
      expect(await vTop()).toBeCloseTo(vStart, 0);
    }
    await page.locator('#size-Small').click();
    await expect(page.locator('#size-Small')).toBeChecked();
    await expect(vGroup).toHaveAttribute('data-selection-count', String(++vCount));
  });

  test('DisabledAndEmptyGroups', async ({ page }) => {
    await page.goto('/components/radio-group', { waitUntil: 'networkidle' });
    await tabTo(page, page.locator('#r2'));
    await page.keyboard.press('Tab');
    await expect(page.locator('#id1')).toBeFocused();
    await expect(page.locator('#id2')).toBeDisabled();
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('#id3')).toBeFocused();
    await expect(page.locator('#id3')).toBeChecked();
    await page.keyboard.press('Tab');
    await expect(page.locator('#form-email')).toBeFocused();
    await expect(page.locator('#form-email')).not.toBeChecked();
    await page.keyboard.press('ArrowLeft');
    await expect(page.locator('#form-push')).toBeFocused();
    await expect(page.locator('#form-push')).toBeChecked();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: 'Submit', exact: true })).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(page.locator('#form-push')).toBeFocused();
  });

  test('SelectValueTargets', async ({ page }) => {
    await page.goto('/primitives/select', { waitUntil: 'networkidle' });
    const vSelects = page.locator('button[role="combobox"][id^="select-"]');
    await expect(vSelects).toHaveCount(4);
    for (const [vIndex, vName] of ['Selected: Apple', 'Select a fruit', 'Disabled Select', 'Item 1'].entries()) {
      const vTrigger = vSelects.nth(vIndex);
      await expect(vTrigger).toHaveAccessibleName(vName);
      const vId = await vTrigger.getAttribute('aria-labelledby');
      await expect(vTrigger.locator(`span[id="${vId}"]`)).toHaveText(vName);
      await expect(page.locator(`[id="${vId}"]`)).toHaveCount(1);
    }
    await expect(vSelects.nth(2)).toBeDisabled();
    await tabTo(page, vSelects.first());
    await page.keyboard.press('Enter');
    await page.getByRole('option', { name: 'Banana' }).click();
    await expect(vSelects.first()).toHaveAccessibleName('Selected: Banana');
    await page.getByRole('button', { name: 'Set to Mango' }).click();
    await expect(vSelects.nth(1)).toHaveAccessibleName('Mango');
    await page.goto('/verify-ui014', { waitUntil: 'networkidle' });
    await expect(page.getByTestId('tr003-arialabel')).toHaveAccessibleName('Choose your role');
  });

  test('TableActions', async ({ page }) => {
    test.setTimeout(90000);
    await page.goto('/primitives/table', { waitUntil: 'networkidle' });
    const vMenus = page.getByRole('button', { name: /^Open menu for / });
    await expect(vMenus).toHaveCount(16);
    await expect(page.locator('table button button')).toHaveCount(0);
    await expect(page.getByRole('combobox', { name: 'Rows per page' })).toHaveCount(4);
    const vJohn = page.getByRole('button', { name: 'Open menu for John Doe' }).first();
    await tabTo(page, vJohn);
    await page.keyboard.press('Enter');
    await expect(page.getByRole('menu')).toHaveAttribute('id', (await vJohn.getAttribute('aria-controls'))!);
    await page.getByRole('menuitem', { name: 'View details' }).click();
    await expect(page.getByText('Viewing details for John Doe', { exact: true })).toBeVisible();
    const vJaneButtons = page.getByRole('button', { name: 'Open menu for Jane Smith' });
    const vJane = vJaneButtons.last();
    await tabTo(page, vJane);
    await page.keyboard.press('Space');
    await expect(page.getByRole('menu')).toHaveAttribute('id', (await vJane.getAttribute('aria-controls'))!);
    await page.getByRole('menuitem', { name: 'Edit', exact: true }).click();
    await expect(page.getByText('Editing Jane Smith', { exact: true })).toBeVisible();
    await expect(page.getByRole('row').filter({ has: vJaneButtons }).last()).toHaveAttribute('aria-selected', 'false');
    await vJohn.click();
    await expect(page.getByRole('menu')).toHaveAttribute('id', (await vJohn.getAttribute('aria-controls'))!);
  });

  test('TableFilters', async ({ page }) => {
    test.setTimeout(90000);
    await page.goto('/primitives/table', { waitUntil: 'networkidle' });
    const vFilters = page.getByRole('button', { name: /^Filter (name|email|age|department)$/ });
    await expect(vFilters).toHaveCount(7);
    await tabTo(page, vFilters.first());
    await page.keyboard.press('Space');
    await expect(page.locator(`[id="${await vFilters.first().getAttribute('aria-controls')}"]`))
      .toContainText('Filter by Name');
    await page.keyboard.press('Escape');
    await expect(page.getByText('Filter by Name', { exact: true })).toBeHidden();
    await vFilters.last().click();
    await expect(page.locator(`[id="${await vFilters.last().getAttribute('aria-controls')}"]`))
      .toContainText('Filter by Department');
  });

  test('PageSizeTargets', async ({ page }) => {
    await page.goto('/primitives/table', { waitUntil: 'networkidle' });
    for (const vId of ['paginated', 'combined', 'filtered', 'search']) {
      const vSelect = page.locator(`#${vId}-page-size`);
      await expect(vSelect).toHaveAccessibleName('Rows per page');
      await expect(page.locator(`label[for="${vId}-page-size"]`)).toHaveText('Rows per page');
    }
    await page.locator('#paginated-page-size').selectOption('25');
    const vSection = page.locator('section').filter({ has: page.locator('#paginated-page-size') });
    await expect(vSection.locator('tbody tr')).toHaveCount(25);
    await expect(page.locator('section').filter({ has: page.locator('#combined-page-size') })
      .locator('tbody tr')).toHaveCount(5);
  });

  test('TooltipIcon', async ({ page }) => {
    await page.goto('/primitives/tooltip', { waitUntil: 'networkidle' });
    const vButton = page.getByRole('button', { name: 'AsChild tooltip information' });
    const vTooltip = page.getByText('With AsChild tooltip', { exact: true });
    await tabTo(page, vButton);
    await expect(vTooltip).toBeVisible();
    await page.keyboard.press('Tab');
    await expect(vTooltip).toBeHidden();
    await vButton.hover();
    await expect(vTooltip).toBeVisible();
  });
});
