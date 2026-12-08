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
          : '서버는 응답했지만 등록된 모델이 없습니다. “모델 등록(import)” 명령을 한 번 실행한 뒤 “다시 확인”을 누르세요(서버는 켜 둔 채로 괜찮습니다).',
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
        : '서버에 연결하지 못했습니다. ① 서버를 켰는지 ② 서버 명령에 --cors-origin(이 사이트 주소)을 넣었는지 ③ 브라우저가 “로컬 네트워크 접근”을 물었을 때 허용했는지 확인하세요.',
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

/* ---------------- 대화(여러 턴) · 스트리밍 ---------------- */

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export type BackendChoice = 'auto' | 'gpu' | 'cpu';

/** LiteRT-LM serve 는 model 값 "<id>,<backend>" 형식으로 실행 장치를 받습니다(0.20.1 소스 확인). */
export function modelParam(model: string, backend: BackendChoice) {
  return backend === 'auto' ? model : `${model},${backend}`;
}

/** 최근 대화만 보냅니다(긴 대화로 메모리가 부족해지는 것을 방지). */
export function trimHistory(messages: ChatMessage[], maxMessages = 12): ChatMessage[] {
  const recent = messages.slice(-maxMessages);
  // 첫 메시지는 항상 사용자 메시지가 되도록 맞춥니다.
  while (recent.length && recent[0].role !== 'user') recent.shift();
  return recent;
}

/** OpenAI 호환 SSE 조각을 해석합니다. 남은(미완성) 줄은 rest 로 돌려줍니다. */
export function parseSSE(buffer: string): { deltas: string[]; done: boolean; rest: string } {
  const lines = buffer.split(/\r?\n/);
  const rest = lines.pop() ?? '';
  const deltas: string[] = [];
  let done = false;
  for (const line of lines) {
    const t = line.trim();
    if (!t.startsWith('data:')) continue;
    const data = t.slice(5).trim();
    if (data === '[DONE]') {
      done = true;
      continue;
    }
    try {
      const j = JSON.parse(data) as { choices?: { delta?: { content?: string | null } }[] };
      const c = j.choices?.[0]?.delta?.content;
      if (typeof c === 'string' && c) deltas.push(c);
    } catch {
      /* 형식이 다른 줄은 무시 */
    }
  }
  return { deltas, done, rest };
}

/**
 * 여러 턴 대화를 스트리밍으로 보냅니다. onDelta 로 글자가 생성되는 대로 전달합니다.
 * signal 로 중단할 수 있습니다. 반환값은 전체 답변입니다.
 */
export async function streamChat(
  baseUrl: string,
  model: string,
  history: ChatMessage[],
  onDelta: (text: string) => void,
  signal?: AbortSignal,
  fetchImpl: typeof fetch = fetch,
): Promise<string> {
  if (!isAllowedBaseUrl(baseUrl)) throw new Error('허용되지 않은 주소입니다.');
  const res = await fetchImpl(`${normalizeBase(baseUrl)}/v1/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal,
    body: JSON.stringify({
      model,
      stream: true,
      messages: [{ role: 'system', content: EDU_SYSTEM_PROMPT }, ...trimHistory(history)],
    }),
  });
  if (!res.ok) {
    let detail = '';
    try {
      detail = (await res.text()).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 300);
    } catch {
      /* ignore */
    }
    throw new Error(`서버 오류 (${res.status})${detail ? `: ${detail}` : ''}`);
  }
  const ctype = res.headers.get('content-type') ?? '';
  // 스트리밍을 지원하지 않는 서버라면 일반 JSON 응답으로 처리
  if (!ctype.includes('event-stream') || !res.body) {
    const json = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    const content = json.choices?.[0]?.message?.content;
    if (typeof content !== 'string') throw new Error('응답 형식을 해석할 수 없습니다.');
    onDelta(content);
    return content;
  }
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buf = '';
  let full = '';
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += decoder.decode(value, { stream: true });
    const parsed = parseSSE(buf);
    buf = parsed.rest;
    for (const d of parsed.deltas) {
      full += d;
      onDelta(d);
    }
    if (parsed.done) break;
  }
  if (buf) {
    const parsed = parseSSE(buf + '\n');
    for (const d of parsed.deltas) {
      full += d;
      onDelta(d);
    }
  }
  return full;
}
