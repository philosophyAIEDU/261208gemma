import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, AlertTriangle, XCircle, FlaskConical, Info } from 'lucide-react';
import { DEFAULT_INPUT, recommend, type Feasibility, type HardwareInput } from '@/features/hardware-checker/recommend';
import { Callout, PageHeader, SectionTitle } from '@/components/ui';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { STORAGE_KEYS } from '@/utils/storage';

const feasibilityMeta: Record<Feasibility, { label: string; cls: string; Icon: typeof CheckCircle2 }> = {
  recommended: { label: '권장 조건 충족 (실행 테스트 필요)', cls: 'text-emerald-700 dark:text-emerald-300', Icon: CheckCircle2 },
  'needs-test': { label: '공식 자료에 없는 조합 — 테스트 필요', cls: 'text-sky-700 dark:text-sky-300', Icon: FlaskConical },
  'possible-slow': { label: '권장 미만 — 시도 가능하나 느리거나 실패할 수 있음', cls: 'text-amber-700 dark:text-amber-300', Icon: AlertTriangle },
  'not-recommended': { label: '로컬 실행 비권장', cls: 'text-rose-700 dark:text-rose-300', Icon: XCircle },
};

function BrowserHints() {
  const [hints, setHints] = useState<string[] | null>(null);
  const read = () => {
    const out: string[] = [];
    const nav = navigator as Navigator & { deviceMemory?: number };
    out.push(nav.deviceMemory ? `navigator.deviceMemory: ${nav.deviceMemory}GB (개인정보 보호를 위해 최대 8GB 등으로 반올림·제한된 값)` : 'navigator.deviceMemory: 이 브라우저는 제공하지 않음');
    out.push(`논리 프로세서 수: ${navigator.hardwareConcurrency ?? '알 수 없음'}`);
    try {
      const gl = document.createElement('canvas').getContext('webgl');
      const ext = gl?.getExtension('WEBGL_debug_renderer_info');
      const r = gl && ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : null;
      out.push(r ? `그래픽 렌더러(브라우저 보고): ${r} — VRAM 용량은 알 수 없음` : '그래픽 정보: 브라우저가 제공하지 않음');
    } catch {
      out.push('그래픽 정보: 확인 실패');
    }
    setHints(out);
  };
  return (
    <div className="card">
      <h3 className="text-lg">브라우저가 알려주는 힌트 (참고용)</h3>
      <p className="mt-1 text-sm muted">웹 브라우저는 보안·개인정보 보호 때문에 정확한 전체 RAM이나 GPU VRAM을 알려주지 않습니다. 아래 값은 대략적인 힌트일 뿐이며 자동으로 입력되지 않습니다.</p>
      <button type="button" onClick={read} className="btn-outline mt-3 text-xs">힌트 읽기</button>
      {hints && <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">{hints.map((h) => <li key={h}>{h}</li>)}</ul>}
    </div>
  );
}

export default function HardwarePage() {
  const [input, setInput] = useLocalStorage<HardwareInput>(STORAGE_KEYS.hardware, DEFAULT_INPUT);
  const [submitted, setSubmitted] = useState(false);
  const result = useMemo(() => recommend(input), [input]);
  const set = <K extends keyof HardwareInput>(k: K, v: HardwareInput[K]) => setInput((p) => ({ ...p, [k]: v }));

  const num = (k: 'ramGB' | 'vramGB' | 'storageGB', label: string, hint: string) => (
    <label className="block text-sm font-medium">
      {label}
      <input type="number" min={0} max={2048} inputMode="numeric" value={input[k]} onChange={(e) => set(k, Math.max(0, Number(e.target.value) || 0))} className="input mt-1" aria-describedby={`${k}-hint`} data-testid={`input-${k}`} />
      <span id={`${k}-hint`} className="mt-1 block text-xs muted">{hint}</span>
    </label>
  );

  return (
    <>
      <PageHeader eyebrow="Hardware Check" title="내 PC 성능 확인" lead="사양을 입력하면 알맞은 모델, 파일 형식, 실행 프로그램을 추천합니다. 결과는 공식 안내 수치를 바탕으로 한 참고용이며, 실제 실행을 보장하지 않습니다." />
      <section className="section">
        <div className="container-page grid gap-8 lg:grid-cols-[1fr_1.2fr]">
          <form className="card space-y-4" onSubmit={(e) => { e.preventDefault(); setSubmitted(true); document.getElementById('hw-result')?.focus(); }} aria-label="컴퓨터 사양 입력">
            <label className="block text-sm font-medium">운영체제
              <select className="input mt-1" value={input.os} onChange={(e) => set('os', e.target.value as HardwareInput['os'])} data-testid="input-os">
                <option value="windows">Windows</option><option value="macos">macOS</option><option value="linux">Linux</option><option value="chromeos">ChromeOS</option><option value="other">기타</option>
              </select>
            </label>
            {num('ramGB', '시스템 RAM (GB)', 'Apple Silicon Mac은 “통합 메모리” 용량을 입력하세요.')}
            <label className="block text-sm font-medium">GPU 종류
              <select className="input mt-1" value={input.gpu} onChange={(e) => set('gpu', e.target.value as HardwareInput['gpu'])} data-testid="input-gpu">
                <option value="nvidia">NVIDIA (GeForce RTX 등)</option><option value="amd">AMD (Radeon)</option><option value="intel">Intel (내장/Arc)</option><option value="apple">Apple Silicon (M 시리즈)</option><option value="none">GPU 없음</option><option value="unknown">모르겠음</option>
              </select>
            </label>
            {num('vramGB', 'GPU VRAM (GB)', '예: RTX 4060 → 8. 내장 GPU나 Apple Silicon은 0으로 두세요.')}
            {num('storageGB', '사용 가능한 저장 공간 (GB)', '모델을 저장할 드라이브의 남은 용량')}
            <fieldset>
              <legend className="text-sm font-medium">실행 방식 선호</legend>
              <div className="mt-1 flex flex-wrap gap-3 text-sm">
                {([['local', '로컬 실행'], ['cloud', '클라우드 실행'], ['either', '상관없음']] as const).map(([v, l]) => (
                  <label key={v} className="flex items-center gap-1.5"><input type="radio" name="pref" checked={input.preference === v} onChange={() => set('preference', v)} className="accent-gold-500" />{l}</label>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend className="text-sm font-medium">AI 사용 경험</legend>
              <div className="mt-1 flex flex-wrap gap-3 text-sm">
                {([['beginner', '처음이에요'], ['some', '조금 써 봤어요'], ['developer', '개발 경험 있음']] as const).map(([v, l]) => (
                  <label key={v} className="flex items-center gap-1.5"><input type="radio" name="exp" checked={input.experience === v} onChange={() => set('experience', v)} className="accent-gold-500" />{l}</label>
                ))}
              </div>
            </fieldset>
            <button type="submit" className="btn-primary w-full" data-testid="hw-submit">추천 결과 보기</button>
            <p className="text-xs muted">입력값은 이 브라우저에만 저장됩니다.</p>
          </form>

          <div id="hw-result" tabIndex={-1} aria-live="polite" className="space-y-4 focus:outline-none" data-testid="hw-result">
            {!submitted ? (
              <div className="card text-sm muted">왼쪽에 사양을 입력하고 “추천 결과 보기”를 누르세요. (예시 기본값: Windows, RAM 16GB, RTX 4060 8GB)</div>
            ) : (
              <>
                <div className="card border-gold-400">
                  <p className="eyebrow">로컬 실행 가능성</p>
                  <p className="mt-2 text-lg font-semibold">{result.localSummary}</p>
                  {result.primary && (
                    <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-3">
                      <div><dt className="font-semibold">권장 모델</dt><dd data-testid="primary-model">{result.primary.modelName}</dd></div>
                      <div><dt className="font-semibold">파일 형식</dt><dd>{result.primary.fileFormat}</dd></div>
                      <div><dt className="font-semibold">실행 프로그램</dt><dd>{result.primary.runtime}</dd></div>
                    </dl>
                  )}
                </div>
                {result.warnings.map((w) => <Callout key={w} tone="warning">{w}</Callout>)}
                <h2 className="pt-2 text-xl">모델별 판정</h2>
                {result.assessments.map((a) => {
                  const m = feasibilityMeta[a.feasibility];
                  return (
                    <article key={a.variantId} className="card p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-base">{a.modelName}</h3>
                        <span className={`flex items-center gap-1 text-xs font-semibold ${m.cls}`}><m.Icon aria-hidden className="h-4 w-4" />{m.label}</span>
                      </div>
                      <p className="text-xs muted">{a.fileFormat} · {a.runtime}</p>
                      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">{a.reasons.map((r) => <li key={r}>{r}</li>)}</ul>
                      {a.guide && <Link to={a.guide.to} className="mt-2 inline-block text-sm underline">{a.guide.label} →</Link>}
                    </article>
                  );
                })}
                <div className="card p-4">
                  <h3 className="text-base">필요한 추가 준비</h3>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">{result.extraPrep.map((r) => <li key={r}>{r}</li>)}</ul>
                </div>
                <Callout tone="info" title="클라우드 대안">{result.cloudAlternative}</Callout>
                <div className="flex flex-wrap gap-2">{result.guides.map((g) => <Link key={g.to} to={g.to} className="btn-outline text-xs">{g.label}</Link>)}</div>
              </>
            )}
          </div>
        </div>
      </section>

      <section className="section bg-cream-50 dark:bg-navy-900/50">
        <div className="container-page">
          <SectionTitle eyebrow="How to check" title="내 컴퓨터 사양 직접 확인하는 법" />
          <div className="grid gap-4 md:grid-cols-3">
            <div className="card">
              <h3 className="text-lg">Windows</h3>
              <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm">
                <li><kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>Esc</kbd> 로 작업 관리자 열기</li>
                <li>“성능” 탭 → <b>메모리</b>: 전체 RAM 용량</li>
                <li>“성능” 탭 → <b>GPU</b>: 이름과 “전용 GPU 메모리”(= VRAM)</li>
                <li>파일 탐색기 → 내 PC: 드라이브 남은 용량</li>
              </ol>
            </div>
            <div className="card">
              <h3 className="text-lg">macOS</h3>
              <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm">
                <li>왼쪽 위 Apple 메뉴 → “이 Mac에 관하여”</li>
                <li><b>칩</b>(Apple M 시리즈 여부)과 <b>메모리</b>(통합 메모리) 확인</li>
                <li>“추가 정보” → “시스템 리포트” → 그래픽/디스플레이</li>
                <li>시스템 설정 → 일반 → 저장 공간</li>
              </ol>
            </div>
            <div className="card">
              <h3 className="text-lg">Linux</h3>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
                <li>RAM: <code>free -h</code></li>
                <li>NVIDIA GPU·VRAM: <code>nvidia-smi</code></li>
                <li>저장 공간: <code>df -h</code></li>
              </ul>
            </div>
          </div>
          <div className="mt-6"><BrowserHints /></div>
          <p className="mt-4 flex gap-2 text-sm muted"><Info aria-hidden className="mt-0.5 h-4 w-4 shrink-0" />판정 기준: MedGemma 2는 공식 메모리 안내(E4B 양자화 4~5GB·권장 12GB, E4B 16비트 18GB·권장 24GB, 26B 58GB·권장 80GB). CellGemma는 공식 사양 미확인으로 “권장”을 표시하지 않습니다.</p>
        </div>
      </section>
    </>
  );
}
