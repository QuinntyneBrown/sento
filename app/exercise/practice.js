const main = document.querySelector('main');
const text = value => typeof value === 'string' && value.trim().length > 0;

export function validExercise(item) {
  return item?.format === 'exercise' &&
    [item.title, item.skill, item.purpose, item.finish, item.prompt].every(text) &&
    Number.isSafeInteger(item.minutes) && item.minutes > 0 &&
    Array.isArray(item.actions) && item.actions.length > 0 && item.actions.every(text);
}

export function showPractice(item, planButton, session) {
  const view = document.querySelector('#practice').content.cloneNode(true);
  view.querySelector('h1').textContent = item.title;
  view.querySelector('#skill').textContent = session?.position ?? item.skill;
  if (session) view.querySelector('.between a').replaceWith(session.back());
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
  const draft = view.querySelector('[data-draft]');
  if (planButton) draft.replaceWith(planButton);
  else draft.href = '/plans?' + new URLSearchParams({ release: item.release, exercise: item.id });
  finish.addEventListener('click', () => {
    const finished = document.querySelector('#finished').content.cloneNode(true);
    const status = finished.querySelector('[role=status]');
    main.querySelector('#plan-result')?.remove();
    draft.hidden = false;
    finish.replaceWith(finished);
    status.focus();
  });
  if (session) finish.replaceWith(...session.controls());
  main.replaceChildren(view);
}
