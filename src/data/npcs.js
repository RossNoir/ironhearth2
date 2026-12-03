// Project Ironhearth · data/npcs.js: QUEST_GIVERS: every NPC, board and trainer in the world.
import ZD_IH from '../zones/ironhearth.json';
import ZD_WW from '../zones/whispering_woods.json';
import ZD_HG from '../zones/hearthgate.json';
import ZD_TV from '../zones/thornmere.json';
import ZD_AQ from '../zones/ashen_quarry.json';
import ZD_AR from '../zones/anvil_reaches.json';
import ZD_DB from '../zones/drowned_basin.json';
import { TILE } from '../core/canvas.js';
import { state } from '../core/state.js';
import { ZSPOT } from '../world/maps.js';

// ==================== QUEST GIVERS & 7-QUEST STARTER ARC ====================
export const QUEST_GIVERS = [
  {
    id: 'thorne', map: 'ironhearth', name: 'Marshal Thorne', title: 'Ironhearth Gatewall Captain',
    assetKey: 'npc_thorne', icon: '⚔️', color: '#f59e0b', accent: '#92400e',
    x: ZSPOT(ZD_IH, 'thorne').x, y: ZSPOT(ZD_IH, 'thorne').y, kind: 'npc',
    idleLine: 'Keep your Hearthcraft sharp. The cartels only tolerate Ironhearth because we hold the Hearthgate.'
  },
  {
    id: 'mira', map: 'ironhearth', name: 'Apothecary Mira', title: 'Forge Row Hearth-Alchemist',
    assetKey: 'npc_mira', icon: '🧪', color: '#34d399', accent: '#065f46',
    x: ZSPOT(ZD_IH, 'mira').x, y: ZSPOT(ZD_IH, 'mira').y, kind: 'npc', prof: 'herbalism',
    idleLine: 'Real Hearthbloom tinctures beat cartel cell-tonics every day of the week—and leave no Fallow behind.'
  },
  {
    id: 'dunn', map: 'ironhearth', name: 'Forgemaster Dunn', title: 'Forge Row · Mining & Smithing',
    assetKey: 'npc_dunn', icon: '⚒️', color: '#fbbf24', accent: '#7a3e2c',
    x: ZSPOT(ZD_IH, 'dunn').x, y: ZSPOT(ZD_IH, 'dunn').y, kind: 'npc', prof: 'mining',
    idleLine: 'Copper teaches patience, iron teaches respect. Cartel alloy teaches you to check your receipts.'
  },
  {
    id: 'ansel', map: 'ironhearth', name: 'Shrinekeeper Ansel', title: 'Shrine Square · Essence & Hearthwright',
    assetKey: 'npc_ansel', icon: '🔮', color: '#c084fc', accent: '#7a2a20',
    x: ZSPOT(ZD_IH, 'ansel').x, y: ZSPOT(ZD_IH, 'ansel').y, kind: 'npc', prof: 'essence',
    idleLine: 'Every shrine sheds a little warmth. Catch it before it fades, and it will hold a blade’s edge for a year.'
  },
  {
    id: 'board', map: 'ironhearth', name: 'Ironhearth Bounty Board', title: 'Repeatable Warrants & Contracts',
    assetKey: 'npc_board', icon: '📋', color: '#38bdf8', accent: '#1e3a8a',
    x: ZSPOT(ZD_IH, 'board').x, y: ZSPOT(ZD_IH, 'board').y, kind: 'board',
    idleLine: 'Townsfolk, caravans, and even cartel agents pin contracts here. Pick carefully who you trust.'
  },
  {
    id: 'tessa', map: 'whispering_woods', name: 'Lamplighter Tessa', title: "Ranger's Rest Waystone Keeper",
    assetKey: 'npc_tessa', icon: '🏮', color: '#fbbf24', accent: '#78350f',
    x: ZSPOT(ZD_WW, 'tessa').x, y: ZSPOT(ZD_WW, 'tessa').y, kind: 'npc',
    idleLine: 'Every waystone along Lamplight Road is lit by hand. Stick to the cobbles when you just want to travel.'
  },
  {
    id: 'corra', map: 'hearthgate', name: 'Yardmaster Corra', title: 'Hearthgate Rail Terminus',
    assetKey: 'npc_corra', icon: '🚂', color: '#fbbf24', accent: '#1e3a8a',
    x: ZSPOT(ZD_HG, 'corra').x, y: ZSPOT(ZD_HG, 'corra').y, kind: 'npc',
    idleLine: 'Last train in from the Greyspine pass. Everyone who steps off it gets the same welcome: work.'
  },
  {
    id: 'brennick', map: 'hearthgate', name: 'Brennick', title: 'Kova’s Apprentice · Trainer',
    assetKey: 'npc_brennick', icon: '🔨', color: '#fbbf24', accent: '#78350f',
    x: ZSPOT(ZD_HG, 'brennick').x, y: ZSPOT(ZD_HG, 'brennick').y, kind: 'trainer',
    idleLine: 'The dummies don’t hit back. That’s the only kind thing anyone in this yard will do for you.'
  },
  {
    id: 'hesk', map: 'hearthgate', name: 'Matron Hesk', title: 'The Coal-Lamp Canteen',
    assetKey: 'npc_hesk', icon: '☕', color: '#fda4af', accent: '#4c0519',
    x: ZSPOT(ZD_HG, 'hesk').x, y: ZSPOT(ZD_HG, 'hesk').y, kind: 'npc',
    idleLine: 'Sit, eat, then go hire someone sensible. Nobody walks Lamplight Road alone twice.'
  },
  {
    id: 'kova', map: 'ironhearth', name: 'Drillmaster Kova', title: 'Hearthcraft Trainer · All Disciplines',
    assetKey: 'npc_kova', icon: '🔨', color: '#fbbf24', accent: '#78350f',
    x: ZSPOT(ZD_IH, 'kova').x, y: ZSPOT(ZD_IH, 'kova').y, kind: 'trainer',
    idleLine: 'Hearthcraft is learned, not rented. Show me what the road taught you.'
  },
  {   // v0.17: the Cons' teacher works the alley behind the Quartermaster
    id: 'vess', map: 'ironhearth', name: 'Vess', title: 'Back-Alley Trainer · All Disciplines',
    assetKey: 'npc_vess', icon: '🪙', color: '#a78bfa', accent: '#2e1065',
    x: ZSPOT(ZD_IH, 'vess').x, y: ZSPOT(ZD_IH, 'vess').y, kind: 'trainer',
    idleLine: 'Kova teaches you to stand in front of the trouble. I teach you to be standing behind it. Same fee.'
  },
  {
    id: 'ilse', map: 'whispering_woods', name: 'Warden Ilse', title: "Ranger's Rest Trainer",
    assetKey: 'npc_ilse', icon: '🏹', color: '#86efac', accent: '#14532d',
    x: ZSPOT(ZD_WW, 'ilse').x, y: ZSPOT(ZD_WW, 'ilse').y, kind: 'trainer',
    idleLine: 'Kova taught me in the old drill yard. I teach out here, where the lessons bite back.'
  },
  {
    id: 'hollis', map: 'whispering_woods', name: 'Old Hollis', title: 'Hedge-Hermit of the Hollow',
    assetKey: 'npc_hollis', icon: '🍯', color: '#a3e635', accent: '#3f6212',
    x: ZSPOT(ZD_WW, 'hollis').x, y: ZSPOT(ZD_WW, 'hollis').y, kind: 'npc',
    idleLine: 'Bees don\'t care about cartels or charters. They just want their flowers and a bit of quiet. Can\'t fault them.'
  },
  // ---- Thornmere Vale ----
  { id: 'reeve', map: 'thornmere', name: 'Reeve Maddock', title: 'Reeve of Thornmere Crossing', assetKey: 'npc_reeve', icon: '📜', color: '#fbbf24', accent: '#7a3224',
    x: ZSPOT(ZD_TV, 'reeve').x, y: ZSPOT(ZD_TV, 'reeve').y, kind: 'npc', idleLine: 'Thornmere fed Ironhearth through three bad winters. We\'d like to think Ironhearth remembers.' },
  { id: 'tvboard', map: 'thornmere', name: 'Thornmere Notice Post', title: 'The Reeve\'s Warrants', assetKey: 'npc_board', icon: '📋', color: '#38bdf8', accent: '#1e3a8a',
    x: ZSPOT(ZD_TV, 'tvboard').x, y: ZSPOT(ZD_TV, 'tvboard').y, kind: 'board', idleLine: 'Lost sheep, a stolen cart, and three warrants with the Reeve\'s seal pressed in hard.' },
  { id: 'sesh', map: 'thornmere', name: 'Sesh-Ri', title: 'Hajat Assayer · Tamar Caravans', assetKey: 'npc_sesh', icon: '🔍', color: '#a3e635', accent: '#7a5a2e',
    x: ZSPOT(ZD_TV, 'sesh').x, y: ZSPOT(ZD_TV, 'sesh').y, kind: 'npc', idleLine: 'Glass, water-rights and honest measures. The Grid sells none of the three.' },
  { id: 'brask', map: 'thornmere', name: 'Sergeant Brask', title: 'Crossing Militia · Trainer', assetKey: 'npc_brask', icon: '🛡️', color: '#86efac', accent: '#14532d',
    x: ZSPOT(ZD_TV, 'brask').x, y: ZSPOT(ZD_TV, 'brask').y, kind: 'trainer', idleLine: 'Kova drilled me for six years. I drill farmers for six weeks. Guess which one hits harder.' },
  { id: 'pell', map: 'thornmere', name: 'Pell Ashby', title: 'Bramblewick Farm', assetKey: 'npc_pell', icon: '🌾', color: '#d9bf5a', accent: '#6b4a2c',
    x: ZSPOT(ZD_TV, 'pell').x, y: ZSPOT(ZD_TV, 'pell').y, kind: 'npc', idleLine: 'Four generations on this land and it\'s never once tried to eat us. Until now.' },
  { id: 'osk', map: 'thornmere', name: 'Signalman Osk', title: 'Millward Depot (in hiding)', assetKey: 'npc_osk', icon: '🚦', color: '#f87171', accent: '#1e3a8a',
    x: ZSPOT(ZD_TV, 'osk').x, y: ZSPOT(ZD_TV, 'osk').y, kind: 'npc', idleLine: 'Twenty years I signalled trains into that shed. Now I count Wardens.' },
  // ---- v0.14 profession trainers in the smaller towns (craft next to any trainer of your profession)
  { id: 'abra', map: 'thornmere', name: 'Hedgewife Abra', title: 'Thornmere · Herbalism & Apothecary', assetKey: 'npc_abra', icon: '🌿', color: '#4ade80', accent: '#3f6a2e',
    x: ZSPOT(ZD_TV, 'abra').x, y: ZSPOT(ZD_TV, 'abra').y, kind: 'npc', prof: 'herbalism', idleLine: 'Mira taught me the Hearthbloom. The Blightcap I taught myself, the hard way.' },
  { id: 'tobin', map: 'thornmere', name: 'Quarryman Tobin', title: 'Thornmere · Mining & Smithing', assetKey: 'npc_tobin', icon: '⛏️', color: '#fbbf24', accent: '#5a4a3a',
    x: ZSPOT(ZD_TV, 'tobin').x, y: ZSPOT(ZD_TV, 'tobin').y, kind: 'npc', prof: 'mining', idleLine: 'Iron in the ridge, silver under the depot. Meridian only ever wanted the cells.' },
  { id: 'iselle', map: 'thornmere', name: 'Lampwright Iselle', title: 'Thornmere · Essence & Hearthwright', assetKey: 'npc_iselle', icon: '🔮', color: '#c084fc', accent: '#3a4a6a',
    x: ZSPOT(ZD_TV, 'iselle').x, y: ZSPOT(ZD_TV, 'iselle').y, kind: 'npc', prof: 'essence', idleLine: 'Vale motes drift off the hearth like sparks off a forge. Catch them before the Grid does.' },
  // ---- v0.14 Anvil Reaches

  // ---- ASHEN QUARRY (v0.20) ----
  { id: 'marr', map: 'ashen_quarry', name: 'Captain Ysolde Marr', title: 'Ashwatch · Open Hearth Militia', assetKey: 'npc_aq_marr', icon: '🛡️', color: '#fb923c', accent: '#8d929e',
    x: ZSPOT(ZD_AQ, 'marr').x, y: ZSPOT(ZD_AQ, 'marr').y, kind: 'npc', get idleLine() { return state.quests.completed.aq11_vault ? 'Three seals and a sun on one door. Get ready. When that door opens, every cartel in Kaldera will want to be standing in front of it.' : 'Ashwatch holds the rim for the Open Hearth. Nobody owns this pit. That is the problem, and it is about to get worse.'; } },
  { id: 'kesh', map: 'ashen_quarry', name: 'Kesh-Tamar', title: 'Hajat Assayer · Tamar Caravans', assetKey: 'npc_aq_kesh', icon: '⚖️', color: '#fdba74', accent: '#3a6a8a',
    x: ZSPOT(ZD_AQ, 'kesh').x, y: ZSPOT(ZD_AQ, 'kesh').y, kind: 'npc', idleLine: 'Sesh-Ri is my cousin. She weighs gossip. I weigh rock. Both of us are worried.' },
  { id: 'aqboard', map: 'ashen_quarry', name: 'Ashwatch Duty Board', title: 'Militia Warrants', assetKey: 'npc_board', icon: '📋', color: '#38bdf8', accent: '#1e3a8a',
    x: ZSPOT(ZD_AQ, 'aqboard').x, y: ZSPOT(ZD_AQ, 'aqboard').y, kind: 'board', idleLine: 'Watch rotas, ration counts, and a long list of things not to touch in the pit.' },
  { id: 'orrin', map: 'ashen_quarry', name: 'Field-Medic Orrin', title: 'Ashwatch · Herbalism & Apothecary', assetKey: 'npc_aq_orrin', icon: '🌿', color: '#4ade80', accent: '#5a7a4a',
    x: ZSPOT(ZD_AQ, 'orrin').x, y: ZSPOT(ZD_AQ, 'orrin').y, kind: 'npc', prof: 'herbalism', idleLine: 'Crag sage grows in the ash if you know where the wind drops it. Half my kit is sage. The other half is bandages.' },
  { id: 'gruda', map: 'ashen_quarry', name: 'Sapper Gruda', title: 'Ashwatch · Mining & Smithing', assetKey: 'npc_aq_gruda', icon: '⛏️', color: '#fbbf24', accent: '#6a5a46',
    x: ZSPOT(ZD_AQ, 'gruda').x, y: ZSPOT(ZD_AQ, 'gruda').y, kind: 'npc', prof: 'mining', idleLine: 'Deepvein blasts the benches like they’re late for something. Slagsteel runs in the scars. Pick it before they bury it.' },
  { id: 'teo', map: 'ashen_quarry', name: 'Lampwarden Teo', title: 'Ashwatch · Essence & Hearthwright', assetKey: 'npc_aq_teo', icon: '🔮', color: '#c084fc', accent: '#3a3a5a',
    x: ZSPOT(ZD_AQ, 'teo').x, y: ZSPOT(ZD_AQ, 'teo').y, kind: 'npc', prof: 'essence', idleLine: 'Forge motes drift up out of the pit at night. The Compact’s lamps draw them like moths. I draw them better.' },
  { id: 'corik', map: 'ashen_quarry', name: 'Blastman Corik', title: 'Ex-Deepvein · The West Bench', assetKey: 'npc_aq_corik', icon: '🧨', color: '#fca5a5', accent: '#3f6a8a',
    x: ZSPOT(ZD_AQ, 'corik').x, y: ZSPOT(ZD_AQ, 'corik').y, kind: 'npc', idleLine: 'I cut the patch off my coat with my own knife. Best thing I ever blew up.' },
  { id: 'wren', map: 'ashen_quarry', name: 'Wren of the Ash', title: 'Plaugist · Water-Carrier', assetKey: 'npc_aq_wren', icon: '🏺', color: '#bef264', accent: '#6a6252',
    x: ZSPOT(ZD_AQ, 'wren').x, y: ZSPOT(ZD_AQ, 'wren').y, kind: 'npc', get idleLine() { return state.quests.completed.aq10_mother ? 'She sleeps now. The others are quieter. I still carry water. Somebody has to.' : 'Don’t look at my hands. Look at the water. Clean water is the only thing anybody down here wants.'; } },
  { id: 'hild', map: 'anvil_reaches', name: 'Forewoman Hild Torin', title: "Brasshollow · Free Miners' Hall", assetKey: 'npc_hild', icon: '⛏️', color: '#fb923c', accent: '#3f8f5a',
    x: ZSPOT(ZD_AR, 'hild').x, y: ZSPOT(ZD_AR, 'hild').y, kind: 'npc', get idleLine() { return state.quests.completed.ar15_down ? 'Bram sleeps fourteen hours a day and eats like a furnace. The Free Miners’ Hall has never been this loud. Thank you.' : 'My brother went down Shaft Nine with five others and the cartel wrote them off as yield loss. I never signed that.'; } },
  { id: 'bram', map: 'anvil_reaches', name: 'Bram Torin', title: 'Brasshollow · Back from Shaft Nine', assetKey: 'sprite_miner0', icon: '⛏️', color: '#86efac', accent: '#14532d',   // v0.18
    x: ZSPOT(ZD_AR, 'bram').x, y: ZSPOT(ZD_AR, 'bram').y, kind: 'npc', hidden: () => !state.quests.completed.ar15_down,
    idleLine: 'Nine years of their silver. The light up here hurts. I don’t care. Leave the door open, would you?' },
  { id: 'brin', map: 'anvil_reaches', name: 'Brin Torin', title: 'Lookout · Slag Terraces', assetKey: 'npc_brin', icon: '🔭', color: '#fdba74', accent: '#6a5a3e',
    x: ZSPOT(ZD_AR, 'brin').x, y: ZSPOT(ZD_AR, 'brin').y, kind: 'npc', idleLine: 'Aunt Hild says I watch. So I watch. Smelters pour every forty breaths. Hounds come running when they do.' },
  { id: 'mott', map: 'anvil_reaches', name: 'Quiet Mott', title: 'Debt-Miner · Station Nine', assetKey: 'npc_mott', icon: '🏷️', color: '#cbd5e1', accent: '#5a5048',
    x: ZSPOT(ZD_AR, 'mott').x, y: ZSPOT(ZD_AR, 'mott').y, kind: 'npc', idleLine: 'Tag four-four-one. Owe them eleven years. Talk low.' },
  { id: 'slagg', map: 'anvil_reaches', name: 'Slagg', title: 'Firstforged · The Scrapfield', assetKey: 'npc_slagg', icon: '🔥', color: '#fbbf24', accent: '#6a4426',
    x: ZSPOT(ZD_AR, 'slagg').x, y: ZSPOT(ZD_AR, 'slagg').y, kind: 'npc', get idleLine() { return state.quests.completed.ar15_down ? 'THE DOOR IS OPEN. I HELD IT SHUT FOR THEM FOR NINE YEARS. NOW I HOLD IT OPEN. IT IS LIGHTER.' : 'I WAS BUILT TO HOLD A DOOR. THEY TOLD ME TO HOLD IT SHUT. I STILL REMEMBER WHO WAS ON THE OTHER SIDE.'; } },
  { id: 'ketta', map: 'anvil_reaches', name: 'Drillwarden Ketta', title: 'Brasshollow · Trainer', assetKey: 'npc_ketta', icon: '🔨', color: '#86efac', accent: '#14532d',
    x: ZSPOT(ZD_AR, 'ketta').x, y: ZSPOT(ZD_AR, 'ketta').y, kind: 'trainer', idleLine: 'Kova sends me her worst. I send them back up the mountain. Most of them come down again.' },
  { id: 'bhboard', map: 'anvil_reaches', name: 'Brasshollow Notice Stone', title: "The Free Miners' Warrants", assetKey: 'npc_board', icon: '📋', color: '#38bdf8', accent: '#1e3a8a',
    x: ZSPOT(ZD_AR, 'bhboard').x, y: ZSPOT(ZD_AR, 'bhboard').y, kind: 'board', idleLine: 'Carved, not pinned: the wind up here takes paper. Bounties, a lost goat, a wedding.' },
  { id: 'venn', map: 'anvil_reaches', name: 'Crag-Herbalist Venn', title: 'Brasshollow · Herbalism & Apothecary', assetKey: 'npc_venn', icon: '🌿', color: '#4ade80', accent: '#5a4a3a',
    x: ZSPOT(ZD_AR, 'venn').x, y: ZSPOT(ZD_AR, 'venn').y, kind: 'npc', prof: 'herbalism', idleLine: 'Crag Sage grows where nothing else will. Bitter as a foreman, and twice as useful.' },
  { id: 'durra', map: 'anvil_reaches', name: 'Seam-Boss Durra', title: 'Brasshollow · Mining & Smithing', assetKey: 'npc_durra', icon: '⛏️', color: '#fbbf24', accent: '#6a4a3a',
    x: ZSPOT(ZD_AR, 'durra').x, y: ZSPOT(ZD_AR, 'durra').y, kind: 'npc', prof: 'mining', idleLine: 'Slagsteel is what you get when the smelters run too hot. The cartel calls it waste. I call it the best blade metal in Kaldera.' },
  { id: 'maelis', map: 'anvil_reaches', name: 'Forge-Sister Maelis', title: 'Brasshollow · Essence & Hearthwright', assetKey: 'npc_maelis', icon: '🔮', color: '#c084fc', accent: '#6a241c',
    x: ZSPOT(ZD_AR, 'maelis').x, y: ZSPOT(ZD_AR, 'maelis').y, kind: 'npc', prof: 'essence', idleLine: 'A forge mote is a hearth’s spark that forgot to go out. They gather where the smelters breathe.' },
  // v0.26 Drowned Basin: Reedwatch Camp (the flooded-out of Sallow and the Tamar caravans), and Lowmark (Open Hearth)
  { id: 'odile', map: 'drowned_basin', name: 'Reeve Odile Fenn', title: 'Reedwatch Camp · The Flooded-Out', assetKey: 'npc_db_odile', icon: '📒', color: '#fde68a', accent: '#5a6a5e',
    x: ZSPOT(ZD_DB, 'odile').x, y: ZSPOT(ZD_DB, 'odile').y, kind: 'npc', idleLine: 'Four hundred people, nine punts, one campfire and a ledger with every name in it. We count every night.' },
  { id: 'pell', map: 'drowned_basin', name: 'Old Pell', title: 'Reedwatch · Fisher & Eel-Trapper', assetKey: 'npc_db_pell', icon: '🎣', color: '#bae6fd', accent: '#6a5a3a',
    x: ZSPOT(ZD_DB, 'pell').x, y: ZSPOT(ZD_DB, 'pell').y, kind: 'npc', get idleLine() { return state.quests.completed.db_snapjaw ? 'Slept the whole night through. First time since I was a boy. Funny what a dead turtle does for a man.' : 'The river used to come up to my knees here. Now it barely wets my boots. Somebody is taking it.'; } },
  { id: 'sahr', map: 'drowned_basin', name: 'Sahr-Tamar', title: 'Caravan Master · Tamar Caravans', assetKey: 'npc_db_sahr', icon: '🐪', color: '#fdba74', accent: '#b88a3a',
    x: ZSPOT(ZD_DB, 'sahr').x, y: ZSPOT(ZD_DB, 'sahr').y, kind: 'npc', idleLine: 'Kesh writes that you are trouble for cartels. Good. My wagons need fewer cartels and more mud.' },
  { id: 'rwboard', map: 'drowned_basin', name: 'Reedwatch Notice Post', title: 'Camp Notices', assetKey: 'npc_board', icon: '📋', color: '#38bdf8', accent: '#1e3a8a',
    x: ZSPOT(ZD_DB, 'rwboard').x, y: ZSPOT(ZD_DB, 'rwboard').y, kind: 'board', idleLine: 'Lost punts, found boots, a rota for the fire, and a long list of names under "still missing".' },
  { id: 'hannet', map: 'drowned_basin', name: 'Stilt-Warden Hannet Crowe', title: 'Lowmark · Open Hearth', assetKey: 'npc_db_hannet', icon: '🪓', color: '#fb923c', accent: '#4a5a4e',
    x: ZSPOT(ZD_DB, 'hannet').x, y: ZSPOT(ZD_DB, 'hannet').y, kind: 'npc', get idleLine() { return state.quests.completed.db14_archive ? 'Four seals and Vass on top. When that hatch opens, Lowmark goes in first. That\'s a promise to Ennis, not to you.' : 'Lowmark stands on stilts because the ground here can\'t be trusted. Neither can anyone digging in it.'; } },
  { id: 'dace', map: 'drowned_basin', name: 'Stilt-Sergeant Dace', title: 'Lowmark · Trainer', assetKey: 'npc_db_dace', icon: '🛡️', color: '#86efac', accent: '#14532d',
    x: ZSPOT(ZD_DB, 'dace').x, y: ZSPOT(ZD_DB, 'dace').y, kind: 'trainer', idleLine: 'Fighting knee-deep is half footwork and half not falling over. I teach both.' },
  { id: 'lmboard', map: 'drowned_basin', name: 'Lowmark Duty Board', title: 'Open Hearth Warrants', assetKey: 'npc_board', icon: '📋', color: '#38bdf8', accent: '#1e3a8a',
    x: ZSPOT(ZD_DB, 'lmboard').x, y: ZSPOT(ZD_DB, 'lmboard').y, kind: 'board', idleLine: 'Stilt inspections, water-depth readings, and a list of dredges with lines through them.' },
  { id: 'tolly', map: 'drowned_basin', name: 'Tolly Marsh', title: 'Ex-Deepvein Dredgehand', assetKey: 'npc_db_tolly', icon: '⚓', color: '#fca5a5', accent: '#4a5a4e',
    x: ZSPOT(ZD_DB, 'tolly').x, y: ZSPOT(ZD_DB, 'tolly').y, kind: 'npc', idleLine: 'I tore the armband off on the gantry and threw it in the cut. Worst swim of my life. Best decision.' },
  { id: 'ennis', map: 'drowned_basin', name: 'Old Ennis Weir', title: 'Born in Sallow, YC 27', assetKey: 'npc_db_ennis', icon: '🗝️', color: '#e2e8f0', accent: '#5a5a62',
    x: ZSPOT(ZD_DB, 'ennis').x, y: ZSPOT(ZD_DB, 'ennis').y, kind: 'npc', get idleLine() { return state.quests.completed.db_bellringer ? 'No bell last night. I slept like I was a girl again, on Canal Street, before the water.' : 'I was one year old when the water came. I still know every street. I just can\'t walk them.'; } },
  { id: 'osk_depot', map: 'millward', name: 'Signalman Osk', title: 'Coal Bunker · Millward Depot', assetKey: 'npc_osk', icon: '🚦', color: '#f87171', accent: '#1e3a8a',
    x: 5.4 * TILE, y: 28.4 * TILE, kind: 'npc', idleLine: 'That console by the chute is my old lever frame. Throw the big red one and the whole shed starts over. Don’t ask how.' }
];
