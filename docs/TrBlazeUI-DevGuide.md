# TrBlazeUI — Developer Guide (as-built screen map)

**Popup placement:** `FloatingPortal.razor` passes exact or minimum width to `positioning.js` and the fallback in `element-utils.js`. Inspect `data-placement-engine` and the local `js/primitives/floating-ui/` requests. Use `/verify-chatur-tr026` for Select widths, `/verify-dec07` for zoom and `/components/dropdown-menu` for focus through Send to. `tests/verify/package-placement.spec.ts` exercises assets installed by NuGet, without demo scripts.

**Accessibility:** Check `/primitives/radio-group` with Tab in both directions after selection. Inspect the accessible names on `/primitives/select`, `/primitives/table` and `/primitives/tooltip`. The primitive route scan saves controls, order, misses and axe targets separately from package checks.

To refresh the packaged modules from the lock file, run `npm ci --ignore-scripts` and `npm run vendor` in `tools/floating-ui`. Keep the generated MIT notices with the four local modules. No Node installation is required in a consumer.

| | |
|---|---|
| Phase | 1 of 1 |

**Last updated:** 2026-12-31 (Kal and Chatur)

### Consumer checks — new in the next release

Start in `src/TrBlazeUI.Components/Components/` unless noted. The requirement numbers below identify the browser tests under `tests/verify/`.

Demo routes: `/verify-kal-input` for links, focus, binding and date ranges; `/components/input-otp` for code entry; `/phone-shell` for navigation, dialogs and notifications; `/components/rich-text-editor` for HTML; `/verify-editor-case` for debugger markers. In the editor, compare `GoToLineAsync` with `SelectLineAsync` on line 300. Both reveal the line but only the latter selects its text.

| What to trace | Source and behavior | Requirement |
|---|---|---|
| Links and text entry | `Item` chooses the element. `Input` handles typing and `Input` and `Textarea` forward focus to the rendered element. `InputGroupInput.OnInputRef` returns the inner reference after first render. | REQ-UI-110, 111, 115 |
| Calendar controls | `DateRangePicker` forwards attributes to the trigger and labels month navigation. | REQ-UI-116 |
| PIN entry | `InputOTP` enables the boxes after `wwwroot/js/input-otp.js` attaches the focus handler. The browser advances immediately. Blazor handles binding, reset and completion. Masking is display only. | REQ-UI-117 to 119 |
| Mobile navigation | `SidebarProvider` manages the phone sheet separately from desktop state. Query the links only after opening the sheet. | REQ-UI-112, 120 |
| Modal feedback | On `/phone-shell`, check the `DialogBody` scroll boundary, not just the field's own styles. Compare the `ToastService` shortcut with an explicit variant. | REQ-UI-121, 122 |
| Editor HTML | Load local `quill.core.css` and `quill.js` on the host. `wwwroot/js/quill-interop.js` uses the same conversion for changes and explicit reads. Keep sanitization enabled. | REQ-UI-113, 114 |
| Upload | Inspect the native file input and then test the Android system picker. The picker filter is not server-side validation. | REQ-UI-123 |
| Debugger | `CodeEditor` displays marker data and reports line numbers. The host owns breakpoints and execution state. | REQ-UI-124 |

**26 December implementation notes.** `AlertDialogCancel.razor` uses `HasButton` to distinguish a library Button from a component icon. Explicit `AsChild` bypasses detection. Use only a label or one trigger-aware TrBlazeUI `Button`, never a native button or link. Blazor offers no stable public query for a fragment's component types. BL0006 is suppressed only while inspecting render frames and restored immediately. Check this code after Blazor upgrades with the five keyboard cases in `studio-case.spec.ts`. The host loads `js/theme-mode-init.js` before CSS. `code-editor.js` observes the textarea's size and synchronizes the line-number gutter on resize and scroll. `positioning.js` and `element-utils.js` apply the same vertical overlap option on the normal and fallback paths. In the fallback, `placeUnderAnchor` always clamps horizontal position and matches the trigger width only on request, before measuring the panel.
**Verification status:** ✅ **RUNTIME-VERIFIED.** On **2026-10-07** the anonymous demo visitor drove the 11 screens of the Chatur controls (§3, Chatur screens) at 1366 and 390 wide: all render, 0 console errors, 0 sideways scroll. Before that, the visitor drove the 8 screens changed by the TfLens passes on **2026-09-13** at 1366 and 390 wide, plus the phone menu at 390: all render, 0 console errors, 0 sideways scroll (screenshots in §6.3). Acceptance suite 33/33; Release build **0 warnings / 0 errors**. Earlier screens were last runtime-verified on 2026-08-25.

> **What this document is.** The screen-by-screen, as-built map a developer uses to chase a bug or catch AI-hallucinated code. TrBlazeUI is a **component library with a demo application** and has **no database, no API, no stored procedures, and no auth** — so the usual *page → service → data-access → proc* lineage collapses to **demo page → demo-shared composition → library component → primitive → JS interop / service**. There is exactly one role: the **anonymous demo visitor**.

## Table of Contents

1. [Roles & navigation](#roles-navigation)
2. [App shell & shared services](#app-shell-shared-services)
3. [Screen map](#screen-map)
4. [Library lineage — how a styled component resolves](#library-lineage-how-a-styled-component-resolves)
5. [Known issues](#known-issues)
6. [Runtime screenshots](#runtime-screenshots)

## 1. Roles & navigation

- **Role:** Anonymous demo visitor (no login). One sidebar navigation drives the whole app.
- **Hosts:** `Demo.Server` (5183/7172), `Demo.Wasm` (5184/7173), `Demo.Auto` (5185/7174) — all render the SAME `Demo.Shared` Razor Class Library, so the screen map below is host-independent.
- **Nav source:** `demos/TrBlazeUI.Demo.Shared/Shared/MainLayout.razor` (+ `.razor.cs`), with `HorizontalNav.razor` / `LayoutToggle.razor` for the horizontal/vertical layout switch, `DarkModeToggle.razor` for theme, and `CommandSearch.razor` for the command palette.

```mermaid
flowchart TB
  Shell["MainLayout (sidebar + topbar)"] --> Home["/ (Index)"]
  Shell --> Arch["/architecture"]
  Shell --> GS["/getting-started"]
  Shell --> Comp["/components (83 demo pages)"]
  Shell --> Prim["/primitives (15 demos)"]
  Shell --> Charts["/charts/* (6 demos)"]
  Shell --> Icons["/icons (browser)"]
  Shell --> Theme["/ (DynamicThemeDemo)"]
  Shell --> New["/whats-new (2.1.0 release page)"]
```

## 2. App shell & shared services

| Element | File | Responsibility |
|---------|------|----------------|
| `MainLayout` | `Shared/MainLayout.razor(.cs)` | Sidebar + topbar shell; hosts `<PortalHost/>`, theme + layout toggles, command search |
| `HorizontalNav` / `LayoutToggle` | `Shared/HorizontalNav.razor`, `Shared/LayoutToggle.razor` | Switch between vertical sidebar and horizontal top nav |
| `DarkModeToggle` | `Shared/DarkModeToggle.razor` | Adds/removes `.dark` on `<html>` |
| `CommandSearch` | `Shared/CommandSearch.razor` | Command-palette page jump |
| `ThemeService` | `Services/ThemeService.cs` | Current theme + light/dark state |
| `CollapsibleStateService` | `Services/CollapsibleStateService.cs` | Sidebar/collapsible persistence (localStorage) |
| `MockDataService` | `Services/MockDataService.cs` | Sample rows/series for DataTable + Chart demos (no DB) |
| `LayoutService` | `Services/LayoutService.cs` | Horizontal/vertical layout state |

There is **no data-access layer**: demo data comes entirely from `MockDataService` held in memory. Any code path that appears to read a database, call an API, or invoke a stored proc would be hallucinated — there is none in this repo.

## 3. Screen map

Each demo page lives under `demos/TrBlazeUI.Demo.Shared/Pages/` and composes one library component family. The full set is large — **117 `.razor` pages** in total (83 component demos + 15 primitive demos + 6 chart demos + icons + 5 top-level pages + `/whats-new` + 3 `/verify-*` test harnesses); the table below maps the representative/structural screens. Every `/components/{x}` page follows the same lineage shape: **demo page → `<Library component>` → primitive (if any) → JS interop / service**.

| Screen | Route | Demo page file | Library surface exercised | Lineage notes |
|--------|-------|----------------|---------------------------|---------------|
| Home | `/` | `Pages/Index.razor` | (overview) | Confirms CSS loaded |
| Architecture | `/architecture` | `Pages/Architecture.razor` | (static content) | — |
| Getting Started | `/getting-started` | `Pages/GettingStarted.razor` | (static content + snippets) | — |
| Dynamic Theme | (page) | `Pages/DynamicThemeDemo.razor` | `ThemeService`, CSS variables | Live theme variable editing |
| Components index | `/components` | `Pages/Components/Index.razor` | grid of 83 component links | — |
| Button | `/components/button` | `Pages/Components/ButtonDemo.razor` | `Button`, `ButtonIcon` | no primitive; pure styled |
| Sidebar | `/components/sidebar` | `Pages/Components/SidebarDemo.razor` | `Sidebar` (22 parts) → `CollapsibleStateService` + `sidebar.js` | ⚠ source trips REQ-NFR-005 (IDE0031) |
| Dialog | `/components/dialog` | `Pages/Components/DialogDemo.razor` | `Dialog` → Dialog primitive → `PortalHost` + `portal.js`/`focus-trap.js` | Nested Dialog and Select surfaces are reactive inside portalled content; renders ✓ + looks-right ✓ (runtime-confirmed 2026-08-25 at 1280px and 390px). |
| Select | `/components/select` | `Pages/Components/SelectDemo.razor` | `Select` → Select primitive → `positioning.js`/`select.js` | custom dropdown (overlay-safe). ✅ **TR-003 fixed (REQ-UI-014, 2026-07-22):** trigger `<button role="combobox">` now emits a default `aria-labelledby` → the `SelectValue` span (`SelectTrigger.razor` `GetDefaultLabelledBy()`), so it has an accessible name from first render; styled `SelectTrigger` adds an `AriaLabel` param. axe `button-name` = 0. |
| DataTable | `/components/datatable` | `Pages/Components/DataTableDemo.razor` | `DataTable` → `MockDataService` | sort/filter/paginate/select; **2.0.0**: `ShowToolbar` defaults `false` (opt-in), pagination gated on `ShouldShowPagination()` = `TotalItems > PageSize`. renders ✓ + looks-right ✓ (runtime-confirmed 2026-07-21, 40 rows real data) |
| Toolbar | `/components/toolbar` | `Pages/Components/ToolbarDemo.razor` | `Toolbar`/`ToolbarGroup`/`ToolbarButton`/`ToolbarToggleButton`/`ToolbarSeparator` | composes Button/DropdownMenu |
| RichTextEditor | `/components/rich-text-editor` | `Pages/Components/RichTextEditorDemo.razor` | `RichTextEditor` → `quill-interop.js` + HtmlSanitizer | sanitized HTML output |
| MarkdownEditor | `/components/markdown-editor` | `Pages/Components/MarkdownEditorDemo.razor` | `MarkdownEditor` → Markdig + `markdown-editor.js` | live preview |
| Primitives index | `/primitives` | `Pages/Primitives/Index.razor` | 15 headless-primitive demos | unstyled behavior + ARIA |
| Charts | `/charts/{area,bar,line,pie,radar,radial}` | `Pages/Charts/*ChartDemo.razor` | `Chart` → Blazor-ApexCharts → `MockDataService` | 6 types |
| Icons | `/icons` | `Pages/Icons/*` | `LucideIcon` / `HeroIcon` / `FeatherIcon` → `*IconData` → `IconDataFile.ReadMap` (embedded `Data/*.tsv`) | colours stripped by `IconDataFile.RemoveAttribute`, cached per icon; guard `tests/verify/tools/IconDataCheck` (REQ-UI-092) |
| What's new | `/whats-new` | `Pages/WhatsNew.razor` | live 2.1.0 examples (splatting, utility scale, retuned tokens) | release page added in 2.1.0. renders ✓ (2026-08-11) |
| Verify harnesses | `/verify-techieblog`, `/verify-ui016`, `/verify-ui014` | `Pages/VerifyTechieBlog.razor`, `VerifyUi016.razor`, `VerifyUi014.razor` | fixture pages driven by the matching `tests/verify/*.spec.js` | **not consumer-facing**; `/verify-techieblog` renders ✓ + looks-right ✓ (runtime-confirmed 2026-08-25, 76/76 checks). |

### 2.1.0 screens (added / changed by REQ-UI-017 — all runtime-verified 2026-08-11)

| Screen | Route | Demo page file | Library surface exercised | Lineage notes |
|--------|-------|----------------|---------------------------|---------------|
| Prose | `/components/prose` | `Pages/Components/ProseDemo.razor` | `Prose` | typographic wrapper for rendered markdown/HTML; wide tables scroll inside themselves (0px page overflow @390) |
| Stat | `/components/stat` | `Pages/Components/StatDemo.razor` | `StatTile`, `StatGroup` | pure styled; no primitive |
| Timeline | `/components/timeline` | `Pages/Components/TimelineDemo.razor` | `Timeline`, `TimelineItem` | pure styled |
| Stepper | `/components/stepper` | `Pages/Components/StepperDemo.razor` | `Stepper`, `StepperItem` | ⚠ `Current` cascades **by value** (not `IsFixed`) — that was the aria-current bug found while building this page |
| AnchorNav | `/components/anchor-nav` | `Pages/Components/AnchorNavDemo.razor` | `AnchorNav` → JS interop | in-page nav with scrollspy |
| SortableList | `/components/sortable-list` | `Pages/Components/SortableListDemo.razor` | `SortableList` | button-driven reordering — deliberately not drag-only, so it is keyboard/SR operable |
| PasswordStrength | `/components/password-strength` | `Pages/Components/PasswordStrengthDemo.razor` | `PasswordStrength` | pure styled meter |
| CodeBlock | `/components/code-block` | `Pages/Components/CodeBlockDemo.razor` | `CodeBlock` → clipboard JS | ⚠ copy falls back to `execCommand` off a secure origin, then reports "Press Ctrl+C" — never silently no-ops |
| CenteredPanel | `/components/centered-panel` | `Pages/Components/CenteredPanelDemo.razor` | `CenteredPanel` | layout wrapper |
| Rating | `/components/rating` | `Pages/Components/RatingDemo.razor` | `Rating` | 2.1.0: options are `<button role="radio">` with roving tabindex + literal `aria-checked`; `ReadOnly` → `role="img"`; new `Focusable` |
| Tabs | `/components/tabs` | `Pages/Components/TabsDemo.razor` | `Tabs` → Tabs primitive | 2.1.0: literal `aria-selected`; `aria-controls` only when a panel exists; `TabsContent` panel stays mounted (hidden) |
| Input / Textarea | `/components/input`, `/components/textarea` | `Pages/Components/InputDemo.razor`, `TextareaDemo.razor` | `Input`, `Textarea` → `TextValueSync` | 2.1.0: DOM value / render-tree value / parent value tracked separately so the Server echo can't overwrite typing; optional `DebounceMilliseconds` |
| NavigationMenu | `/components/navigation-menu` | `Pages/Components/NavigationMenuDemo.razor` | `NavigationMenu` | 2.1.0: top-level links Tab reachable; `menuitem` semantics only inside a real `role="menu"` popup |
| Item | `/components/item` | `Pages/Components/ItemDemo.razor` | `Item`, `ItemGroup`, `ItemSeparator` | 2.1.0: `role="listitem"` inside `ItemGroup`; separator leaves the a11y tree |
| Typography | `/components/typography` | `Pages/Components/TypographyDemo.razor` | `Typography*` | 2.1.0: `Size` replaces baked-in size classes; `ClassNames.cn` is variant-aware |

### 2.0.6 screens (changed by REQ-UI-019 and REQ-UI-020, the TfLens passes — runtime-verified 2026-09-13)

| Screen | Route | Demo page file | Library surface exercised | Seen 2026-09-13 |
|--------|-------|----------------|---------------------------|-----------------|
| Bar chart | `/charts/bar` | `Pages/Charts/BarChartDemo.razor` | `BarChart` → `ChartBase` → Blazor-ApexCharts | renders at 1366 and 390 |
| Badge | `/components/badge` | `Pages/Components/BadgeDemo.razor` | `Badge` (`As`, `Wrap`, `Truncate`) → `ClassNames.cn` → `TailwindMerge` | renders at 1366 and 390 |
| Select | `/components/select` | `Pages/Components/SelectDemo.razor` | `Select` → `Primitives.Select.SelectContent` | renders; leaving the page logs no server error |
| NativeSelect | `/components/native-select` | `Pages/Components/NativeSelectDemo.razor` | `NativeSelect` → `TailwindMerge.IsValidClassName` (chevron class) | renders with its arrow |
| AlertDialog | `/components/alert-dialog` | `Pages/Components/AlertDialogDemo.razor` | `AlertDialog` → Dialog primitive (`CloseOnEscape`, `Modal`) | renders at 1366 and 390 |
| DataTable | `/components/datatable` | `Pages/Components/DataTableDemo.razor` | `DataTable` (`ShowPagination`, `SearchText`, `ShowColumnChooser`), `DataTableColumn.Align` | renders at 1366 and 390 |
| Phone menu | `/` at 390 | `Shared/MainLayout.razor` | `SidebarProvider` → `--sidebar-width-mobile` | renders, 288px wide |
| TfLens harness 2 | `/verify-tflens-2` | `Pages/VerifyTfLens2.razor` | fixture for `tests/verify/ui-tflens-2.spec.js` (TR-028…TR-035) | renders; **not consumer-facing** |
| TfLens harness 3 | `/verify-tflens-3` | `Pages/VerifyTfLens3.razor` | fixture for `tests/verify/ui-tflens-3.spec.js` (TR-036…TR-038) | renders; ⚠ badge matrix overlaps at 1280 (§5); **not consumer-facing** |

Call chain (chart data labels): `BarChart.razor.cs` `OnParametersSet` → `ChartBase.CreateBaseOptions` → `ChartBase.FinalizeOptions` → `BarChart.razor` built-in `ApexPointSeries ShowDataLabels="@DefaultShowDataLabels"` → Blazor-ApexCharts.

Call chain (badge classes): `Badge.razor.cs` `CssClass` → `ClassNames.cn` → `TailwindMerge.Merge` → `ComputeBaseUtilityGroup`.

**Where to break**

| File:line | Function | Watch | It should hold |
|---|---|---|---|
| `src/TrBlazeUI.Components/Components/Chart/Core/ChartBase.cs:366` | `CreateBaseOptions` | `options.DataLabels.Enabled` | `true` whenever `ShowDataLabels` is `true` (set at line 412) |
| `src/TrBlazeUI.Components/Components/Chart/Core/ChartBase.cs:434` | `FinalizeOptions` | `DefaultShowDataLabels` (declared line 296) | the final label switch, after `OptionsConfigurator` (line 144) and `Options` (line 126) |
| `src/TrBlazeUI.Components/Components/Chart/Types/BarChart.razor:31` | built-in series markup | `ShowDataLabels` on `ApexPointSeries` | the same value as `DefaultShowDataLabels`; the five sibling chart types carry the same line |
| `src/TrBlazeUI.Components/Components/Chart/Core/ChartContainer.razor.cs:57` | `Bare` parameter | `Bare` | `true` drops the card border, shadow and padding |
| `src/TrBlazeUI.Components/Utilities/TailwindMerge.cs:401` | `ComputeBaseUtilityGroup` | return value for `text-ellipsis` | `"text-overflow"` (table entry line 112), never `"text-color"` (colour check line 434) |
| `src/TrBlazeUI.Components/Utilities/TailwindMerge.cs:218` | `IsValidClassName` | result for `bg-[url('data:image/svg+xml;…')]` | `true`; only executable payloads return `false` |
| `src/TrBlazeUI.Components/Components/Badge/Badge.razor.cs:143` | `CssClass` | the merged class string | the variant's text colour **and** the overflow classes from `OverflowClass` (line 128) |
| `src/TrBlazeUI.Components/Components/Badge/Badge.razor.cs:81` | `As` parameter | `As` | `"span"` unless the caller asked for `"div"` |
| `src/TrBlazeUI.Primitives/Primitives/Select/SelectContent.razor:294` | `DisposeAsync` | a `JSDisconnectedException` | caught at lines 313 and 325, never logged as unhandled |
| `src/TrBlazeUI.Components/Components/DataTable/DataTable.razor.cs:211` | `SearchText` parameter | `SearchText` | the text the page's own filter box holds; `ShowColumnChooser` at line 228 |
| `src/TrBlazeUI.Components/Components/Collapsible/CollapsibleTrigger.razor.cs:64` | `Class` parameter | `Class` | lands on the rendered `<button>` |
| `DataTableColumn.Align` | `{unresolved — the parameter was not found under that name in DataTable/*.cs; the column behaviour itself is runtime-verified by req-ui-020.spec.ts TR-031}` | — | — |
| `SidebarProvider` width parameters | `{unresolved — Width/MobileWidth/IconWidth not found under those names in SidebarProvider.razor.cs; the 288px phone menu is runtime-verified}` | — | — |

### Chatur screens (Chatur — REQ-UI-021…REQ-UI-032 — runtime-verified 2026-10-07)

| Screen | Route | Demo page file | Library surface exercised | Seen 2026-10-07 |
|--------|-------|----------------|---------------------------|-----------------|
| Code Editor | `/components/code-editor` | `Pages/Components/CodeEditorDemo.razor` | `CodeEditor`, `EditorTabs` (`TabAttributes`, `CloseContent`) | renders at 1366 and 390; tabs carry `tab-program-cs` etc.; the second strip draws a text × close mark |
| Chat | `/components/chat` | `Pages/Components/ChatDemo.razor` | `ChatThread` → `ScrollArea StickToEnd`; `ChatMessage` → `Typing`; `ChatComposer` → `Textarea` + `chat-composer.js` | renders at 1280 and 390; Enter sends, Shift+Enter adds a line (req-ui-045.spec.ts) |
| Dialog (Select inside) | `/components/dialog` | `Pages/Components/DialogDemo.razor` | `SelectContent` → `FloatingPortal` (inline when nested) → `positioning.js`, `element-utils.js placeUnderAnchor` | renders at 1280 and 390; with select.js blocked or computePosition failing the page keeps answering (req-ui-044.spec.ts) |
| Table | `/components/table` | `Pages/Components/TableDemo.razor` | `Table` family (`Components/Table/`) | renders at 1280 and 390; plain markup, no record type |
| Stepper | `/components/stepper` | `Pages/Components/StepperDemo.razor` | `StepperItem` (`Status`, `Trailing`, `Icon`) | renders at 1366 and 390 |
| Menubar (2026-11-05) | `/components/menubar` | `Pages/Components/MenubarDemo.razor` | `MenubarSub`/`MenubarSubTrigger`/`MenubarSubContent`, three levels; disabled `MenubarItem`/`MenubarCheckboxItem` (Chatur TR-020, TR-021); `MenubarSub` registered in the parent `MenuLevel` in document order (Chatur TR-023); `SubmenuPlacer` + `submenu.js fit` pull-back (Chatur TR-024) | 1280: each level opens on the right; 390: the third level flips left, and File ▸ Recent folders is pulled back inside the window (req-ui-063.spec.ts) |
| TrStudio harness (2026-11-05) | `/verify-trstudio` | `Pages/VerifyTrStudio.razor` | `DataTable`, `Alert`, `Badge`, `FieldError`, `Checkbox`, `Switch` (uncontrolled and gated) with `data-testid` splatted; rebuilt from `ui-trstudio.spec.js` after the page went missing | 14/14 checks at 1280 and 390 (REQ-UI-015) |
| Dropdown Menu (2026-10-13) | `/components/dropdown-menu` | `Pages/Components/DropdownMenuDemo.razor` | `DropdownMenuSub`/`…SubTrigger`/`…SubContent`, two levels, keyboard through `keyboard-nav.js` | renders at 1280; ArrowRight, Escape and ArrowLeft move one level |
| Context Menu (2026-10-13) | `/components/context-menu` | `Pages/Components/ContextMenuDemo.razor` | `ContextMenuSub`/`…SubTrigger`/`…SubContent`; a disabled `ContextMenuItem` | renders at 1280; hover and keyboard open the list |
| Badge | `/components/badge` | `Pages/Components/BadgeDemo.razor` | `Badge` (`Danger`) → `ClassNames.cn` → `TailwindMerge` | renders at 1366 and 390 |
| Switch | `/components/switch` | `Pages/Components/SwitchDemo.razor` | `Switch` (`Outlined`, 2.1.2) | renders at 1366 and 390 |
| Toggle Group | `/components/toggle-group` | `Pages/Components/ToggleGroupDemo.razor` | `ToggleGroup` (`Joined` 2.0.8, `OnVariant` 2.1.0) | renders at 1366 and 390 |
| DataTable | `/components/datatable` | `Pages/Components/DataTableDemo.razor` | `DataTable` (`RowAttributes`/`HeaderRowAttributes`/`SelectAllAttributes` 2.1.0, `SelectedCount` 2.0.9), `DataTableColumn.HideBelow` (after 2.1.4, Chatur TR-019, section `req-ui-046`) | renders at 1366 and 390; at 390 the `req-ui-046-table` grid shows Name and Status only, at 700 Email returns, at 1280 all four |
| Button | `/components/button` | `Pages/Components/ButtonDemo.razor` | `Button` (`border-0` on every variant but Outline, after 2.1.6, Lekhak TR-006) | renders at 1280; under a host `button { border }` rule in `trblazeui-host`, filled buttons 0px, Outline 1px in `--input` |
| Sidebar | `/components/sidebar` | `Pages/Components/SidebarDemo.razor` | `--sidebar-width*` from `trblazeui.css` `:where(:root)` only (after 2.1.6, Lekhak TR-004) | renders at 1280; sidebar 256px; a host `html { --sidebar-width }` wins |
| Sidebar active item (2026-10-29) | `/verify-tr076` | `Pages/VerifyTr076.razor` | `SidebarMenuButton`, `SidebarMenuSubButton` → `data-active="true"/"false"` + NavLink `ActiveClass` for `Href`+`Match` (after 2.2.0, TechieBlog TR-076) | renders at 1280 in light and dark; each active item's background differs from its inactive neighbour's; `aria-current="page"` kept (req-ui-059.spec.ts) |
| Select re-render with an unmatched value (2026-11-02) | `/verify-tr077` | `Pages/VerifyTr077.razor` | `SelectValue` → `ISelectValueDisplay` (`Primitives/Select/ISelectValueDisplay.cs`) → `SelectContext<TValue>.ResolveDisplayText()`, a typed lookup in place of the `dynamic` one (after 2.2.1, TechieBlog TR-077) | a `string` Select bound to `""` and an `int` Select bound to 9 keep their placeholders through typing, button re-renders and an open/close; no `RuntimeBinderException`, no error bar (req-ui-061.spec.ts) |
| Field focus ring and label gap (2026-11-02) | `/verify-chatur-tr022` | `Pages/VerifyTr022Chatur.razor` | `Input.CssClass` and `SelectTrigger.CssClass` (no `ring-offset-2`), `Label` → `data-slot="label"` + the `[data-slot=label] + *` rule in `wwwroot/css/trblazeui-input.css`, `px-2.5` on menu items/labels and `SubmenuPlacer.TriggerClasses` (after 2.2.1, Chatur TR-022) | in a Dialog at 1280 and 390: ring offset 0, band 2–3px, label gap 10px, `grid gap-2` pair stays 8px, menu items 10px across (req-ui-062.spec.ts) |
| InputGroup (2026-10-15) | `/components/input-group` | `Pages/Components/InputGroupDemo.razor` | `InputGroupButton` → `Button` (one `<button>`; unmatched attributes forwarded after 2.1.7, Lekhak TR-007), section `ig-reference-example` | renders at 1280 in light and dark; no `button button` on the page; Go carries `ig-reference-go`, `title` and `aria-label` (req-ui-052.spec.ts) |
| Tree View | `/components/tree-view` | `Pages/Components/TreeViewDemo.razor` | `TreeView`, `TreeItem` (2.0.8) | renders at 1366 and 390 |
| Diff View | `/components/diff-view` | `Pages/Components/DiffViewDemo.razor` | `DiffView`, `TextDiff` (2.0.8) | renders at 1366 and 390 |
| Log View | `/components/log-view` | `Pages/Components/LogViewDemo.razor` | `LogView` (2.0.9) | renders at 1366 and 390 |
| Nav List | `/components/nav-list` | `Pages/Components/NavListDemo.razor` | `NavList<TItem>` (2.0.9) | renders at 1366 and 390 |
| Typing | `/components/typing` | `Pages/Components/TypingDemo.razor` | `Typing` (2.0.9) | renders at 1366 and 390 |

Call chain (tab attributes): `EditorTabs.razor` `@foreach` over `Items` → `TabAttributes(vItem)` → `SplitTabAttributes` → `class` merged through `ClassNames.cn`, the rest splatted on the tab's `<li>`.

Call chain (Select inside a Dialog, Sevak TR-041): `SelectContent.razor` (Primitives) `OnAfterRenderAsync` → `import select.js` inside try/catch → `FloatingPortal.razor` `OnAfterRenderAsync` → portal ready or timeout → timeout sets `objUseInlineFallback` + `objPendingInlineSetup`, re-renders inline → `SetupAsync` → `SetupPositioningAsync`; its catch → `PlaceUnderAnchorAsync` → `element-utils.js placeUnderAnchor`.

Call chain (close mark): `EditorTabs.razor` close `<button data-slot="editor-tab-close">` → `CloseContent` when set, else the built-in 12px svg; the button's `aria-label`, classes and `@onclick` are outside the branch, so they never change.

Call chain (column hidden below a width, Chatur TR-019): `DataTableColumn.HideBelow` → `HideBelowClass` (`hidden sm:table-cell` … `hidden xl:table-cell`, written in full so the Tailwind scan of the file puts each variant in `trblazeui.css`) → `DataTable.RegisterColumn` copies it to `ColumnData.HideBelowClass` → `DataTable.razor` merges it last through `ClassNames.cn` on the header cell and on every body cell.

Call chain (host CSS, Lekhak TR-002/TR-004): `App.razor` / `index.html` `<head>` links `_content/TrBlazeUI.Components/trblazeui-layers.css` **first** (it fixes the layer order `properties, theme, base, trblazeui-host, components, utilities` before the demo's own Tailwind-built `app.css` and `trblazeui.css` name theirs) → host CSS in `trblazeui-host` → Preflight (`base`) loses to it, `components`/`utilities` win over it. The sidebar width tokens come only from `trblazeui-input.css` `:where(:root)`; the demo's `app-input.css` no longer repeats them.

Call chain (submenu, Chatur TR-020, TR-023, TR-024): `MenubarSubTrigger` hover/click → `MenubarSub.Open` → the parent list's `MenuLevel.SetOpenSub(this)` → `OpenSubChanged` → every sibling `MenubarSub` re-renders → `MenubarSubContent` draws its list → `OnAfterRenderAsync` → `SubmenuPlacer.FitAsync` (`submenu.js` `fit`: `data-side="left"` when the right has no room; when neither side has, a `SubmenuPlacement.Offset` that `SubmenuPlacer.Style` turns into `left: calc(100% - Npx)` or `right: …` on the list, plus a `MaxWidth` for a list wider than the window — TR-024). Keyboard: ArrowRight reaches `MenubarContent`/`MenubarSubContent.HandleKeyDown`, which opens the focused `MenubarSub`'s `Trigger` (`OpenFromKeyboard` → `OpenAndFocusFirst`); ArrowLeft/Escape in a `…SubContent` → `MenubarSub.CloseAndFocusTriggerAsync`. The parent list holds the `MenubarSub` (an `IMenubarItem` that answers for its row), registered in `MenubarSub.OnInitialized`, which runs in document order with the sibling `MenubarItem`s; the `MenubarSubTrigger` inside it initialises only after every sibling, which is why it used to come last (TR-023). Items find their list through the `MenubarLevel` cascade, else the menu's own `Level`. `ContextMenu…` still registers its `ContextMenuSubTrigger` (same shape, `ContextMenuLevel` cascade, not yet moved); `DropdownMenu…` tracks only the open submenu (`DropdownMenuLevel`) and moves focus with `keyboard-nav.js`, which counts only the rows whose nearest `role="menu"` is the list.

Call chain (disabled menu item, Chatur TR-021): `MenubarItem`/`MenubarCheckboxItem`/`ContextMenuItem` `Disabled` → `aria-disabled="true"` + `data-disabled` on the row, beside the existing `pointer-events-none opacity-50`.

Call chain (input-group button, Lekhak TR-007): `InputGroupButton.razor` → one `<Button>` with `CssClass` (`!border-0 !shadow-none !h-auto !text-sm`) and `@attributes="AdditionalAttributes"` → `Button.razor` `<button … @attributes>`. It is the button, so a `<Button>` inside it nests two; inside `DropdownMenuTrigger AsChild` it picks up the trigger's `TriggerContext` through `Button`.

Call chain (step icon): `StepperItem.razor` marker `<span data-slot="stepper-item-marker">` → `Icon` when set, else `MarkerText` → `MarkerCssClass` adds `[&_svg]:size-4`.

Call chain (badge colour): `Badge.razor.cs` `CssClass` → `ClassNames.cn` → `TailwindMerge.Merge` → `ComputeBaseUtilityGroup` → `TextColorRegex` (hyphenated colours are one group).

**Where to break**

| File:line | Function | Watch | It should hold |
|---|---|---|---|
| `src/TrBlazeUI.Components/Components/CodeEditor/EditorTabs.razor:26` | tab loop | `vTab` | the caller's attributes for this tab, with `class` split out |
| `src/TrBlazeUI.Components/Components/CodeEditor/EditorTabs.razor:231` | `SplitTabAttributes` | `vCssClass`, `vRest` | the `class` entry alone, then every other entry |
| `src/TrBlazeUI.Components/Components/CodeEditor/EditorTabs.razor:54` | close button markup | `CloseContent` | non-null draws the caller's content and no svg; the `aria-label` beside it is unchanged either way |
| `src/TrBlazeUI.Components/Components/CodeEditor/EditorTabs.razor:178` | `CloseContent` parameter | `CloseContent` | `null` unless the caller gave `<CloseContent>` |
| `src/TrBlazeUI.Components/Components/Stepper/StepperItem.razor:18` | marker markup | `Icon` | non-null draws the icon and no glyph text |
| `src/TrBlazeUI.Components/Components/Stepper/StepperItem.razor:173` | `MarkerCssClass` | the class string | `[&_svg]:size-4 [&_svg]:shrink-0` only when `Icon` is set |
| `src/TrBlazeUI.Components/Components/Badge/Badge.razor.cs:165` | `CssClass` (Danger arm) | the variant classes | `border-alert-danger/30 bg-alert-danger-bg text-alert-danger-foreground` |
| `src/TrBlazeUI.Components/Components/Button/Button.razor.cs:212` | `CssClass` (variant arm) | the variant classes | `border-0 …` for every variant but Outline, which carries `border border-input` |
| `src/TrBlazeUI.Components/wwwroot/trblazeui-layers.css:17` | the one `@layer` statement | the declared order | the shipped `trblazeui.css` layers with `trblazeui-host` after `base`; `req-lekhak.spec.ts` compares the two |
| `src/TrBlazeUI.Components/Utilities/TailwindMerge.cs:462` | `ComputeBaseUtilityGroup` | return value for `text-secondary-foreground` | `"text-color"`, so a later `text-destructive` replaces it |
| `src/TrBlazeUI.Components/Utilities/TailwindMerge.cs:429` | `ComputeBaseUtilityGroup` | return value for `text-sm/6` | `"font-size"`, never `"text-color"` |
| `src/TrBlazeUI.Components/Components/Switch/Switch.razor.cs:124` | `Outlined` parameter | `Outlined` | `true` gives an off switch a muted track and a border in `--border` |
| `src/TrBlazeUI.Components/Components/Toggle/ToggleGroup.razor:62` | `OnVariant` parameter | `OnVariant` | `Accent` unless the caller chose `Card` or `Primary` |
| `src/TrBlazeUI.Components/Components/DataTable/DataTableColumn.razor.cs:188` | `HideBelowClass` | the class string | `null` unless `HideBelow` is set; else `hidden` plus the one `<bp>:table-cell` variant |
| `src/TrBlazeUI.Components/Components/DataTable/DataTable.razor:142` | header cell markup | `column.HideBelowClass` | the same string on the `<th>` as on that column's `<td>` at line 192 |
| `src/TrBlazeUI.Components/Components/DataTable/DataTable.razor.cs:368` | `RowAttributes` parameter | the function's result per row | the row's own attributes, `class` merged |
| `src/TrBlazeUI.Components/Utilities/MenuLevel.cs:45` | `SetOpenSub` | `OpenSub` | the one open submenu of this list, or `null`; a sibling opening replaces it |
| `src/TrBlazeUI.Components/Utilities/MenuLevel.cs:85` | `Move` | `FocusedIndex` | the index of the row the arrow key moved to, disabled rows skipped |
| `src/TrBlazeUI.Components/Components/Menubar/MenubarContent.razor:107` | `HandleKeyDown` ArrowRight | `Menu.Level.Focused` | a `MenubarSub` with an enabled `Trigger` opens its list; anything else moves to the next menu |
| `src/TrBlazeUI.Components/Components/Menubar/MenubarSub.razor:62` | `OnInitialized` | `objHostLevel.Items` | the submenu is appended in document order among its sibling `MenubarItem`s (TR-023) |
| `src/TrBlazeUI.Components/Components/Menubar/MenubarSubContent.razor:85` | `OnAfterRenderAsync` | `Sub.TakeFocusFirst()` | `true` once after a keyboard open, then the first enabled row has the focus |
| `src/TrBlazeUI.Components/Components/Menubar/MenubarSub.razor:86` | `CloseAndFocusTriggerAsync` | `Trigger` | the row that opened the list; it gets the focus back |
| `src/TrBlazeUI.Components/wwwroot/js/submenu.js:19` | `fit` | return value | `side` is `"left"` only when the list runs past the window's right edge; `offset` is non-zero only when neither side has room (TR-024) |
| `src/TrBlazeUI.Components/Utilities/SubmenuPlacer.cs:79` | `Style` | return value | `null` when the list fits; else the `left`/`right` pull-back and any `max-width`, with the caller's `style` after them |
| `src/TrBlazeUI.Primitives/wwwroot/js/primitives/keyboard-nav.js:36` | `getMenuItemsInDomOrder` | `menu` | the list being navigated; rows of an open submenu inside it are not counted |
| `src/TrBlazeUI.Components/Components/Menubar/MenubarItem.razor:9` | row markup | `aria-disabled` | `"true"` when `Disabled`, absent otherwise |
| `src/TrBlazeUI.Components/Components/InputGroup/InputGroupButton.razor:14` | `@attributes` on the inner `Button` | `AdditionalAttributes` | the caller's `title`, `data-testid`, `aria-*`; they land on the one `<button>` |
| `demos/TrBlazeUI.Demo.Shared/Pages/Components/InputGroupDemo.razor:465` | `RunSearch` | `objLastSearch` | the text typed in the reference example's input after Go is pressed |

Screenshots: `screenshots/TrBlazeUI/code-editor.png`, `stepper.png`, `badge.png` and their `-mobile` versions (§6).

_(The remaining ~68 component demos and ~14 primitive demos follow the identical lineage shape; they are enumerated in the demo `Pages/Components/` and `Pages/Primitives/` folders and indexed in the BRD §9 feature catalog.)_

### Consumer feedback of 19 Nov 2026 (REQ-UI-069…REQ-UI-078 — runtime-verified 2026-11-19)

| Screen | Route | Demo page file | Library surface exercised | Seen 2026-11-19 |
|--------|-------|----------------|---------------------------|-----------------|
| DatePicker (Sevak TR-050) | `/components/date-picker` | `Pages/Components/DatePickerDemo.razor` | `DatePicker` → styled `Popover` → `Primitives.Popover.PopoverTrigger` (`AsChild` toggle, Escape on the trigger) and `PopoverContent` (Escape → `FocusTriggerAsync`) | at 1280 and 390 Escape closes from the button and from inside, a second click closes, focus returns (req-ui-069.spec.ts) |
| Badge class change (TrStudio TR-016) | `/verify-trstudio-tr016` | `Pages/VerifyTrStudioTr016.razor` | `Badge.CssClass` (computed each render) | class and colour follow both ways; not reproduced (req-ui-070.spec.ts) |
| Column header explained (TfLens TR-041) | `/verify-tflens-tr041` | `Pages/VerifyTfLensTr041.razor` | `DataTableColumn.HeaderTitle`, `HeaderTemplate` → `ColumnData` → `DataTable.razor` header cell | `title` on the cell, sortable column still sorts, Tooltip opens (req-ui-071.spec.ts) |
| Grid centring (Chatur TR-027) | — (stylesheet) | — | `wwwroot/css/trblazeui-input.css` `@source inline` `place-*`, `justify-self-*` → `wwwroot/trblazeui.css` | the bundle alone centres an icon in its tile (req-ui-072.spec.ts) |
| Log count (Chatur, owner) | `/verify-chatur-log-count` | `Pages/VerifyChaturLogCount.razor` | `LogView` `OnParametersSet` (withdraws `objAnnouncement`) → `ScheduleAnnouncement` → `AnnounceWhenQuietAsync` | no stated count differs from the lines shown, while streaming or after (req-ui-073.spec.ts) |
| Wide Select list (Chatur TR-026) | `/verify-chatur-tr026` | `Pages/VerifyChaturTr026.razor` | styled `SelectContent.MatchTriggerWidth` → `Primitives.Select.SelectContent.MinTriggerWidth` → `FloatingPortal.MinAnchorWidth` → `positioning.js` `minReferenceWidth` | 1280 and 390: list ~200 px for a 160 px button, no option wraps; the default still matches (req-ui-074.spec.ts) |
| Sidebar phone mode (TrStudio TR-015) | any page (`MainLayout`) | `Shared/MainLayout.razor` | `SidebarProvider` → `wwwroot/js/sidebar.js` `setupMobileDetection` (`matchMedia`) → `OnMobileChange` | with `innerWidth` made late, 1280 → 390 → 1280 switches each time (req-ui-075.spec.ts) |
| Submenu re-placed (Chatur TR-025) | `/verify-chatur-tr025` | `Pages/VerifyChaturTr025.razor` | `MenubarSubContent.OnAfterRenderAsync` → `SubmenuPlacer.FitAsync` every render → `submenu.js` `fit` + `naturalWidth` → `SubmenuPlacer.IsSame` | rows arriving after it opened keep 8 px at 390 (req-ui-076.spec.ts) |
| Calendar marks (MyDiary TR-001) | `/verify-mydiary-tr001` | `Pages/VerifyMyDiaryTr001.razor` | `Calendar.MarkedDates`, `MarkedLabel`, `MarkClass`; `OnParametersSet` → `ShouldRender` | dots on 3, 10, 19; a mark and a `Class` added later both show (req-ui-077.spec.ts) |
| Combobox `Id` in a Dialog (Sevak TR-042) | `/verify-sevak-tr042` | `Pages/VerifySevakTr042.razor` | `Combobox` (`Id` parameter, case-insensitive `id`) inside `DialogContent` | both ids reach the page, now on the buttons, no error (req-ui-078.spec.ts) |

Call chain (Escape and second click, Sevak TR-050): `Button.HandleKeyDown` → `TriggerContext.OnKeyDown` = `PopoverTrigger.HandleKeyDownAsync` (`src/TrBlazeUI.Primitives/Primitives/Popover/PopoverTrigger.razor:142`) → `PopoverContext.Close` when open and `PopoverContext.CloseOnEscape` (set by `PopoverContent.OnParametersSet`). A click → `Button` → `TriggerContext.Toggle` (`PopoverTrigger.razor:83`) → `Close` when open, else `Open`. Escape inside the content → `PopoverContent.HandleKeyDown` → `Close` → `FocusTriggerAsync` (`PopoverContent.razor:255`) → `PopoverState.TriggerElement.FocusAsync`.

Call chain (log count): `LogView.OnParametersSet` appends the new lines, sets `objAnnouncement = null` in the same render, → `ScheduleAnnouncement` (one waiter, `objFirstUnstatedTicks`) → `AnnounceWhenQuietAsync` (`LogView.razor:501`): `Task.Delay(1500)` until the stamp holds still or 3000 ms have passed → `InvokeAsync` → `objAnnouncement = BuildSummary()` (`:527`) and `objIsAnnouncePending = false`, both on the dispatcher.

Call chain (submenu re-placed, Chatur TR-025): any render of an open `MenubarSubContent` → `OnAfterRenderAsync` → `SubmenuPlacer.FitAsync` → `submenu.js` `fit` (`:19`), which reads `naturalWidth` (`:56`: inline `left`/`right`/`max-width` lifted for one layout read) and the parent row's box → `SubmenuPlacer.IsSame` (`MenubarSubContent.razor:81`) → `StateHasChanged` only when the place changed. `DropdownMenuSubContent` and `ContextMenuSubContent` follow the same lines.

Where to break: `PopoverTrigger.razor:142`, `LogView.razor:527`, `submenu.js:19`, `sidebar.js:64`, `positioning.js:160`, `Calendar.razor:698`, `DataTable.razor:147`.

### Consumer feedback of 21 Nov 2026 (REQ-UI-084…REQ-UI-087 — AstroLyfe TR-016, TR-019, TR-021, TR-022)

| Screen | Route | Demo page file | Library surface exercised | Seen 2026-11-21 |
|--------|-------|----------------|---------------------------|-----------------|
| Select item with `Text` only (TR-016) | `/verify-astrolyfe` | `Pages/VerifyAstroLyfe.razor` | styled `SelectItem.razor` (`ChildContent ?? GetDisplayText()`) → primitive `SelectItem` `TextValue` → `SelectContext.RegisterItem` → `SelectValue.GetSelectedText` | closed trigger "KP", open list "KP" and "New KP" (req-ui-084.spec.ts, REQ-UI-084) |
| Combobox `Id` on its button (TR-021) | `/verify-astrolyfe` | same | `Combobox.Id` → `TriggerAttributes` → styled `PopoverTrigger` `AdditionalAttributes` → primitive `PopoverTrigger.OnParametersSet` sets `PopoverContext.CustomTriggerId` → `TriggerId` (used by `onClickOutsideByIds`) | `button#pick-chart[role=combobox]`; click elsewhere and Escape close it (REQ-UI-085) |
| Select in a modal Dialog (TR-022) | `/verify-astrolyfe` | same | `SelectContent` → `FloatingPortal` `InlineWhenNested` inside `DialogContent` | list opens above the dialog, choice kept (REQ-UI-086; no code change) |
| FileUpload `DropzoneContent` (TR-019) | `/verify-astrolyfe` | same | `FileUpload.razor` renders `DropzoneContent` instead of the default text; reference section "FileUpload" | app text drawn, reference names the parameter (REQ-UI-087) |

- **⚠ Behaviour change (TR-021).** `Combobox.Id` used to be private and a caller's `Id`/`id` was splatted onto the wrapper `<div>`; it is now a `[Parameter]` written on the trigger button. Any code that selected the wrapper by that id (CSS, a test, a script) must change. A primitive `PopoverTrigger` that carries an `id` also reports it through `PopoverContext.CustomTriggerId`, so click-outside still knows the trigger.
- **Never remove `CustomTriggerId`:** the click-outside handler excludes the trigger by id; an id the button carries but the context does not know makes a click on the trigger count as outside.

### Consumer feedback of 7 Dec 2026 (REQ-UI-101…REQ-UI-105)

`/verify-dec07`, `req-ui-101.spec.ts`.

| What | Code path | Check |
|---|---|---|
| Caller-sorted rows (TR-032) | header click → `TableHeaderCell` → `SortingState.ToggleSort` → `DataTable.HandleSortChange` → `OnSort`; `ApplySorting` returns early when `ManualSorting` | REQ-UI-101 |
| Year list (TR-029) | `Calendar.GetYears` | REQ-UI-102 |
| Disabled attributes (TR-030) | `CommandItem.razor` | REQ-UI-103 |
| Wider list (TR-031) | `Combobox.AutoWidth` → styled `PopoverContent.MinTriggerWidth` → primitive → `FloatingPortal.MinAnchorWidth` | REQ-UI-104 |
| CSS zoom (TR-023) | `positioning.js` `pageZoom` + `zoomedPlatform`; also `element-utils.js`, `match-trigger-width.js` | REQ-UI-105 |

### AstroLyfe feedback of 8 Dec 2026 (REQ-UI-005, REQ-UI-002, REQ-FN-006)

`/verify-astrolyfe-tr033` (`Pages/VerifyAstroLyfeTr033.razor`), `ui-astrolyfe-tr033.spec.ts`; renders at 1280 and 390, light and dark (smoked 2026-12-08).

| What | Code path | Where to break | Check |
|---|---|---|---|
| Empty grid keeps its header (TR-033) | `DataTable.razor:39` draws the empty state alone only when `ShowHeader` is false; otherwise the table renders and `DataTable.razor:188` draws one `datatable-empty-row` whose cell spans `EmptyRowColumnSpan` (`DataTable.razor.cs:544`: visible columns, plus the selection column) | `DataTable.razor:186` | REQ-UI-005 |
| Switch thumb stays in its track (TR-034) | `Switch.razor.cs:242` `ThumbCssClass` moves the thumb with `ml-4`/`ml-5`/`ml-7`, not `translate-x-*`: a page that also runs Tailwind v3 wrote `translate-x-*` a second time as `transform`. The harness page copies v3's rules in a `<style>` block so the clash is reproduced without the Play script | `Switch.razor.cs:247` | REQ-UI-002 |
| Shipped reference names its version (TR-035) | `TrBlazeUI.Components.csproj` target `StampAiReference` (before `_GetPackageFiles`) runs the inline task `StampNextRelease`, which writes `obj/…/TrBlazeUI-AI-Reference.md` with every "next release" replaced by `$(Version)` and packs it at `docs/` | `dotnet pack -v:d` shows the target | REQ-FN-006 (`req-fn.spec.ts`) |

### Pickers take a value on OK (REQ-UI-107…REQ-UI-109 — runtime-verified 2026-12-16)

| Screen | Route | Demo page file | Library surface exercised | Seen 2026-12-16 |
|--------|-------|----------------|---------------------------|-----------------|
| TimePicker | `/components/time-picker` | `Pages/Components/TimePickerDemo.razor` | `TimePicker.HandleOpenChanged` (draft from `Value`) → `SetDraft` (limits) → `ConfirmAsync` → `PopoverContent.CloseAsync` → `ValueChanged` | at 1280 and 390, light and dark, only OK changes the form (req-ui-107.spec.ts) |
| DatePicker | `/components/date-picker` | `Pages/Components/DatePickerDemo.razor` | `DatePicker.HandleDateSelected` (draft) → `ConfirmAsync` → `ValueChanged` | a day click keeps the calendar open; only OK changes the form (req-ui-107.spec.ts) |
| DateRangePicker | `/components/date-range-picker` | `Pages/Components/DateRangePickerDemo.razor` | `DateRangePicker.HandleOpenChanged`, `Clear` (draft) → `ApplyAsync` → `ValueChanged` | Clear and Cancel keep the range until Apply (req-ui-107.spec.ts) |

### Markdown view (REQ-UI-106)

`Prose/Markdown.razor` → `MarkdownRenderer` → `Prose`; `/verify-markdown`.

### Consumer cases — new in the next release

The anonymous visitor opened these seven Server demo pages at 1280 and 390 pixels in both themes. All rendered. The paths below start in `TrBlazeUI.Demo.Shared/Pages`; component paths start in `TrBlazeUI.Components/Components`. These examples have no back end.

**When the demo disagrees with the theme source:** the CI build skips Tailwind. A stale generated `wwwroot/css/app.css` in Demo.Shared can override the library's correct dark foreground. Rebuild that sheet from `wwwroot/css/app-input.css` with the Tailwind CLI, rebuild the demo and restart it before diagnosing `ThemeModeSelect`. `req-ui-010.spec.ts` checks contrast through the demo switch; `photo-case.spec.ts` checks persistence and live device changes.

| Page and pictures | Call chain and breakpoint | What to watch |
|---|---|---|
| `ShortFilter.razor` · `/examples/short-filter` · [desktop](screenshots/TrBlazeUI/case-shortfilter-1280.png) · [phone](screenshots/TrBlazeUI/case-shortfilter-390.png) · [950 × 546](screenshots/TrBlazeUI/case-november.png) | DatePicker → Popover → FloatingPortal → Primitives `wwwroot/js/primitives/positioning.js:206`; fallback `element-utils.js` → `placeUnderAnchor` | Flip first, shift on both axes if neither side fits. At y=180 the last row and both actions fit. `objEnd` changes only on OK. |
| `PagerCase.razor` · `/pager-case` · [desktop](screenshots/TrBlazeUI/case-pager-1280.png) · [phone](screenshots/TrBlazeUI/case-pager-390.png) | `DataTable/DataTable.razor:56,187,266` → `DataTable.razor.cs:794,735`; `Pagination/Pagination.razor:22,88` → `GoToPageAsync` | `TableAttributes` on table, `PaginationAttributes` on pager. `HeaderFilter` narrows rows without changing the sort. Selector, boundaries and number buttons update `State.CurrentPage`. |
| `PhotoCase.razor` · `/photo-case` · [desktop](screenshots/TrBlazeUI/case-photo-1280.png) · [phone](screenshots/TrBlazeUI/case-photo-390.png) | `ThemeModeSelect/ThemeModeSelect.razor:46` → `theme-mode-select.js`; `FileUpload/FileUpload.razor:289,317` → `PreviewAsync` | `objMode` follows a stored preference. Only System follows media changes. A null preview is not a refusal: check the file in `FilesChanged`. |
| `MenuCase.razor` · `/menu-case/home` · [desktop](screenshots/TrBlazeUI/case-menu-1280.png) · [phone](screenshots/TrBlazeUI/case-menu-390.png) | `ShowPlaces` → `Menubar/Menubar.razor:72`; `MarkdownEditor/MarkdownEditor.razor:138` → `PreviewTemplate` → `Prose/Markdown.razor` | Escape clears the active menu even on the trigger. Both views receive the same source and render the same heading and paragraph. |
| `MultiCase.razor` · `/verify-multi` · [desktop](screenshots/TrBlazeUI/case-multi-1280.png) · [phone](screenshots/TrBlazeUI/case-multi-390.png) | `MultiSelect/MultiSelect.razor:64` → nested FloatingPortal → `HandleToggle` → `ValuesChanged` | Watch `objColours` receive both keys inside the modal. `Id` names the trigger, not its wrapper. Remove buttons are separate. |
| `EditorCase.razor` · `/verify-editor-case` · [desktop](screenshots/TrBlazeUI/case-editor-1280.png) · [phone](screenshots/TrBlazeUI/case-editor-390.png) | `JumpAsync` → `CodeEditor/CodeEditor.razor:324`; `FlushAsync` at line 456 → `Save`; `CodeEditor/EditorTabs.razor:39,46` | The captured callback owns the pending edit. Capture the file when rendering and supply `DocumentId` for equal texts. `DirtyMarkPosition` defaults to Before. |
| `StudioCase.razor` · `/examples/controls` · [desktop](screenshots/TrBlazeUI/case-controls-1280.png) · [phone](screenshots/TrBlazeUI/case-controls-390.png) | `AlertDialog/AlertDialogCancel.razor:11` → DialogClose → OpenChanged; `Badge/Badge.razor.cs:145`; Select and DropdownMenu → `positioning.js` | A label produces an outline button, a child button keeps its handler, and `objOpen` becomes false. The Badge gap is 4 px. At CSS zoom 150% check screen coordinates before scaling back to CSS pixels. |

## 4. Library lineage — how a styled component resolves

```mermaid
flowchart LR
  Demo["Demo page (Pages/Components/XDemo.razor)"] --> Styled["Styled component (src/TrBlazeUI.Components/Components/X)"]
  Styled --> Prim["Headless primitive (src/TrBlazeUI.Primitives/Primitives/X)"]
  Styled --> CSS["trblazeui.css (Tailwind v4, pre-built)"]
  Prim --> Svc["Primitive services (Portal/Positioning/Focus/Keyboard)"]
  Prim --> JS["JS interop (portal.js, focus-trap.js, positioning.js, ...)"]
  Styled --> ThirdParty["3rd-party (ApexCharts / Quill / Markdig+HtmlSanitizer)"]
```

A reader chasing a bug starts at the demo page, drops into the styled component (`.razor` markup + `.razor.cs` logic), then into the primitive it composes (for behavior/ARIA), and finally into the relevant JS interop file or DI service. Symbols that don't resolve to a real file/component in `src/` are hallucinations — verify against the folders listed in `docs/TrBlazeUI-Architecture.md §4`.

## 5. Known issues

- **✅ FIXED 2026-11-21, after 2.2.6 — REQ-UI-084…REQ-UI-087.** AstroLyfe TR-016 (a `SelectItem` with only `Text` draws it), TR-021 (`Combobox.Id` is a parameter on the button), TR-019 (`DropzoneContent` in the reference); AstroLyfe TR-022 was already fixed and is now held by a test. **Behaviour change:** a Combobox `Id` moves from the wrapper to the button.

- **✅ FIXED 2026-11-19, in 2.2.6 (released 2026-11-19) — REQ-UI-069…REQ-UI-078.** Sevak TR-050, Chatur TR-025…TR-027 and the output strip's count, TfLens TR-041, TrStudio TR-015, MyDiary TR-001; Sevak TR-042 newly held by a test. TrStudio TR-016 not reproduced (WKWebView only). See §3 above.

- **✅ FIXED 2026-10-08, not yet released — Sevak TR-041 and TR-006 (`REQ-UI-044`, `REQ-UI-045`).** A Select inside a Dialog can no longer freeze the page: `SelectContent` catches its script import, `FloatingPortal` places the content under its anchor when positioning fails and renders inline when the portal host times out (both failures injected by `tests/verify/req-ui-044.spec.ts`). New `Chat` family (`Components/Chat/`, `wwwroot/js/chat-composer.js`), verified by `req-ui-045.spec.ts`.
- **✅ FIXED 2026-10-07, not yet released — Sevak feedback (`REQ-UI-034`…`REQ-UI-043`, `REQ-FN-011`).** `Table` family (`Components/Table/`), `ToastVariant` Success/Info/Warning + `ToastService.Warning`/`.Info`, `AlertDialogAction`/`AlertDialogCancel` `OnClick`/`PreventClose`, `Textarea.Rows`/`MaxRows`, `CardTitle`/`AlertTitle` `As` (now code components `CardTitle.cs`/`AlertTitle.cs`, since Razor cannot take an element name from a parameter), `NumericInput` always `role="spinbutton"` with invariant ARIA numbers (`Slider` too), the `NumberInput` obsolete shim, `SelectValue` placeholder when no item matches, `ToastProvider` viewport `pointer-events-none`, `HtmlSanitizer` stable 9.1.x. Verified by `tests/verify/req-ui-034.spec.ts`, `req-ui-037.spec.ts`, `req-ui-040.spec.ts` and `req-fn.spec.ts` (REQ-FN-011). Sevak filed against 1.0.7; 23 of its 34 entries were already fixed by 2.1.4 and are answered in `docs/Sevak-TrBlazeUI-Feedback.md`.
- **✅ FIXED 2026-10-07, shipped in 2.1.4 — Chatur TR-018 (`REQ-UI-033`).** `EditorTabs.CloseContent` draws the consumer's own close mark (a text `×`) in place of the svg; the button's `aria-label`, `data-slot` and click are unchanged. Verified by `tests/verify/req-ui-033.spec.ts`.
- **✅ FIXED 2026-10-07, shipped in 2.1.3 — Chatur TR-015…TR-017 (`REQ-UI-030`…`REQ-UI-032`).** `EditorTabs.TabAttributes`, `StepperItem.Icon`, `BadgeVariant.Danger`, and `cn()` grouping hyphenated text colours. ⚠ Visible effect of the last: an Outline `Toggle`/`ToggleGroupItem` hovers with `--accent-foreground` text, and a `NavList` selected row uses `--accent-foreground`. Verified by `tests/verify/req-ui-030.spec.ts` 3/3 and a class diff over all 125 demo routes.

- **⚠ DevGuide 2026-09-13 — test page layout (`REQ-UI-020`):** on `/verify-tflens-3`, `demos/TrBlazeUI.Demo.Shared/Pages/VerifyTfLens3.razor` (the TR-038 badge matrix), the default Secondary and Destructive badges hold their label on one line as designed and spill out of their 150px boxes over the Truncate column at 1280. Test page only; it ships in no package.
- **✅ FIXED 2026-09-12 and 2026-09-13, shipped in 2.0.6 — TfLens TR-028…TR-038 (`REQ-UI-020`, `REQ-UI-001`).** Chart `Options`/`OptionsConfigurator`/`ChartContainer.Bare`; chart data labels in the short form; `Badge.As`/`Wrap`/`Truncate`; `DataTableColumn.Align`; the `url(` class guard; `DataTable` `SearchText`/`ShowColumnChooser`; the phone sidebar width; and the circuit-teardown exception in `SelectContent` and five sibling primitives. Verified by `ui-tflens-2.spec.js` 37/37, `ui-tflens-3.spec.js` 70/70 and `req-ui-020.spec.ts`.
- **✅ RESOLVED 2026-08-31 — TfLens consumer feedback (`REQ-UI-019`), fixed and awaiting release.** Verified: Release 0/0, `ui-tflens` **44/44**, all regressions green (**166/166** executed checks). Every item below is fixed; the measurements are the *pre-fix* observations kept for the record, each followed by its post-fix measurement. Triaged from `docs/TfLens-TrBlazeUI-Feedback.md`; TfLens built against **2.0.0**, so **five entries are stale** (TR-002/003/013/020/023 — fixed by the 2.1.0 REQ-UI-017 sweep; the action is *publish/upgrade*, not re-fix) and four more are substantially fixed with a residual. **Reproduced live on the Server demo** (Release 0/0, headless Chromium):
  - **TR-009 (`REQ-UI-005`, blocker)** — `/components/datatable` "Custom Cell Templates": 500 records bound with `ShowPagination="false"` render **5 body rows and no pager**. → **Fixed:** `ShowPagination` now gates the data; the harness renders all 12 rows, no pager. `DataTable.razor.cs:409-413` slices `.Skip().Take()` unconditionally; `ShowPagination` gates only the pager chrome (`:564-567`). Any grid that turns pagination off is silently truncated to `InitialPageSize` (default 5).
  - **TR-014 (`REQ-UI-004`, blocker)** — `/components/alert-dialog`: `[role="alertdialog"]` count is **1 before Escape and 1 after**. → **Fixed:** now **1 → 0**, and the `CloseOnEscape="false"` opt-out still holds. `AlertDialogContent.razor:13-19` hard-codes `CloseOnEscape="false"` with no parameter to override. Separately, `Dialog` loses Escape after a content re-render (element-level handler + a focus trap that only handles Tab); the document-level helper `click-outside.js:97 onEscapeKey` exists with **zero call sites**.
  - **TR-018 (`REQ-UI-001`, major)** — `/components/collapsible`: a **closed** `[role="region"]` has its own rect height 0px but its inner child still reports a **20px** layout box, so a collapsed panel overlaps what follows. → **Fixed:** inner rect **0px**, sibling overlap **0px**, and it still animates open. `ForceMount` is hard-coded `true` to drive the grid height animation; `overflow:hidden` clips paint, never layout.
  - **TR-008 (`REQ-UI-009`, major)** — `lucide.json` ships `icons` (1,665) **and `aliases` (212)**; `GenerateIconData.ps1` reads only `$json.icons`, so every pre-rename spelling (`check-circle`, `alert-triangle`, `x-circle`, `help-circle`, …) resolves to nothing. → **Fixed at the generator:** 212/212 aliases emitted, 0 dangling, 0 missing-icon placeholders live. A question glyph *does* exist (`circle-question-mark`), contrary to the entry. `lucide.json` is also no longer packed into the nupkg.
  - **`REQ-FN-006`, doc** — `docs/TrBlazeUI-AI-Reference.md` §1's `_Imports` block omits **30 real component namespaces** including `TrBlazeUI.Components.Empty`, which the same file documents. The failure is an RZ10012 *warning* plus a literal `<empty>` element: it compiles, renders, and never errors. The reference also still forbids the `Alert`/`Button` `Icon` slot that now works, never mentions `AlertIcon`/`ButtonIcon`, has no `DataTableColumn` or `DialogContent` parameter table, and prescribes a lowercase `class` on `CardHeader` that wipes the component's own padding. → **Fixed:** 30 namespaces added (block now 79), three new parameter tables, icon guidance corrected, 9 lowercase-`class` occurrences swept.
  - **Two TfLens diagnoses were wrong and are corrected in the checklist:** `AlertDialog` *is* built on the Dialog primitive, and the chart components infer nothing by reflection — `ChartBase.Items` is a parameter **nothing reads**, which is the real reason an Items-only chart paints an empty box (TR-011a).
- **✅ RESOLVED 2026-08-25 — overlays (`REQ-UI-004`, TR-066/TR-067):** nested Dialog and Select surfaces now render reactively inside `DialogContent`; desktop/mobile mouse, keyboard, focus, render and visual gates pass in `tests/verify/ui-ui004.spec.js`.
- **⚠ UAT 2026-08-25 — attribute forwarding (`REQ-UI-012`):** `DatePicker` and `TimePicker` accept but drop unmatched attributes instead of forwarding them to the trigger; see TR-072.
- **⚠ UAT 2026-08-25 — post-2.0.2 component gaps (`REQ-UI-018`):** open findings cover Select initialization, delayed text echoes, Rating focus, Item mobile overflow, StatTile hooks, incomplete utility families, and AnchorNav fragment navigation; evidence is TR-068…TR-074 in `docs/TechieBlog-TrBlazeUI-Feedback.md`.
- **⚠ UAT 2026-08-25 — Codex packaging (`REQ-FN-010`):** clean NuGet-only consumers receive no library-owned `.codex/agents/trblazeui.toml`; see `docs/TechieFlow-TrBlazeUI-Feedback.md` TR-003.

- **Sidebar Release build error (REQ-NFR-005)** — _Resolved 2026-06-30._ The IDE0031 hits were event-accessor null guards where `?.` is illegal (CS0131); fixed via a justified one-rule `.editorconfig` downgrade. Release build is clean (0/0).
- **XML-doc coverage (REQ-FN-003)** — _Resolved 2026-06-30._ Now 100% on public members; CS1591 suppression removed and build-enforced.
- **NativeSelect in MAUI Hybrid overlays** — platform limitation (WebView2); use `<Select>` inside overlays (`docs/OldDocs/TrBlazeUI-Issues-Report-1.md` #2). Not a library defect.
- **Doc fix (found at runtime 2026-06-30):** the DataTable demo route is `/components/datatable` (no hyphen), not `/components/data-table` as earlier drafts stated — corrected above and in the UsageGuide.
- **DataTable default chrome / Dialog off-viewport / transparent popover (REQ-UI-016)** — _Resolved 2026-07-21._ AstroLyfe UAT findings TR-010/011/012: `ShowToolbar` now defaults `false` and pagination auto-hides for a single page; `DialogContent`/`AlertDialogContent` clamped to the viewport (`top` was −245/−305px, now +16px); library now ships zero-specificity `:where()` theme-token fallbacks so popovers stay opaque without host tokens. Verified 21/21 headless — `tests/verify/ui-ui016.spec.js`.
- **⚠ Breaking for consumers (2.0.0):** `DataTable.ShowToolbar` default flipped `true` → `false`. Any grid relying on the implicit toolbar must now pass `ShowToolbar="true"`.
- **✅ RESOLVED — SelectTrigger accessible name (TR-003, REQ-UI-014)** — _Fixed + verified 2026-07-22 (`*fix-issues`)._ The primitive `SelectTrigger` now emits a default `aria-labelledby` → the `SelectValue` span id (`GetDefaultLabelledBy()` → `SelectContext.ValueId`), giving the `<button role="combobox">` a non-empty accessible name from first render; it defers to a non-empty splatted `aria-label`/`aria-labelledby`. The styled `SelectTrigger` gains an `AriaLabel` param (emits `aria-label`, overrides the default per ARIA precedence). Verified on `/verify-ui014` (`tests/verify/ui-ui014.spec.js`, 8/8): axe `button-name` = **0 violations**; valued/placeholder/AriaLabel cases all named. Consumers can drop their per-Select `aria-label` workaround on upgrade to 2.0.1.
- **✅ TR-014 (AstroLyfe post-upgrade) — Dialog double-offset — DEFENSIVELY HARDENED** — _Fixed 2026-07-22 (owner-requested)._ The double-offset couldn't be reproduced on current source, but `DialogContent`/`AlertDialogContent` were switched from translate-based centering to **auto-margin centering** (`fixed inset-0 m-auto grid h-fit max-h-[calc(100vh-2rem)]`) so the top can never go above `y=0` regardless of any stray `transform`/`translate` −50% offset stacking — the clipping is now structurally impossible. Slide animations dropped for zoom+fade; Sheet/Drawer untouched; `trblazeui.css` regenerated. Verified 23/23 (`ui-ui016.spec.js`): settled `transform:none` **and** `translate:none`, `top=16px` @1366/1280/390; AlertDialog centers on-screen (`top=269`).
- **✅ RESOLVED — TR-066:** nested Dialog content renders inline within its containing document-level portal, avoiding stored-fragment disposal while preserving overlay positioning and focus containment. Runtime-confirmed 2026-08-25.
- **✅ FIXED 2026-09-13 — log noise on circuit teardown (TfLens TR-036).** Closing a page that had an open `Select` logged `JSDisconnectedException` from `SelectContent.DisposeAsync`. It is now caught at `src/TrBlazeUI.Primitives/Primitives/Select/SelectContent.razor:313` and `:325`, and the same guard was added to `DropdownMenuContent`, `PopoverContent`, `SheetContent`, `FocusManager` and `PositioningService`. Measured: 0 unhandled circuit exceptions after leaving the select, dropdown menu and popover pages.
- **✅ RESOLVED 2.1.0 — the whole TechieBlog cycle (TR-001…TR-065, REQ-UI-017).** Catalog-wide attribute splatting (measured 344/344 + 59/59 by `tools/splat-audit`, not asserted); `Rating`/`Tabs`/`NavigationMenu`/`MarkdownEditor`/`Item` WCAG corrections; `Input`/`Textarea` keystroke loss on a Server circuit; `SelectValue` first-paint text; ordered portals so stacked dialogs are clickable by construction (TR-060); the full Tailwind utility scale in `trblazeui.css` (~906 KB min / ~97 KB gz, was ~88 KB); tokens re-solved as a contrast matrix by `tools/token-contrast.py` (18 failing pairings → 0, `--input` 1.26:1 → 3.11:1); and 9 new components. Verified 65/65 + 15/15 headless.
- **⚠ Breaking for consumers (2.1.0):** `Rating` options changed from `<span role="radio">` to `<button role="radio">`; `TabsContent` always renders its panel element; the light `--input`/`--ring` and dark `--input`/`--accent`/`--destructive-foreground` tokens moved for contrast; the CSS bundle grew ~10×. See the CHANGELOG's "Behaviour changes to review before upgrading".
- Status is reflected in `docs/TrBlazeUI-Checklist.md` (all REQs terminal). Screens are runtime-verified — the 2.1.0 set on 2026-08-11 (25/25), earlier key screens with screenshots in `docs/screenshots/TrBlazeUI/`; run `*devguide TrBlazeUI --update` for a fresh sweep after the next change.

## 6. Runtime screenshots

### Kal and Chatur, 31 December 2026

| Demo | What to look for |
|---|---|
| `/verify-kal-input` | [Bound values](screenshots/TrBlazeUI/consumer-input.png) and [month navigation](screenshots/TrBlazeUI/consumer-range.png) |
| `/components/input-otp` | [Masked numeric entry](screenshots/TrBlazeUI/consumer-mask.png) |
| `/phone-shell` | [Open sheet](screenshots/TrBlazeUI/consumer-phone.png), [last field focus](screenshots/TrBlazeUI/consumer-dialog.png), [toast variants](screenshots/TrBlazeUI/consumer-toast.png) |
| `/components/rich-text-editor` | [Bound and requested HTML](screenshots/TrBlazeUI/consumer-rich.png) |
| `/components/file-upload` | [ZIP returned to the demo by Android 16](screenshots/TrBlazeUI/consumer-upload.png) |
| `/verify-editor-case` | [Line 300 selected and marked](screenshots/TrBlazeUI/consumer-editor.png) |

Captured from the booted Blazor Server demo via headless Chromium (Playwright). These prove the as-built screens render with real data and correct layout.

### 6.1 The 2.1.0 surface (captured 2026-08-11 at handoff, 1366×900)

#### What's new — 2.1.0 release page (`/whats-new`)
![What's new](screenshots/TrBlazeUI/whats-new.png)

#### Prose (`/components/prose`)
![Prose](screenshots/TrBlazeUI/prose.png)

#### StatTile / StatGroup (`/components/stat`)
![Stat](screenshots/TrBlazeUI/stat.png)

#### Timeline (`/components/timeline`)
![Timeline](screenshots/TrBlazeUI/timeline.png)

#### Stepper (`/components/stepper`)
![Stepper](screenshots/TrBlazeUI/stepper.png)

#### AnchorNav (`/components/anchor-nav`)
![AnchorNav](screenshots/TrBlazeUI/anchor-nav.png)

#### SortableList (`/components/sortable-list`)
![SortableList](screenshots/TrBlazeUI/sortable-list.png)

#### PasswordStrength (`/components/password-strength`)
![PasswordStrength](screenshots/TrBlazeUI/password-strength.png)

#### CodeBlock (`/components/code-block`)
![CodeBlock](screenshots/TrBlazeUI/code-block.png)

#### CenteredPanel (`/components/centered-panel`)
![CenteredPanel](screenshots/TrBlazeUI/centered-panel.png)

### 6.3 The 2.0.6 changes (captured 2026-09-13 at 1366×900 and 390×844)

#### Bar chart (`/charts/bar`)
![Bar chart](screenshots/TrBlazeUI/chart-bar-2-0-6.png)
![Bar chart at 390](screenshots/TrBlazeUI/chart-bar-2-0-6-mobile.png)

#### Badge (`/components/badge`)
![Badge](screenshots/TrBlazeUI/badge.png)
![Badge at 390](screenshots/TrBlazeUI/badge-mobile.png)

#### Select (`/components/select`)
![Select](screenshots/TrBlazeUI/select.png)
![Select at 390](screenshots/TrBlazeUI/select-mobile.png)

#### NativeSelect (`/components/native-select`)
![NativeSelect](screenshots/TrBlazeUI/native-select.png)
![NativeSelect at 390](screenshots/TrBlazeUI/native-select-mobile.png)

#### AlertDialog (`/components/alert-dialog`)
![AlertDialog](screenshots/TrBlazeUI/alert-dialog.png)
![AlertDialog at 390](screenshots/TrBlazeUI/alert-dialog-mobile.png)

#### DataTable (`/components/datatable`)
![DataTable](screenshots/TrBlazeUI/datatable-2-0-6.png)
![DataTable at 390](screenshots/TrBlazeUI/datatable-2-0-6-mobile.png)

#### Phone menu, opened (`/` at 390)
![Phone menu](screenshots/TrBlazeUI/sidebar-phone-menu-mobile.png)

#### TfLens test pages (`/verify-tflens-2`, `/verify-tflens-3`)
![verify-tflens-2](screenshots/TrBlazeUI/verify-tflens-2.png)
![verify-tflens-3](screenshots/TrBlazeUI/verify-tflens-3.png)

### 6.2 Earlier sampled key screens (2026-06-30; `datatable.png` recaptured 2026-07-21)

#### Home (`/`)
![Home](screenshots/TrBlazeUI/home.png)

#### DataTable (`/components/datatable`)
![DataTable](screenshots/TrBlazeUI/datatable.png)

#### Bar Chart (`/charts/bar`)
![Bar Chart](screenshots/TrBlazeUI/chart-bar.png)

#### Toolbar (`/components/toolbar`)
![Toolbar](screenshots/TrBlazeUI/toolbar.png)

#### Icons (`/icons`)
![Icons](screenshots/TrBlazeUI/icons.png)

#### Code Editor (`/components/code-editor`) — 2026-10-07
![Code Editor](screenshots/TrBlazeUI/code-editor.png)
![Code Editor at 390](screenshots/TrBlazeUI/code-editor-mobile.png)

#### Stepper (`/components/stepper`) — 2026-10-07
![Stepper](screenshots/TrBlazeUI/stepper.png)
![Stepper at 390](screenshots/TrBlazeUI/stepper-mobile.png)

#### Badge (`/components/badge`) — 2026-10-07
![Badge](screenshots/TrBlazeUI/badge.png)
![Badge at 390](screenshots/TrBlazeUI/badge-mobile.png)

---
Last updated: 2026-10-07 (handoff, as-built source) · RUNTIME-VERIFIED — 11 Chatur-control screens on 2026-10-07 at 1366 and 390; 8 changed screens plus the phone menu on 2026-09-13 at 1366 and 390; the 2.1.0-era screens 25/25 on 2026-08-11; screenshots in docs/screenshots/TrBlazeUI/
