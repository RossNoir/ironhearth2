#!/usr/bin/env python3
"""Project Ironhearth - The Assay Vault (v0.24): the vault under the Assay House in the Ashen Quarry.
1x authored, drawn 2x in game.
Run: python3 scripts/art/gen_vault.py [--preview]

Four powers keep a wing each and a seal on the door to the Inner Vault, where the Standard sets the true weight of
everything that comes out of the ground. Deepvein (rust iron, red wax), Meridian (blue steel, cyan conduit),
Lumen (pale marble, violet cells), the Halcyon Compact (white stone, gold sun). The hub is the Weighing Hall:
dressed stone, brass inlay, the great scale. Fallow sludge seeps up through the cracks from the quarry above.
"""
import os, sys, random
sys.path.insert(0, os.path.dirname(__file__))
from gen_gatewall import C, hx, shade, strip, INK, GLOW, CYAN, CYAN2, OUT
from PIL import Image

BRASS, BRASS_L, BRASS_D = hx('#c9a24a'), hx('#e8c25a'), hx('#8a6a2a')
STONE, STONE_L, STONE_D = hx('#3d3832'), hx('#4a443d'), hx('#2b2723')
DV_RED, DV_RED_L, RUST = hx('#8a2a22'), hx('#b8423a'), hx('#6a3a22')
MER, MER_L = hx('#59e6ff'), hx('#bff6ff')
STEEL, STEEL_L, STEEL_D = hx('#1f3a66'), hx('#3a64a8'), hx('#122544')
CELL, CELL_L, CELL_D = hx('#8a6aa8'), hx('#b89ad8'), hx('#5a4a6e')
MARBLE, MARBLE_L, MARBLE_D = hx('#a49cb6'), hx('#c8c0da'), hx('#7a7290')
HC_WHITE, HC_WHITE_D, SUN, SUN_L = hx('#e8ecf2'), hx('#b8c0cc'), hx('#e8c25a'), hx('#fff2b0')
FALLOW, FALLOW_L, FALLOW_D = hx('#7a9a3a'), hx('#a6c84a'), hx('#3a4a22')
SEAL_COLS = [DV_RED_L, MER, CELL_L, SUN]   # Deepvein, Meridian, Lumen, Compact


def speckle(base, cols, seed, n=40, extra=None):
    rnd = random.Random(seed)
    c = C(16, 16); c.r(0, 0, 16, 16, hx(base) if isinstance(base, str) else base)
    for _ in range(n): c.p(rnd.randrange(16), rnd.randrange(16), hx(rnd.choice(cols)))
    if extra: extra(c, rnd)
    return c


# ------------------------------------------------------------------ TILES
def vault_floor(seed):
    """The Weighing Hall: big dressed slabs, a brass inlay line on every other tile."""
    def ex(c, rnd):
        c.r(0, 15, 16, 1, STONE_D); c.r(15, 0, 1, 16, STONE_D); c.r(0, 0, 16, 1, STONE_L)
        if seed % 2 == 0: c.r(0, 7, 16, 1, BRASS_D); c.r(0, 7, 16, 1, BRASS) if seed == 0 else None; c.p((seed * 7 + 3) % 16, 7, BRASS_L)
        if seed == 3: c.r(rnd.randrange(3, 10), rnd.randrange(3, 10), 4, 1, STONE_D)
    return speckle(STONE, ['#423c36', '#37322d', '#45403a'], 4100 + seed, 30, ex)


def vault_wall(seed):
    """Ashlar blocks, a brass band along the top, a dark course at the foot."""
    rnd = random.Random(4200 + seed)
    c = C(16, 16); c.r(0, 0, 16, 16, hx('#2b2723'))
    for y in (2, 8):
        off = 0 if (y // 6 + seed) % 2 else 4
        for x in range(-4 + off, 16, 8):
            col = hx(rnd.choice(['#36312b', '#3a352f', '#332e29'])); c.r(x, y, 7, 5, col); c.r(x, y, 7, 1, shade(col, 1.3))
    c.r(0, 0, 16, 2, BRASS_D); c.r(0, 0, 16, 1, BRASS)
    if seed == 1: c.p(4, 0, BRASS_L); c.p(12, 0, BRASS_L)
    c.r(0, 14, 16, 2, hx('#1e1b18'))
    if seed == 2: c.r(rnd.randrange(12), 9, 1, 4, FALLOW_D)       # a sludge stain down the stone
    return c


def deep_floor(seed):
    """Deepvein wing: riveted red iron plate, scorched, an ember seam in the joints."""
    def ex(c, rnd):
        c.r(0, 0, 16, 1, hx('#8a3a26')); c.r(0, 15, 16, 1, hx('#2a0e0a')); c.r(15, 0, 1, 16, hx('#2a0e0a'))
        for x, y in ((2, 2), (13, 2), (2, 13), (13, 13)): c.p(x, y, hx('#c87a5a')); c.p(x + 1, y + 1, hx('#2a0e0a'))
        if seed == 0: c.r(0, 15, 16, 1, hx('#ff7a2a')); c.p(6, 15, hx('#ffc04a'))
        if seed == 1: c.r(4, 6, 6, 3, hx('#7a2a18'))
        if seed == 3: c.r(rnd.randrange(10), rnd.randrange(4, 12), 5, 1, hx('#2a0e0a'))
    return speckle('#5e2a1c', ['#6a3020', '#52241a', '#74361f', '#4a2016'], 4300 + seed, 34, ex)


def meri_floor(seed):
    """Meridian wing: blue steel grating, a conduit line glowing under it."""
    c = C(16, 16); c.r(0, 0, 16, 16, STEEL)
    for x in range(0, 16, 4): c.r(x, 0, 1, 16, STEEL_D)
    for y in range(0, 16, 4): c.r(0, y, 16, 1, STEEL_D)
    for x in range(1, 16, 4):
        for y in range(1, 16, 4): c.p(x, y, STEEL_L)
    if seed % 2 == 0: c.r(0, 9, 16, 1, MER); c.p((seed * 5 + 2) % 16, 9, MER_L)
    if seed == 3: c.r(6, 0, 1, 16, MER)
    return c


def lumen_floor(seed):
    """Lumen wing: pale marble, grey veins, a violet glint where a cell leaked."""
    rnd = random.Random(4500 + seed)
    c = speckle(MARBLE, ['#aaa2bc', '#9c94ae', '#b0a8c2'], 4500 + seed, 24)
    x, y = rnd.randrange(16), rnd.randrange(16)
    for i in range(9):
        c.p(x % 16, y % 16, MARBLE_D if i % 4 else MARBLE_L)
        x += rnd.choice([1, 1, 0]); y += rnd.choice([1, 0, 0, -1])
    c.r(0, 15, 16, 1, MARBLE_D); c.r(15, 0, 1, 16, MARBLE_D)
    if seed in (0, 2): c.p(rnd.randrange(3, 13), rnd.randrange(3, 13), CELL); c.p(rnd.randrange(3, 13), rnd.randrange(3, 13), CELL_L)
    return c


def compact_floor(seed):
    """Halcyon wing: white stone squares in gold grout; a sun inlaid in one."""
    c = C(16, 16); c.r(0, 0, 16, 16, hx('#b0aa94'))
    for x0, y0 in ((0, 0), (8, 0), (0, 8), (8, 8)):
        col = hx('#c4bfaa') if (x0 + y0 + seed * 8) % 16 == 0 else hx('#b8b29c')
        c.r(x0 + 1, y0 + 1, 7, 7, col); c.r(x0 + 1, y0 + 1, 7, 1, hx('#d2cdb8'))
    g = hx('#a8842e'); c.r(0, 0, 16, 1, g); c.r(0, 8, 16, 1, g); c.r(0, 0, 1, 16, g); c.r(8, 0, 1, 16, g)
    if seed == 0: c.e(10, 10, 14, 14, SUN); c.p(12, 12, SUN_L)
    return c


def inner_floor(seed):
    """The Inner Vault: black stone run with gold."""
    rnd = random.Random(4700 + seed)
    c = speckle('#1d1a16', ['#24201b', '#181512', '#2a251e'], 4700 + seed, 30)
    c.r(0, 15, 16, 1, hx('#121010')); c.r(15, 0, 1, 16, hx('#121010'))
    if seed in (0, 2):
        x, y = rnd.randrange(16), rnd.randrange(16)
        for i in range(8): c.p(x % 16, y % 16, BRASS_D if i % 3 else BRASS_L); x += rnd.choice([1, 1, 0]); y += rnd.choice([1, 0, -1])
    return c


def sludge(seed):
    """Fallow sludge seeping up through cracked flags: green-black, a bubble or two."""
    rnd = random.Random(4800 + seed)
    c = C(16, 16); c.r(0, 0, 16, 16, hx('#1f2a17'))
    for y in range(1, 16, 4):
        c.r((y * 3 + seed * 5) % 16, y, 6, 1, FALLOW_D)
    for _ in range(3):
        x, y = rnd.randrange(1, 14), rnd.randrange(1, 14); c.p(x, y, FALLOW_L if seed % 2 else FALLOW); c.p(x + 1, y, FALLOW_D)
    return c


# ------------------------------------------------------------------ PROPS
def great_scale():
    """The great scale of the Weighing Hall: a brass post, a beam, two pans on chains, the pointer at true."""
    W, H = 60, 50
    c = C(W, H)
    c.box(20, 42, 20, 8, STONE_L); c.r(22, 43, 16, 1, hx('#5a544c'))               # plinth
    c.box(27, 10, 6, 33, BRASS); c.r(28, 11, 1, 31, BRASS_L); c.r(32, 11, 1, 31, BRASS_D)
    c.box(4, 8, 52, 4, BRASS); c.r(5, 8, 50, 1, BRASS_L)                            # the beam
    c.e(26, 4, 34, 12, BRASS_L); c.e(28, 6, 32, 10, BRASS_D)                       # pivot
    c.r(29, 0, 2, 6, BRASS); c.p(29, 0, BRASS_L)                                    # pointer
    for px in (8, 52):
        for i in range(10): c.p(px - 4 + i // 3, 12 + i * 2, hx('#8d929e')); c.p(px + 4 - i // 3, 12 + i * 2, hx('#8d929e'))
        c.e(px - 8, 31, px + 8, 37, BRASS_D); c.e(px - 7, 31, px + 7, 35, BRASS); c.r(px - 5, 32, 10, 1, BRASS_L)
    c.e(4, 30, 12, 33, hx('#7a7468')); c.e(48, 30, 56, 33, hx('#7a7468'))           # ore on the pans
    return c.outline()


def ledger_shelf():
    c = C(24, 30)
    c.box(1, 2, 22, 27, hx('#4a3020')); c.r(2, 3, 20, 1, hx('#6a4a30'))
    rnd = random.Random(11)
    for y in (5, 13, 21):
        c.r(3, y + 6, 18, 1, hx('#2a1a10'))
        x = 3
        while x < 20:
            w = rnd.choice([2, 2, 3]); col = hx(rnd.choice(['#6a2a22', '#3a4a2a', '#2a3a5a', '#6a5a3a', '#5a2a3a']))
            hgt = rnd.choice([5, 6, 6]); c.r(x, y + 6 - hgt, w, hgt, col); c.r(x, y + 6 - hgt, w, 1, shade(col, 1.4)); x += w
    return c.outline()


def records_cabinet(opened=False):
    """The cabinet each power keeps its own books in. Opened: a drawer out, papers spilling."""
    c = C(20, 26)
    c.box(1, 1, 18, 24, hx('#5a5e68')); c.r(2, 2, 16, 1, hx('#8d929e'))
    for i, y in enumerate((4, 11, 18)):
        c.box(3, y, 14, 6, hx('#4a4e58')); c.r(8, y + 2, 4, 1, BRASS); c.r(5, y + 1, 3, 2, hx('#efe3b8'))
    if opened:
        c.box(2, 10, 16, 8, hx('#3a3e48')); c.r(3, 11, 14, 2, hx('#1a1a20'))
        c.r(4, 11, 4, 2, hx('#efe3b8')); c.r(10, 12, 5, 1, hx('#efe3b8')); c.r(12, 17, 6, 3, hx('#efe3b8')); c.p(13, 18, INK)
    c.e(7, 0, 13, 4, DV_RED); c.p(9, 1, DV_RED_L)   # a wax seal on top
    return c.outline()


def lens_tower():
    """A Lumen lens on a marble column, holding a violet light."""
    c = C(16, 40)
    c.box(3, 34, 10, 6, MARBLE_D); c.box(5, 12, 6, 23, MARBLE); c.r(6, 13, 1, 21, MARBLE_L)
    c.box(2, 9, 12, 4, BRASS); c.r(3, 9, 10, 1, BRASS_L)
    c.e(3, 0, 13, 10, CELL_D); c.e(4, 1, 12, 9, CELL); c.e(6, 2, 10, 6, CELL_L); c.p(7, 3, hx('#ffffff'))
    return c.outline()


def sun_banner():
    c = C(16, 34)
    c.r(7, 0, 2, 34, hx('#8d929e')); c.r(1, 1, 14, 2, BRASS); c.r(1, 1, 14, 1, BRASS_L)
    c.box(2, 3, 12, 24, HC_WHITE); c.r(13, 3, 1, 24, HC_WHITE_D)
    for x in range(2, 14, 4): c.r(x, 27, 2, 3, HC_WHITE); c.p(x, 29, HC_WHITE_D)
    c.e(4, 9, 12, 17, SUN); c.e(6, 11, 10, 15, SUN_L)
    for dx, dy in ((0, -5), (0, 5), (-5, 0), (5, 0)): c.p(8 + dx, 13 + dy, SUN)
    c.r(2, 21, 12, 1, hx('#3a5a9a'))
    return c.outline()


def seal_socket(lit):
    """A stone plinth with a seal socket. Lit: the socket holds the seal (colour by index)."""
    c = C(18, 16)
    c.box(1, 5, 16, 11, STONE_L); c.r(2, 6, 14, 1, hx('#5a544c'))
    c.e(4, 0, 14, 9, hx('#2b2723')); c.e(5, 1, 13, 8, hx('#1a1714'))
    if lit is not None:
        col = SEAL_COLS[lit]; c.e(5, 1, 13, 8, shade(col, 0.7)); c.e(6, 2, 12, 7, col); c.p(8, 3, hx('#ffffff'))
    return c.outline()


def seal_door(opened=False):
    """The door to the Inner Vault: a round vault wheel under four seal recesses, between stone jambs."""
    W, H = 64, 46
    c = C(W, H)
    c.box(0, 4, 8, 42, STONE_L); c.box(W - 8, 4, 8, 42, STONE_L)
    c.box(0, 0, W, 6, STONE_L); c.r(0, 0, W, 2, BRASS); c.r(0, 0, W, 1, BRASS_L)
    if opened:
        c.r(8, 6, W - 16, 40, hx('#0e0c0a'))
        c.e(W - 22, 8, W - 2, 44, hx('#4a4e58')); c.e(W - 18, 12, W - 6, 40, hx('#5a5e68'))   # the wheel rolled into the wall
        return c.outline()
    c.box(8, 6, W - 16, 40, hx('#4a4e58'))
    c.e(14, 10, 50, 44, hx('#5a5e68')); c.e(16, 12, 48, 42, hx('#6a6e78')); c.e(26, 22, 38, 34, BRASS); c.e(29, 25, 35, 31, BRASS_D)
    for a in range(0, 8):
        import math
        x = 32 + int(round(math.cos(a * math.pi / 4) * 12)); y = 28 + int(round(math.sin(a * math.pi / 4) * 12)); c.r(x - 1, y - 1, 3, 3, hx('#8d929e'))
    for i in range(4): c.e(10 + i * 12, 8, 18 + i * 12, 14, hx('#1a1714'))   # four empty seal recesses; the game lights them
    return c.outline()


def pillar():
    c = C(16, 44)
    c.box(1, 38, 14, 6, STONE_L); c.box(3, 6, 10, 33, hx('#47413a')); c.r(4, 7, 2, 31, hx('#55504a')); c.r(11, 7, 1, 31, STONE_D)
    c.box(1, 2, 14, 5, STONE_L); c.r(1, 2, 14, 1, BRASS); c.r(3, 0, 10, 2, hx('#5a544c'))
    c.r(3, 24, 10, 2, BRASS_D); c.r(3, 24, 10, 1, BRASS)
    return c.outline()


def vault_lamp():
    c = C(12, 26)
    c.r(5, 8, 2, 18, BRASS_D); c.r(5, 8, 1, 18, BRASS); c.box(3, 24, 6, 2, BRASS_D)
    c.box(2, 1, 8, 8, BRASS); c.r(3, 2, 6, 6, GLOW); c.r(4, 3, 2, 3, hx('#fff2b0')); c.r(1, 0, 10, 1, BRASS_D)
    return c.outline()


def vault_stairs():
    """The stair back up into the Assay House."""
    c = C(44, 32)
    c.r(0, 0, 44, 32, hx('#14110e'))
    for i in range(6):
        y = 4 + i * 5; w = 44 - i * 2
        c.box(i, y, w - i, 5, hx('#4a443d')); c.r(i, y, w - i, 1, hx('#5a544c'))
    c.box(0, 0, 4, 32, STONE_L); c.box(40, 0, 4, 32, STONE_L)
    return c.outline()


def seep():
    """A crack where the Fallow sludge comes up."""
    c = C(22, 10)
    c.e(0, 2, 21, 9, FALLOW_D); c.e(2, 3, 19, 8, hx('#2e3a1e')); c.l((4, 5), (17, 6), hx('#141a0e'))
    c.e(6, 3, 9, 6, FALLOW); c.p(7, 4, FALLOW_L); c.e(13, 5, 15, 7, FALLOW); c.p(14, 5, FALLOW_L)
    return c


def conduit_post():
    """Meridian conduit post: a steel mast with a cyan cell cap; lanes run between them."""
    c = C(14, 34)
    c.box(2, 29, 10, 5, STEEL_L); c.box(5, 8, 4, 22, STEEL); c.r(5, 8, 1, 22, STEEL_L)
    c.box(1, 2, 12, 7, hx('#2a3a4a')); c.r(3, 3, 8, 5, MER); c.r(4, 4, 2, 2, MER_L)
    for y in (14, 20, 26): c.r(4, y, 6, 1, CYAN2)
    return c.outline()


def ore_bin():
    """Deepvein: a riveted iron bin of graded ore, tally chalked on the side."""
    c = C(24, 18)
    c.box(1, 5, 22, 13, RUST); c.r(2, 6, 20, 1, hx('#8a5a3a'))
    for x in (3, 20): c.p(x, 8, hx('#8a6a5a')); c.p(x, 15, hx('#8a6a5a'))
    c.e(2, 0, 22, 8, hx('#6a665e')); c.e(5, 1, 12, 5, hx('#8a867c')); c.p(15, 3, hx('#b8d4ff'))
    for i in range(4): c.r(6 + i * 3, 11, 1, 4, hx('#e8e0d0'))
    c.l((5, 14), (17, 11), hx('#e8e0d0'))
    return c.outline()


# ------------------------------------------------------------------ PEOPLE (v0.24 step 2)
import gen_gatewall as GG
from gen_gatewall import humanoid, race_post, SKIN


def body(race, c, frame, *a, **kw):
    """humanoid() on a given race's body, then the bits that sit on top (elf ears, dwarf beard)."""
    old = GG.RACE; GG.RACE = race
    try:
        by = humanoid(c, frame, *a, **kw)
        race_post(c)
    finally:
        GG.RACE = old
    return by


def big(fn, frame):
    """A boss: drawn on 24, scaled to 32, with room to add gear at 32."""
    sub = C(24, 24); fn(sub, frame)
    im = sub.im.resize((32, 32), Image.NEAREST); c = C(32, 32); c.im.paste(im, (0, 0), im)
    return c


def avtally(frame):
    """Deepvein Tallyman: a dwarf clerk-bruiser. Red tabard, a ledger chained to his belt, a weighted tally-hammer."""
    c = C(24, 24)
    by = body('dwarf', c, frame, SKIN[1], hx('#5a3a22'), hx('#4a3a32'), hx('#2b2018'), hx('#17111f'), hair_style='short', belt=BRASS, tabard=DV_RED)
    c.box(1, 13 + by, 5, 6, hx('#5a3a22')); c.r(2, 14 + by, 3, 1, hx('#e8e4d4')); c.p(6, 15 + by, hx('#8d929e'))   # chained ledger
    c.r(19, 7 + by, 1, 12, hx('#7d5232')); c.box(17, 5 + by, 6, 4, hx('#5a5e68')); c.r(18, 5 + by, 4, 1, hx('#8d929e'))   # tally-hammer
    return c.outline()


def avblaster(frame):
    """Deepvein Vault Blaster: a dwarf in a leather blast-apron, charges on a bandolier, a lit fuse in hand."""
    c = C(24, 24)
    by = body('dwarf', c, frame, SKIN[2], hx('#2a1c14'), hx('#6a4a32'), hx('#3a2e28'), hx('#17111f'), hair_style='bald', belt=hx('#3b2418'), tabard=hx('#5a3a22'))
    c.r(7, 4 + by + 2, 10, 2, hx('#43464f'))                                                      # blast cap
    for i in range(4): c.r(8 + i * 2, 12 + by + 2 - (i % 2), 1, 3, DV_RED_L)                     # charges across the chest
    c.r(19, 10 + by, 3, 4, DV_RED); c.r(20, 9 + by, 1, 1, hx('#e8e0d0'))                           # the charge in hand
    c.p(21, 7 + by + frame, hx('#ffc04a')); c.p(20, 8 + by, hx('#ff7a2a'))                         # fuse spark
    return c.outline()


def avlines(frame):
    """Meridian Linesman: steel-blue work coat, insulated gauntlets, an arc baton crackling cyan."""
    c = C(24, 24)
    by = humanoid(c, frame, SKIN[0], hx('#3a2a1c'), STEEL_L, hx('#2a3040'), hx('#17111f'), hair_style='short', belt=hx('#2a3a4a'), tabard=STEEL)
    c.r(8, 2 + by, 8, 2, hx('#2a3a4a')); c.r(8, 2 + by, 8, 1, MER)                                  # lineman's cap
    c.box(5, 15 + by, 3, 3, hx('#1e2638')); c.box(16, 15 + by, 3, 3, hx('#1e2638'))                # gauntlets
    c.r(18, 6 + by, 2, 11, hx('#3a4a5a')); c.r(18, 5 + by, 2, 2, MER); c.p(19 + frame, 4 + by, MER_L); c.p(20, 6 + by - frame, MER_L)   # arc baton
    return c.outline()


def avtender(frame):
    """Meridian Conduit Tender: a cell-pack on the back over one shoulder, a cable run to a spool on the hip, cyan running down the line."""
    c = C(24, 24)
    by = humanoid(c, frame, SKIN[2], hx('#1a1210'), STEEL_L, hx('#2a3040'), hx('#17111f'), hair_style='bun', belt=hx('#2a3a4a'))
    c.box(2, 6 + by, 5, 9, hx('#2a3a4a')); c.r(3, 7 + by, 3, 6, MER if frame else CYAN2); c.p(4, 8 + by, MER_L)   # cell pack over the shoulder
    c.l((5, 15 + by), (18, 18 + by), MER)                                                            # the cable
    c.e(17, 16 + by, 22, 21 + by, hx('#3a4a5a')); c.e(19, 18 + by, 20, 19 + by, MER_L)              # spool
    c.r(8, 5 + by, 8, 1, hx('#1e2638')); c.p(12, 5 + by, MER); c.p(14, 5 + by, MER)                 # goggles
    return c.outline()


def avcellwright(frame):
    """Lumen Cellwright: an elf in a pale violet robe, a living cell cupped in both hands, warding light."""
    c = C(24, 24)
    by = body('elf', c, frame, hx('#e8d8c8'), hx('#d8d0f0'), CELL_D, CELL_D, hx('#2b2530'), hair_style='long', robe=hx('#c8b8e0'), belt=BRASS)
    c.e(10, 13 + by, 15, 18 + by, CELL); c.e(11, 14 + by, 14, 17 + by, CELL_L); c.p(12, 15 + by, hx('#ffffff'))   # the cell
    for (x, y) in [(9, 11), (16, 12), (12, 10)]: c.p(x, y + by - frame, CELL_L)
    return c.outline()


def avbinder(frame):
    """Lumen Lightbinder: an elf in white and violet with a lens on a tall staff; what it looks at slows down."""
    c = C(24, 24)
    by = body('elf', c, frame, hx('#d8c4b4'), hx('#2a2440'), hx('#e8e4f4'), CELL_D, hx('#2b2530'), hair_style='short', robe=hx('#e2deec'), tabard=CELL)
    c.r(19, 2 + by, 1, 18, BRASS_D); c.e(17, 0 + by, 22, 5 + by, BRASS); c.e(18, 1 + by, 21, 4 + by, CELL_L if frame else CELL)   # lens staff
    return c.outline()


def avwarden(frame):
    """Halcyon Vault Warden: white plate with gilt edges, a sun shield, a short spear."""
    c = C(24, 24)
    by = humanoid(c, frame, SKIN[0], hx('#d9b45a'), HC_WHITE, hx('#8a8496'), hx('#2b2530'), hair_style='short', belt=SUN, tabard=hx('#3a5a9a'))
    c.r(8, 2 + by, 8, 3, HC_WHITE_D); c.r(8, 2 + by, 8, 1, SUN); c.r(11, 5 + by, 1, 3, HC_WHITE_D)   # helm with nasal
    c.e(0, 9 + by, 8, 19 + by, HC_WHITE); c.e(1, 10 + by, 7, 18 + by, HC_WHITE_D); c.e(2, 12 + by, 6, 16 + by, SUN); c.p(4, 13 + by, SUN_L)   # sun shield
    c.r(19, 3 + by, 1, 16, hx('#7d5232')); c.r(18, 1 + by, 3, 3, hx('#c8d0dc')); c.p(19, 0 + by, hx('#ffffff'))   # spear
    return c.outline()


def avsludge(frame):
    """Sludge-touched: someone who worked the vault drains too long. Hunched, grey-green, dripping Fallow."""
    c = C(24, 24); by = 1 if frame else 0
    sk, sk_d, rag = hx('#8a9a7a'), hx('#62725a'), hx('#4a4a3a')
    for x in ((8, 13) if not frame else (7, 14)): c.box(x, 17, 3, 5 - by, rag)
    c.box(7, 9 + by, 10, 9, rag); c.r(8, 10 + by, 8, 1, hx('#5a5a48'))
    c.e(8, 4 + by, 15, 11 + by, sk); c.p(12, 7 + by, FALLOW_L); c.p(14, 7 + by, FALLOW_L); c.r(10, 9 + by, 4, 1, sk_d)   # head, glowing eyes
    c.box(4, 11 + by, 3, 7, sk_d); c.box(17, 10 + by, 3, 8, sk)                                    # long arms
    for (x, y) in [(5, 18), (18, 18), (10, 18), (15, 12)]: c.r(x, y + by, 1, 2 + frame, FALLOW)   # drips
    c.p(9, 13 + by, FALLOW_L); c.p(14, 15 + by, FALLOW)
    return c.outline()


# ---- the seal-keepers (32x32)
def avrusk(frame):
    """Comptroller Ivo Rusk (Deepvein): a broad dwarf in a red frock coat, gold spectacles, a detonator box under his arm."""
    def f(sub, fr):
        body('dwarf', sub, fr, SKIN[1], hx('#d8d8d8'), DV_RED, hx('#2b2018'), hx('#17111f'), hair_style='bald', belt=BRASS, tabard=hx('#2a2226'))
    c = big(f, frame); b = 1 if frame else 0
    c.r(14, 10 + b, 3, 1, BRASS_L); c.r(18, 10 + b, 3, 1, BRASS_L); c.p(17, 10 + b, BRASS)         # spectacles
    c.box(22, 16 + b, 8, 7, hx('#3a2a20')); c.r(23, 17 + b, 6, 1, hx('#5a4030')); c.r(25, 12 + b, 1, 4, hx('#8d929e')); c.r(23, 11 + b, 5, 2, DV_RED_L)   # detonator, plunger
    c.l((24, 23 + b), (30, 28), hx('#c8a050'))                                                       # wire
    return c.outline()


def avvarn(frame):
    """Line-Marshal Odile Varn (Meridian): a long steel-blue greatcoat, epaulettes of cable, a marshal's rod that holds the grid."""
    def f(sub, fr):
        humanoid(sub, fr, SKIN[3], hx('#e8e4f4'), STEEL_L, hx('#1e2638'), hx('#17111f'), hair_style='bun', robe=STEEL, belt=MER)
    c = big(f, frame); b = 1 if frame else 0
    for x in (6, 22): c.r(x, 14 + b, 4, 2, MER); c.r(x, 14 + b, 4, 1, MER_L)                         # cable epaulettes
    c.r(26, 4 + b, 2, 24, hx('#3a4a5a')); c.e(24, 0 + b, 30, 6 + b, MER); c.e(25, 1 + b, 29, 5 + b, MER_L)   # marshal's rod
    for (x, y) in [(23, 2), (30, 4), (27, -1)]: c.p(x, y + b + frame * 2, MER_L)
    return c.outline()


def avithrel(frame):
    """Archivist Ithrel (Lumen): a tall elf in violet and white, a great lens hanging in the air before them."""
    def f(sub, fr):
        body('elf', sub, fr, hx('#e8d8c8'), hx('#f0eaff'), hx('#e2deec'), CELL_D, hx('#2b2530'), hair_style='long', robe=CELL, belt=BRASS)
    c = big(f, frame); b = 1 if frame else 0
    c.e(22, 4 + b * 2, 31, 13 + b * 2, BRASS); c.e(23, 5 + b * 2, 30, 12 + b * 2, CELL_L); c.e(24, 6 + b * 2, 27, 9 + b * 2, hx('#ffffff'))   # floating lens
    c.r(13, 13 + b, 6, 1, BRASS)                                                                       # archivist's chain
    return c.outline()


def avsayle(frame):
    """Factor Helmund Sayle (the Compact): white coat to the boots, gold sun at the throat, a long gilt rifle."""
    def f(sub, fr):
        humanoid(sub, fr, SKIN[0], hx('#b88a4a'), HC_WHITE, hx('#5a5468'), hx('#2b2530'), hair_style='short', robe=hx('#d8d4e2'), belt=SUN)
    c = big(f, frame); b = 1 if frame else 0
    c.r(10, 2 + b, 12, 2, hx('#3a3442')); c.r(9, 4 + b, 14, 1, hx('#3a3442')); c.r(10, 3 + b, 12, 1, SUN)   # tricorn-ish hat
    c.e(14, 14 + b, 18, 18 + b, SUN); c.p(16, 15 + b, SUN_L)
    c.r(16, 19 + b, 15, 2, hx('#5a3a22')); c.r(24, 18 + b, 8, 1, BRASS); c.p(31, 18 + b, SUN_L)       # rifle
    return c.outline()


def avstandard(frame):
    """The Standard: the assay engine at the heart of the vault. A brass column, a beam with four pans, a cell for every power."""
    W, H = 64, 48
    c = C(W, H)
    c.box(16, 38, 32, 10, STONE_L); c.r(18, 39, 28, 1, hx('#5a544c'))
    c.box(26, 10, 12, 29, BRASS); c.r(27, 11, 2, 27, BRASS_L); c.r(36, 11, 1, 27, BRASS_D)
    for y in (16, 24, 32): c.r(26, y, 12, 1, BRASS_D)
    tilt = 1 if frame else -1
    c.l((4, 12 - tilt * 2), (60, 12 + tilt * 2), BRASS); c.l((4, 13 - tilt * 2), (60, 13 + tilt * 2), BRASS_D)   # the beam, rocking
    c.e(26, 2, 38, 14, BRASS_L); c.e(28, 4, 36, 12, BRASS_D); c.e(30, 6, 34, 10, hx('#ffffff') if frame else SUN)   # the eye at the pivot
    for i, (px, col) in enumerate(((6, DV_RED_L), (18, MER), (46, CELL_L), (58, SUN))):
        py = 12 + (tilt * 2 if px > 32 else -tilt * 2) * (abs(px - 32) / 26)
        py = int(py)
        c.l((px, py + 1), (px - 3, py + 10), hx('#8d929e')); c.l((px, py + 1), (px + 3, py + 10), hx('#8d929e'))
        c.e(px - 5, py + 10, px + 5, py + 14, BRASS_D); c.e(px - 3, py + 9, px + 3, py + 12, col)
    for i, col in enumerate((DV_RED_L, MER, CELL_L, SUN)):   # four cells set in the column
        c.box(27 + (i % 2) * 6, 18 + (i // 2) * 9, 4, 6, hx('#2a2a32')); c.r(28 + (i % 2) * 6, 19 + (i // 2) * 9, 2, 4, col)
    return c.outline()


def gen_all():
    strip([vault_floor(i) for i in range(4)]).save('tiles', 'vault_floor.png')
    strip([vault_wall(i) for i in range(4)]).save('tiles', 'vault_wall.png')
    strip([deep_floor(i) for i in range(4)]).save('tiles', 'av_deep_floor.png')
    strip([meri_floor(i) for i in range(4)]).save('tiles', 'av_meri_floor.png')
    strip([lumen_floor(i) for i in range(4)]).save('tiles', 'av_lumen_floor.png')
    strip([compact_floor(i) for i in range(4)]).save('tiles', 'av_compact_floor.png')
    strip([inner_floor(i) for i in range(4)]).save('tiles', 'av_inner_floor.png')
    strip([sludge(i) for i in range(4)]).save('tiles', 'vault_sludge.png')
    great_scale().save('props', 'av_scale.png')
    ledger_shelf().save('props', 'av_ledgers.png')
    records_cabinet().save('props', 'av_cabinet.png'); records_cabinet(True).save('props', 'av_cabinet_open.png')
    lens_tower().save('props', 'av_lens.png')
    sun_banner().save('props', 'av_banner.png')
    seal_socket(None).save('props', 'av_socket.png')
    for i in range(4): seal_socket(i).save('props', f'av_socket_{i}.png')
    seal_door().save('props', 'av_sealdoor.png'); seal_door(True).save('props', 'av_sealdoor_open.png')
    pillar().save('props', 'av_pillar.png')
    vault_lamp().save('props', 'av_lamp.png')
    vault_stairs().save('props', 'av_stairs.png')
    seep().save('props', 'av_seep.png')
    conduit_post().save('props', 'av_conduit.png')
    ore_bin().save('props', 'av_orebin.png')
    for k in ('avtally', 'avblaster', 'avlines', 'avtender', 'avcellwright', 'avbinder', 'avwarden', 'avsludge', 'avrusk', 'avvarn', 'avithrel', 'avsayle', 'avstandard'):
        fn = globals()[k]; strip([fn(0), fn(1)]).save('sprites', k + '.png')


def preview():
    S = 3
    names = ['tiles/vault_floor.png', 'tiles/vault_wall.png', 'tiles/av_deep_floor.png', 'tiles/av_meri_floor.png', 'tiles/av_lumen_floor.png',
             'tiles/av_compact_floor.png', 'tiles/av_inner_floor.png', 'tiles/vault_sludge.png', 'props/av_scale.png', 'props/av_ledgers.png',
             'props/av_cabinet.png', 'props/av_cabinet_open.png', 'props/av_lens.png', 'props/av_banner.png', 'props/av_socket.png',
             'props/av_socket_0.png', 'props/av_socket_1.png', 'props/av_socket_2.png', 'props/av_socket_3.png', 'props/av_sealdoor.png',
             'props/av_sealdoor_open.png', 'props/av_pillar.png', 'props/av_lamp.png', 'props/av_stairs.png', 'props/av_seep.png',
             'props/av_conduit.png', 'props/av_orebin.png'] + ['sprites/' + k + '.png' for k in ('avtally', 'avblaster', 'avlines', 'avtender', 'avcellwright', 'avbinder', 'avwarden', 'avsludge', 'avrusk', 'avvarn', 'avithrel', 'avsayle', 'avstandard')]
    sheet = Image.new('RGBA', (1400, 760), hx('#1c1917'))
    x = y = 8; rowh = 0
    for n in names:
        im = Image.open(os.path.join(OUT, n)).convert('RGBA'); im = im.resize((im.width * S, im.height * S), Image.NEAREST)
        if x + im.width > 1390: x = 8; y += rowh + 8; rowh = 0
        sheet.paste(im, (x, y), im); x += im.width + 10; rowh = max(rowh, im.height)
    sheet.save('/tmp/vault_preview.png')


if __name__ == '__main__':
    gen_all()
    if '--preview' in sys.argv: preview()
    print('vault art written')
