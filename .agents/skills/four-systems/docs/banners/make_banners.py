#!/usr/bin/env python3
"""Render the level banners: flat colour, heavy grotesque, three short lines.

    python3 make_banners.py

Needs Archivo Black beside this file. Fetch it once (SIL OFL, free to embed):

    curl -s "https://fonts.googleapis.com/css2?family=Archivo+Black" \
      -H "User-Agent: Mozilla/5.0" \
      | grep -o 'https://[^)]*\\.ttf' | head -1 | xargs curl -s -o ArchivoBlack.ttf

Change LINES or the colours freely. Backgrounds are darkened automatically until
the sage type clears 4:1, so a new colour can never quietly become unreadable.
"""
import colorsys
import pathlib
from PIL import Image, ImageDraw, ImageFont

HERE = pathlib.Path(__file__).parent
FONT = HERE / 'ArchivoBlack.ttf'
SAGE = '#C3CFBC'
W, H, S = 1152, 630, 3          # S = supersample factor, for clean edges

BANNERS = [
    ('00-hero',    '#1E2D4D', 'FOUR SYSTEMS',       ['Four systems.', 'One page.', 'One switch.']),
    ('01-website', '#C8492F', 'LEVEL 1 · WEBSITE',  ['Build the site.', 'One idea', 'per screen.']),
    ('02-system',  '#34548F', 'LEVEL 2 · SYSTEM',   ['Every token.', 'Measured.', 'Never guessed.']),
    ('03-graphics', '#4E6B3E', 'LEVEL 3 · GRAPHICS', ['Every asset.', 'One cast.', 'One world.']),
    ('04-copy',    '#B08616', 'LEVEL 4 · COPY',     ['Every line.', 'Rewritten.', 'Live.']),
]


def lum(h):
    h = h.lstrip('#')
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    c = [x / 12.92 if x <= 0.03928 else ((x + 0.055) / 1.055) ** 2.4 for x in c]
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]


def ratio(a, b):
    la, lb = lum(a), lum(b)
    return (max(la, lb) + 0.05) / (min(la, lb) + 0.05)


def darken_until(hex_bg, target=4.0):
    """Keep the hue, drop the lightness until the type clears `target`."""
    h = hex_bg.lstrip('#')
    r, g, b = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    hh, ll, ss = colorsys.rgb_to_hls(r, g, b)
    cand = hex_bg
    for _ in range(60):
        cand = '#%02X%02X%02X' % tuple(round(c * 255) for c in colorsys.hls_to_rgb(hh, ll, ss))
        if ratio(SAGE, cand) >= target:
            break
        ll = max(0.02, ll - 0.012)
    return cand, ratio(SAGE, cand)


if __name__ == '__main__':
    if not FONT.exists():
        raise SystemExit(f'missing {FONT} — see the docstring for the one-line fetch')

    for slug, base, tag, lines in BANNERS:
        bg, cr = darken_until(base)
        im = Image.new('RGBA', (W * S, H * S), (0, 0, 0, 0))
        d = ImageDraw.Draw(im)
        d.rounded_rectangle([0, 0, W * S - 1, H * S - 1], radius=22 * S, fill=bg)

        pad = int(W * S * 0.072)
        d.text((pad, int(H * S * 0.085)), tag,
               font=ImageFont.truetype(str(FONT), int(23 * S)), fill=SAGE)

        size = int(118 * S)
        while size > 40:
            f = ImageFont.truetype(str(FONT), size)
            if max(d.textlength(l, font=f) for l in lines) <= W * S - pad * 2:
                break
            size -= 2 * S

        y = int(H * S * 0.30)
        for l in lines:
            d.text((pad, y), l, font=f, fill=SAGE)
            y += int(size * 0.98)

        im.resize((W, H), Image.LANCZOS).save(HERE / f'banner-{slug}.png')
        print(f'{slug:12} {base} -> {bg}  contrast {cr:.2f}:1  type {size // S}px')
