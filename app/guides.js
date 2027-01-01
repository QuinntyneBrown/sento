import { banner, icon, landscape, link, node, progressBar, row } from './view.js';
import { formats, sequences } from './sequences.mjs';
import { disclosure } from './plans/disclosure.js';
import { guidedPlan, hasSavedWork } from './plans/storage.js';

const main = document.querySelector('main');

function url(guide, step) {
  return '/guides/' + guide.id + (step ? '/' + step.id : '') + '?release=' + guide.release;
}

function heading(title) {
  document.title = title + ' · Sento';
  const h = node('h1', title);
  h.tabIndex = -1;
  return h;
}

const unsaved = 'Progress wasn’t saved. Allow storage in this browser and retry.';

// Keep the failure above its action so the retry explains itself.
function failure() {
  const error = node('div', '', 'warn row');
  error.setAttribute('role', 'alert');
  error.hidden = true;
  return error;
}

function action(label, save, error, style = 'primary', size = 19, failed = () => {}) {
  const button = node('button', label, style);
  if (style === 'primary') button.append(icon('arrow', size));
  button.onclick = async () => {
    button.disabled = true;
    try {
      await save();
    } catch {
      error.textContent = unsaved;
      error.hidden = false;
      failed();
      button.textContent = 'Retry step';
      button.disabled = false;
      button.focus();
    }
  };
  return button;
}

function progressText(guide, saved) {
  return (saved?.length ?? 0) + ' of ' + guide.steps.length + ' complete';
}

export function guideProgress(guide, saved) {
  const total = guide.steps.length, done = saved?.length ?? 0;
  const label = node('strong', progressText(guide, saved) + ' · ' + Math.round(100 * done / total) + '%');
  label.dataset.count = '';
  const box = node('div', '', 'stack');
  box.append(label, progressBar(done, total, 'Completed steps'));
  return box;
}

function session(guide, step, saved, leading) {
  const position = guide.steps.indexOf(step) + 1;
  const back = link('Back to outline', url(guide), 'quiet');
  let practice;
  return {
    card: step.card,
    opening: leading && position === 1,
    position: `Step ${position} of ${guide.steps.length}`,
    back(style = 'quiet') {
      back.className = style;
      return back;
    },
    practice(activity, id) {
      practice = { link: activity, id, standalone: activity.href };
    },
    // Return the live count, any failure and one row of step actions.
    controls(...extra) {
      const progress = node('strong', progressText(guide, saved), 'visually-hidden');
      progress.dataset.count = '';
      progress.setAttribute('aria-live', 'polite');
      const error = failure();
      const actions = row();
      function render(checked, changed) {
        progress.textContent = progressText(guide, checked);
        progress.classList.toggle('visually-hidden', !changed);
        error.hidden = true;
        const done = checked.includes(step.id);
        const next = guide.steps.find(item => !checked.includes(item.id));
        // Reviewing a finished step offers only its reversal until something changes.
        if (practice) {
          practice.link.href = done && next?.card.id === practice.id
            ? url(guide, next) : practice.standalone;
        }
        back.href = url(guide) + (changed && done ? '&saved=step' : '');
        const items = [];
        if (done && next && changed) items.push(link('Next · ' + next.card.title, url(guide, next), 'primary'));
        else if (done && changed) items.push(link('View completed plan', url(guide), 'primary'));
        else if (!done && next !== step) {
          actions.replaceChildren(link('Continue · ' + next.card.title, url(guide, next), 'primary'), ...extra);
          return;
        }
        items.push(action(done ? 'Uncheck this step' : 'Mark complete', async () => {
          const updated = await guidedPlan(guide, { step: step.id, done: !done });
          render(updated, true);
          actions.querySelector('a, button').focus();
        }, error, items.length ? 'outline' : 'primary', 19, () => {
          // Carry the unsaved step back to the outline, where it can be retried.
          if (!done) back.href = url(guide) + '&unsaved=' + step.id;
        }));
        actions.replaceChildren(...items, ...extra);
      }
      render(saved);
      return [progress, error, actions];
    }
  };
}

export async function openGuide(catalog, id, occurrence) {
  const guides = sequences(catalog, { allowEmpty: !id });
  main.classList.toggle('narrow', !!id);
  if (!id) {
    const title = heading('Learn at your pace');
    if (guides.length === 0) {
      main.replaceChildren(title,
        node('p', 'No guided plans are published yet. Start with a single lesson.'),
        link('Explore lessons', '/explore', 'primary', false));
      return;
    }
    const cards = node('div', '', 'split');
    main.replaceChildren(node('span', 'Guided learning', 'tag'), title,
      node('p', 'Short readings, videos and exercises. Come back to the next step whenever you’re ready.'), cards);
    for (const [index, guide] of guides.entries()) {
      const card = node('section', '', 'card guide-card');
      card.dataset.topic = index % 2 ? 'empathy' : 'patterns';
      const open = link('View outline ', url(guide), 'row');
      open.setAttribute('aria-label', 'View outline · ' + guide.title);
      open.append(icon('arrow'));
      card.append(landscape(index % 2 ? 'empathy' : 'patterns'), node('span', guide.summary, 'tag'),
        node('h2', guide.title), open);
      try {
        const saved = await guidedPlan(guide);
        if (saved) {
          const next = guide.steps.find(step => !saved.includes(step.id));
          card.append(guideProgress(guide, saved), next
            ? link('Resume · ' + guide.title, url(guide, next), 'primary')
            : node('strong', 'Plan complete'));
        }
      } catch {
        card.append(node('p', 'Progress unavailable. Check browser storage and reopen the outline.', 'warn'));
      }
      cards.append(card);
    }
    return;
  }
  const guide = guides.find(g => g.id === id);
  if (!guide) throw Error('Unknown guide');
  // Name the plan's length while this browser's progress loads.
  const tag = main.querySelector('.tag');
  if (tag && !occurrence) tag.textContent = 'Guided plan · ' + guide.summary;
  const saved = await guidedPlan(guide);
  const { steps } = guide;
  const current = steps.find(step => !saved?.includes(step.id));
  if (occurrence) {
    const step = steps.find(item => item.id === occurrence);
    if (!step) return { missing: true };
    if (!saved || (step !== current && !saved.includes(step.id))) throw Error('Unavailable step');
    return session(guide, step, saved, guide === guides[0]);
  }
  const list = node('ol', '', 'stack steps');
  list.setAttribute('role', 'list');
  for (const [index, { id, card }] of steps.entries()) {
    const done = saved?.includes(id);
    const item = node('li', '', 'line row between');
    const name = done ? link(card.title, url(guide, { id }), 'quiet') : node('span', '', 'quiet');
    if (done) {
      name.setAttribute('aria-label', 'Review · ' + card.title);
      name.prepend(icon('check'));
      item.append(node('span', '✓ ', 'visually-hidden'));
    } else name.textContent = `${index + 1} ${card.title}`;
    // The format stays available to assistive technology beside the visible time.
    const time = node('span');
    time.append(node('span', ` · ${formats[card.format]} · `, 'visually-hidden'), card.minutes + ' min');
    item.append(name, time);
    list.append(item);
  }
  const outline = node('section', '', 'panel stack');
  outline.append(node('h2', current ? 'Your steps' : 'Review steps'), list);
  const params = new URLSearchParams(location.search);
  // Explain browser storage before the first save in this profile.
  const introduced = !!saved || await hasSavedWork().catch(() => false);
  main.replaceChildren(node('span', 'Guided plan · ' + guide.summary, 'tag'), heading(guide.title));
  // A step that failed to save can be retried here while it is still the next one.
  const retrying = !!saved && !!current && params.get('unsaved') === current.id;
  if (retrying) {
    const error = failure();
    error.textContent = unsaved;
    error.hidden = false;
    const retry = action('Retry step', async () => {
      await guidedPlan(guide, { step: current.id, done: true });
      location.replace(url(guide) + '&saved=step');
    }, error);
    retry.replaceChildren('Retry step');
    main.append(error, retry);
  }
  main.append(node('p', guide.objective), guideProgress(guide, saved));
  // Acknowledge a step once, on the way back from it.
  const justSaved = params.get('saved') === 'step';
  if (justSaved) history.replaceState(history.state, '', url(guide));
  function acknowledge(label) {
    const notice = banner('notice', 'check', label);
    notice.setAttribute('role', 'status');
    main.append(notice);
  }
  if (!saved) {
    const error = failure();
    main.append(...introduced ? [] : [disclosure(false)], error, action('Start · ' + steps[0].card.title, async () => {
      const started = await guidedPlan(guide, 'start');
      location.assign(url(guide, steps.find(step => !started.includes(step.id))));
    }, error, 'primary', 24));
  } else if (current) {
    if (justSaved) acknowledge('Step complete. Your place is saved.');
    main.append(link((justSaved ? 'Next · ' : 'Resume · ') + current.card.title, url(guide, current),
      retrying ? 'outline' : 'primary', 24));
  } else {
    acknowledge('Plan complete. Revisit any step or build your own practice.');
    main.append(link('Start a personal plan', '/plans#goal', 'primary'));
  }
  main.append(outline);
}

// Show only guides started in this profile, including an unfinished first step.
export async function savedGuides(catalog) {
  const panels = [];
  for (const guide of sequences(catalog, { allowEmpty: true })) {
    const saved = await guidedPlan(guide);
    if (!saved) continue;
    const next = guide.steps.find(step => !saved.includes(step.id));
    const panel = node('section', '', 'panel stack');
    const label = next ? 'Resume learning' : 'Review plan';
    const open = link(label, url(guide, next), 'primary');
    open.setAttribute('aria-label', label + ' · ' + guide.title);
    panel.append(node('h3', guide.title), guideProgress(guide, saved), open);
    panels.push(panel);
  }
  return panels;
}
