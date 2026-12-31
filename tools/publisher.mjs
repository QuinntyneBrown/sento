import { admissionFailures } from './publication/admission.mjs';
import { securityFailures } from './publication/security.mjs';
import { randomUUID } from 'node:crypto';
import { localTLS, listen } from './loopback.mjs';
import { mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:https';
import { dirname, join } from 'node:path';
import { ReleaseGate } from './release-material.mjs';
import { operatorLoading, operatorLoadingPolicy } from './operator-loading.mjs';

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
    <h1>Review lesson rights</h1><div class="stack" data-operator-content><div class="split">${cards}</div>
    ${blocked ? `<div class="warn" role="alert">Release blocked. ${escape(failures.join(', '))}.
      Check proof, permission dates and visible credit.</div>`
      : `<div class="notice" role="status">${approved ? 'Release approved' : 'Evidence complete for inventory and security'} · ${version}</div>`}
    <form action="${path}" data-operator-refresh><button class="outline">${blocked ? 'Preview corrected record' : 'Review again'}</button></form>
    <form method="post" action="${path}?approve=${version}">
      <button class="primary" ${blocked || approved ? 'disabled' : ''}>Approve release</button>
    </form></div>${operatorLoading('Loading publisher review…', 'split', 2)}</main></body></html>`;
}

// The trusted job supplies all paths. The browser can only preview or approve this candidate.
export async function startPublisher({ inputs, proof, store, security, acceptance = {} }) {
  if (inputs.length !== 5 || !proof || !store) throw new Error('Missing release inputs');
  const path = '/' + randomUUID();
  let preview;
  const reader = 'Bearer ' + randomUUID();
  const maintainer = 'Bearer ' + randomUUID();
  const expires = Date.now() + 15 * 60_000;
  const server = createServer(localTLS(), (req, res) => {
    const host = '127.0.0.1:' + server.address().port;
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Strict-Transport-Security', 'max-age=31536000');
    const token = req.headers.authorization;
    if (token !== maintainer || Date.now() >= expires) {
      const denied = token === reader && Date.now() < expires;
      if (!denied) res.setHeader('WWW-Authenticate', 'Bearer');
      return res.writeHead(denied ? 403 : 401, { 'Content-Type': 'text/html; charset=utf-8' })
        .end(`<!doctype html><html lang="en"><meta name="viewport" content="width=device-width">
          <title>Access denied · Sento</title><style>${styles}</style><body class="sento">
          <main class="narrow"><h1>Publication restricted</h1><p role="alert" class="warn">
          Maintainer access required. Ask the job owner for a new review session.</p></main></body></html>`);
    }
    const approve = req.method === 'POST';
    if (req.headers.host !== host || (approve
      ? !preview || req.headers.origin !== 'https://' + host || req.url !== path + '?approve=' + preview
      : req.method !== 'GET' || ![path, path + '?'].includes(req.url))) {
      return res.writeHead(403).end();
    }
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Referrer-Policy', 'same-origin');
    res.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; " + operatorLoadingPolicy);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    try {
      const review = ReleaseGate.review(...inputs, proof);
      review.failures.push(...securityFailures(security, review));
      if (approve && review.snapshot.has('catalog.json')) {
        review.failures.push(...admissionFailures(review.version, acceptance));
      }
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
  return { server, reader, maintainer, url: 'https://' + await listen(server) + path };
}
