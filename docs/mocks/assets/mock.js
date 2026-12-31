/* mock.js — tiny runtime for HTML mocks. No framework, no build step.
   - theme: ?theme=light|dark, localStorage, the mock bar toggle, or the `t` key
   - chrome: ?chrome=0 hides the mock bar and notes (used for screenshots)
   - data-state links: elements with [data-set-state] swap data-state on a target
   Everything degrades gracefully when JavaScript is off. */
(function () {
  var root = document.documentElement;
  var params = new URLSearchParams(location.search);

  function readStored(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
  function store(key, value) { try { localStorage.setItem(key, value); } catch (e) { /* private mode */ } }

  function currentTheme() {
    if (root.dataset.theme === 'dark' || root.dataset.theme === 'light') return root.dataset.theme;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  function applyTheme(theme, persist) {
    root.dataset.theme = theme;
    if (persist) store('mock-theme', theme);
    document.querySelectorAll('[data-theme-toggle]').forEach(function (button) {
      button.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
      button.textContent = theme === 'dark' ? '☀ Light' : '☾ Dark';
      button.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
    });
  }

  var requested = params.get('theme');
  if (requested === 'light' || requested === 'dark') applyTheme(requested, false);
  else if (readStored('mock-theme')) applyTheme(readStored('mock-theme'), false);
  else applyTheme(currentTheme(), false);

  if (params.get('chrome') === '0') root.dataset.chrome = 'off';

  document.addEventListener('click', function (event) {
    var toggle = event.target.closest('[data-theme-toggle]');
    if (toggle) { applyTheme(currentTheme() === 'dark' ? 'light' : 'dark', true); return; }
    var chrome = event.target.closest('[data-chrome-toggle]');
    if (chrome) { root.dataset.chrome = root.dataset.chrome === 'off' ? 'on' : 'off'; return; }
    var setter = event.target.closest('[data-set-state]');
    if (setter) {
      var target = document.querySelector(setter.getAttribute('data-target') || 'body');
      if (target) target.dataset.state = setter.getAttribute('data-set-state');
    }
  });

  document.addEventListener('keydown', function (event) {
    if (event.target.matches('input, textarea, select, [contenteditable]')) return;
    if (event.key === 't' && !event.metaKey && !event.ctrlKey && !event.altKey) applyTheme(currentTheme() === 'dark' ? 'light' : 'dark', true);
    if (event.key === 'Escape') {
      var open = document.querySelector('[data-dismiss-on-escape]');
      if (open) open.hidden = true;
    }
  });

  // Carry the current theme across sibling-state links so a review stays consistent.
  document.querySelectorAll('.mock-bar a[href]').forEach(function (link) {
    link.addEventListener('click', function () {
      try {
        var url = new URL(link.href);
        url.searchParams.set('theme', currentTheme());
        if (root.dataset.chrome === 'off') url.searchParams.set('chrome', '0');
        link.href = url.toString();
      } catch (e) { /* relative file URLs in some viewers */ }
    });
  });
})();

// Navigation stays relative so a reviewer can work from an offline copy.
(() => {
  const { screen, state } = document.body.dataset;
  const one = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const modal = one('dialog');
  const main = one('main');
  const params = new URLSearchParams(location.search);
  function visit(path, focus) {
    const url = new URL(path, location.href);
    url.searchParams.set('theme', document.documentElement.dataset.theme);
    if (params.get('chrome') === '0') url.searchParams.set('chrome', '0');
    if (focus) url.hash = focus;
    if (focus === 'library') {
      const item = document.activeElement.dataset.item;
      const topic = all('button[aria-pressed]').findIndex(b => b.ariaPressed === 'true');
      history.replaceState({item,topic}, '');
    }
    location.assign(url);
  }

  const openers = {delete:'Delete plan', clear:'Clear all data', discard:'Discard unreadable plan', add:'Add to plan'};
  if (modal) {
    const cancel = one('[data-cancel]');
    modal.addEventListener('cancel', event => {
      event.preventDefault();
      cancel.click();
    });
    modal.addEventListener('keydown', event => {
      if (event.key !== 'Tab') return;
      const buttons = all('dialog button:enabled');
      const index = buttons.indexOf(document.activeElement);
      event.preventDefault();
      buttons[(index + (event.shiftKey ? -1 : 1) + buttons.length) % buttons.length].focus();
    });
    modal.showModal();
  } else if (location.hash.slice(1) in openers) {
    all('main button').find(b => b.textContent.trim() === openers[location.hash.slice(1)])?.focus();
  }
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-href]');
    if (!button || event.defaultPrevented) return;
    if (button.textContent.trim() === 'Back to explore' && location.hash === '#library') {
      history.back();
      return;
    }
    visit(button.dataset.href, button.hasAttribute('data-cancel') ? screen : button.dataset.item ? 'library' : '');
  });

  const search = one('input[type=search]');
  if (search) {
    const items = all('[data-item]');
    const filters = all('button[aria-pressed]');
    const results = one('h2[role=status]');
    const complete = items.length === 14;
    function filter(topic) {
      const query = search.value.trim().toLowerCase();
      let count = 0;
      for (const item of items) {
        const label = item.querySelector('.tag').textContent;
        item.hidden = (topic && topic !== label) || !(item.dataset.item + ' ' + label).toLowerCase().includes(query);
        if (!item.hidden) count++;
      }
      one('h1').textContent = topic || 'Find a lesson';
      results.textContent = count + (count === 1 ? ' result' : ' results');
      one('#no-match').hidden = count > 0;
    }
    if (params.has('retry')) {
      one('h1').textContent = filters[1].textContent;
      filters.forEach((button, i) => {
        button.className = i === 1 ? 'active' : 'outline';
        button.ariaPressed = String(i === 1);
      });
    }
    if (complete) {
      results.parentElement.insertAdjacentHTML('afterend', '<div id="no-match" class="notice" hidden><h3>No lessons found</h3>Try a shorter phrase or clear all filters.</div>');
      filters.forEach((button, i) => button.addEventListener('click', event => {
        event.preventDefault();
        for (const choice of filters) {
          choice.setAttribute('aria-pressed', choice === button);
          choice.className = choice === button ? 'active' : 'outline';
        }
        search.value = '';
        filter(i ? button.textContent : '');
      }));
    }
    window.addEventListener('pageshow', () => {
      const saved = history.state;
      if (!saved?.item) return;
      if (complete && saved.topic >= 0) {
        const query = search.value;
        filters[saved.topic].click();
        search.value = query;
        filter(saved.topic ? filters[saved.topic].textContent : '');
      }
      items.find(item => item.dataset.item === saved.item)?.focus();
    });
    search.form.addEventListener('submit', event => {
      event.preventDefault();
      if (!complete) return visit(search.value.trim() ? 'results.html' : 'default.html');
      const active = filters.find(b => b.ariaPressed === 'true');
      filter(active === filters[0] ? '' : active.textContent);
    });
  }

  const goal = one('#goal');
  const checks = all('main input[type=checkbox]');
  if (goal) {
    const count = () => Array.from(goal.value.trim()).length;
    goal.oninput = () => { one('#help').textContent = count() + ' / 200'; };
    goal.form.addEventListener('submit', event => {
      event.preventDefault();
      const invalidGoal = !count() || count() > 200;
      const missing = !checks.some(box => box.checked);
      const message = !count() ? 'Enter a goal.' : 'Shorten your goal to 200 characters.';
      goal.setAttribute('aria-invalid', invalidGoal);
      goal.oninput();
      if (invalidGoal) one('#help').textContent += ' · ' + message;
      one('#choices').textContent = missing ? 'Choose at least one exercise.' : '';
      checks.forEach(box => {
        box.setAttribute('aria-describedby', 'choices');
        box.setAttribute('aria-invalid', missing);
      });
      one('.invalid')?.remove();
      if (invalidGoal || missing) {
        goal.form.insertAdjacentHTML('afterbegin', '<div class="warn invalid" role="alert">' +
          (invalidGoal ? '<a href="#goal">' + message + '</a>' : '') +
          (missing ? '<a href="#c0">Choose an exercise.</a>' : '') + '</div>');
        (invalidGoal ? goal : checks[0]).focus();
        return;
      }
      visit('../../notifications/progress/' + (state.includes('edit') ? 'updated' : 'success') + '.html');
    });
  } else if (checks.length && ['plan','progress'].includes(screen)) {
    const track = one('.track');
    const label = track.previousElementSibling;
    label.setAttribute('aria-live','polite');
    for (const box of checks) box.onchange = () => {
      const n = checks.filter(b => b.checked).length;
      const percent = Math.round(n / checks.length * 100) + '%';
      label.textContent = n + ' of ' + checks.length + ' complete · ' + percent;
      track.firstElementChild.style.width = percent;
      if (n === checks.length) visit('../../pages/plan/success.html');
      else if (state === 'success' && screen === 'plan') visit('../../notifications/progress/info.html');
    };
  }

  const seek = one('input[type=range]');
  if (seek) {
    const play = one('[data-play]');
    if (play) {
      play.removeAttribute('data-href');
      play.onclick = () => {
        const playing = play.ariaLabel === 'Play';
        play.title = play.ariaLabel = playing ? 'Pause' : 'Play';
        play.textContent = play.title;
        if (playing) {
          seek.value = 90;
          seek.oninput();
        }
      };
    }
    const time = one('.player .row span');
    seek.oninput = () => { time.textContent = Math.floor(seek.value / 60) + ':' + String(seek.value % 60).padStart(2,'0') + ' / 3:00'; };
    for (const button of all('.player [aria-pressed]')) button.onclick = () => {
      const enabled = button.ariaPressed !== 'true';
      button.ariaPressed = String(enabled);
      const cc = button.ariaLabel === 'Captions';
      button.querySelector('svg').nextSibling?.remove();
      button.append(cc ? (enabled ? 'On' : 'Off') : (enabled ? 'Muted' : ''));
      if (cc) {
        if (!one('.caption')) seek.insertAdjacentHTML('beforebegin', '<p class="caption">Notice where you feel the tension.</p>');
        one('.caption').hidden = !enabled;
      }
    };
  }
})();
