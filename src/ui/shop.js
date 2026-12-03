// Project Ironhearth · ui/shop.js (v0.25.1): every town vendor's shop. Three counters: provisions (potions, field kits, food),
// a short rack of gear at your level that restocks every 20 minutes of play or when you level, and the town's blessings.
// Food is one at a time and for you; a blessing is one at a time and for your whole party. Prices drop with the town's standing (feeOf).
import * as Sfx from '../sfx.js';
import { state } from '../core/state.js';
import { getPlayer, showToast } from '../core/helpers.js';
import { RARITY_COLOR, canEquip, itemTypeLabel, makeItem, sellValue, upgradeDelta } from '../items/loot.js';
import { feeOf, recalcPartyMaxStats } from '../party/party.js';
import { blessOn, foodOn } from '../items/professions.js';
import { townFaction } from '../party/reputation.js';
import { saveGame } from '../core/game.js';
import { levelBeam } from '../render/fx.js';
import { openModal } from './hud.js';
import { refreshBagBadge } from './bag.js';

export const FOODS = {
  stew: { name: 'Hearty Stew', icon: '🍲', desc: '+6% Health', mins: 30, price: lv => 8 + lv * 2 },
  ale:  { name: 'Strong Ale', icon: '🍺', desc: '+6% Power', mins: 30, price: lv => 8 + lv * 2 }
};
export const BLESSINGS = {
  forge:  { name: 'Blessing of the Forge', icon: '🔨', desc: '+8% Power for the whole party', mins: 60, price: lv => 20 + lv * 6 },
  hearth: { name: 'Blessing of the Hearth', icon: '🔥', desc: '+10% Health for the whole party', mins: 60, price: lv => 20 + lv * 6 },
  aegis:  { name: 'Blessing of the Aegis', icon: '🛡️', desc: '−8% damage taken for the whole party', mins: 60, price: lv => 24 + lv * 7 }
};
// who gives the blessing, by town
const BLESSERS = { ironhearth: 'Hearth-Chaplain Oda', thornmere: 'the Reeve’s chapel', anvil_reaches: 'the Brasshollow lodge', ashen_quarry: 'the Ashwatch chaplain', drowned_basin: 'the Lowmark stilt-chapel', hearthgate: 'the yard chaplain' };
const PROVISIONS = {
  potion: { name: 'Health Potion', icon: '🧪', desc: 'Heals in a fight (15 s cooldown)', price: lv => 6 + lv * 3, buy: () => { state.potions++; } },
  kit:    { name: 'Field Kit', icon: '🩹', desc: 'Brings a fallen party member back at 30% (once per fight)', price: lv => 20 + lv * 6, buy: () => { state.kits = (state.kits || 0) + 1; } }
};

const RESTOCK = 20 * 60;   // seconds of play

function stock() {
  const key = state.mapId === 'inn' ? 'inn' : state.mapId, lv = state.level, p = getPlayer();
  if (!state.shops) state.shops = {};
  let s = state.shops[key];
  if (!s || s.lv !== lv || s.cls !== p.cls || state.playTime > s.until) {
    const items = [];
    const slots = ['weapon', 'armor', 'boots', 'ring'].sort(() => Math.random() - 0.5);
    for (let i = 0; i < 3; i++) items.push(makeItem(p.cls, slots[i], Math.random() < 0.15 ? 'rare' : 'uncommon', lv));
    s = state.shops[key] = { lv, cls: p.cls, until: state.playTime + RESTOCK, items };
  }
  return s;
}
const gearPrice = it => feeOf(sellValue(it) * 5);
const fmtMin = s => `${Math.max(1, Math.round(s / 60))} min`;

export function openShop() { openModal('shopModal'); }
export function renderShopModal() {
  const body = document.getElementById('shopBody'); if (!body) return;
  const lv = state.level, s = stock(), town = state.mapId;
  const btn = (label, cost, onclick, extra = '') => `<button onclick="${onclick}" ${state.gold < cost ? 'disabled' : ''} class="shrink-0 px-2.5 py-1.5 rounded-lg text-[11px] font-extrabold ${state.gold < cost ? 'bg-slate-800 text-slate-500' : 'bg-amber-500 hover:bg-amber-400 text-slate-950'}" ${extra}>${label} ${cost}g</button>`;
  const row = (icon, name, desc, right, col = '#e2e8f0') => `<div class="flex items-center gap-2 bg-slate-900/80 border border-slate-700/70 rounded-xl px-2.5 py-1.5"><span class="text-base">${icon}</span><div class="flex-1 min-w-0"><div class="font-extrabold text-[12px] truncate" style="color:${col}">${name}</div><div class="text-[10px] text-slate-400 truncate">${desc}</div></div>${right}</div>`;
  const prov = Object.entries(PROVISIONS).map(([k, P]) => row(P.icon, P.name, `${P.desc} · you have ${k === 'potion' ? state.potions : state.kits || 0}`, btn('Buy', feeOf(P.price(lv)), `shopBuy('prov','${k}')`))).join('')
    + Object.entries(FOODS).map(([k, F]) => row(F.icon, F.name, `${F.desc} for ${F.mins} min${foodOn(k) ? ` · active, ${fmtMin(state.food.until - state.playTime)} left` : ''} · one meal at a time`, btn('Eat', feeOf(F.price(lv)), `shopBuy('food','${k}')`))).join('');
  const gear = s.items.length ? s.items.map((it, i) => { const d = upgradeDelta(it);
    return row(it.slot === 'weapon' ? '⚔️' : it.slot === 'armor' ? '🥋' : it.slot === 'boots' ? '🥾' : '💍', it.name, `${itemTypeLabel(it)} · item level ${it.level} · ${it.power ? `+${it.power} power ` : ''}${it.hp ? `+${it.hp} health` : ''}${d != null ? ` · <span class="${d > 0 ? 'text-emerald-300' : 'text-slate-500'}">${d > 0 ? '▲ +' + d : d === 0 ? 'same' : '▼ ' + d}</span>` : ''}`, btn('Buy', gearPrice(it), `shopBuy('gear',${i})`), RARITY_COLOR[it.rarity]); }).join('')
    : '<div class="text-[11px] text-slate-500 px-1">Sold out until the next delivery.</div>';
  const bl = Object.entries(BLESSINGS).map(([k, B]) => row(B.icon, B.name, `${B.desc}, ${B.mins} min${blessOn(k) ? ` · active, ${fmtMin(state.blessing.until - state.playTime)} left` : ''}`, btn(blessOn(k) ? 'Renew' : 'Receive', feeOf(B.price(lv)), `shopBuy('bless','${k}')`))).join('');
  const h = t => `<div class="text-[11px] font-extrabold uppercase tracking-wide text-amber-300/90 px-1 pt-1">${t}</div>`;
  body.innerHTML = `<div class="flex items-center justify-between gap-2 px-1"><span class="text-[11px] text-slate-300">🪙 <b class="text-amber-200">${state.gold}g</b>${townFaction() ? ' · standing here lowers every price' : ''}</span><button onclick="closeModals(); openModal('bagModal')" class="px-2.5 py-1.5 rounded-lg bg-amber-900 hover:bg-amber-800 text-amber-100 font-extrabold text-[11px]">Sell items…</button></div>
    ${h('Provisions')}${prov}
    ${h(`Gear at your level · new stock in ${fmtMin(s.until - state.playTime)}`)}${gear}
    ${h(`Blessings · from ${BLESSERS[town] || 'the town chaplain'} · one at a time`)}${bl}`;
}
export function shopBuy(kind, id) {
  const lv = state.level, p = getPlayer();
  let cost = 0, done = null;
  if (kind === 'prov') { const P = PROVISIONS[id]; cost = feeOf(P.price(lv)); done = () => { P.buy(); showToast(`${P.icon} Bought a ${P.name}.`); }; }
  else if (kind === 'food') { const F = FOODS[id]; cost = feeOf(F.price(lv)); done = () => { state.food = { id, until: state.playTime + F.mins * 60 }; recalcPartyMaxStats(false); showToast(`${F.icon} ${F.name}: ${F.desc} for ${F.mins} min.`); }; }
  else if (kind === 'bless') { const B = BLESSINGS[id]; cost = feeOf(B.price(lv)); done = () => { state.blessing = { id, until: state.playTime + B.mins * 60 }; recalcPartyMaxStats(false); state.party.forEach(m => levelBeam(m, true)); showToast(`${B.icon} ${B.name}: ${B.desc} for ${B.mins} min.`); }; }
  else if (kind === 'gear') { const s = stock(), it = s.items[id]; if (!it) return; cost = gearPrice(it);
    done = () => { s.items.splice(id, 1); state.bag.push(it); refreshBagBadge(); showToast(`🪙 Bought ${it.name}. It’s in your bag${canEquip(it, p.cls) ? '' : ' (not for your class)'}.`); }; }
  if (!done) return;
  if (state.gold < cost) { showToast(`🪙 You need ${cost}g.`); Sfx.play('ui_error'); return; }
  state.gold -= cost; done(); Sfx.play('coin'); renderShopModal(); saveGame(false);
}
