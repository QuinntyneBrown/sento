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


## Navigation appearance

The [pause video mock](../mocks/pages/video/pause.html?chrome=0) uses the same constrained navigation, link order, current-section treatment and theme colors as the rest of the gallery. The candidate now shares that arrangement across entry, discovery, lesson, practice, guided and personal-plan views. The video lesson return action sits next to the lesson metadata and retains discovery-history restoration.

The L2-017.4 regression checks the ordered links, current section, containment and themed surface alongside the existing scroll and skip-navigation assertions.

Navigation text still enlarges at 200%. At the top of a page the header takes the
full height the mocks show. Once the reader scrolls past the extra height, it
returns to compact padding, so wrapped navigation leaves the draft controls
reachable on short landscape and phone screens. Nothing below the header moves
when it tightens, and links within the page always clear the full header. The
L2-017.4 enlarged navigation test first failed in all four cases because the
header stayed compact at the top.

Service health and publisher pages now do the same. They used to keep the compact
header, which put every line above its place in the mocks when text was enlarged.
They carry the same few lines of script inline, and their content policy admits that
script by its hash. The publisher's refusal page had no content policy, so it gained one.

A header behind an open dialog also returns to its full height at the top of the page.
The dialog moves scrolling to the body, whose scroll events the header didn't hear.
The L2-017.4 tests for both cases first failed in all four width and theme cases.

After a video had been used, a page with enlarged text could jump back by 88 to 117px as
the header tightened. Tightening made the page measure the header again, and the browser
then moved the page to follow. The header no longer measures its own change. L2-017.4
repeats the scroll from the top of the page to each place below. It found the jump at the
same three places in every run before the fix, and finds none now.
