// Project Ironhearth · dungeons/sunken-archive.js: The Sunken Archive (v0.26.1): flood pulses, fog, the four bosses, the valves.
// The Accord's Sluice Engine still runs. Every so often a deep thud comes from below and, three seconds later, water surges
// down every channel for five seconds: anyone standing in one takes about a third of their health and is swept along it.
// The pulses come faster the nearer you are to the engine, and stop for good when it dies.
//   The Undertow (bell foundations): swings the bell's counterweight in a wide arc; silt pours; at half it splits into four.
//   Salvage-Boss Orla Grist (the break-in): hooks someone and drags them to the bucket shaft, chained, drowning until the
//     crew breaks the chain; calls in divers; throws silt charges.
//   The Sluice Engine: sealed while its three valves are open. Shut a valve to open the core for a few seconds. When all
//     three are shut and the window closes, it re-pressurises: the valves blow open and Sluice Sentinels come to guard them.
//   The Clerk-Warden (the Archive): stamps the Council seal under you and burns the stacks. It is burning the Accord ledger
//     as you fight: take too long and the ledger is ash, and the Archive's chest pays half.
import * as Sfx from '../sfx.js';
import { G } from '../core/g.js';
import { TILE, canvas, ctx } from '../core/canvas.js';
import { state } from '../core/state.js';
import { dgState } from './dungeon-state.js';
import { SA } from '../world/maps.js';
import { enemiesByMap, enemyById, indexEnemies, showToast, spawnText } from '../core/helpers.js';
import { rnd } from '../party/party.js';
import { makeEnemy } from '../world/spawn.js';
import { burst, ring, shake } from '../render/fx.js';
import { blockedAt, damagePartyMember } from '../world/movement.js';
import { partyAlive, tgPush, yell } from './dungeons.js';
import { DUNGEON_DEFS } from './defs.js';

const T = TILE;
export const SA_NAMES = { sasilt: 'Siltborn', saeel: 'Culvert Eel', samoth: 'Record-Moths', sasentinel: 'Sluice Sentinel', sadiver: 'Deepvein Salvage Diver', sachain: 'Grapple Chain', saspawn: 'Silt-Spawn' };
export const SA_SPRITE = { sasilt: 'sprite_db_siltborn', saeel: 'sprite_db_eel', samoth: 'sprite_samoth', sasentinel: 'sprite_db_sentinel', sadiver: 'sprite_sadiver', sachain: 'sprite_sachain', saspawn: 'sprite_db_siltborn' };
export const SA_PULSE = { hp: 0.35, hpHard: 0.4, warn: 3, surge: 5, enemy: 0.2 };   // "punishing": about a third of your health

const H = () => dgState('sunken_archive').mode === 'hard';
const engineDead = () => !!dgState('sunken_archive').dead.sa_engine;
const feet = m => ({ x: m.x, y: m.y + 14 });
export const inChannel = (x, y) => SA.channels.find(c => x > c.x1 * T && x < c.x2 * T && y > c.y1 * T && y < c.y2 * T) || null;
const roomOf = e => Object.values(SA.rooms).find(r => e.homeX >= r.x1 * T && e.homeX <= r.x2 * T && e.homeY >= r.y1 * T && e.homeY <= r.y2 * T) || SA.rooms.bell;
const inRoom = (r, x, y, pad = 40) => ({ x: Math.max(r.x1 * T + pad, Math.min(r.x2 * T - pad, x)), y: Math.max(r.y1 * T + pad, Math.min(r.y2 * T - pad, y)) });
const busy = (e, dt) => { if (!e.act) return false; e.act.t += dt; if (e.act.t >= e.act.dur) e.act = null; return true; };
const topThreat = e => { const alive = partyAlive(); let best = null, bv = -1; for (const m of alive) { const v = e.threat[m.id] || 0; if (v > bv) { bv = v; best = m; } } return best || alive[0]; };

// adds come in already angry
export function saSpawnAdd(boss, kind, tx, ty, extra) {
  const D = DUNGEON_DEFS.sunken_archive, hard = H(), alive = partyAlive();
  const e = makeEnemy('sa_add_' + (++G.mdAddSeq), 'sunken_archive', SA_NAMES[kind], kind, SA_SPRITE[kind], boss.level - 1, tx, ty, 'normal', 'hostile');
  D.tune(e, kind); if (hard) { e.maxHp = e.hp = Math.round(e.maxHp * 1.15); e.damage = Math.round(e.damage * 1.12); }
  e.add = true; e.boss = boss.id; e.hard = hard; e.inCombat = true; e.respawnTimer = Infinity; e.specialTimer = 2 + Math.random() * 3;
  if (extra) Object.assign(e, extra);
  if (alive.length) e.threat[rnd(alive).id] = 5;
  state.enemies.push(e); burst(e.x, e.y, '#6aa6aa', 12, { speed: 130 }); ring(e.x, e.y + 8, '#6aa6aa', 6, 40, 0.4, 3);
  indexEnemies(); return e;
}
function circlesUnder(e, n, r, dur, k, col) {
  const alive = partyAlive().slice().sort(() => Math.random() - 0.5);
  for (let i = 0; i < Math.min(n, alive.length); i++) tgPush({ x: alive[i].x, y: alive[i].y + 8, radius: r, duration: dur + i * 0.1, damage: e.damage * k, owner: e.id });
}

// ---- the valves (the Sluice Engine fight)
export const saValves = () => G.saValves || (G.saValves = [true, true, true]);   // true = open
export function saValveNear(p) {
  const eng = enemyById.sa_engine; if (!eng || !eng.alive || !eng.inCombat) return -1;
  const v = saValves(); return SA.valves.findIndex(([x, y], i) => v[i] && Math.hypot(p.x - x * T, p.y - y * T) < 60);
}
export function saCloseValve(i) {
  const eng = enemyById.sa_engine, v = saValves(); if (!eng || !eng.alive || !v[i]) return;
  v[i] = false; const [x, y] = SA.valves[i];
  G.saExpose = Math.max(G.saExpose || 0, state.time) + (H() ? 9 : 11);
  Sfx.play('waystone'); burst(x * T, y * T - 10, '#9fd6ea', 16, { speed: 140 }); shake(3, 0.2);
  yell(eng, v.every(o => !o) ? 'ALL VALVES SHUT · THE CORE IS OPEN!' : 'VALVE SHUT · THE CORE IS OPEN!', '#9fd6ea');
}
function engineRepressurise(e) {
  const v = saValves(); v[0] = v[1] = v[2] = true; G.saExpose = 0;
  yell(e, 'RE-PRESSURISING · THE VALVES BLOW OPEN', '#fca5a5'); Sfx.play('boss_phase'); shake(5, 0.4);
  SA.valves.forEach(([x, y]) => { burst(x * T, y * T - 10, '#6aa6aa', 18, { speed: 180 }); saSpawnAdd(e, 'sasentinel', x + 1.2, y + 0.4); });
}

export const SA_AI = {
  // the Undertow: counterweight swings, silt pours, and at half it splits
  saundertow(e, dt) {
    const hard = e.hard, r = SA.rooms.bell;
    if (busy(e, dt)) return true;
    if (!e.phase2 && e.hp / e.maxHp < 0.5) {
      e.phase2 = true; e.immuneT = state.time + 3; e.immuneText = 'SPLITTING · IMMUNE';
      yell(e, 'The silt comes apart, and gets up again.', '#bef264'); Sfx.play('boss_phase'); shake(5, 0.3);
      [[r.x1 + 2, r.y1 + 2], [r.x2 - 2, r.y1 + 2], [r.x1 + 2, r.y2 - 1.5], [r.x2 - 2, r.y2 - 1.5]].forEach(([x, y]) => saSpawnAdd(e, 'saspawn', x, y));
      e.act = { t: 0, dur: 1.2 }; return true;
    }
    e.t1 -= dt; e.t2 -= dt;
    if (e.t1 <= 0) {
      e.t1 = (hard ? 7.5 : 9) * (e.phase2 ? 0.85 : 1);
      const v = topThreat(e); if (!v) return false;
      const a = Math.atan2(v.y - e.y, v.x - e.x);
      tgPush({ shape: 'cone', x: e.x, y: e.y + 6, ang: a, arc: 2.3, radius: 7 * T, duration: hard ? 1.35 : 1.6, damage: e.damage * 2.6, owner: e.id });
      yell(e, 'THE COUNTERWEIGHT SWINGS!', '#fde68a'); Sfx.play('enemy_cast'); e.act = { t: 0, dur: hard ? 1.35 : 1.6 }; return true;
    }
    if (e.t2 <= 0) { e.t2 = hard ? 9 : 11; circlesUnder(e, hard ? 3 : 2, 72, 2.0, 1.6); spawnText(e.x, e.y - 70, 'SILT POURS', '#bef264', 14); }
    return false;
  },
  // Orla Grist: the grapple and the chain, divers, silt charges
  sagrist(e, dt) {
    const hard = e.hard, r = SA.rooms.dredge;
    if (busy(e, dt)) return true;
    if (!e.phase2 && e.hp / e.maxHp < 0.5) { e.phase2 = true; yell(e, 'Everything down here is salvage. You too.', '#fca5a5'); Sfx.play('boss_phase'); }
    e.t1 -= dt; e.t2 -= dt; e.t3 -= dt;
    const chained = (enemiesByMap.sunken_archive || []).some(o => o.alive && o.kind === 'sachain');
    if (e.t1 <= 0 && !chained) {
      e.t1 = (hard ? 16 : 19) * (e.phase2 ? 0.8 : 1);
      const alive = partyAlive(), top = topThreat(e), pool = alive.filter(m => m !== top), v = pool.length ? rnd(pool) : top;
      if (v) {
        const lx = (SA.pit.x1 + SA.pit.x2) / 2 * T, ly = (SA.pit.y2 + 0.7) * T;
        burst(v.x, v.y - 10, '#9aa6b8', 12, { speed: 120 }); v.x = lx + 30; v.y = ly; v.slowT = state.time + 1;
        const c = saSpawnAdd(e, 'sachain', (lx - 12) / T, (ly + 4) / T, { stationary: true, damage: 0, chainOn: v.id, leash: 2 * T });
        c.maxHp = c.hp = Math.round(e.maxHp * (hard ? 0.075 : 0.06));
        yell(e, `HOOKED! Into the shaft with ${v.name || 'you'}!`, '#fca5a5'); spawnText(v.x, v.y - 50, 'CHAINED · BREAK THE CHAIN!', '#fca5a5', 15); shake(4, 0.3); Sfx.play('hit_heavy');
        e.act = { t: 0, dur: 0.8 }; return true;
      }
    }
    if (e.t2 <= 0) { e.t2 = hard ? 22 : 26; yell(e, 'Divers! Down here, now!', '#fca5a5'); saSpawnAdd(e, 'sadiver', r.x1 + 3, r.y1 + 2); if (hard || e.phase2) saSpawnAdd(e, 'sadiver', r.x2 - 3, r.y1 + 2); }
    if (e.t3 <= 0) { e.t3 = hard ? 7 : 8.5; circlesUnder(e, hard ? 3 : 2, 64, 1.8, 1.7); spawnText(e.x, e.y - 70, 'SILT CHARGES!', '#fdba74', 14); Sfx.play('telegraph'); }
    return false;
  },
  // the Sluice Engine: sealed unless a valve has just been shut; pressure bursts under the crew
  saengine(e, dt) {
    const hard = e.hard, exposed = (G.saExpose || 0) > state.time, v = saValves();
    if (!e.started) { e.started = true; yell(e, 'THE ENGINE WAKES · SHUT THE VALVES', '#9fd6ea'); SA.valves.forEach(([x, y]) => saSpawnAdd(e, 'sasentinel', x + 1.2, y + 0.4)); }
    if (exposed) e.immuneT = 0; else { e.immuneT = state.time + 0.3; e.immuneText = 'SEALED · SHUT A VALVE'; }
    if (!exposed && !v.some(o => o)) engineRepressurise(e);   // all three shut and the window has closed
    e.t1 -= dt;
    if (e.t1 <= 0) { e.t1 = hard ? 6.5 : 8; circlesUnder(e, 3, 66, 1.8, 1.7); spawnText(e.x, e.y - 90, 'PRESSURE BURST', '#9fd6ea', 14); Sfx.play('steam'); }
    return true;   // it never walks and never swings; standing in its outflow is punishment enough
  },
  // the Clerk-Warden: the seal, the burning stacks, the ledger clock
  saclerk(e, dt) {
    const hard = e.hard, r = SA.rooms.archive, d = dgState('sunken_archive');
    if (busy(e, dt)) return true;
    e.burnT = (e.burnT || 0) + dt;
    const limit = hard ? 100 : 120;   // a steady crew of 3 saves the ledger; a slow one doesn't
    if (!d.burnt && e.burnT >= limit) { d.burnt = true; yell(e, 'The Accord ledger catches. It is gone.', '#fb923c'); showToast('🔥 The Clerk-Warden burned the Accord ledger. The Archive chest will pay half.'); Sfx.play('fire_hit'); }
    else if (!e.warned && e.burnT >= limit - 20 && !d.burnt) { e.warned = true; showToast('🔥 The Clerk-Warden is feeding the Accord ledger to the fire. Twenty seconds!'); }
    if (!e.phase2 && e.hp / e.maxHp < 0.5) { e.phase2 = true; yell(e, 'Unfiled visitors will be destroyed.', '#fde68a'); Sfx.play('boss_phase'); saSpawnAdd(e, 'samoth', r.x1 + 3, r.y2 - 1.5); saSpawnAdd(e, 'samoth', r.x2 - 3, r.y2 - 1.5); }
    e.t1 -= dt; e.t2 -= dt;
    if (e.t1 <= 0) { e.t1 = hard ? 6 : 7.5; circlesUnder(e, 3, 60, 1.6, 1.8); spawnText(e.x, e.y - 70, 'THE COUNCIL SEAL', '#fb923c', 14); e.act = { t: 0, dur: 0.4 }; return true; }
    if (e.t2 <= 0) {
      e.t2 = hard ? 9 : 11;
      const ys = [r.y1 + 2.4, r.y1 + 4.6, r.y1 + 6.8].sort(() => Math.random() - 0.5).slice(0, hard || e.phase2 ? 2 : 1);
      ys.forEach(y => tgPush({ shape: 'line', x: (r.x1 + 0.5) * T, y: y * T, x2: (r.x2 - 0.5) * T, y2: y * T, width: 54, duration: hard ? 1.5 : 1.8, damage: e.damage * 2.2, owner: e.id }));
      spawnText(e.x, e.y - 70, 'BURN THE STACKS', '#fb923c', 14); Sfx.play('fireball');
    }
    return false;
  }
};
export function saBossReset(e) {
  e.immuneT = 0; e.phase2 = false; e.act = null; e.started = false; e.burnT = 0; e.warned = false;
  if (e.script === 'saundertow') { e.t1 = 4; e.t2 = 7; }
  else if (e.script === 'sagrist') { e.t1 = 9; e.t2 = 14; e.t3 = 5; }
  else if (e.script === 'saengine') { e.t1 = 5; G.saValves = [true, true, true]; G.saExpose = 0; }
  else if (e.script === 'saclerk') { e.t1 = 4; e.t2 = 7; }
  for (const m of state.party) if (m._chained) m._chained = null;
}

// ---- every frame on the map: what you've seen, the flood pulses, anyone on Grist's chain
const areaInterval = p => {
  const eng = enemyById.sa_engine, hard = H();
  if (eng && eng.alive && eng.inCombat) return hard ? 11 : 13;
  const x = p.x / T, y = p.y / T;
  if (x > 82 && y > 43) return 22;                 // the engine room
  if (y > 43 && x > 49) return 30;                 // bell foundations, the break-in
  return 38;                                       // culverts and cellars
};
export function saTick(dt) {
  if (state.mapId !== 'sunken_archive') { G.saIn = false; G.saSurge = 0; G.saWarn = false; return; }
  const p = state.party.find(m => m.id === 'main') || state.party[0]; if (!p) return;
  if (!G.saIn) { G.saIn = true; G.saSeen = new Set(); G.saPulseT = 20; G.saSurgeT = 0; G.saWarn = false; }
  // fog: a room or hall shows once you're in it or at its doorway
  const f = feet(p);
  SA.walk.forEach((r, i) => { if (!G.saSeen.has(i) && f.x > (r.x1 - 2) * T && f.x < (r.x2 + 2) * T && f.y > (r.y1 - 2) * T && f.y < (r.y2 + 2) * T) G.saSeen.add(i); });
  // Grist's chain: whoever's on it is held at the shaft's lip, drowning
  for (const m of state.party) {
    if (m.hp <= 0) continue;
    const c = (enemiesByMap.sunken_archive || []).find(o => o.alive && o.kind === 'sachain' && o.chainOn === m.id);
    if (!c) { m._chainD = 0; continue; }
    m.slowT = state.time + 0.3;
    const dx = m.x - c.x, dy = m.y - c.y, d = Math.hypot(dx, dy); if (d > 70) { m.x = c.x + dx / d * 70; m.y = c.y + dy / d * 70; }
    m._chainD = (m._chainD || 0) + dt;
    if (m._chainD >= 1) { m._chainD -= 1; damagePartyMember(m, Math.max(1, Math.round(m.maxHp * (H() ? 0.08 : 0.06)))); spawnText(m.x, m.y - 30, 'DROWNING', '#9fd6ea', 12); }
  }
  // the pulses
  if (engineDead()) { G.saSurge = Math.max(0, (G.saSurge || 0) - dt); G.saWarn = false; return; }
  if (G.saSurgeT > 0) {
    G.saSurgeT -= dt; G.saSurge = Math.min(1, G.saSurgeT / 0.6, (SA_PULSE.surge - G.saSurgeT) / 0.4 + 0.2);
    const hard = H();
    for (const m of state.party) {
      if (m.hp <= 0) continue;
      const q = feet(m), c = inChannel(q.x, q.y); if (!c) continue;
      if (G.saHit.has(m.id)) { m.slowT = state.time + 0.3; continue; }
      G.saHit.add(m.id);
      damagePartyMember(m, Math.max(1, Math.round(m.maxHp * (hard ? SA_PULSE.hpHard : SA_PULSE.hp))));
      const along = (c.x2 - c.x1) > (c.y2 - c.y1), sx = along ? 1 : 0, sy = along ? 0 : 1;
      for (let k = 0; k < 8; k++) { const nx = m.x + sx * 10, ny = m.y + sy * 10; if (blockedAt(nx, ny)) break; m.x = nx; m.y = ny; }
      m.slowT = state.time + 1.5; spawnText(m.x, m.y - 44, 'SWEPT AWAY!', '#9fd6ea', 14); burst(m.x, m.y, '#9fd6ea', 14, { speed: 150 });
    }
    for (const e of (enemiesByMap.sunken_archive || [])) {
      if (!e.alive || e.tier === 'boss' || e.kind === 'saeel' || e.kind === 'sachain' || e._saPulse === G.saPulseN) continue;
      if (!inChannel(e.x, e.y + 14)) continue;
      e._saPulse = G.saPulseN; e.hp -= Math.round(e.maxHp * SA_PULSE.enemy); spawnText(e.x, e.y - 40, 'SWEPT', '#9fd6ea', 12);
      if (e.hp <= 0) e.hp = 1;   // the water hurts them, but the kill is yours
    }
    if (G.saSurgeT <= 0) { G.saSurge = 0; G.saSurgeT = 0; }
    return;
  }
  G.saPulseT -= dt;
  if (!G.saWarn && G.saPulseT <= SA_PULSE.warn) { G.saWarn = true; Sfx.play('boss_phase'); shake(4, 0.5); }
  if (G.saPulseT <= 0) {
    G.saWarn = false; G.saSurgeT = SA_PULSE.surge; G.saHit = new Set(); G.saPulseN = (G.saPulseN || 0) + 1;
    G.saPulseT = areaInterval(p); Sfx.play('splash'); shake(6, 0.6);
  }
}
export const saWarnLeft = () => (G.saWarn ? Math.max(0, G.saPulseT) : 0);

// ---- drawn over the world (world space): fog over everything you haven't reached yet
let fogCv = null;
export function saDrawFog() {
  if (state.mapId !== 'sunken_archive' || !G.saSeen) return;
  if (!fogCv) fogCv = document.createElement('canvas');
  if (fogCv.width !== canvas.width || fogCv.height !== canvas.height) { fogCv.width = canvas.width; fogCv.height = canvas.height; }
  const f = fogCv.getContext('2d'), m = ctx.getTransform();
  f.setTransform(1, 0, 0, 1, 0, 0); f.clearRect(0, 0, fogCv.width, fogCv.height); f.fillStyle = '#0a0c0c'; f.fillRect(0, 0, fogCv.width, fogCv.height);
  f.setTransform(m);
  SA.walk.forEach((r, i) => { if (G.saSeen.has(i)) f.clearRect(r.x1 * T - 2, (r.y1 - 2.2) * T, (r.x2 - r.x1) * T + 4, (r.y2 - r.y1 + 2.2) * T + 2); });
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(fogCv, 0, 0); ctx.restore();
}
// ---- drawn over the screen: the warning and the surge
export function saDrawHud() {
  if (state.mapId !== 'sunken_archive') return;
  const W = canvas.width, Hh = canvas.height, warn = G.saWarn, surge = G.saSurge || 0;
  if (!warn && surge <= 0) return;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  const a = warn ? 0.18 + 0.14 * Math.abs(Math.sin(state.time * 8)) : 0.3 * surge, edge = Math.min(W, Hh) * 0.18;
  for (const [x, y, w, h] of [[0, 0, W, edge], [0, Hh - edge, W, edge], [0, 0, edge, Hh], [W - edge, 0, edge, Hh]]) {
    const g = ctx.createLinearGradient(x === 0 && w === edge ? 0 : x === W - edge ? W : 0, y === 0 && h === edge ? 0 : y === Hh - edge ? Hh : 0,
      x === 0 && w === edge ? edge : x === W - edge ? W - edge : 0, y === 0 && h === edge ? edge : y === Hh - edge ? Hh - edge : 0);
    g.addColorStop(0, `rgba(106, 196, 210, ${a})`); g.addColorStop(1, 'rgba(106, 196, 210, 0)'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  }
  ctx.textAlign = 'center'; ctx.font = '900 22px Inter'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(2, 6, 23, 0.9)';
  const txt = warn ? `THE SLUICE OPENS · ${Math.ceil(saWarnLeft())}` : 'GET OUT OF THE WATER!';
  ctx.strokeText(txt, W / 2, Hh * 0.2); ctx.fillStyle = warn ? '#bff6ff' : '#9fd6ea'; ctx.fillText(txt, W / 2, Hh * 0.2);
  ctx.restore();
}
