import { icon, node } from '../view.js';

export function disclosure(lock = true) {
  const notice = node('div', '', 'notice');
  // Keep the space in the same text as the words. Apart, each is placed on its own part of a pixel.
  const title = node('strong', (lock ? ' ' : '') + 'Saved in this browser only');
  if (lock) title.prepend(icon('lock', 18));
  notice.append(title, node('p', 'Anyone sharing this profile can see your plans. Clearing site data removes them. Leave out sensitive details.'));
  return notice;
}
