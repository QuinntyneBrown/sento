// Acceptance Test — issues
// Traces to: L2-025.1
// Description: Browse issue mappings, dependencies and completion states.
import { test as base, expect } from '@playwright/test';
import { cp, mkdir, rm, writeFile } from 'node:fs/promises';
import { once } from 'node:events';
import { createServer } from '../tools/issues-viewer/server.mjs';
import { IssuesPage } from './issues-page.mjs';

const test = base.extend({
  viewer: async ({ page }, use, info) => {
    const root = info.outputPath('repo');
    const dir = root + '/docs/issues';
    await mkdir(dir, { recursive: true });
    await cp('docs/issues/README.md', dir + '/README.md');
    await cp('docs/issues/TEMPLATE.md', dir + '/TEMPLATE.md');
    await cp('tools/issues-viewer/index.html', root + '/tools/issues-viewer/index.html');
    await cp('docs/design-system/tokens/tokens.css', root + '/docs/design-system/tokens/tokens.css');
    const server = createServer(root);
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
    try {
      await use(async (files = {}) => {
        for (const [name, body] of Object.entries(files)) await writeFile(dir + '/' + name, body);
        await page.goto('http://127.0.0.1:' + server.address().port);
        return new IssuesPage(page);
      });
    } finally {
      await page.close();
      await server[Symbol.asyncDispose]();
      await rm(root, { recursive: true });
    }
  },
});

const issues = {
  '001-learning.md': '# 001 — Learning\n\n**Status:** Open · **Type:** Epic\n\n- [ ] [Practice](003-practice.md)',
  '002-intro.md': '# 002 — Introduction\n\n**Status:** Completed · **Type:** Slice · **Effort:** 1 day\n\n- [x] Read it',
  '003-practice.md': `# 003 — Practice

**Status:** Open · **Type:** Slice · **Journey:** J01 · **Effort:** 2 days

## Dependencies

[Introduction](002-intro.md) and [Missing guide](../missing.md)

- [x] Start
- [ ] Finish`,
};

test('empty index excludes instructions and template', async ({ viewer }) => {
  const ui = await viewer();
  await expect(ui.list).toHaveText('No issues yet.');
  await expect(ui.detail).toContainText('No issues found in docs/issues/');
  await expect(ui.stats).toContainText('0 / 0 (0%)');
  await expect(ui.brand).toBeVisible();
  await expect(ui.page.locator('body')).toHaveCSS('font-family', /sans-serif/);
});

test('epic, issue detail, dependency and broken link recovery', async ({ viewer }) => {
  const ui = await viewer(issues);
  await expect(ui.row('Learning')).toContainText('Epic');
  await ui.select('Practice');
  await expect(ui.list).not.toContainText('Sento issue index');
  await expect(ui.detail).toContainText('Dependencies');
  await ui.follow('Introduction');
  await expect(ui.detail).toContainText('Read it');
  await ui.back();
  await ui.follow('Missing guide');
  await expect(ui.detail).toContainText('Could not open docs/missing.md');
  await ui.back();
  await expect(ui.detail).toContainText('Finish');
});

test('status filters and slice completion exclude epic effort and checks', async ({ viewer }) => {
  const ui = await viewer(issues);
  await expect(ui.stats).toContainText('1 / 2 (50%)');
  await expect(ui.stats).toContainText('1 / 3 days');
  await expect(ui.stats).toContainText('Checklist2 / 3');
  await expect(ui.stats).toContainText('Epics1');
  await expect(ui.brand).toBeVisible();
  await ui.filter('Open');
  await expect(ui.row('Practice')).toContainText(/Open.*J01.*2d.*1\/2/);
  await expect(ui.row('Introduction')).toHaveCount(0);
  await ui.filter('Completed');
  await expect(ui.row('Introduction')).toContainText('Completed');
  await expect(ui.row('Practice')).toHaveCount(0);
});
