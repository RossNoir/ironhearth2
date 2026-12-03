"""Thornmere Vale (v0.22.3 remap) · Lv 6–12 · 180 × 126 tiles · run: python3 scripts/maps/thornmere.py

Thornmere Crossing stands in the wedge where two streams meet: Mosswater Creek (from the Woods, north-west) and the
Emberrun (from Ironhearth, north-east). Below the confluence they are the River Thorn, running south-west then south to
the Drowned Basin. Three bridges make the town: the West Bridge (Mill-Race road), the East Bridge (Vale Road, Ridge Road)
and the Old Stone Bridge downstream (farms ↔ Seep). Levels run clockwise from the Woods road in the north-west:
North Meadow (6–7) → the Mill-Race and Bramblewick Farms (7–9) → Pylon Ridge (8–10) → Seep Holding and Millward Yard
(10–11). The Vale Road from Ironhearth's South Gate comes in at the top; the Ridge Road leaves east for the Ashen Quarry;
the old causeway south is flooded; since v0.26 planks cross it to the Drowned Basin.
"""
import math, random
from zonekit import Zone, catmull

LEG = {
    'v': {'tile': 'tile_vale_grass', 'color': '#5a7f3a'},
    'g': {'tile': 'tile_grass', 'color': '#3c6b35'},
    'm': {'tile': 'tile_vale_grass', 'color': '#6a8a40', 'tint': 'rgba(255, 240, 150, 0.08)'},   # meadow
    'F': {'tile': 'tile_field', 'color': '#b39a4a'},
    'X': {'tile': 'tile_field_blight', 'color': '#7a6a40'},
    'B': {'tile': 'tile_blight', 'color': '#4a5a30'},
    'y': {'tile': 'tile_gravel', 'color': '#5a5550'},
    'R': {'tile': 'tile_rail', 'color': '#6b7389'},
    'r': {'tile': 'tile_path', 'color': '#7a6040', 'road': 1, 'edge': 'rgba(20, 16, 10, 0.26)'},
    'p': {'tile': 'tile_plaza', 'color': '#a89878', 'road': 1, 'edge': 'rgba(20, 16, 10, 0.2)'},
    'd': {'tile': 'tile_path', 'color': '#6b5638'},                                            # packed earth (yards), not a road
    'w': {'tile': 'tile_water', 'color': '#3b6fa0', 'solid': 1, 'water': 1, 'edge': 'rgba(210, 236, 250, 0.35)'},
    'b': {'tile': 'tile_bridge', 'color': '#7a5a3a', 'road': 1},
    'k': {'tile': 'tile_plaza', 'color': '#8a8576', 'road': 1, 'tint': 'rgba(60, 60, 70, 0.25)'},  # the old stone bridge
}
z = Zone('thornmere', 180, 126, 'v', LEG)
R = random.Random(33)

# ---- ground regions
z.blob(40, 14, 44, 16, 'm', seed=1)                         # North Meadow (both sides of the creek)
z.blob(24, 46, 26, 16, 'g', seed=2)                         # the Mill-Race banks
z.blob(146, 28, 34, 22, 'g', seed=4)                        # Pylon Ridge
z.blob(116, 94, 24, 17, 'B', seed=5)                        # Seep Holding
z.rect(132, 70, 180, 126, 'y')                              # Millward Yard
z.blob(132, 74, 8, 6, 'y', seed=6)
for y in (112, 116): z.rect(120, y, 180, y + 1, 'R')         # the depot line, east (future: Halcyon)
FIELDS = [(10, 70, 20, 80, 'F'), (26, 68, 36, 78, 'X'), (8, 86, 18, 98, 'X'), (42, 86, 54, 98, 'X'), (12, 104, 24, 116, 'F'), (38, 104, 50, 114, 'X')]
for x1, y1, x2, y2, ch in FIELDS: z.rect(x1, y1, x2, y2, ch)

# ---- water: Mosswater (NW), the Emberrun (NE), the River Thorn below the confluence
MW = [(30, -1), (38, 16), (54, 32), (72, 44), (90, 52)]
EM = [(122, -1), (118, 16), (110, 32), (98, 46), (90, 52)]
TH = [(90, 52), (84, 64), (78, 80), (80, 96), (86, 112), (88, 127)]
z.path(MW, 2.6, 'w'); z.path(EM, 2.8, 'w'); z.path(TH, 4.2, 'w')
z.blob(90, 52.5, 3.4, 2.6, 'w', seed=2)

# ---- the Crossing (in the wedge between the streams)
z.rect(78, 30, 99, 40, 'p')                                 # the square
z.rect(100, 22, 107, 29, 'd')                               # Brask's militia yard
z.rect(62, 14, 70, 20, 'd')                                 # Tobin's stone yard
z.rect(70, 32, 77, 39, 'd', only='vgm')                     # Tamar caravan camp

# ---- roads (bridges where a road meets water)
ROADS = [
    ([(36, 0), (44, 14), (58, 22), (72, 28), (79, 32)], 2.8),                      # Mill-Race Road from the Woods
    ([(124, 0), (121, 14), (114, 30), (108, 38), (99, 36)], 2.8),                  # Vale Road from Ironhearth, over the East Bridge
    ([(108, 38), (124, 34), (144, 30), (162, 28), (180, 28)], 2.8),               # Ridge Road east to the Quarry
    ([(64, 22), (101, 22)], 2.2),                                                 # Crossing back lane
    ([(79, 39), (72, 40.6), (66, 42.6), (56, 44), (42, 46), (26, 47)], 2.6),      # the Mill-Race road west, over the West Bridge
    ([(44, 46), (42, 60), (38, 76), (32, 92), (28, 104)], 2.4),                    # farm lane
    ([(32, 92.6), (18, 94.6)], 2.2),                                              # farmyard
    ([(38, 76), (56, 78), (70, 79), (86, 80), (98, 82), (112, 86)], 2.6),         # over the Old Stone Bridge to the Seep
    ([(108, 38), (104, 50), (102, 62), (108, 74), (116, 86)], 2.4),                # east bank down to the Seep
    ([(103, 58), (124, 66), (142, 80), (152, 94), (154.6, 100.6)], 2.6),         # spur to Millward Yard and the depot
    ([(58, 79), (66, 96), (74, 110), (78, 127)], 2.4),                            # the old causeway (flooded at the south end)
    ([(36, 8), (24, 9), (12, 12)], 1.8),                                          # meadow footpath over Mosswater
    ([(88, 40), (88, 45.6)], 2.0),                                                # to the Lampworks
]
for pts, wd in ROADS:
    z.path(pts, wd, 'r', only='vgmFXBydR')
for pts, wd in ROADS[:-1]:
    if pts is ROADS[7][0]: z.path(pts, wd + 0.6, 'k', only='w')                 # stone bridge
    else: z.path(pts, wd, 'b', only='w')
z.blob(76, 118, 6, 4.4, 'w', seed=8)                                            # the flood over the causeway
z.path([(74, 110), (78, 127)], 2.4, 'b', only='w')                               # v0.26: planks laid over the flood, south to the Drowned Basin
z.add('lines', {'kind': 'river', 'pts': [list(p) for p in catmull(TH, 2.0)]})

# ---- buildings
B = [
    ['prop_vale_inn', 79, 30, 'THE MILLRACE INN', '#fde68a'], ['prop_store', 85.2, 30, 'CROSSING STORE', '#fde68a'],
    ['prop_tv_hall', 90.6, 30, 'REEVE’S HALL', '#bef264'],
    ['prop_house_2', 67.6, 21], ['prop_house_0', 71.6, 21], ['prop_house_1', 83.6, 21], ['prop_house_2', 87.6, 21], ['prop_house_0', 95.6, 21],
    ['prop_tv_cottage', 59, 30, 'HEDGEWIFE’S COTTAGE', '#86efac'],
    ['prop_tv_workshop', 84, 45.6, 'ISELLE’S LAMPWORKS', '#fde68a'],
    ['prop_mill', 56.6, 38.4, 'MILL-RACE MILL', '#d6d3d1'],
    ['prop_house_2', 12.6, 93], ['prop_barn', 20, 93, 'BRAMBLEWICK FARM', '#fde68a'],
    ['prop_shed_1', 134.6, 78.4], ['prop_depot', 154.6, 100, 'MILLWARD DEPOT · SEALED BY MERIDIAN', '#7dd3fc'],
]
for b in B: z.add('buildings', b)

# ---- props: [key, x, bottom y, solid]
P = [
    # the Crossing: militia yard, caravan camp, herb beds, stone yard, lampworks
    ['prop_tv_dummy', 102.4, 25.6, 0], ['prop_tv_dummy', 105, 25.6, 0], ['prop_tv_dummy', 103.6, 28.4, 0], ['prop_tv_rack', 106, 23.6, 1],
    ['prop_tv_wagon', 71.6, 35.2, 1], ['prop_tv_wagon_b', 75.4, 34.2, 1], ['prop_tv_crates', 76.4, 37.8, 1],
    ['prop_tv_herbbed', 64.4, 29], ['prop_tv_herbbed_b', 67.4, 29], ['prop_tv_herbbed_b', 64.4, 31], ['prop_tv_herbbed', 67.4, 31],
    ['prop_tv_forge', 66.6, 17.6, 1], ['prop_tv_stones', 63, 17.9, 1], ['prop_tv_stones', 63.8, 15.9, 1], ['prop_anvil', 68.8, 18.4, 0],
    ['prop_tv_lamprack', 81.4, 46, 1],
    # the mill on Mosswater, the farms, a windmill, hay and thorns, the drowned orchard by the flood
    ['prop_ih_waterwheel', 62.6, 38.2, 1], ['prop_tv_windmill', 49, 82.6, 1],
    ['prop_hay', 24, 96], ['prop_hay', 30.6, 97], ['prop_hay', 9.6, 84], ['prop_hay', 14, 84.4], ['prop_hay', 40, 84],
    ['prop_aq_deadtree', 70, 112, 1], ['prop_aq_deadtree_b', 82, 118, 1], ['prop_aq_deadtree', 68, 120, 1], ['prop_noticepost', 76.6, 112.6, 1],
    # Millward Yard
    ['prop_signalbox', 140, 82, 1], ['prop_chute', 153.7, 100.9, 0], ['prop_tv_crates', 146, 98, 1], ['prop_orecart_empty', 132, 112.6, 1],
]
for (x, y) in [(28, 68), (46, 86), (28, 84), (46, 98), (8, 100), (22, 104), (54, 86), (56, 98), (102, 88), (54, 112), (40, 92), (12, 99.6)]: P.append(['prop_thorns', x, y])
for (x, y) in [(106, 87.6), (112, 95.6), (120, 86.6), (125, 102), (128, 94), (110, 108.6), (118, 110), (130, 88)]: P.append(['prop_drums', x, y + 0.25])
for p in P: z.add('props', p)
for (x, y) in [(79, 41.6), (89, 41.6), (98, 41.6), (77.6, 29.6), (98.6, 29.6), (66, 23.6), (80, 23.6), (92, 23.6), (100, 34), (60, 44), (52, 45.2), (107, 41), (103, 56)]:
    z.add('lamps', [x, y])
z.add('pools', [108, 88, 64]); z.add('pools', [120, 96, 84]); z.add('pools', [112, 104, 58]); z.add('pools', [126, 86, 50])
PY = [(126, 31.6), (136, 29.6), (146, 27.8), (156, 26.6), (166, 26.2), (173.4, 33), (173.4, 43)]
z.put('pylons', 'at', [list(p) for p in PY])

# ---- spots
SP = {
    'inn_door': [79 + 76 / 32, 30 + 18 / 32], 'store_door': [85.2 + 56 / 32, 30 + 18 / 32], 'hearth': [89, 35.2], 'wayshrine': [82.2, 35],
    'campfire': [73, 37.6], 'signal': [140, 82],
    'reeve': [96.8, 31.4], 'tvboard': [84.4, 38.6], 'sesh': [76.4, 39.4], 'brask': [99.2, 26.2], 'abra': [62.2, 31.4], 'tobin': [65.2, 20.4],
    'iselle': [88.8, 47], 'pell': [26.4, 94.8], 'osk': [141.8, 82.6],
    'gate_db': [77.6, 124.2], 'in_db': [77.4, 121.8], 'gate_ww': [36, 1.6], 'in_ww': [37.6, 4.4], 'gate_ih': [124, 1.6], 'in_ih': [123.6, 4.4], 'gate_aq': [178.8, 28], 'in_aq': [176.4, 28],
    'chute': [153.7, 101.6], 'in_chute': [152.2, 102.6], 'gate': [158.8, 100.6], 'relay': [171.2, 47.6], 'sluice': [61.4, 40],
}
for k, v in SP.items(): z.put('spots', k, v)
z.put('militia', 'rect', [100, 22, 107, 29])
z.put('objs', 'meters', [[127.6, 32.2], [137.6, 30.2], [147.6, 28.4]])
z.put('objs', 'crops', [[28, 70], [33, 75], [12, 90], [16, 95], [44, 89], [50, 95], [42, 108]])
z.put('objs', 'manifests', [[144, 86.6], [150.6, 92], [168, 95.6], [146, 106], [167, 108.6]])
z.put('objs', 'cellcrates', [[110, 84.4], [114, 82.6], [122, 83.6], [126.6, 82]])
z.put('objs', 'drums', [[106, 92], [116, 101], [126, 100], [131, 92], [112, 109]])

# ---- enemies ([x, y, level]); same kinds, levels and specials as before
E = {
    'briar': [[14, 14, 6], [18.6, 10, 7], [10.4, 18.6, 6], [22, 20, 7], [52, 8, 6], [57, 12, 7], [80, 8, 6], [86, 12.4, 7], [92, 6, 6], [6, 26, 7]],
    'mire': [[16, 36, 8], [21, 40, 9], [12, 44, 8], [36, 52, 9], [41, 55, 8], [10, 56, 9], [28, 34, 8]],
    'mire2': [[104, 96, 10], [128, 106, 10], [114, 114, 10]],
    'thorn': [[30, 64, 7], [33, 80.6, 8], [24, 82, 7], [8, 84, 8], [6, 92, 7], [46, 100, 8], [52, 92, 7], [58, 88, 8]],
    'thorn2': [[16, 120, 9], [24, 122, 9], [44, 118, 9], [52, 120, 9]],
    'warden': [[130, 22, 8], [138, 21, 9], [148, 19.6, 8], [152, 38, 9], [142, 40, 8], [160, 40, 9]],
    'hollow': [[130, 8, 9], [142, 10, 10], [156, 8, 9], [166, 14, 10], [174, 8, 9], [162, 20, 10]],
    'ywarden': [[138, 90, 10], [144, 94, 11], [166, 86, 10], [172, 92, 11], [150, 112, 10], [140, 104, 11], [170, 118, 10], [162, 122, 11]],
    'yhollow': [[136, 98, 10], [172, 104, 11], [158, 84, 10], [146, 120, 11]],
    'plaug': [[104, 86, 10], [110, 92, 11], [118, 90, 10], [124, 94, 11], [128, 100, 10], [116, 104, 11], [122, 108, 10], [108, 102, 11]],
}
for k, v in E.items(): z.put('enemies', k, v)
z.put('rares', 'silt', [120, 98]); z.put('rares', 'sorrel', [160, 106])

# ---- trees: copses and hedgerows, never on roads, water, fields, yards or the square
def near(ch_set, x, y, r):
    for yy in range(int(y - r), int(y + r) + 1):
        for xx in range(int(x - r), int(x + r) + 1):
            if 0 <= xx < z.cols and 0 <= yy < z.rows and z.g[yy][xx] in ch_set: return True
    return False
CLEAR = [(88, 34, 16), (66, 18, 6), (60, 32, 6), (56, 38, 6), (20, 92, 8), (155, 98, 14), (140, 82, 5), (49, 81, 4), (36, 3, 6), (124, 3, 6), (176, 28, 5), (76, 114, 9)]
COPSES = [(8, 50, 10, 0.16), (60, 60, 9, 0.14), (140, 54, 10, 0.16), (100, 12, 8, 0.12), (6, 118, 8, 0.14), (64, 104, 8, 0.12), (172, 62, 8, 0.15), (40, 30, 6, 0.1)]
trees = []
for y in range(3, z.rows - 2):
    for x in range(2, z.cols - 2):
        ch = z.g[y][x]
        if ch not in 'vgm': continue
        d = 0.012 if ch != 'g' else 0.03
        for cx, cy, r, cd in COPSES:
            if math.hypot(x - cx, y - cy) < r: d = cd
        if R.random() > d: continue
        tx, ty = x + R.random(), y + R.random()
        if near('rbwkFXBydpR', tx, ty, 2.2) or any(math.hypot(tx - a, ty - b) < r for a, b, r in CLEAR): continue
        if any(math.hypot(tx - t[0], ty - t[1]) < 1.6 for t in trees[-40:]): continue
        trees.append([round(tx, 2), round(ty, 2), 22 + R.randint(0, 10)])
for t in trees: z.add('trees', t)

SUB = [
    ['tv_crossing', 'Thornmere Crossing', "Reeve's Hall, Millrace Inn & Wayshrine", 56, 12, 109, 50],
    ['tv_yard', 'Millward Yard', 'Seized Open Hearth Rail Depot (Lv 10–11)', 130, 66, 180, 126],
    ['tv_seep', 'Seep Holding', 'Meridian Fallow Dump (Lv 10–11)', 92, 72, 140, 120],
    ['tv_ridge', 'Pylon Ridge', 'Meridian Grid Line (Lv 8–10)', 110, 0, 180, 52],
    ['tv_farms', 'Bramblewick Farms', 'Blighted Fields (Lv 7–9)', 0, 64, 78, 126],
    ['tv_millrace', 'The Mill-Race', 'Old Mill & River Banks (Lv 8–9)', 0, 30, 70, 64],
    ['tv_meadow', 'North Meadow', 'Sheep Pasture & Briar Wolves (Lv 6–7)', 0, 0, 110, 30],
    ['tv_road', 'The Vale Road', 'Thornmere Vale', 0, 0, 180, 126],
]
for s in SUB: z.add('subzones', s)
for l in [['Thornmere Crossing', 88, 27], ['North Meadow (Lv 6–7)', 40, 8], ['The Mill-Race (Lv 8–9)', 26, 34], ['Bramblewick Farms (Lv 7–9)', 30, 66],
          ['Pylon Ridge (Lv 8–10)', 148, 14], ['Seep Holding (Lv 10–11)', 116, 80], ['Millward Yard (Lv 10–11)', 156, 74], ['← Woods', 36, 6.6],
          ['Ironhearth ↑', 124, 6.6], ['Ashen Quarry →', 172, 24], ['Old Stone Bridge', 78, 76], ['Drowned Basin ↓', 80, 123.6]]:
    z.add('labels', l)
for t in [['NORTH TO WHISPERING WOODS', 36, 4.8], ['THE VALE ROAD · IRONHEARTH SOUTH GATE', 124, 4.8], ['RIDGE ROAD · ASHEN QUARRY', 172, 25.2],
          ['SEEP HOLDING · KEEP OUT · MERIDIAN GRID', 116, 79.4], ['THE OLD CAUSEWAY · SOUTH TO THE DROWNED BASIN', 76, 110.6], ['THE OLD STONE BRIDGE', 79, 77]]:
    z.add('labels_world', t)
print(z.save(), len(trees), 'trees')
