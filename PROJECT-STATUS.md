---
project: TrBlazeUI
last_updated: 2026-12-31
current_phase: Phase 1 of 1 (The library as built to 2026-12-07) · Release — handoff done, 127 of 127 verified
last_verified_build: PASS
last_verified_date: 2026-12-31
---

# TrBlazeUI — Status

## Where I am

All 15 Kal and Chatur requirements passed on 31 December. The other 112 keep their earlier results. The broader run passed 307 tests and skipped three external checks. After the upload and PIN startup fixes, all 39 focused tests passed. The verifier repeated eight PIN tests successfully. App rechecks remain open. Nothing was published. [Results and pictures](run-output/2026-12-31/index.html).

## Next command to run

Claude Code:
```
(owner) commit, then build and publish the package — its shipped documents are current; no agent command
```
OpenCode:
```
(owner) commit, then build and publish the package — its shipped documents are current; no agent command
```
Why: every row in this phase's scope is terminal and the shipped documents were brought up to date; working docs/TrBlazeUI-Checklist.md.

## Open requirements

| Status | Count |
|---|---|
| Not Started | 0 |
| In Progress | 0 |
| Implemented | 0 |
| Needs re-verify | 0 |
| Blocked | 0 |

- None

## Known blockers

- Native Mac window checks need a visible window. Android used a test WebView, not Kal.
- Older `Microsoft.AspNetCore.Components.*` pins can stop restore (NU1605). See release notes.
- REQ-FN-004: earlier HTTP 401 responses did not prove package availability.
- The demos request external Quill assets. [Earlier offline results](run-output/2026-12-26-accessibility-placement/pairs.tsv). The new test used local Quill.
- No .NET test project exists in the solution. TechieFlow TF-012 tracks the misleading restore-only pass.
- AstroLyfe width and TR-036 need checks in that app. Mac app integration remains unmeasured in AstroLyfe, Sevak and TrStudio. TF-011 remains open.
- DateRangePicker: on a phone the months are wider than the window; its buttons are in reach.
- Submenu placement still mixes units under CSS `zoom`.
- `tests/mac-aot/run.sh`: 51 demo pages not run.

## Verification log

Last five passes; older passes live in `docs/metrics/gates.jsonl`.

| Date | Phase | Result | Status table |
|---|---|---|---|
| 2026-12-26 | owner-findings | 110/112 Verified | docs/TrBlazeUI-Checklist.md#requirements-status |
| 2026-12-26 | owner-findings | 108/112 Verified | docs/TrBlazeUI-Checklist.md#requirements-status |
| 2026-12-26 | verify-phase | 111/112 Verified | docs/TrBlazeUI-Checklist.md#requirements-status |
| 2026-12-26 | owner-findings + handoff | 112/112 Verified | docs/TrBlazeUI-Checklist.md#requirements-status |
| 2026-12-31 | owner-findings + handoff | 127/127 Verified | docs/TrBlazeUI-Checklist.md#requirements-status |

## Library feedback summary

- Blazor-ApexCharts: 1 open · 0 closed — docs/TrBlazeUI-Blazor-ApexCharts-Feedback.md
- Blazor: 1 open · 0 closed — docs/TrBlazeUI-Blazor-Feedback.md
- TechieFlow: 6 open · 1 fixed upstream, not yet re-checked (TF-006) · 5 closed — docs/TrBlazeUI-TechieFlow-Feedback.md

## Standards compliance

- Last check 2026-12-31: 0 warnings, 0 errors. Release build on macOS via dotnet (rung 1). The run used isolated settings and kept the owner's verification history intact.

## Deferred / future

- Owner's call, not built: Chip, read-only InputOTP, Calendar day counts (MyDiary GLM-5.3).
- A DateRangePicker that fits a phone; its quick choices also ignore MinDays and MaxDays.
- Tailwind v3 Play can still double other `translate-*` moves.
- TrStudio TR-016 needs the rendered class from TrStudio's Mac web view.
- Register `ContextMenuSub` in its list as Menubar now does (TR-023 cause).
- Submenu pull-back margin as a parameter.
- No test forces the portal-timeout inline fallback.
- `tools/splat-audit`: report `ApexChart.Dispose` upstream.
- Delete the stray `c2.0.5` tag (owner).
- Test with real assistive technology.
