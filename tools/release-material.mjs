import { checkRendition } from './publication/illustration.mjs';
import { createHash, createPublicKey, verify } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';

const supportingMedia = new Set(['caption', 'transcript', 'image', 'audio']);
const identity = ['id', 'path', 'sha256', 'kind', 'origin'];
const rights = ['creator', 'source', 'rightsBasis', 'evidenceRef', 'credit'];
const present = value => typeof value === 'string' && value.trim().length > 0;

function index(rows, blocked) {
  const byId = new Map();
  const byPath = new Map();
  for (const row of rows) {
    const label = present(row.id) ? row.id : row.path || 'missing identifier';
    if (!identity.every(field => present(row[field])) ||
        !['original', 'licensed'].includes(row.origin)) blocked.add(label);
    if (byId.has(row.id)) blocked.add(label);
    if (byPath.has(row.path)) {
      blocked.add(byPath.get(row.path));
      blocked.add(label);
    }
    byId.set(row.id, row);
    byPath.set(row.path, label);
  }
  return byId;
}

class ReleaseGate {
  static review(directory, manifest, ledger, signature, key) {
    const bytes = readFileSync(ledger);
    const trusted = createPublicKey(readFileSync(key));
    if (trusted.asymmetricKeyType !== 'ed25519' || !verify(null, bytes, trusted, readFileSync(signature))) {
      throw new Error('Invalid inventory signature');
    }

    const blocked = new Set();
    const build = index(JSON.parse(readFileSync(manifest)), blocked);
    const records = index(JSON.parse(bytes), blocked);
    if (!build.size) blocked.add('empty candidate');

    // Enumerate the distribution independently. Never open paths supplied by the ledger.
    const files = new Map();
    for (const entry of readdirSync(directory, { recursive: true, withFileTypes: true })) {
      if (entry.isDirectory()) continue;
      const file = join(entry.parentPath, entry.name);
      const path = relative(directory, file);
      files.set(path, entry.isFile() ? createHash('sha256').update(readFileSync(file)).digest('hex') : null);
    }

    for (const [id, asset] of build) {
      const record = records.get(id);
      if (!record || identity.some(field => asset[field] !== record[field]) ||
          !present(asset.sha256) || files.get(asset.path) !== asset.sha256 ||
          !rights.every(field => present(record[field])) ||
          (asset.origin === 'original' && !supportingMedia.has(asset.kind) && !present(record.author))) {
        blocked.add(id);
      }
      if (asset.kind === 'image' && asset.origin === 'licensed' &&
          (!checkRendition(record, asset).approved || record.rightsBasis !== record.license)) {
        blocked.add(id);
      }
      files.delete(asset.path);
      records.delete(id);
    }
    return [...blocked, ...records.keys(), ...files.keys()];
  }
}

try {
  const failures = ReleaseGate.review(...process.argv.slice(2));
  if (failures.length) throw new Error('Blocked assets: ' + failures.join(', '));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
