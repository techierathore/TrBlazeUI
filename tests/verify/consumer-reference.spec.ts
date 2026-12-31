import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

function section(aName: string) {
  const vText = readFileSync(resolve(__dirname, '../../docs/TrBlazeUI-AI-Reference.md'), 'utf8');
  return vText.split(`\n### ${aName}\n`)[1]?.split('\n### ')[0] ?? '';
}

test('REQ-UI-113 Kal TR-UI-004: host setup includes both local Quill assets', () => {
  const vSetup = section('RichTextEditor');
  expect(vSetup).toContain('href="lib/quill/quill.core.css"');
  expect(vSetup).toContain('src="lib/quill/quill.js"');
  expect(vSetup).toMatch(/before Blazor/i);
});

test('REQ-UI-112 Kal TR-UI-003: phone tests know when to look for the sidebar', () => {
  expect(section('SidebarProvider')).toMatch(/on phones.*mounted only while open/i);
});
