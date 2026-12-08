# 모델 정보 검증 현황 (기준일: 2026-12-08)

배지 의미: **공식**(공식 자료 대조) · **2차**(언론 등) · **요청서**(개발 요청서 값, 원문 직접 대조 필요) · **미확인**

## CellGemma

| 항목 | 값 | 상태 |
|---|---|---|
| 모델 ID | `google/cellgemma-e4b` | 공식 (보고서 원문 + HF) |
| 공개일 | 2026-12-01 | 공식 (보고서 원문) |
| 개발 | Google DeepMind (+ University of Pennsylvania 등 공동 연구) | 공식 |
| 아키텍처 | Gemma 4 E4B (Dense), 42 레이어, 16K 컨텍스트 | 공식 |
| 파라미터 | 전체 약 8B / 유효 4.5B | 공식 (모델 카드 표기) |
| 라이선스 | Apache 2.0 | 공식 (보고서 Code availability) |
| 학습 | 564M+ 단일세포, 500B 토큰, 10개 데이터셋 파인튜닝 | 공식 |
| 사용 방식 | 비대화형, Transformers + MLP 디코더 | 공식 |
| 파일 크기 | — | **미확인** |
| 하드웨어 요구 | — | **미확인** (사이트는 “8B×bf16≈16GB” 단순 계산만 추정치로 표시) |
| 패키지 버전 | — | **미확인** |
| Colab / AI Studio / Space 주소 | — | **미확인** (존재는 2차 자료) |
| Ollama / LM Studio | 공식 지원 확인 안 됨 → 실행법 미제공 | — |

## MedGemma 2

| 항목 | 값 | 상태 |
|---|---|---|
| 공개일 | 2026-12-03 | 2차 (요청서와 일치) |
| 아키텍처 | Gemma 4 | 공식 |
| 변형 | E4B, 26B MoE(26B-A4B, 활성 약 4B) | 공식 |
| 모달리티 | E4B 텍스트·비전·오디오 / 26B 텍스트·비전 / 출력 텍스트 | 공식 |
| 라이선스 | HAI-DEF 이용약관 | 공식 (조건 세부는 2차) |
| E4B 양자화 | 추론 약 4~5GB, 권장 기기 메모리 12GB+, LiteRT-LM | 공식 / 12GB는 요청서 |
| E4B 16비트 | 추론 약 18GB, 권장 GPU 24GB+ | 공식 / 24GB는 요청서 |
| 26B MoE 16비트 | 추론 약 58GB, 권장 GPU 80GB+ | 공식 |
| 다운로드 크기 | E4B bf16 약 16GB, 26B 약 52GB | 2차만 존재 → “미확인(2차 값)” 표시 |
| LiteRT-LM 명령 | `hf auth login`, `pip install litert-lm`(≥0.20.1), `litert-lm run --from-huggingface-repo=... --backend=gpu` | 공식 / 파일명은 요청서 |
| CPU 백엔드 | `--backend=cpu` | 미확인 (LiteRT-LM 일반 문서에만) |
| 로컬 서버 | `litert-lm serve --host 127.0.0.1 --port 9379` | 공식 |
| CORS | — | **미확인** |
| 컨텍스트 길이 | 128K / 256K (자료 상충) | 2차 |
| Ollama | 공식 태그 확인 안 됨 → 실행법 미제공 | — |
| 공식 Colab | — | **미확인** |

## 이전 버전과 혼동 방지

- 모델 카드 검색 요약에 MedGemma 1.x의 “27B” 표기가 남아 있었으나, MedGemma 2 사양표(E4B / 26B-A4B)를 기준으로 했습니다.
- CellGemma는 Gemma 4 기반 신규 모델이며, 이전 Gemma 계열 바이오 모델과 다릅니다.
