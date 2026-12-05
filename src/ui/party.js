// Project Ironhearth · ui/party.js: Portraits, the party window, inns and hiring.
import { RACE_IDS, raceLook, heroKey } from '../races.js';
import { ACCENTS, lookSprite } from '../recolor.js';
import { TREES, treeOf } from '../talents.js';
import * as Sfx from '../sfx.js';
import * as Profile from '../profile.js';
import { G } from '../core/g.js';
import { state } from '../core/state.js';
import { ALL_CLASSES, CLASS_DEFS, MAX_LEVEL } from '../data/classes.js';
import { INNS, INN_L, curInn } from '../world/maps.js';
import { getPlayer, showToast } from '../core/helpers.js';
import { CUT_CAP, HIRE_EPITHETS, HIRE_NAMES, MAX_PARTY, TIERS, createMember, getMemberStats, memberLevel, partyShare, partyShareRaw, rnd, specName } from '../party/party.js';
import { defaultSpec, saveGame } from '../core/game.js';
import { transitionToMap } from '../world/travel.js';
import { updateQuestProgress } from '../quests/engine.js';
import { wayfarerLeave } from '../world/wayfarers.js';
import { AssetManager } from '../core/assets.js';
import { openModal } from './hud.js';
import { showTip } from './tips.js';

// ==================== PORTRAITS ====================
export function randomLook() { const race = Math.random() < 0.4 ? 'human' : rnd(RACE_IDS.slice(1)); return raceLook(race, rnd, Math.random() < 0.3 ? null : rnd(ACCENTS).hue); }
export function portraitHtml(cls, look, size = 44) { return `<canvas class="pixel-art rounded-lg bg-slate-950 border border-slate-700 shrink-0" width="${size}" height="${size}" data-pcls="${cls}" data-plook='${JSON.stringify(look || null)}' style="width:${size}px;height:${size}px"></canvas>`; }
export function paintPortraits(root) {
  root.querySelectorAll('canvas[data-pcls]').forEach(cv => {
    const cls = cv.dataset.pcls, look = JSON.parse(cv.dataset.plook || 'null'), base = AssetManager.get(heroKey(cls, look)) || AssetManager.get('sprite_' + cls);
    const c = cv.getContext('2d'); c.imageSmoothingEnabled = false; c.clearRect(0, 0, cv.width, cv.height);
    if (!base) { c.fillStyle = CLASS_DEFS[cls].color; c.fillRect(cv.width * 0.3, cv.height * 0.2, cv.width * 0.4, cv.height * 0.6); return; }
    const img = look ? lookSprite(base, cls, look) : base, fh = img.naturalHeight || img.height, fw = fh;
    c.drawImage(img, 0, 0, fw, fh, 0, 0, cv.width, cv.height);
  });
}

// ==================== PARTY MODAL ====================
export function renderPartyModal() {
  const share = Math.round(partyShare() * 100);
  document.getElementById('partySummary').innerHTML = `Party <b>${state.party.length}/${MAX_PARTY}</b> · Party cut <b class="text-amber-300">${share}%</b> of gold &amp; loot${partyShareRaw() > CUT_CAP ? ' (capped: you always keep 40%)' : ''} · Hire at any inn, or invite a <b class="text-teal-300">Wayfarer</b> you meet on the road.`;
  document.getElementById('partyClassCards').innerHTML = state.party.map(m => {
    const def = CLASS_DEFS[m.cls], st = getMemberStats(m), t = TIERS[m.tier], isMain = m.id === 'main', armed = state.dismissArmed === m.id;
    return `<div class="bg-slate-900/80 border ${isMain ? 'border-amber-400' : 'border-slate-700'} rounded-xl p-2.5 flex gap-2.5 items-center">
      ${portraitHtml(m.cls, m.look, 48)}
      <div class="min-w-0 flex-1">
        <div class="flex items-center gap-1.5"><span class="font-extrabold text-sm truncate" style="color:${def.color}">${m.name}</span>${isMain ? '<span class="text-[10px] text-amber-300 font-bold">YOU</span>' : `<span class="text-[10px] font-bold" style="color:${t ? t.color : '#94a3b8'}">${t ? t.name : ''}</span>`}</div>
        <div class="text-[11px] text-slate-400">Lv ${memberLevel(m)} ${isMain ? '' : specName(m) + ' '}${def.name} · ${def.role} · ${st.maxHp} HP · ${Math.round(st.power)} Pwr</div>
        ${isMain ? '' : `<div class="text-[10px] text-slate-400">${m.share ? `Takes <b class="text-amber-300">${Math.round(m.share * 100)}%</b> of gold &amp; loot · earned ${m.earned || 0}g${m.tier === 'wayfarer' ? ` · on the road with you ~${Math.max(1, Math.round(((m.wfUntil || 0) - state.playTime) / 60))} min more` : ''}` : m.isAlt ? 'Your own character · no cut' : 'Loyal companion · no cut'}</div>`}
      </div>
      ${isMain ? '' : `<button onclick="dismissMember('${m.id}')" class="text-[11px] px-2.5 py-1.5 rounded-lg font-bold ${armed ? 'bg-rose-600 text-white' : 'bg-slate-800 text-rose-300 border border-rose-700/50'}">${armed ? 'Confirm' : 'Dismiss'}</button>`}
    </div>`;
  }).join('') + (state.party.length === 1 ? `<div class="text-xs text-slate-400 text-center py-2">You're adventuring solo. Visit an inn to hire a party.</div>` : '');
  paintPortraits(document.getElementById('partyClassCards'));
  document.getElementById('optAutoInterrupt').checked = state.aiOptions.autoInterrupt;
  document.getElementById('optAutoTaunt').checked = state.aiOptions.autoTaunt;
  document.getElementById('optAggressiveDps').checked = state.aiOptions.aggressiveDps;
}
export function dismissMember(id) {
  if (state.dismissArmed !== id) { state.dismissArmed = id; renderPartyModal(); return; }
  const m = state.party.find(p => p.id === id); if (!m || m.id === 'main') return;
  if (m.tier === 'wayfarer') { state.dismissArmed = null; wayfarerLeave(m, 'dismiss'); renderPartyModal(); return; }
  state.party = state.party.filter(p => p.id !== id); state.dismissArmed = null;
  if (state.selectedAllyId === id) state.selectedAllyId = null;
  G.partyFramesKey = '';
  showToast(`👋 ${m.name} leaves the party${m.isAlt ? '' : ' and heads back to the inn'}.`);
  saveGame(false); renderPartyModal();
}

// ==================== INNS: HIRE ADVENTURERS ====================
export function rollTier(mix) {
  const keys = ['green', 'seasoned', 'veteran', 'elite'], w = mix || keys.map(k => TIERS[k].weight), tot = w.reduce((a, b) => a + b, 0);
  let r = Math.random() * tot; for (let i = 0; i < 4; i++) { r -= w[i]; if (r <= 0 && w[i] > 0) return keys[i]; } return 'green';
}
export const innTop = inn => Math.min(MAX_LEVEL, (inn && inn.band ? inn.band[1] : MAX_LEVEL));
export function makeCandidate(inn) {
  const tier = rollTier(inn && inn.mix), cls = rnd(ALL_CLASSES);
  return { id: 'h_' + Math.random().toString(36).slice(2, 8), cls, tier, spec: rnd(TREES[cls]).id, name: rnd(HIRE_NAMES) + (tier === 'elite' || Math.random() < 0.25 ? ' ' + rnd(HIRE_EPITHETS) : ''),
    look: randomLook(), level: Math.max(1, Math.min(innTop(inn), state.level + TIERS[tier].lvOff)),
    hpMul: +(0.88 + Math.random() * 0.27).toFixed(2), powMul: +(0.88 + Math.random() * 0.27).toFixed(2) };
}
export function innPool(innId, force = false) {
  let pool = state.inns[innId];
  if (force || !pool || pool.v !== 2 || state.playTime - pool.t > 600 || pool.lv !== state.level) {
    pool = state.inns[innId] = { t: state.playTime, lv: state.level, v: 2, list: Array.from({ length: 6 }, () => makeCandidate(INNS[innId])) };
    // make sure every role is on offer
    ['vanguard', 'arcanist', 'mender'].forEach((c, i) => { if (!pool.list.some(x => x.cls === c)) { pool.list[i].cls = c; pool.list[i].spec = rnd(TREES[c]).id; } });
  }
  pool.list.forEach(c => { if (!treeOf(c.cls, c.spec)) c.spec = defaultSpec(c.cls); });
  return pool;
}
export function enterInn(innId) {
  state.currentInn = innId; Sfx.play('inn');
  transitionToMap('inn', INN_L.entry.x, INN_L.entry.y);
}
export function leaveInn() {
  const inn = curInn(); transitionToMap(inn.map, inn.door.x, inn.door.y + 44);
}
export function openInn(innId) {
  state.currentInn = innId;
  showTip('hearth'); Sfx.play('inn');
  if (state.hearth.bind !== innId) { state.hearth.bind = innId; showToast(`🏠 Hearthstone bound to ${INNS[innId].name}.`); saveGame(false); }
  openModal('innModal');
}
export function knackLabel(c) { const h = c.hpMul, p = c.powMul; return h > 1.07 && p > 1.07 ? 'Gifted' : h > 1.07 ? 'Sturdy' : p > 1.07 ? 'Hard-hitting' : h < 0.95 && p < 0.95 ? 'Rusty' : 'Steady'; }
export function renderInnModal() {
  const inn = INNS[state.currentInn] || INNS.ironhearth, pool = innPool(inn.id), full = state.party.length >= MAX_PARTY;
  document.getElementById('innTitle').innerHTML = `🍺 ${inn.name} <span class="text-[11px] font-bold text-slate-400 ml-2">Local talent: Lv ${inn.band[0]}–${innTop(inn)}${innTop(inn) < state.level ? ' · <span class="text-amber-300">a backwater for your level</span>' : ''}</span>`;
  const cards = pool.list.map(c => {
    const def = CLASS_DEFS[c.cls], t = TIERS[c.tier], st = getMemberStats(createMember(c.cls, 0, 0, { id: 'x', spec: c.spec, tier: c.tier, level: c.level, hpMul: c.hpMul, powMul: c.powMul }));
    const fee = state.freeHire ? 0 : t.fee, poor = state.gold < fee, why = full ? 'Party full' : poor ? `Need ${fee}g` : '';
    return `<div class="bg-slate-900/80 border rounded-xl p-2.5 flex gap-2.5" style="border-color:${t.color}55">
      ${portraitHtml(c.cls, c.look, 52)}
      <div class="min-w-0 flex-1 space-y-0.5">
        <div class="flex items-center justify-between gap-1"><span class="font-extrabold text-sm truncate" style="color:${def.color}">${c.name}</span><span class="text-[10px] font-extrabold shrink-0" style="color:${t.color}">${t.name}</span></div>
        <div class="text-[11px] text-slate-300">Lv ${c.level} ${treeOf(c.cls, c.spec) ? treeOf(c.cls, c.spec).name + ' ' : ''}${def.name} · ${def.role} · <i class="text-slate-400">${knackLabel(c)}</i></div>
        <div class="text-[11px] text-slate-400 font-mono">${st.maxHp} HP · ${Math.round(st.power)} Pwr</div>
        <div class="flex items-center justify-between gap-1 pt-1">
          <span class="text-[10px] text-slate-300">Fee <b class="text-amber-300">${state.freeHire ? 'FREE' : t.fee + 'g'}</b> · cut <b class="text-amber-300">${Math.round(t.share * 100)}%</b></span>
          <button onclick="hireCandidate('${c.id}')" ${why ? 'disabled' : ''} class="text-[11px] px-3 py-1 rounded-lg font-extrabold ${why ? 'bg-slate-800 text-slate-500' : 'bg-amber-500 hover:bg-amber-400 text-slate-950'}">${why || 'Hire'}</button>
        </div></div></div>`;
  }).join('');
  const alts = Profile.chars().filter(c => !state.character || c.id !== state.character.id);
  const altHtml = alts.length ? alts.map(a => {
    const inParty = state.party.some(m => m.altId === a.id), def = CLASS_DEFS[a.classId];
    return `<div class="bg-slate-900/80 border border-amber-500/30 rounded-xl p-2 flex items-center gap-2">${portraitHtml(a.classId, a.look, 40)}
      <div class="flex-1 min-w-0"><div class="font-bold text-sm truncate" style="color:${def.color}">${a.name}</div><div class="text-[11px] text-slate-400">Lv ${a.level || 1} ${def.name} · free, no cut</div></div>
      <button onclick="inviteAlt('${a.id}')" ${inParty || full ? 'disabled' : ''} class="text-[11px] px-3 py-1 rounded-lg font-extrabold ${inParty || full ? 'bg-slate-800 text-slate-500' : 'bg-emerald-600 hover:bg-emerald-500 text-white'}">${inParty ? 'In party' : full ? 'Party full' : 'Invite'}</button></div>`;
  }).join('') : '<div class="text-[11px] text-slate-500">Make more characters on this account and they’ll drink here too.</div>';
  const mins = Math.max(0, Math.ceil((600 - (state.playTime - pool.t)) / 60));
  document.getElementById('innBody').innerHTML = `
    <div class="flex flex-wrap items-center justify-between gap-2 text-xs bg-slate-900/70 border border-slate-700/70 rounded-xl px-3 py-2">
      <span>🪙 <b class="text-amber-300">${state.gold}g</b> · Party <b>${state.party.length}/${MAX_PARTY}</b> · Hired cut <b class="text-amber-300">${Math.round(partyShare() * 100)}%</b> · 🏠 Hearthstone bound here</span>
      <span class="flex gap-1.5"><button onclick="openChest()" class="px-2.5 py-1 rounded-lg bg-amber-800/80 text-amber-100 font-bold border border-amber-500/50">🧰 Hearth Chest</button><button onclick="openModal('partyModal')" class="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-200 font-bold">Manage Party</button>
      <button onclick="buyRound()" ${state.gold < 5 ? 'disabled' : ''} class="px-2.5 py-1 rounded-lg bg-amber-900/80 text-amber-100 font-bold border border-amber-600/50">🍺 Buy a Round (5g): new faces</button></span>
    </div>
    <div class="text-[11px] text-slate-400 italic">“${inn.keeper}: ${state.party.length === 1 ? 'Travelling alone? Lamplight Road eats the lonely. Pick a crew.' : 'Your lot looks thirsty. Pay ’em fair and they’ll stand by you.'}” · New adventurers drift in every ~${mins || 10} min.</div>
    <div><h3 class="text-xs font-bold uppercase tracking-wider text-amber-300 mb-1.5">Adventurers for Hire</h3><div class="grid grid-cols-1 sm:grid-cols-2 gap-2">${cards}</div></div>
    <div><h3 class="text-xs font-bold uppercase tracking-wider text-amber-300 mb-1.5">Your Characters</h3><div class="grid grid-cols-1 sm:grid-cols-2 gap-2">${altHtml}</div></div>
    <div class="text-[10px] text-slate-500">Fee is paid once when hired. The cut comes out of every gold reward, and each item drop has that % chance of being claimed as their pay. Hirelings bring their own gear and level up with you.</div>`;
  paintPortraits(document.getElementById('innBody'));
}
export function hireCandidate(cid) {
  const pool = innPool(state.currentInn), c = pool.list.find(x => x.id === cid); if (!c) return;
  const t = TIERS[c.tier];
  if (state.party.length >= MAX_PARTY) { showToast('Your party is full (5). Dismiss someone first.'); return; }
  const fee = state.freeHire ? 0 : t.fee;
  if (state.gold < fee) { showToast(`Not enough gold: ${c.name} wants ${fee}g up front.`); return; }
  state.gold -= fee; state.freeHire = false; updateQuestProgress('hire', 'any'); Sfx.play('hire'); pool.list = pool.list.filter(x => x !== c);
  const inn = INNS[state.currentInn], p = getPlayer();
  const m = createMember(c.cls, p.x + 30, p.y + 20, { id: c.id, spec: c.spec || defaultSpec(c.cls), name: c.name, look: c.look, tier: c.tier, level: c.level, hpMul: c.hpMul, powMul: c.powMul, share: t.share });
  m.maxHp = getMemberStats(m).maxHp; m.hp = m.maxHp; state.party.push(m); G.partyFramesKey = '';
  showToast(`🤝 ${c.name} (${t.name} ${CLASS_DEFS[c.cls].name}) joins your party!`);
  saveGame(false); renderInnModal();
}
export function inviteAlt(altId) {
  const a = Profile.getChar(altId); if (!a || state.party.some(m => m.altId === altId)) return;
  if (state.party.length >= MAX_PARTY) { showToast('Your party is full (5).'); return; }
  const data = Profile.readSave(altId);
  const eq = data ? (data.v === 2 ? data.main && data.main.equipment : ((data.party || []).find(x => x.id === a.classId) || {}).equipment) : null;
  const p = getPlayer();
  const m = createMember(a.classId, p.x - 30, p.y + 20, { id: 'alt_' + altId, spec: defaultSpec(a.classId), name: a.name, look: a.look, tier: 'alt', level: a.level || 1, isAlt: true, altId,
    equipment: { weapon: null, armor: null, boots: null, ring: null, ...(eq || {}) } });
  m.maxHp = getMemberStats(m).maxHp; m.hp = m.maxHp; state.party.push(m); G.partyFramesKey = '';
  updateQuestProgress('hire', 'any');
  showToast(`🤝 ${a.name} joins you from the common room.`); saveGame(false); renderInnModal();
}
export function buyRound() {
  if (state.gold < 5) return;
  state.gold -= 5; innPool(state.currentInn, true); showToast('🍺 You buy a round. Word spreads, and new faces wander in.'); renderInnModal();
}
