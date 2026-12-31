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

function showLibrary({ topics, cards }) {
  cards.sort((a, b) => a.title.localeCompare(b.title, 'en') || (a.id < b.id ? -1 : 1));

  function select(topic) {
    heading.textContent = topics[topic] || 'Find a lesson';
    for (const button of filters.children) {
      const active = button.value === topic;
      button.setAttribute('aria-pressed', String(active));
      button.className = active ? 'active' : 'outline';
    }
    const matches = cards.filter(card => !topic || card.topics.includes(topic));
    count.textContent = matches.length + (matches.length === 1 ? ' result' : ' results');
    grid.replaceChildren();
    if (!matches.length) grid.textContent = 'No lessons here yet. Choose another topic.';
    for (const card of matches) {
      const title = document.createElement('h3');
      title.textContent = card.title;
      grid.append(title);
    }
  }

  for (const [key, name] of [['', 'All topics'], ...Object.entries(topics)]) {
    const button = document.createElement('button');
    button.textContent = name;
    button.value = key;
    button.onclick = () => select(key);
    filters.append(button);
  }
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
