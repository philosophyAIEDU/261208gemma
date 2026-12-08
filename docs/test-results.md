# 테스트 결과 (2026-12-08, 개발 컨테이너 · Linux · Node 22 · Chromium/Playwright 1.63)

## 요약

| 항목 | 결과 | 방법 |
|---|---|---|
| TypeScript 타입 검사 | ✅ 통과 | `npm run typecheck` (빌드에 포함) |
| 프로덕션 빌드 + 사전 렌더링 | ✅ 통과 (15개 경로 + 404, sitemap, robots) | `npm run build` |
| 단위 테스트 | ✅ 40/40 통과 | `npm test` (Vitest) |
| E2E 테스트 | ✅ 60 통과 / 2 의도적 건너뜀 | `npm run test:e2e` (데스크톱 Chrome + Pixel 7 에뮬레이션) |
| CellGemma 브리지 (Python) | ✅ 10/10 통과 | `npm run test:bridge` — 127.0.0.1 바인딩, 허용 외 Origin 403, DNS rebinding Host 403, 사설망 preflight, 공식 예제 외 거부, 입력 범위 검증, 준비 전 503, 유전자 파싱 규칙 |
| 실제 서버와 브라우저 연결 | ✅ 확인 | litert-lm 0.20.1 실제 설치·실행 → 다른 포트의 빌드 사이트에서 Chromium으로 연결: CORS 허용·“모델을 찾지 못함” 판정, 허용 외 출처에는 CORS 헤더 없음. 브리지 실제 실행 → 준비 실패 메시지 표시 |
| 실제 로컬 AI 실행 (MedGemma 2 / CellGemma) | ❌ **테스트 미완료** | 개발 환경에 GPU·모델 파일 없음, Hugging Face 접근 불가 |
| 외부 링크 도달성 | ⚠️ 부분 확인 | `npm run check-links` — 이 환경에서는 github.com, storage.googleapis.com, apache.org만 응답. 나머지는 네트워크 정책으로 확인 불가 |

## 단위 테스트 (Vitest)

- `features/hardware-checker/recommend.test.ts` (8): RTX 4060 8GB + RAM 16GB → MedGemma 2 E4B 양자화 추천, RAM 부족 시 판정 하향, GPU 없음 → CPU 백엔드 안내, 미지원 OS, 26B는 80GB 이상만, Apple 통합 메모리 = 테스트 필요, CellGemma는 절대 “권장” 아님, 클라우드 선호·저장공간 경고
- `features/local-runtime/client.test.ts` (8): loopback/프록시만 허용, 모델 목록 파싱, 연결 성공/모델 불일치/서버 오류/연결 불가 판정, 외부 주소 요청 차단, 개인정보 패턴 감지
- `features/model-catalog/lessonMarkdown.test.ts` (3): 수업안 필수 항목, 45/90분 합계, 8개 전공
- `features/download-center/easyStart.test.ts` (5): Windows 명령에 Activate.ps1·실행 정책 변경 없음, mac/linux는 source 없이 경로 직접 호출, 로그인 블록 마지막 줄이 `hf auth login`(붙여넣은 줄이 토큰 입력으로 먹히지 않도록), 질문의 따옴표·$·백틱 제거, 공식 저장소명·loopback 서버
- `features/local-runtime/client.test.ts` 추가분 (7): SSE 조각 이어붙이기·[DONE], 실행 장치 model 값, 긴 대화 자르기, 스트리밍 전달과 시스템 안내, 외부 주소 차단, 브리지 상태 판정, 브리지 오류 메시지
- `easyStart.test.ts` 추가분 (2): import·`--cors-origin` 명령, 주소 검증(셸 특수문자 거부), 브리지 다운로드·실행 명령
- `data/models/models.test.ts` (7): id 고유성, 필수 필드, https 링크, 출처 참조 무결성, 미확인 값에 수치 없음, 비대화형 모델 표시, 다운로드 버튼 라벨 구분

## E2E (Playwright)

- 15개 페이지: HTTP 200, h1 1개, description/canonical, **브라우저 콘솔 오류 없음**(하이드레이션 오류 포함) — 데스크톱·모바일
- 사전 렌더링 HTML에 본문·JSON-LD·FAQPage 포함, sitemap에 모델 URL 포함
- 없는 경로 404
- 상단 메뉴(데스크톱)·햄버거 메뉴(모바일)로 11개 페이지 이동
- 학습 진도 저장 후 새로고침 유지
- 다크 모드·큰 글씨 모드 전환 후 새로고침 유지
- 하드웨어 추천(RTX 4060 8GB)
- FAQ 검색·아코디언·결과 없음
- 전공 선택, 90분 수업안, Markdown 파일 다운로드 내용 확인
- 다운로드 센터: 외부 링크 도메인이 공식/허용 목록인지, PowerShell 한 줄 명령 표시, 클립보드 복사, 가짜 진행률 없음
- 실습 연구실: 가상 데이터 라벨, 내 AI 연결 페이지로 이동
- 내 AI 연결(/my-ai) MedGemma 2: 사이트 주소가 들어간 serve·import 명령, 외부 주소 차단, 상태 4종(찾지 못함/모델 없음/서버 오류/연결 성공은 **모의 응답**), 동의 전 전송 불가, 스트리밍 대화 2턴(이전 대화 전달, GPU 선택 model 값), 개인정보 패턴 차단, 대화 지우기, 자동 찾기 저장
- 내 AI 연결 CellGemma: 공식 데모는 누를 때만 로드, 15.5GB 확인 전 명령 숨김, `--allow-origin` 명령, 찾지 못함 → 준비 완료(**모의 브리지**), 공식 예제 실행 요청 본문, 결과 표시, 채팅 입력창 없음
- 처음 시작하기(/start): OS 선택에 따라 명령 변경, PowerShell 여는 법·확인법 표시, 질문 특수문자 제거, CPU 전환, 단계 완료가 새로고침 후 유지, 헤더·다운로드 센터 배너에서 이동 (개발 중 모바일 가로 넘침 발견 후 수정)
- 모바일 /compare 가로 넘침(화면 낭독기용 표가 긴 용량 문구로 넓어짐) 발견 후 수정
- 키보드: 본문 건너뛰기 링크
- 모바일: 15개 페이지 가로 넘침 없음 (개발 중 /education 넘침 발견 후 수정)

## 수동 확인

- 데스크톱·모바일·다크 모드 스크린샷 확인 (차트 툴팁 다크 모드 대비 문제 발견 후 수정)
- 차트 색상: dataviz 팔레트 검증 스크립트로 라이트(#008c82/#b57a12)·다크(#2aa79f/#c98f2a) 모두 CVD·대비 통과

## 미완료 / 사용자 확인 필요

1. 실제 하드웨어에서 `litert-lm run` / `litert-lm serve` + 사이트 연결
2. CellGemma 공식 코드 실행
3. 공식 페이지 원문 직접 대조 (docs/research-sources.md 참고)
4. Windows·macOS 실제 브라우저(Safari 등)에서의 표시 확인
5. 인쇄 미리보기 레이아웃
