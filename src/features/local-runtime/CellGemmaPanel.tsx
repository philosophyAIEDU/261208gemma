import { useEffect, useRef, useState } from 'react';
import { Loader2, PlugZap, Play, Square, CheckCircle2, AlertOctagon, ServerCrash, Unplug, Globe, ArrowUp, ArrowDown } from 'lucide-react';
import { Callout, CodeBlock, ExternalLink } from '@/components/ui';
import {
  cellgemma4bitCommand, cellgemmaBridgeDownloadCommand, cellgemmaInstallCommand, cellgemmaRemoveCommand, cellgemmaRunCommand, type EasyOS,
} from '@/features/download-center/easyStart';
import { checkBridge, runBridgePreset, type BridgeCheck, type BridgeState, type PredictResult } from './cellgemmaBridge';
import { StatusBox } from './MedGemmaChat';

export const CELLGEMMA_SPACE_URL = 'https://huggingface.co/spaces/google/cellgemma';
export const CELLGEMMA_SPACE_EMBED = 'https://google-cellgemma.hf.space';
export const CELLGEMMA_COLAB = 'https://colab.research.google.com/github/google-gemma/docs/blob/main/docs/notebooks/cellgemma-inference.ipynb';

const bridgeMeta: Record<BridgeState, { label: string; cls: string; Icon: typeof PlugZap }> = {
  idle: { label: '아직 확인 전', cls: 'bg-cream-200 text-navy-900 dark:bg-navy-800 dark:text-cream-100', Icon: Unplug },
  checking: { label: '확인 중', cls: 'bg-sky-100 text-sky-900 dark:bg-sky-950 dark:text-sky-200', Icon: Loader2 },
  ready: { label: '연결 성공', cls: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200', Icon: CheckCircle2 },
  loading: { label: '모델 준비 중', cls: 'bg-sky-100 text-sky-900 dark:bg-sky-950 dark:text-sky-200', Icon: Loader2 },
  error: { label: '오류', cls: 'bg-rose-100 text-rose-900 dark:bg-rose-950 dark:text-rose-200', Icon: ServerCrash },
  unreachable: { label: '찾지 못함', cls: 'bg-cream-200 text-navy-900 dark:bg-navy-800 dark:text-cream-100', Icon: Unplug },
  'not-bridge': { label: '다른 프로그램', cls: 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200', Icon: AlertOctagon },
};

function OfficialDemo() {
  const [show, setShow] = useState(false);
  return (
    <div className="card space-y-3" data-testid="cellgemma-demo">
      <h3 className="flex items-center gap-2 text-lg"><Globe aria-hidden className="h-5 w-5 text-gold-500" />방법 1: 설치 없이 — 공식 온라인 데모 (권장)</h3>
      <p className="text-sm">Google이 Hugging Face에 공개한 <b>공식 CellGemma 데모</b>입니다. 실제 CellGemma가 Google 측 GPU에서 실행되며, 약물·유전자 녹다운 예측을 화면에서 바로 해 볼 수 있습니다. 내 PC 사양과 상관없습니다.</p>
      {!show ? (
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn-gold" onClick={() => setShow(true)} data-testid="cellgemma-demo-load"><Play aria-hidden className="h-4 w-4" />이 페이지에서 공식 데모 열기</button>
          <ExternalLink href={CELLGEMMA_SPACE_URL}>Hugging Face에서 새 창으로 열기</ExternalLink>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-cream-200 dark:border-navy-700">
          <iframe src={CELLGEMMA_SPACE_EMBED} title="CellGemma 공식 데모 (Hugging Face Space)" className="h-[780px] w-full bg-white" loading="lazy" referrerPolicy="no-referrer" sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-downloads" data-testid="cellgemma-demo-frame" />
        </div>
      )}
      <ul className="list-disc space-y-1 pl-5 text-xs muted">
        <li>“열기”를 누르기 전에는 외부(Hugging Face) 페이지를 불러오지 않습니다. 열면 Hugging Face의 이용약관·개인정보 정책이 적용됩니다.</li>
        <li>이 데모는 공유 GPU(ZeroGPU)를 사용해 <b>사용량 제한·대기</b>가 있을 수 있습니다. 화면이 멈추면 “새 창으로 열기”를 이용하고, Hugging Face에 로그인하면 사용량이 늘어날 수 있습니다.</li>
        <li>코드를 직접 실행해 보고 싶다면 <ExternalLink href={CELLGEMMA_COLAB}>공식 Colab 노트북</ExternalLink>을 이용하세요.</li>
      </ul>
    </div>
  );
}

function ResultView({ r }: { r: PredictResult }) {
  const max = Math.max(...r.top_lfc.map((x) => Math.abs(x.lfc)), 1e-9);
  return (
    <div className="space-y-4 rounded-xl border-2 border-teal-brand/50 p-4" data-testid="cellgemma-result">
      <p className="text-xs font-semibold text-teal-brand dark:text-teal-300">실제 CellGemma 출력 (내 PC) · 연구·교육용 · 실험 검증 전에는 가설일 뿐이며 임상에 사용할 수 없습니다</p>
      <p className="text-sm">데이터셋 <b>{r.dataset}</b> · 대조군 세포 #{r.cell_index} · 생성 길이 {r.max_new_tokens} · 소요 {r.elapsed_seconds}초 · 증가 예측 {r.n_up}개 / 감소 예측 {r.n_down}개</p>
      {r.top_lfc.length > 0 && (
        <div>
          <h4 className="font-semibold">변화가 큰 유전자 (2단계 ExpressionDecoder가 계산한 log-fold change 상위)</h4>
          <ul className="mt-2 space-y-1">
            {r.top_lfc.map((g) => (
              <li key={g.gene} className="grid grid-cols-[6rem_1fr_4.5rem] items-center gap-2 text-sm">
                <span className="font-mono">{g.gene}</span>
                <span className="h-3 rounded bg-cream-200 dark:bg-navy-800"><span className={`block h-3 rounded ${g.lfc >= 0 ? 'bg-[var(--chart-1)]' : 'bg-[var(--chart-2)]'}`} style={{ width: `${(Math.abs(g.lfc) / max) * 100}%` }} /></span>
                <span className="text-right font-mono">{g.lfc > 0 ? '+' : ''}{g.lfc.toFixed(3)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        <div><h4 className="flex items-center gap-1 font-semibold"><ArrowUp aria-hidden className="h-4 w-4" />증가 예측 (순위순, 최대 50)</h4><p className="mt-1 break-words font-mono text-xs">{r.up.join(' ') || '(없음)'}</p></div>
        <div><h4 className="flex items-center gap-1 font-semibold"><ArrowDown aria-hidden className="h-4 w-4" />감소 예측 (순위순, 최대 50)</h4><p className="mt-1 break-words font-mono text-xs">{r.down.join(' ') || '(없음)'}</p></div>
      </div>
      <details><summary className="cursor-pointer text-sm font-semibold">모델 원문 출력 보기 (+GENE / -GENE)</summary><pre className="mt-2 max-h-60 overflow-auto whitespace-pre-wrap break-words rounded-lg bg-navy-950 p-3 font-mono text-xs text-cream-100">{r.raw_output}</pre></details>
    </div>
  );
}

export function CellGemmaPanel({ os, origin, check, setCheck, autoCheck }: {
  os: EasyOS;
  origin: string | null;
  check: BridgeCheck;
  setCheck: (c: BridgeCheck) => void;
  autoCheck: number;
}) {
  const [consent, setConsent] = useState(false);
  const [fourBit, setFourBit] = useState(false);
  const [preset, setPreset] = useState('tahoe-panobinostat');
  const [cell, setCell] = useState(0);
  const [tokens, setTokens] = useState(1024);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<PredictResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const doCheck = async () => {
    setCheck({ state: 'checking', message: '내 PC의 CellGemma 브리지(127.0.0.1:9380)를 찾는 중…' });
    setCheck(await checkBridge());
  };
  useEffect(() => {
    if (autoCheck > 0) void doCheck();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoCheck]);

  // 모델 준비 중이면 5초마다 상태를 다시 확인합니다(실제 응답만 반영).
  useEffect(() => {
    if (check.state !== 'loading') return;
    const t = setTimeout(() => void checkBridge().then(setCheck), 5000);
    return () => clearTimeout(t);
  }, [check, setCheck]);

  const presets = check.health?.presets ?? [];
  const current = presets.find((p) => p.id === preset);
  const maxCell = Math.max((current?.n_cells ?? 1) - 1, 0);

  const run = async () => {
    setRunning(true);
    setError(null);
    setResult(null);
    const c = new AbortController();
    abortRef.current = c;
    try {
      setResult(await runBridgePreset(preset, Math.min(Math.max(cell, 0), maxCell), tokens, c.signal));
    } catch (e) {
      const aborted = e instanceof DOMException && e.name === 'AbortError';
      setError(aborted ? '화면에서 결과 기다리기를 멈췄습니다. (내 PC에서는 계산이 끝날 때까지 계속될 수 있습니다)' : e instanceof Error ? e.message : '알 수 없는 오류');
    } finally {
      setRunning(false);
      abortRef.current = null;
    }
  };

  const meta = bridgeMeta[check.state];
  return (
    <div className="space-y-5" data-testid="cellgemma-panel">
      <Callout tone="info" title="CellGemma는 대화형 AI가 아닙니다">
        공식 모델 카드에 따르면 CellGemma는 <b>“세포의 기본 유전자 발현 + 교란(약물·유전자 녹다운)”</b>을 정해진 형식으로 입력받아, <b>변화할 유전자 순위 목록(+GENE / −GENE)</b>을 출력합니다. 자유로운 질문·대화는 지원하지 않으므로 이 사이트도 채팅 창 대신 <b>공식 예제 실행 화면</b>을 제공합니다.
      </Callout>

      <OfficialDemo />

      <div className="card space-y-4" data-testid="cellgemma-local">
        <h3 className="text-lg">방법 2: 내 PC에서 실행하고 이 사이트에서 결과 보기 (고급)</h3>
        <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-center">
          <StatusBox state={check.state} label={`CellGemma: ${meta.label}`} message={check.message} Icon={meta.Icon} cls={meta.cls} testId="cellgemma-status" />
          <button type="button" className="btn-primary" onClick={() => void doCheck()} disabled={check.state === 'checking'} data-testid="cellgemma-check"><PlugZap aria-hidden className="h-4 w-4" />다시 확인</button>
        </div>

        {check.state === 'ready' ? (
          <div className="space-y-3" data-testid="cellgemma-run-form">
            <div className="grid gap-3 sm:grid-cols-3">
              <label className="text-sm font-medium sm:col-span-3">공식 예제 선택
                <select className="input mt-1" value={preset} onChange={(e) => { setPreset(e.target.value); setCell(0); }} disabled={running} data-testid="cellgemma-preset">
                  {presets.map((p) => <option key={p.id} value={p.id} disabled={!p.available}>{p.label}{p.available ? '' : ' (데이터 없음)'}</option>)}
                </select>
              </label>
              <label className="text-sm font-medium">대조군 세포 번호 (0~{maxCell})
                <input type="number" className="input mt-1" min={0} max={maxCell} value={cell} onChange={(e) => setCell(Number(e.target.value) || 0)} disabled={running} data-testid="cellgemma-cell" />
              </label>
              <label className="text-sm font-medium sm:col-span-2">생성 길이
                <select className="input mt-1" value={tokens} onChange={(e) => setTokens(Number(e.target.value))} disabled={running} data-testid="cellgemma-tokens">
                  <option value={1024}>1024 — 빠른 체험 (공식 평가 설정과 다름)</option>
                  <option value={8192}>8192 — 공식 권장 설정 (오래 걸림)</option>
                </select>
              </label>
            </div>
            <p className="text-xs muted">입력 프롬프트는 브리지가 공식 모델 카드 예제 코드와 똑같이 만듭니다(공식 예제 대조군 세포 + 공식 서문 + 공식 예제 교란). 이 화면에서 임의의 약물·유전자를 입력하는 기능은 제공하지 않습니다.</p>
            <div className="flex flex-wrap gap-2">
              {running ? (
                <>
                  <button type="button" className="btn-gold" disabled><Loader2 aria-hidden className="h-4 w-4 animate-spin" />내 PC에서 계산 중… (수십 초~수 분)</button>
                  <button type="button" className="btn-outline" onClick={() => abortRef.current?.abort()}><Square aria-hidden className="h-4 w-4" />기다리기 멈추기</button>
                </>
              ) : (
                <button type="button" className="btn-gold" onClick={() => void run()} disabled={!current?.available} data-testid="cellgemma-run"><Play aria-hidden className="h-4 w-4" />예측 실행</button>
              )}
            </div>
            {error && <p className="text-sm text-rose-700 dark:text-rose-300" role="alert">실행 실패: {error}</p>}
            {result && <ResultView r={result} />}
          </div>
        ) : (
          <div className="space-y-4" data-testid="cellgemma-setup">
            <Callout tone="warning" title="시작 전에 꼭 확인하세요">
              <ul className="list-disc space-y-1 pl-5">
                <li><b>다운로드 용량</b>: 모델 가중치 약 <b>15.5GB</b>(공식 저장소 파일 3개 합계) + 예제 데이터·도구 약 0.14GB. 처음 실행할 때 자동으로 내려받습니다.</li>
                <li><b>필요 사양</b>: 공식 문서 기준 bfloat16 실행에 <b>GPU 메모리 약 18GB</b>(NVIDIA). 16GB GPU는 4비트 옵션으로 실행할 수 있으나 공식 문서상 <b>정확도 미검증</b> 데모용입니다. GPU 없이 CPU로는 매우 느리며, Mac 실행은 공식 확인되지 않았습니다.</li>
                <li><b>계정</b>: CellGemma 저장소는 접근 승인이 필요 없는 공개 모델(Apache 2.0)이라 로그인 없이 받을 수 있습니다.</li>
                <li>사양이 부족하면 위의 <b>방법 1(공식 온라인 데모)</b>을 이용하세요.</li>
              </ul>
            </Callout>
            <label className="flex items-start gap-2 text-sm"><input type="checkbox" className="mt-1 accent-gold-500" checked={consent} onChange={(e) => setConsent(e.target.checked)} data-testid="cellgemma-consent" />약 15.5GB를 내려받는다는 것과 필요 사양을 확인했습니다. 설치 명령을 보여 주세요.</label>
            {consent && (
              <ol className="space-y-4">
                <li>
                  <p className="font-semibold">① 프로그램 설치 (한 번만)</p>
                  <p className="text-sm muted">PowerShell/터미널 여는 법은 <a href="/start#step-prepare" className="underline">처음 시작하기 준비 단계</a>를 참고하세요. NVIDIA GPU를 쓰려면 <ExternalLink href="https://pytorch.org/get-started/locally/">PyTorch 공식 설치 안내</ExternalLink>에서 내 CUDA 버전에 맞는 torch 설치 명령을 확인해 같은 가상환경에 설치하세요(기본 설치는 CPU 전용일 수 있습니다).</p>
                  <div className="mt-2"><CodeBlock code={cellgemmaInstallCommand(os)} label="CellGemma 실행 환경 설치" /></div>
                  <label className="mt-2 flex items-center gap-2 text-sm"><input type="checkbox" className="accent-gold-500" checked={fourBit} onChange={(e) => setFourBit(e.target.checked)} />GPU 메모리가 16GB라서 4비트로 실행할래요 (bitsandbytes 추가 설치 필요)</label>
                  {fourBit && <div className="mt-2"><CodeBlock code={cellgemma4bitCommand(os)} label="4비트 실행용 추가 설치" /></div>}
                </li>
                <li>
                  <p className="font-semibold">② 연결 프로그램(브리지) 내려받기</p>
                  <p className="text-sm muted">이 사이트가 제공하는 작은 Python 파일입니다. 공식 모델 카드의 예제 코드로 모델을 실행하고, 내 컴퓨터(127.0.0.1)에서만, 이 사이트에서 온 요청만 받습니다. <a href="/tools/cellgemma_bridge.py" className="underline" target="_blank" rel="noopener noreferrer">코드 직접 보기</a></p>
                  <div className="mt-2"><CodeBlock code={cellgemmaBridgeDownloadCommand(os, origin)} label="브리지 내려받기" /></div>
                </li>
                <li>
                  <p className="font-semibold">③ 브리지 실행 (사용할 때마다)</p>
                  <div className="mt-2"><CodeBlock code={cellgemmaRunCommand(os, origin, fourBit)} label="브리지 실행 — 이 창은 닫지 마세요" /></div>
                  <p className="mt-1 text-xs muted">처음에는 모델(약 15.5GB)을 내려받느라 오래 걸립니다. 위의 “다시 확인”을 누르면 실제 준비 상태가 표시되고, 준비 중에는 5초마다 자동으로 다시 확인합니다. 끄려면 그 창에서 Ctrl + C.</p>
                </li>
                <li>
                  <p className="font-semibold">④ “다시 확인” → 연결 성공 후 예측 실행</p>
                  <p className="text-sm muted">브라우저가 “로컬 네트워크 접근”을 물으면 허용하세요. Chrome 또는 Edge를 권장합니다.</p>
                </li>
              </ol>
            )}
            <details className="text-sm"><summary className="cursor-pointer font-semibold">다 쓰고 지우려면</summary>
              <p className="mt-2 muted">실습 폴더를 지운 뒤, 모델 파일이 남아 있는 Hugging Face 캐시는 <code>hf cache scan</code>으로 확인해 정리하세요.</p>
              <div className="mt-2"><CodeBlock code={cellgemmaRemoveCommand(os)} label="CellGemma 실습 폴더 삭제" /></div>
            </details>
          </div>
        )}
        <p className="text-xs muted">구현 상태: 브리지의 보안·입력 검증은 자동 테스트했고, 모델 실행 코드는 공식 모델 카드 예제를 그대로 사용했습니다. 다만 개발 환경에 GPU가 없어 <b>실제 CellGemma 실행은 테스트하지 못했습니다</b>.</p>
      </div>
    </div>
  );
}
