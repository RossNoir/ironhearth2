#!/usr/bin/env python3
"""Project Ironhearth - Sunken Archive enemies and bosses (v0.26.1). 1x authored, drawn 2x in game.
Run: python3 scripts/art/gen_archive_mobs.py [--preview]

New here: Record-Moths (paper-eating swarms), Deepvein Salvage Divers, Grist's grapple chain, and the four bosses:
the Undertow (a Siltborn grown round the bell's counterweight), Salvage-Boss Orla Grist, the Sluice Engine's core,
and the Clerk-Warden (a Hollowforged archivist stamped with the Hearth Council seal). Siltborn, Thorn Eels and Sluice
Sentinels reuse the Drowned Basin sprites.
"""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from gen_gatewall import C, hx, shade, strip, humanoid, INK, SKIN, OUT
from gen_anvil import DV_RED
from gen_basin_mobs import siltborn, sentinel, SILT, SILT_D, SILT_L, IRON, IRON_D, IRON_L, RUST, RUST_L, OILSKIN, OILSKIN_D, WATER_L
from gen_quarry import FALLOW, FALLOW_L, FALLOW_D, HEARTH, HEARTH_GOLD
from PIL import Image

PAPER, PAPER_D = hx('#e8dcb8'), hx('#b8a87a')
BRONZE, BRONZE_L, BRONZE_D = hx('#8a6a2a'), hx('#c9a24a'), hx('#5a4418')
SEALS = [hx('#b8423a'), hx('#59e6ff'), hx('#b89ad8'), hx('#e8c25a')]


def moth(frame):
    """Record-Moths: a swarm of pale moths that eat paper, wings like torn pages."""
    c = C(24, 24)
    pts = [(5, 6), (14, 4), (9, 12), (17, 13), (6, 17), (13, 19)] if frame else [(6, 5), (15, 6), (10, 11), (18, 15), (5, 15), (12, 18)]
    for i, (x, y) in enumerate(pts):
        up = (i + frame) % 2
        c.r(x - 2, y - (2 if up else 0), 2, 2 if up else 1, PAPER); c.r(x + 1, y - (2 if up else 0), 2, 2 if up else 1, PAPER_D)
        c.p(x, y, hx('#5a4a3a')); c.p(x, y + 1, hx('#5a4a3a'))
    for (x, y) in ((11, 8), (8, 20), (16, 9)): c.p(x, y, PAPER_D)   # scraps
    return c.outline()


def diver(frame, boss=False):
    """Deepvein Salvage Diver: oilskin, a brass dive-helm with a round glass, a hooked salvage pole, a sack of other people's things."""
    c = C(24, 24)
    by = humanoid(c, frame, SKIN[1], hx('#3a2418'), OILSKIN, OILSKIN_D, hx('#2a2a2e'), hair_style='short', belt=hx('#2a2a2e'))
    c.box(7, 1 + by, 10, 9, BRONZE); c.r(8, 2 + by, 8, 1, BRONZE_L); c.e(9, 3 + by, 15, 8 + by, hx('#3a5a62')); c.p(11, 4 + by, WATER_L)   # helm
    c.r(6, 11 + by, 2, 3, DV_RED)
    c.r(19, 3 + by, 1, 17, hx('#6a4a2c')); c.r(18, 2 + by, 3, 1, IRON_L); c.p(20, 3 + by, IRON_L)
    c.box(1, 12 + by, 5, 6, hx('#6a5a3a')); c.p(3, 11 + by, hx('#c9a24a'))   # salvage sack, a candlestick poking out
    if boss:
        c.r(8, 13 + by, 8, 1, hx('#c9a24a')); c.r(6, 9 + by, 12, 2, DV_RED)   # Grist: a red scarf, a gold chain
        c.l((19, 12 + by), (23, 20), IRON_L)
    return c.outline()


def chain(frame):
    """Grist's grapple chain, staked into the floor at the shaft's lip. Break it to free whoever's on the end."""
    c = C(24, 24)
    c.box(8, 17, 8, 5, IRON_D); c.r(9, 17, 6, 1, IRON_L)
    for i in range(6):
        y = 15 - i * 2 - (frame if i % 2 else 0); x = 11 + (i % 2)
        c.e(x - 2, y - 2, x + 2, y + 1, IRON); c.e(x - 1, y - 1, x + 1, y, (0, 0, 0, 0))
    c.r(10, 2, 4, 3, IRON_L); c.p(9, 4, IRON_L); c.p(14, 4, IRON_L)
    c.r(7, 21, 10, 1, RUST)
    return c.outline()


def big(fn, frame, size=28):
    sub = fn(frame)
    im = sub.im.resize((size, size), Image.NEAREST); c = C(size, size); c.im.paste(im, (0, 0), im)
    return c


def undertow(frame):
    """The Undertow: a Siltborn grown round the fallen bell's counterweight, which it swings like a flail on its own chain."""
    c = big(siltborn, frame)
    by = -1 if frame else 0
    c.l((22, 12 + by), (26, 20), IRON_L); c.l((23, 12 + by), (27, 20), IRON)
    c.box(21, 19, 7, 7, BRONZE_D); c.r(22, 20, 5, 2, BRONZE_L); c.p(24, 24, INK)   # the counterweight
    for (x, y) in ((6, 6), (18, 4), (4, 14)): c.p(x, y + by, BRONZE_L)
    return c.outline()


def grist(frame):
    return big(lambda f: diver(f, True), frame)


def engine_core(frame):
    """The Sluice Engine's heart: the outflow valve and pressure core at the foot of the machine. Glows when it's about to pulse."""
    c = C(28, 28)
    c.box(2, 14, 24, 12, IRON); c.r(3, 15, 22, 1, IRON_L); c.r(2, 22, 24, 1, IRON_D)
    c.e(7, 4, 21, 18, IRON_D); c.e(9, 6, 19, 16, hx('#2e5a62') if not frame else hx('#4a8a90')); c.e(12, 9, 16, 13, WATER_L if frame else hx('#6aa6aa'))
    for (x, y) in ((8, 10), (19, 10), (13, 4), (13, 17)): c.p(x, y, hx('#c9a24a'))
    c.r(0, 18, 3, 4, IRON_D); c.r(25, 18, 3, 4, IRON_D)
    for i, col in enumerate(SEALS): c.p(8 + i * 4, 24, col)
    return c.outline()


def clerk(frame):
    """The Clerk-Warden: a Hollowforged archivist. Ledger-plate chest, a quill like a spear, a stamp of the Hearth Council seal for a hand."""
    c = C(28, 28); by = -1 if frame else 0
    brass, brass_l, brass_d = hx('#a88a4a'), hx('#d0b468'), hx('#6a5428')
    for x in ((9, 15) if not frame else (8, 16)):
        c.box(x, 21, 5, 6, IRON_D); c.r(x, 26, 5, 1, INK)
    c.box(6, 9 + by, 16, 13, brass); c.r(7, 9 + by, 14, 1, brass_l); c.r(6, 16 + by, 16, 1, brass_d)
    c.box(9, 11 + by, 10, 7, PAPER); [c.r(10, 12 + by + k * 2, 8, 1, PAPER_D) for k in range(3)]   # the ledger-plate
    c.box(10, 2 + by, 8, 7, brass); c.r(11, 4 + by, 6, 2, hx('#ffb03b') if frame else hx('#ffd36b'))   # head, a lamp-slot for eyes
    c.r(13, 0 + by, 2, 2, brass_d)
    c.box(1, 10 + by, 5, 8, brass_d); c.e(0, 17 + by, 7, 23 + by, HEARTH); c.p(3, 20 + by, HEARTH_GOLD)   # the seal-stamp hand
    c.box(22, 10 + by, 4, 8, brass_d); c.l((25, 2 + by), (25, 22 + by), hx('#e8e0d0')); c.p(25, 1 + by, INK)   # the quill-spear
    return c.outline()


def gen_all():
    for name, fn in [('samoth', moth), ('sadiver', diver), ('sachain', chain)]:
        strip([fn(0), fn(1)]).save('sprites', f'{name}.png')
    for name, fn in [('saundertow', undertow), ('sagrist', grist), ('saengine', engine_core), ('saclerk', clerk)]:
        strip([fn(0), fn(1)]).save('sprites', f'{name}.png')


def preview():
    files = ['samoth', 'sadiver', 'sachain', 'saundertow', 'sagrist', 'saengine', 'saclerk']
    sheet = Image.new('RGBA', (1600, 140), (40, 44, 46, 255)); x = 8
    for f in files:
        im = Image.open(os.path.join(OUT, 'sprites', f + '.png')); im = im.resize((im.width * 4, im.height * 4), Image.NEAREST)
        sheet.paste(im, (x, 130 - im.height), im); x += im.width + 14
    os.makedirs('/tmp/sa', exist_ok=True); sheet.save('/tmp/sa/mobs.png')


if __name__ == '__main__':
    gen_all()
    if '--preview' in sys.argv: preview()
