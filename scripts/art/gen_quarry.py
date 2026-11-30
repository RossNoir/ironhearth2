#!/usr/bin/env python3
"""Project Ironhearth - Ashen Quarry art (v0.20). 1x authored, drawn 2x in game.
Run: python3 scripts/art/gen_quarry.py [--preview]

A shared zone east of Thornmere: a terraced open pit cut in grey ash and pale stone, its floor flooded with
Fallow sludge from spent cells. Ashwatch is an Open Hearth militia outpost on the rim (timber palisade, hearth-orange
banners, canvas tents). The Halcyon Compact's expedition camp is white canvas, blue trim and tall lamp-towers.
Deepvein blasters work the benches beside Hollowforged crushers; the Plaugist live in the ash at the bottom.
"""
import os, sys, random
sys.path.insert(0, os.path.dirname(__file__))
from gen_gatewall import C, hx, shade, strip, roof, window, humanoid, INK, GLOW, GLOW2, CYAN, CYAN2, SKIN, OUT
from gen_town import walls, door, ROOFS
from gen_anvil import dwarf, BRASS, BRASS_L, DV_RED, DV_BLACK, EMBER, EMBER2, EMBER_D
from PIL import Image

ASH = '#7d7a74'; ASH_D = '#5f5c57'; ASH_L = '#9a968e'
BENCH = '#a39d90'; BENCH_D = '#857f73'; BENCH_L = '#bdb7a9'
FLOOR = '#4a4844'; FLOOR_D = '#36342f'
TIMBER = hx('#6a4a2c'); TIMBER_D = hx('#45301c'); TIMBER_L = hx('#8a6440')
HEARTH = hx('#d9622a'); HEARTH_L = hx('#f08a3a'); HEARTH_GOLD = hx('#e8c25a')   # Open Hearth colours
HC_WHITE = hx('#e8ecf2'); HC_WHITE_D = hx('#b8c0cc'); HC_BLUE = hx('#3a5a9a'); HC_BLUE_L = hx('#5a86c8'); LAMP = hx('#cfe8ff')   # Halcyon Compact
FALLOW = hx('#7a9a3a'); FALLOW_L = hx('#a6c84a'); FALLOW_D = hx('#4a6a2a'); CELL = hx('#8a6aa8'); CELL_D = hx('#5a4a6e'); CELL_L = hx('#b89ad8')
PL_SKIN = hx('#9aa88a'); PL_SKIN_D = hx('#76846a')   # Plaugist: grey-green, blotched


# ------------------------------------------------------------------ TILES (16x16, 4 variants)
def speckle(base, cols, seed, n=40, extra=None):
    rnd = random.Random(seed)
    c = C(16, 16); c.r(0, 0, 16, 16, hx(base))
    for _ in range(n): c.p(rnd.randrange(16), rnd.randrange(16), hx(rnd.choice(cols)))
    if extra: extra(c, rnd)
    return c


def ash(seed):
    def ex(c, rnd):
        if rnd.random() < 0.5: c.p(rnd.randrange(16), rnd.randrange(16), EMBER_D)   # a cinder
        if seed % 2: c.r(rnd.randrange(12), rnd.randrange(14), 4, 1, hx(ASH_D))
    return speckle(ASH, [ASH_D, ASH_L, '#6e6b65', '#8a867e'], 300 + seed, 55, ex)


def bench(seed):
    def ex(c, rnd):
        for _ in range(2):   # drill holes and chisel scores
            x, y = rnd.randrange(2, 14), rnd.randrange(2, 14); c.p(x, y, hx(BENCH_D)); c.p(x, y + 1, hx('#6e695f'))
        if seed % 2 == 0: c.r(0, rnd.randrange(16), 16, 1, hx(BENCH_D))
    return speckle(BENCH, [BENCH_D, BENCH_L, '#958f82', '#aea89a'], 320 + seed, 40, ex)


def pitfloor(seed):
    def ex(c, rnd):
        if rnd.random() < 0.6: x, y = rnd.randrange(14), rnd.randrange(15); c.r(x, y, 3, 1, FALLOW_D)   # a damp green seam
        if rnd.random() < 0.3: c.p(rnd.randrange(16), rnd.randrange(16), CELL_D)
    return speckle(FLOOR, [FLOOR_D, '#5a5752', '#423f3a', '#3e4a32'], 340 + seed, 50, ex)


def qwall(seed):
    """Quarry wall face: layered strata, ochre and grey, drill scars."""
    rnd = random.Random(360 + seed)
    c = C(16, 16)
    bands = ['#8a8478', '#6e695f', '#9a8a6a', '#7a756a', '#5f5a50']
    y = 0
    while y < 16:
        h = rnd.choice([2, 3, 4]); c.r(0, y, 16, h, hx(rnd.choice(bands))); c.r(0, y, 16, 1, shade(hx(bands[0]), 1.1)); y += h
    for _ in range(3): x = rnd.randrange(16); c.r(x, rnd.randrange(8), 1, rnd.randrange(3, 8), hx('#4a463f'))
    return c


def fortyard(seed):
    def ex(c, rnd):
        if seed % 2: c.r(0, 7, 16, 2, TIMBER); c.r(0, 7, 16, 1, TIMBER_L); c.p(rnd.randrange(16), 8, TIMBER_D)   # a duckboard
    return speckle('#7a6a52', ['#6a5a44', '#8a7a60', '#5f5040'], 380 + seed, 45, ex)


def palisade(seed):
    """Sharpened stakes, lashed: drawn as a wall tile."""
    rnd = random.Random(400 + seed)
    c = C(16, 16)
    for x in range(0, 16, 4):
        top = rnd.choice([0, 1, 2]); col = rnd.choice([TIMBER, TIMBER_L, shade(TIMBER, 0.9)])
        c.r(x, top + 2, 4, 14 - top, col); c.r(x + 1, top, 2, 2, col); c.r(x + 3, top + 2, 1, 14 - top, TIMBER_D)
    c.r(0, 6, 16, 1, hx('#3a2a1a')); c.r(0, 11, 16, 1, hx('#3a2a1a'))   # lashings
    return c


# ------------------------------------------------------------------ BUILDINGS
def picket_inn():
    """The Picket: militia canteen & inn. Long timber barracks, plank roof, Open Hearth banner, a lit porch."""
    W, H = 78, 52
    c = C(W, H)
    walls(c, 2, 24, W - 4, 27, plaster='#8a6a46', timber='#45301c', posts=[2, 20, 38, 56, W - 5])
    for y in range(27, 50, 3): c.r(3, y, W - 6, 1, hx('#7a5a3a'))   # planking
    for x in (8, 26, 60): window(c, x, 31)
    door(c, 43, 34, 16, '#5a3a24')
    c.r(38, 30, 18, 2, TIMBER_D); c.r(38, 30, 18, 1, TIMBER_L); c.r(39, 32, 1, 18, TIMBER); c.r(54, 32, 1, 18, TIMBER)   # porch
    roof(c, 0, 6, W, 19, hx('#7a5a3a'), hx('#5a4028'), hx('#9a7a50')); c.r(0, 24, W, 1, hx('#2a1b12'))
    c.r(0, 4, W, 3, hx('#5a4028')); c.r(0, 4, W, 1, hx('#9a7a50'))
    c.r(66, 0, 7, 8, hx('#5a5e68')); c.r(66, 0, 7, 1, hx('#7a7e88'))
    for bx in (12, 60):   # Open Hearth banners: an orange field, a gold hearth
        c.r(bx, 24, 7, 13, HEARTH); c.r(bx, 24, 7, 1, HEARTH_L); c.r(bx + 2, 28, 3, 3, HEARTH_GOLD); c.p(bx + 3, 27, hx('#fff2b0'))
        c.p(bx, 37, HEARTH); c.p(bx + 3, 37, HEARTH); c.p(bx + 6, 37, HEARTH)
    c.r(45, 26, 1, 4, INK); c.box(43, 28, 6, 5, hx('#c9a24a')); c.p(45, 29, GLOW); c.p(46, 30, GLOW2)   # porch lantern
    return c.outline()


def aq_store():
    """Ashwatch Quartermaster: plank store with a shuttered counter and supply crates outside."""
    W, H = 58, 44
    c = C(W, H)
    walls(c, 2, 20, W - 4, 23, plaster='#8a6a46', timber='#45301c', posts=[2, 28, W - 5])
    for y in range(23, 42, 3): c.r(3, y, W - 6, 1, hx('#7a5a3a'))
    c.r(6, 26, 18, 9, hx('#2a1b12')); c.r(7, 27, 16, 7, hx('#c9a24a')); c.r(7, 27, 16, 2, hx('#e8c25a'))   # counter window
    c.r(5, 24, 20, 2, HEARTH); c.r(5, 24, 20, 1, HEARTH_L)   # awning
    door(c, 34, 27, 15, '#5a3a24')
    roof(c, 0, 4, W, 17, hx('#7a5a3a'), hx('#5a4028'), hx('#9a7a50')); c.r(0, 20, W, 1, hx('#2a1b12'))
    for (x, y) in ((44, 34), (50, 37), (46, 39)): c.box(x, y, 6, 5, hx('#a07a46')); c.r(x, y + 2, 6, 1, hx('#6a4a28'))
    return c.outline()


def command_post():
    """Captain's command post: a squat log house under a big map-board, Open Hearth standard on the roof."""
    W, H = 62, 50
    c = C(W, H)
    walls(c, 2, 24, W - 4, 25, plaster='#7a5a3a', timber='#45301c', posts=[2, 20, 40, W - 5])
    for y in range(26, 48, 4): c.r(3, y, W - 6, 2, hx('#6a4a2c')); c.r(3, y, W - 6, 1, hx('#8a6440'))   # logs
    window(c, 8, 30); window(c, 46, 30)
    door(c, 26, 31, 17, '#4a3020')
    roof(c, 0, 10, W, 15, hx('#5a5e68'), hx('#43464f'), hx('#7a7e88')); c.r(0, 24, W, 1, hx('#2a1b12'))
    c.r(29, 0, 1, 12, hx('#3a2a1a')); c.r(30, 1, 10, 6, HEARTH); c.r(30, 1, 10, 1, HEARTH_L); c.r(33, 3, 3, 2, HEARTH_GOLD)   # standard
    c.box(14, 17, 34, 7, hx('#efe3b8')); c.r(16, 19, 8, 3, hx('#8a8478')); c.e(28, 18, 36, 23, hx('#7d7a74')); c.r(40, 19, 6, 1, DV_RED); c.p(44, 21, HC_BLUE)   # the map board
    return c.outline()


def assay_house():
    """The Assay House on the pit floor: dressed stone, iron vault doors under three cartel seals and a Compact sun."""
    W, H = 84, 62
    c = C(W, H)
    c.box(2, 22, W - 4, 39, hx('#6e6a62'))
    rnd = random.Random(7)
    for y in range(24, 60, 4):
        off = 0 if (y // 4) % 2 else 4
        for x in range(3 + off, W - 4, 8): c.r(x, y, 7, 3, hx(rnd.choice(['#77736a', '#827e74', '#6a665e']))); c.r(x, y, 7, 1, hx('#8f8b80'))
    c.box(28, 30, 28, 31, hx('#3a3a42')); c.r(29, 31, 26, 29, hx('#4a4a54'))   # vault doors
    c.r(41, 31, 2, 29, hx('#2a2a32'))
    for y in (36, 46, 54): c.r(29, y, 26, 2, hx('#6a6e78')); c.r(29, y, 26, 1, hx('#8d929e'))   # iron bands
    for i, col in enumerate((DV_RED, CELL, hx('#59e6ff'))):   # Deepvein, Lumen, Meridian wax seals
        c.e(31 + i * 8, 40, 37 + i * 8, 46, col); c.p(33 + i * 8, 42, shade(col, 1.4))
    c.e(47, 48, 55, 56, hx('#e8c25a')); c.p(50, 51, hx('#fff2b0')); c.p(51, 52, hx('#fff2b0'))   # the Compact sun, newest
    c.box(0, 14, W, 9, hx('#5a564e')); c.r(0, 14, W, 2, hx('#8a8478'))   # cornice
    c.box(30, 4, 24, 11, hx('#5a564e')); c.r(32, 6, 20, 6, hx('#efe3b8')); c.r(35, 8, 14, 1, hx('#3a3a42')); c.r(35, 10, 10, 1, hx('#3a3a42'))   # 'ASSAY' plaque
    for x in (6, 70): c.box(x, 26, 8, 10, hx('#2a2a32')); c.r(x + 1, 27, 6, 8, hx('#3e4a32'))   # barred slots, green-lit from inside
    return c.outline()


# ------------------------------------------------------------------ PROPS
def watchtower():
    W, H = 30, 58
    c = C(W, H)
    for x in (5, 23): c.r(x, 18, 2, 40, TIMBER); c.r(x, 18, 1, 40, TIMBER_L)
    c.l((6, 30), (24, 44), TIMBER_D); c.l((24, 30), (6, 44), TIMBER_D)
    c.box(2, 12, 26, 8, TIMBER_L); c.r(3, 13, 24, 1, hx('#a07a50'))
    for x in range(3, 27, 4): c.r(x, 8, 2, 5, TIMBER)
    c.r(1, 0, 28, 9, hx('#5a4028')); c.r(1, 0, 28, 1, hx('#8a6440'))
    c.box(11, 9, 4, 4, hx('#c9a24a')); c.p(12, 10, GLOW)
    c.r(26, 2, 1, 8, INK); c.r(27, 2, 3, 3, HEARTH)
    return c.outline()


def tent(canvas='#b8a47a', trim='#8a7a58', w=36, h=26, lamp=False, flag=None):
    c = C(w, h); cv, cd = hx(canvas), hx(trim)
    for i in range(h - 6):
        half = int((i + 1) * (w / 2 - 2) / (h - 6))
        c.r(w // 2 - half, 2 + i, half * 2, 1, cv if i % 5 else cd)
    c.r(w // 2 - 1, 2, 2, h - 6, cd)
    c.r(w // 2 - 4, h - 12, 8, 8, hx('#2a1b12')); c.r(w // 2 - 3, h - 11, 3, 7, shade(cv, 0.7))   # flap open
    c.r(1, h - 4, w - 2, 1, shade(cd, 0.7))
    c.r(w // 2, 0, 1, 3, INK)
    if lamp: c.box(w // 2 + 4, 1, 3, 4, hx('#c9d8f0')); c.p(w // 2 + 5, 2, LAMP)
    if flag: c.r(w // 2 + 1, 0, 5, 3, flag)
    return c.outline()


def lamptower():
    """Halcyon lamp-tower: a slim white mast, a glass lamp the size of a man, guy-wires."""
    W, H = 22, 60
    c = C(W, H)
    c.r(10, 14, 2, 46, HC_WHITE_D); c.r(10, 14, 1, 46, HC_WHITE)
    for y in range(20, 58, 8): c.r(9, y, 4, 1, HC_BLUE)
    c.l((10, 20), (1, 58), hx('#6a7280')); c.l((11, 20), (20, 58), hx('#6a7280'))
    c.box(5, 2, 12, 13, hx('#c9a24a')); c.r(6, 3, 10, 11, LAMP); c.r(8, 5, 6, 7, hx('#ffffff')); c.r(5, 0, 12, 2, HC_BLUE)
    c.box(7, 56, 8, 4, hx('#8d929e'))
    return c.outline()


def tripod():
    W, H = 20, 26
    c = C(W, H)
    c.l((10, 8), (2, 25), TIMBER_L); c.l((10, 8), (18, 25), TIMBER_L); c.l((10, 8), (10, 25), TIMBER)
    c.box(5, 3, 11, 6, hx('#c9a24a')); c.r(6, 4, 9, 4, hx('#8a6a2a')); c.e(13, 3, 19, 9, hx('#9fd6ea')); c.p(15, 5, hx('#ffffff'))
    return c.outline()


def charges():
    """Deepvein blasting charges: red-banded kegs with a tangle of fuse."""
    W, H = 24, 20
    c = C(W, H)
    for (x, y) in ((1, 8), (9, 9), (5, 2)):
        c.box(x, y, 9, 10, hx('#6a4a2c')); c.r(x, y + 3, 9, 2, DV_RED); c.r(x, y + 7, 9, 1, DV_BLACK); c.r(x + 1, y, 7, 1, hx('#8a6440'))
    c.l((14, 4), (22, 1), hx('#e8d8a8')); c.l((22, 1), (21, 7), hx('#e8d8a8')); c.p(21, 7, EMBER)
    return c.outline()


def blastshed():
    W, H = 36, 30
    c = C(W, H)
    c.box(2, 10, 32, 19, hx('#5a5e68')); c.r(3, 11, 30, 1, hx('#7a7e88'))
    for x in range(4, 33, 4): c.r(x, 12, 1, 16, hx('#43464f'))   # corrugated
    c.r(13, 15, 10, 14, hx('#2a2226')); c.r(14, 16, 8, 13, DV_RED); c.r(17, 20, 2, 2, hx('#efe3b8'))   # door with a skull-ish warning
    c.r(0, 6, 36, 5, hx('#43464f')); c.r(0, 6, 36, 1, hx('#7a7e88'))
    c.r(26, 2, 6, 4, DV_RED); c.r(26, 2, 6, 1, DV_RED)
    return c.outline()


def cellheap():
    """Spent crystal cells dumped in a heap: dull violet glass, cracked casings, a green Fallow seep at the foot."""
    W, H = 36, 22
    c = C(W, H)
    c.e(2, 10, 34, 22, FALLOW_D); c.e(5, 12, 31, 21, FALLOW)
    rnd = random.Random(11)
    for _ in range(16):
        x, y = rnd.randrange(5, 28), rnd.randrange(2, 13)
        c.box(x, y, 4, 6, rnd.choice([CELL_D, CELL, hx('#6a6a74')])); c.p(x + 1, y + 1, rnd.choice([CELL_L, hx('#8d929e')]))
        c.r(x, y + 2, 4, 1, hx('#c9a24a'))
    c.p(14, 15, FALLOW_L); c.p(22, 17, FALLOW_L)
    return c.outline()


def deadtree(seed):
    rnd = random.Random(500 + seed)
    W, H = 26, 38
    c = C(W, H); col = hx('#4a443c'); col_l = hx('#6a645a')
    c.r(12, 14, 3, 24, col); c.r(12, 14, 1, 24, col_l)
    for _ in range(6):
        y = rnd.randrange(4, 22); d = rnd.choice([-1, 1]); ln = rnd.randrange(4, 10)
        c.l((13, y + 6), (13 + d * ln, y), col); c.p(13 + d * ln, y - 1, col_l)
    c.r(9, 36, 9, 2, hx('#3a352f'))
    return c.outline()


def drillrig():
    W, H = 30, 42
    c = C(W, H)
    c.r(13, 0, 4, 34, hx('#8a6a2a')); c.r(13, 0, 1, 34, hx('#c9a24a'))
    c.l((14, 2), (3, 34), hx('#6a6e78')); c.l((15, 2), (26, 34), hx('#6a6e78'))
    c.box(6, 28, 18, 8, DV_BLACK); c.r(7, 29, 16, 2, DV_RED); c.r(14, 34, 2, 8, hx('#8d929e'))
    c.box(19, 18, 8, 7, hx('#5a5e68')); c.p(22, 20, EMBER)
    return c.outline()


# ------------------------------------------------------------------ ENEMIES (24x24 / rares 28x28, 2 frames)
def vulture(frame):
    """Ash Vulture: grey-black, a bald red head, wings half-mantled over carrion."""
    c = C(24, 24); by = 0 if frame else -1
    wing = hx('#3a3836'); wing_l = hx('#5a5752'); body = hx('#4a4642')
    if frame:   # wings up
        for i in range(8): c.r(1 + i, 3 + i, 4, 2, wing); c.r(19 - i, 3 + i, 4, 2, wing)
    else:
        for i in range(8): c.r(0 + i, 9 + i // 2, 5, 2, wing); c.r(19 - i, 9 + i // 2, 5, 2, wing)
        c.r(0, 9, 5, 1, wing_l); c.r(19, 9, 5, 1, wing_l)
    c.box(8, 9 + by, 9, 9, body); c.r(9, 9 + by, 7, 1, wing_l)
    c.r(9, 7 + by, 6, 3, hx('#e8e0d0'))   # ruff
    c.box(13, 3 + by, 5, 5, hx('#c94a3a')); c.p(16, 4 + by, INK); c.r(17, 5 + by, 3, 2, hx('#d9c48a')); c.p(19, 6 + by, INK)
    c.r(10, 18, 1, 3, hx('#d9c48a')); c.r(14, 18, 1, 3, hx('#d9c48a'))
    return c.outline()


def blaster(frame, corik=False):
    """Deepvein Blaster: goggles, scorched leather, a bandolier of charges, a lit fuse-stick."""
    c = C(24, 24)
    by = humanoid(c, frame, SKIN[1], hx('#3a2418'), hx('#5a4632') if not corik else hx('#6a5a46'), hx('#3a2e28'), hx('#17111f'), hair_style='short', belt=hx('#3b2418'))
    c.r(9, 6 + by, 7, 2, hx('#2a2a30')); c.p(12, 6 + by, hx('#9fd6ea')); c.p(14, 6 + by, hx('#9fd6ea'))   # goggles
    if not corik:
        c.l((8, 11 + by), (15, 17 + by), DV_RED); c.r(9, 12 + by, 2, 2, DV_RED); c.r(12, 14 + by, 2, 2, DV_RED)   # bandolier of charges
        c.r(18, 8 + by, 1, 8, hx('#7d5232')); c.p(18, 7 + by, EMBER); c.p(19, 6 + by, EMBER2)   # fuse-stick
    else:   # Corik: the Deepvein patch cut off, a scarf, an unlit fuse kept as a keepsake
        c.r(10, 11 + by, 4, 2, hx('#c9a24a')); c.r(8, 10 + by, 8, 2, hx('#3f6a8a'))
        c.r(18, 10 + by, 1, 6, hx('#7d5232'))
    return c.outline()


def crusher(frame):
    """Hollowforged Crusher: a quarry golem, slab shoulders, two stone-breaking mauls for hands."""
    c = C(24, 24); by = -1 if frame else 0
    iron, iron_d, iron_l = hx('#6a665e'), hx('#45423c'), hx('#8a857c')
    for x in ((6, 13) if not frame else (5, 14)):
        c.box(x, 17, 5, 4, iron_d); c.r(x, 20, 5, 1, INK)
    c.box(4, 7 + by, 16, 11, iron); c.r(5, 7 + by, 14, 1, iron_l); c.r(4, 12 + by, 16, 1, iron_d)
    c.box(9, 2 + by, 6, 5, iron); c.r(10, 4 + by, 4, 1, LAMP if frame else hx('#59e6ff'))
    c.box(0, 6 + by, 5, 7, iron_d); c.box(19, 6 + by, 5, 7, iron)   # shoulders
    c.box(0, 13 + by, 5, 6, hx('#5a5e68')); c.r(0, 13 + by, 5, 1, hx('#8d929e'))   # mauls
    c.box(19, 13 + by, 5, 6, hx('#5a5e68')); c.r(19, 13 + by, 5, 1, hx('#8d929e'))
    c.r(10, 9 + by, 4, 2, hx('#c9a24a'))   # serial plate
    return c.outline()


def surveyor(frame, captain=False):
    """Halcyon Surveyor: white long-coat, blue sash, a brass eyepiece, a lamp-staff that reads the rock."""
    c = C(24, 24)
    by = humanoid(c, frame, SKIN[0], hx('#d9c48a') if not captain else hx('#2a2a30'), HC_WHITE, HC_WHITE_D, hx('#3a3a42'), hair_style='short' if not captain else 'long',
                  robe=HC_WHITE_D, belt=HC_BLUE, cape=HC_BLUE if captain else None)
    c.r(8, 12 + by, 8, 1, HC_BLUE_L); c.p(12, 15 + by, HC_BLUE)
    c.box(13, 5 + by, 3, 3, hx('#c9a24a')); c.p(14, 6 + by, hx('#9fd6ea'))   # eyepiece
    c.r(19, 4 + by, 1, 16, hx('#c9a24a')); c.box(17, 1 + by, 5, 4, LAMP); c.p(19, 2 + by, hx('#ffffff'))   # lamp-staff
    if captain:
        c.r(7, 1 + by, 10, 2, HC_BLUE); c.r(11, 0 + by, 2, 1, HC_WHITE)   # captain's cap
    return c.outline()


def cwarden(frame):
    """Compact Warden: white plate, blue tabard with the lamp-sun, a tall shield with a lamp set in its boss."""
    c = C(24, 24)
    by = humanoid(c, frame, SKIN[2], hx('#2a1c14'), HC_WHITE_D, hx('#8d929e'), hx('#3a3a42'), hair_style='short', tabard=HC_BLUE, belt=hx('#c9a24a'))
    c.r(8, 1 + by, 8, 5, HC_WHITE); c.r(8, 1 + by, 8, 1, hx('#ffffff')); c.r(8, 5 + by, 8, 1, HC_WHITE_D); c.r(12, 3 + by, 3, 1, INK)   # helm
    c.box(0, 8 + by, 7, 12, HC_WHITE); c.r(1, 9 + by, 5, 10, HC_WHITE_D); c.box(2, 12 + by, 3, 3, hx('#c9a24a')); c.p(3, 13 + by, LAMP)   # shield
    c.r(19, 6 + by, 1, 12, hx('#8d929e')); c.p(19, 5 + by, hx('#cfd6e0'))
    return c.outline()


def ashlung(frame):
    """Plaugist Ashlung: hunched, grey-green blotched skin, a rag over the mouth, coughing ash."""
    c = C(24, 24)
    by = humanoid(c, frame, PL_SKIN, hx('#5a5a4a'), hx('#5a5244'), hx('#3e3a32'), hx('#2b2018'), hair_style='long', robe=hx('#4a4438'))
    for (x, y) in ((9, 5), (14, 8), (10, 13), (15, 15)): c.p(x, y + by, PL_SKIN_D); c.p(x + 1, y + by, FALLOW_D)
    c.r(11, 8 + by, 5, 2, hx('#8a8276'))   # rag mask
    c.p(17, 6 + by, hx('#b8b4aa')); c.p(19, 5 + by, hx('#9a968e')); c.p(20, 3 + by, hx('#7d7a74'))   # ash cough
    c.p(13, 6 + by, FALLOW_L)   # one eye gone green
    return c.outline()


def celleater(frame):
    """Plaugist Cell-Eater: swollen from chewing spent cells; violet crystal grows out of the shoulders."""
    sub = C(24, 24)
    by = humanoid(sub, frame, PL_SKIN, hx('#3a3a32'), hx('#4a4438'), hx('#3e3a32'), hx('#2b2018'), hair_style='bald')
    im = sub.im.resize((28, 24), Image.NEAREST); c = C(24, 24); c.im.paste(im, (-2, 0), im)
    for (x, y, h) in ((4, 9, 5), (6, 7, 4), (17, 8, 5), (19, 10, 3), (11, 1, 3)):
        c.r(x, y + by, 2, h, CELL); c.p(x, y + by, CELL_L)
    c.e(8, 12 + by, 16, 19 + by, PL_SKIN_D); c.p(11, 15 + by, CELL)   # swollen belly, glowing
    c.p(14, 6 + by, CELL_L)
    return c.outline()


def ninefold(frame):
    """Old Ninefold: a Hollowforged bucket-wheel excavator walking on two legs, its wheel still turning."""
    c = C(28, 28); by = -1 if frame else 0
    iron, iron_d = hx('#6a665e'), hx('#45423c')
    for x in ((8, 16) if not frame else (7, 17)):
        c.box(x, 21, 5, 6, iron_d); c.r(x, 26, 5, 1, INK)
    c.box(6, 11 + by, 16, 11, hx('#b8862b')); c.r(7, 11 + by, 14, 1, hx('#d9a83a')); c.r(6, 16 + by, 16, 1, hx('#8a6420'))   # yellow body
    c.box(10, 14 + by, 7, 5, INK); c.r(11, 15 + by, 5, 3, hx('#59e6ff') if frame else LAMP)
    # the wheel: rim, spokes, buckets
    cx, cy = 7, 8 + by
    c.e(cx - 7, cy - 7, cx + 7, cy + 7, iron_d); c.e(cx - 5, cy - 5, cx + 5, cy + 5, (0, 0, 0, 0))
    rot = 0 if frame else 1
    for i, (dx, dy) in enumerate(((0, -7), (5, -5), (7, 0), (5, 5), (0, 7), (-5, 5), (-7, 0), (-5, -5))):
        if (i + rot) % 2 == 0: c.box(cx + dx - 1, cy + dy - 1, 3, 3, hx('#8d929e')); c.p(cx + dx, cy + dy, INK)
    c.l((cx - 4, cy), (cx + 4, cy), iron); c.l((cx, cy - 4), (cx, cy + 4), iron)
    c.r(12, 9 + by, 10, 2, iron)   # boom
    c.r(21, 4 + by, 3, 8, hx('#5a5e68')); c.r(21, 3 + by, 3, 1, hx('#7a7e88'))   # exhaust
    c.r(13, 12 + by, 3, 1, hx('#efe3b8'))   # stencilled 9
    return c.outline()


def motherash(frame):
    """Mother Ash: the Plaugist matriarch. Tall, a shawl of ash-cloth, a crown of spent cells grown into her brow."""
    sub = ashlung(frame)
    im = sub.im.resize((28, 28), Image.NEAREST); c = C(28, 28); c.im.paste(im, (0, 0), im)
    by = -1 if frame else 0
    for x in range(8, 20, 3): c.r(x, 0 + by, 2, 4, CELL); c.p(x, 0 + by, CELL_L)   # cell crown
    c.r(4, 12, 20, 3, hx('#6a665e')); c.r(4, 12, 20, 1, hx('#8a857c'))   # shawl
    c.r(22, 5, 1, 20, hx('#4a443c')); c.e(20, 2, 25, 7, FALLOW); c.p(22, 4, FALLOW_L)   # staff with a Fallow bulb
    return c.outline()


# ------------------------------------------------------------------ NPCs (24x24, 2 frames)
def marr(frame):
    """Captain Ysolde Marr, Open Hearth militia: steel breastplate, hearth-orange tabard, cropped grey hair, a sabre."""
    c = C(24, 24)
    by = humanoid(c, frame, SKIN[1], hx('#9aa6b8'), hx('#8d929e'), hx('#3a342e'), hx('#17111f'), hair_style='short', tabard=HEARTH, belt=hx('#3b2418'), cape=hx('#5a4028'))
    c.r(8, 11 + by, 8, 1, hx('#cfd6e0'))
    c.p(11, 13 + by, HEARTH_GOLD); c.p(12, 13 + by, HEARTH_GOLD)
    c.r(19, 9 + by, 1, 9, hx('#cfd6e0')); c.r(18, 15 + by, 3, 1, hx('#c9a24a'))   # sabre
    c.r(9, 9 + by, 1, 2, hx('#b06a5a'))   # an old scar
    return c.outline()


def trainer(frame, kind):
    c = C(24, 24)
    if kind == 'orrin':   # Field-Medic Orrin (herbalism): militia green, satchel of herbs, bandage roll
        by = humanoid(c, frame, SKIN[2], hx('#2a1c14'), hx('#5a7a4a'), hx('#3a342e'), hx('#2b2018'), hair_style='short', belt=hx('#3b2418'))
        c.r(8, 11 + by, 8, 1, HEARTH); c.box(16, 12 + by, 5, 5, hx('#a07a46')); c.p(17, 11 + by, hx('#86efac')); c.p(19, 11 + by, hx('#4ade80'))
        c.r(9, 14 + by, 3, 3, hx('#efe3b8')); c.p(10, 15 + by, hx('#e8604f'))
    elif kind == 'gruda':  # Sapper Gruda (mining): dwarf, round helmet, powder horn and a short pick
        c, by = dwarf(frame, SKIN[3], hx('#2a1c14'), hx('#6a5a46'), hx('#3a2e28'), hx('#17111f'), hair_style='short', belt=hx('#3b2418'), tabard=HEARTH)
        c.r(7, 3 + by, 10, 3, hx('#6a6e78')); c.r(7, 3 + by, 10, 1, hx('#8d929e'))
        c.r(5, 12 + by, 3, 4, hx('#e8d8a8')); c.r(20, 6 + by, 1, 12, hx('#7d5232')); c.r(18, 6 + by, 5, 2, hx('#9aa6b8'))
        return c.outline()
    elif kind == 'teo':   # Lampwarden Teo (essence): long coat, a cage-lantern of motes, spectacles
        by = humanoid(c, frame, SKIN[0], hx('#c9c9cf'), hx('#4a4a6a'), hx('#2a2a3a'), hx('#17111f'), hair_style='short', robe=hx('#3a3a5a'), belt=HEARTH)
        c.r(11, 6 + by, 5, 1, hx('#c9a24a'))
        c.r(19, 6 + by, 1, 4, INK); c.box(17, 10 + by, 5, 7, hx('#c9a24a')); c.r(18, 11 + by, 3, 5, hx('#c084fc')); c.p(19, 12 + by, hx('#f0d0ff'))
    return c.outline()


def wren(frame):
    """Wren of the Ash: a Plaugist who still carries water to the others. Hood, patched shawl, a clay water jar."""
    c = C(24, 24)
    by = humanoid(c, frame, PL_SKIN, hx('#4a4a3a'), hx('#6a6252'), hx('#4a4438'), hx('#2b2018'), hair_style='long', robe=hx('#5a5244'))
    c.r(7, 1 + by, 10, 4, hx('#7a7262')); c.r(7, 4 + by, 2, 7, hx('#7a7262')); c.r(15, 4 + by, 2, 6, hx('#6a6252'))   # hood
    for (x, y) in ((10, 8), (14, 13)): c.p(x, y + by, PL_SKIN_D)
    c.box(16, 11 + by, 6, 7, hx('#a0603a')); c.r(17, 11 + by, 4, 1, hx('#c47a4a')); c.r(18, 10 + by, 2, 1, hx('#7a4a2a')); c.p(18, 12 + by, hx('#9fd6ea'))   # water jar
    return c.outline()


def kesh(frame):
    """Kesh-Tamar, Hajat assayer at Ashwatch: rust-red scales, blue desert wraps, a scale-balance on a staff."""
    c = C(24, 24); by = -1 if frame else 0
    scale, scale_d, scale_l = hx('#a8583a'), hx('#7a3a24'), hx('#c97a4a')
    wrap = hx('#3a6a8a')
    for x in ((8, 13) if not frame else (7, 14)):
        c.box(x, 18, 3, 3, scale_d); c.r(x, 20, 4, 1, scale_d)
    c.r(2, 17, 6, 2, scale); c.p(1, 16, scale)
    c.box(7, 14 + by, 10, 6, wrap); c.r(7, 14 + by, 10, 1, shade(wrap, 1.2))
    c.box(8, 10 + by, 8, 5, scale); c.r(10, 10 + by, 4, 5, hx('#e8c25a'))
    c.box(6, 11 + by, 2, 5, scale_d); c.box(16, 11 + by, 2, 5, scale_d)
    c.box(8, 3 + by, 9, 7, scale); c.r(9, 3 + by, 7, 1, scale_l)
    c.r(15, 6 + by, 4, 3, scale); c.p(18, 7 + by, INK)
    c.p(13, 5 + by, hx('#9fd6ea')); c.p(13, 6 + by, INK)
    c.r(8, 1 + by, 2, 3, hx('#e8c25a')); c.r(11, 0 + by, 2, 4, hx('#e8c25a'))   # gold crest
    c.r(19, 6 + by, 1, 14, hx('#7d5232')); c.r(17, 6 + by, 5, 1, hx('#c9a24a')); c.p(17, 7 + by, hx('#c9a24a')); c.p(21, 7 + by, hx('#c9a24a'))   # balance
    return c.outline()


def gen_all():
    for name, fn in [('aq_ash', ash), ('aq_bench', bench), ('aq_floor', pitfloor), ('aq_wall', qwall), ('aq_fort', fortyard), ('aq_palisade', palisade)]:
        strip([fn(i) for i in range(4)]).save('tiles', f'{name}.png')
    picket_inn().save('props', 'aq_inn.png'); aq_store().save('props', 'aq_store.png'); command_post().save('props', 'aq_command.png'); assay_house().save('props', 'aq_assay.png')
    watchtower().save('props', 'aq_tower.png')
    tent().save('props', 'aq_tent.png'); tent('#b8a47a', '#8a7a58', flag=HEARTH).save('props', 'aq_tent_flag.png')
    tent('#e8ecf2', '#3a5a9a', 40, 30, lamp=True).save('props', 'aq_htent.png')
    lamptower().save('props', 'aq_lamptower.png'); tripod().save('props', 'aq_tripod.png'); charges().save('props', 'aq_charges.png')
    blastshed().save('props', 'aq_shed.png'); cellheap().save('props', 'aq_cellheap.png'); drillrig().save('props', 'aq_drillrig.png')
    deadtree(1).save('props', 'aq_deadtree.png'); deadtree(2).save('props', 'aq_deadtree_b.png')
    for name, fn in [('aq_vulture', vulture), ('aq_blaster', blaster), ('aq_crusher', crusher), ('aq_surveyor', surveyor), ('aq_cwarden', cwarden),
                     ('aq_ashlung', ashlung), ('aq_celleater', celleater), ('aq_ninefold', ninefold), ('aq_motherash', motherash)]:
        strip([fn(0), fn(1)]).save('sprites', f'{name}.png')
    strip([surveyor(0, True), surveyor(1, True)]).save('sprites', 'aq_corvane_s.png')
    for name, fn in [('aq_marr', marr), ('aq_wren', wren), ('aq_kesh', kesh)]:
        strip([fn(0), fn(1)]).save('npcs', f'{name}.png')
    strip([blaster(0, True), blaster(1, True)]).save('npcs', 'aq_corik.png')
    for k in ('orrin', 'gruda', 'teo'):
        strip([trainer(0, k), trainer(1, k)]).save('npcs', f'aq_{k}.png')


def preview():
    S = 3
    names = ['tiles/aq_ash.png', 'tiles/aq_bench.png', 'tiles/aq_floor.png', 'tiles/aq_wall.png', 'tiles/aq_fort.png', 'tiles/aq_palisade.png',
             'props/aq_inn.png', 'props/aq_store.png', 'props/aq_command.png', 'props/aq_assay.png', 'props/aq_tower.png', 'props/aq_tent.png', 'props/aq_tent_flag.png',
             'props/aq_htent.png', 'props/aq_lamptower.png', 'props/aq_tripod.png', 'props/aq_charges.png', 'props/aq_shed.png', 'props/aq_cellheap.png',
             'props/aq_drillrig.png', 'props/aq_deadtree.png', 'props/aq_deadtree_b.png',
             'sprites/aq_vulture.png', 'sprites/aq_blaster.png', 'sprites/aq_crusher.png', 'sprites/aq_surveyor.png', 'sprites/aq_cwarden.png', 'sprites/aq_ashlung.png',
             'sprites/aq_celleater.png', 'sprites/aq_ninefold.png', 'sprites/aq_corvane_s.png', 'sprites/aq_motherash.png',
             'npcs/aq_marr.png', 'npcs/aq_orrin.png', 'npcs/aq_gruda.png', 'npcs/aq_teo.png', 'npcs/aq_corik.png', 'npcs/aq_wren.png', 'npcs/aq_kesh.png']
    sheet = Image.new('RGBA', (1500, 760), hx('#7d7a74'))
    x = y = 8; rowh = 0
    for n in names:
        im = Image.open(os.path.join(OUT, n)).convert('RGBA'); im = im.resize((im.width * S, im.height * S), Image.NEAREST)
        if x + im.width > 1490: x = 8; y += rowh + 8; rowh = 0
        sheet.paste(im, (x, y), im); x += im.width + 10; rowh = max(rowh, im.height)
    sheet.save('/tmp/quarry_preview.png')


if __name__ == '__main__':
    gen_all()
    if '--preview' in sys.argv: preview()
    print('ashen quarry art written')
