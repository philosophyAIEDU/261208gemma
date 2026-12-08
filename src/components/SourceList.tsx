import type { AIModel } from '@/types/model';
import { RESEARCH_METHOD_NOTE } from '@/data/sources/meta';
import { ExternalLink } from './ui';

const kindLabel = { announcement: '발표', 'model-card': '모델 카드', repository: '저장소', guide: '가이드', paper: '논문·보고서', notebook: '노트북', terms: '이용약관', 'runtime-docs': '런타임 문서' } as const;

export function SourceList({ model }: { model: AIModel }) {
  return (
    <div>
      <p className="mb-4 text-sm muted">{RESEARCH_METHOD_NOTE}</p>
      <ul className="space-y-3">
        {model.officialSources.map((s) => (
          <li key={s.id} id={`src-${s.id}`} className="rounded-xl border border-cream-200 p-3 text-sm dark:border-navy-700">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded bg-navy-900/5 px-1.5 py-0.5 text-xs dark:bg-cream-100/10">{kindLabel[s.kind]}</span>
              <ExternalLink href={s.url} className="font-medium">{s.title}</ExternalLink>
            </div>
            <p className="mt-1 text-xs muted">{s.publisher} · 마지막 확인 {s.lastCheckedAt} · {s.accessNote}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
