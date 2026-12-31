/* ds.js — behaviour for the design-system docs. No dependencies.
   - theme toggle (persisted; ?theme= forces), `t` shortcut
   - [data-token] cells show the resolved value for the current theme
   - [data-contrast="--fg|--bg"] shows the live WCAG ratio and pass/fail
   - .ds-copy buttons copy a token name or value
   - .ds-motion-demo buttons replay a transition
   - current-page highlighting in the sidebar */
(function () {
  var root = document.documentElement;
  var params = new URLSearchParams(location.search);

  function read(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
  function store(key, value) { try { localStorage.setItem(key, value); } catch (e) {} }
  function theme() {
    if (root.dataset.theme === 'dark' || root.dataset.theme === 'light') return root.dataset.theme;
    return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  function apply(next, persist) {
    root.dataset.theme = next;
    if (persist) store('ds-theme', next);
    document.querySelectorAll('.ds-theme-toggle').forEach(function (b) {
      b.setAttribute('aria-pressed', next === 'dark');
      b.textContent = next === 'dark' ? '☀ Light' : '☾ Dark';
    });
    refresh();
  }

  function resolve(name, scope) {
    var value = getComputedStyle(scope || root).getPropertyValue(name).trim();
    return value;
  }

  function parseColor(text) {
    var probe = document.createElement('span');
    probe.style.color = text;
    document.body.appendChild(probe);
    var rgb = getComputedStyle(probe).color;
    probe.remove();
    var m = rgb.match(/[\d.]+/g);
    if (!m) return null;
    return { r: +m[0], g: +m[1], b: +m[2], a: m.length > 3 ? +m[3] : 1 };
  }
  function luminance(c) {
    function ch(v) { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
    return 0.2126 * ch(c.r) + 0.7152 * ch(c.g) + 0.0722 * ch(c.b);
  }
  function composite(fg, bg) {
    return { r: fg.r * fg.a + bg.r * (1 - fg.a), g: fg.g * fg.a + bg.g * (1 - fg.a), b: fg.b * fg.a + bg.b * (1 - fg.a), a: 1 };
  }
  function ratio(fgText, bgText) {
    var fg = parseColor(fgText), bg = parseColor(bgText);
    if (!fg || !bg) return null;
    if (bg.a < 1) bg = composite(bg, { r: 255, g: 255, b: 255, a: 1 });
    fg = composite(fg, bg);
    var l1 = luminance(fg), l2 = luminance(bg);
    var light = Math.max(l1, l2), dark = Math.min(l1, l2);
    return (light + 0.05) / (dark + 0.05);
  }

  function refresh() {
    document.querySelectorAll('[data-token]').forEach(function (el) {
      var scope = el.closest('[data-theme]') || root;
      var value = resolve(el.getAttribute('data-token'), scope);
      if (el.hasAttribute('data-swatch')) { el.style.setProperty('--swatch', value); el.setAttribute('title', value); }
      else el.textContent = value || '(unset)';
    });
    document.querySelectorAll('[data-contrast]').forEach(function (el) {
      var parts = el.getAttribute('data-contrast').split('|');
      var scope = el.closest('[data-theme]') || root;
      var fg = resolve(parts[0], scope), bg = resolve(parts[1], scope);
      var min = parseFloat(el.getAttribute('data-min') || '4.5');
      var r = ratio(fg, bg);
      if (r === null) { el.textContent = 'n/a'; return; }
      el.textContent = r.toFixed(2) + ':1';
      el.setAttribute('data-pass', r >= min ? 'true' : 'false');
      el.setAttribute('title', (r >= min ? 'Passes' : 'Fails') + ' the ' + min + ':1 minimum');
      var pair = el.closest('.ds-pair');
      if (pair) { pair.style.setProperty('--pair-fg', fg); pair.style.setProperty('--pair-bg', bg); }
    });
  }

  var requested = params.get('theme');
  apply(requested === 'dark' || requested === 'light' ? requested : (read('ds-theme') || theme()), false);

  document.addEventListener('click', function (event) {
    var toggle = event.target.closest('.ds-theme-toggle');
    if (toggle) { apply(theme() === 'dark' ? 'light' : 'dark', true); return; }
    var copy = event.target.closest('.ds-copy');
    if (copy) {
      var text = copy.getAttribute('data-copy') || copy.previousElementSibling && copy.previousElementSibling.textContent || '';
      if (navigator.clipboard) navigator.clipboard.writeText(text.trim());
      var original = copy.textContent; copy.textContent = 'Copied';
      setTimeout(function () { copy.textContent = original; }, 1200);
      return;
    }
    var run = event.target.closest('[data-motion-run]');
    if (run) {
      var demo = run.closest('.ds-motion-demo');
      demo.dataset.run = 'false';
      requestAnimationFrame(function () { requestAnimationFrame(function () { demo.dataset.run = 'true'; }); });
    }
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 't' && !event.ctrlKey && !event.metaKey && !event.altKey && !event.target.matches('input, textarea, select')) apply(theme() === 'dark' ? 'light' : 'dark', true);
  });

  // On narrow screens collapse nav groups except the one holding the current page.
  if (matchMedia('(max-width: 63.99rem)').matches) {
    document.querySelectorAll('.ds-nav details').forEach(function (d) { d.open = false; });
  }
  var here = location.pathname.split('/').pop();
  document.querySelectorAll('.ds-nav a[href]').forEach(function (a) {
    var target = a.getAttribute('href').split('/').pop().split('#')[0];
    if (target && target === here) {
      a.setAttribute('aria-current', 'page');
      var group = a.closest('details'); if (group && matchMedia("(min-width: 64rem)").matches) group.open = true;
    }
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', refresh); else refresh();
})();

// The examples only change their own preview. Never store draft text.
document.querySelectorAll('input[data-state="indeterminate"]').forEach(input => input.indeterminate = true);
document.querySelectorAll('label:has(output)').forEach(label => {
  label.addEventListener('input', event => label.querySelector('output').value = event.target.value.length + ' / 200');
});
document.querySelectorAll('[data-show]').forEach(button => {
  const field = button.previousElementSibling.querySelector('input');
  button.onclick = () => {
    field.type = field.type === 'password' ? 'text' : 'password';
    button.textContent = field.type === 'password' ? 'Show password' : 'Hide password';
  };
});
const practice = document.querySelector('[data-practice]');
if (practice) {
  const draft = practice.querySelector('input');
  const validate = () => {
    const valid = Boolean(draft.value.trim());
    draft.setAttribute('aria-invalid', !valid);
    practice.querySelector('[role=status]').textContent = valid ? 'Ready to save.' : 'Enter a goal before saving.';
    return valid;
  };
  draft.onblur = validate;
  draft.oninput = () => { if (draft.getAttribute('aria-invalid') === 'true') validate(); };
  practice.onsubmit = event => {
    event.preventDefault();
    if (!validate()) return draft.focus();
    practice.querySelector('[role=status]').textContent = 'Plan saved for this preview.';
  };
}
const review = document.querySelector('[data-review]');
if (review) {
  const dialog = review.nextElementSibling;
  review.onclick = () => { dialog.returnValue = ''; dialog.showModal(); };
  dialog.onclose = () => {
    dialog.nextElementSibling.textContent = dialog.returnValue === 'delete' ? 'Preview plan deleted.' : 'Plan kept.';
    review.focus();
  };
}
document.querySelectorAll('[data-track]').forEach(box => {
  box.onchange = () => {
    const group = box.closest('.demo');
    group.querySelector('progress').value = Number(box.checked);
    group.querySelector('[role=status]').textContent = Number(box.checked) + ' of 1 complete';
  };
});
document.querySelectorAll('[data-reset]').forEach(button => {
  button.onclick = () => {
    const field = button.parentElement.querySelector('input');
    field.value = '';
    field.focus();
    button.previousElementSibling.textContent = '14 results';
  };
});
document.querySelectorAll('[data-retry]').forEach(button => {
  button.onclick = () => {
    const region = button.parentElement;
    region.className = 'notice';
    region.textContent = 'Changes saved.';
  };
});
document.querySelectorAll('.tip').forEach(tip => {
  tip.onkeydown = event => { if (event.key === 'Escape') tip.dataset.closed = ''; };
  tip.onfocusin = tip.onpointerenter = () => delete tip.dataset.closed;
});
document.querySelectorAll('[role=tablist]').forEach(list => {
  const tabs = Array.from(list.children);
  function select(tab) {
    tabs.forEach(t => {
      t.tabIndex = t === tab ? 0 : -1;
      t.setAttribute('aria-selected', t === tab);
      document.getElementById(t.getAttribute('aria-controls')).hidden = t !== tab;
    });
    tab.focus();
  }
  tabs.forEach((tab,i) => {
    tab.onclick = () => select(tab);
    tab.onkeydown = e => {
      const next = {ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:tabs.length-1}[e.key];
      if (next !== undefined) { e.preventDefault(); select(tabs[(next+tabs.length)%tabs.length]); }
    };
  });
});
document.querySelectorAll('[data-menu]').forEach(group => {
  const [trigger, menu] = group.children;
  const items = Array.from(menu.querySelectorAll('button:enabled'));
  function setOpen(open) {
    trigger.setAttribute('aria-expanded',open);
    menu.hidden = !open;
    (open ? items[0] : trigger).focus();
  }
  trigger.onclick = () => setOpen(menu.hidden);
  menu.onkeydown = e => {
    if (e.key === 'Escape') return setOpen(false);
    const index = items.indexOf(e.target);
    const next = {ArrowDown:index+1,ArrowUp:index-1,Home:0,End:items.length-1}[e.key];
    const match = next === undefined ? items.find(item => item.textContent.toLowerCase().startsWith(e.key.toLowerCase())) : items[(next+items.length)%items.length];
    if (match) { e.preventDefault(); match.focus(); }
  };
  menu.onclick = e => {
    if (e.target.matches('[aria-checked]')) e.target.setAttribute('aria-checked',e.target.getAttribute('aria-checked') !== 'true');
    setOpen(false);
  };
  group.onfocusout = e => {
    if (!group.contains(e.relatedTarget)) { menu.hidden = true; trigger.setAttribute('aria-expanded',false); }
  };
});
document.querySelectorAll('th[aria-sort] button').forEach(button => {
  button.onclick = () => {
    const header = button.closest('th');
    const rows = header.closest('table').tBodies[0];
    const descending = header.getAttribute('aria-sort') === 'ascending';
    header.setAttribute('aria-sort',descending ? 'descending' : 'ascending');
    button.textContent = descending ? 'Release ↓' : 'Release ↑';
    rows.append(...Array.from(rows.rows).reverse());
  };
});
document.querySelectorAll('.sento button[aria-pressed]').forEach(button => {
  button.onclick = () => {
    const pressed = button.getAttribute('aria-pressed') !== 'true';
    const segmented = button.closest('[data-kind=segmented]');
    if (segmented) segmented.querySelectorAll('button').forEach(item => item.setAttribute('aria-pressed',false));
    button.setAttribute('aria-pressed',pressed);
  };
});
document.querySelectorAll('input[type=range]').forEach(input => {
  const group = input.closest('.demo,.ds-anatomy__figure,[data-theme]');
  const output = group.querySelector('output');
  if (!output) return;
  input.oninput = () => {
    const values = Array.from(group.querySelectorAll('input[type=range]'), field => field.value);
    output.value = values.join(' – ') + ' / ' + input.max + ' s';
  };
});
