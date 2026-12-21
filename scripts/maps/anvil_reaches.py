"""Anvil Reaches (v0.22.4 remap) · Lv 12–17 · 180 × 135 tiles · run: python3 scripts/maps/anvil_reaches.py

You climb. The Ore Road switchbacks up from Ironhearth's North Gate (south edge) through the Lower Slopes (crag rams,
ore convoys, Lv 12–13). Brasshollow, the free miners' town, sits just off the road on the lower slopes under Anvil Rock.
A cliff band shuts the slopes off from the terraces above: the way up is the road through
Station Nine, or (v0.27.7) one of two side climbs, Brasshollow's north road and the east road from the Emberrun bridge. The road runs through
Station Nine, the Deepvein company town, behind a palisade (Lv 13–15). From the station the terrace road runs west to the
smelters of the Slag Terraces (Lv 14–16) and Brin's lookout; the scrap road runs east over the Emberrun to the
Firstforged graveyard (Lv 15–16) and Slagg. Above a second cliff band (three climbs) lie the scree and snow of the
Greyspine Foothills (Lv 16–17) and, at the top of the road, the sealed head of Shaft Nine. The Emberrun begins as a frozen
fall under the peaks and runs down past Station Nine, over both cliff bands, to Ironhearth. West: cliffs down to the
Woods (closed). East: the Greyspine (closed).
"""
import math, random
from zonekit import Zone, catmull

LEG = {
    'o': {'tile': 'tile_rock', 'color': '#5c574f'},
    's': {'tile': 'tile_scree', 'color': '#76705f'},
    'n': {'tile': 'tile_snow', 'color': '#dfe6ee'},
    'L': {'tile': 'tile_slag', 'color': '#2a2220'},
    'S': {'tile': 'tile_scrap', 'color': '#4e4238'},
    'y': {'tile': 'tile_gravel', 'color': '#3d3a3a'},
    'R': {'tile': 'tile_rail', 'color': '#5a4a3a'},
    'd': {'tile': 'tile_path', 'color': '#6b5638', 'tint': 'rgba(60, 50, 40, 0.25)'},                 # trodden town ground
    'r': {'tile': 'tile_haulroad', 'color': '#6a6255', 'road': 1, 'edge': 'rgba(20, 16, 10, 0.26)'},
    'p': {'tile': 'tile_bh_flag', 'color': '#55555e', 'road': 1, 'edge': 'rgba(20, 16, 10, 0.22)'},
    'c': {'tile': 'tile_cliff', 'color': '#4a443c', 'solid': 1, 'shade': 0.55, 'edge': 'rgba(0, 0, 0, 0.34)'},
    'P': {'tile': 'tile_aq_palisade', 'color': '#6a4a2c', 'solid': 1, 'edge': 'rgba(0, 0, 0, 0.3)'},
    'w': {'tile': 'tile_water', 'color': '#3b6fa0', 'solid': 1, 'water': 1, 'edge': 'rgba(210, 236, 250, 0.35)'},
    'W': {'tile': 'tile_water', 'color': '#9cc4e4', 'solid': 1, 'water': 1, 'tint': 'rgba(236, 246, 255, 0.5)'},   # falls over a cliff
    'i': {'tile': 'tile_water', 'color': '#cfe3f0', 'solid': 1, 'tint': 'rgba(214, 232, 246, 0.78)', 'edge': 'rgba(60, 90, 120, 0.4)'},   # the frozen fall
    'b': {'tile': 'tile_bridge', 'color': '#7a5a3a', 'road': 1},
}
z = Zone('anvil_reaches', 180, 135, 'o', LEG)
R = random.Random(44)

# ---- the mountain: snow on top, scree below it, rock everywhere else
SNOWLINE = [(0, 28), (20, 30), (40, 27), (60, 31), (80, 27), (100, 30), (120, 26), (140, 31), (160, 27), (180, 30)]
z.poly([(0, 0), (180, 0)] + SNOWLINE[::-1], 'n')
z.poly(SNOWLINE + [(180, 49), (0, 49)], 's')
for cx, cy, rx, ry, sd in [(140, 104, 14, 8, 1), (30, 124, 12, 7, 2), (152, 128, 10, 6, 3), (60, 90, 10, 5, 4)]:
    z.blob(cx, cy, rx, ry, 's', seed=sd, only='o')
z.blob(40, 66, 35, 16, 'L', seed=5, only='os')                 # the Slag Terraces
z.blob(148, 64, 24, 14, 'S', seed=6, only='os')                # the Scrapfield
z.blob(62, 106, 21, 12, 'd', seed=7, only='os')                # Brasshollow's trodden ground

# ---- cliffs: the peaks (closed), the Woods side (closed), the Greyspine (closed), and the two bands you climb through
z.poly([(0, 0), (180, 0), (180, 4), (160, 6), (140, 3), (126, 5), (114, 5), (100, 3), (80, 6), (60, 3), (40, 6), (20, 3), (0, 5)], 'c')
z.poly([(0, 0), (6, 0), (8, 20), (5, 40), (9, 60), (6, 80), (10, 100), (7, 120), (9, 135), (0, 135)], 'c')
z.poly([(180, 0), (174, 0), (172, 20), (175, 40), (170, 60), (173, 80), (169, 100), (172, 120), (170, 135), (180, 135)], 'c')
UPPER = [(6, 47), (30, 46), (50, 48), (70, 46), (82, 47.6), (100, 47), (120, 46), (140, 48), (160, 46), (176, 47)]
z.path(UPPER, 3.0, 'c')
for x1, x2, ch in [(21, 28, 's'), (91, 100, 's'), (145, 153, 's')]:          # the three climbs
    for y in range(40, 54):
        for x in range(x1, x2):
            if z.g[y][x] == 'c': z.g[y][x] = ch
LOWER_W = [(6, 86), (24, 84), (40, 85), (56, 81), (70, 79), (80.5, 72.4)]
LOWER_E = [(113.4, 72.4), (122, 74), (134, 78), (150, 82), (164, 82), (176, 84)]
z.path(LOWER_W, 3.0, 'c'); z.path(LOWER_E, 3.0, 'c')
for x1, x2 in [(48, 55), (146, 153)]:          # v0.27.7: two climbs through the lower band, so the terraces and the scrapfield have their own way up
    for y in range(74, 90):
        for x in range(x1, x2):
            if z.g[y][x] == 'c': z.g[y][x] = 's'

# ---- Station Nine: gravel yard behind a palisade, gates on all four sides
ST = (80, 50, 114, 72)
z.rect(*ST, 'y')
z.rect(80, 50, 114, 51, 'P'); z.rect(80, 71, 114, 72, 'P'); z.rect(80, 50, 81, 72, 'P'); z.rect(113, 50, 114, 72, 'P')
z.rect(93, 50, 98, 51, 'y'); z.rect(93, 71, 98, 72, 'y'); z.rect(80, 60, 81, 64, 'y'); z.rect(113, 60, 114, 64, 'y')
z.rect(81, 68, 113, 69, 'R')

# ---- the Emberrun: a frozen fall under the peaks, then down past the station and over both cliff bands
EMB = [(120, 4), (118, 14), (121, 24), (117, 34), (120, 44), (123, 54), (122, 64), (124, 74), (128, 86), (126, 98), (130, 110), (127, 122), (129, 136)]
z.path(EMB, 3.0, 'W', only='c')
z.path(EMB, 3.0, 'w', only='onsLSydr')
z.path([(120, 3), (119.6, 10)], 4.0, 'i')
z.add('lines', {'kind': 'river', 'pts': [list(p) for p in catmull(EMB, 2.0)]})

# ---- roads
ORE = [(112, 136), (112.6, 127), (108, 120.6), (99, 115.6), (104, 111.8), (113, 107.6), (110, 100), (101, 94.6), (96.2, 88), (95.4, 80),
       (95.4, 72), (95.4, 50), (95, 44), (91, 38), (96, 31), (98, 24), (94, 18), (95, 14)]
ROADS = [
    (ORE, 3.0),
    ([(76, 106.4), (84, 108.6), (92, 111.8), (100, 114.6)], 2.6),                          # Brasshollow spur
    ([(80, 62), (70, 61.6), (58, 60), (44, 58.4), (32, 57.6), (21, 57)], 2.6),           # terrace road to Brin's lookout
    ([(28, 57.6), (26, 52), (24, 46), (26, 40), (32, 36)], 2.2),                         # terrace climb
    ([(26, 40), (32, 36), (48, 33.6), (66, 32.4), (84, 33), (94, 34.6)], 2.0),           # foothill trail west
    ([(97, 30), (110, 30.4), (120, 30), (132, 31), (142, 34), (148, 40), (149, 46), (150, 53)], 2.0),   # foothill trail east, down the scrap climb
    ([(80, 62), (114, 62)], 3.0),                                                          # the station street
    ([(114, 62), (124, 61.4), (136, 62.4), (146, 64), (154, 69)], 2.6),                  # scrap road to Slagg
    ([(110, 100.6), (118, 99), (126, 98), (136, 98)], 2.0),                               # ram track over the Emberrun
    ([(60, 97), (56, 91), (52, 85), (52, 77), (55, 69), (58, 61)], 2.6),                   # v0.27.7 Brasshollow's north road up to the terraces
    ([(136, 98), (142, 93), (147, 87), (150, 80), (151, 74), (154, 69)], 2.6),              # v0.27.7 the east road up to the Scrapfield
]
for pts, wd in ROADS: z.path(pts, wd, 'r', only='onsLSyd')
for pts, wd in ROADS: z.path(pts, wd, 'b', only='w')
z.rect(47, 100, 77, 113, 'p')                                 # Brasshollow square

# ---- Brasshollow
B = [
    ['prop_bh_house_0', 45.6, 100], ['prop_bh_inn', 49.8, 100, 'THE PAID-UP PICK · INN', '#fde68a'],
    ['prop_bh_hall', 56, 100, "FREE MINERS' HALL", '#fdba74'], ['prop_bh_store', 61.6, 100, 'BRASSHOLLOW PROVISIONS', '#fde68a'],
    ['prop_bh_house_1', 66.6, 100], ['prop_bh_house_0', 71, 100],
    # Station Nine, along the north side of the street
    ['prop_st_bunk', 81.4, 60.4], ['prop_st_bunk', 86.4, 60.4], ['prop_st_office', 98, 60.4, 'DEEPVEIN DEBT OFFICE · STATION NINE', '#fca5a5'],
    ['prop_st_bunk', 105, 60.4],
]
for b in B: z.add('buildings', b)

# ---- props: [key, x, bottom y, solid]
P = [
    ['prop_ww_lookout', 16, 57.6, 1], ['prop_ar_anvilrock', 36, 114.6, 0],
    ['prop_orecart', 84, 68.9], ['prop_orecart', 89, 68.9], ['prop_orecart', 102.4, 68.9], ['prop_orecart', 108, 68.9],
    ['prop_orecart', 101.6, 119.2, 1], ['prop_orecart_empty', 104.2, 119.6, 1], ['prop_tv_crates', 83.4, 53.6, 1], ['prop_tv_crates', 109.6, 53.4, 1],
    ['prop_noticepost', 99.6, 113.2, 1],
    ['prop_slagheap', 40, 55], ['prop_slagheap', 12, 73], ['prop_slagheap', 57, 72], ['prop_slagheap', 67, 75],
]
BOULDERS = [(104, 92), (120, 106), (140, 94), (158, 100), (146, 118), (164, 130), (118, 124), (84, 124), (70, 128), (52, 126), (22, 112), (16, 92),
            (34, 96), (84, 94), (120, 84), (60, 40), (40, 40), (76, 38), (112, 40), (134, 42), (160, 40), (30, 14), (66, 8), (140, 12), (164, 18), (108, 10)]
for x, y in BOULDERS: P.append(['prop_boulder', x, y])
for p in P: z.add('props', p)
LAMPS = [(47.6, 113.4), (76.4, 113.4), (76.4, 101), (82, 109.6), (90, 112.6), (92.2, 74.2), (98.6, 74.2), (92.2, 49.2), (98.6, 49.2),
         (92.4, 59.6), (92.4, 64.6), (98.4, 64.6), (78.6, 59.4), (115.4, 59.4), (109.4, 130), (114.8, 130), (22.8, 55.4)]
for x, y in LAMPS: z.add('lamps', [x, y])

z.put('lists', 'smelters', [[16, 66], [34, 53.6], [50, 66], [22, 76], [44, 78], [62, 53.6]])
z.put('lists', 'scraps', [[133, 55], [143, 57.4], [155.5, 53.8], [165.5, 61.3], [138, 73.8], [160.5, 75], [150.5, 71.3], [168, 53]])
z.put('lists', 'pools', [[26, 64, 50], [37, 73, 44], [56, 55, 40], [10, 58, 36]])
z.put('lists', 'station', list(ST))

# ---- the road's furniture: ore carts for Hild's convoy, the Foremen's guards along the switchbacks
line = catmull(ORE, 0.25)
def along(y, side):   # the first point on the road (from the bottom) at height y, pushed `side` tiles across it
    for i in range(1, len(line)):
        (x0, y0), (x1, y1) = line[i - 1], line[i]
        if (y0 - y) * (y1 - y) <= 0 and y0 != y1:
            t = (y - y0) / (y1 - y0); x = x0 + (x1 - x0) * t
            dx, dy = x1 - x0, y1 - y0; n = math.hypot(dx, dy)
            return [round(x - dy / n * side, 2), round(y + dx / n * side, 2)]
    raise ValueError(y)
z.put('objs', 'carts', [along(117, 2.2), along(102, -2.2), along(84, 2.2)])
CONVOY = [along(y, s) for y, s in [(124, -2.4), (110, 2.4), (97, -2.4), (90, 2.4), (82, -2.4), (76, 2.4)]]

SP = {
    'inn_door': [49.8 + 76 / 32, 100 + 18 / 32], 'store_door': [61.6 + 56 / 32, 100 + 18 / 32], 'hearth': [61.6, 106.4], 'wayshrine': [51, 105.4],
    'anvil': [62.6, 111.6], 'shaft': [95, 12], 'headframe': [111.2, 60.4], 'anvilrock': [36, 114.6], 'falls': [119.8, 6.6],
    'gate_ih': [112, 133.4], 'in_ih': [112, 130.4],
    'st_gate_s': [95.5, 71.5], 'st_gate_n': [95.5, 50.5], 'st_gate_w': [80.5, 62], 'st_gate_e': [113.5, 62],
    'hild': [58, 102.2], 'bram': [55.4, 103], 'bhboard': [73, 102.6], 'ketta': [74.6, 108.4], 'venn': [51.6, 110.6], 'durra': [59.4, 110.8], 'maelis': [67.6, 110.6],
    'brin': [20.4, 58.6], 'mott': [81.8, 70], 'slagg': [157, 71.2],
}
for k, v in SP.items(): z.put('spots', k, v)
z.put('objs', 'notices', [[83.2, 64.9], [89.7, 64.9], [110.3, 64.9]])
z.put('objs', 'desks', [[98.6, 65.8], [101.2, 65.8], [103.8, 65.8], [106.4, 65.8]])
z.put('objs', 'contract', [103.3, 61.2])
z.put('objs', 'bunks', [[83.3, 61.1], [88.3, 61.1], [106.9, 61.1], [111.2, 61.3]])

# ---- enemies ([x, y, level]); same kinds, names, specials and level bands as before
E = {
    'ram': [[132, 92, 12], [144, 88, 13], [156, 94, 12], [140, 100, 13], [152, 106, 12], [164, 112, 13], [136, 114, 12], [150, 120, 13],
            [162, 126, 12], [140, 128, 13], [30, 120, 12], [22, 104, 13]],
    'convoy': [p + [12 + i % 2] for i, p in enumerate(CONVOY)],
    'guard': [[88, 63, 13], [101, 64.2, 14], [108.6, 63, 15], [87.5, 66.6, 13], [105, 70, 14], [95.2, 55.6, 15]],
    'tally': [[90.7, 66.6, 13], [97.6, 69.6, 14], [99, 67.2, 15], [111.3, 67.2, 13], [93.4, 63.2, 14], [85.6, 63.4, 15]],
    'smelt': [[18, 69, 14], [36, 56.6, 15], [52, 69, 16], [24, 79.4, 14], [46, 79.6, 15], [64, 56.4, 16], [30, 62, 14]],
    'hound': [[10, 63, 14], [20, 61.4, 15], [30, 68, 14], [38, 71, 15], [30, 78, 14], [14, 78, 15], [26, 53.6, 14], [46, 52.6, 15]],
    'husk': [[138, 54.6, 15], [148, 56, 16], [160.5, 58.6, 15], [168, 67.5, 16], [143, 76, 15], [162, 66, 16], [164, 75.5, 15], [153, 60.6, 16]],
    'stalk': [[20, 22, 16], [32, 17, 17], [42, 25, 16], [16, 36, 17], [58, 20, 16], [68, 12, 17], [132, 16, 16], [146, 22, 17], [158, 34, 16], [152, 10, 17]],
    'sentry': [[88, 17.4, 17], [102, 17.4, 17], [95, 22, 17]],
}
for k, v in E.items(): z.put('enemies', k, v)
z.put('rares', 'crane', [100.8, 63.6]); z.put('rares', 'scrapking', [162, 56]); z.put('rares', 'whitemane', [16, 10])

# ---- pines: woods on the lower slopes, thinner on the scree, a few snow pines; never on roads, cliffs, water, slag or yards
def near(chs, x, y, r):
    for yy in range(int(y - r), int(y + r) + 1):
        for xx in range(int(x - r), int(x + r) + 1):
            if 0 <= xx < z.cols and 0 <= yy < z.rows and z.g[yy][xx] in chs: return True
    return False
CLEAR = [(95, 13, 7), (36, 113, 6), (62, 106, 19), (16, 57, 4), (112, 132, 4), (97, 61, 20), (120, 7, 5)]
STANDS = [(30, 100, 14, 0.12), (78, 124, 12, 0.11), (160, 118, 10, 0.06), (20, 130, 10, 0.1), (150, 40, 10, 0.07), (40, 38, 10, 0.07)]
trees = []
for y in range(3, z.rows - 2):
    for x in range(2, z.cols - 2):
        ch = z.g[y][x]
        if ch not in 'osn': continue
        d = {'o': 0.035, 's': 0.022, 'n': 0.012}[ch]
        if ch == 'o' and x > 131 and y > 86: d = 0.012                       # the ram pastures stay open
        for cx, cy, r, cd in STANDS:
            if math.hypot(x - cx, y - cy) < r: d = cd
        if R.random() > d: continue
        tx, ty = x + R.random(), y + R.random()
        if near('rbwWicPpdLSyR', tx, ty, 2.0) or near('c', tx, ty, 1.2) or any(math.hypot(tx - a, ty - b) < r for a, b, r in CLEAR): continue
        if any(math.hypot(tx - t[0], ty - t[1]) < 1.8 for t in trees[-60:]): continue
        trees.append([round(tx, 2), round(ty, 2), 22 + R.randint(0, 10), 1 if ch == 'n' else 0])
for t in trees: z.add('trees', t)

SUB = [
    ['ar_brass', 'Brasshollow', "Free Miners' Town · Inn, Store & Wayshrine", 42, 94, 82, 118],
    ['ar_shaft', 'Shaft Nine', 'Sealed Deepvein Shaft Head (Lv 17)', 80, 0, 112, 26],
    ['ar_station', 'Station Nine', 'Deepvein Company Town (Lv 13–15)', 79, 49, 115, 73],
    ['ar_slag', 'The Slag Terraces', 'Hollowforged Smelters (Lv 14–16)', 0, 48, 79, 84],
    ['ar_scrap', 'The Scrapfield', 'Firstforged Graveyard (Lv 15–16)', 115, 48, 180, 84],
    ['ar_foothills', 'Greyspine Foothills', 'Snowline & Stalker Country (Lv 16–17)', 0, 0, 180, 48],
    ['ar_road', 'The Ore Road', 'Deepvein Haul Road (Lv 12–13)', 0, 0, 180, 135],
]
for s in SUB: z.add('subzones', s)
for l in [['Brasshollow', 62, 97.4], ['Station Nine (Lv 13–15)', 97, 76.4], ['The Slag Terraces (Lv 14–16)', 38, 51.4], ['The Scrapfield (Lv 15–16)', 148, 51.4],
          ['Greyspine Foothills (Lv 16–17)', 42, 14], ['The Lower Slopes (Lv 12–13)', 148, 98], ['Anvil Rock', 36, 118.6],
          ['Frozen Falls', 132, 9], ['↓ Ironhearth', 112, 128], ['Greyspine (closed)', 165, 88], ['Cliffs · Woods (closed)', 22, 92]]:
    z.add('labels', l)
for t in [['SOUTH TO IRONHEARTH · NORTH GATE', 112, 134.6], ['STATION NINE · DEEPVEIN COMPANY LAND', 95.5, 75.2], ['← BRASSHOLLOW', 96, 110.8],
          ['SLAG TERRACES ←', 74.6, 59.4], ['→ THE SCRAPFIELD', 120.2, 59.6], ['ANVIL ROCK', 36, 116], ["BRIN'S LOOKOUT", 16, 53.4],
          ['FROZEN FALLS · SOURCE OF THE EMBERRUN', 111, 11.4], ['THE GREYSPINE · NO PASS', 166, 92]]:
    z.add('labels_world', t)
print(z.save(), len(trees), 'trees')
