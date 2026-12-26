#!/usr/bin/env python3
"""Baixa as featured images do blog antigo (WordPress) para assets/img/blog/<slug>/.

Casa cada post local (_posts/*.md) com o post antigo pelo campo `title`
(o slug local pode diferir do WP) e grava `featured_image` no front matter
com o caminho do arquivo baixado.

Uso:  python3 scripts/import_featured_images.py [--dry-run]
"""
import re, sys, json, time, unicodedata, mimetypes
from pathlib import Path
from urllib.parse import urlparse
import requests

ROOT = Path(__file__).resolve().parent.parent
POSTS = ROOT / "_posts"
OUT = ROOT / "assets" / "img" / "blog"
API = "https://museudememes.com.br/wp-json/wp/v2/posts"
H = {"User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/124 Safari/537.36"}
DRY = "--dry-run" in sys.argv

def norm(s):
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", " ", s).strip()

def wp_posts():
    r = requests.get(API, params={"per_page": 100, "_embed": "wp:featuredmedia"}, headers=H, timeout=60)
    r.raise_for_status()
    return r.json()

def main():
    wp = {}
    for p in wp_posts():
        wp[norm(re.sub("<[^>]+>", "", p["title"]["rendered"]).replace("&#8211;", "-"))] = p
    import html
    wp = {}
    for p in wp_posts():
        t = html.unescape(re.sub("<[^>]+>", "", p["title"]["rendered"]))
        wp[norm(t)] = p
    report = []
    for f in sorted(POSTS.glob("*.md")):
        txt = f.read_text()
        m = re.match(r"---\n(.*?)\n---\n", txt, re.S)
        fm = m.group(1)
        tm = re.search(r'^title:\s*"?(.*?)"?\s*$', fm, re.M)
        title = tm.group(1).replace('\\"', '"')
        slug = f.stem[11:]
        p = wp.get(norm(title))
        if not p:
            report.append((f.name, "SEM CORRESPONDENTE NO SITE ANTIGO", "")); continue
        media = (p.get("_embedded", {}).get("wp:featuredmedia") or [None])[0]
        if not media or not media.get("source_url"):
            report.append((f.name, "POST ANTIGO SEM FEATURED IMAGE", p["link"])); continue
        url = media["source_url"]
        ext = Path(urlparse(url).path).suffix.lower() or ".jpg"
        rel = f"/assets/img/blog/{slug}/featured{ext}"
        dest = ROOT / rel.lstrip("/")
        if not DRY:
            if not dest.exists():
                r = requests.get(url, headers=H, timeout=60)
                if r.status_code != 200 or not r.content:
                    report.append((f.name, f"FALHA DOWNLOAD {r.status_code}", url)); continue
                dest.parent.mkdir(parents=True, exist_ok=True)
                dest.write_bytes(r.content); time.sleep(0.5)
            fm2 = re.sub(r"^featured_image:.*$", f"featured_image: {rel}", fm, flags=re.M) \
                if re.search(r"^featured_image:", fm, re.M) else fm + f"\nfeatured_image: {rel}"
            f.write_text(txt.replace(fm, fm2, 1))
        report.append((f.name, "OK", url))
    for r in report: print(" | ".join(r))
    print(f"\n{sum(1 for r in report if r[1]=='OK')}/{len(report)} OK")

main()
