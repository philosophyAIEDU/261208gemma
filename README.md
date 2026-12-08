# 필로소피 오픈 AI 연구소 (Philosophy Open AI Lab)

> 길 위에 놓인 다이아몬드, 오픈소스 AI
> 누군가에게는 평범한 돌멩이지만, 그 가치를 알아보는 사람에게는 다이아몬드입니다.

대학 교수님·교육자·AI 입문자가 공개 AI 모델(**Google DeepMind CellGemma**, **Google MedGemma 2**)의 가치와 원리를 이해하고, 공식 경로로 직접 다운로드·실행하며, 자신의 전공 수업과 연결하도록 돕는 한국어 교육 웹사이트입니다. 운영: [필로소피 AI 교육](https://philosophyaiedu.com/) · 교육 문의: <https://philosophyaiedu.com/education-inquiry> · dearname27@naver.com

## 주요 기능

| 페이지 | 경로 | 내용 |
|---|---|---|
| **처음 시작하기** | `/start` | 입문자용 4단계: OS 선택 → PowerShell/터미널 여는 법 → 계정 준비 → 설치·로그인·실행을 각각 복사 1번으로. 단계별 완료 저장, “막혔어요” 해결법, Windows 가상환경 활성화 불필요 |
| **내 AI 연결하기** | `/my-ai` | 내 PC의 AI 자동 찾기. MedGemma 2와 여러 턴 스트리밍 대화(LiteRT-LM `--cors-origin`), CellGemma 공식 온라인 데모 임베드 + 로컬 브리지(`/tools/cellgemma_bridge.py`)로 공식 예제 예측 실행 |
| 홈 | `/` | 히어로(SVG 다이아몬드 일러스트), 모델 카드, 6단계 학습 로드맵(진도 저장) |
| 공개 AI 입문 | `/learn` | 개념 20가지, 자동차 비유, 데이터 흐름 SVG, 비교표, 메모리 계산기 |
| 모델 상세 | `/models/:slug` | 데이터 파일로 자동 생성 (입문/심화 설명, 검증 배지, 출처·확인일) |
| AI 모델 비교 | `/compare` | 요약 비교표, 변형별 파일·메모리 표, 추론 메모리 차트 |
| 다운로드 센터 | `/download` | 5단계 마법사(모델→환경→방식→약관→설치), 명령어 복사 |
| 로컬 실행 가이드 | `/guides/medgemma-2-local` | LiteRT-LM 9단계, Bash/PowerShell 분리, 오류 해결 |
| 내 PC 성능 확인 | `/hardware` | 사양 입력 → 모델·형식·런타임 추천 |
| AI 실습 연구실 | `/lab` | 모드 A(가상 개념 실습) / B(공식 클라우드) / C(로컬 LiteRT-LM 연결) |
| 전공별 교육 활용 | `/education` | 8개 전공, 45·90분 수업안, 인쇄·Markdown 저장 |
| AI 윤리와 보안 | `/ethics` | 9대 원칙, 보안 체크리스트 |
| 자주 묻는 질문 | `/faq` | 14문항, 검색·아코디언, FAQPage 구조화 데이터 |
| 소개 | `/about` | 브랜드 철학, 교육 문의 |

- 라이트/다크/시스템 테마, 큰 글씨 모드, 키보드 탐색(본문 건너뛰기), 반응형
- 진도·즐겨찾기·설정·입력값은 **localStorage에만** 저장 (로그인·서버·유료 API 없음)
- 모든 페이지 **사전 렌더링(SSG)** + 페이지별 메타/OG/canonical, `sitemap.xml`, `robots.txt`, JSON-LD

## 기술 스택

React 19 · TypeScript · Vite 8 · Tailwind CSS 4 · React Router 7 · Lucide React · Recharts · react-markdown · Pretendard(자체 호스팅) · Vitest · Playwright

## 빠른 시작

```bash
npm install
npm run dev          # http://127.0.0.1:5173
npm test             # 단위 테스트 (Vitest)
npm run test:bridge  # CellGemma 브리지 보안·입력 검증 테스트 (Python 3.10+)
npm run build        # 타입 검사 + 빌드 + 사전 렌더링 → dist/
npm run serve:dist   # 배포본을 Netlify와 비슷하게 확인 (http://127.0.0.1:4173)
npm run test:e2e     # E2E 테스트 (Playwright, dist 필요)
npm run check-links  # 외부 공식 링크 응답 점검 (인터넷 필요)
```

Node.js 20 이상이 필요합니다.

## 폴더 구조

```
src/
  components/          공통 UI (레이아웃, 명령어 카드, 검증 배지, SVG 일러스트)
  pages/               라우트별 페이지
  features/
    model-catalog/     수업안 Markdown 내보내기
    download-center/   다운로드 마법사
    hardware-checker/  추천 로직(순수 함수) + 테스트
    learning-lab/      모드 A 가상 데이터·실습
    local-runtime/     모드 C 로컬 서버 클라이언트 + 테스트
  data/
    models/            ★ 모델 데이터 (cellgemma.ts, medgemma2.ts, index.ts)
    education/         전공별 수업안, FAQ, 로드맵, 윤리
    glossary/          입문 개념
    sources/           조사 기준일
  hooks/ utils/ types/ styles/
scripts/               prerender.mjs, serve-dist.mjs, check-links.mjs
e2e/                   Playwright 테스트
docs/                  조사 출처, 검증 현황, 로컬 설정, 배포, 테스트 결과
```

## 새 모델 추가 방법

1. `src/data/models/새모델.ts`를 만들고 `AIModel` 타입(`src/types/model.ts`)을 채웁니다. 모든 수치에 `status`(`official` / `secondary` / `provided` / `unverified`)와 `sourceIds`를 지정하세요. 확인하지 못한 값은 `unverified`로 두고 숫자(`gb`)를 넣지 않습니다.
2. `src/data/models/index.ts`의 `models` 배열에 추가합니다.
3. `npm test && npm run build` — `/models/<slug>` 페이지, 다운로드 센터 카드, 비교표, 사이트맵, 사전 렌더링이 자동으로 생성됩니다.
4. (선택) 홈 카드 색상은 `theme`(`teal`/`blue`/`gold`), 대화형 여부는 `interaction`으로 지정합니다. `non-conversational` 모델은 채팅 화면이 만들어지지 않습니다.
5. 하드웨어 추천에 포함하려면 `features/hardware-checker/recommend.ts`에 판정 함수를 추가하고 테스트를 작성하세요.

## 보안 원칙

- 모델 파일, 의료 데이터, API 키, Hugging Face 토큰을 저장소에 넣지 않습니다(`.gitignore`에 모델 확장자 차단).
- 로컬 AI 연결은 `127.0.0.1`/`localhost`/`/local-llm` 프록시만 허용하며, 서버는 `--host 127.0.0.1`로 실행하도록 안내합니다.
- 사이트는 모델 파일을 호스팅하지 않고 공식 배포처로만 연결합니다. 가짜 다운로드 진행률을 표시하지 않습니다.

자세한 내용: [docs/deployment.md](docs/deployment.md) · [docs/local-setup.md](docs/local-setup.md) · [docs/model-verification.md](docs/model-verification.md) · [docs/research-sources.md](docs/research-sources.md) · [docs/test-results.md](docs/test-results.md)

## 면책

교육 목적의 정보이며 의료·법률 자문이 아닙니다. CellGemma, MedGemma, Gemma는 Google의 상표이며, 이 사이트는 Google과 제휴하지 않은 독립 교육 사이트입니다.
