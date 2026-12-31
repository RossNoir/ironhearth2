// Project Ironhearth · render/sprites.js: Sprites, props, buildings, swings, lights and trees.
import * as Atmo from '../atmo.js';
import { G } from '../core/g.js';
import { TILE, canvas, ctx } from '../core/canvas.js';
import { state } from '../core/state.js';
import { getMapEnemies } from '../core/helpers.js';
import { wfList } from '../world/wayfarers.js';
import { AssetManager } from '../core/assets.js';

export function drawTree(t) {
  // you (or a party member) behind the leaves: the canopy fades so you never lose your character
  const hw = (t.pine ? (t.big ? 11 : 8) : t.big ? 14 : 11) * t.s, top = t.base - (t.pine ? (t.big ? 38 : 28) : t.big ? 32 : 26) * t.s;
  const hid = state.party.some(m => m.hp > 0 && m.y < t.base - 10 && m.y + 14 > top && Math.abs(m.x - t.x) < hw);
  if (hid) ctx.globalAlpha = 0.45;
  const ok = drawProp(treeKey(t), t.x, t.base, t.s);
  ctx.globalAlpha = 1; if (ok) return;
  ctx.fillStyle = '#451a03'; ctx.fillRect(t.x - 2.5 * t.s, t.base - 9 * t.s, 5 * t.s, 9 * t.s);
  ctx.fillStyle = '#166534'; ctx.beginPath(); ctx.arc(t.x, t.base - 16 * t.s, 10 * t.s, 0, Math.PI * 2); ctx.fill();
}

// ==================== RENDERING (WORLD, MINIMAP, ZONE MAP) ====================
export function drawTiledArea(assetKey, x, y, w, h, fallbackColor, tileSize = 32) {
  const img = AssetManager.get(assetKey);
  if (x > state.camera.x + canvas.width || y > state.camera.y + canvas.height || x + w < state.camera.x || y + h < state.camera.y) return !!img;
  if (!img) { ctx.fillStyle = fallbackColor; ctx.fillRect(x, y, w, h); return false; }
  const startX = Math.max(x, Math.floor(state.camera.x / tileSize) * tileSize);
  const startY = Math.max(y, Math.floor(state.camera.y / tileSize) * tileSize);
  const endX = Math.min(x + w, state.camera.x + canvas.width + tileSize);
  const endY = Math.min(y + h, state.camera.y + canvas.height + tileSize);
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  if (img.naturalWidth === img.naturalHeight && img.naturalWidth >= 128) {
    const cell = img.naturalWidth / 4;
    for (let tx = startX; tx < endX; tx += tileSize) for (let ty = startY; ty < endY; ty += tileSize) {
      const gx = (Math.floor(tx / tileSize) & 3), gy = (Math.floor(ty / tileSize) & 3);
      ctx.drawImage(img, gx * cell, gy * cell, cell, cell, tx, ty, tileSize, tileSize);
    }
  } else {
    const nv = img.naturalWidth >= img.naturalHeight * 1.8 ? Math.round(img.naturalWidth / img.naturalHeight) : 1, fw = img.naturalWidth / nv, fh = img.naturalHeight;
    if (nv === 1) { for (let tx = startX; tx < endX; tx += tileSize) for (let ty = startY; ty < endY; ty += tileSize) ctx.drawImage(img, tx, ty, tileSize, tileSize); }
    else for (let tx = startX; tx < endX; tx += tileSize) for (let ty = startY; ty < endY; ty += tileSize) {
      const v = (((tx / tileSize) * 73856093) ^ ((ty / tileSize) * 19349663)) >>> 0;
      ctx.drawImage(img, (v % nv) * fw, 0, fw, fh, tx, ty, tileSize, tileSize);
    }
  }
  ctx.restore(); return true;
}

// ---- v0.15.1 melee swings: a quick lunge toward the target and a slash arc (party) or strike flash (enemies)
export const SWING_T = 0.26;
export function startSwing(a, t) { if (!a || !t) return; a.swingT = SWING_T; a.swingA = Math.atan2(t.y - a.y, t.x - a.x); if (Math.abs(t.x - a.x) > 2) a.facing = t.x > a.x ? 1 : -1; }
export const swingP = a => a.swingT > 0 ? 1 - a.swingT / SWING_T : -1;   // 0..1 while swinging
export const lunge = a => { const p = swingP(a); if (p < 0) return [0, 0]; const k = Math.sin(p * Math.PI) * 7; return [Math.cos(a.swingA) * k, Math.sin(a.swingA) * k * 0.6]; };
export function tickSwings(dt) {
  state.party.forEach(m => { if (m.swingT > 0) m.swingT -= dt; });
  wfList().forEach(w => { if (w.swingT > 0) w.swingT -= dt; });
  getMapEnemies().forEach(e => { if (e.swingT > 0) e.swingT -= dt; });
  if (state.hitFx) state.hitFx = state.hitFx.filter(h => (h.t -= dt) > 0);
}
export function hitFlash(victim, e) { (state.hitFx || (state.hitFx = [])).push({ x: victim.x, y: victim.y - 8, a: Math.atan2(victim.y - e.y, victim.x - e.x), t: 0.18, big: e.tier !== 'normal' }); }
export function drawSlash(m) {   // white crescent swept across the front of a melee swing
  const p = swingP(m); if (p < 0) return;
  const a = m.swingA, cx = m.x + Math.cos(a) * 6, cy = m.y - 6 + Math.sin(a) * 4, r = 33;
  const a0 = a - 1.25, a1 = a0 + 2.5 * Math.min(1, p * 1.7), fade = 1 - Math.max(0, p - 0.45) / 0.55;
  ctx.save(); ctx.lineCap = 'round';
  ctx.strokeStyle = `rgba(15, 23, 42, ${0.35 * fade})`; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(cx, cy, r, a0, a1); ctx.stroke();   // dark rim so it reads on grass and snow
  ctx.strokeStyle = `rgba(255, 255, 255, ${0.95 * fade})`; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(cx, cy, r, a0, a1); ctx.stroke();
  ctx.strokeStyle = `rgba(186, 230, 253, ${0.7 * fade})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, r - 7, a0 + 0.25, a1); ctx.stroke();
  ctx.fillStyle = `rgba(255, 255, 255, ${fade})`; ctx.beginPath(); ctx.arc(cx + Math.cos(a1) * r, cy + Math.sin(a1) * r, 3.5, 0, Math.PI * 2); ctx.fill();   // the blade's leading edge
  ctx.restore();
}
export function drawHitFx() {
  if (!state.hitFx) return;
  ctx.save(); ctx.lineCap = 'round';
  state.hitFx.forEach(h => {   // three short claw/strike lines across the victim
    const k = h.t / 0.18, L = h.big ? 16 : 11; ctx.strokeStyle = `rgba(254, 226, 226, ${k})`; ctx.lineWidth = h.big ? 3 : 2;
    const px = -Math.sin(h.a), py = Math.cos(h.a);
    for (let i = -1; i <= 1; i++) { const ox = px * i * 6, oy = py * i * 6; ctx.beginPath(); ctx.moveTo(h.x + ox - Math.cos(h.a + 0.5) * L, h.y + oy - Math.sin(h.a + 0.5) * L); ctx.lineTo(h.x + ox + Math.cos(h.a + 0.5) * L, h.y + oy + Math.sin(h.a + 0.5) * L); ctx.stroke(); }
  });
  ctx.restore();
}

// Sprite strips: 1 frame, 2 frames (walk), or 3+ frames (frame 3 = attack pose, shown during a swing). Frames are square.
// v0.23.4 hero sheets (scripts/art/gen_heroes.py): 10 frames: 0-1 idle, 2-5 walk, 6-7 attack (wind-up, strike), 8-9 cast
export const HERO_FRAMES = 10;
export const isHeroSheet = img => !!img && (img.naturalWidth || img.width) >= (img.naturalHeight || img.height) * (HERO_FRAMES - 0.5);
// 16-bit art (docs/art/STYLE16.md): sheets listed in src/data/art16.json have 32px frames (rares 40, bosses 48), carry their own outline,
// and are drawn at exactly 2x with the feet where the old art's were. AssetManager marks them (img.art16); everything else is older art.
const infoCache = new WeakMap();
export function sheet16(img) {   // { fw, fh, n, top } in art pixels, or null for the older art. top = empty rows above the head in frame 0
  if (!img || !img.art16) return null;
  let s = infoCache.get(img); if (s) return s;
  const iw = img.naturalWidth || img.width, fh = img.naturalHeight || img.height, n = Math.max(1, Math.round(iw / fh)), fw = Math.floor(iw / n);
  let top = 4;
  try {
    const cv = document.createElement('canvas'); cv.width = fw; cv.height = fh;
    const g = cv.getContext('2d'); g.drawImage(img, 0, 0, fw, fh, 0, 0, fw, fh);
    const d = g.getImageData(0, 0, fw, fh).data;
    for (let i = 3; i < d.length; i += 4) if (d[i] > 0) { top = Math.floor((i >> 2) / fw); break; }
  } catch (_) { /* tainted canvas (file://) */ }
  s = { fw, fh, n, top }; infoCache.set(img, s); return s;
}
// Hi-res characters: 64px frames (bosses up to 96) are drawn at their own size, one art pixel to one game pixel, standing where the
// old 48px art stood. The dark outline and a little extra brightness are added here, once per sheet, so the art itself has neither.
const HI_MIN = 64, HI_MAX = 96, OUTLINE = [20, 14, 26], BRIGHT = 1.15;
const hiCache = new WeakMap();
export function hiSheet(img) {   // { img, fw, fh, n, top } with a 1px border round every frame, or null for the older art
  const iw = img && (img.naturalWidth || img.width), ih = img && (img.naturalHeight || img.height);
  if (!ih || ih < HI_MIN || ih > HI_MAX || img.art16) return null;
  let h = hiCache.get(img); if (h) return h;
  const n = Math.max(1, Math.round(iw / ih)), sw = Math.floor(iw / n), fw = sw + 2, fh = ih + 2, W = fw * n;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = fh;
  const g = cv.getContext('2d'); for (let i = 0; i < n; i++) g.drawImage(img, i * sw, 0, sw, ih, i * fw + 1, 1, sw, ih);
  let top = 4;
  try {
    const data = g.getImageData(0, 0, W, fh), d = data.data, solid = new Uint8Array(W * fh);
    for (let i = 0; i < solid.length; i++) if (d[i * 4 + 3] > 0) { solid[i] = 1; for (let k = 0; k < 3; k++) d[i * 4 + k] = Math.min(255, d[i * 4 + k] * BRIGHT); }
    for (let y = 0; y < fh; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x, c = x % fw; if (solid[i]) continue;
      if ((c > 0 && solid[i - 1]) || (c < fw - 1 && solid[i + 1]) || (y > 0 && solid[i - W]) || (y < fh - 1 && solid[i + W])) { d[i * 4] = OUTLINE[0]; d[i * 4 + 1] = OUTLINE[1]; d[i * 4 + 2] = OUTLINE[2]; d[i * 4 + 3] = 255; }
    }
    g.putImageData(data, 0, 0);
    find: for (let y = 0; y < fh; y++) for (let x = 0; x < fw; x++) if (solid[y * W + x]) { top = y - 1; break find; }
  } catch (_) { /* tainted canvas (file://): plain art, no outline */ }
  h = { img: cv, fw, fh, n, top }; hiCache.set(img, h); return h;
}
// how far a character's head rises above where the old art's did (names, bars and markers move up by this)
export function headLift(asset, size = 48) {
  const img = typeof asset === 'string' ? AssetManager.get(asset) : asset, s = sheet16(img), h = s ? null : hiSheet(img);
  if (s) return Math.max(0, (s.fh - s.top) * 2 - (size - 3));
  return h ? Math.max(0, h.fh - 2 - h.top - (size - 3)) : 0;
}
// head-and-shoulders portrait for menus (the older art shows the whole figure)
export function drawFace(c, img, w, h) {
  const a = sheet16(img), s = a ? null : hiSheet(img);
  if (a) { c.drawImage(img, Math.round((a.fw - 20) / 2), Math.max(0, a.top - 1), 20, 20, 0, 0, w, h); return; }
  if (s) { c.drawImage(s.img, Math.round((s.fw - 40) / 2), Math.max(0, s.top - 2), 40, 40, 0, 0, w, h); return; }
  const fh = img.naturalHeight || img.height; c.drawImage(img, 0, 0, fh, fh, 0, 0, w, h);
}
export function drawSpriteOrFallback(assetKey, x, y, drawW, drawH, facing, animPhase, fallbackFn, attacking = false, frame = null) {
  const img = typeof assetKey === 'string' ? AssetManager.get(assetKey) : assetKey;
  if (!img) { fallbackFn(); return; }
  const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
  const frames = iw >= ih * 1.8 ? Math.max(2, Math.round(iw / ih)) : 1;
  const frameW = Math.floor(iw / frames);
  const frameIdx = frames >= HERO_FRAMES ? (frame != null ? frame : attacking ? 7 : Math.floor(animPhase) % 2)
    : attacking && frames >= 3 ? 2 : frames >= 2 ? (Math.floor(animPhase) % 2) : 0;
  ctx.save(); ctx.translate(Math.round(x), Math.round(y));
  if (facing < 0) ctx.scale(-1, 1);
  const s = sheet16(img), hi = s ? null : hiSheet(img);
  if (s) ctx.drawImage(img, frameIdx * s.fw, 0, s.fw, s.fh, -s.fw, Math.round(drawH / 2) - s.fh * 2, s.fw * 2, s.fh * 2);
  else if (hi) ctx.drawImage(hi.img, frameIdx * hi.fw, 0, hi.fw, hi.fh, -hi.fw / 2, drawH / 2 - hi.fh + 1, hi.fw, hi.fh);
  else ctx.drawImage(img, frameIdx * frameW, 0, frameW, ih, -drawW / 2, -drawH / 2, drawW, drawH);
  ctx.restore();
}

// ---- v0.21 Atmosphere hooks: props cast sun shadows while the terrain pass draws them; lamps and fires add light
// light: [height up the sprite (0-1), reach at 2x, "r, g, b", strength, flickers]
export const PROP_LIGHT = {
  prop_lamp: [0.85, 130, '255, 196, 130', 1], prop_minelamp: [0.8, 110, '255, 190, 110', 1, true], prop_smelter: [0.3, 150, '255, 140, 60', 1, true],
  prop_aq_lamptower: [0.87, 180, '207, 232, 255', 1], prop_tv_forge: [0.4, 140, '255, 140, 60', 1, true], prop_tv_lamprack: [0.7, 100, '255, 196, 130', 0.8, true],
  prop_av_lamp: [0.85, 120, '255, 206, 120', 1, true], prop_av_lens: [0.88, 110, '184, 154, 216', 0.9], prop_av_conduit: [0.85, 80, '89, 230, 255', 0.8],
  prop_healshrine: [0.5, 120, '110, 231, 183', 0.8], prop_glowshroom: [0.5, 70, '190, 242, 100', 0.7], prop_signalbox: [0.75, 70, '255, 190, 110', 0.7],
};
export const NO_SHADE = new Set(['prop_inn_rug', 'prop_tv_herbbed', 'prop_tv_herbbed_b', 'prop_glowshroom', 'prop_cavemouth', 'prop_liftplat', 'prop_chute', 'prop_bones', 'prop_av_seep', 'prop_av_stairs']);
// lit windows after dark: [reach, "r, g, b", strength, share of these buildings lit, flickers]
export const BLD_LIGHT = {};
['prop_tavern', 'prop_vale_inn', 'prop_bh_inn', 'prop_aq_inn', 'prop_canteen', 'prop_lodge'].forEach(k => { BLD_LIGHT[k] = [150, '255, 196, 120', 1, 1]; });
['prop_store', 'prop_bh_store', 'prop_aq_store', 'prop_apothecary', 'prop_tv_workshop', 'prop_tv_hall', 'prop_bh_hall', 'prop_aq_command', 'prop_st_office', 'prop_tv_cottage', 'prop_cabin', 'prop_mill'].forEach(k => { BLD_LIGHT[k] = [120, '255, 200, 130', 0.85, 1]; });
['prop_house_0', 'prop_house_1', 'prop_house_2', 'prop_bh_house_0', 'prop_bh_house_1', 'prop_st_bunk'].forEach(k => { BLD_LIGHT[k] = [100, '255, 200, 130', 0.8, 0.65]; });
BLD_LIGHT.prop_forge = [170, '255, 140, 60', 1, 1, true];
// v0.21.1 chimney tops (share of the building's width, height) for daytime smoke
export const CHIMNEY = { prop_house_0: [0.81, 0.06], prop_house_1: [0.81, 0.06], prop_house_2: [0.81, 0.06], prop_tavern: [0.82, 0.04], prop_forge: [0.8, 0.05],
  prop_tv_cottage: [0.77, 0.03], prop_vale_inn: [0.83, 0.03], prop_tv_hall: [0.84, 0.03], prop_cabin: [0.77, 0.04], prop_lodge: [0.85, 0.03], prop_tv_workshop: [0.8, 0.03],
  prop_bh_house_0: [0.78, 0.03], prop_bh_house_1: [0.22, 0.03], prop_bh_inn: [0.8, 0.03], prop_canteen: [0.82, 0.03], prop_st_bunk: [0.86, 0.04], prop_aq_inn: [0.89, 0.03] };
export const ATMO_MAPS = new Set(['ironhearth', 'hearthgate', 'whispering_woods', 'thornmere', 'anvil_reaches', 'ashen_quarry', 'drowned_basin']);
G.atmoTerrain = false;   // true only while renderMapTerrain runs: props drawn then cast inline shadows
export const treeKey = t => (t.pine ? (t.snow && t.big ? 'prop_pine_snow' : t.big ? 'prop_pine_l' : 'prop_pine_s') : t.big ? 'prop_tree_l' : 'prop_tree_s');

// v0.27.11 depth: while the terrain pass runs, G.depthQ collects everything that stands up (props, buildings, posts) so render() can
// sort it with the characters. Shadows and lights still go down at once. The keys below lie flat or are walked through, so they stay ground.
export const FLAT = new Set(['prop_inn_rug', 'prop_cavemouth', 'prop_liftplat', 'prop_chute', 'prop_bones', 'prop_av_seep', 'prop_av_stairs', 'prop_sa_grate', 'prop_db_archive', 'prop_db_campfire',
  'prop_av_sealdoor', 'prop_av_sealdoor_open', 'prop_tv_herbbed', 'prop_tv_herbbed_b', 'prop_ropecoil', 'prop_db_breach', 'prop_sa_ladder']);
G.depthQ = null;
let lastProp = null;   // the queued prop that glows and lamps drawn right after it belong to
export const depthKey = bottom => bottom - 16;   // an actor's y is 14 above its feet
export function later(bottom, fn) { if (G.depthQ) G.depthQ.push({ y: depthKey(bottom), t: 5, o: fn }); else fn(); }
export function withProp(fn) { if (G.depthQ && lastProp) (lastProp.after || (lastProp.after = [])).push(fn); else fn(); }
export const overProp = (x, y) => !!(G.depthQ && lastProp && x >= lastProp.x && x <= lastProp.x + lastProp.w && y >= lastProp.top - 12 && y <= lastProp.top + lastProp.h);
// anything tall fades while you or a party member stand behind it
export const hides = (x, top, w, h, key) => h > 44 && state.party.some(m => m.hp > 0 && m.y < key && m.y + 4 > top && m.x > x + 2 && m.x < x + w - 2);
function queueImg(img, x, top, w, h) {
  const d = { y: depthKey(top + h), t: 5, x, top, w, h, after: null };
  d.o = () => { ctx.globalAlpha = hides(x, top, w, h, d.y) ? 0.45 : 1; ctx.drawImage(img, x, top, w, h); ctx.globalAlpha = 1; if (d.after) for (const f of d.after) f(); };
  G.depthQ.push(d); lastProp = d; return d;
}

export function drawProp(key, cx, bottomY, scale = 2) {
  const img = AssetManager.get(key); if (!img) return false;
  const w = img.naturalWidth * scale, h = img.naturalHeight * scale;
  if (G.atmoTerrain && !NO_SHADE.has(key) && Atmo.shadeOn() && onCam(cx, bottomY, w + h)) Atmo.dropShadow(ctx, img, Math.round(cx - w / 2), Math.round(bottomY) - 2, w, h);
  const L = PROP_LIGHT[key]; if (L) Atmo.addLight(cx, bottomY - h * L[0], L[1] * scale / 2, L[2], L[3], L[4]);
  if (key === 'prop_smelter' || key === 'prop_tv_forge') Atmo.addSparks(cx, bottomY - h * 0.45);
  if (G.depthQ && !FLAT.has(key)) { lastProp = null; if (onCam(cx, bottomY - h / 2, Math.max(w, h) / 2 + 20)) queueImg(img, Math.round(cx - w / 2), Math.round(bottomY - h), w, h); return true; }
  lastProp = null; ctx.drawImage(img, Math.round(cx - w / 2), Math.round(bottomY - h), w, h); return true;
}

// v0.27.12 one frame of a horizontal strip, standing on bottomY
export function drawFrame(key, frame, count, cx, bottomY, scale = 2) {
  const img = AssetManager.get(key); if (!img) return false;
  const fw = Math.floor(img.naturalWidth / count), h = img.naturalHeight;
  ctx.drawImage(img, (frame % count) * fw, 0, fw, h, Math.round(cx - fw * scale / 2), Math.round(bottomY - h * scale), fw * scale, h * scale); return true;
}
export function drawFlame(x, bottomY, small) {   // sorts with the characters, like any other upright thing
  if (!onCam(x, bottomY)) return;
  later(bottomY + 8, () => { if (!drawFrame(small ? 'prop_flame_s' : 'prop_flame', Math.floor(state.time * 8 + x), 4, x, bottomY)) { ctx.font = '20px Inter'; ctx.textAlign = 'center'; ctx.fillText('🔥', x, bottomY); } });
}

export const T2 = r => [r.x1 * TILE, r.y1 * TILE, (r.x2 - r.x1) * TILE, (r.y2 - r.y1) * TILE];
export function drawBuilding(b) {
  if (b.x > state.camera.x + canvas.width || b.x + b.w < state.camera.x || b.y > state.camera.y + canvas.height || b.y + b.h < state.camera.y - 24) return;
  const img = AssetManager.get(b.key);
  if (img && G.atmoTerrain) Atmo.dropShadow(ctx, img, b.x, b.y + b.h - 4, b.w, b.h);
  if (CHIMNEY[b.key]) Atmo.addSmoke(b.x + b.w * CHIMNEY[b.key][0], b.y + b.h * CHIMNEY[b.key][1]);
  if (b.key === 'prop_forge') Atmo.addSparks(b.x + b.w * 0.5, b.y + b.h * 0.72);
  const BL = BLD_LIGHT[b.key];
  if (BL && (BL[3] >= 1 || ((b.x * 7 + b.y * 13) % 100) / 100 < BL[3])) Atmo.addLight(b.x + b.w / 2, b.y + b.h * 0.75, BL[0], BL[1], BL[2], BL[4]);
  if (img && G.depthQ) queueImg(img, b.x, b.y, b.w, b.h);
  else if (img) ctx.drawImage(img, b.x, b.y, b.w, b.h);
  else { ctx.fillStyle = '#3b2a20'; ctx.fillRect(b.x, b.y, b.w, b.h); ctx.strokeStyle = '#a16207'; ctx.lineWidth = 2; ctx.strokeRect(b.x, b.y, b.w, b.h); }
  if (b.label) {
    ctx.font = '800 10px Inter'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(2, 6, 23, 0.85)';
    ctx.strokeText(b.label, b.x + b.w / 2, b.y - 5); ctx.fillStyle = b.color || '#fde68a'; ctx.fillText(b.label, b.x + b.w / 2, b.y - 5);
  }
}
export const onCam = (x, y, pad = 60) => x > state.camera.x - pad && x < state.camera.x + canvas.width + pad && y > state.camera.y - pad && y < state.camera.y + canvas.height + pad;
