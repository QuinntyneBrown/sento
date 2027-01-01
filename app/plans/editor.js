import { savedGuides } from '../guides.js';
import { banner, icon, landscape, link, loading, node, openDialog, planLabel, problem, progressBar, row, setProgress, settle } from '../view.js';
import { personalPlans, savePlan, discardRecord, clearWork } from './storage.js';
import { disclosure } from './disclosure.js';

const planKey = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/;

// A short list shows every plan. A longer one opens two at a time.
const listLimit = 12;
const pageSize = 2;

// A phone leaves an unfinished plan's state to its progress line.
const phone = matchMedia('(max-width: 575px)');

// Only opaque keys may appear in an address.
export function address(id, query = '') {
  return '/plans' + query + (planKey.test(id) ? '#plan-' + id : '');
}

// Fragment navigation replaces the current view without unloading the module.
let activeView;
export function showEditor(cards, source, catalog) {
  activeView?.abort();
  activeView = new AbortController();
  const { signal } = activeView;
  const changes = new BroadcastChannel('sento-plan-removal');
  signal.addEventListener('abort', () => changes.close());
  phone.addEventListener('change', () => {
    const tag = document.querySelector('main [data-state]');
    if (tag) labelState(tag, tag.dataset.state);
  }, { signal });
  window.addEventListener('pageshow', event => {
    if (event.persisted) refresh();
  }, { signal });
  changes.onmessage = event => {
    if (event.data !== 'clear') return refresh();
    main.replaceChildren();
    location.replace('/plans');
  };

  const main = document.querySelector('main');
  const titles = new Map(cards.map(card => [card.id, card.title]));
  const linked = location.hash.startsWith('#plan-') ? location.hash.slice('#plan-'.length) : null;
  if (linked !== null && !planKey.test(linked)) return unavailable();

  const kicker = node('span', '', 'tag');
  const title = node('h1');
  title.tabIndex = -1;
  const result = node('p');
  result.id = 'result';
  result.tabIndex = -1;
  result.setAttribute('role', 'status');
  const readAlert = node('div', '', 'stack');
  readAlert.hidden = true;
  const saved = node('div');
  saved.id = 'saved';
  const form = document.querySelector('#editor').content.firstElementChild.cloneNode(true);
  main.replaceChildren(kicker, title, result, readAlert, form, saved);

  const goal = form.querySelector('#goal');
  const help = form.querySelector('#help');
  const choices = form.querySelector('#choices');
  const alert = form.querySelector('[role=alert]');
  const fieldset = form.querySelector('fieldset');
  const submit = form.querySelector('[type=submit]');
  const cancel = form.querySelector('[type=reset]');
  submit.parentElement.before(disclosure());
  const boxes = cards.map(card => {
    const label = node('label', '', 'row line');
    const box = document.createElement('input');
    box.type = 'checkbox';
    box.checked = card.id === source?.id;
    box.id = 'exercise-' + card.id;
    label.append(box, card.title + ' · ' + card.minutes + ' min');
    fieldset.append(label);
    return box;
  });

  let records;
  let guides = [];
  let editing;
  let removal;
  let reported = false;
  let failed = false;
  let draftId = crypto.randomUUID();
  let pending = false;
  let refreshQueued = false;
  // Opened from an address, a plan skips the list that explains who can see it.
  let shared = linked !== null;
  let page = Number.isSafeInteger(history.state?.page) ? history.state.page : 0;
  let view = linked !== null ? { name: 'plan', id: linked }
    : { name: source || location.hash === '#goal' ? 'editor' : 'list' };

  // Announce one outcome at a time, below the current heading.
  function announce(message) {
    result.className = message ? 'notice row' : '';
    result.replaceChildren(...message ? [icon('check'), node('strong', message)] : []);
    quietState(!!message);
  }

  // One message at a time. The plan's state stays available to assistive technology.
  function quietState(quiet) {
    const tag = saved.querySelector('[data-state]');
    if (tag) labelState(tag, tag.dataset.state, quiet);
  }

  function show(next) {
    view = next;
    const editor = view.name === 'editor';
    // A plan page brings its own heading.
    kicker.hidden = title.hidden = view.name === 'plan' && !!records;
    kicker.textContent = editor ? 'Personal practice' : view.name === 'plan' ? planLabel(history.state?.plan) : 'Private to this browser';
    title.textContent = !editor ? view.name === 'plan' ? 'Personal plan' : 'My plans'
      : editing ? 'Edit your plan' : 'Build your plan';
    form.hidden = !editor;
    saved.hidden = editor;
    main.classList.toggle('narrow', view.name !== 'list');
    if (records) return render();
    saved.replaceChildren(loading(view.name === 'plan' ? 'Loading personal progress…' : 'Loading my plans…'));
  }

  function showList() {
    history.replaceState(null, '', '/plans');
    show({ name: 'list' });
  }

  function openPlan(id) {
    shared = false;
    announce('');
    if (planKey.test(id)) history.pushState(null, '', address(id));
    show({ name: 'plan', id });
    focusPlan(id);
  }

  function focusPlan(id) {
    document.getElementById('plan-' + id)?.focus();
  }

  // Never explain why a linked plan can't be shown.
  function unavailable() {
    activeView?.abort();
    main.classList.remove('narrow');
    const heading = node('h1', 'My plans');
    heading.tabIndex = -1;
    const warning = banner('warn', 'alert', 'Plan unavailable in this browser profile.');
    warning.setAttribute('role', 'alert');
    const back = link('Return to my plans', '/plans', 'primary');
    // A plan that was open here keeps its number in this history entry.
    back.toggleAttribute('data-closed', Number.isSafeInteger(history.state?.plan));
    main.replaceChildren(node('span', 'Private to this browser', 'tag'), heading, warning,
      back);
    heading.focus();
    window.addEventListener('pageshow', event => {
      if (event.persisted) location.reload();
    }, { once: true });
  }

  function submitLabel() {
    submit.textContent = failed ? 'Retry save' : editing ? 'Save changes' : 'Save plan';
  }

  function validate() {
    const count = [...goal.value.trim()].length;
    const error = !count ? 'Enter a goal.' : count > 200 ? 'Shorten your goal to 200 characters.' : '';
    const missing = !boxes.some(box => box.checked);
    help.textContent = count + ' / 200' + (reported && error ? ' · ' + error : '');
    goal.setAttribute('aria-invalid', String(reported && !!error));
    choices.textContent = reported && missing ? 'Select at least one exercise before saving.' : '';
    for (const box of boxes) {
      box.setAttribute('aria-invalid', String(reported && missing));
      if (choices.textContent) box.setAttribute('aria-describedby', 'choices');
      else box.removeAttribute('aria-describedby');
    }
    const invalid = error ? goal : missing ? boxes[0] : null;
    if (failed) return invalid;
    const problems = !reported ? [] : [error && [goal, error], missing && [boxes[0], 'Choose an exercise.']].filter(Boolean);
    // Keep an unchanged error summary quiet while the learner types.
    if (alert.className === 'warn invalid' && problems.length &&
        alert.textContent === problems.map(([, message]) => message).join('')) return invalid;
    alert.className = 'warn invalid';
    alert.replaceChildren(...problems.map(([field, message]) => {
      const target = link(message, '#' + field.id, '');
      // Changing the fragment would replace this draft.
      target.onclick = event => {
        event.preventDefault();
        field.focus();
      };
      return target;
    }));
    alert.hidden = !problems.length;
    return invalid;
  }

  function saveFailed(message) {
    alert.className = 'warn row';
    alert.replaceChildren(icon('alert'), node('strong', message));
    alert.hidden = false;
  }

  function clearDraft() {
    editing = undefined;
    reported = failed = false;
    goal.value = '';
    for (const box of boxes) box.checked = false;
    submitLabel();
    validate();
  }

  form.oninput = () => {
    announce('');
    validate();
  };

  function edit(record) {
    clearDraft();
    editing = record;
    goal.value = record.goal;
    boxes.forEach((box, i) => {
      box.checked = record.items.some(item => item.id === cards[i].id);
    });
    announce('');
    submitLabel();
    validate();
    show({ name: 'editor' });
    goal.focus();
  }

  function createAnother() {
    history.pushState(null, '', '/plans#goal');
    clearDraft();
    announce('');
    show({ name: 'editor' });
    goal.focus();
  }

  form.onreset = event => {
    event.preventDefault();
    if (editing) {
      const { id } = editing;
      clearDraft();
      show({ name: 'plan', id });
      return focusPlan(id);
    }
    clearDraft();
    if (!source) {
      showList();
      return title.focus();
    }
    const params = new URLSearchParams({ release: source.release });
    if (new URLSearchParams(location.search).get('from') !== 'lesson') params.set('from', 'practice');
    location.replace('/exercise/' + source.id + '?' + params);
  };

  window.addEventListener('pagehide', () => {
    saved.hidden = true;
    if (editing) form.hidden = true;
    removal?.cancel();
  }, { signal });

  function notifyRemoval() {
    if (!signal.aborted) changes.postMessage('refresh');
  }

  function render() {
    if (removal?.id && !records.some(record => record.id === removal.id)) removal.cancel();
    if (view.name === 'plan') return renderPlan();
    title.after(result);
    if (view.name === 'editor') return;
    const parts = [];
    let number = 0;
    const plans = [];
    const total = records.filter(record => validPlan(record)).length;
    const size = total > listLimit ? pageSize : listLimit;
    page = Math.max(0, Math.min(page, Math.ceil(total / size) - 1));
    const start = page * size;
    for (const record of records) {
      if (!validPlan(record)) {
        if (!page) parts.push(damagedCard(record));
      } else if (++number > start && number <= start + size) plans.push(planCard(record, number));
    }
    title.textContent = 'My plans' + (total > size ? ` · ${start + 1}–${start + plans.length} of ${total}` : '');
    if (guides.length && !page) parts.push(node('h2', 'Guided learning'), ...guides);
    if (plans.length) {
      const split = node('div', '', 'split');
      split.append(...plans);
      parts.push(node('h2', 'Personal practice'), split);
    }
    const empty = !parts.length;
    if (empty) {
      const hero = document.querySelector('#empty-plans').content.firstElementChild.cloneNode(true);
      hero.append(landscape('emotions'));
      parts.push(hero);
    }
    const actions = row(link('Create personal plan', '/plans#goal', empty ? 'primary' : 'outline', 19),
      link('Browse guided plans', '/guides'));
    if (!empty) {
      const clear = node('button', 'Clear all data');
      clear.type = 'button';
      clear.onclick = () => remove(null);
      actions.append(clear);
    }
    const turns = [];
    if (page) turns.push(turnPage('Previous plans', page - 1));
    if (start + size < total) turns.push(turnPage('Next plans', page + 1));
    saved.replaceChildren(...parts, actions, ...turns.length > 1 ? [row(...turns)] : turns);
  }

  function turnPage(label, target) {
    const button = node('button', label, 'outline');
    button.type = 'button';
    button.onclick = () => {
      page = target;
      // Back from a plan returns to this page.
      history.replaceState({ page }, '');
      announce('');
      render();
      title.focus();
    };
    return button;
  }

  function renderPlan() {
    const plans = records.filter(record => validPlan(record));
    const index = plans.findIndex(record => record.id === view.id);
    if (!validPlan(plans[index], titles)) return view.id === linked ? unavailable() : showList();
    // Number the loading view too when this address reloads.
    if (location.hash.startsWith('#plan-')) history.replaceState({ ...history.state, plan: index + 1 }, '');
    const open = planPage(plans[index], index + 1);
    saved.replaceChildren(open);
    open.querySelector('h1').after(result);
    announce(result.textContent);
    if (shared && !result.textContent) {
      result.className = 'notice';
      result.textContent = 'Shared profile · Anyone using this browser can see your plans. Avoid sensitive details.';
      quietState(true);
    }
    shared = false;
  }

  function remove(plan) {
    if (pending) return;
    announce('');
    quietState(true);
    removal = confirmRemoval(plan, titles, remaining => {
      removal = undefined;
      quietState(false);
      if (remaining === undefined) return;
      if (remaining === null) return refresh();
      records = remaining;
      if (!plan) guides = [];
      clearDraft();
      showList();
      if (plan) {
        notifyRemoval();
        announce('Plan deleted. Your other work is unchanged.');
      } else {
        source = null;
        readAlert.hidden = true;
        changes.postMessage('clear');
        announce('All Sento plans and progress cleared.');
      }
      result.focus();
    });
  }

  // List reads must not replace a failed edit's retry or validation messages.
  async function refresh(draft) {
    if (pending) {
      refreshQueued = true;
      return;
    }
    pending = true;
    announce('');
    submit.textContent = draft ? 'Saving…' : 'Loading…';
    submit.setAttribute('aria-busy', 'true');
    submit.disabled = goal.readOnly = true;
    cancel.hidden = true;
    for (const box of boxes) box.disabled = true;
    let conflict = false;
    try {
      const latest = await personalPlans(draft, draft ? editing : undefined);
      if (!draft) {
        try {
          guides = await savedGuides(catalog);
        } catch {
          guides = problem('Couldn’t read guided plans. Allow browser storage or free up space, then try again.',
            'Try again', () => refresh());
        }
      }
      if (signal.aborted) return;
      if (latest === null) {
        conflict = true;
        failed = false;
        saveFailed('Plan changed in another tab. Reload to review it before editing again.');
        return;
      }
      records = latest;
      readAlert.hidden = true;
      readAlert.replaceChildren();
      if (draft) {
        const message = editing ? 'Changes saved.' : 'Plan saved in this browser.';
        const { id } = draft;
        source = null;
        draftId = crypto.randomUUID();
        clearDraft();
        history.replaceState(null, '', address(id));
        show({ name: 'plan', id });
        announce(message);
        focusPlan(id);
      } else if (editing && !records.some(record => record.id === editing.id)) {
        clearDraft();
        showList();
      } else {
        show(view);
        if (view.name === 'plan' && document.activeElement === document.body) focusPlan(view.id);
      }
    } catch {
      if (signal.aborted) return;
      if (draft) {
        failed = true;
        saveFailed('Couldn’t save. Allow browser storage or free up space, then retry. Your draft is still here.');
      } else if (view.name === 'plan' && view.id === linked) {
        unavailable();
      } else {
        if (!records) saved.replaceChildren();
        readAlert.replaceChildren(...problem('Couldn’t read saved plans. Allow browser storage or free up space, then try again.',
          'Try again', () => refresh()));
        readAlert.hidden = false;
        readAlert.querySelector('button').focus();
      }
    } finally {
      pending = false;
      submit.disabled = goal.readOnly = cancel.hidden = false;
      for (const box of boxes) box.disabled = false;
      submit.removeAttribute('aria-busy');
      submitLabel();
      if (failed) submit.focus();
      if (conflict) goal.focus();
      if (refreshQueued) {
        refreshQueued = false;
        refresh();
      }
    }
  }

  form.onsubmit = event => {
    event.preventDefault();
    if (pending) return;
    reported = true;
    // Keep an earlier failure readable until its retry succeeds.
    const invalid = validate();
    if (invalid) {
      failed = false;
      validate();
      submitLabel();
      return invalid.focus();
    }
    reported = false;
    const completed = new Set(editing?.items.filter(item => item.done).map(item => item.id));
    const items = cards.flatMap(({ id }, index) =>
      boxes[index].checked ? [{ id, done: completed.has(id) }] : []);
    refresh({ id: editing?.id ?? draftId, goal: goal.value.trim(), items });
  };

  show(view);
  validate();
  const added = new URLSearchParams(location.search).has('added');
  if (added) history.replaceState(null, '', '/plans' + location.hash);
  refresh().then(() => {
    if (signal.aborted || !readAlert.hidden) return;
    if (added) announce('Exercise added once.');
    if (location.hash === '#goal') goal.focus();
  });

  function planCard(record, number) {
    const panel = node('article', '', 'panel stack');
    if (!validPlan(record, titles)) {
      panel.textContent = 'This plan is unavailable.';
      return panel;
    }
    const open = node('button', 'Open plan ' + number, 'outline');
    open.type = 'button';
    open.onclick = () => openPlan(record.id);
    const { box } = progressOf(record);
    panel.append(node('span', 'Plan ' + String(number).padStart(2, '0'), 'tag'), node('h3', record.goal), box, open);
    return panel;
  }

  function planPage(record, number) {
    const page = node('article', '', 'plan');
    const tag = node('span', '', 'tag');
    tag.dataset.name = planLabel(number);
    // A goal that fills the page leaves no room for the state. Its progress line shows the same.
    tag.toggleAttribute('data-brief', record.goal.length > 100);
    const heading = node('h1', record.goal);
    heading.id = 'plan-' + record.id;
    heading.tabIndex = -1;
    const recovery = node('div', '', 'stack');
    recovery.hidden = true;
    const progress = progressOf(record);
    progress.label.setAttribute('role', 'status');
    const complete = banner('notice', 'check', 'Plan complete. Review your practice or start another plan.');
    const another = node('button', 'Create another plan', 'primary');
    another.type = 'button';
    another.append(icon('arrow', 19));
    another.onclick = createAnother;
    const panel = node('section', '', 'panel stack');
    const subtitle = node('h2');
    const list = node('div');
    list.setAttribute('role', 'list');
    const boxes = record.items.map(item => {
      const name = titles.get(item.id);
      const line = node('div', '', 'line row between');
      line.setAttribute('role', 'listitem');
      const label = node('label', '', 'row');
      const box = document.createElement('input');
      box.type = 'checkbox';
      box.onchange = () => change({
        ...record, items: record.items.map(entry => entry.id === item.id ? { ...entry, done: box.checked } : entry),
      }, box);
      label.append(box, name);
      const review = link('Review', '/exercise/' + item.id, 'quiet', 18);
      review.setAttribute('aria-label', 'Review ' + name);
      line.append(label, review);
      list.append(line);
      return box;
    });
    panel.append(subtitle, list);
    const revise = node('button', 'Edit plan', 'outline');
    revise.type = 'button';
    revise.onclick = () => edit(record);
    const removal = node('button', 'Delete plan');
    removal.type = 'button';
    removal.onclick = () => remove(record);
    page.append(tag, heading, recovery, progress.box, complete, another, panel,
      row(revise, removal, link('My plans', '/plans', 'quiet')));

    function lock(disabled) {
      for (const control of [revise, removal, ...boxes]) control.disabled = disabled;
    }

    function update() {
      const done = record.items.every(item => item.done);
      labelState(tag, done ? 'Complete' : 'In progress');
      complete.hidden = another.hidden = !done;
      subtitle.textContent = done ? 'Review exercises' : 'Your exercises';
      progress.update(record);
      boxes.forEach((box, index) => { box.checked = record.items[index].done; });
      lock(false);
    }

    function recover(message, action, retry) {
      update();
      recovery.replaceChildren(...problem(message, action, retry));
      recovery.hidden = false;
      recovery.querySelector('button').focus();
      quietState(true);
    }

    async function change(desired, box) {
      const finished = record.items.every(item => item.done);
      lock(true);
      try {
        if (!await savePlan(record, desired)) {
          return recover('Plan changed in another view. Refresh to see the latest progress.', 'Refresh', async () => {
            await refresh();
            focusPlan(record.id);
          });
        }
        recovery.hidden = true;
        recovery.replaceChildren();
        record = desired;
        records = records.map(entry => entry.id === desired.id ? desired : entry);
        update();
        announce(finished ? 'Exercise unchecked. This plan is back in progress.' : '');
        box.focus();
      } catch {
        recover('Update failed. Saved progress is unchanged. Retry the pending check when storage is available.',
          'Retry update', () => change(desired, box));
      }
    }

    update();
    return page;
  }

  function damagedCard(record) {
    const card = document.querySelector('#damaged').content.firstElementChild.cloneNode(true);
    card.querySelector('button').onclick = () => {
      announce('');
      const dialog = confirmation({
        question: 'Discard unreadable plan?', action: 'Discard', busy: 'Discarding…',
        run: signal => discardRecord(record, signal),
        conflict: 'Plan changed. Cancel and reload to review your plans.',
        failure: 'Storage is unavailable. Nothing changed. Allow storage and try again.', plain: true,
        finish(remaining) {
          if (!remaining) return;
          records = remaining;
          render();
          notifyRemoval();
          announce('Unreadable record discarded. Your other plans are unchanged.');
          result.focus();
        },
      });
      removal = { cancel: dialog.cancel };
    };
    return card;
  }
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

// Draw the visible label as one run of text, so its letters space evenly.
function labelState(tag, state, quiet = tag.hasAttribute('data-quiet')) {
  tag.dataset.state = state;
  tag.toggleAttribute('data-quiet', quiet);
  const { name } = tag.dataset;
  const brief = quiet || tag.hasAttribute('data-brief') || phone.matches && state === 'In progress';
  tag.replaceChildren(...brief ? [name, node('span', ' · ' + state, 'visually-hidden')] : [name + ' · ' + state]);
}

function progressOf(record) {
  const box = node('div', '', 'stack');
  const label = node('strong');
  const bar = progressBar(0, record.items.length, '');
  function update({ items }) {
    const done = items.filter(item => item.done).length;
    label.textContent = done + ' of ' + items.length + ' complete · ' + Math.round(100 * done / items.length) + '%';
    setProgress(bar, done, label.textContent);
  }
  update(record);
  box.append(label, bar);
  return { box, label, update };
}

function confirmRemoval(plan, titles, finish) {
  const dialog = plan ? confirmation({
    question: 'Delete “' + plan.goal + '”?', selection: plan.items.map(item => titles.get(item.id)).join(', '),
    action: 'Delete plan', busy: 'Deleting…', retry: 'Retry deletion',
    run: signal => discardRecord(plan, signal),
    conflict: 'Plan changed. Cancel and choose again from the latest plans.',
    failure: 'Deletion failed. Nothing was removed. Allow browser storage or free up space, then try again.',
    finish,
  }) : confirmation({
    question: 'Clear all Sento data?',
    detail: 'All personal plans and guided progress in this browser will be permanently removed. Other sites are unaffected.',
    action: 'Clear all', busy: 'Clearing…',
    run: clearWork,
    failure: 'Unable to clear browser storage. Your records are intact.',
    finish,
  });
  return { id: plan?.id, cancel: dialog.cancel };
}

// Finish with the remaining records, null after a conflict or undefined after Cancel.
function confirmation({ question, selection, detail, action, busy, retry = action, run, conflict, failure, plain, finish }) {
  const dialog = document.querySelector('#removal').content.firstElementChild.cloneNode(true);
  dialog.querySelector('#question').textContent = question;
  if (selection) dialog.querySelector('#selection').textContent = selection;
  else {
    dialog.querySelector('#selection').remove();
    dialog.setAttribute('aria-describedby', 'detail');
  }
  if (detail) dialog.querySelector('#detail').textContent = detail;
  const cancel = dialog.querySelector('.outline');
  const confirm = dialog.querySelector('.danger');
  confirm.textContent = action;
  const error = dialog.querySelector('[role=alert]');
  const actions = cancel.parentElement;
  function fail(message) {
    error.replaceChildren(...plain ? [message] : [icon('alert'), node('strong', message)]);
    if (!plain && !selection) actions.prepend(error);
    error.hidden = false;
  }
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
    confirm.className = '';
    confirm.textContent = busy;
    confirm.setAttribute('aria-busy', 'true');
    // Stack the actions while the write is pending.
    actions.after(cancel, confirm);
    settle(dialog);
    cancel.focus();
    try {
      records = await run(pending.signal);
    } catch {
      if (!dialog.open) return;
      fail(failure);
      confirm.disabled = false;
      confirm.textContent = retry;
      return;
    } finally {
      pending = null;
      confirm.className = 'danger';
      confirm.removeAttribute('aria-busy');
      actions.append(cancel, confirm);
      settle(dialog);
      cancel.focus();
    }
    if (!records) {
      fail(conflict);
      confirm.hidden = true;
      return;
    }
    dialog.close();
  };
  document.querySelector('main').append(dialog);
  openDialog(dialog);
  return { cancel: cancel.onclick };
}
