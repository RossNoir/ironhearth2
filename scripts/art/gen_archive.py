#!/usr/bin/env python3
"""Project Ironhearth - The Sunken Archive (v0.26.1): under Old Sallow, the town the Tariff Accord drowned in YC 28.
1x authored, drawn 2x in game.
Run: python3 scripts/art/gen_archive.py [--preview]

Layout C, "Under the Streets": storm culverts (wet brick), the knocked-through cellars of Canal Street (flagstone and
silt), the bell tower's foundations (old bronze-flecked stone), the shaft where a Deepvein dredge bucket broke through
(silt and wreckage), the Accord's Sluice Engine (iron grating, rivets, gauges) and, last, the Archive itself (dry
parquet, shelves, the ledger). Water runs in channels through everything; the Sluice Engine still pulses it.
"""
import os, sys, random
sys.path.insert(0, os.path.dirname(__file__))
from gen_gatewall import C, hx, shade, strip, INK, GLOW, OUT
from PIL import Image

BRICK, BRICK_L, BRICK_D = hx('#4e4038'), hx('#64524a'), hx('#352b25')
WET = hx('#5e7472'); WET_L = hx('#8aa8a4'); MOSS = hx('#4a5a2a'); MOSS_L = hx('#6a7a3a')
FLAG, FLAG_L, FLAG_D = hx('#56524a'), hx('#6a665c'), hx('#3e3b35')
SILT, SILT_L, SILT_D = hx('#5e5440'), hx('#7a6e54'), hx('#40382a')
BRONZE, BRONZE_L, BRONZE_D = hx('#8a6a2a'), hx('#c9a24a'), hx('#5a4418')
IRON, IRON_L, IRON_D = hx('#3e4446'), hx('#5e6668'), hx('#262a2c')
RUST, RUST_L = hx('#7a4a2e'), hx('#a0603a')
WOOD, WOOD_L, WOOD_D = hx('#6a4a2c'), hx('#8a6440'), hx('#45301c')
PAPER, PAPER_D = hx('#e8dcb8'), hx('#b8a87a')
WATER, WATER_L, WATER_D = hx('#2e5a62'), hx('#6aa6aa'), hx('#1e3e46')
FALLOW, FALLOW_L = hx('#7a9a3a'), hx('#a6c84a')
ACCORD = hx('#c9a24a')
SEALS = [hx('#b8423a'), hx('#59e6ff'), hx('#b89ad8'), hx('#e8c25a')]


def speckle(base, cols, seed, n=40, extra=None):
    rnd = random.Random(seed)
    c = C(16, 16); c.r(0, 0, 16, 16, base)
    for _ in range(n): c.p(rnd.randrange(16), rnd.randrange(16), hx(rnd.choice(cols)))
    if extra: extra(c, rnd)
    return c


# ------------------------------------------------------------------ TILES
def wall(seed):
    """Damp brick, a tide-line of green halfway up, black at the foot where the water sits."""
    rnd = random.Random(5100 + seed)
    c = C(16, 16); c.r(0, 0, 16, 16, BRICK_D)
    for y in (1, 6, 11):
        off = 0 if (y // 5 + seed) % 2 else 4
        for x in range(-4 + off, 16, 8):
            col = hx(rnd.choice(['#4e4038', '#54453c', '#483a33'])); c.r(x, y, 7, 4, col); c.r(x, y, 7, 1, shade(col, 1.25))
    c.r(0, 9, 16, 1, MOSS); c.p(rnd.randrange(16), 10, MOSS_L); c.p(rnd.randrange(16), 8, MOSS)
    c.r(0, 14, 16, 2, hx('#1c1a18'))
    if seed == 2: c.r(rnd.randrange(12), 2, 1, 7, hx('#3a4a3a'))   # a drip stain
    return c


def culvert(seed):
    """Storm culvert floor: wet brick herringbone with a sheen."""
    def ex(c, rnd):
        for y in range(0, 16, 4):
            for x in range(-2 + (y // 4 % 2) * 4, 16, 8): c.r(x, y, 6, 3, BRICK); c.r(x, y, 6, 1, BRICK_L)
        for _ in range(3): x, y = rnd.randrange(14), rnd.randrange(14); c.r(x, y, 3, 1, WET_L)
    return speckle(BRICK_D, ['#3e332c'], 5200 + seed, 10, ex)


def cellar(seed):
    """Cellar flagstones with silt in the joins."""
    def ex(c, rnd):
        c.r(0, 7, 16, 1, SILT_D); c.r(7 + (seed % 2) * 2, 0, 1, 7, SILT_D); c.r(3 + seed, 8, 1, 8, SILT_D)
        c.r(0, 0, 16, 1, FLAG_L)
        if seed == 3: c.r(rnd.randrange(10), rnd.randrange(10), 4, 2, SILT)
    return speckle(FLAG, ['#4e4a43', '#5c584f', '#5a5446'], 5300 + seed, 26, ex)


def bellstone(seed):
    """The bell tower's foundation: big curved blocks, flecks of old bronze from when the bell came down."""
    def ex(c, rnd):
        c.r(0, 15, 16, 1, hx('#3a3630')); c.r(15, 0, 1, 16, hx('#3a3630'))
        for _ in range(2 + seed % 2): c.p(rnd.randrange(16), rnd.randrange(16), BRONZE_L)
        if seed == 1: c.l((2, 3), (9, 6), hx('#3a3630'))
    return speckle(hx('#5a5650'), ['#504c46', '#625e56', '#57534c'], 5400 + seed, 30, ex)


def silt(seed):
    """The break-in: river silt that came down with the bucket, splinters and a lost rivet."""
    def ex(c, rnd):
        for _ in range(3): x, y = rnd.randrange(13), rnd.randrange(15); c.r(x, y, 3, 1, SILT_L)
        if seed == 2: c.r(rnd.randrange(10), rnd.randrange(12), 5, 1, WOOD_D)
        if seed == 3: c.p(rnd.randrange(16), rnd.randrange(16), IRON_L)
    return speckle(SILT, ['#52483a', '#665a44', '#4a4234'], 5500 + seed, 34, ex)


def grating(seed):
    """The engine room: iron grating over a dark sump, rivets at the corners."""
    c = C(16, 16); c.r(0, 0, 16, 16, IRON_D)
    for x in range(0, 16, 4): c.r(x, 0, 2, 16, IRON); c.r(x, 0, 1, 16, IRON_L)
    c.r(0, 0, 16, 1, IRON_L); c.r(0, 15, 16, 1, hx('#16191a'))
    for (x, y) in ((1, 1), (13, 1), (1, 13), (13, 13)): c.p(x, y, IRON_L)
    if seed == 1: c.r(5, 6, 3, 2, RUST)
    if seed == 3: c.p(9, 9, RUST_L)
    return c


def parquet(seed):
    """The Archive: dry oak parquet, the only dry floor in Sallow. A scrap of paper here and there."""
    rnd = random.Random(5700 + seed)
    c = C(16, 16); c.r(0, 0, 16, 16, WOOD)
    for i, (x, y) in enumerate(((0, 0), (8, 0), (0, 8), (8, 8))):
        if (i + seed) % 2: [c.r(x, y + k * 2, 8, 1, WOOD_L if k % 2 else WOOD_D) for k in range(4)]
        else: [c.r(x + k * 2, y, 1, 8, WOOD_L if k % 2 else WOOD_D) for k in range(4)]
    if seed == 2: c.r(rnd.randrange(3, 11), rnd.randrange(3, 11), 3, 2, PAPER)
    return c


def channel(seed):
    """Channel water: dark teal, a ripple line, the odd fleck of Fallow green."""
    c = C(16, 16); c.r(0, 0, 16, 16, WATER)
    c.r(0, (seed * 4 + 2) % 16, 16, 1, WATER_D); c.r((seed * 5) % 12, (seed * 4 + 6) % 16, 5, 1, WATER_L)
    c.r((seed * 7 + 3) % 12, (seed * 4 + 11) % 16, 4, 1, WATER_L)
    if seed == 3: c.p(11, 4, FALLOW)
    return c


def kerb(seed):
    """Stone kerb along a channel's edge."""
    c = C(16, 16); c.r(0, 0, 16, 16, FLAG_D)
    c.r(0, 0, 16, 3, FLAG_L); c.r(0, 3, 16, 1, FLAG_D)
    for x in range(seed * 3 % 8, 16, 8): c.r(x, 0, 1, 16, hx('#2e2c28'))
    return c


# ------------------------------------------------------------------ PROPS
def engine():
    """The Sluice Engine: a riveted iron drum on a plinth, two piston arms, three gauges, the Accord plate. Still running."""
    W, H = 72, 60
    c = C(W, H)
    c.box(6, 48, 60, 12, hx('#4a4640')); c.r(7, 49, 58, 1, hx('#5e5a52'))                 # plinth
    c.box(14, 12, 44, 38, IRON); c.r(15, 13, 42, 2, IRON_L); c.r(15, 46, 42, 2, IRON_D)      # drum
    for y in (18, 28, 38):
        c.r(14, y, 44, 1, IRON_D)
        for x in range(16, 57, 5): c.p(x, y + 1, IRON_L)
    c.box(26, 22, 20, 10, ACCORD); c.r(27, 23, 18, 1, hx('#e8c25a'))                         # the Accord plate
    for i, col in enumerate(SEALS): c.e(28 + i * 4, 26, 31 + i * 4, 29, col)
    c.r(29, 33, 14, 1, INK)
    for x in (2, 60):                                                                          # piston arms
        c.box(x, 18, 10, 30, IRON_D); c.box(x + 2, 8, 6, 14, IRON_L); c.r(x + 3, 0, 4, 10, IRON); c.r(x + 3, 0, 4, 1, IRON_L)
    for i, x in enumerate((20, 34, 48)):                                                       # gauges
        c.e(x, 2, x + 8, 10, hx('#d8d0b8')); c.l((x + 4, 6), (x + 4 + (i - 1) * 2, 3), DV_NEEDLE)
    c.r(22, 10, 32, 3, IRON_D)
    c.box(30, 50, 12, 10, WATER_D); c.r(31, 51, 10, 2, WATER_L)                               # the outflow
    return c.outline()


DV_NEEDLE = hx('#b8423a')


def valve(shut=False):
    """A sluice valve: a wheel on a post over a pipe. Open, the pipe glistens; shut, a red tag hangs on it."""
    c = C(22, 26)
    c.box(2, 20, 18, 6, IRON_D); c.r(3, 21, 16, 1, IRON_L)
    c.box(9, 8, 4, 13, IRON); c.r(10, 9, 1, 11, IRON_L)
    c.e(2, 0, 20, 14, IRON_D); c.e(5, 3, 17, 11, (0, 0, 0, 0))
    ang = 1 if shut else 0
    c.l((11, 7), (4 + ang * 2, 2), IRON_L); c.l((11, 7), (18 - ang * 2, 12), IRON_L); c.l((11, 7), (18 - ang * 2, 2), IRON_L); c.l((11, 7), (4 + ang * 2, 12), IRON_L)
    c.e(9, 5, 13, 9, ACCORD)
    if shut: c.r(14, 14, 4, 6, hx('#b8423a')); c.p(15, 13, INK)
    else: c.r(4, 23, 14, 2, WATER_L)
    return c.outline()


def fallen_bell():
    """The great bell of Sallow, fallen through its own foundations: cracked bronze on its side."""
    c = C(44, 32)
    c.e(4, 4, 42, 30, BRONZE_D); c.e(6, 5, 40, 28, BRONZE); c.e(8, 6, 30, 16, BRONZE_L)
    c.e(30, 6, 44, 28, hx('#2a2214')); c.e(33, 9, 42, 25, hx('#141008'))                     # the mouth, dark inside
    c.l((14, 8), (22, 24), hx('#3a2a10')); c.l((22, 24), (26, 27), hx('#3a2a10'))             # the crack
    c.r(0, 14, 6, 4, IRON_D); c.r(0, 14, 6, 1, IRON_L)                                         # the yoke
    for x in (10, 18, 26): c.p(x, 12, hx('#e8c25a'))
    c.e(4, 26, 20, 31, FALLOW); c.p(10, 27, FALLOW_L)                                          # silt grown round it
    return c.outline()


def bucket():
    """A Deepvein dredge bucket, smashed down through the cellar roof on its chain. Teeth, rust, river silt pouring off it."""
    c = C(48, 52)
    c.r(22, 0, 4, 20, IRON_D); [c.r(21, y, 6, 2, IRON_L) for y in range(0, 20, 4)]               # chain from above
    c.box(6, 18, 36, 24, RUST); c.r(7, 19, 34, 2, RUST_L); c.r(6, 30, 36, 1, IRON_D)
    c.box(4, 16, 40, 4, IRON); c.r(5, 16, 38, 1, IRON_L)
    for x in range(6, 42, 6): c.box(x, 42, 4, 6, IRON_L); c.p(x + 1, 47, INK)                 # teeth
    c.r(18, 24, 12, 4, hx('#8a2a22')); c.r(20, 25, 8, 2, hx('#c9a24a'))                         # Deepvein mark
    c.e(0, 44, 48, 52, SILT); c.e(6, 46, 40, 51, SILT_L)                                       # silt spilling
    c.r(10, 34, 3, 9, SILT_L); c.r(34, 33, 3, 10, SILT_L)
    return c.outline()


def shelf(sodden=False):
    """Archive shelving, packed with bound records. The low shelves in the cellars are sodden and sagging."""
    rnd = random.Random(31 if sodden else 32)
    c = C(26, 34)
    c.box(1, 2, 24, 31, WOOD_D); c.r(2, 3, 22, 1, WOOD)
    for y in (5, 14, 23):
        c.r(3, y + 7, 20, 1, hx('#2a1a10'))
        x = 3
        while x < 22:
            w = rnd.choice([2, 2, 3]); col = hx(rnd.choice(['#6a2a22', '#3a4a2a', '#2a3a5a', '#6a5a3a', '#7a6a4a', '#5a4a3a']))
            hgt = rnd.choice([5, 6, 7]); c.r(x, y + 7 - hgt, w, hgt, col); c.r(x, y + 7 - hgt, w, 1, shade(col, 1.4)); x += w
    if sodden:
        c.r(2, 26, 22, 7, hx('#3e4a3a')); c.r(4, 25, 3, 2, PAPER_D); c.r(14, 24, 4, 3, PAPER_D); c.r(1, 31, 24, 2, WATER)
    return c.outline()


def lectern():
    """The Accord ledger on its lectern: a fat book with four wax seals on the cover and a fifth over them all."""
    c = C(22, 26)
    c.box(8, 12, 6, 14, WOOD_D); c.box(4, 23, 14, 3, WOOD)
    c.box(1, 6, 20, 8, WOOD); c.r(2, 6, 18, 1, WOOD_L)
    c.box(3, 2, 16, 7, hx('#4a2018')); c.r(4, 3, 14, 1, hx('#6a3a28')); c.r(10, 2, 2, 7, PAPER_D)
    for i, col in enumerate(SEALS): c.p(5 + i * 3, 5, col)
    c.e(14, 3, 18, 7, hx('#d9622a'))
    return c.outline()


def grate():
    c = C(22, 10)
    c.box(0, 0, 22, 10, IRON_D)
    for x in range(2, 21, 3): c.r(x, 1, 1, 8, hx('#101213'))
    c.r(0, 0, 22, 1, IRON_L)
    return c


def lantern():
    """An old oil lantern on a wall bracket. Sallow's lamplighters used river oil: it burns greenish."""
    c = C(12, 24)
    c.r(5, 8, 2, 16, IRON_D); c.r(5, 8, 1, 16, IRON_L); c.box(3, 22, 6, 2, IRON_D)
    c.box(2, 1, 8, 8, IRON); c.r(3, 2, 6, 6, hx('#d8e89a')); c.r(4, 3, 2, 3, hx('#f6ffd0')); c.r(1, 0, 10, 1, IRON_D)
    return c.outline()


def barrels():
    c = C(26, 20)
    for x in (1, 12):
        c.e(x, 2, x + 12, 19, WOOD_D); c.e(x + 1, 3, x + 11, 17, WOOD); c.r(x + 1, 7, 10, 1, IRON_D); c.r(x + 1, 13, 10, 1, IRON_D)
        c.e(x + 2, 2, x + 10, 6, WOOD_L)
    c.r(0, 17, 26, 3, WATER)
    return c.outline()


def ladder():
    """The Archive's own stair up into the town hall: an iron ladder in a stone collar, sealed until the work is done."""
    c = C(26, 40)
    c.box(0, 0, 26, 6, hx('#5a5650')); c.r(1, 0, 24, 1, hx('#6a665e'))
    c.r(5, 4, 2, 36, IRON); c.r(19, 4, 2, 36, IRON)
    for y in range(8, 40, 5): c.r(5, y, 16, 1, IRON_L)
    return c.outline()


def gen_all():
    for name, fn in [('sa_wall', wall), ('sa_culvert', culvert), ('sa_cellar', cellar), ('sa_bellstone', bellstone), ('sa_silt', silt),
                     ('sa_grating', grating), ('sa_parquet', parquet), ('sa_channel', channel), ('sa_kerb', kerb)]:
        strip([fn(i) for i in range(4)]).save('tiles', f'{name}.png')
    engine().save('props', 'sa_engine.png'); valve().save('props', 'sa_valve.png'); valve(True).save('props', 'sa_valve_shut.png')
    fallen_bell().save('props', 'sa_bell.png'); bucket().save('props', 'sa_bucket.png')
    shelf().save('props', 'sa_shelf.png'); shelf(True).save('props', 'sa_shelf_wet.png'); lectern().save('props', 'sa_lectern.png')
    grate().save('props', 'sa_grate.png'); lantern().save('props', 'sa_lantern.png'); barrels().save('props', 'sa_barrels.png'); ladder().save('props', 'sa_ladder.png')


def preview():
    tiles = ['sa_wall', 'sa_culvert', 'sa_cellar', 'sa_bellstone', 'sa_silt', 'sa_grating', 'sa_parquet', 'sa_channel', 'sa_kerb']
    props = ['sa_engine', 'sa_valve', 'sa_valve_shut', 'sa_bell', 'sa_bucket', 'sa_shelf', 'sa_shelf_wet', 'sa_lectern', 'sa_grate', 'sa_lantern', 'sa_barrels', 'sa_ladder']
    sheet = Image.new('RGBA', (1500, 420), (30, 32, 34, 255)); x = 8
    for t in tiles:
        im = Image.open(os.path.join(OUT, 'tiles', t + '.png')).resize((256, 64), Image.NEAREST)
        sheet.paste(im, (8 + (tiles.index(t) % 5) * 290, 8 + (tiles.index(t) // 5) * 76))
    x = 8
    for p in props:
        im = Image.open(os.path.join(OUT, 'props', p + '.png')); im = im.resize((im.width * 3, im.height * 3), Image.NEAREST)
        sheet.paste(im, (x, 400 - im.height), im); x += im.width + 10
    os.makedirs('/tmp/sa', exist_ok=True); sheet.save('/tmp/sa/art.png')


if __name__ == '__main__':
    gen_all()
    if '--preview' in sys.argv: preview()
