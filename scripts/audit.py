#!/usr/bin/env python3
"""
Audits the rendered site.

Point it at a directory of rendered HTML (one file per route, `/` written as
`index` and slashes as `__`) and it reports every check that failed, with the
routes that failed it. Silence on a check means every route passed it.

    python3 scripts/audit.py /tmp/render

The checks are the ones that were actually wrong on the previous deploy, plus
the invariants this refresh introduced -- so re-running it after an edit tells
you whether the edit reintroduced anything.
"""

from __future__ import annotations

import html as htmllib
import json
import os
import re
import sys
from collections import Counter, defaultdict

TITLE_MAX = 60
DESC_MIN, DESC_MAX = 70, 160

EMOJI_RANGES = ((0x1F000, 0x1FAFF), (0x2600, 0x27BF), (0x2B00, 0x2BFF), (0x2190, 0x21FF))
EMOJI_SINGLES = {0xFE0E, 0xFE0F, 0x20E3}


def has_emoji(text: str) -> bool:
    return any(
        ord(c) in EMOJI_SINGLES or any(lo <= ord(c) <= hi for lo, hi in EMOJI_RANGES)
        for c in text
    )


def route_of(name: str) -> str:
    if name == "index":
        return "/"
    return "/" + name.replace("__", "/") + ("" if "." in name else "/")


def tag_attr(html: str, pattern: str, group: int = 1) -> str | None:
    match = re.search(pattern, html, re.I | re.S)
    return match.group(group) if match else None


def strip_scripts(html: str) -> str:
    """Link and heading checks must not see markup inside JS template literals."""
    html = re.sub(r"<script\b.*?</script>", "", html, flags=re.I | re.S)
    return re.sub(r"<style\b.*?</style>", "", html, flags=re.I | re.S)


def main(directory: str) -> int:
    files = sorted(f for f in os.listdir(directory) if not f.endswith((".json", ".xml", ".txt")))
    problems: dict[str, list[str]] = defaultdict(list)
    titles, descriptions, canonicals = Counter(), Counter(), Counter()
    internal_targets: set[str] = set()
    external: Counter[str] = Counter()
    routes = {route_of(f) for f in files}

    for name in files:
        route = route_of(name)
        raw = open(os.path.join(directory, name), encoding="utf-8", errors="replace").read()
        html = strip_scripts(raw)

        def flag(check: str) -> None:
            problems[check].append(route)

        # --- head ---
        # Lengths are counted on the decoded text: a title with `&` in it is five
        # characters longer in the source than in a search result.
        title = htmllib.unescape(tag_attr(raw, r"<title[^>]*>(.*?)</title>") or "")
        desc = htmllib.unescape(tag_attr(raw, r'<meta\s+name="description"\s+content="([^"]*)"') or "")
        canonical = tag_attr(raw, r'<link\s+rel="canonical"\s+href="([^"]*)"')
        robots = tag_attr(raw, r'<meta\s+name="robots"\s+content="([^"]*)"') or ""
        indexable = "noindex" not in robots.lower()

        if not title:
            flag("missing-title")
        elif len(title) > TITLE_MAX:
            flag(f"title-over-{TITLE_MAX}")
        if has_emoji(title):
            flag("emoji-in-title")

        if not desc and indexable:
            flag("missing-description")
        elif not DESC_MIN <= len(desc) <= DESC_MAX:
            flag(f"description-outside-{DESC_MIN}-{DESC_MAX}")
        if has_emoji(desc):
            flag("emoji-in-description")

        if not canonical:
            flag("missing-canonical")
        if not re.search(r'<html[^>]+lang="', raw, re.I):
            flag("missing-lang")
        if not re.search(r'<meta\s+name="viewport"', raw, re.I):
            flag("missing-viewport")
        if indexable and not re.search(r'<meta\s+property="og:image"', raw, re.I):
            flag("missing-og-image")

        if indexable:
            titles[title] += 1
            descriptions[desc] += 1
            if canonical:
                canonicals[canonical] += 1

        # --- structured data ---
        for block in re.findall(
            r'<script[^>]+type="application/ld\+json"[^>]*>(.*?)</script>', raw, re.I | re.S
        ):
            try:
                parsed = json.loads(block)
            except json.JSONDecodeError:
                flag("invalid-json-ld")
                continue
            if has_emoji(json.dumps(parsed, ensure_ascii=False)):
                flag("emoji-in-json-ld")

        # --- outline ---
        headings = [(int(m.group(1)), m.group(2)) for m in re.finditer(r"<h([1-6])\b[^>]*>(.*?)</h\1>", html, re.I | re.S)]
        h1s = [h for level, h in headings if level == 1]
        if len(h1s) != 1:
            flag(f"h1-count-{len(h1s)}")
        previous = 0
        for level, _ in headings:
            if previous and level > previous + 1:
                flag("heading-skips-level")
                break
            previous = level

        # --- images ---
        for tag in re.findall(r"<img\b[^>]*>", html, re.I):
            # The lightbox overlay ships one src-less <img> that its script fills
            # on open. It has no source, size or subject to check yet.
            if not re.search(r'\bsrc="', tag):
                continue
            if 'alt="' not in tag:
                flag("img-without-alt")
            if not re.search(r'\bwidth="', tag) or not re.search(r'\bheight="', tag):
                flag("img-without-dimensions")
            if "/.netlify/images?" not in tag and "data:" not in tag and ".svg" not in tag:
                flag("img-not-on-image-cdn")

        # --- forms ---
        for tag in re.findall(r"<form\b[^>]*>", html, re.I):
            if re.search(r'method="post"', tag, re.I) and "data-netlify" not in tag:
                flag("post-form-not-registered")

        # --- links ---
        for href in re.findall(r'<a\b[^>]*href="([^"]+)"', html, re.I):
            if href.startswith(("http://", "https://")):
                external[href] += 1
            elif href.startswith("/"):
                internal_targets.add(href.split("#")[0].split("?")[0])
            elif not href.startswith(("#", "mailto:", "tel:")):
                flag("relative-href")

        if indexable and 'aria-label="Breadcrumb"' not in html and route != "/":
            flag("no-breadcrumb-trail")

    print(f"audited {len(files)} rendered routes from {directory}\n")

    for check in sorted(problems):
        hits = problems[check]
        sample = ", ".join(sorted(set(hits))[:4])
        more = f" (+{len(set(hits)) - 4} more)" if len(set(hits)) > 4 else ""
        print(f"FAIL {check}: {len(set(hits))} route(s) -- {sample}{more}")

    for label, counter in (("title", titles), ("description", descriptions), ("canonical", canonicals)):
        duplicates = {k: v for k, v in counter.items() if v > 1 and k}
        if duplicates:
            print(f"FAIL duplicate-{label}: {len(duplicates)} value(s) shared by indexable pages")
            for value, count in sorted(duplicates.items(), key=lambda kv: -kv[1])[:5]:
                print(f"       {count}x  {value[:80]}")

    dangling = sorted(t for t in internal_targets if t not in routes and not re.search(r"\.\w+$", t))
    if dangling:
        print(f"FAIL internal-link-to-unknown-route: {len(dangling)}")
        for target in dangling[:10]:
            print(f"       {target}")

    print(f"\n{len(external)} distinct external destination(s), {sum(external.values())} link(s):")
    for url, count in sorted(external.items()):
        print(f"  {count:3}x  {url}")

    if not problems and not dangling:
        print("\nno structural issues found")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1] if len(sys.argv) > 1 else "/tmp/render"))
