import { icon, node } from '../view.js';

export function disclosure() {
  const notice = node('div', '', 'notice');
  const title = node('strong');
  title.append(icon('lock', 18), ' Saved in this browser only');
  notice.append(title, node('p', 'Anyone sharing this profile can see your plans. Clearing site data removes them. Leave out sensitive details.'));
  return notice;
}
