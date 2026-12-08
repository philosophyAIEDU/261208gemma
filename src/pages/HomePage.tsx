import { Link } from 'react-router-dom';
import { BookOpen, Cpu, Download, CheckCircle2, Circle, RotateCcw, Compass, Lightbulb, HeartHandshake, Sprout } from 'lucide-react';
import { DiamondIllustration } from '@/components/illustrations';
import { ModelCard } from '@/components/ModelCard';
import { JsonLd, SectionTitle } from '@/components/ui';
import { models } from '@/data/models';
import { roadmapSteps } from '@/data/education/roadmap';
import { SITE } from '@/data/site';
import { useProgress } from '@/hooks/useProgress';

function Roadmap() {
  const { isDone, toggle, reset, done } = useProgress();
  const count = roadmapSteps.filter((s) => done.includes(s.id)).length;
  const pct = Math.round((count / roadmapSteps.length) * 100);
  return (
    <section className="section" aria-labelledby="roadmap-title">
      <div className="container-page">
        <SectionTitle eyebrow="Learning Roadmap" title="6단계 학습 로드맵" id="roadmap-title">
          단계를 마칠 때마다 체크해 두세요. 진도는 이 브라우저(localStorage)에만 저장되며 서버로 전송되지 않습니다.
        </SectionTitle>
        <div className="mb-6 flex flex-wrap items-center gap-4">
          <div className="h-3 flex-1 min-w-[200px] overflow-hidden rounded-full bg-cream-200 dark:bg-navy-800" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="학습 진도">
            <div className="h-full rounded-full bg-gold-400 transition-all duration-500" style={{ width: `${pct}%` }} />
          </div>
          <p className="text-sm font-semibold" data-testid="progress-text">{count} / {roadmapSteps.length} 완료 ({pct}%)</p>
          <button type="button" onClick={reset} className="btn-outline px-3 py-1.5 text-xs"><RotateCcw aria-hidden className="h-3.5 w-3.5" />초기화</button>
        </div>
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {roadmapSteps.map((s, i) => {
            const d = isDone(s.id);
            return (
              <li key={s.id} className={`card flex flex-col ${d ? 'border-gold-400 dark:border-gold-500' : ''}`}>
                <p className="text-sm font-semibold text-gold-600 dark:text-gold-400">{i + 1}단계</p>
                <h3 className="text-lg">{s.title}</h3>
                <p className="mt-1 flex-1 text-sm muted">{s.description}</p>
                <div className="mt-4 flex items-center justify-between gap-2">
                  <Link to={s.to} className="text-sm font-semibold underline underline-offset-4">학습하러 가기</Link>
                  <button type="button" onClick={() => toggle(s.id)} aria-pressed={d} className={`btn px-3 py-1.5 text-xs ${d ? 'bg-gold-400 text-navy-900' : 'btn-outline'}`} data-testid={`roadmap-${s.id}`}>
                    {d ? <CheckCircle2 aria-hidden className="h-4 w-4" /> : <Circle aria-hidden className="h-4 w-4" />}
                    {d ? '완료함' : '완료 체크'}
                  </button>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

const philosophy = [
  { Icon: Sprout, title: '능력 향상, 선한 영향력', body: 'AI를 활용하여 우리의 능력을 향상시키고, 그 능력으로 세상에 선한 영향력을 더합니다.' },
  { Icon: Compass, title: '등대의 등대', body: '교수님들이 학생들의 등대가 될 수 있도록, 우리가 먼저 교수님들의 등대가 됩니다.' },
  { Icon: Lightbulb, title: '사고의 확장', body: 'AI에 사고를 맡기지 않고, AI로 사고를 확장합니다.' },
  { Icon: HeartHandshake, title: '사람의 성장', body: '기술 자체보다 기술을 통해 가능해지는 사람의 성장과 삶의 변화를 중요하게 생각합니다.' },
];

export default function HomePage() {
  return (
    <>
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'WebSite', name: SITE.name, alternateName: SITE.englishName, inLanguage: 'ko', publisher: { '@type': 'Organization', name: SITE.brand, url: SITE.homepage, email: SITE.email } }} />
      <section className="relative overflow-hidden bg-navy-900 text-cream-100">
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(217,183,111,0.18),transparent_60%)]" />
        <div className="container-page relative grid items-center gap-10 py-14 md:grid-cols-[1.15fr_1fr] md:py-20">
          <div className="fade-in">
            <p className="text-xs font-semibold tracking-[0.3em] text-gold-400">PHILOSOPHY OPEN AI LAB</p>
            <h1 className="mt-4 text-4xl leading-tight sm:text-5xl">
              길 위에 놓인 다이아몬드,<br /><span className="text-gold-400">오픈소스 AI</span>
            </h1>
            <p className="mt-5 text-lg text-cream-100/85">공개 AI 모델을 배우고, 직접 다운로드하고, 실행하며 교수님의 전공과 새로운 가능성을 연결해 보세요.</p>
            <blockquote className="mt-5 border-l-2 border-gold-400 pl-4 text-sm text-cream-100/75">
              누군가에게는 평범한 돌멩이지만, 그 가치를 알아보는 사람에게는 다이아몬드입니다.<br />공개 AI에서 교수님의 새로운 가능성을 발견하세요.
            </blockquote>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/learn" className="btn-gold"><BookOpen aria-hidden className="h-4 w-4" />공개 AI 처음 공부하기</Link>
              <Link to="/download" className="btn border border-cream-100/30 text-cream-100 hover:bg-cream-100/10"><Download aria-hidden className="h-4 w-4" />AI 모델 다운로드하기</Link>
              <Link to="/hardware" className="btn border border-cream-100/30 text-cream-100 hover:bg-cream-100/10"><Cpu aria-hidden className="h-4 w-4" />내 컴퓨터에서 실행할 수 있을까?</Link>
            </div>
          </div>
          <DiamondIllustration className="mx-auto w-full max-w-md" />
        </div>
      </section>

      <section className="section" aria-labelledby="models-title">
        <div className="container-page">
          <SectionTitle eyebrow="Open Models" title="이번에 함께 살펴볼 공개 AI 모델" id="models-title">
            두 모델은 목적도, 사용 방식도, 이용 조건도 다릅니다. 기술의 우수성만이 아니라 “교수님과 학생이 무엇을 배우고 창조할 수 있는지”를 중심으로 안내합니다.
          </SectionTitle>
          <div className="grid gap-6 md:grid-cols-2">
            {models.map((m) => <ModelCard key={m.id} model={m} />)}
          </div>
        </div>
      </section>

      <div className="bg-cream-50 dark:bg-navy-900/50"><Roadmap /></div>

      <section className="section" aria-labelledby="philosophy-title">
        <div className="container-page">
          <SectionTitle eyebrow="Our Philosophy" title="기술보다 사람의 성장을" id="philosophy-title" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {philosophy.map(({ Icon, title, body }) => (
              <div key={title} className="card">
                <Icon aria-hidden className="h-7 w-7 text-gold-500" />
                <h3 className="mt-3 text-lg">{title}</h3>
                <p className="mt-1 text-sm muted">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
