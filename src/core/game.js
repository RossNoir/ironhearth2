// Project Ironhearth · core/game.js: New game, save / load, character identity, starting a character and returning to the title.
import * as Atmo from '../atmo.js';
import * as Profile from '../profile.js';
import { treeOf } from '../talents.js';
import { isTitleOpen, showTitle } from '../title.js';
import * as Music from '../music.js';
import { raceOf } from '../races.js';
import { FACTION_IDS } from '../factions.js';
import { G } from './g.js';
import { TILE, canvas } from './canvas.js';
import { state } from './state.js';
import { dgState, mdDefaults } from '../dungeons/dungeon-state.js';
import { settings } from './settings.js';
import { CLASS_DEFS, MAX_LEVEL, getXpForLevel } from '../data/classes.js';
import { CAMP_BINDS, HG_ARRIVAL, INNS, MAPS, outerMapId } from '../world/maps.js';
import { makeItem } from '../items/loot.js';
import { getPlayer, showToast } from './helpers.js';
import { QUEST_GIVERS } from '../data/npcs.js';
import { QUEST_DEFS } from '../data/quests.js';
import { HIRE_NAMES, SKILL_UNLOCK, createMember, hasGear, hirelings, maxRankAt, recalcPartyMaxStats, rnd } from '../party/party.js';
import { startRep } from '../party/reputation.js';
import { spawnWorldEntities } from '../world/spawn.js';
import { camAxis, hudInset } from '../world/travel.js';
import { renderQuestTracker } from '../quests/quest-ui.js';
import { PET_DEFS } from '../combat/pets.js';
import { addMat, profDefaults } from '../items/professions.js';
import { MAP_LAYOUT, MAP_SAFE, blockedAt } from '../world/movement.js';
import { FORMATION } from '../combat/companions.js';
import { spawnDepot, spawnDungeon } from '../dungeons/dungeons.js';
import { buildHotbar, closeModals } from '../ui/hud.js';
import { inTown, refreshBagBadge } from '../ui/bag.js';
import { randomLook } from '../ui/party.js';
import { showTip } from '../ui/tips.js';
import { refreshTalentBadge } from '../ui/panels.js';
import { applyHudMode } from '../main.js';

export function initNewGame(cls) {
  cls = CLASS_DEFS[cls] ? cls : (state.character ? state.character.classId : 'vanguard');
  state.mapId = 'ironhearth'; state.lastSubzoneId = null; state.clock = Atmo.START_CLOCK;
  state.level = 1; state.xp = 0; state.xpToNext = getXpForLevel(1);
  state.gold = 25; state.dust = 0; state.tokens = 0;
  state.potions = 2; state.potionCd = 0;
  state.mats = {}; state.prof = profDefaults(null); state.elixir = null; state.ward = null; state.kits = 0; state.food = null; state.blessing = null; state.shops = {};
  state.wayshrines = { ironhearth: true, rangers_rest: false, thornmere: false, brasshollow: false, ashwatch: false, lowmark: false }; state.visited = {};
  state.varekDefeated = false;
  state.controlledId = 'main'; state.stance = 'ENGAGE'; state.autoAttack = true; state.engagedId = null;
  state.bag = []; state.playerCast = null; state.selectedAllyId = null;
  state.quests = { active: {}, completed: {} };
  state.inns = {}; state.currentInn = null; state.petKind = null; state.stolen = 0; state.stealth = null; state.hearth = { bind: 'ironhearth', cd: 0 }; state.playTime = 0; state.oocTimer = 0;
  state.talents = {}; state.respecs = 0; state.rested = 0; state.objectsUsed = {}; G.talentVer++; state.rep = null;
  state.depot = mdDefaults(); state.wf = {}; state.dungeons = { slagborn_hollow: mdDefaults(), shaft_nine: mdDefaults(), assay_vault: mdDefaults(), sunken_archive: mdDefaults() }; state.denStash = false;
  state.known = {}; SKILL_UNLOCK[cls].forEach((lv, i) => { if (lv <= 1) state.known[i] = 1; });
  state.party = [createMember(cls, 5.5 * TILE, 18.5 * TILE)];
  // WoW-style starter kit: a worn weapon and chest for your class
  state.party[0].equipment.weapon = makeItem(cls, 'weapon', 'common', 1);
  state.party[0].equipment.armor = makeItem(cls, 'armor', 'common', 1);
  recalcPartyMaxStats(true);
  spawnWorldEntities();
}


export function saveGame(showMsg = false) {
  try {
    const main = state.party[0];
    const payload = {
      v: 2, mapId: state.mapId, level: state.level, xp: state.xp, xpToNext: state.xpToNext,
      gold: state.gold, dust: state.dust, tokens: state.tokens,
      potions: state.potions, mats: state.mats, prof: state.prof, elixir: state.elixir, ward: state.ward, kits: state.kits, food: state.food, blessing: state.blessing, shops: state.shops,
      wayshrines: state.wayshrines, varekDefeated: state.varekDefeated,
      aiOptions: state.aiOptions, autoAttack: state.autoAttack, bag: state.bag, quests: state.quests, trackerCollapsed: state.trackerCollapsed, visited: state.visited,
      inns: state.inns, hearth: state.hearth, playTime: state.playTime,
      freeHire: !!state.freeHire, known: state.known, talents: state.talents, respecs: state.respecs, rested: Math.round(state.rested), objectsUsed: state.objectsUsed, rep: state.rep, currentInn: state.currentInn || null, petKind: state.petKind || null, stolen: state.stolen || 0, depot: state.depot, dungeons: { slagborn_hollow: dgState('slagborn_hollow'), shaft_nine: dgState('shaft_nine'), assay_vault: dgState('assay_vault') }, denStash: !!state.denStash, savedAt: Date.now(), restingAtInn: inTown(), layouts: { ...MAP_LAYOUT }, clock: Math.round(state.clock || 0),
      main: { x: main.x, y: main.y, equipment: main.equipment },
      hirelings: hirelings().map(m => ({ id: m.id, cls: m.cls, name: m.name, look: m.look, tier: m.tier, level: m.level, xp: m.xp, hpMul: m.hpMul, powMul: m.powMul,
        share: m.share, earned: m.earned, isAlt: m.isAlt, spec: m.spec, altId: m.altId, equipment: hasGear(m) ? m.equipment : null, x: m.x, y: m.y, wfUntil: m.wfUntil, wfWipes: m.wfWipes, petKind: m.petKind || null }))
    };
    if (state.character) { Profile.writeSave(state.character.id, payload); Profile.touchChar(state.character.id, { level: state.level, mapId: outerMapId(), played: Date.now() }); }
    if (showMsg) showToast('💾 Game Saved Offline!');
  } catch (e) {}
}

export function loadGame(data, cls) {
  try {
    initNewGame(cls);
    if (!data) return;
    state.mapId = MAPS[data.mapId] ? data.mapId : 'ironhearth';
    state.level = data.level || 1; state.xp = Math.round(data.xp || 0); state.xpToNext = getXpForLevel(state.level);
    state.gold = data.gold ?? 25; state.dust = data.dust || 0; state.tokens = data.tokens || 0;
    state.potions = data.potions ?? 2;
    state.mats = data.mats || {};
    if (data.materials && !data.mats) { addMat('hearthbloom', data.materials.herb || 0); addMat('copper', data.materials.ore || 0); addMat('honeycomb', data.materials.honey || 0); }   // pre-0.13 saves
    state.prof = profDefaults(data.prof); state.elixir = data.elixir || null; state.ward = data.ward || null; state.kits = data.kits || 0; state.food = data.food || null; state.blessing = data.blessing || null; state.shops = data.shops || {};
    if (data.wayshrines) state.wayshrines = { ironhearth: true, rangers_rest: !!data.wayshrines.rangers_rest, thornmere: !!data.wayshrines.thornmere, brasshollow: !!data.wayshrines.brasshollow, ashwatch: !!data.wayshrines.ashwatch, lowmark: !!data.wayshrines.lowmark };
    state.varekDefeated = !!data.varekDefeated;
    if (data.aiOptions) state.aiOptions = { ...state.aiOptions, ...data.aiOptions };
    state.autoAttack = data.autoAttack !== false; state.stance = 'ENGAGE'; state.engagedId = null;
    if (Array.isArray(data.bag)) state.bag = data.bag;
    if (data.quests) state.quests = { active: data.quests.active || {}, completed: data.quests.completed || {} };
    if (typeof data.trackerCollapsed === 'boolean') state.trackerCollapsed = data.trackerCollapsed;
    state.visited = data.visited || {};
    if (!data.visited) {   // older saves: anywhere you finished a quest, or a wayshrine you found, counts as visited
      Object.keys(state.quests.completed).forEach(id => { const d = QUEST_DEFS[id]; if (!d) return; [d.giverId, d.turnInId].forEach(n => { const q = QUEST_GIVERS.find(g => g.id === n); if (q) state.visited[q.map] = true; }); });
      if (state.wayshrines.rangers_rest) state.visited.whispering_woods = true; if (state.wayshrines.thornmere) state.visited.thornmere = true;
    }
    state.visited[state.mapId] = true;
    if (data.inns) state.inns = data.inns;
    if (data.hearth) state.hearth = { bind: INNS[data.hearth.bind] || CAMP_BINDS[data.hearth.bind] ? data.hearth.bind : 'ironhearth', cd: data.hearth.cd || 0 };
    state.currentInn = INNS[data.currentInn] ? data.currentInn : INNS[state.hearth.bind] ? state.hearth.bind : 'ironhearth';
    state.petKind = PET_DEFS[data.petKind] ? data.petKind : null; state.stolen = data.stolen || 0;
    state.playTime = data.playTime || 0;
    state.clock = typeof data.clock === 'number' ? data.clock % Atmo.DAY_LEN : Atmo.START_CLOCK;
    // abilities: pre-0.8 characters keep everything they had reached, free
    if (data.known) state.known = data.known;
    else { state.known = {}; SKILL_UNLOCK[cls].forEach((lv, i) => { if (lv <= state.level) state.known[i] = maxRankAt(state.level); }); }
    state.freeHire = !!data.freeHire;
    state.talents = data.talents || {}; state.respecs = data.respecs || 0; state.objectsUsed = data.objectsUsed || {}; G.talentVer++;
    state.rep = data.rep && typeof data.rep === 'object' ? { ...data.rep } : null;   // none yet: applyIdentity starts it from the race
    state.depot = mdDefaults(data.depot); spawnDepot();
    state.dungeons = { slagborn_hollow: mdDefaults((data.dungeons || {}).slagborn_hollow), shaft_nine: mdDefaults((data.dungeons || {}).shaft_nine), assay_vault: mdDefaults((data.dungeons || {}).assay_vault), sunken_archive: mdDefaults((data.dungeons || {}).sunken_archive) };
    if (state.varekDefeated) state.dungeons.slagborn_hollow.hardOpen = true;   // cleared it before v0.16: Hard is open
    spawnDungeon('slagborn_hollow'); spawnDungeon('shaft_nine'); spawnDungeon('assay_vault'); spawnDungeon('sunken_archive'); state.denStash = !!data.denStash;
    if (state.xp >= state.xpToNext) state.xp = state.xpToNext - 1;   // XP curve changed in v0.8
    // Rested XP: 10% of a level per real hour logged out in a town/inn (a quarter of that in the wild), up to 1.5 levels
    state.rested = Math.round(data.rested || 0); restedGain = 0;
    if (data.savedAt && state.level < MAX_LEVEL) {
      const hrs = Math.max(0, (Date.now() - data.savedAt) / 3.6e6), cap = state.xpToNext * 1.5;
      const add = Math.round(Math.min(cap - state.rested, hrs * 0.10 * state.xpToNext * (data.restingAtInn ? 1 : 0.25)));
      if (add > 0) { state.rested += add; restedGain = add; }
    }
    const main = state.party[0];
    const fill = eq => ({ weapon: null, armor: null, boots: null, ring: null, ...(eq || {}) });
    if (data.v === 2) {
      if (data.main) { main.x = data.main.x ?? main.x; main.y = data.main.y ?? main.y; main.equipment = fill(data.main.equipment); }
      (data.hirelings || []).forEach(h => {
        if (!CLASS_DEFS[h.cls]) return;
        const m = createMember(h.cls, h.x ?? main.x, h.y ?? main.y, { id: h.id, spec: treeOf(h.cls, h.spec) ? h.spec : defaultSpec(h.cls), name: h.name, look: h.look, tier: h.tier, level: h.level || 1, xp: Math.round(h.xp || 0), petKind: PET_DEFS[h.petKind] ? h.petKind : null,
          hpMul: h.hpMul || 1, powMul: h.powMul || 1, share: h.share || 0, earned: h.earned || 0, isAlt: !!h.isAlt, altId: h.altId || null, equipment: fill(h.equipment),
          wfUntil: h.wfUntil, wfWipes: h.wfWipes || 0 });
        state.party.push(m);
      });
    } else if (Array.isArray(data.party)) {
      // v1 save (fixed 3-class party): your class becomes the main, the other two stay on as free companions
      data.party.forEach(saved => {
        if (saved.id === main.cls) { main.x = saved.x ?? main.x; main.y = saved.y ?? main.y; main.equipment = fill(saved.equipment); return; }
        if (!CLASS_DEFS[saved.id]) return;
        state.party.push(createMember(saved.id, saved.x ?? main.x, saved.y ?? main.y, { id: 'h_' + saved.id, spec: defaultSpec(saved.id), name: rnd(HIRE_NAMES), tier: 'loyal', level: state.level,
          look: randomLook(), equipment: fill(saved.equipment) }));
      });
    }
    // nudge anyone standing inside a building (old saves used the old town layout)
    state.party.forEach(m => { if (blockedAt(m.x, m.y)) { const sp = MAP_SAFE.ironhearth(); m.x = sp.x; m.y = sp.y; if (state.mapId !== 'ironhearth') { m.x = main.x; m.y = main.y; } } });
    if (blockedAt(main.x, main.y)) { state.mapId = 'ironhearth'; const sp = MAP_SAFE.ironhearth(); state.party.forEach(m => { m.x = sp.x; m.y = sp.y; }); }
    // v0.22: saved on an older layout of this map (a remapped zone)? wake by its wayshrine (or the platform) instead
    const lv = (data.layouts || {})[state.mapId] ?? 1;
    if (MAP_SAFE[state.mapId] && lv !== MAP_LAYOUT[state.mapId]) { const sp = MAP_SAFE[state.mapId](); state.party.forEach((m, i) => { m.x = sp.x + (i % 3 - 1) * 26; m.y = sp.y + Math.floor(i / 3) * 22; }); }
    recalcPartyMaxStats(true);
  } catch (e) { console.error(e); initNewGame(cls); }
}

// ---- characters: the chosen main (name/class/look) layered over the save ----
export let restedGain = 0;
export const ZONE_MUSIC = { hearthgate: 'zone_hearthgate', ironhearth: 'zone_ironhearth', whispering_woods: 'zone_woods', slagborn_hollow: 'zone_slagborn', grimfang_den: 'dungeon_grimfang', thornmere: 'zone_thornmere', millward: 'dungeon_millward', shaft_nine: 'dungeon_shaft_nine', assay_vault: 'dungeon_assay_vault', anvil_reaches: 'zone_anvil_reaches', ashen_quarry: 'zone_ashen_quarry', drowned_basin: 'zone_sunken_ruins', sunken_archive: 'dungeon_sunken_archive' };
export function playZoneMusic() { if (typeof isTitleOpen === 'function' && isTitleOpen()) return; Music.setVolume(settings.musicVol); Music.setMuted(settings.musicMuted); const zone = ZONE_MUSIC[outerMapId()]; if (state.mapId === 'inn') Music.play('inn', 2000, zone); else Music.play(zone, 2000); }   // v0.24.1 inns have their own song
export const defaultSpec = cls => ({ vanguard: 'bulwark', mender: 'dawn', arcanist: 'ember', ranger: 'marksman', con: 'knifework' })[cls] || 'ember';
export function applyIdentity(meta) {
  const m = state.party[0];
  if (m) { m.name = meta.name; m.look = meta.look; }
  const base = startRep(raceOf(meta.look));   // v0.23.1: where this race starts; fills any faction the save lacks
  if (!state.rep) state.rep = base; else FACTION_IDS.forEach(f => { if (typeof state.rep[f] !== 'number') state.rep[f] = base[f]; });
}
export function beginCharacter(meta, freshSave = false) {
  state.character = meta;
  Profile.setLastChar(meta.id);
  const data = freshSave ? null : Profile.readSave(meta.id);
  loadGame(data, meta.classId);
  state.controlledId = 'main';
  if (!data && meta.tutorial) startTutorial();
  playZoneMusic();
  applyIdentity(meta);
  recalcPartyMaxStats(true);
  state.targetEnemyId = null; state.playerCast = null;
  buildHotbar(); renderQuestTracker(); applyHudMode(); closeModals(); refreshBagBadge(); G.partyFramesKey = '';
  const p = getPlayer(), map = MAPS[state.mapId];
  state.camera.x = camAxis(p.x, map.w, canvas.width, hudInset.l, hudInset.r); state.camera.y = camAxis(p.y, map.h, canvas.height, hudInset.t, hudInset.b);
  if (!data) saveGame(false);
  if (restedGain > 0) setTimeout(() => showToast(`💤 You feel well rested: +${restedGain} bonus XP from kills.`), 900);
  refreshTalentBadge();
}
export function startTutorial() {
  state.mapId = 'hearthgate'; state.lastSubzoneId = null;
  state.quests.completed.q0_trainer = 1;          // Brennick covers Kova's drills
  state.freeHire = true;
  state.party.forEach((m, i) => { const o = FORMATION[i] || [0, 0]; m.x = HG_ARRIVAL.x + o[0]; m.y = HG_ARRIVAL.y + o[1]; });
  setTimeout(() => showTip('welcome'), 1400);
}
export function returnToTitle() { saveGame(false); closeModals(); showTitle('main'); }
