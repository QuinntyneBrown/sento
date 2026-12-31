import { ReleaseGate } from './release-material.mjs';
import { writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { describeTest } from './publication/inventory.mjs';
import { readPlan } from './publication/plan.mjs';
import { auditEvidence, devices, repositorySources } from './publication/evidence.mjs';
export { readPlan };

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
      ...describeTest(t),
      passed: t.expectedStatus === 'passed' && t.results.length === 1 && t.results[0].status === 'passed'
    }));
    const plan = readPlan();
    const report = assess(plan, cases);
    const revision = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
    const evidence = { revision, cases, readiness: result.status === 'passed' && cases.every(c => c.passed) };
    const issues = auditEvidence({ plan, cases, revision, evidence, ...repositorySources() });
    const defects = Object.entries(issues).filter(([, errors]) =>
      errors.some(error => ['coverage', 'header', 'scope', 'source'].includes(error)));
    if (defects.length) {
      evidence.readiness = false;
      console.error('Acceptance defects:', defects);
    }
    if (process.env.SENTO_RESULTS) {
      writeFileSync(process.env.SENTO_RESULTS, JSON.stringify({ ...evidence, issues }, null, 2), { flag: 'wx' });
    }
    for (const [index, row] of report.rows.entries()) {
      const state = row.waiting.length ? 'wait for ' + row.waiting.join(', ') :
        row.missing.length ? 'develop or repair' : row.checked ? 'candidate' : 'isolated / integrate';
      console.log(index + 1, row.file, state, row.missing.join(' '));
    }
    console.log('Runnable development:', report.runnable.join(', ') || 'none');
    const gaps = reviewInputs(process.env);
    console.log(gaps.length ? 'Rights inputs pending: ' + gaps.join(', ') : 'Inventory check passed.');
    console.log('Release held. See docs/issues/readiness.md for evidence and admission checks.');
    if (defects.length || result.status !== 'passed' || cases.some(c => !c.passed) ||
        report.rows.some(row => row.checked && row.missing.length)) {
      console.error('Incomplete regression evidence. Resolve failed, skipped or missing checks before publishing.');
      return { status: 'failed' };
    }
  }
}
