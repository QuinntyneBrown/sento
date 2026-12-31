// Shared DOM helpers for the learner views.
const shapes = {
  arrow: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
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

export function loading(label) {
  const status = node('div', label, 'stack');
  status.setAttribute('role', 'status');
  const shapes = node('div', '', 'stack');
  shapes.setAttribute('aria-hidden', 'true');
  shapes.append(node('div', '', 'skeleton'), node('div', '', 'skeleton'), node('div', '', 'skeleton'));
  status.append(shapes);
  return status;
}

const skies = {
  emotions: '--swatch-d6ddfa', regulate: '--swatch-f5d1db', empathy: '--swatch-c0e3d8',
  patterns: '--swatch-e3eab8', reflect: '--swatch-ffcfaa',
};

export function landscape(topic) {
  const art = document.querySelector('#art').content.firstElementChild.cloneNode(true);
  art.style.setProperty('--sky', `var(${skies[topic] ?? skies.emotions})`);
  return art;
}

export function progressBar(done, total, label) {
  const bar = node('progress');
  bar.max = total;
  bar.value = done;
  bar.setAttribute('aria-label', label);
  return bar;
}
