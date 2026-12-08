import type { MajorLesson } from '@/data/education/majors';
import { SITE } from '@/data/site';

export function lessonToMarkdown(l: MajorLesson, plan: '45' | '90' | 'both' = 'both'): string {
  const list = (items: string[]) => items.map((i) => `- ${i}`).join('\n');
  const table = (segments: MajorLesson['plan45']) =>
    ['| 시간 | 활동 |', '|---|---|', ...segments.map((s) => `| ${s.minutes}분 | ${s.activity} |`)].join('\n');
  const parts = [
    `# [${l.major}] ${l.topic}`,
    '',
    `> ${SITE.name} 전공별 교육 활용 수업안`,
    '',
    '## 학습 목표',
    list(l.objectives),
    '',
    `## 권장 수업 시간\n${l.recommendedTime}`,
    '',
    '## 교수자 준비사항',
    list(l.instructorPrep),
    '',
    '## 학생 활동',
    list(l.studentActivities),
    '',
    '## 토론 질문',
    list(l.discussionQuestions),
    '',
    `## 과제 예시\n${l.assignment}`,
    '',
    '## 평가 기준',
    ['| 기준 | 설명 |', '|---|---|', ...l.rubric.map((r) => `| ${r.criterion} | ${r.description} |`)].join('\n'),
    '',
    '## 주의사항',
    list(l.cautions),
    '',
  ];
  if (plan === '45' || plan === 'both') parts.push('## 45분 수업안', table(l.plan45), '');
  if (plan === '90' || plan === 'both') parts.push('## 90분 수업안', table(l.plan90), '');
  parts.push('---', '모든 실습 데이터는 교육용 가상 데이터입니다. 실제 환자·학생 개인정보를 사용하지 마세요.', `출처: ${SITE.name} (${SITE.homepage})`);
  return parts.join('\n');
}

export function downloadText(filename: string, content: string, mime = 'text/markdown;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
