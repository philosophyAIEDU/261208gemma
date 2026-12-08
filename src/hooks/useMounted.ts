import { useEffect, useState } from 'react';

/** 브라우저 전용 컴포넌트(차트 등)를 사전 렌더링 이후에만 그리기 위한 훅 */
export function useMounted() {
  const [m, setM] = useState(false);
  useEffect(() => setM(true), []);
  return m;
}
