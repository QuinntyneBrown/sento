import { personalPlan, personalPlans, savePlan, discardRecord } from './storage.js';
import { disclosure } from './disclosure.js';

export function showWriteFailure(alert, message, retryAction, label = 'Try again') {
  alert.textContent = message + ' Allow browser storage or free up space, then try again.';
  const retry = document.createElement('button');
  retry.type = 'button';
  retry.className = 'outline';
  retry.textContent = label;
  retry.onclick = () => {
    retry.disabled = true;
    retryAction();
  };
  alert.append(retry);
  alert.hidden = false;
  retry.focus();
}

export function showEditor(cards, source) {
  const main = document.querySelector('main');
  const titles = new Map(cards.map(card => [card.id, card.title]));
  if (location.hash.startsWith('#plan-')) return showPrivatePlan(main, titles, location.hash);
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
      alert.replaceChildren();
      alert.hidden = true;
      const updated = !!editing;
      if (draft && source) {
        source = null;
        history.replaceState(null, '', '/plans');
      }
      let number = 0;
      saved.replaceChildren(...records.map(record => {
        if (!validPlan(record)) return damagedCard(record, saved, result);
        return planCard(record, titles, ++number, source ? null : edit, refresh, goal);
      }));
      if (!records.length) saved.textContent = 'No plans yet.';
      if (draft) {
        draftId = crypto.randomUUID();
        form.reset();
        result.textContent = updated ? 'Changes saved.' : 'Plan saved.';
        document.getElementById('plan-' + draft.id).focus();
      }
    } catch {
      if (!draft) saved.textContent = 'Couldn’t load plans.';
      const message = draft ? 'Plan not saved. Your draft is still here.' : 'Couldn’t read saved plans.';
      showWriteFailure(alert, message, () => refresh(draft));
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
    Object.keys(record).length === 3 &&
    typeof record.goal === 'string' && record.goal.trim().length > 0 && [...record.goal].length <= 200 &&
    Array.isArray(record.items) && record.items.length > 0 &&
    Object.keys(record.items).length === record.items.length &&
    record.items.every(item => typeof item?.id === 'string' && item.id.length > 0 &&
      Object.keys(item).length === 2 && typeof item.done === 'boolean' && (!titles || titles.has(item.id))) &&
    new Set(record.items.map(item => item.id)).size === record.items.length;
}

function damagedCard(record, saved, result) {
  const card = document.querySelector('#damaged').content.firstElementChild.cloneNode(true);
  const dialog = card.querySelector('dialog');
  dialog.setAttribute('aria-description', dialog.querySelector('p').textContent);
  const [open, cancel, confirm] = card.querySelectorAll('button');
  const error = dialog.querySelector('[role=alert]');
  let pending;
  open.onclick = () => {
    result.textContent = '';
    error.hidden = true;
    dialog.showModal();
  };
  cancel.onclick = () => {
    pending?.abort();
    dialog.close();
  };
  dialog.oncancel = () => pending?.abort();
  confirm.onclick = async () => {
    if (pending) return;
    pending = new AbortController();
    confirm.setAttribute('aria-busy', 'true');
    confirm.disabled = true;
    confirm.textContent = 'Discarding…';
    try {
      if (!await discardRecord(record, pending.signal)) {
        error.textContent = 'Plan changed. Cancel and reload to review your plans.';
        error.hidden = false;
        return;
      }
      dialog.close();
      card.remove();
      if (!saved.childElementCount) saved.textContent = 'No plans yet.';
      result.textContent = 'Unreadable record discarded. Your other plans are unchanged.';
      result.focus();
    } catch {
      if (!pending.signal.aborted) {
        error.textContent = 'Storage is unavailable. Nothing changed. Allow storage and try again.';
        error.hidden = false;
      }
    } finally {
      pending = null;
      confirm.disabled = false;
      confirm.removeAttribute('aria-busy');
      confirm.textContent = 'Discard';
      if (dialog.open && !error.hidden) confirm.focus();
    }
  };
  return card;
}

const planKey = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/;

async function showPrivatePlan(main, titles, fragment) {
  const id = fragment.slice('#plan-'.length);
  const heading = document.createElement('h1');
  heading.tabIndex = -1;
  heading.textContent = 'My plans';
  const back = document.createElement('a');
  back.href = '/plans';
  back.className = 'primary';
  back.textContent = 'Return to my plans';
  const message = document.createElement('p');
  message.className = 'warn';
  message.setAttribute('role', 'alert');
  message.textContent = 'Plan unavailable in this browser profile.';
  main.replaceChildren(heading);
  let plan;
  try {
    if (planKey.test(id)) plan = await personalPlan(id);
  } catch {
    // A denied read must not reveal whether the key exists.
  }
  if (location.hash !== fragment || !heading.isConnected) return;
  main.append(validPlan(plan, titles) ? planCard(plan, titles) : message, back);
  heading.focus();
}

function planCard(record, titles, number, edit, refresh, goal) {
  const panel = document.createElement('article');
  panel.className = 'panel stack';
  if (!validPlan(record, titles)) {
    panel.textContent = 'This plan is unavailable.';
    return panel;
  }
  const heading = document.createElement(number ? 'h3' : 'h2');
  heading.id = 'plan-' + record.id;
  heading.tabIndex = -1;
  if (number && planKey.test(record.id)) {
    const link = document.createElement('a');
    link.href = '/plans#plan-' + record.id;
    link.textContent = record.goal;
    heading.append(link);
  } else {
    heading.textContent = record.goal;
  }
  const badge = document.createElement('span');
  badge.className = 'tag';
  const summary = document.createElement('strong');
  summary.setAttribute('role', 'status');
  const progress = document.createElement('progress');
  progress.max = record.items.length;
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
    actions.hidden = expanded || progress.value !== progress.max;
    for (const box of boxes) {
      box.hidden = expanded;
      box.disabled = expanded;
    }
  };
  const list = document.createElement('ul');
  const alert = document.createElement('div');
  alert.setAttribute('role', 'alert');
  alert.className = 'warn row';
  alert.hidden = true;
  const actions = document.createElement('div');
  actions.className = 'row';
  for (const { id } of record.items) {
    const review = document.createElement('a');
    review.textContent = 'Review ' + titles.get(id);
    review.href = '/exercise/' + id;
    actions.append(review);
  }
  const another = document.createElement('button');
  another.className = 'primary';
  another.textContent = 'Create another plan';
  another.onclick = () => goal.focus();
  actions.append(another);

  const boxes = record.items.map(item => {
    const row = document.createElement('li');
    const label = document.createElement('label');
    label.className = 'row line';
    const box = document.createElement('input');
    box.type = 'checkbox';
    box.hidden = !!number;
    box.onchange = () => {
      const items = record.items.map(entry => entry.id === item.id ? { ...entry, done: box.checked } : entry);
      change({ ...record, items }, box);
    };
    label.append(box, titles.get(item.id));
    row.append(label);
    list.append(row);
    return box;
  });

  function render() {
    open.disabled = revise.disabled = false;
    const count = record.items.filter(item => item.done).length;
    const total = record.items.length;
    actions.hidden = count !== total || open.getAttribute('aria-expanded') !== 'true';
    badge.textContent = count === total ? 'Complete' : 'In progress';
    summary.textContent = count + ' of ' + total + ' complete · ' + Math.round(100 * count / total) + '%';
    progress.value = count;
    progress.setAttribute('aria-label', summary.textContent);
    boxes.forEach((box, index) => {
      box.checked = record.items[index].done;
      box.disabled = !number || box.hidden;
    });
  }

  async function change(desired, box) {
    open.disabled = revise.disabled = true;
    for (const input of boxes) input.disabled = true;
    try {
      if (!await savePlan(record, desired)) {
        return recover('Plan changed in another view.', 'Refresh', async () => {
          await refresh();
          const current = document.getElementById(heading.id);
          current?.parentElement.querySelector('[aria-expanded="false"]')?.click();
          current?.focus();
        });
      }
      alert.hidden = true;
      alert.replaceChildren();
      record = desired;
      render();
      box.focus();
    } catch {
      render();
      showWriteFailure(alert, 'Progress not saved. Saved progress is unchanged.', () => change(desired, box));
    }
  }

  function recover(message, action, retry) {
    render();
    alert.textContent = message + ' ';
    const button = document.createElement('button');
    button.textContent = action;
    button.onclick = retry;
    alert.append(button);
    alert.hidden = false;
    button.focus();
  }

  render();
  panel.append(heading, badge, summary, progress, list);
  if (number) panel.append(open, alert, actions);
  if (edit) panel.append(revise);
  return panel;
}
