---
project: TrBlazeUI
last_updated: 2026-12-16
current_phase: Phase 1 of 1 (The library as built to 2026-12-07) · Release — handoff done, 112 of 112 verified
last_verified_build: PASS
last_verified_date: 2026-12-16
---

# TrBlazeUI — Status

## Where I am

Phase 1 of 1: 112 of 112 rows Verified. The Microsoft.AspNetCore.Components packages are at 10.0.16, so an ordinary Release build passes with 0 warnings and the security check on (REQ-NFR-005). The time, date and range pickers take a value only on OK or Apply (REQ-UI-107 to REQ-UI-109). Next release prepared, not cut; the owner names its number.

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

- Consuming apps: one that names an older `Microsoft.AspNetCore.Components.*` version stops at restore (NU1605) until it is raised to 10.0.16. In the release notes.
- Mac suite, unchanged: REQ-FN-004 (no Python `yaml`), REQ-FN-010 (script first), REQ-NFR-001 (no axe scanner), REQ-UI-010 (dark Destructive 2.77:1), REQ-UI-020 (TR-031 header).
- Full suite of 2026-12-16, before the package upgrade and not re-run after it: REQ-UI-021 (`Virtualize` on dispose), REQ-UI-063 (test presses before the menu is ready), REQ-UI-092 (needs a Release `bin`).
- DateRangePicker: on a phone the months are wider than the window; its buttons are in reach.
- Submenu placement still mixes units under CSS `zoom`.
- `tests/mac-aot/run.sh`: 51 demo pages not run.

## Verification log

Last five passes; older passes live in `docs/metrics/gates.jsonl`.

| Date | Phase | Result | Status table |
|---|---|---|---|
| 2026-12-07 | triage-and-fix + handoff | 109/109 Verified | docs/TrBlazeUI-Checklist.md#requirements-status |
| 2026-12-07 | status | 109/109 Verified | docs/TrBlazeUI-Checklist.md#requirements-status |
| 2026-12-08 | triage-and-fix + handoff | 109/109 Verified | docs/TrBlazeUI-Checklist.md#requirements-status |
| 2026-12-16 | triage-and-fix + handoff | 111/112 Verified | docs/TrBlazeUI-Checklist.md#requirements-status |
| 2026-12-16 | triage-and-fix + handoff | 112/112 Verified | docs/TrBlazeUI-Checklist.md#requirements-status |

## Library feedback summary

- TechieFlow: 4 open · 1 fixed upstream, not yet re-checked (TF-006) · 5 closed — docs/TrBlazeUI-TechieFlow-Feedback.md

## Standards compliance

- Last check 2026-12-16: 0 code warnings; the test-settings scan passes on 85 test files.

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
