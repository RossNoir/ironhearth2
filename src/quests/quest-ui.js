// Project Ironhearth · quests/quest-ui.js: Quest dialogue, lore pages, the tracker and the quest log.
import * as Sfx from '../sfx.js';
import { G } from '../core/g.js';
import { state } from '../core/state.js';
import { settings } from '../core/settings.js';
import { questGold, showToast } from '../core/helpers.js';
import { QUEST_GIVERS } from '../data/npcs.js';
import { QUEST_DEFS } from '../data/quests.js';
import { WORLD_OBJECTS, questXp } from '../data/quest-index.js';
import { npcGreeting } from '../party/reputation.js';
import { saveGame } from '../core/game.js';
import { getNpcQuestStatus, isQuestObjectivesDone, npcQuestOptions } from './engine.js';
import { AssetManager } from '../core/assets.js';
import { closeModals, openModal } from '../ui/hud.js';

// v0.27.4 more than one quest on offer: tabs across the top of the dialogue pick which one you're looking at
export function pickNpcQuest(npcId, qId) { openNpcQuestModal(npcId, qId); }
export function cycleNpcQuest(dir) {
  const c = state.activeQuestModalCtx; if (!c || !c.npcId) return;
  const opts = npcQuestOptions(c.npcId); if (opts.length < 2) return;
  const i = Math.max(0, opts.findIndex(o => o.questId === c.questId));
  openNpcQuestModal(c.npcId, opts[(i + dir + opts.length) % opts.length].questId);
}
export function openNpcQuestModal(npcId, pickId) {
  const npc = QUEST_GIVERS.find(n => n.id === npcId); if (!npc) return;
  let st = getNpcQuestStatus(npcId);
  const opts = npcQuestOptions(npcId), pick = pickId && opts.find(o => o.questId === pickId);
  if (pick) st = { ...st, questId: pick.questId, mode: pick.mode };
  state.activeQuestModalCtx = { npcId, questId: st.questId, mode: st.mode };
  // the giver stands on the panel: first frame of their sprite strip only (strips are square frames side by side)
  const img = AssetManager.get(npc.assetKey), por = document.getElementById('qModalPortrait');
  const frames = img && img.naturalHeight ? Math.max(1, Math.round(img.naturalWidth / img.naturalHeight)) : 1;
  if (img && img.src) { por.innerHTML = ''; por.style.backgroundImage = `url("${img.src}")`; por.style.backgroundSize = `${frames * 100}% 100%`; por.style.backgroundPosition = '0 0'; }
  else { por.style.backgroundImage = 'none'; por.innerHTML = `<div class="w-full h-full flex items-end justify-center text-7xl">${npc.icon}</div>`; }
  document.getElementById('qModalNpcName').textContent = npc.name;
  document.getElementById('qModalNpcTitle').textContent = npc.title;
  const body = document.getElementById('qModalBody'), rail = document.getElementById('qModalRail'), footer = document.getElementById('qModalFooter');
  const label = t => `<div class="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">${t}</div>`;
  const btn = (fn, text, kind, flex = 'flex-1') => `<button onclick="${fn}" class="${flex} min-h-[44px] px-2 rounded-xl text-xs ${kind === 'go' ? 'bg-amber-500 hover:bg-amber-400 border border-amber-300 text-slate-950 font-extrabold' : kind === 'win' ? 'bg-emerald-500 hover:bg-emerald-400 border border-emerald-300 text-slate-950 font-extrabold' : 'bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 font-bold'}">${text}</button>`;
  const key = k => ` <span class="text-[10px] font-extrabold px-1 py-0.5 rounded bg-black/20">${k}</span>`;

  document.getElementById('qStagePanel').classList.toggle('q-short', st.mode === 'idle' || !st.questId);
  if (st.mode === 'idle' || !st.questId) {
    body.innerHTML = `${npcGreeting(npc)}<p class="text-[13px] text-slate-200 leading-relaxed italic">“${npc.idleLine}”</p>`;
    rail.innerHTML = `<div class="text-[11px] text-slate-400 leading-snug">No quests from ${npc.name} right now.</div>`;
    footer.innerHTML = btn('closeModals()', 'Close' + key('Esc'));
  } else {
    const q = QUEST_DEFS[st.questId], act = state.quests.active[q.id];
    const badge = q.repeatable ? `<span class="px-2 py-0.5 rounded-full bg-sky-900/70 text-sky-300 border border-sky-500/40 text-[10px] font-extrabold tracking-wide">BOUNTY</span>`
      : `<span class="px-2 py-0.5 rounded-full bg-amber-900/50 text-amber-300 border border-amber-500/40 text-[10px] font-extrabold tracking-wide">${q.type === 'story' ? 'STORY' : 'QUEST'}</span>`;
    const dialogText = st.mode === 'offer' ? q.dialogue.offer : st.mode === 'turnIn' ? q.dialogue.turnIn : q.dialogue.progress;
    body.innerHTML = `<div class="flex items-center gap-2 flex-wrap"><h3 class="text-lg font-extrabold text-slate-50 leading-tight">${q.title}</h3>${badge}${st.mode === 'turnIn' ? `<span class="px-2 py-0.5 rounded-full bg-emerald-900/60 text-emerald-300 border border-emerald-500/40 text-[10px] font-extrabold tracking-wide">COMPLETE</span>` : ''}</div>
      <p class="text-[13px] text-slate-300 leading-relaxed">“${dialogText}”</p>`;
    const objHtml = q.objectives.map(o => {
      const cur = st.mode === 'offer' ? 0 : act ? (act.progress[o.id] || 0) : 0, done = cur >= o.required;
      return `<div class="flex items-start gap-1.5 text-[11px] leading-snug ${done ? 'text-emerald-300' : 'text-slate-200'}"><span class="mt-0.5 w-3 h-3 shrink-0 rounded-sm border-2 ${done ? 'border-emerald-400 bg-emerald-400' : 'border-emerald-400/80'}"></span><span class="flex-1 min-w-0 text-[12px]">${o.label}</span><span class="font-mono font-bold ${done ? 'text-emerald-300' : 'text-emerald-200/80'}">${cur}/${o.required}</span></div>`;
    }).join('');
    const r = q.rewards, chip = (cls, t) => `<span class="px-2 py-0.5 rounded-full border text-[11px] font-bold ${cls}">${t}</span>`, chips = [];
    chips.push(chip('bg-violet-950/70 border-violet-400/40 text-violet-200', `+${Math.round(questXp(q) * settings.xpRate).toLocaleString()} XP`));
    if (r.gold) chips.push(chip('bg-amber-950/70 border-amber-400/40 text-amber-200', `${questGold(r.gold)}g`));
    if (r.tokens) chips.push(chip('bg-sky-950/70 border-sky-400/40 text-sky-200', `${r.tokens} Token${r.tokens > 1 ? 's' : ''}`));
    if (r.potions) chips.push(chip('bg-rose-950/70 border-rose-400/40 text-rose-200', `${r.potions} Potion${r.potions > 1 ? 's' : ''}`));
    if (r.mats) chips.push(chip('bg-emerald-950/70 border-emerald-400/40 text-emerald-200', `+${r.mats.herb} Herb · +${r.mats.ore} Copper`));
    let gearHtml = '';
    if (typeof r.gear === 'function') {
      const it = r.gear(), ic = it.slot === 'weapon' ? '🗡️' : it.slot === 'boots' ? '🥾' : it.slot === 'ring' ? '💍' : '🛡️';
      gearHtml = `<div class="flex items-center gap-2 px-2 py-1 rounded-lg bg-slate-950 border border-slate-700"><span class="text-base leading-none">${ic}</span><div class="min-w-0"><div class="text-[11px] font-extrabold leading-tight rarity-${it.rarity}">${it.name}</div><div class="text-[10px] text-slate-400">${it.rarity[0].toUpperCase() + it.rarity.slice(1)} ${it.slot}${it.power ? ` · +${it.power} Pwr` : ''}${it.hp ? ` · +${it.hp} HP` : ''}</div></div></div>`;
    }
    body.innerHTML += `<div class="pt-2 border-t border-slate-800 space-y-1">${label(q.objectives.length > 1 ? 'Objectives' : 'Objective')}${objHtml}</div>`;
    if (opts.length > 1) {
      const tab = o => { const d = QUEST_DEFS[o.questId], on = o.questId === q.id, mk = o.mode === 'turnIn' ? '?' : o.mode === 'offer' ? '!' : '…', mc = o.mode === 'turnIn' ? 'text-yellow-300' : o.mode === 'offer' ? (d.repeatable ? 'text-sky-300' : 'text-amber-300') : 'text-slate-400';
        return `<button onclick="pickNpcQuest('${npcId}','${o.questId}')" class="min-h-[32px] max-w-[46%] px-2 rounded-lg border text-[10px] font-bold leading-tight truncate ${on ? 'bg-slate-700 border-amber-400 text-slate-50' : 'bg-slate-950 border-slate-700 text-slate-300 hover:border-slate-400'}"><span class="${mc} font-extrabold">${mk}</span> ${d.title}</button>`; };
      body.innerHTML = `<div class="flex flex-wrap gap-1 pb-2" role="tablist">${opts.map(tab).join('')}</div>` + body.innerHTML;
    }
    rail.innerHTML = `${label('Rewards')}${gearHtml}<div class="flex flex-wrap gap-1">${chips.join('')}</div>`;
    footer.innerHTML = st.mode === 'offer' ? btn('closeModals()', 'Decline') + btn(`acceptQuest('${q.id}')`, 'Accept' + key('E / A'), 'go', 'flex-[1.7]')
      : st.mode === 'turnIn' ? btn(`turnInQuest('${q.id}')`, 'Claim Rewards' + key('E / A'), 'win')
      : btn('closeModals()', 'On It' + key('E / Esc'));
  }
  closeModals(false);
  document.getElementById('questModal').classList.remove('hidden');
  body.scrollTop = 0; rail.scrollTop = 0;
}

export function openLoreModal(title, html) {
  closeModals();
  document.getElementById('loreTitle').textContent = title;
  document.getElementById('loreBody').innerHTML = html;
  document.getElementById('loreModal').classList.remove('hidden');
}

export function toggleQuestTracker() { state.trackerCollapsed = !state.trackerCollapsed; renderQuestTracker(); saveGame(false); }

export function renderQuestTracker() {
  G.questVersion++;
  const activeIds = Object.keys(state.quests.active);
  document.getElementById('trackerCount').textContent = activeIds.length;
  document.getElementById('questTrackerWrap').dataset.empty = activeIds.length ? '0' : '1';
  const body = document.getElementById('questTrackerBody'), chev = document.getElementById('trackerChevron');
  if (state.trackerCollapsed) { body.classList.add('hidden'); chev.textContent = '◀'; return; }
  body.classList.remove('hidden'); chev.textContent = '▼';
  if (activeIds.length === 0) {
    body.innerHTML = state.mapId === 'hearthgate'
      ? `<div class="text-slate-400 text-[10px] leading-snug">Look for a yellow <b class="text-yellow-300">!</b>: start with <b class="text-amber-300">Yardmaster Corra</b> on the platform.</div>`
      : `<div class="text-slate-400 text-[10px] leading-snug">No active quests. Visit <b class="text-amber-300">Marshal Thorne</b>, <b class="text-emerald-300">Apothecary Mira</b>, or <b class="text-amber-200">Lamplighter Tessa</b>!</div>`;
    return;
  }
  body.innerHTML = activeIds.map(qId => {
    const def = QUEST_DEFS[qId], act = state.quests.active[qId]; if (!def || !act) return '';
    const ready = isQuestObjectivesDone(qId), giver = QUEST_GIVERS.find(g => g.id === (def.turnInId || def.giverId));
    const objs = def.objectives.map(o => {
      const cur = act.progress[o.id] || 0, done = cur >= o.required;
      return `<div class="flex justify-between text-[10px] ${done ? 'text-emerald-300 line-through opacity-80' : 'text-slate-300'}"><span class="truncate pr-1">• ${o.label}</span><span class="font-mono font-bold shrink-0">${cur}/${o.required}</span></div>`;
    }).join('');
    return `<div onclick="openQuestLog('${qId}')" class="rounded-lg p-1.5 border cursor-pointer hover:border-amber-400/60 ${ready ? 'bg-amber-950/50 quest-ready-pulse' : 'bg-slate-950/60 border-slate-800'}">
      <div class="font-bold text-[11px] ${def.repeatable ? 'text-sky-300' : 'text-amber-200'} truncate">${def.title}</div>
      <div class="mt-0.5 space-y-0.5">${objs}</div>
      ${ready ? `<div class="mt-1 text-[10px] font-extrabold text-yellow-300">★ Turn In: ${giver ? giver.name : 'Hub'}</div>` : ''}</div>`;
  }).join('');
}

export function openQuestLog(qId) {
  state.questLogFocus = qId || null; openModal('questLogModal');
  if (qId) requestAnimationFrame(() => { const el = document.getElementById('qlog_' + qId); if (el) el.scrollIntoView({ block: 'nearest' }); });
}
// Abandon (v0.16.1): first tap arms the button for 3 s, second tap drops the quest. Progress and the quest's world objects
// (boulders, waystones, crates...) reset, and the giver offers it again.
export let qlArmed = null, qlArmT = null;
export function abandonQuest(qId) {
  if (!state.quests.active[qId]) return;
  if (qlArmed !== qId) {
    qlArmed = qId; clearTimeout(qlArmT); qlArmT = setTimeout(() => { qlArmed = null; if (!document.getElementById('questLogModal').classList.contains('hidden')) renderQuestLogModal(); }, 3000);
    renderQuestLogModal(); return;
  }
  qlArmed = null; clearTimeout(qlArmT);
  delete state.quests.active[qId];
  WORLD_OBJECTS.forEach(o => { if (o.quest === qId) delete state.objectsUsed[o.id]; });
  if (state.questLogFocus === qId) state.questLogFocus = null;
  G.questVersion++; renderQuestTracker(); saveGame(false);
  showToast(`📜 Abandoned: ${QUEST_DEFS[qId].title}. Its giver can offer it again.`); Sfx.play('ui_error');
  renderQuestLogModal();
}
export function renderQuestLogModal() {
  const f = state.questLogFocus, activeIds = Object.keys(state.quests.active).sort((a, b) => (b === f) - (a === f)), completedIds = Object.keys(state.quests.completed);
  const activeHtml = activeIds.length === 0 ? `<div class="text-slate-400 py-3 text-center">No active quests.</div>`
    : activeIds.map(qId => {
      const q = QUEST_DEFS[qId], act = state.quests.active[qId], ready = isQuestObjectivesDone(qId), giver = QUEST_GIVERS.find(g => g.id === (q.turnInId || q.giverId));
      return `<div id="qlog_${qId}" class="bg-slate-900/80 border ${ready ? 'border-amber-400' : 'border-slate-700'} ${qId === f ? 'quest-focus' : ''} rounded-xl p-3 space-y-1.5">
        <div class="flex items-center justify-between"><span class="font-extrabold text-sm ${q.repeatable ? 'text-sky-300' : 'text-amber-300'}">${q.title}</span><span class="text-[10px] text-slate-400">${giver ? giver.name : ''}</span></div>
        <div class="space-y-1">${q.objectives.map(o => { const c = act.progress[o.id] || 0; return `<div class="flex justify-between text-xs ${c >= o.required ? 'text-emerald-300' : 'text-slate-200'}"><span>${c >= o.required ? '✅' : '▫️'} ${o.label}</span><span class="font-mono font-bold">${c}/${o.required}</span></div>`; }).join('')}</div>
        ${ready ? `<div class="text-[11px] font-bold text-yellow-300 pt-1">★ Return to ${giver.name} to claim your reward!</div>` : (q.dialogue && q.dialogue.progress ? `<div class="text-[11px] text-slate-400 italic pt-0.5">🧭 ${q.dialogue.progress}</div>` : '')}
        <div class="flex justify-end pt-1"><button onclick="abandonQuest('${qId}')" class="text-[10px] px-2.5 py-1 rounded-lg font-bold ${qlArmed === qId ? 'bg-rose-600 text-white' : 'bg-slate-800 hover:bg-slate-700 text-slate-400'}">${qlArmed === qId ? 'Tap again to abandon' : 'Abandon'}</button></div></div>`;
    }).join('');
  const compHtml = completedIds.length === 0 ? `<div class="text-slate-500 text-[11px]">None completed yet.</div>`
    : completedIds.map(qId => { const q = QUEST_DEFS[qId]; return q ? `<div class="flex items-center justify-between px-3 py-1.5 rounded-lg bg-slate-900/50 border border-slate-800 text-slate-300"><span>✅ ${q.title}</span><span class="text-[10px] font-mono text-emerald-400">Done ×${state.quests.completed[qId]}</span></div>` : ''; }).join('');
  document.getElementById('questLogContent').innerHTML = `<div><h3 class="text-xs font-bold uppercase tracking-wider text-amber-300 mb-2">Active Quests (${activeIds.length})</h3><div class="space-y-2">${activeHtml}</div></div>
    <div><h3 class="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Completed Quests (${completedIds.length})</h3><div class="space-y-1.5">${compHtml}</div></div>`;
}
