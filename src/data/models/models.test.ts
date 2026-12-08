import { describe, expect, it } from 'vitest';
import { models } from './index';

describe('모델 데이터 무결성', () => {
  it('id/slug 가 고유하다', () => {
    expect(new Set(models.map((m) => m.id)).size).toBe(models.length);
    expect(new Set(models.map((m) => m.slug)).size).toBe(models.length);
  });

  it('필수 필드를 모두 가진다', () => {
    for (const m of models) {
      for (const key of ['id', 'name', 'developer', 'releaseDate', 'description', 'architecture', 'modelVariants', 'supportedModalities', 'license', 'officialSources', 'downloadOptions', 'supportedRuntimes', 'hardwareRequirements', 'educationalUseCases', 'limitations', 'verificationStatus', 'lastVerifiedAt'] as const) {
        expect(m[key], `${m.id}.${key}`).toBeDefined();
      }
      expect(m.lastVerifiedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it('외부 링크는 모두 https 이다', () => {
    for (const m of models) {
      for (const s of m.officialSources) expect(s.url).toMatch(/^https:\/\//);
      for (const o of m.downloadOptions) {
        if (o.action.kind !== 'open-guide') expect(o.action.url).toMatch(/^https:\/\//);
      }
    }
  });

  it('sourceIds 는 실제 존재하는 출처를 가리킨다', () => {
    for (const m of models) {
      const ids = new Set(m.officialSources.map((s) => s.id));
      const refs = [
        ...m.keyFacts.flatMap((f) => f.sourceIds ?? []),
        ...m.downloadOptions.flatMap((o) => o.steps.flatMap((s) => s.sourceIds ?? [])),
        ...(m.researchCase?.sourceIds ?? []),
      ];
      for (const r of refs) expect(ids.has(r), `${m.id}: ${r}`).toBe(true);
    }
  });

  it('미확인 크기에는 수치를 넣지 않는다', () => {
    for (const m of models)
      for (const v of m.modelVariants) {
        if (v.downloadSize.status === 'unverified') expect(v.downloadSize.gb).toBeUndefined();
        if (v.inferenceMemory.status === 'unverified') expect(v.inferenceMemory.gb).toBeUndefined();
      }
  });

  it('비대화형 모델은 채팅 런타임을 지원한다고 표시하지 않는다', () => {
    const cg = models.find((m) => m.id === 'cellgemma')!;
    expect(cg.interaction).toBe('non-conversational');
    expect(cg.supportedRuntimes.find((r) => r.name.includes('Ollama'))?.status).toBe('not-confirmed');
  });

  it('다운로드 버튼 라벨이 동작(페이지 이동/파일 다운로드)을 구분한다', () => {
    for (const m of models)
      for (const o of m.downloadOptions) {
        if (o.action.kind === 'open-official-page') expect(o.action.label).toMatch(/이동/);
        expect(o.action.kind).not.toBe('start-file-download');
      }
  });
});
