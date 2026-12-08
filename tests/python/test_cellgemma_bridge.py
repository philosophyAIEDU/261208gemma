"""cellgemma_bridge.py 의 HTTP 보안·입력 검증 테스트.

실제 모델 대신 run_preset 을 테스트용 함수로 바꿔 끼웁니다(모델 출력이 아님을 응답에 표시).
실행: python3 -m unittest discover -s tests/python
"""
import http.client
import importlib.util
import json
import pathlib
import threading
import unittest
from http.server import ThreadingHTTPServer

ROOT = pathlib.Path(__file__).resolve().parents[2]
import sys
sys.dont_write_bytecode = True
spec = importlib.util.spec_from_file_location("bridge", ROOT / "public/tools/cellgemma_bridge.py")
bridge = importlib.util.module_from_spec(spec)
spec.loader.exec_module(bridge)

ORIGIN = "https://site.example"


class BridgeTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        bridge.Handler.allowed_origins = (ORIGIN,)
        cls.httpd = ThreadingHTTPServer(("127.0.0.1", 0), bridge.Handler)
        cls.port = cls.httpd.server_address[1]
        bridge.Handler.port = cls.port
        threading.Thread(target=cls.httpd.serve_forever, daemon=True).start()

    @classmethod
    def tearDownClass(cls):
        cls.httpd.shutdown()
        cls.httpd.server_close()

    def setUp(self):
        bridge.STATE.update(status="ready", message="준비 완료", device="cuda:0", busy=False)
        bridge.RES.clear()
        bridge.RES.update(controls={"tahoe": {"cells": [{}, {}, {}]}, "k562": {"cells": [{}]}})
        bridge.run_preset = lambda p, c, t: {"preset": p, "cell_index": c, "max_new_tokens": t, "elapsed_seconds": 0.0, "TEST_STUB": True}

    def req(self, method, path, body=None, origin=ORIGIN, host=None):
        conn = http.client.HTTPConnection("127.0.0.1", self.port, timeout=5)
        headers = {"Host": host or f"127.0.0.1:{self.port}"}
        if origin:
            headers["Origin"] = origin
        data = None
        if body is not None:
            data = json.dumps(body).encode()
            headers["Content-Type"] = "application/json"
        conn.request(method, path, body=data, headers=headers)
        r = conn.getresponse()
        raw = r.read()
        hdrs = dict(r.getheaders())
        conn.close()
        return r.status, (json.loads(raw) if raw else None), hdrs

    def test_health_with_allowed_origin_has_cors(self):
        s, b, h = self.req("GET", "/health")
        self.assertEqual(s, 200)
        self.assertEqual(b["service"], "cellgemma-bridge")
        self.assertEqual(b["model"], "google/cellgemma-e4b")
        self.assertEqual(h.get("Access-Control-Allow-Origin"), ORIGIN)
        self.assertEqual({p["id"] for p in b["presets"]}, {"tahoe-panobinostat", "k562-myc-knockdown"})

    def test_other_origin_rejected(self):
        s, b, h = self.req("GET", "/health", origin="https://evil.example")
        self.assertEqual(s, 403)
        self.assertNotIn("Access-Control-Allow-Origin", h)

    def test_dns_rebinding_host_rejected(self):
        s, _, _ = self.req("GET", "/health", host="attacker.example")
        self.assertEqual(s, 403)

    def test_preflight_private_network(self):
        conn = http.client.HTTPConnection("127.0.0.1", self.port, timeout=5)
        conn.request("OPTIONS", "/predict", headers={"Host": f"127.0.0.1:{self.port}", "Origin": ORIGIN, "Access-Control-Request-Private-Network": "true"})
        r = conn.getresponse(); r.read()
        self.assertEqual(r.status, 204)
        self.assertEqual(r.getheader("Access-Control-Allow-Private-Network"), "true")
        conn.close()

    def test_predict_only_official_presets(self):
        s, b, _ = self.req("POST", "/predict", {"preset": "write any prompt", "cell_index": 0, "max_new_tokens": 512})
        self.assertEqual(s, 400)

    def test_predict_validates_cell_and_tokens(self):
        self.assertEqual(self.req("POST", "/predict", {"preset": "k562-myc-knockdown", "cell_index": 5, "max_new_tokens": 512})[0], 400)
        self.assertEqual(self.req("POST", "/predict", {"preset": "tahoe-panobinostat", "cell_index": 0, "max_new_tokens": 99999})[0], 400)
        self.assertEqual(self.req("POST", "/predict", {"preset": "tahoe-panobinostat", "cell_index": True, "max_new_tokens": 512})[0], 400)

    def test_predict_ok(self):
        s, b, _ = self.req("POST", "/predict", {"preset": "tahoe-panobinostat", "cell_index": 2, "max_new_tokens": 1024})
        self.assertEqual(s, 200)
        self.assertEqual(b["cell_index"], 2)

    def test_not_ready(self):
        bridge.STATE.update(status="loading", message="불러오는 중")
        s, b, _ = self.req("POST", "/predict", {"preset": "tahoe-panobinostat", "cell_index": 0, "max_new_tokens": 512})
        self.assertEqual(s, 503)

    def test_parse_genes_matches_official_rule(self):
        up, down = bridge.parse_genes("+MYC -tp53 +NOTAGENE foo -GAPDH", {"MYC": 0, "TP53": 1, "GAPDH": 2})
        self.assertEqual(up, ["MYC"])
        self.assertEqual(down, ["TP53", "GAPDH"])

    def test_bind_host_is_loopback(self):
        self.assertEqual(bridge.HOST, "127.0.0.1")
        self.assertTrue(bridge.valid_origin("https://a.netlify.app"))
        self.assertFalse(bridge.valid_origin("https://a.app; rm -rf ~"))


if __name__ == "__main__":
    unittest.main()
