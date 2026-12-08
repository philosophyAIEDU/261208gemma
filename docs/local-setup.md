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

## 3. 웹사이트와 로컬 모델 연결 (모드 C)

```bash
# 터미널 1 — 반드시 loopback 에만 바인딩 (공식 문서상 기본 host 가 0.0.0.0)
litert-lm serve --host 127.0.0.1 --port 9379

# 터미널 2 — 사이트를 로컬에서 실행
npm run dev            # 또는 npm run build && npm run serve:dist
```

브라우저에서 `http://127.0.0.1:5173/lab#mode-c` → 주소 `/local-llm` → “연결 상태 확인”.

### 왜 로컬에서 사이트를 실행해야 하나요?

- Netlify에 배포된 HTTPS 사이트에서 `http://127.0.0.1:9379`를 호출하면 **CORS**(LiteRT-LM 서버의 CORS 허용 여부 미확인)와 브라우저의 **로컬 네트워크 접근 제한**으로 막힐 수 있습니다.
- 로컬 개발 서버(`vite.config.ts`)와 `scripts/serve-dist.mjs`는 `/local-llm/*` 요청을 `127.0.0.1:9379`로 프록시하므로 같은 출처 요청이 되어 CORS가 발생하지 않습니다. 프록시 대상은 loopback으로 고정됩니다.
- 브라우저나 방화벽의 보안 기능을 끄는 방법은 안내하지 않습니다.

### 상태 표시

| 상태 | 조건 |
|---|---|
| 연결되지 않음 | 요청 실패·시간 초과(서버 꺼짐, CORS/로컬 네트워크 차단) |
| 연결 확인 중 | 요청 진행 중 |
| 연결 성공 | `GET /v1/models` 응답에서 `medgemma-2`가 포함된 모델 ID를 **실제로 확인한 경우에만** |
| 모델 불일치 | 응답은 왔지만 MedGemma 2 모델이 없음 |
| 서버 오류 | HTTP 오류 또는 JSON이 아닌 응답 |

> 테스트 상태: 상태 판정 로직은 모의 응답으로 자동 테스트했습니다. **실제 LiteRT-LM + MedGemma 2 연결은 지원 하드웨어가 없어 테스트하지 못했습니다.**

## 4. CellGemma

비대화형 모델이므로 채팅 서버로 연결하지 않습니다. Python 가상환경에서 공식 모델 카드의 코드로 실행하세요(다운로드 센터 → CellGemma → CLI). 공식 하드웨어 요구사항은 미확인이며, 입문자는 공식 클라우드 실습을 권장합니다.

## 5. 모델 삭제

- `--local-dir`로 받은 폴더 삭제
- Hugging Face 캐시: `hf cache scan` 후 `hf cache delete` (버전에 따라 `hf cache --help` 확인)
