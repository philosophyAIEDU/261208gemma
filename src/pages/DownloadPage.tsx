import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { DownloadWizard, VariantSummaryCard } from '@/features/download-center/DownloadWizard';
import { Callout, PageHeader, SectionTitle } from '@/components/ui';
import { models } from '@/data/models';

export default function DownloadPage() {
  return (
    <>
      <PageHeader eyebrow="Download Center" title="다운로드 센터" lead="모델 파일은 수 GB에서 수십 GB에 이를 수 있습니다. 이 사이트는 파일을 직접 보관하지 않고, 공식 배포처(Hugging Face 등)로 안내합니다.">
        <div className="mt-6 max-w-3xl space-y-3">
          <Link to="/start" className="card flex flex-wrap items-center gap-4 border-2 border-gold-400 p-5 hover:bg-gold-300/10" data-testid="easy-banner">
            <Sparkles aria-hidden className="h-8 w-8 shrink-0 text-gold-500" />
            <span className="flex-1"><span className="block text-lg font-bold">처음이신가요? “처음 시작하기”로 가세요</span><span className="block text-sm muted">운영체제만 고르면 복사·붙여넣기 4번으로 MedGemma 2를 실행합니다. 아래 다운로드 센터는 여러 모델·방식을 비교하려는 분을 위한 화면입니다.</span></span>
            <span className="btn-gold">쉬운 4단계 시작 →</span>
          </Link>
          <Callout tone="info" title="버튼 이름을 확인하세요">“공식 모델 페이지로 이동”은 외부 공식 페이지를 엽니다. 이 사이트의 어떤 버튼도 모델 파일 다운로드를 직접 시작하지 않으며, 가짜 진행률이나 완료 메시지를 표시하지 않습니다. 실제 다운로드는 공식 페이지 또는 여러분의 터미널에서 진행됩니다.</Callout>
        </div>
      </PageHeader>
      <section className="section"><div className="container-page"><DownloadWizard /></div></section>
      <section className="section bg-cream-50 dark:bg-navy-900/50">
        <div className="container-page">
          <SectionTitle eyebrow="All Models" title="전체 모델 카드" />
          <div className="grid gap-6 lg:grid-cols-2">
            {models.flatMap((m) => m.modelVariants.map((v) => <VariantSummaryCard key={v.id} model={m} variant={v} options={m.downloadOptions.filter((o) => o.variantId === v.id)} />))}
          </div>
        </div>
      </section>
    </>
  );
}
