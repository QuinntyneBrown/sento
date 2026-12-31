import { validExercise, showPractice } from './exercise/practice.js';

const main = document.querySelector('main');
const hasText = value => typeof value === 'string' && value.trim().length > 0;
const validId = value => typeof value === 'string' && /^[a-z0-9-]+$/.test(value);

// Native modal dialogs isolate the background and handle Escape. Wrap Tab
// inside the current set of actions, including dynamically inserted retries.
main.addEventListener('keydown', event => {
  if (event.key !== 'Tab') return;
  const dialog = event.target.closest('dialog:modal');
  if (!dialog) return;
  const actions = [...dialog.querySelectorAll('button:enabled, a[href]')]
    .filter(action => action.checkVisibility());
  const first = actions[0], last = actions.at(-1);
  if (event.target === (event.shiftKey ? first : last)) {
    event.preventDefault();
    (event.shiftKey ? last : first).focus();
  }
});

async function read(path) {
  const response = await fetch(path, {
    mode: 'same-origin', redirect: 'error', signal: AbortSignal.timeout(10000)
  });
  if (!response.ok) throw new Error('Resource unavailable');
  return response.json();
}

async function resource(catalog, id, format) {
  const matches = catalog.cards.filter(card => card.id === id);
  const [card] = matches;
  if (!validId(id)) throw new Error('Invalid ID');
  const path = `/content/${catalog.release}/${id}.json`;
  if (matches.length !== 1 || card.format !== format ||
      card.path !== path || !hasText(card.title) || !hasText(card.summary) ||
      !Number.isInteger(card.minutes) || card.minutes < 1 ||
      !Array.isArray(card.topics) || !card.topics.length ||
      !card.topics.every(key => hasText(catalog.topics[key]))) {
    throw new Error('Invalid catalogue entry');
  }
  const body = await read(path);
  if (body.id !== id || body.format !== format || body.release !== catalog.release) {
    throw new Error('Resource mismatch');
  }
  return { card, body };
}

async function exercise(catalog, id) {
  const result = await resource(catalog, id, 'exercise');
  const { card, body } = result;
  if (!validExercise(body) || body.title !== card.title || body.minutes !== card.minutes) {
    throw new Error('Incomplete exercise');
  }
  return result;
}

function element(tag, text, className = '') {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = text;
  return node;
}

function lessonMeta(label) {
  const row = element('div', '', 'row between lesson-meta');
  const explore = element('a', 'Back to explore');
  explore.href = '/explore';
  row.append(element('span', label, 'tag'), explore);
  return row;
}

function practiceLink(activity, release, session) {
  const link = element('a', 'Try ' + activity.title, 'primary');
  link.href = `/exercise/${activity.id}?release=${release}`;
  session?.practice(link, activity.id);
  return link;
}

function articleView(body, activity, release, session) {
  const panel = document.querySelector('#example').content.cloneNode(true);
  panel.querySelector('h2').textContent = body.exampleTitle;
  panel.querySelector('p').textContent = body.example;
  const art = document.querySelector('#local-art');
  if (art) panel.append(art.content.cloneNode(true));
  return [element('p', body.objective), panel, element('h2', 'Try this'),
    element('p', body.practice), practiceLink(activity, release, session)];
}

async function openLesson(retrying = false) {
  const status = element('div', 'Loading lesson…');
  status.setAttribute('role', 'status');
  main.replaceChildren(status);
  let [, route, id, occurrence] = location.pathname.split('/');
  const guided = route === 'guides';
  let guidedLesson = false;
  const params = new URLSearchParams(location.search);
  const pinned = params.get('release');
  try {
    const catalog = await read('/catalog.json');
    if (!validId(catalog.release) || (pinned !== null && pinned !== catalog.release)) {
      throw new Error('Release unavailable');
    }

    let session;
    if (guided) {
      const { openGuide } = await import('./guides.js');
      session = await openGuide(catalog, id, occurrence);
      if (session) {
        guidedLesson = true;
        if (session.missing) throw Error('Unknown lesson');
        route = session.card.format === 'exercise' ? 'exercise' : 'lesson';
        id = session.card.id;
      } else {
        if (retrying || document.activeElement === document.body) main.querySelector('h1')?.focus();
        return;
      }
    }
    if (route === 'plans') {
      const { showEditor } = await import('./plans/editor.js');
      const cards = catalog.cards.filter(card => card.format === 'exercise');
      if (!cards.length) throw new Error('No exercises');
      const activities = await Promise.all(cards.map(card => exercise(catalog, card.id)));
      document.title = 'My plans · Sento';
      const selected = params.get('exercise');
      const source = activities.find(activity => activity.card.id === selected);
      if (selected !== null && (!pinned || !source)) {
        throw new Error('Exercise unavailable');
      }
      showEditor(activities.map(activity => activity.card), source?.body, catalog);
    } else if (route === 'exercise') {
      const activity = await exercise(catalog, id);
      document.title = activity.card.title + ' · Sento';
      const chooser = pinned && params.get('from') !== 'practice' ? await import('./plans/chooser.js') : null;
      showPractice(activity.body, chooser?.planButton(activity.card, catalog));
    } else if (catalog.cards.some(card => card.id === id && card.format === 'video')) {
      const { card, body } = await resource(catalog, id, 'video');
      if (!Number.isSafeInteger(body.seconds) || body.seconds <= 0 ||
          Math.ceil(body.seconds / 60) !== card.minutes) throw new Error('Invalid duration');
      const { player } = await import('./player.js');
      const activity = await exercise(catalog, body.exerciseId);
      const panel = player(card.title, body, practiceLink(activity.card, catalog.release, session));
      if (!guided && id === 'pause' && panel.querySelector('video').dataset.pauseCover) {
        panel.querySelector('details').after(document.querySelector('#pause-credits').content.cloneNode(true));
      }
      const heading = element('h1', card.title);
      heading.tabIndex = -1;
      document.title = card.title + ' · Sento';
      main.replaceChildren(lessonMeta('Video lesson · ' + card.minutes + ' min'),
        heading, panel);
    } else {
      const { card, body } = await resource(catalog, id, 'article');
      if (![body.objective, body.exampleTitle, body.example, body.practice].every(hasText)) {
        throw new Error('Incomplete article');
      }
      const activity = await exercise(catalog, body.exerciseId);
      const label = `${catalog.topics[card.topics[0]]} · Article · ${card.minutes} min`;
      document.title = card.title + ' · Sento';
      const heading = element('h1', card.title);
      heading.tabIndex = -1;
      main.replaceChildren(element('span', label, 'tag'), heading,
        ...articleView(body, activity.card, catalog.release, session));
    }
    session?.show();
    const directVideo = !guided && main.querySelector('video');
    if (retrying || (!directVideo && document.activeElement === document.body)) {
      main.querySelector('h1')?.focus();
    }
  } catch {
    document.title = 'Lesson unavailable · Sento';
    const view = document.querySelector('#unavailable').content.cloneNode(true);
    if (guided) {
      document.title = guidedLesson ? 'Lesson unavailable · Sento' : 'Plan unavailable · Sento';
      view.querySelector('h1').textContent = guidedLesson ? 'We couldn’t open this lesson' : 'Plan unavailable';
      view.querySelector('[role=alert]').textContent = guidedLesson
        ? 'Lesson unavailable. Your progress hasn’t changed.'
        : 'Plan unavailable. Check your connection and browser storage. Your progress hasn’t changed.';
      if (occurrence) {
        const outline = element('a', 'Outline', 'outline');
        outline.href = location.pathname.split('/').slice(0, 3).join('/') + location.search;
        view.append(outline);
      }
    } else if (route === 'plans') {
      document.title = 'My plans · Sento';
      view.querySelector('h1').textContent = 'My plans';
      view.querySelector('[role=alert]').textContent = 'Exercises unavailable. Your plans haven’t changed.';
    } else if (route === 'lesson' || pinned !== null) {
      view.querySelector('h1').textContent = 'We couldn’t open this lesson';
      view.querySelector('[role=alert]').textContent =
        'Lesson unavailable. Try again or go back to the previous page.';
    }
    if (guided || route === 'lesson') {
      const explore = element('a', 'Explore lessons', 'outline');
      explore.href = '/explore';
      view.append(explore);
    }
    const retry = view.querySelector('button');
    retry.addEventListener('click', () => openLesson(true));
    main.replaceChildren(view);
    retry.focus();
  }
}

// Return only along a marked card → lesson → practice path in this tab.
function libraryEntry() {
  const nav = window.navigation;
  if (!nav?.currentEntry) return;
  const entries = nav.entries();
  let index = nav.currentEntry.index;
  // Skip same-page anchors such as the skip-to-content link.
  function before(url) {
    while (index > 0 && entries[index - 1].url?.split('#')[0] === url) index--;
    return entries[--index];
  }
  let destination = location.href.split('#')[0];
  let entry = before(destination);
  if (location.pathname.startsWith('/exercise/') &&
      entry?.url?.startsWith(location.origin + '/lesson/')) {
    destination = entry.url.split('#')[0];
    entry = before(destination);
  }
  if (entry?.url?.split('#')[0] === location.origin + '/explore' &&
      entry.getState()?.destination === destination) return entry;
}

document.addEventListener('click', event => {
  if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey ||
      !event.target.closest('a[href="/explore"]')) return;
  const entry = libraryEntry();
  if (!entry) return;
  event.preventDefault();
  window.navigation.traverseTo(entry.key);
});

if (location.pathname.startsWith('/guides')) {
  const changes = new BroadcastChannel('sento-plan-removal');
  changes.onmessage = event => {
    if (event.data !== 'clear') return;
    main.replaceChildren();
    location.replace(location.pathname.split('/').slice(0, 3).join('/') + location.search);
  };
  window.addEventListener('pageshow', event => {
    if (event.persisted) openLesson();
  });
}

if (location.pathname === '/plans') {
  window.addEventListener('hashchange', event => {
    if ([event.oldURL, event.newURL].some(url => new URL(url).hash.startsWith('#plan-'))) openLesson();
  });
  document.querySelector('.skip').addEventListener('click', event => {
    event.preventDefault();
    main.focus({ preventScroll: true });
    main.scrollIntoView();
  });
}
openLesson();
