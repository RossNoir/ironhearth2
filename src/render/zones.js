// Project Ironhearth · render/zones.js: ZONE_RENDER: how each open zone draws its ground.
import ZD_TV from '../zones/thornmere.json';
import * as Atmo from '../atmo.js';
import ZD_AR from '../zones/anvil_reaches.json';
import ZD_AQ from '../zones/ashen_quarry.json';
import ZD_DB from '../zones/drowned_basin.json';
import ZD_IH from '../zones/ironhearth.json';
import ZD_WW from '../zones/whispering_woods.json';
import ZD_HG from '../zones/hearthgate.json';
import { TILE, ctx } from '../core/canvas.js';
import { state } from '../core/state.js';
import { snLiftOpen } from '../dungeons/dungeon-state.js';
import { DB_ARCHIVE, DB_BUILDINGS, DB_CAMPFIRE, DB_HEARTH, DB_LAMPS, DB_WAYSHRINE, AQ_BUILDINGS, AQ_HEARTH, AQ_LAKE, AQ_LAMPS, AQ_POOLS, AQ_VAULT, AQ_WAYSHRINE, AR_BUILDINGS, AR_HEADFRAME, AR_LAMPS, AR_POOLS, AR_SCRAPS, AR_SHAFT, AR_SMELTERS, BH_HEARTH, BH_WAYSHRINE, HG_BUILDINGS, HG_LAMPS, HG_TRAIN, IH_BUILDINGS, IH_CHARTER, IH_LAMPS, IH_SHRINE, IH_WAYSHRINE, TV_BUILDINGS, TV_CAMPFIRE, TV_HEARTH, TV_LAMPS, TV_MILITIA, TV_POOLS, TV_PYLONS, TV_WAYSHRINE, WW_BUILDINGS, WW_CAMPFIRE, WW_DEN_MOUTH, WW_SLIDE, WW_WAYSHRINE, WW_WAYSTONES, ZSPOT, slideClear } from '../world/maps.js';
import { WORLD_OBJECTS, waystoneDark } from '../data/quest-index.js';
import { ZONE_RENDER } from '../world/movement.js';
import { drawBuilding, drawProp, later, onCam, withProp } from './sprites.js';
import { drawZoneGate } from './interiors.js';
import { drawWayshrineObj } from './entities.js';
import { AssetManager } from '../core/assets.js';

ZONE_RENDER.thornmere = () => {
  renderZoneCommon(ZD_TV, TV_BUILDINGS, TV_LAMPS, 0);
  // the Seep's Fallow pools
  const gp = 0.55 + Math.sin(state.time * 2.4) * 0.2;
  TV_POOLS.forEach(([x, y, r]) => {
    if (!onCam(x * TILE, y * TILE, r + 20)) return;
    Atmo.addLight(x * TILE, y * TILE, r * 2, '155, 226, 46', 0.5);
    ctx.fillStyle = `rgba(155, 226, 46, ${0.32 * gp})`; ctx.beginPath(); ctx.ellipse(x * TILE, y * TILE, r, r * 0.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(95, 158, 26, 0.9)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = 'rgba(212, 255, 122, 0.5)'; ctx.fillRect(x * TILE - r * 0.3 + Math.sin(state.time + x) * 6, y * TILE - 3, 6, 2);
  });
  ctx.textAlign = 'center';
  // the Crossing hearth (heals like Ranger's Rest campfire)
  const fl = 0.8 + Math.sin(state.time * 8) * 0.2;
  Atmo.addLight(TV_HEARTH.x, TV_HEARTH.y, 190, '255, 150, 70', 1, true); Atmo.addSmoke(TV_HEARTH.x, TV_HEARTH.y - 14);
  ctx.fillStyle = `rgba(249, 115, 22, ${0.22 * fl})`; ctx.beginPath(); ctx.arc(TV_HEARTH.x, TV_HEARTH.y, TV_HEARTH.r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4a5166'; ctx.fillRect(TV_HEARTH.x - 12, TV_HEARTH.y - 2, 24, 12); ctx.fillStyle = '#6b7389'; ctx.fillRect(TV_HEARTH.x - 14, TV_HEARTH.y - 4, 28, 4);
  ctx.font = '20px Inter'; ctx.fillText('🔥', TV_HEARTH.x, TV_HEARTH.y);
  ctx.fillStyle = '#fde68a'; ctx.font = '700 10px Inter'; ctx.fillText('CROSSING HEARTH', TV_HEARTH.x, TV_HEARTH.y + 26);
  drawWayshrineObj(TV_WAYSHRINE.x, TV_WAYSHRINE.y, state.wayshrines.thornmere);
  // Brask's militia yard: rail fence, open on the west
  if (onCam((TV_MILITIA.x1 + TV_MILITIA.x2) / 2 * TILE, (TV_MILITIA.y1 + TV_MILITIA.y2) / 2 * TILE, 260)) {
    const fx1 = TV_MILITIA.x1 * TILE, fy1 = TV_MILITIA.y1 * TILE, fx2 = TV_MILITIA.x2 * TILE, fy2 = TV_MILITIA.y2 * TILE, gap1 = (TV_MILITIA.y1 + 2.6) * TILE, gap2 = (TV_MILITIA.y1 + 5.4) * TILE;
    const rail = (x1, y1, x2, y2) => { ctx.fillStyle = '#5a3820'; if (y1 === y2) later(y1, () => { ctx.fillStyle = '#5a3820'; ctx.fillRect(x1, y1 - 16, x2 - x1, 3); ctx.fillRect(x1, y1 - 8, x2 - x1, 3); for (let x = x1; x <= x2; x += 32) ctx.fillRect(x - 2, y1 - 20, 5, 20); });
      else { ctx.fillRect(x1 - 2, y1 - 20, 5, y2 - y1 + 20); for (let y = y1; y <= y2; y += 32) { ctx.fillStyle = '#7d5232'; ctx.fillRect(x1 - 4, y - 4, 9, 4); ctx.fillStyle = '#5a3820'; } } };
    rail(fx1, fy1, fx2, fy1); rail(fx1, fy2, fx2, fy2); rail(fx2, fy1, fx2, fy2); rail(fx1, fy1, fx1, gap1); rail(fx1, gap2, fx1, fy2);
    ctx.fillStyle = '#fde68a'; ctx.font = '800 10px Inter'; ctx.textAlign = 'center'; ctx.fillText('CROSSING MILITIA YARD', (fx1 + fx2) / 2, fy1 - 26);
  }
  if (onCam(TV_CAMPFIRE.x, TV_CAMPFIRE.y, 120)) {
    const f2 = 0.8 + Math.sin(state.time * 9 + 1) * 0.2; Atmo.addLight(TV_CAMPFIRE.x, TV_CAMPFIRE.y, 150, '255, 140, 60', 1, true); Atmo.addSmoke(TV_CAMPFIRE.x, TV_CAMPFIRE.y - 10);
    ctx.fillStyle = `rgba(249, 115, 22, ${0.18 * f2})`; ctx.beginPath(); ctx.arc(TV_CAMPFIRE.x, TV_CAMPFIRE.y, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#6b6658'; for (let i = 0; i < 7; i++) { const an = i / 7 * Math.PI * 2; ctx.fillRect(TV_CAMPFIRE.x + Math.cos(an) * 12 - 3, TV_CAMPFIRE.y + Math.sin(an) * 6 - 2, 6, 4); }
    ctx.font = '16px Inter'; ctx.textAlign = 'center'; ctx.fillText('🔥', TV_CAMPFIRE.x, TV_CAMPFIRE.y + 4);
    ctx.fillStyle = '#fde68a'; ctx.font = '800 10px Inter'; ctx.fillText('TAMAR CARAVAN CAMP', TV_CAMPFIRE.x + 1.4 * TILE, TV_CAMPFIRE.y - 3.4 * TILE);
  }
  { const ty = ZSPOT(ZD_TV, 'tobin'); if (onCam(ty.x, ty.y, 200)) { ctx.fillStyle = '#fde68a'; ctx.font = '800 10px Inter'; ctx.textAlign = 'center'; ctx.fillText("TOBIN'S STONE YARD", ty.x, ty.y - 5.4 * TILE); } }
  // pylons + sagging cables (cyan pulses run toward the yard: the Grid is draining the vale)
  for (let i = 0; i < TV_PYLONS.length; i++) {
    const a = TV_PYLONS[i], b = TV_PYLONS[i + 1];
    if (b && (onCam(a.x, a.y - 60, 300) || onCam(b.x, b.y - 60, 300))) {
      const ax = a.x, ay = a.y - 74, bx = b.x, by = b.y - 74, mx = (ax + bx) / 2, my = Math.max(ay, by) + 26;
      later(Math.max(a.y, b.y) + 4.2, () => { ctx.strokeStyle = 'rgba(23, 17, 31, 0.85)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo(mx, my, bx, by); ctx.stroke();
      const k = ((state.time * 0.6 + i * 0.3) % 1), qx = (1 - k) * (1 - k) * ax + 2 * (1 - k) * k * mx + k * k * bx, qy = (1 - k) * (1 - k) * ay + 2 * (1 - k) * k * my + k * k * by;
      ctx.fillStyle = '#59e6ff'; ctx.fillRect(qx - 2, qy - 2, 4, 4); });
    }
    if (onCam(a.x, a.y - 40, 60)) {
      drawProp('prop_pylon', a.x, a.y + 4);
      withProp(() => { ctx.fillStyle = `rgba(89, 230, 255, ${0.12 + Math.sin(state.time * 3 + i) * 0.05})`; ctx.beginPath(); ctx.arc(a.x, a.y - 84, 16, 0, Math.PI * 2); ctx.fill(); });
    }
  }
};

ZONE_RENDER.anvil_reaches = () => {
  // slag pools glow and breathe
  const gp = 0.6 + Math.sin(state.time * 2.2) * 0.2;
  AR_POOLS.forEach(([x, y, r]) => {
    if (!onCam(x * TILE, y * TILE, r + 20)) return;
    Atmo.addLight(x * TILE, y * TILE, r * 2.2, '255, 122, 42', 0.7, true);
    ctx.fillStyle = `rgba(255, 122, 42, ${0.28 * gp})`; ctx.beginPath(); ctx.ellipse(x * TILE, y * TILE, r, r * 0.55, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(168, 50, 26, 0.9)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = 'rgba(255, 192, 74, 0.55)'; ctx.fillRect(x * TILE - r * 0.3 + Math.sin(state.time + x) * 6, y * TILE - 2, 7, 2);
  });
  AR_SCRAPS.forEach(h => { if (onCam(h.x, h.y)) drawProp('prop_scrapheap', h.x, h.y); });
  // Station Nine's gates: two posts and a lantern each side of every opening in the palisade
  ['st_gate_s', 'st_gate_n', 'st_gate_w', 'st_gate_e'].forEach(k => {
    const g = ZSPOT(ZD_AR, k); if (!onCam(g.x, g.y, 140)) return;
    const across = k === 'st_gate_s' || k === 'st_gate_n', half = across ? 2.9 * TILE : 2.1 * TILE;
    [-1, 1].forEach(sd => {
      const px = across ? g.x + sd * half : g.x, py = across ? g.y : g.y + sd * half;
      later(py + 6, () => { ctx.fillStyle = '#3b2418'; ctx.fillRect(px - 6, py - 34, 12, 40); ctx.fillStyle = '#7d5232'; ctx.fillRect(px - 8, py - 38, 16, 6);
      ctx.fillStyle = '#ffb03b'; ctx.fillRect(px - 3, py - 28, 6, 8); }); Atmo.addLight(px, py - 24, 70, '255, 176, 59', 0.7);
    });
  });
  renderZoneCommon(ZD_AR, AR_BUILDINGS, AR_LAMPS, 0);
  // Brasshollow hearth (heals like the other town hearths), wayshrine and Durra's anvil
  if (onCam(BH_HEARTH.x, BH_HEARTH.y, 260)) {
    const fl = 0.8 + Math.sin(state.time * 8) * 0.2;
    Atmo.addLight(BH_HEARTH.x, BH_HEARTH.y, 190, '255, 150, 70', 1, true); Atmo.addSmoke(BH_HEARTH.x, BH_HEARTH.y - 14);
    ctx.fillStyle = `rgba(249, 115, 22, ${0.22 * fl})`; ctx.beginPath(); ctx.arc(BH_HEARTH.x, BH_HEARTH.y, BH_HEARTH.r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3a3940'; ctx.fillRect(BH_HEARTH.x - 14, BH_HEARTH.y - 2, 28, 12); ctx.fillStyle = '#c9a24a'; ctx.fillRect(BH_HEARTH.x - 16, BH_HEARTH.y - 4, 32, 4);
    ctx.font = '20px Inter'; ctx.textAlign = 'center'; ctx.fillText('🔥', BH_HEARTH.x, BH_HEARTH.y);
    ctx.fillStyle = '#fde68a'; ctx.font = '700 10px Inter'; ctx.fillText('BRASSHOLLOW HEARTH', BH_HEARTH.x, BH_HEARTH.y + 26);
    drawWayshrineObj(BH_WAYSHRINE.x, BH_WAYSHRINE.y, state.wayshrines.brasshollow);
    const av = ZSPOT(ZD_AR, 'anvil'); drawProp('prop_anvil', av.x, av.y);
  }
  ctx.textAlign = 'center';
  if (onCam(AR_HEADFRAME.x, AR_HEADFRAME.y - 60, 120)) drawProp('prop_headframe', AR_HEADFRAME.x, AR_HEADFRAME.y + 2);
  if (onCam(AR_SHAFT.x, AR_SHAFT.y - 60, 140)) {
    drawProp('prop_headframe_sealed', AR_SHAFT.x, AR_SHAFT.y + 2, 2.4);
    ctx.fillStyle = '#fca5a5'; ctx.font = '800 10px Inter'; ctx.fillText(snLiftOpen() ? 'SHAFT NINE · THE CAGE RUNS' : 'SHAFT NINE · SEALED BY DEEPVEIN', AR_SHAFT.x, AR_SHAFT.y - 168);
  }
  { const f = ZSPOT(ZD_AR, 'falls'); if (onCam(f.x, f.y, 200)) {   // the frozen fall: icicle curtains, a glint running down them
    for (let k = 0; k < 11; k++) {
      const x = f.x - 1.7 * TILE + k * 0.34 * TILE, len = (3.6 + ((k * 37) % 5) * 0.55) * TILE, y0 = f.y - 3.4 * TILE;
      ctx.fillStyle = 'rgba(246, 251, 255, 0.85)'; ctx.fillRect(x, y0, 3, len); ctx.fillStyle = 'rgba(120, 160, 196, 0.55)'; ctx.fillRect(x + 3, y0 + 4, 2, len - 8);
      ctx.fillStyle = 'rgba(246, 251, 255, 0.85)'; ctx.fillRect(x + 1, y0 + len, 1, 5);
    }
    const gy = f.y - 3.4 * TILE + ((state.time * 40) % (5 * TILE)); ctx.fillStyle = 'rgba(255, 255, 255, 0.7)'; ctx.fillRect(f.x - 1.2 * TILE, gy, 2.4 * TILE, 2);
  } }
  AR_SMELTERS.forEach((p, i) => {
    if (!onCam(p.x, p.y - 50, 90)) return;
    const jam = state.objectsUsed['stack_' + i];
    drawProp('prop_smelter', p.x, p.y + 2);
    if (!jam) withProp(() => { const k = (state.time * 14 + i * 9) % 50; ctx.fillStyle = `rgba(90, 85, 82, ${0.45 - k / 120})`; ctx.beginPath(); ctx.arc(p.x + Math.sin(state.time + i) * 6, p.y - 116 - k, 10 + k * 0.35, 0, Math.PI * 2); ctx.fill(); });
  });
};

// ---- Ashen Quarry (v0.22.5): the ground, walls, palisade and roads come from the zone grid
ZONE_RENDER.ashen_quarry = () => {
  // Fallow sludge: the lake breathes, the pools glint
  const gp = 0.6 + Math.sin(state.time * 1.8) * 0.2;
  if (onCam(AQ_LAKE.x, AQ_LAKE.y, AQ_LAKE.rx + 40)) {
    Atmo.addLight(AQ_LAKE.x, AQ_LAKE.y, AQ_LAKE.rx * 1.4, '166, 200, 74', 0.5);
    ctx.fillStyle = `rgba(166, 200, 74, ${0.3 * gp})`; ctx.beginPath(); ctx.ellipse(AQ_LAKE.x, AQ_LAKE.y, AQ_LAKE.rx * 0.72, AQ_LAKE.ry * 0.62, 0, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 8; i++) { const k = (state.time * 0.7 + i * 0.37) % 1; ctx.fillStyle = `rgba(200, 230, 120, ${0.5 * (1 - k)})`; ctx.beginPath(); ctx.arc(AQ_LAKE.x + Math.sin(i * 2.3) * AQ_LAKE.rx * 0.6, AQ_LAKE.y + Math.cos(i * 1.7) * AQ_LAKE.ry * 0.5, 3 + k * 9, 0, Math.PI * 2); ctx.fill(); }
  }
  AQ_POOLS.forEach(([x, y, r]) => { if (!onCam(x * TILE, y * TILE, r + 20)) return; Atmo.addLight(x * TILE, y * TILE, r * 2, '166, 200, 74', 0.45);
    ctx.fillStyle = `rgba(122, 154, 58, ${0.5 * gp + 0.2})`; ctx.beginPath(); ctx.ellipse(x * TILE, y * TILE, r, r * 0.55, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(74, 106, 42, 0.9)'; ctx.lineWidth = 2; ctx.stroke(); });
  WORLD_OBJECTS.forEach(o => { if (o.map !== 'ashen_quarry' || !onCam(o.x, o.y)) return;
    if (o.kind === 'charge') drawProp('prop_aq_charges', o.x, o.y + 10); else if (o.kind === 'cells') drawProp('prop_aq_cellheap', o.x, o.y + 10); });
  renderZoneCommon(ZD_AQ, AQ_BUILDINGS, AQ_LAMPS, 0);
  // Halcyon lamp-towers burn day and night
  ZD_AQ.props.forEach(([k, x, y]) => { if (k !== 'prop_aq_lamptower' || !onCam(x * TILE, y * TILE - 100, 80)) return;
    Atmo.addLight(x * TILE, y * TILE - 104, 130, '207, 232, 255', 0.6, true); later(y * TILE + 0.2, () => { ctx.fillStyle = 'rgba(207, 232, 255, 0.16)'; ctx.beginPath(); ctx.arc(x * TILE, y * TILE - 104, 54, 0, Math.PI * 2); ctx.fill(); }); });
  // Ashwatch hearth and wayshrine
  if (onCam(AQ_HEARTH.x, AQ_HEARTH.y, 260)) {
    const fl = 0.8 + Math.sin(state.time * 8) * 0.2;
    Atmo.addLight(AQ_HEARTH.x, AQ_HEARTH.y, 190, '255, 150, 70', 1, true); Atmo.addSmoke(AQ_HEARTH.x, AQ_HEARTH.y - 14);
    ctx.fillStyle = `rgba(249, 115, 22, ${0.22 * fl})`; ctx.beginPath(); ctx.arc(AQ_HEARTH.x, AQ_HEARTH.y, AQ_HEARTH.r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#4a443c'; ctx.fillRect(AQ_HEARTH.x - 14, AQ_HEARTH.y - 2, 28, 12); ctx.fillStyle = '#d9622a'; ctx.fillRect(AQ_HEARTH.x - 16, AQ_HEARTH.y - 4, 32, 4);
    ctx.font = '20px Inter'; ctx.textAlign = 'center'; ctx.fillText('🔥', AQ_HEARTH.x, AQ_HEARTH.y);
    ctx.fillStyle = '#fde68a'; ctx.font = '700 10px Inter'; ctx.fillText('ASHWATCH HEARTH', AQ_HEARTH.x, AQ_HEARTH.y + 26);
    drawWayshrineObj(AQ_WAYSHRINE.x, AQ_WAYSHRINE.y, state.wayshrines.ashwatch);
  }
  if (onCam(AQ_VAULT.x, AQ_VAULT.y)) { Atmo.addLight(AQ_VAULT.x, AQ_VAULT.y - 30, 120, '166, 200, 74', 0.6); const g = 0.5 + Math.sin(state.time * 3) * 0.2; ctx.fillStyle = `rgba(166, 200, 74, ${0.18 * g})`; ctx.beginPath(); ctx.arc(AQ_VAULT.x, AQ_VAULT.y - 20, 40, 0, Math.PI * 2); ctx.fill(); }
};
// ---- Drowned Basin (v0.26): marsh, braids and the drowned town come from the zone grid
const DB_DREDGES = ZD_DB.props.filter(([k]) => k.startsWith('prop_db_dredge_'));
ZONE_RENDER.drowned_basin = () => {
  renderZoneCommon(ZD_DB, DB_BUILDINGS, DB_LAMPS, 0);
  // the dredges never stop: smoke from the stacks, a work-lamp on the gantry
  DB_DREDGES.forEach(([k, x, y], i) => { const px = x * TILE, py = y * TILE; if (!onCam(px, py - 80, 160)) return;
    Atmo.addLight(px + 20, py - 96, 110, '255, 214, 150', 0.55, true);
    const t = (state.time * 16 + i * 13) % 56; later(py + 0.2, () => { ctx.fillStyle = `rgba(70, 70, 72, ${0.42 - t / 140})`; ctx.beginPath(); ctx.arc(px - 34 + Math.sin(state.time + i) * 5, py - 120 - t, 9 + t * 0.35, 0, Math.PI * 2); ctx.fill(); }); });
  // Reedwatch: the campfire (your Hearthstone can be bound here)
  if (onCam(DB_CAMPFIRE.x, DB_CAMPFIRE.y, 240)) {
    const fl = 0.8 + Math.sin(state.time * 9) * 0.2;
    Atmo.addLight(DB_CAMPFIRE.x, DB_CAMPFIRE.y, 170, '255, 150, 70', 1, true); Atmo.addSmoke(DB_CAMPFIRE.x, DB_CAMPFIRE.y - 12);
    ctx.fillStyle = `rgba(249, 115, 22, ${0.2 * fl})`; ctx.beginPath(); ctx.arc(DB_CAMPFIRE.x, DB_CAMPFIRE.y, DB_CAMPFIRE.r, 0, Math.PI * 2); ctx.fill();
    drawProp('prop_db_campfire', DB_CAMPFIRE.x, DB_CAMPFIRE.y + 10);
    ctx.fillStyle = '#fde68a'; ctx.font = '700 10px Inter'; ctx.textAlign = 'center'; ctx.fillText('REEDWATCH CAMPFIRE', DB_CAMPFIRE.x, DB_CAMPFIRE.y + 30);
  }
  // Lowmark: the hearth on the decking and the wayshrine
  if (onCam(DB_HEARTH.x, DB_HEARTH.y, 260)) {
    const fl = 0.8 + Math.sin(state.time * 8) * 0.2;
    Atmo.addLight(DB_HEARTH.x, DB_HEARTH.y, 190, '255, 150, 70', 1, true); Atmo.addSmoke(DB_HEARTH.x, DB_HEARTH.y - 14);
    ctx.fillStyle = `rgba(249, 115, 22, ${0.22 * fl})`; ctx.beginPath(); ctx.arc(DB_HEARTH.x, DB_HEARTH.y, DB_HEARTH.r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#4a4a44'; ctx.fillRect(DB_HEARTH.x - 14, DB_HEARTH.y - 2, 28, 12); ctx.fillStyle = '#d9622a'; ctx.fillRect(DB_HEARTH.x - 16, DB_HEARTH.y - 4, 32, 4);
    ctx.font = '20px Inter'; ctx.textAlign = 'center'; ctx.fillText('🔥', DB_HEARTH.x, DB_HEARTH.y);
    ctx.fillStyle = '#fde68a'; ctx.font = '700 10px Inter'; ctx.fillText('LOWMARK HEARTH', DB_HEARTH.x, DB_HEARTH.y + 26);
    drawWayshrineObj(DB_WAYSHRINE.x, DB_WAYSHRINE.y, state.wayshrines.lowmark);
  }
  // the Sunken Archive's hatch in the town-hall steps: sealed, with something pale moving under the water
  if (onCam(DB_ARCHIVE.x, DB_ARCHIVE.y, 120)) {
    drawProp('prop_db_archive', DB_ARCHIVE.x, DB_ARCHIVE.y + 10);
    const g = 0.5 + Math.sin(state.time * 2.2) * 0.25; Atmo.addLight(DB_ARCHIVE.x, DB_ARCHIVE.y - 6, 90, '125, 211, 192', 0.5);
    ctx.fillStyle = `rgba(125, 211, 192, ${0.16 * g})`; ctx.beginPath(); ctx.ellipse(DB_ARCHIVE.x, DB_ARCHIVE.y - 2, 46, 22, 0, 0, Math.PI * 2); ctx.fill();
  }
};
export function renderZoneCommon(zd, blds, lamps, thick) {
  (zd.gates || []).forEach(g => drawZoneGate(g, zd, thick));
  (zd.props || []).forEach(([k, x, y]) => { if (onCam(x * TILE, y * TILE, 120)) drawProp(k, x * TILE, y * TILE); });
  blds.forEach(drawBuilding);
  lamps.forEach(l => {
    if (!onCam(l.x, l.y)) return;
    if (drawProp('prop_lamp', l.x, l.y + 4)) withProp(() => { ctx.fillStyle = `rgba(255, 190, 90, ${0.10 + Math.sin(state.time * 2 + l.x) * 0.02})`; ctx.beginPath(); ctx.arc(l.x, l.y - 26, 40, 0, Math.PI * 2); ctx.fill(); });
  });
  ctx.fillStyle = '#fde68a'; ctx.font = '800 10px Inter'; ctx.textAlign = 'center';
  (zd.labels_world || []).forEach(([t, x, y]) => ctx.fillText(t, x * TILE, y * TILE));
}
ZONE_RENDER.ironhearth = () => {
  renderZoneCommon(ZD_IH, IH_BUILDINGS, IH_LAMPS, 2);
  // Healing Shrine
  const pulse = 0.7 + Math.sin(state.time * 3) * 0.25;
  ctx.fillStyle = `rgba(52, 211, 153, ${0.18 * pulse})`; ctx.beginPath(); ctx.arc(IH_SHRINE.x, IH_SHRINE.y, IH_SHRINE.r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#34d399'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#6ee7b7'; ctx.font = '700 11px Inter'; ctx.textAlign = 'center';
  if (drawProp('prop_healshrine', IH_SHRINE.x, IH_SHRINE.y + 22)) ctx.fillText('HEALING SHRINE', IH_SHRINE.x, IH_SHRINE.y + 40);
  else ctx.fillText('💚 HEALING SHRINE', IH_SHRINE.x, IH_SHRINE.y + 4);
  if (drawProp('prop_charter', IH_CHARTER.x, IH_CHARTER.y + 16)) { ctx.fillStyle = '#fef08a'; ctx.font = '700 10px Inter'; ctx.fillText('CHARTER STONE', IH_CHARTER.x, IH_CHARTER.y - 20); }
  drawWayshrineObj(IH_WAYSHRINE.x, IH_WAYSHRINE.y, true);
  // the Emberrun's name where it comes in
  ctx.fillStyle = 'rgba(191, 219, 254, 0.85)'; ctx.font = 'italic 700 10px Inter'; ctx.fillText('the Emberrun', 55.6 * TILE, 6 * TILE);
};
ZONE_RENDER.whispering_woods = () => {
  renderZoneCommon(ZD_WW, WW_BUILDINGS, [], 0);
  // Ranger's Rest
  ctx.fillStyle = 'rgba(251, 191, 36, 0.07)'; ctx.beginPath(); ctx.arc(WW_CAMPFIRE.x, WW_CAMPFIRE.y, 175, 0, Math.PI * 2); ctx.fill();
  const fl = 0.8 + Math.sin(state.time * 8) * 0.2; Atmo.addLight(WW_CAMPFIRE.x, WW_CAMPFIRE.y, 190, '255, 150, 70', 1, true); Atmo.addSmoke(WW_CAMPFIRE.x, WW_CAMPFIRE.y - 10);
  ctx.fillStyle = `rgba(249, 115, 22, ${0.25 * fl})`; ctx.beginPath(); ctx.arc(WW_CAMPFIRE.x, WW_CAMPFIRE.y, WW_CAMPFIRE.r, 0, Math.PI * 2); ctx.fill();
  ctx.textAlign = 'center'; ctx.font = '22px Inter'; ctx.fillText('🔥', WW_CAMPFIRE.x, WW_CAMPFIRE.y + 7);
  ctx.fillStyle = '#fde68a'; ctx.font = '700 10px Inter'; ctx.fillText("RANGER'S REST CAMPFIRE", WW_CAMPFIRE.x, WW_CAMPFIRE.y + 26);
  drawWayshrineObj(WW_WAYSHRINE.x, WW_WAYSHRINE.y, state.wayshrines.rangers_rest);
  // Grimfang's Den: a mossy outcrop with the cave mouth at its foot
  if (onCam(WW_DEN_MOUTH.x, WW_DEN_MOUTH.y - 80, 220)) {
    const gp = 0.5 + Math.sin(state.time * 3) * 0.25;
    Atmo.addLight(WW_DEN_MOUTH.x, WW_DEN_MOUTH.y - 10, 120, '132, 204, 22', 0.5);
    ctx.fillStyle = `rgba(132, 204, 22, ${0.16 * gp})`; ctx.beginPath(); ctx.ellipse(WW_DEN_MOUTH.x, WW_DEN_MOUTH.y + 4, 90, 30, 0, 0, Math.PI * 2); ctx.fill();
    drawProp('prop_cavemouth', WW_DEN_MOUTH.x, WW_DEN_MOUTH.y + 4);
    ctx.fillStyle = '#d9f99d'; ctx.font = '800 10px Inter'; ctx.textAlign = 'center'; ctx.fillText("GRIMFANG'S DEN", WW_DEN_MOUTH.x, WW_DEN_MOUTH.y - 170);
  }
  const hd = ZSPOT(ZD_WW, 'hollow_door');
  if (onCam(hd.x, hd.y, 160)) { ctx.fillStyle = '#fca5a5'; ctx.font = '800 10px Inter'; ctx.textAlign = 'center'; ctx.fillText('SLAGBORN HOLLOW · DEEPVEIN ADIT', hd.x, hd.y - 54); }
  WW_WAYSTONES.forEach((ws, wi) => {
    if (!onCam(ws.x, ws.y, 40)) return;
    if (waystoneDark(wi)) {
      ctx.fillStyle = '#4b5563'; ctx.fillRect(ws.x - 7, ws.y - 18, 14, 24); ctx.fillStyle = '#1f2937'; ctx.fillRect(ws.x - 5, ws.y - 24, 10, 7);
      if (state.quests.active.q_waystones) { ctx.font = '900 14px Inter'; ctx.textAlign = 'center'; ctx.fillStyle = '#fde047'; ctx.fillText('✦', ws.x, ws.y - 32 + Math.sin(state.time * 4 + ws.x) * 3); }
      return;
    }
    Atmo.addLight(ws.x, ws.y - 10, 70, '251, 191, 36', 0.6); ctx.fillStyle = 'rgba(251, 191, 36, 0.18)'; ctx.beginPath(); ctx.arc(ws.x, ws.y, 22, 0, Math.PI * 2); ctx.fill();
    if (!drawProp('prop_waystone', ws.x, ws.y + 8)) { ctx.fillStyle = '#64748b'; ctx.fillRect(ws.x - 5, ws.y - 12, 10, 16); ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(ws.x, ws.y - 12, 4, 0, Math.PI * 2); ctx.fill(); }
  });
  if (onCam(WW_SLIDE.x, WW_SLIDE.y, 200)) {
    ctx.textAlign = 'center'; ctx.font = '800 10px Inter';
    if (!slideClear()) { drawProp('prop_rubble', WW_SLIDE.x, WW_SLIDE.y + 22); ctx.fillStyle = '#fde68a'; ctx.fillText('ROCKSLIDE · RAIL CREW AT WORK', WW_SLIDE.x, WW_SLIDE.y - 62); }
    else { drawProp('prop_rubble', WW_SLIDE.x - 120, WW_SLIDE.y + 18, 1.2); drawProp('prop_rubble', WW_SLIDE.x + 124, WW_SLIDE.y + 14, 1.1); ctx.fillStyle = '#d9f99d'; ctx.fillText('THE MILL-RACE ROAD · TO THORNMERE VALE', WW_SLIDE.x, WW_SLIDE.y - 40); }
  }
};
ZONE_RENDER.hearthgate = () => {
  // the Greyspine tunnel mouth the line runs into
  const tx = 58 * TILE, ty = 4.6 * TILE;
  ctx.fillStyle = '#14110f'; ctx.beginPath(); ctx.moveTo(tx + 6, ty + 5.4 * TILE); ctx.lineTo(tx + 6, ty + 1.4 * TILE); ctx.quadraticCurveTo(tx + 6, ty, tx + 1.6 * TILE, ty); ctx.lineTo(tx + 2.4 * TILE, ty);
  ctx.lineTo(tx + 2.4 * TILE, ty + 5.4 * TILE); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#6b5a48'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(tx + 4, ty + 5.4 * TILE); ctx.lineTo(tx + 4, ty + 1.4 * TILE); ctx.quadraticCurveTo(tx + 4, ty - 2, tx + 1.6 * TILE, ty - 2); ctx.stroke();
  renderZoneCommon(ZD_HG, HG_BUILDINGS, HG_LAMPS, 1);
  // drill yard fence
  const dx = 16 * TILE, dy = 21 * TILE, dw = 15 * TILE, dh = 10 * TILE;
  ctx.strokeStyle = '#7d5232'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(dx + dw * 0.45, dy); ctx.lineTo(dx, dy); ctx.lineTo(dx, dy + dh); ctx.lineTo(dx + dw, dy + dh); ctx.lineTo(dx + dw, dy); ctx.lineTo(dx + dw * 0.62, dy); ctx.stroke();
  ctx.fillStyle = '#5a3822'; for (let x = dx; x <= dx + dw; x += 48) { if (x > dx + dw * 0.45 && x < dx + dw * 0.62) continue; ctx.fillRect(x - 3, dy - 6, 6, 12); ctx.fillRect(x - 3, dy + dh - 6, 6, 12); }
  const tr = AssetManager.get('prop_train');
  if (tr) later(HG_TRAIN.y + HG_TRAIN.h, () => ctx.drawImage(tr, HG_TRAIN.x, HG_TRAIN.y, HG_TRAIN.w, HG_TRAIN.h)); else { ctx.fillStyle = '#2f3a52'; ctx.fillRect(HG_TRAIN.x, HG_TRAIN.y + 10, HG_TRAIN.w, HG_TRAIN.h - 10); }
  const steam = (state.time * 18) % 40;
  later(HG_TRAIN.y + HG_TRAIN.h + 0.2, () => { ctx.fillStyle = 'rgba(226, 232, 240, 0.25)'; ctx.beginPath(); ctx.arc(HG_TRAIN.x + 33, HG_TRAIN.y - 6 - steam, 14 + steam * 0.4, 0, Math.PI * 2); ctx.fill(); });
};
