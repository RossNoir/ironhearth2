// Project Ironhearth · data/quests-vale.js: Thornmere Vale quests.
import { state } from '../core/state.js';
import { gearName, makeItem } from '../items/loot.js';
import { getPlayer } from '../core/helpers.js';
import { QUEST_DEFS } from './quests.js';

// ---------------- v0.10: Thornmere Vale (Lv 7-12) ----------------
// Story: Meridian seized Millward Depot, is draining Thornmere's Hearthcraft through its pylons into new "draw-cells",
// and dumps the spent cells in the Seep. Chains: Reeve (story) · Pell (farms) · Sesh-Ri (assay & the recharge secret) · Osk (the yard) · board.
export const valeGear = (slot, rarity, names) => () => {
  const cls = getPlayer().cls, it = makeItem(cls, slot, rarity, Math.max(7, state.level), typeof names === 'string' ? names : gearName(names, cls, slot));
  it.uid = 'q_' + Date.now() + '_' + Math.floor(Math.random() * 999); if (slot === 'ring') it.classes = null; return it;
};
Object.assign(QUEST_DEFS, {
  tv1_slide: {
    id: 'tv1_slide', title: 'The Mill-Race Road', giverId: 'tessa', turnInId: 'reeve', type: 'story', repeatable: false, prereq: 'q_thornmere',
    objectives: [
      { id: 'rubble', type: 'inspect', target: 'rubble', label: 'Rockslide boulders shifted (end of the south road)', required: 3 },
      { id: 'crossing', type: 'visit', target: 'tv_crossing', label: 'Reach Thornmere Crossing', required: 1 }
    ],
    dialogue: {
      offer: 'The rail crew’s been picking at that rockslide for a week. Follow the south branch past Cinder Run to the very end and help them shift the three big boulders. Then go on down to Thornmere Crossing. Reeve Maddock should hear that Ironhearth hasn’t forgotten them.',
      progress: 'The rockslide is at the far south end of the road, past Cinder Run. Shift the boulders, then follow the vale road south.',
      turnIn: 'Tessa sent you? Then the road’s open, and someone up north still remembers we’re here. Welcome to Thornmere. Mind where you step. The fields bite now.'
    },
    rewards: { gold: 45, tokens: 0, potions: 1, mats: null, gear: null }
  },
  tv2_power: {
    id: 'tv2_power', title: 'Throttled', giverId: 'reeve', type: 'story', repeatable: false, prereq: 'tv1_slide',
    objectives: [
      { id: 'meter', type: 'inspect', target: 'meter', label: 'Meridian throttle boxes smashed', required: 3 },
      { id: 'warden', type: 'kill', target: 'warden', label: 'Line Wardens driven off', required: 4 }
    ],
    dialogue: {
      offer: 'Meridian ran their pylons along our ridge last spring, "to bring the Grid to Thornmere". Now they throttle our lamps every night to keep the price up. Their lock-boxes sit under the first pylons east of here. Smash three, and show their Line Wardens we notice.',
      progress: 'Follow the ridge road east from the Crossing. The throttle boxes sit under the first three pylons.',
      turnIn: 'Lights in every window tonight. They’ll fix it by morning, but for one night Thornmere remembered what a lamp is for.'
    },
    rewards: { gold: 50, tokens: 0, potions: 0, mats: null, gear: valeGear('armor', 'uncommon', { vanguard: 'Crossing Militia Hauberk', arcanist: 'Lamplit Robe', mender: 'Reeve’s Jerkin' }) }
  },
  tv_b1: {
    id: 'tv_b1', title: 'Thorns in the Furrows', giverId: 'pell', type: 'story', repeatable: false, prereq: 'tv1_slide',
    objectives: [{ id: 'thorn', type: 'kill', target: 'thornling', label: 'Thornlings cut down', required: 6 }],
    dialogue: {
      offer: 'Those aren’t weeds. Three weeks ago the east field started sprouting stalks that get up and walk. They’ve already put my hound in the ground. Cut six of them down before they reach the house.',
      progress: 'The Thornlings walk the grey fields east and south of the farm track.',
      turnIn: 'Six. Burn the stalks or they stand back up. ...Thank you. Truly.'
    },
    rewards: { gold: 40, tokens: 0, potions: 0, mats: null, gear: valeGear('weapon', 'uncommon', { vanguard: 'Hedge-Cutter’s Blade', arcanist: 'Rowan Stave', mender: 'Thresher’s Flail' }) }
  },
  tv_bounty1: {
    id: 'tv_bounty1', title: 'Warrant: Briar Wolves', giverId: 'tvboard', type: 'bounty', repeatable: false, prereq: 'tv1_slide',
    objectives: [{ id: 'briar', type: 'kill', target: 'briarwolf', label: 'Briar Wolves culled in the North Meadow', required: 6 }],
    dialogue: {
      offer: 'WARRANT (Reeve’s seal): Briar wolves are taking sheep from the North Meadow, west of the vale road. Cull six. Payment on return.',
      progress: 'The North Meadow lies west of the vale road, north of the river.',
      turnIn: 'Warrant stamped. The shepherds will sleep tonight.'
    },
    rewards: { gold: 45, tokens: 0, potions: 1, mats: null, gear: null }
  },
  tv3_osk: {
    id: 'tv3_osk', title: 'The Last Signalman', giverId: 'reeve', turnInId: 'osk', type: 'story', repeatable: false, prereq: 'tv2_power',
    objectives: [
      { id: 'yard', type: 'visit', target: 'tv_yard', label: 'Reach Millward Yard', required: 1 },
      { id: 'osk', type: 'talk', target: 'osk', label: 'Find Signalman Osk', required: 1 }
    ],
    dialogue: {
      offer: 'Millward Depot was ours: the last rail yard the Open Hearth ran this side of the Greyspine. Two weeks ago Meridian walked in with a writ and a wall of Line Wardens, and nobody’s come out since. One signalman got word to us. Osk. He’s hiding by the yard, south of the east bridge. Find him.',
      progress: 'Take the ridge road east, cross the east bridge and follow the road south to Millward Yard. Osk hides by the shed at the yard’s edge.',
      turnIn: 'Keep your voice down. You’re from the Crossing? Good. I’ve been living on signal-hut biscuits for nine days. Listen: they aren’t running power through Millward. They’re running freight.'
    },
    rewards: { gold: 35, tokens: 0, potions: 0, mats: null, gear: null }
  },
  tv_b2: {
    id: 'tv_b2', title: 'Blighted Harvest', giverId: 'pell', type: 'story', repeatable: false, prereq: 'tv_b1',
    objectives: [{ id: 'crop', type: 'inspect', target: 'crop', label: 'Blighted crop samples cut', required: 5 }],
    dialogue: {
      offer: 'If I send samples to Mira in Ironhearth she can tell what’s in the soil. Cut me five blighted stalks from the grey fields, the ones with green rot in the heads. Gloves, mind.',
      progress: 'The grey fields are east and south of the farmhouse. Look for the stalks glowing green.',
      turnIn: 'Grey right down to the root. That’s not blight. That’s Fallow. Something’s in the water.'
    },
    rewards: { gold: 45, tokens: 0, potions: 1, mats: { herb: 3 }, gear: null }
  },
  tv4_manifest: {
    id: 'tv4_manifest', title: 'Freight Manifests', giverId: 'osk', type: 'story', repeatable: false, prereq: 'tv3_osk',
    objectives: [
      { id: 'manifest', type: 'inspect', target: 'manifest', label: 'Freight manifests torn from crates', required: 4 },
      { id: 'warden', type: 'kill', target: 'warden', label: 'Yard Line Wardens defeated', required: 5 }
    ],
    dialogue: {
      offer: 'Every train into Millward now is sealed: Meridian cars, Meridian locks. The manifests are nailed to the crates. Bring me four. If the Wardens see you, make sure they can’t tell anyone.',
      progress: 'The freight crates are stacked around the yard, between and beside the tracks.',
      turnIn: '"Spent cells, Grade C. Destination: Seep Holding." The Seep. That’s the old gravel pit south of the river road. They aren’t shipping power through Thornmere. They’re dumping it here.'
    },
    rewards: { gold: 60, tokens: 0, potions: 0, mats: null, gear: valeGear('boots', 'uncommon', { vanguard: 'Yard Warden’s Greaves', arcanist: 'Cinder-Step Slippers', mender: 'Signal-Walker Boots' }) }
  },
  tv_b3: {
    id: 'tv_b3', title: 'Fouled Water', giverId: 'pell', turnInId: 'reeve', type: 'story', repeatable: false, prereq: 'tv_b2',
    objectives: [
      { id: 'sluice', type: 'inspect', target: 'sluice', label: 'Mill-race sluice gate checked', required: 1 },
      { id: 'mire', type: 'kill', target: 'mireboar', label: 'Seep-mire boars culled', required: 5 }
    ],
    dialogue: {
      offer: 'If it’s in the water, it comes down the mill-race. Check the sluice gate by the old mill, west along the river road, and thin out those sick boars wallowing on the banks. Then tell the Reeve. He won’t hear it from me.',
      progress: 'The Mill-Race Mill stands on the river road, far west. The sluice is beside the waterwheel. The mire boars wallow along both banks.',
      turnIn: 'The sluice runs green? Then every field from the mill to the farms has been drinking Fallow for a month. Pell was right. I owe her an apology, and the whole vale an answer.'
    },
    rewards: { gold: 55, tokens: 0, potions: 1, mats: null, gear: null }
  },
  tv_c1: {
    id: 'tv_c1', title: 'Cold Cores', giverId: 'sesh', type: 'story', repeatable: false, prereq: 'tv2_power',
    objectives: [{ id: 'hollow', type: 'kill', target: 'hollow', label: 'Hollowforged Laborers stilled', required: 5 }],
    dialogue: {
      offer: 'Sesh-Ri, assayer, of the Tamar caravans. Meridian’s labor golems work the far end of the ridge: Hollowforged, empty-headed things. Their cells are cartel standard, and I want to know what is left in one after a season’s work. Still five, and I will read the cores.',
      progress: 'The Hollowforged work the east end of Pylon Ridge, beyond the last Wardens.',
      turnIn: 'Half charge. Every one. They swap the cells at half and throw the rest in a pit. Wasteful, or deliberate. I begin to think deliberate.'
    },
    rewards: { gold: 55, tokens: 0, potions: 0, mats: null, gear: valeGear('ring', 'uncommon', 'Tamar Glass Ring') }
  },
  tv5_seep: {
    id: 'tv5_seep', title: 'What the Trains Carry', giverId: 'osk', turnInId: 'reeve', type: 'story', repeatable: false, prereq: 'tv4_manifest',
    objectives: [
      { id: 'seep', type: 'visit', target: 'tv_seep', label: 'Find Seep Holding', required: 1 },
      { id: 'crates', type: 'inspect', target: 'cellcrate', label: 'Meridian cell crates logged', required: 3 },
      { id: 'plaugist', type: 'kill', target: 'plaugist', label: 'Plaugist scavengers driven off', required: 5 }
    ],
    dialogue: {
      offer: 'Go and see it with your own eyes, then tell the Reeve. The Seep is down the gravel cut south of the river road. Count the crates. And watch for the Plaugist: people who lived too close to a dump. Not all of them are hostile, but the ones out there are hungry.',
      progress: 'Take the gravel cut south from the river road, east of the vale bridge. The crates are stacked where the cut opens into the pit.',
      turnIn: 'Seep Holding. A Meridian dump in the middle of our vale, and the Grid billing us for the lamps it poisons. ...No. This ends.'
    },
    rewards: { gold: 70, tokens: 0, potions: 1, mats: null, gear: valeGear('weapon', 'rare', { vanguard: 'Reeve’s Oathblade', arcanist: 'Millrace Focus', mender: 'Harvest-Moon Mace' }) }
  },
  tv_c2: {
    id: 'tv_c2', title: 'Charge Readings', giverId: 'sesh', type: 'story', repeatable: false, prereq: 'tv_c1',
    objectives: [{ id: 'pylon', type: 'inspect', target: 'pylon', label: 'Pylon charge readings taken', required: 4 }],
    dialogue: {
      offer: 'Now the pylons. Hold my glass to the insulators on four of the eastern pylons. If the Grid is sending power into Thornmere, the glass shows gold. If it is taking power out, it shows blue.',
      progress: 'The eastern pylons stand along the far end of the ridge road and down toward the river.',
      turnIn: 'Blue. All four. They are not powering the vale, they are draining it: the Crossing’s hearths, the mill, even the old charms on the barn doors. Someone has found a way to pull Hearthcraft into a cell.'
    },
    rewards: { gold: 60, tokens: 1, potions: 0, mats: null, gear: null }
  },
  tv_bounty2: {
    id: 'tv_bounty2', title: 'Warrant: Line Wardens', giverId: 'tvboard', type: 'bounty', repeatable: true, prereq: 'tv3_osk',
    objectives: [{ id: 'warden', type: 'kill', target: 'warden', label: 'Line Wardens discouraged', required: 6 }],
    dialogue: {
      offer: 'WARRANT (Reeve’s seal, unofficial): Line Wardens are stopping carts on the ridge road and "inspecting" them. Discourage six. The Reeve pays from his own purse. Repeatable.',
      progress: 'Line Wardens patrol Pylon Ridge and Millward Yard.',
      turnIn: 'Six fewer Wardens on the road. The carters say thank you, quietly.'
    },
    rewards: { gold: 50, tokens: 0, potions: 0, mats: null, gear: null }
  },
  tv_b4: {
    id: 'tv_b4', title: 'Mother Silt', giverId: 'pell', type: 'story', repeatable: false, prereq: 'tv5_seep',
    objectives: [{ id: 'silt', type: 'kill', target: 'silt', label: 'Mother Silt stopped', required: 1 }],
    dialogue: {
      offer: 'The Plaugist out at the Seep follow one of their own: a great swollen woman they call Mother Silt. She sends the others to the farms at night for food. I’m not asking you to hate her. I’m asking you to stop her. Take friends: she calls the Fallow up out of the mud.',
      progress: 'Mother Silt keeps to the largest pool in the middle of the Seep. Interrupt her Fallow Surge.',
      turnIn: '...Thank you. I hope wherever she’s gone, the water’s clean.'
    },
    rewards: { gold: 70, tokens: 1, potions: 1, mats: null, gear: valeGear('ring', 'rare', 'Silt-Mother’s Charm') }
  },
  tv_seep2: {
    id: 'tv_seep2', title: 'Seal the Seep', giverId: 'sesh', type: 'story', repeatable: false, prereq: 'tv_c2',
    objectives: [
      { id: 'drum', type: 'inspect', target: 'drum', label: 'Leaking cell drums sealed', required: 4 },
      { id: 'plaugist', type: 'kill', target: 'plaugist', label: 'Plaugist scavengers driven off', required: 6 }
    ],
    dialogue: {
      offer: 'Hajat glass-wax seals a cracked cell for a season. Not a cure, but the farms get a summer. Take these pots to the Seep and seal four of the worst drums. The scavengers will not thank you. They live off what leaks.',
      progress: 'The leaking drums are scattered across the Seep, south of the river road.',
      turnIn: 'Four drums sealed. The mill-race will run clearer by the next moon. A season is not nothing.'
    },
    rewards: { gold: 70, tokens: 0, potions: 2, mats: null, gear: null }
  },
  tv6_sorrel: {
    id: 'tv6_sorrel', title: 'Line-Captain Sorrel', giverId: 'reeve', type: 'story', repeatable: false, prereq: 'tv5_seep',
    objectives: [{ id: 'sorrel', type: 'kill', target: 'sorrel', label: 'Line-Captain Sorrel defeated', required: 1 }],
    dialogue: {
      offer: 'The officer who holds Millward Yard is Line-Captain Sorrel. She signed the writ. She signs every shipment into the Seep. Take a full crew to the yard and bring her down. Then we talk about getting inside that depot.',
      progress: 'Sorrel stands guard on the tracks before the depot’s great doors. Interrupt her Grid Discharge.',
      turnIn: 'Her orders were in her coat. "Depot Nine: extraction trial. Load draw-cells from the Thornmere pylons. Ship east, Halcyon buyer." They’re selling our Hearthcraft across the mountains.'
    },
    rewards: { gold: 90, tokens: 1, potions: 0, mats: null, gear: valeGear('armor', 'rare', { vanguard: 'Sorrel’s Grid-Plate', arcanist: 'Line-Captain’s Greatcoat', mender: 'Warden-Breaker Vest' }) }
  },
  tv_c3: {
    id: 'tv_c3', title: 'A Cell That Remembers', giverId: 'sesh', type: 'story', repeatable: false, prereq: 'tv_c2',
    objectives: [
      { id: 'relay', type: 'inspect', target: 'relay', label: 'Ridge relay opened', required: 1 },
      { id: 'hollow', type: 'kill', target: 'hollow', label: 'Hollowforged stilled (ridge or yard)', required: 4 }
    ],
    dialogue: {
      offer: 'The eastern pylons feed a relay box where the line turns south toward the river. Open it and bring me its master cell. The Hollowforged carry the same draw-cells: still four more so I can compare.',
      progress: 'The relay sits where the pylon line turns south, above the river at the ridge’s east end.',
      turnIn: 'Feel it. Warm. A cartel cell, warm with Hearthcraft. They have made a cell that can be filled from a living hearth. And if a cell can be filled, it can be refilled. Everything the cartels say about spent cells is a lie.'
    },
    rewards: { gold: 80, tokens: 1, potions: 1, mats: null, gear: null }
  },
  tv7_depot: {
    id: 'tv7_depot', title: 'The Gates of Millward', giverId: 'reeve', turnInId: 'osk', type: 'story', repeatable: false, prereq: 'tv6_sorrel',
    objectives: [{ id: 'gate', type: 'inspect', target: 'gate', label: 'Depot doors examined', required: 1 }],
    dialogue: {
      offer: 'With Sorrel gone the yard is ours, all but the depot itself. Go and look at those doors, then find Osk. If anyone knows a way into that shed, it’s him.',
      progress: 'The depot’s great doors face the tracks in Millward Yard. Osk waits by the shed at the yard’s west edge.',
      turnIn: 'Meridian seals on every bay. Cell-locked: no key, no lever. But I drove engines into that shed for twenty years, and there’s a coal chute they never sealed. Give me a moment to clear it, and get your crew ready.'
    },
    rewards: { gold: 60, tokens: 1, potions: 0, mats: null, gear: null }
  },
  // ---- v0.12 Millward Depot (dungeon)
  tv8_chute: {
    id: 'tv8_chute', title: 'Down the Chute', giverId: 'osk', turnInId: 'osk_depot', type: 'story', repeatable: false, prereq: 'tv7_depot',
    objectives: [{ id: 'bunker', type: 'visit', target: 'md_bunker', label: 'Drop into the Coal Bunker', required: 1 }],
    dialogue: {
      offer: 'Chute’s clear. It drops you into the coal bunker, behind every seal Meridian bolted on. This isn’t a yard patrol: take two blades with you at least. I’ll follow you down.',
      progress: 'The coal chute is on the west wall of the depot, by the tracks in Millward Yard. Osk meets you at the bottom.',
      turnIn: 'Still in one piece? Good. Mind the stokers: Meridian rewired our coal-golems and they throw what they shovel. Watch the floor. When it glows red, move.'
    },
    rewards: { gold: 30, tokens: 0, potions: 1, mats: null, gear: null }
  },
  tv9_nine: {
    id: 'tv9_nine', title: 'Depot Nine', giverId: 'osk_depot', turnInId: 'reeve', type: 'story', repeatable: false, prereq: 'tv8_chute',
    objectives: [
      { id: 'oldnine', type: 'kill', target: 'oldnine', label: 'Old Nine stopped (Engine Shed)', required: 1 },
      { id: 'ivet', type: 'kill', target: 'ivet', label: 'Cell-Matron Ivet defeated (Charging Hall)', required: 1 },
      { id: 'prest', type: 'kill', target: 'prest', label: 'Chief Engineer Prest defeated (Extraction Chamber)', required: 1 }
    ],
    dialogue: {
      offer: 'That’s our shed. Old Nine still works the turntable, only now it wears a Meridian visor. Past it, Ivet runs the charging hall. At the end of the line, Prest and his Draw Engine. Break all three and Depot Nine goes dark.',
      progress: 'Old Nine is in the Engine Shed, Ivet in the Charging Hall, Prest in the Extraction Chamber at the far east end. Step out of red ground; interrupt the big casts.',
      turnIn: 'Osk sent word up the line before you were halfway back. The pylons are dark and the hearth-glass is coming home. Thornmere owes you its lamps.'
    },
    rewards: { gold: 150, tokens: 2, potions: 2, mats: null, gear: valeGear('boots', 'rare', { vanguard: 'Turntable Sabatons', arcanist: 'Charging-Hall Slippers', mender: 'Signal-Crew Boots' }) }
  },
  tvd_crew: {
    id: 'tvd_crew', title: 'The Signal Crew', giverId: 'osk_depot', type: 'story', repeatable: false, prereq: 'tv8_chute',
    objectives: [{ id: 'cage', type: 'inspect', target: 'cage', label: 'Signal crew freed (Storage Bay)', required: 3 }],
    dialogue: {
      offer: 'My crew never came out. Meridian keeps “uncooperative staff” in cell-locked cages in the storage bay, south off the charging hall. Short the locks and get them to the chute.',
      progress: 'The Storage Bay is through the south door of the Charging Hall.',
      turnIn: 'Tam, Bettany, old Hask. All three. I’d given up on Hask. Here: his lamp-ring. He wants you to have it.'
    },
    rewards: { gold: 60, tokens: 0, potions: 2, mats: null, gear: valeGear('ring', 'rare', 'Signalman’s Lamp-Ring') }
  },
  tvd_cells: {
    id: 'tvd_cells', title: 'Charged Cells', giverId: 'sesh', type: 'story', repeatable: false, prereq: 'tv7_depot',
    objectives: [{ id: 'cellrack', type: 'inspect', target: 'cellrack', label: 'Charged draw-cells pulled (Charging Hall racks)', required: 4 }],
    dialogue: {
      offer: 'If the signalman has a way in, take my jars. The racks in their charging hall hold cells filled from your own hearths. Bring me four, still full. With those I can prove to every town in Kaldera that a cell can be refilled.',
      progress: 'The draw-cell racks line the north wall of the Charging Hall, deep inside Millward Depot.',
      turnIn: 'Still warm. Four cells of Thornmere’s own fire. The cartels will call it theft. Let them explain to a courtroom how you steal what was yours.'
    },
    rewards: { gold: 70, tokens: 1, potions: 1, mats: null, gear: null }
  }
});
