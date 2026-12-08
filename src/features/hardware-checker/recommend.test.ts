import { describe, expect, it } from 'vitest';
import { DEFAULT_INPUT, recommend, type HardwareInput } from './recommend';

const base: HardwareInput = { ...DEFAULT_INPUT };

describe('recommend()', () => {
  it('RTX 4060 8GB + 16GB RAM 윈도우 → MedGemma 2 E4B 양자화(LiteRT-LM) 우선 추천', () => {
    const r = recommend({ ...base, os: 'windows', gpu: 'nvidia', vramGB: 8, ramGB: 16 });
    expect(r.primary?.variantId).toBe('medgemma-2-e4b-litert');
    expect(r.primary?.feasibility).toBe('recommended');
    const bf16 = r.assessments.find((a) => a.variantId === 'medgemma-2-e4b-bf16');
    expect(bf16?.feasibility).toBe('not-recommended');
  });

  it('VRAM 이 충분해도 시스템 RAM 이 부족하면 LiteRT 판정이 낮아진다', () => {
    const r = recommend({ ...base, ramGB: 8, vramGB: 8 });
    expect(r.primary?.feasibility).toBe('possible-slow');
    const r2 = recommend({ ...base, ramGB: 4 });
    expect(r2.primary).toBeNull();
  });

  it('GPU 가 없으면 CPU 백엔드를 안내한다', () => {
    const r = recommend({ ...base, gpu: 'none', vramGB: 0, ramGB: 16 });
    expect(r.primary?.reasons.join(' ')).toContain('--backend=cpu');
  });

  it('지원 확인되지 않은 OS 는 로컬 비추천', () => {
    const r = recommend({ ...base, os: 'chromeos' });
    expect(r.primary).toBeNull();
  });

  it('26B MoE 는 80GB 이상 GPU 에서만 추천', () => {
    expect(recommend({ ...base, vramGB: 48 }).assessments.find((a) => a.variantId === 'medgemma-2-26b-moe')?.feasibility).toBe('not-recommended');
    expect(recommend({ ...base, vramGB: 80 }).assessments.find((a) => a.variantId === 'medgemma-2-26b-moe')?.feasibility).toBe('recommended');
  });

  it('E4B 16비트: NVIDIA 24GB 추천, Apple 통합메모리는 테스트 필요', () => {
    expect(recommend({ ...base, vramGB: 24 }).assessments[1].feasibility).toBe('recommended');
    const mac = recommend({ ...base, os: 'macos', gpu: 'apple', vramGB: 0, ramGB: 64 });
    expect(mac.assessments[1].feasibility).toBe('needs-test');
  });

  it('CellGemma 는 공식 사양 미확인이므로 절대 recommended 가 되지 않는다', () => {
    for (const vramGB of [0, 8, 16, 24, 80]) {
      const a = recommend({ ...base, vramGB }).assessments.find((x) => x.variantId === 'cellgemma-e4b');
      expect(a?.feasibility).not.toBe('recommended');
    }
  });

  it('클라우드 선호 시 primary 없음, 저장 공간 부족 경고', () => {
    const r = recommend({ ...base, preference: 'cloud', storageGB: 10 });
    expect(r.primary).toBeNull();
    expect(r.warnings.length).toBeGreaterThan(0);
  });
});
