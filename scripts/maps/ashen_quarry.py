"""Ashen Quarry (v0.22.5 remap) · Lv 15–18 · 180 × 135 tiles · run: python3 scripts/maps/ashen_quarry.py

The same idea as before, with breathing room. Thornmere's Ridge Road comes in from the west (entry on the west edge).
Ashwatch, the Open Hearth militia outpost, sits on the north-west rim behind its palisade; the rim works (Deepvein
blasting sheds) line the west rim. A Rim Road circles the whole pit, so you can walk round to the Halcyon Expedition Camp
on the east rim without going down. The pit is three terraces cut by wall bands: the upper bench, the lower bench and the
Ash Pit floor around the Fallow lake (solid sludge), where the Plaugist live and the Assay House keeps its vault.
Two ramp routes switch back down: from the north-west (through the west of the benches, onto the floor from the south) and
from the Halcyon camp (east, through the north-east, onto the floor from the east). Levels go down as you go down: rim 15,
benches 16, floor 17–18; the camp (17) is a detour along the rim. Enemies sit in camps with quiet rim between.
Edges: cliffs everywhere except the Ridge Road; the east pass to Coilwater is barricaded (sealed).
"""
import math, random
from zonekit import Zone, catmull

LEG = {
    'a': {'tile': 'tile_aq_ash', 'color': '#7d7a74'},
    'u': {'tile': 'tile_aq_bench', 'color': '#a39d90'},                                          # upper bench
    'v': {'tile': 'tile_aq_bench', 'color': '#8f897d', 'tint': 'rgba(20, 18, 14, 0.18)'},       # lower bench, deeper in shadow
    'f': {'tile': 'tile_aq_floor', 'color': '#4a4844'},                                          # the Ash Pit floor
    'S': {'tile': 'tile_aq_floor', 'color': '#3e5a26', 'solid': 1, 'tint': 'rgba(62, 90, 38, 0.86)', 'edge': 'rgba(74, 106, 42, 0.95)'},   # Fallow sludge
    'X': {'tile': 'tile_aq_wall', 'color': '#7a756a', 'solid': 1, 'shade': 0.45, 'edge': 'rgba(20, 16, 12, 0.4)'},   # bench walls
    'C': {'tile': 'tile_aq_bench', 'color': '#b3b0aa', 'tint': 'rgba(232, 236, 242, 0.14)'},    # the Halcyon camp ground
    'F': {'tile': 'tile_aq_fort', 'color': '#7a6a52'},
    'P': {'tile': 'tile_aq_palisade', 'color': '#6a4a2c', 'solid': 1, 'edge': 'rgba(0, 0, 0, 0.3)'},
    'c': {'tile': 'tile_cliff', 'color': '#4a443c', 'solid': 1, 'shade': 0.55, 'edge': 'rgba(0, 0, 0, 0.34)'},
    'r': {'tile': 'tile_haulroad', 'color': '#6a6255', 'road': 1, 'edge': 'rgba(20, 16, 10, 0.26)'},   # the Rim Road
    'h': {'tile': 'tile_haulroad', 'color': '#77705f', 'road': 1, 'tint': 'rgba(163, 157, 144, 0.28)'},   # Deepvein haul roads + ramps
}
z = Zone('ashen_quarry', 180, 135, 'a', LEG)
R = random.Random(55)

# ---- edges: cliffs, open only where the Ridge Road comes in from Thornmere
z.rect(0, 0, 180, 2, 'c'); z.rect(0, 133, 180, 135, 'c'); z.rect(177, 0, 180, 135, 'c')
z.rect(0, 0, 2, 23, 'c'); z.rect(0, 30, 2, 135, 'c')

# ---- the pit: three wall bands (outer rim edge, between the benches, the floor's edge), each ~2.2 tiles thick
CEN = (90.6, 74.4)
def scaled(pts, k): return [(CEN[0] + (x - CEN[0]) * k, CEN[1] + (y - CEN[1]) * k) for x, y in pts]
OUTER = scaled([(28.75, 75.6), (30, 59.4), (45, 45.6), (65, 32.5), (81, 29.4), (120, 31), (132.5, 37), (146, 54), (152.5, 77),
                (148.75, 92), (141, 102), (120, 114), (91, 120), (71, 114), (43.75, 99), (32.5, 87)], 0.93)
MID = [(46.9, 76.9), (47.5, 64.4), (61.25, 48.1), (81.25, 40.6), (101.25, 41.9), (116.25, 48.1), (128.75, 56.9), (136.25, 66.9),
       (138.75, 76.9), (136.25, 89.4), (126.25, 100.6), (108.75, 108.1), (91.25, 109.1), (71.25, 104.4), (56.25, 98.1), (48.1, 86.9)]
FLOOR = [(60.6, 75.6), (65, 64.4), (78.75, 55), (91.25, 52.1), (106.25, 54.4), (117.5, 64.4), (120.6, 75.6), (116.25, 88.1),
         (103.75, 95), (91.25, 96.25), (76.25, 91.9), (65, 84.4)]
def band(pts, inner):
    rad = sum(math.hypot(x - CEN[0], y - CEN[1]) for x, y in pts) / len(pts)
    z.poly(pts, 'X'); z.poly(scaled(pts, 1 - 2.2 / rad), inner)
band(OUTER, 'u'); band(MID, 'v'); band(FLOOR, 'f')
z.blob(92, 74.4, 16, 11, 'S', seed=3, only='f')                  # the Fallow lake

# ---- Ashwatch: fort ground behind a palisade, gate in the south wall
FORT = (10, 3, 38, 20)
z.rect(*FORT, 'F')
z.rect(10, 3, 38, 4, 'P'); z.rect(10, 19, 38, 20, 'P'); z.rect(10, 3, 11, 20, 'P'); z.rect(37, 3, 38, 20, 'P')
z.rect(23, 19, 27, 20, 'F')
# ---- the Halcyon camp
CAMP = (150, 42, 177, 92)
z.blob(164, 67, 15, 27, 'C', seed=9, only='a')

# ---- roads
RIM = [(39, 36), (47.5, 33), (61, 29.4), (79, 25.6), (94, 23.75), (110, 25), (129, 29.4), (145, 38), (151, 46), (153, 58), (153.4, 72),
       (152, 86), (147.5, 100), (129, 115.6), (110, 120), (91, 122.5), (72.5, 121), (54, 117), (41, 110.6), (31, 99), (27.4, 84), (27.6, 64),
       (31, 49), (39, 36)]
ROADS = [
    ([(0, 26.4), (11, 26), (24, 27.6), (33, 31.4), (39, 36)], 3.0),          # the Ridge Road in from Thornmere
    (RIM, 3.0),
    ([(25, 19), (25, 23), (25.6, 27.6)], 3.0),                                # Ashwatch's gate down to the road
    ([(147.5, 100.6), (160, 102), (176, 102)], 2.6),                          # the old east pass (sealed)
    ([(129, 115.6), (130, 124), (130, 135)], 2.6),                           # v0.26: the south-rim path down to the Drowned Basin
]
for pts, wd in ROADS: z.path(pts, wd, 'r', only='aFCc' if pts[-1][1] == 135 else 'aFC')
HAUL = [
    ([(48, 33), (52, 37), (55, 42), (54, 47), (51, 52), (48, 58), (46, 66), (47.5, 72), (52, 74)], 3.0),     # NW ramp, down the west bench
    ([(52, 74), (56, 84), (64, 92), (72, 96), (80, 94), (83, 89), (86, 84)], 3.0),                           # lower bench round to the floor (south)
    ([(153, 71), (147, 71), (143, 69), (136, 62), (128, 54), (121, 51), (117, 54.5), (121, 60), (124, 66), (123, 71.5), (117, 75)], 3.0),   # from the camp
    ([(86, 84), (90, 88), (98, 89.6)], 2.4),                                                                  # floor track to the Assay House
]
for pts, wd in HAUL: z.path(pts, wd, 'h', only='auvfXC')
z.rect(175, 99, 177, 105, 'P')                                    # the barricade across the east pass

# ---- buildings: [key, x, bottom y, label, colour]
B = [
    ['prop_aq_inn', 11.6, 9.6, 'THE PICKET · CANTEEN & INN', '#fde68a'],
    ['prop_aq_command', 19.6, 9.6, 'COMMAND POST · CAPT. MARR', '#fdba74'],
    ['prop_aq_store', 27, 9.6, 'ASHWATCH QUARTERMASTER', '#fde68a'],
    ['prop_aq_assay', 94.2, 91.6, 'THE ASSAY HOUSE · SEALED', '#fca5a5'],
]
for b in B: z.add('buildings', b)

S = True
P = [
    ['prop_aq_tower', 22.2, 19.4, S], ['prop_aq_tower', 27.8, 19.4, S], ['prop_aq_tent_flag', 34.6, 17.4, S], ['prop_aq_tent', 35, 8.4, S], ['prop_aq_tent', 13.6, 17.6, S],
    # rim works: blasting sheds (the quest's sheds sit at these) and drill rigs; more rigs down the benches
    ['prop_aq_shed', 10, 46, S], ['prop_aq_shed', 21, 52, S], ['prop_aq_shed', 9, 72, S], ['prop_aq_shed', 21, 84, S], ['prop_aq_shed', 44, 61, S],
    ['prop_aq_drillrig', 16, 42, S], ['prop_aq_drillrig', 10, 62, S], ['prop_aq_drillrig', 22, 70, S], ['prop_aq_drillrig', 14, 92, S], ['prop_aq_drillrig', 42, 80, S],
    ['prop_aq_drillrig', 86, 39, S], ['prop_aq_drillrig', 130, 49, S], ['prop_aq_drillrig', 128, 84, S], ['prop_aq_drillrig', 68, 108, S],
    # the Halcyon camp
    ['prop_aq_htent', 161.75, 49.8, S], ['prop_aq_htent', 169.8, 49.8, S], ['prop_aq_htent', 164.05, 59.4, S], ['prop_aq_htent', 173.25, 63.2, S],
    ['prop_aq_htent', 160.6, 79.5, S], ['prop_aq_htent', 169.8, 83.4, S],
    ['prop_aq_lamptower', 159.2, 46.9, S], ['prop_aq_lamptower', 175.2, 55.5, S], ['prop_aq_lamptower', 161.75, 66.1, S], ['prop_aq_lamptower', 175.2, 75.7, S], ['prop_aq_lamptower', 166.35, 89.1, S],
    ['prop_aq_tripod', 166.35, 69], ['prop_aq_tripod', 172.6, 71.5], ['prop_aq_tripod', 161.75, 54.6], ['prop_aq_tripod', 171.4, 75.9], ['prop_aq_tripod', 164.75, 85.5],
    ['prop_halcrate', 164.5, 75.1, S], ['prop_halcrate', 171.6, 56.1, S], ['prop_halcrate', 158.8, 84.7, S],
    # the floor: spent cell heaps
    ['prop_aq_cellheap', 88, 59.6], ['prop_aq_cellheap', 66, 74.4], ['prop_aq_cellheap', 102, 91],
    # landmarks
    ['prop_aq_cablecar', 140, 124.6, S], ['prop_aq_cairns', 46, 124.4], ['prop_ww_lookout', 131.6, 8.6, S],
]
for x, y in [(48, 12), (74, 10), (100, 8), (122, 14), (150, 24), (6, 36), (5, 100), (16, 126), (60, 128), (100, 130), (126, 128), (170, 110)]:
    P.append(['prop_boulder', x, y])
for p in P: z.add('props', p)
LAMPS = [(22, 21.4), (28, 21.4), (12.4, 11.6), (36.4, 11.6), (46.6, 31.2), (51.6, 30.6), (150.6, 44), (155.4, 44.4), (2.6, 23.6), (2.6, 29.4)]
for x, y in LAMPS: z.add('lamps', [x, y])

z.put('lists', 'pools', [[70, 70, 26], [110, 62, 22], [76, 86, 20], [108, 86, 18]])
z.put('lists', 'lake', [92, 74.4, 16, 11])
z.put('lists', 'fort', list(FORT)); z.put('lists', 'camp', list(CAMP))

SP = {
    'inn_door': [11.6 + 78 / 32, 9.6 + 18 / 32], 'store_door': [27 + 70 / 32, 9.6 + 18 / 32], 'hearth': [22.4, 14.4], 'wayshrine': [16.2, 13.4],
    'gate_tv': [0.9, 26.4], 'in_tv': [2.6, 26.4], 'gate_db': [130, 133.2], 'in_db': [130, 130.4], 'vault': [96.8, 92.2],
    'marr': [21.6, 10.9], 'kesh': [29.6, 14.4], 'aqboard': [25.2, 11.2], 'orrin': [12.6, 13.4], 'gruda': [33.6, 12.4], 'teo': [17.6, 15.8],
    'corik': [42.4, 68.4], 'wren': [68, 97.6],
}
for k, v in SP.items(): z.put('spots', k, v)
z.put('objs', 'sheds', [[10, 46.8], [21, 52.8], [9, 72.8], [21, 84.8]])
z.put('objs', 'charges', [[40, 60], [78, 38], [124, 58], [90, 112], [58, 84]])
z.put('objs', 'plates', [[161.75, 55.3], [171.4, 76.6], [164.75, 86.2]])
z.put('objs', 'cells', [[72, 64], [108, 62.6], [70, 84], [110, 86]])

# ---- enemies [x, y, level], in camps with quiet rim between
E = {
    'goat': [[56, 20, 15], [62, 17, 15], [68, 21, 15], [106, 15, 15], [113, 19, 15], [120, 14, 15], [166, 30, 15], [20, 118, 15], [170, 122, 15]],
    'vulture': [[18, 96, 15], [24, 98.6, 15], [20, 104, 15], [12, 100, 15], [26, 106, 15],
                [40, 116, 15], [47, 113.6, 15], [51, 120, 15], [43, 122, 15],
                [86, 12, 15], [93, 15, 15], [140, 120, 15], [147, 126, 15], [154, 119, 15]],
    'rimblast': [[12, 54, 15], [17, 58, 16], [14, 64, 15], [20, 47, 16], [10, 77, 15], [17, 88, 16]],
    'blast': [[66, 50, 16], [72, 48.6, 16], [76, 52, 16], [70, 54.6, 16], [44, 56, 16], [47, 58.6, 16], [42, 84, 16], [45, 90, 16],
              [100, 38, 16], [106, 38.4, 16], [94, 37.6, 16]],
    'crush': [[118, 58, 16], [124, 61, 16], [127, 66, 16], [122, 77, 17], [128, 72, 17], [126, 80, 17],
              [58, 94, 17], [63, 98, 17], [68, 100.4, 17], [60, 89, 17], [54, 88, 17], [74, 98.4, 17]],
    'surv': [[159.45, 52.6, 17], [167.5, 54.2, 17], [172.1, 59.4, 17], [161.75, 70.9, 17], [168.65, 78.2, 17], [174.4, 84.3, 17]],
    'cward': [[157.7, 50.7, 17], [165.2, 63.8, 17], [174.4, 67, 17], [158.3, 75.7, 17], [166.35, 80.5, 17], [172.8, 87.2, 17]],
    'rifle': [[165.8, 46.4, 17], [175, 61.3, 17], [158.3, 59.4, 17], [162.9, 88.2, 17]],
    'lung': [[74, 72, 17], [73, 79, 18], [70, 68, 17], [77, 62, 18], [74, 85, 17], [84, 60, 18], [100, 61, 17], [104, 89, 18], [96, 91.4, 17]],
    'eater': [[110, 74, 18], [112, 80, 18], [108, 68, 18], [111, 85, 18], [106, 90.4, 18]],
}
for k, v in E.items(): z.put('enemies', k, v)
z.put('rares', 'ninefold', [124, 98]); z.put('rares', 'corvane', [169.1, 67.6]); z.put('rares', 'motherash', [104, 64])

# ---- dead trees on the rim (decor), never in the pit, the fort, the camp or on roads
def near(chs, x, y, r):
    for yy in range(int(y - r), int(y + r) + 1):
        for xx in range(int(x - r), int(x + r) + 1):
            if 0 <= xx < z.cols and 0 <= yy < z.rows and z.g[yy][xx] in chs: return True
    return False
dead = []
while len(dead) < 44:
    tx, ty = 3 + R.random() * 172, 3 + R.random() * 128
    if near('uvfXSCFPrhc', tx, ty, 1.8) or any(math.hypot(tx - p[1], ty - p[2]) < 3 for p in P) or any(math.hypot(tx - d[1], ty - d[2]) < 4 for d in dead): continue
    dead.append(['prop_aq_deadtree' if R.random() < 0.5 else 'prop_aq_deadtree_b', round(tx, 2), round(ty, 2)])
for d in dead: z.add('props', d)

SUB = [
    ['aq_ashwatch', 'Ashwatch', 'Open Hearth Militia Outpost · Inn, Store & Wayshrine', 8, 0, 40, 22],
    ['aq_camp', 'Halcyon Expedition Camp', 'Compact Surveyors & Wardens (Lv 17)', 150, 42, 178, 92],
    # the pit is round: the floor and the benches carry the polygon of their outer wall band (src/world/maps.js inSub)
    ['aq_floor', 'The Ash Pit', 'Fallow Sludge & the Plaugist (Lv 17–18)', 58, 50, 123, 98, [[round(x, 2), round(y, 2)] for x, y in FLOOR]],
    ['aq_benches', 'The Benches', 'Deepvein Blasting Terraces (Lv 16)', 30, 30, 150, 119, [[round(x, 2), round(y, 2)] for x, y in OUTER]],
    ['aq_rim', 'The Ashen Rim', 'Vultures, Goats & Rim Works (Lv 15)', 0, 0, 180, 135],
]
for s in SUB: z.add('subzones', s)
for l in [['Ashwatch', 24, 2.6], ['The Ashen Rim (Lv 15)', 86, 20.6], ['Rim Works (Lv 15–16)', 15, 38.6], ['The Benches (Lv 16)', 56, 58],
          ['The Ash Pit (Lv 17–18)', 92, 57.6], ['Halcyon Camp (Lv 17)', 164, 40.4], ['East pass · sealed', 170, 108], ['Greyspine view', 132, 4.4],
          ["Miners' cairns", 46, 128.4], ['Old cable car', 140, 128.4], ['← Thornmere Vale', 8, 31.6], ['Drowned Basin ↓', 133.6, 131.6]]:
    z.add('labels', l)
for t in [['← WEST TO THORNMERE VALE', 6, 29.6], ['ASHWATCH · OPEN HEARTH MILITIA', 25, 22.4], ['THE BENCHES ↓ · DEEPVEIN BLASTING', 50.4, 29.4],
          ['HALCYON COMPACT SURVEY · KEEP OUT', 153, 41.4], ['THE ASH PIT', 92, 58.4], ['THE SOUTH-RIM PATH · DOWN TO THE DROWNED BASIN', 130, 128.6],
          ['EAST PASS TO COILWATER · SEALED', 168, 99.4], ['GREYSPINE VIEW', 131.6, 10.4], ["MINERS' CAIRNS", 46, 126], ['THE OLD CABLE CAR', 140, 126.2]]:
    z.add('labels_world', t)
print(z.save(), len(dead), 'dead trees')
