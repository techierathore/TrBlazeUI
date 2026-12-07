# TrBlazeUI — decisions I need from you

| | |
|---|---|
| App | TrBlazeUI |
| Written | 2026-11-28, added to 2026-12-07 |
| Waiting on | 2 decisions. Nothing has been changed for either. |

## What happened

On 28 November I worked through the open entries in Chatur's feedback file. Your instruction was to fix what is a fault. One entry is not a fault: Chatur asks for a new component that shows a chat reply's markdown (bold, lists, code, tables) as formatted text. Today Chatur turns the markdown into HTML with its own code and puts the result in `Prose`.

Nothing in the library promises such a view, so nothing is broken. But the library already carries everything the view needs: the markdown converter and the HTML cleaner that the markdown editor uses for its preview. Whether to add a new public component is your choice, because it adds to what the library must keep working in every later release.

On 7 December you said one consuming project is private and that its name and screen names stay out of every public record. I removed the name from the library's source comments, the changelog and the release notes. It is still in older records in this repository.

## What I need you to decide

### 1. Add a read-only markdown view

A small component, written `<Markdown Text="@reply" />`, that turns markdown into cleaned HTML, drops raw HTML and unsafe links, and shows it inside `Prose`. It would reuse the editor's preview code, so every app gets the same result.

| Option | What happens | What it costs |
|---|---|---|
| **A — Add it** | Chatur, and any later chat screen built on the library, drops its own converter code and uses one component. Answers Chatur's entry fully. | About two hours: the component, a test page, a browser test, the AI reference and the guides. One more component to keep working. |
| **B — Leave it** | Apps keep their own converter call. Chatur's entry stays answered "not a fault". | Nothing now. Each app keeps its own copy of the same small code and its own link check. |

**My recommendation: A** — Chatur needs it now, the parts already exist in the library, and one shared cleaner is safer than one per app.

### 2. The private project's name in older records

The name is still in that project's feedback file under `docs/`, the checklist, the two guides, other feedback files, a mock-up, three demo test pages and several browser tests. The package already published carries it in one code comment, and past commits keep it.

| Option | What happens | What it costs |
|---|---|---|
| **A — Clean the current files** | I rename the feedback file and the demo page, and replace the name in the working files. | About an hour. Past commits and published packages still hold it. |
| **B — Leave them** | Only new records stay clean. | Nothing now. Anyone reading the repository sees the name. |

**My recommendation: A** — it is cheap, and every later release is then clean.

## What I do when you answer

1. Decision 1, A: add the component in the Prose family, with a test page, a browser test, and the AI reference, UsageGuide and CHANGELOG entries.
2. Decision 1, B: reply under Chatur's entry that it stays with the app.
3. Decision 2, A: clean the files, then run the build and the affected tests.
4. Decision 2, B: change nothing.

## Copy this back to me

```
TrBlazeUI: decision 1 — go with option A. Add the read-only Markdown view for Chatur's markdown entry.
```

```
TrBlazeUI: decision 1 — go with option B. No Markdown view; Chatur keeps its own converter.
```

```
TrBlazeUI: decision 2 — go with option A. Clean the private project's name from the working files.
```

```
TrBlazeUI: decision 2 — go with option B. Leave the older records as they are.
```
