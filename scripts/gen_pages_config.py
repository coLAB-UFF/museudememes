#!/usr/bin/env python3
"""Gera a coleção "Páginas Estáticas" do Sveltia CMS a partir do front matter real de pages/*.md.

Reescreve o bloco entre os marcadores PAGES-AUTOGEN em museudememes/admin/editor/config.yml.
Rode de novo sempre que uma página ganhar ou perder campos:  python3 scripts/gen_pages_config.py
"""
import datetime
import re
import sys
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parent.parent
PAGES = sorted((ROOT / "pages").glob("*.md"))
CONFIG = ROOT / "museudememes/admin/editor/config.yml"
BEGIN = "  # >>> PAGES-AUTOGEN"
END = "  # <<< PAGES-AUTOGEN"

TECHNICAL = {"layout", "permalink", "custom_color", "custom_font", "redirect_from", "scroll_top_btn"}
IMG_RE = re.compile(r"\.(png|jpe?g|webp|svg|gif|avif)$", re.I)
SPECIAL_LABELS = {"permalink": "Endereço (permalink)", "title": "Título", "layout": "Layout (técnico)",
                  "custom_color": "Cor do tema (técnico)", "custom_font": "Fonte do tema (técnico)",
                  "redirect_from": "Redirecionamentos de URLs antigas (técnico)",
                  "scroll_top_btn": "Botão voltar ao topo (técnico)"}


def label_of(key: str) -> str:
    if key in SPECIAL_LABELS:
        return SPECIAL_LABELS[key]
    return str(key).replace("_", " ").replace("-", " ").strip().capitalize()


def merge(a, b):
    """Une dois exemplos do mesmo tipo para descobrir todas as chaves de uma lista de objetos."""
    if isinstance(a, dict) and isinstance(b, dict):
        out = dict(a)
        for k, v in b.items():
            out[k] = merge(out[k], v) if k in out and out[k] is not None else v
        return out
    return a if a is not None else b


def field(key, value):
    f = {"label": label_of(key), "name": str(key)}
    if str(key) in TECHNICAL:
        f["hint"] = "Campo técnico. Não altere sem necessidade."
    if value is None:
        f.update(widget="string", required=False)
    elif isinstance(value, bool):
        f.update(widget="boolean", default=value)
    elif isinstance(value, int):
        f.update(widget="number", value_type="int")
    elif isinstance(value, float):
        f.update(widget="number", value_type="float")
    elif isinstance(value, (datetime.date, datetime.datetime)):
        f.update(widget="datetime", date_format="YYYY-MM-DD", time_format=False)
    elif isinstance(value, str):
        if IMG_RE.search(value) and value.startswith("/"):
            f.update(widget="image", required=False)
        elif "\n" in value or len(value) > 90 or "<" in value:
            f.update(widget="text", required=False)
        else:
            f.update(widget="string", required=False)
    elif isinstance(value, dict):
        f.update(widget="object", collapsed=True, fields=[field(k, v) for k, v in value.items()])
    elif isinstance(value, list):
        f.update(widget="list", required=False, collapsed=True)
        if not value:
            f["field"] = {"label": "Item", "name": "item", "widget": "string"}
        elif all(isinstance(i, dict) for i in value):
            merged = {}
            for item in value:
                merged = merge(merged, item)
            f["fields"] = [field(k, v) for k, v in merged.items()]
        else:
            f["field"] = {"label": "Item", "name": "item", "widget": "string"}
    else:
        f.update(widget="string", required=False)
    return f


def split_front_matter(text: str):
    m = re.match(r"^---\s*\n(.*?)\n---\s*\n?(.*)$", text, re.S)
    if not m:
        return {}, text
    return yaml.safe_load(m.group(1)) or {}, m.group(2)


def build_files():
    files = []
    for p in PAGES:
        fm, _ = split_front_matter(p.read_text(encoding="utf-8"))
        fields = [field(k, v) for k, v in fm.items()]
        fields.append({
            "label": "Corpo da página (HTML/Liquid — edite com cuidado)",
            "name": "body",
            "widget": "code",
            "default_language": "markdown",
            "output_code_only": True,
            "required": False,
        })
        files.append({
            "name": p.stem,
            "label": str(fm.get("title") or p.stem),
            "file": f"pages/{p.name}",
            "format": "frontmatter",
            "fields": fields,
        })
    return files


def main():
    collection = {
        "name": "pages",
        "label": "Páginas Estáticas",
        "files": build_files(),
    }
    dumped = yaml.safe_dump([collection], allow_unicode=True, sort_keys=False, width=10_000,
                            default_flow_style=False)
    indented = "\n".join(("  " + line) if line else line for line in dumped.splitlines())
    block = f"{BEGIN} (gerado por scripts/gen_pages_config.py — não editar à mão)\n{indented}\n{END}"

    cfg = CONFIG.read_text(encoding="utf-8")
    pattern = re.compile(re.escape(BEGIN) + r".*?" + re.escape(END), re.S)
    if not pattern.search(cfg):
        sys.exit("Marcadores PAGES-AUTOGEN não encontrados em config.yml")
    CONFIG.write_text(pattern.sub(lambda _m: block, cfg, count=1), encoding="utf-8")
    yaml.safe_load(CONFIG.read_text(encoding="utf-8"))  # valida o YAML final
    print(f"OK: {len(PAGES)} páginas -> {CONFIG.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
