import { Mail, ExternalLink as Ext } from 'lucide-react';
import { SITE } from '@/data/site';
import { JsonLd, PageHeader, SectionTitle } from '@/components/ui';

export default function AboutPage() {
  return (
    <>
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'AboutPage', name: '필로소피 AI 교육 소개', mainEntity: { '@type': 'Organization', name: SITE.brand, url: SITE.homepage, email: SITE.email } }} />
      <PageHeader eyebrow="About" title="필로소피 AI 교육 소개" lead="교수님들이 학생들의 등대가 될 수 있도록, 우리가 먼저 교수님들의 등대가 됩니다." />
      <section className="section">
        <div className="container-page grid gap-8 lg:grid-cols-[1.4fr_1fr]">
          <div className="space-y-6 text-lg leading-relaxed">
            <p>필로소피 AI 교육은 AI를 활용하여 우리의 능력을 향상시키고, 그 능력을 활용하여 세상에 선한 영향력을 더하는 것을 목표로 합니다.</p>
            <p>우리는 <b>AI에 사고를 맡기지 않고, AI로 사고를 확장</b>하는 교육을 지향합니다. 기술 자체보다 기술을 통해 가능해지는 사람의 성장과 삶의 변화를 더 중요하게 생각합니다.</p>
            <p>필로소피 오픈 AI 연구소는 공개 AI 모델이라는 “길 위의 원석”을 교수님들이 직접 알아보고, 다듬고, 자신의 전공과 결합해 새로운 교육적 가치를 만들 수 있도록 돕는 공간입니다.</p>
            <SectionTitle eyebrow="What we offer" title="이 연구소에서 할 수 있는 일" />
            <ul className="list-disc space-y-2 pl-6 text-base">
              <li>공개 AI의 원리를 비전공자 눈높이로 이해하기</li>
              <li>공식 경로로 모델을 내려받고 직접 실행해 보기</li>
              <li>전공별 45분·90분 수업안으로 바로 수업에 적용하기</li>
              <li>AI 윤리와 보안 원칙을 학생들과 함께 토론하기</li>
            </ul>
          </div>
          <aside className="card h-fit space-y-4">
            <h2 className="text-xl">교육 문의</h2>
            <p className="text-sm muted">대학·기관 대상 공개 AI 교육, 교수자 연수, 전공 맞춤 워크숍을 문의하세요.</p>
            <a href={SITE.inquiry} target="_blank" rel="noopener noreferrer" className="btn-gold w-full"><Ext aria-hidden className="h-4 w-4" />교육 문의 페이지로 이동</a>
            <a href={SITE.homepage} target="_blank" rel="noopener noreferrer" className="btn-outline w-full"><Ext aria-hidden className="h-4 w-4" />필로소피 AI 교육 홈페이지</a>
            <a href={`mailto:${SITE.email}`} className="btn-outline w-full"><Mail aria-hidden className="h-4 w-4" />{SITE.email}</a>
          </aside>
        </div>
      </section>
    </>
  );
}
