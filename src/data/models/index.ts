import type { AIModel, ModelVariant } from '@/types/model';
import { cellgemma } from './cellgemma';
import { medgemma2 } from './medgemma2';

/**
 * 모델 레지스트리.
 * 새 모델 추가: 파일을 만들고 이 배열에 넣으면 /models/:slug 페이지,
 * 다운로드 센터 카드, 비교표, 사이트맵이 자동으로 생성됩니다.
 */
export const models: AIModel[] = [cellgemma, medgemma2];

export function getModelBySlug(slug: string | undefined): AIModel | undefined {
  return models.find((m) => m.slug === slug);
}

export function getAllVariants(): { model: AIModel; variant: ModelVariant }[] {
  return models.flatMap((model) => model.modelVariants.map((variant) => ({ model, variant })));
}

export function findSource(model: AIModel, id: string) {
  return model.officialSources.find((s) => s.id === id);
}
