// Project Ironhearth · world/spawn.js: Gathering-node scatter, making enemies and spawning the world, settling trees.
import * as Zone from '../zone.js';
import ZD_WW from '../zones/whispering_woods.json';
import ZD_HG from '../zones/hearthgate.json';
import ZD_TV from '../zones/thornmere.json';
import ZD_AR from '../zones/anvil_reaches.json';
import ZD_AQ from '../zones/ashen_quarry.json';
import ZD_DB from '../zones/drowned_basin.json';
import { TILE } from '../core/canvas.js';
import { state } from '../core/state.js';
import { AQ_FORT, AQ_HEARTH, AQ_TOUGH, AQ_VAULT, AQ_WAYSHRINE, DB_ARCHIVE, DB_CAMP, DB_CAMPFIRE, DB_HEARTH, DB_LOWMARK, DB_TOUGH, DB_WAYSHRINE, AR_STATION, AR_TOUGH, BH_HEARTH, BH_WAYSHRINE, IH_WAYSHRINE, INNS, MAPS, NODE_MAT, NODE_NAME, NODE_TYPES, PORTALS, SOLIDS, SOLIDS_BASE, TREE_SETS, TV_HEARTH, TV_WAYSHRINE, WW_CAMPFIRE, WW_WAYSHRINE, WW_WAYSTONES, inSub } from './maps.js';
import { QUEST_GIVERS } from '../data/npcs.js';
import { WORLD_OBJECTS } from '../data/quest-index.js';
import { VENDORS } from './interact.js';
import { zoneGrid } from './movement.js';
import { spawnDepot, spawnDungeon } from '../dungeons/dungeons.js';

export const NODE_FIELDS = {
  whispering_woods: { n: 46, roads: () => [], no: ['ww_rangers'], start: () => WW_WAYSHRINE, avoid: () => [],
    zones: { ww_mill: [[['hearthbloom', 1]], [['copper', 1]], [['ember', 1]]], ww_hollow: [[['hearthbloom', 1]], [['copper', 1]], [['ember', 1]]],
      ww_grimfang: [[['hearthbloom', 1]], [['tin', 1]], [['glow', 1]]], ww_cinder: [[['hearthbloom', 1]], [['tin', 2], ['copper', 1]], [['glow', 2], ['ember', 1]]],
      ww_deep: [[['hearthbloom', 1]], [['copper', 1], ['tin', 1]], [['ember', 1], ['glow', 1]]], ww_meadows: [[['hearthbloom', 1]], [['copper', 1]], [['ember', 1]]],
      ww_road: [[['hearthbloom', 1]], [['copper', 2], ['tin', 1]], [['ember', 3], ['glow', 2]]] } },
  thornmere: { n: 44, roads: () => [], no: ['tv_crossing'], start: () => TV_WAYSHRINE, avoid: () => [], extra: (tx, ty) => { const c = Zone.cellAt(zoneGrid('thornmere'), tx * TILE, ty * TILE); return !!c && (c.tile === 'tile_field' || c.tile === 'tile_field_blight' || c.tile === 'tile_rail'); },
    zones: { tv_meadow: [[['valebloom', 1]], [['iron', 3], ['tin', 2]], [['vale', 3], ['glow', 2]]], tv_millrace: [[['valebloom', 1]], [['iron', 1]], [['vale', 1]]],
      tv_farms: [[['blightcap', 1], ['valebloom', 1]], [['iron', 1]], [['vale', 1]]], tv_ridge: [[['valebloom', 1]], [['iron', 1]], [['vale', 1]]],
      tv_seep: [[['blightcap', 1]], [['silver', 1], ['iron', 1]], [['vale', 1], ['hearthglass', 1]]], tv_yard: [[['blightcap', 1]], [['silver', 1]], [['hearthglass', 1]]],
      tv_road: [[['valebloom', 1]], [['iron', 1]], [['vale', 1]]] } },
  ashen_quarry: { n: 50, roads: () => [], no: ['aq_ashwatch'], start: () => AQ_WAYSHRINE, avoid: () => [AQ_FORT],
    zones: { aq_camp: [[['cragsage', 1]], [['silver', 1]], [['hearthglass', 1]]], aq_floor: [[['blightcap', 1], ['cragsage', 1]], [['slagsteel', 1], ['silver', 1]], [['hearthglass', 1], ['forgemote', 1]]],
      aq_benches: [[['cragsage', 1]], [['slagsteel', 2], ['silver', 1]], [['forgemote', 1]]], aq_rim: [[['cragsage', 1], ['valebloom', 1]], [['silver', 1], ['iron', 1]], [['forgemote', 1], ['vale', 1]]] } },
  drowned_basin: { n: 52, roads: () => [], no: ['db_reedwatch', 'db_lowmark'], start: () => DB_WAYSHRINE, avoid: () => [DB_LOWMARK, DB_CAMP],
    zones: { db_mouth: [[['blightcap', 1], ['cragsage', 1]], [['silver', 1]], [['hearthglass', 1]]], db_reeds: [[['blightcap', 2], ['cragsage', 1]], [['silver', 1]], [['hearthglass', 1]]],
      db_mudflats: [[['cragsage', 1]], [['silver', 2], ['slagsteel', 1]], [['hearthglass', 1], ['forgemote', 1]]], db_braids: [[['blightcap', 1]], [['slagsteel', 1], ['silver', 1]], [['forgemote', 1], ['hearthglass', 1]]],
      db_westbraid: [[['blightcap', 1]], [['slagsteel', 2]], [['forgemote', 1]]], db_eastbraid: [[['cragsage', 1]], [['slagsteel', 1], ['silver', 1]], [['hearthglass', 1]]],
      db_islands: [[['blightcap', 2]], [['silver', 1]], [['forgemote', 1]]], db_sallow: [[['blightcap', 1]], [['slagsteel', 2], ['silver', 1]], [['forgemote', 2], ['hearthglass', 1]]],
      db_bell: [[['blightcap', 1]], [['slagsteel', 1]], [['forgemote', 1]]] } },
  anvil_reaches: { n: 50, roads: () => [], no: ['ar_brass', 'ar_station'], start: () => BH_WAYSHRINE, avoid: () => [AR_STATION],
    zones: { ar_road: [[['valebloom', 1]], [['iron', 3], ['silver', 2]], [['vale', 1], ['hearthglass', 1]]],
      ar_slag: [[['cragsage', 1]], [['slagsteel', 3], ['silver', 2]], [['forgemote', 1]]], ar_scrap: [[['cragsage', 1]], [['slagsteel', 1], ['silver', 1]], [['forgemote', 1], ['hearthglass', 1]]],
      ar_foothills: [[['cragsage', 1]], [['silver', 1], ['slagsteel', 1]], [['forgemote', 1]]], ar_shaft: [[['cragsage', 1]], [['silver', 1], ['slagsteel', 1]], [['forgemote', 1]]] } }
};
// v0.27.6 which tiles the player can walk to from the map's start: the same flood fill scatterNodes, scatterFringe and spaceEnemies each used to run
// for themselves (the map and its solids don't change between them), now done once per map
const FLOOD = {}, FLOOD_DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
function floodSeen(map, M, F, solidAt) {
  if (FLOOD[map]) return FLOOD[map];
  const cols = M.cols, rows = M.rows, seen = new Uint8Array(cols * rows), s0 = F.start(), q = [Math.floor(s0.y / TILE) * cols + Math.floor(s0.x / TILE)];
  seen[q[0]] = 1;
  while (q.length) { const k = q.pop(), x = k % cols, y = (k - x) / cols;
    for (const [dx, dy] of FLOOD_DIRS) { const nx = x + dx, ny = y + dy, nk = ny * cols + nx;
      if (nx < 1 || ny < 1 || nx >= cols - 1 || ny >= rows - 1 || seen[nk] || solidAt((nx + 0.5) * TILE, (ny + 0.5) * TILE)) continue; seen[nk] = 1; q.push(nk); } }
  return FLOOD[map] = seen;
}

export function scatterNodes() {
  const fixedPts = [IH_WAYSHRINE, WW_WAYSHRINE, TV_WAYSHRINE, WW_CAMPFIRE, TV_HEARTH, BH_WAYSHRINE, BH_HEARTH, AQ_WAYSHRINE, AQ_HEARTH, AQ_VAULT, DB_WAYSHRINE, DB_HEARTH, DB_CAMPFIRE, DB_ARCHIVE];
  for (const map in NODE_FIELDS) {
    const F = NODE_FIELDS[map], M = MAPS[map], solids = SOLIDS_BASE[map] || SOLIDS[map] || [];
    let sd = 0; for (const ch of map) sd = (sd * 31 + ch.charCodeAt(0)) >>> 0;
    const rand = () => { sd = (sd + 0x6D2B79F5) >>> 0; let t = sd; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const zg = zoneGrid(map);
    const zs = (x, y) => Zone.solidAt(zg, x, y) || Zone.waterAt(zg, x, y);   // v0.23.2: water is wadeable now, but no nodes in it (and the same spots as before)
    const solidAt = (x, y, pad = 0) => { const fy = y + 14; if (zg && (zs(x - pad, fy) || zs(x + pad, fy) || zs(x, fy - pad) || zs(x, fy + pad))) return true; return solids.some(r => x > r.x - 9 - pad && x < r.x + r.w + 9 + pad && fy > r.y - pad && fy < r.y + r.h + pad); };
    const nearRoad = (x, y) => zg && [[0, 0], [1.5, 0], [-1.5, 0], [0, 1.5], [0, -1.5]].some(([dx, dy]) => Zone.roadAt(zg, x + dx * TILE, y + dy * TILE));
    // reachable tiles: flood from the hub over everything that isn't solid
    const cols = M.cols, rows = M.rows, seen = floodSeen(map, M, F, solidAt);
    const inR = (tx, ty, r, mg = 0) => tx >= r.x1 - mg && tx <= r.x2 + mg && ty >= r.y1 - mg && ty <= r.y2 + mg;
    const noZones = M.subzones.filter(z => F.no.includes(z.id)), roads = F.roads(), avoid = F.avoid();
    const pts = [...QUEST_GIVERS.filter(n => n.map === map), ...WORLD_OBJECTS.filter(o => o.map === map), ...PORTALS.filter(p => p.map === map),
      ...Object.values(INNS).filter(i => i.map === map).map(i => i.door), ...VENDORS.filter(v => v.map === map).map(v => v.door),
      ...fixedPts.filter(w => !w.map || w.map === map), ...(map === 'whispering_woods' ? WW_WAYSTONES : [])].filter(Boolean);
    const homes = state.enemies.filter(e => e.map === map), trees = TREE_SETS[map] || [], placed = state.nodes.filter(n => n.map === map).slice();
    let made = 0;
    for (let tries = 0; tries < 6000 && made < F.n; tries++) {
      const tx = 3 + rand() * (cols - 6), ty = 3 + rand() * (rows - 6), x = tx * TILE, y = ty * TILE;
      if (roads.some(r => inR(tx, ty, r, 1.5)) || nearRoad(x, y) || avoid.some(r => inR(tx, ty, r, 1)) || (F.extra && F.extra(tx, ty))) continue;
      if (noZones.some(z => x > z.x1 - TILE && x < z.x2 + TILE && y > z.y1 - TILE && y < z.y2 + TILE)) continue;
      if (!seen[Math.floor(ty) * cols + Math.floor(tx)] || solidAt(x, y, 12)) continue;
      if (pts.some(p => Math.hypot(p.x - x, p.y - y) < 2.6 * TILE) || homes.some(e => Math.hypot(e.homeX - x, e.homeY - y) < 56)) continue;
      if (trees.some(t => Math.hypot(t.x - x, (t.base || t.y + 24) - y) < 40)) continue;
      if (placed.some(n => Math.hypot(n.x - x, n.y - y) < 6.5 * TILE)) continue;
      const zone = M.subzones.find(z => inSub(z, x, y)), list = (F.zones[zone && zone.id] || F.zones[M.subzones[M.subzones.length - 1].id]);
      const type = NODE_TYPES[made % 3], opts = list[made % 3];
      let r = rand() * opts.reduce((a, o) => a + o[1], 0), mat = opts[0][0]; for (const [k, w] of opts) { r -= w; if (r <= 0) { mat = k; break; } }
      const n = { id: `node_${map}_${made}`, map, x: Math.round(x), y: Math.round(y), type, name: NODE_NAME[mat], mat, respawn: 0 };
      state.nodes.push(n); placed.push(n); made++;
    }
  }
}
// called after spawning: drop any tree that would trap a node, quest object, NPC, portal, door or enemy spawn, then make the trunks solid
export function settleTrees() {
  for (const map in TREE_SETS) {
    const list = TREE_SETS[map], keep = [];
    const pts = [...state.nodes.filter(n => n.map === map),
      ...WORLD_OBJECTS.filter(o => o.map === map), ...QUEST_GIVERS.filter(n => n.map === map), ...PORTALS.filter(p => p.map === map),
      ...Object.values(INNS).filter(i => i.map === map).map(i => i.door), ...VENDORS.filter(v => v.map === map).map(v => v.door),
      ...[IH_WAYSHRINE, WW_WAYSHRINE, TV_WAYSHRINE, WW_CAMPFIRE, TV_HEARTH, BH_WAYSHRINE, BH_HEARTH].filter(w => !w.map || w.map === map)];
    const homes = state.enemies.filter(e => e.map === map);
    for (const t of list) if (!pts.some(p => p && Math.hypot(p.x - t.x, p.y - t.base) < 62) && !homes.some(e => Math.hypot(e.homeX - t.x, e.homeY + 14 - t.base) < 34)) keep.push(t);
    list.length = 0; keep.forEach(t => list.push(t));
    if (!SOLIDS_BASE[map]) SOLIDS_BASE[map] = (SOLIDS[map] || []).slice();
    SOLIDS[map] = SOLIDS_BASE[map].concat(list.map(t => { const w = Math.round(6 * t.s) - 2; return { x: t.x - w / 2, y: t.base - 12, w, h: 12, tree: true }; }));
  }
}

// ---- v0.25 difficulty: rules every open-world enemy follows (dungeons are tuned on their own) ----
// Toughness: open-world enemies take about 3x the hits (a little more each level) and hit 10% harder than v0.24's. Measured with solo fights:
// a same-level enemy now lasts ~6–16 s with skills and costs ~15–45% health; two at once is a real fight. Rares get a bit less of the HP boost.
export const OW_HP = lv => 3.0 + 0.05 * lv, OW_DMG = 1.1, OW_XP = 1.6;   // OW_XP: open-world kills give more XP, since each takes ~4x as long
// Scenery animals: they graze until you hit them. Everything else of Lv 5+ attacks on sight unless its quest line says otherwise (e.questNeutral).
export const PASSIVE_KINDS = new Set(['boar', 'mireboar', 'cragram', 'ashgoat', 'rat', 'dummy']);
const OPEN_MAPS = new Set(['hearthgate', 'whispering_woods', 'thornmere', 'anvil_reaches', 'ashen_quarry', 'drowned_basin', 'grimfang_den']);
export function applyWorldRules() {
  for (const e of state.enemies) {
    if (!OPEN_MAPS.has(e.map) || e._ow) continue;
    e._ow = true;
    if (e.disposition === 'neutral' && e.level >= 5 && !PASSIVE_KINDS.has(e.kind) && !e.questNeutral) e.disposition = 'hostile';
    if (e.kind === 'dummy' || e.map === 'hearthgate') continue;   // the rail yard is the tutorial: left as it was
    e.maxHp = e.hp = Math.round(e.maxHp * OW_HP(e.level) * (e.tier === 'rare' ? 0.7 : 1)); e.damage = Math.round(e.damage * OW_DMG); e.xpK = OW_XP;
  }
}
// The edges of each map: packs of the zone's own beasts out where nothing else is. Their level comes from the enemies nearest them.
const FRINGE = {
  whispering_woods: { packs: 13, kinds: [['Forest Wolf', 'wolf', 'sprite_wolf'], ['Forest Boar', 'boar', 'sprite_boar']] },
  thornmere: { packs: 12, kinds: [['Briar Wolf', 'briarwolf', 'sprite_wolf_briar'], ['Seep-Mire Boar', 'mireboar', 'sprite_boar_mire']] },
  anvil_reaches: { packs: 9, kinds: [['Slag Hound', 'slaghound', 'sprite_slaghound'], ['Greyspine Stalker', 'stalker', 'sprite_stalker'], ['Crag Ram', 'cragram', 'sprite_cragram']] },
  ashen_quarry: { packs: 6, kinds: [['Ash Vulture', 'vulture', 'sprite_aq_vulture'], ['Ash Goat', 'ashgoat', 'sprite_cragram']] },
  drowned_basin: { packs: 9, kinds: [['Basin Snapper', 'snapper', 'sprite_db_snapper'], ['Basin Mire Boar', 'mireboar', 'sprite_boar_mire']] }
};
// v0.27.1 Spacing: every hostile open-world enemy keeps its distance from the next, so you can pull them one at a time.
// Aggro is 4.5 tiles, so 10 tiles apart means standing at the edge of one never reaches another. Rares and ranged enemies get 14.
// Nothing is deleted (quest kill counts stay as they were): a crowded enemy moves to the nearest open, reachable spot that keeps the gap.
export const SPACING = { normal: 10, wide: 14, maxMove: 45, farMove: 90 };
const spaceReq = e => (e.tier === 'rare' || e.ranged || e.kind === 'rifleman' || e.kind === 'rifle') ? SPACING.wide : (e.map === 'drowned_basin' && e.homeY < 45 * TILE) ? 12 : SPACING.normal;   // v0.27.10 the Basin's Thorn Mouth: 12 apart
// v0.27.5 Anvil Reaches: roads stay quiet (aggro is 4.5 tiles, so 5 clear means walking the Ore Road pulls nothing), Station Nine gets
// wider gaps, and nothing stands within 7 tiles of a quest object, NPC or portal, so errands between enemies don't wake them.
export const REACHES_RULES = { roadClear: 5, stationGap: 14, objClear: 7 };
export const BASIN_RULES = { roadClear: 6, stationGap: 0, objClear: 5, townZone: 'db_sallow', townClear: 3 };   // Old Sallow is a street grid, so its own lanes only get 3   // v0.27.10 nobody within 6 tiles of a road or boardwalk, anywhere in the Basin
const MAP_RULES = { anvil_reaches: REACHES_RULES, drowned_basin: BASIN_RULES };
export function spaceEnemies() {
  for (const map of OPEN_MAPS) {
    if (map === 'hearthgate' || MAPS[map].dungeon || !NODE_FIELDS[map]) continue;
    const F = NODE_FIELDS[map], M = MAPS[map], solids = SOLIDS_BASE[map] || SOLIDS[map] || [], zg = zoneGrid(map), T = TILE;
    const zs = (x, y) => Zone.solidAt(zg, x, y) || Zone.waterAt(zg, x, y);
    const solidAt = (x, y, pad = 0) => { const fy = y + 14; if (zg && (zs(x - pad, fy) || zs(x + pad, fy) || zs(x, fy - pad) || zs(x, fy + pad))) return true; return solids.some(r => x > r.x - 9 - pad && x < r.x + r.w + 9 + pad && fy > r.y - pad && fy < r.y + r.h + pad); };
    const cols = M.cols, rows = M.rows, seen = floodSeen(map, M, F, solidAt);
    const noZones = M.subzones.filter(z => F.no.includes(z.id) || /town|crossing|rest|station|outpost|hollow|fort|camp/i.test(z.id + ' ' + z.name));
    const inZone = (z, x, y) => x > z.x1 - 3 * T && x < z.x2 + 3 * T && y > z.y1 - 3 * T && y < z.y2 + 3 * T;
    const pts = [...QUEST_GIVERS.filter(n => n.map === map), ...WORLD_OBJECTS.filter(o => o.map === map), ...PORTALS.filter(p => p.map === map),
      ...Object.values(INNS).filter(i => i.map === map).map(i => i.door), ...VENDORS.filter(v => v.map === map).map(v => v.door)].filter(Boolean);
    const foes = state.enemies.filter(e => e.map === map && e.disposition === 'hostile' && e.tier !== 'boss' && e.kind !== 'dummy' && !e.script && !PASSIVE_KINDS.has(e.kind));
    const placed = foes.filter(e => e.tier === 'rare'), todo = foes.filter(e => e.tier !== 'rare');
    const R = MAP_RULES[map] || null, stz = map === 'anvil_reaches' && M.subzones.find(z => z.id === 'ar_station');
    const inSt = (x, y) => !!stz && x > stz.x1 && x < stz.x2 && y > stz.y1 && y < stz.y2;
    // v0.27.6 the same tests as before, answered from lookups instead of scans (this pass was most of the Start Game freeze):
    // a per-tile "road within roadClear" mask, the quest points and placed enemies binned into coarse cells, and spaceReq remembered per enemy
    const ck = (cx, cy) => cx * 4099 + cy;
    const roadMask = R && zg ? new Uint8Array(cols * rows) : null;
    if (roadMask) { const townZ = R.townZone && M.subzones.find(z => z.id === R.townZone);
      for (let ry = 0; ry < rows; ry++) for (let rx = 0; rx < cols; rx++) if (Zone.roadAt(zg, (rx + 0.5) * T, (ry + 0.5) * T)) {
        const n = R.roadClear, inTown = (tx, ty) => townZ && tx * T >= townZ.x1 && tx * T < townZ.x2 && ty * T >= townZ.y1 && ty * T < townZ.y2;   // by where the mob stands, not where the road is
        for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) { const tx = rx + dx, ty = ry + dy; if (dx * dx + dy * dy <= n * n && tx >= 0 && ty >= 0 && tx < cols && ty < rows && (!inTown(tx, ty) || dx * dx + dy * dy <= R.townClear * R.townClear)) roadMask[ty * cols + tx] = 1; } } }
    const roadNear = (x, y) => { if (!roadMask) return false; const tx = Math.floor(x / T), ty = Math.floor(y / T); return tx >= 0 && ty >= 0 && tx < cols && ty < rows && roadMask[ty * cols + tx] === 1; };
    const PB = 7 * T, pbin = new Map();
    for (const p of pts) { const k = ck(Math.floor(p.x / PB), Math.floor(p.y / PB)); (pbin.get(k) || pbin.set(k, []).get(k)).push(p); }
    const nearPt = (x, y, r) => { const cx = Math.floor(x / PB), cy = Math.floor(y / PB);
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const l = pbin.get(ck(cx + i, cy + j)); if (l) for (const p of l) if (Math.hypot(p.x - x, p.y - y) < r) return true; }
      return false; };
    const tooClose = (x, y) => !!R && nearPt(x, y, R.objClear * T);
    const reqs = new Map(), reqOf = e => { let r = reqs.get(e); if (r === undefined) reqs.set(e, r = spaceReq(e)); return r; };
    const GC = 14 * T, pgrid = new Map();   // nobody needs more than 14 tiles of room, so only the 3 x 3 cells around a spot can matter
    const addPlaced = e => { placed.push(e); const k = ck(Math.floor(e.homeX / GC), Math.floor(e.homeY / GC)); (pgrid.get(k) || pgrid.set(k, []).get(k)).push(e); };
    placed.splice(0).forEach(addPlaced);
    const north = y => map === 'drowned_basin' && y < 45 * T ? 12 : 0;   // the Thorn Mouth's wider gap goes by where a mob ends up
    const gapOk = (e, x, y) => { const cx = Math.floor(x / GC), cy = Math.floor(y / GC), here = inSt(x, y), mine = Math.max(reqOf(e), north(y));
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const l = pgrid.get(ck(cx + i, cy + j)); if (!l) continue;
        for (const o of l) { if (o === e) continue;
          if (Math.hypot(o.homeX - x, o.homeY - y) < Math.max(mine, reqOf(o), north(o.homeY), (R && (here || inSt(o.homeX, o.homeY))) ? R.stationGap : 0) * T) return false; } }
      return true; };
    const fine = (e, x, y) => gapOk(e, x, y) && !roadNear(x, y) && !tooClose(x, y);
    for (const e of todo) {
      if (fine(e, e.homeX, e.homeY)) { addPlaced(e); continue; }
      const homeZones = noZones.filter(z => inZone(z, e.homeX, e.homeY));
      const ok = (x, y) => { const tx = x / T, ty = y / T;
        if (tx < 3 || ty < 3 || tx > cols - 3 || ty > rows - 3 || !seen[Math.floor(ty) * cols + Math.floor(tx)] || solidAt(x, y, 10)) return false;
        if (noZones.some(z => inZone(z, x, y) && !homeZones.includes(z))) return false;
        if (nearPt(x, y, 5 * T)) return false;
        return fine(e, x, y); };
      let spot = null;
      for (let r = 1; r <= SPACING.farMove && !spot; r += (r < SPACING.maxMove ? 0.5 : 1)) {   // a crowded pocket reaches further before it gives up
        const steps = Math.max(16, Math.round(r * 6));
        for (let i = 0; i < steps && !spot; i++) { const a = (i / steps) * Math.PI * 2 + r * 0.7, x = e.homeX + Math.cos(a) * r * T, y = e.homeY + Math.sin(a) * r * T; if (ok(x, y)) spot = [x, y]; }
      }
      if (spot) { e.x = e.homeX = spot[0]; e.y = e.homeY = spot[1]; e.spaced = true; } else e.spaceFail = true;
      addPlaced(e);
    }
  }
}
function scatterFringe() {
  for (const map in FRINGE) {
    const F = NODE_FIELDS[map], R = FRINGE[map], M = MAPS[map], solids = SOLIDS_BASE[map] || SOLIDS[map] || [];
    let sd = 7; for (const ch of map) sd = (sd * 37 + ch.charCodeAt(0)) >>> 0;
    const rand = () => { sd = (sd + 0x6D2B79F5) >>> 0; let t = sd; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const zg = zoneGrid(map), zs = (x, y) => Zone.solidAt(zg, x, y) || Zone.waterAt(zg, x, y);
    const solidAt = (x, y, pad = 0) => { const fy = y + 14; if (zg && (zs(x - pad, fy) || zs(x + pad, fy) || zs(x, fy - pad) || zs(x, fy + pad))) return true; return solids.some(r => x > r.x - 9 - pad && x < r.x + r.w + 9 + pad && fy > r.y - pad && fy < r.y + r.h + pad); };
    const nearRoad = (x, y) => zg && [[0, 0], [2, 0], [-2, 0], [0, 2], [0, -2]].some(([dx, dy]) => Zone.roadAt(zg, x + dx * TILE, y + dy * TILE));
    const cols = M.cols, rows = M.rows, seen = floodSeen(map, M, F, solidAt);
    const noZones = M.subzones.filter(z => F.no.includes(z.id) || /town|crossing|rest|station|outpost|hollow|fort|camp/i.test(z.id + ' ' + z.name));
    const pts = [...QUEST_GIVERS.filter(n => n.map === map), ...WORLD_OBJECTS.filter(o => o.map === map), ...PORTALS.filter(p => p.map === map),
      ...Object.values(INNS).filter(i => i.map === map).map(i => i.door), ...VENDORS.filter(v => v.map === map).map(v => v.door)].filter(Boolean);
    const locals = state.enemies.filter(e => e.map === map && e.tier === 'normal');
    const fringe = (tx, ty) => Math.min(tx, cols - tx) < cols * 0.2 || Math.min(ty, rows - ty) < rows * 0.2;
    const ok = (x, y) => { const tx = x / TILE, ty = y / TILE;
      if (tx < 3 || ty < 3 || tx > cols - 3 || ty > rows - 3 || !seen[Math.floor(ty) * cols + Math.floor(tx)] || solidAt(x, y, 10) || nearRoad(x, y)) return false;
      if (noZones.some(z => x > z.x1 - 3 * TILE && x < z.x2 + 3 * TILE && y > z.y1 - 3 * TILE && y < z.y2 + 3 * TILE)) return false;
      if (pts.some(p => Math.hypot(p.x - x, p.y - y) < 5 * TILE)) return false;
      return !state.enemies.some(e => e.map === map && Math.hypot(e.homeX - x, e.homeY - y) < (e.fringe ? 40 : 4 * TILE)); };
    let made = 0, n = 0;
    for (let tries = 0; tries < 4000 && made < R.packs; tries++) {
      const tx = 3 + rand() * (cols - 6), ty = 3 + rand() * (rows - 6), x = tx * TILE, y = ty * TILE;
      if (!fringe(tx, ty) || !ok(x, y)) continue;
      if (state.enemies.some(e => e.fringe && e.map === map && Math.hypot(e.homeX - x, e.homeY - y) < 11 * TILE)) continue;   // packs spread out
      const near = locals.map(e => [Math.hypot(e.homeX - x, e.homeY - y), e.level]).sort((a, b) => a[0] - b[0]).slice(0, 3).map(a => a[1]).sort((a, b) => a - b);
      const lv = near.length ? near[1 < near.length ? 1 : 0] : 5;
      const [name, kind, sprite] = R.kinds[made % R.kinds.length], size = 2 + (rand() < 0.4 ? 1 : 0);
      for (let i = 0; i < size; i++) {
        const a = rand() * Math.PI * 2, px = x + Math.cos(a) * (i ? 44 : 0), py = y + Math.sin(a) * (i ? 34 : 0);
        if (i && !ok(px, py)) continue;
        const e = makeEnemy(`${map}_fringe_${n++}`, map, name, kind, sprite, lv + (rand() < 0.3 ? 1 : 0), px / TILE, py / TILE, 'normal', 'neutral');
        if (kind === 'vulture') { e.fast = true; e.maxHp = e.hp = Math.round(e.maxHp * 0.8); }
        e.fringe = true; state.enemies.push(e);
      }
      made++;
    }
  }
}

// v0.27.8 the optional open-world rares (Reaches, Quarry, Basin) were sized like raid bosses: a level-appropriate crew of four took
// 2.5-4 minutes to grind one down. About 40% of the health and a lighter hand lands them at 1-1.5 minutes (Crane has his own sizing).
const RARE_EASE = { hp: 0.4, dmg: 0.85 };
function easeRare(e) { if (e.id === 'rare_crane') return; e.maxHp = e.hp = Math.round(e.maxHp * RARE_EASE.hp); e.damage = Math.round(e.damage * RARE_EASE.dmg); }

export function makeEnemy(id, map, name, kind, spriteKey, level, tx, ty, tier, disposition) {
  const hpMult = tier === 'boss' ? 8.0 : tier === 'rare' ? 3.5 : 1;
  const dmgMult = tier === 'boss' ? 1.9 : tier === 'rare' ? 1.4 : 1;
  const maxHp = Math.round((72 + level * 34) * hpMult);
  const x = tx * TILE, y = ty * TILE;
  return {
    id, map, name, kind, spriteKey, level, tier, disposition,
    x, y, homeX: x, homeY: y,
    hp: maxHp, maxHp,
    damage: Math.round((8 + level * 2.6) * dmgMult),
    alive: true, respawnTimer: 0, inCombat: false, evading: false,
    threat: {},
    attackTimer: 0, cast: null,
    specialTimer: tier === 'boss' ? 5.5 : 8,
    aoeTimer: tier === 'boss' ? 8.5 : 999,
    stunTimer: 0, slowTimer: 0, burnTimer: 0, burnDmg: 0,
    patrolAngle: Math.random() * Math.PI * 2, patrolTimer: 1.5 + Math.random() * 2.5,
    facing: -1, animPhase: Math.random() * 4
  };
}

export function spawnWorldEntities() {
  state.enemies = [];
  state.nodes = [];

  // ---- WHISPERING WOODS ----
  // v0.22.2: the Woods' camps come from the zone file ([x, y, level]); same kinds and levels as before, plus a tainted pack round the den
  const WWE = ZD_WW.enemies;
  WWE.wolf.forEach(([tx, ty, lv], i) => state.enemies.push(makeEnemy(`ww_wolf_${i}`, 'whispering_woods', 'Forest Wolf', 'wolf', 'sprite_wolf', lv, tx, ty, 'normal', 'neutral')));
  WWE.boar.forEach(([tx, ty, lv], i) => state.enemies.push(makeEnemy(`ww_boar_${i}`, 'whispering_woods', 'Forest Boar', 'boar', 'sprite_boar', lv, tx, ty, 'normal', 'neutral')));
  WWE.surveyor.forEach(([tx, ty, lv], i) => state.enemies.push(makeEnemy(`ww_surv_${i}`, 'whispering_woods', 'Meridian Surveyor', 'surveyor', 'sprite_surveyor', lv, tx, ty, 'normal', 'hostile')));
  WWE.scout.forEach(([tx, ty, lv], i) => state.enemies.push(makeEnemy(`ww_scout_${i}`, 'whispering_woods', 'Slagborn Scout', 'slagborn', 'sprite_slagborn', lv, tx, ty, 'normal', 'neutral')));
  WWE.enforcer.forEach(([tx, ty, lv], i) => state.enemies.push(makeEnemy(`ww_enf_${i}`, 'whispering_woods', 'Slagborn Enforcer', 'slagborn', 'sprite_slagborn', lv, tx, ty, 'normal', 'hostile')));
  WWE.tainted.forEach(([tx, ty, lv], i) => state.enemies.push(makeEnemy(`ww_taint_${i}`, 'whispering_woods', 'Fallow-Touched Wolf', 'wolf', 'sprite_wolf_fallow', lv, tx, ty, 'normal', 'hostile')));

  // Hearthgate Rail Yard (starting zone)
  ZD_HG.rats.at.forEach(([tx, ty], i) => {
    const e = makeEnemy(`hg_rat_${i}`, 'hearthgate', 'Yard Rat', 'rat', 'sprite_rat', 1, tx, ty, 'normal', 'neutral');
    e.maxHp = e.hp = 75; e.damage = 7; state.enemies.push(e);
  });
  ZD_HG.dummies.at.forEach(([tx, ty], i) => {
    const e = makeEnemy(`hg_dummy_${i}`, 'hearthgate', 'Straw Training Dummy', 'dummy', 'sprite_dummy', 1, tx, ty, 'normal', 'neutral');
    e.maxHp = e.hp = 600; e.damage = 0; state.enemies.push(e);
  });
  { const e = makeEnemy('hg_saboteur', 'hearthgate', 'Slagborn Saboteur', 'saboteur', 'sprite_slagborn', 2, ZD_HG.saboteur.at[0], ZD_HG.saboteur.at[1], 'normal', 'neutral');
    e.maxHp = e.hp = 460; e.damage = 12; e.specialTimer = 2.5; state.enemies.push(e); }

  // Hollis's Hollow (Lv 3): Bramble Boars, a recoloured boar
  WWE.bramble.forEach(([tx, ty, lv], i) => state.enemies.push(makeEnemy(`ww_bramble_${i}`, 'whispering_woods', 'Bramble Boar', 'bramble', 'sprite_boar_ash', lv, tx, ty, 'normal', 'hostile')));

  // Grimfang's Den (v0.16: a cave off the north-west Woods; Lv 4-5, Grimfang in the lair at the bottom)
  [[4, 20.4, 4], [7.6, 23.4, 4], [3.6, 24, 4], [20, 16, 4], [18, 4, 5], [27.6, 4.2, 5], [36, 31, 5], [46, 34.4, 5]].forEach(([tx, ty, lv], i) => {
    state.enemies.push(makeEnemy(`gd_wolf_${i}`, 'grimfang_den', 'Fallow-Touched Wolf', 'wolf', 'sprite_wolf_fallow', lv, tx, ty, 'normal', 'hostile'));
  });
  state.enemies.push(makeEnemy('rare_grimfang', 'grimfang_den', 'Grimfang the Stalker', 'grimfang', 'sprite_grimfang', 5, 51, 28.6, 'rare', 'hostile'));

  // ---- THORNMERE VALE (Lv 6-12) ----
  const V = (id, name, kind, sprite, lv, tx, ty, tier, disp, extra) => { const e = makeEnemy(id, 'thornmere', name, kind, sprite, lv, tx, ty, tier, disp); if (extra) Object.assign(e, extra); state.enemies.push(e); return e; };
  const ARC = { special: { name: 'Arc Lash', every: 9, dur: 2.2 } }, SPIT = { special: { name: 'Blight Spit', every: 10, dur: 2.0 } };
  ZD_TV.enemies.briar.forEach(([x, y, lv], i) => V(`tv_briar_${i}`, 'Briar Wolf', 'briarwolf', 'sprite_wolf_briar', lv, x, y, 'normal', 'neutral'));
  ZD_TV.enemies.mire.forEach(([x, y, lv], i) => V(`tv_mire_${i}`, 'Seep-Mire Boar', 'mireboar', 'sprite_boar_mire', lv, x, y, 'normal', 'neutral'));
  ZD_TV.enemies.mire2.forEach(([x, y, lv], i) => V(`tv_mire2_${i}`, 'Seep-Mire Boar', 'mireboar', 'sprite_boar_mire', lv, x, y, 'normal', 'hostile'));
  ZD_TV.enemies.thorn.forEach(([x, y, lv], i) => V(`tv_thorn_${i}`, 'Thornling', 'thornling', 'sprite_thornling', lv, x, y, 'normal', 'hostile'));
  ZD_TV.enemies.thorn2.forEach(([x, y, lv], i) => V(`tv_thorn2_${i}`, 'Thornling', 'thornling', 'sprite_thornling', lv, x, y, 'normal', 'hostile'));
  ZD_TV.enemies.warden.forEach(([x, y, lv], i) => V(`tv_warden_${i}`, 'Meridian Line Warden', 'warden', 'sprite_warden', lv, x, y, 'normal', 'hostile', ARC));
  ZD_TV.enemies.hollow.forEach(([x, y, lv], i) => V(`tv_hollow_${i}`, 'Hollowforged Laborer', 'hollow', 'sprite_hollow', lv, x, y, 'normal', 'neutral'));
  ZD_TV.enemies.ywarden.forEach(([x, y, lv], i) => V(`tv_ywarden_${i}`, 'Meridian Line Warden', 'warden', 'sprite_warden', lv, x, y, 'normal', 'hostile', ARC));
  ZD_TV.enemies.yhollow.forEach(([x, y, lv], i) => V(`tv_yhollow_${i}`, 'Hollowforged Laborer', 'hollow', 'sprite_hollow', lv, x, y, 'normal', 'hostile'));
  ZD_TV.enemies.plaug.forEach(([x, y, lv], i) => V(`tv_plaug_${i}`, 'Plaugist Scavenger', 'plaugist', 'sprite_plaugist', lv, x, y, 'normal', 'hostile', SPIT));
  // the two named rares are "bring a crew" fights: double the usual rare health
  [V('rare_silt', 'Mother Silt', 'silt', 'sprite_silt', 11, ZD_TV.rares.silt[0], ZD_TV.rares.silt[1], 'rare', 'hostile', { castName: 'Fallow Surge', castType: 'volley' }),
   V('rare_sorrel', 'Line-Captain Sorrel', 'sorrel', 'sprite_sorrel', 11, ZD_TV.rares.sorrel[0], ZD_TV.rares.sorrel[1], 'rare', 'hostile', { castName: 'Grid Discharge' })].forEach(e => { e.maxHp = e.hp = e.maxHp * 2; });

  // ---- ANVIL REACHES (Lv 12-17) ----
  // the Reaches hit harder than the vale: a real step up at Lv 12 (see AR_TOUGH)
  const A = (id, name, kind, sprite, lv, tx, ty, tier, disp, extra) => { const e = makeEnemy(id, 'anvil_reaches', name, kind, sprite, lv, tx, ty, tier, disp); if (extra) Object.assign(e, extra);
    e.maxHp = e.hp = Math.round(e.maxHp * AR_TOUGH.hp * (tier === 'rare' ? AR_TOUGH.rareHp : 1)); e.damage = Math.round(e.damage * AR_TOUGH.dmg);
    if (tier === 'normal' && (e.special || kind === 'smelter' || kind === 'stalker')) e.firstSpecial = 2.5;   // their trick comes early in the fight
    state.enemies.push(e); return e; };
  const PICK = { special: { name: 'Pick Swing', every: 10, dur: 2.0 } }, DEBT = { special: { name: 'Debt Lash', every: 8, dur: 2.4 } };
  ZD_AR.enemies.ram.forEach(([x, y, lv], i) => A(`ar_ram_${i}`, 'Crag Ram', 'cragram', 'sprite_cragram', lv, x, y, 'normal', 'neutral'));
  ZD_AR.enemies.convoy.forEach(([x, y, lv], i) => A(`ar_convoy_${i}`, "Foremen's Guard", 'foreguard', 'sprite_foreguard', lv, x, y, 'normal', 'hostile', PICK));
  ZD_AR.enemies.guard.forEach(([x, y, lv], i) => A(`ar_guard_${i}`, "Foremen's Guard", 'foreguard', 'sprite_foreguard', lv, x, y, 'normal', 'hostile', PICK));
  ZD_AR.enemies.tally.forEach(([x, y, lv], i) => A(`ar_tally_${i}`, 'Deepvein Tallyman', 'tallyman', 'sprite_tallyman', lv, x, y, 'normal', 'hostile', DEBT));
  ZD_AR.enemies.smelt.forEach(([x, y, lv], i) => A(`ar_smelt_${i}`, 'Hollowforged Smelter', 'smelter', 'sprite_smelter', lv, x, y, 'normal', 'hostile'));
  ZD_AR.enemies.hound.forEach(([x, y, lv], i) => A(`ar_hound_${i}`, 'Slag Hound', 'slaghound', 'sprite_slaghound', lv, x, y, 'normal', 'hostile'));
  ZD_AR.enemies.husk.forEach(([x, y, lv], i) => { const e = A(`ar_husk_${i}`, 'Firstforged Husk', 'husk', 'sprite_husk', lv, x, y, 'normal', 'hostile'); e.maxHp = e.hp = Math.round(e.maxHp * 1.25); });
  ZD_AR.enemies.stalk.forEach(([x, y, lv], i) => A(`ar_stalk_${i}`, 'Greyspine Stalker', 'stalker', 'sprite_stalker', lv, x, y, 'normal', 'hostile'));
  ZD_AR.enemies.sentry.forEach(([x, y, lv], i) => A(`ar_sentry_${i}`, 'Shaft Nine Sentry', 'foreguard', 'sprite_sentry', lv, x, y, 'normal', 'hostile', PICK));
  // named rares: double health like Thornmere's, so they're worth bringing your crew for
  [A('rare_crane', 'Tallymaster Crane', 'crane', 'sprite_crane', 15, ...ZD_AR.rares.crane, 'rare', 'hostile', { castName: 'Foreclosure', questGate: 'ar_crane', alive: false, respawnTimer: 0.1 }),
   A('rare_scrapking', 'The Scrapheap King', 'scrapking', 'sprite_scrapking', 16, ...ZD_AR.rares.scrapking, 'rare', 'hostile', { castName: 'Scrap Storm', castType: 'volley' }),
   A('rare_whitemane', 'Old Whitemane', 'whitemane', 'sprite_whitemane', 17, ...ZD_AR.rares.whitemane, 'rare', 'hostile', { castName: 'Avalanche Roar', castType: 'volley', pounce: true })].forEach(e => { e.maxHp = e.hp = e.maxHp * 2; easeRare(e); });
  // v0.27.5 Crane is a quest event (he only steps out while "Tallymaster Crane" is active) sized for a crew of 3-4, not a world boss:
  // about a third of his old health (it also grows with party size) and a lighter hand
  { const c = state.enemies.find(x => x.id === 'rare_crane'); if (c) { c.maxHp = c.hp = Math.round(c.maxHp * 0.3); c.damage = Math.round(c.damage * 0.8); } }

  // ---- ASHEN QUARRY (v0.20 · Lv 15-18) ----
  // a notch above the Reaches (AQ_TOUGH). New tricks reuse old ones by `ai`: 'pour' (red ground under someone), 'gas' (a
  // delayed cloud under the target), 'mend' (heals a hurt ally unless interrupted), 'pounce' (leaps on whoever stands furthest back)
  const Q = (id, name, kind, sprite, lv, tx, ty, tier, disp, extra) => { const e = makeEnemy(id, 'ashen_quarry', name, kind, sprite, lv, tx, ty, tier, disp); if (extra) Object.assign(e, extra);
    e.maxHp = e.hp = Math.round(e.maxHp * AQ_TOUGH.hp * (tier === 'rare' ? AQ_TOUGH.rareHp : 1)); e.damage = Math.round(e.damage * AQ_TOUGH.dmg);
    if (tier === 'normal' && (e.special || e.ai)) e.firstSpecial = 2.5;
    if (e.ai === 'gas') e.gasT = 3 + Math.random() * 4;
    state.enemies.push(e); return e; };
  const BLAST = { ai: 'pour', aiText: 'BLASTING CHARGE!', aiCol: '#fca5a5' }, CRUSH = { special: { name: 'Crushing Blow', every: 9, dur: 2.2 } }, BASH = { special: { name: 'Shield Bash', every: 8, dur: 2.0 } };
  const QE = ZD_AQ.enemies;
  QE.goat.forEach(([x, y, lv], i) => Q(`aq_goat_${i}`, 'Ash Goat', 'ashgoat', 'sprite_cragram', lv, x, y, 'normal', 'neutral'));
  QE.vulture.forEach(([x, y, lv], i) => {
    const e = Q(`aq_vulture_${i}`, 'Ash Vulture', 'vulture', 'sprite_aq_vulture', lv, x, y, 'normal', 'hostile', { fast: true }); e.maxHp = e.hp = Math.round(e.maxHp * 0.8); });
  QE.rimblast.forEach(([x, y, lv], i) => Q(`aq_rimblast_${i}`, 'Deepvein Blaster', 'blaster', 'sprite_aq_blaster', lv, x, y, 'normal', 'hostile', BLAST));
  QE.blast.forEach(([x, y, lv], i) => Q(`aq_blast_${i}`, 'Deepvein Blaster', 'blaster', 'sprite_aq_blaster', lv, x, y, 'normal', 'hostile', BLAST));
  QE.crush.forEach(([x, y, lv], i) => Q(`aq_crush_${i}`, 'Hollowforged Crusher', 'crusher', 'sprite_aq_crusher', lv, x, y, 'normal', 'hostile', CRUSH));
  QE.surv.forEach(([x, y, lv], i) => Q(`aq_surv_${i}`, 'Halcyon Surveyor', 'surveyor', 'sprite_aq_surveyor', lv, x, y, 'normal', 'hostile', { ai: 'mend', aiText: 'Recalibrate' }));
  QE.cward.forEach(([x, y, lv], i) => Q(`aq_cward_${i}`, 'Compact Warden', 'cwarden', 'sprite_aq_cwarden', lv, x, y, 'normal', 'hostile', BASH));
  QE.rifle.forEach(([x, y, lv], i) => { const e = Q(`aq_rifle_${i}`, 'Halcyon Rifleman', 'rifleman', 'sprite_rifleman', lv, x, y, 'normal', 'hostile');
    e.maxHp = e.hp = Math.round(e.maxHp * 0.85); e.ranged = 200; e.special = { name: 'Aimed Shot', every: 9, dur: 2.2 }; e.firstSpecial = 2.5; });
  QE.lung.forEach(([x, y, lv], i) => Q(`aq_lung_${i}`, 'Plaugist Ashlung', 'ashlung', 'sprite_aq_ashlung', lv, x, y, 'normal', 'hostile', { ai: 'gas', aiText: 'ASH COUGH!' }));
  QE.eater.forEach(([x, y, lv], i) => { const e = Q(`aq_eater_${i}`, 'Plaugist Cell-Eater', 'celleater', 'sprite_aq_celleater', lv, x, y, 'normal', 'hostile', { ai: 'pounce' }); e.maxHp = e.hp = Math.round(e.maxHp * 1.2); });
  [Q('rare_ninefold', 'Old Ninefold', 'ninefold', 'sprite_aq_ninefold', 17, ...ZD_AQ.rares.ninefold, 'rare', 'hostile', { castName: 'Bucket Sweep', castType: 'volley' }),
   Q('rare_corvane', 'Surveyor-Captain Corvane', 'corvane', 'sprite_aq_corvane_s', 17, ...ZD_AQ.rares.corvane, 'rare', 'hostile', { castName: 'Lamp Barrage', castType: 'volley', ranged: 190 }),
   Q('rare_motherash', 'Mother Ash', 'motherash', 'sprite_aq_motherash', 18, ...ZD_AQ.rares.motherash, 'rare', 'hostile', { castName: 'Fallow Bloom', castType: 'volley' })].forEach(e => { e.maxHp = e.hp = e.maxHp * 2; easeRare(e); });

  // ---- DROWNED BASIN (v0.26 · Lv 18-20) ----
  // a notch above the Quarry (DB_TOUGH). Thorn Mouth: snappers, eels, reavers. The Braids: a cartel on each channel and the
  // Plaugist on the reed islands. Old Sallow: Siltborn and the Accord's Sluice Sentinels.
  const B = (id, name, kind, sprite, lv, tx, ty, tier, disp, extra) => { const e = makeEnemy(id, 'drowned_basin', name, kind, sprite, lv, tx, ty, tier, disp); if (extra) Object.assign(e, extra);
    e.maxHp = e.hp = Math.round(e.maxHp * DB_TOUGH.hp * (tier === 'rare' ? DB_TOUGH.rareHp : 1)); e.damage = Math.round(e.damage * DB_TOUGH.dmg);
    if (tier === 'normal' && (e.special || e.ai)) e.firstSpecial = 2.5;
    if (e.ai === 'gas') e.gasT = 3 + Math.random() * 4;
    state.enemies.push(e); return e; };
  const hp = (e, k) => { e.maxHp = e.hp = Math.round(e.maxHp * k); return e; };
  const BE = ZD_DB.enemies;
  BE.snapper.forEach(([x, y, lv], i) => B(`db_snap_${i}`, 'Basin Snapper', 'snapper', 'sprite_db_snapper', lv, x, y, 'normal', 'hostile', { special: { name: 'Jaw Lock', every: 10, dur: 2.0 } }));
  BE.eel.forEach(([x, y, lv], i) => hp(B(`db_eel_${i}`, 'Thorn Eel', 'eel', 'sprite_db_eel', lv, x, y, 'normal', 'hostile', { fast: true }), 0.8));
  BE.reaver.forEach(([x, y, lv], i) => B(`db_reaver_${i}`, 'Reedfen Reaver', 'reaver', 'sprite_db_reaver', lv, x, y, 'normal', 'hostile', { ai: 'pounce' }));
  BE.dredge.forEach(([x, y, lv], i) => B(`db_dredge_${i}`, 'Deepvein Dredgehand', 'dredgehand', 'sprite_db_dredgehand', lv, x, y, 'normal', 'hostile', { special: { name: 'Grapple Hook', every: 9, dur: 2.0 } }));
  BE.pump.forEach(([x, y, lv], i) => B(`db_pump_${i}`, 'Meridian Pump-Warden', 'warden', 'sprite_warden', lv, x, y, 'normal', 'hostile', { special: { name: 'Arc Lash', every: 9, dur: 2.2 } }));
  BE.tide.forEach(([x, y, lv], i) => B(`db_tide_${i}`, 'Halcyon Tidewarden', 'tidewarden', 'sprite_db_tidewarden', lv, x, y, 'normal', 'hostile', { special: { name: 'Shield Bash', every: 8, dur: 2.0 } }));
  BE.rifle.forEach(([x, y, lv], i) => { const e = hp(B(`db_rifle_${i}`, 'Halcyon Rifleman', 'rifleman', 'sprite_rifleman', lv, x, y, 'normal', 'hostile'), 0.85);
    e.ranged = 200; e.special = { name: 'Aimed Shot', every: 9, dur: 2.2 }; e.firstSpecial = 2.5; });
  BE.bog.forEach(([x, y, lv], i) => B(`db_bog_${i}`, 'Plaugist Bog-Tender', 'bogtender', 'sprite_db_bogtender', lv, x, y, 'normal', 'hostile', { ai: 'gas', aiText: 'SPORE COUGH!' }));
  BE.silt.forEach(([x, y, lv], i) => hp(B(`db_silt_${i}`, 'Siltborn', 'siltborn', 'sprite_db_siltborn', lv, x, y, 'normal', 'hostile', { ai: 'pour', aiText: 'SILT SURGE!', aiCol: '#bef264' }), 1.1));
  BE.sentinel.forEach(([x, y, lv], i) => hp(B(`db_sent_${i}`, 'Sluice Sentinel', 'sentinel', 'sprite_db_sentinel', lv, x, y, 'normal', 'hostile', { special: { name: 'Sluice Slam', every: 9, dur: 2.2 } }), 1.25));
  [B('rare_snapjaw', 'Old Snapjaw', 'snapjaw', 'sprite_db_snapjaw', 18, ...ZD_DB.rares.snapjaw, 'rare', 'hostile', { castName: 'Shell Spin', castType: 'volley' }),
   B('rare_kettering', 'Dredge-Master Kettering', 'kettering', 'sprite_db_kettering', 19, ...ZD_DB.rares.kettering, 'rare', 'hostile', { castName: 'Grapple Drag', pounce: true }),
   B('rare_bellringer', 'The Bell-Ringer', 'bellringer', 'sprite_db_bellringer', 20, ...ZD_DB.rares.bellringer, 'rare', 'hostile', { castName: 'Flood Toll', castType: 'volley' })].forEach(e => { e.maxHp = e.hp = e.maxHp * 2; easeRare(e); });

  // ---- SLAGBORN HOLLOW: spawned by the dungeon system (spawnDungeon) ----

  // ---- GATHERING NODES ----
  // v0.19: hand-placed ones are only the quest-only Hearthgate herbs, Hollis's hives and the dungeon seams; scatterNodes() does the open maps
  [
    ...ZD_HG.herbs.at.map(([tx, ty]) => ({ map: 'hearthgate', tx, ty, type: 'herb', name: 'Hearthbloom', questOnly: true })),   // "picked between the rails" (A Crew of Your Own)
    ...ZD_WW.hives.at.map(([tx, ty]) => ({ map: 'whispering_woods', tx, ty, type: 'honey', name: 'Wild Honeycomb' })),
    { map: 'slagborn_hollow', tx: 30, ty: 8, type: 'ore', name: 'Deepvein Silver' }, { map: 'slagborn_hollow', tx: 40, ty: 28, type: 'ore', name: 'Deepvein Silver' },
    { map: 'millward', tx: 20.4, ty: 30.6, type: 'ore', name: 'Deepvein Silver' }, { map: 'millward', tx: 114, ty: 36, type: 'ore', name: 'Deepvein Silver' },
    { map: 'millward', tx: 96, ty: 15.4, type: 'essence', name: 'Hearthglass Shard' }, { map: 'millward', tx: 109, ty: 15.4, type: 'essence', name: 'Hearthglass Shard' }
  ].forEach((n, i) => state.nodes.push({ id: `node_${i}`, map: n.map, x: n.tx * TILE, y: n.ty * TILE, type: n.type, name: n.name, mat: NODE_MAT[n.name], respawn: 0, questOnly: !!n.questOnly }));
  scatterFringe(); applyWorldRules(); spaceEnemies();   // v0.25 / v0.27.1
  scatterNodes();
  spawnDepot(); spawnDungeon('slagborn_hollow'); spawnDungeon('shaft_nine'); spawnDungeon('assay_vault'); spawnDungeon('sunken_archive');
  settleTrees();
}
