#!/usr/bin/env python3
"""
Reconstructs `src/data/pages/*.json` from the crawled copy of the previously
deployed site.

The Astro source for greatoceanroad.com.au was lost, and the live deploy was an
uploaded `dist/` with no connected repository. This script is the recovery step:
it reads each crawled page, lifts the per-page metadata out of `<head>`, keeps
the `<main>` HTML verbatim as the page body, and drops the shared chrome
(`<header>`, `<footer>`, the inline nav script) which is now a real component.

Run it once to regenerate the content tree:

    python3 scripts/extract-pages.py --crawl /path/to/crawl.json --out src/data/pages
"""

from __future__ import annotations

import argparse
import html
import json
import os
import re
import sys


# Schema types that are emitted site-wide by BaseLayout and must not be
# duplicated per page.
GLOBAL_SCHEMA_TYPES = {"Organization", "WebSite"}

META_NAME_RE = re.compile(
    r'<meta\s+name="([^"]+)"\s+content="((?:[^"\\]|\\.)*)"', re.I
)
META_PROP_RE = re.compile(
    r'<meta\s+property="([^"]+)"\s+content="((?:[^"\\]|\\.)*)"', re.I
)
TITLE_RE = re.compile(r"<title>(.*?)</title>", re.I | re.S)
CANONICAL_RE = re.compile(r'<link\s+rel="canonical"\s+href="([^"]+)"', re.I)
LDJSON_RE = re.compile(
    r'<script\s+type="application/ld\+json">(.*?)</script>', re.I | re.S
)
MAIN_RE = re.compile(r"<main\b([^>]*)>(.*)</main>", re.I | re.S)
H1_RE = re.compile(r"<h1\b[^>]*>(.*?)</h1>", re.I | re.S)
TAG_RE = re.compile(r"<[^>]+>")

# Emoji, pictographs, dingbats, variation selectors and the zero-width joiner.
# The previous build put these in every <title> and meta description, where
# Google frequently strips them anyway and screen readers read them aloud
# ("sunrise Lorne colon Pier ... fork and knife sparkles").
EMOJI_RANGES = [
    (0x1F000, 0x1FAFF),  # emoticons, pictographs, transport, symbols, extended
    (0x2600, 0x27BF),    # misc symbols + dingbats
    (0x2B00, 0x2BFF),    # arrows and misc symbols
    (0x2190, 0x21FF),    # arrows
    (0x2300, 0x23FF),    # technical (watch, hourglass, play buttons)
    (0x2900, 0x297F),    # supplemental arrows
    (0xFE00, 0xFE0F),    # variation selectors
    (0x1F1E6, 0x1F1FF),  # regional indicators (flags)
]
EMOJI_EXTRA = [0x200D, 0x20E3, 0x3030, 0x303D, 0x3297, 0x3299, 0x2139]
EMOJI_RE = re.compile(
    "["
    + "".join(f"{chr(lo)}-{chr(hi)}" for lo, hi in EMOJI_RANGES)
    + "".join(chr(cp) for cp in EMOJI_EXTRA)
    + "]"
)
# Characters that are inside the ranges above but are legitimate punctuation in
# English copy and must survive.
KEEP_RE = re.compile("[\u2013\u2014\u2018\u2019\u201c\u201d\u2026]")

# Per-page metadata corrections applied on top of the recovered values.
#
# Removing the emoji brought all but a handful of titles under the ~60-character
# limit Google renders before truncating; these are the leftovers, plus the one
# description still over 160 characters, plus the two pages that should not be
# in the index at all.
OVERRIDES = {
    "/things-to-do-near/apollo-bay/": {
        "title": "Things to Do Near Apollo Bay: Cape Otway & Otway Fly",
    },
    "/things-to-do-near/warrnambool/": {
        "title": "Things to Do Near Warrnambool: Tower Hill & Port Fairy",
    },
    "/towns/peterborough/": {
        "title": "Peterborough: Sheltered Cove on the Shipwreck Coast",
    },
    "/towns/princetown/getting-here/": {
        "title": "Getting to Princetown: Drive Guide & Apostles Access",
    },
    "/qld/bundaberg-coast/": {
        "description": (
            "Bundaberg Coast guide - Mon Repos turtle encounters, Lady Musgrave "
            "Island reef, Bargara beaches and the Bundaberg Rum distillery."
        ),
    },
    # A form confirmation page has no search value and was competing for the
    # brand query. Also dropped from the sitemap.
    "/contact/thank-you/": {
        "robots": "noindex, follow",
        "sitemap": False,
    },
}


def strip_emoji(text: str) -> str:
    """Remove emoji and tidy the whitespace and separators they leave behind."""
    out = EMOJI_RE.sub("", text)
    out = out.replace("️", "").replace("︎", "")
    # Collapse whitespace, then clean up separators left dangling by a removed
    # emoji ("Lorne: Pier — " / " | Guide").
    out = re.sub(r"\s+", " ", out).strip()
    out = re.sub(r"^[\s\-—–:|·•,]+", "", out)
    out = re.sub(r"[\s\-—–:|·•,]+$", "", out)
    out = re.sub(r"\s+([,.;:!?])", r"\1", out)
    out = re.sub(r"([—–|·•])\s*([—–|·•])", r"\1", out)
    return out.strip()


def slug_for(path: str) -> str:
    """`/towns/lorne/` -> `towns__lorne`; `/` -> `index`."""
    inner = path.strip("/")
    if not inner:
        return "index"
    return inner.replace("/", "__")


def text_of(fragment: str) -> str:
    return html.unescape(TAG_RE.sub(" ", fragment or "")).replace("\xa0", " ").strip()


SITE_URL = "https://greatoceanroad.com.au"

# The visible breadcrumb trail, which is the user-facing truth. The previous
# build's BreadcrumbList JSON-LD disagreed with it on nine pages and pointed at
# two URLs that did not exist (`/qld/` and `/things-to-do-near/`), so the
# structured data is now derived from the markup instead of trusted alongside it.
CRUMB_NAV_RE = re.compile(
    r'<nav\b[^>]*aria-label="Breadcrumb"[^>]*>\s*<ol\b[^>]*>(.*?)</ol>', re.I | re.S
)
CRUMB_ITEM_RE = re.compile(
    r'<a\b[^>]*href="([^"]+)"[^>]*>(.*?)</a>'
    r'|<span\b[^>]*aria-current="page"[^>]*>(.*?)</span>',
    re.I | re.S,
)


def visible_breadcrumbs(body: str, path: str) -> list[dict]:
    match = CRUMB_NAV_RE.search(body)
    if not match:
        return []
    crumbs = []
    for item in CRUMB_ITEM_RE.finditer(match.group(1)):
        href, label, current = item.group(1), item.group(2), item.group(3)
        if current is not None:
            crumbs.append({"name": text_of(current), "url": SITE_URL + path})
        else:
            url = href if href.startswith("http") else SITE_URL + href
            crumbs.append({"name": text_of(label), "url": url})
    return [c for c in crumbs if c["name"]]


def parse_page(path: str, raw: str) -> dict:
    head_end = raw.find("</head>")
    head = raw[:head_end] if head_end != -1 else raw

    names = {k.lower(): html.unescape(v) for k, v in META_NAME_RE.findall(head)}
    props = {k.lower(): html.unescape(v) for k, v in META_PROP_RE.findall(head)}

    title_match = TITLE_RE.search(head)
    raw_title = html.unescape(title_match.group(1).strip()) if title_match else ""
    raw_desc = names.get("description", "")

    schema = []
    for block in LDJSON_RE.findall(head):
        try:
            data = json.loads(block)
        except json.JSONDecodeError:
            print(f"  ! unparseable JSON-LD on {path}", file=sys.stderr)
            continue
        if data.get("@type") in GLOBAL_SCHEMA_TYPES:
            continue
        schema.append(data)

    main_match = MAIN_RE.search(raw)
    body = main_match.group(2).strip() if main_match else ""
    # Five pages have no full-bleed hero and pad <main> to clear the fixed
    # header. That class has to survive the round-trip or their titles sit
    # underneath the nav.
    main_attrs = main_match.group(1) if main_match else ""
    main_class_match = re.search(r'class="([^"]*)"', main_attrs)
    main_class = main_class_match.group(1) if main_class_match else ""
    for block in LDJSON_RE.findall(body):
        try:
            schema.append(json.loads(block))
        except json.JSONDecodeError:
            print(f"  ! unparseable JSON-LD in <main> on {path}", file=sys.stderr)
    # JSON-LD belongs in <head>; it is re-emitted there by the layout.
    body = LDJSON_RE.sub("", body).strip()

    h1_match = H1_RE.search(body)
    heading = text_of(h1_match.group(1)) if h1_match else ""

    breadcrumbs = visible_breadcrumbs(body, path)
    if not breadcrumbs:
        for entry in schema:
            if entry.get("@type") == "BreadcrumbList":
                for item in entry.get("itemListElement", []):
                    breadcrumbs.append(
                        {"name": item.get("name", ""), "url": item.get("item", "")}
                    )
                break
    # Breadcrumbs are rendered from this list and the BreadcrumbList JSON-LD is
    # rebuilt from it, so the visible trail and the structured data cannot drift.
    schema = [e for e in schema if e.get("@type") != "BreadcrumbList"]

    words = len(text_of(body).split())

    # Leaflet's stylesheet lived in <head> on the two map pages. Recording the
    # need as a flag lets the layout emit the self-hosted copy for just those
    # pages instead of shipping it site-wide.
    needs_leaflet = "leaflet" in raw.lower()

    page = {
        "path": path,
        "slug": slug_for(path),
        "title": strip_emoji(raw_title),
        "description": strip_emoji(raw_desc),
        "originalTitle": raw_title,
        "originalDescription": raw_desc,
        "heading": heading,
        "canonical": (CANONICAL_RE.search(head).group(1) if CANONICAL_RE.search(head) else ""),
        "robots": names.get("robots", ""),
        "image": props.get("og:image", ""),
        "imageWidth": props.get("og:image:width", ""),
        "imageHeight": props.get("og:image:height", ""),
        "geo": {
            "region": names.get("geo.region", ""),
            "placename": names.get("geo.placename", ""),
            "position": names.get("geo.position", ""),
        },
        "breadcrumbs": breadcrumbs,
        "schema": schema,
        "sitemap": True,
        "mainClass": main_class,
        "leaflet": needs_leaflet,
        "wordCount": words,
        "body": body,
    }
    page.update(OVERRIDES.get(path, {}))
    return page


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--crawl", required=True)
    ap.add_argument("--out", required=True)
    args = ap.parse_args()

    crawl_dir = os.path.dirname(os.path.abspath(args.crawl))
    with open(args.crawl, encoding="utf-8") as fh:
        crawl = json.load(fh)

    os.makedirs(args.out, exist_ok=True)
    index = []
    for entry in sorted(crawl, key=lambda e: e["path"]):
        src = os.path.join(crawl_dir, entry["file"])
        with open(src, encoding="utf-8") as fh:
            raw = fh.read()
        page = parse_page(entry["path"], raw)
        if not page["body"]:
            print(f"  ! no <main> found on {page['path']}", file=sys.stderr)
        dest = os.path.join(args.out, f"{page['slug']}.json")
        with open(dest, "w", encoding="utf-8") as fh:
            json.dump(page, fh, ensure_ascii=False, indent=2)
            fh.write("\n")
        index.append(page)

    print(f"wrote {len(index)} pages to {args.out}")
    long_titles = [p for p in index if len(p["title"]) > 60]
    print(f"titles over 60 chars after emoji removal: {len(long_titles)}")
    long_descs = [p for p in index if len(p["description"]) > 160]
    print(f"descriptions over 160 chars after emoji removal: {len(long_descs)}")
    still_emoji = [p for p in index if EMOJI_RE.search(p["title"] + p["description"])]
    print(f"pages with emoji remaining: {len(still_emoji)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
