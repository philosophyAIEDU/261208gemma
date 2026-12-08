import { useState } from 'react';
import { Link } from 'react-router-dom';
import { medgemmaLocalSteps } from '@/data/models/medgemma2';
import { CommandStepCard } from '@/components/CommandGuide';
import { Callout, ExternalLink, JsonLd, PageHeader, SectionTitle } from '@/components/ui';

export default function LocalGuidePage() {
  const [shell, setShell] = useState<'bash' | 'powershell'>('powershell');
  return (
    <>
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'HowTo', name: 'MedGemma 2 E4B를 LiteRT-LM으로 로컬 실행하기', inLanguage: 'ko', step: medgemmaLocalSteps.map((s, i) => ({ '@type': 'HowToStep', position: i + 1, name: s.title, text: s.purpose })) }} />
      <PageHeader eyebrow="Local Setup Guide" title="MedGemma 2 입문자용 로컬 실행 가이드" lead="공식 LiteRT-LM 경로로 MedGemma 2 E4B 양자화 모델(.litertlm)을 내 컴퓨터에서 실행합니다. 명령어를 복사해 순서대로 붙여넣으세요.">
        <div className="mt-6 max-w-3xl space-y-3">
          <Callout tone="gold" title="더 쉬운 버전이 있습니다">명령어가 낯설다면 <Link to="/start" className="underline font-semibold">처음 시작하기(복사·붙여넣기 4번)</Link>부터 해 보세요. 이 페이지는 각 명령의 의미까지 알고 싶은 분을 위한 자세한 버전입니다.</Callout>
          <Callout tone="danger" title="교육·연구용입니다">실행 결과는 진단·처방·치료 추천이 아닙니다. 실제 환자 정보를 입력하지 마세요.</Callout>
          <Callout tone="info" title="공식 문서와 대조한 내용">
            명령어는 <ExternalLink href="https://developers.google.com/health-ai-developer-foundations/medgemma/get-started">공식 Get started 문서</ExternalLink>와 <ExternalLink href="https://developers.google.com/edge/litert-lm/models/medgemma-2">LiteRT-LM MedGemma 2 페이지</ExternalLink>를 기준으로 작성했습니다(2026-12-08, 검색 색인으로 대조). 실행 직전 공식 문서를 한 번 더 확인하세요.
            이 사이트 개발 환경에서는 실제 GPU 하드웨어로 실행 테스트를 하지 못했습니다.
          </Callout>
        </div>
      </PageHeader>
      <section className="section">
        <div className="container-page max-w-4xl">
          <SectionTitle eyebrow="Before you start" title="준비물 체크">
            <ul className="list-disc space-y-1 pl-5">
              <li>Windows 10/11, macOS, Linux 중 하나 (LiteRT-LM 지원 범위는 공식 GitHub 확인)</li>
              <li>기기 메모리 12GB 이상 권장 (추론 메모리 약 4~5GB)</li>
              <li>모델 파일을 받을 저장 공간 (정확한 크기는 저장소 Files 탭에서 확인)</li>
              <li>Hugging Face 계정</li>
            </ul>
          </SectionTitle>
          <div role="radiogroup" aria-label="내 운영체제" className="mb-6 flex flex-wrap gap-2">
            <span className="self-center text-sm font-semibold">내 운영체제:</span>
            <button type="button" role="radio" aria-checked={shell === 'powershell'} onClick={() => setShell('powershell')} className={shell === 'powershell' ? 'btn-primary' : 'btn-outline'}>Windows (PowerShell)</button>
            <button type="button" role="radio" aria-checked={shell === 'bash'} onClick={() => setShell('bash')} className={shell === 'bash' ? 'btn-primary' : 'btn-outline'}>macOS / Linux (터미널)</button>
          </div>
          <div className="space-y-6">
            {medgemmaLocalSteps.map((s) => <CommandStepCard key={`${s.id}-${shell}`} step={s} preferredShell={shell} />)}
          </div>
          <div className="mt-10 space-y-3">
            <Callout tone="gold" title="Ollama로 실행할 수 있나요?">Google 공식 자료에서 MedGemma 2의 Ollama 모델 태그를 확인하지 못해 실행법을 제공하지 않습니다. 공식 지원이 확인되면 이 페이지에 추가하겠습니다.</Callout>
            <Callout tone="info" title="다음 단계">9단계 서버를 실행했다면 <Link to="/lab#mode-c" className="underline">AI 실습 연구실의 로컬 AI 연결</Link>에서 연결 상태를 확인해 보세요.</Callout>
          </div>
        </div>
      </section>
    </>
  );
}
