#!/usr/bin/env python3
"""Project Ironhearth - inn interior art (v0.16.1): the shared common room every inn opens into. 1x authored, drawn 2x in game.
Run: python3 scripts/art/gen_inn.py [--preview]
"""
import os, sys, random
sys.path.insert(0, os.path.dirname(__file__))
from gen_gatewall import C, hx, shade, strip, humanoid, INK, GLOW, GLOW2, SKIN, OUT
from PIL import Image

OAK, OAK_L, OAK_D = hx('#7a5232'), hx('#9a6a40'), hx('#4a2e1a')
HONEY, HONEY_L, HONEY_D = hx('#8a5e34'), hx('#a87444'), hx('#5e3c20')
BRASS, BRASS_L = hx('#c9a24a'), hx('#efd27a')
STONE, STONE_L, STONE_D = hx('#6a6460'), hx('#8a837c'), hx('#46413e')
FIRE, FIRE2, FIRE3 = hx('#ff7a2a'), hx('#ffc04a'), hx('#fff1a8')


# ---------------- tiles
def inn_floor(seed):
    """Worn honey-coloured floorboards, four to a tile, staggered seams, the odd knot and ale stain."""
    rnd = random.Random(3000 + seed)
    c = C(16, 16); c.r(0, 0, 16, 16, HONEY)
    for row in range(4):
        y = row * 4
        c.r(0, y, 16, 1, HONEY_D)                      # gap between boards
        c.r(0, y + 1, 16, 1, shade(HONEY, 1.1))        # lit edge
        seam = (row * 7 + seed * 3) % 16
        c.r(seam, y + 1, 1, 3, HONEY_D)
        for _ in range(3): c.p(rnd.randrange(16), y + 2 + rnd.randrange(2), shade(HONEY, rnd.choice([0.9, 1.08])))
    if seed == 1: c.e(9, 6, 11, 8, OAK_D); c.p(10, 7, HONEY_D)          # knot
    if seed == 2: c.e(3, 9, 8, 12, shade(HONEY, 0.82))                  # old ale stain
    if seed == 3: c.p(rnd.randrange(16), rnd.randrange(16), hx('#9aa6b8'))   # nail head
    return c


def inn_wall(seed):
    """Timber-framed plaster above a dark oak wainscot; a beam every other tile."""
    c = C(16, 16)
    plaster, pl_d = hx('#d6c7a4'), hx('#b8a882')
    c.r(0, 0, 16, 10, plaster)
    rnd = random.Random(3100 + seed)
    for _ in range(6): c.p(rnd.randrange(16), rnd.randrange(10), pl_d)
    c.r(0, 10, 16, 6, OAK_D); c.r(0, 10, 16, 1, OAK); c.r(0, 15, 16, 1, shade(OAK_D, 0.7))
    for x in (3, 11): c.r(x, 11, 1, 4, shade(OAK_D, 0.7)); c.r(x + 1, 11, 1, 4, OAK)
    if seed % 2 == 0:   # upright beam + diagonal brace
        c.r(6, 0, 3, 10, OAK); c.r(6, 0, 1, 10, OAK_L); c.r(8, 0, 1, 10, OAK_D)
        if seed == 0:
            for i in range(6): c.r(i, 4 + i, 2, 1, OAK)
    c.r(0, 0, 16, 1, OAK_D)
    return c


# ---------------- props
def inn_bar():
    """The long bar: polished top with a brass rail, plank front, taps and mugs."""
    W, H = 192, 26
    c = C(W, H)
    c.r(0, 6, W, 4, OAK_L); c.r(0, 6, W, 1, shade(OAK_L, 1.2)); c.r(0, 9, W, 1, OAK)            # counter top
    c.r(0, 10, W, 16, OAK)                                                                     # front panel
    for x in range(0, W, 12): c.r(x, 10, 1, 16, OAK_D); c.r(x + 1, 10, 1, 16, shade(OAK, 1.1))
    c.r(0, 20, W, 1, BRASS); c.r(0, 21, W, 1, shade(BRASS, 0.7))                               # foot rail
    for x in range(6, W, 24): c.r(x, 21, 1, 4, shade(BRASS, 0.7))
    c.r(0, 25, W, 1, OAK_D)
    # taps in the middle, mugs and a rag along the top
    for x in (88, 96, 104):
        c.r(x, 0, 2, 6, hx('#43464f')); c.r(x - 1, 0, 4, 2, BRASS); c.p(x, 1, BRASS_L)
    rnd = random.Random(5)
    for x in [14, 22, 40, 58, 128, 140, 160, 176]:
        h = rnd.choice([4, 5]); c.box(x, 6 - h, 4, h, BRASS if rnd.random() < 0.6 else hx('#9aa6b8')); c.r(x, 6 - h, 4, 1, hx('#f3ead2'))
        c.r(x + 4, 7 - h, 1, 2, shade(BRASS, 0.7))
    c.r(66, 5, 9, 2, hx('#e6e0d0')); c.r(66, 6, 9, 1, hx('#c8c0ac'))
    return c.outline()


def inn_backbar():
    """Shelves of bottles and two kegs on the wall behind the bar."""
    W, H = 176, 24
    c = C(W, H)
    rnd = random.Random(11)
    for y in (7, 15):
        c.r(0, y, W, 2, OAK); c.r(0, y, W, 1, OAK_L)
        x = 2
        while x < W - 4:
            if 70 <= x <= 104: x += 4; continue        # gap where the kegs sit
            col = hx(rnd.choice(['#5a8a4a', '#8a2a22', '#3a5a8a', '#c9a24a', '#6a3a7a', '#e6e0d0']))
            h = rnd.choice([4, 5, 6]); c.r(x, y - h, 3, h, col); c.r(x + 1, y - h - 1, 1, 1, shade(col, 0.7)); c.p(x, y - h + 1, shade(col, 1.35))
            x += rnd.choice([4, 5, 6])
    for kx in (72, 89):   # kegs on a rack
        c.e(kx, 6, kx + 15, 22, OAK); c.r(kx + 2, 9, 12, 1, hx('#43464f')); c.r(kx + 2, 18, 12, 1, hx('#43464f'))
        c.e(kx + 5, 11, kx + 10, 16, OAK_D); c.r(kx + 7, 13, 1, 1, BRASS)
    c.r(70, 22, 36, 2, OAK_D)
    return c.outline()


def inn_fireplace(frame=0):
    """Stone hearth set into the wall: mantel with candles, iron fire-dogs, a log fire."""
    W, H = 56, 40
    c = C(W, H)
    rnd = random.Random(21)
    c.r(2, 6, 52, 34, STONE)
    for y in range(6, 40, 5):
        off = (y // 5) % 2 * 4
        for x in range(2 + off, 54, 8): c.r(x, y, 1, 5, STONE_D)
        c.r(2, y, 52, 1, STONE_D)
    for _ in range(14): c.p(rnd.randrange(3, 53), rnd.randrange(7, 39), STONE_L)
    c.r(0, 4, 56, 4, OAK); c.r(0, 4, 56, 1, OAK_L); c.r(0, 7, 56, 1, OAK_D)                     # mantel
    for x in (6, 46): c.r(x, 0, 2, 4, hx('#f3ead2')); c.p(x, 0, GLOW)                              # candles
    c.box(24, 1, 8, 3, BRASS)                                                                      # a brass clock-ish trinket
    c.e(12, 14, 44, 44, hx('#1a1210')); c.r(12, 28, 33, 12, hx('#1a1210'))                         # firebox
    c.r(16, 34, 24, 3, hx('#5a3a22')); c.r(18, 32, 20, 2, hx('#6a4528'))                           # logs
    flick = [(18, 6), (24, 9), (30, 8), (36, 5)] if frame == 0 else [(19, 7), (25, 7), (31, 10), (36, 6)]
    for x, h in flick:
        c.e(x - 3, 33 - h, x + 3, 34, FIRE); c.e(x - 2, 34 - h + 2, x + 2, 34, FIRE2); c.p(x, 34 - h + 3, FIRE3)
    for x in (14, 41): c.r(x, 30, 2, 8, hx('#2a2a30'))                                             # fire-dogs
    c.r(8, 38, 40, 2, STONE_L)                                                                     # hearthstone lip
    return c.outline()


def inn_stairs():
    """Oak stairs climbing to the rooms upstairs, with a banister."""
    W, H = 64, 52
    c = C(W, H)
    steps = 8
    for i in range(steps):
        y = H - 6 - i * 5; x0 = 6; w = W - 14
        c.r(x0, y, w, 5, HONEY); c.r(x0, y, w, 1, HONEY_L); c.r(x0, y + 4, w, 1, HONEY_D)
    c.r(4, 4, 3, H - 4, OAK_D)                                                                     # wall stringer
    for i in range(0, steps, 2):                                                                    # balusters
        y = H - 8 - i * 5; c.r(W - 8, y - 8, 2, 9, OAK)
    for i in range(steps * 5):
        c.p(W - 8 + (1 if i % 10 < 5 else 0), H - 16 - i, OAK_L)
    c.r(W - 9, H - 18, 4, 18, OAK); c.r(W - 10, H - 20, 6, 3, OAK_L)                              # newel post
    c.r(6, 0, W - 14, 4, hx('#1a1210'))                                                            # landing in shadow
    return c.outline()


def inn_table(seed):
    """A heavy round-cornered table with mugs, a plate or a candle."""
    rnd = random.Random(seed)
    W, H = 40, 24
    c = C(W, H)
    c.r(4, 14, 3, 10, OAK_D); c.r(33, 14, 3, 10, OAK_D)                                            # legs
    c.e(0, 2, W - 1, 17, OAK); c.e(1, 2, W - 2, 15, OAK_L); c.e(3, 4, W - 4, 14, OAK)
    for x in range(6, W - 6, 7): c.r(x, 5, 1, 9, shade(OAK, 0.9))
    things = rnd.sample(['mug', 'mug', 'plate', 'candle', 'bread', 'mug'], 3)
    for i, t in enumerate(things):
        x = 8 + i * 10 + rnd.randrange(3)
        if t == 'mug': c.box(x, 4, 4, 5, BRASS); c.r(x, 4, 4, 1, hx('#f3ead2')); c.r(x + 4, 5, 1, 2, shade(BRASS, 0.7))
        elif t == 'plate': c.e(x - 1, 7, x + 6, 11, hx('#e6e0d0')); c.e(x + 1, 8, x + 4, 10, hx('#9a5a2a'))
        elif t == 'candle': c.r(x + 1, 3, 2, 5, hx('#f3ead2')); c.p(x + 1, 2, GLOW); c.p(x + 2, 2, GLOW2)
        else: c.e(x, 6, x + 7, 10, hx('#c48a4a')); c.r(x + 2, 7, 3, 1, hx('#e0b070'))
    return c.outline()


def inn_stool():
    c = C(10, 10)
    c.r(1, 5, 2, 5, OAK_D); c.r(7, 5, 2, 5, OAK_D)
    c.e(0, 1, 9, 6, OAK); c.r(2, 2, 5, 1, OAK_L)
    return c.outline()


def inn_rug():
    W, H = 64, 30
    c = C(W, H)
    c.e(0, 0, W - 1, H - 1, hx('#7a2a22')); c.e(4, 3, W - 5, H - 4, hx('#a8502a')); c.e(10, 7, W - 11, H - 8, hx('#7a2a22'))
    c.e(20, 11, W - 21, H - 12, BRASS)
    for x in range(6, W - 6, 6): c.p(x, H // 2, hx('#e0b070'))
    return c


def inn_barrel():
    c = C(14, 18)
    c.e(0, 0, 13, 17, OAK); c.r(1, 3, 12, 1, hx('#43464f')); c.r(1, 13, 12, 1, hx('#43464f'))
    c.e(2, 0, 11, 4, OAK_L); c.e(4, 1, 9, 3, OAK_D)
    return c.outline()


# ---------------- people
def barkeep(frame):
    """Whoever's behind the bar tonight: rolled sleeves, long apron, a rag over one shoulder."""
    c = C(24, 24)
    by = humanoid(c, frame, SKIN[1], hx('#5a3a22'), hx('#8a5a3a'), hx('#3a2d26'), hx('#2b2018'), hair_style='short', belt=hx('#3b2418'))
    c.r(9, 12 + by, 6, 9, hx('#e6e0d0')); c.r(9, 12 + by, 6, 1, hx('#ffffff')); c.r(14, 12 + by, 1, 9, hx('#c8c0ac'))   # apron
    c.r(15, 11 + by, 3, 3, hx('#c8c0ac'))                                                                                # rag on the shoulder
    c.r(9, 9 + by, 6, 1, hx('#5a3a22'))                                                                                  # moustache
    c.box(17, 14 + by, 4, 4, BRASS); c.r(18, 13 + by, 2, 1, hx('#f3ead2'))                                               # a mug being polished
    return c.outline()


def patron(kind, frame):
    c = C(24, 24)
    if kind == 'a':   # miner off shift, mug raised
        by = humanoid(c, frame, SKIN[2], hx('#2a2018'), hx('#5a5a62'), hx('#3a342e'), hx('#2b2018'), hair_style='bald', belt=hx('#3b2418'))
        c.r(8, 2 + by, 8, 3, hx('#c9a24a')); c.p(12, 3 + by, GLOW)                                                       # lamp cap
        c.r(9, 9 + by, 6, 2, hx('#2a2018'))                                                                              # beard
        c.box(17, 10 + by - frame, 4, 5, BRASS); c.r(17, 10 + by - frame, 4, 1, hx('#f3ead2'))
    elif kind == 'b':   # farmhand in a straw hat
        by = humanoid(c, frame, SKIN[0], hx('#b8863a'), hx('#5a7a3a'), hx('#4a3a2a'), hx('#2b2018'), hair_style='short', belt=hx('#5a3a22'))
        c.r(5, 3 + by, 14, 1, hx('#e0c070')); c.r(8, 1 + by, 8, 2, hx('#d6b460')); c.r(8, 2 + by, 8, 1, hx('#8a2a22'))   # hat
        c.r(6, 15 + by, 2, 3, hx('#c48a4a'))                                                                             # a heel of bread
    else:   # hooded traveller, keeps to themselves
        by = humanoid(c, frame, SKIN[3], hx('#1a1210'), hx('#3a4a5a'), hx('#2a2d36'), hx('#17111f'), hair_style='long', cape=hx('#2a3440'))
        c.r(8, 1 + by, 8, 4, hx('#2a3440')); c.r(7, 3 + by, 2, 7, hx('#2a3440')); c.r(15, 3 + by, 2, 7, hx('#222a34'))   # hood
        c.r(9, 2 + by, 6, 1, shade(hx('#2a3440'), 1.3))
    return c.outline()


def gen_all():
    strip([inn_floor(i) for i in range(4)]).save('tiles', 'inn_floor.png')
    strip([inn_wall(i) for i in range(4)]).save('tiles', 'inn_wall.png')
    inn_bar().save('props', 'inn_bar.png'); inn_backbar().save('props', 'inn_backbar.png')
    strip([inn_fireplace(0), inn_fireplace(1)]).save('props', 'inn_fireplace.png')
    inn_stairs().save('props', 'inn_stairs.png'); inn_stool().save('props', 'inn_stool.png'); inn_rug().save('props', 'inn_rug.png'); inn_barrel().save('props', 'inn_barrel.png')
    for i in range(3): inn_table(40 + i).save('props', f'inn_table{i + 1}.png')
    strip([barkeep(0), barkeep(1)]).save('npcs', 'barkeep.png')
    for k in 'abc': strip([patron(k, 0), patron(k, 1)]).save('npcs', f'patron_{k}.png')


def preview():
    S = 3
    names = ['tiles/inn_floor.png', 'tiles/inn_wall.png', 'props/inn_bar.png', 'props/inn_backbar.png', 'props/inn_fireplace.png', 'props/inn_stairs.png',
             'props/inn_table1.png', 'props/inn_table2.png', 'props/inn_table3.png', 'props/inn_stool.png', 'props/inn_rug.png', 'props/inn_barrel.png',
             'npcs/barkeep.png', 'npcs/patron_a.png', 'npcs/patron_b.png', 'npcs/patron_c.png']
    sheet = Image.new('RGBA', (1400, 520), hx('#1c1917'))
    x = y = 8; rowh = 0
    for n in names:
        im = Image.open(os.path.join(OUT, n)).convert('RGBA'); im = im.resize((im.width * S, im.height * S), Image.NEAREST)
        if x + im.width > 1390: x = 8; y += rowh + 8; rowh = 0
        sheet.paste(im, (x, y), im); x += im.width + 10; rowh = max(rowh, im.height)
    sheet.save('/tmp/inn_preview.png')


if __name__ == '__main__':
    gen_all()
    if '--preview' in sys.argv: preview()
    print('inn art written')
