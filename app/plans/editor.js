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
  const title = main.querySelector('h1');
  let editing;
  function edit(record) {
    editing = record;
    saved.inert = true;
    title.textContent = 'Edit your plan';
    submit.textContent = 'Save changes';
    goal.value = record.goal;
    boxes.forEach((box, i) => {
      box.checked = record.items.some(item => item.id === cards[i].id);
    });
    result.textContent = '';
    validate(false);
    goal.focus();
  }

  form.onreset = () => {
    if (editing) {
      saved.inert = false;
      document.getElementById('plan-' + editing.id)?.focus();
      editing = undefined;
      title.textContent = 'Build your plan';
      submit.textContent = 'Save plan';
    }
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
      const records = await personalPlans(draft, editing);
      if (records === null) {
        alert.textContent = 'Plan changed in another tab. Reload to review it before editing again.';
        alert.hidden = false;
        queueMicrotask(() => goal.focus());
        return;
      }
      const updated = !!editing;
      if (draft && source) {
        source = null;
        history.replaceState(null, '', '/plans');
      }
      saved.replaceChildren(...records.map((record, index) => planCard(record, titles, index + 1, source ? null : edit)));
      if (!records.length) saved.textContent = 'No plans yet.';
      if (draft) {
        draftId = crypto.randomUUID();
        form.reset();
        result.textContent = updated ? 'Changes saved.' : 'Plan saved.';
        document.getElementById('plan-' + draft.id).focus();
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
      submit.textContent = editing ? 'Save changes' : 'Save plan';
    }
  }

  form.onsubmit = event => {
    event.preventDefault();
    if (pending) return;
    const invalid = validate(true);
    if (invalid) return invalid.focus();
    const completed = new Set(editing?.items.filter(item => item.done).map(item => item.id));
    const items = cards.flatMap(({ id }, index) =>
      boxes[index].checked ? [{ id, done: completed.has(id) }] : []);
    refresh({ id: editing?.id ?? draftId, goal: goal.value.trim(), items });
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

function planCard(record, titles, number, edit) {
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
  const revise = document.createElement('button');
  revise.type = 'button';
  revise.className = 'outline';
  revise.textContent = 'Edit plan';
  revise.hidden = true;
  revise.onclick = () => edit(record);
  const open = document.createElement('button');
  open.type = 'button';
  open.className = 'outline';
  open.textContent = 'Open plan ' + number;
  open.setAttribute('aria-expanded', 'false');
  open.onclick = () => {
    const expanded = open.getAttribute('aria-expanded') === 'true';
    open.setAttribute('aria-expanded', String(!expanded));
    open.textContent = (expanded ? 'Open' : 'Close') + ' plan ' + number;
    revise.hidden = expanded;
    for (const box of list.querySelectorAll('input')) box.hidden = expanded;
  };
  const list = document.createElement('ul');
  for (const item of record.items) {
    const row = document.createElement('li');
    const box = document.createElement('input');
    box.type = 'checkbox';
    box.checked = item.done;
    box.disabled = true;
    box.hidden = true;
    box.setAttribute('aria-label', titles.get(item.id));
    row.append(box, titles.get(item.id));
    list.append(row);
  }
  panel.append(heading, summary, progress, list, open);
  if (edit) panel.append(revise);
  return panel;
}
