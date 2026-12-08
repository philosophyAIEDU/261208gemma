import { tooltipProps } from '@/components/chartStyles';
import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Link } from 'react-router-dom';
import { models, getAllVariants } from '@/data/models';
import { JsonLd, PageHeader, SectionTitle, StatusBadge, StatusLegend } from '@/components/ui';
import { VariantTable } from '@/components/VariantTable';
import { useMounted } from '@/hooks/useMounted';

function MemoryChart() {
  const mounted = useMounted();
  const data = getAllVariants()
    .filter(({ variant }) => variant.inferenceMemory.gb !== undefined && variant.inferenceMemory.status !== 'unverified')
    .map(({ variant }) => ({ name: variant.name.replace('MedGemma 2 ', ''), gb: variant.inferenceMemory.gb!, label: variant.inferenceMemory.label }));
  return (
    <figure className="card">
      <figcaption className="mb-1 font-semibold">추론 메모리 비교 (GB, 공식 안내 기준 대표값)</figcaption>
      <p className="mb-4 text-xs muted">CellGemma는 공식 수치가 없어 차트에서 제외했습니다. “약 4~5GB”는 4.5로 표시했습니다.</p>
      <div className="h-64 w-full" aria-hidden={!mounted}>
        {mounted && (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} layout="vertical" margin={{ left: 8, right: 56, top: 4, bottom: 4 }} barCategoryGap={18}>
              <CartesianGrid horizontal={false} stroke="var(--chart-grid)" />
              <XAxis type="number" unit="GB" tick={{ fill: 'var(--chart-axis)', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="name" width={150} tick={{ fill: 'var(--chart-axis)', fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip {...tooltipProps} formatter={(_v, _n, item) => [(item.payload as { label: string }).label, '추론 메모리']} />
              <Bar dataKey="gb" fill="var(--chart-single)" radius={[0, 4, 4, 0]} barSize={22}>
                <LabelList dataKey="label" position="right" style={{ fill: 'var(--chart-axis)', fontSize: 12 }} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
      <div className="sr-only">
        <table>
          <caption>추론 메모리 표</caption>
          <tbody>{data.map((d) => <tr key={d.name}><th>{d.name}</th><td>{d.label}</td></tr>)}</tbody>
        </table>
      </div>
    </figure>
  );
}

export default function ComparePage() {
  const rows: { label: string; get: (i: number) => React.ReactNode }[] = [
    { label: '개발사', get: (i) => models[i].developer },
    { label: '공개일', get: (i) => <>{models[i].releaseDate.value} <StatusBadge status={models[i].releaseDate.status} /></> },
    { label: '목적', get: (i) => models[i].tagline },
    { label: '기반 구조', get: (i) => <>{models[i].architecture.value} <StatusBadge status={models[i].architecture.status} /></> },
    { label: '사용 방식', get: (i) => (models[i].interaction === 'chat' ? '대화형 (텍스트 생성)' : '비대화형 (데이터 입력 → 예측)') },
    { label: '입력', get: (i) => models[i].supportedModalities.map((m) => `${m.label}: ${m.value}`).join(' / ') },
    { label: '라이선스', get: (i) => <>{models[i].license.name} <StatusBadge status={models[i].license.status} /></> },
    { label: '로컬 실행 경로', get: (i) => models[i].supportedRuntimes.filter((r) => r.status === 'supported').map((r) => r.name).join(', ') || '공식 확인된 경로 없음' },
    { label: '입문자 추천 실습', get: (i) => (models[i].id === 'medgemma-2' ? 'LiteRT-LM으로 E4B 양자화 로컬 실행' : '개념 학습 → 공식 클라우드 실습') },
  ];
  return (
    <>
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'Article', headline: 'CellGemma와 MedGemma 2 비교', inLanguage: 'ko', dateModified: models[0].lastVerifiedAt }} />
      <PageHeader eyebrow="Compare" title="AI 모델 비교" lead="두 모델은 목적과 사용 방식이 근본적으로 다릅니다. 같은 기준(성능 점수)으로 순위를 매기기보다, 무엇에 쓰는 도구인지부터 비교하세요." />
      <section className="section">
        <div className="container-page">
          <div className="overflow-x-auto rounded-2xl border border-cream-200 dark:border-navy-700">
            <table className="w-full min-w-[720px] text-left text-sm">
              <caption className="sr-only">모델 요약 비교</caption>
              <thead className="bg-cream-50 dark:bg-navy-900"><tr><th className="w-40 p-3">항목</th>{models.map((m) => <th key={m.id} className="p-3"><Link to={`/models/${m.slug}`} className="underline">{m.name}</Link></th>)}</tr></thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.label} className="border-t border-cream-200 align-top dark:border-navy-800">
                    <th scope="row" className="p-3 font-semibold">{r.label}</th>
                    {models.map((m, i) => <td key={m.id} className="p-3">{r.get(i)}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4"><StatusLegend /></div>
        </div>
      </section>
      <section className="section bg-cream-50 dark:bg-navy-900/50">
        <div className="container-page">
          <SectionTitle eyebrow="Hardware" title="변형별 파일·메모리 요구량">
            MoE 모델의 “활성 파라미터”(토큰당 계산에 쓰이는 양)는 저장·메모리 요구량과 다릅니다. 26B MoE는 약 4B만 활성화되지만, 메모리에는 전체가 올라가야 합니다.
          </SectionTitle>
          <VariantTable models={models} />
          <div className="mt-8"><MemoryChart /></div>
        </div>
      </section>
    </>
  );
}
