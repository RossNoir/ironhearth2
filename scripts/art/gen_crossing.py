#!/usr/bin/env python3
"""Project Ironhearth - Thornmere Crossing rebuild (v0.19). 1x authored, drawn 2x in game.
Run: python3 scripts/art/gen_crossing.py [--preview]

The Crossing grows out from its square: the Reeve's Hall, a militia yard, a caravan camp by the bridge,
a hedgewife's cottage and herb beds, a quarry yard with a field forge, and a lamp-maker's workshop.
Same farm palette as gen_thornmere (thatch, timber, plaster, moss) with warm lamp-light.
"""
import os, sys, random
sys.path.insert(0, os.path.dirname(__file__))
from gen_gatewall import C, hx, shade, roof, window, INK, GLOW, GLOW2
from gen_town import walls, door, ROOFS
from PIL import Image

TIMBER = hx('#5a3820'); TIMBER_D = hx('#3b2418'); TIMBER_L = hx('#7d5232')
VALE_GREEN = hx('#4a7a34'); GOLD = hx('#d9b44a')
CANVAS = hx('#e2d3ad'); CANVAS_D = hx('#b9a47a')
STONE = hx('#8a8576'); STONE_D = hx('#5e5a4f'); STONE_L = hx('#aaa595')


def reeve_hall():
    """The Reeve's Hall: long timber hall, high thatch with a gable, double doors, the vale's sheaf banner."""
    W, H = 80, 58
    c = C(W, H)
    walls(c, 3, 30, W - 6, 27, plaster='#d9c8a2', timber='#5a3820', posts=[3, 20, 38, W - 22, W - 9])
    for x in (8, 26, 50, 66): window(c, x, 36)
    # double doors under a porch beam
    c.r(33, 38, 16, 19, hx('#2a1b12')); c.r(34, 39, 6, 18, hx('#6a4228')); c.r(42, 39, 6, 18, hx('#6a4228'))
    c.r(34, 39, 6, 1, shade(hx('#6a4228'), 1.3)); c.r(42, 39, 6, 1, shade(hx('#6a4228'), 1.3))
    c.p(39, 48, hx('#e8c25a')); c.p(42, 48, hx('#e8c25a'))
    c.r(30, 35, 22, 2, TIMBER_D); c.r(30, 35, 22, 1, TIMBER_L)
    # stone step
    c.box(31, 56, 20, 2, STONE)
    # roof: thatch over the hall, a raised gable in the middle
    roof(c, 0, 10, W, 21, *ROOFS['thatch']); c.r(0, 30, W, 1, hx('#2a1b12'))
    c.r(0, 8, W, 3, ROOFS['thatch'][2]); c.r(0, 8, W, 1, shade(ROOFS['thatch'][0], 1.2))
    for i in range(14):   # gable triangle
        c.r(40 - i - 1, 2 + i, (i + 1) * 2, 1, ROOFS['thatch'][1] if i % 3 else ROOFS['thatch'][0])
    c.r(33, 12, 14, 10, hx('#d9c8a2')); c.r(33, 12, 14, 1, TIMBER); c.r(39, 12, 2, 10, TIMBER)
    window(c, 35, 13); window(c, 41, 13, glow=False)
    # chimney
    c.r(64, 0, 7, 10, hx('#6b7389')); c.r(64, 0, 7, 1, hx('#8a92a6')); c.r(66, 0, 3, 1, INK)
    # sheaf banners either side of the door
    for bx in (22, 55):
        c.r(bx, 31, 5, 12, VALE_GREEN); c.r(bx, 31, 5, 1, shade(VALE_GREEN, 1.3))
        c.p(bx + 2, 34, GOLD); c.p(bx + 1, 35, GOLD); c.p(bx + 3, 35, GOLD); c.r(bx + 2, 35, 1, 4, GOLD)
        c.p(bx, 43, VALE_GREEN); c.p(bx + 2, 43, VALE_GREEN); c.p(bx + 4, 43, VALE_GREEN)
    # name board over the porch
    c.box(32, 25, 18, 6, hx('#efe3b8')); c.r(34, 27, 14, 2, hx('#4a7a34'))
    return c.outline()


def lamp_workshop():
    """Iselle's lamp workshop: slate roof, a big glowing bay of lamps in progress, lanterns hung along the eave."""
    W, H = 58, 46
    c = C(W, H)
    walls(c, 2, 22, W - 4, 23, plaster='#c9bea8', timber='#4a3020', posts=[2, 24, W - 5])
    # bay window full of lamps
    c.r(6, 26, 16, 12, hx('#2a1b12')); c.r(7, 27, 14, 10, GLOW2); c.r(8, 28, 12, 8, GLOW)
    for x in (9, 13, 17):
        c.r(x, 30, 2, 3, hx('#c97a2a')); c.p(x, 29, hx('#2a1b12'))
    c.r(6, 38, 16, 1, hx('#5a3822'))
    door(c, 30, 29, 15, '#5a4a6a')
    window(c, 44, 28)
    roof(c, 0, 4, W, 19, *ROOFS['slate']); c.r(0, 22, W, 1, hx('#2a1b12'))
    c.r(0, 2, W, 3, ROOFS['slate'][2]); c.r(0, 2, W, 1, shade(ROOFS['slate'][0], 1.25))
    # chimney with a forge glow
    c.r(44, 0, 7, 8, hx('#6b7389')); c.r(45, 0, 5, 1, GLOW2)
    # lanterns hung on the eave
    for x in (4, 26, 52):
        c.r(x + 1, 22, 1, 3, INK); c.box(x, 25, 3, 4, hx('#c9a24a')); c.p(x + 1, 26, GLOW); c.p(x + 1, 27, GLOW2)
    # hanging sign: a lamp
    c.r(36, 24, 1, 3, INK); c.box(33, 27, 8, 6, hx('#a3703f')); c.r(36, 28, 2, 3, GLOW); c.p(36, 28, GLOW2)
    return c.outline()


def cottage():
    """Hedgewife Abra's cottage: low and thatched, round-topped door, herbs drying under the eave, flower box."""
    W, H = 50, 42
    c = C(W, H)
    walls(c, 2, 22, W - 4, 19, plaster='#ddd0b0', timber='#5a3820', posts=[2, W - 5])
    window(c, 8, 26); window(c, 36, 26)
    c.r(21, 26, 9, 15, hx('#2a1b12')); c.r(22, 27, 7, 14, hx('#5e7a3a')); c.r(23, 26, 5, 1, hx('#5e7a3a'))
    c.r(25, 27, 1, 14, hx('#3e5a26')); c.p(27, 34, hx('#e8c25a'))
    c.r(6, 35, 10, 2, hx('#5a3822')); c.p(7, 34, hx('#e8604f')); c.p(9, 34, hx('#ffd36b')); c.p(11, 34, hx('#c084fc')); c.p(13, 34, hx('#e8604f'))
    roof(c, 0, 5, W, 18, *ROOFS['thatch']); c.r(0, 22, W, 1, hx('#2a1b12'))
    c.r(0, 3, W, 3, ROOFS['thatch'][2]); c.r(0, 3, W, 1, shade(ROOFS['thatch'][0], 1.2))
    # herb bundles drying under the eave
    for x, col in ((5, '#6f9a4a'), (18, '#8fb35a'), (32, '#a3c46a'), (44, '#6f9a4a')):
        c.r(x + 1, 23, 1, 1, INK); c.r(x, 24, 3, 3, hx(col)); c.p(x + 1, 27, shade(hx(col), 0.7))
    c.r(36, 0, 6, 6, hx('#6b7389')); c.r(36, 0, 6, 1, hx('#8a92a6'))
    return c.outline()


def wagon(canvas='#e2d3ad', trim='#b9a47a'):
    """Covered caravan wagon, side view: hooped canvas, spoked wheels, a lantern on the tailboard."""
    W, H = 46, 32
    c = C(W, H); cv, cd = hx(canvas), hx(trim)
    c.box(4, 18, 36, 6, TIMBER_L); c.r(4, 23, 36, 1, TIMBER_D)
    c.r(40, 20, 6, 2, TIMBER)   # tongue
    for i in range(14):           # canvas hood
        w = 34 - (0 if i > 3 else (4 - i) * 2)
        c.r(5 + (34 - w) // 2, 4 + i, w, 1, cv if i % 4 else cd)
    for x in (9, 20, 31): c.r(x, 4, 1, 14, cd)
    c.r(5, 17, 34, 1, cd)
    for wx in (10, 32):           # wheels
        c.e(wx - 6, 20, wx + 6, 31, TIMBER_D); c.e(wx - 4, 22, wx + 4, 29, hx('#8a6440')); c.e(wx - 1, 25, wx + 1, 27, TIMBER_D)
        c.l((wx - 4, 25), (wx + 4, 25), TIMBER_D); c.l((wx, 21), (wx, 29), TIMBER_D)
    c.r(2, 14, 1, 4, INK); c.box(1, 18, 3, 3, hx('#c9a24a')); c.p(2, 19, GLOW)
    return c.outline()


def crates():
    W, H = 24, 18
    c = C(W, H)
    for (x, y, w, h) in ((1, 7, 10, 10), (11, 9, 11, 8), (5, 1, 9, 7)):
        c.box(x, y, w, h, hx('#a07a46')); c.r(x, y + h // 2, w, 1, hx('#6a4a28')); c.r(x + w // 2, y, 1, h, hx('#6a4a28'))
    c.p(8, 3, hx('#4a7a34')); c.p(9, 3, hx('#4a7a34'))
    return c.outline()


def herb_bed(seed):
    """A raised herb bed: timber edging, dark soil, rows of different herbs."""
    rnd = random.Random(900 + seed)
    W, H = 30, 14
    c = C(W, H)
    c.box(0, 5, W, 9, TIMBER_L); c.r(1, 6, W - 2, 7, hx('#4f3520'))
    cols = [hx('#6f9a4a'), hx('#8fb35a'), hx('#a3c46a'), hx('#5e8a3a')]
    for x in range(2, W - 2, 3):
        col = rnd.choice(cols); h = rnd.choice([3, 4, 5])
        c.r(x, 9 - h, 2, h, col); c.p(x, 9 - h, shade(col, 1.3))
        if rnd.random() < 0.3: c.p(x + 1, 8 - h, rnd.choice([hx('#e8604f'), hx('#ffd36b'), hx('#c084fc'), hx('#f6e6a2')]))
    return c.outline()


def weapon_rack():
    W, H = 24, 24
    c = C(W, H)
    c.r(2, 6, 2, 18, TIMBER); c.r(20, 6, 2, 18, TIMBER); c.box(1, 6, 22, 2, TIMBER_L); c.box(1, 18, 22, 2, TIMBER_L)
    for x, top, col in ((6, 1, '#c7ccd6'), (10, 3, '#a7acb6'), (14, 0, '#c7ccd6'), (18, 4, '#8a6440')):
        c.r(x, top, 1, 20 - top, hx(col)); c.p(x, top, shade(hx(col), 1.3))
    c.r(5, 8, 3, 1, hx('#8a6440')); c.r(13, 8, 3, 1, hx('#8a6440'))   # crossguards
    c.e(9, 10, 13, 16, hx('#5a6070')); c.e(10, 11, 12, 15, hx('#7a8090'))   # hung buckler
    return c.outline()


def dummy():
    """Straw training dummy on a post, with a painted target."""
    W, H = 16, 26
    c = C(W, H)
    c.r(7, 14, 2, 12, TIMBER); c.r(3, 9, 10, 2, TIMBER_L)
    c.e(3, 6, 12, 18, hx('#d9bf5a')); c.e(4, 7, 11, 17, hx('#c9a83a'))
    c.e(5, 9, 10, 14, hx('#e8604f')); c.e(6, 10, 9, 13, hx('#efe3b8')); c.p(7, 11, hx('#e8604f'))
    c.e(5, 0, 10, 6, hx('#d9bf5a')); c.p(6, 2, INK); c.p(9, 2, INK)
    c.r(2, 10, 1, 3, hx('#b8932e')); c.r(13, 10, 1, 3, hx('#b8932e'))
    return c.outline()


def stones():
    """Cut stone blocks from Tobin's quarry, stacked and chiselled."""
    W, H = 30, 18
    c = C(W, H)
    for (x, y, w, h) in ((1, 9, 12, 8), (13, 10, 15, 7), (5, 2, 13, 8)):
        c.box(x, y, w, h, STONE); c.r(x, y, w, 1, STONE_L); c.r(x + 2, y + 3, 3, 1, STONE_D); c.p(x + w - 3, y + 2, STONE_D)
    c.r(22, 6, 1, 4, TIMBER_L); c.r(20, 6, 5, 1, hx('#8a92a6'))   # a chisel left on top
    return c.outline()


def field_forge():
    """Tobin's field forge: a squat stone hearth with coals, bellows and a hood."""
    W, H = 30, 30
    c = C(W, H)
    c.box(3, 14, 22, 15, STONE_D); c.r(3, 14, 22, 1, STONE)
    for y in range(17, 28, 3):
        for x in range(4 if (y // 3) % 2 else 6, 24, 5): c.r(x, y, 1, 2, shade(STONE_D, 0.75))
    c.r(6, 11, 16, 4, hx('#2a1b12')); c.r(7, 12, 14, 2, GLOW2)
    for x in range(8, 20, 2): c.p(x, 12, GLOW)
    c.r(9, 1, 10, 9, hx('#4a5166')); c.r(7, 8, 14, 3, hx('#4a5166')); c.r(9, 1, 10, 1, hx('#6b7389'))
    c.box(24, 18, 6, 6, hx('#7a5232')); c.r(25, 20, 4, 1, TIMBER_D)   # bellows
    return c.outline()


def lamp_rack():
    """A lamp-maker's rack: unlit and lit lanterns hung on pegs."""
    W, H = 22, 26
    c = C(W, H)
    c.r(2, 4, 2, 22, TIMBER); c.r(18, 4, 2, 22, TIMBER); c.box(1, 3, 20, 2, TIMBER_L); c.box(1, 14, 20, 2, TIMBER_L)
    for i, x in enumerate((5, 10, 15)):
        lit = i != 1
        c.r(x + 1, 5, 1, 2, INK); c.box(x, 7, 4, 6, hx('#c9a24a')); c.r(x + 1, 8, 2, 4, GLOW if lit else hx('#5a6070'))
        c.r(x + 1, 16, 1, 2, INK); c.box(x, 18, 4, 6, hx('#a7acb6')); c.r(x + 1, 19, 2, 4, GLOW2 if i == 1 else hx('#5a6070'))
    return c.outline()


ART = {
    'tv_hall.png': reeve_hall, 'tv_workshop.png': lamp_workshop, 'tv_cottage.png': cottage,
    'tv_wagon.png': lambda: wagon(), 'tv_wagon_b.png': lambda: wagon('#c96a4a', '#9a4a32'),
    'tv_crates.png': crates, 'tv_herbbed.png': lambda: herb_bed(1), 'tv_herbbed_b.png': lambda: herb_bed(2),
    'tv_rack.png': weapon_rack, 'tv_dummy.png': dummy, 'tv_stones.png': stones, 'tv_forge.png': field_forge, 'tv_lamprack.png': lamp_rack,
}


def gen_all():
    for name, fn in ART.items(): fn().save('props', name)


def preview():
    ims = [fn().im for fn in ART.values()]
    W = sum(i.width for i in ims) + 10 * len(ims); H = max(i.height for i in ims)
    out = Image.new('RGBA', (W, H), (60, 90, 40, 255)); x = 0
    for i in ims: out.paste(i, (x, H - i.height), i); x += i.width + 10
    out = out.resize((W * 3, H * 3), Image.NEAREST)
    out.save('/tmp/crossing_preview.png')


if __name__ == '__main__':
    gen_all()
    if '--preview' in sys.argv: preview()
    print('crossing art written')
