# Blazor-ApexCharts feedback from TrBlazeUI

| | |
|---|---|
| App | TrBlazeUI |
| Upstream | Blazor-ApexCharts |
| Updated | 2026-12-26 |

## Summary

1 entry, 0 blocking, 1 open.

## Entries

### AC-001 — Destroy can arrive after the JavaScript module has been released

- **Blocks:** no — the teardown wrapper handles this race and verification continued.
- **Severity:** major
- **Encountered in:** `*owner-findings TrBlazeUI`, 26 December 2026, REQ-UI-008.
- **Suggested fix:** await chart destruction before releasing the module.
- **Status:** filed locally 26 December 2026, version 6.1.0.
- **Repro:** navigate away from the rendered bar and pie charts on Blazor Server, then force collection in the demo. See `run-output/2026-12-26/verify/Server.log` and REQ-UI-008.
- **Expected:** the chart teardown waits for destruction before releasing the reference.
- **Actual:** the unobserved task in `ApexChart.Dispose` reports that the JavaScript object no longer exists.
- **Workaround:** the library's teardown-only reference handles a missing object. Other JavaScript failures still propagate.
