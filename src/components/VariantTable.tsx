import type { AIModel, MemoryFigure } from '@/types/model';
import { ExternalLink, StatusBadge } from './ui';

function Mem({ m }: { m: MemoryFigure }) {
  return (
    <div className="space-y-1">
      <div>{m.label}</div>
      <StatusBadge status={m.status} />
      {m.note && <p className="text-xs muted">{m.note}</p>}
    </div>
  );
}

export function VariantTable({ models }: { models: AIModel[] }) {
  const rows = models.flatMap((m) => m.modelVariants.map((v) => ({ m, v })));
  return (
    <div className="overflow-x-auto rounded-2xl border border-cream-200 dark:border-navy-700">
      <table className="w-full min-w-[960px] text-left text-sm">
        <caption className="sr-only">모델 변형별 파일 형식과 메모리 요구량</caption>
        <thead className="bg-cream-50 dark:bg-navy-900">
          <tr>
            <th className="p-3">모델</th>
            <th className="p-3">파라미터</th>
            <th className="p-3">형식·정밀도</th>
            <th className="p-3">파일 다운로드 크기</th>
            <th className="p-3">추론 메모리</th>
            <th className="p-3">시스템 RAM</th>
            <th className="p-3">GPU VRAM</th>
            <th className="p-3">실행 프로그램</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ m, v }) => (
            <tr key={v.id} className="border-t border-cream-200 align-top dark:border-navy-800">
              <th scope="row" className="p-3 font-semibold">
                {v.name}
                {v.repoUrl && <div className="mt-1 text-xs font-normal"><ExternalLink href={v.repoUrl}>{v.repoId}</ExternalLink></div>}
                {v.gated && <div className="mt-1 text-xs font-normal text-amber-700 dark:text-amber-300">약관 동의·로그인 필요</div>}
                <div className="text-xs font-normal muted">{m.developer}</div>
              </th>
              <td className="p-3"><div>{v.parameters.value}</div><StatusBadge status={v.parameters.status} />{v.parameters.note && <p className="mt-1 text-xs muted">{v.parameters.note}</p>}</td>
              <td className="p-3"><span className="font-mono text-xs">{v.fileFormat}</span><div className="text-xs muted">{v.precision}</div></td>
              <td className="p-3"><Mem m={v.downloadSize} /></td>
              <td className="p-3"><Mem m={v.inferenceMemory} /></td>
              <td className="p-3"><Mem m={v.recommendedRam} /></td>
              <td className="p-3"><Mem m={v.recommendedVram} /></td>
              <td className="p-3">{v.runtimes.join(', ')}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
