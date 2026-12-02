// Project Ironhearth · party/reputation.js: Reputation: standing, gains, town prices and greetings (data in src/factions.js).
import { FACTION_IDS, FACTION_START, TOWN_FACTION, repPriceEdge, FACTIONS, REP_MIN, REP_MAX, repTier, REP_TIERS, giverFaction, GREETINGS, FRIENDLY } from '../factions.js';
import { RACE_DEFS } from '../races.js';
import * as Sfx from '../sfx.js';
import { state } from '../core/state.js';
import { outerMapId } from '../world/maps.js';
import { getPlayer, showToast, spawnText } from '../core/helpers.js';

// ---- v0.23.1 reputation (src/factions.js): state.rep = { faction: number } ----
export function startRep(race) { const r = {}; FACTION_IDS.forEach(f => { r[f] = FACTION_START[f] || 0; }); return Object.assign(r, (RACE_DEFS[race] || RACE_DEFS.human).rep || {}); }
export const repOf = f => (state.rep && state.rep[f]) || 0;
export const townFaction = () => TOWN_FACTION[outerMapId()] || null;
export const townEdge = () => { const f = townFaction(); return f ? repPriceEdge(repOf(f)) : 0; };
export const repTxt = { t: 0, n: 0 };
export function addRep(f, amt, show = true) {
  if (!state.rep || !FACTIONS[f] || !amt) return;
  const was = repOf(f), now = Math.max(REP_MIN, Math.min(REP_MAX, was + amt)), t0 = repTier(was), t1 = repTier(now);
  state.rep[f] = now;
  if (show || t0 !== t1) {   // small lines stacked under your feet
    const p = getPlayer(), ms = performance.now(); if (ms - repTxt.t > 900) repTxt.n = 0; repTxt.t = ms;
    if (p) spawnText(p.x, p.y + 30 + 13 * repTxt.n++, `${amt > 0 ? '+' : ''}${amt} ${FACTIONS[f].name}`, amt > 0 ? '#86efac' : '#fca5a5', 12);
  }
  if (t0 !== t1) {
    const F = FACTIONS[f], edge = repPriceEdge(now), up = t1 > t0;
    showToast(`${F.icon} You are now ${REP_TIERS[t1][0]} with ${F.name}.${up && edge && F.towns ? ` ${Math.round(edge * 100)}% better prices in ${F.towns}.` : ''}`);
    if (up) Sfx.play('quest_complete');
  }
}
// a faction's people say hello when they like you (idle dialogue and trainers)
export function npcGreeting(npc) {
  if (!npc || npc.kind === 'board') return '';
  const f = giverFaction(npc.id), g = GREETINGS[f]; if (!g || repTier(repOf(f)) < FRIENDLY) return '';
  const line = g[Math.floor(Math.random() * g.length)], F = FACTIONS[f];
  return `<div class="text-[11px] font-bold not-italic mb-1" style="color:${F.color}">${F.icon} ${f === 'firstforged' ? line.toUpperCase() : line}</div>`;
}
