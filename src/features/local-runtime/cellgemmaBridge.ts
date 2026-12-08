/**
 * CellGemma 로컬 브리지(public/tools/cellgemma_bridge.py) 클라이언트.
 * 브리지는 공식 모델 카드 예제만 실행하며, 이 클라이언트도 임의의 프롬프트를 보내지 않습니다.
 */
export const CELLGEMMA_BRIDGE_URL = 'http://127.0.0.1:9380';

export type BridgeState = 'idle' | 'checking' | 'ready' | 'loading' | 'error' | 'unreachable' | 'not-bridge';

export interface BridgePreset {
  id: string;
  label: string;
  dataset: string;
  available: boolean;
  n_cells: number;
}

export interface BridgeHealth {
  service: string;
  version: string;
  model: string;
  status: 'starting' | 'loading' | 'ready' | 'error';
  message: string;
  device: string | null;
  busy: boolean;
  presets: BridgePreset[];
  allowed_tokens: number[];
}

export interface BridgeCheck {
  state: BridgeState;
  message: string;
  health?: BridgeHealth;
}

export interface PredictResult {
  preset: string;
  dataset: string;
  cell_index: number;
  max_new_tokens: number;
  elapsed_seconds: number;
  up: string[];
  down: string[];
  n_up: number;
  n_down: number;
  top_lfc: { gene: string; lfc: number }[];
  raw_output: string;
}

function isHealth(j: unknown): j is BridgeHealth {
  if (!j || typeof j !== 'object') return false;
  const o = j as Record<string, unknown>;
  return o.service === 'cellgemma-bridge' && typeof o.status === 'string' && Array.isArray(o.presets);
}

export async function checkBridge(fetchImpl: typeof fetch = fetch, timeoutMs = 4000): Promise<BridgeCheck> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetchImpl(`${CELLGEMMA_BRIDGE_URL}/health`, { signal: controller.signal });
    if (!res.ok) return { state: 'error', message: `브리지가 오류(${res.status})를 반환했습니다. 실행 명령의 --allow-origin 값이 이 사이트 주소와 같은지 확인하세요.` };
    let j: unknown;
    try {
      j = await res.json();
    } catch {
      return { state: 'not-bridge', message: '9380 포트의 프로그램이 CellGemma 브리지가 아닙니다.' };
    }
    if (!isHealth(j)) return { state: 'not-bridge', message: '9380 포트의 프로그램이 CellGemma 브리지가 아닙니다.' };
    if (j.status === 'ready') return { state: 'ready', message: `연결 성공 — ${j.model} 준비 완료 (실행 장치: ${j.device ?? '알 수 없음'})`, health: j };
    if (j.status === 'error') return { state: 'error', message: j.message, health: j };
    return { state: 'loading', message: `브리지는 켜졌고 모델을 준비하는 중입니다: ${j.message}`, health: j };
  } catch (err) {
    const aborted = err instanceof DOMException && err.name === 'AbortError';
    return {
      state: 'unreachable',
      message: aborted
        ? '응답 시간이 초과되었습니다.'
        : 'CellGemma 브리지를 찾지 못했습니다. 브리지를 실행했는지, --allow-origin 에 이 사이트 주소를 넣었는지, 브라우저의 “로컬 네트워크 접근” 질문을 허용했는지 확인하세요.',
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function runBridgePreset(
  preset: string,
  cellIndex: number,
  maxNewTokens: number,
  signal?: AbortSignal,
  fetchImpl: typeof fetch = fetch,
): Promise<PredictResult> {
  const res = await fetchImpl(`${CELLGEMMA_BRIDGE_URL}/predict`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal,
    body: JSON.stringify({ preset, cell_index: cellIndex, max_new_tokens: maxNewTokens }),
  });
  let j: unknown = null;
  try {
    j = await res.json();
  } catch {
    /* ignore */
  }
  if (!res.ok) {
    const msg = j && typeof j === 'object' && typeof (j as { error?: unknown }).error === 'string' ? (j as { error: string }).error : `오류 ${res.status}`;
    throw new Error(msg);
  }
  const r = j as PredictResult;
  if (!r || !Array.isArray(r.up) || !Array.isArray(r.down) || typeof r.raw_output !== 'string') throw new Error('응답 형식을 해석할 수 없습니다.');
  return r;
}
