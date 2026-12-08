/**
 * 외부 링크 점검 — 모델 데이터의 공식 출처·다운로드 링크가 응답하는지 확인합니다.
 * 사용: npm run build 후 `npm run check-links` (인터넷 연결 필요)
 * dist 의 사전 렌더링 HTML 에서 외부 https 링크를 모아 HEAD/GET 요청을 보냅니다.
 */
import fs from 'node:fs';
import path from 'node:path';

const dist = path.resolve('dist');
const files = [];
(function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); fs.statSync(p).isDirectory() ? walk(p) : p.endsWith('.html') && files.push(p); } })(dist);
const urls = new Set();
for (const f of files) for (const m of fs.readFileSync(f, 'utf8').matchAll(/href="(https:\/\/[^"]+)"/g)) urls.add(m[1].replace(/&amp;/g, '&'));

let bad = 0;
for (const url of [...urls].sort()) {
  try {
    let res = await fetch(url, { method: 'HEAD', redirect: 'follow' });
    if (res.status === 405 || res.status === 403) res = await fetch(url, { redirect: 'follow' });
    const ok = res.status < 400 || res.status === 401; // 401: 로그인 필요(게이트 모델) 페이지
    if (!ok) bad++;
    console.log(`${ok ? 'OK  ' : 'FAIL'} ${res.status} ${url}`);
  } catch (e) {
    bad++;
    console.log(`ERR  ---  ${url} (${e.cause?.code ?? e.message})`);
  }
}
console.log(`\n${urls.size}개 링크 중 문제 ${bad}개`);
process.exitCode = bad ? 1 : 0;
