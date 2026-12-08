import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Download, FlaskConical, GraduationCap, Star } from 'lucide-react';
import type { AIModel } from '@/types/model';
import { useFavorites } from '@/hooks/useProgress';

export const themeClasses = {
  teal: { bar: 'bg-teal-brand', text: 'text-teal-brand dark:text-teal-300', soft: 'bg-teal-soft dark:bg-teal-brand/15', border: 'border-teal-brand/40' },
  blue: { bar: 'bg-blue-brand', text: 'text-blue-brand dark:text-sky-300', soft: 'bg-blue-soft dark:bg-blue-brand/15', border: 'border-blue-brand/40' },
  gold: { bar: 'bg-gold-400', text: 'text-gold-600 dark:text-gold-300', soft: 'bg-gold-300/20', border: 'border-gold-400/40' },
} as const;

export function ModelCard({ model }: { model: AIModel }) {
  const t = themeClasses[model.theme];
  const { isFavorite, toggle } = useFavorites();
  const fav = isFavorite(`model:${model.id}`);
  const links = [
    { to: `/models/${model.slug}`, label: '모델 소개', Icon: BookOpen },
    { to: `/models/${model.slug}#education`, label: '교육 활용', Icon: GraduationCap },
    { to: `/download?model=${model.modelVariants[0].id}`, label: '공식 다운로드', Icon: Download },
    { to: model.id === 'medgemma-2' ? '/guides/medgemma-2-local' : '/lab#mode-b', label: '실습 방법', Icon: FlaskConical },
  ];
  return (
    <article className="card relative overflow-hidden" aria-labelledby={`card-${model.id}`}>
      <div className={`absolute inset-x-0 top-0 h-1.5 ${t.bar}`} aria-hidden />
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className={`text-xs font-semibold tracking-wider ${t.text}`}>{model.developer}</p>
          <h3 id={`card-${model.id}`} className="text-2xl">{model.name} <span className="text-base font-medium muted">{model.koreanName}</span></h3>
        </div>
        <button type="button" onClick={() => toggle(`model:${model.id}`)} aria-pressed={fav} className="rounded-lg p-1.5 hover:bg-navy-900/5 dark:hover:bg-cream-100/10" title="즐겨찾기">
          <Star aria-hidden className={`h-5 w-5 ${fav ? 'fill-gold-400 text-gold-500' : ''}`} />
          <span className="sr-only">{fav ? '즐겨찾기 해제' : '즐겨찾기 추가'}</span>
        </button>
      </div>
      <p className="mt-2 muted">{model.tagline}</p>
      <ul className="mt-4 flex flex-wrap gap-2">
        {model.highlights.map((h) => (
          <li key={h} className={`rounded-full px-3 py-1 text-xs font-medium ${t.soft}`}>{h}</li>
        ))}
      </ul>
      <div className="mt-6 grid grid-cols-2 gap-2">
        {links.map(({ to, label, Icon }) => (
          <Link key={label} to={to} className="btn-outline justify-start">
            <Icon aria-hidden className="h-4 w-4" />{label}<ArrowRight aria-hidden className="ml-auto h-4 w-4 opacity-50" />
          </Link>
        ))}
      </div>
    </article>
  );
}
