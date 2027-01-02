# 051 — Apply the gold, coral and green palette

**Status:** Completed · **Type:** Slice · **Journey:** J16 · **Effort:** 1 day

## Goal

See one palette of gold, coral, green, white and black across the designs, the mocks and the app.

## Dependencies

None.

## Requirements

[L2-019.5](../specs/L2.md#l2-019-visual-accessibility) — Use the palette for actions, danger, artwork and the page while L2-019.1 contrast still holds.

## Design

[Operate each view](../detailed-designs/access/operate-each-view/README.md) · [Design system color](../design-system/foundations/color.html) · [Foundations mock](../mocks/pages/reference/foundations.html) · Magic Patterns [design system](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=gLSSA7H3e11fokX6cDfwWf) and [interaction states](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=fibpqVusNesJax9QkeqRgo)

## Definition of done

- [x] 1. L1/L2 requirements added or updated
- [x] 2. Journeys updated at start
- [x] 3. Magic Patterns design confirmed (UI)
- [x] 4. HTML mocks match the design (UI)
- [x] 5. Design system updated (UI)
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and failing, then passing; `npm test` green
- [x] 8. Requirement statuses, journeys and this issue's status updated; pushed to `main`

## Notes

Parent — [034](034-operate-and-review-the-release-safely.md).

The requested colors are `#DCC573`, `#EA7671`, `#5C8F57`, `#FFFFFF` and `#000000`.

| Color | Use |
|---|---|
| Green | Primary actions, progress, checked controls, field edges |
| Coral | Destructive actions, errors, logo dot |
| Gold | Pressed controls, focus in the dark theme, hero tint, artwork |
| White | Page and cards in the light theme, text in the dark theme |
| Black | Text and focus in the light theme, labels on green and coral |

White on green measures 3.9 to 1 and on coral 2.9 to 1, both short of the 4.5 that
L2-019.1 needs, so their labels are black. Coral is also too pale to edge a control on
white, so a darker coral, `#A8433E`, outlines destructive buttons and invalid fields.
Topic cards use tints so their names stay readable. The dark theme is not drawn in Magic
Patterns. Its surfaces are dark shades of the green.

The Bozza logos in `docs/assets` keep their colors, because they belong to the tooling.

### Renamed swatches

Swatch names contain their value, so they changed with it. Code still using an old name
loses its color.

| Old | New | Use |
|---|---|---|
| `--swatch-163f36` | `--swatch-000000` | Ink, artwork |
| `--swatch-faf8f1` | `--swatch-ffffff` | Page |
| `--swatch-fff4d8` | `--swatch-ffffff` | Artwork figure |
| `--swatch-a1361d` | `--swatch-ea7671` | Destructive actions |
| `--swatch-da532f` | `--swatch-ea7671` | Logo dot |
| `--swatch-ff7544` | `--swatch-ea7671` | Artwork sun |
| `--swatch-ffbe75` | `--swatch-dcc573` | Artwork hill |
| `--swatch-dd975d` | `--swatch-dcc573` | Pressed ring |
| `--swatch-518574` | `--swatch-5c8f57` | Artwork hill |
| `--swatch-71857c` | `--swatch-5c8f57` | Control edges |
| `--swatch-285d52` | `--swatch-7da579` | Hover |
| `--swatch-e5efe4` | `--swatch-ebf2ea` | Success notice |
| `--swatch-ffcfaa` | `--swatch-f5bbb8` | Name emotions |
| `--swatch-d6ddfa` | `--swatch-f1e8c7` | Notice patterns |
| `--swatch-e3eab8` | `--swatch-bed2bc` | Practice empathy |
| `--swatch-c0e3d8` | `--swatch-dee9dd` | Self-regulation |
| `--swatch-f5d1db` | `--swatch-fbe4e3` | Reflection |
| `--swatch-173e37` | `--swatch-21331f` | Player |
| `--swatch-346459` | `--swatch-3f623c` | Player hover |
| `--swatch-0d2520` | `--swatch-101a0f` | Captions |
| `--swatch-e0e1de` | `--swatch-e6e6e6` | Disabled fill |
| `--swatch-525853` | `--swatch-595959` | Disabled text |
| `--swatch-102f2bb3` | `--swatch-000000b3` | Dialog backdrop |

### L2-019.5

`npx playwright test tests/acceptance/operate-each-view.spec.mjs -g 'L2-019.5'`

## Verification

The new case first failed on the previous colors, at 390 and 1440 px in both themes. It
passes now. All contrast pairs pass in both themes, and the contrast and automated A and AA
checks of 042 still pass on every view they cover.

Both lesson videos were redrawn from the recolored mocks with their sound unchanged. Their
pinned hashes, and the one in the synthetic illustration approval used by the tests, now
name the new files. The videos still need the human review listed in
[alternatives](../videos/alternatives.md).

The dark theme and the topic tints are derived from the five colors and need the design
owner's approval.
