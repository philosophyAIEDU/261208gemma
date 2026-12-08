import { ShieldAlert, CheckSquare } from 'lucide-react';
import { ethicsPrinciples, securityChecklist } from '@/data/education/ethics';
import { Callout, JsonLd, PageHeader, SectionTitle } from '@/components/ui';
import { useLocalStorage } from '@/hooks/useLocalStorage';

export default function EthicsPage() {
  const [checked, setChecked] = useLocalStorage<number[]>('security-checklist', []);
  return (
    <>
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'Article', headline: 'AI 윤리와 보안 — 공개 AI를 책임 있게 쓰는 원칙', inLanguage: 'ko' }} />
      <PageHeader eyebrow="Ethics & Security" title="AI 윤리와 보안" lead="AI에 사고를 맡기지 않고 AI로 사고를 확장하려면, 무엇을 맡기지 말아야 하는지부터 알아야 합니다." />
      <section className="section">
        <div className="container-page">
          <SectionTitle eyebrow="Principles" title="9가지 원칙" />
          <ol className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {ethicsPrinciples.map((p, i) => (
              <li key={p.title} className="card">
                <p className="text-sm font-semibold text-gold-600 dark:text-gold-400">원칙 {i + 1}</p>
                <h3 className="text-lg">{p.title}</h3>
                <p className="mt-1 text-sm muted">{p.body}</p>
              </li>
            ))}
          </ol>
          <div className="mt-8"><Callout tone="danger" title="이 사이트가 제공하지 않는 기능">
            <ul className="list-disc space-y-1 pl-5">
              <li>실제 환자 진단, 처방, 치료 추천</li>
              <li>구체적인 약물 조합, 유전자 개입 절차, 실험 프로토콜 생성</li>
              <li>위험한 생물학적 개입의 설계·최적화</li>
              <li>모델 이용약관이나 인증 절차를 우회하는 방법</li>
            </ul>
          </Callout></div>
        </div>
      </section>
      <section className="section bg-cream-50 dark:bg-navy-900/50">
        <div className="container-page max-w-3xl">
          <SectionTitle eyebrow="Checklist" title="실습 전 보안 체크리스트">체크 상태는 이 브라우저에만 저장됩니다.</SectionTitle>
          <ul className="space-y-2">
            {securityChecklist.map((c, i) => (
              <li key={c}>
                <label className="card flex cursor-pointer items-center gap-3 p-4">
                  <input type="checkbox" className="h-5 w-5 accent-gold-500" checked={checked.includes(i)} onChange={() => setChecked((p) => (p.includes(i) ? p.filter((x) => x !== i) : [...p, i]))} />
                  <span>{c}</span>
                </label>
              </li>
            ))}
          </ul>
          <p className="mt-4 flex items-center gap-2 text-sm font-semibold">
            {checked.length === securityChecklist.length ? <><CheckSquare aria-hidden className="h-5 w-5 text-emerald-600" />모두 확인했습니다.</> : <><ShieldAlert aria-hidden className="h-5 w-5 text-amber-600" />{securityChecklist.length - checked.length}개 항목이 남았습니다.</>}
          </p>
        </div>
      </section>
      <section className="section">
        <div className="container-page max-w-3xl">
          <SectionTitle eyebrow="Disclosure" title="AI 활용 사실 공개 예시 문구" />
          <div className="card text-sm">
            <p>“본 수업 자료(또는 연구)의 일부는 공개 AI 모델 ○○(버전, 실행 환경)을 활용하여 초안을 작성하였으며, 모든 내용은 저자가 직접 검토·수정하였습니다. AI 출력은 교육·연구 목적의 참고 자료이며 검증된 사실이 아닐 수 있습니다.”</p>
          </div>
        </div>
      </section>
    </>
  );
}
