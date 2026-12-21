"""Whispering Woods (v0.22.2 remap) · Lv 1–6 · 180 × 135 tiles · run: python3 scripts/maps/whispering_woods.py

You arrive from Ironhearth's West Gate on the east edge and level westward: Hearthside Meadows (1–2) → Mossgrave Mill
north and the Deepwood in the middle (2–4) → Grimfang's Den (north-west) and Cinder Run (south-west, Slagborn Hollow)
(4–5). Ranger's Rest sits at the crossroads about a third of the way in. Lamplight Road's waystones line the roads.
Mosswater Creek comes off the northern cliffs, past the mill pond, under Lamplight Bridge, by Hollis's pond and away
south toward Thornmere. The Mill-Race Road (and its rockslide) leaves south for Thornmere. The northern cliffs are closed.
"""
import math, random
from zonekit import Zone, catmull

LEG = {
    'g': {'tile': 'tile_grass', 'color': '#2f5a34'},
    'G': {'tile': 'tile_grass', 'color': '#22462a', 'tint': 'rgba(0, 24, 10, 0.20)'},           # deepwood floor
    'm': {'tile': 'tile_vale_grass', 'color': '#5a7f3a'},                                       # meadow
    'f': {'tile': 'tile_grass', 'color': '#4a5a24', 'tint': 'rgba(150, 170, 30, 0.16)'},        # Fallow taint
    'a': {'tile': 'tile_grass', 'color': '#3a352c', 'tint': 'rgba(40, 28, 20, 0.26)'},          # burnt Cinder Run
    'd': {'tile': 'tile_vale_grass', 'color': '#7a6a48', 'tint': 'rgba(110, 80, 40, 0.30)'},    # trodden clearing
    'r': {'tile': 'tile_path', 'color': '#7a6040', 'road': 1, 'edge': 'rgba(20, 16, 10, 0.26)'},
    'w': {'tile': 'tile_water', 'color': '#3b6fa0', 'solid': 1, 'water': 1, 'edge': 'rgba(210, 236, 250, 0.35)'},
    'b': {'tile': 'tile_bridge', 'color': '#7a5a3a', 'road': 1},
    'c': {'tile': 'tile_cliff', 'color': '#6b5a48', 'solid': 1, 'shade': 0.5, 'edge': 'rgba(0, 0, 0, 0.32)'},
}
z = Zone('whispering_woods', 180, 135, 'g', LEG)
R = random.Random(22)

# ---- ground
z.poly([(0, 0), (180, 0), (180, 6), (150, 8), (120, 5), (90, 9), (60, 6), (30, 9), (0, 6)], 'c')        # northern cliffs
z.blob(158, 68, 22, 30, 'm', seed=1)                     # Hearthside Meadows
z.blob(115, 24, 26, 16, 'm', seed=2)                     # Mossgrave clearing
z.blob(80, 62, 27, 21, 'G', seed=3)                      # the Deepwood
z.blob(36, 28, 27, 21, 'G', seed=4)
z.blob(36, 28, 15, 11, 'f', seed=9)                      # Fallow taint around the den
z.blob(55, 108, 37, 21, 'a', seed=5)                     # Cinder Run
z.blob(152, 115, 21, 15, 'm', seed=6)                    # Hollis's Hollow
z.blob(118, 67, 10.5, 8.5, 'd', seed=1, wob=0.08)        # Ranger's Rest clearing

# ---- Mosswater Creek and its two ponds
CREEK = [(124, 4), (118, 18), (122, 32), (132, 48), (136, 66), (140, 86), (148, 104), (152, 116), (150, 136)]
z.path(CREEK, 2.4, 'w', only='gmGfadc')
z.blob(117, 19.5, 5, 3.4, 'w', seed=3); z.blob(151, 116, 4.6, 3, 'w', seed=4)

# ---- roads: Lamplight Road (east and west), Mill Lane, the Mill-Race Road, the Cinder Track, the Hollow footpath
ROADS = [
    ([(180, 70), (166, 69), (150, 67), (136, 66), (124, 66)], 3),
    ([(112, 66), (98, 62), (84, 60), (70, 52), (56, 44), (44, 36), (37, 33)], 2.8),
    ([(124, 66), (112, 66)], 3),
    ([(117, 60), (117, 46), (112, 32), (107, 22)], 2.4),
    ([(116, 74), (120, 92), (124, 110), (121, 124), (120, 136)], 2.8),
    ([(104, 66), (92, 80), (76, 96), (56, 104), (32, 108)], 2.6),
    ([(146, 67), (152, 84), (156, 100), (158.5, 112)], 2),
]
for pts, wd in ROADS:
    z.path(pts, wd, 'r', only='gmGfad')
    z.path(pts, wd, 'b', only='w')
z.add('lines', {'kind': 'creek', 'pts': [list(p) for p in catmull(CREEK, 2.0)]})

# ---- buildings
for b in [['prop_lodge', 112.5, 64.4, "RANGER'S REST LODGE · INN", '#fde68a'], ['prop_mill', 104, 19.6, 'MOSSGRAVE MILL', '#d6d3d1'],
          ['prop_cabin', 155.4, 111.6, "HOLLIS'S CABIN", '#d9f99d']]:
    z.add('buildings', b)

# ---- landmarks and props: [key, x, bottom y, solid]
P = [
    ['prop_ww_hollowtree', 82, 59.6, 1], ['prop_ww_stones', 150, 40.6, 1], ['prop_ww_ruintower', 62, 30.6, 1], ['prop_ww_lookout', 170, 100.6, 1],
    ['prop_ih_waterwheel', 111.2, 20.6, 1], ['prop_timber', 101, 22.6, 1], ['prop_timber', 109, 25, 1],
    ['prop_mine_rubble', 23.4, 106.4, 0], ['prop_minelamp', 30.4, 106.8, 0], ['prop_orecart_empty', 34.6, 111.4, 1],
    ['prop_tv_crates', 49, 101.4, 1], ['prop_coalpile', 62, 114, 1],
    ['prop_tv_rack', 110.4, 70.6, 1], ['prop_tv_dummy', 125.2, 72.4, 1],
]
for (x, y) in [(96, 103), (97.6, 101.4), (99.4, 102.2), (99.8, 104.4), (98, 105.6), (96.2, 104.8)]:   # the fairy ring
    P.append(['prop_glowshroom', x, y, 0])
for p in P: z.add('props', p)

# ---- named spots (tiles)
SP = {
    'lodge_door': [112.5 + 70 / 32, 64.4 + 18 / 32], 'campfire': [121.2, 69.6], 'wayshrine': [113.8, 70.6],
    'tessa': [123.4, 63.2], 'ilse': [117.2, 73.4], 'hollis': [158.8, 113],
    'den_mouth': [36, 31], 'slide': [120.6, 124],
    'gate_ih': [178.8, 70], 'in_ih': [175.6, 70], 'hollow_door': [27, 108], 'in_hollow': [29.6, 109.8],
    'gate_tv': [120.4, 133.6], 'in_tv': [120.4, 130.6],
}
for k, v in SP.items(): z.put('spots', k, v)
# waystones (index order matters: 2, 3, 5 and 6 start dark for "Relight the Waystones")
WS = [(170, 67.2), (157, 66.2), (143, 64.4), (100, 59.8), (86, 57.6), (72, 49.8), (58.2, 41.8), (119.8, 48), (123.2, 94), (94.6, 81.6), (72, 100.4), (48, 102.6), (155.4, 88)]
z.put('waystones', 'at', [list(p) for p in WS])
z.put('rubble', 'at', [[118.2, 125.2], [120.6, 126], [123, 125.2]])
z.put('stakes', 'at', [[96, 25.6], [102.4, 26.6], [98, 31.6], [104.6, 30.4], [92.6, 29.4], [107, 27.6]])
z.put('crates', 'at', [[51, 106.6], [58.6, 110.6], [66, 106.4], [41, 116.4], [77, 110.6]])
z.put('hives', 'at', [[143, 119.6], [147, 122.4], [152, 123.8], [156.6, 121], [141.4, 124.6]])

# ---- enemies: camps with quiet woods between (same kinds and levels as before; [x, y, level])
E = {
    'wolf': [[157, 55.6, 1], [161.6, 58.4, 2], [158.4, 61.4, 1], [163, 80, 1], [167, 83.6, 2], [161.4, 85.4, 2],
             [67, 63, 3], [70.6, 66.4, 3], [90.6, 71, 3], [94, 74.6, 4]],
    'boar': [[148, 75.4, 2], [152.4, 78.6, 2], [130.4, 22.6, 3], [134.2, 26, 3]],
    'surveyor': [[98.6, 27.6, 2], [101.6, 29.4, 3], [95.4, 28, 2], [100.4, 33, 3], [104.4, 27.4, 2]],
    'scout': [[70, 110, 3], [74.2, 113, 4], [68.6, 115.4, 3], [60, 99.6, 4], [80.6, 104, 3]],
    'enforcer': [[44, 107.6, 4], [48.2, 111.6, 5], [42.4, 114, 4], [34.4, 120.6, 5], [38.4, 124, 5]],
    'bramble': [[160, 124, 3], [164, 118.6, 3], [157, 128, 3], [145.6, 128.4, 3], [166, 126, 3], [150.6, 129, 3]],
    'tainted': [[20.4, 38.6, 4], [24.4, 41.6, 5], [19, 43.4, 4], [51.4, 20.6, 4], [55, 23.4, 4]],
}
for k, v in E.items(): z.put('enemies', k, v)

# ---- trees: dense in the Deepwood and around the den, thin in the meadows, none on roads, water, cliffs or clearings
def near(ch_set, x, y, r):
    for yy in range(int(y - r), int(y + r) + 1):
        for xx in range(int(x - r), int(x + r) + 1):
            if 0 <= xx < z.cols and 0 <= yy < z.rows and z.g[yy][xx] in ch_set: return True
    return False
KEEP_CLEAR = [(118, 67, 13), (106, 23, 9), (155, 112, 6), (36, 31, 7), (27, 108, 6), (121, 124, 6), (82, 60, 4), (150, 40, 4), (62, 30, 3), (170, 100, 3), (98, 103, 5), (176, 70, 6)]
DENS = {'G': 0.085, 'g': 0.05, 'f': 0.06, 'a': 0.018, 'm': 0.012, 'd': 0}
trees = []
for y in range(8, z.rows - 2):
    for x in range(2, z.cols - 2):
        ch = z.g[y][x]
        if ch not in DENS or R.random() > DENS[ch]: continue
        tx, ty = x + R.random(), y + R.random()
        if near('rbwc', tx, ty, 2.2) or any(math.hypot(tx - a, ty - b) < r for a, b, r in KEEP_CLEAR): continue
        if any(math.hypot(tx - t[0], ty - t[1]) < 1.6 for t in trees[-40:]): continue
        trees.append([round(tx, 2), round(ty, 2), 22 + R.randint(0, 10)])
for t in trees: z.add('trees', t)

SUB = [
    ['ww_rangers', "Ranger's Rest", 'Lodge, Campfire & Wayshrine', 107, 57, 129, 77],
    ['ww_hollow', "Hollis's Hollow", 'Hermit Cabin & Wild Hives (Lv 3)', 134, 98, 178, 133],
    ['ww_mill', 'Mossgrave Mill', 'Abandoned Sawmill (Lv 2–3)', 88, 8, 142, 42],
    ['ww_grimfang', "Grimfang's Den", 'Cave Mouth · Fallow-Tainted (Lv 4–5)', 4, 8, 64, 50],
    ['ww_cinder', 'Cinder Run', 'Slagborn Camp (Lv 3–5)', 12, 86, 98, 133],
    ['ww_deep', 'The Deepwood', 'Old Trees & Hungry Wolves (Lv 3–4)', 54, 40, 107, 86],
    ['ww_meadows', 'Hearthside Meadows', 'Open Ground by the Gate (Lv 1–2)', 129, 30, 180, 100],
    ['ww_road', 'Lamplight Road', 'Hand-Lit Waystone Highway', 0, 0, 180, 135],
]
for s in SUB: z.add('subzones', s)
for l in [["Ranger's Rest", 118, 56], ['Mossgrave Mill (Lv 2–3)', 110, 12], ["Grimfang's Den (Lv 4–5)", 36, 14], ['Cinder Run (Lv 3–5)', 54, 92],
          ['The Deepwood (Lv 3–4)', 80, 46], ['Hearthside Meadows (Lv 1–2)', 158, 46], ["Hollis's Hollow (Lv 3)", 154, 101], ['Ironhearth →', 170, 75],
          ['Slagborn Hollow', 27, 114], ['Old Hollow Tree', 82, 63], ['Standing Stones', 150, 44]]:
    z.add('labels', l)
print(z.save(), len(trees), 'trees')
