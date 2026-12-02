// Project Ironhearth · combat/stealth.js: Stealth, pickpocketing and interrupts.
import * as Sfx from '../sfx.js';
import { state } from '../core/state.js';
import { dgState } from '../dungeons/dungeon-state.js';
import { generateJunk } from '../items/loot.js';
import { getMapEnemies, getPlayer, showToast, spawnText } from '../core/helpers.js';
import { fx, hirelings } from '../party/party.js';
import { saveGame } from '../core/game.js';
import { updateQuestProgress } from '../quests/engine.js';
import { burst } from '../render/fx.js';
import { refreshBagBadge } from '../ui/bag.js';

// v0.17 Shadow: enemies only notice you up close, you move a bit slower, your hires hold where they are.
// Smoke Bomb gives 3s of it mid-fight; if nothing is still fighting when the smoke clears, you stay hidden.
export function enterStealth(combat) {
  const p = getPlayer(); if (!p || p.cls !== 'con') return;
  state.stealth = { combat: !!combat, t: state.time };
  if (!combat) { spawnText(p.x, p.y - 30, 'SHADOW', '#c4b5fd', 12); Sfx.play('stealth'); hirelings().forEach(m => { m.hold = { x: m.x, y: m.y }; }); }
}
export function breakStealth(why) {
  if (!state.stealth) return; state.stealth = null;
  const p = getPlayer(); hirelings().forEach(m => { m.hold = null; });
  if (p) { spawnText(p.x, p.y - 30, why === 'caught' ? 'SPOTTED!' : why === 'hit' ? 'REVEALED' : 'OUT OF SHADOW', why ? '#f87171' : '#94a3b8', 12); Sfx.play('unstealth'); }
}
export function tickStealth() {
  const st = state.stealth; if (!st) return;
  const p = getPlayer(); if (!p || p.hp <= 0 || p.cls !== 'con') { state.stealth = null; return; }
  if (st.combat && state.time - st.t > 3) { if (partyFighting()) breakStealth(); else { st.combat = false; hirelings().forEach(m => { m.hold = { x: m.x, y: m.y }; }); } }
}
// v0.17 Pick Pocket: sneak up to a humanoid that isn't fighting and lift some coin (once per enemy until it respawns)
export const PICKABLE = new Set(['snwarden', 'rifleman', 'paymaster', 'hagan', 'surveyor', 'slagborn', 'saboteur', 'warden', 'plaugist', 'sorrel', 'foreguard', 'tallyman', 'crane', 'celltech', 'ivet', 'prest', 'shaftguard', 'digger', 'krell', 'varek']);
export const canPick = e => e && e.alive && !e.inCombat && !e.evading && !e.picked && !e.wfTag && !e.dormant && PICKABLE.has(e.kind);
export function pickPocket(e) {
  const p = getPlayer(); if (!p || p.cls !== 'con' || !state.stealth || state.stealth.combat || !canPick(e)) return;
  e.picked = true;
  const mult = e.tier === 'boss' ? 6 : e.tier === 'rare' ? 3 : 1;
  const gold = Math.max(1, Math.round((6 + e.level * 3) * mult * (0.75 + Math.random() * 0.5) * (1 + fx(p, 'pickGoldPct'))));
  state.gold += gold; state.stolen = (state.stolen || 0) + gold; Sfx.play('pickpocket');
  if (e.kind === 'paymaster' && e.map === 'shaft_nine' && !dgState('shaft_nine').key) { dgState('shaft_nine').key = true; setTimeout(() => showToast('🔑 You lift the Paymaster’s strongbox key. The vault is off the Collar hall.'), 400); }
  spawnText(e.x, e.y - 44, `🫳 +${gold}g lifted`, '#fde047', 14);
  if (Math.random() < (fx(p, 'lightFingers') ? 0.5 : 0.25)) {
    const j = generateJunk(e); j.value = Math.round(j.value * 1.5); state.bag.push(j); refreshBagBadge();
    spawnText(e.x, e.y - 60, `+ ${j.name}`, '#9ca3af', 11);
  }
  const caughtCh = Math.max(0.03, 0.12 - fx(p, 'pickSafe')) * (fx(p, 'lightFingers') ? 0.5 : 1);
  if (Math.random() < caughtCh) { breakStealth('caught'); e.inCombat = true; e.threat[p.id] = 20; spawnText(e.x, e.y - 30, 'HEY!', '#f87171', 16); }
  saveGame(false);
}
// v0.17: things a skill needs before it can fire (pet alive, out of combat for Shadow, Shadow for Ambush)
export function skillGate(m, id) {
  if (id === 'sicEm' && !(m.pet && m.pet.hp > 0)) return 'Your pet is down';
  if (id === 'shadow') { if (m.id !== 'main') return 'n/a'; if (!state.stealth && partyFighting()) return 'Can’t hide in combat'; }
  if (id === 'ambush' && m.id === 'main' && !(state.stealth && (!state.stealth.combat || fx(m, 'vanish')))) return 'Only from Shadow';
  return '';
}
export const partyFighting = () => getMapEnemies().some(e => e.alive && e.inCombat && !e.evading);
export function kickCast(caster, target, stun) {
  if (!target || !target.cast) return false;
  target.cast = null; target.stunTimer = stun; spawnText(target.x, target.y - 45, 'INTERRUPTED!', '#facc15', 16);
  if (caster.id === 'main') updateQuestProgress('interrupt', 'any'); Sfx.play('interrupt'); burst(target.x, target.y - 20, '#facc15', 14, { speed: 200, life: 0.4 });
  return true;
}
