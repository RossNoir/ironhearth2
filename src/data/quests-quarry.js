// Project Ironhearth · data/quests-quarry.js: Ashen Quarry quests.
import { state } from '../core/state.js';
import { gearName, makeItem } from '../items/loot.js';
import { getPlayer } from '../core/helpers.js';
import { QUEST_DEFS } from './quests.js';

// ---------------- ASHEN QUARRY QUESTS (v0.20 · Lv 15-18) ----------------
export const quarryGear = (slot, rarity, names) => () => {
  const cls = getPlayer().cls, it = makeItem(cls, slot, rarity, Math.max(15, state.level), typeof names === 'string' ? names : gearName(names, cls, slot));
  it.uid = 'q_' + Date.now() + '_' + Math.floor(Math.random() * 999); if (slot === 'ring') it.classes = null; return it;
};
Object.assign(QUEST_DEFS, {
  aq0_east: {
    id: 'aq0_east', title: 'East of the Ridge', giverId: 'sesh', turnInId: 'marr', type: 'story', repeatable: false, prereq: 'ar_halcyon', minLevel: 15,
    objectives: [{ id: 'watch', type: 'visit', target: 'aq_ashwatch', label: 'Reach Ashwatch (ridge road east out of Thornmere)', required: 1 }],
    dialogue: {
      offer: 'The Compact charter Mott copied has been everywhere I have been. My cousin Kesh writes from the Ashen Quarry: Halcyon wagons roll in empty and leave heavy, and Deepvein blasts the benches day and night. The Open Hearth has put a militia post on the rim, Ashwatch. Take the ridge road east. Captain Marr should see the charter. So should you.',
      progress: 'Follow the ridge road east under the pylons, past the end of Thornmere, to the Ashen Quarry. Ashwatch is the palisade on the rim.',
      turnIn: 'A Compact seal on a Deepvein contract, witnessed by Meridian. The Hearth Council will want this framed. I want it understood. Welcome to Ashwatch. Don’t drink the water.'
    },
    rewards: { gold: 80, tokens: 1, potions: 1, mats: null, gear: null }
  },
  aq1_picket: {
    id: 'aq1_picket', title: 'Picket Duty', giverId: 'marr', type: 'story', repeatable: false, prereq: 'aq0_east',
    objectives: [{ id: 'vult', type: 'kill', target: 'vulture', label: 'Ash Vultures driven off the supply road', required: 8 }],
    dialogue: {
      offer: 'Our supplies come up the ridge road on two carts a week. The vultures here learned that carts mean mules, and mules mean dinner. They have taken one mule and half a quartermaster. Thin them out along the rim.',
      progress: 'Ash Vultures circle the whole rim: west by the rim works, north along the road, east beyond the Compact camp.',
      turnIn: 'The carters will stop flinching at shadows. Good. Now for the shadows that matter.'
    },
    rewards: { gold: 90, tokens: 0, potions: 1, mats: null, gear: null }
  },
  aq2_charges: {
    id: 'aq2_charges', title: 'Count the Charges', giverId: 'marr', type: 'story', repeatable: false, prereq: 'aq0_east',
    objectives: [{ id: 'sheds', type: 'inspect', target: 'shed', label: 'Deepvein blasting sheds searched (west rim works)', required: 3 }],
    dialogue: {
      offer: 'Deepvein claims it is quarrying. Quarrymen blast twice a day. Deepvein blasts every hour. Their blasting sheds stand along the west rim. Get inside three and count what they keep. The blasters guarding them will not invite you in.',
      progress: 'The blasting sheds are on the west rim, along the track south of Ashwatch. Deepvein Blasters guard them: watch for their thrown charges.',
      turnIn: 'Twice what a quarry needs, and the wrong kind. That is not quarrying. That is stripping the benches before somebody else can. Someone down there knows why. I have a name.'
    },
    rewards: { gold: 100, tokens: 1, potions: 0, mats: null, gear: quarryGear('boots', 'uncommon', { vanguard: 'Rim-Patrol Sabatons', arcanist: 'Ash-Walker Slippers', mender: 'Picket Boots', ranger: 'Ridge Tracker Boots', con: 'Soft-Ash Shoes' }) }
  },
  aq3_corik: {
    id: 'aq3_corik', title: 'A Man Who Cut His Patch Off', giverId: 'marr', type: 'story', repeatable: false, prereq: 'aq2_charges',
    objectives: [{ id: 'corik', type: 'talk', target: 'corik', label: 'Find Blastman Corik on the west bench', required: 1 }],
    dialogue: {
      offer: 'One of Deepvein’s blastmen walked out of their camp three days ago and didn’t come to us either. Corik. He is hiding in a shed on the west bench, the first terrace down. Take the haul road down the north ramp, then follow it west. Bring him a reason to talk.',
      progress: 'Down the north ramp onto the first bench, then west along the haul road. Corik is by the blasting shed on the west bench.',
      turnIn: 'Marr sent you? Then she can have it. They’re not blasting for stone. They’re blasting for a seam that runs under the Assay House. Halcyon pays by the depth.'
    },
    rewards: { gold: 60, tokens: 0, potions: 1, mats: null, gear: null }
  },
  aq4_fuses: {
    id: 'aq4_fuses', title: 'Pull the Fuses', giverId: 'corik', type: 'story', repeatable: false, prereq: 'aq3_corik',
    objectives: [
      { id: 'fuse', type: 'inspect', target: 'charge', label: 'Charge stacks made safe on the benches', required: 4 },
      { id: 'blast', type: 'kill', target: 'blaster', label: 'Deepvein Blasters stopped', required: 6 }
    ],
    dialogue: {
      offer: 'Tonight they set the big stacks. If those go, the west bench comes down on the Plaugist at the bottom, and Deepvein writes it up as rock-fall. I know where the stacks are. I can’t go back there. You can. Pull the fuses. Stop the men lighting them.',
      progress: 'Charge stacks sit on both benches: the west bench, the north bench above it, the east bench and the south bench. Blasters throw charges: step out of the red.',
      turnIn: 'No rock-fall tonight. They’ll know it was someone who knew the stacks. Fine. I’m done hiding in sheds.'
    },
    rewards: { gold: 130, tokens: 1, potions: 1, mats: null, gear: null }
  },
  aq_crushers: {
    id: 'aq_crushers', title: 'Stone-Breakers', giverId: 'corik', type: 'story', repeatable: false, prereq: 'aq3_corik',
    objectives: [{ id: 'crush', type: 'kill', target: 'crusher', label: 'Hollowforged Crushers broken', required: 6 }],
    dialogue: {
      offer: 'The crushers do what the blasters can’t: grind the benches down to the seam, one maul-swing at a time. No minds in them, nothing to talk to. Break six. Watch for the overhead swing: it hits like a falling bench. Interrupt it or get clear.',
      progress: 'Hollowforged Crushers work both benches, most of them on the lower one. Interrupt their Crushing Blow.',
      turnIn: 'Six fewer hammers. The benches will hold a little longer.'
    },
    rewards: { gold: 120, tokens: 1, potions: 0, mats: null, gear: null }
  },
  aq_ninefold: {
    id: 'aq_ninefold', title: 'Old Ninefold', giverId: 'corik', type: 'story', repeatable: false, prereq: 'aq4_fuses', dungeon: true,
    objectives: [{ id: 'nine', type: 'kill', target: 'ninefold', label: 'Old Ninefold brought down (east side, lower bench)', required: 1 }],
    dialogue: {
      offer: 'Ninefold was the first excavator they walked into this pit. Bucket-wheel the size of a house, nine buckets, never stops. Now it’s cutting through the lower bench toward the floor, and anything in front of its wheel goes into a bucket. Bring a crew. Spread out when it sweeps.',
      progress: 'Old Ninefold grinds along the east side of the lower bench, near the south-east corner. Its Bucket Sweep hits everyone near it.',
      turnIn: 'It stopped. First time in eleven years. I didn’t think I’d miss the noise.'
    },
    rewards: { gold: 160, tokens: 2, potions: 1, mats: null, gear: quarryGear('weapon', 'rare', { vanguard: 'Ninefold Bucket-Edge', arcanist: 'Wheelhouse Rod', mender: 'Excavator’s Mace', ranger: 'Bucket-Tooth Bow', con: 'Ninefold Shiv' }) }
  },
  aq5_camp: {
    id: 'aq5_camp', title: 'Lamps on the Rim', giverId: 'marr', type: 'story', repeatable: false, prereq: 'aq4_fuses',
    objectives: [{ id: 'plate', type: 'inspect', target: 'plate', label: 'Halcyon survey plates taken from the camp', required: 3 }],
    dialogue: {
      offer: 'Corik says Halcyon pays by the depth. The Compact surveys every vein from their camp on the east rim, and they write it on brass plates beside each survey tripod. I want three plates. Their wardens will object. Their surveyors will patch the wardens up. Hit the surveyors first.',
      progress: 'The Halcyon Expedition Camp is on the east rim, down the camp road. Survey plates hang on the tripods. Interrupt the Surveyors’ Recalibrate.',
      turnIn: 'Numbers. Hundreds of them, in Compact script. I can’t read it. I know who can.'
    },
    rewards: { gold: 140, tokens: 1, potions: 1, mats: null, gear: null }
  },
  aq6_samples: {
    id: 'aq6_samples', title: 'Assay This', giverId: 'kesh', type: 'story', repeatable: false, prereq: 'aq5_camp',
    objectives: [{ id: 'surv', type: 'kill', target: 'surveyor', label: 'Assay satchels taken from Halcyon Surveyors', required: 6 }],
    dialogue: {
      offer: 'These plates are yields, depth by depth. They fall off very fast. To be sure, I need what the surveyors carry: their sample satchels, rock from every vein they test. Six satchels. The surveyors will not give them up, and they mend each other unless you interrupt.',
      progress: 'Halcyon Surveyors walk the Compact camp on the east rim. Interrupt their Recalibrate, or they heal the Wardens.',
      turnIn: 'I weighed every stone twice. The veins are nearly empty. Not this pit. All of them. The cartels have known for years. This is the last good rock in Kaldera, and they are racing each other to dig it.'
    },
    rewards: { gold: 150, tokens: 1, potions: 1, mats: null, gear: quarryGear('ring', 'rare', { vanguard: 'Assayer’s Signet', arcanist: 'Assayer’s Signet', mender: 'Assayer’s Signet', ranger: 'Assayer’s Signet', con: 'Assayer’s Signet' }) }
  },
  aq7_corvane: {
    id: 'aq7_corvane', title: 'The Surveyor-Captain', giverId: 'marr', type: 'story', repeatable: false, prereq: 'aq6_samples', dungeon: true,
    objectives: [{ id: 'corv', type: 'kill', target: 'corvane', label: 'Surveyor-Captain Corvane defeated', required: 1 }],
    dialogue: {
      offer: 'If Kesh is right, Halcyon isn’t buying ore. It’s buying the last of it, so nobody else can have any. The woman who decides which veins they buy is Surveyor-Captain Ilse Corvane. She runs the camp from the middle of it, and her lamp barrage lights up a whole crew at once. Spread out. Bring her orders back.',
      progress: 'Surveyor-Captain Corvane stands in the middle of the Halcyon camp, among the survey tripods. Spread out for her Lamp Barrage.',
      turnIn: 'Her orders: "Secure the Assay House vault before the Accord parties. Records first, then the seam." The Accord. I’ve heard that word once before, from an Ironhearth councillor who never said it again.'
    },
    rewards: { gold: 200, tokens: 2, potions: 2, mats: null, gear: quarryGear('armor', 'rare', { vanguard: 'Ashwatch Plate', arcanist: 'Lampsilk Robes', mender: 'Field-Chaplain’s Mail', ranger: 'Rimstalker Leathers', con: 'Compact-Cut Coat' }) }
  },
  aq8_wren: {
    id: 'aq8_wren', title: 'The Water-Carrier', giverId: 'marr', turnInId: 'wren', type: 'story', repeatable: false, prereq: 'aq7_corvane',
    objectives: [{ id: 'wren', type: 'talk', target: 'wren', label: 'Find the Plaugist water-carrier on the lower bench', required: 1 }],
    dialogue: {
      offer: 'The vault is on the pit floor, and the pit floor belongs to the Plaugist. My scouts have seen a woman carrying water up from the bottom, every day, to the lower bench and back. She has never attacked anyone. Find her before we march anyone down there.',
      progress: 'Take the west ramp down to the lower bench and follow the haul road north. The water-carrier waits near the ramp to the floor.',
      turnIn: 'You came down with your sword sheathed. That is rare. I’m Wren. Before you go further, you should know what is at the bottom, and why.'
    },
    rewards: { gold: 80, tokens: 0, potions: 1, mats: null, gear: null }
  },
  aq9_cells: {
    id: 'aq9_cells', title: 'Where the Ash Comes From', giverId: 'wren', type: 'story', repeatable: false, prereq: 'aq8_wren',
    objectives: [{ id: 'cells', type: 'inspect', target: 'cells', label: 'Spent cell heaps on the floor read', required: 4 }],
    dialogue: {
      offer: 'We were quarry families. Then the cartel wagons started tipping spent cells into the pit, because a pit is a hole and nobody asks what goes in a hole. The sludge got into the water, and the water got into us. Read the stamps on the heaps. Then tell me we did this to ourselves.',
      progress: 'Spent cell heaps lie in the four corners of the pit floor. The Ashlungs cough clouds of ash: move out of them. Cell-Eaters leap at whoever stands back.',
      turnIn: 'Lumen made them. Meridian charged them. Deepvein dug the hole they dumped them in. And Halcyon wants the rock under it. Every one of them has a hand in this.'
    },
    rewards: { gold: 160, tokens: 1, potions: 1, mats: null, gear: null }
  },
  aq10_mother: {
    id: 'aq10_mother', title: 'Mother Ash', giverId: 'wren', type: 'story', repeatable: false, prereq: 'aq9_cells', dungeon: true,
    objectives: [{ id: 'mother', type: 'kill', target: 'motherash', label: 'Mother Ash put to rest', required: 1 }],
    dialogue: {
      offer: 'Mother Ash took us in when the first of us changed. She was kind. Now the cells have grown into her head, and she sends the others at anything that moves, even me. She would hate what she has become. Please. Put her to rest. Bring friends. When she raises the Fallow Bloom, scatter.',
      progress: 'Mother Ash keeps to the north-east of the pit floor, past the Assay House. Spread out when she raises the Fallow Bloom.',
      turnIn: 'She is quiet. Thank you. Go to your vault. And if there is anything inside about the cells, about who knew, bring it into the light.'
    },
    rewards: { gold: 220, tokens: 2, potions: 2, mats: null, gear: quarryGear('boots', 'rare', { vanguard: 'Ashen Greaves', arcanist: 'Sludge-Proof Slippers', mender: 'Water-Carrier’s Boots', ranger: 'Pitfloor Treads', con: 'Silent Ash Boots' }) }
  },
  aq11_vault: {
    id: 'aq11_vault', title: 'The Assay House', giverId: 'wren', turnInId: 'marr', type: 'story', repeatable: false, prereq: 'aq10_mother',
    objectives: [{ id: 'vault', type: 'inspect', target: 'vault', label: 'Examine the vault door in the Assay House', required: 1 }],
    dialogue: {
      offer: 'The Assay House is in the middle of the floor. It is where the cartels weighed everything they took from here. The vault under it is where they keep the weights. Look at the door. Then go to your captain.',
      progress: 'The Assay House stands in the middle of the pit floor, north of the sludge lake. Examine its vault door, then report to Captain Marr at Ashwatch.',
      turnIn: 'Three cartel seals and a Compact sun, all on one door. The true yields are in there, and the Accord, if Corvane’s orders are right. Everyone who ever signed it will come for that vault. So will we. Rest. When we open it, we go in together.'
    },
    rewards: { gold: 240, tokens: 3, potions: 2, mats: null, gear: null }
  },
  // ---- v0.24 The Assay Vault (Lv 18–20)
  aq12_seals: {
    id: 'aq12_seals', title: 'The Four Seals', giverId: 'marr', type: 'story', repeatable: false, prereq: 'aq11_vault', dungeon: true,
    objectives: [
      { id: 'rusk', type: 'kill', target: 'avrusk', label: 'Deepvein seal: Comptroller Ivo Rusk', required: 1 },
      { id: 'varn', type: 'kill', target: 'avvarn', label: 'Meridian seal: Line-Marshal Odile Varn', required: 1 },
      { id: 'ithrel', type: 'kill', target: 'avithrel', label: 'Lumen seal: Archivist Ithrel', required: 1 },
      { id: 'sayle', type: 'kill', target: 'avsayle', label: 'Compact seal: Factor Helmund Sayle', required: 1 },
      { id: 'standard', type: 'kill', target: 'avstandard', label: 'The Standard brought down', required: 1 },
      { id: 'accord', type: 'inspect', target: 'accord', label: 'Take the Accord from the Inner Vault', required: 1 }],
    dialogue: {
      offer: 'The door is open. Under the Assay House is a hall where they weighed everything, and four wings, one for each of them. Each keeps a seal on the Inner Vault, and each sent someone to hold it. Break all four seals. Behind the last door is the Standard, the engine that decides what a ton of ore is worth. Break that too. The Accord is in there. Bring it out. Go as three.',
      progress: 'The four seal-keepers hold the corner wings off the Weighing Hall: Deepvein north-west, Meridian north-east, Lumen south-west, the Compact south-east. With all four seals broken, the door south of the hall opens onto the Inner Vault.',
      turnIn: 'You brought it out. Sit down. Read the last page with me. That name is the one I heard once in Ironhearth and never again.'
    },
    rewards: { gold: 320, tokens: 3, potions: 2, mats: null, gear: quarryGear('ring', 'rare', 'Seal-Breaker’s Signet') }
  },
  aq_yields: {
    id: 'aq_yields', title: 'The True Yields', giverId: 'kesh', type: 'story', repeatable: false, prereq: 'aq11_vault', dungeon: true,
    objectives: [{ id: 'ledger', type: 'inspect', target: 'ledger', label: 'Ledgers taken from the four records rooms', required: 4 }],
    dialogue: {
      offer: 'Every cartel kept two books. One for the Assay House door, one for the vault. Each wing down there has a records room and a cabinet in it. Bring me all four true ledgers and I will weigh their lies to the last grain.',
      progress: 'Each wing has a records room on its long hall off the Weighing Hall: the Tally Room, the Manifest Room, the Cell Library and the Counting House. The ledgers are in the cabinets.',
      turnIn: 'Four books, four sets of weights, and not one of them agrees with what they paid. They shorted the miners, the Plaugist, Ashwatch, even each other. My caravans will carry copies to every market from here to the sea.'
    },
    rewards: { gold: 260, tokens: 2, potions: 1, mats: null, gear: quarryGear('weapon', 'rare', { vanguard: 'True-Weight Mace', arcanist: 'Assayer’s Glass Rod', mender: 'Tamar Caravan Censer', ranger: 'Grain-Weight Longbow', con: 'Scale-Pan Knives' }) }
  },
  aq_whoknew: {
    id: 'aq_whoknew', title: 'Who Knew', giverId: 'wren', type: 'story', repeatable: false, prereq: 'aq11_vault', dungeon: true,
    objectives: [{ id: 'research', type: 'inspect', target: 'research', label: 'Cell research read in the Cell Library', required: 2 },
      { id: 'notes', type: 'kill', target: 'avithrel', label: 'Archivist Ithrel’s notes taken', required: 1 }],
    dialogue: {
      offer: 'The Lumen made the cells. Someone in that vault knew what spent cells do to water, and to people. If it is written down, it is written in the Lumen wing. Read their research. And the archivist who keeps it, Ithrel, will have notes. I want to know who knew, and when.',
      progress: 'The Cell Library is the records room of the Lumen wing, south-west of the Weighing Hall. Read the research at its cell racks. Archivist Ithrel holds the Lens Gallery at the end of the wing.',
      turnIn: 'Eleven years. They knew eleven years before the first of us changed, and they kept tipping. Thank you. Now everyone will know who knew.'
    },
    rewards: { gold: 240, tokens: 2, potions: 2, mats: null, gear: quarryGear('armor', 'rare', { vanguard: 'Fallow-Proof Plate', arcanist: 'Lensweave Robes', mender: 'Water-Carrier’s Vestments', ranger: 'Sludgeskin Leathers', con: 'Archive-Thief Coat' }) }
  },
  aq13_accord: {
    id: 'aq13_accord', title: 'The Accord', giverId: 'marr', turnInId: 'thorne', type: 'story', repeatable: false, prereq: 'aq12_seals',
    objectives: [{ id: 'thorne', type: 'talk', target: 'thorne', label: 'Carry the Accord to Marshal Thorne in Ironhearth', required: 1 }],
    dialogue: {
      offer: 'Four cartels, one sun, and one more signature on the last page: Councillor Oren Vass of the Ironhearth Hearth Council. He signed away the quarry before Ashwatch was built. I can’t take this to the Council. He sits on it. Take it to Marshal Thorne at the Gatewall. Thorne answers to the city, not to Vass.',
      progress: 'Carry the Accord back to Ironhearth and put it in Marshal Thorne’s hands, at the Gatewall.',
      turnIn: 'Vass. I stood guard at his door for six years. ... All right. This stays between us and the Gatewall until I know who else on that Council signed something. Keep your head down in Ironhearth. If Vass knows the vault is open, he knows someone has this.'
    },
    rewards: { gold: 200, tokens: 2, potions: 1, mats: null, gear: null }
  },
  aq_goats: {
    id: 'aq_goats', title: 'Rim Rations', giverId: 'aqboard', type: 'bounty', repeatable: false, prereq: 'aq0_east',
    objectives: [{ id: 'goat', type: 'kill', target: 'ashgoat', label: 'Ash Goats taken for the canteen', required: 6 }],
    dialogue: {
      offer: 'NOTICE (Sergeant-Cook Hallam): The ridge carts are late again. Six Ash Goats from the north rim and the Picket eats this week. They kick. Respect the kick.',
      progress: 'Ash Goats graze the north rim along the road. They only fight if you start it.',
      turnIn: 'Goat stew again. Nobody complains twice.'
    },
    rewards: { gold: 70, tokens: 0, potions: 1, mats: null, gear: null }
  },
  aq_warrant1: {
    id: 'aq_warrant1', title: 'Warrant: Deepvein Blasters', giverId: 'aqboard', type: 'bounty', repeatable: true, prereq: 'aq2_charges',
    objectives: [{ id: 'blast', type: 'kill', target: 'blaster', label: 'Deepvein Blasters stopped', required: 8 }],
    dialogue: {
      offer: 'WARRANT (Ashwatch): Deepvein blasters are throwing charges at our patrols. Stop eight, on the west rim works or the benches. Repeatable.',
      progress: 'Deepvein Blasters work the west rim and both benches.',
      turnIn: 'Eight. The patrols will walk taller.'
    },
    rewards: { gold: 85, tokens: 0, potions: 0, mats: null, gear: null }
  },
  aq_warrant2: {
    id: 'aq_warrant2', title: 'Warrant: Compact Wardens', giverId: 'aqboard', type: 'bounty', repeatable: true, prereq: 'aq5_camp',
    objectives: [{ id: 'ward', type: 'kill', target: 'cwarden', label: 'Compact Wardens beaten back', required: 6 }],
    dialogue: {
      offer: 'WARRANT (Ashwatch): Compact Wardens have pushed the camp line west twice this week. Push back: six of them. Repeatable.',
      progress: 'Compact Wardens hold the Halcyon camp on the east rim. Their Shield Bash can be interrupted.',
      turnIn: 'The line holds where it was. Paid.'
    },
    rewards: { gold: 95, tokens: 0, potions: 0, mats: null, gear: null }
  }
});
