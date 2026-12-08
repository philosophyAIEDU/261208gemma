import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Printer, FileDown, Star } from 'lucide-react';
import { majors } from '@/data/education/majors';
import { Callout, JsonLd, PageHeader } from '@/components/ui';
import { downloadText, lessonToMarkdown } from '@/features/model-catalog/lessonMarkdown';
import { useFavorites } from '@/hooks/useProgress';

export default function EducationPage() {
  const [params, setParams] = useSearchParams();
  const id = params.get('major') ?? majors[0].id;
  const lesson = majors.find((m) => m.id === id) ?? majors[0];
  const [plan, setPlan] = useState<'45' | '90'>('45');
  const { isFavorite, toggle, favorites } = useFavorites();
  const fav = isFavorite(`major:${lesson.id}`);
  useEffect(() => setPlan('45'), [id]);

  const segments = plan === '45' ? lesson.plan45 : lesson.plan90;
  return (
    <>
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'LearningResource', name: '전공별 공개 AI 수업안', inLanguage: 'ko', learningResourceType: 'Lesson plan', hasPart: majors.map((m) => ({ '@type': 'LearningResource', name: `[${m.major}] ${m.topic}`, timeRequired: 'PT90M' })) }} />
      <PageHeader eyebrow="For Your Major" title="전공별 교육 활용" lead="전공을 선택하면 수업 주제, 학습 목표, 45분·90분 수업안, 평가 기준을 볼 수 있습니다. 인쇄하거나 Markdown 파일로 저장해 수업 자료로 고쳐 쓰세요." />
      <section className="section">
        <div className="container-page grid grid-cols-1 gap-8 lg:grid-cols-[16rem_1fr]">
          <nav aria-label="전공 선택" className="no-print min-w-0">
            <ul className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible">
              {majors.map((m) => (
                <li key={m.id}>
                  <button type="button" onClick={() => setParams({ major: m.id }, { replace: true, preventScrollReset: true })} aria-current={m.id === lesson.id ? 'true' : undefined} className={`flex w-full items-center justify-between gap-2 whitespace-nowrap rounded-xl px-4 py-2.5 text-left text-sm font-semibold ${m.id === lesson.id ? 'bg-navy-900 text-cream-100 dark:bg-gold-400 dark:text-navy-900' : 'hover:bg-navy-900/5 dark:hover:bg-cream-100/10'}`} data-testid={`major-${m.id}`}>
                    {m.major}
                    {favorites.includes(`major:${m.id}`) && <Star aria-label="즐겨찾기" className="h-3.5 w-3.5 fill-gold-400 text-gold-500" />}
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          <article className="print-area min-w-0 space-y-6" aria-labelledby="lesson-title" data-testid="lesson">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="eyebrow">{lesson.major}</p>
                <h2 id="lesson-title" className="text-2xl sm:text-3xl">{lesson.topic}</h2>
                <p className="mt-1 text-sm muted">권장 수업 시간: {lesson.recommendedTime}</p>
              </div>
              <div className="no-print flex flex-wrap gap-2">
                <button type="button" onClick={() => toggle(`major:${lesson.id}`)} aria-pressed={fav} className="btn-outline text-xs"><Star aria-hidden className={`h-4 w-4 ${fav ? 'fill-gold-400 text-gold-500' : ''}`} />{fav ? '즐겨찾기됨' : '즐겨찾기'}</button>
                <button type="button" onClick={() => window.print()} className="btn-outline text-xs"><Printer aria-hidden className="h-4 w-4" />인쇄</button>
                <button type="button" onClick={() => downloadText(`lesson-plan-${lesson.id}.md`, lessonToMarkdown(lesson))} className="btn-primary text-xs" data-testid="download-md"><FileDown aria-hidden className="h-4 w-4" />Markdown 저장</button>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {([['학습 목표', lesson.objectives], ['교수자 준비사항', lesson.instructorPrep], ['학생 활동', lesson.studentActivities], ['토론 질문', lesson.discussionQuestions]] as const).map(([h, items]) => (
                <section key={h} className="card"><h3 className="text-lg">{h}</h3><ul className="mt-2 list-disc space-y-1 pl-5 text-sm">{items.map((i) => <li key={i}>{i}</li>)}</ul></section>
              ))}
            </div>

            <section className="card">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-lg">수업안</h3>
                <div role="tablist" aria-label="수업 길이" className="no-print inline-flex rounded-xl border border-cream-200 p-1 dark:border-navy-700">
                  {(['45', '90'] as const).map((p) => (
                    <button key={p} role="tab" type="button" aria-selected={plan === p} onClick={() => setPlan(p)} className={`rounded-lg px-3 py-1 text-sm font-semibold ${plan === p ? 'bg-gold-400 text-navy-900' : ''}`} data-testid={`plan-${p}`}>{p}분</button>
                  ))}
                </div>
              </div>
              <table className="mt-3 w-full text-left text-sm">
                <caption className="sr-only">{plan}분 수업안</caption>
                <thead><tr className="border-b border-cream-200 dark:border-navy-700"><th className="w-20 p-2">시간</th><th className="p-2">활동</th></tr></thead>
                <tbody>{segments.map((s, i) => <tr key={i} className="border-b border-cream-200 dark:border-navy-800"><td className="p-2 font-semibold">{s.minutes}분</td><td className="p-2">{s.activity}</td></tr>)}</tbody>
              </table>
            </section>

            <div className="grid gap-4 md:grid-cols-2">
              <section className="card"><h3 className="text-lg">과제 예시</h3><p className="mt-2 text-sm">{lesson.assignment}</p></section>
              <section className="card">
                <h3 className="text-lg">평가 기준</h3>
                <dl className="mt-2 space-y-2 text-sm">{lesson.rubric.map((r) => <div key={r.criterion}><dt className="font-semibold">{r.criterion}</dt><dd className="muted">{r.description}</dd></div>)}</dl>
              </section>
            </div>
            <Callout tone="warning" title="주의사항"><ul className="list-disc space-y-1 pl-5">{lesson.cautions.map((c) => <li key={c}>{c}</li>)}</ul></Callout>
          </article>
        </div>
      </section>
    </>
  );
}
