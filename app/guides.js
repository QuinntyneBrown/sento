import { disclosure } from './plans/disclosure.js';
import { guidedPlan } from './plans/storage.js';

const main = document.querySelector('main');
const formats = { article: 'Article', video: 'Video', exercise: 'Exercise' };
const text = value => typeof value === 'string' && value.trim();
const valid = id => text(id) && /^[a-z0-9-]+$/.test(id);

function sequences({ guides, cards, release, topics }) {
  if (guides.length < 2 || new Set(guides.map(g => g.id)).size !== guides.length)
    throw Error('Missing or duplicate guide');
  const coverage = new Set();
  const result = guides.map(guide => {
    if (!valid(guide.id) || !text(guide.title) || !text(guide.objective) ||
        new Set(guide.steps.map(step => step.id)).size !== guide.steps.length)
      throw Error('Invalid plan');
    const steps = guide.steps.map(({ id, resource }) => {
      const matches = cards.filter(card => card.id === resource);
      const [card] = matches;
      if (!valid(id) || !valid(resource) || matches.length !== 1 ||
          !Object.hasOwn(formats, card.format) || !text(card.title) ||
          card.path !== `/content/${release}/${resource}.json` ||
          !Number.isSafeInteger(card.minutes) || card.minutes < 1 ||
          !card.topics.length || !card.topics.every(topic => text(topics[topic])))
        throw Error('Invalid reference');
      for (const topic of card.topics)
        coverage.add(topic + (card.format === 'exercise' ? ':exercise' : ':lesson'));
      return { id, card };
    });
    if (new Set(steps.map(step => step.card.format)).size !== 3) throw Error('Missing format');
    const minutes = steps.reduce((sum, step) => sum + step.card.minutes, 0);
    return { ...guide, steps, summary: `${steps.length} steps · ${minutes} min`, release };
  });
  for (const topic of ['emotions', 'patterns', 'regulate', 'empathy', 'reflect']) {
    if (!coverage.has(topic + ':lesson') || !coverage.has(topic + ':exercise')) throw Error('Missing skill');
  }
  return result;
}

function node(tag, label, style = '') {
  const el = document.createElement(tag);
  el.textContent = label;
  el.className = style;
  return el;
}

function url(guide, step) {
  return '/guides/' + guide.id + (step ? '/' + step.id : '') + '?release=' + guide.release;
}

function link(label, href, style = 'outline') {
  const a = node('a', label, style);
  a.href = href;
  return a;
}

function heading(title) {
  document.title = title + ' · Sento';
  const h = node('h1', title);
  h.tabIndex = -1;
  return h;
}

function action(label, save, style = 'primary') {
  const box = node('div', '', 'stack');
  const error = node('div', '', 'warn');
  error.setAttribute('role', 'alert');
  error.hidden = true;
  const button = node('button', label, style);
  button.onclick = async () => {
    button.disabled = true;
    try {
      await save();
    } catch {
      error.textContent = 'Not saved. Allow storage or free up space in this browser, then try again. ' + label;
      error.hidden = false;
      button.textContent = 'Try again';
      button.disabled = false;
      button.focus();
    }
  };
  box.append(error, button);
  return box;
}

function count(guide, saved) {
  const label = node('strong', (saved?.length ?? 0) + ' of ' + guide.steps.length + ' complete');
  label.dataset.count = '';
  return label;
}

function session(guide, step, saved) {
  const position = guide.steps.indexOf(step) + 1;
  let practice;
  return {
    card: step.card,
    practice(link, id) {
      practice = { link, id, standalone: link.href };
    },
    show() {
      const bar = node('div', '', 'row');
      bar.append(link('Outline', url(guide)),
        node('strong', guide.title + ' · Step ' + position + ' of ' + guide.steps.length));
      const controls = node('div', '', 'stack');
      function render(checked) {
        controls.replaceChildren(count(guide, checked));
        const done = checked.includes(step.id);
        const next = guide.steps.find(item => !checked.includes(item.id));
        if (practice) {
          practice.link.href = done && next?.card.id === practice.id
            ? url(guide, next) : practice.standalone;
        }
        if (done) {
          controls.append(next ? link('Next · ' + next.card.title, url(guide, next), 'primary')
            : link('View completed plan', url(guide), 'primary'));
        } else if (next !== step) {
          controls.append(link('Continue · ' + next.card.title, url(guide, next), 'primary'));
          return;
        }
        controls.append(action(done ? 'Uncheck step' : 'Mark step complete', async () => {
          const updated = await guidedPlan(guide, { step: step.id, done: !done });
          render(updated);
          controls.querySelector('a, button').focus();
        }, done ? 'outline' : 'primary'));
      }
      render(saved);
      main.prepend(bar);
      main.append(controls);
    }
  };
}

export async function openGuide(catalog, id, occurrence) {
  const guides = sequences(catalog);
  if (!id) {
    main.replaceChildren(node('span', 'Guided learning', 'tag'), heading('Learn at your pace'));
    for (const guide of guides) {
      const card = node('section', '', 'panel stack');
      card.append(node('span', guide.summary, 'tag'), node('h2', guide.title),
        node('p', guide.objective), link('View outline · ' + guide.title, url(guide)));
      try {
        const saved = await guidedPlan(guide);
        if (saved) {
          const next = guide.steps.find(step => !saved.includes(step.id));
          card.append(count(guide, saved), next
            ? link('Resume · ' + guide.title, url(guide, next), 'primary')
            : node('strong', 'Plan complete'));
        }
      } catch {
        card.append(node('p', 'Progress unavailable. Check browser storage and reopen the outline.', 'warn'));
      }
      main.append(card);
    }
    return;
  }
  const guide = guides.find(g => g.id === id);
  if (!guide) throw Error('Unknown guide');
  const saved = await guidedPlan(guide);
  const { steps } = guide;
  const current = steps.find(step => !saved?.includes(step.id));
  if (occurrence) {
    const step = steps.find(item => item.id === occurrence);
    if (!saved || !step || (step !== current && !saved.includes(step.id))) throw Error('Unavailable step');
    return session(guide, step, saved);
  }
  const list = node('ol', '', 'panel');
  for (const { id, card } of steps) {
    const mark = saved?.includes(id) ? '✓ ' : '';
    const row = node('li', `${mark}${card.title} · ${formats[card.format]} · ${card.minutes} min`, 'line');
    if (mark) row.append(' ', link('Review · ' + card.title, url(guide, { id })));
    list.append(row);
  }
  const progress = node('progress', '');
  progress.max = steps.length;
  progress.value = saved?.length ?? 0;
  progress.setAttribute('aria-label', 'Completed steps');
  main.replaceChildren(node('span', 'Guided plan · ' + guide.summary, 'tag'), heading(guide.title),
    node('p', guide.objective), count(guide, saved), progress);
  if (!saved) {
    main.append(disclosure(), action('Start · ' + steps[0].card.title, async () => {
      const started = await guidedPlan(guide, 'start');
      location.assign(url(guide, steps.find(step => !started.includes(step.id))));
    }));
  } else if (current) {
    main.append(link('Continue · ' + current.card.title, url(guide, current), 'primary'));
  } else {
    main.append(node('strong', 'Plan complete', 'notice'),
      link('Create a personal plan', '/plans', 'primary'));
  }
  main.append(node('h2', 'Your steps'), list);
}
