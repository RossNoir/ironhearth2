// Project Ironhearth · ui/panels.js: Reputation, trainer, talents and options windows.
import { FACTIONS, FACTION_IDS, repTier, REP_TIERS, repProgress, repPriceEdge, GREETINGS, FRIENDLY } from '../factions.js';
import { spentPoints, canLearn, talentPointsAt, findTalent, TREES, pointsInTree, TIER_REQ } from '../talents.js';
import * as Sfx from '../sfx.js';
import * as Music from '../music.js';
import * as Atmo from '../atmo.js';
import { G } from '../core/g.js';
import { state } from '../core/state.js';
import { saveSettings, settings } from '../core/settings.js';
import { CLASS_DEFS } from '../data/classes.js';
import { getPlayer, showToast, spawnParticles, spawnText } from '../core/helpers.js';
import { QUEST_GIVERS } from '../data/npcs.js';
import { RANK_LEVELS, SKILL_UNLOCK, recalcPartyMaxStats, talentPointsFree, trainable } from '../party/party.js';
import { npcGreeting, repOf, townEdge, townFaction } from '../party/reputation.js';
import { beginCharacter, initNewGame, saveGame } from '../core/game.js';
import { updateQuestProgress } from '../quests/engine.js';
import { renderQuestTracker } from '../quests/quest-ui.js';
import { levelBeam, shake } from '../render/fx.js';
import { PET_DEFS, PET_KINDS } from '../combat/pets.js';
import { devOn, renderDevModal } from '../core/dev.js';
import { buildHotbar, closeModals, openModal } from './hud.js';
import { applyHudMode } from '../main.js';

// ==================== REPUTATION (v0.23.1) ====================
export function renderRepModal() {
  const tf = townFaction(), te = townEdge();
  const here = tf ? `<div class="text-[11px] text-slate-300 bg-slate-900/70 border border-slate-700/70 rounded-xl px-3 py-1.5">${FACTIONS[tf].icon} You’re in ${FACTIONS[tf].name} country: ${te ? `<b class="text-emerald-300">${Math.round(te * 100)}% better</b> selling prices and trainer fees.` : 'Friendly standing gets you better selling prices and trainer fees here.'}</div>` : '';
  const rows = FACTION_IDS.map(f => {
    const F = FACTIONS[f], v = repOf(f), ti = repTier(v), T = REP_TIERS[ti], pr = repProgress(v), edge = repPriceEdge(v);
    const perk = edge && F.towns ? `${Math.round(edge * 100)}% better prices in ${F.towns}` : F.towns ? `Friendly: 5% better prices in ${F.towns}` : GREETINGS[f] ? (ti >= FRIENDLY ? 'Their people greet you as a friend' : 'Friendly: their people greet you') : '';
    return `<div class="bg-slate-900/80 border border-slate-700/70 rounded-xl px-2.5 py-1.5 min-w-0" title="${F.blurb.replace(/"/g, '&quot;')}">
      <div class="flex items-center gap-1.5"><span class="text-sm">${F.icon}</span><span class="font-extrabold text-[12px] text-slate-100 flex-1 truncate">${F.name}</span><span class="text-[11px] font-extrabold" style="color:${T[2]}">${T[0]}</span></div>
      <div class="h-1.5 rounded bg-slate-800 overflow-hidden my-1"><div class="h-full rounded" style="width:${Math.round(pr.frac * 100)}%;background:${T[2]}"></div></div>
      <div class="flex justify-between gap-2 text-[10px]">${perk ? `<span class="truncate ${edge || ti >= FRIENDLY ? 'text-emerald-300' : 'text-slate-400'}">${perk}</span>` : `<span class="text-slate-400 truncate">${F.blurb}</span>`}<span class="font-mono text-slate-500 shrink-0">${v - pr.lo}/${pr.hi - pr.lo}</span></div>
    </div>`;
  }).join('');
  const how = '<div class="text-[10px] text-slate-500 px-1">Quests raise standing with the people who gave them. Killing a faction’s people lowers it, and their rivals notice.</div>';
  document.getElementById('repBody').innerHTML = `${here || how}<div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5">${rows}</div>${here ? how : ''}`;
}

// ==================== TRAINER ====================
export function openTrainer(npcId) { state.currentTrainer = npcId; openModal('trainerModal'); }
export const respecCost = () => Math.min(200, 10 * Math.pow(2, state.respecs || 0));
export function renderTrainerModal() {
  const p = getPlayer(), def = CLASS_DEFS[p.cls], npc = QUEST_GIVERS.find(n => n.id === state.currentTrainer) || QUEST_GIVERS.find(n => n.id === 'kova');
  document.getElementById('trainerTitle').textContent = `📘 ${npc.name}`;
  const rows = def.skills.map((sk, i) => {
    const have = state.known[i] || 0, unlock = SKILL_UNLOCK[p.cls][i], next = trainable().find(t => t.slot === i);
    const nextRankLv = have ? RANK_LEVELS[have - 1] : unlock;
    const status = next
      ? `<button onclick="learnSkill(${i})" ${state.gold < next.cost ? 'disabled' : ''} class="text-[11px] px-3 py-1.5 rounded-lg font-extrabold shrink-0 ${state.gold < next.cost ? 'bg-slate-800 text-slate-500' : 'bg-amber-500 hover:bg-amber-400 text-slate-950'}">${next.rank === 1 ? 'Learn' : 'Rank ' + ['', '', 'II', 'III', 'IV', 'V', 'VI', 'VII'][next.rank]} · ${next.cost}g</button>`
      : have ? `<span class="text-[11px] font-bold text-emerald-300 shrink-0">✓ ${have > 1 ? 'Rank ' + ['', '', 'II', 'III', 'IV', 'V', 'VI', 'VII'][have] : 'Known'}${nextRankLv ? `<span class="block text-[10px] text-slate-500 font-normal">next rank Lv ${nextRankLv}</span>` : ''}</span>`
      : `<span class="text-[11px] font-bold text-slate-500 shrink-0">🔒 Lv ${unlock}</span>`;
    return `<div class="flex items-center gap-2.5 bg-slate-900/80 border ${next ? 'border-amber-500/50' : 'border-slate-700/70'} rounded-xl px-2.5 py-2">
      <span class="text-xl w-8 text-center">${sk.icon}</span>
      <div class="flex-1 min-w-0"><div class="font-bold text-sm text-slate-100">${sk.name} <span class="text-[10px] font-mono text-slate-400">[${['1/A', '2/B', '3/X', '4/Y', '5/L1', '6/L2'][i]}]</span></div><div class="text-[11px] text-slate-400">${sk.desc}</div></div>${status}</div>`;
  }).join('');
  const free = talentPointsFree(), spent = spentPoints(state.talents);
  document.getElementById('trainerBody').innerHTML = `
    ${npcGreeting(npc)}<div class="text-[11px] text-slate-400 italic">“${npc.idleLine}”</div>
    <div class="flex items-center justify-between text-xs bg-slate-900/70 border border-slate-700/70 rounded-xl px-3 py-2"><span>🪙 <b class="text-amber-300">${state.gold}g</b> · ${def.name} Lv ${state.level}${townEdge() ? ` · <span style="color:${FACTIONS[townFaction()].color}">${FACTIONS[townFaction()].icon} −${Math.round(townEdge() * 100)}% fees</span>` : ''}</span><span class="text-slate-400">Ranks II/III/IV at Lv 12/16/20</span></div>
    ${p.cls === 'ranger' && npc.id === 'ilse' ? `<div class="bg-slate-900/70 border border-lime-500/40 rounded-xl px-3 py-2 space-y-1.5"><div class="text-xs font-bold text-lime-300">🐾 The Lodge Kennels · choose your companion</div>
      <div class="grid grid-cols-3 gap-1.5">${PET_KINDS.map(k => { const d = PET_DEFS[k], on = (state.petKind || 'hound') === k; return `<button onclick="choosePet('${k}')" class="text-left rounded-lg px-2 py-1.5 border ${on ? 'border-lime-400 bg-lime-900/40' : 'border-slate-700 bg-slate-800 hover:bg-slate-700'}"><div class="text-sm font-extrabold text-slate-100">${d.icon} ${d.name}${on ? ' ✓' : ''}</div><div class="text-[10px] text-slate-400 leading-tight">${d.blurb}</div></button>`; }).join('')}</div></div>` : ''}
    ${p.cls === 'ranger' && npc.id !== 'ilse' ? `<div class="text-[11px] text-lime-300/80">🐾 Warden Ilse at Ranger’s Rest keeps the lodge kennels, if you want a different companion.</div>` : ''}
    <div class="space-y-1.5">${rows}</div>
    <div class="flex flex-wrap items-center justify-between gap-2 bg-slate-900/70 border border-violet-500/30 rounded-xl px-3 py-2 text-xs">
      <span>✨ Talents: <b class="text-violet-300">${free}</b> unspent · ${spent} spent</span>
      <span class="flex gap-1.5"><button onclick="openModal('talentModal')" class="px-2.5 py-1 rounded-lg bg-violet-700 hover:bg-violet-600 text-white font-bold">Open Talents</button>
      <button onclick="resetTalents()" ${!spent || state.gold < respecCost() ? 'disabled' : ''} class="px-2.5 py-1 rounded-lg font-bold ${!spent || state.gold < respecCost() ? 'bg-slate-800 text-slate-500' : 'bg-rose-900/80 text-rose-200 border border-rose-600/50'}">${state.respecArmed ? 'Confirm reset' : `Reset Talents · ${respecCost()}g`}</button></span>
    </div>`;
}
export function learnSkill(i) {
  const t = trainable().find(x => x.slot === i); if (!t) return;
  if (state.gold < t.cost) { showToast(`Not enough gold (${t.cost}g).`); return; }
  state.gold -= t.cost; state.known[i] = t.rank; updateQuestProgress('learn', 'any'); Sfx.play('learn'); levelBeam(getPlayer(), true);
  const sk = CLASS_DEFS[getPlayer().cls].skills[i];
  showToast(t.rank === 1 ? `📘 Learned ${sk.name}!` : `📘 ${sk.name} is now Rank ${['', '', 'II', 'III', 'IV', 'V', 'VI', 'VII'][t.rank]}.`);
  spawnParticles(getPlayer().x, getPlayer().y, '#fbbf24', 16);
  buildHotbar(); G.questVersion++; saveGame(false); renderTrainerModal();
}
export function resetTalents() {
  const cost = respecCost(); if (!spentPoints(state.talents) || state.gold < cost) return;
  if (!state.respecArmed) { state.respecArmed = true; renderTrainerModal(); return; }
  state.respecArmed = false; state.gold -= cost; state.respecs = (state.respecs || 0) + 1; state.talents = {}; G.talentVer++;
  recalcPartyMaxStats(false); refreshTalentBadge(); G.questVersion++; saveGame(false);
  showToast(`✨ Talents reset (${cost}g). Your points are ready to spend again.`); renderTrainerModal();
}

// ==================== TALENTS ====================
export function refreshTalentBadge() {
  const n = state.party.length ? talentPointsFree() : 0;
  ['menuDot', 'menuTalentBadge'].forEach(id => { const el = document.getElementById(id); if (el) { el.textContent = n; el.classList.toggle('hidden', n <= 0); } });
}
export function selectTalent(id) { state.talentSel = id; renderTalentModal(); }
export function learnTalent(id) {
  const p = getPlayer(), why = canLearn(p.cls, state.talents, id, talentPointsAt(state.level));
  if (why) { showToast(why); Sfx.play('ui_error'); return; }
  state.talents[id] = (state.talents[id] || 0) + 1; G.talentVer++; Sfx.play('talent');
  recalcPartyMaxStats(false); refreshTalentBadge(); G.questVersion++; saveGame(false);
  const f = findTalent(p.cls, id); spawnText(p.x, p.y - 40, `✨ ${f.t.name} ${state.talents[id]}/${f.t.ranks}`, '#c4b5fd', 13);
  renderTalentModal();
}
export function renderTalentModal() {
  const p = getPlayer(), trees = TREES[p.cls], total = talentPointsAt(state.level), free = talentPointsFree();
  document.getElementById('talentHeader').innerHTML = `<b class="text-violet-300">${free}</b> point${free === 1 ? '' : 's'} to spend · ${spentPoints(state.talents)} spent · ${state.level < 5 ? 'first point at Lv 5' : state.level < 20 ? '1 point per level' : '1 point per level to 20, then every 2'} · reset at a trainer`;
  document.getElementById('talentTrees').innerHTML = trees.map(tr => {
    const inTree = pointsInTree(p.cls, state.talents, tr.id);
    const tiers = [0, 1, 2, 3, 4].map(tier => {
      const nodes = tr.talents.filter(t => t.tier === tier).map(t => {
        const r = state.talents[t.id] || 0, locked = inTree < TIER_REQ[t.tier], sel = state.talentSel === t.id, maxed = r >= t.ranks;
        const can = !canLearn(p.cls, state.talents, t.id, total);
        return `<button onclick="selectTalent('${t.id}')" class="talent-node ${sel ? 'sel' : ''} ${locked ? 'locked' : ''} ${maxed ? 'maxed' : r ? 'partial' : ''} ${can ? 'can' : ''}" style="--tc:${tr.color}" title="${t.name}">
          <span class="text-lg leading-none">${t.icon}</span><span class="text-[9px] font-mono font-bold">${r}/${t.ranks}</span></button>`;
      }).join('');
      return `<div class="flex justify-center gap-2">${nodes}</div>${tier < 4 ? `<div class="text-center text-[9px] text-slate-500 leading-none">${TIER_REQ[tier + 1]} pts</div>` : ''}`;
    }).join('');
    return `<div class="bg-slate-900/80 border rounded-xl p-2 space-y-1.5" style="border-color:${tr.color}55">
      <div class="flex items-center justify-between"><b class="text-sm" style="color:${tr.color}">${tr.name}</b><span class="text-[10px] text-slate-400">${tr.role} · ${inTree} pts</span></div>${tiers}</div>`;
  }).join('');
  const sel = state.talentSel && findTalent(p.cls, state.talentSel);
  const det = document.getElementById('talentDetail');
  if (!sel) { det.innerHTML = `<div class="text-xs text-slate-400">Select a talent to see what it does. Deeper rows unlock as you put points into that tree; each tree ends in a capstone, then opens a Mastery row at 16 points.</div>`; return; }
  const r = state.talents[sel.t.id] || 0, why = canLearn(p.cls, state.talents, sel.t.id, total);
  det.innerHTML = `<div class="flex items-start gap-3"><span class="text-2xl">${sel.t.icon}</span>
    <div class="flex-1 min-w-0"><div class="font-extrabold text-sm" style="color:${sel.tree.color}">${sel.t.name} <span class="text-slate-400 font-mono text-xs">${r}/${sel.t.ranks}</span></div>
    <div class="text-xs text-slate-200">${sel.t.desc}</div><div class="text-[10px] text-slate-500">${sel.tree.name} · row ${sel.t.tier + 1}${TIER_REQ[sel.t.tier] ? ` · needs ${TIER_REQ[sel.t.tier]} points in ${sel.tree.name}` : ''}</div></div>
    <button onclick="learnTalent('${sel.t.id}')" ${why ? 'disabled' : ''} class="px-3 py-2 rounded-lg text-xs font-extrabold shrink-0 ${why ? 'bg-slate-800 text-slate-500' : 'bg-violet-600 hover:bg-violet-500 text-white'}">${why || 'Learn (1 pt)'}</button></div>`;
}

// ==================== OPTIONS ====================
export function xpRateHint(r) { const mins = Math.round(75 / r); return `${r.toFixed(2)}× · about ${mins >= 90 ? (mins / 60).toFixed(1) + ' h' : mins + ' min'} to Lv 10${r === 1 ? ' (designed pace)' : ''}`; }
export function setMusicVol(v) {
  settings.musicVol = Math.max(0, Math.min(1, Number(v))); settings.musicMuted = settings.musicVol === 0; saveSettings();
  Music.setVolume(settings.musicVol); Music.setMuted(settings.musicMuted);
  document.getElementById('musicVolLabel').textContent = settings.musicVol === 0 ? 'Off' : Math.round(settings.musicVol * 100) + '%';
}
export function setSfxVol(v) { settings.sfxVol = Math.max(0, Math.min(1, Number(v))); saveSettings(); Sfx.setVolume(settings.sfxVol); document.getElementById('sfxVolLabel').textContent = settings.sfxVol === 0 ? 'Off' : Math.round(settings.sfxVol * 100) + '%'; Sfx.play('coin'); }
export function toggleShake() { settings.shake = settings.shake === false; saveSettings(); renderOptionsModal(); if (settings.shake) shake(5, 0.2); }
// the 24-minute day maps onto a 24-hour clock face, starting at 5:00 (dawn)
export function clockText() { const m = Math.floor((((state.clock || 0) / Atmo.DAY_LEN) * 24 * 60 + 5 * 60) % (24 * 60)); return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; }
export function cycleAtmo() { const order = ['full', 'low', 'off'], cur = settings.atmo || 'full'; settings.atmo = order[(order.indexOf(cur) + 1) % 3]; saveSettings(); renderOptionsModal(); }
export function devTime(ph) { if (Atmo.PHASE_AT[ph] != null) state.clock = Atmo.PHASE_AT[ph] * Atmo.DAY_LEN; else state.clock = ((state.clock || 0) + Number(ph)) % Atmo.DAY_LEN; renderDevModal(); }
export function devWeather(k) { Atmo.setWeather(state.mapId, k); renderDevModal(); }
export function toggleEffects() { settings.effects = settings.effects === 'reduced' ? 'full' : 'reduced'; saveSettings(); renderOptionsModal(); }
export function renderOptionsModal() {
  document.getElementById('devToggle').textContent = devOn() ? '🛠 Dev Mode: On' : '🛠 Dev Mode: Off';
  document.getElementById('sfxVolSlider').value = settings.sfxVol ?? 0.7;
  document.getElementById('sfxVolLabel').textContent = (settings.sfxVol ?? 0.7) === 0 ? 'Off' : Math.round((settings.sfxVol ?? 0.7) * 100) + '%';
  document.getElementById('shakeToggle').textContent = settings.shake === false ? '📳 Crit Shake: Off' : '📳 Crit Shake: On';
  document.getElementById('effectsToggle').textContent = settings.effects === 'reduced' ? '✨ Effects: Reduced' : '✨ Effects: Full';
  const at = document.getElementById('atmoToggle'); if (at) at.textContent = `🌦️ Atmosphere: ${{ full: 'Full', low: 'Low', off: 'Off' }[settings.atmo || 'full']}`;
  const tb = document.getElementById('tipsToggle'); if (tb) tb.textContent = settings.tips === false ? '💡 Tips: Off' : '💡 Tips: On';
  document.getElementById('musicVolSlider').value = settings.musicMuted ? 0 : settings.musicVol;
  document.getElementById('musicVolLabel').textContent = settings.musicMuted || !settings.musicVol ? 'Off' : Math.round(settings.musicVol * 100) + '%';
  const sl = document.getElementById('xpRateSlider'); sl.value = settings.xpRate;
  document.getElementById('xpRateLabel').textContent = xpRateHint(settings.xpRate);
  applyHudMode();
}
export function setXpRate(v) {
  settings.xpRate = Math.max(0.25, Math.min(2, Math.round(Number(v) * 20) / 20)); saveSettings();
  document.getElementById('xpRateSlider').value = settings.xpRate;
  document.getElementById('xpRateLabel').textContent = xpRateHint(settings.xpRate);
}
export const nudgeXpRate = d => setXpRate(settings.xpRate + d);

export function updateAiOptions() {
  state.aiOptions.autoInterrupt = document.getElementById('optAutoInterrupt').checked;
  state.aiOptions.autoTaunt = document.getElementById('optAutoTaunt').checked;
  state.aiOptions.aggressiveDps = document.getElementById('optAggressiveDps').checked;
  saveGame(false);
}
export function handleResetSave() {
  const btn = document.getElementById('resetSaveBtn');
  if (!state.resetArmed) { state.resetArmed = true; btn.textContent = 'Click Again to Confirm Reset'; return; }
  if (state.character) beginCharacter(state.character, true); else { initNewGame(); buildHotbar(); renderQuestTracker(); closeModals(); }
  showToast('🔄 Save Reset! Starting fresh in Ironhearth.');
}
