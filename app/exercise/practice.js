const main = document.querySelector('main');
const text = value => typeof value === 'string' && value.trim().length > 0;

function valid(item) {
  return item?.id === 'body-scan' && item.format === 'exercise' &&
    [item.title, item.skill, item.purpose, item.finish, item.prompt].every(text) &&
    Number.isSafeInteger(item.minutes) && item.minutes > 0 &&
    Array.isArray(item.actions) && item.actions.length > 0 && item.actions.every(text);
}

function showPractice(item) {
  const view = document.querySelector('#practice').content.cloneNode(true);
  view.querySelector('h1').textContent = item.title;
  view.querySelector('#skill').textContent = item.skill;
  view.querySelector('#duration').textContent = 'Practice · ' + item.minutes + ' min';
  view.querySelector('#purpose').textContent = item.purpose;
  const list = view.querySelector('ol');
  for (const action of item.actions) {
    const step = document.createElement('li');
    step.className = 'line';
    step.textContent = action;
    list.append(step);
  }
  view.querySelector('strong').textContent = item.finish;
  view.querySelector('#prompt').textContent = item.prompt;
  const finish = view.querySelector('button');
  finish.addEventListener('click', () => {
    const status = document.createElement('p');
    status.className = 'notice';
    status.role = 'status';
    status.tabIndex = -1;
    status.textContent = 'Practice finished.';
    finish.replaceWith(status);
    status.focus();
  });
  main.replaceChildren(view);
}

async function load(retrying = false) {
  let item;
  try {
    const response = await fetch('/content/v1/body-scan.json', {
      mode: 'same-origin', redirect: 'error', signal: AbortSignal.timeout(10000),
    });
    if (response.ok) item = await response.json();
  } catch {
    // Network, timeout and decoding failures use the same safe retry.
  }
  if (valid(item)) {
    showPractice(item);
    if (retrying) main.querySelector('h1').focus();
    return;
  }
  main.replaceChildren(document.querySelector('#unavailable').content.cloneNode(true));
  const retry = main.querySelector('button');
  retry.addEventListener('click', () => {
    retry.disabled = true;
    retry.textContent = 'Loading exercise…';
    load(true);
  });
  retry.focus();
}

load();
