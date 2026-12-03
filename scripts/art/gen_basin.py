#!/usr/bin/env python3
"""Project Ironhearth - Drowned Basin art (v0.26). 1x authored, drawn 2x in game.
Run: python3 scripts/art/gen_basin.py [--preview]

The low country south of Thornmere and the Ashen Quarry, where the River Thorn spreads out and dies. The top is reed
marsh and mudflats around Reedwatch, a camp of flooded-out folk and Tamar caravans. The middle is the Braids: three
channels round Lowmark, an Open Hearth stilt outpost, each channel worked by a cartel dredge. The bottom is Old Sallow,
the town the Tariff Accord drowned in YC 28 behind a sluice-wall, now canal streets, rooftops and a bell tower.
Palette: brown-green marsh, khaki mud, slate water, weathered grey timber, old cream stone gone green at the waterline.
"""
import os, sys, random
sys.path.insert(0, os.path.dirname(__file__))
from gen_gatewall import C, hx, shade, strip, roof, window, INK, GLOW, GLOW2, OUT
from gen_town import walls, door
from gen_quarry import tent, HEARTH, HEARTH_L, HEARTH_GOLD, HC_WHITE, HC_WHITE_D, HC_BLUE, HC_BLUE_L, LAMP, FALLOW, FALLOW_L, FALLOW_D, TIMBER, TIMBER_D, TIMBER_L
from gen_anvil import DV_RED, BRASS, BRASS_L
from PIL import Image

MARSH, MARSH_D, MARSH_L = '#5a6a3a', '#45542c', '#71814a'
MUD, MUD_D, MUD_L = '#6e604a', '#56493a', '#86775c'
WATER, WATER_D, WATER_L = '#3e5a62', '#2e4850', '#5a7a80'
GREY_T, GREY_TD, GREY_TL = hx('#6e665a'), hx('#4e483f'), hx('#8a8274')   # weathered timber
STONE, STONE_D, STONE_L = '#a09a86', '#7e7868', '#bcb6a0'
MOSS = hx('#5a7a3a'); SILT = hx('#7a6e54')
MER = hx('#59e6ff'); STEEL = hx('#2e3a52'); STEEL_L = hx('#45567a')


def speckle(base, cols, seed, n=40, extra=None):
    rnd = random.Random(seed)
    c = C(16, 16); c.r(0, 0, 16, 16, hx(base))
    for _ in range(n): c.p(rnd.randrange(16), rnd.randrange(16), hx(rnd.choice(cols)))
    if extra: extra(c, rnd)
    return c


# ------------------------------------------------------------------ TILES (16x16, 4 variants)
def marsh(seed):
    def ex(c, rnd):
        for _ in range(3): x, y = rnd.randrange(15), rnd.randrange(2, 16); c.p(x, y, hx('#8a9a5a')); c.p(x, y - 1, hx('#6a7a42'))   # grass tufts
        if seed == 2: c.r(rnd.randrange(10), rnd.randrange(12), 5, 2, hx(WATER_D))   # a puddle
    return speckle(MARSH, [MARSH_D, MARSH_L, '#4e5e34', '#66763e'], 7100 + seed, 50, ex)


def mud(seed):
    def ex(c, rnd):
        for _ in range(2): c.r(rnd.randrange(12), rnd.randrange(15), rnd.randrange(3, 6), 1, hx(MUD_D))   # cracks / ripples
        if seed % 2: c.e(rnd.randrange(10), rnd.randrange(10), rnd.randrange(12, 16), rnd.randrange(12, 16), hx('#4a5a5e'))   # standing water
        if seed == 3: c.p(rnd.randrange(16), rnd.randrange(16), hx('#c8c0a8'))   # a shell
    return speckle(MUD, [MUD_D, MUD_L, '#625542', '#7a6b52'], 7200 + seed, 45, ex)


def reeds(seed):
    """Walkable reed beds: brown-green stalks over mud."""
    rnd = random.Random(7300 + seed)
    c = speckle(MUD_D, [MUD, '#4e4434'], 7300 + seed, 30)
    for _ in range(9):
        x = rnd.randrange(16); h = rnd.randrange(5, 11); y = 16 - rnd.randrange(0, 4)
        col = hx(rnd.choice(['#7a8a4a', '#8a9a52', '#6a7a3e', '#9a8a52']))
        c.r(x, y - h, 1, h, col)
        if rnd.random() < 0.4: c.r(x, y - h - 2, 1, 2, hx('#5a3a22'))   # a cattail head
    return c


def reedwall(seed):
    """Dense reeds and willow scrub: you can't get through it."""
    rnd = random.Random(7400 + seed)
    c = C(16, 16); c.r(0, 0, 16, 16, hx('#3e4a26'))
    for _ in range(22):
        x = rnd.randrange(16); h = rnd.randrange(8, 16)
        c.r(x, 16 - h, 1, h, hx(rnd.choice(['#6a7a3e', '#7a8a4a', '#566630', '#8a9a52'])))
    for _ in range(4): c.p(rnd.randrange(16), rnd.randrange(8), hx('#5a3a22'))
    return c


def shallows(seed):
    """Murky wadeable water: brown-slate, silt swirls."""
    def ex(c, rnd):
        for _ in range(3): x, y = rnd.randrange(12), rnd.randrange(16); c.r(x, y, rnd.randrange(3, 6), 1, hx(WATER_L))
        if seed % 2: c.p(rnd.randrange(16), rnd.randrange(16), SILT)
    return speckle('#4a6064', [WATER, '#526a6c', '#445a5e'], 7500 + seed, 40, ex)


def deep(seed):
    """The channel's deep middle."""
    def ex(c, rnd):
        for _ in range(2): x, y = rnd.randrange(12), rnd.randrange(16); c.r(x, y, rnd.randrange(3, 6), 1, hx('#4a6a74'))
    return speckle('#2a4048', ['#24383f', '#30474f', WATER_D], 7600 + seed, 40, ex)


def boardwalk(seed):
    """Grey plank walkways on piles."""
    rnd = random.Random(7700 + seed)
    c = C(16, 16); c.r(0, 0, 16, 16, hx('#2e3a3e'))
    for y in range(0, 16, 4):
        col = rnd.choice([GREY_T, GREY_TL, shade(GREY_T, 0.92)]); c.r(0, y, 16, 3, col); c.r(0, y, 16, 1, shade(col, 1.15))
        c.p(rnd.randrange(16), y + 1, GREY_TD)
    c.r(2, 0, 1, 16, GREY_TD); c.r(13, 0, 1, 16, GREY_TD)
    return c


def camp(seed):
    """Reedwatch: trampled earth, straw, duckboards."""
    def ex(c, rnd):
        for _ in range(4): c.r(rnd.randrange(14), rnd.randrange(16), 2, 1, hx('#b8a05a'))   # straw
        if seed == 1: c.r(0, 7, 16, 2, GREY_T); c.r(0, 7, 16, 1, GREY_TL)   # a duckboard
    return speckle('#76684e', ['#665a42', '#86785a', '#5e5240'], 7800 + seed, 45, ex)


def yard(seed):
    """Lowmark's plank decks."""
    rnd = random.Random(7900 + seed)
    c = C(16, 16)
    for x in range(0, 16, 4):
        col = rnd.choice([hx('#7a6a52'), hx('#8a7a5e'), hx('#6e5e48')]); c.r(x, 0, 4, 16, col); c.r(x, 0, 1, 16, shade(col, 1.15)); c.r(x + 3, 0, 1, 16, shade(col, 0.75))
        c.p(x + 1, rnd.randrange(16), hx('#4a3e2e'))
    if seed == 2: c.r(0, 8, 16, 1, hx('#4a3e2e'))
    return c


def cobble(seed):
    """Old Sallow's streets: cream stone, green at the edges."""
    rnd = random.Random(8000 + seed)
    c = C(16, 16); c.r(0, 0, 16, 16, hx(STONE_D))
    for y in range(0, 16, 4):
        off = (y // 4 + seed) % 2 * 2
        for x in range(-off, 16, 5):
            col = hx(rnd.choice([STONE, STONE_L, '#94907c'])); c.r(x + 1, y + 1, 4, 3, col); c.r(x + 1, y + 1, 4, 1, shade(col, 1.08))
    for _ in range(4): c.p(rnd.randrange(16), rnd.randrange(16), MOSS)
    return c


def floodcobble(seed):
    """Drowned street: cobbles under a hand of brown water."""
    c = cobble(seed)
    im = c.im.convert('RGBA'); ov = Image.new('RGBA', im.size, (54, 80, 86, 170)); im = Image.alpha_composite(im, ov); c.im = im
    rnd = random.Random(8100 + seed)
    for _ in range(3): c.r(rnd.randrange(12), rnd.randrange(16), rnd.randrange(3, 6), 1, hx('#6a8a90'))
    return c


def ruin(seed):
    """Drowned house walls: cream ashlar, dark waterline, moss."""
    rnd = random.Random(8200 + seed)
    c = C(16, 16); c.r(0, 0, 16, 16, hx(STONE_D))
    for y in (0, 5, 10):
        off = 0 if (y // 5 + seed) % 2 else 4
        for x in range(-4 + off, 16, 8):
            col = hx(rnd.choice([STONE, '#aaa48e', '#96907c'])); c.r(x, y, 7, 4, col); c.r(x, y, 7, 1, shade(col, 1.1))
    c.r(0, 11, 16, 5, hx('#4e5a48')); c.r(0, 11, 16, 1, MOSS)   # the waterline
    if seed == 3: c.r(rnd.randrange(12), 2, 3, 5, hx('#2a2a24'))   # a broken window
    return c


def sluice(seed):
    """The Accord's sluice-wall: grey poured stone with iron bands and stains."""
    rnd = random.Random(8300 + seed)
    c = C(16, 16); c.r(0, 0, 16, 16, hx('#6a6e70'))
    for _ in range(30): c.p(rnd.randrange(16), rnd.randrange(16), hx(rnd.choice(['#5a5e60', '#7a7e80'])))
    c.r(0, 4, 16, 2, hx('#4a3a2e')); c.r(0, 4, 16, 1, hx('#7a5a3e'))   # iron band
    c.r(0, 12, 16, 4, hx('#3e4a3a'))
    for x in range(1, 16, 4): c.r(x, 6, 1, rnd.randrange(3, 7), hx('#4e5a40'))   # stains
    return c


# ------------------------------------------------------------------ BUILDINGS (Lowmark: stilt timber, Open Hearth banners)
def piles(c, x, y, w, h):
    for px in range(x + 2, x + w - 2, 9): c.r(px, y, 3, h, GREY_TD); c.r(px, y, 1, h, GREY_T)
    c.r(x, y + 2, w, 1, GREY_TD)


def lowmark_inn():
    """The Dry Plank: a long stilt inn, porch over the water, hearth banners."""
    W, H = 80, 58
    c = C(W, H)
    piles(c, 2, 48, W - 4, 10)
    walls(c, 2, 24, W - 4, 25, plaster='#7a6e5e', timber='#45301c', posts=[2, 22, 40, 58, W - 5])
    for y in range(26, 48, 3): c.r(3, y, W - 6, 1, hx('#6a5e4e'))
    for x in (8, 28, 64): window(c, x, 30)
    door(c, 45, 33, 15, '#5a3a24')
    c.r(40, 30, 20, 2, TIMBER_D); c.r(41, 32, 1, 16, TIMBER); c.r(58, 32, 1, 16, TIMBER)
    roof(c, 0, 6, W, 19, hx('#5a5e4e'), hx('#454a3c'), hx('#7a7e6a')); c.r(0, 24, W, 1, hx('#2a1b12'))
    c.r(0, 4, W, 3, hx('#454a3c')); c.r(0, 4, W, 1, hx('#7a7e6a'))
    c.r(68, 0, 7, 8, hx('#5a5e68'))
    for bx in (14, 66):
        c.r(bx, 24, 7, 13, HEARTH); c.r(bx, 24, 7, 1, HEARTH_L); c.r(bx + 2, 28, 3, 3, HEARTH_GOLD)
    c.r(48, 26, 1, 4, INK); c.box(46, 28, 6, 5, hx('#c9a24a')); c.p(48, 29, GLOW)
    return c.outline()


def lowmark_store():
    W, H = 60, 50
    c = C(W, H)
    piles(c, 2, 42, W - 4, 8)
    walls(c, 2, 20, W - 4, 23, plaster='#7a6e5e', timber='#45301c', posts=[2, 28, W - 5])
    for y in range(23, 42, 3): c.r(3, y, W - 6, 1, hx('#6a5e4e'))
    c.r(6, 26, 18, 9, hx('#2a1b12')); c.r(7, 27, 16, 7, hx('#c9a24a')); c.r(7, 27, 16, 2, hx('#e8c25a'))
    c.r(5, 24, 20, 2, HEARTH); c.r(5, 24, 20, 1, HEARTH_L)
    door(c, 35, 27, 15, '#5a3a24')
    roof(c, 0, 4, W, 17, hx('#5a5e4e'), hx('#454a3c'), hx('#7a7e6a')); c.r(0, 20, W, 1, hx('#2a1b12'))
    for (x, y) in ((46, 34), (52, 37)): c.box(x, y, 6, 5, hx('#a07a46')); c.r(x, y + 2, 6, 1, hx('#6a4a28'))
    c.r(48, 30, 8, 2, hx('#8a9aa0'))   # hanging fish
    return c.outline()


def lowmark_hall():
    """Warden's hall: the outpost's command, a watch-loft on top, the river chart on the wall."""
    W, H = 64, 62
    c = C(W, H)
    piles(c, 2, 52, W - 4, 10)
    walls(c, 2, 30, W - 4, 23, plaster='#6e5e48', timber='#45301c', posts=[2, 21, 41, W - 5])
    for y in range(32, 52, 4): c.r(3, y, W - 6, 2, hx('#5e4e3a')); c.r(3, y, W - 6, 1, hx('#7a6a50'))
    window(c, 8, 36); window(c, 48, 36)
    door(c, 27, 37, 15, '#4a3020')
    roof(c, 0, 18, W, 13, hx('#5a5e68'), hx('#43464f'), hx('#7a7e88')); c.r(0, 30, W, 1, hx('#2a1b12'))
    c.box(22, 4, 20, 15, hx('#5e4e3a')); c.r(24, 7, 16, 6, hx('#2a1b12')); c.r(25, 8, 14, 4, GLOW2)   # watch-loft
    c.r(20, 2, 24, 3, hx('#43464f')); c.r(31, 0, 1, 3, INK); c.r(32, 0, 6, 3, HEARTH)
    return c.outline()


# ------------------------------------------------------------------ PROPS
def stilt_house(seed):
    """A fisher's stilt house: plank box, reed thatch, ladder."""
    rnd = random.Random(seed)
    W, H = 44, 48
    c = C(W, H)
    piles(c, 4, 34, W - 8, 14)
    c.box(4, 16, W - 8, 19, GREY_T);
    for y in range(18, 34, 3): c.r(5, y, W - 10, 1, GREY_TD)
    window(c, 10, 21, glow=rnd.random() < 0.5)
    c.r(26, 22, 8, 12, hx('#2a1b12'))
    for i in range(14):
        half = int((i + 1) * (W / 2) / 14); c.r(W // 2 - half, 2 + i, half * 2, 1, hx('#8a7a4a') if i % 3 else hx('#6a5a32'))
    c.r(30, 34, 1, 14, GREY_TD); c.r(34, 34, 1, 14, GREY_TD)
    for y in range(36, 48, 3): c.r(30, y, 5, 1, GREY_T)
    if seed % 2: c.r(36, 24, 6, 1, hx('#3a2a1a')); c.r(37, 25, 2, 4, hx('#8a9aa0')); c.r(40, 25, 1, 3, hx('#8a9aa0'))   # drying fish
    return c.outline()


def reed_clump(seed):
    rnd = random.Random(seed)
    c = C(20, 22)
    for _ in range(16):
        x = rnd.randrange(2, 18); h = rnd.randrange(8, 20)
        c.r(x, 22 - h, 1, h, hx(rnd.choice(['#7a8a4a', '#8a9a52', '#6a7a3e'])))
        if rnd.random() < 0.35: c.r(x, 20 - h, 1, 3, hx('#5a3a22'))
    return c.outline()


def willow(seed):
    """A drowned willow: grey trunk, trailing grey-green fronds."""
    rnd = random.Random(seed)
    W, H = 52, 60
    c = C(W, H)
    c.r(23, 24, 6, 36, hx('#5a5244')); c.r(23, 24, 2, 36, hx('#6e6656')); c.r(18, 56, 16, 4, hx('#4a4234'))
    c.l((26, 30), (12, 18), hx('#5a5244')); c.l((26, 28), (40, 16), hx('#5a5244'))
    c.e(4, 2, 48, 30, hx('#4e5e3a')); c.e(8, 4, 44, 26, hx('#5e6e44'))
    for x in range(6, 48, 3):
        L = rnd.randrange(10, 26); c.r(x, 16, 1, L, hx(rnd.choice(['#6a7a4a', '#5a6a3e', '#7a8a52'])))
    return c.outline()


def rowboat():
    c = C(30, 14)
    c.e(0, 3, 30, 13, hx('#4a3a2a')); c.e(2, 3, 28, 10, hx('#6a5238')); c.r(6, 6, 18, 1, hx('#8a6a48'))
    c.r(10, 5, 1, 4, hx('#3a2a1a')); c.r(19, 5, 1, 4, hx('#3a2a1a')); c.l((4, 2), (26, 8), hx('#8a6a48'))
    return c.outline()


def fishrack():
    c = C(30, 24)
    for x in (2, 27): c.r(x, 4, 2, 20, GREY_TD)
    c.r(1, 4, 28, 2, GREY_T)
    for x in range(5, 26, 4): c.r(x, 6, 2, 7, hx('#9aaab0')); c.p(x, 13, hx('#6a7a80'))
    return c.outline()


def survey_stake():
    c = C(10, 20)
    c.r(4, 4, 2, 16, hx('#a07a46')); c.r(4, 4, 1, 16, hx('#c09a66'))
    c.r(5, 2, 5, 4, hx('#e8ecf2')); c.r(5, 3, 5, 1, HC_BLUE)
    return c.outline()


def dredge(kind):
    """A cartel dredge: a barge with a bucket ladder and a boiler, flying its owners' colours."""
    W, H = 84, 64
    c = C(W, H)
    hull, hull_d, flag, trim = {
        'deepvein': (hx('#5a3a2a'), hx('#3a2418'), DV_RED, BRASS),
        'meridian': (STEEL_L, STEEL, MER, hx('#8d929e')),
        'halcyon': (HC_WHITE_D, hx('#8a92a0'), HC_BLUE, hx('#e8c25a'))}[kind]
    c.box(4, 44, W - 8, 14, hull); c.r(5, 45, W - 10, 2, shade(hull, 1.2)); c.r(4, 56, W - 8, 2, hull_d)
    c.r(0, 58, W, 6, hx(WATER_D)); c.r(0, 58, W, 1, hx(WATER_L))
    c.box(44, 22, 26, 23, hull_d); c.r(46, 26, 6, 6, GLOW2); c.r(58, 26, 8, 6, hx('#2a2a2a'))   # wheelhouse
    c.r(62, 6, 6, 17, hx('#3a3a3a')); c.r(62, 6, 6, 2, hx('#5a5a5a'))   # stack
    c.l((10, 46), (38, 8), trim); c.l((12, 46), (40, 8), trim)   # the bucket ladder
    for i in range(6):
        bx, by = 12 + i * 5, 40 - i * 6; c.box(bx, by, 5, 4, hull_d); c.r(bx + 1, by + 1, 3, 1, hx(MUD))
    c.r(36, 2, 1, 10, INK); c.r(37, 2, 8, 5, flag); c.r(37, 2, 8, 1, shade(flag, 1.3))
    c.e(4, 40, 22, 48, hx(MUD)); c.e(6, 41, 18, 46, hx(MUD_L))   # a spoil heap on the deck
    return c.outline()


def drowned_house(seed):
    """A drowned house: walls to the eaves in water, roof broken open."""
    rnd = random.Random(seed)
    W, H = 56, 46
    c = C(W, H)
    c.box(4, 20, W - 8, 22, hx(STONE)); c.r(4, 34, W - 8, 8, hx('#4e5a48')); c.r(4, 34, W - 8, 1, MOSS)
    for x in (10, 34): c.r(x, 24, 8, 8, hx('#2a2a24'))
    for i in range(16):
        half = int((i + 1) * (W / 2 - 2) / 16); c.r(W // 2 - half, 4 + i, half * 2, 1, hx('#6a4a3a') if i % 3 else hx('#5a3a2e'))
    hx0 = rnd.randrange(12, 30); c.r(hx0, 8, 12, 10, hx('#1e1e1a'))   # the hole in the roof
    for x in range(hx0, hx0 + 12, 3): c.r(x, 6, 1, 4, hx('#4a3020'))
    c.r(0, 42, W, 4, hx(WATER_D)); c.r(0, 42, W, 1, hx(WATER_L))
    return c.outline()


def bell_tower():
    W, H = 40, 112
    c = C(W, H)
    c.box(8, 34, 24, 74, hx(STONE)); c.r(8, 34, 3, 74, hx(STONE_L))
    for y in range(40, 104, 8): c.r(8, y, 24, 1, hx(STONE_D))
    c.r(8, 92, 24, 16, hx('#4e5a48')); c.r(8, 92, 24, 1, MOSS)
    c.box(6, 18, 28, 18, hx(STONE_D)); c.r(12, 22, 16, 12, hx('#1e1e1a'))
    c.e(14, 22, 26, 34, BRASS); c.e(16, 24, 24, 32, hx('#8a6a2a')); c.r(19, 31, 2, 3, BRASS_L)   # the bell
    for i in range(14):
        half = int((i + 1) * 15 / 14); c.r(20 - half, 2 + i, half * 2, 1, hx('#4a5a5a') if i % 3 else hx('#3a4848'))
    c.r(19, 0, 2, 4, INK)
    c.r(0, 106, W, 6, hx(WATER_D)); c.r(0, 106, W, 1, hx(WATER_L))
    return c.outline()


def town_hall():
    """Old Sallow's town hall: a pillared front, half drowned. The Archive lies under it."""
    W, H = 120, 84
    c = C(W, H)
    c.box(4, 30, W - 8, 46, hx(STONE)); c.r(4, 30, W - 8, 2, hx(STONE_L))
    for x in range(12, W - 12, 16): c.box(x, 36, 6, 34, hx(STONE_L)); c.r(x, 36, 2, 34, hx('#d4ceb8'))
    c.r(50, 44, 20, 26, hx('#141412')); c.r(52, 46, 16, 24, hx('#1e2a28'))   # the great door, black water inside
    for i in range(22):
        half = int((i + 1) * (W / 2 - 4) / 22); c.r(W // 2 - half, 8 + i, half * 2, 1, hx(STONE_D) if i % 4 else hx('#6e6858'))
    c.e(52, 12, 68, 26, hx(STONE_L)); c.e(55, 15, 65, 23, hx('#5a6a6e'))   # clock face, stopped
    c.r(59, 16, 1, 4, INK); c.r(59, 19, 3, 1, INK)
    c.r(4, 62, W - 8, 14, hx('#4e5a48')); c.r(4, 62, W - 8, 1, MOSS)
    c.r(0, 76, W, 8, hx(WATER_D)); c.r(0, 76, W, 1, hx(WATER_L))
    c.r(20, 4, 6, 26, hx(STONE_D)); c.r(94, 4, 6, 26, hx(STONE_D))
    return c.outline()


def archive_door():
    """The Sunken Archive: an iron hatch in the hall's steps, chained, with the Accord's four seals on it."""
    c = C(40, 26)
    c.box(2, 4, 36, 20, hx('#4a4e58')); c.r(3, 5, 34, 2, hx('#6a6e78'))
    c.e(12, 8, 28, 22, hx('#5a5e68')); c.e(15, 11, 25, 19, hx('#3a3e48'))
    for i, col in enumerate((DV_RED, MER, hx('#b89ad8'), hx('#e8c25a'))): c.e(4 + i * 9, 1, 10 + i * 9, 6, col)
    c.l((2, 14), (38, 16), hx('#8d929e')); c.l((2, 16), (38, 14), hx('#8d929e'))
    return c.outline()


def sluice_breach():
    """Where the sluice-wall broke: a gap of tumbled blocks, water pouring through."""
    W, H = 72, 40
    c = C(W, H)
    rnd = random.Random(3)
    for _ in range(14):
        x, y = rnd.randrange(0, W - 12), rnd.randrange(8, H - 10); c.box(x, y, rnd.randrange(8, 14), rnd.randrange(6, 10), hx(rnd.choice(['#6a6e70', '#7a7e80', '#5a5e60'])))
    for x in range(20, 52, 2): c.r(x, 0, 1, H, hx('#7a9aa4') if x % 4 else hx('#a6c4cc'))
    c.r(18, 34, 36, 6, hx('#c8dde2'))
    return c.outline()


def campfire():
    c = C(26, 18)
    for (x, y) in ((4, 12), (9, 14), (15, 14), (20, 12), (7, 10), (18, 10)): c.box(x, y, 4, 3, hx('#6a6058'))
    c.l((6, 14), (20, 10), TIMBER_D); c.l((6, 10), (20, 14), TIMBER_D)
    return c.outline()


def gen_all():
    for name, fn in [('db_marsh', marsh), ('db_mud', mud), ('db_reeds', reeds), ('db_reedwall', reedwall), ('db_shallows', shallows), ('db_deep', deep),
                     ('db_boardwalk', boardwalk), ('db_camp', camp), ('db_yard', yard), ('db_cobble', cobble), ('db_floodcobble', floodcobble),
                     ('db_ruin', ruin), ('db_sluice', sluice)]:
        strip([fn(i) for i in range(4)]).save('tiles', f'{name}.png')
    lowmark_inn().save('props', 'db_inn.png'); lowmark_store().save('props', 'db_store.png'); lowmark_hall().save('props', 'db_hall.png')
    stilt_house(1).save('props', 'db_stilt.png'); stilt_house(2).save('props', 'db_stilt_b.png')
    reed_clump(1).save('props', 'db_reeds.png'); reed_clump(2).save('props', 'db_reeds_b.png')
    willow(1).save('props', 'db_willow.png'); willow(2).save('props', 'db_willow_b.png')
    rowboat().save('props', 'db_boat.png'); fishrack().save('props', 'db_fishrack.png'); survey_stake().save('props', 'db_stake.png')
    for k in ('deepvein', 'meridian', 'halcyon'): dredge(k).save('props', f'db_dredge_{k}.png')
    drowned_house(1).save('props', 'db_drowned.png'); drowned_house(2).save('props', 'db_drowned_b.png'); drowned_house(3).save('props', 'db_drowned_c.png')
    bell_tower().save('props', 'db_belltower.png'); town_hall().save('props', 'db_townhall.png'); archive_door().save('props', 'db_archive.png')
    sluice_breach().save('props', 'db_breach.png'); campfire().save('props', 'db_campfire.png')
    tent('#a08a62', '#6a5a3e').save('props', 'db_tent.png'); tent('#a08a62', '#6a5a3e', flag=HEARTH).save('props', 'db_tent_flag.png')
    tent('#b86a3a', '#7a3a1e', 40, 30, lamp=True).save('props', 'db_caravan.png')   # Tamar caravan tent


def preview():
    S = 3
    names = [f'tiles/{n}.png' for n in ('db_marsh', 'db_mud', 'db_reeds', 'db_reedwall', 'db_shallows', 'db_deep', 'db_boardwalk', 'db_camp', 'db_yard', 'db_cobble', 'db_floodcobble', 'db_ruin', 'db_sluice')] + \
            [f'props/{n}.png' for n in ('db_inn', 'db_store', 'db_hall', 'db_stilt', 'db_stilt_b', 'db_reeds', 'db_willow', 'db_boat', 'db_fishrack', 'db_stake', 'db_dredge_deepvein', 'db_dredge_meridian', 'db_dredge_halcyon',
                                        'db_drowned', 'db_drowned_b', 'db_belltower', 'db_townhall', 'db_archive', 'db_breach', 'db_campfire', 'db_tent', 'db_tent_flag', 'db_caravan')]
    sheet = Image.new('RGBA', (1500, 900), hx('#1c1917'))
    x = y = 8; rowh = 0
    for n in names:
        im = Image.open(os.path.join(OUT, n)).convert('RGBA'); im = im.resize((im.width * S, im.height * S), Image.NEAREST)
        if x + im.width > 1490: x = 8; y += rowh + 8; rowh = 0
        sheet.paste(im, (x, y), im); x += im.width + 10; rowh = max(rowh, im.height)
    sheet.save('/tmp/basin_preview.png')


if __name__ == '__main__':
    gen_all()
    if '--preview' in sys.argv: preview()
    print('basin art written')
