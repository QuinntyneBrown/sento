import { catalogue, destinations } from './catalogue.mjs';
import { candidate } from '../../tools/candidate.mjs';

export const bodyScan = {
  id: 'body-scan', format: 'exercise', title: 'Body scan', skill: 'Name emotions',
  minutes: 3, purpose: 'Connect a sensation to a feeling so you can respond with more care.',
  actions: ['Settle your feet.', 'Notice one sensation in your shoulders or hands.',
    'Try two feeling words and choose the closer one.'],
  finish: 'Finish when you can name one possible feeling.',
  prompt: 'What did you notice?',
};

export function practiceServer(discovery = false) {
  return candidate({ preview: false, videoFixture: true, discoveryFixture: discovery ? { catalogue, destinations } : undefined });
}

if (import.meta.main) {
  const server = practiceServer(true);
  server.listen(0, '127.0.0.1', () => {
    console.log('http://127.0.0.1:' + server.address().port + '/exercise/body-scan/');
  });
}
