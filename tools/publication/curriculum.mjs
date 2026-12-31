import { sequences } from '../../app/sequences.mjs';

const areas = ['emotions', 'patterns', 'empathy', 'regulate', 'reflect'];
const text = value => typeof value === 'string' && value.trim().length > 0;

// Each article links to one exercise. Distinct exercise IDs therefore also
// guarantee distinct articles, even when a pair has multiple topic tags.
function covers(pairs, used = new Set()) {
  if (used.size === areas.length) return true;
  const topic = areas[used.size];
  return pairs.some(({ article, exercise }) =>
    article.topics.includes(topic) && exercise.topics.includes(topic) &&
    !used.has(exercise.id) && covers(pairs, new Set([...used, exercise.id])));
}

export function completeCurriculum(snapshot, build) {
  try {
    const byPath = new Map([...build.values()].map(row => [row.path, row]));
    const index = byPath.get('catalog.json');
    if (index.kind !== 'catalog' || index.origin !== 'original') return false;
    const catalog = JSON.parse(snapshot.get(index.path));
    const { cards, release, topics } = catalog;
    if (!/^[a-z0-9-]+$/.test(release) || Object.keys(topics).length !== areas.length ||
        !areas.every(area => text(topics[area]))) return false;
    const guides = sequences(catalog);
    const orders = guides.map(g => JSON.stringify(g.steps.map(s => s.card.id)));
    if (new Set(orders).size < 2) return false;

    const resources = new Map(cards.map(card => [card.id, card]));
    if (resources.size !== cards.length) return false;
    const videos = new Set();
    const pairs = [];
    for (const card of cards) {
      const { id, format, path } = card;
      const asset = build.get(id);
      if (!text(id) || !/^[a-z0-9-]+$/.test(id) || asset.kind !== format ||
          path !== '/content/' + release + '/' + id + '.json' || path !== '/' + asset.path ||
          !text(card.title) || !text(card.summary) || !Number.isSafeInteger(card.minutes) || card.minutes < 1 ||
          !card.topics.length || !card.topics.every(area => areas.includes(area))) return false;
      const body = JSON.parse(snapshot.get(asset.path));
      if (body.id !== id || body.format !== format || body.release !== release) return false;
      if (format === 'exercise') {
        if (!body.actions.length || !body.actions.every(text) || !text(body.finish)) return false;
        continue;
      }
      const exercise = resources.get(body.exerciseId);
      if (exercise?.format !== 'exercise') return false;
      if (format === 'article') {
        if (![body.objective, body.exampleTitle, body.example, body.practice].every(text)) return false;
        if (asset.origin === 'original' && build.get(exercise.id).origin === 'original')
          pairs.push({ article: card, exercise });
      } else if (format === 'video') {
        const movie = byPath.get(asset.path.replace(/\.json$/, '.mp4'));
        if (!snapshot.get(movie.path).length) return false;
        if (asset.origin === 'original' && movie.origin === 'original') videos.add(movie.sha256);
      } else return false;
    }
    return videos.size >= 2 && covers(pairs);
  } catch {
    return false;
  }
}
