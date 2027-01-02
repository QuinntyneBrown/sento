# Operate each view

## Overview

The application shell provides reading order, navigation and feedback across both journeys. A focus target is the element that receives keyboard input after a view changes.

## Description

**Components and dependencies.** `AppShell` presents the interaction. `FocusManager.present` maps `ViewState` to `FocusTarget`. The [shared contracts](../../README.md) connect this feature to L2-001–L2-014, L2-020–L2-021.

The shell uses semantic landmarks, one main heading and native controls. Source order follows reading order. Meaningful images carry equivalent text and decorative images have empty alternatives. The focus manager moves to the heading on navigation and restores the opener after Escape. A modal makes siblings inert, cycles focus inside and restores the prior context on close. A removed trigger falls back to the list heading.

A persistent live region receives one update per committed event. Inline errors remain linked to fields. The manager avoids a second alert for the same announcement. Focus rings stay clear of sticky controls. A single column below 576 CSS pixels expands through the five specified bands. Grids allow shrinking, text wraps, media scales and dialogs scroll internally. Layout changes preserve mounted drafts.

Semantic theme tokens supply text, border and focus colors. Gold `#DCC573`, coral `#EA7671`, green `#5C8F57`, white and black are the only source colors, and every other tone is a tint or shade of them. `--action` fills primary controls with green and `--rust` fills destructive ones with coral. Both take black labels, because white on either falls below 4.5 to 1. `--alert-edge` is a darker coral that outlines destructive buttons and invalid fields on white. Error text and completion labels accompany color. Controls reserve at least 24 by 24 CSS pixels with tap alternatives for dragging. Reduced motion removes decorative transitions. The release review covers each theme and interaction state against WCAG 2.2 AA.

**Sticky navigation (L2-017.4).** The shared shell keeps its opaque header in document flow and pins it at the top of the root scroll area. A resize observer measures the border box after wrapping or text enlargement and updates root scroll padding. Reserve space for the focus outline too. Keep the skip link above the header and native modal dialogs above both. No scroll handlers or changes to history are needed.

**Acceptance test design.** Each row names a proposed test in `tests/acceptance/operate-each-view.spec.mjs`. The [test strategy](../../README.md) defines shared fixtures, objects and evidence.

| Test | Given, when, then | Setup and verification |
| --- | --- | --- |
| `L2-017.1` | Given widths of 320, 575, 576, 767, 768, 991, 992, 1199, 1200 and 1440 CSS pixels, when each state renders, then no content overlaps, clips or requires page-level horizontal scrolling and every action remains reachable. | Sweep state catalogue at all widths. Compare root bounds, control hit tests and reviewed screenshots including overlays. |
| `L2-017.2` | Given widths below 576 pixels, when viewing lists and forms, then content stacks in a single column and media fits the available width. | Check 320 and 575 layouts for monotonic row positions and contained player edges. |
| `L2-017.3` | Given an unfinished draft, when rotating the device or enlarging text to 200 percent, then values, selection and access to submit and cancel remain intact. | Fill draft with long goal and E1. Rotate and zoom text, then exercise submit and cancel in separate runs. |
| `L2-017.4` | Scroll each learner layout and skip to main content. | Check banner position and destination clearance in both themes on phone and desktop. |
| `L2-018.1` | Given keyboard-only input, when traversing both journeys including media controls, then focus is visible and unobscured in reading order, every control operates without a pointer and no focus trap prevents exit. | Run both flows by Tab, Shift+Tab, Enter, Space and arrows. Review focus screenshots and exit player controls. |
| `L2-018.2` | Given a modal, when opened and dismissed with Escape, then focus moves inside, stays inside while open and returns to its trigger on dismissal. | Open deletion modal by keyboard. Cycle both directions, Escape and inspect trigger focus. |
| `L2-018.3` | Given a screen reader, when navigating each view, then headings and landmarks identify sections, controls expose name, role and state, meaningful images have equivalent text and decorative images are ignored. | Review accessibility tree and screen reader output on each state with meaningful and decorative images. |
| `L2-018.4` | Given a changed result count, validation error, save outcome or progress update, when it appears, then assistive technology announces the change once without requiring manual discovery. | Record speech for count, invalid save, corrected save and check. Compare one utterance per event. |
| `L2-019.1` | Given every interactive state, when measured, then normal text contrast is at least 4.5 to 1, large text and required control boundaries at least 3 to 1 and color alone never indicates error or completion. | Measure computed foreground and composited backgrounds in both themes including hover, focus and errors. Review without color. |
| `L2-019.2` | Given a touch device, when operating both journeys, then standalone targets measure at least 24 by 24 CSS pixels and every drag action has a tap alternative. | Measure standalone bounding boxes on touch project and finish flows using taps including seek. |
| `L2-019.3` | Given reduced motion enabled, when navigating, then nonessential animation is suppressed and no media starts automatically. | Emulate reduced motion before navigation. Check animation list and paused player on entry. |
| `L2-019.4` | Given a release candidate, when automated scans and manual reviews of applicable A and AA criteria cover every view, then zero confirmed violations remain and the review records devices, criteria and results. | Run automated audit per state. Attach manual criterion matrix with device and disposition and repeat affected states after fixes. |
| `L2-019.5` | Given either theme, when a learner view renders, then actions, danger, artwork and the page use the palette. | Read computed fills on home and the component reference in both themes at 390 and 1440. |

## Requirements

| L2 ID | Refines (L1) | Requirement |
| --- | --- | --- |
| `L2-017` | `L1-008` | Apply the viewport matrix to every screen, including overlays, player, transcript, forms, errors and empty states. |
| `L2-018` | `L1-008` | Support independent operation of every journey. |
| `L2-019` | `L1-008` | Use WCAG 2.2 AA as the proposed conformance target. |

## Diagrams

### C4 context

The learner uses Sento to operate each view.

![Operate each view — C4 context](diagrams/c4-context.png)

### C4 container

The Sento web app accesses shell and theme through HTML and CSS.

![Operate each view — C4 container](diagrams/c4-container.png)

### C4 component

`AppShell` delegates `ViewState` processing to `FocusManager`.

![Operate each view — C4 component](diagrams/c4-component.png)

### Class structure

`ViewState` carries the fields that `FocusManager` uses for this operation.

![Operate each view — Class structure](diagrams/class-structure.png)

### Responsive layouts

`L2-017` — The layout responds to width changes without reconstructing the draft.

![Operate each view — Responsive layouts](diagrams/sequence-l2-017.png)

### Keyboard and assistive technology

`L2-018` — The dialog isolates focus while open. Escape restores the saved trigger.

![Operate each view — Keyboard and assistive technology](diagrams/sequence-l2-018.png)

### Visual accessibility

`L2-019` — The shell resolves motion preferences before presentation. Playback awaits an explicit action.

![Operate each view — Visual accessibility](diagrams/sequence-l2-019.png)
