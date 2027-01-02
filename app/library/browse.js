import { icon, node } from '../view.js';
import { thumbnail } from '../watch.js';
import { sequences } from '../sequences.mjs';

const main = document.querySelector('main');
const heading = document.querySelector('h1');
const filters = document.querySelector('[role=group]');
const count = document.querySelector('[role=status]');
const grid = document.querySelector('.grid');
const pages = document.querySelector('#pages');
const failure = document.querySelector('#failure');
const form = document.querySelector('form');
const submit = form.querySelector('button');
const pageSize = 14;
const formats = { article: 'Article', exercise: 'Exercise', video: 'Video', guide: 'Plan' };

function validIndex({ release, topics, cards }) {
  const text = value => typeof value === 'string' && value.trim().length > 0;
  const id = value => text(value) && /^[a-z0-9-]+$/.test(value);
  if (!id(release) || !topics || typeof topics !== 'object' || Array.isArray(topics) || Object.keys(topics).length < 5 ||
      !Object.entries(topics).every(([key, label]) => id(key) && text(label))) return false;
  return Array.isArray(cards) && new Set(cards.map(card => card.id)).size === cards.length &&
    cards.every(card => id(card.id) && text(card.title) && text(card.summary) &&
      text(card.format) && Object.hasOwn(formats, card.format) && card.path === '/content/' + release + '/' + card.id + '.json' &&
      Number.isSafeInteger(card.minutes) && card.minutes > 0 &&
      Array.isArray(card.topics) && card.topics.length > 0 &&
      card.topics.every(key => id(key) && Object.hasOwn(topics, key)));
}

function resourceLink(card, topics, release) {
  const routes = { article: 'lesson', video: 'lesson', exercise: 'exercise', guide: 'guides' };
  const link = document.createElement('a');
  link.className = 'card';
  link.dataset.topic = card.lead ?? card.topics[0];
  link.href = `/${routes[card.format]}/${card.id}?release=${release}`;

  const tags = document.createElement('span');
  tags.className = 'tag';
  // Show the leading topic. Assistive technology still hears every topic.
  const lead = card.topics.indexOf(card.lead ?? card.topics[0]);
  const names = card.topics.map(key => topics[key]);
  const others = (names, before, after) => names.length
    ? [node('span', before + names.join(' · ') + after, 'visually-hidden')] : [];
  tags.append(...others(names.slice(0, lead), '', ' · '), names[lead], ...others(names.slice(lead + 1), ' · ', ''));
  const title = document.createElement('h3');
  title.textContent = card.title;
  const footer = document.createElement('span');
  footer.className = 'row between';
  footer.append(formats[card.format] + ' · ' + card.minutes + ' min', icon('arrow'));
  if (card.youtube) {
    const picture = node('span', '', 'watch-thumb');
    picture.append(thumbnail(card.youtube));
    link.append(picture);
  }
  link.append(tags, title, ...card.speaker ? [node('span', card.speaker, 'byline')] : [], footer);
  return link;
}

// Guide IDs and resource IDs belong to separate namespaces.
function keyOf(card) {
  return card.format + ':' + card.id;
}

// A plan is filed under the topic that most of its steps teach.
function leadingTopic(steps) {
  const counts = new Map();
  for (const topic of steps.flatMap(step => step.card.topics)) counts.set(topic, (counts.get(topic) ?? 0) + 1);
  return [...counts].reduce((best, entry) => entry[1] > best[1] ? entry : best)[0];
}

function showLibrary(catalog, appliedQuery) {
  const { topics, release } = catalog;
  const plans = catalog.guides === undefined ? [] : sequences(catalog, { allowEmpty: true });
  const cards = catalog.cards.concat(plans.map(({ id, title, objective, steps, minutes }) => ({
    id, title, format: 'guide', summary: objective, minutes,
    topics: [...new Set(steps.flatMap(step => step.card.topics))],
    lead: leadingTopic(steps),
  })));
  filters.replaceChildren();
  main.toggleAttribute('data-catalogue-empty', !cards.length);
  // Dated videos lead, newest first. Everything else follows by title.
  cards.sort((a, b) => (b.published ?? '').localeCompare(a.published ?? '') || a.title.localeCompare(b.title, 'en') || (a.id < b.id ? -1 : 1));

  const index = cards.map(card => ({
    id: keyOf(card),
    fields: [card.title, card.summary, ...card.topics.map(key => topics[key]), card.speaker, card.channel]
      .filter(Boolean).map(field => field.toLowerCase()),
  }));
  const input = form.querySelector('input');
  let searchIds = null;
  let selected = '';
  const refine = refinements(cards, () => {
    if (failure.hidden && !main.hasAttribute('data-catalogue-loading')) return select(selected);
    // Without a catalogue there is nothing to list yet. Keep the choice for when it arrives.
    history.replaceState({ ...history.state, ...refine.chosen, page: 0, trigger: undefined }, '');
  });

  function pageButton(label, topic, target) {
    const button = document.createElement('button');
    button.className = 'outline';
    button.textContent = label;
    button.onclick = () => {
      select(topic, target);
      count.focus();
    };
    pages.append(button);
  }

  function select(topic, page = 0, trigger) {
    selected = topic;
    heading.textContent = topics[topic] || 'Find a lesson';
    press(topic);
    const matches = cards.filter(card =>
      (!topic || card.topics.includes(topic)) && refine.allows(card) && (!searchIds || searchIds.has(keyOf(card))));
    const position = matches.findIndex(card => keyOf(card) === trigger);
    const lastPage = Math.max(0, Math.ceil(matches.length / pageSize) - 1);
    page = position >= 0 ? Math.floor(position / pageSize) : Math.min(page, lastPage);
    const start = page * pageSize;
    const visible = matches.slice(start, start + pageSize);
    count.textContent = lastPage
      ? `${start + 1}–${start + visible.length} of ${matches.length.toLocaleString('en')} results`
      : matches.length + (matches.length === 1 ? ' result' : ' results');

    history.replaceState({ topic, page, searchIds, trigger, ...refine.chosen }, '');
    grid.replaceChildren();
    document.querySelector('#empty').hidden = matches.length > 0 || !(searchIds || refine.active());
    if (!matches.length && !searchIds && !refine.active()) grid.textContent = 'No lessons here yet. Choose another topic.';
    let target = count;
    for (const card of visible) {
      const link = resourceLink(card, topics, release);
      link.onclick = event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        history.replaceState({ topic, page, searchIds, trigger: keyOf(card), ...refine.chosen }, '');
        window.navigation?.updateCurrentEntry({ state: { destination: link.href } });
      };
      if (keyOf(card) === trigger) target = link;
      grid.append(link);
    }

    pages.replaceChildren();
    if (page > 0) pageButton('Previous lessons', topic, page - 1);
    if (page < lastPage) {
      pageButton(`Next ${Math.min(pageSize, matches.length - start - pageSize)} lessons`, topic, page + 1);
    }
    if (trigger) target.focus();
  }

  for (const [key, name] of [['', 'All topics'], ...Object.entries(topics)]) {
    const button = document.createElement('button');
    button.textContent = name;
    button.value = key;
    button.onclick = () => select(key);
    filters.append(button);
  }
  // Only public matches go into history. Keep the submitted text in this view.
  function matches(query) {
    return query ? new Set(index.filter(card =>
      card.fields.some(field => field.includes(query))).map(card => card.id)) : null;
  }
  form.onsubmit = event => {
    event.preventDefault();
    const query = input.value.trim().toLowerCase();
    // Repeating a search asks for the latest catalogue. Offline it keeps the loaded one.
    if (query === appliedQuery && navigator.onLine) return load(query);
    appliedQuery = query;
    searchIds = matches(appliedQuery);
    select(selected);
  };
  for (const id of ['refresh', 'recheck']) {
    document.getElementById(id).onclick = () => load(appliedQuery);
  }
  const clear = document.querySelector('#clear');
  lock(false);
  clear.onclick = () => {
    appliedQuery = '';
    input.value = '';
    input.placeholder = 'Try “feeling”';
    searchIds = null;
    refine.choose();
    select('');
    input.focus();
  };
  function restore() {
    const { topic, page, trigger, searchIds: saved } = history.state ?? {};
    refine.choose(history.state ?? {});
    searchIds = appliedQuery === undefined
      ? (saved instanceof Set ? saved : null) : matches(appliedQuery);
    if (searchIds && !input.value) input.placeholder = 'Search again or clear filters';
    select(Object.hasOwn(topics, topic) ? topic : '',
      Number.isInteger(page) && page >= 0 ? page : 0, trigger);
    if (!trigger) (location.hash === '#search' ? input : heading).focus();
  }
  restore();
  window.onpageshow = event => {
    if (event.persisted) restore();
  };
}

// A library with named experts can be narrowed by format and by person.
function refinements(cards, changed) {
  document.querySelector('.refine')?.remove();
  const count = new Map();
  for (const name of cards.flatMap(card => speakers(card))) count.set(name, (count.get(name) ?? 0) + 1);
  const chosen = { format: '', expert: '' };
  const allows = card => (!chosen.format || card.format === chosen.format) &&
    (!chosen.expert || speakers(card).includes(chosen.expert));
  const active = () => !!(chosen.format || chosen.expert);
  if (!count.size) return { chosen, allows, active, choose() {} };

  const group = node('div', '', 'row');
  group.setAttribute('role', 'group');
  group.setAttribute('aria-label', 'Formats');
  const plural = { video: 'Videos', article: 'Articles', exercise: 'Exercises', guide: 'Guided plans' };
  for (const [value, label] of [['', 'All formats'], ...Object.entries(plural)]) {
    const button = node('button', label);
    button.type = 'button';
    button.value = value;
    button.onclick = () => { choose({ ...chosen, format: value }); changed(); };
    group.append(button);
  }
  const label = node('label', 'Expert');
  const list = node('select');
  list.append(new Option('Every expert', ''), ...[...count].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'en'))
    .map(([name, total]) => new Option(`${name} (${total})`, name)));
  list.onchange = () => { choose({ ...chosen, expert: list.value }); changed(); };
  label.append(list);
  const box = node('div', '', 'row between refine');
  box.append(group, label);
  filters.after(box);

  function choose({ format = '', expert = '' } = {}) {
    chosen.format = Object.hasOwn(plural, format) ? format : '';
    chosen.expert = count.has(expert) ? expert : '';
    list.value = chosen.expert;
    for (const button of group.children) {
      const active = button.value === chosen.format;
      button.setAttribute('aria-pressed', String(active));
      button.className = active ? 'active' : 'outline';
    }
  }
  choose();
  return { chosen, allows, active, choose };
}

function speakers(card) {
  return card.speaker ? card.speaker.split(' & ') : [];
}

function press(topic) {
  for (const button of filters.children) {
    const active = button.value === topic;
    button.setAttribute('aria-pressed', String(active));
    button.className = active ? 'active' : 'outline';
  }
}

function lock(disabled) {
  for (const id of ['refresh', 'clear']) document.getElementById(id).disabled = disabled;
}

// Refresh has no space of its own beside Clear all, so note when the count leaves too little.
// Widths alone decide it. Places would differ while Refresh shows.
const results = document.querySelector('.results');
const room = new ResizeObserver(() => {
  const [line, words, refresh, clear] = [results, count.parentElement, ...results.querySelectorAll('button')]
    .map(element => element.getBoundingClientRect().width);
  const gap = parseFloat(getComputedStyle(document.documentElement).fontSize) / 2;
  const beside = line - words - clear;
  const free = beside < parseFloat(getComputedStyle(results).columnGap) ? line - words : beside;
  results.toggleAttribute('data-tight', free < refresh + 2 * gap);
});
for (const element of [results, count.parentElement, results.querySelector('#clear')]) room.observe(element);

// Hold topic and search choices made before the catalogue arrives.
function hold(appliedQuery) {
  const pending = { query: appliedQuery };
  for (const button of filters.children) {
    button.onclick = () => {
      pending.topic = button.value;
      press(button.value);
    };
  }
  form.onsubmit = event => {
    event.preventDefault();
    pending.query = form.querySelector('input').value.trim().toLowerCase();
    if (!failure.hidden) load(pending.query, pending.topic);
  };
  return pending;
}

async function load(appliedQuery, topic) {
  const pending = hold(appliedQuery);
  pending.topic = topic;
  submit.className = 'primary';
  window.onpageshow = null;
  lock(true);
  main.toggleAttribute('data-catalogue-loading', true);
  main.removeAttribute('data-catalogue-empty');
  failure.hidden = true;
  failure.replaceChildren();
  grid.replaceChildren();
  pages.replaceChildren();
  document.querySelector('#empty').hidden = true;
  count.textContent = 'Loading lessons…';
  try {
    const response = await fetch('/catalog.json', { redirect: 'error', signal: AbortSignal.timeout(10000) });
    if (!response.ok) throw new Error();
    const index = await response.json();
    if (!validIndex(index)) throw new Error();
    if (pending.topic !== undefined && pending.topic !== (history.state?.topic ?? '')) {
      const { format, expert } = history.state ?? {};
      history.replaceState({ topic: pending.topic, format, expert }, '');
    }
    showLibrary(index, pending.query);
  } catch {
    count.textContent = '';
    failure.replaceChildren(document.querySelector('#error').content.cloneNode(true));
    failure.hidden = false;
    const retry = failure.querySelector('button');
    if (!navigator.onLine) {
      failure.querySelector('strong').textContent = 'You’re offline. Your topic and search are still here.';
      retry.textContent = 'Retry search';
    }
    submit.className = 'outline';
    retry.onclick = () => load(pending.query, pending.topic);
    retry.focus();
  } finally {
    main.removeAttribute('data-catalogue-loading');
  }
}

// A link can open the library on one format. The address then returns to the library's own.
const opened = new URLSearchParams(location.search).get('format');
if (opened) history.replaceState({ format: opened }, '', '/explore');
load();
