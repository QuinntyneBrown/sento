// Acceptance Test — development scheduling
// Traces to L2-025.1 and L2-025.4 (planning only)
// Description — use current candidate evidence without conferring release approval.
import { test, expect } from '@playwright/test';
import { readPlan, assess } from '../tools/readiness.mjs';

const path = (id, deps = []) => ({
  id, deps, criteria: [{ code: 'L2-001.' + Number(id), file: 'a.spec.mjs' }],
  browser: false, checked: true
});
const pass = { title: 'L2-001.1 example', file: 'a.spec.mjs', passed: true };
const plan = [path('001'), path('002', ['001']), path('003', ['001']), path('004', ['002', '003'])];

test('L2-025.1 maps all 40 paths to their own commands in order', () => {
  const rows = readPlan();
  expect(rows).toHaveLength(40);
  expect(new Set(rows.flatMap(row => row.criteria.map(c => c.code))).size).toBe(86);
  expect(rows[20].deps).toEqual(['024', '025', '013', '020']);
  expect(rows.at(-1).id).toBe('046');
});

test('L2-025.4 opens both branches and then the join only with current evidence', () => {
  const two = { ...pass, title: 'L2-001.2' };
  const three = { ...pass, title: 'L2-001.3' };
  expect(assess(plan, [pass]).runnable).toEqual(['002', '003']);
  expect(assess(plan, [pass, two]).rows.at(-1).waiting).toEqual(['003']);
  expect(assess(plan, [pass, two, three]).runnable).toEqual(['004']);
  expect(assess(plan, [two, three]).runnable).toEqual(['001']);
  expect(assess(plan, [pass, two, three]).release).toBe('held');
});

test('L2-025.1 rejects partial, wrong-file, prefix and unsuccessful results', () => {
  for (const cases of [[{ ...pass, file: 'b.spec.mjs' }], [{ ...pass, title: 'L2-001.10' }],
    [pass, { ...pass, passed: false }]]) {
    expect(assess(plan, cases).runnable).toEqual(['001']);
  }
  const matrix = ['390 light', '390 dark', '1440 light', '1440 dark'].map(device => ({ ...pass, device }));
  const browser = [{ ...plan[0], browser: true, checked: false }, ...plan.slice(1)];
  expect(assess(browser, matrix.slice(1)).runnable).toEqual(['001']);
  expect(assess(browser, matrix).runnable).toEqual(['001', '002', '003']);
  browser[0].criteria.push(path('004').criteria[0]);
  expect(assess(browser, matrix).runnable).toEqual(['001']);
});

test('L2-025.4 reports absent review inputs once and rejects invalid evidence', async () => {
  const { reviewInputs } = await import('../tools/readiness.mjs');
  const missing = reviewInputs({});
  expect(missing).toHaveLength(6);
  expect(reviewInputs({ SENTO_MANIFEST: 'package.json' })).toHaveLength(5);
  expect(reviewInputs(Object.fromEntries(missing.map(key => [key, 'package.json']))))
    .toEqual(['Invalid release evidence']);
});
