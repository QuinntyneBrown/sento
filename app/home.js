import { hasSavedWork } from './plans/storage.js';

const main = document.querySelector('main');
const resume = document.querySelector('#resume');
const warning = main.querySelector('.warn');
const retry = warning.querySelector('button');

let generation = 0;
async function refresh() {
  const request = ++generation;
  main.setAttribute('aria-busy', 'true');
  retry.disabled = true;
  try {
    const saved = await hasSavedWork();
    if (request !== generation) return;
    resume.hidden = !saved;
    const recovering = !warning.hidden;
    warning.hidden = true;
    if (recovering) main.querySelector('a:not([hidden])').focus();
  } catch {
    if (request !== generation) return;
    resume.hidden = true;
    warning.hidden = false;
  } finally {
    if (request === generation) {
      retry.disabled = false;
      main.setAttribute('aria-busy', 'false');
    }
  }
}

retry.onclick = refresh;
window.addEventListener('pageshow', refresh);
window.addEventListener('pagehide', () => { ++generation; resume.hidden = true; });
const changes = new BroadcastChannel('sento-plan-removal');
changes.onmessage = refresh;
