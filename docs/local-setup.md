# 로컬 실행 가이드

## 1. 이 웹사이트를 내 PC에서 실행

```bash
git clone <저장소 주소>
cd 261208gemma
npm install
npm run dev   # http://127.0.0.1:5173
```

## 2. MedGemma 2 E4B (LiteRT-LM) 실행 — 요약

입문자는 사이트의 **`/start`(처음 시작하기)** 를 권장합니다. 운영체제별로 PowerShell/터미널 여는 법부터 안내하고, 설치·로그인·실행을 각각 한 번의 복사-붙여넣기로 묶었습니다(가상환경의 python/hf/litert-lm 실행 파일을 경로로 직접 호출하므로 Windows에서 `Activate.ps1`이나 실행 정책 변경이 필요 없습니다).

자세한 버전인 `/guides/medgemma-2-local`에 명령어별 입력 위치·정상 출력·오류 해결이 있습니다.

```bash
python3 -m venv .venv && source .venv/bin/activate     # Windows: py -m venv .venv ; .\.venv\Scripts\Activate.ps1
pip install -U huggingface_hub litert-lm               # litert-lm 0.20.1 이상
# 브라우저: huggingface.co/litert-community/medgemma-2-e4b-it-litert-lm 에서 HAI-DEF 약관 동의
hf auth login
litert-lm run \
  --from-huggingface-repo=litert-community/medgemma-2-e4b-it-litert-lm \
  medgemma-2-e4b-it.litertlm \
  --backend=gpu \
  --prompt="Explain the limitations of medical AI for educational purposes."
```

Windows PowerShell(한 줄):

```powershell
litert-lm run --from-huggingface-repo=litert-community/medgemma-2-e4b-it-litert-lm medgemma-2-e4b-it.litertlm --backend=gpu --prompt="Explain the limitations of medical AI for educational purposes."
```

GPU가 안 되면 `--backend=cpu`를 시도하세요(MedGemma 2 공식 예시는 미확인).

## 3. 웹사이트에서 내 PC의 AI 사용하기 (`/my-ai`)

배포된 사이트(HTTPS)에서도 내 PC의 AI와 연결됩니다. 사이트의 **내 AI 연결하기** 페이지가 지금 열린 사이트 주소를 넣은 명령을 만들어 줍니다.

### MedGemma 2 — 대화

```bash
# 1) 한 번만: 내려받은 모델을 서버 목록에 등록 (다시 받지 않음)
litert-lm import --from-huggingface-repo=litert-community/medgemma-2-e4b-it-litert-lm medgemma-2-e4b-it.litertlm medgemma-2-e4b
# 2) 사용할 때마다: 이 사이트만 접근 허용, 내 PC(127.0.0.1)에서만 열림
litert-lm serve --host 127.0.0.1 --port 9379 --cors-origin https://<사이트 주소>
```

- `--cors-origin`이 없으면 LiteRT-LM은 CORS를 보내지 않아 웹사이트에서 연결할 수 없습니다. 지정한 주소 외의 사이트는 계속 막힙니다.
- `/v1/models`에는 `import`한 모델만 나타납니다. 등록 없이 `run`만 했다면 “모델을 찾지 못함”으로 표시됩니다.
- 대화는 여러 턴(최근 12개 메시지), 스트리밍(SSE), 실행 장치 선택(`model` 값 `medgemma-2-e4b,gpu`)을 지원합니다. 대화 내용은 브라우저와 내 PC 사이에서만 오가며 저장하지 않습니다.
- Chrome·Edge가 “로컬 네트워크 접근”을 물으면 허용해야 합니다. Safari는 HTTPS 페이지에서 `http://127.0.0.1` 요청을 막을 수 있습니다. 보안 기능을 끄는 방법은 안내하지 않습니다.
- 사이트를 로컬에서 실행해도(`npm run dev` → http://127.0.0.1:5173) 같은 방식으로 연결됩니다. 기존 `/local-llm` 프록시도 그대로 동작합니다.

### CellGemma — 예측 (비대화형)

1. **공식 온라인 데모**: 페이지 안에서 Hugging Face Space(`google-cellgemma.hf.space`)를 버튼을 눌렀을 때만 불러옵니다(CSP `frame-src`에 이 주소만 허용).
2. **내 PC + 로컬 브리지**: `public/tools/cellgemma_bridge.py`(사이트의 `/tools/cellgemma_bridge.py`)
   - 공식 모델 카드의 로드·프롬프트·생성·디코더 코드를 그대로 사용, 공식 예제 2종(Tahoe·Panobinostat 0.5 uM / K562·MYC 녹다운)만 실행
   - 127.0.0.1 고정 바인딩, `--allow-origin`으로 지정한 사이트만 허용(CORS + Origin 검사), Host 헤더 검사(DNS rebinding 방지), 요청 4KB 제한, 동시 실행 1건
   - `GET /health`(준비 상태·실행 장치), `POST /predict`(`preset`, `cell_index`, `max_new_tokens` ∈ {512…8192})
   - 다운로드 약 15.5GB, bf16 GPU 메모리 약 18GB(공식). `--load-in-4bit`은 16GB GPU용(공식 문서상 정확도 미검증)

```bash
python cellgemma_bridge.py --allow-origin https://<사이트 주소>
```

### 상태 표시

| 상태 | 조건 |
|---|---|
| 찾지 못함 | 요청 실패·시간 초과(서버 꺼짐, `--cors-origin`/`--allow-origin` 누락, 로컬 네트워크 접근 거부) |
| 연결 성공 | MedGemma: `GET /v1/models`에 `medgemma-2`가 포함된 ID가 **실제로 있을 때만** / CellGemma: `/health`가 브리지 응답이고 `status: ready`일 때만 |
| 모델을 찾지 못함 | 서버는 응답했지만 등록된 MedGemma 2가 없음 |
| 모델 준비 중 | 브리지가 켜졌고 모델을 내려받거나 불러오는 중(5초마다 실제 상태 재확인) |
| 서버 오류 / 오류 | HTTP 오류, JSON 아님, 브리지의 준비 실패 메시지 |

> 테스트 상태: litert-lm 0.20.1을 실제로 설치해 서버를 켜고, 빌드된 사이트(다른 포트 = 다른 출처)를 실제 브라우저로 열어 CORS 연결과 “모델을 찾지 못함” 판정을 확인했습니다. 브리지도 실제로 실행해 준비 실패 메시지가 사이트에 그대로 표시되는 것을 확인했습니다. 대화·예측 화면은 모의 응답으로 자동 테스트했습니다. **MedGemma 2와 CellGemma 모델 자체의 실행은 GPU가 없어 테스트하지 못했습니다.**

## 4. CellGemma 직접 실행 (코드)

공식 모델 카드의 예제 코드 또는 공식 Colab 노트북을 이용하세요. 비대화형 모델이므로 채팅 서버(Ollama, LM Studio 등)로 연결하지 않습니다.

## 5. 모델 삭제

- `--local-dir`로 받은 폴더 삭제
- Hugging Face 캐시: `hf cache scan` 후 `hf cache delete` (버전에 따라 `hf cache --help` 확인)
