import { useCallback, useEffect, useState } from 'react';
import { readStorage, writeStorage } from '@/utils/storage';

/**
 * localStorage 와 동기화되는 상태.
 * 사전 렌더링된 HTML과 일치하도록 첫 렌더에서는 기본값을 사용하고,
 * 마운트 직후 저장된 값을 불러옵니다.
 */
export function useLocalStorage<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setValue(readStorage(key, initial));
    setLoaded(true);
    const onChange = (e: Event) => {
      if ((e as CustomEvent).detail === key) setValue(readStorage(key, initial));
    };
    window.addEventListener('poal-storage', onChange);
    return () => window.removeEventListener('poal-storage', onChange);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const update = useCallback(
    (next: T | ((prev: T) => T)) => {
      setValue((prev) => {
        const resolved = typeof next === 'function' ? (next as (p: T) => T)(prev) : next;
        writeStorage(key, resolved);
        return resolved;
      });
    },
    [key],
  );

  return [value, update, loaded] as const;
}
