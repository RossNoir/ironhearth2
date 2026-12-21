// Project Ironhearth · combat/companions.js: Hire AI: formation, targets, kiting.
import { TILE } from '../core/canvas.js';
import { state } from '../core/state.js';
import { CLASS_DEFS } from '../data/classes.js';
import { dist, getMapEnemies, getPlayer, getTargetEnemy } from '../core/helpers.js';
import { autoHit, getHealTarget, useSkill } from './combat.js';
import { partyFighting } from './stealth.js';
import { getTopThreatMember, moveEntity } from '../world/movement.js';
import { dodgeMove, dodgeVec } from '../dungeons/dungeons.js';

export const FORMATION = [[0, 0], [-46, 28], [46, 28], [-34, -32], [34, -32]];
// a hire spots an enemy cast a beat after it starts (0.4–1s; a boss's big cast can take them up to ~1.8s), like a person would
export function canKick(m, t) {
  if (!t || !t.cast) return false;
  const r = t.cast.react || (t.cast.react = {}); if (r[m.id] == null) r[m.id] = t.tier === 'boss' ? 0.5 + Math.random() * 1.3 : 0.4 + Math.random() * 0.6;
  return t.cast.timer >= r[m.id];
}
export function updateCompanionAI(m, idx, dt) {
  const player = getPlayer(), def = CLASS_DEFS[m.cls], [ox, oy] = FORMATION[idx] || [0, 44];
  // v0.17: while you sneak in Shadow your hires wait where they stood (and catch up if you get far away); a fight breaks it
  if (state.stealth && !state.stealth.combat && !m.hold && !partyFighting()) m.hold = { x: m.x, y: m.y };
  if (m.hold) {
    if (!state.stealth || partyFighting()) m.hold = null;
    else {
      if (dist(player, m.hold) > 15 * TILE) m.hold = { x: player.x + ox, y: player.y + oy };
      const d = Math.hypot(m.hold.x - m.x, m.hold.y - m.y);
      if (d > 14) { cMove(m, (m.hold.x - m.x) / d * 175 * dt, (m.hold.y - m.y) / d * 175 * dt, dt); m.animPhase += dt * 5; } else m.animPhase += dt * 1.8;
      return;
    }
  }
  if (dist(m, player) > 560) { m.x = player.x + ox; m.y = player.y + oy; } // never lose a companion behind a building
  const dv = state.telegraphs.length ? dodgeVec(m) : null;
  if (state.stance === 'REGROUP' && !state.party.some(q => q.hp > 0 && state.time - (q.hurtAt || -9) < 1.5)) {
    if (dv) { dodgeMove(m, dv, dt); return; }
    const fx = player.x + ox * 0.9, fy = player.y + oy * 0.8, d = Math.hypot(fx - m.x, fy - m.y);
    if (d > 14) { cMove(m, ((fx - m.x) / d) * 205 * dt, ((fy - m.y) / d) * 205 * dt, dt); m.animPhase += dt * 6; }
    else m.animPhase += dt * 1.8;
    return;
  }

  // Only assist against enemies already in combat (prevents AI from pulling neutral Yellow mobs!)
  let target = getTargetEnemy();
  if (!target || !target.inCombat || target.evading) target = getMapEnemies().find(e => e.alive && e.inCombat && !e.evading && dist(player, e) < 420) || null;
  // damage dealers peel onto a boss's adds (draw-cells crawling to Prest, techs mending Ivet); the tank stays put
  if (m.cls !== 'vanguard' && target && target.tier === 'boss') { const add = getMapEnemies().find(e => e.alive && e.add && e.boss === target.id && dist(m, e) < 460); if (add) target = add; }
  // staggered openers: each hire waits a beat before using abilities on a new fight (they don't all fire at once)
  if (target && !m._engaged) { m._engaged = true; m.openDelay = 0.6 + idx * 0.45 + Math.random() * 0.8; }
  if (!target) m._engaged = false;
  if (m.openDelay > 0) m.openDelay -= dt;
  const holdSkills = m.openDelay > 0 && !(m.cls === 'mender' && getHealTarget(m) && getHealTarget(m).hp / getHealTarget(m).maxHp < 0.5);
  if (holdSkills) { if (dv) dodgeMove(m, dv, dt); else companionMove(m, target, def, dt, player, ox, oy); return; }

  if (m.cls === 'mender') {
    const lowest = getHealTarget(m);
    if (lowest && lowest.hp / lowest.maxHp < 0.65) {
      if (m.cooldowns[5] <= 0 && lowest.hp / lowest.maxHp < 0.35) useSkill(m, 5);
      else if (m.cooldowns[3] <= 0 && state.party.filter(p => p.hp > 0 && p.hp / p.maxHp < 0.6).length >= 3) useSkill(m, 3);
      else if (m.cooldowns[0] <= 0) useSkill(m, 0);
      else if (m.cooldowns[1] <= 0 && lowest.buffs.renew <= 0) useSkill(m, 1);
    }
    if (target && state.aiOptions.autoInterrupt && canKick(m, target) && m.cooldowns[4] <= 0 && dist(m, target) <= def.range) useSkill(m, 4, target);
    if (target && state.aiOptions.aggressiveDps && lowest && lowest.hp / lowest.maxHp > 0.75 && dist(m, target) <= def.range && m.cooldowns[2] <= 0) useSkill(m, 2, target);
  } else if (m.cls === 'vanguard' && target) {
    if (m.hp / m.maxHp < 0.42 && m.cooldowns[5] <= 0) useSkill(m, 5);
    if (state.aiOptions.autoTaunt && m.cooldowns[3] <= 0) {
      // a hired tank peels anything that is hitting a non-tank
      const loose = getMapEnemies().find(e => { if (!e.alive || !e.inCombat || e.evading || dist(m, e) > 185) return false; const t = getTopThreatMember(e); return t && t.cls !== 'vanguard' && !(t.isPet && t.kind === 'hound'); });
      if (loose) useSkill(m, 3, loose);
    }
    if (state.aiOptions.autoInterrupt && canKick(m, target) && dist(m, target) < 80 && m.cooldowns[4] <= 0) useSkill(m, 4, target);
    if (dist(m, target) <= def.range + 15) {
      if (m.cooldowns[0] <= 0) useSkill(m, 0, target);
      else if (m.cooldowns[1] <= 0 && m.res >= 20) useSkill(m, 1, target);
      else if (m.cooldowns[2] <= 0 && m.res >= 15) useSkill(m, 2);
    }
  } else if (m.cls === 'arcanist' && target) {
    if (state.aiOptions.autoInterrupt && canKick(m, target) && m.cooldowns[4] <= 0 && dist(m, target) <= 250) useSkill(m, 4, target);
    else if (dist(m, target) <= def.range) {
      if (m.hp / m.maxHp < 0.5 && m.cooldowns[3] <= 0) useSkill(m, 3);
      else if (m.cooldowns[5] <= 0 && (target.tier !== 'normal' || target.elite)) useSkill(m, 5, target);
      else if (m.cooldowns[2] <= 0) useSkill(m, 2, target);
      else if (m.cooldowns[0] <= 0) useSkill(m, 0, target, true);
    }
  } else if (m.cls === 'ranger' && target) {
    const d = dist(m, target), top = getTopThreatMember(target);
    if (state.aiOptions.autoInterrupt && canKick(m, target) && m.cooldowns[4] <= 0 && d <= 250) useSkill(m, 4, target);
    else if (m.cooldowns[2] <= 0 && m.pet && m.pet.hp > 0 && d <= 260) useSkill(m, 2, target);
    else if (top === m && d < 90 && m.cooldowns[3] <= 0) useSkill(m, 3, target);
    else if (d <= 74 && m.cooldowns[1] <= 0) useSkill(m, 1, target);
    else if (d <= 250) {
      const pack = getMapEnemies().filter(e => e.alive && e.inCombat && !e.evading && dist(e, target) < 115).length;
      if (m.cooldowns[5] <= 0 && ((target.tier !== 'normal' || target.elite) || pack >= 3)) useSkill(m, 5, target);
      else if (m.cooldowns[0] <= 0) useSkill(m, 0, target);
    }
  } else if (m.cls === 'con' && target) {
    const d = dist(m, target), top = getTopThreatMember(target);
    const pack = getMapEnemies().filter(e => e.alive && e.inCombat && !e.evading && dist(e, m) < 95).length;
    if (top === m && m.cooldowns[3] <= 0 && ((target.tier !== 'normal' || target.elite) || m.hp / m.maxHp < 0.7)) useSkill(m, 3);
    else if (state.aiOptions.autoInterrupt && canKick(m, target) && m.cooldowns[4] <= 0 && d <= 80) useSkill(m, 4, target);
    else if (d <= 74) {
      if (m.cooldowns[2] <= 0 && top !== m && m._ambushed !== target.id) { if (useSkill(m, 2, target)) m._ambushed = target.id; }   // a hired Con opens with Ambush once per foe
      else if (m.cooldowns[5] <= 0 && (pack >= 2 || (target.tier !== 'normal' || target.elite))) useSkill(m, 5);
      else if (m.cooldowns[0] <= 0) useSkill(m, 0, target);
    }
  }

  if (dv) { dodgeMove(m, dv, dt); m.autoTimer -= dt; } else companionMove(m, target, def, dt, player, ox, oy);
}
// a companion pushing into a wall corner for over a second (dungeon corridors) catches up to you
export function cMove(m, dx, dy, dt) {
  const x0 = m.x, y0 = m.y; moveEntity(m, dx, dy);
  if (Math.abs(m.x - x0) + Math.abs(m.y - y0) < 0.01) { m._stuck = (m._stuck || 0) + dt; if (m._stuck > 1.2) { const p = getPlayer(); m.x = p.x; m.y = p.y + 8; m._stuck = 0; } }
  else m._stuck = 0;
}
export function companionMove(m, target, def, dt, player, ox, oy) {
  if (target) {
    const d = dist(m, target);
    // v0.17: a Con slips round behind whatever the target is fighting
    const top = m.cls === 'con' ? getTopThreatMember(target) : null;
    if (top && top !== m && d < 170) {
      let bx = target.x - top.x, by = target.y - top.y; const L = Math.hypot(bx, by) || 1;
      const gx = target.x + bx / L * 30, gy = target.y + by / L * 30, gd = Math.hypot(gx - m.x, gy - m.y);
      if (gd > 10) { cMove(m, (gx - m.x) / gd * 170 * dt, (gy - m.y) / gd * 170 * dt, dt); m.animPhase += dt * 5.5; } else m.animPhase += dt * 1.8;
    }
    else if (d > def.range - 15) { cMove(m, ((target.x - m.x) / d) * 165 * dt, ((target.y - m.y) / d) * 165 * dt, dt); m.animPhase += dt * 5.5; }
    else m.animPhase += dt * 1.8;
    m.autoTimer -= dt;
    if (m.autoTimer <= 0 && d <= def.range + 14) {
      m.autoTimer = 1.35;
      autoHit(m, target, 0.65, 0.72, m.cls === 'vanguard' ? 1.8 : 1.0, '#cbd5e1');
    }
  } else {
    const fx = player.x + ox, fy = player.y + oy, d = Math.hypot(fx - m.x, fy - m.y);
    if (d > 20) { cMove(m, ((fx - m.x) / d) * 175 * dt, ((fy - m.y) / d) * 175 * dt, dt); m.animPhase += dt * 5; }
    else m.animPhase += dt * 1.8;
  }
}
