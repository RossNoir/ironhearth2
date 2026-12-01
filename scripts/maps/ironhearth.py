"""Ironhearth, the Hearth Capital (v0.22.1 remap) · 72 × 54 tiles · run: python3 scripts/maps/ironhearth.py

Four gates where the Kaldera map says: West → Whispering Woods, North → Anvil Reaches, East → Hearthgate (rail),
South → Thornmere (Vale Road, barred until the Reeve). Shrine Square in the middle with the inn, apothecary and
Quartermaster around it. The Emberrun comes down from the Reaches, turns Forge Row's waterwheel and leaves by the
South Gate. Districts: the Gatewall (west), Kettle Lanes (north-west homes), Forge Row (north-east), the Rail Quarter
(east bank), Smoke Alley & the docks (south-east), Hearth Gardens & Lantern Row (south).
Buildings sit with their bottom edge on the lane they face, so every door opens onto a road.
"""
from zonekit import Zone

LEG = {
    's': {'tile': 'tile_stone', 'color': '#3a4152'},
    'r': {'tile': 'tile_path', 'color': '#6b5a40', 'road': 1, 'edge': 'rgba(20, 16, 10, 0.28)'},
    'p': {'tile': 'tile_plaza', 'color': '#8a7d62', 'road': 1},
    'g': {'tile': 'tile_grass', 'color': '#2f5a34'},
    'd': {'tile': 'tile_gravel', 'color': '#5a554e'},
    'W': {'tile': 'tile_citywall', 'color': '#4a5166', 'solid': 1, 'edge': 'rgba(0, 0, 0, 0.3)'},
    'w': {'tile': 'tile_water', 'color': '#3b6fa0', 'solid': 1, 'water': 1, 'edge': 'rgba(210, 228, 250, 0.35)'},
    'b': {'tile': 'tile_bridge', 'color': '#7a5a3a', 'road': 1},
    'G': {'tile': 'tile_grate', 'color': '#444a55', 'solid': 1},
    'R': {'tile': 'tile_rail', 'color': '#6b7389'},
}
z = Zone('ironhearth', 72, 54, 's', LEG)

# ---- walls (2 thick) with four gate openings
z.rect(0, 0, 72, 2, 'W'); z.rect(0, 52, 72, 54, 'W'); z.rect(0, 0, 2, 54, 'W'); z.rect(70, 0, 72, 54, 'W')
GATES = [  # side, from, to (tiles along the wall), label, lock
    {'id': 'west', 'side': 'W', 'a': 25.5, 'b': 28.5, 'label': 'THE GATEWALL · WHISPERING WOODS'},
    {'id': 'north', 'side': 'N', 'a': 33, 'b': 36, 'label': 'NORTH GATE · THE ORE ROAD', 'lock': 'north', 'lockedLabel': 'NORTH GATE · BARRED'},
    {'id': 'east', 'side': 'E', 'a': 22.5, 'b': 25.5, 'label': 'EAST GATE · RAIL YARD'},
    {'id': 'south', 'side': 'S', 'a': 38, 'b': 41, 'label': 'SOUTH GATE · THE VALE ROAD', 'lock': 'south', 'lockedLabel': 'SOUTH GATE · BARRED'},
]
z.rect(0, 25.5, 2, 28.5, 'r'); z.rect(33, 0, 36, 2, 'r'); z.rect(70, 22.5, 72, 25.5, 'r'); z.rect(38, 52, 41, 54, 'r')
for g in GATES: z.add('gates', g)

# ---- the Emberrun: in through a grate in the north wall, out through one in the south wall
RIVER = [(52, -2), (51, 8), (54, 18), (53, 26), (49, 34), (45, 43), (43.5, 56)]
z.path(RIVER, 3.4, 'w')
for y in (0, 1, 52, 53):
    for x in range(72):
        if z.at(x, y) == 'w': z.set(x, y, 'G')

# ---- Shrine Square, gardens, drill yard, sidings
z.rect(26, 18, 42, 33, 'p')
z.blob(27, 40.5, 8.5, 4.6, 'g', seed=2, only='s')
z.rect(4, 35, 12.5, 43, 'd')
for y in (36, 38): z.rect(58, y, 70, y + 1, 'R')

# ---- roads (later lanes only on open ground; bridges where a road meets the river)
ROADS = [
    ([(0, 27), (14, 27), (26, 27)], 3),                       # Ember Street (west)
    ([(42, 25.5), (50, 25), (58, 24), (72, 24)], 3),          # Ember Street (east), over Ember Bridge to the East Gate
    ([(34.5, 0), (34.5, 18)], 2.8),                           # North Gate road
    ([(38.5, 33), (39, 40), (39.5, 54)], 2.8),                # South Gate road (Vale Road)
    ([(4, 11.5), (34, 11.5)], 2.2),                           # Kettle Lane (back lane)
    ([(4, 18.5), (26, 18.5)], 2.2),                           # Kettle Lane (front)
    ([(26.5, 11.5), (26.5, 18.5)], 2.0),                      # lane link
    ([(12.5, 18.5), (12.5, 26)], 2.0),                        # alley to Ember Street
    ([(40.5, 18.5), (43, 16.5), (51, 16.5)], 2.4),            # Forge Row lane
    ([(28, 33), (26.5, 36), (26.5, 49)], 2.0),                # Gardens path
    ([(14, 49), (40, 49)], 2.2),                              # Lantern Row
    ([(8, 28.5), (8, 35)], 2.0),                              # Gatewall: street to the drill yard
    ([(42, 31), (45, 34.5), (48, 38), (52.5, 41), (54, 47)], 2.2),   # Smoke Alley, over the dock bridge
    ([(60.5, 24), (61, 18), (61, 7)], 2.2),                   # Rail Quarter north
    ([(60.5, 25), (61, 34), (63, 37)], 2.2),                  # Rail Quarter south to the sidings
]
for pts, wdt in ROADS:
    z.path(pts, wdt, 'r', only='sgd')
    z.path(pts, wdt, 'b', only='w')
z.rect(46.6, 40, 48.6, 47, 'b', only='s')     # the wharf on the east bank

# ---- buildings: [key, tx, bottom ty, label, colour]
B = [
    ['prop_tavern', 15, 25.4, 'THE BANKED EMBER · INN', '#fde68a'],
    ['prop_apothecary', 21.8, 25.4, "MIRA'S APOTHECARY", '#99f6e4'],
    ['prop_store', 43.5, 24, 'QUARTERMASTER', '#fde68a'],
    ['prop_forge', 44, 15.3, 'FORGE ROW', '#fdba74'],
    ['prop_shed_1', 4.4, 50.6, 'BARRACKS', '#d6d3d1'], ['prop_shed_0', 8.2, 50.6],
    ['prop_shed_0', 62.6, 12], ['prop_shed_1', 66.2, 12], ['prop_shed_1', 62.6, 19.4], ['prop_shed_0', 66.2, 19.4],
    ['prop_house_2', 55.6, 40.4],
]
for x in (4.5, 8.5, 12.5, 16.5, 20.5, 28.5): B.append(['prop_house_' + str(int(x) % 3), x, 10.5])
for x in (4.5, 8.5, 16.5, 20.5): B.append(['prop_house_' + str((int(x) + 1) % 3), x, 17.4])
for x in (14.6, 18.6, 30.6, 34.6): B.append(['prop_house_' + str((int(x) + 2) % 3), x, 48])
for b in B: z.add('buildings', b)

# ---- props: [key, x, bottom y (tiles), solid]
P = [
    ['prop_ih_waterwheel', 51.6, 13.2, 1], ['prop_smelter', 42.4, 15.2, 1], ['prop_ih_banner', 11.6, 49.8, 0], ['prop_ih_banner', 3.2, 49.8, 0],
    ['prop_tv_dummy', 6, 39.2, 1], ['prop_tv_dummy', 10.6, 39.2, 1], ['prop_tv_rack', 5.4, 42.6, 1],
    ['prop_ih_pilings', 48.6, 47.6, 0], ['prop_tv_crates', 52.6, 47.8, 1], ['prop_tv_crates', 56.6, 45.2, 1],
    ['prop_tv_crates', 59.6, 33.8, 1], ['prop_tv_crates', 66, 33.8, 1],
    # lived-in clutter: barrels by the inn, a wagon at the square's corner, the forge's anvil and coal, carts on the sidings
    ['prop_inn_barrel', 13.6, 25.2, 1], ['prop_inn_barrel', 26, 25.4, 0], ['prop_tv_wagon', 40.4, 21.2, 1], ['prop_tv_crates', 48.6, 23.8, 1],
    ['prop_anvil', 47.8, 18.6, 1], ['prop_coalpile', 50.4, 15.2, 1], ['prop_timber', 41.4, 12.6, 1],
    ['prop_orecart', 63.6, 36.8, 1], ['prop_orecart_empty', 67.4, 38.8, 1], ['prop_drums', 58.6, 40.6, 1], ['prop_ropecoil', 47.6, 42.4, 0],
    ['prop_noticepost', 10.6, 24.8, 1], ['prop_inn_barrel', 30.4, 9.4, 0], ['prop_hay', 66.4, 27.6, 1], ['prop_tv_wagon_b', 59.6, 44.4, 1],
]
for p in P: z.add('props', p)
LAMPS = [(5, 25), (11, 25), (14, 29.4), (24, 29.4), (26.6, 18.8), (41.4, 18.8), (26.6, 32.4), (41.4, 32.4), (46, 23), (57, 22.4), (64, 22.4),
         (8, 9.8), (16, 9.8), (24, 9.8), (32, 9.8), (8, 20.6), (20, 20.6), (37, 14.6), (41.4, 37), (37.4, 45), (16, 51.2), (24, 51.2), (32, 51.2),
         (48, 18.6), (59, 9), (59, 30), (51.6, 39.4)]
for l in LAMPS: z.add('lamps', list(l))
for t in [(20.5, 38.6), (23, 43.4), (30, 38.4), (33, 41.8), (31, 45.2), (20, 42.6)]: z.add('trees', list(t))

# ---- named spots (NPCs, doors, shrines, portals), in tiles
SP = {
    'inn_door': [15 + 90 / 32, 25.4 + 18 / 32], 'store_door': [43.5 + 56 / 32, 24 + 18 / 32],
    'shrine': [34, 26], 'wayshrine': [29.5, 22.4], 'charter': [38.5, 22.4],
    'thorne': [5, 30.2], 'mira': [23.6, 26.1], 'dunn': [45.8, 16.3], 'ansel': [29.6, 30.4], 'board': [38.4, 30.4], 'kova': [8.2, 40.2], 'vess': [53.4, 44.8],
    'gate_west': [1.2, 27], 'gate_north': [34.5, 1.2], 'gate_east': [71, 24], 'gate_south': [39.5, 53],
    'in_west': [4.6, 27], 'in_north': [34.5, 4.4], 'in_east': [67.6, 24], 'in_south': [39.5, 50],
}
for k, v in SP.items(): z.put('spots', k, [round(v[0], 3), round(v[1], 3)])

# ---- subzones (first match wins; Ember Street is the fallback), and minimap labels
SUB = [
    ['ih_shrine', 'Shrine Square', 'Open Hearth Charter & Wayshrine', 26, 18, 42, 33],
    ['ih_forge', 'Forge Row', 'Forgemaster Dunn · the Emberrun waterwheel', 40, 3, 56, 19],
    ['ih_rail', 'The Rail Quarter', 'Warehouses & freight sidings · East Gate', 57, 0, 72, 54],
    ['ih_alley', 'Smoke Alley & the Docks', 'Wharf, barges and a back-alley trainer', 43, 33, 57, 54],
    ['ih_gardens', 'Hearth Gardens & Lantern Row', 'Ironhearth Homes', 14, 33, 43, 54],
    ['ih_gatewall', 'The Gatewall', 'Western Gate to Whispering Woods', 0, 22, 13, 54],
    ['ih_kettle', 'Kettle Lanes', 'Ironhearth Homes', 0, 0, 34, 22],
    ['ih_street', 'Ember Street', 'Inn, Apothecary, Quartermaster & Forge', 0, 0, 72, 54],
]
for s in SUB: z.add('subzones', s)
for l in [['The Gatewall', 6.5, 23.5], ['Inn', 18, 19.6], ['Apothecary', 23.6, 19.6], ['Shrine Square', 34, 31], ['Quartermaster', 45.6, 18.4],
          ['Forge Row', 46.6, 8.4], ['Kettle Lanes', 15, 5.4], ['Rail Quarter', 64, 30.4], ['Smoke Alley', 50, 50.6], ['Hearth Gardens', 27, 37.4],
          ['Lantern Row', 24.6, 52.6], ['Drill Yard', 8.2, 34.4]]:
    z.add('labels', l)
print(z.save())
