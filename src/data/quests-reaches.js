// Project Ironhearth · data/quests-reaches.js: Anvil Reaches quests.
import { state } from '../core/state.js';
import { gearName, makeItem } from '../items/loot.js';
import { getPlayer } from '../core/helpers.js';
import { QUEST_DEFS } from './quests.js';

// ---------------- v0.14: Anvil Reaches (Lv 12-17) ----------------
// Story: Depot Nine and Shaft Nine are two halves of one cartel deal. Deepvein sealed six miners in Shaft Nine to work the last deep
// vein in secret; Meridian's draw-cells and a Halcyon buyer pay for it. Chains: Hild (story) · Mott (Station Nine) · Brin (terraces) ·
// Slagg (the sealing) · the notice stone. Ends at the sealed head of Shaft Nine (dungeon next update).
export const reachGear = (slot, rarity, names) => () => {
  const cls = getPlayer().cls, it = makeItem(cls, slot, rarity, Math.max(12, state.level), typeof names === 'string' ? names : gearName(names, cls, slot));
  it.uid = 'q_' + Date.now() + '_' + Math.floor(Math.random() * 999); if (slot === 'ring') it.classes = null; return it;
};
Object.assign(QUEST_DEFS, {
  ar1_road: {
    id: 'ar1_road', title: 'The Ore Road', giverId: 'reeve', turnInId: 'hild', type: 'story', repeatable: false, prereq: 'tv9_nine',
    objectives: [{ id: 'brass', type: 'visit', target: 'ar_brass', label: 'Reach Brasshollow (North Gate, Ironhearth)', required: 1 }],
    dialogue: {
      offer: 'Read this. Prest’s orders: "Depot Nine output to the Shaft Nine account. Halcyon buyer confirmed." Depot Nine is our shed. Shaft Nine is Deepvein’s, up in the Anvil Reaches. Whatever they’re building, Millward was only half of it. Take the North Gate out of Ironhearth and find Forewoman Hild Torin in Brasshollow. If anyone knows what’s down Shaft Nine, it’s her.',
      progress: 'The North Gate is at the top of the alley behind Ember Street in Ironhearth. Follow the Ore Road north and take the west turn to Brasshollow.',
      turnIn: 'Maddock sent you? With Prest’s papers? ...Sit down. That shaft took my brother. Deepvein says the Shaft Nine crew died in a collapse. The cartel never closed a shaft that was still making money.'
    },
    rewards: { gold: 60, tokens: 1, potions: 1, mats: null, gear: null }
  },
  ar2_convoy: {
    id: 'ar2_convoy', title: 'Ore on the Road', giverId: 'hild', type: 'story', repeatable: false, prereq: 'ar1_road',
    objectives: [
      { id: 'cart', type: 'inspect', target: 'cart', label: 'Deepvein ore carts dumped (Ore Road)', required: 3 },
      { id: 'guard', type: 'kill', target: 'foreguard', label: "Foremen's Guard driven off", required: 6 }
    ],
    dialogue: {
      offer: 'Every cart that comes down the Ore Road carries ore from a "closed" shaft. Dump three of them on the shoulder and look at what spills out. The Foremen’s Guard will object. Object back.',
      progress: 'The convoys stop along the Ore Road between the North Gate and the cliff cut. Tip the carts; deal with their guards.',
      turnIn: 'Deep silver. You only get that colour below the ninth level. They are working Shaft Nine, and they are lying about it.'
    },
    rewards: { gold: 70, tokens: 0, potions: 1, mats: null, gear: reachGear('boots', 'uncommon', { vanguard: 'Ore Road Greaves', arcanist: 'Switchback Slippers', mender: 'Haul-Track Boots' }) }
  },
  ar_rams: {
    id: 'ar_rams', title: 'Warrant: Crag Rams', giverId: 'bhboard', type: 'bounty', repeatable: false, prereq: 'ar1_road',
    objectives: [{ id: 'ram', type: 'kill', target: 'cragram', label: 'Crag Rams culled in the pastures', required: 6 }],
    dialogue: {
      offer: 'NOTICE: The rams have learned the convoys carry salt licks. They’ve learned to charge the carts. They’ve learned to charge us. Cull six in the pastures east of the Ore Road. The town pays in coin and mutton.',
      progress: 'Crag Rams graze the open pastures east of the Ore Road. They won’t start the fight.',
      turnIn: 'Six fewer horns on the road. Dorrit at the Pick says the mutton’s on her.'
    },
    rewards: { gold: 55, tokens: 0, potions: 1, mats: null, gear: null }
  },
  ar_infirmary: {
    id: 'ar_infirmary', title: 'Notice: Infirmary Stock', giverId: 'bhboard', type: 'bounty', repeatable: false, prereq: 'ar1_road',
    objectives: [{ id: 'herb', type: 'gather', target: 'herb', label: 'Herbs gathered (Crag Sage on the heights, Hearthbloom in the pastures)', required: 5 }],
    dialogue: {
      offer: 'NOTICE: Every miner who walks off Station Nine walks in coughing. The infirmary needs herbs: Crag Sage on the high ground, Hearthbloom in the low pastures. Anyone may pick them for this.',
      progress: 'Crag Sage grows in the Greyspine Foothills and the eastern pastures; Hearthbloom in the pastures off the Ore Road. While this notice is open you can pick them whatever your profession.',
      turnIn: 'Venn will have it steeped by nightfall. The coughing will quiet. Some of it.'
    },
    rewards: { gold: 50, tokens: 0, potions: 2, mats: null, gear: null }
  },
  ar3_station: {
    id: 'ar3_station', title: 'Station Nine', giverId: 'hild', turnInId: 'mott', type: 'story', repeatable: false, prereq: 'ar2_convoy',
    objectives: [
      { id: 'station', type: 'visit', target: 'ar_station', label: 'Reach Station Nine (north up the Ore Road)', required: 1 },
      { id: 'notice', type: 'inspect', target: 'notice', label: 'Debt notices read on Station Nine street', required: 3 }
    ],
    dialogue: {
      offer: 'Station Nine sits on top of the cliff cut. Company town: company store, company scrip, company debt. Read their notice posts, then find a man called Mott. Tag four-four-one. He sends word down to us when he can.',
      progress: 'Take the Ore Road north through the cliff cut. Read three notice posts on the street, then look for Mott at the west end, behind the bunkhouses.',
      turnIn: '...You read the notices? Then you know. "Shaft Nine: crew lost in collapse. Debts transferred to next of kin." They moved six men’s debt onto their families and kept the men.'
    },
    rewards: { gold: 70, tokens: 0, potions: 0, mats: null, gear: null }
  },
  ar4_scrip: {
    id: 'ar4_scrip', title: 'Paper Chains', giverId: 'mott', type: 'story', repeatable: false, prereq: 'ar3_station',
    objectives: [
      { id: 'desk', type: 'inspect', target: 'desk', label: 'Tally desks burned (outside the Debt Office)', required: 4 },
      { id: 'tally', type: 'kill', target: 'tallyman', label: 'Tallymen stopped', required: 5 }
    ],
    dialogue: {
      offer: 'Every name in this town is in a book on a tally desk outside the Debt Office. Burn the books and nobody knows who owes what. Mind the Tallymen. Their Debt Lash hurts like the real thing. Stop them reading and it stops.',
      progress: 'The tally desks stand in front of the Debt Office, east of the Ore Road. Interrupt a Tallyman’s Debt Lash if you can.',
      turnIn: 'Smell that? Eleven years of my life going up like kindling. They’ll rewrite it. But not tonight.'
    },
    rewards: { gold: 80, tokens: 0, potions: 1, mats: null, gear: reachGear('weapon', 'uncommon', { vanguard: 'Tally-Breaker Axe', arcanist: 'Burnt-Ledger Wand', mender: 'Scrip-Ash Censer' }) }
  },
  ar_halcyon: {
    id: 'ar_halcyon', title: 'Halcyon’s Signature', giverId: 'mott', turnInId: 'sesh', type: 'story', repeatable: false, prereq: 'ar4_scrip',
    objectives: [{ id: 'contract', type: 'inspect', target: 'contract', label: 'The Halcyon contract taken (Debt Office strongbox)', required: 1 }],
    dialogue: {
      offer: 'In the fire, one book didn’t burn. Cartel paper, wax seal, a sun on it. Halcyon. It’s locked in the strongbox by the office door. Take it to someone who can read cartel ink. Not me. I just mine.',
      progress: 'The strongbox sits beside the Debt Office door. Take the contract to Sesh-Ri in Thornmere Crossing.',
      turnIn: 'A Compact seal. Halcyon buys "deep-vein hearth ore, delivered charged". Charged, from Meridian’s cells. Deepvein digs it, Meridian fills it from your hearths, Halcyon buys it. Three cartels, one contract. I will make copies. Many copies.'
    },
    rewards: { gold: 90, tokens: 1, potions: 0, mats: null, gear: null }
  },
  ar5_escape: {
    id: 'ar5_escape', title: 'The Night Shift', giverId: 'mott', type: 'story', repeatable: false, prereq: 'ar4_scrip',
    objectives: [
      { id: 'bunk', type: 'inspect', target: 'bunk', label: 'Debt-miners woken and sent down to Brasshollow', required: 4 },
      { id: 'guard', type: 'kill', target: 'foreguard', label: "Foremen's Guard kept busy", required: 5 }
    ],
    dialogue: {
      offer: 'Books are ash. Nobody can prove who owes. So tonight, anyone who wants to walk out, walks. Knock on the bunkhouse doors and the pit cage, tell them Brasshollow will have them, and keep the Guard looking at you.',
      progress: 'Bunkhouses line the north side of Station Nine street; the pit cage is under the headframe at the east end.',
      turnIn: 'Forty-one of them on the Ore Road by moonrise. Hild will feed them. I’m staying. Somebody has to tell the next shift. Go on down to Hild and tell her they’re coming; she’ll have the next job.'
    },
    rewards: { gold: 90, tokens: 1, potions: 1, mats: null, gear: reachGear('armor', 'uncommon', { vanguard: 'Night-Shift Cuirass', arcanist: 'Lamp-Black Robe', mender: 'Bunkhouse Jerkin' }) }
  },
  ar_bounty2: {
    id: 'ar_bounty2', title: "Warrant: Foremen's Guard", giverId: 'bhboard', type: 'bounty', repeatable: true, prereq: 'ar3_station',
    objectives: [{ id: 'guard', type: 'kill', target: 'foreguard', label: "Foremen's Guard discouraged", required: 8 }],
    dialogue: {
      offer: "WARRANT (Free Miners' Hall): The Foremen's Guard are stopping our carts as well as theirs. Discourage eight, on the Ore Road or in Station Nine. Repeatable.",
      progress: "The Foremen's Guard ride the Ore Road convoys and hold Station Nine.",
      turnIn: 'Eight. The Hall pays, and the carters drink to you.'
    },
    rewards: { gold: 70, tokens: 0, potions: 0, mats: null, gear: null }
  },
  ar_crane: {
    id: 'ar_crane', title: 'Tallymaster Crane', giverId: 'mott', type: 'story', repeatable: false, prereq: 'ar5_escape', dungeon: true, optional: true,
    objectives: [{ id: 'crane', type: 'kill', target: 'crane', label: 'Tallymaster Crane defeated (Debt Office steps)', required: 1 }],
    dialogue: {
      offer: 'Crane runs the office. He wrote "acceptable yield loss" in the Shaft Nine ledger. He stands on the office steps every evening and reads the day’s debts aloud. Bring your crew. His Foreclosure will put a fighter on the ground.',
      progress: 'Crane has stepped out onto the Debt Office steps in Station Nine, as he does every evening. Bring a crew and interrupt his Foreclosure.',
      turnIn: 'He kept a little book in his coat. Every name he ever "wrote down". Hild should have it.'
    },
    rewards: { gold: 110, tokens: 1, potions: 1, mats: null, gear: reachGear('ring', 'rare', 'Tallymaster’s Signet') }
  },
  ar6_terraces: {
    id: 'ar6_terraces', title: 'Slag and Smoke', giverId: 'hild', turnInId: 'brin', type: 'story', repeatable: false, prereq: 'ar5_escape',
    objectives: [
      { id: 'smelter', type: 'kill', target: 'smelter', label: 'Hollowforged Smelters stilled', required: 5 },
      { id: 'hound', type: 'kill', target: 'slaghound', label: 'Slag Hounds put down', required: 4 }
    ],
    dialogue: {
      offer: 'The silver from Shaft Nine has to be smelted somewhere. The Slag Terraces, west of Station Nine. Deepvein runs them with Hollowforged that pour slag like rain. Step out of the glowing ground. Then find my nephew Brin at the terraces’ south end. He’s been counting.',
      progress: 'The Slag Terraces are west along Station Nine street, or up the path from Brasshollow. Smelters pour burning slag where you stand: move.',
      turnIn: 'You came through the terraces? Without a burn? Aunt Hild said you would. Listen: every forty breaths they pour, and the stacks run day and night. They’re smelting more than any open shaft could feed.'
    },
    rewards: { gold: 80, tokens: 0, potions: 1, mats: null, gear: null }
  },
  ar7_stacks: {
    id: 'ar7_stacks', title: 'Choke the Stacks', giverId: 'brin', type: 'story', repeatable: false, prereq: 'ar6_terraces', thenSee: 'hild',
    objectives: [
      { id: 'stack', type: 'inspect', target: 'stack', label: 'Smelter dampers jammed', required: 3 },
      { id: 'smelter', type: 'kill', target: 'smelter', label: 'Smelters stilled', required: 4 }
    ],
    dialogue: {
      offer: 'Every stack has a damper lever at its foot. Jam three shut and the furnaces choke for a week. The silver stops moving. Deepvein will have to come and look, and then we’ll know who comes.',
      progress: 'The damper levers are at the foot of the smelter stacks across the Slag Terraces.',
      turnIn: 'Three stacks dark! Look at the smoke: just the one now. ...Aunt Hild will say I shouldn’t have cheered. Go and tell her yourself. She’ll have the next job.'
    },
    rewards: { gold: 90, tokens: 1, potions: 0, mats: null, gear: reachGear('weapon', 'rare', { vanguard: 'Damper-Bar Maul', arcanist: 'Stack-Iron Rod', mender: 'Smoke-Choke Censer' }) }
  },
  ar_bounty3: {
    id: 'ar_bounty3', title: 'Warrant: Slag Hounds', giverId: 'brin', type: 'bounty', repeatable: true, prereq: 'ar6_terraces',
    objectives: [{ id: 'hound', type: 'kill', target: 'slaghound', label: 'Slag Hounds put down', required: 6 }],
    dialogue: {
      offer: 'The hounds come down the path to Brasshollow at night now. Put down six and I’ll sleep. Brin’s warrant, Hild’s coin. Repeatable.',
      progress: 'Slag Hounds run the Slag Terraces.',
      turnIn: 'Quiet tonight. Thank you.'
    },
    rewards: { gold: 70, tokens: 0, potions: 0, mats: null, gear: null }
  },
  ar9_scrap: {
    id: 'ar9_scrap', title: 'The Scrapfield', giverId: 'hild', turnInId: 'slagg', type: 'story', repeatable: false, prereq: 'ar6_terraces',
    objectives: [
      { id: 'scrap', type: 'visit', target: 'ar_scrap', label: 'Reach the Scrapfield (east along Station Nine street)', required: 1 },
      { id: 'husk', type: 'kill', target: 'husk', label: 'Firstforged Husks laid to rest', required: 6 }
    ],
    dialogue: {
      offer: 'East of Station Nine, Deepvein dumps the old Firstforged when the cartel swaps them for Hollowforged. Most are dead iron. Some still walk, and remember nothing but anger. Brin swears one of them talks. If it saw Shaft Nine sealed, I need to hear it.',
      progress: 'Follow Station Nine street east to the Scrapfield, or take the east road up from the Emberrun bridge. The husks are slow and hit hard. The one who talks waits by the road at the Scrapfield’s west edge.',
      turnIn: 'YOU HAVE THE TORIN LOOK. TALL AS A DOOR AND TWICE AS STUBBORN. ...NO. YOU ARE NOT A TORIN. BUT SHE SENT YOU. I AM SLAGG. I HELD THE DOOR OF SHAFT NINE.'
    },
    rewards: { gold: 80, tokens: 0, potions: 1, mats: null, gear: null }
  },
  ar11_cores: {
    id: 'ar11_cores', title: 'Memory Cores', giverId: 'slagg', type: 'story', repeatable: false, prereq: 'ar9_scrap',
    objectives: [{ id: 'core', type: 'inspect', target: 'core', label: 'Memory cores pulled from the scrap heaps', required: 4 }],
    dialogue: {
      offer: 'MY MEMORY IS HOLES. THE OTHERS WHO STOOD WITH ME AT THE DOOR ARE IN THE HEAPS. THEIR CORES STILL HOLD WHAT THEY SAW. BRING ME FOUR. I WILL LISTEN TO THEM AND TELL YOU THE NIGHT OF THE SEALING.',
      progress: 'The memory cores glow inside the scrap heaps across the Scrapfield.',
      turnIn: 'THEY SAY IT TOGETHER NOW. "SIX DOWN. LOWER THE CAGE. CHAIN IT. SEND FOOD ON THE ROPE. THE VEIN COMES UP, THE FOOD GOES DOWN." THE CREW WAS NOT KILLED. THEY WERE KEPT.'
    },
    rewards: { gold: 90, tokens: 1, potions: 1, mats: null, gear: null }
  },
  ar_king: {
    id: 'ar_king', title: 'The Scrapheap King', giverId: 'slagg', type: 'story', repeatable: false, prereq: 'ar11_cores', dungeon: true, optional: true,
    objectives: [{ id: 'king', type: 'kill', target: 'scrapking', label: 'The Scrapheap King laid to rest', required: 1 }],
    dialogue: {
      offer: 'ONE OF US BUILT HIMSELF FROM THE OTHERS. HE WEARS A DOZEN OF MY BROTHERS AND HEARS ALL OF THEM SCREAMING. AT THE FAR END OF THE FIELD. PUT HIM DOWN. BRING FRIENDS. HIS SCRAP STORM HITS EVERYONE NEAR.',
      progress: 'The Scrapheap King stands at the north-east end of the Scrapfield. Spread out when he calls his Scrap Storm.',
      turnIn: 'QUIET. THEY ARE QUIET NOW. THANK YOU.'
    },
    rewards: { gold: 120, tokens: 1, potions: 1, mats: null, gear: reachGear('armor', 'rare', { vanguard: 'King-Scrap Bulwark', arcanist: 'Verdigris Vestments', mender: 'Rivet-Stitched Jerkin' }) }
  },
  ar12_sealing: {
    id: 'ar12_sealing', title: 'The Sealing', giverId: 'slagg', turnInId: 'hild', type: 'story', repeatable: false, prereq: 'ar11_cores',
    objectives: [
      { id: 'foot', type: 'visit', target: 'ar_foothills', label: 'Climb to the Greyspine Foothills', required: 1 },
      { id: 'stalker', type: 'kill', target: 'stalker', label: 'Greyspine Stalkers driven off the trail', required: 6 }
    ],
    dialogue: {
      offer: 'THE FOOD STILL GOES DOWN THE ROPE. THEY STILL LIVE. TELL THE TORIN WOMAN. THE TRAIL TO THE SHAFT HEAD RUNS THROUGH THE FOOTHILLS, AND THE STALKERS HAVE LEARNED THAT PEOPLE CARRY FOOD UP IT. CLEAR IT. THEN GO TO HER.',
      progress: 'Climb the cliff cuts north of Station Nine, the Terraces or the Scrapfield to the Greyspine Foothills. Stalkers pounce on whoever looks weakest: keep your healer close to your tank.',
      turnIn: 'Alive. Kept. Fed on a rope like pit ponies. ...Thank you for telling me plainly. Now I know what to do.'
    },
    rewards: { gold: 100, tokens: 1, potions: 1, mats: null, gear: reachGear('boots', 'rare', { vanguard: 'Snowline Sabatons', arcanist: 'Greyspine Slippers', mender: 'Stalker-Hide Boots' }) }
  },
  ar_white: {
    id: 'ar_white', title: 'Warrant: Old Whitemane', giverId: 'bhboard', type: 'bounty', repeatable: false, prereq: 'ar12_sealing', dungeon: true,
    objectives: [{ id: 'white', type: 'kill', target: 'whitemane', label: 'Old Whitemane brought down', required: 1 }],
    dialogue: {
      offer: 'WARRANT (every family in Brasshollow, signed): Old Whitemane has taken two goats, a mule, and Pellam Grue’s good boots with Pellam still in them. She hunts the snowline west of the shaft head. Bring a full crew. Her roar brings the snow down.',
      progress: 'Old Whitemane prowls the snowfields in the north-west of the Greyspine Foothills.',
      turnIn: 'The whole town will want to touch that pelt. Let them. Then it goes on the Hall wall.'
    },
    rewards: { gold: 120, tokens: 1, potions: 1, mats: null, gear: reachGear('ring', 'rare', 'Whitemane Fang Ring') }
  },
  ar13_shafthead: {
    id: 'ar13_shafthead', title: 'The Head of Shaft Nine', giverId: 'hild', type: 'story', repeatable: false, prereq: 'ar12_sealing',
    objectives: [
      { id: 'shaft', type: 'visit', target: 'ar_shaft', label: 'Reach the Shaft Nine head (top of the Ore Road)', required: 1 },
      { id: 'lift', type: 'inspect', target: 'lift', label: 'The cage lift examined', required: 1 }
    ],
    dialogue: {
      offer: 'The Ore Road ends at the Shaft Nine head, above the foothills. Deepvein keeps sentries on it. Get past them, look at that cage lift, and tell me exactly how it’s chained. When we go down, I want to go down knowing.',
      progress: 'Follow the Ore Road north through Station Nine and the foothill cut to the top. The cage lift is under the headframe.',
      turnIn: 'Cartel chain, a Deepvein seal, and the winding gear jammed with a spike. We will need smiths, rope, and a crew who doesn’t scare. ...I have the first two. When the lift is ready, Shaft Nine opens. We bring them up.'
    },
    rewards: { gold: 140, tokens: 2, potions: 2, mats: null, gear: reachGear('weapon', 'rare', { vanguard: 'Torin Family Pick', arcanist: 'Headframe Lantern-Staff', mender: 'Lift-Cage Censer' }) }
  },
  // ---- v0.18 Shaft Nine
  ar14_lift: {
    id: 'ar14_lift', title: 'Open the Lift', giverId: 'hild', type: 'story', repeatable: false, prereq: 'ar13_shafthead',
    objectives: [
      { id: 'tools', type: 'talk', target: 'ketta', label: 'Borrow chain-cutters from Drillwarden Ketta (Brasshollow)', required: 1 },
      { id: 'rope', type: 'talk', target: 'brin', label: 'Collect the winding rope from Brin (Slag Terraces)', required: 1 },
      { id: 'chain', type: 'inspect', target: 'chain', label: 'Cut the cartel chain at the Shaft Nine head', required: 1 }
    ],
    dialogue: {
      offer: 'Ketta keeps a pair of cutters that will bite Deepvein iron. Brin has been braiding winding rope since the day they sealed it; he thinks I don’t know. Get both, go up to the shaft head and cut that chain. The moment that cage runs, we go down.',
      progress: 'Ketta is by the Brasshollow forge. Brin keeps watch at the south edge of the Slag Terraces. Then up the Ore Road to the shaft head: the chain is wrapped round the cage.',
      turnIn: 'You cut it. ...Then it’s real. Take whoever you trust. Six men, Halden, Ossa, Keld, Griggs, Venn, and my brother Bram. Ride the cage down. Bring them up.'
    },
    rewards: { gold: 150, tokens: 2, potions: 2, mats: null, gear: reachGear('ring', 'rare', 'Lift-Winder’s Band') }
  },
  ar15_down: {
    id: 'ar15_down', title: 'Bring Them Up', giverId: 'hild', type: 'story', repeatable: false, prereq: 'ar14_lift',
    objectives: [
      { id: 'free', type: 'inspect', target: 'shackle', label: 'Miners freed in the prisoners’ cut', required: 6 },
      { id: 'aurel', type: 'kill', target: 'aurel', label: 'Factor Aurel of Halcyon defeated', required: 1 }
    ],
    dialogue: {
      offer: 'Down the cage. Deepvein guards the first levels; past the rope ledge is Hagan, who lowers their food and takes a cut of it. The men are on the ninth level, chained to the silver. Whoever is buying that silver will be down there with them. Bring them up, and bring me whoever is in charge.',
      progress: 'Ride the cage lift at the shaft head (party of 3 recommended). Three levels, joined by lifts. Free all six in the prisoners’ cut, then finish whoever runs the Auger.',
      turnIn: 'Bram. ...Bram. Six of them, thin as rope, all walking. And this, from the Factor’s coat: a Halcyon charter for every deep vein in the Reaches, signed by Deepvein and witnessed by Meridian. They weren’t buying silver. They were buying the mountain. That’s a fight for later. Tonight, Brasshollow drinks.'
    },
    rewards: { gold: 300, tokens: 4, potions: 3, mats: null, gear: reachGear('armor', 'rare', { vanguard: 'Ninth-Level Hauberk', arcanist: 'Silver-Lit Vestments', mender: 'Rescuer’s Jerkin', ranger: 'Shaft Nine Leathers', con: 'Cut-Rope Coat' }) }
  }
});
