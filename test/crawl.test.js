import { test } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createServer } from 'node:http';
import { crawlPage } from '../src/crawl.js';

test('counts duplicates and cycles while following only same-host HTML pages', async t => {
  const requests = [];
  const server = createServer((req, res) => {
    requests.push(req.url);
    const pages = {
      '/seed/start': '<a href="/a"></a><a href="/a/?q=2"></a><a href="/file"></a><a href="/missing"></a><a href="/redirect"></a>',
      '/a': '<a href="/seed/start#top"></a><a href="//other.invalid/offsite"></a>',
      '/file': '<a href="/unexpected"></a>'
    };
    if (req.url === '/redirect') {
      res.writeHead(302, { location: '/final' }).end();
      return;
    }
    res.writeHead(req.url === '/missing' ? 404 : 200, {
      'content-type': req.url === '/file' ? 'text/plain' : 'text/html'
    }).end(pages[req.url] ?? '');
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise(resolve => server.close(resolve)));

  const seed = 'http://127.0.0.1:' + server.address().port + '/seed/start';
  const result = await crawlPage(seed);
  assert.deepEqual(requests, ['/seed/start', '/a', '/file', '/missing', '/redirect', '/final']);
  assert.deepEqual([...result], [
    ['127.0.0.1/seed/start', 2], ['127.0.0.1/a', 2], ['127.0.0.1/file', 1],
    ['127.0.0.1/missing', 1], ['127.0.0.1/redirect', 1]
  ]);
});
