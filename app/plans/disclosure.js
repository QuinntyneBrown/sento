export function disclosure() {
  const notice = document.createElement('div');
  notice.className = 'notice';
  const title = document.createElement('strong');
  title.textContent = 'Saved in this browser only';
  const details = document.createElement('p');
  details.textContent = 'Anyone sharing this profile can see your plans. Clearing site data removes them. Leave out sensitive details.';
  notice.append(title, details);
  return notice;
}
