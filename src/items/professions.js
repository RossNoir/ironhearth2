// Project Ironhearth · items/professions.js: Professions: materials, recipes, crafting, enchants and buffs.
import * as Sfx from '../sfx.js';
import { G } from '../core/g.js';
import { state } from '../core/state.js';
import { CLASS_DEFS } from '../data/classes.js';
import { RARITY_COLOR, makeItem } from './loot.js';
import { dist, getPlayer, showToast, spawnText } from '../core/helpers.js';
import { QUEST_GIVERS } from '../data/npcs.js';
import { QUEST_DEFS } from '../data/quests.js';
import { recalcPartyMaxStats } from '../party/party.js';
import { saveGame } from '../core/game.js';
import { fmtTime } from '../world/travel.js';
import { burst, levelBeam } from '../render/fx.js';
import { openModal } from '../ui/hud.js';
import { refreshBagBadge, renderBagModal } from '../ui/bag.js';

// ==================== INTERACTIONS & STANCE ====================
// ==================== PROFESSIONS (v0.13) ====================
// One per character. Learn at a trainer in Ironhearth; switching starts the new one from skill 1 (the old one is gone).
// Skill 1–100 in four tiers, each unlocked at your trainer once you reach its character level. You gather only your own nodes
// (any node a quest asks for is open to everyone while the quest is active). You craft standing next to your trainer.
export const PROFS = {
  herbalism: { name: 'Herbalism', craft: 'Apothecary', icon: '🌿', trainer: 'mira', trainers: ['mira', 'abra', 'venn', 'orrin'], color: '#4ade80', blurb: 'Gather Hearthbloom and honey; brew potions, elixirs and field kits.' },
  mining:    { name: 'Mining', craft: 'Smithing', icon: '⛏️', trainer: 'dunn', trainers: ['dunn', 'tobin', 'durra', 'gruda'], color: '#fbbf24', blurb: 'Mine copper, tin, iron and silver; temper gear and forge rings and weapons.' },
  essence:   { name: 'Essence', craft: 'Hearthwright', icon: '🔮', trainer: 'ansel', trainers: ['ansel', 'iselle', 'maelis', 'teo'], color: '#c084fc', blurb: 'Catch motes drifting over the open country, salvage gear for essence; enchant gear and craft wards.' }
};
export const TRAINER_TOWNS = 'Ironhearth, Thornmere Crossing, Brasshollow or Ashwatch';
export const PROF_TIERS = [{ name: 'Novice', cap: 25, lv: 1, cost: 0 }, { name: 'Journeyman', cap: 50, lv: 6, cost: 40 }, { name: 'Expert', cap: 75, lv: 10, cost: 120 }, { name: 'Artisan', cap: 100, lv: 14, cost: 300 }];
export const MATS = {
  hearthbloom: { name: 'Hearthbloom', icon: '🌿', prof: 'herbalism', skill: 1 }, honeycomb: { name: 'Wild Honeycomb', icon: '🍯', prof: 'herbalism', skill: 25 },
  valebloom: { name: 'Vale Hearthbloom', icon: '🌼', prof: 'herbalism', skill: 50 }, blightcap: { name: 'Blightcap', icon: '🍄', prof: 'herbalism', skill: 75 },
  copper: { name: 'Copper Ore', icon: '🟤', prof: 'mining', skill: 1 }, tin: { name: 'Cinder Tin', icon: '🔘', prof: 'mining', skill: 25 },
  iron: { name: 'Iron Ore', icon: '⚙️', prof: 'mining', skill: 50 }, silver: { name: 'Deepvein Silver', icon: '🥈', prof: 'mining', skill: 75 },
  ember: { name: 'Ember Mote', icon: '🔸', prof: 'essence', skill: 1 }, glow: { name: 'Waystone Glow', icon: '💡', prof: 'essence', skill: 25 },
  vale: { name: 'Vale Mote', icon: '🔹', prof: 'essence', skill: 50 }, hearthglass: { name: 'Hearthglass Shard', icon: '💎', prof: 'essence', skill: 75 },
  // v0.14 Anvil Reaches: Artisan-tier materials (Artisan unlocks at Lv 14)
  cragsage: { name: 'Crag Sage', icon: '🌱', prof: 'herbalism', skill: 85 }, slagsteel: { name: 'Slagsteel Ore', icon: '🔩', prof: 'mining', skill: 85 },
  forgemote: { name: 'Forge Mote', icon: '🔥', prof: 'essence', skill: 85 }
};
export const MAT_COLOR = { herbalism: '74, 222, 128', mining: '245, 158, 11', essence: '192, 132, 252' };
export const profDefaults = p => ({ id: p && PROFS[p.id] ? p.id : null, skill: p && p.skill ? Math.max(1, Math.min(100, p.skill)) : 1, tier: p && p.tier ? Math.max(0, Math.min(3, p.tier)) : 0 });
export const profCap = () => PROF_TIERS[state.prof.tier].cap;
export const addMat = (id, n = 1) => { state.mats[id] = (state.mats[id] || 0) + n; };
export const haveMat = id => id === 'dust' ? state.dust : (state.mats[id] || 0);
export const matLabel = id => id === 'dust' ? '✨ Arcane Dust' : `${MATS[id].icon} ${MATS[id].name}`;
// gear upgrades: one temper (Smithing) and one enchant (Hearthwright) per piece
export const ENCHANTS = {
  ember:      { name: 'Ember',      slot: 'weapon', pow: 0.06, desc: '+6% Power' },
  hearthfire: { name: 'Hearthfire', slot: 'weapon', pow: 0.12, desc: '+12% Power' },
  warmth:     { name: 'Warmth',     slot: 'armor',  hp: 0.08,  desc: '+8% Health' },
  waystride:  { name: 'Waystride',  slot: 'boots',  speed: 0.08, desc: '+8% move speed' },
  kindling:   { name: 'Kindling',   slot: 'ring',   crit: 0.04, desc: '+4% critical chance' },
  forgeheart: { name: 'Forgeheart', slot: 'armor',  hp: 0.14,  desc: '+14% Health' }
};
export const TEMPER_STEP = 0.08;
export const itemStats = it => { const k = 1 + TEMPER_STEP * (it.temper || 0); return { power: (it.power || 0) * k, hp: (it.hp || 0) * k }; };
export const gearEnch = (m, key) => ['weapon', 'armor', 'boots', 'ring'].reduce((a, sl) => { const it = m && m.equipment && m.equipment[sl], e = it && it.ench && ENCHANTS[it.ench]; return a + (e && e[key] || 0); }, 0);
export const modsLabel = it => [it.temper ? `Temper ${'I'.repeat(it.temper)}` : '', it.ench && ENCHANTS[it.ench] ? `✦ ${ENCHANTS[it.ench].name} (${ENCHANTS[it.ench].desc})` : ''].filter(Boolean).join(' · ');
// buffs from consumables (the drinker only); timers run on play time
export const BUFFS = {
  might:     { name: 'Elixir of Might', kind: 'elixir', desc: '+10% Power', mins: 30 },
  fortitude: { name: 'Elixir of Fortitude', kind: 'elixir', desc: '+12% Health', mins: 30 },
  warding:   { name: 'Elixir of Warding', kind: 'elixir', desc: '−25% damage from red ground', mins: 30 },
  ward:      { name: 'Hearth Ward', kind: 'ward', desc: '−10% damage taken', mins: 30 },
  crag:      { name: 'Elixir of the Crag', kind: 'elixir', desc: '+8% Power and +8% Health', mins: 30 },
  gward:     { name: 'Greater Hearth Ward', kind: 'ward', desc: '−15% damage taken', mins: 30 }
};
// v0.25.1 shop food (you) and town blessings (whole party); see ui/shop.js
export const foodOn = id => !!(state.food && state.food.id === id && state.food.until > state.playTime);
export const blessOn = id => !!(state.blessing && state.blessing.id === id && state.blessing.until > state.playTime);
export const buffOn = id => { const b = BUFFS[id], cur = b && (b.kind === 'ward' ? state.ward : state.elixir); return !!(cur && cur.id === id && cur.until > state.playTime); };
export const consumable = (use, rarity = 'uncommon') => ({ uid: 'use_' + Date.now() + '_' + Math.floor(Math.random() * 99999), name: BUFFS[use].name, slot: 'use', use, rarity, level: 1, value: 8, power: 0, hp: 0 });
export function useConsumable(uid) {
  const idx = state.bag.findIndex(i => i.uid === uid); if (idx === -1) return;
  const it = state.bag[idx], b = BUFFS[it.use]; if (!b) return;
  const slot = b.kind === 'ward' ? 'ward' : 'elixir';
  state[slot] = { id: it.use, until: state.playTime + b.mins * 60 };
  state.bag.splice(idx, 1); state.bagSel = null; Sfx.play('potion'); levelBeam(getPlayer(), true);
  showToast(`🧪 ${b.name}: ${b.desc} for ${b.mins} min${b.kind === 'elixir' ? ' (replaces any other elixir)' : ''}`);
  recalcPartyMaxStats(false); renderBagModal(); saveGame(false);
}
// recipes: skill = level needed; mats; out = what it makes. target: 'temper1' | 'temper2' | 'enchant' (pick an item) · 'class' (pick who it's for)
export const RECIPES = [
  { id: 'draught', prof: 'herbalism', name: 'Healing Draught', skill: 1, mats: { hearthbloom: 2 }, desc: '+1 Health Potion', make: () => { state.potions += 1; } },
  { id: 'might', prof: 'herbalism', name: 'Elixir of Might', skill: 10, mats: { hearthbloom: 4 }, desc: 'Drink for +10% Power, 30 min', make: () => state.bag.push(consumable('might')) },
  { id: 'fortitude', prof: 'herbalism', name: 'Elixir of Fortitude', skill: 30, mats: { honeycomb: 2, hearthbloom: 2 }, desc: 'Drink for +12% Health, 30 min', make: () => state.bag.push(consumable('fortitude')) },
  { id: 'kit', prof: 'herbalism', name: 'Field Kit', skill: 40, mats: { honeycomb: 3, hearthbloom: 1 }, desc: 'Carried. When someone in your party falls mid-fight, it brings them back at 30% (once per fight)', make: () => { state.kits = (state.kits || 0) + 1; } },
  { id: 'warding', prof: 'herbalism', name: 'Elixir of Warding', skill: 55, mats: { valebloom: 3 }, desc: 'Drink for −25% damage from red ground, 30 min', make: () => state.bag.push(consumable('warding')) },
  { id: 'gdraught', prof: 'herbalism', name: 'Greater Healing Draught', skill: 75, mats: { blightcap: 2, valebloom: 1 }, desc: '+2 Health Potions', make: () => { state.potions += 2; } },
  { id: 'copperband', prof: 'mining', name: 'Copper Band', skill: 1, mats: { copper: 4 }, desc: 'Uncommon ring (item level 5)', make: () => craftItem(null, 'ring', 'uncommon', 5, 'Copper Band') },
  { id: 'temper1', prof: 'mining', name: 'Temper I', skill: 10, mats: { copper: 5 }, target: 'temper1', desc: 'A gear piece gets +8% to its stats (one temper per piece)' },
  { id: 'tinsignet', prof: 'mining', name: 'Cinder Tin Signet', skill: 30, mats: { tin: 4, copper: 2 }, desc: 'Uncommon ring (item level 9)', make: () => craftItem(null, 'ring', 'uncommon', 9, 'Cinder Tin Signet') },
  { id: 'ironbound', prof: 'mining', name: 'Iron-bound Weapon', skill: 50, mats: { iron: 6, tin: 2 }, target: 'class', desc: 'Rare weapon (item level 11) for the class you choose' },
  { id: 'temper2', prof: 'mining', name: 'Temper II', skill: 60, mats: { iron: 4, tin: 2 }, target: 'temper2', desc: 'A Temper I piece goes to +16%' },
  { id: 'silvercharm', prof: 'mining', name: 'Deepvein Silver Charm', skill: 80, mats: { silver: 4, iron: 2 }, desc: 'Rare ring (item level 14)', make: () => craftItem(null, 'ring', 'rare', 14, 'Deepvein Silver Charm') },
  { id: 'e_ember', prof: 'essence', name: 'Enchant Weapon: Ember', skill: 1, mats: { ember: 3, dust: 2 }, target: 'enchant', ench: 'ember', desc: 'Weapon: +6% Power (one enchant per piece)' },
  { id: 'ward', prof: 'essence', name: 'Hearth Ward', skill: 12, mats: { ember: 4 }, desc: 'Use for −10% damage taken, 30 min', make: () => state.bag.push(consumable('ward')) },
  { id: 'e_warmth', prof: 'essence', name: 'Enchant Armor: Warmth', skill: 30, mats: { glow: 3, ember: 2 }, target: 'enchant', ench: 'warmth', desc: 'Chest: +8% Health' },
  { id: 'e_waystride', prof: 'essence', name: 'Enchant Boots: Waystride', skill: 45, mats: { glow: 4 }, target: 'enchant', ench: 'waystride', desc: 'Boots: +8% move speed' },
  { id: 'e_kindling', prof: 'essence', name: 'Enchant Ring: Kindling', skill: 60, mats: { vale: 4, dust: 4 }, target: 'enchant', ench: 'kindling', desc: 'Ring: +4% critical chance' },
  { id: 'e_hearthfire', prof: 'essence', name: 'Enchant Weapon: Hearthfire', skill: 80, mats: { hearthglass: 2, vale: 3 }, target: 'enchant', ench: 'hearthfire', desc: 'Weapon: +12% Power (replaces Ember)' },
  // v0.14 Artisan recipes (Anvil Reaches materials)
  { id: 'crag', prof: 'herbalism', name: 'Elixir of the Crag', skill: 85, mats: { cragsage: 3, valebloom: 2 }, desc: 'Drink for +8% Power and +8% Health, 30 min', make: () => state.bag.push(consumable('crag', 'rare')) },
  { id: 'hdraught', prof: 'herbalism', name: 'Highland Draught', skill: 95, mats: { cragsage: 2, blightcap: 2 }, desc: '+3 Health Potions', make: () => { state.potions += 3; } },
  { id: 'slagblade', prof: 'mining', name: 'Slagsteel Weapon', skill: 85, mats: { slagsteel: 6, silver: 2 }, target: 'class', forge: 'slagsteel', desc: 'Rare weapon (item level 15) for the class you choose' },
  { id: 'temper3', prof: 'mining', name: 'Temper III', skill: 95, mats: { slagsteel: 4, silver: 2 }, target: 'temper3', desc: 'A Temper II piece goes to +24%' },
  { id: 'e_forgeheart', prof: 'essence', name: 'Enchant Armor: Forgeheart', skill: 85, mats: { forgemote: 3, vale: 2 }, target: 'enchant', ench: 'forgeheart', desc: 'Chest: +14% Health (replaces Warmth)' },
  { id: 'gward', prof: 'essence', name: 'Greater Hearth Ward', skill: 95, mats: { forgemote: 3, hearthglass: 1 }, desc: 'Use for −15% damage taken, 30 min', make: () => state.bag.push(consumable('gward', 'rare')) }
];
export const IRONBOUND = { vanguard: ['Iron-bound Warhammer', 'Warhammer'], arcanist: ['Iron-bound Staff', 'Staff'], mender: ['Iron-bound Censer', 'Censer'], ranger: ['Iron-bound Longbow', 'Longbow'], con: ['Iron-bound Knives', 'Knives'] };
export const FORGED = { ironbound: { names: IRONBOUND, level: 11 }, slagsteel: { names: { vanguard: ['Slagsteel Maul', 'Warhammer'], arcanist: ['Slagsteel Rod', 'Staff'], mender: ['Slagsteel Censer', 'Censer'], ranger: ['Slagsteel Recurve', 'Recurve'], con: ['Slagsteel Stilettos', 'Stilettos'] }, level: 15 } };
export function craftItem(cls, slot, rarity, level, name) {
  const it = makeItem(cls || 'vanguard', slot, rarity, level, name); it.crafted = true; it.uid = 'crf_' + Date.now() + '_' + Math.floor(Math.random() * 99999);
  if (slot === 'ring') it.classes = null;
  state.bag.push(it); refreshBagBadge(); return it;
}
// skill-ups: orange (within 10) always, yellow (10–19) 60%, green (20–34) 30%, grey never
export const skillColor = (skill, req) => { const d = skill - req; return d < 10 ? '#fb923c' : d < 20 ? '#facc15' : d < 35 ? '#4ade80' : '#94a3b8'; };
export function profSkillUp(req) {
  const pr = state.prof; if (!pr.id) return;
  const cap = profCap();
  if (pr.skill >= cap) { if (state.time - (state._capToastAt || -99) > 30) { state._capToastAt = state.time; showToast(pr.tier < 3 ? `${PROFS[pr.id].icon} ${PROF_TIERS[pr.tier].name} cap (${cap}). Train ${PROF_TIERS[pr.tier + 1].name} with any ${PROFS[pr.id].name} trainer at Lv ${PROF_TIERS[pr.tier + 1].lv}.` : `${PROFS[pr.id].icon} ${PROFS[pr.id].name} is maxed.`); } return; }
  const d = pr.skill - req, ch = d < 10 ? 1 : d < 20 ? 0.6 : d < 35 ? 0.3 : 0;
  if (Math.random() < ch) { pr.skill++; const p = getPlayer(); spawnText(p.x, p.y - 52, `${PROFS[pr.id].icon} ${PROFS[pr.id].name} ${pr.skill}`, PROFS[pr.id].color, 13); Sfx.play('quest_progress'); }
}
// gathering: your own profession's nodes, or any node a quest still needs
export function nodeQuestOpen(n) {
  for (const id in state.quests.active) { const d = QUEST_DEFS[id], a = state.quests.active[id]; if (d && d.objectives.some(o => o.type === 'gather' && o.target === n.type && (a.progress[o.id] || 0) < o.required)) return true; }
  return false;
}
export function nodeAccess(n) {
  const m = MATS[n.mat]; if (!m) return null;
  if (n.questOnly && !nodeQuestOpen(n)) return null;   // v0.19: town nodes only exist for the quest that needs them
  if (state.prof.id === m.prof) return state.prof.skill >= m.skill ? 'yes' : nodeQuestOpen(n) ? 'quest' : 'low';
  return nodeQuestOpen(n) ? 'quest' : null;
}
// crafting happens next to your trainer
// every profession has a trainer in Ironhearth, Thornmere Crossing and Brasshollow; trainerNpc() gives the one nearest you (or Ironhearth's)
export const trainerNpc = profId => { const p = getPlayer(), list = PROFS[profId].trainers.map(id => QUEST_GIVERS.find(n => n.id === id)).filter(Boolean);
  const here = p && list.filter(t => t.map === state.mapId).sort((a, b) => dist(p, a) - dist(p, b))[0]; return here || list[0]; };
export const trainerDist = profId => { const t = trainerNpc(profId), p = getPlayer(); return t && p && t.map === state.mapId ? dist(p, t) : Infinity; };
export const nearTrainer = (profId = state.prof.id) => !!profId && trainerDist(profId) < 130;
export let profView = { sel: null, pick: null, trainerOf: null };
export function openProfession(trainerProf = null) { profView = { sel: null, pick: null, trainerOf: trainerProf }; state.profArmed = null; openModal('profModal'); }
export function chooseProf(id) {
  if (!nearTrainer(id)) { showToast(`Learn ${PROFS[id].name} from its trainer in ${TRAINER_TOWNS}.`); return; }
  if (state.prof.id && state.prof.id !== id && state.profArmed !== id) { state.profArmed = id; renderProfModal(); return; }
  state.prof = { id, skill: 1, tier: 0 }; state.profArmed = null; Sfx.play('learn'); levelBeam(getPlayer(), true);
  showToast(`${PROFS[id].icon} You've learned ${PROFS[id].name} (Novice, skill 1/25). Your gathering spots now glow in the world and show as dots on the minimap.`);
  G.questVersion++; saveGame(false); renderProfModal();
}
export function trainProfTier() {
  const pr = state.prof, next = PROF_TIERS[pr.tier + 1]; if (!pr.id || !next) return;
  if (!nearTrainer()) { showToast(`Train with a ${PROFS[pr.id].name} trainer (${TRAINER_TOWNS}).`); return; }
  if (state.level < next.lv) { showToast(`${next.name} needs character level ${next.lv}.`); Sfx.play('ui_error'); return; }
  if (state.gold < next.cost) { showToast(`${next.name} costs ${next.cost}g.`); Sfx.play('ui_error'); return; }
  state.gold -= next.cost; pr.tier++; Sfx.play('learn'); levelBeam(getPlayer(), true);
  showToast(`${PROFS[pr.id].icon} ${next.name} ${PROFS[pr.id].name}: skill cap now ${next.cap}, new recipes unlocked.`);
  G.questVersion++; saveGame(false); renderProfModal();
}
export const recipeKnown = r => r.prof === state.prof.id && r.skill <= profCap();
export const canAfford = r => Object.entries(r.mats).every(([k, n]) => haveMat(k) >= n);
export function spendMats(r) { for (const [k, n] of Object.entries(r.mats)) { if (k === 'dust') state.dust -= n; else state.mats[k] -= n; } }
export function craftTargets(r) {   // items you could temper/enchant: your equipped gear first, then the bag
  const p = getPlayer(), out = [];
  const ok = it => it && it.slot !== 'junk' && it.slot !== 'use' && (r.target === 'temper1' ? !it.temper : r.target === 'temper2' ? it.temper === 1 : r.target === 'temper3' ? it.temper === 2 : ENCHANTS[r.ench].slot === it.slot && it.ench !== r.ench);
  ['weapon', 'armor', 'boots', 'ring'].forEach(sl => { const it = p.equipment[sl]; if (ok(it)) out.push({ key: 'eq:' + sl, it, where: 'Equipped' }); });
  state.bag.forEach(it => { if (ok(it)) out.push({ key: it.uid, it, where: 'Bag' }); });
  return out;
}
export function craftRecipe(id, arg) {
  const r = RECIPES.find(x => x.id === id); if (!r) return;
  if (!recipeKnown(r)) return;
  if (!nearTrainer()) { showToast(`Craft next to a ${PROFS[r.prof].name} trainer (${TRAINER_TOWNS}).`); Sfx.play('ui_error'); return; }
  if (!canAfford(r)) { showToast('Not enough materials.'); Sfx.play('ui_error'); return; }
  let made = r.name;
  if (r.target === 'class') {
    if (!arg) { profView.pick = r.id; renderProfModal(); return; }
    const fg = FORGED[r.forge || 'ironbound'], [nm, type] = fg.names[arg]; const it = craftItem(arg, 'weapon', 'rare', fg.level, nm); it.type = type; made = nm;
  } else if (r.target) {
    if (!arg) { profView.pick = r.id; renderProfModal(); return; }
    const p = getPlayer(), it = arg.startsWith('eq:') ? p.equipment[arg.slice(3)] : state.bag.find(i => i.uid === arg);
    if (!it || !craftTargets(r).some(t => t.it === it)) return;
    if (r.target === 'temper1') it.temper = 1; else if (r.target === 'temper2') it.temper = 2; else if (r.target === 'temper3') it.temper = 3;
    else { const had = it.ench && ENCHANTS[it.ench] ? ENCHANTS[it.ench].name : null; it.ench = r.ench; if (had) made += ` (replaced ${had})`; }
    made += ` → ${it.name}`;
  } else r.make();
  spendMats(r); profSkillUp(r.skill); profView.pick = null;
  Sfx.play('upgrade'); burst(getPlayer().x, getPlayer().y - 20, PROFS[r.prof].color, 14, { speed: 120 });
  showToast(`${PROFS[r.prof].icon} Crafted ${made}`);
  recalcPartyMaxStats(false); refreshBagBadge(); saveGame(false); renderProfModal();
}
export function renderProfModal() {
  const body = document.getElementById('profBody'); if (!body || document.getElementById('profModal').classList.contains('hidden')) return;
  const pr = state.prof, p = getPlayer();
  const trainerHere = Object.keys(PROFS).filter(k => nearTrainer(k)).sort((a, b) => trainerDist(a) - trainerDist(b))[0] || null;
  const card = id => {
    const P = PROFS[id], t = trainerNpc(id), mine = pr.id === id, here = trainerHere === id, armed = state.profArmed === id;
    const btn = mine ? '<span class="chip bg-emerald-900/80 text-emerald-200">Your profession</span>'
      : here ? `<button onclick="chooseProf('${id}')" class="px-3 py-1.5 rounded-lg font-extrabold text-xs ${armed ? 'bg-rose-600 text-white' : 'bg-amber-500 text-slate-950'}">${armed ? `Yes: drop ${PROFS[pr.id].name} ${pr.skill}, start ${P.name} at 1` : pr.id ? `Switch to ${P.name}` : `Learn ${P.name}`}</button>`
      : `<span class="text-[10px] text-slate-400">Learn from ${t.map === state.mapId ? t.name : `a ${P.name} trainer: ${TRAINER_TOWNS}`}</span>`;
    return `<div class="rounded-xl border p-2.5 space-y-1" style="border-color:${P.color}66;background:rgba(15,23,42,.75)"><div class="flex items-center justify-between gap-2"><b class="text-sm" style="color:${P.color}">${P.icon} ${P.name} → ${P.craft}</b>${btn}</div><div class="text-[11px] text-slate-300">${P.blurb}</div></div>`;
  };
  if (!pr.id) {
    body.innerHTML = `<div class="text-xs text-slate-300">Pick one profession. You'll only see and gather its nodes, and craft next to its trainer. You can switch later, but you start the new one from skill 1.</div>
      <div class="space-y-2">${Object.keys(PROFS).map(card).join('')}</div>`;
    return;
  }
  const P = PROFS[pr.id], cap = profCap(), tier = PROF_TIERS[pr.tier], next = PROF_TIERS[pr.tier + 1], atMine = trainerHere === pr.id;
  const trainBtn = next ? (atMine ? `<button onclick="trainProfTier()" ${state.level < next.lv || state.gold < next.cost ? 'disabled' : ''} class="px-2.5 py-1 rounded-lg text-[11px] font-extrabold ${state.level < next.lv || state.gold < next.cost ? 'bg-slate-800 text-slate-500' : 'bg-amber-500 text-slate-950'}">Train ${next.name} (Lv ${next.lv}, ${next.cost}g)</button>`
    : `<span class="text-[10px] text-slate-400">Next: ${next.name} at Lv ${next.lv} (${next.cost}g) from any ${P.name} trainer</span>`) : '<span class="text-[10px] text-emerald-300">Artisan: fully trained</span>';
  const buffs = [state.elixir && state.elixir.until > state.playTime ? `${BUFFS[state.elixir.id].name} ${fmtTime(state.elixir.until - state.playTime)}` : '', state.ward && state.ward.until > state.playTime ? `Hearth Ward ${fmtTime(state.ward.until - state.playTime)}` : '', state.food && state.food.until > state.playTime ? `${state.food.id === 'ale' ? 'Strong Ale' : 'Hearty Stew'} ${fmtTime(state.food.until - state.playTime)}` : '', state.blessing && state.blessing.until > state.playTime ? `Blessing (${state.blessing.id}) ${fmtTime(state.blessing.until - state.playTime)}` : '', state.kits ? `🩹 Field Kits ×${state.kits}` : ''].filter(Boolean);
  const pouch = Object.keys(MATS).filter(k => state.mats[k]).map(k => `<span class="chip bg-slate-800 text-slate-200">${MATS[k].icon} ${MATS[k].name} ×${state.mats[k]}</span>`).join('') || '<span class="text-[11px] text-slate-500">No materials yet.</span>';
  const list = RECIPES.filter(r => r.prof === pr.id);
  if (!profView.sel || !list.some(r => r.id === profView.sel)) profView.sel = (list.find(r => recipeKnown(r) && canAfford(r)) || list[0]).id;
  const rows = list.map(r => {
    const known = recipeKnown(r), afford = known && canAfford(r);
    return `<button onclick="profSelect('${r.id}')" class="prof-row ${profView.sel === r.id ? 'sel' : ''} ${known ? '' : 'dim'}"><span class="truncate" style="color:${known ? skillColor(pr.skill, r.skill) : '#64748b'}">${r.name}</span><span class="text-[10px] font-mono ${afford ? 'text-emerald-300' : 'text-slate-500'}">${known ? (afford ? 'ready' : r.skill) : PROF_TIERS.find(t => t.cap >= r.skill).name}</span></button>`;
  }).join('');
  const r = list.find(x => x.id === profView.sel), known = recipeKnown(r);
  const matsHtml = Object.entries(r.mats).map(([k, n]) => `<div class="flex justify-between text-[11px] ${haveMat(k) >= n ? 'text-slate-200' : 'text-rose-300'}"><span>${matLabel(k)}</span><span class="font-mono">${haveMat(k)}/${n}</span></div>`).join('');
  let pick = '';
  if (profView.pick === r.id && r.target === 'class') pick = `<div class="grid grid-cols-3 gap-1.5">${Object.keys(IRONBOUND).map(c => `<button onclick="craftRecipe('${r.id}', '${c}')" class="py-1.5 rounded-lg bg-slate-800 border border-slate-600 text-[11px] font-bold" style="color:${CLASS_DEFS[c].color}">${CLASS_DEFS[c].name}</button>`).join('')}</div>`;
  else if (profView.pick === r.id) {
    const ts = craftTargets(r);
    pick = ts.length ? `<div class="space-y-1 max-h-40 overflow-y-auto">${ts.map(t => `<button onclick="craftRecipe('${r.id}', '${t.key}')" class="w-full text-left px-2 py-1.5 rounded-lg bg-slate-800 border border-slate-600 text-[11px]"><b style="color:${RARITY_COLOR[t.it.rarity]}">${t.it.name}</b> <span class="text-slate-400">· ${t.where}${modsLabel(t.it) ? ' · ' + modsLabel(t.it) : ''}</span></button>`).join('')}</div>`
      : `<div class="text-[11px] text-slate-400">Nothing to use this on. ${r.target === 'temper2' ? 'Temper II needs a piece that already has Temper I.' : r.target === 'temper3' ? 'Temper III needs a piece that already has Temper II.' : r.ench ? `Needs a ${ENCHANTS[r.ench].slot}.` : 'Every piece is already tempered.'}</div>`;
  }
  const canCraft = known && atMine && canAfford(r);
  body.innerHTML = `
    <div class="flex flex-wrap items-center gap-2 justify-between">
      <div><b class="text-sm" style="color:${P.color}">${P.icon} ${P.name} → ${P.craft}</b> <span class="text-[11px] text-slate-400">${tier.name}</span></div>${trainBtn}</div>
    <div class="h-2 rounded bg-slate-800 overflow-hidden"><div class="h-full" style="width:${pr.skill}%;background:${P.color}"></div></div>
    <div class="flex justify-between text-[10px] text-slate-400 -mt-1"><span>Skill ${pr.skill} / ${cap}</span><span>${atMine ? '⚒ At your trainer: you can craft here' : `⚒ Craft next to a ${P.name} trainer (${TRAINER_TOWNS})`}</span></div>
    <div class="prof-cols">
      <div class="space-y-1 overflow-y-auto">${rows}</div>
      <div class="rounded-xl bg-slate-900/70 border border-slate-700 p-2.5 space-y-1.5 flex flex-col">
        <b class="text-[13px]" style="color:${known ? skillColor(pr.skill, r.skill) : '#94a3b8'}">${r.name}</b>
        <div class="text-[11px] text-slate-300">${r.desc}</div>
        <div class="text-[10px] text-slate-500">Needs skill ${r.skill}${known ? '' : ` · unlocks with ${PROF_TIERS.find(t => t.cap >= r.skill).name}`}</div>
        <div class="space-y-0.5">${matsHtml}</div>
        ${pick}
        <button onclick="craftRecipe('${r.id}')" ${canCraft ? '' : 'disabled'} class="mt-auto py-2 rounded-xl font-extrabold text-xs ${canCraft ? 'bg-emerald-700 hover:bg-emerald-600 text-white' : 'bg-slate-800 text-slate-500'}">${!known ? 'Not learned yet' : !atMine ? 'Craft at your trainer' : !canAfford(r) ? 'Missing materials' : r.target ? (profView.pick === r.id ? 'Pick one above' : 'Craft… (pick a target)') : 'Craft'}</button>
      </div>
    </div>
    <div class="flex flex-wrap gap-1">${pouch}</div>
    ${buffs.length ? `<div class="text-[11px] text-sky-200">Active: ${buffs.join(' · ')}</div>` : ''}
    ${trainerHere && trainerHere !== pr.id ? `<div class="pt-1 border-t border-slate-800">${card(trainerHere)}</div>` : ''}`;
}
export function profSelect(id) { profView.sel = id; profView.pick = null; renderProfModal(); }
// Essence: salvaging gear (and Prest's Charged Draw-Cells) also yields motes and shards
export function essenceFromSalvage(it) {
  if (state.prof.id !== 'essence') return '';
  const sk = state.prof.skill, got = {};
  const add = (k, n) => { if (n > 0) { addMat(k, n); got[k] = (got[k] || 0) + n; } };
  if (it.slot === 'junk') { if (it.name === 'Charged Draw-Cell') { add(sk >= 50 ? 'vale' : 'glow', 2); profSkillUp(45); } }
  else if (it.rarity === 'epic') { add(sk >= 75 ? 'hearthglass' : 'vale', 2); if (sk >= 85) add('forgemote', 1); profSkillUp(70); }
  else if (it.rarity === 'rare') { add(sk >= 50 ? 'vale' : sk >= 25 ? 'glow' : 'ember', 2); if (sk >= 75 && Math.random() < 0.5) add('hearthglass', 1); profSkillUp(sk >= 50 ? 50 : 25); }
  else if (it.rarity === 'uncommon') { add(sk >= 25 ? 'glow' : 'ember', 1); profSkillUp(sk >= 25 ? 25 : 1); }
  else add('ember', 1);
  return Object.entries(got).map(([k, n]) => ` +${n} ${MATS[k].name}`).join(',');
}
