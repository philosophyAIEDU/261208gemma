import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, CircleSlash, HelpCircle, Download, FlaskConical, AlertTriangle } from 'lucide-react';
import { getModelBySlug } from '@/data/models';
import { Callout, ExternalLink, JsonLd, PageHeader, SectionTitle, StatusBadge, StatusLegend } from '@/components/ui';
import { WorkflowDiagram } from '@/components/illustrations';
import { VariantTable } from '@/components/VariantTable';
import { SourceList } from '@/components/SourceList';
import { themeClasses } from '@/components/ModelCard';
import NotFoundPage from './NotFoundPage';

const runtimeIcon = { supported: CheckCircle2, 'not-confirmed': HelpCircle, 'not-applicable': CircleSlash } as const;
const runtimeLabel = { supported: '지원 확인', 'not-confirmed': '확인 안 됨', 'not-applicable': '해당 없음' } as const;

export default function ModelPage() {
  const { slug } = useParams();
  const model = getModelBySlug(slug);
  const [level, setLevel] = useState<'beginner' | 'advanced'>('beginner');
  if (!model) return <NotFoundPage />;
  const t = themeClasses[model.theme];

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'LearningResource',
          name: `${model.name} (${model.koreanName}) 해설`,
          about: { '@type': 'SoftwareApplication', name: model.name, applicationCategory: 'AI model', author: { '@type': 'Organization', name: model.developer } },
          inLanguage: 'ko',
          dateModified: model.lastVerifiedAt,
          citation: model.officialSources.map((s) => s.url),
          keywords: model.seo.keywords.join(', '),
        }}
      />
      <PageHeader eyebrow={`${model.developer} · ${model.releaseDate.value}`} title={`${model.name} — ${model.koreanName}`} lead={model.tagline}>
        <div className={`mt-6 h-1 w-24 rounded ${t.bar}`} aria-hidden />
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to={`/download?model=${model.modelVariants[0].id}`} className="btn-primary"><Download aria-hidden className="h-4 w-4" />다운로드 센터에서 받기</Link>
          <Link to="/lab" className="btn-outline"><FlaskConical aria-hidden className="h-4 w-4" />실습 연구실</Link>
        </div>
        {model.interaction === 'non-conversational' && (
          <div className="mt-6 max-w-3xl"><Callout tone="info" title="이 모델은 챗봇이 아닙니다">{model.name}은 비대화형 연구 모델입니다. 정해진 데이터 형식과 공식 코드로 사용하며, 이 사이트는 이 모델용 채팅 화면을 제공하지 않습니다.</Callout></div>
        )}
        {model.id === 'medgemma-2' && (
          <div className="mt-6 max-w-3xl"><Callout tone="danger" title="의료 이용 주의">MedGemma 2는 개발자용 기반 모델입니다. 검증 없이 실제 환자의 진단·처방·치료에 사용하면 안 됩니다. 이 사이트는 가상의 교육용 사례만 다룹니다.</Callout></div>
        )}
      </PageHeader>

      <section className="section">
        <div className="container-page grid gap-8 lg:grid-cols-[1.3fr_1fr]">
          <div>
            <SectionTitle eyebrow="Overview" title="어떤 모델인가요?" />
            <div role="tablist" aria-label="설명 수준" className="mb-4 inline-flex rounded-xl border border-cream-200 p-1 dark:border-navy-700">
              {(['beginner', 'advanced'] as const).map((l) => (
                <button key={l} role="tab" type="button" aria-selected={level === l} onClick={() => setLevel(l)} className={`rounded-lg px-4 py-1.5 text-sm font-semibold ${level === l ? 'bg-navy-900 text-cream-100 dark:bg-gold-400 dark:text-navy-900' : ''}`}>
                  {l === 'beginner' ? '입문자용 설명' : '심화 설명'}
                </button>
              ))}
            </div>
            <p className="text-lg leading-relaxed" role="tabpanel">{model.description[level]}</p>
          </div>
          <div className="card">
            <h2 className="mb-3 text-lg">기본 정보</h2>
            <dl className="space-y-3 text-sm">
              {[model.releaseDate, model.architecture, ...model.keyFacts].map((f) => (
                <div key={f.label} className="border-b border-cream-200 pb-3 last:border-0 dark:border-navy-800">
                  <dt className="flex items-center justify-between gap-2 font-semibold">{f.label}<StatusBadge status={f.status} /></dt>
                  <dd className="mt-1">{f.value}</dd>
                  {f.note && <dd className="mt-1 text-xs muted">{f.note}</dd>}
                </div>
              ))}
            </dl>
            <p className="mt-3 text-xs muted">마지막 확인: {model.lastVerifiedAt}</p>
          </div>
        </div>
        <div className="container-page mt-6"><StatusLegend /></div>
      </section>

      <section className="section bg-cream-50 dark:bg-navy-900/50">
        <div className="container-page">
          <SectionTitle eyebrow="Features" title="핵심 특징" />
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {model.features.map((f) => (
              <div key={f.title} className="card">
                <div className="flex items-start justify-between gap-2"><h3 className="text-lg">{f.title}</h3><StatusBadge status={f.status} /></div>
                <p className="mt-2 text-sm muted">{f.description}</p>
                {f.appliesTo && <p className={`mt-3 inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${t.soft}`}>적용 모델: {f.appliesTo}</p>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {model.workflow && (
        <section className="section">
          <div className="container-page">
            <SectionTitle eyebrow="How it works" title={model.workflow.title} />
            <WorkflowDiagram steps={model.workflow.steps} theme={model.theme} />
            {model.concepts && (
              <div className="mt-10 grid gap-4 md:grid-cols-2">
                {model.concepts.map((c) => (
                  <div key={c.term} className="card">
                    <h3 className="text-lg">{c.term} <span className="text-sm font-normal muted">{c.english}</span></h3>
                    <p className="mt-2 text-sm muted">{c.explanation}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {model.researchCase && (
        <section className="section bg-cream-50 dark:bg-navy-900/50">
          <div className="container-page max-w-4xl">
            <SectionTitle eyebrow="Research Case" title={model.researchCase.title} />
            <ol className="list-decimal space-y-2 pl-6">{model.researchCase.summary.map((s) => <li key={s}>{s}</li>)}</ol>
            <div className="mt-6"><Callout tone="warning" title="실험실 결과 ≠ 환자 치료 효과"><ul className="list-disc space-y-1 pl-5">{model.researchCase.caution.map((c) => <li key={c}>{c}</li>)}</ul></Callout></div>
            <p className="mt-3 text-xs muted">출처: {model.researchCase.sourceIds.map((id) => model.officialSources.find((s) => s.id === id)?.title).join(' · ')}</p>
          </div>
        </section>
      )}

      <section className="section">
        <div className="container-page">
          <SectionTitle eyebrow="Variants" title="모델 구성과 하드웨어 요구량">
            파일 다운로드 크기, 실행 중 필요한 추론 메모리, 시스템 RAM, GPU VRAM은 서로 다른 값입니다. 공식 수치가 없는 항목은 비워 두지 않고 “미확인”으로 표시했습니다.
          </SectionTitle>
          <VariantTable models={[model]} />
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div className="card">
              <h3 className="text-lg">지원 입력·출력</h3>
              <ul className="mt-3 space-y-2 text-sm">{model.supportedModalities.map((f) => <li key={f.label} className="flex flex-wrap items-center gap-2"><b>{f.label}</b> {f.value} <StatusBadge status={f.status} /></li>)}</ul>
            </div>
            <div className="card">
              <h3 className="text-lg">하드웨어 요약</h3>
              <p className="mt-2 text-sm">{model.hardwareRequirements.summary} <StatusBadge status={model.hardwareRequirements.status} /></p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm muted">{model.hardwareRequirements.details.map((d) => <li key={d}>{d}</li>)}</ul>
            </div>
          </div>
          <h3 className="mb-3 mt-10 text-xl">실행 프로그램 지원 현황</h3>
          <ul className="grid gap-3 md:grid-cols-2">
            {model.supportedRuntimes.map((r) => {
              const Icon = runtimeIcon[r.status];
              return (
                <li key={r.name} className="card flex gap-3 p-4">
                  <Icon aria-hidden className={`mt-1 h-5 w-5 shrink-0 ${r.status === 'supported' ? 'text-emerald-600' : 'text-navy-900/40 dark:text-cream-100/40'}`} />
                  <div><p className="font-semibold">{r.name} <span className="text-xs font-normal muted">({runtimeLabel[r.status]})</span></p><p className="text-sm muted">{r.detail}</p></div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className="section bg-cream-50 dark:bg-navy-900/50">
        <div className="container-page max-w-4xl">
          <SectionTitle eyebrow="License" title="라이선스와 재배포 조건" />
          <div className="card">
            <p className="flex flex-wrap items-center gap-2 text-lg font-bold">{model.license.name} <StatusBadge status={model.license.status} /></p>
            <p className="mt-1 text-sm muted">{model.license.category === 'open-source-license' ? '오픈소스 라이선스 (OSI 승인)' : '오픈 웨이트 + 자체 이용약관'}</p>
            <dl className="mt-4 space-y-3 text-sm">
              <div><dt className="font-semibold">상업적 이용</dt><dd className="muted">{model.license.commercialUse}</dd></div>
              <div><dt className="font-semibold">재배포</dt><dd className="muted">{model.license.redistribution}</dd></div>
            </dl>
            {model.license.url && <p className="mt-4 text-sm"><ExternalLink href={model.license.url}>라이선스·약관 원문 보기</ExternalLink></p>}
            <p className="mt-3 text-xs muted">이 내용은 법률 자문이 아닙니다. 사용 전 원문을 확인하세요.</p>
          </div>
        </div>
      </section>

      <section className="section" id="education">
        <div className="container-page">
          <SectionTitle eyebrow="In the Classroom" title="교육 활용">
            각 활용 사례에 학습 목표, 수업 진행 방법, 토론 질문, 평가 방법을 담았습니다. 45분·90분 수업안은 <Link to="/education" className="underline">전공별 교육 활용</Link>에서 내려받을 수 있습니다.
          </SectionTitle>
          <div className="grid gap-4 lg:grid-cols-2">
            {model.educationalUseCases.map((u) => (
              <article key={u.discipline} className="card">
                <p className={`text-sm font-semibold ${t.text}`}>{u.discipline}</p>
                <h3 className="text-lg">{u.title}</h3>
                <div className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
                  {([['학습 목표', u.objectives], ['수업 진행', u.method], ['토론 질문', u.discussion], ['평가 방법', u.assessment]] as const).map(([h, items]) => (
                    <div key={h}><p className="font-semibold">{h}</p><ul className="mt-1 list-disc space-y-0.5 pl-5 muted">{items.map((i) => <li key={i}>{i}</li>)}</ul></div>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section bg-cream-50 dark:bg-navy-900/50">
        <div className="container-page grid gap-6 lg:grid-cols-2">
          <div>
            <SectionTitle eyebrow="Limitations" title="한계와 주의사항" />
            <ul className="space-y-2">{model.limitations.map((l) => <li key={l} className="flex gap-2"><AlertTriangle aria-hidden className="mt-1 h-4 w-4 shrink-0 text-amber-600" />{l}</li>)}</ul>
          </div>
          <div>
            <SectionTitle eyebrow="Verification" title="검증 현황" />
            <div className="card">
              <p className="flex items-center gap-2 font-semibold">전체 <StatusBadge status={model.verificationStatus.overall} /></p>
              <p className="mt-2 text-sm muted">{model.verificationStatus.summary}</p>
              <p className="mt-4 font-semibold">아직 확인하지 못한 항목</p>
              <ul className="mt-1 list-disc space-y-1 pl-5 text-sm muted">{model.verificationStatus.unverifiedItems.map((i) => <li key={i}>{i}</li>)}</ul>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container-page max-w-4xl">
          <SectionTitle eyebrow="Sources" title="공식 출처와 마지막 확인 날짜" />
          <SourceList model={model} />
        </div>
      </section>
    </>
  );
}
