// Project Ironhearth · ui/tips.js: One-time tutorial tips.
import * as Sfx from '../sfx.js';
import { G } from '../core/g.js';
import { saveSettings, settings } from '../core/settings.js';
import { showToast } from '../core/helpers.js';
import { renderOptionsModal } from './panels.js';

// ==================== TUTORIAL TIPS (one-time, input-aware) ====================
G.lastInput = ('ontouchstart' in window) ? 'touch' : 'kb';
document.addEventListener('click', e => { if (e.target.closest && e.target.closest('button')) Sfx.play('ui_click'); }, true);
window.addEventListener('keydown', () => { G.lastInput = 'kb'; }, true);
window.addEventListener('pointerdown', e => { G.lastInput = e.pointerType === 'touch' ? 'touch' : (G.lastInput === 'pad' ? 'pad' : 'kb'); }, true);
export const TIPS = {
  welcome: { t: 'Welcome to Hearthgate', kb: 'Move with WASD or the arrow keys. Walk up to Yardmaster Corra (the yellow ! on the platform) and press E to talk.',
    pad: 'Move with the left stick. Walk up to Yardmaster Corra (the yellow ! on the platform) and press A to talk.',
    touch: 'Drag the joystick (bottom-left) to move. Walk up to Yardmaster Corra (the yellow !) and tap the prompt to talk.' },
  target: { t: 'Targeting & auto-attack', kb: 'Press Tab (or click an enemy) to target it. You auto-attack your target whenever you’re in range.',
    pad: 'Press R1 to target the nearest enemy. You auto-attack your target whenever you’re in range.',
    touch: 'Tap an enemy (or TGT) to target it. You auto-attack your target whenever you’re in range.' },
  abilities: { t: 'Your hotbar', kb: 'Keys 1–6 fire your abilities. 🔒 slots unlock with levels and are learned from trainers.',
    pad: 'A, B, X, Y, L1 and L2 fire your abilities (A talks instead when someone is next to you). 🔒 slots are learned from trainers.',
    touch: 'Tap the hotbar buttons to fire abilities. 🔒 slots unlock with levels and are learned from trainers.' },
  trainer: { t: 'Trainers', all: 'A green ✚ over a trainer means they can teach you something. Talk to them to learn new abilities and stronger ranks for a little gold.' },
  cast: { t: 'Yellow cast bars', kb: 'A yellow bar over an enemy means it can be interrupted. Press 5 (your interrupt) before it finishes.',
    pad: 'A yellow bar over an enemy means it can be interrupted. Press L1 (your interrupt) before it finishes.',
    touch: 'A yellow bar over an enemy means it can be interrupted. Tap your 5th hotbar button before it finishes.' },
  interrupt: { t: 'Interrupt it!', kb: 'The saboteur is casting. Press 5 now!', pad: 'The saboteur is casting. Press L1 now!', touch: 'The saboteur is casting. Tap your 5th hotbar button now!' },
  bag: { t: 'Gear upgrades', kb: 'Press B for your bag. ▲ UPGRADE items beat what you’re wearing: press Equip.',
    pad: 'Press Start for the menu, choose Bag, then Equip the ▲ UPGRADE item (D-pad moves, A selects, B closes).',
    touch: 'Tap 🎒 Bag (or ☰ → Bag). ▲ UPGRADE items beat what you’re wearing: tap Equip.' },
  gather: { t: 'Gathering', kb: 'Walk up to a glowing node and press E to gather it.', pad: 'Walk up to a glowing node and press A to gather it.', touch: 'Walk up to a glowing node and tap the prompt to gather it.' },
  hearth: { t: 'Inns & your Hearthstone', kb: 'Visiting an inn binds your Hearthstone. Press H anywhere to return here (5 min cooldown).',
    pad: 'Visiting an inn binds your Hearthstone. Press Select anywhere to return here (5 min cooldown).',
    touch: 'Visiting an inn binds your Hearthstone. Tap 🏠 anywhere to return here (5 min cooldown).' },
  map: { t: 'Finding your way', kb: 'Press M for the zone map. Follow the yard road west through the gate.', pad: 'Press Start → Map for the zone map. Follow the yard road west through the gate.',
    touch: 'Tap the minimap for the zone map. Follow the yard road west through the gate.' },
  talents: { t: 'Talents unlocked', kb: 'You earn a talent point every level from now on. Press N to spend it.', pad: 'You earn a talent point every level from now on. Start → Talents to spend it.',
    touch: 'You earn a talent point every level from now on. Tap ✨ Talents to spend it.' },
  done: { t: 'You’re ready', all: 'Marshal Thorne will send you down Lamplight Road. Tips can be switched off in Options.' },
  profession: { t: 'Professions', all: 'Learn one in Ironhearth: Herbalism from Apothecary Mira, Mining from Forgemaster Dunn on Forge Row, Essence from Shrinekeeper Ansel by the shrine. Thornmere Crossing and Brasshollow have trainers too. Look for the purple ⚒.' },
  pounce: { t: 'Pounce!', all: 'Stalkers leap on whoever stands furthest back, often your healer. Keep your party close to your tank, and taunt or hit the stalker off them.' },
  telegraph: { t: 'Red ground: move!', all: 'Red shapes on the floor fill up, then hit everyone still standing in them. Step out before they fill. Your hires dodge too.' }
};
export let tipTimer = 0;
export function showTip(key) {
  if (settings.tips === false || !TIPS[key] || (settings.tipsSeen || {})[key]) return;
  (settings.tipsSeen = settings.tipsSeen || {})[key] = 1; saveSettings();
  const tip = TIPS[key], body = tip.all || tip[G.lastInput] || tip.kb;
  const box = document.getElementById('tipBox'); if (!box) return;
  document.getElementById('tipTitle').textContent = tip.t; document.getElementById('tipBody').textContent = body;
  box.classList.remove('hidden'); clearTimeout(tipTimer); tipTimer = setTimeout(hideTip, 12000);
}
export function hideTip() { const b = document.getElementById('tipBox'); if (b) b.classList.add('hidden'); }
export function setTipsEnabled(on) { settings.tips = !!on; saveSettings(); renderOptionsModal(); }
export function resetTips() { settings.tipsSeen = {}; settings.tips = true; saveSettings(); showToast('💡 Tips will show again.'); renderOptionsModal(); }
