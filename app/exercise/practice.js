const main = document.querySelector('main');
const text = value => typeof value === 'string' && value.trim().length > 0;

export function validExercise(item) {
  return item?.format === 'exercise' &&
    [item.title, item.skill, item.purpose, item.finish, item.prompt].every(text) &&
    Number.isSafeInteger(item.minutes) && item.minutes > 0 &&
    Array.isArray(item.actions) && item.actions.length > 0 && item.actions.every(text);
}

export function showPractice(item) {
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
