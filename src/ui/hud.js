// Project Ironhearth · ui/hud.js: Hotbar, HUD frames, openModal / closeModals.
import { renderShopModal } from './shop.js';
import * as Atmo from '../atmo.js';
import * as Sfx from '../sfx.js';
import { G } from '../core/g.js';
import { state } from '../core/state.js';
import { dgState } from '../dungeons/dungeon-state.js';
import { CLASS_DEFS, MAX_LEVEL } from '../data/classes.js';
import { MAPS } from '../world/maps.js';
import { MODAL_IDS, getPlayer, getTargetEnemy } from '../core/helpers.js';
import { SKILL_UNLOCK, memberLevel, skillRank } from '../party/party.js';
import { fmtTime } from '../world/travel.js';
import { renderQuestLogModal } from '../quests/quest-ui.js';
import { PET_DEFS } from '../combat/pets.js';
import { renderProfModal } from '../items/professions.js';
import { getTopThreatMember } from '../world/movement.js';
import { DUNGEON_DEFS, renderDepotModal } from '../dungeons/defs.js';
import { renderDevModal } from '../core/dev.js';
import { ATMO_MAPS } from '../render/sprites.js';
import { AssetManager, renderAssetGrid } from '../core/assets.js';
import { setMapTab, wv } from './world-map.js';
import { renderBagModal, renderChestModal } from './bag.js';
import { renderInnModal, renderPartyModal } from './party.js';
import { clockText, renderOptionsModal, renderRepModal, renderTalentModal, renderTrainerModal } from './panels.js';

// ==================== HUD & MODALS ====================
export function buildHotbar() {
  for (let i = 0; i < 6; i++) { delete _el['cdOv_' + i]; delete _el['cdTxt_' + i]; }
  const player = getPlayer(), def = CLASS_DEFS[player.cls], gpLabels = ['1/A', '2/B', '3/X', '4/Y', '5/L1', '6/L2'];
  document.getElementById('hotbar').innerHTML = def.skills.map((sk, i) => {
    const rank = skillRank(player, i), unlock = SKILL_UNLOCK[player.cls][i], ready = !rank && unlock <= state.level;
    const iconImg = AssetManager.get(`icon_slot_${i + 1}`);
    const iconHtml = iconImg ? `<img src="${iconImg.src}" class="w-6 h-6 sm:w-8 sm:h-8 object-contain pixel-art" />` : `<span class="text-base sm:text-xl leading-none">${sk.icon}</span>`;
    const lockHtml = rank ? '' : `<span class="absolute inset-0 rounded-xl flex flex-col items-center justify-center ${ready ? 'bg-amber-950/70' : 'bg-slate-950/80'} text-[9px] font-extrabold ${ready ? 'text-amber-300' : 'text-slate-400'}">${ready ? '📘<span>TRAIN</span>' : `🔒<span>Lv ${unlock}</span>`}</span>`;
    return `<button onclick="useSkill(getPlayer(), ${i})" id="skillBtn_${i}" class="skill-btn w-11 h-11 sm:w-13 sm:h-13 rounded-xl bg-slate-900 border ${rank ? 'border-slate-600/80 hover:border-amber-400' : 'border-slate-800'} flex flex-col items-center justify-center relative" title="${sk.name}: ${sk.desc}${rank ? (rank > 1 ? ` (Rank ${rank})` : '') : ` · learn at a trainer from Lv ${unlock}`}">
      ${iconHtml}<span class="text-[8px] sm:text-[9px] font-mono text-slate-300 mt-0.5">${gpLabels[i]}</span>${rank > 1 ? `<span class="absolute top-0 right-0.5 text-[8px] font-extrabold text-amber-300">${['', '', 'II', 'III', 'IV', 'V', 'VI', 'VII'][rank]}</span>` : ''}
      <div id="cdOv_${i}" class="cd-overlay" style="height: 0%"></div>
      <span id="cdTxt_${i}" class="absolute inset-0 flex items-center justify-center text-xs font-mono font-extrabold text-amber-300 drop-shadow hidden"></span>${lockHtml}</button>`;
  }).join('');
}

// ---- cached DOM helpers: only touch the DOM when a value actually changes ----
export const _el = {};
export const $id = id => _el[id] || (_el[id] = document.getElementById(id));
export function setTxt(id, v) { const el = $id(id); v = String(v); if (el._t !== v) { el._t = v; el.textContent = v; } }
export function setCls(id, v) { const el = $id(id); if (el._c !== v) { el._c = v; el.className = v; } }
export function setW(id, pct) { const el = $id(id), v = pct.toFixed(1) + '%'; if (el._w !== v) { el._w = v; el.style.width = v; } }
export function setH(id, pct) { const el = $id(id), v = pct.toFixed(1) + '%'; if (el._hh !== v) { el._hh = v; el.style.height = v; } }
export function setHidden(id, hide) { const el = $id(id); if (el._hd !== hide) { el._hd = hide; el.classList.toggle('hidden', hide); } }

G.hudAcc = 1; G.partyFramesKey = '';
export function ensurePartyFrames() {
  const key = state.party.map(m => m.id + m.name + memberLevel(m) + (m.pet ? m.pet.kind : '')).join() + '|' + state.selectedAllyId;
  if (key === G.partyFramesKey) return;
  G.partyFramesKey = key;
  document.getElementById('partyFrames').innerHTML = state.party.map(m => {
    const def = CLASS_DEFS[m.cls], isCtrl = m.id === state.controlledId, isSel = m.id === state.selectedAllyId;
    return `<div onclick="state.selectedAllyId='${m.id}'" class="hud-panel rounded-xl px-2 py-1.5 cursor-pointer transition ${isCtrl ? 'border-amber-400/90' : isSel ? 'border-emerald-400' : ''}">
      <div class="flex items-center justify-between text-[11px] font-bold mb-1"><span class="truncate" style="color:${def.color}">${isCtrl ? '★ ' : ''}${m.name}</span><span class="pf-lv text-[10px] text-slate-400 shrink-0 ml-1">${def.name.slice(0, 3)} ${memberLevel(m)}</span></div>
      <div class="w-full h-2.5 bg-slate-900 rounded overflow-hidden mb-1"><div id="pfHp_${m.id}" class="h-full bg-emerald-500 transition-all duration-75" style="width:0%"></div></div>
      <div class="w-full h-1.5 bg-slate-900 rounded overflow-hidden"><div id="pfRes_${m.id}" class="h-full transition-all duration-75" style="width:0%; background:${def.resColor}"></div></div>
      ${m.pet ? `<div class="flex items-center gap-1 mt-1 text-[9px] leading-none"><span>${PET_DEFS[m.pet.kind].icon}</span><div class="flex-1 h-1.5 bg-slate-900 rounded overflow-hidden"><div id="pfPet_${m.id}" class="h-full bg-lime-500" style="width:0%"></div></div></div>` : ''}</div>`;
  }).join('');
  state.party.forEach(m => { delete _el['pfHp_' + m.id]; delete _el['pfRes_' + m.id]; delete _el['pfPet_' + m.id]; });
}
// WoW-style difficulty colours for enemy levels
export function conColor(lv) { const d = lv - state.level; return d >= 5 ? '#ef4444' : d >= 3 ? '#f97316' : d >= -2 ? '#facc15' : d >= -5 ? '#4ade80' : '#9ca3af'; }

export function updateHUD() {
  const player = getPlayer(), map = MAPS[state.mapId];
  ensurePartyFrames();
  state.party.forEach(m => {
    setW('pfHp_' + m.id, Math.max(0, (m.hp / m.maxHp) * 100));
    setW('pfRes_' + m.id, Math.max(0, (m.res / m.maxRes) * 100));
    if (m.pet && $id('pfPet_' + m.id)) setW('pfPet_' + m.id, Math.max(0, (m.pet.hp / m.pet.maxHp) * 100));
  });
  { const sb = document.getElementById('skillBtn_1'), on = !!state.stealth && player.cls === 'con';   // v0.17: the Shadow button glows while you're hidden
    if (sb && sb._st !== on) { sb._st = on; sb.style.boxShadow = on ? '0 0 0 2px #c4b5fd, 0 0 14px #a78bfa' : ''; } }

  const tgt = getTargetEnemy();
  setHidden('targetFrameWrap', !tgt);
  if (tgt) {
    setCls('targetFrame', 'hud-panel rounded-xl px-2 py-1.5 ' + (tgt.tier === 'boss' ? 'elite-gold' : tgt.tier === 'rare' ? 'elite-silver' : tgt.elite ? 'elite-bronze' : ''));
    setTxt('targetName', (tgt.tier === 'boss' ? '👑 ' : tgt.tier === 'rare' ? '⭐ ' : tgt.elite ? '🔱 ' : '') + tgt.name);
    setTxt('targetLevel', tgt.elite ? `Lv ${tgt.level} Elite` : `Lv ${tgt.level}`);
    const cc = conColor(tgt.level), tn = $id('targetName'); if (tn._cc !== cc) { tn._cc = cc; tn.style.color = cc; $id('targetLevel').style.color = cc; }
    const topT = getTopThreatMember(tgt);
    setTxt('targetThreat', tgt.inCombat && topT ? `→ ${topT.name.split(' ')[0]}` : (tgt.disposition === 'neutral' ? 'NEUTRAL' : 'HOSTILE'));
    setW('targetHpBar', Math.max(0, (tgt.hp / tgt.maxHp) * 100));
    setTxt('targetHpText', `${Math.ceil(tgt.hp)} / ${tgt.maxHp}`);
    setHidden('targetCastWrap', !tgt.cast);
    if (tgt.cast) { setTxt('targetCastName', tgt.cast.name); setW('targetCastBar', Math.min(100, (tgt.cast.timer / tgt.cast.duration) * 100)); }
  }

  setHidden('playerCastWrap', !state.playerCast);
  if (state.playerCast) {
    setTxt('playerCastName', state.playerCast.name);
    setTxt('playerCastTime', `${Math.max(0, state.playerCast.duration - state.playerCast.timer).toFixed(1)}s`);
    setW('playerCastBar', Math.min(100, (state.playerCast.timer / state.playerCast.duration) * 100));
  }

  setTxt('zoneName', DUNGEON_DEFS[state.mapId] && dgState(state.mapId).mode === 'hard' ? map.name + ' · Hard' : map.name);
  const zd = $id('zoneDot'); if (zd._bg !== map.dotColor) { zd._bg = map.dotColor; zd.style.background = map.dotColor; }
  const ti = $id('todIcon');
  if (ti) {
    const out = ATMO_MAPS.has(state.mapId), ph = Atmo.phase((state.clock || 0) / Atmo.DAY_LEN), wk = out ? Atmo.weatherOf(state.mapId) : null;
    const ic = out ? Atmo.PHASE_ICON[ph] : '', tip = out ? `${ph[0].toUpperCase() + ph.slice(1)} · ${clockText()}${wk ? ' · ' + Atmo.WX[wk].name : ''}` : '';
    if (ti._ic !== ic) { ti._ic = ic; ti.textContent = ic; ti.classList.toggle('hidden', !ic); }
    if (ti._tip !== tip) { ti._tip = tip; ti.title = tip; }
  }
  setTxt('goldVal', state.gold); setTxt('dustVal', state.dust); setTxt('tokenVal', state.tokens);

  setTxt('potionCount', state.potions);
  setTxt('hearthCdTxt', state.hearth.cd > 0 ? fmtTime(state.hearth.cd) : 'Home');
  if (state.potionCd > 0) { setH('potionCdOv', (state.potionCd / 15) * 100); setTxt('potionCdTxt', Math.ceil(state.potionCd)); setHidden('potionCdTxt', false); }
  else { setH('potionCdOv', 0); setHidden('potionCdTxt', true); }

  CLASS_DEFS[player.cls].skills.forEach((sk, i) => {
    const cd = player.cooldowns[i];
    if (!document.getElementById('cdOv_' + i)) return;
    if (cd > 0) { setH('cdOv_' + i, Math.min(100, (cd / ((player.cdMax && player.cdMax[i]) || sk.cd)) * 100)); setTxt('cdTxt_' + i, cd.toFixed(1)); setHidden('cdTxt_' + i, false); }
    else { setH('cdOv_' + i, 0); setHidden('cdTxt_' + i, true); }
  });

  const xpPct = state.level >= MAX_LEVEL ? 100 : Math.min(100, (state.xp / state.xpToNext) * 100);
  setW('xpBar', xpPct);
  const rb = $id('restedBar'), rp = state.level >= MAX_LEVEL ? 0 : Math.min(100 - xpPct, (state.rested / state.xpToNext) * 100), rk = xpPct.toFixed(1) + '|' + rp.toFixed(1);
  if (rb._k !== rk) { rb._k = rk; rb.style.left = xpPct + '%'; rb.style.width = rp + '%'; }
  setTxt('xpText', state.level >= MAX_LEVEL ? `Level ${MAX_LEVEL} (MAX)` : `Level ${state.level} — ${state.xp} / ${state.xpToNext} XP${state.rested > 0 ? ' · 💤 Rested' : ''}`);
}

export function openModal(id) {
  closeModals(true, true); Sfx.play('ui_open');
  document.getElementById(id).classList.remove('hidden');
  if (!G.MODAL_ELS) G.MODAL_ELS = MODAL_IDS.map(m => document.getElementById(m));
  if (id === 'bagModal') renderBagModal();
  if (id === 'partyModal') renderPartyModal();
  if (id === 'innModal') renderInnModal();
  if (id === 'optionsModal') renderOptionsModal();
  if (id === 'devModal') { G.devTpMap = null; renderDevModal(); }
  if (id === 'trainerModal') { state.respecArmed = false; renderTrainerModal(); }
  if (id === 'talentModal') renderTalentModal();
  if (id === 'repModal') renderRepModal();
  if (id === 'shopModal') renderShopModal();
  if (id === 'assetsModal') renderAssetGrid();
  if (id === 'questLogModal') renderQuestLogModal();
  if (id === 'depotModal') renderDepotModal();
  if (id === 'profModal') renderProfModal();
  if (id === 'chestModal') renderChestModal();
  if (id === 'zoneMapModal') { G.worldSel = null; wv.z = 1; wv.x = 0; wv.y = 0; setMapTab(G.mapTab); }
}

export function closeModals(clearQuestCtx = true, silent = false) {
  if (!silent && MODAL_IDS.some(id => !document.getElementById(id).classList.contains('hidden'))) Sfx.play('ui_close');
  MODAL_IDS.forEach(id => document.getElementById(id).classList.add('hidden'));
  G.mapFromShrine = false;
  if (G.padFocus) { G.padFocus.classList.remove('nav-focus'); G.padFocus = null; }
  state.dismissArmed = null;
  if (clearQuestCtx) state.activeQuestModalCtx = null;
  state.resetArmed = false; state.depotArmed = false; state.profArmed = null; AssetManager.clearArmed = false;
  const rb = document.getElementById('resetSaveBtn'); if (rb) rb.textContent = 'Reset Save';
  const cb = document.getElementById('clearAssetsBtn'); if (cb) cb.textContent = 'Clear All Custom Art';
}
