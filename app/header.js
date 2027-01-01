// Every view needs these. A learner who carries on from the explanation isn't sent back to it.
const supported = 'HTMLDialogElement' in window && 'timeout' in AbortSignal &&
  'checkVisibility' in Element.prototype && 'indexedDB' in window && 'BroadcastChannel' in window;
if (!supported && location.pathname !== '/unsupported' && !document.referrer.endsWith('/unsupported')) {
  location.replace('/unsupported');
}

const header = document.querySelector('header');
// A service page can answer for any address, so it names no section.
const service = header.querySelector('.active');
const section = location.pathname.split('/')[1];
const current = !service && {
  '': '/', explore: '/explore', lesson: '/explore', exercise: '/explore', credits: '/explore',
  guides: '/guides', plans: '/plans',
}[section];

// Mark one section of the navigation. Without a path, return to the page's own.
export function markSection(path = current) {
  for (const link of header.querySelectorAll('nav .row a')) {
    if (link.pathname === path) link.setAttribute('aria-current', location.pathname === path ? 'page' : 'location');
    else link.removeAttribute('aria-current');
  }
}
markSection();

// Pinned header. Operator pages carry everything from this line to the end of the file.
// Enlarged or wrapped navigation can be taller than the minimum top bar. Show it in full at the
// top, then tighten it once the page has scrolled by the height this saves. A margin keeps the
// place of that height, so nothing below the header moves.
let spare = 0;
let measured = '';
const size = () => header.offsetWidth + 'x' + header.offsetHeight;
function pin() {
  // A dialog moves the scroll position from the window to the body.
  const compact = spare > 0 && (scrollY || document.body.scrollTop) >= spare;
  const changed = header.classList.contains('compact') !== compact;
  header.classList.toggle('compact', compact);
  header.style.marginBlockEnd = compact ? spare + 'px' : '';
  if (changed) measured = size();
}
new ResizeObserver(() => {
  // Tightening resizes the header too. Measuring again then would show the full header for a
  // moment, and the browser could answer by moving the page.
  if (size() === measured) return;
  header.classList.remove('compact');
  const full = header.getBoundingClientRect().height;
  header.classList.add('compact');
  spare = full - header.getBoundingClientRect().height;
  // Links within the page always clear the full header.
  document.documentElement.style.setProperty('--header-height', Math.ceil(full) + 'px');
  pin();
  measured = size();
}).observe(header, { box: 'border-box' });
// The body's own scrolling doesn't bubble, so listen on the way down.
addEventListener('scroll', pin, { capture: true, passive: true });
