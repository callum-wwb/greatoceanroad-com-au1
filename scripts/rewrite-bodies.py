#!/usr/bin/env python3
"""
Post-processes the recovered page bodies in `src/data/pages/*.json`.

Run after `extract-pages.py`. Every pass is idempotent:

1. `<img>` dimensions -> the real intrinsic size of the file. The previous build
   declared sizes that disagreed with the actual image on 66 content images (and
   on all six header thumbnails, now fixed once in the component), so the
   browser reserved a box of the wrong shape and the page jumped when the file
   decoded.
2. `<img>` sources -> the Netlify Image CDN, with a `srcset`/`sizes` pair sized
   to the slot the image actually occupies. Every image previously downloaded at
   full resolution regardless of the space it was rendered into.
3. Third-party subresources -> self-hosted copies under `/vendor/`, removing
   unpkg.com from the critical path of the two map pages.
6. The contact form gains `data-netlify="true"`. Without it Netlify never
   registered the form at deploy time, so every submission POSTed to
   `/contact/thank-you/` and got a 404 -- the site had no working contact
   channel at all.
7. Focus rings drawn in `cliff-400` move to `ocean-700`. A focus indicator is
   non-text UI and needs 3:1 against its background; `cliff-400` on white is
   2.93:1, so the ring marking the focused field was itself hard to see.
5. White text on gold -> a gold dark enough to read. `bg-cliff-400` with
   `text-foam` is a 2.93:1 ratio, below even the 3:1 floor for large text and
   UI. It was the "you are here" pill in every sibling nav and the homepage's
   main call-to-action card.
4. `og:image:width`/`height` -> the real size of the share image. These were
   wrong wherever the <img> dimensions were, because both came from the same
   incorrect source; a social card built to the wrong aspect gets cropped.
8. Classes Tailwind could never compile -> classes it can. Three of these were
   silently doing nothing in the previous build:
     * `bg-current/10` and `hover:bg-current/10` (1190 uses -- the section-nav
       pill on every page): Tailwind v3 cannot apply an opacity modifier to
       `currentColor`, so the pills had no background in either their resting
       or their hovered state and the "you are here" marker was invisible.
     * `lg:[&#38;>*:first-child]:order-2`: the `&` was HTML-escaped in the
       markup, so the browser looked for a class Tailwind had generated under
       the entity spelling and the alternating-row layout never flipped.
     * `font-District`: a typo for `font-display`, so that heading fell back to
       the body face.
9. Heading levels that skip a rank -> the next rank down. A screen-reader user
   navigating by heading hears the outline as a tree; `/map/` jumped h1 -> h3
   and `/plan/how-many-days/` jumped h2 -> h4, so in both cases a whole level
   of the outline was missing. Only the tag changes -- every heading is styled
   with utility classes, so nothing moves visually.

   `/plan/how-many-days/` needed one structural fix first: the five trip-length
   comparison cards were titled with a styled `<div>`, so the `<h4>` labels
   inside each card had no parent heading and the whole comparison was invisible
   to anyone navigating by heading. Promoting the card titles to `<h3>` gives
   the section a real outline instead of just a valid one.
10. The eight `/things-to-do-near/<town>/` pages gain a mutual link with the
   matching `/towns/<town>/things-to-do/` page. Every one of the eight had zero
   inbound links from anywhere in the site -- no nav entry, no in-content link --
   so they were orphans that only the sitemap knew about, while competing with
   the town pages for the same searches. Text overlap between each pair is under
   3.5%, so the content is genuinely different (the town page covers the town,
   the near page covers the day-trip radius); the fix is to make that difference
   explicit and crawlable rather than to merge them.
11. The `/qld/bundaberg-coast/` trail loses its self-referential "Queensland"
   crumb. There is no `/qld/` section for it to point at.
12. The Leaflet popup's "Read the guide" link moves off `#C68B3C`, which is
   2.93:1 on the popup's white background.
13. Six outbound links that no longer resolve get repointed, and the anchor text
   or card copy that named the old destination gets corrected with them. Two of
   the six were dead hosts, not dead pages: `flagstaffhill.com` has no DNS record
   (only `www.` does) and `traffic.vicroads.vic.gov.au` has none at all. The three
   Swellnet links used a `/reports/` path family that does not exist anywhere in
   Swellnet's own sitemap; the replacements are taken verbatim from it. The
   BeachSafe deep link hard-404s. See `LINK_FIXES` for what each became and why.
14. Emoji in the JSON-LD `name`, `description`, FAQ answers and itinerary step
   names, on the 8 pages that still had them, so the structured data agrees with
   the (already de-emojified) `<title>` and meta description.
15. The gold itinerary card's "Recommended" chip stops tinting its own
   background lighter under white text (3.79:1) and becomes an opaque white chip
   with dark-gold text (6.28:1).
"""

from __future__ import annotations

import glob
import html
import json
import os
import re

CDN_WIDTHS = [320, 480, 640, 768, 1024, 1280, 1600, 1920]
IMG_RE = re.compile(r"<img\b[^>]*>")
ATTR_RE = re.compile(r'([a-zA-Z-]+)="([^"]*)"')

# Slot-width hints, matched against the <img> class attribute in order. The
# recovered markup is Tailwind, so the class list states the layout.
SIZE_HINTS = [
    # Full-bleed hero behind the page title.
    (re.compile(r"absolute inset-0"), "100vw", 1920),
    # Editorial image inside the 1280px content column.
    (re.compile(r"\bw-full\b"), "(min-width: 1280px) 1216px, 100vw", 1280),
    # Small card thumbnails in grids.
    (re.compile(r"\bh-(?:32|40|48|56)\b"), "(min-width: 1024px) 384px, (min-width: 640px) 50vw, 100vw", 640),
]
DEFAULT_SIZES = ("(min-width: 1280px) 1216px, 100vw", 1280)


def cdn_url(src: str, width: int, height: int | None, fit: str = "cover", quality: int = 72) -> str:
    parts = [f"url={src}", f"w={width}"]
    if height:
        parts.append(f"h={height}")
    parts += [f"fit={fit}", "fm=webp", f"q={quality}"]
    return "/.netlify/images?" + "&amp;".join(parts)


def rewrite_img(tag: str, dims: dict) -> tuple[str, bool, bool]:
    attrs = dict(ATTR_RE.findall(tag))
    src = attrs.get("src", "")
    meta = dims.get(src)
    if not meta:
        return tag, False, False

    real_w, real_h = meta["width"], meta["height"]
    aspect = real_w / real_h
    classes = attrs.get("class", "")

    sizes, slot = DEFAULT_SIZES
    for pattern, hint_sizes, hint_slot in SIZE_HINTS:
        if pattern.search(classes):
            sizes, slot = hint_sizes, hint_slot
            break

    fixed_dims = False
    declared_w, declared_h = attrs.get("width"), attrs.get("height")
    if declared_w and declared_h:
        declared_aspect = int(declared_w) / int(declared_h)
        if abs(declared_aspect - aspect) > 0.02:
            fixed_dims = True
    else:
        fixed_dims = True
    attrs["width"] = str(real_w)
    attrs["height"] = str(real_h)

    ceiling = min(slot * 2, real_w)
    widths = sorted({w for w in CDN_WIDTHS if w <= ceiling} | {min(slot, real_w)})
    attrs["src"] = cdn_url(src, min(slot, real_w), round(min(slot, real_w) / aspect))
    attrs["srcset"] = ", ".join(
        f"{cdn_url(src, w, round(w / aspect))} {w}w" for w in widths
    )
    attrs["sizes"] = sizes

    # `fetchpriority="auto"` is the default and only adds bytes; drop it. Keep
    # the explicit "high" on the hero, which is doing real work for LCP.
    if attrs.get("fetchpriority") == "auto":
        attrs.pop("fetchpriority")
    if attrs.get("loading") != "eager":
        attrs["loading"] = "lazy"
    attrs.setdefault("decoding", "async")

    order = ["src", "srcset", "sizes", "alt", "width", "height", "class",
             "loading", "decoding", "fetchpriority"]
    rendered = []
    for key in order:
        if key in attrs:
            rendered.append(f'{key}="{attrs.pop(key)}"')
    for key, value in attrs.items():
        rendered.append(f'{key}="{value}"')
    return "<img " + " ".join(rendered) + ">", True, fixed_dims


# Leaflet was loaded from unpkg.com: a render-blocking stylesheet in <head> and
# a 147KB script in the body, both unpinned. Self-hosting removes a third-party
# origin from the critical path and removes the question of what a compromised
# CDN could execute on the site, which SRI can only partly answer (it cannot
# cover the tile images the script fetches at runtime).
VENDORED = {
    "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js": "/vendor/leaflet/leaflet.js",
    "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css": "/vendor/leaflet/leaflet.css",
}


def vendor_thirdparty(body: str) -> tuple[str, int]:
    count = 0
    for remote, local in VENDORED.items():
        if remote in body:
            count += body.count(remote)
            body = body.replace(remote, local)
    # `crossorigin` is meaningless now that the file is same-origin, and it
    # would make the request anonymous for no reason.
    body = re.sub(
        r'(<(?:script|link)\b[^>]*/vendor/leaflet/[^>]*?)\s+crossorigin="[^"]*"',
        r"\1",
        body,
    )
    return body, count


# Elements that put white text on `cliff-400`. Shifting the pair one step down
# the ramp (`400 -> 500`, hover `500 -> 600`) takes white-on-gold from 2.93:1 to
# 5.78:1 without touching decorative uses of `cliff-400` such as `ring-cliff-400`
# and `border-cliff-400`, which carry no text.
def fix_gold_on_white_text(body: str) -> tuple[str, int]:
    count = 0

    def replace(match: re.Match) -> str:
        nonlocal count
        tag = match.group(0)
        if "text-foam" not in tag or "bg-cliff-400" not in tag:
            return tag
        count += 1
        tag = re.sub(r"\bhover:bg-cliff-500\b", "hover:bg-cliff-600", tag)
        return re.sub(r"(?<!hover:)(?<!focus:)(?<!group-hover:)\bbg-cliff-400\b", "bg-cliff-500", tag)

    return re.sub(r"<[a-z][^>]*\bbg-cliff-400\b[^>]*>", replace, body), count


def enable_netlify_forms(body: str) -> tuple[str, int]:
    """
    Netlify registers a form only if the deployed HTML carries the attribute.
    The recovered markup already had the `form-name` hidden input and a
    `bot-field` honeypot, so this is the one missing piece.
    """
    count = 0

    def replace(match: re.Match) -> str:
        nonlocal count
        tag = match.group(0)
        if "data-netlify" in tag:
            return tag
        count += 1
        return (
            tag[:-1].rstrip()
            + ' data-netlify="true" netlify-honeypot="bot-field">'
        )

    return re.sub(r"<form\b[^>]*>", replace, body), count


def fix_focus_rings(body: str) -> tuple[str, int]:
    count = len(re.findall(r"focus:(?:ring|border)-cliff-400\b", body))
    body = body.replace("focus:ring-cliff-400", "focus:ring-ocean-700")
    body = body.replace("focus:border-cliff-400", "focus:border-ocean-700")
    return body, count


# Tailwind v3 has no way to express "currentColor at 10% alpha" -- there is no
# channel syntax for it -- so `bg-current/10` produced no rule at all and these
# pills rendered with no background. `.tint-*` do the same job in one class,
# with a flat fallback for browsers without `color-mix()`.
TINT_HOVER = "hover:bg-current/10 hover:text-current"


def fix_uncompilable_classes(body: str) -> tuple[str, int]:
    count = 0

    def replace(match: re.Match) -> str:
        nonlocal count
        classes = match.group(1)
        if "bg-current/10" not in classes and "&#38;>" not in classes and "font-District" not in classes:
            return match.group(0)
        count += 1
        tokens = classes.split()
        out = []
        for token in tokens:
            if token == "hover:bg-current/10":
                out.append("tint-hover")
            elif token == "bg-current/10":
                out.append("tint-active")
            elif token == "hover:text-current":
                continue  # `text-current` on the element already covers it
            elif token == "font-District":
                out.append("font-display")
            else:
                out.append(token.replace("&#38;", "&"))
        return 'class="' + " ".join(dict.fromkeys(out)) + '"'

    return re.sub(r'class="([^"]*)"', replace, body), count



# The five comparison cards on /plan/how-many-days/ were titled with a styled
# `<div>`, which reads as body text to a screen reader.
CARD_TITLE_RE = re.compile(
    r'<div class="(text-foam text-h2 font-display font-extrabold leading-none)">([^<]*)</div>'
)


def promote_card_titles(body: str) -> tuple[str, int]:
    count = 0

    def replace(match: re.Match) -> str:
        nonlocal count
        count += 1
        return f'<h3 class="{match.group(1)}">{match.group(2)}</h3>'

    rewritten = CARD_TITLE_RE.sub(replace, body)
    return rewritten, count


HEADING_RE = re.compile(r"<(/?)h([1-6])\b([^>]*)>", re.I)


def fix_heading_levels(body: str) -> tuple[int, str]:
    """
    Clamp every heading to at most one rank below its predecessor. Open and
    close tags are remapped together via a stack so nesting stays valid.
    """
    fixes = 0
    previous = 0
    stack: list[tuple[int, int]] = []  # (original level, emitted level)

    def replace(match: re.Match) -> str:
        nonlocal fixes, previous
        closing, level, attrs = match.group(1), int(match.group(2)), match.group(3)
        if closing:
            while stack:
                original, emitted = stack.pop()
                if original == level:
                    return f"</h{emitted}>"
            return match.group(0)
        emitted = min(level, previous + 1) if previous else level
        if emitted != level:
            fixes += 1
        stack.append((level, emitted))
        previous = emitted
        return f"<h{emitted}{attrs}>"

    rewritten = HEADING_RE.sub(replace, body)
    return fixes, rewritten


NEAR_TOWNS = {
    "aireys-inlet": "Aireys Inlet",
    "anglesea": "Anglesea",
    "apollo-bay": "Apollo Bay",
    "lorne": "Lorne",
    "port-campbell": "Port Campbell",
    "port-fairy": "Port Fairy",
    "torquay": "Torquay",
    "warrnambool": "Warrnambool",
}

RELATED_PANEL = """ <section class="section pt-0"> <div class="container-content"> \
<div class="rounded-3xl bg-sand ring-1 ring-surf p-6 md:p-8"> \
<p class="eyebrow">Keep reading</p> \
<h2 class="mt-2 font-display text-h3 font-bold text-ocean-700">{heading}</h2> \
<p class="mt-3 text-body text-kelp max-w-2xl">{blurb}</p> \
<a href="{href}" class="btn-secondary mt-6 text-body">{cta}</a> \
</div> </div> </section>"""


def link_sibling_intent_pages(path: str, body: str) -> tuple[str, int]:
    """
    Give each thin `things-to-do-near` page an inbound link, and tell readers of
    the town page where the wider radius is covered.
    """
    if "Keep reading" in body:
        return body, 0

    town = None
    if path.startswith("/things-to-do-near/"):
        town = path.split("/")[2]
        if town not in NEAR_TOWNS:
            return body, 0
        name = NEAR_TOWNS[town]
        panel = RELATED_PANEL.format(
            heading=f"Things to do in {name} itself",
            blurb=(
                f"This page covers the day-trip radius. For the walks, beaches and "
                f"places inside {name}, the town guide goes deeper."
            ),
            href=f"/towns/{town}/things-to-do/",
            cta=f"Things to do in {name}",
        )
    elif path.startswith("/towns/") and path.endswith("/things-to-do/"):
        town = path.split("/")[2]
        if town not in NEAR_TOWNS:
            return body, 0
        name = NEAR_TOWNS[town]
        panel = RELATED_PANEL.format(
            heading=f"Widen the radius from {name}",
            blurb=(
                f"Everything above is in {name}. If you have a spare half-day, the "
                f"waterfalls, lighthouses and lookouts within driving distance are "
                f"worth the detour."
            ),
            href=f"/things-to-do-near/{town}/",
            cta=f"Things to do near {name}",
        )
    else:
        return body, 0

    return body + panel, 1


# The trail read Home / Queensland / Bundaberg Coast with "Queensland" linking to
# the page you were already on.
def collapse_dead_crumb(path: str, body: str) -> tuple[str, int]:
    if path != "/qld/bundaberg-coast/":
        return body, 0
    dead = (
        '<li> <a href="/qld/bundaberg-coast/" class="text-mist hover:text-cliff-500 '
        'no-underline">Queensland</a> </li> <li class="text-mist/50" aria-hidden="true">/</li>'
    )
    if dead not in body:
        return body, 0
    return body.replace(dead, "", 1), 1


def fix_map_popup_contrast(body: str) -> tuple[str, int]:
    count = body.count("color:#C68B3C")
    return body.replace("color:#C68B3C", "color:#8A5C1F"), count


# 13. Broken outbound links. Every destination below was probed; the replacements
#     are the only ones I could verify, and where I could not verify a deep link I
#     fell back to a host/section that does resolve rather than guess a slug.
#
#     - `flagstaffhill.com` has no DNS record at all; `www.flagstaffhill.com` does.
#     - `traffic.vicroads.vic.gov.au` has no DNS record. The VicTraffic app moved
#       under the VicRoads site, which bot-blocks path probes, so this links the
#       host root -- which does resolve -- and the anchor text drops the promise of
#       a live map it can no longer keep.
#     - `swellnet.com/reports/...` does not exist as a URL family: Swellnet's own
#       sitemap (5 indexes, 3,260 forecast URLs) has no `/reports/` path anywhere.
#       Each replacement below appears verbatim in `forecasts/sitemap.xml` or
#       `surfcams/sitemap.xml`. Bells and Torquay resolve to the Surf Coast
#       forecast because Swellnet has no per-break Bells node; Lorne resolves to
#       its surfcam, which is an exact match, so its anchor says "surfcam".
#     - `beachsafe.org.au/beach/port-campbell-beach` hard-404s (three probes).
#       BeachSafe is client-rendered with no sitemap and returns its app shell for
#       any well-shaped path, so the correct beach slug is unverifiable from here;
#       this links the site root, which does resolve.
LINK_FIXES = {
    "https://flagstaffhill.com": "https://www.flagstaffhill.com/",
    "https://traffic.vicroads.vic.gov.au/": "https://www.vicroads.vic.gov.au/",
    "https://www.swellnet.com/reports/australia/victoria/apollo-bay":
        "https://www.swellnet.com/forecasts/australia/victoria/apollo-bay",
    "https://www.swellnet.com/reports/australia/victoria/bells":
        "https://www.swellnet.com/forecasts/australia/victoria/surf-coast",
    "https://www.swellnet.com/reports/australia/victoria/lorne":
        "https://www.swellnet.com/surfcams/australia/victoria/lorne",
    "https://beachsafe.org.au/beach/port-campbell-beach": "https://beachsafe.org.au/",
}

# Anchor text, card copy and prose that named a page, a hostname or a feature the
# new destination does not have.
TEXT_FIXES = {
    "Live VicTraffic": "VicRoads traffic",
    "Live road status, current closures, traffic incidents.":
        "Road status, current closures and traffic incidents.",
    "VicTraffic (traffic.vicroads.vic.gov.au)": "VicTraffic (vicroads.vic.gov.au)",
    "Swellnet Lorne report": "Swellnet Lorne surfcam",
    "Swellnet Bells Beach": "Swellnet Surf Coast forecast",
    "BeachSafe Port Campbell page": "BeachSafe patrol and hazard information",
}


def fix_broken_links(body: str) -> tuple[str, int]:
    count = 0
    for old, new in LINK_FIXES.items():
        hits = body.count(f'href="{old}"')
        if hits:
            body = body.replace(f'href="{old}"', f'href="{new}"')
            count += hits
    for old, new in TEXT_FIXES.items():
        if old in body:
            body = body.replace(old, new)
    return body, count


# 14. Emoji and stale destination names in the JSON-LD. `extract-pages.py` strips
#     emoji from the `<title>` and the meta description, but the structured data
#     carries its own `name` and `description` and those were still shipping the
#     decorated originals on 8 pages -- so the copy Google reads from the markup
#     and the copy it reads from the schema disagreed. The WebPage `name` and
#     `description` are otherwise left alone: where they differ from the head they
#     are deliberate alternate phrasings, not stale duplicates, and a `Place` or
#     `TouristAttraction` node's `name` is the place, not the page.
#
#     The same pass applies the pass-13 text corrections to schema strings, which
#     is where the dead `traffic.vicroads.vic.gov.au` hostname also appeared, in a
#     FAQ answer.
EMOJI_RANGES = (
    (0x1F000, 0x1FAFF),  # pictographs, transport, symbols, extended-A
    (0x2600, 0x27BF),    # misc symbols and dingbats
    (0x2B00, 0x2BFF),    # arrows and geometric shapes
    (0x2190, 0x21FF),    # arrows
    (0x1F1E6, 0x1F1FF),  # regional indicators
)
EMOJI_SINGLES = {0xFE0E, 0xFE0F, 0x20E3}  # variation selectors, keycap


def strip_emoji(text: str) -> str:
    kept = [
        ch
        for ch in text
        if ord(ch) not in EMOJI_SINGLES
        and not any(lo <= ord(ch) <= hi for lo, hi in EMOJI_RANGES)
    ]
    return re.sub(r"\s{2,}", " ", "".join(kept)).strip(" \u2014-:|")


def clean_schema(node: object) -> tuple[object, int]:
    """Recursively strip emoji from, and correct destination names in, one node."""
    if isinstance(node, dict):
        fixes = 0
        out = {}
        for key, value in node.items():
            out[key], sub = clean_schema(value)
            fixes += sub
        return out, fixes
    if isinstance(node, list):
        fixes = 0
        out = []
        for value in node:
            cleaned, sub = clean_schema(value)
            out.append(cleaned)
            fixes += sub
        return out, fixes
    if isinstance(node, str):
        cleaned = strip_emoji(node)
        for old, new in TEXT_FIXES.items():
            cleaned = cleaned.replace(old, new)
        return cleaned, int(cleaned != node)
    return node, 0


# 15. The "Recommended" chip on the gold itinerary card. `bg-foam/20` is a 20%
#     white tint, so on the (already darkened) `bg-cliff-500` gold it lightens the
#     background under its own white text to 3.79:1 -- the one pair still below
#     4.5:1 once every alpha tint is composited over its real ancestor rather than
#     over white. An opaque white chip with `cliff-600` text is 6.28:1 and matches
#     the `chip-cliff` vocabulary the sibling cards already use. `backdrop-blur`
#     goes with it: there is nothing translucent left to blur.
CHIP_FIX = ('class="chip backdrop-blur bg-foam/20 text-foam"', 'class="chip bg-foam text-cliff-600"')


def fix_recommended_chip(body: str) -> tuple[str, int]:
    old, new = CHIP_FIX
    return body.replace(old, new), body.count(old)


def main() -> int:
    with open("src/data/images.json", encoding="utf-8") as fh:
        dims = json.load(fh)

    totals = {"pages": 0, "imgs": 0, "cdn": 0, "dims": 0, "vendored": 0, "share": 0, "gold": 0, "forms": 0, "rings": 0, "classes": 0, "headings": 0, "titles": 0, "related": 0, "crumbs": 0, "popups": 0, "links": 0, "schema": 0, "chips": 0}
    for path in sorted(glob.glob("src/data/pages/*.json")):
        with open(path, encoding="utf-8") as fh:
            page = json.load(fh)
        body = page["body"]
        already_routed = "/.netlify/images?" in body

        def replace(match: re.Match) -> str:
            tag, routed, fixed = rewrite_img(match.group(0), dims)
            totals["imgs"] += 1
            totals["cdn"] += int(routed)
            totals["dims"] += int(fixed)
            return tag

        if not already_routed:
            body = IMG_RE.sub(replace, body)
        body, vendored = vendor_thirdparty(body)
        totals["vendored"] += vendored

        body, gold = fix_gold_on_white_text(body)
        totals["gold"] += gold

        body, forms = enable_netlify_forms(body)
        totals["forms"] += forms

        body, rings = fix_focus_rings(body)
        totals["rings"] += rings

        body, classes = fix_uncompilable_classes(body)
        totals["classes"] += classes

        body, titles = promote_card_titles(body)
        totals["titles"] += titles

        headings, body = fix_heading_levels(body)
        totals["headings"] += headings

        body, related = link_sibling_intent_pages(page["path"], body)
        totals["related"] += related

        body, crumbs = collapse_dead_crumb(page["path"], body)
        totals["crumbs"] += crumbs

        body, popups = fix_map_popup_contrast(body)
        totals["popups"] += popups

        body, links = fix_broken_links(body)
        totals["links"] += links

        body, chips = fix_recommended_chip(body)
        totals["chips"] += chips

        schema, schema_fixes = clean_schema(page.get("schema", []))
        totals["schema"] += schema_fixes
        schema_changed = schema_fixes > 0
        page["schema"] = schema

        share = page.get("image", "")
        share_path = share.replace("https://greatoceanroad.com.au", "")
        share_meta = dims.get(share_path)
        share_changed = False
        if share_meta:
            if (
                page.get("imageWidth") != str(share_meta["width"])
                or page.get("imageHeight") != str(share_meta["height"])
            ):
                totals["share"] += 1
                share_changed = True
            page["imageWidth"] = str(share_meta["width"])
            page["imageHeight"] = str(share_meta["height"])

        if body != page["body"] or share_changed or schema_changed:
            page["body"] = body
            with open(path, "w", encoding="utf-8") as fh:
                json.dump(page, fh, ensure_ascii=False, indent=2)
                fh.write("\n")
            totals["pages"] += 1

    print(f"rewrote {totals['pages']} pages: {totals['cdn']}/{totals['imgs']} images "
          f"routed through the Image CDN, {totals['dims']} wrong width/height pairs "
          f"corrected, {totals['vendored']} third-party subresources self-hosted, "
          f"{totals['share']} og:image dimension pairs corrected, "
          f"{totals['gold']} white-on-gold elements moved to a readable shade, "
          f"{totals['forms']} form(s) registered with Netlify, "
          f"{totals['rings']} low-contrast focus rings darkened, "
          f"{totals['classes']} elements carrying a class Tailwind could not compile, "
          f"{totals['titles']} card titles promoted to real headings, "
          f"{totals['headings']} headings that skipped an outline level, "
          f"{totals['related']} orphan/competing pages cross-linked, "
          f"{totals['crumbs']} dead breadcrumb(s) collapsed, "
          f"{totals['popups']} low-contrast map popup link(s) darkened, "
          f"{totals['links']} broken outbound link(s) repointed, "
          f"{totals['schema']} JSON-LD strings cleaned, "
          f"{totals['chips']} low-contrast chip(s) inverted")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
