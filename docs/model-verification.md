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
| 파일 크기 | 가중치 15,461,140,028바이트(약 15.5GB, 파일 3개) + 예제 데이터·토크나이저 약 0.14GB | 공식 (HF API 파일 목록, 2026-12-08) |
| 접근 승인 | 불필요(gated: false) | 공식 (HF API) |
| 하드웨어 요구 | bf16 GPU 메모리 약 18GB, 16GB GPU는 4비트 로드 가능(정확도 미검증) | 공식 (gemma.ai “Predict perturbations” 원문) |
| 입력·출력·권장 설정 | 공식 PREAMBLE, `Source:`/`Mean Global prediction:`/`Target:`, Gemma 4 turn 형식, temperature 0.7, max_new_tokens 8192, +GENE/−GENE 출력 | 공식 (HF 모델 카드 원문) |
| 패키지 버전 | 버전 고정 없이 `pip install -U transformers torch accelerate safetensors huggingface_hub` | 공식 |
| 공식 온라인 데모 | https://huggingface.co/spaces/google/cellgemma (임베드 https://google-cellgemma.hf.space, ZeroGPU) | 공식 (문서 링크 + HF API RUNNING) |
| 공식 Colab | https://colab.research.google.com/github/google-gemma/docs/blob/main/docs/notebooks/cellgemma-inference.ipynb | 공식 (문서 링크, 이 환경에서 접속 확인은 못함) |
| AI Studio | — | **미확인** |
| Ollama / LM Studio / vLLM | 공식 모델 카드·문서에 실행법 없음 → 미제공 (HF 페이지의 vLLM 안내는 HF 자동 생성 위젯) | — |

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
| 다운로드 크기 | E4B 양자화 .litertlm 4,692,606,976바이트(약 4.69GB) / E4B bf16 15,992,595,884바이트(약 16.0GB) / 26B 51,612,009,348바이트(약 51.6GB) | 공식 (HF API 파일 목록, 2026-12-08) |
| LiteRT-LM 명령 | `hf auth login`, `pip install litert-lm`(≥0.20.1), `litert-lm run --from-huggingface-repo=... --backend=gpu` | 공식 / 파일명은 요청서 |
| CPU 백엔드 | `--backend=cpu` | 미확인 (LiteRT-LM 일반 문서에만) |
| 로컬 서버 | `litert-lm serve --host 127.0.0.1 --port 9379` (0.20.1 기본 host 127.0.0.1) | 공식 + 패키지 직접 확인 |
| CORS | `--cors-origin <사이트 주소>` (기본: CORS 꺼짐). 허용 출처에만 Access-Control-Allow-Origin 응답 | **직접 확인** (litert-lm 0.20.1 설치 후 실제 서버 응답 확인) |
| 모델 목록 | `/v1/models`는 `litert-lm import`로 등록한 모델만 표시 → 사이트 연결 전 `import` 필요 | **직접 확인** (소스 + 실제 서버 응답) |
| 대화 | `/v1/chat/completions` 여러 턴(messages), `stream: true` SSE, model 값 `"<id>,<gpu|cpu>"` | 소스 확인 (모델 실행은 미테스트) |
| 컨텍스트 길이 | 128K / 256K (자료 상충) | 2차 |
| Ollama | 공식 태그 확인 안 됨 → 실행법 미제공 | — |
| 공식 Colab | — | **미확인** |

## 이전 버전과 혼동 방지

- 모델 카드 검색 요약에 MedGemma 1.x의 “27B” 표기가 남아 있었으나, MedGemma 2 사양표(E4B / 26B-A4B)를 기준으로 했습니다.
- CellGemma는 Gemma 4 기반 신규 모델이며, 이전 Gemma 계열 바이오 모델과 다릅니다.
