import pair from '../candidate/catalog.json' with { type: 'json' };

function card(id, title, format, minutes, ...topicIds) {
  return { id, title, format, minutes, topics: topicIds, summary: title, path: '/content/v1/' + id + '.json' };
}

export const catalogue = {
  ...pair,
  cards: [
    // Keep the discovery fixture's synthetic titles distinct from the five-pair candidate.
    ...pair.cards.filter(card => ['body-cues', 'body-scan'].includes(card.id)),
    card('signals', 'Know your signals', 'guide', 24, 'emotions', 'patterns'),
    card('focus', 'Feelings in focus', 'video', 3, 'emotions'),
    card('compare', 'Compare two moments', 'guide', 3, 'patterns'),
    card('pause', 'A moment to pause', 'video', 3, 'regulate'),
    card('view', 'Another point of view', 'video', 4, 'empathy', 'reflect'),
  ],
};

// Isolate unfinished video and plan pages from the integrated reader.
export const destinations = new Map([
  ['/lesson/focus', 'Feelings in focus'],
  ['/guides/signals', 'Know your signals'],
  ['/guides/compare', 'Compare two moments'],
  ['/lesson/pause', 'A moment to pause'],
  ['/lesson/view', 'Another point of view'],
]);
