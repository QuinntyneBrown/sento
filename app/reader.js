import { markSection } from './header.js';
import { validExercise, showPractice } from './exercise/practice.js';
import { interruption, landscape, link, loading, loadingLesson, node, planLabel, row } from './view.js';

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

// Every lesson opens with its return route and its place in the library or plan.
function lessonLead(...items) {
  const lead = row(...items);
  lead.classList.add('between', 'lesson-meta');
  return lead;
}

function backToExplore() {
  return link('Back to explore', '/explore', 'quiet');
}

function practiceLink(activity, release) {
  return link('Try ' + activity.title, `/exercise/${activity.id}?release=${release}`, 'primary');
}

function watchLink(catalog, topic) {
  const videos = catalog.cards.filter(card => card.format === 'video');
  const video = videos.find(card => card.topics.includes(topic)) ?? videos[0];
  return video ? [link('Watch a lesson', `/lesson/${video.id}?release=${catalog.release}`)] : [];
}

// The video a sourced article was written from comes before any other on its topic.
function companion(catalog, id) {
  const video = catalog.cards.find(card => card.id === id && card.format === 'video');
  return video && link('Watch ' + video.speaker, `/lesson/${video.id}?release=${catalog.release}`);
}

function articleView(body, topic, ideas = []) {
  const panel = document.querySelector('#example').content.firstElementChild.cloneNode(true);
  panel.querySelector('h2').textContent = body.exampleTitle;
  panel.querySelector('p').textContent = body.example;
  const licensed = document.querySelector('#local-art');
  const art = landscape(topic);
  if (licensed) {
    // Browsers smooth an SVG file apart from the page's own. Draw the same artwork over the credited file.
    const figure = licensed.content.cloneNode(true);
    figure.querySelector('img').after(art);
    panel.append(figure);
  } else panel.append(art);
  return [node('p', body.objective), panel, ...ideas, node('h2', 'Try this'), node('p', body.practice)];
}

// Open the outline of a plan that teaches this lesson.
function outlineLink(catalog, id) {
  const guide = catalog.guides?.find(guide => guide.steps?.some(step => step.resource === id));
  return guide && validId(guide.id)
    ? [link('Back to outline', `/guides/${guide.id}?release=${catalog.release}`)] : [];
}

async function openLesson(retrying = false) {
  let [, route, id, occurrence] = location.pathname.split('/');
  if (route === 'plans') {
    const plan = location.hash.startsWith('#plan-');
    const draft = location.hash === '#goal' || new URLSearchParams(location.search).has('exercise');
    const [kicker, title, label] = plan ? [planLabel(history.state?.plan), 'Personal plan', 'Loading personal progress…']
      : draft ? ['Personal practice', 'Build your plan', 'Loading exercises…']
        : ['Private to this browser', 'My plans', 'Loading my plans…'];
    main.classList.toggle('narrow', plan || draft);
    main.replaceChildren(node('span', kicker, 'tag'), node('h1', title), loading(label));
  } else if (route === 'guides' && !occurrence) {
    main.classList.toggle('narrow', !!id);
    main.replaceChildren(...id
      ? [node('span', 'Guided plan', 'tag'), node('h1', 'Guided plan'), loading('Loading guided outline…', 7)]
      : [node('span', 'Guided learning', 'tag'), node('h1', 'Learn at your pace'),
        loading('Loading guided plans…', 2, 'split')]);
  } else {
    main.replaceChildren(node('span', occurrence ? 'Guided learning' : 'Lesson details', 'tag'),
      node('h1', 'Loading lesson…'), loadingLesson(), occurrence
        ? link('Back to outline', `/guides/${id}${location.search}`) : link('Back to explore', '/explore'));
  }
  const guided = route === 'guides';
  let guidedLesson = false;
  let missing = false;
  let connected = false;
  let catalog;
  const params = new URLSearchParams(location.search);
  const pinned = params.get('release');
  try {
    catalog = await read('/catalog.json');
    if (!validId(catalog.release) || (pinned !== null && pinned !== catalog.release)) {
      throw new Error('Release unavailable');
    }

    let session;
    if (guided) {
      const { openGuide } = await import('./guides.js');
      connected = true;
      session = await openGuide(catalog, id, occurrence);
      if (session) {
        guidedLesson = true;
        missing = !!session.missing;
        if (missing) {
          markSection('/explore');
          throw Error('Unknown lesson');
        }
        // The step number is known before its lesson arrives.
        const step = main.querySelector('.tag');
        if (step) step.textContent = 'Guided learning · ' + session.position.split(' of ')[0];
        // The mocks keep the leading plan's opening step in Guided plans and show every other step as a library lesson.
        if (!session.opening) markSection('/explore');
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
      showPractice(activity.body, chooser?.planButton(activity.card, catalog), session);
      if (activity.body.sources) main.append((await import('./watch.js')).sourceList(activity.body.sources));
    } else if (catalog.cards.some(card => card.id === id && card.format === 'video')) {
      const { card, body } = await resource(catalog, id, 'video');
      if (!Number.isSafeInteger(body.seconds) || body.seconds <= 0 ||
          Math.ceil(body.seconds / 60) !== card.minutes) throw new Error('Invalid duration');
      const embedded = body.youtube !== undefined;
      const { player, watch, validVideo, sourceList } = await import(embedded ? './watch.js' : './player.js');
      if (embedded && !validVideo(body)) throw new Error('Incomplete video');
      const activity = await exercise(catalog, body.exerciseId);
      const practice = practiceLink(activity.card, catalog.release);
      const panel = embedded ? watch(card.title, body) : [player(card.title, body, practice, session)];
      const format = 'Video lesson · ' + card.minutes + ' min';
      const heading = node('h1', card.title);
      heading.tabIndex = -1;
      document.title = card.title + ' · Sento';
      main.replaceChildren(lessonLead(node('span', session ? session.position + ' · ' + format : format, 'tag'),
        backToExplore()), heading, ...panel);
      const outline = session ? [session.back('outline')] : outlineLink(catalog, id);
      if (session) {
        session.practice(practice, activity.card.id);
        main.append(...session.controls(practice, ...outline));
      } else {
        main.append(row(practice, ...outline));
      }
      if (embedded) main.append(sourceList(body.sources));
    } else {
      const { card, body } = await resource(catalog, id, 'article');
      if (![body.objective, body.exampleTitle, body.example, body.practice].every(hasText)) {
        throw new Error('Incomplete article');
      }
      const activity = await exercise(catalog, body.exerciseId);
      const topic = card.topics[0];
      document.title = card.title + ' · Sento';
      const heading = node('h1', card.title);
      heading.tabIndex = -1;
      const { ideaList, sourceList } = body.sources ? await import('./watch.js') : {};
      const related = companion(catalog, body.videoId);
      const watch = related ? [related] : watchLink(catalog, topic);
      main.replaceChildren(
        lessonLead(session?.back() ?? backToExplore(), node('span', session?.position ?? catalog.topics[topic], 'tag')),
        node('span', 'Article · ' + card.minutes + ' min', 'tag'), heading, ...articleView(body, topic, body.ideas && [ideaList(body.ideas)]));
      main.append(...session ? session.controls(...watch)
        : [row(practiceLink(activity.card, catalog.release), ...watch)]);
      if (body.sources) main.append(sourceList(body.sources));
    }
    const directVideo = !guided && main.querySelector('video');
    if (retrying || (!directVideo && document.activeElement === document.body)) {
      main.querySelector('h1')?.focus();
    }
  } catch {
    const again = node('button', 'Try again', 'outline');
    again.type = 'button';
    again.onclick = () => {
      again.disabled = true;
      openLesson(true);
    };
    if (route === 'plans') {
      document.title = 'My plans · Sento';
      again.className = 'primary';
      main.replaceChildren(node('h1', 'My plans'),
        interruption('Exercises unavailable. Your plans haven’t changed.'), again);
    } else if (guided && !guidedLesson) {
      document.title = 'Plan unavailable · Sento';
      again.className = 'primary';
      again.textContent = 'Retry';
      const title = id ? catalog?.guides?.find?.(guide => guide?.id === id)?.title : 'Learn at your pace';
      main.replaceChildren(node('h1', hasText(title) ? title : 'Guided plan'), interruption(connected
        ? 'Plan unavailable. Check your connection and browser storage. Your progress hasn’t changed.'
        : 'The connection was interrupted. Reconnect and try again.'), again);
      if (occurrence) main.append(link('Back to outline', `/guides/${id}${location.search}`));
      if (occurrence) main.append(link('Explore', '/explore'));
    } else {
      document.title = 'Lesson unavailable · Sento';
      // A lesson the release doesn't list can't come back on a retry.
      const gone = guided ? missing : catalog?.cards?.some?.(card => card?.id === id) === false;
      const message = node('p');
      message.setAttribute('role', 'alert');
      message.append(node('span', 'Lesson unavailable. ', 'visually-hidden'),
        'Your progress hasn’t changed. Return to your plan or find a different lesson.');
      const known = catalog?.guides && !guided ? outlineLink(catalog, id) : [];
      const outline = guided ? [link('Back to outline', `/guides/${location.pathname.split('/')[2]}${location.search}`, 'primary')]
        : known.map(({ href }) => link('Back to outline', href, 'primary'));
      main.replaceChildren(node('span', 'Lesson unavailable', 'tag'), node('h1', 'This lesson has moved.'), message,
        row(...gone ? [] : [again], ...outline, link('Explore', '/explore')));
      if (gone) {
        const heading = main.querySelector('h1');
        heading.tabIndex = -1;
        heading.focus();
      }
    }
    again.focus();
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
    if ([event.oldURL, event.newURL].some(url => /^#(?:plan-|goal$)/.test(new URL(url).hash))) openLesson();
  });
  document.querySelector('.skip').addEventListener('click', event => {
    event.preventDefault();
    main.focus({ preventScroll: true });
    main.scrollIntoView();
  });
}
openLesson();
