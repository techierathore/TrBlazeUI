---
project: TrBlazeUI
last_updated: 2026-12-08
current_phase: Phase 1 of 1 (The library as built to 2026-12-07) · Release — handoff done, 109 of 109 verified
last_verified_build: PASS
last_verified_date: 2026-12-08
---

# TrBlazeUI — Status

## Where I am

Phase 1 of 1: 109 rows Verified. AstroLyfe TR-033 to TR-035 fixed on 2026-12-08 and re-verified (REQ-UI-005, REQ-UI-002, REQ-FN-006): an empty DataTable keeps its header, the Switch thumb moves by margin, pack stamps the version into the shipped reference. Next release prepared, not cut; the owner names its number. Build 0 warnings.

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

- Tailwind v3 Play beside the v4 stylesheet can still double other `translate-*` moves.
- Mac suite, unchanged: REQ-FN-004 (no Python `yaml`), REQ-FN-010 (script first), REQ-NFR-001 (no axe scanner).
- Also failing on the code before this run: REQ-UI-010 dark Destructive 2.77:1 (re-measured 2026-12-08; CHANGELOG now says so), REQ-UI-020 TR-031 header (`flow-end`).
- Submenu placement still mixes units under CSS `zoom`.
- Chatur TR-030: not a library fault; Chatur's own Mac run is still to do.
- `tests/mac-aot/run.sh`: 51 demo pages and its `all` scenario were not run.
- Replies go only in this repository's `docs/` copies (owner's rule of 2026-11-19).
- TrStudio TR-016 needs the rendered class from TrStudio's Mac web view.
- CHANGELOG 2.2.3 to 2.2.5 not split by release; 2.1.10 and 2.2.0 have no section. 2.2.7, 2.2.8 and 2.2.9 have their own sections and reference rows (2026-12-08).

## Verification log

Last five passes; older passes live in `docs/metrics/gates.jsonl`.

| Date | Phase | Result | Status table |
|---|---|---|---|
| 2026-11-28 | triage-and-fix + handoff | 103/103 Verified | docs/TrBlazeUI-Checklist.md#requirements-status |
| 2026-12-07 | triage-and-fix + handoff | 108/108 Verified | docs/TrBlazeUI-Checklist.md#requirements-status |
| 2026-12-07 | triage-and-fix + handoff | 109/109 Verified | docs/TrBlazeUI-Checklist.md#requirements-status |
| 2026-12-07 | status | 109/109 Verified | docs/TrBlazeUI-Checklist.md#requirements-status |
| 2026-12-08 | triage-and-fix + handoff | 109/109 Verified | docs/TrBlazeUI-Checklist.md#requirements-status |

## Library feedback summary

- TechieFlow: 3 open (TF-007, TF-008, TF-009) · 1 fixed upstream, not yet re-checked (TF-006) · 5 closed — docs/TrBlazeUI-TechieFlow-Feedback.md

## Standards compliance

- Last check 2026-12-08: build 0 warnings; test-settings scan passes on 84 test files after `req-ui-010.spec.ts` stopped reading the environment.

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
