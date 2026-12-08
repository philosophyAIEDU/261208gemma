import { useState } from 'react';
import { MapPin, Target, ListChecks, Terminal, Wrench } from 'lucide-react';
import type { CommandStep } from '@/types/model';
import { CodeBlock, StatusBadge } from './ui';

const shellLabel = { bash: 'macOS / Linux 터미널 (Bash)', powershell: 'Windows PowerShell', python: 'Python', any: '모든 운영체제 공통' } as const;

export function CommandStepCard({ step, preferredShell }: { step: CommandStep; preferredShell?: 'bash' | 'powershell' }) {
  const shells = step.commands.map((c) => c.shell);
  const initial = preferredShell && shells.includes(preferredShell) ? preferredShell : shells[0];
  const [shell, setShell] = useState(initial);
  const active = step.commands.find((c) => c.shell === shell) ?? step.commands[0];

  return (
    <article className="card" aria-labelledby={`step-${step.id}`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3 id={`step-${step.id}`} className="text-lg">{step.title}</h3>
        <StatusBadge status={step.status} />
      </div>
      <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
        <div className="flex gap-2"><MapPin aria-hidden className="mt-1 h-4 w-4 shrink-0 text-gold-600" /><div><dt className="font-semibold">어디에 입력하나요?</dt><dd className="muted">{step.where}</dd></div></div>
        <div className="flex gap-2"><Target aria-hidden className="mt-1 h-4 w-4 shrink-0 text-gold-600" /><div><dt className="font-semibold">이 명령이 하는 일</dt><dd className="muted">{step.purpose}</dd></div></div>
        <div className="flex gap-2 sm:col-span-2"><ListChecks aria-hidden className="mt-1 h-4 w-4 shrink-0 text-gold-600" /><div><dt className="font-semibold">실행 전 준비</dt><dd className="muted"><ul className="list-disc pl-5">{step.prerequisites.map((p) => <li key={p}>{p}</li>)}</ul></dd></div></div>
      </dl>

      {step.commands.length > 0 && (
        <div className="mt-4">
          {step.commands.length > 1 && (
            <div role="tablist" aria-label="운영체제 선택" className="mb-2 flex flex-wrap gap-2">
              {step.commands.map((c) => (
                <button key={c.shell} role="tab" type="button" aria-selected={shell === c.shell} onClick={() => setShell(c.shell)} className={`btn px-3 py-1 text-xs ${shell === c.shell ? 'bg-navy-900 text-cream-100 dark:bg-gold-400 dark:text-navy-900' : 'btn-outline'}`}>
                  {shellLabel[c.shell]}
                </button>
              ))}
            </div>
          )}
          <CodeBlock code={active.code} label={shellLabel[active.shell]} />
        </div>
      )}

      <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
        <div className="rounded-xl bg-emerald-50 p-3 dark:bg-emerald-950/40">
          <p className="flex items-center gap-1.5 font-semibold"><Terminal aria-hidden className="h-4 w-4" />예상되는 정상 결과</p>
          <p className="mt-1 muted">{step.expectedOutput}</p>
        </div>
        <div className="rounded-xl bg-rose-50 p-3 dark:bg-rose-950/40">
          <p className="flex items-center gap-1.5 font-semibold"><Wrench aria-hidden className="h-4 w-4" />오류가 나면</p>
          <ul className="mt-1 space-y-1.5">
            {step.troubleshooting.map((t) => (
              <li key={t.problem}><span className="font-medium">{t.problem}</span><br /><span className="muted">{t.solution}</span></li>
            ))}
          </ul>
        </div>
      </div>
    </article>
  );
}
