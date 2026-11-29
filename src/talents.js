// Talent trees: 3 trees x 7 talents per class (from the Kaldera handoff: 1 point per level from Lv 5).
// Layout per tree: tier 0 = three 3-rank talents, tier 1 = two 2-rank talents (needs 4 points in the tree),
// tier 2 = one 2-rank talent (needs 8), tier 3 = one 1-rank capstone (needs 12). A full tree is 16 points.
// Effects are numeric keys summed per rank; the game reads them through tv(member, key).
export const TIER_REQ = [0, 4, 8, 12];
export const talentPointsAt = lv => Math.max(0, lv - 4);

const T = (id, name, icon, tier, ranks, fx, desc) => ({ id, name, icon, tier, ranks, fx, desc });

export const TREES = {
  vanguard: [
    { id: 'bulwark', name: 'Bulwark', role: 'Tank', color: '#60a5fa', talents: [
      T('v_tough', 'Toughness', '🧱', 0, 3, { hpPct: 0.04 }, '+4% max HP per rank.'),
      T('v_shieldm', 'Shield Mastery', '🛡️', 0, 3, { dmgTakenPct: -0.03 }, 'Take 3% less damage per rank.'),
      T('v_menace', 'Menace', '😠', 0, 3, { threatPct: 0.10 }, '+10% threat per rank.'),
      T('v_unbreak', 'Unbreakable', '🏰', 1, 2, { 'cdPct:aegisWall': -0.15 }, 'Aegis Wall cooldown −15% per rank.'),
      T('v_hbash', 'Heavy Bash', '👊', 1, 2, { stunDur: 0.5 }, 'Interrupts stun 0.5s longer per rank.'),
      T('v_slam', 'Stalwart Slam', '💥', 2, 2, { 'dmgPct:shieldSlam': 0.12 }, 'Shield Slam +12% damage per rank.'),
      T('v_laststand', 'Last Stand', '⛨', 3, 1, { lastStand: 1 }, 'CAPSTONE · Dropping below 30% HP triggers a free Aegis Wall (once per 60s).')
    ] },
    { id: 'fury', name: 'Fury', role: 'Damage', color: '#f87171', talents: [
      T('v_cruel', 'Cruelty', '🗡️', 0, 3, { critPct: 0.02 }, '+2% critical chance per rank.'),
      T('v_wmast', 'Weapon Mastery', '⚔️', 0, 3, { autoPct: 0.08 }, 'Auto-attacks +8% damage per rank.'),
      T('v_bcleave', 'Brutal Cleave', '🪓', 0, 3, { 'dmgPct:cleave': 0.10 }, 'Cleave +10% damage per rank.'),
      T('v_bloodthirst', 'Bloodthirst', '🩸', 1, 2, { lifestealPct: 0.03 }, 'Heal for 3% of damage dealt per rank.'),
      T('v_exec', 'Executioner', '☠️', 1, 2, { executePct: 0.15 }, '+15% damage to enemies below 30% HP per rank.'),
      T('v_rage', 'Rage Engine', '🔥', 2, 2, { rageGenPct: 0.20 }, '+20% Rage generation per rank.'),
      T('v_rampage', 'Rampage', '🌪️', 3, 1, { rampage: 1 }, 'CAPSTONE · Kills reset Shield Slam and grant +20% Power for 6s.')
    ] },
    { id: 'warden', name: 'Warden', role: 'Support', color: '#fbbf24', talents: [
      T('v_cvoice', 'Commanding Voice', '📯', 0, 3, { shoutDur: 2 }, 'Battle Shout lasts 2s longer per rank.'),
      T('v_bcry', 'Battle Cry', '📣', 0, 3, { shoutPct: 0.05 }, 'Battle Shout grants +5% more Power per rank.'),
      T('v_watch', 'Watchful', '👁️', 0, 3, { partyHpPct: 0.02 }, 'Party max HP +2% per rank (aura).'),
      T('v_staunt', 'Swift Taunt', '🤬', 1, 2, { 'cdPct:taunt': -0.15 }, 'Taunt cooldown −15% per rank.'),
      T('v_iwill', 'Iron Will', '🔨', 1, 2, { 'cdPct:shieldBash': -0.12 }, 'Shield Bash cooldown −12% per rank.'),
      T('v_valor', 'Shared Valor', '🎖️', 2, 2, { partyPowPct: 0.03 }, 'Party Power +3% per rank (aura).'),
      T('v_banner', 'Rallying Banner', '🚩', 3, 1, { banner: 1 }, 'CAPSTONE · Battle Shout also heals the party for 15% of max HP.')
    ] }
  ],
  arcanist: [
    { id: 'ember', name: 'Ember', role: 'Fire', color: '#fb923c', talents: [
      T('a_ignite', 'Ignition', '🔥', 0, 3, { 'dmgPct:fireball': 0.06 }, 'Fireball +6% damage per rank.'),
      T('a_sear', 'Searing Burn', '♨️', 0, 3, { burnPct: 0.20 }, 'Fireball burn +20% per rank.'),
      T('a_quick', 'Quick Casting', '⏱️', 0, 3, { castFaster: 0.1 }, 'Fireball casts 0.1s faster per rank.'),
      T('a_cmass', 'Critical Mass', '✴️', 1, 2, { critPct: 0.03 }, '+3% critical chance per rank.'),
      T('a_kindle', 'Kindling', '🪵', 1, 2, { 'costPct:fireball': -0.10 }, 'Fireball costs 10% less Mana per rank.'),
      T('a_fpow', 'Fire Power', '☄️', 2, 2, { 'dmgPct:meteor': 0.15 }, 'Meteor +15% damage per rank.'),
      T('a_pyro', 'Pyroclasm', '🌋', 3, 1, { pyroclasm: 1 }, 'CAPSTONE · Fireball crits spread its burn to nearby enemies.')
    ] },
    { id: 'frost', name: 'Frost', role: 'Control', color: '#7dd3fc', talents: [
      T('a_chill', 'Chill', '🥶', 0, 3, { slowDur: 1 }, 'Frost Nova slows 1s longer per rank.'),
      T('a_shards', 'Ice Shards', '❄️', 0, 3, { 'dmgPct:frostNova': 0.10 }, 'Frost Nova +10% damage per rank.'),
      T('a_coldblood', 'Cold Blood', '🌨️', 0, 3, { hpPct: 0.03 }, '+3% max HP per rank.'),
      T('a_permafrost', 'Permafrost', '🏔️', 1, 2, { 'cdPct:frostNova': -0.15 }, 'Frost Nova cooldown −15% per rank.'),
      T('a_icebar', 'Ice Barrier', '🔷', 1, 2, { barrierPct: 0.10 }, 'Arcane Barrier blocks 10% more damage per rank.'),
      T('a_shatter', 'Shatter', '💠', 2, 2, { slowedDmgPct: 0.15 }, '+15% damage to slowed enemies per rank.'),
      T('a_deepfreeze', 'Deep Freeze', '🧊', 3, 1, { deepFreeze: 1 }, 'CAPSTONE · Frost Nova freezes non-boss enemies solid for 2s.')
    ] },
    { id: 'arcane', name: 'Arcane', role: 'Burst', color: '#c084fc', talents: [
      T('a_afocus', 'Arcane Focus', '🔮', 0, 3, { 'dmgPct:arcaneMissiles': 0.08 }, 'Arcane Missiles +8% damage per rank.'),
      T('a_clear', 'Clearcasting', '💧', 0, 3, { manaRegenPct: 0.15 }, '+15% Mana regeneration per rank.'),
      T('a_amind', 'Arcane Mind', '🧠', 0, 3, { powerPct: 0.03 }, '+3% Power per rank.'),
      T('a_qmind', 'Quickened Mind', '⚡', 1, 2, { 'cdPct:arcaneMissiles': -0.12 }, 'Arcane Missiles cooldown −12% per rank.'),
      T('a_scounter', 'Swift Counter', '🚫', 1, 2, { 'cdPct:counterspell': -0.15 }, 'Counterspell cooldown −15% per rank.'),
      T('a_potency', 'Arcane Potency', '✨', 2, 2, { critPct: 0.03 }, '+3% critical chance per rank.'),
      T('a_surge', 'Arcane Surge', '🌀', 3, 1, { surge: 1 }, 'CAPSTONE · Arcane Missiles fires 5 bolts and has a 30% chance to reset.')
    ] }
  ],
  mender: [
    { id: 'dawn', name: 'Dawn', role: 'Big Heals', color: '#fde68a', talents: [
      T('m_rad', 'Radiance', '💚', 0, 3, { 'dmgPct:flashHeal': 0.06 }, 'Flash Heal +6% healing per rank.'),
      T('m_sfocus', 'Spiritual Focus', '🕯️', 0, 3, { 'costPct:flashHeal': -0.08 }, 'Flash Heal costs 8% less Mana per rank.'),
      T('m_devo', 'Devotion', '🙏', 0, 3, { healPct: 0.03 }, 'All healing +3% per rank.'),
      T('m_sprayer', 'Swift Prayer', '☀️', 1, 2, { 'cdPct:prayerOfHealing': -0.15 }, 'Prayer of Healing cooldown −15% per rank.'),
      T('m_inner', 'Inner Light', '🌅', 1, 2, { manaRegenPct: 0.15 }, '+15% Mana regeneration per rank.'),
      T('m_bhalo', 'Blessed Halo', '👼', 2, 2, { 'dmgPct:divineHalo': 0.15 }, 'Divine Halo +15% healing per rank.'),
      T('m_guardian', 'Guardian Light', '🌟', 3, 1, { guardian: 1 }, 'CAPSTONE · Flash Heal on an ally below 35% heals 50% more and shields them.')
    ] },
    { id: 'grove', name: 'Grove', role: 'Heal-over-Time', color: '#86efac', talents: [
      T('m_rejuv', 'Rejuvenation', '🌿', 0, 3, { renewPct: 0.10 }, 'Renew heals 10% more per rank.'),
      T('m_bark', 'Thick Bark', '🌳', 0, 3, { hpPct: 0.04 }, '+4% max HP per rank.'),
      T('m_bloom', 'Lifebloom', '🌸', 0, 3, { renewDur: 1 }, 'Renew lasts 1s longer per rank.'),
      T('m_wild', 'Wild Growth', '🍃', 1, 2, { 'dmgPct:prayerOfHealing': 0.12 }, 'Prayer of Healing +12% healing per rank.'),
      T('m_nswift', 'Nature’s Swiftness', '🌱', 1, 2, { 'cdPct:renew': -0.15 }, 'Renew cooldown −15% per rank.'),
      T('m_seed', 'Living Seed', '🌰', 2, 2, { partyHpPct: 0.03 }, 'Party max HP +3% per rank (aura).'),
      T('m_ever', 'Evergrowth', '🌲', 3, 1, { evergrowth: 1 }, 'CAPSTONE · Renew blooms on every party member at half strength.')
    ] },
    { id: 'judgment', name: 'Judgment', role: 'Smite', color: '#facc15', talents: [
      T('m_rfury', 'Righteous Fury', '⚡', 0, 3, { 'dmgPct:smite': 0.08 }, 'Smite +8% damage per rank.'),
      T('m_hfire', 'Holy Fire', '🔆', 0, 3, { critPct: 0.02 }, '+2% critical chance per rank.'),
      T('m_zeal', 'Zeal', '📿', 0, 3, { 'costPct:smite': -0.10 }, 'Smite costs 10% less Mana per rank.'),
      T('m_absol', 'Absolution', '✝️', 1, 2, { smiteHealPct: 0.15 }, 'Smite heals your most injured ally for 15% of its damage per rank.'),
      T('m_ssil', 'Swift Silence', '🔕', 1, 2, { 'cdPct:silenceDispel': -0.15 }, 'Silence cooldown −15% per rank.'),
      T('m_dstr', 'Divine Strength', '💪', 2, 2, { powerPct: 0.04 }, '+4% Power per rank.'),
      T('m_wrath', 'Wrath', '⚖️', 3, 1, { wrath: 1 }, 'CAPSTONE · Smite has a 25% chance to stun for 1.5s and heals your weakest ally for 50% of its damage.')
    ] }
  ],
  // v0.17
  ranger: [
    { id: 'beastmaster', name: 'Beastmaster', role: 'Pet', color: '#a3e635', talents: [
      T('r_bond', 'Kindred Bond', '🐾', 0, 3, { petHpPct: 0.08 }, 'Your pet has +8% max HP per rank.'),
      T('r_claws', 'Sharpened Claws', '🦴', 0, 3, { petDmgPct: 0.08 }, 'Your pet deals +8% damage per rank.'),
      T('r_sic', 'Quick Command', '📣', 0, 3, { 'cdPct:sicEm': -0.08 }, 'Sic ’Em cooldown −8% per rank.'),
      T('r_pounce', 'Savage Pounce', '💥', 1, 2, { 'dmgPct:sicEm': 0.15 }, 'Sic ’Em hits 15% harder per rank.'),
      T('r_hide', 'Thick Hide', '🛡️', 1, 2, { petDmgTaken: -0.10 }, 'Your pet takes 10% less damage per rank.'),
      T('r_pack', 'Pack Leader', '🐺', 2, 2, { petThreatPct: 0.25 }, 'Your pet draws 25% more attention per rank.'),
      T('r_wrath', 'Bestial Wrath', '😤', 3, 1, { bestialWrath: 1 }, 'CAPSTONE · Sic ’Em sends your pet into a frenzy: double damage for 6s.')
    ] },
    { id: 'marksman', name: 'Marksman', role: 'Bow', color: '#facc15', talents: [
      T('r_aim', 'Steady Aim', '🎯', 0, 3, { 'dmgPct:aimedShot': 0.06 }, 'Aimed Shot +6% damage per rank.'),
      T('r_eye', 'Hawk Eye', '👁️', 0, 3, { critPct: 0.02 }, '+2% critical chance per rank.'),
      T('r_long', 'Long Shot', '📏', 0, 3, { farDmgPct: 0.05 }, 'Aimed Shot +5% damage per rank against targets over 6 tiles away.'),
      T('r_quick', 'Quick Draw', '⏱️', 1, 2, { 'cdPct:aimedShot': -0.10 }, 'Aimed Shot cooldown −10% per rank.'),
      T('r_pin', 'Pinpoint', '📌', 1, 2, { 'cdPct:pinningShot': -0.15 }, 'Pinning Shot cooldown −15% per rank.'),
      T('r_rain', 'Arrow Storm', '🌧️', 2, 2, { 'dmgPct:volley': 0.15 }, 'Volley +15% damage per rank.'),
      T('r_trick', 'Trick Shot', '🏹', 3, 1, { trickShot: 1 }, 'CAPSTONE · Aimed Shot also strikes a second nearby enemy for half damage.')
    ] },
    { id: 'skirmisher', name: 'Skirmisher', role: 'Blade', color: '#fb923c', talents: [
      T('r_blade', 'Blade Practice', '🗡️', 0, 3, { autoPct: 0.08 }, 'Basic attacks (bow and sword) +8% damage per rank.'),
      T('r_hardy', 'Trail-Hardened', '🌲', 0, 3, { hpPct: 0.03 }, '+3% max HP per rank.'),
      T('r_twin', 'Twin Fangs', '⚔️', 0, 3, { 'dmgPct:twinSlash': 0.10 }, 'Twin Slash +10% damage per rank.'),
      T('r_nimble', 'Nimble', '💨', 1, 2, { 'cdPct:fallBack': -0.15 }, 'Fall Back cooldown −15% per rank.'),
      T('r_blood', 'Bloodied Edge', '🩸', 1, 2, { lifestealPct: 0.03 }, 'Heal for 3% of damage dealt per rank.'),
      T('r_evade', 'Evasion', '🍃', 2, 2, { dodgePct: 0.04 }, '4% chance per rank to dodge an attack entirely.'),
      T('r_twinauto', 'Blademaster', '⚡', 3, 1, { twinAuto: 1 }, 'CAPSTONE · Sword basic attacks strike twice.')
    ] }
  ],
  con: [
    { id: 'shadowtree', name: 'Shadow', role: 'Openers', color: '#c4b5fd', talents: [
      T('c_amb', 'Cruel Opener', '🗡️', 0, 3, { 'dmgPct:ambush': 0.10 }, 'Ambush +10% damage per rank.'),
      T('c_creep', 'Creeping', '🐾', 0, 3, { stealthSpeed: 0.06 }, 'Move 6% faster in Shadow per rank.'),
      T('c_smoke', 'Thick Smoke', '💭', 0, 3, { 'cdPct:smokeBomb': -0.08 }, 'Smoke Bomb cooldown −8% per rank.'),
      T('c_stun', 'Sucker Punch', '👊', 1, 2, { stunDur: 0.5 }, 'Ambush and interrupts stun 0.5s longer per rank.'),
      T('c_crit', 'Find the Gap', '✴️', 1, 2, { ambushCrit: 0.15 }, 'Ambush +15% critical chance per rank.'),
      T('c_shivshadow', 'Twist the Knife', '🔪', 2, 2, { 'dmgPct:shiv': 0.10 }, 'Shiv +10% damage per rank.'),
      T('c_vanish', 'Vanish', '🌫️', 3, 1, { vanish: 1 }, 'CAPSTONE · Smoke Bomb readies Ambush, and you can Ambush from the smoke.')
    ] },
    { id: 'knifework', name: 'Knife-work', role: 'Damage', color: '#f472b6', talents: [
      T('c_edge', 'Keen Edge', '🔪', 0, 3, { 'dmgPct:shiv': 0.06 }, 'Shiv +6% damage per rank.'),
      T('c_vital', 'Vital Spots', '🎯', 0, 3, { critPct: 0.02 }, '+2% critical chance per rank.'),
      T('c_quick', 'Quick Hands', '✋', 0, 3, { autoPct: 0.08 }, 'Basic attacks +8% damage per rank.'),
      T('c_poison', 'Coated Blades', '🧪', 1, 2, { poisonPct: 0.10 }, 'Shiv leaves a poison that bleeds the target for 4s (stronger per rank).'),
      T('c_jab', 'Quick Jab', '⚡', 1, 2, { 'cdPct:throatJab': -0.15 }, 'Throat Jab cooldown −15% per rank.'),
      T('c_flurry', 'Flurry', '🌪️', 2, 2, { 'dmgPct:thousandCuts': 0.15 }, 'Thousand Cuts +15% damage per rank.'),
      T('c_cutthroat', 'Cutthroat', '☠️', 3, 1, { executePct: 0.30 }, 'CAPSTONE · +30% damage to enemies below 30% HP.')
    ] },
    { id: 'grift', name: 'Grift', role: 'Tricks', color: '#fde047', talents: [
      T('c_purse', 'Deep Pockets', '🪙', 0, 3, { pickGoldPct: 0.15 }, 'Pick Pocket lifts 15% more gold per rank.'),
      T('c_soft', 'Soft Touch', '🫳', 0, 3, { pickSafe: 0.03 }, '3% less chance per rank to be caught picking a pocket.'),
      T('c_slip', 'Slippery', '🍃', 0, 3, { dodgePct: 0.03 }, '3% chance per rank to dodge an attack entirely.'),
      T('c_tough', 'Street Tough', '🧱', 1, 2, { hpPct: 0.04 }, '+4% max HP per rank.'),
      T('c_fog', 'Quick Smoke', '💨', 1, 2, { 'cdPct:smokeBomb': -0.12 }, 'Smoke Bomb cooldown −12% per rank.'),
      T('c_dirty', 'Dirty Tricks', '🎲', 2, 2, { partyPowPct: 0.03 }, 'Party Power +3% per rank (aura): you soften them up.'),
      T('c_fingers', 'Light Fingers', '💍', 3, 1, { lightFingers: 1 }, 'CAPSTONE · Pick Pocket finds goods twice as often and you are half as likely to be caught.')
    ] }
  ]
};

export const findTalent = (cls, id) => { for (const tr of TREES[cls] || []) for (const t of tr.talents) if (t.id === id) return { tree: tr, t }; return null; };
export const treeOf = (cls, id) => (TREES[cls] || []).find(tr => tr.id === id);
export function pointsInTree(cls, picks, treeId) { const tr = treeOf(cls, treeId); return tr ? tr.talents.reduce((a, t) => a + (picks[t.id] || 0), 0) : 0; }
export const spentPoints = picks => Object.values(picks || {}).reduce((a, n) => a + n, 0);
export function canLearn(cls, picks, id, available) {
  const f = findTalent(cls, id); if (!f) return 'Unknown talent';
  if (available <= spentPoints(picks)) return 'No talent points';
  if ((picks[id] || 0) >= f.t.ranks) return 'Max rank';
  const need = TIER_REQ[f.t.tier], have = pointsInTree(cls, picks, f.tree.id);
  if (have < need) return `Needs ${need} points in ${f.tree.name}`;
  return '';
}
// Hirelings follow their spec tree top-down, then spill into the next tree.
export function autoPicks(cls, specId, points) {
  const picks = {}; let left = points;
  const order = [treeOf(cls, specId), ...(TREES[cls] || []).filter(t => t.id !== specId)].filter(Boolean);
  for (const tr of order) for (const t of tr.talents) {
    while (left > 0 && !canLearn(cls, picks, t.id, points)) { picks[t.id] = (picks[t.id] || 0) + 1; left--; if ((picks[t.id]) >= t.ranks) break; }
  }
  return picks;
}
// Sum every talent effect into one flat map: { hpPct: 0.08, 'dmgPct:fireball': 0.12, ... }
export function computeFx(cls, picks) {
  const fx = {};
  for (const id in picks || {}) {
    const f = findTalent(cls, id); if (!f) continue;
    for (const k in f.t.fx) fx[k] = (fx[k] || 0) + f.t.fx[k] * picks[id];
  }
  return fx;
}
