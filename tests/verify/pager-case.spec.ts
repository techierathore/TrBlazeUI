import { expect, test } from '@playwright/test';
import { setting } from './_settings';

const baseUrl = setting('BASE_URL') || 'http://localhost:5213';

test.beforeEach(async ({ page }) => {
  await page.goto(`${baseUrl}/pager-case`);
  await expect(page.getByTestId('grid').locator('tbody tr')).toHaveCount(5);
});

test('REQ-UI-071 AstroLyfe TR-024 header search filters only its column without sorting', async ({ page }) => {
  const header = page.getByRole('columnheader').filter({ hasText: 'Name' });
  const search = header.getByRole('searchbox', { name: 'Filter Name' });
  await expect(search).toBeVisible();
  await search.click();
  await search.press('Enter');
  await search.press('Space');
  await search.fill('item 24');
  const rows = page.getByTestId('grid').locator('tbody tr');
  await expect(rows).toHaveCount(1);
  await expect(rows.first().locator('td').first()).toHaveText('Item 24');
  await expect(header).toHaveAttribute('aria-sort', 'none');
  await search.clear();
  await expect(rows).toHaveCount(5);
  await header.getByText('Name', { exact: true }).click();
  await expect(header).toHaveAttribute('aria-sort', 'ascending');
});

test('REQ-UI-026 AstroLyfe TR-028 pager exposes its bar, size, page and navigation', async ({ page }) => {
  const pager = page.getByTestId('records-pager');
  await expect(pager).toBeVisible();
  await expect(pager.locator('button[data-slot="page-size"]')).toBeVisible();
  const display = pager.locator('[data-slot="page-number"]');
  await pager.locator('button[data-slot="page-next"]').click();
  await expect(display).toHaveText('Page 2 of 5');
  await pager.locator('button[data-slot="page-prev"]').click();
  await expect(display).toHaveText('Page 1 of 5');
});

test('REQ-UI-003 AstroLyfe TR-040 direct page selection shares state with boundaries and numbers', async ({ page }) => {
  const pager = page.getByTestId('standalone');
  const picker = pager.getByRole('combobox', { name: 'Go to page' });
  await expect(picker).toBeVisible();
  await expect(picker.locator('option')).toHaveCount(24);
  await picker.selectOption('17');
  await expect(page.getByTestId('current-page')).toHaveText('17');
  await expect(pager.locator('[aria-current="page"]')).toHaveText('17');
  const last = pager.getByRole('button', { name: 'Go to last page' });
  await expect(last).toHaveClass(/\bborder-input\b/);
  const number = pager.getByRole('button', { name: '18', exact: true });
  await expect(number).toHaveClass(/\bbg-secondary\b/);
  await number.click();
  await expect(picker).toHaveValue('18');
  await last.click();
  await expect(picker).toHaveValue('24');
  await expect(last).toBeDisabled();
  await pager.getByRole('button', { name: 'Go to first page' }).click();
  await expect(picker).toHaveValue('1');
  await expect(page.getByTestId('current-page')).toHaveText('1');
});

test('REQ-UI-026 Chatur TR-033 table attributes target the table, not the wrapper', async ({ page }) => {
  const table = page.getByTestId('grid').locator('table');
  await expect(table).toHaveAttribute('data-testid', 'records');
  await expect(table).toHaveAccessibleName('Records');
  await expect(table).toHaveClass(/\brecords\b/);
});
