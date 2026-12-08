import { legendFormatter, tooltipProps } from '@/components/chartStyles';
import { useState } from 'react';
import { Bar, BarChart, CartesianGrid, Legend, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Callout, SimulationLabel } from '@/components/ui';
import { useMounted } from '@/hooks/useMounted';
import { evaluate, extractionFields, virtualAiAnswer, virtualCell, virtualExpression, virtualMedicalDoc, type Verdict } from './virtualData';

export function CellGemmaConceptLab() {
  const mounted = useMounted();
  const [showObserved, setShowObserved] = useState(false);
  const [answer, setAnswer] = useState<string | null>(null);
  const stats = evaluate(virtualExpression);
  return (
    <div className="space-y-5" data-testid="cellgemma-lab">
      <SimulationLabel />
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-cream-200 p-3 text-sm dark:border-navy-700"><p className="font-semibold">① 세포 정보</p><p className="muted">{virtualCell.cellType}</p></div>
        <div className="rounded-xl border border-cream-200 p-3 text-sm dark:border-navy-700"><p className="font-semibold">② 기준 상태</p><p className="muted">{virtualCell.baseline} — 유전자별 발현량 목록</p></div>
        <div className="rounded-xl border border-cream-200 p-3 text-sm dark:border-navy-700"><p className="font-semibold">③ 개입 정보</p><p className="muted">{virtualCell.perturbation}</p></div>
      </div>
      <p className="text-sm">아래 그래프는 “가상의 예측”이 각 가상 유전자의 발현을 얼마나 올리거나(양수) 내린다고(음수) 했는지 보여 줍니다(log-fold change). 버튼을 눌러 “가상의 실험 관측값”과 비교해 보세요.</p>
      <figure>
        <div className="h-72 w-full">
          {mounted && (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={virtualExpression} margin={{ top: 8, right: 8, left: 0, bottom: 4 }} barGap={2}>
                <CartesianGrid vertical={false} stroke="var(--chart-grid)" />
                <XAxis dataKey="gene" tick={{ fill: 'var(--chart-axis)', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'var(--chart-axis)', fontSize: 12 }} axisLine={false} tickLine={false} domain={[-2, 2]} />
                <ReferenceLine y={0} stroke="var(--chart-axis)" />
                <Tooltip {...tooltipProps} formatter={(v) => Number(v).toFixed(1)} />
                <Legend formatter={legendFormatter} />
                <Bar dataKey="predicted" name="가상 예측" fill="var(--chart-1)" radius={[4, 4, 4, 4]} barSize={16} />
                {showObserved && <Bar dataKey="observed" name="가상 관측" fill="var(--chart-2)" radius={[4, 4, 4, 4]} barSize={16} />}
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
        <figcaption className="text-xs muted">가상 유전자 6개의 log-fold change. 0보다 크면 증가, 작으면 감소.</figcaption>
        <div className="sr-only"><table><caption>가상 데이터 표</caption><thead><tr><th>유전자</th><th>가상 예측</th><th>가상 관측</th></tr></thead><tbody>{virtualExpression.map((r) => <tr key={r.gene}><td>{r.gene}</td><td>{r.predicted}</td><td>{r.observed}</td></tr>)}</tbody></table></div>
      </figure>
      <button type="button" className="btn-outline" onClick={() => setShowObserved((s) => !s)} aria-pressed={showObserved} data-testid="toggle-observed">{showObserved ? '관측값 숨기기' : '가상 관측값과 비교하기'}</button>
      {showObserved && (
        <div className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl bg-cream-50 p-3 text-sm dark:bg-navy-800"><p className="muted">평균 절대 오차</p><p className="text-2xl font-bold">{stats.mae.toFixed(2)}</p></div>
            <div className="rounded-xl bg-cream-50 p-3 text-sm dark:bg-navy-800"><p className="muted">증가/감소 방향 일치</p><p className="text-2xl font-bold">{stats.directionMatches} / {stats.total}</p></div>
            <div className="rounded-xl bg-cream-50 p-3 text-sm dark:bg-navy-800"><p className="muted">가장 크게 빗나간 유전자</p><p className="text-2xl font-bold">{stats.biggestMiss.gene}</p></div>
          </div>
          <fieldset className="card p-4">
            <legend className="px-1 text-sm font-semibold">생각해 보기: GENE-C는 예측(+0.6)과 관측(−0.2)의 방향이 다릅니다. 가장 적절한 해석은?</legend>
            {[
              ['a', '예측이 틀렸으니 AI는 쓸모가 없다.'],
              ['b', '예측은 가설이므로, 왜 어긋났는지 조건·데이터를 검토하고 추가 실험으로 확인해야 한다.'],
              ['c', '관측값이 잘못되었을 것이므로 예측값을 믿는다.'],
            ].map(([k, t]) => (
              <label key={k} className="mt-2 flex items-start gap-2 text-sm"><input type="radio" name="cg-q" className="mt-1 accent-gold-500" onChange={() => setAnswer(k)} />{t}</label>
            ))}
            {answer && <p className="mt-3 text-sm font-semibold" role="status">{answer === 'b' ? '좋습니다. 예측은 검증해야 할 가설이며, 불일치도 중요한 정보입니다.' : '다시 생각해 보세요. 예측 하나의 오류로 전체를 판단하거나, 검증 없이 예측을 믿는 것은 모두 위험합니다.'}</p>}
          </fieldset>
        </div>
      )}
    </div>
  );
}

const verdictLabel: Record<Verdict, string> = { supported: '근거 있음', unsupported: '근거 없음', error: '오류' };

export function MedGemmaConceptLab() {
  const [found, setFound] = useState<Record<string, boolean>>({});
  const [checked, setChecked] = useState(false);
  const [verdicts, setVerdicts] = useState<Record<string, Verdict>>({});
  const [reveal, setReveal] = useState(false);
  const missing = extractionFields.filter((f) => !f.present);
  const correct = virtualAiAnswer.claims.filter((c) => verdicts[c.id] === c.verdict).length;

  return (
    <div className="space-y-6" data-testid="medgemma-lab">
      <SimulationLabel />
      <Callout tone="danger">아래 문서와 답변은 교육용으로 만든 가상 자료입니다. 실제 환자 정보를 사용하거나 입력하지 마세요. 진단·치료 판단 연습이 아니라 “정보의 근거를 확인하는 습관”을 기르는 활동입니다.</Callout>
      <article className="rounded-xl border border-cream-200 bg-cream-50 p-4 dark:border-navy-700 dark:bg-navy-800">
        <h4 className="font-semibold">{virtualMedicalDoc.title}</h4>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm">{virtualMedicalDoc.body.map((l) => <li key={l}>{l}</li>)}</ol>
      </article>

      <div>
        <h4 className="text-lg">활동 1. 정보 추출과 누락 찾기</h4>
        <p className="text-sm muted">문서에 <b>없는</b> 정보를 모두 고르세요.</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {extractionFields.map((f) => (
            <label key={f.id} className="flex items-center gap-2 rounded-lg border border-cream-200 p-2 text-sm dark:border-navy-700">
              <input type="checkbox" className="accent-gold-500" checked={!!found[f.id]} onChange={(e) => setFound((p) => ({ ...p, [f.id]: e.target.checked }))} data-testid={`missing-${f.id}`} />
              {f.label}
              {checked && <span className={`ml-auto text-xs ${f.present ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'}`}>{f.present ? `있음: ${f.answer}` : `누락: ${f.answer}`}</span>}
            </label>
          ))}
        </div>
        <button type="button" className="btn-outline mt-3" onClick={() => setChecked(true)} data-testid="check-missing">확인하기</button>
        {checked && (
          <p className="mt-2 text-sm font-semibold" role="status">
            누락 정보 {missing.length}개 중 {missing.filter((f) => found[f.id]).length}개를 찾았습니다
            {extractionFields.some((f) => f.present && found[f.id]) ? ' (문서에 있는 정보를 누락으로 고른 항목도 있습니다)' : ''}.
          </p>
        )}
      </div>

      <div>
        <h4 className="text-lg">활동 2. AI 답변의 근거 확인하기</h4>
        <p className="text-sm muted">{virtualAiAnswer.intro}</p>
        <ul className="mt-3 space-y-3">
          {virtualAiAnswer.claims.map((c) => (
            <li key={c.id} className="rounded-xl border border-cream-200 p-3 text-sm dark:border-navy-700">
              <p className="font-medium">“{c.text}”</p>
              <div className="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-label={`${c.text} 판정`}>
                {(Object.keys(verdictLabel) as Verdict[]).map((v) => (
                  <button key={v} type="button" role="radio" aria-checked={verdicts[c.id] === v} onClick={() => setVerdicts((p) => ({ ...p, [c.id]: v }))} className={`btn px-3 py-1 text-xs ${verdicts[c.id] === v ? 'bg-navy-900 text-cream-100 dark:bg-gold-400 dark:text-navy-900' : 'btn-outline'}`}>
                    {verdictLabel[v]}
                  </button>
                ))}
              </div>
              {reveal && <p className={`mt-2 text-xs ${verdicts[c.id] === c.verdict ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'}`}>정답: {verdictLabel[c.verdict]} — {c.explain}</p>}
            </li>
          ))}
        </ul>
        <button type="button" className="btn-outline mt-3" onClick={() => setReveal(true)} data-testid="reveal-claims">정답과 해설 보기</button>
        {reveal && <p className="mt-2 text-sm font-semibold" role="status">{virtualAiAnswer.claims.length}개 중 {correct}개를 맞혔습니다. 그럴듯한 문장도 원문과 대조해야 합니다.</p>}
      </div>

      <div className="card">
        <h4 className="text-lg">활동 3. AI 오류를 비판적으로 판단하기 — 토론 질문</h4>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
          <li>가상 AI 답변의 “당뇨병” 문장처럼, 원문에 없는 내용이 생기는 이유는 무엇일까요?</li>
          <li>“산소포화도는 정상”처럼 빈칸을 그럴듯하게 채우는 오류는 왜 더 위험할까요?</li>
          <li>AI 요약을 기록에 사용하려면 어떤 검토 절차가 필요할까요?</li>
        </ul>
      </div>
    </div>
  );
}
