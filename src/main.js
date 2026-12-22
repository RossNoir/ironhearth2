// Project Ironhearth · main.js: Entry point: loads every module in order, HUD mode, startup, the frame loop and the window exports
// that the inline onclick handlers in index.html and the HTML templates call.
import './style.css';
import { openShop, renderShopModal, shopBuy } from './ui/shop.js';
import { initTitle, showTitle, isTitleOpen } from './title.js';
import * as Profile from './profile.js';
import ZD_WW from './zones/whispering_woods.json';
import ZD_TV from './zones/thornmere.json';
import ZD_AR from './zones/anvil_reaches.json';
import ZD_AQ from './zones/ashen_quarry.json';
import ZD_IH from './zones/ironhearth.json';
import ZD_HG from './zones/hearthgate.json';
import * as Atmo from './atmo.js';
import * as Sfx from './sfx.js';
import * as Music from './music.js';
import './core/canvas.js';
import './core/state.js';
import './dungeons/dungeon-state.js';
import './core/settings.js';
import './data/classes.js';
import './world/maps.js';
import { saCloseValve, saValves, inChannel as saInChannel } from './dungeons/sunken-archive.js';
import './items/loot.js';
import './core/helpers.js';
import './data/npcs.js';
import './data/quests.js';
import './data/quests-vale.js';
import './data/quests-reaches.js';
import './data/quests-quarry.js';
import './data/quest-index.js';
import './party/party.js';
import './party/reputation.js';
import './world/spawn.js';
import './core/game.js';
import './world/travel.js';
import './quests/engine.js';
import './quests/quest-ui.js';
import './render/fx.js';
import './combat/combat.js';
import './combat/pets.js';
import './dungeons/shaft-nine.js';
import './combat/stealth.js';
import './core/input.js';
import './items/professions.js';
import './world/interact.js';
import './world/movement.js';
import './core/update.js';
import './combat/companions.js';
import './dungeons/dungeons.js';
import './dungeons/bosses.js';
import './dungeons/defs.js';
import './core/dev.js';
import './world/wayfarers.js';
import './combat/enemies.js';
import './render/sprites.js';
import './render/zones.js';
import './render/interiors.js';
import './render/entities.js';
import './render/render.js';
import './render/minimap.js';
import './core/assets.js';
import './ui/world-map.js';
import './ui/hud.js';
import './ui/bag.js';
import './ui/party.js';
import './ui/tips.js';
import './ui/panels.js';
import { G } from './core/g.js';
import { canvas, ctx } from './core/canvas.js';
import { state } from './core/state.js';
import { dgState, snLiftOpen } from './dungeons/dungeon-state.js';
import { saveSettings, settings } from './core/settings.js';
import { ALL_CLASSES, CLASS_DEFS, getXpForLevel } from './data/classes.js';
import { SA, AQ_ENTRY, AQ_HEARTH, AQ_INN_DOOR, AQ_STORE_DOOR, AQ_VAULT, AQ_WAYSHRINE, AV, AV_WINGS, avSeal, avSealsAll, AR_BUILDINGS, AR_ENTRY, AR_SHAFT, AR_SOLIDS, AR_TREES, BH_HEARTH, BH_WAYSHRINE, GD, HG_BUILDINGS, HG_INN_DOOR, HG_TRAIN, IH_BUILDINGS, INNS, INN_L, LAYOUTS, MAPS, MD, PORTALS, SH, SHIFT_LEDGER, SN, SOLIDS, TREE_SETS, TV_BUILDINGS, TV_HEARTH, WW_BUILDINGS, WW_CAMPFIRE, WW_DEN_MOUTH, curInn, northGateOpen, outerMapId, slideClear, southGateOpen } from './world/maps.js';
import { canEquip, gearName, generateLoot, makeItem, upgradeDelta, useHealthPotion } from './items/loot.js';
import { dist, enemyById, getMapEnemies, getPlayer, getTargetEnemy, isAnyModalOpen, showToast, tabTarget } from './core/helpers.js';
import { QUEST_GIVERS } from './data/npcs.js';
import { QUEST_DEFS } from './data/quests.js';
import { QUEST_LEVELS, QUEST_ORDER, WORLD_OBJECTS, objectUsable, questXp, useWorldObject } from './data/quest-index.js';
import { CUT_CAP, TIERS, createMember, getMemberStats, hirelings, memberLevel, partyShare, partyShareRaw, playerSellValue, recalcPartyMaxStats, talentPointsFree, trainable } from './party/party.js';
import { addRep, npcGreeting, repOf, startRep, townEdge, townFaction } from './party/reputation.js';
import { settleTrees } from './world/spawn.js';
import { applyIdentity, beginCharacter, defaultSpec, initNewGame, loadGame, returnToTitle, saveGame, startTutorial } from './core/game.js';
import { fastTravelWayshrine, hudInset, measureHudInsets, transitionToMap, useHearthstone } from './world/travel.js';
import { acceptQuest, getNpcQuestStatus, isQuestAvailable, isQuestObjectivesDone, openNpc, turnInQuest, updateQuestProgress } from './quests/engine.js';
import { abandonQuest, openQuestLog, pickNpcQuest, renderQuestTracker, toggleQuestTracker } from './quests/quest-ui.js';
import { levelBeam } from './render/fx.js';
import { PARTY_DMG, dealDamage, earnGold, gainXp, handleEnemyDeath, lootDrop, useSkill } from './combat/combat.js';
import { PET_DEFS, choosePet, petSic } from './combat/pets.js';
import { snCancelEvent, snFree, snOpenBox, snRide, snStartEvent } from './dungeons/shaft-nine.js';
import { breakStealth, canPick, enterStealth, pickPocket } from './combat/stealth.js';
import { handleQuestModalConfirm, joyUserChoice, joyZone, toggleTouchControls } from './core/input.js';
import { BUFFS, ENCHANTS, MATS, PROFS, PROF_TIERS, RECIPES, TRAINER_TOWNS, buffOn, chooseProf, craftRecipe, essenceFromSalvage, gearEnch, itemStats, nearTrainer, nodeAccess, openProfession, profSelect, renderProfModal, trainProfTier, trainerDist, trainerNpc, useConsumable } from './items/professions.js';
import { VENDORS, activeInteract, breakCombat, checkInteractables, gatherNode, renderAutoBtn, setAutoAttack, toggleStance, triggerInteract } from './world/interact.js';
import { MAP_LAYOUT, MAP_SAFE, blockedAt, damagePartyMember, getTopThreatMember, moveEntity, onRoad, wading } from './world/movement.js';
import { update } from './core/update.js';
import { denStash, dgBlocked, dgStandDown, dgWalkable, dodgeVec, mdStandDown, spawnDepot, spawnDungeon, tgHits } from './dungeons/dungeons.js';
import { BOSS_AI } from './dungeons/bosses.js';
import { DUNGEON_DEFS, MD_DROP, depotReset, depotSetMode, dgOpenChest, mdOpenChest, mdPurpleChance, openDepotConsole, partyWipe } from './dungeons/defs.js';
import { devAcceptPicked, devCycleSpeed, devGold, devHealAll, devHearth, devKillTarget, devOn, devPotions, devProf, devProfMats, devProfSkill, devQuestDone, devQuestDrop, devQuestFinish, devQuestStep, devResetEnemies, devSet, devSetLevel, devSkipTo, devTeleport, devToggleNoclip, devTpSub, devUnstuck, devWfExpire, devWfJoin, devWfSpawn, devZoneStart, refreshDevHud, renderDevModal, toggleDevMode } from './core/dev.js';
import { WF_ZONES, checkWayfarerParty, inviteWayfarer, updateWayfarers, wayfarerLeave, wfEnsure, wfList, wfMake } from './world/wayfarers.js';
import { stalkerPounce } from './combat/enemies.js';
import { startSwing, swingP } from './render/sprites.js';
import { render } from './render/render.js';
import { AssetManager, handleClearAllAssets, setAssetTab, triggerAssetUpload } from './core/assets.js';
import { WORLD_ZONES, setMapTab, worldFit, worldHop, worldPick, worldZoom, wv } from './ui/world-map.js';
import { buildHotbar, closeModals, openModal } from './ui/hud.js';
import { bagSelect, chestLoad, chestMat, chestPut, chestTake, equipItem, inTown, openChest, salvageAllCommon, salvageItem, sellAllJunk, sellItem, setBagFilter } from './ui/bag.js';
import { buyRound, dismissMember, enterInn, hireCandidate, innPool, inviteAlt, leaveInn, openInn } from './ui/party.js';
import { hideTip, resetTips, setTipsEnabled, showTip } from './ui/tips.js';
import { cycleAtmo, devTime, devWeather, handleResetSave, learnSkill, learnTalent, nudgeXpRate, openTrainer, renderRepModal, resetTalents, selectTalent, setMusicVol, setSfxVol, setXpRate, toggleEffects, toggleShake, updateAiOptions } from './ui/panels.js';

// ==================== HUD MODE (auto / compact / full) ====================
export const HUD_KEY = 'project_ironhearth_hud_mode';
export let hudMode = 'auto'; G.gamepadSeen = false;
try { hudMode = localStorage.getItem(HUD_KEY) || 'auto'; } catch (_) {}
export function applyHudMode() {
  G.hudInsetT = 0;   // re-measure the HUD for the camera next frame
  const compact = hudMode === 'compact' || (hudMode === 'auto' && (G.gamepadSeen || window.innerHeight < 520));
  document.documentElement.classList.toggle('hud-compact', compact);
  if (compact && G.gamepadSeen && !joyUserChoice) joyZone.classList.add('hidden'); // physical sticks: no on-screen thumbstick
  const lbl = document.getElementById('hudModeLabel');
  if (lbl) lbl.textContent = 'HUD: ' + (hudMode === 'auto' ? 'Auto' : hudMode === 'compact' ? 'Compact' : 'Full');
}
export function cycleHudMode() {
  hudMode = { auto: 'compact', compact: 'full', full: 'auto' }[hudMode];
  try { localStorage.setItem(HUD_KEY, hudMode); } catch (_) {}
  applyHudMode(); showToast('HUD mode: ' + hudMode);
}
window.addEventListener('resize', applyHudMode);
document.getElementById('errBanner').addEventListener('click', e => e.currentTarget.classList.add('hidden'));

// ==================== STARTUP ====================
applyHudMode();
{ const cm = navigator.userAgent.match(/Chrome\/(\d+)/), el = document.getElementById('uaInfo');
  const ua = () => { if (el) el.textContent = `WebView: Chrome ${cm ? cm[1] : '?'} · screen ${window.innerWidth}×${window.innerHeight} @${(window.devicePixelRatio || 1).toFixed(2)}x · v0.16.0`; };
  ua(); window.addEventListener('resize', ua); }
AssetManager.init();
initTitle({ assets: AssetManager, classDefs: CLASS_DEFS, version: 'v0.27.12', settings, onMute: m => { settings.musicMuted = m; saveSettings(); }, onStart: meta => beginCharacter(meta) });
if (/[?&]notitle\b/.test(location.search)) beginCharacter(Profile.lastChar() || Profile.addChar({ name: 'Tester', classId: 'vanguard' }));
else { initNewGame(); buildHotbar(); renderQuestTracker(); showTitle('main'); }

export let lastTime = performance.now();
export const MIN_FRAME_MS = 10; // caps ~100fps; a 120Hz screen runs at 60, a 60/90Hz screen runs flat out
export function loop(now) {
  requestAnimationFrame(loop);
  if (isTitleOpen()) { lastTime = now; return; }
  const elapsed = now - lastTime;
  if (elapsed < MIN_FRAME_MS) return;
  lastTime = now; G.fpsAvg = G.fpsAvg * 0.95 + (1000 / elapsed) * 0.05;
  try { update(Math.min(0.05, elapsed / 1000)); } catch (e) { reportError('update', e); }
  try { render(); } catch (e) { reportError('render', e); ctx.setTransform(1, 0, 0, 1, 0, 0); }
}
export function reportError(where, e) {
  const msg = where + ': ' + (e && e.message ? e.message : e);
  try { localStorage.setItem('project_ironhearth_last_error', msg + ' @ ' + new Date().toISOString()); } catch (_) {}
  if (reportError._last === msg) return;
  reportError._last = msg;
  const el = document.getElementById('errBanner');
  if (el) { el.textContent = '⚠ ' + msg + ' (tap to hide)'; el.classList.remove('hidden'); }
  console.error(e);
}
document.addEventListener('visibilitychange', () => { lastTime = performance.now(); if (document.hidden) saveGame(false); });
requestAnimationFrame(loop);

// ==================== GLOBAL EXPORTS ====================
// Inline HTML handlers (onclick=...) and debug/test hooks need these on window.
refreshDevHud(); renderAutoBtn();
Object.assign(window, { SA, saCloseValve, saValves, saInChannel, G_: () => G, openShop, shopBuy, renderShopModal, applyIdentity, hudInset, measureHudInsets, wading, handleEnemyDeath, playerSellValue, townFaction, addRep, repOf, startRep, townEdge, npcGreeting, getNpcQuestStatus, renderRepModal, createMember, recalcPartyMaxStats, WORLD_OBJECTS_RAW: () => WORLD_OBJECTS, ZD_WW_RAW: ZD_WW, ZD_TV_RAW: ZD_TV, ZD_AR_RAW: ZD_AR, ZD_AQ_RAW: ZD_AQ, MAP_SAFE, ZD_IH_RAW: ZD_IH, ZD_HG_RAW: ZD_HG, onRoad, MAP_LAYOUT, southGateOpen, moveEntity, cycleAtmo, devTime, devWeather, __atmo: Atmo, AQ_ENTRY, AQ_INN_DOOR, AQ_STORE_DOOR, AQ_WAYSHRINE, AQ_VAULT, AQ_HEARTH, AV, AV_WINGS, avSeal, avSealsAll, SN, snFree, snStartEvent, snRide, snOpenBox, snLiftOpen, snCancelEvent, snEventState: () => G.snEvent, snMinersList: () => G.snMiners, damagePartyMember, checkInteractables, choosePet, PET_DEFS, pickPocket, canPick, enterStealth, breakStealth, petSic, ALL_CLASSES, gearName, abandonQuest, enterInn, leaveInn, INN_L, curInn, outerMapId, SHIFT_LEDGER, PORTALS, DUNGEON_DEFS, dgState, spawnDungeon, dgWalkable, dgBlocked, dgStandDown, dgOpenChest, denStash, LAYOUTS, SH, GD, WW_DEN_MOUTH, depotReset, depotSetMode, openDepotConsole, dist, startSwing, swingP, getTargetEnemy, WW_CAMPFIRE, partyWipe, WF_ZONES, wfList, wfEnsure, wfMake, inviteWayfarer, wayfarerLeave, checkWayfarerParty, updateWayfarers, partyShare, partyShareRaw, CUT_CAP, earnGold, devWfSpawn, devWfJoin, devWfExpire, inTown, questXp, QUEST_LEVELS, QUEST_ORDER, getXpForLevel, nearTrainer, AR_ENTRY, AR_SHAFT, AR_TREES, AR_BUILDINGS, AR_SOLIDS, BH_HEARTH, BH_WAYSHRINE, northGateOpen, stalkerPounce, trainerDist, TRAINER_TOWNS, WORLD_OBJECTS, QUEST_GIVERS, TREE_SETS, IH_BUILDINGS, HG_BUILDINGS, TV_BUILDINGS, WW_BUILDINGS, HG_TRAIN, VENDORS, settleTrees, PROFS, PROF_TIERS, MATS, RECIPES, ENCHANTS, BUFFS, chooseProf, trainProfTier, craftRecipe, openProfession, profSelect, renderProfModal, useConsumable, nodeAccess, gatherNode, itemStats, gearEnch, buffOn,
  openChest, chestPut, chestTake, chestMat, chestLoad, devProf, devProfSkill, devProfMats, trainerNpc, nearTrainer, essenceFromSalvage, PARTY_DMG, loadGame, getTopThreatMember, partyWipe, enemyIdx: () => enemyById, spawnDepot, depotReset, depotSetMode, openDepotConsole, mdOpenChest, mdStandDown, MD, MD_DROP, BOSS_AI, tgHits, dodgeVec, mdPurpleChance, openQuestLog, pickNpcQuest, breakCombat, setAutoAttack, renderAutoBtn, bagSelect, worldHop, setMapTab, worldPick, worldZoom, worldFit, WORLD_ZONES, worldState: () => ({ sel: G.worldSel, tab: G.mapTab, fromShrine: G.mapFromShrine, view: { ...wv } }), Profile, settings, SOLIDS, QUEST_ORDER, makeItem, TIERS, defaultSpec, recalcPartyMaxStats, getMemberStats, INNS, objectUsable, isQuestAvailable, isQuestObjectivesDone, slideClear, TV_HEARTH, PORTALS, blockedAt, toggleDevMode, devSet, devToggleNoclip, devCycleSpeed, devUnstuck, devZoneStart, devTeleport, devTpSub, devHealAll, devResetEnemies, devKillTarget, devSetLevel, devGold, devPotions, devHearth, devQuestDone, devQuestFinish, devQuestDrop, devQuestStep, devSkipTo, devAcceptPicked, renderDevModal, devOn, setDevTpMap: v => { G.devTpMap = v; }, Sfx, setSfxVol, toggleShake, toggleEffects, levelBeam, dealDamage, openNpc, handleQuestModalConfirm, gatherNode, HG_INN_DOOR, getNpcQuestStatus, triggerInteract, getActiveInteract: () => activeInteract, showTip, hideTip, setTipsEnabled, resetTips, startTutorial, innPool, getMemberStats, learnSkill, resetTalents, selectTalent, learnTalent, openTrainer, trainable, talentPointsFree, questXp, WORLD_OBJECTS, useWorldObject, objectUsable, QUEST_DEFS, getXpForLevel, setMusicVol, Music, isAnyModalOpen, memberLevel, moveEntity, updateQuestProgress, TIERS, INNS, hirelings, openInn, hireCandidate, inviteAlt, dismissMember, buyRound, setBagFilter, sellItem, sellAllJunk, setXpRate, nudgeXpRate, useHearthstone, generateLoot, upgradeDelta, canEquip, blockedAt, earnGold, lootDrop, partyShare, beginCharacter, returnToTitle, showTitle, MAPS, canvas, cycleHudMode, AssetManager, QUEST_GIVERS, acceptQuest, buildHotbar, closeModals, equipItem, fastTravelWayshrine, gainXp, getMapEnemies, getPlayer, getTargetEnemy, handleClearAllAssets, handleResetSave, initNewGame, openModal, render, renderQuestTracker, salvageAllCommon, salvageItem, saveGame, setAssetTab, state, tabTarget, toggleQuestTracker, toggleStance, toggleTouchControls, transitionToMap, triggerAssetUpload, triggerInteract, turnInQuest, update, updateAiOptions, useHealthPotion, useSkill });
