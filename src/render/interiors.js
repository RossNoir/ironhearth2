// Project Ironhearth · render/interiors.js: Dungeons, inns and the depot, renderMapTerrain and zone gates.
import * as Zone from '../zone.js';
import * as Atmo from '../atmo.js';
import { TILE, canvas, ctx } from '../core/canvas.js';
import { state } from '../core/state.js';
import { G } from '../core/g.js';
import { dgState } from '../dungeons/dungeon-state.js';
import { SA, SA_LABELS, AV, AV_FACTIONS, AV_LABELS, AV_WINGS, GD, INN_L, MAPS, MD, SH, SHIFT_LEDGER, SN, avSeal, avSealsAll, curInn, innBarkeep, northGateOpen, southGateOpen } from '../world/maps.js';
import { enemyById } from '../core/helpers.js';
import { WORLD_OBJECTS } from '../data/quest-index.js';
import { burst } from './fx.js';
import { ZONE_RENDER, zoneGrid } from '../world/movement.js';
import { mdDoorShut } from '../dungeons/dungeons.js';
import { DUNGEON_DEFS } from '../dungeons/defs.js';
import { avDrawBeams } from '../dungeons/assay-vault.js';
import { drawProp, drawSpriteOrFallback, drawTiledArea, onCam, overProp, withProp } from './sprites.js';
import { AssetManager } from '../core/assets.js';

// ---- v0.16 walled maps share one look: wall faces above every room and hall, floor over them, a soft top shadow
export function drawWalledLayout(L, wallKey, wallCol, floorFor) {
  const R = r => [r.x1 * TILE, r.y1 * TILE, (r.x2 - r.x1) * TILE, (r.y2 - r.y1) * TILE];
  L.walk.forEach(r => drawTiledArea(wallKey, r.x1 * TILE, (r.y1 - 1.5) * TILE, (r.x2 - r.x1) * TILE, 1.5 * TILE, wallCol, 32));
  L.walk.forEach(r => { const [k, c] = floorFor(r); drawTiledArea(k, ...R(r), c, 32); });
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)'; for (const r of L.walk) { const [x, y, w] = R(r); if (onCam(x + w / 2, y, w / 2 + 40)) ctx.fillRect(x, y, w, 6); }
}
export function drawDoorBars(L, tint) {
  if (L.doors) for (const dr of L.doors) if (mdDoorShut(dr)) {
    const x = dr.x1 * TILE, y = dr.y1 * TILE, w = (dr.x2 - dr.x1) * TILE, h = (dr.y2 - dr.y1) * TILE;
    drawTiledArea('tile_gate_bars', x, y, w, h, '#24324a', 32);
    ctx.fillStyle = `rgba(${tint}, ${0.15 + Math.sin(state.time * 8) * 0.08})`; ctx.fillRect(x, y, w, h);
  }
}
export function lampGlow(x, y, col, r = 46) {
  if (overProp(x, y)) { withProp(() => glowAt(x, y, col, r)); return; }   // v0.27.11 a lamp's glow goes over the lamp
  glowAt(x, y, col, r);
}
function glowAt(x, y, col, r) {
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 2, x, y, r); g.addColorStop(0, `rgba(${col}, 0.32)`); g.addColorStop(1, `rgba(${col}, 0)`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
}
export function renderSlagborn(map) {
  ctx.fillStyle = '#0f0c0b'; ctx.fillRect(state.camera.x - 40, state.camera.y - 40, canvas.width + 80, canvas.height + 80);
  const d = dgState('slagborn_hollow');
  drawWalledLayout(SH, 'tile_mine_wall', '#3a3029', () => ['tile_mine_floor', '#3a322d']);
  drawTiledArea('tile_rail', 15 * TILE, 21 * TILE, 38 * TILE, TILE, '#5a4a3a', 32);
  drawTiledArea('tile_rail', 63 * TILE, 21 * TILE, 8 * TILE, TILE, '#5a4a3a', 32);
  // molten channels (bridged where the rails cross), rubble from the collapse, the chamber's pillars
  const pulse = 0.6 + Math.sin(state.time * 2.6) * 0.2;
  SH.blocks.forEach(b => {
    const x = b.x1 * TILE, y = b.y1 * TILE, w = (b.x2 - b.x1) * TILE, h = (b.y2 - b.y1) * TILE;
    if (!onCam(x + w / 2, y + h / 2, w / 2 + 60)) return;
    if (b.k === 'slag') {
      drawTiledArea('tile_slag_channel', x, y, w, h, '#c2411c', 32);
      ctx.fillStyle = '#2a2320'; ctx.fillRect(x, y - 3, w, 3); ctx.fillRect(x, y + h, w, 3);
      lampGlow(x + w / 2, y + h / 2, '255, 122, 42', Math.min(160, w * 0.6) * pulse + 30);
    } else if (b.k === 'pillar') {
      drawTiledArea('tile_mine_wall', x, y - TILE, w, h + TILE, '#3a3029', 32); ctx.fillStyle = 'rgba(0, 0, 0, 0.35)'; ctx.fillRect(x, y + h, w, 6);
    }
  });
  SH.rubble.forEach(([x, y]) => { if (onCam(x * TILE, y * TILE)) drawProp('prop_minerubble', x * TILE, y * TILE + 8); });
  SH.carts.forEach(([x, y]) => { if (onCam(x * TILE, y * TILE)) drawProp('prop_orecart', x * TILE, y * TILE + 6); });
  SH.timbers.forEach(([x, y]) => { if (onCam(x * TILE, y * TILE, 80)) drawProp('prop_timber', x * TILE, y * TILE + 2 * TILE); });
  SH.lamps.forEach(([x, y]) => { if (!onCam(x * TILE, y * TILE)) return; drawProp('prop_minelamp', x * TILE, y * TILE + 10); lampGlow(x * TILE, y * TILE - 22, '255, 196, 110'); });
  ctx.textAlign = 'center';
  // the console and the paychest
  const D = DUNGEON_DEFS.slagborn_hollow;
  if (drawProp('prop_console', D.console.x, D.console.y + 6)) {
    lampGlow(D.console.x, D.console.y - 26, d.mode === 'hard' ? '244, 63, 94' : '89, 230, 255', 40);
    ctx.fillStyle = '#a5f3fc'; ctx.font = '800 10px Inter'; ctx.fillText(`DUNGEON CONSOLE · ${d.mode === 'hard' ? 'HARD' : 'NORMAL'}`, D.console.x, D.console.y - 64);
  }
  drawProp(d.chest ? 'prop_paychest_open' : 'prop_paychest', D.chest.x, D.chest.y + 8);
  drawDoorBars(SH, '255, 122, 42');
  ctx.fillStyle = '#fdba74'; ctx.font = '800 10px Inter';
  [['THE CINDER RUN', 34.5, 8.4], ['PAYMASTER’S CACHE', 35, 32.4], ['THE COLLAPSED CROSSING', 58, 11.4], ['FOREMAN’S CHAMBER', 76, 7.4]]
    .forEach(([t, x, y]) => { if (onCam(x * TILE, y * TILE, 200)) ctx.fillText(t, x * TILE, y * TILE); });
}
export function renderShaft(map) {   // v0.18
  const T = TILE, d = dgState('shaft_nine');
  ctx.fillStyle = '#0b0a0c'; ctx.fillRect(state.camera.x - 40, state.camera.y - 40, canvas.width + 80, canvas.height + 80);
  drawWalledLayout(SN, 'tile_shaft_wall', '#2a2526', r => r.y1 >= 35 ? ['tile_silver_floor', '#24232c'] : ['tile_shaft_floor', '#2e2a2a']);
  const pulse = 0.6 + Math.sin(state.time * 1.7) * 0.2;
  SN.blocks.forEach(b => {
    const x = b.x1 * T, y = b.y1 * T, w = (b.x2 - b.x1) * T, h = (b.y2 - b.y1) * T; if (!onCam(x + w / 2, y + h / 2, w / 2 + 60)) return;
    if (b.k === 'water') { drawTiledArea('tile_shaft_water', x, y, w, h, '#10161c', 32); ctx.fillStyle = 'rgba(0, 0, 0, 0.35)'; ctx.fillRect(x, y, w, 5); }
    else drawProp(b === SN.blocks[2] || b === SN.blocks[4] ? 'prop_halcrate_b' : 'prop_halcrate', x + w / 2, y + h + 4);
  });
  // deep silver glows on the Ninth Level
  [[24, 43], [32, 40], [46, 44], [52, 41], [72, 40], [86, 47], [78, 50]].forEach(([x, y]) => { if (onCam(x * T, y * T, 120)) lampGlow(x * T, y * T, '184, 212, 255', 70 * pulse + 20); });
  SN.carts.forEach(([x, y]) => { if (onCam(x * T, y * T)) drawProp('prop_orecart', x * T, y * T + 6); });
  SN.coils.forEach(([x, y]) => { if (onCam(x * T, y * T)) drawProp('prop_ropecoil', x * T, y * T + 4); });
  SN.crates.forEach(([x, y, k]) => { if (onCam(x * T, y * T)) drawProp(k ? 'prop_halcrate_b' : 'prop_halcrate', x * T, y * T + 4); });
  SN.timbers.forEach(([x, y]) => { if (onCam(x * T, y * T, 80)) drawProp('prop_timber', x * T, y * T + 2 * T); });
  SN.lamps.forEach(([x, y]) => { if (!onCam(x * T, y * T)) return; drawProp('prop_minelamp', x * T, y * T + 10); lampGlow(x * T, y * T - 22, '255, 196, 110'); });
  ctx.textAlign = 'center';
  // the cage lifts
  SN.lifts.forEach(L => { if (!onCam(L.x * T, L.y * T, 120)) return; drawProp('prop_liftplat', L.x * T, (L.y + 1.1) * T); lampGlow(L.x * T, (L.y - 1.2) * T, '255, 211, 107', 40);
    ctx.fillStyle = '#cbd5e1'; ctx.font = '800 9px Inter'; ctx.fillText(L.to[1] > L.y ? 'CAGE ▼' : 'CAGE ▲', L.x * T, (L.y - 2.4) * T); });
  if (onCam(SN.exit.x, SN.exit.y, 120)) { drawProp('prop_liftplat', SN.exit.x, SN.exit.y + 1.1 * T); ctx.fillStyle = '#fde68a'; ctx.font = '800 9px Inter'; ctx.fillText('CAGE ▲ SURFACE', SN.exit.x, SN.exit.y - 2.4 * T); }
  // the food rope on Hagan's ledge (cut once he cuts it)
  const hg = enemyById.sn_hagan, cut = !hg || !hg.alive || hg.phase2, [rx, ry] = SN.ropeAt;
  if (onCam(rx * T, ry * T, 200)) {
    ctx.strokeStyle = '#b8945a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(rx * T, (SN.rooms.ledge.y1 - 1.5) * T); ctx.lineTo(rx * T + Math.sin(state.time) * 3, (cut ? ry - 1.2 : ry + 1.4) * T); ctx.stroke();
    if (!cut) drawProp('prop_halcrate', rx * T, (ry + 2.2) * T);
    ctx.fillStyle = '#fdba74'; ctx.font = '800 10px Inter'; ctx.fillText('THE FOOD ROPE', rx * T, (ry - 1.6) * T);
  }
  // the shackle posts in the prisoners' cut
  SN.shackles.forEach(([x, y]) => { if (onCam(x * T, y * T)) drawProp('prop_shackle', x * T, y * T + (y > 44 ? 14 : 22)); });
  // Aurel's gilt dais
  if (onCam(SN.aurel[0] * T, SN.aurel[1] * T, 160)) { ctx.fillStyle = 'rgba(217, 180, 74, 0.35)'; ctx.beginPath(); ctx.ellipse(SN.aurel[0] * T, SN.aurel[1] * T + 18, 50, 18, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#d9b44a'; ctx.lineWidth = 2; ctx.stroke(); }
  // console, the payroll chest, the Paymaster's strongbox
  const D = DUNGEON_DEFS.shaft_nine;
  if (drawProp('prop_console', D.console.x, D.console.y + 6)) { lampGlow(D.console.x, D.console.y - 26, d.mode === 'hard' ? '244, 63, 94' : '89, 230, 255', 40); ctx.fillStyle = '#a5f3fc'; ctx.font = '800 10px Inter'; ctx.fillText(`DUNGEON CONSOLE · ${d.mode === 'hard' ? 'HARD' : 'NORMAL'}`, D.console.x, D.console.y - 64); }
  drawProp(d.chest ? 'prop_strongbox_open' : 'prop_halcrate_b', D.chest.x, D.chest.y + 8);
  drawProp(d.box ? 'prop_strongbox_open' : 'prop_strongbox', SN.box.x, SN.box.y + 8);
  drawDoorBars(SN, '184, 212, 255');
  ctx.fillStyle = '#cbd5e1'; ctx.font = '800 10px Inter';
  [['THE COLLAR · LIFT LANDING', 8, 2.4], ['GUARD POST', 28, 2.4], ['CART GALLERY', 61, 2.4], ['PAYMASTER’S VAULT', 45, 12.1], ['THE FLOODED CUT', 66, 19.4], ['THE ROPE LEDGE', 44, 18.9], ['THE NINTH LEVEL', 29, 37.4], ['THE PRISONERS’ CUT', 49, 36.4], ['THE AUGER CHAMBER', 79, 35.9]]
    .forEach(([t, x, y]) => { if (onCam(x * T, y * T, 220)) ctx.fillText(t, x * T, y * T); });
  if (!d.key && onCam(45 * T, 12 * T, 120)) { ctx.fillStyle = '#fde68a'; ctx.font = '700 9px Inter'; ctx.fillText('🔒 locked · the Paymaster has the key', 45 * T, 10.4 * T); }
}
export function drawAuger(e) {   // the Auger is a machine, not a figure: drawn from its own wide frames at twice size
  const img = AssetManager.get('sprite_' + e.kind), isTarget = e.id === state.targetEnemyId, f = Math.floor(state.time * (e.inCombat ? 8 : 2)) % 2;
  if (isTarget) { ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(e.x, e.y + 30, 70, 22, 0, 0, Math.PI * 2); ctx.stroke(); }
  if (img) { const fw = (img.naturalWidth || img.width) / 2, fh = img.naturalHeight || img.height; ctx.drawImage(img, f * fw, 0, fw, fh, Math.round(e.x - fw), Math.round(e.y + 36 - fh * 2), fw * 2, fh * 2); }
  else { ctx.fillStyle = '#e8e4f0'; ctx.fillRect(e.x - 60, e.y - 50, 120, 80); }
  if (e.kind === 'auger' && e.inCombat && Math.random() < 0.3) burst(e.x + 60, e.y - 8, '#e0f2fe', 2, { speed: 90, life: 0.3 });
  if (e.immuneT > state.time) { ctx.strokeStyle = `rgba(232, 194, 90, ${0.5 + 0.3 * Math.sin(state.time * 12)})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(e.x, e.y - 10, 76, 60, 0, 0, Math.PI * 2); ctx.stroke(); }
  const bw = 90; ctx.fillStyle = '#0f172a'; ctx.fillRect(e.x - bw / 2, e.y - 72, bw, 6); ctx.fillStyle = '#ef4444'; ctx.fillRect(e.x - bw / 2, e.y - 72, bw * Math.max(0, e.hp / e.maxHp), 6);
}
export function renderInn(map) {
  const T = TILE, inn = curInn();
  ctx.fillStyle = '#0e0906'; ctx.fillRect(state.camera.x - 40, state.camera.y - 40, canvas.width + 80, canvas.height + 80);
  drawWalledLayout(INN_L, 'tile_inn_wall', '#b8a882', () => ['tile_inn_floor', '#8a5e34']);
  // the sign over the back bar
  ctx.font = '800 12px Inter';
  const tw = ctx.measureText(inn.name).width + 26, sx = 13 * T - tw / 2, sy = 0.35 * T;
  ctx.fillStyle = '#4a2e1a'; ctx.fillRect(sx, sy, tw, 22); ctx.fillStyle = '#7a5232'; ctx.fillRect(sx, sy, tw, 3); ctx.fillStyle = '#2b1a0e'; ctx.fillRect(sx, sy + 19, tw, 3);
  ctx.fillStyle = '#c9a24a'; ctx.fillRect(sx + 6, sy - 6, 2, 6); ctx.fillRect(sx + tw - 8, sy - 6, 2, 6);
  ctx.fillStyle = '#fde68a'; ctx.textAlign = 'center'; ctx.fillText(inn.name, 13 * T, sy + 15);
  drawProp('prop_inn_backbar', 13 * T, 3 * T);
  drawProp('prop_inn_rug', 4.4 * T, 6.9 * T);
  drawProp('prop_inn_stairs', 23 * T, 6.05 * T);
  const fp = AssetManager.get('prop_inn_fireplace');   // a 2-frame strip of wide frames: pick the half by hand
  if (fp) { const fw = (fp.naturalWidth || fp.width) / 2, fh = fp.naturalHeight || fp.height, f = Math.floor(state.time * 7) % 2; ctx.drawImage(fp, f * fw, 0, fw, fh, Math.round(3.9 * T - fw), Math.round(4.45 * T - fh * 2), fw * 2, fh * 2); }
  else { ctx.fillStyle = '#6a6460'; ctx.fillRect(2 * T, 1.9 * T, 3.6 * T, 2.6 * T); }
  // the barkeep, then the counter in front of them
  drawSpriteOrFallback('npc_barkeep', INN_L.keeper.x * T, INN_L.keeper.y * T - 4, 48, 48, 1, state.time * 1.5, () => { ctx.fillStyle = '#e6e0d0'; ctx.fillRect(INN_L.keeper.x * T - 10, INN_L.keeper.y * T - 16, 20, 24); });
  if (!drawProp('prop_inn_bar', INN_L.bar.x * T, INN_L.bar.y * T)) { ctx.fillStyle = '#7a5232'; ctx.fillRect(7 * T, 4.2 * T, 12 * T, 1.3 * T); }
  ctx.font = '700 10px Inter'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(14, 9, 6, 0.85)'; ctx.strokeText(innBarkeep(inn), INN_L.keeper.x * T, INN_L.keeper.y * T - 26); ctx.fillStyle = '#fef08a'; ctx.fillText(innBarkeep(inn), INN_L.keeper.x * T, INN_L.keeper.y * T - 26);
  // warm light: the hearth, wall lamps, candles on the tables
  const fl = 0.85 + Math.sin(state.time * 9) * 0.08 + Math.sin(state.time * 23) * 0.05;
  lampGlow(3.9 * T, 3.6 * T, '255, 150, 60', 150 * fl); lampGlow(3.9 * T, 3.6 * T, '255, 200, 120', 70 * fl);
  [[9, 2.1], [17, 2.1], [1.4, 9], [24.6, 9]].forEach(([x, y]) => lampGlow(x * T, y * T, '255, 211, 107', 60));
  INN_L.tables.forEach(([x, y]) => lampGlow(x * T, (y - 0.3) * T, '255, 211, 107', 40));
  // the way out: daylight in the doorway
  ctx.fillStyle = 'rgba(255, 236, 190, 0.22)'; ctx.fillRect(12 * T, 14.6 * T, 2 * T, 0.4 * T);
  ctx.fillStyle = '#2b1a0e'; ctx.fillRect(11.8 * T, 15 * T, 2.4 * T, 0.35 * T); ctx.fillStyle = '#fde68a'; ctx.font = '700 9px Inter'; ctx.fillText('EXIT', 13 * T, 15.75 * T);
}
// furniture and patrons sort with the party so you can walk in front of and behind them
export function innDrawables(list) {
  const T = TILE;
  INN_L.tables.forEach(([x, y, k]) => {
    list.push({ y: (y + 0.3) * T, t: 5, o: () => { drawProp('prop_inn_stool', (x - 1.55) * T, (y + 0.55) * T); drawProp('prop_inn_stool', (x + 1.55) * T, (y + 0.55) * T); drawProp('prop_inn_table' + k, x * T, (y + 0.75) * T); } });
  });
  INN_L.patrons.forEach(([x, y, k], i) => list.push({ y: y * T, t: 5, o: () => drawSpriteOrFallback('npc_patron_' + k, x * T, y * T - 4, 48, 48, i % 2 ? -1 : 1, state.time * (1.1 + i * 0.3) + i, () => {}) }));
  INN_L.barrels.forEach(([x, y]) => list.push({ y: y * T, t: 5, o: () => drawProp('prop_inn_barrel', x * T, (y + 0.3) * T) }));
}
export function renderDen(map) {
  ctx.fillStyle = '#090a08'; ctx.fillRect(state.camera.x - 40, state.camera.y - 40, canvas.width + 80, canvas.height + 80);
  drawWalledLayout(GD, 'tile_cave_wall', '#2a2b27', r => r === GD.rooms.spring || r === GD.rooms.lair ? ['tile_cave_moss', '#2e3a2a'] : ['tile_cave_floor', '#33342f']);
  // daylight spilling in at the mouth; the spring and the lair glow fallow-green
  lampGlow(GD.exit.x, GD.exit.y, '255, 244, 214', 120);
  const gp = 0.5 + Math.sin(state.time * 3) * 0.25;
  if (onCam(22.6 * TILE, 3.6 * TILE, 200)) { ctx.fillStyle = `rgba(132, 204, 22, ${0.25 * gp})`; ctx.beginPath(); ctx.ellipse(22.6 * TILE, 3.6 * TILE, 70, 34, 0, 0, Math.PI * 2); ctx.fill(); lampGlow(22.6 * TILE, 3.6 * TILE, '132, 204, 22', 120); }
  if (onCam(51 * TILE, 30 * TILE, 300)) { ctx.fillStyle = `rgba(132, 204, 22, ${0.12 * gp})`; ctx.beginPath(); ctx.ellipse(51 * TILE, 30 * TILE, 150, 80, 0, 0, Math.PI * 2); ctx.fill(); }
  GD.bones.forEach(([x, y]) => { if (onCam(x * TILE, y * TILE)) drawProp('prop_bones', x * TILE, y * TILE + 6); });
  GD.stalagmites.forEach(([x, y]) => { if (onCam(x * TILE, y * TILE, 60)) drawProp('prop_stalagmite', x * TILE, y * TILE + 8); });
  GD.shrooms.forEach(([x, y]) => { if (!onCam(x * TILE, y * TILE)) return; drawProp('prop_glowshroom', x * TILE, y * TILE + 6); lampGlow(x * TILE, y * TILE - 4, '190, 242, 100', 34); });
  // the trapper's cache
  if (onCam(GD.stash.x, GD.stash.y)) {
    ctx.fillStyle = '#5a3a22'; ctx.fillRect(GD.stash.x - 12, GD.stash.y - 14, 24, 14); ctx.fillStyle = '#7a5232'; ctx.fillRect(GD.stash.x - 12, GD.stash.y - 14, 24, 3);
    ctx.fillStyle = state.denStash ? '#3b2418' : '#c9a24a'; ctx.fillRect(GD.stash.x - 3, GD.stash.y - 10, 6, 5);
    if (!state.denStash) { ctx.fillStyle = '#fde68a'; ctx.font = '700 9px Inter'; ctx.textAlign = 'center'; ctx.fillText('TRAPPER’S CACHE', GD.stash.x, GD.stash.y - 22); }
  }
  ctx.fillStyle = '#d9f99d'; ctx.font = '800 10px Inter'; ctx.textAlign = 'center';
  if (onCam(50 * TILE, 21 * TILE, 200)) ctx.fillText("GRIMFANG'S LAIR", 50 * TILE, 21.2 * TILE);
}
export function renderMillward(map) {
  ctx.fillStyle = '#0d0b0f'; ctx.fillRect(state.camera.x - 40, state.camera.y - 40, canvas.width + 80, canvas.height + 80);
  const R = r => [r.x1 * TILE, r.y1 * TILE, (r.x2 - r.x1) * TILE, (r.y2 - r.y1) * TILE];
  // north wall faces first (rooms and side corridors), then floors on top
  [...Object.values(MD.rooms), MD.halls[0], MD.halls[1], MD.halls[3]].forEach(r => drawTiledArea('tile_depot_wall', r.x1 * TILE, (r.y1 - 1.5) * TILE, (r.x2 - r.x1) * TILE, 1.5 * TILE, '#4a2a22', 32));
  const FLOOR = { bunker: 'tile_coal_floor', shed: 'tile_depot_floor', hall: 'tile_grate', bay: 'tile_depot_floor', chamber: 'tile_grate' };
  for (const k in MD.rooms) drawTiledArea(FLOOR[k], ...R(MD.rooms[k]), k === 'hall' || k === 'chamber' ? '#141a24' : '#2c2326', 32);
  MD.halls.forEach(h => drawTiledArea('tile_depot_floor', ...R(h), '#2c2326', 32));
  // rails in from the chute side, across the turntable and on to the chamber
  drawTiledArea('tile_rail', 21 * TILE, 24 * TILE, 68 * TILE, TILE, '#5a4a3a', 32);
  // soft shadow along each room's south and side edges
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  for (const r of MD.walk) { const [x, y, w, h] = R(r); ctx.fillRect(x, y, w, 6); }
  // turntable
  const tt = MD.turntable;
  if (onCam(tt.x, tt.y, 200)) {
    ctx.strokeStyle = '#5a4030'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(tt.x, tt.y, tt.r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#8a6a4a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(tt.x, tt.y, tt.r - 5, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = 'rgba(90, 64, 48, 0.35)'; ctx.beginPath(); ctx.arc(tt.x, tt.y, tt.r - 8, 0, Math.PI * 2); ctx.fill();
  }
  ctx.textAlign = 'center';
  // bunker: chute, console, coal
  MD.piles.forEach(([x, y]) => { if (onCam(x * TILE, y * TILE)) drawProp('prop_coalpile', x * TILE, y * TILE); });
  drawProp('prop_chute', MD.chute.x, MD.chute.y + 20);
  if (drawProp('prop_console', MD.console.x, MD.console.y + 6)) {
    withProp(() => { const g = 0.5 + Math.sin(state.time * 3) * 0.2; ctx.fillStyle = state.depot.mode === 'hard' ? `rgba(244, 63, 94, ${0.16 * g})` : `rgba(89, 230, 255, ${0.16 * g})`;
    ctx.beginPath(); ctx.arc(MD.console.x, MD.console.y - 26, 34, 0, Math.PI * 2); ctx.fill(); });
    ctx.fillStyle = '#a5f3fc'; ctx.font = '800 10px Inter'; ctx.fillText(`DUNGEON CONSOLE · ${state.depot.mode === 'hard' ? 'HARD' : 'NORMAL'}`, MD.console.x, MD.console.y - 64);
  }
  // shed: parked engine
  drawProp('prop_engine', MD.engine.x, MD.engine.y);
  // hall: racks (emptied once you pull their cell) and the centre coil
  MD.racks.forEach(([x, y], i) => drawProp(state.objectsUsed['cellrack_' + i] ? 'prop_cellrack_spent' : 'prop_cellrack', x * TILE, y * TILE));
  MD.coils.forEach(([x, y]) => { if (onCam(x * TILE, y * TILE - 40)) { drawProp('prop_coil', x * TILE, y * TILE); withProp(() => { ctx.fillStyle = `rgba(89, 230, 255, ${0.12 + Math.sin(state.time * 5 + x) * 0.05})`; ctx.beginPath(); ctx.arc(x * TILE, y * TILE - 76, 18, 0, Math.PI * 2); ctx.fill(); }); } });
  // bay: cages + strongbox
  const freed = !!state.quests.completed.tvd_crew;
  WORLD_OBJECTS.forEach(o => { if (o.kind === 'cage' && onCam(o.x, o.y)) drawProp(freed || state.objectsUsed[o.id] ? 'prop_cage_open' : 'prop_cage', o.x, o.y + 8); });
  drawProp(state.depot.chest ? 'prop_depot_chest_open' : 'prop_depot_chest', MD.chest.x, MD.chest.y + 8);
  // chamber: the Draw Engine (its hearth-glass pulses harder as Prest weakens)
  if (onCam(MD.rig.x, MD.rig.y - 60, 300)) {
    drawProp('prop_rig', MD.rig.x, MD.rig.y);
    const pr = enemyById.md_prest, k = pr && pr.alive ? 1 + (1 - pr.hp / pr.maxHp) * 1.5 : 0.4;
    withProp(() => {
    ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255, 176, 59, ${0.10 + Math.sin(state.time * 3 * k) * 0.05})`;
    ctx.beginPath(); ctx.arc(MD.rig.x, MD.rig.y - 96, 46 + k * 6, 0, Math.PI * 2); ctx.fill(); ctx.globalCompositeOperation = 'source-over'; });
  }
  // hanging lamps
  ctx.globalCompositeOperation = 'lighter';
  MD.lamps.forEach(([x, y]) => { if (!onCam(x * TILE, y * TILE, 120)) return; const cx = x * TILE, cy = y * TILE + 24, g = ctx.createRadialGradient(cx, cy, 4, cx, cy, 96);
    g.addColorStop(0, x > 55 ? 'rgba(89, 230, 255, 0.16)' : 'rgba(255, 190, 90, 0.2)'); g.addColorStop(1, 'rgba(0, 0, 0, 0)'); ctx.fillStyle = g; ctx.fillRect(cx - 96, cy - 96, 192, 192); });
  ctx.globalCompositeOperation = 'source-over';
  MD.lamps.forEach(([x, y]) => { if (!onCam(x * TILE, y * TILE)) return; const cyan = x > 55;
    ctx.fillStyle = '#17111f'; ctx.fillRect(x * TILE - 1, y * TILE - 30, 2, 26); ctx.fillStyle = cyan ? '#59e6ff' : '#ffd36b'; ctx.fillRect(x * TILE - 4, y * TILE - 6, 8, 6); });
  // sealed doorways while a boss fights
  for (const dr of MD.doors) if (mdDoorShut(dr)) {
    const x = dr.x1 * TILE, y = dr.y1 * TILE, w = (dr.x2 - dr.x1) * TILE, h = (dr.y2 - dr.y1) * TILE;
    drawTiledArea('tile_gate_bars', x, y, w, h, '#24324a', 32);
    ctx.fillStyle = `rgba(89, 230, 255, ${0.15 + Math.sin(state.time * 8) * 0.08})`; ctx.fillRect(x, y, w, h);
  }
  // Ivet pulls power from the racks while she channels Overcharge
  const iv = enemyById.md_ivet;
  if (iv && iv.alive && iv.cast && onCam(iv.x, iv.y, 300)) {
    ctx.strokeStyle = '#59e6ff'; ctx.lineWidth = 2;
    MD.racks.forEach(([x, y]) => { ctx.beginPath(); let px = x * TILE, py = y * TILE - 30; ctx.moveTo(px, py);
      for (let i = 1; i <= 5; i++) { const t = i / 5; px = x * TILE + (iv.x - x * TILE) * t + (i < 5 ? (Math.random() - 0.5) * 22 : 0); py = (y * TILE - 30) + (iv.y - 20 - (y * TILE - 30)) * t + (i < 5 ? (Math.random() - 0.5) * 22 : 0); ctx.lineTo(px, py); }
      ctx.stroke(); });
  }
}

// ---- v0.24 The Assay Vault
const AV_COL = { deepvein: '184, 66, 58', meridian: '89, 230, 255', lumen: '184, 154, 216', compact: '232, 194, 90' };
const AV_FLOOR = { deepvein: ['tile_av_deep_floor', '#5e2a1c'], meridian: ['tile_av_meri_floor', '#1f3a66'], lumen: ['tile_av_lumen_floor', '#a49cb6'], compact: ['tile_av_compact_floor', '#b0aa94'] };
const avWingAt = r => { const cx = (r.x1 + r.x2) / 2, cy = (r.y1 + r.y2) / 2; return cx < 55 ? (cy < 42 ? 'deepvein' : 'lumen') : (cy < 42 ? 'meridian' : 'compact'); };
const AV_BARS = { doors: AV.doors.filter(d => d.boss) };
export function renderVault(map) {
  const T = TILE, d = dgState('assay_vault'), t = state.time;
  ctx.fillStyle = '#0c0a08'; ctx.fillRect(state.camera.x - 40, state.camera.y - 40, canvas.width + 80, canvas.height + 80);
  drawWalledLayout(AV, 'tile_vault_wall', '#2b2723', r => r === AV.rooms.inner ? ['tile_av_inner_floor', '#1d1a16']
    : (r === AV.rooms.hub || r === AV.rooms.stair || (r.x1 >= 49 && r.x2 <= 61)) ? ['tile_vault_floor', '#3d3832'] : AV_FLOOR[avWingAt(r)]);
  // Fallow sludge coming up through the cracks
  const bub = 0.55 + Math.sin(t * 2.3) * 0.2;
  AV.seeps.forEach(b => { const x = b.x1 * T, y = b.y1 * T, w = (b.x2 - b.x1) * T, h = (b.y2 - b.y1) * T; if (!onCam(x + w / 2, y + h / 2, w)) return;
    drawTiledArea('tile_vault_sludge', x, y, w, h, '#1f2a17', 32); drawProp('prop_av_seep', x + w / 2, y + h / 2 + 10); lampGlow(x + w / 2, y + h / 2, '166, 200, 74', 34 * bub + 10); });
  ctx.textAlign = 'center';
  // the wings
  for (const f of AV_FACTIONS) {
    const W = AV_WINGS[f], col = AV_COL[f], br = W.boss, sd = W.side, seal = avSeal(f);
    if (onCam((sd.x1 + sd.x2) / 2 * T, (sd.y1 + sd.y2) / 2 * T, 400)) {
      W.wall.forEach((x, i) => {
        const y = (sd.y1 + 1.1) * T;
        if (f === 'lumen') drawProp(i === 1 ? 'prop_cellrack_spent' : 'prop_cellrack', x * T, y);
        else if (f === 'compact') drawProp(i === 1 ? 'prop_av_banner' : 'prop_av_ledgers', x * T, y);
        else if (f === 'meridian' && i === 1) drawProp('prop_meterbox', x * T, y);
        else drawProp('prop_av_ledgers', x * T, y);
      });
      drawProp(state.objectsUsed['avcab_' + f] ? 'prop_av_cabinet_open' : 'prop_av_cabinet', W.cabinet[0] * T, W.cabinet[1] * T);
      W.floor.forEach(([x, y], i) => drawProp(f === 'deepvein' ? 'prop_av_orebin' : f === 'meridian' ? 'prop_coil' : f === 'lumen' ? (i === 0 ? 'prop_av_lens' : 'prop_aq_cellheap') : (i === 0 ? 'prop_strongbox' : 'prop_halcrate_b'), x * T, y * T));
    }
    if (onCam((br.x1 + br.x2) / 2 * T, (br.y1 + br.y2) / 2 * T, 520)) {
      if (f === 'meridian') {   // the conduit lanes: posts at each end, a live line between them
        W.lanes.forEach((ly, i) => { const a = (0.18 + 0.14 * Math.max(0, Math.sin(t * 2.4 - i * 1.4))) * (seal ? 0.3 : 1);
          ctx.fillStyle = `rgba(${col}, ${a})`; ctx.fillRect((br.x1 + 2) * T, (ly - 0.25) * T, (br.x2 - br.x1 - 4) * T, 0.5 * T);
          ctx.fillStyle = `rgba(${col}, ${a * 1.8})`; ctx.fillRect((br.x1 + 2) * T, ly * T - 1, (br.x2 - br.x1 - 4) * T, 2);
          drawProp('prop_av_conduit', (br.x1 + 1.5) * T, (ly + 0.4) * T); drawProp('prop_av_conduit', (br.x2 - 1.5) * T, (ly + 0.4) * T); });
      } else W.corners.forEach(([x, y], i) => {
        if (f === 'deepvein') drawProp(i % 2 ? 'prop_aq_charges' : 'prop_av_orebin', x * T, y * T);
        else if (f === 'lumen') drawProp('prop_av_lens', x * T, y * T);
        else drawProp(i < 2 ? 'prop_av_banner' : 'prop_halcrate', x * T, y * T);
      });
      const [bx, by] = W.bossAt;   // the seal-keeper's dais
      ctx.fillStyle = `rgba(${col}, ${seal ? 0.12 : 0.22})`; ctx.beginPath(); ctx.ellipse(bx * T, by * T + 18, 64, 24, 0, 0, Math.PI * 2); ctx.fill();
      if (f === 'compact') { ctx.fillStyle = 'rgba(60, 40, 10, 0.18)'; ctx.fill(); }
      ctx.strokeStyle = `rgba(${col}, 0.8)`; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#e2e8f0'; ctx.font = '800 10px Inter';
      ctx.fillText(`${AV_LABELS[f][1].toUpperCase()} · ${AV_LABELS[f][2]}`, W.label[0] * T, (br.y1 - 0.2) * T + 12);
    }
    ctx.fillStyle = '#e2e8f0'; ctx.font = '800 10px Inter';
    if (onCam(W.sideLabel[0] * T, W.sideLabel[1] * T, 260)) ctx.fillText(AV_LABELS[f][3].toUpperCase(), W.sideLabel[0] * T, (W.sideLabel[1] + 2) * T);
  }
  // the Weighing Hall: brass ring and channels on the floor, the four seal sockets, the great scale
  const [sx, sy] = AV.scale;
  if (onCam(sx * T, sy * T, 520)) {
    ctx.strokeStyle = 'rgba(201, 162, 74, 0.55)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(sx * T, (sy - 0.8) * T, 5.4 * T, 3.9 * T, 0, 0, Math.PI * 2); ctx.stroke();
    AV.sockets.forEach(([x, y], i) => { const f = AV_FACTIONS[i], on = avSeal(f);
      ctx.strokeStyle = on ? `rgba(${AV_COL[f]}, 0.85)` : 'rgba(138, 106, 42, 0.6)'; ctx.lineWidth = on ? 4 : 2;
      ctx.beginPath(); ctx.moveTo(x * T, (y - 0.3) * T); ctx.lineTo(sx * T, (sy - 0.6) * T); ctx.stroke();
      drawProp(on ? 'prop_av_socket_' + i : 'prop_av_socket', x * T, y * T + 6); if (on) lampGlow(x * T, (y - 0.6) * T, AV_COL[f], 50); });
    drawProp('prop_av_scale', sx * T, sy * T + 6, 3);   // the great scale, drawn half again as big
    ctx.fillStyle = '#fde68a'; ctx.font = '800 11px Inter'; ctx.fillText('THE WEIGHING HALL', sx * T, (AV.rooms.hub.y1 - 0.2) * T + 12);
  }
  AV.pillars.forEach(([x, y]) => { if (onCam(x * T, y * T, 120)) drawProp('prop_av_pillar', x * T, y * T + 6); });
  // the stair up, and the console
  if (onCam(AV.exit.x, AV.exit.y, 200)) { drawProp('prop_av_stairs', AV.exit.x, AV.exit.y + 0.9 * T); ctx.fillStyle = '#fde68a'; ctx.font = '800 9px Inter'; ctx.fillText('▲ THE ASSAY HOUSE', AV.exit.x, AV.exit.y - 1.4 * T); }
  if (onCam(AV.console.x, AV.console.y, 160) && drawProp('prop_console', AV.console.x, AV.console.y + 6)) {
    lampGlow(AV.console.x, AV.console.y - 26, d.mode === 'hard' ? '244, 63, 94' : '89, 230, 255', 40);
    ctx.fillStyle = '#a5f3fc'; ctx.font = '800 10px Inter'; ctx.fillText(`DUNGEON CONSOLE · ${d.mode === 'hard' ? 'HARD' : 'NORMAL'}`, AV.console.x, AV.console.y - 64); }
  // the seal door: a recess lights for each seal taken; all four and it rolls aside
  const sd = AV.sealDoor, dx = (sd.x1 + sd.x2) / 2 * T, dy = sd.y2 * T;
  if (onCam(dx, dy, 200)) {
    const open = avSealsAll(); drawProp(open ? 'prop_av_sealdoor_open' : 'prop_av_sealdoor', dx, dy);
    if (!open) AV_FACTIONS.forEach((f, i) => { if (!avSeal(f)) return; const x = dx - 64 + (14 + i * 12) * 2, y = dy - 92 + 22;
      ctx.fillStyle = `rgb(${AV_COL[f]})`; ctx.beginPath(); ctx.ellipse(x, y, 7, 5, 0, 0, Math.PI * 2); ctx.fill(); lampGlow(x, y, AV_COL[f], 26); });
    ctx.fillStyle = '#fde68a'; ctx.font = '800 9px Inter';
    ctx.fillText(open ? 'THE INNER VAULT ▼' : `THE SEAL DOOR · ${AV_FACTIONS.filter(avSeal).length} / 4 SEALS`, dx, dy - 100);
  }
  // the Inner Vault: four channels in from the corners to the Standard's dais, the vault chest
  const [qx, qy] = AV.standard, ir = AV.rooms.inner;
  if (onCam(qx * T, qy * T, 520)) {
    [[ir.x1 + 1, ir.y1 + 1], [ir.x2 - 1, ir.y1 + 1], [ir.x1 + 1, ir.y2 - 1], [ir.x2 - 1, ir.y2 - 1]].forEach(([x, y], i) => {
      ctx.strokeStyle = `rgba(${AV_COL[AV_FACTIONS[i]]}, ${0.35 + 0.2 * Math.sin(t * 2 + i)})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x * T, y * T); ctx.lineTo(qx * T, qy * T); ctx.stroke(); });
    ctx.fillStyle = 'rgba(232, 194, 90, 0.28)'; ctx.beginPath(); ctx.ellipse(qx * T, qy * T, 3.4 * T, 2 * T, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#e8c25a'; ctx.lineWidth = 3; ctx.stroke(); lampGlow(qx * T, qy * T, '232, 194, 90', 110);
    ctx.fillStyle = '#fde68a'; ctx.font = '800 11px Inter'; ctx.fillText('THE INNER VAULT · THE STANDARD', qx * T, (ir.y1 - 0.2) * T + 12);
  }
  if (d.dead.av_standard && !state.objectsUsed.avaccord && onCam(51.5 * T, 77.4 * T, 120)) { drawProp('prop_strongbox_open', 51.5 * T, 77.4 * T + 8); lampGlow(51.5 * T, 77 * T, '255, 242, 176', 40); }   // the Accord, in the Standard's own strongbox
  if (onCam(AV.chest.x, AV.chest.y, 120)) drawProp(d.chest ? 'prop_paychest_open' : 'prop_paychest', AV.chest.x, AV.chest.y + 8);
  AV.lamps.forEach(([x, y]) => { if (!onCam(x * T, y * T)) return; drawProp('prop_av_lamp', x * T, y * T + 8); lampGlow(x * T, y * T - 34, '255, 206, 120'); });
  drawDoorBars(AV_BARS, '232, 194, 90');
  avDrawBeams();
}

// ---- v0.26.1 the Sunken Archive: culverts, cellars, the bell foundations, the break-in, the Sluice Engine, the Archive
const SA_FLOOR = { culvert: ['tile_sa_culvert', '#352b25'], cellar: ['tile_sa_cellar', '#56524a'], bell: ['tile_sa_bellstone', '#5a5650'], silt: ['tile_sa_silt', '#5e5440'],
  engine: ['tile_sa_grating', '#3e4446'], archive: ['tile_sa_parquet', '#6a4a2c'] };
export function renderArchive(map) {
  const T = TILE, d = dgState('sunken_archive'), t = state.time;
  ctx.fillStyle = '#0a0c0c'; ctx.fillRect(state.camera.x - 40, state.camera.y - 40, canvas.width + 80, canvas.height + 80);
  drawWalledLayout(SA, 'tile_sa_wall', '#352b25', r => SA_FLOOR[r.f] || SA_FLOOR.culvert);
  // the pit under the bell, where the channels meet
  const [px, py, pr] = SA.pool;
  if (onCam(px * T, py * T, pr * T + 60)) {
    ctx.fillStyle = '#1e3e46'; ctx.beginPath(); ctx.ellipse(px * T, py * T, pr * T, pr * T * 0.62, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#3e3b35'; ctx.lineWidth = 6; ctx.stroke();
  }
  // channels: water with a kerb either side and a slow shimmer (the flood pulse brightens them, v0.26.1 step 2)
  const surge = G.saSurge || 0;
  for (const c of SA.channels) { const x = c.x1 * T, y = c.y1 * T, w = (c.x2 - c.x1) * T, h = (c.y2 - c.y1) * T; if (!onCam(x + w / 2, y + h / 2, Math.max(w, h) / 2 + 40)) continue;
    drawTiledArea('tile_sa_channel', x, y, w, h, '#2e5a62', 32);
    ctx.fillStyle = '#3e3b35'; if (w > h) { ctx.fillRect(x, y - 3, w, 3); ctx.fillRect(x, y + h, w, 3); } else { ctx.fillRect(x - 3, y, 3, h); ctx.fillRect(x + w, y, 3, h); }
    const a = 0.06 + 0.05 * Math.sin(t * 2 + c.x1 * 0.3 + c.y1 * 0.2) + surge * 0.4; ctx.fillStyle = `rgba(160, 220, 220, ${a})`; ctx.fillRect(x, y, w, h); }
  ctx.textAlign = 'center';
  // the culverts: drain grates; the cellars: sodden shelves and barrels on the top walls
  for (const k of ['c0', 'c1', 'c2', 'c3', 'c4', 'c5']) { const r = SA.rooms[k]; if (!onCam((r.x1 + r.x2) / 2 * T, (r.y1 + r.y2) / 2 * T, 400)) continue;
    drawProp('prop_sa_shelf_wet', (r.x1 + 2.6) * T, (r.y1 + 1.1) * T); drawProp('prop_sa_barrels', (r.x2 - 2.4) * T, (r.y1 + 1) * T);
    drawProp(k === 'c3' ? 'prop_sa_shelf' : 'prop_sa_barrels', (r.x1 + 2.4) * T, (r.y2 - 0.4) * T); }
  [[60, 24], [74, 24], [42, 28], [48, 16]].forEach(([x, y]) => { if (onCam(x * T, y * T)) drawProp('prop_sa_grate', x * T, y * T); });
  // the fallen bell; the bucket over its shaft; the engine and its valves
  if (onCam(SA.bellAt[0] * T, SA.bellAt[1] * T, 200)) drawProp('prop_sa_bell', SA.bellAt[0] * T, SA.bellAt[1] * T + 8);
  const p = SA.pit; if (onCam((p.x1 + p.x2) / 2 * T, (p.y1 + p.y2) / 2 * T, 260)) {
    ctx.fillStyle = '#0a0c0c'; ctx.beginPath(); ctx.ellipse((p.x1 + p.x2) / 2 * T, (p.y1 + p.y2) / 2 * T, (p.x2 - p.x1) / 2 * T, (p.y2 - p.y1) / 2 * T, 0, 0, Math.PI * 2); ctx.fill();
    drawProp('prop_sa_bucket', SA.bucketAt[0] * T, SA.bucketAt[1] * T); }
  const [ex, ey] = SA.engineAt;
  if (onCam(ex * T, ey * T, 360)) { drawProp('prop_sa_engine', ex * T, ey * T + 6);
    const thud = Math.max(0, Math.sin(t * 1.6)); Atmo.addSmoke && Atmo.addSmoke(ex * T - 66, ey * T - 120); lampGlow(ex * T, (ey - 2) * T, '232, 194, 90', 70 + thud * 20);
    SA.valves.forEach(([x, y], i) => drawProp((G.saValves || [1, 1, 1])[i] ? 'prop_sa_valve' : 'prop_sa_valve_shut', x * T, y * T + 6)); }
  // the Archive: shelves along the top wall, the ledger, the ladder home, the chest
  const ar = SA.rooms.archive;
  if (onCam((ar.x1 + ar.x2) / 2 * T, (ar.y1 + ar.y2) / 2 * T, 480)) {
    for (let x = ar.x1 + 4.8; x < ar.x2 - 3; x += 2.4) if (Math.abs(x - 88) > 2.2) drawProp('prop_sa_shelf', x * T, (ar.y1 + 1.1) * T);
    drawProp('prop_sa_lectern', SA.lectern[0] * T, SA.lectern[1] * T + 6); lampGlow(SA.lectern[0] * T, (SA.lectern[1] - 0.6) * T, '255, 226, 160', 44);
    drawProp('prop_sa_ladder', SA.ladder.x, SA.ladder.y + 0.6 * T);
    drawProp(d.chest ? 'prop_paychest_open' : 'prop_paychest', SA.chest.x, SA.chest.y + 8); }
  // the hatch stair up, and the console
  if (onCam(SA.exit.x, SA.exit.y, 200)) { drawProp('prop_av_stairs', SA.exit.x, SA.exit.y + 0.9 * T); ctx.fillStyle = '#d8e89a'; ctx.font = '800 9px Inter'; ctx.fillText('▲ OLD SALLOW', SA.exit.x, SA.exit.y - 1.4 * T); }
  if (onCam(SA.console.x, SA.console.y, 160) && drawProp('prop_console', SA.console.x, SA.console.y + 6)) {
    lampGlow(SA.console.x, SA.console.y - 26, d.mode === 'hard' ? '244, 63, 94' : '89, 230, 255', 40);
    ctx.fillStyle = '#a5f3fc'; ctx.font = '800 10px Inter'; ctx.fillText(`DUNGEON CONSOLE · ${d.mode === 'hard' ? 'HARD' : 'NORMAL'}`, SA.console.x, SA.console.y - 64); }
  // the Archive door: shut while the engine runs
  const ad = SA.doors.find(x => x.k === 'archive');
  if (mdDoorShut(ad) && onCam((ad.x1 + ad.x2) / 2 * T, ad.y1 * T, 160)) { drawTiledArea('tile_gate_bars', ad.x1 * T, (ad.y1 - 0.5) * T, (ad.x2 - ad.x1) * T, 1.5 * T, '#24324a', 32);
    ctx.fillStyle = '#d8e89a'; ctx.font = '800 9px Inter'; ctx.fillText('SLUICE-LOCKED · STOP THE ENGINE', (ad.x1 + ad.x2) / 2 * T, (ad.y1 - 0.8) * T); }
  SA.lamps.forEach(([x, y]) => { if (!onCam(x * T, y * T)) return; drawProp('prop_sa_lantern', x * T, y * T + 8); lampGlow(x * T, y * T - 30, '216, 232, 154', 40); });
  ctx.fillStyle = '#e2e8f0'; ctx.font = '800 10px Inter';
  SA_LABELS.forEach(([s, x, y]) => { if (onCam(x * T, y * T, 300)) ctx.fillText(s, x * T, (y - 0.2) * T + 12); });
  drawDoorBars({ doors: SA.doors.filter(x => x.boss) }, '106, 166, 170');
}

export function renderMapTerrain() {
  const map = MAPS[state.mapId];
  ctx.textAlign = 'center';
  const zg = zoneGrid(state.mapId);
  if (zg) { Zone.drawZone(zg, ctx, state.camera.x, state.camera.y, canvas.width, canvas.height, k => AssetManager.get(k)); if (ZONE_RENDER[state.mapId]) ZONE_RENDER[state.mapId](map, zg); return; }
  if (false) {
  } else if (state.mapId === 'millward') {
    renderMillward(map);
  } else if (state.mapId === 'shaft_nine') {
    renderShaft(map);
  } else if (state.mapId === 'assay_vault') {
    renderVault(map);
  } else if (state.mapId === 'sunken_archive') {
    renderArchive(map);
  } else if (state.mapId === 'inn') {
    renderInn(map);
  } else if (state.mapId === 'grimfang_den') {
    renderDen(map);
  } else {
    renderSlagborn(map);
    if (state.varekDefeated) {
      const gl = 0.6 + Math.sin(state.time * 4) * 0.3;
      ctx.fillStyle = `rgba(250, 204, 21, ${0.3 * gl})`; ctx.beginPath(); ctx.arc(SHIFT_LEDGER.x, SHIFT_LEDGER.y, 24, 0, Math.PI * 2); ctx.fill();
      ctx.font = '20px Inter'; ctx.fillText('📖', SHIFT_LEDGER.x, SHIFT_LEDGER.y + 7);
      ctx.fillStyle = '#fef08a'; ctx.font = '700 10px Inter'; ctx.fillText('DEEPVEIN SHIFT LEDGER', SHIFT_LEDGER.x, SHIFT_LEDGER.y - 20);
    }
  }
}

// ---- v0.22.1 rebuilt zones: what sits on the grid ----
export function drawZoneGate(g, zd, thick) {
  const T = TILE, open = g.lock === 'north' ? northGateOpen() : g.lock === 'south' ? southGateOpen() : true;
  const tower = (x, y, w, h) => {
    ctx.fillStyle = '#323a50'; ctx.fillRect(x, y, w, h); ctx.fillStyle = '#58627f'; ctx.fillRect(x, y, w, 4);
    const lx = x + w / 2, ly = y + h / 2; ctx.fillStyle = '#ffb03b'; ctx.fillRect(lx - 5, ly - 7, 10, 14); ctx.fillStyle = '#ffe08a'; ctx.fillRect(lx - 3, ly - 4, 6, 8);
    Atmo.addLight(lx, ly, 80, '255, 176, 59', 0.8);
  };
  const tw = (thick + 0.6) * T, tl = thick > 1 ? 2.4 * T : 1.4 * T;
  let lx, ly;
  ctx.fillStyle = '#3b2418';
  if (g.side === 'W' || g.side === 'E') {
    const x = g.side === 'W' ? 0 : zd.cols * T - tw;
    tower(x, g.a * T - tl, tw, tl); tower(x, g.b * T, tw, tl);
    if (!open) { ctx.fillStyle = '#3b2418'; for (let i = 0; i < 5; i++) ctx.fillRect(x, g.a * T + 6 + i * ((g.b - g.a) * T - 12) / 4 - 3, tw, 6); }
    lx = g.side === 'W' ? 2.8 * T : zd.cols * T - 2.8 * T; ly = g.a * T - tl - 6;
  } else {
    const y = g.side === 'N' ? 0 : zd.rows * T - tw;
    tower(g.a * T - 1.8 * T, y, 1.8 * T, tw); tower(g.b * T, y, 1.8 * T, tw);
    if (!open) { ctx.fillStyle = '#3b2418'; for (let i = 0; i < 5; i++) ctx.fillRect(g.a * T + 6 + i * ((g.b - g.a) * T - 12) / 4 - 3, y, 6, tw); ctx.fillStyle = '#7d5232'; ctx.fillRect(g.a * T, y + tw * 0.4, (g.b - g.a) * T, 6); }
    lx = (g.a + g.b) / 2 * T; ly = g.side === 'N' ? tw + 1.1 * T : y - 0.4 * T;
  }
  ctx.fillStyle = open ? '#fde68a' : '#fca5a5'; ctx.font = '800 10px Inter'; ctx.textAlign = 'center';
  ctx.fillText(open ? g.label : (g.lockedLabel || g.label), lx, ly);
}
