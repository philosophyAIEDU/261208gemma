/**
 * 배포본(dist) 확인용 정적 서버 — Netlify 동작을 흉내 냅니다.
 *  /path → dist/path/index.html, 없는 경로 → dist/404.html (404)
 *  /local-llm/* → 127.0.0.1:9379 로 프록시 (모드 C 로컬 연결용, loopback 고정)
 * 사용: node scripts/serve-dist.mjs [port]
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const port = Number(process.argv[2] || process.env.PORT || 4173);
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8', '.json': 'application/json' };

function send(res, file, status = 200) {
  res.writeHead(status, { 'Content-Type': types[path.extname(file)] ?? 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
}

http
  .createServer((req, res) => {
    const url = new URL(req.url ?? '/', 'http://x');
    if (url.pathname.startsWith('/local-llm/')) {
      const upstream = http.request({ host: '127.0.0.1', port: 9379, path: url.pathname.replace(/^\/local-llm/, '') + url.search, method: req.method, headers: { ...req.headers, host: '127.0.0.1:9379' } }, (up) => {
        res.writeHead(up.statusCode ?? 502, up.headers);
        up.pipe(res);
      });
      upstream.on('error', () => { res.writeHead(502); res.end('local runtime not reachable'); });
      req.pipe(upstream);
      return;
    }
    const safe = path.normalize(decodeURIComponent(url.pathname)).replace(/^(\.\.[/\\])+/, '');
    const candidates = [path.join(dist, safe), path.join(dist, safe, 'index.html')];
    for (const c of candidates) {
      if (c.startsWith(dist) && fs.existsSync(c) && fs.statSync(c).isFile()) return send(res, c);
    }
    send(res, path.join(dist, '404.html'), 404);
  })
  .listen(port, '127.0.0.1', () => console.log(`serving dist on http://127.0.0.1:${port}`));
