#!/usr/bin/env python3
"""Per-theme favicons and app icons (PLAN.md §23) -> dist/favicons/

One SVG template, filled from each theme's resolved tokens: the title-bar
colour as the tile, the accent as a framed window mark, the radius from
--radius. Writes, per theme:
  <slug>.svg               favicon (rel="icon" type="image/svg+xml")
  <slug>-maskable.svg      full-bleed tile, mark inside the 80% safe zone
  <slug>-180.png           apple-touch-icon
  <slug>-192.png, -512.png PWA manifest icons
  <slug>-maskable-512.png  PWA "maskable" icon
PNGs need librsvg (`rsvg-convert`); without it only the SVGs are written.

Usage: python3 scripts/build_favicons.py [slug ...]   (default: every theme)
"""
import math
import re
import struct
import subprocess
import sys
import tempfile
import zlib
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from build_emails import palette, ink_on, contrast  # noqa: E402
from build_manifest import parse_color  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "dist" / "favicons"


def tile_radius(radius):
    """--radius (px/rem/em) mapped onto a 64-unit tile, 4..22."""
    m = re.match(r"([\d.]+)(px|rem|em)?", radius or "")
    px = float(m.group(1)) * (16 if m and m.group(2) in ("rem", "em") else 1) if m else 4
    return max(4, min(22, round(px * 2)))


def svg(p, maskable=False):
    bg = p["bar"]
    mark = p["accent"] if contrast(p["accent"], bg) >= 3 else ink_on(bg, p["on_bar"])
    dot = p["on_bar"]
    r = tile_radius(p["radius"])
    tile = (f'<rect width="64" height="64" fill="{bg}"/>' if maskable
            else f'<rect width="64" height="64" rx="{r}" fill="{bg}"/>')
    s = 0.8 if maskable else 1.0  # maskable: keep the mark in the safe zone
    inner = max(2, round(r * 0.45))
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">{tile}'
            f'<g transform="translate({32 - 32 * s} {32 - 32 * s}) scale({s})">'
            f'<rect x="13" y="15" width="38" height="34" rx="{inner}" fill="none" stroke="{mark}" stroke-width="5"/>'
            f'<rect x="13" y="15" width="38" height="9" rx="{inner}" fill="{mark}"/>'
            f'<circle cx="24" cy="37" r="4.5" fill="{dot}"/>'
            f'<rect x="32" y="34" width="12" height="6" rx="2" fill="{dot}"/></g></svg>\n')


def _rgb(hex_color):
    c = parse_color(hex_color) or (0, 0, 0, 1.0)
    return (int(round(c[0])), int(round(c[1])), int(round(c[2])))


def _blend(bg_rgba, fg_rgb, cov):
    if cov <= 0.0:
        return bg_rgba
    if cov >= 1.0:
        return (fg_rgb[0], fg_rgb[1], fg_rgb[2], 255)
    inv = 1.0 - cov
    return (
        int(fg_rgb[0] * cov + bg_rgba[0] * inv + 0.5),
        int(fg_rgb[1] * cov + bg_rgba[1] * inv + 0.5),
        int(fg_rgb[2] * cov + bg_rgba[2] * inv + 0.5),
        255,
    )


def _rrect_sdf(px, py, x0, y0, x1, y1, r):
    if (x0 + r <= px <= x1 - r) or (y0 + r <= py <= y1 - r):
        dx = max(x0 - px, 0.0, px - x1)
        dy = max(y0 - py, 0.0, py - y1)
        if dx == 0.0 and dy == 0.0:
            return -min(px - x0, x1 - px, py - y0, y1 - py)
    cx = min(max(px, x0 + r), x1 - r)
    cy = min(max(py, y0 + r), y1 - r)
    return math.hypot(px - cx, py - cy) - r


def _png_chunk(tag, data):
    return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)


def render_png(p, dest, size, maskable=False):
    """Deterministic zero-dependency RGBA PNG rasterizer matching svg(p, maskable)."""
    bg = _rgb(p["bar"])
    mark = _rgb(p["accent"] if contrast(p["accent"], p["bar"]) >= 3 else ink_on(p["bar"], p["on_bar"]))
    dot = _rgb(p["on_bar"])
    r_tile = tile_radius(p["radius"])

    stride = 1 + size * 4
    buf = bytearray(stride * size)
    scale = size / 64.0
    bg_px = bytes((bg[0], bg[1], bg[2], 255))
    tr_px = b"\x00\x00\x00\x00"
    mk_px = bytes((mark[0], mark[1], mark[2], 255))
    dt_px = bytes((dot[0], dot[1], dot[2], 255))
    bg_row = b"\x00" + bg_px * size
    for y in range(size):
        off = y * stride
        buf[off:off + stride] = bg_row

    if not maskable and r_tile > 0:
        rt = r_tile * scale
        ilim = min(size // 2, int(math.ceil(rt)) + 2)
        rows = list(range(ilim)) + list(range(size - ilim, size))
        cols = list(range(ilim)) + list(range(size - ilim, size))
        for y in rows:
            py = y + 0.5
            row_off = y * stride + 1
            for x in cols:
                d = _rrect_sdf(x + 0.5, py, 0.0, 0.0, float(size), float(size), rt)
                if d >= 0.5:
                    buf[row_off + x * 4:row_off + x * 4 + 4] = tr_px
                elif d > -0.5:
                    buf[row_off + x * 4 + 3] = int((0.5 - d) * 255 + 0.5)

    s = 0.8 if maskable else 1.0
    ox = (32.0 - 32.0 * s) * scale
    sc = scale * s
    inner = max(2, round(r_tile * 0.45))

    def to_px(vx, vy):
        return ox + vx * sc, ox + vy * sc

    def fill_rrect(vx, vy, vw, vh, vr, color, px_rgba):
        x0, y0 = to_px(vx, vy)
        x1, y1 = to_px(vx + vw, vy + vh)
        rad = min(vr * sc, (x1 - x0) / 2.0, (y1 - y0) / 2.0)
        iy0 = max(0, int(math.floor(y0 - 0.5)))
        iy1 = min(size, int(math.ceil(y1 + 0.5)))
        ix_in0 = int(math.ceil(x0 + 0.5))
        ix_in1 = int(math.floor(x1 - 0.5))
        ix0 = max(0, int(math.floor(x0 - 0.5)))
        ix1 = min(size, int(math.ceil(x1 + 0.5)))
        for y in range(iy0, iy1):
            py = y + 0.5
            row_off = y * stride + 1
            if (y0 + rad <= py <= y1 - rad) and (y0 + 0.5 <= py <= y1 - 0.5) and ix_in1 > ix_in0:
                buf[row_off + ix_in0 * 4:row_off + ix_in1 * 4] = px_rgba * (ix_in1 - ix_in0)
                xs = list(range(ix0, ix_in0)) + list(range(ix_in1, ix1))
            elif (y0 + 0.5 <= py <= y1 - 0.5) and ix_in1 - ix_in0 > int(rad * 2 + 4):
                mid0 = int(math.ceil(x0 + rad))
                mid1 = int(math.floor(x1 - rad))
                if mid1 > mid0:
                    buf[row_off + mid0 * 4:row_off + mid1 * 4] = px_rgba * (mid1 - mid0)
                    xs = list(range(ix0, mid0)) + list(range(mid1, ix1))
                else:
                    xs = range(ix0, ix1)
            else:
                xs = range(ix0, ix1)
            for x in xs:
                d = _rrect_sdf(x + 0.5, py, x0, y0, x1, y1, rad)
                if d <= -0.5:
                    buf[row_off + x * 4:row_off + x * 4 + 4] = px_rgba
                elif d < 0.5:
                    idx = row_off + x * 4
                    buf[idx:idx + 4] = bytes(_blend((buf[idx], buf[idx + 1], buf[idx + 2], 255), color, 0.5 - d))

    # Stroked outer frame (x=13,y=15,w=38,h=34,stroke=5) + header + pill + circle
    fill_rrect(10.5, 12.5, 43.0, 39.0, inner + 2.5, mark, mk_px)
    fill_rrect(15.5, 17.5, 33.0, 29.0, max(0.0, inner - 2.5), bg, bg_px)
    fill_rrect(13.0, 15.0, 38.0, 9.0, inner, mark, mk_px)
    fill_rrect(32.0, 34.0, 12.0, 6.0, 2.0, dot, dt_px)

    cx, cy = to_px(24.0, 37.0)
    cr = 4.5 * sc
    for y in range(max(0, int(math.floor(cy - cr - 1))), min(size, int(math.ceil(cy + cr + 1)))):
        py = y + 0.5
        row_off = y * stride + 1
        for x in range(max(0, int(math.floor(cx - cr - 1))), min(size, int(math.ceil(cx + cr + 1)))):
            d = math.hypot(x + 0.5 - cx, py - cy) - cr
            if d <= -0.5:
                buf[row_off + x * 4:row_off + x * 4 + 4] = dt_px
            elif d < 0.5:
                idx = row_off + x * 4
                buf[idx:idx + 4] = bytes(_blend((buf[idx], buf[idx + 1], buf[idx + 2], 255), dot, 0.5 - d))

    ihdr = struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0)
    idat = zlib.compress(bytes(buf), 6)
    Path(dest).write_bytes(b"\x89PNG\r\n\x1a\n" + _png_chunk(b"IHDR", ihdr) + _png_chunk(b"IDAT", idat) + _png_chunk(b"IEND", b""))


def main(slugs, prune=False):
    OUT.mkdir(parents=True, exist_ok=True)
    if prune:
        keep = set()
        for slug in slugs:
            keep.add(f"{slug}.svg")
            keep.add(f"{slug}-maskable.svg")
            keep.add(f"{slug}-maskable-512.png")
            for size in (180, 192, 512):
                keep.add(f"{slug}-{size}.png")
        for entry in OUT.iterdir():
            if entry.is_file() and entry.name not in keep:
                entry.unlink()
    for slug in slugs:
        try:
            p = palette(slug)
        except ValueError as exc:
            raise SystemExit(str(exc))
        fav, mask = OUT / f"{slug}.svg", OUT / f"{slug}-maskable.svg"
        fav.write_text(svg(p))
        mask.write_text(svg(p, maskable=True))
        for size in (180, 192, 512):
            render_png(p, OUT / f"{slug}-{size}.png", size, maskable=False)
        render_png(p, OUT / f"{slug}-maskable-512.png", 512, maskable=True)
    print(f"built dist/favicons for {len(slugs)} theme(s) (SVG + PNG)")


if __name__ == "__main__":
    if sys.argv[1:] == ["--test"]:
        assert tile_radius("0") == 4 and tile_radius("0.5rem") == 16 and tile_radius("40px") == 22
        p = palette("blue-future")
        out = svg(p)
        assert out.startswith("<svg") and "var(" not in out and 'rx="' in out
        assert 'scale(0.8)' in svg(p, maskable=True)
        with tempfile.TemporaryDirectory() as tmp:
            png_path = Path(tmp) / "test-180.png"
            render_png(p, png_path, 180, maskable=False)
            raw = png_path.read_bytes()
            assert raw[:8] == b"\x89PNG\r\n\x1a\n"
            assert struct.unpack(">II", raw[16:24]) == (180, 180)
        print("ok"); sys.exit()
    arg_slugs = sys.argv[1:]
    main(arg_slugs or sorted(p.parent.name for p in (ROOT / "themes").glob("*/theme.css")), prune=not arg_slugs)
