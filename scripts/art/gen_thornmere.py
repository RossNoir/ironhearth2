#!/usr/bin/env python3
"""Project Ironhearth - Thornmere Vale art (v0.10). 1x authored, drawn 2x in game.
Run: python3 scripts/art/gen_thornmere.py [--preview]

Tier-1 farm valley gone wrong: warm hay-green grass, crop furrows, a mill-race river, thatch and timber,
and Meridian Grid intrusions (cold slate + cyan pylons) bleeding into it. The Seep is Fallow-green sludge.
"""
import os, sys, random
sys.path.insert(0, os.path.dirname(__file__))
from gen_gatewall import C, hx, shade, strip, roof, window, humanoid, INK, GLOW, GLOW2, CYAN, CYAN2, SKIN, OUT
from gen_town import walls, door, sign, ROOFS
from gen_enemies import wolf, boar
from PIL import Image

FALLOW = hx('#9be22e'); FALLOW2 = hx('#5f9e1a'); FALLOW3 = hx('#d4ff7a')
MERIDIAN = hx('#3a4a63'); MERIDIAN_D = hx('#24324a'); MERIDIAN_L = hx('#5a6f92')


# ------------------------------------------------------------------ TILES
def vale_grass(seed):
    rnd = random.Random(500 + seed)
    base = hx('#4a6a2e'); a = [hx('#56783a'), hx('#5f8240')]; b = [hx('#3e5a26'), hx('#36501f')]
    c = C(16, 16); c.r(0, 0, 16, 16, base)
    for _ in range(30): c.p(rnd.randrange(16), rnd.randrange(16), rnd.choice(a + b))
    for _ in range(4):
        x, y = rnd.randrange(15), rnd.randrange(1, 15)
        c.p(x, y, hx('#86a356')); c.p(x, y - 1, hx('#a3bd6a'))
    if seed % 2 == 1:
        x, y = rnd.randrange(2, 13), rnd.randrange(2, 13)
        c.p(x, y, hx('#e8d36b')); c.p(x + 1, y + 1, hx('#f6e6a2'))
    return c


def field(seed, blight=False):
    """Crop furrows running east-west; blighted variant has grey rot and thorn shoots."""
    rnd = random.Random(600 + seed + (50 if blight else 0))
    soil, soil_d = hx('#6b4a2c'), hx('#4f3520')
    crop = [hx('#c9a83a'), hx('#b8932e'), hx('#d9bf5a')] if not blight else [hx('#7d7a5a'), hx('#6a6a4a'), hx('#8a8466')]
    c = C(16, 16); c.r(0, 0, 16, 16, soil)
    for y in (3, 11):
        c.r(0, y + 3, 16, 1, soil_d)
        for x in range(0, 16, 2):
            h = rnd.choice([2, 3, 3, 4])
            col = rnd.choice(crop)
            c.r(x, y + 3 - h, 1, h, col); c.p(x, y + 3 - h, shade(col, 1.2))
    if blight:
        for _ in range(3):
            x, y = rnd.randrange(15), rnd.randrange(15)
            c.p(x, y, hx('#3a4a24')); c.p(x + 1, y, FALLOW2)
        if seed % 2: c.p(rnd.randrange(16), rnd.randrange(16), FALLOW)
    return c


def water(seed):
    rnd = random.Random(700 + seed)
    c = C(16, 16); c.r(0, 0, 16, 16, hx('#2a5a78'))
    for _ in range(26): c.p(rnd.randrange(16), rnd.randrange(16), rnd.choice([hx('#2f6585'), hx('#24506b')]))
    for _ in range(3):
        x, y = rnd.randrange(12), rnd.randrange(16)
        c.r(x, y, 4, 1, hx('#5aa0c0')); c.p(x + 1, y, hx('#9fd6ea'))
    return c


def bridge(seed):
    rnd = random.Random(800 + seed)
    c = C(16, 16); c.r(0, 0, 16, 16, hx('#2a1b12'))
    for y in range(0, 16, 4):
        col = rnd.choice([hx('#8a6440'), hx('#7d5a38'), hx('#94704a')])
        c.r(0, y, 16, 3, col); c.r(0, y, 16, 1, shade(col, 1.2))
        c.p(rnd.randrange(16), y + 1, shade(col, 0.75)); c.p(2, y + 1, hx('#4a3020')); c.p(13, y + 1, hx('#4a3020'))
    return c


def blight(seed):
    rnd = random.Random(900 + seed)
    c = C(16, 16); c.r(0, 0, 16, 16, hx('#3a372c'))
    for _ in range(46): c.p(rnd.randrange(16), rnd.randrange(16), rnd.choice([hx('#433f32'), hx('#2f2c24'), hx('#4a4636'), hx('#353a28')]))
    for _ in range(3):   # cracked crust
        x, y = rnd.randrange(12), rnd.randrange(16)
        c.r(x, y, rnd.randrange(2, 5), 1, hx('#24221c'))
    if seed % 2 == 0:
        x, y = rnd.randrange(13), rnd.randrange(13)
        c.r(x, y, 3, 2, hx('#4f6a1e')); c.p(x + 1, y, FALLOW2)
    if seed == 3: c.p(rnd.randrange(16), rnd.randrange(16), FALLOW)
    return c


# ------------------------------------------------------------------ PROPS
def pylon():
    """Meridian Grid pylon: slate lattice tower, cyan insulators, humming core."""
    W, H = 18, 46
    c = C(W, H)
    st, sd = MERIDIAN_L, MERIDIAN_D
    c.l((3, 45), (7, 6), st); c.l((14, 45), (10, 6), st); c.l((4, 45), (8, 6), sd); c.l((13, 45), (9, 6), sd)
    for y in range(12, 44, 6):
        t = (y - 6) / 39.0; lx = int(7 - 4 * t); rx = int(10 + 4 * t)
        c.l((lx, y), (rx, y + 5), sd); c.l((rx, y), (lx, y + 5), sd); c.r(lx, y, rx - lx + 1, 1, st)
    c.r(1, 6, 16, 2, st); c.r(1, 8, 16, 1, sd)                   # cross-arm
    for x in (1, 8, 15): c.r(x, 9, 2, 3, CYAN2); c.p(x, 9, CYAN)  # insulators
    c.box(6, 0, 6, 6, MERIDIAN); c.r(7, 1, 4, 4, CYAN2); c.r(8, 2, 2, 2, CYAN)   # core
    c.box(2, 44, 14, 2, hx('#4a5166'))
    return c.outline()


def barn():
    W, H = 64, 46
    c = C(W, H)
    for x in range(4, W - 4, 3):
        col = hx('#8a3a2a') if (x // 3) % 2 else hx('#7a3224')
        c.r(x, 18, 3, 26, col); c.r(x, 18, 1, 26, shade(col, 1.15))
    c.r(4, 18, W - 8, 1, hx('#efe3b8')); c.r(4, 42, W - 8, 2, hx('#4a3020'))
    # big doors with X brace
    c.r(22, 24, 20, 20, hx('#5a2820')); c.r(22, 24, 20, 1, hx('#efe3b8')); c.r(31, 24, 1, 20, hx('#efe3b8'))
    c.l((22, 24), (31, 43), hx('#efe3b8')); c.l((31, 24), (22, 43), hx('#efe3b8')); c.l((32, 24), (41, 43), hx('#efe3b8')); c.l((41, 24), (32, 43), hx('#efe3b8'))
    c.r(29, 16, 6, 6, hx('#2a1b12')); c.r(30, 17, 4, 4, hx('#c9a83a'))                       # hay loft
    roof(c, 0, 2, W, 17, hx('#6b5b4a'), hx('#544636'), hx('#3e3428')); c.r(0, 18, W, 1, hx('#2a1b12'))
    for (x, y) in [(10, 6), (11, 6), (50, 10), (51, 9)]: c.p(x, y, hx('#5f7a3a'))
    return c.outline()


def vale_inn():
    """The Millrace Inn: two-storey timber & plaster, moss-green roof, painted wheel sign."""
    W, H = 76, 50
    c = C(W, H)
    walls(c, 2, 24, W - 4, 24, plaster='#d6c4a0', timber='#5a3820', posts=[2, 24, 48, W - 5])
    window(c, 9, 29); window(c, 60, 29); window(c, 13, 6 + 14); window(c, 56, 20)
    door(c, 34, 33, 15, '#6a4228')
    c.r(30, 31, 1, 4, hx('#2a1b12')); c.box(29, 34, 3, 3, hx('#c9a24a')); c.p(30, 35, GLOW)
    c.r(46, 31, 1, 4, hx('#2a1b12')); c.box(45, 34, 3, 3, hx('#c9a24a')); c.p(46, 35, GLOW)
    roof(c, 0, 4, W, 18, *ROOFS['moss']); c.r(0, 21, W, 1, hx('#2a1b12'))
    c.r(60, 0, 7, 9, hx('#6b7389')); c.r(62, 0, 3, 1, INK)
    # wheel sign
    c.e(31, 13, 44, 26, hx('#4a3020')); c.e(33, 15, 42, 24, hx('#c9a24a')); c.r(37, 15, 1, 10, hx('#4a3020')); c.r(33, 19, 10, 1, hx('#4a3020'))
    return c.outline()


def depot():
    """Millward Depot: long brick engine shed, rail doors chained, Meridian seals & cyan bars across them."""
    W, H = 128, 68
    c = C(W, H)
    rnd = random.Random(11)
    c.r(2, 22, W - 4, 44, hx('#7a3e2c'))
    for y in range(22, 66, 3):
        off = 0 if (y // 3) % 2 else 3
        for x in range(2 - off, W - 2, 6):
            col = rnd.choice([hx('#8a4632'), hx('#7a3e2c'), hx('#6e3626'), hx('#924c36')])
            c.r(max(2, x), y, 5, 2, col)
    c.r(2, 22, W - 4, 2, hx('#4a5166')); c.r(2, 64, W - 4, 2, hx('#3a3f4f'))
    for dx in (14, 50, 86):   # three engine bays
        c.r(dx - 1, 30, 30, 36, hx('#2a1b12')); c.r(dx, 31, 28, 35, hx('#3a2418'))
        c.e(dx, 26, dx + 27, 38, hx('#2a1b12')); c.e(dx + 1, 27, dx + 26, 37, hx('#3a2418'))
        for x in range(dx + 3, dx + 27, 4): c.r(x, 33, 1, 33, hx('#2a1b12'))
        for y in (40, 50): c.r(dx, y, 28, 2, CYAN2); c.r(dx, y, 28, 1, CYAN)      # meridian bars
        c.box(dx + 11, 43, 6, 6, MERIDIAN); c.p(dx + 13, 45, CYAN); c.p(dx + 14, 45, CYAN)  # seal
    roof(c, 0, 4, W, 19, hx('#566b86'), hx('#3f5169'), hx('#2d3a4f')); c.r(0, 22, W, 1, INK)
    c.r(20, 0, 8, 10, hx('#4a5166')); c.r(100, 0, 8, 10, hx('#4a5166'))
    # painted name board
    c.box(42, 12, 44, 8, hx('#efe3b8')); c.r(44, 15, 40, 2, hx('#7a3e2c'))
    return c.outline()


def drums():
    W, H = 22, 18
    c = C(W, H)
    for (x, y) in [(1, 6), (11, 6), (6, 2)]:
        c.box(x, y, 9, 11, hx('#5a6070')); c.r(x, y + 3, 9, 1, hx('#3a3f4f')); c.r(x, y + 7, 9, 1, hx('#3a3f4f'))
        c.p(x + 4, y + 5, FALLOW); c.r(x + 3, y + 9, 3, 1, FALLOW2)
    c.r(3, 16, 7, 2, FALLOW2); c.p(5, 16, FALLOW3)
    return c.outline()


def thorns():
    W, H = 26, 16
    c = C(W, H)
    rnd = random.Random(5)
    for _ in range(9):
        x, y = rnd.randrange(2, 22), rnd.randrange(4, 12)
        c.e(x, y, x + 6, y + 5, rnd.choice([hx('#3a4a24'), hx('#2e3c1c'), hx('#46582a')]))
    for _ in range(14):
        x, y = rnd.randrange(1, 25), rnd.randrange(2, 15)
        c.p(x, y, hx('#9a7a4a')); c.p(x, y - 1, hx('#c9a66a'))
    for _ in range(3): c.p(rnd.randrange(4, 22), rnd.randrange(4, 12), FALLOW)
    return c.outline()


def rubble():
    W, H = 56, 30
    c = C(W, H)
    rnd = random.Random(21)
    for _ in range(22):
        x, y = rnd.randrange(0, W - 12), rnd.randrange(4, H - 8)
        col = rnd.choice([hx('#6d675c'), hx('#7d766a'), hx('#5a554c'), hx('#8a8474')])
        w, h = rnd.randrange(6, 14), rnd.randrange(5, 9)
        c.e(x, y, x + w, y + h, col); c.r(x + 2, y + 1, w // 2, 1, shade(col, 1.25))
    c.r(6, 20, 3, 8, hx('#7d5232')); c.r(44, 18, 3, 10, hx('#7d5232'))     # broken timbers
    c.box(24, 22, 8, 6, hx('#c9a24a')); c.r(25, 23, 6, 1, hx('#e8604f'))   # warning sign
    return c.outline()


def hay():
    c = C(18, 14)
    c.e(0, 2, 17, 13, hx('#c9a83a')); c.e(2, 3, 15, 10, hx('#d9bf5a'))
    for x in range(3, 15, 3): c.r(x, 4, 1, 7, hx('#a8892e'))
    return c.outline()


def meterbox():
    """Meridian throttle lock-box on a post."""
    c = C(14, 20)
    c.r(6, 8, 2, 12, hx('#4a5166'))
    c.box(1, 1, 12, 9, MERIDIAN); c.r(3, 3, 8, 3, MERIDIAN_D); c.r(4, 4, 4, 1, CYAN); c.p(9, 7, hx('#e8604f'))
    return c.outline()


# ------------------------------------------------------------------ NPCs (24x24, 2 frames)
def reeve(frame):
    c = C(24, 24)
    by = humanoid(c, frame, SKIN[1], hx('#9a9aa5'), hx('#5a6a3a'), hx('#4a3a2a'), hx('#2b2018'), hair_style='short', belt=hx('#3b2418'), cape=hx('#7a3224'))
    c.r(9, 9 + by, 6, 2, hx('#9a9aa5'))                                   # grey beard
    c.box(4, 14 + by, 3, 5, hx('#efe3b8')); c.r(4, 15 + by, 3, 1, hx('#7a3224'))   # tally book
    c.p(12, 13 + by, GLOW)                                                # reeve's chain
    return c.outline()


def pell(frame):
    c = C(24, 24)
    by = humanoid(c, frame, SKIN[0], hx('#b85a2a'), hx('#8a6a3a'), hx('#5a4a6a'), hx('#2b2018'), hair_style='long', belt=hx('#3b2418'))
    c.r(6, 1 + by, 12, 2, hx('#c9a83a')); c.r(8, 0 + by, 8, 1, hx('#d9bf5a'))       # straw hat
    c.r(19, 3 + by, 1, 18, hx('#7d5232')); c.r(17, 3 + by, 5, 1, hx('#8d95a8')); c.r(17, 4 + by, 1, 2, hx('#8d95a8'))  # pitchfork
    return c.outline()


def osk(frame):
    c = C(24, 24)
    by = humanoid(c, frame, SKIN[2], hx('#1d1a24'), hx('#2f3a52'), hx('#2a2a3a'), hx('#17111f'), hair_style='short', belt=hx('#c9a24a'), tabard=hx('#7a3e2c'))
    c.r(8, 2 + by, 8, 2, hx('#1f2433')); c.r(7, 4 + by, 10, 1, hx('#1f2433')); c.p(12, 2 + by, hx('#c9a24a'))  # rail cap
    c.r(5, 13 + by, 1, 6, hx('#8d95a8')); c.box(3, 10 + by, 4, 4, hx('#c9a24a')); c.p(4, 11 + by, hx('#e8604f'))  # red lamp
    return c.outline()


def sesh(frame):
    """Sesh-Ri, Hajat assayer: lizard-folk, sand-scaled, desert wraps, glass loupe."""
    c = C(24, 24); by = -1 if frame else 0
    scale, scale_d, scale_l = hx('#7a9a4a'), hx('#4f6a2e'), hx('#a3c06a')
    wrap = hx('#c9a66a')
    for x in ((8, 13) if not frame else (7, 14)):
        c.box(x, 18, 3, 3, scale_d); c.r(x, 20, 4, 1, scale_d)
    c.r(2, 17, 6, 2, scale); c.p(1, 16, scale)                                  # tail
    c.box(7, 14 + by, 10, 6, wrap); c.r(7, 14 + by, 10, 1, shade(wrap, 1.2))      # sash
    c.box(8, 10 + by, 8, 5, scale); c.r(10, 10 + by, 4, 5, hx('#d9b45a'))         # chest
    c.box(6, 11 + by, 2, 5, scale_d); c.box(16, 11 + by, 2, 5, scale_d)
    c.box(8, 3 + by, 9, 7, scale); c.r(9, 3 + by, 7, 1, scale_l)                 # head
    c.r(15, 6 + by, 4, 3, scale); c.p(18, 7 + by, INK)                            # snout
    c.p(13, 5 + by, hx('#ffd36b')); c.p(13, 6 + by, INK)                           # eye
    c.r(8, 1 + by, 2, 3, hx('#c94a3a')); c.r(11, 0 + by, 2, 4, hx('#c94a3a'))     # crest
    c.r(19, 10 + by, 1, 10, hx('#7d5232')); c.e(17, 6 + by, 22, 11 + by, hx('#9fd6ea')); c.p(19, 8 + by, hx('#ffffff'))  # loupe staff
    return c.outline()


def brask(frame):
    c = C(24, 24)
    by = humanoid(c, frame, SKIN[3], hx('#2b2018'), hx('#7a8494'), hx('#4a3a2a'), hx('#2b2018'), hair_style='bald', belt=hx('#3b2418'), tabard=hx('#c9a24a'))
    c.r(9, 9 + by, 6, 1, hx('#2b2018'))
    c.r(19, 2 + by, 1, 18, hx('#7d5232')); c.r(18, 1 + by, 3, 3, hx('#c4cadb')); c.p(19, 0 + by, hx('#e8604f'))  # glaive
    c.box(1, 11 + by, 5, 7, hx('#7a4a1e')); c.r(2, 13 + by, 3, 3, hx('#c9a24a'))  # buckler
    return c.outline()


# ------------------------------------------------------------------ ENEMIES
BRIAR_WOLF = dict(body='#5a5a32', dark='#363a1e', light='#7d7d48', belly='#9a966a', eye='#e8ff6b', acc='#c9a66a')
MIRE_BOAR = dict(body='#4f5a40', dark='#2e3626', light='#6f7a58', belly='#8a9470', eye='#b6ff4a', acc='#d4ff7a')


def thornling(frame):
    """Thornling: crop-stalks and bramble given legs by Fallow seepage. Hunched, spiky, green eye-glow."""
    c = C(24, 24); by = -1 if frame else 0
    stalk, stalk_d, thorn = hx('#5a6a2e'), hx('#3a4a1e'), hx('#c9a66a')
    for (x, f) in [((8, 14) if not frame else (7, 15), 0)]:
        for xx in x: c.r(xx, 16, 2, 5, stalk_d); c.r(xx - 1, 20, 4, 1, stalk_d)
    c.e(5, 6 + by, 19, 18 + by, stalk); c.e(7, 8 + by, 15, 15 + by, hx('#6a7a36'))
    for (x, y) in [(4, 9), (3, 12), (19, 8), (20, 12), (8, 4), (12, 3), (16, 4), (6, 16), (18, 16)]:
        c.p(x, y + by, thorn); c.p(x, y + by + 1, stalk_d)
    c.r(10, 1 + by, 1, 5, hx('#b8932e')); c.r(13, 0 + by, 1, 6, hx('#c9a83a')); c.p(13, 0 + by, hx('#d9bf5a'))   # wheat-crown
    c.p(13, 10 + by, FALLOW); c.p(16, 10 + by, FALLOW); c.p(14, 13 + by, FALLOW2)
    c.r(1, 10 + by, 4, 1, stalk_d); c.r(19, 11 + by, 4, 1, stalk_d); c.p(0, 9 + by, thorn); c.p(23, 10 + by, thorn)   # whip arms
    return c.outline()


def warden(frame, captain=False):
    """Meridian Line Warden: grid security in slate armour, cyan arc-baton, visored helm."""
    W = 28 if captain else 24
    c = C(W, W); o = 2 if captain else 0
    sub = C(24, 24)
    by = humanoid(sub, frame, SKIN[0], hx('#2a2a3a'), hx('#4a5a78'), hx('#2d3548'), hx('#17111f'), hair_style='short', belt=hx('#8d95a8'), tabard=MERIDIAN_D)
    sub.r(8, 1 + by, 8, 6, MERIDIAN_L); sub.r(8, 1 + by, 8, 1, shade(MERIDIAN_L, 1.25)); sub.r(11, 5 + by, 5, 1, CYAN2)   # helm + visor
    sub.box(6, 10 + by, 3, 3, MERIDIAN_L); sub.box(15, 10 + by, 3, 3, MERIDIAN)       # pauldrons
    sub.r(19, 6 + by, 2, 12, hx('#4a5166')); sub.r(19, 4 + by, 2, 3, CYAN); sub.p(20, 3 + by, hx('#ffffff'))  # arc-baton
    sub.p(12, 13 + by, CYAN)
    if captain:
        sub.r(7, 11 + by, 1, 9, hx('#c94a3a')); sub.r(16, 11 + by, 1, 9, hx('#c94a3a'))   # red officer cords
        sub.r(10, 0 + by, 4, 1, hx('#c94a3a'))
    c.im.paste(sub.im, (o, o + (2 if captain else 0)), sub.im)
    if captain:  # scale up slightly by redrawing outline on bigger canvas
        big = sub.im.resize((28, 28), Image.NEAREST); c = C(28, 28); c.im.paste(big, (0, 0), big)
    return c.outline()


def hollow(frame):
    """Hollowforged Laborer: mindless iron work-golem, riveted plates, dim cyan cell in the chest."""
    c = C(24, 24); by = -1 if frame else 0
    iron, iron_d, iron_l = hx('#6a6e78'), hx('#43464f'), hx('#8d929e')
    for x in ((6, 13) if not frame else (5, 14)):
        c.box(x, 17, 5, 4, iron_d); c.r(x, 20, 5, 1, INK)
    c.box(4, 7 + by, 16, 11, iron); c.r(5, 7 + by, 14, 1, iron_l)
    for (x, y) in [(5, 9), (18, 9), (5, 15), (18, 15)]: c.p(x, y + by, iron_l)
    c.box(9, 10 + by, 6, 5, iron_d); c.r(10, 11 + by, 4, 3, CYAN2); c.p(11, 12 + by, CYAN)      # cell
    c.box(1, 8 + by, 4, 9, iron_d); c.box(19, 8 + by, 4, 9, iron)                          # arms
    c.box(0, 16 + by, 5, 3, iron_l); c.box(19, 16 + by, 5, 3, iron_l)                       # fists
    c.box(8, 2 + by, 8, 6, iron); c.r(10, 4 + by, 5, 1, CYAN2); c.p(12, 4 + by, CYAN)        # head + slit
    c.r(9, 1 + by, 6, 1, iron_d)
    c.r(5, 18, 2, 1, hx('#9a6a3a')); c.p(17, 9 + by, hx('#9a6a3a'))                           # rust
    return c.outline()


def plaugist(frame, big=False):
    """Plaugist scavenger: Fallow-mutated human, mottled grey-green skin, glowing growths, scrap blade."""
    W = 28 if big else 24
    sub = C(24, 24)
    skin = hx('#8a9a7a')
    by = humanoid(sub, frame, skin, hx('#4a4a3a'), hx('#5a5040'), hx('#3a3a2e'), hx('#2b2018'), hair_style='long', robe=hx('#4a4434'))
    for (x, y) in [(9, 4), (14, 9), (7, 13), (16, 12), (11, 16)]:
        sub.p(x, y + by, FALLOW); sub.p(x + 1, y + by, FALLOW2)
    sub.p(14, 7 + by, FALLOW3)                                         # glowing eye
    sub.r(18, 10 + by, 1, 9, hx('#8d95a8')); sub.r(18, 9 + by, 3, 2, hx('#6a6e78'))   # scrap blade
    sub.r(4, 12 + by, 3, 1, hx('#7d5232'))                             # scavenger sack strap
    sub.box(2, 13 + by, 4, 5, hx('#6a5a3a'))
    if big:
        big_im = sub.im.resize((28, 28), Image.NEAREST); c = C(28, 28); c.im.paste(big_im, (0, 0), big_im)
        for (x, y) in [(4, 6), (22, 8), (6, 20), (21, 18)]: c.p(x, y, FALLOW3)
        return c.outline()
    return sub.outline()


def gen_all():
    strip([vale_grass(i) for i in range(4)]).save('tiles', 'vale_grass.png')
    strip([field(i) for i in range(4)]).save('tiles', 'field.png')
    strip([field(i, True) for i in range(4)]).save('tiles', 'field_blight.png')
    strip([water(i) for i in range(4)]).save('tiles', 'water.png')
    strip([bridge(i) for i in range(2)]).save('tiles', 'bridge.png')
    strip([blight(i) for i in range(4)]).save('tiles', 'blight.png')
    pylon().save('props', 'pylon.png')
    barn().save('props', 'barn.png')
    vale_inn().save('props', 'vale_inn.png')
    depot().save('props', 'depot.png')
    drums().save('props', 'drums.png')
    thorns().save('props', 'thorns.png')
    rubble().save('props', 'rubble.png')
    hay().save('props', 'hay.png')
    meterbox().save('props', 'meterbox.png')
    for name, fn in [('reeve', reeve), ('pell', pell), ('osk', osk), ('sesh', sesh), ('brask', brask)]:
        strip([fn(0), fn(1)]).save('npcs', f'{name}.png')
    strip([wolf(0, BRIAR_WOLF), wolf(1, BRIAR_WOLF)]).save('sprites/variants', 'wolf_briar.png')
    strip([boar(0, MIRE_BOAR), boar(1, MIRE_BOAR)]).save('sprites/variants', 'boar_mire.png')
    strip([thornling(0), thornling(1)]).save('sprites', 'thornling.png')
    strip([warden(0), warden(1)]).save('sprites', 'warden.png')
    strip([warden(0, True), warden(1, True)]).save('sprites', 'sorrel.png')
    strip([hollow(0), hollow(1)]).save('sprites', 'hollow.png')
    strip([plaugist(0), plaugist(1)]).save('sprites', 'plaugist.png')
    strip([plaugist(0, True), plaugist(1, True)]).save('sprites', 'silt.png')


def preview():
    S = 3
    names = ['tiles/vale_grass.png', 'tiles/field.png', 'tiles/field_blight.png', 'tiles/water.png', 'tiles/bridge.png', 'tiles/blight.png',
             'props/pylon.png', 'props/barn.png', 'props/vale_inn.png', 'props/depot.png', 'props/drums.png', 'props/thorns.png', 'props/rubble.png',
             'props/hay.png', 'props/meterbox.png', 'npcs/reeve.png', 'npcs/pell.png', 'npcs/osk.png', 'npcs/sesh.png', 'npcs/brask.png',
             'sprites/variants/wolf_briar.png', 'sprites/variants/boar_mire.png', 'sprites/thornling.png', 'sprites/warden.png', 'sprites/sorrel.png',
             'sprites/hollow.png', 'sprites/plaugist.png', 'sprites/silt.png']
    sheet = Image.new('RGBA', (1400, 760), hx('#4a6a2e'))
    x = y = 8; rowh = 0
    for n in names:
        im = Image.open(os.path.join(OUT, n)).convert('RGBA'); im = im.resize((im.width * S, im.height * S), Image.NEAREST)
        if x + im.width > 1390: x = 8; y += rowh + 8; rowh = 0
        sheet.paste(im, (x, y), im); x += im.width + 10; rowh = max(rowh, im.height)
    sheet.save('/tmp/thornmere_preview.png')


if __name__ == '__main__':
    gen_all()
    if '--preview' in sys.argv: preview()
    print('thornmere art written')
