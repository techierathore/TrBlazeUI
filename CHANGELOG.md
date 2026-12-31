# Changelog

All notable changes to TrBlazeUI are recorded here. This project follows
[Semantic Versioning](https://semver.org/) as described in `RELEASE.md`.

All five packages share a single version number: **TrBlazeUI.Primitives**,
**TrBlazeUI.Components**, **TrBlazeUI.Icons.Lucide**, **TrBlazeUI.Icons.Heroicons**,
**TrBlazeUI.Icons.Feather**.

---

## [Unreleased]

- Primitives ships Floating UI, its dependencies and notices. Popups no longer need an outside script. A compatible preload still works.
- Select keeps its minimum or exact width during fallback. Dropdown keyboard navigation also works when placement scripts fail.
- Fixed RadioGroup keyboard navigation and accessible names on the Select, Table and Tooltip examples. Removed nested Table actions.
- The Table example keeps wide columns scrollable and page sizes readable on narrow screens. The sample DataTable filter no longer writes stale text back during rapid typing.

### Upgrading from 25 December 2026

These seven changes affect existing apps. See the [usage guide](docs/TrBlazeUI-UsageGuide.md#upgrading-from-25-december-2026) for examples.

1. **Popups.** DatePicker can cover its button to keep OK and Cancel visible. Leave room above or below to avoid overlap. For PopoverContent and DateRangePicker, leave `AllowAnchorOverlap` off unless you want this behaviour. Fallback placement always limits the horizontal position and matches the button width only on request.
2. **MultiSelect.** The list defaults to 300 px again. Set `GrowToContent="true"` for the longest item or `MatchTriggerWidth="true"` for the button width (takes precedence). `Id` now targets the button. Give your own wrapper the former container ID and the button a distinct label target. For tags, replace `[role="combobox"] span` with `[role="combobox"] + div > span`.
3. **CodeEditor.** Line numbers follow the visible text on resize and scroll. Remove any CSS height to let `Rows` size both columns.
4. **Badge.** Children now have a 4 px gap. Use `Class="gap-0"` to keep your own spacing.
5. **Pagination.** `State` alone now draws a pager. Omit the component to hide it or supply your previous child controls.
6. **FileUpload.** Each rejected file gets a reason. Group the notifications per selection for one summary. Accepted images without previews show a file icon.
7. **AlertDialogCancel.** A label now creates an outline button. To keep custom styling, use `AsChild="true"` with one trigger-aware TrBlazeUI `Button`. Never nest a native button or link inside Cancel.

**Rollback.** To undo the upgrade, restore the app’s previous matching versions of all TrBlazeUI packages it uses, along with its previous markup, selectors and event handlers. Rebuild and redeploy the matching static assets. Keep the patched Microsoft dependencies.

Owner's decision of 16 Dec 2026: the date and time pickers take a value only on OK. Rows REQ-UI-107 to
REQ-UI-109; test `tests/verify/req-ui-107.spec.ts`.

### Security

- **The packages ask for `Microsoft.AspNetCore.Components.Web` 10.0.16 (before: 10.0.3).** It brings
  the patched `Microsoft.Extensions.Validation`; 10.0.0 to 10.0.15 carry a high-severity advisory,
  GHSA-rqwp-67g9-2w53, which stopped every build with NU1903. The demos move to 10.0.16 too. Row
  REQ-NFR-005. **Needs a change in some apps**, see below.

### Changed

- **`TimePicker` and `DatePicker` have OK and Cancel.** What is picked in the pop-up reaches `Value`
  only when OK is pressed. Cancel, Escape and a click outside keep the value that was there before.
  Now and Clear change only what the pop-up shows until OK, and choosing a day keeps the calendar open.
  With no value the `TimePicker` pop-up shows `--:--`. **Behaviour change**, see below.
- **`DateRangePicker` has Cancel beside Apply, and Clear waits for Apply.** Every pop-up now opens on
  the form's range, not on one abandoned earlier. In a narrow window its buttons sit at the left, in
  reach. **Behaviour change**, see below.
- Opening one of the three pickers moves the focus into the pop-up, so Tab reaches its buttons; OK,
  Apply and Cancel give it back to the picker's button.

### Added

- `PopoverContent.CloseAsync()` (styled and primitive): closes the popover from a button inside it and
  gives the focus back to the trigger, as Escape does.

Three consumer entries (AstroLyfe TR-033 to TR-035). Rows REQ-UI-005, REQ-UI-002 and REQ-FN-006;
tests `tests/verify/ui-astrolyfe-tr033.spec.ts` (harness `/verify-astrolyfe-tr033`) and
`tests/verify/req-fn.spec.ts` (REQ-FN-006).

### Fixed

- **A `DataTable` with no rows keeps its header (TR-033).** It drew only "No results found", so a
  search box in a column's `HeaderTemplate` vanished as soon as its filter matched nothing and could
  not be cleared. The table and header are now drawn and the empty state (`EmptyTemplate`, or "No
  results found") is the body's only row, one cell spanning every column
  (`data-slot="datatable-empty-row"`). With `ShowHeader="false"` the empty state is drawn alone, as
  before. **Behaviour change**, see below.
- **A switched-on `Switch` keeps its thumb inside its track on a page that also runs Tailwind v3
  (TR-034).** The thumb moved with `translate-x-*`, which the shipped Tailwind v4 stylesheet writes as
  `translate` and Tailwind v3 (the Play script, for example) writes as `transform`; with both, the
  thumb moved twice its distance and ended 18 px past the track. It now moves with `margin-left`,
  which both versions write the same way. No change on a page without Tailwind v3.
- **The AI reference a package ships names that package's version (TR-035).** The reference says "new
  in the next release" between releases; the package now replaces every "next release" with its own
  version when it is built, so a reader of the installed reference no longer concludes that parts
  inside it are missing. The file in the repository is unchanged.

### ⚠ Behaviour changes to review before upgrading

- **An app that names an older `Microsoft.AspNetCore.Components.*` version must raise it to 10.0.16.**
  Otherwise restore stops with NU1605 (package downgrade).
- **`ValueChanged` of `TimePicker` and `DatePicker` is raised once, on OK.** Before, the time picker
  raised it on every arrow press and the date picker on the first click on a day. A browser test that
  sets a date or time must now also press "OK"; code that reacted to each step no longer sees the steps.
- **`DateRangePicker`'s Clear no longer empties `Value` at once**; Apply does.

- **An empty `DataTable` draws its header, and `EmptyTemplate` sits inside a table cell.** Before,
  a grid with no rows to show drew only the empty state, outside any table. Now the header row stays
  and the empty state is one body row spanning every column. A test that counted `thead` to tell an
  empty grid apart, or an `EmptyTemplate` styled to fill the whole grid box, must change; a
  placeholder row added to keep the header can go. `ShowHeader="false"` keeps the old drawing.

### Repository only (no package carries this)

- **The demos' dark-mode Destructive text is still too faint (demos only; the packages are
  unchanged).** `tests/verify/req-ui-010.spec.ts` (row REQ-UI-010), run on the Server demo on
  2026-12-08, measures white text on red at 2.77 : 1 in dark mode, under the 3 : 1 it asks for;
  light mode passes. An earlier version of this entry said it was fixed; the test says it is not.

## [2.2.9] — 2026-12-07

Five consumer entries (TR-023, TR-029 to TR-032). Rows REQ-UI-101 to REQ-UI-105; test
`tests/verify/req-ui-101.spec.ts`, harness `/verify-dec07`.

### Added

- **`Markdown`, a read-only markdown view (Chatur TR-029).** `<Markdown Text="@reply" />` in
  `TrBlazeUI.Components.Prose`: the `MarkdownEditor` preview's converter and sanitizer, with raw
  HTML and the `{...}` attribute syntax off. Row REQ-UI-106.
- **`DataTable.ManualSorting` (TR-032).** For a page that gives the grid one page of a longer list:
  headers still show their arrow and raise `OnSort`, and the grid draws `Data` in the order given.
  `OnSort` already existed and is now in the AI reference.
- **`Combobox.AutoWidth` (TR-031)** and `PopoverContent.MinTriggerWidth`: the list is at least as
  wide as the button, grows to its longest item and stays inside the window.

### Fixed

- **The calendar's year list follows `MinDate` and `MaxDate` (TR-029).** It was fixed at fifty years
  either side of today, so a birth date before then could not be picked from it.
- **Floating lists on a page zoomed with CSS `zoom` (TR-023).** `Select`, `Popover`, menus and
  tooltips opened further right and down than their box (or left and up below 1). Measured in
  Chromium and in WebKit (`tests/verify/tools/zoom-check.js`).
- **An enabled `Command` or `Combobox` item no longer writes a disabled attribute (TR-030).** It
  wrote `data-disabled="false"`, which anything testing for the attribute reads as disabled.
  **Behaviour change** for a selector that matched the `"false"` value.
- **The repository builds with a newer .NET SDK (repository only; the packages are unchanged).**
  `global.json` asked for SDK 10.0.100 with `rollForward: latestMinor`, which never moves to a new
  major, so a machine where installing the .NET 11 SDK had removed the .NET 10 SDKs could not
  build anything ("A compatible .NET SDK was not found"). It now rolls forward with `latestMajor`;
  every project still targets `net10.0`, and CI still installs 10.0.x. Row REQ-FN-001.

## [2.2.8] — 2026-11-28

Answers Chatur TR-025 to TR-030, TechieBlog TR-078 and Sevak's Senders crash (read on 28 Nov
2026). Rows REQ-UI-092 to REQ-UI-095; test `tests/verify/req-ui-092.spec.ts`, harness
`/verify-nov28`, build-output check `tests/verify/tools/IconDataCheck`.

### Fixed

- **The icon tables are embedded data (first made for Chatur TR-030, which they did not cause).**
  The icon tables of all three sets were generated C# dictionary initialisers, one static
  constructor of 30 KB of IL for Lucide and 21 KB for Heroicons, and each icon ran two
  `Regex.Replace` calls on every draw. The tables are now tab-separated files embedded in each
  assembly and read once (`Data/*.tsv`, written by the packages' generator scripts), and the colour
  attributes are removed by plain string code, cached per icon. The data is byte for byte what it
  was (every name, alias and SVG body compared), and the new stripping matches the old regular
  expressions on every icon. Each icon assembly is about half the size. **This did not fix TR-030
  and was never its cause:** on a Mac (29 Nov 2026) a precompiled Mac Catalyst app draws the icons
  with the old tables and with the new ones. The stall belongs to the app: a library that makes
  code at run time (Dapper, in Chatur's start-up read) cannot do so in a precompiled app without
  an interpreter, and Blazor's web view drops the first screen without logging the exception. The
  AI reference (§1, "A Mac Catalyst or iOS app") now gives apps the setting,
  `<MtouchInterpreter>-all</MtouchInterpreter>`, with its measured cost. `tests/mac-aot/run.sh` is
  the Mac check.
- **A whole-box class replaces the per-side classes before it (TechieBlog TR-078).** `cn("p-6 pt-0",
  "p-6")` kept the default `pt-0`, which the stylesheet places after `p-6`, so a `CardContent` (or
  `CardFooter`) without a header above it lost its top padding whatever the caller wrote. `cn()`
  now removes earlier `px/py/pt/pr/pb/pl-*` for a later `p-*`, `pl/pr-*` for `px-*`, `pt/pb-*` for
  `py-*`, the same for margins, `gap-x/y-*` for `gap-*` and one-side border widths for `border-*`,
  under the same `sm:`/`hover:` prefix only, as tailwind-merge does. `StatTile` gets the 16 px top
  padding its `p-4` asked for, and `NativeSelect` now places its chevron room (`pr-8`) after its
  size padding so it keeps it.
- **`SelectSeparator` exists (Chatur TR-028).** The reference listed it among Select's parts, but
  `TrBlazeUI.Components.Select` had none, so it failed to compile (RZ10012). It draws the same line
  as `DropdownMenuSeparator` and is not an option.

### ⚠ Behaviour changes to review before upgrading

- **A whole-box padding, margin, gap or border class now wins over the per-side ones before it.**
  `<CardHeader/>` followed by `<CardContent Class="p-4">` used to keep the default `pt-0` (top 0); it
  is now 16 px on every side. Write `p-4 pt-0` to keep the old look. The same applies to any
  component whose default has a per-side class and whose `Class` you give a whole-box one: yours
  wins, as you wrote it. Found in the library's own components: `StatTile` (now 16 px at the top)
  and `RichTextEditor`'s toolbar buttons (now the `p-0` they asked for).

### Documentation

- `TrBlazeUI-AI-Reference.md`: the AlertDialog example puts a `Button` inside `AlertDialogCancel` and
  `AlertDialogAction` (with plain text the default `AsChild` draws plain text, Chatur TR-028);
  `SelectSeparator`; the card padding rule (TechieBlog TR-078); a "Next release" row in "Which
  version added what".

### Not changed

- **Chatur TR-025, TR-026 and TR-027** were fixed in the release of 19 November; Chatur's report
  of 27 November was made on the release before it. Their tests (`req-ui-076`, `req-ui-074`,
  `req-ui-072`) pass.
- **Chatur TR-029 (a read-only Markdown view)** is a new component, not a fault; it waits for the
  owner's decision (`docs/TrBlazeUI-Decision-Request.md`).
- **Sevak's Senders crash** (`MatchTriggerWidth="false"` on the release before the current one):
  that release's styled `SelectContent` had no such parameter, so the text "false" reached the
  primitive's `bool` and setting it threw. The current code declares it; REQ-UI-095 shows the
  Senders picker opening and choosing, and the old shape failing with Sevak's message.

## [2.2.7] — 2026-11-21

Answers consumer entry TR-016, TR-019, TR-021 and TR-022 (read on 21 Nov 2026), and re-checks Sevak
TR-047, TR-048, TR-050 and TrStudio TR-015, TR-016 against the code. Rows REQ-UI-084 to REQ-UI-087;
test `tests/verify/req-ui-084.spec.ts`, harness `/verify-astrolyfe`.

### Fixed

- **A `SelectItem` with only `Text` draws it (consumer entry TR-016).** The styled item drew only its
  child content, so `<SelectItem Value="K" Text="KP" />` showed a blank row. It now draws `Text`
  when it has no child content (child content still wins), and the closed trigger reads the same
  text.
- **`Combobox.Id` reaches the trigger button (consumer entry TR-021).** `Id` is now a real parameter
  (`id="..."` binds to it too) and is written on the `role="combobox"` button, so
  `<Label For="...">` can point at it. Before, the id went to the wrapper `<div>`, which a label
  cannot be tied to. Underneath, a primitive `PopoverTrigger` that carries an `id` now tells its
  context (`PopoverContext.CustomTriggerId`), so click-outside still recognises the trigger.
  **Behaviour change:** an `Id` set on a `Combobox` used to land on the wrapper; it now lands on the
  button.

### ⚠ Behaviour changes to review before upgrading

- **A `Combobox` `Id` now lands on the button, no longer on the wrapper.** Before, `Id="pick"` (or
  `id="pick"`) was written on the Combobox's outer `<div>`; now it is written on the
  `role="combobox"` button inside it. An app that styled the wrapper by that id, looked it up in a
  script, or pointed a test at it must change that: select the button instead, or give the
  wrapper an id of its own (put the Combobox in your own `<div id="…">`). A `<Label For="pick">`
  now works, which it could not on a `<div>`.

### Documentation

- `TrBlazeUI-AI-Reference.md`: `FileUpload.DropzoneContent` with an example (consumer entry TR-019), the
  `Combobox.Id` row, and the `SelectItem` `Text` rule.

### Not changed

- **consumer entry TR-022 (a `Select` in a modal `Dialog`)** was fixed after 2.1.4; it opens above the
  dialog and keeps its choice. Now held by a test for the row it never had.
- **Sevak TR-047** (2.2.4), **TR-048** (2.2.2) and **TR-050** (2.2.6) are in the code; their
  tests pass.
- **TrStudio TR-015** is in 2.2.6 (`matchMedia`); the test passes in Chromium and the Mac
  WKWebView check is left to TrStudio. **TrStudio TR-016** does not reproduce here: `Badge` builds
  its classes on every render and the test passes.

## [2.2.6] — 2026-11-19

Answers the TrBlazeUI feedback entries the apps had open on 19 Nov 2026: Sevak TR-050, Chatur
TR-025, TR-026, TR-027 and the output strip's line count, TfLens TR-041, TrStudio TR-015 and TR-016,
MyDiary TR-001 (and the reference gaps behind MyDiary TR-002 and TR-003). Rows REQ-UI-069 to
REQ-UI-079 in `docs/TrBlazeUI-Checklist.md`; each has a test under `tests/verify/`.

### Fixed

- **DatePicker closes on Escape and on a second click of its button (Sevak TR-050).** Escape was
  heard only inside the calendar, while a click leaves the focus on the button, and an `AsChild`
  Popover trigger never closed the popover it opened. Now Escape closes it from the button or
  from inside the calendar and puts the focus back on the button, and a second click closes it.
  This holds for every `Popover`: an `AsChild` trigger toggles (DatePicker, DateRangePicker,
  TimePicker, ColorPicker and the DataTable toolbar's column menu among the library's own), Escape
  on any trigger closes the popover unless its `PopoverContent` sets `CloseOnEscape="false"`, and
  Escape inside the content returns the focus to the trigger. Test `req-ui-069.spec.ts`.
- **A submenu keeps its 8 px margin when its rows change while it is open (Chatur TR-025).** Its
  place was worked out once, when it opened. Chatur re-reads its recent projects when File is
  pressed, so the rows grew after the list was placed and it ran past the window (385.95 px where
  382 was the limit). `MenubarSubContent`, `DropdownMenuSubContent` and `ContextMenuSubContent` now
  place the list again on every render, from a measurement that does not depend on the last
  placement, and re-render only when the place really changed. Test `req-ui-076.spec.ts`.
- **The shipped stylesheet carries the `place-*` utilities (Chatur TR-027).** `place-items-*`,
  `place-content-*`, `place-self-*` and `justify-self-*`, with their `sm:` to `2xl:` forms, are in
  `trblazeui.css`; `grid place-items-center` left an icon in its tile's top-left corner. Test
  `req-ui-072.spec.ts`.
- **LogView never states a line count other than the lines it shows (Chatur, owner's report).**
  Its status summary ("2 lines, 0 warnings, 0 failures.") was rebuilt only after 1.5 s without new
  output, so it kept saying "2 lines" beside 4 while a program kept writing. A summary is now
  withdrawn in the render that shows a new line, stated again when the output pauses, and stated
  at the latest 3 s after it changed even if the output never pauses. It is built on the renderer's
  dispatcher, so a line that arrives while it is being stated starts a new one. Test
  `req-ui-073.spec.ts`.
- **The sidebar's phone mode follows a one-step window resize (TrStudio TR-015).** `sidebar.js` read
  `window.innerWidth` inside a ResizeObserver; a Mac Catalyst web view had not updated it yet, so
  the mode lagged one resize behind. The mode now comes from `matchMedia('(max-width: 767.98px)')`,
  read on its change event, the window's resize event, the body's ResizeObserver and the next
  animation frame, and only a change is sent to .NET. Test `req-ui-075.spec.ts`.
- **Leaving a page that registered keyboard shortcuts no longer logs "Unobserved task exception".**
  `KeyboardShortcutService` unregistered a shortcut with an un-awaited `InvokeVoidAsync`; after the
  circuit had closed its `JSDisconnectedException` sat in a task nobody observed until the finalizer
  logged it (8 lines for two visits to the Menubar demo). The call is now observed through
  `JSTeardown`. Found by this release's suite run once `req-ui-020`'s teardown tests read the live
  server log instead of a stale file. Test `req-ui-079.spec.ts`.
- **Calendar re-renders when its parent changes `Class`, `DayClass`, `CellClass`, `DisabledDates`
  or `MarkedDates`.** Its render guard looked only at the selected day, the shown month and the
  keyboard focus, so those changes were dropped until something else moved. Test
  `req-ui-077.spec.ts`.

### Added

- **`Calendar.MarkedDates`, `MarkedLabel` and `MarkClass` (MyDiary TR-001).** A dot under the
  number of each day `MarkedDates` returns true for, for "this day has content"; a marked day's
  button carries `data-marked="true"` and the accessible name "19, has an entry". Marked days are
  still picked as usual, so `OnSelect` opens a day. Test `req-ui-077.spec.ts`.
- **`SelectContent.MatchTriggerWidth` on the styled Select (Chatur TR-026).** Default `true`
  (unchanged). `false` makes the trigger's width the list's minimum, so the list grows to its
  longest option, capped at the window. Underneath: `TrBlazeUI.Primitives.Select.SelectContent
  .MinTriggerWidth`, `FloatingPortal.MinAnchorWidth` and `PositioningOptions.MinReferenceWidth`.
  Test `req-ui-074.spec.ts`.
- **`DataTableColumn.HeaderTitle` and `HeaderTemplate` (TfLens TR-041).** `HeaderTitle` is the header
  cell's `title`; `HeaderTemplate` renders any content (a `Tooltip`, say) in place of the header
  text. Sorting is unchanged. Test `req-ui-071.spec.ts`.
- Tests for entries fixed before and never held by a test: `req-ui-078.spec.ts` (Sevak TR-042, a
  Combobox with `Id` inside a Dialog) and `req-ui-070.spec.ts` (TrStudio TR-016, a Badge's `Class`
  follows its value both ways).

### Documentation

- `TrBlazeUI-AI-Reference.md`: `Calendar` is bound with `@bind-Selected` — the reference showed
  `<Calendar @bind-Value>`, which does not compile (MyDiary TR-002); `PasswordStrength`'s parameters
  and the caption it draws itself (MyDiary TR-003); the new parameters above; when LogView states
  its count.

### Not changed

- **TrStudio TR-016 (a Badge keeps its first `Class`)** did not reproduce here. `Badge` builds its
  classes on every render, and the test above flips TrStudio's exact markup both ways in Chromium
  and passes before and after this release. TrStudio saw it in a Mac Catalyst WKWebView, which this
  machine cannot run; the reply in `docs/TrStudio-TrBlazeUI-Feedback.md` asks for the rendered class
  attribute from that web view.

## Shipped in 2.2.3 to 2.2.5 — entries below not yet split by release

### Sevak TR-049 — 2026-11-13

Answers the entry Sevak filed against 2.1.9 (`docs/Sevak-TrBlazeUI-Feedback.md`; REQ-UI-068). Not
in 2.2.4.

#### Fixed

- **Removing a component whose JavaScript side is already gone no longer ends the session.**
  `SidebarProvider.DisposeAsync` called its module's `cleanup` and caught only a closed circuit and
  a cancelled call. When the page no longer knew the module (a WebView reload under a live .NET
  side, or a reference released earlier in the same teardown) the call failed with `JSException`
  "JS object instance with ID … does not exist (has it been disposed?)", which reached the renderer
  and showed "An unhandled error has occurred". A sweep of every demo page found the same fault in
  ten more components, all now fixed the same way: `AnchorNav`, `ChatComposer`, `CodeEditor`,
  `FileUpload`, `NavList`, `ResponsiveNavProvider`, `RichTextEditor`, `ScrollArea`, `ToggleGroup`
  and `TreeView`. Teardown now treats a closed circuit, a cancelled call, an unknown JavaScript
  object and a disposed runtime as normal, and still releases the module when the clean-up call
  failed. `SidebarProvider`'s cookie save treats the same faults the same way.

#### Added

- **`TrBlazeUI.Primitives.Utilities.JSTeardown`**, the helper the fix uses: `InvokeVoidAsync`
  (a clean-up call), `ReleaseAsync` (releases the reference) and `IsTeardownFault`. Each does
  nothing for a null reference. An app that holds its own `IJSObjectReference` can use it in its
  own `DisposeAsync`.
- Test `tests/verify/req-ui-068.spec.ts`, harness `/verify-sevak-tr049`. The browser releases every
  JavaScript object reference the page holds, which is the state a WebView reload leaves, and then
  (1) removes a `SidebarProvider`, (2) leaves every demo page inside the app, and (3) reloads the
  pages that hold a sidebar. Before the fix, (1) failed and (2) failed on 18 pages, across 11
  components. After it, all three pass and the server log has no unhandled exception.

### Sevak TR-047 and TR-048 — 2026-11-11

Answers the two entries Sevak filed against 2.1.9 (`docs/Sevak-TrBlazeUI-Feedback.md`;
REQ-UI-065, REQ-UI-066).

#### Added

- **`CodeBlock` takes `CopyLabel`, `CopyButtonAttributes` and `OnCopied` (TR-047).** `CopyLabel`
  replaces the copy button's text and accessible name before a copy, so an app can translate it.
  `CopyButtonAttributes` is written on the button itself, after the component's own attributes
  (`AdditionalAttributes` still goes on the block's root). `OnCopied` is an
  `EventCallback<CodeBlockCopyResult>` raised with `Copied` or `Failed` after each attempt, so a page
  can show its own message; it is not raised when the copy never ran (prerendering, or a Blazor
  Server circuit going away). The button's "Copied" / "Press Ctrl+C" texts and the live-region
  announcement are unchanged. The CodeBlock demo gains a section using all three. Tests
  `tests/verify/req-ui-066.spec.ts`.

#### Fixed

- **TR-048 was already fixed in 2.2.2.** A `Select` bound to `""` whose items never carry `""` threw
  `RuntimeBinderException` from `SelectValue` when its list was opened; it is the same cause as
  TechieBlog TR-077 below. A regression test now covers Sevak's shape — opening the list as the
  first interaction, with a one-way `Value`, with no `DisplayTextSelector` and with one that answers
  `""` (`tests/verify/req-ui-065.spec.ts`, harness `/verify-sevak-tr048`), and the Select demo shows
  the case. Library code unchanged for this entry.

### Package advisory on the demo hosts — fixed on 2026-11-05

#### Security

- **The demo apps move to ASP.NET Core 10.0.14** (`Microsoft.AspNetCore.Components.WebAssembly.Server`,
  `WebAssembly`, `WebAssembly.DevServer`). Read fresh from the feed on 2026-11-05, 10.0.13 is now
  inside the range of GHSA-g27p-qf6j-c96c (High), so a clean restore fails NU1903 and the
  REQ-NFR-005 advisory test failed. The library packages are unchanged. Apps on the WebAssembly or
  Auto render mode should move their own `Microsoft.AspNetCore.Components.WebAssembly.Server`
  reference to 10.0.14.

### Auto demo host served no Blazor script — fixed on 2026-11-05 (REQ-FN-013)

#### Fixed

- **The Auto demo host now calls `MapStaticAssets()` instead of `UseStaticFiles()`.** With the
  WebAssembly render mode and no static-asset map, ASP.NET Core 10 maps a catch-all
  `_framework/{*path}` endpoint that excludes `blazor.web.js`, so the published host answered 404
  for the script and nothing on its pages was interactive. The Server host was never affected.
  An app of yours on the Auto render mode that still uses `UseStaticFiles()` has the same gap;
  move it to `app.MapStaticAssets()` before `MapRazorComponents`, as the .NET 10 template does.
- The harness page `/verify-trstudio` for the TrStudio checks (REQ-UI-015) is back in the demo
  after going missing; `tests/verify/ui-trstudio.spec.js` runs against it again.

### Chatur TR-023 and TR-024 — fixed on 2026-11-05

Answers the two entries Chatur filed on 2026-11-04 against 2.2.2
(`/mnt/c/1MyCode/Chatur/docs/Chatur-TrBlazeUI-Feedback.md`; REQ-UI-063, REQ-UI-064).

#### Fixed

- **The arrow keys reach a `MenubarSubTrigger` in its on-screen place (TR-023).** A Menubar list
  held its rows in the order their components initialised. A `MenubarItem` is a direct child of the
  list, but a `MenubarSubTrigger` sits inside `MenubarSub`, and Blazor initialises a nested component
  only after every direct child has initialised, so a ▸ row was registered after every plain item
  wherever it was drawn: New, Open, Clone, Close, Exit, *then* Recent projects. The list now holds
  the `MenubarSub` itself, which initialises in document order with its sibling items, and the
  submenu answers for its row (disabled while the row is disabled or not yet drawn; focusing it
  focuses the row). ArrowDown, ArrowUp, Home, End and the mouse now follow the order on screen.
  `ContextMenuSubTrigger` registers the same way and was not changed in this release.
- **A submenu with no room on either side stays inside the window (TR-024).** `submenu.js` chose a
  side and stopped: a list that fitted neither side at 390 px kept the right and ran off the window.
  It now keeps the side with more room and pulls the list back by the overflow, so its far edge sits
  8 px inside the window, over part of its parent list; a list wider than the window minus the
  margins also gets a `max-width` so its rows wrap. The pull-back is an inline `left: calc(100% -
  Npx)` (or `right:` on the left side) on the list, after any `style` the caller passed. The same
  placer serves `DropdownMenuSubContent` and `ContextMenuSubContent`, so they gain it too. A list
  that fits on one side is drawn exactly as before.
- The Menubar demo's File menu gains Recent folders ▸ (long rows) and Close project after the
  disabled Save, so the demo shows both cases. Tests `tests/verify/req-ui-063.spec.ts`.

### TechieBlog TR-077 — fixed on 2026-11-02

Answers the entry TechieBlog filed on 2026-11-02 against 2.2.1
(`/mnt/c/1MyCode/TechieBlog/docs/TechieBlog-TrBlazeUI-Feedback.md`; REQ-UI-061).

#### Fixed

- **`SelectValue` no longer throws `RuntimeBinderException` when its page re-renders (TR-077).**
  `SelectValue` reached the parent `Select`'s context through `dynamic` and passed the bound value
  as a variable typed `object`. The C# runtime binder resolves such an argument by its static type,
  so it looked for `HasItemWithValue(object)` and found only `HasItemWithValue(TValue)`. It threw
  whenever the value was not null, not its type's default, matched no item, and the items had
  registered, which is any re-render after first paint. Example: a `string` Select bound to `""`,
  or an `int` Select bound to 9 with items 1 and 2. In a Server app that kills the circuit or trips
  the error boundary. `SelectValue` now receives
  the context through the new non-generic `TrBlazeUI.Primitives.Select.ISelectValueDisplay`
  interface, and the lookup runs typed inside `SelectContext<TValue>.ResolveDisplayText()`. What it
  displays is unchanged: the item text, the raw value until the items register, then the
  placeholder when no item carries the value.
- No other component in `src/` uses `dynamic`.

### Chatur TR-022 — fixed on 2026-11-02

Answers the entry Chatur filed on 2026-10-30 against 2.1.6
(`/mnt/c/1MyCode/Chatur/docs/Chatur-TrBlazeUI-Feedback.md`; REQ-UI-062).

#### Changed

- **A focused `Input` or `SelectTrigger` draws its ring on the border (TR-022).** Both carried
  `ring-offset-2`, which drew a 2px gap and then a 2px ring, so a 4px band sat outside the border
  and touched a `Label` placed right above the field. That read as missing padding in every dialog.
  The offset is gone, and the 2px ring now sits on the border. `Textarea` already drew its ring
  without an offset and is unchanged.
- **A field placed right after a `Label` gets a 6px gap.** `Label` now renders `data-slot="label"`,
  and the stylesheet gives the element after it a 6px top margin when the parent is an ordinary
  block. A parent with the class `flex`, `inline-flex`, `grid` or `inline-grid` keeps its own gap
  and gets nothing extra, which covers the `grid gap-2` pattern and `Field`. The rule has zero
  specificity, so a margin class on the field still wins.
- **Menu items are 10px across.** Items, sub-triggers and labels in `DropdownMenu`, `Menubar` and
  `ContextMenu` move from `px-2` to `px-2.5`. Checkbox items move from `pr-2` to `pr-2.5` and keep
  their check-mark inset. The menu panels keep `p-1`.
- An app that set `--tw-ring-offset-width: 0`, a label gap, or 10px menu padding in its own CSS to
  get this can drop those rules.

---

## [2.2.1] — 2026-10-29

### TechieBlog TR-076 — fixed on 2026-10-29

Answers the entry TechieBlog filed on 2026-10-27 and re-checked on 2.2.0
(`/mnt/c/1MyCode/TechieBlog/docs/TechieBlog-TrBlazeUI-Feedback.md`; REQ-UI-059).

#### Fixed

- **An active `SidebarMenuButton` or `SidebarMenuSubButton` now looks active (TR-076).** `IsActive="true"`
  rendered the bare attribute `data-active=""` (an inactive item rendered none), while the class list
  keys its active style on `data-[active=true]`, so the active item painted exactly like its
  neighbours. Both now render `data-active="true"` or `data-active="false"`, and keep
  `aria-current="page"` on the active item. Present since at least 2.0.3.
- **An `Href` link that matches the current URL now paints the active style too.** `Match`
  auto-activation set `aria-current="page"` but its active class was itself gated on
  `data-[active=true]`, so it never applied. The matched link now gets the sidebar accent
  background and text (and medium weight on `SidebarMenuButton`). An app that added its own
  `[aria-current="page"]` or `[data-active]` rule to get this can drop it, or keep it to draw a
  different colour: an app rule with a class selector still wins.
- Checked every other component that writes a `data-*` attribute from a bool: none renders the
  empty-string form against a `=true` selector. The menu items that write `data-disabled=""` are
  styled by the presence selector `data-[disabled]`, which matches it.

---

## [2.1.9] — 2026-10-18

### Build Validation restore failure — fixed on 2026-10-15

#### Security

#### Security

- **The demo apps move to ASP.NET Core 10.0.13** (`Microsoft.AspNetCore.Components.WebAssembly.Server`,
  `WebAssembly`, `WebAssembly.DevServer`, `Web`). 10.0.3 carries the high-severity advisories
  GHSA-g27p-qf6j-c96c and GHSA-qjpx-jqm5-h2c4 (published 2026-10-13), which failed CI's restore with
  NU1903 (`docs/CI-Issues.md` CI-002). The library packages are unchanged and still need 10.0.3 or
  later. Apps on the WebAssembly or Auto render mode should move their own
  `Microsoft.AspNetCore.Components.WebAssembly.Server` reference to 10.0.13.

### Lekhak TR-007 — built on 2026-10-15, after 2.1.7

Answers the entry Lekhak filed on 2026-10-12 and re-checked on 2.1.7
(`docs/Lekhak-TrBlazeUI-Feedback.md`; REQ-UI-052).

#### Fixed

- **The agent reference's `InputGroup` example no longer nests a button in a button (TR-007).**
  It wrapped a `<Button>` inside `<InputGroupButton>`, but `InputGroupButton` renders a `<Button>`
  itself, so the copy produced `<button><button>`. The example now writes
  `<InputGroupButton OnClick=…>Go</InputGroupButton>` inside an `InputGroupAddon`, and the
  reference's NEVER list gains item 11. An app that copied the old example should drop the inner
  `<Button>` and move its parameters onto `InputGroupButton`.
- **`InputGroupButton` passes unmatched attributes to its `<button>`.** It declared
  `CaptureUnmatchedValues` but never forwarded them, so `title`, `data-testid`, `form` and `aria-*`
  were dropped. The InputGroup demo page shows the reference example;
  `tests/verify/req-ui-052.spec.ts` checks the page has no nested buttons.

### Chatur TR-020 and TR-021 — built and verified on 2026-10-13, after 2.1.6

Answers the two entries Chatur filed on 2026-10-13 against 2.1.6
(`docs/Chatur-TrBlazeUI-Feedback.md`; REQ-UI-050, REQ-UI-051).

#### Added

- **Submenus for `Menubar`, `DropdownMenu` and `ContextMenu` (TR-020)**: `MenubarSub`,
  `MenubarSubTrigger`, `MenubarSubContent`, and the same three parts for `DropdownMenu…` and
  `ContextMenu…`. The trigger row is a `menuitem` with `aria-haspopup="menu"` and
  `aria-expanded`, and draws a ▸ at its right edge (`Chevron` replaces it). Hover, click,
  ArrowRight or Enter opens the list beside the row; ArrowLeft or Escape closes that one list and
  focuses its row; pointing at a sibling row closes it. Submenus nest to any depth; the list flips
  to the left when the window has no room on the right. The three demo pages show them.

#### Fixed

- **A disabled menu item says it is disabled (TR-021)**: `MenubarItem`, `MenubarCheckboxItem`
  and `ContextMenuItem` with `Disabled="true"` now render `aria-disabled="true"` and
  `data-disabled`. Before, the only sign was the `pointer-events-none` class, so a screen reader
  read the item as available and Playwright's `toBeDisabled()` failed. `DropdownMenuItem` already
  rendered both.

#### Changed

- **`MenubarContent`, `DropdownMenuContent` and `ContextMenuContent` no longer carry
  `overflow-hidden`**, so a submenu can be drawn outside the panel. A menu that relied on it to
  clip a long list needs its own `Class="max-h-80 overflow-y-auto"`.
- **`keyboard-nav.js` counts only the rows of the list being navigated**, not the rows of a
  submenu open inside it.
- **`MenubarMenu` now implements `IDisposable`**: it always had a `Dispose` that unregisters it
  from its `Menubar`, but the framework never called it.

### Lekhak — built and verified on 2026-10-09, after 2.1.6

Answers the four entries Lekhak re-checked as still open on 2.1.6
(`docs/Lekhak-TrBlazeUI-Feedback.md`; TR-001 and TR-005 were already fixed and are closed there).

#### Added

- **`trblazeui-layers.css` and public cascade-layer names (TR-002)**: every rule in
  `trblazeui.css` sits in `properties`, `theme`, `base`, `components` or `utilities`, so an
  unlayered host reboot (Bootstrap's, Fluent UI's) beat it and gave buttons and inputs its borders
  and radius. The new one-line file declares that order with an empty `trblazeui-host` layer
  between `base` and `components`. Link it before any other stylesheet and put the host's global
  CSS in `trblazeui-host`: the host beats Preflight and the components beat the host. The layer
  names are now documented as public; `tests/verify/req-lekhak.spec.ts` fails if a Tailwind
  upgrade renames one.
- **The agent reference covers living beside another component library (TR-003)**: aliases for
  `ToastService`, `ToastPosition` and `ButtonType`, and the host-CSS layer above.

#### Changed

- **`@using ApexCharts` left the reference's `_Imports.razor` block (TR-003).** Its `Color` and
  `Orientation` collided with Fluent UI (84 CS0104 errors in 30 files). Put it at the top of each
  chart page. An app that copied the old block keeps compiling; only new copies change.
- **The sidebar width tokens are declared through `:where(:root)` (TR-004)**, like every other
  library token, so a host's own `--sidebar-width`, `--sidebar-width-mobile` and
  `--sidebar-width-icon` win in any layer and in any order.
- **Every `Button` variant but Outline carries `border-0` (TR-006).** A filled button relied on
  Preflight's `border-width:0`, which a host reboot in a later layer outranked, leaving a 1px
  hairline. A `Class="border"` from the caller still wins.

### Consumer feedback sweep — built and verified on 2026-10-18, after 2.1.8

Answers the open entries in `docs/Sevak-TrBlazeUI-Feedback.md` (TR-045, TR-046),
`docs/TechieBlog-TrBlazeUI-Feedback.md` (TR-075), and
`docs/Lekhak-TrBlazeUI-Feedback.md` (TR-008, TR-009).

#### Added

- **`NumericInput.NullableValue` / `NullableValueChanged` (TR-008)**: an optional number field that
  binds `null` when the box is empty, without changing the existing non-nullable `Value` API.
  The demo at `/components/numeric-input` shows a nullable integer; `tests/verify/req-ui-056.spec.ts`
  checks that clearing the input binds `null`.
- **`CardAction` positioned at the header right edge (TR-009)**: `CardHeader` renders a
  two-column grid and `CardAction` carries the column placement, so the action sits at the end of
  the title row. The demo at `/components/card` shows the layout;
  `tests/verify/req-ui-057.spec.ts` checks the alignment.

#### Fixed

- **Toast description contrast (TR-045)**: removed the `opacity-90` class from the description so
  it paints at full foreground opacity and clears WCAG 2.1 AA against the toast background. The
  demo at `/components/toast` shows a contrast probe;
  `tests/verify/req-ui-053.spec.ts` measures the ratio.
- **`FileUpload` file input is nameable (TR-046)**: new `AriaLabel` and `InputId` parameters are
  forwarded to the rendered `<input type="file">`, fixing the axe `label` violation and letting a
  page wire a `<label for>` to the input. The demo at `/components/file-upload` shows both;
  `tests/verify/req-ui-054.spec.ts` checks the attributes.
- **`Select` returns focus to its trigger after selection (TR-075)**: `SelectContext` exposes an
  `OnFocusTriggerRequested` callback that `SelectTrigger` wires to `FocusAsync`, so picking an
  option inside a `Dialog` leaves focus on the trigger and `Escape` still dismisses the dialog.
  The demo at `/components/dialog` exercises this; `tests/verify/req-ui-055.spec.ts` checks the
  focus return and Escape dismissal.

### Sevak and Chatur TR-019 — built and verified on 2026-10-07 to 2026-10-09, after 2.1.4

Lekhak's re-check found `DataTableColumn.HideBelow` in the 2.1.6 package, so the entries in this
section have shipped; the owner moves them under their release heading.

Answers Sevak's feedback file (`docs/Sevak-TrBlazeUI-Feedback.md`, 34 entries filed against
**1.0.7**). Most of it was already fixed between 1.0.7 and 2.1.4 and the answer there is *upgrade*;
the entries below are the ones that still needed code on 2.1.4.

### Added — Sevak

- **`Chat` family (TR-006)**: `ChatThread` (a `role="log"` list that follows the newest message
  through `ScrollArea StickToEnd`), `ChatMessage` (`Role` User, Assistant or System sets the
  alignment and tint; `Author`, `Trace` for a tool-run block, `Attachments` for citation chips,
  `Footer`, `Avatar`; `Streaming="true"` shows `Typing` and `aria-busy`) and `ChatComposer`
  (`@bind-Value`, `OnSend`, `Rows`/`MaxRows`, `Actions` above the box, `Sending`; Enter sends and
  Shift+Enter adds a line, IME composition respected, through `chat-composer.js`). The body is
  yours: put `Prose` or your own markdown in `ChildContent`. Demo at `/components/chat`.
- **`Table` family (TR-028)**: `Table`, `TableHeader`, `TableBody`, `TableFooter`, `TableRow`
  (`Selected`), `TableHead`, `TableCell`, `TableCaption` in `TrBlazeUI.Components.Table` — a plain
  markup table with the `DataTable` look, inside a `relative w-full overflow-x-auto` container, for
  a fixed list that needs no record type, toolbar or pager. Every part takes `Class` and unmatched
  attributes. Import the namespace in the page, not globally: the headless
  `TrBlazeUI.Primitives.Table` family under `DataTable` shares the names.
- **`ToastVariant.Success`, `Info`, `Warning` and `ToastService.Warning` / `.Info` (TR-023)**: the
  toast family now agrees with `AlertVariant` and `BadgeVariant`, on the same `--alert-*` tokens.
  `ToastService.Success()` keeps the default look it always had (recolouring it would change every
  existing success toast); pass `ToastVariant.Success` to `Show(...)` for the tint.
- **`AlertDialogAction.OnClick` and `AlertDialogCancel.OnClick`, with `PreventClose` (TR-044)**: a
  handler on the confirm or cancel part itself; the dialog closes and the handler runs, or the
  dialog stays open when `PreventClose` is set. Underneath, `DialogClose` in its `AsChild` form now
  honours `PreventClose` and awaits `OnClick` like its rendered-button form, through a new
  `TriggerContext.CloseAsync` that `Button` prefers over `Close` when present.
- **`Textarea.Rows` and `MaxRows` (TR-026)**: a starting height in lines and a cap after which the
  box scrolls; growth uses CSS `field-sizing: content`.
- **`CardTitle.As` and `AlertTitle.As` (TR-008)**: the heading element to render (`h2`, `h4`,
  `div`…), defaults `h3` and `h5` unchanged, so a page keeps a correct heading outline.
- **`NumberInput` is a compile-time error (TR-039)**: an `[Obsolete(error: true)]` shim names
  `NumericInput`, where the wrong guess used to compile and render an invisible element.

### Fixed — Sevak

- **A `Select` inside a `Dialog` can no longer freeze the page (TR-041).** Reproduced on 2.1.4 by
  making the Select's script fail to load: the import ran outside any catch, the exception killed the
  circuit, the error banner showed and the page stopped answering clicks — Sevak's symptom on the
  Windows head. `SelectContent` now catches the import and ready-handler failures and logs a warning
  (the listbox loses keyboard navigation and click-outside, the page loses nothing). Two more
  fallbacks in `FloatingPortal`: when the positioning library fails, the content is placed directly
  under its anchor instead of staying parked at -9999px; when the portal host never reports the
  render (the "Portal … render timeout" message), the content renders inline at its declaration site
  instead of staying hidden. Both injected failures are covered by `tests/verify/req-ui-044.spec.ts`.
- **`NumericInput` is always `role="spinbutton"` (TR-034)**: it emitted `aria-valuemin/max/now` on a
  plain text input unless `ShowButtons` was set — an invalid combination for assistive technology.
- **`NumericInput` and `Slider` write ARIA numbers invariantly (TR-033)**: a comma-decimal culture
  produced `aria-valuenow="0,5"`. `Progress` already did this (2.0.9).
- **The empty toast viewport lets clicks through (TR-043)**: `ToastProvider`'s fixed container now
  carries `pointer-events-none`; each toast keeps `pointer-events-auto`. A dialog footer in the
  bottom-right corner of the window could not be clicked before.
- **`Select` shows its placeholder when the bound value matches no item (TR-024)**: an `int` Select
  bound to `0` with items 1–5 showed `0`; the raw value is now shown only before items register.
- **`HtmlSanitizer` on a stable 9.1.x release (TR-037)**: the deliberate `9.1.949-beta` (the only line
  then carrying the patched AngleSharp) is replaced by the stable release; no transitive advisory.

### Added — Chatur TR-019

- **`DataTableColumn.HideBelow` (TR-019)**: a `DataTableBreakpoint` (`Sm` 640 px, `Md` 768 px,
  `Lg` 1024 px, `Xl` 1280 px) below which the column's header and cells are hidden and above which
  they come back. `Visible="false"` still drops a column at every width; `HideBelow` keeps a
  seven-column table readable on a 390 px phone without scrolling sideways to its actions. The
  shipped `trblazeui.css` gains `sm:`/`md:`/`lg:`/`xl:table-cell`, which it never carried, so a
  column hidden with `hidden` in `CellClass` could not be brought back. Demo on
  `/components/datatable`, test `tests/verify/req-ui-046.spec.ts`.

### Not changed, by decision

- **Charts already took unmatched attributes** through `ChartBase`; the TR-044 census against 1.0.7
  (136 components without the splat) finds none on 2.1.4.

---

## [2.1.4] — 2026-10-07

Closes Chatur's sixth entry (`docs/Chatur-TrBlazeUI-Feedback.md`, TR-018, filed 2026-10-07 against
2.1.3). One new parameter; nothing else changes.

### Added — Chatur TR-018

- **`EditorTabs.CloseContent` (TR-018)**: a `RenderFragment` drawn inside each tab's close button in
  place of the built-in svg cross, so a strip can match a mockup that draws the close mark as a text
  `×`. The button keeps its `aria-label` ("Close Program.cs"), its `data-slot="editor-tab-close"`,
  its classes and its click, so the content needs no label of its own. The same content is drawn
  on every tab. Left unset, the svg is drawn as before. This was blocking for Chatur: the mockup
  comparison on 22 phase-2 rows reported "app carries an icon the mockup does not" on every tab.

---

## [2.1.3] — 2026-10-07

Closes Chatur's fifth batch (`docs/Chatur-TrBlazeUI-Feedback.md`, TR-015 to TR-017, filed
2026-10-06 against 2.1.2). Three new parameters, and one change to how `cn()` merges classes that alters
what two controls paint (below).

### Added — Chatur batch 5

- **`EditorTabs.TabAttributes` (TR-015)**: a function of each tab's `EditorTabItem` returning HTML
  attributes for that tab's `<li>` (`data-slot="editor-tab"`), so each open-file tab can carry its
  own `data-testid`. Attributes on the strip land on its root, so until now a tab could not be
  named. A `class` entry is merged with the tab's classes. This was blocking for Chatur: the
  verifier's screen check needs the mockups' `tab-*` anchors on 22 phase-2 rows.
- **`StepperItem.Icon` (TR-016)**: a `RenderFragment` drawn inside the step's marker in place of the
  glyph or number — a vector tick, spinner or pause. The marker keeps its circle, its status colour
  and its accessible name (`role="img"`, named for the status); an `svg` inside it is sized to 1rem.
  A step without `Icon` is unchanged.
- **`BadgeVariant.Danger` (TR-017)**: the tinted red — `border-alert-danger/30 bg-alert-danger-bg
  text-alert-danger-foreground` — built exactly like `Success`, `Info` and `Warning` and matching
  `AlertVariant.Danger`. `Destructive` stays the solid fill.

### Changed

- **`cn()` groups hyphenated text colours (TR-017).** The text-colour rule matched one-word colours
  only (`text-destructive`), so `text-secondary-foreground`, `text-alert-danger-foreground` and
  `text-destructive/80` were never seen as colours: a caller's `Class="text-destructive"` on a
  `Secondary` badge emitted both colours and the variant's won on stylesheet order. Now the later
  colour replaces the earlier, as tailwind-merge does. `text-sm/6` (a size with a line height) and
  `text-shadow-*` are not colours and are not grouped with them.
- **Two controls paint differently because of it** — in both, the result is what the control's own
  classes always asked for. Found by diffing every element's classes on all 125 demo routes before
  and after the change; nothing else differed.
  - `Toggle` and `ToggleGroupItem`, `Outline` variant, hovered: the label was
    `--muted-foreground` on the `--accent` background; it is now `--accent-foreground`, the pair the
    theme defines for that surface.
  - `NavList`, the selected row: the label inherited its parent's colour on the `--accent`
    background; it is now `--accent-foreground`.

---

## [2.1.2] — 2026-10-03 (and [2.1.1] — 2026-10-02)

> Published to GitHub Packages; this section was left under `[Unreleased]` when they were cut, and
> was moved here on 2026-10-07. Checked against the packages in the local NuGet cache:
> `Switch.Outlined` is in 2.1.2 and not in 2.1.1. The dispose fixes below were made on 2026-10-02,
> the day 2.1.1 was published.

### Added — Chatur batch 4

- **`Switch.Outlined` (TR-014)**: when true, an off switch sits on the muted surface (`bg-muted`)
  with a border in the theme's border colour (`border-border`) and a grey thumb
  (`bg-muted-foreground`); when on it looks like any other switch, with a transparent border. The
  off track changes as well because themes commonly set `--input` equal to `--border`, so a rule on
  the default `bg-input` track would not show. A caller's `Class="border-input"` could not help:
  the switch's own `border-transparent` comes later in the shipped stylesheet and won. The border
  width (`border-2`) is unchanged, so size and thumb travel are the same. A switch that does not
  set `Outlined` renders the same classes as before.

### Fixed

- **No control reports an unhandled error when its page stops answering during dispose.** The
  defect fixed on `ToggleGroup` in 2.1.0 (Chatur TR-013) was one instance of a pattern: a control's
  `DisposeAsync` calls the browser, the page has closed or reloaded, the call is never answered,
  the server cancels it after its one-minute limit, and the `TaskCanceledException` escapes as
  "Unhandled exception rendering component". Every demo page was driven into that state: 17
  controls threw before the fix and none after. Fixed in `AnchorNav`, `CodeBlock`, `CodeEditor`,
  `ContextMenuContent`, `FileUpload`, `MarkdownEditor`, `MaskedInput`, `MenubarContent`,
  `MultiSelect`, `NavList`, `NavigationMenuContent`, `ResponsiveNavProvider`, `RichTextEditor`,
  `ScrollArea`, `SidebarProvider`, `TreeView`, the chart module wrapper, and in the primitives
  `DialogContent`, `DropdownMenuContent`, `PopoverContent`, `SelectContent`, `SheetContent`,
  `PortalHost`, `FocusManager` and `PositioningService`. `ContextMenuContent`, `MenubarContent`,
  `MultiSelect` and `NavigationMenuContent` had no guard at all around their module dispose and
  now also swallow `JSDisconnectedException`.
- **Known and not fixable here:** the framework's own `Virtualize`, which `CommandVirtualizedGroup`
  renders, has the same defect in its own `DisposeAsync`. The library cannot catch an exception
  thrown inside a framework component's dispose.

---

## [2.1.0] — 2026-10-02

> Published from the release tag `v2.1.0` to **GitHub Packages**
> (`https://nuget.pkg.github.com/techierathore/index.json`) and to **nuget.org**. Confirmed against
> the published `TrBlazeUI.Components` 2.1.0 package: it carries `RowAttributes`,
> `ToggleOnVariant` and the rebuilt stylesheet.

Closes Chatur's third batch (`docs/Chatur-TrBlazeUI-Feedback.md`, TR-011 to TR-013, filed
2026-09-30 and 2026-10-01 against 2.0.9).

No behaviour changes: every existing `DataTable` and `ToggleGroup` renders as before.

### Added — Chatur batch 3

- **`DataTable.RowAttributes`, `HeaderRowAttributes` and `SelectAllAttributes` (TR-011)**: HTML
  attributes for each body row (a function of the row's item), for the header row, and for the
  choose-all control that `SelectionMode="Multiple"` draws. Attributes on the grid itself land on
  its root and a column renders no element, so until now a row could not carry a `data-testid`.
  `SelectAllAttributes` lands on whichever control the user operates — the checkbox on a one-page
  grid, the menu button on a paged one. A `class` entry is added to the part's own classes. The
  choose-all control's wrapper also carries a fixed `data-slot="datatable-select-all"`.
- **`ToggleGroup.OnVariant` (TR-012)**: the chosen item's look — `Accent` (the default, and the
  look it always had), `Card` or `Primary` (new enum `ToggleOnVariant`). The chosen colour was
  fixed to `bg-accent`, and an on-state class a caller passed, such as `data-[state=on]:bg-card`,
  was not in the shipped stylesheet. `trblazeui.css` was rebuilt and now carries the four new
  classes (1,014,498 → 1,014,828 bytes).

### Fixed — Chatur batch 3

- **`ToggleGroup` let "A task was canceled" escape from `DisposeAsync` (TR-013)**: when a page
  closed or reloaded between the group's two dispose calls to the browser, the second was never
  answered, the server cancelled it after its one-minute limit, and the `TaskCanceledException`
  was reported as "Unhandled exception rendering component" and then "Unhandled exception in
  circuit". Only `JSDisconnectedException` was caught. Both are now swallowed, in `DisposeAsync`
  and around the first-render import. Reproduced before the fix (44 log entries in one run) and
  measured after it (0).

---

## [2.0.9] — 2026-09-22

> Published from the release tag `v2.0.9` to **GitHub Packages**
> (`https://nuget.pkg.github.com/techierathore/index.json`). **Not on nuget.org**, which is still
> at 2.0.6 — see the note under [2.0.7].
>
> **Three releases went out without a changelog entry.** 2.0.7, 2.0.8 and this one were tagged and
> published while everything below sat under `[Unreleased]`, so between 2026-09-15 and today this
> file said work was unpublished when it had already shipped. The sections below were reconstructed
> on 2026-09-22 by reading each tag's own source tree, which is the only record that could not
> drift: component-folder counts of **79** at `v2.0.7`, **81** at `v2.0.8` and **85** at `v2.0.9`,
> and the presence of each named type at each tag. Dates are the GitHub release timestamps.
>
> The cost of this is not bookkeeping: a consumer on 2.0.7 was told by their own reference that a
> control did not exist, while it had been published two days earlier. **Write the section when the
> tag is cut.**

Closes Chatur's **second** batch of ten findings (`docs/Chatur-TrBlazeUI-Feedback.md`), filed
2026-09-21 against 2.0.7. That batch renumbered from TR-001, so its ids collide with the first
batch's; it is called "Chatur batch 2" throughout.

Five of batch 2's ten entries reported controls that already existed. Four of those five — a tree,
a difference viewer, a small switch for a table cell, and an ordered list with move-up and
move-down buttons — needed no code at all; two had shipped in 2.0.8 and two had been documented all
along. They needed the reference to be findable. See "Documentation" below.

### ⚠ Behaviour changes to review before upgrading

- **`SortableList` now shows each row's position.** `ShowPosition` is a new parameter defaulting
  to `true`, so every existing `SortableList` gains a 1-based number on each row. Pass
  `ShowPosition="false"` to keep the previous look. (Chatur batch 2 TR-009.)
- **`TimelineItem Current="true"` now emits `aria-current="step"`** and a visually hidden
  "(current entry)". It was previously signalled by the marker's fill alone, which is a WCAG 1.4.1
  failure. Nothing visual changes.
- **`Progress` renders `aria-valuenow` culture-invariantly.** It was `aria-valuenow="@Value"`,
  which emitted `33,5` in a comma-decimal culture. Determinate bars are otherwise unchanged.

### Added — Chatur batch 2

- **`CodeEditor` and `EditorTabs` (TR-003)**: an editable code area with `@bind-Value`, a line-number
  gutter, and **Tab inserting an indent instead of moving focus** — with Escape-then-Tab as the way
  out, announced through `aria-describedby`, so it is not a keyboard trap. `TabSize`, `UseSpaces`,
  `ReadOnly`, `DebounceMilliseconds`. Lines do not wrap, because with soft wrap one logical line
  paints as several rows and every gutter number below it is wrong. No syntax highlighter is
  bundled — `Html` takes your own, on `CodeBlock`'s precedent. `EditorTabs` is a strip of open
  files, each with its own close button and an unsaved mark carried by a dot's *presence* and by
  `", unsaved changes"` in the accessible name. It is deliberately not a `role="tablist"`: a
  tablist's roving `tabindex` would put the close buttons out of keyboard reach.
- **`StepperItem.Status`, `StepperItem.Trailing` and `TimelineItem.Status` (TR-004)**: a new
  `StepStatus` enum — `Pending`, `Running`, `Waiting`, `Done`, `Retried`, `Failed` — so a step can
  say what happened to it rather than only where it sits. A chain that paused in the middle, or a
  step that succeeded on a second try, can now be drawn. Each status has its own glyph *and* its
  own accessible name, so it is never colour alone. With `Status` left null, behaviour is
  unchanged. `Stepper.Orientation="Vertical"` already existed.
- **`Typing` and `Progress.Indeterminate` (TR-006)**: three moving dots sized in `em` to match the
  text they sit in, for an answer that is still arriving — `Spinner` reads as "the screen is busy",
  this reads as "the answer is still coming". `Progress.Indeterminate` animates without claiming a
  percentage and **omits `aria-valuenow`**, which is what tells assistive technology the value is
  unknown. Both honour `prefers-reduced-motion` — **the first place in the library that does**; the
  Dialog and Sheet demo pages had claimed it in prose while the CSS never implemented it.
- **`LogView` (TR-007)**: a panel for the output of a running command. Lines marked `Ordinary`,
  `Success`, `Warning` or `Failure` (the enum is `LogLineKind`, not `LogLevel`, which would collide
  with `Microsoft.Extensions.Logging.LogLevel`), a height it keeps, and the newest line followed
  through `ScrollArea.StickToEnd` until the reader scrolls up. `MaxLines` caps the panel and says
  how many lines it dropped. Appending a line does not re-render the list: lines are cut into
  blocks of 128 and a full block never renders again — about 600 render-tree frames per appended
  line at 10,000 lines, against about 40,000 for a single `@foreach`. There is deliberately no
  `role="log"`, whose implicit `aria-live` would announce every line of a build; one summary is
  announced per burst instead.
- **`NavList<TItem>` (TR-010)**: a list of multi-line rows that drives a detail pane — the shape
  Chatur called "the commonest in the whole product". `@bind-SelectedId` (preferred, because a
  re-fetched list holds new instances and an object-valued selection silently stops matching) or
  `@bind-Selected`, arrow-key movement, one tab stop, and disabled rows the arrows skip. A
  `role="listbox"` of options by default, since choosing a row changes what the same screen shows;
  `Mode="Navigation"` gives a real `<nav>` of links with `aria-current="page"`. There is no
  `ListDetail` and there will not be one — the two-pane split is the page's own layout, composed
  from `Grid` or `ResizablePanelGroup`, as `/components/nav-list` shows.
- **`DataTable.SelectedCount` (TR-008)**: a read-only count of the chosen rows across every page,
  for labelling your own button.

### Fixed — Chatur batch 2

- **The multi-page choose-all control in `DataTable` announced nothing about its state (TR-008).**
  When a grid holds more rows than one page, that cell is a menu, and its only accessible name was
  the fixed "Select rows - click to see options"; the checkbox inside it is decorative and hidden
  from assistive technology by design (REQ-NFR-001). A sighted user could see none/some/all and a
  screen-reader user could not. The trigger's name now carries the state and the counts, and a
  polite live region announces changes. Measured on `/components/datatable`: the name reads "No
  rows selected, 500 in all - choose rows", then "1 of 500 rows selected - choose rows" after one
  row is chosen. The rest of TR-008 did not reproduce — the choosing column, the per-row box and
  `@bind-SelectedItems` all worked already.
- **`SortableList` offered no way to take a row out (TR-009).** New `AllowRemove` and `OnRemove`;
  removal writes the shortened list back through `@bind-Items` and is announced through the
  existing live region. The rest of TR-009 did not reproduce — the move-up and move-down buttons
  the entry asked for already existed and worked.

### Documentation — Chatur batch 2

The deployed copy of the AI reference at `.trblazeui/TrBlazeUI-AI-Reference.md` comes from the
installed package and changes only on upgrade, so Chatur were reading 2.0.7 while `TreeView`,
`DiffView`, `ScrollArea.StickToEnd` and `ToggleGroup` sat unreleased. That explains TR-001 and
TR-002. It does **not** explain TR-005, TR-008 and TR-009, whose answers were all in the copy they
had — `SelectionMode` in the same parameter table as `SelectedItems`, `Size="SwitchSize.Small"`,
and SortableList described verbatim as "driven by real buttons rather than drag-and-drop". Those
three were findable and not found, so the reference now:

- opens with a **"Which control do I use for…"** index mapping a problem on a screen to the control
  that already solves it;
- names the problem in the heading — "DataTable — rows, sorting, paging, **and letting the user
  choose rows**", "SortableList — **let the user set the order (move up / move down buttons)**",
  "Switch — **including a small switch inside a table cell**", "TreeView — **a tree of files and
  folders**", "DiffView — **compare two texts side by side**";
- replaces bullet lists with real parameter tables for `TreeView`, `TreeItem`, `DiffView`,
  `ScrollArea`, `ToggleGroup`, `SortableList` and the new components;
- states plainly that the copy in a consumer's repository is their installed version's reference,
  not the latest, and says where to check the current one.

The §1 `_Imports.razor` block was verified complete against the source tree (81 of 81 namespaces;
the prose had said 79) and now carries the four new namespaces, at 85. A consumer still on 2.0.7
must drop those four lines: a `@using` for a namespace the installed package lacks is CS0246, a
hard error, not the silent RZ10012 a missing one gives.

---

## [2.0.8] — 2026-09-20

> Published from the release tag `v2.0.8` to **GitHub Packages**. Not on nuget.org.
> 81 component folders at this tag, up from 79 at 2.0.7: `TreeView` and `DiffView` are the two.
>
> **This is the release Chatur needed and did not have.** They filed their second batch on
> 2026-09-21 against 2.0.7, reporting that no tree control and no difference viewer existed — both
> had been published here the day before. The action on those two findings was always *upgrade*,
> never *wait*.

Closes Chatur's **first** batch, TR-001 to TR-004 (`docs/Chatur-TrBlazeUI-Feedback.md`), filed
against 2.0.7.

### ⚠ Behaviour changes to review before upgrading

- **Side borders and border styles now survive `Class` merging.** `cn()` used to read `border-l`,
  `border-b`, `border-s` (and the other sides) and `border-dashed`/`border-solid`/… as border
  *colours*, so a later colour class deleted them. `Timeline`'s vertical line (`border-s`) and
  `FieldSeparator`'s rule (`border-t`) are drawn again, and a consumer `Class="border-b border-input"`
  now gets its bottom border. Measured: Timeline rail 0px before, 1px after.
- **A height given to `ScrollArea` through `Class` now bounds the scrolling viewport.**
  `<ScrollArea Class="h-[300px]">` used to let the inner viewport grow with its content, so nothing
  scrolled. A `ScrollArea` sized through `Height` / `MaxHeight`, or not sized at all, is unchanged.

### Added — Chatur TR-001…TR-004

- **`ScrollArea.StickToEnd` (TR-001)** keeps a growing log or chat at its newest line, stops
  following when the reader scrolls up, and resumes when they scroll back to the end.
  `AtEndChanged` reports both; `ScrollToEndAsync()` jumps back. Content changes are watched in the
  browser, so text a child component updates on its own is followed too.
- **`TreeView` and `TreeItem` (TR-002)**: expand and collapse, one selected row
  (`@bind-SelectedValue`), the WAI-ARIA tree keyboard (arrows, Home/End, Enter/Space, type-ahead),
  an `Icon` and a `Trailing` slot per row, indentation per level, and children loaded on demand
  (`HasChildren` + `OnExpand` + `Loading`).
- **`DiffView` and `TextDiff` (TR-003)**: before and after texts side by side or inline, line
  numbers, added/removed lines tinted from `--success`/`--destructive` and marked `+`/`-`,
  unchanged stretches folded, and a `HunkActions` slot on each part. The comparison is Myers'
  algorithm in .NET: no script library. Checked against a reference comparison on 20,000 random
  cases with 0 differences; a 20,000-line file compares in about 6 ms.
- **`ToggleGroup.Joined`, `ToggleGroup.AllowDeselect` and `ToggleGroup.AriaLabel` (TR-004)**: one
  joined control for a view switch that keeps exactly one choice. A single-choice group is now a
  `radiogroup` of `radio` items with one Tab stop and arrow-key movement; a multiple-choice group
  keeps `aria-pressed`. The AI reference now documents `ToggleGroup`, which it never listed.

---

## [2.0.7] — 2026-09-15

> Published from the release tag `v2.0.7` to **GitHub Packages**. 79 component folders.
>
> **Not on nuget.org, and neither is anything after it.** nuget.org carries 2.0.0, 2.0.3 and 2.0.6
> only, so a consumer on that feed cannot reach 2.0.7, 2.0.8 or 2.0.9 at all. REQ-FN-004's test
> checks the latest release tag against nuget.org and fails for exactly this reason. Either publish
> the three to nuget.org or say in `README.md` that GitHub Packages is the supported feed — right
> now the repository implies one and ships to the other.

Closes TfLens TR-039 and TR-040 (`docs/TfLens-TrBlazeUI-Feedback.md`), both filed against 2.0.6.

### Fixed

- **Leaving a page that holds a chart no longer logs an unobserved `JSDisconnectedException` (TR-039).**
  Blazor-ApexCharts releases its JavaScript module from `Dispose` without awaiting it (6.1.0 and
  still 7.0.0), so every chart on a Blazor Server page faulted one orphaned task when the circuit
  ended. All six chart types now render an internal `ApexChart` subclass whose teardown ignores a
  closed connection on that release. Nothing changes while a chart is alive, and WebAssembly is
  untouched. Measured: 5 charts left → 5 unobserved exceptions before, 0 after.

### Added

- **`InputGroupInput.DebounceMilliseconds` (TR-040)**, with the behaviour `Input` already has: 0 (the
  default) raises `ValueChanged` per keystroke; any other value raises it once typing pauses. The box
  itself still shows every keystroke immediately.

## [2.0.6] — 2026-09-13

> Published to nuget.org on 2026-09-13 from the release tag `v2.0.6`. All five packages are listed
> at 2.0.6 and each was packed from the commit that tag points at. Everything in this section,
> including the TfLens TR-036…TR-038 fixes, was confirmed present in the published packages.

Consumer-feedback release closing the TfLens findings in `docs/TfLens-TrBlazeUI-Feedback.md`.
Verified 2026-08-31: Release build 0 warnings / 0 errors; **44/44** headless-Chromium checks
(`tests/verify/ui-tflens.spec.js`), with every regression suite still green —
`ui-ui016` 23/23, `ui-ui014` 8/8, `ui-ui004` PASS, `ui-techieblog` 76/76, `ui-demo-2-1-0` 15/15
(**166/166** executed checks), 0 console errors and 0 horizontal overflow across 8 routes at
1280 and 390.

> **Five of TfLens's 24 findings were already fixed in 2.1.0** (TR-002, TR-003, TR-013, TR-020,
> TR-023) — they were reported against **2.0.0**. Nothing was changed for those; the action there
> is to upgrade.

### ⚠ Behaviour changes to review before upgrading

- **`Badge` renders a `<span>`, not a `<div>` (TR-034).** It is still `inline-flex`, so nothing
  about the appearance changes — but a `div` could not sit inside a `<p>` without the parser
  reshaping the markup, and a design that draws its pills as `<span class="badge">` could never be
  matched element for element. **A CSS selector, a Playwright locator or a stylesheet that keys on
  `div` will stop matching.** Pass `As="div"` to keep the old tag.
- **A long `Badge` label no longer wraps by default (TR-029).** It is held on one line and
  overflows, which is visible; it used to wrap while the pill kept its `rounded-full` geometry, so
  at a phone width a three-line label sat inside 33,554,432px end caps that cut into its first and
  last lines and read as two overlapping shapes. **A badge you relied on wrapping will now
  overflow its container** — set `Wrap="true"` (the pill grows, left-aligned, corner radius) or
  `Truncate="true"` (clipped with an ellipsis) to say which you meant.
- **`ClassNames.cn` no longer deletes classes containing `url(` (TR-032).** The injection guard
  rejected the whole class, which silently dropped the library's own chevron on `NativeSelect` —
  `appearance-none` with no arrow at all — and any arbitrary value a consumer passed with a
  `url()` in it. Arbitrary values (the text inside `[…]`) are now validated against their own
  charset, and only payload forms that could execute (`url(javascript`, `url(data:text/html`,
  `expression(`, `javascript:`, `@import`) are rejected. **A class you were passing that used to
  vanish will now take effect**, so a `NativeSelect` (or anything given a `bg-[url(…)]`) paints
  what it was always asking for.
- **`text-left` / `text-center` / `text-right` / `text-justify` / `text-start` / `text-end` are a
  `text-align` conflict group in `TailwindMerge`, not a colour one.** They previously fell through
  to the bare `text-([a-z]+)` colour pattern, so `text-right` and `text-muted-foreground`
  conflicted: setting a colour silently un-aligned an element and setting an alignment silently
  uncoloured it. **Both now survive together**, which changes the rendering of any element that
  passed one of each.
- **`text-ellipsis` / `text-clip` and `text-wrap` / `text-nowrap` / `text-balance` / `text-pretty`
  are now their own conflict groups too (TR-038).** They had the same fall-through as the alignment
  classes, so `Badge Variant="Outline" Truncate="true"` lost `text-foreground` and inherited its
  parent's colour. **An element that passed one of these beside a text colour now keeps both.**
- **A shorthand chart (`Items` + `XValue` + `YValue`) now draws the data labels it asks for
  (TR-037).** `ShowDataLabels="true"`, `Options.DataLabels.Enabled` and `OptionsConfigurator` were
  all silently ignored in that form. **A chart that passed any of them will now show values on its
  bars, slices or points**; drop the setting if you did not mean it.
- **The phone sidebar is 18rem wide, not 16rem (TR-035).** `SidebarProvider`'s slid-out menu was
  sized with `--sidebar-width`; it now reads `--sidebar-width-mobile`, the token the stylesheet has
  always declared at 18rem and nothing ever read. Any app that compensated by redefining
  `--sidebar-width` inside a mobile media query should drop that rule, or it will now compound.
- **`DataTable ShowPagination="false"` now renders every row.** It previously still applied
  `InitialPageSize` (default **5**) to the data while hiding the pager, so a grid with pagination
  turned off was silently truncated with no pager, no count and no warning — the page looked
  complete. `ShowPagination` is now a data switch, not only a chrome switch. **A page that looked
  correct at 5 rows will now paint the whole collection**, so check any grid you turned pagination
  off over. This library's own demo was relying on the bug (500 records bound with
  `ShowPagination="false"`) and has been rebound.
- **`AlertDialog` now closes on Escape by default.** It previously had no Escape handling at all
  and no parameter to opt in — `AlertDialogContent` passed a hard-coded `CloseOnEscape="false"`
  to the Dialog primitive. Opt out with `CloseOnEscape="false"` on `AlertDialogContent`.
- **`AlertDialog` no longer closes on overlay click by default.** It previously did, which
  contradicted its own documentation and the shadcn/ui AlertDialog it mirrors. Opt back in with
  `Modal="false"` on `AlertDialogContent`.
- **`Dialog.Modal` is now live.** It was declared and read by nothing while the AI reference
  documented it as "Dismiss on outside click/Escape". It is now a master switch that can only
  *remove* dismissal: `Modal="false"` disables both overlay-click and Escape. Nothing in this repo
  passed `false`, but a consumer who set it expecting Radix's "blocking" semantics will now get
  "not dismissible".
- **A closed `CollapsibleContent` no longer contributes a layout box.** It now carries `hidden`
  plus an inline `display:none` while collapsed. Previously the children stayed in normal flow
  inside a zero-height `overflow:hidden` wrapper, so they still reported their full height and
  overlapped whatever followed — invisible in a screenshot, real to hit-testing, geometry gates
  and the accessibility tree. Any layout that had absorbed that phantom box will shift.
- **`DialogContent` is a flex column, not a grid**, and `DialogHeader`/`DialogFooter` now carry
  `shrink-0`. A consumer relying on grid-specific placement inside the panel is affected.
- **The `Tabs` family now merges `Class` through `ClassNames.cn`** instead of appending it to a
  raw string. A caller's conflicting utility now genuinely wins by conflict-deletion rather than
  losing to stylesheet source order. Any `Class` you passed to `Tabs`/`TabsList`/`TabsTrigger`/
  `TabsContent` that was previously inert **will now take effect**.

### Fixed — accessibility (REQ-NFR-001)

The accessibility row had carried "Not independently audited — 90%" and **no acceptance line**
since the project began, so nothing had ever been able to fail it. It was graded against a scanner
for the first time on 2026-09-12 (axe-core, WCAG 2.1 A/AA, over `/components/select`,
`/components/datatable`, `/components/dialog`, `/components/collapsible` at 1280) and reported
**7 violation types across 37 nodes, every one `serious`**. All are fixed; the re-scan reports
**0 violations, 0 nodes**, with the four controls smoke-tested to confirm they still work.

- **`Kbd` used a colour pairing with no headroom.** The shortcut hint painted
  `text-muted-foreground` on `bg-muted` at 12px. The library's own tokens give **4.60:1** against a
  4.5:1 floor — one hundredth of a step from failing — and this project's own demo theme lightens
  `--muted-foreground` by 0.014, which drops it to **4.34:1** and fails. `Kbd` now uses
  `text-foreground`: **18.15:1** light, **14.48:1** dark, so no consumer theme can break it. The
  demo theme's `--muted-foreground` also moves from `oklch(0.5560)` to `oklch(0.5200)` (**5.05:1**
  on `--muted`), because muted-on-muted needs real headroom wherever it is used, not just here.
- **The pagination bar was not a valid list — 30 of the 37 nodes.** `PaginationContent` renders the
  `<ul>` and `PaginationItem` the `<li>`, but `DataTable` was wrapping the page-size selector, the
  page display and two plain `<div>` spacers *inside* that `<ul>`. The result was **6 lists holding
  non-list children and 24 list items outside any list**, so a screen reader announced a list whose
  item count was wrong. The grouping is now done by plain `<div>`s and the `<ul>` holds only the
  four page buttons. No API changed — the library was misusing its own components.
- **Three controls were nested inside other controls.** The toolbar's *Filter* and *Columns*
  popovers rendered a `<Button>` inside `PopoverTrigger`'s own `<button>`; both now pass
  `AsChild="true"`, so the `Button` *is* the trigger. The DataTable's select-all header rendered a
  real `role="checkbox"` inside the dropdown trigger's `<button>`, where it was decoration — the
  trigger owns the click. The accessible name moved to the trigger and the checkbox is now
  decorative.

### Added

- **`Checkbox.Decorative`** (styled and primitive, default `false`). Renders a plain `<span>` — no
  role, nothing focusable, `aria-hidden` — keeping the box, the tick and the `data-state` hook but
  no behaviour. For a checkbox drawn inside something that already owns the click and the name.
  `tabindex="-1"` is **not** a substitute: a negative tabindex still leaves an element focusable, so
  the nesting rule still fails on it — which is how this was first mis-fixed and caught.

### Fixed — TfLens TR-036…TR-038 (filed 2026-09-12 against 2.1.0-ci.10)

Verified 2026-09-13: build 0 warnings / 0 errors; **70/70** headless-Chromium checks
(`tests/verify/ui-tflens-3.spec.js` on `/verify-tflens-3`) at 1280 and 390, the TR-028…TR-035
suite `ui-tflens-2` still **37/37**, and REQ-UI-001 and REQ-UI-020 re-verified through their
acceptance tests.

- **Leaving a page that holds a `Select` logged an unhandled circuit exception (TR-036).**
  `SelectContent.DisposeAsync` released two JavaScript module references with nothing around them,
  so when the circuit had already gone, which is the ordinary way a Blazor Server page ends,
  both threw `JSDisconnectedException`. It is now caught, as `DialogContent` already did. The same
  unguarded release was also in `DropdownMenuContent`, `PopoverContent`, `SheetContent`,
  `FocusManager` and `PositioningService`, and is fixed there as well.
- **The chart shorthand could not draw data labels (TR-037).** ApexCharts takes the label switch
  from its series, and the built-in series behind `Items`/`XValue`/`YValue` was never given one, so
  it switched labels off after the wrapper had set them. The built-in series in all six chart
  types now receives the final decision, resolved after `Options` and `OptionsConfigurator` have run.
  The `OptionsConfigurator` example in the XML docs, which shows exactly this form, now works as written.
- **`Truncate` removed the `Outline` badge's text colour (TR-038).** See the behaviour change above.

### Fixed — TfLens TR-028…TR-035 (filed after the 2026-08-31 reply)

Verified 2026-09-12: Release build 0 warnings / 0 errors; **37/37** headless-Chromium checks
(`tests/verify/ui-tflens-2.spec.js` on `/verify-tflens-2`), with every runnable regression suite
still green — `ui-tflens` 44/44, `ui-techieblog` 76/76, `ui-ui016` 23/23, `ui-demo-2-1-0` 15/15,
`ui-ui014` 8/8, `ui-ui004` PASS desktop+mobile; 0 console/page errors and 0 horizontal overflow at
1280 and 390.

- **A chart could not be made to match a design (TR-028)** — `BarChart` and its five siblings
  exposed `ShowLegend`/`ShowTooltip`/`ShowDataLabels`/`Height`/`Width`/`BarWidth` and nothing else,
  so ApexCharts' defaults were the only chart available: a linear y axis printing raw unseparated
  counts, gridlines a design has none of, and no value labels. Changing three options meant giving
  up the wrapper for a raw `ApexChart`. New **`Options`** takes a real `ApexChartOptions<TItem>`
  merged **over** the wrapper's defaults — every member you set wins, every member you leave null
  the wrapper still fills — and new **`OptionsConfigurator`** runs last for values that have to be
  computed, such as a data-label formatter. Each chart type's own defaults became `??=`, which is
  what makes the merge real rather than decorative. Measured: `Grid`+`Yaxis` through `Options`
  takes the same chart from 5 gridlines / 2 grid borders / 5 y-axis labels to **0 / 0 / 0** while
  still drawing its 3 bars, and a chart passing no `Options` keeps every default unchanged.
- **`ChartContainer` drew a card inside a card (TR-028, second half)** — it paints
  `rounded-lg border bg-card shadow-sm p-6`, and a chart almost always sits in a `Card` already.
  New **`Bare`** drops that chrome and keeps the flex column the chart sizes against. Measured:
  border 1px→0, shadow→none, padding 24px→0, with the default container untouched.
- **A long `Badge` label collapsed into an unreadable shape (TR-029)** — see the behaviour-change
  note above. New **`Wrap`** and **`Truncate`**. Measured in a 180px box: `Wrap="true"` gives 3
  lines at 54px with an **8px** radius (was 33,554,432px) and start-aligned text;
  `Truncate="true"` gives one clipped line; the default holds one line with `white-space: nowrap`.
- **`Badge` was always a `<div>` (TR-034)** — new **`As`**, defaulting to `"span"`. Measured: the
  pill stays inside its `<p>` instead of being parsed out of it, `display` is still `inline-flex`,
  and `As="div"` still renders the old tag.
- **A column header would not align over its figures (TR-031)** — `HeaderClass="text-right"` set
  `text-align` on the `<th>`, but the label sits inside its own `flex` box where that moves
  nothing, so the cells aligned and the header did not. New **`Align`** (`Start`/`Center`/`End`)
  reaches the header cell, the label's flex box and the body cells together. Markup written before
  `Align` still works: a `text-right`/`text-center` in `HeaderClass` is read as the same intent.
  Measured: the label box goes `normal` → `flex-end`, and alignment now survives a `CellClass`
  colour on the same column (see the `text-align` grouping note above).
- **`NativeSelect` painted no arrow at all (TR-032)** — the root cause was not in `NativeSelect`.
  Its chevron is a `bg-[url('data:image/svg+xml;…')]` background image, and
  `TailwindMerge.IsValidClassName` rejected any class containing `url(`, so `cn()` silently deleted
  the library's own class and left `appearance-none` with nothing to replace the native arrow.
  Measured: the class is on the rendered element and computed `background-image` is the data URI
  (was `none`). See the behaviour-change note — this fixes every consumer class it was eating too.
- **A grid's filter could only live in the grid's own toolbar (TR-033)** — `ShowToolbar` was
  all-or-nothing: `true` drew the search box *and* a `Columns` dropdown inside its own box,
  `false` drew neither and exposed no filter state, so a design that puts the filter in the card
  header needed a second hand-written filter the grid's `Filterable` columns would not feed. New
  two-way **`SearchText`** is the same state the built-in box drives, and new
  **`ShowColumnChooser`** separates the dropdown from the search box. Measured: typing in a
  card-header input narrows the grid 3 rows → 1 with no toolbar rendered, the built-in box writes
  back to the bound field, and `ShowColumnChooser="false"` leaves 1 search box and 0 Columns
  buttons.
- **The phone menu ignored the mobile width the library defines (TR-035)** — see the
  behaviour-change note. `SidebarProvider` also gains **`Width`**, **`MobileWidth`** and
  **`IconWidth`** so a shell can set all three without redefining tokens globally; `MobileWidth`
  travels on `SidebarContext` because the phone menu is a portalled Sheet under `<body>` that
  cannot inherit a custom property from the provider's element. Measured at 390px: the slid-out
  menu is **288px** (was 256px), and one element now reads `--sidebar-width-mobile` where none did.

**Not a library change — TR-030.** The entry reports that `CollapsibleTrigger` takes no `Class`
parameter. It does, and has since 2.1.0; TfLens filed against 2.0.0. Measured live: `Class` lands
on the real `<button>`, a `w-full text-left` trigger fills its 502px row and a spacer pushes the
badge flush to the right edge. The default is deliberately left shrink-to-fit — widening every
existing trigger would be a silent breaking change — and the row recipe is now in the reference.

### Fixed

- **`DataTable` row truncation (TR-009)** — `ProcessDataAsync` gates the page window on
  `ShowPagination`; `ShouldRender()` also tracks the new parameters so a runtime toggle is not
  suppressed.
- **Lucide alias names (TR-008)** — `check-circle`, `check-circle-2`, `alert-circle`,
  `alert-triangle`, `x-circle`, `help-circle` and `circle-help` rendered **nothing**: a
  `data-trblazeui-missing-icon` placeholder that occupied the box and drew nothing, with no build
  or runtime error. The names were never missing from the package — `lucide.json` ships an
  `aliases` map of 212 entries alongside its 1,665 `icons`, and `GenerateIconData.ps1` only ever
  read `icons`, so the generated C# had no map to fall back to. The generator now emits an
  `Aliases` dictionary and `GetIcon`/`IconExists` resolve through it. `GetAvailableIcons()` and
  `IconCount` stay canonical-only by design; `GetAliases()` and `AliasCount` expose the alias side.
  A missing name now also suggests the closest match in its warning. (`lucide.json` was already
  being packed to `content/lucide.json` by the SDK's default Content glob — an earlier claim that
  it had stopped being packed was incorrect and no packaging change was needed.)
- **Escape lost after a dialog re-renders (TR-014)** — Escape was an *element* handler on the
  panel, so it stopped working as soon as a re-render replaced the focused child and focus fell
  back to `<body>`. A document-level listener (`click-outside.js onEscapeKey`, which had shipped
  with zero call sites) is now wired, with a stack so nested dialogs close inner-first and a guard
  that defers to an open floating layer.
- **`DialogContent` scrolled its header and footer away (TR-019)** — new `DialogBody` is the
  scrolling region; header and footer are pinned. New `DialogContent.MaxHeight`. Omitting
  `DialogBody` keeps the previous behaviour.
- **`Badge` had no status semantics (TR-016)** — `Success`, `Info` and `Warning` added, measured
  at 13.00:1 / 13.53:1 / 11.50:1 contrast.
- **`Breadcrumb` always wrapped (TR-027)** — `flex-wrap`/`flex-nowrap`/`flex-wrap-reverse` were in
  no `TailwindMerge` conflict group, so `flex-nowrap` could not be applied through any public
  parameter; they are now, `Breadcrumb.Wrap` is exposed, and the two-axis `gap` is split so a
  wrapped row no longer pays its column spacing again vertically.
- **Charts rendered a silent empty box (TR-011a)** — `ChartBase.Items` was a parameter nothing
  read, so passing data without nested `ApexPointSeries` children produced a legal, empty chart.
  `Items` is now wired, with `XValue`/`YValue`/`SeriesName`; a chart with no series renders a
  visible placeholder. The duplicated `@attributes` splat on all six chart types is removed.
- **Missing font tokens and safelist holes (TR-001, TR-021 residual)** — `--font-sans`,
  `--font-serif` and `--font-mono` were referenced by the base reset and never defined. The
  `p-*`/`m-*`/`gap-x`/`gap-y`/`size-*`/`space-*` safelist enumerations, which stopped short of the
  scale `w-*`/`h-*` already covered, are brought level. Bundle 956 KB → ~1,013 KB.

### Added

- `DataTable.ShowHeader`, `DataTable.Density` + `DataTableDensity` enum (TR-012, TR-025).
- `DialogBody`; `DialogContent.MaxHeight`.
- `AlertDialogContent.CloseOnEscape` / `.Modal` / `.OnEscapeKeyDown`.
- `CollapsibleContent.Unmount`.
- `BadgeVariant.Success` / `.Info` / `.Warning`.
- `Breadcrumb.Wrap`; `BreadcrumbList.Class`.
- `ChartBase.XValue` / `.YValue` / `.SeriesName` / `.EmptyText`.
- `LucideIconData.GetAliases()` / `.AliasCount` / `.ResolveName()`.
- `ChartBase.Options` / `.OptionsConfigurator`; `ChartContainer.Bare` (TR-028).
- `Badge.As` / `.Wrap` / `.Truncate` (TR-029, TR-034).
- `DataTableColumn.Align` + `DataTableColumnAlign` enum (TR-031).
- `DataTable.SearchText` (two-way) / `.ShowColumnChooser` (TR-033).
- `SidebarProvider.Width` / `.MobileWidth` / `.IconWidth`; `SidebarContext.MobileWidth` (TR-035).

### Documentation

- The AI reference's §1 `_Imports.razor` block was missing **30** real component namespaces,
  including `TrBlazeUI.Components.Empty` while the same file documented `<Empty>`. Following the
  reference verbatim produced an RZ10012 *warning* and a literal `<empty>` element — the page
  compiled, rendered unstyled text and never failed. All 30 added; the block is now the full 79.
- New parameter tables for `DataTableColumn`, `DialogContent` and `AlertDialogContent`, none of
  which had one. `CellClass`/`HeaderClass` had zero mentions in the entire reference.
- The `Alert`/`Button` icon guidance told readers a named `Icon` slot was a compile error. It is
  not, and `AlertIcon`/`ButtonIcon` were undocumented. All three working routes are now described.
- New rule documenting `Class` (merged via `cn`, conflict-aware) versus a raw lowercase `class`
  (splatted after, overwriting the component's own classes). Nine occurrences of the latter in the
  reference's own examples — including the KPI-card recipe, which silently lost its padding — were
  corrected.
- Parameter rows and worked examples for everything added for TR-028…TR-035: `Badge`'s `As`/`Wrap`/
  `Truncate` with the "a badge is an inline element" rule, `DataTableColumn.Align` with the reason
  `HeaderClass="text-right"` appears to do nothing, `DataTable.SearchText`/`ShowColumnChooser` with
  the card-header filter recipe, a *Steering a chart with `Options`* section, a first
  `ChartContainer` parameter table (it had none) covering `Bare`, `SidebarProvider`'s three width
  parameters with the three-tokens note, the `CollapsibleTrigger Class="w-full"` row recipe
  (TR-030), and a line stating that `NativeSelect` draws its own chevron.

---

## [2.1.0 working label, 2026-08] — never published under this number; shipped in 2.0.3 (2026-08-25)

> Not the 2.1.0 released on 2026-10-02, which is at the top of this file. This section kept the
> number its work carried in the repository at the time.

Consumer-feedback release closing the TechieBlog findings recorded in
`docs/TechieBlog-TrBlazeUI-Feedback.md` (TR-001 … TR-065).
Verified 2026-08-11: Release build 0 warnings / 0 errors; 65/65 headless-Chromium checks
(`tests/verify/ui-techieblog.spec.js` on `/verify-techieblog`), 103/103 demo routes clean,
regression specs 8/8 (`ui-ui014`) and 23/23 (`ui-ui016`) still green.

### ⚠ Behaviour changes to review before upgrading

- **Design tokens retuned for contrast.** The shipped defaults were validated as a full matrix —
  every foreground token against every surface token (`--muted`, `--secondary`, `--accent`,
  `--card`, `--popover`), not just `--background` — and 18 failing pairings were fixed.
  The visible ones: light `--input` and `--ring` move from `oklch(0.922)` / `oklch(0.708)` to
  `oklch(0.66)` (form-control borders were at **1.26:1**, below the 3:1 WCAG 1.4.11 floor, and are
  now **3.11:1**); dark `--input` moves to `oklch(0.55)`; dark `--accent` darkens to `oklch(0.30)`;
  dark `--destructive-foreground` becomes near-black so text on a destructive surface clears 4.5:1.
  Applications that already override these tokens are unaffected — the library still declares them
  through zero-specificity `:where()` selectors. Re-check any palette with `tools/token-contrast.py`.
- **`Rating` markup changed.** Each option is now a `<button role="radio">` instead of a
  `<span role="radio">`, and a `ReadOnly` rating renders `role="img"` with no radio semantics.
  CSS or tests that selected `span[role=radio]` need updating.
- **`TabsContent` always renders its panel element**, hidden when inactive (child content is still
  only rendered for the active tab). This is what makes each trigger's `aria-controls` resolve.
- **`trblazeui.css` is now ~906 KB minified (~97 KB gzipped)**, up from ~88 KB, because it ships the
  full Tailwind utility scale rather than only the utilities the library itself uses.

### Fixed — attribute splatting (TR-021, TR-030, TR-040, TR-046, TR-047, TR-048, TR-051)

- **`[Parameter(CaptureUnmatchedValues = true)]` added across the whole catalog.** Passing
  `data-testid` (or any `data-*`/`aria-*`/event handler) to `Label`, `Typography*`, `Breadcrumb*`,
  `Tabs*`, `Select*`, `Alert*`, `AlertDialog*`, `Carousel*`, `DropdownMenuContent/Item`,
  `RadioGroup*`, `DataTableColumn`, `DataTableToolbar`, `ButtonIcon` and ~120 other types used to
  throw `InvalidOperationException` at render time — which, inside the standard `ErrorBoundary`,
  took the whole page down while still returning HTTP 200. Reflection over the built assemblies now
  reports **344/344** public components in `TrBlazeUI.Components` and **59/59** in
  `TrBlazeUI.Primitives` declaring it (`tools/splat-audit`).
- Components that own no element — the context roots and the config-only `DataTableColumn` —
  accept the attributes without throwing and do not render them; this is now stated in the
  AI reference rather than left to be discovered. `BreadcrumbList` forwards its attributes onto the
  `<ol>` that `Breadcrumb` renders.

### Fixed — accessibility

- **`Rating` is keyboard operable (TR-031, TR-045, TR-052).** Options are real buttons with a roving
  `tabindex` and a literal `aria-checked="true"/"false"` (it was an empty, invalid token before, so
  no selection was exposed at all). `ReadOnly` now renders `role="img"` + `aria-label` with the
  stars `aria-hidden` and no tab stop; a new `Focusable` parameter takes a decorative rating out of
  the tab order. Each icon's `<linearGradient>` id includes the star index, so a five-star control
  no longer emits four duplicate DOM ids.
- **`Tabs` ARIA corrected (TR-054, TR-063, TR-064).** `aria-selected` is serialised as
  `"true"`/`"false"`; `aria-controls` is emitted only when a `TabsContent` panel for that value
  exists, and the panel element now stays in the DOM (hidden) so the reference resolves; the
  `MarkdownEditor` Write/Preview pair is rendered through `TabsList`, so it emits `role="tablist"`
  and inherits arrow-key navigation instead of being two orphan `role="tab"` buttons.
- **`NavigationMenu` links are Tab reachable (TR-044).** Top-level links no longer render
  `role="menuitem"` with `tabindex="-1"`; the menu-item semantics are applied only to links inside a
  `NavigationMenuContent` popup, which is a real `role="menu"`.
- **`ItemGroup` / `Item` (TR-055, TR-061).** An `Item` inside an `ItemGroup` emits
  `role="listitem"`, and `ItemSeparator` leaves the accessibility tree, so a list built from the
  pair is no longer announced as empty.
- **Bool-valued ARIA state attributes serialised correctly** across `Calendar`, `Collapsible`,
  `MenubarTrigger`, `RangeSlider`, `SidebarMenuButton`, `Slider`, `Toggle` and `ToggleGroupItem` —
  a raw `bool` renders as an empty attribute, which ARIA resolves to *undefined*.
- **`Input` / `Textarea` document `AriaLabel` (TR-062)**, and the reference states plainly that
  `Placeholder` is a hint, not an accessible name.

### Fixed — behaviour

- **`Input` / `Textarea` no longer lose or reorder keystrokes on a Blazor Server circuit
  (TR-053, TR-057).** The DOM value, the render-tree value and the value the parent supplied are
  now tracked separately, so the server's echo of the user's own typing never overwrites what has
  been typed since. Affects fast typists and, more seriously, anyone whose assistive technology
  injects text. New optional `DebounceMilliseconds` reduces per-keystroke round trips.
- **`SelectValue` shows the selected item's `Text` on first paint (TR-049, TR-058).** Items now
  register their `Value`/`Text` pair with the context even while the listbox is closed, and
  registration is keyed on the value, which also stops the keyboard-navigation list from
  duplicating every time the listbox is reopened.
- **Nested `Dialog`s stack correctly (TR-060).** Portals are rendered in the order they were opened
  instead of in the arbitrary order of a `ConcurrentDictionary`, so a dialog opened from inside
  another one is on top — and clickable — by construction rather than by luck.
- **`Typography*` gains `Size` (TR-020).** It replaces the component's baked-in size classes,
  including the responsive step on `TypographyH1`, so a smaller size is as reliable as a larger one.
  `ClassNames.cn` is also variant-aware now, so `lg:text-5xl` no longer survives every merge.
- **`DataTable.Refresh()` (TR-065)** repaints rows and `CellTemplate`s after an in-place edit to a
  bound item, and **`DataTable.MinWidth`** lets a wide table keep its natural width so its wrapper
  scrolls instead of clipping the right-hand columns (TR-043).

### Fixed — the shipped stylesheet (TR-019, TR-043, TR-050)

- **`trblazeui.css` now ships the standard Tailwind utility scale**, with the `sm:`/`md:`/`lg:`/
  `xl:`/`2xl:` responsive variants, not just the ~777 utilities the library's own components
  happened to reference. Previously `max-w-7xl`, `gap-6`, `py-8`, `grid-cols-2`, every responsive
  grid variant, `min-w-*`, `sm:basis-*`, `top-1`, `w-36`, `divide-y`, `backdrop-blur`,
  `no-underline`, `leading-relaxed`, `list-disc`, `object-contain` and `aspect-video` were absent
  and did nothing — with no error, no warning and no visual hint.
  Arbitrary values (`min-w-[720px]`) still cannot be pre-generated; use the scale or
  `DataTable.MinWidth`.
- **Library defaults added for `--chart-1…5`, `--sidebar*` and the `--alert-*` families**, which
  previously resolved to nothing unless the host defined them, plus a new
  **`--success` / `--success-foreground`** token pair and `bg-success` / `text-success` utilities.

### Added — components (TR-002, TR-003, TR-004, TR-005, TR-007, TR-009, TR-012, TR-022, TR-059)

`Prose`, `StatTile` + `StatGroup`, `Timeline` + `TimelineItem`, `Stepper` + `StepperItem`,
`AnchorNav` (in-page navigation with scrollspy), `SortableList` (button-driven reordering, so it is
keyboard and screen-reader operable), `PasswordStrength`, `CodeBlock` and `CenteredPanel`.

### Fixed — found by the demo pages

- **`Stepper` did not move its `aria-current="step"` marker** when `Current` changed. The component
  reference was cascaded with `IsFixed="true"`, so items never saw the new value. `Current` now
  cascades separately by value.
- **`CodeBlock`'s copy button silently did nothing on a non-secure origin.** `navigator.clipboard`
  only exists in a secure context, which excludes every plain-HTTP intranet or LAN deployment. It
  now falls back to `document.execCommand('copy')` and, if even that is refused, says so
  ("Press Ctrl+C") instead of failing silently.

### Added — demo coverage

Every fix and every new component is demonstrated in the demo apps, not just described:

- New pages: `/components/prose`, `/components/stat`, `/components/timeline`, `/components/stepper`,
  `/components/anchor-nav`, `/components/sortable-list`, `/components/password-strength`,
  `/components/code-block`, `/components/centered-panel` — registered in the sidebar, the command
  palette and the components index.
- Fix demonstrations added to the existing pages for `Rating` (keyboard operation, `ReadOnly`,
  `Focusable`), `Tabs` (ARIA, and the panel-less `Value`-driven pattern), `Select` (first-paint
  display text), `Input` / `Textarea` (fast typing, `DebounceMilliseconds`, `AriaLabel`),
  `Item` (list semantics), `NavigationMenu` (Tab reachability), `Typography` (`Size`),
  `DataTable` (`Refresh()`, `MinWidth`) and `Dialog` (stacked dialogs).
- A new **`/whats-new`** page covering the whole release, with live examples of the splatting sweep,
  the utility bundle and the retuned contrast tokens.

### Known issue

- **A `Dialog` declared inside another `Dialog`'s `DialogContent` does not open.** Found while
  building the demo pages and recorded as TR-066 in
  `docs/TechieBlog-TrBlazeUI-Feedback.md`. It is **pre-existing** — it reproduces against the 2.0.1
  `PortalService` source — and is unrelated to the portal-ordering fix above. Compose stacked
  dialogs as siblings, each with its own `@bind-Open`, which is what `/components/dialog` now shows.

### Added — tooling

- `tools/token-contrast.py` — validates the shipped palette as a contrast matrix.
- `tools/splat-audit` — reflects over the built assemblies and lists any component missing
  `CaptureUnmatchedValues`.
- `tests/verify/ui-techieblog.spec.js` + `/verify-techieblog` harness page.

---

## [2.0.0] — published to nuget.org

Consumer-feedback release closing the a consuming app UAT-2/UAT-3 findings (`REQ-UI-016`).
Verified 2026-07-21: Release build 0 warnings / 0 errors; 21/21 headless-Chromium checks.

> **Why a major bump:** `DataTable.ShowToolbar` changes its default value, which alters the
> rendered output of every existing `<DataTable>` that did not set it explicitly. No API
> signature changed and existing code still compiles — but per `RELEASE.md` ("Major: breaking
> changes") a default that changes what users see on screen is a breaking change. If you judge
> this cosmetic rather than contractual, `1.1.0` is defensible; only this heading needs editing.

### ⚠ Breaking

- **`DataTable.ShowToolbar` now defaults to `false`** (was `true`). The search box and
  Columns button are now **opt-in**. A bare `<DataTable TData="X" Data="@List">` renders
  just the table.
  **Migration:** add `ShowToolbar="true"` to any `DataTable` where you want the toolbar.
  No action needed if you were already passing `ShowToolbar="false"` — that becomes a
  harmless no-op.

### Fixed

- **DataTable no longer renders pagination chrome for a single page.** The bar was previously
  gated on `objProcessedData.Any()`, so a one-row grid still painted
  "Showing 1-1 of 1 / Rows per page / Page 1 of 1 / « ‹ › »". The guard is now
  `TotalItems > PageSize`, so pagination appears only when there is more than one page.
  `ShowPagination="false"` still suppresses it unconditionally. *(consumer entry TR-010)*

- **`DialogContent` / `AlertDialogContent` can no longer render above the top of the viewport.**
  A dialog taller than the viewport used to position its header off-screen — measured
  `top: -245px` at 1366×720 and `-305px` at 1280×600 — where it sat behind the host app's
  fixed header, invisible and unclickable. Both components now carry
  `max-h-[calc(100vh-2rem)] overflow-y-auto`; tall content scrolls inside the dialog.
  Measured after the fix: `top: 16px` at 1366×720, 1280×600 and 390×844.

  This clamps the dialog's *height* rather than overriding its centering property, so it is
  immune to the `transform`-vs-standalone-`translate` distinction that made consumer-side CSS
  overrides version-fragile. **If you shipped such an override, you can remove it** — it is no
  longer needed, and it remains compatible if you keep it. `Sheet`/`Drawer` position with
  `inset-y-0` and are deliberately untouched. *(consumer entry TR-011)*

- **Popover surfaces are opaque without host-defined theme tokens.** `SelectContent` and the
  other `bg-popover` surfaces resolve `var(--popover)`, which the library never defined — so an
  application that shipped no token set got `background-color: rgba(0, 0, 0, 0)`: an open
  `Select` painted a transparent panel with unreadable text over whatever sat behind it.

  `trblazeui.css` now ships default definitions for the core design tokens (`--popover`,
  `--popover-foreground`, `--background`, `--foreground`, `--border`, `--muted`, `--accent`,
  `--ring`, … in both light and `.dark`). They are declared inside `@layer base` **and** wrapped
  in `:where()` so they carry zero specificity — **any** host declaration still wins, layered or
  not. This is a floor, not a ceiling: themed applications are unaffected. *(consumer entry TR-012)*

### Changed

- `DataTable` gained an internal `ShouldShowPagination()` guard consolidating the
  `ShowPagination` / `IsLoading` / row-count conditions.
- Demo and AI-reference documentation updated for the new `ShowToolbar` default.

### Notes

- `TrBlazeUI.Components` depends on **`HtmlSanitizer 9.1.949-beta`** (pre-release). This is
  deliberate: it is the only line pulling `AngleSharp >= 1.5.0`, which patches
  **CVE-2026-54570** (mutated-XSS bypass defeating DOM-based sanitizers — the exact protection
  `RichTextEditor`/`MarkdownEditor` rely on). No stable `HtmlSanitizer` yet ships the patched
  `AngleSharp`. Revisit when 9.1.x reaches stable.

---

## [1.0.7]

Consumer-feedback release closing the TrStudio findings (`REQ-UI-015`) and the earlier
a consuming app findings (`REQ-UI-014`).

### Fixed

- `DataTable`, `Alert`, `Checkbox`, `Switch` splat `CaptureUnmatchedValues` onto their rendered
  root, so `id` / `data-*` / `aria-*` no longer throw `InvalidOperationException`.
- A controlled `Switch` no longer optimistically flips `aria-checked` when the bound `Checked`
  value is held unchanged by a gate or interceptor.
- `DataTable` self-contains at ≤400px (root `min-w-0`, wrapping footer) without forcing page
  horizontal scroll.
- `FileUpload.OnFilesSelected` added as an alias of `FilesChanged`.
- **Mac Catalyst packaging blocker:** `AddRazorSupportForMvc` removed, so published nuspecs carry
  no `<frameworkReferences>` and MAUI Mac Catalyst consumers resolve the packages without
  `NETSDK1082`.
- `Select` keyboard trap removed (Tab/Shift+Tab escape a closed trigger); inline popup fallback
  when no `PortalHost` is attached; accessible name resolved on first render.
- `DropdownMenuTrigger` gained an `AsChild` pattern to avoid nested interactive controls.
- Icons default to `aria-hidden="true"`; unknown icon ids render an empty placeholder marked
  `data-trblazeui-missing-icon` with a one-time logger warning, instead of a misleading
  alert-triangle glyph.
- `.sr-only` hardened to a zero-scroll-footprint visually-hidden box.
- `Input.Label` renders a real associated `<label>` instead of silently doing nothing.
- New `Grid` / `GridItem` components + `/components/grid` demo.

---

## [1.0.4] and earlier

See `docs/OldDocs/` for the archived consumer issue reports covering the `0.0.0-beta.*` line.
