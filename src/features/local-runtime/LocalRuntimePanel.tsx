import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { Loader2, PlugZap, Unplug, AlertOctagon, CheckCircle2, ServerCrash, ShieldCheck } from 'lucide-react';
import { Callout, CodeBlock } from '@/components/ui';
import { checkStatus, DEFAULT_DIRECT_URL, detectSensitive, isAllowedBaseUrl, PROXY_URL, sendChat, type ConnectionState, type StatusResult } from './client';

const stateMeta: Record<ConnectionState, { label: string; cls: string; Icon: typeof PlugZap }> = {
  idle: { label: '연결되지 않음', cls: 'bg-cream-200 text-navy-900 dark:bg-navy-800 dark:text-cream-100', Icon: Unplug },
  checking: { label: '연결 확인 중', cls: 'bg-sky-100 text-sky-900 dark:bg-sky-950 dark:text-sky-200', Icon: Loader2 },
  connected: { label: '연결 성공', cls: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200', Icon: CheckCircle2 },
  'model-mismatch': { label: '모델 불일치', cls: 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200', Icon: AlertOctagon },
  'server-error': { label: '서버 오류', cls: 'bg-rose-100 text-rose-900 dark:bg-rose-950 dark:text-rose-200', Icon: ServerCrash },
  unreachable: { label: '연결되지 않음', cls: 'bg-cream-200 text-navy-900 dark:bg-navy-800 dark:text-cream-100', Icon: Unplug },
};

export function MedGemmaLocalPanel() {
  const [isLocalSite, setIsLocalSite] = useState<boolean | null>(null);
  const [baseUrl, setBaseUrl] = useState(DEFAULT_DIRECT_URL);
  const [status, setStatus] = useState<StatusResult>({ state: 'idle', message: '아직 연결을 확인하지 않았습니다.', models: [] });
  const [prompt, setPrompt] = useState('Explain the limitations of medical AI for educational purposes.');
  const [output, setOutput] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ack, setAck] = useState(false);

  useEffect(() => {
    const local = ['localhost', '127.0.0.1'].includes(window.location.hostname);
    setIsLocalSite(local);
    if (local) setBaseUrl(PROXY_URL);
  }, []);

  const check = async () => {
    setStatus({ state: 'checking', message: '서버 응답을 기다리는 중…', models: [] });
    setOutput(null);
    setStatus(await checkStatus(baseUrl));
  };

  const sensitive = detectSensitive(prompt);
  const send = async () => {
    if (status.state !== 'connected' || !status.matchedModel) return;
    setBusy(true);
    setError(null);
    setOutput(null);
    try {
      setOutput(await sendChat(baseUrl, status.matchedModel, prompt));
    } catch (e) {
      setError(e instanceof Error ? e.message : '알 수 없는 오류');
    } finally {
      setBusy(false);
    }
  };

  const meta = stateMeta[status.state];
  return (
    <div className="space-y-5" data-testid="local-panel">
      {isLocalSite === false && (
        <Callout tone="warning" title="배포된 웹사이트(HTTPS)에서는 연결이 차단될 수 있습니다">
          <p>인터넷에 배포된 사이트가 내 PC의 127.0.0.1 서버에 접속하려 하면 브라우저가 다음 이유로 막을 수 있습니다.</p>
          <ul className="mt-1 list-disc pl-5">
            <li><b>CORS</b>: LiteRT-LM 서버가 다른 출처의 요청을 허용하는지 공식 문서에서 확인하지 못했습니다.</li>
            <li><b>로컬 네트워크 접근 제한</b>: 최신 브라우저는 공개 웹사이트의 로컬 기기 접근을 차단하거나 권한을 묻습니다.</li>
          </ul>
          <p className="mt-1">보안 기능을 끄지 마세요. 대신 이 사이트를 <b>내 PC에서 직접 실행</b>하면 /local-llm 프록시를 통해 안전하게 연결됩니다(아래 안내).</p>
        </Callout>
      )}
      {isLocalSite && <Callout tone="info" title="로컬에서 실행 중인 사이트입니다">/local-llm 경로가 개발 서버 프록시를 통해 127.0.0.1:9379 로 전달됩니다. 브라우저 입장에서는 같은 출처 요청이라 CORS 문제가 없습니다.</Callout>}

      <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
        <label className="text-sm font-medium">서버 주소 (127.0.0.1 / localhost / {PROXY_URL} 만 허용)
          <input className="input mt-1 font-mono" value={baseUrl} onChange={(e) => setBaseUrl(e.target.value.trim())} aria-invalid={!isAllowedBaseUrl(baseUrl)} data-testid="local-url" />
        </label>
        <button type="button" className="btn-primary" onClick={check} disabled={status.state === 'checking' || !isAllowedBaseUrl(baseUrl)} data-testid="check-connection">
          <PlugZap aria-hidden className="h-4 w-4" />연결 상태 확인
        </button>
      </div>

      <div className={`flex items-start gap-3 rounded-xl p-4 ${meta.cls}`} role="status" aria-live="polite" data-testid="connection-status" data-state={status.state}>
        <meta.Icon aria-hidden className={`mt-0.5 h-5 w-5 shrink-0 ${status.state === 'checking' ? 'animate-spin' : ''}`} />
        <div className="text-sm"><p className="font-bold">{meta.label}</p><p>{status.message}</p></div>
      </div>

      <fieldset disabled={status.state !== 'connected'} className="card space-y-3 disabled:opacity-60">
        <legend className="px-1 text-sm font-semibold">로컬 MedGemma 2에 교육용 질문 보내기 {status.state !== 'connected' && '(연결 성공 후 사용 가능)'}</legend>
        <textarea className="input min-h-28" value={prompt} onChange={(e) => setPrompt(e.target.value)} aria-describedby="prompt-help" />
        <p id="prompt-help" className="text-xs muted">가상 사례나 일반 개념 질문만 입력하세요. 실제 환자·학생 정보, 비공개 연구자료는 입력하지 마세요.</p>
        {sensitive.length > 0 && <Callout tone="danger" title="개인정보로 보이는 내용이 있습니다">{sensitive.join(', ')} — 지우고 다시 입력하세요.</Callout>}
        <label className="flex items-start gap-2 text-sm"><input type="checkbox" className="mt-1 accent-gold-500" checked={ack} onChange={(e) => setAck(e.target.checked)} />출력이 진단·처방이 아닌 교육·연구용이며, 전문가 검증이 필요함을 이해했습니다.</label>
        <button type="button" className="btn-gold" onClick={send} disabled={busy || !ack || sensitive.length > 0 || !prompt.trim()}>
          {busy && <Loader2 aria-hidden className="h-4 w-4 animate-spin" />}질문 보내기
        </button>
        {error && <p className="text-sm text-rose-700 dark:text-rose-300" role="alert">요청 실패: {error}</p>}
        {output && (
          <div className="rounded-xl border-2 border-blue-brand/40 p-4">
            <p className="mb-2 text-xs font-semibold text-blue-brand dark:text-sky-300">실제 로컬 모델 출력 ({status.matchedModel}) — 교육·연구용, 사실 여부는 반드시 검증하세요</p>
            <p className="whitespace-pre-wrap text-sm">{output}</p>
          </div>
        )}
      </fieldset>

      <div className="card space-y-3">
        <h4 className="flex items-center gap-2 text-lg"><ShieldCheck aria-hidden className="h-5 w-5 text-gold-500" />연결 준비 순서</h4>
        <ol className="list-decimal space-y-2 pl-5 text-sm">
          <li><Link className="underline" to="/guides/medgemma-2-local">로컬 실행 가이드</Link> 1~7단계로 모델을 한 번 실행해 내려받습니다.</li>
          <li>새 터미널에서 loopback 주소로 서버를 실행합니다 (기본 host가 0.0.0.0일 수 있으므로 반드시 지정):
            <div className="mt-2"><CodeBlock code="litert-lm serve --host 127.0.0.1 --port 9379" label="터미널" /></div>
          </li>
          <li>이 사이트를 내 PC에서 실행합니다 (Node.js 20 이상 필요):
            <div className="mt-2"><CodeBlock code={'git clone <이 사이트의 GitHub 저장소 주소>\ncd philosophy-open-ai-lab\nnpm install\nnpm run dev'} label="터미널" /></div>
          </li>
          <li>브라우저에서 http://127.0.0.1:5173/lab#mode-c 를 열고 주소를 <code>/local-llm</code> 으로 둔 채 “연결 상태 확인”을 누릅니다.</li>
        </ol>
        <p className="text-xs muted">구현 상태: 연결 점검과 요청 코드는 가짜 서버(모의 응답)로 자동 테스트했습니다. 실제 LiteRT-LM 서버 + MedGemma 2 조합의 연결은 개발 환경에 지원 하드웨어가 없어 <b>테스트하지 못했습니다</b>. /v1/models 응답의 모델 ID 형식이 다르면 “모델 불일치”로 표시될 수 있습니다.</p>
      </div>
    </div>
  );
}

export function CellGemmaLocalInfo() {
  return (
    <div className="space-y-3 text-sm">
      <p>CellGemma는 비대화형 모델이라 채팅 API(OpenAI 호환 서버)로 연결하지 않습니다. 공식 Python 코드로 직접 실행하는 방식이 맞습니다.</p>
      <ol className="list-decimal space-y-1 pl-5">
        <li>Python 가상환경에서 공식 모델 카드의 패키지를 설치합니다.</li>
        <li>공식 모델 카드의 예제 코드로 모델·토크나이저·MLP 디코더를 불러옵니다.</li>
        <li>공식 예제 데이터(모델 카드·기술 보고서에서 안내하는 공개 데이터셋)를 입력 형식으로 변환해 실행합니다.</li>
        <li>결과(순위 목록, log-fold change)를 Jupyter 노트북에서 표·그래프로 확인합니다.</li>
      </ol>
      <p className="muted">이 사이트는 CellGemma를 웹 화면에 연결하는 로컬 서비스를 제공하지 않습니다. 입력 형식이 모델·데이터셋마다 정해져 있어, 임의의 웹 입력 화면은 잘못된 사용을 유도할 수 있기 때문입니다. 단계별 명령어는 <Link className="underline" to="/download?model=cellgemma-e4b&method=cli">다운로드 센터</Link>를 참고하세요.</p>
    </div>
  );
}
