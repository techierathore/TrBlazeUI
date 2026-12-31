# Blazor feedback from TrBlazeUI

| | |
|---|---|
| App | TrBlazeUI |
| Upstream | Blazor |
| Updated | 2026-12-26 |

## Summary

1 entry, 0 blocking, 1 open.

## Entries

### BL-001 — Virtualize disposal after a page stops answering

- **Blocks:** no — the test reports framework frames separately and verification continued.
- **Severity:** minor
- **Encountered in:** `*owner-findings TrBlazeUI`, 26 December 2026, REQ-UI-028.
- **Suggested fix:** handle cancellation when the virtualized page is gone before disposal completes.
- **Status:** filed locally 26 December 2026, .NET 10.
- **Repro:** run `tests/verify/ui-dispose.spec.js` on the Server demo and leave pages without answering interop calls.
- **Expected:** disposing a disconnected page completes without an unhandled cancellation.
- **Actual:** `VirtualizeJsInterop.DisposeAsync` threw `TaskCanceledException` without any library frame. See `run-output/2026-12-26/verify/app-log-tail.txt`.
- **Workaround:** the suite reports framework frames separately from library failures and runs shared-log checks in sequence.
