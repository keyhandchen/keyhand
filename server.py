#!/usr/bin/env python3
"""
Berkshire Intelligence 本機伺服器 + 萬用文件繁體中文翻譯 API
- 提供靜態網頁服務（http://127.0.0.1:8791/）
- 提供 POST /api/translate-url  ：支援任何 PDF / HTML / DOCX / RTF / TXT 網址自動擷取並翻譯成繁體中文
- 提供 POST /api/translate-file ：支援本機拖曳上傳任何 PDF / HTML / DOCX / RTF / TXT 檔案翻譯成繁體中文
"""

import base64
import concurrent.futures
import html
import json
import os
import re
import subprocess
import tempfile
import time
import urllib.parse
import urllib.request
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
RAW_DIR = BASE_DIR / "raw"
SWIFT_PDF = RAW_DIR / "extract_pdf.swift"
HEADERS = {"User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36"}

SWIFT_CODE = r'''
import Foundation
import PDFKit
let args = CommandLine.arguments
if args.count < 2 { exit(1) }
guard let doc = PDFDocument(url: URL(fileURLWithPath: args[1])) else { exit(1) }
var out: [String] = []
for i in 0..<doc.pageCount {
    if let p = doc.page(at: i), let s = p.string { out.append(s) }
}
print(out.joined(separator: "\n\n"))
'''


def ensure_swift():
    RAW_DIR.mkdir(parents=True, exist_ok=True)
    if not SWIFT_PDF.exists():
        SWIFT_PDF.write_text(SWIFT_CODE, encoding="utf-8")


def clean_html_bytes(raw: bytes) -> str:
    text = raw.decode("utf-8", errors="replace")
    text = re.sub(r"(?is)<(script|style).*?>.*?</\1>", "", text)
    text = re.sub(r"(?i)<(br|p|div|tr|h[1-6]|li)[^>]*>", "\n", text)
    text = re.sub(r"<[^>]+>", "", text)
    text = html.unescape(text)
    lines = [ln.strip() for ln in text.splitlines()]
    return re.sub(r"\n{3,}", "\n\n", "\n".join(lines)).strip()


def extract_any_format(raw: bytes, filename: str = "", content_type: str = "") -> tuple[str, str]:
    """Extract plain text from PDF, HTML, DOCX/DOC/RTF, or TXT bytes."""
    lower_name = (filename or "").lower()
    lower_ct = (content_type or "").lower()

    # 1. PDF (magic bytes %PDF or extension/content-type)
    if raw[:4] == b"%PDF" or lower_name.endswith(".pdf") or "application/pdf" in lower_ct:
        ensure_swift()
        with tempfile.NamedTemporaryFile(suffix=".pdf", delete=False) as tmp:
            tmp.write(raw)
            tmp_path = tmp.name
        try:
            res = subprocess.run(["swift", str(SWIFT_PDF), tmp_path], capture_output=True, text=True, timeout=60)
            txt = re.sub(r"\n{3,}", "\n\n", res.stdout).strip()
            return ("PDF", txt)
        finally:
            try:
                os.unlink(tmp_path)
            except OSError:
                pass

    # 2. DOCX / DOC / RTF / ODT via macOS native textutil
    if any(lower_name.endswith(ext) for ext in (".docx", ".doc", ".rtf", ".odt", ".webarchive")):
        suffix = Path(lower_name).suffix
        with tempfile.NamedTemporaryFile(suffix=suffix, delete=False) as tmp:
            tmp.write(raw)
            tmp_path = tmp.name
        try:
            res = subprocess.run(["textutil", "-convert", "txt", "-stdout", tmp_path], capture_output=True, text=True, timeout=30)
            txt = re.sub(r"\n{3,}", "\n\n", res.stdout).strip()
            return (suffix.upper().lstrip("."), txt)
        finally:
            try:
                os.unlink(tmp_path)
            except OSError:
                pass

    # 3. HTML
    head_sample = raw[:1024].decode("utf-8", errors="ignore").lower()
    if lower_name.endswith((".html", ".htm")) or "text/html" in lower_ct or "<html" in head_sample or "<!doctype html" in head_sample:
        return ("HTML", clean_html_bytes(raw))

    # 4. Plain Text / Markdown / CSV
    txt = raw.decode("utf-8", errors="replace")
    txt = re.sub(r"\n{3,}", "\n\n", txt).strip()
    return ("TXT", txt)


def chunk_text(text: str, max_len: int = 2400):
    paras = [p.strip() for p in re.split(r"\n{2,}", text) if p.strip()]
    chunks, cur, cur_len = [], [], 0
    for p in paras:
        if len(p) > max_len:
            if cur:
                chunks.append("\n\n".join(cur))
                cur, cur_len = [], 0
            for i in range(0, len(p), max_len):
                chunks.append(p[i : i + max_len])
        elif cur_len + len(p) + 2 > max_len:
            chunks.append("\n\n".join(cur))
            cur, cur_len = [p], len(p)
        else:
            cur.append(p)
            cur_len += len(p) + 2
    if cur:
        chunks.append("\n\n".join(cur))
    return chunks


def is_cjk(text: str) -> bool:
    if not text:
        return False
    cjk = sum(1 for ch in text if "\u4e00" <= ch <= "\u9fff")
    return (cjk / max(1, len(text))) > 0.08


def translate_chunk(chunk: str) -> str:
    # Provider 1: translate.googleapis.com
    endpoints = [
        ("gtx", "https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=zh-TW&dt=t&q=" + urllib.parse.quote(chunk)),
        ("dict", "https://clients5.google.com/translate_a/t?client=dict-chrome-ex&sl=en&tl=zh-TW&q=" + urllib.parse.quote(chunk)),
    ]
    for kind, url in endpoints:
        try:
            req = urllib.request.Request(url, headers=HEADERS)
            with urllib.request.urlopen(req, timeout=18) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                if kind == "gtx":
                    out = "".join(seg[0] for seg in (data[0] or []) if seg and seg[0])
                else:
                    if isinstance(data, list) and data:
                        first = data[0]
                        out = first[0] if isinstance(first, list) else str(first)
                    else:
                        out = ""
                if is_cjk(out):
                    return out
        except Exception:
            pass

    # Provider 3: MyMemory fallback (handles chunks <= 500 chars)
    sub_parts = [chunk[i : i + 480] for i in range(0, len(chunk), 480)]
    translated_parts = []
    for sp in sub_parts:
        try:
            url = "https://api.mymemory.translated.net/get?langpair=en|zh-TW&q=" + urllib.parse.quote(sp)
            req = urllib.request.Request(url, headers=HEADERS)
            with urllib.request.urlopen(req, timeout=15) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                t = (data.get("responseData") or {}).get("translatedText") or sp
                translated_parts.append(t)
        except Exception:
            translated_parts.append(sp)
    return "".join(translated_parts)


def translate_full_text(text: str) -> str:
    chunks = chunk_text(text, max_len=2400)
    if not chunks:
        return ""
    out = [None] * len(chunks)
    with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
        futs = {pool.submit(translate_chunk, c): i for i, c in enumerate(chunks)}
        for fut in concurrent.futures.as_completed(futs):
            out[futs[fut]] = fut.result()
    return "\n\n".join(x or "" for x in out)


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(BASE_DIR), **kwargs)

    def send_json(self, code: int, obj: dict):
        data = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_POST(self):
        length = int(self.headers.get("Content-Length", "0"))
        body = self.rfile.read(length) if length > 0 else b"{}"
        try:
            payload = json.loads(body.decode("utf-8"))
        except Exception:
            return self.send_json(400, {"error": "Invalid JSON"})

        if self.path == "/api/translate-url":
            target_url = (payload.get("url") or "").strip()
            if not target_url.startswith(("http://", "https://")):
                return self.send_json(400, {"error": "請輸入有效的 http/https 網址"})
            try:
                req = urllib.request.Request(target_url, headers=HEADERS)
                with urllib.request.urlopen(req, timeout=30) as resp:
                    raw = resp.read()
                    ct = resp.headers.get("Content-Type", "")
                fmt, en_text = extract_any_format(raw, target_url, ct)
                if not en_text:
                    return self.send_json(422, {"error": f"無法從此 {fmt} 文件擷取文字內容"})
                zh_text = translate_full_text(en_text)
                return self.send_json(200, {"format": fmt, "source": target_url, "original": en_text, "translated": zh_text})
            except Exception as e:
                return self.send_json(500, {"error": f"擷取或翻譯失敗：{e}"})

        if self.path == "/api/translate-file":
            filename = payload.get("filename") or "document.txt"
            b64 = payload.get("contentBase64") or ""
            try:
                raw = base64.b64decode(b64)
                fmt, en_text = extract_any_format(raw, filename, "")
                if not en_text:
                    return self.send_json(422, {"error": f"無法從此 {fmt} 檔案擷取文字內容"})
                zh_text = translate_full_text(en_text)
                return self.send_json(200, {"format": fmt, "source": filename, "original": en_text, "translated": zh_text})
            except Exception as e:
                return self.send_json(500, {"error": f"檔案解析或翻譯失敗：{e}"})

        self.send_json(404, {"error": "Not found"})


if __name__ == "__main__":
    ensure_swift()
    port = int(os.environ.get("PORT", "8791"))
    srv = ThreadingHTTPServer(("127.0.0.1", port), Handler)
    print(f"Serving Berkshire Intelligence + Universal Translator on http://127.0.0.1:{port}/", flush=True)
    srv.serve_forever()
