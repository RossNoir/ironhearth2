#!/usr/bin/env python3
"""Project Ironhearth - Gatewall art generator (pixel art, authored at 1x, drawn at 2x in game).

Run:  python3 scripts/art/gen_gatewall.py [--preview]
Writes PNGs into public/assets/{tiles,sprites,npcs,props}.
Authoring scale: tiles 16x16 (variant strips), characters 24x24 (2-frame sheets 48x24),
buildings/props at native 1x. The game draws everything at an exact 2x so pixels stay crisp.
Zone tech tier: Gatewall = TIER 1 (small frontier town): timber, slate, brass, hand-lit lamps,
only a faint magic-conduit glow.
"""
import os, random, sys
from PIL import Image, ImageDraw

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(ROOT, 'public', 'assets')


def hx(s):
    s = s.lstrip('#')
    return tuple(int(s[i:i + 2], 16) for i in (0, 2, 4)) + (255,)


def shade(c, f):
    return (max(0, min(255, int(c[0] * f))), max(0, min(255, int(c[1] * f))), max(0, min(255, int(c[2] * f))), c[3])


INK = hx('#17111f')
GLOW = hx('#ffd36b'); GLOW2 = hx('#ffb03b')
CYAN = hx('#59e6ff'); CYAN2 = hx('#1fa6d4')
SKIN = [hx('#f0c49c'), hx('#d9a374'), hx('#a8704a'), hx('#7a4a2f')]


class C:
    def __init__(s, w, h):
        s.w, s.h = w, h
        s.im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
        s.d = ImageDraw.Draw(s.im)

    def p(s, x, y, c):
        if 0 <= x < s.w and 0 <= y < s.h:
            s.im.putpixel((x, y), c)

    def r(s, x, y, w, h, c):
        if w > 0 and h > 0:
            s.d.rectangle([x, y, x + w - 1, y + h - 1], fill=c)

    def e(s, x0, y0, x1, y1, c):
        s.d.ellipse([x0, y0, x1, y1], fill=c)

    def l(s, a, b, c):
        s.d.line([a, b], fill=c)

    def box(s, x, y, w, h, base, rim=True):
        """lit box: light top/left, dark bottom/right"""
        s.r(x, y, w, h, base)
        if rim:
            s.r(x, y, w, 1, shade(base, 1.25))
            s.r(x, y, 1, h, shade(base, 1.12))
            s.r(x, y + h - 1, w, 1, shade(base, 0.7))
            s.r(x + w - 1, y, 1, h, shade(base, 0.8))

    def outline(s, col=INK):
        src = s.im.copy(); px = src.load()
        for y in range(s.h):
            for x in range(s.w):
                if px[x, y][3] == 0:
                    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        nx, ny = x + dx, y + dy
                        if 0 <= nx < s.w and 0 <= ny < s.h and px[nx, ny][3] > 0 and px[nx, ny] != col:
                            s.im.putpixel((x, y), col); break
        return s

    def save(s, sub, name):
        d = os.path.join(OUT, sub); os.makedirs(d, exist_ok=True)
        s.im.save(os.path.join(d, name))


def strip(frames):
    w = sum(f.w for f in frames); h = frames[0].h
    c = C(w, h); x = 0
    for f in frames:
        c.im.paste(f.im, (x, 0)); x += f.w
    return c


# ------------------------------------------------------------------ TILES (16x16 variant strips)
def noise_tile(base, spots, seed, speck=0.10):
    rnd = random.Random(seed)
    c = C(16, 16); c.r(0, 0, 16, 16, base)
    for _ in range(int(256 * speck)):
        c.p(rnd.randrange(16), rnd.randrange(16), rnd.choice(spots))
    return c


def cobble_tile(seed):
    """Hub stone: irregular flagstones, warm grey, mortar lines. Wraps seamlessly."""
    rnd = random.Random(seed)
    mortar = hx('#2c3040'); greys = [hx('#4a5166'), hx('#525a70'), hx('#475069'), hx('#5a6279')]
    c = C(16, 16); c.r(0, 0, 16, 16, mortar)
    rows = [(0, 5), (5, 5), (10, 6)] if seed % 2 == 0 else [(0, 6), (6, 5), (11, 5)]
    for i, (y, h) in enumerate(rows):
        x = rnd.randrange(0, 4) + (i * 5) % 8
        widths = [7, 9] if i % 2 == 0 else [9, 7]
        for w in widths:
            bx = x % 16; col = rnd.choice(greys)
            for xx in range(w - 1):
                for yy in range(h - 1):
                    c.p((bx + xx) % 16, y + yy, col)
                c.p((bx + xx) % 16, y, shade(col, 1.18))
            for yy in range(h - 1):
                c.p((bx + w - 2) % 16, y + yy, shade(col, 0.85))
            for _ in range(2):
                c.p((bx + rnd.randrange(w - 1)) % 16, y + 1 + rnd.randrange(max(1, h - 3)), shade(col, rnd.choice([0.9, 1.12])))
            x += w
    if seed % 4 == 3:  # a little moss
        for _ in range(4):
            c.p(rnd.randrange(16), rnd.randrange(16), hx('#4d6b3a'))
    return c


def path_tile(seed):
    """Lamplight Road: packed dirt, wheel ruts across, pebbles."""
    rnd = random.Random(100 + seed)
    base = hx('#6b5638'); lite = [hx('#7a6445'), hx('#84704d')]; dark = [hx('#5a4630'), hx('#4d3b28')]
    c = C(16, 16); c.r(0, 0, 16, 16, base)
    for _ in range(22):
        c.p(rnd.randrange(16), rnd.randrange(16), rnd.choice(lite + dark))
    for y in (4, 11):  # ruts
        for x in range(16):
            if rnd.random() < 0.85: c.p(x, y, dark[0])
            if rnd.random() < 0.4: c.p(x, y + 1, dark[1])
    for _ in range(3):
        x, y = rnd.randrange(14), rnd.randrange(14)
        c.p(x, y, hx('#9c9486')); c.p(x + 1, y, hx('#7d766a')); c.p(x, y + 1, hx('#6d675c'))
    return c


def grass_tile(seed):
    rnd = random.Random(200 + seed)
    base = hx('#27502f'); a = [hx('#2f6038'), hx('#336b3d')]; b = [hx('#1d3d25'), hx('#183620')]
    c = C(16, 16); c.r(0, 0, 16, 16, base)
    for _ in range(30):
        c.p(rnd.randrange(16), rnd.randrange(16), rnd.choice(a + b))
    for _ in range(5):  # grass blades
        x, y = rnd.randrange(15), rnd.randrange(1, 15)
        c.p(x, y, hx('#4c8a4f')); c.p(x, y - 1, hx('#5fa05c'))
    if seed % 3 == 1:
        x, y = rnd.randrange(2, 13), rnd.randrange(2, 13)
        c.p(x, y, hx('#f6e6a2')); c.p(x + 1, y, hx('#ffd36b'))
    return c


def gen_tiles():
    strip([cobble_tile(i) for i in range(4)]).save('tiles', 'stone.png')
    strip([path_tile(i) for i in range(4)]).save('tiles', 'path.png')
    strip([grass_tile(i) for i in range(4)]).save('tiles', 'grass.png')


# ------------------------------------------------------------------ CHARACTERS (24x24, 2 frames)
# v0.23.0 playable races. RACE switches the body humanoid() draws (gen_races.py sets it); 'human' is the original body,
# pixel for pixel. LAST remembers the latest body so race_post() can add what has to sit on top of the class gear.
RACE = 'human'
LAST = {}
FF_EYE = hx('#5be4fd')     # Firstforged eye glow (src/recolor.js maps it to the chosen glow colour)
RACE_HAIR = hx('#3b2a1c')  # beard / crest colour when a class has no hair colour of its own


def humanoid(c, frame, skin, hair, torso, legs, boots, hair_style='short', robe=None, belt=None, cape=None, tabard=None):
    if RACE != 'human':
        return race_body(c, frame, skin, hair, torso, legs, boots, hair_style, robe, belt, cape, tabard)
    by = -1 if frame else 0
    # cape behind
    if cape:
        c.box(7, 11 + by, 10, 10, cape)
    # legs / robe
    if robe:
        c.box(7, 14 + by, 10, 8 - by, robe)
        c.r(7, 20, 10, 1, shade(robe, 0.65))
        if frame: c.p(10, 21, boots); c.p(14, 21, boots)
        else: c.r(9, 21, 2, 1, boots); c.r(13, 21, 2, 1, boots)
    else:
        lx, rx = (8, 13) if not frame else (7, 14)
        ly = 18 if not frame else 18
        c.box(lx, ly, 3, 4 if not frame else 3, legs)
        c.box(rx, ly, 3, 4, legs)
        c.r(lx, 21 if not frame else 20, 3, 1, boots); c.r(rx, 21, 3, 1, boots)
        if frame: c.r(rx, 21, 3, 1, boots)
    # torso
    c.box(8, 11 + by, 8, 7, torso)
    if tabard:
        c.r(10, 11 + by, 4, 7, tabard); c.r(10, 11 + by, 4, 1, shade(tabard, 1.25)); c.r(13, 11 + by, 1, 7, shade(tabard, 0.8))
    if belt:
        c.r(8, 16 + by, 8, 1, belt); c.p(12, 16 + by, GLOW)
    # arms
    c.box(6, 12 + by, 2, 5, shade(torso, 0.9)); c.box(16, 12 + by, 2, 5, shade(torso, 0.78))
    c.p(6, 17 + by, skin); c.p(17, 17 + by, skin)
    # head
    c.r(8, 3 + by, 8, 8, skin)
    c.r(8, 3 + by, 1, 1, (0, 0, 0, 0)); c.r(15, 3 + by, 1, 1, (0, 0, 0, 0))
    c.r(9, 10 + by, 6, 1, shade(skin, 0.82))
    c.p(12, 7 + by, INK); c.p(14, 7 + by, INK)       # eyes (face leans right)
    c.p(12, 6 + by, shade(skin, 1.1)); c.p(13, 9 + by, shade(skin, 0.7))
    # hair
    if hair_style == 'short':
        c.r(8, 2 + by, 8, 3, hair); c.r(8, 5 + by, 2, 2, hair); c.r(9, 2 + by, 5, 1, shade(hair, 1.25))
    elif hair_style == 'long':
        c.r(8, 2 + by, 8, 3, hair); c.r(7, 4 + by, 2, 7, hair); c.r(15, 4 + by, 1, 5, shade(hair, 0.8)); c.r(9, 2 + by, 5, 1, shade(hair, 1.25))
    elif hair_style == 'bun':
        c.r(8, 2 + by, 8, 3, hair); c.r(8, 5 + by, 1, 3, hair); c.e(9, 0 + by, 12, 3 + by, hair); c.p(10, 0 + by, shade(hair, 1.3))
    elif hair_style == 'bald':
        c.r(8, 3 + by, 8, 1, shade(skin, 1.1))
    return by


def race_body(c, frame, skin, hair, torso, legs, boots, hair_style, robe, belt, cape, tabard):
    """The same layout as humanoid(), on a dwarf, elf, Hajat or Firstforged body. Returns the y offset the class gear uses."""
    r = RACE
    by = (-1 if frame else 0) + {'dwarf': 2, 'elf': -1}.get(r, 0)
    hair = hair or RACE_HAIR
    LAST.update(by=by, skin=skin, hair=hair)
    if r == 'hajat':   # tail, behind everything
        c.r(4, 16 + by, 4, 2, shade(skin, 0.9)); c.r(2, 17 + by, 3, 2, shade(skin, 0.85)); c.p(1, 18 + by, shade(skin, 0.75)); c.r(5, 16 + by, 3, 1, skin)
    if cape:
        c.box(7, 11 + by, 10, 10 - max(0, by), cape)
    # legs / robe: feet always on row 21, so dwarves get short legs and elves long ones
    top = 14 + by if r != 'dwarf' else 18
    if robe:
        c.box(7, top, 10, 21 - top + 1, robe)
        c.r(7, 20, 10, 1, shade(robe, 0.65))
        if frame: c.p(10, 21, boots); c.p(14, 21, boots)
        else: c.r(9, 21, 2, 1, boots); c.r(13, 21, 2, 1, boots)
    else:
        lx, rx = (8, 13) if not frame else (7, 14)
        ly = {'dwarf': 19, 'elf': 17}.get(r, 18)
        c.box(lx, ly, 3, 22 - ly if not frame else 21 - ly, legs)
        c.box(rx, ly, 3, 22 - ly, legs)
        c.r(lx, 21 if not frame else 20, 3, 1, boots); c.r(rx, 21, 3, 1, boots)
        if frame: c.r(rx, 21, 3, 1, boots)
    # torso: dwarves broad and short, everyone else as before
    if r == 'dwarf':
        c.box(7, 11 + by, 10, 6, torso)
        if tabard: c.r(10, 11 + by, 4, 6, tabard); c.r(10, 11 + by, 4, 1, shade(tabard, 1.25)); c.r(13, 11 + by, 1, 6, shade(tabard, 0.8))
        if belt: c.r(7, 15 + by, 10, 1, belt); c.p(12, 15 + by, GLOW)
        c.box(5, 12 + by, 2, 4, shade(torso, 0.9)); c.box(17, 12 + by, 2, 4, shade(torso, 0.78))
        c.p(5, 16 + by, skin); c.p(18, 16 + by, skin)
    else:
        c.box(8, 11 + by, 8, 7 if r != 'elf' else 7, torso)
        if tabard: c.r(10, 11 + by, 4, 7, tabard); c.r(10, 11 + by, 4, 1, shade(tabard, 1.25)); c.r(13, 11 + by, 1, 7, shade(tabard, 0.8))
        if belt: c.r(8, 16 + by, 8, 1, belt); c.p(12, 16 + by, GLOW)
        c.box(6, 12 + by, 2, 5, shade(torso, 0.9)); c.box(16, 12 + by, 2, 5, shade(torso, 0.78))
        c.p(6, 17 + by, skin); c.p(17, 17 + by, skin)
    # head
    c.r(8, 3 + by, 8, 8, skin)
    c.r(8, 3 + by, 1, 1, (0, 0, 0, 0)); c.r(15, 3 + by, 1, 1, (0, 0, 0, 0))
    c.r(9, 10 + by, 6, 1, shade(skin, 0.82))
    if r == 'firstforged':
        c.r(8, 3 + by, 8, 1, shade(skin, 1.2)); c.r(8, 8 + by, 8, 1, shade(skin, 0.75))          # crown plate, jaw seam
        c.p(9, 4 + by, shade(skin, 1.3)); c.p(14, 4 + by, shade(skin, 1.3)); c.p(9, 9 + by, shade(skin, 1.3))   # rivets
        c.r(11, 9 + by, 4, 1, shade(skin, 0.6))                                                     # grille mouth
        c.p(12, 7 + by, FF_EYE); c.p(14, 7 + by, FF_EYE)
        return by
    if r == 'hajat':
        for (x, y) in [(9, 5), (11, 4), (10, 8), (13, 5), (9, 9)]: c.p(x, y + by, shade(skin, 0.85))   # scales
        c.p(12, 7 + by, hx('#e8c040')); c.p(14, 7 + by, hx('#e8c040'))                                # yellow eyes
        c.r(9, 2 + by, 6, 1, hair); c.p(10, 1 + by, hair); c.p(12, 1 + by, hair); c.p(14, 1 + by, shade(hair, 1.2))   # crest
        c.r(8, 3 + by, 1, 4, hair); c.p(8, 7 + by, shade(hair, 0.8))
        return by
    c.p(12, 7 + by, INK); c.p(14, 7 + by, INK)
    c.p(12, 6 + by, shade(skin, 1.1)); c.p(13, 9 + by, shade(skin, 0.7))
    if hair_style == 'short':
        c.r(8, 2 + by, 8, 3, hair); c.r(8, 5 + by, 2, 2, hair); c.r(9, 2 + by, 5, 1, shade(hair, 1.25))
    elif hair_style == 'long':
        c.r(8, 2 + by, 8, 3, hair); c.r(7, 4 + by, 2, 7, hair); c.r(15, 4 + by, 1, 5, shade(hair, 0.8)); c.r(9, 2 + by, 5, 1, shade(hair, 1.25))
    elif hair_style == 'bun':
        c.r(8, 2 + by, 8, 3, hair); c.r(8, 5 + by, 1, 3, hair); c.e(9, 0 + by, 12, 3 + by, hair); c.p(10, 0 + by, shade(hair, 1.3))
    elif hair_style == 'bald':
        c.r(8, 3 + by, 8, 1, shade(skin, 1.1))
    if r == 'dwarf':   # the beard, braided to a point
        c.r(9, 8 + by, 6, 3, hair); c.r(10, 11 + by, 4, 2, hair); c.r(11, 13 + by, 2, 1, shade(hair, 0.85)); c.r(10, 8 + by, 4, 1, shade(hair, 1.2))
        c.p(13, 9 + by, shade(skin, 0.7))
    return by


def race_post(c):
    """Bits that sit over the class gear: elf ears poke out of hoods, a Hajat snout out of a helm, Firstforged eyes glow through."""
    if RACE == 'human' or not LAST: return
    by, skin, hair = LAST['by'], LAST['skin'], LAST['hair']
    if RACE == 'elf':
        c.p(7, 6 + by, skin); c.p(6, 5 + by, skin); c.p(5, 4 + by, shade(skin, 1.1))
        c.p(16, 6 + by, shade(skin, 0.85)); c.p(17, 5 + by, shade(skin, 0.85))
    elif RACE == 'hajat':
        c.r(16, 7 + by, 3, 3, skin); c.r(16, 7 + by, 3, 1, shade(skin, 1.15)); c.p(18, 7 + by, INK)   # snout + nostril
        c.r(15, 9 + by, 4, 1, shade(skin, 0.7))
    elif RACE == 'firstforged':
        c.p(12, 7 + by, FF_EYE); c.p(14, 7 + by, FF_EYE)
    elif RACE == 'dwarf':
        c.r(10, 11 + by, 4, 2, hair); c.r(11, 13 + by, 2, 1, shade(hair, 0.85))   # beard over the chest gear


def hero(kind, frame):
    c = C(24, 24)
    if kind == 'vanguard':
        steel = hx('#9aa6b8'); amber = hx('#d98e1e'); cloth = hx('#7a4a1e')
        by = humanoid(c, frame, SKIN[1], hx('#3b2a1c'), steel, hx('#5b3a1e'), hx('#2b2018'), hair_style='bald',
                      tabard=amber, belt=hx('#3b2418'))
        # helm
        c.r(8, 2 + by, 8, 5, steel); c.r(8, 2 + by, 8, 1, shade(steel, 1.25)); c.r(15, 2 + by, 1, 5, shade(steel, 0.75))
        c.r(11, 6 + by, 5, 1, shade(steel, 0.55))  # visor slit
        c.r(11, 0 + by, 3, 2, hx('#c23b2e')); c.p(12, 0 + by, hx('#e8604f'))  # plume
        # pauldrons
        c.box(6, 10 + by, 3, 3, shade(steel, 1.05)); c.box(15, 10 + by, 3, 3, shade(steel, 0.9))
        # round shield (near arm / left side)
        c.e(1, 11 + by, 8, 18 + by, hx('#7a4a1e')); c.e(2, 12 + by, 7, 17 + by, amber)
        c.p(4, 14 + by, hx('#fff2b0')); c.p(5, 14 + by, hx('#fff2b0')); c.p(4, 15 + by, hx('#fff2b0')); c.p(5, 15 + by, hx('#fff2b0'))
        # sword on right
        c.r(19, 6 + by, 1, 9, hx('#e3e9f2')); c.p(19, 5 + by, hx('#ffffff')); c.r(18, 15 + by, 3, 1, hx('#d98e1e')); c.r(19, 16 + by, 1, 2, hx('#5b3a1e'))
    elif kind == 'arcanist':
        robe = hx('#4a3a96'); trim = hx('#8f7bf0')
        by = humanoid(c, frame, SKIN[0], hx('#e8e4f4'), hx('#5a48b0'), hx('#2d2552'), hx('#17111f'), hair_style='long', robe=robe)
        c.r(8, 16 + by, 8, 1, trim)  # sash
        c.r(11, 11 + by, 2, 6, trim)
        # pointed hat
        c.r(7, 3 + by, 10, 2, hx('#3a2d78')); c.r(8, 1 + by, 8, 2, hx('#3a2d78')); c.r(10, by - 1 if by >= 0 else 0, 4, 2, hx('#3a2d78'))
        c.r(8, 4 + by, 8, 1, trim); c.r(8, 1 + by, 8, 1, shade(hx('#3a2d78'), 1.3))
        # staff + glowing orb (right)
        c.r(19, 7 + by, 1, 15, hx('#7d5232'))
        c.e(18, 3 + by, 21, 6 + by, CYAN); c.p(19, 4 + by, hx('#ffffff')); c.p(18, 2 + by, CYAN2); c.p(21, 7 + by, CYAN2)
    elif kind == 'mender':
        robe = hx('#e9e4d2'); green = hx('#2f8f5a')
        by = humanoid(c, frame, SKIN[2], hx('#4a2a1a'), hx('#f2ecd8'), hx('#2d2552'), hx('#17111f'), hair_style='short', robe=robe)
        # green stole / sash
        c.r(11, 11 + by, 2, 10, green); c.r(8, 16 + by, 8, 1, green)
        # hood
        c.r(7, 2 + by, 10, 3, green); c.r(7, 4 + by, 2, 5, green); c.r(15, 4 + by, 2, 4, shade(green, 0.7))
        c.r(8, 2 + by, 8, 1, shade(green, 1.3)); c.r(9, 5 + by, 6, 1, shade(green, 0.6))
        # lantern staff with green heal-glow
        c.r(19, 7 + by, 1, 15, hx('#7d5232'))
        c.box(18, 4 + by, 3, 4, hx('#c9a24a')); c.r(19, 5 + by, 1, 2, hx('#b6ffcf')); c.p(19, 3 + by, hx('#c9a24a'))
        c.p(17, 5 + by, hx('#6fe3a0')); c.p(22, 6 + by, hx('#6fe3a0'))
    return c.outline()


def gen_heroes():
    # v0.23.4: the hero sheets (10 animation frames, every race) come from gen_heroes.py; hero() stays as the reference look
    import gen_heroes
    gen_heroes.gen_all()


def gen_npcs():
    # Marshal Thorne - gate captain, grey beard, crimson cape, brass-trimmed plate
    def thorne(frame):
        c = C(24, 24)
        by = humanoid(c, frame, SKIN[1], hx('#c9c9cf'), hx('#7f8aa0'), hx('#4a3a2a'), hx('#2b2018'), hair_style='short',
                      belt=hx('#3b2418'), cape=hx('#9c2b2b'), tabard=hx('#b8862b'))
        c.r(9, 9 + by, 6, 2, hx('#c9c9cf')); c.r(10, 11 + by, 4, 1, hx('#a9a9b3'))   # beard
        c.box(6, 10 + by, 3, 3, hx('#9aa6b8')); c.box(15, 10 + by, 3, 3, hx('#8590a6'))
        c.r(19, 5 + by, 1, 13, hx('#7d5232')); c.p(19, 4 + by, hx('#e8c25a')); c.r(18, 3 + by, 3, 1, hx('#e8c25a'))  # spear/standard
        c.r(20, 4 + by, 3, 3, hx('#9c2b2b'))
        return c.outline()
    strip([thorne(0), thorne(1)]).save('npcs', 'thorne.png')

    # Apothecary Mira - teal apron, hair bun, bottle
    def mira(frame):
        c = C(24, 24)
        by = humanoid(c, frame, SKIN[2], hx('#3a1f2a'), hx('#6a5a8e'), hx('#4a3a2a'), hx('#2b2018'), hair_style='bun',
                      robe=hx('#3f8f8a'))
        c.r(9, 12 + by, 6, 8, hx('#e6f2ef')); c.r(9, 12 + by, 6, 1, hx('#ffffff')); c.r(9, 17 + by, 6, 1, hx('#a7c7c2'))
        c.box(18, 12 + by, 3, 4, hx('#59e6ff')); c.r(18, 11 + by, 3, 1, hx('#8d6a45')); c.p(19, 13 + by, hx('#ffffff'))  # glowing vial
        return c.outline()
    strip([mira(0), mira(1)]).save('npcs', 'mira.png')

    # Lamplighter Tessa - long coat, goggles, lighting pole with brass lamp
    def tessa(frame):
        c = C(24, 24)
        by = humanoid(c, frame, SKIN[0], hx('#7a3a1a'), hx('#6b4a2a'), hx('#3a2d3a'), hx('#2b2018'), hair_style='long',
                      robe=hx('#5b3f26'), belt=hx('#c9a24a'))
        c.r(8, 5 + by, 8, 2, hx('#3a3f4f')); c.r(9, 5 + by, 2, 2, hx('#ffd36b')); c.r(13, 5 + by, 2, 2, hx('#ffd36b'))  # goggles
        c.r(19, 4 + by, 1, 18, hx('#8d6a45'))
        c.box(17, 1 + by, 5, 4, hx('#c9a24a')); c.r(18, 2 + by, 3, 2, GLOW); c.p(19, 2 + by, hx('#fff2b0'))
        return c.outline()
    strip([tessa(0), tessa(1)]).save('npcs', 'tessa.png')

    # Bounty board - sturdy frame with pinned notices (single frame; drawn 2x)
    c = C(24, 24)
    c.box(2, 4, 20, 15, hx('#7d5232')); c.r(3, 5, 18, 13, hx('#5a3822'))
    c.r(4, 6, 5, 6, hx('#efe3b8')); c.r(11, 7, 4, 5, hx('#e6d6a0')); c.r(16, 6, 4, 7, hx('#f2e8c8'))
    c.r(5, 8, 3, 1, hx('#7a6a4a')); c.r(5, 10, 3, 1, hx('#7a6a4a')); c.r(12, 9, 2, 1, hx('#7a6a4a')); c.r(17, 8, 2, 1, hx('#c23b2e'))
    c.p(6, 6, hx('#c23b2e')); c.p(12, 7, hx('#c23b2e')); c.p(18, 6, hx('#c23b2e'))
    c.r(4, 19, 2, 4, hx('#3b2418')); c.r(18, 19, 2, 4, hx('#3b2418'))
    c.r(2, 3, 20, 1, hx('#a3703f'))
    c.outline().save('npcs', 'bounty_board.png')


# ------------------------------------------------------------------ BUILDINGS & PROPS (native 1x; game draws 2x)
def roof(c, x, y, w, h, c1, c2, c3):
    c.r(x, y, w, h, c2)
    rnd = random.Random(7)
    row = 0
    for yy in range(y, y + h - 1, 4):
        off = (row % 2) * 4
        for xx in range(x - off, x + w, 8):
            for ix in range(8):
                for iy in range(3):
                    px = xx + ix; py = yy + iy
                    if x <= px < x + w and py < y + h:
                        col = c1 if iy == 0 else c2
                        if ix == 7: col = c3
                        c.p(px, py, col)
        c.r(x, min(yy + 3, y + h - 1), w, 1, c3)
        row += 1
    c.r(x, y, w, 1, shade(c1, 1.25))


def window(c, x, y, glow=True):
    c.r(x - 1, y - 1, 8, 9, hx('#2a1b12'))
    c.r(x, y, 6, 7, GLOW2 if glow else hx('#223048'))
    c.r(x + 1, y + 1, 4, 5, GLOW if glow else hx('#2f4468'))
    c.r(x + 3, y, 1, 7, hx('#2a1b12')); c.r(x, y + 3, 6, 1, hx('#2a1b12'))
    c.r(x - 1, y + 8, 8, 1, hx('#5a3822'))


def gen_tavern():
    W, H = 90, 52
    c = C(W, H)
    # wall (front), timber frame on plaster
    wall_y = 28
    c.r(2, wall_y, W - 4, H - wall_y - 1, hx('#6e5a46'))
    for x in range(2, W - 2, 3):
        for y in range(wall_y + 1, H - 2, 4):
            c.p(x + (y // 4 % 2), y, hx('#7a6650'))
    for x in (2, 22, 66, W - 5):
        c.r(x, wall_y, 3, H - wall_y - 1, hx('#3b2418'))
    c.r(2, wall_y, W - 4, 2, hx('#3b2418')); c.r(2, H - 4, W - 4, 3, hx('#2f2a33'))
    # stone foundation
    c.r(2, H - 4, W - 4, 3, hx('#4a5166'))
    # windows
    window(c, 8, 33); window(c, 28, 33); window(c, 55, 33); window(c, 75, 33)
    # door (center)
    c.r(40, 32, 11, 17, hx('#2a1b12')); c.r(41, 33, 9, 16, hx('#7d5232')); c.r(45, 33, 1, 16, hx('#3b2418'))
    c.r(41, 33, 9, 1, hx('#a3703f')); c.p(48, 41, hx('#e8c25a'))
    c.r(38, 31, 15, 1, hx('#3b2418'))
    # lanterns beside door
    for lx in (37, 52):
        c.r(lx, 36, 1, 4, hx('#2a1b12')); c.r(lx - 1, 39, 3, 3, hx('#c9a24a')); c.p(lx, 40, GLOW)
    # roof (big, warm terracotta)
    roof(c, 0, 4, W, 26, hx('#a4492f'), hx('#823a28'), hx('#5d2a1f'))
    c.r(0, 29, W, 2, hx('#3b2418'))
    c.r(0, 4, W, 2, hx('#c8664a'))
    # ridge + chimney
    c.r(0, 2, W, 3, hx('#5d2a1f')); c.r(0, 2, W, 1, hx('#c8664a'))
    c.r(70, 0, 8, 8, hx('#4a5166')); c.r(70, 0, 8, 1, hx('#6b7389')); c.r(72, 0, 4, 1, hx('#17111f'))
    # roof dormer + hanging sign / ember emblem
    c.r(30, 12, 30, 12, hx('#3b2418')); c.r(31, 13, 28, 10, hx('#4a3020'))
    c.r(36, 15, 18, 6, hx('#17111f'))
    # glowing ember emblem on roof
    for (x, y, col) in [(44, 15, GLOW2), (45, 15, GLOW2), (44, 16, GLOW), (45, 16, GLOW), (43, 17, hx('#e8604f')), (46, 17, hx('#e8604f')),
                        (44, 18, GLOW), (45, 18, GLOW), (44, 19, GLOW2), (45, 19, GLOW2), (42, 18, hx('#8c3f31')), (47, 18, hx('#8c3f31'))]:
        c.p(x, y, col)
    # hanging mug sign
    c.r(63, 31, 8, 1, hx('#2a1b12')); c.r(64, 32, 6, 6, hx('#a3703f')); c.r(65, 33, 4, 3, hx('#efe3b8')); c.p(68, 34, hx('#c9a24a'))
    c.outline().save('props', 'tavern.png')


def gen_forge():
    W, H = 75, 48
    c = C(W, H)
    wall_y = 24
    c.r(1, wall_y, W - 2, H - wall_y - 1, hx('#4a5166'))
    for y in range(wall_y + 1, H - 2, 4):
        for x in range(1, W - 1, 6):
            c.r(x + ((y // 4) % 2) * 3, y, 5, 3, hx('#555d74')); c.r(x + ((y // 4) % 2) * 3, y, 5, 1, hx('#68718a'))
    c.r(1, H - 3, W - 2, 2, hx('#2c3040'))
    # forge mouth glow (open front, right)
    c.r(44, 30, 24, 15, hx('#17111f')); c.r(46, 32, 20, 13, hx('#7a2a14'))
    c.r(48, 36, 16, 9, hx('#e8603a')); c.r(51, 39, 10, 6, hx('#ffb03b')); c.r(54, 41, 4, 4, hx('#fff2b0'))
    # anvil
    c.r(10, 36, 14, 3, hx('#8d95a8')); c.r(14, 39, 6, 4, hx('#6b7389')); c.r(8, 35, 5, 2, hx('#8d95a8')); c.r(10, 36, 14, 1, hx('#c4cadb'))
    # door
    c.r(28, 30, 10, 15, hx('#2a1b12')); c.r(29, 31, 8, 14, hx('#5a3822')); c.r(33, 31, 1, 14, hx('#3b2418'))
    # roof slate
    roof(c, 0, 4, W, 22, hx('#566b86'), hx('#3f5169'), hx('#2d3a4f'))
    c.r(0, 24, W, 2, hx('#2a1b12')); c.r(0, 2, W, 3, hx('#2d3a4f')); c.r(0, 2, W, 1, hx('#7a8fa8'))
    # big chimney with sparks + a faint magic conduit running down it
    c.r(56, 0, 10, 14, hx('#3a3f4f')); c.r(56, 0, 10, 1, hx('#6b7389')); c.r(58, 0, 6, 1, hx('#17111f'))
    for y in range(2, 14, 2): c.p(61, y, CYAN)
    c.p(60, 3, CYAN2); c.p(62, 7, CYAN2)
    # sign: hammer
    c.r(16, 16, 14, 8, hx('#3b2418')); c.r(17, 17, 12, 6, hx('#5a3822'))
    c.r(21, 18, 5, 2, hx('#c4cadb')); c.r(23, 20, 1, 3, hx('#a3703f'))
    c.outline().save('props', 'forge.png')


def gen_props():
    # Charter Stone: carved standing stone with brass rune band + faint cyan conduit glow
    c = C(14, 16)
    c.box(2, 3, 10, 12, hx('#6b7389')); c.r(3, 2, 8, 1, hx('#8d95a8')); c.r(4, 1, 6, 1, hx('#8d95a8'))
    c.r(2, 7, 10, 2, hx('#c9a24a')); c.r(2, 7, 10, 1, hx('#e8c25a'))
    for x in (4, 6, 8): c.p(x, 8, hx('#7a5a1e'))
    for (x, y) in [(6, 4), (7, 4), (6, 11), (7, 12), (5, 12)]: c.p(x, y, CYAN)
    c.p(7, 5, CYAN2); c.p(6, 10, CYAN2)
    c.r(1, 14, 12, 1, hx('#2c3040'))
    c.outline().save('props', 'charter.png')

    # Wayshrine: lantern on a slim pedestal, hanging brass lamp, cyan flame
    c = C(12, 20)
    c.r(5, 8, 2, 10, hx('#5a3822')); c.box(2, 17, 8, 2, hx('#6b7389')); c.box(3, 15, 6, 2, hx('#8d95a8'))
    c.box(2, 3, 8, 7, hx('#c9a24a')); c.r(3, 4, 6, 5, CYAN2); c.r(4, 5, 4, 3, CYAN); c.r(5, 6, 2, 1, hx('#ffffff'))
    c.r(3, 2, 6, 1, hx('#e8c25a')); c.r(5, 1, 2, 1, hx('#e8c25a'))
    c.outline().save('props', 'wayshrine.png')

    # Healing shrine: little stone fountain-basin with green glow
    c = C(22, 20)
    c.e(1, 8, 20, 18, hx('#4a5166')); c.e(2, 9, 19, 17, hx('#6b7389')); c.e(3, 10, 18, 16, hx('#2fa56b')); c.e(5, 11, 16, 15, hx('#6fe3a0'))
    c.r(9, 3, 4, 10, hx('#8d95a8')); c.r(9, 3, 1, 10, hx('#c4cadb')); c.r(8, 2, 6, 2, hx('#8d95a8'))
    c.p(10, 0, hx('#b6ffcf')); c.p(11, 1, hx('#6fe3a0')); c.p(10, 1, hx('#6fe3a0'))
    c.outline().save('props', 'healing_shrine.png')

    # Lamp post: iron pole, brass lantern, warm glow
    c = C(8, 20)
    c.r(3, 6, 2, 13, hx('#2c3040')); c.r(2, 18, 4, 2, hx('#3a3f4f'))
    c.box(1, 1, 6, 6, hx('#c9a24a')); c.r(2, 2, 4, 4, GLOW2); c.r(3, 3, 2, 2, hx('#fff2b0'))
    c.r(2, 0, 4, 1, hx('#8c6a1e'))
    c.outline().save('props', 'lamp_post.png')

    # Hand-lit waystone: roadside stone with lamp on top
    c = C(10, 18)
    c.box(1, 6, 8, 11, hx('#6b7389')); c.r(2, 5, 6, 1, hx('#8d95a8'))
    c.r(2, 9, 6, 1, hx('#4a5166')); c.p(4, 12, hx('#4a5166'))
    c.box(2, 1, 6, 4, hx('#c9a24a')); c.r(3, 2, 4, 2, GLOW); c.p(4, 2, hx('#fff2b0'))
    c.outline().save('props', 'waystone.png')

    # Trees (two sizes), dark conifer-ish broadleaf, readable against grass
    def tree(w, h, seed):
        rnd = random.Random(seed)
        c = C(w, h)
        c.r(w // 2 - 2, h - 8, 4, 8, hx('#4a2f1c')); c.r(w // 2 - 2, h - 8, 1, 8, hx('#6a4528'))
        cols = [hx('#173a22'), hx('#1f5030'), hx('#2a6a3c'), hx('#3a8048')]
        c.e(1, 1, w - 2, h - 6, cols[0])
        c.e(2, 1, w - 4, h - 8, cols[1])
        c.e(3, 2, w - 8, h - 12, cols[2])
        for _ in range(w):
            x, y = rnd.randrange(3, w - 5), rnd.randrange(2, h - 12)
            c.p(x, y, cols[3]); c.p(x + 1, y, cols[3])
        c.outline(hx('#0d1f14'))
        return c
    tree(22, 26, 1).save('props', 'tree_small.png')
    tree(28, 32, 2).save('props', 'tree_large.png')


def gen_all():
    gen_tiles(); gen_heroes(); gen_npcs(); gen_tavern(); gen_forge(); gen_props()


def preview():
    """Contact sheet at 3x for eyeballing."""
    S = 3
    names = []
    for sub in ('tiles', 'sprites', 'npcs', 'props'):
        d = os.path.join(OUT, sub)
        for f in sorted(os.listdir(d)):
            if f.endswith('.png'): names.append(os.path.join(d, f))
    ims = [Image.open(n).convert('RGBA') for n in names]
    sheet = Image.new('RGBA', (1500, 1000), hx('#1e2a38'))
    x = y = 8; rowh = 0
    for im in ims:
        im = im.resize((im.width * S, im.height * S), Image.NEAREST)
        if x + im.width > 1490: x = 8; y += rowh + 8; rowh = 0
        sheet.paste(im, (x, y), im); x += im.width + 8; rowh = max(rowh, im.height)
    sheet.save('/tmp/gatewall_preview.png')


if __name__ == '__main__':
    gen_all()
    if '--preview' in sys.argv: preview()
    print('Gatewall art written to', OUT)
