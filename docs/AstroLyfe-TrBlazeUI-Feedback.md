# TrBlazeUI feedback — found while building AstroLyfe

| | |
|---|---|
| App | AstroLyfe |
| Upstream | TrBlazeUI |
| Updated | 2026-12-25 |

## Summary

30 entries: 0 open, 16 fixed upstream awaiting recheck, 14 closed. Nothing is blocked. Nine reports answered on 2026-12-25: TR-024, TR-025, TR-028 and TR-036 through TR-041.

#### Earlier summaries

**2026-12-08:** TR-033, TR-034 and TR-035 copied in from AstroLyfe's own file (read-only) and **all three are fixed**, not yet released; the owner cuts the release. TR-034, the one that blocks AstroLyfe, was a clash between the library's Tailwind v4 stylesheet and the Tailwind v3 Play script AstroLyfe's pages also load. See the 2026-12-08 reply at the foot.

#### Summary as it stood on 2026-11-21

**2026-11-21:** TR-016, TR-019, TR-021 and TR-022 copied in from AstroLyfe's own file (read-only), which also closed TR-015, TR-017, TR-018 and TR-020 on 2.2.6 on 2026-11-21. Of the four: **TR-016, TR-019 and TR-021 are fixed** (not yet released); **TR-022 was already fixed after 2.1.4** and is now held by a test. See the 2026-11-21 reply at the foot.

#### Summary as it stood on 2026-11-05

Nothing is blocked. 14 entries: 13 closed, 1 fixed upstream and awaiting re-check (TR-015, filed 2026-11-03 against 2.0.1, fixed in 2.0.6 — see the 2026-11-05 reply at the foot of this file; the action is: upgrade past 2.0.1). TR-013 was retracted on 2026-07-16: an app-side culture bug, no library defect.

The first 13 were found during the REQ-NFR-005 accessibility pass (2026-06-12, axe-core via Playwright) and the 2026-06-28 fix clusters, against TrBlazeUI 1.0.6. Eleven were fixed in 2.0.0, TR-003 in 2.0.1, and TR-014 was hardened in 2.0.1. AstroLyfe upgraded to 2.0.1 on 2026-07-22, removed both app-side workarounds (the per-Select `aria-label`, the `translate:none` dialog override) and re-verified live: `/Login`, `/SignUp` and `/ForgotPassword` carry 0 axe violations and the tall ManagePlace dialog centres natively. The closing line under each entry was added on 2026-11-05 so the feedback reader counts them closed. Environment: AstroBlazeWeb (Blazor Server, .NET 10) on TrBlazeUI 2.0.1.

## Entries

_Sorted by severity: blocker → major → minor. IDs are append-only and stable; order is presentation-only._

### TR-035 — The 2.2.9 package's own reference still calls its new parts "next release, not yet cut"

- **Blocks:** no — the parts are in the 2.2.9 assembly and work; only the reference's labels are behind.
- **Status:** open, filed 2026-12-07
- **Severity:** minor (a reader of the shipped reference concludes the feature is missing and takes a workaround)
- **Repro:** `docs/TrBlazeUI-AI-Reference.md` inside `trblazeui.components/2.2.9`: the version table's row "**Next release** (not yet cut)" lists `DataTable.ManualSorting`, `Combobox.AutoWidth`, `PopoverContent.MinTriggerWidth` and the `MinDate`/`MaxDate` year list; the Combobox and DatePicker parameter rows say "New in the next release". Reflection on the 2.2.9 `TrBlazeUI.Components.dll` finds `Combobox<TItem>.AutoWidth`, and `ManualSorting` and `MinTriggerWidth` are in its metadata.
- **Expected:** that row carries 2.2.9 (or the version that first shipped each part) and the parameter rows say "since 2.2.9".
- **Actual:** the shipped 2.2.9 reference says these parts are not released yet.
- **Encountered in:** AstroLyfe, moving from 2.2.6 to 2.2.9, 7 Dec 2026.
- **Workaround:** none needed; the app uses the parts.
- **Suggested fix:** stamp the release's version into the "Next release" row when the package is cut.

> 🔧 **Fixed upstream 2026-12-08, not yet released** — pack now writes the package's own version in place of every "next release" in the reference it ships. See the 2026-12-08 reply at the foot.

### TR-034 — A switched-on `Switch` moves its thumb past the end of its track, so its cell clips it

- **Blocks:** yes — the On column of KP promises, Calculation rules, Sign-lord rules, Planet significations and House significations (REQ-UI-129 and the list rows REQ-UI-033, 035, 037, 043, 045) fails mockup parity with "rule-on: content is cut off horizontally", whatever width the cell gets. The switch itself works.
- **Status:** open, filed 2026-12-07
- **Severity:** minor (looks wrong; nothing is lost)
- **Repro:** on 2.2.6 and 2.2.9, `<Switch Checked="true" />` (default size, 44 × 24 px root) in a table cell; read the thumb's box in the browser.
- **Expected:** the thumb ends inside the track (moved 20 px, `translate-x-5`).
- **Actual:** on 2.2.9 (7 Dec, Calculation rules, 1280 px) the root spans 898 to 942 and the checked thumb 940 to 960: its transform moves it 20 px, but it already starts 20 px in. The same with `SwitchSize.Small`, on all five screens. The app's CSS defines no `--spacing`, `translate-x-5` or switch rule.
- **Encountered in:** AstroLyfe rule-table pages, REQ-UI-129, 7 Dec 2026.
- **Workaround:** none in the app.
- **Suggested fix:** check that the thumb's checked state applies one translation (not `translate` and a `transform` both), and add a test that the checked thumb's right edge is inside the root.

> 🔧 **Fixed upstream 2026-12-08, not yet released** — the thumb now moves by `margin-left`, which Tailwind v3 and v4 write the same way. See the 2026-12-08 reply at the foot.

### TR-033 — A `DataTable` given no rows draws no header, so a search box in a column header vanishes

- **Blocks:** no — Question rules keeps the box by giving the table one placeholder row when nothing matches.
- **Status:** open, filed 2026-12-07
- **Severity:** minor
- **Repro:** on 2.2.6, a `DataTable` with a `HeaderTemplate` holding a search box, `Data` filtered by that box; type text that matches nothing.
- **Expected:** the header (and its search box) stays, with an empty-state line under it.
- **Actual:** the table shows only "No results found", the box is gone and the owner cannot clear it.
- **Encountered in:** AstroLyfe Question rules (`/ReferenceData/QnAbRules`), REQ-UI-041, 7 Dec 2026; KP promises draws the same box and shows the same.
- **Workaround:** Question rules hands the table one row marked as a placeholder ("No rules match") when the filter finds nothing. KP promises, Calculation rules and House significations draw the same search box outside the table, with "No rule matches the search.", when nothing matches.
- **Suggested fix:** an `EmptyTemplate` that renders inside the table body, or an option to keep the header when `Data` is empty.

> 🔧 **Fixed upstream 2026-12-08, not yet released** — an empty `DataTable` keeps its header and draws the empty state as its only body row. See the 2026-12-08 reply at the foot.

### TR-001 — SelectTrigger is a keyboard trap (Tab and Shift+Tab do not move focus)

> ✅ **Closed 2026-11-05** — re-checked here: Confirmed fixed live by AstroLyfe on 2.0.0 on 2026-07-22 (headless Chromium against the running app, axe-core on the anonymous pages); recorded in AstroLyfe's own summary, the closing line added here 2026-11-05.
- **Severity:** blocker
- **Repro:**
  ```razor
  <Select @bind-Value="PageObj.RoleCode" TValue="string" Class="w-full">
      <SelectTrigger><SelectValue Placeholder="Select a role" /></SelectTrigger>
      <SelectContent>
          <SelectItem Value="@("Patreon")" Text="Patreon (Seeker)" TValue="string">Patreon (Seeker)</SelectItem>
      </SelectContent>
  </Select>
  ```
  Focus the trigger (`role="combobox"`, closed state), press Tab — repeatedly.
- **Expected:** Tab moves focus to the next focusable element; Shift+Tab to the previous one (WCAG 2.1.2 No Keyboard Trap).
- **Actual:** Focus stays on the trigger for 6+ consecutive Tab presses and also for Shift+Tab. A keyboard-only user is hard-stuck mid-form (on SignUp they can never reach Password/Terms/Create Account).
- **Encountered in:** REQ-NFR-005 (SignUp page, `src/AstroBlazeUI/Pages/SignUpPage.razor`); evidence in `tests/ui-smoke/KeyboardNav.spec.ts` (SignUpTabOrder fails at the role Select).
- **Workaround:** none applied (auth flows still work because `RoleCode` defaults to "Patreon", so users never have to operate the Select — but they also cannot).
- **Suggested fix:** the trigger's keydown handler appears to `preventDefault()` Tab even while the popup is closed. Only intercept Tab when `data-state="open"`, and let it bubble when closed.

### TR-002 — SelectContent / SelectItems never render into the DOM when the Select is opened

> ✅ **Closed 2026-11-05** — re-checked here: Confirmed fixed live by AstroLyfe on 2.0.0 on 2026-07-22 (headless Chromium against the running app, axe-core on the anonymous pages); recorded in AstroLyfe's own summary, the closing line added here 2026-11-05.
- **Severity:** blocker
- **Repro:** same markup as TR-001. Click the trigger (mouse) or press Enter/Space/ArrowDown while it is focused.
- **Expected:** the listbox popup renders with the three `role="option"` items visible.
- **Actual:** `aria-expanded` flips to `true` and `data-state` to `open`, but no element with `role="listbox"`/`role="option"` ever enters the DOM (page HTML does not contain the item texts "Astrologer"/"Numerologist" after opening; screenshot shows no popup). Affects mouse users too — the control is effectively inoperable.
- **Encountered in:** REQ-NFR-005 (SignUp page role selector).
- **Workaround:** none; the form is only usable because the bound default value is acceptable.
- **Suggested fix:** verify the popup portal/JS interop for `SelectContent` in Blazor Server interactive render mode — the open state propagates but the content subtree is never materialized.

### TR-003 — SelectTrigger has no accessible name at initial render (axe `button-name`, critical)

> ✅ **Closed 2026-11-05** — re-checked here: Fixed in 2.0.1. AstroLyfe upgraded on 2026-07-22, removed the per-Select aria-label splat and re-verified live: axe button-name 0 on /Login, /SignUp and /ForgotPassword. tests/verify/ui-ui014.spec.js re-proved it in the library on 2026-11-05 (REQ-UI-014).
- **Severity:** major
- **Repro:** same markup as TR-001 with `RoleCode = "Patreon"` pre-set; run axe immediately after page load (`networkidle`).
- **Expected:** the trigger exposes the selected value text (or the `SelectValue` placeholder) as its accessible name from the first render; ideally also supports `aria-label`/`aria-labelledby` wiring from the surrounding `FieldLabel`.
- **Actual:** axe flags `button-name` (impact: critical) on the trigger reproducibly across runs — at initial render the trigger's text content is empty (the bound value's display text appears only after a later render pass), and no `aria-label`/`aria-labelledby` is present.
- **Encountered in:** REQ-NFR-005 (`tests/ui-smoke/AxeScan.spec.ts`, `/signup` scan).
- **Workaround:** none applied.
- **Suggested fix:** resolve `SelectValue` display text synchronously on first render (fall back to the raw bound value), and/or emit `aria-labelledby` referencing the associated `FieldLabel`.
- **❌ REOPENED 2026-07-22 — still failing in 2.0.0, and the "render the value as inner text" approach cannot fix it.** Re-scanned `/SignUp` with axe-core on 2.0.0: `button-name` (critical, 1 node, `#select-165-trigger`) still fires. Root cause, from a live DOM probe:
  - The trigger DOES now contain the value: `innerHTML = <span id="select-168-value">Patreon</span>`, `display:block`, `visibility:visible`, no `aria-hidden`, and it is present at `networkidle` **and** 3 s later (so this is **not** the render-timing race the original report hypothesised — we tested that explicitly; the text is there the whole time and axe fails at both moments).
  - It fails because the element is `<button role="combobox">`. Per ARIA, `combobox` is **not** a *name-from-content* role — so descendant text is ignored by the accessible-name computation. `aria-label` and `aria-labelledby` are both absent (`null`).
  - Net: the accessible name is empty no matter what is rendered inside the trigger.
  - **Confirmed a library-render issue, not consumer markup:** AstroLyfe uses the library's own documented Select pattern (`<Select><SelectTrigger><SelectValue Placeholder=…/></SelectTrigger>…`) with no customisation of the trigger. The rendered `<button role="combobox">` with `aria-labelledby=null` and no native `aria-label` is entirely the library's output. (The `aria-label="I am a..."` now visible on the trigger is the app-side workaround below, added in the `.razor` markup — it is the *only* accessible name present; remove it and the name is empty again.)
- **Workaround (applied app-side 2026-07-22):** splat an explicit `aria-label` onto the trigger — `<SelectTrigger aria-label="I am a...">` in `SignUpPage.razor`. Attribute splatting works, and this takes `/SignUp` from 1 critical violation to **0**. Every consumer must currently do this on every Select.
- **Suggested fix (revised):** emit `aria-labelledby` on the trigger pointing at the `SelectValue` span (and/or the surrounding `FieldLabel`), or expose an `AriaLabel` parameter on `SelectTrigger`. Rendering the text inside a `role="combobox"` element is not sufficient on its own.
- **✅ FIXED library-side 2026-07-22 (REQ-UI-014, ships in 2.0.1).** The primitive `SelectTrigger` now emits a default **`aria-labelledby`** pointing at the `SelectValue` span id (`GetDefaultLabelledBy()` → `SelectContext.ValueId`), so the `role="combobox"` trigger has a non-empty accessible name from the very first render — no name-from-content dependency. It defers automatically when you supply your own name: if a **non-empty** `aria-label` or `aria-labelledby` is splatted onto the trigger, the default is omitted so yours wins (a null/unset forwarded value does not count). The styled `SelectTrigger` also gains an **`AriaLabel`** parameter that emits `aria-label` for a descriptive purpose-name (e.g. `AriaLabel="Role"`), which overrides the value-derived default per ARIA precedence. Verified on the demo (`/verify-ui014`, headless Chromium, Release 0/0): **axe `button-name` = 0 violations**; accessible name resolves to the bound value ("Patreon") for a valued trigger, to the placeholder ("Select a role") when empty, and to the `AriaLabel` when set (with no default `aria-labelledby` in that case). **Action for AstroLyfe:** on upgrade to 2.0.1 you can remove the per-Select `aria-label="…"` workaround splat in `SignUpPage.razor` (and anywhere else) — the trigger is now named by default; keep an explicit `AriaLabel` only where you want a purpose-name better than the current value.

### TR-004 — DropdownMenuTrigger wraps children in its own `<button>`, producing nested interactive controls (axe `nested-interactive`, serious)

> ✅ **Closed 2026-11-05** — re-checked here: Confirmed fixed live by AstroLyfe on 2.0.0 on 2026-07-22 (headless Chromium against the running app, axe-core on the anonymous pages); recorded in AstroLyfe's own summary, the closing line added here 2026-11-05.
- **Severity:** major
- **Repro:**
  ```razor
  <DropdownMenu>
      <DropdownMenuTrigger>
          <Button Variant="ButtonVariant.Ghost">Insights</Button>
      </DropdownMenuTrigger>
      ...
  </DropdownMenu>
  ```
- **Expected:** a way to render the child `Button` as the trigger itself (shadcn `AsChild` pattern), or guidance that only non-interactive content may be slotted.
- **Actual:** the trigger renders its own `<button id="dropdown-menu-N-trigger">` around the app `Button`, yielding `<button><button>…</button></button>`. axe flags `nested-interactive` (serious) on all four TopMenu dropdown triggers; screen-reader/keyboard focus order becomes ambiguous.
- **Encountered in:** REQ-NFR-005 (`/Index` via `src/AstroBlazeUI/UiControls/TopMenu.razor`).
- **Workaround:** none applied (changing TopMenu markup is a UI-phase decision; plain text/icon children inside the trigger would avoid the nesting).
- **Suggested fix:** add an `AsChild`-style parameter to `DropdownMenuTrigger` (and document that interactive elements must not be slotted), or detect a single `Button` child and merge attributes onto it instead of double-wrapping.

### TR-006 — DataTable `.sr-only` header spans use inline `left` in a body-level portal, forcing page horizontal-overflow on narrow viewports

> ✅ **Closed 2026-11-05** — re-checked here: Confirmed fixed live by AstroLyfe on 2.0.0 on 2026-07-22 (headless Chromium against the running app, axe-core on the anonymous pages); recorded in AstroLyfe's own summary, the closing line added here 2026-11-05.
- **Severity:** major
- **Repro:** render any `<DataTable>` with several columns inside a width-constrained card on a ≤390px viewport (e.g. the AstroLyfe ReferenceData grids, ManageUsers, the Index/Admin-Dashboard embedded Kundali List).
- **Expected:** visually-hidden screen-reader spans must have zero layout/scroll footprint — they should not extend the document's scroll width.
- **Actual:** each `.sr-only` span is emitted with an **inline `left: <N>px`** and rendered into a **body-level portal** (its `offsetParent` is `<body>`, outside the consuming app's layout). The inline `left` places the span at its table-relative x (≈485px on a single grid; ≈1185px when the grid sits in a pushed-right column), so `document.documentElement.scrollWidth` exceeds the viewport and the whole page scrolls horizontally on mobile. Measured on AstroLyfe: 63–793px of spurious horizontal overflow across ~13 grid screens.
- **Encountered in:** REQ-NFR-005 (Index, Admin Dashboard, ManageUsers, Places, all 10 ReferenceData grids).
- **Workaround (applied app-side):** global `.sr-only` override in `theme.css` forcing the standard zero-footprint visually-hidden box (`position:absolute; left:0!important; width:1px; height:1px; overflow:hidden; clip:rect(0,0,0,0); clip-path:inset(50%); margin:-1px`), which neutralizes the inline `left`. Also clamped the app `<main>` (`min-width:0; max-width:100%; overflow-x:auto`) so wide tables scroll within their card rather than the page.
- **Suggested fix:** the DataTable's screen-reader spans should use the standard clipped visually-hidden pattern (no inline `left`, no body-portal placement at a content-relative offset). Either keep them in-flow next to their control, or render them with `left:0`/clipped so they can never contribute to scroll width.

### TR-007 — `<Input Label="…">` silently accepts the Label param but renders no visible label

> ✅ **Closed 2026-11-05** — re-checked here: Confirmed fixed live by AstroLyfe on 2.0.0 on 2026-07-22 (headless Chromium against the running app, axe-core on the anonymous pages); recorded in AstroLyfe's own summary, the closing line added here 2026-11-05.
- **Severity:** major
- **Repro:**
  ```razor
  <Input Label="Full Name" @bind-Value="Model.Name" Placeholder="Enter your full name" />
  ```
  Render the page; inspect the DOM around the input.
- **Expected:** the `Label` parameter renders a visible `<label>` associated with the input (and an accessible name for it).
- **Actual:** the param is accepted (no compile/runtime error) but **no visible label element is produced** — the field shows only its placeholder. Pages that relied on `<Input Label="…">` (e.g. PatreonRegister Account-Details fields) rendered as unlabeled inputs. This is a silent no-op: it reads as "labelled" in source but isn't at runtime, and also fails the accessible-name expectation.
- **Encountered in:** fix-issues Cluster A 2026-06-28 (`src/AstroBlazeUI/Pages/Profile/PatreonRegister.razor`).
- **Workaround (applied app-side):** replaced each `<Input Label="…">` with an explicit preceding `<label class="fluent-label">…</label>` + bare `<Input>`, matching the working SignUpPage pattern.
- **Suggested fix:** either render the `Label` param as a real associated `<label>` (preferred), or remove the param so the omission is a compile error rather than a silent runtime no-op.

### TR-008 — No grid/column components ship, so partial FluentUI→TrBlazeUI migrations leave inert `xs`/`sm`/`md`/`Spacing` attributes that silently collapse layout

> ✅ **Closed 2026-11-05** — re-checked here: Confirmed fixed live by AstroLyfe on 2.0.0 on 2026-07-22 (headless Chromium against the running app, axe-core on the anonymous pages); recorded in AstroLyfe's own summary, the closing line added here 2026-11-05.
- **Severity:** major (migration-trap / guidance gap)
- **Repro:** a page migrated from FluentUI keeps `<div class="grid grid-cols-12 gap-3" Spacing="3"><div xs="12" sm="6">…</div></div>`.
- **Expected:** either a TrBlazeUI Grid/Column component that consumes `xs/sm/Spacing`, or migration guidance that these FluentUI/Blazorise attributes MUST be rewritten to Tailwind `col-span-*`.
- **Actual:** `xs`/`sm`/`md`/`lg`/`Spacing` on a plain `<div>` are inert HTML attributes — they do nothing. With a `grid-cols-12` parent, every child lands in a single 1/12-width column, collapsing the page into a ~115px strip with overlapping controls and one-word-per-line wrapping (and runaway page height). Silent: no error, just broken layout. Hit on **11 pages** in this codebase.
- **Encountered in:** fix-issues Cluster A 2026-06-28 (PlacesList, DocumentUpload, AstrologerDashboard, AstrologerRegister, AstrologerWelcome, InsightHistory, InsightsDashboard, + the MarkupString/clipping outliers).
- **Workaround (applied app-side):** migrated children to Tailwind responsive `col-span-12 sm:col-span-6` etc.; removed inert `Spacing` (use container `gap-*`).
- **Suggested fix:** ship a documented `Grid`/`GridItem` (or `Stack`/`Row`/`Col`) component, or publish a FluentUI→TrBlazeUI migration cheatsheet flagging `xs/sm/md/lg/Spacing` as must-rewrite.

### TR-009 — `<FeatherIcon Name="…">` silently renders an alert-triangle fallback for any invalid icon id

> ✅ **Closed 2026-11-05** — re-checked here: Confirmed fixed live by AstroLyfe on 2.0.0 on 2026-07-22 (headless Chromium against the running app, axe-core on the anonymous pages); recorded in AstroLyfe's own summary, the closing line added here 2026-11-05.
- **Severity:** major
- **Repro:** `<FeatherIcon Name="add" />` (or any non-Feather id, e.g. `lockclosed`, `weathermoon`, `print`, `checkmark`).
- **Expected:** an unknown icon id should fail loudly (build/analyzer warning) or render nothing — so a wrong name is caught.
- **Actual:** the component renders a **yellow warning/alert-triangle** glyph for any unrecognized `Name`. This looks like a real (error) icon, so wrong names hide in plain sight. In AstroLyfe this masked **24 distinct invalid names across 51 `.razor` files** (legacy FluentUI ids like `lockclosed`/`checkmark`/`dismiss`/`add`/`people`/`personcircle` carried through the migration) — every access-denied panel, etc., showed a triangle instead of its intended icon.
- **Encountered in:** fix-issues Cluster D 2026-06-28 (FeedNQueryList, AstrologerWorkspace, ManageConsents, AstrologerWelcome, PatreonRegister + ~46 more).
- **Workaround (applied app-side):** mapped every invalid name to its canonical Feather id (`add`→`plus`, `lockclosed`→`lock`, `weathermoon`→`moon`, `print`→`printer`, etc.).
- **Suggested fix:** emit a build-time or dev-console warning for an unrecognized `Name`, and/or render an empty/placeholder box rather than the alert-triangle (which reads as a real warning icon). Ideally ship the valid id list (or a source-generator/analyzer) so wrong names are a compile error.

### TR-010 — DataTable ships gratuitous chrome by default: `ShowToolbar`/`ShowPagination` default `true` and pagination never auto-hides when rows ≤ page size
- **Severity:** major (owner-visible on every grid — flagged on BOTH UAT rounds, 2026-07-14 and 2026-07-15)
- **Repro:** `<DataTable TData="X" Data="@List">` with 1–10 rows.
- **Expected:** a bare DataTable renders just the table; a search toolbar is opt-in; pagination renders only when `Data.Count > PageSize`.
- **Actual:** every instance renders a "Search..." box + Columns button + a full pagination bar ("Showing 1-1 of 1 / Rows per page / Page 1 of 1 / « ‹ › »") even for a single row. Consumers must remember `ShowToolbar="false"` + a conditional `ShowPagination` on every one of ~40 instances; any missed instance is a UAT finding.
- **Encountered in:** UAT-2 (REQ-UI-009/011/012/013, REQ-FN-032 — Index Kundali List, /Astrology/Charts, Predictions, Life Events, Solutions, Places, all Astro Sutras lists).
- **Workaround:** app-wide sweep setting `ShowToolbar="false"` and `ShowPagination="@(List?.Count > PageSize)"`.
- **Suggested fix:** default `ShowToolbar` to `false` (or split search out of the toolbar), and auto-suppress the pagination bar when the row count fits one page.
- **✅ FIXED library-side 2026-07-21 (REQ-UI-016, ships in 2.0.0).** `ShowToolbar` now defaults to `false` — the toolbar is opt-in via `ShowToolbar="true"`. `ShowPagination` still defaults `true` but the bar now renders only when `TotalItems > PageSize` (new `ShouldShowPagination()` guard, replacing the old `objProcessedData.Any()`); set `ShowPagination="false"` to suppress it unconditionally. Verified: a 3-row grid @PageSize 5 renders 0 search boxes and no pagination chrome; 12 rows @PageSize 5 still shows "Page 1 of 3". **Your app-side sweep stays correct and needs no change** — `ShowToolbar="false"` is now redundant-but-harmless, and `ShowPagination="@(List?.Count > PageSize)"` simply agrees with the new built-in guard. ⚠ Note the default flip is a **behavioural breaking change** for any consumer that relied on the toolbar appearing implicitly.

### TR-011 — Dialog/DialogContent can render vertically off-viewport (negative `top`), overlapping the app's fixed header

> ✅ **Closed 2026-11-05** — re-checked here: Partially fixed in 2.0.0 and completed by the TR-014 hardening in 2.0.1; AstroLyfe verified the tall ManagePlace dialog centres natively on 2026-07-22.
- **Severity:** major
- **Repro:** `<Dialog Modal="true" @bind-Open>...<DialogContent>` with content taller than ~60% of the viewport (ManagePlace add/edit form, 14 fields).
- **Expected:** the dialog is clamped inside the viewport (centered, internal scroll if taller than the viewport), never under the app top-bar.
- **Actual:** measured `getBoundingClientRect().top = -142px` on open at 1280×720 — the DialogHeader is pushed above the viewport so the popup appears headerless and "merged with the top menu" (owner words, UAT-2 6B, AddPlace.png).
- **Encountered in:** REQ-FN-032 / REQ-UI-023 (`/Admin/Places` ManagePlace dialog).
- **Workaround:** component-local corrective style (max-height + overflow-y auto on DialogContent, top clamp).
- **⚠ UAT-3 2026-07-16 — workaround INEFFECTIVE, reconfirmed live across the whole dialog family.** The `style="max-height:90vh; overflow-y:auto"` already applied to `DialogContent` in ManagePlace.razor:8 / ManagePredict.razor:3 does NOT clamp the box — TrBlazeUI's own `DialogContent` positioning (`position:fixed; top:50%; translateY(-50%)`) still pushes the top of any tall dialog above `y=0`. Measured header/first-control `top` at 1366×720: ManagePlace Country `<select>` **-25px**; ManagePredict "Edit Prediction Details" header **-39px**; GenUpay "Add New Upaaye Details" **-131px**; "Select General Upay List" (From Library) **-263px**. The clipped region sits **behind the app's fixed top-menu**, so the header and the top form controls (e.g. the Country/State dropdowns) are invisible AND unclickable — the user reads the dialog as "no header, dropdowns/buttons don't work" even though binding + Save are wired correctly (proven: selecting a country then Save advances past the country validation to the lat/long validation). Clipping scales with viewport height (worse on shorter windows). **A real fix must clamp DialogContent to the viewport (e.g. `top:0; transform:none; max-height:100vh; overflow:auto` or flex-center within a full-height backdrop) at the library level** — component-local overrides are being defeated by the library's inline positioning.
- **Suggested fix:** clamp DialogContent to `max-height: calc(100vh - 2*gutter)` with internal scrolling and center within the visual viewport.
- **Resolution (2026-07-16) — fixed at the app level, no library edit. LIVE-VERIFIED.** `DialogContent`/`AlertDialogContent` render the shadcn/Tailwind class string `fixed left-[50%] top-[50%] z-50 grid w-full max-w-lg translate-x-[-50%] translate-y-[-50%]`. A **live DOM probe** (Playwright, /Admin/Places Add dialog) showed the vertical push comes from the **`transform` property**: computed `transform: matrix(1,0,0,1,-256,-248)` (i.e. `translate-x/y-[-50%]` compile to `transform: translate(var(--tw-translate-x), var(--tw-translate-y))`), NOT the standalone `translate` property. ⚠ A first pass overrode the `translate` property and the dialog **stayed clipped at `top=-232px`** — the override did nothing because the library uses `transform`. The working clamp overrides **`transform`** (and neutralises `translate`) in the app's linked override sheet `src/AstroBlazeWeb/wwwroot/css/trblazeui-theme.css` (loaded after `trblazeui.css`; cache-buster in `App.razor` — since 2026-07-17 the `?v=` token is derived from the newest `wwwroot/css/*.css` mtime, replacing the date-only `?v=20260716` token whose same-day collisions made this already-fixed clamp still look clipped to the owner across UAT-3c). An external `!important` rule beats the library's non-important utility classes:
  ```css
  [class~="left-[50%]"][class~="top-[50%]"] {
    top: 1rem !important;                        /* never above the viewport top */
    transform: translateX(-50%) !important;      /* center horizontally, cancel the library's -50% Y transform */
    translate: none !important;                  /* neutralise the standalone `translate` property */
    max-height: calc(100vh - 2rem) !important;   /* fit within the visual viewport */
    overflow-y: auto !important;                 /* scroll internally when taller */
  }
  ```
  **Live-verified 2026-07-16** (desktop 1440×900 + mobile 390): ManagePlace Add dialog and a tall ShowKundali dialog both measure `getBoundingClientRect().top = 16px` (was -46/-232), header + top controls fully visible, no horizontal overflow at 390px.
- **✅ FIXED library-side 2026-07-21 (REQ-UI-016, ships in 2.0.0).** `DialogContent` and `AlertDialogContent` now carry `max-h-[calc(100vh-2rem)] overflow-y-auto`. Because the box is centered with a −50% Y offset, a height capped at `viewport − 2rem` **cannot** place the top above `y=0` — so the fix clamps *height* instead of fighting the centering property, and is therefore immune to the `transform`-vs-`translate` distinction that made your app-side override version-fragile. Measured after the fix: `top = 16px` at 1366×720, 1280×600 **and** 390×844 (was −245px / −305px), header visible at 41px, internal scroll when taller. Sheet/Drawer (`inset-y-0`) deliberately untouched.
  **Action for AstroLyfe on upgrade:** your `[class~="left-[50%]"][class~="top-[50%]"]` override in `trblazeui-theme.css` can be **removed**. If you keep it, it remains compatible (it top-anchors at 1rem rather than centering) — but the `transform`-property concern raised above is now moot either way.

  The `[class~="left-[50%]"][class~="top-[50%]"]` selector matches ONLY the centered Dialog/AlertDialog content (both tokens present); Sheet/Drawer content carry `role="dialog"` too but position with `inset-y-0` and lack these tokens, so they are deliberately untouched. The dialog is now top-anchored at 1rem (top always ≥ 0) with internal scroll when taller than the viewport. Component-local `max-height:90vh;overflow-y:auto` on `ManagePlace.razor`/`ManagePredict.razor` retained as harmless defense-in-depth.

### TR-012 — Select dropdown items render illegibly (transparent background, mid-grey text) when open — white-on-white panel
- **Severity:** major (follow-on to TR-001/TR-002)
- **Repro:** `<Select>` + `<SelectContent><SelectItem .../></SelectContent>` opened inside a Card/EditForm (ManagePredict House/Bhav dropdown, ShowKundali-Predictions-2.png).
- **Expected:** the open listbox paints an opaque panel with legible item text in both themes.
- **Actual:** computed style of the open items: `color: rgb(97,97,97)`, `background-color: rgba(0,0,0,0)` — items float transparent over whatever is behind them and read as blank white rows.
- **Encountered in:** UAT-2 (REQ-UI-011 ManagePredict; REQ-FN-032 ManagePlace direction/timezone dropdowns).
- **Workaround:** replaced affected `<Select>`s with native `<select>` elements carrying the same classes (same conversion as the earlier CalcRule TR-001/002 workaround).
- **Suggested fix:** ship opaque `--popover`-token-backed styles on SelectContent and stop depending on host-defined tokens being present.
- **✅ FIXED library-side 2026-07-21 (REQ-UI-016, ships in 2.0.0).** `trblazeui.css` now ships default definitions for the core design tokens (`--popover`, `--popover-foreground`, `--background`, `--foreground`, `--border`, `--muted`, `--accent`, … light + `.dark`), declared inside `@layer base` and wrapped in `:where()` so they carry **zero specificity** — any host declaration, layered or not, still wins. Verified both directions: with every non-library stylesheet disabled the open listbox measures `background-color: oklch(1 0 0)` with `oklch(0.205 0 0)` text (was `rgba(0,0,0,0)`); with a themed host present the host's values still resolve (`--popover` = its own light/dark values, not the fallback). **Action for AstroLyfe:** the `<Select>` → native `<select>` conversions can be reverted on upgrade if you want the styled control back.

### TR-014 — DialogContent applies the −50% centering offset TWICE (`transform` AND `translate`), so tall dialogs still render above the viewport

> ✅ **Closed 2026-11-05** — re-checked here: Hardened in 2.0.1 (auto-margin centring). AstroLyfe removed its translate:none override on 2026-07-22 and verified top=112, transform:none and translate:none live.
- **Severity:** major (NEW 2026-07-22 — found while verifying the 2.0.0 upgrade; makes the TR-011 fix incomplete)
- **Repro:** open any `<Dialog>` whose content is taller than half the viewport — e.g. `/Admin/Places` → "Add New Place" at 1280×720 — on TrBlazeUI **2.0.0** with no app-side dialog CSS.
- **Expected:** the dialog is vertically centered; `getBoundingClientRect().top >= 0`.
- **Actual:** `rect.top = -136px` — the header sits above the viewport, behind the app's fixed top menu (the exact TR-011 symptom). Settled computed style on the `[role=dialog]` element (`animationName: none`, stable — not an in-flight enter animation):
  ```
  position : fixed
  top      : 360px                            /* = 50% of 720 */
  transform: matrix(1, 0, 0, 1, -256, -248)   /* == translate(-50%,-50%)  — offset #1 */
  translate: -50% -50%                         /* == translate(-50%,-50%)  — offset #2 */
  maxHeight: 648px                            /* the 2.0.0 max-h-[calc(100vh-2rem)] fix */
  height   : 496px
  ```
  **Both the `transform` and the `translate` property independently carry a −50%/−50% offset, and they stack**, so the box shifts by its **full height** rather than half: `360 − 496 = −136`.
- **Proof it is a library defect, not consumer CSS (this was checked explicitly, because AstroLyfe ships its own theme sheets):**
  - **Isolation:** with **all 7 AstroLyfe stylesheets disabled at runtime — only `_content/TrBlazeUI.Components/trblazeui.css` active** — the dialog still measures `rect.top = -136` (`animationName: none`, stable across a 2s re-measure). Zero consumer CSS is involved.
  - **Rule origin:** walking every matched CSSRule on the element, the *only* rules touching these properties are the library's own `.translate-x-\[-50%\]` / `.translate-y-\[-50%\]` (which set the **`translate` property**). No consumer rule and no inline style contributes a transform/translate.
  - **Independent-offset toggle (library-only, settled):** setting `translate: none` alone → `top = 112` (perfectly centered); setting `transform: none` alone → `top = 112` (perfectly centered). Each property carries exactly one −50%; killing *either* fixes it; leaving both is the bug.
- **⚠ Correction to an earlier draft of this note:** a first write-up said the `transform` −50% "compiles from the `translate-x/y-[-50%]` utilities." That is **wrong** — in Tailwind v4 those utilities emit the standalone **`translate`** property (verified in the shipped `trblazeui.css`: `.translate-x-\[-50%\]{--tw-translate-x:-50%;translate:var(--tw-translate-x)var(--tw-translate-y)}`). The **second** −50%, carried by the `transform` property, originates elsewhere in the library's own DialogContent styling (its shadcn centering / enter-animation path), not from those utilities. Net effect is unchanged — two −50% offsets — but the attribution is now correct.
- **Why the 2.0.0 TR-011 fix does not cover this:** capping the height at `100vh - 2rem` only guarantees `top >= 0` if the shift is a *single* −50%. With the doubled shift the effective top is `50%vh − height`, which goes negative for **any** dialog taller than half the viewport — 496 > 360 here, and the dialog is well within the 648px cap, so the clamp never engages.
- **Encountered in:** REQ-UI-023 / REQ-FN-032 (`/Admin/Places` ManagePlace dialog), immediately after upgrading 1.0.6 → 2.0.0 and removing the app-side TR-011 override.
- **Workaround (applied app-side):** neutralise one of the two offsets, leaving the other to center the dialog correctly:
  ```css
  [class~="left-[50%]"][class~="top-[50%]"] { translate: none !important; }
  ```
  Verified after this one line: `rect.top = 112px`, exactly centered for a 496px box in a 720px viewport.
- **Suggested fix:** apply the centering offset **once** — either via the `translate` property (the `.translate-x/y-[-50%]` utilities) or via `transform` in the DialogContent component styling, but not both. The `max-h-[calc(100vh-2rem)]` cap should stay, but it is not sufficient on its own; the double-offset is the actual cause of the clipping.
- **⚠ COULD NOT REPRODUCE on current library source 2026-07-22 (REQ-UI-016 held `Verified`; re-checked under `*fix-issues`).** Booted the demo (Release build 0/0) and probed the settled `[role=dialog]` (headless Chromium, waited to `animationName:none`) on the deliberately over-tall dialog at `/verify-ui016`. At 1280×720 the box measures `transform: none` + a **single** `translate: -50% -50%`, `maxHeight: 688px`, `top: +16px` — fully on-screen, header visible — **not** the doubled `transform`+`translate` offset the report measured. Confirmed at the CSS level too: the shipped `trblazeui.css` emits `.translate-x/y-[-50%]` as the standalone **`translate`** property (`translate:var(--tw-translate-x)var(--tw-translate-y)`) and contains **zero** `transform:translate(…)` rules, so no second −50% offset exists in this build. The REQ-UI-016 height-cap + single offset already guarantees `top ≥ 16` at every viewport height (reconfirmed 21/21 at 1366×720, 1280×600, 390×844). No library code changed for TR-014.
- **❓ Owner question (now moot for the fix, still nice to know):** this report is filed against a *published* "TrBlazeUI 2.0.0", but per the library's PROJECT-STATUS the 2.0.0 packages were staged, not yet published. The doubled offset with a `transform`-carried `matrix(1,0,0,1,-256,-248)` cannot originate from the current library CSS, so it points to a different/older build or a host stylesheet contributing a `transform`-based translate. Knowing the exact build would confirm the root cause, but the fix below makes it irrelevant.
- **✅ FIXED library-side 2026-07-22 (REQ-UI-016, ships in 2.0.1) — defensively hardened.** Rather than rely on the height-cap absorbing a single −50% offset, `DialogContent` and `AlertDialogContent` now **center with auto margins instead of translate/transform**: the class string changed from `fixed left-[50%] top-[50%] … translate-x/y-[-50%]` to `fixed inset-0 z-50 m-auto grid h-fit w-full max-w-lg max-h-[calc(100vh-2rem)] overflow-y-auto`. Because auto margins are never negative, the dialog top can never sit above `y=0` **no matter how many stray `transform`/`translate` −50% offsets stack** (a host sheet, a future refactor, anything) — the whole TR-014 class of clipping is structurally impossible now, not just absorbed. The slide-in/out animations (which were built around the old −50% translate base) were dropped in favour of zoom+fade; `Sheet`/`Drawer` (`inset-y-0`) are untouched. Verified on `/verify-ui016` (`tests/verify/ui-ui016.spec.js`, Release 0/0): the settled tall dialog measures `transform: none` **and** `translate: none`, `top = 16px` at 1366×720, 1280×600 and 390×844; AlertDialog centers on-screen (`top=269`, no offset). **Action for AstroLyfe:** on upgrade to 2.0.1 you can drop the one-line `[class~="left-[50%]"][class~="top-[50%]"] { translate: none !important; }` override entirely — that selector no longer matches (the library dropped the `left-[50%]`/`top-[50%]` tokens), and the dialog is correctly centered with no app-side CSS.

### TR-005 — FeatherIcon renders `role="img"` SVGs with no accessible text (axe `svg-img-alt`, serious)

> ✅ **Closed 2026-11-05** — re-checked here: Confirmed fixed live by AstroLyfe on 2.0.0 on 2026-07-22 (headless Chromium against the running app, axe-core on the anonymous pages); recorded in AstroLyfe's own summary, the closing line added here 2026-11-05.
- **Severity:** minor
- **Repro:** `<FeatherIcon Name="calendar" Size="16" />` (package `trblazeui.icons.feather`).
- **Expected:** decorative icons should render `aria-hidden="true"` (no `role="img"`); informative icons should accept an accessible-name parameter (`Title`/`AriaLabel`).
- **Actual:** the SVG is emitted with `role="img"` and no `<title>`/`aria-label`, so axe flags `svg-img-alt` (serious) on every icon (4+ nodes on `/Index`).
- **Encountered in:** REQ-NFR-005 (`/Index`, TopMenu icons).
- **Workaround:** none applied.
- **Suggested fix:** default to `aria-hidden="true"` and drop `role="img"` unless an accessible name is supplied; add an optional `AriaLabel` parameter that emits `role="img"` + `aria-label` together.

### TR-015 — In 2.0.1, `TabsTrigger`, `TabsContent`, `Select` and `FileUpload` do not capture unmatched attributes, so `data-testid` on them crashes the circuit

> ✅ **Fixed upstream, in 2.0.6 (2026-09-13)** — every public component takes arbitrary HTML attributes since then, these six included. AstroLyfe is on 2.0.1; upgrade to the current release and move the anchors back onto the controls. See the 2026-11-05 reply below.

- **Status:** fixed upstream 2026-09-13 (attribute splatting across the whole catalogue, in 2.0.6 — see the 2026-11-05 reply), filed 2026-11-03
- **Severity:** minor (test anchors only)
- **Blocks:** no — the anchors sit on an inner `<span>` (tabs) or a wrapping `<div>` (Select, FileUpload); the controls work.
- **Repro:** `<TabsTrigger Value="import" data-testid="tab-import">Import</TabsTrigger>` on TrBlazeUI.Components 2.0.1.
- **Expected:** like `Tabs`, `Button`, `Badge`, `Switch`, `Alert`, `Card` and `DataTable`, the component takes `AdditionalAttributes` (`CaptureUnmatchedValues = true`) and renders `data-testid` on its root element.
- **Actual:** `InvalidOperationException: Object of type 'TrBlazeUI.Components.Tabs.TabsTrigger' does not have a property matching the name 'data-testid'` — the whole page's circuit dies. The 2.0.1 XML docs list no `AdditionalAttributes` on `TabsTrigger`, `TabsContent`, `TabsList`, `Select` or `FileUpload`.
- **Encountered in:** REQ-FN-040..044 (`/Admin/DataIngestion`, 2026-11-03), matching the `data-testid` anchors of `docs/mockups/data-ingestion.html`.
- **Workaround:** the anchor sits on an inner `<span>` (tabs) or a wrapping `<div>` (Select, FileUpload); the controls themselves are unchanged.
- **Suggested fix:** add `[Parameter(CaptureUnmatchedValues = true)] AdditionalAttributes` to every public component and splat it on the root element.

Copied into TrBlazeUI 2026-11-05 by *build-phase from `/mnt/c/1MyCode/AstroLyfe/docs/AstroLyfe-TrBlazeUI-Feedback.md`.

### TR-016 — `SelectItem` with only `Text` (no child content) draws an empty option, and a closed `Select` shows its raw value

- **Blocks:** no — worked around app-side with child content and `DisplayTextSelector`.
- **Status:** open, filed 2026-11-20
- **Severity:** major (the owner could not read the Settings choices)
- **Repro:** on TrBlazeUI.Components 2.0.1,
  ```razor
  <Select TValue="string" @bind-Value="Pref.SelAyanamsa">
      <SelectTrigger><SelectValue Placeholder="Select..." /></SelectTrigger>
      <SelectContent>
          <SelectItem Value="@("K")" Text="KP" />
          <SelectItem Value="@("N")" Text="New KP" />
      </SelectContent>
  </Select>
  ```
  with `Pref.SelAyanamsa = "K"`.
- **Expected:** the closed trigger reads "KP"; the open list shows "KP" and "New KP".
- **Actual:** the closed trigger reads "K" (the value) until the list has been opened once, and the open list shows blank rows (only the check mark of the selected one). The docs table lists `Text` as the item's label.
- **Encountered in:** REQ-UI-004 (`/Admin/Settings`), 2026-11-20; also every reference-data filter Select that used `Text` alone.
- **Re-checked on 2.2.6 (2026-11-21):** not fixed. A styled `SelectItem` still draws only its child content, and a closed `Select` falls back to the raw value; the workaround stays.
- **Workaround:** applied: every `SelectItem` carries its text as child content, and the five Settings Selects pass `DisplayTextSelector`.
- **Suggested fix:** render `Text` when no child content is given, and let `SelectValue` read the registered items' `Text` before the list first opens.


### TR-019 — `FileUpload.DropzoneContent` exists in 2.0.1 but the AI reference does not list it

- **Blocks:** no — the drop-area text was put beside the control and Rule import was finished.
- **Status:** open, filed 2026-11-20
- **Severity:** minor (documentation)
- **Repro:** `.trblazeui/TrBlazeUI-AI-Reference.md`, FileUpload section: no `DropzoneContent` parameter is named, although the 2.0.1 package ships it.
- **Expected:** the reference lists every public parameter, so an agent bound to "use only what the reference lists" can set the drop area's own text.
- **Actual:** the drop-area text the mockup draws ("Drop a CSV file here or choose one") sits beside the control, and the control's default text also shows.
- **Encountered in:** REQ-UI-026 (`/Admin/DataIngestion`, 2026-11-20).
- **Re-checked on 2.2.6 (2026-11-21):** `DropzoneContent` is a parameter in 2.2.6 and the app now uses it on four drop areas, the Teacher's values tab included; the FileUpload section of the reference still does not list it, so this stays open as a documentation entry.
- **Workaround:** applied app-side: the text is a plain line beside the control.
- **Suggested fix:** add `DropzoneContent` (with an example) to the FileUpload section of the reference.


### TR-021 — `Combobox<T>.Id` is documented as a parameter but is not one, so setting it crashes the circuit

- **Blocks:** no — the picker was left without `Id`, its label stands beside it, and Rules on a chart was finished.
- **Status:** open, filed 2026-11-20
- **Severity:** major (a blank page, no message)
- **Repro:** `<Combobox TItem="X" Id="pick-chart" Items="…" … />` on TrBlazeUI.Components 2.0.1.
- **Expected:** `Id` sets the trigger's id, as the 2.0.1 XML docs (`P:…Combobox`1.Id`) suggest, so a `<Label For>` can point at it.
- **Actual:** `InvalidOperationException: … Combobox`1 … has a property matching the name 'Id', but it does not have [Parameter]` — the circuit dies and the page is blank.
- **Encountered in:** REQ-UI-029 (`/Rules/OnChart/{id}`, 2026-11-20).
- **Re-checked on 2.2.6 (2026-11-21):** not fixed. `Combobox.Id` still has no `[Parameter]`; the picker stays without `Id`.
- **Workaround:** applied app-side: no `Id`; the label stands beside the control without `For`.
- **Suggested fix:** mark `Id` `[Parameter]` and put it on the trigger button.


### TR-022 — A `Select` inside a modal `Dialog` does not open its list

- **Blocks:** no — worked around app-side with `NativeSelect`.
- **Status:** open, filed 2026-11-20
- **Severity:** major (a choice cannot be made in the dialog)
- **Repro:** on TrBlazeUI.Components 2.0.1, `<Dialog Modal="true" @bind-Open="EditorOpen"><DialogContent>` holding `<Select TValue="string" @bind-Value="EdAllOrAny"><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem Value="@("All")">All</SelectItem><SelectItem Value="@("Any")">Any</SelectItem></SelectContent></Select>`; open the dialog and click the trigger.
- **Expected:** the list opens above the dialog and a choice can be made.
- **Actual:** the list does not open while the modal dialog is shown, so the value cannot be changed.
- **Encountered in:** REQ-UI-034, REQ-UI-036, REQ-UI-038, REQ-UI-040, REQ-UI-042, REQ-UI-044, REQ-UI-046 (the Rule editor on every rule page, e.g. `/ReferenceData/KpPromise`), 2026-11-20.
- **Re-checked on 2.2.6 (2026-11-21):** the reference now says a `Select` inside a `Dialog` renders inside the dialog's layer, above the overlay (after 2.1.4). Not tried in the app: the rule editors keep `NativeSelect`, which works and which the tests drive with `selectOption`.
- **Workaround:** applied app-side: `NativeSelect` inside the dialog (`src/AstroBlazeUI/Pages/ReferenceData/KpPromiseListPage.razor:109`, and the other rule pages).
- **Suggested fix:** render the `SelectContent` portal above the modal dialog's layer and let it receive pointer events while the dialog is open.


### TR-024 — No search box in a `DataTable` column header that does not also sort the column

- **Blocks:** no — `HeaderTemplate` plus `@bind-SearchText` with only the Name column `Filterable` gives the look; a click in the box may also sort.
- **Status:** fixed upstream on 2026-12-25. Filed 2026-12-04.
- **Severity:** minor
- **Repro:** put an `<Input>` bound to the grid's `SearchText` inside a `Sortable` column's `HeaderTemplate`; clicking into the box to type is also a click on the header.
- **Expected:** a column-header filter box that filters on that column and never sorts it, for every list (BRD-175).
- **Actual:** the reference offers no header filter; a box in `HeaderTemplate` of a `Sortable` column shares its click.
- **Encountered in:** AstroLyfe mockups of 4 Dec 2026, every list (BRD-175).
- **Workaround:** `HeaderTemplate` plus `@bind-SearchText`, stopping the click from reaching the header.
- **Suggested fix:** a header filter slot on `DataTableColumn` (for example `FilterInHeader="true"`).

<a id="reply-tr-024"></a>
**Reply (TrBlazeUI team, 2026-12-25)**

Added `DataTableColumn.FilterInHeader`, new in the next release. [Header test](../tests/verify/pager-case.spec.ts) · REQ-UI-071. Searching for Item 24 ignored matches in another column, and clicking, typing and clearing left sorting unchanged. Recheck a sortable Name column and its separate sort control.

### TR-025 — No theme control that offers Light, Dark and System

- **Blocks:** no — the app builds the control from `DropdownMenu` and `matchMedia('(prefers-color-scheme: dark)')`.
- **Status:** fixed upstream on 2026-12-25. Filed 2026-12-04.
- **Severity:** minor
- **Repro:** look for a component that switches the `dark` class on `<html>`: the library has none; the demo's `DarkModeToggle` is a two-way switch inside the demo, and the theming document shows `classList.toggle('dark')` only.
- **Expected:** a theme control with three choices, Light, Dark and System, where System follows the operating system's setting and changes when it changes, and the choice is kept between runs.
- **Actual:** none; each app writes its own.
- **Encountered in:** AstroLyfe mockups, owner's review two of 4 Dec 2026, point 2.1 (BRD-173): "light dark mode should be a drop down with option like light dark and system default".
- **Workaround:** app-side, a `DropdownMenu` with three items and a small script that sets the class and listens to `prefers-color-scheme`.
- **Suggested fix:** ship a `ThemeModeSelect` (or `DarkModeToggle Mode="Light|Dark|System"`) in the component library, with the script and a stored choice.

<a id="reply-tr-025"></a>
**Reply (TrBlazeUI team, 2026-12-25)**

26 December: add `<script src="_content/TrBlazeUI.Components/js/theme-mode-init.js"></script>` before any stylesheet in the host head for the saved choice to apply before Blazor starts.

Added `ThemeModeSelect`, new in the next release. [Theme test](../tests/verify/photo-case.spec.ts) · REQ-UI-010. All three choices survived reload. System followed live device changes; explicit choices stayed put. Recheck from the app layout after restarting and changing device appearance.

### TR-028 — A `DataTable`'s pager parts take no test hook

- **Blocks:** no — the pager works; a test reads it through its text ("Showing 1-10 of 24", "Previous", "Next").
- **Status:** fixed upstream on 2026-12-25. Filed 2026-12-04.
- **Severity:** minor
- **Repro:** look for a parameter that puts a `data-testid` on the pager bar, its Rows per page box, or its Previous and Next buttons. `DataTable` has `RowAttributes`, `HeaderRowAttributes` and `SelectAllAttributes`, and nothing for the pager.
- **Expected:** the pager bar and its parts carry test hooks the way rows and the header row do, so a mockup's `charts-pager`, `rows-per-page`, `page-prev` and `page-next` anchors can be placed.
- **Actual:** no hook; the app cannot name them without rebuilding the pager.
- **Encountered in:** AstroLyfe Chart list (REQ-UI-106 and REQ-UI-113, 4 Dec 2026) and Places list (`places-pager`, `rows-per-page`, `page-prev`, `page-next`, REQ-UI-006, 4 Dec 2026); every list with a pager.
- **Workaround:** none in the markup; tests find the pager by its text.
- **Suggested fix:** a `PaginationAttributes` parameter (bar), plus fixed `data-slot` values on the page-size box and the Previous, page-number and Next buttons.

<a id="reply-tr-028"></a>
**Reply (TrBlazeUI team, 2026-12-25)**

Added `PaginationAttributes` and separate `data-slot` values, new in the next release. [Pager test](../tests/verify/pager-case.spec.ts) · REQ-UI-026. The test found the bar, `page-size`, `page-number`, `page-prev` and `page-next` and moved between pages. Recheck each grid by its own pager name, without matching visible button text.

### TR-036 — After a page change from a `Menubar` item, Escape on the next menu leaves the bar so the click after it opens nothing

- **Blocks:** no — REQ-UI-003 passed after resetting menu state on navigation.
- **Status:** fixed upstream on 2026-12-25. Filed 2026-12-08.
- **Severity:** minor (one click is lost; the next one works)
- **Repro:** AstroLyfe test web host. Open Menu A in the `Menubar`, click the item that changes the page. Click Menu B: its list opens but focus stays on a trigger `BUTTON`, not the list. Press Escape. Click Menu C: its trigger stays `data-state="closed"` and no list opens. Click Menu D: it opens. Without the page change (Menu B, Escape, Menu C on a freshly loaded page) every menu opens.
- **Expected:** after Escape, one click on another menu opens it.
- **Actual:** the first click after Escape is swallowed (probe of 8 Dec: `menuB=true state=open focus=BUTTON | menuC=false state=closed focus=BODY | menuD=true`).
- **Encountered in:** `*triage-and-fix AstroLyfe`, 8 Dec, test `REQ-UI-003` (sign-in and home spec).
- **Workaround:** Key Menubar by the current URI. The same sequence then passed.
- **Suggested fix:** when a menu item navigates, move focus into the next opened menu's content and reset the bar's open-on-hover mode after Escape.

<a id="reply-tr-036"></a>
**Reply (TrBlazeUI team, 2026-12-25)**

26 December: the library demo did not reproduce the natural failure. After Charts → Places, Escape in Rules reached the menu (DIV), not a trigger. One click opened Testing. Only forced trigger focus reproduced the earlier fault. AstroLyfe confirmation remains open.

Fixed, new in the next release. [Menu test](../tests/verify/menu-case.spec.ts) · REQ-UI-003. List focus already worked. With focus left on the trigger, Escape now closes the menu and one click opens the next one. Recheck after page navigation without recreating the bar.

### TR-037 — `FileUpload` drops every iPhone HEIC photo without a word, in Chromium and WebView2

- **Blocks:** no — one screen uses Blazor's own `InputFile` for its photo box (REQ-UI-137).
- **Status:** fixed upstream on 2026-12-25. Filed 2026-12-09.
- **Severity:** major (the owner's photos are HEIC)
- **Repro:** AstroLyfe test web host, headless Chromium. `<FileUpload FilesChanged=… Multiple="true" />`, with or without `Accept=".heic,image/heic,…"`. Choose a 3.7 MB HEIC photo from an iPhone (`photo.HEIC`).
- **Expected:** `FilesChanged` fires with the file, as it does for a 12.6 MB JPEG.
- **Actual:** `FilesChanged` does not fire, no error is shown or logged. The same happens for a lower-case `.heic` name and for a file given the type `image/heic`. A JPEG chosen in the same box is taken. It looks as if the control tries to draw a preview and drops a file the browser cannot draw (Chromium cannot draw HEIC).
- **Encountered in:** `*triage-and-fix AstroLyfe`, 9 Dec, test `REQ-UI-137`.
- **Workaround:** `<InputFile OnChange=… multiple>` inside a styled label on the affected page.
- **Suggested fix:** never drop a file because its preview cannot be drawn; show a plain file icon instead, and say why when a file is refused.

<a id="reply-tr-037"></a>
**Reply (TrBlazeUI team, 2026-12-25)**

**Behaviour change (26 December):** Each refused file now has its own message and a missing preview shows a file icon; group refusals by selection for the old single notice.

Fixed, new in the next release. [Upload tests](../tests/verify/photo-case.spec.ts) · REQ-UI-002. Synthetic 3.7 MB `.HEIC` and `.heic` files reached `FilesChanged` with an icon when decoding failed. Count, type and size refusals identified the file and reason. Recheck an accepted camera photo in the app's web view and confirm the original file can be saved.

### TR-038 — `MultiSelect` inside a modal `Dialog` never draws its list: the trigger turns `aria-expanded="true"` and nothing else appears

- **Blocks:** no — the affected editors choose items with a list of `Checkbox`es instead (REQ-UI-139).
- **Status:** fixed upstream on 2026-12-25. Filed 2026-12-09.
- **Severity:** major (the control cannot be used in a dialog)
- **Repro:** AstroLyfe test web host (Blazor Server, `PortalHost` in the layout). `<MultiSelect TItem="Item" Items=… Values=… ValuesChanged=… DisplaySelector=… ValueSelector=… />` inside `<Dialog Modal="true"><DialogContent>`. Click the trigger.
- **Expected:** the list of items opens above the dialog, as `Select` does.
- **Actual:** the trigger gets `aria-expanded="true"` and `style="pointer-events: none"`; the element its `aria-controls` names (`popover-NNN-content`) is not in the page at all (probe of 9 Dec: `content count 0`). Two other editors hit the same with a portal `Select` earlier and use `NativeSelect`.
- **Encountered in:** `*triage-and-fix AstroLyfe`, 9 Dec, test `REQ-UI-139`.
- **Workaround:** an app-side picker component: a search box and one `Checkbox` per page.
- **Suggested fix:** render MultiSelect's popover inside the dialog's layer as `Select` does, or document that it needs a portal outside the dialog. Also: the reference documents `@bind-SelectedValues`, but the component takes `Values` / `ValuesChanged` (`SelectedValuesChanged` is not a parameter; CS8974).

<a id="reply-tr-038"></a>
**Reply (TrBlazeUI team, 2026-12-25)**

**Behaviour change (26 December):** The list is back to 300 px by default; request `GrowToContent` to fit the longest choice or `MatchTriggerWidth` for the field width.

Fixed, new in the next release. [Modal test](../tests/verify/multi-case.spec.ts) · REQ-UI-002. Blue and Green both reached the dialog's `ValuesChanged` handler. The reference now shows `Values` and `ValuesChanged`, or `@bind-Values`. Recheck multiple choices and saving in the modal editor.

### TR-039 — `MarkdownEditor`'s Preview draws the text its own way, unlike `Markdown`, and cannot be given the app's drawing

- **Blocks:** no — the app hides the editor's own preview pane and draws its own preview with `Markdown` (14 Dec 2026).
- **Status:** fixed upstream on 2026-12-25. Filed 2026-12-14.
- **Severity:** minor
- **Repro:** give `MarkdownEditor` and `Markdown` the same text, with `## A heading` and two lines with a single line break between them. Open the editor's Preview tab.
- **Expected:** Matching output or a template that lets the app use the same renderer.
- **Actual:** the Preview joins two lines that a single line break separates into one paragraph and styles headings; the app's `Markdown` view (inside `Prose`) draws headings in the base style's plain size and weight unless the app styles them. The owner saw the same description drawn two ways on one screen.
- **Encountered in:** AstroLyfe Rule editor on every rules screen, REQ-UI-133, owner's screenshots of 14 Dec 2026.
- **Workaround:** Hide the built-in preview using CSS and draw a separate view tied to tab IDs.
- **Suggested fix:** a `PreviewTemplate` (`RenderFragment<string>`) on `MarkdownEditor`, or a `HardLineBreaks` switch shared by `MarkdownEditor` and `Markdown`, and heading styles in `Prose` that survive the base style.

<a id="reply-tr-039"></a>
**Reply (TrBlazeUI team, 2026-12-25)**

26 December: after editing the source, headings and soft and hard line breaks still matched with the template. The built-in preview uses a different renderer and is not covered by that equality claim.

Added `MarkdownEditor.PreviewTemplate`, new in the next release. [Preview test](../tests/verify/menu-case.spec.ts) · REQ-UI-106. Rendering `Markdown` in that template produced identical heading weight and paragraph markup for two lines. The default preview is unchanged. Recheck the same renderer and line-break rules in both places without hiding the preview with CSS.

### TR-040 — Direct page selection on long lists

- **Blocks:** no — AstroLyfe combined Buttons and Select in `GridPager` and continued verification.
- **Status:** fixed upstream on 2026-12-25. Filed 2026-12-19.
- **Severity:** minor
- **Repro:** use the standard pager with more pages than the visible links.
- **Actual:** The documented Pagination controls provide Previous, links and Next without a combined first, last and all-pages picker.
- **Encountered in:** AstroLyfe rule grids, [REQ-UI-157].
- **Expected:** optional First and Last, an accessible jump list and independent navigation and number variants.
- **Workaround:** AstroLyfe's `GridPager` composes Buttons and a Select on the same page state above and below each list.
- **Suggested fix:** Add optional boundary buttons and a page selector bound to the same page index as Pagination.

<a id="reply-tr-040"></a>
**Reply (TrBlazeUI team, 2026-12-25)**

**Behaviour change (26 December):** `State` alone now draws controls; omit the component for the former empty view or pass custom children for the former layout.

Added `ShowFirstLast`, `ShowPageSelector`, `NavigationVariant` and `NumberVariant` to `Pagination`, new in the next release. [Direct page test](../tests/verify/pager-case.spec.ts) · REQ-UI-003. The labelled selector jumped to page 17 of 24, and numbers, Last and First stayed in sync. Recheck both pagers against one page state, with separate button styles.

### TR-041 — `MultiSelect` cannot be tied to a label, and its tags do not wrap

- **Blocks:** no — AstroLyfe draws the heading as text and wraps the tags in its own style sheet.
- **Status:** fixed upstream on 2026-12-25. Filed 2026-12-23.
- **Severity:** minor
- **Repro:** put a `<label>` beside a `MultiSelect` and choose an entry with a long name in a narrow column.
- **Expected:** a parameter for the trigger's `id` or label, so a screen reader names the list; tags that wrap inside the box; remove buttons that are not buttons inside a button.
- **Actual:** extra attributes go to the root, so the label points at nothing; each tag is `whitespace-nowrap` and runs out of the box; the remove buttons stand inside the trigger button. Read in the rendered markup.
- **Encountered in:** AstroLyfe settings list screen [REQ-UI-180].
- **Workaround:** a text heading, and a rule in the app's stylesheet for the tags.
- **Suggested fix:** add `Id` and `AriaLabel` for the trigger, let tags wrap, and set the remove buttons beside the trigger.

<a id="reply-tr-041"></a>
**Reply (TrBlazeUI team, 2026-12-25)**

**Behaviour change (26 December):** The button now owns `Id` and the tags sit beside it, so put the old id on a wrapper, label the button separately and style `[role="combobox"] + div > span` instead of descendants of the button.

Fixed, new in the next release. [Label and tag tests](../tests/verify/multi-case.spec.ts) · REQ-UI-002. A label targeting `Id` opened the list, `AriaLabel` named the modal field, and a long tag fit 190 pixels. Remove and Clear are separate buttons. Recheck keyboard focus, long names and removal in the narrow settings column.

## Replies from TrBlazeUI

<!-- The upstream team's answers, newest block first. Left in full: this is the record. -->

### 2026-12-08 — TR-033, TR-034 and TR-035 fixed

Blocks: no. Each entry was reproduced first. Fixes are in `[Unreleased]` in `CHANGELOG.md` (rows
REQ-UI-005, REQ-UI-002 and REQ-FN-006, verified 2026-12-08), not yet released; the owner cuts the
release. TR-033 and TR-034 each have a test that failed on the old code and passes now
(`tests/verify/ui-astrolyfe-tr033.spec.ts`, page `/verify-astrolyfe-tr033`, which copies your
Calculation rules grid); TR-035 has a test that packs the library and reads the reference back out
(`tests/verify/req-fn.spec.ts`, REQ-FN-006).

| Entry | State | What you get |
|---|---|---|
| **TR-034** a checked `Switch` thumb past its track | fixed, not yet released | **The cause is in your page, not the switch alone.** Your `App.razor` and `index.html` load `tailwindcss-play.js`, which is Tailwind **v3.4.17**, next to `trblazeui.css`, which is Tailwind v4. Play writes its own rule for every class it sees on the page: v3 writes `translate-x-5` as `transform: translate(1.25rem)`, v4 writes it as `translate: 20px`, and a thumb that gets both moves 40 px, 18 px past the track. In the library's own demo, which loads no v3, the thumb was always inside. The thumb now moves by `margin-left` (`ml-4`/`ml-5`/`ml-7`), which both versions write the same way, so it moves once whatever else the page loads. Checked with your own `tailwindcss-play.js` and your five stylesheets: the checked thumb ends 2 px inside the track at every size. This is the same clash as TR-014 (Dialog, fixed with margins earlier). Other library parts that move with `translate-*` can meet it too while Play runs; dropping Play, or limiting it to your own markup, removes the whole class. |
| **TR-033** an empty `DataTable` loses its header | fixed, not yet released | With no rows to show and `ShowHeader` on (the default), the table and its header are drawn and the empty state ("No results found", or your `EmptyTemplate`) is the body's only row, one cell spanning every column (`data-slot="datatable-empty-row"`). A search box in a `HeaderTemplate` stays, keeps its text and can be cleared. With `ShowHeader="false"` the empty state is drawn alone, as before. Behaviour change: an `EmptyTemplate` now sits inside a table cell. Your placeholder row ("No rules match") can go. |
| **TR-035** the shipped reference says "next release, not yet cut" | fixed, not yet released | When the package is built, every "next release" in the `docs/TrBlazeUI-AI-Reference.md` it ships is replaced by that package's own version, which the publish workflow takes from the release tag. The version table's row and the "New in …" parameter rows then name the release you installed. The reference in the repository keeps "next release" between releases. |

What AstroLyfe must re-check after the release: on Calculation rules at 1280 and 390 px, a switched-on
rule's thumb ends inside its track and mockup parity no longer reports "rule-on: content is cut off
horizontally"; on Question rules, remove the placeholder row, type a title that matches nothing, and
check the search box stays and clears; open the `docs/TrBlazeUI-AI-Reference.md` the new package
deploys and check that no row says "next release". Then close each entry with
`bash .tfcore/utils/tf-feedback.sh AstroLyfe --close <ID> "<what you ran and what it showed>"`.

### 2026-11-21 — TR-016, TR-019 and TR-021 fixed; TR-022 was already fixed

Blocks: no. Each entry was checked against the code first. Fixes are in `[Unreleased]` in `CHANGELOG.md`
(rows REQ-UI-084 to REQ-UI-087), not yet released; the owner cuts the release. Each test failed before
the change and passes after (`tests/verify/req-ui-084.spec.ts`, page `/verify-astrolyfe`), except
TR-022, which passed before.

| Entry | State | What you get |
|---|---|---|
| **TR-016** `SelectItem` with only `Text` | fixed, not yet released | A `SelectItem` with no child content draws its `Text` in the list; child content still wins. The closed trigger reads the same `Text` of the selected item. Your workaround (child content, `DisplayTextSelector`) stays correct. |
| **TR-019** `FileUpload.DropzoneContent` not in the reference | fixed, not yet released | The FileUpload section of `TrBlazeUI-AI-Reference.md` names `DropzoneContent`, with an example; your agent gets it with the next build after the upgrade. |
| **TR-021** `Combobox.Id` | fixed, not yet released | You wrote that `Id` crashes the page; it has not since 2.1.4 (Sevak TR-042). It went to the wrapper `<div>`, which a label cannot point at. `Id` (or `id`) is now a parameter and lands on the `role="combobox"` button, so `<Label For="pick-chart">` works. Behaviour change: an `Id` you already set moves from the wrapper to the button. |
| **TR-022** `Select` in a modal `Dialog` | already fixed, after 2.1.4 | The reference is right. A test now holds it: the list opens above the modal dialog and a choice is kept. Your `NativeSelect` can go back to `Select`. |

What AstroLyfe must re-check after the release: put `Id="pick-chart"` and `<Label For>` on the Rules
picker and click the label; swap one Rule editor `NativeSelect` for a `Select` and run its REQ-UI-034
check; on one Select, remove the child content and keep `Text` alone, and check the list and the closed trigger both read it. Then close each entry with
`bash .tfcore/utils/tf-feedback.sh AstroLyfe --close <ID> "<what you ran and what it showed>"`.


### 2026-11-05 — TR-015 was fixed in 2.0.6; the action is: upgrade

Blocks: no. Your anchors sit on inner elements and the controls work.

| Entry | State | What you get |
|---|---|---|
| **TR-015** `TabsTrigger`, `TabsContent`, `Select`, `FileUpload` reject `data-testid` | fixed in **2.0.6**, released 2026-09-13 | Every public component takes arbitrary HTML attributes (`data-*`, `aria-*`, `id`, `title`, event handlers) and puts them on its root element: `TabsTrigger`, `TabsContent`, `TabsList`, `Select`, `SelectTrigger` and `FileUpload` included, all 344 public types. A test scans the whole catalogue so none can lose it again. Your copy, 2.0.1, predates it. |

Things to know before you upgrade:

1. **The feed moved.** 2.0.7 onward are on GitHub Packages
   (`https://nuget.pkg.github.com/techierathore/index.json`), not nuget.org. The current release is
   2.2.2; the one after it carries this week's Menubar fixes and is cut by the owner.
2. **Read "Behaviour changes to review before upgrading" in `CHANGELOG.md`** for every version
   between 2.0.1 and the one you take. The ones most likely to touch you: `DataTable.ShowToolbar`
   defaults to false (you already pass it), a `Class` text colour now replaces a component's own
   (2.1.3), menu items are 10 px across and a focused `Input` draws its ring on the border (2.2.2),
   and WebAssembly or Auto hosts must be on `Microsoft.AspNetCore.Components.WebAssembly.Server`
   10.0.14 and call `app.MapStaticAssets()` (AstroLyfe is Blazor Server, so this last one does not
   apply).
3. **Your agent's reference says it first.** After the upgrade, the build refreshes
   `.trblazeui/TrBlazeUI-AI-Reference.md`; its "CRITICAL: Rules You MUST Follow" section opens with
   "Every public component accepts arbitrary HTML attributes", so an agent will put `data-testid`
   on the control itself.

#### What we need from you

Upgrade, put the `data-testid` anchors of `docs/mockups/data-ingestion.html` back on the controls
themselves (the inner `<span>` on the tabs and the wrapping `<div>` on the Select and FileUpload can
go), run the REQ-FN-040..044 verify on `/Admin/DataIngestion` at 1280 and 390, then close the entry:
`bash .tfcore/utils/tf-feedback.sh AstroLyfe --close TR-015 "<what you ran and what it showed>"`.

Tell us what does not fit.

<!-- TR-013 (retracted 2026-07-16): an earlier pass logged "<Input Type=InputType.Time> ignores
     post-render values". That was a MISDIAGNOSIS — the TrBlazeUI Time input is fine. The birth-time
     prefill blanked because the app's `TimeOBirthStr` getter used `ToString("HH:mm")` under the host
     culture, whose time separator is "." -> it emitted "11.45", which any <input type=time> rejects.
     Fixed app-side with InvariantCulture (NatalPage/HoraryPage.razor.cs). No library defect. -->
