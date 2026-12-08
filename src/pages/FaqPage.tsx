import { useMemo, useState } from 'react';
import { ChevronDown, Search } from 'lucide-react';
import { faqs } from '@/data/education/faq';
import { JsonLd, Markdown, PageHeader } from '@/components/ui';

function plain(md: string) {
  return md.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[*`|#>-]/g, '').replace(/\s+/g, ' ').trim();
}

export default function FaqPage() {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState<string[]>([]);
  const filtered = useMemo(() => {
    const k = q.trim().toLowerCase();
    if (!k) return faqs;
    return faqs.filter((f) => [f.question, f.answer, ...f.tags].join(' ').toLowerCase().includes(k));
  }, [q]);
  const toggle = (id: string) => setOpen((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  return (
    <>
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: 'ko', mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: plain(f.answer) } })) }} />
      <PageHeader eyebrow="FAQ" title="자주 묻는 질문" lead="교수님들이 가장 많이 묻는 질문에 쉬운 한국어로 답했습니다." />
      <section className="section">
        <div className="container-page max-w-3xl">
          <label className="relative block">
            <span className="sr-only">질문 검색</span>
            <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 opacity-50" />
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="예: GPU, 무료, Hugging Face" className="input py-3 pl-11 text-base" data-testid="faq-search" />
          </label>
          <p className="mt-2 text-sm muted" aria-live="polite" data-testid="faq-count">{filtered.length}개 질문</p>
          <ul className="mt-4 space-y-3">
            {filtered.map((f) => {
              const isOpen = open.includes(f.id);
              return (
                <li key={f.id} className="card p-0">
                  <h2 className="text-base">
                    <button type="button" aria-expanded={isOpen} aria-controls={`faq-${f.id}`} onClick={() => toggle(f.id)} className="flex w-full items-center justify-between gap-3 p-5 text-left font-semibold">
                      {f.question}
                      <ChevronDown aria-hidden className={`h-5 w-5 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                    </button>
                  </h2>
                  <div id={`faq-${f.id}`} hidden={!isOpen} className="border-t border-cream-200 px-5 pb-5 pt-3 dark:border-navy-800">
                    <Markdown>{f.answer}</Markdown>
                  </div>
                </li>
              );
            })}
          </ul>
          {filtered.length === 0 && <p className="mt-6 text-center muted">검색 결과가 없습니다. 다른 단어로 검색하거나 <a className="underline" href="https://philosophyaiedu.com/education-inquiry" target="_blank" rel="noopener noreferrer">교육 문의</a>를 이용하세요.</p>}
        </div>
      </section>
    </>
  );
}
