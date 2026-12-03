// Project Ironhearth · ui/bag.js: Bag and equipment, selling, salvage and the hearth chest.
import * as Sfx from '../sfx.js';
import * as Profile from '../profile.js';
import { state } from '../core/state.js';
import { CLASS_DEFS } from '../data/classes.js';
import { AQ_HEARTH, BH_HEARTH, DB_CAMPFIRE, DB_HEARTH, TV_HEARTH, WW_CAMPFIRE } from '../world/maps.js';
import { ARMOR_TYPE, RARITY_COLOR, RARITY_ORDER, canEquip, itemTypeLabel, upgradeDelta } from '../items/loot.js';
import { dist, getPlayer, showToast } from '../core/helpers.js';
import { getMemberStats, playerSellValue, recalcPartyMaxStats } from '../party/party.js';
import { saveGame } from '../core/game.js';
import { updateQuestProgress } from '../quests/engine.js';
import { BUFFS, PROFS, addMat, essenceFromSalvage, itemStats, matLabel, modsLabel, useConsumable } from '../items/professions.js';
import { atVendor } from '../world/interact.js';
import { openModal } from './hud.js';
import { paintPortraits, portraitHtml } from './party.js';

export const SLOT_ICON = { weapon: '🗡️', armor: '🛡️', boots: '🥾', ring: '💍', junk: '🦴', use: '🧪' };
export const inTown = () => state.mapId === 'inn' || state.mapId === 'ironhearth' || state.mapId === 'hearthgate' || (state.mapId === 'whispering_woods' && dist(getPlayer(), WW_CAMPFIRE) < 420) || (state.mapId === 'thornmere' && dist(getPlayer(), TV_HEARTH) < 640) || (state.mapId === 'anvil_reaches' && dist(getPlayer(), BH_HEARTH) < 440) || (state.mapId === 'ashen_quarry' && dist(getPlayer(), AQ_HEARTH) < 460) || (state.mapId === 'drowned_basin' && (dist(getPlayer(), DB_HEARTH) < 460 || dist(getPlayer(), DB_CAMPFIRE) < 360));
export function refreshBagBadge() {
  const n = state.bag.filter(it => (upgradeDelta(it) || 0) > 0).length;
  ['bagBadge'].forEach(id => { const el = document.getElementById(id); if (el) { el.textContent = '▲' + n; el.classList.toggle('hidden', n === 0); } });
}
export function deltaBadge(it, p) {
  if (it.slot === 'junk') return `<span class="text-[10px] text-slate-400">🪙 ${playerSellValue(it)}g</span>`;
  if (!canEquip(it, p.cls)) return `<span class="px-1.5 rounded bg-slate-800 text-rose-300 text-[10px] font-bold">✕ Can't use</span>`;
  const d = upgradeDelta(it);
  if (d > 0) return `<span class="px-1.5 rounded bg-emerald-900/80 text-emerald-300 border border-emerald-500/50 text-[10px] font-extrabold">▲ +${d} UPGRADE</span>`;
  if (d < 0) return `<span class="px-1.5 rounded bg-rose-950/80 text-rose-300 text-[10px] font-bold">▼ ${d}</span>`;
  return `<span class="px-1.5 rounded bg-slate-800 text-slate-300 text-[10px] font-bold">= Same</span>`;
}
export function setBagFilter(f) { state.bagFilter = f; renderBagModal(); }
// Bag = paper doll (left) · icon grid sorted upgrades-first (middle) · details + compare for the picked item (right).
// Tap/A a tile to pick it; tap/A the picked tile again (or the Equip button) to equip.
export const RARITY_NAME = { poor: 'Junk', common: 'Common', uncommon: 'Uncommon', rare: 'Rare', epic: 'Epic' };
export function bagSelect(key) {
  const cit = state.bag.find(i => i.uid === key); if (cit && cit.slot === 'use' && state.bagSel === key) { useConsumable(key); return; }
  const p = getPlayer();
  if (state.bagSel === key && !key.startsWith('eq:')) { const it = state.bag.find(i => i.uid === key); if (it && canEquip(it, p.cls)) { equipItem(key); return; } }
  state.bagSel = key; Sfx.play('ui_click'); renderBagModal();
}
export function bagDeltaHtml(it) {
  const d = upgradeDelta(it);
  return d == null ? '' : d > 0 ? `<span style="color:#4ade80">▲${d}</span>` : d < 0 ? `<span style="color:#f87171">▼${-d}</span>` : '<span style="color:#94a3b8">=</span>';
}
export const statLine = it => it ? [it.power ? `+${it.power} Power` : '', it.hp ? `+${it.hp} HP` : ''].filter(Boolean).join(' · ') : '';
export function renderBagModal() {
  const p = getPlayer(), s = getMemberStats(p), def = CLASS_DEFS[p.cls], town = atVendor();
  // -- paper doll
  const slot = k => {
    const it = p.equipment[k], key = 'eq:' + k;
    return `<button onclick="bagSelect('${key}')" class="doll-slot ${state.bagSel === key ? 'bag-tile sel' : ''}" style="border-color:${it ? RARITY_COLOR[it.rarity] : '#334155'}" title="${it ? it.name : 'Empty ' + k}">
      <span style="${it ? '' : 'opacity:.3'}">${SLOT_ICON[k]}</span><span class="lv">${it ? 'iLvl ' + it.level : k}</span></button>`;
  };
  const who = p.name && p.name !== def.name ? `${p.name} · ${def.name}` : def.name;
  document.getElementById('bagDoll').innerHTML = `
    <div class="text-center text-[13px] font-extrabold" style="color:${def.color}">${who} · Lv ${state.level}</div>
    <div class="doll">${slot('weapon')}<div class="doll-hero">${portraitHtml(p.cls, p.look || null, 88)}</div>${slot('ring')}${slot('armor')}${slot('boots')}</div>
    <div class="grid grid-cols-2 gap-1.5">
      <div class="stat-box"><div class="text-[10px] font-bold text-slate-500">HEALTH</div><div class="text-base font-black text-emerald-400">${s.maxHp}</div></div>
      <div class="stat-box"><div class="text-[10px] font-bold text-slate-500">POWER</div><div class="text-base font-black text-amber-400">${Math.round(s.power)}</div></div>
    </div>
    <div class="text-[10px] text-slate-500 text-center">Wears ${ARMOR_TYPE[p.cls]} · ${def.role || ''}</div>
    <div class="mt-auto grid grid-cols-3 gap-1 text-[11px] font-bold text-slate-300 stat-box">
      <span title="Gold">🪙 ${state.gold}</span><span title="Potions">🧪 ${state.potions}</span><span title="Arcane Dust">✨ ${state.dust}</span>
      <span title="Field Kits">🩹 ${state.kits || 0}</span><span title="Profession" class="truncate">${state.prof.id ? `${PROFS[state.prof.id].icon} ${state.prof.skill}` : '⚒ —'}</span><span title="Tokens">💠 ${state.tokens}</span>
    </div>`;
  paintPortraits(document.getElementById('bagDoll'));
  // -- grid
  const f = state.bagFilter || 'all';
  ['all', 'usable', 'junk'].forEach(k => { const b = document.getElementById('bagTab_' + k); if (b) b.className = 'px-2.5 py-1 rounded-lg text-[11px] font-bold ' + (k === f ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-300'); });
  document.getElementById('sellJunkBtn').classList.toggle('hidden', !town);
  document.getElementById('bagTownNote').textContent = town ? '🪙 Vendor nearby: you can sell here.' : 'Sell at a vendor: the Quartermaster in Ironhearth or the Crossing Store in Thornmere.';
  const score = it => it.slot === 'junk' ? -1e6 : canEquip(it, p.cls) ? 1e5 + (upgradeDelta(it) || 0) * 10 + RARITY_ORDER[it.rarity] : RARITY_ORDER[it.rarity] * 10 + (it.level || 0);
  const list = state.bag.filter(it => f === 'all' || (f === 'junk' ? it.slot === 'junk' : canEquip(it, p.cls) || it.slot === 'use')).sort((a, b) => score(b) - score(a));
  document.getElementById('bagCount').textContent = state.bag.length;
  if (!state.bagSel || (!state.bagSel.startsWith('eq:') && !state.bag.some(i => i.uid === state.bagSel))) state.bagSel = list.length ? list[0].uid : 'eq:weapon';
  const bl = document.getElementById('bagList');
  bl.innerHTML = list.length ? list.map(it => {
    const usable = it.slot === 'junk' || canEquip(it, p.cls);
    return `<button onclick="bagSelect('${it.uid}')" class="bag-tile ${state.bagSel === it.uid ? 'sel' : ''} ${usable ? '' : 'dim'} ${upgradeDelta(it) > 0 ? 'upgrade-glow' : ''}" style="border-color:${RARITY_COLOR[it.rarity]}" title="${it.name}">
      ${SLOT_ICON[it.slot] || '•'}<span class="d">${bagDeltaHtml(it)}</span><span class="lv">${it.slot === 'junk' ? '' : it.level}</span></button>`;
  }).join('') : `<div class="col-span-full text-center text-xs text-slate-500 py-6">${state.bag.length ? 'Nothing in this filter.' : 'Backpack is empty.'}</div>`;
  // -- details
  const det = document.getElementById('bagDetail');
  const eqKey = state.bagSel.startsWith('eq:') ? state.bagSel.slice(3) : null;
  const it = eqKey ? p.equipment[eqKey] : state.bag.find(i => i.uid === state.bagSel);
  if (!it) { det.innerHTML = `<div class="text-xs text-slate-500 m-auto text-center">${eqKey ? `Nothing in your ${eqKey} slot yet.<br>Pick a ${eqKey} from the backpack.` : 'Pick an item to see it here.'}</div>`; return; }
  const usable = it.slot !== 'junk' && canEquip(it, p.cls), cur = !eqKey && it.slot !== 'junk' && it.slot !== 'use' ? p.equipment[it.slot] : null, d = upgradeDelta(it);
  const kind = it.slot === 'junk' ? 'Junk · sell it to a vendor' : `${RARITY_NAME[it.rarity] || ''} ${itemTypeLabel(it)} · iLvl ${it.level}`;
  const compare = (modsLabel(it) ? `<div class="text-[11px] font-bold text-purple-200">${modsLabel(it)}</div>` : '') + (eqKey ? `<div class="stat-box text-[11px] text-sky-300 font-bold">Equipped</div>`
    : it.slot === 'use' ? `<div class="stat-box text-[11px] text-slate-300">${BUFFS[it.use] ? BUFFS[it.use].desc + ' for ' + BUFFS[it.use].mins + ' min' : ''}</div>`
    : it.slot === 'junk' ? '' : !usable ? `<div class="stat-box text-[11px] text-rose-300 font-bold">✕ ${def.name}s can't use this</div>`
    : `<div class="stat-box text-[11px] font-bold text-slate-400">vs equipped ${cur ? `<span style="color:${RARITY_COLOR[cur.rarity]}">${cur.name}</span><br><span class="text-slate-300">${statLine(cur)}</span>` : `<span class="text-slate-500">(empty slot)</span>`}
        <div class="mt-1 text-[13px]">${d > 0 ? `<span class="text-emerald-400">▲${d} better overall</span>` : d < 0 ? `<span class="text-rose-400">▼${-d} worse overall</span>` : '<span class="text-slate-400">about the same</span>'}</div></div>`);
  det.innerHTML = `
    <div class="text-[15px] font-black leading-snug" style="color:${RARITY_COLOR[it.rarity]}">${it.name}</div>
    <div class="text-[11px] font-bold text-slate-400 -mt-1">${kind}</div>
    ${it.slot !== 'junk' && it.slot !== 'use' ? `<div class="text-sm font-extrabold text-slate-100">${statLine(itemStats(it))}</div>` : ''}
    ${compare}
    <div class="mt-auto grid gap-1.5">
      ${usable && !eqKey ? `<button onclick="equipItem('${it.uid}')" class="py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-black text-sm">Equip <span class="text-[10px] font-bold opacity-80">(tap again / A)</span></button>` : ''}
      ${it.slot === 'use' ? `<button onclick="useConsumable('${it.uid}')" class="py-2.5 rounded-xl bg-sky-700 hover:bg-sky-600 text-white font-black text-sm">Use</button>` : ''}
      ${eqKey ? '' : `<div class="grid ${it.slot === 'junk' ? 'grid-cols-1' : 'grid-cols-2'} gap-1.5">
        ${town ? `<button onclick="sellItem('${it.uid}')" class="py-2 rounded-xl bg-amber-900 hover:bg-amber-800 text-amber-100 font-extrabold text-xs">Sell ${playerSellValue(it)}g</button>` : `<button disabled class="py-2 rounded-xl bg-slate-800 text-slate-500 font-bold text-xs">Sell at a vendor</button>`}
        ${(it.slot !== 'junk' && it.slot !== 'use') || (state.prof.id === 'essence' && it.name === 'Charged Draw-Cell') ? `<button onclick="salvageItem('${it.uid}')" class="py-2 rounded-xl bg-purple-950 hover:bg-purple-900 text-purple-200 font-extrabold text-xs">✨ Salvage</button>` : ''}</div>`}
    </div>`;
}
export function equipItem(uid) {
  state.bagSel = null;
  const idx = state.bag.findIndex(i => i.uid === uid); if (idx === -1) return;
  const item = state.bag[idx], m = getPlayer();
  if (!canEquip(item, m.cls)) { showToast(`✕ ${CLASS_DEFS[m.cls].name}s can't use ${item.type || 'that'}.`); return; }
  const old = m.equipment[item.slot];
  m.equipment[item.slot] = item; state.bag.splice(idx, 1); if (old) state.bag.push(old);
  updateQuestProgress('equip', 'any'); Sfx.play('equip');
  recalcPartyMaxStats(false); refreshBagBadge(); renderBagModal(); saveGame(false);
}
export function sellItem(uid) {
  state.bagSel = null;
  if (!atVendor()) { showToast('🪙 Sell at a vendor: the Quartermaster (Ironhearth) or the Crossing Store (Thornmere).'); return; }
  const idx = state.bag.findIndex(i => i.uid === uid); if (idx === -1) return;
  const v = playerSellValue(state.bag[idx]); state.gold += v; state.bag.splice(idx, 1); Sfx.play('sell');
  showToast(`🪙 Sold for ${v}g`); refreshBagBadge(); renderBagModal(); saveGame(false);
}
export function sellAllJunk() {
  if (!atVendor()) return;
  let total = 0, n = 0;
  state.bag = state.bag.filter(it => { if (it.slot === 'junk') { total += playerSellValue(it); n++; return false; } return true; });
  if (n) { state.gold += total; Sfx.play('sell'); showToast(`🪙 Sold ${n} junk item${n > 1 ? 's' : ''} for ${total}g`); renderBagModal(); saveGame(false); }
}
export function salvageItem(uid) {
  state.bagSel = null;
  const idx = state.bag.findIndex(i => i.uid === uid); if (idx === -1) return;
  const item = state.bag[idx], dustGain = item.slot === 'junk' ? 0 : item.rarity === 'epic' ? 12 : item.rarity === 'rare' ? 6 : item.rarity === 'uncommon' ? 3 : 1;
  if (item.slot === 'junk' && !(state.prof.id === 'essence' && item.name === 'Charged Draw-Cell')) return;
  const ess = essenceFromSalvage(item);
  state.dust += dustGain; state.bag.splice(idx, 1); showToast(`✨ Salvaged:${dustGain ? ` +${dustGain} Arcane Dust` : ''}${ess}`); refreshBagBadge(); renderBagModal(); saveGame(false);
}
export function salvageAllCommon() {
  let count = 0; state.bag = state.bag.filter(i => { if (i.rarity === 'common' && i.slot !== 'use' && (upgradeDelta(i) || 0) <= 0) { count++; essenceFromSalvage(i); return false; } return true; });
  if (count > 0) { state.dust += count; showToast(`✨ Salvaged ${count} common items`); renderBagModal(); saveGame(false); }
}

// ==================== HEARTH CHEST (v0.13) ====================
// One chest per account, opened at any inn. Every character on the account shares it: items, materials, potions, field kits.
export const CHEST_MAX = 60;
export const chestKey = () => 'ironhearth_chest_' + ((Profile.activeAccount && Profile.activeAccount()) ? Profile.activeAccount().id : 'local');
export function chestLoad() { let c = {}; try { c = JSON.parse(localStorage.getItem(chestKey()) || '{}') || {}; } catch (_) {} return { items: c.items || [], mats: c.mats || {}, potions: c.potions || 0, kits: c.kits || 0 }; }
export function chestSave(c) { try { localStorage.setItem(chestKey(), JSON.stringify(c)); return true; } catch (_) { showToast('⚠️ Device storage is full: the chest could not be saved.'); return false; } }
export function openChest() { if (!state.currentInn) return; openModal('chestModal'); }
export function chestPut(uid) {
  const c = chestLoad(), idx = state.bag.findIndex(i => i.uid === uid); if (idx === -1) return;
  if (c.items.length >= CHEST_MAX) { showToast(`🧰 The chest is full (${CHEST_MAX}).`); return; }
  c.items.push(state.bag[idx]); if (!chestSave(c)) return;
  state.bag.splice(idx, 1); Sfx.play('loot'); refreshBagBadge(); saveGame(false); renderChestModal();
}
export function chestTake(uid) {
  const c = chestLoad(), idx = c.items.findIndex(i => i.uid === uid); if (idx === -1) return;
  const it = c.items.splice(idx, 1)[0]; if (!chestSave(c)) return;
  state.bag.push(it); Sfx.play('loot'); refreshBagBadge(); saveGame(false); renderChestModal();
}
export function chestMat(k, dir) {   // dir 1 = put all in, -1 = take all out
  const c = chestLoad();
  if (k === 'potions' || k === 'kits') { const mine = k === 'potions' ? state.potions : state.kits; if (dir > 0 ? mine < 1 : c[k] < 1) return; c[k] += dir; if (!chestSave(c)) return; if (k === 'potions') state.potions -= dir; else state.kits -= dir; }
  else { const n = dir > 0 ? (state.mats[k] || 0) : (c.mats[k] || 0); if (!n) return; c.mats[k] = (c.mats[k] || 0) + dir * n; if (!c.mats[k]) delete c.mats[k]; if (!chestSave(c)) return; addMat(k, -dir * n); if (!state.mats[k]) delete state.mats[k]; }
  Sfx.play('gather'); saveGame(false); renderChestModal();
}
export function renderChestModal() {
  const body = document.getElementById('chestBody'); if (!body || document.getElementById('chestModal').classList.contains('hidden')) return;
  const c = chestLoad();
  const tile = (it, fn) => `<button onclick="${fn}('${it.uid}')" class="bag-tile" style="border-color:${RARITY_COLOR[it.rarity]}" title="${it.name}${modsLabel(it) ? ' · ' + modsLabel(it) : ''}">${SLOT_ICON[it.slot] || '•'}<span class="lv">${it.slot === 'junk' || it.slot === 'use' ? '' : it.level}</span></button>`;
  const keys = [...new Set([...Object.keys(state.mats).filter(k => state.mats[k]), ...Object.keys(c.mats)])];
  const row = (label, mine, theirs, k) => `<div class="flex items-center gap-1.5 text-[11px]"><span class="flex-1 truncate">${label}</span><span class="font-mono w-8 text-right">${mine}</span>
    <button onclick="chestMat('${k}', 1)" ${mine ? '' : 'disabled'} class="px-2 py-0.5 rounded bg-slate-800 border border-slate-600 font-bold">→</button><button onclick="chestMat('${k}', -1)" ${theirs ? '' : 'disabled'} class="px-2 py-0.5 rounded bg-slate-800 border border-slate-600 font-bold">←</button><span class="font-mono w-8">${theirs}</span></div>`;
  body.innerHTML = `
    <div class="text-[11px] text-slate-400">Shared by every character on this account, at any inn. Tap an item to move it across. Materials and potions move with the arrows.</div>
    <div class="chest-cols">
      <div class="bag-col"><b class="text-[11px] uppercase tracking-wider text-slate-400">Your bag (${state.bag.length})</b><div class="bag-tiles">${state.bag.map(it => tile(it, 'chestPut')).join('') || '<div class="col-span-full text-[11px] text-slate-500">Empty</div>'}</div></div>
      <div class="bag-col"><b class="text-[11px] uppercase tracking-wider text-amber-300">Hearth Chest (${c.items.length}/${CHEST_MAX})</b><div class="bag-tiles">${c.items.map(it => tile(it, 'chestTake')).join('') || '<div class="col-span-full text-[11px] text-slate-500">Empty</div>'}</div></div>
    </div>
    <div class="rounded-xl bg-slate-900/70 border border-slate-700 p-2 space-y-1">
      <div class="flex text-[10px] text-slate-500 font-bold"><span class="flex-1">You → chest / ← take</span><span>you · chest</span></div>
      ${row('🧪 Health Potions (one at a time)', state.potions, c.potions, 'potions')}${row('🩹 Field Kits (one at a time)', state.kits || 0, c.kits, 'kits')}
      ${keys.map(k => row(matLabel(k), state.mats[k] || 0, c.mats[k] || 0, k)).join('')}
    </div>`;
}
