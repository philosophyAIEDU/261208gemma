import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Menu, X, Sun, Moon, Monitor, Type, Mail, Rocket } from 'lucide-react';
import { navItems, SITE } from '@/data/site';
import { useSettings, type ThemeMode } from '@/hooks/useSettings';
import { usePageMeta } from '@/hooks/usePageMeta';

function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5" aria-label={`${SITE.name} 홈`}>
      <svg viewBox="0 0 64 64" className="h-9 w-9 shrink-0" aria-hidden>
        <rect width="64" height="64" rx="14" fill="#0B172A" />
        <path d="M20 22h24l8 10-20 22-20-22z" fill="none" stroke="#D9B76F" strokeWidth="3" strokeLinejoin="round" />
        <path d="M12 32h40M26 22l6 32 6-32" fill="none" stroke="#D9B76F" strokeWidth="2" strokeLinejoin="round" />
      </svg>
      <span className="leading-tight">
        <span className="block text-[0.95rem] font-bold">{SITE.name}</span>
        <span className="block text-[0.65rem] font-semibold tracking-[0.18em] text-gold-600 dark:text-gold-400">PHILOSOPHY OPEN AI LAB</span>
      </span>
    </Link>
  );
}

function SettingsControls() {
  const { settings, setTheme, toggleLargeText } = useSettings();
  const options: { v: ThemeMode; label: string; Icon: typeof Sun }[] = [
    { v: 'light', label: '라이트 모드', Icon: Sun },
    { v: 'dark', label: '다크 모드', Icon: Moon },
    { v: 'system', label: '시스템 설정 따르기', Icon: Monitor },
  ];
  return (
    <div className="flex items-center gap-1">
      <div role="radiogroup" aria-label="화면 테마" className="flex rounded-xl border border-cream-200 p-0.5 dark:border-navy-700">
        {options.map(({ v, label, Icon }) => (
          <button key={v} type="button" role="radio" aria-checked={settings.theme === v} aria-label={label} title={label} onClick={() => setTheme(v)} className={`rounded-lg p-1.5 ${settings.theme === v ? 'bg-navy-900 text-cream-100 dark:bg-gold-400 dark:text-navy-900' : 'hover:bg-navy-900/5 dark:hover:bg-cream-100/10'}`} data-testid={`theme-${v}`}>
            <Icon aria-hidden className="h-4 w-4" />
          </button>
        ))}
      </div>
      <button type="button" onClick={toggleLargeText} aria-pressed={settings.largeText} title="큰 글씨 모드" className={`rounded-xl border p-1.5 ${settings.largeText ? 'border-gold-500 bg-gold-300/40' : 'border-cream-200 dark:border-navy-700'}`} data-testid="large-text">
        <Type aria-hidden className="h-4 w-4" />
        <span className="sr-only">큰 글씨 모드</span>
      </button>
    </div>
  );
}

function Header() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const menuRef = useRef<HTMLDivElement>(null);
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    menuRef.current?.querySelector('a')?.focus();
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const linkCls = ({ isActive }: { isActive: boolean }) =>
    `whitespace-nowrap rounded-lg px-2 py-1.5 text-[0.82rem] font-medium transition-colors ${isActive ? 'bg-navy-900 text-cream-100 dark:bg-gold-400 dark:text-navy-900' : 'hover:bg-navy-900/5 dark:hover:bg-cream-100/10'}`;

  return (
    <header className="sticky top-0 z-40 border-b border-cream-200 bg-cream-50/90 backdrop-blur dark:border-navy-800 dark:bg-navy-950/90">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Logo />
        <div className="flex items-center gap-2">
          <NavLink to="/start" className="btn-gold whitespace-nowrap px-3 py-1.5 text-sm" data-testid="header-easy-start"><Rocket aria-hidden className="h-4 w-4" /><span>처음 시작하기</span></NavLink>
          <div className="hidden sm:block"><SettingsControls /></div>
          <button type="button" className="rounded-xl border border-cream-200 p-2 lg:hidden dark:border-navy-700" aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen((o) => !o)} data-testid="mobile-menu-button">
            {open ? <X aria-hidden className="h-5 w-5" /> : <Menu aria-hidden className="h-5 w-5" />}
            <span className="sr-only">{open ? '메뉴 닫기' : '메뉴 열기'}</span>
          </button>
        </div>
      </div>
      <nav aria-label="주 메뉴" className="hidden border-t border-cream-200 lg:block dark:border-navy-800">
        <ul className="container-page flex flex-wrap gap-0.5 py-2">
          {navItems.map((n) => (
            <li key={n.to}><NavLink to={n.to} end={n.to === '/'} className={linkCls}>{n.label}</NavLink></li>
          ))}
        </ul>
      </nav>
      {open && (
        <div id="mobile-menu" ref={menuRef} className="border-t border-cream-200 lg:hidden dark:border-navy-800">
          <nav aria-label="모바일 메뉴" className="container-page py-3">
            <Link to="/start" className="btn-gold mb-3 w-full justify-center">처음 시작하기 — 쉬운 다운로드 4단계</Link>
            <ul className="grid grid-cols-2 gap-1">
              {navItems.map((n) => (
                <li key={n.to}><NavLink to={n.to} end={n.to === '/'} className={(p) => `block ${linkCls(p)}`}>{n.label}</NavLink></li>
              ))}
            </ul>
            <div className="mt-3 sm:hidden"><SettingsControls /></div>
          </nav>
        </div>
      )}
    </header>
  );
}

function Footer() {
  return (
    <footer className="mt-16 bg-navy-900 text-cream-100">
      <div className="container-page grid gap-8 py-12 md:grid-cols-3">
        <div>
          <p className="text-lg font-bold">{SITE.name}</p>
          <p className="text-xs tracking-[0.18em] text-gold-400">PHILOSOPHY OPEN AI LAB</p>
          <p className="mt-3 text-sm text-cream-100/75">AI에 사고를 맡기지 않고, AI로 사고를 확장합니다.<br />운영: {SITE.brand}</p>
        </div>
        <div className="text-sm">
          <p className="mb-2 font-semibold text-gold-400">바로가기</p>
          <ul className="grid grid-cols-2 gap-1 text-cream-100/80">
            {navItems.slice(1).map((n) => <li key={n.to}><Link to={n.to} className="hover:text-gold-300">{n.label}</Link></li>)}
          </ul>
        </div>
        <div className="text-sm text-cream-100/80">
          <p className="mb-2 font-semibold text-gold-400">문의</p>
          <p><a className="underline hover:text-gold-300" href={SITE.homepage} target="_blank" rel="noopener noreferrer">필로소피 AI 교육 홈페이지</a></p>
          <p><a className="underline hover:text-gold-300" href={SITE.inquiry} target="_blank" rel="noopener noreferrer">교육 문의</a></p>
          <p className="mt-1 flex items-center gap-1.5"><Mail aria-hidden className="h-4 w-4" /><a className="underline hover:text-gold-300" href={`mailto:${SITE.email}`}>{SITE.email}</a></p>
          <p className="mt-4 text-xs text-cream-100/60">이 사이트는 교육 목적의 정보를 제공하며 의료·법률 자문을 제공하지 않습니다. CellGemma, MedGemma, Gemma는 Google의 상표이며, 본 사이트는 Google과 제휴하지 않은 독립 교육 사이트입니다.</p>
        </div>
      </div>
    </footer>
  );
}

export function Layout() {
  usePageMeta();
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView();
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);
  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-gold-400 focus:px-4 focus:py-2 focus:text-navy-900">본문으로 건너뛰기</a>
      <Header />
      <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
