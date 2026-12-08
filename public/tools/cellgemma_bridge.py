#!/usr/bin/env python3
"""CellGemma 로컬 브리지 (필로소피 오픈 AI 연구소 · 교육용)

내 PC에서 실행한 CellGemma를 웹사이트 화면과 연결하는 작은 로컬 서버입니다.

안전 설계
- 127.0.0.1(내 컴퓨터)에만 바인딩합니다. 바꾸는 옵션을 일부러 두지 않았습니다.
- --allow-origin 으로 지정한 웹사이트에서 온 요청만 받습니다(CORS + Origin 검사).
- Host 헤더를 검사해 DNS rebinding 공격을 막습니다.
- 임의의 프롬프트를 받지 않습니다. 공식 모델 카드의 예제 2가지(약물 1종, 유전자 녹다운 1종)와
  공식 예제 대조군 세포 번호, 생성 길이만 선택할 수 있습니다.
- 결과는 연구·교육용이며 임상 진단·치료 결정에 사용할 수 없습니다(공식 모델 카드 "Not for Clinical Use").

모델 로드·프롬프트·생성·결과 해석 코드는 공식 모델 카드
https://huggingface.co/google/cellgemma-e4b 의 Getting Started 예제를 그대로 따릅니다.

실행:  python cellgemma_bridge.py --allow-origin https://<웹사이트 주소>
옵션:  --port 9380 (기본)  --load-in-4bit (GPU 메모리 16GB급, bitsandbytes 필요, 정확도 미검증)
"""

from __future__ import annotations

import argparse
import json
import sys
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

VERSION = "1.0.0"
HOST = "127.0.0.1"
MODEL_ID = "google/cellgemma-e4b"
MAX_BODY = 4096

# 공식 모델 카드의 PREAMBLE (원문 그대로 사용해야 함 — Best Practices 2)
PREAMBLE = (
    "Examine how the single-cell sample, captured in 'Source:', responds "
    "transcriptionally to the perturbation under the stated experimental "
    "conditions. You are given the dataset-wide average prediction in 'Mean "
    "Global prediction:' and you need to predict the residual from that mean "
    "to the true final expression."
)

# 공식 모델 카드 Getting Started 예제 2가지만 허용합니다.
PRESETS = {
    "tahoe-panobinostat": {
        "label": "공식 예제 1: 약물 (Tahoe 데이터셋 · Panobinostat 0.5 uM)",
        "dataset": "tahoe",
        "text": (
            "Drug name: Panobinostat\n"
            "Drug SMILES: Cc1[nH]c2ccccc2c1CCNCc1ccc(/C=C/C(=O)NO)cc1\n"
            "Concentration: 0.5 uM"
        ),
    },
    "k562-myc-knockdown": {
        "label": "공식 예제 2: 유전자 녹다운 (K562 · MYC)",
        "dataset": "k562",
        "kg_gene": "MYC",
    },
}
ALLOWED_TOKENS = (512, 1024, 2048, 4096, 8192)

STATE: dict = {"status": "starting", "message": "준비 중", "device": None, "busy": False, "loaded_at": None}
RES: dict = {}
LOCK = threading.Lock()


def log(msg: str) -> None:
    print(f"[cellgemma-bridge] {msg}", flush=True)


# ---------------------------------------------------------------------------
# 공식 모델 카드 코드 (Getting Started 1·2) — 구조를 바꾸지 않고 함수로 감쌌습니다.
# ---------------------------------------------------------------------------
def load_everything(load_in_4bit: bool) -> None:
    try:
        STATE.update(status="loading", message="필요한 프로그램을 불러오는 중")
        import numpy as np
        import safetensors.torch
        import torch
        from huggingface_hub import hf_hub_download
        from torch import nn
        from transformers import AutoModelForCausalLM, AutoTokenizer

        def load_hf_json(filename: str):
            with open(hf_hub_download(MODEL_ID, filename), encoding="utf-8") as f:
                return json.load(f)

        class ExpressionDecoder(nn.Module):
            def __init__(self, input_dim, hidden_dims, max_exp_arg=88.0):
                super().__init__()
                self.input_dim = input_dim
                self.max_exp_arg = max_exp_arg
                self.bn0 = nn.BatchNorm1d(input_dim + 1)
                layers, d = [self.bn0], input_dim + 1
                for h in hidden_dims:
                    layers += [nn.Linear(d, h), nn.ReLU()]
                    d = h
                self.mlp = nn.Sequential(*layers, nn.Linear(d, 1))

            def forward(self, features, control_expression):
                eps, ctrl = 1e-6, control_expression.view(-1, 1)
                x = self.mlp(torch.cat([features, ctrl], dim=1))
                ctrl_safe = ctrl - torch.where(x >= 0, eps, -eps)
                exp_term = (x / ctrl_safe).clamp(max=self.max_exp_arg)
                neg_delta = ctrl_safe * (torch.exp(exp_term) - 1.0)
                return torch.where(x > 0, x, neg_delta) + eps

        def load_decoder(name: str):
            cfg = load_hf_json(f"decoders/{name}/config.json")
            decoder = ExpressionDecoder(cfg["input_dim"], cfg["hidden_dims"])
            weights = hf_hub_download(MODEL_ID, f"decoders/{name}/model.safetensors")
            decoder.load_state_dict(safetensors.torch.load_file(weights))
            mean_deltas = load_hf_json(f"decoders/{name}/mean_delta_global.json")
            return decoder.eval(), mean_deltas

        STATE.update(message="토크나이저 다운로드/불러오기 중")
        tokenizer = AutoTokenizer.from_pretrained(MODEL_ID)
        STATE.update(message="모델 가중치 다운로드/불러오기 중 (처음 1회 약 15.5GB 다운로드, 수 분~수십 분)")
        kwargs = {"device_map": "auto", "dtype": torch.bfloat16}
        if load_in_4bit:
            from transformers import BitsAndBytesConfig

            kwargs = {
                "device_map": "auto",
                "quantization_config": BitsAndBytesConfig(
                    load_in_4bit=True, bnb_4bit_compute_dtype=torch.bfloat16
                ),
            }
        model = AutoModelForCausalLM.from_pretrained(MODEL_ID, **kwargs).eval()

        STATE.update(message="공식 예제 데이터(대조군 세포, 유전자 설명) 불러오는 중")
        controls_all = load_hf_json("controls_sample.json")
        kg = load_hf_json("kg_sentences.json")

        RES.update(
            torch=torch,
            np=np,
            tokenizer=tokenizer,
            model=model,
            controls=controls_all,
            kg=kg,
            load_decoder=load_decoder,
            decoders={},
        )
        device = str(getattr(model, "device", "unknown"))
        STATE.update(status="ready", message="준비 완료", device=device, loaded_at=time.time())
        if device == "cpu":
            log("경고: GPU를 찾지 못해 CPU로 실행합니다. 결과 생성이 매우 느릴 수 있습니다.")
        log(f"준비 완료 (device={device})")
    except ModuleNotFoundError as e:
        STATE.update(status="error", message=f"모델 준비 실패: 필요한 프로그램({e.name})이 없습니다. 설치 명령(①)을 실행했는지, 같은 폴더의 가상환경 python으로 브리지를 실행했는지 확인하세요.")
        log(STATE["message"])
    except Exception as e:  # noqa: BLE001
        STATE.update(status="error", message=f"모델 준비 실패: {type(e).__name__}: {e}")
        log(STATE["message"])


def _top_genes(v, genes, k: int = 1000) -> str:
    np = RES["np"]
    ranked = [genes[i] for i in np.argsort(v)[::-1] if v[i] > 0]
    return " ".join(ranked[:k])


def _load_control_cell(dataset: str, cell_idx: int, mean_deltas: dict):
    np = RES["np"]
    controls = RES["controls"][dataset]
    genes = [g.upper() for g in controls["genes"]]
    cell = controls["cells"][cell_idx]
    ctrl_expr = np.array(cell["expression"], dtype=np.float32)
    mean_deltas = {k.upper(): float(v) for k, v in mean_deltas.items()}
    mean_vec = np.array([mean_deltas[g] for g in genes], dtype=np.float32)
    baseline = np.maximum(0.0, ctrl_expr + mean_vec)
    return genes, ctrl_expr, baseline


def _build_prompt(perturbation_text, genes, ctrl_expr, baseline) -> str:
    return (
        f"{PREAMBLE}\n\n{perturbation_text}\n\n"
        f"Source: {_top_genes(ctrl_expr, genes)}\n\n"
        f"Mean Global prediction: {_top_genes(baseline, genes)}\n"
        "Target: "
    )


def _generate(prompt: str, max_new_tokens: int, temperature: float = 0.7) -> str:
    torch, tokenizer, model = RES["torch"], RES["tokenizer"], RES["model"]
    inputs = tokenizer(
        f"<bos><|turn>user\n{prompt}<turn|>\n<|turn>model\n",
        return_tensors="pt",
        add_special_tokens=False,
    ).to(model.device)
    eot_id = tokenizer.convert_tokens_to_ids("<turn|>")
    with torch.no_grad():
        outputs = model.generate(
            **inputs,
            max_new_tokens=max_new_tokens,
            do_sample=True,
            temperature=temperature,
            pad_token_id=tokenizer.pad_token_id,
            eos_token_id=[tokenizer.eos_token_id, eot_id],
        )
    return tokenizer.decode(outputs[0, inputs["input_ids"].shape[1]:], skip_special_tokens=True).strip()


def parse_genes(text: str, gene_to_idx: dict) -> tuple[list, list]:
    tokens = text.split()
    up = [t[1:].upper() for t in tokens if t.startswith("+")]
    down = [t[1:].upper() for t in tokens if t.startswith("-")]
    up = [g for g in up if g in gene_to_idx]
    down = [g for g in down if g in gene_to_idx]
    return up, down


def _reconstruct(text, genes, ctrl_expr, baseline, decoder):
    torch, np = RES["torch"], RES["np"]
    gene_to_idx = {g: i for i, g in enumerate(genes)}
    up, down = parse_genes(text, gene_to_idx)
    residual_vec = np.zeros_like(baseline)
    if up or down:
        task_oh = [0.0] * 7 + [1.0]
        feats, ctrl_vals, idxs = [], [], []
        for is_up, g_list in ((1.0, up), (0.0, down)):
            for rank, g in enumerate(g_list):
                idx = gene_to_idx[g]
                feats.append([is_up, float(rank), float(len(up)), float(len(down))] + task_oh)
                ctrl_vals.append(baseline[idx])
                idxs.append(idx)
        with torch.no_grad():
            deltas = decoder(torch.tensor(feats), torch.tensor(ctrl_vals))
        residual_vec[idxs] = deltas.cpu().numpy().flatten()
    predicted_expr = baseline + residual_vec
    return up, down, predicted_expr - ctrl_expr


def run_preset(preset_id: str, cell_idx: int, max_new_tokens: int) -> dict:
    preset = PRESETS[preset_id]
    dataset = preset["dataset"]
    if dataset not in RES["decoders"]:
        RES["decoders"][dataset] = RES["load_decoder"](dataset)
    decoder, mean_deltas = RES["decoders"][dataset]
    text = preset.get("text") or f"Gene knockdown: {RES['kg'][preset['kg_gene']].strip()}"
    genes, ctrl_expr, baseline = _load_control_cell(dataset, cell_idx, mean_deltas)
    prompt = _build_prompt(text, genes, ctrl_expr, baseline)
    t0 = time.time()
    raw = _generate(prompt, max_new_tokens)
    up, down, lfc = _reconstruct(raw, genes, ctrl_expr, baseline, decoder)
    np = RES["np"]
    order = np.argsort(np.abs(lfc))[::-1][:15]
    return {
        "preset": preset_id,
        "dataset": dataset,
        "cell_index": cell_idx,
        "max_new_tokens": max_new_tokens,
        "elapsed_seconds": round(time.time() - t0, 1),
        "up": up[:50],
        "down": down[:50],
        "n_up": len(up),
        "n_down": len(down),
        "top_lfc": [{"gene": genes[i], "lfc": round(float(lfc[i]), 4)} for i in order if abs(float(lfc[i])) > 0],
        "raw_output": raw[:20000],
    }


def presets_info() -> list:
    out = []
    for pid, p in PRESETS.items():
        ctrl = RES.get("controls", {}).get(p["dataset"]) if RES else None
        out.append({
            "id": pid,
            "label": p["label"],
            "dataset": p["dataset"],
            "available": bool(ctrl),
            "n_cells": len(ctrl["cells"]) if ctrl else 0,
        })
    return out


# ---------------------------------------------------------------------------
# HTTP
# ---------------------------------------------------------------------------
class Handler(BaseHTTPRequestHandler):
    server_version = f"CellGemmaBridge/{VERSION}"
    allowed_origins: tuple = ()
    port: int = 9380

    def log_message(self, fmt, *args):  # 요청 내용은 기록하지 않음
        pass

    def _host_ok(self) -> bool:
        host = (self.headers.get("Host") or "").lower()
        return host in {f"127.0.0.1:{self.port}", f"localhost:{self.port}"}

    def _origin(self):
        return self.headers.get("Origin")

    def _origin_ok(self) -> bool:
        o = self._origin()
        return o is None or o in self.allowed_origins

    def _cors(self):
        o = self._origin()
        if o and o in self.allowed_origins:
            self.send_header("Access-Control-Allow-Origin", o)
            self.send_header("Vary", "Origin")
            self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
            self.send_header("Access-Control-Allow-Headers", "Content-Type")
            if self.headers.get("Access-Control-Request-Private-Network") == "true":
                self.send_header("Access-Control-Allow-Private-Network", "true")

    def _json(self, code: int, body: dict):
        data = json.dumps(body, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self._cors()
        self.end_headers()
        self.wfile.write(data)

    def _guard(self) -> bool:
        if not self._host_ok():
            self._json(403, {"error": "허용되지 않은 Host 입니다."})
            return False
        if not self._origin_ok():
            self._json(403, {"error": "허용되지 않은 웹사이트(Origin)입니다. --allow-origin 값을 확인하세요."})
            return False
        return True

    def do_OPTIONS(self):  # noqa: N802
        if not self._guard():
            return
        self.send_response(204)
        self._cors()
        self.end_headers()

    def do_GET(self):  # noqa: N802
        if not self._guard():
            return
        if self.path.split("?")[0] != "/health":
            self._json(404, {"error": "Not Found"})
            return
        self._json(200, {
            "service": "cellgemma-bridge",
            "version": VERSION,
            "model": MODEL_ID,
            "status": STATE["status"],
            "message": STATE["message"],
            "device": STATE["device"],
            "busy": STATE["busy"],
            "presets": presets_info() if STATE["status"] == "ready" else [],
            "allowed_tokens": list(ALLOWED_TOKENS),
        })

    def do_POST(self):  # noqa: N802
        if not self._guard():
            return
        if self.path.split("?")[0] != "/predict":
            self._json(404, {"error": "Not Found"})
            return
        try:
            length = int(self.headers.get("Content-Length") or 0)
        except ValueError:
            length = -1
        if length <= 0 or length > MAX_BODY:
            self._json(400, {"error": "요청 크기가 올바르지 않습니다."})
            return
        try:
            body = json.loads(self.rfile.read(length).decode("utf-8"))
            preset_id = body["preset"]
            cell_idx = body.get("cell_index", 0)
            max_new_tokens = body.get("max_new_tokens", 8192)
        except (ValueError, KeyError, TypeError):
            self._json(400, {"error": "요청 형식이 올바르지 않습니다."})
            return
        if preset_id not in PRESETS:
            self._json(400, {"error": "공식 예제만 실행할 수 있습니다."})
            return
        if max_new_tokens not in ALLOWED_TOKENS:
            self._json(400, {"error": f"생성 길이는 {ALLOWED_TOKENS} 중 하나여야 합니다."})
            return
        if STATE["status"] != "ready":
            self._json(503, {"error": f"아직 준비되지 않았습니다: {STATE['message']}"})
            return
        info = {p["id"]: p for p in presets_info()}[preset_id]
        if not info["available"]:
            self._json(400, {"error": "공식 예제 데이터에서 이 데이터셋을 찾지 못했습니다."})
            return
        if not isinstance(cell_idx, int) or isinstance(cell_idx, bool) or not 0 <= cell_idx < info["n_cells"]:
            self._json(400, {"error": f"세포 번호는 0~{info['n_cells'] - 1} 사이여야 합니다."})
            return
        if not LOCK.acquire(blocking=False):
            self._json(409, {"error": "다른 예측이 실행 중입니다. 끝난 뒤 다시 시도하세요."})
            return
        STATE["busy"] = True
        try:
            log(f"예측 시작: {preset_id}, cell={cell_idx}, max_new_tokens={max_new_tokens}")
            result = run_preset(preset_id, cell_idx, max_new_tokens)
            log(f"예측 완료 ({result['elapsed_seconds']}초)")
            self._json(200, result)
        except Exception as e:  # noqa: BLE001
            self._json(500, {"error": f"예측 실패: {type(e).__name__}: {e}"})
        finally:
            STATE["busy"] = False
            LOCK.release()


def valid_origin(o: str) -> bool:
    import re

    return bool(re.fullmatch(r"https?://[A-Za-z0-9.-]+(:\d{1,5})?", o))


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description="CellGemma 로컬 브리지 (127.0.0.1 전용, 교육용)")
    ap.add_argument("--allow-origin", action="append", default=[], help="접근을 허용할 웹사이트 주소 (예: https://example.netlify.app). 여러 번 지정 가능")
    ap.add_argument("--port", type=int, default=9380)
    ap.add_argument("--load-in-4bit", action="store_true", help="4비트로 불러오기 (bitsandbytes 필요, 공식 문서: 정확도 미검증 데모용)")
    args = ap.parse_args(argv)

    bad = [o for o in args.allow_origin if not valid_origin(o)]
    if bad:
        print(f"잘못된 --allow-origin 값: {bad}", file=sys.stderr)
        return 2
    if not args.allow_origin:
        log("주의: --allow-origin 이 없어 웹사이트에서 접속할 수 없습니다(터미널 도구에서만 /health 확인 가능).")

    Handler.allowed_origins = tuple(args.allow_origin)
    Handler.port = args.port
    httpd = ThreadingHTTPServer((HOST, args.port), Handler)
    threading.Thread(target=load_everything, args=(args.load_in_4bit,), daemon=True).start()
    log(f"http://{HOST}:{args.port} 에서 대기 중 (허용 웹사이트: {', '.join(args.allow_origin) or '없음'})")
    log("끝내려면 Ctrl + C 를 누르세요.")
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        log("종료합니다.")
    finally:
        httpd.server_close()
    return 0


if __name__ == "__main__":
    sys.exit(main())
