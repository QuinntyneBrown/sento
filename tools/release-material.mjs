import { admissionFailures } from './publication/admission.mjs';
import { securityFailures } from './publication/security.mjs';
import { completeCurriculum } from './publication/curriculum.mjs';
import { checkRendition } from './publication/illustration.mjs';
import { createHash, createPublicKey, verify } from 'node:crypto';
import { lstatSync, readFileSync, readdirSync } from 'node:fs';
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

const digest = bytes => createHash('sha256').update(bytes).digest('hex');

function timestamp(value) {
  const time = Date.parse(value);
  return Number.isFinite(time) && new Date(time).toISOString() === value ? time : NaN;
}

function cleared(record, proof, now) {
  if (!/^[a-f0-9]{64}$/.test(record.proofSha256) ||
      typeof record.creditRequired !== 'boolean') return false;
  if (record.creditRequired && (!present(record.creditPlacement) || record.creditVisible !== true)) return false;
  if (record.origin === 'licensed' && record.kind === 'image' &&
      (!record.creditRequired || record.creditPlacement !== record.placement)) return false;
  if (record.origin === 'licensed' && !(record.distributionAllowed === true &&
      timestamp(record.validFrom) <= now && now < timestamp(record.expiresAt))) return false;
  try {
    const path = join(proof, record.proofSha256);
    if (!lstatSync(path).isFile()) return false;
    const evidence = readFileSync(path);
    return evidence.length > 0 && digest(evidence) === record.proofSha256;
  } catch {
    return false;
  }
}

export class ReleaseGate {
  static review(directory, manifest, ledger, signature, key, proof, launch = false) {
    const bytes = readFileSync(ledger);
    const trusted = createPublicKey(readFileSync(key));
    if (trusted.asymmetricKeyType !== 'ed25519' || !verify(null, bytes, trusted, readFileSync(signature))) {
      throw new Error('Invalid inventory signature');
    }

    const blocked = new Set();
    const manifestBytes = readFileSync(manifest);
    const build = index(JSON.parse(manifestBytes), blocked);
    const rows = JSON.parse(bytes);
    const records = index(rows, blocked);
    if (!build.size) blocked.add('empty candidate');

    // Enumerate the distribution independently. Never open paths supplied by the ledger.
    const files = new Map();
    for (const entry of readdirSync(directory, { recursive: true, withFileTypes: true })) {
      if (entry.isDirectory()) continue;
      const file = join(entry.parentPath, entry.name);
      const path = relative(directory, file);
      files.set(path, entry.isFile() ? readFileSync(file) : null);
    }

    const snapshot = new Map();
    const now = Date.now();
    for (const [id, asset] of build) {
      const record = records.get(id);
      const content = files.get(asset.path);
      if (!record || identity.some(field => asset[field] !== record[field]) ||
          !present(asset.sha256) || !content || digest(content) !== asset.sha256 ||
          (proof !== undefined && !cleared(record, proof, now)) ||
          !rights.every(field => present(record[field])) ||
          (asset.origin === 'original' && !supportingMedia.has(asset.kind) && !present(record.author))) {
        blocked.add(id);
      }
      if (asset.kind === 'image' && asset.origin === 'licensed' &&
          (!checkRendition(record, asset).approved || record.rightsBasis !== record.license)) {
        blocked.add(id);
      }
      snapshot.set(asset.path, content);
      files.delete(asset.path);
      records.delete(id);
    }
    if ((launch || snapshot.has('catalog.json') || rows.some(row => row.kind === 'catalog')) &&
        !completeCurriculum(snapshot, build)) blocked.add('Incomplete launch curriculum');
    const failures = [...blocked, ...records.keys(), ...files.keys()];
    const version = digest(digest(manifestBytes) + digest(bytes));
    return { failures, version, manifestBytes, snapshot, records: rows };
  }
}

if (import.meta.main) {
  try {
    const args = process.argv.slice(2);
    if (args.length !== 5 && !(args.length === 7 && ['--release', '--launch'].includes(args[5]) && present(args[6]))) {
      throw new Error('Expected directory manifest ledger signature key [--release|--launch proof-directory]');
    }
    const review = ReleaseGate.review(...args.slice(0, 5), args[6], args[5] === '--launch');
    const { failures } = review;
    if (args[5] === '--launch') {
      failures.push(...securityFailures(process.env.SENTO_SECURITY_REPORT, review));
      failures.push(...admissionFailures(review.version, process.env));
    }
    if (failures.length) throw new Error('Blocked assets: ' + failures.join(', '));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
