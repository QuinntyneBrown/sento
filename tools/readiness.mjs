import { ReleaseGate } from './release-material.mjs';
import { readFileSync } from 'node:fs';
import { relative } from 'node:path';

const read = file => readFileSync(file, 'utf8');
const devices = ['390 light', '390 dark', '1440 light', '1440 dark'];

export function readPlan() {
  const rows = [];
  for (const line of read('docs/issues/implementation-plan.md').split('\n')) {
    if (!line.includes('`docs/issues/')) continue;
    const [, order, link, , , dependencies] = line.split('|').map(cell => cell.trim());
    const file = link.slice(1, -1);
    const [, id] = file.match(/^docs\/issues\/(\d{3})-[\w-]+\.md$/);
    const deps = dependencies === 'None' ? [] : dependencies.split(', ');
    if (+order !== rows.length + 1 || rows.some(row => row.id === id) ||
        deps.some(dep => !rows.some(row => row.id === dep))) throw Error('Invalid order or dependency at ' + id);
    const issue = read(file);
    const criteria = issue.split(/^### (?=L2-)/m).slice(1).map(section => {
      const code = section.split('\n')[0].trim();
      const command = section.match(/npx playwright test (tests\/acceptance\/[\w-]+\.spec\.mjs) -g '(L2-\d{3}\.\d+)'/);
      if (command?.[2] !== code) throw Error('Check acceptance mapping in ' + file);
      return { code, file: command[1] };
    });
    if (!criteria.length) throw Error('Missing criteria in ' + file);
    rows.push({ id, file, deps, criteria, browser: !/^Non-browser scope/m.test(issue),
      checked: /^- \[x\] 7\./m.test(issue) });
  }
  if (rows.length !== 39) throw Error('Expected 39 planned slices');
  return rows;
}

export function assess(plan, cases) {
  const available = new Set();
  const runnable = [];
  const rows = plan.map(row => {
    const missing = [];
    for (const { code, file } of row.criteria) {
      const matches = cases.filter(c => c.file === file && c.title.match(/\bL2-\d{3}\.\d+\b/g)?.includes(code));
      if (!matches.length || matches.some(c => !c.passed) ||
          (row.browser && devices.some(device => !matches.some(c => c.device === device)))) missing.push(code);
    }
    const waiting = row.deps.filter(dep => !available.has(dep));
    // Passing isolated peers can support development while integration remains open.
    if (!waiting.length && !missing.length) available.add(row.id);
    if (!waiting.length && (missing.length || !row.checked)) runnable.push(row.id);
    return { ...row, missing, waiting };
  });
  return { rows, runnable, release: 'held' };
}

export function reviewInputs(env) {
  const keys = ['SENTO_DISTRIBUTION', 'SENTO_MANIFEST', 'SENTO_LEDGER',
    'SENTO_SIGNATURE', 'SENTO_REVIEWER_KEY', 'SENTO_PROOFS'];
  const missing = keys.filter(key => !env[key]?.trim());
  if (missing.length) return missing;
  try {
    const review = ReleaseGate.review(...keys.map(key => env[key]));
    if (!review.failures.length) return [];
  } catch {
    // Keep restricted filenames and ledger diagnostics out of development logs.
  }
  return ['Invalid release evidence'];
}

// Read only the current Playwright run. Never load a saved green report.
export default class Readiness {
  onBegin(config, suite) {
    this.tests = suite.allTests();
  }

  onEnd(result) {
    const cases = this.tests.map(t => ({
      file: relative(process.cwd(), t.location.file),
      title: t.title,
      device: t.titlePath().map(part => part.replace(/ × \d+/, '')).find(part => devices.includes(part)),
      passed: t.expectedStatus === 'passed' && t.results.length === 1 && t.results[0].status === 'passed'
    }));
    const report = assess(readPlan(), cases);
    for (const [index, row] of report.rows.entries()) {
      const state = row.waiting.length ? 'wait for ' + row.waiting.join(', ') :
        row.missing.length ? 'develop or repair' : row.checked ? 'candidate' : 'isolated / integrate';
      console.log(index + 1, row.file, state, row.missing.join(' '));
    }
    console.log('Runnable development:', report.runnable.join(', ') || 'none');
    const gaps = reviewInputs(process.env);
    console.log(gaps.length ? 'Rights inputs pending: ' + gaps.join(', ') : 'Inventory check passed.');
    console.log('Release held. See docs/issues/readiness.md for evidence and admission checks.');
    if (result.status !== 'passed' || cases.some(c => !c.passed) ||
        report.rows.some(row => row.checked && row.missing.length)) {
      console.error('Incomplete regression evidence. Resolve failed, skipped or missing checks before publishing.');
      return { status: 'failed' };
    }
  }
}
