const heading = document.querySelector('h1');
const filters = document.querySelector('[role=group]');
const count = document.querySelector('[role=status]');
const grid = document.querySelector('.grid');
const formats = { article: 'Article', exercise: 'Exercise', video: 'Video', guide: 'Plan' };

function validIndex({ release, topics, cards }) {
  const text = value => typeof value === 'string' && value.trim().length > 0;
  const id = value => text(value) && /^[a-z0-9-]+$/.test(value);
  if (!id(release) || !topics || Array.isArray(topics) || Object.keys(topics).length !== 5 ||
      !Object.entries(topics).every(([key, label]) => id(key) && text(label))) return false;
  return Array.isArray(cards) && new Set(cards.map(card => card.id)).size === cards.length &&
    cards.every(card => id(card.id) && text(card.title) && text(card.summary) &&
      Object.hasOwn(formats, card.format) && card.path === '/content/' + release + '/' + card.id + '.json' &&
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

function showLibrary({ topics, cards, release }) {
  cards.sort((a, b) => a.title.localeCompare(b.title, 'en') || (a.id < b.id ? -1 : 1));

  const form = document.querySelector('form');
  const input = form.querySelector('input');
  let query = '';
  let selected = '';

  function select(topic) {
    selected = topic;
    heading.textContent = topics[topic] || 'Find a lesson';
    for (const button of filters.children) {
      const active = button.value === topic;
      button.setAttribute('aria-pressed', String(active));
      button.className = active ? 'active' : 'outline';
    }
    const matches = cards.filter(card => {
      if (topic && !card.topics.includes(topic)) return false;
      const fields = [card.title, card.summary, ...card.topics.map(key => topics[key])];
      return fields.some(field => field.toLowerCase().includes(query));
    });
    count.textContent = matches.length + (matches.length === 1 ? ' result' : ' results');
    grid.replaceChildren();
    document.querySelector('#empty').hidden = matches.length > 0 || !query;
    if (!matches.length && !query) grid.textContent = 'No lessons here yet. Choose another topic.';
    for (const card of matches) {
      grid.append(resourceLink(card, topics, release));
    }
  }

  for (const [key, name] of [['', 'All topics'], ...Object.entries(topics)]) {
    const button = document.createElement('button');
    button.textContent = name;
    button.value = key;
    button.onclick = () => select(key);
    filters.append(button);
  }
  form.querySelector('button').disabled = false;
  form.onsubmit = event => {
    event.preventDefault();
    query = input.value.trim().toLowerCase();
    select(selected);
  };
  const clear = document.querySelector('#clear');
  clear.disabled = false;
  clear.onclick = () => {
    input.value = '';
    query = '';
    select('');
    input.focus();
  };
  select('');
}

async function load() {
  count.textContent = 'Loading lessons…';
  try {
    const response = await fetch('/catalog.json', { redirect: 'error', signal: AbortSignal.timeout(10000) });
    if (!response.ok) throw new Error();
    const index = await response.json();
    if (!validIndex(index)) throw new Error();
    showLibrary(index);
    heading.focus();
  } catch {
    count.textContent = '';
    grid.replaceChildren(document.querySelector('#error').content.cloneNode(true));
    const retry = grid.querySelector('button');
    retry.onclick = () => {
      grid.replaceChildren();
      load();
    };
    retry.focus();
  }
}

load();
