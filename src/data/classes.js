// Project Ironhearth · data/classes.js: XP curve and CLASS_DEFS.
// ==================== XP CURVE (Slower Authentic Lv 1-6) ====================
// XP to go from level lv to lv+1. Tuned so 1→10 takes ~1–1.5 h at 1× with quests giving ~60% of it.
export const XP_TABLE = [0, 500, 780, 1120, 1530, 2000, 2530, 3120, 3780, 4500, 5700, 6500, 7300, 8200, 9100, 10100, 11100, 12200, 13300, 14500];
// v0.27.0 the cap is 35: Lv 20 -> 35 keeps climbing about +1,300 XP a level (index = XP to go from that level to the next)
export const MAX_LEVEL = 35;
for (let lv = 20; lv < MAX_LEVEL; lv++) XP_TABLE[lv] = XP_TABLE[lv - 1] + 1300;
export function getXpForLevel(lv) { return XP_TABLE[Math.max(1, Math.min(MAX_LEVEL - 1, lv))]; }
export const mobXp = lv => lv <= 10 ? 20 + 5 * (lv - 1) : lv <= 20 ? 65 + 4 * (lv - 10) : 105 + 6 * (lv - 20);

// ==================== CLASS DEFINITIONS ====================
export const CLASS_DEFS = {
  vanguard: {
    id: 'vanguard', name: 'Vanguard', role: 'Tank', color: '#f59e0b',
    resName: 'Rage', resColor: '#ef4444', maxRes: 100,
    baseHp: 195, hpPerLv: 30, basePower: 14, powerPerLv: 3.2, range: 56,
    skills: [
      { id: 'shieldSlam',  name: 'Shield Slam',  icon: '🛡️', cd: 4.0,  cost: 0,  rageGain: 18, range: 62,  desc: 'Heavy slam + high threat. Builds Rage.' },
      { id: 'cleave',      name: 'Cleave',       icon: '🪓', cd: 6.0,  cost: 20, range: 88,  desc: 'AoE sweep hitting all nearby foes.' },
      { id: 'battleShout', name: 'Battle Shout', icon: '📯', cd: 16.0, cost: 15, range: 0,   desc: '+25% Party Power for 12s.' },
      { id: 'taunt',       name: 'Taunt',        icon: '🤬', cd: 8.0,  cost: 0,  range: 185, desc: 'Forces target to attack Vanguard.' },
      { id: 'shieldBash',  name: 'Shield Bash',  icon: '👊', cd: 9.0,  cost: 10, range: 68,  desc: 'Interrupts enemy spellcasting.' },
      { id: 'aegisWall',   name: 'Aegis Wall',   icon: '🏰', cd: 25.0, cost: 0,  range: 0,   desc: '50% damage reduction for 8s.' }
    ]
  },
  arcanist: {
    id: 'arcanist', name: 'Arcanist', role: 'DPS', color: '#22d3ee',
    resName: 'Mana', resColor: '#3b82f6', maxRes: 120,
    baseHp: 124, hpPerLv: 17, basePower: 19, powerPerLv: 4.2, range: 235,
    skills: [
      { id: 'fireball',       name: 'Fireball',        icon: '🔥', cd: 2.5,  cost: 14, range: 255, castTime: 1.0, desc: '1.0s Hearthcraft cast. Heavy fire bolt + burn.' },
      { id: 'frostNova',      name: 'Frost Nova',      icon: '❄️', cd: 8.5,  cost: 20, range: 135, desc: 'AoE frost blast + slows nearby foes.' },
      { id: 'arcaneMissiles', name: 'Arcane Missiles', icon: '🔮', cd: 5.5,  cost: 18, range: 255, desc: 'Instant volley of 3 arcane bolts.' },
      { id: 'blinkBarrier',   name: 'Arcane Barrier',  icon: '✨', cd: 14.0, cost: 18, range: 0,   desc: 'Protective barrier (-35% dmg, 8s).' },
      { id: 'counterspell',   name: 'Counterspell',    icon: '🚫', cd: 10.0, cost: 12, range: 260, desc: 'Interrupts enemy spellcasting.' },
      { id: 'meteor',         name: 'Meteor',          icon: '☄️', cd: 24.0, cost: 32, range: 260, desc: 'Massive AoE meteor impact.' }
    ]
  },
  mender: {
    id: 'mender', name: 'Mender', role: 'Healer', color: '#fef08a',
    resName: 'Mana', resColor: '#3b82f6', maxRes: 140,
    baseHp: 138, hpPerLv: 20, basePower: 16, powerPerLv: 3.6, range: 215,
    skills: [
      { id: 'flashHeal',       name: 'Flash Heal',        icon: '💚', cd: 2.8,  cost: 18, range: 260, desc: 'Heals selected or lowest HP ally.' },
      { id: 'renew',           name: 'Renew',             icon: '🌿', cd: 5.5,  cost: 14, range: 260, desc: 'Heal-over-time on target ally.' },
      { id: 'smite',           name: 'Smite',             icon: '⚡', cd: 2.0,  cost: 10, range: 235, desc: 'Radiant bolt against enemies.' },
      { id: 'prayerOfHealing', name: 'Prayer of Healing', icon: '☀️', cd: 10.0, cost: 26, range: 280, desc: 'Heals the entire party.' },
      { id: 'silenceDispel',   name: 'Silence',           icon: '🔕', cd: 11.0, cost: 12, range: 245, desc: 'Interrupts enemy spellcasting.' },
      { id: 'divineHalo',      name: 'Divine Halo',       icon: '👼', cd: 25.0, cost: 34, range: 300, desc: 'Big party heal + protective shield.' }
    ]
  },
  // v0.17: bow at range, short sword up close (switches by itself), and an animal companion
  ranger: {
    id: 'ranger', name: 'Ranger', role: 'DPS', color: '#84cc16',
    resName: 'Focus', resColor: '#facc15', maxRes: 100, regen: 10,
    baseHp: 150, hpPerLv: 22, basePower: 17.5, powerPerLv: 3.9, range: 230, melee: 74,
    skills: [
      { id: 'aimedShot',   name: 'Aimed Shot',   icon: '🏹', cd: 3.0,  cost: 22, range: 250, desc: 'Heavy bow shot. Your main damage.' },
      { id: 'twinSlash',   name: 'Twin Slash',   icon: '⚔️', cd: 5.0,  cost: 18, range: 72, melee: true, desc: 'Two fast sword cuts when a foe is close.' },
      { id: 'sicEm',       name: 'Sic ’Em',      icon: '🐾', cd: 9.0,  cost: 15, range: 260, desc: 'Your pet pounces for a big hit and draws the foe.' },
      { id: 'fallBack',    name: 'Fall Back',    icon: '💨', cd: 14.0, cost: 10, range: 0,   desc: 'Leap away and slow your target (3s).' },
      { id: 'pinningShot', name: 'Pinning Shot', icon: '📌', cd: 10.0, cost: 12, range: 250, desc: 'Interrupts enemy spellcasting.' },
      { id: 'volley',      name: 'Volley',       icon: '🌧️', cd: 22.0, cost: 35, range: 260, desc: 'Arrows rain on an area in three waves.' }
    ]
  },
  // v0.17: knives, stealth and dirty tricks
  con: {
    id: 'con', name: 'Con', role: 'DPS', color: '#a78bfa',
    resName: 'Nerve', resColor: '#e879f9', maxRes: 100, regen: 14,
    baseHp: 140, hpPerLv: 21, basePower: 18.5, powerPerLv: 4.1, range: 56,
    skills: [
      { id: 'shiv',         name: 'Shiv',           icon: '🔪', cd: 2.2,  cost: 18, range: 62, melee: true, desc: 'Quick knife. Hits harder while the foe is busy with someone else.' },
      { id: 'shadow',       name: 'Shadow',         icon: '🌑', cd: 2.0,  cost: 0,  range: 0,   desc: 'Stealth (out of combat). Hires hold back. Press again to step out.' },
      { id: 'ambush',       name: 'Ambush',         icon: '🗡️', cd: 8.0,  cost: 30, range: 66, melee: true, desc: 'From Shadow only: a huge opener that stuns 2s.' },
      { id: 'smokeBomb',    name: 'Smoke Bomb',     icon: '💭', cd: 20.0, cost: 20, range: 0,   desc: 'Drop all enemy attention on you and vanish for 3s.' },
      { id: 'throatJab',    name: 'Throat Jab',     icon: '✋', cd: 10.0, cost: 15, range: 66, melee: true, desc: 'Interrupts enemy spellcasting.' },
      { id: 'thousandCuts', name: 'Thousand Cuts',  icon: '🌪️', cd: 18.0, cost: 35, range: 0,   desc: 'A flurry that cuts everything around you.' }
    ]
  }
};
export const ALL_CLASSES = ['vanguard', 'arcanist', 'mender', 'ranger', 'con'];
