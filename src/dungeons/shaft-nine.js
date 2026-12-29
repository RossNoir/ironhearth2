// Project Ironhearth · dungeons/shaft-nine.js: Shaft Nine: the rescue event, the ride and the strongbox.
import * as Sfx from '../sfx.js';
import { G } from '../core/g.js';
import { TILE, canvas, ctx } from '../core/canvas.js';
import { state } from '../core/state.js';
import { dgState } from './dungeon-state.js';
import { ALL_CLASSES } from '../data/classes.js';
import { MAPS, SN } from '../world/maps.js';
import { makeItem } from '../items/loot.js';
import { dist, getMapEnemies, getPlayer, indexEnemies, showToast, spawnText } from '../core/helpers.js';
import { rnd } from '../party/party.js';
import { makeEnemy } from '../world/spawn.js';
import { saveGame } from '../core/game.js';
import { camAxis, hudInset } from '../world/travel.js';
import { updateQuestProgress } from '../quests/engine.js';
import { burst, levelBeam, shake } from '../render/fx.js';
import { dealDamage, earnGold, lootDrop } from '../combat/combat.js';
import { partyFighting } from '../combat/stealth.js';
import { moveEntity } from '../world/movement.js';
import { FORMATION } from '../combat/companions.js';
import { partyAlive } from './dungeons.js';
import { DUNGEON_DEFS } from './defs.js';
import { drawSpriteOrFallback, headLift, lunge, startSwing } from '../render/sprites.js';
import { refreshBagBadge } from '../ui/bag.js';

// ---------------- v0.18 SHAFT NINE: the rescue, the lifts, the Paymaster's strongbox ----------------
export const SN_MINERS = ['Bram Torin', 'Mads Keld', 'Dov Ossa', 'Rett Halden', 'Tam Griggs', 'Kel Venn'];
export const SN_WAVES = [[0, ['crawler', 'crawler', 'crawler']], [14, ['snwarden', 'rifleman']], [28, ['crawler', 'crawler', 'driller']], [42, ['snwarden', 'rifleman', 'rifleman']]];
export const SN_NAMES = { crawler: 'Silver Crawler', snwarden: 'Deepvein Shaft-Warden', rifleman: 'Halcyon Rifleman', driller: 'Hollowforged Driller', drawcell: 'Ruptured Draw-Cell' };
export function snCancelEvent() {
  if (!G.snEvent && !G.snMiners.some(m => !m.leaving)) return;
  G.snEvent = null; G.snMiners = G.snMiners.filter(m => m.leaving); state.enemies = state.enemies.filter(e => e.boss !== 'sn_rescue'); indexEnemies();
}
export function snSpawnAdds(boss, kind, n, at) {
  const D = DUNGEON_DEFS.shaft_nine, hard = dgState('shaft_nine').mode === 'hard', alive = partyAlive();
  for (let i = 0; i < n; i++) {
    const [tx, ty] = at ? at[i % at.length] : kind === 'drawcell' ? SN.cellSpots[(Math.random() * SN.cellSpots.length) | 0] : [SN.aurel[0] - 3 + i * 6, SN.aurel[1] + 1.5];
    const lv = (boss.level || (17 + (hard ? 4 : 0))) - 1;
    const e = makeEnemy('sn_add_' + (++G.mdAddSeq), 'shaft_nine', SN_NAMES[kind], kind, 'sprite_' + kind, lv, tx, ty, 'normal', 'hostile');
    D.tune(e, kind); if (hard) { e.maxHp = e.hp = Math.round(e.maxHp * 1.15); e.damage = Math.round(e.damage * 1.12); }
    e.add = true; e.boss = boss.id; e.hard = hard; e.inCombat = true; e.respawnTimer = Infinity; e.specialTimer = 2 + Math.random() * 3;
    if (alive.length && kind !== 'drawcell') e.threat[rnd(alive).id] = 5;
    state.enemies.push(e); burst(e.x, e.y, kind === 'drawcell' ? '#59e6ff' : '#a8a29e', 12, { speed: 130, glow: kind === 'drawcell' });
  }
  indexEnemies();
}
// the defend-while-you-free-them event in the prisoners' cut
export function snStartEvent() {
  const d = dgState('shaft_nine'); if (G.snEvent || d.rescued) return;
  G.snEvent = { t: 0, wave: 0, freed: new Set(), doneT: 0 }; G.snMiners = [];
  Sfx.play('boss_phase'); shake(3, 0.3); showToast('⛓️ The cartel heard the chains. Hold the cut while you break all six shackles!');
  spawnText(49 * TILE, 40 * TILE, 'THE CARTEL IS COMING!', '#fca5a5', 16);
}
export function snFree(i) {
  if (!G.snEvent || G.snEvent.freed.has(i)) return;
  G.snEvent.freed.add(i); const [x, y] = SN.shackles[i];
  G.snMiners.push({ id: 'snm_' + i, isPet: true, miner: true, cls: 'pet', name: SN_MINERS[i], sprite: 'sprite_miner' + (i % 3), x: x * TILE, y: (y + (y > 44 ? -1.4 : 1.4)) * TILE, facing: 1, animPhase: Math.random() * 4, atkT: 1, buffs: {}, level: state.level, leaving: false });
  burst(x * TILE, y * TILE, '#cbd5e1', 14, { speed: 140, glow: false }); Sfx.play('interrupt');
  spawnText(x * TILE, (y - 1) * TILE, `${SN_MINERS[i]} is free!`, '#86efac', 13);
  updateQuestProgress('inspect', 'shackle');
}
export function snTick(dt) {
  if (state.mapId !== 'shaft_nine') return;
  const d = dgState('shaft_nine'), hard = d.mode === 'hard';
  if (G.snEvent) {
    G.snEvent.t += dt;
    const W = SN_WAVES[G.snEvent.wave];
    if (W && G.snEvent.t >= W[0]) {
      const kinds = hard ? W[1].concat(['crawler']) : W[1];
      kinds.forEach((k, i) => snSpawnAdds({ id: 'sn_rescue', level: 17 + (hard ? 4 : 0) + 1 }, k, 1, [SN.waveSpots[(G.snEvent.wave + i) % SN.waveSpots.length]]));
      G.snEvent.wave++; Sfx.play('enemy_cast');
    }
    const adds = getMapEnemies().some(e => e.alive && e.boss === 'sn_rescue');
    if (G.snEvent.freed.size === 6 && G.snEvent.wave >= SN_WAVES.length && !adds) {
      d.rescued = true; G.snEvent = null; const g = earnGold(hard ? 90 : 50);
      showToast(`⛓️ All six miners are free! The cut is yours. +${g.got}g`); Sfx.play('quest_complete'); levelBeam(getPlayer(), true);
      G.snMiners.forEach((m, k) => { m.leaving = true; m.leaveT = 7 + k * 0.4; });
      if (G.snMiners[0]) state.delayed.push({ t: 0.8, fn: () => spawnText(G.snMiners[0].x, G.snMiners[0].y - 40, 'Hild sent you? ...Then we go up. Now.', '#bbf7d0', 13) });
      saveGame(false);
    }
  }
  for (const m of G.snMiners) {   // freed miners pitch in (weakly), then make for the lift
    m.animPhase += dt * 3; if (m.swingT > 0) m.swingT -= dt;
    if (m.leaving) { m.leaveT -= dt; const gx = 61 * TILE, gy = 44 * TILE, dd = Math.hypot(gx - m.x, gy - m.y); if (dd > 10) { moveEntity(m, (gx - m.x) / dd * 120 * dt, (gy - m.y) / dd * 120 * dt); m.facing = 1; } continue; }
    const t = getMapEnemies().filter(e => e.alive && !e.evading && e.inCombat && dist(e, m) < 320).sort((a, b) => dist(a, m) - dist(b, m))[0];
    if (!t) continue;
    const dd = dist(m, t);
    if (dd > 44) { moveEntity(m, (t.x - m.x) / dd * 140 * dt, (t.y - m.y) / dd * 140 * dt); m.facing = t.x > m.x ? 1 : -1; }
    else { m.atkT -= dt; if (m.atkT <= 0) { m.atkT = 1.6; startSwing(m, t); dealDamage(m, t, (6 + state.level * 1.6) * (hard ? 1.3 : 1), 0.3, false, '#bbf7d0'); } }
  }
  G.snMiners = G.snMiners.filter(m => !m.leaving || m.leaveT > 0);
}
export function snRide(L) {
  if (partyFighting()) { showToast('⛓️ Not with a fight on. The cage won’t wait for you.'); Sfx.play('ui_error'); return; }
  const [tx, ty] = L.to;
  state.party.forEach((m, i) => { const o = FORMATION[i] || [0, 0]; m.x = tx * TILE + o[0] * 0.6; m.y = ty * TILE + o[1] * 0.6; m.hold = null; if (m.pet) { m.pet.x = m.x - 26; m.pet.y = m.y + 18; } });
  const p = getPlayer(), map = MAPS.shaft_nine; state.camera.x = camAxis(p.x, map.w, canvas.width, hudInset.l, hudInset.r); state.camera.y = camAxis(p.y, map.h, canvas.height, hudInset.t, hudInset.b);
  state.lastSubzoneId = null; state.targetEnemyId = null; Sfx.play('zone'); shake(2, 0.3);
  spawnText(p.x, p.y - 40, ty > L.y ? '▼ down the shaft' : '▲ up the shaft', '#cbd5e1', 13); saveGame(false);
}
export function snOpenBox() {
  const d = dgState('shaft_nine'), hard = d.mode === 'hard'; if (!d.key || d.box) return;
  d.box = true; const g = earnGold(hard ? 130 : 75); state.potions += 1; Sfx.play('loot'); burst(SN.box.x, SN.box.y - 16, '#fbbf24', 22, { speed: 150 });
  const it = makeItem(Math.random() < 0.6 ? getPlayer().cls : rnd(ALL_CLASSES), rnd(['weapon', 'armor', 'boots', 'ring']), hard && Math.random() < 0.3 ? 'epic' : 'rare', DUNGEON_DEFS.shaft_nine.ilvl[hard ? 'hard' : 'normal'] + 1);
  const got = lootDrop(it, SN.box.x, SN.box.y);
  const ingot = () => ({ uid: 'jnk_' + Date.now() + '_' + Math.floor(Math.random() * 99999), name: 'Deep Silver Ingot', slot: 'junk', rarity: 'poor', level: 18, value: hard ? 64 : 40, power: 0, hp: 0 });
  state.bag.push(ingot(), ingot()); refreshBagBadge();
  showToast(`🧰 The Paymaster’s strongbox: +${g.got}g, +1 potion, 2 Deep Silver Ingots${got ? ' · ' + it.name : ''}`); saveGame(false);
}
export function snDrawables(list) {
  const d = dgState('shaft_nine');
  if (!d.rescued) SN.shackles.forEach(([x, y], i) => {   // still chained (or just freed)
    if (G.snEvent && G.snEvent.freed.has(i)) return;
    const my = (y + (y > 44 ? -1.2 : 1.2)) * TILE;
    list.push({ y: my, t: 5, o: () => {
      ctx.strokeStyle = '#6a6e78'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x * TILE, y * TILE + (y > 44 ? -8 : 8)); ctx.lineTo(x * TILE + 6, my - 4); ctx.stroke();
      ctx.globalAlpha = 0.9; drawSpriteOrFallback('sprite_miner' + (i % 3), x * TILE + 6, my - 2, 44, 44, i % 2 ? -1 : 1, 0, () => {}); ctx.globalAlpha = 1;
      ctx.fillStyle = '#cbd5e1'; ctx.font = '700 9px Inter'; ctx.textAlign = 'center'; ctx.fillText(SN_MINERS[i], x * TILE + 6, my + 30);
    } });
  });
  G.snMiners.forEach(m => list.push({ y: m.y, t: 5, o: () => {
    const [lx, ly] = lunge(m); if (m.leaving && m.leaveT < 1) ctx.globalAlpha = Math.max(0, m.leaveT);
    drawSpriteOrFallback(m.sprite, m.x + lx, m.y - 4 + ly + Math.sin(m.animPhase) * 1.5, 48, 48, m.facing, m.animPhase, () => {});
    ctx.fillStyle = '#bbf7d0'; ctx.font = '700 9px Inter'; ctx.textAlign = 'center'; ctx.fillText(m.name, m.x, m.y - 28 - headLift(m.sprite)); ctx.globalAlpha = 1;
  } }));
}
