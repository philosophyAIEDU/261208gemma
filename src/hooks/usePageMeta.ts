import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { getRouteMeta } from '@/data/site';

/** 클라이언트 라우팅 시 title / description / canonical 을 갱신합니다. (사전 렌더링 시에는 scripts/prerender.mjs 가 처리) */
export function usePageMeta() {
  const { pathname } = useLocation();
  useEffect(() => {
    const meta = getRouteMeta(pathname);
    document.title = meta.title;
    const set = (selector: string, attr: string, value: string) => {
      const el = document.head.querySelector(selector);
      if (el) el.setAttribute(attr, value);
    };
    set('meta[name="description"]', 'content', meta.description);
    set('meta[property="og:title"]', 'content', meta.title);
    set('meta[property="og:description"]', 'content', meta.description);
    const canonical = document.head.querySelector('link[rel="canonical"]');
    if (canonical) {
      const origin = canonical.getAttribute('data-origin') ?? window.location.origin;
      canonical.setAttribute('href', origin + (meta.path === '/' ? '/' : meta.path));
    }
  }, [pathname]);
}
