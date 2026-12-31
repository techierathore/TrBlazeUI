// Acceptance tests for the feedback read on 28 Nov 2026, rows REQ-UI-092 to REQ-UI-095:
//   REQ-UI-092 Chatur TR-030   — the icon tables are embedded data, not a large generated method
//   REQ-UI-093 TechieBlog TR-078 — a whole-box padding replaces the per-side defaults before it
//   REQ-UI-094 Chatur TR-028   — SelectSeparator exists; the AlertDialog example uses Button children
//   REQ-UI-095 Sevak (Senders) — a Select with MatchTriggerWidth="false" opens and picks, no error
//
// Page: /verify-nov28. The title starts with the checklist row id (tf-verify-tests.sh).
// Base URL: BASE_URL, else the demo's default http://localhost:5213.
// REQ-UI-092's first test needs no browser: it runs tests/verify/tools/IconDataCheck on the
// Release build output (build first: tf-build.sh build TrBlazeUI.sln -- -c Release -p:CI=true).
import { setting } from './_settings';
import { test, expect, type Page } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, mkdtempSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { homedir } from 'node:os';

const BASE = setting('BASE_URL') || 'http://localhost:5213';
const ROOT = resolve(__dirname, '..', '..');

/** Opens the harness and collects page errors so a render exception cannot slip by. */
async function openPage(aPage: Page): Promise<string[]> {
  const vErrors: string[] = [];
  aPage.on('pageerror', (e) => vErrors.push(e.message));
  aPage.on('console', (m) => { if (m.type() === 'error') vErrors.push(m.text()); });
  await aPage.goto(`${BASE}/verify-nov28`, { waitUntil: 'networkidle' });
  await aPage.waitForSelector('[data-testid="verify-heading"]');
  await aPage.waitForTimeout(1500);
  return vErrors;
}

/** Compile the file-based tool once per worker without the CLI's per-user file-app cache. */
let vChecker: string | undefined;
function compileChecker(aDotnet: string, aTool: string) {
  const vFolder = mkdtempSync(join(ROOT, 'tests/.artifacts/icon-check-'));
  writeFileSync(join(vFolder, 'Program.cs'), readFileSync(aTool, 'utf8').replace(/^#:.*$/gm, ''));
  writeFileSync(join(vFolder, 'Checker.csproj'), `<Project Sdk="Microsoft.NET.Sdk.Web">
    <PropertyGroup>
      <TargetFramework>net10.0</TargetFramework>
      <ImplicitUsings>enable</ImplicitUsings>
      <Nullable>enable</Nullable>
      <RestoreSources>$(MSBuildProjectDirectory)</RestoreSources>
    </PropertyGroup>
  </Project>`);
  execFileSync(aDotnet, ['build', join(vFolder, 'Checker.csproj'), '-c', 'Release',
    '--artifacts-path', join(vFolder, 'artifacts')], { encoding: 'utf8', timeout: 300000 });
  return join(vFolder, 'artifacts/bin/Checker/release/Checker.dll');
}

/** Runs the checker and keeps the diagnostic output on failure. */
function iconDataCheck(aArgs: string[]): { out: string; code: number } {
  const vHomeDotnet = join(homedir(), '.dotnet', 'dotnet');
  const vDotnet = setting('DOTNET_EXE') || (existsSync(vHomeDotnet) ? vHomeDotnet : 'dotnet');
  const vTool = join(ROOT, 'tests', 'verify', 'tools', 'IconDataCheck', 'IconDataCheck.cs');
  try {
    vChecker ??= compileChecker(vDotnet, vTool);
    return { out: execFileSync(vDotnet, [vChecker, ...aArgs], { encoding: 'utf8', timeout: 300000 }), code: 0 };
  } catch (e) {
    const vError = e as { stdout?: string; stderr?: string; status?: number };
    return { out: `${vError.stdout ?? ''}${vError.stderr ?? ''}`, code: vError.status ?? 1 };
  }
}

const ICON_DLLS = ['Lucide', 'Heroicons', 'Feather'].map((aSet) => {
  const vName = `TrBlazeUI.Icons.${aSet}`;
  const vBuild = join(ROOT, 'tests', '.artifacts', 'build', 'bin', vName, 'release');
  return join(existsSync(vBuild) ? vBuild : join(ROOT, 'src', vName, 'bin', 'Release', 'net10.0'), `${vName}.dll`);
});

test.describe('Chatur TR-030 — icons render in a precompiled Mac app', () => {
  test('REQ-UI-092 no icon assembly has a method over 8 KB of IL or uses Regex', () => {
    test.setTimeout(600000);
    for (const vDll of ICON_DLLS) expect(existsSync(vDll), `${vDll} is built`).toBe(true);
    const vResult = iconDataCheck(['size', ...ICON_DLLS]);
    console.log(vResult.out);
    expect(vResult.out).not.toContain('FAIL');
    expect(vResult.code).toBe(0);
  });

  test('REQ-UI-092 the attribute stripping matches the regular expression it replaced on every icon', () => {
    test.setTimeout(600000);
    for (const vDll of ICON_DLLS) {
      const vResult = iconDataCheck(['strip', vDll]);
      console.log(vResult.out);
      expect(vResult.code, vResult.out).toBe(0);
    }
  });

  test('REQ-UI-092 every icon set draws from its embedded table, aliases included', async ({ page }) => {
    const vErrors = await openPage(page);
    for (const vId of ['lucide-folder', 'lucide-alias', 'hero-outline', 'hero-solid', 'hero-mini', 'hero-micro', 'feather-feather']) {
      const vIcon = page.getByTestId(vId);
      await expect(vIcon, vId).toHaveJSProperty('tagName', 'svg');
      expect(await vIcon.evaluate((e) => e.childElementCount), `${vId} has shapes`).toBeGreaterThan(0);
    }
    // The colour reaches the shapes: no inner stroke attribute is left to override the outer one.
    expect(await page.getByTestId('lucide-alias').getAttribute('stroke')).toBe('red');
    expect(await page.getByTestId('lucide-alias').evaluate((e) => e.querySelectorAll('[stroke]').length)).toBe(0);
    expect(await page.getByTestId('feather-feather').evaluate((e) => e.querySelectorAll('[stroke]').length)).toBe(0);
    expect(await page.getByTestId('hero-solid').evaluate((e) => e.querySelectorAll('[fill],[stroke]').length)).toBe(0);
    await expect(page.locator('[data-trblazeui-missing-icon]')).toHaveCount(0);
    expect(vErrors.filter((e) => /unhandled|Exception/i.test(e))).toEqual([]);
  });
});

test.describe('TechieBlog TR-078 — a card part keeps the caller\'s padding', () => {
  test('REQ-UI-093 a header-less CardContent with p-6 has 24 px on every side and no pt-0', async ({ page }) => {
    await openPage(page);
    const vContent = page.getByTestId('content-p6');
    const vClass = (await vContent.getAttribute('class')) ?? '';
    expect(vClass.split(/\s+/)).not.toContain('pt-0');
    const vPadding = await vContent.evaluate((e) => { const s = getComputedStyle(e); return [s.paddingTop, s.paddingRight, s.paddingBottom, s.paddingLeft]; });
    expect(vPadding).toEqual(['24px', '24px', '24px', '24px']);
  });

  test('REQ-UI-093 CardFooter with p-6 gets its top padding back; the defaults are unchanged', async ({ page }) => {
    await openPage(page);
    expect(await page.getByTestId('footer-p6').evaluate((e) => getComputedStyle(e).paddingTop)).toBe('24px');
    // Under a header the default still has no top padding, and a sides-only class keeps it too.
    expect(await page.getByTestId('content-default').evaluate((e) => getComputedStyle(e).paddingTop)).toBe('0px');
    const vSides = await page.getByTestId('content-px2').evaluate((e) => { const s = getComputedStyle(e); return [s.paddingTop, s.paddingLeft, s.paddingBottom]; });
    expect(vSides).toEqual(['0px', '8px', '24px']);
  });
});

test.describe('Chatur TR-028 — SelectSeparator compiles and the AlertDialog example works as written', () => {
  test('REQ-UI-094 SelectSeparator draws a line that is not an option', async ({ page }) => {
    const vErrors = await openPage(page);
    const vTrigger = page.getByTestId('copy-trigger');
    const vList = page.getByRole('listbox');
    await expect(async () => {
      if (!(await vList.isVisible())) await vTrigger.click();
      await expect(vList).toBeVisible({ timeout: 2000 });
    }).toPass({ timeout: 20000 });
    const vSeparator = page.getByTestId('copy-separator');
    await expect(vSeparator).toHaveAttribute('role', 'separator');
    expect((await vSeparator.boundingBox())!.height).toBeCloseTo(1, 0);
    await expect(page.getByRole('option')).toHaveCount(3);
    await page.getByRole('option', { name: 'New branch…' }).click();
    await expect(page.getByTestId('copy-echo')).toHaveText('new');
    expect(vErrors.filter((e) => /unhandled|Exception/i.test(e))).toEqual([]);
  });

  test('REQ-UI-094 the AlertDialog parts with Button children are real buttons that close and act', async ({ page }) => {
    await openPage(page);
    await page.getByTestId('remove-open').click();
    await expect(page.getByRole('alertdialog')).toBeVisible();
    await page.getByTestId('remove-cancel').click();
    await expect(page.getByRole('alertdialog')).toBeHidden();
    await page.getByTestId('remove-open').click();
    await page.getByTestId('remove-confirm').click();
    await expect(page.getByRole('alertdialog')).toBeHidden();
    await expect(page.getByTestId('remove-count')).toHaveText('1');
  });

  test('REQ-UI-094 the AI reference shows Button children in the AlertDialog example and lists SelectSeparator', () => {
    const vReference = readFileSync(join(ROOT, 'docs', 'TrBlazeUI-AI-Reference.md'), 'utf8');
    expect(vReference).not.toContain('<AlertDialogCancel>Cancel</AlertDialogCancel>');
    expect(vReference).toMatch(/<AlertDialogCancel><Button[^>]*>Cancel<\/Button><\/AlertDialogCancel>/);
    expect(vReference).toContain('SelectSeparator');
  });
});

test.describe('Sevak Senders — a Select with MatchTriggerWidth="false"', () => {
  test('REQ-UI-095 the Senders mailbox picker opens, grows past its button and picks, with no error', async ({ page }) => {
    const vErrors = await openPage(page);
    const vTrigger = page.getByTestId('mailbox-trigger');
    const vList = page.getByRole('listbox');
    await expect(async () => {
      if (!(await vList.isVisible())) await vTrigger.click();
      await expect(vList).toBeVisible({ timeout: 2000 });
    }).toPass({ timeout: 20000 });
    await expect(page.getByRole('option')).toHaveCount(3);
    await page.getByRole('option', { name: /home\.household\.bills/ }).click();
    await expect(page.getByTestId('mailbox-echo')).toHaveText('home');
    await expect(vTrigger).toContainText('home.household.bills@example-family.org');
    expect(vErrors.filter((e) => /unhandled|Exception|MatchTriggerWidth/i.test(e))).toEqual([]);
  });

  test('REQ-UI-095 the shape of the release before fails as Sevak saw: the text reaches a bool', async ({ page }) => {
    await page.goto(`${BASE}/verify-nov28-old/text`, { waitUntil: 'networkidle' });
    await expect(page.getByTestId('old-shape-error')).toContainText("Unable to set property 'MatchTriggerWidth'");
    await expect(page.getByTestId('old-shape-error')).toContainText('Boolean');
  });
});
