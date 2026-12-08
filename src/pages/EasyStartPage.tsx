import { useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Circle, ChevronDown, Monitor, Apple, Terminal, BookOpenCheck, Cloud, Laptop, PartyPopper, ExternalLink as ExtIcon, RotateCcw } from 'lucide-react';
import { Callout, CodeBlock, ExternalLink, JsonLd, PageHeader } from '@/components/ui';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { detectSensitive } from '@/features/local-runtime/client';
import {
  DEFAULT_QUESTION, LITERT_REPO, installCommand, loginCommand, pythonCheckCommand, pythonInstallHint,
  removeCommand, runCommand, sanitizeQuestion, terminalHowTo, type EasyOS,
} from '@/features/download-center/easyStart';

interface EasyState { os: EasyOS | null; done: string[] }
const STEP_IDS = ['prepare', 'account', 'install', 'login', 'run'] as const;

const osOptions: { id: EasyOS; label: string; Icon: typeof Monitor }[] = [
  { id: 'windows', label: 'Windows', Icon: Monitor },
  { id: 'mac', label: 'Mac', Icon: Apple },
  { id: 'linux', label: 'Linux', Icon: Terminal },
];

function Trouble({ items }: { items: { q: string; a: ReactNode }[] }) {
  return (
    <details className="group mt-4 rounded-xl border border-rose-200 bg-rose-50/60 p-3 text-sm dark:border-rose-900 dark:bg-rose-950/30">
      <summary className="flex cursor-pointer list-none items-center justify-between font-semibold">
        막혔어요 — 자주 생기는 문제 보기
        <ChevronDown aria-hidden className="h-4 w-4 transition-transform group-open:rotate-180" />
      </summary>
      <ul className="mt-3 space-y-3">
        {items.map((t) => <li key={t.q}><p className="font-medium">{t.q}</p><div className="muted">{t.a}</div></li>)}
      </ul>
    </details>
  );
}

function StepCard({ n, id, title, time, done, onToggle, children }: { n: number; id: string; title: string; time: string; done: boolean; onToggle: () => void; children: ReactNode }) {
  return (
    <section id={`step-${id}`} aria-labelledby={`easy-${id}`} className={`card min-w-0 scroll-mt-32 ${done ? 'border-emerald-400 dark:border-emerald-700' : ''}`} data-testid={`easy-step-${id}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-lg font-bold ${done ? 'bg-emerald-500 text-white' : 'bg-gold-400 text-navy-900'}`}>{done ? '✓' : n}</span>
          <div>
            <h2 id={`easy-${id}`} className="text-xl">{title}</h2>
            <p className="text-xs muted">예상 시간: {time}</p>
          </div>
        </div>
        <button type="button" onClick={onToggle} aria-pressed={done} className={`btn px-3 py-1.5 text-sm ${done ? 'bg-emerald-500 text-white' : 'btn-outline'}`} data-testid={`easy-done-${id}`}>
          {done ? <CheckCircle2 aria-hidden className="h-4 w-4" /> : <Circle aria-hidden className="h-4 w-4" />}
          {done ? '완료했어요' : '완료 표시'}
        </button>
      </div>
      <div className="mt-4 space-y-3">{children}</div>
    </section>
  );
}

export default function EasyStartPage() {
  const [state, setState] = useLocalStorage<EasyState>('easy-start', { os: null, done: [] });
  const [guessedOs, setGuessedOs] = useState<EasyOS>('windows');
  const [backend, setBackend] = useState<'gpu' | 'cpu'>('gpu');
  const [question, setQuestion] = useState(DEFAULT_QUESTION);

  useEffect(() => {
    const ua = navigator.userAgent;
    setGuessedOs(/Mac OS X|Macintosh/.test(ua) ? 'mac' : /Linux/.test(ua) && !/Android/.test(ua) ? 'linux' : 'windows');
  }, []);

  const os = state.os ?? guessedOs;
  const isDone = (id: string) => state.done.includes(id);
  const toggle = (id: string) => setState((s) => ({ ...s, done: s.done.includes(id) ? s.done.filter((x) => x !== id) : [...s.done, id] }));
  const count = STEP_IDS.filter(isDone).length;
  const pct = Math.round((count / STEP_IDS.length) * 100);
  const how = terminalHowTo[os];
  const sensitive = detectSensitive(question);
  const cleaned = sanitizeQuestion(question);

  return (
    <>
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'HowTo', name: '입문자용: MedGemma 2를 내 PC에서 실행하는 가장 쉬운 방법', inLanguage: 'ko', totalTime: 'PT1H', step: ['준비', '계정 준비', '프로그램 설치', '로그인', '실행'].map((s, i) => ({ '@type': 'HowToStep', position: i + 1, name: s })) }} />
      <PageHeader eyebrow="Easy Start" title="처음 시작하기: 가장 쉬운 다운로드" lead="코딩을 몰라도 괜찮습니다. 운영체제만 고르면, 각 단계는 “복사 → 붙여넣기 → Enter” 한 번으로 끝나도록 준비해 두었습니다.">
        <div className="mt-6 max-w-3xl"><Callout tone="info" title="이 페이지가 다루는 모델">입문자가 개인 PC에서 실행하기 가장 쉬운 <b>MedGemma 2 E4B 양자화 모델</b>(공식 LiteRT-LM 경로)을 기준으로 안내합니다. 실행 결과는 교육·연구용이며 진단·처방이 아닙니다.</Callout></div>
      </PageHeader>

      <section className="section">
        <div className="container-page max-w-4xl space-y-8">
          <div>
            <h2 className="mb-3 text-xl">먼저, 나에게 맞는 길을 고르세요</h2>
            <div className="grid gap-3 sm:grid-cols-3">
              <Link to="/lab#mode-a" className="card p-4 hover:border-gold-400"><BookOpenCheck aria-hidden className="h-6 w-6 text-gold-500" /><p className="mt-2 font-semibold">설치 없이 개념만</p><p className="text-sm muted">5분 · 아무것도 설치하지 않음</p></Link>
              <Link to="/lab#mode-b" className="card p-4 hover:border-gold-400"><Cloud aria-hidden className="h-6 w-6 text-gold-500" /><p className="mt-2 font-semibold">설치 없이 실제 모델</p><p className="text-sm muted">공식 클라우드 · Google 계정 필요</p></Link>
              <a href="#os" className="card border-gold-400 p-4"><Laptop aria-hidden className="h-6 w-6 text-gold-500" /><p className="mt-2 font-semibold">내 PC에서 직접 실행 ↓</p><p className="text-sm muted">이 페이지 · 처음 30분~1시간</p></a>
            </div>
            <p className="mt-3 text-sm muted">CellGemma는 비대화형 연구 모델이라 설치 과정이 더 복잡합니다. 입문자는 <Link to="/lab#mode-b" className="underline">공식 클라우드 실습</Link>을 권장합니다. 내 PC 사양이 걱정되면 <Link to="/hardware" className="underline">내 PC 성능 확인</Link>을 먼저 해 보세요(기기 메모리 12GB 이상 권장).</p>
          </div>

          <div id="os" className="card scroll-mt-32">
            <h2 className="text-xl">내 컴퓨터의 운영체제</h2>
            <p className="mt-1 text-sm muted">자동으로 추측한 값입니다. 다르면 눌러서 바꾸세요. 아래 모든 명령어가 이 선택에 맞게 바뀝니다.</p>
            <div role="radiogroup" aria-label="운영체제" className="mt-3 grid grid-cols-3 gap-3">
              {osOptions.map(({ id, label, Icon }) => (
                <button key={id} type="button" role="radio" aria-checked={os === id} onClick={() => setState((s) => ({ ...s, os: id }))} className={`rounded-xl border-2 p-3 text-center font-semibold ${os === id ? 'border-gold-500 bg-gold-300/25' : 'border-cream-200 hover:border-gold-400 dark:border-navy-700'}`} data-testid={`easy-os-${id}`}>
                  <Icon aria-hidden className="mx-auto mb-1 h-6 w-6" />{label}
                </button>
              ))}
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <div className="h-3 min-w-[180px] flex-1 overflow-hidden rounded-full bg-cream-200 dark:bg-navy-800" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="진행도">
                <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${pct}%` }} />
              </div>
              <span className="text-sm font-semibold" data-testid="easy-progress">{count} / {STEP_IDS.length} 단계 완료</span>
              <button type="button" className="btn-outline px-2.5 py-1 text-xs" onClick={() => setState((s) => ({ ...s, done: [] }))}><RotateCcw aria-hidden className="h-3.5 w-3.5" />처음부터</button>
            </div>
            <p className="mt-2 text-xs muted">진행 상황은 이 브라우저에만 저장됩니다. 중간에 창을 닫아도 이어서 할 수 있습니다.</p>
          </div>

          <StepCard n={0} id="prepare" title={os === 'windows' ? '준비: PowerShell 켜고 Python 확인하기' : '준비: 터미널 열고 Python 확인하기'} time="5분" done={isDone('prepare')} onToggle={() => toggle('prepare')}>
            <p>이 실습은 <b>{how.name}</b>라는 프로그램에 명령을 붙여넣는 방식으로 진행합니다. {os === 'windows' ? 'PowerShell은 Windows에 기본으로 들어 있어 따로 설치할 필요가 없습니다.' : '터미널은 기본으로 들어 있어 따로 설치할 필요가 없습니다.'}</p>
            <div className="rounded-xl border-2 border-gold-400 bg-gold-300/10 p-4" data-testid="terminal-howto">
              <h3 className="text-lg">{how.name} 여는 법</h3>
              <ol className="mt-2 list-decimal space-y-1.5 pl-5">
                {how.steps.map((t) => <li key={t}>{t}</li>)}
              </ol>
              <p className="mt-3 text-sm"><b>위 방법이 안 되면</b></p>
              <ul className="list-disc space-y-1 pl-5 text-sm">
                {how.alternatives.map((t) => <li key={t}>{t}</li>)}
              </ul>
              <p className="mt-3 rounded-lg bg-emerald-50 p-3 text-sm dark:bg-emerald-950/40">✅ <b>제대로 열렸는지 확인:</b> {how.check}</p>
              <p className="mt-3 text-sm"><b>붙여넣는 법:</b> {how.paste}</p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm muted">
                {how.notes.map((t) => <li key={t}>{t}</li>)}
              </ul>
            </div>
            <p>{how.name}이 열렸으면, 아래 명령을 복사해 붙여넣고 Enter를 누르세요.</p>
            <CodeBlock code={pythonCheckCommand(os)} label="Python 확인" />
            <p className="rounded-lg bg-emerald-50 p-3 text-sm dark:bg-emerald-950/40">✅ <b>Python 3.x.x</b> 처럼 버전이 나오면 다음 단계로 가세요.</p>
            <p className="rounded-lg bg-amber-50 p-3 text-sm dark:bg-amber-950/40">⚠️ “찾을 수 없음”이 나오면 Python을 설치하세요: {pythonInstallHint(os)} <ExternalLink href="https://www.python.org/downloads/">python.org 공식 다운로드</ExternalLink> 설치 후에는 <b>터미널을 닫고 새로 열어야</b> 합니다.</p>
            <Trouble items={[
              { q: 'Windows에서 Microsoft Store가 열려요', a: 'Store 앱 대신 python.org 공식 설치 파일을 쓰고, 설치 후 새 PowerShell 창에서 다시 확인하세요.' },
              { q: '설치했는데도 명령을 찾을 수 없대요', a: '터미널을 완전히 닫고 새로 여세요. Windows라면 설치 시 “Add python.exe to PATH” 체크를 빠뜨렸을 수 있으니 설치 파일을 다시 실행해 “Modify”로 추가하세요.' },
            ]} />
          </StepCard>

          <StepCard n={1} id="account" title="계정 준비: Hugging Face 가입 · 약관 동의 · 토큰" time="10분 (웹 브라우저에서)" done={isDone('account')} onToggle={() => toggle('account')}>
            <p>MedGemma 2는 이용약관(HAI-DEF)에 동의한 계정만 받을 수 있습니다. 아래 세 개의 버튼을 순서대로 눌러 진행하세요. 모두 공식 Hugging Face 페이지가 새 창으로 열립니다.</p>
            <ol className="space-y-3">
              <li className="flex flex-wrap items-center gap-3"><span className="font-semibold">①</span><a className="btn-primary text-sm" href="https://huggingface.co/join" target="_blank" rel="noopener noreferrer"><ExtIcon aria-hidden className="h-4 w-4" />가입 페이지로 이동</a><span className="text-sm muted">이메일 인증까지 마치세요. 이미 계정이 있으면 로그인만.</span></li>
              <li className="flex flex-wrap items-center gap-3"><span className="font-semibold">②</span><a className="btn-primary text-sm" href={`https://huggingface.co/${LITERT_REPO}`} target="_blank" rel="noopener noreferrer"><ExtIcon aria-hidden className="h-4 w-4" />모델 페이지로 이동 (약관 동의)</a><span className="text-sm muted">페이지 위쪽의 접근 요청/약관 안내를 읽고 동의하세요.</span></li>
              <li className="flex flex-wrap items-center gap-3"><span className="font-semibold">③</span><a className="btn-primary text-sm" href="https://huggingface.co/settings/tokens" target="_blank" rel="noopener noreferrer"><ExtIcon aria-hidden className="h-4 w-4" />토큰 만들기 페이지로 이동</a><span className="text-sm muted">새 토큰을 만들고 권한은 <b>Read(읽기)</b>를 고르세요. 만든 토큰을 복사해 두세요.</span></li>
            </ol>
            <Callout tone="warning" title="토큰은 비밀번호와 같습니다">다른 사람에게 보내거나 문서·웹사이트·GitHub에 붙여넣지 마세요. 다음 단계의 로그인 화면에만 붙여넣습니다.</Callout>
            <Trouble items={[
              { q: '약관 동의 버튼이 안 보여요', a: '로그인되어 있는지 확인하세요. 이미 동의한 경우 버튼 대신 파일 목록이 바로 보입니다. 우회 방법이나 비공식 복사본은 사용하지 마세요.' },
              { q: '토큰 권한을 무엇으로 해야 하나요?', a: '모델을 내려받기만 하면 되므로 Read(읽기) 권한이면 충분합니다.' },
            ]} />
          </StepCard>

          <StepCard n={2} id="install" title="프로그램 설치 (복사 1번)" time="5~10분" done={isDone('install')} onToggle={() => toggle('install')}>
            <p>실습 폴더(<code>{os === 'windows' ? '사용자폴더\\medgemma-lab' : '~/medgemma-lab'}</code>)를 만들고, 그 안에만 필요한 프로그램을 설치합니다. 컴퓨터의 다른 설정은 바꾸지 않습니다. <b>아래 전체를 한 번에 복사해 붙여넣으세요.</b></p>
            <CodeBlock code={installCommand(os)} label="설치 (여러 줄을 한 번에 붙여넣기)" />
            <p className="rounded-lg bg-emerald-50 p-3 text-sm dark:bg-emerald-950/40">✅ 마지막에 <b>Name: litert-lm</b>, <b>Version: 0.20.1</b> 이상이 보이면 성공입니다. 설치 중 노란 경고(WARNING)는 대부분 무시해도 됩니다.</p>
            <Trouble items={[
              { q: '“No matching distribution found for litert-lm” 이라고 나와요', a: <>설치된 Python 버전이나 운영체제가 LiteRT-LM이 지원하는 조합이 아닐 수 있습니다. <ExternalLink href="https://pypi.org/project/litert-lm/">PyPI의 litert-lm 페이지</ExternalLink>에서 지원 Python 버전을 확인하고 그 버전을 설치하세요. 어렵다면 클라우드 실습을 이용하세요.</> },
              { q: 'Version 이 0.20.1 보다 낮아요', a: '설치 블록을 한 번 더 붙여넣으면 최신 버전으로 올라갑니다(-U 옵션).' },
              { q: '“스크립트를 실행할 수 없습니다” 오류가 나요 (Windows)', a: '이 페이지의 명령은 가상환경 활성화 스크립트를 쓰지 않으므로 보통 이 오류가 나지 않습니다. 다른 가이드의 Activate.ps1 명령을 섞어 쓰지 않았는지 확인하세요. 보안 정책을 바꿀 필요는 없습니다.' },
            ]} />
          </StepCard>

          <StepCard n={3} id="login" title="로그인 (복사 1번 + 토큰 붙여넣기)" time="2분" done={isDone('login')} onToggle={() => toggle('login')}>
            <p>아래 명령을 붙여넣으면 토큰을 물어봅니다. 1단계에서 복사한 토큰을 붙여넣고 Enter를 누르세요.</p>
            <CodeBlock code={loginCommand(os)} label="로그인" />
            <ul className="list-disc space-y-1 pl-5 text-sm">
              <li>토큰을 붙여넣어도 <b>화면에 아무 글자도 보이지 않는 것이 정상</b>입니다(보안 때문). 그대로 Enter.</li>
              <li>“git credential” 관련 질문이 나오면 <b>n</b> 을 입력하고 Enter. (질문이 없으면 무시)</li>
            </ul>
            <p className="rounded-lg bg-emerald-50 p-3 text-sm dark:bg-emerald-950/40">✅ <b>Login successful</b> 또는 토큰이 저장되었다는 메시지가 나오면 성공입니다.</p>
            <Trouble items={[
              { q: 'Invalid token / 401 오류', a: '토큰을 다시 복사해 앞뒤 공백 없이 붙여넣으세요. 만료되었거나 지운 토큰이면 새로 만드세요.' },
              { q: 'Windows에서 붙여넣기가 안 돼요', a: '토큰 입력 칸에서는 Ctrl+V 대신 마우스 오른쪽 클릭으로 붙여넣어 보세요.' },
            ]} />
          </StepCard>

          <StepCard n={4} id="run" title="실행하기 (복사 1번)" time="처음 1회: 모델 다운로드 시간 포함 (인터넷 속도에 따라 수 분~수십 분)" done={isDone('run')} onToggle={() => toggle('run')}>
            <p>처음 실행할 때 공식 저장소에서 모델 파일을 자동으로 내려받습니다(정확한 크기는 <ExternalLink href={`https://huggingface.co/${LITERT_REPO}/tree/main`}>저장소 Files 탭</ExternalLink>에서 확인). 두 번째부터는 바로 실행됩니다.</p>
            <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
              <label className="text-sm font-medium">AI에게 물어볼 질문 (영어가 가장 안정적입니다)
                <input className="input mt-1" value={question} onChange={(e) => setQuestion(e.target.value)} data-testid="easy-question" />
              </label>
              <fieldset className="text-sm">
                <legend className="font-medium">그래픽카드(GPU)</legend>
                <div className="mt-2 flex gap-3">
                  <label className="flex items-center gap-1.5"><input type="radio" name="backend" checked={backend === 'gpu'} onChange={() => setBackend('gpu')} className="accent-gold-500" />있음/모름</label>
                  <label className="flex items-center gap-1.5"><input type="radio" name="backend" checked={backend === 'cpu'} onChange={() => setBackend('cpu')} className="accent-gold-500" data-testid="easy-cpu" />없음</label>
                </div>
              </fieldset>
            </div>
            {sensitive.length > 0 && <Callout tone="danger" title="개인정보로 보이는 내용이 있습니다">{sensitive.join(', ')} — 실제 환자·학생 정보는 입력하지 마세요.</Callout>}
            {cleaned !== question.trim() && question.trim() && <p className="text-xs muted">명령이 깨지지 않도록 따옴표·$·백틱·역슬래시는 자동으로 뺐습니다.</p>}
            <CodeBlock code={runCommand(os, backend, question)} label="실행" />
            <p className="rounded-lg bg-emerald-50 p-3 text-sm dark:bg-emerald-950/40">✅ 다운로드 진행 표시가 끝난 뒤 <b>AI의 답변 문단</b>이 출력되면 성공입니다. 답변은 매번 조금씩 다를 수 있으며, 사실 여부는 반드시 직접 확인하세요.</p>
            <Trouble items={[
              { q: 'GatedRepoError / 403 / 401', a: '1단계 ②의 약관 동의, 3단계 로그인을 확인하세요. 약관에 동의한 계정과 토큰을 만든 계정이 같아야 합니다.' },
              { q: 'GPU 관련 오류가 나요', a: '위에서 그래픽카드 “없음”을 선택해 CPU 실행 명령으로 다시 복사하세요. 더 느리지만 동작할 수 있습니다. (MedGemma 2에 대한 공식 CPU 예시는 확인하지 못했습니다)' },
              { q: '메모리 부족으로 꺼져요', a: '다른 프로그램을 닫고 다시 시도하세요. 기기 메모리 12GB 이상이 권장됩니다. 어렵다면 클라우드 실습을 이용하세요.' },
              { q: '다운로드가 중간에 끊겼어요', a: '같은 명령을 다시 붙여넣으면 이어서 받거나 처음부터 다시 받습니다.' },
            ]} />
          </StepCard>

          {count === STEP_IDS.length && (
            <div className="card border-emerald-400 text-center" role="status">
              <PartyPopper aria-hidden className="mx-auto h-10 w-10 text-gold-500" />
              <p className="mt-2 text-xl font-bold">축하합니다! 공개 AI를 내 컴퓨터에서 직접 실행했습니다.</p>
              <p className="mt-1 muted">이제 <Link to="/my-ai" className="underline">내 AI 연결하기</Link>에서 이 사이트 화면으로 대화해 보거나, <Link to="/education" className="underline">전공별 수업안</Link>으로 학생들과 나눌 방법을 찾아보세요.</p>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="card min-w-0">
              <h3 className="text-lg">다음에 다시 실행하려면</h3>
              <p className="mt-1 text-sm muted">터미널을 열고 <b>4단계 실행 명령만</b> 다시 붙여넣으면 됩니다. 설치·로그인은 한 번이면 충분합니다.</p>
            </div>
            <div className="card min-w-0">
              <h3 className="text-lg">이 사이트에서 대화하려면</h3>
              <p className="mt-1 text-sm muted">터미널 대신 이 사이트 화면에서 MedGemma 2와 대화할 수 있습니다. 등록·서버 명령 2개만 더 붙여넣으면 됩니다.</p>
              <Link to="/my-ai" className="btn-gold mt-3 text-sm" data-testid="easy-to-my-ai">내 AI 연결하기 →</Link>
            </div>
            <div className="card min-w-0">
              <h3 className="text-lg">다 쓰고 지우려면</h3>
              <p className="mt-1 text-sm muted">실습 폴더를 지웁니다. 내려받은 모델은 Hugging Face 캐시(보통 사용자 폴더의 .cache/huggingface)에 남아 있을 수 있으니 <code>hf cache scan</code>으로 확인 후 정리하세요.</p>
              <div className="mt-2"><CodeBlock code={removeCommand(os)} label="실습 폴더 삭제" /></div>
            </div>
          </div>

          <p className="text-sm muted">더 자세한 설명(명령어별 의미, 일반 가상환경 방식)이 필요하면 <Link to="/guides/medgemma-2-local" className="underline">자세한 로컬 실행 가이드</Link>를, 다른 모델·방식은 <Link to="/download" className="underline">다운로드 센터</Link>를 보세요. 이 안내는 공식 Get started 문서(2026-12-08 대조)를 바탕으로 하며, 개발 환경에서 실제 하드웨어로 실행 테스트는 하지 못했습니다.</p>
        </div>
      </section>
    </>
  );
}
