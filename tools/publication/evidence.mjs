import { parse } from 'acorn';
import { simple } from 'acorn-walk';
import { readFileSync, readdirSync } from 'node:fs';

const present = value => typeof value === 'string' && !!value.trim();
const ids = text => text.match(/\bL2-\d{3}\.\d+\b/g) ?? [];
export const devices = ['390 light', '390 dark', '1440 light', '1440 dark'];

export function inspect(source, spec) {
  const header = source.split('\n', 3);
  const traces = /^\/\/ Acceptance Test\b.+/.test(header[0]) &&
    /^\/\/ Traces to: /.test(header[1]) && /^\/\/ Description: \S/.test(header[2]) ? ids(header[1]) : [];
  let assertions = 0;
  let invalid = false;
  simple(parse(source, { ecmaVersion: 'latest', sourceType: 'module' }), {
    CallExpression({ callee, arguments: args }) {
      const name = callee.property?.name ?? callee.property?.value ?? callee.name;
      const owner = callee.object?.name;
      if (name === 'expect' || owner === 'expect') assertions++;
      if (name === 'expect' && args[0]?.type === 'Literal') invalid = true;
      if (['skip', 'fixme', 'only', 'waitForTimeout', 'sleep'].includes(name) ||
          (name === 'setTimeout' && !callee.object) ||
          (spec && (['click', 'tap', 'hover', 'focus', 'uncheck'].includes(name) ||
            /^(locator|getBy[A-Z].*)$/.test(name) ||
            (owner === 'page' && ['goto', 'click', 'fill', 'press', 'check', 'tap', 'type'].includes(name)) ||
            callee.object?.property?.name === 'keyboard'))) invalid = true;
    }
  });
  return { traces, assertions, invalid: invalid || (spec ? !assertions : assertions > 0) };
}

export function repositorySources() {
  const root = 'tests/acceptance/';
  const sources = Object.fromEntries(readdirSync(root).filter(name => name.endsWith('.mjs'))
    .map(name => [root + name, readFileSync(root + name, 'utf8')]));
  const minima = JSON.parse(readFileSync(new URL('./assertions.json', import.meta.url)));
  return { sources, minima };
}

const matches = (item, file, code) => item.file === file && ids(item.title).includes(code);
const identity = item => JSON.stringify([item.file, item.title, item.device, item.id]);
const keys = cases => cases.map(identity).sort();

export function auditEvidence({ plan, sources, minima, cases, revision, version, evidence }) {
  const issues = {};
  const complete = JSON.stringify(keys(cases)) === JSON.stringify(keys(evidence.cases)) &&
    evidence.cases.every(item => item.passed === true);
  const files = new Map(Object.entries(sources).map(([file, text]) =>
    [file, inspect(text, file.endsWith('.spec.mjs'))]));
  const badObject = [...files].some(([file, result]) => !file.endsWith('.spec.mjs') && result.invalid);
  for (const row of plan) for (const { code, file } of row.criteria) {
    const errors = [];
    const spec = files.get(file);
    if (!spec?.traces.includes(code)) errors.push('header');
    if (badObject || spec?.invalid || !(minima[file] > 0 && spec?.assertions >= minima[file])) errors.push('source');
    if (!row.browser && !present(row.scope)) errors.push('scope');
    const expected = cases.filter(item => matches(item, file, code));
    const results = evidence.cases.filter(item => matches(item, file, code));
    if (!expected.length || JSON.stringify(keys(expected)) !== JSON.stringify(keys(results)) ||
        results.some(item => item.passed !== true) ||
        (row.browser && devices.some(device => !results.some(item => item.device === device)))) errors.push('coverage');
    const record = evidence.history?.[code];
    if (record?.file !== file || record.command !== "npx playwright test " + file + " -g '" + code + "'" ||
        record.failure !== 'assertion' || !present(record.observed) || record.rerun !== true) errors.push('history');
    if (!present(version) || evidence.version !== version) errors.push('inventory');
    if (!complete || !/^[a-f0-9]{40}$/.test(revision) || evidence.revision !== revision ||
        evidence.readiness !== true) errors.push('regression');
    if (evidence.viewer !== true) errors.push('viewer');
    const required = ['assertions'];
    if (row.browser) required.push('accessibility', 'devices', 'design');
    if (/^L2-0(0[1-9]|16|24)\./.test(code)) required.push('editorial');
    if (/^L2-02[23]\./.test(code)) required.push('operations');
    for (const review of required) {
      const attachment = evidence.reviews?.[review];
      if (attachment?.approved !== true || !present(attachment.reviewer) || !present(attachment.notes) ||
          !Array.isArray(attachment.criteria) || !attachment.criteria.includes(code)) errors.push(review);
    }
    if (errors.length) issues[code] = errors;
  }
  return issues;
}
