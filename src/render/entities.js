// Project Ironhearth · render/entities.js: NPCs, party members, enemies and wading.
import * as Atmo from '../atmo.js';
import { lookSprite } from '../recolor.js';
import { heroKey } from '../races.js';
import { ctx } from '../core/canvas.js';
import { state } from '../core/state.js';
import { CLASS_DEFS } from '../data/classes.js';
import { getNpcQuestStatus } from '../quests/engine.js';
import { burst } from './fx.js';
import { wading } from '../world/movement.js';
import { drawProp, drawSpriteOrFallback, headLift, sheet16, isHeroSheet, lunge, swingP } from './sprites.js';
import { drawAuger } from './interiors.js';
import { atmoUi } from './render.js';
import { AssetManager } from '../core/assets.js';

export function drawWayshrineObj(x, y, unlocked) {
  Atmo.addLight(x, y - 6, unlocked ? 110 : 60, '150, 190, 255', unlocked ? 1 : 0.4);
  Atmo.groundGlow(ctx, x, y + 8, unlocked ? 46 : 30, unlocked ? '70, 180, 255' : '120, 140, 165', unlocked ? 0.62 + Math.sin(state.time * 1.8) * 0.12 : 0.22);
  ctx.textAlign = 'center';
  if (!drawProp('prop_wayshrine', x, y + 18)) { ctx.font = '18px Inter'; ctx.fillText('🏮', x, y + 6); }
  ctx.fillStyle = unlocked ? '#7dd3fc' : '#94a3b8'; ctx.font = '700 9px Inter';
  ctx.fillText(unlocked ? 'WAYSHRINE' : 'LOCKED WAYSHRINE', x, y - 20);
}

export function drawQuestGiver(npc) {
  const bob = Math.sin(state.time * 3.2 + npc.x) * 2.5;
  ctx.strokeStyle = npc.color; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.ellipse(npc.x, npc.y + 15, 17, 8, 0, 0, Math.PI * 2); ctx.stroke();
  drawSpriteOrFallback(npc.assetKey, npc.x, npc.y - 4, 48, 48, 1, state.time * 2, () => {
    if (npc.kind === 'board') {
      ctx.fillStyle = '#78350f'; ctx.fillRect(npc.x - 16, npc.y - 18, 32, 24);
      ctx.strokeStyle = '#d97706'; ctx.lineWidth = 2; ctx.strokeRect(npc.x - 16, npc.y - 18, 32, 24);
      ctx.fillStyle = '#fef3c7'; ctx.fillRect(npc.x - 11, npc.y - 13, 8, 10); ctx.fillRect(npc.x + 2, npc.y - 11, 9, 10);
    } else {
      ctx.fillStyle = npc.accent; ctx.fillRect(npc.x - 11, npc.y - 12, 22, 22);
      ctx.fillStyle = npc.color;  ctx.fillRect(npc.x - 9, npc.y - 10, 18, 16);
      ctx.fillStyle = '#fde68a';  ctx.fillRect(npc.x - 7, npc.y - 22, 14, 11);
    }
  });
  ctx.fillStyle = '#fef08a'; ctx.font = '700 10px Inter'; ctx.textAlign = 'center';
  ctx.fillText(npc.name, npc.x, npc.y + 29);

  const st = getNpcQuestStatus(npc.id);
  if (st.marker) {
    const my = npc.y - 36 - headLift(npc.assetKey) + bob * 1.5;
    ctx.save(); ctx.font = '900 22px Inter, sans-serif'; ctx.textAlign = 'center';
    ctx.strokeStyle = '#020617'; ctx.lineWidth = 5; ctx.strokeText(st.marker, npc.x, my);
    ctx.fillStyle = st.color; ctx.fillText(st.marker, npc.x, my); ctx.restore();
  }
}

// v0.23.2: draw(fn) with everything below the waterline cut away, then a ripple ring where the body meets the water
export function inWater(x, waterY, rx, fn, ring = true) {
  ctx.save(); ctx.beginPath(); ctx.rect(x - 200, waterY - 400, 400, 400); ctx.clip(); fn(); ctx.restore();
  const t = state.time, k = (t * 1.3 + x * 0.01) % 1;
  if (ring) { ctx.strokeStyle = 'rgba(224, 242, 254, 0.75)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(x, waterY, rx, rx * 0.3, 0, 0, Math.PI * 2); ctx.stroke(); }
  ctx.strokeStyle = `rgba(224, 242, 254, ${0.45 * (1 - k)})`; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(x, waterY, rx * (1 + k * 0.7), rx * 0.3 * (1 + k * 0.7), 0, 0, Math.PI * 2); ctx.stroke();
}
// v0.23.4: which of the 10 hero frames to show. Walking steps by distance covered (so the feet keep pace at any speed),
// standing breathes, attacks wind up then strike, ranged shots and spells flash their pose, a cast-bar cast holds the cast pose.
const STRIDE = 20;   // px of travel per walk frame
export function heroFrame(m) {
  const t = state.time;
  if (m.hp <= 0) return 0;
  if (m.id === state.controlledId && state.playerCast) return 8 + (Math.floor(t * 4) % 2);
  const p = swingP(m);
  if (p >= 0) return m.cls === 'ranger' || p >= 0.35 ? 7 : 6;   // the Ranger's frame 6 is the bow draw, so up close it just cuts
  if (t < (m.shotUntil || 0)) return m.cls === 'ranger' ? 6 : 7;
  if (t < (m.castUntil || 0)) return m.castUntil - t > 0.17 ? 8 : 9;
  if (t - (m._movedT == null ? -9 : m._movedT) < 0.12) return 2 + (Math.floor((m._stride || 0) / STRIDE) % 4);
  if (m._seed == null) { let h = 0; const id = String(m.id || m.name || ''); for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) % 997; m._seed = h / 498; }   // per character, no RNG
  return Math.floor(t * 1.6 + m._seed) % 2;
}
// distance walked since the last frame drawn (party, hires and wayfarers all move differently, so measure it here)
function trackStride(m) {
  const dx = m.x - (m._lx == null ? m.x : m._lx), dy = m.y - (m._ly == null ? m.y : m._ly), d = Math.sqrt(dx * dx + dy * dy);
  m._lx = m.x; m._ly = m.y;
  if (d > 0.2 && d < 40) { m._stride = (m._stride || 0) + d; m._movedT = state.time; }
}
export function drawPartyMember(m) {
  trackStride(m);
  const img = m.look ? lookSprite(AssetManager.get(heroKey(m.cls, m.look)) || AssetManager.get(`sprite_${m.cls}`), m.cls, m.look) : AssetManager.get(`sprite_${m.cls}`);
  const hero = isHeroSheet(img);   // the new sheets carry their own bounce; older 2-frame art still gets the code bob
  const def = CLASS_DEFS[m.cls], isPlayer = m.id === state.controlledId, bob = hero ? 0 : Math.sin(m.animPhase * 1.5) * 2, wet = wading(m), lift = m._lift = headLift(img);
  ctx.strokeStyle = isPlayer ? '#ffffff' : def.color; ctx.lineWidth = isPlayer ? 2.5 : 1.5;
  ctx.beginPath(); ctx.ellipse(m.x, wet ? m.y + 6 : m.y + 14, 16, wet ? 5 : 8, 0, 0, Math.PI * 2); ctx.stroke();   // wading: the ring sits on the water
  if (m.buffs.aegis > 0 || m.buffs.shield > 0) {
    const col = m.buffs.aegis > 0 ? '96, 165, 250' : '192, 132, 252', pulse = 0.5 + Math.sin(state.time * 5) * 0.15;
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = `rgba(${col}, ${0.12 * pulse + 0.05})`; const by = m.y - 4 - lift / 2, br = 27 + lift * 0.5; ctx.beginPath(); ctx.arc(m.x, by, br, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = `rgba(${col}, ${0.55 + pulse * 0.3})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(m.x, by, br, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)'; ctx.beginPath(); ctx.arc(m.x - 9, by - br * 0.42, 4, 0, Math.PI * 2); ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
  }
  const [lx, ly] = lunge(m), hid = (m.id === 'main' && state.stealth) || m.smokeT > 0;
  if (hid) {
    const pl = 0.5 + Math.sin(state.time * 4) * 0.2;
    ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(196, 181, 253, ${0.35 * pl})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(m.x, m.y - 4 - lift / 2, 18 + lift * 0.25, 26 + lift / 2, 0, 0, Math.PI * 2); ctx.stroke(); ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 0.38;
  }
  const body = () => drawSpriteOrFallback(img || `sprite_${m.cls}`, m.x + lx, m.y - 4 + bob + ly, 48, 48, m.facing, m.animPhase, () => {
    ctx.fillStyle = m.hp <= 0 ? '#475569' : def.color; ctx.fillRect(m.x - 10 + lx, m.y - 12 + bob + ly, 20, 20);
    ctx.fillStyle = '#fde68a'; ctx.fillRect(m.x - 7 + lx, m.y - 22 + bob + ly, 14, 11);
    ctx.fillStyle = '#0f172a'; ctx.fillRect(m.x + lx + (m.facing > 0 ? 1 : -5), m.y - 18 + bob + ly, 3, 3);
  }, swingP(m) >= 0, hero ? heroFrame(m) : null);
  if (wet) inWater(m.x + lx, m.y + 6, 15, body, false); else body();
  ctx.globalAlpha = 1;
  if (m.hold) { ctx.fillStyle = '#c4b5fd'; ctx.font = '700 9px Inter'; ctx.textAlign = 'center'; ctx.fillText('⏸ holding', m.x, m.y + 30); }

  if (m.hp <= 0) { ctx.globalAlpha = 0.7; ctx.font = '16px Inter'; ctx.textAlign = 'center'; ctx.fillText('💀', m.x, m.y - 30 - lift - (lift ? 12 : 0)); ctx.globalAlpha = 1; }
  ctx.fillStyle = isPlayer ? '#ffffff' : '#cbd5e1'; ctx.font = '700 10px Inter'; ctx.textAlign = 'center';
  ctx.fillText(m.name, m.x, m.y - 28 - lift);
}

// 16-bit creatures have 6 frames: 0-1 idle, 2-5 walk. Older 2-frame art gets null and alternates as before.
export function creatureFrame(e, key = e.spriteKey) {   // enemies and the Ranger's pets
  const s = sheet16(AssetManager.get(key)); if (!s || s.n !== 6) return null;
  trackStride(e);
  if (swingP(e) >= 0) return 2;   // legs stretched in the lunge
  if (state.time - (e._movedT == null ? -9 : e._movedT) < 0.12) return 2 + (Math.floor(e._stride / (STRIDE * 0.7)) % 4);
  return Math.floor(e.animPhase * 0.6) % 2;
}
export function drawEnemy(e) {
  if (e.kind === 'auger' || e.kind === 'avstandard') { drawAuger(e); return; }   // v0.24 the Standard is a machine too
  if (e.dormant) ctx.globalAlpha = 0.75;
  const isTarget = e.id === state.targetEnemyId;
  const radius = e.tier === 'boss' ? 28 : e.tier === 'rare' ? 21 : e.elite ? 18 : 15;
  const drawSize = e.tier === 'boss' ? 72 : e.tier === 'rare' ? 56 : e.elite ? 54 : 48;
  const dispColor = e.disposition === 'neutral' && !e.inCombat ? '#facc15' : '#ef4444';

  if (isTarget) {
    ctx.strokeStyle = dispColor; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(e.x, e.y + radius * 0.65, radius + 8, radius * 0.48, 0, 0, Math.PI * 2); ctx.stroke();
  }
  if (e.elite && e.alive) { ctx.strokeStyle = 'rgba(251, 191, 36, 0.85)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(e.x, e.y + radius * 0.65, radius + 5, radius * 0.42, 0, 0, Math.PI * 2); ctx.stroke(); }   // v0.27.8 elite ring
  const [elx, ely] = lunge(e), lift = headLift(e.spriteKey, drawSize);
  const body = () => drawSpriteOrFallback(e.spriteKey, e.x + elx, e.y - 2 + ely, drawSize, drawSize, e.facing, e.animPhase, () => {
    ctx.fillStyle = e.tier === 'boss' ? '#991b1b' : e.tier === 'rare' ? '#6b21a8' : e.kind === 'wolf' ? '#64748b' : e.kind === 'boar' ? '#78350f' : e.kind === 'surveyor' ? '#1d4ed8' : '#b91c1c';
    ctx.fillRect(e.x - radius, e.y - radius, radius * 2, radius * 1.8);
    if (e.tier !== 'normal') { ctx.strokeStyle = e.tier === 'boss' ? '#f59e0b' : '#cbd5e1'; ctx.lineWidth = 2.5; ctx.strokeRect(e.x - radius, e.y - radius, radius * 2, radius * 1.8); }
  }, false, creatureFrame(e));
  if (e.alive && wading(e)) inWater(e.x + elx, e.y - 2 + drawSize * 0.5 - drawSize * 0.3, radius, body); else body();
  if (e.slowTimer > 0 || e.burnTimer > 0) {
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.28 + Math.sin(state.time * 6) * 0.06;
    ctx.fillStyle = e.slowTimer > 0 ? '#7dd3fc' : '#f97316'; ctx.beginPath(); ctx.ellipse(e.x, e.y - 2 - lift / 2, drawSize * 0.36 + lift * 0.25, drawSize * 0.42 + lift / 2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    if (e.burnTimer > 0 && Math.random() < 0.3) burst(e.x + (Math.random() - 0.5) * 20, e.y - 10, '#fb923c', 1, { angle: -Math.PI / 2, spread: 0.6, speed: 40, life: 0.4 });
  }
  atmoUi(() => enemyBars(e, radius, lift));
  if (e.dormant) ctx.globalAlpha = 1;
}
export function enemyBars(e, radius, lift = 0) {
  const top = e.y - radius - lift, bw = radius * 2.4, dispColor = e.disposition === 'neutral' && !e.inCombat ? '#facc15' : '#ef4444';
  ctx.fillStyle = '#0f172a'; ctx.fillRect(e.x - bw / 2, top - 14, bw, 6);
  ctx.fillStyle = dispColor; ctx.fillRect(e.x - bw / 2, top - 14, bw * Math.max(0, e.hp / e.maxHp), 6);
  if (e.elite) { ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 1.5; ctx.strokeRect(e.x - bw / 2 - 1, top - 15, bw + 2, 8); }
  if (e.ward > 0) { const w = Math.min(1, e.ward / (e.maxHp * 0.2)); ctx.fillStyle = 'rgba(224, 242, 254, 0.9)'; ctx.fillRect(e.x - bw / 2, top - 14, bw * w, 3); }
  if (e.cast) {
    ctx.fillStyle = '#facc15'; ctx.font = '800 11px Inter'; ctx.textAlign = 'center';
    ctx.fillText(`⚡ ${e.cast.name}`, e.x, top - 20);
  }
  if (e.dormant) { ctx.globalAlpha = 1; ctx.fillStyle = '#e2e8f0'; ctx.font = 'italic 700 10px Inter'; ctx.textAlign = 'center'; ctx.fillText('watching', e.x, top - 22); }
}

// Rounded-rect path that works on old Android WebViews (ctx.roundRect needs Chrome 99+)
export function rrectPath(c, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
