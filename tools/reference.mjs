// The brand and component reference for local review. It documents the design and holds no learner work.
import { readFileSync } from 'node:fs';
import { outcome } from './operator-page.mjs';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const lockup = /<symbol[^>]*>([\s\S]*?)<\/symbol>/.exec(read('app/brand.svg'))[1];
const symbol = lockup.slice(0, lockup.indexOf('<g '));
const letters = /<g [^>]*>([\s\S]*?)<\/g>/.exec(lockup)[1];
const landscape = /<template id="art">([\s\S]*?)<\/template>/.exec(read('app/index.html'))[1]
  .replaceAll('var(--sky)', 'var(--swatch-d6ddfa)');
const mark = (shape, width, box) =>
  `<svg role="img" aria-label="Sento" viewBox="0 0 ${box} 50" width="${width}">${shape}</svg>`;
const onward = (path, label) => `<a class="primary" href="/reference/${path}">${label}<svg aria-hidden="true"
  width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
  stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg></a>`;
const color = (style, name, value, tag = 'h3') =>
  `<div class="panel" data-sample="${style}"><${tag}${tag === 'h2' ? ' class="compact"' : ''}>${name}</${tag}>${value}</div>`;

// The specimens need colors and states that no product view combines.
export const referenceStyles = [
  ...[['pine', '163f36', 'ffffff'], ['paper', 'faf8f1', '163f36'], ['clay', 'a1361d', 'ffffff'],
    ['iris', '3045ba', 'ffffff'], ['mist', 'e5efe4', '163f36'], ['sage', '71857c', '000000'],
    ['emotions', 'ffcfaa', '163f36'], ['patterns', 'd6ddfa', '163f36'], ['empathy', 'e3eab8', '163f36'],
    ['regulate', 'c0e3d8', '163f36'], ['reflect', 'f5d1db', '163f36'], ['hover', '285d52', 'ffffff'],
  ].map(([name, background, text]) =>
    `.sento [data-sample=${name}][data-sample] { background: var(--swatch-${background}); color: var(--swatch-${text}); }`),
  '.sento span[data-sample] { border-radius: var(--measure-14px); padding: var(--measure-12px); }',
  '.sento [data-sample=pressed] { box-shadow: inset 0 0 0 var(--measure-3px) var(--swatch-dd975d); }',
  '.sento [data-sample=third] { width: 33.33333333333333%; }',
].join('\n');

export const references = {
  '/reference': ['Brand', `<span class="tag">Sento · Identity / 01</span>
    <h1>Space to notice</h1>
    <div class="split hero">
      <div class="stack">${mark(lockup, 152, 190)}
        <h2>Two halves, one pause.</h2>
        <p>A rising arch and its reflection surround a single point of attention. Rounded strokes carry the same gesture into the wordmark.</p></div>
      ${landscape}</div>
    <div class="grid">
      <div class="panel stack">${mark(symbol, 48, 48)}<h3>Symbol</h3><p>24 px minimum. Keep one dot of space on each side.</p></div>
      <div class="notice stack">${mark(lockup, 152, 190)}<h3>Horizontal lockup</h3><p>Use at 120 px or wider. Keep proportions fixed.</p></div>
      <div class="panel stack">${mark(letters, 160, 134)}<h3>Wordmark</h3><p>Use on warm paper or white, at least 88 px wide.</p></div></div>
    ${onward('foundations', 'Design system')}`],
  '/reference/foundations': ['Design system', `<span class="tag">Sento · Foundations / 02</span>
    <h1>Design system</h1>
    <div class="grid">${color('pine', 'Pine · ink and action', '#163F36', 'h2')}
      ${color('paper', 'Paper · page', '#FAF8F1')}${color('clay', 'Clay · danger', '#A1361D')}
      ${color('iris', 'Iris · focus', '#3045BA')}${color('mist', 'Mist · success', '#E5EFE4')}
      ${color('sage', 'Sage · control edge', '#71857C')}</div>
    <div class="split">
      <div class="stack panel"><h2>A moment to pause</h2>
        <p>Georgia regular · 36–74 px display, 27–42 px section. System sans · 17 px body, 1.55 leading, 60 characters per line.</p>
        <span class="tag">13 px · eyebrow</span></div>
      <div class="stack panel"><h3>Spacing and shape</h3>
        <p>4 / 8 / 12 / 16 / 24 / 32 / 56 px. Fields 14 px radius, panels 24 px, pills 32 px. Borders without elevation.</p>
        <p>1140 px canvas · 740 px reader · three columns to two at 850 px, one below 576 px.</p></div></div>
    <div class="row">${[['emotions', 'Name emotions · #ffcfaa'], ['patterns', 'Notice patterns · #d6ddfa'],
    ['empathy', 'Practice empathy · #e3eab8'], ['regulate', 'Self-regulation · #c0e3d8'],
    ['reflect', 'Reflection · #f5d1db']].map(([name, label]) => `<span data-sample="${name}">${label}</span>`).join('')}</div>
    ${onward('components', 'Component states')}`],
  '/reference/components': ['Component states', `<span class="tag">Sento · Components / 03</span>
    <h1>Interaction states</h1>
    <div class="row">
      <button class="primary" type="button">Default<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24"
        fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg></button>
      <button data-sample="hover" type="button">Hover</button>
      <button class="primary" data-sample="pressed" type="button">Pressed</button>
      <button class="outline ring" type="button">Focus</button>
      <button disabled type="button">Saving…</button>
      <button class="danger" type="button">Delete</button></div>
    <div class="split">
      <div class="panel stack">
        <label class="full">Search lessons<input placeholder="Try empathy"></label>
        <label class="row"><input type="checkbox" checked>Selected exercise</label>
        <div class="stack"><strong>1 of 3 complete · 33%</strong><div class="track"><div data-sample="third"></div></div></div></div>
      <div class="stack">
        ${outcome('notice', 'check', 'Changes saved.')}
        ${outcome('warn', 'alert', 'Couldn’t save. Your draft is still here.')}
        <button class="outline" type="button">Retry</button></div></div>
    <p>Use plain verbs and name what changed. Keep errors visible until resolved. Announce progress once. Show a 3 px focus ring with a 4 px gap. Keep actions at least 44 px tall. Use no automatic motion.</p>`],
};
