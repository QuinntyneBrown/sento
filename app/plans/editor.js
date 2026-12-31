import { savedGuides } from '../guides.js';
import { personalPlan, personalPlans, savePlan, discardRecord, clearWork } from './storage.js';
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

// Fragment navigation replaces the current view without unloading the module.
let activeView;
export function showEditor(cards, source, catalog) {
  activeView?.abort();
  activeView = new AbortController();
  const { signal } = activeView;
  const changes = new BroadcastChannel('sento-plan-removal');
  signal.addEventListener('abort', () => changes.close());
  window.addEventListener('pageshow', event => {
    if (event.persisted) recheck();
  }, { signal });
  changes.onmessage = event => {
    if (event.data !== 'clear') return recheck();
    main.replaceChildren();
    location.replace('/plans');
  };
  const main = document.querySelector('main');
  const titles = new Map(cards.map(card => [card.id, card.title]));
  const fragment = location.hash;
  function recheck() {
    if (fragment.startsWith('#plan-')) return showPrivatePlan(main, titles, fragment);
    return refresh();
  }
  if (fragment.startsWith('#plan-')) {
    window.addEventListener('pagehide', () => main.replaceChildren(), { signal });
    return recheck();
  }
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
    // Keep an unchanged error summary quiet while the learner types.
    const messages = report ? [error, missing && choices.textContent].filter(Boolean) : [];
    if (alert.childElementCount === messages.length && alert.textContent === messages.join('')) {
      return error ? goal : missing ? boxes[0] : null;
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

  let removal;
  window.addEventListener('pagehide', () => {
    saved.hidden = true;
    if (editing) form.hidden = true;
    removal?.cancel();
  }, { signal });

  function notifyRemoval() {
    if (!signal.aborted) changes.postMessage('refresh');
  }

  let guides = [];
  function render(records, expandedId) {
    if (removal?.id && !records.some(record => record.id === removal.id)) removal.cancel();
    let number = 0;
    saved.replaceChildren(...guides, ...records.map(record => {
      if (!validPlan(record)) return damagedCard(record, saved, result, notifyRemoval);
      return planCard(record, titles, ++number, source ? null : edit, refresh, goal, remove, record.id === expandedId);
    }));
    if (!saved.childElementCount) showEmpty(saved);
  }

  const clear = main.querySelector('#clear-work');
  clear.onclick = () => remove(null);

  function remove(plan) {
    if (pending) return;
    result.textContent = '';
    removal = confirmRemoval(plan, titles, records => {
      removal = undefined;
      if (records === undefined) return;
      if (records === null) return refresh();
      if (!plan) guides = [];
      render(records);
      if (plan) {
        notifyRemoval();
        result.textContent = 'Plan deleted. Your other work is unchanged.';
      } else {
        source = null;
        history.replaceState(null, '', '/plans');
        form.reset();
        alert.replaceChildren();
        alert.hidden = true;
        readAlert.hidden = true;
        changes.postMessage('clear');
        result.textContent = 'Sento data cleared from this browser.';
      }
      result.focus();
    });
  }

  // List reads must not replace a failed edit's retry or validation messages.
  const readAlert = alert.cloneNode(false);
  saved.before(readAlert);
  let refreshQueued = false;
  async function refresh(draft) {
    if (pending) {
      refreshQueued = true;
      return;
    }
    clear.disabled = pending = true;
    submit.textContent = draft ? 'Saving…' : 'Loading…';
    submit.setAttribute('aria-busy', 'true');
    for (const control of form.elements) control.disabled = true;
    result.textContent = '';
    try {
      const records = await personalPlans(draft, draft ? editing : undefined);
      if (!draft) {
        try {
          guides = await savedGuides(catalog);
        } catch {
          const warning = document.createElement('div');
          warning.className = 'warn';
          warning.setAttribute('role', 'alert');
          showWriteFailure(warning, 'Couldn’t read guided plans.', () => refresh());
          guides = [warning];
        }
      }
      if (!draft && editing && !records.some(record => record.id === editing.id)) form.reset();
      if (records === null) {
        alert.textContent = 'Plan changed in another tab. Reload to review it before editing again.';
        alert.hidden = false;
        queueMicrotask(() => goal.focus());
        return;
      }
      readAlert.replaceChildren();
      readAlert.hidden = true;
      if (draft) {
        alert.replaceChildren();
        alert.hidden = true;
      }
      const updated = !!editing;
      if (draft && source) {
        source = null;
        history.replaceState(null, '', '/plans');
      }
      render(records, draft && editing?.id);
      if (draft) {
        draftId = crypto.randomUUID();
        form.reset();
        result.textContent = updated ? 'Changes saved.' : 'Plan saved.';
        document.getElementById('plan-' + draft.id).focus();
      }
    } catch {
      if (!draft) saved.textContent = 'Couldn’t load plans.';
      const message = draft ? 'Plan not saved. Your draft is still here.' : 'Couldn’t read saved plans.';
      showWriteFailure(draft ? alert : readAlert, message, () => refresh(draft));
    } finally {
      saved.hidden = false;
      form.hidden = false;
      clear.disabled = pending = false;
      for (const control of form.elements) control.disabled = false;
      submit.removeAttribute('aria-busy');
      submit.textContent = editing ? 'Save changes' : 'Save plan';
      if (refreshQueued) {
        refreshQueued = false;
        refresh();
      }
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
  refresh().then(() => {
    if (signal.aborted || !readAlert.hidden) return;
    if (fragment === '#goal') goal.focus();
    if (fragment === '#saved') saved.focus();
  });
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

function showEmpty(saved) {
  saved.replaceChildren(document.querySelector('#empty-plans').content.cloneNode(true));
}

function damagedCard(record, saved, result, notifyRemoval) {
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
      notifyRemoval();
      if (!saved.childElementCount) showEmpty(saved);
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

function planCard(record, titles, number, edit, refresh, goal, requestRemoval, expanded = false) {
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
  function setExpanded(value) {
    open.setAttribute('aria-expanded', String(value));
    open.textContent = (value ? 'Close' : 'Open') + ' plan ' + number;
    revise.hidden = remove.hidden = !value;
    actions.hidden = !value || progress.value !== progress.max;
    for (const box of boxes) {
      box.hidden = box.disabled = !value;
    }
  }
  open.onclick = () => setExpanded(open.getAttribute('aria-expanded') !== 'true');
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
    row.className = 'row line';
    const title = titles.get(item.id);
    const box = document.createElement('input');
    box.type = 'checkbox';
    box.setAttribute('aria-label', 'Mark ' + title + ' complete');
    box.hidden = !!number;
    box.onchange = () => {
      const items = record.items.map(entry => entry.id === item.id ? { ...entry, done: box.checked } : entry);
      change({ ...record, items }, box);
    };
    const practice = document.createElement('a');
    practice.textContent = title;
    practice.setAttribute('aria-label', 'Practice ' + title);
    practice.href = '/exercise/' + item.id;
    row.append(box, practice);
    list.append(row);
    return box;
  });

  function render() {
    open.disabled = remove.disabled = revise.disabled = false;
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
    open.disabled = remove.disabled = revise.disabled = true;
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

  const remove = document.createElement('button');
  remove.hidden = true;
  remove.textContent = 'Delete plan';
  remove.onclick = () => requestRemoval(record);
  render();
  if (number) setExpanded(expanded);
  panel.append(heading, badge, summary, progress);
  if (number) panel.append(open);
  panel.append(list);
  if (number) panel.append(alert, actions);
  if (edit) panel.append(revise, remove);
  return panel;
}

function confirmRemoval(plan, titles, finish) {
  const dialog = document.querySelector('#removal').content.firstElementChild.cloneNode(true);
  if (plan) {
    dialog.querySelector('#question').textContent = 'Delete “' + plan.goal + '”?';
    dialog.querySelector('#selection').textContent = plan.items.map(item => titles.get(item.id)).join(', ');
  } else {
    dialog.querySelector('#question').textContent = 'Clear all Sento data?';
    dialog.querySelector('#selection').textContent = 'This permanently removes all personal plans and guided progress in this browser.';
    dialog.querySelector('#detail').textContent = 'Other site data stays untouched.';
    dialog.querySelector('.danger').textContent = 'Clear all';
  }
  const cancel = dialog.querySelector('.outline');
  const confirm = dialog.querySelector('.danger');
  const error = dialog.querySelector('[role=alert]');
  let pending, records;
  cancel.onclick = () => {
    pending?.abort();
    dialog.close();
  };
  dialog.oncancel = () => pending?.abort();
  dialog.onclose = () => {
    dialog.remove();
    finish(records);
  };
  confirm.onclick = async () => {
    pending = new AbortController();
    confirm.disabled = true;
    confirm.textContent = 'Deleting…';
    confirm.setAttribute('aria-busy', 'true');
    cancel.focus();
    try {
      records = plan ? await discardRecord(plan, pending.signal) : await clearWork(pending.signal);
    } catch {
      if (!dialog.open) return;
      error.textContent = 'Deletion failed. Nothing was removed. Allow browser storage or free up space, then try again.';
      error.hidden = false;
      confirm.disabled = false;
      confirm.removeAttribute('aria-busy');
      confirm.textContent = 'Retry deletion';
      confirm.focus();
      return;
    } finally {
      pending = null;
    }
    if (!records) {
      error.textContent = 'Plan changed. Cancel and choose again from the latest plans.';
      error.hidden = false;
      confirm.hidden = true;
      return;
    }
    dialog.close();
  };
  document.querySelector('main').append(dialog);
  dialog.showModal();
  return { id: plan?.id, cancel: cancel.onclick };
}
