# Find learning material

## Overview

Discovery connects a first visit to a public lesson or saved plan. A card summarizes one resource. A topic groups cards by the skill they teach.

## Description

**Components and dependencies.** `DiscoveryPage` presents the interaction. `CatalogIndex.search` maps `Query` to `Card[]`. The [shared contracts](../../README.md) connect this feature to L2-004, L2-013, L2-020.

At `/`, the page explains both concepts with a short example of noticing and naming frustration. Four links open topics, search, guides and personal planning. A local existence check adds Resume to `/plans` without reading goals into the home view. An empty list offers guided and personal starts. A failed read shows Retry instead of claiming the list is empty.

The index builds one card per format and public ID from `/catalog.json`. Validate embedded guides with the outline resolver. Use each objective as the search summary, distinct step topics in first-use order and total step minutes. Use the format and ID together for matches and focus so an article and plan can share an ID. Each card carries title, format, topic IDs and minutes. Search trims the input, lowercases English fields and checks each title, summary and expanded topic name separately for a substring. Topic membership gates matches even for empty input. Sorting compares English titles then ordinal IDs. A single predicate per unique card prevents duplicate matches across fields. Submitting a blank query clears the keyword constraint. The page keeps the search field mounted and changes one persistent status node per submission. Search text stays out of URLs and storage.

At `/explore`, topic buttons filter the published index. Split sorted results into pages of 14. Announce the range or zero results and keep all five topics available. Keep the public topic ID, page number and triggering card ID in the current history entry. A filtered entry also keeps the matching public IDs so Back can restore the subset without storing the search text. On return, clamp the page to the current index and focus the originating link by ID. If loading fails, focus Try again and keep the entry for retry.

Only the live search field retains the query. A fresh document can show the same results with an empty field. Back restores the list before focusing that card. A missing card sends focus to the results heading. A single status region announces counts. Clear all empties both filters and focuses search. Direct links resolve by format and public ID without query text.

The reader header links to Explore. Its return link and the exercise links traverse to the preceding library entry when the Navigation API exposes that same-tab route, including a single intervening lesson before practice. Direct visits, modified clicks and unsupported browsers use a normal link to /explore. Browser Back remains available. No query text crosses documents.

**Acceptance test design.** Each row names a proposed test in `tests/acceptance/find-material.spec.mjs`. The [test strategy](../../README.md) defines shared fixtures, objects and evidence.

| Test | Given, when, then | Setup and verification |
| --- | --- | --- |
| `L2-001.1` | Given an empty profile, when home opens, then it explains emotional intelligence and self-awareness in everyday terms and offers topic browsing, search, guided learning and personal planning without sign-in. | HomePage with fresh context. Follow all four entry links and check their destination headings. |
| `L2-001.2` | Given no saved plans, when the learner opens their plans, then the empty state offers a guided plan and a personal plan creator without showing sample progress. | PlansPage after clear. Check both start buttons and absence of progress bars. |
| `L2-001.3` | Given saved work, when the learner returns home, then a resume link opens the plan list without displaying goal text on home. | HomePage after saving P. Check the goal is absent even before following Resume. |
| `L2-002.1` | Given the five areas in L2-004, when the learner selects each topic, then its heading and results include every published item tagged with it and exclude unrelated items. | DiscoveryPage with five topic sets and a dual-tag card. Compare visible titles with an independent fixture list. |
| `L2-002.2` | Given a result, when inspected, then it identifies title, format, topic and estimated minutes and opens the matching resource. | Card.open on every format. Compare metadata with fixture and destination heading with card title. |
| `L2-002.3` | Given a selected topic, when the learner opens an item and goes back, then the topic, result set and focus on the originating item are restored. | Card.open on second match then Back. Check ordered titles and focused link. |
| `L2-003.1` | Given a topic filter, when a query is submitted, then case-insensitive substring matching after trimming outer spaces returns the intersection with that topic, once per item, ordered by title then stable ID. | Submit ` PaUsE ` with empathy selected. Seed equal titles A/B, summary-only and topic-only matches, a duplicate field match and an unrelated result. Compare ordered link targets. Repeat with the topic name. |
| `L2-003.2` | Given a blank or whitespace query, when submitted, then all items in the current topic or the full catalogue without a filter appear. | Submit empty then three spaces with and without empathy. Compare complete ID sets. |
| `L2-003.3` | Given zero matches, when results appear, then an announced zero count and clear-all action appear and clearing restores the full catalogue and search focus. | Submit `zz404`. Observe status once, clear filters and check full count and focused textbox. |

## Requirements

| L2 ID | Refines (L1) | Requirement |
| --- | --- | --- |
| `L2-001` | `L1-001` | Give a new learner a choice between learning and personal practice. |
| `L2-002` | `L1-001` | Expose the same published resources through browsing and direct links. |
| `L2-003` | `L1-001` | Search published titles, summaries and topic names across articles, videos, guided plans and exercises. |

## Diagrams

### C4 context

The learner uses Sento to find learning material.

![Find learning material — C4 context](diagrams/c4-context.png)

### C4 container

The Sento web app accesses catalog and plan summary through JSON and IndexedDB.

![Find learning material — C4 container](diagrams/c4-container.png)

### C4 component

`DiscoveryPage` delegates `Query` processing to `CatalogIndex`.

![Find learning material — C4 component](diagrams/c4-component.png)

### Class structure

`Query` carries the fields that `CatalogIndex` uses for this operation.

![Find learning material — Class structure](diagrams/class-structure.png)

### First visit

`L2-001` — The home view reads only the presence of saved work. A failed lookup leaves the public entry points available.

![Find learning material — First visit](diagrams/sequence-l2-001.png)

### Topic catalogue

`L2-002` — Topic membership selects the cards. Returning from a resource restores the originating card.

![Find learning material — Topic catalogue](diagrams/sequence-l2-002.png)

### Search and recovery

`L2-003` — The index applies the topic before sorting matches. Clear all restores the full list after a miss.

![Find learning material — Search and recovery](diagrams/sequence-l2-003.png)

### Home and saved work

Serve the same home document at the preview and test roots. Use /explore#search for keyboard focus, /guides for both outlines and /plans#goal for drafting. Resume targets the saved section of /plans. Count both stores in one read-only transaction, including guides with zero finished steps. Refresh on history restoration and removal. List saved guides beside personal work and keep both starts available when empty. No goal or private identifier enters home.
