#!/usr/bin/env python3
"""Project Ironhearth - Anvil Reaches art (v0.14). 1x authored, drawn 2x in game.
Run: python3 scripts/art/gen_anvil.py [--preview]

Deepvein mining country north of Ironhearth: grey-brown rock, scree, a snowline, black slag terraces,
a rusting Firstforged scrapfield. Brasshollow is a free miners' town (basalt, turf roofs, brass pipes);
Station Nine is a Deepvein company town (cold slate, corrugated iron, red cartel banners).
"""
import os, sys, random
sys.path.insert(0, os.path.dirname(__file__))
from gen_gatewall import C, hx, shade, strip, roof, window, humanoid, INK, GLOW, GLOW2, CYAN, CYAN2, SKIN, OUT
from gen_town import walls, door, sign, ROOFS
from gen_enemies import wolf
from PIL import Image

EMBER = hx('#ff7a2a'); EMBER2 = hx('#ffc04a'); EMBER_D = hx('#a8321a')
DV_BLACK = hx('#2a2226'); DV_RED = hx('#8a2a22'); DV_RED_L = hx('#b8423a'); BRASS = hx('#c9a24a'); BRASS_L = hx('#e8c25a')
BRONZE = hx('#9a6a3a'); BRONZE_D = hx('#6a4426'); BRONZE_L = hx('#c48a50'); VERDI = hx('#5f9a86')


# ------------------------------------------------------------------ TILES
def speckle(base, cols, seed, n=40, extra=None):
    rnd = random.Random(seed)
    c = C(16, 16); c.r(0, 0, 16, 16, hx(base))
    for _ in range(n): c.p(rnd.randrange(16), rnd.randrange(16), hx(rnd.choice(cols)))
    if extra: extra(c, rnd)
    return c


def rock(seed):
    def ex(c, rnd):
        for _ in range(2):   # small stones with a lit top
            x, y = rnd.randrange(13), rnd.randrange(13)
            c.r(x, y, 3, 2, hx('#77705f')); c.r(x, y, 3, 1, hx('#8c8573')); c.p(x + 2, y + 1, hx('#4a443a'))
        if seed % 2: x, y = rnd.randrange(12), rnd.randrange(16); c.r(x, y, rnd.randrange(2, 5), 1, hx('#45403a'))   # crack
        if seed == 3: c.p(rnd.randrange(16), rnd.randrange(16), hx('#6b7a4a'))   # lichen
    return speckle('#5c574f', ['#625c53', '#57524a', '#68625a', '#4f4a43'], 1000 + seed, 46, ex)


def scree(seed):
    def ex(c, rnd):
        for _ in range(7):
            x, y = rnd.randrange(15), rnd.randrange(15)
            col = hx(rnd.choice(['#8a8476', '#9a9384', '#6e685c']))
            c.r(x, y, 2, 1, col); c.p(x, y + 1, shade(col, 0.7))
    return speckle('#76705f', ['#7e7867', '#6c6656', '#837c6b'], 1100 + seed, 36, ex)


def snow(seed):
    def ex(c, rnd):
        for _ in range(3): x, y = rnd.randrange(14), rnd.randrange(16); c.r(x, y, 3, 1, hx('#c3cfdc'))
        if seed % 2: x, y = rnd.randrange(14), rnd.randrange(14); c.p(x, y, hx('#77705f')); c.p(x + 1, y, hx('#5c574f'))
        c.p(rnd.randrange(16), rnd.randrange(16), hx('#ffffff'))
    return speckle('#dfe6ee', ['#e8eef4', '#d3dce6', '#f2f6fa'], 1200 + seed, 30, ex)


def slag(seed):
    def ex(c, rnd):
        for _ in range(1 if seed % 2 else 0):   # a few dull cracks: red telegraphs must still read on this ground
            x, y = rnd.randrange(12), rnd.randrange(16); w = rnd.randrange(2, 4)
            c.r(x, y, w, 1, shade(EMBER_D, 0.8)); c.p(x + w // 2, y, shade(EMBER, 0.75))
        for _ in range(4): c.p(rnd.randrange(16), rnd.randrange(16), hx('#463a36'))
    return speckle('#2a2220', ['#322a27', '#241d1b', '#3a302c'], 1300 + seed, 50, ex)


def haulroad(seed):
    rnd = random.Random(1400 + seed)
    c = C(16, 16); c.r(0, 0, 16, 16, hx('#6a6255'))
    for _ in range(26): c.p(rnd.randrange(16), rnd.randrange(16), hx(rnd.choice(['#746b5d', '#5e574b', '#7c7364'])))
    for x in (4, 11):   # cart ruts run north-south (the road climbs)
        for y in range(16):
            if rnd.random() < 0.85: c.p(x, y, hx('#4e483e'))
            if rnd.random() < 0.4: c.p(x + 1, y, hx('#575044'))
    for _ in range(3): x, y = rnd.randrange(14), rnd.randrange(14); c.p(x, y, hx('#9a9384')); c.p(x + 1, y + 1, hx('#4e483e'))
    return c


def cliff(seed):
    """Rock face, strata running across, light on the top edge (tiled down a cliff band)."""
    rnd = random.Random(1500 + seed)
    c = C(16, 16); c.r(0, 0, 16, 16, hx('#4a443c'))
    for y in range(0, 16, 4):
        c.r(0, y, 16, 1, hx('#3a352f'))
        for x in range(0, 16, rnd.choice([3, 4, 5])):
            c.r(x, y + 1, 1, 3, hx('#3a352f')); c.p(x + 1, y + 1, hx('#5c564c'))
    for _ in range(8): c.p(rnd.randrange(16), rnd.randrange(16), hx(rnd.choice(['#555047', '#423d36'])))
    return c


def scrap(seed):
    def ex(c, rnd):
        for _ in range(3):
            x, y = rnd.randrange(13), rnd.randrange(14)
            col = hx(rnd.choice(['#8a5a34', '#6a6e78', '#9a6a3a']))
            c.r(x, y, rnd.randrange(2, 4), 1, col); c.p(x, y + 1, shade(col, 0.6))
        if seed % 2: c.p(rnd.randrange(16), rnd.randrange(16), VERDI)
        if seed == 2: x, y = rnd.randrange(14), rnd.randrange(14); c.p(x, y, hx('#c9a24a'))   # a lost rivet
    return speckle('#4e4238', ['#584a3e', '#463a31', '#5e5044', '#3e342c'], 1600 + seed, 44, ex)


def bh_flag(seed):
    """Brasshollow square: dark basalt hex-ish flags with a brass inlay line now and then."""
    rnd = random.Random(1700 + seed)
    mortar = hx('#2a2a30'); cols = [hx('#55555e'), hx('#4c4c55'), hx('#5d5c66'), hx('#51515a')]
    c = C(16, 16); c.r(0, 0, 16, 16, mortar)
    for (x, y, w, h) in [(0, 0, 9, 7), (9, 0, 7, 7), (0, 7, 6, 9), (6, 7, 10, 9)]:
        col = rnd.choice(cols)
        c.r(x, y, w - 1, h - 1, col); c.r(x, y, w - 1, 1, shade(col, 1.15)); c.r(x + w - 2, y, 1, h - 1, shade(col, 0.85))
        for _ in range(2): c.p(x + rnd.randrange(w - 1), y + rnd.randrange(h - 1), shade(col, rnd.choice([0.9, 1.1])))
    if seed % 2 == 0: c.r(0, 7, 16, 0 + 1, BRASS); c.p(rnd.randrange(16), 7, BRASS_L)
    return c


# ------------------------------------------------------------------ BUILDINGS (native 1x; 2x in game)
def stone_wall(c, x, y, w, h, base='#6b6a72', seed=3):
    rnd = random.Random(seed)
    c.r(x, y, w, h, hx('#3a3940'))
    for row, yy in enumerate(range(y, y + h - 1, 4)):
        off = (row % 2) * 3
        for xx in range(x - off, x + w, 6):
            col = shade(hx(base), rnd.choice([0.9, 1.0, 1.08]))
            for ix in range(5):
                for iy in range(3):
                    if x <= xx + ix < x + w and yy + iy < y + h: c.p(xx + ix, yy + iy, col)
            if x <= xx < x + w: c.p(xx, yy, shade(col, 1.2))
    c.r(x, y + h - 2, w, 2, hx('#2c2b31'))


def turf_roof(c, x, y, w, h):
    c.r(x, y, w, h, hx('#3e5a2e'))
    rnd = random.Random(w)
    for _ in range(w * h // 4): c.p(x + rnd.randrange(w), y + rnd.randrange(h), hx(rnd.choice(['#4a6a36', '#355026', '#567a3e'])))
    c.r(x, y, w, 1, hx('#6a8a4a')); c.r(x, y + h - 2, w, 2, hx('#4a3020'))
    for xx in range(x + 2, x + w - 2, 5): c.p(xx, y + h - 1, hx('#6a4a2a'))


def brass_pipe(c, x, y, h):
    c.r(x, y, 3, h, BRASS); c.r(x, y, 1, h, BRASS_L); c.r(x + 2, y, 1, h, shade(BRASS, 0.7))
    c.r(x - 1, y, 5, 2, shade(BRASS, 0.8))


def bh_inn():
    """The Paid-Up Pick: long basalt hall, turf roof, brass flue pipes, a crossed-pick sign that says the debt is paid."""
    W, H = 76, 50
    c = C(W, H)
    stone_wall(c, 2, 24, W - 4, 24, seed=11)
    window(c, 9, 30); window(c, 22, 30); window(c, 50, 30); window(c, 62, 30)
    door(c, 34, 33, 15, '#5a3a24')
    c.r(30, 31, 1, 4, INK); c.box(29, 34, 3, 3, BRASS); c.p(30, 35, GLOW)
    c.r(46, 31, 1, 4, INK); c.box(45, 34, 3, 3, BRASS); c.p(46, 35, GLOW)
    turf_roof(c, 0, 8, W, 17)
    brass_pipe(c, 10, 0, 10); brass_pipe(c, 60, 2, 8)
    c.r(9, 0, 5, 1, hx('#9aa6b8')); c.r(59, 1, 5, 1, hx('#9aa6b8'))
    # crossed picks over a paid stamp
    sign(c, 30, 14, 16, 10, '#7d5232', lambda c, x, y: (c.l((x + 2, y + 1), (x + 13, y + 8), hx('#cfd6e0')), c.l((x + 13, y + 1), (x + 2, y + 8), hx('#cfd6e0')),
                                                          c.r(x + 6, y + 3, 4, 4, hx('#3f8f5a')), c.p(x + 7, y + 4, hx('#b6ffcf'))))
    return c.outline()


def bh_store():
    W, H = 56, 42
    c = C(W, H)
    stone_wall(c, 2, 20, W - 4, 21, base='#74727a', seed=12)
    c.r(6, 25, 20, 11, INK); c.r(7, 26, 18, 9, GLOW2)
    for i in range(4): c.r(8 + i * 4, 30, 3, 4, hx('#8d929e')); c.p(9 + i * 4, 29, BRASS)   # lamps & picks for sale
    c.r(6, 35, 20, 1, hx('#5a3822'))
    door(c, 34, 26, 14, '#5a3a24'); window(c, 46, 26)
    for x in range(4, 28): c.r(x, 21, 1, 3, BRASS if (x // 3) % 2 == 0 else hx('#3a3940'))
    c.r(4, 24, 24, 1, shade(BRASS, 0.5))
    turf_roof(c, 0, 5, W, 16)
    brass_pipe(c, 44, 0, 7)
    sign(c, 40, 12, 12, 8, '#7d5232', lambda c, x, y: (c.e(x + 3, y + 1, x + 8, y + 6, BRASS_L), c.p(x + 5, y + 3, hx('#8c6a1e'))))
    return c.outline()


def bh_house(v):
    W, H = 48, 40
    c = C(W, H)
    stone_wall(c, 2, 20, W - 4, 19, base=['#6b6a72', '#7a6a5e'][v], seed=20 + v)
    window(c, 8, 25); window(c, 34, 25, glow=v == 0)
    door(c, 22, 25, 14, '#5a3a24')
    turf_roof(c, 0, 6, W, 15)
    if v == 0: brass_pipe(c, 36, 0, 8)
    else: c.r(8, 0, 6, 8, hx('#4a4950')); c.r(8, 0, 6, 1, hx('#6b6a72'))
    if v == 1:   # a pick and a lamp by the door
        c.r(32, 30, 1, 9, hx('#7d5232')); c.r(30, 29, 5, 1, hx('#9aa6b8')); c.box(16, 30, 3, 3, BRASS); c.p(17, 31, GLOW)
    return c.outline()


def bh_hall():
    """The Free Miners' Hall: Hild's hall; a carved stone front with a brass bell and the old Open Hearth charter mark."""
    W, H = 64, 48
    c = C(W, H)
    stone_wall(c, 2, 22, W - 4, 24, base='#706e78', seed=31)
    for x in (6, 52): c.box(x, 22, 6, 24, hx('#85838e'))   # pillars
    window(c, 15, 28); window(c, 43, 28)
    door(c, 28, 30, 16, '#4a3020')
    c.r(27, 28, 10, 1, BRASS)
    # stepped stone gable instead of turf: this one was built to last
    for i, (x, w) in enumerate([(2, 60), (8, 48), (14, 36), (20, 24)]):
        c.box(x, 18 - i * 4, w, 5, hx('#5c5a64'))
    c.e(28, 2, 35, 9, BRASS); c.e(29, 3, 34, 8, hx('#8c6a1e')); c.p(31, 9, BRASS_L)   # bell
    c.r(26, 12, 12, 3, hx('#3a3940')); c.r(29, 12, 6, 3, GLOW2)   # charter flame mark
    return c.outline()


def st_office():
    """Deepvein Debt Office: cold slate, iron shutters, red cartel banners and a brass 9 over the door."""
    W, H = 80, 52
    c = C(W, H)
    c.r(2, 22, W - 4, 28, hx('#4a4a56'))
    rnd = random.Random(41)
    for y in range(22, 48, 3): c.r(2, y, W - 4, 1, hx('#3e3e48'))
    for _ in range(60): c.p(2 + rnd.randrange(W - 4), 22 + rnd.randrange(26), hx(rnd.choice(['#52525e', '#44444f'])))
    c.r(2, 48, W - 4, 2, hx('#2a2a30'))
    for x in (8, 22, 52, 66):   # shuttered windows
        c.r(x - 1, 27, 8, 10, INK); c.r(x, 28, 6, 8, hx('#5a5e6a'))
        for y in range(29, 36, 2): c.r(x, y, 6, 1, hx('#3a3e48'))
    door(c, 36, 32, 16, '#3a2a2a'); c.r(35, 31, 10, 1, BRASS)
    for x in (16, 58):   # banners
        c.r(x, 22, 6, 16, DV_RED); c.r(x, 22, 6, 1, DV_RED_L); c.r(x + 2, 25, 2, 6, DV_BLACK); c.p(x + 2, 38, DV_RED); c.p(x + 4, 38, DV_RED)
    roof(c, 0, 6, W, 17, hx('#5a6070'), hx('#454a58'), hx('#30343e')); c.r(0, 22, W, 1, INK)
    c.box(33, 0, 14, 12, hx('#3a3940')); c.r(35, 2, 10, 8, DV_BLACK)
    # a brass "9"
    c.r(38, 3, 4, 1, BRASS_L); c.r(37, 4, 1, 2, BRASS); c.r(42, 4, 1, 4, BRASS); c.r(38, 6, 4, 1, BRASS); c.r(38, 9, 4, 1, BRASS)
    return c.outline()


def st_bunk():
    """Company bunkhouse: corrugated iron, one door, a tally slate by it."""
    W, H = 60, 36
    c = C(W, H)
    for x in range(2, W - 2, 2):
        col = hx('#6a6e78') if (x // 2) % 2 else hx('#5a5e68')
        c.r(x, 16, 2, 18, col); c.p(x, 16, shade(col, 1.2))
    c.r(2, 16, W - 4, 1, hx('#8d929e')); c.r(2, 33, W - 4, 2, hx('#2a2a30'))
    for x in range(10, W - 10, 3): c.p(x, 24, hx('#9a6a3a'))   # rust line
    door(c, 26, 21, 13, '#3a3036')
    window(c, 8, 21, glow=False); window(c, 46, 21, glow=True)
    c.box(38, 22, 5, 7, hx('#2c2b31')); c.r(39, 23, 3, 1, hx('#cfd6e0')); c.r(39, 25, 2, 1, hx('#cfd6e0'))   # tally slate
    for x in range(0, W, 4): c.r(x, 6 + (x // 4) % 2, 4, 11, hx('#4a4e58'))
    c.r(0, 6, W, 1, hx('#6a6e78')); c.r(0, 16, W, 1, INK)
    c.r(50, 0, 4, 8, hx('#3a3940'))
    return c.outline()


def headframe(chained=False):
    """Mine headframe: timber A-frame, big sheave wheel, iron cage at the bottom."""
    W, H = 44, 66
    c = C(W, H)
    wood, wood_d = hx('#6a4a2c'), hx('#4a3020')
    c.l((6, 64), (20, 10), wood); c.l((7, 64), (21, 10), wood_d); c.l((38, 64), (24, 10), wood); c.l((37, 64), (23, 10), wood_d)
    for y in range(20, 62, 9):
        t = (y - 10) / 54.0; lx = int(20 - 14 * t); rx = int(24 + 14 * t)
        c.r(lx, y, rx - lx, 2, wood); c.r(lx, y + 1, rx - lx, 1, wood_d)
    c.e(13, 2, 31, 20, hx('#3a3940')); c.e(15, 4, 29, 18, (0, 0, 0, 0)); c.e(20, 9, 24, 13, hx('#6a6e78'))
    for a in ((22, 4), (22, 17), (15, 11), (29, 11)): c.l((22, 11), a, hx('#6a6e78'))
    c.r(21, 20, 1, 30, hx('#8d929e'))   # cable
    c.box(14, 48, 16, 16, hx('#43464f')); c.r(15, 49, 14, 14, hx('#1a1a20'))
    for x in range(16, 29, 3): c.r(x, 49, 1, 14, hx('#6a6e78'))
    c.r(2, 63, 40, 3, hx('#3a3940'))
    if chained:
        for x in range(14, 30, 2): c.p(x, 55 + (x % 4 == 0), hx('#cfd6e0')); c.p(x + 1, 56, hx('#8d929e'))
        c.box(19, 53, 6, 6, DV_RED); c.r(21, 55, 2, 2, BRASS)
    return c.outline()


def smelter():
    """Smelter stack: brick chimney with an iron band and a glowing furnace mouth."""
    W, H = 30, 58
    c = C(W, H)
    rnd = random.Random(51)
    c.r(8, 4, 14, 44, hx('#5a3428'))
    for y in range(4, 48, 3):
        off = (y // 3) % 2 * 2
        for x in range(8 - off, 22, 4): c.r(max(8, x), y, 3, 2, hx(rnd.choice(['#6a3e30', '#7a4636', '#5e362a'])))
    c.r(7, 2, 16, 3, hx('#3a3940')); c.r(7, 20, 16, 2, hx('#43464f')); c.r(7, 36, 16, 2, hx('#43464f'))
    c.box(2, 40, 26, 16, hx('#43464f')); c.r(3, 41, 24, 1, hx('#6a6e78'))
    c.r(9, 45, 12, 9, INK); c.r(10, 46, 10, 8, EMBER_D); c.r(11, 48, 8, 6, EMBER); c.r(13, 50, 4, 3, EMBER2)
    for (x, y) in [(10, 1), (14, 0), (19, 1)]: c.p(x, y, hx('#5a5552'))
    return c.outline()


def orecart(full=True):
    W, H = 20, 16
    c = C(W, H)
    c.box(2, 4, 16, 8, hx('#5a5e68')); c.r(3, 5, 14, 1, hx('#7a7e88')); c.r(2, 7, 16, 1, hx('#43464f'))
    if full:
        for (x, y, col) in [(4, 2, '#8a8476'), (8, 1, '#9a9384'), (12, 2, '#77705f'), (6, 3, '#c9a24a'), (14, 3, '#6e685c')]: c.r(x, y, 3, 2, hx(col))
    c.e(3, 10, 8, 15, hx('#2c2b31')); c.e(12, 10, 17, 15, hx('#2c2b31')); c.p(5, 12, hx('#8d929e')); c.p(14, 12, hx('#8d929e'))
    c.box(7, 7, 6, 3, DV_RED); c.p(9, 8, BRASS)
    return c.outline()


def slagheap():
    W, H = 40, 18
    c = C(W, H)
    c.e(0, 4, 39, 22, hx('#241d1b')); c.e(3, 3, 34, 18, hx('#2e2522')); c.e(9, 1, 26, 12, hx('#3a302c'))
    rnd = random.Random(61)
    for _ in range(6):
        x, y = rnd.randrange(6, 32), rnd.randrange(5, 15); c.r(x, y, rnd.randrange(2, 4), 1, EMBER_D); c.p(x, y, EMBER)
    return c.outline()


def scrapheap():
    W, H = 36, 22
    c = C(W, H)
    c.e(1, 10, 35, 24, hx('#3e342c'))
    c.box(4, 8, 10, 8, BRONZE_D); c.r(5, 9, 8, 1, BRONZE)   # a chest plate
    c.box(20, 4, 9, 9, BRONZE); c.r(22, 7, 5, 1, INK); c.p(24, 7, hx('#ffb03b'))   # a head, one dim eye
    c.box(12, 13, 14, 5, hx('#6a6e78')); c.r(13, 14, 12, 1, hx('#8d929e'))
    c.r(28, 12, 6, 3, BRONZE_L); c.r(2, 16, 5, 3, VERDI)
    for x in (8, 17, 30): c.p(x, 18, BRASS)
    return c.outline()


def pine(w, h, seed, snowy=False):
    rnd = random.Random(seed)
    c = C(w, h)
    c.r(w // 2 - 1, h - 7, 3, 7, hx('#4a2f1c')); c.r(w // 2 - 1, h - 7, 1, 7, hx('#6a4528'))
    cols = [hx('#173326'), hx('#1f4430'), hx('#2a563a'), hx('#3a6a48')]
    tiers = 4 if h > 30 else 3
    for i in range(tiers):
        ty = 1 + i * (h - 9) // tiers; th = (h - 9) // tiers + 4; half = 2 + (i + 1) * (w // 2 - 2) // tiers
        for yy in range(th):
            hw = max(1, int(half * (yy + 1) / th))
            c.r(w // 2 - hw, ty + yy, hw * 2 + 1, 1, cols[1] if yy < th - 1 else cols[0])
            c.r(w // 2 - hw, ty + yy, max(1, hw // 2), 1, cols[2])
        for _ in range(4): c.p(w // 2 - half // 2 + rnd.randrange(max(1, half)), ty + rnd.randrange(th), cols[3])
        if snowy:
            for yy in range(0, 2): c.r(w // 2 - max(1, int(half * (yy + 1) / th)), ty + yy, max(1, int(half * (yy + 1) / th)) * 2, 1, hx('#e8eef4'))
            c.r(w // 2 - half + 1, ty + th - 2, half, 1, hx('#dfe6ee'))
    c.outline(hx('#0d1f14'))
    return c


def boulder(seed):
    rnd = random.Random(seed)
    c = C(24, 16)
    c.e(1, 2, 22, 15, hx('#4f4a43')); c.e(2, 1, 19, 12, hx('#68625a')); c.e(5, 2, 13, 7, hx('#7e786c'))
    for _ in range(4): c.p(3 + rnd.randrange(17), 3 + rnd.randrange(9), hx('#45403a'))
    if seed % 2: c.p(8, 4, hx('#6b7a4a')); c.p(9, 4, hx('#7a8a56'))
    return c.outline()


def lift():
    """The Shaft Nine cage lift: chained shut, a Deepvein seal, a scrawled sign."""
    c = C(30, 34)
    c.box(2, 6, 26, 26, hx('#43464f')); c.r(3, 7, 24, 24, hx('#141418'))
    for x in range(4, 27, 3): c.r(x, 7, 1, 24, hx('#6a6e78'))
    for i in range(0, 26, 2): c.p(2 + i, 16 + (i // 2) % 2, hx('#cfd6e0')); c.p(3 + i, 17, hx('#8d929e'))
    c.box(11, 13, 8, 8, DV_RED); c.r(13, 15, 4, 4, BRASS); c.p(14, 16, BRASS_L)
    c.r(0, 2, 30, 4, hx('#3a3940')); c.r(13, 0, 4, 3, hx('#6a6e78'))
    c.box(18, 24, 10, 6, hx('#a3703f')); c.r(19, 26, 8, 1, hx('#3b2418')); c.r(19, 28, 5, 1, hx('#3b2418'))
    return c.outline()


def tallydesk():
    c = C(22, 18)
    c.box(1, 7, 20, 6, hx('#5a3a24')); c.r(2, 8, 18, 1, hx('#7a5232'))
    c.r(2, 13, 2, 5, hx('#3b2418')); c.r(18, 13, 2, 5, hx('#3b2418'))
    c.box(4, 3, 9, 5, hx('#efe3b8')); c.r(8, 3, 1, 5, hx('#a39a88')); c.r(5, 5, 2, 1, DV_RED); c.r(10, 5, 2, 1, hx('#5a5040'))
    c.r(15, 1, 1, 6, hx('#e8e4f4')); c.p(16, 1, hx('#3a2418'))   # quill
    c.box(14, 6, 4, 2, BRASS)
    return c.outline()


def noticepost():
    c = C(14, 24)
    c.r(6, 8, 2, 16, hx('#5a3822')); c.box(1, 2, 12, 9, hx('#7d5232'))
    c.r(2, 3, 5, 6, hx('#efe3b8')); c.r(8, 4, 4, 5, hx('#e6d6a0')); c.r(3, 5, 3, 1, DV_RED); c.r(9, 6, 2, 1, DV_RED)
    return c.outline()


def anvil():
    c = C(16, 12)
    c.box(1, 2, 13, 4, hx('#5a5e68')); c.r(1, 2, 13, 1, hx('#8d929e')); c.r(12, 3, 3, 2, hx('#5a5e68'))
    c.box(5, 6, 5, 3, hx('#43464f')); c.box(3, 9, 9, 3, hx('#3a3940'))
    return c.outline()


def debtminer(frame):
    """A debt-miner on the night shift: soot, a numbered tag, head down."""
    c = C(24, 24)
    by = humanoid(c, frame, SKIN[1], hx('#3a2a1c'), hx('#5a5048'), hx('#3a342e'), hx('#2b2018'), hair_style='short', belt=hx('#3b2418'))
    c.r(8, 2 + by, 8, 2, hx('#5a5e68')); c.p(12, 2 + by, GLOW)   # cap lamp
    c.box(10, 13 + by, 4, 3, hx('#cfd6e0')); c.p(11, 14 + by, DV_RED); c.p(12, 14 + by, DV_RED)   # tag
    c.p(9, 8 + by, hx('#2a2226')); c.p(14, 12 + by, hx('#2a2226'))
    return c.outline()


# ------------------------------------------------------------------ ENEMIES (24x24 normal, 28x28 rare)
def cragram(frame, big=False, white=False):
    W = 28 if big else 24
    c = C(W, W); o = 2 if big else 0; by = 1 if frame else 0
    wool, wool_d, wool_l = (hx('#e8e4dc'), hx('#b8b2a6'), hx('#ffffff')) if white else (hx('#a39278'), hx('#7a6a54'), hx('#c4b49a'))
    horn, horn_d = hx('#d6c9a8'), hx('#9a8a68')
    for x in ((4, 7, 14, 17) if not frame else (3, 8, 15, 16)):
        c.box(x + o, 15 + o + by, 2, 5 - by, hx('#3a342e')); c.r(x + o, 19 + o, 2, 1, INK)
    c.e(2 + o, 7 + o + by, 18 + o, 17 + o + by, wool)
    for (x, y) in [(5, 9), (9, 8), (13, 9), (7, 12), (11, 13), (15, 12)]: c.p(x + o, y + o + by, wool_l); c.p(x + 1 + o, y + 1 + o + by, wool_d)
    c.box(16 + o, 6 + o + by, 6, 6, hx('#4a3e34')); c.p(20 + o, 8 + o + by, hx('#ffd36b')); c.r(20 + o, 10 + o + by, 2, 2, hx('#3a2e26'))
    c.e(13 + o, 2 + o + by, 19 + o, 9 + o + by, horn); c.e(15 + o, 4 + o + by, 18 + o, 7 + o + by, horn_d); c.p(14 + o, 8 + o + by, horn)   # curled horn
    return c.outline()


def foreguard(frame, sentry=False):
    """Foremen's Guard: Deepvein company muscle. Lamp helmet, red-black tabard, a long-hafted pick."""
    c = C(24, 24)
    by = humanoid(c, frame, SKIN[2], hx('#2a1c14'), hx('#4a4a56'), hx('#2a2226'), hx('#17111f'), hair_style='short', belt=hx('#3b2418'), tabard=DV_RED)
    c.r(8, 1 + by, 8, 5, hx('#5a5e68')); c.r(8, 1 + by, 8, 1, hx('#7a7e88')); c.r(7, 5 + by, 10, 1, hx('#43464f'))   # helmet + brim
    c.box(11, 1 + by, 3, 2, BRASS); c.p(12, 1 + by, GLOW)   # lamp
    c.r(11, 13 + by, 2, 2, DV_BLACK)
    c.r(19, 4 + by, 1, 15, hx('#7d5232')); c.r(17, 3 + by, 5, 2, hx('#9aa6b8')); c.p(21, 5 + by, hx('#9aa6b8'))   # pick
    if sentry: c.r(7, 11 + by, 2, 7, hx('#e8eef4')); c.r(15, 11 + by, 2, 7, hx('#e8eef4'))   # snow cloak trim
    return c.outline()


def tallyman(frame):
    """Deepvein Tallyman: the debt clerk. Long black coat, stovepipe hat, a ledger that glows when he reads your name."""
    c = C(24, 24)
    by = humanoid(c, frame, SKIN[0], hx('#3a3a3a'), hx('#2a2a30'), hx('#1f1f24'), hx('#17111f'), hair_style='short', robe=hx('#26262c'), belt=DV_RED)
    c.r(9, -1 + (0 if by else 1), 6, 4, hx('#1f1f24')); c.r(7, 2 + by, 10, 1, hx('#1f1f24')); c.r(9, 1 + by, 6, 1, DV_RED)   # stovepipe hat
    c.r(12, 7 + by, 3, 1, hx('#c9a24a'))   # pince-nez
    c.box(1, 11 + by, 6, 7, hx('#5a3a24')); c.r(2, 12 + by, 4, 5, hx('#efe3b8')); c.r(4, 12 + by, 1, 5, hx('#a39a88'))
    c.p(3, 14 + by, CYAN); c.p(2, 10 + by, CYAN2)   # the ledger's glow
    c.r(18, 9 + by, 1, 6, hx('#e8e4f4'))   # quill
    return c.outline()


def smelter_golem(frame):
    """Hollowforged Smelter: a labor golem rebuilt around a furnace. The belly door leaks slag."""
    c = C(24, 24); by = -1 if frame else 0
    iron, iron_d, iron_l = hx('#5a5552'), hx('#3a3634'), hx('#7a7470')
    for x in ((6, 13) if not frame else (5, 14)):
        c.box(x, 17, 5, 4, iron_d); c.r(x, 20, 5, 1, INK)
    c.box(3, 6 + by, 18, 12, iron); c.r(4, 6 + by, 16, 1, iron_l)
    c.box(7, 9 + by, 10, 7, INK); c.r(8, 10 + by, 8, 5, EMBER_D); c.r(9, 11 + by, 6, 3, EMBER); c.r(11, 12 + by, 2, 1, EMBER2)   # furnace door
    c.box(0, 8 + by, 4, 9, iron_d); c.box(20, 8 + by, 4, 9, iron)
    c.box(0, 16 + by, 4, 3, EMBER_D); c.p(1, 17 + by, EMBER)   # ladle hand
    c.box(8, 1 + by, 8, 6, iron); c.r(10, 3 + by, 5, 1, EMBER); c.p(12, 3 + by, EMBER2)
    c.r(16, 0 + by, 3, 6, hx('#43464f')); c.p(17, 0 + by, hx('#7a7470'))   # flue on the shoulder
    c.p(11, 18, EMBER_D); c.p(12, 19, EMBER)   # drip
    return c.outline()


SLAG_HOUND = dict(body='#3a302c', dark='#241d1b', light='#5a4a44', belly='#ff7a2a', eye='#ffc04a', acc='#ff7a2a')
STALKER = dict(body='#8a8a92', dark='#55555e', light='#b8b8c2', belly='#d6d6de', eye='#9be22e', acc='#3a3a42')
WHITEMANE = dict(body='#d8dee6', dark='#9aa6b8', light='#ffffff', belly='#ffffff', eye='#59e6ff', acc='#ffffff')


def slaghound(frame):
    c = wolf(frame, SLAG_HOUND)
    rnd = random.Random(70 + frame)
    for _ in range(6): x, y = rnd.randrange(4, 18), rnd.randrange(8, 15); c.p(x, y + (1 if frame else 0), EMBER)
    return c.outline()


def stalker(frame, pal=STALKER, big=False):
    """Greyspine Stalker: a long, low mountain cat. Spotted, heavy forepaws, tail held high."""
    W = 28 if big else 24
    c = C(W, W); o = 2 if big else 0; by = 1 if frame else 0
    s = {k: hx(v) for k, v in pal.items()}
    for x in ((3, 6, 15, 18) if not frame else (2, 7, 16, 17)):
        c.box(x + o, 14 + o + by, 2, 6 - by, s['dark']); c.r(x + o, 19 + o, 3, 1, shade(s['dark'], 0.7))
    c.r(0 + o, 6 + o, 2, 8, s['body']); c.r(1 + o, 5 + o, 2, 2, s['body']); c.p(0 + o, 5 + o, s['acc'])   # tail up
    c.box(2 + o, 9 + o + by, 16, 6, s['body']); c.r(3 + o, 9 + o + by, 14, 1, s['light']); c.r(4 + o, 14 + o + by, 11, 1, s['belly'])
    for (x, y) in [(5, 11), (8, 10), (11, 12), (14, 10), (7, 13)]: c.p(x + o, y + o + by, s['acc'])   # spots
    c.box(16 + o, 6 + o + by, 6, 6, s['body']); c.r(21 + o, 9 + o + by, 2, 2, s['light']); c.p(22 + o, 9 + o + by, INK)
    c.r(16 + o, 4 + o + by, 2, 2, s['body']); c.r(20 + o, 4 + o + by, 2, 2, s['body'])   # ears
    c.p(19 + o, 8 + o + by, s['eye']); c.p(17 + o, 8 + o + by, s['eye'])
    c.r(21 + o, 12 + o + by, 2, 1, hx('#f2f2f2'))
    if big:   # Old Whitemane: a mane of frost and a scar
        for y in range(5, 13): c.p(15 + o, y + o + by, s['light']); c.p(14 + o, y + 1 + o + by, s['dark'])
        c.l((17 + o, 6 + o + by), (20 + o, 10 + o + by), hx('#b8423a'))
    return c.outline()


def husk(frame, big=False):
    """Firstforged Husk: an old bronze golem the cartel dumped. Verdigris, cracked plates, one eye still lit."""
    sub = C(24, 24); by = -1 if frame else 0
    for x in ((6, 13) if not frame else (5, 14)):
        sub.box(x, 17, 5, 4, BRONZE_D); sub.r(x, 20, 5, 1, INK)
    sub.box(4, 7 + by, 16, 11, BRONZE); sub.r(5, 7 + by, 14, 1, BRONZE_L)
    sub.l((8, 8 + by), (12, 14 + by), INK); sub.l((12, 14 + by), (15, 11 + by), INK)   # crack
    for (x, y) in [(5, 10), (18, 12), (6, 15), (16, 8)]: sub.p(x, y + by, VERDI); sub.p(x + 1, y + by, shade(VERDI, 0.8))
    sub.box(1, 8 + by, 4, 9, BRONZE_D); sub.box(19, 8 + by, 4, 7, BRONZE)   # one arm shorter: broken
    sub.r(19, 15 + by, 4, 1, INK)
    sub.box(8, 2 + by, 8, 6, BRONZE); sub.r(9, 4 + by, 6, 1, INK); sub.p(13, 4 + by, hx('#ffb03b'))
    if big:   # the Scrapheap King: plates from a dozen golems, a crown of rebar
        im = sub.im.resize((28, 28), Image.NEAREST); c = C(28, 28); c.im.paste(im, (0, 0), im)
        for x in range(8, 20, 3): c.r(x, 0, 1, 3, hx('#8d929e')); c.p(x, 0, BRASS)
        c.box(2, 12, 6, 5, hx('#6a6e78')); c.box(19, 16, 6, 5, hx('#5a5e68')); c.r(10, 18, 8, 2, DV_RED)
        return c.outline()
    return sub.outline()


def crane(frame):
    """Tallymaster Crane: the man who wrote 'acceptable yield loss'. Taller hat, gold chain of office, a ledger like a tombstone."""
    sub = tallyman(frame)
    im = sub.im.resize((28, 28), Image.NEAREST); c = C(28, 28); c.im.paste(im, (0, 0), im)
    c.r(10, 13, 9, 1, BRASS_L); c.p(14, 14, BRASS); c.p(14, 15, BRASS_L)
    c.box(0, 13, 8, 9, hx('#3a2418')); c.r(1, 14, 6, 7, hx('#efe3b8')); c.r(3, 16, 3, 1, DV_RED); c.r(3, 18, 3, 1, DV_RED)
    return c.outline()


# ------------------------------------------------------------------ NPCs (24x24, 2 frames)
def dwarf(frame, skin, hair, torso, legs, boots, **kw):
    """Dwarves: a head shorter, a lot broader. Drawn on the humanoid, then squashed down 2 px."""
    sub = C(24, 24)
    by = humanoid(sub, frame, skin, hair, torso, legs, boots, **kw)
    im = sub.im.resize((26, 22), Image.NEAREST)
    c = C(24, 24); c.im.paste(im, (-1, 2), im)
    return c, by


def hild(frame):
    c, by = dwarf(frame, SKIN[1], hx('#b8562a'), hx('#5a4a3e'), hx('#3a2e28'), hx('#17111f'), hair_style='long', belt=BRASS, tabard=hx('#3f8f5a'))
    c.r(7, 2 + by + 2, 10, 2, hx('#6a6e78')); c.box(11, 1 + by + 2, 3, 2, BRASS); c.p(12, 1 + by + 2, GLOW)   # miner's helmet
    c.r(6, 8 + by + 2, 2, 8, hx('#b8562a')); c.r(16, 8 + by + 2, 2, 8, hx('#b8562a')); c.p(6, 15 + by + 2, BRASS); c.p(17, 15 + by + 2, BRASS)   # braids
    c.r(20, 6 + by + 2, 1, 13, hx('#7d5232')); c.r(18, 5 + by + 2, 5, 2, BRASS_L)   # brass pick
    return c.outline()


def brin(frame):
    c, by = dwarf(frame, SKIN[1], hx('#b8562a'), hx('#6a5a3e'), hx('#3a2e28'), hx('#17111f'), hair_style='short', belt=hx('#3b2418'))
    c.r(9, 11 + by + 2, 6, 2, hx('#c47a3a'))   # a young beard
    c.r(17, 7 + by + 2, 5, 2, BRASS); c.r(21, 7 + by + 2, 1, 2, hx('#9fd6ea'))   # spyglass
    return c.outline()


def ketta(frame):
    c, by = dwarf(frame, SKIN[2], hx('#2a1c14'), hx('#7f8aa0'), hx('#3a2e28'), hx('#17111f'), hair_style='bun', belt=hx('#3b2418'), tabard=hx('#b8862b'))
    c.box(6, 10 + by + 2, 3, 3, hx('#9aa6b8')); c.box(15, 10 + by + 2, 3, 3, hx('#8590a6'))
    c.r(19, 5 + by + 2, 1, 14, hx('#7d5232')); c.box(17, 3 + by + 2, 5, 4, hx('#8d929e'))   # drill hammer
    return c.outline()


def mott(frame):
    c = debtminer(frame)
    c.r(3, 11, 4, 8, hx('#5a4a3a'))   # a bundle of smuggled tags
    return c


def slagg(frame):
    """Slagg: a Firstforged who never stopped. Old bronze, moss in the joints, a steady amber eye, a broken sealing chain on one wrist."""
    c = C(24, 24); by = -1 if frame else 0
    for x in ((5, 13) if not frame else (4, 14)):
        c.box(x, 17, 6, 4, BRONZE_D); c.r(x, 20, 6, 1, INK)
    c.box(3, 6 + by, 18, 12, BRONZE); c.r(4, 6 + by, 16, 1, BRONZE_L); c.r(3, 11 + by, 18, 1, BRONZE_D)
    for (x, y) in [(4, 8), (19, 9), (5, 16), (18, 15), (11, 7)]: c.p(x, y + by, hx('#4a7a3a')); c.p(x + 1, y + by, hx('#6a9a4a'))   # moss
    c.box(9, 8 + by, 6, 5, BRONZE_D); c.r(10, 9 + by, 4, 3, hx('#ffb03b')); c.p(11, 10 + by, hx('#ffe08a'))   # hearth-core, still warm
    c.box(0, 7 + by, 4, 10, BRONZE_D); c.box(20, 7 + by, 4, 10, BRONZE)
    c.r(20, 15 + by, 4, 2, hx('#8d929e')); c.p(23, 17 + by, hx('#8d929e')); c.p(22, 18 + by, hx('#6a6e78'))   # broken chain
    c.box(7, 0 + by, 10, 7, BRONZE); c.r(8, 0 + by, 8, 1, BRONZE_L); c.r(9, 3 + by, 6, 1, INK); c.p(13, 3 + by, hx('#ffb03b')); c.p(14, 3 + by, hx('#ffe08a'))
    return c.outline()


def prof_npc(frame, kind):
    c = C(24, 24)
    if kind == 'abra':      # Hedgewife Abra (Thornmere herbalism): green shawl, herb basket
        by = humanoid(c, frame, SKIN[0], hx('#c9c9cf'), hx('#5a7a3a'), hx('#4a3a2a'), hx('#2b2018'), hair_style='bun', robe=hx('#6a5a3a'))
        c.r(7, 10 + by, 10, 3, hx('#3f6a2e')); c.box(17, 13 + by, 5, 4, hx('#a3703f')); c.p(18, 12 + by, hx('#4ade80')); c.p(20, 12 + by, hx('#e8604f'))
    elif kind == 'tobin':   # Quarryman Tobin (Thornmere mining): flat cap, sledge
        by = humanoid(c, frame, SKIN[2], hx('#3a2418'), hx('#7a6a54'), hx('#3a342e'), hx('#2b2018'), hair_style='short', belt=hx('#3b2418'))
        c.r(7, 2 + by, 10, 2, hx('#5a4a3a')); c.r(13, 4 + by, 4, 1, hx('#5a4a3a'))
        c.r(19, 5 + by, 1, 14, hx('#7d5232')); c.box(17, 3 + by, 5, 3, hx('#6a6e78'))
    elif kind == 'iselle':  # Lampwright Iselle (Thornmere essence): leather apron, a glass lamp of motes
        by = humanoid(c, frame, SKIN[3], hx('#1a1418'), hx('#3a4a6a'), hx('#2a2a3a'), hx('#17111f'), hair_style='long', belt=hx('#c9a24a'))
        c.r(9, 12 + by, 6, 8, hx('#7a5232')); c.box(17, 10 + by, 5, 6, hx('#c9a24a')); c.r(18, 11 + by, 3, 4, hx('#9fd6ea')); c.p(19, 12 + by, hx('#ffffff'))
    elif kind == 'venn':    # Crag-Herbalist Venn (Brasshollow): fur hood, a bundle of sage
        by = humanoid(c, frame, SKIN[1], hx('#5a3a24'), hx('#6a5a4a'), hx('#3a342e'), hx('#2b2018'), hair_style='short', robe=hx('#5a4a3a'))
        c.r(7, 1 + by, 10, 4, hx('#c4b49a')); c.r(7, 4 + by, 2, 5, hx('#c4b49a')); c.r(15, 4 + by, 2, 5, hx('#a39278'))
        c.r(18, 9 + by, 3, 6, hx('#7a9a6a')); c.p(19, 8 + by, hx('#a3c48a')); c.r(18, 13 + by, 3, 1, hx('#7d5232'))
    elif kind == 'durra':   # Seam-Boss Durra (Brasshollow mining): dwarf, iron-grey braids, ore hammer
        c, by = dwarf(frame, SKIN[2], hx('#7a7e88'), hx('#6a4a3a'), hx('#3a2e28'), hx('#17111f'), hair_style='long', belt=BRASS)
        c.r(6, 8 + by + 2, 2, 7, hx('#7a7e88')); c.r(16, 8 + by + 2, 2, 7, hx('#7a7e88'))
        c.r(20, 5 + by + 2, 1, 13, hx('#7d5232')); c.box(18, 3 + by + 2, 5, 4, hx('#8d929e'))
        return c.outline()
    elif kind == 'maelis':  # Forge-Sister Maelis (Brasshollow essence): soot-red robe, tongs holding a forge mote
        by = humanoid(c, frame, SKIN[0], hx('#2a1a14'), hx('#7a2a20'), hx('#4a1a14'), hx('#17111f'), hair_style='long', robe=hx('#6a241c'), belt=BRASS)
        c.r(10, 11 + by, 4, 7, hx('#3a3940'))
        c.r(18, 8 + by, 1, 8, hx('#6a6e78')); c.r(20, 8 + by, 1, 8, hx('#6a6e78')); c.box(18, 5 + by, 4, 4, EMBER); c.p(19, 6 + by, EMBER2)
    return c.outline()


def gen_all():
    strip([rock(i) for i in range(4)]).save('tiles', 'rock.png')
    strip([scree(i) for i in range(4)]).save('tiles', 'scree.png')
    strip([snow(i) for i in range(4)]).save('tiles', 'snow.png')
    strip([slag(i) for i in range(4)]).save('tiles', 'slag.png')
    strip([haulroad(i) for i in range(4)]).save('tiles', 'haulroad.png')
    strip([cliff(i) for i in range(4)]).save('tiles', 'cliff.png')
    strip([scrap(i) for i in range(4)]).save('tiles', 'scrap.png')
    strip([bh_flag(i) for i in range(4)]).save('tiles', 'bh_flag.png')
    bh_inn().save('props', 'bh_inn.png'); bh_store().save('props', 'bh_store.png'); bh_hall().save('props', 'bh_hall.png')
    bh_house(0).save('props', 'bh_house_0.png'); bh_house(1).save('props', 'bh_house_1.png')
    st_office().save('props', 'st_office.png'); st_bunk().save('props', 'st_bunk.png')
    headframe().save('props', 'headframe.png'); headframe(True).save('props', 'headframe_sealed.png')
    smelter().save('props', 'smelter.png'); orecart().save('props', 'orecart.png'); orecart(False).save('props', 'orecart_empty.png')
    slagheap().save('props', 'slagheap.png'); scrapheap().save('props', 'scrapheap.png')
    pine(16, 28, 1).save('props', 'pine_small.png'); pine(22, 38, 2).save('props', 'pine_large.png'); pine(22, 38, 3, True).save('props', 'pine_snow.png')
    boulder(1).save('props', 'boulder.png'); lift().save('props', 'lift.png'); tallydesk().save('props', 'tallydesk.png')
    noticepost().save('props', 'noticepost.png'); anvil().save('props', 'anvil.png')
    for name, fn in [('cragram', cragram), ('foreguard', foreguard), ('tallyman', tallyman), ('smelter', smelter_golem), ('slaghound', slaghound),
                     ('husk', husk), ('stalker', stalker)]:
        strip([fn(0), fn(1)]).save('sprites', f'{name}.png')
    strip([foreguard(0, True), foreguard(1, True)]).save('sprites', 'sentry.png')
    strip([crane(0), crane(1)]).save('sprites', 'crane.png')
    strip([husk(0, True), husk(1, True)]).save('sprites', 'scrapking.png')
    strip([stalker(0, WHITEMANE, True), stalker(1, WHITEMANE, True)]).save('sprites', 'whitemane.png')
    for name, fn in [('hild', hild), ('brin', brin), ('ketta', ketta), ('mott', mott), ('slagg', slagg), ('debtminer', debtminer)]:
        strip([fn(0), fn(1)]).save('npcs', f'{name}.png')
    for k in ('abra', 'tobin', 'iselle', 'venn', 'durra', 'maelis'):
        strip([prof_npc(0, k), prof_npc(1, k)]).save('npcs', f'{k}.png')


def preview():
    S = 3
    names = ['tiles/rock.png', 'tiles/scree.png', 'tiles/snow.png', 'tiles/slag.png', 'tiles/haulroad.png', 'tiles/cliff.png', 'tiles/scrap.png', 'tiles/bh_flag.png',
             'props/bh_inn.png', 'props/bh_store.png', 'props/bh_hall.png', 'props/bh_house_0.png', 'props/bh_house_1.png', 'props/st_office.png', 'props/st_bunk.png',
             'props/headframe.png', 'props/headframe_sealed.png', 'props/smelter.png', 'props/orecart.png', 'props/slagheap.png', 'props/scrapheap.png',
             'props/pine_small.png', 'props/pine_large.png', 'props/pine_snow.png', 'props/boulder.png', 'props/lift.png', 'props/tallydesk.png', 'props/noticepost.png', 'props/anvil.png',
             'sprites/cragram.png', 'sprites/foreguard.png', 'sprites/sentry.png', 'sprites/tallyman.png', 'sprites/smelter.png', 'sprites/slaghound.png', 'sprites/husk.png', 'sprites/stalker.png',
             'sprites/crane.png', 'sprites/scrapking.png', 'sprites/whitemane.png',
             'npcs/hild.png', 'npcs/brin.png', 'npcs/ketta.png', 'npcs/mott.png', 'npcs/slagg.png', 'npcs/debtminer.png',
             'npcs/abra.png', 'npcs/tobin.png', 'npcs/iselle.png', 'npcs/venn.png', 'npcs/durra.png', 'npcs/maelis.png']
    sheet = Image.new('RGBA', (1500, 900), hx('#5c574f'))
    x = y = 8; rowh = 0
    for n in names:
        im = Image.open(os.path.join(OUT, n)).convert('RGBA'); im = im.resize((im.width * S, im.height * S), Image.NEAREST)
        if x + im.width > 1490: x = 8; y += rowh + 8; rowh = 0
        sheet.paste(im, (x, y), im); x += im.width + 10; rowh = max(rowh, im.height)
    sheet.save('/tmp/anvil_preview.png')


if __name__ == '__main__':
    gen_all()
    if '--preview' in sys.argv: preview()
    print('anvil reaches art written')
