import { expect, test } from '@playwright/test';
import { setting } from './_settings';

const base = setting('BASE_URL') || 'http://localhost:5213';
const photo = (name: string, mimeType = 'image/heic', size = 3700000) =>
  ({ name, mimeType, buffer: Buffer.alloc(size) });

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto(`${base}/photo-case`);
  await page.waitForFunction(() => '_blazorInputFileNextFileId' in (document.querySelector('#limited') ?? {}));
});

test('REQ-UI-010 AstroLyfe TR-025 System follows OS and explicit choices survive reload', async ({ page }) => {
  const mode = page.getByRole('combobox', { name: 'Theme mode' });
  const root = page.locator('html');
  await expect(mode).toHaveValue('System');
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(root).toHaveClass(/\bdark\b/);
  await mode.selectOption('Light');
  await expect(root).not.toHaveClass(/\bdark\b/);
  await page.reload();
  await expect(mode).toHaveValue('Light');
  await expect(root).not.toHaveClass(/\bdark\b/);
  await mode.selectOption('Dark');
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(root).toHaveClass(/\bdark\b/);
  await page.reload();
  await expect(mode).toHaveValue('Dark');
  await expect(root).toHaveClass(/\bdark\b/);
  await mode.selectOption('System');
  await expect(root).not.toHaveClass(/\bdark\b/);
  await page.reload();
  await expect(mode).toHaveValue('System');
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(root).toHaveClass(/\bdark\b/);
});

for (const [vMode, vDevice, vIsDark] of [
  ['Dark', 'light', true], ['Light', 'dark', false],
  ['System', 'dark', true], ['System', 'light', false]
] as const) {
  test(`REQ-UI-010 AstroLyfe TR-025 saved ${vMode} on ${vDevice} before Blazor starts`, async ({ page }) => {
    const vSelector = page.getByRole('combobox', { name: 'Theme mode' });
    await page.emulateMedia({ colorScheme: vDevice });
    // Change away first so even the initial System choice is explicitly persisted.
    await vSelector.selectOption(vMode === 'Dark' ? 'Light' : 'Dark');
    await vSelector.selectOption(vMode);
    await expect.poll(() => page.evaluate(() => localStorage.getItem('trblazeui.themeMode'))).toBe(vMode);

    let vResume!: () => void;
    const vGate = new Promise<void>(aResolve => { vResume = aResolve; });
    const vBoot = /\/_framework\/blazor\.(web|webassembly)\.js/;
    await page.route(vBoot, async aRoute => {
      await vGate;
      await aRoute.continue();
    });
    try {
      await Promise.all([page.waitForRequest(vBoot), page.reload({ waitUntil: 'commit' })]);
      await page.locator('body').waitFor({ state: 'attached' });
      const vBefore = await page.evaluate(() => {
        const vScript = document.head.querySelector('script[src$="/theme-mode-init.js"]');
        const vStyles = document.head.querySelector('link[rel="stylesheet"],style');
        return {
          beforeStyles: !!(vScript && vStyles && (vScript.compareDocumentPosition(vStyles) & Node.DOCUMENT_POSITION_FOLLOWING)),
          dark: document.documentElement.classList.contains('dark'),
          interactive: 'Blazor' in window
        };
      });
      expect(vBefore).toEqual({ beforeStyles: true, dark: vIsDark, interactive: false });
    } finally {
      vResume();
    }
    await expect(vSelector).toBeEnabled();
    await expect(vSelector).toHaveValue(vMode);
    expect(await page.evaluate(() => document.documentElement.classList.contains('dark'))).toBe(vIsDark);
  });
}

for (const [id, name] of [['photos', 'sample.HEIC'], ['limited', 'sample.heic']]) {
  test(`REQ-UI-002 AstroLyfe TR-037 ${id} delivers ${name} with icon despite decode failure`, async ({ page }) => {
    await page.locator(`#${id}`).setInputFiles(photo(name));
    await expect(page.getByTestId('selected')).toHaveText(name);
    const row = page.getByTestId(id).getByText(name, { exact: true }).locator('../..');
    await expect(row.locator('img')).toHaveCount(0);
    await expect(row.locator('svg').first()).toBeVisible();
  });
}

test('REQ-UI-002 AstroLyfe TR-037 oversized batch identifies refused file and retains accepted files', async ({ page }) => {
  await page.locator('#limited').setInputFiles(['one', 'two', 'three'].map(n => photo(`${n}.heic`, 'application/octet-stream', 42)));
  await expect(page.getByTestId('limited')).toContainText('three.heic: Maximum 2 files allowed');
  await expect(page.getByTestId('selected')).toHaveText('one.heic, two.heic');
});

test('REQ-UI-002 AstroLyfe TR-037 type and size refusals explain why', async ({ page }) => {
  await page.locator('#limited').setInputFiles([photo('wrong.txt', 'text/plain', 12), photo('big.heic', 'image/heic', 11000000)]);
  await expect(page.getByTestId('limited')).toContainText('wrong.txt is not an accepted file type');
  await expect(page.getByTestId('limited')).toContainText('big.heic exceeds 10 MB limit');
  await expect(page.getByTestId('selected')).toBeEmpty();
});

test('REQ-UI-002 AstroLyfe TR-037 valid PNG still previews alongside an unreadable image', async ({ page }) => {
  const buffer = await page.locator('h1').first().screenshot();
  await page.locator('#limited').setInputFiles([photo('broken.png', 'image/png', 128),
    { name: 'valid.png', mimeType: 'image/png', buffer }]);
  await expect(page.getByTestId('selected')).toHaveText('broken.png, valid.png');
  await expect(page.getByTestId('limited').locator('img')).toHaveAttribute('alt', 'valid.png');
  await expect.poll(() => page.getByAltText('valid.png').evaluate((aImage: HTMLImageElement) => aImage.naturalWidth)).toBeGreaterThan(0);
});
