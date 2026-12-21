// Project Ironhearth · dungeons/dungeons.js: Telegraphs, dodging, dungeon spawns, boss rooms and bars, adds.
import * as Sfx from '../sfx.js';
import { G } from '../core/g.js';
import { TILE, ctx } from '../core/canvas.js';
import { state } from '../core/state.js';
import { dgState } from './dungeon-state.js';
import { GD, LAYOUTS, MD, SH } from '../world/maps.js';
import { generateLoot } from '../items/loot.js';
import { enemiesByMap, enemyById, indexEnemies, showToast, spawnParticles, spawnText } from '../core/helpers.js';
import { rnd } from '../party/party.js';
import { makeEnemy } from '../world/spawn.js';
import { saveGame } from '../core/game.js';
import { burst, ring, shake } from '../render/fx.js';
import { earnGold, lootDrop } from '../combat/combat.js';
import { snCancelEvent } from './shaft-nine.js';
import { AV_AI, avBossReset } from './assay-vault.js';
import { SA_AI, saBossReset } from './sunken-archive.js';
import { buffOn } from '../items/professions.js';
import { blockedAt, damagePartyMember, moveEntity } from '../world/movement.js';
import { DUNGEON_DEFS } from './defs.js';

// ==================== MILLWARD DEPOT: telegraphs, bosses & the run (v0.12) ====================
// Telegraphs: red ground that fills up, then hits whoever is still standing in it.
// shape 'circle' {x,y,radius} · 'cone' {x,y,ang,arc,radius} · 'line' {x,y,x2,y2,width}. silent = visual only.
export function tgPush(o) { o.timer = 0; o.shape = o.shape || 'circle'; state.telegraphs.push(o); Sfx.play('telegraph'); return o; }
export function tgHits(tg, m) {
  if (tg.shape === 'cone') {
    const dx = m.x - tg.x, dy = m.y - tg.y, d = Math.hypot(dx, dy);
    if (d > tg.radius + 8) return false; if (d < 20) return true;
    let a = Math.atan2(dy, dx) - tg.ang; a = Math.atan2(Math.sin(a), Math.cos(a)); return Math.abs(a) <= tg.arc / 2 + 0.06;
  }
  if (tg.shape === 'line') {
    const lx = tg.x2 - tg.x, ly = tg.y2 - tg.y, L = Math.hypot(lx, ly) || 1, ux = lx / L, uy = ly / L, px = m.x - tg.x, py = m.y - tg.y, t = px * ux + py * uy;
    return t >= -16 && t <= L + 16 && Math.abs(px * uy - py * ux) <= tg.width / 2 + 8;
  }
  return Math.hypot(m.x - tg.x, m.y - tg.y) <= tg.radius;
}
export function resolveTelegraph(tg) {
  if (tg.onHit) { tg.onHit(tg); return; }
  if (tg.silent) return;
  if (tg.shape === 'cone') { for (let i = 0; i < 18; i++) { const a = tg.ang + (Math.random() - 0.5) * tg.arc, r = Math.random() * tg.radius; burst(tg.x + Math.cos(a) * r, tg.y + Math.sin(a) * r, '#e2e8f0', 1, { speed: 50, life: 0.7, size: 5, glow: false, vy: -30 }); } Sfx.play('steam'); }
  else spawnParticles(tg.x, tg.y, '#ef4444', 24);
  const log = state.tgLog || (state.tgLog = {});
  state.party.forEach(m => { if (m.hp > 0 && tgHits(tg, m)) { damagePartyMember(m, tg.damage * (m.id === 'main' && buffOn('warding') ? 0.75 : 1)); log[m.id === 'main' ? 'main' : 'hires'] = (log[m.id === 'main' ? 'main' : 'hires'] || 0) + 1; } });
}
export function drawTelegraph(tg) {
  const pct = Math.min(1, tg.timer / tg.duration), late = tg.duration - tg.timer < 0.3, edge = late && (state.time * 20 | 0) % 2 ? '#fecaca' : '#ef4444';
  ctx.lineWidth = 3; ctx.strokeStyle = edge;
  if (tg.shape === 'cone') {
    const a0 = tg.ang - tg.arc / 2, a1 = tg.ang + tg.arc / 2;
    ctx.fillStyle = 'rgba(239, 68, 68, 0.16)'; ctx.beginPath(); ctx.moveTo(tg.x, tg.y); ctx.arc(tg.x, tg.y, tg.radius, a0, a1); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(239, 68, 68, 0.38)'; ctx.beginPath(); ctx.moveTo(tg.x, tg.y); ctx.arc(tg.x, tg.y, Math.max(1, tg.radius * pct), a0, a1); ctx.closePath(); ctx.fill();
  } else if (tg.shape === 'line') {
    const L = Math.hypot(tg.x2 - tg.x, tg.y2 - tg.y), w = tg.width;
    ctx.save(); ctx.translate(tg.x, tg.y); ctx.rotate(Math.atan2(tg.y2 - tg.y, tg.x2 - tg.x));
    ctx.fillStyle = 'rgba(239, 68, 68, 0.16)'; ctx.fillRect(0, -w / 2, L, w); ctx.strokeRect(0, -w / 2, L, w);
    ctx.fillStyle = 'rgba(239, 68, 68, 0.38)'; ctx.fillRect(0, -w / 2, L * pct, w);
    ctx.fillStyle = 'rgba(254, 202, 202, 0.7)'; for (let x = 24; x < L - 10; x += 46) { ctx.beginPath(); ctx.moveTo(x, -10); ctx.lineTo(x + 14, 0); ctx.lineTo(x, 10); ctx.closePath(); ctx.fill(); }
    ctx.restore();
  } else {
    ctx.fillStyle = 'rgba(239, 68, 68, 0.18)'; ctx.beginPath(); ctx.arc(tg.x, tg.y, tg.radius, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(239, 68, 68, 0.42)'; ctx.beginPath(); ctx.arc(tg.x, tg.y, tg.radius * pct, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(tg.x, tg.y, tg.radius, 0, Math.PI * 2); ctx.stroke();
  }
}
// Hires see red ground after a short beat (they aren't psychic) and step out of it. Healers keep casting while they move.
export function dodgeVec(m) {
  for (const tg of state.telegraphs) {
    if (tg.duration - tg.timer < 0.08 || !tgHits(tg, m)) continue;
    const seen = tg.seen || (tg.seen = {});
    if (seen[m.id] == null) seen[m.id] = tg.timer + 0.22 + Math.random() * 0.3;
    if (tg.timer < seen[m.id]) continue;
    let vx, vy;
    if (tg.shape === 'line') {
      const lx = tg.x2 - tg.x, ly = tg.y2 - tg.y, L = Math.hypot(lx, ly) || 1, ux = lx / L, uy = ly / L, side = ((m.x - tg.x) * uy - (m.y - tg.y) * ux) >= 0 ? 1 : -1;
      vx = uy * side; vy = -ux * side;
    } else if (tg.shape === 'cone') {
      const a = Math.atan2(m.y - tg.y, m.x - tg.x), da = Math.atan2(Math.sin(a - tg.ang), Math.cos(a - tg.ang)), side = da >= 0 ? 1 : -1;
      vx = Math.cos(tg.ang + side * Math.PI / 2); vy = Math.sin(tg.ang + side * Math.PI / 2);
    } else {
      const dx = m.x - tg.x, dy = m.y - tg.y, d = Math.hypot(dx, dy);
      if (d < 4) { const a = (m.id.length * 1.7) % (Math.PI * 2); vx = Math.cos(a); vy = Math.sin(a); } else { vx = dx / d; vy = dy / d; }
    }
    return { x: vx, y: vy };
  }
  return null;
}
export function dodgeMove(m, v, dt) {
  const sp = 215 * dt;
  for (const rot of [0, Math.PI / 2, -Math.PI / 2, Math.PI]) {
    const c = Math.cos(rot), sn = Math.sin(rot), vx = v.x * c - v.y * sn, vy = v.x * sn + v.y * c;
    if (!blockedAt(m.x + vx * sp * 3, m.y + vy * sp * 3)) { moveEntity(m, vx * sp, vy * sp); m.animPhase += dt * 6; return; }
  }
}   // last = HP vs a normal boss
G.mdAddSeq = 0; G.mdSoloWarnAt = -99;
// Spawns a dungeon from its definition (DUNGEON_DEFS): trash, then bosses; Hard adds levels, health and damage. Anything
// killed since the last reset stays dead.
// v0.27.8 elites: a few of a dungeon's trash are pack leaders (D.elite says which): several times the health (D.eliteHp, and like bosses more again as your party grows), a harder hit and a
// quicker signature move. Same posts as before, so the enemy spacing is untouched. Hard mode toughens them a little more.
export function makeElite(e, hard, k = 4.5) {
  e.elite = true;
  e.maxHp = e.hp = Math.round(e.maxHp * k * (hard ? 1.1 : 1)); e.damage = Math.round(e.damage * 1.3); e.eliteMul = 1.15;
  if (e.special) e.special = { ...e.special, every: Math.max(5, Math.round(e.special.every * 0.7)) };
  e.firstSpecial = e.firstSpecial || 3;
}
export function spawnDungeon(map) {
  const D = DUNGEON_DEFS[map], d = dgState(map), hard = d.mode === 'hard', up = hard ? D.up : 0;
  state.enemies = state.enemies.filter(e => e.map !== map);
  D.spawns.forEach(([id, name, kind, sprite, lv, x, y]) => {
    const e = makeEnemy(D.prefix + id, map, name, kind, sprite, lv + up, x, y, 'normal', 'hostile');
    if (D.tune) D.tune(e, kind);
    if (hard) { e.maxHp = e.hp = Math.round(e.maxHp * 1.15); e.damage = Math.round(e.damage * 1.12); }
    e.hard = hard; e.respawnTimer = Infinity;
    if (D.elite && D.elite(id, kind)) makeElite(e, hard, D.eliteHp);
    state.enemies.push(e);
  });
  D.bosses.forEach(([kind, name, lv, x, y, hpk, id, script]) => {
    const e = makeEnemy(id || D.prefix + kind, map, name, kind, 'sprite_' + kind, lv + up, x, y, 'boss', 'hostile');
    e.maxHp = e.hp = Math.round(e.maxHp * hpk * (hard ? 1.3 : 1)); e.leash = 20 * TILE; e.hard = hard;
    if (D.tune && D.tuneBosses) D.tune(e, kind);
    if (script !== null) e.script = script || kind;
    if (D.abil && D.abil[kind]) e.abilMul = D.abil[kind];
    if (hard) e.damage = Math.round(e.damage * 1.22);
    e.respawnTimer = Infinity; if (e.script) mdBossReset(e); state.enemies.push(e);
  });
  state.enemies.forEach(e => { if (e.map === map && d.dead[e.id]) { e.alive = false; e.hp = 0; e.respawnTimer = Infinity; } });
  indexEnemies();
}
export function spawnDepot() { spawnDungeon('millward'); }
export const dgFresh = map => Object.keys(dgState(map).dead).length === 0;
export const mdFresh = () => dgFresh('millward');
export function mdRoomOf(x, y) { for (const k in MD.rooms) { const r = MD.rooms[k]; if (x >= r.x1 * TILE && x <= r.x2 * TILE && y >= r.y1 * TILE && y <= r.y2 * TILE) return r; } return null; }
// walls everywhere except the rooms and halls of a layout; solid blocks inside rooms; doors bar while their boss fights
export function dgWalkable(map, x, y) {
  const L = LAYOUTS[map], fy = y + 14; let ok = false;
  for (const r of L.walk) if (x > r.x1 * TILE + 10 && x < r.x2 * TILE - 10 && fy > r.y1 * TILE + 4 && fy < r.y2 * TILE - 2) { ok = true; break; }
  if (!ok) return false;
  if (L.blocks) for (const b of L.blocks) if (x > b.x1 * TILE - 8 && x < b.x2 * TILE + 8 && fy > b.y1 * TILE && fy < b.y2 * TILE + 4) return false;
  return true;
}
export const mdWalkable = (x, y) => dgWalkable('millward', x, y);
// v0.22.8: a boss room's bars drop 2.5 s after the boss engages (warning first), and whoever in the party is still outside
// but close by is pulled through as they drop (bossSealTick), so ranged openers and late arrivals never get locked out
export const mdDoorShut = dr => { if (dr.gate) return dr.gate(); const b = enemyById[dr.boss]; return !!(b && b.alive && b.inCombat && !b.evading && b._sealed); };
export const BAR_GRACE = 2.5, BAR_PULL_RANGE = 18;   // seconds before the bars drop; tiles from the boss room within which stragglers are pulled in
export function bossRoomOf(L, b) {
  return Object.values(L.rooms).find(r => b.homeX >= r.x1 * TILE && b.homeX <= r.x2 * TILE && b.homeY >= r.y1 * TILE && b.homeY <= r.y2 * TILE) || null;
}
export function bossSealTick() {
  const L = LAYOUTS[state.mapId]; if (!L || !L.doors) return;
  const seen = new Set();
  for (const dr of L.doors) {
    if (!dr.boss || seen.has(dr.boss)) continue; seen.add(dr.boss);
    const b = enemyById[dr.boss]; if (!b) continue;
    if (!(b.alive && b.inCombat && !b.evading)) { b._sealAt = null; b._sealed = false; continue; }
    if (b._sealed) continue;
    if (b._sealAt == null) {
      b._sealAt = state.time + BAR_GRACE;
      L.doors.filter(d => d.boss === b.id).forEach(d => spawnText((d.x1 + d.x2) / 2 * TILE, d.y1 * TILE - 10, 'THE BARS ARE DROPPING!', '#fca5a5', 13));
    } else if (state.time >= b._sealAt) { b._sealed = true; pullThroughBars(L, b); }
  }
}
export function pullThroughBars(L, b) {
  const R = bossRoomOf(L, b); if (!R) return;
  const doors = L.doors.filter(d => d.boss === b.id), rcx = (R.x1 + R.x2) / 2, rcy = (R.y1 + R.y2) / 2;
  let k = 0;
  partyAlive().forEach(m => {
    const tx = m.x / TILE, ty = (m.y + 14) / TILE;
    if (tx > R.x1 + 0.3 && tx < R.x2 - 0.3 && ty > R.y1 + 0.3 && ty < R.y2 - 0.3) return;   // already inside
    const away = Math.hypot(Math.max(R.x1 - tx, 0, tx - R.x2), Math.max(R.y1 - ty, 0, ty - R.y2)); if (away > BAR_PULL_RANGE) return;
    const d = doors.slice().sort((p, q) => Math.hypot((p.x1 + p.x2) / 2 - tx, (p.y1 + p.y2) / 2 - ty) - Math.hypot((q.x1 + q.x2) / 2 - tx, (q.y1 + q.y2) / 2 - ty))[0]; if (!d) return;
    const dcx = (d.x1 + d.x2) / 2, dcy = (d.y1 + d.y2) / 2, vertical = (d.y2 - d.y1) > (d.x2 - d.x1);
    let nx, ny; const fan = ((k % 4) - 1.5) * 18 * (k >= 4 ? 0.5 : 1); k++;   // fan out along the doorway so nobody lands on anybody
    for (let inset = 1.4; inset < 6; inset += 0.6) {   // just inside that doorway, stepping further in if something's in the way
      if (vertical) { nx = (dcx < rcx ? R.x1 + inset : R.x2 - inset) * TILE; ny = Math.max((d.y1 + 0.8) * TILE, Math.min((d.y2 - 0.8) * TILE, (d.y1 + d.y2) / 2 * TILE + fan)) - 14; }
      else { nx = Math.max((d.x1 + 0.6) * TILE, Math.min((d.x2 - 0.6) * TILE, (d.x1 + d.x2) / 2 * TILE + fan)); ny = (dcy < rcy ? R.y1 + inset : R.y2 - inset) * TILE - 14; }
      if (!dgBlocked(state.mapId, nx, ny)) break;
    }
    burst(m.x, m.y, '#a8a29e', 10, { speed: 90, glow: false });
    m.x = nx; m.y = ny; if (m.vx != null) { m.vx = 0; m.vy = 0; }
    burst(m.x, m.y, '#a8a29e', 14, { speed: 110, glow: false });
    spawnText(m.x, m.y - 44, `${m.name.split(' ')[0]} slips under the bars!`, '#fde68a', 13);
  });
}
export function dgBlocked(map, x, y) {
  if (!dgWalkable(map, x, y)) return true;
  const L = LAYOUTS[map], fy = y + 14;
  if (L.doors) for (const dr of L.doors) if (x > dr.x1 * TILE - 6 && x < dr.x2 * TILE + 6 && fy > dr.y1 * TILE && fy < dr.y2 * TILE && mdDoorShut(dr)) return true;
  return false;
}
export const mdBlocked = (x, y) => dgBlocked('millward', x, y);
// v0.27.9 is there open floor all the way between two points? (enemies only aggro, and only walk home, along clear floor)
export function dgLineClear(map, x1, y1, x2, y2) {
  const d = Math.hypot(x2 - x1, y2 - y1), n = Math.ceil(d / 12);
  for (let i = 1; i < n; i++) { const t = i / n; if (!dgWalkable(map, x1 + (x2 - x1) * t, y1 + (y2 - y1) * t)) return false; }
  return true;
}
export function mdClearAdds(boss) {
  const before = state.enemies.length;
  state.enemies = state.enemies.filter(e => !(e.add && (!boss || e.boss === boss.id)));
  if (state.enemies.length !== before) indexEnemies();
}
export function mdBossReset(e) {
  e.act = null; e.cast = null; e.ph = 1; e.phase2 = false;
  if (e.script === 'oldnine') { e.t1 = 6; e.t2 = 12; }
  else if (e.script === 'ivet') { e.t1 = 9; e.t2 = 5; }
  else if (e.script === 'krell') { e.t1 = 6; }
  else if (e.script === 'hagan') { e.t1 = 7; e.t2 = 4; e.t3 = 2; }
  else if (e.script === 'auger') { e.t1 = 5; e.t2 = 9; e.t3 = 12; }
  else if (e.script === 'aurel') { e.t1 = 7; e.t2 = 4; e.t3 = 16; e.ward = 0; e.wardUp = false; e.dormant = !dgState('shaft_nine').dead.sn_auger; }
  else if (AV_AI[e.script]) avBossReset(e);
  else if (SA_AI[e.script]) saBossReset(e);
  else { e.t1 = 6; e.t3 = 2.5; e.t4 = 18; }
  if (state.telegraphs) state.telegraphs = state.telegraphs.filter(t => t.owner !== e.id);
  if (enemyById[e.id] === e) mdClearAdds(e);
}
// leaving, wiping or hearthing out: every fight in the depot stands down (cleared rooms stay cleared)
export function mdStandDown() { dgStandDown('millward'); }
export function dgStandDown(map) {
  if (map === 'shaft_nine') snCancelEvent();
  for (const e of (enemiesByMap[map] || [])) {
    if (!e.alive) continue;
    e.inCombat = false; e.evading = false; e.threat = {}; e.cast = null; e.x = e.homeX; e.y = e.homeY;
    if (e._scaled) { e.maxHp = Math.round(e.maxHp / e._scaled); e._scaled = 0; }
    e.hp = e.maxHp; if (e.script) mdBossReset(e);
  }
  mdClearAdds();
}
export const partyAlive = () => state.party.filter(m => m.hp > 0);
export const yell = (e, text, color = '#fca5a5') => spawnText(e.x, e.y - 60, text, color, 15);
export function mdClampToRoom(e, x, y, pad = 40) {
  const r = mdRoomOf(e.homeX, e.homeY); if (!r) return { x, y };
  return { x: Math.max(r.x1 * TILE + pad, Math.min(r.x2 * TILE - pad, x)), y: Math.max(r.y1 * TILE + pad, Math.min(r.y2 * TILE - pad, y)) };
}
export function mdSpawnAdds(boss, kind, n) {
  const alive = partyAlive();
  for (let i = 0; i < n; i++) {
    let x, y;
    if (kind === 'drawcell') { x = MD.rig.x + (i % 2 ? 1 : -1) * (100 + Math.random() * 50); y = MD.rig.y + 34 + Math.random() * 24; }
    else { const r = MD.racks[(i * 3 + 1) % MD.racks.length]; x = r[0] * TILE; y = (r[1] + 1.4) * TILE; }
    const e = makeEnemy('md_add_' + (++G.mdAddSeq), 'millward', kind === 'drawcell' ? 'Ruptured Draw-Cell' : 'Meridian Cell Tech', kind, 'sprite_' + kind, boss.level - 1, x / TILE, y / TILE, 'normal', 'hostile');
    e.add = true; e.boss = boss.id; e.hard = boss.hard; e.inCombat = true; e.respawnTimer = Infinity; e.specialTimer = 1.5;
    if (kind === 'drawcell') { e.maxHp = e.hp = Math.round(e.maxHp * 0.5); e.damage = 0; }
    if (alive.length) e.threat[rnd(alive).id] = 5;
    state.enemies.push(e); burst(x, y, '#59e6ff', 14, { speed: 150 }); ring(x, y + 8, '#59e6ff', 6, 46, 0.4, 3);
  }
  indexEnemies();
}

// Grimfang's Den: a dead trapper's cache in a side passage, restocked each time Grimfang comes back
export function denStash() {
  if (state.denStash) return; state.denStash = true; Sfx.play('loot');
  const g = earnGold(12 + Math.floor(Math.random() * 14)); state.potions += 1; let note = `+${g.got}g, +1 potion`;
  if (Math.random() < 0.45) { const it = generateLoot(Math.max(4, Math.min(6, state.level)), Math.random() < 0.25 ? 'rare' : 'uncommon'); if (lootDrop(it, GD.stash.x, GD.stash.y)) note += ` · ${it.name}`; }
  burst(GD.stash.x, GD.stash.y - 10, '#fbbf24', 14, { speed: 120 });
  showToast(`🎒 Trapper’s cache: ${note}. It fills up again whenever Grimfang returns.`); saveGame(false);
}
export function shSpawnDiggers(boss, n) {
  const alive = partyAlive();
  for (let i = 0; i < n; i++) {
    const [tx, ty] = SH.addSpots[i % SH.addSpots.length];
    const e = makeEnemy('sh_add_' + (++G.mdAddSeq), 'slagborn_hollow', 'Slagborn Digger', 'digger', 'sprite_slagdigger', boss.level - 1, tx, ty, 'normal', 'hostile');
    e.add = true; e.boss = boss.id; e.hard = boss.hard; e.inCombat = true; e.respawnTimer = Infinity;
    if (alive.length) e.threat[rnd(alive).id] = 5;
    state.enemies.push(e); burst(e.x, e.y, '#a8a29e', 14, { speed: 140, glow: false }); shake(2, 0.15);
  }
  indexEnemies();
}
