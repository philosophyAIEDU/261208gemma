import { describe, expect, it, vi } from 'vitest';
import { checkStatus, detectSensitive, extractModelIds, isAllowedBaseUrl } from './client';

const json = (body: unknown, status = 200) =>
  ({ ok: status >= 200 && status < 300, status, json: async () => body }) as Response;

describe('local runtime client', () => {
  it('loopback 주소와 프록시 경로만 허용한다', () => {
    expect(isAllowedBaseUrl('http://127.0.0.1:9379')).toBe(true);
    expect(isAllowedBaseUrl('http://localhost:8080')).toBe(true);
    expect(isAllowedBaseUrl('/local-llm')).toBe(true);
    expect(isAllowedBaseUrl('http://192.168.0.10:9379')).toBe(false);
    expect(isAllowedBaseUrl('https://example.com')).toBe(false);
  });

  it('모델 목록 파싱', () => {
    expect(extractModelIds({ data: [{ id: 'a' }, { id: 'b' }, { x: 1 }] })).toEqual(['a', 'b']);
    expect(extractModelIds(null)).toEqual([]);
  });

  it('MedGemma 2 모델이 있으면 연결 성공', async () => {
    const f = vi.fn().mockResolvedValue(json({ data: [{ id: 'medgemma-2-e4b-it' }] }));
    const r = await checkStatus('http://127.0.0.1:9379', f as unknown as typeof fetch);
    expect(r.state).toBe('connected');
    expect(f).toHaveBeenCalledWith('http://127.0.0.1:9379/v1/models', expect.anything());
  });

  it('다른 모델이면 모델 불일치', async () => {
    const f = vi.fn().mockResolvedValue(json({ data: [{ id: 'gemma-4-e4b' }] }));
    expect((await checkStatus('/local-llm', f as unknown as typeof fetch)).state).toBe('model-mismatch');
  });

  it('HTTP 오류면 서버 오류', async () => {
    const f = vi.fn().mockResolvedValue(json({}, 500));
    expect((await checkStatus('/local-llm', f as unknown as typeof fetch)).state).toBe('server-error');
  });

  it('네트워크 실패면 연결 불가 — 절대 성공으로 표시하지 않음', async () => {
    const f = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'));
    expect((await checkStatus('/local-llm', f as unknown as typeof fetch)).state).toBe('unreachable');
  });

  it('외부 주소는 요청하지 않는다', async () => {
    const f = vi.fn();
    const r = await checkStatus('http://10.0.0.5:9379', f as unknown as typeof fetch);
    expect(f).not.toHaveBeenCalled();
    expect(r.state).toBe('server-error');
  });

  it('민감 정보 패턴 감지', () => {
    expect(detectSensitive('연락처 010-1234-5678')).toContain('휴대전화 번호 형태');
    expect(detectSensitive('가상 사례: 45세 환자')).toEqual([]);
  });
});
