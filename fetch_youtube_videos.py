#!/usr/bin/env python3
"""
為 1977–2026 每一年搜尋對應的 YouTube 波克夏股東會影片（1994–2026 官方/完整股東會錄影；
1977–1993 歷史專訪與紀實影片），並寫入 data/videos.js 供網頁內嵌播放！
"""

import concurrent.futures
import json
import re
import urllib.parse
import urllib.request
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
OUT_FILE = BASE_DIR / "data" / "videos.js"
HEADERS = {
    "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
    "Accept-Language": "en-US,en;q=0.9",
}


def walk_videos(obj, out):
    if isinstance(obj, dict):
        if "videoRenderer" in obj and isinstance(obj["videoRenderer"], dict):
            vr = obj["videoRenderer"]
            vid = vr.get("videoId", "")
            runs = (vr.get("title") or {}).get("runs") or []
            title = "".join(r.get("text", "") for r in runs)
            dur = (vr.get("lengthText") or {}).get("simpleText", "")
            if vid and title:
                out.append((vid, title, dur))
        for v in obj.values():
            walk_videos(v, out)
    elif isinstance(obj, list):
        for item in obj:
            walk_videos(item, out)


def find_youtube_video(year: int) -> dict:
    if year >= 1994:
        query = f"Berkshire Hathaway Annual Shareholders Meeting {year} full"
        label = f"{year} 年波克夏股東會完整錄影／重點"
    else:
        query = f"Warren Buffett {year} interview Berkshire Hathaway"
        label = f"{year} 年巴菲特歷史訪談與時代紀實（1994 年前尚未有官方股東會完整錄影）"

    search_url = "https://www.youtube.com/results?search_query=" + urllib.parse.quote(query)
    cnbc_url = f"https://buffett.cnbc.com/{year}-berkshire-hathaway-annual-meeting/" if year >= 1994 else "https://buffett.cnbc.com/annual-meetings/"

    try:
        req = urllib.request.Request(search_url, headers=HEADERS)
        with urllib.request.urlopen(req, timeout=15) as resp:
            html_str = resp.read().decode("utf-8", errors="ignore")

        m = re.search(r"var ytInitialData\s*=\s*(\{.+?\});\s*</script>", html_str)
        if not m:
            m = re.search(r"ytInitialData\"\s*\]\s*=\s*(\{.+?\});", html_str)
        if m:
            data = json.loads(m.group(1))
            vids = []
            walk_videos(data, vids)
            chosen = None
            for vid, title, dur in vids[:12]:
                if str(year) in title:
                    chosen = (vid, title, dur)
                    break
            if not chosen and vids:
                chosen = vids[0]

            if chosen:
                vid, title, dur = chosen
                return {
                    "year": year,
                    "videoId": vid,
                    "title": title,
                    "duration": dur,
                    "label": label,
                    "searchUrl": search_url,
                    "cnbcUrl": cnbc_url,
                    "hasMeetingArchive": year >= 1994,
                }
    except Exception:
        pass

    return {
        "year": year,
        "videoId": "",
        "title": label,
        "duration": "",
        "label": label,
        "searchUrl": search_url,
        "cnbcUrl": cnbc_url,
        "hasMeetingArchive": year >= 1994,
    }


def main():
    years = list(range(1977, 2027))
    videos = {}
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
        futs = {pool.submit(find_youtube_video, y): y for y in years}
        for fut in concurrent.futures.as_completed(futs):
            res = fut.result()
            videos[str(res["year"])] = res

    found = sum(1 for v in videos.values() if v.get("videoId"))
    ordered = {str(y): videos[str(y)] for y in years}
    OUT_FILE.write_text(
        "// Auto-generated YouTube Annual Meeting videos (1977–2026)\n"
        "window.BUFFETT_VIDEOS = "
        + json.dumps(ordered, ensure_ascii=False, indent=2)
        + ";\n",
        encoding="utf-8",
    )
    print(f"YouTube videos saved: {found}/{len(years)} years with direct embedded videoId.")
    for y in [1994, 2000, 2008, 2020, 2024, 2025, 2026]:
        v = ordered[str(y)]
        print(f"  {y}: {v['videoId']} | {v['duration']} | {v['title'][:65]}")


if __name__ == "__main__":
    main()
