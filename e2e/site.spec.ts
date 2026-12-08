import { expect, test, type Page } from '@playwright/test';

const routes = ['/', '/learn', '/models/cellgemma', '/models/medgemma-2', '/compare', '/download', '/start', '/my-ai', '/guides/medgemma-2-local', '/hardware', '/lab', '/education', '/ethics', '/faq', '/about'];

function trackErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error' && !m.text().includes('127.0.0.1:9379') && !m.text().includes('ERR_CONNECTION_REFUSED')) errors.push(m.text());
  });
  return errors;
}

test.describe('모든 페이지', () => {
  for (const r of routes) {
    test(`${r} 렌더링·콘솔 오류 없음·메타데이터`, async ({ page }) => {
      const errors = trackErrors(page);
      const res = await page.goto(r);
      expect(res?.status()).toBe(200);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /.{20,}/);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', new RegExp(`${r === '/' ? '/$' : r}`));
      await page.waitForLoadState('networkidle');
      expect(errors).toEqual([]);
    });
  }

  test('사전 렌더링된 HTML 에 본문이 포함된다(SEO)', async ({ request }) => {
    const html = await (await request.get('/models/medgemma-2')).text();
    expect(html).toContain('메드젬마 2');
    expect(html).toContain('application/ld+json');
    const faq = await (await request.get('/faq')).text();
    expect(faq).toContain('"FAQPage"');
    const sitemap = await (await request.get('/sitemap.xml')).text();
    expect(sitemap).toContain('/models/cellgemma');
  });

  test('없는 경로는 404', async ({ page }) => {
    const res = await page.goto('/no-such-page');
    expect(res?.status()).toBe(404);
    await expect(page.locator('h1')).toHaveText('페이지를 찾을 수 없습니다');
  });
});

test('상단 메뉴 / 모바일 메뉴로 모든 페이지 이동', async ({ page, isMobile }) => {
  await page.goto('/');
  const labels = ['공개 AI 입문', 'CellGemma', 'MedGemma 2', 'AI 모델 비교', '다운로드 센터', '내 PC 성능 확인', '내 AI 연결', 'AI 실습 연구실', '전공별 교육 활용', 'AI 윤리와 보안', '자주 묻는 질문', '필로소피 AI 교육 소개'];
  for (const label of labels) {
    if (isMobile) {
      await page.getByTestId('mobile-menu-button').click();
      await page.getByRole('navigation', { name: '모바일 메뉴' }).getByRole('link', { name: label, exact: true }).click();
    } else {
      await page.getByRole('navigation', { name: '주 메뉴' }).getByRole('link', { name: label, exact: true }).click();
    }
    await expect(page.locator('h1')).toBeVisible();
  }
});

test('학습 진도 저장(localStorage)', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('roadmap-understand').click();
  await page.getByTestId('roadmap-check-pc').click();
  await expect(page.getByTestId('progress-text')).toContainText('2 / 6');
  await page.reload();
  await expect(page.getByTestId('progress-text')).toContainText('2 / 6');
});

test('다크 모드·큰 글씨 모드 유지', async ({ page, isMobile }) => {
  await page.goto('/');
  if (isMobile) await page.getByTestId('mobile-menu-button').click();
  await page.locator('[data-testid="theme-dark"]:visible').click();
  await expect(page.locator('html')).toHaveClass(/dark/);
  await page.locator('[data-testid="large-text"]:visible').click();
  await expect(page.locator('html')).toHaveClass(/large-text/);
  await page.reload();
  await expect(page.locator('html')).toHaveClass(/dark/);
  await expect(page.locator('html')).toHaveClass(/large-text/);
});

test('하드웨어 추천: RTX 4060 8GB → MedGemma 2 E4B 양자화', async ({ page }) => {
  await page.goto('/hardware');
  await page.getByTestId('input-os').selectOption('windows');
  await page.getByTestId('input-ramGB').fill('16');
  await page.getByTestId('input-gpu').selectOption('nvidia');
  await page.getByTestId('input-vramGB').fill('8');
  await page.getByTestId('hw-submit').click();
  await expect(page.getByTestId('primary-model')).toHaveText('MedGemma 2 E4B 양자화');
  await expect(page.getByTestId('hw-result')).toContainText('테스트');
});

test('FAQ 검색과 아코디언', async ({ page }) => {
  await page.goto('/faq');
  await page.getByTestId('faq-search').fill('GPU');
  await expect(page.getByTestId('faq-count')).not.toHaveText('14개 질문');
  const btn = page.getByRole('button', { name: 'GPU가 없는 컴퓨터에서도 사용할 수 있나요?' });
  await btn.click();
  await expect(btn).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByText('CPU 백엔드를 제공하므로')).toBeVisible();
  await page.getByTestId('faq-search').fill('존재하지않는검색어');
  await expect(page.getByTestId('faq-count')).toHaveText('0개 질문');
});

test('전공별 수업안 표시와 Markdown 저장', async ({ page }) => {
  await page.goto('/education');
  await page.getByTestId('major-nursing').click();
  await expect(page.getByTestId('lesson')).toContainText('AI가 제공하는 정보에서 무엇이 누락되었는가?');
  await page.getByTestId('plan-90').click();
  await expect(page.getByTestId('lesson')).toContainText('간호 기록 필수 요소');
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByTestId('download-md').click()]);
  expect(download.suggestedFilename()).toBe('lesson-plan-nursing.md');
  const content = await (await download.createReadStream()).toArray();
  expect(Buffer.concat(content).toString()).toContain('## 90분 수업안');
});

test('다운로드 센터: 공식 링크 목적지와 명령어 복사', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium');
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/download?model=medgemma-2-e4b-litert&platform=windows&method=runtime');
  const external = page.locator('a[target="_blank"]');
  for (const href of await external.evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).href))) {
    expect(href).toMatch(/^(https:\/\/(huggingface\.co|developers\.google\.com|deepmind\.google|blog\.google|research\.google|codelabs\.developers\.google\.com|github\.com|storage\.googleapis\.com|www\.apache\.org|philosophyaiedu\.com|www\.marktechpost\.com|cbirt\.net|colab\.research\.google\.com|gemma\.ai|pypi\.org)\/|mailto:)/);
  }
  await page.getByTestId('terms-check').check();
  await expect(page.getByRole('heading', { name: '7. 모델 실행 (GPU 백엔드)' })).toBeVisible();
  // Windows 선택 시 PowerShell 한 줄 명령이 기본 표시
  await expect(page.locator('pre').filter({ hasText: 'litert-lm run --from-huggingface-repo=litert-community/medgemma-2-e4b-it-litert-lm medgemma-2-e4b-it.litertlm --backend=gpu' }).first()).toBeVisible();
  await page.getByTestId('copy-button').first().click();
  const clip = await page.evaluate(() => navigator.clipboard.readText());
  expect(clip.length).toBeGreaterThan(5);
  // 가짜 진행률 표시 없음
  await expect(page.locator('[role="progressbar"]')).toHaveCount(0);
});

test('실습 연구실: 가상 데이터 라벨과 내 AI 연결 안내', async ({ page }) => {
  await page.goto('/lab');
  await expect(page.getByTestId('simulation-label').first()).toContainText('교육용 가상 데이터 — 실제 AI 추론 결과가 아닙니다');
  await page.getByTestId('toggle-observed').click();
  await page.getByTestId('mode-a-med-tab').click();
  await page.getByTestId('reveal-claims').click();
  await page.getByTestId('lab-my-ai').click();
  await expect(page).toHaveURL(/\/my-ai$/);
});

const MODELS_URL = 'http://127.0.0.1:9379/v1/models';
const CHAT_URL = 'http://127.0.0.1:9379/v1/chat/completions';
const sse = (parts: string[]) => parts.map((p) => `data: ${JSON.stringify({ object: 'chat.completion.chunk', choices: [{ index: 0, delta: { content: p } }] })}\n\n`).join('') + 'data: [DONE]\n\n';

test('내 AI 연결: MedGemma 2 연결 상태와 대화 (모의 서버)', async ({ page }) => {
  await page.route(MODELS_URL, (r) => r.abort('connectionrefused'));
  await page.goto('/my-ai');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('내 AI 연결하기');
  // 서버 명령에 지금 열린 사이트 주소가 CORS 허용으로 자동 입력되고, loopback 에만 바인딩
  const setup = page.getByTestId('medgemma-setup');
  await expect(setup).toContainText(/serve --host 127\.0\.0\.1 --port 9379 --cors-origin http:\/\/(127\.0\.0\.1|localhost):4173/);
  await expect(setup).toContainText('import --from-huggingface-repo=litert-community/medgemma-2-e4b-it-litert-lm medgemma-2-e4b-it.litertlm medgemma-2-e4b');

  // 외부 주소 차단
  await setup.locator('summary').click();
  await page.getByTestId('local-url').fill('http://192.168.0.5:9379');
  await expect(page.getByTestId('check-connection')).toBeDisabled();
  await page.getByTestId('local-url').fill('http://127.0.0.1:9379');

  // 서버 없음 → 찾지 못함
  await page.getByTestId('scan-button').click();
  await expect(page.getByTestId('connection-status')).toHaveAttribute('data-state', 'unreachable');
  await expect(page.getByTestId('chat-input')).toBeDisabled();

  // 등록된 모델 없음 → 모델 불일치
  await page.unroute(MODELS_URL);
  await page.route(MODELS_URL, (r) => r.fulfill({ json: { object: 'list', data: [] } }));
  await page.getByTestId('check-connection').click();
  await expect(page.getByTestId('connection-status')).toHaveAttribute('data-state', 'model-mismatch');
  await expect(page.getByTestId('connection-status')).toContainText('import');

  // 서버 오류
  await page.unroute(MODELS_URL);
  await page.route(MODELS_URL, (r) => r.fulfill({ status: 500, body: 'x' }));
  await page.getByTestId('check-connection').click();
  await expect(page.getByTestId('connection-status')).toHaveAttribute('data-state', 'server-error');

  // 모의 응답 → 연결 성공 (실제 LiteRT-LM 테스트가 아님)
  await page.unroute(MODELS_URL);
  await page.route(MODELS_URL, (r) => r.fulfill({ json: { object: 'list', data: [{ id: 'medgemma-2-e4b', object: 'model' }] } }));
  await page.getByTestId('check-connection').click();
  await expect(page.getByTestId('connection-status')).toHaveAttribute('data-state', 'connected');
  await expect(page.getByTestId('scan-med')).toContainText('찾았어요');

  const bodies: { model: string; stream: boolean; messages: { role: string; content: string }[] }[] = [];
  let n = 0;
  await page.route(CHAT_URL, async (r) => {
    bodies.push(r.request().postDataJSON());
    n += 1;
    await r.fulfill({ status: 200, headers: { 'content-type': 'text/event-stream' }, body: sse(n === 1 ? ['Medical AI ', 'can be wrong.'] : ['Second ', 'answer.']) });
  });

  // 동의 전에는 보낼 수 없음
  await page.getByTestId('chat-input').fill('What are the limits of medical AI?');
  await expect(page.getByTestId('chat-send')).toBeDisabled();
  await page.getByTestId('chat-ack').check();
  await page.getByTestId('chat-send').click();
  await expect(page.getByTestId('chat-assistant').first()).toContainText('Medical AI can be wrong.');
  await expect(page.getByTestId('chat-assistant').first()).toContainText('실제 로컬 모델 출력');

  // 두 번째 질문: Enter 로 전송, 이전 대화가 함께 전달됨 (여러 턴)
  await page.getByTestId('chat-backend').selectOption('gpu');
  await page.getByTestId('chat-input').fill('Give one example.');
  await page.getByTestId('chat-input').press('Enter');
  await expect(page.getByTestId('chat-assistant').nth(1)).toContainText('Second answer.');
  expect(bodies[0].stream).toBe(true);
  expect(bodies[0].model).toBe('medgemma-2-e4b');
  expect(bodies[1].model).toBe('medgemma-2-e4b,gpu');
  expect(bodies[1].messages.map((m) => m.role)).toEqual(['system', 'user', 'assistant', 'user']);
  expect(bodies[1].messages[2].content).toBe('Medical AI can be wrong.');

  // 개인정보 패턴 → 전송 차단
  await page.getByTestId('chat-input').fill('환자 연락처 010-1234-5678');
  await expect(page.getByTestId('chat-send')).toBeDisabled();

  await page.getByTestId('chat-clear').click();
  await expect(page.getByTestId('chat-assistant')).toHaveCount(0);

  // 연결 성공 후에는 다음 방문 때 자동으로 찾기
  await expect(page.getByTestId('auto-scan')).toBeChecked();
});

test('내 AI 연결: CellGemma 공식 데모와 로컬 브리지 (모의 브리지)', async ({ page }) => {
  await page.route('https://google-cellgemma.hf.space/**', (r) => r.fulfill({ contentType: 'text/html', body: '<html><body>demo</body></html>' }));
  await page.route('http://127.0.0.1:9380/health', (r) => r.abort('connectionrefused'));
  await page.goto('/my-ai');
  await page.getByTestId('tab-cell').click();

  // 공식 데모는 누르기 전에는 불러오지 않음
  await expect(page.getByTestId('cellgemma-demo-frame')).toHaveCount(0);
  await page.getByTestId('cellgemma-demo-load').click();
  await expect(page.getByTestId('cellgemma-demo-frame')).toHaveAttribute('src', 'https://google-cellgemma.hf.space');

  // 용량 확인 전에는 설치 명령을 보여 주지 않음
  const setup = page.getByTestId('cellgemma-setup');
  await expect(setup).toContainText('15.5GB');
  await expect(setup.locator('pre')).toHaveCount(1); // 삭제 명령(접힘)만
  await page.getByTestId('cellgemma-consent').check();
  await expect(setup).toContainText(/cellgemma_bridge\.py --allow-origin http:\/\/(127\.0\.0\.1|localhost):4173/);

  await page.getByTestId('cellgemma-check').click();
  await expect(page.getByTestId('cellgemma-status')).toHaveAttribute('data-state', 'unreachable');

  // 모의 브리지: 준비 완료 (실제 CellGemma 실행이 아님)
  await page.unroute('http://127.0.0.1:9380/health');
  await page.route('http://127.0.0.1:9380/health', (r) => r.fulfill({ json: {
    service: 'cellgemma-bridge', version: '1.0.0', model: 'google/cellgemma-e4b', status: 'ready', message: '준비 완료', device: 'cuda:0', busy: false,
    presets: [
      { id: 'tahoe-panobinostat', label: '공식 예제 1: 약물', dataset: 'tahoe', available: true, n_cells: 3 },
      { id: 'k562-myc-knockdown', label: '공식 예제 2: 유전자 녹다운', dataset: 'k562', available: true, n_cells: 2 },
    ],
    allowed_tokens: [512, 1024, 2048, 4096, 8192],
  } }));
  let sent: Record<string, unknown> | null = null;
  await page.route('http://127.0.0.1:9380/predict', async (r) => {
    sent = r.request().postDataJSON();
    await r.fulfill({ json: { preset: 'k562-myc-knockdown', dataset: 'k562', cell_index: 1, max_new_tokens: 1024, elapsed_seconds: 12.3, up: ['GENEA'], down: ['GENEB'], n_up: 1, n_down: 1, top_lfc: [{ gene: 'GENEB', lfc: -0.5 }, { gene: 'GENEA', lfc: 0.2 }], raw_output: '+GENEA -GENEB' } });
  });
  await page.getByTestId('cellgemma-check').click();
  await expect(page.getByTestId('cellgemma-status')).toHaveAttribute('data-state', 'ready');
  await expect(page.getByTestId('scan-cell')).toContainText('찾았어요');
  await page.getByTestId('cellgemma-preset').selectOption('k562-myc-knockdown');
  await page.getByTestId('cellgemma-cell').fill('1');
  await page.getByTestId('cellgemma-run').click();
  await expect(page.getByTestId('cellgemma-result')).toContainText('실제 CellGemma 출력');
  await expect(page.getByTestId('cellgemma-result')).toContainText('GENEB');
  expect(sent).toEqual({ preset: 'k562-myc-knockdown', cell_index: 1, max_new_tokens: 1024 });
  // 채팅 입력창이 없음 (비대화형)
  await expect(page.getByTestId('cellgemma-panel').locator('textarea')).toHaveCount(0);
});

test('키보드 접근성: 본문 건너뛰기 링크', async ({ page, isMobile }) => {
  test.skip(isMobile);
  await page.goto('/learn');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: '본문으로 건너뛰기' });
  await expect(skip).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#main$/);
});

test('모바일 레이아웃에서 가로 스크롤이 생기지 않는다', async ({ page, isMobile }) => {
  test.skip(!isMobile);
  for (const r of routes) {
    await page.goto(r);
    // 레이아웃 뷰포트가 기기 너비보다 넓어지면(가로 넘침) innerWidth 가 커집니다
    const [inner, scroll] = await page.evaluate(() => [window.innerWidth, document.documentElement.scrollWidth]);
    const deviceWidth = page.viewportSize()!.width;
    expect(inner, r).toBeLessThanOrEqual(deviceWidth);
    expect(scroll, r).toBeLessThanOrEqual(deviceWidth + 1);
  }
});

test('처음 시작하기: OS 선택·단계 완료 저장·질문 정리', async ({ page }) => {
  await page.goto('/start');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('처음 시작하기');
  await page.getByTestId('easy-os-mac').click();
  const install = page.getByTestId('easy-step-install').locator('pre');
  await expect(install).toContainText('./.venv/bin/python');
  await expect(install).not.toContainText('source ');
  await page.getByTestId('easy-os-windows').click();
  await expect(page.getByTestId('terminal-howto')).toContainText('PowerShell 여는 법');
  await expect(page.getByTestId('terminal-howto')).toContainText('PS C:');
  await expect(install).toContainText('.\\.venv\\Scripts\\python.exe');
  await expect(install).not.toContainText('Activate.ps1');
  await expect(page.getByTestId('easy-step-login')).toContainText('auth login');
  await expect(page.getByTestId('easy-step-run')).toContainText('litert-community/medgemma-2-e4b-it-litert-lm');

  await page.getByTestId('easy-question').fill('say "hi" $HOME `x`');
  const run = page.getByTestId('easy-step-run');
  await expect(run).toContainText('--prompt="say hi HOME x"');
  await page.getByTestId('easy-cpu').check();
  await expect(run).toContainText('--backend=cpu');

  await page.getByTestId('easy-done-prepare').click();
  await page.getByTestId('easy-done-account').click();
  await expect(page.getByTestId('easy-progress')).toHaveText('2 / 5 단계 완료');
  await page.reload();
  await expect(page.getByTestId('easy-progress')).toHaveText('2 / 5 단계 완료');
  await expect(page.getByTestId('easy-os-windows')).toHaveAttribute('aria-checked', 'true');
});

test('다운로드 센터와 헤더에서 처음 시작하기로 이동', async ({ page }) => {
  await page.goto('/download');
  await page.getByTestId('easy-banner').click();
  await expect(page).toHaveURL(/\/start$/);
  await page.goto('/');
  await page.getByTestId('header-easy-start').click();
  await expect(page).toHaveURL(/\/start$/);
});
