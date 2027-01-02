// Check the personal library before it is served: every lesson names a source and every reference resolves.
import { readFileSync, readdirSync } from 'node:fs';
import { sequences } from '../app/sequences.mjs';

const root = new URL('../content/', import.meta.url);
const text = value => typeof value === 'string' && value.trim().length > 0;
const load = path => JSON.parse(readFileSync(new URL(path, root), 'utf8'));

export function readLibrary() {
  const catalog = load('catalog.json');
  const files = readdirSync(new URL(catalog.release + '/', root)).filter(name => name.endsWith('.json'));
  const bodies = Object.fromEntries(files.map(name => [name.slice(0, -5), load(catalog.release + '/' + name)]));
  return { catalog, bodies };
}

const checks = {
  article: (body, find) => [
    ![body.objective, body.exampleTitle, body.example, body.practice].every(text) && 'incomplete article',
    !(body.ideas?.length && body.ideas.every(idea => text(idea.heading) && text(idea.text))) && 'no ideas',
    body.videoId && find(body.videoId)?.format !== 'video' && 'unknown video',
  ],
  exercise: body => [!([body.title, body.skill, body.purpose, body.finish, body.prompt].every(text) &&
    body.actions?.length && body.actions.every(text)) && 'incomplete exercise'],
  video: body => [
    !/^[\w-]{11}$/.test(body.youtube) && 'bad YouTube ID',
    ![body.speaker, body.credentials, body.channel, body.objective, body.practice].every(text) && 'incomplete video',
    !(body.ideas?.length && body.ideas.every(({ heading, text: copy, at }) => text(heading) && text(copy) &&
      (at === undefined || Number.isSafeInteger(at) && at >= 0 && at < body.seconds))) && 'bad key idea',
    !body.sources?.some(source => source.url === 'https://www.youtube.com/watch?v=' + body.youtube) && body.sources?.length && 'video is not its own source',
  ],
};

export function auditLibrary({ catalog, bodies }) {
  const problems = [];
  const find = id => catalog.cards.find(card => card.id === id);
  for (const card of catalog.cards) {
    const body = bodies[card.id];
    const report = problem => problem && problems.push(card.id + ': ' + problem);
    if (!body) { report('no lesson file'); continue; }
    if (!body.sources?.length) report('no source');
    else if (!body.sources.every(({ title, by, url }) => text(title) && text(by) && /^https:\/\/\S+$/.test(url))) report('bad source');
    if (body.id !== card.id || body.format !== card.format || body.release !== catalog.release) report('wrong release, ID or format');
    if (card.path !== `/content/${catalog.release}/${card.id}.json`) report('wrong path');
    if (!card.topics.length || !card.topics.every(key => text(catalog.topics[key]))) report('unknown topic');
    if (card.format !== 'exercise' && find(body.exerciseId)?.format !== 'exercise') report('unknown exercise');
    checks[card.format](body, find).forEach(report);
  }
  const ids = new Set(catalog.cards.map(card => card.id));
  if (ids.size !== catalog.cards.length) problems.push('duplicate lesson ID');
  for (const id of Object.keys(bodies)) if (!ids.has(id)) problems.push(id + ': not in the catalogue');
  const clips = catalog.cards.map(card => card.youtube).filter(Boolean);
  if (new Set(clips).size !== clips.length) problems.push('duplicate YouTube video');
  for (const id of catalog.featured ?? []) if (find(id)?.format !== 'video') problems.push(id + ': not a video to feature');
  try { sequences(catalog); } catch (error) { problems.push('guided plans: ' + error.message); }
  return problems;
}

if (import.meta.main) {
  const library = readLibrary();
  const problems = auditLibrary(library);
  console.log(problems.join('\n') || `${library.catalog.cards.length} lessons and ${library.catalog.guides.length} guided plans, all sourced`);
  process.exitCode = problems.length ? 1 : 0;
}
