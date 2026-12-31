# 047 — Keep the header visible

**Status:** Completed · **Type:** Slice · **Journey:** J16 · **Effort:** 1 day

## Goal

Keep primary navigation within reach while learners scroll on phones and desktops.

## Dependencies

None.

## Requirements

[L2-017 Responsive layouts](../specs/L2.md#l2-017-responsive-layouts)

## Design

[Operate each view](../detailed-designs/access/operate-each-view/README.md) · [Navigation](../design-system/patterns/navigation.html) · [Library focus mock](../mocks/pages/library/focus.html) · [Magic Patterns library](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=drMJXfB7hcm9c7niuP2eFF)

## Acceptance tests

### L2-017.4

Scroll the home, library and reader layouts. Check the header stays at the viewport top and skip navigation lands below it, including when links wrap.

`npx playwright test tests/acceptance/operate-each-view.spec.mjs -g 'L2-017.4'`

## Definition of done

- [x] 1. L1/L2 requirements added or updated
- [x] 2. Journeys updated at start
- [x] 3. Magic Patterns design confirmed (UI)
- [x] 4. HTML mocks match the design (UI)
- [x] 5. Design system updated (UI)
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and failing, then passing; `npm test` green
- [x] 8. Requirement statuses, journeys and this issue's status updated; pushed to `main`

## Verification

The first run scrolled Home’s header 578 px above the phone viewport and 94 px above the desktop viewport. After pinning it, the My plans skip link still left the main heading offscreen. Scrolling to the focused main region fixed that case. All four light and dark phone and desktop cases pass. The existing Magic Patterns Kit supplies the shared navigation. The mocks and app share its sticky behavior through the component stylesheet.

## Notes

Only the primary header sticks. The local example notice scrolls with the page.
