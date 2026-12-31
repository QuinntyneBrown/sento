# Sento issue index

From the repository root, run `npm run issues` with Node.js and open
[the Issues Viewer](http://127.0.0.1:4321). No package install is needed
to browse. Use `PORT=5000 npm run issues` to change the port. Stop with Ctrl+C.
Alternatively, open [index.html](../../tools/issues-viewer/index.html)
from disk and choose the repository or its `docs` folder.

The viewer builds the index from numbered Markdown files in this directory.
An empty list means there are no numbered records. Edit the files to update
the viewer. The index and template stay out of the list.

## Add an epic or issue

1. Copy [TEMPLATE.md](TEMPLATE.md) to `NNN-short-slug.md`. Start at `001`,
   increment without gaps across both types and never reuse a number.
2. Use `# NNN — Title` as the first heading. Keep the metadata on one line
   with the middle dots and bold labels intact. For example

   **Status:** Open · **Type:** Slice · **Journey:** J01 · **Effort:** 2 days

3. Use `Epic` to group work and link its slices in a checklist. Use `Slice`
   for individual issues. Enter a journey code or `n/a` and effort in days.
4. Link prerequisites under Dependencies using relative Markdown links such
   as `[Introduction](002-introduction.md)`. Linked Markdown must stay within
   `docs/`. Use **Back to issue** to return.
5. Tick items by changing `- [ ]` to `- [x]`. Change `Open` to `Completed`
   when finished. `Done` and `Closed` also count as complete. Slice completion
   and effort use status, while checklist progress counts individual ticks.
   All three totals exclude epics.

## Test the viewer

With Node.js 22 or newer, run `npm ci`, `npx playwright install chromium`
and `npm test`. Playwright starts a loopback server per test and removes
its temporary issues afterwards.
