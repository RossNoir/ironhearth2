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


LEAF = hx('#2f5d34'); LEAF_D = hx('#1e3f24'); LEAF_L = hx('#4a7d45'); BARK = hx('#5a3e2a'); BARK_D = hx('#3a281c'); BARK_L = hx('#7a5a3e')
MOSS = hx('#6b8a3a'); RUNE = hx('#ffd27a')


def hollow_tree():
    """The Old Hollow Tree: a vast oak, trunk split by a doorway-sized hollow with a lantern glow inside."""
    W, H = 66, 76
    c = C(W, H)
    import random as _r; R = _r.Random(7)
    # canopy: big overlapping lobes
    for (cx, cy, r) in [(33, 22, 22), (16, 28, 15), (50, 28, 15), (24, 12, 13), (44, 13, 13), (33, 34, 16)]:
        c.e(cx - r, cy - r, cx + r, cy + r, LEAF)
    for _ in range(260):
        x, y = R.randint(4, 62), R.randint(2, 48)
        if c.im.getpixel((x, y))[3]: c.p(x, y, LEAF_L if R.random() < 0.5 else LEAF_D)
    # trunk + roots
    c.r(24, 40, 18, 30, BARK); c.r(24, 40, 2, 30, BARK_L); c.r(40, 40, 2, 30, BARK_D)
    for (x, w) in [(18, 8), (40, 9), (14, 6), (45, 6)]: c.r(x, 66, w, 4, BARK); c.r(x, 66, w, 1, BARK_L)
    c.r(10, 70, 46, 4, BARK_D)
    # the hollow
    c.e(27, 48, 39, 68, BARK_D); c.r(29, 58, 8, 10, hx('#1a120c')); c.e(29, 50, 37, 62, hx('#1a120c'))
    c.r(31, 57, 3, 4, RUNE); c.p(32, 56, hx('#fff3c4'))
    for x in range(24, 42, 3): c.p(x, 44 + (x % 2), MOSS)
    return c.outline()


def standing_stones():
    """A ring of old standing stones (seen side-on: five weathered menhirs, one fallen)."""
    W, H = 58, 30
    c = C(W, H)
    ST = hx('#8a8576'); ST_D = hx('#5e5a4f'); ST_L = hx('#b3ae9e')
    for (x, h, w) in [(4, 18, 7), (14, 24, 8), (26, 27, 8), (38, 22, 8), (49, 16, 6)]:
        c.r(x, H - 2 - h, w, h, ST); c.r(x, H - 2 - h, w, 1, ST_L); c.r(x, H - 2 - h, 1, h, ST_L); c.r(x + w - 1, H - 2 - h, 1, h, ST_D)
        c.p(x + 2, H - h + 3, MOSS); c.p(x + 3, H - h + 4, MOSS)
    c.r(31, 23, 3, 2, hx('#e8c25a'))
    c.r(0, H - 3, W, 3, hx('#4a6a32'))
    return c.outline()


def ruin_tower():
    """A fallen ranger watchtower: a broken stone stump, a tilted timber frame and a torn green pennant."""
    W, H = 40, 52
    c = C(W, H)
    ST = hx('#7d7a70'); ST_D = hx('#55524a'); ST_L = hx('#a29e92')
    c.box(6, 26, 22, 24, ST)
    for y in range(29, 48, 4): c.r(7, y, 20, 1, ST_D)
    c.r(6, 26, 4, 3, (0, 0, 0, 0)); c.r(20, 26, 8, 5, (0, 0, 0, 0)); c.r(24, 31, 4, 3, (0, 0, 0, 0))
    for i in range(22):   # leaning timber frame
        c.p(12 + i // 2, 26 - i, BARK); c.p(22 + i // 3, 26 - i, BARK)
    c.r(15, 12, 13, 2, BARK); c.r(17, 6, 9, 2, BARK_D)
    c.r(26, 2, 1, 10, BARK_D); c.r(27, 3, 8, 4, hx('#3f6b3a')); c.p(34, 7, hx('#3f6b3a'))
    c.r(26, 46, 12, 4, ST_D); c.r(28, 44, 5, 2, ST)
    return c.outline()


def lookout():
    """A hunter's lookout: a timber platform on four legs with a ladder and a hide roof."""
    W, H = 34, 50
    c = C(W, H)
    for x in (5, 26): c.r(x, 18, 3, 32, BARK); c.r(x, 18, 1, 32, BARK_L)
    for y in range(22, 48, 6):
        for i in range(21): c.p(8 + i, y + i // 6, BARK_D)
    c.box(2, 16, 30, 4, WOOD); c.r(4, 8, 2, 8, BARK_D); c.r(28, 8, 2, 8, BARK_D)
    c.r(2, 4, 30, 5, hx('#8a6a42')); c.r(2, 4, 30, 1, hx('#b08a5a')); c.r(0, 8, 34, 1, hx('#5a4028'))
    c.r(12, 20, 2, 30, BARK_L); c.r(16, 20, 2, 30, BARK_L)
    for y in range(22, 50, 4): c.r(12, y, 6, 1, BARK_D)
    return c.outline()


def windmill():
    """Bramblewick's windmill: a whitewashed tower, thatch cap, four lattice sails (one torn by the blight-wind)."""
    W, H = 52, 70
    c = C(W, H)
    PL = hx('#d9c8a2'); PL_D = hx('#b3a07a'); TH = hx('#b08a4a'); TH_D = hx('#7a5a2e')
    for y in range(30, 68):   # tapering tower
        hw = 9 + (y - 30) * 4 // 38
        c.r(26 - hw, y, hw * 2, 1, PL); c.p(26 - hw, y, PL_D); c.p(25 + hw, y, PL_D)
    c.r(23, 56, 6, 12, hx('#5a3820')); c.r(24, 57, 4, 11, hx('#6a4228')); c.r(21, 40, 4, 4, hx('#2a1b12')); c.p(22, 41, hx('#ffd27a'))
    for i in range(9): c.r(26 - 10 - i // 2 + i, 22 + i, 20 - i * 2 + i, 1, TH if i % 2 else TH_D)
    c.r(15, 30, 22, 2, TH_D)
    import math as _m
    hub = (26, 26)
    for k, a in enumerate((35, 125, 215, 305)):
        r = _m.radians(a)
        for t in range(2, 25):
            x, y = round(hub[0] + _m.cos(r) * t), round(hub[1] + _m.sin(r) * t)
            c.p(x, y, BARK_D)
            if t > 5 and not (k == 2 and t > 16):
                for d in (2, 4):
                    c.p(round(x - _m.sin(r) * d), round(y + _m.cos(r) * d), hx('#e8dcc0') if t % 3 else BARK)
    c.e(23, 23, 29, 29, IRON); c.p(25, 25, IRON_L)
    return c.outline()


def anvil_rock():
    """Anvil Rock: the crag the Reaches are named for. A flat-topped slab with a horn to the west, a pinched waist and a
    broad scree foot; a miners' cairn and a little brass marker on top."""
    W, H = 72, 56
    c = C(W, H)
    RK = hx('#6f685c'); RK_D = hx('#4a443c'); RK_L = hx('#968d7c'); RK_DD = hx('#36312b')
    def row(y, x0, x1, base):
        for x in range(x0, x1):
            n = ((x * 73856093) ^ (y * 19349663)) % 13
            c.p(x, y, RK_L if n == 0 else RK_D if n in (3, 7, 9) else base)
    # broad foot (scree skirt)
    for y in range(42, 56):
        hw = 22 + (y - 42) * 9 // 13
        row(y, 36 - hw, 36 + hw, RK_D if y > 50 else RK)
    # pinched waist
    for y in range(26, 42):
        k = abs(y - 34)
        hw = 12 + k * k // 10
        row(y, 38 - hw, 38 + hw, RK)
        c.p(38 + hw - 1, y, RK_DD); c.p(38 + hw - 2, y, RK_D)
    # the face: a flat top slab with the horn tapering west
    for y in range(12, 26):
        row(y, 18, 66, RK)
        c.p(65, y, RK_DD); c.p(64, y, RK_D)
    for y in range(12, 25):   # the horn: a wedge tapering to a point at the west
        x0 = 2 + (15 - y) * 16 // 3 if y < 15 else 2 if y < 18 else 2 + (y - 17) * 16 // 7
        row(y, max(1, x0), 18, RK)
    c.r(12, 12, 54, 2, RK_L); c.r(14, 11, 50, 1, hx('#b3a993'))
    c.r(18, 25, 48, 1, RK_DD)
    for x in range(22, 64, 9): c.r(x, 16, 1, 7, RK_D)   # strata cracks
    for x in range(26, 52, 7): c.r(x, 31, 1, 6, RK_D)
    # cairn + brass marker on the top
    for i, (cx, cy, w) in enumerate([(44, 8, 8), (45, 5, 6), (46, 3, 4)]):
        c.r(cx, cy, w, 3, STONE if i % 2 else STONE_L); c.r(cx, cy + 2, w, 1, STONE_D)
    c.r(56, 3, 1, 8, IRON); c.r(56, 3, 5, 3, hx('#c9a24a')); c.p(57, 4, hx('#fde68a'))
    # a little snow on the lip
    for x in range(14, 62, 5): c.r(x, 11, 3, 1, hx('#e8eef4'))
    return c.outline()


def cable_car():
    """The old cable car: a rusted lattice pylon with its bull-wheel, the cable running off downhill, a car still hanging."""
    W, H = 64, 84
    c = C(W, H)
    RU = hx('#7a4a2a'); RU_D = hx('#4a2a18'); RU_L = hx('#a8683a')
    # lattice pylon: two legs narrowing to the top, cross-bracing
    for y in range(14, H - 2):
        k = (y - 14) * 7 // (H - 16)
        c.r(14 - k, y, 2, 1, RU_D); c.r(26 + k, y, 2, 1, RU_D)
    for y in range(18, H - 6, 10):
        k0, k1 = (y - 14) * 7 // (H - 16), (y + 9 - 14) * 7 // (H - 16)
        for i in range(10):
            xa = 15 - k0 + (12 + k0 + k1) * i // 10
            c.p(xa, y + i, RU); c.p(27 + k0 - (12 + k0 + k1) * i // 10, y + i, RU)
        c.r(14 - k0, y, 14 + 2 * k0, 1, RU)
    c.r(4, H - 3, 32, 3, STONE_D); c.r(6, H - 4, 28, 1, STONE)   # footing
    # head and bull-wheel
    c.r(10, 10, 22, 5, RU); c.r(10, 10, 22, 1, RU_L); c.r(10, 14, 22, 1, RU_D)
    for a in range(0, 360, 12):
        import math as _m
        c.p(21 + round(_m.cos(_m.radians(a)) * 6), 7 + round(_m.sin(_m.radians(a)) * 4), IRON)
    c.r(20, 6, 3, 3, IRON_L)
    # the cable sags away to the right; the car hangs from it
    for x in range(22, W):
        y = 4 + ((x - 22) * (x - 22)) // 70
        c.p(x, y, IRON); c.p(x, y + 1, hx('#2a2c33'))
    cx = 48; cy = 4 + ((cx - 22) ** 2) // 70
    c.r(cx, cy + 1, 1, 8, IRON)
    c.r(cx - 7, cy + 9, 15, 12, RU); c.r(cx - 7, cy + 9, 15, 1, RU_L); c.r(cx - 7, cy + 20, 15, 1, RU_D)
    c.r(cx - 5, cy + 12, 4, 4, hx('#2a2c33')); c.r(cx + 1, cy + 12, 4, 4, hx('#2a2c33'))
    c.p(cx - 4, cy + 13, hx('#5a6a7a')); c.p(cx + 2, cy + 13, hx('#5a6a7a'))
    return c.outline()


def cairns():
    """Miners' cairns: stacked stones for the ones the pit kept, a pick handle and a strip of red cloth."""
    W, H = 34, 26
    c = C(W, H)
    for bx, h in [(2, 3), (13, 4), (24, 3)]:
        y = H - 2
        for i in range(h):
            w = 9 - i * 2
            c.r(bx + i, y - 3, w, 3, STONE if i % 2 else STONE_L); c.r(bx + i, y - 1, w, 1, STONE_D)
            y -= 3
    c.r(17, 2, 1, 9, WOOD); c.r(14, 2, 7, 2, IRON); c.r(18, 4, 4, 2, hx('#b3302a')); c.p(22, 5, hx('#b3302a'))
    return c.outline()


ART = {'ih_waterwheel.png': waterwheel, 'ih_pilings.png': pilings, 'ih_banner.png': banner,
       'ww_hollowtree.png': hollow_tree, 'ww_stones.png': standing_stones, 'ww_ruintower.png': ruin_tower, 'ww_lookout.png': lookout, 'tv_windmill.png': windmill,
       'ar_anvilrock.png': anvil_rock,
       'aq_cablecar.png': cable_car, 'aq_cairns.png': cairns}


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
