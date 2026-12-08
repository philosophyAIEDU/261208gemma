/**
 * LiteRT-LM OpenAI 호환 로컬 서버 클라이언트 (MedGemma 2 전용).
 * CellGemma는 비대화형 모델이므로 이 클라이언트를 사용하지 않습니다.
 *
 * 상태는 실제 서버 응답을 확인한 경우에만 'connected' 가 됩니다.
 */

export type ConnectionState = 'idle' | 'checking' | 'connected' | 'model-mismatch' | 'server-error' | 'unreachable';

export interface StatusResult {
  state: ConnectionState;
  message: string;
  models: string[];
  matchedModel?: string;
  httpStatus?: number;
}

export const DEFAULT_DIRECT_URL = 'http://127.0.0.1:9379';
export const PROXY_URL = '/local-llm';
export const EXPECTED_MODEL_HINT = 'medgemma-2';

/** loopback 주소 또는 같은 출처 프록시 경로만 허용합니다. */
export function isAllowedBaseUrl(raw: string): boolean {
  if (raw === PROXY_URL) return true;
  try {
    const u = new URL(raw);
    return (u.protocol === 'http:' || u.protocol === 'https:') && ['127.0.0.1', 'localhost', '[::1]'].includes(u.hostname);
  } catch {
    return false;
  }
}

export function normalizeBase(raw: string) {
  return raw.replace(/\/+$/, '');
}

export function extractModelIds(json: unknown): string[] {
  if (!json || typeof json !== 'object') return [];
  const data = (json as { data?: unknown }).data;
  if (!Array.isArray(data)) return [];
  return data
    .map((m) => (m && typeof m === 'object' && typeof (m as { id?: unknown }).id === 'string' ? (m as { id: string }).id : null))
    .filter((x): x is string => !!x);
}

export async function checkStatus(baseUrl: string, fetchImpl: typeof fetch = fetch, timeoutMs = 5000): Promise<StatusResult> {
  if (!isAllowedBaseUrl(baseUrl)) {
    return { state: 'server-error', message: '보안을 위해 127.0.0.1 / localhost 주소 또는 /local-llm 프록시만 허용합니다.', models: [] };
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetchImpl(`${normalizeBase(baseUrl)}/v1/models`, { signal: controller.signal });
    if (!res.ok) {
      return { state: 'server-error', httpStatus: res.status, message: `서버가 응답했지만 오류 상태(${res.status})를 반환했습니다.`, models: [] };
    }
    let json: unknown;
    try {
      json = await res.json();
    } catch {
      return { state: 'server-error', message: '서버 응답을 JSON으로 해석할 수 없습니다. LiteRT-LM 서버 주소가 맞는지 확인하세요.', models: [] };
    }
    const models = extractModelIds(json);
    const matched = models.find((id) => id.toLowerCase().includes(EXPECTED_MODEL_HINT));
    if (!matched) {
      return {
        state: 'model-mismatch',
        message: models.length
          ? `서버는 응답했지만 MedGemma 2 모델을 찾지 못했습니다. 현재 모델: ${models.join(', ')}`
          : '서버는 응답했지만 모델 목록이 비어 있습니다. 먼저 litert-lm run 으로 모델을 내려받았는지 확인하세요.',
        models,
      };
    }
    return { state: 'connected', message: `연결 성공 — 서버 응답에서 ${matched} 모델을 확인했습니다.`, models, matchedModel: matched };
  } catch (err) {
    const aborted = err instanceof DOMException && err.name === 'AbortError';
    return {
      state: 'unreachable',
      message: aborted
        ? '응답 시간이 초과되었습니다. 서버가 실행 중인지 확인하세요.'
        : '서버에 연결하지 못했습니다. 서버가 꺼져 있거나, 브라우저 보안 정책(CORS·로컬 네트워크 접근 제한)으로 차단되었을 수 있습니다.',
      models: [],
    };
  } finally {
    clearTimeout(timer);
  }
}

export const EDU_SYSTEM_PROMPT =
  'You are assisting a university instructor in an educational setting. All cases are fictional teaching materials. ' +
  'Do not provide diagnosis, prescriptions, or treatment recommendations for real patients. ' +
  'Explain reasoning, cite uncertainty, and remind the reader that outputs must be verified by qualified professionals.';

export async function sendChat(
  baseUrl: string,
  model: string,
  prompt: string,
  fetchImpl: typeof fetch = fetch,
  timeoutMs = 120000,
): Promise<string> {
  if (!isAllowedBaseUrl(baseUrl)) throw new Error('허용되지 않은 주소입니다.');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetchImpl(`${normalizeBase(baseUrl)}/v1/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: EDU_SYSTEM_PROMPT },
          { role: 'user', content: prompt },
        ],
      }),
    });
    if (!res.ok) throw new Error(`서버 오류 (${res.status})`);
    const json = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    const content = json.choices?.[0]?.message?.content;
    if (typeof content !== 'string') throw new Error('응답 형식을 해석할 수 없습니다.');
    return content;
  } finally {
    clearTimeout(timer);
  }
}

/** 개인정보로 보이는 패턴(주민번호, 전화번호, 이메일)을 간단히 감지합니다. 완벽하지 않으므로 사용자 주의가 우선입니다. */
export function detectSensitive(text: string): string[] {
  const hits: string[] = [];
  if (/\d{6}\s*-\s*[1-4]\d{6}/.test(text)) hits.push('주민등록번호 형태');
  if (/01[016789]-?\d{3,4}-?\d{4}/.test(text)) hits.push('휴대전화 번호 형태');
  if (/[\w.+-]+@[\w-]+\.[\w.]+/.test(text)) hits.push('이메일 주소');
  if (/(환자\s*번호|등록\s*번호|MRN)\s*[:：]?\s*\d+/i.test(text)) hits.push('환자 식별 번호 형태');
  return hits;
}
