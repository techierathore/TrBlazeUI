import { defineConfig } from '@playwright/test';
import { setting } from './tests/verify/_settings';
export default defineConfig({
  // The teardown checks measure the same server log. Do not overlap their windows
  // with the intentional old-version failure or another test's forced disconnect.
  workers: 1,
  testDir: './tests/verify',
  // tests/verify/ holds two kinds of file. The *.spec.ts files are @playwright/test specs the
  // runner owns. The *.spec.js files are standalone plain-Playwright scripts, each run directly
  // with `SMOKE_URL=… node tests/verify/<name>.spec.js`; they self-execute on import, so leaving
  // them in the default testMatch made the runner launch them at collection time and abort the
  // whole run on the first one whose SMOKE_URL was unset. Only .ts is collected.
  testMatch: '**/*.spec.ts',
  outputDir: './tests/.artifacts/test-results',
  reporter: 'line',
  use: { baseURL: setting('BASE_URL'), headless: true, screenshot: 'only-on-failure', trace: 'retain-on-failure',
    ...(process.env.TF_LOCAL_DEMO === '1' ? {
      serviceWorkers: 'block' as const,
      launchOptions: { args: ['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1'] },
    } : {}),
  },
});
