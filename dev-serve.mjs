import { join } from 'node:path';

const root = join(import.meta.dir, 'out');

Bun.serve({
  hostname: '127.0.0.1',
  port: 5501,
  async fetch(request) {
    const { pathname } = new URL(request.url);
    const clean = decodeURIComponent(pathname);
    const candidates = [clean, `${clean}.html`, join(clean, 'index.html')];
    for (const candidate of candidates) {
      const file = Bun.file(join(root, candidate));
      if (await file.exists()) {
        const isHtml = candidate.endsWith('.html');
        return new Response(file, {
          headers: isHtml ? { 'content-type': 'text/html; charset=utf-8' } : undefined
        });
      }
    }
    return new Response(Bun.file(join(root, '404.html')), {
      status: 404,
      headers: { 'content-type': 'text/html; charset=utf-8' }
    });
  }
});

console.log('serving out/ on http://127.0.0.1:5501');
