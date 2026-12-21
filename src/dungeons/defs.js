// Project Ironhearth · dungeons/defs.js: Dungeon spawns and bosses, drops, DUNGEON_DEFS, boss loot, chests, the depot console and wipes.
import * as Sfx from '../sfx.js';
import { TILE } from '../core/canvas.js';
import { state } from '../core/state.js';
import { dgState } from './dungeon-state.js';
import { ALL_CLASSES } from '../data/classes.js';
import { SA, AQ_HEARTH, AV, AV_FACTIONS, AV_WINGS, BH_HEARTH, DB_CAMPFIRE, DB_HEARTH, GD, HG_INN_DOOR, IH_SHRINE, MD, SH, SN, TV_HEARTH, WW_CAMPFIRE } from '../world/maps.js';
import { RARITY_COLOR, makeItem } from '../items/loot.js';
import { enemiesByMap, getMapEnemies, getPlayer, showToast, spawnText } from '../core/helpers.js';
import { hirelings, recalcPartyMaxStats, rnd } from '../party/party.js';
import { saveGame } from '../core/game.js';
import { transitionToMap } from '../world/travel.js';
import { burst, levelBeam, shake } from '../render/fx.js';
import { earnGold, lootDrop } from '../combat/combat.js';
import { snCancelEvent } from './shaft-nine.js';
import { AV_NAMES } from './assay-vault.js';
import { SA_NAMES, SA_SPRITE } from './sunken-archive.js';
import { dgFresh, dgStandDown, spawnDungeon } from './dungeons.js';
import { openModal } from '../ui/hud.js';
import { refreshBagBadge } from '../ui/bag.js';

   // v0.18 Shaft Nine: the rescue is done, the Paymaster's key, the strongbox
export const MD_SPAWNS = [   // id, name, kind, sprite, level (Normal; Hard is +4), tile x, tile y
  ['stoker_0', 'Hollowforged Stoker', 'stoker', 'sprite_stoker', 10, 14, 21.6], ['stoker_1', 'Hollowforged Stoker', 'stoker', 'sprite_stoker', 10, 17.6, 27.6],
  ['stoker_2', 'Hollowforged Stoker', 'stoker', 'sprite_stoker', 11, 12.4, 30.6],
  ['rat_0', 'Coal Rat', 'rat', 'sprite_rat', 10, 18.6, 20.2], ['rat_1', 'Coal Rat', 'rat', 'sprite_rat', 10, 20, 24.6], ['rat_2', 'Coal Rat', 'rat', 'sprite_rat', 10, 16, 32],
  ['shed_w0', 'Meridian Line Warden', 'warden', 'sprite_warden', 10, 33, 23.6], ['shed_w1', 'Meridian Line Warden', 'warden', 'sprite_warden', 11, 34, 28.6],
  ['shed_h0', 'Hollowforged Laborer', 'hollow', 'sprite_hollow', 11, 38.4, 20.4],
  ['hall_w0', 'Meridian Line Warden', 'warden', 'sprite_warden', 11, 61.6, 28.6], ['hall_t0', 'Meridian Cell Tech', 'celltech', 'sprite_celltech', 11, 63.6, 31.2],
  ['hall_w1', 'Meridian Line Warden', 'warden', 'sprite_warden', 11, 78, 28.6], ['hall_t1', 'Meridian Cell Tech', 'celltech', 'sprite_celltech', 11, 76, 31.2],
  ['bay_h0', 'Hollowforged Laborer', 'hollow', 'sprite_hollow', 11, 66, 44.2], ['bay_t0', 'Meridian Cell Tech', 'celltech', 'sprite_celltech', 11, 73.6, 44.6],
  ['ch_w0', 'Meridian Line Warden', 'warden', 'sprite_warden', 11, 91.6, 30], ['ch_w1', 'Meridian Line Warden', 'warden', 'sprite_warden', 12, 93.6, 34]
];
export const MD_BOSSES = [['oldnine', 'Old Nine', 11, 45, 25, 4.1], ['ivet', 'Cell-Matron Ivet', 11, 70, 22.4, 4.2], ['prest', 'Chief Engineer Prest', 12, 102.5, 22, 5.8]];

// ---- loot: chances, not certainties. Named purple weapons per class (Normal & Hard), with a little bad-luck protection.
export const MD_PURPLE = {
  normal: { vanguard: ['Prest’s Piston-Hammer', 'Warhammer'], arcanist: ['Depot Nine Draw-Staff', 'Staff'], mender: ['Signal-Lamp Censer', 'Censer'], ranger: ['Prest’s Signal-Line Longbow', 'Longbow'], con: ['Depot Nine Wire-Cutters', 'Knives'] },
  hard:   { vanguard: ['Nine-Bore Piston Maul', 'Warhammer'], arcanist: ['Wellspring Rod of Depot Nine', 'Staff'], mender: ['Hearth-Refilled Censer', 'Censer'], ranger: ['Turntable Recurve of Depot Nine', 'Recurve'], con: ['Grid-Thief Stilettos', 'Stilettos'] }
};
export const MD_DROP = { boss: { normal: 0.5, hard: 0.65 }, prestGear: { normal: 0.7, hard: 0.8 }, purple: { normal: 0.12, hard: 0.15 }, pity: 0.04 };
// ---- v0.16 every dungeon in one table: spawns, bosses, levels, loot, chest, console. The functions below read from it.
export const SH_PURPLE = {
  normal: { vanguard: ['Varek’s Shift-Breaker', 'Warhammer'], arcanist: ['Foreman’s Slag-Glass Rod', 'Staff'], mender: ['Deepvein Overseer’s Censer', 'Censer'], ranger: ['Varek’s Pit-Watch Longbow', 'Longbow'], con: ['Foreman’s Tally-Knives', 'Knives'] },
  hard:   { vanguard: ['Shift Nine Breaker', 'Warhammer'], arcanist: ['Slagborn Heart-Rod', 'Staff'], mender: ['Cinder-Sworn Censer', 'Censer'], ranger: ['Slag-Glass Recurve', 'Recurve'], con: ['Cinder-Edge Stilettos', 'Stilettos'] }
};
export const DUNGEON_DEFS = {
  millward: { map: 'millward', name: 'Millward Depot', layout: MD, prefix: 'md_', spawns: MD_SPAWNS, bosses: MD_BOSSES, up: 4, final: 'prest',
    lv: { normal: 'Lv 10–12', hard: 'Lv 14–16' }, ilvl: { normal: 11, hard: 15 }, purple: MD_PURPLE, purpleName: 'Prest’s named purple',
    drop: { boss: MD_DROP.boss, final: MD_DROP.prestGear, purple: MD_DROP.purple, pity: MD_DROP.pity }, finalGold: [90, 150], finalJunk: ['Charged Draw-Cell', 28, 45],
    clearMsg: 'Depot Nine shut down!', chestName: 'Meridian strongbox', chestGold: [35, 60], chestKeys: ['prop_depot_chest', 'prop_depot_chest_open'], wipeMsg: 'back at the bottom of the chute',
    tune(e, kind) { if (kind === 'warden') e.special = { name: 'Arc Lash', every: 9, dur: 2.2 }; if (kind === 'stoker' || kind === 'celltech') e.specialTimer = 2.5 + Math.random() * 3; } },
  slagborn_hollow: { map: 'slagborn_hollow', name: 'Slagborn Hollow', layout: SH, prefix: 'sh_', up: 4, final: 'varek',
    spawns: [   // id, name, kind, sprite, level (Normal; Hard +4), tile x, tile y
      ['rat_0', 'Slag Rat', 'rat', 'sprite_rat', 6, 11.6, 19.6], ['rat_1', 'Slag Rat', 'rat', 'sprite_rat', 6, 13.4, 24.2],
      ['guard_0', 'Slagborn Shaft-Guard', 'shaftguard', 'sprite_slagborn', 6, 28, 12.6], ['guard_1', 'Slagborn Shaft-Guard', 'shaftguard', 'sprite_slagborn', 7, 40, 12.6],
      ['guard_2', 'Slagborn Shaft-Guard', 'shaftguard', 'sprite_slagborn', 7, 33, 22.6], ['dig_0', 'Slagborn Digger', 'digger', 'sprite_slagdigger', 6, 43, 29.6],
      ['dig_1', 'Slagborn Digger', 'digger', 'sprite_slagdigger', 7, 26, 29], ['rat_2', 'Slag Rat', 'rat', 'sprite_rat', 6, 37, 19],
      ['guard_3', 'Slagborn Shaft-Guard', 'shaftguard', 'sprite_slagborn', 7, 35, 36],
      ['dig_2', 'Slagborn Digger', 'digger', 'sprite_slagdigger', 7, 55, 19], ['dig_3', 'Slagborn Digger', 'digger', 'sprite_slagdigger', 7, 58.6, 28.4],
      ['guard_4', 'Slagborn Shaft-Guard', 'shaftguard', 'sprite_slagborn', 7, 66.6, 21],
      ['guard_5', 'Slagborn Shaft-Guard', 'shaftguard', 'sprite_slagborn', 8, 73.6, 14.4], ['guard_6', 'Slagborn Shaft-Guard', 'shaftguard', 'sprite_slagborn', 8, 73.6, 27.4]
    ],
    bosses: [['krell', 'Shift-Boss Krell', 7, 58.4, 21, 1.9, 'sh_krell'], ['varek', 'Foreman Varek', 8, 77, 21, 2.7, 'boss_varek', null]],   // Varek keeps his Earthshatter + Blight Volley
    abil: { varek: 0.8 },   // v0.18.2: Varek's Earthshatter / Blight Volley hit 20% softer
    lv: { normal: 'Lv 6–8', hard: 'Lv 10–12' }, ilvl: { normal: 7, hard: 11 }, purple: SH_PURPLE, purpleName: 'Varek’s named purple',
    drop: { boss: { normal: 0.5, hard: 0.65 }, final: { normal: 0.7, hard: 0.8 }, purple: { normal: 0.12, hard: 0.15 }, pity: 0.04 }, finalGold: [45, 80], finalJunk: ['Slag-Glass Nugget', 14, 24],
    clearMsg: 'Slagborn Hollow cleared!', chestName: 'Deepvein paychest', chestGold: [20, 38], chestKeys: ['prop_paychest', 'prop_paychest_open'], wipeMsg: 'back at the adit mouth',
    tune(e, kind) { if (kind === 'shaftguard') e.special = { name: 'Slag Swing', every: 10, dur: 2.0 }; } }
};
// v0.18 Shaft Nine: Normal 16–18, Hard 20–22
export const SN_PURPLE = {
  normal: { vanguard: ['Hagan’s Rope-Cutter', 'Axe'], arcanist: ['Silver-Vein Rod of Shaft Nine', 'Staff'], mender: ['Torin Family Lamp-Censer', 'Censer'], ranger: ['Ninth-Level Longbow', 'Longbow'], con: ['Paymaster’s Quiet Knives', 'Knives'] },
  hard:   { vanguard: ['Auger-Bit Greataxe', 'Axe'], arcanist: ['Factor’s Silver Rod', 'Staff'], mender: ['Halcyon-Broken Censer', 'Censer'], ranger: ['Deep Silver Recurve', 'Recurve'], con: ['Factor’s Gilt Stilettos', 'Stilettos'] }
};
export const SNW = (id, lv, x, y) => [id, 'Deepvein Shaft-Warden', 'snwarden', 'sprite_snwarden', lv, x, y];
export const SNR = (id, lv, x, y) => [id, 'Halcyon Rifleman', 'rifleman', 'sprite_rifleman', lv, x, y];
export const SND = (id, lv, x, y) => [id, 'Hollowforged Driller', 'driller', 'sprite_driller', lv, x, y];
export const SNC = (id, lv, x, y) => [id, 'Silver Crawler', 'crawler', 'sprite_crawler', lv, x, y];
DUNGEON_DEFS.shaft_nine = { map: 'shaft_nine', name: 'Shaft Nine', layout: SN, prefix: 'sn_', up: 4, final: 'aurel', tuneBosses: true,
  spawns: [
    SNW('w0', 16, 24, 6), SNW('w1', 17, 32, 11), SNR('r0', 16, 34, 5), SNC('c0', 15, 26, 11.6), SNC('c1', 15, 28, 12.2), SNC('c2', 15, 27, 10.6),
    ['pay', 'Deepvein Paymaster’s Guard', 'paymaster', 'sprite_paymaster', 17, 30, 7.4],
    SND('d0', 17, 57, 6), SND('d1', 17, 64, 11), SNR('r1', 17, 68, 5.4), SNW('w2', 17, 61, 8.5), SNW('w3', 17, 86, 10.4), SNR('r2', 17, 91, 10),
    SNC('c3', 16, 83, 28), SNC('c4', 16, 85, 29), SNC('c5', 16, 86, 27.4), SNR('r3', 17, 60, 22.4), SNW('w4', 17, 66, 25.4), SND('d2', 17, 70, 30), SNC('c6', 16, 59.6, 29), SNC('c7', 16, 67, 30.6),
    SNW('w5', 17, 20, 28), SNR('r4', 17, 15.6, 23.4),
    SND('d3', 17, 26, 41), SND('d4', 18, 33, 46.4), SNR('r5', 18, 36, 40.4), SNW('w6', 18, 29, 44), SNC('c8', 17, 23, 46.4), SNC('c9', 17, 24.4, 47.4), SNC('c10', 17, 22, 45.4)
  ],
  bosses: [['hagan', 'Rope-Boss Hagan', 17, 44, 26, 4.4, 'sn_hagan'], ['auger', 'The Silver Auger', 18, 82, 44, 4.3, 'sn_auger'], ['aurel', 'Factor Aurel of Halcyon', 18, 90.5, 40, 4.0, 'sn_aurel']],
  lv: { normal: 'Lv 16–18', hard: 'Lv 20–22' }, ilvl: { normal: 17, hard: 21 }, purple: SN_PURPLE, purpleName: 'Aurel’s named purple',
  drop: { boss: { normal: 0.55, hard: 0.7 }, final: { normal: 0.75, hard: 0.85 }, purple: { normal: 0.12, hard: 0.15 }, pity: 0.04 }, finalGold: [140, 230], finalJunk: ['Deep Silver Ingot', 40, 64],
  clearMsg: 'Shaft Nine is open. The miners are coming up.', chestName: 'Halcyon payroll chest', chestGold: [60, 100], chestKeys: ['prop_halcrate_b', 'prop_halcrate'], wipeMsg: 'back at the lift landing',
  tune(e, kind) {
    if (kind === 'snwarden') { e.maxHp = e.hp = Math.round(e.maxHp * 1.25); e.special = { name: 'Shield Charge', every: 10, dur: 2.0 }; }
    if (kind === 'rifleman') { e.maxHp = e.hp = Math.round(e.maxHp * 0.85); e.ranged = 200; e.special = { name: 'Aimed Shot', every: 9, dur: 2.2 }; }
    if (kind === 'driller') { e.gasT = 3 + Math.random() * 4; }
    if (kind === 'crawler') { e.maxHp = e.hp = Math.round(e.maxHp * 0.55); e.damage = Math.round(e.damage * 0.7); e.fast = true; }
    if (kind === 'paymaster') { e.special = { name: 'Ledger Swing', every: 11, dur: 2.0 }; }
    if (kind === 'auger') { e.stationary = true; e.leash = 40 * TILE; }
    if (kind === 'aurel') { e.ranged = 220; e.leash = 34 * TILE; e.dormant = !dgState('shaft_nine').dead.sn_auger; }
  } };
// v0.24 the Assay Vault: Normal 18–20, Hard 22–24. Each wing is the same twelve posts, mirrored, manned by that power's people:
// M = its fighter, S = its specialist, X = sludge-touched (at the seeps).
export const AV_PURPLE = {
  normal: { vanguard: ['The Standard’s Counterweight', 'Warhammer'], arcanist: ['Assayer’s True-Rod', 'Staff'], mender: ['Four-Seal Censer', 'Censer'], ranger: ['Weighing-Beam Longbow', 'Longbow'], con: ['Tare and Tally', 'Knives'] },
  hard:   { vanguard: ['True Weight', 'Warhammer'], arcanist: ['Rod of the Inner Vault', 'Staff'], mender: ['Censer of the Fifth Seal', 'Censer'], ranger: ['Standard-Bearer’s Recurve', 'Recurve'], con: ['Short-Weight Stilettos', 'Stilettos'] }
};
const AV_KINDS = { deepvein: ['avtally', 'avblaster'], meridian: ['avlines', 'avtender'], lumen: ['avbinder', 'avcellwright'], compact: ['avwarden', 'rifleman'] };
const AV_POSTS = [['a0', 'M', 38.5, 34.6, 0], ['a1', 'S', 40.5, 35.8, 0], ['a2', 'X', 33.5, 35.2, 0], ['s0', 'M', 19, 31, 0], ['s1', 'M', 23, 31.6, 0], ['s2', 'S', 21, 34.6, 1],
  ['b0', 'S', 20, 23.6, 1], ['c0', 'M', 17.6, 19.4, 1], ['c1', 'X', 12.5, 20.2, 1], ['c2', 'S', 16, 21, 1], ['d0', 'M', 7.2, 16.4, 1], ['d1', 'M', 8.8, 17.4, 1]];
const avSpawns = () => AV_FACTIONS.flatMap(f => { const w = AV_WINGS[f], [mk, sk] = AV_KINDS[f];
  return AV_POSTS.map(([id, role, x, y, up]) => { const kind = role === 'M' ? mk : role === 'S' ? sk : 'avsludge';
    return [f[0] + '_' + id, AV_NAMES[kind], kind, 'sprite_' + kind, 18 + up, w.fx ? 110 - x : x, w.fy ? 84 - y : y]; }); })
  .concat([['hub_x0', AV_NAMES.avsludge, 'avsludge', 'sprite_avsludge', 18, 47.6, 48.4], ['hub_x1', AV_NAMES.avsludge, 'avsludge', 'sprite_avsludge', 18, 49.4, 49.6]]);
DUNGEON_DEFS.assay_vault = { map: 'assay_vault', name: 'The Assay Vault', layout: AV, prefix: 'av_', up: 4, final: 'avstandard', tuneBosses: true,
  get spawns() { return this._sp || (this._sp = avSpawns()); },
  bossGear: { avrusk: ['Comptroller’s Debit Ring', 'ring'], avvarn: ['Line-Marshal’s Grounded Boots', 'boots'], avithrel: ['Ithrel’s Lens-Ring', 'ring'], avsayle: ['High Noon Greatcoat', 'armor'] },
  bosses: [['avrusk', 'Comptroller Ivo Rusk', 19, ...AV_WINGS.deepvein.bossAt, 4.2, 'av_boss_deepvein'], ['avvarn', 'Line-Marshal Odile Varn', 19, ...AV_WINGS.meridian.bossAt, 4.2, 'av_boss_meridian'],
    ['avithrel', 'Archivist Ithrel', 19, ...AV_WINGS.lumen.bossAt, 3.9, 'av_boss_lumen'], ['avsayle', 'Factor Helmund Sayle', 19, ...AV_WINGS.compact.bossAt, 4.1, 'av_boss_compact'],
    ['avstandard', 'The Standard', 20, ...AV.standard, 6.5, 'av_standard']],
  lv: { normal: 'Lv 18–20', hard: 'Lv 22–24' }, ilvl: { normal: 19, hard: 23 }, purple: AV_PURPLE, purpleName: 'The Standard’s named purple',
  drop: { boss: { normal: 0.6, hard: 0.72 }, final: { normal: 0.8, hard: 0.88 }, purple: { normal: 0.13, hard: 0.16 }, pity: 0.04 }, finalGold: [170, 270], finalJunk: ['Assay Standard Weight', 48, 76],
  clearMsg: 'The Standard is broken. Every weight in Kaldera is a lie, and now you can prove it.', chestName: 'vault reserve chest', chestGold: [70, 120], chestKeys: ['prop_paychest', 'prop_paychest_open'], wipeMsg: 'back at the foot of the Assay Stair', chestGate: () => !!dgState('assay_vault').dead.av_standard,
  tune(e, kind) {
    if (kind === 'avtally') { e.maxHp = e.hp = Math.round(e.maxHp * 1.15); e.special = { name: 'Tally Hammer', every: 10, dur: 2.0 }; }
    if (kind === 'avblaster') { e.ai = 'gas'; e.aiText = 'CHARGE SET!'; e.gasT = 2 + Math.random() * 3; e.ranged = 150; }
    if (kind === 'avlines') { e.special = { name: 'Arc Lash', every: 9, dur: 2.0 }; }
    if (kind === 'avtender') { e.maxHp = e.hp = Math.round(e.maxHp * 0.85); e.ai = 'pour'; e.aiText = 'LIVE LINE!'; e.aiCol = '#67e8f9'; e.specialTimer = 2.5 + Math.random() * 2; e.ranged = 170; }
    if (kind === 'avcellwright') { e.maxHp = e.hp = Math.round(e.maxHp * 0.8); e.ai = 'ward'; e.specialTimer = 2 + Math.random() * 2; e.ranged = 180; }
    if (kind === 'avbinder') { e.maxHp = e.hp = Math.round(e.maxHp * 0.85); e.ai = 'bind'; e.specialTimer = 3 + Math.random() * 3; e.ranged = 200; e.slowHit = true; }
    if (kind === 'avwarden') { e.maxHp = e.hp = Math.round(e.maxHp * 1.35); e.special = { name: 'Shield Bash', every: 10, dur: 2.0 }; }
    if (kind === 'rifleman') { e.maxHp = e.hp = Math.round(e.maxHp * 0.85); e.ranged = 200; e.special = { name: 'Aimed Shot', every: 9, dur: 2.2 }; }
    if (kind === 'avsludge') { e.maxHp = e.hp = Math.round(e.maxHp * 0.9); e.slowHit = true; }
    if (kind === 'avithrel') { e.ranged = 230; }
    if (kind === 'avsayle') { e.ranged = 220; }
    if (kind === 'avstandard') { e.stationary = true; e.leash = 30 * TILE; }
    if (e.tier === 'normal') { e.maxHp = e.hp = Math.round(e.maxHp * 1.25); }   // vault guards are a step up from Shaft Nine's
  } };
// v0.26.1 the Sunken Archive: Normal 20, Hard 24. Siltborn, eels and moths in the culverts and cellars, Sluice Sentinels on
// the way, salvage divers in the shaft below the break-in. The bosses and the flood pulses live in dungeons/sunken-archive.js.
export const SA_PURPLE = {
  normal: { vanguard: ['Counterweight of Sallow', 'Warhammer'], arcanist: ['Sluice-Key Staff', 'Staff'], mender: ['Bell-Bronze Censer', 'Censer'], ranger: ['Canal Street Longbow', 'Longbow'], con: ['Grapple-and-Gaff', 'Knives'] },
  hard:   { vanguard: ['The Flood Warning', 'Warhammer'], arcanist: ['Rod of the Drowned Archive', 'Staff'], mender: ['Censer of Every Name', 'Censer'], ranger: ['Undertow Recurve', 'Recurve'], con: ['Ledger-Cutter Stilettos', 'Stilettos'] }
};
const SA_SPAWNS = [   // [id, kind, level, x, y]
  ['cu_e0', 'saeel', 19, 58, 21.7], ['cu_e1', 'saeel', 19, 66, 21.7], ['cu_e2', 'saeel', 19, 75, 21.7], ['cu_s0', 'sasilt', 19, 62, 20.2], ['cu_s1', 'sasilt', 19, 80, 23.3],
  ['ju_s0', 'sasilt', 19, 41, 18], ['ju_s1', 'sasilt', 19, 49, 26.4], ['ju_m0', 'samoth', 19, 42, 25.5], ['ju_m1', 'samoth', 19, 50, 17.6], ['so_t0', 'sasentinel', 20, 46, 32],
  ['c2_s0', 'sasilt', 20, 43, 40], ['c2_s1', 'sasilt', 20, 48, 44.6], ['c2_m0', 'samoth', 20, 45, 44.8],
  ['c1_t0', 'sasentinel', 20, 31.5, 40.2], ['c1_m0', 'samoth', 20, 28, 44.8], ['c1_m1', 'samoth', 20, 35, 44.8],
  ['c0_s0', 'sasilt', 20, 15, 40.3], ['c0_s1', 'sasilt', 20, 20, 44.6], ['c0_m0', 'samoth', 20, 21, 40],
  ['c3_m0', 'samoth', 20, 14, 51], ['c3_m1', 'samoth', 20, 21, 55.6], ['c3_m2', 'samoth', 20, 17, 55.8], ['c3_s0', 'sasilt', 20, 20, 51],
  ['c4_t0', 'sasentinel', 20, 29, 51.3], ['c4_t1', 'sasentinel', 20, 34, 55.6],
  ['c5_s0', 'sasilt', 20, 43, 51.3], ['c5_s1', 'sasilt', 20, 48, 55.6], ['c5_m0', 'samoth', 20, 46, 55.8],
  ['bd_d0', 'sadiver', 20, 66, 64.5], ['bd_d1', 'sadiver', 20, 67.8, 65]
];
DUNGEON_DEFS.sunken_archive = { map: 'sunken_archive', name: 'The Sunken Archive', layout: SA, prefix: 'sa_', up: 4, final: 'saclerk', tuneBosses: true,
  spawns: SA_SPAWNS.map(([id, kind, lv, x, y]) => [id, SA_NAMES[kind], kind, SA_SPRITE[kind], lv, x, y]),
  bossGear: { saundertow: ['Counterweight Signet', 'ring'], sagrist: ['Grist’s Salvage Waders', 'boots'], saengine: ['Sluice-Iron Plate', 'armor'] },
  bosses: [['saundertow', 'The Undertow', 20, 71.5, 57, 5.1, 'sa_undertow'], ['sagrist', 'Salvage-Boss Orla Grist', 20, 71, 70.5, 5.0, 'sa_grist'],
    ['saengine', 'The Sluice Engine', 20, 90, 54.4, 4.3, 'sa_engine'], ['saclerk', 'The Clerk-Warden', 20, 88, 34.4, 7.6, 'sa_clerk']],
  lv: { normal: 'Lv 20', hard: 'Lv 24' }, ilvl: { normal: 21, hard: 25 }, purple: SA_PURPLE, purpleName: 'the Archive’s named purple',
  drop: { boss: { normal: 0.6, hard: 0.72 }, final: { normal: 0.85, hard: 0.9 }, purple: { normal: 0.14, hard: 0.17 }, pity: 0.04 }, finalGold: [190, 300], finalJunk: ['Sallow Deed-Seal', 52, 82],
  clearMsg: 'The engine is still. The Archive is yours. Every name in Sallow, and every order that drowned it.', chestName: 'Archive strongbox', chestGold: [80, 130], chestKeys: ['prop_paychest', 'prop_paychest_open'],
  wipeMsg: 'back at the foot of the hatch stair', chestGate: () => !!dgState('sunken_archive').dead.sa_clerk, chestPenalty: () => !!dgState('sunken_archive').burnt,
  tune(e, kind) {
    if (e.tier === 'normal') { e.maxHp = e.hp = Math.round(e.maxHp * 1.45); }   // a step up from the Assay Vault's guards
    if (e.tier === 'boss') { e.damage = Math.round(e.damage * 1.12); }
    if (kind === 'sasilt') { e.ai = 'pour'; e.aiText = 'SILT SURGE!'; e.aiCol = '#bef264'; e.specialTimer = 2.5 + Math.random() * 2; e.slowHit = true; }
    if (kind === 'saspawn') { e.maxHp = e.hp = Math.round(e.maxHp * 0.45); e.slowHit = true; }
    if (kind === 'saeel') { e.fast = true; e.maxHp = e.hp = Math.round(e.maxHp * 0.75); }
    if (kind === 'samoth') { e.fast = true; e.maxHp = e.hp = Math.round(e.maxHp * 0.5); e.damage = Math.round(e.damage * 0.75); }
    if (kind === 'sasentinel') { e.maxHp = e.hp = Math.round(e.maxHp * 1.3); e.special = { name: 'Sluice Slam', every: 9, dur: 2.2 }; e.firstSpecial = 2.5; }
    if (kind === 'sadiver') { e.special = { name: 'Grapple Hook', every: 9, dur: 2.0 }; e.firstSpecial = 2.5; }
    if (kind === 'sachain') { e.stationary = true; e.damage = 0; }
    if (kind === 'saengine') { e.stationary = true; e.leash = 30 * TILE; }
    if (kind === 'saclerk') { e.leash = 26 * TILE; }
  } };
// v0.27.8 the elite posts (spawn ids): pack leaders and the heavy hitters, roughly one trash mob in five
const ELITE_POSTS = {
  millward: ['shed_w1', 'hall_w1', 'ch_w1'],
  slagborn_hollow: ['guard_2', 'guard_4', 'guard_6'],
  shaft_nine: ['w1', 'pay', 'w3', 'w4', 'w6', 'r5'],
  sunken_archive: ['so_t0', 'c1_t0', 'c4_t0', 'c4_t1', 'bd_d0']
};
for (const k in ELITE_POSTS) DUNGEON_DEFS[k].elite = id => ELITE_POSTS[k].includes(id);
// health multiplier per dungeon: a crew's damage grows faster with level than trash health does, so the later dungeons need more
// of it for an elite to hold a crew of four for ~10 seconds (the early ones ~10 s too, since their crews hit softer)
const ELITE_HP = { millward: 3.5, slagborn_hollow: 3.5, shaft_nine: 8, assay_vault: 7, sunken_archive: 8 };
for (const k in ELITE_HP) DUNGEON_DEFS[k].eliteHp = ELITE_HP[k];
DUNGEON_DEFS.assay_vault.elite = id => /_(c0|d1)$/.test(id);   // each wing's mid-wing and last fighters
for (const k in DUNGEON_DEFS) { const D = DUNGEON_DEFS[k]; D.entry = D.layout.entry; D.console = D.layout.console; D.chest = D.layout.chest; }
export const curDg = () => (DUNGEON_DEFS[state.mapId] ? state.mapId : 'millward');
export const dgPurpleChance = (map, mode) => DUNGEON_DEFS[map].drop.purple[mode] + DUNGEON_DEFS[map].drop.pity * (dgState(map).pity[mode] || 0);
export const mdPurpleChance = mode => dgPurpleChance('millward', mode);
export function dgGear(map, rarity, hard) { const cls = Math.random() < 0.6 ? getPlayer().cls : rnd(ALL_CLASSES); return makeItem(cls, rnd(['weapon', 'armor', 'boots', 'ring']), rarity, DUNGEON_DEFS[map].ilvl[hard ? 'hard' : 'normal'] + (Math.random() < 0.5 ? 1 : 0)); }
export const mdGear = (rarity, hard) => dgGear('millward', rarity, hard);
// bosses drop loot about half the time; the final boss pays out and rolls for its named purple (with bad-luck protection)
export function dgBossLoot(e) {
  const D = DUNGEON_DEFS[e.map], d = dgState(e.map), mode = d.mode, hard = mode === 'hard';
  if (e.kind !== D.final) {   // v0.24: a boss with bossGear drops its own named piece
    if (Math.random() < D.drop.boss[mode]) { const bg = D.bossGear && D.bossGear[e.kind], it = bg ? makeItem(getPlayer().cls, bg[1], 'rare', D.ilvl[mode] + 1, bg[0]) : dgGear(e.map, 'rare', hard); if (lootDrop(it, e.x, e.y)) showToast(`🔷 ${e.name} dropped ${it.name}`); }
    else { spawnText(e.x, e.y - 62, 'No loot this time', '#94a3b8', 12); showToast(`${e.name} is down. No loot this time.`); }
    saveGame(false); return;
  }
  const g = earnGold(D.finalGold[hard ? 1 : 0]); state.tokens += hard ? 3 : 2;
  const [jn, jv, jvh] = D.finalJunk;
  const junk = () => ({ uid: 'jnk_' + Date.now() + '_' + Math.floor(Math.random() * 99999), name: jn, slot: 'junk', rarity: 'poor', level: e.level, value: hard ? jvh : jv, power: 0, hp: 0 });
  state.bag.push(junk(), junk()); refreshBagBadge();
  let got = null;
  if (Math.random() < D.drop.final[mode]) {
    if (Math.random() < dgPurpleChance(e.map, mode)) {
      const p = getPlayer(), [nm, type] = D.purple[mode][p.cls];
      got = makeItem(p.cls, 'weapon', 'epic', D.ilvl[mode] + 1, nm); got.type = type; got.power = Math.round(got.power * 1.08); got.named = true;
    } else got = dgGear(e.map, 'rare', hard);
  }
  if (got && got.named) { d.pity[mode] = 0; state.bag.push(got); refreshBagBadge(); Sfx.play('upgrade'); spawnText(e.x, e.y - 70, `🟣 ${got.name}`, RARITY_COLOR.epic, 16); levelBeam(getPlayer(), true); }
  else { d.pity[mode] = (d.pity[mode] || 0) + 1; if (got) lootDrop(got, e.x, e.y); }
  d.clears[mode] = (d.clears[mode] || 0) + 1;
  const firstNormal = !hard && !d.hardOpen; d.hardOpen = true;
  showToast(got && got.named ? `🟣 ${got.name}! The named weapon is yours.` : `🏆 ${D.clearMsg} +${g.got}g, 2 ${jn}s${got ? ' · ' + got.name : ' · no gear this time'}`);
  if (firstNormal) setTimeout(() => showToast(`⚙️ Hard mode unlocked at the Dungeon Console (${D.lv.hard}).`), 2800);
  saveGame(false);
}
export const mdBossLoot = dgBossLoot;
export function dgOpenChest(map = curDg()) {
  const D = DUNGEON_DEFS[map], d = dgState(map), hard = d.mode === 'hard'; if (d.chest) return;
  d.chest = 1; const pen = !!(D.chestPenalty && D.chestPenalty()); const g = earnGold(Math.round(D.chestGold[hard ? 1 : 0] * (pen ? 0.5 : 1))); state.potions += 1; Sfx.play('loot');
  burst(D.chest.x, D.chest.y - 16, '#fbbf24', 18, { speed: 140 });
  let note = `+${g.got}g, +1 potion`;
  if (pen) note += ' · the ledger is ash, and so is half the strongbox';
  else if (Math.random() < 0.6) { const it = dgGear(map, Math.random() < 0.35 ? 'rare' : 'uncommon', hard); if (lootDrop(it, D.chest.x, D.chest.y)) note += ` · ${it.name}`; }
  showToast(`🧰 ${D.chestName[0].toUpperCase() + D.chestName.slice(1)}: ${note}`); saveGame(false);
}
export const mdOpenChest = () => dgOpenChest(curDg());

// ---- the Dungeon Console (at every dungeon's entrance): difficulty + Reset Dungeon
export function openDepotConsole() { state.depotArmed = false; const t = document.getElementById('depotTitle'); if (t) t.textContent = `⚙️ Dungeon Console · ${DUNGEON_DEFS[curDg()].name}`; openModal('depotModal'); }
export function depotBusy(map = curDg()) { return (enemiesByMap[map] || []).some(e => e.alive && e.inCombat); }
export function depotSetMode(m, force = false, map = curDg()) {
  const D = DUNGEON_DEFS[map], d = dgState(map);
  if (d.mode === m) return;
  if (!force && m === 'hard' && !d.hardOpen) { showToast('⚙️ Hard mode unlocks after your first Normal clear.'); Sfx.play('ui_error'); return; }
  // v0.18.2: a run in progress no longer greys the other button out (that read as "Hard doesn't work"): tapping it asks to reset on that difficulty
  if (!force && !dgFresh(map)) { if (depotBusy(map)) { showToast('⚔️ Not while you’re fighting.'); Sfx.play('ui_error'); return; } state.depotArmed = m; renderDepotModal(); return; }
  d.mode = m; if (force) { d.dead = {}; d.chest = 0; d.rescued = false; d.key = false; d.box = false; } spawnDungeon(map); state.telegraphs = []; Sfx.play('equip'); saveGame(false); renderDepotModal();
  showToast(m === 'hard' ? `⚙️ ${D.name} set to HARD (${D.lv.hard})` : `⚙️ ${D.name} set to Normal (${D.lv.normal})`);
}
export function depotReset(fromDev = false, map = curDg()) {
  const D = DUNGEON_DEFS[map];
  if (!fromDev && depotBusy(map)) { showToast('⚔️ Not while you’re fighting.'); Sfx.play('ui_error'); return; }
  if (!fromDev && !state.depotArmed) { state.depotArmed = true; renderDepotModal(); return; }
  const switchTo = typeof state.depotArmed === 'string' ? state.depotArmed : null;
  state.depotArmed = false; const d = dgState(map); d.dead = {}; d.chest = 0; d.rescued = false; d.key = false; d.box = false; if (map === 'shaft_nine') snCancelEvent();
  if (switchTo) d.mode = switchTo;
  spawnDungeon(map); state.telegraphs = []; if (state.mapId === map) { state.targetEnemyId = null; state.engagedId = null; }
  shake(3, 0.2); Sfx.play('teleport');
  showToast(switchTo ? `⚙️ ${D.name} reset on ${switchTo === 'hard' ? `HARD (${D.lv.hard})` : `Normal (${D.lv.normal})`}` : `🔄 ${D.name} reset (${d.mode === 'hard' ? 'Hard' : 'Normal'}): everything is back, loot re-rolled.`);
  saveGame(false); renderDepotModal();
}
export function depotCancel() { state.depotArmed = false; renderDepotModal(); }
export function renderDepotModal() {
  const body = document.getElementById('depotBody'); if (!body || document.getElementById('depotModal').classList.contains('hidden')) return;
  const map = curDg(), D = DUNGEON_DEFS[map], d = dgState(map), fresh = dgFresh(map), busy = depotBusy(map), mine = (enemiesByMap[map] || []).filter(e => !e.add);
  const trash = mine.filter(e => e.tier !== 'boss'), down = trash.filter(e => d.dead[e.id]).length;
  const bossRow = ([k, name, , , , , id]) => { const dead = d.dead[id || D.prefix + k]; return `<div class="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-slate-900/70 border ${dead ? 'border-emerald-500/40' : 'border-slate-700'}"><span class="font-bold ${dead ? 'text-emerald-200' : 'text-slate-100'}">👑 ${name}</span><span class="text-[11px] font-bold ${dead ? 'text-emerald-300' : 'text-slate-400'}">${dead ? '✓ Defeated' : 'Standing'}</span></div>`; };
  const modeBtn = (m, label, sub, lock) => `<button onclick="depotSetMode('${m}')" class="depot-mode flex-1 rounded-xl border-2 px-3 py-2 text-left ${d.mode === m ? (m === 'hard' ? 'border-rose-400 bg-rose-950/60' : 'border-cyan-400 bg-cyan-950/50') : 'border-slate-700 bg-slate-900/70'} ${lock ? 'opacity-50 cursor-not-allowed' : 'hover:border-slate-400'}">
      <div class="font-extrabold text-sm ${m === 'hard' ? 'text-rose-200' : 'text-cyan-200'}">${d.mode === m ? '● ' : ''}${label}</div><div class="text-[10px] text-slate-400">${sub}</div></button>`;
  const hardLock = !d.hardOpen, note = !d.hardOpen ? 'Hard unlocks after your first Normal clear.' : !fresh ? 'Tap the other difficulty to reset the dungeon on it.' : 'Pick a difficulty, then head east.';
  const pc = Math.round(dgPurpleChance(map, d.mode) * 100), luck = d.pity[d.mode] || 0;
  body.innerHTML = `
    <div><div class="text-[10px] font-extrabold uppercase tracking-wider text-cyan-300 mb-1.5">Difficulty</div>
      <div class="flex gap-2">${modeBtn('normal', 'Normal', `${D.lv.normal} · item level ${D.ilvl.normal}–${D.ilvl.normal + 1}`, false)}${modeBtn('hard', 'Hard', `${D.lv.hard} · item level ${D.ilvl.hard}–${D.ilvl.hard + 1}, better drops`, hardLock)}</div>
      <div class="text-[10px] text-slate-400 mt-1">${note}</div></div>
    <div><div class="text-[10px] font-extrabold uppercase tracking-wider text-cyan-300 mb-1.5">This run</div>
      <div class="space-y-1">${D.bosses.map(b => bossRow(b)).join('')}</div>
      <div class="flex justify-between text-[11px] text-slate-300 mt-1.5 px-1"><span>Guards cleared: <b>${down}/${trash.length}</b></span><span>${D.chestName[0].toUpperCase() + D.chestName.slice(1)}: <b>${d.chest ? 'opened' : 'sealed'}</b></span></div></div>
    <div class="rounded-xl bg-slate-900/60 border border-slate-700 px-3 py-2 text-[11px] text-slate-300 space-y-0.5">
      <div>Clears: <b class="text-cyan-200">Normal ${d.clears.normal || 0}</b> · <b class="text-rose-200">Hard ${d.clears.hard || 0}</b></div>
      <div>${D.purpleName}: <b class="text-purple-300">${pc}%</b> if he drops gear${luck ? ` <span class="text-slate-400">(+${luck * Math.round(D.drop.pity * 100)}% luck from ${luck} clear${luck > 1 ? 's' : ''} without it)</span>` : ''}</div>
      <div class="text-slate-500">Bosses drop loot about half the time. Leaving keeps your progress; resetting brings everything back with new rolls.</div></div>`;
  // the reset button sits in a footer that never scrolls away (short screens like the RP3)
  document.getElementById('depotFoot').innerHTML = `${state.depotArmed ? `<div class="rounded-xl border-2 border-amber-400 bg-amber-950/50 p-3 space-y-2"><div class="font-bold text-amber-200 text-xs">${typeof state.depotArmed === 'string' ? `Switch to ${state.depotArmed === 'hard' ? 'Hard' : 'Normal'}? That resets this run: every guard and boss comes back, the strongbox re-seals, and all loot is re-rolled.` : 'Are you sure? Every guard and boss comes back, the strongbox re-seals, and all loot is re-rolled.'}</div>
      <div class="flex gap-2"><button onclick="depotReset()" class="flex-1 px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs">${typeof state.depotArmed === 'string' ? `Yes, reset on ${state.depotArmed === 'hard' ? 'Hard' : 'Normal'}` : 'Yes, reset the dungeon'}</button><button onclick="depotCancel()" class="px-3 py-2 rounded-xl bg-slate-800 border border-slate-600 text-slate-200 font-bold text-xs">Cancel</button></div></div>`
    : `<button onclick="depotReset()" ${busy ? 'disabled' : ''} class="w-full px-3 py-2.5 rounded-xl font-extrabold text-sm border-2 ${busy ? 'bg-slate-800 border-slate-700 text-slate-500 cursor-not-allowed' : 'bg-rose-900/70 hover:bg-rose-800 border-rose-400/70 text-rose-100'}">🔄 Reset Dungeon${busy ? ' (not while fighting)' : ''}</button>`}`;
}

// Graveyards: Ranger's Rest once discovered (when you fall in the woods), else Ironhearth's Shrine
export function partyWipe(prefix) {
  hirelings().forEach(m => { if (m.tier === 'wayfarer') m.wfWipes = (m.wfWipes || 0) + 1; });
  recalcPartyMaxStats(true);
  if (DUNGEON_DEFS[state.mapId]) { const D = DUNGEON_DEFS[state.mapId]; dgStandDown(state.mapId); transitionToMap(state.mapId, D.entry.x, D.entry.y, `${prefix}: ${D.wipeMsg}. Bosses reset; cleared rooms stay clear.`); return; }
  if (state.mapId === 'grimfang_den') { getMapEnemies().forEach(e => { e.inCombat = false; e.evading = false; e.cast = null; e.hp = e.maxHp; e.threat = {}; e.x = e.homeX; e.y = e.homeY; }); transitionToMap('grimfang_den', GD.entry.x, GD.entry.y, `${prefix}: you come to at the den mouth.`); return; }
  getMapEnemies().forEach(e => { e.inCombat = false; e.evading = false; e.cast = null; e.hp = e.maxHp; e.threat = {}; });
  if (state.mapId === 'hearthgate') transitionToMap('hearthgate', HG_INN_DOOR.x, HG_INN_DOOR.y + 50, `${prefix}: revived at the Coal-Lamp Canteen.`);
  else if (state.mapId === 'thornmere' && state.wayshrines.thornmere) transitionToMap('thornmere', TV_HEARTH.x, TV_HEARTH.y + 50, `${prefix} — revived at Thornmere Crossing.`);
  else if (state.mapId === 'anvil_reaches') transitionToMap('anvil_reaches', BH_HEARTH.x, BH_HEARTH.y + 50, `${prefix} — revived at Brasshollow.`);
  else if (state.mapId === 'drowned_basin') { const at = state.wayshrines.lowmark ? DB_HEARTH : DB_CAMPFIRE; transitionToMap('drowned_basin', at.x, at.y + 50, `${prefix} — revived at ${state.wayshrines.lowmark ? 'Lowmark' : 'Reedwatch Camp'}.`); }
  else if (state.mapId === 'ashen_quarry') transitionToMap('ashen_quarry', AQ_HEARTH.x, AQ_HEARTH.y + 50, `${prefix} — revived at Ashwatch.`);
  else if ((state.mapId === 'whispering_woods' || state.mapId === 'thornmere') && state.wayshrines.rangers_rest) transitionToMap('whispering_woods', WW_CAMPFIRE.x, WW_CAMPFIRE.y + 60, `${prefix} — revived at Ranger's Rest.`);
  else transitionToMap('ironhearth', IH_SHRINE.x, IH_SHRINE.y + 60, `${prefix} — revived at Ironhearth Shrine.`);
}
