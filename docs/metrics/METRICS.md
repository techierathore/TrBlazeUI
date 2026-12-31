# TrBlazeUI — Development Metrics

<!-- Written by .tfcore/tasks/metrics-report.md (`*metrics`). Regenerated on demand,
     never hand-edited. Source: docs/metrics/*.jsonl (append-only) — schema at
     .tfcore/telemetry/SCHEMA.md. Figures from tf-metrics.sh --report --json / --phases / --estimates. -->

## 31 December 2026 · Kal and Chatur

[Library totals](../../run-output/2026-12-31/metrics.json): 212 runs, 1,354 live checks, no backfilled checks, 42 sessions and 141 commit records. The following numbers cover the library's history, not just this change.

- First pass: 54 of 127 requirements (43%). Of 170 failure records, 14 came from acceptance tests and 156 were reported later. The tool reports a 99% escape rate by requirement.
- Misses: 154 counted, 152 resolved, two older ones still open. Only 26 can be linked to the earlier work. The tool excludes 128 from attribution. Of the 159 repair records, 19 single repairs averaged 73,589.3 output tokens; 132 shared repairs averaged 44,979.6 apportioned tokens. Eight lacked usable costs. No measured dollar totals or phase estimates are available.
- Duration covers 209 runs (192,916 seconds). Three lack times. Token totals cover measured runs only. This run has no separate cost per report. Earlier snapshots follow below.

| Command | Runs | Seconds (runs measured) | Output tokens (runs measured) |
|---|---:|---:|---:|
| amend-docs | 10 | 2,751 (8) | 136,208 (7) |
| build-phase | 10 | 26,027 (10) | 799,913 (9) |
| fix-issues | 22 | 31,507 (22) | 2,217,490 (19) |
| handoff-phase | 3 | 3,947 (3) | insufficient data (2) |
| log-miss | 2 | insufficient data (2) | insufficient data (2) |
| metrics-report | 22 | 3,306 (22) | 614,256 (22) |
| refresh-status | 1 | insufficient data (1) | unmeasured |
| triage-and-fix | 78 | 83,481 (78) | 5,973,263 (72) |
| triage-issues | 5 | 3,811 (4) | 156,634 (3) |
| verify-phase | 59 | 37,213 (59) | 540,402 (54) |

## 26 December 2026 · Recheck

The [library report](../../run-output/2026-12-26-recheck/metrics.json) covers 195 live runs and 994 live gates. It excludes 11 withdrawn runs and eight withdrawn misses. No gates were backfilled.

- First pass: 39 of 112 (35%). The tool reports 12 acceptance failures, 154 escaped findings and a 99% escape rate. It counts no performance, asset, mockup or test-user gate in these rates.
- Misses: 140 recorded, 135 resolved, five open. The tool excludes 116 from attribution. The 142 repair records include retries.
- Effort: 181,721 seconds across 192 measured runs. Three durations are missing. Recorded output was 10,750,705 tokens. Of the runs, 88 include child agents, 87 count the main agent only, 16 have no count and four lack the field. The report lists each phase. No estimates were recorded.

## 26 December 2026 · Earlier repair

The [full figures](../../run-output/2026-12-26/metrics.json) cover 187 live runs, 668 live gate records, 38 sessions and 141 recorded commits. Eleven withdrawn runs and eight withdrawn misses are excluded. No backfilled gates are included.

- **First pass:** 39 of 112 requirements passed on their first recorded attempt (35%). This is not the current checklist total.
- **Checks:** 10 acceptance failures and 150 defects found later. The reported escape rate is 98%. No asset, performance, mockup or test-user gate is counted in these historical rates.
- **Misses:** 134 recorded, 131 resolved, 3 open. The 136 fix entries include retries and older rows rechecked by the same requirement id. They are not 136 new repairs. Only 22 misses link to an originating run; 112 cannot be attributed reliably.
- **Cost:** discovery time averaged 3.4 minutes for the 16 measured misses. Another 37 were not measured and 81 predate tracking. Dollar cost is not measured. Median throughput was 21.3 requirements per hour.
- **Effort:** 171,343 seconds measured across 184 runs, with three missing durations. Output tokens total 10,721,665 where recorded. Coverage differs: 80 runs include child agents, 87 measure the main agent only, 16 have no count and four lack the field. [Phase and model detail](../../run-output/2026-12-26/phases.json).
- **Estimates:** none recorded, so no estimate comparison is available.

| Command | Runs | Seconds recorded | Output tokens recorded |
|---|---:|---:|---:|
| amend-docs | 10 | 2,751 | 136,208 |
| build-phase | 10 | 26,027 | 799,913 |
| fix-issues | 22 | 31,507 | 2,217,490 |
| handoff-phase | 3 | 3,947 | 415,709 |
| log-miss | 2 | 349 | 52,482 |
| metrics-report | 22 | 3,306 | 614,256 |
| refresh-status | 1 | 524 | Not measured |
| triage-and-fix | 64 | 74,559 | 5,829,841 |
| triage-issues | 4 | 3,747 | 153,350 |
| verify-phase | 49 | 24,626 | 502,416 |

---

**Historical snapshot as of 2026-12-25** (after 8 escapes, before closing this run) · project_type `library` · schema v1

All sections are refreshed to 2026-12-25.

| Stream | Records |
|---|---|
| `runs.jsonl` | 177 live (11 voided, excluded) |
| `gates.jsonl` | 435 (0 backfilled, 0 malformed) |
| `sessions.jsonl` | 36 (1 duplicate collapsed) |
| `commits.jsonl` | 141 (commit hook installed) |
| `misses.jsonl` | 120 miss + 110 miss-fix (7 misses voided, 1 amendment applied, 0 orphans) |
| `estimates.jsonl` | 0 — no estimates yet |

---

## 1. First-pass rate

| Provenance | project_type | REQs scored | First-pass | Rate |
|---|---|---|---|---|
| **Live** | library | 109 | 36 | 33% |
| Backfilled† | — | 0 | 0 | — |

† No backfilled REQ records exist.

**Excluded from the live rate:** 0 REQs (no backfill-tainted REQs).

---

## 2. Gate catch distribution

### Live · `library` — 154 failures

| Gate | Caught | Share |
|---|---|---|
| acceptance | 4 | 3% |
| **escaped** — no gate caught it | 150 | 97% |

**Late gates that have never run here:** perf (since 2026-08-10), assets (since 2026-08-31), mockup-parity (since 2026-08-31), test-users (since 2026-11-01) — 0 runs, 0 catches each. This library's checklist maps no row to a screen, so the screen gates have nothing to grade.

**Most common failure classes** (miss stream, §5): unspecified-gap ×68, wrong-behaviour ×23, regression ×21.

---

## 3. Escape rate

| Provenance | project_type | REQs scored | Escaped failures | Rate |
|---|---|---|---|---|
| **Live** | library | 109 | 150 | 98% |

The miss stream's own escape share (92%, §5) is computed from different records by a different definition and is reported there, not merged here.

---

## 4. Throughput and rework

Commit-derived rows are exempt from the provenance split; the rest are live `library` only.

| Metric | Value |
|---|---|
| Runs total | 177 |
| Rework ratio (fix-mode ÷ build-phase runs) | 870% |
| Batch size — median REQs per `build-phase` run | 3.0 |
| REQ throughput — median REQs/hour | 17.32 |
| Sessions / total tokens | 36 / 13,522,222 |
| Tokens per `Verified` REQ | 48,121.8 |
| Commit cadence | 2.61 commits/active day over 54 days |

Cost in USD is not reported here. Claude Code transcripts carry token counts but no per-message dollar cost (`cost_usd` is `null` on every Claude Code record); this framework runs on subscriptions where marginal per-token cost is not the real unit, and no rate-card estimate is printed. This run's tool printed no list price (0 priced runs), where the 4 Dec snapshot showed one; the figure is absent, not zero.

---

## 5. Misses

| Metric | Value |
|---|---|
| Misses logged | 120 (15 open, 105 resolved, 0 wont-fix) |
| Design-miss share (`unspecified-gap`) | 57% |
| Escape share (found by a human / outside a gate) | 92% |
| Found by | owner 107 · library-feedback 6 · gate 4 · production 3 |

**Miss classes**

| Class | n | Share |
|---|---|---|
| unspecified-gap | 68 | 57% |
| wrong-behaviour | 23 | 19% |
| regression | 21 | 18% |
| partial-implementation | 5 | 4% |
| missed-requirement | 1 | 1% |
| scope-creep | 1 | 1% |
| standards-violation | 1 | 1% |

**Why it was missed** — 116 of 120 eligible misses assessed (0 predate the field; 0 escapes missing it)

| Practice | n | Share |
|---|---|---|
| missing-checklist-item | 70 | 60% |
| insufficient-verify-method | 43 | 37% |
| instruction-ignored | 3 | 3% |

**Gap sort** — 106 of 109 eligible (11 misses predate the field and are outside the denominator)

| Sort | n | Share |
|---|---|---|
| spec | 65 | 61% |
| weak-check | 39 | 37% |
| ignored | 2 | 2% |

### 5a. Attribution — `linked` records only

**17 of 120 misses are attributed; 103 excluded** (`origin_confidence` not `linked`).

| By | Counts |
|---|---|
| Origin phase | fix-issues=14, build-phase=3 |
| Origin agent | flow-master=6, general-purpose=5, 6=3, trblazeui=2, none=1 |
| Origin model | claude-opus-5=14, claude-fable-5-1=2, ?=1 |

Per-model and per-phase figures are observational, not causal: which model and phase get the hard work is not random, so this ranking is not a routing signal.

### 5b. Rework cost

| | Fix records | Tokens out per miss |
|---|---|---|
| **Measured** (`sole`) | 18 (0 unrecorded) | 77,616 |
| Apportioned (`shared:n` — equal division, not a measurement) | 84 (0 unrecorded) | 67,462 |
| Unattributable (`none`) | 8 | — |

No measured dollars per miss (0 records carry money).

**Discovery cost beside fix cost.** Discovery per miss: 6,917 tokens out, 3.4 min (n=15 measured; 23 not measured; 82 misses predate discovery recording on 2026-11-05). This month's misses:

| Miss | REQ | Discovery (measured) | Fix |
|---|---|---|---|
| MISS-TrBlazeUI-20261204-01 | REQ-FN-001 | 608 tokens out · 0 s | 39,305 tokens out (apportioned 1/2) |
| MISS-TrBlazeUI-20261204-02 | REQ-UI-010 | 608 tokens out · 0 s | 39,305 tokens out (apportioned 1/2) |
| MISS-TrBlazeUI-20261207-01 | REQ-UI-101 | 2,589 tokens out · 0 s | 9,778 tokens out (apportioned 1/5) |
| MISS-TrBlazeUI-20261207-02 | REQ-UI-102 | 2,589 tokens out · 0 s | 9,778 tokens out (apportioned 1/5) |
| MISS-TrBlazeUI-20261207-03 | REQ-UI-103 | not measured | 9,778 tokens out (apportioned 1/5) |
| MISS-TrBlazeUI-20261207-04 | REQ-UI-104 | not measured | 9,778 tokens out (apportioned 1/5) |
| MISS-TrBlazeUI-20261207-05 | REQ-UI-105 | not measured | 9,778 tokens out (apportioned 1/5) |
| MISS-TrBlazeUI-20261207-06 | — | 931 tokens out · 0 s | not measured |
| MISS-TrBlazeUI-20261207-07 | REQ-UI-106 | not measured | 32,269 tokens out (measured) |
| MISS-TrBlazeUI-20261208-01 | REQ-UI-005 | 913 tokens out · 0 s | 16,244 tokens out (apportioned 1/4) |
| MISS-TrBlazeUI-20261208-02 | REQ-UI-002 | 913 tokens out · 0 s | 16,244 tokens out (apportioned 1/4) |
| MISS-TrBlazeUI-20261208-03 | REQ-FN-006 | 913 tokens out · 0 s | 16,244 tokens out (apportioned 1/4) |
| MISS-TrBlazeUI-20261216-01 | REQ-UI-107 | 7,036 tokens out · 0 s | 9,109 tokens out (apportioned 1/4) |
| MISS-TrBlazeUI-20261216-02 | REQ-UI-108 | 7,036 tokens out · 0 s | 9,109 tokens out (apportioned 1/4) |
| MISS-TrBlazeUI-20261216-03 | REQ-UI-109 | 7,036 tokens out · 0 s | 9,109 tokens out (apportioned 1/4) |
| MISS-TrBlazeUI-20261216-04 | REQ-UI-102 | 4,399 tokens out · 386 s | 9,109 tokens out (apportioned 1/4) |
| MISS-TrBlazeUI-20261216-05 | REQ-NFR-005 | not measured | 6.9k tokens out (measured) |
| MISS-TrBlazeUI-20261225-01 | REQ-UI-108 | 14,748 tokens out · 89 s | no fix yet |
| MISS-TrBlazeUI-20261225-02 | REQ-UI-034 | not measured | no fix yet |
| MISS-TrBlazeUI-20261225-03 | REQ-UI-106 | not measured | no fix yet |
| MISS-TrBlazeUI-20261225-04 | REQ-UI-022 | not measured | no fix yet |
| MISS-TrBlazeUI-20261225-05 | REQ-UI-002 | not measured | no fix yet |

The 16 Dec figures for REQ-UI-107 to -109 (0 s) bracket only the logging too: the owner's evidence came with the request, and the marks were set after the code was read. The 8 Dec discovery figures (913 tokens, 0 s each) are too low: the three issues were reproduced before they were marked with `tf-triage.sh look`, so the marks bracket only the logging, not the investigation. The 25 Dec misses -02 to -05 are grouped with -01's investigation, whose record carries the time, so they are not measured separately. "Not measured" means the harness's store held no messages in that miss's discovery window or the miss shares an investigation already counted; it is outside the divisor, never a zero. An apportioned fix figure is the run's window divided equally across the misses it closed: a labelled share, not a measurement.

---

## 6. Effort per phase

Aggregated over **177 live run records** (11 voided runs excluded). Token-window scope: tree 72 · main 87 · none 14 · absent 4 — `none`/absent windows are excluded from token figures, never counted as zero.

| Phase (`cmd`) | Runs | Wall clock (total / median) | Tokens out | % of all output | Tokens measured on |
|---|---|---|---|---|---|
| `triage-and-fix` | 58 | 72,046 s / 363 s | 5,693,817 | 54% | 54 of 58 |
| `fix-issues` | 22 | 31,507 s / 664 s | 2,217,490 | 21% | 19 of 22 |
| `build-phase` | 10 | 26,027 s / 763.5 s | 799,913 | 8% | 9 of 10 |
| `metrics-report` | 22 | 3,306 s / 123.5 s | 614,256 | 6% | 22 of 22 |
| `verify-phase` | 45 | 22,311 s / 200 s | 475,657 | 5% | 42 of 45 |
| `handoff-phase` | 3 | 3,947 s / 776 s | 415,709 | 4% | 2 of 3 |
| `triage-issues` | 4 | 3,747 s / 801 s | 153,350 | 1% | 2 of 4 |
| `amend-docs` | 10 | 2,751 s / 156.5 s | 136,208 | 1% | 7 of 10 |
| `log-miss` | 2 | 349 s / 174.5 s | 52,482 | 0% | 2 of 2 |
| `refresh-status` | 1 | 524 s / 524 s | — | 0% | 0 of 1 |

Per-run token averages: `handoff-phase`, `triage-issues`, `log-miss` insufficient data (n=2 each); `refresh-status` insufficient data (n=0).

Phase differences reflect what the phases are, not a finding about any of them. Measured dollars (OpenCode only, never pooled): `fix-issues` $8.40 (1 run), `triage-and-fix` $1.55 (1 run), `metrics-report` $0.11 (1 run) — plan allowance, not an invoice.

### 6a. Which model did the work

Phases with at least 100,000 output tokens measured.

| Phase | Model | Output tokens | Share of the phase | Runs |
|---|---|---|---|---|
| `triage-and-fix` | claude-fable-5-1 | 1,999,550 | 35% | 12 |
| `triage-and-fix` | claude-opus-5-5 | 1,613,524 | 28% | 27 |
| `triage-and-fix` | claude-opus-5 | 1,523,274 | 27% | 6 |
| `triage-and-fix` | claude-sonnet-5-5 | 401,183 | 7% | 7 |
| `triage-and-fix` | claude-fable-5-2 | 145,213 | 3% | 1 |
| `triage-and-fix` | opencode-go/kimi-k2.7-code | 11,073 | 0% | 1 |
| `triage-and-fix` | `<synthetic>` | 0 | 0% | 1 |
| `fix-issues` | claude-opus-5 | 1,545,016 | 70% | 7 |
| `fix-issues` | claude-opus-5-5 | 330,855 | 15% | 9 |
| `fix-issues` | claude-fable-5-1 | 307,044 | 14% | 2 |
| `fix-issues` | opencode-go/kimi-k2.7-code | 34,575 | 2% | 1 |
| `build-phase` | claude-fable-5-1 | 719,061 | 90% | 8 |
| `build-phase` | claude-opus-5 | 80,852 | 10% | 1 |
| `verify-phase` | claude-fable-5-1 | 162,455 | 34% | 10 |
| `verify-phase` | claude-opus-5 | 161,005 | 34% | 7 |
| `verify-phase` | claude-opus-5-5 | 102,084 | 21% | 21 |
| `verify-phase` | claude-sonnet-5-5 | 50,113 | 11% | 4 |
| `handoff-phase` | claude-opus-5 | 383,183 | 92% | 1 |
| `handoff-phase` | claude-opus-5-5 | 32,526 | 8% | 1 |
| `triage-issues` | claude-opus-5 | 153,350 | 100% | 2 |
| `metrics-report` | claude-fable-5-1 | 298,500 | 49% | 6 |
| `metrics-report` | claude-opus-5-5 | 225,608 | 37% | 9 |
| `metrics-report` | claude-opus-5 | 59,503 | 10% | 3 |
| `metrics-report` | claude-sonnet-5-5 | 28,576 | 5% | 3 |
| `metrics-report` | opencode-go/kimi-k2.7-code | 2,069 | 0% | 1 |
| `amend-docs` | claude-opus-5 | 90,781 | 67% | 3 |
| `amend-docs` | claude-opus-5-5 | 38,317 | 28% | 3 |
| `amend-docs` | claude-sonnet-5-5 | 7,110 | 5% | 1 |

This ranking is observational, not causal — which model gets the hard phases is not random.

### 6b. Subagent fan-out

Fan-out is observed on `tree`-scope windows only; every unobserved run below was excluded because its window was not `tree` scope (0 predate the field).

| Phase | Runs observed | Spawns (total / median / max) | Runs that fanned out | Output tokens in subagents | Subagent share | Declared vs measured |
|---|---|---|---|---|---|---|
| `triage-and-fix` | 21 of 58 | 16 / 1 / 3 | 14 | 196,036 | 10% | 22 declared vs 16 measured |
| `fix-issues` | 11 of 22 | 14 / 0 / 6 | 4 | 532,927 | 43% | — |
| `build-phase` | 3 of 10 | 1 / 0 / 1 | 1 | 79,201 | 33% | 4 declared vs 1 measured |
| `verify-phase` | 13 of 45 | 1 / 0 / 1 | 1 | 6,792 | 6% | — |
| `handoff-phase` | 1 of 3 | 0 / 0 / 0 | 0 | 0 | 0% | — |
| `triage-issues` | 2 of 4 | 4 / 2 / 4 | 1 | 43,947 | 29% | 1 declared vs 4 measured |
| `metrics-report` | 14 of 22 | 10 / 1 / 1 | 10 | 141,887 | 28% | 3 declared vs 10 measured |
| `amend-docs` | 6 of 10 | 0 / 0 / 0 | 0 | 0 | 0% | 1 declared vs 0 measured |
| `log-miss` | 1 of 2 | 0 / 0 / 0 | 0 | 0 | 0% | — |
| `refresh-status` | 0 of 1 | — | — | — | — | — |

Where declared and measured disagree, the measured `subagent_runs` (counted from the harness store) is authoritative. "Declared" counts the entries agents typed into `subagents`, including `none`; it is a self-report. A `—` in the last column means the tool printed no declared-vs-measured comparison for that phase.

---

## 7. What is missing

- Estimate against actual (question 6) — no estimates yet: `estimates.jsonl` has no records; `*estimate-phase TrBlazeUI` has never been run before a `*build-phase`.
- Discovery cost coverage — 15 of 120 misses measured; 23 not measured (the harness's store held no messages in their discovery windows or they share an investigation already counted) and 82 predate discovery recording on 2026-11-05.
- Per-run token averages for `handoff-phase`, `triage-issues`, `log-miss` — insufficient data (n=2 each); `refresh-status` — insufficient data (n=0).
- Perf / assets / mockup-parity / test-users gate catches — those gates have never run on this library.
- Review records (owner corrections) — none logged (n=0).
