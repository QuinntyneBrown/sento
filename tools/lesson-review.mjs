// Prepare public candidate bytes only. Never sign, publish or read restricted evidence.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { grant, resize } from '../tests/candidate/illustration.mjs';

const root = process.argv[2];
if (!root) throw new Error('Supply a new directory for the unsigned review packet');
mkdirSync(root, { mode: 0o700 });
mkdirSync(join(root, 'assets'));
const manifest = [];
const inventory = [];
function add(asset, bytes, details) {
  writeFileSync(join(root, 'assets', asset.path), bytes);
  const entry = { ...asset, sha256: createHash('sha256').update(bytes).digest('hex') };
  manifest.push(entry);
  inventory.push({ ...entry, ...details, creator: null, rightsBasis: null, evidenceRef: null });
}

for (const [id, kind] of [['body-cues', 'article'], ['body-scan', 'exercise']]) {
  const path = id + '.json';
  const source = 'tests/candidate/content/v1/' + path;
  add({ id, kind, path, origin: 'original' }, readFileSync(new URL('../' + source, import.meta.url)),
    { source, author: null, credit: null });
}
add({ id: grant.id, kind: 'image', path: 'landscape.svg', origin: 'licensed',
  channel: 'web', edit: 'resize' }, resize, { source: grant.source, placement: grant.placement,
  credit: grant.credit, title: grant.title, license: grant.license });

for (const [name, rows] of [['manifest', manifest], ['unsigned', inventory]]) {
  writeFileSync(join(root, name + '.json'), JSON.stringify(rows, null, 2) + '\n');
}
