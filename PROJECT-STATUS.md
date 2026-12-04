---
project: TrBlazeUI
last_updated: 2026-12-04
current_phase: Release — handoff done, 103 of 103 verified
last_verified_build: PASS
last_verified_date: 2026-12-04
---

# TrBlazeUI — Status

## Where I am

103 rows Verified. 2026-12-04: the repo would not build on Windows because installing the .NET 11 SDK removed the .NET 10 SDKs; `global.json` now rolls forward to a newer major (REQ-FN-001). The demos' palette copy drew dark Destructive text at 2.77:1; its contrast tokens now match the library (REQ-UI-010). Server demo boots on Windows; 142 routes render. Both are in [Unreleased]; packages unchanged. One decision waits: docs/TrBlazeUI-Decision-Request.md.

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

- Chatur TR-030: not a library fault (`tests/mac-aot`, 2026-11-29). Chatur sets `MtouchInterpreter`; its own Mac run is still to do.
- `tests/mac-aot/run.sh` opens a window; 51 demo pages and its `all` scenario were not run (window tests stopped 29 Nov).
- Replies go only in this repository's `docs/` copies (owner's rule of 2026-11-19).
- TrStudio TR-016 needs the rendered class from TrStudio's Mac web view.
- REQ-UI-021, REQ-UI-028 and REQ-UI-063 can fail under load or two workers; each passes alone.
- `tests/package/codex-agent-deployment.sh` drops the Primitives dll from `bin/`; rebuild before REQ-FN-012.
- The demo's gitignored `app.css` needs `tools/tailwindcss.exe`.
- CHANGELOG 2.2.3 to 2.2.5 not split by release; 2.1.10 and 2.2.0 have no section.
- The MAUI WebView reload was not driven (no MAUI demo).

## Verification log

Last five passes; older passes live in `docs/metrics/gates.jsonl`.

| Date | Phase | Result | Status table |
|---|---|---|---|
| 2026-11-12 | verify REQ-UI-065, REQ-UI-066 | 83/83 Verified | docs/TrBlazeUI-Checklist.md#requirements-status |
| 2026-11-13 | triage-and-fix + handoff | 84/84 Verified | docs/TrBlazeUI-Checklist.md#requirements-status |
| 2026-11-19 | triage-and-fix + handoff | 95/95 Verified | docs/TrBlazeUI-Checklist.md#requirements-status |
| 2026-11-28 | triage-and-fix + handoff | 103/103 Verified | docs/TrBlazeUI-Checklist.md#requirements-status |
| 2026-12-04 | triage-and-fix + handoff | 103/103 Verified | docs/TrBlazeUI-Checklist.md#requirements-status |

## Library feedback summary

- TechieFlow: 0 open · 1 fixed upstream, not yet re-checked (TF-006) · 5 closed — docs/TrBlazeUI-TechieFlow-Feedback.md

## Standards compliance

- Last check 2026-12-04: 0 findings in the 4 files this run changed (global.json, theme.css, two tests), see the checklist Remarks.

## Deferred / future

- Owner's call, not built: Chip, read-only InputOTP, Calendar day counts (MyDiary GLM-5.3); a read-only Markdown view (Chatur TR-029, in the Decision Request).
- Register `ContextMenuSub` in its list as Menubar now does (TR-023 cause).
- Submenu pull-back margin as a parameter.
- No test forces the portal-timeout inline fallback.
- Framework `Virtualize` throws on dispose; not fixable here.
- `tools/splat-audit`: report `ApexChart.Dispose` upstream.
- Delete the stray `c2.0.5` tag (owner).
- Test with real assistive technology.
