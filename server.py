#!/usr/bin/env python3
"""
Apex TradeLab — Local Server + Azure OpenAI Mentor Proxy
- Serves static files with no-cache headers (prevents stale JS/CSS issues).
- Proxies POST /api/ai/chat to Azure OpenAI using credentials from .env.local
  so API keys are NEVER hardcoded into browser JavaScript and CORS never blocks requests.
"""
import json
import os
import urllib.error
import urllib.request
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent


def load_env_file(path: Path):
    if not path.exists():
        return
    for raw in path.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, val = line.split("=", 1)
        os.environ.setdefault(key.strip(), val.strip().strip('"').strip("'"))


load_env_file(BASE_DIR / ".env.local")
load_env_file(BASE_DIR / ".env")

AZURE_ENDPOINT = os.environ.get("AZURE_OPENAI_ENDPOINT", "").strip()
AZURE_API_KEY = os.environ.get("AZURE_OPENAI_API_KEY", "").strip()
AZURE_DEPLOYMENT = os.environ.get("AZURE_OPENAI_DEPLOYMENT", "gpt-5-chat-himanshuL").strip()
SUPABASE_URL = os.environ.get("SUPABASE_URL", "").strip().rstrip("/")
SUPABASE_PUBLISHABLE_KEY = os.environ.get("SUPABASE_PUBLISHABLE_KEY", "").strip()
PORT = int(os.environ.get("PORT", "8091"))
HOST = os.environ.get("HOST", "0.0.0.0")


class TradeLabHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(BASE_DIR), **kwargs)

    def end_headers(self):
        # Always serve fresh assets during learning/development
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
        self.send_header("Pragma", "no-cache")
        self.send_header("Expires", "0")
        super().end_headers()

    def _send_json(self, status: int, payload: dict):
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        clean_path = self.path.split("?")[0]
        if clean_path == "/api/config":
            self._send_json(200, {
                "supabaseUrl": SUPABASE_URL,
                "supabasePublishableKey": SUPABASE_PUBLISHABLE_KEY,
                "supabaseConfigured": bool(SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY),
                "aiConfigured": bool(AZURE_ENDPOINT and AZURE_API_KEY),
            })
            return
        if clean_path == "/api/ai/status":
            self._send_json(200, {
                "configured": bool(AZURE_ENDPOINT and AZURE_API_KEY),
                "deployment": AZURE_DEPLOYMENT,
                "provider": "Azure OpenAI"
            })
            return
        # Block dotfiles (.env*, .git*), backend source, and deploy config from static serving
        parts = [p for p in clean_path.split("/") if p]
        if any(p.startswith(".") for p in parts) or clean_path in ("/server.py", "/render.yaml", "/requirements.txt"):
            self._send_json(403, {"error": "Forbidden"})
            return
        super().do_GET()

    def do_POST(self):
        if self.path.split("?")[0] != "/api/ai/chat":
            self._send_json(404, {"error": "Not found"})
            return

        if not (AZURE_ENDPOINT and AZURE_API_KEY):
            self._send_json(503, {"error": "AI Mentor is not configured. Add AZURE_OPENAI_ENDPOINT and AZURE_OPENAI_API_KEY to .env.local and restart server.py."})
            return

        try:
            length = int(self.headers.get("Content-Length", "0"))
            raw = self.rfile.read(length) if length > 0 else b"{}"
            req_data = json.loads(raw.decode("utf-8"))
        except Exception as exc:
            self._send_json(400, {"error": f"Invalid JSON body: {exc}"})
            return

        messages = req_data.get("messages")
        if not isinstance(messages, list) or not messages:
            self._send_json(400, {"error": "messages must be a non-empty list"})
            return

        max_tokens = int(req_data.get("max_completion_tokens", 2800))
        max_tokens = max(2500, min(max_tokens, 8000))

        azure_payload = json.dumps({
            "messages": messages[-20:],  # bound context window cleanly
            "max_completion_tokens": max_tokens
        }).encode("utf-8")

        upstream = urllib.request.Request(
            AZURE_ENDPOINT,
            data=azure_payload,
            method="POST",
            headers={
                "Content-Type": "application/json",
                "api-key": AZURE_API_KEY
            }
        )

        try:
            with urllib.request.urlopen(upstream, timeout=60) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                choice = (data.get("choices") or [{}])[0]
                reply = ((choice.get("message") or {}).get("content") or "").strip()
                self._send_json(200, {
                    "reply": reply,
                    "model": data.get("model") or AZURE_DEPLOYMENT,
                    "usage": data.get("usage")
                })
        except urllib.error.HTTPError as err:
            err_body = err.read().decode("utf-8", errors="ignore")
            self._send_json(err.code, {"error": f"Azure OpenAI HTTP {err.code}: {err_body[:400]}"})
        except Exception as exc:
            self._send_json(502, {"error": f"Upstream AI request failed: {exc}"})


if __name__ == "__main__":
    server = ThreadingHTTPServer((HOST, PORT), TradeLabHandler)
    print(f"Apex TradeLab running at http://{HOST}:{PORT}/ (AI configured: {bool(AZURE_ENDPOINT and AZURE_API_KEY)}, Supabase configured: {bool(SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY)})", flush=True)
    server.serve_forever()
