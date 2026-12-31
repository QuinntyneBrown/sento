// Acceptance Test — delivery plan
// Traces to L2-025.1 and L2-025.4 (planning evidence only)
// Description — reconcile the ranked journeys, prerequisites and live viewer.
import { test, expect } from '@playwright/test';
import { once } from 'node:events';
import { readFileSync, readdirSync } from 'node:fs';
import { createServer } from '../tools/issues-viewer/server.mjs';
import { IssuesPage } from './issues-page.mjs';

const read = name => readFileSync('docs/' + name, 'utf8');
const files = readdirSync('docs/issues').filter(name => /^\d{3}-.*\.md$/.test(name));
const links = text => Array.from(text.matchAll(/\]\((\d{3}-[\w-]+\.md)\)/g), m => m[1]);

test('Plan covers ranked effort, all criteria and only earlier prerequisites', () => {
  expect(files.length).toBeGreaterThan(2);
  const plan = read('issues/implementation-plan.md');
  const order = Array.from(plan.matchAll(/\x60docs\/issues\/(\d{3}-[\w-]+\.md)\x60/g), m => m[1]);
  const rows = plan.split('\n').filter(row => row.includes('`docs/issues/')).map(row =>
    row.split('|').slice(1, -1).map(cell => cell.trim()));
  const journeys = read('journeys.md').trim().split('\n').slice(2);
  const days = journeys.map(() => 0);
  const index = links(read('issues/README.md'));
  const expected = read('specs/L2.md').split(/^## /m).slice(1).flatMap(section =>
    Array.from(section.matchAll(/^(\d+)\. /gm), m => section.slice(0, 6) + '.' + m[1]));
  const cases = [];
  const children = [];
  for (const [i, name] of files.entries()) {
    expect(name.startsWith(String(i + 1).padStart(3, '0') + '-')).toBe(true);
    expect(index).toContain(name);
    const body = read('issues/' + name);
    if (i < 2) continue;
    if (body.includes('**Type:** Epic')) {
      children.push(...links(body.split('## Slices')[1].split('\n## ')[0]));
      continue;
    }
    const [, rank, effort] = body.match(/\*\*Journey:\*\* J(\d+) · \*\*Effort:\*\* ([\d.]+)/);
    days[Number(rank) - 1] += Number(effort);
    expect(Number(effort)).toBeLessThanOrEqual(3);
    expect(order).toContain(name);
    const deps = links(body.split('## Dependencies')[1].split('\n## ')[0]);
    const row = rows[order.indexOf(name)];
    expect(row).toEqual([String(order.indexOf(name) + 1), '`docs/issues/' + name + '`',
      'J' + rank + ' ' + journeys[Number(rank) - 1].split('|')[1].trim(), effort,
      deps.filter(d => !files.slice(0, 2).includes(d)).map(d => d.slice(0, 3)).join(', ') || 'None']);
    for (const dep of deps) {
      if (files.slice(0, 2).includes(dep)) continue;
      expect(order.indexOf(dep), dep).toBeGreaterThanOrEqual(0);
      expect(order.indexOf(dep), name).toBeLessThan(order.indexOf(name));
    }
    cases.push(...Array.from(body.matchAll(/^### (L2-\d{3}\.\d+)/gm), m => m[1]));
  }
  expect(days).toEqual(journeys.map(row => Number(row.split('|').at(-2))));
  expect(cases.sort()).toEqual(expected.sort());
  expect(children.sort()).toEqual([...order].sort());
  expect(order.length + files.filter(f => read('issues/' + f).includes('**Type:** Epic')).length + 2).toBe(files.length);
});

test('Viewer opens every indexed issue and follows a parent to its first slice', async ({ page }) => {
  const server = createServer(process.cwd());
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  try {
    await page.goto('http://127.0.0.1:' + server.address().port);
    const ui = new IssuesPage(page);
    const { issues } = await (await page.request.get(new URL('/api/issues', page.url()).href)).json();
    expect(issues.map(i => i.filename).sort()).toEqual(files);
    for (const issue of issues) {
      expect(issue.isTracking).toBe(issue.content.includes('**Type:** Epic'));
      await ui.select('#' + issue.number);
      await expect(ui.detail).toContainText(issue.title);
    }
    const epic = issues.find(i => i.isTracking);
    await ui.select('#' + epic.number);
    const child = issues.find(i => i.filename === links(epic.content.split('## Slices')[1])[0]);
    await ui.follow(child.title);
    await expect(ui.detail).toContainText(child.title);
    await expect(ui.detail).toContainText('Definition of done');
  } finally {
    await page.close();
    await server[Symbol.asyncDispose]();
  }
});
