export const roadmapSteps = [
  { id: 'understand', title: '공개 AI 이해하기', description: '모델, 가중치, 오픈 웨이트, 로컬 AI의 기본 개념', to: '/learn' },
  { id: 'check-pc', title: '내 컴퓨터 환경 확인하기', description: 'RAM, GPU, 저장 공간으로 실습 경로 정하기', to: '/hardware' },
  { id: 'download', title: 'AI 모델 다운로드하기', description: '공식 저장소, 약관 동의, 인증 절차 이해', to: '/download' },
  { id: 'run', title: '직접 실행해 보기', description: '공식 클라우드 또는 로컬에서 실행', to: '/guides/medgemma-2-local' },
  { id: 'connect-major', title: '자신의 전공과 연결하기', description: '전공별 수업안으로 아이디어 얻기', to: '/education' },
  { id: 'share', title: '학생들과 배움을 나누기', description: '윤리·보안 원칙과 함께 수업에 적용', to: '/ethics' },
] as const;
