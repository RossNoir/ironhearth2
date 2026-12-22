// Project Ironhearth · render/render.js: render(): the frame, the draw list and the atmosphere hooks.
import * as Zone from '../zone.js';
import * as Atmo from '../atmo.js';
import { G } from '../core/g.js';
import { TILE, canvas, ctx, miniCanvas, miniCtx } from '../core/canvas.js';
import { state } from '../core/state.js';
import { settings } from '../core/settings.js';
import { CLASS_DEFS } from '../data/classes.js';
import { MAPS, PORTALS, TREE_SETS, inSub, slideClear } from '../world/maps.js';
import { getMapEnemies, getPlayer, isAnyModalOpen, placeToast } from '../core/helpers.js';
import { QUEST_GIVERS } from '../data/npcs.js';
import { WORLD_OBJECTS, objectUsable } from '../data/quest-index.js';
import { burst, drawFx, drawRunes, reducedFx } from './fx.js';
import { drawPet } from '../combat/pets.js';
import { snDrawables } from '../dungeons/shaft-nine.js';
import { MATS, MAT_COLOR, nodeAccess } from '../items/professions.js';
import { activeInteract } from '../world/interact.js';
import { zoneGrid } from '../world/movement.js';
import { drawTelegraph } from '../dungeons/dungeons.js';
import { devOn, drawDevOverlay, drawDevReadout } from '../core/dev.js';
import { drawSayBubble, drawWayfarer, wfList } from '../world/wayfarers.js';
import { ATMO_MAPS, depthKey, drawHitFx, drawProp, drawSlash, drawSpriteOrFallback, drawTree, onCam, treeKey } from './sprites.js';
import { innDrawables, renderMapTerrain } from './interiors.js';
import { saDrawFog, saDrawHud } from '../dungeons/sunken-archive.js';
import { drawEnemy, drawPartyMember, drawQuestGiver, rrectPath } from './entities.js';
import { renderMinimap } from './minimap.js';
import { AssetManager } from '../core/assets.js';

export const drawList = [];
export let lastMiniT = -1, lastMiniMap = null;
// ---- v0.21 Atmosphere: while the grade is on, world text (names, labels, markers, node icons) and a few overlays
// (bars, telegraphs, speech) are queued and drawn after the light map, so night never makes them hard to read.
export let atmoQ = null;
export const _fillText = CanvasRenderingContext2D.prototype.fillText, _strokeText = CanvasRenderingContext2D.prototype.strokeText;
export function qText(stroke) { return function (s, x, y, mw) { atmoQ.push({ s, x, y, mw, stroke, m: this.getTransform(), font: this.font, st: stroke ? this.strokeStyle : this.fillStyle, lw: this.lineWidth, al: this.textAlign, bl: this.textBaseline, ga: this.globalAlpha }); }; }
export const qFill = qText(false), qStroke = qText(true);
export function atmoUi(fn) { if (atmoQ) atmoQ.push({ fn, m: ctx.getTransform(), ga: ctx.globalAlpha }); else fn(); }
export function atmoUnpatch() { delete ctx.fillText; delete ctx.strokeText; }
export function atmoFlush() {
  const q = atmoQ; atmoQ = null; atmoUnpatch(); if (!q) return;
  ctx.save();
  for (const e of q) {
    ctx.setTransform(e.m); ctx.globalAlpha = e.ga;
    if (e.fn) { ctx.save(); e.fn(); ctx.restore(); continue; }
    ctx.font = e.font; ctx.textAlign = e.al; ctx.textBaseline = e.bl;
    if (e.stroke) { ctx.strokeStyle = e.st; ctx.lineWidth = e.lw; if (e.mw === undefined) ctx.strokeText(e.s, e.x, e.y); else ctx.strokeText(e.s, e.x, e.y, e.mw); }
    else { ctx.fillStyle = e.st; if (e.mw === undefined) ctx.fillText(e.s, e.x, e.y); else ctx.fillText(e.s, e.x, e.y, e.mw); }
  }
  ctx.restore();
}
export const subAt = (map, p) => map.subzones.find(z => inSub(z, p.x, p.y));
export function atmoFrame(camX, camY) {
  const map = MAPS[state.mapId], p = getPlayer(), id = state.mapId;
  let pit = 1, heights = 1, bandY = null;
  if (id === 'ashen_quarry' && p) { const z = subAt(map, p); pit = z && z.id === 'aq_floor' ? 1 : z && z.id === 'aq_benches' ? 0.7 : 0.3; }
  if (id === 'anvil_reaches' && p) heights = Math.max(0.25, Math.min(1, 1 - (p.y / TILE - 20) / 34));   // the snowline down to the upper cliffs
  const zgw = zoneGrid(id), isWater = zgw ? (x, y) => Zone.waterAt(zgw, x, y) : null;
  const bandH = 0;
  Atmo.frame({ active: ATMO_MAPS.has(id), mode: settings.atmo || 'full', f: (state.clock || 0) / Atmo.DAY_LEN, zone: id, t: state.time, camX, camY, W: canvas.width, H: canvas.height, mapW: map.w, mapH: map.h, pit, heights, bandY, bandH, isWater });
}

// v0.23.2: past a map edge (the camera can now run a little beyond it) the world fades into the dark instead of stopping on a line
export function drawMapEdgeFade(camX, camY) {
  const map = MAPS[state.mapId], W = canvas.width, H = canvas.height, F = 34, dark = 'rgba(11, 15, 23, ';
  if (map.w <= W && map.h <= H) return;   // inns sit centred as before
  const side = (x0, y0, x1, y1, rx, ry, rw, rh) => { const g = ctx.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, dark + '0.92)'); g.addColorStop(1, dark + '0)'); ctx.fillStyle = g; ctx.fillRect(rx, ry, rw, rh); };
  const voidAt = (x, y, w, h) => { ctx.fillStyle = '#0b0f17'; ctx.fillRect(x, y, w, h); };
  if (camX < 0) { voidAt(camX, camY, -camX, H); side(0, 0, F, 0, 0, camY, F, H); }
  if (camX + W > map.w) { voidAt(map.w, camY, camX + W - map.w, H); side(map.w, 0, map.w - F, 0, map.w - F, camY, F, H); }
  if (camY < 0) { voidAt(camX, camY, W, -camY); side(0, 0, 0, F, camX, 0, W, F); }
  if (camY + H > map.h) { voidAt(camX, map.h, W, camY + H - map.h); side(0, map.h, 0, map.h - F, camX, map.h - F, W, F); }
}
// a quest object standing on a prop (a jammed smelter stack, a drum's glow) draws just after that prop, never under it
function objKey(o, list) {
  let k = depthKey(o.y + 4);
  for (const d of list) if (d.w && d.y > k && d.y - k < 70 && o.x > d.x && o.x < d.x + d.w && o.y > d.top - 8 && o.y < d.top + d.h + 4) k = d.y + 0.1;
  return k;
}
export function render() {
  placeToast();
  ctx.imageSmoothingEnabled = false;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; // self-heal: never inherit a broken transform
  atmoUnpatch(); atmoQ = null;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  const sh = state.shakeT > 0 ? state.shakeMag * (state.shakeT / 0.14) : 0;
  const camX = Math.round(state.camera.x + (Math.random() - 0.5) * sh * 2), camY = Math.round(state.camera.y + (Math.random() - 0.5) * sh * 2);
  ctx.translate(-camX, -camY);
  atmoFrame(camX, camY);
  atmoQ = []; ctx.fillText = qFill; ctx.strokeText = qStroke;   // v0.27.11 always queued: labels and bars must sit above sorted props with the atmosphere off, too

  const upright = []; if (state.mapId !== 'inn') G.depthQ = upright;   // the inn already sorts its own furniture
  G.atmoTerrain = true; renderMapTerrain(); G.atmoTerrain = false; G.depthQ = null;
  drawMapEdgeFade(camX, camY);

  // Telegraphs (above the night grade when it is on)
  state.telegraphs.forEach(tg => atmoUi(() => drawTelegraph(tg)));

  // Nodes
  for (const n of state.nodes) {
    if (n.map !== state.mapId || n.respawn > 0 || !onCam(n.x, n.y)) continue;
    const acc = nodeAccess(n); if (!acc) continue;
    const m = MATS[n.mat], low = acc === 'low', glow = low ? 0.25 : 0.6 + Math.sin(state.time * 4 + n.x) * 0.3;
    if (n.type === 'essence') {
      const fy = n.y - 6 + Math.sin(state.time * 2 + n.x) * 4;
      if (!low) Atmo.addLight(n.x, fy, 60, MAT_COLOR.essence, 0.7);
      ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(${MAT_COLOR.essence}, ${glow * 0.5})`; ctx.beginPath(); ctx.arc(n.x, fy, 16, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = n.mat === 'ember' ? `rgba(255, 176, 59, ${glow})` : n.mat === 'hearthglass' ? `rgba(255, 224, 138, ${glow})` : n.mat === 'forgemote' ? `rgba(255, 122, 42, ${glow})` : `rgba(125, 211, 252, ${glow})`;
      ctx.beginPath(); ctx.arc(n.x, fy, 6, 0, Math.PI * 2); ctx.fill(); ctx.globalCompositeOperation = 'source-over';
      if (!reducedFx() && Math.random() < 0.08) burst(n.x, fy, '#fde68a', 1, { speed: 20, life: 0.6, vy: -20, size: 2 });
    } else {
      ctx.fillStyle = `rgba(${MAT_COLOR[m.prof]}, ${glow})`; ctx.beginPath(); ctx.arc(n.x, n.y, 13, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = low ? 0.5 : 1; ctx.font = '14px Inter'; ctx.textAlign = 'center'; ctx.fillText(m.icon, n.x, n.y + 5); ctx.globalAlpha = 1;
    }
  }

  // Quest objects
  for (const o of WORLD_OBJECTS) {
    if (o.map !== state.mapId || o.kind === 'waystone' || !onCam(o.x, o.y)) continue;
    const usable = objectUsable(o), used = state.objectsUsed[o.id];
    const draw = () => {
    if (o.kind === 'stake') { if (used) return; ctx.fillStyle = '#5a3822'; ctx.fillRect(o.x - 2, o.y - 22, 4, 26); ctx.fillStyle = '#59e6ff'; ctx.fillRect(o.x - 4, o.y - 28, 8, 7); ctx.fillStyle = '#1fa6d4'; ctx.fillRect(o.x + 2, o.y - 20, 8, 5); }
    else if (o.kind === 'crate') { ctx.fillStyle = used ? '#3b2a1a' : '#7d5232'; ctx.fillRect(o.x - 13, o.y - 16, 26, 20); ctx.fillStyle = '#4a3020'; ctx.fillRect(o.x - 13, o.y - 8, 26, 3); ctx.fillStyle = '#a3e635'; if (!used) ctx.fillRect(o.x - 3, o.y - 14, 6, 4); }
    else if (o.kind === 'scrip') { ctx.fillStyle = used ? '#27272a' : '#52525b'; ctx.fillRect(o.x - 12, o.y - 14, 24, 17); ctx.fillStyle = '#c9a24a'; ctx.fillRect(o.x - 12, o.y - 9, 24, 3); ctx.fillRect(o.x - 2, o.y - 12, 4, 6); }
    else if (o.kind === 'spring') { ctx.fillStyle = 'rgba(163, 230, 53, 0.55)'; ctx.beginPath(); ctx.ellipse(o.x, o.y, 22, 10, 0, 0, Math.PI * 2); ctx.fill(); }
    else if (o.kind === 'rubble') { if (used || slideClear()) return; ctx.fillStyle = '#7d766a'; ctx.beginPath(); ctx.ellipse(o.x, o.y - 6, 22, 15, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#9c9486'; ctx.beginPath(); ctx.ellipse(o.x - 5, o.y - 12, 10, 6, 0, 0, Math.PI * 2); ctx.fill(); }
    else if (o.kind === 'meter') { if (!drawProp('prop_meterbox', o.x, o.y + 4)) { ctx.fillStyle = '#3a4a63'; ctx.fillRect(o.x - 10, o.y - 30, 20, 16); } if (used) { ctx.fillStyle = '#17111f'; ctx.fillRect(o.x - 8, o.y - 34, 16, 4); } }
    else if (o.kind === 'crop') { if (used) return; ctx.fillStyle = '#7d7a5a'; ctx.fillRect(o.x - 2, o.y - 24, 4, 26); ctx.fillStyle = '#9be22e'; ctx.fillRect(o.x - 5, o.y - 30, 10, 8); }
    else if (o.kind === 'manifest' || o.kind === 'cellcrate') {
      ctx.fillStyle = used ? '#3b2a1a' : '#7d5232'; ctx.fillRect(o.x - 16, o.y - 22, 32, 26); ctx.fillStyle = '#4a3020'; ctx.fillRect(o.x - 16, o.y - 12, 32, 3);
      ctx.fillStyle = '#3a4a63'; ctx.fillRect(o.x - 6, o.y - 20, 12, 7); ctx.fillStyle = '#59e6ff'; ctx.fillRect(o.x - 3, o.y - 18, 6, 2);
      if (!used) { ctx.fillStyle = '#efe3b8'; ctx.fillRect(o.x + 6, o.y - 8, 8, 9); }
    }
    else if (o.kind === 'sluice') { ctx.fillStyle = '#5a3822'; ctx.fillRect(o.x - 14, o.y - 22, 28, 6); ctx.fillRect(o.x - 14, o.y - 22, 5, 26); ctx.fillRect(o.x + 9, o.y - 22, 5, 26); ctx.fillStyle = used ? 'rgba(155, 226, 46, 0.8)' : '#2a5a78'; ctx.fillRect(o.x - 9, o.y - 16, 18, 20); }
    else if (o.kind === 'drum') { if (used) { ctx.fillStyle = 'rgba(159, 214, 234, 0.6)'; ctx.fillRect(o.x - 12, o.y - 22, 24, 4); } }
    else if (o.kind === 'cart') { drawProp(used ? 'prop_orecart_empty' : 'prop_orecart', o.x, o.y + 4); if (used) { ctx.fillStyle = '#9a9384'; ctx.fillRect(o.x + 16, o.y - 2, 10, 5); ctx.fillStyle = '#c9a24a'; ctx.fillRect(o.x + 22, o.y - 4, 4, 3); } }
    else if (o.kind === 'notice') drawProp('prop_noticepost', o.x, o.y + 4);
    else if (o.kind === 'desk') { drawProp('prop_tallydesk', o.x, o.y + 4); if (used) { const f = 0.6 + Math.sin(state.time * 9 + o.x) * 0.3; ctx.fillStyle = `rgba(255, 122, 42, ${f})`; ctx.fillRect(o.x - 12, o.y - 26, 10, 8); ctx.fillStyle = 'rgba(255, 192, 74, 0.8)'; ctx.fillRect(o.x - 9, o.y - 30, 4, 5); } }
    else if (o.kind === 'contract') { ctx.fillStyle = used ? '#27272a' : '#3a3940'; ctx.fillRect(o.x - 12, o.y - 16, 24, 18); ctx.fillStyle = '#8a2a22'; ctx.fillRect(o.x - 12, o.y - 10, 24, 3); ctx.fillStyle = '#c9a24a'; ctx.fillRect(o.x - 3, o.y - 13, 6, 6); }
    else if (o.kind === 'bunk' && used) { const f = (state.time * 0.8 + o.x) % 1; ctx.globalAlpha = 1 - f; drawSpriteOrFallback('npc_debtminer', o.x - 10 + f * 30, o.y + 8 + f * 30, 48, 48, 1, state.time * 3, () => {}); ctx.globalAlpha = 1; }
    else if (o.kind === 'stack') { ctx.fillStyle = '#3a3940'; ctx.fillRect(o.x - 3, o.y - 26, 6, 26); ctx.fillStyle = used ? '#6a6e78' : '#c9a24a'; ctx.save(); ctx.translate(o.x, o.y - 24); ctx.rotate(used ? 1.2 : -0.5); ctx.fillRect(-2, -16, 4, 16); ctx.restore(); }
    else if (o.kind === 'core') { if (!used) { const f = 0.55 + Math.sin(state.time * 3 + o.x) * 0.3; ctx.fillStyle = `rgba(255, 176, 59, ${f})`; ctx.beginPath(); ctx.arc(o.x, o.y - 8, 7, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#ffe08a'; ctx.fillRect(o.x - 2, o.y - 10, 4, 4); } }
    else if (o.kind === 'lift') drawProp('prop_lift', o.x, o.y + 6);
    else if (o.kind === 'chain' && !used) { ctx.strokeStyle = '#8d929e'; ctx.lineWidth = 3; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.ellipse(o.x - 12 + k * 8, o.y - 8, 5, 3, 0.6, 0, Math.PI * 2); ctx.stroke(); } ctx.fillStyle = '#8a2a22'; ctx.fillRect(o.x + 16, o.y - 14, 8, 10); }
    else if (o.kind === 'punt') { if (used) return; drawProp('prop_db_boat', o.x, o.y + 6); ctx.fillStyle = '#5a3822'; ctx.fillRect(o.x + 18, o.y - 10, 3, 14); }
    else if (o.kind === 'hstake') { if (used) return; ctx.fillStyle = '#c9a24a'; ctx.fillRect(o.x - 2, o.y - 24, 4, 28); ctx.fillStyle = '#e8ecf2'; ctx.fillRect(o.x - 5, o.y - 30, 10, 7); ctx.fillStyle = '#3a5a9a'; ctx.fillRect(o.x - 5, o.y - 26, 10, 3); }
    else if (o.kind === 'dredgelog') { ctx.fillStyle = '#3a3428'; ctx.fillRect(o.x - 10, o.y - 18, 4, 20); ctx.fillRect(o.x + 6, o.y - 18, 4, 20); ctx.fillStyle = used ? '#4a4438' : '#6a4a2c'; ctx.fillRect(o.x - 12, o.y - 22, 24, 6); ctx.fillStyle = used ? '#9a8e72' : '#efe3b8'; ctx.fillRect(o.x - 8, o.y - 26, 16, 5); }
    else if (o.kind === 'pump') { ctx.fillStyle = '#24324a'; ctx.fillRect(o.x - 14, o.y - 28, 28, 30); ctx.fillStyle = '#3a4a63'; ctx.fillRect(o.x - 11, o.y - 25, 22, 22); ctx.fillStyle = '#5a5e68'; ctx.fillRect(o.x + 10, o.y - 12, 14, 6);
      if (!used) { ctx.fillStyle = `rgba(89, 230, 255, ${0.6 + Math.sin(state.time * 6 + o.x) * 0.3})`; ctx.fillRect(o.x - 5, o.y - 20, 10, 10); if (Math.random() < 0.08) burst(o.x + 24, o.y - 8, '#9fd6ea', 2, { speed: 70, life: 0.4 }); } else { ctx.fillStyle = '#475569'; ctx.fillRect(o.x - 5, o.y - 20, 10, 10); } }
    else if (o.kind === 'house' && !used) { const f = 0.5 + Math.sin(state.time * 3) * 0.3; ctx.fillStyle = `rgba(253, 230, 138, ${f * 0.5})`; ctx.beginPath(); ctx.arc(o.x, o.y - 8, 10, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#6a5a46'; ctx.fillRect(o.x - 8, o.y - 10, 16, 10); ctx.fillStyle = '#c9a24a'; ctx.fillRect(o.x - 2, o.y - 7, 4, 3); }
    else if (o.kind === 'weirbox' && !used) { ctx.fillStyle = '#6a6e70'; ctx.fillRect(o.x - 9, o.y - 12, 18, 12); ctx.fillStyle = '#8a8e90'; ctx.fillRect(o.x - 9, o.y - 12, 18, 3); ctx.fillStyle = '#c9a24a'; ctx.fillRect(o.x - 2, o.y - 8, 4, 3); }
    else if (o.kind === 'relay') { ctx.fillStyle = '#24324a'; ctx.fillRect(o.x - 18, o.y - 34, 36, 36); ctx.fillStyle = '#3a4a63'; ctx.fillRect(o.x - 15, o.y - 31, 30, 30); ctx.fillStyle = used ? '#475569' : '#59e6ff'; ctx.fillRect(o.x - 6, o.y - 24, 12, 14); }
    if (usable) { ctx.font = '900 14px Inter'; ctx.textAlign = 'center'; ctx.fillStyle = '#fde047'; ctx.fillText('✦', o.x, o.y - 34 + Math.sin(state.time * 4 + o.x) * 3); }
    };
    if (o.kind === 'spring') draw(); else upright.push({ y: objKey(o, upright), t: 5, o: draw });
  }

  // Portals
  PORTALS.filter(pt => pt.map === state.mapId).forEach(pt => {
    Atmo.addLight(pt.x, pt.y, pt.r * 3, '120, 200, 255', 0.8);
    const pImg = AssetManager.get('tile_portal');
    if (pImg) ctx.drawImage(pImg, pt.x - pt.r, pt.y - pt.r, pt.r * 2, pt.r * 2);
    else {
      ctx.save(); ctx.translate(pt.x, pt.y); ctx.rotate(state.time * 2.5);
      ctx.strokeStyle = pt.toMap === 'slagborn_hollow' ? '#a855f7' : '#38bdf8'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, 0, pt.r, 0, Math.PI * 1.5); ctx.stroke(); ctx.restore();
      ctx.fillStyle = pt.toMap === 'slagborn_hollow' ? 'rgba(168, 85, 247, 0.28)' : 'rgba(56, 189, 248, 0.25)';
      ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r - 4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#f8fafc'; ctx.font = '700 11px Inter'; ctx.textAlign = 'center';
    ctx.fillText(pt.pill.replace('[E / A] ', '').toUpperCase(), pt.x, pt.y - pt.r - 8);
  });

  drawFx(true);
  if (state.playerCast) drawRunes(getPlayer().x, getPlayer().y, state.playerCast.special === 'hearth' ? '#38bdf8' : CLASS_DEFS[getPlayer().cls].color, state.time);
  for (const e of getMapEnemies()) if (e.alive && e.cast && onCam(e.x, e.y)) drawRunes(e.x, e.y, '#facc15', state.time * 1.4, e.tier === 'boss' ? 34 : 24);

  // Y-Sorted Entities
  const vx0 = state.camera.x - 90, vy0 = state.camera.y - 110, vx1 = state.camera.x + canvas.width + 90, vy1 = state.camera.y + canvas.height + 90;
  const onScreen = o => o.x > vx0 && o.x < vx1 && o.y > vy0 && o.y < vy1;
  drawList.length = 0;
  for (const npc of QUEST_GIVERS) if (npc.map === state.mapId && !(npc.hidden && npc.hidden()) && onScreen(npc)) drawList.push({ y: npc.y, t: 0, o: npc });
  for (const e of getMapEnemies()) if (e.alive && onScreen(e)) drawList.push({ y: e.y, t: 1, o: e });
  for (const m of state.party) drawList.push({ y: m.y, t: 2, o: m });
  for (const w of wfList()) if (onScreen(w)) drawList.push({ y: w.y, t: 4, o: w });
  for (const m of state.party) if (m.pet && onScreen(m.pet)) drawList.push({ y: m.pet.y, t: 6, o: m.pet });
  if (state.mapId === 'shaft_nine') snDrawables(drawList);
  if (state.mapId === 'inn') innDrawables(drawList);
  const trees = TREE_SETS[state.mapId];
  if (trees) for (const t of trees) if (t.x > vx0 - 60 && t.x < vx1 + 60 && t.base > vy0 && t.base < vy1 + 140) drawList.push({ y: t.base - 14, t: 3, o: t });
  if (trees && Atmo.shadeOn()) for (const t of trees) {   // tree shadows go down before anyone stands on them
    if (t.x < vx0 - 160 || t.x > vx1 + 160 || t.base < vy0 - 40 || t.base > vy1 + 60) continue;
    const img = AssetManager.get(treeKey(t)); if (!img) continue;
    const w = img.naturalWidth * t.s, h = img.naturalHeight * t.s; Atmo.dropShadow(ctx, img, Math.round(t.x - w / 2), Math.round(t.base) - 2, w, h);
  }
  if (Atmo.frameOn()) {   // the party carries a little light; fire bolts light the ground they cross
    for (const m of state.party) if (m.hp > 0) Atmo.addLight(m.x, m.y - 6, m.id === state.controlledId ? 130 : 80, '190, 200, 230', m.id === state.controlledId ? 1 : 0.5);
    for (const pr of state.projectiles) if (pr.kind === 'fire') Atmo.addLight(pr.x, pr.y, 90, '255, 150, 70', 0.8);
  }
  for (const d of upright) drawList.push(d);
  drawList.sort((a, b) => a.y - b.y);
  for (const d of drawList) { if (d.t === 5) d.o(); else if (d.t === 6) drawPet(d.o); else if (d.t === 0) drawQuestGiver(d.o); else if (d.t === 1) drawEnemy(d.o); else if (d.t === 3) drawTree(d.o); else if (d.t === 4) drawWayfarer(d.o); else { drawPartyMember(d.o); const o = d.o; atmoUi(() => drawSayBubble(o)); } }
  state.party.forEach(drawSlash); wfList().forEach(drawSlash); drawHitFx();   // effects on top: canopies never hide a swing
  if (atmoQ) { atmoUnpatch(); Atmo.apply(ctx); atmoFlush(); }   // v0.21 the grade, lights and weather, then the readable bits

  if (activeInteract && !isAnyModalOpen()) {
    const px = activeInteract.x, py = activeInteract.y - 58;
    ctx.save(); ctx.font = '800 11px Inter, sans-serif';
    const tw = ctx.measureText(activeInteract.pill).width + 18;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)'; ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 1.5;
    ctx.beginPath(); rrectPath(ctx, px - tw / 2, py - 12, tw, 22, 11); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fef3c7'; ctx.textAlign = 'center'; ctx.fillText(activeInteract.pill, px, py + 3); ctx.restore();
  }

  saDrawFog();   // v0.26.1 the Sunken Archive: rooms you haven't reached stay dark
  drawFx(false);
  ctx.globalCompositeOperation = 'lighter';
  state.projectiles.forEach(pr => {
    if (pr.kind === 'arrow') {
      const dx = pr.dx != null ? pr.dx : 1, dy = pr.dy != null ? pr.dy : 0, tx = pr.x - dx * 18, ty = pr.y - dy * 18;
      ctx.strokeStyle = '#7d5232'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(pr.x, pr.y); ctx.stroke();
      ctx.fillStyle = '#e2e8f0'; ctx.beginPath(); ctx.moveTo(pr.x + dx * 6, pr.y + dy * 6); ctx.lineTo(pr.x - dy * 3, pr.y + dx * 3); ctx.lineTo(pr.x + dy * 3, pr.y - dx * 3); ctx.fill();
      ctx.strokeStyle = pr.isCrit ? '#facc15' : '#a3e635'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(tx - dy * 4, ty + dx * 4); ctx.lineTo(tx + dx * 4, ty + dy * 4); ctx.lineTo(tx + dy * 4, ty - dx * 4); ctx.stroke();
      return;
    }
    const big = pr.kind === 'fire' ? 13 : pr.kind === 'arcane' ? 10 : pr.kind === 'holy' ? 9 : 8;
    ctx.globalAlpha = 0.35; ctx.fillStyle = pr.color; ctx.beginPath(); ctx.arc(pr.x, pr.y, big, 0, Math.PI * 2); ctx.fill();
    if (pr.kind === 'holy' && pr.dx != null) { ctx.globalAlpha = 0.8; ctx.strokeStyle = '#fde047'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(pr.x - pr.dx * 26, pr.y - pr.dy * 26); ctx.lineTo(pr.x, pr.y); ctx.stroke(); }
    ctx.globalAlpha = 1; ctx.fillStyle = pr.color; ctx.beginPath(); ctx.arc(pr.x, pr.y, big * 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(pr.x, pr.y, big * 0.22, 0, Math.PI * 2); ctx.fill();
  });
  for (const pt of state.particles) {
    if (!pt.glow) continue;
    const k = Math.max(0, pt.life / (pt.maxLife || 0.5)), sz = pt.size * (0.5 + k * 0.5);
    ctx.globalAlpha = Math.min(1, k * 1.6); ctx.fillStyle = pt.color; ctx.fillRect(pt.x - sz / 2, pt.y - sz / 2, sz, sz);
  }
  ctx.globalCompositeOperation = 'source-over';
  for (const pt of state.particles) {
    if (pt.glow) continue;
    const k = Math.max(0, pt.life / (pt.maxLife || 0.5)); ctx.globalAlpha = Math.min(1, k * 1.6); ctx.fillStyle = pt.color; ctx.fillRect(pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size);
  }
  ctx.globalAlpha = 1;
  state.floatingTexts.forEach(ft => {
    ctx.globalAlpha = Math.min(1, ft.life / (ft.maxLife * 0.4));
    ctx.font = `800 ${ft.size}px Inter, sans-serif`; ctx.textAlign = 'center';
    ctx.strokeStyle = 'rgba(2, 6, 23, 0.9)'; ctx.lineWidth = 3; ctx.strokeText(ft.text, ft.x, ft.y);
    ctx.fillStyle = ft.color; ctx.fillText(ft.text, ft.x, ft.y);
  });
  ctx.globalAlpha = 1;
  if (devOn('overlay')) drawDevOverlay();
  ctx.restore();
  saDrawHud();
  if (devOn('overlay')) drawDevReadout();

  // Minimap redraws ~8x/sec (and instantly on map change) instead of every frame
  if (state.time - lastMiniT > 0.125 || lastMiniMap !== state.mapId) {
    lastMiniT = state.time; lastMiniMap = state.mapId;
    renderMinimap(miniCtx, miniCanvas.width, miniCanvas.height, false);
  }
}
