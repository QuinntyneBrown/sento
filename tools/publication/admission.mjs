import { execFileSync } from 'node:child_process';
import { createPublicKey, verify } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { auditEvidence, repositorySources } from './evidence.mjs';
import { readPlan } from './plan.mjs';

export function signedEvidence(path, signature, key) {
  const bytes = readFileSync(path);
  const trusted = createPublicKey(readFileSync(key));
  if (trusted.asymmetricKeyType !== 'ed25519' || !verify(null, bytes, trusted, readFileSync(signature))) {
    throw Error('Invalid acceptance signature');
  }
  return JSON.parse(bytes);
}

const run = (command, ...args) => execFileSync(command, args, {
  encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe']
}).trim();

export function discover() {
  return JSON.parse(run(process.execPath, 'node_modules/@playwright/test/cli.js', 'test',
      '--list', '--reporter=./tools/publication/inventory.mjs'));
}

export function admissionFailures(version, env) {
  try {
    const evidence = signedEvidence(env.SENTO_ACCEPTANCE, env.SENTO_ACCEPTANCE_SIGNATURE, env.SENTO_ACCEPTANCE_KEY);
    const revision = run('git', 'rev-parse', 'HEAD');
    if (run('git', 'status', '--porcelain')) return ['Uncommitted release changes'];
    const cases = discover();
    const issues = auditEvidence({ plan: readPlan(), ...repositorySources(), cases, revision, version, evidence });
    return Object.entries(issues).map(([code, errors]) => code + ' ' + errors.join('/'));
  } catch {
    return ['Missing or invalid acceptance evidence'];
  }
}
