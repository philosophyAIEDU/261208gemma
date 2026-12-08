import type { WorkflowStep } from '@/types/model';

/** 원석(돌멩이)이 다듬어져 보석이 되는 과정을 표현한 히어로 일러스트 */
export function DiamondIllustration({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 480 400" className={className} role="img" aria-labelledby="diamond-title diamond-desc">
      <title id="diamond-title">길 위의 원석과 빛나는 다이아몬드</title>
      <desc id="diamond-desc">길 위에 놓인 평범한 원석이 그 가치를 알아보는 사람을 만나 빛나는 다이아몬드로 다듬어지는 모습</desc>
      <defs>
        <linearGradient id="gem-a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F7F4ED" /><stop offset="1" stopColor="#D9B76F" /></linearGradient>
        <linearGradient id="gem-b" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ECD7A6" /><stop offset="1" stopColor="#A7823B" /></linearGradient>
        <linearGradient id="gem-c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FCFBF7" /><stop offset="1" stopColor="#C79F4F" /></linearGradient>
        <linearGradient id="road" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#14243A" stopOpacity="0" /><stop offset="1" stopColor="#1E3250" /></linearGradient>
        <radialGradient id="glow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#D9B76F" stopOpacity="0.45" /><stop offset="1" stopColor="#D9B76F" stopOpacity="0" /></radialGradient>
      </defs>
      {/* 길 */}
      <path d="M150 400 L225 210 L255 210 L330 400 Z" fill="url(#road)" />
      <path d="M240 225 L240 245 M240 270 L240 300 M240 330 L240 375" stroke="#D9B76F" strokeOpacity="0.5" strokeWidth="3" strokeLinecap="round" />
      {/* 길 위의 원석들 */}
      <path d="M95 340 l18 -14 l22 4 l8 16 l-14 12 l-26 -2 z" fill="#4A5568" opacity="0.55" />
      <path d="M370 352 l14 -12 l20 2 l6 14 l-12 10 l-22 -2 z" fill="#4A5568" opacity="0.45" />
      <g>
        <path d="M188 322 l22 -18 l30 4 l12 20 l-18 16 l-34 -2 z" fill="#5B6577" />
        <path d="M210 304 l30 4 l-8 14 z" fill="#D9B76F" opacity="0.8" />
        <path d="M232 322 l20 6" stroke="#ECD7A6" strokeWidth="1.5" opacity="0.9" />
      </g>
      {/* 빛 */}
      <circle cx="240" cy="120" r="120" fill="url(#glow)" />
      <g stroke="#D9B76F" strokeOpacity="0.55" strokeWidth="1.5" strokeLinecap="round">
        <path d="M240 8 v26" /><path d="M140 40 l16 18" /><path d="M340 40 l-16 18" /><path d="M110 120 h24" /><path d="M346 120 h24" />
      </g>
      {/* 다이아몬드 */}
      <g transform="translate(240 125)">
        <polygon points="-70,-30 -40,-62 40,-62 70,-30" fill="url(#gem-c)" stroke="#7D6129" strokeWidth="1.2" />
        <polygon points="-70,-30 70,-30 0,72" fill="url(#gem-b)" stroke="#7D6129" strokeWidth="1.2" />
        <polygon points="-70,-30 -20,-30 0,72" fill="url(#gem-a)" stroke="#7D6129" strokeWidth="1" />
        <polygon points="20,-30 70,-30 0,72" fill="#C79F4F" opacity="0.85" stroke="#7D6129" strokeWidth="1" />
        <polygon points="-40,-62 -20,-30 0,-62" fill="#FCFBF7" opacity="0.9" />
        <polygon points="0,-62 20,-30 40,-62" fill="#ECD7A6" />
        <polygon points="-20,-30 0,-62 20,-30" fill="#F7F4ED" />
        <path d="M-70,-30 L70,-30" stroke="#7D6129" strokeWidth="1.2" />
      </g>
      {/* 원석 → 보석 연결선 */}
      <path d="M222 300 C 200 250, 210 220, 232 200" fill="none" stroke="#D9B76F" strokeDasharray="4 6" strokeWidth="1.6" />
    </svg>
  );
}

/** 서비스형(클라우드) AI와 로컬 AI의 데이터 이동 경로 비교 */
export function DataFlowDiagram() {
  const box = 'fill-white stroke-navy-600 dark:fill-navy-800 dark:stroke-cream-200';
  return (
    <figure className="card overflow-x-auto">
      <svg viewBox="0 0 760 360" className="min-w-[620px] w-full text-navy-900 dark:text-cream-100" role="img" aria-labelledby="flow-title flow-desc">
        <title id="flow-title">서비스형 AI와 로컬 AI의 데이터 이동 경로</title>
        <desc id="flow-desc">서비스형 AI는 입력이 인터넷을 거쳐 회사 서버로 이동해 처리된 뒤 돌아오고, 로컬 AI는 입력이 내 컴퓨터 안에서만 처리됩니다.</desc>
        <defs>
          <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="#C79F4F" /></marker>
        </defs>
        <text x="20" y="30" className="fill-current" fontSize="16" fontWeight="700">① 서비스형 AI (클라우드)</text>
        <rect x="20" y="50" width="150" height="80" rx="14" className={box} strokeWidth="1.5" />
        <text x="95" y="86" textAnchor="middle" className="fill-current" fontSize="14">내 컴퓨터</text>
        <text x="95" y="108" textAnchor="middle" className="fill-current" fontSize="12" opacity="0.7">질문 입력</text>
        <rect x="300" y="50" width="150" height="80" rx="40" className={box} strokeWidth="1.5" strokeDasharray="5 4" />
        <text x="375" y="95" textAnchor="middle" className="fill-current" fontSize="14">인터넷</text>
        <rect x="580" y="50" width="160" height="80" rx="14" className={box} strokeWidth="1.5" />
        <text x="660" y="86" textAnchor="middle" className="fill-current" fontSize="14">회사의 서버</text>
        <text x="660" y="108" textAnchor="middle" className="fill-current" fontSize="12" opacity="0.7">AI 모델 실행·기록 보관 가능</text>
        <path d="M170 78 H300" stroke="#C79F4F" strokeWidth="2.5" markerEnd="url(#arrow)" />
        <path d="M450 78 H580" stroke="#C79F4F" strokeWidth="2.5" markerEnd="url(#arrow)" />
        <path d="M580 110 H450" stroke="#3567A8" strokeWidth="2.5" markerEnd="url(#arrow)" />
        <path d="M300 110 H170" stroke="#3567A8" strokeWidth="2.5" markerEnd="url(#arrow)" />
        <text x="375" y="150" textAnchor="middle" className="fill-current" fontSize="12" opacity="0.8">입력 데이터가 외부로 나갑니다 → 약관·개인정보 정책 확인 필요</text>

        <text x="20" y="215" className="fill-current" fontSize="16" fontWeight="700">② 로컬 AI (내 컴퓨터)</text>
        <rect x="20" y="235" width="720" height="100" rx="16" className="fill-gold-300/20 stroke-gold-500" strokeWidth="1.5" />
        <text x="40" y="258" className="fill-current" fontSize="12" opacity="0.7">내 컴퓨터 안</text>
        <rect x="50" y="268" width="150" height="54" rx="12" className={box} strokeWidth="1.5" />
        <text x="125" y="300" textAnchor="middle" className="fill-current" fontSize="14">질문 입력</text>
        <rect x="300" y="268" width="170" height="54" rx="12" className={box} strokeWidth="1.5" />
        <text x="385" y="300" textAnchor="middle" className="fill-current" fontSize="14">실행 프로그램 + 모델</text>
        <rect x="570" y="268" width="150" height="54" rx="12" className={box} strokeWidth="1.5" />
        <text x="645" y="300" textAnchor="middle" className="fill-current" fontSize="14">답변 출력</text>
        <path d="M200 295 H300" stroke="#C79F4F" strokeWidth="2.5" markerEnd="url(#arrow)" />
        <path d="M470 295 H570" stroke="#3567A8" strokeWidth="2.5" markerEnd="url(#arrow)" />
        <text x="385" y="352" textAnchor="middle" className="fill-current" fontSize="12" opacity="0.8">처음 내려받을 때만 인터넷 필요 · 보안 관리는 사용자 책임</text>
      </svg>
      <figcaption className="mt-3 text-sm muted">로컬 실행도 기기 분실, 로그 파일, 외부에 노출된 서버 설정 등으로 정보가 새어 나갈 수 있습니다. “로컬 = 자동으로 안전”이 아닙니다.</figcaption>
    </figure>
  );
}

export function WorkflowDiagram({ steps, theme }: { steps: WorkflowStep[]; theme: 'teal' | 'blue' | 'gold' }) {
  const accent = theme === 'teal' ? 'border-teal-brand bg-teal-soft dark:bg-teal-brand/20' : theme === 'blue' ? 'border-blue-brand bg-blue-soft dark:bg-blue-brand/20' : 'border-gold-400 bg-gold-300/20';
  return (
    <ol className="grid gap-3 md:grid-cols-5" aria-label="작동 흐름">
      {steps.map((s, i) => (
        <li key={s.title} className="relative">
          <div className={`h-full rounded-2xl border-2 p-4 ${i === 2 ? accent : 'border-cream-200 bg-white dark:border-navy-700 dark:bg-navy-900'}`}>
            <p className="text-xs font-semibold text-gold-600 dark:text-gold-400">STEP {i + 1}</p>
            <p className="mt-1 font-bold">{s.title}</p>
            <p className="mt-1 text-sm muted">{s.description}</p>
          </div>
          {i < steps.length - 1 && (
            <span aria-hidden className="absolute -bottom-3 left-1/2 z-10 -translate-x-1/2 text-gold-500 md:-right-3 md:bottom-auto md:left-auto md:top-1/2 md:-translate-y-1/2 md:translate-x-0">
              <span className="md:hidden">↓</span><span className="hidden md:inline">→</span>
            </span>
          )}
        </li>
      ))}
    </ol>
  );
}

/** 자동차 비유 다이어그램: 모델=엔진, 실행 프로그램=차체·변속기, 웹사이트=운전석 */
export function CarAnalogy() {
  const items = [
    { k: 'AI 모델', v: '엔진', d: '힘(지능)의 원천. 가중치 파일 자체.' },
    { k: '실행 프로그램(런타임)', v: '자동차의 나머지 시스템', d: '엔진을 얹고 연료를 공급하며 바퀴를 굴리는 차체·변속기·연료장치. 예: LiteRT-LM, Transformers.' },
    { k: '교육용 웹사이트·앱', v: '운전석과 계기판', d: '사람이 조작하고 결과를 보는 인터페이스.' },
  ];
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {items.map((it, i) => (
        <div key={it.k} className="card">
          <p className="text-3xl" aria-hidden>{['⚙️', '🚗', '🧭'][i]}</p>
          <p className="mt-2 text-sm font-semibold text-gold-600 dark:text-gold-400">{it.k}</p>
          <p className="text-lg font-bold">= {it.v}</p>
          <p className="mt-1 text-sm muted">{it.d}</p>
        </div>
      ))}
    </div>
  );
}
