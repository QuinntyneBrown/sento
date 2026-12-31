// Acceptance Test — synthetic launch packet
// Traces to: L2-004.1
// Description: Sign each variation independently so valid signatures alone cannot satisfy coverage.
import { createHash, generateKeyPairSync, sign } from 'node:crypto';
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { syntheticReport } from './security-report.mjs';
import { startPublisher } from '../../tools/publisher.mjs';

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
  const publisher = await startPublisher({ inputs: [root, manifest, ledger, signature, key], proof, store, security: info.outputPath("security.json") });
  return { ...publisher, store, catalog, prepare };
}
