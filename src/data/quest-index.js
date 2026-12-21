// Project Ironhearth · data/quest-index.js: Quest levels and order, and WORLD_OBJECTS (things you can inspect or use).
import ZD_WW from '../zones/whispering_woods.json';
import ZD_TV from '../zones/thornmere.json';
import ZD_AR from '../zones/anvil_reaches.json';
import ZD_AQ from '../zones/ashen_quarry.json';
import ZD_DB from '../zones/drowned_basin.json';
import * as Sfx from '../sfx.js';
import './quests.js';
import './quests-vale.js';
import './quests-reaches.js';
import './quests-quarry.js';
import './quests-basin.js';
import { TILE } from '../core/canvas.js';
import { state } from '../core/state.js';
import { dgState } from '../dungeons/dungeon-state.js';
import { getXpForLevel } from './classes.js';
import { SA, DB_ARCHIVE, AQ_VAULT, AV_FACTIONS, AV_WINGS, AR_SCRAPS, AR_SHAFT, AR_SMELTERS, MD, TV_PYLONS, WW_WAYSTONES, ZSPOT } from '../world/maps.js';
import { spawnParticles, spawnText } from '../core/helpers.js';
import { QUEST_DEFS } from './quests.js';
import { updateQuestProgress } from '../quests/engine.js';
import { burst, shake } from '../render/fx.js';
import { earnGold } from '../combat/combat.js';

['hg1_rats', 'hg2_dummies', 'hg3_counter', 'hg4_saboteur', 'hg5_gear', 'hg6_crew', 'hg7_gatewall'].forEach((id, i) => { QUEST_DEFS[id].level = i < 2 ? 1 : 2; });
// Quest level drives its XP: 18% of that level's XP bar (29% for dungeon/boss quests), less if you outlevel it.
export const QUEST_LEVELS = { q0_trainer: 1, q1_lamplight: 1, q2_hearthbloom: 2, q_waystones: 2, q_boars: 3, q3_surveyors: 3, q_stakes: 3,
  q8_hollis: 4, q4_cinder: 4, q_crates: 5, q_trail: 5, q5_grimfang: 5, q_guards: 6, q_scrip: 6, q6_varek: 7, q7_ledger: 7, q_thornmere: 7,
  tv1_slide: 7, tv2_power: 7, tv_b1: 7, tv_bounty1: 7, tv3_osk: 8, tv_b2: 8, tv4_manifest: 9, tv_b3: 9, tv_c1: 9, tv5_seep: 10, tv_c2: 10, tv_bounty2: 10,
  tv_b4: 10, tv_seep2: 11, tv6_sorrel: 11, tv_c3: 11, tv7_depot: 11, tv8_chute: 11, tvd_cells: 11, tvd_crew: 11, tv9_nine: 12,
  ar1_road: 12, ar2_convoy: 12, ar_rams: 12, ar_infirmary: 12, ar3_station: 13, ar4_scrip: 13, ar_halcyon: 13, ar_bounty2: 14, ar5_escape: 14,
  ar6_terraces: 14, ar7_stacks: 15, ar_bounty3: 15, ar_crane: 15, ar9_scrap: 15, ar11_cores: 15, ar_king: 16, ar12_sealing: 16, ar_white: 16, ar13_shafthead: 17, ar14_lift: 17, ar15_down: 18,
  aq0_east: 15, aq1_picket: 15, aq2_charges: 15, aq_goats: 15, aq3_corik: 16, aq4_fuses: 16, aq_crushers: 16, aq_warrant1: 16, aq_ninefold: 17, aq5_camp: 17, aq6_samples: 17,
  aq_warrant2: 17, aq7_corvane: 17, aq8_wren: 17, aq9_cells: 18, aq10_mother: 18, aq11_vault: 18, aq12_seals: 20, aq_yields: 19, aq_whoknew: 19, aq13_accord: 20,
  db0_basin: 18, db1_snappers: 18, db2_reavers: 18, db3_stakes: 18, db4_eels: 18, db_snapjaw: 18, db5_lowmark: 18, db6_dredges: 19, db7_deepvein: 19, db_kettering: 19,
  db8_pumps: 19, db9_tide: 19, db10_bogs: 19, db11_ennis: 19, db12_home: 20, db13_sentinels: 20, db_bellringer: 20, db14_archive: 20, sa1_into: 20, sa2_weir: 20, sa3_bucket: 20, sa4_engine: 20, sa5_names: 20 };
['q6_varek', 'q7_ledger', 'q5_grimfang', 'tv_b4', 'tv6_sorrel', 'tv9_nine', 'tvd_cells', 'tvd_crew', 'ar15_down'].forEach(id => { QUEST_DEFS[id].dungeon = true; });
for (const id in QUEST_LEVELS) QUEST_DEFS[id].level = QUEST_LEVELS[id];
export function questXp(q) {
  const lv = q.level || 1, base = getXpForLevel(lv) * (q.tutorial ? (lv === 1 ? 0.25 : 0.13) : q.dungeon ? 0.29 : 0.18) * (q.id === 'q0_trainer' ? 0.5 : 1);
  const over = state.level - lv;
  return Math.round(base * (over >= 5 ? 0.2 : over >= 3 ? 0.5 : 1) * (q.repeatable && state.quests.completed[q.id] ? 0.5 : 1));
}
export const QUEST_ORDER = ['hg1_rats', 'hg2_dummies', 'hg3_counter', 'hg4_saboteur', 'hg5_gear', 'hg6_crew', 'hg7_gatewall', 'q0_trainer', 'q1_lamplight', 'q2_hearthbloom', 'q_waystones', 'q_boars', 'q3_surveyors', 'q_stakes', 'q8_hollis', 'q4_cinder',
  'q_crates', 'q_trail', 'q5_grimfang', 'q_guards', 'q_scrip', 'q6_varek', 'q7_ledger', 'q_thornmere',
  'tv1_slide', 'tv2_power', 'tv_b1', 'tv_bounty1', 'tv3_osk', 'tv_b2', 'tv4_manifest', 'tv_c1', 'tv_b3', 'tv5_seep', 'tv_c2', 'tv_bounty2', 'tv_b4', 'tv_seep2', 'tv6_sorrel', 'tv_c3', 'tv7_depot',
  'tv8_chute', 'tvd_cells', 'tvd_crew', 'tv9_nine',
  'ar1_road', 'ar2_convoy', 'ar_rams', 'ar_infirmary', 'ar3_station', 'ar4_scrip', 'ar_halcyon', 'ar5_escape', 'ar_bounty2', 'ar_crane', 'ar6_terraces',
  'ar7_stacks', 'ar_bounty3', 'ar9_scrap', 'ar11_cores', 'ar_king', 'ar12_sealing', 'ar_white', 'ar13_shafthead', 'ar14_lift', 'ar15_down'];
QUEST_ORDER.push('aq0_east', 'aq1_picket', 'aq2_charges', 'aq_goats', 'aq3_corik', 'aq4_fuses', 'aq_crushers', 'aq_warrant1', 'aq_ninefold', 'aq5_camp', 'aq6_samples', 'aq_warrant2', 'aq7_corvane', 'aq8_wren', 'aq9_cells', 'aq10_mother', 'aq11_vault', 'aq_yields', 'aq_whoknew', 'aq12_seals', 'aq13_accord');
QUEST_ORDER.push('db0_basin', 'db1_snappers', 'db2_reavers', 'db3_stakes', 'db4_eels', 'db_snapjaw', 'db5_lowmark', 'db6_dredges', 'db7_deepvein', 'db_kettering', 'db8_pumps', 'db9_tide', 'db10_bogs', 'db11_ennis', 'db12_home', 'db13_sentinels', 'db_bellringer', 'db14_archive', 'sa1_into', 'sa2_weir', 'sa3_bucket', 'sa4_engine', 'sa5_names');

// ---------------- interactable world objects for quests ----------------
export const DARK_WAYSTONES = [2, 3, 5, 6];   // indexes into WW_WAYSTONES
export const WORLD_OBJECTS = [
  ...DARK_WAYSTONES.map(i => ({ id: 'ws_' + i, map: 'whispering_woods', kind: 'waystone', quest: 'q_waystones', verb: 'Relight Waystone', icon: '🕯️', ref: i })),
  ...ZD_WW.stakes.at.map(([x, y], i) => ({ id: 'stake_' + i, map: 'whispering_woods', kind: 'stake', quest: 'q_stakes', verb: 'Pull Survey Stake', icon: '📍', x: x * TILE, y: y * TILE })),
  ...ZD_WW.crates.at.map(([x, y], i) => ({ id: 'crate_' + i, map: 'whispering_woods', kind: 'crate', quest: 'q_crates', verb: 'Search Crate', icon: '📦', x: x * TILE, y: y * TILE })),
  { id: 'spring', map: 'grimfang_den', kind: 'spring', quest: 'q_trail', verb: 'Examine the Spring', icon: '💧', x: 22.6 * TILE, y: 3.6 * TILE },
  ...[[27, 11.4], [43.4, 30.2], [33, 36.2], [60.6, 14.2]].map(([x, y], i) => ({ id: 'scrip_' + i, map: 'slagborn_hollow', kind: 'scrip', quest: 'q_scrip', verb: 'Open Strongbox', icon: '🧰', x: x * TILE, y: y * TILE })),
  // v0.10 Thornmere Vale
  ...ZD_WW.rubble.at.map(([x, y], i) => ({ id: 'rubble_' + i, map: 'whispering_woods', kind: 'rubble', quest: 'tv1_slide', verb: 'Shift Boulder', icon: '🪨', x: x * TILE, y: y * TILE })),
  ...ZD_TV.objs.meters.map(([x, y], i) => ({ id: 'meter_' + i, map: 'thornmere', kind: 'meter', quest: 'tv2_power', verb: 'Smash Lock-Box', icon: '🔨', x: x * TILE, y: y * TILE })),
  ...ZD_TV.objs.crops.map(([x, y], i) => ({ id: 'crop_' + i, map: 'thornmere', kind: 'crop', quest: 'tv_b2', verb: 'Cut Blighted Stalk', icon: '🌾', x: x * TILE, y: y * TILE })),
  ...ZD_TV.objs.manifests.map(([x, y], i) => ({ id: 'manifest_' + i, map: 'thornmere', kind: 'manifest', quest: 'tv4_manifest', verb: 'Tear Off Manifest', icon: '📄', x: x * TILE, y: y * TILE })),
  { id: 'sluice', map: 'thornmere', kind: 'sluice', quest: 'tv_b3', verb: 'Check the Sluice', icon: '💧', x: ZSPOT(ZD_TV, 'sluice').x, y: ZSPOT(ZD_TV, 'sluice').y },
  ...ZD_TV.objs.cellcrates.map(([x, y], i) => ({ id: 'cellcrate_' + i, map: 'thornmere', kind: 'cellcrate', quest: 'tv5_seep', verb: 'Log Cell Crate', icon: '📦', x: x * TILE, y: y * TILE })),
  ...[3, 4, 5, 6].map(i => ({ id: 'pylon_' + i, map: 'thornmere', kind: 'pylon', quest: 'tv_c2', verb: 'Take a Reading', icon: '🔍', x: TV_PYLONS[i].x, y: TV_PYLONS[i].y + 16 })),
  ...ZD_TV.objs.drums.map(([x, y], i) => ({ id: 'drum_' + i, map: 'thornmere', kind: 'drum', quest: 'tv_seep2', verb: 'Seal Drum', icon: '🫙', x: x * TILE, y: y * TILE + 8 })),
  { id: 'relay', map: 'thornmere', kind: 'relay', quest: 'tv_c3', verb: 'Open the Relay', icon: '⚡', x: ZSPOT(ZD_TV, 'relay').x, y: ZSPOT(ZD_TV, 'relay').y },
  { id: 'gate', map: 'thornmere', kind: 'gate', quest: 'tv7_depot', verb: 'Examine the Doors', icon: '🚪', x: ZSPOT(ZD_TV, 'gate').x, y: ZSPOT(ZD_TV, 'gate').y },
  // v0.12 Millward Depot
  ...[[64, 46.6], [70, 47.8], [76, 46.6]].map(([x, y], i) => ({ id: 'cage_' + i, map: 'millward', kind: 'cage', quest: 'tvd_crew', verb: 'Short the Cell-Lock', icon: '🔓', x: x * TILE, y: y * TILE })),
  ...MD.racks.map(([x, y], i) => ({ id: 'cellrack_' + i, map: 'millward', kind: 'cellrack', quest: 'tvd_cells', verb: 'Pull a Charged Cell', icon: '🔋', x: x * TILE, y: (y + 0.7) * TILE })),
  // v0.14 Anvil Reaches
  ...ZD_AR.objs.carts.map(([x, y], i) => ({ id: 'cart_' + i, map: 'anvil_reaches', kind: 'cart', quest: 'ar2_convoy', verb: 'Dump the Ore Cart', icon: '⛏️', x: x * TILE, y: y * TILE })),
  ...ZD_AR.objs.notices.map(([x, y], i) => ({ id: 'notice_' + i, map: 'anvil_reaches', kind: 'notice', quest: 'ar3_station', verb: 'Read the Notices', icon: '📄', x: x * TILE, y: y * TILE })),
  ...ZD_AR.objs.desks.map(([x, y], i) => ({ id: 'desk_' + i, map: 'anvil_reaches', kind: 'desk', quest: 'ar4_scrip', verb: 'Burn the Tally Book', icon: '🔥', x: x * TILE, y: y * TILE })),
  { id: 'contract', map: 'anvil_reaches', kind: 'contract', quest: 'ar_halcyon', verb: 'Open the Strongbox', icon: '🧰', x: ZD_AR.objs.contract[0] * TILE, y: ZD_AR.objs.contract[1] * TILE },
  ...ZD_AR.objs.bunks.map(([x, y], i) => ({ id: 'bunk_' + i, map: 'anvil_reaches', kind: 'bunk', quest: 'ar5_escape', verb: i === 3 ? 'Call Down the Pit' : 'Knock on the Bunkhouse', icon: '✊', x: x * TILE, y: y * TILE })),
  ...[0, 2, 4].map(i => ({ id: 'stack_' + i, map: 'anvil_reaches', kind: 'stack', quest: 'ar7_stacks', verb: 'Jam the Damper', icon: '🔧', x: AR_SMELTERS[i].x + 30, y: AR_SMELTERS[i].y + 6 })),
  ...[1, 3, 4, 6].map(i => ({ id: 'core_' + i, map: 'anvil_reaches', kind: 'core', quest: 'ar11_cores', verb: 'Pull a Memory Core', icon: '🔶', x: AR_SCRAPS[i].x + 26, y: AR_SCRAPS[i].y + 8 })),
  { id: 'lift', map: 'anvil_reaches', kind: 'lift', quest: 'ar13_shafthead', verb: 'Examine the Cage Lift', icon: '⛓️', x: AR_SHAFT.x, y: AR_SHAFT.y + 30 },
  ...ZD_AQ.objs.sheds.map(([x, y], i) => ({ id: 'aqshed_' + i, map: 'ashen_quarry', kind: 'shed', quest: 'aq2_charges', verb: 'Search the Blasting Shed', icon: '🧨', x: x * TILE, y: y * TILE })),
  ...ZD_AQ.objs.charges.map(([x, y], i) => ({ id: 'aqcharge_' + i, map: 'ashen_quarry', kind: 'charge', quest: 'aq4_fuses', verb: 'Pull the Fuse', icon: '🧯', x: x * TILE, y: y * TILE })),
  ...ZD_AQ.objs.plates.map(([x, y], i) => ({ id: 'aqplate_' + i, map: 'ashen_quarry', kind: 'plate', quest: 'aq5_camp', verb: 'Take the Survey Plate', icon: '🪧', x: x * TILE, y: y * TILE })),
  ...ZD_AQ.objs.cells.map(([x, y], i) => ({ id: 'aqcells_' + i, map: 'ashen_quarry', kind: 'cells', quest: 'aq9_cells', verb: 'Read the Cell Stamps', icon: '🔋', x: x * TILE, y: y * TILE })),
  // v0.26 Drowned Basin
  ...ZD_DB.objs.punts.map(([x, y], i) => ({ id: 'dbpunt_' + i, map: 'drowned_basin', kind: 'punt', quest: 'db2_reavers', verb: 'Cut the Punt Loose', icon: '🛶', x: x * TILE, y: y * TILE })),
  ...ZD_DB.objs.hstakes.map(([x, y], i) => ({ id: 'dbstake_' + i, map: 'drowned_basin', kind: 'hstake', quest: 'db3_stakes', verb: 'Pull the Survey Stake', icon: '📍', x: x * TILE, y: y * TILE })),
  ...ZD_DB.objs.dredgelogs.map(([x, y], i) => ({ id: 'dblog_' + i, map: 'drowned_basin', kind: 'dredgelog', quest: 'db6_dredges', verb: 'Read the Dredge Log', icon: '📓', x: x * TILE, y: y * TILE })),
  ...ZD_DB.objs.pumps.map(([x, y], i) => ({ id: 'dbpump_' + i, map: 'drowned_basin', kind: 'pump', quest: 'db8_pumps', verb: 'Shut the Pump Down', icon: '🔧', x: x * TILE, y: y * TILE })),
  ...ZD_DB.objs.house.map(([x, y], i) => ({ id: 'dbhouse_' + i, map: 'drowned_basin', kind: 'house', quest: 'db12_home', verb: 'Search the Weir House', icon: '🏚️', x: x * TILE, y: y * TILE })),
  { id: 'saweir', map: 'sunken_archive', kind: 'weirbox', quest: 'sa2_weir', verb: 'Search behind the cider barrels', icon: '🗃️', x: SA.ennis[0] * TILE, y: SA.ennis[1] * TILE },
  { id: 'saledger', map: 'sunken_archive', kind: 'ledger', quest: 'sa5_names', verb: 'Take the Accord ledger', icon: '📕', x: SA.lectern[0] * TILE, y: (SA.lectern[1] + 0.9) * TILE },
  { id: 'dbarchive', map: 'drowned_basin', kind: 'archive', quest: 'db14_archive', verb: 'Examine the Archive Hatch', icon: '🔒', x: DB_ARCHIVE.x, y: DB_ARCHIVE.y },
  { id: 'aqvault', map: 'ashen_quarry', kind: 'vault', quest: 'aq11_vault', verb: 'Examine the Vault Door', icon: '🔒', x: AQ_VAULT.x, y: AQ_VAULT.y },
  // v0.24 the Assay Vault: a records cabinet per wing (Kesh), the Lumen cell racks (Wren), the Accord (Marr, once the Standard is down)
  ...AV_FACTIONS.map(f => ({ id: 'avcab_' + f, map: 'assay_vault', kind: 'ledger', quest: 'aq_yields', verb: 'Take the True Ledger', icon: '📒', x: AV_WINGS[f].cabinet[0] * TILE, y: (AV_WINGS[f].cabinet[1] + 0.5) * TILE })),
  ...[0, 2].map(i => ({ id: 'avres_' + i, map: 'assay_vault', kind: 'research', quest: 'aq_whoknew', verb: 'Read the Cell Research', icon: '🔬', x: AV_WINGS.lumen.wall[i] * TILE, y: (AV_WINGS.lumen.side.y1 + 1.6) * TILE })),
  { id: 'avaccord', map: 'assay_vault', kind: 'accord', quest: 'aq12_seals', verb: 'Take the Accord', icon: '📜', x: 51.5 * TILE, y: 77.4 * TILE },
  { id: 'sn_chain', map: 'anvil_reaches', kind: 'chain', quest: 'ar14_lift', verb: 'Cut the Cartel Chain', icon: '⛓️', x: AR_SHAFT.x + 44, y: AR_SHAFT.y + 40 }
];
WORLD_OBJECTS.forEach(o => { if (o.kind === 'waystone') { o.x = WW_WAYSTONES[o.ref].x; o.y = WW_WAYSTONES[o.ref].y; } });
export const waystoneDark = i => DARK_WAYSTONES.includes(i) && !state.objectsUsed['ws_' + i];
export function objectUsable(o) {
  if (state.objectsUsed[o.id]) return false;
  const act = state.quests.active[o.quest]; if (!act) return false;
  if (o.kind === 'chain' && !((act.progress.tools || 0) && (act.progress.rope || 0))) return false;   // v0.18: cutters and rope first
  if (o.kind === 'accord' && !dgState('assay_vault').dead.av_standard) return false;
  if (o.kind === 'ledger' && o.map === 'sunken_archive' && (!dgState('sunken_archive').dead.sa_clerk || dgState('sunken_archive').burnt)) return false;   // v0.26.1 the Clerk-Warden first, and only if it didn't burn   // v0.24: the Standard sits on it
  const obj = QUEST_DEFS[o.quest].objectives.find(x => x.type === 'inspect' && x.target === o.kind);
  return obj && (act.progress[obj.id] || 0) < obj.required;
}
export function useWorldObject(o) {
  if (!objectUsable(o)) return;
  state.objectsUsed[o.id] = true; Sfx.play(o.kind === 'waystone' ? 'waystone' : 'gather');
  spawnParticles(o.x, o.y, o.kind === 'waystone' ? '#fde047' : o.kind === 'stake' ? '#59e6ff' : '#fbbf24', 16);
  const msg = { waystone: 'Waystone relit', stake: 'Stake pulled', crate: 'Crate searched: spent cells', spring: 'The water glows Fallow-green', scrip: 'Strongbox opened: Deepvein scrip',
    rubble: 'Boulder shifted', meter: 'Lock-box smashed: the lamps flare', crop: 'Stalk cut: green rot in the head', manifest: '"Spent cells, Grade C"', sluice: 'The sluice runs Fallow-green',
    cellcrate: 'Crate logged: MERIDIAN · SPENT', pylon: 'The glass shows blue', drum: 'Drum sealed with glass-wax', relay: 'Master cell: warm to the touch', gate: 'Cell-locked Meridian seals',
    chain: 'The cutters bite: the cartel chain falls away', cage: 'Lock shorted: a signalman stumbles free', cellrack: 'Charged cell pulled: still warm',
    cart: 'Cart dumped: deep silver spills out', notice: '"Debts transferred to next of kin"', desk: 'Tally book burning', contract: 'A Compact seal: a sun in wax',
    bunk: 'A debt-miner slips out toward Brasshollow', stack: 'Damper jammed: the furnace chokes', core: 'Memory core: still warm, still whispering', lift: 'Cartel chain, a Deepvein seal, a spike in the gear',
    shed: 'Shed tally: twice the charges a quarry needs', charge: 'Fuse pulled: the charge goes quiet', plate: 'Survey plate: every vein numbered, every number falling',
    cells: 'Stamped LUMEN · CHARGED BY MERIDIAN · SPENT', vault: 'Deepvein, Lumen, Meridian... and a Compact sun',
    ledger: 'The true ledger: every weight shaved', research: '"Fallow progression in exposed populations"', accord: 'The Accord: four seals, a sun, and one more name',
    punt: 'Punt cut loose: the current takes it home', hstake: 'Stake pulled: HALCYON SURVEY · LINE 4', dredgelog: '"Sallow fill, layer five"', pump: 'Pump shut: the braid starts to rise',
    house: 'A tin box: two keys and a sealed order', archive: 'Four cartel seals, and the Hearth Council over all',
    weirbox: 'Oilcloth, and inside it the town rolls: dry', ledger: 'The Accord ledger: every order, every seal, one hand' }[o.kind];
  if (o.kind === 'cage' || o.kind === 'cellrack') burst(o.x, o.y - 20, '#59e6ff', 16, { speed: 150 });
  if (o.kind === 'rubble') { shake(3, 0.2); burst(o.x, o.y, '#a8a29e', 18, { speed: 140, glow: false, grav: 260, angle: -Math.PI / 2, spread: 2.4 }); }
  if (o.kind === 'meter' || o.kind === 'relay') burst(o.x, o.y - 10, '#59e6ff', 16, { speed: 160 });
  spawnText(o.x, o.y - 30, msg, '#fef3c7', 12);
  if (o.kind === 'desk' || o.kind === 'stack') burst(o.x, o.y - 14, '#fb923c', 16, { speed: 130, angle: -Math.PI / 2, spread: 1.4 });
  if (o.kind === 'core') burst(o.x, o.y - 10, '#ffb03b', 14, { speed: 110 });
  if (o.kind === 'cart' || o.kind === 'lift') shake(2, 0.15);
  if (o.kind === 'crate' || o.kind === 'scrip' || o.kind === 'manifest' || o.kind === 'cellcrate' || o.kind === 'cart' || o.kind === 'contract') { const g = earnGold(o.kind === 'scrip' ? 6 : o.kind === 'crate' ? 3 : 7); spawnText(o.x, o.y - 46, `+${g.got}g`, '#fbbf24', 11); }
  updateQuestProgress('inspect', o.kind);
}
