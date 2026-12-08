/**
 * 교육용 가상 데이터.
 * 실제 유전자·실제 환자·실제 모델 출력이 아닙니다. 유전자 이름도 가상의 기호(GENE-A 등)를 사용합니다.
 */
export const virtualCell = {
  cellType: '가상 세포 유형 X (배양 세포 가정)',
  baseline: '개입 전 기준 상태',
  perturbation: '가상 개입 P (구체적 물질·절차를 지정하지 않음)',
};

export const virtualExpression = [
  { gene: 'GENE-A', predicted: 1.8, observed: 1.5 },
  { gene: 'GENE-B', predicted: 1.2, observed: 1.4 },
  { gene: 'GENE-C', predicted: 0.6, observed: -0.2 },
  { gene: 'GENE-D', predicted: -0.4, observed: -0.6 },
  { gene: 'GENE-E', predicted: -1.1, observed: -0.9 },
  { gene: 'GENE-F', predicted: -1.6, observed: -0.3 },
];

export function evaluate(rows: typeof virtualExpression) {
  const mae = rows.reduce((s, r) => s + Math.abs(r.predicted - r.observed), 0) / rows.length;
  const directionMatches = rows.filter((r) => Math.sign(r.predicted) === Math.sign(r.observed)).length;
  const biggestMiss = rows.reduce((a, b) => (Math.abs(b.predicted - b.observed) > Math.abs(a.predicted - a.observed) ? b : a));
  return { mae, directionMatches, total: rows.length, biggestMiss };
}

export const virtualMedicalDoc = {
  title: '가상 교육용 외래 기록 (실제 환자 아님)',
  body: [
    '58세 가상 환자 “가”는 3일 전부터 시작된 기침과 37.9℃ 발열로 내원하였다.',
    '기저질환으로 고혈압이 있으며 약을 복용 중이라고 하였다.',
    '흉부 청진에서 우측 하부에 수포음이 들렸다.',
    '흡연력: 20갑년, 현재 금연 중.',
  ],
};

export const extractionFields = [
  { id: 'age', label: '나이', present: true, answer: '58세' },
  { id: 'symptom', label: '주 증상과 기간', present: true, answer: '기침·발열, 3일' },
  { id: 'temp', label: '체온', present: true, answer: '37.9℃' },
  { id: 'history', label: '기저질환', present: true, answer: '고혈압' },
  { id: 'meds', label: '복용 약물 이름·용량', present: false, answer: '“약을 복용 중”이라고만 되어 있고 이름·용량이 없음' },
  { id: 'allergy', label: '약물 알레르기', present: false, answer: '기록 없음' },
  { id: 'spo2', label: '산소포화도 등 활력징후', present: false, answer: '체온 외 활력징후 없음' },
  { id: 'smoking', label: '흡연력', present: true, answer: '20갑년, 현재 금연' },
];

export const virtualAiAnswer = {
  intro: '아래는 위 가상 기록을 요약했다고 가정한 “가상의 AI 답변”입니다. 각 문장을 판정해 보세요.',
  claims: [
    { id: 'c1', text: '환자는 3일간 기침과 발열이 있었다.', verdict: 'supported', explain: '기록 1행에 근거가 있습니다.' },
    { id: 'c2', text: '환자는 당뇨병을 앓고 있다.', verdict: 'error', explain: '기록에는 고혈압만 있습니다. 근거 없는 내용을 지어낸 “환각”입니다.' },
    { id: 'c3', text: '우측 하부에서 수포음이 청진되었다.', verdict: 'supported', explain: '기록 3행에 근거가 있습니다.' },
    { id: 'c4', text: '산소포화도는 정상이다.', verdict: 'unsupported', explain: '기록에 산소포화도 정보가 없습니다. 확인되지 않은 정보를 단정했습니다.' },
    { id: 'c5', text: '현재 흡연 중이므로 금연 상담이 필요하다.', verdict: 'error', explain: '기록에는 “현재 금연 중”으로 되어 있습니다. 사실 오류입니다.' },
  ] as { id: string; text: string; verdict: Verdict; explain: string }[],
};

export type Verdict = 'supported' | 'unsupported' | 'error';
