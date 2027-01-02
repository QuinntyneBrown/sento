// Shared DOM helpers for the learner views.
const shapes = {
  arrow: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  play: '<path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"/>',
  alert: '<circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/>',
  lock: '<circle cx="12" cy="16" r="1"/><rect height="12" rx="2" width="18" x="3" y="10"/><path d="M7 10V7a5 5 0 0 1 10 0v3"/>',
};

export function icon(name, size = 24) {
  const template = document.createElement('template');
  template.innerHTML = `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${shapes[name]}</svg>`;
  return template.content.firstChild;
}

export function node(tag, label = '', style = '') {
  const el = document.createElement(tag);
  el.textContent = label;
  el.className = style;
  return el;
}

export function link(label, href, style = 'outline', arrow = style === 'primary' && 19) {
  const a = node('a', label, style);
  a.href = href;
  if (arrow) a.append(icon('arrow', arrow));
  return a;
}

export function row(...items) {
  const box = node('div', '', 'row');
  box.append(...items);
  return box;
}

// A single-line outcome with its icon. Callers choose the live-region role.
export function banner(style, name, label) {
  const box = node('div', '', style + ' row');
  box.append(icon(name), node('strong', label));
  return box;
}

// A plain failure whose heading and retry button carry the emphasis.
export function interruption(message) {
  const warning = node('div', message, 'warn row');
  warning.setAttribute('role', 'alert');
  return warning;
}

// A failure with its own retry button, so the action sits below the message.
export function problem(message, label, action, style = 'primary') {
  const warning = banner('warn', 'alert', message);
  warning.setAttribute('role', 'alert');
  const retry = node('button', label, style);
  retry.type = 'button';
  if (style === 'primary') retry.append(icon('arrow', 19));
  retry.onclick = () => {
    retry.disabled = true;
    action();
  };
  return [warning, retry];
}

export function loading(label, count = 3, layout = 'stack') {
  const status = node('div', label, 'stack');
  status.setAttribute('role', 'status');
  const shapes = node('div', '', layout);
  shapes.setAttribute('aria-hidden', 'true');
  shapes.append(...Array.from({ length: count }, () => node('div', '', 'skeleton')));
  status.append(shapes);
  return status;
}

// Reserve the shape of one lesson: its illustration and two lines.
export function loadingLesson() {
  const status = node('div', '', 'panel stack');
  status.setAttribute('role', 'status');
  const lines = ['notice loading-art', 'track', 'track'].map(style => {
    const shape = node('div', '', style);
    shape.setAttribute('aria-hidden', 'true');
    return shape;
  });
  status.append(lines[0], 'Getting your reading ready…', lines[1], lines[2]);
  return status;
}

// Number a plan once its place in the list is known.
export function planLabel(number) {
  return 'Personal plan' + (Number.isSafeInteger(number) ? ' · ' + String(number).padStart(2, '0') : '');
}

const skies = {
  emotions: '--swatch-f1e8c7', regulate: '--swatch-fbe4e3', empathy: '--swatch-dee9dd',
  patterns: '--swatch-bed2bc', reflect: '--swatch-f5bbb8',
  communicate: '--swatch-f1e8c7',
};

export function landscape(topic) {
  const art = document.querySelector('#art').content.firstElementChild.cloneNode(true);
  art.style.setProperty('--sky', `var(${skies[topic] ?? skies.emotions})`);
  return art;
}

// Draw the shared track. A native progress element rounds its fill differently.
export function progressBar(done, total, label) {
  const bar = node('div', '', 'track');
  const fill = node('div');
  bar.setAttribute('role', 'progressbar');
  bar.setAttribute('aria-valuemin', '0');
  bar.setAttribute('aria-valuemax', String(total));
  bar.append(fill);
  setProgress(bar, done, label);
  return bar;
}

export function setProgress(bar, done, label) {
  bar.setAttribute('aria-valuenow', String(done));
  bar.setAttribute('aria-label', label);
  bar.firstElementChild.style.width = 100 * done / bar.getAttribute('aria-valuemax') + '%';
}

// Lay a dialog's text out afresh after its content changes. A new height moves
// the dialog, and lines the browser keeps can sit a pixel off.
export function settle(dialog) {
  const stack = dialog.firstElementChild;
  const focused = document.activeElement;
  stack.replaceChildren(...stack.childNodes);
  if (stack.contains(focused)) focused.focus({ preventScroll: true });
}

// Hold the page still behind a dialog, as the design does, and keep the reader's place.
// The page is cut to the window while the dialog is open, which drops its scroll position.
export function openDialog(dialog) {
  const { scrollX: left, scrollY: top } = window;
  const close = dialog.close;
  let held = true;
  const release = () => {
    if (!held) return;
    held = false;
    scrollTo({ left, top, behavior: 'instant' });
  };
  dialog.close = value => {
    close.call(dialog, value);
    release();
  };
  // Escape closes the dialog a moment before its close event, which would show the page's top.
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    dialog.close();
  });
  dialog.addEventListener('close', release, { once: true });
  dialog.showModal();
  document.body.scrollTop = top;
}
