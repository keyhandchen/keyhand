#!/usr/bin/env python3
"""
下載波克夏（Berkshire Hathaway）1977–2026 官方致股東信全文，並自動翻譯成繁體中文（zh-TW）！
- 零第三方套件依賴（僅使用 Python 標準庫 urllib + macOS 內建 Swift PDFKit）
- 支援斷點續傳快取（raw/ 與 raw/zh_cache/），可隨時中斷重跑
- 輸出：
    data/fulltext.js     -> window.BUFFETT_FULLTEXT     (英文全文)
    data/fulltext_zh.js  -> window.BUFFETT_FULLTEXT_ZH  (繁體中文全文)

使用方式：
    python3 download_fulltext.py                # 下載並翻譯全部 1977–2026
    python3 download_fulltext.py --no-translate # 僅下載英文全文
    python3 download_fulltext.py --years 2025,2024,1977
"""

import argparse
import concurrent.futures
import html
import json
import re
import subprocess
import time
import urllib.parse
import urllib.request
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
RAW_DIR = BASE_DIR / "raw"
ZH_CACHE_DIR = RAW_DIR / "zh_cache"
OUT_EN = BASE_DIR / "data" / "fulltext.js"
OUT_ZH = BASE_DIR / "data" / "fulltext_zh.js"

HEADERS = {"User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36"}

SWIFT_PDF_EXTRACTOR = r'''
import Foundation
import PDFKit

let args = CommandLine.arguments
if args.count < 2 { exit(1) }
let url = URL(fileURLWithPath: args[1])
guard let doc = PDFDocument(url: url) else {
    fputs("Failed to open PDF\n", stderr)
    exit(1)
}
var parts: [String] = []
for i in 0..<doc.pageCount {
    if let page = doc.page(at: i), let text = page.string {
        parts.append(text)
    }
}
print(parts.joined(separator: "\n\n"))
'''


def build_urls():
    urls = {}
    for y in range(1977, 1998):
        urls[y] = f"https://www.berkshirehathaway.com/letters/{y}.html"
    urls[1998] = "https://www.berkshirehathaway.com/letters/1998htm.html"
    urls[1999] = "https://www.berkshirehathaway.com/letters/1999htm.html"
    for y in range(2000, 2003):
        urls[y] = f"https://www.berkshirehathaway.com/letters/{y}pdf.pdf"
    for y in range(2003, 2026):
        urls[y] = f"https://www.berkshirehathaway.com/letters/{y}ltr.pdf"
    urls[2026] = "https://www.berkshirehathaway.com/news/nov1626.pdf"
    return urls


def clean_html(raw_bytes: bytes) -> str:
    text = raw_bytes.decode("utf-8", errors="replace")
    text = re.sub(r"(?is)<(script|style).*?>.*?</\1>", "", text)
    text = re.sub(r"(?i)<(br|p|div|tr|h[1-6]|li)[^>]*>", "\n", text)
    text = re.sub(r"<[^>]+>", "", text)
    text = html.unescape(text)
    lines = [line.strip() for line in text.splitlines()]
    cleaned = "\n".join(lines)
    cleaned = re.sub(r"\n{3,}", "\n\n", cleaned)
    return cleaned.strip()


def extract_pdf(pdf_path: Path, swift_script: Path) -> str:
    res = subprocess.run(
        ["swift", str(swift_script), str(pdf_path)],
        capture_output=True,
        text=True,
        check=False,
    )
    if res.returncode != 0:
        return ""
    text = re.sub(r"\n{3,}", "\n\n", res.stdout)
    return text.strip()


def chunk_text(text: str, max_len: int = 1600):
    """Split text into paragraph-preserving chunks under max_len characters."""
    paras = [p.strip() for p in re.split(r"\n{2,}", text) if p.strip()]
    chunks = []
    cur = []
    cur_len = 0
    for p in paras:
        if len(p) > max_len:
            if cur:
                chunks.append("\n\n".join(cur))
                cur, cur_len = [], 0
            # Split overly long paragraph by sentences
            for i in range(0, len(p), max_len):
                chunks.append(p[i : i + max_len])
        elif cur_len + len(p) + 2 > max_len:
            chunks.append("\n\n".join(cur))
            cur = [p]
            cur_len = len(p)
        else:
            cur.append(p)
            cur_len += len(p) + 2
    if cur:
        chunks.append("\n\n".join(cur))
    return chunks


def translate_chunk(chunk: str) -> str:
    # Provider 1 & 2: Google Translate endpoints
    endpoints = [
        ("gtx", "https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=zh-TW&dt=t&q=" + urllib.parse.quote(chunk)),
        ("dict", "https://clients5.google.com/translate_a/t?client=dict-chrome-ex&sl=en&tl=zh-TW&q=" + urllib.parse.quote(chunk)),
    ]
    for kind, url in endpoints:
        for attempt in range(2):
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
                    if is_chinese_translated(out):
                        return out
            except Exception:
                time.sleep(0.4 * (attempt + 1))

    # Provider 3: MyMemory fallback (<= 480 chars per request)
    sub_parts = [chunk[i : i + 480] for i in range(0, len(chunk), 480)]
    translated = []
    for sp in sub_parts:
        try:
            url = "https://api.mymemory.translated.net/get?langpair=en|zh-TW&q=" + urllib.parse.quote(sp)
            req = urllib.request.Request(url, headers=HEADERS)
            with urllib.request.urlopen(req, timeout=15) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                t = (data.get("responseData") or {}).get("translatedText") or sp
                translated.append(t)
        except Exception:
            translated.append(sp)
    return "".join(translated)


def is_chinese_translated(text: str) -> bool:
    if not text or len(text) < 100:
        return False
    cjk = sum(1 for ch in text if "\u4e00" <= ch <= "\u9fff")
    return (cjk / max(1, len(text))) > 0.12


def translate_letter(year: int, en_text: str) -> str:
    cache_file = ZH_CACHE_DIR / f"{year}.txt"
    if cache_file.exists():
        cached = cache_file.read_text(encoding="utf-8")
        if is_chinese_translated(cached):
            return cached

    chunks = chunk_text(en_text, max_len=2800)
    if not chunks:
        return ""

    # Polite concurrency to avoid rate limits
    results = [None] * len(chunks)
    with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
        futs = {pool.submit(translate_chunk, c): idx for idx, c in enumerate(chunks)}
        for fut in concurrent.futures.as_completed(futs):
            idx = futs[fut]
            results[idx] = fut.result()

    zh_text = "\n\n".join(r or "" for r in results)
    if is_chinese_translated(zh_text):
        cache_file.write_text(zh_text, encoding="utf-8")
    return zh_text


def write_outputs(fulltext_en: dict, fulltext_zh: dict):
    OUT_EN.write_text(
        "// Auto-generated by download_fulltext.py from berkshirehathaway.com\n"
        "window.BUFFETT_FULLTEXT = "
        + json.dumps(fulltext_en, ensure_ascii=False)
        + ";\n",
        encoding="utf-8",
    )
    OUT_ZH.write_text(
        "// Auto-generated Traditional Chinese translations by download_fulltext.py\n"
        "window.BUFFETT_FULLTEXT_ZH = "
        + json.dumps(fulltext_zh, ensure_ascii=False)
        + ";\n",
        encoding="utf-8",
    )


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--no-translate", action="store_true", help="僅下載英文全文，不翻譯")
    parser.add_argument("--years", type=str, default="", help="僅處理指定年份，逗號分隔（如 2025,2024,1977）")
    args = parser.parse_args()

    RAW_DIR.mkdir(parents=True, exist_ok=True)
    ZH_CACHE_DIR.mkdir(parents=True, exist_ok=True)
    swift_script = RAW_DIR / "extract_pdf.swift"
    swift_script.write_text(SWIFT_PDF_EXTRACTOR, encoding="utf-8")

    urls = build_urls()
    target_years = sorted(urls.keys(), reverse=True)  # Start from newest (2026, 2025...) first!
    if args.years.strip():
        wanted = {int(y.strip()) for y in args.years.split(",") if y.strip().isdigit()}
        target_years = [y for y in target_years if y in wanted]

    # Load any existing cached texts so partial runs preserve prior years
    fulltext_en = {}
    fulltext_zh = {}
    for y in sorted(urls.keys()):
        en_cache = RAW_DIR / f"{y}.txt"
        zh_cache = ZH_CACHE_DIR / f"{y}.txt"
        if en_cache.exists():
            fulltext_en[str(y)] = en_cache.read_text(encoding="utf-8")
        if zh_cache.exists():
            fulltext_zh[str(y)] = zh_cache.read_text(encoding="utf-8")

    for i, year in enumerate(target_years, 1):
        url = urls[year]
        ext = ".pdf" if url.endswith(".pdf") else ".html"
        local_path = RAW_DIR / f"{year}{ext}"
        en_txt_path = RAW_DIR / f"{year}.txt"

        print(f"[{i}/{len(target_years)}] {year} 年：", end=" ", flush=True)
        try:
            if not local_path.exists():
                req = urllib.request.Request(url, headers=HEADERS)
                with urllib.request.urlopen(req, timeout=25) as resp:
                    local_path.write_bytes(resp.read())

            if en_txt_path.exists() and en_txt_path.stat().st_size > 100:
                en_text = en_txt_path.read_text(encoding="utf-8")
            else:
                en_text = clean_html(local_path.read_bytes()) if ext == ".html" else extract_pdf(local_path, swift_script)
                if en_text:
                    en_txt_path.write_text(en_text, encoding="utf-8")

            if not en_text:
                print("內容空白略過")
                continue

            fulltext_en[str(year)] = en_text
            print(f"英文 {len(en_text):,} 字元", end="", flush=True)

            if not args.no_translate:
                zh_text = translate_letter(year, en_text)
                fulltext_zh[str(year)] = zh_text
                print(f" -> 繁中 {len(zh_text):,} 字元 ✓", flush=True)
            else:
                print(" ✓", flush=True)

            # Periodically flush JS outputs every 5 years so browser sees progress immediately
            if i % 5 == 0 or i == len(target_years):
                write_outputs(fulltext_en, fulltext_zh)
        except Exception as e:
            print(f"略過 ({e})", flush=True)

    write_outputs(fulltext_en, fulltext_zh)
    print(f"\n完成！英文全文 {len(fulltext_en)} 份，繁體中文全文 {len(fulltext_zh)} 份已寫入 data/。")


if __name__ == "__main__":
    main()
