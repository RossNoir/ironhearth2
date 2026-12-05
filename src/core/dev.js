// Project Ironhearth · core/dev.js: Dev Mode: the panel and its cheats.
import { spentPoints, talentPointsAt } from '../talents.js';
import * as Sfx from '../sfx.js';
import * as Atmo from '../atmo.js';
import { G } from './g.js';
import { TILE, canvas, ctx } from './canvas.js';
import { state } from './state.js';
import { dgState } from '../dungeons/dungeon-state.js';
import { saveSettings, settings } from './settings.js';
import { CLASS_DEFS, MAX_LEVEL, getXpForLevel } from '../data/classes.js';
import { DEV_SAFE, HG_ARRIVAL, IH_SHRINE, MAPS, PORTALS, SOLIDS, WW_CAMPFIRE, inSub } from '../world/maps.js';
import { getMapEnemies, getPlayer, getTargetEnemy, showToast } from './helpers.js';
import { QUEST_DEFS } from '../data/quests.js';
import { QUEST_LEVELS, QUEST_ORDER, WORLD_OBJECTS } from '../data/quest-index.js';
import { SKILL_UNLOCK, hirelings, maxRankAt, recalcPartyMaxStats } from '../party/party.js';
import { saveGame } from './game.js';
import { camAxis, hudInset, transitionToMap } from '../world/travel.js';
import { acceptQuest, isQuestAvailable, isQuestObjectivesDone, turnInQuest } from '../quests/engine.js';
import { renderQuestTracker } from '../quests/quest-ui.js';
import { levelBeam } from '../render/fx.js';
import { dealDamage } from '../combat/combat.js';
import { MATS, PROFS, PROF_TIERS, addMat, profCap } from '../items/professions.js';
import { blockedAt } from '../world/movement.js';
import { FORMATION } from '../combat/companions.js';
import { DUNGEON_DEFS, depotReset } from '../dungeons/defs.js';
import { WF_SAY, WF_ZONES, inviteWayfarer, wfEnsure, wfFreeSpot, wfList, wfMake, wfSay } from '../world/wayfarers.js';
import { ATMO_MAPS, onCam } from '../render/sprites.js';
import { buildHotbar, closeModals, openModal } from '../ui/hud.js';
import { clockText, refreshTalentBadge, renderOptionsModal } from '../ui/panels.js';

// ==================== GAME DEV MODE ====================
// Device-wide (settings.dev). Ghost: nothing aggroes or hurts you. God: no damage, full resources, no cooldowns.
// Noclip: walk through anything. Speed 1-3x. Overlay: coords, FPS, collision boxes, spawns, portals.
export const DEV_DEFAULT = { on: false, ghost: true, god: false, noclip: false, speed: 1, overlay: false, clockFreeze: false };
export const dev = () => (settings.dev = Object.assign({}, DEV_DEFAULT, settings.dev || {}));
export const devOn = k => !!(settings.dev && settings.dev.on && (!k || settings.dev[k]));
export let devQIdx = 0; G.devTpMap = null; G.fpsAvg = 60;
export function toggleDevMode(force) {
  const d = dev(); d.on = force === undefined ? !d.on : !!force; saveSettings();
  if (d.on && d.ghost) devCalmEnemies();
  showToast(d.on ? `🛠 Dev Mode ON${d.ghost ? ' · 👻 Ghost' : ''}${d.noclip ? ' · 🧱 Noclip' : ''}` : '🛠 Dev Mode OFF');
  if (!d.on && !document.getElementById('devModal').classList.contains('hidden')) closeModals();
  refreshDevHud(); if (!document.getElementById('optionsModal').classList.contains('hidden')) renderOptionsModal();
}
export function devSet(k, v) {
  const d = dev(); d[k] = v === undefined ? !d[k] : v; saveSettings();
  if (k === 'ghost' && d.ghost) devCalmEnemies();
  if (k === 'noclip' && !d.noclip) devUnstuck(true);
  refreshDevHud(); renderDevModal();
}
export function devToggleNoclip() { devSet('noclip'); showToast(dev().noclip ? '🧱 Noclip ON — walk through anything' : '🧱 Noclip OFF'); }
export function devCycleSpeed() { devSet('speed', dev().speed >= 3 ? 1 : dev().speed + 1); }
export function refreshDevHud() {
  const on = devOn(), d = dev();
  document.getElementById('devHud').classList.toggle('hidden', !on);
  const mt = document.getElementById('menuDevTile'); if (mt) mt.classList.toggle('hidden', !on);
  const set = (id, act) => { const el = document.getElementById(id); if (el) { el.classList.toggle('dev-on', !!act); } };
  set('devNoclipBtn', d.noclip); set('devGhostBtn', d.ghost); set('devGodBtn', d.god);
}
export function devCalmEnemies() {
  getMapEnemies().forEach(e => { if (e.alive && (e.inCombat || e.cast)) { e.inCombat = false; e.evading = true; e.cast = null; e.threat = {}; } });
  state.telegraphs = [];
}
export function devFindOpen(x, y) {
  const map = MAPS[state.mapId], ok = (px, py) => px > 36 && px < map.w - 36 && py > 48 && py < map.h - 48 && !blockedAt(px, py);
  if (ok(x, y)) return { x, y };
  for (let r = 16; r <= 900; r += 16) for (let a = 0; a < 24; a++) {
    const nx = x + Math.cos(a / 24 * Math.PI * 2) * r, ny = y + Math.sin(a / 24 * Math.PI * 2) * r;
    if (ok(nx, ny)) return { x: nx, y: ny };
  }
  return null;
}
export function devSafePoint(mapId) {
  if (mapId === 'ironhearth') return { x: IH_SHRINE.x, y: IH_SHRINE.y + 60 };
  if (mapId === 'whispering_woods') return { x: WW_CAMPFIRE.x, y: WW_CAMPFIRE.y + 60 };
  if (mapId === 'hearthgate') return { x: HG_ARRIVAL.x, y: HG_ARRIVAL.y };
  if (DEV_SAFE[mapId]) return DEV_SAFE[mapId];
  const p = PORTALS.find(q => q.toMap === mapId); if (p) return { x: p.toX, y: p.toY };
  return { x: MAPS[mapId].w / 2, y: MAPS[mapId].h / 2 };
}
export function devGatherParty() { const p = getPlayer(); state.party.forEach((m, i) => { if (m !== p) { const [ox, oy] = FORMATION[i] || [0, 44]; m.x = p.x + ox; m.y = p.y + oy; } }); }
export function devUnstuck(quiet = false) {
  const p = getPlayer(); state.playerCast = null; devCalmEnemies();
  if (!blockedAt(p.x, p.y)) { if (!quiet) showToast('🛟 Not stuck in anything — combat cleared. Use “Zone Start” to jump to safety.'); return; }
  const o = devFindOpen(p.x, p.y);
  if (o) { p.x = o.x; p.y = o.y; devGatherParty(); if (!quiet) showToast('🛟 Unstuck — moved to open ground.'); }
  else devZoneStart();
}
export function devZoneStart() { const s = devSafePoint(state.mapId); devTeleport(state.mapId, s.x, s.y); }
export function devTeleport(mapId, x, y) {
  state.playerCast = null;
  if (state.mapId !== mapId) transitionToMap(mapId, x, y, `🛠 Teleported to ${MAPS[mapId].name}`);
  const p = getPlayer(), o = devFindOpen(x, y) || { x, y }; p.x = o.x; p.y = o.y; devGatherParty();
  state.camera.x = camAxis(p.x, MAPS[mapId].w, canvas.width, hudInset.l, hudInset.r); state.camera.y = camAxis(p.y, MAPS[mapId].h, canvas.height, hudInset.t, hudInset.b);
  if (devOn('ghost')) devCalmEnemies();
}
export function devTpSub(mapId, i) {
  const subs = MAPS[mapId].subzones, z = subs[i];
  let tx = (z.x1 + z.x2) / 2, ty = (z.y1 + z.y2) / 2;
  if (z.tp) { tx = z.tp[0]; ty = z.tp[1]; }   // v0.24 a subzone whose centre is solid rock names a spot to land on
  if (z.poly) {   // a round subzone's centre can be another place (the Benches' centre is the Fallow lake): spiral out to a spot that is really this one
    const ok = (x, y) => inSub(z, x, y) && !subs.slice(0, i).some(o => inSub(o, x, y)) && !blockedAt(x, y);
    for (let r = 0, found = false; r < 90 * TILE && !found; r += TILE) for (let a = 0; a < 24 && !found; a++) {
      const x = tx + Math.cos(a / 24 * Math.PI * 2) * r, y = ty + Math.sin(a / 24 * Math.PI * 2) * r; if (ok(x, y)) { tx = x; ty = y; found = true; } }
  }
  devTeleport(mapId, tx, ty); closeModals();
  showToast(`🛠 ${z.name}`);
}
export function devHealAll() {
  state.party.forEach(m => { m.hp = m.maxHp; m.res = CLASS_DEFS[m.cls].resName === 'Rage' ? m.maxRes : m.maxRes; m.cooldowns.fill(0); });
  state.potionCd = 0; showToast('💚 Party healed & revived');
}
export function devProf(id) { state.prof = { id, skill: 1, tier: 0 }; G.questVersion++; saveGame(false); renderDevModal(); showToast(`⚒ Profession: ${PROFS[id].name}`); }
export function devProfSkill(n) { const pr = state.prof; if (!pr.id) return; pr.tier = Math.max(pr.tier, PROF_TIERS.findIndex(t => t.cap >= Math.min(100, pr.skill + n))); pr.skill = Math.min(100, pr.skill + n); saveGame(false); renderDevModal(); }
export function devProfMats() { if (!state.prof.id) return; Object.keys(MATS).forEach(k => { if (MATS[k].prof === state.prof.id) addMat(k, 10); }); state.dust += 10; saveGame(false); showToast('⚒ +10 of each of your materials, +10 dust'); renderDevModal(); }
export function devHealTarget() { const t = getTargetEnemy(); if (!t) { showToast('🎯 No target — Tab to pick one'); return; } t.hp = t.maxHp; showToast(`💚 ${t.name} back to full`); }
export function devDepotUnlockHard() { state.depot.hardOpen = true; saveGame(false); renderDevModal(); showToast('⚙️ Hard mode unlocked'); }
export function devResetEnemies() {
  if (DUNGEON_DEFS[state.mapId]) { depotReset(true, state.mapId); return; }
  getMapEnemies().forEach(e => { e.alive = true; e.hp = e.maxHp; e.x = e.homeX; e.y = e.homeY; e.inCombat = false; e.evading = false; e.threat = {}; e.cast = null; e.burnTimer = 0; e.slowTimer = 0; e.stunTimer = 0; });
  state.telegraphs = []; state.targetEnemyId = null; showToast('🔄 Every enemy on this map respawned & reset');
}
export function devKillTarget() {
  const t = getTargetEnemy(); if (!t || !t.alive) { showToast('🎯 No target — Tab to pick one'); return; }
  t.evading = false; dealDamage(getPlayer(), t, t.hp + 99999, 0, false, '#f97316');
}
export function devSetLevel(lv) {
  lv = Math.max(1, Math.min(MAX_LEVEL, lv | 0)); const p = getPlayer();
  state.level = lv; state.xp = 0; state.xpToNext = getXpForLevel(lv);
  state.known = {}; SKILL_UNLOCK[p.cls].forEach((u, i) => { if (u <= lv) state.known[i] = maxRankAt(lv); });
  if (spentPoints(state.talents) > talentPointsAt(lv)) { state.talents = {}; G.talentVer++; }
  hirelings().forEach(m => { if (m.level > lv + 3) m.level = lv + 3; });
  recalcPartyMaxStats(true); G.partyFramesKey = ''; buildHotbar(); G.questVersion++; refreshTalentBadge();
  levelBeam(p); Sfx.play('level_up'); saveGame(false); renderDevModal();
}
export function devGold(n) { state.gold += n; Sfx.play('coin'); saveGame(false); renderDevModal(); }
export function devPotions() { state.potions = Math.max(state.potions, 10); state.potionCd = 0; Sfx.play('potion'); renderDevModal(); }
export function devHearth() { state.hearth.cd = 0; showToast('🏠 Hearthstone ready'); renderDevModal(); }
export function devQuestDone(qId) {
  const def = QUEST_DEFS[qId], act = state.quests.active[qId]; if (!def || !act) return;
  def.objectives.forEach(o => { act.progress[o.id] = o.required; });
  G.questVersion++; renderQuestTracker(); saveGame(false); renderDevModal();
}
export function devQuestFinish(qId) { devQuestDone(qId); turnInQuest(qId); openModal('devModal'); }
export function devQuestDrop(qId) { delete state.quests.active[qId]; G.questVersion++; renderQuestTracker(); saveGame(false); renderDevModal(); }
export function devQuestStep(d) { devQIdx = (devQIdx + d + QUEST_ORDER.length) % QUEST_ORDER.length; renderDevModal(); }
export function devSkipTo() {
  // Marks every quest before the chosen one as done (no rewards), so it becomes available at its giver.
  QUEST_ORDER.slice(0, devQIdx).forEach(id => { delete state.quests.active[id]; if (!state.quests.completed[id]) state.quests.completed[id] = 1; });
  G.questVersion++; renderQuestTracker(); saveGame(false);
  showToast(`⏭ Story skipped to “${QUEST_DEFS[QUEST_ORDER[devQIdx]].title}”`); renderDevModal();
}
export function devAcceptPicked() { const id = QUEST_ORDER[devQIdx]; if (!isQuestAvailable(id)) { showToast('Not available yet — Skip to here first (or it is done/active)'); return; } acceptQuest(id); openModal('devModal'); }
export function renderDevModal() {
  const body = document.getElementById('devBody'); if (!body || document.getElementById('devModal').classList.contains('hidden')) return;
  const d = dev(), p = getPlayer(), tg = (on, label, fn) => `<button onclick="${fn}" class="dev-btn ${on ? 'dev-on' : ''}">${label}</button>`;
  const btn = (label, fn, cls = '') => `<button onclick="${fn}" class="dev-btn ${cls}">${label}</button>`;
  const mapId = G.devTpMap || state.mapId;
  const sec = (t, inner) => `<div class="bg-slate-900/70 rounded-xl p-2.5 border border-slate-700/70"><div class="text-[10px] font-extrabold uppercase tracking-wider text-orange-300 mb-1.5">${t}</div>${inner}</div>`;
  const qid = QUEST_ORDER[devQIdx], qdef = QUEST_DEFS[qid];
  const qState = state.quests.active[qid] ? 'active' : state.quests.completed[qid] ? 'done' : isQuestAvailable(qid) ? 'available' : 'locked';
  const active = Object.keys(state.quests.active);
  body.innerHTML =
    sec('Toggles', `<div class="grid grid-cols-3 gap-1.5">
      ${tg(d.ghost, '👻 Ghost', "devSet('ghost')")}${tg(d.god, '🛡️ God', "devSet('god')")}${tg(d.noclip, '🧱 Noclip', 'devToggleNoclip()')}
      ${tg(d.speed > 1, `👟 Speed ${d.speed}×`, 'devCycleSpeed()')}${tg(d.overlay, '📐 Overlay', "devSet('overlay')")}${btn('⏻ Dev Off', 'toggleDevMode(false)', 'text-rose-300')}</div>
      <div class="text-[10px] text-slate-500 mt-1">Ghost: nothing aggroes or hurts you (turn it off to fight). God: you can fight but can't be hurt, no cooldowns.</div>`) +
    sec(`Atmosphere · ${clockText()} ${Atmo.phase((state.clock || 0) / Atmo.DAY_LEN)}${ATMO_MAPS.has(state.mapId) ? ' · ' + Atmo.WX[Atmo.weatherOf(state.mapId) || 'clear'].name : ' · indoors'} · ${settings.atmo || 'full'}`, `<div class="grid grid-cols-4 gap-1.5 mb-1.5">
      ${['dawn', 'day', 'dusk', 'night'].map(ph => tg(Atmo.phase((state.clock || 0) / Atmo.DAY_LEN) === ph, Atmo.PHASE_ICON[ph] + ' ' + ph[0].toUpperCase() + ph.slice(1), `devTime('${ph}')`)).join('')}
      ${btn('⏩ +1 hr', 'devTime(60)')}${btn('⏩ +3 hr', 'devTime(180)')}${tg(d.clockFreeze, '⏸ Freeze', "devSet('clockFreeze'); renderDevModal()")}${btn('🌦️ ' + { full: 'Full', low: 'Low', off: 'Off' }[settings.atmo || 'full'], 'cycleAtmo(); renderDevModal()')}</div>
      <div class="flex flex-wrap gap-1">${Atmo.zoneWeathers(state.mapId).map(k => tg(Atmo.weatherOf(state.mapId) === k, Atmo.WX[k].icon + ' ' + Atmo.WX[k].name, `devWeather('${k}')`)).join('') || '<span class="text-slate-500">No weather indoors.</span>'}</div>`) +
    sec('Move', `<div class="grid grid-cols-2 gap-1.5 mb-1.5">${btn('🛟 Unstuck', 'devUnstuck(); closeModals()')}${btn('🚩 Zone Start', 'devZoneStart(); closeModals()')}</div>
      <div class="flex flex-wrap gap-1 mb-1.5">${Object.keys(MAPS).map(id => tg(id === mapId, MAPS[id].name, `setDevTpMap('${id}'); renderDevModal()`)).join('')}</div>
      <div class="grid grid-cols-2 gap-1">${MAPS[mapId].subzones.map((z, i) => btn(`📍 ${z.name}`, `devTpSub('${mapId}', ${i})`)).join('')}</div>`) +
    sec(`Character · Lv ${state.level} · ${state.gold}g · ${state.potions} potions`, `<div class="flex items-center gap-1.5 mb-1.5">
      ${btn('− Lv', `devSetLevel(${state.level - 1})`)}${[1, 10, 15, 20, 25, 30, 35].map(n => btn(String(n), `devSetLevel(${n})`, n === state.level ? 'dev-on' : '')).join('')}${btn('+ Lv', `devSetLevel(${state.level + 1})`)}</div>
      <div class="grid grid-cols-3 gap-1.5">${btn('🪙 +100', 'devGold(100)')}${btn('🪙 +1000', 'devGold(1000)')}${btn('🧪 Potions', 'devPotions()')}
      ${btn('💚 Heal Party', 'devHealAll()')}${btn('🏠 Hearth Ready', 'devHearth()')}${btn('💀 Kill Target', 'devKillTarget()')}
      ${btn('🔄 Reset Enemies', 'devResetEnemies()')}</div>`) +
    sec(`Profession · ${state.prof.id ? `${PROFS[state.prof.id].name} ${state.prof.skill}/${profCap()} (${PROF_TIERS[state.prof.tier].name})` : 'none'}`, `<div class="grid grid-cols-3 gap-1.5">
      ${Object.keys(PROFS).map(k => tg(state.prof.id === k, PROFS[k].icon + ' ' + PROFS[k].name, `devProf('${k}')`)).join('')}
      ${btn('+10 skill', 'devProfSkill(10)')}${btn('+25 skill', 'devProfSkill(25)')}${btn('📦 +10 mats', 'devProfMats()')}
      ${btn('⚒ Trainer', "devTeleport('ironhearth', QUEST_GIVERS.find(n => n.id === PROFS[state.prof.id || 'herbalism'].trainer).x, QUEST_GIVERS.find(n => n.id === PROFS[state.prof.id || 'herbalism'].trainer).y + 50); closeModals()")}${btn('🧰 Chest', "state.currentInn = 'ironhearth'; openChest()")}${btn('⚒ Window', 'openProfession()')}</div>
      <div class="text-[10px] text-slate-500 mt-1">+skill also trains the tier it reaches (ignores the level lock).</div>`) +
    sec(`Millward Depot · ${state.depot.mode === 'hard' ? 'Hard' : 'Normal'} · ${Object.keys(state.depot.dead).length} down · clears ${state.depot.clears.normal}/${state.depot.clears.hard}`, `<div class="grid grid-cols-3 gap-1.5 mb-1.5">
      ${btn('🔄 Reset Dungeon', "depotReset(true, 'millward'); renderDevModal()")}${tg(state.depot.mode === 'normal', 'Normal', "depotSetMode('normal', true, 'millward'); renderDevModal()")}${tg(state.depot.mode === 'hard', 'Hard', "depotSetMode('hard', true, 'millward'); renderDevModal()")}
      ${btn('🔓 Unlock Hard', 'devDepotUnlockHard()')}${btn('💚 Heal Target', 'devHealTarget()')}${btn('💀 Kill Target', 'devKillTarget()')}</div>
      <div class="grid grid-cols-3 gap-1">${MAPS.millward.subzones.map((z, i) => btn(`📍 ${z.name}`, `devTpSub('millward', ${i})`)).join('')}${btn('⚙️ Console', `devTeleport('millward', MD.console.x, MD.console.y + 50); closeModals()`)}</div>`) +
    sec(`Slagborn Hollow · ${dgState('slagborn_hollow').mode === 'hard' ? 'Hard' : 'Normal'} · ${Object.keys(dgState('slagborn_hollow').dead).length} down · clears ${dgState('slagborn_hollow').clears.normal}/${dgState('slagborn_hollow').clears.hard}`, `<div class="grid grid-cols-3 gap-1.5 mb-1.5">
      ${btn('🔄 Reset Dungeon', "depotReset(true, 'slagborn_hollow'); renderDevModal()")}${tg(dgState('slagborn_hollow').mode === 'normal', 'Normal', "depotSetMode('normal', true, 'slagborn_hollow'); renderDevModal()")}${tg(dgState('slagborn_hollow').mode === 'hard', 'Hard', "depotSetMode('hard', true, 'slagborn_hollow'); renderDevModal()")}
      ${btn('🔓 Unlock Hard', "dgState('slagborn_hollow').hardOpen = true; saveGame(false); renderDevModal()")}${btn('⚙️ Console', `devTeleport('slagborn_hollow', SH.console.x, SH.console.y + 50); closeModals()`)}${btn("🐺 Grimfang's Den", `devTeleport('grimfang_den', GD.entry.x, GD.entry.y); closeModals()`)}</div>
      <div class="grid grid-cols-3 gap-1">${MAPS.slagborn_hollow.subzones.map((z, i) => btn(`📍 ${z.name}`, `devTpSub('slagborn_hollow', ${i})`)).join('')}${btn('🐺 Lair', `devTeleport('grimfang_den', 46 * TILE, 30 * TILE); closeModals()`)}</div>`) +
    sec('Shaft Nine', `<div class="grid grid-cols-3 gap-1 mb-1">${btn('⛓️ Open Lift', "state.quests.completed.ar13_shafthead = true; state.quests.completed.ar14_lift = true; saveGame(false); renderDevModal()")}${btn('🔓 Unlock Hard', "dgState('shaft_nine').hardOpen = true; saveGame(false); renderDevModal()")}${btn('🔑 Key', "dgState('shaft_nine').key = true; saveGame(false); renderDevModal()")}</div>
      <div class="grid grid-cols-3 gap-1">${MAPS.shaft_nine.subzones.map((z, i) => btn(`📍 ${z.name}`, `devTpSub('shaft_nine', ${i})`)).join('')}${btn('⚙️ Console', `devTeleport('shaft_nine', SN.console.x, SN.console.y + 50); closeModals()`)}</div>`) +
    sec('Assay Vault', `<div class="grid grid-cols-3 gap-1 mb-1">${btn('🔓 Open Vault', "state.quests.completed.aq11_vault = true; saveGame(false); renderDevModal()")}${btn('⚖️ All Seals', "['deepvein', 'meridian', 'lumen', 'compact'].forEach(f => dgState('assay_vault').dead['av_boss_' + f] = true); spawnDungeon('assay_vault'); saveGame(false); renderDevModal()")}${btn('🔄 Reset Dungeon', "depotReset(true, 'assay_vault'); renderDevModal()")}${tg(dgState('assay_vault').mode === 'normal', 'Normal', "depotSetMode('normal', true, 'assay_vault'); renderDevModal()")}${tg(dgState('assay_vault').mode === 'hard', 'Hard', "depotSetMode('hard', true, 'assay_vault'); renderDevModal()")}</div>
      <div class="grid grid-cols-3 gap-1">${MAPS.assay_vault.subzones.map((z, i) => btn(`📍 ${z.name}`, `devTpSub('assay_vault', ${i})`)).join('')}</div>`) +
    sec('Wayfarers', `<div class="grid grid-cols-3 gap-1.5">${btn('🧭 Spawn Here', 'devWfSpawn()')}${btn('🤝 Spawn in Party', 'devWfJoin()')}${btn('⏩ Time Up', 'devWfExpire()')}</div>
      <div class="text-[10px] text-slate-400 mt-1">${WF_ZONES[state.mapId] ? `On this map: ${wfList().map(w => `${w.name} L${w.level} (${w.mode}${w.gathered ? `, ${w.gathered} gathered` : ''})`).join(', ') || 'none'}` : 'None roam here (instance).'}</div>`) +
    sec('Quests', (active.length ? active.map(id => `<div class="flex items-center gap-1 mb-1"><span class="flex-1 truncate text-slate-200">${QUEST_DEFS[id].title}${isQuestObjectivesDone(id) ? ' ✅' : ''}</span>
        ${btn('Complete', `devQuestDone('${id}')`)}${btn('Finish', `devQuestFinish('${id}')`)}${btn('Drop', `devQuestDrop('${id}')`, 'text-rose-300')}</div>`).join('') : '<div class="text-slate-500 mb-1">No active quests.</div>') +
      `<div class="flex items-center gap-1 mt-2">${btn('◀', 'devQuestStep(-1)')}<span class="flex-1 text-center truncate"><b class="text-amber-200">${qdef.title}</b> <span class="text-slate-400">Lv ${QUEST_LEVELS[qid] || '?'} · ${qState}</span></span>${btn('▶', 'devQuestStep(1)')}</div>
      <div class="grid grid-cols-2 gap-1.5 mt-1.5">${btn('⏭ Skip story to here', 'devSkipTo()')}${btn('📜 Accept it', 'devAcceptPicked()')}</div>
      <div class="text-[10px] text-slate-500 mt-1">Skip marks every earlier quest done (no rewards) so this one is offered by its giver.</div>`);
}
export function devWfSpawn() { if (!WF_ZONES[state.mapId]) { showToast('No wayfarers in instances.'); return; } wfEnsure(state.mapId, true); const p = getPlayer(), sp = wfFreeSpot(p.x, p.y, 50, 90), w = wfMake(state.mapId, sp.x, sp.y); w.level = state.level; state.wf[state.mapId].push(w); wfSay(w, WF_SAY.arrive); renderDevModal(); }
export function devWfJoin() { devWfSpawn(); const l = state.wf[state.mapId]; if (l && l.length) { const w = l[l.length - 1]; w.mode = 'rest'; inviteWayfarer(w.id); } renderDevModal(); }
export function devWfExpire() { hirelings().forEach(m => { if (m.tier === 'wayfarer') m.wfUntil = 0; }); wfList().forEach(w => { w.life = 0; }); showToast('🛠 Wayfarers: time is up for everyone.'); }
export function drawDevOverlay() {
  // world-space pass (inside camera transform)
  const solids = SOLIDS[state.mapId] || [];
  ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(248, 113, 113, 0.9)'; ctx.fillStyle = 'rgba(248, 113, 113, 0.12)';
  for (const r of solids) if (onCam(r.x + r.w / 2, r.y + r.h / 2, Math.max(r.w, r.h))) {
    if (r.tree) { ctx.strokeStyle = 'rgba(134, 239, 172, 0.8)'; ctx.strokeRect(r.x + 0.5, r.y + 0.5, r.w, r.h); ctx.strokeStyle = 'rgba(248, 113, 113, 0.9)'; continue; } ctx.fillRect(r.x, r.y, r.w, r.h); ctx.strokeRect(r.x + 0.5, r.y + 0.5, r.w, r.h); }
  ctx.font = '700 10px monospace'; ctx.textAlign = 'center';
  for (const e of getMapEnemies()) {
    if (!onCam(e.homeX, e.homeY, 460)) continue;
    ctx.strokeStyle = e.disposition === 'hostile' ? 'rgba(239, 68, 68, 0.35)' : 'rgba(250, 204, 21, 0.35)';
    ctx.beginPath(); ctx.arc(e.homeX, e.homeY, e.tier === 'boss' ? 200 : 144, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = e.alive ? '#f87171' : '#64748b'; ctx.fillRect(e.homeX - 3, e.homeY - 3, 6, 6);
    ctx.fillText(`${e.name} L${e.level}${e.alive ? '' : ' ✝' + Math.ceil(e.respawnTimer)}`, e.homeX, e.homeY + 14);
  }
  for (const pt of PORTALS) if (pt.map === state.mapId) { ctx.strokeStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.stroke(); ctx.fillStyle = '#7dd3fc'; ctx.fillText('→ ' + pt.toMap, pt.x, pt.y - pt.r - 4); }
  for (const o of WORLD_OBJECTS) if (o.map === state.mapId) { ctx.strokeStyle = '#c084fc'; ctx.strokeRect(o.x - 14, o.y - 14, 28, 28); }
}
export function drawDevReadout() {
  const p = getPlayer(), map = MAPS[state.mapId];
  const sz = map.subzones.find(z => inSub(z, p.x, p.y)) || map.subzones[0];
  const lines = [`${map.name} · ${sz.name}`, `tile ${(p.x / TILE).toFixed(1)}, ${(p.y / TILE).toFixed(1)}  (px ${p.x | 0}, ${p.y | 0})`,
    `${G.fpsAvg.toFixed(0)} fps · ${getMapEnemies().filter(e => e.alive).length} enemies · ${state.particles.length} particles${blockedAt(p.x, p.y) ? ' · INSIDE SOLID' : ''}`];
  ctx.font = '700 11px monospace'; ctx.textAlign = 'left';
  const w = Math.max(...lines.map(l => ctx.measureText(l).width)) + 14, y0 = canvas.height - 150;
  ctx.fillStyle = 'rgba(2, 6, 23, 0.78)'; ctx.fillRect(8, y0, w, lines.length * 15 + 8);
  ctx.fillStyle = '#fdba74'; lines.forEach((l, i) => ctx.fillText(l, 15, y0 + 15 + i * 15));
}
