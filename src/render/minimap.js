// Project Ironhearth · render/minimap.js: Minimap and the zone map window.
import ZD_TV from '../zones/thornmere.json';
import { G } from '../core/g.js';
import { TILE } from '../core/canvas.js';
import { state } from '../core/state.js';
import { dgState, snLiftOpen } from '../dungeons/dungeon-state.js';
import { AQ_VAULT, AR_SHAFT, AR_SMELTERS, AV, AV_FACTIONS, AV_WINGS, avSeal, GD, HG_TRAIN, IH_SHRINE, INN_L, MAPS, MD, MD_SOLIDS, northGateOpen, PORTALS, SA, SH, slideClear, SN, southGateOpen, TV_POOLS, TV_PYLONS, WW_SLIDE, ZSPOT } from '../world/maps.js';
import { enemiesByMap, getPlayer } from '../core/helpers.js';
import { QUEST_GIVERS } from '../data/npcs.js';
import { getNpcQuestStatus } from '../quests/engine.js';
import { MATS, MAT_COLOR, nodeAccess } from '../items/professions.js';
import { ZONE_BLDS, zoneGrid } from '../world/movement.js';
import { devOn } from '../core/dev.js';
import { wfList } from '../world/wayfarers.js';

export function renderMinimap(c, w, h, full) {
  const map = MAPS[state.mapId];
  const sx = w / map.w, sy = h / map.h;
  c.fillStyle = state.mapId === 'ironhearth' ? '#1e293b' : state.mapId === 'whispering_woods' ? '#143322' : state.mapId === 'thornmere' ? '#3e5a26' : state.mapId === 'millward' || state.mapId === 'slagborn_hollow' ? '#0d0b0f' : state.mapId === 'grimfang_den' ? '#090a08' : state.mapId === 'inn' ? '#0e0906' : state.mapId === 'shaft_nine' || state.mapId === 'assay_vault' ? '#0b0a0c' : state.mapId === 'anvil_reaches' ? '#57524a' : state.mapId === 'ashen_quarry' ? '#6e6b65' : state.mapId === 'drowned_basin' ? '#4a5a3a' : '#1c1917';
  c.fillRect(0, 0, w, h);

  const R = (r, col) => { c.fillStyle = col; c.fillRect(r.x1 * TILE * sx, r.y1 * TILE * sy, (r.x2 - r.x1) * TILE * sx, (r.y2 - r.y1) * TILE * sy); };
  const B = (b, col) => { c.fillStyle = col; c.fillRect(b.x * sx, b.y * sy, b.w * sx, b.h * sy); };
  const zg = zoneGrid(state.mapId);
  if (zg) {   // v0.22 rebuilt zones: the grid's own colours, baked once, then buildings and labels
    if (!zg.mini) { const mc = document.createElement('canvas'); mc.width = zg.cols; mc.height = zg.rows; const mx = mc.getContext('2d');
      for (let ty = 0; ty < zg.rows; ty++) for (let tx = 0; tx < zg.cols; tx++) { mx.fillStyle = zg.L[zg.cells[ty * zg.cols + tx]].color || '#333'; mx.fillRect(tx, ty, 1, 1); } zg.mini = mc; }
    c.imageSmoothingEnabled = false; c.drawImage(zg.mini, 0, 0, w, h);
    (ZONE_BLDS[state.mapId] || []).forEach(b => B(b, b.label ? '#a0603a' : '#6b4a30'));
    if (state.mapId === 'ironhearth') { c.fillStyle = '#34d399'; c.beginPath(); c.arc(IH_SHRINE.x * sx, IH_SHRINE.y * sy, full ? 6 : 2.5, 0, Math.PI * 2); c.fill(); }
    if (state.mapId === 'hearthgate') B(HG_TRAIN, '#2f3a52');
    if (full) {
      c.fillStyle = '#e2e8f0'; c.font = '700 12px Inter'; c.textAlign = 'center';
      (zg.def.labels || []).forEach(([t, x, y]) => c.fillText(t, x * TILE * sx, y * TILE * sy));
      if (state.mapId === 'ironhearth') { c.fillText(northGateOpen() ? '↑ North Gate' : '↑ North Gate (barred)', 34.5 * TILE * sx, 4.6 * TILE * sy); c.fillText(southGateOpen() ? '↓ South Gate' : '↓ South Gate (barred)', 39.5 * TILE * sx, 51.4 * TILE * sy); c.fillText('Rail Yard →', 66 * TILE * sx, 27 * TILE * sy); c.fillText('← Woods', 4 * TILE * sx, 31 * TILE * sy); }
    }
  }
  {
  }


  if (state.mapId === 'thornmere') {
    c.fillStyle = '#59e6ff'; TV_PYLONS.forEach(p => c.fillRect(p.x * sx - 1, p.y * sy - 1, full ? 4 : 2, full ? 4 : 2));
    c.fillStyle = 'rgba(155, 226, 46, 0.35)'; TV_POOLS.forEach(([x, y, r]) => { c.beginPath(); c.arc(x * TILE * sx, y * TILE * sy, r * sx * 1.2, 0, Math.PI * 2); c.fill(); });
    if (full && state.quests.completed.tv7_depot) { const ch = ZSPOT(ZD_TV, 'chute'); c.fillStyle = '#d8b4fe'; c.font = '700 12px Inter'; c.textAlign = 'center'; c.fillText('⛏ Coal Chute: Millward Depot', ch.x * sx, (ch.y + 3 * TILE) * sy); }
  }
  if (state.mapId === 'ashen_quarry') { c.fillStyle = '#fca5a5'; c.fillRect(AQ_VAULT.x * sx - 2, AQ_VAULT.y * sy - 2, full ? 6 : 3, full ? 6 : 3);
    if (full) { c.font = '700 12px Inter'; c.textAlign = 'center'; c.fillText('Assay House', AQ_VAULT.x * sx, (AQ_VAULT.y + 2.6 * TILE) * sy); } }
  if (state.mapId === 'anvil_reaches') {
    c.fillStyle = '#fb923c'; AR_SMELTERS.forEach(p => c.fillRect(p.x * sx - 1, p.y * sy - 1, full ? 4 : 2, full ? 4 : 2));
    c.fillStyle = '#fca5a5'; c.fillRect(AR_SHAFT.x * sx - 2, AR_SHAFT.y * sy - 2, full ? 6 : 3, full ? 6 : 3);
    if (full) { c.font = '700 12px Inter'; c.textAlign = 'center'; c.fillText(snLiftOpen() ? 'Shaft Nine (cage lift)' : 'Shaft Nine (sealed)', AR_SHAFT.x * sx, (AR_SHAFT.y - 4 * TILE) * sy); }
  }
  if (state.mapId === 'slagborn_hollow') {
    SH.walk.forEach(r => R(r, '#4a3a36')); SH.blocks.forEach(b => R(b, b.k === 'slag' ? '#f97316' : '#2a2320'));
    for (const e of (enemiesByMap.slagborn_hollow || [])) if (e.alive && e.tier === 'boss') { c.fillStyle = '#ef4444'; c.font = full ? '900 15px Inter' : '900 9px Inter'; c.textAlign = 'center'; c.fillText('☠', e.x * sx, e.y * sy + 4); }
    if (!dgState('slagborn_hollow').chest) { c.fillStyle = '#fbbf24'; c.fillRect(SH.chest.x * sx - 2, SH.chest.y * sy - 2, full ? 6 : 3, full ? 6 : 3); }
    c.fillStyle = '#59e6ff'; c.fillRect(SH.console.x * sx - 2, SH.console.y * sy - 2, full ? 6 : 3, full ? 6 : 3);
    if (full) { c.fillStyle = '#e2e8f0'; c.font = '700 12px Inter'; c.textAlign = 'center';
      c.fillText('Entry Adit', 9 * TILE * sx, 14.6 * TILE * sy); c.fillText('The Cinder Run', 34.5 * TILE * sx, 7.6 * TILE * sy); c.fillText('Cache', 35 * TILE * sx, 32.2 * TILE * sy);
      c.fillText('Crossing · Krell', 58 * TILE * sx, 10.6 * TILE * sy); c.fillText('Chamber · Varek', 76 * TILE * sx, 6.6 * TILE * sy); }
  }
  if (state.mapId === 'shaft_nine') {
    SN.walk.forEach(r => R(r, r.y1 >= 35 ? '#3a3a52' : '#4a3a36')); SN.blocks.forEach(b => R(b, b.k === 'water' ? '#1e3a4a' : '#6a5a3a'));
    for (const e of (enemiesByMap.shaft_nine || [])) if (e.alive && e.tier === 'boss') { c.fillStyle = '#ef4444'; c.font = full ? '900 15px Inter' : '900 9px Inter'; c.textAlign = 'center'; c.fillText('☠', e.homeX * sx, e.homeY * sy + 4); }
    c.fillStyle = '#cbd5e1'; SN.lifts.forEach(L => c.fillRect(L.x * TILE * sx - 2, L.y * TILE * sy - 2, full ? 6 : 3, full ? 6 : 3));
    c.fillStyle = '#59e6ff'; c.fillRect(SN.console.x * sx - 2, SN.console.y * sy - 2, full ? 6 : 3, full ? 6 : 3);
    if (!dgState('shaft_nine').chest) { c.fillStyle = '#fbbf24'; c.fillRect(SN.chest.x * sx - 2, SN.chest.y * sy - 2, full ? 6 : 3, full ? 6 : 3); }
    if (full) { c.fillStyle = '#e2e8f0'; c.font = '700 12px Inter'; c.textAlign = 'center';
      c.fillText('1 · The Collar →', 40 * TILE * sx, 2 * TILE * sy); c.fillText('← 2 · The Galleries · Hagan', 52 * TILE * sx, 18.6 * TILE * sy); c.fillText('3 · The Ninth Level → Cut · Auger', 50 * TILE * sx, 35.8 * TILE * sy); }
  }
  if (state.mapId === 'sunken_archive') {   // v0.26.1
    const FC = { culvert: '#4a3e36', cellar: '#5a564e', bell: '#5e5a52', silt: '#5e5440', engine: '#3e4446', archive: '#6a4a2c' };
    const seen = G.saSeen || new Set(), vis = r => SA.walk.some((w, i) => seen.has(i) && r.x1 < w.x2 && r.x2 > w.x1 && r.y1 < w.y2 && r.y2 > w.y1);
    SA.walk.forEach((r, i) => { if (seen.has(i)) R(r, FC[r.f]); }); SA.channels.forEach(b => { if (vis(b)) R(b, '#2e5a62'); });
    for (const e of (enemiesByMap.sunken_archive || [])) if (e.alive && e.tier === 'boss' && vis({ x1: e.homeX / TILE - 0.5, y1: e.homeY / TILE - 0.5, x2: e.homeX / TILE + 0.5, y2: e.homeY / TILE + 0.5 })) { c.fillStyle = '#ef4444'; c.font = full ? '900 15px Inter' : '900 9px Inter'; c.textAlign = 'center'; c.fillText('☠', e.homeX * sx, e.homeY * sy + 4); }
    c.fillStyle = '#59e6ff'; c.fillRect(SA.console.x * sx - 2, SA.console.y * sy - 2, full ? 6 : 3, full ? 6 : 3);
    if (!dgState('sunken_archive').chest) { c.fillStyle = '#fbbf24'; c.fillRect(SA.chest.x * sx - 2, SA.chest.y * sy - 2, full ? 6 : 3, full ? 6 : 3); }
    if (full) { c.fillStyle = '#e2e8f0'; c.font = '700 12px Inter'; c.textAlign = 'center';
      [['↑ Hatch', 88, 2], ['Culverts', 66, 18], ['Cellars', 31.5, 48], ['Bell Foundations', 67.5, 43], ['Break-In', 66, 66], ['Sluice Engine', 90.5, 43], ['Archive', 88, 27]].forEach(([s, x, y]) => c.fillText(s, x * TILE * sx, y * TILE * sy)); }
  }
  if (state.mapId === 'assay_vault') {   // v0.24
    const WC = { deepvein: '#7a3020', meridian: '#24508a', lumen: '#8a80a6', compact: '#a89c78' };
    AV.walk.forEach(r => { const cx = (r.x1 + r.x2) / 2, cy = (r.y1 + r.y2) / 2;
      R(r, r === AV.rooms.inner ? '#4a3e1e' : (r === AV.rooms.hub || r === AV.rooms.stair || (r.x1 >= 49 && r.x2 <= 61)) ? '#4a443d' : WC[cx < 55 ? (cy < 42 ? 'deepvein' : 'lumen') : (cy < 42 ? 'meridian' : 'compact')]); });
    AV.seeps.forEach(b => R(b, '#4a6a2a'));
    for (const e of (enemiesByMap.assay_vault || [])) if (e.alive && e.tier === 'boss') { c.fillStyle = '#ef4444'; c.font = full ? '900 15px Inter' : '900 9px Inter'; c.textAlign = 'center'; c.fillText('☠', e.homeX * sx, e.homeY * sy + 4); }
    c.fillStyle = '#59e6ff'; c.fillRect(AV.console.x * sx - 2, AV.console.y * sy - 2, full ? 6 : 3, full ? 6 : 3);
    if (!dgState('assay_vault').chest) { c.fillStyle = '#fbbf24'; c.fillRect(AV.chest.x * sx - 2, AV.chest.y * sy - 2, full ? 6 : 3, full ? 6 : 3); }
    if (full) { c.fillStyle = '#e2e8f0'; c.font = '700 12px Inter'; c.textAlign = 'center';
      const NM = { deepvein: 'Deepvein', meridian: 'Meridian', lumen: 'Lumen', compact: 'Compact' };
      AV_FACTIONS.forEach(f => { const b = AV_WINGS[f].boss; c.fillText(`${avSeal(f) ? '✓ ' : ''}${NM[f]} Seal`, (b.x1 + b.x2) / 2 * TILE * sx, ((b.y1 + b.y2) / 2 + 3) * TILE * sy); });
      c.fillText('Weighing Hall', 55 * TILE * sx, 37 * TILE * sy); c.fillText('Inner Vault', 55 * TILE * sx, 75 * TILE * sy); c.fillText('↑ Stair', 55 * TILE * sx, 2 * TILE * sy); }
  }
  if (state.mapId === 'inn') { R(INN_L.room, '#6a4528'); INN_L.blocks.forEach(b => R(b, '#2e1c10')); c.fillStyle = '#fbbf24'; c.fillRect(INN_L.exit.x * sx - 3, (INN_L.exit.y + 10) * sy - 2, 6, 4); }
  if (state.mapId === 'grimfang_den') {
    GD.walk.forEach(r => R(r, '#3e3f38')); R(GD.rooms.spring, '#3a5a2e'); R(GD.rooms.lair, '#3a5a2e');
    if (full) { c.fillStyle = '#e2e8f0'; c.font = '700 12px Inter'; c.textAlign = 'center';
      c.fillText('Mouth ↖ Woods', 8 * TILE * sx, 1.4 * TILE * sy + 10); c.fillText('Wolf Pack', 5.5 * TILE * sx, 27.6 * TILE * sy); c.fillText('Tainted Spring', 22.5 * TILE * sx, 8.8 * TILE * sy);
      c.fillText('Trapper’s Cache', 15 * TILE * sx, 34.6 * TILE * sy); c.fillStyle = '#bef264'; c.fillText("Grimfang's Lair", 50 * TILE * sx, 21 * TILE * sy); }
  }
  if (state.mapId === 'millward') {
    MD.walk.forEach(r => R(r, '#4a3a36')); R(MD.rooms.hall, '#26324a'); R(MD.rooms.chamber, '#26324a');
    MD_SOLIDS.forEach(b => B(b, '#3a4a63'));
    for (const e of (enemiesByMap.millward || [])) if (e.alive && e.tier === 'boss') { c.fillStyle = '#ef4444'; c.font = full ? '900 15px Inter' : '900 9px Inter'; c.textAlign = 'center'; c.fillText('☠', e.homeX * sx, e.homeY * sy + (full ? 5 : 3)); }
    if (!state.depot.chest) { c.fillStyle = '#fbbf24'; c.fillRect(MD.chest.x * sx - 2, MD.chest.y * sy - 2, full ? 6 : 3, full ? 6 : 3); }
    c.fillStyle = '#59e6ff'; c.fillRect(MD.console.x * sx - 2, MD.console.y * sy - 2, full ? 6 : 3, full ? 6 : 3);
    if (full) { c.fillStyle = '#e2e8f0'; c.font = '700 12px Inter'; c.textAlign = 'center';
      c.fillText('Coal Bunker', 12 * TILE * sx, 14.8 * TILE * sy); c.fillText('Engine Shed · Old Nine', 40 * TILE * sx, 10.8 * TILE * sy); c.fillText('Charging Hall · Ivet', 70 * TILE * sx, 10.8 * TILE * sy);
      c.fillText('Storage Bay', 70 * TILE * sx, 51.4 * TILE * sy); c.fillText('Extraction Chamber · Prest', 102.5 * TILE * sx, 6.8 * TILE * sy); }
  }
  if (state.mapId === 'whispering_woods' && full) { c.fillStyle = '#d9f99d'; c.font = '700 12px Inter'; c.textAlign = 'center'; c.fillText(slideClear() ? 'To Thornmere Vale ↓' : 'Rockslide ↓', WW_SLIDE.x * sx, (WW_SLIDE.y - 3 * TILE) * sy); }

  // Portals
  PORTALS.filter(pt => pt.map === state.mapId).forEach(pt => {
    c.fillStyle = pt.toMap === 'slagborn_hollow' || pt.toMap === 'millward' ? '#a855f7' : '#38bdf8';
    c.beginPath(); c.arc(pt.x * sx, pt.y * sy, full ? 7 : 3, 0, Math.PI * 2); c.fill();
  });

  // your gathering spots (and any a quest needs)
  for (const n of state.nodes) {
    if (n.map !== state.mapId || n.respawn > 0) continue;
    const acc = nodeAccess(n); if (acc !== 'yes' && acc !== 'quest') continue;
    c.fillStyle = `rgb(${MAT_COLOR[MATS[n.mat].prof]})`; c.fillRect(n.x * sx - (full ? 3 : 1.5), n.y * sy - (full ? 3 : 1.5), full ? 6 : 3, full ? 6 : 3);
  }
  // Quest Giver markers (! / ?)
  QUEST_GIVERS.filter(n => n.map === state.mapId && !(n.hidden && n.hidden())).forEach(npc => {
    const st = getNpcQuestStatus(npc.id);
    if (st.marker) {
      c.fillStyle = st.color; c.font = full ? '900 16px Inter' : '900 10px Inter'; c.textAlign = 'center';
      c.fillText(st.marker, npc.x * sx, npc.y * sy + (full ? 5 : 3));
    }
  });

  // wayfarers on this map
  c.fillStyle = '#2dd4bf'; for (const w of wfList()) c.fillRect(w.x * sx - (full ? 2.5 : 1), w.y * sy - (full ? 2.5 : 1), full ? 5 : 2, full ? 5 : 2);
  // Player dot
  const p = getPlayer();
  c.fillStyle = '#ffffff'; c.beginPath(); c.arc(p.x * sx, p.y * sy, full ? 6 : 3, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#38bdf8'; c.lineWidth = full ? 2.5 : 1.5; c.stroke();
}

export function renderZoneMapModal() {
  const map = MAPS[state.mapId];
  document.getElementById('zoneMapTitle').textContent = `🗺️ ${map.name} — ${map.subtitle}`;
  const zc = document.getElementById('zoneMapCanvas');
  renderMinimap(zc.getContext('2d'), zc.width, zc.height, true);

  document.getElementById('wayshrineBar').innerHTML = `
    <span class="font-bold text-sky-300">🏮 Wayshrine Fast Travel${G.mapFromShrine || devOn() ? ':' : ' <span class="text-slate-400 font-normal">(use a wayshrine to travel)</span>'}</span>
    <div class="flex flex-wrap gap-2">
      <button onclick="fastTravelWayshrine('ironhearth')" class="px-3 py-1 rounded-lg bg-slate-800 hover:bg-sky-900 border border-sky-500/40 text-sky-200 font-bold">Ironhearth (Shrine Square)</button>
      <button onclick="fastTravelWayshrine('rangers_rest')" ${state.wayshrines.rangers_rest ? '' : 'disabled'} class="px-3 py-1 rounded-lg font-bold border ${state.wayshrines.rangers_rest ? 'bg-slate-800 hover:bg-amber-900 border-amber-400/50 text-amber-200' : 'bg-slate-900 border-slate-700 text-slate-500 cursor-not-allowed'}">
        ${state.wayshrines.rangers_rest ? "Ranger's Rest (Unlocked)" : "Ranger's Rest (Undiscovered)"}
      </button>
      ${state.wayshrines.thornmere || state.quests.completed.q_thornmere ? `<button onclick="fastTravelWayshrine('thornmere')" ${state.wayshrines.thornmere ? '' : 'disabled'} class="px-3 py-1 rounded-lg font-bold border ${state.wayshrines.thornmere ? 'bg-slate-800 hover:bg-lime-900 border-lime-400/50 text-lime-200' : 'bg-slate-900 border-slate-700 text-slate-500 cursor-not-allowed'}">${state.wayshrines.thornmere ? 'Thornmere Crossing' : 'Thornmere Crossing (Undiscovered)'}</button>` : ''}
      ${state.wayshrines.brasshollow || state.quests.completed.tv9_nine ? `<button onclick="fastTravelWayshrine('brasshollow')" ${state.wayshrines.brasshollow ? '' : 'disabled'} class="px-3 py-1 rounded-lg font-bold border ${state.wayshrines.brasshollow ? 'bg-slate-800 hover:bg-orange-900 border-orange-400/50 text-orange-200' : 'bg-slate-900 border-slate-700 text-slate-500 cursor-not-allowed'}">${state.wayshrines.brasshollow ? 'Brasshollow' : 'Brasshollow (Undiscovered)'}</button>` : ''}
      ${state.wayshrines.ashwatch || state.quests.completed.ar_halcyon ? `<button onclick="fastTravelWayshrine('ashwatch')" ${state.wayshrines.ashwatch ? '' : 'disabled'} class="px-3 py-1 rounded-lg font-bold border ${state.wayshrines.ashwatch ? 'bg-slate-800 hover:bg-stone-900 border-stone-400/50 text-stone-200' : 'bg-slate-900 border-slate-700 text-slate-500 cursor-not-allowed'}">${state.wayshrines.ashwatch ? 'Ashwatch' : 'Ashwatch (Undiscovered)'}</button>` : ''}
      ${state.wayshrines.lowmark ? `<button onclick="fastTravelWayshrine('lowmark')" ${state.wayshrines.lowmark ? '' : 'disabled'} class="px-3 py-1 rounded-lg font-bold border ${state.wayshrines.lowmark ? 'bg-slate-800 hover:bg-stone-900 border-stone-400/50 text-stone-200' : 'bg-slate-900 border-slate-700 text-slate-500 cursor-not-allowed'}">${state.wayshrines.lowmark ? 'Lowmark' : 'Lowmark (Undiscovered)'}</button>` : ''}
    </div>`;
}
