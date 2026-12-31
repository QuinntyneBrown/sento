import pair from '../candidate/catalog.json' with { type: 'json' };

function card(id, title, format, minutes, ...topicIds) {
  return { id, title, format, minutes, topics: topicIds, summary: title, path: '/content/v1/' + id + '.json' };
}

export const catalogue = {
  // Standalone plan cards replace embedded guides in this isolated index.
  release: pair.release, topics: pair.topics,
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

// Reverse the equal titles in the source so sorting must break the tie by ID.
export const searchCards = [
  { ...card('b', 'Pause together', 'video', 3, 'empathy'), summary: 'A shared pause' },
  { ...card('outside', 'Pause alone', 'guide', 3, 'reflect'), summary: 'Practice empathy' },
  { ...card('listen', 'Listen first', 'exercise', 3, 'empathy'), summary: 'Take a pause before answering' },
  { ...card('a', 'Pause together', 'article', 3, 'empathy'), summary: 'Listen closely' },
  card('ask', 'Ask a question', 'guide', 3, 'reflect', 'empathy'),
  card('other', 'Write a note', 'article', 3, 'reflect'),
];
