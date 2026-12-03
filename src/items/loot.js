// Project Ironhearth · items/loot.js: Items: gear generation, names, junk and potions.
import * as Sfx from '../sfx.js';
import { state } from '../core/state.js';
import { ALL_CLASSES, CLASS_DEFS } from '../data/classes.js';
import { getPlayer, showToast } from '../core/helpers.js';
import { rnd } from '../party/party.js';
import { saveGame } from '../core/game.js';
import { healAlly } from '../combat/combat.js';

// ==================== LOOT & GEAR (armor types, class weapons, junk, selling) ====================
export const ARMOR_TYPE = { vanguard: 'Plate', arcanist: 'Cloth', mender: 'Leather', ranger: 'Leather', con: 'Leather' };
export const WEAPON_TYPES = { vanguard: ['Sword', 'Axe', 'Warhammer'], arcanist: ['Staff', 'Wand', 'Orb'], mender: ['Mace', 'Censer', 'Scepter'], ranger: ['Bow', 'Longbow', 'Recurve'], con: ['Daggers', 'Knives', 'Stilettos'] };
export const WEAPON_POW = { arcanist: 1.12, ranger: 1.06, con: 1.08 };
export const GEAR_NAMES = {
  vanguard: { Sword: ['Longsword', 'Bastion Blade', 'Gate-Warden Sword'], Axe: ['Bearded Axe', 'Cleaver', 'Timber Axe'], Warhammer: ['Warhammer', 'Shaft Maul', 'Anvil Hammer'],
              armor: ['Breastplate', 'Plate Hauberk', 'Bulwark Cuirass'], boots: ['Sabatons', 'Plated Greaves', 'Ironshod Boots'] },
  arcanist: { Staff: ['Hearth Staff', 'Runestaff', 'Ashwood Staff'], Wand: ['Waystone Wand', 'Ember Wand', 'Copper Wand'], Orb: ['Ember Orb', 'Lamplight Orb', 'Cell Lantern'],
              armor: ['Lamplight Robes', 'Spellweave Robe', 'Silk Vestments'], boots: ['Runed Slippers', 'Cloth Sandals', 'Ashwalker Slippers'] },
  mender:   { Mace: ['Sunforged Mace', 'Shrine Mace', 'Pilgrim Mace'], Censer: ['Dawn Censer', 'Hearth Censer', 'Smoke Censer'], Scepter: ['Shrine Scepter', 'Dawn Scepter', 'Bloom Scepter'],
              armor: ['Wolfhide Jerkin', 'Pilgrim’s Tunic', 'Leather Brigandine'], boots: ['Timberline Treads', 'Traveler Boots', 'Mossstep Boots'] },
  ranger:   { Bow: ['Hunting Bow', 'Yew Bow', 'Warden Bow'], Longbow: ['Longbow', 'Ashwood Longbow', 'Ridgeline Longbow'], Recurve: ['Recurve Bow', 'Horn Recurve', 'Hearthwood Recurve'],
              armor: ['Warden Leathers', 'Hooded Brigandine', 'Mossweave Jerkin'], boots: ['Warden Treads', 'Trailstalker Boots', 'Soft Hide Boots'] },
  con:      { Daggers: ['Twin Daggers', 'Alley Daggers', 'Coin-Cutters'], Knives: ['Paired Knives', 'Quiet Knives', 'Lamp-Black Knives'], Stilettos: ['Stilettos', 'Needle Pair', 'Rooftop Stilettos'],
              armor: ['Night Leathers', 'Pickpocket’s Coat', 'Shadow Jerkin'], boots: ['Softsoles', 'Cat-Step Boots', 'Rooftop Boots'] },
  ring: ['Copper Band', 'Signet of Vigor', 'Cinderloop Ring', 'Ember Loop', 'Waystone Ring']
};
export const RARITY_ORDER = { poor: 0, common: 1, uncommon: 2, rare: 3, epic: 4 };
export const RARITY_COLOR = { poor: '#9ca3af', common: '#f8fafc', uncommon: '#4ade80', rare: '#38bdf8', epic: '#c084fc' };
export const SUFFIXES = [{ n: ' of the Bear', hp: 1.25, pw: 0.85 }, { n: ' of the Eagle', hp: 0.8, pw: 1.2 }, { n: ' of the Wolf', hp: 1.05, pw: 1.05 }];
export const JUNK = { ashgoat: ['Ash-Grey Hide', 'Goat Horn'], vulture: ['Cinder-Black Feather', 'Hooked Beak'], crawler: ['Silvered Carapace', 'Crawler Leg'], briarwolf: ['Burr-Matted Pelt', 'Thorn-Snagged Fang'], thornling: ['Rotted Wheat-Head', 'Walking Stalk'], warden: ['Meridian Warden Badge', 'Spent Baton Cell'], hollow: ['Hollowforged Rivet', 'Dim Labor Cell'],
  plaugist: ['Scavenged Scrap', 'Sealed Jar of Growth'], mireboar: ['Mire-Caked Bristle', 'Greened Tusk'], wolf: ['Matted Wolf Pelt', 'Chipped Wolf Fang'], grimfang: ['Fallow-Stained Pelt'], boar: ['Coarse Boar Bristle', 'Cracked Tusk'], bramble: ['Thorny Hide', 'Briar-Snagged Tusk'],
  surveyor: ['Smudged Survey Chart', 'Meridian Grid Badge'], slagborn: ['Cooled Slag Chunk', 'Bent Pick Head'], shaftguard: ['Foreman’s Guard Badge', 'Cooled Slag Chunk'], rat: ['Rat Tail', 'Gnawed Rail Ticket'], saboteur: ['Blasting Cap', 'Fuse Coil'],
  stoker: ['Clinker Lump', 'Scorched Firebox Grate'], celltech: ['Cracked Cell Gauge', 'Meridian Work Order'],
  cragram: ['Coarse Ram Fleece', 'Chipped Ram Horn'], foreguard: ["Foreman's Lamp Wick", 'Deepvein Duty Tag'], tallyman: ['Blotted Tally Sheet', 'Bent Pince-Nez'],
  smelter: ['Cooled Slag Bead', 'Cracked Ladle Lip'], slaghound: ['Scorched Fang', 'Clinker-Matted Hide'], husk: ['Verdigris Plate', 'Firstforged Rivet'],
  stalker: ['Spotted Greyspine Pelt', 'Stalker Claw'], crane: ['Tallymaster’s Seal'], scrapking: ['Crown of Rebar'], whitemane: ['Frost-White Mane'] };

export const itemClasses = it => it.slot === 'junk' ? [] : (it.classes || null);   // null = anyone (rings & pre-0.7 items)
export const canEquip = (it, cls) => { if (it.slot === 'junk' || it.slot === 'use') return false; const c = itemClasses(it); return !c || c.includes(cls); };
export const CLASS_WEIGHT = { vanguard: [1.6, 0.34], arcanist: [2.4, 0.16], mender: [2.2, 0.2], ranger: [2.3, 0.2], con: [2.3, 0.2] };
export const itemScore = (it, cls) => { if (!it) return 0; const w = CLASS_WEIGHT[cls] || [2, 0.25], k = 1 + 0.08 * (it.temper || 0); return (it.power || 0) * k * w[0] + (it.hp || 0) * k * w[1]; };
export function upgradeDelta(it) { const p = getPlayer(); if (!p || !canEquip(it, p.cls)) return null; return Math.round(itemScore(it, p.cls) - itemScore(p.equipment[it.slot], p.cls)); }
export function sellValue(it) { if (it.slot === 'junk' || it.slot === 'use') return it.value || 2; return Math.max(1, Math.round((3 + (it.level || 1) * 2) * ([1, 1, 2, 4, 8][RARITY_ORDER[it.rarity] ?? 1]))); }
export function itemTypeLabel(it) {
  if (it.slot === 'junk') return 'Junk · sell to a vendor';
  if (it.slot === 'use') return 'Consumable · use from the bag';
  if (it.slot === 'ring') return 'Ring · any class';
  const c = itemClasses(it); if (!c) return (it.slot === 'weapon' ? 'Weapon' : it.slot === 'boots' ? 'Boots' : 'Chest') + ' · any class';
  return `${it.type || ARMOR_TYPE[c[0]]} ${it.slot === 'boots' ? 'Boots' : it.slot === 'armor' ? 'Chest' : ''} · ${c.map(k => CLASS_DEFS[k].name).join('/')}`.replace('  ', ' ');
}

export const GEAR_NOUN = { ranger: { weapon: ['Longbow', 'Recurve', 'Hunting Bow'], armor: ['Leathers', 'Brigandine', 'Jerkin'], boots: ['Treads', 'Trail Boots', 'Striders'] },
  con: { weapon: ['Knives', 'Stilettos', 'Daggers'], armor: ['Coat', 'Night Leathers', 'Jerkin'], boots: ['Softsoles', 'Cat-Steps', 'Quiet Boots'] } };
export function gearName(names, cls, slot) {
  if (!names) return undefined; if (names[cls]) return names[cls];
  const base = names.vanguard, nouns = GEAR_NOUN[cls] && GEAR_NOUN[cls][slot]; if (!base || !nouns) return undefined;
  const words = base.split(' '), stem = words.length > 1 ? words.slice(0, -1).join(' ') : base;
  let h = 0; for (const ch of base) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return stem + ' ' + nouns[h % nouns.length];
}
export function makeItem(cls, slot, rarity, level, nameOverride) {
  const mult = rarity === 'epic' ? 2.1 : rarity === 'rare' ? 1.55 : rarity === 'uncommon' ? 1.25 : 1.0;
  let power, hp, type = null, base;
  if (slot === 'ring') { power = (2 + level) * mult; hp = (8 + 5 * level) * mult; base = rnd(GEAR_NAMES.ring); cls = null; }
  else if (slot === 'weapon') {
    type = rnd(WEAPON_TYPES[cls]); base = rnd(GEAR_NAMES[cls][type]);
    power = (5 + level * 2.5) * mult * (WEAPON_POW[cls] || 1); hp = cls === 'vanguard' ? (2 + level * 2) * mult : 0;
  } else {
    type = ARMOR_TYPE[cls]; base = rnd(GEAR_NAMES[cls][slot]);
    const k = slot === 'boots' ? 0.6 : 1;
    if (type === 'Plate')   { hp = (18 + 11 * level) * mult * k; power = (1 + 0.7 * level) * mult * k; }
    else if (type === 'Cloth') { hp = (10 + 7 * level) * mult * k; power = (3 + 1.3 * level) * mult * k; }
    else { hp = (14 + 9 * level) * mult * k; power = (2 + 1.0 * level) * mult * k; }
  }
  let suffix = '';
  if (RARITY_ORDER[rarity] >= 2 && Math.random() < 0.5) { const sf = rnd(SUFFIXES); suffix = sf.n; hp *= sf.hp; power *= sf.pw; }
  const prefix = rarity === 'epic' ? 'Mythic ' : rarity === 'rare' ? 'Gleaming ' : rarity === 'uncommon' ? 'Sturdy ' : 'Worn ';
  return {
    uid: 'itm_' + Date.now() + '_' + Math.floor(Math.random() * 99999),
    name: nameOverride || (prefix + base + suffix), slot, rarity, level, type,
    classes: cls ? [cls] : null,
    power: Math.round(power), hp: Math.round(hp)
  };
}

export function generateLoot(level, minRarity = 'common') {
  const roll = Math.random();
  let rarity = 'common';
  if (minRarity === 'rare') rarity = roll < 0.35 ? 'epic' : 'rare';
  else if (minRarity === 'uncommon') rarity = roll < 0.15 ? 'epic' : roll < 0.55 ? 'rare' : 'uncommon';
  else if (minRarity === 'elite') rarity = roll < 0.05 ? 'epic' : roll < 0.40 ? 'rare' : 'uncommon';   // v0.25.1 a rare (named) enemy
  else if (minRarity === 'world') rarity = roll < 0.04 ? 'rare' : roll < 0.28 ? 'uncommon' : 'common';   // v0.25.1 a normal enemy: no purples
  else rarity = roll < 0.04 ? 'epic' : roll < 0.16 ? 'rare' : roll < 0.45 ? 'uncommon' : 'common';
  const slot = rnd(['weapon', 'armor', 'boots', 'ring']);
  // smart loot: about 60% of class gear rolls for your class, the rest is for others (sell or salvage it)
  const cls = Math.random() < 0.6 ? getPlayer().cls : rnd(ALL_CLASSES);
  return makeItem(cls, slot, rarity, level);
}
export function questItem(slot, rarity, level, power, hp, names) {
  const cls = typeof names === 'string' ? null : getPlayer().cls;
  const it = makeItem(cls || 'vanguard', slot, rarity, level, typeof names === 'string' ? names : gearName(names, cls, slot));
  it.power = power; it.hp = hp; it.uid = 'q_' + Date.now() + '_' + Math.floor(Math.random() * 999);
  if (!cls) it.classes = null;
  return it;
}
export function generateJunk(enemy) {
  const names = JUNK[enemy.kind] || ['Tattered Scrap'];
  return { uid: 'jnk_' + Date.now() + '_' + Math.floor(Math.random() * 99999), name: rnd(names), slot: 'junk', rarity: 'poor', level: enemy.level, value: Math.round(2 + enemy.level * 1.5), power: 0, hp: 0 };
}

export function useHealthPotion() {
  const p = getPlayer();
  if (state.potions <= 0) { showToast('🧪 Out of Health Potions!'); return; }
  if (state.potionCd > 0 || p.hp <= 0) return;
  state.potions--; state.potionCd = 15.0; Sfx.play('potion');
  state.party.forEach(m => { if (m.hp > 0) healAlly(p, m, m.maxHp * 0.42); });
  showToast('🧪 Drank Health Potion! Party Restored.');
  saveGame(false);
}
