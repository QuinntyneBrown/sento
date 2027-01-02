# Sento design system

Open [the field guide](index.html) locally. Extracted on 30 December 2026 from [148 mock states](../mocks/README.md) at af71645. The [review](../mocks/review.md) covers the pinned Magic Patterns inventory.

## Foundations

| Page | Purpose |
|---|---|
| [Color](foundations/color.html) | White holds the page and black carries text. Green marks primary actions, gold highlights and coral is reserved for irreversible choices and errors. |
| [Typography](foundations/typography.html) | Georgia introduces a lesson. System sans carries instructions, controls and reading text. |
| [Spacing](foundations/spacing.html) | Use a four-pixel rhythm to distinguish a field group from the next decision. |
| [Layout](foundations/layout.html) | A centered 1140px shell frames a narrower reading column. |
| [Elevation](foundations/elevation.html) | Prefer a border for content and reserve floating surfaces for temporary decisions. |
| [Shape](foundations/shape.html) | Roundness increases with the size of the surface. |
| [Motion](foundations/motion.html) | Use a brief transition only to connect an action with its result. |
| [Iconography](foundations/iconography.html) | Use Lucide line icons alongside short, explicit verbs. |
| [Theming](foundations/theming.html) | Map primitives to roles before assigning component aliases. |
| [Responsive](foundations/responsive.html) | Let content stack before names, controls or lesson titles collide. |
| [Accessibility](foundations/accessibility.html) | WCAG 2.2 AA is the release target. Test the whole task with a keyboard and assistive technology. |
| [Content](foundations/content.html) | Invite a small, practical step without diagnosing how a learner feels. |

## Reading and recovery

Use a single reading column. Put the example in a rounded surface after the objective. Keep the primary action in flow after the instructions. Use a named link for the exercise and a button to retry an interrupted read. On failure, replace the loading status with one alert and focus the retry button. Use the existing focus ring in both themes.

## Library search

Keep the labelled [search field](components/text-field.html) and [topic chips](components/chip.html) in place when replacing [cards](components/card.html). Use one polite count beside **Clear all**. On [no matches](../mocks/pages/library/no-results.html), offer a shorter phrase. Clearing selects **All topics** and returns [visible focus](../mocks/pages/library/focus.html) to the empty field. Reserve alerts for loading failures.

## Components

Context links indicate core extensions rather than an existing product control. Additional variants are examples.

| Component | Variants | States | Source |
|---|---|---|---|
| [Accordion](components/accordion.html) | single, multiple, icons | default, hover, focus, active, disabled, expanded | [Mock](../mocks/pages/video/transcript.html) |
| [Alert](components/alert.html) | info, success, warning, danger, banner, actions, dismissible | default, hover, focus, active, disabled, resolved | [Mock](../mocks/notifications/progress/danger.html) |
| [Avatar](components/avatar.html) | image, initials, icon, group, status | default | [Context](../mocks/pages/home/default.html) |
| [Badge](components/badge.html) | neutral, info, success, warning, danger, solid, count | default | [Mock](../mocks/pages/reference/components.html) |
| [Breadcrumb](components/breadcrumb.html) | full, collapsed | default, hover, focus, active, disabled, current | [Context](../mocks/pages/article/default.html) |
| [Button](components/button.html) | primary, secondary, ghost, link, danger, leading, trailing, icon-only, block | default, hover, focus, active, disabled, loading, pressed, expanded | [Mock](../mocks/pages/editor/default.html) |
| [Button group](components/button-group.html) | segmented, toolbar | default, hover, focus, active, disabled, pressed | [Mock](../mocks/pages/library/topic.html) |
| [Card](components/card.html) | default, interactive, header-footer, media, selected | default, hover, focus, active, disabled, selected | [Mock](../mocks/pages/library/default.html) |
| [Checkbox](components/checkbox.html) | single, group, description | default, hover, focus, active, disabled, checked, indeterminate, invalid | [Mock](../mocks/pages/editor/selected.html) |
| [Chip](components/chip.html) | filter, removable, static | default, hover, focus, active, disabled, selected | [Mock](../mocks/pages/library/topic.html) |
| [Container](components/container.html) | container, grid, stack, cluster | default | [Mock](../mocks/pages/home/default.html) |
| [Description list](components/description-list.html) | horizontal, vertical | default | [Context](../mocks/pages/credits/default.html) |
| [Dialog](components/dialog.html) | default, destructive, form, scrollable, sheet | default, hover, focus, active, disabled, open, busy, invalid, failed | [Mock](../mocks/dialogs/delete/default.html) |
| [Divider](components/divider.html) | horizontal, vertical, label | default | [Mock](../mocks/pages/editor/default.html) |
| [Empty state](components/empty-state.html) | first-run, no-results, permission, error | default, hover, focus, active, disabled, recovered | [Mock](../mocks/pages/library/no-results.html) |
| [Error page](components/error-page.html) | 404, 403, 500, offline, maintenance | default, hover, focus, active, disabled, recovered | [Mock](../mocks/pages/service/error.html) |
| [Form field](components/form-field.html) | hint, counter, error | default, hover, focus, active, disabled, invalid, readonly | [Mock](../mocks/pages/editor/invalid.html) |
| [Form layout](components/form-layout.html) | single, two-column, inline, actions, summary | default, hover, focus, active, disabled, invalid, submitting | [Mock](../mocks/pages/editor/default.html) |
| [Hero](components/hero.html) | welcome, returning | default, hover, focus, active, disabled, returning | [Mock](../mocks/pages/home/default.html) |
| [Inline message](components/inline-message.html) | hint, error, success | default | [Mock](../mocks/pages/editor/invalid.html) |
| [Link](components/link.html) | inline, standalone, external | default, hover, focus, active, disabled, visited | [Mock](../mocks/pages/editor/invalid.html) |
| [List](components/list.html) | simple, two-line, icon, interactive, divided | default, hover, focus, active, disabled, selected | [Mock](../mocks/pages/plan/default.html) |
| [Menu](components/menu.html) | icons, shortcuts, sections, danger, checkable | default, hover, focus, active, disabled, open, checked | [Context](../mocks/pages/plan/default.html) |
| [Pagination](components/pagination.html) | numbered, simple, page-size | default, hover, focus, active, disabled, current | [Mock](../mocks/pages/library/long.html) |
| [Player](components/player.html) | playback, captions, transcript | default, hover, focus, active, disabled, loading, playing, paused, ended, error | [Mock](../mocks/pages/video/playing.html) |
| [Progress bar](components/progress-bar.html) | determinate, indeterminate, labelled, success, danger | default, complete | [Mock](../mocks/pages/plan/default.html) |
| [Radio group](components/radio-group.html) | vertical, horizontal, card | default, hover, focus, active, disabled, checked, invalid | [Context](../mocks/pages/editor/default.html) |
| [Select](components/select.html) | native, placeholder | default, hover, focus, active, disabled, invalid | [Context](../mocks/pages/library/default.html) |
| [Sidebar](components/sidebar.html) | grouped, collapsible, badges, icons | default, hover, focus, active, disabled, current, expanded | [Context](../mocks/pages/library/default.html) |
| [Skeleton](components/skeleton.html) | text, title, circle, rectangle, card, row | default | [Mock](../mocks/pages/library/loading.html) |
| [Skip link](components/skip-link.html) | skip | default, hover, focus, active, disabled, focused | [Mock](../mocks/pages/home/default.html) |
| [Slider](components/slider.html) | single, range, ticks | default, hover, focus, active, disabled, changed | [Mock](../mocks/pages/video/paused.html) |
| [Spinner](components/spinner.html) | inline, standalone | default | [Context](../mocks/pages/editor/submitting.html) |
| [Stepper](components/stepper.html) | horizontal, vertical, descriptions | default, hover, focus, active, disabled, current, complete, error | [Mock](../mocks/pages/outline/default.html) |
| [Switch](components/switch.html) | left, right, description | default, hover, focus, active, disabled, on, off | [Context](../mocks/pages/video/playing.html) |
| [Table](components/table.html) | default, dense, sortable, selectable, actions, sticky, expandable, responsive | default, hover, focus, active, disabled, loading, empty, error, selected | [Context](../mocks/pages/publisher/default.html) |
| [Tabs](components/tabs.html) | underline, pill, counts, scrollable | default, hover, focus, active, disabled, selected | [Context](../mocks/pages/library/topic.html) |
| [Text field](components/text-field.html) | search, text, email, password, number, prefix, suffix, icon, counter | default, hover, focus, active, disabled, invalid, readonly, required | [Mock](../mocks/pages/library/default.html) |
| [Textarea](components/textarea.html) | auto-grow, counter | default, hover, focus, active, disabled, invalid, readonly, required | [Mock](../mocks/pages/editor/default.html) |
| [Toast](components/toast.html) | info, success, warning, danger, action, stacked | default, hover, focus, active, disabled, leaving | [Context](../mocks/notifications/progress/success.html) |
| [Tooltip](components/tooltip.html) | text, shortcut | default, hover, focus, active, disabled, visible | [Context](../mocks/pages/video/playing.html) |
| [Top bar](components/top-bar.html) | actions, search, tabs, compact | default, hover, focus, active, disabled, current | [Mock](../mocks/pages/home/default.html) |

## Patterns

| Page | Purpose |
|---|---|
| [Forms](patterns/forms.html) | Collect a goal before choosing exercises. |
| [Feedback and loading](patterns/feedback.html) | Explain whether a change has taken effect. |
| [Empty and error states](patterns/empty-error.html) | Recover from a search with no matches. |
| [Navigation and page structure](patterns/navigation.html) | Keep a path back to the lesson collection. |
| [Dialogs and overlays](patterns/dialogs.html) | Confirm deletion without losing context. |
| [Data tables and lists](patterns/tables.html) | Compare releases or scan available lessons. |
| [Notifications](patterns/notifications.html) | Report a saved exercise without interrupting practice. |
| [Content and tone](patterns/content.html) | Write the next useful action in plain language. |

## Tokens and use

Load [tokens.css](tokens/tokens.css) and then [components.css](assets/components.css). Wrap product examples in `.sento`. The [DTCG export](tokens/tokens.json) follows the repository exporter’s format. Read aliases against the default tree and apply the dark overrides in each token’s `$extensions["com.agent-toolkit"].themes.dark`. Consumers requiring structured dimensions, shadows or typography should convert the exporter’s CSS strings during import. The [contrast pairs](tokens/contrast-pairs.json) include text, outlines, status surfaces, player controls and pastel lesson cards.

The guide runs from disk. Open a component’s States section to expand each variant. The examples are review fixtures. Use [Forms](patterns/forms.html) for validation and recovery, [Dialogs](patterns/dialogs.html) for native focus behavior and [Tables](patterns/tables.html) for keyboard sorting. Use fictional text. Only the guide theme persists. The shared sidebar links every page. When adding a page, update all copies of the navigation, the index cards and the tables here.

## Drift and changelog

1 January 2027 · [051](../issues/051-apply-the-gold-coral-and-green-palette.md) rebuilt every color from gold `#DCC573`, coral `#EA7671`, green `#5C8F57`, white and black. Swatch names follow their new values. `--action` is new and fills primary controls, and the blue ramp is gone, so information colors use neutrals. Earlier entries below describe the palette this replaced.

30 December 2026 · Preserved the starter token names and merged the Sento palette and source measurements. The mock asset entry points now import the shared files. The previous local palette and contrast list have moved into this system.

| Source | Observation | Decision |
|---|---|---|
| [Welcome](../mocks/pages/home/default.html) | The starter used blue actions and a gray canvas. | Map canvas, surface, text, border, action, hover, selection, destructive and focus aliases to paper, pine, rust and the Sento state roles. Keep supporting ramps for statuses. |
| [Component reference](../mocks/pages/reference/components.html) | The starter used 2px focus with a 2px gap. | Use a 3px ring with a 4px gap and leave 8px between labels and fields. Preserve 24px minimum and 44px comfortable targets. |
| [Library](../mocks/pages/library/default.html) | Body text measured 17px, with fractional control gaps and 22px card corners. | Use 16px system sans and regular Georgia for display and the first two heading levels. Snap common gaps and padding to 8, 12, 16, 20 and 24px. Field, card and hero corners move from 14, 22 and 34px to 16, 24 and 32px. Use full rounding for actions. |
| [Article](../mocks/pages/article/default.html) | The starter shell and prose measure were wider than the source. | Move 1280px to 1140px, 65ch to 60ch and the header from 56 to 88px. Keep fluid heading clamps, 91% shell, 740px article column and source-specific wrap thresholds. |
| [Delete](../mocks/dialogs/delete/default.html) | A desktop dialog needs a bound and elevated surfaces need readable secondary copy. | Retain the corrected 500px cap and sheet under 640px. Use a lighter raised dark surface with the line role for secondary text. Original muted pairing measured 4.13 to 1. |
| [Video](../mocks/pages/video/paused.html) | Artwork, captions and transport use fixed colors in both modes. | Preserve the art swatches and contrast-tested media roles, including the previously corrected 24px seek target. |
| [Loading](../mocks/pages/library/loading.html) | Motion is unnecessary to communicate progress. | Keep skeletons still and reduce transition tokens from 0.01ms to zero when requested. Retain the four shadow levels and supporting type scale. |

## Verification

Run from the repository root after `npm ci` with Chromium and Python 3 available.

```sh
s=.agents/skills/extracting-design-systems/scripts
python3 .agents/skills/writing-html-mocks/scripts/check_mocks.py docs/mocks
python3 "$s/harvest_styles.py" docs/mocks --classes
python3 "$s/tokens_to_json.py" docs/design-system/tokens/tokens.css
python3 "$s/check_design_system.py" docs/design-system
python3 "$s/check_contrast.py" docs/design-system/tokens/tokens.css
npm test
npx playwright test tests/mocks.spec.mjs tests/design-tokens.spec.mjs tests/design-system.spec.mjs
```

| Criterion and executable evidence | Red result | Verified result |
|---|---|---|
| Shared kit and theme export · [token spec](../../tests/design-tokens.spec.mjs) | No shared stylesheet import or ink role | Both file contracts pass. Export matches regeneration. |
| Inventory and structure · [mock suite](../../tests/mocks.spec.mjs), [guide suite](../../tests/design-system.spec.mjs) and both structure scripts | No guide index, catalog or sections | 75 frame IDs plus 73 derived states, 148 indexed mocks in 21 groups. 63 guide pages, 12 foundations, 42 components and 8 patterns. Both structure checks return zero errors and warnings. |
| L2-017 and L2-019 · guide layout and catalog tests | No pages to render. Theme examples later duplicated IDs. | 307 CSS names each documented once on foundations. All 378 guide renders fit at 360, 768 and 1280px in both themes. All 42 expanded component matrices pass the 320px target, ID reference and width checks. |
| L2-018 · guide journeys with [page objects](../../tests/design-page.mjs) | Routes returned 404. Field clearance measured 3.8px. Sorting stayed ascending. Deselected filter retained its check and the time stayed at 20 seconds. | Keyboard navigation, theme toggle, invalid draft correction, Escape, confirmation, focus return, menus, tabs, sorting, selection, seeking and status recovery pass. |
| L2-019 · contrast script and preference checks | Dark metadata on raised surfaces failed AA | 96 pairs per theme, 192 passes. Forced-color and reduced-motion token checks pass. |
| Regression · commands above | Existing inventory used as baseline | 3 issue viewer tests, 14 mock tests, 2 token checks and 7 guide tests pass. File and contrast checks inspect source directly because these contracts exist outside browser interaction. |

Chromium 148.0.7778.96 captured 888 mock views and 378 guide views at 360 × 800, 768 × 1024 and 1280 × 800. The mock contact sheet and representative enlarged views were inspected. Reviewed the index, color specimens and state matrices for Button, Text field and Dialog at 360 and 1280 in both themes. Checked focus clearance, dark surfaces, overflow and clipping. To repeat, serve `docs/` locally, set `?theme=light` or `?theme=dark`, hide mock chrome with `&chrome=0`, await document fonts and capture the named sections. The gallery screenshot helper excludes the index, so capture that separately.

## Outstanding checks

Each component’s Sources section identifies its context and remaining review. Confirm the 73 extrapolated states, added core variants and dark styling with the design owner. The [pinned review](../mocks/review.md) records light frame comparisons before normalization. No new approval or pixel parity with the design canvas is implied. Run VoiceOver and a second screen reader on the actual dialog, form and table, then test zoom, orientation, live announcements, real playback and persistence in the running application before claiming WCAG conformance. This documentation slice makes no application or deployment change.
