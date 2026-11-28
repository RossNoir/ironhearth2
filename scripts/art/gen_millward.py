#!/usr/bin/env python3
"""Project Ironhearth - Millward Depot dungeon art (v0.12). 1x authored, drawn 2x in game.
Run: python3 scripts/art/gen_millward.py [--preview]

An Open Hearth engine shed (warm sooty brick, timber, brass) that Meridian has gutted and rewired:
cold slate machinery, cyan draw-cells and cables crawling over everything. Deeper rooms = more Meridian.
Sizes: tiles 16x16 variant strips, normal enemies 24x24, bosses 36x36 (2 frames each).
"""
import os, sys, random
sys.path.insert(0, os.path.dirname(__file__))
from gen_gatewall import C, hx, shade, strip, humanoid, INK, GLOW, GLOW2, CYAN, CYAN2, SKIN, OUT
from PIL import Image

MERIDIAN = hx('#3a4a63'); MERIDIAN_D = hx('#24324a'); MERIDIAN_L = hx('#5a6f92')
BRICK = [hx('#6e3a2a'), hx('#7a4030'), hx('#643424'), hx('#83462f')]
SOOT = hx('#2a2226'); SOOT2 = hx('#3a3034'); COAL = hx('#1a171c'); COAL_L = hx('#3c3842')
BRASS = hx('#c9a24a'); BRASS_D = hx('#8a6a2a'); IRON = hx('#6a6e78'); IRON_D = hx('#43464f'); IRON_L = hx('#8d929e')
EMBER = hx('#ff8a3b'); EMBER2 = hx('#e8604f')


# ------------------------------------------------------------------ TILES
def depot_floor(seed):
    """Worn brick paving, soot-darkened, the odd coal fleck."""
    rnd = random.Random(1200 + seed)
    c = C(16, 16); c.r(0, 0, 16, 16, hx('#2c2326'))
    for row in range(4):
        off = 0 if row % 2 else 4
        for x in range(-off, 16, 8):
            col = shade(rnd.choice([hx('#4a3630'), hx('#523b33'), hx('#43312c'), hx('#4d3a35')]), 0.95 + rnd.random() * 0.1)
            c.r(max(0, x), row * 4, min(7, 16 - max(0, x)) if x >= 0 else 7 + x, 3, col)
            if x >= 0: c.r(x, row * 4, min(7, 16 - x), 1, shade(col, 1.12))
    for _ in range(5): c.p(rnd.randrange(16), rnd.randrange(16), rnd.choice([COAL, COAL_L, hx('#5a4a44')]))
    return c


def coal_floor(seed):
    """Bunker floor: packed coal dust over boards."""
    rnd = random.Random(1300 + seed)
    c = C(16, 16); c.r(0, 0, 16, 16, hx('#262228'))
    for y in range(0, 16, 4): c.r(0, y + 3, 16, 1, hx('#1c191e'))
    for _ in range(60): c.p(rnd.randrange(16), rnd.randrange(16), rnd.choice([COAL, COAL_L, hx('#2e2a31'), hx('#34303a')]))
    for _ in range(2):
        x, y = rnd.randrange(14), rnd.randrange(14)
        c.r(x, y, 2, 2, COAL); c.p(x, y, hx('#55505e'))
    if seed % 3 == 0: c.p(rnd.randrange(16), rnd.randrange(16), hx('#7a4a2c'))
    return c


def grate(seed):
    """Meridian steel grating with cyan light leaking up from below."""
    rnd = random.Random(1400 + seed)
    c = C(16, 16); c.r(0, 0, 16, 16, hx('#12161f'))
    for x in range(1, 16, 3):
        for y in range(1, 16, 3):
            c.p(x, y, hx('#1a5a78') if rnd.random() < 0.45 else hx('#0f2a3a'))
    for i in range(0, 16, 3): c.r(i, 0, 1, 16, hx('#4a5166')); c.r(0, i, 16, 1, hx('#3a4050'))
    c.r(0, 0, 16, 1, hx('#5a6278')); c.r(0, 0, 1, 16, hx('#5a6278'))
    if seed % 2: c.p(rnd.randrange(16), rnd.randrange(16), CYAN2)
    return c


def depot_wall(seed):
    """Brick wall face (the north face of each room)."""
    rnd = random.Random(1500 + seed)
    c = C(16, 16); c.r(0, 0, 16, 16, hx('#3a221c'))
    for row in range(5):
        off = 0 if row % 2 else 3
        for x in range(-off, 16, 6):
            col = rnd.choice(BRICK)
            c.r(max(0, x), row * 3 + 1, 5 if x >= 0 else 5 + x, 2, col)
            if x >= 0: c.p(x, row * 3 + 1, shade(col, 1.2))
    c.r(0, 0, 16, 1, hx('#24161a'))
    for _ in range(4): c.p(rnd.randrange(16), rnd.randrange(16), SOOT)
    if seed == 3: c.r(rnd.randrange(12), 10, 3, 4, SOOT2)
    return c


# ------------------------------------------------------------------ PROPS
def chute():
    """Iron coal chute dropping out of the bunker ceiling onto a heap of coal: your way in and out."""
    W, H = 32, 40
    c = C(W, H)
    c.box(9, 0, 14, 22, IRON_D); c.r(10, 0, 12, 22, IRON); c.r(10, 0, 2, 22, IRON_L)
    for y in (4, 12, 20): c.r(9, y, 14, 1, INK); c.p(11, y + 1, BRASS); c.p(20, y + 1, BRASS)
    c.r(8, 20, 16, 4, IRON_D); c.r(9, 21, 14, 2, COAL)                       # mouth
    c.e(1, 26, 31, 39, COAL); c.e(5, 24, 27, 35, hx('#26232a'))              # heap
    for (x, y) in [(6, 31), (12, 28), (18, 30), (24, 33), (9, 35), (21, 36), (15, 33)]: c.p(x, y, COAL_L); c.p(x + 1, y, hx('#55505e'))
    c.r(3, 6, 4, 2, hx('#efe3b8')); c.r(3, 6, 4, 1, BRASS)                    # chalk arrow tag
    return c.outline()


def console():
    """The Dungeon Console: Osk's old signal-lever frame, rewired with a Meridian reset relay."""
    W, H = 26, 28
    c = C(W, H)
    c.box(2, 10, 22, 16, hx('#5a3a24')); c.r(3, 11, 20, 1, hx('#7d5232'))
    c.box(4, 2, 18, 10, MERIDIAN); c.r(5, 3, 16, 6, MERIDIAN_D)
    c.r(6, 4, 3, 2, hx('#4ade80')); c.r(11, 4, 3, 2, EMBER2); c.r(16, 4, 3, 2, CYAN)   # mode lamps
    c.r(6, 7, 13, 1, CYAN2)
    for i, x in enumerate((6, 10, 14, 18)):                                   # signal levers
        c.r(x, 13 - (2 if i == 1 else 0), 2, 9, IRON_L if i != 1 else hx('#e8604f')); c.p(x, 12 - (2 if i == 1 else 0), hx('#ffffff'))
    c.r(2, 24, 22, 2, hx('#3b2418'))
    c.box(9, 17, 8, 5, BRASS); c.r(10, 18, 6, 1, hx('#efe3b8'))             # brass plate
    return c.outline()


def coalpile():
    W, H = 28, 16
    c = C(W, H)
    c.e(0, 4, 27, 15, COAL); c.e(4, 1, 22, 12, hx('#26232a'))
    for (x, y) in [(5, 9), (10, 5), (16, 7), (21, 10), (13, 11)]: c.p(x, y, COAL_L); c.p(x + 1, y - 1, hx('#55505e'))
    return c.outline()


def engine():
    """Old Hearth Nine's sister engine, 'Kettle', parked and stripped. Red Open Hearth livery, brass bands."""
    W, H = 96, 44
    c = C(W, H)
    red, red_d, red_l = hx('#8a2e22'), hx('#5a1e18'), hx('#b8442e')
    for x in (10, 28, 50, 70): c.e(x, 30, x + 13, 43, INK); c.e(x + 1, 31, x + 12, 42, IRON_D); c.p(x + 6, 36, BRASS)   # wheels
    c.r(4, 34, 86, 2, IRON_D)                                                 # running board
    c.box(8, 14, 58, 20, red); c.r(9, 15, 56, 2, red_l); c.r(8, 30, 58, 2, red_d)   # boiler
    for x in (20, 36, 52): c.r(x, 14, 2, 18, BRASS)
    c.box(66, 4, 24, 30, red_d); c.r(68, 8, 8, 8, hx('#1d1a24')); c.r(79, 8, 8, 8, hx('#1d1a24'))   # cab
    c.r(66, 4, 24, 2, red_l); c.r(64, 2, 28, 3, IRON)                       # cab roof
    c.box(12, 4, 7, 11, IRON_D); c.r(11, 2, 9, 3, IRON)                      # stack
    c.box(32, 8, 8, 7, BRASS); c.r(33, 9, 6, 1, hx('#efe3b8'))              # dome
    c.box(0, 26, 8, 6, IRON); c.r(0, 26, 3, 6, IRON_L)                       # buffer
    c.r(40, 20, 14, 5, hx('#efe3b8')); c.r(42, 21, 10, 3, red_d)            # number plate (blank)
    for y in range(18, 30, 4): c.p(10, y, MERIDIAN_L)
    c.l((24, 16), (62, 10), CYAN2); c.l((24, 17), (62, 11), MERIDIAN)        # Meridian cable strung over her
    return c.outline()


def cellrack(lit=True):
    """A rack of draw-cells. Lit = charged (cyan); spent = grey."""
    W, H = 28, 36
    c = C(W, H)
    c.box(1, 2, 26, 32, MERIDIAN_D); c.r(2, 3, 24, 1, MERIDIAN_L)
    for row in range(3):
        y = 6 + row * 9
        c.r(2, y + 7, 24, 1, MERIDIAN_L)
        for x in (4, 11, 18):
            c.box(x, y, 6, 7, IRON_D)
            if lit: c.r(x + 1, y + 1, 4, 5, CYAN2); c.r(x + 2, y + 2, 2, 3, CYAN); c.p(x + 2, y + 1, hx('#ffffff'))
            else: c.r(x + 1, y + 1, 4, 5, hx('#3a4050'))
    c.r(0, 34, 28, 2, hx('#1d1a24'))
    c.l((26, 8), (27, 30), CYAN2 if lit else IRON_D)
    return c.outline()


def coil():
    """Arc coil: Meridian charging spire."""
    W, H = 18, 42
    c = C(W, H)
    c.box(3, 34, 12, 8, MERIDIAN_D); c.r(4, 35, 10, 1, MERIDIAN_L)
    c.box(6, 8, 6, 27, IRON_D)
    for y in range(10, 34, 3): c.r(5, y, 8, 2, BRASS_D); c.r(5, y, 8, 1, BRASS)
    c.e(2, 0, 15, 10, MERIDIAN); c.e(4, 2, 13, 8, CYAN2); c.e(6, 3, 11, 7, CYAN)
    return c.outline()


def rig():
    """The Draw Engine: Prest's extraction rig. Pipes, gauges, a bank of draw-cells and a hearth-glass core."""
    W, H = 120, 62
    c = C(W, H)
    c.box(4, 20, 112, 38, MERIDIAN_D); c.r(5, 21, 110, 2, MERIDIAN_L)
    for x in range(8, 112, 14):                                                # cell bank
        c.box(x, 28, 10, 14, IRON_D); c.r(x + 2, 30, 6, 10, CYAN2); c.r(x + 3, 31, 3, 8, CYAN)
    c.e(46, 0, 74, 28, hx('#1d1a24')); c.e(48, 2, 72, 26, BRASS_D); c.e(51, 5, 69, 23, hx('#ffb03b')); c.e(55, 9, 65, 19, hx('#ffe08a'))  # stolen hearth-glass
    c.r(59, 0, 2, 3, IRON_L)
    for (x, y) in [(18, 10), (96, 10)]:                                         # gauges
        c.e(x, y, x + 10, y + 10, BRASS); c.e(x + 1, y + 1, x + 9, y + 9, hx('#efe3b8')); c.l((x + 5, y + 5), (x + 8, y + 3), EMBER2)
        c.r(x + 4, y + 10, 2, 10, IRON_D)
    c.r(0, 46, 120, 3, IRON); c.r(0, 46, 120, 1, IRON_L)                      # pipe
    for x in (10, 40, 80, 110): c.r(x, 44, 4, 7, BRASS_D)
    c.r(4, 56, 112, 2, hx('#12161f'))
    c.l((30, 20), (46, 14), CYAN2); c.l((90, 20), (74, 14), CYAN2)
    return c.outline()


def cage(open_=False):
    """Cell-locked cage. Locked: a signal-crew member slumped inside."""
    W, H = 24, 30
    c = C(W, H)
    c.r(1, 27, 22, 3, IRON_D)
    if not open_:
        humanoid_crew(c)
    for x in range(2, 23, 4): c.r(x, 4, 1, 23, IRON_L if not open_ else IRON_D)
    c.box(1, 2, 22, 3, MERIDIAN); c.r(1, 26, 22, 1, MERIDIAN)
    if not open_:
        c.box(9, 12, 6, 6, MERIDIAN_D); c.p(11, 14, CYAN); c.p(12, 14, CYAN)   # cell-lock
    else:
        c.r(8, 6, 2, 18, IRON_D)                                                # bent bars
    return c.outline()


def humanoid_crew(c):
    sub = C(24, 24)
    humanoid(sub, 0, SKIN[1], hx('#4a3a2a'), hx('#2f3a52'), hx('#2a2a3a'), hx('#17111f'), hair_style='short', belt=BRASS)
    sub.r(8, 2, 8, 2, hx('#1f2433'))
    c.im.paste(sub.im, (0, 5), sub.im)


def chest(open_=False):
    W, H = 22, 18
    c = C(W, H)
    c.box(1, 6, 20, 11, hx('#5a3a24')); c.r(1, 10, 20, 2, BRASS_D); c.r(2, 7, 18, 1, hx('#7d5232'))
    if open_:
        c.box(1, 1, 20, 5, hx('#3b2418')); c.r(3, 6, 16, 3, hx('#1d1a24'))
    else:
        c.box(1, 2, 20, 5, hx('#6e4a2e')); c.r(2, 2, 18, 1, hx('#8d6040')); c.box(9, 5, 4, 5, BRASS); c.p(10, 7, INK)
        c.p(5, 3, CYAN); c.p(16, 3, CYAN)                                       # meridian seal stickers
    return c.outline()


def gate_bars():
    """Meridian lock-bars across a doorway (drawn when a boss room seals). 16x16 tile strip."""
    c = C(16, 16)
    for x in range(1, 16, 4): c.r(x, 0, 2, 16, IRON_D); c.p(x, 0, IRON_L)
    for y in (3, 11): c.r(0, y, 16, 2, CYAN2); c.r(0, y, 16, 1, CYAN)
    return c


# ------------------------------------------------------------------ ENEMIES
def stoker(frame):
    """Hollowforged Stoker: bunker golem with an open firebox chest and a coal scoop arm."""
    c = C(24, 24); by = -1 if frame else 0
    iron, iron_d, iron_l = hx('#5e5a5a'), hx('#3c3838'), hx('#857e7a')
    for x in ((6, 13) if not frame else (5, 14)):
        c.box(x, 17, 5, 4, iron_d); c.r(x, 20, 5, 1, INK)
    c.box(4, 7 + by, 16, 11, iron); c.r(5, 7 + by, 14, 1, iron_l)
    c.box(8, 10 + by, 8, 6, INK); c.r(9, 11 + by, 6, 4, EMBER2); c.r(10, 12 + by, 4, 2, EMBER); c.p(11, 12 + by, hx('#ffe08a'))   # firebox
    c.box(1, 8 + by, 4, 9, iron_d); c.box(19, 8 + by, 4, 7, iron)
    c.box(18, 14 + by, 6, 4, IRON_L); c.r(18, 17 + by, 6, 1, COAL)                                                          # scoop
    c.box(0, 16 + by, 5, 3, iron_l)
    c.box(8, 2 + by, 8, 6, iron); c.r(10, 4 + by, 5, 1, EMBER2); c.p(12, 4 + by, EMBER)
    c.r(11, 0 + by, 2, 2, iron_d)                                                                                            # stack nub
    for (x, y) in [(5, 9), (18, 9)]: c.p(x, y + by, iron_l)
    c.p(6, 14 + by, COAL_L)
    return c.outline()


def celltech(frame):
    """Meridian Cell Tech: goggles, rubber apron, a draw-cell pack and a mending lance."""
    c = C(24, 24)
    by = humanoid(c, frame, SKIN[0], hx('#c9c4b8'), hx('#3a4a63'), hx('#2d3548'), hx('#17111f'), hair_style='bun', belt=hx('#8d95a8'), tabard=hx('#2a2a2e'))
    c.r(9, 6 + by, 7, 2, hx('#2a2a2e')); c.p(11, 6 + by, CYAN); c.p(14, 6 + by, CYAN)           # goggles
    c.box(3, 9 + by, 4, 8, MERIDIAN_D); c.r(4, 10 + by, 2, 5, CYAN2); c.p(4, 11 + by, CYAN)       # back cell
    c.r(19, 5 + by, 1, 15, IRON_L); c.e(17, 2 + by, 22, 7 + by, CYAN2); c.p(19, 4 + by, hx('#ffffff'))   # lance
    c.l((6, 12 + by), (8, 13 + by), CYAN2)
    return c.outline()


def drawcell(frame):
    """Draw-cell crawler: a ruptured cell that walked off the rig on wire legs, sloshing stolen Hearthcraft."""
    c = C(24, 24); by = -1 if frame else 0
    legs = [(3, 18), (6, 20), (17, 20), (20, 18)] if not frame else [(2, 19), (7, 20), (16, 20), (21, 19)]
    for (x, y) in legs: c.l((12, 15), (x, y), IRON_L); c.p(x, y, INK)
    c.box(6, 6 + by, 12, 11, IRON_D); c.r(7, 6 + by, 10, 1, IRON_L)
    c.r(8, 8 + by, 8, 7, CYAN2); c.r(9, 9 + by, 6, 5, CYAN); c.r(10, 9 + by, 2, 2, hx('#ffffff'))
    c.box(9, 3 + by, 6, 3, BRASS); c.r(11, 1 + by, 2, 2, BRASS_D)
    c.p(7, 16 + by, CYAN2); c.p(16, 5 + by, CYAN)
    return c.outline()


def old_nine(frame):
    """Old Nine: Millward's shunting golem. A Hollowforged built round a scrapped boiler: stack for a head,
    buffer-plates for fists, a stencilled 9. 36x36."""
    c = C(36, 36); by = -1 if frame else 0
    red, red_d, red_l = hx('#7a2e22'), hx('#4e1c16'), hx('#a8402c')
    for x in ((8, 21) if not frame else (7, 22)):
        c.box(x, 26, 7, 8, IRON_D); c.r(x - 1, 33, 9, 2, INK); c.p(x + 2, 28, IRON_L)
    c.box(5, 9 + by, 26, 18, red); c.r(6, 9 + by, 24, 2, red_l); c.r(5, 25 + by, 26, 2, red_d)   # boiler body
    for x in (10, 18, 26): c.r(x, 9 + by, 1, 18, BRASS)
    c.box(11, 13 + by, 14, 9, INK); c.r(12, 14 + by, 12, 7, EMBER2); c.r(14, 15 + by, 8, 5, EMBER); c.r(16, 16 + by, 4, 2, hx('#ffe08a'))   # firebox
    c.r(8, 22 + by, 6, 2, hx('#efe3b8')); c.r(10, 22 + by, 1, 2, red_d)                   # stencil "9" plate
    c.box(0, 10 + by, 6, 12, IRON_D); c.box(30, 10 + by, 6, 12, IRON)                     # arms
    c.box(0, 20 + by, 7, 7, IRON_L); c.r(1, 21 + by, 5, 5, IRON); c.p(3, 23 + by, INK)     # buffer fists
    c.box(29, 20 + by, 7, 7, IRON_L); c.r(30, 21 + by, 5, 5, IRON); c.p(32, 23 + by, INK)
    c.box(13, 1 + by, 10, 9, IRON_D); c.r(12, 0 + by, 12, 2, IRON)                         # stack head
    c.r(14, 5 + by, 8, 2, MERIDIAN_D); c.r(15, 5 + by, 6, 1, CYAN); c.p(17, 6 + by, CYAN2)  # meridian visor slit
    c.l((6, 10 + by), (14, 3 + by), CYAN2)                                                  # cable to its head
    return c.outline()


def ivet(frame):
    """Cell-Matron Ivet: runs the charging hall. Long slate coat, a frame of draw-cells on her back with
    cables to both wrists, white hair pinned up, cyan goggles. 36x36."""
    c = C(36, 36)
    sub = C(24, 24)
    by = humanoid(sub, frame, SKIN[0], hx('#e8e4f4'), hx('#3a4a63'), hx('#24324a'), hx('#17111f'), hair_style='bun', belt=BRASS, robe=hx('#2d3548'))
    sub.r(9, 6 + by, 7, 2, INK); sub.p(11, 6 + by, CYAN); sub.p(14, 6 + by, CYAN)
    sub.r(10, 11 + by, 4, 6, hx('#c94a3a')); sub.r(11, 12 + by, 2, 4, hx('#e8604f'))   # matron's red sash
    big = sub.im.resize((32, 32), Image.NEAREST)
    c.im.paste(big, (2, 4), big)
    oy = 2 * by
    c.box(1, 8 + oy, 7, 16, MERIDIAN_D)                                                    # back-frame of cells
    for y in (10, 15, 20): c.r(2, y + oy, 5, 3, CYAN2); c.r(3, y + oy, 3, 1, CYAN)
    c.l((7, 12 + oy), (13, 22 + oy), CYAN2); c.l((7, 13 + oy), (26, 22 + oy), CYAN2)       # wrist cables
    for (x, y) in [(13, 22), (26, 22)]: c.p(x, y + oy, hx('#ffffff'))
    c.r(29, 6 + oy, 2, 24, IRON_L); c.e(26, 0 + oy, 34, 8 + oy, CYAN2); c.e(28, 2 + oy, 32, 6 + oy, CYAN)  # cell-staff
    return c.outline()


def prest(frame):
    """Chief Engineer Prest: Meridian's extraction lead. Heavy coat, a hissing pressure-pack with a
    mechanical third arm, brass monocle, a clipboard of quotas. 36x36."""
    c = C(36, 36)
    sub = C(24, 24)
    by = humanoid(sub, frame, SKIN[1], hx('#2b2018'), hx('#24324a'), hx('#1d1a24'), hx('#17111f'), hair_style='short', belt=BRASS, cape=hx('#1d2638'))
    sub.r(8, 1 + by, 8, 2, hx('#17111f')); sub.r(7, 3 + by, 10, 1, hx('#17111f'))         # engineer's cap
    sub.p(14, 7 + by, BRASS); sub.p(15, 7 + by, BRASS)                                     # monocle
    sub.r(9, 9 + by, 6, 1, hx('#4a3a2a'))                                                  # moustache
    big = sub.im.resize((32, 32), Image.NEAREST)
    c.im.paste(big, (3, 4), big)
    oy = 2 * by
    c.box(0, 6 + oy, 9, 18, IRON_D); c.r(1, 7 + oy, 7, 2, IRON_L)                          # pressure pack
    c.e(1, 10 + oy, 8, 17, BRASS); c.e(2, 11 + oy, 7, 16, hx('#efe3b8')); c.p(5, 12 + oy, EMBER2)   # gauge
    c.r(2, 19 + oy, 5, 3, CYAN2); c.p(3, 20 + oy, CYAN)
    c.l((8, 8 + oy), (16, 2 + oy), IRON_L); c.l((16, 2 + oy), (24, 4 + oy), IRON_L)        # third arm
    c.box(23, 2 + oy, 6, 5, IRON); c.r(28, 3 + oy, 3, 1, CYAN); c.r(28, 5 + oy, 3, 1, CYAN)   # claw w/ arcs
    c.box(28, 18 + oy, 6, 8, hx('#efe3b8')); c.r(29, 20 + oy, 4, 1, hx('#7a3e2c')); c.r(29, 22 + oy, 3, 1, hx('#7a3e2c'))  # quota board
    return c.outline()


def gen_all():
    strip([depot_floor(i) for i in range(4)]).save('tiles', 'depot_floor.png')
    strip([coal_floor(i) for i in range(4)]).save('tiles', 'coal_floor.png')
    strip([grate(i) for i in range(4)]).save('tiles', 'grate.png')
    strip([depot_wall(i) for i in range(4)]).save('tiles', 'depot_wall.png')
    gate_bars().save('tiles', 'gate_bars.png')
    chute().save('props', 'chute.png')
    console().save('props', 'console.png')
    coalpile().save('props', 'coalpile.png')
    engine().save('props', 'engine.png')
    cellrack(True).save('props', 'cellrack.png')
    cellrack(False).save('props', 'cellrack_spent.png')
    coil().save('props', 'coil.png')
    rig().save('props', 'rig.png')
    cage(False).save('props', 'cage.png')
    cage(True).save('props', 'cage_open.png')
    chest(False).save('props', 'depot_chest.png')
    chest(True).save('props', 'depot_chest_open.png')
    for name, fn in [('stoker', stoker), ('celltech', celltech), ('drawcell', drawcell), ('oldnine', old_nine), ('ivet', ivet), ('prest', prest)]:
        strip([fn(0), fn(1)]).save('sprites', f'{name}.png')


def preview():
    S = 3
    names = ['tiles/depot_floor.png', 'tiles/coal_floor.png', 'tiles/grate.png', 'tiles/depot_wall.png', 'tiles/gate_bars.png',
             'props/chute.png', 'props/console.png', 'props/coalpile.png', 'props/engine.png', 'props/cellrack.png', 'props/cellrack_spent.png',
             'props/coil.png', 'props/rig.png', 'props/cage.png', 'props/cage_open.png', 'props/depot_chest.png', 'props/depot_chest_open.png',
             'sprites/stoker.png', 'sprites/celltech.png', 'sprites/drawcell.png', 'sprites/oldnine.png', 'sprites/ivet.png', 'sprites/prest.png']
    sheet = Image.new('RGBA', (1400, 820), hx('#2c2326'))
    x = y = 8; rowh = 0
    for n in names:
        im = Image.open(os.path.join(OUT, n)).convert('RGBA'); im = im.resize((im.width * S, im.height * S), Image.NEAREST)
        if x + im.width > 1390: x = 8; y += rowh + 8; rowh = 0
        sheet.paste(im, (x, y), im); x += im.width + 10; rowh = max(rowh, im.height)
    sheet.save('/tmp/millward_preview.png')


if __name__ == '__main__':
    gen_all()
    if '--preview' in sys.argv: preview()
    print('millward art written')
