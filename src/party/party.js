// Project Ironhearth · party/party.js: Party members and hires, trainer skills, talent effects, race passives and member stats.
import { talentPointsAt, spentPoints, computeFx, autoPicks, TREES, treeOf } from '../talents.js';
import { raceOf } from '../races.js';
import { G } from '../core/g.js';
import { state } from '../core/state.js';
import { CLASS_DEFS } from '../data/classes.js';
import { ARMOR_TYPE, WEAPON_POW, sellValue } from '../items/loot.js';
import { getPlayer } from '../core/helpers.js';
import { townEdge } from './reputation.js';
import { blessOn, buffOn, foodOn, gearEnch, itemStats } from '../items/professions.js';

// ==================== INIT, SPAWNING, SAVE & LOAD ====================
// ==================== PARTY: YOUR MAIN + HIRED ADVENTURERS ====================
// m.id is unique ('main' or 'h_xxxx'); m.cls is the class key into CLASS_DEFS.
export const MAX_PARTY = 5;
export const TIERS = {
  green:    { name: 'Green',     color: '#4ade80', share: 0.08, fee: 10,  lvOff: -1, mult: 0.74, weight: 34 },
  seasoned: { name: 'Seasoned',  color: '#38bdf8', share: 0.14, fee: 30,  lvOff: 0,  mult: 0.88, weight: 36 },
  veteran:  { name: 'Veteran',   color: '#c084fc', share: 0.20, fee: 75,  lvOff: 0,  mult: 1.00, weight: 20 },
  elite:    { name: 'Elite',     color: '#f59e0b', share: 0.28, fee: 150, lvOff: 0,  mult: 1.14, weight: 10 },
  wayfarer: { name: 'Wayfarer',  color: '#2dd4bf', share: 0.28, fee: 0,   lvOff: 0,  mult: 0.95, weight: 0 },   // v0.15: free, takes an Elite's cut
  loyal:    { name: 'Companion', color: '#94a3b8', share: 0,    fee: 0,   lvOff: 0,  mult: 1.00, weight: 0 },
  alt:      { name: 'Your Character', color: '#fbbf24', share: 0, fee: 0, lvOff: 0,  mult: 1.00, weight: 0 }
};
export const HIRE_NAMES = ['Aldric', 'Brenna', 'Corvin', 'Dara', 'Edda', 'Fenn', 'Garrick', 'Hale', 'Isolde', 'Joren', 'Kaela', 'Lorne', 'Maren', 'Nolan', 'Orla', 'Pell',
  'Quill', 'Rowan', 'Sable', 'Tobin', 'Ula', 'Vance', 'Wren', 'Yara', 'Bram', 'Cyra', 'Dunstan', 'Elsbeth', 'Fitch', 'Greta', 'Hollin', 'Ivo', 'Jessa', 'Kell', 'Lio', 'Mott', 'Nessa', 'Osric', 'Petra', 'Rook', 'Sten', 'Tamsin', 'Vela', 'Wyn'];
export const HIRE_EPITHETS = ['the Steady', 'Ironjaw', 'of Greyspine', 'Quickhand', 'the Lamplit', 'Ashborn', 'Cinderwise', 'the Patient', 'Brightbough', 'Two-Coins', 'the Unbowed', 'Hearthsworn'];
export const rnd = a => a[Math.floor(Math.random() * a.length)];

export function createMember(cls, x, y, extra = {}) {
  const def = CLASS_DEFS[cls];
  return {
    id: 'main', cls, name: def.name, role: def.role,
    x, y, hp: def.baseHp, maxHp: def.baseHp,
    res: def.resName === 'Rage' ? 0 : def.maxRes, maxRes: def.maxRes,
    cooldowns: [0, 0, 0, 0, 0, 0], autoTimer: 0,
    buffs: { shout: 0, aegis: 0, renew: 0, shield: 0, rampage: 0 }, spec: null,
    equipment: { weapon: null, armor: null, boots: null, ring: null },
    facing: 1, animPhase: Math.random() * 4,
    tier: null, level: 1, xp: 0, hpMul: 1, powMul: 1, share: 0, earned: 0, isAlt: false, altId: null, look: null,
    ...extra
  };
}
// ==================== ABILITIES (trainer) & TALENTS ====================
// Hotbar slot -> level it becomes trainable. Two abilities at Lv 1 so every class can solo; the interrupt is a Lv 1 skill too (v0.27.2).
// v0.25: abilities spread over 1–20 (were all in by Lv 8). Order per class: the core attack first, the interrupt around 4–7, the big cooldown at 15.
export const SKILL_UNLOCK = { vanguard: [1, 7, 15, 2, 1, 11], arcanist: [1, 7, 2, 11, 1, 15], mender: [1, 2, 1, 11, 1, 15], ranger: [1, 2, 4, 11, 1, 15], con: [1, 1, 2, 11, 1, 15] };   // v0.27.2 slot 5 (the interrupt) is known from Lv 1: the rail yard's saboteur needs it; Mender's Renew is Lv 2 so Brennick has something to teach (hg3_counter)
export const RANK_LEVELS = [8, 13, 18, 24, 28, 32];   // v0.25 (was 12/16/20); v0.27 ranks V-VII at 24/28/32   // Rank 2..7 (each +20% effect)
export const maxRankAt = lv => 1 + RANK_LEVELS.filter(r => r <= lv).length;
export const trainCost = lv => Math.max(1, Math.round(4 * lv * lv));   // v0.25.1 (was 1.5·lv²)
export function skillRank(m, i) {
  if (m.id === 'main') return state.known[i] || 0;
  return SKILL_UNLOCK[m.cls][i] <= memberLevel(m) ? maxRankAt(memberLevel(m)) : 0;
}
export const feeOf = c => Math.max(1, Math.round(c * (1 - townEdge())));   // v0.23.1: standing with the town lowers fees
// What the trainer can teach the main right now: [{ slot, rank, cost }]
export function trainable() {
  const p = getPlayer(), out = []; if (!p) return out;
  CLASS_DEFS[p.cls].skills.forEach((sk, i) => {
    const have = state.known[i] || 0, unlock = SKILL_UNLOCK[p.cls][i];
    if (!have && unlock <= state.level) out.push({ slot: i, rank: 1, cost: feeOf(trainCost(unlock)) });
    else if (have && have < maxRankAt(state.level)) out.push({ slot: i, rank: have + 1, cost: feeOf(trainCost(RANK_LEVELS[have - 1])) });
  });
  return out;
}
export function levelUpNews(lv) {
  const p = getPlayer(), bits = [];
  CLASS_DEFS[p.cls].skills.forEach((sk, i) => { if (SKILL_UNLOCK[p.cls][i] === lv) bits.push(sk.name); });
  if (RANK_LEVELS.includes(lv)) bits.push('new ranks');
  let msg = bits.length ? `📘 Visit a trainer: ${bits.join(', ')}.` : '';
  if (lv >= 5 && (lv <= 20 || lv % 2 === 0)) msg += ` ✨ Talent point ready (N).`;
  return msg.trim();
}
export function talentPointsFree() { return talentPointsAt(state.level) - spentPoints(state.talents); }
G.talentVer = 0;
export function getFx(m) {
  const key = memberLevel(m) + '|' + (m.id === 'main' ? 't' + G.talentVer : m.spec);
  if (m._fxk !== key) {
    m._fxk = key;
    m._fx = computeFx(m.cls, m.id === 'main' ? state.talents : autoPicks(m.cls, m.spec || TREES[m.cls][0].id, talentPointsAt(memberLevel(m))));
  }
  return m._fx;
}
export const fx = (m, k) => (m && !m.isPet && getFx(m)[k]) || 0;
export const partyAura = k => state.party.reduce((a, p) => a + fx(p, k), 0);
export const specName = m => { const t = treeOf(m.cls, m.spec); return t ? t.name : ''; };
export const hirelings = () => state.party.filter(m => m.id !== 'main');
export const memberLevel = m => m.id === 'main' ? state.level : m.level;
// v0.15: however many cuts you carry, you always keep at least 40% (CUT_CAP is the most the party can take)
export const CUT_CAP = 0.6;
export const partyShareRaw = () => hirelings().reduce((a, m) => a + (m.share || 0), 0);
export const partyShare = () => Math.min(CUT_CAP, partyShareRaw());
export const hasGear = m => !!(m.equipment && (m.equipment.weapon || m.equipment.armor || m.equipment.boots || m.equipment.ring));

// A hire's built-in gear = the average uncommon set (one level below) for their class, so every class keeps pace with you
export function hireKit(cls, lv) {
  const L = Math.max(1, lv - 1), u = 1.25, type = ARMOR_TYPE[cls];
  let power = (5 + L * 2.5) * u * (WEAPON_POW[cls] || 1) + (2 + L) * u, hp = (cls === 'vanguard' ? (2 + L * 2) * u : 0) + (8 + 5 * L) * u;
  const arm = type === 'Plate' ? [18 + 11 * L, 1 + 0.7 * L] : type === 'Cloth' ? [10 + 7 * L, 3 + 1.3 * L] : [14 + 9 * L, 2 + L];
  hp += arm[0] * u * 1.6; power += arm[1] * u * 1.6;   // armour + boots (0.6)
  return { power, hp };
}
export const HIRE_POW = { vanguard: 1.05, arcanist: 0.95, mender: 1, ranger: 0.75, con: 0.88 }, HIRE_HP = { vanguard: 0.92, arcanist: 1, mender: 1, ranger: 1, con: 1 };   // per-class fine tuning of hire damage (AI rotation differs from yours)
// v0.23.0 race passives: Human +5% gold (you), Dwarf +5% health, Tech Elf +3% power, Hajat +10% when selling (you),
// Firstforged −5% damage taken; Dwarf / Elf / Hajat gather a little extra ore / essence / herbs (RACE_GATHER)
export const RACE_GATHER = { dwarf: 'mining', elf: 'essence', hajat: 'herbalism' }, RACE_GATHER_CH = 0.15;
export const myRace = () => raceOf(state.party[0] && state.party[0].look);
export const playerSellValue = it => Math.round(sellValue(it) * (myRace() === 'hajat' ? 1.1 : 1) * (1 + townEdge()));
export function getMemberStats(m) {
  const def = CLASS_DEFS[m.cls], lv = memberLevel(m);
  let bonusHp = 0, bonusPow = 0;
  if (m.id === 'main' || hasGear(m)) {
    ['weapon', 'armor', 'boots', 'ring'].forEach(slot => { const it = m.equipment[slot]; if (it) { const st = itemStats(it); bonusHp += st.hp; bonusPow += st.power; } });
  } else {
    // hired adventurers bring their own kit: roughly an uncommon set for their level, scaled by tier and personal knack
    const t = TIERS[m.tier] || TIERS.seasoned, k = hireKit(m.cls, lv);
    bonusPow = k.power * t.mult * (m.powMul || 1) * HIRE_POW[m.cls];
    bonusHp = k.hp * t.mult * (m.hpMul || 1) * HIRE_HP[m.cls];
  }
  let power = (def.basePower + (lv - 1) * def.powerPerLv + bonusPow) * (1 + fx(m, 'powerPct') + partyAura('partyPowPct'));
  if (m.buffs.shout > 0) power *= 1.25 + (m.shoutBonus || 0);
  if (m.buffs.rampage > 0) power *= 1.2;
  power *= 1 + gearEnch(m, 'pow') + (m.id === 'main' && buffOn('might') ? 0.10 : 0) + (m.id === 'main' && buffOn('crag') ? 0.08 : 0) + (m.id === 'main' && foodOn('ale') ? 0.06 : 0) + (blessOn('forge') ? 0.08 : 0);   // v0.25.1 food (you) and blessings (party)
  const hpK = 1 + gearEnch(m, 'hp') + (m.id === 'main' && buffOn('fortitude') ? 0.12 : 0) + (m.id === 'main' && buffOn('crag') ? 0.08 : 0) + (raceOf(m.look) === 'dwarf' ? 0.05 : 0) + (m.id === 'main' && foodOn('stew') ? 0.06 : 0) + (blessOn('hearth') ? 0.10 : 0);
  if (raceOf(m.look) === 'elf') power *= 1.03;
  return { maxHp: Math.round((def.baseHp + (lv - 1) * def.hpPerLv + bonusHp) * (1 + fx(m, 'hpPct') + partyAura('partyHpPct')) * hpK), power };
}

export function recalcPartyMaxStats(fullHeal = false) {
  state.party.forEach(m => {
    m.maxHp = getMemberStats(m).maxHp;
    if (fullHeal) { m.hp = m.maxHp; m.res = CLASS_DEFS[m.cls].resName === 'Rage' ? 0 : m.maxRes; }
    else m.hp = Math.min(m.hp, m.maxHp);
  });
}
