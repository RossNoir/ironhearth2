// Project Ironhearth · core/update.js: update(dt): the per-frame simulation.
import * as Atmo from '../atmo.js';
import * as Sfx from '../sfx.js';
import { G } from './g.js';
import { canvas } from './canvas.js';
import { state } from './state.js';
import { CLASS_DEFS } from '../data/classes.js';
import { BH_HEARTH, DB_CAMPFIRE, DB_HEARTH, IH_SHRINE, MAPS, TV_HEARTH, WW_CAMPFIRE } from '../world/maps.js';
import { dist, getMapEnemies, getPlayer, getTargetEnemy, isAnyModalOpen, showToast, spawnText } from './helpers.js';
import { fx, getMemberStats, recalcPartyMaxStats } from '../party/party.js';
import { saveGame } from './game.js';
import { camAxis, checkSubzoneBanner, finishHearth, hudInset, measureHudInsets } from '../world/travel.js';
import { burst, healFx, impactFx, levelBeam, reducedFx, updateFx } from '../render/fx.js';
import { autoHit, dealDamage, getHealTarget, healAlly, useSkill } from '../combat/combat.js';
import { updatePets } from '../combat/pets.js';
import { snFree, snTick } from '../dungeons/shaft-nine.js';
import { avTick } from '../dungeons/assay-vault.js';
import { saTick } from '../dungeons/sunken-archive.js';
import { tickStealth } from '../combat/stealth.js';
import { joyInput, keys, pollGamepad } from './input.js';
import { BUFFS, gearEnch } from '../items/professions.js';
import { checkInteractables } from '../world/interact.js';
import { moveEntity } from '../world/movement.js';
import { updateCompanionAI } from '../combat/companions.js';
import { bossSealTick, resolveTelegraph } from '../dungeons/dungeons.js';
import { partyWipe } from '../dungeons/defs.js';
import { dev, devOn } from './dev.js';
import { checkWayfarerParty, updateWayfarers } from '../world/wayfarers.js';
import { updateEnemy } from '../combat/enemies.js';
import { ATMO_MAPS, tickSwings } from '../render/sprites.js';
import { updateHUD } from '../ui/hud.js';

export function update(dt) {
  state.time += dt;
  const player = getPlayer(), gp = pollGamepad(), map = MAPS[state.mapId];
  if (state.potionCd > 0) state.potionCd = Math.max(0, state.potionCd - dt);
  state.playTime += dt;
  if (!devOn('clockFreeze')) state.clock = ((state.clock || 0) + dt) % Atmo.DAY_LEN;
  if (ATMO_MAPS.has(state.mapId)) Atmo.updateWeather(state.mapId, dt, state.clock / Atmo.DAY_LEN);
  for (const k of ['elixir', 'ward']) if (state[k] && state[k].until <= state.playTime) { const b = BUFFS[state[k].id]; state[k] = null; recalcPartyMaxStats(false); if (b) showToast(`⌛ ${b.name} wore off`); }
  if (state.hearth.cd > 0) state.hearth.cd = Math.max(0, state.hearth.cd - dt);

  if (!isAnyModalOpen()) {
    let mx = gp.x + joyInput.x, my = gp.y + joyInput.y;
    if (keys['KeyW'] || keys['ArrowUp']) my -= 1;
    if (keys['KeyS'] || keys['ArrowDown']) my += 1;
    if (keys['KeyA'] || keys['ArrowLeft']) mx -= 1;
    if (keys['KeyD'] || keys['ArrowRight']) mx += 1;
    const mag = Math.hypot(mx, my);
    if (mag > 0.05 && player.hp > 0) {
      if (state.playerCast) { state.playerCast = null; spawnText(player.x, player.y - 28, 'Cast Cancelled', '#94a3b8', 11); }
      const speed = 185 * (1 + gearEnch(player, 'speed')) * (devOn() ? dev().speed : 1) * (state.stealth ? Math.min(1, 0.8 + fx(player, 'stealthSpeed')) : 1);
      moveEntity(player, (mx / Math.max(1, mag)) * speed * dt, (my / Math.max(1, mag)) * speed * dt);
      player.animPhase += dt * 6;
    } else player.animPhase += dt * 1.8;
  }

  if (state.playerCast) {
    state.playerCast.timer += dt;
    if (state.playerCast.timer >= state.playerCast.duration) {
      const c = state.playerCast; state.playerCast = null;
      if (c.special === 'hearth') finishHearth();
      else if (c.special === 'shackle') snFree(c.idx);
      else if (c.target && c.target.alive && !c.target.evading) useSkill(player, c.skillIdx, c.target, true);
    }
  }

  const mapEnemies = getMapEnemies();
  const inCombat = mapEnemies.some(e => e.alive && e.inCombat);

  state.party.forEach((m, idx) => {
    for (let i = 0; i < 6; i++) if (m.cooldowns[i] > 0) m.cooldowns[i] = Math.max(0, m.cooldowns[i] - dt);
    if (CLASS_DEFS[m.cls].regen && m.hp > 0) m.res = Math.min(m.maxRes, m.res + CLASS_DEFS[m.cls].regen * dt * (inCombat ? 1 : 2));   // v0.17 Focus / Nerve
    if (m.smokeT > 0) m.smokeT -= dt;
    if (m.buffs.shout > 0) m.buffs.shout -= dt;
    if (m.buffs.aegis > 0) m.buffs.aegis -= dt;
    if (m.buffs.rampage > 0) m.buffs.rampage -= dt;
    if (m.buffs.shield > 0) m.buffs.shield -= dt;
    if (m.buffs.renew > 0) {
      m.buffs.renew -= dt;
      if (Math.floor(m.buffs.renew + dt) !== Math.floor(m.buffs.renew)) healAlly(m, m, getMemberStats(m).maxHp * 0.07 * (m.renewMult || 1), true);
    }

    const nearShrine = state.mapId === 'ironhearth' && dist(m, IH_SHRINE) < IH_SHRINE.r + 22;
    const nearCamp = !inCombat && ((state.mapId === 'whispering_woods' && dist(m, WW_CAMPFIRE) < WW_CAMPFIRE.r + 24) || (state.mapId === 'thornmere' && dist(m, TV_HEARTH) < TV_HEARTH.r + 24) || (state.mapId === 'anvil_reaches' && dist(m, BH_HEARTH) < BH_HEARTH.r + 24) || (state.mapId === 'drowned_basin' && (dist(m, DB_HEARTH) < DB_HEARTH.r + 24 || dist(m, DB_CAMPFIRE) < DB_CAMPFIRE.r + 24)));
    if (nearShrine || nearCamp) {
      m.hp = Math.min(m.maxHp, m.hp + m.maxHp * 0.55 * dt);
      if (CLASS_DEFS[m.cls].resName === 'Mana') m.res = Math.min(m.maxRes, m.res + 45 * dt * (1 + fx(m, 'manaRegenPct')));
    } else if (!inCombat && m.hp > 0) {
      m.hp = Math.min(m.maxHp, m.hp + m.maxHp * 0.08 * dt);
      if (CLASS_DEFS[m.cls].resName === 'Mana') m.res = Math.min(m.maxRes, m.res + 14 * dt * (1 + fx(m, 'manaRegenPct')));
      else if (!CLASS_DEFS[m.cls].regen) m.res = Math.max(0, m.res - 6 * dt);
    } else if (CLASS_DEFS[m.cls].resName === 'Mana') {
      m.res = Math.min(m.maxRes, m.res + 4.5 * dt * (1 + fx(m, 'manaRegenPct')));
    }

    if (m.id === state.controlledId && m.hp > 0) {
      m.autoTimer -= dt;
      const t = getTargetEnemy();
      // v0.15.1: Auto ON + a target you selected (tap or Tab) = swing as soon as you're in range, neutral or not.
      // (A mob another adventurer has tagged is left alone unless you opened on it with a skill.)
      const swing = t && state.autoAttack && !state.stealth && (state.engagedId === t.id || !t.wfTag);
      if (swing && !t.evading && !state.playerCast && m.autoTimer <= 0 && dist(m, t) <= CLASS_DEFS[m.cls].range + 16) {
        state.engagedId = t.id; state.stance = 'ENGAGE';
        m.autoTimer = 1.25;
        autoHit(m, t, 0.72, 0.78, m.cls === 'vanguard' ? 1.5 : 1.0, '#e2e8f0');
      }
    } else if (m.hp > 0) updateCompanionAI(m, idx, dt);
  });

  if (inCombat && state.kits > 0 && !state.kitUsed && state.party.some(m => m.hp > 0)) {
    const down = state.party.find(m => m.hp <= 0);
    if (down) { state.kitUsed = true; state.kits--; down.hp = Math.round(down.maxHp * 0.3); spawnText(down.x, down.y - 40, `🩹 FIELD KIT: ${down.name} is back up`, '#86efac', 14); healFx(down, true); Sfx.play('rez'); saveGame(false); }
  }
  if (!inCombat) state.kitUsed = false;
  if (devOn('god')) { state.potionCd = 0; state.party.forEach(m => { if (m.hp > 0) { m.hp = m.maxHp; m.res = m.maxRes; } if (m.id === 'main') m.cooldowns.fill(0); }); }
  state.oocTimer = inCombat ? 0 : state.oocTimer + dt;
  if (state.party.every(m => m.hp <= 0)) partyWipe('💀 Party defeated');
  else if (!inCombat && state.party.some(m => m.hp <= 0)) {
    // After combat a living Mender resurrects the fallen (you first). With no Mender, your spirit returns to the graveyard.
    const healer = state.party.find(m => m.cls === 'mender' && m.hp > 0);
    state.rezTimer -= dt;
    if (healer && state.oocTimer > 2 && state.rezTimer <= 0) {
      const dead = player.hp <= 0 ? player : state.party.find(m => m.hp <= 0);
      dead.hp = Math.round(dead.maxHp * 0.35); dead.res = CLASS_DEFS[dead.cls].resName === 'Rage' ? 0 : Math.round(dead.maxRes * 0.35);
      state.rezTimer = 2.5;
      spawnText(dead.x, dead.y - 36, `RESURRECTED by ${healer.name}`, '#fef08a', 13); levelBeam(dead, true); Sfx.play('rez');
    } else if (!healer && state.oocTimer > 4) {
      if (player.hp <= 0) partyWipe('💀 You died');
      else state.party.forEach(m => { if (m.hp <= 0) { m.hp = Math.round(m.maxHp * 0.25); spawnText(m.x, m.y - 30, `${m.name} gets back up`, '#cbd5e1', 12); } });
    }
  }

  tickStealth(); updatePets(dt, inCombat); snTick(dt); avTick(dt); saTick(dt); bossSealTick();
  mapEnemies.forEach(e => updateEnemy(e, dt));
  updateWayfarers(dt); tickSwings(dt);
  state.wfCheckT = (state.wfCheckT || 0) - dt; if (state.wfCheckT <= 0) { state.wfCheckT = 1; checkWayfarerParty(); }
  state.party.forEach(m => { if (m.say && m.say.until < state.time) m.say = null; });
  state.nodes.forEach(n => { if (n.respawn > 0) n.respawn -= dt; });

  for (let i = state.delayed.length - 1; i >= 0; i--) {
    const d = state.delayed[i]; d.t -= dt;
    if (d.t <= 0) { state.delayed.splice(i, 1); d.fn(); }
  }

  for (let i = state.projectiles.length - 1; i >= 0; i--) {
    const pr = state.projectiles[i];
    if (!pr.target || !pr.target.alive || pr.target.evading || pr.target.map !== state.mapId) { state.projectiles.splice(i, 1); continue; }
    const dx = pr.target.x - pr.x, dy = pr.target.y - pr.y, d = Math.hypot(dx, dy);
    if (d < 16) {
      impactFx(pr);
      dealDamage(pr.caster, pr.target, pr.dmg, 1.0, pr.isCrit, pr.color);
      if (pr.effect === 'burn') {
        const bd = pr.dmg * 0.18 * (1 + fx(pr.caster, 'burnPct'));
        pr.target.burnTimer = 4.0; pr.target.burnDmg = bd; pr.target.burnSrc = pr.caster;
        if (pr.isCrit && fx(pr.caster, 'pyroclasm')) getMapEnemies().forEach(e => { if (e !== pr.target && e.alive && !e.evading && dist(e, pr.target) < 110) { e.burnTimer = 4; e.burnDmg = bd; e.burnSrc = pr.caster; e.inCombat = true; } });
      }
      if (pr.effect === 'smite') {
        const hp = fx(pr.caster, 'smiteHealPct') + (fx(pr.caster, 'wrath') ? 0.5 : 0);
        if (hp > 0) { const w = getHealTarget(pr.caster); if (w && w.hp < w.maxHp) healAlly(pr.caster, w, pr.dmg * hp); }
        if (fx(pr.caster, 'wrath') && Math.random() < 0.25 && pr.target.alive && pr.target.tier !== 'boss') { pr.target.stunTimer = Math.max(pr.target.stunTimer, 1.5); pr.target.cast = null; spawnText(pr.target.x, pr.target.y - 40, 'WRATH!', '#facc15', 13); }
      }
      state.projectiles.splice(i, 1);
    } else { pr.dx = dx / d; pr.dy = dy / d; pr.x += pr.dx * pr.speed * dt; pr.y += pr.dy * pr.speed * dt; }
  }

  for (let i = state.telegraphs.length - 1; i >= 0; i--) {
    const tg = state.telegraphs[i]; tg.timer += dt;
    if (tg.timer >= tg.duration) { state.telegraphs.splice(i, 1); resolveTelegraph(tg); }
  }

  for (let i = state.floatingTexts.length - 1; i >= 0; i--) {
    state.floatingTexts[i].y -= 28 * dt; state.floatingTexts[i].life -= dt;
    if (state.floatingTexts[i].life <= 0) state.floatingTexts.splice(i, 1);
  }
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const pt = state.particles[i]; pt.vy += (pt.grav || 0) * dt; if (pt.drag) { pt.vx *= 1 - pt.drag * dt; pt.vy *= 1 - pt.drag * dt; }
    pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.life -= dt;
    if (pt.life <= 0) state.particles.splice(i, 1);
  }
  updateFx(dt);
  // projectile trails
  for (const pr of state.projectiles) {
    if (reducedFx() && (state.time * 60 | 0) % 2) continue;
    if (pr.kind === 'fire') burst(pr.x, pr.y, Math.random() < 0.5 ? '#fb923c' : '#fde047', 2, { speed: 30, life: 0.35, size: 3, vy: -20 });
    else if (pr.kind === 'arcane') burst(pr.x, pr.y, '#e9d5ff', 1, { speed: 25, life: 0.3, size: 2.5 });
    else if (pr.kind === 'holy') burst(pr.x, pr.y, '#fef08a', 1, { speed: 20, life: 0.25, size: 2.5 });
  }

  G.hudInsetT -= dt; if (G.hudInsetT <= 0) { G.hudInsetT = 0.5; measureHudInsets(); }
  const targetCamX = camAxis(player.x, map.w, canvas.width, hudInset.l, hudInset.r), targetCamY = camAxis(player.y, map.h, canvas.height, hudInset.t, hudInset.b);
  state.camera.x += (targetCamX - state.camera.x) * Math.min(1, dt * 8);
  state.camera.y += (targetCamY - state.camera.y) * Math.min(1, dt * 8);

  checkSubzoneBanner();
  checkInteractables();
  G.hudAcc += dt; if (G.hudAcc >= 0.05) { G.hudAcc = 0; updateHUD(); }
}
