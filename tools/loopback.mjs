import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { once } from 'node:events';

// Ephemeral, self-signed and confined to the local rehearsal.
export function localTLS() {
  const pem = execFileSync('openssl', ['req', '-x509', '-newkey', 'ec', '-pkeyopt',
    'ec_paramgen_curve:prime256v1', '-nodes', '-days', '1', '-subj', '/CN=localhost',
    '-addext', 'subjectAltName=IP:127.0.0.1', '-keyout', '-', '-out', '-'],
    { stdio: ['ignore', 'pipe', 'pipe'] });
  return { key: pem, cert: pem };
}

export async function listen(server, port = 0) {
  server.listen(port, '127.0.0.1');
  await once(server, 'listening');
  return '127.0.0.1:' + server.address().port;
}

export async function redirectTo(server, port, securePort) {
  const origin = 'https://' + await listen(server, securePort);
  const redirect = createServer((req, res) => {
    if (!['GET', 'HEAD'].includes(req.method) || !req.url.startsWith('/')) return res.writeHead(403).end();
    res.writeHead(308, { Location: origin + req.url }).end();
  });
  server.once('close', () => redirect.close());
  return 'http://' + await listen(redirect, port);
}
