#!/usr/bin/env python3
"""
Reads the intrinsic size of every image in `public/images` into
`src/data/images.json`.

Two things need this: `CdnImage` must not ask the Image CDN to upscale past the
source width, and the recovered page HTML declared `width`/`height` attributes
that disagreed with the real file on 756 <img> tags — which causes the layout
shift the attributes exist to prevent. `scripts/fix-image-attrs.py` rewrites
those from this file.
"""

from __future__ import annotations

import json
import os
import struct
import sys


def webp_size(data: bytes) -> tuple[int, int] | None:
    if data[:4] != b"RIFF" or data[8:12] != b"WEBP":
        return None
    chunk = data[12:16]
    if chunk == b"VP8 ":
        # Lossy: 3-byte frame tag, 3-byte start code, then 16-bit w/h (14 bits used).
        w, h = struct.unpack("<HH", data[26:30])
        return w & 0x3FFF, h & 0x3FFF
    if chunk == b"VP8L":
        bits = struct.unpack("<I", data[21:25])[0]
        return (bits & 0x3FFF) + 1, ((bits >> 14) & 0x3FFF) + 1
    if chunk == b"VP8X":
        w = int.from_bytes(data[24:27], "little") + 1
        h = int.from_bytes(data[27:30], "little") + 1
        return w, h
    return None


def png_size(data: bytes) -> tuple[int, int] | None:
    if data[:8] != b"\x89PNG\r\n\x1a\n":
        return None
    return struct.unpack(">II", data[16:24])


def jpeg_size(data: bytes) -> tuple[int, int] | None:
    if data[:2] != b"\xff\xd8":
        return None
    i = 2
    while i < len(data) - 9:
        if data[i] != 0xFF:
            i += 1
            continue
        marker = data[i + 1]
        if 0xC0 <= marker <= 0xCF and marker not in (0xC4, 0xC8, 0xCC):
            h, w = struct.unpack(">HH", data[i + 5 : i + 9])
            return w, h
        i += 2 + struct.unpack(">H", data[i + 2 : i + 4])[0]
    return None


def main() -> int:
    root = "public/images"
    out = {}
    for name in sorted(os.listdir(root)):
        path = os.path.join(root, name)
        if not os.path.isfile(path):
            continue
        with open(path, "rb") as fh:
            data = fh.read(1 << 16)
        size = webp_size(data) or png_size(data) or jpeg_size(data)
        if not size:
            print(f"  ! could not read dimensions for {name}", file=sys.stderr)
            continue
        out[f"/images/{name}"] = {
            "width": size[0],
            "height": size[1],
            "bytes": os.path.getsize(path),
        }

    os.makedirs("src/data", exist_ok=True)
    with open("src/data/images.json", "w", encoding="utf-8") as fh:
        json.dump(out, fh, indent=2, sort_keys=True)
        fh.write("\n")
    total = sum(v["bytes"] for v in out.values())
    print(f"{len(out)} images, {total / 1e6:.1f}MB total")
    heaviest = sorted(out.items(), key=lambda kv: -kv[1]["bytes"])[:6]
    for path, meta in heaviest:
        print(f"  {meta['bytes'] / 1e6:5.2f}MB  {meta['width']}x{meta['height']}  {path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
