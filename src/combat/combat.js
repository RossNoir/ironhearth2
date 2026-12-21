// Project Ironhearth · combat/combat.js: Damage, healing, enemy death, XP and gold, loot drops and skills.
import * as Sfx from '../sfx.js';
import { enemyFaction, KILL_RIVAL } from '../factions.js';
import { G } from '../core/g.js';
import { TILE } from '../core/canvas.js';
import { state } from '../core/state.js';
import { dgState } from '../dungeons/dungeon-state.js';
import { settings } from '../core/settings.js';
import { CLASS_DEFS, MAX_LEVEL, getXpForLevel, mobXp } from '../data/classes.js';
import { RARITY_COLOR, generateJunk, generateLoot, sellValue, upgradeDelta } from '../items/loot.js';
import { dist, enemyById, getMapEnemies, getPlayer, getTargetEnemy, showToast, spawnParticles, spawnText, tabTarget } from '../core/helpers.js';
import { CUT_CAP, SKILL_UNLOCK, fx, getMemberStats, hirelings, levelUpNews, myRace, partyShareRaw, recalcPartyMaxStats, skillRank } from '../party/party.js';
import { addRep } from '../party/reputation.js';
import { saveGame } from '../core/game.js';
import { updateQuestProgress } from '../quests/engine.js';
import { addFx, burst, castFx, healFx, levelBeam, ring, shake } from '../render/fx.js';
import { petSic } from './pets.js';
import { breakStealth, enterStealth, kickCast, skillGate } from './stealth.js';
import { gearEnch } from '../items/professions.js';
import { getTopThreatMember, moveEntity } from '../world/movement.js';
import { mdClearAdds, partyAlive, yell } from '../dungeons/dungeons.js';
import { DUNGEON_DEFS, dgBossLoot } from '../dungeons/defs.js';
import { wfById } from '../world/wayfarers.js';
import { startSwing } from '../render/sprites.js';
import { buildHotbar } from '../ui/hud.js';
import { refreshBagBadge } from '../ui/bag.js';
import { showTip } from '../ui/tips.js';
import { refreshTalentBadge } from '../ui/panels.js';

// ==================== COMBAT & SKILLS ====================
export const PARTY_DMG = 0.8;   // v0.13: everything you and your hires deal is 20% lower
export function dealDamage(attacker, enemy, amount, threatMult = 1.0, isCrit = false, color = '#ffffff') {
  if (!enemy || !enemy.alive || enemy.evading) return;
  if (enemy.dormant) { spawnText(enemy.x, enemy.y - 30, 'untouchable', '#94a3b8', 11); return; }
  if (enemy.immuneT > state.time) { if (!(enemy._immTxt > state.time)) { enemy._immTxt = state.time + 0.6; spawnText(enemy.x, enemy.y - 60, enemy.immuneText || 'RE-WEIGHING · IMMUNE', '#fde68a', 12); } return; }   // v0.24 the Standard between measures
  let amt = amount * (attacker && attacker.cls ? PARTY_DMG : 1);
  if (enemy.hp / enemy.maxHp < 0.3) amt *= 1 + fx(attacker, 'executePct');
  if (enemy.slowTimer > 0) amt *= 1 + fx(attacker, 'slowedDmgPct');
  let finalDmg = Math.max(1, Math.round(amt * (isCrit ? 1.6 : 1.0)));
  if (enemy.ward > 0) {   // v0.18 Aurel's silver ward soaks damage until it breaks
    const ab = Math.min(enemy.ward, finalDmg); enemy.ward -= ab; finalDmg -= ab;
    if (enemy.ward <= 0) { enemy.ward = 0; spawnText(enemy.x, enemy.y - 58, 'WARD BROKEN!', '#e0f2fe', 15); burst(enemy.x, enemy.y - 10, '#b8d4ff', 20, { speed: 200 }); Sfx.play('interrupt'); }
  }
  enemy.hp -= finalDmg;
  if (state.dmgLog) { const k = attacker.miner ? 'miners' : attacker.isPet ? 'pet' : attacker.id === 'main' ? 'main' : attacker.cls; state.dmgLog[k] = (state.dmgLog[k] || 0) + finalDmg; }   // probes only
  if (enemy.kind === 'dummy' && enemy.hp < enemy.maxHp * 0.15) enemy.hp = enemy.maxHp;
  enemy.inCombat = true;
  enemy.threat[attacker.id] = (enemy.threat[attacker.id] || 0) + finalDmg * threatMult * (1 + fx(attacker, 'threatPct'));
  spawnText(enemy.x + (Math.random() * 18 - 9), enemy.y - 24, isCrit ? `${finalDmg}!` : `${finalDmg}`, isCrit ? '#facc15' : color, isCrit ? 18 : 13);
  if (color !== '#fb923c' || isCrit) {
    if (isCrit) { Sfx.play('crit'); if (attacker.id === 'main') shake(4, 0.14); burst(enemy.x, enemy.y, '#fde047', 10, { speed: 190, life: 0.35 }); }
    else Sfx.play('hit');
  }
  spawnParticles(enemy.x, enemy.y, color, isCrit ? 10 : 5);
  if (attacker.cls === 'vanguard') attacker.res = Math.min(attacker.maxRes, attacker.res + 6 * (1 + fx(attacker, 'rageGenPct')));
  const ls = fx(attacker, 'lifestealPct'); if (ls && attacker.hp > 0) attacker.hp = Math.min(attacker.maxHp, attacker.hp + finalDmg * ls);
  if (enemy.hp <= 0) {
    handleEnemyDeath(enemy);
    if (fx(attacker, 'rampage')) { attacker.cooldowns[0] = 0; attacker.buffs.rampage = 6; spawnText(attacker.x, attacker.y - 34, 'RAMPAGE!', '#f87171', 13); }
  }
}

export function healAlly(caster, ally, amount, quiet = false) {
  if (!ally || ally.hp <= 0) return;
  const actual = Math.min(ally.maxHp - ally.hp, Math.round(amount * (1 + fx(caster, 'healPct'))));
  ally.hp += actual;
  if (actual > 0) {
    spawnText(ally.x, ally.y - 22, `+${actual}`, '#4ade80', 14);
    if (quiet) burst(ally.x, ally.y + 6, '#86efac', 3, { angle: -Math.PI / 2, spread: 1, speed: 50, life: 0.5, jitter: 20 });
    else { healFx(ally, actual > ally.maxHp * 0.2); Sfx.play('heal'); }
    getMapEnemies().forEach(e => { if (e.alive && e.inCombat && !e.evading) e.threat[caster.id] = (e.threat[caster.id] || 0) + actual * 0.35; });
  }
}

// v0.25.1 animals: no coin, more junk (hides, fangs)
export const BEAST_KINDS = new Set(['wolf', 'boar', 'briarwolf', 'mireboar', 'cragram', 'ashgoat', 'slaghound', 'stalker', 'vulture', 'rat', 'grimfang', 'crawler', 'whitemane', 'bramble', 'snapper', 'eel', 'snapjaw']);
export function handleEnemyDeath(enemy) {
  Sfx.play('enemy_die');
  burst(enemy.x, enemy.y + 8, '#a8a29e', 14, { speed: 90, life: 0.6, glow: false, angle: -Math.PI / 2, spread: 2.8, drag: 2 });
  enemy.alive = false; enemy.hp = 0; enemy.inCombat = false; enemy.cast = null; enemy.evading = false; enemy.threat = {};
  enemy.burnTimer = 0; enemy.burnDmg = 0; enemy.burnSrc = null; enemy.slowTimer = 0; enemy.stunTimer = 0; enemy.act = null;
  enemy.respawnTimer = enemy.tier === 'boss' ? 45 : enemy.tier === 'rare' ? 35 : 20;
  if (state.targetEnemyId === enemy.id) state.targetEnemyId = null;
  if (enemy.wfTag) {   // a wayfarer's kill: no XP, gold, loot or quest credit for you
    const w = wfById(enemy.wfTag); enemy.wfTag = null;
    if (!enemy._wfKill) spawnText(enemy.x, enemy.y - 38, `Tagged by ${w ? w.name : 'another adventurer'}`, '#94a3b8', 12);
    return;
  }
  if (enemy.map === 'grimfang_den') { enemy.respawnTimer = enemy.tier === 'rare' ? 240 : 120; if (enemy.kind === 'grimfang') state.denStash = false; }   // the den restocks slowly
  if (DUNGEON_DEFS[enemy.map]) {
    enemy.respawnTimer = Infinity;
    if (enemy.add) { const xa = gainXp(Math.round(mobXp(enemy.level) * 0.3), true); spawnText(enemy.x, enemy.y - 38, `+${xa} XP`, '#c084fc', 12); return; }
    dgState(enemy.map).dead[enemy.id] = 1;
    if (enemy.script) { state.telegraphs = state.telegraphs.filter(t => t.owner !== enemy.id); enemy.act = null; mdClearAdds(enemy); }
  }

  // Level-difference XP scaling (grey mobs give little), then the Options XP rate
  let baseXp = mobXp(enemy.level) * (enemy.tier === 'boss' ? 6 : enemy.tier === 'rare' ? 3 : enemy.elite ? 2 : 1) * (enemy.xpK || 1);   // v0.25 open-world kills: xpK
  const lvDiff = enemy.level - state.level;
  const scale = lvDiff < 0 ? Math.max(0.2, 1 + lvDiff * 0.2) : Math.min(1.3, 1 + lvDiff * 0.1);
  const xpGot = gainXp(Math.max(5, Math.round(baseXp * scale)), true);
  // v0.25.1: only people carry coin; beasts leave hides, fangs and the like (junk to sell)
  const beast = BEAST_KINDS.has(enemy.kind) && enemy.tier !== 'boss';
  const coin = beast ? 0 : enemy.tier === 'boss' ? 50 : enemy.tier === 'rare' ? 22 : Math.round((2 + enemy.level * 1.2) * (0.6 + Math.random() * 0.6) * (enemy.elite ? 1.8 : 1));
  const g = coin ? earnGold(coin) : { got: 0, cut: 0 };
  spawnText(enemy.x, enemy.y - 38, `+${xpGot} XP${lastRestedBonus ? ` (+${lastRestedBonus} rested)` : ''}${coin ? `  +${g.got}g${g.cut ? ` (−${g.cut} cut)` : ''}` : ''}`, '#c084fc', 13);

  updateQuestProgress('kill', enemy.kind);
  // v0.23.1: killing a faction's people costs standing with them and earns a little with their rivals (shown for bosses only)
  const fac = enemyFaction(enemy);
  if (fac) {
    const boss = enemy.tier === 'boss', rare = enemy.tier === 'rare';
    addRep(fac, boss ? -50 : rare ? -20 : -5, boss);
    if (KILL_RIVAL[fac]) addRep(KILL_RIVAL[fac], boss ? 25 : rare ? 5 : 2, boss);
  }

  if (DUNGEON_DEFS[enemy.map] && enemy.tier === 'boss') {
    if (enemy.id === 'sn_auger') { const a = enemyById.sn_aurel; if (a && a.alive) { a.dormant = false; a.inCombat = true; partyAlive().forEach(m => { a.threat[m.id] = 5; }); setTimeout(() => { if (a.alive) { yell(a, 'Fine. I will do it myself.', '#e2e8f0'); Sfx.play('boss_phase'); } }, 600); } }
    if (enemy.id === 'sn_hagan') { const d = dgState('shaft_nine'); if (!d.key) { d.key = true; setTimeout(() => showToast('🔑 Hagan’s keyring: the Paymaster’s strongbox key. The vault is off the Collar hall, back up the lift.'), 2200); } }
    if (enemy.id.startsWith('av_boss_')) { const n = Object.keys(dgState('assay_vault').dead).filter(k => k.startsWith('av_boss_')).length; setTimeout(() => showToast(n >= 4 ? '⚖️ The fourth seal breaks. The Seal Door rolls aside: the Inner Vault is open.' : `⚖️ ${enemy.name}’s seal is broken (${n} / 4). Its socket lights in the Weighing Hall.`), 1600); }
    if (enemy.id === 'sa_engine') setTimeout(() => showToast('🌊 The Sluice Engine stops. No more pulses, and the Archive door unbars to the north.'), 1800);
    if (enemy.id === 'sa_undertow' || enemy.id === 'sa_grist') setTimeout(() => showToast(enemy.id === 'sa_undertow' ? '🔔 The Undertow settles back into the silt. South: the break-in.' : '⛓️ Grist is down. East: the Sluice Engine.'), 1800);
    if (enemy.id === 'boss_varek') { const first = !state.varekDefeated; state.varekDefeated = true; if (first) setTimeout(() => showToast('📖 Inspect the Deepvein Shift Ledger in the Foreman’s Chamber.'), 2600); }
    dgBossLoot(enemy);
  } else if (enemy.tier === 'rare') {
    const loot = generateLoot(Math.max(state.level, enemy.level), 'elite');
    if (lootDrop(loot, enemy.x, enemy.y)) showToast(`⭐ Rare Loot: ${loot.name} (${loot.rarity.toUpperCase()})`);
    saveGame(false);
  } else {
    // v0.25.1: gear about a third as often (24% → 8%), mostly white; beasts nearly always leave something to sell, people less often
    if (Math.random() < (BEAST_KINDS.has(enemy.kind) ? 0.6 : 0.3)) lootDrop(generateJunk(enemy), enemy.x, enemy.y - 14);
    if (Math.random() < (enemy.elite ? 0.25 : 0.08)) lootDrop(generateLoot(enemy.level, 'world'), enemy.x, enemy.y);   // v0.27.8 elites: 25%
  }
}

export let lastRestedBonus = 0;
export function gainXp(amount, fromKill = false) {
  let got = Math.max(1, Math.round(amount * settings.xpRate));
  lastRestedBonus = 0;
  if (fromKill && state.rested >= 1 && state.level < MAX_LEVEL) { lastRestedBonus = Math.min(Math.floor(state.rested), got); state.rested = Math.max(0, Math.round(state.rested - lastRestedBonus)); got += lastRestedBonus; }
  // hired adventurers learn alongside you (capped a few levels above you)
  hirelings().forEach(m => {
    if (m.level >= Math.min(MAX_LEVEL, state.level)) return;
    m.xp += got;
    while (m.xp >= getXpForLevel(m.level) && m.level < Math.min(MAX_LEVEL, state.level)) {
      m.xp -= getXpForLevel(m.level); m.level++;
      const keep = m.hp / Math.max(1, m.maxHp); m.maxHp = getMemberStats(m).maxHp; m.hp = Math.round(m.maxHp * keep);
      spawnText(m.x, m.y - 40, `${m.name} reached Lv ${m.level}!`, '#a5f3fc', 13); levelBeam(m, true);
      G.partyFramesKey = '';
    }
  });
  if (state.level >= MAX_LEVEL) return got;
  state.xp += got;
  while (state.xp >= state.xpToNext && state.level < MAX_LEVEL) {
    state.xp -= state.xpToNext;
    state.level++;
    state.xpToNext = getXpForLevel(state.level);
    recalcPartyMaxStats(true);
    const p = getPlayer();
    spawnText(p.x, p.y - 45, `DING! Level ${state.level}`, '#facc15', 20);
    levelBeam(p); Sfx.play('level_up');
    const news = levelUpNews(state.level);
    if (state.level === 5) setTimeout(() => showTip('talents'), 2600);
    showToast(`🎉 Level ${state.level}! ${news || 'Party restored.'}`);
    G.partyFramesKey = ''; buildHotbar(); G.questVersion++; refreshTalentBadge();
    saveGame(false);
  }
  return got;
}

// Gold earned is split with your hired adventurers (their cut is fractional, rounded fairly over time)
export function earnGold(amount) {
  if (myRace() === 'human') amount = Math.round(amount * 1.05);   // Scrip-Wise
  let cut = 0; const raw0 = partyShareRaw(), k = raw0 > CUT_CAP ? CUT_CAP / raw0 : 1;
  hirelings().forEach(m => {
    if (!m.share) return;
    const raw = amount * m.share * k, c = Math.floor(raw) + (Math.random() < raw - Math.floor(raw) ? 1 : 0);
    m.earned = (m.earned || 0) + c; cut += c;
  });
  state.gold += amount - cut;
  if (amount - cut > 0) Sfx.play('coin');
  return { got: amount - cut, cut };
}
// Each drop has (total party share)% chance of being claimed by a hireling as their pay
export function lootDrop(item, x, y) {
  const hs = hirelings().filter(m => m.share > 0), total = hs.reduce((a, m) => a + m.share, 0);
  if (hs.length && Math.random() < Math.min(CUT_CAP, total)) {
    let r = Math.random() * total, who = hs[0];
    for (const m of hs) { r -= m.share; if (r <= 0) { who = m; break; } }
    who.earned = (who.earned || 0) + sellValue(item);
    spawnText(x, y - 54, `${who.name} claims ${item.name}`, '#94a3b8', 11);
    if (item.rarity !== 'poor' && item.rarity !== 'common') showToast(`🤝 ${who.name} claims ${item.name} as their share.`);
    return false;
  }
  state.bag.push(item);
  const d = upgradeDelta(item);
  Sfx.play(d != null && d > 0 ? 'upgrade' : 'loot');
  if (d != null && d > 0) {
    showTip('bag');
    spawnText(x, y - 54, `▲ UPGRADE: ${item.name}`, '#4ade80', 13);
    showToast(`▲ Upgrade found: ${item.name} (+${d})`);
  } else spawnText(x, y - 54, item.slot === 'junk' ? item.name : `Loot: ${item.name}`, RARITY_COLOR[item.rarity] || '#e2e8f0', 12);
  refreshBagBadge();
  return true;
}

export function getHealTarget(caster) {
  if (caster.id === state.controlledId && state.selectedAllyId) {
    const picked = state.party.find(m => m.id === state.selectedAllyId && m.hp > 0);
    if (picked) return picked;
  }
  let lowest = state.party[0], bestPct = 2;
  state.party.forEach(m => { if (m.hp > 0 && m.hp / m.maxHp < bestPct) { bestPct = m.hp / m.maxHp; lowest = m; } });
  return lowest;
}

// v0.17: a basic attack. Ranged classes shoot; melee swing. A Ranger draws the sword when the target is close and the bow when it isn't.
export function autoHit(m, t, rangedK, meleeK, threatMult, col) {
  const def = CLASS_DEFS[m.cls], pow = getMemberStats(m).power * (1 + fx(m, 'autoPct'));
  const melee = def.range < 100 || (def.melee && dist(m, t) <= def.melee);
  if (!melee) { fireProjectile(m, t, def.color, pow * rangedK, false); if (m.cls === 'ranger') Sfx.play('bow'); return; }
  startSwing(m, t); dealDamage(m, t, pow * meleeK * (m.cls === 'ranger' ? 1.08 : 1), threatMult, false, col);
  if (fx(m, 'twinAuto') && m.cls === 'ranger') state.delayed.push({ t: 0.16, fn: () => { if (t.alive && t.map === state.mapId) dealDamage(m, t, pow * meleeK * 0.6, threatMult, false, col); } });
}
export function fireProjectile(caster, target, color, dmg, isCrit, effect = null) {
  const kind = effect === 'burn' ? 'fire' : effect === 'smite' ? 'holy' : caster.cls === 'arcanist' ? 'arcane' : caster.cls === 'mender' ? 'holy' : caster.cls === 'ranger' ? 'arrow' : 'bolt';
  if (kind === 'arcane' && caster.id === 'main') Sfx.play('missile');
  state.projectiles.push({ x: caster.x, y: caster.y - 6, target, caster, color, dmg, isCrit, effect, kind, speed: kind === 'arrow' ? 640 : 430 });
  caster.shotUntil = state.time + 0.3;   // v0.23.4: hero shot pose (bow drawn, staff thrust)
}

export function useSkill(caster, slotIdx, explicitTarget = null, bypassCast = false) {
  const def = CLASS_DEFS[caster.cls], skill = def.skills[slotIdx];
  if (!skill || caster.cooldowns[slotIdx] > 0 || caster.hp <= 0) return false;
  const rank = skillRank(caster, slotIdx);
  if (!rank) { if (caster.id === state.controlledId) spawnText(caster.x, caster.y - 26, `Learn at a trainer (Lv ${SKILL_UNLOCK[caster.cls][slotIdx]})`, '#94a3b8', 11); return false; }
  if (caster.id === state.controlledId && state.playerCast && !bypassCast) return false;
  const cost = Math.round(skill.cost * (1 + fx(caster, 'costPct:' + skill.id)));
  if (caster.res < cost) {
    if (caster.id === state.controlledId) { spawnText(caster.x, caster.y - 26, `Low ${def.resName}`, '#94a3b8', 11); Sfx.play('ui_error'); }
    return false;
  }

  const gate = skillGate(caster, skill.id);
  if (gate) { if (caster.id === state.controlledId) { spawnText(caster.x, caster.y - 26, gate, '#94a3b8', 11); Sfx.play('ui_error'); } return false; }
  let target = explicitTarget || getTargetEnemy();
  const offensive = ['shieldSlam','taunt','shieldBash','fireball','arcaneMissiles','counterspell','meteor','smite','silenceDispel','aimedShot','twinSlash','sicEm','pinningShot','volley','shiv','ambush','throatJab'];
  if (!target && offensive.includes(skill.id)) { tabTarget(); target = getTargetEnemy(); }
  if (offensive.includes(skill.id)) {
    if (!target || target.evading) return false;
    if (skill.range > 0 && dist(caster, target) > skill.range + 22) {
      if (caster.id === state.controlledId) spawnText(caster.x, caster.y - 26, 'Out of Range', '#f87171', 11);
      return false;
    }
  }

  if (caster.id === 'main' && target && offensive.includes(skill.id)) { state.engagedId = target.id; state.stance = 'ENGAGE'; }
  if (target && target.maxHp && (CLASS_DEFS[caster.cls].range < 100 || skill.melee) && skill.range > 0 && skill.range <= 100) startSwing(caster, target);
  if (caster.id === state.controlledId && skill.castTime && !bypassCast) {
    state.playerCast = { skillIdx: slotIdx, target, timer: 0, duration: Math.max(0.3, skill.castTime - fx(caster, 'castFaster')), name: skill.name };
    Sfx.play('cast_start');
    return true;
  }

  caster.res -= cost;
  if (!(caster.swingT > 0)) caster.castUntil = state.time + 0.35;   // v0.23.4: a spell or shout flashes the cast pose (melee skills swing)
  if (skill.rageGain) caster.res = Math.min(caster.maxRes, caster.res + skill.rageGain * (1 + fx(caster, 'rageGenPct')));
  const cd = skill.cd * Math.max(0.4, 1 + fx(caster, 'cdPct:' + skill.id));
  caster.cooldowns[slotIdx] = cd; (caster.cdMax || (caster.cdMax = []))[slotIdx] = cd;
  const stats = { ...getMemberStats(caster) }, isCrit = Math.random() < 0.18 + fx(caster, 'critPct') + gearEnch(caster, 'crit');
  stats.power *= (1 + 0.2 * (rank - 1)) * (1 + fx(caster, 'dmgPct:' + skill.id));
  const stun = 2.2 + fx(caster, 'stunDur');

  switch (skill.id) {
    case 'shieldSlam': dealDamage(caster, target, stats.power * 1.45, 3.0, isCrit, '#f59e0b'); break;
    case 'cleave':
      getMapEnemies().forEach(e => { if (e.alive && !e.evading && dist(caster, e) <= skill.range + 15) dealDamage(caster, e, stats.power * 1.15, 2.4, isCrit, '#f97316'); });
      spawnParticles(caster.x, caster.y, '#f97316', 12); break;
    case 'battleShout': {
      const dur = 12 + fx(caster, 'shoutDur'), bonus = fx(caster, 'shoutPct');
      state.party.forEach(m => { m.buffs.shout = dur; m.shoutBonus = bonus; if (fx(caster, 'banner') && m.hp > 0) healAlly(caster, m, m.maxHp * 0.15); });
      spawnText(caster.x, caster.y - 30, `BATTLE SHOUT! +${Math.round((0.25 + bonus) * 100)}% PWR`, '#fbbf24', 13); break;
    }
    case 'taunt': {
      const maxT = Math.max(0, ...Object.values(target.threat));
      target.threat[caster.id] = maxT + 100; target.inCombat = true;
      spawnText(target.x, target.y - 38, 'TAUNTED!', '#fbbf24', 13); break;
    }
    case 'shieldBash':
      dealDamage(caster, target, stats.power * 0.75, 2.0, false, '#f59e0b');
      if (target.cast) { target.cast = null; target.stunTimer = stun; spawnText(target.x, target.y - 45, 'INTERRUPTED!', '#facc15', 16); if (caster.id === 'main') updateQuestProgress('interrupt', 'any'); Sfx.play('interrupt'); burst(target.x, target.y - 20, '#facc15', 14, { speed: 200, life: 0.4 }); } break;
    case 'aegisWall': caster.buffs.aegis = 8; spawnText(caster.x, caster.y - 30, 'AEGIS WALL (-50% DMG)', '#60a5fa', 13); break;
    case 'fireball': fireProjectile(caster, target, '#f97316', stats.power * 1.65, isCrit, 'burn'); break;
    case 'frostNova':
      getMapEnemies().forEach(e => {
        if (!e.alive || e.evading || dist(caster, e) > skill.range + 15) return;
        dealDamage(caster, e, stats.power * 0.95, 1.0, isCrit, '#38bdf8'); e.slowTimer = 4.0 + fx(caster, 'slowDur');
        if (fx(caster, 'deepFreeze') && e.tier !== 'boss' && e.alive) { e.stunTimer = Math.max(e.stunTimer, 2); spawnText(e.x, e.y - 40, 'FROZEN', '#bae6fd', 12); }
      });
      spawnParticles(caster.x, caster.y, '#7dd3fc', 16); break;
    case 'arcaneMissiles':
{ fireProjectile(caster, target, '#c084fc', stats.power * 0.65, isCrit);
      const n = fx(caster, 'surge') ? 5 : 3;
      for (let k = 1; k < n; k++) state.delayed.push({ t: 0.16 * k, fn: () => { if (target.alive && target.map === state.mapId) fireProjectile(caster, target, k % 2 ? '#a855f7' : '#38bdf8', stats.power * 0.65, false); } });
      if (fx(caster, 'surge') && Math.random() < 0.3) { caster.cooldowns[slotIdx] = 0; spawnText(caster.x, caster.y - 34, 'ARCANE SURGE!', '#e9d5ff', 13); }
      break; }
    case 'blinkBarrier': caster.buffs.shield = 8; caster.barrierBonus = fx(caster, 'barrierPct'); spawnText(caster.x, caster.y - 30, 'ARCANE BARRIER', '#38bdf8', 13); break;
    case 'counterspell':
      if (target.cast) { target.cast = null; target.stunTimer = stun; spawnText(target.x, target.y - 45, 'INTERRUPTED!', '#facc15', 16); if (caster.id === 'main') updateQuestProgress('interrupt', 'any'); Sfx.play('interrupt'); burst(target.x, target.y - 20, '#facc15', 14, { speed: 200, life: 0.4 }); }
      else dealDamage(caster, target, stats.power * 0.4, 0.8, false, '#c084fc'); break;
    case 'meteor': { const mx = target.x, my = target.y, pow = stats.power, mapId = state.mapId; Sfx.play('meteor');
      addFx({ type: 'meteor', x: mx, y: my, dur: 0.5, onHit: () => {
        if (state.mapId !== mapId) return;
        getMapEnemies().forEach(e => { if (e.alive && !e.evading && Math.hypot(e.x - mx, e.y - my) <= 125) dealDamage(caster, e, pow * 2.35, 1.2, isCrit, '#fb923c'); });
        spawnText(mx, my - 44, 'METEOR!', '#fb923c', 16); burst(mx, my, '#f97316', 30, { speed: 240, life: 0.6 }); burst(mx, my, '#fde047', 14, { speed: 140 });
        burst(mx, my + 10, '#57534e', 14, { speed: 120, life: 0.7, glow: false, grav: 200, angle: -Math.PI / 2, spread: 2.4 });
        ring(mx, my + 8, '#f97316', 10, 130, 0.5, 6); Sfx.play('fire_hit');
      } }); break;
    }
    case 'flashHeal': {
      const ally = getHealTarget(caster); let amt = stats.power * 2.9;
      if (fx(caster, 'guardian') && ally.hp / ally.maxHp < 0.35) { amt *= 1.5; ally.buffs.shield = Math.max(ally.buffs.shield, 6); ally.barrierBonus = 0; spawnText(ally.x, ally.y - 36, 'GUARDIAN LIGHT', '#fde68a', 12); }
      healAlly(caster, ally, amt); break;
    }
    case 'renew': {
      const ally = getHealTarget(caster), dur = 8 + fx(caster, 'renewDur'), mult = (1 + fx(caster, 'renewPct')) * (1 + 0.2 * (rank - 1));
      ally.buffs.renew = dur; ally.renewMult = mult;
      if (fx(caster, 'evergrowth')) state.party.forEach(m => { if (m !== ally && m.hp > 0 && m.buffs.renew <= 0) { m.buffs.renew = dur; m.renewMult = mult * 0.5; } });
      spawnText(ally.x, ally.y - 28, 'Renew', '#86efac', 12); break;
    }
    case 'smite': fireProjectile(caster, target, '#fef08a', stats.power * 0.95, isCrit, 'smite'); break;
    case 'prayerOfHealing': state.party.forEach(m => { if (m.hp > 0) healAlly(caster, m, stats.power * 1.9); }); spawnParticles(caster.x, caster.y, '#fef08a', 16); break;
    case 'silenceDispel':
      if (target.cast) { target.cast = null; target.stunTimer = stun - 0.2; spawnText(target.x, target.y - 45, 'INTERRUPTED!', '#facc15', 16); if (caster.id === 'main') updateQuestProgress('interrupt', 'any'); Sfx.play('interrupt'); burst(target.x, target.y - 20, '#facc15', 14, { speed: 200, life: 0.4 }); }
      else dealDamage(caster, target, stats.power * 0.35, 0.5, false, '#fef08a'); break;
    // ---- v0.17 Ranger
    case 'aimedShot': {
      const k = 1.6 * (dist(caster, target) > 6 * TILE ? 1 + fx(caster, 'farDmgPct') : 1);
      fireProjectile(caster, target, '#a3e635', stats.power * k, isCrit); Sfx.play('bow');
      if (fx(caster, 'trickShot')) { const o = getMapEnemies().find(e => e !== target && e.alive && !e.evading && e.inCombat && dist(e, target) < 160); if (o) fireProjectile(caster, o, '#a3e635', stats.power * k * 0.5, false); }
      break;
    }
    case 'twinSlash':
      dealDamage(caster, target, stats.power * 0.82, 1.0, isCrit, '#e2e8f0'); Sfx.play('cleave');
      state.delayed.push({ t: 0.17, fn: () => { if (target.alive && target.map === state.mapId && caster.hp > 0) { startSwing(caster, target); dealDamage(caster, target, stats.power * 0.82, 1.0, false, '#e2e8f0'); } } });
      break;
    case 'sicEm': petSic(caster, target); break;
    case 'fallBack': {
      const from = target && target.alive && dist(caster, target) < 420 ? target : null;
      let ax = from ? caster.x - from.x : -caster.facing, ay = from ? caster.y - from.y : 0; const L = Math.hypot(ax, ay) || 1; ax /= L; ay /= L;
      burst(caster.x, caster.y + 8, '#d9f99d', 10, { speed: 90, glow: false, life: 0.4 });
      for (let i = 0; i < 12; i++) moveEntity(caster, ax * 10, ay * 10);
      if (from) { from.slowTimer = Math.max(from.slowTimer || 0, 3); spawnText(from.x, from.y - 40, 'SLOWED', '#bef264', 12); }
      spawnText(caster.x, caster.y - 30, 'FALL BACK', '#bef264', 12); Sfx.play('stealth'); break;
    }
    case 'pinningShot':
      fireProjectile(caster, target, '#a3e635', stats.power * 0.45, false); Sfx.play('bow');
      if (!kickCast(caster, target, stun)) target.slowTimer = Math.max(target.slowTimer || 0, 2);
      break;
    case 'volley': {
      const vx = target.x, vy = target.y, pow = stats.power, mapId = state.mapId;
      ring(vx, vy + 8, '#a3e635', 20, 115, 0.5, 4); spawnText(vx, vy - 44, 'VOLLEY!', '#bef264', 15);
      for (let w = 0; w < 3; w++) state.delayed.push({ t: 0.3 + w * 0.35, fn: () => {
        if (state.mapId !== mapId) return; Sfx.play('bow');
        for (let k = 0; k < 9; k++) addFx({ type: 'arrowdrop', x: vx + (Math.random() - 0.5) * 210, y: vy + (Math.random() - 0.5) * 100, dur: 0.22 });
        getMapEnemies().forEach(e => { if (e.alive && !e.evading && Math.hypot(e.x - vx, e.y - vy) <= 115) dealDamage(caster, e, pow * 0.8, 1.0, w === 0 && isCrit, '#a3e635'); });
      } });
      break;
    }
    // ---- v0.17 Con
    case 'shiv': {
      const busy = target.inCombat && getTopThreatMember(target) !== caster;
      dealDamage(caster, target, stats.power * 1.25 * (busy ? 1.35 : 1), 1.0, isCrit, '#e9d5ff'); Sfx.play('hit');
      const pz = fx(caster, 'poisonPct'); if (pz && target.alive) { target.burnTimer = 4; target.burnDmg = stats.power * pz * 0.5; target.burnSrc = caster; }
      break;
    }
    case 'shadow': if (state.stealth) breakStealth(); else enterStealth(false); break;
    case 'ambush': {
      const crit = isCrit || Math.random() < fx(caster, 'ambushCrit');
      dealDamage(caster, target, stats.power * 3.0, 1.2, crit, '#c4b5fd');
      if (target.alive && target.tier !== 'boss') { target.stunTimer = Math.max(target.stunTimer || 0, 2 + fx(caster, 'stunDur')); target.cast = null; spawnText(target.x, target.y - 46, 'AMBUSHED!', '#c4b5fd', 15); }
      else spawnText(target.x, target.y - 46, 'AMBUSH!', '#c4b5fd', 15);
      burst(target.x, target.y - 6, '#c4b5fd', 16, { speed: 170, life: 0.45 }); if (caster.id === 'main') shake(3, 0.12);
      break;
    }
    case 'smokeBomb':
      getMapEnemies().forEach(e => { if (e.threat && e.threat[caster.id]) e.threat[caster.id] = 0; });
      caster.smokeT = 3; if (caster.id === 'main') enterStealth(true);
      burst(caster.x, caster.y, '#94a3b8', 26, { speed: 120, life: 0.9, glow: false, drag: 2 }); ring(caster.x, caster.y + 10, '#cbd5e1', 10, 90, 0.6, 5);
      spawnText(caster.x, caster.y - 34, 'SMOKE BOMB', '#cbd5e1', 13); Sfx.play('smoke');
      if (fx(caster, 'vanish')) caster.cooldowns[2] = 0;
      break;
    case 'throatJab': if (!kickCast(caster, target, stun)) dealDamage(caster, target, stats.power * 0.6, 1.0, false, '#e9d5ff'); break;
    case 'thousandCuts': {
      const pow = stats.power; spawnText(caster.x, caster.y - 34, 'THOUSAND CUTS!', '#c4b5fd', 14);
      for (let k = 0; k < 4; k++) state.delayed.push({ t: k * 0.2, fn: () => {
        if (caster.hp <= 0) return; Sfx.play('cleave');
        addFx({ type: 'slash', x: caster.x, y: caster.y, ang: k * 1.6, r: 64, arc: 2.2, dur: 0.18, color: '#e9d5ff', w: 5 });
        getMapEnemies().forEach(e => { if (e.alive && !e.evading && dist(caster, e) <= 95) dealDamage(caster, e, pow * 0.62, 1.0, k === 0 && isCrit, '#e9d5ff'); });
      } });
      break;
    }
    case 'divineHalo':
      state.party.forEach(m => { if (m.hp > 0) { healAlly(caster, m, stats.power * 3.1); m.buffs.shield = 8; m.barrierBonus = 0; } });
      spawnText(caster.x, caster.y - 34, 'DIVINE HALO!', '#fef08a', 15); spawnParticles(caster.x, caster.y, '#fef08a', 20); break;
  }
  castFx(caster, skill.id, target);
  if (caster.id === 'main') updateQuestProgress('ability', 'any');
  if (caster.id === 'main' && state.stealth && skill.id !== 'shadow' && skill.id !== 'smokeBomb') breakStealth();
  return true;
}
