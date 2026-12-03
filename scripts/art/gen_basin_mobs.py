#!/usr/bin/env python3
"""Project Ironhearth - Drowned Basin enemies, rares and NPCs (v0.26). 1x authored, drawn 2x in game.
Run: python3 scripts/art/gen_basin_mobs.py [--preview]

Thorn Mouth: Basin Snappers on the mudflats, Thorn Eels in the shallows, Reedfen Reavers in the reed beds.
The Braids: a dredge on each channel. Deepvein Dredgehands (west), Meridian line wardens (middle, existing sprite),
Halcyon Tidewardens (east). Plaugist Bog-Tenders on the reed islands.
Old Sallow: Siltborn (Fallow silt that learned to walk) and the Accord's Sluice Sentinels, still guarding a drowned town.
Rares: Old Snapjaw, Dredge-Master Kettering, the Bell-Ringer.
"""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from gen_gatewall import C, hx, shade, strip, humanoid, INK, SKIN, OUT
from gen_anvil import DV_RED, EMBER, EMBER2
from gen_quarry import (HEARTH, HEARTH_GOLD, HC_WHITE, HC_WHITE_D, HC_BLUE, HC_BLUE_L, LAMP, FALLOW, FALLOW_L, FALLOW_D,
                        PL_SKIN, PL_SKIN_D, TIMBER, TIMBER_D, kesh)
from PIL import Image

MOSS = hx('#5a6a2a'); MOSS_L = hx('#7a8a3a'); MOSS_D = hx('#3e4a1e')
SHELL = hx('#5a5236'); SHELL_L = hx('#7a7048'); SHELL_D = hx('#3e3824')
REED = hx('#a08a4a'); REED_D = hx('#7a6a36')
OILSKIN = hx('#4a5a4e'); OILSKIN_D = hx('#34403a')
SILT = hx('#6a6048'); SILT_D = hx('#4a4230'); SILT_L = hx('#8a7e5e')
RUST = hx('#7a4a2e'); RUST_L = hx('#9a6038'); IRON = hx('#5a5e60'); IRON_D = hx('#3e4244'); IRON_L = hx('#7a7e80')
WATER = hx('#5e8a90'); WATER_L = hx('#9fd6ea')


def ripple(c, y, x0=3, x1=21):
    c.r(x0, y, x1 - x0, 1, WATER); c.r(x0 + 2, y + 1, x1 - x0 - 4, 1, WATER_L)


# ------------------------------------------------------------------ ENEMIES (24x24, 2 frames)
def snapper(frame, big=False):
    """Basin Snapper: a mud turtle the size of a cart wheel. Mossy ridged shell, a hooked beak that does not let go."""
    c = C(24, 24); by = 0 if frame else -1
    for x in ((4, 15) if frame else (3, 16)):
        c.box(x, 16, 5, 4, MOSS_D); c.r(x, 19, 5, 1, INK)
    c.e(2, 7 + by, 21, 18 + by, SHELL); c.e(4, 8 + by, 19, 15 + by, SHELL_L)
    for x in (7, 11, 15): c.r(x, 9 + by, 2, 5, SHELL_D)   # scutes
    for (x, y) in ((5, 10), (9, 8), (13, 9), (17, 11)): c.p(x, y + by, MOSS_L); c.p(x + 1, y + by, MOSS)
    c.box(17, 11 + by - (1 if frame else 0), 6, 5, MOSS); c.p(21, 12 + by, INK)   # head
    c.r(22, 14 + by, 2, 2, hx('#c9b06a')); c.p(23, 15 + by, INK)   # beak
    c.r(0, 14 + by, 3, 1, MOSS_D)   # tail
    if big:
        for x in range(4, 20, 3): c.r(x, 6 + by, 2, 2, SHELL_D); c.p(x, 5 + by, SHELL_L)   # spiked ridge
        c.r(6, 12 + by, 4, 1, hx('#8a2a22'))   # an old harpoon scar
    return c.outline()


def eel(frame):
    """Thorn Eel: rises out of the shallows in a loop, fanged, slick and mottled green-black."""
    c = C(24, 24); s = 1 if frame else 0
    body, belly, spot = hx('#2e3a2a'), hx('#8a9a5a'), hx('#4a5a32')
    pts = [(4, 19), (6, 15 - s), (9, 12 - s), (12, 12), (14, 14 + s), (15, 10 + s), (16, 6), (18, 4)]
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        for t in range(6):
            x = x0 + (x1 - x0) * t / 5; y = y0 + (y1 - y0) * t / 5
            c.box(int(x), int(y), 3, 3, body, rim=False)
    for (x, y) in pts[1:6]: c.p(x + 1, y + 2, belly); c.p(x, y, spot)
    c.box(16, 2, 6, 4, body); c.p(19, 3, hx('#e8c25a')); c.r(21, 5, 2, 1, hx('#efe3b8'))   # head, eye, fangs
    c.r(13, 3 if frame else 4, 2, 4, hx('#4a5a32'))   # fin
    ripple(c, 20)
    return c.outline()


def reaver(frame):
    """Reedfen Reaver: a raider who works the reed beds by punt. Reed-woven cloak, a rag over the face, a boat-hook."""
    c = C(24, 24)
    by = humanoid(c, frame, SKIN[2], hx('#2a1c14'), hx('#5a4a30'), hx('#3e3426'), hx('#2b2018'), hair_style='long', cape=REED_D, belt=hx('#3b2418'))
    for x in range(7, 17, 2): c.r(x, 11 + by, 1, 9, REED)   # reed cloak strands
    c.r(10, 7 + by, 6, 2, hx('#6a5a3a'))   # face rag
    c.r(19, 2 + by, 1, 18, TIMBER); c.r(19, 1 + by, 3, 1, IRON_L); c.p(21, 2 + by, IRON_L); c.p(21, 3 + by, IRON)   # boat-hook
    return c.outline()


def dredgehand(frame, boss=False):
    """Deepvein Dredgehand: oilskins, waders, a Deepvein red armband, a grapple hook on a chain."""
    c = C(24, 24)
    by = humanoid(c, frame, SKIN[1], hx('#3a2418'), OILSKIN, OILSKIN_D, hx('#2a2a2e'), hair_style='short', belt=hx('#2a2a2e'))
    c.r(6, 11 + by, 2, 3, DV_RED)   # armband
    c.r(7, 1 + by, 10, 3, hx('#5a5a3a')); c.r(6, 3 + by, 12, 1, hx('#4a4a2e'))   # sou'wester
    c.l((18, 9 + by), (19, 16 + by), IRON_L); c.r(18, 16 + by, 4, 2, IRON); c.p(21, 15 + by, IRON_L); c.p(18, 18 + by, IRON_L)   # chain and hook
    if boss:
        c.r(9, 5 + by, 7, 2, hx('#2a2a30')); c.p(11, 5 + by, EMBER); c.p(14, 5 + by, EMBER)   # brass goggles
        c.r(8, 13 + by, 8, 1, hx('#c9a24a')); c.p(12, 14 + by, hx('#c9a24a'))   # master's chain of office
    return c.outline()


def tidewarden(frame):
    """Halcyon Tidewarden: Compact white over waders, a round blue shield, a lamp on a long pole for night dredging."""
    c = C(24, 24)
    by = humanoid(c, frame, SKIN[0], hx('#2a1c14'), HC_WHITE, hx('#4a5a6a'), hx('#2a3a4a'), hair_style='short', tabard=HC_BLUE, belt=hx('#c9a24a'))
    c.r(8, 1 + by, 8, 4, HC_WHITE_D); c.r(8, 1 + by, 8, 1, HC_WHITE)   # cap
    c.e(0, 9 + by, 7, 17 + by, HC_BLUE); c.e(2, 11 + by, 5, 15 + by, HC_BLUE_L); c.p(3, 13 + by, LAMP)   # round shield
    c.r(20, 1 + by, 1, 19, hx('#c9a24a')); c.box(18, 0 + by, 5, 3, LAMP)   # lamp pole
    return c.outline()


def bogtender(frame):
    """Plaugist Bog-Tender: farms Fallow moss on the reed islands. A reed basket on the back, moss growing up both arms."""
    c = C(24, 24)
    by = humanoid(c, frame, PL_SKIN, hx('#4a4a3a'), hx('#4a5236'), hx('#3e3a32'), hx('#2b2018'), hair_style='long', robe=hx('#3e4630'))
    c.box(2, 8 + by, 6, 8, REED_D); c.r(3, 9 + by, 4, 1, REED); c.r(3, 12 + by, 4, 1, REED)   # basket
    c.p(4, 7 + by, FALLOW_L); c.p(6, 7 + by, FALLOW)
    for (x, y) in ((16, 11), (17, 13), (8, 12), (15, 15)): c.p(x, y + by, FALLOW_L); c.p(x, y + 1 + by, FALLOW_D)
    c.p(13, 6 + by, FALLOW_L)
    c.r(19, 7 + by, 1, 12, TIMBER_D); c.r(18, 6 + by, 3, 1, FALLOW)   # moss rake
    return c.outline()


def siltborn(frame):
    """Siltborn: Fallow silt from the drowned town that learned to stand up. Dripping, lumpy, two green lights for eyes."""
    c = C(24, 24); by = -1 if frame else 0
    c.e(5, 6 + by, 19, 21, SILT); c.e(7, 8 + by, 17, 18, SILT_L)
    c.e(8, 2 + by, 16, 10 + by, SILT)
    c.box(2, 9 + by + (1 if frame else 0), 4, 8, SILT_D); c.box(18, 9 + by - (1 if frame else 0), 4, 8, SILT_D)   # arms
    for (x, y) in ((6, 18), (11, 20), (17, 19), (4, 16 + (1 if frame else 2))): c.r(x, y, 1, 3, SILT_D)   # drips
    for (x, y) in ((9, 12), (13, 15), (15, 10)): c.p(x, y + by, FALLOW); c.p(x + 1, y + by, FALLOW_D)
    c.r(9, 13 + by, 1, 1, hx('#c9a24a'))   # a coin caught in it
    c.r(9, 5 + by, 2, 2, FALLOW_L); c.r(13, 5 + by, 2, 2, FALLOW_L); c.p(9, 5 + by, hx('#e8ffb0')); c.p(13, 5 + by, hx('#e8ffb0'))   # eyes
    return c.outline()


def sentinel(frame, big=False):
    """Sluice Sentinel: a Hollowforged construct the Tariff Accord left to guard the sluice. Rusted, a sluice-gate for a shield."""
    c = C(24, 24); by = -1 if frame else 0
    for x in ((7, 13) if not frame else (6, 14)):
        c.box(x, 17, 5, 4, IRON_D); c.r(x, 20, 5, 1, INK)
    c.box(5, 7 + by, 14, 11, IRON); c.r(6, 7 + by, 12, 1, IRON_L)
    for (x, y) in ((7, 9), (15, 13), (9, 15), (16, 8)): c.p(x, y + by, RUST); c.p(x + 1, y + by, RUST_L)
    c.box(9, 2 + by, 6, 5, IRON); c.r(10, 4 + by, 4, 1, WATER_L if frame else LAMP)
    c.box(0, 6 + by, 6, 13, RUST)
    for yy in range(8, 18, 3): c.r(1, yy + by, 4, 1, IRON_D)   # sluice-gate shield, slats
    c.box(19, 8 + by, 4, 9, IRON_D); c.r(19, 16 + by, 4, 2, IRON_L)   # arm
    c.r(10, 10 + by, 4, 2, hx('#c9a24a'))   # Accord plate
    if big:
        c.box(17, 0 + by, 7, 7, hx('#8a6a2a')); c.r(18, 0 + by, 5, 1, hx('#c9a24a')); c.p(20, 6 + by, INK)   # the bell it carries
        c.r(15, 2 + by, 3, 1, IRON_L)
    return c.outline()


def scale(fn, *a, size=28):
    sub = fn(*a)
    im = sub.im.resize((size, size), Image.NEAREST); c = C(size, size); c.im.paste(im, (0, 0), im)
    return c


# ------------------------------------------------------------------ NPCs (24x24, 2 frames)
def odile(frame):
    """Reeve Odile Fenn: elected head of the flooded-out at Reedwatch. Patched oilskin, a reed hat, the town ledger under one arm."""
    c = C(24, 24)
    by = humanoid(c, frame, SKIN[2], hx('#5a5a5a'), hx('#5a6a5e'), hx('#3e3426'), hx('#2b2018'), hair_style='long', belt=hx('#3b2418'))
    c.e(5, 1 + by, 19, 4 + by, REED); c.r(9, 0 + by, 6, 2, REED_D)   # reed hat
    c.box(16, 12 + by, 5, 6, hx('#7a3a24')); c.r(17, 13 + by, 3, 4, hx('#efe3b8'))   # ledger
    c.r(8, 11 + by, 8, 1, HEARTH)
    return c.outline()


def pell(frame):
    """Old Pell: fisher, eel-trapper, the oldest man at Reedwatch. Rolled waders, a net over one shoulder, an eel spear."""
    c = C(24, 24)
    by = humanoid(c, frame, SKIN[1], hx('#d8d8d0'), hx('#6a5a3a'), hx('#4a5a4e'), hx('#2a2a2e'), hair_style='bald', belt=hx('#3b2418'))
    c.r(9, 8 + by, 6, 2, hx('#d8d8d0'))   # beard
    for x in range(6, 12, 2): c.l((x, 10 + by), (x + 3, 17 + by), hx('#b8a87a'))   # net
    c.r(19, 2 + by, 1, 18, TIMBER); c.r(18, 1 + by, 3, 1, IRON_L); c.p(18, 2 + by, IRON_L); c.p(20, 2 + by, IRON_L)   # eel spear
    return c.outline()


def sahr(frame):
    """Sahr-Tamar, caravan master: a Hajat in sand-gold wraps instead of Kesh's blue."""
    c = kesh(frame); im = c.im; px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if a and (r, g, b) in ((0x3a, 0x6a, 0x8a), shade(hx('#3a6a8a'), 1.2)[:3]): px[x, y] = (0xb8, 0x8a, 0x3a, a)
            elif a and (r, g, b) == (0xa8, 0x58, 0x3a): px[x, y] = (0x8a, 0x6a, 0x3a, a)
    return c


def hannet(frame):
    """Stilt-Warden Hannet Crowe: commands Lowmark for the Open Hearth. Hearth-orange tabard over oilskin, a short boarding axe."""
    c = C(24, 24)
    by = humanoid(c, frame, SKIN[3], hx('#1d1a24'), OILSKIN, hx('#3a342e'), hx('#2a2a2e'), hair_style='short', tabard=HEARTH, belt=hx('#3b2418'), cape=OILSKIN_D)
    c.p(11, 13 + by, HEARTH_GOLD); c.p(12, 13 + by, HEARTH_GOLD)
    c.r(19, 9 + by, 1, 9, TIMBER); c.r(18, 8 + by, 3, 3, IRON_L)
    return c.outline()


def ennis(frame):
    """Old Ennis Weir: born in Sallow, the year before the Accord drowned it. A grey shawl, a cane, a key she still wears."""
    c = C(24, 24)
    by = humanoid(c, frame, SKIN[0], hx('#d0d0d8'), hx('#6a6a72'), hx('#4a4a52'), hx('#2b2018'), hair_style='long', robe=hx('#5a5a62'))
    c.r(6, 9 + by, 12, 3, hx('#8a8a92')); c.r(6, 9 + by, 12, 1, hx('#a0a0a8'))   # shawl
    c.p(12, 13 + by, hx('#c9a24a')); c.p(12, 14 + by, hx('#c9a24a'))   # key on a cord
    c.r(19, 9 + by, 1, 11, TIMBER_D); c.r(18, 9 + by, 2, 1, TIMBER)
    return c.outline()


def tolly(frame):
    """Tolly Marsh: a dredgehand who walked off the Deepvein dredge. Armband torn off, a scarf in hearth-orange."""
    c = dredgehand(frame); by = -1 if frame else 0
    c.r(6, 11 + by, 2, 3, OILSKIN); c.r(8, 9 + by, 8, 2, HEARTH)
    return c


def dace(frame):
    """Stilt-Sergeant Dace: Lowmark's drillmaster. Militia green, bare forearms, a practice staff."""
    c = C(24, 24)
    by = humanoid(c, frame, SKIN[2], hx('#2a1c14'), hx('#4a6a3a'), hx('#3a342e'), hx('#2b2018'), hair_style='short', belt=HEARTH)
    c.r(19, 3 + by, 1, 17, TIMBER); c.r(19, 3 + by, 1, 2, HEARTH)
    return c.outline()


def gen_all():
    for name, fn in [('db_snapper', snapper), ('db_eel', eel), ('db_reaver', reaver), ('db_dredgehand', dredgehand), ('db_tidewarden', tidewarden),
                     ('db_bogtender', bogtender), ('db_siltborn', siltborn), ('db_sentinel', sentinel)]:
        strip([fn(0), fn(1)]).save('sprites', f'{name}.png')
    strip([scale(snapper, 0, True), scale(snapper, 1, True)]).save('sprites', 'db_snapjaw.png')
    strip([scale(dredgehand, 0, True), scale(dredgehand, 1, True)]).save('sprites', 'db_kettering.png')
    strip([scale(sentinel, 0, True), scale(sentinel, 1, True)]).save('sprites', 'db_bellringer.png')
    for name, fn in [('db_odile', odile), ('db_pell', pell), ('db_sahr', sahr), ('db_hannet', hannet), ('db_ennis', ennis), ('db_tolly', tolly), ('db_dace', dace)]:
        strip([fn(0), fn(1)]).save('npcs', f'{name}.png')


def preview():
    files = ['sprites/db_snapper.png', 'sprites/db_eel.png', 'sprites/db_reaver.png', 'sprites/db_dredgehand.png', 'sprites/db_tidewarden.png', 'sprites/db_bogtender.png',
             'sprites/db_siltborn.png', 'sprites/db_sentinel.png', 'sprites/db_snapjaw.png', 'sprites/db_kettering.png', 'sprites/db_bellringer.png',
             'npcs/db_odile.png', 'npcs/db_pell.png', 'npcs/db_sahr.png', 'npcs/db_hannet.png', 'npcs/db_ennis.png', 'npcs/db_tolly.png', 'npcs/db_dace.png']
    ims = [Image.open(os.path.join(OUT, f)) for f in files]
    W = sum(i.width * 4 + 12 for i in ims[:9]); sheet = Image.new('RGBA', (W, 2 * (28 * 4 + 16)), (70, 86, 80, 255))
    x = 0; y = 0
    for k, i in enumerate(ims):
        if k == 9: x = 0; y = 28 * 4 + 16
        sheet.paste(i.resize((i.width * 4, i.height * 4), Image.NEAREST), (x, y), i.resize((i.width * 4, i.height * 4), Image.NEAREST)); x += i.width * 4 + 12
    os.makedirs('/tmp/db', exist_ok=True); sheet.save('/tmp/db/mobs.png')


if __name__ == '__main__':
    gen_all()
    if '--preview' in sys.argv: preview()
