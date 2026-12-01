#!/usr/bin/env python3
"""Project Ironhearth - landmark props for the v0.22 remap. 1x authored, drawn 2x in game.
Run: python3 scripts/art/gen_remap.py [--preview]

Ironhearth: the Forge Row waterwheel on the Emberrun, dock pilings, barracks banner.
"""
import os, sys, math
sys.path.insert(0, os.path.dirname(__file__))
from gen_gatewall import C, hx, shade, INK
from PIL import Image

WOOD = hx('#6a4228'); WOOD_D = hx('#3b2418'); WOOD_L = hx('#8c5a34')
IRON = hx('#4a4f5c'); IRON_L = hx('#7a8090')
STONE = hx('#7d7a70'); STONE_D = hx('#55524a'); STONE_L = hx('#a29e92')
WATER = hx('#5a8fc0'); FOAM = hx('#dcecff')


def waterwheel():
    """An undershot wheel on a stone pier: paddles, iron hub, a little white water at its foot."""
    W, H = 34, 38
    c = C(W, H)
    cx, cy, R = 17, 17, 14
    # pier behind
    c.box(2, 24, 30, 13, STONE); c.r(2, 24, 30, 1, STONE_L)
    for x in range(4, 30, 6): c.r(x, 28, 4, 1, STONE_D); c.r(x + 3, 32, 4, 1, STONE_D)
    # rim
    for a in range(0, 360, 4):
        r = math.radians(a)
        for rr in (R, R - 1):
            c.p(round(cx + math.cos(r) * rr), round(cy + math.sin(r) * rr), WOOD_D if rr == R else WOOD)
    # spokes + paddles
    for k in range(8):
        a = math.radians(k * 45 + 10)
        for t in range(2, R):
            c.p(round(cx + math.cos(a) * t), round(cy + math.sin(a) * t), WOOD_L if t % 3 else WOOD)
        px, py = cx + math.cos(a) * (R + 1), cy + math.sin(a) * (R + 1)
        for d in (-1, 0, 1):
            c.p(round(px - math.sin(a) * d), round(py + math.cos(a) * d), WOOD_L)
            c.p(round(px - math.sin(a) * d + math.cos(a)), round(py + math.cos(a) * d + math.sin(a)), WOOD_D)
    c.e(cx - 3, cy - 3, cx + 3, cy + 3, IRON); c.p(cx - 1, cy - 1, IRON_L); c.p(cx, cy, IRON_L)
    # water churning at the foot
    c.r(4, 33, 26, 4, WATER)
    for x in range(5, 29, 3): c.p(x, 33, FOAM); c.p(x + 1, 34, FOAM)
    return c.outline()


def pilings():
    """Dock pilings with a mooring rope, for Smoke Alley's wharf."""
    W, H = 30, 20
    c = C(W, H)
    for x in (2, 13, 24):
        c.box(x, 4, 4, 15, WOOD); c.r(x, 4, 4, 1, WOOD_L); c.r(x, 15, 4, 1, hx('#2f4a3a'))
    for x in range(5, 25): c.p(x, 7 + (1 if 9 < x < 20 else 0), hx('#c9b07a'))
    return c.outline()


def banner():
    """A tall Open Hearth banner on a pole (ember on slate), for the Gatewall barracks."""
    W, H = 14, 34
    c = C(W, H)
    c.r(6, 0, 2, 34, IRON); c.r(6, 0, 1, 34, IRON_L)
    c.r(8, 3, 6, 16, hx('#2f3a52')); c.r(8, 3, 6, 1, hx('#4a5878'))
    c.r(10, 8, 3, 4, hx('#ff8a3b')); c.p(11, 7, hx('#ffd27a')); c.r(9, 18, 2, 2, hx('#2f3a52')); c.r(12, 18, 2, 2, hx('#2f3a52'))
    return c.outline()


ART = {'ih_waterwheel.png': waterwheel, 'ih_pilings.png': pilings, 'ih_banner.png': banner}


def gen_all():
    for name, fn in ART.items(): fn().save('props', name)


def preview():
    ims = [fn().im for fn in ART.values()]
    W = sum(i.width for i in ims) + 10 * len(ims); H = max(i.height for i in ims)
    out = Image.new('RGBA', (W, H), (70, 70, 80, 255)); x = 0
    for i in ims: out.paste(i, (x, H - i.height), i); x += i.width + 10
    out.resize((W * 4, H * 4), Image.NEAREST).save('/tmp/remap_preview.png')


if __name__ == '__main__':
    gen_all()
    if '--preview' in sys.argv: preview()
    print('remap art written')
