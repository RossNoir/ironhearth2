// v0.23.0 Playable races (docs/HANDOFF.md "Peoples of Kaldera"). One place for what a race is: its name, a line of
// flavour, its small passive, the colours the creator offers, and where its reputation starts (on top of
// factions.js FACTION_START).
// Old characters have no race: they read as Human (raceOf) and get one free race change on the title screen.
export const RACE_IDS = ['human', 'dwarf', 'elf', 'hajat', 'firstforged'];

export const RACE_DEFS = {
  human: {
    name: 'Human', blurb: 'Clerks, crews and the displaced: Kaldera runs on human hands and human scrip.',
    passive: 'Scrip-Wise', passiveText: '+5% gold from loot and quests',
    skins: ['#f6d9bd', '#f0c49c', '#d9a374', '#a8704a', '#7a4a2f', '#4f3022'], skinLabel: 'Skin',
    hairs: ['#1d1a24', '#4a2a1a', '#8a4a22', '#d9b45a', '#e8e4f4', '#b8321e', '#3a5fb0', '#2f8f5a'], hairLabel: 'Hair',
    rep: { open_hearth: 1200 }, repText: 'Friendly: Open Hearth'
  },
  dwarf: {
    name: 'Dwarf', blurb: 'Once master engineers, now Deepvein miners working off debt. Stubborn, and owed a great deal.',
    passive: 'Stoneborn', passiveText: '+5% health · extra ore when mining',
    skins: ['#f6d9bd', '#f0c49c', '#d9a374', '#a8704a', '#7a4a2f', '#4f3022'], skinLabel: 'Skin',
    hairs: ['#1d1a24', '#4a2a1a', '#8a4a22', '#d9b45a', '#e8e4f4', '#b8321e', '#9a9aa6', '#c97a3a'], hairLabel: 'Hair & beard',
    rep: { open_hearth: 300, free_miners: 1000, deepvein: -1200 }, repText: 'Friendly: Free Miners'
  },
  elf: {
    name: 'Tech Elf', blurb: 'Engineer-aristocrats who run Lumen Cellworks. A few of them fear what the cells cost.',
    passive: 'Cell-Sight', passiveText: '+3% power · extra essence when gathering',
    skins: ['#f8e8dc', '#f0d6c4', '#e4c8b0', '#c9a88e', '#c4bce2', '#9a90c4'], skinLabel: 'Skin',
    hairs: ['#f4f2fa', '#d9d4e8', '#e8d27a', '#1d1a24', '#3a5fb0', '#8a3ab0', '#2f8f8a', '#b8321e'], hairLabel: 'Hair',
    rep: { open_hearth: 300, lumen: 1000 }, repText: 'Friendly: Lumen'
  },
  hajat: {
    name: 'Hajat', blurb: 'Lizard-folk caravan traders of the desert routes: assay, glass and water-rights. They trust no grid.',
    passive: 'Caravaneer', passiveText: 'Sell items for 10% more · extra herbs when gathering',
    skins: ['#7fa85a', '#5f8a4a', '#3f6a4a', '#b8a050', '#c9783a', '#6a8a9a'], skinLabel: 'Scales',
    hairs: ['#c23b2e', '#e8b43a', '#3a6ab0', '#2f8f5a', '#e8e4f4', '#7a4a9a'], hairLabel: 'Crest',
    rep: { open_hearth: 300, caravans: 1000, meridian: -1200 }, repText: 'Friendly: Caravans'
  },
  firstforged: {
    name: 'Firstforged', blurb: 'A golem with a mind, built three centuries ago and replaced by mindless Hollowforged. Free, and wary.',
    passive: 'Riveted', passiveText: 'Take 5% less damage',
    skins: ['#c9a24a', '#b07040', '#8a8f98', '#b8c0cc', '#c07850', '#4a4e58'], skinLabel: 'Finish',
    hairs: ['#5be4fd', '#9be22e', '#f2c94c', '#f87171', '#c084fc', '#f4f4f4'], hairLabel: 'Eyes',
    rep: { firstforged: 1000, deepvein: -1200 }, repText: 'Friendly: Free Firstforged'
  }
};

export const raceOf = look => (look && RACE_DEFS[look.race] ? look.race : 'human');
// the hero sheet for a class on a race: sprite_<class> for Humans (the original art), sprite_<class>_<race> otherwise
export const heroKey = (cls, look) => { const r = raceOf(look); return r === 'human' ? `sprite_${cls}` : `sprite_${cls}_${r}`; };
// a fresh look for a race (creator defaults, hires and wayfarers): the race's own colours
export function raceLook(race, pick = a => a[0], accent = null) {
  const d = RACE_DEFS[race] || RACE_DEFS.human;
  return { race, skin: pick(d.skins), hair: pick(d.hairs), accent };
}
