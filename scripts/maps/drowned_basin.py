"""Drowned Basin (v0.26) · Lv 18–20 · 180 × 135 tiles · run: python3 scripts/maps/drowned_basin.py

v0.27.9: blocked ground (Q, D, Z, W) carries a `shade` so it casts a soft shadow on open ground (see src/zone.js).

Layout A ("The Long Drain") with a drowned town for its last third, as agreed with Ross (Dec 3 2026).
The River Thorn comes in from the north (from Thornmere's flooded causeway) and dies in the basin.
- Upper third, the Thorn Mouth (Lv 18): Reedwatch Camp on a dry rise between the two ways in (Thornmere's causeway,
  north-west; the path down from the Ashen Quarry's south rim, north-east). Reed beds west, mudflats east.
- Middle third, the Braids (Lv 18–19): the Thorn splits into three channels (deep middles you can't wade, shallow
  banks you can). Lowmark, the Open Hearth stilt outpost and the zone's town, stands on the island between the west and
  middle channels. A cartel dredge works each channel: Deepvein (west), Meridian (middle), the Halcyon Compact (east).
  Plaugist squat on the reed islands.
- Lower third, Old Sallow (Lv 19–20): the town the Tariff Accord drowned in YC 28. Canal streets (wadeable), ruined
  blocks, dry squares, the bell tower; the town hall in the south-east with the Sunken Archive's hatch in its steps.
  The Accord's sluice-wall runs along the south edge, broken in one place.
Edges: dense reeds all round. Open: Thornmere (N-W) and the Ashen Quarry (N-E). Marked but closed: Sunscar Deep (W),
Fallowmarch (E).
"""
import math, random
from zonekit import Zone, catmull

LEG = {
    'm': {'tile': 'tile_db_marsh', 'color': '#5a6a3a'},
    'f': {'tile': 'tile_db_mud', 'color': '#6e604a'},
    'e': {'tile': 'tile_db_reeds', 'color': '#56492f'},
    'Q': {'tile': 'tile_db_reedwall', 'color': '#3e4a26', 'solid': 1, 'shade': 0.60, 'edge': 'rgba(0, 0, 0, 0.28)'},
    'w': {'tile': 'tile_db_shallows', 'color': '#4a6064', 'solid': 1, 'water': 1, 'edge': 'rgba(190, 214, 220, 0.28)'},
    'D': {'tile': 'tile_db_deep', 'color': '#2a4048', 'solid': 1, 'shade': 0.40, 'edge': 'rgba(190, 214, 220, 0.22)'},
    'r': {'tile': 'tile_path', 'color': '#7a6040', 'road': 1, 'edge': 'rgba(20, 16, 10, 0.26)'},
    'k': {'tile': 'tile_db_boardwalk', 'color': '#6e665a', 'road': 1, 'edge': 'rgba(0, 0, 0, 0.25)'},
    'b': {'tile': 'tile_bridge', 'color': '#7a5a3a', 'road': 1},
    'C': {'tile': 'tile_db_camp', 'color': '#76684e'},
    'L': {'tile': 'tile_db_yard', 'color': '#7a6a52', 'road': 1},
    's': {'tile': 'tile_db_cobble', 'color': '#a09a86'},
    'q': {'tile': 'tile_db_floodcobble', 'color': '#5e7472', 'tint': 'rgba(50, 110, 135, 0.24)', 'solid': 1, 'water': 1, 'edge': 'rgba(190, 214, 220, 0.2)'},
    'Z': {'tile': 'tile_db_ruin', 'color': '#7e7868', 'solid': 1, 'shade': 0.62, 'edge': 'rgba(0, 0, 0, 0.3)'},
    'W': {'tile': 'tile_db_sluice', 'color': '#6a6e70', 'solid': 1, 'shade': 0.62, 'edge': 'rgba(0, 0, 0, 0.35)'},
    'B': {'tile': 'tile_blight', 'color': '#4a5a30'},
}
COLS, ROWS = 180, 135
z = Zone('drowned_basin', COLS, ROWS, 'm', LEG)
R = random.Random(260)

# ---- ground regions
z.blob(26, 34, 24, 14, 'e', seed=1)                 # west reed beds (Thorn Mouth)
z.blob(140, 26, 34, 15, 'f', seed=2)                # east mudflats
z.blob(120, 74, 16, 10, 'e', seed=3)                # the Plaugist reed islands (between middle and east braids)
z.blob(16, 66, 12, 10, 'e', seed=4)                 # west reed island
z.blob(100, 40, 14, 7, 'f', seed=5)
z.speckle(4, 4, 176, 96, 'e', 0.05, seed=6, only='m')
z.speckle(4, 4, 176, 96, 'f', 0.04, seed=7, only='m')
z.blob(118, 74, 6, 4, 'B', seed=8)                  # Fallow seepage at the Plaugist islands

# ---- the river: one Thorn in, three braids round Lowmark, canals through Old Sallow
THORN = [(44, -1), (48, 10), (54, 22), (62, 34), (70, 46)]
WEST = [(70, 46), (58, 56), (46, 66), (38, 78), (34, 90), (36, 100)]
MID = [(70, 46), (79, 58), (84, 72), (86, 86), (88, 100)]
EAST = [(70, 46), (88, 50), (110, 54), (128, 62), (140, 76), (146, 90), (148, 100)]
for pts, wd in [(THORN, 9), (WEST, 7.5), (MID, 7), (EAST, 8)]:
    z.path(pts, wd, 'w', jitter=0.6, seed=len(pts))
for pts, wd in [(THORN, 3.4), (WEST, 2.6), (MID, 2.4), (EAST, 3)]:
    z.path(pts, wd, 'D')
z.blob(70, 47, 6, 4.4, 'w', seed=11); z.blob(70, 47, 3, 2.2, 'D', seed=11)    # the split pool

# ---- Old Sallow: a street grid; canals (wadeable), ruined blocks, dry squares
TOWN = (14, 98, 168, 131)
z.rect(*TOWN, 's')
VX = [14, 36, 58, 80, 102, 124, 146, 168]    # canal lines (x)
HY = [98, 109, 120, 131]                     # canal lines (y)
for x in VX: z.rect(x - 1, 98, x + 2, 131, 'q')   # canals are 3 tiles wide: x-1..x+1
for y in HY[:-1]: z.rect(14, y - 1, 168, y + 2, 'q')
# blocks: (col, row) -> 'ruin' | 'square' | 'sunk' ; every block is 22×11 tiles less its canals
BLK = {}
plan = ['rrsrkrr', 'srrqrsr', 'rkrsrrh']   # r ruin · s square · q sunk (deep) · k ruin with a dry yard · h the town hall
for j, row in enumerate(plan):
    for i, ch in enumerate(row):
        x1, x2, y1, y2 = VX[i] + 2, VX[i + 1] - 1, HY[j] + 2, HY[j + 1] - 1
        BLK[(i, j)] = (ch, x1, y1, x2, y2)
        if ch in 'rk':
            # houses round the block's edge, a dry yard in the middle of a 'k'
            z.rect(x1 + 1, y1 + 1, x2 - 1, y2 - 1, 'Z')   # a cobbled quay all round, so no canal is pinched shut
            gx = R.randrange(int(x1) + 4, int(x2) - 6)
            z.rect(gx, y1 + 1, gx + 3, y2 - 1, 's')            # an alley through
            if ch == 'k': z.rect(x1 + 4, y1 + 2.5, x2 - 4, y2 - 2.5, 's')
        elif ch == 'q':
            z.rect(x1, y1, x2, y2, 'w'); z.rect(x1 + 6, y1 + 3, x2 - 6, y2 - 3, 'D')   # the sunk square: wade its rim, the middle's gone
        elif ch == 'h':
            pass                                                       # the town-hall square: dry cobble; the hall itself is a solid prop
# the river reaches the town as canals
for pts in ([(36, 100), (36, 98)], [(88, 100), (88, 98)], [(148, 100), (146, 98)]): z.path(pts, 3, 'q')
# the sluice-wall along the south, broken at the breach
z.rect(0, 131, COLS, ROWS, 'W'); z.rect(101, 131, 106, 133, 'w')

# ---- edges: dense reeds, open where the roads come in
z.rect(0, 0, COLS, 2, 'Q'); z.rect(0, 0, 2, 131, 'Q'); z.rect(COLS - 2, 0, COLS, 131, 'Q')
z.rect(2, 2, 5, 96, 'Q', only='me'); z.rect(COLS - 5, 2, COLS - 2, 96, 'Q', only='mfe')
for x, y, rx, ry in [(8, 12, 6, 8), (172, 46, 6, 10), (8, 84, 5, 7), (174, 82, 6, 6), (100, 2, 10, 3), (64, 2, 8, 3)]:
    z.blob(x, y, rx, ry, 'Q', seed=x)
z.rect(2, 96, 12, 131, 'Q'); z.rect(168, 96, 178, 131, 'Q')
z.rect(0, 131, 2, 135, 'W'); z.rect(178, 131, 180, 135, 'W')

# ---- Reedwatch Camp and Lowmark
CAMP = (82, 12, 104, 28)
z.blob(93, 20, 12, 8, 'C', seed=12)
LOW = (50, 62, 72, 78)
z.rect(*LOW, 'L', only='me fwBQ')
z.rect(LOW[0] - 1, LOW[1] - 1, LOW[2] + 1, LOW[3] + 1, 'L', only='mef')

# ---- roads: the causeway in from Thornmere, the path down from the Quarry, the camp road, boardwalks and bridges
ROADS = [
    ([(30, 0), (32, 10), (40, 18), (60, 24), (82, 20)], 2.8),              # from Thornmere, over the Thorn (bridge) to Reedwatch
    ([(130, 0), (126, 8), (114, 14), (104, 18)], 2.6),                     # down from the Ashen Quarry
    ([(94, 28), (90, 38), (80, 44), (76, 54), (70, 60), (66, 62)], 2.6),    # Reedwatch south to Lowmark (over the east braid's head)
    ([(72, 70), (84, 70), (96, 66), (112, 64), (126, 66)], 2.2),           # Lowmark east over the middle braid
    ([(50, 70), (40, 72), (28, 76), (20, 82)], 2.2),                       # Lowmark west over the west braid to the Deepvein dredge
    ([(62, 78), (62, 88), (66, 96), (69, 98)], 2.4),                        # Lowmark south into Old Sallow
    ([(126, 66), (136, 56), (150, 52), (158, 60)], 2.0),                    # to the Halcyon dredge
    ([(112, 64), (110, 78), (100, 88), (96, 96)], 2.0),                     # to the Meridian dredge and the town
    ([(12, 108), (2, 108), (0, 108)], 2.4),                                 # west road to Sunscar Deep (closed)
    ([(168, 104), (178, 104), (180, 104)], 2.4),                            # east road to Fallowmarch (closed)
]
for pts, wd in ROADS: z.path(pts, wd, 'r', only='mefBCQ')
for pts, wd in ROADS: z.path(pts, wd + 0.4, 'b', only='wD')
for pts, wd in ROADS[8:]: z.path(pts, wd, 'k', only='Qq')
z.rect(0, 106, 2, 110, 'W'); z.rect(178, 102, 180, 106, 'W')            # the closed ways: barred
# boardwalks in Lowmark's shallows and through the town
for pts in ([(50, 78), (46, 84), (44, 92)], [(72, 64), (78, 60)], [(56, 98), (58, 104), (58, 126)], [(102, 98), (102, 126)], [(124, 109), (146, 109)]):
    z.path(pts, 2.2, 'k', only='wqDQZ')

# ---- buildings: [key, x, bottom y, label, colour]
B = [
    ['prop_db_inn', 51, 69.6, 'THE DRY PLANK · INN', '#fde68a'],
    ['prop_db_store', 51.6, 77.4, 'LOWMARK STORES', '#fde68a'],
    ['prop_db_hall', 64.6, 69.8, "WARDEN'S HALL · LOWMARK", '#fdba74'],
]
for b in B: z.add('buildings', b)

S = True
P = [
    # Reedwatch: tents, Tamar caravans, fish racks, the campfire
    ['prop_db_tent_flag', 88, 15.6, S], ['prop_db_tent', 98, 15.6, S], ['prop_db_tent', 84, 24, S], ['prop_db_caravan', 100.4, 24.6, S], ['prop_db_caravan', 104.6, 19.4, S],
    ['prop_db_fishrack', 86.6, 19.4], ['prop_db_stilt', 79, 13.6, S], ['prop_db_boat', 61, 26.4], ['prop_db_boat', 46, 18.6],
    # survey stakes on the mudflats (Halcyon), reed clumps, drowned willows
    # Lowmark: stilt houses round the decks
    ['prop_db_stilt_b', 46.4, 64.4, S], ['prop_db_stilt', 74.6, 76.4, S], ['prop_db_stilt_b', 46.2, 81.4, S], ['prop_db_fishrack', 70, 78.6],
    ['prop_db_boat', 77, 68.8], ['prop_db_boat', 46, 72],
    # the dredges, one on each braid
    ['prop_db_dredge_deepvein', 39, 84.4, S], ['prop_db_dredge_meridian', 88.4, 82.6, S], ['prop_db_dredge_halcyon', 140.6, 70.6, S],
    # Plaugist islands
    ['prop_db_stilt_b', 118, 70, S], ['prop_aq_cellheap', 122, 78], ['prop_aq_cellheap', 112, 74],
    # Old Sallow
    ['prop_db_belltower', 91, 114.4, S], ['prop_db_townhall', 154.6, 126.2, S], ['prop_db_breach', 103.4, 134.6],
]
# drowned houses peeking out of the ruined blocks
for (i, j), (ch, x1, y1, x2, y2) in BLK.items():
    if ch in 'rk':
        for k in range(2):
            P.append(['prop_db_drowned' + ('', '_b', '_c')[(i + j + k) % 3], round(x1 + 4 + k * (x2 - x1 - 8), 1), round(y2 - 0.4, 1)])
for p in P: z.add('props', p)

# willows and reed clumps on the open marsh, never on water, roads, camps or the town
def near(chs, x, y, r):
    for yy in range(int(y - r), int(y + r) + 1):
        for xx in range(int(x - r), int(x + r) + 1):
            if 0 <= xx < z.cols and 0 <= yy < z.rows and z.g[yy][xx] in chs: return True
    return False
deco = []
while len(deco) < 70:
    tx, ty = 4 + R.random() * 172, 4 + R.random() * 92
    if near('wDQrbkCLsqZW', tx, ty, 1.6) or any(math.hypot(tx - p[1], ty - p[2]) < 4 for p in P) or any(math.hypot(tx - d[1], ty - d[2]) < 3.5 for d in deco): continue
    k = R.random()
    deco.append(['prop_db_willow' if k < 0.2 else 'prop_db_willow_b' if k < 0.35 else 'prop_db_reeds' if k < 0.7 else 'prop_db_reeds_b', round(tx, 2), round(ty, 2)])
for d in deco: z.add('props', d)

LAMPS = [(83, 13), (103, 13), (53, 63), (71, 63), (53, 77.5), (71, 77.5), (66, 97), (72, 97), (146, 129), (162, 129)]
for x, y in LAMPS: z.add('lamps', [x, y])

z.put('lists', 'camp', list(CAMP)); z.put('lists', 'lowmark', list(LOW)); z.put('lists', 'town', list(TOWN))
SP = {
    'gate_tv': [30, 1.2], 'in_tv': [30.4, 4.2], 'gate_aq': [130, 1.2], 'in_aq': [129.6, 4.2],
    'gate_sd': [1.2, 108], 'gate_fm': [178.8, 104],
    'inn_door': [51 + 80 / 32, 69.6 + 18 / 32], 'store_door': [51.6 + 70 / 32, 77.4 + 18 / 32], 'hearth': [61, 73.4], 'wayshrine': [67.4, 74.2],
    'campfire': [93, 20.4], 'archive': [151.6, 128.6],
    # v0.26 step 2: NPCs. Reedwatch: Reeve Odile, Old Pell, Sahr-Tamar, the notice board. Lowmark: Stilt-Warden Hannet, Dace (trainer), Tolly, Old Ennis, the duty board
    'odile': [90.4, 18.2], 'pell': [86.2, 22.8], 'sahr': [101.6, 22.2], 'rwboard': [95.8, 17.2],
    'hannet': [66.6, 71.4], 'dace': [58.4, 66.4], 'lmboard': [61, 65.4], 'tolly': [70.4, 67], 'ennis': [56.4, 72.8],
}
for k, v in SP.items(): z.put('spots', k, v)

# ---- quest objects
z.put('objs', 'punts', [[40.6, 29.4], [29, 44.6], [16.4, 36.8]])                            # stolen punts hidden in the reed beds
z.put('objs', 'hstakes', [[132, 22], [146, 30], [156, 18], [122, 34], [164, 37]])               # Halcyon survey stakes on the mudflats
z.put('objs', 'dredgelogs', [[44.2, 86.2], [93.4, 84.4], [145.6, 72.4]])                       # one log-book on each dredge
z.put('objs', 'pumps', [[75.6, 59.6], [88.6, 69.4], [81.4, 79], [90.2, 91]])                   # Meridian pumps on the middle braid
z.put('objs', 'house', [[113, 104.4]])                                                       # Ennis's house in Old Sallow

# ---- enemies [x, y, level]: camps placed on walkable ground round a centre (eels only in the shallows)
HARD = set('QDZW'); WET = set('wq')
def walk(x, y):
    xi, yi = int(x), int(y)
    return 0 <= xi < COLS and 0 <= yi < ROWS and z.g[yi][xi] not in HARD
KEEP = [(CAMP, 6), (LOW, 5)]
def clear(x, y):
    return all(not (r[0] - pad < x < r[2] + pad and r[1] - pad < y < r[3] + pad) for r, pad in KEEP)
ER = random.Random(2601)
E = {}
def camp(key, cx, cy, n, lvs, r=4.5, wet=None):
    out = E.setdefault(key, []); tries = 0; got = 0
    while got < n and tries < 400:
        tries += 1
        a = ER.random() * math.tau; d = ER.random() * r; x, y = round(cx + math.cos(a) * d, 1), round(cy + math.sin(a) * d * 0.8, 1)
        if not walk(x, y) or not walk(x, y + 0.6) or not clear(x, y): continue
        ch = z.g[int(y)][int(x)]
        if wet is True and ch not in WET: continue
        if wet is False and ch in WET: continue
        if any(math.hypot(x - e[0], y - e[1]) < 2.2 for k in E for e in E[k]): continue
        out.append([x, y, lvs[got % len(lvs)]]); got += 1
# the Thorn Mouth (Lv 18)
for c in [(130, 26), (150, 22), (160, 34), (120, 38)]: camp('snapper', *c, 3, [18], wet=False)
for c in [(50, 12), (57, 27), (66, 40), (82, 50)]: camp('eel', *c, 3, [18], r=3.5, wet=True)
for c in [(20, 24), (30, 38), (14, 46), (36, 21)]: camp('reaver', *c, 3, [18], wet=False)
# v0.27.10 the Thorn Mouth was crowded: thin each camp (after placing, so every later camp keeps its exact position).
# Snapper quest needs 8 kills and the reaver quest 6, so those two keep enough to finish with room to spare.
E['snapper'] = [e for i, e in enumerate(E['snapper']) if i % 6 != 5]
E['eel'] = [e for i, e in enumerate(E['eel']) if i % 3 != 2]
E['reaver'] = [e for i, e in enumerate(E['reaver']) if i % 4 != 3]
# the Braids (Lv 18-19)
for c in [(34, 79), (25, 71), (40, 92)]: camp('dredge', *c, 4, [18, 19, 19], wet=None)
for c in [(91, 79), (84, 64), (94, 93)]: camp('pump', *c, 3, [19], wet=None)
for c in [(146, 65), (156, 57), (151, 82)]: camp('tide', *c, 3, [19], wet=None)
for c in [(146, 74), (157, 64)]: camp('rifle', *c, 2, [19], wet=False)
for c in [(118, 71), (125, 79), (111, 68)]: camp('bog', *c, 3, [19], wet=None)
# Old Sallow (Lv 19-20)
# v0.27.10 the streets are narrow, so the old paired camps could not honour 6 tiles of road clearance and 10-14 tiles between mobs.
# Pick single spots instead: open ground, 4+ tiles from every street (the town's own clearance; the rest of the Basin keeps 6), 10 apart.
ROADCH = set(k for k, v in LEG.items() if v.get('road')) if 'LEG' in globals() else set('rkbL')
road_pts = [(x, y) for y in range(ROWS) for x in range(COLS) if z.g[y][x] in ROADCH]
def road_dist(x, y):
    return min((math.hypot(x - rx, y - ry) for rx, ry in road_pts if abs(rx - x) < 8 and abs(ry - y) < 8), default=99)
def open_ground(x, y):
    return all(walk(x + dx, y + dy) and z.g[int(y + dy)][int(x + dx)] not in WET for dx in (-0.8, 0, 0.8) for dy in (-0.8, 0, 0.8))
SALLOW = [(14, 98, 144, 130)]   # west of the Old Town Hall's no-spawn block
sal_cands = [(x + 0.5, y + 0.5) for x0, y0, x1, y1 in SALLOW for y in range(y0, y1) for x in range(x0, x1)
             if open_ground(x + 0.5, y + 0.5) and road_dist(x + 0.5, y + 0.5) > 4.2 and clear(x + 0.5, y + 0.5) and math.hypot(x - 86.2, y - 117.4) > 14 and all(math.hypot(x - r[0], y - r[1]) > 14.5 for r in E.get('rifle', []) + [[137, 93]])]   # the riflemen end up near (137, 93) after the road pass
picked = []
def sallow(key, anchors, per, lv, gap, want):
    out = E.setdefault(key, [])
    for cx, cy in anchors:
        near = sorted(sal_cands, key=lambda c: math.hypot(c[0] - cx, c[1] - cy)); got = 0
        for c in near:
            if got >= per or len(out) >= want: break
            if all(math.hypot(c[0] - o[0], c[1] - o[1]) >= max(gap, og) for o, og in picked):
                picked.append((c, gap)); out.append([round(c[0], 1), round(c[1], 1), lv[len(out) % len(lv)]]); got += 1
# siltborn first (they carry the 8-kill quest), then sentinels (6-kill quest); both melee, so 10 tiles apart
sallow('silt', [(28, 103), (48, 114), (72, 103), (114, 114), (128, 125), (60, 125), (22, 124), (95, 125), (36, 112), (86, 104), (120, 100), (140, 124)], 1, [19, 20], 10.6, 12)
sallow('sentinel', [(124, 103), (138, 114), (110, 123), (146, 103), (80, 125), (100, 100), (60, 108), (30, 120)], 1, [20], 10.6, 8)
print('old sallow:', len(E['silt']), 'siltborn,', len(E['sentinel']), 'sentinels')
for k, v in E.items(): z.put('enemies', k, v)
z.put('rares', 'snapjaw', [152, 30]); z.put('rares', 'kettering', [36.4, 87.4]); z.put('rares', 'bellringer', [86.2, 117.4])

SUB = [
    ['db_reedwatch', 'Reedwatch Camp', 'The Flooded-Out & Tamar Caravans · Campfire', CAMP[0] - 2, CAMP[1] - 2, CAMP[2] + 2, CAMP[3] + 2],
    ['db_lowmark', 'Lowmark', 'Open Hearth Stilt Outpost · Inn, Store & Wayshrine', LOW[0] - 3, LOW[1] - 3, LOW[2] + 3, LOW[3] + 3],
    ['db_hall', 'The Old Town Hall', 'The Sunken Archive lies beneath (Lv 20)', 146, 109, 168, 131],
    ['db_bell', 'Bell Tower Square', 'Old Sallow (Lv 19–20)', 80, 109, 102, 120],
    ['db_sallow', 'Old Sallow', 'The Drowned Town (Lv 19–20)', 12, 96, 170, 135],
    ['db_islands', 'The Reed Islands', 'Plaugist Squatters (Lv 19)', 104, 64, 136, 84],
    ['db_westbraid', 'The West Braid', 'The Deepvein Dredge (Lv 18–19)', 12, 56, 50, 96],
    ['db_eastbraid', 'The East Braid', 'The Halcyon Dredge (Lv 19)', 128, 46, 178, 96],
    ['db_braids', 'The Braids', 'Three Channels & the Meridian Dredge (Lv 18–19)', 0, 44, 180, 96],
    ['db_mudflats', 'The Mudflats', 'Survey Stakes & Snappers (Lv 18)', 110, 4, 178, 44],
    ['db_reeds', 'The Reed Beds', 'Reed-Squatters (Lv 18)', 2, 14, 48, 50],
    ['db_mouth', 'The Thorn Mouth', 'Where the River Thorn Comes In (Lv 18)', 0, 0, 180, 44],
]
for s in SUB: z.add('subzones', s)
for l in [['Reedwatch Camp', 93, 10.4], ['Lowmark', 61, 59.4], ['The Thorn Mouth (Lv 18)', 52, 6], ['The Mudflats (Lv 18)', 146, 12], ['Reed Beds', 22, 26],
          ['West Braid · Deepvein dredge', 30, 92], ['Middle Braid · Meridian dredge', 98, 92], ['East Braid · Halcyon dredge', 152, 46], ['Reed Islands', 120, 64],
          ['Old Sallow (Lv 19–20)', 90, 97], ['Bell tower', 91, 104], ['Old town hall', 157, 108], ['The sluice-wall', 60, 134],
          ['← Thornmere', 30, 7.6], ['Ashen Quarry ↑', 132, 7.6], ['← Sunscar Deep · closed', 14, 104], ['Fallowmarch · closed →', 162, 100]]:
    z.add('labels', l)
for t in [['↑ NORTH TO THORNMERE VALE', 30, 6.2], ['↑ UP TO THE ASHEN QUARRY', 130, 6.2], ['REEDWATCH CAMP', 93, 9.6], ['LOWMARK · OPEN HEARTH', 61, 60.4],
          ['OLD SALLOW', 90, 96.6], ['THE SUNKEN ARCHIVE · SEALED', 151.6, 130.2], ['WEST TO SUNSCAR DEEP · NO WAY YET', 18, 112.4], ['EAST TO FALLOWMARCH · NO WAY YET', 160, 99.4],
          ['THE ACCORD SLUICE-WALL · YC 28', 60, 130]]:
    z.add('labels_world', t)
print(z.save(), len(deco), 'deco')
