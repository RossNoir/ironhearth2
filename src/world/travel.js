// Project Ironhearth · world/travel.js: Camera, map transitions, wayshrines, subzone banners and the hearthstone.
import * as Sfx from '../sfx.js';
import { G } from '../core/g.js';
import { canvas } from '../core/canvas.js';
import { state } from '../core/state.js';
import { dgState } from '../dungeons/dungeon-state.js';
import { AQ_WAYSHRINE, BH_WAYSHRINE, bindName, CAMP_BINDS, DB_WAYSHRINE, IH_WAYSHRINE, INN_L, INNS, inSub, MAPS, TV_WAYSHRINE, WW_WAYSHRINE } from './maps.js';
import { getMapEnemies, getPlayer, showToast, spawnParticles } from '../core/helpers.js';
import { playZoneMusic, saveGame } from '../core/game.js';
import { updateQuestProgress } from '../quests/engine.js';
import { renderQuestTracker } from '../quests/quest-ui.js';
import { levelBeam } from '../render/fx.js';
import { FORMATION } from '../combat/companions.js';
import { dgStandDown } from '../dungeons/dungeons.js';
import { DUNGEON_DEFS } from '../dungeons/defs.js';
import { devOn } from '../core/dev.js';
import { closeModals } from '../ui/hud.js';
import { showTip } from '../ui/tips.js';

// ==================== MAP TRANSITIONS, WAYSHRINES & SUBZONES ====================
// camera along one axis: follow and clamp to the map, or centre a map smaller than the screen (inn interiors).
// v0.23.2: it may run past a map edge by however much HUD covers that side (lo / hi), so whatever stands at the edge
// (a door, a strongbox) can be brought out from under the party frames, the map column or the hotbar.
export const camAxis = (p, size, view, lo = 0, hi = 0) => size <= view ? (size - view) / 2 : Math.max(-lo, Math.min(size - view + hi, p - view / 2));
export const hudInset = { l: 0, r: 0, t: 0, b: 0 };
G.hudInsetT = 0;
export function measureHudInsets() {
  const W = window.innerWidth, H = window.innerHeight;
  const box = id => { const el = document.getElementById(id); if (!el) return null; const b = el.getBoundingClientRect(); return b.width > 0 && b.height > 0 ? b : null; };
  const pf = box('partyFrames'), rail = box('hudRail'), col = box('hudCol'), con = box('actionConsole');
  hudInset.l = pf ? Math.round(Math.min(W * 0.3, pf.right + 8)) : 0;
  const rl = Math.min(rail ? rail.left : W, col ? col.left : W);
  hudInset.r = Math.round(Math.min(W * 0.3, W - rl + 8));
  hudInset.t = 44;                                                                       // the zone / subzone banner
  hudInset.b = con ? Math.round(Math.min(H * 0.35, H - con.top + 44)) : 0;              // the hotbar, plus room for the cast bar
}
export function transitionToMap(mapId, x, y, toastMsg = null) {
  state.stealth = null; state.party.forEach(m => { m.hold = null; });
  if (state.mapId !== mapId) Sfx.play('zone');
  if (DUNGEON_DEFS[state.mapId]) dgStandDown(state.mapId);
  if (DUNGEON_DEFS[mapId] && mapId !== state.mapId) dgStandDown(mapId);
  state.mapId = mapId; if (state.visited) state.visited[mapId] = true;
  playZoneMusic();
  setTimeout(renderQuestTracker, 0);
  state.targetEnemyId = null;
  state.playerCast = null;
  state.projectiles = []; state.fx = []; state.shakeT = 0;
  state.telegraphs = [];
  state.delayed = [];
  state.party.forEach((m, i) => { const o = FORMATION[i] || [0, 0]; m.x = x + o[0] * 0.7; m.y = y + o[1] * 0.7; });
  const map = MAPS[mapId];
  state.camera.x = camAxis(x, map.w, canvas.width, hudInset.l, hudInset.r); state.camera.y = camAxis(y, map.h, canvas.height, hudInset.t, hudInset.b);
  state.lastSubzoneId = null;
  if (toastMsg) showToast(toastMsg);
  saveGame(false);
}

export function fastTravelWayshrine(dest) {
  if (!G.mapFromShrine && !devOn()) { showToast('🏮 Fast travel works from a wayshrine.'); Sfx.play('ui_error'); return; }
  if (dest === 'ironhearth') {
    closeModals();
    transitionToMap('ironhearth', IH_WAYSHRINE.x, IH_WAYSHRINE.y + 42);
  } else if (dest === 'thornmere' && state.wayshrines.thornmere) {
    closeModals();
    transitionToMap('thornmere', TV_WAYSHRINE.x, TV_WAYSHRINE.y + 42);
  } else if (dest === 'brasshollow' && state.wayshrines.brasshollow) {
    closeModals();
    transitionToMap('anvil_reaches', BH_WAYSHRINE.x, BH_WAYSHRINE.y + 42);
  } else if (dest === 'ashwatch' && state.wayshrines.ashwatch) {
    closeModals();
    transitionToMap('ashen_quarry', AQ_WAYSHRINE.x, AQ_WAYSHRINE.y + 42);
  } else if (dest === 'lowmark' && state.wayshrines.lowmark) {
    closeModals();
    transitionToMap('drowned_basin', DB_WAYSHRINE.x, DB_WAYSHRINE.y + 42);
  } else if (dest === 'rangers_rest' && state.wayshrines.rangers_rest) {
    closeModals();
    transitionToMap('whispering_woods', WW_WAYSHRINE.x, WW_WAYSHRINE.y + 42);
  }
}

export function checkSubzoneBanner() {
  const p = getPlayer();
  const map = MAPS[state.mapId];
  const sz = map.subzones.find(s => inSub(s, p.x, p.y)) || map.subzones[0];
  if (sz && sz.id !== state.lastSubzoneId) {
    state.lastSubzoneId = sz.id;
    if (sz.id !== 'ww_rangers') updateQuestProgress('visit', sz.id);
    document.getElementById('subzoneTitle').textContent = sz.name;
    document.getElementById('subzoneSub').textContent = sz.sub + (DUNGEON_DEFS[state.mapId] ? (dgState(state.mapId).mode === 'hard' ? ' · Hard' : ' · Normal') : '');
    const b = document.getElementById('subzoneBanner');
    b.classList.remove('opacity-0', '-translate-y-2');
    b.classList.add('opacity-100', 'translate-y-0');
    clearTimeout(checkSubzoneBanner._t);
    checkSubzoneBanner._t = setTimeout(() => {
      b.classList.add('opacity-0', '-translate-y-2');
      b.classList.remove('opacity-100', 'translate-y-0');
    }, 2600);

    // Ranger's Rest Discovery & Quest 1 Hook
    if (sz.id === 'ww_rangers') {
      if (!state.wayshrines.rangers_rest) {
        state.wayshrines.rangers_rest = true;
        showToast("🏮 Discovered Ranger's Rest Wayshrine! Fast travel unlocked.");
        saveGame(false);
      }
      updateQuestProgress('visit', 'ww_rangers');
    }
    if (state.mapId === 'ironhearth' && !state.prof.id && state.level >= 2) showTip('profession');
    if (sz.id === 'tv_crossing' && !state.wayshrines.thornmere) {
      state.wayshrines.thornmere = true; showToast('🏮 Discovered Thornmere Crossing Wayshrine! Fast travel unlocked.'); saveGame(false);
    }
    if (sz.id === 'db_lowmark' && !state.wayshrines.lowmark) { state.wayshrines.lowmark = true; showToast('🏮 Discovered Lowmark Wayshrine! Fast travel unlocked.'); saveGame(false); }
    if (sz.id === 'aq_ashwatch' && !state.wayshrines.ashwatch) { state.wayshrines.ashwatch = true; showToast('🏮 Discovered Ashwatch Wayshrine! Fast travel unlocked.'); saveGame(false); }
    if (sz.id === 'ar_brass' && !state.wayshrines.brasshollow) {
      state.wayshrines.brasshollow = true; showToast('🏮 Discovered Brasshollow Wayshrine! Fast travel unlocked.'); saveGame(false);
    }
  }
}

// ==================== HEARTHSTONE ====================
export const HEARTH_CD = 300, HEARTH_CAST = 6;
export function useHearthstone() {
  const p = getPlayer(); if (!p || p.hp <= 0 || state.playerCast) return;
  if (state.hearth.cd > 0) { showToast(`🏠 Hearthstone ready in ${fmtTime(state.hearth.cd)}`); return; }
  if (getMapEnemies().some(e => e.alive && e.inCombat)) { showToast('🏠 Can’t use your Hearthstone in combat.'); return; }
  Sfx.play('hearth_cast');
  state.playerCast = { special: 'hearth', timer: 0, duration: HEARTH_CAST, name: `Hearthstone → ${bindName(state.hearth.bind)}` };
}
export function finishHearth() {
  const inn = INNS[state.hearth.bind]; state.hearth.cd = HEARTH_CD; Sfx.play('teleport'); levelBeam(getPlayer(), true);
  spawnParticles(getPlayer().x, getPlayer().y, '#38bdf8', 22);
  const camp = CAMP_BINDS[state.hearth.bind]; if (camp) { transitionToMap(camp.map, camp.at.x, camp.at.y + 60); return; }   // v0.26 a campfire bind
  state.currentInn = state.hearth.bind; transitionToMap('inn', INN_L.entry.x, INN_L.entry.y);
}
export const fmtTime = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
