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

// Wrapped navigation can be taller than the minimum top bar.
new ResizeObserver(([entry]) => {
  const height = entry.borderBoxSize[0].blockSize;
  document.documentElement.style.setProperty('--header-height', Math.ceil(height) + 'px');
}).observe(header, { box: 'border-box' });
