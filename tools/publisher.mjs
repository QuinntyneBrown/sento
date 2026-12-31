import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, join } from 'node:path';
import { ReleaseGate } from './release-material.mjs';

const styles = ['tokens/tokens.css', 'assets/components.css'].map(path =>
  readFileSync(new URL('../docs/design-system/' + path, import.meta.url), 'utf8')).join('\n');

function promote(store, review) {
  const stage = mkdtempSync(join(store, '.stage-'));
  const pointer = join(store, '.live-' + randomUUID());
  try {
    for (const [path, bytes] of review.snapshot) {
      const file = join(stage, 'public', path);
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, bytes);
    }
    writeFileSync(join(stage, 'manifest.json'), review.manifestBytes);
    renameSync(stage, join(store, review.version));
    writeFileSync(pointer, review.version, { flag: 'wx' });
    renameSync(pointer, join(store, 'live'));
  } finally {
    rmSync(stage, { recursive: true, force: true });
    rmSync(pointer, { force: true });
  }
}

const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

function render(path, { failures, records, version }, approved) {
  const blocked = failures.length > 0;
  const cards = records.map(row => `<section class="panel stack">
    <span class="tag">${escape(row.id)}</span><h2>${escape(row.kind)}</h2>
    <p>Creator · ${escape(row.creator)}<br>Source · ${escape(row.source)}<br>Credit · ${escape(row.credit)}</p>
  </section>`).join('');
  return `<!doctype html><html lang="en"><meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Publisher review · Sento</title><style>${styles}</style>
    <body class="sento"><main><span class="tag">Publisher · Release review</span>
    <h1>Review lesson rights</h1><div class="split">${cards}</div>
    ${blocked ? `<div class="warn" role="alert">Release blocked. ${escape(failures.join(', '))}.
      Check proof, permission dates and visible credit.</div>`
      : `<div class="notice" role="status">${approved ? 'Release approved' : 'Evidence complete'} · ${version}</div>`}
    <form action="${path}"><button class="outline">${blocked ? 'Preview corrected record' : 'Review again'}</button></form>
    <form method="post" action="${path}?approve=${version}">
      <button class="primary" ${blocked || approved ? 'disabled' : ''}>Approve release</button>
    </form></main></body></html>`;
}

// The trusted job supplies all paths. The browser can only preview or approve this candidate.
export async function startPublisher({ inputs, proof, store }) {
  if (inputs.length !== 5 || !proof || !store) throw new Error('Missing release inputs');
  const path = '/' + randomUUID();
  let preview;
  const server = createServer((req, res) => {
    const host = '127.0.0.1:' + server.address().port;
    const approve = req.method === 'POST';
    if (req.headers.host !== host || (approve
      ? !preview || req.headers.origin !== 'http://' + host || req.url !== path + '?approve=' + preview
      : req.method !== 'GET' || ![path, path + '?'].includes(req.url))) {
      return res.writeHead(403).end();
    }
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Referrer-Policy', 'same-origin');
    res.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'");
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    try {
      const review = ReleaseGate.review(...inputs, proof);
      if (approve && !review.failures.length && preview !== review.version) {
        review.failures.push('Candidate changed. Review again');
      }
      const approved = approve && !review.failures.length;
      if (approved) promote(store, review);
      preview = approved || review.failures.length ? undefined : review.version;
      res.end(render(path, review, approved));
    } catch {
      preview = undefined;
      res.writeHead(500).end(render(path, { failures: ['Review unavailable'], records: [] }, false));
    }
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  return { server, url: 'http://127.0.0.1:' + server.address().port + path };
}
