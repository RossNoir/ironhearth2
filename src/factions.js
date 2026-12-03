// v0.23.1 Factions and reputation. Standing is a number per faction; tiers are bands of it. Quests raise the giver's
// faction, kills of cartel / Halcyon / Plaugist enemies lower theirs (and nudge their rivals up). Where you start depends
// on your race (src/races.js RACE_DEFS[*].rep, on top of FACTION_START). Effects for now: better prices in a faction's
// towns from Friendly up, and greetings from its people.
export const FACTION_IDS = ['open_hearth', 'free_miners', 'caravans', 'firstforged', 'plaugist', 'deepvein', 'meridian', 'lumen', 'halcyon'];

export const FACTIONS = {
  open_hearth: { name: 'Open Hearth', icon: '🔥', color: '#fb923c', blurb: 'The west\'s own: Ironhearth, Hearthgate, the Thornmere Reeve and the Ashwatch militia.', towns: 'Ironhearth, Hearthgate, Thornmere Crossing, Ashwatch' },
  free_miners: { name: 'Free Miners', icon: '⛏️', color: '#fbbf24', blurb: 'Brasshollow\'s miners, out from under Deepvein\'s debt and staying out.', towns: 'Brasshollow' },
  caravans: { name: 'Hajat Caravans', icon: '🐪', color: '#a3e635', blurb: 'Lizard-folk traders of the desert routes: assay, glass and water-rights.' },
  firstforged: { name: 'Free Firstforged', icon: '⚙️', color: '#7dd3fc', blurb: 'Golems with minds, scrapped for mindless Hollowforged. Some walk free.' },
  plaugist: { name: 'Plaugist', icon: '🏺', color: '#bef264', blurb: 'Fallow-touched people of the dump zones. Mostly hostile. Not all.' },
  deepvein: { name: 'Deepvein Concern', icon: '🪨', color: '#f87171', blurb: 'The mining cartel: company towns, scrip wages, the Foremen\'s Guard.' },
  meridian: { name: 'Meridian Grid', icon: '⚡', color: '#38bdf8', blurb: 'The power cartel: Line Wardens as private law, supply throttled to hold prices up.' },
  lumen: { name: 'Lumen Cellworks', icon: '💡', color: '#c084fc', blurb: 'Elf-led refiners who set the cell standard, and bury the recharge research.' },
  halcyon: { name: 'Halcyon Compact', icon: '🏛️', color: '#e2e8f0', blurb: 'The east beyond the Greyspine, surveying the Quarry for the last deposits.' }
};
// where everyone starts before race: the cartels and Halcyon are wary of you, the Plaugist more so
export const FACTION_START = { plaugist: -500, deepvein: -500, meridian: -500, halcyon: -500 };

export const REP_MIN = -42000, REP_MAX = 42000;
// [name, lowest value, colour]
export const REP_TIERS = [
  ['Hated', -42000, '#dc2626'], ['Hostile', -3000, '#f87171'], ['Unfriendly', -1500, '#fb923c'], ['Neutral', 0, '#facc15'],
  ['Friendly', 1000, '#4ade80'], ['Honored', 3000, '#22c55e'], ['Revered', 6000, '#2dd4bf'], ['Exalted', 10000, '#a78bfa']
];
export function repTier(v) { let i = 0; while (i + 1 < REP_TIERS.length && v >= REP_TIERS[i + 1][1]) i++; return i; }
export const tierName = v => REP_TIERS[repTier(v)][0];
export const FRIENDLY = 4;   // tier index
// progress within the tier (0..1) and the span, for the bar
export function repProgress(v) {
  const i = repTier(v), lo = REP_TIERS[i][1], hi = i + 1 < REP_TIERS.length ? REP_TIERS[i + 1][1] : REP_MAX;
  return { lo, hi, frac: Math.max(0, Math.min(1, (v - lo) / (hi - lo))) };
}
// price edge in a faction's towns: Friendly 5%, Honored 10%, Revered 15%, Exalted 20%
export const repPriceEdge = v => Math.max(0, repTier(v) - FRIENDLY + 1) * 0.05;

// whose people the quest givers are (anyone not listed is Open Hearth)
export const GIVER_FACTION = {
  hild: 'free_miners', bram: 'free_miners', brin: 'free_miners', ketta: 'free_miners', durra: 'free_miners', maelis: 'free_miners',
  venn: 'free_miners', mott: 'free_miners', bhboard: 'free_miners', corik: 'free_miners',
  sesh: 'caravans', kesh: 'caravans', slagg: 'firstforged', wren: 'plaugist'
};
export const giverFaction = id => GIVER_FACTION[id] || 'open_hearth';

// which side an enemy is on (by its boss id, else its name); Slagborn raiders, Hollowforged machines and beasts have none
const BOSS_FACTION = { av_boss_deepvein: 'deepvein', av_boss_meridian: 'meridian', av_boss_lumen: 'lumen', av_boss_compact: 'halcyon', sn_hagan: 'deepvein', sn_auger: 'deepvein', boss_varek: 'deepvein', sn_aurel: 'halcyon', md_ivet: 'meridian', md_prest: 'meridian' };
export function enemyFaction(e) {
  if (e.id in BOSS_FACTION) return BOSS_FACTION[e.id];
  const n = e.name || '';
  if (/Deepvein|Foremen|Shaft Nine Sentry|Tally|Paymaster/.test(n)) return 'deepvein';
  if (/Meridian|Line Warden|Line-Captain|Cell Tech|Cell-Matron/.test(n)) return 'meridian';
  if (/Halcyon|Compact|Surveyor-Captain/.test(n)) return 'halcyon';
  if (/Lumen/.test(n)) return 'lumen';
  if (/Plaugist|Mother Ash/.test(n)) return 'plaugist';
  return null;
}
// killing one of theirs pleases their enemies a little
export const KILL_RIVAL = { deepvein: 'free_miners', meridian: 'open_hearth', halcyon: 'open_hearth' };
// the faction whose prices apply in a town (by map)
export const TOWN_FACTION = { anvil_reaches: 'free_miners', ironhearth: 'open_hearth', hearthgate: 'open_hearth', thornmere: 'open_hearth', ashen_quarry: 'open_hearth', drowned_basin: 'open_hearth' };

// what a faction's people say when they like you (Friendly and up)
export const GREETINGS = {
  open_hearth: ['The road\'s safer with you on it.', 'Ironhearth remembers who stood with it.', 'Good to see a friend of the Hearth.', 'Warm yourself. You\'ve earned the fire.'],
  free_miners: ['Hild\'s friend. Mind the props.', 'Free hands, free seams. Welcome back.', 'No scrip here. Your word\'s good enough.', 'Brasshollow owes you a round, and pays its debts.'],
  caravans: ['The sand remembers a fair trader.', 'Water for you, friend. Always.', 'Your name is spoken well at our fires.'],
  firstforged: ['You treat iron like it can think. It can.', 'Three hundred years, and you\'re one of the good ones.'],
  plaugist: ['You didn\'t look away. Most do.', 'The ash knows your footsteps now.']
};
