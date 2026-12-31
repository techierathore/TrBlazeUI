# TrBlazeUI — Usage Guide (Test Users · Test Plan · Setup)

> The single source for **how to test and run** this library. Every agent (flow-master self-smoke, the verifier) **and** the human UAT use the SAME walkthrough listed here. TrBlazeUI is a **component library with a demo application**. It has **no authentication and no user accounts**, so the test-user table below is N/A. Testing means walking the demo app's pages and exercising each component. Packages are on GitHub Packages (`https://nuget.pkg.github.com/techierathore/index.json`); `CHANGELOG.md` says which version carries what.

## Test users (canonical — use THESE for all smoke / verify / UAT)

**Not applicable — TrBlazeUI has no login, no database, and no user accounts.** The demo apps (Server/WASM/Auto) are open and require no credentials.

| # | Username / Email | Password | Role / Permission | Created? | Notes |
|---|------------------|----------|-------------------|----------|-------|
| — | (none) | (none) | Anonymous demo visitor | N/A | No auth anywhere in the product; open the demo URL and browse |

## How to test — screen by screen / menu by menu

### Kal and Chatur — new in the next release

Use the Server demo for the fast typing check. The examples use sample data, not a real PIN or a real plan.

| Control | Action | Expected result |
|---|---|---|
| InputOTP | Type 2468 quickly, clear the bound code and type another. Turn on masking. | No skipped digits. Empty boxes accept the next code. Masking shows dots. |
| Input and Textarea | Move focus by calling `FocusAsync()` after render. Type and save without leaving the field. | A caret appears in the chosen field. The bound text is current. |
| Item | Tab to a row with `Href` and press Enter. | The link opens with its query string. |
| DateRangePicker | Inspect the trigger and navigate by month. | The trigger carries the supplied attributes. The buttons are named Previous month and Next month. |
| Sidebar | At 390 px, open the menu and choose a page. | The sheet exists only when open. Navigation closes it by default. |
| Dialog and toast | Tab through the first and last fields. Save with `Success`. | Neither ring is cut off. The toast matches the explicit success style. |
| RichTextEditor | Load Quill's core stylesheet and script before starting Blazor. Type a paragraph, then show its HTML in a narrow column. | Words wrap at ordinary spaces. A deliberate non-breaking space keeps its words together. |
| FileUpload | Use `.json,.zip` and open the Android picker with both files available. | Both should be selectable. Checking the browser's filter alone does not prove Android selection. |
| CodeEditor | Click a line number, inspect each marker's tip, move the caret, then select a distant line. | The reported number matches the line. The selected text scrolls into view. |

The demo app exposes the whole library through a sidebar navigation. Walk these sections in order; no login is required for any of them.

### Home (`/`)
- **Log in as:** n/a (anonymous)
- **Steps:** 1) Run a demo host → 2) open the root URL → 3) read the landing/overview.
- **Expected:** landing page renders styled (sidebar visible, not bullet-point links — confirms `trblazeui.css` loaded correctly).
- **Covers:** BRD-37, REQ-NFR-002

### Architecture (`/architecture`)
- **Steps:** open from sidebar.
- **Expected:** architecture overview page renders.
- **Covers:** BRD-40

### Getting Started (`/getting-started`)
- **Steps:** open from sidebar.
- **Expected:** quick-start guide renders with setup snippets.
- **Covers:** BRD-40

### Components index (`/components`)
- **Steps:** open `/components` → click into each component demo.
- **Expected:** every component card links to a working demo page with interactive examples.
- **Covers:** REQ-UI-002, REQ-UI-003, REQ-UI-004, REQ-UI-005, REQ-UI-006

### Forms (e.g. `/components/button`, `/components/input`, `/components/select`, `/components/native-select`, `/components/date-picker`)
- **Steps:** type into Input/Textarea; toggle Checkbox/Switch; open Select/Combobox/MultiSelect; pick a date; adjust Slider/Rating.
- **Expected:** two-way binding updates shown state; dropdowns open; pickers select values; the Select trigger shows the selected item's text before it is first opened; NativeSelect shows its arrow.
- **Covers:** BRD-4…BRD-12 (REQ-UI-002)

### Layout & navigation (Sidebar, `/components/sidebar`, NavigationMenu, Tabs, Pagination)
- **Steps:** collapse/expand the Sidebar (and Ctrl/Cmd+B); check the current page's item is highlighted; open `/verify-tr076` and check each active item has a background its neighbour lacks, in light and dark; reload; open a horizontal NavigationMenu dropdown; switch Tabs; page through Pagination; at 390px wide, open the phone menu.
- **Expected:** sidebar collapse persists across reload; nav dropdown does not clip; tabs/pagination work; the phone menu is 288px (18rem) wide.
- **Covers:** BRD-13…BRD-18 (REQ-UI-003)

### Overlays & feedback (Dialog, AlertDialog, Sheet, Drawer, Popover, Toast, Command)
- **Steps:** open a Dialog and change a control inside it; open a tall Dialog; open an AlertDialog and press Escape; open a Sheet/Drawer; trigger a Toast; open the Command palette and filter.
- **Expected:** overlays open with focus trap; internal state changes re-render; a tall dialog scrolls inside itself with header and footer visible; Escape closes the AlertDialog; Toasts appear; Command filters.
- **Covers:** BRD-19…BRD-24 (REQ-UI-004)

### Data & content (`/components/datatable`, MarkdownEditor, RichTextEditor)
- **Steps:** sort/filter/paginate/select rows in DataTable; edit markdown and view preview; type in RichTextEditor.
- **Expected:** DataTable operations work; a grid with pagination off shows every row; editors render/preview; rich-text HTML is sanitized.
- **Covers:** BRD-25…BRD-27 (REQ-UI-005)

### Display components (`/components/badge`, Avatar, Empty, Progress, Typography)
- **Steps:** open each demo; inspect a Badge inside a sentence; view the long-label Badge examples.
- **Expected:** components render; a Badge is an inline `<span>`; `Wrap` and `Truncate` badges keep their colour.
- **Covers:** REQ-UI-006

### What's new page (`/whats-new`)
- **Steps:** open `/whats-new`; run the splatting, utility-scale and retuned-token examples on the page.
- **Expected:** every example runs; no console errors.
- **Covers:** REQ-UI-017

### Components added in the TechieBlog pass (9 pages)
- **Steps:** open each of `/components/prose`, `/components/stat`, `/components/timeline`, `/components/stepper`, `/components/anchor-nav`, `/components/sortable-list`, `/components/password-strength`, `/components/code-block`, `/components/centered-panel`; reach each from the sidebar **and** the command palette.
- **Expected:** each page renders its examples; `AnchorNav` tracks the active section; `Stepper` moves `aria-current="step"`; `SortableList` reorders with its buttons; `CodeBlock` copy works or reports "Press Ctrl+C"; `Prose` keeps a wide table scrolling inside itself at 390px.
- **Covers:** REQ-UI-017

### Toolbar (`/components/toolbar`)
- **Steps:** click ToolbarButtons; toggle Bold/Italic; try Default/Compact/Dense and vertical orientation; open a toolbar dropdown.
- **Expected:** buttons fire actions; toggles show `aria-pressed`; variants/orientation render.
- **Covers:** BRD-30, BRD-31 (REQ-UI-007)

### Charts (`/charts/area`, `/bar`, `/line`, `/pie`, `/radar`, `/radial`)
- **Steps:** open each chart demo.
- **Expected:** each of the 6 chart types renders with theme colours.
- **Covers:** BRD-32 (REQ-UI-008)

### Icons (`/icons`)
- **Steps:** open the icon browser; switch between Lucide / Heroicons / Feather; search.
- **Expected:** icon grids render; typed names resolve; Heroicons shows 4 variants.
- **Covers:** BRD-33, BRD-34 (REQ-UI-009)

### Theming & dark mode (any page)
- **Steps:** toggle the theme; switch demo theme if available.
- **Expected:** all components restyle; dark mode applies; no contrast breakage.
- **Covers:** BRD-35, BRD-36 (REQ-UI-010)

### TfLens consumer-feedback fixes (`/verify-tflens-2`, `/verify-tflens-3`)
- **Steps:** open `/verify-tflens-2`; open `/verify-tflens-3`; open its Select, then leave the page.
- **Expected:** the Options chart has no grid and shows value labels; every short-form chart that asks for labels shows them; every Badge variant keeps its colour under `Wrap` and `Truncate`; the money column header aligns right; the card-header filter narrows the table; leaving the page logs no server error.
- **Covers:** REQ-UI-020, REQ-UI-001

### Components added for Chatur (`/components/code-editor`, `/components/stepper`, `/components/badge`, `/components/switch`, `/components/datatable`, `/components/toggle-group`, `/components/tree-view`, `/components/diff-view`, `/components/log-view`, `/components/nav-list`, `/components/typing`)
- **Steps:** on Code Editor, type in the editor, press Tab, switch and close tabs; on Stepper, read the per-step states and the icon markers; on Badge, find Danger and the red "Blocked 3" label; on Switch, turn the Outlined switch on and off; on DataTable, choose rows; on Toggle Group, pick a Card and a Primary item; open Tree View, Diff View, Log View, Nav List and Typing.
- **Expected:** Tab indents; each editor tab carries its own `data-testid` (`tab-program-cs`); a step with an icon shows the icon in its circle and keeps its status name; Danger is a tinted red pill; the off Outlined switch shows a border; rows, header row and choose-all carry their attributes; the chosen toggle item paints card or primary; every page renders with no console error.
- **Covers:** REQ-UI-021…REQ-UI-032

### Consumer feedback of 19 Nov 2026 (`/components/date-picker`, `/verify-chatur-tr025`, `/verify-chatur-tr026`, `/verify-chatur-log-count`, `/verify-tflens-tr041`, `/verify-trstudio-tr016`, `/verify-mydiary-tr001`, `/verify-sevak-tr042`)
- **Steps:** open a date picker, press Escape, open it again and click its button; at 390 px open File ▸ Recent projects ▸ and wait for the six names; open the "MatchTriggerWidth=false" tier picker; press "Add 2 lines" twice and "Stream 12 lines"; hover the "i" in the drift table's window header; toggle the badges; press "Write on the 25th"; open the Add task dialog. Resize any page from 1280 to 390 in one step.
- **Expected:** the calendar closes both times without taking a day and the focus stays on its button; the recent list keeps 8 px from both edges; the tier options stay on one line; the log's spoken count never differs from the lines shown; the tooltip opens; the badges change colour; the 25th gets a dot; the dialog opens with no error; the sidebar becomes the phone menu at once.
- **Covers:** REQ-UI-069…REQ-UI-078

### Consumer feedback of 21 Nov 2026 (`/verify-astrolyfe`)
- **Steps:** open `/verify-astrolyfe`. Read the first choice list closed, open it, pick "New KP". Click the "Chart" label, open the Chart picker, choose "Horary", click the page heading, open it again and press Escape. Open the rule editor dialog and pick "Any" in its choice list. Read the text in the file drop area.
- **Expected:** the closed list reads "KP" (not "K") and the open list shows "KP" and "New KP"; the Chart picker's button carries the id `pick-chart` and the label points at it; the picker closes on a click elsewhere and on Escape; the choice list inside the dialog opens above it and keeps "Any"; the drop area shows "Drop a CSV file here or choose one".
- **Covers:** REQ-UI-084…REQ-UI-087 (AstroLyfe TR-016, TR-021, TR-022, TR-019)

### Render-mode parity
- **Steps:** repeat a few of the above in Server (5183), WASM (5184) and Auto (5185).
- **Expected:** identical component behaviour across all three hosts.
- **Covers:** REQ-NFR-004 (BRD-40), REQ-UI-011

## Prerequisites
- .NET 10 SDK or later (global.json rolls forward to a newer SDK)
- A web browser
- Node.js — only for the browser tests
- Python 3 — for the three-host test starter and `tools/token-contrast.py`
- PowerShell 7 — only for the release-tag version tests

## Setup / Deployment steps (runbook — one command per line, in order)

1. `git clone https://github.com/techierathore/TrBlazeUI && cd TrBlazeUI`
2. `dotnet restore TrBlazeUI.sln`
3. `dotnet build TrBlazeUI.sln -c Release -p:CI=true`
4. `dotnet run --project demos/TrBlazeUI.Demo.Server --urls http://localhost:5183`
5. Open `http://localhost:5183` in a browser.

## Test (automated)

Stop your own manual demo first. From the project root run `python3 tests/verify/start.py`. It builds Release, checks two consumers in an isolated package directory (install the agent and preserve an existing agent), then opens Server, Wasm and Auto on 5213, 5184 and 5185. Use one set at a time. The December Mac measured 25 min 10 s normally and 24 min 54 s with outside browser resources blocked, excluding build and startup. See `tests/verify/README.md` for evidence and reruns.

Use the project-local axe scanner and installed Chromium. The Mac checks also need Swift and WebKit. `Verify.ExternalChecks` in the local settings file enables connected release, restore audit and advisory checks. It does not block browser requests. Popups use packaged scripts even without internet; the demo editor has separate dependencies. No app accounts or database are needed.

```bash
python3 tests/verify/start.py node_modules/.bin/playwright test short-filter studio-case editor-case menu-case multi-case pager-case photo-case
python3 tests/verify/start.py node tests/verify/ui-tflens-3.spec.js
python3 tools/token-contrast.py
dotnet run --project tools/splat-audit
bash tests/package/codex-agent-deployment.sh
```

## Smoke checklist (quick capability pass)
- [ ] Start the demo and open the home page — it is styled, with a sidebar
- [ ] Open Button, Input, Select and Code Editor — they keep what you type or pick, and Tab indents in the editor
- [ ] Open a Dialog and change a control inside it — the dialog updates
- [ ] Open an AlertDialog and press Escape — it closes
- [ ] Open the DataTable demo — sort, page and select rows
- [ ] Open the bar chart and pie chart demos — both draw with theme colours
- [ ] Open the icon browser and switch icon library — icons show
- [ ] Toggle dark mode — every component restyles
- [ ] At phone width, open the menu — it slides out and every link works
- [ ] Open the Badge demo — pills sit inside sentences and long labels wrap or truncate as asked
- [ ] Open the Menubar demo, File ▸ Recent projects ▸ More — each list opens beside its row; Save is dim and cannot be chosen
- [ ] Open the InputGroup demo, type in "Search with a button" and press Go — the line below shows what you typed
- [ ] Open a date picker and press Escape — the calendar closes and the focus stays on its button
- [ ] Change a time, a date and a range: Cancel, Escape and a click outside keep the old value; OK or Apply takes the new one

## Consumer integration notes

### Upgrading from 25 December 2026

**Behaviour change — Popups.** DatePicker can cover its button to keep OK and Cancel reachable. Allow more space above or below for the old placement. Only DatePicker requests vertical overlap automatically. Set `AllowAnchorOverlap="true"` on PopoverContent or DateRangePicker to request it. If normal positioning fails, the fallback always clamps the horizontal position and matches the button width only on request, independently of overlap.

**Behaviour change — MultiSelect.** The list is 300 px again. Set `GrowToContent="true"` for the longest option or `MatchTriggerWidth="true"` to match the button instead. The latter wins. The button still matches `[role="combobox"]`, but tags and removal controls are beside it. Replace `[role="combobox"] span` with `[role="combobox"] + div > span`. `Id` now names the button for `<label for>`. Put the old container id on your own wrapper and use a different id for the button.

**Behaviour change — CodeEditor.** Line numbers follow the visible text after scrolling or resizing. Remove any CSS height to size both columns by `Rows` alone.

**Behaviour change — Badge.** Children have a 4 px gap. Use `Class="gap-0"` if your own margin already provides the spacing.

**Behaviour change — Pagination.** `State` alone draws a pager. Omit the component for no pager or supply your original child controls.

**Behaviour change — FileUpload.** Each refused file gets a reason and an image without a preview gets a file icon. Group the callbacks into one notice per selection for the old summary.

**Behaviour change — AlertDialogCancel.** A label (text, optionally with an icon) now makes an outline button. `AsChild="false"` explicitly requests that button. For the old custom look, use `AsChild="true"` with one trigger-aware TrBlazeUI `Button`.

**Warning:** Use only a label or a trigger-aware `Button`. A native `<button>`, link or arbitrary interactive child can create nested controls or fail to close the dialog. Never put a button inside `AsChild="false"`.

**Rollback:** Restore the previous matching TrBlazeUI package versions, app markup, selectors and event handlers together. Rebuild and redeploy the matching static assets. Keep the patched Microsoft dependencies.

### Theme before the first paint

In the host's `<head>`, immediately after `<base>` and before any stylesheet, add:

```html
<script src="_content/TrBlazeUI.Components/js/theme-mode-init.js"></script>
```

Do not defer it or mark it async. It reads `trblazeui.themeMode` before the page is styled and uses the device preference for System or unavailable storage. Keep `<ThemeModeSelect />` in the interactive layout to handle later changes. The selector alone runs too late for the first paint.

### Short windows and dialog controls — new in the next release

- At `/examples/short-filter`, use a 950 × 546 window. Open **To**, choose 30 November, then OK. Reopen, choose 15 November and Cancel. The saved date stays 30 November. The calendar can cover the trigger when there is no room above or below.
- At `/examples/controls`, click Disconnect and then Cancel. A plain Cancel label now makes an outline button. The status dot has a small gap before its text. With CSS zoom at 150%, open both lists; each should sit beside its button without extra coordinate scaling.
- At `/menu-case/home`, choose Charts → Places, open Rules, press Escape and click Testing once. For a consistent Markdown preview, place the same `Markdown` view inside `MarkdownEditor.PreviewTemplate` and outside the editor. The built-in preview remains available.
- At `/pager-case`, type **24** in Name. Only Item 24 should remain, with no change in sorting. Clear the filter. Check that the table and pager have separate names. Use First, Last and Go to page on the second pager. The number buttons can look different from navigation buttons.
- At `/photo-case`, choose Dark in `ThemeModeSelect`, reload, then choose System and change the device theme. Only System should follow it. Select an accepted HEIC image: even without a preview, the file name appears. A refused file has a reason.
- At `/verify-editor-case`, jump to line 300, column 4. Type and immediately switch tabs or close the editor. Only the first file should get the edit. The two tab strips show the unsaved mark on opposite sides.
- At `/verify-multi`, click Topics. The field opens and long selections wrap. Remove one without opening the list. Choose colours opens a dialog: pick Blue and Green and check that both appear below the field. The demo uses `Values` and `ValuesChanged`; `@bind-Values` is the shorthand.

### Added 2026-12-16 (Microsoft advisory — REQ-NFR-005 — new in the next release)

- **⚠ Raise `Microsoft.AspNetCore.Components.*` to 10.0.16 in your app.** The TrBlazeUI packages now need it: 10.0.0 to 10.0.15 carry GHSA-rqwp-67g9-2w53. An older version named in the app's project file stops restore with NU1605.

### Added 2026-12-16 (owner's decision — REQ-UI-107…REQ-UI-109 — new in the next release)

- **⚠ `TimePicker` and `DatePicker` take a value only on OK.** `ValueChanged` is raised once, not on every arrow press or day click. Cancel, Escape and a click outside keep the old value.
- **⚠ `DateRangePicker` Clear waits for Apply**, and it has a Cancel button.
- A browser test that sets a date or time must now also press "OK".

### Added 2026-12-08 (AstroLyfe TR-033…TR-035 — REQ-UI-005, REQ-UI-002, REQ-FN-006 — new in the next release)

- **⚠ An empty `DataTable` keeps its header**; `EmptyTemplate` is its only body row, spanning every column. A search box in a column header stays when nothing matches. `ShowHeader="false"` keeps the old drawing.
- A checked `Switch` thumb stays in its track on a page that also runs Tailwind v3 (the Play script).
- The AI reference inside a package names that package's version where the repository copy says "next release".
- Check: open `/verify-astrolyfe-tr033`, type `zzz` in "Search by title" — the header and box stay with "No results found" under them; clear it — the three rows return; every switched-on thumb sits inside its track.

### Added 2026-12-07 (REQ-UI-101…REQ-UI-106 — new in the next release)

- `<Markdown Text="@reply" />` shows a reply's markdown.
- `DataTable ManualSorting` for self-paged lists; `Combobox AutoWidth`.
- Calendar years follow `MinDate`/`MaxDate`; lists open correctly under CSS zoom.
- **⚠ Enabled list items no longer carry a `"false"` disabled attribute.**

### Added 2026-11-28 (Chatur TR-028, TR-030, TechieBlog TR-078, Sevak Senders — REQ-UI-092…REQ-UI-095 — next release)

- **Icons in a precompiled Mac Catalyst or iOS app**: the Lucide, Heroicons and Feather tables are embedded data read once, and the icons no longer run a regular expression on each draw. Nothing changes in your markup. A Mac app that switched on `UseInterpreter` only for icons can try a Release build without it.
- **⚠ Behaviour change: a whole-box class now replaces the per-side ones before it.** `Class="p-6"` on `CardContent` or `CardFooter` gives 24 px on every side; before, the part's own `pt-0` stayed and the top was 0. The same holds for `m-*`, `px-*`/`py-*` over `pl/pr/pt/pb-*`, `gap-*` over `gap-x/y-*`, and `border-*` over one-side borders. A page that wrote `p-4` under a `CardHeader` and relied on the 0 top now gets 16 px: write `p-4 pt-0`. `StatTile` gains its 16 px top padding.
- **`SelectSeparator`** draws a line between options: `<SelectItem …/><SelectSeparator /><SelectItem …/>`.
- **AlertDialog footer buttons**: keep a `Button` in `AlertDialogAction`. For `AlertDialogCancel`, use only a label or one trigger-aware TrBlazeUI `Button`.

### Added 2026-11-21 (AstroLyfe TR-016, TR-019, TR-021, TR-022 — REQ-UI-084…REQ-UI-087 — after 2.2.6)

- **A choice list item can carry its text in `Text` alone**: `<SelectItem Value="@("K")" Text="KP" />` shows "KP" in the open list, and the closed list shows "KP" too. Child content, when given, is drawn instead of `Text`.
- **A Combobox takes `Id` on its button**: `<Combobox Id="pick-chart" … />` (or `id="pick-chart"`) puts that id on the `role="combobox"` button, so `<Label For="pick-chart">` reaches it.
- **⚠ Behaviour change: `Combobox` `Id` no longer lands on the wrapper.** Before, an `Id` or `id` on a Combobox was written on its outer `<div>`; now it is written on the button inside. An app whose CSS, test or script styled or looked up the wrapper by that id must point at the button instead (or at a wrapper of its own).
- **The file drop area's own text**: `<FileUpload><DropzoneContent>…</DropzoneContent></FileUpload>` replaces the default "Drag and drop files here"; set `AriaLabel` as well.
- **A choice list inside a modal dialog** opens above it and keeps the choice (already so after 2.1.4; now held by a test).

### Added 2026-11-19 (Sevak TR-050, Chatur TR-025…TR-027, TfLens TR-041, TrStudio TR-015, MyDiary TR-001 — REQ-UI-069…REQ-UI-078 — 2.2.6, released 2026-11-19)

- **Popovers close the way menus do**: Escape on a popover's trigger closes it, Escape inside it returns the focus to the trigger, and a second click on an `AsChild` trigger (DatePicker, DateRangePicker, TimePicker, ColorPicker) closes it.
- **A Select list wider than its button**: `<SelectContent MatchTriggerWidth="false">`.
- **A column header that explains itself**: `DataTableColumn HeaderTitle="…"` or a `HeaderTemplate`.
- **Days with content**: `Calendar MarkedDates="@(d => days.Contains(d.Date))" MarkedLabel="has an entry"`; bind the day with `@bind-Selected`, not `@bind-Value`.
- **Grid centring**: `place-items-*`, `place-content-*`, `place-self-*`, `justify-self-*` are in `trblazeui.css`.

### Added 2026-10-15 (ASP.NET Core advisories — REQ-NFR-005)

- **⚠ WebAssembly and Auto apps: move `Microsoft.AspNetCore.Components.WebAssembly.Server` to 10.0.13.** 10.0.0 to 10.0.12 carry GHSA-g27p-qf6j-c96c and GHSA-qjpx-jqm5-h2c4; with warnings as errors, restore fails with NU1903. The TrBlazeUI packages need no change.

### Added 2026-10-15 (Lekhak TR-007 — REQ-UI-052 — not yet released)

- **`InputGroupButton` is the button**: `<InputGroupAddon Align="InputGroupAlign.InlineEnd"><InputGroupButton OnClick="Go">Go</InputGroupButton></InputGroupAddon>`. Never put a `<Button>` inside it; that nests two buttons. Attributes such as `title` and `data-testid` now reach its `<button>`.

### Added 2026-10-13 (Chatur TR-020, TR-021 — REQ-UI-050, REQ-UI-051 — not yet released)

- **Submenus**: `MenubarSub` + `MenubarSubTrigger` + `MenubarSubContent`, and the same three for `DropdownMenu` and `ContextMenu`. The row draws a ▸; hover, click, ArrowRight or Enter opens the list beside it; ArrowLeft or Escape closes one level. Nests to any depth. After 2.2.2 the arrow keys reach a ▸ row in its on-screen place (Chatur TR-023), and a list that fits neither side of the window is pulled back inside it (Chatur TR-024).
- **Disabled menu items announce themselves**: a disabled `MenubarItem`, `MenubarCheckboxItem` or `ContextMenuItem` renders `aria-disabled="true"` and `data-disabled`. A spec that read the `pointer-events-none` class can use `toBeDisabled()`.
- **⚠ Menu panels no longer clip**: `MenubarContent`, `DropdownMenuContent` and `ContextMenuContent` dropped `overflow-hidden` so a submenu can sit outside them. A menu that relied on it to clip a long list needs `Class="max-h-80 overflow-y-auto"`, and then holds no submenu.

### Added 2026-10-09 (Lekhak TR-002…TR-006 — REQ-UI-047…REQ-UI-049, REQ-FN-012 — not yet released)

- **`trblazeui-layers.css`**: link it first, before any other stylesheet, and put a host reboot in its `trblazeui-host` cascade layer. The host then beats Preflight and TrBlazeUI's controls beat the host. The layer names are public.
- **Beside another component library**: the agent reference gives aliases for `ToastService`, `ToastPosition` and `ButtonType`. `@using ApexCharts` now goes on chart pages only.
- **⚠ Sidebar width tokens use `:where(:root)`**, so a host value always wins. Remove any copy of the library's own defaults from your CSS; it now overrides them.
- **Filled `Button`s carry `border-0`**: no hairline from a host `button { border: … }` rule.

### Added 2026-10-09 (Chatur TR-019 — REQ-UI-046 — not yet released)

- **`DataTableColumn.HideBelow`** hides a column's header and cells below a screen width (`DataTableBreakpoint.Sm` 640 px, `Md`, `Lg`, `Xl`) and shows them again above it. `Visible="false"` still hides a column at every width.

### Added 2026-10-07 (Sevak feedback — REQ-UI-034…REQ-UI-043, REQ-FN-011 — not yet released)

- **`Table` family** (`Table`, `TableHeader`, `TableBody`, `TableFooter`, `TableRow`, `TableHead`, `TableCell`, `TableCaption`) for a table that is just markup; import `TrBlazeUI.Components.Table` in the page, not globally.
- **`ToastService.Warning` and `.Info`**, with `ToastVariant.Success`, `Info` and `Warning` on the alert tokens. The empty toast viewport no longer blocks clicks at the window's edge.
- **`AlertDialogAction` and `AlertDialogCancel` take `OnClick`** (and `PreventClose` to keep the dialog open).
- **`Textarea Rows` and `MaxRows`**: start height and a cap after which the box scrolls.
- **`CardTitle As` and `AlertTitle As`**: pick the heading element for a correct outline.
- **`NumericInput`** is always a spinbutton and, like `Slider`, writes its ARIA numbers with a dot decimal in every culture. Writing `NumberInput` is now a build error that names `NumericInput`.
- **`Select`** shows its placeholder when the bound value matches no item, and a Select inside a Dialog can no longer freeze the page: a failed script, positioning or portal render is logged and falls back instead of killing the circuit.
- **`ChatThread`, `ChatMessage`, `ChatComposer`**: a message thread that follows new messages, bubbles aligned by role with a streaming state, and a composer where Enter sends and Shift+Enter adds a line.
- **`HtmlSanitizer`** moves to a stable 9.1.x release.

### Added 2026-10-07 (Chatur TR-018 — REQ-UI-033 — 2.1.4)

- **`EditorTabs.CloseContent`** draws what you put in it inside every tab's close button instead of the built-in svg cross, for a design that draws the close mark as a text `×`. The button keeps its accessible name ("Close Program.cs"), so the content needs no label. Leave it out and the svg is drawn as before.

### Added 2026-10-07 (Chatur batch 5 — REQ-UI-030…REQ-UI-032 — 2.1.3)

- **`EditorTabs.TabAttributes`** puts attributes, such as a `data-testid`, on each tab's `<li>`.
- **`StepperItem.Icon`** draws an icon in the step's circle in place of its glyph.
- **`BadgeVariant.Danger`** is the tinted red; `Destructive` stays the solid fill.
- **⚠ A text colour in `Class` now replaces the component's own text colour.** Two controls change look: an Outline `Toggle`/`ToggleGroupItem` hovers with `--accent-foreground` text, and a `NavList` selected row uses `--accent-foreground`.

### Added 2026-10-02 to 2026-10-03 (Chatur batches 3 and 4 — REQ-UI-026…REQ-UI-029 — 2.1.0 to 2.1.2)

- **`DataTable.RowAttributes`, `HeaderRowAttributes`, `SelectAllAttributes`** (2.1.0).
- **`ToggleGroup.OnVariant`** — `Accent`, `Card` or `Primary` (2.1.0).
- **No control reports "A task was canceled" when its page closes** (2.1.0 for `ToggleGroup`, 2.1.1 for 17 more).
- **`Switch.Outlined`** gives an off switch a visible border (2.1.2).

### Added 2026-09-20 to 2026-09-22 (Chatur batches 1 and 2 — REQ-UI-021…REQ-UI-025 — 2.0.8 and 2.0.9)

- **New components:** `TreeView`, `DiffView`/`TextDiff` (2.0.8); `CodeEditor`, `EditorTabs`, `LogView`, `NavList`, `Typing` (2.0.9).
- **New parameters:** `ScrollArea.StickToEnd`, `ToggleGroup.Joined` (2.0.8); `StepperItem.Status`/`Trailing`, `Progress.Indeterminate`, `SortableList.ShowPosition`/`AllowRemove`, `DataTable.SelectedCount` (2.0.9).

### Added 2026-09-13 (TfLens passes — REQ-UI-019, REQ-UI-020 — shipped in 2.0.6)

- **Read the CHANGELOG's "Behaviour changes to review before upgrading" under `[2.0.6]` before upgrading.**
- **⚠ `Badge` renders a `<span>`**; set `As="div"` where a selector depends on the old tag. A long label no longer wraps unless `Wrap="true"`; `Truncate="true"` clips it.
- **⚠ `DataTable ShowPagination="false"` renders every row.** A grid that looked right at 5 rows now shows the whole collection.
- **⚠ `AlertDialog` closes on Escape and no longer on overlay click.** Opt out with `CloseOnEscape="false"`; opt back into overlay click with `Modal="false"`.
- **⚠ The phone sidebar is 18rem wide.** Drop any app rule that redefined `--sidebar-width` in a mobile media query.
- **Charts** take `Options` (merged over the defaults) and `OptionsConfigurator` (runs last), and data labels work in the `Items`/`XValue`/`YValue` form. `ChartContainer Bare="true"` drops the card.
- **`DataTableColumn.Align`** aligns header and cells together; **`@bind-SearchText`** lets a page host the grid's filter anywhere; **`ShowColumnChooser="false"`** keeps search without the Columns button.
- **Class merging:** classes containing `url(` are no longer deleted, and text alignment, overflow and wrapping no longer remove a text colour.
- **Workarounds consumers can delete:** property-order chart projections, `::deep` Badge/Collapsible/NativeSelect rules, and page-level Escape listeners.

### Added 2026-08-11 (TechieBlog feedback pass — REQ-UI-017, shipped in 2.0.3)

- **⚠ Design tokens retuned for contrast.** Light `--input`/`--ring` move to `oklch(0.66)`; dark `--input` → `oklch(0.55)`, dark `--accent` → `oklch(0.30)`, dark `--destructive-foreground` → near-black. Re-check any custom palette with `tools/token-contrast.py`.
- **⚠ `Rating` markup changed.** Options are `<button role="radio">`; a `ReadOnly` rating is `role="img"`. New `Focusable` parameter.
- **⚠ `TabsContent` always renders its panel element** (hidden when inactive).
- **⚠ `trblazeui.css` is ~906 KB minified / ~97 KB gzipped** because it ships the standard Tailwind utility scale with responsive variants.
- **Attribute splatting is catalog-wide** — 344/344 public components in `TrBlazeUI.Components` and 59/59 in `TrBlazeUI.Primitives` (`tools/splat-audit`).
- **`Input`/`Textarea` no longer lose keystrokes on a Blazor Server circuit**, and gain optional `DebounceMilliseconds`.
- **New components:** `Prose`, `StatTile`/`StatGroup`, `Timeline`, `Stepper`, `AnchorNav`, `SortableList`, `PasswordStrength`, `CodeBlock`, `CenteredPanel`.

### Added 2026-07-22 (AstroLyfe post-upgrade feedback — REQ-UI-014)

- **Select triggers carry an accessible name by default.** Remove per-Select `aria-label` workarounds.
- **`SelectTrigger.AriaLabel`** sets a descriptive name.
- **Dialog centering is offset-free.** Remove any `translate:none`/`transform` dialog override.

### Added 2026-07-21 (AstroLyfe UAT feedback — REQ-UI-016, shipped in 2.0.0)

- **⚠ `DataTable.ShowToolbar` defaults to `false`.** Add `ShowToolbar="true"` where you want search and Columns.
- **DataTable pagination auto-hides** when every row fits one page.
- **Theme tokens have library defaults** at zero specificity; your own tokens still win.

### Added 2026-07-02 (AstroLyfe feedback pass — REQ-UI-014)

- **PortalHost:** add `<PortalHost />` (namespace `TrBlazeUI.Primitives.Services`) at the end of your root layout, inside the interactive render root.
- **Interactive triggers in DropdownMenu:** use `AsChild="true"` so a slotted `Button` becomes the trigger.
- **Input labels:** `<Input Label="Full Name" …>` renders an associated `<label>`.
- **Icons:** decorative by default; pass `AriaLabel="…"` for `role="img"`. Unknown names render an empty placeholder (`data-trblazeui-missing-icon`).
- **FluentUI migration:** rewrite `xs`/`sm`/`md`/`lg`/`Spacing` attributes as `<Grid>`/`<GridItem>` or Tailwind grid classes.

## Known limitations
- **Kal and Chatur:** the library demos cover the reported steps. The Android check used a test WebView and the system picker, not the MAUI app. Re-check both apps after upgrading. Masking hides the PIN on screen only.
- **Accessibility:** Keyboard checks and automated axe scans covered 15 primitive routes and four component routes with no missed controls or reported violations in the December run. This is not a human assistive-technology audit.
- **Arbitrary Tailwind values are not pre-generated** (`min-w-[720px]`). Use the utility scale or a component parameter such as `DataTable.MinWidth`.
- **NativeSelect inside MAUI Blazor Hybrid overlays** — the native popup is clipped in WebView2. Use `<Select>` inside dialogs and sheets. `docs/OldDocs/TrBlazeUI-Issues-Report-1.md` #2.
- **`HtmlSanitizer 9.1.949-beta` is a pre-release dependency**, taken for the AngleSharp CVE-2026-54570 fix. Revisit when 9.1.x is stable.
- **Consumer feedback fixed library-side, waiting for the consumer's own re-check:** Sevak TR-050, Chatur TR-025…TR-027 and the output strip's count, TfLens TR-041, TrStudio TR-015, MyDiary TR-001 (all in 2.2.6, prepared 2026-11-19); Lekhak TR-007 (2.1.7).
- **TrStudio TR-016 (a Badge kept its first colour) did not reproduce** in Chromium; it was seen in a Mac Catalyst WKWebView, which this machine cannot run. The entry asks TrStudio for the rendered class attribute.
- **Chatur TR-030 was not a library fault (Mac run of 2026-11-29).** In a precompiled Mac Catalyst app the icons draw, with the icon tables of 28 November and with the older ones. The stall is the app's own: a Dapper read at start-up needs to make code at run time, which a precompiled app without an interpreter cannot do, and Blazor's web view drops the first screen without logging the exception. The app sets `<MtouchInterpreter>-all</MtouchInterpreter>` (AI reference §1, "A Mac Catalyst or iOS app"). The Mac check is `bash tests/mac-aot/run.sh`. Not yet done: Chatur's own Mac run with that setting.
- **Not built (new features, owner's decision):** MyDiary GLM-5.3 TR-004 (a Chip component) and TR-005 (a read-only masked InputOTP); a per-day count or link on Calendar.
