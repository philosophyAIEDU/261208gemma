import { describe, expect, it, vi } from 'vitest';
import { checkStatus, detectSensitive, extractModelIds, isAllowedBaseUrl, modelParam, parseSSE, streamChat, trimHistory, type ChatMessage } from './client';
import { checkBridge, runBridgePreset } from './cellgemmaBridge';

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


describe('대화 · 스트리밍', () => {
  it('SSE 조각을 이어 붙이고 미완성 줄은 남긴다', () => {
    const a = parseSSE('data: {"choices":[{"delta":{"role":"assistant"}}]}\n\ndata: {"choices":[{"delta":{"content":"Hel"}}]}\n\ndata: {"choi');
    expect(a.deltas).toEqual(['Hel']);
    expect(a.rest).toBe('data: {"choi');
    const b = parseSSE(a.rest + 'ces":[{"delta":{"content":"lo"}}]}\n\ndata: [DONE]\n\n');
    expect(b.deltas).toEqual(['lo']);
    expect(b.done).toBe(true);
  });

  it('실행 장치 선택은 model 값 뒤에 붙인다', () => {
    expect(modelParam('medgemma-2-e4b', 'auto')).toBe('medgemma-2-e4b');
    expect(modelParam('medgemma-2-e4b', 'cpu')).toBe('medgemma-2-e4b,cpu');
  });

  it('긴 대화는 최근 메시지만, 사용자 메시지부터 보낸다', () => {
    const h: ChatMessage[] = Array.from({ length: 20 }, (_, i) => ({ role: i % 2 ? 'assistant' : 'user', content: String(i) }));
    const t = trimHistory(h, 5);
    expect(t[0].role).toBe('user');
    expect(t.at(-1)!.content).toBe('19');
  });

  it('스트리밍 응답을 조각별로 전달하고 시스템 안내를 붙인다', async () => {
    const body = 'data: {"choices":[{"delta":{"content":"A"}}]}\n\ndata: {"choices":[{"delta":{"content":"B"}}]}\n\ndata: [DONE]\n\n';
    let sent: { messages: { role: string }[]; stream: boolean } | null = null;
    const fake = (async (_u: string, init: RequestInit) => {
      sent = JSON.parse(String(init.body));
      return new Response(body, { headers: { 'content-type': 'text/event-stream' } });
    }) as unknown as typeof fetch;
    const got: string[] = [];
    const full = await streamChat('http://127.0.0.1:9379', 'm', [{ role: 'user', content: 'q' }], (d) => got.push(d), undefined, fake);
    expect(full).toBe('AB');
    expect(got).toEqual(['A', 'B']);
    expect(sent!.stream).toBe(true);
    expect(sent!.messages[0].role).toBe('system');
  });

  it('외부 주소로는 대화를 보내지 않는다', async () => {
    await expect(streamChat('https://example.com', 'm', [], () => {})).rejects.toThrow();
  });
});

describe('CellGemma 브리지 클라이언트', () => {
  const health = { service: 'cellgemma-bridge', version: '1', model: 'google/cellgemma-e4b', status: 'ready', message: '', device: 'cuda:0', busy: false, presets: [], allowed_tokens: [] };
  it('준비 완료/준비 중/다른 프로그램/연결 불가를 구분한다', async () => {
    const f = (j: unknown, status = 200) => (async () => new Response(JSON.stringify(j), { status })) as unknown as typeof fetch;
    expect((await checkBridge(f(health))).state).toBe('ready');
    expect((await checkBridge(f({ ...health, status: 'loading' }))).state).toBe('loading');
    expect((await checkBridge(f({ hello: 1 }))).state).toBe('not-bridge');
    expect((await checkBridge(f({}, 403))).state).toBe('error');
    const refused = (async () => { throw new TypeError('Failed to fetch'); }) as unknown as typeof fetch;
    expect((await checkBridge(refused)).state).toBe('unreachable');
  });
  it('브리지 오류 메시지를 그대로 보여 준다', async () => {
    const f = (async () => new Response(JSON.stringify({ error: '공식 예제만 실행할 수 있습니다.' }), { status: 400 })) as unknown as typeof fetch;
    await expect(runBridgePreset('x', 0, 1024, undefined, f)).rejects.toThrow('공식 예제만');
  });
});
