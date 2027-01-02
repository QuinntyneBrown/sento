export const formats = { article: 'Article', video: 'Video', exercise: 'Exercise' };
const text = value => typeof value === 'string' && value.trim();
const valid = id => text(id) && /^[a-z0-9-]+$/.test(id);

export function sequences({ guides, cards, release, topics }, { allowEmpty = false } = {}) {
  if (allowEmpty && Array.isArray(guides) && guides.length === 0) return [];
  if (guides.length < 2 || new Set(guides.map(g => g.id)).size !== guides.length)
    throw Error('Missing or duplicate guide');
  const coverage = new Set();
  const result = guides.map(guide => {
    if (!valid(guide.id) || !text(guide.title) || !text(guide.objective) ||
        new Set(guide.steps.map(step => step.id)).size !== guide.steps.length)
      throw Error('Invalid plan');
    const steps = guide.steps.map(({ id, resource }) => {
      const matches = cards.filter(card => card.id === resource);
      const [card] = matches;
      if (!valid(id) || !valid(resource) || matches.length !== 1 ||
          !Object.hasOwn(formats, card.format) || !text(card.title) ||
          card.path !== `/content/${release}/${resource}.json` ||
          !Number.isSafeInteger(card.minutes) || card.minutes < 1 ||
          !card.topics.length || !card.topics.every(topic => text(topics[topic])))
        throw Error('Invalid reference');
      for (const topic of card.topics)
        coverage.add(topic + (card.format === 'exercise' ? ':exercise' : ':lesson'));
      return { id, card };
    });
    if (new Set(steps.map(step => step.card.format)).size !== 3) throw Error('Missing format');
    const minutes = steps.reduce((sum, step) => sum + step.card.minutes, 0);
    return { ...guide, steps, minutes, summary: `${steps.length} steps · ${minutes} min`, release };
  });
  for (const topic of new Set(['emotions', 'patterns', 'regulate', 'empathy', 'reflect', ...Object.keys(topics)])) {
    if (!coverage.has(topic + ':lesson') || !coverage.has(topic + ':exercise')) throw Error('Missing skill');
  }
  return result;
}
