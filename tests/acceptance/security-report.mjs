// Acceptance Test — isolated build review
// Traces to: L2-015.5
// Description: Model a dated report from the trusted job using only fixture controls.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

const hash = file => createHash('sha256').update(readFileSync(file)).digest('hex');
export function syntheticReport(path, manifest) {
  const controls = ['Role checks', 'TLS', 'Locked dependencies', 'Signed snapshots', 'Literal text',
    'Atomic promotion', 'Temporary tokens', 'Inventory signatures', 'Aggregate logs', 'Fail closed'];
  writeFileSync(path, JSON.stringify({
    date: new Date().toISOString(), manifest: hash(manifest), lock: hash('package-lock.json'),
    risks: Object.fromEntries(controls.map((control, i) => ['A' + String(i + 1).padStart(2, '0'), { control }])),
    dependencies: [], bundle: []
  }));
}
