import { test, expect } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import * as path from 'node:path';
import { setting } from './_settings';

function runWindow(aRoute: string, ...aArgs: string[]) {
  const vId = process.env.TF_VERIFY_RUN;
  test.skip(process.platform !== 'darwin' || !vId, 'Not measured: needs the Mac starter and WKWebView.');
  const vDir = path.resolve('tests/.artifacts', vId!);
  const vExe = path.join(vDir, 'zoom-webkit');
  const vSwift = spawnSync('swiftc', ['-module-cache-path', path.join(vDir, 'modules'),
    'tests/verify/tools/zoom-webkit.swift', '-o', vExe], { encoding: 'utf8' });
  test.skip(vSwift.error?.message.includes('ENOENT') || /no such module 'WebKit'/.test(vSwift.stderr || ''),
    'Not measured: Mac Swift compiler or WebKit missing.');
  expect(vSwift.status, vSwift.stderr).toBe(0);
  console.log(vId, readFileSync(path.join(vDir, 'active.json'), 'utf8'));
  const vOptions = process.env.TF_LOCAL_DEMO === '1' ? ['--local-only'] : [];
  const vResult = spawnSync(vExe, [setting('BASE_URL') + aRoute, ...aArgs, ...vOptions], { encoding: 'utf8', timeout: 65000 });
  console.log(vResult.stdout, vResult.stderr);
  expect(vResult.status, vResult.stdout).toBe(0);
  expect(vResult.stdout).not.toMatch(/FAIL|ERROR/);
  return vResult.stdout.trim();
}

test.describe.configure({ timeout: 150000 });
test('REQ-UI-105 WebKit Select and Popover placement', () => {
  const vLines = runWindow('/verify-dec07', 'tests/verify/tools/zoom-check.js').split('\n');
  expect(vLines).toHaveLength(6);
  for (const vZoom of [1, 1.3, 0.8]) {
    for (const vControl of ['Select', 'Popover']) {
      expect(vLines.some(aLine => aLine.startsWith(`PASS ${vControl} zoom ${vZoom}:`))).toBe(true);
    }
  }
});

test('REQ-UI-105 WebKit 150% Select and Actions', () => {
  const vRows = JSON.parse(runWindow('/examples/controls', 'tests/verify/tools/studio-zoom.js', '--tall'));
  expect(vRows.map((aRow: any) => aRow.vActual)).toEqual(['Two', 'Close']);
});

test('REQ-UI-002 WebKit pointer, typing and dismissal', () => {
  expect(runWindow('/verify-multi', '--multi')).toContain('PASS no focus theft');
});
