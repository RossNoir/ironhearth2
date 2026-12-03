// Project Ironhearth · world/movement.js: Zone grids, roads, wading, collision, moveEntity, threat and damage to the party.
import ZD_IH from '../zones/ironhearth.json';
import ZD_HG from '../zones/hearthgate.json';
import ZD_WW from '../zones/whispering_woods.json';
import ZD_TV from '../zones/thornmere.json';
import ZD_AR from '../zones/anvil_reaches.json';
import ZD_AQ from '../zones/ashen_quarry.json';
import ZD_DB from '../zones/drowned_basin.json';
import * as Zone from '../zone.js';
import * as Sfx from '../sfx.js';
import { raceOf } from '../races.js';
import { TILE } from '../core/canvas.js';
import { state } from '../core/state.js';
import { AQ_BUILDINGS, AQ_WAYSHRINE, AR_BUILDINGS, DB_BUILDINGS, DB_WAYSHRINE, BH_WAYSHRINE, HG_ARRIVAL, HG_BUILDINGS, IH_BUILDINGS, IH_WAYSHRINE, LAYOUTS, MAPS, SOLIDS, TV_BUILDINGS, TV_WAYSHRINE, WW_BUILDINGS, WW_WAYSHRINE } from './maps.js';
import { getPlayer, spawnText } from '../core/helpers.js';
import { fx } from '../party/party.js';
import { burst, reducedFx } from '../render/fx.js';
import { petTakeHit } from '../combat/pets.js';
import { breakStealth } from '../combat/stealth.js';
import { blessOn, buffOn } from '../items/professions.js';
import { dgBlocked } from '../dungeons/dungeons.js';
import { devOn } from '../core/dev.js';

// ==================== UPDATE LOOP ====================
// ---- v0.22 remap groundwork ----
// Rebuilt zones keep their ground as a tile grid (src/zones/<id>.json, made by scripts/maps/*.py, read by src/zone.js).
// ZONE_DEFS fills in as each zone is rebuilt; until then a map keeps its hand-placed layout.
export const ZONE_DEFS = { ironhearth: ZD_IH, hearthgate: ZD_HG, whispering_woods: ZD_WW, thornmere: ZD_TV, anvil_reaches: ZD_AR, ashen_quarry: ZD_AQ, drowned_basin: ZD_DB };
export const ZONE_RENDER = {};
export const ZONE_BLDS = { ironhearth: IH_BUILDINGS, hearthgate: HG_BUILDINGS, whispering_woods: WW_BUILDINGS, thornmere: TV_BUILDINGS, anvil_reaches: AR_BUILDINGS, ashen_quarry: AQ_BUILDINGS, drowned_basin: DB_BUILDINGS };   // per rebuilt zone: draws its buildings, props and landmarks over the grid
export const ZONE_GRIDS = {};
export const zoneGrid = id => { if (!ZONE_DEFS[id]) return null; return ZONE_GRIDS[id] || (ZONE_GRIDS[id] = Zone.loadZone(ZONE_DEFS[id], TILE)); };
// Roads are a little quicker to walk (party and wayfarers, not enemies). Old maps: their road rectangles, rasterized once.
export const ROAD_SPEED = 1.1;
// v0.23.2 wading: zone water is walkable at 60% speed (src/zone.js keeps river drops through cliffs and walls solid)
export const WADE_SPEED = 0.6;
export function wading(ent) { const zg = zoneGrid(state.mapId); return !!(zg && !ent.dead && Zone.wadeAt(zg, ent.x, ent.y + 14)); }
export const ROAD_RECTS = () => ({});   // v0.22.5: every open map is a zone grid now; roads come from its road flag
export const roadMasks = {};
export function onRoad(id, x, y) {
  const z = zoneGrid(id); if (z) return Zone.roadAt(z, x, y);
  let m = roadMasks[id];
  if (m === undefined) {
    const rects = ROAD_RECTS()[id], map = MAPS[id];
    if (!rects || !map) { roadMasks[id] = null; return false; }
    m = roadMasks[id] = { cols: map.cols, a: new Uint8Array(map.cols * map.rows) };
    for (const r of rects) for (let ty = Math.floor(r.y1); ty < Math.ceil(r.y2); ty++) for (let tx = Math.floor(r.x1); tx < Math.ceil(r.x2); tx++) if (tx >= 0 && ty >= 0 && tx < map.cols && ty < map.rows) m.a[ty * map.cols + tx] = 1;
  }
  if (!m) return false;
  const tx = Math.floor(x / TILE), ty = Math.floor(y / TILE);
  return tx >= 0 && ty >= 0 && tx < m.cols && !!m.a[ty * m.cols + tx];
}
// Each open map has a layout version. A save made on an older layout wakes you somewhere safe on the new one.
export const MAP_LAYOUT = { hearthgate: 2, ironhearth: 2, whispering_woods: 2, thornmere: 2, anvil_reaches: 2, ashen_quarry: 2, drowned_basin: 1 };
export const MAP_SAFE = {
  hearthgate: () => HG_ARRIVAL, ironhearth: () => ({ x: IH_WAYSHRINE.x, y: IH_WAYSHRINE.y + 44 }),
  whispering_woods: () => ({ x: WW_WAYSHRINE.x, y: WW_WAYSHRINE.y + 44 }), thornmere: () => ({ x: TV_WAYSHRINE.x, y: TV_WAYSHRINE.y + 44 }),
  anvil_reaches: () => ({ x: BH_WAYSHRINE.x, y: BH_WAYSHRINE.y + 44 }), ashen_quarry: () => ({ x: AQ_WAYSHRINE.x, y: AQ_WAYSHRINE.y + 44 }),
  drowned_basin: () => ({ x: DB_WAYSHRINE.x, y: DB_WAYSHRINE.y + 44 }),
};

export function blockedAt(x, y) {
  const zg = zoneGrid(state.mapId); if (zg && Zone.solidAt(zg, x, y + 14)) return true;
  if (LAYOUTS[state.mapId] && dgBlocked(state.mapId, x, y)) return true;
  const solids = SOLIDS[state.mapId]; if (!solids) return false;
  const fy = y + 14; // feet
  for (let i = 0; i < solids.length; i++) { const r = solids[i]; if (x > r.x - 9 && x < r.x + r.w + 9 && fy > r.y && fy < r.y + r.h) return true; }
  return false;
}
// splash stepping in, droplets and a slosh while moving through it (sound only near you)
export function wadeFx(ent, wet, moving) {
  const was = !!ent._wet; ent._wet = wet; if (!wet || !moving) return;
  const p = getPlayer(), near = p && Math.abs(ent.x - p.x) < 420 && Math.abs(ent.y - p.y) < 300;
  if (!was) { if (!reducedFx()) burst(ent.x, ent.y + 8, '#dbeafe', 7, { speed: 70, life: 0.45, angle: -Math.PI / 2, spread: 2.4, size: 2.5, glow: false }); if (near) Sfx.play('splash'); }
  else if (!reducedFx() && Math.random() < 0.12) burst(ent.x + (Math.random() - 0.5) * 16, ent.y + 8, '#e0f2fe', 1, { speed: 35, life: 0.35, angle: -Math.PI / 2, spread: 1.6, size: 2, glow: false });
  if (ent.id === state.controlledId) Sfx.play('wade');
}
export function moveEntity(ent, dx, dy) {
  const map = MAPS[state.mapId], wet = wading(ent);
  if (!ent.threat && onRoad(state.mapId, ent.x, ent.y + 14)) { dx *= ROAD_SPEED; dy *= ROAD_SPEED; }   // v0.22: roads are a little quicker
  if (wet) { dx *= WADE_SPEED; dy *= WADE_SPEED; }
  if (ent.slowT > state.time) { dx *= 0.6; dy *= 0.6; }   // v0.24 slowed: sludge, a Lightbinder, sludge-touched hands
  wadeFx(ent, wet, Math.abs(dx) + Math.abs(dy) > 0.2);
  const nx = Math.max(36, Math.min(map.w - 36, ent.x + dx)), ny = Math.max(48, Math.min(map.h - 48, ent.y + dy));
  if (ent.id === 'main' && devOn('noclip')) { ent.x = nx; ent.y = ny; if (Math.abs(dx) > 0.2) ent.facing = dx > 0 ? 1 : -1; return; }
  const stuck = blockedAt(ent.x, ent.y); // let anyone already inside a wall walk out
  if (stuck || !blockedAt(nx, ent.y)) ent.x = nx;
  if (stuck || !blockedAt(ent.x, ny)) ent.y = ny;
  if (Math.abs(dx) > 0.2) ent.facing = dx > 0 ? 1 : -1;
}

export function getTopThreatMember(enemy) {
  let best = null, bestT = -1;
  state.party.forEach(m => {
    if (m.hp <= 0 || m.smokeT > 0 || (m.id === 'main' && state.stealth)) return;
    if ((enemy.threat[m.id] || 0) > bestT) { bestT = enemy.threat[m.id] || 0; best = m; }
    const pt = m.pet; if (pt && pt.hp > 0 && (enemy.threat[pt.id] || 0) > bestT) { bestT = enemy.threat[pt.id] || 0; best = pt; }
  });
  return best;
}

export function damagePartyMember(m, rawDmg) {
  if (m.isPet) { petTakeHit(m, rawDmg); return; }
  if (m.hp <= 0 || devOn('ghost') || devOn('god')) return;
  if (m.id === 'main' && state.stealth) breakStealth('hit');
  if (fx(m, 'dodgePct') && Math.random() < fx(m, 'dodgePct')) { spawnText(m.x, m.y - 24, 'DODGE', '#e2e8f0', 12); return; }
  let dmg = rawDmg * Math.max(0.5, 1 + fx(m, 'dmgTakenPct'));
  if (m.cls === 'vanguard') dmg *= 0.78;
  if (raceOf(m.look) === 'firstforged') dmg *= 0.95;
  if (m.buffs.aegis > 0) dmg *= 0.5;
  if (m.buffs.shield > 0) dmg *= Math.max(0.3, 0.65 - (m.barrierBonus || 0));
  if (m.id === 'main' && buffOn('ward')) dmg *= 0.9;
  if (m.id === 'main' && buffOn('gward')) dmg *= 0.85;
  if (blessOn('aegis')) dmg *= 0.92;   // v0.25.1 a town blessing covers the whole party
  const final = Math.max(1, Math.round(dmg));
  m.hp = Math.max(0, m.hp - final);
  if (m.cls === 'vanguard') m.res = Math.min(m.maxRes, m.res + 10 * (1 + fx(m, 'rageGenPct')));
  spawnText(m.x, m.y - 24, `-${final}`, '#f87171', 13);
  if (m.id === 'main') Sfx.play('hurt');
  m.hurtAt = state.time;
  if (m.hp <= 0) { Sfx.play('ally_die'); burst(m.x, m.y, '#94a3b8', 12, { speed: 80, glow: false, life: 0.6 }); }
  if (m.hp > 0 && m.hp / m.maxHp < 0.3 && fx(m, 'lastStand') && state.time - (m.lastStandAt || -999) > 60) {
    m.lastStandAt = state.time; m.buffs.aegis = 8; spawnText(m.x, m.y - 40, 'LAST STAND!', '#60a5fa', 14);
  }
}
