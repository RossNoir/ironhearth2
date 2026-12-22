#!/usr/bin/env python3
"""Project Ironhearth - gathering nodes, quest objects and flames (v0.27.12). 1x authored, drawn 2x in game.
Run: python3 scripts/art/gen_objects.py"""
import os, sys, math, random
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.environ.get('ART', HERE))
import gen_gatewall
from gen_gatewall import C, hx, shade, INK, CYAN, CYAN2
from PIL import Image
OUTD = os.environ.get('OBJ_OUT') or os.path.join(gen_gatewall.OUT, 'props')
WOOD, WOOD_D, WOOD_L = hx('#7d5232'), hx('#553520'), hx('#a3703f')
BRASS, BRASS_L, BRASS_D = hx('#c9a24a'), hx('#efd07a'), hx('#8a6a2a')
STEEL, STEEL_D, STEEL_L = hx('#6a7080'), hx('#454a58'), hx('#98a0b0')
NAVY, NAVY_D, NAVY_L = hx('#2f3f5c'), hx('#1f2a40'), hx('#4a5f86')
RED, PAPER, PAPER_D = hx('#a8342a'), hx('#efe3b8'), hx('#c4b488')
SPR = {}
def poly(c, pts, col): c.d.polygon(pts, fill=col)
def add(name, c, outline=True): SPR[name] = (c.outline() if outline else c).im
def frames(name, fs):
    w, h = fs[0].w, fs[0].h; s = Image.new('RGBA', (w * len(fs), h), (0, 0, 0, 0))
    for i, f in enumerate(fs): s.paste(f.im, (i * w, 0))
    SPR[name] = s
def px(c, pts, col):
    for x, y in pts: c.p(x, y, col)

# ------------------------------------------------------------------ ORE: one silhouette each
def ore_copper():      # a round boulder, fat orange nuggets, a lick of verdigris
    c = C(24, 19); b = hx('#6e655c')
    c.e(1, 5, 21, 20, shade(b, .72)); c.e(2, 4, 19, 17, b); c.e(4, 4, 14, 11, shade(b, 1.22)); c.r(0, 18, 24, 1, (0, 0, 0, 0))
    for x, y, w, h in ((5, 7, 5, 4), (13, 10, 5, 4), (7, 13, 4, 3), (13, 5, 3, 3)):
        c.r(x, y, w, h, hx('#b8602c')); c.r(x, y, w - 1, h - 1, hx('#e08a44')); c.p(x, y, hx('#ffc890')); c.p(x + 1, y, hx('#ffc890'))
    px(c, [(10, 11), (11, 11), (18, 9), (6, 16)], hx('#5fae8c')); return c
def ore_tin():         # flat slabs stacked like slate, pale silver-gold seams between them
    c = C(26, 17); b = hx('#7c7468')
    for x, y, w, h in ((1, 11, 24, 6), (3, 6, 19, 6), (7, 1, 12, 6)):
        c.r(x + 1, y, w - 2, h, b); c.r(x, y + 1, w, h - 2, b); c.r(x + 1, y, w - 2, 1, shade(b, 1.35)); c.r(x + 1, y + h - 2, w - 2, 2, shade(b, .68))
        c.r(x + 2, y + 2, w - 4, 2, hx('#cfc9b4')); c.r(x + 2, y + 2, w - 7, 1, hx('#f6f0d8'))
        for i in range(x + 5, x + w - 3, 5): c.p(i, y + 3, shade(b, .8))
    return c
def ore_iron():        # one jagged leaning tooth, rust bands
    c = C(24, 24); b = hx('#59545a')
    poly(c, [(1, 23), (4, 13), (8, 9), (11, 1), (15, 5), (18, 12), (22, 16), (23, 23)], b)
    poly(c, [(1, 23), (4, 13), (8, 9), (11, 1), (10, 12), (7, 23)], shade(b, 1.35)); poly(c, [(15, 5), (18, 12), (22, 16), (23, 23), (17, 23), (15, 14)], shade(b, .7))
    for a, z in (((5, 14), (17, 9)), ((3, 19), (20, 14)), ((8, 22), (21, 19))):
        c.l(a, z, hx('#a34a2a')); c.l((a[0], a[1] + 1), (z[0], z[1] + 1), hx('#7a3420')); c.p((a[0] + z[0]) // 2, (a[1] + z[1]) // 2, hx('#e07a4a'))
    return c
def ore_silver():      # low rock with bright crystal blades standing out of it
    c = C(24, 24); b = hx('#4c4a5a')
    for x, top, w, lean in ((6, 7, 4, -2), (11, 1, 5, 0), (16, 8, 4, 2), (3, 13, 3, -2), (20, 14, 3, 1)):
        poly(c, [(x, 20), (x + lean, top + 3), (x + lean + w // 2, top), (x + lean + w - 1, top + 3), (x + w - 1, 20)], hx('#a8b8d4'))
        c.l((x, 19), (x + lean, top + 3), hx('#f4f9ff')); c.l((x + 1, 19), (x + lean + 1, top + 2), hx('#d6e4f8')); c.l((x + w - 1, 19), (x + lean + w - 1, top + 3), hx('#6c7a9c'))
    c.e(0, 16, 23, 27, b); c.e(2, 16, 16, 22, shade(b, 1.3)); px(c, [(6, 20), (17, 21), (11, 22)], hx('#d6e4f8')); return c
def ore_slagsteel():   # black clinker, molten cracks, blue steel shards
    c = C(26, 20); b = hx('#2e2a30')
    for x0, y0, x1, y1 in ((0, 8, 13, 22), (10, 7, 25, 22), (5, 2, 18, 16)): c.e(x0, y0, x1, y1, b); c.e(x0 + 1, y0, x1 - 4, y1 - 6, shade(b, 1.45))
    for pts in ([(4, 12), (8, 10), (10, 13), (14, 12), (17, 15), (22, 13)], [(10, 5), (12, 8), (10, 13), (8, 18)]):
        for a, z in zip(pts, pts[1:]): c.l(a, z, hx('#ff8a2a'))
    px(c, [(10, 13), (12, 8), (17, 15)], hx('#ffe08a'))
    for x, y in ((17, 1), (1, 6)): poly(c, [(x, y + 8), (x + 2, y), (x + 5, y + 8)], hx('#7a9cc4')); c.l((x + 1, y + 7), (x + 2, y), hx('#cfe4ff'))
    return c

# ------------------------------------------------------------------ HERBS
G, G_L, G_D = hx('#4c8a3a'), hx('#7cba54'), hx('#2f5f2c')
def leaf(c, x, y, dx, dy): c.l((x, y), (x + dx, y + dy), G); c.p(x + dx, y + dy, G_L)
def hearthbloom():     # three open orange suns
    c = C(22, 23)
    for x, y in ((5, 9), (11, 5), (17, 10)): c.l((11, 22), (x, y), G)
    for d in ((-7, -3), (7, -3), (-5, -6), (5, -6)): leaf(c, 11, 21, *d); leaf(c, 11, 22, *d)
    for x, y in ((5, 8), (17, 9), (11, 4)):
        for dx, dy in ((0, -3), (0, 3), (-3, 0), (3, 0), (-2, -2), (2, -2), (-2, 2), (2, 2)): c.l((x, y), (x + dx, y + dy), hx('#f0782a')); 
        for dx, dy in ((0, -3), (-3, 0), (-2, -2)): c.p(x + dx, y + dy, hx('#ffb45a'))
        c.r(x - 1, y - 1, 3, 3, hx('#ffd84a')); c.p(x, y, hx('#fff6c0'))
    return c
def valebloom():       # one tall bent stalk hung with rose bells
    c = C(18, 27)
    c.l((8, 26), (8, 9), G); c.l((8, 9), (11, 4), G); c.l((11, 4), (14, 4), G); c.l((7, 26), (7, 12), G_L)
    for d in ((-6, -6), (6, -5)): c.l((8, 25), (8 + d[0], 25 + d[1]), G); c.l((8, 24), (8 + d[0], 25 + d[1]), G_L)
    for x, y in ((14, 5), (11, 9), (4, 9), (12, 15), (4, 16)):
        c.r(x - 1, y, 3, 2, hx('#e87aa8')); c.r(x - 2, y + 2, 5, 2, hx('#d05a90')); px(c, [(x - 2, y + 4), (x, y + 4), (x + 2, y + 4)], hx('#f7b6d0')); c.p(x - 1, y, hx('#fbd0e0')); c.p(x, y + 5, hx('#ffe08a'))
        c.p(x + (1 if x < 8 else -2), y - 1, G)
    return c
def blightcap():       # sickly mushrooms, dripping
    c = C(24, 20)
    for x, y, r, s in ((6, 9, 5, 7), (18, 11, 4, 6), (12, 3, 6, 11)):
        c.r(x - 1, y + 2, 3, s + 3, hx('#cfc8a4')); c.r(x + 1, y + 2, 1, s + 3, hx('#9a946e'))
        c.e(x - r, y - 2, x + r, y + r, hx('#6a3f7a')); c.r(x - r, y + 3, 2 * r + 1, r, (0, 0, 0, 0)); c.r(x - 1, y + 3, 3, s, hx('#cfc8a4')); c.r(x + 1, y + 3, 1, s, hx('#9a946e'))
        c.r(x - r + 1, y + 2, 2 * r - 1, 1, hx('#3f2450')); c.e(x - r + 1, y - 2, x, y, hx('#8f5aa0')); px(c, [(x - 2, y), (x + 2, y + 1), (x + 1, y - 1)], hx('#b8e04a')); c.r(x + r - 1, y + 3, 1, 2, hx('#b8e04a'))
    c.r(2, 18, 20, 2, hx('#4a5a2a')); px(c, [(4, 17), (9, 17), (20, 17)], hx('#7a9a3a')); return c
def cragsage():        # a low silver tuft with violet tips
    c = C(26, 18); a, b, d = hx('#8fa58e'), hx('#c2d4ba'), hx('#5e7464')
    for i, (x, y) in enumerate(((1, 9), (4, 4), (8, 2), (13, 0), (18, 2), (22, 5), (25, 10), (6, 8), (20, 8))):
        c.l((13, 17), (x, y + 1), (a, d)[i % 2]); c.l((12, 17), (x, y + 2), b if i % 2 == 0 else a); c.r(x - (x > 24), y, 2, 3, hx('#9a7ad0')); c.p(x - (x > 24), y, hx('#d4bcf6'))
    c.e(6, 13, 20, 20, d); px(c, [(9, 14), (12, 13), (15, 14), (17, 15)], b); return c
def honeycomb():       # a fallen log, its rotten side open on the comb, honey dripping
    c = C(28, 19)
    c.r(3, 5, 20, 12, WOOD); c.r(3, 5, 20, 2, WOOD_L); c.r(3, 14, 20, 3, WOOD_D); c.l((4, 8), (9, 8), WOOD_D); c.l((17, 12), (21, 12), WOOD_D)
    c.e(0, 5, 7, 16, WOOD_L); c.e(1, 7, 6, 14, WOOD); c.e(2, 9, 5, 12, WOOD_L); c.r(20, 2, 3, 4, WOOD); c.r(20, 2, 1, 4, WOOD_L); c.p(23, 1, G_L); c.p(24, 2, G)
    c.e(8, 4, 20, 15, hx('#8a4a12')); c.e(9, 5, 19, 14, hx('#d98a1e'))
    for r, y in enumerate((6, 9, 12)):
        for x in range(10 + r % 2, 18, 3): c.r(x, y, 2, 2, hx('#ffd04a')); c.p(x, y, hx('#fff4b0'))
    c.r(11, 14, 2, 4, hx('#ffb02a')); c.r(16, 14, 2, 3, hx('#ffb02a')); c.p(11, 14, hx('#fff0a0')); c.r(10, 17, 5, 2, hx('#e89a20')); c.r(25, 5, 2, 1, hx('#ffd04a')); c.p(26, 4, hx('#e8f4ff')); return c

# ------------------------------------------------------------------ ESSENCE: 4-frame wisps
def wisp(draw, w=16, h=20):
    out = []
    for f in range(4): c = C(w, h); draw(c, f); out.append(c)
    return out
def w_ember(c, f):     # a teardrop of fire
    s = (0, 1, 0, -1)[f]
    poly(c, [(8 + s * 2, 1), (12, 8), (13, 13), (10, 17), (6, 17), (3, 13), (4, 8)], hx('#d8481c')); poly(c, [(8 + s, 5), (11, 11), (10, 15), (6, 15), (5, 11)], hx('#ff9a2e')); c.e(6, 11, 9, 15, hx('#ffe88a'))
    px(c, [(2 + f, 5 - f), (13 - f, 3 + f)], hx('#ffb45a'))
def w_glow(c, f):      # a four-point star, turning
    r = (7, 5, 7, 5)[f]; q = (3, 5, 3, 5)[f]; y = 9
    poly(c, [(8, y - r), (10, y - 2), (8 + r, y), (10, y + 2), (8, y + r), (6, y + 2), (8 - r, y), (6, y - 2)], hx('#f5c842'))
    for a in (-1, 1):
        for b in (-1, 1): c.l((8, y), (8 + a * q, y + b * q), hx('#ffe690'))
    c.e(6, y - 2, 10, y + 2, hx('#fffbe0'))
def w_vale(c, f):      # two motes circling each other, trailing green
    a = f * math.pi / 4
    for k, (o, i) in enumerate(((hx('#3aa06a'), hx('#c8ffd8')), (hx('#2f86a8'), hx('#c0f0ff')))):
        for j in (3, 2, 1):
            t = a + k * math.pi - j * .42; x, y = 8 + math.cos(t) * 5, 10 + math.sin(t) * 5; c.e(x - 1, y - 1, x + 1, y + 1, shade(o, 1.1 - .15 * j))
        x, y = 8 + math.cos(a + k * math.pi) * 5, 10 + math.sin(a + k * math.pi) * 5; c.e(x - 2, y - 2, x + 2, y + 2, o); c.r(int(x), int(y) - 1, 2, 2, i)
def w_hearthglass(c, f):   # a floating shard of amber glass, a glint sliding over it
    y = (0, 1, 2, 1)[f]
    poly(c, [(8, y + 1), (13, y + 6), (11, y + 13), (7, y + 16), (3, y + 9), (4, y + 4)], hx('#e8923a')); poly(c, [(8, y + 1), (8, y + 9), (3, y + 9), (4, y + 4)], hx('#ffd08a')); poly(c, [(8, y + 9), (11, y + 13), (7, y + 16), (3, y + 9)], hx('#b8622a'))
    c.l((8, y + 1), (8, y + 9), hx('#fff2c8')); c.l((8, y + 9), (12, y + 6), hx('#fff2c8')); c.p(5 + f, y + 5 + f, hx('#ffffff')); c.p(6 + f, y + 5 + f, hx('#ffffff'))
def w_forge(c, f):     # a hot iron ring with a spark inside
    y = 9; c.e(1, y - 7, 15, y + 7, hx('#c23a1c')); c.e(2, y - 6, 14, y + 6, hx('#ff7a2a')); c.e(4, y - 4, 12, y + 4, hx('#3a1a18'))
    for k in range(4):
        t = k * math.pi / 2 + f * math.pi / 8; x, yy = 8 + math.cos(t) * 6.4, y + math.sin(t) * 6.4; c.r(int(x - .5), int(yy - .5), 2, 2, hx('#ffe08a'))
    s = (2, 3, 2, 1)[f]; c.l((8 - s, y), (8 + s, y), hx('#ffd06a')); c.l((8, y - s), (8, y + s), hx('#ffd06a')); c.p(8, y, hx('#ffffff'))

# ------------------------------------------------------------------ QUEST OBJECTS
def crate_open(c, x, y, w, h):   # the used look: lid off, dark inside
    c.box(x, y + 4, w, h - 4, shade(WOOD, .82)); c.r(x + 1, y + 3, w - 2, 4, hx('#1d130d')); c.r(x, y + 2, w, 1, WOOD_L); c.r(x, y + 7, w, 1, WOOD_D)
def stake():           # Meridian survey stake: cyan band, a scrap of flag
    c = C(12, 21); c.r(4, 3, 3, 18, WOOD); c.r(4, 3, 1, 18, WOOD_L); c.r(3, 1, 5, 4, NAVY); c.r(4, 2, 3, 2, CYAN); poly(c, [(7, 7), (11, 8), (11, 12), (7, 12)], CYAN2); c.r(7, 8, 3, 1, CYAN); c.r(3, 20, 5, 1, WOOD_D); return c
def hstake():          # Halcyon stake: white head, blue band, brass cap
    c = C(12, 21); c.r(4, 3, 3, 18, hx('#b98a4e')); c.r(4, 3, 1, 18, hx('#dcb47a')); c.r(2, 3, 7, 6, hx('#e8ecf2')); c.r(2, 5, 7, 2, hx('#3a5a9a')); c.r(3, 1, 5, 2, BRASS); c.p(4, 1, BRASS_L); c.r(8, 4, 1, 5, hx('#b8c0cc')); return c
def lampcrate(used):   # Ironhearth supply crate: slats, corner irons, a lime tag
    c = C(20, 18)
    if used: crate_open(c, 1, 1, 18, 16)
    else:
        c.box(1, 3, 18, 14, WOOD); c.r(1, 1, 18, 3, WOOD_L); c.r(1, 4, 18, 1, WOOD_D)
        for y in (8, 12): c.r(2, y, 16, 1, WOOD_D)
        c.l((3, 15), (16, 6), WOOD_L); c.l((3, 16), (16, 7), WOOD_D); c.r(12, 9, 5, 5, hx('#8ac83a')); c.r(12, 9, 5, 1, hx('#c8f07a')); c.r(14, 11, 1, 2, INK)
    for x in (1, 17): c.r(x, 15, 2, 2, STEEL)
    return c
def scrip(used):       # Deepvein scrip box: iron, brass band and lock
    c = C(20, 17); c.box(1, 5, 18, 11, STEEL_D)
    if used: c.r(2, 4, 16, 4, hx('#141218')); c.box(1, 0, 18, 4, STEEL_D); c.r(2, 1, 16, 1, STEEL); c.p(6, 7, BRASS); c.p(13, 7, BRASS_D)
    else: c.box(1, 2, 18, 5, STEEL); c.r(1, 6, 18, 1, STEEL_D); c.r(4, 2, 2, 14, BRASS_D); c.r(14, 2, 2, 14, BRASS_D); c.box(8, 6, 4, 5, BRASS); c.r(9, 8, 2, 2, INK)
    return c
def rubble():
    c = C(36, 24); 
    for x, y, w, h, k in ((1, 11, 14, 13, '#7a7268'), (20, 10, 15, 14, '#6c655c'), (9, 3, 17, 15, '#8a8276'), (12, 14, 12, 10, '#5f5850')):
        b = hx(k); poly(c, [(x + 2, y + h - 1), (x, y + h // 2), (x + w // 3, y), (x + w - 3, y + 1), (x + w, y + h // 2), (x + w - 2, y + h - 1)], b); poly(c, [(x, y + h // 2), (x + w // 3, y), (x + w - 3, y + 1), (x + w // 2, y + h // 3)], shade(b, 1.28)); c.l((x + 2, y + h - 1), (x + w - 2, y + h - 1), shade(b, .6))
    c.l((3, 6), (14, 14), WOOD); c.l((3, 7), (14, 15), WOOD_D); return c
def crop():            # blighted wheat, drooping, with green pustules
    c = C(20, 24)
    for x, tx, ty in ((7, 2, 7), (9, 8, 3), (11, 15, 6), (12, 18, 11)):
        c.l((10, 23), (x, 13), hx('#8a8450')); c.l((x, 13), (tx, ty), hx('#b0a860')); 
        for k in range(4): c.r(tx - 1 + (k % 2) * 2, ty + k, 2, 2, (hx('#d0c070'), hx('#8a7a48'))[k % 2])
    for x, y in ((8, 11), (12, 14), (4, 9), (15, 10)): c.e(x - 1, y - 1, x + 2, y + 2, hx('#6a9a2a')); c.p(x, y, hx('#c8f05a'))
    c.r(6, 22, 9, 2, hx('#4a4a2a')); return c
def manifest(used):    # shipping crate with papers nailed on
    c = C(22, 20)
    if used: crate_open(c, 1, 2, 20, 17)
    else:
        c.box(1, 4, 20, 15, WOOD); c.r(1, 2, 20, 3, WOOD_L); c.r(1, 5, 20, 1, WOOD_D); c.r(3, 6, 2, 12, WOOD_D); c.r(17, 6, 2, 12, WOOD_D)
        c.r(6, 6, 10, 11, PAPER); c.r(6, 16, 10, 1, PAPER_D); c.r(10, 5, 2, 2, RED)
        for y in (9, 11, 13): c.r(8, y, 6 - (y == 13) * 2, 1, hx('#7a6a4a'))
    return c
def cellcrate(used):   # Meridian case with glowing cells racked inside
    c = C(24, 19); c.box(1, 3, 22, 15, NAVY); c.r(1, 3, 22, 2, NAVY_L); c.r(3, 7, 18, 8, NAVY_D)
    for i in range(4):
        x = 4 + i * 4 + (i > 1); c.r(x, 8, 3, 6, hx('#33405a') if used else CYAN2)
        if not used: c.r(x, 8, 2, 4, CYAN); c.p(x, 8, hx('#ffffff'))
    c.r(9, 1, 6, 2, STEEL); c.r(2, 16, 3, 1, STEEL_L); c.r(19, 16, 3, 1, STEEL_L); return c
def sluice(used):      # timber gate with a wheel; shut holds bad water, open runs clear green
    c = C(30, 30)
    for x in (2, 24): c.r(x, 5, 4, 25, WOOD); c.r(x, 5, 1, 25, WOOD_L); c.r(x + 3, 5, 1, 25, WOOD_D)
    c.r(0, 3, 30, 4, WOOD); c.r(0, 3, 30, 1, WOOD_L); c.r(0, 6, 30, 1, WOOD_D)
    gy = 9 if used else 15
    c.r(6, 8, 18, 22, hx('#2f7f9a') if used else hx('#26241f'))
    if used:
        for x in (8, 12, 17, 21): c.r(x, 15 + x % 3, 1, 12, hx('#a8e4f0'))
        c.r(6, 28, 18, 2, hx('#d8f6fa'))
    c.box(6, gy, 18, 9 if used else 13, STEEL_D); c.r(7, gy + 3, 16, 1, STEEL)
    if not used: c.r(6, 28, 18, 2, hx('#7a9a3a')); px(c, [(9, 27), (16, 27), (20, 26)], hx('#b8e04a'))
    c.r(14, 1, 2, 14, STEEL); c.e(10, 0, 19, 8, RED); c.e(12, 2, 17, 6, WOOD_D); c.r(14, 0, 2, 9, RED); return c
def relay(used):       # Meridian relay box: dials, coil on top
    c = C(24, 32); c.r(11, 1, 2, 9, STEEL); c.r(8, 3, 8, 2, BRASS); c.r(9, 7, 6, 2, BRASS); c.e(10, 0, 13, 3, hx('#4a5366') if used else CYAN)
    c.box(2, 10, 20, 20, NAVY); c.r(2, 10, 20, 2, NAVY_L); c.r(1, 29, 22, 3, STEEL_D); c.r(6, 14, 12, 9, INK)
    if used: c.l((7, 21), (12, 16), hx('#5a6478')); c.l((12, 16), (16, 20), hx('#5a6478')); c.r(15, 25, 3, 2, RED)
    else: c.r(7, 15, 10, 7, CYAN2); c.l((7, 19), (10, 16), hx('#e8fcff')); c.l((10, 16), (13, 20), hx('#e8fcff')); c.l((13, 20), (16, 16), hx('#e8fcff')); c.r(15, 25, 3, 2, CYAN)
    c.r(6, 25, 6, 1, STEEL); c.r(6, 27, 6, 1, STEEL); return c
def contract(used):    # Deepvein contract chest: black iron, red ribbon and seal
    c = C(24, 19); k = hx('#35313a'); c.box(1, 7, 22, 11, k)
    if used: c.r(2, 5, 20, 5, hx('#0f0d12')); c.box(1, 0, 22, 5, k)
    else: c.box(1, 2, 22, 7, shade(k, 1.25)); c.r(1, 8, 22, 1, INK); c.r(10, 2, 4, 16, RED); c.e(8, 6, 15, 13, BRASS); c.e(10, 8, 13, 11, RED)
    for x in (1, 21): c.r(x, 7, 2, 11, STEEL_D)
    return c
def lever(used):       # smelter damper lever
    c = C(22, 24); c.box(5, 15, 12, 8, STEEL_D); c.r(5, 15, 12, 2, STEEL); c.e(8, 12, 13, 17, STEEL)
    if used: c.l((11, 14), (19, 9), STEEL_L); c.l((11, 15), (19, 10), STEEL); c.e(17, 6, 21, 10, hx('#6a6e78'))
    else: c.l((10, 14), (4, 4), STEEL_L); c.l((11, 14), (5, 4), STEEL); c.e(2, 1, 6, 5, RED); c.p(3, 2, hx('#ff9a80'))
    c.r(14, 19, 2, 2, STEEL_L if used else hx('#ffb03b')); return c
def core(used):        # a hearth-glass core clamped in a brass cradle
    c = C(20, 22); c.r(3, 18, 14, 4, STEEL_D); c.r(3, 18, 14, 1, STEEL)
    if not used: c.e(4, 3, 15, 16, hx('#e0701c')); c.e(5, 4, 13, 14, hx('#ffb03b')); c.e(6, 5, 11, 10, hx('#ffe690')); c.r(7, 6, 2, 2, hx('#ffffff'))
    for x in (2, 16): c.r(x, 8, 2, 11, BRASS); c.p(x, 8, BRASS_L)
    c.r(3, 15, 14, 3, BRASS); c.r(3, 15, 14, 1, BRASS_L); return c
def chain(used):       # a run of heavy links (flat, edge-on, flat...) and a red padlock; used: links parted, lock hanging open
    c = C(34, 16)
    def flat(x, y, col): c.r(x + 1, y, 6, 1, col); c.r(x + 1, y + 5, 6, 1, shade(col, .7)); c.r(x, y + 1, 2, 4, col); c.r(x + 6, y + 1, 2, 4, shade(col, .8))
    def edge(x, y): c.r(x, y, 6, 2, STEEL_L); c.r(x, y + 1, 6, 1, STEEL)
    if not used: flat(0, 7, STEEL_L); edge(6, 9); flat(10, 7, STEEL_L); edge(16, 9); lx = 22
    else: flat(0, 9, STEEL_L); edge(6, 11); flat(25, 9, STEEL_L); lx = 14
    c.r(lx + 1, 2, 2, 5, STEEL_L); c.r(lx + 1, 1, 7, 2, STEEL_L)
    if not used: c.r(lx + 6, 2, 2, 5, STEEL)
    c.box(lx, 6, 9, 9, RED); c.r(lx, 6, 9, 2, hx('#d0584a')); c.r(lx + 4, 9, 1, 4, INK); c.r(lx + 3, 9, 3, 2, INK); return c
def dredgelog(used):   # a slanted desk with the open log on it
    c = C(26, 25)
    for x in (4, 19): c.r(x, 12, 3, 13, WOOD); c.r(x, 12, 1, 13, WOOD_L)
    c.r(5, 19, 16, 2, WOOD_D); poly(c, [(1, 14), (4, 6), (21, 6), (24, 14)], WOOD); c.r(1, 13, 24, 3, WOOD_D); c.l((4, 6), (21, 6), WOOD_L)
    if used: c.box(7, 5, 12, 7, hx('#6a2f28')); c.r(9, 7, 8, 1, BRASS)
    else:
        poly(c, [(4, 12), (6, 3), (12, 5), (12, 13)], PAPER); poly(c, [(13, 13), (13, 5), (19, 3), (21, 12)], PAPER_D); c.r(12, 5, 1, 8, hx('#6a5a3a'))
        for y in (6, 8, 10): c.r(7, y, 4, 1, hx('#8a7a5a')); c.r(15, y, 4, 1, hx('#7a6a4a'))
    return c
def pump(used):        # Meridian pump: drum, gauge, outflow pipe
    c = C(32, 29); c.box(3, 7, 18, 19, NAVY); c.r(3, 7, 18, 2, NAVY_L); c.r(3, 14, 18, 1, NAVY_D); c.r(3, 22, 18, 1, NAVY_D)
    c.r(8, 1, 7, 6, STEEL); c.r(6, 5, 11, 2, STEEL_L); c.r(1, 25, 22, 4, STEEL_D); c.r(20, 15, 9, 5, STEEL); c.r(20, 15, 9, 1, STEEL_L); c.r(27, 13, 4, 9, STEEL_D)
    c.e(7, 11, 16, 20, BRASS); c.e(8, 12, 15, 19, hx('#39445a') if used else hx('#dffaff')); 
    if used: c.l((12, 16), (9, 17), hx('#8a94a8')); c.r(18, 10, 2, 2, hx('#5a2420'))
    else: c.l((12, 16), (14, 13), RED); c.r(18, 10, 2, 2, CYAN); c.r(28, 21, 3, 7, CYAN2); c.r(28, 21, 1, 7, hx('#c8f6ff'))
    return c
def weirhouse():       # a family keepsake box, blue paint worn off
    c = C(20, 16); c.box(1, 6, 18, 10, hx('#4f7486')); c.e(1, 1, 18, 11, hx('#6690a4')); c.r(1, 7, 18, 2, BRASS_D); c.r(1, 9, 18, 6, hx('#4f7486')); c.r(1, 1, 18, 1, (0, 0, 0, 0))
    c.box(8, 6, 4, 5, BRASS); c.p(9, 8, INK); px(c, [(4, 12), (5, 13), (14, 11), (15, 13)], WOOD_L); c.r(4, 3, 7, 1, hx('#a8ccd8')); return c
def weirbox():         # lead-grey deed box from the Archive
    c = C(20, 15); k = hx('#7a8084'); c.box(1, 3, 18, 11, k); c.r(1, 3, 18, 3, shade(k, 1.25)); c.r(1, 6, 18, 1, shade(k, .55)); c.r(3, 3, 1, 11, shade(k, .7)); c.r(16, 3, 1, 11, shade(k, .7)); c.r(7, 1, 6, 1, BRASS); c.r(7, 2, 1, 1, BRASS); c.r(12, 2, 1, 1, BRASS); c.box(8, 5, 4, 5, BRASS); c.p(9, 7, INK); c.p(10, 7, INK); c.r(5, 11, 10, 1, hx('#4f8a86')); return c

# ------------------------------------------------------------------ FLAMES (4 frames; sit on the existing hearths and campfires)
def flame(w, h):
    out = []; tips = ((0, 2, -1), (1, 0, 1), (-1, 1, 2), (0, -1, 0))
    for f in range(4):
        c = C(w, h); m = w // 2; a, b, d = tips[f]; B = h - 1
        for k, (col, s) in enumerate(((hx('#c8381a'), 1), (hx('#ff7a22'), .74), (hx('#ffc03a'), .5), (hx('#fff2b0'), .26))):
            W, H = (w - 2) * s / 2, (h - 2) * s
            poly(c, [(m - W * .75, B), (m - W, B - H * .3), (m - W * .8 + b * s, B - H * .66 - b), (m - W * .4, B - H * .48), (m + a * 2 * s, B - H), (m + W * .35, B - H * .52), (m + W * .75 + d * s, B - H * .74 + d), (m + W, B - H * .28), (m + W * .75, B)], col)
        c.p(m - 3 + f * 2, max(0, 1 + (f * 3) % 4), hx('#ffb45a')); out.append(c)
    return out

for n, f in (('copper', ore_copper), ('tin', ore_tin), ('iron', ore_iron), ('silver', ore_silver), ('slagsteel', ore_slagsteel), ('hearthbloom', hearthbloom), ('valebloom', valebloom), ('blightcap', blightcap), ('cragsage', cragsage), ('honeycomb', honeycomb)): add('node_' + n, f())
for n, f in (('ember', w_ember), ('glow', w_glow), ('vale', w_vale), ('hearthglass', w_hearthglass), ('forgemote', w_forge)): frames('node_' + n, wisp(f))
for n, f in (('stake', stake), ('hstake', hstake), ('rubble', rubble), ('crop', crop), ('weirhouse', weirhouse), ('weirbox', weirbox)): add('qo_' + n, f())
for n, f in (('crate', lampcrate), ('scrip', scrip), ('manifest', manifest), ('cellcrate', cellcrate), ('sluice', sluice), ('relay', relay), ('contract', contract), ('lever', lever), ('core', core), ('chain', chain), ('dredgelog', dredgelog), ('pump', pump)): add('qo_' + n, f(False)); add('qo_' + n + '_used', f(True))
frames('flame', flame(18, 22)); frames('flame_s', flame(14, 16))
if __name__ == '__main__':
    os.makedirs(OUTD, exist_ok=True)
    for k, im in SPR.items(): im.save(os.path.join(OUTD, k + '.png'))
    print(len(SPR), 'sprites')
