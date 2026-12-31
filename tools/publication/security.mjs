import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const present = value => typeof value === 'string' && value.trim().length > 0;
const hash = bytes => createHash('sha256').update(bytes).digest('hex');

// Only the trusted review job supplies this file, outside the distribution.
export function securityFailures(path, review) {
  const failures = [];
  try {
    const report = JSON.parse(readFileSync(path));
    const age = Date.now() - Date.parse(report.date);
    if (!(age >= 0 && age <= 7 * 86400000) || new Date(report.date).toISOString() !== report.date ||
        report.manifest !== hash(review.manifestBytes) ||
        report.lock !== hash(readFileSync(new URL('../../package-lock.json', import.meta.url)))) {
      failures.push('Expired or mismatched security review');
    }
    for (let index = 1; index <= 10; index++) {
      const id = 'A' + String(index).padStart(2, '0');
      const risk = report.risks?.[id];
      if (!present(risk?.control) && !present(risk?.exclusion)) failures.push('Missing risk review ' + id);
    }
    for (const type of ['dependencies', 'bundle']) {
      const findings = report[type];
      if (!Array.isArray(findings) || findings.some(row => !present(row?.id) ||
          typeof row.resolved !== 'boolean' ||
          !['info', 'low', 'moderate', 'medium', 'high', 'critical'].includes(row.severity) ||
          (!row.resolved && ['high', 'critical'].includes(row.severity)))) {
        failures.push('Check ' + type + ' findings');
      }
    }
    for (const bytes of review.snapshot.values()) {
      if (bytes && /BEGIN [\w ]*PRIVATE KEY|Bearer [\w.-]{20,}|gh[pousr]_[\w]{30,}/i.test(bytes.toString())) {
        failures.push('Remove credentials from bundle');
        break;
      }
    }
  } catch {
    failures.push('Missing or invalid security review');
  }
  return failures;
}
