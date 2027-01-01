import { admissionFailures } from './publication/admission.mjs';
import { securityFailures } from './publication/security.mjs';
import { randomUUID } from 'node:crypto';
import { localTLS, listen } from './loopback.mjs';
import { mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:https';
import { dirname, join } from 'node:path';
import { ReleaseGate } from './release-material.mjs';
import { operatorLoading, operatorLoadingPolicy } from './operator-loading.mjs';
import { escape, interrupted, operatorPage, outcome, refused, scriptPolicy } from './operator-page.mjs';

const kinds = { image: 'Original art', video: 'Video lesson', article: 'Article', exercise: 'Exercise',
  catalog: 'Catalogue', caption: 'Captions', transcript: 'Transcript', audio: 'Audio' };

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

// Say which part of a blocked record stops the release.
function permission(row) {
  if (row.distributionAllowed !== true) return 'Missing evidence';
  if (Date.parse(row.expiresAt) <= Date.now()) return 'Expired';
  return row.creditRequired && row.creditVisible !== true ? 'Recorded' : 'Missing evidence';
}

function details(row, blocked) {
  const creator = 'Creator · ' + escape(row.creator || 'Unverified');
  if (blocked) {
    return [creator, 'Permission · ' + permission(row),
      'Credit · ' + (row.creditVisible === false || !row.credit ? 'Pending' : escape(row.credit))].join('<br>');
  }
  return row.creditRequired
    ? [creator, row.origin === 'original' ? 'Original work' : 'Licensed · ' + escape(row.source), 'Credit recorded'].join(' · ')
    : [creator, 'Source · ' + escape(row.source), 'Credit · ' + escape(row.credit)].join('<br>');
}

function render(path, { failures, records, version }, approved, { label, learner }) {
  const flagged = new Set(records.filter(row => failures.includes(row.id)));
  // One blocked record explains itself. Anything wider is explained once above the records.
  const single = failures.length === 1 && flagged.size === 1;
  const refresh = `<form action="${path}" data-operator-refresh><button class="outline">${
    failures.length ? 'Preview corrected record' : 'Review again'}</button></form>`;
  const holder = failures.length ? [...flagged][0] : records.findLast(row => row.creditRequired);
  const cards = records.map(row => {
    const blocked = flagged.has(row);
    const status = blocked ? outcome('warn', 'alert',
      `Release blocked. Supply current permission and visible attribution for ${escape(row.id)}.`, single ? 'alert' : '')
      : row.creditRequired ? '<div class="notice">Evidence recorded. Review complete.</div>'
        : outcome('notice', 'check', 'Source recorded. Ready for review.');
    return `<section class="panel stack" aria-labelledby="${escape(row.id)}">
      <span class="tag" id="${escape(row.id)}">${escape(row.id)}${row.title ? ' · ' + escape(row.title) : ''}</span>
      <h2>${escape(kinds[row.kind] ?? row.kind)}</h2><p>${details(row, blocked)}</p>${status}
      ${row === holder ? refresh : ''}</section>`;
  }).join('');
  const summary = [label, records.length + (records.length === 1 ? ' asset' : ' assets'),
    failures.length ? failures.length + (failures.length === 1 ? ' needs attention' : ' need attention') : 'Evidence complete'];
  return operatorPage('Publisher review', `<span class="tag">Publisher · Release review</span>
    <h1>Review lesson rights</h1><div class="stack" data-operator-content>
    <p${failures.length || approved ? '' : ' role="status"'}${version ? ` title="${version}"` : ''}>${escape(summary.join(' · '))}</p>
    ${failures.length && !single ? `<div class="warn" role="alert">Release blocked. ${escape(failures.join(', '))}.
      Check proof, permission dates and visible credit.</div>` : ''}
    ${cards ? `<div class="split">${cards}</div>` : ''}${holder ? '' : refresh}
    <form method="post" action="${path}?approve=${version}">
      <button class="primary"${failures.length || approved ? ' disabled' : ''}>Approve release</button></form>
    <p>Access restricted to authorized maintainers. Read-only visitors cannot publish.</p>
    ${approved ? `<div class="notice" role="status">Review approved. Ready for publication.<span
      class="visually-hidden"> Release approved · ${version}</span></div>` : ''}</div>
    ${operatorLoading('Loading publisher review…', 'split', 2)}`, learner);
}

// Before a submission arrives, or while its store can't be read.
function waiting(path, pending, learner) {
  return operatorPage('Publisher review', `<h1>Review lesson rights</h1><div class="stack" data-operator-content>
    ${pending ? '<p>No releases are awaiting review. Check again after the next submission.</p>'
    : interrupted}
    <form action="${path}" data-operator-refresh><button class="primary">${pending ? 'Refresh' : 'Retry'}</button></form></div>
    ${operatorLoading('Loading publisher review…', 'split', 2)}`, learner);
}

// The trusted job supplies all paths. The browser can only preview or approve this candidate.
export async function startPublisher({ inputs, proof, store, security, acceptance = {},
  label = 'Release candidate', learner = 'http://127.0.0.1:4322' }) {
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
      res.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; " + scriptPolicy());
      return res.writeHead(denied ? 403 : 401, { 'Content-Type': 'text/html; charset=utf-8' })
        .end(refused(learner));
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
      res.end(render(path, review, approved, { label, learner }));
    } catch (error) {
      preview = undefined;
      // No submission yet, a store that can't be read, or a packet that fails its own checks.
      const pending = error.code === 'ENOENT';
      res.writeHead(pending ? 200 : 500).end(error.code
        ? waiting(path, pending, learner)
        : render(path, { failures: ['Review unavailable'], records: [] }, false, { label, learner }));
    }
  });
  return { server, reader, maintainer, url: 'https://' + await listen(server) + path };
}
