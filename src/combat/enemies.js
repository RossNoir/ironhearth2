// Project Ironhearth · combat/enemies.js: Enemy AI, respawns and stalker pounces.
import * as Sfx from '../sfx.js';
import { TILE } from '../core/canvas.js';
import { state } from '../core/state.js';
import { LAYOUTS, MAPS } from '../world/maps.js';
import { dist, enemyById, getMapEnemies, getPlayer, spawnText } from '../core/helpers.js';
import { rnd } from '../party/party.js';
import { addFx, burst, ring, shake } from '../render/fx.js';
import { dealDamage } from './combat.js';
import { breakStealth } from './stealth.js';
import { blockedAt, damagePartyMember, getTopThreatMember } from '../world/movement.js';
import { dgBlocked, dgLineClear, mdBossReset, partyAlive, tgPush } from '../dungeons/dungeons.js';
import { BOSS_AI } from '../dungeons/bosses.js';
import { AV_AI } from '../dungeons/assay-vault.js';
import { SA_AI } from '../dungeons/sunken-archive.js';
import { devOn } from '../core/dev.js';
import { wfById, wfTakeHit } from '../world/wayfarers.js';
import { hitFlash, onCam, startSwing } from '../render/sprites.js';
import { showTip } from '../ui/tips.js';
import { QUEST_DEFS } from '../data/quests.js';

export function stalkerPounce(e, v) {
  const a = Math.atan2(v.y - e.y, v.x - e.x), fx0 = e.x, fy0 = e.y;
  e.x = v.x - Math.cos(a) * 30; e.y = v.y - Math.sin(a) * 30; e.facing = Math.cos(a) > 0 ? 1 : -1;
  damagePartyMember(v, e.damage * (e.tier === 'rare' ? 1.6 : 1.45));
  const l = state.tgLog || (state.tgLog = {}); l.pounce = (l.pounce || 0) + 1;
  spawnText(e.x, e.y - 36, 'POUNCE!', '#e2e8f0', 13); burst(fx0, fy0 + 10, '#cbd5e1', 10, { speed: 90, glow: false, life: 0.5 }); shake(2, 0.15);
  showTip('pounce');
}
// v0.26.2 open-world enemies can't cast or lay telegraphs at someone who has walked away, and they give up a chase once nobody is near
const OW_CHASE_DROP = 16 * TILE, OW_CHASE_T = 4, TG_REACH = 13 * TILE;
const openFoe = e => !MAPS[e.map].dungeon && !e.script && e.tier !== 'boss';
const castReach = e => (e.ranged ? e.ranged + 120 : 42 + 90);
export const RESPAWN_CLEAR = 10 * TILE, RESPAWN_CALM = 6;   // respawns wait for you to leave, then stay calm briefly
// v0.27.5 a quest-gated enemy only exists while its quest is active and unfinished (Tallymaster Crane); otherwise it is simply not there
const gateOpen = e => { const a = state.quests.active[e.questGate], d = QUEST_DEFS[e.questGate]; return !!(a && d && d.objectives.some(o => (a.progress[o.id] || 0) < o.required)); };
export function updateEnemy(e, dt) {
  if (e.questGate && !gateOpen(e)) { e.alive = false; e.inCombat = false; e.threat = {}; e.cast = null; e.respawnTimer = 0.1; return; }
  if (!e.alive) {
    e.respawnTimer -= dt;
    if (e.respawnTimer <= 0) {
      // no pop-ins: wait until nobody in the party is near the spawn point (~10 tiles)
      if (e.map === state.mapId && state.party.some(m => m.hp > 0 && Math.hypot(m.x - e.homeX, m.y - e.homeY) < RESPAWN_CLEAR)) { e.respawnTimer = 1; return; }
      e.alive = true; e.hp = e.maxHp; e.x = e.homeX; e.y = e.homeY;
      if (e._scaled) { e.maxHp = Math.round(e.maxHp / e._scaled); e._scaled = 0; }
      e.hp = e.maxHp; e.inCombat = false; e.evading = false; e.threat = {}; e.cast = null; e.calm = RESPAWN_CALM; e.picked = false;
      e.burnTimer = 0; e.burnDmg = 0; e.burnSrc = null; e.slowTimer = 0; e.stunTimer = 0; e.wfTag = null;
    }
    return;
  }
  if (e.calm > 0) e.calm -= dt;
  if (e.tier !== 'normal' || e.elite) {   // bosses, rares and elites grow with the size of your party
    if (e.inCombat && !e._scaled) { const k = 1 + 0.5 * Math.max(0, state.party.filter(m => m.hp > 0).length - 1); e._scaled = k; e.maxHp = Math.round(e.maxHp * k); e.hp = Math.round(e.hp * k); }
    else if (!e.inCombat && e._scaled) { e.maxHp = Math.round(e.maxHp / e._scaled); e.hp = Math.min(e.maxHp, Math.round(e.hp / e._scaled)); e._scaled = 0; }
  }
  e.animPhase += dt * 2.5;
  if (e.firstSpecial) { if (e.inCombat && !e._fought) { e._fought = true; e.specialTimer = e.firstSpecial + Math.random() * 2; } else if (!e.inCombat) e._fought = false; }
  if (e.cast && !e._castWas && onCam(e.x, e.y)) Sfx.play('enemy_cast');
  e._castWas = !!e.cast;
  if (e.kind === 'dummy') { e.inCombat = false; e.threat = {}; e.cast = null; e.hp = Math.min(e.maxHp, e.hp + e.maxHp * 0.04 * dt); return; }
  if (e.wfTag) {   // v0.15: fighting a wayfarer (not your fight)
    const w = wfById(e.wfTag);
    if (!w || w.mode !== 'fight' || Math.hypot(e.x - e.homeX, e.y - e.homeY) > 14 * TILE) { e.wfTag = null; e.evading = true; e.inCombat = false; e.threat = {}; return; }
    e.inCombat = false; e.cast = null; e.threat = {};
    const d = dist(e, w);
    if (d > 40) { const sp = 100 * dt, dx = (w.x - e.x) / d * sp, dy = (w.y - e.y) / d * sp; if (!blockedAt(e.x + dx, e.y)) e.x += dx; if (!blockedAt(e.x, e.y + dy)) e.y += dy; if (Math.abs(dx) > 0.1) e.facing = dx > 0 ? 1 : -1; }
    else { e.attackTimer -= dt; if (e.attackTimer <= 0) { e.attackTimer = 1.65; startSwing(e, w); if (onCam(w.x, w.y)) hitFlash(w, e); wfTakeHit(w, e); } }
    return;
  }

  // Classic WoW EVADE & Leash Return
  if (e.evading) {
    const dx = e.homeX - e.x, dy = e.homeY - e.y, d = Math.hypot(dx, dy);
    if (d < 14) {
      e.x = e.homeX; e.y = e.homeY; e.evading = false; e.hp = e.maxHp;
      e.inCombat = false; e.threat = {};
    } else if (LAYOUTS[e.map] && !dgLineClear(e.map, e.x, e.y, e.homeX, e.homeY)) {   // v0.27.9 walls in the way: reset on the spot instead of walking through them
      e.x = e.homeX; e.y = e.homeY; e.evading = false; e.hp = e.maxHp; e.inCombat = false; e.threat = {};
    } else {
      e.x += (dx / d) * 220 * dt; e.y += (dy / d) * 220 * dt;
      e.hp = Math.min(e.maxHp, e.hp + e.maxHp * 0.6 * dt);
      if (Math.abs(dx) > 0.1) e.facing = dx > 0 ? 1 : -1;
    }
    return;
  }

  if (e.burnTimer > 0) {
    e.burnTimer -= dt;
    if (Math.floor(e.burnTimer + dt) !== Math.floor(e.burnTimer)) {
      dealDamage(e.burnSrc || getPlayer(), e, e.burnDmg, 0.5, false, '#fb923c');
      if (!e.alive) return;
    }
  }
  if (e.stunTimer > 0) { e.stunTimer -= dt; return; }
  if (e.slowTimer > 0) e.slowTimer -= dt;
  if (e.dormant) { e.inCombat = false; e.threat = {}; return; }   // v0.18: Aurel watches until the Auger falls
  if (e.kind === 'drawcell') {   // crawls to Prest; if it reaches him it feeds him and pops
    const b = enemyById[e.boss];
    if (!b || !b.alive || !b.inCombat) { e.alive = false; e.hp = 0; return; }
    const dx = b.x - e.x, dy = b.y - e.y, d = Math.hypot(dx, dy), sp = (e.slowTimer > 0 ? 30 : 56) * (e.hard ? 1.15 : 1) * dt;
    if (d < 42) {
      const amt = Math.round(b.maxHp * (e.hard ? 0.08 : 0.06)); b.hp = Math.min(b.maxHp, b.hp + amt);
      spawnText(b.x, b.y - 52, `+${amt} · fed a draw-cell`, '#67e8f9', 14); const l = state.tgLog || (state.tgLog = {}); l.fed = (l.fed || 0) + 1; burst(b.x, b.y - 10, '#59e6ff', 20, { speed: 160 }); Sfx.play('zap');
      e.alive = false; e.hp = 0; if (state.targetEnemyId === e.id) state.targetEnemyId = null; return;
    }
    e.x += dx / d * sp; e.y += dy / d * sp; e.facing = dx > 0 ? 1 : -1; e.animPhase += dt * 4; return;
  }

  if (!e.inCombat) {
    // Only HOSTILE (Red) mobs aggro on proximity (~4.5 tiles = 144px)
    if (e.disposition === 'hostile' && !devOn('ghost') && !(e.calm > 0) && !(state.level - e.level >= 5 && !MAPS[e.map].dungeon)) {   // v0.25: anything 5+ levels below you leaves you alone (not in dungeons)
      const aggroR = e.tier === 'boss' ? 200 : 144;
      for (const m of state.party) {
        const hid = m.id === 'main' && state.stealth, r = hid ? (e.tier === 'boss' ? 52 : 38) : aggroR;
        if (m.hp > 0 && dist(e, m) < r && (!LAYOUTS[e.map] || dgLineClear(e.map, e.x, e.y, m.x, m.y))) { e.inCombat = true; e.threat[m.id] = 10; if (hid) { breakStealth('caught'); spawnText(e.x, e.y - 34, '!', '#f87171', 18); } break; }
      }
    }
    e.patrolTimer -= dt;
    if (e.patrolTimer <= 0) { e.patrolAngle = Math.random() * Math.PI * 2; e.patrolTimer = 2 + Math.random() * 2.5; }
    const dx = Math.cos(e.patrolAngle) * 24 * dt, dy = Math.sin(e.patrolAngle) * 24 * dt;
    if (Math.hypot(e.x + dx - e.homeX, e.y + dy - e.homeY) < 60) { e.x += dx; e.y += dy; if (Math.abs(dx) > 0.1) e.facing = dx > 0 ? 1 : -1; }
    return;
  }

  if (devOn('ghost')) { e.inCombat = false; e.evading = true; e.cast = null; e.threat = {}; return; }
  // Trigger EVADE if pulled > 14 tiles (448px) from home (dungeon bosses: their whole room)
  if (Math.hypot(e.x - e.homeX, e.y - e.homeY) > (e.leash || 14 * TILE)) {
    e.evading = true; e.inCombat = false; e.cast = null; e.threat = {}; if (e.script) mdBossReset(e);
    spawnText(e.x, e.y - 34, 'EVADE', '#cbd5e1', 14);
    if (state.targetEnemyId === e.id) state.targetEnemyId = null;
    return;
  }
  if (openFoe(e)) {   // v0.26.2 nobody within 16 tiles for 4s (cliffs and rubble can stop it reaching the leash): it gives up and heads home
    const near = Math.min(...partyAlive().map(m => dist(e, m)), Infinity);
    e.farT = near > OW_CHASE_DROP ? (e.farT || 0) + dt : 0;
    if (e.farT > OW_CHASE_T) {
      e.farT = 0; e.evading = true; e.inCombat = false; e.cast = null; e.threat = {};
      spawnText(e.x, e.y - 34, 'EVADE', '#cbd5e1', 14);
      if (state.targetEnemyId === e.id) state.targetEnemyId = null;
      return;
    }
  }

  if (e.cast) {
    e.cast.timer += dt;
    if (e.cast.timer >= e.cast.duration) {
      if (e.cast.onDone) { e.cast.onDone(e); if (e.tier === 'boss') { const l = state.tgLog || (state.tgLog = {}); l.landed = (l.landed || 0) + 1; } }
      else if (e.cast.type === 'volley') {
        const vr = e.tier === 'boss' ? 340 : 260;
        state.party.forEach(m => { if (m.hp > 0 && dist(e, m) < vr) damagePartyMember(m, e.damage * (e.tier === 'boss' ? 1.45 : 1.2) * (e.abilMul || 1) * (e.eliteMul || 1)); });
        spawnText(e.x, e.y - 40, (e.cast.name || 'Blight Volley').toUpperCase() + '!', '#a3e635', 15); ring(e.x, e.y + 8, '#9be22e', 10, vr, 0.5, 5);
      } else {
        const tgt = getTopThreatMember(e);
        if (tgt && openFoe(e) && dist(e, tgt) > castReach(e)) spawnText(e.x, e.y - 40, 'OUT OF RANGE', '#94a3b8', 11);   // v0.26.2 you walked out of it
        else if (tgt) damagePartyMember(tgt, e.damage * 1.75 * (e.eliteMul || 1));
      }
      e.cast = null;
    }
    return;
  }

  const target = getTopThreatMember(e);
  if (!target) { e.inCombat = false; return; }

  if (e.script) { if ((BOSS_AI[e.script] || AV_AI[e.script] || SA_AI[e.script])(e, dt, target)) return; }   // v0.24 the vault's bosses live in dungeons/assay-vault.js
  else if (e.tier === 'boss') {
    e.aoeTimer -= dt;
    if (e.aoeTimer <= 0) {
      e.aoeTimer = 9.5;
      tgPush({ x: target.x, y: target.y, radius: 95, duration: 2.2, damage: e.damage * 2.35 * (e.abilMul || 1), owner: e.id });
      spawnText(e.x, e.y - 46, 'EARTHSHATTER — MOVE!', '#ef4444', 15);
    }
    e.specialTimer -= dt;
    if (e.specialTimer <= 0) { e.specialTimer = 11; e.cast = { name: 'Blight Volley', timer: 0, duration: 2.6, type: 'volley' }; return; }
  } else if (e.kind === 'saboteur') {
    e.specialTimer -= dt;
    if (e.specialTimer <= 0) { e.specialTimer = 5.5; e.cast = { name: 'Blasting Charge', timer: 0, duration: 3.2, type: 'strike' }; showTip('interrupt'); return; }
  } else if (e.tier === 'rare') {
    if (e.pounce) { e.aoeTimer = (e.aoeTimer > 50 ? 6 : e.aoeTimer) - dt; if (e.aoeTimer <= 0) { e.aoeTimer = 12; const v = partyAlive().sort((a, b) => dist(b, e) - dist(a, e))[0]; if (v && dist(v, e) > 70) { stalkerPounce(e, v); return; } } }
    e.specialTimer -= dt;
    if (e.specialTimer <= 0) { e.specialTimer = 9; e.cast = { name: e.castName || 'Rending Howl', timer: 0, duration: e.castType === 'volley' ? 2.8 : 2.3, type: e.castType || 'strike' }; return; }
  } else if (e.kind === 'stoker') {   // teaches red ground: a scoop of burning coal lands where you stand
    e.specialTimer -= dt;
    if (e.specialTimer <= 0) {
      e.specialTimer = (e.hard ? 6 : 7.5) * (0.85 + Math.random() * 0.3); const v = rnd(partyAlive().filter(m => dist(e, m) < TG_REACH));
      if (v) { tgPush({ x: v.x, y: v.y + 8, radius: 62, duration: e.hard ? 1.4 : 1.7, damage: e.damage * 1.8, owner: e.id }); spawnText(e.x, e.y - 36, 'COAL TOSS!', '#fdba74', 12); showTip('telegraph'); }
    }
  } else if (e.kind === 'smelter' || e.ai === 'pour') {   // pours a ladle of slag where someone stands: step off the red ground
    e.specialTimer -= dt;
    if (e.specialTimer <= 0) {
      e.specialTimer = 7 * (0.85 + Math.random() * 0.3); const v = rnd(partyAlive().filter(m => dist(e, m) < TG_REACH));
      if (v) { tgPush({ x: v.x, y: v.y + 8, radius: 64, duration: 1.7, damage: e.damage * 1.9, owner: e.id }); spawnText(e.x, e.y - 36, e.aiText || 'SLAG POUR!', e.aiCol || '#fb923c', 12); showTip('telegraph'); }
    }
  } else if (e.kind === 'stalker' || e.ai === 'pounce') {   // leaps on whoever stands furthest back (usually your healer), then the tank has to pull it off
    e.specialTimer -= dt;
    if (e.specialTimer <= 0) {
      e.specialTimer = 10 * (0.85 + Math.random() * 0.3);
      const v = partyAlive().sort((a, b) => dist(b, e) - dist(a, e))[0];
      if (v && dist(v, e) > 70 && dist(v, e) < 340) { stalkerPounce(e, v); return; }
    }
  } else if (e.kind === 'driller' || e.ai === 'gas') {   // v0.18 firedamp: a gas pocket under its target that goes up a few seconds later
    e.gasT -= dt;
    if (e.gasT <= 0 && dist(e, target) > TG_REACH) e.gasT = 1;   // v0.26.2 nothing to cough at yet
    else if (e.gasT <= 0) { e.gasT = (e.hard ? 7.5 : 9) * (0.8 + Math.random() * 0.4); tgPush({ x: target.x, y: target.y + 8, radius: 58, duration: 3.0, damage: e.damage * 1.9, owner: e.id }); spawnText(e.x, e.y - 40, e.aiText || 'FIREDAMP!', '#9be22e', 12); }
    if (e.special) {}
  } else if (e.kind === 'celltech' || e.ai === 'mend') {   // mends a hurt ally (bosses too) unless interrupted
    e.specialTimer -= dt;
    if (e.specialTimer <= 0) {
      const hurt = getMapEnemies().filter(o => o.alive && o !== e && o.inCombat && o.kind !== 'drawcell' && o.hp < o.maxHp * 0.85 && dist(o, e) < 440).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
      if (hurt) {
        e.specialTimer = e.hard ? 6.5 : 8;
        e.cast = { name: e.aiText || 'Mend Cell', timer: 0, duration: e.hard ? 2.0 : 2.4, type: 'special', onDone: () => {
          if (!hurt.alive) return; const amt = Math.round(hurt.maxHp * (hurt.tier === 'boss' ? 0.07 : 0.3)); hurt.hp = Math.min(hurt.maxHp, hurt.hp + amt);
          spawnText(hurt.x, hurt.y - 46, `+${amt}`, '#4ade80', 14); burst(hurt.x, hurt.y, '#86efac', 12, { angle: -Math.PI / 2, spread: 1.2, speed: 70 }); Sfx.play('heal');
        } };
        return;
      }
      e.specialTimer = 1.5;
    }
  } else if (e.ai === 'ward') {   // v0.24 Lumen Cellwright: wraps a hurt (or any fighting) ally in a cell ward that soaks damage
    e.specialTimer -= dt;
    if (e.specialTimer <= 0) {
      const mates = getMapEnemies().filter(o => o.alive && o !== e && o.inCombat && !(o.ward > 0) && dist(o, e) < 420);
      const pick = mates.sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
      if (pick) {
        e.specialTimer = e.hard ? 7 : 8.5;
        e.cast = { name: 'Cell Ward', timer: 0, duration: e.hard ? 1.8 : 2.2, type: 'special', onDone: () => {
          if (!pick.alive) return; pick.ward = Math.round(pick.maxHp * (pick.tier === 'boss' ? 0.08 : 0.2));
          spawnText(pick.x, pick.y - 50, 'WARDED', '#d8b4fe', 13); ring(pick.x, pick.y + 6, '#b89ad8', 8, 40, 0.4, 3); Sfx.play('heal');
        } };
        return;
      }
      e.specialTimer = 1.5;
    }
  } else if (e.ai === 'bind') {   // v0.24 Lumen Lightbinder: a slow beam of binding light on whoever it's watching
    e.specialTimer -= dt;
    if (e.specialTimer <= 0) {
      e.specialTimer = (e.hard ? 7 : 8.5) * (0.85 + Math.random() * 0.3); const v = target;
      e.cast = { name: 'Binding Light', timer: 0, duration: e.hard ? 1.6 : 2.0, type: 'special', onDone: en => {
        if (v.hp <= 0 || dist(en, v) > TG_REACH) return; addFx({ type: 'line', a: en, b: v, dur: 0.4, color: '#d8b4fe' }); damagePartyMember(v, en.damage * 1.4);
        v.slowT = Math.max(v.slowT || 0, state.time + 4); spawnText(v.x, v.y - 40, 'BOUND · SLOWED', '#d8b4fe', 13);
      } };
      return;
    }
  } else if (e.special) {
    e.specialTimer -= dt;
    if (e.specialTimer <= 0) { e.specialTimer = e.special.every * (0.8 + Math.random() * 0.4); e.cast = { name: e.special.name, timer: 0, duration: e.special.dur, type: 'strike' }; return; }
  }

  const d = dist(e, target), reach = e.ranged || 42;
  if (e.stationary) {   // v0.18 the Auger doesn't move; it grinds whatever stands next to it
    if (d <= 100) { e.attackTimer -= dt; if (e.attackTimer <= 0) { e.attackTimer = 1.65; hitFlash(target, e); damagePartyMember(target, e.damage); } }
    return;
  }
  if (d > reach) {
    const sp = e.slowTimer > 0 ? 60 : e.fast ? 150 : 112;
    const dx = ((target.x - e.x) / d) * sp * dt, dy = ((target.y - e.y) / d) * sp * dt;
    if (LAYOUTS[e.map]) {   // walled maps: slide along walls; if fully stuck (a slag channel, rubble), sidestep along it until clear
      const x0 = e.x, y0 = e.y, ok = (x, y) => !dgBlocked(e.map, x, y);   // v0.16.1: boss doors bar enemies too, so a boss can't follow someone out of its room
      if (ok(e.x + dx, e.y)) e.x += dx; if (ok(e.x, e.y + dy)) e.y += dy;
      if (Math.abs(e.x - x0) + Math.abs(e.y - y0) < 0.05) {
        e._stuckT = (e._stuckT || 0) + dt;   // v0.27.9 pinned against a wall with no way to you for 3s: it gives up and resets
        if (e._stuckT > 3 && !e.script) { e._stuckT = 0; e.evading = true; e.inCombat = false; e.cast = null; e.threat = {}; spawnText(e.x, e.y - 34, 'EVADE', '#cbd5e1', 14); if (state.targetEnemyId === e.id) state.targetEnemyId = null; return; }
        e._side = e._side || (Math.random() < 0.5 ? 1 : -1);
        let sx = -dy * e._side, sy = dx * e._side;
        if (!ok(e.x + sx, e.y + sy)) { e._side = -e._side; sx = -sx; sy = -sy; }
        if (ok(e.x + sx, e.y + sy)) { e.x += sx; e.y += sy; }
      } else { e._stuckT = 0; if (Math.random() < 0.01) e._side = 0; }
    }
    else if ((e.map === 'anvil_reaches' || e.map === 'ashen_quarry') && e.map === state.mapId) { if (!blockedAt(e.x + dx, e.y)) e.x += dx; if (!blockedAt(e.x, e.y + dy)) e.y += dy; }
    else { e.x += dx; e.y += dy; }
    if (Math.abs(dx) > 0.1) e.facing = dx > 0 ? 1 : -1;
  } else {
    e.attackTimer -= dt;
    if (e.attackTimer <= 0) { e.attackTimer = 1.65; if (e.ranged) { addFx({ type: 'line', a: e, b: target, dur: 0.15, color: e.kind === 'aurel' ? '#b8d4ff' : e.kind === 'avbinder' || e.kind === 'avithrel' || e.kind === 'avcellwright' ? '#d8b4fe' : '#fde68a' }); Sfx.play('bow'); damagePartyMember(target, e.damage * 0.85); } else { startSwing(e, target); hitFlash(target, e); damagePartyMember(target, e.damage); }
      if (e.slowHit && !target.isPet) { if (!(target.slowT > state.time)) spawnText(target.x, target.y - 40, 'SLOWED', '#a6c84a', 11); target.slowT = Math.max(target.slowT || 0, state.time + 2.5); } }
  }
}
