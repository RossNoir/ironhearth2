// Project Ironhearth · world/maps.js: MAPS, zone spots and buildings, dungeon and inn layouts, inns, portals, solids and trees.
import ZD_IH from '../zones/ironhearth.json';
import ZD_WW from '../zones/whispering_woods.json';
import ZD_HG from '../zones/hearthgate.json';
import ZD_TV from '../zones/thornmere.json';
import ZD_AR from '../zones/anvil_reaches.json';
import ZD_AQ from '../zones/ashen_quarry.json';
import ZD_DB from '../zones/drowned_basin.json';
import { G } from '../core/g.js';
import { TILE } from '../core/canvas.js';
import { state } from '../core/state.js';
import { dgState, snLiftOpen } from '../dungeons/dungeon-state.js';

// ==================== MAP DEFINITIONS (v0.4) ====================
export const MAPS = {
  ironhearth: {
    id: 'ironhearth', name: 'Ironhearth', subtitle: 'Capital of the Open Hearth',
    cols: ZD_IH.cols, rows: ZD_IH.rows, w: ZD_IH.cols * TILE, h: ZD_IH.rows * TILE, dotColor: '#34d399',
    subzones: zsubs(ZD_IH)
  },
  whispering_woods: {
    id: 'whispering_woods', name: 'Whispering Woods', subtitle: 'Open Hearth Territory (Lv 1–6)',
    cols: ZD_WW.cols, rows: ZD_WW.rows, w: ZD_WW.cols * TILE, h: ZD_WW.rows * TILE, dotColor: '#fbbf24',
    subzones: zsubs(ZD_WW)
  },
  hearthgate: {
    id: 'hearthgate', name: 'Hearthgate Rail Yard', subtitle: 'Open Hearth Rail Terminus (Lv 1–3)',
    cols: ZD_HG.cols, rows: ZD_HG.rows, w: ZD_HG.cols * TILE, h: ZD_HG.rows * TILE, dotColor: '#fbbf24',
    subzones: zsubs(ZD_HG)
  },
  thornmere: {
    id: 'thornmere', name: 'Thornmere Vale', subtitle: 'Open Hearth Farmland (Lv 6–12)',
    cols: ZD_TV.cols, rows: ZD_TV.rows, w: ZD_TV.cols * TILE, h: ZD_TV.rows * TILE, dotColor: '#a3e635',
    subzones: zsubs(ZD_TV)
  },
  slagborn_hollow: {
    id: 'slagborn_hollow', name: 'Slagborn Hollow', subtitle: 'Dungeon (Lv 6–8 · Hard 10–12)', dungeon: true,
    cols: 84, rows: 40, w: 84 * TILE, h: 40 * TILE, dotColor: '#f87171',
    subzones: [
      { id: 'sh_adit',     name: 'Entry Adit',          sub: 'Dungeon Console · Slagborn Hollow', x1: 0, y1: 0, x2: 17 * TILE, y2: 40 * TILE },
      { id: 'sh_cache',    name: 'Paymaster’s Cache',   sub: 'Deepvein Paychest',                 x1: 29 * TILE, y1: 32 * TILE, x2: 41 * TILE, y2: 40 * TILE },
      { id: 'sh_run',      name: 'The Cinder Run',      sub: 'Slag Gallery',                      x1: 17 * TILE, y1: 0, x2: 50 * TILE, y2: 40 * TILE },
      { id: 'sh_crossing', name: 'The Collapsed Crossing', sub: 'Shift-Boss Krell',               x1: 50 * TILE, y1: 0, x2: 66 * TILE, y2: 40 * TILE },
      { id: 'sh_boss',     name: 'Foreman’s Chamber',   sub: 'Foreman Varek · Deepvein Shift Nine Access', x1: 66 * TILE, y1: 0, x2: 84 * TILE, y2: 40 * TILE }
    ]
  },
  grimfang_den: {
    id: 'grimfang_den', name: "Grimfang's Den", subtitle: 'Fallow-Tainted Cave (Lv 4–5)', cave: true,
    cols: 60, rows: 40, w: 60 * TILE, h: 40 * TILE, dotColor: '#84cc16',
    subzones: [
      { id: 'gd_lair',    name: "Grimfang's Lair",   sub: 'Grimfang the Stalker (Lv 5 Elite)', x1: 41 * TILE, y1: 21 * TILE, x2: 60 * TILE, y2: 40 * TILE },
      { id: 'gd_spring',  name: 'The Tainted Spring', sub: 'Fallow-Touched Grotto',            x1: 14 * TILE, y1: 0, x2: 31 * TILE, y2: 8 * TILE },
      { id: 'gd_mouth',   name: 'Den Mouth',          sub: "Grimfang's Den",                    x1: 0, y1: 0, x2: 15 * TILE, y2: 11 * TILE },
      { id: 'gd_tunnels', name: 'The Fallow Tunnels', sub: "Grimfang's Den",                    x1: 0, y1: 0, x2: 60 * TILE, y2: 40 * TILE }
    ]
  },
  shaft_nine: {   // v0.18
    id: 'shaft_nine', name: 'Shaft Nine', subtitle: 'Dungeon (Lv 16–18 · Hard 20–22)', dungeon: true,
    cols: 96, rows: 52, w: 96 * TILE, h: 52 * TILE, dotColor: '#b8d4ff',
    subzones: [
      { id: 'sn_collar',  name: 'The Collar',        sub: 'Shaft Nine · Level One',          x1: 0, y1: 0, x2: 96 * TILE, y2: 17 * TILE },
      { id: 'sn_ledge',   name: 'The Rope Ledge',    sub: 'Rope-Boss Hagan',                 x1: 33 * TILE, y1: 17 * TILE, x2: 55 * TILE, y2: 35 * TILE },
      { id: 'sn_gallery', name: 'The Galleries',     sub: 'Shaft Nine · Level Two',          x1: 0, y1: 17 * TILE, x2: 96 * TILE, y2: 35 * TILE },
      { id: 'sn_cut',     name: 'The Prisoners’ Cut', sub: 'Six men, chained to the vein',   x1: 39 * TILE, y1: 35 * TILE, x2: 59 * TILE, y2: 52 * TILE },
      { id: 'sn_auger',   name: 'The Auger Chamber', sub: 'Factor Aurel of Halcyon',         x1: 63 * TILE, y1: 35 * TILE, x2: 96 * TILE, y2: 52 * TILE },
      { id: 'sn_ninth',   name: 'The Ninth Level',   sub: 'Deep silver · Shaft Nine',        x1: 0, y1: 35 * TILE, x2: 96 * TILE, y2: 52 * TILE }
    ]
  },
  assay_vault: {   // v0.24
    id: 'assay_vault', name: 'The Assay Vault', subtitle: 'Dungeon (Lv 18–20 · Hard 22–24)', dungeon: true,
    cols: 110, rows: 84, w: 110 * TILE, h: 84 * TILE, dotColor: '#e8c25a',
    get subzones() { return AV_SUBZONES; }
  },
  sunken_archive: {   // v0.26.1
    id: 'sunken_archive', name: 'The Sunken Archive', subtitle: 'Dungeon (Lv 20 · Hard 24)', dungeon: true,
    cols: 100, rows: 78, w: 100 * TILE, h: 78 * TILE, dotColor: '#6aa6aa',
    get subzones() { return SA_SUBZONES; }
  },
  inn: {
    id: 'inn', get name() { return curInn().name; }, get subtitle() { return `${MAPS[curInn().map].name} · Common Room`; }, interior: true,
    cols: 26, rows: 16, w: 26 * TILE, h: 16 * TILE, dotColor: '#fbbf24',
    subzones: [{ id: 'inn_room', get name() { return curInn().name; }, get sub() { return `Innkeeper: ${innBarkeep(curInn())}`; }, x1: 0, y1: 0, x2: 26 * TILE, y2: 16 * TILE }]
  },
  anvil_reaches: {
    id: 'anvil_reaches', name: 'Anvil Reaches', subtitle: 'Deepvein Mining Country (Lv 12–17)',
    cols: ZD_AR.cols, rows: ZD_AR.rows, w: ZD_AR.cols * TILE, h: ZD_AR.rows * TILE, dotColor: '#fb923c',
    subzones: zsubs(ZD_AR)
  },
  ashen_quarry: {
    id: 'ashen_quarry', name: 'Ashen Quarry', subtitle: 'Shared Ground · The Last Deposits (Lv 15–18)',
    cols: ZD_AQ.cols, rows: ZD_AQ.rows, w: ZD_AQ.cols * TILE, h: ZD_AQ.rows * TILE, dotColor: '#d6d3d1',
    subzones: zsubs(ZD_AQ)
  },
  drowned_basin: {
    id: 'drowned_basin', name: 'Drowned Basin', subtitle: 'Where the River Thorn Dies (Lv 18–20)',
    cols: ZD_DB.cols, rows: ZD_DB.rows, w: ZD_DB.cols * TILE, h: ZD_DB.rows * TILE, dotColor: '#7dd3c0',
    subzones: zsubs(ZD_DB)
  },
  millward: {
    id: 'millward', name: 'Millward Depot', subtitle: 'Dungeon (Lv 10–12 · Hard 14–16)', dungeon: true,
    cols: 120, rows: 52, w: 120 * TILE, h: 52 * TILE, dotColor: '#59e6ff',
    subzones: [
      { id: 'md_bunker',  name: 'Coal Bunker',        sub: 'Millward Depot',                x1: 0, y1: 0, x2: 25 * TILE, y2: 52 * TILE },
      { id: 'md_shed',    name: 'Engine Shed',        sub: 'Old Nine’s Turntable',          x1: 25 * TILE, y1: 0, x2: 55 * TILE, y2: 52 * TILE },
      { id: 'md_bay',     name: 'Storage Bay',        sub: 'Cell-Locked Cages',             x1: 58 * TILE, y1: 38 * TILE, x2: 82 * TILE, y2: 52 * TILE },
      { id: 'md_hall',    name: 'Charging Hall',      sub: 'Cell-Matron Ivet’s Racks',      x1: 55 * TILE, y1: 0, x2: 85 * TILE, y2: 52 * TILE },
      { id: 'md_chamber', name: 'Extraction Chamber', sub: 'Depot Nine · The Draw Engine',  x1: 85 * TILE, y1: 0, x2: 120 * TILE, y2: 52 * TILE }
    ]
  }
};

// ---------------- v0.22.1: Ironhearth and Hearthgate come from their zone files ----------------
// scripts/maps/ironhearth.py and hearthgate.py write src/zones/*.json: the ground grid plus buildings, props, lamps, trees,
// named spots (NPCs, doors, shrines, gates), subzones and minimap labels. The constants below keep their old names.
export function zsubs(zd) { return zd.subzones.map(([id, name, sub, x1, y1, x2, y2, poly]) => ({ id, name, sub, x1: x1 * TILE, y1: y1 * TILE, x2: x2 * TILE, y2: y2 * TILE,
  poly: poly ? poly.map(([px, py]) => [px * TILE, py * TILE]) : null })); }
// v0.22.5: a subzone is its rect, or (when it has one) the polygon inside that rect, so a round pit can have round terraces
export function inSub(z, x, y) {
  if (x < z.x1 || x > z.x2 || y < z.y1 || y > z.y2) return false;
  if (!z.poly) return true;
  let inside = false;
  for (let i = 0, j = z.poly.length - 1; i < z.poly.length; j = i++) {
    const [xi, yi] = z.poly[i], [xj, yj] = z.poly[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
export const ZSPOT = (zd, k) => ({ x: zd.spots[k][0] * TILE, y: zd.spots[k][1] * TILE });
export const ZPTS = list => (list || []).map(([tx, ty]) => ({ x: tx * TILE, y: ty * TILE }));
export const BSIZE = { prop_canteen: [128, 84], prop_shed_0: [96, 72], prop_shed_1: [96, 72], prop_house_0: [96, 80], prop_house_1: [96, 80], prop_house_2: [96, 80], prop_apothecary: [112, 84], prop_store: [112, 84],
  prop_tavern: [180, 104], prop_forge: [150, 96], prop_lodge: [140, 88], prop_mill: [148, 92], prop_cabin: [88, 72],
  prop_vale_inn: [152, 100], prop_barn: [128, 92], prop_depot: [256, 136], prop_tv_hall: [160, 116], prop_tv_workshop: [116, 92], prop_tv_cottage: [100, 84],
  prop_aq_inn: [156, 104], prop_aq_store: [116, 88], prop_aq_command: [124, 100], prop_aq_assay: [168, 124], prop_bh_inn: [152, 100], prop_bh_store: [112, 84], prop_bh_hall: [128, 96], prop_bh_house_0: [96, 80], prop_bh_house_1: [96, 80], prop_st_office: [160, 104], prop_st_bunk: [120, 72],
  prop_db_inn: [160, 116], prop_db_store: [120, 100], prop_db_hall: [128, 124] };
export const BSCALE = 1.2;   // v0.13.1: buildings drawn 20% bigger than their 2x art, grown around their centre (doors and bottoms stay put)
export const mkB = (key, tx, by, extra = {}) => { const [w0, h0] = BSIZE[key], w = Math.round(w0 * BSCALE), h = Math.round(h0 * BSCALE), cx = tx * TILE + w0 / 2; return { key, x: Math.round(cx - w / 2), y: by * TILE - h, w, h, ...extra }; };
export const zBuildings = zd => zd.buildings.map(([k, tx, by, label, color]) => mkB(k, tx, by, label ? { label, color } : {})).sort((a, b) => (a.y + a.h) - (b.y + b.h));
// v0.27.11 where each prop meets the ground: [left, right, depth] in pixels from its base centre (or a list of those). 0 = walk through it.
const PROP_BASE = {
  prop_boulder: [-18, 18, 14], prop_aq_deadtree: [-9, 9, 12], prop_aq_deadtree_b: [-9, 9, 12], prop_db_willow: [-13, 13, 12], prop_db_willow_b: [-13, 13, 12],
  prop_db_drowned: [-52, 52, 40], prop_db_drowned_b: [-52, 52, 40], prop_db_drowned_c: [-52, 52, 40], prop_db_boat: [-26, 28, 12], prop_db_fishrack: [-28, 28, 10],
  prop_db_dredge_deepvein: [-80, 80, 40], prop_db_dredge_halcyon: [-80, 80, 40], prop_db_dredge_meridian: [-80, 80, 40], prop_db_townhall: [-114, 114, 60], prop_db_belltower: [-34, 34, 26],
  prop_db_stilt: [-34, 32, 24], prop_db_stilt_b: [-34, 32, 24], prop_db_tent: [-32, 32, 20], prop_db_tent_flag: [-32, 32, 20], prop_db_caravan: [-36, 36, 20],
  prop_aq_tent: [-32, 32, 20], prop_aq_tent_flag: [-32, 32, 20], prop_aq_htent: [-36, 36, 20], prop_aq_shed: [-34, 34, 24], prop_aq_drillrig: [-24, 24, 16], prop_aq_cablecar: [-56, 10, 18], prop_aq_tower: [-24, 24, 16],
  prop_aq_cellheap: [-30, 30, 14], prop_aq_cairns: [-32, 32, 12], prop_aq_tripod: [-14, 14, 10], prop_aq_lamptower: [-20, 20, 12],
  prop_ar_anvilrock: [-62, 62, 34], prop_slagheap: [-36, 36, 16], prop_smelter: [-28, 28, 20], prop_coalpile: [-24, 24, 14], prop_orecart: [-16, 18, 12], prop_orecart_empty: [-16, 18, 12],
  prop_ww_hollowtree: [-46, 46, 20], prop_ww_stones: [-56, 56, 12], prop_ww_ruintower: [-30, 36, 20], prop_ww_lookout: [-26, 26, 16], prop_minerubble: [-28, 18, 14],
  prop_tv_dummy: [-6, 6, 8], prop_tv_wagon: [-40, 36, 16], prop_tv_wagon_b: [-40, 36, 16], prop_tv_windmill: [-26, 26, 22], prop_tv_stones: [-28, 28, 14], prop_tv_forge: [-28, 28, 16], prop_tv_crates: [-22, 22, 14],
  prop_tv_rack: [-22, 22, 10], prop_tv_lamprack: [-20, 20, 10], prop_hay: [-16, 16, 12], prop_thorns: [-16, 22, 10], prop_drums: [-20, 20, 12], prop_anvil: [-10, 10, 10], prop_halcrate: [-21, 21, 14],
  prop_ih_banner: [-4, 4, 6], prop_ih_waterwheel: [-32, 32, 18], prop_inn_barrel: [-12, 12, 10], prop_minelamp: [-4, 4, 6], prop_noticepost: [-6, 6, 8], prop_signalbox: [-18, 18, 14],
  prop_timber: [[-32, -20, 8], [20, 32, 8]],   // an archway: only the posts block, so you can walk through
  prop_db_reeds: 0, prop_db_reeds_b: 0, prop_tv_herbbed: 0, prop_tv_herbbed_b: 0, prop_glowshroom: 0, prop_ropecoil: 0, prop_db_breach: 0, prop_ih_pilings: 0, prop_chute: 0,
};
function propSolids([key, tx, ty, flag]) {
  const b = PROP_BASE[key] !== undefined ? PROP_BASE[key] : flag ? [-18, 18, 12] : 0; if (!b) return [];
  return (Array.isArray(b[0]) ? b : [b]).map(([l, r, d]) => ({ x: tx * TILE + l, y: ty * TILE - 2 - d, w: r - l, h: d }));
}
export function zoneSolids(zd, blds) {
  return blds.map(b => ({ x: b.x + 2, y: b.y + 10, w: b.w - 4, h: b.h - 10 }))
    .concat(...(zd.props || []).map(propSolids));
}
export const IH_BUILDINGS = zBuildings(ZD_IH);
export const IH_INN_DOOR   = ZSPOT(ZD_IH, 'inn_door');
export const IH_STORE_DOOR = ZSPOT(ZD_IH, 'store_door');
export const IH_SHRINE     = { ...ZSPOT(ZD_IH, 'shrine'), r: 54 };
export const IH_WAYSHRINE  = { ...ZSPOT(ZD_IH, 'wayshrine'), r: 30, map: 'ironhearth', name: 'Ironhearth Wayshrine' };
export const IH_CHARTER    = { ...ZSPOT(ZD_IH, 'charter'), r: 28 };
export const IH_LAMPS      = ZPTS(ZD_IH.lamps);
export const IH_GARDEN_TREES = ZPTS(ZD_IH.trees);

// ---------------- WHISPERING WOODS (v0.22.2: from src/zones/whispering_woods.json) ----------------
export const WW_BUILDINGS = zBuildings(ZD_WW);
// ---------------- HEARTHGATE RAIL YARD (starting zone; from src/zones/hearthgate.json) ----------------
export const HG_BUILDINGS = zBuildings(ZD_HG);
export const HG_TRAIN = { x: ZD_HG.spots.train[0] * TILE, y: (ZD_HG.spots.train[1] + 1) * TILE + 6 - 90, w: 450, h: 90 };
export const HG_INN_DOOR = ZSPOT(ZD_HG, 'inn_door');
export const HG_LAMPS = ZPTS(ZD_HG.lamps);
export const HG_ARRIVAL = ZSPOT(ZD_HG, 'arrival');

// ---------------- THORNMERE VALE (v0.22.3: from src/zones/thornmere.json) ----------------
// The Crossing stands in the wedge where Mosswater Creek and the Emberrun meet; below them runs the River Thorn.
export const TV_MILITIA = (([x1, y1, x2, y2]) => ({ x1, y1, x2, y2 }))(ZD_TV.militia.rect);   // Brask's fenced yard, open on the west
export const TV_CAMPFIRE = ZSPOT(ZD_TV, 'campfire');
export const TV_POOLS = ZD_TV.pools;
export const TV_PYLONS = ZPTS(ZD_TV.pylons.at);
export const TV_BUILDINGS = zBuildings(ZD_TV);
export const TV_INN_DOOR = ZSPOT(ZD_TV, 'inn_door');
export const TV_STORE_DOOR = ZSPOT(ZD_TV, 'store_door');
export const TV_HEARTH = { ...ZSPOT(ZD_TV, 'hearth'), r: 58 };
export const TV_FROM_IH = ZSPOT(ZD_TV, 'gate_ih');
export const TV_WAYSHRINE = { ...ZSPOT(ZD_TV, 'wayshrine'), r: 30, map: 'thornmere', name: 'Thornmere Crossing Wayshrine' };
export const TV_LAMPS = ZPTS(ZD_TV.lamps);
export const TV_TREES = ZD_TV.trees.map(([tx, ty, r]) => ({ x: tx * TILE, y: ty * TILE, r }));
// Woods side: the south branch runs on past Cinder Run to the rockslide (and the vale road beyond it)
export const WW_SLIDE = ZSPOT(ZD_WW, 'slide');
export const slideClear = () => !!(state.quests.completed.tv1_slide || (state.quests.active.tv1_slide && state.quests.active.tv1_slide.progress.rubble >= 3));
export const NODE_MAT = { 'Hearthbloom': 'hearthbloom', 'Wild Honeycomb': 'honeycomb', 'Vale Hearthbloom': 'valebloom', 'Blightcap': 'blightcap', 'Copper Vein': 'copper', 'Cinder Tin': 'tin',
  'Iron Seam': 'iron', 'Deepvein Silver': 'silver', 'Ember Mote': 'ember', 'Waystone Glow': 'glow', 'Vale Mote': 'vale', 'Hearthglass Shard': 'hearthglass',
  'Crag Sage': 'cragsage', 'Slagsteel Seam': 'slagsteel', 'Forge Mote': 'forgemote' };
// v0.19 gathering: the open maps get their nodes scattered over open ground (seeded, so the same spots every game), by zone level.
// Towns never get any (Ranger's Rest, Thornmere Crossing, Brasshollow, Station Nine, Ironhearth); Hearthgate's three Hearthbloom
// only show while a quest needs herbs (questOnly). Each subzone lists what grows there as [herb, ore, essence], each [[mat, weight]...].
export const NODE_NAME = { hearthbloom: 'Hearthbloom', valebloom: 'Vale Hearthbloom', blightcap: 'Blightcap', cragsage: 'Crag Sage', copper: 'Copper Vein', tin: 'Cinder Tin',
  iron: 'Iron Seam', silver: 'Deepvein Silver', slagsteel: 'Slagsteel Seam', ember: 'Ember Mote', glow: 'Waystone Glow', vale: 'Vale Mote', hearthglass: 'Hearthglass Shard', forgemote: 'Forge Mote' };
export const NODE_TYPES = ['herb', 'ore', 'essence'];
export const DEV_SAFE = { assay_vault: { x: 55 * TILE, y: 9 * TILE }, sunken_archive: { x: 88 * TILE, y: 9 * TILE }, shaft_nine: { x: 8 * TILE, y: 8 * TILE }, anvil_reaches: { x: ZSPOT(ZD_AR, 'wayshrine').x, y: ZSPOT(ZD_AR, 'wayshrine').y + 60 }, ashen_quarry: { x: ZSPOT(ZD_AQ, 'wayshrine').x, y: ZSPOT(ZD_AQ, 'wayshrine').y + 60 }, drowned_basin: { x: ZSPOT(ZD_DB, 'wayshrine').x, y: ZSPOT(ZD_DB, 'wayshrine').y + 60 }, thornmere: { x: TV_WAYSHRINE.x, y: TV_WAYSHRINE.y + 60 }, slagborn_hollow: { x: 7 * TILE, y: 21 * TILE }, inn: { x: 13 * TILE, y: 13.1 * TILE }, grimfang_den: { x: 7.5 * TILE, y: 6.4 * TILE }, millward: { x: 8 * TILE, y: 24.5 * TILE } };

// ---------------- MILLWARD DEPOT (v0.12 dungeon) · tile coords ----------------
// Five rooms on one line west→east (bunker, shed, hall, chamber) plus a side bay south of the hall.
// Everything outside a room or corridor is solid. A boss's doorways bar shut while it is fighting.
export const MD = {
  rooms: { bunker: { x1: 2, y1: 16, x2: 22, y2: 34 }, shed: { x1: 28, y1: 12, x2: 52, y2: 38 }, hall: { x1: 58, y1: 12, x2: 82, y2: 36 },
    bay: { x1: 61, y1: 41, x2: 79, y2: 50 }, chamber: { x1: 88, y1: 8, x2: 117, y2: 40 } },
  halls: [{ x1: 21, y1: 22, x2: 29, y2: 27 }, { x1: 51, y1: 22, x2: 59, y2: 27 }, { x1: 68, y1: 35, x2: 72, y2: 42 }, { x1: 81, y1: 22, x2: 89, y2: 27 }],
  doors: [{ boss: 'md_oldnine', x1: 27, y1: 22, x2: 28, y2: 27 }, { boss: 'md_oldnine', x1: 52, y1: 22, x2: 53, y2: 27 },
    { boss: 'md_ivet', x1: 57, y1: 22, x2: 58, y2: 27 }, { boss: 'md_ivet', x1: 82, y1: 22, x2: 83, y2: 27 }, { boss: 'md_ivet', x1: 68, y1: 36, x2: 72, y2: 37 },
    { boss: 'md_prest', x1: 87, y1: 22, x2: 88, y2: 27 }],
  entry: { x: 8 * TILE, y: 24.5 * TILE },
  chute: { x: 4.8 * TILE, y: 22.4 * TILE },
  console: { x: 10.5 * TILE, y: 18.6 * TILE },
  chest: { x: 77.2 * TILE, y: 43.8 * TILE },
  engine: { x: 36 * TILE, y: 16.8 * TILE },
  rig: { x: 102.5 * TILE, y: 12.6 * TILE },
  racks: [[60.8, 15], [64.2, 15], [75.8, 15], [79.2, 15]],
  coils: [[92, 13.2], [113, 13.2], [70, 14.6]],
  piles: [[16, 18.6], [19.5, 32.8], [4.4, 32.6], [12.6, 33.2], [20.4, 17.6]],
  turntable: { x: 45 * TILE, y: 25 * TILE, r: 150 },
  lamps: [[34, 13.4], [46, 13.4], [64, 13.4], [76, 13.4], [8, 17.4], [16, 17.4], [95, 9.4], [110, 9.4]]
};
MD.walk = [...Object.values(MD.rooms), ...MD.halls];

// ---------------- SLAGBORN HOLLOW (v0.16 rebuild · tile coords) ----------------
// Entry Adit (console) -> the Cinder Run (slag gallery, cut by two glowing channels you cross on bridges; the Paymaster's Cache
// south) -> the Collapsed Crossing (Shift-Boss Krell) -> the Foreman's Chamber (Varek). Rooms overlap their halls by a tile.
export const SH = {
  rooms: { adit: { x1: 2, y1: 16, x2: 16, y2: 26 }, run: { x1: 23, y1: 9, x2: 46, y2: 32 }, cache: { x1: 30, y1: 33, x2: 40, y2: 39 },
    crossing: { x1: 52, y1: 12, x2: 64, y2: 30 }, chamber: { x1: 70, y1: 8, x2: 82, y2: 34 } },
  halls: [{ x1: 15, y1: 19, x2: 24, y2: 23 }, { x1: 33, y1: 31, x2: 37, y2: 34 }, { x1: 45, y1: 19, x2: 53, y2: 23 }, { x1: 63, y1: 19, x2: 71, y2: 23 }],
  blocks: [   // solid ground inside rooms: molten channels (bridged), rubble from the collapse, chamber pillars
    { x1: 24, y1: 15.2, x2: 31, y2: 16.6, k: 'slag' }, { x1: 34, y1: 15.2, x2: 45, y2: 16.6, k: 'slag' },
    { x1: 24, y1: 25.4, x2: 38, y2: 26.8, k: 'slag' }, { x1: 41, y1: 25.4, x2: 45, y2: 26.8, k: 'slag' },
    { x1: 54, y1: 14, x2: 57, y2: 16.2, k: 'rubble' }, { x1: 59.6, y1: 25.4, x2: 62.4, y2: 27.8, k: 'rubble' }, { x1: 53.6, y1: 23.6, x2: 55.8, y2: 25.4, k: 'rubble' },
    { x1: 72, y1: 11, x2: 73.4, y2: 12.6, k: 'pillar' }, { x1: 79, y1: 11, x2: 80.4, y2: 12.6, k: 'pillar' },
    { x1: 72, y1: 28.4, x2: 73.4, y2: 30, k: 'pillar' }, { x1: 79, y1: 28.4, x2: 80.4, y2: 30, k: 'pillar' }
  ],
  doors: [{ boss: 'sh_krell', x1: 51.6, y1: 19, x2: 52.6, y2: 23 }, { boss: 'sh_krell', x1: 63.4, y1: 19, x2: 64.4, y2: 23 },
    { boss: 'boss_varek', x1: 69.4, y1: 19, x2: 70.4, y2: 23 }],
  entry: { x: 7 * TILE, y: 21 * TILE },
  exit: { x: 3.6 * TILE, y: 21 * TILE },
  console: { x: 10.5 * TILE, y: 17.4 * TILE },
  chest: { x: 35 * TILE, y: 37.6 * TILE },
  addSpots: [[53.6, 21], [62.4, 21], [58, 13.4]],
  timbers: [[19.6, 19.1], [27, 9.1], [34, 9.1], [41, 9.1], [49, 19.1], [56, 12.1], [61, 12.1], [67, 19.1], [74, 8.1], [78, 8.1], [6, 16.1], [12, 16.1]],
  lamps: [[5, 17.2], [14, 17.2], [26, 10.2], [43, 10.2], [33, 33.4], [38, 33.4], [53.4, 13.2], [62.6, 13.2], [71.4, 9.2], [80.6, 9.2], [71.4, 32.4], [80.6, 32.4]],
  carts: [[18.6, 22.2], [44, 22.2], [31, 37.4]],
  rubble: [[55.5, 16.4], [61, 28], [54.7, 25.6], [49.6, 30.6], [24.4, 31], [65.6, 13.4]]
};
SH.walk = [...Object.values(SH.rooms), ...SH.halls];

// ---------------- GRIMFANG'S DEN (v0.16 · cave, tile coords) ----------------
// The mouth opens off the north-west Woods. A tunnel drops to a junction: west to the wolf pack, north to the tainted spring,
// east and down past a side passage to an old trapper's cache, then on to Grimfang's lair.
export const GD = {
  rooms: { mouth: { x1: 2, y1: 2, x2: 14, y2: 10 }, pack: { x1: 1, y1: 17, x2: 10, y2: 26 }, spring: { x1: 15, y1: 1, x2: 30, y2: 7 },
    nook: { x1: 12, y1: 23, x2: 18, y2: 33 }, lair: { x1: 42, y1: 22, x2: 58, y2: 38 } },
  halls: [{ x1: 9, y1: 9, x2: 13, y2: 18 }, { x1: 9, y1: 14, x2: 31, y2: 18 }, { x1: 3, y1: 14, x2: 10, y2: 18 }, { x1: 21, y1: 6, x2: 25, y2: 15 },
    { x1: 27, y1: 14, x2: 31, y2: 31 }, { x1: 17, y1: 24, x2: 28, y2: 28 }, { x1: 27, y1: 29, x2: 43, y2: 33 }],
  blocks: [],
  entry: { x: 7.5 * TILE, y: 6.4 * TILE },
  exit: { x: 4.6 * TILE, y: 3.8 * TILE },
  stash: { x: 14.6 * TILE, y: 31.2 * TILE },
  stalagmites: [[3.4, 8.8], [12.8, 3.8], [16.2, 6.2], [29, 2.6], [44, 24.4], [56.4, 24.8], [56, 36.6], [43.4, 36.6], [1.8, 25.6], [12.8, 32.6], [30.6, 17.8], [8.6, 25.8]],
  shrooms: [[10, 24.8], [14.4, 28], [19, 5.6], [28.6, 5.8], [48, 37.2], [56.6, 30], [30.2, 30.8], [11, 16.8], [2.6, 18.6], [46, 23.6]],
  bones: [[50, 32], [54, 35.4], [45.4, 27], [4.4, 8.6], [8, 24.8], [34, 32.2]]
};
GD.walk = [...Object.values(GD.rooms), ...GD.halls];
// ---------------- SHAFT NINE (v0.18 · Lv 16–18 · Hard 20–22) ----------------
// Three levels stacked in one map, joined by cage lifts: the Collar (west→east), the Galleries (east→west, Rope-Boss Hagan),
// the Ninth Level (west→east: the prisoners' cut, then the Auger chamber with Factor Aurel).
export const SN = {
  rooms: {
    landing: { x1: 2, y1: 3, x2: 14, y2: 13 }, guard: { x1: 20, y1: 3, x2: 36, y2: 14 }, carts: { x1: 52, y1: 3, x2: 70, y2: 14 }, liftA: { x1: 80, y1: 3, x2: 92, y2: 13 },
    vault: { x1: 41, y1: 12.5, x2: 49, y2: 16.5 },
    liftAb: { x1: 80, y1: 20, x2: 92, y2: 31 }, flood: { x1: 58, y1: 20, x2: 73, y2: 32 }, ledge: { x1: 34, y1: 19.5, x2: 54, y2: 33 }, liftBt: { x1: 14, y1: 20, x2: 26, y2: 31 },
    liftBb: { x1: 4, y1: 38, x2: 16, y2: 49 }, veins: { x1: 20, y1: 38, x2: 38, y2: 49 }, cut: { x1: 40, y1: 37, x2: 58, y2: 50 }, chamber: { x1: 64, y1: 36.5, x2: 94, y2: 51 }
  },
  halls: [{ x1: 13, y1: 6.5, x2: 21, y2: 10 }, { x1: 35, y1: 7, x2: 53, y2: 11 }, { x1: 44, y1: 10, x2: 46, y2: 13 }, { x1: 69, y1: 7, x2: 81, y2: 11 },
    { x1: 72, y1: 23.5, x2: 81, y2: 27.5 }, { x1: 53, y1: 24, x2: 59, y2: 28 }, { x1: 25, y1: 24, x2: 35, y2: 28 },
    { x1: 15, y1: 42, x2: 21, y2: 46 }, { x1: 37, y1: 42, x2: 41, y2: 46 }, { x1: 57, y1: 42, x2: 65, y2: 46 }],
  blocks: [{ x1: 61, y1: 26, x2: 66, y2: 31, k: 'water' }, { x1: 66, y1: 20.5, x2: 71, y2: 23.2, k: 'water' }, { x1: 26, y1: 3, x2: 28.4, y2: 4.4, k: 'crate' },
    { x1: 66, y1: 3, x2: 68.4, y2: 4.4, k: 'crate' }, { x1: 66.5, y1: 37, x2: 69, y2: 38.4, k: 'crate' }, { x1: 89.5, y1: 49.4, x2: 92, y2: 50.8, k: 'crate' }],
  doors: [
    { boss: 'sn_hagan', x1: 54.2, y1: 24, x2: 55.2, y2: 28 }, { boss: 'sn_hagan', x1: 33.0, y1: 24, x2: 34.0, y2: 28 },
    { boss: 'sn_auger', x1: 63.0, y1: 42, x2: 64.0, y2: 46 }, { boss: 'sn_aurel', x1: 63.0, y1: 42, x2: 64.0, y2: 46 },
    { k: 'rescue', x1: 39.0, y1: 42, x2: 40.0, y2: 46, gate: () => !!G.snEvent },
    { k: 'gate', x1: 58.2, y1: 42, x2: 59.2, y2: 46, gate: () => !dgState('shaft_nine').rescued },
    { k: 'vault', x1: 44, y1: 11.6, x2: 46, y2: 12.4, gate: () => !dgState('shaft_nine').key }
  ],
  entry: { x: 8 * TILE, y: 8 * TILE }, exit: { x: 4.6 * TILE, y: 5.4 * TILE }, console: { x: 11.4 * TILE, y: 4.8 * TILE }, chest: { x: 59.6 * TILE, y: 30.6 * TILE },
  box: { x: 45 * TILE, y: 15.4 * TILE },
  lifts: [   // the cage lifts between levels: [x, y] of the cage, where it puts you, and what it says
    { x: 88.5, y: 5.6, to: [88.5, 24.4], text: 'Ride the cage down to the Galleries' }, { x: 88.5, y: 21.8, to: [88.5, 8.2], text: 'Ride the cage up to the Collar' },
    { x: 18, y: 21.8, to: [10, 42.4], text: 'Ride the cage down to the Ninth Level' }, { x: 10, y: 39.8, to: [18, 24.4], text: 'Ride the cage up to the Galleries' }
  ],
  shackles: [[43, 38.4], [47, 38.4], [51, 38.4], [55, 38.4], [45, 49.4], [53, 49.4]],
  waveSpots: [[42.5, 43.5], [56, 40], [56, 48], [49, 48.6], [49, 39.6]],
  cellSpots: [[66.5, 40], [66.5, 49.4], [92, 47], [92, 39]],
  auger: [82, 44], aurel: [90.5, 40], ropeAt: [44, 20.6],
  lamps: [[6, 3.4], [12, 9], [24, 3.4], [33, 3.4], [56, 3.4], [64, 3.4], [84, 3.4], [91, 9], [84, 20.4], [62, 20.4], [40, 19.9], [50, 19.9], [18, 20.4],
    [8, 38.4], [24, 38.4], [34, 38.4], [68, 37], [80, 37], [92, 37]],
  timbers: [[17, 8.2], [38, 9], [50, 9], [74, 9], [76, 25.5], [56, 26], [30, 26], [18, 44], [39, 44], [61, 44]],
  crates: [[30, 13.2, 1], [60, 13.2, 0], [70, 30.4, 1], [77, 49.6, 0], [72, 49.6, 1], [86, 37.6, 0]],
  carts: [[57, 12.6], [62, 4.6], [24, 30], [30, 47.6]],
  coils: [[38, 31.6], [50, 31.6], [36, 21.2]]
};
SN.walk = [...Object.values(SN.rooms), ...SN.halls];
// ---------------- THE ASSAY VAULT (v0.24 · Lv 18–20 · Hard 22–24) ----------------
// Under the Assay House. Layout A, "The Four Seals": a stair down into the Weighing Hall (the hub), a wing off each corner
// for each power that keeps a seal on the Inner Vault door, and the vault hall south to the Standard. Each wing runs
// hub → long hall → its records room → hall → hall → hall → the seal-keeper's room behind bars. The four wings are one
// plan mirrored: Deepvein NW, Meridian NE, Lumen SW, the Halcyon Compact SE.
export const AV_W = 110, AV_H = 84;
export const AV_FACTIONS = ['deepvein', 'meridian', 'lumen', 'compact'];
function avWing(id, fx, fy) {
  const X = x => fx ? AV_W - x : x, Y = y => fy ? AV_H - y : y;
  const R = r => ({ x1: fx ? AV_W - r.x2 : r.x1, x2: fx ? AV_W - r.x1 : r.x2, y1: fy ? AV_H - r.y2 : r.y1, y2: fy ? AV_H - r.y1 : r.y2 });
  const P = ([x, y, ...k]) => [X(x), Y(y), ...k];
  const boss = R({ x1: 2, y1: 2, x2: 26, y2: 14 }), side = R({ x1: 14, y1: 26, x2: 28, y2: 38 });
  return { id, fx, fy, boss, side,
    halls: [{ x1: 27, y1: 33, x2: 45, y2: 37 }, { x1: 18, y1: 17, x2: 22, y2: 27 }, { x1: 6, y1: 18, x2: 22, y2: 22 }, { x1: 6, y1: 13, x2: 10, y2: 19 }].map(R),
    bars: R({ x1: 6, y1: 14.1, x2: 10, y2: 15.1 }),
    bossAt: P([14, 8]),
    seeps: [{ x1: 32, y1: 33.6, x2: 35, y2: 36.4 }, { x1: 11, y1: 18.6, x2: 14, y2: 21.4 }].map(R),
    // along the side room's top wall: shelf, shelf, cabinet (wall things stay on the top wall however the wing is mirrored)
    wall: [X(16.5), X(19.5), X(22.5)], cabinet: [X(25.5), side.y1 + 1.1],
    floor: [[17, 30], [25, 35.5], [16.5, 36]].map(P),                    // side-room floor dressing
    corners: [[4.5, 4.5], [23.5, 4.5], [4.5, 12], [23.5, 12]].map(P),    // boss-room corners
    lanes: [5, 8, 11].map(y => Y(y)),                                       // Meridian conduit lanes (boss room)
    label: P([14, 2]), sideLabel: [X(21), side.y1] };
}
export const AV_WINGS = { deepvein: avWing('deepvein', false, false), meridian: avWing('meridian', true, false), lumen: avWing('lumen', false, true), compact: avWing('compact', true, true) };
export const AV = {
  rooms: { stair: { x1: 49, y1: 3, x2: 61, y2: 13 }, hub: { x1: 44, y1: 33, x2: 66, y2: 51 }, inner: { x1: 45, y1: 67, x2: 65, y2: 81 },
    ...Object.fromEntries(AV_FACTIONS.flatMap(f => [[f + '_boss', AV_WINGS[f].boss], [f + '_side', AV_WINGS[f].side]])) },
  halls: [{ x1: 53, y1: 12, x2: 57, y2: 34 }, { x1: 53, y1: 50, x2: 57, y2: 68 }, ...AV_FACTIONS.flatMap(f => AV_WINGS[f].halls)],
  scale: [55, 43.4], sockets: [[50, 38.4], [60, 38.4], [50, 48], [60, 48]], pillars: [[45.6, 43], [64.4, 43], [49, 35.4], [61, 35.4]],
  sealDoor: { x1: 53, y1: 58.4, x2: 57, y2: 59.4 },
  entry: { x: 55 * TILE, y: 8.5 * TILE }, exit: { x: 55 * TILE, y: 4.6 * TILE }, console: { x: 58.5 * TILE, y: 7 * TILE }, chest: { x: 55 * TILE, y: 79.4 * TILE },
  standard: [55, 73.5], standardLanes: [69.8, 73.8, 77.8], seeps: [{ x1: 47, y1: 49, x2: 49.6, y2: 50.8 }, ...AV_FACTIONS.flatMap(f => AV_WINGS[f].seeps)]
};
AV.walk = [...Object.values(AV.rooms), ...AV.halls];
const avZ = (id, name, sub, r) => ({ id, name, sub, x1: r.x1 * TILE, y1: (r.y1 - 1) * TILE, x2: r.x2 * TILE, y2: r.y2 * TILE });
const AV_NAMES = { deepvein: ['The Deepvein Wing', 'The Blast Gallery', 'Comptroller Ivo Rusk', 'The Tally Room'], meridian: ['The Meridian Wing', 'The Switchyard', 'Line-Marshal Odile Varn', 'The Manifest Room'],
  lumen: ['The Lumen Wing', 'The Lens Gallery', 'Archivist Ithrel', 'The Cell Library'], compact: ['The Compact Wing', 'The Sun Court', 'Factor Helmund Sayle', 'The Counting House'] };
export const AV_LABELS = AV_NAMES;
export const AV_SUBZONES = [
  avZ('av_inner', 'The Inner Vault', 'The Standard', AV.rooms.inner),
  ...AV_FACTIONS.map(f => avZ('av_' + f + '_boss', AV_NAMES[f][1], AV_NAMES[f][2], AV_WINGS[f].boss)),
  ...AV_FACTIONS.map(f => avZ('av_' + f + '_side', AV_NAMES[f][3], AV_NAMES[f][0], AV_WINGS[f].side)),
  avZ('av_hub', 'The Weighing Hall', 'Four seals, one door', AV.rooms.hub),
  avZ('av_seal', 'The Seal Door', 'The Inner Vault lies beyond', { x1: 53, y1: 51, x2: 57, y2: 67 }),
  avZ('av_stair', 'The Assay Stair', 'Under the Assay House', { x1: 49, y1: 1, x2: 61, y2: 33 }),
  ...AV_FACTIONS.map(f => { const w = AV_WINGS[f]; const h = w.halls[2]; return { ...avZ('av_' + f, AV_NAMES[f][0], 'The Assay Vault', w.fx ? { x1: 55, y1: w.fy ? 42 : 0, x2: 110, y2: w.fy ? 84 : 42 } : { x1: 0, y1: w.fy ? 42 : 0, x2: 55, y2: w.fy ? 84 : 42 }), tp: [(h.x1 + h.x2) / 2 * TILE, (h.y1 + h.y2) / 2 * TILE] }; })
];
AV.blocks = [{ x1: AV.scale[0] - 1.4, y1: AV.scale[1] - 0.9, x2: AV.scale[0] + 1.4, y2: AV.scale[1] + 0.1 },
  ...AV.pillars.map(([x, y]) => ({ x1: x - 0.35, y1: y - 0.6, x2: x + 0.35, y2: y + 0.1 })),
  ...AV.sockets.map(([x, y]) => ({ x1: x - 0.4, y1: y - 0.5, x2: x + 0.4, y2: y + 0.1 }))];
AV.doors = [...AV_FACTIONS.map(f => ({ boss: 'av_boss_' + f, ...AV_WINGS[f].bars })),
  { k: 'seal', ...AV.sealDoor, gate: () => !avSealsAll() }];
export const avSeal = f => !!dgState('assay_vault').dead['av_boss_' + f];
export const avSealsAll = () => AV_FACTIONS.every(avSeal);
// wall lamps: two on every room's top wall, one every ~9 tiles along the long east-west halls
AV.lamps = [...Object.values(AV.rooms).flatMap(r => [[r.x1 + 2, r.y1], [r.x2 - 2, r.y1]]),
  ...AV.halls.filter(h => h.x2 - h.x1 > 10).flatMap(h => [[(h.x1 + h.x2) / 2, h.y1]])];
// ---------------- THE SUNKEN ARCHIVE (v0.26.1 · Lv 20 · party of 3) ----------------
// Under Old Sallow. Layout C, "Under the Streets": down the hatch stair into the storm culverts, west and south into the
// knocked-through cellars of Canal Street (a snake of six), east into the bell tower's foundations (the Undertow), south
// into the shaft where a Deepvein dredge bucket broke through (Salvage-Boss Orla Grist), east into the Accord's Sluice
// Engine, and north up into the Archive itself (the Clerk-Warden) under the town hall, with its own ladder home.
// Water runs in channels through everything (SA.channels); the Sluice Engine pulses it until it's stopped.
// Every walk rect carries its floor (f): culvert, cellar, bell, silt, engine, archive.
export const SA_W = 100, SA_H = 78;
const saR = (x1, y1, x2, y2, f) => ({ x1, y1, x2, y2, f });
export const SA = {
  rooms: { stair: saR(82, 3, 94, 12, 'culvert'), junction: saR(38, 16, 52, 28, 'culvert'),
    c0: saR(12, 38, 23, 46, 'cellar'), c1: saR(26, 38, 37, 46, 'cellar'), c2: saR(40, 38, 51, 46, 'cellar'),
    c3: saR(12, 49, 23, 57, 'cellar'), c4: saR(26, 49, 37, 57, 'cellar'), c5: saR(40, 49, 51, 57, 'cellar'),
    bell: saR(58, 44, 77, 62, 'bell'), dredge: saR(52, 67, 80, 76, 'silt'), engine: saR(83, 44, 98, 76, 'engine'), archive: saR(78, 28, 98, 37, 'archive') },
  halls: [saR(86, 11, 90, 20, 'culvert'), saR(51, 19, 90, 24, 'culvert'), saR(44, 27, 48, 39, 'culvert'),
    saR(36, 40, 41, 44, 'cellar'), saR(22, 40, 27, 44, 'cellar'), saR(15, 45, 19, 50, 'cellar'), saR(22, 51, 27, 55, 'cellar'), saR(36, 51, 41, 55, 'cellar'),
    saR(50, 51, 59, 55, 'bell'), saR(65, 61, 69, 68, 'silt'), saR(79, 69, 84, 73, 'engine'), saR(88, 36, 92, 45, 'archive')],
  // water channels: the flood pulses run down these (step 2); everywhere else is a dry pocket
  channels: [saR(51, 21, 86, 22.4), saR(38, 21, 51, 22.4), saR(45.3, 16, 46.7, 28), saR(45.3, 28, 46.7, 38),
    ...['c0', 'c1', 'c2', 'c3', 'c4', 'c5'].map(k => null),
    saR(66.8, 44, 68.2, 62), saR(58, 52.3, 77, 53.7), saR(52, 73, 80, 74.6), saR(58.3, 67, 59.7, 68),
    saR(89.3, 53, 90.7, 76), saR(83, 60.3, 98, 61.7), saR(83, 68.3, 98, 69.7)],
  pool: [67.5, 53, 3.4],                 // the pit under the bell: where the channels meet
  engineAt: [90, 52.6], valves: [[85.2, 56.4], [95, 56.4], [93.6, 74.6]], bellAt: [62.2, 48.4], bucketAt: [59, 71.6],
  pit: { x1: 56.4, y1: 68.2, x2: 61.6, y2: 71.4 }, lectern: [88, 31.4], ennis: [17.5, 51.2],
  entry: { x: 88 * TILE, y: 8.5 * TILE }, exit: { x: 88 * TILE, y: 4.6 * TILE }, console: { x: 91.6 * TILE, y: 7 * TILE }, chest: { x: 94 * TILE, y: 35.2 * TILE },
  ladder: { x: 81.4 * TILE, y: 30.2 * TILE }
};
// the six cellars each have a gutter across the middle
SA.channels = SA.channels.filter(Boolean).concat(['c0', 'c1', 'c2', 'c3', 'c4', 'c5'].map(k => { const r = SA.rooms[k]; return saR(r.x1, r.y1 + 3.6, r.x2, r.y1 + 5); }));
SA.walk = [...Object.values(SA.rooms), ...SA.halls];
SA.blocks = [{ x1: SA.engineAt[0] - 2.2, y1: SA.engineAt[1] - 2.2, x2: SA.engineAt[0] + 2.2, y2: SA.engineAt[1] }, SA.pit,
  { x1: SA.bellAt[0] - 1.3, y1: SA.bellAt[1] - 1, x2: SA.bellAt[0] + 1.3, y2: SA.bellAt[1] }, { x1: SA.lectern[0] - 0.6, y1: SA.lectern[1] - 0.5, x2: SA.lectern[0] + 0.6, y2: SA.lectern[1] + 0.1 }];
// bars drop on a boss room's ways in while its boss fights; the Archive stays shut until the Sluice Engine is stopped
SA.doors = [{ boss: 'sa_undertow', x1: 57, y1: 51, x2: 58, y2: 55 }, { boss: 'sa_undertow', x1: 65, y1: 62, x2: 69, y2: 63 },
  { boss: 'sa_grist', x1: 65, y1: 66, x2: 69, y2: 67 }, { boss: 'sa_grist', x1: 79.6, y1: 69, x2: 80.6, y2: 73 },
  { boss: 'sa_engine', x1: 82, y1: 69, x2: 83, y2: 73 }, { boss: 'sa_clerk', x1: 88, y1: 37, x2: 92, y2: 38 },
  { k: 'archive', x1: 88, y1: 41, x2: 92, y2: 42, gate: () => !dgState('sunken_archive').dead.sa_engine }];
SA.lamps = [...Object.values(SA.rooms).flatMap(r => [[r.x1 + 2, r.y1], [r.x2 - 2, r.y1]]), ...SA.halls.filter(h => h.x2 - h.x1 > 10).flatMap(h => [[h.x1 + 8, h.y1], [h.x2 - 8, h.y1]])];
const saZ = (id, name, sub, r) => ({ id, name, sub, x1: r.x1 * TILE, y1: (r.y1 - 1) * TILE, x2: r.x2 * TILE, y2: r.y2 * TILE });
export const SA_SUBZONES = [
  saZ('sa_archive', 'The Archive', 'The Clerk-Warden · Every name in Sallow', SA.rooms.archive),
  saZ('sa_engine', 'The Sluice Engine', 'The machine that drowned the town', { x1: 79, y1: 44, x2: 98, y2: 76 }),
  saZ('sa_breakin', 'The Break-In', 'Salvage-Boss Orla Grist · Deepvein', { x1: 52, y1: 63, x2: 79, y2: 76 }),
  saZ('sa_bell', 'The Bell Foundations', 'The Undertow', { x1: 50, y1: 44, x2: 77, y2: 62 }),
  saZ('sa_weir', 'The Weir Cellar', 'Canal Street · Number Nine', SA.rooms.c3),
  saZ('sa_cellars', 'Canal Street Cellars', 'Knocked through, one into the next', { x1: 12, y1: 37, x2: 51, y2: 57 }),
  saZ('sa_culverts', 'The Storm Culverts', 'Under Old Sallow', { x1: 38, y1: 3, x2: 94, y2: 39 })
];
export const SA_LABELS = [['THE STORM CULVERTS', 70, 19], ['CANAL STREET CELLARS', 31.5, 38], ['No. 9 · THE WEIR CELLAR', 17.5, 49], ['THE BELL FOUNDATIONS', 67.5, 44],
  ['THE BREAK-IN', 66, 67], ['THE SLUICE ENGINE', 90.5, 44], ['THE ARCHIVE', 88, 28]];

// ---------------- INN INTERIOR (v0.16.1) ----------------
// Every inn's door opens into this common room (for now they share it); the sign and the barkeep follow state.currentInn.
export const INN_L = {
  room: { x1: 1, y1: 3, x2: 25, y2: 15 },
  bar: { x: 13, y: 5.5 }, keeper: { x: 13, y: 3.95 },
  tables: [[5, 9.2, 1], [11.5, 11.5, 2], [16.8, 8.8, 3], [21.4, 11.8, 1]],
  patrons: [[5, 8.35, 'a'], [16.8, 7.95, 'b'], [21.4, 10.95, 'c']],
  barrels: [[1.7, 14.2], [24.3, 14.2], [20, 4.6]],
  entry: { x: 13 * TILE, y: 13.1 * TILE },
  exit: { x: 13 * TILE, y: 14.3 * TILE }
};
INN_L.walk = [INN_L.room];
INN_L.blocks = [{ x1: 7, y1: 3, x2: 19, y2: 5.4 }, { x1: 2, y1: 3, x2: 5.8, y2: 4.4 }, { x1: 21, y1: 3, x2: 25, y2: 5.9 }, { x1: 19.6, y1: 3, x2: 20.4, y2: 4.5 },
  ...INN_L.tables.map(([x, y]) => ({ x1: x - 1.15, y1: y - 0.55, x2: x + 1.15, y2: y + 0.45 }))];
export const curInn = () => INNS[state.currentInn] || INNS[state.hearth && state.hearth.bind] || INNS.ironhearth;
export const innBarkeep = inn => inn.barkeep || inn.keeper;
export const outerMapId = () => state.mapId === 'inn' ? curInn().map : state.mapId;
// every walled-in map: what you can stand on, what's solid inside it, and the doors that bar while a boss fights
export const LAYOUTS = { millward: MD, slagborn_hollow: SH, grimfang_den: GD, inn: INN_L, shaft_nine: SN, assay_vault: AV, sunken_archive: SA };
export const MD_SOLIDS = [{ x: MD.engine.x - 92, y: MD.engine.y - 50, w: 184, h: 46 }, { x: MD.rig.x - 114, y: MD.rig.y - 70, w: 228, h: 70 }]
  .concat(MD.racks.map(([x, y]) => ({ x: x * TILE - 26, y: y * TILE - 30, w: 52, h: 30 })))
  .concat(MD.coils.map(([x, y]) => ({ x: x * TILE - 12, y: y * TILE - 18, w: 24, h: 18 })));

// ---------------- ANVIL REACHES (v0.22.4: from src/zones/anvil_reaches.json) ----------------
// You climb: the Ore Road switchbacks up from Ironhearth's North Gate past Brasshollow (under Anvil Rock) to Station Nine, whose
// palisade is the only way through the lower cliff band; the terrace road runs west to the smelters, the scrap road east over the
// Emberrun to the Firstforged graveyard; three climbs lead on up to the Greyspine Foothills and the sealed head of Shaft Nine.
export const AR_BUILDINGS = zBuildings(ZD_AR);
export const BH_INN_DOOR = ZSPOT(ZD_AR, 'inn_door');
export const BH_STORE_DOOR = ZSPOT(ZD_AR, 'store_door');
export const BH_HEARTH = { ...ZSPOT(ZD_AR, 'hearth'), r: 58 };
export const BH_WAYSHRINE = { ...ZSPOT(ZD_AR, 'wayshrine'), r: 30, map: 'anvil_reaches', name: 'Brasshollow Wayshrine' };
export const AR_ENTRY = ZSPOT(ZD_AR, 'in_ih');
export const AR_EXIT = ZSPOT(ZD_AR, 'gate_ih');
export const AR_LAMPS = ZPTS(ZD_AR.lamps);
export const AR_SMELTERS = ZPTS(ZD_AR.lists.smelters);
export const AR_SCRAPS = ZPTS(ZD_AR.lists.scraps);
export const AR_POOLS = ZD_AR.lists.pools;
export const AR_STATION = (([x1, y1, x2, y2]) => ({ x1, y1, x2, y2 }))(ZD_AR.lists.station);
export const AR_HEADFRAME = ZSPOT(ZD_AR, 'headframe');
export const AR_SHAFT = ZSPOT(ZD_AR, 'shaft');
export const AR_ANVILROCK = ZSPOT(ZD_AR, 'anvilrock');
export const AR_TREES = ZD_AR.trees.map(([tx, ty, r, snow]) => ({ x: tx * TILE, y: ty * TILE, r, snow: !!snow }));
export const AR_SOLIDS = zoneSolids(ZD_AR, AR_BUILDINGS)   // cliffs, palisade and the Emberrun are solid in the grid
  .concat(AR_SMELTERS.map(p => ({ x: p.x - 26, y: p.y - 22, w: 52, h: 22 })))
  .concat([{ x: AR_HEADFRAME.x - 36, y: AR_HEADFRAME.y - 20, w: 72, h: 20 }, { x: AR_SHAFT.x - 38, y: AR_SHAFT.y - 22, w: 76, h: 22 },
    { x: AR_ANVILROCK.x - 64, y: AR_ANVILROCK.y - 34, w: 128, h: 30 }]);
export const northGateOpen = () => !!state.quests.completed.tv9_nine;
// v0.22 remap: Ironhearth's South Gate (Vale Road to Thornmere) opens once you have reached the Reeve (The Mill-Race Road turned in)
export const southGateOpen = () => !!state.quests.completed.tv1_slide;
export const AR_TOUGH = { hp: 3.2, dmg: 1.30, rareHp: 1.75 };   // Anvil Reaches enemies vs the base formula (rares: on top of their usual double health)

// ---------------- ASHEN QUARRY (v0.22.5: from src/zones/ashen_quarry.json) ----------------
// Shared ground east of Thornmere where the three cartels and the Halcyon Compact race for the last deposits. A terraced open
// pit ringed by the Rim Road: Ashwatch (the Open Hearth militia outpost) on the north-west rim, the rim works along the west,
// the Halcyon Expedition Camp on the east rim. Wall bands cut the pit into the upper bench, the lower bench and the Ash Pit
// floor around the Fallow lake, where the Plaugist live and the Assay House keeps its vault. Two ramp routes switch back down:
// from the north-west (west bench, then onto the floor from the south) and from the camp (north-east, onto the floor from the east).
export const ZRECT = ([x1, y1, x2, y2]) => ({ x1, y1, x2, y2 });
export const AQ_FORT = ZRECT(ZD_AQ.lists.fort);
export const AQ_CAMP = ZRECT(ZD_AQ.lists.camp);
export const AQ_BUILDINGS = zBuildings(ZD_AQ);
export const AQ_INN_DOOR = ZSPOT(ZD_AQ, 'inn_door');
export const AQ_STORE_DOOR = ZSPOT(ZD_AQ, 'store_door');
export const AQ_HEARTH = { ...ZSPOT(ZD_AQ, 'hearth'), r: 58 };
export const AQ_WAYSHRINE = { ...ZSPOT(ZD_AQ, 'wayshrine'), r: 30, map: 'ashen_quarry', name: 'Ashwatch Wayshrine' };
export const AQ_ENTRY = ZSPOT(ZD_AQ, 'in_tv');
export const AQ_EXIT = ZSPOT(ZD_AQ, 'gate_tv');
export const AQ_VAULT = ZSPOT(ZD_AQ, 'vault');
export const AQ_LAKE = (([x, y, rx, ry]) => ({ x: x * TILE, y: y * TILE, rx: rx * TILE, ry: ry * TILE }))(ZD_AQ.lists.lake);   // Fallow sludge: solid in the grid
export const AQ_POOLS = ZD_AQ.lists.pools;   // little sludge pools (walkable, just grim)
export const AQ_LAMPS = ZPTS(ZD_AQ.lamps);
export const AQ_SOLIDS = zoneSolids(ZD_AQ, AQ_BUILDINGS);   // wall bands, palisade, cliffs and the lake are solid in the grid
export const AQ_TOUGH = { hp: 3.9, dmg: 1.45, rareHp: 1.6 };   // a notch above the Reaches

// ---------------- DROWNED BASIN (v0.26: from src/zones/drowned_basin.json) ----------------
// Where the River Thorn dies, south of Thornmere and below the Ashen Quarry's south rim. Three thirds, north to south:
// the Thorn Mouth (Reedwatch Camp, the flooded-out's encampment, with its campfire), the Braids (three channels round Lowmark,
// the Open Hearth stilt outpost, and a cartel dredge on each channel) and Old Sallow, the town the Tariff Accord drowned in
// YC 28, with the Sunken Archive under its town hall. Water is wadeable except the deep middles of the channels.
export const DB_TOUGH = { hp: 4.0, dmg: 1.50, rareHp: 1.6 };   // a notch above the Quarry: a fresh Lv 18 should find it hard going
export const DB_CAMP = ZRECT(ZD_DB.lists.camp);
export const DB_LOWMARK = ZRECT(ZD_DB.lists.lowmark);
export const DB_TOWN = ZRECT(ZD_DB.lists.town);
export const DB_BUILDINGS = zBuildings(ZD_DB);
export const DB_INN_DOOR = ZSPOT(ZD_DB, 'inn_door');
export const DB_STORE_DOOR = ZSPOT(ZD_DB, 'store_door');
export const DB_HEARTH = { ...ZSPOT(ZD_DB, 'hearth'), r: 58 };
export const DB_CAMPFIRE = { ...ZSPOT(ZD_DB, 'campfire'), r: 58 };
export const DB_WAYSHRINE = { ...ZSPOT(ZD_DB, 'wayshrine'), r: 30, map: 'drowned_basin', name: 'Lowmark Wayshrine' };
export const DB_ARCHIVE = ZSPOT(ZD_DB, 'archive');
export const DB_LAMPS = ZPTS(ZD_DB.lamps);
// v0.26 a campfire you can bind your Hearthstone to (no inn there): the Hearthstone lands you beside it
export const CAMP_BINDS = { reedwatch: { id: 'reedwatch', name: 'Reedwatch Campfire', map: 'drowned_basin', at: DB_CAMPFIRE } };
export const bindName = id => (INNS[id] || CAMP_BINDS[id] || INNS.ironhearth).name;
export const DB_SOLIDS = zoneSolids(ZD_DB, DB_BUILDINGS);   // reed walls, ruins, the sluice-wall and the deep channels are solid in the grid

export const RR_INN_DOOR = ZSPOT(ZD_WW, 'lodge_door');
export const WW_DEN_ROCK = { x: (ZD_WW.spots.den_mouth[0] - 4.8) * TILE, y: (ZD_WW.spots.den_mouth[1] - 4.4) * TILE, w: 9.6 * TILE, h: 3.8 * TILE };   // the outcrop over Grimfang's Den   // v0.16: the outcrop over Grimfang's Den
export const SOLIDS = {
  ironhearth: zoneSolids(ZD_IH, IH_BUILDINGS),   // walls and the river are solid in the grid
  whispering_woods: zoneSolids(ZD_WW, WW_BUILDINGS).concat([WW_DEN_ROCK]),
  slagborn_hollow: [], grimfang_den: [], inn: [], shaft_nine: [],
  millward: MD_SOLIDS,
  anvil_reaches: AR_SOLIDS,
  ashen_quarry: AQ_SOLIDS,
  drowned_basin: DB_SOLIDS,
  thornmere: zoneSolids(ZD_TV, TV_BUILDINGS)   // water is solid in the grid
    .concat(TV_PYLONS.map(p => ({ x: p.x - 14, y: p.y - 10, w: 28, h: 10 })))
    .concat([[TV_MILITIA.x1, TV_MILITIA.y1, TV_MILITIA.x2, TV_MILITIA.y1], [TV_MILITIA.x1, TV_MILITIA.y2, TV_MILITIA.x2, TV_MILITIA.y2], [TV_MILITIA.x2, TV_MILITIA.y1, TV_MILITIA.x2, TV_MILITIA.y2],
      [TV_MILITIA.x1, TV_MILITIA.y1, TV_MILITIA.x1, TV_MILITIA.y1 + 2.6], [TV_MILITIA.x1, TV_MILITIA.y1 + 5.4, TV_MILITIA.x1, TV_MILITIA.y2]].map(([a, b, c2, d]) => ({ x: a * TILE - 3, y: b * TILE - 8, w: (c2 - a) * TILE + 6, h: (d - b) * TILE + 10 }))),
  hearthgate: zoneSolids(ZD_HG, HG_BUILDINGS).concat([{ x: HG_TRAIN.x, y: HG_TRAIN.y + 30, w: HG_TRAIN.w, h: HG_TRAIN.h - 30 }])
};
export const INNS = {
  // band = local talent level range (hires never exceed its top, nor your level); mix = odds of Green/Seasoned/Veteran/Elite
  ironhearth:   { id: 'ironhearth',   name: 'The Banked Ember', map: 'ironhearth',       door: IH_INN_DOOR, keeper: 'Innkeep Bramwell', band: [1, 35], mix: [15, 40, 30, 15], blurb: 'The capital draws the best blades in Kaldera.' },
  hearthgate:   { id: 'hearthgate', name: 'The Coal-Lamp Canteen', map: 'hearthgate', door: HG_INN_DOOR, keeper: 'Matron Hesk', barkeep: 'Pell, Canteen Cook', band: [1, 4], mix: [55, 40, 5, 0], blurb: 'Rail hands and farm kids looking for their first job.' },
  rangers_rest: { id: 'rangers_rest', name: "Ranger's Rest Lodge", map: 'whispering_woods', door: RR_INN_DOOR, keeper: 'Warden Ilse', barkeep: 'Corin, Lodge Cook', band: [1, 7], mix: [35, 45, 18, 2], blurb: 'Woodsfolk and wardens between patrols.' },
  thornmere:    { id: 'thornmere', name: 'The Millrace Inn', map: 'thornmere', door: TV_INN_DOOR, keeper: 'Widow Fenn', band: [6, 12], mix: [25, 45, 24, 6], blurb: 'Vale militia and caravan guards, hardened by the Grid.' },
  ashwatch:     { id: 'ashwatch', name: 'The Picket', map: 'ashen_quarry', door: AQ_INN_DOOR, keeper: 'Sergeant-Cook Hallam', band: [12, 18], mix: [8, 38, 40, 14], blurb: 'Militia off watch, quarry hands between shifts and the odd Hajat caravan guard. Hardy, and they know the benches.' },
  lowmark:      { id: 'lowmark', name: 'The Dry Plank', map: 'drowned_basin', door: DB_INN_DOOR, keeper: 'Innkeep Moll Arden', band: [15, 20], mix: [5, 30, 45, 20], blurb: 'Stilt-wardens, dredge deserters and Tamar boatmen. Everyone here can swim, and everyone here can fight.' },
  brasshollow:  { id: 'brasshollow', name: 'The Paid-Up Pick', map: 'anvil_reaches', door: BH_INN_DOOR, keeper: 'Innkeep Dorrit Vane', band: [10, 17], mix: [15, 42, 33, 10], blurb: 'Free miners and Open Hearth smiths who know every switchback on the mountain.' }
};

// Hand-lit Waystones along Lamplight Road
export const WW_WAYSTONES = ZPTS(ZD_WW.waystones.at);
// v0.22.2: the Woods' trees come from the zone file (dense in the Deepwood and round the den, thin in the meadows)
export const WW_TREES = ZD_WW.trees.map(([tx, ty, r]) => ({ x: tx * TILE, y: ty * TILE, r }));

export const WW_CAMPFIRE   = { ...ZSPOT(ZD_WW, 'campfire'), r: 58 };
export const WW_DEN_MOUTH  = ZSPOT(ZD_WW, 'den_mouth');   // the cave mouth into Grimfang's Den
export const WW_WAYSHRINE  = { ...ZSPOT(ZD_WW, 'wayshrine'), r: 30, map: 'whispering_woods', name: "Ranger's Rest Wayshrine" };

// Portals / Zone Transitions
export const PORTALS = [
  { id: 'ih_to_ww', map: 'ironhearth',       x: ZSPOT(ZD_IH, 'gate_west').x, y: ZSPOT(ZD_IH, 'gate_west').y, r: 36, toMap: 'whispering_woods', toX: ZSPOT(ZD_WW, 'in_ih').x, toY: ZSPOT(ZD_WW, 'in_ih').y, label: '[E / A] Exit Gatewall to Whispering Woods', pill: '[E / A] Whispering Woods', icon: '🌲' },
  { id: 'ww_to_ih', map: 'whispering_woods', x: ZSPOT(ZD_WW, 'gate_ih').x, y: ZSPOT(ZD_WW, 'gate_ih').y, r: 36, toMap: 'ironhearth',       toX: ZSPOT(ZD_IH, 'in_west').x, toY: ZSPOT(ZD_IH, 'in_west').y, label: '[E / A] Enter Ironhearth Gatewall',         pill: '[E / A] Ironhearth',       icon: '🏰' },
  { id: 'ww_to_sh', map: 'whispering_woods', x: ZSPOT(ZD_WW, 'hollow_door').x, y: ZSPOT(ZD_WW, 'hollow_door').y, r: 36, toMap: 'slagborn_hollow',  toX: SH.entry.x, toY: SH.entry.y, label: '[E / A] Enter Slagborn Hollow (Lv 6–8)',    pill: '[E / A] Slagborn Hollow',  icon: '⛏️' },
  { id: 'ih_to_hg', map: 'ironhearth',       x: ZSPOT(ZD_IH, 'gate_east').x, y: ZSPOT(ZD_IH, 'gate_east').y, r: 36, toMap: 'hearthgate',       toX: ZSPOT(ZD_HG, 'in_west').x, toY: ZSPOT(ZD_HG, 'in_west').y, label: '[E / A] East Gate to Hearthgate Rail Yard',  pill: '[E / A] Rail Yard', icon: '🚂' },
  { id: 'hg_to_ih', map: 'hearthgate',       x: ZSPOT(ZD_HG, 'gate_west').x, y: ZSPOT(ZD_HG, 'gate_west').y, r: 36, toMap: 'ironhearth',       toX: ZSPOT(ZD_IH, 'in_east').x, toY: ZSPOT(ZD_IH, 'in_east').y, label: '[E / A] Enter Ironhearth (East Gate)',      pill: '[E / A] Ironhearth', icon: '🏰' },
  { id: 'ww_to_tv', map: 'whispering_woods', x: ZSPOT(ZD_WW, 'gate_tv').x, y: ZSPOT(ZD_WW, 'gate_tv').y, r: 36, toMap: 'thornmere', toX: ZSPOT(ZD_TV, 'in_ww').x, toY: ZSPOT(ZD_TV, 'in_ww').y, label: '[E / A] Take the vale road to Thornmere Vale (Lv 7–12)', pill: '[E / A] Thornmere Vale', icon: '🌾',
    locked: () => !slideClear(), lockedLabel: 'Rockslide: the vale road is blocked', lockedMsg: '🪨 The rockslide still blocks the vale road. Lamplighter Tessa at Ranger’s Rest knows who’s clearing it.' },
  { id: 'tv_to_ww', map: 'thornmere',        x: ZSPOT(ZD_TV, 'gate_ww').x, y: ZSPOT(ZD_TV, 'gate_ww').y, r: 36, toMap: 'whispering_woods', toX: ZSPOT(ZD_WW, 'in_tv').x, toY: ZSPOT(ZD_WW, 'in_tv').y, label: '[E / A] North to Whispering Woods', pill: '[E / A] Whispering Woods', icon: '🌲' },
  { id: 'sh_to_ww', map: 'slagborn_hollow',  x: SH.exit.x, y: SH.exit.y, r: 36, toMap: 'whispering_woods', toX: ZSPOT(ZD_WW, 'in_hollow').x, toY: ZSPOT(ZD_WW, 'in_hollow').y, label: '[E / A] Exit to Cinder Run',                pill: '[E / A] Exit Shaft',       icon: '🚪' },
  { id: 'tv_to_md', map: 'thornmere', x: ZSPOT(ZD_TV, 'chute').x, y: ZSPOT(ZD_TV, 'chute').y, r: 30, toMap: 'millward', toX: MD.entry.x, toY: MD.entry.y, label: '[E / A] Drop down the coal chute: Millward Depot (Lv 10–12 · party of 3)', pill: '[E / A] Coal Chute', icon: '⛏️', dungeon: true,
    locked: () => !state.quests.completed.tv7_depot, lockedLabel: 'Coal chute: jammed solid', lockedMsg: '⛏️ The coal chute is jammed with clinker. Reeve Maddock wants you to look at the depot doors first, then find Signalman Osk.' },
  { id: 'md_to_tv', map: 'millward', x: MD.chute.x, y: MD.chute.y + 14, r: 34, toMap: 'thornmere', toX: ZSPOT(ZD_TV, 'in_chute').x, toY: ZSPOT(ZD_TV, 'in_chute').y, label: '[E / A] Climb the chute back to Millward Yard', pill: '[E / A] Climb Out', icon: '🪜' },
  // v0.16 Grimfang's Den is a cave now
  { id: 'ww_to_gd', map: 'whispering_woods', x: WW_DEN_MOUTH.x, y: WW_DEN_MOUTH.y + 6, r: 30, toMap: 'grimfang_den', toX: GD.entry.x, toY: GD.entry.y, label: "[E / A] Enter Grimfang's Den (Lv 4–5 cave)", pill: '[E / A] Enter Den', icon: '🕳️' },
  { id: 'gd_to_ww', map: 'grimfang_den', x: GD.exit.x, y: GD.exit.y, r: 34, toMap: 'whispering_woods', toX: WW_DEN_MOUTH.x, toY: WW_DEN_MOUTH.y + 1.6 * TILE, label: '[E / A] Climb out to the Whispering Woods', pill: '[E / A] Leave Den', icon: '🌲' },
  // v0.14 Anvil Reaches: the North Gate at the top of Ironhearth's alley
  { id: 'ih_to_ar', map: 'ironhearth', x: ZSPOT(ZD_IH, 'gate_north').x, y: ZSPOT(ZD_IH, 'gate_north').y, r: 36, toMap: 'anvil_reaches', toX: AR_ENTRY.x, toY: AR_ENTRY.y, label: '[E / A] North Gate: the Ore Road to the Anvil Reaches (Lv 12–17)', pill: '[E / A] Anvil Reaches', icon: '⛰️',
    locked: () => !northGateOpen(), lockedLabel: 'North Gate: barred by the Gatewall watch', lockedMsg: '🚧 The North Gate stays barred. The watch opens it for nobody without the Reeve of Thornmere’s word, and he wants Millward dealt with first.' },
  // v0.18 Shaft Nine: the cage lift runs once the chain is cut
  { id: 'ar_to_sn', map: 'anvil_reaches', x: AR_SHAFT.x, y: AR_SHAFT.y + 48, r: 30, toMap: 'shaft_nine', toX: SN.entry.x, toY: SN.entry.y, label: '[E / A] Ride the cage lift down Shaft Nine (Lv 16–18 · party of 3)', pill: '[E / A] Cage Lift', icon: '⛓️',
    locked: () => !snLiftOpen(), lockedLabel: 'Cage lift: chained shut', lockedMsg: '⛓️ Cartel chain and a Deepvein seal hold the cage. Forewoman Hild Torin in Brasshollow is working on it.' },
  { id: 'sn_to_ar', map: 'shaft_nine', x: SN.exit.x, y: SN.exit.y + 20, r: 34, toMap: 'anvil_reaches', toX: AR_SHAFT.x, toY: AR_SHAFT.y + 74, label: '[E / A] Ride the cage up to the shaft head', pill: '[E / A] Surface', icon: '⛓️' },
  // v0.24 the Assay Vault: the vault doors under the Assay House open once Marr's crew has the seals off (aq11_vault)
  { id: 'aq_to_av', map: 'ashen_quarry', x: AQ_VAULT.x, y: AQ_VAULT.y + 30, r: 30, toMap: 'assay_vault', toX: AV.entry.x, toY: AV.entry.y, label: '[E / A] Go down into the Assay Vault (Lv 18–20 · party of 3)', pill: '[E / A] Assay Vault', icon: '⚖️', dungeon: true,
    locked: () => !state.quests.completed.aq11_vault, lockedLabel: 'Assay House vault: sealed', lockedMsg: '⚖️ Four seals and a Compact sun hold the vault doors shut.' },
  { id: 'av_to_aq', map: 'assay_vault', x: AV.exit.x, y: AV.exit.y + 20, r: 34, toMap: 'ashen_quarry', toX: AQ_VAULT.x, toY: AQ_VAULT.y + 60, label: '[E / A] Climb the stair to the Assay House', pill: '[E / A] Climb Out', icon: '🪜' },
  // v0.26.1 the Sunken Archive: the hatch in the town-hall steps opens once Hannet has heard what you found (db14_archive)
  { id: 'db_to_sa', map: 'drowned_basin', x: DB_ARCHIVE.x, y: DB_ARCHIVE.y + 24, r: 30, toMap: 'sunken_archive', toX: SA.entry.x, toY: SA.entry.y, label: '[E / A] Go down the hatch into the Sunken Archive (Lv 20 · party of 3)', pill: '[E / A] Sunken Archive', icon: '📜', dungeon: true,
    locked: () => !state.quests.completed.db14_archive, lockedLabel: 'Archive hatch: sealed', lockedMsg: '🔒 Four cartel seals and a Hearth Council seal over them all. Hannet will want to know about this first.' },
  { id: 'sa_to_db', map: 'sunken_archive', x: SA.exit.x, y: SA.exit.y + 20, r: 34, toMap: 'drowned_basin', toX: DB_ARCHIVE.x, toY: DB_ARCHIVE.y + 64, label: '[E / A] Climb the hatch stair to Old Sallow', pill: '[E / A] Climb Out', icon: '🪜' },
  { id: 'sa_ladder', map: 'sunken_archive', x: SA.ladder.x, y: SA.ladder.y + 20, r: 30, toMap: 'drowned_basin', toX: DB_ARCHIVE.x, toY: DB_ARCHIVE.y + 64, label: '[E / A] Climb the Archive ladder into the town hall', pill: '[E / A] Ladder Up', icon: '🪜',
    locked: () => !dgState('sunken_archive').dead.sa_clerk, lockedLabel: 'Archive ladder: barred', lockedMsg: '🔒 Barred from below. The Clerk-Warden holds the key.' },
  // v0.22.1 the South Gate and the Vale Road: barred until the Reeve has your word (The Mill-Race Road turned in)
  { id: 'ih_to_tv', map: 'ironhearth', x: ZSPOT(ZD_IH, 'gate_south').x, y: ZSPOT(ZD_IH, 'gate_south').y, r: 36, toMap: 'thornmere', toX: ZSPOT(ZD_TV, 'in_ih').x, toY: ZSPOT(ZD_TV, 'in_ih').y, label: '[E / A] South Gate: the Vale Road to Thornmere Vale (Lv 6–12)', pill: '[E / A] Thornmere Vale', icon: '🌾',
    locked: () => !southGateOpen(), lockedLabel: 'South Gate: barred', lockedMsg: '🚧 The South Gate stays barred until the Reeve of Thornmere sends word. Marshal Thorne will point you the long way round, through the Woods.' },
  { id: 'tv_to_ih', map: 'thornmere', x: TV_FROM_IH.x, y: TV_FROM_IH.y, r: 36, toMap: 'ironhearth', toX: ZSPOT(ZD_IH, 'in_south').x, toY: ZSPOT(ZD_IH, 'in_south').y, label: '[E / A] North up the Vale Road to Ironhearth (South Gate)', pill: '[E / A] Ironhearth', icon: '🏰',
    locked: () => !southGateOpen(), lockedLabel: 'Vale Road: the South Gate is barred', lockedMsg: '🚧 Ironhearth’s South Gate is barred from the inside. The Reeve can send word to open it.' },
  { id: 'tv_to_aq', map: 'thornmere', x: ZSPOT(ZD_TV, 'gate_aq').x, y: ZSPOT(ZD_TV, 'gate_aq').y, r: 36, toMap: 'ashen_quarry', toX: AQ_ENTRY.x, toY: AQ_ENTRY.y, label: '[E / A] East along the ridge road: Ashen Quarry (Lv 15–18)', pill: '[E / A] Ashen Quarry', icon: '⛰️' },
  { id: 'aq_to_tv', map: 'ashen_quarry', x: AQ_EXIT.x, y: AQ_EXIT.y, r: 36, toMap: 'thornmere', toX: ZSPOT(ZD_TV, 'in_aq').x, toY: ZSPOT(ZD_TV, 'in_aq').y, label: '[E / A] West to Thornmere Vale', pill: '[E / A] Thornmere Vale', icon: '🌾' },
  // v0.26 the Drowned Basin: planks over Thornmere's flooded causeway, and the south-rim path down from the Ashen Quarry
  { id: 'tv_to_db', map: 'thornmere', x: ZSPOT(ZD_TV, 'gate_db').x, y: ZSPOT(ZD_TV, 'gate_db').y, r: 36, toMap: 'drowned_basin', toX: ZSPOT(ZD_DB, 'in_tv').x, toY: ZSPOT(ZD_DB, 'in_tv').y, label: '[E / A] South over the flooded causeway: the Drowned Basin (Lv 18–20)', pill: '[E / A] Drowned Basin', icon: '🌊' },
  { id: 'db_to_tv', map: 'drowned_basin', x: ZSPOT(ZD_DB, 'gate_tv').x, y: ZSPOT(ZD_DB, 'gate_tv').y, r: 36, toMap: 'thornmere', toX: ZSPOT(ZD_TV, 'in_db').x, toY: ZSPOT(ZD_TV, 'in_db').y, label: '[E / A] North up the causeway to Thornmere Vale', pill: '[E / A] Thornmere Vale', icon: '🌾' },
  { id: 'aq_to_db', map: 'ashen_quarry', x: ZSPOT(ZD_AQ, 'gate_db').x, y: ZSPOT(ZD_AQ, 'gate_db').y, r: 36, toMap: 'drowned_basin', toX: ZSPOT(ZD_DB, 'in_aq').x, toY: ZSPOT(ZD_DB, 'in_aq').y, label: '[E / A] Down the south-rim path: the Drowned Basin (Lv 18–20)', pill: '[E / A] Drowned Basin', icon: '🌊' },
  { id: 'db_to_aq', map: 'drowned_basin', x: ZSPOT(ZD_DB, 'gate_aq').x, y: ZSPOT(ZD_DB, 'gate_aq').y, r: 36, toMap: 'ashen_quarry', toX: ZSPOT(ZD_AQ, 'in_db').x, toY: ZSPOT(ZD_AQ, 'in_db').y, label: '[E / A] Climb the south-rim path to the Ashen Quarry', pill: '[E / A] Ashen Quarry', icon: '⛏️' },
  { id: 'db_to_sd', map: 'drowned_basin', x: ZSPOT(ZD_DB, 'gate_sd').x + 30, y: ZSPOT(ZD_DB, 'gate_sd').y, r: 40, toMap: 'drowned_basin', toX: 0, toY: 0, label: '[E / A] West to Sunscar Deep', pill: '[E / A] Sunscar Deep', icon: '🏜️',
    locked: () => true, lockedLabel: 'West road: barred', lockedMsg: '🚧 Accord barrier-gates bar the old west road to Sunscar Deep. Nobody has the key, and the water beyond is worse.' },
  { id: 'db_to_fm', map: 'drowned_basin', x: ZSPOT(ZD_DB, 'gate_fm').x - 30, y: ZSPOT(ZD_DB, 'gate_fm').y, r: 40, toMap: 'drowned_basin', toX: 0, toY: 0, label: '[E / A] East to Fallowmarch', pill: '[E / A] Fallowmarch', icon: '🌾',
    locked: () => true, lockedLabel: 'East road: barred', lockedMsg: '🚧 The east road to Fallowmarch is staked and chained. Halcyon Compact notices say it is "under survey".' },
  { id: 'ar_to_ih', map: 'anvil_reaches', x: AR_EXIT.x, y: AR_EXIT.y, r: 36, toMap: 'ironhearth', toX: ZSPOT(ZD_IH, 'in_north').x, toY: ZSPOT(ZD_IH, 'in_north').y, label: '[E / A] South through the North Gate to Ironhearth', pill: '[E / A] Ironhearth', icon: '🏰' }
];


// ---------------- TREES (v0.13.1) ----------------
// Each tree: sprite (small/large) and a scale, so the woods mix saplings and old giants (about 1.2–2.3 characters tall).
// The trunk is solid; the canopy is drawn in depth order, so walking north of a tree puts you behind its leaves.
export const TREE_SETS = { whispering_woods: WW_TREES, thornmere: TV_TREES, ironhearth: IH_GARDEN_TREES, anvil_reaches: AR_TREES };
(function sizeTrees() {
  for (const k in TREE_SETS) TREE_SETS[k].forEach(t => {
    const h = Math.abs(Math.sin(t.x * 12.9898 + t.y * 78.233) * 43758.5453) % 1;
    t.big = k !== 'ironhearth' && (t.r || 22) >= 27;
    t.s = t.big ? 2.4 + h * 1.1 : 2.1 + h * 0.8;
    if (k === 'anvil_reaches') { t.pine = true; t.s = t.big ? 2.0 + h * 0.8 : 1.9 + h * 0.7; }   // pines: tall and narrow
    t.base = t.y + 24;
  });
})();
export const SOLIDS_BASE = {};

// Deepvein Shift Ledger (spawns in Slagborn Hollow after Foreman Varek falls)
export const SHIFT_LEDGER = { map: 'slagborn_hollow', x: 80.6 * TILE, y: 16 * TILE, r: 28 };
