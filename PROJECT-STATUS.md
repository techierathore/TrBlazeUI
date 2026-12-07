---
project: TrBlazeUI
last_updated: 2026-12-07
current_phase: Phase 1 of 1 (The library as built to 2026-12-07) · Release — handoff done, 109 of 109 verified
last_verified_build: PASS
last_verified_date: 2026-12-07
---

# TrBlazeUI — Status

## Where I am

Phase 1 of 1: 109 rows Verified, kept whole. Owner chose a second phase: the next new requirement opens it (new BRD and checklist for phase 2, phase setting 2), not a new phase 1 row. Next release prepared, not cut: REQ-UI-101 to REQ-UI-106; the owner names its number. Build 0 warnings. Browser suite 2026-12-07: 160 passed, 11 failed.

## Next command to run

Claude Code:
```
(owner) commit, then build and publish the package — its shipped documents are current; no agent command
```
OpenCode:
```
(owner) commit, then build and publish the package — its shipped documents are current; no agent command
```
Why: every row in this phase's scope is terminal and the shipped documents were brought up to date.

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

- Mac suite failures: REQ-FN-004 (no Python `yaml`), REQ-FN-010 (needs a script run first), REQ-NFR-001 (axe scanner not found), REQ-UI-092 two tests (need `bin/Release`).
- Also failing, not traced to these changes: REQ-UI-020 TR-031 header alignment, REQ-UI-063 File menu arrows.
- Under the full suite only: REQ-UI-020 TR-039, REQ-UI-026, REQ-UI-028, REQ-UI-079; each passed alone.
- Submenu placement still mixes units under CSS `zoom`.
- Chatur TR-030: not a library fault; Chatur's own Mac run is still to do.
- `tests/mac-aot/run.sh`: 51 demo pages and its `all` scenario were not run.
- Replies go only in this repository's `docs/` copies (owner's rule of 2026-11-19).
- TrStudio TR-016 needs the rendered class from TrStudio's Mac web view.
- CHANGELOG 2.2.3 to 2.2.5 not split by release; 2.1.10 and 2.2.0 have no section.
- The MAUI WebView reload was not driven (no MAUI demo).

## Verification log

Last five passes; older passes live in `docs/metrics/gates.jsonl`.

| Date | Phase | Result | Status table |
|---|---|---|---|
| 2026-11-19 | triage-and-fix + handoff | 95/95 Verified | docs/TrBlazeUI-Checklist.md#requirements-status |
| 2026-11-28 | triage-and-fix + handoff | 103/103 Verified | docs/TrBlazeUI-Checklist.md#requirements-status |
| 2026-12-07 | triage-and-fix + handoff | 108/108 Verified | docs/TrBlazeUI-Checklist.md#requirements-status |
| 2026-12-07 | triage-and-fix + handoff | 109/109 Verified | docs/TrBlazeUI-Checklist.md#requirements-status |
| 2026-12-07 | status | 109/109 Verified | docs/TrBlazeUI-Checklist.md#requirements-status |

## Library feedback summary

- TechieFlow: 3 open (TF-007, TF-008, TF-009) · 1 fixed upstream, not yet re-checked (TF-006) · 5 closed — docs/TrBlazeUI-TechieFlow-Feedback.md

## Standards compliance

- Last check 2026-12-07: build 0 warnings; test-settings scan passes on 81 test files.

## Deferred / future

- Owner's call, not built: Chip, read-only InputOTP, Calendar day counts (MyDiary GLM-5.3).
- Register `ContextMenuSub` in its list as Menubar now does (TR-023 cause).
- Submenu pull-back margin as a parameter.
- Dark Destructive Button text 2.77:1.
- No test forces the portal-timeout inline fallback.
- Framework `Virtualize` throws on dispose; not fixable here.
- `tools/splat-audit`: report `ApexChart.Dispose` upstream.
- Delete the stray `c2.0.5` tag (owner).
- Test with real assistive technology.
