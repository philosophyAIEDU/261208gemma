import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ExternalLink as ExtIcon, BookOpen, ShieldAlert, Monitor, Apple, Terminal, Cloud, Smartphone } from 'lucide-react';
import { getAllVariants } from '@/data/models';
import type { AIModel, DownloadMethod, DownloadOption, ModelVariant, Platform } from '@/types/model';
import { Callout, CopyButton, ExternalLink, StatusBadge } from '@/components/ui';
import { CommandStepCard } from '@/components/CommandGuide';

const platforms: { id: Platform; label: string; Icon: typeof Monitor }[] = [
  { id: 'windows', label: 'Windows', Icon: Monitor },
  { id: 'macos', label: 'macOS', Icon: Apple },
  { id: 'linux', label: 'Linux', Icon: Terminal },
  { id: 'colab', label: 'Google Colab', Icon: Cloud },
  { id: 'mobile', label: '모바일 기기', Icon: Smartphone },
];

const methods: { id: DownloadMethod; label: string; desc: string }[] = [
  { id: 'repository', label: '공식 모델 저장소에서 다운로드', desc: '웹 브라우저로 Hugging Face 저장소를 열어 약관·파일을 확인' },
  { id: 'cli', label: '공식 CLI를 활용한 다운로드', desc: 'hf download 명령으로 파일 받기' },
  { id: 'colab', label: '공식 Colab에서 실행', desc: '설치 없이 클라우드에서 실행' },
  { id: 'runtime', label: '공식 런타임을 활용한 실행', desc: 'LiteRT-LM 등 실행 프로그램이 받기와 실행을 함께 처리' },
];

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <section className="card" aria-labelledby={`dl-step-${n}`}>
      <h2 id={`dl-step-${n}`} className="mb-4 flex items-center gap-3 text-xl">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gold-400 text-sm text-navy-900">{n}</span>
        {title}
      </h2>
      {children}
    </section>
  );
}

function choiceCls(active: boolean, disabled = false) {
  return `rounded-xl border-2 p-3 text-left text-sm transition-colors ${disabled ? 'cursor-not-allowed opacity-40' : ''} ${active ? 'border-gold-500 bg-gold-300/20' : 'border-cream-200 hover:border-gold-400 dark:border-navy-700'}`;
}

export function buildInstallScript(option: DownloadOption, shell: 'bash' | 'powershell'): string {
  return option.steps
    .flatMap((s) => {
      const c = s.commands.find((x) => x.shell === shell) ?? s.commands.find((x) => x.shell === 'any');
      return c ? [`# ${s.title}`, c.code] : [];
    })
    .join('\n');
}

export function VariantSummaryCard({ model, variant, options }: { model: AIModel; variant: ModelVariant; options: DownloadOption[] }) {
  const repoOption = options.find((o) => o.action.kind === 'open-official-page');
  const guideOption = options.find((o) => o.steps.length > 0);
  const rows: [string, React.ReactNode][] = [
    ['모델명', variant.name],
    ['공식 제공자', model.developer],
    ['버전(저장소 ID)', variant.repoId ?? '미확인'],
    ['모델 파일 형식', <span className="font-mono text-xs">{variant.fileFormat} · {variant.precision}</span>],
    ['다운로드 크기', <>{variant.downloadSize.label} <StatusBadge status={variant.downloadSize.status} /></>],
    ['권장 RAM', <>{variant.recommendedRam.label} <StatusBadge status={variant.recommendedRam.status} /></>],
    ['권장 VRAM', <>{variant.recommendedVram.label} <StatusBadge status={variant.recommendedVram.status} /></>],
    ['실행 프로그램', variant.runtimes.join(', ')],
    ['라이선스', <>{model.license.name} <StatusBadge status={model.license.status} /></>],
  ];
  return (
    <article className="card" aria-label={`${variant.name} 모델 카드`} data-testid={`variant-card-${variant.id}`}>
      <h3 className="text-lg">{variant.name}</h3>
      <dl className="mt-3 divide-y divide-cream-200 text-sm dark:divide-navy-800">
        {rows.map(([k, v]) => (
          <div key={k} className="grid grid-cols-[7.5rem_1fr] gap-2 py-2"><dt className="font-semibold">{k}</dt><dd>{v}</dd></div>
        ))}
      </dl>
      <div className="mt-4 flex flex-wrap gap-2">
        {variant.repoUrl && (
          <a href={variant.repoUrl} target="_blank" rel="noopener noreferrer" className="btn-primary text-xs">
            <ExtIcon aria-hidden className="h-4 w-4" />공식 모델 페이지로 이동 (파일 다운로드 아님)
          </a>
        )}
        {guideOption && <CopyButton text={buildInstallScript(guideOption, 'bash')} label="설치 명령어 복사 (macOS/Linux)" />}
        {guideOption && guideOption.steps.some((s) => s.commands.some((c) => c.shell === 'powershell' || c.shell === 'any')) && (
          <CopyButton text={buildInstallScript(guideOption, 'powershell')} label="설치 명령어 복사 (Windows)" />
        )}
        <Link to={variant.id.startsWith('medgemma-2-e4b-litert') ? '/guides/medgemma-2-local' : `/download?model=${variant.id}&method=${guideOption?.method ?? repoOption?.method ?? 'repository'}`} className="btn-outline text-xs">
          <BookOpen aria-hidden className="h-4 w-4" />실행 가이드
        </Link>
      </div>
    </article>
  );
}

export function DownloadWizard() {
  const [params, setParams] = useSearchParams();
  const all = useMemo(() => getAllVariants(), []);
  const variantId = params.get('model') ?? all[0].variant.id;
  const selected = all.find((x) => x.variant.id === variantId) ?? all[0];
  const platform = (params.get('platform') as Platform | null) ?? null;
  const method = (params.get('method') as DownloadMethod | null) ?? null;
  const [termsChecked, setTermsChecked] = useState(false);

  const update = (key: string, value: string | null) => {
    const next = new URLSearchParams(params);
    if (value === null) next.delete(key);
    else next.set(key, value);
    if (key === 'model') { next.delete('method'); setTermsChecked(false); }
    setParams(next, { replace: true, preventScrollReset: true });
  };

  const variantOptions = selected.model.downloadOptions.filter((o) => o.variantId === selected.variant.id);
  const platformOptions = platform ? variantOptions.filter((o) => o.platforms.includes(platform)) : variantOptions;
  const availableMethods = new Set(platformOptions.map((o) => o.method));
  const finalOptions = method ? platformOptions.filter((o) => o.method === method) : platformOptions;
  const preferredShell = platform === 'windows' ? 'powershell' : 'bash';
  const needsAuth = selected.variant.gated || variantOptions.some((o) => o.requiresAuth);

  return (
    <div className="space-y-6">
      <Step n={1} title="모델 선택">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4" role="radiogroup" aria-label="모델">
          {all.map(({ model, variant }) => (
            <button key={variant.id} type="button" role="radio" aria-checked={variant.id === selected.variant.id} onClick={() => update('model', variant.id)} className={choiceCls(variant.id === selected.variant.id)} data-testid={`pick-${variant.id}`}>
              <span className="block font-semibold">{variant.name}</span>
              <span className="mt-1 block text-xs muted">{model.developer} · {variant.fileFormat}</span>
              <span className="mt-1 block text-xs muted">추론 메모리: {variant.inferenceMemory.label}</span>
            </button>
          ))}
        </div>
      </Step>

      <Step n={2} title="실행 환경 선택">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5" role="radiogroup" aria-label="실행 환경">
          {platforms.map(({ id, label, Icon }) => {
            const has = variantOptions.some((o) => o.platforms.includes(id));
            return (
              <button key={id} type="button" role="radio" aria-checked={platform === id} disabled={!has} onClick={() => update('platform', platform === id ? null : id)} className={choiceCls(platform === id, !has)}>
                <Icon aria-hidden className="mb-1 h-5 w-5" /><span className="block font-semibold">{label}</span>
                {!has && <span className="block text-xs">이 모델은 공식 경로 미확인</span>}
              </button>
            );
          })}
        </div>
      </Step>

      <Step n={3} title="다운로드 방식 선택">
        <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="다운로드 방식">
          {methods.map((m) => {
            const has = availableMethods.has(m.id);
            return (
              <button key={m.id} type="button" role="radio" aria-checked={method === m.id} disabled={!has} onClick={() => update('method', method === m.id ? null : m.id)} className={choiceCls(method === m.id, !has)}>
                <span className="block font-semibold">{m.label}</span>
                <span className="block text-xs muted">{has ? m.desc : '선택한 모델·환경에서 공식 경로를 확인하지 못했습니다'}</span>
              </button>
            );
          })}
        </div>
      </Step>

      <Step n={4} title="이용약관 확인">
        <p className="text-sm">
          <b>{selected.model.license.name}</b> — {selected.model.license.category === 'open-source-license' ? '오픈소스 라이선스' : '자체 이용약관'} <StatusBadge status={selected.model.license.status} />
        </p>
        {needsAuth ? (
          <ol className="mt-3 list-decimal space-y-1 pl-6 text-sm">
            <li>Hugging Face 계정 만들기 (<ExternalLink href="https://huggingface.co/join">huggingface.co/join</ExternalLink>)</li>
            <li>모델 페이지에서 접근 권한 신청 및 이용약관 읽기·동의</li>
            <li>Settings → Access Tokens 에서 읽기(read) 토큰 만들기</li>
            <li>터미널에서 <code className="rounded bg-navy-900/5 px-1 dark:bg-cream-100/10">hf auth login</code> 으로 토큰 인증</li>
          </ol>
        ) : (
          <p className="mt-2 text-sm muted">이 모델의 로그인·약관 동의 필요 여부는 확인하지 못했습니다. 저장소 페이지의 안내를 따르세요.</p>
        )}
        <div className="mt-3"><Callout tone="warning" title="인증 절차를 우회하지 마세요">비공식 미러·재업로드 파일로 약관을 피해 가는 방법은 안내하지 않습니다. 변환본도 원본 약관을 따릅니다.</Callout></div>
        <label className="mt-4 flex items-start gap-2 text-sm">
          <input type="checkbox" className="mt-1 h-4 w-4 accent-gold-500" checked={termsChecked} onChange={(e) => setTermsChecked(e.target.checked)} data-testid="terms-check" />
          <span>공식 페이지에서 라이선스/이용약관을 직접 읽었습니다. (이 체크는 학습 확인용이며 약관 동의를 대신하지 않습니다)</span>
        </label>
      </Step>

      <Step n={5} title="다운로드 및 설치">
        {!termsChecked && <p className="mb-4 flex items-center gap-2 text-sm text-amber-700 dark:text-amber-300"><ShieldAlert aria-hidden className="h-4 w-4" />4단계의 약관 확인을 먼저 체크하면 설치 명령어가 펼쳐집니다.</p>}
        <VariantSummaryCard model={selected.model} variant={selected.variant} options={variantOptions} />
        <div className="mt-6 space-y-6">
          {finalOptions.length === 0 && <p className="text-sm muted">선택한 조건에 맞는 공식 경로가 없습니다. 실행 환경이나 방식을 바꿔 보세요.</p>}
          {finalOptions.map((o) => (
            <div key={o.id} className="rounded-2xl border border-dashed border-cream-200 p-4 dark:border-navy-700">
              <h3 className="text-lg">{o.title}</h3>
              <p className="mt-1 text-sm muted">{o.description}</p>
              <div className="mt-3">
                {o.action.kind === 'open-guide' ? (
                  <Link to={o.action.url} className="btn-outline text-xs"><BookOpen aria-hidden className="h-4 w-4" />{o.action.label}</Link>
                ) : (
                  <a href={o.action.url} target="_blank" rel="noopener noreferrer" className="btn-primary text-xs"><ExtIcon aria-hidden className="h-4 w-4" />{o.action.label}</a>
                )}
              </div>
              {termsChecked && o.steps.length > 0 && (
                <div className="mt-4 space-y-4">{o.steps.map((s) => <CommandStepCard key={s.id} step={s} preferredShell={preferredShell} />)}</div>
              )}
            </div>
          ))}
        </div>
      </Step>
    </div>
  );
}
