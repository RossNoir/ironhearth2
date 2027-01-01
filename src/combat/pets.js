// Project Ironhearth · combat/pets.js: Ranger pets.
import * as Sfx from '../sfx.js';
import { ctx } from '../core/canvas.js';
import { state } from '../core/state.js';
import { dist, enemyById, getMapEnemies, getPlayer, getTargetEnemy, showToast, spawnText } from '../core/helpers.js';
import { fx, getMemberStats, memberLevel, rnd } from '../party/party.js';
import { saveGame } from '../core/game.js';
import { burst } from '../render/fx.js';
import { dealDamage } from './combat.js';
import { kickCast } from './stealth.js';
import { moveEntity, wading } from '../world/movement.js';
import { canKick } from './companions.js';
import { devOn } from '../core/dev.js';
import { creatureFrame } from '../render/entities.js';
import { drawSpriteOrFallback, headLift, lunge, startSwing } from '../render/sprites.js';
import { inWater } from '../render/entities.js';
import { renderTrainerModal } from '../ui/panels.js';

// ---------------- v0.17 RANGER COMPANIONS ----------------
// Every Ranger in the party (you or a hire) has one. Not a party slot: it lives on its owner (m.pet), fights the owner's
// target, can hold an enemy's attention (enemies may target it) and comes back by itself a few seconds after a fight.
export const PET_DEFS = {
  hound: { name: 'Hound', icon: '🐕', hp: 0.72, dmg: 0.19, threat: 3.8, atk: 1.5, reach: 40, speed: 205, armor: 0.85, blurb: 'Sturdy. Holds a foe’s attention.' },
  hawk:  { name: 'Hawk',  icon: '🦅', hp: 0.38, dmg: 0.19, threat: 1.0, atk: 1.5, reach: 120, speed: 240, armor: 1, fly: true, kick: true, blurb: 'Fragile. Strikes from the air and screeches casters quiet.' },
  lynx:  { name: 'Lynx',  icon: '🐈', hp: 0.50, dmg: 0.28, threat: 1.3, atk: 1.3, reach: 40, speed: 225, armor: 1, blurb: 'Hits hardest.' }
};
export const PET_KINDS = Object.keys(PET_DEFS);
export function makePet(m, kind) {
  const def = PET_DEFS[kind], mh = Math.round(m.maxHp * def.hp);
  return { id: m.id + '_pet', isPet: true, ownerId: m.id, kind, cls: 'pet', name: m.id === 'main' ? def.name : `${m.name.split(' ')[0]}’s ${def.name}`,
    x: m.x - 26, y: m.y + 18, hp: mh, maxHp: mh, facing: 1, animPhase: Math.random() * 4, atkT: 1, kickCd: 0, buffs: {}, level: memberLevel(m), reviveT: null };
}
export const petOwner = pt => state.party.find(m => m.id === pt.ownerId);
export function petMove(pt, dx, dy) { moveEntity(pt, dx, dy); if (Math.abs(dx) > 0.2) pt.facing = dx > 0 ? 1 : -1; }
export function petTarget(pt, m) {
  if (pt.sicId) { const e = enemyById[pt.sicId]; if (e && e.alive && !e.evading && e.map === state.mapId) return e; pt.sicId = null; }
  if (m.hold) return null;
  const t = getTargetEnemy(); if (t && t.inCombat && !t.evading) return t;
  return getMapEnemies().find(e => e.alive && e.inCombat && !e.evading && dist(m, e) < 420) || null;
}
export function updatePets(dt, inCombat) {
  for (const m of state.party) {
    if (m.cls !== 'ranger') { m.pet = null; continue; }
    const kind = m.id === 'main' ? (state.petKind || 'hound') : (m.petKind || (m.petKind = rnd(PET_KINDS)));
    if (!m.pet || m.pet.kind !== kind) m.pet = makePet(m, kind);
    const pt = m.pet, def = PET_DEFS[kind];
    pt.level = memberLevel(m);
    const mh = Math.max(1, Math.round(m.maxHp * def.hp * (1 + fx(m, 'petHpPct')))); if (pt.maxHp !== mh) { pt.hp = Math.round(pt.hp / pt.maxHp * mh); pt.maxHp = mh; }
    if (pt.swingT > 0) pt.swingT -= dt; if (pt.kickCd > 0) pt.kickCd -= dt; if (pt.wrathT > 0) pt.wrathT -= dt;
    if (pt.hp <= 0) {   // down: back on its feet a few seconds after the fight
      if (inCombat) pt.reviveT = 4;
      else { pt.reviveT = (pt.reviveT == null ? 4 : pt.reviveT) - dt; if (pt.reviveT <= 0) { pt.hp = Math.round(pt.maxHp * 0.5); pt.reviveT = null; pt.x = m.x - 26; pt.y = m.y + 18; spawnText(pt.x, pt.y - 30, `${def.name} is back`, '#bef264', 11); } }
      continue;
    }
    if (!inCombat) pt.hp = Math.min(pt.maxHp, pt.hp + pt.maxHp * 0.08 * dt);
    if (dist(pt, m) > 600) { pt.x = m.x - 26; pt.y = m.y + 18; }
    const t = petTarget(pt, m);
    if (t) {
      const d = dist(pt, t);
      if (d > def.reach) { petMove(pt, (t.x - pt.x) / d * def.speed * dt, (t.y - pt.y) / d * def.speed * dt); pt.animPhase += dt * 7; }
      else { pt.animPhase += dt * 2; if (Math.abs(t.x - pt.x) > 2) pt.facing = t.x > pt.x ? 1 : -1; }
      pt.atkT -= dt;
      if (pt.atkT <= 0 && d <= def.reach + 12) {
        pt.atkT = def.atk;
        const pow = getMemberStats(m).power * def.dmg * (1 + fx(m, 'petDmgPct')) * (pt.wrathT > 0 ? 2 : 1);
        startSwing(pt, t); dealDamage(pt, t, pow, def.threat * (1 + fx(m, 'petThreatPct')), false, '#d9f99d');
      }
      if (def.kick && state.aiOptions.autoInterrupt && pt.kickCd <= 0 && d < 170 && canKick(pt, t)) { pt.kickCd = 12; if (kickCast(pt, t, 1.8)) spawnText(pt.x, pt.y - 34, 'SCREECH!', '#fde68a', 12); }
    } else {
      const fx0 = m.x - 30 * (m.facing || 1), fy0 = m.y + 20, d = Math.hypot(fx0 - pt.x, fy0 - pt.y);
      if (d > 18) { const sp = Math.min(def.speed, 60 + d * 3); petMove(pt, (fx0 - pt.x) / d * sp * dt, (fy0 - pt.y) / d * sp * dt); pt.animPhase += dt * 6; }
      else pt.animPhase += dt * 1.5;
    }
  }
}
export function petSic(m, target) {   // Sic 'Em: the pet leaps onto the target, hits hard and grabs its attention
  const pt = m.pet; if (!pt || pt.hp <= 0 || !target) return;
  const def = PET_DEFS[pt.kind], d = dist(pt, target);
  if (d > def.reach) { const k = Math.max(0, (d - def.reach * 0.8) / d); pt.x += (target.x - pt.x) * k; pt.y += (target.y - pt.y) * k; }
  burst(pt.x, pt.y, '#d9f99d', 12, { speed: 150, life: 0.4 });
  pt.sicId = target.id; pt.atkT = def.atk;
  const pow = getMemberStats(m).power * 1.25 * (1 + fx(m, 'petDmgPct')) * (1 + fx(m, 'dmgPct:sicEm'));
  startSwing(pt, target); dealDamage(pt, target, pow, (def.threat + 1.5) * (1 + fx(m, 'petThreatPct')), false, '#bef264');
  if (fx(m, 'bestialWrath')) { pt.wrathT = 6; spawnText(pt.x, pt.y - 34, 'BESTIAL WRATH!', '#bef264', 13); }
  if (def.kick && target.alive && target.cast) kickCast(pt, target, 1.8);
  Sfx.play('bark');
}
export function petTakeHit(pt, raw) {
  if (pt.hp <= 0 || devOn('god')) return;
  const m = petOwner(pt), def = PET_DEFS[pt.kind];
  const dmg = Math.max(1, Math.round(raw * def.armor * Math.max(0.5, 1 + (m ? fx(m, 'petDmgTaken') : 0))));
  pt.hp = Math.max(0, pt.hp - dmg); pt.hurtAt = state.time;
  spawnText(pt.x, pt.y - 22, `-${dmg}`, '#fca5a5', 11);
  if (pt.hp <= 0) { pt.reviveT = 4; pt.sicId = null; spawnText(pt.x, pt.y - 34, `${def.name} is down`, '#94a3b8', 12); burst(pt.x, pt.y, '#94a3b8', 10, { speed: 80, glow: false, life: 0.6 }); }
}
export function drawPet(pt) {
  const def = PET_DEFS[pt.kind], down = pt.hp <= 0, fly = def.fly && !down, key = 'sprite_pet_' + pt.kind, lift = headLift(key, 42);
  const hover = fly ? 22 + Math.sin(state.time * 3 + pt.animPhase) * 4 : 0, [lx, ly] = lunge(pt);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)'; ctx.beginPath(); ctx.ellipse(pt.x, pt.y + 14, fly ? 10 : 15, fly ? 4 : 6, 0, 0, Math.PI * 2); ctx.fill();
  if (down) ctx.globalAlpha = 0.45;
  const body = () => drawSpriteOrFallback(key, pt.x + lx, pt.y - hover + ly, 42, 42, pt.facing, fly ? state.time * 6 : pt.animPhase, () => {
    ctx.fillStyle = '#7a5232'; ctx.fillRect(pt.x - 10, pt.y - 6 - hover, 20, 12);
  }, false, creatureFrame(pt, key));
  if (!fly && !down && wading(pt)) inWater(pt.x + lx, pt.y + 8, 13, body); else body();
  ctx.globalAlpha = 1;
  if (down) { ctx.font = '12px Inter'; ctx.textAlign = 'center'; ctx.fillText('💤', pt.x, pt.y - 20 - lift); return; }
  if (pt.hp < pt.maxHp) { const y = pt.y - hover - 24 - lift; ctx.fillStyle = 'rgba(2, 6, 23, 0.8)'; ctx.fillRect(pt.x - 13, y, 26, 4); ctx.fillStyle = '#84cc16'; ctx.fillRect(pt.x - 13, y, 26 * pt.hp / pt.maxHp, 4); }
}
export function choosePet(kind) {
  if (!PET_DEFS[kind] || getPlayer().cls !== 'ranger') return;
  state.petKind = kind; Sfx.play('bark'); showToast(`${PET_DEFS[kind].icon} Your ${PET_DEFS[kind].name} trots over.`); saveGame(false); renderTrainerModal();
}
