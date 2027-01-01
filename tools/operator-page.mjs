import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const styles = ['docs/design-system/tokens/tokens.css', 'docs/design-system/assets/components.css', 'app/reader.css']
  .map(file => readFileSync(new URL('../' + file, import.meta.url), 'utf8')).join('\n') + `
/* Refresh stays out of the approved layout until a pointer or the keyboard reaches it. */
.sento .operator-title { position: relative; width: 100%; }
.sento .operator-title form { position: absolute; inset: 0 0 auto auto; opacity: 0; }
.sento main:hover .operator-title form, .sento .operator-title form:focus-within { opacity: 1; }
.sento main > form, .sento .panel > form { display: contents; }
.sento .operator-incidents { display: contents; }
/* The summary keeps its 44px target without adding to the closed panel. */
.sento .operator-counts summary { list-style: none; min-height: 0; padding-block: 10px; margin-block: -10px; }
.sento .operator-counts ul { margin-block-start: 24px; }
.sento .operator-counts summary::-webkit-details-marker { display: none; }`;
// The learner header's full and tightened heights, as one inline script.
const shared = readFileSync(new URL('../app/header.js', import.meta.url), 'utf8');
const start = shared.indexOf('// Pinned header.');
if (start < 0) throw Error('app/header.js no longer marks its pinned header');
const headerScript = "const header = document.querySelector('header');\n" + shared.slice(start);

// Operator documents run only the scripts named here.
export const scriptPolicy = (...scripts) => 'script-src ' + [headerScript, ...scripts]
  .map(script => "'sha256-" + createHash('sha256').update(script).digest('base64') + "'").join(' ');
const lockup = /<symbol[^>]*>([\s\S]*?)<\/symbol>/.exec(
  readFileSync(new URL('../app/brand.svg', import.meta.url), 'utf8'))[1];

const shapes = {
  check: '<path d="M20 6 9 17l-5-5"/>',
  alert: '<circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/>',
};
const icon = name => `<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none"
  stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${shapes[name]}</svg>`;

export const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;');

// A titled outcome with its icon. The caller decides whether it is announced.
export function outcome(style, name, label, role = '') {
  return `<div class="${style} row"${role && ` role="${role}"`}>${icon(name)}<strong>${label}</strong></div>`;
}

// Operator pages keep their own origin. Their navigation leads out to the learner site.
export function operatorPage(title, main, learner) {
  const to = path => escape(new URL(path, learner));
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${title} · Sento</title><style>${styles}</style></head>
    <body class="sento"><a class="skip" href="#main">Skip to content</a>
    <header><nav aria-label="Primary"><a href="${to('/')}" aria-label="Sento home">
      <svg aria-hidden="true" viewBox="0 0 190 50" width="152" height="40">${lockup}</svg></a>
      <div class="row"><a class="active" href="${to('/')}">Home</a><a href="${to('/explore')}">Explore</a>
        <a href="${to('/guides')}">Guided plans</a><a href="${to('/plans')}">My plans</a></div></nav></header>
    <main id="main" tabindex="-1">${main}</main><script type="module">${headerScript}</script></body></html>`;
}

// The same refusal on every operator origin. It names no path, release or credential.
export function refused(learner) {
  const to = path => escape(new URL(path, learner));
  return operatorPage('Maintainer access required', `<div class="stack" role="alert"><h1>Maintainer access required</h1>
    <p>Contact the release owner to request access.</p></div>
    <a class="primary" href="${to('/explore')}">Explore lessons</a>
    <a class="outline" href="${to('/')}">Return home</a>`, learner);
}

export const interrupted = '<div class="warn row" role="alert">The connection was interrupted. Reconnect and try again.</div>';
