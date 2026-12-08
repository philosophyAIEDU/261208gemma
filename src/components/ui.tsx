import { useState, type ReactNode } from 'react';
import { Check, Copy, ExternalLink as ExternalIcon, Info, AlertTriangle, ShieldCheck, HelpCircle, FileSearch } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Link } from 'react-router-dom';
import type { VerificationLevel } from '@/types/model';

export function PageHeader({ eyebrow, title, lead, children }: { eyebrow?: string; title: string; lead?: ReactNode; children?: ReactNode }) {
  return (
    <section className="border-b border-cream-200 bg-gradient-to-b from-cream-50 to-cream-100 dark:border-navy-800 dark:from-navy-900 dark:to-navy-950">
      <div className="container-page py-10 sm:py-14 fade-in">
        {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
        <h1 className="text-3xl sm:text-4xl">{title}</h1>
        {lead && <div className="mt-4 max-w-3xl text-lg muted">{lead}</div>}
        {children}
      </div>
    </section>
  );
}

export function ExternalLink({ href, children, className = '' }: { href: string; children: ReactNode; className?: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center gap-1 underline decoration-gold-400/60 underline-offset-4 hover:decoration-gold-500 ${className}`}>
      {children}
      <ExternalIcon aria-hidden className="h-3.5 w-3.5 shrink-0" />
      <span className="sr-only">(새 창에서 열림)</span>
    </a>
  );
}

export function CopyButton({ text, label = '복사' }: { text: string; label?: string }) {
  const [state, setState] = useState<'idle' | 'copied' | 'error'>('idle');
  const copy = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand('copy');
        ta.remove();
        if (!ok) throw new Error('copy failed');
      }
      setState('copied');
    } catch {
      setState('error');
    }
    setTimeout(() => setState('idle'), 2000);
  };
  return (
    <button type="button" onClick={copy} className="btn px-2.5 py-1.5 text-xs bg-navy-700 text-cream-100 hover:bg-navy-600" aria-live="polite" data-testid="copy-button">
      {state === 'copied' ? <Check aria-hidden className="h-3.5 w-3.5" /> : <Copy aria-hidden className="h-3.5 w-3.5" />}
      {state === 'copied' ? '복사됨' : state === 'error' ? '복사 실패 — 직접 선택하세요' : label}
    </button>
  );
}

export function CodeBlock({ code, label }: { code: string; label?: string }) {
  return (
    <div className="overflow-hidden rounded-xl border border-navy-700 bg-navy-950 text-cream-100">
      <div className="flex items-center justify-between gap-2 border-b border-navy-700 px-3 py-1.5 text-xs text-cream-100/70">
        <span>{label}</span>
        <CopyButton text={code} />
      </div>
      <pre className="overflow-x-auto p-4 text-sm leading-relaxed"><code className="font-mono">{code}</code></pre>
    </div>
  );
}

const statusMeta: Record<VerificationLevel, { label: string; cls: string; Icon: typeof Info; desc: string }> = {
  official: { label: '공식 자료 확인', cls: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-200 dark:border-emerald-800', Icon: ShieldCheck, desc: 'Google 공식 페이지 내용과 대조했습니다(검색 색인 경유 포함).' },
  secondary: { label: '2차 자료', cls: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950 dark:text-amber-200 dark:border-amber-800', Icon: FileSearch, desc: '언론·2차 자료에서 확인했습니다. 공식 원문 재확인이 필요합니다.' },
  provided: { label: '요청서 기준값', cls: 'bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-950 dark:text-sky-200 dark:border-sky-800', Icon: Info, desc: '개발 요청서에 제시된 공식 문서 기준값입니다. 원문과 직접 대조가 필요합니다.' },
  unverified: { label: '미확인', cls: 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950 dark:text-rose-200 dark:border-rose-800', Icon: HelpCircle, desc: '공식 자료에서 확인하지 못했습니다.' },
};

export function StatusBadge({ status }: { status: VerificationLevel }) {
  const m = statusMeta[status];
  return (
    <span title={m.desc} className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2 py-0.5 text-[0.7rem] font-semibold ${m.cls}`}>
      <m.Icon aria-hidden className="h-3 w-3" />
      {m.label}
    </span>
  );
}

export function StatusLegend() {
  return (
    <ul className="flex flex-wrap gap-3 text-xs muted" aria-label="검증 표시 안내">
      {(Object.keys(statusMeta) as VerificationLevel[]).map((s) => (
        <li key={s} className="flex items-center gap-1.5">
          <StatusBadge status={s} /> <span>{statusMeta[s].desc}</span>
        </li>
      ))}
    </ul>
  );
}

export function Callout({ tone = 'info', title, children }: { tone?: 'info' | 'warning' | 'danger' | 'gold'; title?: string; children: ReactNode }) {
  const tones = {
    info: 'border-blue-brand/30 bg-blue-soft/60 dark:bg-navy-800',
    warning: 'border-amber-400/50 bg-amber-50 dark:bg-amber-950/40',
    danger: 'border-rose-400/50 bg-rose-50 dark:bg-rose-950/40',
    gold: 'border-gold-400/60 bg-gold-300/20 dark:bg-navy-800',
  };
  const Icon = tone === 'info' || tone === 'gold' ? Info : AlertTriangle;
  return (
    <div className={`flex gap-3 rounded-xl border p-4 ${tones[tone]}`} role={tone === 'danger' ? 'alert' : 'note'}>
      <Icon aria-hidden className="mt-1 h-5 w-5 shrink-0" />
      <div className="text-sm leading-relaxed">
        {title && <p className="mb-1 font-semibold">{title}</p>}
        {children}
      </div>
    </div>
  );
}

export const SIMULATION_LABEL = '교육용 가상 데이터 — 실제 AI 추론 결과가 아닙니다';

export function SimulationLabel() {
  return (
    <p className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-gold-500 bg-gold-300/20 px-3 py-1.5 text-xs font-semibold text-gold-700 dark:text-gold-300" data-testid="simulation-label">
      <AlertTriangle aria-hidden className="h-3.5 w-3.5" />
      {SIMULATION_LABEL}
    </p>
  );
}

export function Markdown({ children }: { children: string }) {
  return (
    <div className="prose-site">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: ({ href = '', children }) =>
            href.startsWith('/') ? <Link to={href}>{children}</Link> : <ExternalLink href={href}>{children}</ExternalLink>,
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}

export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />;
}

export function SectionTitle({ eyebrow, title, id, children }: { eyebrow?: string; title: string; id?: string; children?: ReactNode }) {
  return (
    <div className="mb-8 max-w-3xl">
      {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
      <h2 id={id} className="text-2xl sm:text-3xl scroll-mt-28">{title}</h2>
      {children && <div className="mt-3 muted">{children}</div>}
    </div>
  );
}
