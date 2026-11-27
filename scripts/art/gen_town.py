#!/usr/bin/env python3
"""Project Ironhearth - town & woods buildings (v0.7 map relayout). 1x authored, drawn 2x in game.
Run: python3 scripts/art/gen_town.py [--preview]
Tier-1 (small frontier) style: timber, plaster, slate/terracotta/thatch roofs, brass lamps, faint cyan conduits.
"""
import os, sys, random
sys.path.insert(0, os.path.dirname(__file__))
from gen_gatewall import C, hx, shade, strip, roof, window, humanoid, INK, GLOW, GLOW2, CYAN, CYAN2, SKIN, OUT
from PIL import Image

ROOFS = {
    'terracotta': (hx('#a4492f'), hx('#823a28'), hx('#5d2a1f')),
    'slate':      (hx('#566b86'), hx('#3f5169'), hx('#2d3a4f')),
    'thatch':     (hx('#b8924a'), hx('#97743a'), hx('#6e5228')),
    'moss':       (hx('#5f7a3a'), hx('#4a6230'), hx('#334722')),
}


def plaza_tile(seed):
    """Shrine Square: large warm sandstone flags, clearly different from street cobbles."""
    rnd = random.Random(300 + seed)
    mortar = hx('#5d5546'); cols = [hx('#a89878'), hx('#b3a382'), hx('#9e8f70'), hx('#ab9b7a')]
    c = C(16, 16); c.r(0, 0, 16, 16, mortar)
    for (x, y, w, h) in [(0, 0, 8, 8), (8, 0, 8, 8), (0, 8, 8, 8), (8, 8, 8, 8)]:
        col = rnd.choice(cols)
        c.r(x, y, w - 1, h - 1, col); c.r(x, y, w - 1, 1, shade(col, 1.12)); c.r(x + w - 2, y, 1, h - 1, shade(col, 0.88))
        for _ in range(3): c.p(x + rnd.randrange(w - 1), y + rnd.randrange(h - 1), shade(col, rnd.choice([0.92, 1.08])))
    return c


def citywall_tile(seed):
    rnd = random.Random(400 + seed)
    c = C(16, 16); c.r(0, 0, 16, 16, hx('#2c3040'))
    for row, y in enumerate((0, 5, 10)):
        off = 0 if row % 2 == 0 else 4
        for x in range(-off, 16, 8):
            col = rnd.choice([hx('#5a6279'), hx('#525a70'), hx('#4a5166')])
            for xx in range(7):
                if 0 <= x + xx < 16:
                    for yy in range(4): c.p(x + xx, y + yy, col)
                    c.p(x + xx, y, shade(col, 1.2))
    c.r(0, 15, 16, 1, hx('#1c1f2b'))
    return c


def walls(c, x, y, w, h, plaster='#cdbb98', timber='#4a3020', posts=None):
    c.r(x, y, w, h, hx(plaster))
    rnd = random.Random(w * 7 + h)
    for _ in range(w * h // 18): c.p(x + rnd.randrange(w), y + rnd.randrange(h), shade(hx(plaster), rnd.choice([0.92, 1.05])))
    c.r(x, y, w, 2, hx(timber)); c.r(x, y + h - 2, w, 2, hx('#4a5166'))
    for px in (posts or [x, x + w - 3]): c.r(px, y, 3, h - 2, hx(timber))


def door(c, x, y, h=14, col='#7d5232'):
    c.r(x - 1, y - 1, 10, h + 1, hx('#2a1b12')); c.r(x, y, 8, h, hx(col)); c.r(x + 4, y, 1, h, hx('#3b2418'))
    c.r(x, y, 8, 1, shade(hx(col), 1.3)); c.p(x + 6, y + h // 2, hx('#e8c25a'))


def sign(c, x, y, w, h, board='#a3703f', glyph=None):
    c.r(x, y - 1, w, 1, hx('#2a1b12')); c.box(x, y, w, h, hx(board))
    if glyph: glyph(c, x, y)


def house(variant):
    W, H = 48, 40
    c = C(W, H)
    rf = ROOFS[['terracotta', 'slate', 'thatch'][variant % 3]]
    plaster = ['#cdbb98', '#c2b8a8', '#d6c4a0'][variant % 3]
    walls(c, 2, 20, W - 4, 19, plaster, posts=[2, 22, W - 5])
    window(c, 8, 24, glow=variant != 1); window(c, 34, 24, glow=True)
    door(c, 24, 25)
    roof(c, 0, 3, W, 19, *rf); c.r(0, 21, W, 1, hx('#2a1b12')); c.r(0, 1, W, 3, rf[2]); c.r(0, 1, W, 1, shade(rf[0], 1.25))
    if variant % 2 == 0:
        c.r(36, 0, 6, 7, hx('#4a5166')); c.r(36, 0, 6, 1, hx('#6b7389'))
    else:
        c.r(8, 8, 10, 7, hx('#3b2418')); window(c, 10, 9, glow=True)  # dormer
    if variant == 2:  # flower box
        c.r(7, 32, 8, 2, hx('#5a3822')); c.p(8, 31, hx('#e8604f')); c.p(10, 31, hx('#ffd36b')); c.p(12, 31, hx('#e8604f'))
    return c.outline()


def shop(kind):
    W, H = 56, 42
    c = C(W, H)
    if kind == 'apothecary':
        rf, plaster, awn, acc = ROOFS['slate'], '#bfd1c8', '#3f8f8a', hx('#59e6ff')
    else:
        rf, plaster, awn, acc = ROOFS['terracotta'], '#d6c4a0', '#a4492f', hx('#ffd36b')
    walls(c, 2, 20, W - 4, 21, plaster, posts=[2, W - 5])
    # big shop window with wares
    c.r(6, 25, 20, 11, hx('#2a1b12')); c.r(7, 26, 18, 9, GLOW2 if kind != 'apothecary' else hx('#9fe8d8'))
    if kind == 'apothecary':
        for i, col in enumerate(['#59e6ff', '#6fe3a0', '#e8604f', '#c084fc', '#ffd36b']):
            c.r(8 + i * 3, 29, 2, 5, hx(col)); c.p(8 + i * 3, 28, hx('#8d6a45'))
    else:
        for i in range(4): c.r(8 + i * 4, 30, 3, 4, hx('#8d6a45')); c.p(9 + i * 4, 29, hx('#c9a24a'))
    c.r(6, 35, 20, 1, hx('#5a3822'))
    door(c, 34, 26, 14)
    window(c, 46, 26)
    # striped awning over the window
    for x in range(4, 28):
        col = hx(awn) if (x // 3) % 2 == 0 else hx('#efe3b8')
        c.r(x, 21, 1, 3, col)
    c.r(4, 24, 24, 1, shade(hx(awn), 0.6))
    roof(c, 0, 3, W, 19, *rf); c.r(0, 21, W, 0, rf[2]); c.r(0, 1, W, 3, rf[2]); c.r(0, 1, W, 1, shade(rf[0], 1.25))
    # hanging sign
    if kind == 'apothecary':
        sign(c, 40, 13, 12, 8, '#3f8f8a', lambda c, x, y: (c.r(x + 5, y + 1, 2, 6, hx('#efe3b8')), c.r(x + 3, y + 3, 6, 2, hx('#efe3b8'))))
    else:
        sign(c, 40, 13, 12, 8, '#a3703f', lambda c, x, y: (c.e(x + 3, y + 1, x + 8, y + 6, hx('#ffd36b')), c.p(x + 5, y + 3, hx('#8c6a1e'))))
    for y in range(4, 18, 3): c.p(W - 4, y, acc)
    return c.outline()


def lodge():
    """Ranger's Rest Lodge: log cabin inn, antlers, lantern, moss roof."""
    W, H = 70, 44
    c = C(W, H)
    for y in range(20, 42, 3):
        c.r(2, y, W - 4, 3, hx('#7a4f2c')); c.r(2, y, W - 4, 1, hx('#9a6a3c')); c.r(2, y + 2, W - 4, 1, hx('#5a3820'))
        c.e(0, y, 3, y + 2, hx('#c09060')); c.e(W - 4, y, W - 1, y + 2, hx('#c09060'))
    window(c, 10, 26); window(c, 54, 26)
    door(c, 31, 27, 14, '#5a3822')
    c.r(26, 26, 1, 4, hx('#2a1b12')); c.box(25, 29, 3, 3, hx('#c9a24a')); c.p(26, 30, GLOW)
    c.r(44, 26, 1, 4, hx('#2a1b12')); c.box(43, 29, 3, 3, hx('#c9a24a')); c.p(44, 30, GLOW)
    roof(c, 0, 4, W, 18, *ROOFS['moss']); c.r(0, 21, W, 1, hx('#2a1b12')); c.r(0, 2, W, 3, ROOFS['moss'][2])
    # antlers over the door
    for (x, y) in [(30, 17), (29, 16), (28, 15), (31, 16), (40, 17), (41, 16), (42, 15), (39, 16)]: c.p(x, y, hx('#efe3b8'))
    c.r(31, 18, 9, 2, hx('#8d6a45'))
    c.r(56, 0, 7, 9, hx('#6b7389')); c.r(58, 0, 3, 1, hx('#17111f'))
    return c.outline()


def mill():
    """Mossgrave Mill: abandoned sawmill, broken waterwheel, mossy planks."""
    W, H = 74, 46
    c = C(W, H)
    for x in range(10, W - 2, 4):
        c.r(x, 20, 4, 25, hx('#6a4a30')); c.r(x, 20, 1, 25, hx('#7f5b3c')); c.r(x + 3, 20, 1, 25, hx('#4a3020'))
    for (x, y) in [(14, 40), (22, 36), (40, 42), (58, 38), (66, 41)]: c.r(x, y, 3, 2, hx('#4d6b3a'))
    door(c, 36, 29, 15, '#4a3020'); c.r(38, 32, 5, 1, hx('#2a1b12'))   # boarded
    window(c, 20, 25, glow=False); window(c, 54, 25, glow=False)
    c.r(21, 28, 6, 1, hx('#5a3822')); c.r(55, 27, 6, 1, hx('#5a3822'))
    roof(c, 8, 4, W - 8, 18, hx('#6b5b4a'), hx('#544636'), hx('#3e3428')); c.r(8, 21, W - 8, 1, hx('#2a1b12'))
    for (x, y) in [(20, 8), (21, 8), (44, 12), (45, 12), (46, 11), (60, 6)]: c.p(x, y, hx('#5f7a3a'))
    c.r(30, 4, 6, 6, hx('#17111f'))  # roof hole
    # waterwheel on the left
    c.e(0, 16, 18, 34, hx('#4a3020')); c.e(2, 18, 16, 32, hx('#2a1b12')); c.e(6, 22, 12, 28, hx('#6a4a30'))
    for (x1, y1, x2, y2) in [(9, 17, 9, 33), (1, 25, 17, 25), (3, 19, 15, 31), (15, 19, 3, 31)]: c.l((x1, y1), (x2, y2), hx('#6a4a30'))
    c.r(0, 34, 20, 4, hx('#2f5f7a')); c.r(0, 34, 20, 1, hx('#59a6c4'))
    return c.outline()


def cabin():
    """Hermit Hollis's hut: crooked, moss roof, herbs drying, chimney smoke."""
    W, H = 44, 36
    c = C(W, H)
    for y in range(17, 34, 3):
        c.r(3, y, W - 6, 3, hx('#6a4a30')); c.r(3, y, W - 6, 1, hx('#82603e'))
    window(c, 8, 21); door(c, 26, 21, 12, '#5a3822')
    for (x, col) in [(14, '#6fe3a0'), (17, '#e8604f'), (20, '#ffd36b')]: c.r(x, 18, 1, 3, hx(col))
    c.r(13, 17, 9, 1, hx('#3b2418'))
    roof(c, 0, 3, W, 16, *ROOFS['moss']); c.r(0, 18, W, 1, hx('#2a1b12'))
    c.r(32, 0, 5, 7, hx('#5a5348')); c.p(33, 0, hx('#c8c8d0'))
    # beehive skep by the door
    c.e(36, 26, 43, 34, hx('#c9a24a')); c.r(37, 28, 6, 1, hx('#8c6a1e')); c.r(37, 31, 6, 1, hx('#8c6a1e')); c.p(39, 32, hx('#2a1b12'))
    return c.outline()


def hollis(frame):
    c = C(24, 24)
    by = humanoid(c, frame, SKIN[1], hx('#d8d8de'), hx('#6a5a3a'), hx('#4a3a2a'), hx('#2b2018'), hair_style='bald', robe=hx('#5f6a3a'), belt=hx('#3b2418'))
    c.r(9, 9 + by, 6, 3, hx('#d8d8de')); c.r(10, 12 + by, 4, 1, hx('#b8b8c0'))         # long beard
    c.r(8, 3 + by, 1, 3, hx('#d8d8de')); c.r(15, 3 + by, 1, 3, hx('#d8d8de'))
    c.r(7, 2 + by, 10, 2, hx('#7a5a2a')); c.r(9, 0 + by, 6, 2, hx('#7a5a2a'))           # straw hat
    c.r(6, 4 + by, 12, 1, hx('#97743a'))
    c.r(19, 6 + by, 1, 16, hx('#6a4a30')); c.p(18, 6 + by, hx('#6a4a30')); c.p(20, 5 + by, hx('#5f7a3a'))  # crooked staff
    c.r(3, 14 + by, 3, 3, hx('#ffd36b')); c.p(4, 15 + by, hx('#c9a24a'))                    # honey jar
    return c.outline()


def gen_all():
    strip([plaza_tile(i) for i in range(4)]).save('tiles', 'plaza.png')
    strip([citywall_tile(i) for i in range(2)]).save('tiles', 'citywall.png')
    for v in range(3): house(v).save('props', f'house_{v}.png')
    shop('apothecary').save('props', 'apothecary.png')
    shop('store').save('props', 'store.png')
    lodge().save('props', 'lodge.png')
    mill().save('props', 'mill.png')
    cabin().save('props', 'cabin.png')
    strip([hollis(0), hollis(1)]).save('npcs', 'hollis.png')


def preview():
    S = 3
    names = ['tiles/plaza.png', 'tiles/citywall.png', 'props/house_0.png', 'props/house_1.png', 'props/house_2.png', 'props/apothecary.png',
             'props/store.png', 'props/lodge.png', 'props/mill.png', 'props/cabin.png', 'npcs/hollis.png']
    sheet = Image.new('RGBA', (1400, 560), hx('#27502f'))
    x = y = 8; rowh = 0
    for n in names:
        im = Image.open(os.path.join(OUT, n)).convert('RGBA'); im = im.resize((im.width * S, im.height * S), Image.NEAREST)
        if x + im.width > 1390: x = 8; y += rowh + 8; rowh = 0
        sheet.paste(im, (x, y), im); x += im.width + 10; rowh = max(rowh, im.height)
    sheet.save('/tmp/town_preview.png')


if __name__ == '__main__':
    gen_all()
    if '--preview' in sys.argv: preview()
    print('town art written')


def kova(frame):
    """Drillmaster Kova: stout dwarf trainer, leather apron, braided beard, training hammer."""
    c = C(24, 24)
    by = humanoid(c, frame, SKIN[1], hx('#8a4a22'), hx('#6b7389'), hx('#4a3a2a'), hx('#2b2018'), hair_style='bald', belt=hx('#3b2418'), tabard=hx('#7a4f2c'))
    c.r(8, 8 + by, 8, 5, hx('#b8642e')); c.r(10, 13 + by, 4, 2, hx('#b8642e')); c.p(11, 15 + by, hx('#c9a24a')); c.p(12, 15 + by, hx('#c9a24a'))  # braided beard
    c.r(8, 2 + by, 8, 2, hx('#8d95a8')); c.r(8, 2 + by, 8, 1, hx('#c4cadb'))                                    # steel cap
    c.r(19, 7 + by, 1, 12, hx('#7d5232')); c.box(17, 4 + by, 5, 4, hx('#8d95a8')); c.r(18, 5 + by, 3, 1, hx('#c4cadb'))  # hammer
    return c.outline()


def ilse(frame):
    """Warden Ilse: ranger trainer, green hood, longbow, lantern at the hip."""
    c = C(24, 24)
    by = humanoid(c, frame, SKIN[2], hx('#2a1f1a'), hx('#3f5f3a'), hx('#3a2d2a'), hx('#2b2018'), hair_style='long', belt=hx('#c9a24a'), cape=hx('#2f4a2a'))
    c.r(7, 2 + by, 10, 3, hx('#2f5f3a')); c.r(7, 4 + by, 2, 5, hx('#2f5f3a')); c.r(15, 4 + by, 2, 4, hx('#264a2e')); c.r(8, 2 + by, 8, 1, hx('#4a8a50'))
    for y in range(3, 21): c.p(19 + (1 if 7 < y < 16 else 0), y + by, hx('#8d6a45'))   # bow
    c.r(19, 3 + by, 1, 18, hx('#e6d6a0'))
    c.box(5, 16 + by, 3, 3, hx('#c9a24a')); c.p(6, 17 + by, GLOW)
    return c.outline()


if __name__ == '__main__':
    strip([kova(0), kova(1)]).save('npcs', 'kova.png')
    strip([ilse(0), ilse(1)]).save('npcs', 'ilse.png')
