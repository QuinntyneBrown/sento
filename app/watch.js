import { icon, interruption, link, node, row } from './view.js';

const text = value => typeof value === 'string' && value.trim().length > 0;
const clock = at => {
  const parts = [Math.floor(at / 3600), Math.floor(at / 60) % 60, at % 60];
  if (!parts[0]) parts.shift();
  return parts.map((part, index) => index ? String(part).padStart(2, '0') : part).join(':');
};

// Links leave Sento only over HTTPS and never carry the page's address or this window.
function external(label, href, style) {
  const a = link(label, href, style, false);
  a.rel = 'noreferrer noopener';
  a.target = '_blank';
  return a;
}

export function validSources(sources) {
  return Array.isArray(sources) && sources.length > 0 && sources.every(source =>
    text(source?.title) && text(source.by) && /^https:\/\/[^\s]+$/.test(source.url));
}

// Name who taught this and where to check it.
export function sourceList(sources) {
  if (!validSources(sources)) throw new Error('Missing source');
  const panel = node('section', '', 'panel stack sources');
  panel.setAttribute('aria-labelledby', 'sources');
  const title = node('h2', 'Sources');
  title.id = 'sources';
  const list = node('ul');
  for (const source of sources) {
    const item = node('li');
    item.append(external(source.title, source.url, 'source'),
      node('span', [source.by, source.role].filter(text).join(' · ')));
    list.append(item);
  }
  panel.append(title, list,
    node('p', 'Lessons are summaries in Sento’s own words. They don’t replace care from a professional.'));
  return panel;
}

export function ideaList(ideas) {
  const list = node('section', '', 'stack');
  list.append(...ideas.flatMap(({ heading, text: copy }) => [node('h2', heading), node('p', copy)]));
  return list;
}

export function validVideo(body) {
  return /^[\w-]{11}$/.test(body.youtube) && [body.speaker, body.credentials, body.channel, body.objective, body.practice].every(text) &&
    Array.isArray(body.ideas) && body.ideas.length > 0 && body.ideas.every(idea => text(idea.heading) && text(idea.text) &&
      (idea.at === undefined || Number.isSafeInteger(idea.at) && idea.at >= 0 && idea.at < body.seconds));
}

// Show a picture first. YouTube's player and its cookies load only after the reader asks to watch.
export function watch(title, body) {
  const stage = node('div', '', 'watch-stage');
  const messages = node('div', '', 'stack watch-problem');
  const page = 'https://www.youtube.com/watch?v=' + body.youtube;

  function play(at = 0) {
    if (!navigator.onLine) {
      const again = node('button', 'Try again', 'primary');
      again.type = 'button';
      again.onclick = () => play(at);
      messages.replaceChildren(interruption('You’re offline. Reconnect to watch. The key ideas are below.'), again);
      again.focus();
      return;
    }
    messages.replaceChildren();
    const frame = node('iframe');
    frame.title = title + ' · YouTube player';
    frame.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
    frame.allowFullscreen = true;
    // YouTube refuses to play without the address of the embedding site.
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.src = `https://www.youtube-nocookie.com/embed/${body.youtube}?` +
      new URLSearchParams({ autoplay: 1, rel: 0, playsinline: 1, cc_load_policy: 1, start: at });
    // Styles can't tell how focus reached another site's page, so note how the video was started.
    stage.dataset.start = document.activeElement?.matches(':focus-visible') ? 'keyboard' : 'pointer';
    stage.replaceChildren(frame);
    stage.scrollIntoView({ block: 'nearest' });
    frame.focus();
  }

  const start = node('button', '', 'watch-start');
  start.type = 'button';
  start.setAttribute('aria-label', 'Play video · ' + title);
  start.append(thumbnail(body.youtube, 'hqdefault'), icon('play', 40), node('span', clock(body.seconds), 'watch-length'));
  start.onclick = () => play();
  stage.append(start);
  // That only matters until focus leaves the player. A click on the bare page moves it without a focusin.
  const left = () => { if (!stage.contains(document.activeElement)) delete stage.dataset.start; };
  document.addEventListener('focusin', left);
  addEventListener('focus', () => setTimeout(left));

  const moments = node('ol', '', 'stack moments');
  moments.setAttribute('role', 'list');
  for (const { heading, text: copy, at } of body.ideas) {
    const item = node('li', '', 'line stack');
    if (at === undefined) item.append(node('h3', heading));
    else {
      const jump = node('button', '', 'outline');
      jump.type = 'button';
      jump.append(node('span', 'Watch ', 'visually-hidden'), node('span', clock(at), 'moment'), heading);
      jump.onclick = () => play(at);
      item.append(jump);
    }
    item.append(node('p', copy));
    moments.append(item);
  }

  const who = node('div', '', 'stack speaker');
  who.append(node('strong', body.speaker), node('span', body.credentials),
    node('span', 'On YouTube · ' + body.channel + (body.published ? ' · ' + body.published.slice(0, 4) : '')));
  const quote = text(body.quote) ? [node('blockquote', '“' + body.quote + '”')] : [];
  return [stage, messages, row(who, external('Watch on YouTube', page, 'outline')),
    node('p', body.objective), ...quote, node('h2', 'Key ideas'), moments,
    node('h2', 'Try this'), node('p', body.practice)];
}

// A missing picture leaves the plain stage behind it.
export function thumbnail(id, size = 'mqdefault') {
  const image = node('img');
  image.alt = '';
  image.loading = 'lazy';
  image.decoding = 'async';
  image.referrerPolicy = 'no-referrer';
  image.onerror = () => image.remove();
  image.src = `https://i.ytimg.com/vi/${id}/${size}.jpg`;
  return image;
}
