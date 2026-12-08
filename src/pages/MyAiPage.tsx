import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Monitor, Apple, Terminal, Radar, Stethoscope, Dna } from 'lucide-react';
import { Callout, PageHeader } from '@/components/ui';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import type { EasyOS } from '@/features/download-center/easyStart';
import type { StatusResult } from '@/features/local-runtime/client';
import type { BridgeCheck } from '@/features/local-runtime/cellgemmaBridge';
import { MedGemmaChat } from '@/features/local-runtime/MedGemmaChat';
import { CellGemmaPanel } from '@/features/local-runtime/CellGemmaPanel';

const osOptions: { id: EasyOS; label: string; Icon: typeof Monitor }[] = [
  { id: 'windows', label: 'Windows', Icon: Monitor },
  { id: 'mac', label: 'Mac', Icon: Apple },
  { id: 'linux', label: 'Linux', Icon: Terminal },
];

export default function MyAiPage() {
  const [easy, setEasy] = useLocalStorage<{ os: EasyOS | null; done: string[] }>('easy-start', { os: null, done: [] });
  const [settings, setSettings] = useLocalStorage<{ auto: boolean }>('my-ai', { auto: false });
  const [origin, setOrigin] = useState<string | null>(null);
  const [guessed, setGuessed] = useState<EasyOS>('windows');
  const [tab, setTab] = useState<'med' | 'cell'>('med');
  const [med, setMed] = useState<StatusResult>({ state: 'idle', message: '아래 “내 PC에서 AI 찾기”를 누르세요.', models: [] });
  const [cg, setCg] = useState<BridgeCheck>({ state: 'idle', message: '아래 “내 PC에서 AI 찾기”를 누르세요.' });
  const [scan, setScan] = useState(0);

  useEffect(() => {
    setOrigin(window.location.origin);
    const ua = navigator.userAgent;
    setGuessed(/Mac OS X|Macintosh/.test(ua) ? 'mac' : /Linux/.test(ua) && !/Android/.test(ua) ? 'linux' : 'windows');
    if (window.location.hash === '#cellgemma') setTab('cell');
  }, []);

  // 이전에 연결에 성공한 적이 있으면 페이지를 열 때 자동으로 찾습니다.
  useEffect(() => {
    if (settings.auto) setScan((n) => (n === 0 ? 1 : n));
  }, [settings.auto]);

  useEffect(() => {
    if ((med.state === 'connected' || cg.state === 'ready' || cg.state === 'loading') && !settings.auto) setSettings({ auto: true });
  }, [med.state, cg.state, settings.auto, setSettings]);

  const os = easy.os ?? guessed;
  const medFound = med.state === 'connected';
  const cgFound = cg.state === 'ready' || cg.state === 'loading';

  return (
    <>
      <PageHeader eyebrow="My AI" title="내 AI 연결하기" lead="내 PC에 내려받은 공개 AI를 이 사이트가 찾아 연결합니다. MedGemma 2와는 대화를 나누고, CellGemma로는 공식 예제 예측을 실행해 결과를 봅니다. 모든 계산은 내 PC에서 일어나며 이 사이트 서버로 전송되지 않습니다.">
        <div className="mt-6 max-w-3xl"><Callout tone="danger" title="교육·연구용입니다">두 모델의 출력은 진단·처방·치료 결정에 사용할 수 없습니다. 실제 환자·학생 정보는 입력하지 마세요.</Callout></div>
      </PageHeader>

      <section className="section">
        <div className="container-page max-w-5xl space-y-8">
          <div className="card space-y-4" id="scan">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl">내 PC에서 AI 찾기</h2>
              <button type="button" className="btn-gold" onClick={() => setScan((n) => n + 1)} data-testid="scan-button"><Radar aria-hidden className="h-4 w-4" />내 PC에서 AI 찾기</button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <button type="button" onClick={() => setTab('med')} className={`flex min-w-0 items-center gap-3 rounded-xl border-2 p-3 text-left ${tab === 'med' ? 'border-blue-brand' : 'border-cream-200 dark:border-navy-700'}`} data-testid="scan-med">
                <Stethoscope aria-hidden className="h-7 w-7 shrink-0 text-blue-brand dark:text-sky-300" />
                <span className="min-w-0"><b>MedGemma 2</b> · 대화형<br /><span className={`text-sm ${medFound ? 'font-semibold text-emerald-700 dark:text-emerald-300' : 'muted'}`}>{medFound ? `✓ 찾았어요 (${med.matchedModel})` : med.state === 'checking' ? '찾는 중…' : med.state === 'idle' ? '확인 전' : '찾지 못함 — 연결 방법 보기'}</span></span>
              </button>
              <button type="button" onClick={() => setTab('cell')} className={`flex min-w-0 items-center gap-3 rounded-xl border-2 p-3 text-left ${tab === 'cell' ? 'border-teal-brand' : 'border-cream-200 dark:border-navy-700'}`} data-testid="scan-cell">
                <Dna aria-hidden className="h-7 w-7 shrink-0 text-teal-brand dark:text-teal-300" />
                <span className="min-w-0"><b>CellGemma</b> · 비대화형 예측<br /><span className={`text-sm ${cgFound ? 'font-semibold text-emerald-700 dark:text-emerald-300' : 'muted'}`}>{cg.state === 'ready' ? '✓ 찾았어요 (준비 완료)' : cg.state === 'loading' ? '✓ 찾았어요 (모델 준비 중)' : cg.state === 'checking' ? '찾는 중…' : cg.state === 'idle' ? '확인 전' : '찾지 못함 — 온라인 데모 또는 연결 방법 보기'}</span></span>
              </button>
            </div>
            <div>
              <p className="text-sm font-medium">내 컴퓨터 운영체제 (명령어가 여기에 맞춰집니다)</p>
              <div role="radiogroup" aria-label="운영체제" className="mt-2 flex flex-wrap gap-2">
                {osOptions.map(({ id, label, Icon }) => (
                  <button key={id} type="button" role="radio" aria-checked={os === id} onClick={() => setEasy((s) => ({ ...s, os: id }))} className={`flex items-center gap-1.5 rounded-lg border-2 px-3 py-1.5 text-sm font-semibold ${os === id ? 'border-gold-500 bg-gold-300/25' : 'border-cream-200 dark:border-navy-700'}`} data-testid={`myai-os-${id}`}>
                    <Icon aria-hidden className="h-4 w-4" />{label}
                  </button>
                ))}
              </div>
            </div>
            <ul className="list-disc space-y-1 pl-5 text-xs muted">
              <li>이 사이트는 내 PC의 <b>127.0.0.1(내 컴퓨터 자신)</b>에서 켜진 AI 서버에만 연결을 시도합니다. 다른 컴퓨터나 인터넷 주소로는 보내지 않습니다.</li>
              <li>Chrome·Edge가 <b>“로컬 네트워크의 기기에 액세스하도록 허용하시겠습니까?”</b>라고 물으면 <b>허용</b>을 누르세요. Safari는 이 연결을 막을 수 있습니다.</li>
              <li>
                <label className="inline-flex items-center gap-1.5"><input type="checkbox" className="accent-gold-500" checked={settings.auto} onChange={(e) => setSettings({ auto: e.target.checked })} data-testid="auto-scan" />이 페이지를 열 때마다 자동으로 찾기</label>
                (한 번 연결에 성공하면 자동으로 켜집니다)
              </li>
            </ul>
          </div>

          <div role="tablist" aria-label="모델 선택" className="inline-flex rounded-xl border border-cream-200 p-1 dark:border-navy-700">
            <button role="tab" id="tab-med" aria-selected={tab === 'med'} aria-controls="panel-med" type="button" onClick={() => setTab('med')} className={`rounded-lg px-4 py-1.5 text-sm font-semibold ${tab === 'med' ? 'bg-blue-brand text-white' : ''}`} data-testid="tab-med">MedGemma 2 · 대화</button>
            <button role="tab" id="tab-cell" aria-selected={tab === 'cell'} aria-controls="panel-cell" type="button" onClick={() => setTab('cell')} className={`rounded-lg px-4 py-1.5 text-sm font-semibold ${tab === 'cell' ? 'bg-teal-brand text-white' : ''}`} data-testid="tab-cell">CellGemma · 예측</button>
          </div>

          {/* 두 패널을 모두 렌더링해 두어야 “AI 찾기”가 두 모델을 동시에 확인합니다. */}
          <div role="tabpanel" id="panel-med" aria-labelledby="tab-med" hidden={tab !== 'med'}>
            <MedGemmaChat os={os} origin={origin} status={med} setStatus={setMed} autoCheck={scan} />
          </div>
          <div role="tabpanel" id="panel-cell" aria-labelledby="tab-cell" hidden={tab !== 'cell'}>
            <CellGemmaPanel os={os} origin={origin} check={cg} setCheck={setCg} autoCheck={scan} />
          </div>

          <p className="text-sm muted">명령어 하나하나의 의미가 궁금하면 <Link to="/guides/medgemma-2-local" className="underline">MedGemma 2 자세한 로컬 가이드</Link>, 처음부터 설치하려면 <Link to="/start" className="underline">처음 시작하기</Link>를 보세요. 이 사이트를 내 PC에서 직접 실행해도(예: http://127.0.0.1:5173) 같은 방식으로 연결됩니다. 서버 명령의 사이트 주소는 지금 열린 주소로 자동으로 채워집니다.</p>
        </div>
      </section>
    </>
  );
}
