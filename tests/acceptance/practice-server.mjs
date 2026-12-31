import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';

export const bodyScan = {
  id: 'body-scan', format: 'exercise', title: 'Body scan', skill: 'Name emotions',
  minutes: 3, purpose: 'Connect a sensation to a feeling so you can respond with more care.',
  actions: ['Settle your feet.', 'Notice one sensation in your shoulders or hands.',
    'Try two feeling words and choose the closer one.'],
  finish: 'Finish when you can name one possible feeling.',
  prompt: 'What did you notice?',
};

const files = new Map([
  ['/exercise/body-scan/', ['app/exercise/index.html', 'text/html']],
  ['/exercise/practice.js', ['app/exercise/practice.js', 'text/javascript']],
  ['/tokens.css', ['docs/design-system/tokens/tokens.css', 'text/css']],
  ['/components.css', ['docs/design-system/assets/components.css', 'text/css']],
]);

export function practiceServer() {
  return createServer(({ url }, res) => {
    if (url === '/content/v1/body-scan.json') {
      return res.writeHead(200, {'Content-Type': 'application/json'}).end(JSON.stringify(bodyScan));
    }
    if (url === '/video/ended') {
      return res.writeHead(200, {'Content-Type': 'text/html'}).end(
        '<main><a href="/exercise/body-scan/">Try Body scan</a></main>');
    }
    if (!files.has(url)) return res.writeHead(404).end();
    const [path, type] = files.get(url);
    res.writeHead(200, {'Content-Type': type + '; charset=utf-8'}).end(readFileSync(path));
  });
}

if (import.meta.main) {
  const server = practiceServer();
  server.listen(0, '127.0.0.1', () => {
    console.log('http://127.0.0.1:' + server.address().port + '/exercise/body-scan/');
  });
}
