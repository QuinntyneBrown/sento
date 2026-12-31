// Acceptance Test — synthetic launch packet
// Traces to: L2-004.1
// Description: Sign each variation independently so valid signatures alone cannot satisfy coverage.
import { createHash, generateKeyPairSync, sign } from 'node:crypto';
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { syntheticReport } from './security-report.mjs';
import { startPublisher } from '../../tools/publisher.mjs';

import { discover } from '../../tools/publication/admission.mjs';
import { readPlan } from '../../tools/publication/plan.mjs';
import { execFileSync } from 'node:child_process';

// Only ephemeral fixture keys are trusted in this local publisher session.
function syntheticAcceptance(info, version) {
  const { privateKey, publicKey } = generateKeyPairSync('ed25519');
  const criteria = readPlan().flatMap(row => row.criteria);
  const history = Object.fromEntries(criteria.map(({ code, file }) => [code, {
    file, command: "npx playwright test " + file + " -g '" + code + "'",
    failure: 'assertion', observed: 'Synthetic missing outcome', rerun: true
  }]));
  const reviews = Object.fromEntries(['accessibility', 'devices', 'design', 'assertions', 'editorial', 'operations']
    .map(name => [name, { approved: true, reviewer: 'Synthetic fixture', notes: 'Example ' + name,
      criteria: criteria.map(c => c.code) }]));
  const bytes = Buffer.from(JSON.stringify({
    version, history, reviews, revision: execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(),
    cases: discover().map(item => ({ ...item, passed: true })), readiness: true, viewer: true
  }));
  const paths = { SENTO_ACCEPTANCE: info.outputPath('synthetic.json'),
    SENTO_ACCEPTANCE_SIGNATURE: info.outputPath('synthetic.sig'),
    SENTO_ACCEPTANCE_KEY: info.outputPath('synthetic.pub') };
  writeFileSync(paths.SENTO_ACCEPTANCE, bytes);
  writeFileSync(paths.SENTO_ACCEPTANCE_SIGNATURE, sign(null, bytes, privateKey));
  writeFileSync(paths.SENTO_ACCEPTANCE_KEY, publicKey.export({ type: 'spki', format: 'pem' }));
  return paths;
}

const digest = bytes => createHash('sha256').update(bytes).digest('hex');
export async function packet(info) {
  const { privateKey, publicKey } = generateKeyPairSync('ed25519');
  const [root, manifest, ledger, signature, key, proof, store] =
    ['public','manifest','ledger','sig','key','proof','store'].map(name => info.outputPath(name));
  const prefix = 'content/v1/';
  for (const dir of [root + '/' + prefix, proof, store]) mkdirSync(dir, { recursive: true });
  writeFileSync(key, publicKey.export({ type: 'spki', format: 'pem' }));
  const catalog = JSON.parse(readFileSync('tests/candidate/catalog.json'));
  function prepare(data = catalog, licensed) {
    const rows = [];
    function add(id, path, kind, bytes) {
      writeFileSync(root + '/' + path, bytes);
      rows.push({ id, path, kind, sha256: digest(bytes), origin: id === licensed ? 'licensed' : 'original' });
    }
    add('catalog', 'catalog.json', 'catalog', JSON.stringify(data));
    for (const file of readdirSync('tests/candidate/' + prefix)) {
      const card = catalog.cards.find(c => c.path === '/' + prefix + file);
      add(card?.id ?? file, prefix + file, card?.format ?? 'media', readFileSync('tests/candidate/' + prefix + file));
    }
    writeFileSync(manifest, JSON.stringify(rows));
    syntheticReport(info.outputPath("security.json"), manifest);
    const records = rows.map(row => {
      const evidence = 'Synthetic evidence ' + row.id;
      writeFileSync(proof + '/' + digest(evidence), evidence);
      return { ...row, proofSha256: digest(evidence), creator: 'Example', author: 'Example',
        source: 'fixture', credit: 'None required', creditRequired: false, rightsBasis: row.origin,
        evidenceRef: row.id, distributionAllowed: true, validFrom: '2020-01-01T00:00:00.000Z',
        expiresAt: '2100-01-01T00:00:00.000Z' };
    });
    const bytes = Buffer.from(JSON.stringify(records));
    writeFileSync(ledger, bytes);
    writeFileSync(signature, sign(null, bytes, privateKey));
  }
  const acceptance = {};
  function attachReviews() {
    const version = digest(digest(readFileSync(manifest)) + digest(readFileSync(ledger)));
    Object.assign(acceptance, syntheticAcceptance(info, version));
  }
  const publisher = await startPublisher({ acceptance, inputs: [root, manifest, ledger, signature, key], proof, store, security: info.outputPath("security.json") });
  return { ...publisher, store, catalog, prepare, attachReviews };
}
