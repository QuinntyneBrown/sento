# Sento mock review

## Scope and source

The [manifest](manifest.json) pins the Magic Patterns project, prototype, brief and all 75 frame IDs at revision `cc63907d51561315b57c2bda0212219839dae736`. The project brief matches the [repository brief](../project-brief.md) at `37ae07b5659d68c4a6ee3a757501506a326b0081`. The frame source and shared Kit were read locally from that project. The HTML contains the rendered content, original paths and icons. It has no React runtime or network dependency.

The gallery lists 125 page states, 14 dialog states and 9 notification states. The 148 state files and one gallery use 15 page groups, four dialog groups and two notification groups. Entries with no separate frame are extrapolations. Cross-cutting L2-024 and L2-025 concern test procedures and evidence, so they have no product route.

## Reproduce

From the repository root with Node 22+, Python 3, Playwright and Chromium available, run

```sh
npm ci
npm test
npx playwright test tests/mocks.spec.mjs
python3 .agents/skills/writing-html-mocks/scripts/check_mocks.py docs/mocks --write
python3 .agents/skills/extracting-design-systems/scripts/check_contrast.py docs/design-system/tokens/tokens.css
python3 .agents/skills/writing-html-mocks/scripts/screenshot_mocks.py docs/mocks
```

The screenshot run used a workspace copy of the last script with its fixed wait replaced by `page.evaluate("document.fonts.ready")`. Use the Python Playwright backend. The default output is ignored under `.cache/mocks`. Capture once more in a fresh browser with the same viewport, color scheme, scale and fixture. Compare decoded pixels before treating a hash difference as a defect.

## Acceptance record

[Playwright specs](../../tests/mocks.spec.mjs) use [MockPage](../../tests/mock-page.mjs) against a loopback server. The tests above include the following mock criteria. Each row describes a visible example or an inspection of the deliverable. No production L2 status changes follow from the preview.

| Criterion | Initial result | Passing check |
| --- | --- | --- |
| Frame inventory, L2-025.1–3 | Missing manifest and state files | Every linked design ID, declared file and button target resolves. File inspection is independent of rendering. |
| L2-003.3, 020.3 | Search and retry screens absent | Search weather, clear and recover focus, retry playback to Pause at 390 and 1440. |
| L2-010.1–2, 021.1–2 | No draft or outcome UI | Submit blank, fix errors, save, see failed update and retry at both widths. |
| L2-014.1–2, 018.1–2 | No confirmation | Safe initial focus, Tab, Escape, return and confirm with live outcome at both widths. |
| L2-008.2–4, 009.2 | Video lost Mark complete | All seven and six named steps reach their respective completed outlines. |
| L2-017.1, 018.2, 019.2 | Seek target measured 16 px, desktop dialog filled 768 px | 888 renders check theme, scroll width, script errors, control size and modal focus. Four dialogs also check reverse Tab, ring, Escape, 500 px desktop bounds and phone sheet position. |
| L2-002.3, 020.1 | Retry dropped Name emotions | Retry restores topic and query. Return restores originating result focus. |
| L2-012.2, 013.4 | Second exercise opened Body scan. Loading exposed a goal. | Correct named review and neutral loading title. |

The first seven tests failed before the files existed. Follow-up failures were reproduced with the same spec command and test name filters. All 14 tests passed after correction. The separate coverage checker validates markup and traceability. The contrast checker validates 22 foreground and surface combinations in each theme. These two source-level checks complement browser inspection.

## Visual and interaction checklist

- [x] Compared contact sheets and layout measurements for all 148 states at 360 × 800, 768 × 1024 and 1280 × 800 in light and dark. Used Chromium 148.0.7778.96, scale 1, Georgia and system sans on the same host, fixed sample data, hidden review bar and no product animations.
- [x] Compared all 225 light frame renders with locally rendered Magic Patterns sources. 141 matched pixel for pixel. The other 84 cover video controls, dialog layout and context, validation summaries and primary-action hierarchy on recovery and plan screens. The 73 additional states and dark colors were reviewed against related layouts. Neither has a separate approved visual baseline.
- [x] Repeated all 888 captures. 886 PNG hashes matched. Dark library focus at 1280 and invalid editor at 360 varied by at most two levels per RGB channel across 33 and 52 pixels respectively. Layout measurements were stable across themes. No page-level overflow.
- [x] Reviewed titles, numbers, copy, primary emphasis, empty guidance, loading placeholders, retry actions, selection, field labels and linked validation. Loading placeholders reserve space for the applicable cards or rows. Focus goes to the first invalid field as L2-010.2 requires.
- [x] Confirmations identify loss, keep the background inert and use the real opener underneath. Inline live feedback persists. The source's full-width desktop panel was constrained, with a bottom sheet below 640 px. Seek controls and transcript summaries have larger touch areas.
- [x] Checked shared color roles, focus, keyboard operation and reduced motion. The component reference intentionally displays several button variants at once. Icons have text or accessible names. No timed motion or autoplay is required.

Production playback, storage, authorization, service probes, throughput, complete screen-reader review and editorial approval require a running product or a designated reviewer. Follow the [detailed acceptance scenarios](../detailed-designs/README.md) before release.
