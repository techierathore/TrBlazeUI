# Repeat the local browser checks

## Kal and Chatur acceptance checks

Use a clean copy under `tests/.artifacts/` with its own local ports. Keep the existing checkout's settings unchanged. In that copy, the following command starts the three demo hosts and runs the focused checks in headless Chromium:

```sh
python3 tests/verify/start.py node_modules/.bin/playwright test \
  kal-input req-kal-shell consumer-reference rich-dec upload-dec req-ui-124 otp-startup host-check
```

`kal-input` matches both the forms and OTP files. `otp-startup` delays the focus script on Server, Auto and WebAssembly, then types as soon as the boxes are enabled. `host-check` checks the same controls on Auto and WebAssembly without a script delay. `rich-dec` uses the real Quill 2.0.3 distribution from `node_modules/quill/dist/` when available, otherwise the demo's CDN. For offline testing, provide the local distribution in the copy. No Mac window tests are in this selection.

### Android picker, REQ-UI-123

The browser check alone does not prove that Android enables the files. Use SDK 36, build tools 36.0.0, JDK 21 and a fresh disposable Android 16 emulator named `Upload123`. Use an isolated AVD home, a private adb server and `-no-window -no-audio -no-snapshot`. Never target a personal device. Start the Server demo on loopback in the copy. Set `ANDROID_HOME`, `JAVA_HOME`, `ADB_PORT`, `SERIAL`, `DEMO_PORT` and an absolute `EVIDENCE` directory. From the copy root:

```sh
fixture="$PWD/tests/verify/android-upload"
mkdir -p tests/.artifacts "$EVIDENCE"
work=$(mktemp -d "$PWD/tests/.artifacts/picker.XXXXXX")
cd "$work"
bash "$fixture/build.sh"
bash "$fixture/run.sh" "$ADB_PORT" "$SERIAL" "$DEMO_PORT" "$EVIDENCE" after
```

The activity sends the WebView's unmodified accept tokens to Android's document picker. The test checks each file by name, checks its enabled state, activates it and waits for the same name in the demo. Success requires both `selected` results. The test writes sample files to the disposable emulator's Download folder. Stop that emulator and its private adb server, then remove the disposable home and work directory, including the test signing key. Do not ship the test APK.

## Full suite

The default hosts are Server 5213, Wasm 5184 and Auto 5185. Leave them free. `package-placement.spec.ts` serves the isolated consumer's installed static assets, with no demo scripts. `short-filter.spec.ts` separately withholds the real local Floating UI module. Normal placement must not need a CDN. The demo editor's Quill requests are independent.

Keep each set's `tests/.artifacts/test-results` and `tests/.artifacts/verify` before another run. The starter's `verify-…/accessibility/primitive-routes.json` records expected controls, Tab order, missed controls and axe targets. Without the starter the file goes in the individual test output. The four component scans write `verify/req-nfr-001/axe.json`. Store package API responses in a separate `package-replies/` directory. Zero .NET tests is not a pass: the solution contains demo and library projects, not a .NET test project.

From the repository root, with the .NET SDK, Python 3, Node, the project’s Playwright packages and its Chromium already available:

```sh
python3 tests/verify/start.py
```

The December Mac took **25 min 10 s normally and 24 min 54 s with outside browser resources blocked** for the browser sets alone. Restore, compilation, packing, the two consumer builds and startup take additional time. Run one set at a time: the demos, the framework output directory and several log checks are shared.

`TF_LOCAL_DEMO=1` blocks outside names in the Playwright Chromium configuration and applies a local content policy in WebKit. Standalone `ui-*.spec.js` processes launch their own Chromium and need the same resolver rules. For the measured run see `run-output/2026-12-26-accessibility-placement/child.cjs` and `live.sh`. Do not confuse this with the separate module-withheld fallback checks.

The starter forces a Release restore and build through `tf-build.sh` with `CI=true`. It prints the run folder under `tests/.artifacts/verify-…`. Keep `build.json`, `build.log`, `project.assets.json`, `consumers.log` and the three host logs. The build manifest identifies the exact log reported by the build wrapper, the Components graph and the three Release hosts by SHA-256. A newer filename proves nothing. Tests only use a live run marker. `--reuse-build tests/.artifacts/verify-…` before a command checks the identified outputs again and starts new consumers and hosts, not a new build.

Before any browser test, the starter runs `tests/package/codex-agent-deployment.sh` with a fresh empty writable package directory checked inside this run. Existing packages are a fallback only. The `fixture/consumer` project must receive the agent; `fixture/preserve-consumer` must keep its own agent and configuration. Missing isolation means not measured; an attempted build that fails is a failure. A standalone Playwright invocation cannot supply the build or consumer evidence.

`tests/verify/testsettings.json` supplies `Verify.BaseUrl` (Server), `WasmUrl`, `AutoUrl` and `ExternalChecks`. `tests/verify/testsettings.Local.json` overrides individual values, for example:

```json
{ "Verify": { "BaseUrl": "http://localhost:5313", "WasmUrl": "http://localhost:5284", "AutoUrl": "http://localhost:5285", "ExternalChecks": false } }
```

Use three free local ports. The starter finds the Wasm development server in the resolved package graph. It waits for each process to listen and answer HTTP before starting the command. The foreground command can be replaced, for example `python3 tests/verify/start.py node_modules/.bin/playwright test mac-window.spec.ts`. Normal exit, test failure or interruption ends the hosts; check the three `stopped` lines. Mac window checks need Swift, AppKit and WebKit. The helper sends events directly to its own view. The last focus check holds that view’s animation callbacks while a second local click moves to a text field.

**External checks default to off.** Offline restore needs previously cached packages. It does not establish the result of an enabled audit. Only on an authorized connected run, set `Verify.ExternalChecks` to `true` in the local override to allow release, commit and workflow API requests, an audited restore and the fresh NuGet advisory check. The switch does not block the demo’s own runtime resources. A separate run without those resources distinguishes observed requests from dependencies. Only a project-local `node_modules/@axe-core/playwright` counts for accessibility. Absence leaves the scan unmeasured; a broken scanner or a reported violation fails.
