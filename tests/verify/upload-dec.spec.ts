import { expect, test } from '@playwright/test';

test('REQ-UI-123 Android picker hints do not widen extension validation', async ({ page }, testInfo) => {
  await page.goto('/components/file-upload', { waitUntil: 'networkidle' });
  const section = page.getByTestId('import-plan');
  const input = section.getByLabel('Import plan');
  await expect(section.getByText('Accepted: .json,.zip', { exact: true })).toBeVisible();
  const accept = await input.getAttribute('accept');
  console.log('Picker accept:', accept);
  expect.soft(accept?.split(',')).toEqual(['.json', '.zip', 'application/json', 'application/zip']);
  await expect(page.locator('input[accept="image/*"]')).toBeAttached();
  const mixed = await page.getByLabel('Choose a backup').getAttribute('accept');
  expect.soft(mixed?.split(',').map(token => token.trim())).toEqual([
    '.ZIP', 'application/zip', '.mybackup', '.pdf', 'image/*', 'application/pdf',
  ]);
  for (const name of ['plan.JSON', 'plan.zip']) {
    await input.setInputFiles({ name, mimeType: 'application/octet-stream', buffer: Buffer.from('{}') });
    await expect(section.getByRole('button', { name: `Remove ${name}` })).toBeVisible();
  }
  await input.setInputFiles({ name: 'fake.txt', mimeType: 'application/json', buffer: Buffer.from('{}') });
  await expect(section.getByRole('alert')).toHaveText('fake.txt is not an accepted file type');
  await expect(section.getByRole('button', { name: 'Remove plan.zip' })).toBeVisible();
  await section.screenshot({ path: testInfo.outputPath('014.png') });
});
