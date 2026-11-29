#!/usr/bin/env python3
"""Project Ironhearth - Shaft Nine (v0.18): deep-shaft tiles, lift cages, shackles, Halcyon crates, the Silver Auger, and the people
down there. 1x authored, drawn 2x in game.
Run: python3 scripts/art/gen_shaft.py [--preview]
"""
import os, sys, random
sys.path.insert(0, os.path.dirname(__file__))
from gen_gatewall import C, hx, shade, strip, humanoid, INK, GLOW, GLOW2, SKIN, OUT
from PIL import Image

SILVER, SILVER_L, SILVER_D = hx('#b8d4ff'), hx('#eef6ff'), hx('#6f86b8')
HAL, HAL_L, HAL_D = hx('#e8e4f0'), hx('#ffffff'), hx('#9a94b0')        # Halcyon white
HGOLD = hx('#d9b44a')
RUST, IRON = hx('#7a4a2a'), hx('#43464f')
WOOD, WOOD_L, WOOD_D = hx('#5a3a22'), hx('#7a5232'), hx('#3b2418')


def speckle(base, cols, seed, n=40, extra=None):
    rnd = random.Random(seed)
    c = C(16, 16); c.r(0, 0, 16, 16, hx(base))
    for _ in range(n): c.p(rnd.randrange(16), rnd.randrange(16), hx(rnd.choice(cols)))
    if extra: extra(c, rnd)
    return c


# ---------------- tiles
def shaft_floor(seed):
    """Packed dark earth with plank walkways laid over it."""
    def ex(c, rnd):
        if seed % 2 == 0:
            for y in (4, 10):
                c.r(0, y, 16, 3, WOOD); c.r(0, y, 16, 1, WOOD_L); c.r(0, y + 2, 16, 1, WOOD_D)
                c.p((seed * 5 + y) % 16, y + 1, hx('#8d929e'))
        if seed == 3: c.r(rnd.randrange(12), rnd.randrange(14), 3, 1, hx('#1e1a1a'))
    return speckle('#2e2a2a', ['#352f2e', '#282424', '#3a3332', '#231f1f'], 3300 + seed, 46, ex)


def shaft_wall(seed):
    """Deep rock face, heavy timber sets bolted with iron; damp seeps."""
    rnd = random.Random(3400 + seed)
    c = C(16, 16); c.r(0, 0, 16, 16, hx('#2a2526'))
    for _ in range(5):
        x, y, w, h = rnd.randrange(-2, 13), rnd.randrange(-2, 13), rnd.randrange(4, 8), rnd.randrange(3, 6)
        col = hx(rnd.choice(['#353031', '#3c3536', '#2f2a2b'])); c.e(x, y, x + w, y + h, col); c.r(x + 1, y, max(1, w - 2), 1, shade(col, 1.25))
    if seed % 2 == 0:
        c.r(5, 0, 5, 16, WOOD); c.r(5, 0, 1, 16, WOOD_L); c.r(9, 0, 1, 16, WOOD_D)
        c.r(0, 0, 16, 3, hx('#4a2e1a')); c.r(0, 0, 16, 1, WOOD_L)
        for y in (5, 11): c.r(6, y, 3, 1, IRON); c.p(7, y, hx('#8d929e'))
    if seed == 1: c.r(rnd.randrange(14), rnd.randrange(10), 1, 5, hx('#3f5a58'))
    return c


def silver_floor(seed):
    """Ninth-level rock shot through with deep silver: pale veins that catch the lamplight."""
    rnd = random.Random(3500 + seed)
    c = speckle('#24232c', ['#2a2933', '#1f1e26', '#302f3a'], 3500 + seed, 40)
    if seed in (1, 3): return c                                  # half the tiles are plain rock
    x, y = rnd.randrange(16), rnd.randrange(16)
    for i in range(7 if seed == 0 else 5):                       # a short, dim vein with one bright glint
        c.p(x % 16, y % 16, SILVER_D if i % 3 else hx('#8aa0c8'))
        x += rnd.choice([1, 1, 0]); y += rnd.choice([1, 0, -1])
    c.p(x % 16, y % 16, SILVER_L)
    return c


def shaft_water(seed):
    """Black floodwater in a side-cut, a few silver glints."""
    rnd = random.Random(3600 + seed)
    c = C(16, 16); c.r(0, 0, 16, 16, hx('#10161c'))
    for y in range(0, 16, 3):
        x0 = (y * 5 + seed * 4) % 16; c.r(x0, y, 5, 1, hx('#1c2a34'))
    for _ in range(3): c.p(rnd.randrange(16), rnd.randrange(16), hx('#6f86b8'))
    return c


# ---------------- props
def liftplat():
    """A cage lift on its guide rails: iron frame, plank floor, the cable going up into the dark."""
    c = C(40, 46)
    for x in (2, 36): c.r(x, 0, 2, 46, IRON); c.r(x, 0, 1, 46, hx('#6a6e78'))
    c.r(19, 0, 2, 12, hx('#8d929e'))                                       # cable
    c.box(4, 10, 32, 30, hx('#2a2526'))
    for x in range(6, 35, 5): c.r(x, 12, 1, 26, IRON)                     # cage bars
    c.r(4, 10, 32, 2, IRON); c.r(4, 10, 32, 1, hx('#6a6e78'))
    c.r(3, 38, 34, 6, WOOD); c.r(3, 38, 34, 1, WOOD_L); c.r(3, 43, 34, 1, WOOD_D)
    c.box(16, 4, 8, 6, hx('#c9a24a')); c.p(19, 6, GLOW)                     # winding pulley
    return c.outline()


def shackle():
    """A chain post bolted to the rock with an open manacle."""
    c = C(14, 26)
    c.r(5, 0, 4, 26, IRON); c.r(5, 0, 1, 26, hx('#6a6e78'))
    for y in range(6, 18, 3): c.r(3 + (y % 2), y, 3, 2, hx('#8d929e'))
    c.e(0, 17, 7, 23, hx('#6a6e78')); c.e(2, 19, 5, 21, hx('#1e1a1a'))
    return c.outline()


def halcrate(seed):
    """A Halcyon shipping crate: pale wood, the gilt sun seal."""
    c = C(22, 18)
    c.box(0, 2, 22, 16, hx('#b8a882')); c.r(0, 2, 22, 2, hx('#d6c7a4'))
    for x in (3, 18): c.r(x, 2, 1, 16, hx('#8a7a5a'))
    c.e(7, 6, 15, 14, HGOLD); c.e(9, 8, 13, 12, hx('#fff1a8'))
    for a in ((11, 4), (11, 15), (5, 10), (16, 10)): c.p(a[0], a[1], HGOLD)
    if seed: c.r(0, 0, 22, 2, IRON)
    return c.outline()


def auger(frame):
    """The Silver Auger: a Halcyon boring engine. Twin draw-cell tanks, a gilt housing, the spiral bit chewing into the rock."""
    W, H = 64, 48
    c = C(W, H)
    # tracks
    c.box(4, 38, 46, 9, hx('#2a2526'));
    for x in range(6, 48, 5): c.r(x + (frame * 2) % 5, 40, 2, 5, IRON)
    # housing
    c.box(6, 14, 40, 24, HAL); c.r(6, 14, 40, 2, HAL_L); c.r(6, 34, 40, 4, HAL_D)
    c.e(16, 18, 30, 32, HGOLD); c.e(19, 21, 27, 29, hx('#fff1a8'))           # sun seal
    # draw-cell tanks glowing cyan
    for x in (8, 34): c.box(x, 4, 8, 12, hx('#2a3a4a')); c.r(x + 2, 6, 4, 8, hx('#59e6ff') if frame == 0 else hx('#9cf2ff')); c.p(x + 3, 7, hx('#ffffff'))
    # the bit
    for i in range(7):
        y0 = 18 + i * 3
        c.r(46, y0, 10 - i, 2, hx('#c8d0dc') if (i + frame) % 2 else SILVER_D)
    c.r(56, 26, 6, 2, SILVER_L); c.p(63, 27, hx('#ffffff'))
    return c.outline()


def strongbox(opened=False):
    c = C(24, 20)
    c.box(1, 7, 22, 12, hx('#4a4e58')); c.r(2, 8, 20, 1, hx('#6a6e78'))
    for x in (4, 19): c.r(x, 7, 2, 12, IRON)
    if opened:
        c.box(0, 0, 24, 5, hx('#4a4e58')); c.r(2, 7, 20, 3, hx('#1a1210')); c.p(8, 8, HGOLD); c.p(14, 8, HGOLD)
        return c.outline()
    c.box(0, 3, 24, 6, hx('#5a5e68')); c.r(1, 4, 22, 1, hx('#8d929e'))
    c.box(9, 9, 6, 6, HGOLD); c.p(11, 11, INK); c.p(11, 12, INK)                 # padlock
    return c.outline()


def ropecoil():
    c = C(20, 12)
    for i, r in enumerate((9, 7, 5)):
        c.e(10 - r, 6 - r // 2, 10 + r, 6 + r // 2 + 1, hx('#b8945a') if i % 2 == 0 else hx('#8a6a3a'))
    c.e(8, 5, 12, 7, hx('#3b2418'))
    return c.outline()


# ---------------- people
def snwarden(frame):
    """Deepvein Shaft-Warden: iron cap, a riveted door of a shield, cartel red."""
    c = C(24, 24)
    by = humanoid(c, frame, SKIN[1], hx('#2a2018'), hx('#5a5e68'), hx('#3a342e'), hx('#2b2018'), hair_style='short', belt=hx('#3b2418'), tabard=hx('#8a2a22'))
    c.r(8, 2 + by, 8, 3, hx('#43464f')); c.r(8, 2 + by, 8, 1, hx('#6a6e78'))
    c.box(1, 9 + by, 7, 11, hx('#5a5e68')); c.r(2, 10 + by, 5, 1, hx('#8d929e'))
    for y in (12, 16): c.p(3, y + by, hx('#8d929e')); c.p(6, y + by, hx('#8d929e'))
    c.r(4, 13 + by, 1, 2, hx('#8a2a22'))
    c.r(18, 8 + by, 1, 11, hx('#7d5232')); c.box(17, 6 + by, 4, 3, hx('#5a5e68'))   # mace
    return c.outline()


def driller(frame):
    """Hollowforged Driller: a labour construct with a hand-drill arm and a vented gas tank."""
    c = C(24, 24); by = 1 if frame else 0
    body, dark = hx('#6a5a4a'), hx('#3a3029')
    for x in ((7, 13) if not frame else (6, 14)): c.box(x, 16, 4, 6 - by, dark)
    c.box(6, 6 + by, 12, 11, body); c.r(7, 7 + by, 10, 1, shade(body, 1.25))
    c.box(8, 1 + by, 8, 6, body); c.r(10, 3 + by, 4, 2, hx('#ffb03b')); c.p(11, 3 + by, hx('#fff1a8'))
    c.box(2, 7 + by, 4, 7, hx('#4a6a3a')); c.p(3, 8 + by, hx('#9be22e')); c.p(4, 6 + by, hx('#9be22e'))   # firedamp tank
    c.box(18, 9 + by, 3, 3, IRON);
    for i in range(4): c.r(21 + (i % 2), 9 + by + i, 2, 1, hx('#c8d0dc'))                                # drill bit
    c.p(12, 12 + by, hx('#ffb03b'))
    return c.outline()


def rifleman(frame):
    """Halcyon Rifleman: white greatcoat, gilt sun at the collar, a long rifle."""
    c = C(24, 24)
    by = humanoid(c, frame, SKIN[0], hx('#d9b45a'), HAL, hx('#5a5468'), hx('#2b2530'), hair_style='short', belt=HGOLD, robe=hx('#d8d4e2'))
    c.r(8, 2 + by, 8, 2, hx('#3a3442')); c.r(7, 4 + by, 10, 1, hx('#3a3442'))                         # cap + brim
    c.p(11, 11 + by, HGOLD); c.p(12, 11 + by, hx('#fff1a8'))
    c.r(14, 12 + by, 9, 1, hx('#5a3a22')); c.r(18, 11 + by, 5, 1, hx('#8d929e')); c.p(23, 11 + by, hx('#c8d0dc'))   # rifle
    return c.outline()


def crawler(frame):
    """Silver Crawler: a pale cave centipede-thing drawn to the veins. Low, many-legged, glinting."""
    c = C(24, 24); by = 1 if frame else 0
    body, dark = hx('#9aa6c0'), hx('#4a5268')
    for i in range(5):
        x = 3 + i * 4
        c.e(x, 13 + by - (i % 2), x + 5, 18 + by - (i % 2), body if i % 2 else shade(body, 0.85)); c.p(x + 2, 14 + by - (i % 2), SILVER_L)
        for lx in (0, 4): c.p(x + lx, 19 + ((i + frame) % 2), dark)
    c.e(19, 11 + by, 24, 17 + by, body); c.p(22, 13 + by, hx('#ff5a5a')); c.p(23, 15 + by, dark)
    c.r(21, 9 + by, 1, 2, dark); c.p(23, 9 + by, dark)
    return c.outline()


def paymaster(frame):
    """Deepvein Paymaster's Guard: a heavy keyring at his belt and a ledger under one arm."""
    c = C(24, 24)
    by = humanoid(c, frame, SKIN[2], hx('#1a1210'), hx('#5a4a3a'), hx('#2b2018'), hx('#2b2018'), hair_style='bald', belt=hx('#3b2418'), tabard=hx('#8a2a22'))
    c.r(9, 9 + by, 6, 2, hx('#3a2a20'))                                                                 # beard
    c.box(1, 11 + by, 6, 7, hx('#5a3a22')); c.r(2, 12 + by, 4, 1, hx('#e8e4d4'))                        # ledger
    c.e(14, 16 + by, 18, 20 + by, HGOLD); c.e(15, 17 + by, 17, 19 + by, hx('#1a1210')); c.p(18, 20 + by, HGOLD)   # keyring
    return c.outline()


def miner(frame, seed=0):
    """A freed Shaft Nine miner: hollow-cheeked, still in the tatters of a Deepvein shift coat, a pick in hand."""
    c = C(24, 24)
    skin = SKIN[seed % 4]
    by = humanoid(c, frame, skin, hx(['#5a3a22', '#2a2018', '#8a8a95'][seed % 3]), hx('#6a5a4a'), hx('#3a342e'), hx('#2b2018'), hair_style='short', belt=hx('#3b2418'))
    for (x, y) in [(9, 13), (14, 15), (10, 17)]: c.p(x, y + by, hx('#3a3029'))                         # tears in the coat
    c.r(9, 9 + by, 6, 2, hx('#4a3a2a'))                                                                 # stubble
    c.r(19, 6 + by, 1, 13, hx('#7d5232')); c.r(16, 5 + by, 6, 2, hx('#9aa6b8'))
    return c.outline()


def hagan(frame):
    """Rope-Boss Hagan: huge, a coil of rope over one shoulder, a grappling hook swinging from the other hand."""
    sub = C(24, 24)
    by = humanoid(sub, frame, SKIN[1], hx('#3a2a1c'), hx('#6a4a3a'), hx('#3a342e'), hx('#2b2018'), hair_style='bald', belt=hx('#c9a24a'), tabard=hx('#8a2a22'))
    sub.r(9, 9 + by, 6, 3, hx('#3a2a1c'))
    im = sub.im.resize((32, 32), Image.NEAREST); c = C(32, 32); c.im.paste(im, (0, 0), im)
    b = 1 if frame else 0
    for i in range(6): c.e(4 + i, 12 + b, 14 + i, 22 + b, hx('#b8945a') if i % 2 else hx('#8a6a3a'))  # rope coil
    c.e(8, 15 + b, 12, 19 + b, hx('#6a4a3a'))
    c.r(25, 14 + b + frame, 1, 8, hx('#b8945a'))                                                          # hook rope
    c.r(24, 22 + b + frame, 4, 1, hx('#8d929e')); c.r(27, 20 + b + frame, 1, 3, hx('#8d929e')); c.p(24, 21 + b + frame, hx('#8d929e'))
    return c.outline()


def aurel(frame):
    """Factor Aurel of Halcyon: tall, white and gold, a silver-tipped rod; calm the way money is calm."""
    sub = C(24, 24)
    by = humanoid(sub, frame, SKIN[0], hx('#e8e4f4'), HAL, hx('#5a5468'), hx('#2b2530'), hair_style='long', robe=hx('#e2deec'), belt=HGOLD)
    sub.r(8, 1 + by, 8, 2, HGOLD); sub.p(12, 0 + by, hx('#fff1a8'))                                     # circlet
    sub.r(11, 11 + by, 2, 8, HGOLD)
    im = sub.im.resize((32, 32), Image.NEAREST); c = C(32, 32); c.im.paste(im, (0, 0), im)
    b = 1 if frame else 0
    c.r(25, 6 + b, 1, 22, hx('#c8d0dc')); c.e(23, 2 + b, 28, 7 + b, SILVER); c.p(25, 3 + b, SILVER_L)  # silver rod
    for (x, y) in [(22, 4), (28, 6), (24, 0)]: c.p(x, y + b + frame, SILVER_L)
    return c.outline()


def gen_all():
    strip([shaft_floor(i) for i in range(4)]).save('tiles', 'shaft_floor.png')
    strip([shaft_wall(i) for i in range(4)]).save('tiles', 'shaft_wall.png')
    strip([silver_floor(i) for i in range(4)]).save('tiles', 'silver_floor.png')
    strip([shaft_water(i) for i in range(4)]).save('tiles', 'shaft_water.png')
    liftplat().save('props', 'liftplat.png'); shackle().save('props', 'shackle.png'); ropecoil().save('props', 'ropecoil.png')
    halcrate(0).save('props', 'halcrate.png'); halcrate(1).save('props', 'halcrate_b.png')
    strongbox().save('props', 'strongbox.png'); strongbox(True).save('props', 'strongbox_open.png')
    strip([snwarden(0), snwarden(1)]).save('sprites', 'snwarden.png')
    strip([driller(0), driller(1)]).save('sprites', 'driller.png')
    strip([rifleman(0), rifleman(1)]).save('sprites', 'rifleman.png')
    strip([crawler(0), crawler(1)]).save('sprites', 'crawler.png')
    strip([paymaster(0), paymaster(1)]).save('sprites', 'paymaster.png')
    for i in range(3): strip([miner(0, i), miner(1, i)]).save('sprites', f'miner{i}.png')
    strip([hagan(0), hagan(1)]).save('sprites', 'hagan.png')
    strip([aurel(0), aurel(1)]).save('sprites', 'aurel.png')
    strip([auger(0), auger(1)]).save('sprites', 'auger.png')


def preview():
    S = 3
    names = ['tiles/shaft_floor.png', 'tiles/shaft_wall.png', 'tiles/silver_floor.png', 'tiles/shaft_water.png', 'props/liftplat.png', 'props/shackle.png',
             'props/ropecoil.png', 'props/halcrate.png', 'props/strongbox.png', 'props/strongbox_open.png', 'sprites/snwarden.png', 'sprites/driller.png',
             'sprites/rifleman.png', 'sprites/crawler.png', 'sprites/paymaster.png', 'sprites/miner0.png', 'sprites/miner1.png', 'sprites/hagan.png', 'sprites/aurel.png', 'sprites/auger.png']
    sheet = Image.new('RGBA', (1400, 700), hx('#1c1917'))
    x = y = 8; rowh = 0
    for n in names:
        im = Image.open(os.path.join(OUT, n)).convert('RGBA'); im = im.resize((im.width * S, im.height * S), Image.NEAREST)
        if x + im.width > 1390: x = 8; y += rowh + 8; rowh = 0
        sheet.paste(im, (x, y), im); x += im.width + 10; rowh = max(rowh, im.height)
    sheet.save('/tmp/shaft_preview.png')


if __name__ == '__main__':
    gen_all()
    if '--preview' in sys.argv: preview()
    print('shaft art written')
