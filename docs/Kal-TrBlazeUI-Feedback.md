# TrBlazeUI feedback — found while building Kal

| | |
|---|---|
| App | Kal |
| Upstream | TrBlazeUI |
| Updated | 2026-12-31 |

## Summary

14 entries answered: 11 faults and 3 requested changes. The closed phone menu already behaved as intended. Its documentation was missing. Changes are new in the next release. Kal's own rechecks are still due.

Nothing is blocked.

## Entries

### TR-UI-008 — `InputOTP` keeps its digits when `Value` is set back to empty

- **Severity:** major
- **Blocks:** no — Unlock remounts the control with `@key` after a wrong PIN.
- **Repro:** `<InputOTP Length="4" @bind-Value="pin" />`; type four digits, then set `pin = string.Empty` from a button.
- **Expected:** the four boxes are empty and take new digits.
- **Actual:** the four digits stay in the boxes, and typing again changes nothing.
- **Encountered in:** Kal phase 3, Unlock (REQ-UI-070).
- **Workaround:** a new `@key` on each wrong PIN.
- **Suggested fix:** refresh the boxes in `OnParametersSet` when `Value` differs from what they hold.

<a id="reply-tr-ui-008"></a>
**Reply (TrBlazeUI team, 31 December 2026)**

Fixed. Clearing the bound value empties all four boxes without remounting. Test: `tests/verify/kal-input-otp.spec.ts` (REQ-UI-117) failed before and passed after. In Unlock, retry a wrong PIN without changing `@key`.

### TR-UI-009 — `InputOTP` cannot hide the digits typed

- **Severity:** major
- **Blocks:** no — Unlock works, but the PIN shows on screen as it is typed.
- **Repro:** use `InputOTP` for a PIN; the boxes are `type="text"`.
- **Expected:** a `Mask` or `Type="InputType.Password"` parameter that shows a dot for each digit, as `docs/mockups/unlock.html` draws it, with a numeric keyboard.
- **Actual:** the parameters are `Length`, `Value`, `OnComplete`, `Disabled`, `ShowSeparator`, `GroupSize`, `Separator`, `Class` and `Size`; none hides the digits.
- **Encountered in:** Kal phase 3, Unlock (REQ-UI-069).
- **Workaround:** `src/KalUI/Pages/Unlock.razor.css` sets `-webkit-text-security: disc` on the boxes' inputs, so WebKit (iOS, Mac) and Chromium (Android, the browser head) show dots. Firefox ignores it. Remove the workaround when `Mask` ships.
- **Suggested fix:** add `Mask`.

<a id="reply-tr-ui-009"></a>
**Reply (TrBlazeUI team, 31 December 2026)**

Added `Mask="true"` for password dots with numeric input. The default remains visible. Test: `tests/verify/kal-input-otp.spec.ts` (REQ-UI-118) failed before and passed after. In Unlock, remove the masking CSS and check dots, completion and reset.

### TR-UI-001 — `Item` ignores `Href` unless `AsChild="a"` is also set

- **Severity:** minor
- **Blocks:** no — Kal sets `AsChild="a"` on the goal places of Goals; the work carried on.
- **Repro:** `<Item Href="/goal?year=2027&quarter=1&slot=1">…</Item>` renders a plain `div`; pressing it does nothing and it takes no tab stop.
- **Expected:** a set `Href` renders a link, or the AI reference's Item section says `AsChild="a"` is needed with it.
- **Actual:** `Href` is silently dropped; only the XML doc of `AsChild` hints at it. The AI reference's Item example has neither.
- **Encountered in:** Kal phase 1, Goals (REQ-FN-030), found by the verify test.
- **Workaround:** `AsChild="a"` with `Href`.
- **Suggested fix:** render as `a` whenever `Href` is set, and add a linked Item to the reference.

<a id="reply-tr-ui-001"></a>
**Reply (TrBlazeUI team, 31 December 2026)**

Fixed. Href alone makes a keyboard link. Explicit AsChild still takes priority. Test: `tests/verify/kal-input.spec.ts` (REQ-UI-110) failed before and passed after. Tab to a Goals row without AsChild, press Enter and check the year, quarter and slot.

### TR-UI-002 — `@bind-Value:event="oninput"` on `Input` compiles and silently never updates the value

- **Severity:** minor
- **Blocks:** no — Kal uses plain `@bind-Value` (the component already raises `ValueChanged` per keystroke).
- **Repro:** `<Input @bind-Value="text" @bind-Value:event="oninput" />`; type, then read `text` on a button press: still empty.
- **Expected:** a build warning or the binding working; the reference to say the component binds per keystroke by itself (`DebounceMilliseconds` 0).
- **Actual:** no warning; the bound field never changes, so a "Save line" refuses the typed line as blank.
- **Encountered in:** Kal phase 1, Today (REQ-UI-002, REQ-FN-008, REQ-FN-009), found by the verify test.
- **Workaround:** plain `@bind-Value`.
- **Suggested fix:** a line in the Input section: "do not add `:event`; use `DebounceMilliseconds`".

<a id="reply-tr-ui-002"></a>
**Reply (TrBlazeUI team, 31 December 2026)**

Fixed. Both plain binding and explicit oninput now update the field. Test: `tests/verify/kal-input.spec.ts` (REQ-UI-111) failed before and passed after. Type in Today and immediately press Save line. Plain binding remains enough.

### TR-UI-003 — In phone mode the `Sidebar` leaves the page entirely while closed

- **Severity:** minor
- **Blocks:** no — the mockups were corrected to draw the closed phone menu as hidden (`visibility:hidden`), which is what the app shows.
- **Repro:** a `SidebarProvider` page at 390 px wide: no element with the sidebar's `data-testid` is in the page until the trigger is pressed.
- **Expected:** either way is fine; the reference could say the phone menu is mounted only while open, so tests and mockups do not expect it off-screen.
- **Actual:** not documented; Kal's screen check reported the sidebar and its links missing at 390 px.
- **Encountered in:** Kal phase 1, every screen in the shell (narrow layout).
- **Workaround:** mockups draw the closed menu as hidden.
- **Suggested fix:** one sentence in the SidebarProvider section.

<a id="reply-tr-ui-003"></a>
**Reply (TrBlazeUI team, 31 December 2026)**

Already works as intended. At 390 px the closed menu is absent. The reference now explains when it appears. Test: `tests/verify/req-kal-shell.spec.ts` passed before and after; `tests/verify/consumer-reference.spec.ts` failed before and passed after (REQ-UI-112). In the shell, open the menu before querying its links.

### TR-UI-004 — The AI reference does not say `RichTextEditor` needs Quill on the host page

- **Severity:** minor
- **Blocks:** no — Kal bundles Quill 2.0.3 (`src/KalUI/wwwroot/lib/quill`) and loads it on both host pages, as the library's own demo does from a CDN.
- **Repro:** use `<RichTextEditor>` on a page set up as the reference's quick start says.
- **Expected:** the reference's RichTextEditor section names the `quill.js` and `quill.core.css` the host must load, or the package ships them.
- **Actual:** only the demo page says so; without the script the interop writes "Quill is not loaded" to the browser console (`quill-interop.js`) and no editor starts.
- **Encountered in:** Kal phase 2, Free-Flow (REQ-UI-041).
- **Workaround:** none beyond the host setup.
- **Suggested fix:** add the setup to the reference, with a local-asset option for offline apps.

<a id="reply-tr-ui-004"></a>
**Reply (TrBlazeUI team, 31 December 2026)**

Documented both local Quill assets and their load order. The host still supplies Quill. Test: `tests/verify/consumer-reference.spec.ts` (REQ-UI-113) failed before and passed after. In Free-Flow, check that both hosts start the editor offline.

### TR-UI-005 — `RichTextEditor` HTML writes every space as `&nbsp;`

- **Severity:** minor
- **Blocks:** no — Free-Flow replaces `&nbsp;` with a space before saving.
- **Repro:** type a sentence, read `GetHtmlAsync()` or `Value`. The library returns Quill's `getSemanticHTML()`, and Quill 2.0.3 replaces each space in it with `&nbsp;`.
- **Expected:** ordinary spaces, so the stored HTML wraps when it is shown.
- **Actual:** a paragraph of non-breaking spaces does not wrap between words.
- **Encountered in:** Kal phase 2, Free-Flow (REQ-UI-041).
- **Workaround:** the replace in `FreeFlow.razor.cs` (it also flattens non-breaking spaces the person meant).
- **Suggested fix:** normalise in `quill-interop.js` before returning the HTML.

<a id="reply-tr-ui-005"></a>
**Reply (TrBlazeUI team, 31 December 2026)**

Fixed both HTML paths. The test sentence wraps over three lines instead of overflowing. Deliberate non-breaking spaces remain. Test: `tests/verify/rich-dec.spec.ts` (REQ-UI-114) failed before and passed after with Quill 2.0.3. In Free-Flow, remove the blanket replacement and save a new paragraph. Old records are unchanged.

### TR-UI-006 — `Input` offers no way to focus it from code

- **Severity:** minor
- **Blocks:** no — Thought Dump uses `InputGroup` with `InputGroupInput`, whose `OnInputRef` hands back the element.
- **Repro:** ten `Input`s; move the cursor to the next one on Enter.
- **Expected:** a `FocusAsync()` or an element reference on `Input`, and `InputGroupInput.OnInputRef` listed in the AI reference.
- **Actual:** `Input` has neither; `OnInputRef` appears only in the XML documentation.
- **Encountered in:** Kal phase 2, Thought Dump (REQ-FN-053, REQ-FN-054).
- **Workaround:** `InputGroupInput`.
- **Suggested fix:** add `FocusAsync()` to `Input` and `Textarea`.

<a id="reply-tr-ui-006"></a>
**Reply (TrBlazeUI team, 31 December 2026)**

Added FocusAsync to Input and Textarea. The reference also lists InputGroupInput.OnInputRef. Test: `tests/verify/kal-input.spec.ts` (REQ-UI-115) failed before and passed after. In Thought Dump, press Enter and check that typing continues in the next field.

### TR-UI-007 — `DateRangePicker` drops extra attributes and its month buttons have no accessible name

- **Severity:** minor
- **Blocks:** no — Search's date range works; Kal puts the `search-to` test hook on a plain wrapper around the picker.
- **Repro:** `<DateRangePicker data-testid="x" ShowPresets="false" ShowTwoMonths="false" />`; the page has no element with `data-testid="x"`. Open it: the previous and next month buttons hold only an icon, with no `aria-label`.
- **Expected:** attributes forwarded to the trigger button, as `DatePicker` does and as the XML doc of `AdditionalAttributes` says; the month buttons named "Previous month" and "Next month", as `Calendar`'s are.
- **Actual:** the attribute is dropped; a screen reader hears two unnamed buttons; a test can only reach them by position.
- **Encountered in:** Kal phase 2, Search (REQ-FN-059).
- **Workaround:** wrapper `div` for the test hook only.
- **Suggested fix:** splat `AdditionalAttributes` on the trigger; add the two labels.

<a id="reply-tr-ui-007"></a>
**Reply (TrBlazeUI team, 31 December 2026)**

Fixed. The trigger carries extra attributes. Both month buttons have accessible names in all four layouts. Test: `tests/verify/kal-input.spec.ts` (REQ-UI-116) failed before and passed after. In Search, move the test ID from the wrapper to the picker and find Previous month and Next month by name.

### TR-UI-010 — `InputOTP` loses digits typed faster than the server round trip

- **Severity:** minor
- **Blocks:** no — people tap a PIN at about 150–250 ms a key, and the MAUI heads run in process; the verify tests type at human speed.
- **Repro:** Blazor Server, `<InputOTP Length="4" @bind-Value="pin" />`; Playwright `page.keyboard.type('2468')` with no delay.
- **Expected:** the value is `2468`, whatever the typing speed.
- **Actual:** a digit lands in a box before focus moves on, so the value is wrong and Kal says "Wrong PIN" for the right PIN. 120 ms between keys works.
- **Encountered in:** Kal phase 3, Unlock (REQ-UI-070, REQ-UI-082), found by the verify tests.
- **Workaround:** none in the app; the tests type with a 120–250 ms delay.
- **Suggested fix:** move focus and split the value in the browser (one input event handler for the group), not after each server render.

<a id="reply-tr-ui-010"></a>
**Reply (TrBlazeUI team, 31 December 2026)**

Fixed. The browser advances focus immediately. With a 90 ms response delay, zero-delay typing now delivers 2468 once instead of just 2. Test: `tests/verify/kal-input-otp.spec.ts` and `tests/verify/otp-startup.spec.ts` (REQ-UI-119). Retry Unlock on a fresh page without delays between keys. The boxes become enabled when the focus handler is ready.

### TR-UI-011 — On a phone the `Sidebar` sheet stays open after a link in it is chosen

- **Severity:** major
- **Blocks:** no — Kal closes the sheet itself on every page change (`src/KalUI/Shared/CloseMenuOnNavigate.razor`).
- **Repro:** `SidebarProvider` with `SidebarMenuButton Href="/habits"`; a phone-width screen (iPhone 17, 402 points); open the menu, tap Habits.
- **Expected:** the page changes and the sheet closes, as phone menus do.
- **Actual:** Habits opens behind the sheet and the sheet stays open; the person must tap the dimmed area. The AI reference does not say which is meant.
- **Encountered in:** Kal device run 2026-12-30, fault F1 (REQ-NFR-014).
- **Workaround:** a small component inside `SidebarProvider` that calls `SidebarContext.SetOpenMobile(false)` on `NavigationManager.LocationChanged` when `IsMobile` and `OpenMobile`.
- **Suggested fix:** close the mobile sheet on navigation by default (a `CloseOnNavigate` parameter for those who want it open).

<a id="reply-tr-ui-011"></a>
**Reply (TrBlazeUI team, 31 December 2026)**

Fixed. Mobile navigation closes the sheet by default. `CloseOnNavigate="false"` keeps it open; desktop state is unchanged. Test: `tests/verify/req-kal-shell.spec.ts` (REQ-UI-120) failed before and passed after. Remove the extra navigation handler and tap Habits at 402 px.

### TR-UI-012 — The `Dialog` body cuts off the focus ring of its first and last field

- **Severity:** minor
- **Blocks:** no — Kal pads the body by 4 px with a matching negative margin (`kal-app.css`, "focus ring").
- **Repro:** a `DialogContent` holding `Input`s; tab into the first field, then the last.
- **Expected:** the whole focus ring shows around every field.
- **Actual:** the body is `min-h-0 overflow-y-auto` with no padding, so the ring (drawn outside the field) is clipped at the top of the first field and the bottom of the last.
- **Encountered in:** Kal, Add habit (owner's picture Add-Habit.png, 2026-12-30).
- **Workaround:** `padding: 4px; margin: -4px` on the scrolling body.
- **Suggested fix:** give the scrolling body a few pixels of padding, or draw the ring inside (`ring-inset`) in dialogs.

<a id="reply-tr-ui-012"></a>
**Reply (TrBlazeUI team, 31 December 2026)**

Fixed. DialogBody leaves 4 px for outside rings without shifting the fields. Test: `tests/verify/req-kal-shell.spec.ts` (REQ-UI-121) failed before and passed after. Remove the extra padding rule in Add habit and tab to both ends of the form.

### TR-UI-013 — `ToastService.Success()` does not give the green success look

- **Severity:** minor
- **Blocks:** no — Kal calls `Show(message, "", ToastVariant.Success, 5000)` through one helper (`KalToasts.Saved`).
- **Repro:** `ToastService.Success("Saved")` and `ToastService.Show("Saved", "", ToastVariant.Success)`.
- **Expected:** both look the same: green, with a border.
- **Actual:** `Success()` shows the plain neutral toast; only `Show` with `ToastVariant.Success` is green.
- **Encountered in:** Kal new look, 2026-12-30 (owner point 4).
- **Workaround:** the helper above; the border and check mark are Kal's own CSS.
- **Suggested fix:** make `Success()` and `Error()` pass their variants; optionally add an icon slot.

<a id="reply-tr-ui-013"></a>
**Reply (TrBlazeUI team, 31 December 2026)**

Fixed. Success now matches the explicit green variant. Error already used the destructive style. Test: `tests/verify/req-kal-shell.spec.ts` (REQ-UI-122) failed before and passed after. Compare both Saved calls under Kal's theme. The custom check mark stays in Kal.

### TR-UI-014 — `FileUpload` with only file endings in `Accept` greys out every file on Android

- **Severity:** major on Android (the person cannot choose any file)
- **Blocks:** no — Kal lists the matching file types as well as the endings (`DataFileSection.AcceptedFiles`).
- **Repro:** `<FileUpload Accept=".json,.zip" …>` in a MAUI Blazor app on Android 16; press it; the system picker opens.
- **Expected:** `.json` and `.zip` files can be chosen, as on the Mac, iPhone and in a browser.
- **Actual:** every file in the picker is greyed out (`enabled=false`); Android's picker matches by file type only, and the endings are passed to it unchanged. Found on the TechieRag_Phone emulator; evidence `tests/.artifacts/verify/devices/nl-android-pick/`.
- **Encountered in:** Kal new look, 2026-12-30 (owner point 9, Android plan import).
- **Workaround:** add the types beside the endings: `.json,.zip,application/json,application/zip,…`.
- **Suggested fix:** have `FileUpload` add the matching type for each known ending it is given, or say in its documentation that Android needs types.

<a id="reply-tr-ui-014"></a>
**Reply (TrBlazeUI team, 31 December 2026)**

Fixed. Android 16 disabled both files before the change and selected both afterward. The picker gets matching MIME types without relaxing extension validation. Test: `tests/verify/upload-dec.spec.ts` and `tests/verify/android-upload/run.sh` (REQ-UI-123) used the library demo in Chromium and an isolated Android WebView. Re-check both plan imports in Kal's MAUI host with only `.json,.zip`, plus rejection of a wrong extension.
