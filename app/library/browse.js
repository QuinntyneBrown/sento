import { sequences } from '../sequences.mjs';

const main = document.querySelector('main');
const heading = document.querySelector('h1');
const filters = document.querySelector('[role=group]');
const count = document.querySelector('[role=status]');
const grid = document.querySelector('.grid');
const pages = document.querySelector('#pages');
const pageSize = 14;
const formats = { article: 'Article', exercise: 'Exercise', video: 'Video', guide: 'Plan' };

function validIndex({ release, topics, cards }) {
  const text = value => typeof value === 'string' && value.trim().length > 0;
  const id = value => text(value) && /^[a-z0-9-]+$/.test(value);
  if (!id(release) || !topics || typeof topics !== 'object' || Array.isArray(topics) || Object.keys(topics).length !== 5 ||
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
  link.dataset.topic = card.topics[0];
  link.href = `/${routes[card.format]}/${card.id}?release=${release}`;

  const tags = document.createElement('span');
  tags.className = 'tag';
  tags.textContent = card.topics.map(key => topics[key]).join(' · ');
  const title = document.createElement('h3');
  title.textContent = card.title;
  const footer = document.createElement('span');
  footer.className = 'row between';
  const detail = document.createElement('small');
  detail.textContent = formats[card.format] + ' · ' + card.minutes + ' min';
  const arrow = document.createElement('span');
  arrow.setAttribute('aria-hidden', 'true');
  arrow.textContent = '→';
  footer.append(detail, arrow);
  link.append(tags, title, footer);
  return link;
}

// Guide IDs and resource IDs belong to separate namespaces.
function keyOf(card) {
  return card.format + ':' + card.id;
}

function showLibrary(catalog, appliedQuery) {
  const { topics, release } = catalog;
  const plans = catalog.guides === undefined ? [] : sequences(catalog, { allowEmpty: true });
  const cards = catalog.cards.concat(plans.map(({ id, title, objective, steps, minutes }) => ({
    id, title, format: 'guide', summary: objective, minutes,
    topics: [...new Set(steps.flatMap(step => step.card.topics))],
  })));
  filters.replaceChildren();
  cards.sort((a, b) => a.title.localeCompare(b.title, 'en') || (a.id < b.id ? -1 : 1));

  const index = cards.map(card => ({
    id: keyOf(card),
    fields: [card.title, card.summary, ...card.topics.map(key => topics[key])]
      .map(field => field.toLowerCase()),
  }));
  const form = document.querySelector('form');
  const input = form.querySelector('input');
  let searchIds = null;
  let selected = '';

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
    for (const button of filters.children) {
      const active = button.value === topic;
      button.setAttribute('aria-pressed', String(active));
      button.className = active ? 'active' : 'outline';
    }
    const matches = cards.filter(card =>
      (!topic || card.topics.includes(topic)) && (!searchIds || searchIds.has(keyOf(card))));
    const position = matches.findIndex(card => keyOf(card) === trigger);
    const lastPage = Math.max(0, Math.ceil(matches.length / pageSize) - 1);
    page = position >= 0 ? Math.floor(position / pageSize) : Math.min(page, lastPage);
    const start = page * pageSize;
    const visible = matches.slice(start, start + pageSize);
    count.textContent = lastPage
      ? `${start + 1}–${start + visible.length} of ${matches.length} results`
      : matches.length + (matches.length === 1 ? ' result' : ' results');

    history.replaceState({ topic, page, searchIds, trigger }, '');
    grid.replaceChildren();
    document.querySelector('#empty').hidden = matches.length > 0 || !searchIds;
    if (!matches.length && !searchIds) grid.textContent = 'No lessons here yet. Choose another topic.';
    let target = count;
    for (const card of visible) {
      const link = resourceLink(card, topics, release);
      link.onclick = event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        history.replaceState({ topic, page, searchIds, trigger: keyOf(card) }, '');
        window.navigation?.updateCurrentEntry({ state: { destination: link.href } });
      };
      if (keyOf(card) === trigger) target = link;
      grid.append(link);
    }

    pages.replaceChildren();
    if (page > 0) pageButton('Previous lessons', topic, page - 1);
    if (page < lastPage) pageButton('Next lessons', topic, page + 1);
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
    appliedQuery = input.value.trim().toLowerCase();
    searchIds = matches(appliedQuery);
    select(selected);
  };
  document.querySelector('#refresh').onclick = () => load(appliedQuery);
  const clear = document.querySelector('#clear');
  lock(false);
  clear.onclick = () => {
    appliedQuery = '';
    input.value = '';
    input.placeholder = 'Try “feeling”';
    searchIds = null;
    select('');
    input.focus();
  };
  function restore() {
    const { topic, page, trigger, searchIds: saved } = history.state ?? {};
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

function lock(disabled) {
  for (const control of document.querySelectorAll('form input, form button, #refresh, #clear, [role=group] button')) {
    control.disabled = disabled;
  }
}

async function load(appliedQuery) {
  window.onpageshow = null;
  lock(true);
  main.toggleAttribute('data-catalogue-loading', true);
  grid.replaceChildren();
  pages.replaceChildren();
  document.querySelector('#empty').hidden = true;
  count.textContent = 'Loading lessons…';
  try {
    const response = await fetch('/catalog.json', { redirect: 'error', signal: AbortSignal.timeout(10000) });
    if (!response.ok) throw new Error();
    const index = await response.json();
    if (!validIndex(index)) throw new Error();
    showLibrary(index, appliedQuery);
  } catch {
    count.textContent = '';
    grid.replaceChildren(document.querySelector('#error').content.cloneNode(true));
    const retry = grid.querySelector('button');
    retry.onclick = () => load(appliedQuery);
    retry.focus();
  } finally {
    main.removeAttribute('data-catalogue-loading');
  }
}

load();
