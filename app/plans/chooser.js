import { personalPlans, appendExercise } from './storage.js';
import { address, validPlan } from './editor.js';
import { markSection } from '../header.js';
import { openDialog, settle } from '../view.js';

function button(label, action) {
  const control = document.createElement('button');
  control.className = 'outline';
  control.textContent = label;
  control.onclick = action;
  return control;
}

export function planButton(activity, catalog) {
  const main = document.querySelector('main');
  const exercises = new Set(catalog.cards.filter(card => card.format === 'exercise').map(card => card.id));
  const opener = button('Add to plan', open);
  return opener;

  function open() {
    let pending;
    const dialog = document.createElement('dialog');
    dialog.className = 'panel';
    dialog.setAttribute('aria-labelledby', 'question');
    dialog.setAttribute('aria-describedby', 'detail');
    const stack = document.createElement('div');
    stack.className = 'stack';
    const title = document.createElement('h2');
    title.id = 'question';
    title.textContent = 'Add to plan';
    const detail = document.createElement('p');
    detail.id = 'detail';
    detail.textContent = activity.title + ' · ' + activity.minutes + ' min';
    const destinations = document.createElement('div');
    destinations.className = 'stack';
    destinations.id = 'destinations';
    stack.append(title, detail, destinations);
    dialog.append(stack);
    const create = button('Create new plan', () => {
      const params = new URLSearchParams({ release: catalog.release, exercise: activity.id, from: 'lesson' });
      location.assign('/plans?' + params);
    });
    const cancel = button('Cancel', () => {
      pending?.abort();
      dialog.close();
    });
    dialog.oncancel = () => pending?.abort();
    cancel.className = '';
    cancel.autofocus = true;
    const busy = button('Adding…');
    busy.className = '';
    busy.disabled = busy.hidden = true;
    busy.setAttribute('aria-busy', 'true');
    destinations.after(create, cancel, busy);
    function adding(active) {
      // Keep a failure readable until its retry succeeds.
      destinations.hidden = active && !destinations.querySelector('[role=alert]');
      create.hidden = active;
      busy.hidden = !active;
      cancel.className = active ? 'outline' : '';
      settle(dialog);
    }
    const changes = new BroadcastChannel('sento-plan-removal');
    changes.onmessage = () => cancel.click();
    const hide = () => cancel.click();
    window.addEventListener('pagehide', hide);
    dialog.onclose = () => {
      changes.close();
      markSection();
      window.removeEventListener('pagehide', hide);
      dialog.remove();
    };
    main.append(dialog);
    openDialog(dialog);
    // The dialog works on saved plans, so their section leads until it closes.
    markSection('/plans');
    load();

    function failure(message, action) {
      if (!dialog.open) return;
      const alert = document.createElement('div');
      alert.role = 'alert';
      alert.className = 'warn row';
      alert.textContent = message;
      const retry = button('Try again', () => {
        retry.disabled = true;
        action();
      });
      destinations.replaceChildren(alert, retry);
      settle(dialog);
      retry.focus();
    }

    async function load() {
      destinations.textContent = 'Loading plans…';
      try {
        const records = await personalPlans();
        const plans = records.filter(plan => validPlan(plan, exercises));
        const counts = new Map();
        destinations.replaceChildren(...plans.map(plan => {
          const ordinal = (counts.get(plan.goal) ?? 0) + 1;
          counts.set(plan.goal, ordinal);
          const label = plan.goal + (ordinal > 1 ? ' (' + ordinal + ')' : '');
          const duplicate = plan.items.some(item => item.id === activity.id);
          const option = button(label + (duplicate ? ' · Already added' : ''), () => add(plan));
          option.disabled = duplicate;
          return option;
        }));
        settle(dialog);
      } catch {
        failure('Couldn’t load plans. Allow storage and try again.', load);
      }
    }

    async function add(plan) {
      pending = new AbortController();
      adding(true);
      cancel.focus();
      try {
        const result = await appendExercise(plan, activity.id, pending.signal);
        if (result === 'conflict') {
          adding(false);
          failure('Plan changed. Choose again from the latest plans.', load);
          return;
        }
        dialog.close();
        location.assign(address(plan.id, '?added=1'));
      } catch {
        if (!dialog.open) return;
        adding(false);
        failure('Storage is unavailable. Nothing changed. Allow browser storage or free up space, then try again.', () => add(plan));
      } finally {
        pending = null;
      }
    }
  }
}
