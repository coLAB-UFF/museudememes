#!/usr/bin/env python3
"""Importa featured image e galeria ("Exemplos Notáveis") dos verbetes do site antigo.

Para cada URL do sitemap de coleções do museudememes.com.br casa o arquivo local
_memes/*-<slug>.md, baixa as imagens para assets/img/colecoes/<slug>/ e grava
`featured_image` e `gallery` no front matter.

Uso:
  python3 scripts/import_verbete_images.py --fetch     # baixa HTML (cache em CACHE)
  python3 scripts/import_verbete_images.py --dry-run   # só relata o que seria baixado
  python3 scripts/import_verbete_images.py --apply     # baixa imagens e atualiza .md
Opcional: --only SLUG para um verbete.
"""
import re, sys, time, json, hashlib
from pathlib import Path
from urllib.parse import urlparse
import requests
from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parent.parent
MEMES = ROOT / "_memes"
CACHE = Path("/tmp/museu-verbetes-html")
SITEMAP = "https://museudememes.com.br/wp-sitemap-posts-bunch_collection-1.xml"
H = {"User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/124 Safari/537.36",
     "Accept-Language": "pt-BR,pt;q=0.9"}
ASSETS = "/assets/img/colecoes"
SKIP = ["logo", "colab-foo", "uff-foo", "inct-foo", "avatar", "gravatar", "upme", "fancybox"]
args = sys.argv[1:]
only = args[args.index("--only") + 1] if "--only" in args else None

def sitemap_urls():
    r = requests.get(SITEMAP, headers=H, timeout=30); r.raise_for_status()
    return re.findall(r"<loc>([^<]+)</loc>", r.text)

def page(url):
    CACHE.mkdir(exist_ok=True)
    f = CACHE / (url.rstrip("/").rsplit("/", 1)[-1] + ".html")
    if f.exists() and f.stat().st_size > 5000:
        return f.read_text()
    for _ in range(3):
        try:
            r = requests.get(url, headers=H, timeout=40)
            if r.status_code == 200 and len(r.text) > 5000:
                f.write_text(r.text); time.sleep(1.0); return r.text
        except requests.RequestException:
            pass
        time.sleep(3)
    return None

def full(u):  # remove sufixo de redimensionamento -400x200xc
    return re.sub(r"-\d+x\d+(?:xc)?(\.\w+)$", r"\1", u)

def extract(html):
    s = BeautifulSoup(html, "lxml")
    feat = None
    single = s.select_one(".kc_single_image img, .ficha-sidebar img")
    if single and single.get("src") and not any(w in single["src"].lower() for w in SKIP):
        feat = single["src"]
    if not feat:
        og = s.find("meta", property="og:image")
        feat = og["content"] if og else None
    gal = []
    for a in s.select(".kc-image-gallery a.kc-image-link"):
        href = a.get("href")
        if href and not any(w in href.lower() for w in SKIP) and href not in gal:
            gal.append(href)
    return feat, gal

def local_file(slug):
    m = sorted(MEMES.glob(f"*-{slug}.md"))
    return m[0] if m else None

def ext_of(u):
    e = Path(urlparse(u).path).suffix.lower()
    return e if e else ".jpg"

MAX_W = 1600  # reduz o peso do repositório: imagens maiores são redimensionadas

def optimize(dest):
    try:
        from PIL import Image
        if dest.suffix.lower() not in (".jpg", ".jpeg", ".png"): return
        im = Image.open(dest)
        if im.width > MAX_W:
            im = im.resize((MAX_W, round(im.height * MAX_W / im.width)), Image.LANCZOS)
        if dest.suffix.lower() == ".png":
            im.save(dest, optimize=True)
        else:
            im.convert("RGB").save(dest, quality=85, optimize=True, progressive=True)
    except Exception as e:
        print("  (sem otimização)", dest.name, type(e).__name__)

def download(u, dest):
    if dest.exists() and dest.stat().st_size > 0: return True
    for _ in range(3):
        try:
            r = requests.get(u, headers=H, timeout=40)
            if r.status_code == 200 and r.content:
                dest.parent.mkdir(parents=True, exist_ok=True); dest.write_bytes(r.content); optimize(dest); time.sleep(0.3); return True
            if r.status_code == 404:
                u2 = full(u)
                if u2 != u: u = u2; continue
                return False
        except requests.RequestException:
            time.sleep(2)
    return False

def main():
    urls = sitemap_urls()
    unmatched, nofeat, stats = [], [], {"verbetes": 0, "imgs": 0, "fail": 0}
    for url in urls:
        slug = url.rstrip("/").rsplit("/", 1)[-1]
        if only and slug != only: continue
        f = local_file(slug)
        if not f:
            unmatched.append(slug); continue
        html = page(url)
        if "--fetch" in args:
            if not html: print("FALHA fetch", slug, flush=True)
            continue
        if not html: print("sem html", slug); continue
        feat, gal = extract(html)
        if not feat: nofeat.append(slug)
        stats["verbetes"] += 1; stats["imgs"] += len(gal) + (1 if feat else 0)
        if "--apply" not in args: continue
        folder = "nao-sufoque-o-artista" if slug == "__trashed-2" else slug  # Jekyll ignora pastas iniciadas por "_"
        txt = f.read_text()
        m = re.match(r"---\n(.*?)\n---\n", txt, re.S)
        fm = m.group(1)
        if feat:
            rel = f"{ASSETS}/{folder}/featured{ext_of(feat)}"
            if download(feat, ROOT / rel.lstrip("/")):
                fm = re.sub(r"^featured_image:.*$", f"featured_image: {rel}", fm, flags=re.M)
            else: stats["fail"] += 1; print("falha featured", slug, feat, flush=True)
        items = []
        for i, g in enumerate(gal, 1):
            rel = f"{ASSETS}/{folder}/img-{i:03d}{ext_of(g)}"
            if download(g, ROOT / rel.lstrip("/")): items.append(rel)
            else: stats["fail"] += 1; print("falha galeria", slug, g, flush=True)
        if items:
            block = "gallery:\n" + "\n".join(f'  - url: {p}\n    alt: ""' for p in items)
            fm = re.sub(r"^gallery:.*?(?=^\w|\Z)", block + "\n", fm + "\n", flags=re.M | re.S).rstrip("\n")
        f.write_text(txt.replace(m.group(1), fm, 1))
        print("ok", slug, len(items), flush=True)
    print(json.dumps(stats), "| sem correspondente local:", len(unmatched), "| sem featured:", len(nofeat))
    if unmatched: print("SEM LOCAL:", unmatched[:20])
    if nofeat: print("SEM FEATURED:", nofeat[:20])

main()
