#!/usr/bin/env python3
"""Project Ironhearth - Ranger & Con (v0.17): hero sprites (idle, walk, attack pose), the Ranger's three companions, and the
Con trainer. 1x authored, drawn 2x in game. Base colours here are the ones src/recolor.js remaps for the player's chosen look.
Run: python3 scripts/art/gen_classes.py [--preview]
"""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from gen_gatewall import C, hx, shade, strip, humanoid, INK, GLOW, SKIN, OUT
from PIL import Image

# Ranger: warden green cloak (the look accent), brown leathers, auburn hair
R_CLOAK = hx('#3f6b3a'); R_LEATHER = hx('#7a5232'); R_DARK = hx('#4a3a2a'); R_HAIR = hx('#8a4a22'); R_SKIN = SKIN[1]
# Con: violet scarf + sash (the look accent), charcoal leathers, black hair
C_SCARF = hx('#6b3fa0'); C_LEATHER = hx('#33303a'); C_DARK = hx('#221f28'); C_HAIR = hx('#1d1a24'); C_SKIN = SKIN[0]
STEEL = hx('#d8dee8'); WOOD = hx('#7d5232')


def ranger(frame):
    """Hooded warden of the Open Hearth woods. Longbow in hand, a short sword at the hip; frame 2 is the sword cut."""
    c = C(24, 24)
    atk = frame == 2
    by = humanoid(c, 1 if frame == 1 else 0, R_SKIN, R_HAIR, R_LEATHER, R_DARK, hx('#2b2018'), hair_style='short', cape=R_CLOAK, belt=hx('#3b2418'))
    # hood + shoulder cape in the cloak green
    c.r(7, 2 + by, 10, 3, R_CLOAK); c.r(7, 4 + by, 2, 6, R_CLOAK); c.r(15, 4 + by, 2, 5, shade(R_CLOAK, 0.7))
    c.r(8, 2 + by, 8, 1, shade(R_CLOAK, 1.25)); c.r(7, 10 + by, 10, 2, R_CLOAK); c.r(7, 10 + by, 10, 1, shade(R_CLOAK, 1.12))
    c.r(9, 5 + by, 1, 3, R_HAIR)
    # quiver over the back shoulder
    c.r(5, 7 + by, 2, 8, hx('#5a3a22')); c.p(5, 6 + by, hx('#e8e4d4')); c.p(6, 5 + by, hx('#e8e4d4')); c.p(6, 6 + by, hx('#b8321e'))
    if not atk:
        # longbow held upright on the near side, string drawn faintly
        for y in range(3, 21):
            dx = 0 if 7 <= y <= 16 else (1 if y in (5, 6, 17, 18) else 2)
            c.p(20 - dx, y + by, WOOD)
        c.p(20, 2 + by, shade(WOOD, 1.25)); c.p(18, 20 + by, shade(WOOD, 1.25))
        c.r(18, 4 + by, 1, 15, hx('#e8e4d4'))
        c.r(18, 11 + by, 2, 1, R_SKIN)
        c.r(9, 16 + by, 1, 4, hx('#9aa6b8')); c.p(9, 15 + by, hx('#c9a24a'))     # sword at the hip
    else:
        # sword cut: arm thrust forward, blade sweeping out ahead
        c.box(16, 11 + by, 3, 2, shade(R_LEATHER, 0.9)); c.p(19, 11 + by, R_SKIN)
        c.r(19, 10 + by, 1, 3, hx('#c9a24a'))
        for i in range(5): c.p(20 + (i if i < 4 else 3), (9 - i if i < 4 else 6) + by, STEEL)
        c.r(20, 9 + by, 1, 1, STEEL); c.p(23, 5 + by, hx('#ffffff'))
        for y in range(4, 19): c.p(4 if 8 <= y <= 14 else 5, y + by, WOOD)    # bow slung behind
    return c.outline()


def con(frame):
    """A Con: hood down, scarf up over the face, a knife in each hand; frame 2 lunges in low with both blades."""
    c = C(24, 24)
    atk = frame == 2
    by = humanoid(c, 1 if frame == 1 else 0, C_SKIN, C_HAIR, C_LEATHER, C_DARK, hx('#17111f'), hair_style='long', belt=C_SCARF)
    # scarf over the lower face, tail flicking behind
    c.r(9, 8 + by, 7, 3, C_SCARF); c.r(9, 8 + by, 7, 1, shade(C_SCARF, 1.25)); c.r(15, 9 + by, 1, 2, shade(C_SCARF, 0.7))
    c.r(6, 9 + by, 3, 2, C_SCARF); c.p(5, 11 + by, shade(C_SCARF, 0.8))
    c.r(9, 11 + by, 2, 6, C_SCARF)                                   # sash across the chest
    c.r(8, 2 + by, 8, 1, shade(C_HAIR, 1.25))
    c.r(7, 9 + by, 1, 2, C_DARK); c.r(8, 3 + by, 8, 1, C_HAIR)
    if not atk:
        c.r(5, 16 + by, 1, 4, STEEL); c.p(5, 15 + by, hx('#5a3a22'))   # knife, near hand, point down
        c.r(18, 15 + by, 1, 4, STEEL); c.p(18, 14 + by, hx('#5a3a22'))  # knife, far hand
        c.p(5, 20 + by, hx('#ffffff'))
    else:
        c.box(16, 12 + by, 4, 2, shade(C_LEATHER, 0.9)); c.p(20, 12 + by, C_SKIN)
        c.r(20, 12 + by, 4, 1, STEEL); c.p(23, 12 + by, hx('#ffffff'))             # thrust
        c.box(16, 15 + by, 3, 2, shade(C_LEATHER, 0.8)); c.r(19, 15 + by, 3, 1, STEEL)
    return c.outline()


# ---------------- companions
def hound(frame):
    """Warden's hound: a big rough-coated brown dog with a green collar. Ears up, tail wagging."""
    c = C(24, 24); by = 1 if frame else 0
    body, dark, light, belly = hx('#7a5232'), hx('#4a2e1a'), hx('#9a6a40'), hx('#c8a07a')
    for x in ((4, 7, 14, 17) if not frame else (3, 8, 15, 16)):
        c.box(x, 14 + by, 2, 6 - by, dark); c.r(x, 19, 3, 1, shade(dark, 0.7))
    c.r(1, 7 - frame, 2, 4, body); c.r(0, 6 - frame, 2, 2, light)                     # tail, wagging
    c.box(3, 8 + by, 14, 7, body); c.r(4, 8 + by, 12, 1, light); c.r(5, 14 + by, 9, 1, belly)
    c.box(15, 5 + by, 6, 7, body); c.r(20, 8 + by, 3, 3, light); c.p(22, 8 + by, INK)      # head + muzzle
    c.r(15, 3 + by, 2, 3, dark); c.r(18, 3 + by, 2, 3, dark)                              # ears
    c.p(18, 7 + by, INK); c.p(21, 11 + by, hx('#d0607a'))                                 # eye, tongue
    c.r(15, 11 + by, 4, 1, hx('#3f6b3a')); c.p(17, 12 + by, hx('#c9a24a'))               # collar + tag
    return c.outline()


def lynx(frame):
    """Tawny lynx: compact, spotted, black ear tufts and a stub tail."""
    c = C(24, 24); by = 1 if frame else 0
    body, dark, light, belly, spot = hx('#c08a4a'), hx('#7a5230'), hx('#dcae6e'), hx('#efd8b0'), hx('#5a3a22')
    for x in ((4, 7, 14, 17) if not frame else (3, 8, 15, 16)):
        c.box(x, 14 + by, 2, 6 - by, dark); c.r(x, 19, 3, 1, shade(dark, 0.7))
    c.r(1, 9 + by, 3, 2, body); c.p(1, 9 + by, INK)                                        # stub tail
    c.box(3, 9 + by, 14, 6, body); c.r(4, 9 + by, 12, 1, light); c.r(5, 14 + by, 9, 1, belly)
    for (x, y) in [(6, 11), (9, 12), (12, 11), (14, 13), (7, 13)]: c.p(x, y + by, spot)
    c.box(15, 6 + by, 6, 6, body); c.r(20, 9 + by, 2, 2, light); c.p(21, 9 + by, INK)
    c.r(15, 11 + by, 6, 1, belly)                                                          # ruff
    c.r(15, 3 + by, 2, 3, body); c.r(19, 3 + by, 2, 3, body); c.p(15, 2 + by, INK); c.p(20, 2 + by, INK)   # tufted ears
    c.p(18, 8 + by, hx('#9be22e')); c.p(16, 8 + by, hx('#9be22e'))
    c.r(15, 12 + by, 4, 1, hx('#3f6b3a'))                                                  # collar
    return c.outline()


def hawk(frame):
    """Hawk on the wing: wings up on one frame, down on the other; jesses trailing in warden green."""
    c = C(24, 24)
    body, dark, light, belly = hx('#8a5a32'), hx('#4a2e1a'), hx('#b08050'), hx('#e8d8b8')
    y0 = 10 + (1 if frame else 0)
    c.e(8, y0, 16, y0 + 6, body); c.r(10, y0 + 3, 4, 2, belly)
    for i in range(4): c.p(10 + i, y0 + 3, dark)                                           # breast bars
    c.box(14, y0 - 3, 5, 5, body); c.r(15, y0 - 3, 3, 1, light); c.p(17, y0 - 2, INK)      # head
    c.r(19, y0 - 1, 2, 1, hx('#e8c040')); c.p(20, y0, hx('#e8c040'))                       # hooked beak
    c.r(4, y0 + 2, 5, 2, dark); c.r(3, y0 + 3, 2, 2, body)                                  # tail fan
    if frame == 0:   # wings raised
        for i in range(7): c.r(6 + i, y0 - 7 + i // 2, 2, 2, body if i % 2 else light)
        c.r(5, y0 - 8, 3, 2, dark)
    else:            # wings swept down
        for i in range(7): c.r(6 + i, y0 + 6 - i // 3, 2, 2, body if i % 2 else light)
        c.r(5, y0 + 7, 3, 2, dark)
    c.r(11, y0 + 6, 1, 3, hx('#3f6b3a')); c.r(13, y0 + 6, 1, 2, hx('#3f6b3a'))             # jesses
    return c.outline()


def vess(frame):
    """Vess, the Con trainer: hood up, scarf down, coins in one hand. Leans on nothing in particular."""
    c = C(24, 24)
    by = humanoid(c, frame, SKIN[2], hx('#1d1a24'), hx('#3a3442'), hx('#221f28'), hx('#17111f'), hair_style='short', belt=C_SCARF, cape=hx('#2a2530'))
    c.r(7, 1 + by, 10, 4, hx('#2a2530')); c.r(7, 4 + by, 2, 7, hx('#2a2530')); c.r(15, 4 + by, 2, 6, hx('#1e1a24'))   # hood
    c.r(8, 1 + by, 8, 1, shade(hx('#2a2530'), 1.3))
    c.r(9, 11 + by, 6, 2, C_SCARF); c.r(9, 11 + by, 6, 1, shade(C_SCARF, 1.25))                                      # scarf pulled down
    for i, (x, y) in enumerate([(18, 14), (19, 13), (18, 12)]): c.p(x, y + by - (frame if i == 2 else 0), hx('#f2c94c'))   # coin trick
    c.p(13, 6 + by, hx('#ffffff'))
    return c.outline()


def gen_all():
    strip([ranger(0), ranger(1), ranger(2)]).save('sprites', 'ranger.png')
    strip([con(0), con(1), con(2)]).save('sprites', 'con_thief.png')   # not con.png: CON is a reserved file name on Windows
    for name, fn in (('hound', hound), ('lynx', lynx), ('hawk', hawk)):
        strip([fn(0), fn(1)]).save('sprites', f'pet_{name}.png')
    strip([vess(0), vess(1)]).save('npcs', 'vess.png')


def preview():
    S = 4
    names = ['sprites/ranger.png', 'sprites/con_thief.png', 'sprites/pet_hound.png', 'sprites/pet_lynx.png', 'sprites/pet_hawk.png', 'npcs/vess.png',
             'sprites/vanguard.png', 'sprites/arcanist.png', 'sprites/mender.png']
    sheet = Image.new('RGBA', (1300, 300), hx('#2a3a2a'))
    x = y = 8; rowh = 0
    for n in names:
        im = Image.open(os.path.join(OUT, n)).convert('RGBA'); im = im.resize((im.width * S, im.height * S), Image.NEAREST)
        if x + im.width > 1290: x = 8; y += rowh + 8; rowh = 0
        sheet.paste(im, (x, y), im); x += im.width + 14; rowh = max(rowh, im.height)
    sheet.save('/tmp/classes_preview.png')


if __name__ == '__main__':
    gen_all()
    if '--preview' in sys.argv: preview()
    print('class art written')
