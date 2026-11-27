#!/usr/bin/env python3
"""Project Ironhearth - Hearthgate rail yard (starting zone) art. 1x authored, drawn 2x in game.
Run: python3 scripts/art/gen_hearthgate.py [--preview]
"""
import os, sys, random
sys.path.insert(0, os.path.dirname(__file__))
from gen_gatewall import C, hx, shade, strip, roof, window, humanoid, INK, GLOW, GLOW2, CYAN, CYAN2, SKIN, OUT
from gen_town import ROOFS, walls, door, sign
from PIL import Image


def gravel_tile(seed):
    rnd = random.Random(500 + seed)
    c = C(16, 16); c.r(0, 0, 16, 16, hx('#3d3a3a'))
    for _ in range(70): c.p(rnd.randrange(16), rnd.randrange(16), hx(rnd.choice(['#4a4646', '#353232', '#57514d', '#2e2b2b'])))
    if seed % 3 == 0: c.p(rnd.randrange(16), rnd.randrange(16), hx('#7a6a4a'))
    return c


def rail_tile(seed):
    """Horizontal track: gravel bed, wooden ties, two steel rails."""
    c = gravel_tile(seed)
    for x in (1, 6, 11):
        c.r(x, 2, 3, 12, hx('#5a3f28')); c.r(x, 2, 3, 1, hx('#6f4f33')); c.r(x + 2, 2, 1, 12, hx('#3f2a1a'))
    for y in (4, 11):
        c.r(0, y, 16, 2, hx('#8d95a8')); c.r(0, y, 16, 1, hx('#c4cadb')); c.r(0, y + 2, 16, 1, hx('#2c3040'))
    return c


def canteen():
    """The Coal-Lamp Canteen: brick rail canteen, big lit windows, coal-lamp sign."""
    W, H = 64, 42
    c = C(W, H)
    c.r(2, 20, W - 4, 21, hx('#7a3f2f'))
    for y in range(21, 40, 3):
        off = 0 if (y // 3) % 2 else 3
        for x in range(2 + off, W - 2, 6): c.r(x, y, 5, 2, hx('#8c4a36')); c.p(x, y, hx('#a05a42'))
    c.r(2, 38, W - 4, 3, hx('#4a5166'))
    window(c, 7, 25); window(c, 17, 25); window(c, 41, 25); window(c, 51, 25)
    door(c, 28, 26, 14, '#5a3822')
    roof(c, 0, 4, W, 18, *ROOFS['slate']); c.r(0, 21, W, 1, hx('#2a1b12')); c.r(0, 2, W, 3, ROOFS['slate'][2])
    c.r(50, 0, 6, 8, hx('#4a5166')); c.r(52, 0, 2, 1, hx('#17111f'))
    sign(c, 22, 12, 20, 8, '#2a2f3d', lambda c, x, y: (c.box(x + 8, y + 1, 4, 5, hx('#c9a24a')), c.r(x + 9, y + 2, 2, 3, GLOW)))
    return c.outline()


def shed(v):
    W, H = 48, 36
    c = C(W, H)
    col = ['#5a6b4a', '#6b5a4a'][v % 2]
    for x in range(2, W - 2, 3):
        c.r(x, 14, 3, 21, hx(col)); c.r(x, 14, 1, 21, shade(hx(col), 1.15))
    c.r(14, 20, 20, 15, hx('#2a1b12')); c.r(15, 21, 18, 14, hx('#4a3020'))
    c.l((15, 21), (32, 34), hx('#6a4a30')); c.l((32, 21), (15, 34), hx('#6a4a30'))
    roof(c, 0, 3, W, 13, hx('#7a7f8c'), hx('#5d6270'), hx('#3f434e')); c.r(0, 15, W, 1, hx('#2a1b12'))
    c.r(4, 22, 7, 6, hx('#c9a24a')); c.r(5, 23, 5, 1, hx('#2a1b12'))   # stencil plate
    return c.outline()


def train():
    """Night train: locomotive (left) + two cars, brass trim, cyan cell glow."""
    W, H = 150, 30
    c = C(W, H)
    # locomotive
    c.box(2, 8, 46, 18, hx('#2f3a52')); c.r(2, 8, 46, 2, hx('#4a5b80'))
    c.box(30, 2, 16, 8, hx('#2f3a52')); c.r(32, 4, 5, 4, GLOW); c.r(39, 4, 5, 4, GLOW)
    c.r(8, 0, 6, 9, hx('#1f2433')); c.r(8, 0, 6, 1, hx('#4a5166'))
    for x in range(4, 46, 6): c.p(x, 16, hx('#c9a24a'))
    c.r(2, 18, 46, 2, hx('#c9a24a'))
    c.r(0, 20, 4, 4, hx('#8d95a8')); c.p(0, 21, GLOW2)
    for x in range(18, 30, 3): c.p(x, 12, CYAN); c.p(x + 1, 13, CYAN2)
    # cars
    for cx in (52, 101):
        c.box(cx, 6, 47, 20, hx('#5a2f2a')); c.r(cx, 6, 47, 2, hx('#7a4a3a')); c.r(cx, 24, 47, 2, hx('#3a1f1a'))
        for wx in range(cx + 4, cx + 44, 9): c.r(wx, 10, 6, 6, GLOW2); c.r(wx + 1, 11, 4, 4, GLOW)
        c.r(cx, 18, 47, 1, hx('#c9a24a'))
    # wheels
    for wx in list(range(6, 46, 10)) + [56, 70, 82, 92, 105, 119, 131, 141]:
        c.e(wx, 23, wx + 6, 29, hx('#17111f')); c.p(wx + 3, 26, hx('#8d95a8'))
    return c.outline()


def corra(frame):
    c = C(24, 24)
    by = humanoid(c, frame, SKIN[3], hx('#1d1a24'), hx('#2f3a52'), hx('#2d2552'), hx('#17111f'), hair_style='bun', belt=hx('#c9a24a'), tabard=hx('#c9a24a'))
    c.r(8, 2 + by, 8, 2, hx('#1f2433')); c.r(7, 4 + by, 10, 1, hx('#1f2433')); c.p(12, 2 + by, hx('#c9a24a'))   # conductor cap
    c.r(19, 10 + by, 1, 8, hx('#8d95a8')); c.box(18, 7 + by, 3, 4, hx('#c9a24a')); c.p(19, 8 + by, GLOW)        # signal lamp
    return c.outline()


def brennick(frame):
    c = C(24, 24)
    by = humanoid(c, frame, SKIN[1], hx('#d9b45a'), hx('#7a4f2c'), hx('#4a3a2a'), hx('#2b2018'), hair_style='short', belt=hx('#3b2418'), tabard=hx('#a3703f'))
    c.r(19, 6 + by, 1, 14, hx('#7d5232')); c.r(18, 5 + by, 3, 2, hx('#c4cadb'))   # practice staff
    return c.outline()


def hesk(frame):
    c = C(24, 24)
    by = humanoid(c, frame, SKIN[2], hx('#8a8a95'), hx('#6a4a5a'), hx('#3a2d3a'), hx('#2b2018'), hair_style='bun', robe=hx('#5a3a4a'))
    c.r(9, 12 + by, 6, 8, hx('#e6e0d0')); c.r(9, 12 + by, 6, 1, hx('#ffffff'))           # apron
    c.box(17, 13 + by, 4, 4, hx('#c9a24a')); c.r(18, 12 + by, 2, 1, hx('#efe3b8'))      # mug
    return c.outline()


def rat(frame, pal=('#6b5a4a', '#4a3a2e', '#8a7560')):
    body, dark, light = hx(pal[0]), hx(pal[1]), hx(pal[2])
    c = C(24, 24); by = 1 if frame else 0
    c.l((2, 16 + by), (6, 14 + by), hx('#c98a8a')); c.p(1, 17 + by, hx('#c98a8a'))               # tail
    c.e(5, 11 + by, 17, 19 + by, body); c.r(7, 11 + by, 8, 1, light)
    c.e(14, 12 + by, 21, 18 + by, body); c.p(21, 15 + by, hx('#c98a8a')); c.p(18, 14 + by, hx('#ff4a4a'))
    c.e(14, 10 + by, 17, 13 + by, dark)                                                            # ear
    for x in ((7, 13) if not frame else (8, 12)): c.r(x, 19, 2, 2, dark)
    c.p(20, 17 + by, hx('#f2f2f2'))
    return c.outline()


def dummy():
    c = C(24, 24)
    c.r(11, 4, 2, 19, hx('#6a4a30')); c.r(5, 9, 14, 2, hx('#6a4a30'))
    c.e(7, 1, 16, 9, hx('#d9b45a')); c.r(9, 3, 1, 1, INK); c.r(13, 3, 1, 1, INK)
    c.box(8, 10, 8, 9, hx('#c9a24a')); c.r(8, 13, 8, 1, hx('#8a6a2a')); c.r(8, 16, 8, 1, hx('#8a6a2a'))
    c.e(9, 11, 15, 17, hx('#e8604f')); c.e(11, 13, 13, 15, hx('#fff2b0'))   # target
    c.r(8, 22, 8, 2, hx('#4a3020'))
    return c.outline()


def signalbox():
    c = C(20, 30)
    c.box(2, 10, 16, 18, hx('#4a5166')); c.r(2, 10, 16, 1, hx('#6b7389'))
    window(c, 6, 14)
    roof(c, 0, 4, 20, 7, *ROOFS['slate'])
    c.r(9, 0, 2, 5, hx('#2c3040')); c.p(9, 1, hx('#ff4a4a')); c.p(10, 3, hx('#4ade80'))
    return c.outline()


def gen_all():
    strip([gravel_tile(i) for i in range(4)]).save('tiles', 'gravel.png')
    strip([rail_tile(i) for i in range(2)]).save('tiles', 'rail.png')
    canteen().save('props', 'canteen.png')
    shed(0).save('props', 'shed_0.png'); shed(1).save('props', 'shed_1.png')
    train().save('props', 'train.png')
    signalbox().save('props', 'signalbox.png')
    strip([corra(0), corra(1)]).save('npcs', 'corra.png')
    strip([brennick(0), brennick(1)]).save('npcs', 'brennick.png')
    strip([hesk(0), hesk(1)]).save('npcs', 'hesk.png')
    strip([rat(0), rat(1)]).save('sprites', 'rat.png')
    strip([dummy(), dummy()]).save('sprites', 'dummy.png')


def preview():
    S = 3
    names = ['tiles/gravel.png', 'tiles/rail.png', 'props/canteen.png', 'props/shed_0.png', 'props/shed_1.png', 'props/train.png', 'props/signalbox.png',
             'npcs/corra.png', 'npcs/brennick.png', 'npcs/hesk.png', 'sprites/rat.png', 'sprites/dummy.png']
    sheet = Image.new('RGBA', (1400, 520), hx('#3d3a3a'))
    x = y = 8; rowh = 0
    for n in names:
        im = Image.open(os.path.join(OUT, n)).convert('RGBA'); im = im.resize((im.width * S, im.height * S), Image.NEAREST)
        if x + im.width > 1390: x = 8; y += rowh + 8; rowh = 0
        sheet.paste(im, (x, y), im); x += im.width + 10; rowh = max(rowh, im.height)
    sheet.save('/tmp/hg_preview.png')


if __name__ == '__main__':
    gen_all()
    if '--preview' in sys.argv: preview()
    print('hearthgate art written')
