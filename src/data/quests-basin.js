// Project Ironhearth · data/quests-basin.js: Drowned Basin quests (v0.26 · Lv 18-20).
// Reedwatch Camp keeps you in the north for a while (snappers, eels, reavers, the Halcyon survey line), then sends you down
// to Lowmark, the Open Hearth stilt outpost in the Braids (three dredges, three cartels). From Lowmark, Old Ennis takes you into
// Old Sallow, the town the Tariff Accord drowned in YC 28, and to the Sunken Archive's door. The thread from the Ashen Quarry
// carries on: Councillor Oren Vass's name was on the Accord, and the Basin is what that Accord bought.
import { QUEST_DEFS } from './quests.js';
import { quarryGear as basinGear } from './quests-quarry.js';

Object.assign(QUEST_DEFS, {
  // ---------------- the way in (from Marshal Thorne, after The Accord) ----------------
  db0_basin: {
    id: 'db0_basin', title: 'Where the Thorn Dies', giverId: 'thorne', turnInId: 'odile', type: 'story', repeatable: false, prereq: 'aq13_accord', minLevel: 18,
    objectives: [{ id: 'camp', type: 'visit', target: 'db_reedwatch', label: 'Reach Reedwatch Camp in the Drowned Basin', required: 1 }],
    dialogue: {
      offer: 'I read the Accord again last night. Four cartels split the quarry, fine. But there is a schedule at the back nobody reads: "Sallow, sluice works, YC 28." Vass signed that page too. Sallow was a town at the bottom of the Thorn. The Accord drowned it. The people who lived there have been camping in the reeds ever since. Go south over Thornmere\'s flooded causeway, or down the Quarry\'s south rim, and find Reedwatch Camp. Ask them what Vass bought.',
      progress: 'South from Thornmere over the flooded causeway (planks now), or down the south-rim path from the Ashen Quarry. Reedwatch Camp sits on the dry rise between them.',
      turnIn: 'Thorne sent you? Then somebody in Ironhearth finally read page nine. Sit. Eat something. And keep your boots on: things bite here.'
    },
    rewards: { gold: 90, tokens: 1, potions: 1, mats: null, gear: null }
  },

  // ---------------- Reedwatch Camp (Lv 18) ----------------
  db1_snappers: {
    id: 'db1_snappers', title: 'Teeth in the Mud', giverId: 'pell', type: 'story', repeatable: false, prereq: null, minLevel: 17,
    objectives: [{ id: 'snap', type: 'kill', target: 'snapper', label: 'Basin Snappers killed on the mudflats', required: 8 }],
    dialogue: {
      offer: 'Snappers came up out of the silt the year the cartels started dredging. Big as a cart wheel and they don\'t let go. They took my nephew\'s foot and two of our goats. They lie up on the mudflats east of camp. Thin them. Don\'t let one get hold of you.',
      progress: 'The snappers sun themselves on the mudflats east of Reedwatch, among the survey stakes.',
      turnIn: 'Eight. The goats will graze east again. I\'ll put a shell over my door for luck. Yours too, if you want one.'
    },
    rewards: { gold: 120, tokens: 0, potions: 1, mats: null, gear: null }
  },
  db2_reavers: {
    id: 'db2_reavers', title: 'Reavers in the Reeds', giverId: 'odile', type: 'story', repeatable: false, prereq: null, minLevel: 17,
    objectives: [
      { id: 'reav', type: 'kill', target: 'reaver', label: 'Reedfen Reavers driven out of the reed beds', required: 6 },
      { id: 'punt', type: 'inspect', target: 'punt', label: 'Stolen punts cut loose and sent home', required: 3 }
    ],
    dialogue: {
      offer: 'We are four hundred people living on what the river brings and what the caravans sell us. The reavers take both. They work the reed beds west of here from punts they stole off us. Drive them out. If you find our punts, cut them loose: the current brings them home.',
      progress: 'The reed beds lie west of camp, across the Thorn. The reavers hide the stolen punts in the reeds.',
      turnIn: 'Three punts back, and I hear the reavers moved up toward Thornmere. Good. Let Thornmere have them. That\'s not kind of me. It\'s honest.'
    },
    rewards: { gold: 140, tokens: 1, potions: 1, mats: null, gear: basinGear('boots', 'uncommon', { vanguard: 'Reed-Wader Greaves', arcanist: 'Silt-Hem Slippers', mender: 'Camp Reeve\'s Boots', ranger: 'Punt-Pole Boots', con: 'Soft-Silt Shoes' }) }
  },
  db3_stakes: {
    id: 'db3_stakes', title: 'Pull the Survey Line', giverId: 'sahr', type: 'story', repeatable: false, prereq: null, minLevel: 17,
    objectives: [{ id: 'stake', type: 'inspect', target: 'hstake', label: 'Halcyon survey stakes pulled on the mudflats', required: 5 }],
    dialogue: {
      offer: 'My caravans have crossed the mudflats for forty years. Last month, the Compact drove stakes across them. Blue tops, numbers on brass. A survey line. A line means a wall, a wall means a toll, and a toll means my wagons pay to cross mud. Pull them. All five. My cousin Kesh says you are good at this sort of thing.',
      progress: 'Five Halcyon survey stakes stand on the mudflats east of camp. Watch for snappers.',
      turnIn: 'No line, no wall, no toll. For this season. They will be back with more stakes. We will be back with more pullers.'
    },
    rewards: { gold: 130, tokens: 1, potions: 0, mats: null, gear: null }
  },
  db4_eels: {
    id: 'db4_eels', title: 'Eel Supper', giverId: 'rwboard', type: 'bounty', repeatable: true, prereq: null, minLevel: 17,
    objectives: [{ id: 'eel', type: 'kill', target: 'eel', label: 'Thorn Eels taken from the shallows', required: 8 }],
    dialogue: {
      offer: 'NOTICE (Old Pell): Thorn Eels in the shallows from the causeway down to the split. Eight for the pot. They bite. Wear boots. Repeatable.',
      progress: 'Thorn Eels rise out of the River Thorn\'s shallows, from the north edge down to where it splits into three.',
      turnIn: 'Eel stew. Again. Thank you. Again.'
    },
    rewards: { gold: 95, tokens: 0, potions: 1, mats: null, gear: null }
  },
  db_snapjaw: {
    id: 'db_snapjaw', title: 'Old Snapjaw', giverId: 'pell', type: 'story', repeatable: false, prereq: 'db1_snappers', dungeon: true,
    objectives: [{ id: 'jaw', type: 'kill', target: 'snapjaw', label: 'Old Snapjaw killed (east mudflats)', required: 1 }],
    dialogue: {
      offer: 'There is one more. Older than the camp. There\'s a harpoon scar on its shell from my father\'s spear and it still came back. Old Snapjaw lies up out on the far mudflats, east. Don\'t go alone. When it pulls its head in, get clear: it comes out swinging.',
      progress: 'Old Snapjaw lies on the far east mudflats. Bring a crew.',
      turnIn: 'My father\'s harpoon, still in the shell. Keep the shell. I\'ll keep the harpoon. That\'s fair.'
    },
    rewards: { gold: 220, tokens: 2, potions: 1, mats: null, gear: basinGear('armor', 'rare', { vanguard: 'Snapjaw-Shell Plate', arcanist: 'Mudflat Mystic\'s Robe', mender: 'Shell-Ward Vestments', ranger: 'Old Snapjaw Hide', con: 'Silt-Runner\'s Coat' }) }
  },
  db5_lowmark: {
    id: 'db5_lowmark', title: 'Down to Lowmark', giverId: 'odile', turnInId: 'hannet', type: 'story', repeatable: false, prereq: 'db2_reavers',
    objectives: [{ id: 'hannet', type: 'talk', target: 'hannet', label: 'Speak to Stilt-Warden Hannet at Lowmark', required: 1 }],
    dialogue: {
      offer: 'You asked what Vass bought. Ask the dredges. Three of them, one on each channel, and the river gets lower every year. The Open Hearth built Lowmark on stilts in the Braids to watch them. Hannet Crowe runs it. Follow the road south, over the bridge. Tell her Reedwatch sent you. She\'ll pretend to be annoyed.',
      progress: 'Take the road south from Reedwatch over the bridge to Lowmark, the stilt outpost between the west and middle channels.',
      turnIn: 'Odile sent you. Of course she did. ... Good. I need people who can wade and fight at the same time.'
    },
    rewards: { gold: 100, tokens: 1, potions: 0, mats: null, gear: null }
  },

  // ---------------- Lowmark and the Braids (Lv 18-19) ----------------
  db6_dredges: {
    id: 'db6_dredges', title: 'Three Dredges', giverId: 'hannet', type: 'story', repeatable: false, prereq: 'db5_lowmark',
    objectives: [{ id: 'log', type: 'inspect', target: 'dredgelog', label: 'Dredge log-books read (west, middle and east braid)', required: 3 }],
    dialogue: {
      offer: 'Deepvein on the west braid, Meridian on the middle, the Compact on the east. They say they\'re clearing silt for barges. Barges don\'t need the channel ten feet deep. Every dredge keeps a log-book: depth, tonnage, what came up. Read all three. Then we\'ll know what they\'re digging for.',
      progress: 'Each dredge keeps its log by the gantry: Deepvein\'s south-west of Lowmark, Meridian\'s down the middle braid, the Compact\'s far east.',
      turnIn: '"Sallow fill, layer four." "Sallow fill, layer five." They\'re not clearing the river. They\'re digging down through the town. Whatever is under Old Sallow, all three of them want it first.'
    },
    rewards: { gold: 150, tokens: 1, potions: 1, mats: null, gear: null }
  },
  db7_deepvein: {
    id: 'db7_deepvein', title: 'The Deepvein Cut', giverId: 'tolly', type: 'story', repeatable: false, prereq: 'db5_lowmark',
    objectives: [{ id: 'hand', type: 'kill', target: 'dredgehand', label: 'Deepvein Dredgehands stopped (west braid)', required: 8 }],
    dialogue: {
      offer: 'I worked that dredge two years. Then they lowered the bucket into a cellar with a family\'s things still in it and told us to keep going. I left that night. The hands on the west braid aren\'t bad men. They\'re paid men. Stop eight of them and the cut stops for a week. Mind the grapples.',
      progress: 'Deepvein Dredgehands work the west braid around their dredge, south-west of Lowmark.',
      turnIn: 'A week without the bucket going down. That\'s a week Sallow keeps. I\'ll take it.'
    },
    rewards: { gold: 150, tokens: 1, potions: 1, mats: null, gear: basinGear('ring', 'uncommon', 'Torn Deepvein Armband') }
  },
  db_kettering: {
    id: 'db_kettering', title: 'Dredge-Master Kettering', giverId: 'tolly', type: 'story', repeatable: false, prereq: 'db7_deepvein', dungeon: true,
    objectives: [{ id: 'ket', type: 'kill', target: 'kettering', label: 'Dredge-Master Kettering brought down (Deepvein dredge)', required: 1 }],
    dialogue: {
      offer: 'Kettering runs the Deepvein dredge. He paid the hands extra for every cellar they emptied. He\'ll be on the gantry, watching his bucket. He fights dirty: hooks you in and drags you into the deep water. Bring a crew and stay out of the channel.',
      progress: 'Kettering stands by the Deepvein dredge, south-west of Lowmark. Don\'t get dragged into the channel.',
      turnIn: 'His chain of office. The hands will find another master, but not this week. Thank you. From all of us who walked off.'
    },
    rewards: { gold: 240, tokens: 2, potions: 1, mats: null, gear: basinGear('weapon', 'rare', { vanguard: 'Dredge-Master\'s Hook-Axe', arcanist: 'Silt-Glass Wand', mender: 'Lowmark Lantern-Censer', ranger: 'Braid-Runner\'s Bow', con: 'Grapple-Line Knives' }) }
  },
  db8_pumps: {
    id: 'db8_pumps', title: 'Pumps Out', giverId: 'hannet', type: 'story', repeatable: false, prereq: 'db6_dredges',
    objectives: [
      { id: 'pump', type: 'inspect', target: 'pump', label: 'Meridian pumps shut down (middle braid)', required: 4 },
      { id: 'ward', type: 'kill', target: 'warden', label: 'Meridian Pump-Wardens stopped', required: 5 }
    ],
    dialogue: {
      offer: 'Meridian doesn\'t dredge. It pumps. Four pump-heads on the middle braid, draining it into the dredge cut so Deepvein can dig. Shut them off. The pump-wardens carry arc-lashes, same as the line wardens in Thornmere. Interrupt them.',
      progress: 'Four Meridian pumps stand on the middle braid, south and east of Lowmark. The Pump-Wardens can be interrupted.',
      turnIn: 'The middle braid\'s running high again. You can hear it from the decks. Meridian will send engineers. We\'ll send you.'
    },
    rewards: { gold: 160, tokens: 1, potions: 1, mats: null, gear: null }
  },
  db9_tide: {
    id: 'db9_tide', title: 'Warrant: Halcyon Tidewardens', giverId: 'lmboard', type: 'bounty', repeatable: true, prereq: 'db5_lowmark',
    objectives: [{ id: 'tide', type: 'kill', target: 'tidewarden', label: 'Halcyon Tidewardens pushed back (east braid)', required: 6 }],
    dialogue: {
      offer: 'WARRANT (Lowmark): Compact Tidewardens are fencing off the east braid with lamp-poles and calling it "survey water". Push them back: six. Repeatable.',
      progress: 'Halcyon Tidewardens guard the Compact dredge on the east braid. Their Shield Bash can be interrupted.',
      turnIn: 'The east braid is still everyone\'s. Paid.'
    },
    rewards: { gold: 110, tokens: 0, potions: 0, mats: null, gear: null }
  },
  db10_bogs: {
    id: 'db10_bogs', title: 'Moss on the Water', giverId: 'ennis', type: 'story', repeatable: false, prereq: 'db5_lowmark',
    objectives: [{ id: 'bog', type: 'kill', target: 'bogtender', label: 'Plaugist Bog-Tenders driven off the reed islands', required: 6 }],
    dialogue: {
      offer: 'The Plaugist on the reed islands farm Fallow moss. They eat it. They sell it to the dredgehands, who smoke it. I don\'t blame the Plaugist: nobody else would feed them. But the moss is spreading into the drinking water. Drive the tenders off the islands, east of here. Not all of them. Six.',
      progress: 'The reed islands lie between the middle and east braids, east of Lowmark. Bog-Tenders cough Fallow spores: step out of the cloud.',
      turnIn: 'The moss will grow back. It always does. But the water will be clean for a season, and I can still taste the difference.'
    },
    rewards: { gold: 150, tokens: 1, potions: 1, mats: null, gear: null }
  },
  db11_ennis: {
    id: 'db11_ennis', title: 'Born in Sallow', giverId: 'hannet', turnInId: 'ennis', type: 'story', repeatable: false, prereq: 'db6_dredges',
    objectives: [{ id: 'ennis', type: 'talk', target: 'ennis', label: 'Ask Old Ennis about Sallow', required: 1 }],
    dialogue: {
      offer: 'If the dredges are digging for something under Old Sallow, I want to know what it is before they do. Ennis Weir was born there, the year before the water came. She sits by the store most days. Ask her.',
      progress: 'Old Ennis sits on the decks at Lowmark, by the store.',
      turnIn: 'Sallow. Nobody asks about Sallow. ... Sit down. I\'ll tell you what\'s under the town hall. Then you\'ll want to go and look, and I\'ll have to tell you how.'
    },
    rewards: { gold: 80, tokens: 0, potions: 0, mats: null, gear: null }
  },

  // ---------------- Old Sallow (Lv 19-20) ----------------
  db12_home: {
    id: 'db12_home', title: 'The Weir House', giverId: 'ennis', type: 'story', repeatable: false, prereq: 'db11_ennis',
    objectives: [
      { id: 'silt', type: 'kill', target: 'siltborn', label: 'Siltborn cleared from the streets of Old Sallow', required: 8 },
      { id: 'house', type: 'inspect', target: 'house', label: 'The Weir house searched (north-east block)', required: 1 }
    ],
    dialogue: {
      offer: 'My mother kept the town hall\'s keys. When the Accord men came with the order, she hid the second set at home. Our house is in the north-east block, the one with the yard. The streets are full of Siltborn now: mud that got up and walked when the cells went in the water. Clear a way. Bring me whatever she left.',
      progress: 'Take the road south from Lowmark into Old Sallow. The Weir house stands in the north-east block with the dry yard. Siltborn fill the streets and canals.',
      turnIn: 'Her keys. And the order, with the seal still on it. "By the Tariff Accord, the sluice-wall to be closed at Sallow... Oren Vass, for the Hearth Council." He was a clerk then. He signed the town under.'
    },
    rewards: { gold: 180, tokens: 1, potions: 1, mats: null, gear: basinGear('ring', 'uncommon', 'Weir Family Signet') }
  },
  db13_sentinels: {
    id: 'db13_sentinels', title: 'The Accord\'s Wardens', giverId: 'ennis', type: 'story', repeatable: false, prereq: 'db12_home',
    objectives: [{ id: 'sent', type: 'kill', target: 'sentinel', label: 'Sluice Sentinels broken in Old Sallow', required: 6 }],
    dialogue: {
      offer: 'The Accord left Hollowforged sentinels to keep people out of the town while it drowned. They\'re still doing it. Thirty-eight years, rusting in the canals, turning back anyone who comes home. Break six. Then nobody stands between you and the town hall.',
      progress: 'Sluice Sentinels patrol Old Sallow, thickest in the east toward the town hall. Interrupt their Sluice Slam.',
      turnIn: 'Six. They\'re still out there, but they don\'t walk in step any more. Thirty-eight years, and it took you an afternoon.'
    },
    rewards: { gold: 180, tokens: 1, potions: 1, mats: null, gear: null }
  },
  db_bellringer: {
    id: 'db_bellringer', title: 'Why the Bell Rings', giverId: 'ennis', type: 'story', repeatable: false, prereq: 'db12_home', dungeon: true,
    objectives: [{ id: 'bell', type: 'kill', target: 'bellringer', label: 'The Bell-Ringer silenced (Bell Tower Square)', required: 1 }],
    dialogue: {
      offer: 'Every night the bell in the old tower rings. There\'s nobody left to ring it. Only the big sentinel, the one they built to sound the flood warning. It still sounds it. Every night, for a flood that came thirty-eight years ago. Make it stop. Bring friends: it hits like the bell.',
      progress: 'The Bell-Ringer stands in the sunk square below the bell tower, in the middle of Old Sallow. Bring a crew.',
      turnIn: 'Quiet. I\'d forgotten what the Basin sounds like at night. Thank you. Sleep well tonight. I will.'
    },
    rewards: { gold: 260, tokens: 2, potions: 1, mats: null, gear: basinGear('weapon', 'rare', { vanguard: 'Flood-Warning Maul', arcanist: 'Bell-Bronze Staff', mender: 'Sallow Chapel Censer', ranger: 'Bell-Tower Longbow', con: 'Clapper-Iron Knives' }) }
  },
  db14_archive: {
    id: 'db14_archive', title: 'The Sunken Archive', giverId: 'ennis', turnInId: 'hannet', type: 'story', repeatable: false, prereq: 'db13_sentinels',
    objectives: [{ id: 'arch', type: 'inspect', target: 'archive', label: 'The Archive hatch under the town hall examined', required: 1 }],
    dialogue: {
      offer: 'Under the town hall is the Archive. Every deed, every tariff, every name in Sallow, and every order the Accord sent us. That\'s what the dredges are digging for: the paper. Whoever holds it holds proof of what was done here. Go and look at the door. Then take what you see to Hannet.',
      progress: 'The town hall stands in the south-east of Old Sallow. The Archive hatch is set in its steps.',
      turnIn: 'Four cartel seals on one hatch, and a Hearth Council seal over all of them. Vass sealed it himself. ... We\'ll need more than one key, and more than one of you, to open that. When it opens, we go in together.'
    },
    rewards: { gold: 280, tokens: 2, potions: 1, mats: null, gear: basinGear('armor', 'rare', { vanguard: 'Sallow Watch Hauberk', arcanist: 'Archivist\'s Drowned Robe', mender: 'Weir-Keeper\'s Vestments', ranger: 'Canal-Stalker Leathers', con: 'Hatch-Breaker\'s Coat' }) }
  }
});

// ---------------- the Sunken Archive (v0.26.1 · Lv 20 · dungeon, party of 3) ----------------
Object.assign(QUEST_DEFS, {
  sa1_into: {
    id: 'sa1_into', title: 'Into the Archive', giverId: 'hannet', type: 'story', repeatable: false, prereq: 'db14_archive', dungeon: true,
    objectives: [{ id: 'bell', type: 'visit', target: 'sa_bell', label: 'Reach the Bell Foundations under Old Sallow', required: 1 },
      { id: 'under', type: 'kill', target: 'saundertow', label: 'The Undertow brought down', required: 1 }],
    dialogue: {
      offer: 'The hatch is open. Ennis says the Archive sits under the hall, but nobody gets there straight down: the culverts, Canal Street\'s cellars and the bell foundations are all between. And the Sluice Engine still runs: when you hear it thud, get out of the water. Bring two more. Something lives under the bell.',
      progress: 'Down the hatch in the town-hall steps. West through the culverts, through the cellars, east to the bell foundations. Get out of the channels when the sluice opens.',
      turnIn: 'Under the bell. Thirty-eight years of silt, and it got up and swung the counterweight at you. ... All right. Keep going. I\'ll keep the hatch.'
    },
    rewards: { gold: 220, tokens: 2, potions: 1, mats: null, gear: null }
  },
  sa2_weir: {
    id: 'sa2_weir', title: 'Number Nine, Canal Street', giverId: 'ennis', type: 'story', repeatable: false, prereq: 'db14_archive', dungeon: true,
    objectives: [{ id: 'box', type: 'inspect', target: 'weirbox', label: 'The Weir cellar searched (Canal Street, south-west)', required: 1 }],
    dialogue: {
      offer: 'Number nine, Canal Street. Our cellar. Mother kept the town\'s rolls in a tin box behind the cider barrels, the copy nobody in Ironhearth knew about. If the water hasn\'t had it, it\'s still there. Every family in Sallow is on it.',
      progress: 'The Weir cellar is the south-west one of the six knocked-through cellars under Canal Street.',
      turnIn: 'The rolls. Dry. She wrapped them in oilcloth, of course she did. Four hundred and twelve names. Odile will want to read every one of them out at the fire.'
    },
    rewards: { gold: 160, tokens: 1, potions: 1, mats: null, gear: null }
  },
  sa3_bucket: {
    id: 'sa3_bucket', title: 'Stop the Bucket', giverId: 'tolly', type: 'story', repeatable: false, prereq: 'db14_archive', dungeon: true,
    objectives: [{ id: 'grist', type: 'kill', target: 'sagrist', label: 'Salvage-Boss Orla Grist stopped (the Break-In)', required: 1 }],
    dialogue: {
      offer: 'Deepvein didn\'t wait for anybody\'s hatch. They dropped the dredge bucket straight through the cellar roofs and sent divers down after it. Orla Grist runs them: she salvaged half the Thorn before she came here. She hooks people and drags them to the shaft. If she gets you, your friends have to break the chain. Fast.',
      progress: 'The Break-In is south of the bell foundations, where the bucket came through. Break the chain if Grist hooks someone.',
      turnIn: 'Grist. I worked under her for a season. She used to say the river doesn\'t care who it drowns. Neither do I, about her.'
    },
    rewards: { gold: 240, tokens: 2, potions: 1, mats: null, gear: basinGear('boots', 'rare', { vanguard: 'Salvage-Boss Greaves', arcanist: 'Drowned-Street Slippers', mender: 'Shaft-Lip Boots', ranger: 'Diver\'s Weighted Boots', con: 'Grapple-Dancer\'s Shoes' }) }
  },
  sa4_engine: {
    id: 'sa4_engine', title: 'Shut It Down', giverId: 'hannet', type: 'story', repeatable: false, prereq: 'sa1_into', dungeon: true,
    objectives: [{ id: 'engine', type: 'kill', target: 'saengine', label: 'The Sluice Engine stopped', required: 1 }],
    dialogue: {
      offer: 'The machine that drowned Sallow is still running down there, and it\'s what keeps the Archive locked. Ennis says it has three valves. Shut one and the core opens for a moment. Shut all three and it blows them open again and calls its sentinels. Shut it down for good.',
      progress: 'The Sluice Engine is east of the Break-In. Shut a valve, hit the core while it\'s open, and stay out of its outflow.',
      turnIn: 'The water\'s gone quiet. Pell says the Thorn ran clear at the camp this morning for the first time in years. Go and finish it.'
    },
    rewards: { gold: 260, tokens: 2, potions: 1, mats: null, gear: basinGear('armor', 'rare', { vanguard: 'Sluice-Iron Hauberk', arcanist: 'Engine-Warden\'s Robe', mender: 'Outflow Vestments', ranger: 'Valve-Runner Leathers', con: 'Pressure-Cut Coat' }) }
  },
  sa5_names: {
    id: 'sa5_names', title: 'Every Name', giverId: 'ennis', turnInId: 'hannet', type: 'story', repeatable: false, prereq: 'sa4_engine', dungeon: true,
    objectives: [{ id: 'clerk', type: 'kill', target: 'saclerk', label: 'The Clerk-Warden destroyed (the Archive)', required: 1 },
      { id: 'ledger', type: 'inspect', target: 'ledger', label: 'The Accord ledger saved from the fire', required: 1 }],
    dialogue: {
      offer: 'The Archive is north of the engine, under the hall. The Accord men left a Hollowforged clerk to keep it, and Ennis says its first order is to burn the ledger if anyone gets in. Don\'t let it. That ledger is every order the Accord ever sent Sallow, signed. Then bring it to Hannet.',
      progress: 'The Archive lies north of the Sluice Engine. Kill the Clerk-Warden before it burns the ledger, then take the ledger from its lectern. (If it burns, reset the dungeon and try again.)',
      turnIn: 'Every order, every seal. And the same hand on every page, from clerk to Councillor: Oren Vass. ... Thorne needs to see this. So does the rest of the Hearth Council, whether Vass likes it or not.'
    },
    rewards: { gold: 320, tokens: 3, potions: 2, mats: null, gear: basinGear('weapon', 'rare', { vanguard: 'Hammer of the Hearing', arcanist: 'Ledger-Light Staff', mender: 'Censer of Sallow', ranger: 'Weir-Keeper\'s Bow', con: 'Councillor-Cutter Knives' }) }
  }
});
