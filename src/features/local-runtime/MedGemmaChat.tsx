import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Link } from 'react-router-dom';
import { Loader2, PlugZap, Send, Square, Trash2, Bot, User, CheckCircle2, AlertOctagon, ServerCrash, Unplug } from 'lucide-react';
import { Callout, CodeBlock, CopyButton } from '@/components/ui';
import { IMPORT_ID, importCommand, serveCommand, type EasyOS } from '@/features/download-center/easyStart';
import {
  checkStatus, DEFAULT_DIRECT_URL, detectSensitive, isAllowedBaseUrl, modelParam, streamChat,
  type BackendChoice, type ChatMessage, type ConnectionState, type StatusResult,
} from './client';

const stateMeta: Record<ConnectionState, { label: string; cls: string; Icon: typeof PlugZap }> = {
  idle: { label: '아직 확인 전', cls: 'bg-cream-200 text-navy-900 dark:bg-navy-800 dark:text-cream-100', Icon: Unplug },
  checking: { label: '확인 중', cls: 'bg-sky-100 text-sky-900 dark:bg-sky-950 dark:text-sky-200', Icon: Loader2 },
  connected: { label: '연결 성공', cls: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200', Icon: CheckCircle2 },
  'model-mismatch': { label: '모델을 찾지 못함', cls: 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200', Icon: AlertOctagon },
  'server-error': { label: '서버 오류', cls: 'bg-rose-100 text-rose-900 dark:bg-rose-950 dark:text-rose-200', Icon: ServerCrash },
  unreachable: { label: '찾지 못함', cls: 'bg-cream-200 text-navy-900 dark:bg-navy-800 dark:text-cream-100', Icon: Unplug },
};

export function StatusBox({ state, label, message, Icon, cls, testId }: { state: string; label: string; message: string; Icon: typeof PlugZap; cls: string; testId: string }) {
  return (
    <div className={`flex items-start gap-3 rounded-xl p-4 ${cls}`} role="status" aria-live="polite" data-testid={testId} data-state={state}>
      <Icon aria-hidden className={`mt-0.5 h-5 w-5 shrink-0 ${state === 'checking' ? 'animate-spin' : ''}`} />
      <div className="min-w-0 text-sm"><p className="font-bold">{label}</p><p className="break-words">{message}</p></div>
    </div>
  );
}

export function MedGemmaChat({ os, origin, status, setStatus, autoCheck }: {
  os: EasyOS;
  origin: string | null;
  status: StatusResult;
  setStatus: (s: StatusResult) => void;
  autoCheck: number;
}) {
  const [baseUrl, setBaseUrl] = useState(DEFAULT_DIRECT_URL);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [streaming, setStreaming] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [backend, setBackend] = useState<BackendChoice>('auto');
  const [ack, setAck] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  const check = async () => {
    setStatus({ state: 'checking', message: '내 PC의 MedGemma 2 서버(127.0.0.1:9379)를 찾는 중…', models: [] });
    setStatus(await checkStatus(baseUrl));
  };

  useEffect(() => {
    if (autoCheck > 0) void check();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoCheck]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'nearest' });
  }, [messages, streaming]);

  const connected = status.state === 'connected' && !!status.matchedModel;
  const sensitive = detectSensitive(draft);
  const busy = streaming !== null;
  const canSend = connected && ack && !busy && draft.trim().length > 0 && sensitive.length === 0;

  const send = async () => {
    if (!canSend || !status.matchedModel) return;
    const next: ChatMessage[] = [...messages, { role: 'user', content: draft.trim() }];
    setMessages(next);
    setDraft('');
    setError(null);
    setStreaming('');
    const controller = new AbortController();
    abortRef.current = controller;
    let acc = '';
    try {
      await streamChat(baseUrl, modelParam(status.matchedModel, backend), next, (d) => {
        acc += d;
        setStreaming(acc);
      }, controller.signal);
      setMessages([...next, { role: 'assistant', content: acc || '(빈 응답)' }]);
    } catch (e) {
      const aborted = e instanceof DOMException && e.name === 'AbortError';
      if (acc) setMessages([...next, { role: 'assistant', content: `${acc}\n\n(중단됨)` }]);
      if (!aborted) setError(e instanceof Error ? e.message : '알 수 없는 오류');
    } finally {
      setStreaming(null);
      abortRef.current = null;
    }
  };

  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      void send();
    }
  };

  const meta = stateMeta[status.state];
  return (
    <div className="space-y-5" data-testid="medgemma-chat">
      <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-center">
        <StatusBox state={status.state} label={`MedGemma 2: ${meta.label}`} message={status.message} Icon={meta.Icon} cls={meta.cls} testId="connection-status" />
        <button type="button" className="btn-primary" onClick={check} disabled={status.state === 'checking' || !isAllowedBaseUrl(baseUrl)} data-testid="check-connection">
          <PlugZap aria-hidden className="h-4 w-4" />다시 확인
        </button>
      </div>

      {!connected && (
        <div className="card space-y-4" data-testid="medgemma-setup">
          <h3 className="text-lg">사이트와 연결하는 법 (처음 한 번)</h3>
          <ol className="space-y-4">
            <li>
              <p className="font-semibold">① 모델 내려받기</p>
              <p className="text-sm muted">아직이라면 <Link to="/start" className="underline">처음 시작하기 4단계</Link>를 먼저 끝내세요. (MedGemma 2 E4B 양자화 파일 약 4.69GB)</p>
            </li>
            <li>
              <p className="font-semibold">② 모델 등록하기 (한 번만)</p>
              <p className="text-sm muted">서버는 “등록(import)”된 모델만 사이트에 보여 줍니다. 이미 내려받은 파일을 재사용하므로 다시 받지 않습니다.</p>
              <div className="mt-2"><CodeBlock code={importCommand(os)} label="모델 등록" /></div>
              <p className="mt-1 text-xs muted">✅ “Successfully imported model” 이 보이면 성공. 이 사이트는 이름에 medgemma-2 가 들어간 모델을 찾습니다(등록 이름: {IMPORT_ID}).</p>
            </li>
            <li>
              <p className="font-semibold">③ 서버 켜기 (사용할 때마다)</p>
              <p className="text-sm muted">아래 명령은 <b>이 사이트({origin ?? '현재 주소'})만</b> 내 PC의 AI에 접근하도록 허용합니다. 서버는 내 컴퓨터(127.0.0.1)에서만 열리며 인터넷에 공개되지 않습니다.</p>
              <div className="mt-2"><CodeBlock code={serveCommand(os, origin)} label="서버 켜기 — 이 창은 닫지 말고 그대로 두세요" /></div>
              <p className="mt-1 text-xs muted">서버를 끄려면 그 창에서 Ctrl + C.</p>
            </li>
            <li>
              <p className="font-semibold">④ 위의 “다시 확인” 버튼</p>
              <p className="text-sm muted">Chrome·Edge가 <b>“로컬 네트워크의 기기에 액세스”</b> 허용 여부를 물으면 <b>허용</b>을 누르세요. 이 사이트가 내 PC의 AI와 대화하기 위해 필요합니다. Safari는 이 연결을 막을 수 있으니 Chrome 또는 Edge를 권장합니다.</p>
            </li>
          </ol>
          <details className="text-sm">
            <summary className="cursor-pointer font-semibold">고급: 서버 주소 바꾸기</summary>
            <label className="mt-2 block">서버 주소 (127.0.0.1 / localhost 만 허용)
              <input className="input mt-1 font-mono" value={baseUrl} onChange={(e) => setBaseUrl(e.target.value.trim())} aria-invalid={!isAllowedBaseUrl(baseUrl)} data-testid="local-url" />
            </label>
          </details>
        </div>
      )}

      <section aria-label="MedGemma 2와 대화" className={`card space-y-4 ${connected ? '' : 'opacity-60'}`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-lg">MedGemma 2와 대화하기 {connected ? <span className="text-sm font-normal muted">({status.matchedModel})</span> : <span className="text-sm font-normal muted">(연결 후 사용 가능)</span>}</h3>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <label className="flex items-center gap-1.5">실행 장치
              <select className="input w-auto py-1" value={backend} onChange={(e) => setBackend(e.target.value as BackendChoice)} disabled={busy} data-testid="chat-backend">
                <option value="auto">자동 (모델 기본값)</option>
                <option value="gpu">GPU</option>
                <option value="cpu">CPU</option>
              </select>
            </label>
            <button type="button" className="btn-outline px-2.5 py-1 text-xs" onClick={() => { setMessages([]); setError(null); }} disabled={busy || messages.length === 0} data-testid="chat-clear"><Trash2 aria-hidden className="h-3.5 w-3.5" />대화 지우기</button>
          </div>
        </div>

        <div className="max-h-[28rem] min-h-40 space-y-3 overflow-y-auto rounded-xl bg-cream-100/70 p-3 dark:bg-navy-900/60" aria-live="polite" data-testid="chat-log">
          {messages.length === 0 && streaming === null && (
            <p className="p-4 text-center text-sm muted">{connected ? '아래에 질문을 입력해 보세요. 예: “Explain how medical AI can be wrong, in simple terms.”' : '연결되면 여기에 대화가 표시됩니다.'}</p>
          )}
          {messages.map((m, i) => (
            <div key={i} className={`flex gap-2 ${m.role === 'user' ? 'justify-end' : ''}`} data-testid={`chat-${m.role}`}>
              {m.role === 'assistant' && <Bot aria-hidden className="mt-1 h-5 w-5 shrink-0 text-blue-brand dark:text-sky-300" />}
              <div className={`min-w-0 max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${m.role === 'user' ? 'bg-navy-900 text-cream-50 dark:bg-gold-400 dark:text-navy-900' : 'border border-blue-brand/30 bg-white dark:bg-navy-950'}`}>
                {m.role === 'assistant' && <p className="mb-1 text-[0.7rem] font-semibold text-blue-brand dark:text-sky-300">실제 로컬 모델 출력 · 교육·연구용 · 사실 확인 필요</p>}
                <p className="whitespace-pre-wrap break-words">{m.content}</p>
                {m.role === 'assistant' && <div className="mt-1 flex justify-end"><CopyButton text={m.content} /></div>}
              </div>
              {m.role === 'user' && <User aria-hidden className="mt-1 h-5 w-5 shrink-0" />}
            </div>
          ))}
          {streaming !== null && (
            <div className="flex gap-2" data-testid="chat-streaming">
              <Bot aria-hidden className="mt-1 h-5 w-5 shrink-0 text-blue-brand dark:text-sky-300" />
              <div className="min-w-0 max-w-[85%] rounded-2xl border border-blue-brand/30 bg-white px-4 py-2.5 text-sm dark:bg-navy-950">
                <p className="whitespace-pre-wrap break-words">{streaming || <span className="inline-flex items-center gap-2 muted"><Loader2 aria-hidden className="h-4 w-4 animate-spin" />생각하는 중… (첫 질문은 모델을 불러오느라 오래 걸릴 수 있습니다)</span>}</p>
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        {error && <p className="text-sm text-rose-700 dark:text-rose-300" role="alert" data-testid="chat-error">요청 실패: {error}</p>}
        {sensitive.length > 0 && <Callout tone="danger" title="개인정보로 보이는 내용이 있습니다">{sensitive.join(', ')} — 지우고 다시 입력하세요. 실제 환자·학생 정보는 입력하지 마세요.</Callout>}

        <label className="flex items-start gap-2 text-sm"><input type="checkbox" className="mt-1 accent-gold-500" checked={ack} onChange={(e) => setAck(e.target.checked)} disabled={!connected} data-testid="chat-ack" />답변은 진단·처방이 아닌 교육·연구용이며, 틀릴 수 있어 전문가 검증이 필요함을 이해했습니다.</label>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
          <label className="min-w-0 flex-1 text-sm font-medium"><span className="sr-only">질문</span>
            <textarea className="input min-h-20" value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={onKey} disabled={!connected} placeholder={connected ? '질문을 입력하고 Enter (줄바꿈은 Shift + Enter)' : '연결 후 입력할 수 있습니다'} data-testid="chat-input" />
          </label>
          {busy ? (
            <button type="button" className="btn-outline" onClick={() => abortRef.current?.abort()} data-testid="chat-stop"><Square aria-hidden className="h-4 w-4" />멈추기</button>
          ) : (
            <button type="button" className="btn-gold" onClick={() => void send()} disabled={!canSend} data-testid="chat-send"><Send aria-hidden className="h-4 w-4" />보내기</button>
          )}
        </div>
        <p className="text-xs muted">대화 내용은 이 브라우저 화면과 내 PC의 로컬 서버 사이에서만 오가며, 이 웹사이트 서버로 전송·저장되지 않습니다. 새로고침하면 대화가 사라집니다. 영어 질문이 가장 안정적입니다.</p>
      </section>
    </div>
  );
}
