/**
 * 사전 렌더링(SSG) 스크립트
 * - 모든 라우트를 HTML로 미리 렌더링해 검색엔진이 본문을 읽을 수 있게 합니다.
 * - 페이지별 title / description / canonical / Open Graph 메타데이터를 삽입합니다.
 * - sitemap.xml, robots.txt 를 배포 URL 기준으로 생성합니다.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const ssrDir = path.join(root, 'dist-ssr');
const siteUrl = (process.env.SITE_URL || process.env.URL || 'http://localhost:4173').replace(/\/$/, '');
const lastmod = '2026-12-08';

const { render, routeMetas, getRouteMeta } = await import(pathToFileURL(path.join(ssrDir, 'entry-server.js')).href);
const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

function page(urlPath, meta, html, { noindex = false } = {}) {
  const canonical = siteUrl + (meta.path === '/' ? '/' : meta.path);
  let out = template
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(meta.title)}</title>`)
    .replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${esc(meta.description)}" />`)
    .replace(/<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${canonical}" data-origin="${siteUrl}" />`)
    .replace(/<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${esc(meta.title)}" />`)
    .replace(/<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${esc(meta.description)}" />`)
    .replace(/<meta property="og:image"[^>]*>/, `<meta property="og:image" content="${siteUrl}/og-image.png" />\n    <meta property="og:url" content="${canonical}" />`)
    .replace('<!--app-head-->', noindex ? '<meta name="robots" content="noindex" />' : '')
    .replace('<!--app-html-->', html);
  return out;
}

let count = 0;
for (const meta of routeMetas) {
  const html = render(meta.path);
  const file = meta.path === '/' ? path.join(dist, 'index.html') : path.join(dist, meta.path, 'index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, page(meta.path, meta, html));
  count++;
}

// 404 페이지
const nf = getRouteMeta('/__not_found__');
fs.writeFileSync(path.join(dist, '404.html'), page('/404', nf, render('/__not_found__'), { noindex: true }));

// sitemap.xml
const urls = routeMetas
  .map((r) => `  <url><loc>${siteUrl}${r.path === '/' ? '/' : r.path}</loc><lastmod>${lastmod}</lastmod><changefreq>weekly</changefreq><priority>${r.path === '/' ? '1.0' : '0.8'}</priority></url>`)
  .join('\n');
fs.writeFileSync(path.join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
fs.writeFileSync(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`);

fs.rmSync(ssrDir, { recursive: true, force: true });
console.log(`✓ prerendered ${count} routes + 404.html, sitemap.xml, robots.txt (site URL: ${siteUrl})`);
