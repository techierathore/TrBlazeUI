<!-- tf-schema
doc: phases
file: docs/TrBlazeUI-Phases.md
header: App, Kind, Size, Date
section: Phases | required
budget: S 300 600 | M 300 600 | L 300 600
rule: phases-table
-->
<!-- Authoring notes (agent only; never visible text).
     Large projects only. One row per phase; each phase fits Medium on its own (at most 20 screens,
     100 requirements). Phase 1 keeps the plain file names (docs/TrBlazeUI-BRD.md, -Checklist, -UIDesign,
     -DevGuide); phase 2 onward are docs/TrBlazeUI-P2-BRD.md and so on. BRD-N and REQ- ids run on across
     phases and are never reused, so the ranges never overlap. An item added to an earlier phase after a
     later phase exists takes the next free id and the row gets a second range: "BRD-1 to BRD-73, BRD-111 to BRD-118". Every screen sits in exactly one phase;
     the screens of a phase are exactly the "### Screen:" entries of that phase's UIDesign.
     Status is planned, building, done or kept-whole. kept-whole is only for a phase finished before the
     size cap that the owner chose to keep as one document: its cap and word maximum then WARN, not FAIL. The phase being worked is appPhase in core-config.yaml
     (bash .tfcore/utils/tf-day1-files.sh TrBlazeUI --phase N); handoff moves it on.
     tf-doc-check.sh --app TrBlazeUI refuses a screen in two phases, an id in two phases, a BRD id outside
     its phase's range, and a phase row without its BRD file. -->

# TrBlazeUI — Phases

| | |
|---|---|
| App | TrBlazeUI |
| Kind | library |
| Size | Large |
| Date | 2026-12-07 |

## Phases

| Phase | Name | Screens | BRD range | Status |
|---|---|---|---|---|
| 1 | The library as built to 2026-12-07 | — | BRD-1 to BRD-53, BRD-54 to BRD-57 | kept-whole |
