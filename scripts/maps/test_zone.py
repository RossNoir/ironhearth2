"""A small throwaway zone that exercises zonekit + src/zone.js (roads, a river with a bridge, cliffs, fields). Not used in the game.
Run it, then open /scripts/maps/zone_test.html on the dev server (npm run dev). Delete src/zones/test_zone.json afterwards."""
from zonekit import Zone

LEG = {
    'g': {'tile': 'tile_grass', 'color': '#3c6b35'},
    'v': {'tile': 'tile_vale_grass', 'color': '#5a7f3a'},
    'r': {'tile': 'tile_path', 'color': '#8a6a42', 'road': 1, 'edge': 'rgba(40, 26, 12, 0.28)'},
    'w': {'tile': 'tile_water', 'color': '#3b6fa0', 'solid': 1, 'water': 1, 'edge': 'rgba(220, 236, 255, 0.35)'},
    'b': {'tile': 'tile_bridge', 'color': '#7a5a3a', 'road': 1},
    'c': {'tile': 'tile_cliff', 'color': '#6b5a48', 'solid': 1, 'edge': 'rgba(0, 0, 0, 0.3)'},
    'f': {'tile': 'tile_field', 'color': '#b39a4a'},
}
z = Zone('test_zone', 60, 40, 'g', LEG)
z.blob(40, 12, 14, 8, 'v', seed=2)
z.poly([(0, 0), (60, 0), (60, 4), (40, 6), (20, 3), (0, 5)], 'c')
z.rect(8, 26, 18, 34, 'f')
river = z.path([(30, 0), (28, 12), (34, 24), (30, 40)], 3.2, 'w', only='gv')
z.path([(0, 20), (20, 19), (40, 21), (60, 20)], 2.6, 'r', only='gvf')
# bridge where the road crosses the river
for y in range(17, 24):
    for x in range(26, 38):
        if z.at(x, y) == 'w' and 18 <= y <= 22:
            z.set(x, y, 'b')
z.put('spots', 'start', [10, 20])
print(z.save())
