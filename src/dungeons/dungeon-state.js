// Project Ironhearth · dungeons/dungeon-state.js: Dungeon save state and the Shaft Nine event state (loaded early: maps read them).
import { G } from '../core/g.js';
import { state } from '../core/state.js';

G.snEvent = null; G.snMiners = [];
// v0.18: the lift at the shaft head runs once the chain is cut
export const snLiftOpen = () => !!(state.quests.completed.ar14_lift || (state.quests.active.ar14_lift && (state.quests.active.ar14_lift.progress.chain || 0) >= 1));

// ---- dungeon state (saved): difficulty, who is dead since the last reset, strongbox, clears, purple luck
// v0.16: one shape for every dungeon. Millward's lives in state.depot (as before), the others in state.dungeons[map].
export const dgState = map => map === 'millward' ? (state.depot || (state.depot = mdDefaults())) : ((state.dungeons || (state.dungeons = {}))[map] || (state.dungeons[map] = mdDefaults()));
export const mdDefaults = (d = {}) => ({ mode: d.mode === 'hard' ? 'hard' : 'normal', dead: d.dead || {}, chest: d.chest || 0,
  clears: { normal: 0, hard: 0, ...(d.clears || {}) }, pity: { normal: 0, hard: 0, ...(d.pity || {}) }, hardOpen: !!d.hardOpen,
  rescued: !!d.rescued, key: !!d.key, box: !!d.box });
