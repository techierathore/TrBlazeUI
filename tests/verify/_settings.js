// The browser tests' settings: tests/verify/testsettings.json with the machine's own
// testsettings.Local.json over it. A script started by another test may be handed a value on its
// command line (--OUT_DIR=…). Nothing is read from the environment (tf-standards-scan.py).
const fs = require('fs');
const path = require('path');

const KEYS = {
  BASE_URL: 'BaseUrl', SMOKE_URL: 'BaseUrl', APP_LOG: 'AppLog', OUT_DIR: 'OutDir', ROUTES: 'Routes',
  SWEEP_SHARD: 'SweepShard', DOTNET_EXE: 'DotnetExe', DISPOSE_BATCH: 'DisposeBatch',
  DISPOSE_WAIT_MS: 'DisposeWaitMs', TR013_WAIT_MS: 'Tr013WaitMs',
};

function load(aFile) {
  const vPath = path.join(__dirname, aFile);
  if (!fs.existsSync(vPath)) return {};
  return JSON.parse(fs.readFileSync(vPath, 'utf8').replace(/^﻿/, '')).Verify || {};
}

const VERIFY = { ...load('testsettings.json'), ...load('testsettings.Local.json') };

/** Returns the setting, or undefined so the caller's own default applies. */
function setting(aName) {
  const vArg = process.argv.find((a) => a.startsWith(`--${aName}=`));
  if (vArg) return vArg.slice(aName.length + 3);
  const vValue = VERIFY[KEYS[aName]];
  return vValue === undefined || vValue === '' ? undefined : String(vValue);
}

module.exports = { setting };
