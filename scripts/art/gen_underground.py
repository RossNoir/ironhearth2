#!/usr/bin/env python3
"""Project Ironhearth - underground art (v0.16): Slagborn Hollow mine + Grimfang's Den cave. 1x authored, drawn 2x in game.
Run: python3 scripts/art/gen_underground.py [--preview]
"""
import os, sys, random
sys.path.insert(0, os.path.dirname(__file__))
from gen_gatewall import C, hx, shade, strip, humanoid, INK, GLOW, GLOW2, SKIN, OUT
from PIL import Image

EMBER = hx('#ff7a2a'); EMBER2 = hx('#ffc04a'); EMBER_D = hx('#a8321a')
FALLOW = hx('#84cc16'); FALLOW_L = hx('#bef264'); FALLOW_D = hx('#4d7c0f')


def speckle(base, cols, seed, n=40, extra=None):
    rnd = random.Random(seed)
    c = C(16, 16); c.r(0, 0, 16, 16, hx(base))
    for _ in range(n): c.p(rnd.randrange(16), rnd.randrange(16), hx(rnd.choice(cols)))
    if extra: extra(c, rnd)
    return c


# ---------------- mine (Slagborn Hollow)
def mine_floor(seed):
    def ex(c, rnd):
        for _ in range(4):
            x, y = rnd.randrange(14), rnd.randrange(14); col = hx(rnd.choice(['#4a3f38', '#5a4c42', '#3a312c']))
            c.r(x, y, 2, 1, col); c.p(x, y + 1, shade(col, 0.7))
        if seed == 2: x, y = rnd.randrange(14), rnd.randrange(14); c.p(x, y, EMBER_D)   # a fleck of cooled slag
        if seed == 3: x, y = rnd.randrange(13), rnd.randrange(16); c.r(x, y, 3, 1, hx('#2a2320'))   # boot-scuff
    return speckle('#3a322d', ['#40372f', '#352d28', '#463c34', '#2f2824'], 2000 + seed, 50, ex)


def mine_wall(seed):
    """Rock face shored with timber: a beam every other tile so the walls read as a worked mine."""
    rnd = random.Random(2100 + seed)
    c = C(16, 16); c.r(0, 0, 16, 16, hx('#3a3029'))
    for y in range(0, 16, 4):
        c.r(0, y, 16, 1, hx('#2c241f'))
        for x in range(rnd.randrange(4), 16, rnd.choice([4, 5])): c.r(x, y + 1, 1, 3, hx('#2c241f')); c.p(x + 1, y + 1, hx('#4a3e35'))
    for _ in range(8): c.p(rnd.randrange(16), rnd.randrange(16), hx(rnd.choice(['#463a31', '#2f2722'])))
    if seed % 2 == 0:   # timber post + cap
        c.r(6, 0, 4, 16, hx('#5a3a22')); c.r(6, 0, 1, 16, hx('#7a5232')); c.r(9, 0, 1, 16, hx('#3b2418'))
        c.r(0, 0, 16, 2, hx('#6a4528')); c.r(0, 0, 16, 1, hx('#8a6238'))
        c.p(7, 5, hx('#8d929e')); c.p(7, 11, hx('#8d929e'))
    return c


def slag_channel(seed):
    """Molten slag in a cut channel: bright core, crusted edges, a slow surface pattern."""
    rnd = random.Random(2200 + seed)
    c = C(16, 16); c.r(0, 0, 16, 16, EMBER_D)
    for y in range(16):
        for x in range(16):
            v = (x * 3 + y * 5 + seed * 7 + (x * y) % 5) % 9
            if v < 3: c.p(x, y, EMBER)
            elif v == 3: c.p(x, y, EMBER2)
    for _ in range(5): x, y = rnd.randrange(14), rnd.randrange(14); c.r(x, y, 2, 2, hx('#3a2420'))   # crust floes
    return c


# ---------------- cave (Grimfang's Den)
def cave_floor(seed):
    def ex(c, rnd):
        for _ in range(3):
            x, y = rnd.randrange(14), rnd.randrange(14); col = hx(rnd.choice(['#4a4a44', '#3e3f3a', '#56564e']))
            c.r(x, y, 2, 2, col); c.p(x, y, shade(col, 1.2))
        if seed % 2: c.p(rnd.randrange(16), rnd.randrange(16), hx('#3f5a3a'))   # damp moss
        if seed == 3: x, y = rnd.randrange(13), rnd.randrange(14); c.r(x, y, 3, 1, hx('#262722'))
    return speckle('#33342f', ['#393a34', '#2e2f2a', '#3d3e37', '#2a2b26'], 2300 + seed, 48, ex)


def cave_moss(seed):
    def ex(c, rnd):
        for _ in range(6): x, y = rnd.randrange(15), rnd.randrange(15); c.r(x, y, 2, 1, hx(rnd.choice(['#4a6a3a', '#3a5a2e', '#5a7a44'])))
        if seed % 2: c.p(rnd.randrange(16), rnd.randrange(16), FALLOW_D)
    return speckle('#2e3a2a', ['#344230', '#283424', '#3a4a34'], 2400 + seed, 44, ex)


def cave_wall(seed):
    """Natural rock: rounded lumps, a wet sheen on top, dark cracks."""
    rnd = random.Random(2500 + seed)
    c = C(16, 16); c.r(0, 0, 16, 16, hx('#2a2b27'))
    for _ in range(5):
        x, y, w, h = rnd.randrange(-2, 13), rnd.randrange(-2, 13), rnd.randrange(4, 8), rnd.randrange(3, 6)
        col = hx(rnd.choice(['#3a3b35', '#43443d', '#34352f']))
        c.e(x, y, x + w, y + h, col); c.r(x + 1, y, max(1, w - 2), 1, shade(col, 1.25))
    for _ in range(4): c.p(rnd.randrange(16), rnd.randrange(16), hx('#1c1d1a'))
    if seed == 1: c.p(rnd.randrange(16), rnd.randrange(16), hx('#5f9a86'))   # a seep
    return c


# ---------------- props
def timber():
    """Mine support frame: two posts and a cap beam, a lantern hook."""
    c = C(34, 40)
    wood, wl, wd = hx('#5a3a22'), hx('#7a5232'), hx('#3b2418')
    for x in (3, 27):
        c.r(x, 4, 4, 36, wood); c.r(x, 4, 1, 36, wl); c.r(x + 3, 4, 1, 36, wd)
    c.r(0, 2, 34, 4, hx('#6a4528')); c.r(0, 2, 34, 1, hx('#8a6238')); c.r(0, 5, 34, 1, wd)
    for x in (5, 29): c.p(x, 4, hx('#8d929e'))
    c.r(16, 6, 1, 4, hx('#3a3940')); c.box(14, 10, 5, 6, hx('#43464f')); c.r(15, 11, 3, 4, GLOW); c.p(16, 12, GLOW2)
    return c.outline()


def rubble(seed):
    rnd = random.Random(seed)
    c = C(30, 18)
    for _ in range(9):
        x, y, w, h = rnd.randrange(0, 22), rnd.randrange(4, 12), rnd.randrange(5, 10), rnd.randrange(4, 7)
        col = hx(rnd.choice(['#4a3f38', '#5a4c42', '#3a312c', '#6a5a4e']))
        c.e(x, y, x + w, y + h, col); c.r(x + 1, y, max(1, w - 2), 1, shade(col, 1.25))
    c.r(4, 15, 3, 1, hx('#6a4528')); c.r(18, 8, 8, 2, hx('#5a3a22'))   # a snapped beam
    return c.outline()


def minelamp():
    c = C(10, 24)
    c.r(4, 6, 2, 18, hx('#5a3a22')); c.r(1, 4, 8, 2, hx('#3b2418'))
    c.box(2, 6, 6, 7, hx('#43464f')); c.r(3, 7, 4, 5, GLOW); c.p(4, 8, GLOW2)
    return c.outline()


def stalagmite(seed):
    rnd = random.Random(seed)
    c = C(18, 26)
    for i, (x, w, h) in enumerate([(2, 6, 14), (7, 7, 22), (12, 5, 11)]):
        top = 26 - h
        for y in range(h):
            hw = max(1, int(w / 2 * (y + 1) / h))
            cx = x + w // 2
            c.r(cx - hw, top + y, hw * 2, 1, hx('#43443d'))
            c.p(cx - hw, top + y, hx('#5a5b52'))
        c.p(x + w // 2, top, hx('#6a6b60'))
    c.r(0, 24, 18, 2, hx('#2a2b27'))
    return c.outline()


def glowshroom(seed):
    rnd = random.Random(seed)
    c = C(16, 12)
    for (x, h, r) in [(3, 5, 3), (8, 8, 4), (12, 4, 2)]:
        c.r(x, 12 - h, 1, h, hx('#cfe8c0'))
        c.e(x - r, 12 - h - r, x + r, 12 - h + 1, FALLOW); c.r(x - r + 1, 12 - h - r + 1, max(1, r), 1, FALLOW_L)
    return c.outline()


def bones():
    c = C(22, 10)
    c.r(2, 6, 12, 2, hx('#e7e2d4')); c.e(0, 5, 3, 9, hx('#e7e2d4')); c.e(13, 5, 16, 9, hx('#e7e2d4'))
    c.e(15, 1, 21, 7, hx('#ded8c8')); c.p(17, 3, INK); c.p(19, 3, INK); c.r(16, 6, 4, 1, hx('#b8b2a2'))   # a skull
    c.r(5, 2, 1, 4, hx('#d6d0c0')); c.r(9, 1, 1, 5, hx('#d6d0c0'))
    return c.outline()


def cavemouth():
    """The way into Grimfang's Den: a mossy rock outcrop with a black opening and a few warning bones."""
    W, H = 160, 84
    c = C(W, H)
    rnd = random.Random(77)
    # the outcrop: overlapping boulders
    for _ in range(26):
        x, y, w, h = rnd.randrange(0, W - 30), rnd.randrange(0, 52), rnd.randrange(24, 46), rnd.randrange(18, 32)
        col = hx(rnd.choice(['#4a4b44', '#55564d', '#3e3f39', '#5e5f55']))
        c.e(x, y, x + w, y + h, col); c.r(x + 4, y + 1, max(1, w - 8), 2, shade(col, 1.25)); c.r(x + 6, y + h - 3, max(1, w - 12), 2, shade(col, 0.75))
    for _ in range(40):   # moss on the tops
        x, y = rnd.randrange(4, W - 4), rnd.randrange(0, 40); c.r(x, y, rnd.randrange(2, 6), 1, hx(rnd.choice(['#4a6a3a', '#5a7a44', '#3a5a2e'])))
    # the opening, darker toward the back
    c.e(48, 34, 112, 92, hx('#1a1b17')); c.e(56, 42, 104, 92, hx('#0d0d0b')); c.e(64, 50, 96, 92, hx('#050505'))
    c.e(48, 34, 112, 40, hx('#3e3f39'))
    for x in range(52, 108, 7): c.r(x, 36 + (x % 3), 2, 4 + (x % 5), hx('#2a2b27'))   # teeth of rock
    c.r(0, H - 6, W, 6, hx('#2a2b27'))
    # fallow glow from inside, bones by the threshold
    c.e(70, 70, 90, 80, FALLOW_D); c.p(80, 74, FALLOW)
    c.r(34, 74, 10, 2, hx('#e7e2d4')); c.e(42, 72, 47, 77, hx('#ded8c8')); c.p(44, 74, INK)
    c.r(118, 76, 12, 2, hx('#e7e2d4'))
    return c.outline()


def paychest(opened=False):
    c = C(24, 18)
    c.box(1, 6, 22, 11, hx('#5a3a22')); c.r(2, 7, 20, 1, hx('#7a5232'))
    if opened:   # lid thrown back, empty inside
        c.box(0, 0, 24, 4, hx('#6a4528')); c.r(2, 6, 20, 3, hx('#1a1210'))
        for x in (4, 19): c.r(x, 0, 2, 17, hx('#43464f'))
        return c.outline()
    c.box(0, 2, 24, 6, hx('#6a4528')); c.r(1, 3, 22, 1, hx('#8a6238'))
    for x in (4, 19): c.r(x, 2, 2, 15, hx('#43464f'))
    c.box(10, 7, 4, 5, hx('#c9a24a')); c.p(11, 9, INK)
    return c.outline()


# ---------------- sprites
def slagdigger(frame):
    """Slagborn Digger: a Varek crew miner, scorched goggles and a heavy pick, ash on everything."""
    c = C(24, 24)
    by = humanoid(c, frame, SKIN[1], hx('#3a2a1c'), hx('#6a4a3a'), hx('#3a342e'), hx('#2b2018'), hair_style='short', belt=hx('#3b2418'), tabard=hx('#8a2a22'))
    c.r(8, 2 + by, 8, 3, hx('#4a4a52')); c.r(9, 6 + by, 6, 2, hx('#2a2226')); c.p(10, 6 + by, EMBER); c.p(13, 6 + by, EMBER)   # cap + goggles
    c.r(19, 4 + by, 1, 15, hx('#7d5232')); c.r(16, 3 + by, 7, 2, hx('#9aa6b8')); c.p(22, 5 + by, hx('#9aa6b8'))
    for (x, y) in [(9, 13), (14, 11), (7, 16)]: c.p(x, y + by, hx('#5a5552'))
    return c.outline()


def krell(frame):
    """Shift-Boss Krell: Varek's enforcer. A slab of a man in a soot coat, a cinder-whip coiled in one fist, a sledge on his back."""
    sub = C(24, 24)
    by = humanoid(sub, frame, SKIN[2], hx('#1a1210'), hx('#3a2a26'), hx('#2a2020'), hx('#17111f'), hair_style='short', belt=hx('#c9a24a'), tabard=hx('#8a2a22'))
    sub.r(8, 2 + by, 8, 2, hx('#1a1210'))
    sub.r(9, 10 + by, 6, 2, hx('#2a1a14'))   # beard
    im = sub.im.resize((32, 32), Image.NEAREST); c = C(32, 32); c.im.paste(im, (0, 0), im)
    b = 1 if frame else 0
    c.r(23, 2 + b, 3, 20, hx('#7d5232')); c.box(21, 0 + b, 7, 6, hx('#5a5e68')); c.r(22, 1 + b, 5, 1, hx('#8d929e'))   # sledge over the shoulder
    for i in range(6): c.p(3 + (i % 2), 18 + i + b, EMBER); c.p(4 + (i % 2), 18 + i + b, EMBER_D)   # cinder-whip
    c.box(10, 17 + b, 12, 3, hx('#3b2418')); c.box(14, 17 + b, 4, 3, hx('#c9a24a'))
    return c.outline()


def gen_all():
    strip([mine_floor(i) for i in range(4)]).save('tiles', 'mine_floor.png')
    strip([mine_wall(i) for i in range(4)]).save('tiles', 'mine_wall.png')
    strip([slag_channel(i) for i in range(4)]).save('tiles', 'slag_channel.png')
    strip([cave_floor(i) for i in range(4)]).save('tiles', 'cave_floor.png')
    strip([cave_moss(i) for i in range(4)]).save('tiles', 'cave_moss.png')
    strip([cave_wall(i) for i in range(4)]).save('tiles', 'cave_wall.png')
    timber().save('props', 'timber.png'); rubble(1).save('props', 'mine_rubble.png'); minelamp().save('props', 'minelamp.png')
    stalagmite(1).save('props', 'stalagmite.png'); glowshroom(1).save('props', 'glowshroom.png'); bones().save('props', 'bones.png')
    cavemouth().save('props', 'cavemouth.png'); paychest().save('props', 'paychest.png'); paychest(True).save('props', 'paychest_open.png')
    strip([slagdigger(0), slagdigger(1)]).save('sprites', 'slagdigger.png')
    strip([krell(0), krell(1)]).save('sprites', 'krell.png')


def preview():
    S = 3
    names = ['tiles/mine_floor.png', 'tiles/mine_wall.png', 'tiles/slag_channel.png', 'tiles/cave_floor.png', 'tiles/cave_moss.png', 'tiles/cave_wall.png',
             'props/timber.png', 'props/mine_rubble.png', 'props/minelamp.png', 'props/stalagmite.png', 'props/glowshroom.png', 'props/bones.png', 'props/paychest.png',
             'sprites/slagdigger.png', 'sprites/krell.png', 'props/cavemouth.png']
    sheet = Image.new('RGBA', (1400, 760), hx('#1c1917'))
    x = y = 8; rowh = 0
    for n in names:
        im = Image.open(os.path.join(OUT, n)).convert('RGBA'); im = im.resize((im.width * S, im.height * S), Image.NEAREST)
        if x + im.width > 1390: x = 8; y += rowh + 8; rowh = 0
        sheet.paste(im, (x, y), im); x += im.width + 10; rowh = max(rowh, im.height)
    sheet.save('/tmp/underground_preview.png')


if __name__ == '__main__':
    gen_all()
    if '--preview' in sys.argv: preview()
    print('underground art written')
