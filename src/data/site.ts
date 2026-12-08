import { models } from './models';

export const SITE = {
  name: '필로소피 오픈 AI 연구소',
  englishName: 'Philosophy Open AI Lab',
  brand: '필로소피 AI 교육',
  homepage: 'https://philosophyaiedu.com/',
  inquiry: 'https://philosophyaiedu.com/education-inquiry',
  email: 'dearname27@naver.com',
  defaultDescription:
    '공개 AI 모델을 배우고, 직접 다운로드하고, 실행하며 교수님의 전공과 새로운 가능성을 연결하는 한국어 교육 플랫폼. CellGemma, MedGemma 2 해설과 실습 가이드.',
};

export interface NavItem {
  to: string;
  label: string;
}

export const navItems: NavItem[] = [
  { to: '/', label: '홈' },
  { to: '/learn', label: '공개 AI 입문' },
  { to: '/models/cellgemma', label: 'CellGemma' },
  { to: '/models/medgemma-2', label: 'MedGemma 2' },
  { to: '/compare', label: 'AI 모델 비교' },
  { to: '/download', label: '다운로드 센터' },
  { to: '/hardware', label: '내 PC 성능 확인' },
  { to: '/my-ai', label: '내 AI 연결' },
  { to: '/lab', label: 'AI 실습 연구실' },
  { to: '/education', label: '전공별 교육 활용' },
  { to: '/ethics', label: 'AI 윤리와 보안' },
  { to: '/faq', label: '자주 묻는 질문' },
  { to: '/about', label: '필로소피 AI 교육 소개' },
];

export interface RouteMeta {
  path: string;
  title: string;
  description: string;
  /** 구조화 데이터 유형 힌트 */
  schemaType?: 'WebSite' | 'LearningResource' | 'Article' | 'FAQPage' | 'AboutPage';
}

const staticRoutes: RouteMeta[] = [
  { path: '/', title: '필로소피 오픈 AI 연구소 — 길 위에 놓인 다이아몬드, 오픈소스 AI', description: SITE.defaultDescription, schemaType: 'WebSite' },
  { path: '/learn', title: '공개 AI 입문 — 오픈소스와 오픈 웨이트, 로컬 AI 쉽게 이해하기', description: '파라미터, 가중치, 양자화, MoE, Hugging Face 사용법까지 비전공 교수님도 이해할 수 있도록 그림과 비유로 설명합니다.', schemaType: 'LearningResource' },
  { path: '/compare', title: 'AI 모델 비교 — CellGemma와 MedGemma 2 한눈에 보기', description: '두 공개 모델의 목적, 구조, 라이선스, 다운로드 크기와 메모리 요구량을 출처와 함께 비교합니다.', schemaType: 'Article' },
  { path: '/start', title: '처음 시작하기 — 코딩 몰라도 되는 공개 AI 다운로드 4단계', description: '운영체제만 고르면 복사·붙여넣기 몇 번으로 MedGemma 2를 내 PC에서 실행할 수 있도록 안내합니다. Hugging Face 가입부터 실행까지.', schemaType: 'LearningResource' },
  { path: '/my-ai', title: '내 AI 연결하기 — 내 PC의 MedGemma 2와 대화, CellGemma 예측 실행', description: '내 PC에 내려받은 MedGemma 2·CellGemma를 사이트가 찾아 연결합니다. MedGemma 2와 대화하고, CellGemma는 공식 예제 예측이나 공식 온라인 데모를 이용합니다. 계산은 모두 내 PC에서.', schemaType: 'LearningResource' },
  { path: '/download', title: '공개 AI 다운로드 센터 — 공식 경로로 안전하게 내려받기', description: '모델 선택부터 이용약관 동의, Hugging Face 인증, 설치 명령어까지 단계별로 안내합니다.', schemaType: 'LearningResource' },
  { path: '/guides/medgemma-2-local', title: 'MedGemma 2 로컬 실행 가이드 — LiteRT-LM 입문자용', description: 'Windows·macOS·Linux에서 LiteRT-LM으로 MedGemma 2 E4B를 실행하는 방법. 명령어별 입력 위치와 오류 해결법 포함.', schemaType: 'LearningResource' },
  { path: '/hardware', title: '내 PC 성능 확인 — 로컬 AI 실행 가능성 점검', description: 'RAM, GPU, VRAM, 저장 공간을 입력하면 알맞은 모델과 실행 경로를 추천합니다.', schemaType: 'LearningResource' },
  { path: '/lab', title: 'AI 실습 연구실 — 개념 실습, 공식 클라우드, 로컬 AI 연결', description: '설치 없이 배우는 인터랙티브 실습부터 로컬 LiteRT-LM 서버 연결까지 세 가지 실습 모드를 제공합니다.', schemaType: 'LearningResource' },
  { path: '/education', title: '전공별 교육 활용 — 45분·90분 AI 수업안', description: '생명과학, 약학, 의학, 간호학, 컴퓨터공학, 데이터과학, 경영학, 교육학·철학 수업안을 인쇄하거나 Markdown으로 저장하세요.', schemaType: 'LearningResource' },
  { path: '/ethics', title: 'AI 윤리와 보안 — 공개 AI를 책임 있게 쓰는 원칙', description: '의료 AI의 한계, 개인정보 보호, 로컬 AI 보안, 라이선스 준수 원칙을 정리했습니다.', schemaType: 'Article' },
  { path: '/faq', title: '자주 묻는 질문 — 공개 AI, 무엇이든 물어보세요', description: '공개 AI는 무료인가요? GPU가 없어도 되나요? 교수님들이 자주 묻는 질문에 쉬운 한국어로 답합니다.', schemaType: 'FAQPage' },
  { path: '/about', title: '필로소피 AI 교육 소개 — AI로 사고를 확장하는 교육', description: '교수님들의 등대가 되고자 하는 필로소피 AI 교육의 철학과 교육 문의 안내.', schemaType: 'AboutPage' },
];

export const routeMetas: RouteMeta[] = [
  ...staticRoutes,
  ...models.map<RouteMeta>((m) => ({ path: `/models/${m.slug}`, title: m.seo.title, description: m.seo.description, schemaType: 'LearningResource' })),
];

export function getRouteMeta(path: string): RouteMeta {
  const clean = path.length > 1 ? path.replace(/\/$/, '') : path;
  return (
    routeMetas.find((r) => r.path === clean) ?? {
      path: clean,
      title: `페이지를 찾을 수 없습니다 — ${SITE.name}`,
      description: SITE.defaultDescription,
    }
  );
}
