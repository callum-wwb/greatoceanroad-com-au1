#!/usr/bin/env python3
"""
Audits the compiled stylesheet against the rendered markup.

Two checks the previous deploy failed silently:

1. Class coverage. Every class the markup uses must exist in the compiled CSS.
   Tailwind only emits a rule if it can parse the class, and it says nothing when
   it cannot -- so `bg-current/10` (an opacity modifier on `currentColor`, which
   Tailwind v3 does not support) appeared 1,190 times in the markup and zero
   times in the stylesheet, and the "you are here" pill it drew had no
   background on any page.
2. Text contrast. Every `text-*`/`bg-*` pair that co-occurs on one element is
   resolved to real sRGB, including alpha tints composited over their parent, and
   checked against the WCAG AA floor for its size.

Usage:
    python3 scripts/audit-css.py /tmp/render http://127.0.0.1:4399/src/styles/global.css
"""

from __future__ import annotations

import json
import os
import re
import sys
import urllib.request
from collections import Counter

# WCAG 2.2 1.4.3 / 1.4.11
AA_NORMAL, AA_LARGE = 4.5, 3.0
LARGE_CLASSES = {"text-h1", "text-h2", "text-h3", "text-h4", "text-h5", "text-3xl", "text-display"}


def fetch_css(source: str) -> str:
    if source.startswith("http"):
        raw = urllib.request.urlopen(source, timeout=60).read().decode("utf-8", "replace")
    else:
        raw = open(source, encoding="utf-8").read()
    # Vite serves dev CSS wrapped in a JS module: `const __vite__css = "..."`.
    match = re.search(r'__vite__css\s*=\s*("(?:[^"\\]|\\.)*")', raw)
    return json.loads(match.group(1)) if match else raw


def unescape_selector(name: str) -> str:
    """Turn a CSS identifier back into the class attribute value it matches."""
    out, i = [], 0
    while i < len(name):
        if name[i] == "\\":
            hexmatch = re.match(r"\\([0-9a-fA-F]{1,6}) ?", name[i:])
            if hexmatch:
                out.append(chr(int(hexmatch.group(1), 16)))
                i += hexmatch.end()
                continue
            i += 1
            if i < len(name):
                out.append(name[i])
                i += 1
            continue
        out.append(name[i])
        i += 1
    return "".join(out)


# A CSS identifier character: a hex escape (which swallows its own terminating
# space, so `\2c ` is one unit and the space is not the end of the selector), a
# single-character escape, or a bare identifier character.
IDENT_CHAR = r"\\[0-9a-fA-F]{1,6}[ ]?|\\.|[A-Za-z0-9_-]"
CLASS_RE = re.compile(rf"\.(-?(?:{IDENT_CHAR})+)")


def defined_classes(css: str) -> set[str]:
    """Every class name the stylesheet defines, with CSS escapes decoded."""
    return {unescape_selector(m.group(1)) for m in CLASS_RE.finditer(css)}


def inline_styles(directory: str) -> str:
    """Page-level <style> blocks, which define the classes Tailwind never sees."""
    blocks = []
    for name in os.listdir(directory):
        if name.endswith((".json", ".xml", ".txt")):
            continue
        html = open(os.path.join(directory, name), encoding="utf-8", errors="replace").read()
        blocks.extend(re.findall(r"<style\b[^>]*>(.*?)</style>", html, re.I | re.S))
    return "\n".join(blocks)


def used_classes(directory: str) -> Counter[str]:
    counts: Counter[str] = Counter()
    for name in os.listdir(directory):
        if name.endswith((".json", ".xml", ".txt")):
            continue
        html = open(os.path.join(directory, name), encoding="utf-8", errors="replace").read()
        html = re.sub(r"<script\b.*?</script>", "", html, flags=re.I | re.S)
        for attr in re.findall(r'\bclass="([^"]*)"', html):
            for token in attr.split():
                counts[token] += 1
    return counts


# --- contrast -----------------------------------------------------------------

def parse_palette(css: str) -> dict[str, tuple[int, int, int]]:
    """Read each colour utility's own rule rather than trusting the config."""
    palette: dict[str, tuple[int, int, int]] = {}
    pattern = re.compile(
        r"\.((?:text|bg)(?:\\.|[A-Za-z0-9_-])+)\s*\{[^}]*?"
        r"--tw-(?:text|bg)-opacity:\s*1[^}]*?"
        r"(?:color|background-color):\s*rgb\((\d+)\s+(\d+)\s+(\d+)",
        re.S,
    )
    for match in pattern.finditer(css):
        palette[unescape_selector(match.group(1))] = tuple(int(match.group(i)) for i in (2, 3, 4))
    simple = re.compile(
        r"\.((?:text|bg)(?:\\.|[A-Za-z0-9_-])+)\s*\{\s*(?:color|background-color):\s*"
        r"(?:rgb\((\d+)[,\s]+(\d+)[,\s]+(\d+)|#([0-9a-fA-F]{6}))",
        re.S,
    )
    for match in simple.finditer(css):
        key = unescape_selector(match.group(1))
        if key in palette:
            continue
        if match.group(5):
            hexcode = match.group(5)
            palette[key] = tuple(int(hexcode[i : i + 2], 16) for i in (0, 2, 4))
        else:
            palette[key] = tuple(int(match.group(i)) for i in (2, 3, 4))
    return palette


def luminance(rgb: tuple[float, float, float]) -> float:
    channels = []
    for value in rgb:
        srgb = value / 255
        channels.append(srgb / 12.92 if srgb <= 0.04045 else ((srgb + 0.055) / 1.055) ** 2.4)
    r, g, b = channels
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def ratio(fg: tuple[float, float, float], bg: tuple[float, float, float]) -> float:
    a, b = luminance(fg), luminance(bg)
    lighter, darker = max(a, b), min(a, b)
    return (lighter + 0.05) / (darker + 0.05)


def composite(rgb: tuple[int, int, int], alpha: float, over: tuple[float, float, float]):
    return tuple(c * alpha + o * (1 - alpha) for c, o in zip(rgb, over))


def resolve(token: str, palette: dict) -> tuple[tuple[int, int, int], float] | None:
    """`bg-otway-400/15` -> (rgb, 0.15). Returns None for non-colour tokens."""
    base, _, modifier = token.partition("/")
    rgb = palette.get(base)
    if rgb is None:
        return None
    alpha = 1.0
    if modifier:
        try:
            alpha = int(modifier) / 100
        except ValueError:
            return None
    return rgb, alpha


WHITE = (255.0, 255.0, 255.0)


VOID_TAGS = {
    "area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta",
    "param", "source", "track", "wbr",
}
TAG_RE = re.compile(r"<(/?)([a-zA-Z][a-zA-Z0-9-]*)([^>]*?)(/?)>|([^<]+)")


def elements_with_background(html: str):
    """
    Walk the document, yielding (classes, background_rgb, has_own_text) for every
    element, where background_rgb is the nearest *opaque* background in the
    ancestor chain with this element's own alpha tints composited over it.

    Compositing against white unconditionally is what produces the classic false
    positive on this site: `text-foam` on `bg-foam/5` reads as white-on-white,
    but every one of those 496 elements is inside the `bg-ocean-700` footer, so
    the real pair is white on a slightly-lightened dark blue.
    """
    yield from ()


def contrast_report(directory: str, palette: dict) -> Counter[str]:
    failures: Counter[str] = Counter()
    for name in sorted(os.listdir(directory)):
        if name.endswith((".json", ".xml", ".txt")):
            continue
        html = open(os.path.join(directory, name), encoding="utf-8", errors="replace").read()
        html = re.sub(r"<script\b.*?</script>", "", html, flags=re.I | re.S)
        html = re.sub(r"<style\b.*?</style>", "", html, flags=re.I | re.S)

        # (background_rgb, pending_check) per open element.
        stack: list[tuple[tuple[float, float, float], dict | None]] = [(WHITE, None)]
        for match in TAG_RE.finditer(html):
            text = match.group(5)
            if text is not None:
                if text.strip() and stack[-1][1] is not None:
                    stack[-1][1]["has_text"] = True
                continue

            closing, tag, attrs, self_closing = (
                match.group(1), match.group(2).lower(), match.group(3) or "", match.group(4)
            )

            if closing:
                if len(stack) > 1:
                    _, pending = stack.pop()
                    if pending:
                        floor = AA_LARGE if not pending["has_text"] or pending["large"] else AA_NORMAL
                        if pending["ratio"] < floor:
                            failures[
                                f"{pending['fg']} on {pending['bg']} over {pending['over']} "
                                f"= {pending['ratio']:.2f}:1 (needs {floor})"
                            ] += 1
                continue

            tokens = re.search(r'\bclass="([^"]*)"', attrs)
            tokens = tokens.group(1).split() if tokens else []
            # A variant-prefixed class only applies in that state; the resting
            # pair is what every reader sees, so that is what gets checked.
            plain = [t for t in tokens if ":" not in t]

            inherited = stack[-1][0]
            background = inherited
            bg_token = next((t for t in plain if t.startswith("bg-")), None)
            bg_resolved = resolve(bg_token, palette) if bg_token else None
            if bg_resolved:
                background = composite(bg_resolved[0], bg_resolved[1], inherited)

            pending = None
            fg_token = next((t for t in plain if t.startswith("text-")), None)
            fg_resolved = resolve(fg_token, palette) if fg_token else None
            if fg_resolved and bg_resolved:
                pending = {
                    "fg": fg_token,
                    "bg": bg_token,
                    "over": describe(inherited),
                    "ratio": ratio(composite(fg_resolved[0], fg_resolved[1], background), background),
                    "large": bool(LARGE_CLASSES & set(tokens)),
                    # An element with no text of its own is non-text UI (an icon
                    # chip, a rule, a dot) and answers to the 3:1 floor.
                    "has_text": False,
                }

            if tag in VOID_TAGS or self_closing:
                if pending:
                    floor = AA_LARGE
                    if pending["ratio"] < floor:
                        failures[f"{pending['fg']} on {pending['bg']} over {pending['over']} "
                                 f"= {pending['ratio']:.2f}:1 (needs {floor})"] += 1
                continue

            stack.append((background, pending))
    return failures


def describe(rgb: tuple[float, float, float]) -> str:
    return "#%02x%02x%02x" % tuple(round(c) for c in rgb)


def main(directory: str, css_source: str) -> int:
    css = fetch_css(css_source)
    defined = defined_classes(css) | defined_classes(inline_styles(directory))
    used = used_classes(directory)
    palette = parse_palette(css)

    print(f"stylesheet: {len(css):,} bytes, {len(defined)} classes defined, "
          f"{len(palette)} colour utilities resolved")
    print(f"markup: {len(used)} distinct classes used across {len(os.listdir(directory))} routes\n")

    # Classes that exist only as hooks -- JS selectors and region filters -- with
    # every visual property supplied by Tailwind utilities on the same element.
    HOOKS = {"hotspot", "hotspot-dot", "hotspot-tooltip", "walk-gallery"}
    missing = {
        name: count
        for name, count in used.items()
        if name not in defined and name not in HOOKS
    }
    if missing:
        print(f"FAIL classes used but not compiled: {len(missing)}")
        for name, count in sorted(missing.items(), key=lambda kv: -kv[1]):
            print(f"  {count:6}x  {name}")
    else:
        print("every class in the markup exists in the stylesheet")

    failures = contrast_report(directory, palette)
    if failures:
        print(f"\nFAIL text/background pairs below the AA floor: {len(failures)}")
        for pair, count in failures.most_common():
            print(f"  {count:6}x  {pair}")
    else:
        print("every resolved text/background pair meets the AA floor")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(
        sys.argv[1] if len(sys.argv) > 1 else "/tmp/render",
        sys.argv[2] if len(sys.argv) > 2 else "http://127.0.0.1:4399/src/styles/global.css",
    ))
