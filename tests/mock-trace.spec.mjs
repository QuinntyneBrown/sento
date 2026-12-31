// Acceptance Test — mock traceability
// Traces to L2-001 through L2-023
// Description — check static metadata independently of visual or runtime behavior.
import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

test('Screen metadata covers the final product requirements and journey transitions', () => {
  const read = path => readFileSync('docs/' + path, 'utf8');
  const { screens } = JSON.parse(read('mocks/manifest.json'));
  const ids = [...read('specs/L2.md').matchAll(/^## (L2-\d+):/gm)]
    .map(match => match[1]).filter(id => !['L2-024', 'L2-025'].includes(id));
  expect([...new Set(screens.flatMap(s => s.requirements))].sort()).toEqual(ids);
  const transitions = {
    home: [13, 22], library: [15], article: [5], video: [5],
    exercise: [10], plans: [10, 11, 15], plan: [13, 15],
    outline: [13], add: [13, 15], delete: [13, 15], clear: [13], discard: [13],
  };
  for (const [id, numbers] of Object.entries(transitions)) {
    const { requirements } = screens.find(screen => screen.id === id);
    for (const n of numbers) expect.soft(requirements, id).toContain('L2-' + String(n).padStart(3, '0'));
  }
  for (const { id, kind, states, requirements } of screens) {
    for (const state of states) {
      const path = 'mocks/' + kind + 's/' + id + '/' + state + '.html';
      expect(read(path), path).toContain('name="mock:requirements" content="' + requirements.join(' ') + '"');
    }
  }
});
