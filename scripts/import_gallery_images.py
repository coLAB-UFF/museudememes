#!/usr/bin/env python3
"""Baixa as imagens do corpo (galeria) de posts do blog antigo.

As URLs de `galeria_imagens` (img-001, img-002…) já estão no front matter; este
script as preenche, na mesma ordem do scraper original: <img> do conteúdo no site
antigo, sem a featured image.

Uso:  python3 scripts/import_gallery_images.py SLUG_LOCAL [SLUG_LOCAL ...]
      python3 scripts/import_gallery_images.py --all
"""
import re, sys, time, html, unicodedata
from pathlib import Path
import requests

ROOT = Path(__file__).resolve().parent.parent
API = "https://museudememes.com.br/wp-json/wp/v2/posts"
H = {"User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/124 Safari/537.36"}
SKIP = ["logo", "logofinal", "colab-foo", "uff-foo", "inct-foo", "tag-", "avatar", "gravatar"]

def norm(s):
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", " ", s).strip()

def main(args):
    wp = {}
    for p in requests.get(API, params={"per_page": 100, "_embed": "wp:featuredmedia"}, headers=H, timeout=60).json():
        wp[norm(html.unescape(re.sub("<[^>]+>", "", p["title"]["rendered"])))] = p
    posts = sorted((ROOT / "_posts").glob("*.md"))
    for f in posts:
        slug = f.stem[11:]
        if "--all" not in args and slug not in args:
            continue
        txt = f.read_text()
        title = re.search(r'^title:\s*"?(.*?)"?\s*$', txt, re.M).group(1).replace('\\"', '"')
        targets = re.findall(r"^\s*- url: (/assets/img/blog/%s/img-\d+\.\w+)" % re.escape(slug), txt, re.M)
        p = wp.get(norm(title))
        if not p or not targets:
            print(f"{slug}: sem correspondência ou sem galeria"); continue
        media = (p.get("_embedded", {}).get("wp:featuredmedia") or [{}])[0]
        feat = media.get("source_url", "")
        feat_base = re.sub(r"-\d+x\d+(\.\w+)$", r"\1", feat)
        srcs = []
        for src in re.findall(r'<img[^>]+src="([^"]+)"', p["content"]["rendered"]):
            if any(w in src.lower() for w in SKIP): continue
            if "museudememes" not in src and "wp-content" not in src: continue
            if src == feat or (feat_base and feat_base in src): continue
            srcs.append(src)
        if len(srcs) != len(targets):
            print(f"{slug}: ATENÇÃO {len(srcs)} imagens no site antigo x {len(targets)} no front matter — pulado"); continue
        ok = 0
        for src, t in zip(srcs, targets):
            dest = ROOT / t.lstrip("/")
            if dest.exists(): ok += 1; continue
            try:
                r = requests.get(src, headers=H, timeout=30)
            except requests.RequestException as e:
                print(f"  erro de rede {src}: {type(e).__name__}", flush=True); continue
            if r.status_code == 200 and r.content:
                dest.parent.mkdir(parents=True, exist_ok=True); dest.write_bytes(r.content); ok += 1; time.sleep(0.4)
            else:
                print(f"  falha {r.status_code} {src}")
        print(f"{slug}: {ok}/{len(targets)}", flush=True)

main(sys.argv[1:])
