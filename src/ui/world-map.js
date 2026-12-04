// Project Ironhearth · ui/world-map.js: The Kaldera world map.
import * as Sfx from '../sfx.js';
import { G } from '../core/g.js';
import { state } from '../core/state.js';
import { dgState } from '../dungeons/dungeon-state.js';
import { curInn, outerMapId } from '../world/maps.js';
import { QUEST_GIVERS } from '../data/npcs.js';
import { QUEST_DEFS } from '../data/quests.js';
import { WORLD_OBJECTS } from '../data/quest-index.js';
import { isQuestObjectivesDone } from '../quests/engine.js';
import { DUNGEON_DEFS } from '../dungeons/defs.js';
import { devOn } from '../core/dev.js';
import { renderZoneMapModal } from '../render/minimap.js';

// ==================== WORLD MAP (Kaldera) ====================
// Ross's painted map with tappable zones. Explored zones are lit; everything else is visible but darker.
// Zone areas are ellipses in the ORIGINAL painting's pixels (2576×1438); the shipped image is 1600 wide.
export const WORLD_W = 1600, WORLD_H = 893, WK = WORLD_W / 2576;
export const WORLD_ZONES = [   // big areas first so smaller ones sit on top for taps
  { id: 'rimewall',   name: 'Rimewall Fjords',   lv: [22, 27], at: [1290, 180, 460, 125] },
  { id: 'anvil',      name: 'Anvil Reaches',     lv: [12, 17], at: [600, 330, 390, 185], maps: ['anvil_reaches', 'shaft_nine'], shrine: 'brasshollow', shrineName: 'Brasshollow' },
  { id: 'greyspine',  name: 'Greyspine Heights', lv: [20, 24], at: [1300, 640, 200, 320] },
  { id: 'sunscar',    name: 'Sunscar Deep',      lv: [25, 30], at: [420, 1180, 400, 225] },
  { id: 'fallow',     name: 'Fallowmarch',       lv: [28, 33], at: [1650, 1240, 320, 155] },
  { id: 'drowned',    name: 'Drowned Basin',     lv: [18, 20], at: [1150, 1185, 310, 150], maps: ['drowned_basin', 'sunken_archive'], shrine: 'lowmark', shrineName: 'Lowmark',
    dungeon: { name: 'The Sunken Archive', lv: 'Lv 20 · Hard 24', map: 'sunken_archive', at: [1238, 1222] } },
  { id: 'glasswake',  name: 'Glasswake Isles',   lv: [32, 37], at: [2330, 960, 215, 255] },
  { id: 'stillheart', name: 'Stillheart',        lv: [37, 40], at: [2350, 280, 185, 225] },
  { id: 'furnace',    name: 'Furnace Reach',     lv: [12, 17], at: [1830, 390, 320, 195] },
  { id: 'woods',      name: 'Whispering Woods',  lv: [1, 6],   at: [430, 620, 240, 175], maps: ['whispering_woods', 'slagborn_hollow', 'grimfang_den'], shrine: 'rangers_rest', shrineName: "Ranger's Rest",
    dungeon: { name: 'Slagborn Hollow', lv: 'Lv 6–8 · Hard 10–12', map: 'slagborn_hollow', at: [330, 690] } },
  { id: 'thornmere',  name: 'Thornmere Vale',    lv: [6, 12],  at: [650, 820, 330, 125], maps: ['thornmere', 'millward'], shrine: 'thornmere', shrineName: 'Thornmere Crossing',
    dungeon: { name: 'Millward Depot', lv: 'Lv 10–12 · Hard 14–16', map: 'millward', at: [880, 885] } },
  { id: 'ashen',      name: 'Ashen Quarry',      lv: [15, 18], at: [1190, 935, 250, 160], maps: ['ashen_quarry', 'assay_vault'], shrine: 'ashwatch', shrineName: 'Ashwatch' },
  { id: 'coilwater',  name: 'Coilwater Delta',   lv: [6, 12],  at: [1760, 930, 225, 135] },
  { id: 'lantern',    name: 'Lanternfields',     lv: [1, 6],   at: [1610, 680, 215, 155] },
  { id: 'halcyon',    name: 'Halcyon',           sub: 'Compact Capital', at: [1980, 690, 185, 165] },
  { id: 'ironhearth', name: 'Ironhearth',        sub: 'Hearth Capital', at: [740, 610, 150, 120], maps: ['ironhearth', 'hearthgate'], shrine: 'ironhearth', shrineName: 'Shrine Square' }
];
WORLD_ZONES.forEach(z => { z.maps = z.maps || []; const [x, y, rx, ry] = z.at; z.x = x * WK; z.y = y * WK; z.rx = rx * WK; z.ry = ry * WK; });
export const zoneOfMap = mapId => WORLD_ZONES.find(z => z.maps.includes(mapId === 'inn' ? curInn().map : mapId));
export const zoneExplored = z => z.maps.some(m => state.visited[m]);
export let worldImg = null, worldComp = null, worldCompKey = '', worldRAF = 0; G.worldSel = null; G.mapFromShrine = false; G.mapTab = 'zone';
export const wv = { z: 1, x: 0, y: 0 };
export let wMoved = false;
export function worldImage() { if (!worldImg) { worldImg = new Image(); worldImg.onload = () => { worldCompKey = ''; drawWorld(); }; worldImg.src = './assets/ui/world_map.jpg'; } return worldImg; }
export function buildWorldComposite() {
  const img = worldImage(); if (!img.complete || !img.naturalWidth) return null;
  const key = WORLD_ZONES.map(z => zoneExplored(z) ? 1 : 0).join('');
  if (worldComp && key === worldCompKey) return worldComp;
  worldCompKey = key;
  const c = worldComp || document.createElement('canvas'); c.width = WORLD_W; c.height = WORLD_H;
  const g = c.getContext('2d'); g.globalCompositeOperation = 'source-over';
  g.drawImage(img, 0, 0, WORLD_W, WORLD_H); g.fillStyle = 'rgba(6, 9, 18, 0.58)'; g.fillRect(0, 0, WORLD_W, WORLD_H);
  WORLD_ZONES.filter(zoneExplored).forEach(z => {   // feathered reveal of explored zones
    const pad = 1.18, bw = Math.ceil(z.rx * 2 * pad), bh = Math.ceil(z.ry * 2 * pad), bx = Math.round(z.x - bw / 2), by = Math.round(z.y - bh / 2);
    const t = document.createElement('canvas'); t.width = bw; t.height = bh; const tg = t.getContext('2d');
    tg.drawImage(img, bx / WORLD_W * img.naturalWidth, by / WORLD_H * img.naturalHeight, bw / WORLD_W * img.naturalWidth, bh / WORLD_H * img.naturalHeight, 0, 0, bw, bh);
    tg.globalCompositeOperation = 'destination-in'; tg.save(); tg.translate(bw / 2, bh / 2); tg.scale(1, z.ry / z.rx);
    const gr = tg.createRadialGradient(0, 0, 0, 0, 0, z.rx * pad); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.72, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    tg.fillStyle = gr; tg.beginPath(); tg.arc(0, 0, z.rx * pad, 0, Math.PI * 2); tg.fill(); tg.restore();
    g.drawImage(t, bx, by);
  });
  return (worldComp = c);
}
export function worldScale() { const cv = document.getElementById('worldCanvas'); return (cv.clientWidth / WORLD_W) * wv.z; }
export function clampWorld() {
  const cv = document.getElementById('worldCanvas'), s = worldScale();
  wv.z = Math.max(1, Math.min(3.5, wv.z));
  wv.x = Math.max(0, Math.min(WORLD_W - cv.clientWidth / s, wv.x)); wv.y = Math.max(0, Math.min(WORLD_H - cv.clientHeight / s, wv.y));
}
export function worldZoom(f, cx, cy) {
  const cv = document.getElementById('worldCanvas'), s0 = worldScale();
  if (cx == null) { cx = cv.clientWidth / 2; cy = cv.clientHeight / 2; }
  const ix = wv.x + cx / s0, iy = wv.y + cy / s0; wv.z *= f; clampWorld(); const s1 = worldScale();
  wv.x = ix - cx / s1; wv.y = iy - cy / s1; clampWorld(); layoutWorld();
}
export function worldFit() { wv.z = 1; wv.x = 0; wv.y = 0; layoutWorld(); }
export function drawWorld() {
  const cv = document.getElementById('worldCanvas'); if (!cv || cv.offsetParent === null) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1), cw = cv.clientWidth, ch = cv.clientHeight;
  if (cv.width !== Math.round(cw * dpr)) { cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr); }
  const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = '#0b1220'; g.fillRect(0, 0, cw, ch);
  const comp = buildWorldComposite(), s = worldScale();
  if (!comp) { g.fillStyle = '#94a3b8'; g.font = '700 13px Inter'; g.textAlign = 'center'; g.fillText('Unrolling the map…', cw / 2, ch / 2); return; }
  g.imageSmoothingEnabled = true; g.drawImage(comp, -wv.x * s, -wv.y * s, WORLD_W * s, WORLD_H * s);
  const sx = x => (x - wv.x) * s, sy = y => (y - wv.y) * s, t = performance.now() / 1000;
  const sel = WORLD_ZONES.find(z => z.id === G.worldSel);
  if (sel) {
    g.save(); g.translate(sx(sel.x), sy(sel.y)); g.scale(1, sel.ry / sel.rx);
    g.strokeStyle = 'rgba(253, 224, 71, 0.95)'; g.lineWidth = 2.5; g.setLineDash([8, 6]); g.lineDashOffset = -t * 20;
    g.beginPath(); g.arc(0, 0, sel.rx * s * 0.92, 0, Math.PI * 2); g.stroke(); g.restore(); g.setLineDash([]);
  }
  const here = zoneOfMap(state.mapId);
  if (here) {   // you-are-here pin
    const px = sx(here.x), py = sy(here.y - (here.id === 'ironhearth' ? 10 : 0)), k = (t * 1.2) % 1;
    g.strokeStyle = `rgba(56, 189, 248, ${1 - k})`; g.lineWidth = 3; g.beginPath(); g.arc(px, py, 8 + k * 26, 0, Math.PI * 2); g.stroke();
    g.fillStyle = '#38bdf8'; g.beginPath(); g.arc(px, py - 14, 8, Math.PI, 0); g.lineTo(px, py); g.closePath(); g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(px, py - 14, 3, 0, Math.PI * 2); g.fill();
  }
}
export function worldLoop() { cancelAnimationFrame(worldRAF); const step = () => { if (G.mapTab !== 'world' || document.getElementById('zoneMapModal').classList.contains('hidden')) return; drawWorld(); worldRAF = requestAnimationFrame(step); }; worldRAF = requestAnimationFrame(step); }
export function zoneQuestCount(z) {
  let n = 0;
  for (const id in state.quests.active) {
    const d = QUEST_DEFS[id]; if (!d) continue;
    const npcId = isQuestObjectivesDone(id) ? (d.turnInId || d.giverId) : d.giverId, npc = QUEST_GIVERS.find(q => q.id === npcId);
    const objMaps = WORLD_OBJECTS.filter(o => o.quest === id).map(o => o.map);
    if ((npc && z.maps.includes(npc.map)) || objMaps.some(m => z.maps.includes(m))) n++;
  }
  return n;
}
export function layoutWorld() {
  clampWorld();
  const box = document.getElementById('worldPins'); if (!box) return;
  const s = worldScale();
  box.innerHTML = WORLD_ZONES.map(z => {
    const w = z.rx * 2 * s * 0.72, h = z.ry * 2 * s * 0.72, l = (z.x - wv.x) * s - w / 2, tp = (z.y - wv.y) * s - h / 2, q = zoneQuestCount(z);
    return `<button data-zone="${z.id}" onclick="worldPick('${z.id}')" class="world-zone ${z.id === G.worldSel ? 'sel' : ''}" style="left:${l}px;top:${tp}px;width:${w}px;height:${h}px" aria-label="${z.name}">${q ? `<span class="world-q">!${q > 1 ? q : ''}</span>` : ''}</button>`;
  }).join('') + WORLD_ZONES.filter(z => z.dungeon && zoneExplored(z)).map(z => {
    const dx = (z.dungeon.at[0] * WK - wv.x) * s, dy = (z.dungeon.at[1] * WK - wv.y) * s;
    return `<span class="world-dpin" style="left:${dx}px;top:${dy}px" title="${z.dungeon.name}">⚙</span>`;
  }).join('');
  drawWorld();
}
export function worldPick(id) { if (wMoved) return; worldSelect(id); }
// d-pad / arrow keys hop between zone centres; A travels (at a shrine); X/Y zoom; L1/R1 switch tabs
export function worldHop(dx, dy) {
  const cur = WORLD_ZONES.find(z => z.id === G.worldSel) || zoneOfMap(state.mapId) || WORLD_ZONES[0];
  let best = null, bs = 1e9;
  WORLD_ZONES.forEach(z => {
    if (z === cur) return;
    const ex = z.x - cur.x, ey = z.y - cur.y, along = dx ? ex * dx : ey * dy; if (along <= 4) return;
    const sc = along + (dx ? Math.abs(ey) : Math.abs(ex)) * 1.6; if (sc < bs) { bs = sc; best = z; }
  });
  if (best) worldSelect(best.id, true);
}
export function worldTravelSelected() { const b = [...document.querySelectorAll('#worldCard button')].find(x => /Travel/.test(x.textContent)); if (b) b.click(); }
export function worldSelect(id, fromPad) {
  G.worldSel = id; const z = WORLD_ZONES.find(q => q.id === id), s = worldScale(), cv = document.getElementById('worldCanvas');
  if (fromPad && wv.z > 1) { wv.x = z.x - cv.clientWidth / s / 2; wv.y = z.y - cv.clientHeight / s / 2; clampWorld(); }
  document.querySelectorAll('#worldPins .world-zone').forEach(b => b.classList.toggle('sel', b.dataset.zone === id));
  if (fromPad && wv.z > 1) layoutWorld();
  renderWorldCard(); drawWorld(); Sfx.play('ui_click');
}
export function renderWorldCard() {
  const el = document.getElementById('worldCard'), z = WORLD_ZONES.find(q => q.id === G.worldSel);
  if (!z) { el.innerHTML = `<span class="text-slate-400">Tap a region${G.lastInput === 'pad' ? ' (d-pad to move, A to pick)' : ''} to see what's there. Drag to pan, pinch or use +/− to zoom.</span>`; return; }
  const built = z.maps.length > 0, explored = zoneExplored(z), here = z.maps.includes(outerMapId()), q = zoneQuestCount(z);
  const lv = z.lv ? `Lv ${z.lv[0]}–${z.lv[1]}` : z.sub;
  const beyond = z.lv && z.lv[0] >= 20 && z.lv[1] > 20;
  const status = here ? '<span class="chip bg-sky-900/80 text-sky-200">📍 You are here</span>' : explored ? '<span class="chip bg-emerald-900/80 text-emerald-200">Explored</span>'
    : built ? '<span class="chip bg-amber-900/80 text-amber-200">Not yet visited</span>' : `<span class="chip bg-slate-800 text-slate-300">Coming in a later update${beyond ? ' · beyond the Lv 1–20 slice' : ''}</span>`;
  let travel = '';
  if (z.shrine && state.wayshrines[z.shrine]) {
    const can = (G.mapFromShrine || devOn()) && !(here && state.mapId === WAYSHRINE_MAP[z.shrine]);
    travel = can ? `<button onclick="fastTravelWayshrine('${z.shrine}')" class="px-3 py-1.5 rounded-lg bg-sky-800 hover:bg-sky-700 border border-sky-400/60 text-sky-100 font-bold">🏮 Travel to ${z.shrineName}</button>`
      : `<span class="text-[11px] text-slate-400">🏮 ${z.shrineName} wayshrine${here ? '' : ' · travel from any wayshrine'}</span>`;
  }
  const dg = z.dungeon && explored ? `<span class="chip bg-purple-900/80 text-purple-200">⚙ Dungeon: ${z.dungeon.name} (${z.dungeon.lv})${DUNGEON_DEFS[z.dungeon.map] && dgState(z.dungeon.map).clears.normal + dgState(z.dungeon.map).clears.hard ? ` · cleared ×${dgState(z.dungeon.map).clears.normal + dgState(z.dungeon.map).clears.hard}` : ''}</span>` : '';
  el.innerHTML = `<div class="flex items-center gap-2 flex-wrap"><b class="text-amber-200 text-sm">${z.name}</b><span class="text-slate-300 font-bold">${lv}</span>${status}${q ? `<span class="chip bg-yellow-900/80 text-yellow-200">! ${q} active quest${q > 1 ? 's' : ''}</span>` : ''}${dg}</div>
    <div class="flex items-center justify-between gap-2 mt-1 min-h-[30px]">${travel}</div>`;
}
export const WAYSHRINE_MAP = { ironhearth: 'ironhearth', rangers_rest: 'whispering_woods', thornmere: 'thornmere', brasshollow: 'anvil_reaches', ashwatch: 'ashen_quarry', lowmark: 'drowned_basin' };
export function setMapTab(tab) {
  G.mapTab = tab;
  document.getElementById('mapTabZone').classList.toggle('tab-on', tab === 'zone'); document.getElementById('mapTabWorld').classList.toggle('tab-on', tab === 'world');
  document.getElementById('zonePane').classList.toggle('hidden', tab !== 'zone'); document.getElementById('worldPane').classList.toggle('hidden', tab !== 'world');
  if (tab === 'world') {
    if (!G.worldSel) G.worldSel = (zoneOfMap(state.mapId) || WORLD_ZONES[0]).id;
    requestAnimationFrame(() => { layoutWorld(); renderWorldCard(); worldLoop(); });
  } else renderZoneMapModal();
}
(function wireWorldPointer() {
  const wrap = document.getElementById('worldWrap'); if (!wrap) return;
  const pts = new Map(); let drag = null, pinch = null;
  wrap.addEventListener('pointerdown', e => { pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (pts.size === 1) { drag = { x: e.clientX, y: e.clientY, vx: wv.x, vy: wv.y }; wMoved = false; } else if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), z: wv.z }; drag = null; } });
  wrap.addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const r = wrap.getBoundingClientRect();
    if (pinch && pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a.x - b.x, a.y - b.y); wMoved = true; worldZoom((pinch.z * d / pinch.d) / wv.z, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top); return; }
    if (drag) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.hypot(dx, dy) > 6) wMoved = true; if (wMoved) { const s = worldScale(); wv.x = drag.vx - dx / s; wv.y = drag.vy - dy / s; layoutWorld(); } }
  });
  const end = e => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; if (!pts.size) { drag = null; setTimeout(() => { wMoved = false; }, 0); } };
  wrap.addEventListener('pointerup', end); wrap.addEventListener('pointercancel', end); wrap.addEventListener('pointerleave', end);
  wrap.addEventListener('wheel', e => { e.preventDefault(); const r = wrap.getBoundingClientRect(); worldZoom(e.deltaY < 0 ? 1.2 : 1 / 1.2, e.clientX - r.left, e.clientY - r.top); }, { passive: false });
  window.addEventListener('resize', () => { if (G.mapTab === 'world') layoutWorld(); });
})();
