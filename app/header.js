const header = document.querySelector('header');
const section = location.pathname.split('/')[1];
const current = {
  '': '/', explore: '/explore', lesson: '/explore', exercise: '/explore', credits: '/explore',
  guides: '/guides', plans: '/plans',
}[section];
for (const link of header.querySelectorAll('nav .row a')) {
  if (link.pathname === current) {
    link.setAttribute('aria-current', location.pathname === current ? 'page' : 'location');
  }
}

// Wrapped navigation can be taller than the minimum top bar.
new ResizeObserver(([entry]) => {
  const height = entry.borderBoxSize[0].blockSize;
  document.documentElement.style.setProperty('--header-height', Math.ceil(height) + 'px');
}).observe(header, { box: 'border-box' });
