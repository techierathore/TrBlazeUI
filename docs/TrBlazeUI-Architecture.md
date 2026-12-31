# TrBlazeUI — Architecture

**Last updated:** 2026-12-31 (Kal and Chatur component behavior)
**Status:** Current (post-implementation). No structural change since the 2026-06-30 brownfield capture; the deltas are additive — 9 new component families (79 total), the full Tailwind utility scale in the shipped bundle, and two new verification tools (`tools/splat-audit`, `tools/token-contrast.py`) that turn previously-asserted invariants into measured ones.

## Table of Contents

1. [Tech stack](#tech-stack)
2. [Component map](#component-map)
3. [Data flow — primary path](#data-flow-primary-path)
4. [Module responsibilities](#module-responsibilities)
5. [Cross-cutting concerns](#cross-cutting-concerns)
6. [Deployment architecture](#deployment-architecture)
7. [Architectural decisions (ADR-style log)](#architectural-decisions-adr-style-log)
8. [Target architecture](#target-architecture)
9. [Open questions / risks](#open-questions-risks)
10. [Sources harvested](#sources-harvested)

## 1. Tech stack

TrBlazeUI is a **Blazor UI component library** (not an application) — a renamed fork of the open-source *Blazor Blueprint* project (original author Mathew Taylor), distributed as NuGet packages and licensed Apache 2.0. It is styled with Tailwind CSS v4 and follows the shadcn/ui design system. There is **no database, no server backend, no authentication, and no AI/RAG layer** — the only runtime artifacts are the library assemblies and three demo host applications.

| Layer | Choice | Version | Notes |
|-------|--------|---------|-------|
| Runtime / SDK | .NET | 10.0 | Upgraded from .NET 8 during the modernization pass (all 10 projects on `net10.0`) |
| Language | C# | 14 | `TreatWarningsAsErrors` + `EnforceCodeStyleInBuild` enabled |
| UI framework | Blazor (Server, WebAssembly, Auto) | .NET 10 | Library is render-mode agnostic; demos exercise all three |
| Component templating | Razor | .NET 10 | Code-behind pattern (`.razor` + `.razor.cs`) |
| Styling | Tailwind CSS | v4 (standalone binary) | Pre-built CSS shipped in the package; `tools/tailwindcss.exe`, no Node.js |
| Color system | CSS custom properties + OKLCH | — | shadcn/ui-compatible; dark mode via `.dark` class on `<html>` |
| Charts | Blazor-ApexCharts | 6.1.0 | Wraps ApexCharts.js for the Chart component |
| Markdown | Markdig | 0.44.0 | Powers MarkdownEditor |
| HTML sanitization | HtmlSanitizer | 9.0.892 | Security layer for RichTextEditor output |
| Versioning | (none - MSBuild property) | - | Shared version for all 5 packages, taken from the release tag and passed as `-p:Version=`; `Directory.Build.props` holds the local base (BRD-43) |
| Blazor packages | Microsoft.AspNetCore.Components.* | 10.0.16 | `.Web`, `.WebAssembly`, `.WebAssembly.DevServer`, `.WebAssembly.Server` |
| Distribution | nuget.org (public releases) + GitHub Packages (CI builds) | — | nuget.org live at 2.0.6; `nuget.pkg.github.com/techierathore` carries the `-ci.*` builds |
| AI tooling | TrBlazeUI agent skills | — | `/trblazeui` Claude Code + OpenCode skills in `docs/skills/` |

**Build environment:** the reference machine is WSL-on-Windows; builds run via the Windows dotnet (`cmd.exe /c "dotnet build ..."`) with `-p:CI=true` to skip the Tailwind step (pre-built CSS is committed). This application does **not** support hot-reload — build and restart to test changes.

## 2. Component map

The solution is a **two-layer library** (headless Primitives → styled Components) plus three pluggable Icon packages, consumed by a shared demo Razor Class Library that is hosted in three render-mode-specific demo apps.

```mermaid
flowchart TB
  subgraph Libraries["Library packages (src/)"]
    Prim["TrBlazeUI.Primitives<br/>(16 headless primitives + services)"]
    Comp["TrBlazeUI.Components<br/>(79 styled component families)"]
    Lucide["TrBlazeUI.Icons.Lucide<br/>(1,640+ icons)"]
    Hero["TrBlazeUI.Icons.Heroicons<br/>(1,288 icons, 4 variants)"]
    Feather["TrBlazeUI.Icons.Feather<br/>(286 icons)"]
  end
  subgraph Demos["Demo apps (demos/)"]
    Shared["TrBlazeUI.Demo.Shared<br/>(pages, layout, demo services)"]
    Server["TrBlazeUI.Demo.Server<br/>(InteractiveServer)"]
    Wasm["TrBlazeUI.Demo.Wasm<br/>(WebAssembly)"]
    Auto["TrBlazeUI.Demo.Auto<br/>(InteractiveAuto host)"]
    AutoClient["TrBlazeUI.Demo.Auto.Client<br/>(WASM client)"]
  end
  Comp --> Prim
  Shared --> Comp
  Shared --> Lucide
  Shared --> Hero
  Shared --> Feather
  Server --> Shared
  Wasm --> Shared
  Auto --> Shared
  Auto --> AutoClient
  AutoClient --> Shared
```

## 3. Data flow — primary path

A component library has no request/response data path; its "primary path" is the **interaction + portal-rendering flow** for an overlay component (Dialog, Sheet, Popover, DropdownMenu). The portal mechanism — and the reactive-refresh fix applied after the AppStudio consumer report — is the single most architecturally significant runtime flow.

```mermaid
sequenceDiagram
  actor U as "User"
  participant Trig as "DialogTrigger (AsChild)"
  participant Ctx as "Dialog context (cascading)"
  participant Portal as "PortalService"
  participant Host as "PortalHost (sibling in layout)"
  participant JS as "portal.js (JS interop)"
  U->>Trig: "click"
  Trig->>Ctx: "set Open = true"
  Ctx->>Portal: "register portal content"
  Portal->>Host: "OnPortalsChanged event"
  Host->>JS: "appendChild moves DOM to portal root"
  JS-->>U: "overlay rendered, focus trapped"
  U->>Ctx: "interact inside dialog (toggle, select)"
  Ctx->>Portal: "RefreshPortal(id)"
  Portal->>Host: "OnPortalsChanged → InvokeAsync(StateHasChanged)"
  Host-->>U: "portal content re-renders (fix for Issue #1)"
```

## 4. Module responsibilities

| Module | Responsibility | Depends on |
|--------|----------------|------------|
| `src/TrBlazeUI.Primitives` | Headless, unstyled, accessible behavior primitives + shared services | (none) |
| `src/TrBlazeUI.Components` | Pre-styled shadcn/ui-compatible components + bundled Tailwind CSS | Primitives, Blazor-ApexCharts, Markdig, HtmlSanitizer |
| `src/TrBlazeUI.Icons.Lucide` | Lucide icon set as a Blazor component + generated data | Components.Web |
| `src/TrBlazeUI.Icons.Heroicons` | Heroicons (outline/solid/mini/micro) component + data | Components.Web |
| `src/TrBlazeUI.Icons.Feather` | Feather icon set component + data | Components.Web |
| `demos/TrBlazeUI.Demo.Shared` | All demo pages, sidebar layout, demo-only services | Components, all 3 Icon libs |
| `demos/TrBlazeUI.Demo.Server` | Blazor Server host (SignalR, fast initial load) | Demo.Shared |
| `demos/TrBlazeUI.Demo.Wasm` | Standalone WebAssembly host | Demo.Shared |
| `demos/TrBlazeUI.Demo.Auto` | Auto render-mode host (server-first, WASM after download) | Demo.Shared, Demo.Auto.Client |
| `demos/TrBlazeUI.Demo.Auto.Client` | WASM client entry point for the Auto host | Demo.Shared |

**`TrBlazeUI.Primitives` — the behavior layer.** This project contains the 16 headless primitives (Accordion, Checkbox, Collapsible, Dialog, DropdownMenu, Floating, HoverCard, Label, Popover, RadioGroup, Select, Sheet, Switch, Table, Tabs, Tooltip), each implementing WCAG 2.1 AA keyboard navigation and ARIA semantics with **zero styling**. Alongside the components it ships the cross-cutting services registered by `AddTrBlazeUIPrimitives()`: `IPortalService`/`PortalService` (moves overlay DOM to a portal root and — post-fix — raises `OnPortalsChanged` so `PortalHost` re-renders on internal state changes), `IPositioningService`/`PositioningService` (Floating-UI-style anchor positioning), `IFocusManager`/`FocusManager` (focus trapping for modals), `IKeyboardShortcutService`/`KeyboardShortcutService` (global shortcut registration, e.g. Ctrl/Cmd+B), and `DropdownManagerService` (single-open-dropdown coordination). State flows parent→child through ~13 cascading context types. Behavior that needs the DOM is delegated to ~10 JS utility files under `wwwroot/js/primitives/` (click-outside, focus-trap, keyboard-nav, portal, positioning, etc.).

**`TrBlazeUI.Components` — the styled layer.** **79 component families** (69 through 2.0.1 — 68 catalogued in the structure doc plus the later-added **Toolbar** family — plus the nine added in 2.1.0: `Prose`, `Stat`, `Timeline`, `Stepper`, `AnchorNav`, `SortableList`, `PasswordStrength`, `CodeBlock`, `CenteredPanel`; 344 public component types in total) compose the primitives and add Tailwind-based styling driven entirely by CSS variables, so any shadcn/ui or tweakcn theme works unmodified. Components follow a feature-folder layout (each component in its own folder with `.razor` markup, `.razor.cs` logic, and enum/config classes) and a code-behind pattern. Multi-part components compose many sub-components (Dialog = 8 parts, Sidebar = 22, Sheet/DropdownMenu/AlertDialog/Command ≈ 8–9 each). The project bundles the pre-built `trblazeui.css` (~906 KB minified / ~97 KB gzipped as of 2.1.0, compiled by the standalone Tailwind binary from `trblazeui-input.css`) so consumers need no Tailwind toolchain. As of 2.1.0 that bundle carries the **standard Tailwind utility scale with responsive variants**, not only the utilities the library's own components reference — a tree-shaken bundle made the library's own "style application markup with utility classes" guidance silently false for consumers (TechieBlog TR-019). Rich-content components pull in third-party engines: Chart → Blazor-ApexCharts, MarkdownEditor → Markdig, RichTextEditor → Quill.js (via JS interop) with HtmlSanitizer guarding the HTML output. A key cross-cutting invariant — surfaced by three consumer issue reports and completed in 2.1.0 — is that **every** public component implements `[Parameter(CaptureUnmatchedValues = true)]` attribute splatting so arbitrary HTML attributes and event handlers (`id`, `style`, `@onkeydown`, …) pass through to the rendered element rather than throwing at runtime. This is now measured rather than asserted: `tools/splat-audit` reflects over the built assemblies and reports 344/344 in Components and 59/59 in Primitives. Components that own no element of their own (the cascading-context roots and the config-only `DataTableColumn`) accept the attributes without rendering them; that exception list is published in the AI reference.

**Icon packages.** Three independent, separately-versioned packages each expose one Razor component (`LucideIcon`, `HeroIcon`, `FeatherIcon`) backed by a `*IconData` class that reads its SVG bodies once from a tab-separated table embedded in the assembly (`Data/*.tsv`). They depend only on `Microsoft.AspNetCore.Components.Web`. The tables are regenerated by each package's own script (`GenerateIconData.ps1` for Lucide, `generate-icon-data.js` for Heroicons and Feather; source JSON under `tools/icon-generation/data/` and `lucide.json`), only when refreshing the icon sets. The data is not C# code: it was moved out on 28 November 2026 as the suspected cause of Chatur TR-030 (a precompiled Mac Catalyst app that stayed on its loading text). The Mac run of 29 November showed it was not the cause — the app's own Dapper read needed code made at run time, which a precompiled app without an interpreter cannot do — but the embedded tables halve each icon assembly, so they stay, and `tests/verify/tools/IconDataCheck` fails the build output if a method over 8 KB of IL or a `Regex` comes back. `tests/mac-aot` (a Mac Catalyst app and `run.sh`) is the Mac check that the library draws in a precompiled app.

**`TrBlazeUI.Demo.Shared` + hosts.** The demo is a single Razor Class Library (**117 `.razor` pages** as of 2.1.0: home, architecture, getting-started, the `/whats-new` release page, three `/verify-*` spec harnesses, plus per-component / per-primitive / per-chart / per-icon demo pages) hosted by three thin render-mode apps. Demo-only services include `ThemeService` (light/dark + theme switching), `CollapsibleStateService` (sidebar persistence via localStorage), `MockDataService` (sample data for DataTable/Chart demos), and `LayoutService`/`LayoutToggle`/`HorizontalNav` (horizontal vs vertical nav, added during modernization). This split deliberately demonstrates that the same component code renders identically across Server, WASM, and Auto.

### Render-mode hosting flow

Each demo host wires the same shared component tree behind a different Blazor render mode. The Auto host is the only multi-project one (server host + WASM client sharing `Demo.Shared`).

```mermaid
flowchart LR
  subgraph Hosts["Demo hosts"]
    S["Demo.Server<br/>(InteractiveServer · 5183/7172)"]
    W["Demo.Wasm<br/>(WebAssembly · 5184/7173)"]
    A["Demo.Auto<br/>(InteractiveAuto · 5185/7174)"]
  end
  RCL["Demo.Shared (RCL):<br/>Routes, MainLayout, all pages"]
  S --> RCL
  W --> RCL
  A --> RCL
  A --> AC["Demo.Auto.Client (WASM)"]
  AC --> RCL
```

## 5. Cross-cutting concerns

- **Accessibility (primary cross-cutting concern)** — WCAG 2.1 AA across all primitives/components: keyboard navigation, ARIA roles/states, focus management, focus trapping for overlays. Realized via `AriaBuilder`, `KeyboardNavigator`, `IdGenerator` utilities in Primitives and the `FocusManager` service.
- **Theming** — CSS custom properties (shadcn/ui variable set) in OKLCH color space; light/dark via the `.dark` class on `<html>`; consumers supply a `theme.css` loaded *before* `trblazeui.css`.
- **Portal / overlay management** — `PortalService` + `PortalHost` + `portal.js` move overlay DOM to a portal root; reactive refresh added so internal state changes propagate (consumer-reported fix).
- **JS interop** — ~12 component JS files (file-upload, markdown-editor, masked-input, multiselect, navigation-menu, quill-interop, range-slider, resizable, responsive-nav, sidebar, slider, virtualization-scroll) + ~10 primitive JS files (click-outside, element-utils, focus-trap, keyboard-nav, keyboard-shortcuts, match-trigger-width, portal, positioning, select, table-row-nav).
- **Attribute splatting** — `CaptureUnmatchedValues` on (now) essentially all components so HTML attributes/events forward through (standard Blazor library pattern; retrofitted after consumer reports).
- **Logging / error handling / telemetry** — none beyond Blazor defaults; this is a UI library, not a service. Error handling follows the standards (specific catches, `throw;`, no bare catch).
- **Versioning** — shared across all five packages. The publish workflow resolves the version from the release tag and passes `-p:Version=` to `dotnet build` and `dotnet pack`; `Directory.Build.props` carries only the local-build base. No versioning tool is used (BRD-43, amended 2026-08-31).
- **Code quality enforcement** — `TreatWarningsAsErrors`, `EnforceCodeStyleInBuild`, `AnalysisLevel=latest-recommended`, `GenerateDocumentationFile=true`, nullable enabled — solution-wide via `Directory.Build.props`.

## 6. Deployment architecture

Local verification uses `tests/verify/start.py` and shared host settings. A run owns its Release log, restored graph and two package consumers. External release and advisory checks require explicit consent. A clean offline compile is not evidence of an audit.

There is no server deployment. "Deployment" means **publishing NuGet packages** through GitHub Actions: public releases to nuget.org via `publish-nuget.yml` (live at 2.0.0, 2.0.3 and 2.0.6), CI builds to GitHub Packages, plus running the demo apps locally.

```mermaid
flowchart LR
  Dev["Dev push"] --> Branch{"branch?"}
  Branch -->|"non-master / PR"| BuildWF["build.yml<br/>(validate build)"]
  Branch -->|"master"| PubWF["publish-nuget.yml<br/>(pack + push)"]
  PubWF --> Pkgs["5 NuGet packages<br/>(shared version from the release tag)"]
  Pkgs --> GHP["GitHub Packages<br/>(nuget.pkg.github.com/techierathore)"]
  GHP --> Consumer["Consumer Blazor apps<br/>(dotnet add package)"]
```

- **`publish-github-packages.yml`** — on push to `master` and on a published Release, on `windows-latest`, builds Release with `-p:CI=true -p:Version=<resolved>`, packs all 5 library projects, pushes with `--skip-duplicate` using `GITHUB_TOKEN`. A release uses the tag; a push uses `<base>-ci.<run_number>`.
- **`publish-nuget.yml`** — manually dispatched public release to NuGet.org via Trusted Publishing (OIDC). Resolves the version from the release tag (or a version-shaped ref, or the nearest reachable tag) and **refuses a non-dry-run push** when it can only fall back to `Directory.Build.props` — the failure that had pinned NuGet.org at 2.0.0.
- **`build.yml`** — validation build on non-master pushes and PRs to master.
- **Local run** — `./scripts/run-demo.sh [server|wasm|auto]` or `dotnet run --project demos/TrBlazeUI.Demo.<mode>`. Per-package release scripts live under `scripts/` (`release-components.sh`, `release-primitives.sh`, `release-icons-*.sh`).

## 7. Architectural decisions (ADR-style log)

**31 December 2026 — Kal and Chatur (BRD-54 to BRD-57).** Keep browser timing, selection and focus in Components, next to each control. Blazor owns the bound values and callbacks. Masking changes display only. A host supplies Quill; the library continues to sanitize returned HTML. A debugger supplies marker data, not markup or executable code. No new package or service is required.

- **Local popup placement (BRD-21, 26 December 2026).** Primitives owns the static ES modules for Floating UI DOM, core and utilities, their locked dependency source and notices. Prefer a compatible preload, otherwise import relative to positioning.js. No network fallback. FloatingPortal passes exact and minimum widths separately to both placement paths.

**26 December 2026 · BRD-35, BRD-7 and BRD-8.** The host reads the saved theme synchronously before loading CSS. The interactive selector then handles user choices and device changes. A component cannot control the first paint of a host that omits this step. The positioning primitive takes an explicit overlap option so the DatePicker can keep its actions reachable without changing every popup. MultiSelect keeps fixed width unless the caller selects another sizing mode.

- **ADR-001 — Current stack as-is (reverse-doc baseline).** .NET 10 / Blazor / Tailwind v4 / shadcn-compatible CSS-variable theming, distributed as NuGet packages. Established by the original fork and the modernization pass.
- **ADR-002 — Two-layer headless + styled architecture.** Primitives provide behavior + accessibility; Components add styling. Lets consumers either drop in styled components or build custom UIs on headless primitives. Reason: mirror Radix UI / shadcn/ui separation of concerns.
- **ADR-003 — Ship pre-built CSS, not a Tailwind dependency.** The standalone Tailwind binary compiles `trblazeui.css` at build time and the output is committed/packaged, so consumers need zero Tailwind/Node tooling ("zero configuration"). `-p:CI=true` skips the compile when the binary is unavailable.
- **ADR-004 — CSS-variable theming over baked-in colors.** All colors/spacing via CSS custom properties so any shadcn/ui or tweakcn theme works unmodified, with runtime light/dark switching.
- **ADR-005 — Per-package independent MinVer versioning. ~~Accepted~~ SUPERSEDED 2026-08-31 by ADR-008.** Recorded the intent that each library derive its version from its own tag prefix so icon packages and core libraries could release independently. It was never implemented; when it finally was, it was removed the same day (see ADR-008). Kept for the record.
- **ADR-008 — Shared versioning from the release tag (2026-08-31).** All five packages share one version, resolved by the publish workflows from the release tag and applied with `-p:Version=`. *Why MinVer was rejected after being built:* every publish path already resolves exactly one explicit version, so MinVer's derivation could never reach a published package — and because MinVer assigns the version in an MSBuild **target**, its presence makes a command-line `-p:Version=` **silently ignored**. That would have introduced an invisible way for the release version to stop working, which is the same class of defect that had already frozen NuGet.org at 2.0.0. The measured precedence is recorded in `RELEASE.md`. Consequence: `scripts/release-*.sh` and their `<package>/v` tag prefixes correspond to nothing in the build and are dead code.
- **ADR-006 — Universal attribute splatting (`CaptureUnmatchedValues`).** Retrofitted across components after consumer apps hit runtime `InvalidOperationException` passing standard HTML attributes; completed catalog-wide in 2.1.0 and enforced by `tools/splat-audit`, which fails if any public component lacks it.
- **ADR-007 — Reactive portal refresh.** `PortalService.RefreshPortal` + `OnPortalsChanged` so `PortalHost` (a layout sibling, not a descendant) re-renders on internal overlay state changes. Reason: fix the AppStudio-reported "static dialog" blocker.
- **ADR-008 — GitHub Packages distribution under `techierathore`.** Chosen over nuget.org for the rename/beta phase; consumers configure a PAT-authenticated source. *Superseded for public releases:* nuget.org is now the public feed (2.0.0, 2.0.3, 2.0.6, published through `publish-nuget.yml`); GitHub Packages keeps only the CI builds.
- **ADR-009 — Rename BlazorUI/BlazorBlueprint → TrBlazeUI.** Namespaces, package names, CSS file, and service-registration method all renamed for the v2.0 fork; NOTICE retains original attribution per Apache 2.0.

## 8. Target architecture

No structural change is in flight. The library is feature-complete for its current scope; future work is incremental (new components, broader XML-doc coverage, consumer-feedback fixes) rather than re-architecture. If a documentation/runtime change is later proposed, capture it here as a delta with a diagram.

## 9. Open questions / risks

- **XML-documentation coverage — RESOLVED (2026-06-30).** Coverage is now 100%: all public members (including enums, DTOs, demo services, and Blazor lifecycle overrides) are documented, and the `CS1591` suppression has been removed from `Directory.Build.props`, so missing docs now fail the build. No remaining standards-debt on docs.
- **Field-prefix convention — RESOLVED.** Static analysis confirms the `obj`-prefix instance-field style dominates (`objLogger`, `objJsRuntime`, `objModule`, …) and the modernization pass reports 0 underscore-prefixed fields remaining. §4 / Coding Standards adopt `obj` prefix. No drift remediation needed.
- **NativeSelect inside MAUI Blazor Hybrid overlays.** A genuine WebView2/MAUI *platform* limitation (native `<select>` popup clipped in `position: fixed` overlays) — no library fix possible; guidance is to use `<Select>` instead. Carries forward as a documented known limitation, not a defect.
- **`.NET 8` vs `.NET 10` references in older docs.** The reverse-doc baseline is .NET 10 (modernization complete). Any lingering `.NET 8` mention in harvested source docs is stale; the canonical answer is .NET 10 / C# 14.
- ~~**MinVer tag warnings.**~~ No longer applicable - MinVer is not used (ADR-008).
- **Demo data is mock-only.** DataTable/Chart demos use `MockDataService`; there is no persistence layer to reason about.

## 10. Sources harvested

- `docs/TrBlazeUI-Doc.md` — overview, solution structure, tech-stack tables, project tree, service registration.
- `docs/TrBlazeUI-Update-plan.md` — modernization work streams (.NET 10 upgrade, CI/CD, AI reference, skills), completion statuses.
- `docs/toolbarplan.md` — Toolbar component design (now implemented).
- `docs/OldDocs/TrBlazeUI-Issues-Report-1.md`, `docs/OldDocs/trblazeui-issues-report-2.md` — consumer-reported bugs (portal refresh, attribute splatting, CSS path) and their fixes.
- `README.md`, `THEMING.md` — theming, installation, render-mode, AI-skill, and migration content.
- `docs/Coding-Standards.md` — naming/field conventions baseline.

---
Last updated: 2026-12-31
