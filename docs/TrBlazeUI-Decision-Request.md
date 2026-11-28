# TrBlazeUI — decisions I need from you

| | |
|---|---|
| App | TrBlazeUI |
| Written | 2026-11-28 |
| Waiting on | 1 decision. Nothing has been changed yet. |

## What happened

On 28 November I worked through the open entries in Chatur's feedback file. Your instruction was to fix what is a fault. One entry is not a fault: Chatur asks for a new component that shows a chat reply's markdown (bold, lists, code, tables) as formatted text. Today Chatur turns the markdown into HTML with its own code and puts the result in `Prose`.

Nothing in the library promises such a view, so nothing is broken. But the library already carries everything the view needs: the markdown converter and the HTML cleaner that the markdown editor uses for its preview. Whether to add a new public component is your choice, because it adds to what the library must keep working in every later release.

## What I need you to decide

### 1. Add a read-only markdown view

A small component, written `<Markdown Text="@reply" />`, that turns markdown into cleaned HTML, drops raw HTML and unsafe links, and shows it inside `Prose`. It would reuse the editor's preview code, so every app gets the same result.

| Option | What happens | What it costs |
|---|---|---|
| **A — Add it** | Chatur, and any later chat screen built on the library, drops its own converter code and uses one component. Answers Chatur's entry fully. | About two hours: the component, a test page, a browser test, the AI reference and the guides. One more component to keep working. |
| **B — Leave it** | Apps keep their own converter call. Chatur's entry stays answered "not a fault". | Nothing now. Each app keeps its own copy of the same small code and its own link check. |

**My recommendation: A** — Chatur needs it now, the parts already exist in the library, and one shared cleaner is safer than one per app.

## What I do when you answer

1. A: add the component in the Prose family, sharing the editor's converter and cleaner.
2. A: add a test page and a browser test with bold, a list, code, a table and an unsafe link.
3. A: add it to the AI reference, the UsageGuide and the CHANGELOG, and reply under Chatur's entry.
4. B: reply under Chatur's entry that it stays with the app, and close this file.

## Copy this back to me

```
TrBlazeUI: decision 1 — go with option A. Add the read-only Markdown view for Chatur's markdown entry.
```

```
TrBlazeUI: decision 1 — go with option B. No Markdown view; Chatur keeps its own converter.
```
