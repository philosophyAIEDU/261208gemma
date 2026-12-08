import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpenCheck, Cloud, Laptop, Radar } from 'lucide-react';
import { Callout, ExternalLink, PageHeader, SectionTitle } from '@/components/ui';
import { CellGemmaConceptLab, MedGemmaConceptLab } from '@/features/learning-lab/ConceptLabs';

function ModelTabs({ cell, med, id }: { cell: React.ReactNode; med: React.ReactNode; id: string }) {
  const [tab, setTab] = useState<'cell' | 'med'>('cell');
  return (
    <div>
      <div role="tablist" aria-label="모델 선택" className="mb-5 inline-flex rounded-xl border border-cream-200 p-1 dark:border-navy-700">
        <button role="tab" id={`${id}-cell`} aria-selected={tab === 'cell'} aria-controls={`${id}-panel`} type="button" onClick={() => setTab('cell')} className={`rounded-lg px-4 py-1.5 text-sm font-semibold ${tab === 'cell' ? 'bg-teal-brand text-white' : ''}`}>CellGemma</button>
        <button role="tab" id={`${id}-med`} aria-selected={tab === 'med'} aria-controls={`${id}-panel`} type="button" onClick={() => setTab('med')} className={`rounded-lg px-4 py-1.5 text-sm font-semibold ${tab === 'med' ? 'bg-blue-brand text-white' : ''}`} data-testid={`${id}-med-tab`}>MedGemma 2</button>
      </div>
      <div role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-${tab}`}>{tab === 'cell' ? cell : med}</div>
    </div>
  );
}

export default function LabPage() {
  return (
    <>
      <PageHeader eyebrow="AI Lab" title="AI 실습 연구실" lead="세 가지 실습 모드를 명확히 구분했습니다. 모드 A는 실제 AI를 실행하지 않는 개념 학습, 모드 B·C만 실제 모델을 사용합니다.">
        <nav aria-label="실습 모드" className="mt-6 grid gap-3 sm:grid-cols-3">
          <a href="#mode-a" className="card flex items-center gap-3 p-4 hover:border-gold-400"><BookOpenCheck aria-hidden className="h-6 w-6 text-gold-500" /><span><b>모드 A</b><br /><span className="text-sm muted">설치 없이 개념 학습 (시뮬레이션)</span></span></a>
          <a href="#mode-b" className="card flex items-center gap-3 p-4 hover:border-gold-400"><Cloud aria-hidden className="h-6 w-6 text-gold-500" /><span><b>모드 B</b><br /><span className="text-sm muted">공식 클라우드 실습 (실제 모델)</span></span></a>
          <a href="#mode-c" className="card flex items-center gap-3 p-4 hover:border-gold-400"><Laptop aria-hidden className="h-6 w-6 text-gold-500" /><span><b>모드 C</b><br /><span className="text-sm muted">실제 로컬 AI 연결 (선택)</span></span></a>
        </nav>
      </PageHeader>

      <section className="section" id="mode-a">
        <div className="container-page">
          <SectionTitle eyebrow="Mode A · Simulation" title="모드 A: 설치 없이 개념 학습">
            실제 AI 모델을 실행하지 않습니다. 모든 데이터와 “AI 답변”은 교육용으로 직접 만든 가상 자료입니다.
          </SectionTitle>
          <ModelTabs id="mode-a" cell={<CellGemmaConceptLab />} med={<MedGemmaConceptLab />} />
        </div>
      </section>

      <section className="section bg-cream-50 dark:bg-navy-900/50" id="mode-b">
        <div className="container-page">
          <SectionTitle eyebrow="Mode B · Official Cloud" title="모드 B: 공식 클라우드 실습">
            실제 모델을 공식 클라우드 환경에서 실행합니다. 아래 버튼은 모두 외부 공식 페이지로 이동합니다.
          </SectionTitle>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="card">
              <h3 className="text-lg">CellGemma</h3>
              <p className="mt-2 text-sm muted">공식 Gemma 문서가 안내하는 두 가지 클라우드 경로입니다(2026-12-08 원문 확인). 온라인 데모는 <Link to="/my-ai#cellgemma" className="underline">내 AI 연결</Link> 페이지 안에서도 열 수 있습니다.</p>
              <ul className="mt-3 space-y-1 text-sm">
                <li><ExternalLink href="https://huggingface.co/spaces/google/cellgemma">공식 온라인 데모 (Hugging Face Space)</ExternalLink></li>
                <li><ExternalLink href="https://colab.research.google.com/github/google-gemma/docs/blob/main/docs/notebooks/cellgemma-inference.ipynb">공식 Colab 노트북 (추론 예제)</ExternalLink></li>
                <li><ExternalLink href="https://huggingface.co/google/cellgemma-e4b">Hugging Face 공식 모델 카드</ExternalLink></li>
              </ul>
            </div>
            <div className="card">
              <h3 className="text-lg">MedGemma 2</h3>
              <p className="mt-2 text-sm muted">공식 Get started 문서에서 노트북·클라우드 실행 경로를 확인하세요. MedGemma 2 전용 Colab 주소는 이 사이트에서 직접 확인하지 못했습니다.</p>
              <ul className="mt-3 space-y-1 text-sm">
                <li><ExternalLink href="https://developers.google.com/health-ai-developer-foundations/medgemma/get-started">Get started with MedGemma 2</ExternalLink></li>
                <li><ExternalLink href="https://huggingface.co/google/medgemma-2-E4B-it">Hugging Face: google/medgemma-2-E4B-it</ExternalLink></li>
              </ul>
            </div>
          </div>
          <div className="mt-6"><Callout tone="info" title="클라우드 실습 전에 알아 두세요">
            <ul className="list-disc space-y-1 pl-5">
              <li><b>계정</b>: Colab·AI Studio는 Google 계정, 모델 다운로드는 Hugging Face 계정과 약관 동의가 필요할 수 있습니다.</li>
              <li><b>GPU 할당 제한</b>: 무료 Colab은 GPU 종류와 사용 시간이 제한되고, 사용량이 많으면 GPU를 받지 못할 수 있습니다.</li>
              <li><b>비용</b>: 유료 요금제, 컴퓨팅 단위, 클라우드 GPU를 쓰면 비용이 발생할 수 있습니다.</li>
              <li><b>데이터</b>: 클라우드에 올린 데이터는 외부 서버로 이동합니다. 민감 정보를 올리지 마세요.</li>
            </ul>
          </Callout></div>
        </div>
      </section>

      <section className="section" id="mode-c">
        <div className="container-page">
          <SectionTitle eyebrow="Mode C · Local Runtime" title="모드 C: 실제 로컬 AI 연결">
            내 PC에서 실행 중인 AI를 이 사이트가 찾아 연결합니다. 두 모델은 사용 방식이 달라 같은 채팅 화면을 억지로 적용하지 않았습니다.
          </SectionTitle>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="card"><h3 className="text-lg">MedGemma 2 · 대화</h3><p className="mt-2 text-sm muted">내 PC의 LiteRT-LM 서버와 연결해 여러 번 주고받는 대화를 나눕니다. 답변은 생성되는 대로 실시간으로 표시됩니다.</p></div>
            <div className="card"><h3 className="text-lg">CellGemma · 예측</h3><p className="mt-2 text-sm muted">비대화형 모델이라 채팅 대신 공식 예제 예측을 실행하고, 변화가 큰 유전자 순위를 표로 봅니다. 공식 온라인 데모도 함께 제공합니다.</p></div>
          </div>
          <Link to="/my-ai" className="btn-gold mt-5" data-testid="lab-my-ai"><Radar aria-hidden className="h-4 w-4" />내 AI 연결하기 페이지로</Link>
        </div>
      </section>
    </>
  );
}
