import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CarAnalogy, DataFlowDiagram } from '@/components/illustrations';
import { Callout, JsonLd, Markdown, PageHeader, SectionTitle } from '@/components/ui';
import { concepts } from '@/data/glossary/concepts';

const groups = ['기초', '공개 방식', '하드웨어', '모델 구조', '파일과 도구', '활용 방식'] as const;

function MemoryCalculator() {
  const [params, setParams] = useState(4);
  const [bits, setBits] = useState(16);
  const gb = (params * bits) / 8;
  return (
    <div className="card" aria-labelledby="calc-title">
      <h3 id="calc-title" className="text-lg">계산해 보기: 파라미터 수와 메모리</h3>
      <p className="mt-1 text-sm muted">가중치만 계산한 단순 추정입니다. 실제 실행에는 대화 길이(컨텍스트), 실행 프로그램 등 추가 메모리가 더 필요합니다.</p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium">파라미터 수: <b>{params}B</b> ({(params * 10).toLocaleString()}억 개)
          <input type="range" min={1} max={80} value={params} onChange={(e) => setParams(Number(e.target.value))} className="mt-2 w-full accent-gold-500" />
        </label>
        <label className="text-sm font-medium">저장 비트 수
          <select value={bits} onChange={(e) => setBits(Number(e.target.value))} className="input mt-2">
            <option value={16}>16비트 (BF16, 원본에 가까움)</option>
            <option value={8}>8비트 양자화</option>
            <option value={4}>4비트 양자화</option>
          </select>
        </label>
      </div>
      <p className="mt-4 rounded-xl bg-gold-300/25 p-4 text-center text-lg">가중치 크기 ≈ <b>{gb.toFixed(1)} GB</b> <span className="text-sm muted">({params}B × {bits}비트 ÷ 8)</span></p>
    </div>
  );
}

export default function LearnPage() {
  return (
    <>
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'LearningResource', name: '공개 AI 입문', inLanguage: 'ko', educationalLevel: '입문', audience: { '@type': 'EducationalAudience', educationalRole: 'teacher' }, teaches: concepts.map((c) => c.term) }} />
      <PageHeader eyebrow="Open AI 101" title="공개 AI 입문" lead="비전공자도 이해할 수 있도록 그림, 비교표, 비유로 설명합니다. 처음 듣는 용어가 많아도 괜찮습니다 — 하나씩 연결해 보세요." />

      <section className="section">
        <div className="container-page">
          <SectionTitle eyebrow="Big Picture" title="AI 모델은 엔진, 실행 프로그램은 자동차" />
          <CarAnalogy />
          <div className="mt-4"><Callout tone="gold" title="비유의 한계">자동차 비유는 이해를 돕기 위한 단순화입니다. 실제로는 모델 파일 형식마다 맞는 실행 프로그램이 다르고(엔진 규격), 같은 모델도 양자화 방식에 따라 성능이 달라지는 등 비유와 다른 점이 많습니다.</Callout></div>
        </div>
      </section>

      <section className="section bg-cream-50 dark:bg-navy-900/50">
        <div className="container-page">
          <SectionTitle eyebrow="Data Flow" title="서비스형 AI와 로컬 AI — 내 데이터는 어디로 가나요?" />
          <DataFlowDiagram />
          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <caption className="sr-only">서비스형 AI와 공개 모델 비교</caption>
              <thead><tr className="border-b border-cream-200 dark:border-navy-700"><th className="p-3">구분</th><th className="p-3">서비스형 AI (예: 챗봇 서비스)</th><th className="p-3">공개 모델 (로컬 실행)</th></tr></thead>
              <tbody>
                {[
                  ['실행 위치', '회사 서버', '내 PC·기관 서버'],
                  ['시작 난이도', '가입 후 바로 사용', '설치·설정 필요'],
                  ['데이터 이동', '외부 서버로 전송', '기기 안에서 처리 가능'],
                  ['비용', '구독·사용량 요금', '하드웨어·전기·관리 시간'],
                  ['수정·연구', '제한적', '가중치 분석·파인튜닝 가능(약관 범위 내)'],
                  ['책임', '서비스 회사가 일부 부담', '운영자(나)가 부담'],
                ].map((r) => <tr key={r[0]} className="border-b border-cream-200 dark:border-navy-800"><th scope="row" className="p-3 font-semibold">{r[0]}</th><td className="p-3">{r[1]}</td><td className="p-3">{r[2]}</td></tr>)}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container-page">
          <SectionTitle eyebrow="Open Source vs Open Weights" title="오픈소스와 오픈 웨이트는 다릅니다" />
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead><tr className="border-b border-cream-200 dark:border-navy-700"><th className="p-3">구분</th><th className="p-3">오픈소스 라이선스 모델</th><th className="p-3">오픈 웨이트 + 자체 약관 모델</th></tr></thead>
              <tbody>
                {[
                  ['가중치 다운로드', '가능', '가능 (약관 동의가 필요한 경우 많음)'],
                  ['라이선스', 'OSI 승인 라이선스 (Apache 2.0 등)', '회사가 정한 이용약관'],
                  ['상업적 이용', '대체로 허용 (고지 의무 등)', '약관에 따라 제한 가능'],
                  ['재배포', '조건 충족 시 자유', '사용 제한 조건 전달 의무 등'],
                  ['이 사이트의 예', 'CellGemma (Apache 2.0)', 'MedGemma 2 (HAI-DEF 이용약관)'],
                ].map((r) => <tr key={r[0]} className="border-b border-cream-200 dark:border-navy-800"><th scope="row" className="p-3 font-semibold">{r[0]}</th><td className="p-3">{r[1]}</td><td className="p-3">{r[2]}</td></tr>)}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-sm muted">일상에서는 둘 다 “오픈소스 AI”라고 부르는 경우가 많지만, 정확한 용어로는 구분합니다. 이 사이트의 메인 문구 “오픈소스 AI”는 공개 AI 전반을 가리키는 친숙한 표현으로 사용했습니다.</p>
          <div className="mt-6"><Callout tone="warning" title="공개 모델이 항상 무료이거나 안전한 것은 아닙니다">
            <ul className="list-disc space-y-1 pl-5">
              <li>실행 하드웨어, 전기, 클라우드 GPU 비용이 듭니다.</li>
              <li>약관을 어기면 법적 책임이 생길 수 있습니다.</li>
              <li>출처가 불분명한 변환본(재업로드 파일)은 변조되었을 수 있습니다. 공식 저장소를 이용하세요.</li>
              <li>공개 모델도 틀린 답을 만들며, 로컬 실행도 보안 관리가 필요합니다.</li>
            </ul>
          </Callout></div>
        </div>
      </section>

      <section className="section bg-cream-50 dark:bg-navy-900/50">
        <div className="container-page">
          <SectionTitle eyebrow="Glossary" title="꼭 알아야 할 개념 20가지" />
          <nav aria-label="개념 목차" className="mb-8 flex flex-wrap gap-2">
            {concepts.map((c) => <a key={c.id} href={`#c-${c.id}`} className="rounded-full border border-cream-200 px-3 py-1 text-xs hover:border-gold-400 dark:border-navy-700">{c.term}</a>)}
          </nav>
          {groups.map((g) => (
            <div key={g} className="mb-10">
              <h3 className="mb-4 text-xl">{g}</h3>
              <div className="grid gap-4 md:grid-cols-2">
                {concepts.filter((c) => c.group === g).map((c) => (
                  <article key={c.id} id={`c-${c.id}`} className="card scroll-mt-32">
                    <h4 className="text-lg">{c.term} <span className="text-sm font-normal muted">{c.english}</span></h4>
                    <div className="mt-2"><Markdown>{c.body}</Markdown></div>
                    {c.analogy && <p className="mt-3 rounded-lg bg-gold-300/20 px-3 py-2 text-sm">💡 비유: {c.analogy}</p>}
                  </article>
                ))}
              </div>
            </div>
          ))}
          <MemoryCalculator />
        </div>
      </section>

      <section className="section">
        <div className="container-page">
          <SectionTitle eyebrow="Formats" title="모델 파일 형식과 실행 프로그램" />
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead><tr className="border-b border-cream-200 dark:border-navy-700"><th className="p-3">형식</th><th className="p-3">주 사용처</th><th className="p-3">실행 프로그램 예</th><th className="p-3">이 사이트에서</th></tr></thead>
              <tbody>
                <tr className="border-b border-cream-200 dark:border-navy-800"><td className="p-3 font-mono">safetensors</td><td className="p-3">Python 연구·서버</td><td className="p-3">Hugging Face Transformers</td><td className="p-3">CellGemma, MedGemma 2 16비트</td></tr>
                <tr className="border-b border-cream-200 dark:border-navy-800"><td className="p-3 font-mono">.litertlm</td><td className="p-3">온디바이스(노트북·모바일)</td><td className="p-3">LiteRT-LM</td><td className="p-3">MedGemma 2 E4B 양자화</td></tr>
                <tr className="border-b border-cream-200 dark:border-navy-800"><td className="p-3 font-mono">GGUF</td><td className="p-3">로컬 PC 양자화 모델</td><td className="p-3">llama.cpp, Ollama, LM Studio</td><td className="p-3">두 모델 모두 공식 배포 확인 안 됨</td></tr>
              </tbody>
            </table>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/hardware" className="btn-primary">다음: 내 컴퓨터 환경 확인하기</Link>
            <Link to="/faq" className="btn-outline">자주 묻는 질문 보기</Link>
          </div>
        </div>
      </section>
    </>
  );
}
