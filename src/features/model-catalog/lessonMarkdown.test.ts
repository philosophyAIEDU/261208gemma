import { describe, expect, it } from 'vitest';
import { majors } from '@/data/education/majors';
import { lessonToMarkdown } from './lessonMarkdown';

describe('lessonToMarkdown', () => {
  it('모든 필수 항목을 포함한다', () => {
    const md = lessonToMarkdown(majors[0]);
    for (const h of ['학습 목표', '권장 수업 시간', '교수자 준비사항', '학생 활동', '토론 질문', '과제 예시', '평가 기준', '주의사항', '45분 수업안', '90분 수업안']) {
      expect(md).toContain(`## ${h}`);
    }
  });
  it('수업안 시간 합계가 45분/90분이다', () => {
    for (const m of majors) {
      expect(m.plan45.reduce((s, x) => s + x.minutes, 0)).toBe(45);
      expect(m.plan90.reduce((s, x) => s + x.minutes, 0)).toBe(90);
    }
  });
  it('8개 전공을 제공한다', () => {
    expect(majors.map((m) => m.major)).toEqual(['생명과학', '약학', '의학', '간호학', '컴퓨터공학', '데이터과학', '경영학', '교육학 및 철학']);
  });
});
