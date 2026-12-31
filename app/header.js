// Wrapped navigation can be taller than the minimum top bar.
new ResizeObserver(([entry]) => {
  const height = entry.borderBoxSize[0].blockSize;
  document.documentElement.style.setProperty('--header-height', Math.ceil(height) + 'px');
}).observe(document.querySelector('header'), { box: 'border-box' });
