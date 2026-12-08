/** localStorage 래퍼 — 저장 불가 환경(시크릿 모드, SSR)에서도 오류 없이 동작합니다. */
const PREFIX = 'poal:';

export function readStorage<T>(key: string, fallback: T): T {
  try {
    if (typeof window === 'undefined') return fallback;
    const raw = window.localStorage.getItem(PREFIX + key);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

export function writeStorage<T>(key: string, value: T): void {
  try {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent('poal-storage', { detail: key }));
  } catch {
    /* 저장 실패는 무시 (용량 초과, 차단 등) */
  }
}

export const STORAGE_KEYS = {
  progress: 'progress',
  favorites: 'favorites',
  settings: 'settings',
  hardware: 'hardware-input',
  localRuntime: 'local-runtime',
} as const;
