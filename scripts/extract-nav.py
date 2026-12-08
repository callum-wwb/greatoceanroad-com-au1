#!/usr/bin/env python3
"""
Recovers the site chrome (primary nav + mega menus + footer) from the crawled
copy of the previously deployed site into `src/data/nav.json`.

The old build inlined ~44KB of header and ~13KB of footer into every one of the
121 pages, so a nav change meant re-uploading 121 files. This turns that
repetition back into one data file that `SiteHeader.astro` and
`SiteFooter.astro` render.
"""

from __future__ import annotations

import argparse
import html
import json
import os
import re

TAG_RE = re.compile(r"<[^>]+>")
TRIGGER_RE = re.compile(r'<a\s+href="([^"]+)"[^>]*data-mega-trigger[^>]*>(.*?)</a>', re.S)
FEATURED_RE = re.compile(
    r'<a\s+href="([^"]+)"[^>]*class="relative block[^"]*"[^>]*>.*?'
    r'<img\s+src="([^"]+)"\s+alt="([^"]*)".*?'
    r'text-cliff-300[^>]*>([^<]*)</div>.*?'
    r'font-bold leading-tight">([^<]*)</div>',
    re.S,
)
COLUMN_RE = re.compile(r"<div>\s*<h3\b[^>]*>(.*?)</h3>\s*<ul\b[^>]*>(.*?)</ul>", re.S)
LINK_RE = re.compile(r'<a\s+href="([^"]+)"[^>]*>(.*?)</a>', re.S)
BLURB_RE = re.compile(
    r'<p class="text-mist[^"]*">(.*?)</p>\s*<a\s+href="([^"]+)"[^>]*>(.*?)</a>', re.S
)
FOOTER_NAV_RE = re.compile(
    r'<nav\s+aria-label="([^"]+)">\s*<h[23]\b[^>]*>(.*?)</h[23]>\s*<ul\b[^>]*>(.*?)</ul>',
    re.S,
)
FOOTER_STAT_RE = re.compile(
    r'<a\s+href="([^"]+)"\s+class="rounded-2xl bg-foam/5[^"]*"[^>]*>\s*'
    r"<div[^>]*>([^<]*)</div>\s*<div[^>]*>([^<]*)</div>",
    re.S,
)
FOOTER_REGION_RE = re.compile(
    r'<h3 class="font-bold text-foam mb-2">(.*?)</h3>\s*<p[^>]*>(.*?)</p>', re.S
)
COPYRIGHT_RE = re.compile(r"<p>(©[^<]*)</p>", re.S)


def text_of(fragment: str) -> str:
    out = html.unescape(TAG_RE.sub(" ", fragment or ""))
    out = out.replace("\xa0", " ").replace("→", "")
    return re.sub(r"\s+", " ", out).strip()


def split_mega_items(header: str) -> list[str]:
    """
    Slice the primary <ul> into one chunk per top-level item.

    The mega panels nest <li> several levels deep, so a non-greedy `</li>` match
    truncates each item at the first link in its first column. Splitting on the
    `data-mega-item` marker instead gives whole items.
    """
    nav_start = header.find('aria-label="Primary"')
    nav_end = header.find("</nav>", nav_start)
    nav = header[nav_start:nav_end]
    marks = [m.start() for m in re.finditer(r"<li\b[^>]*\bdata-mega-item\b", nav)]
    chunks = []
    for i, start in enumerate(marks):
        end = marks[i + 1] if i + 1 < len(marks) else len(nav)
        chunks.append(nav[start:end])
    return chunks


def parse_mega(block: str) -> dict | None:
    trigger = TRIGGER_RE.search(block)
    if not trigger:
        return None
    item: dict = {"href": trigger.group(1), "label": text_of(trigger.group(2))}

    featured = FEATURED_RE.search(block)
    if featured:
        item["featured"] = {
            "href": featured.group(1),
            "image": featured.group(2),
            "alt": html.unescape(featured.group(3)),
            "eyebrow": text_of(featured.group(4)),
            "title": text_of(featured.group(5)),
        }

    columns = []
    for heading, list_html in COLUMN_RE.findall(block):
        links = [{"href": h, "label": text_of(t)} for h, t in LINK_RE.findall(list_html)]
        if links:
            columns.append({"heading": text_of(heading), "links": links})
    if columns:
        item["columns"] = columns

    blurb = BLURB_RE.search(block)
    if blurb:
        item["summary"] = text_of(blurb.group(1))
        item["hub"] = {"href": blurb.group(2), "label": text_of(blurb.group(3))}
    return item


def parse_footer(footer: str) -> dict:
    brand_blurb = ""
    blurb = re.search(r'<p class="mt-5 text-body text-foam/85[^"]*">(.*?)</p>', footer, re.S)
    if blurb:
        brand_blurb = text_of(blurb.group(1))

    ctas = []
    cta_block = re.search(r'<div class="mt-6 flex flex-wrap gap-3">(.*?)</div>', footer, re.S)
    if cta_block:
        for href, inner in LINK_RE.findall(cta_block.group(1)):
            style = "primary" if "btn-primary" in inner or "btn-primary" in cta_block.group(1) else "secondary"
            ctas.append({"href": href, "label": text_of(inner)})
        # Recover which is which from the class attribute rather than guessing.
        for cta, match in zip(ctas, re.finditer(r'<a\s+href="[^"]+"\s+class="(btn-\w+)', cta_block.group(1))):
            cta["style"] = match.group(1).replace("btn-", "")

    stats = [
        {"href": h, "value": text_of(v), "label": text_of(l)}
        for h, v, l in FOOTER_STAT_RE.findall(footer)
    ]

    sections = []
    for aria, heading, list_html in FOOTER_NAV_RE.findall(footer):
        links = [{"href": h, "label": text_of(t)} for h, t in LINK_RE.findall(list_html)]
        if links:
            sections.append({"label": text_of(aria), "heading": text_of(heading), "links": links})

    regions = [
        {"heading": text_of(h), "html": re.sub(r"\s+", " ", p).strip()}
        for h, p in FOOTER_REGION_RE.findall(footer)
    ]

    legal = []
    tail = footer[footer.rfind("<hr") :]
    for href, inner in LINK_RE.findall(tail):
        label = text_of(inner)
        if label:
            legal.append({"href": href, "label": label})

    copyright_match = COPYRIGHT_RE.search(footer)
    return {
        "brand": {"blurb": brand_blurb, "ctas": ctas},
        "stats": stats,
        "sections": sections,
        "regions": regions,
        "legal": legal,
        "copyright": text_of(copyright_match.group(1)) if copyright_match else "",
    }


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--crawl", required=True)
    ap.add_argument("--out", required=True)
    args = ap.parse_args()

    crawl_dir = os.path.dirname(os.path.abspath(args.crawl))
    with open(args.crawl, encoding="utf-8") as fh:
        crawl = json.load(fh)
    by_path = {e["path"]: e["file"] for e in crawl}
    with open(os.path.join(crawl_dir, by_path["/"]), encoding="utf-8") as fh:
        raw = fh.read()

    header = raw[raw.find("<header") : raw.find("</header>")]
    footer = raw[raw.find("<footer") : raw.find("</footer>")]

    primary = [item for item in (parse_mega(c) for c in split_mega_items(header)) if item]

    data = {"primary": primary, "footer": parse_footer(footer)}
    os.makedirs(os.path.dirname(os.path.abspath(args.out)), exist_ok=True)
    with open(args.out, "w", encoding="utf-8") as fh:
        json.dump(data, fh, ensure_ascii=False, indent=2)
        fh.write("\n")

    mega_links = sum(len(c["links"]) for p in primary for c in p.get("columns", []))
    print(f"primary: {len(primary)} top-level, {mega_links} mega links, "
          f"{sum(1 for p in primary if p.get('featured'))} featured cards")
    f = data["footer"]
    print(f"footer: {len(f['sections'])} link sections "
          f"({sum(len(s['links']) for s in f['sections'])} links), "
          f"{len(f['stats'])} stats, {len(f['regions'])} regions, {len(f['legal'])} legal")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
