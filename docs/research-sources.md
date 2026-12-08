# 자료 조사 출처 (기준일: 2026-12-08)

## 조사 방법과 한계

이 개발 환경의 네트워크 정책 때문에 다음 호스트는 **직접 열람할 수 없었습니다**:
`deepmind.google`, `blog.google`, `research.google`, `developers.google.com`, `huggingface.co`, `codelabs.developers.google.com`.

그래서 다음 방법으로 대조했습니다.

1. **직접 열람(원문 확인)**: `storage.googleapis.com`의 CellGemma 기술 보고서 PDF, `github.com/google-ai-edge/LiteRT-LM`(응답 확인)
2. **검색 엔진 색인 경유**: 위 공식 페이지들이 검색 결과로 반환한 본문 요약을 대조 (사이트에서는 “공식 자료 확인” 배지로 표시하되, 이 한계를 함께 고지)
3. **2차 자료**: 언론 보도 — “2차 자료” 배지로 구분

> ⚠️ 배포 전, 운영자가 아래 공식 페이지를 브라우저로 직접 열어 수치·명령어를 한 번 더 확인해 주세요.

## CellGemma

| 출처 | URL | 확인 방법 | 확인한 내용 |
|---|---|---|---|
| 기술 보고서 PDF | https://storage.googleapis.com/deepmind-media/gemma/cellgemma-report.pdf | **원문 직접 확인** | 2026-12-01 표기, Gemma 4 기반·유효 4.5B, 564M 세포/500B 토큰, 10개 데이터셋 15,905 섭동·235 세포주, 19,881 유전자 토큰, 잔차 모델링, 49% vs 33% 성능, 갑상선암 GPNMB CAR T 사례, Apache 2.0으로 HF 공개(`google/cellgemma-e4b`), 학습은 TPU v5p |
| HF 모델 카드 | https://huggingface.co/google/cellgemma-e4b | 검색 색인 | Gemma 4 E4B(Dense), 42 레이어, 16K 컨텍스트, 텍스트 입력, 전체 8B/유효 4.5B, 2단계(LM + MLP 디코더), Transformers 로딩 코드 구조 |
| DeepMind 소개 | https://deepmind.google/models/gemma/cellgemma/ | 열람 불가 | — |
| Google 블로그 | https://blog.google/innovation-and-ai/models-and-research/google-deepmind/cellgemma/ | 열람 불가 | — |
| MarkTechPost 등 보도 | (2차) | 검색 | Colab·AI Studio·HF Space 데모 존재 언급 (주소 미확인) |

## MedGemma 2

| 출처 | URL | 확인 방법 | 확인한 내용 |
|---|---|---|---|
| Get started | https://developers.google.com/health-ai-developer-foundations/medgemma/get-started | 검색 색인 | LiteRT-LM 실행 경로, CLI 0.20.1 이상, HAI-DEF 약관 동의 + HF 인증, `--backend=gpu` 예시 |
| 모델 카드 | https://developers.google.com/health-ai-developer-foundations/medgemma/model-card | 검색 색인 | E4B: 텍스트·비전·오디오(16kHz/30초, 약 300M 인코더), 26B-A4B: 텍스트·비전, 출력 텍스트 |
| LiteRT-LM 모델 페이지 | https://developers.google.com/edge/litert-lm/models/medgemma-2 | 검색 색인 | 4비트 E4B는 `litert-community/medgemma-2-e4b-it-litert-lm`, 26B 워크스테이션 지원은 향후 검토 |
| OpenAI 호환 서버 | https://developers.google.com/edge/litert-lm/cli/openai_server | 검색 색인 | `litert-lm serve`, 기본 포트 9379, `--host`(기본 0.0.0.0)·`--port` |
| HF 저장소 | `google/medgemma-2-E4B-it`, `google/medgemma-2-26B-A4B-it` | 검색 색인 | 저장소 존재, 26B 오디오 미지원 |
| Codelab | https://codelabs.developers.google.com/codelabs/medgemma2-e4b-google-tensor | 검색 결과 | 모바일(Google Tensor G6) 변환 경로 |
| 공식 발표·리서치 블로그 | blog.google / research.google | 열람 불가 | 메모리 수치(4~5GB / 18GB / 58GB)는 검색 요약 및 요청서와 일치 |
| HAI-DEF 약관 | https://developers.google.com/health-ai-developer-foundations/terms | 열람 불가 | 2차 자료: 파생 모델에도 사용 제한 전달 의무 |
