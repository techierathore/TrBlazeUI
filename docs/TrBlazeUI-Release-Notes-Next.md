# TrBlazeUI — next release

For the GitHub Release body. The owner names the version when cutting it; this file is renamed to
`TrBlazeUI-Release-Notes-<version>.md` then. All five packages share the version. Full detail is in
`CHANGELOG.md` under [Unreleased].

## ⚠ Read before upgrading

- **All five packages now need `Microsoft.AspNetCore.Components.Web` 10.0.16 or later** (before:
  10.0.3). Versions 10.0.0 to 10.0.15 bring in `Microsoft.Extensions.Validation` with a high-severity
  advisory, GHSA-rqwp-67g9-2w53. An app that names an older `Microsoft.AspNetCore.Components.*`
  version in its own project file stops at restore with NU1605 (package downgrade): raise that
  version to 10.0.16.
- **`TimePicker` and `DatePicker` take a value only when OK is pressed.** Choosing a day no longer
  closes the calendar. Cancel, Escape and a click outside keep the value that was there before. A
  browser test that sets a date or time must now also press "OK".
- **`DateRangePicker`'s Clear waits for Apply**, and it has a Cancel button.
- An enabled `Command` or `Combobox` item no longer carries `aria-disabled="false"` or
  `data-disabled="false"`. A test or style that matched `"false"` must look for the attribute's absence.
- A `Calendar` or `DatePicker` with `MinDate` or `MaxDate` now lists only those years (plus the year
  on show) in its year list.
- **A `Combobox` `Id` now lands on the button, no longer on the wrapper.** Before, `Id="pick"` (or
  `id="pick"`) was written on the Combobox's outer `<div>`. Now it is written on the
  `role="combobox"` button inside it. An app that styled the wrapper by that id, looked it up in a
  script, or pointed a test at it must change that: select the button instead, or put the Combobox
  inside a `<div>` of your own that carries the id. In return, `<Label For="pick">` now reaches the
  control.

## Added

- `InputOTP.Mask` hides a numeric code. `Input.FocusAsync()` and `Textarea.FocusAsync()` move focus after rendering.
- `CodeEditor` reports line-number clicks and caret changes. It accepts breakpoint, unbound and stopped markers and selects a line with `SelectLineAsync`.

- `PopoverContent.CloseAsync()`: close a popover from a button inside it.
- `<Markdown Text="@reply" />`, a read-only view for markdown the app did not write.
- `DataTable.ManualSorting`, with `OnSort`, for a page that sorts and pages its own rows.
- `Combobox.AutoWidth` and `PopoverContent.MinTriggerWidth`: a list that grows to its longest item.

## Fixed

- `FileUpload` supplies matching MIME types to the Android picker for known extensions such as `.json` and `.zip`. It still checks the original filter.

- Rapid Server typing no longer drops PIN digits. Clearing the bound value resets the boxes.
- The mobile sidebar closes on navigation. Set `CloseOnNavigate="false"` to keep it open.
- `Item` follows `Href` without requiring `AsChild="a"`. Input handles explicit `oninput` binding. DateRangePicker forwards trigger attributes and names its month buttons.
- `DialogBody` leaves room for focus rings. `ToastService.Success()` uses the success style.
- Rich text wraps at normal spaces. Existing saved HTML is not rewritten.

- Choice lists, popovers, menus and tooltips open under their box on a page zoomed with CSS `zoom`.
- The calendar year list reaches as far as `MinDate` and `MaxDate`.
- Enabled `Command` and `Combobox` items no longer read as disabled.
- **A `SelectItem` with only `Text` draws it** (consumer entry TR-016). The open list showed blank rows
  and the closed list showed the raw value; both now show `Text`. Child content still wins when both
  are given.
- **`Combobox.Id` is a parameter on the trigger button** (consumer entry TR-021), as above.

## Documentation

- The AI reference shows offline Quill setup and explains when the phone menu is present.

- `FileUpload.DropzoneContent` is in the AI reference with an example (consumer entry TR-019).
- A `Select` inside a modal `Dialog` opens above it (consumer entry TR-022): already so after 2.1.4; now held by a test.
