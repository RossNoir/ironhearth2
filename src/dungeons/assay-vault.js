// Project Ironhearth · dungeons/assay-vault.js: The Assay Vault (v0.24): the four seal-keepers, the Standard, the sludge seeps.
// Each seal-keeper has one mechanic of its own; the Standard borrows all four, one per quarter of its health.
//   Rusk (Deepvein): blast charges on and around you; below half they chain.
//   Varn (Meridian): the Switchyard's three conduit lanes go live one after another; below half, two at a time. Tenders speed them up.
//   Ithrel (Lumen): a lens beam sweeps the room from where Ithrel stands. Hug Ithrel and it passes over you. Below half it splits.
//   Sayle (Compact): rifle volleys down lines; "High noon" calls two Wardens in. Below half the volleys fan out.
import * as Sfx from '../sfx.js';
import { G } from '../core/g.js';
import { TILE, ctx } from '../core/canvas.js';
import { state } from '../core/state.js';
import { dgState } from './dungeon-state.js';
import { AV, AV_WINGS } from '../world/maps.js';
import { enemiesByMap, indexEnemies, spawnText } from '../core/helpers.js';
import { rnd } from '../party/party.js';
import { makeEnemy } from '../world/spawn.js';
import { burst, ring, shake } from '../render/fx.js';
import { damagePartyMember } from '../world/movement.js';
import { partyAlive, resolveTelegraph, tgPush, yell } from './dungeons.js';
import { DUNGEON_DEFS } from './defs.js';

export const AV_NAMES = {
  avtally: 'Deepvein Tallyman', avblaster: 'Deepvein Vault Blaster', avlines: 'Meridian Linesman', avtender: 'Meridian Conduit Tender',
  avcellwright: 'Lumen Cellwright', avbinder: 'Lumen Lightbinder', avwarden: 'Halcyon Vault Warden', rifleman: 'Halcyon Rifleman', avsludge: 'Sludge-Touched'
};
const T = TILE;
const roomOf = e => AV.walk.find(r => e.homeX >= r.x1 * T && e.homeX <= r.x2 * T && e.homeY >= r.y1 * T && e.homeY <= r.y2 * T) || AV.rooms.inner;
const inRoom = (r, x, y, pad = 40) => ({ x: Math.max(r.x1 * T + pad, Math.min(r.x2 * T - pad, x)), y: Math.max(r.y1 * T + pad, Math.min(r.y2 * T - pad, y)) });
// how far a line from (x, y) at angle a runs before it meets the room's edge
function toEdge(r, x, y, a, max = 640) {
  const ux = Math.cos(a), uy = Math.sin(a); let L = max;
  if (ux > 0.001) L = Math.min(L, (r.x2 * T - x) / ux); else if (ux < -0.001) L = Math.min(L, (r.x1 * T - x) / ux);
  if (uy > 0.001) L = Math.min(L, (r.y2 * T - y) / uy); else if (uy < -0.001) L = Math.min(L, (r.y1 * T - y) / uy);
  return Math.max(60, L);
}

// adds the seal-keepers call in: they come in at the room's corners, already angry
export function avSpawnAdds(boss, kind, n) {
  const D = DUNGEON_DEFS.assay_vault, hard = dgState('assay_vault').mode === 'hard', alive = partyAlive(), r = roomOf(boss);
  const spots = [[r.x1 + 2, r.y1 + 2], [r.x2 - 2, r.y1 + 2], [r.x1 + 2, r.y2 - 1.5], [r.x2 - 2, r.y2 - 1.5]];
  for (let i = 0; i < n; i++) {
    const [tx, ty] = spots[(i + (G.mdAddSeq % 4)) % 4];
    const e = makeEnemy('av_add_' + (++G.mdAddSeq), 'assay_vault', AV_NAMES[kind], kind, 'sprite_' + kind, boss.level - 1, tx, ty, 'normal', 'hostile');
    D.tune(e, kind); if (hard) { e.maxHp = e.hp = Math.round(e.maxHp * 1.15); e.damage = Math.round(e.damage * 1.12); }
    e.add = true; e.boss = boss.id; e.hard = hard; e.inCombat = true; e.respawnTimer = Infinity; e.specialTimer = 2 + Math.random() * 3; e.gasT = 2 + Math.random() * 2;
    if (alive.length) e.threat[rnd(alive).id] = 5;
    state.enemies.push(e); burst(e.x, e.y, '#e8c25a', 12, { speed: 130 }); ring(e.x, e.y + 8, '#e8c25a', 6, 40, 0.4, 3);
  }
  indexEnemies();
}

// ---- the four mechanics, each usable by its seal-keeper and by the Standard
function charges(e, r, n, chain) {
  const H = e.hard, alive = partyAlive();
  for (let i = 0; i < n; i++) {
    const m = alive[i % Math.max(1, alive.length)], far = !m || i >= alive.length;
    const p = far ? inRoom(r, (r.x1 + 2 + Math.random() * (r.x2 - r.x1 - 4)) * T, (r.y1 + 2 + Math.random() * (r.y2 - r.y1 - 4)) * T) : { x: m.x, y: m.y + 8 };
    const tg = tgPush({ x: p.x, y: p.y, radius: 64, duration: (H ? 1.7 : 2.0) + i * 0.12, damage: e.damage * 1.8, owner: e.id });
    if (chain) tg.onHit = t => {   // the charge goes, and sets off another a stride away
      const t0 = { ...t, onHit: null }; resolveTelegraph(t0); burst(t.x, t.y, '#ff7a2a', 16, { speed: 160 });
      if (!e.alive || state.mapId !== 'assay_vault') return;
      const a = Math.random() * Math.PI * 2, q = inRoom(r, t.x + Math.cos(a) * 120, t.y + Math.sin(a) * 120);
      tgPush({ x: q.x, y: q.y, radius: 58, duration: 1.0, damage: e.damage * 1.5, owner: e.id });
    };
  }
}
function lanes(e, ys, x1, x2, two) {
  const H = e.hard; e.laneSeq = (e.laneSeq || 0) + 1;
  const pick = two ? [0, 1, 2].filter(i => i !== e.laneSeq % 3) : [e.laneSeq % 3];
  pick.forEach(i => tgPush({ shape: 'line', x: x1, y: ys[i] * T, x2, y2: ys[i] * T, width: 50, duration: H ? 1.5 : 1.8, damage: e.damage * 2.2, owner: e.id }));
  spawnText(e.x, e.y - 70, two ? 'TWO LINES LIVE!' : 'LINE LIVE!', '#67e8f9', 14); Sfx.play('zap');
}
function startBeam(e, split) {
  const H = e.hard, a = Math.random() * Math.PI * 2, dir = Math.random() < 0.5 ? 1 : -1;
  e.beam = { t: 0, warn: 1.4, dur: H ? 9 : 8, ang: a, ang2: a + Math.PI, dir, split, spd: H ? 0.62 : 0.5 };
  spawnText(e.x, e.y - 70, split ? 'THE LENS SPLITS!' : 'THE LENS TURNS', '#d8b4fe', 14); Sfx.play('enemy_cast');
}
function volley(e, r, fan) {
  const H = e.hard, alive = partyAlive(); if (!alive.length) return;
  const angs = [];
  if (fan) { const v = rnd(alive), a0 = Math.atan2(v.y - e.y, v.x - e.x), n = H ? 5 : 4; for (let i = 0; i < n; i++) angs.push(a0 + (i - (n - 1) / 2) * 0.38); }
  else alive.slice().sort(() => Math.random() - 0.5).slice(0, H ? 3 : 2).forEach(v => angs.push(Math.atan2(v.y - e.y, v.x - e.x)));
  angs.forEach((a, i) => { const L = toEdge(r, e.x, e.y, a); tgPush({ shape: 'line', x: e.x, y: e.y + 6, x2: e.x + Math.cos(a) * L, y2: e.y + 6 + Math.sin(a) * L, width: 44, duration: (H ? 1.3 : 1.6) + i * 0.06, damage: e.damage * 1.9, owner: e.id }); });
  Sfx.play('bow');
}
const busy = (e, dt) => { if (!e.act) return false; e.act.t += dt; if (e.act.t >= e.act.dur) e.act = null; return true; };

export const AV_AI = {
  avrusk(e, dt) {
    const H = e.hard;
    if (busy(e, dt)) return true;
    if (!e.phase2 && e.hp / e.maxHp < 0.5) { e.phase2 = true; yell(e, 'Chain them! Every charge, all at once!', '#fdba74'); Sfx.play('boss_phase'); shake(4, 0.3); avSpawnAdds(e, 'avblaster', H ? 2 : 1); }
    e.t1 -= dt;
    if (e.t1 <= 0) {
      e.t1 = H ? 7 : 8.5; charges(e, roomOf(e), (H ? 4 : 3) + (e.phase2 ? 1 : 0), e.phase2);
      yell(e, rnd(['FIRE IN THE HOLE!', 'Debit: one charge.', 'Mind the tally!']), '#fdba74'); e.act = { t: 0, dur: 0.5 }; return true;
    }
    return false;
  },
  avvarn(e, dt) {
    const H = e.hard, W = AV_WINGS.meridian, B = W.boss;
    if (!e.called && e.hp / e.maxHp < 0.75) { e.called = true; yell(e, 'Tenders! Keep the lines hot!', '#7dd3fc'); avSpawnAdds(e, 'avtender', H ? 2 : 1); }
    if (!e.phase2 && e.hp / e.maxHp < 0.5) { e.phase2 = true; yell(e, 'Full load. Every line.', '#7dd3fc'); Sfx.play('boss_phase'); }
    const tending = (enemiesByMap.assay_vault || []).some(o => o.alive && o.boss === e.id && o.kind === 'avtender');
    e.t1 -= dt * (tending ? 1.35 : 1);
    if (e.t1 <= 0) { e.t1 = H ? 3.6 : 4.4; lanes(e, W.lanes, (B.x1 + 1.5) * T, (B.x2 - 1.5) * T, e.phase2); }
    return false;
  },
  avithrel(e, dt) {
    const H = e.hard;
    if (!e.phase2 && e.hp / e.maxHp < 0.5) { e.phase2 = true; yell(e, 'Split the light. Read it twice.', '#d8b4fe'); Sfx.play('boss_phase'); if (e.beam) e.beam.split = true; }
    if (!e.beam) { e.bt -= dt; if (e.bt <= 0) startBeam(e, e.phase2); }
    return false;
  },
  avsayle(e, dt) {
    const H = e.hard;
    if (busy(e, dt)) return true;
    if (!e.phase2 && e.hp / e.maxHp < 0.5) { e.phase2 = true; yell(e, 'Gentlemen. Volley fire.', '#fde68a'); Sfx.play('boss_phase'); }
    e.t1 -= dt; e.t2 -= dt;
    if (e.t2 <= 0) { e.t2 = H ? 20 : 24; yell(e, 'HIGH NOON!', '#fde68a'); Sfx.play('boss_phase'); avSpawnAdds(e, 'avwarden', 2); }
    if (e.t1 <= 0) { e.t1 = H ? 5.5 : 6.5; volley(e, roomOf(e), e.phase2); yell(e, e.phase2 ? 'FAN THEM!' : 'VOLLEY!', '#fde68a'); e.act = { t: 0, dur: 0.5 }; return true; }
    return false;
  },
  // the Standard: four quarters, four mechanics, a short re-weighing (immune) between each
  avstandard(e, dt) {
    const H = e.hard, pct = e.hp / e.maxHp, ph = pct > 0.75 ? 1 : pct > 0.5 ? 2 : pct > 0.25 ? 3 : 4, r = AV.rooms.inner;
    if (ph > (e.ph || 1)) {
      e.ph = ph; e.beam = null; e.immuneT = state.time + 2.5; e.t1 = 3; e.t2 = 6;
      if (state.telegraphs) state.telegraphs = state.telegraphs.filter(t => t.owner !== e.id);
      yell(e, ['', '', 'RE-WEIGHING · THE MERIDIAN MEASURE', 'RE-WEIGHING · THE LUMEN MEASURE', 'RE-WEIGHING · THE COMPACT MEASURE'][ph], '#fde68a');
      ring(e.x, e.y, '#e8c25a', 20, 260, 0.6, 5); shake(5, 0.3); Sfx.play('boss_phase');
      if (ph === 4) avSpawnAdds(e, 'avwarden', H ? 2 : 1);
      return true;
    }
    if (e.immuneT > state.time) return true;
    e.t1 -= dt;
    if (ph === 1 && e.t1 <= 0) { e.t1 = H ? 6.5 : 8; charges(e, r, H ? 4 : 3, false); spawnText(e.x, e.y - 90, 'THE DEEPVEIN MEASURE', '#fdba74', 14); }
    if (ph === 2 && e.t1 <= 0) { e.t1 = H ? 3.4 : 4.2; lanes(e, AV.standardLanes, (r.x1 + 1) * T, (r.x2 - 1) * T, H); }
    if (ph === 3) { if (!e.beam) { e.t1 = Math.min(e.t1, 3); if (e.t1 <= 0) startBeam(e, true); } }
    if (ph === 4 && e.t1 <= 0) { e.t1 = H ? 5 : 6; volley(e, r, true); spawnText(e.x, e.y - 90, 'THE COMPACT MEASURE', '#fde68a', 14); }
    return false;
  }
};
export function avBossReset(e) {
  e.beam = null; e.called = false; e.laneSeq = 0; e.immuneT = 0; e.ph = 1;
  if (e.script === 'avrusk') e.t1 = 4;
  else if (e.script === 'avvarn') e.t1 = 3;
  else if (e.script === 'avithrel') e.bt = 3;
  else if (e.script === 'avsayle') { e.t1 = 4; e.t2 = 14; }
  else if (e.script === 'avstandard') { e.t1 = 4; e.t2 = 6; }
}

// ---- every frame on the map: sludge seeps, and the lens beams sweeping
const inSeep = m => AV.seeps.some(b => m.x > b.x1 * T && m.x < b.x2 * T && m.y + 14 > b.y1 * T && m.y + 14 < b.y2 * T);
export function avTick(dt) {
  if (state.mapId !== 'assay_vault') return;
  for (const m of state.party) {
    if (m.hp <= 0 || !inSeep(m)) { m._sludge = 0; continue; }
    m.slowT = Math.max(m.slowT || 0, state.time + 0.4);
    m._sludge = (m._sludge || 0) + dt;
    if (m._sludge >= 1) { m._sludge -= 1; damagePartyMember(m, Math.max(1, Math.round(m.maxHp * 0.04))); spawnText(m.x, m.y - 30, 'SLUDGE', '#a6c84a', 11); }
  }
  for (const e of (enemiesByMap.assay_vault || [])) {
    const b = e.beam; if (!b) continue;
    if (!e.alive || !e.inCombat) { e.beam = null; continue; }
    b.t += dt;
    if (b.t > b.warn) { b.ang += b.spd * dt * b.dir; b.ang2 -= b.spd * dt * b.dir; }
    if (b.t > b.warn + b.dur) { e.beam = null; e.bt = e.hard ? 4 : 5.5; e.t1 = 3; continue; }
    if (b.t <= b.warn) continue;
    const R = avBeamLen(e);
    for (const m of state.party) {
      if (m.hp <= 0 || (m._beamCd || 0) > state.time) continue;
      const dx = m.x - e.x, dy = m.y - e.y, d = Math.hypot(dx, dy); if (d < 56 || d > R) continue;
      const a = Math.atan2(dy, dx), near = an => Math.abs(Math.atan2(Math.sin(a - an), Math.cos(a - an))) * d < 26;
      if (near(b.ang) || (b.split && near(b.ang2))) { m._beamCd = state.time + 0.8; damagePartyMember(m, e.damage * 1.5); spawnText(m.x, m.y - 40, 'LENS BURN', '#d8b4fe', 12); burst(m.x, m.y - 10, '#d8b4fe', 8, { speed: 90 }); }
    }
  }
}
export const avBeamLen = e => e.kind === 'avstandard' ? 10 * T : 13 * T;
// the beams, drawn over the floor (from render/interiors.js)
export function avDrawBeams() {
  for (const e of (enemiesByMap.assay_vault || [])) {
    const b = e.beam; if (!b) continue;
    const R = avBeamLen(e), warn = b.t <= b.warn, angs = b.split ? [b.ang, b.ang2] : [b.ang];
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const a of angs) {
      const x2 = e.x + Math.cos(a) * R, y2 = e.y + Math.sin(a) * R, x1 = e.x + Math.cos(a) * 56, y1 = e.y + Math.sin(a) * 56;
      if (warn) { ctx.strokeStyle = `rgba(216, 180, 254, ${0.25 + 0.25 * Math.sin(state.time * 20)})`; ctx.lineWidth = 4; ctx.setLineDash([12, 10]); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.setLineDash([]); continue; }
      ctx.strokeStyle = 'rgba(138, 106, 168, 0.35)'; ctx.lineWidth = 52; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      ctx.strokeStyle = 'rgba(216, 180, 254, 0.75)'; ctx.lineWidth = 16; ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)'; ctx.lineWidth = 4; ctx.stroke();
    }
    ctx.fillStyle = 'rgba(216, 180, 254, 0.18)'; ctx.beginPath(); ctx.arc(e.x, e.y, 56, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}
