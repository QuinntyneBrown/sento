import { personalPlans } from './storage.js';
import { disclosure } from './disclosure.js';

export function showEditor(cards, source) {
  const main = document.querySelector('main');
  main.replaceChildren(document.querySelector('#plans').content.cloneNode(true));
  const form = main.querySelector('form');
  const goal = form.querySelector('#goal');
  const help = form.querySelector('#help');
  const choices = form.querySelector('#choices');
  const alert = form.querySelector('[role=alert]');
  const fieldset = form.querySelector('fieldset');
  const submit = form.querySelector('[type=submit]');
  submit.parentElement.before(disclosure());
  const boxes = cards.map(card => {
    const label = document.createElement('label');
    label.className = 'row line';
    const box = document.createElement('input');
    box.type = 'checkbox';
    box.checked = card.id === source?.id;
    box.id = 'exercise-' + card.id;
    label.append(box, card.title + ' · ' + card.minutes + ' min');
    fieldset.append(label);
    return box;
  });

  function validate(report) {
    const count = [...goal.value.trim()].length;
    const error = !count ? 'Enter a goal.' : count > 200 ? 'Shorten your goal to 200 characters.' : '';
    const missing = !boxes.some(box => box.checked);
    help.textContent = count + ' / 200' + (report && error ? ' · ' + error : '');
    goal.setAttribute('aria-invalid', String(report && !!error));
    choices.hidden = !report || !missing;
    for (const box of boxes) {
      box.setAttribute('aria-invalid', String(report && missing));
      if (choices.hidden) box.removeAttribute('aria-describedby');
      else box.setAttribute('aria-describedby', 'choices');
    }
    alert.replaceChildren();
    if (report) {
      for (const [field, message] of [[goal, error], [boxes[0], missing && choices.textContent]]) {
        if (!message) continue;
        const link = document.createElement('a');
        link.href = '#' + field.id;
        link.textContent = message;
        alert.append(link);
      }
    }
    alert.hidden = !alert.childElementCount;
    return error ? goal : missing ? boxes[0] : null;
  }

  const saved = main.querySelector('#saved');
  const result = main.querySelector('#result');
  form.oninput = () => {
    result.textContent = '';
    validate(!alert.hidden);
  };
  form.onreset = () => {
    if (!source) return queueMicrotask(() => validate(false));
    const params = new URLSearchParams({ release: source.release });
    if (new URLSearchParams(location.search).get('from') !== 'lesson') params.set('from', 'practice');
    location.replace('/exercise/' + source.id + '?' + params);
  };
  const titles = new Map(cards.map(card => [card.id, card.title]));
  let draftId = crypto.randomUUID();
  let pending = false;

  async function refresh(draft) {
    if (pending) return;
    pending = true;
    submit.textContent = draft ? 'Saving…' : 'Loading…';
    submit.setAttribute('aria-busy', 'true');
    for (const control of form.elements) control.disabled = true;
    result.textContent = '';
    try {
      const records = await personalPlans(draft);
      saved.replaceChildren(...records.map(record => planCard(record, titles)));
      if (!records.length) saved.textContent = 'No plans yet.';
      if (draft) {
        draftId = crypto.randomUUID();
        if (source) {
          source = null;
          history.replaceState(null, '', '/plans');
        }
        form.reset();
        result.textContent = 'Plan saved.';
        saved.querySelector('#plan-' + draft.id).focus();
      }
    } catch {
      if (!draft) saved.textContent = 'Couldn’t load plans.';
      alert.textContent = draft ? 'Plan not saved. Your draft is still here.' : 'Couldn’t read saved plans.';
      const retry = document.createElement('button');
      retry.type = 'button';
      retry.className = 'outline';
      retry.textContent = 'Try again';
      retry.onclick = () => {
        alert.hidden = true;
        retry.remove();
        if (draft) form.requestSubmit();
        else refresh();
      };
      alert.append(retry);
      alert.hidden = false;
      retry.focus();
    } finally {
      pending = false;
      for (const control of form.elements) control.disabled = false;
      submit.removeAttribute('aria-busy');
      submit.textContent = 'Save plan';
    }
  }

  form.onsubmit = event => {
    event.preventDefault();
    if (pending) return;
    const invalid = validate(true);
    if (invalid) return invalid.focus();
    const items = cards.flatMap(({ id }, index) => boxes[index].checked ? [{ id, done: false }] : []);
    refresh({ id: draftId, goal: goal.value.trim(), items });
  };
  refresh();
}

export function validPlan(record, titles) {
  return typeof record?.id === 'string' && record.id.length > 0 &&
    typeof record.goal === 'string' && record.goal.trim().length > 0 && [...record.goal].length <= 200 &&
    Array.isArray(record.items) && record.items.length > 0 &&
    record.items.every(item => titles.has(item?.id) && typeof item.done === 'boolean') &&
    new Set(record.items.map(item => item.id)).size === record.items.length;
}

function planCard(record, titles) {
  const panel = document.createElement('article');
  panel.className = 'panel stack';
  if (!validPlan(record, titles)) {
    panel.textContent = 'This plan is unavailable.';
    return panel;
  }
  const heading = document.createElement('h3');
  heading.id = 'plan-' + record.id;
  heading.tabIndex = -1;
  heading.textContent = record.goal;
  const count = record.items.filter(item => item.done).length;
  const total = record.items.length;
  const summary = document.createElement('strong');
  summary.textContent = count + ' of ' + total + ' complete · ' + Math.round(100 * count / total) + '%';
  const progress = document.createElement('progress');
  progress.max = total;
  progress.value = count;
  progress.setAttribute('aria-label', summary.textContent);
  const list = document.createElement('ul');
  for (const item of record.items) {
    const row = document.createElement('li');
    row.textContent = titles.get(item.id);
    list.append(row);
  }
  panel.append(heading, summary, progress, list);
  return panel;
}
