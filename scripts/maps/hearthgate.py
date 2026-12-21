"""Hearthgate Rail Yard, the tutorial yard (v0.22.1 remap) · 64 × 36 tiles · run: python3 scripts/maps/hearthgate.py

Kept small on purpose (the intro already levelled you fast). It reads as one path, east to west:
off the night train on the Arrival Platform (Corra) → the Coal-Lamp Canteen (Hesk) → Brennick's drill yard →
rats in the cargo sheds → the Slagborn saboteur at the signal box → out the West Gate into Ironhearth's Rail Quarter.
The rails run off east into the Greyspine tunnel (the line that will one day reach Halcyon). No wayshrine: not a town.
"""
from zonekit import Zone

LEG = {
    'g': {'tile': 'tile_gravel', 'color': '#4a4642'},
    'r': {'tile': 'tile_path', 'color': '#6b5a40', 'road': 1, 'edge': 'rgba(20, 16, 10, 0.28)'},
    'P': {'tile': 'tile_plaza', 'color': '#8a7d62', 'road': 1, 'edge': 'rgba(20, 16, 10, 0.22)'},
    'R': {'tile': 'tile_rail', 'color': '#6b7389'},
    'd': {'tile': 'tile_gravel', 'color': '#5a5048', 'tint': 'rgba(120, 90, 50, 0.16)'},
    'W': {'tile': 'tile_citywall', 'color': '#4a5166', 'solid': 1, 'edge': 'rgba(0, 0, 0, 0.3)'},
    'T': {'tile': 'tile_rock', 'color': '#3a3530', 'solid': 1, 'shade': 0.4, 'edge': 'rgba(0, 0, 0, 0.35)'},
}
z = Zone('hearthgate', 64, 36, 'g', LEG)
z.rect(0, 0, 64, 1, 'W'); z.rect(0, 35, 64, 36, 'W'); z.rect(0, 0, 1, 36, 'W'); z.rect(63, 0, 64, 36, 'W')
z.rect(58, 1, 64, 13, 'T')                        # the Greyspine cutting the line vanishes into
for y in (6, 9): z.rect(24, y, 58, y + 1, 'R')
z.rect(28, 10, 58, 13, 'P')                       # arrival platform
z.rect(16, 21, 31, 31, 'd')                       # drill yard
z.rect(0, 15.5, 1, 18.5, 'r')                     # west gate opening
z.add('gates', {'id': 'west', 'side': 'W', 'a': 15.5, 'b': 18.5, 'label': 'TO IRONHEARTH'})
z.path([(47, 13.4), (40, 16.6), (30, 17), (20, 17), (10, 17), (0, 17)], 3, 'r', only='gd')
z.path([(33, 18), (33, 28.2), (62, 28.2)], 2.2, 'r', only='gd')

B = [['prop_canteen', 17, 15.6, 'THE COAL-LAMP CANTEEN · INN', '#fde68a'], ['prop_house_1', 8.6, 15.6],
     ['prop_shed_0', 37.6, 27.2, 'CARGO SHEDS', '#d6d3d1'], ['prop_shed_1', 43.6, 27.2], ['prop_shed_0', 49.6, 27.2], ['prop_shed_1', 55.6, 27.2]]
for b in B: z.add('buildings', b)
z.add('props', ['prop_signalbox', 6.4, 12.2, 1])
z.add('props', ['prop_tv_crates', 36, 33.6, 1]); z.add('props', ['prop_tv_crates', 47, 33.8, 1]); z.add('props', ['prop_tv_crates', 58, 33.4, 1])
for l in [(4, 15.2), (12, 15.2), (26, 15.2), (36, 15.4), (30, 10.2), (38, 10.2), (46, 10.2), (54, 10.2), (32, 19.6), (32, 30.2), (44, 30.2), (56, 30.2), (16, 19.6)]:
    z.add('lamps', list(l))

SP = {
    'arrival': [53.4, 11.7], 'inn_door': [17 + 64 / 32, 15.6 + 18 / 32], 'signal': [6.4, 12.2],
    'corra': [48.6, 11.4], 'hesk': [22.6, 16.2], 'brennick': [23.5, 29.4],
    'gate_west': [1.2, 17], 'in_west': [3.6, 17],
    'train': [44, 6],   # left tile, track row
}
for k, v in SP.items(): z.put('spots', k, [round(v[0], 3), round(v[1], 3)])
z.put('rats', 'at', [[40, 22], [47, 21.6], [54, 22.6], [41, 31.6], [48.4, 32], [56, 31.2]])
z.put('dummies', 'at', [[19, 25.4], [23, 25.4], [27, 25.4]])
z.put('saboteur', 'at', [10, 12.4])
z.put('herbs', 'at', [[31, 7.7], [36, 7.7], [41, 7.7]])

SUB = [
    ['hg_platform', 'Arrival Platform', 'The night train from the Greyspine tunnel', 24, 0, 64, 14],
    ['hg_drill', 'Drill Yard', 'Training dummies & Hearthcraft drills', 14, 19, 33, 36],
    ['hg_sheds', 'Cargo Sheds', 'Rats in the freight', 33, 19, 64, 36],
    ['hg_yard', 'Hearthgate Rail Yard', 'West gate to Ironhearth', 0, 0, 64, 36],
]
for s in SUB: z.add('subzones', s)
for l in [['Platform', 44, 14.8], ['Canteen (Inn)', 19, 10.4], ['Drill Yard', 23.5, 20.2], ['Cargo Sheds', 47, 20.4], ['← Ironhearth', 5, 14.4], ['Signal box', 6.4, 8.4], ['Tunnel →', 60.5, 14.4]]:
    z.add('labels', l)
z.add('labels_world', ['ARRIVAL PLATFORM', 42, 14.6]); z.add('labels_world', ['DRILL YARD', 23.5, 30.6]); z.add('labels_world', ['GREYSPINE TUNNEL', 60.8, 0.8 + 13])
print(z.save())
