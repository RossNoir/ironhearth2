// Project Ironhearth · world/wayfarers.js: Wayfarers: the bot adventurers.
import * as Sfx from '../sfx.js';
import { TREES } from '../talents.js';
import { G } from '../core/g.js';
import { TILE, ctx } from '../core/canvas.js';
import { state } from '../core/state.js';
import { ALL_CLASSES, CLASS_DEFS } from '../data/classes.js';
import { AQ_HEARTH, BH_HEARTH, DB_HEARTH, HG_INN_DOOR, IH_SHRINE, INNS, TV_HEARTH, WW_CAMPFIRE } from './maps.js';
import { EMPTY_ARR, getMapEnemies, getPlayer, showToast, spawnText } from '../core/helpers.js';
import { QUEST_GIVERS } from '../data/npcs.js';
import { HIRE_NAMES, MAX_PARTY, TIERS, createMember, getMemberStats, hirelings, recalcPartyMaxStats, rnd } from '../party/party.js';
import { saveGame } from '../core/game.js';
import { burst } from '../render/fx.js';
import { handleEnemyDeath } from '../combat/combat.js';
import { MATS, MAT_COLOR } from '../items/professions.js';
import { VENDORS } from './interact.js';
import { blockedAt } from './movement.js';
import { onCam, startSwing } from '../render/sprites.js';
import { drawPartyMember } from '../render/entities.js';
import { randomLook } from '../ui/party.js';

// ==================== WAYFARERS (v0.15) ====================
// Other adventurers on the road. A few roam each open map: they walk between hunting spots, fight their own pulls (a mob they've
// tagged gives you nothing), rest at the hearth, and sometimes move on. Walk up and invite one: they join free for a while
// (20–40 min), fight with the hire AI and take an Elite hire's cut (28%). Never inside instances unless you bring them in.
export const WF_ZONES = {
  hearthgate:       { n: 1, lv: [1, 3],  hub: () => ({ x: HG_INN_DOOR.x, y: HG_INN_DOOR.y + 60 }) },
  ironhearth:       { n: 2, lv: [1, 17], hub: () => ({ x: IH_SHRINE.x, y: IH_SHRINE.y + 70 }), town: true },
  whispering_woods: { n: 3, lv: [1, 7],  hub: () => ({ x: WW_CAMPFIRE.x, y: WW_CAMPFIRE.y + 60 }) },
  thornmere:        { n: 3, lv: [6, 12], hub: () => ({ x: TV_HEARTH.x, y: TV_HEARTH.y + 60 }) },
  anvil_reaches:    { n: 3, lv: [12, 17], hub: () => ({ x: BH_HEARTH.x, y: BH_HEARTH.y + 60 }) },
  ashen_quarry:     { n: 3, lv: [15, 18], hub: () => ({ x: AQ_HEARTH.x, y: AQ_HEARTH.y + 60 }) },
  drowned_basin:    { n: 3, lv: [18, 20], hub: () => ({ x: DB_HEARTH.x, y: DB_HEARTH.y + 60 }) }
};
export const WF_LAST = ['Coalfoot', 'Ashby', 'Tallow', 'Wick', 'Brannock', 'Steadman', 'Quill', 'Harrow', 'Fenwick', 'Marrow', 'Lantry', 'Ostler', 'Pike', 'Rook', 'Sable', 'Thatch', 'Vane', 'Wren', 'Ember', 'Holloway'];
export const WF_SAY = {
  join: ['Sure, let’s go!', 'Glad for the company.', 'Lead on.', 'Two blades beat one.', 'Finally, a group!'],
  green: ['You’re a bit green for this road.', 'Come find me with a few more levels.'],
  low: ['I’d only slow you down. Good luck though!', 'Bit out of my depth with you. Next time!'],
  busy: ['Give me a sec!', 'Kinda busy here!'],
  full: ['Your group’s full, friend.'],
  time: ['That’s me for today. Good hunting!', 'Gotta head out. Thanks for the run!', 'I’m spent. Safe roads!'],
  wipe: ['This group’s cursed. Good luck out there.', 'I’m out. Two wipes is my limit.'],
  bye: ['Heading out. Good hunting!', 'Off to the next town.'],
  arrive: ['Morning.', 'Busy road today.', 'Anyone seen the Reeve?'],
  // v0.19 gathering
  mining: ['Nice vein.', 'Good ore in these hills.', 'That’ll smelt nicely.', 'Another one for the pack.'],
  herbalism: ['Fresh ones!', 'Mira will want these.', 'Smells like rain.', 'Picked clean.'],
  essence: ['Caught it!', 'Warm little thing.', 'That one nearly got away.', 'Bright one.']
};
export const WF_GPROF = ['mining', 'herbalism', 'essence'];
export const wfSkill = w => Math.min(100, w.level * 7);   // roughly what a gatherer of that level could pick
export function wfDropNode(w) { const n = w.node && state.nodes.find(q => q.id === w.node); if (n && n.wfClaim === w.id) n.wfClaim = null; w.node = null; w.gT = null; }
export function wfPickNode(w) {   // a node of their trade near them that nobody (you above all) is about to take
  const p = getPlayer(), sk = wfSkill(w); let best = null, bd = 18 * TILE;
  for (const n of state.nodes) {
    if (n.map !== state.mapId || n.questOnly || n.respawn > 0 || n.wfClaim) continue;
    const mt = MATS[n.mat]; if (!mt || mt.prof !== w.gprof || mt.skill > sk) continue;
    if (p && Math.hypot(p.x - n.x, p.y - n.y) < 4 * TILE) continue;
    const d = Math.hypot(n.x - w.x, n.y - w.y); if (d < bd) { bd = d; best = n; }
  }
  return best;
}
export let wfSeq = 0;
export const wfList = () => (state.wf && state.wf[state.mapId]) || EMPTY_ARR;
export const wfById = id => wfList().find(w => w.id === id);
export const isInstance = map => !WF_ZONES[map];
export function wfSay(o, lines, secs = 3.2) { o.say = { text: Array.isArray(lines) ? rnd(lines) : lines, until: state.time + secs }; }
export function wfPickLevel(z) {
  const lv = state.level + Math.round(Math.random() * 6 - 3);
  return Math.max(z.lv[0], Math.min(z.lv[1], lv));
}
export function wfMake(map, x, y) {
  const z = WF_ZONES[map], cls = rnd(ALL_CLASSES);
  const used = new Set([...state.party.map(m => m.name), ...((state.wf && state.wf[map]) || []).map(w => w.name)]);
  let name = ''; for (let i = 0; i < 20 && (!name || used.has(name)); i++) name = rnd(HIRE_NAMES) + ' ' + rnd(WF_LAST);
  return { id: 'wf_' + (++wfSeq) + '_' + Math.random().toString(36).slice(2, 6), wf: true, name, cls, look: randomLook(), level: wfPickLevel(z), map, x, y,
    hp: 1, maxHp: 1, facing: 1, animPhase: Math.random() * 4, buffs: { aegis: 0, shield: 0 }, mode: 'rest', t: 2 + Math.random() * 6, dest: null, tgt: null,
    atkT: 0, healCd: 0, potion: true, kills: 0, stuck: 0, stuckN: 0, life: 360 + Math.random() * 480, say: null, gprof: rnd(WF_GPROF), node: null, gT: null, gathered: 0 };
}
export function wfFreeSpot(cx, cy, r0 = 50, r1 = 150) {   // somewhere open, and not standing on an NPC or a door
  const busy = [...QUEST_GIVERS.filter(n => n.map === state.mapId && !(n.hidden && n.hidden())), ...Object.values(INNS).filter(i => i.map === state.mapId).map(i => i.door), ...VENDORS.filter(v => v.map === state.mapId).map(v => v.door)];
  for (let i = 0; i < 30; i++) { const a = Math.random() * Math.PI * 2, r = r0 + Math.random() * (r1 - r0), x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r; if (!blockedAt(x, y) && !busy.some(q => Math.hypot(q.x - x, q.y - y) < 70)) return { x, y }; }
  for (let i = 0; i < 24; i++) { const a = Math.random() * Math.PI * 2, r = r0 + Math.random() * (r1 - r0), x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r; if (!blockedAt(x, y)) return { x, y }; }
  return { x: cx, y: cy };
}
export function wfEnsure(map, initial) {
  const z = WF_ZONES[map]; if (!z) return;
  if (!state.wf) state.wf = {};
  const list = state.wf[map] || (state.wf[map] = []);
  while (list.length < z.n && initial) { const h = z.hub(), sp = wfFreeSpot(h.x, h.y, 40, 220); list.push(wfMake(map, sp.x, sp.y)); }
}
export function wfRelease(w) {   // a wayfarer leaving the map lets go of whatever it was fighting (and the node it was walking to)
  wfDropNode(w);
  getMapEnemies().forEach(e => { if (e.wfTag === w.id) { e.wfTag = null; e.evading = true; e.inCombat = false; e.threat = {}; } });
}
export function wfHuntTarget(w) {
  const p = getPlayer();
  let best = null, bd = 18 * TILE;
  for (const e of getMapEnemies()) {
    if (!e.alive || e.evading || e.inCombat || e.wfTag || e.tier !== 'normal' || e.kind === 'dummy' || e.kind === 'saboteur' || e.id === w.lastTgt) continue;
    if (e.level < w.level - 4 || e.level > w.level + 1) continue;
    if (p && Math.hypot(p.x - e.x, p.y - e.y) < 200) continue;   // leave the mobs you're about to pull alone
    const d = Math.hypot(e.x - w.x, e.y - w.y); if (d < bd) { bd = d; best = e; }
  }
  return best;
}
export function wfStep(w, tx, ty, sp, dt) {
  const d = Math.hypot(tx - w.x, ty - w.y); if (d < 3) return true;
  const dx = (tx - w.x) / d * Math.min(d, sp * dt), dy = (ty - w.y) / d * Math.min(d, sp * dt), x0 = w.x, y0 = w.y;
  if (!blockedAt(w.x + dx, w.y)) w.x += dx; if (!blockedAt(w.x, w.y + dy)) w.y += dy;
  if (Math.abs(dx) > 0.2) w.facing = dx > 0 ? 1 : -1;
  w.animPhase += dt * 6;
  if (Math.hypot(w.x - x0, w.y - y0) < sp * dt * 0.25) w.stuck += dt; else w.stuck = Math.max(0, w.stuck - dt);
  return false;
}
export function wfTakeHit(w, e) {
  w.hp -= Math.max(0.025, 0.05 + 0.012 * (e.level - w.level)) * (e.kind === 'husk' ? 1.2 : 1);
  if (onCam(w.x, w.y)) spawnText(w.x, w.y - 24, '-' + Math.max(1, Math.round(e.damage * 0.6)), '#94a3b8', 11);
  if (w.hp < 0.35 && w.healCd <= 0 && (w.cls === 'mender' || w.potion)) {
    if (w.cls === 'mender') w.healCd = 6; else w.potion = false;
    w.hp = Math.min(1, w.hp + 0.45); if (onCam(w.x, w.y)) burst(w.x, w.y - 6, '#86efac', 8, { angle: -Math.PI / 2, spread: 1.2, speed: 70 });
  }
  w.hp = Math.max(0.08, w.hp);   // the road is kind to its regulars: they win their own fights
}
export function wfKill(w, e) {
  e._wfKill = true; handleEnemyDeath(e); e._wfKill = false;
  w.tgt = null; w.lastTgt = e.id; w.kills++; w.potion = true;
  w.mode = 'rest'; w.t = 3 + Math.random() * 4;
}
export function updateWayfarers(dt) {
  const z = WF_ZONES[state.mapId]; if (!z) return;
  if (!state.wf || !state.wf[state.mapId]) wfEnsure(state.mapId, true);
  const list = state.wf[state.mapId];
  // refill: new faces arrive from the hub every couple of minutes
  if (list.length < z.n) { state.wfRefill = (state.wfRefill || 90) - dt; if (state.wfRefill <= 0) { state.wfRefill = 70 + Math.random() * 80; const h = z.hub(), sp = wfFreeSpot(h.x, h.y, 60, 240); const w = wfMake(state.mapId, sp.x, sp.y); wfSay(w, WF_SAY.arrive); list.push(w); } }
  for (let i = list.length - 1; i >= 0; i--) {
    const w = list[i];
    if (w.say && w.say.until < state.time) w.say = null;
    if (w.healCd > 0) w.healCd -= dt;
    w.life -= dt;
    if (w.mode !== 'fight') w.hp = Math.min(1, w.hp + 0.06 * dt);
    if (w.life <= 0 && w.mode !== 'fight') {   // moves on: vanishes once out of sight (with a goodbye if you're watching)
      if (!onCam(w.x, w.y, 40)) { wfRelease(w); list.splice(i, 1); continue; }
      if (!w.leaving) { w.leaving = true; wfSay(w, WF_SAY.bye); w.mode = 'walk'; const h = z.hub(); w.dest = { x: h.x + (Math.random() < 0.5 ? -1 : 1) * 900, y: h.y + 200 }; }
    }
    if (w.mode === 'rest') {
      w.t -= dt; w.animPhase += dt * 1.8;
      if (w.t <= 0) {
        if (!z.town && !w.leaving && w.gprof && Math.random() < 0.4) {   // v0.19: between hunts, gather
          const n = wfPickNode(w); if (n) { n.wfClaim = w.id; w.node = n.id; w.gT = null; w.mode = 'gather'; w.stuck = 0; continue; }
        }
        if (!z.town && !w.leaving && (w.kills % 5 !== 4 || w.restedAtHub)) {
          const e = wfHuntTarget(w);
          if (e) { w.tgt = e.id; w.mode = 'hunt'; w.restedAtHub = false; w.stuckN = 0; continue; }
        }
        // wander: back to the hub for a breather, or a stroll around town
        const h = z.hub(), sp = wfFreeSpot(h.x, h.y, 30, z.town ? 420 : 160); w.dest = sp; w.mode = 'walk'; w.restedAtHub = true;
      }
    } else if (w.mode === 'gather') {
      const n = state.nodes.find(q => q.id === w.node), p = getPlayer();
      // gave way: it's gone, you're on it (within 3 tiles), or someone else claimed it
      if (!n || n.respawn > 0 || n.wfClaim !== w.id || (p && Math.hypot(p.x - n.x, p.y - n.y) < 3 * TILE) || w.leaving) { wfDropNode(w); w.mode = 'rest'; w.t = 1 + Math.random() * 2; continue; }
      if (w.gT == null) {
        const sx = n.x + (w.x < n.x ? -18 : 18), sy = n.y + 4;
        if (!wfStep(w, sx, sy, 120, dt)) { if (w.stuck > 1.2) { w.stuck = 0; wfDropNode(w); w.mode = 'rest'; w.t = 1; } continue; }
        w.gT = 2.2; w.facing = n.x > w.x ? 1 : -1;
      }
      w.gT -= dt;
      if (onCam(n.x, n.y) && Math.random() < dt * 7) burst(n.x, n.y - 4, `rgb(${MAT_COLOR[MATS[n.mat].prof]})`, 1, { speed: 30, life: 0.5, vy: -26, size: 2 });
      if (w.gT <= 0) {
        n.respawn = 28; w.gathered++;
        if (onCam(n.x, n.y)) { spawnText(n.x, n.y - 22, `+${n.name}`, '#94a3b8', 11); if (Math.random() < 0.3) wfSay(w, WF_SAY[w.gprof], 2.6); }
        wfDropNode(w); w.mode = 'rest'; w.t = 2 + Math.random() * 4;
      }
    } else if (w.mode === 'walk') {
      if (wfStep(w, w.dest.x, w.dest.y, 130, dt) || w.stuck > 1.2) { w.stuck = 0; w.mode = 'rest'; w.t = z.town ? 6 + Math.random() * 10 : 8 + Math.random() * 12; }
    } else if (w.mode === 'hunt' || w.mode === 'fight') {
      const e = getMapEnemies().find(q => q.id === w.tgt);
      if (!e || !e.alive || e.evading || (e.inCombat && e.wfTag !== w.id) || (e.wfTag && e.wfTag !== w.id)) { w.tgt = null; w.mode = 'rest'; w.t = 1 + Math.random() * 2; continue; }
      const reach = CLASS_DEFS[w.cls].range < 100 ? 44 : 165, d = Math.hypot(e.x - w.x, e.y - w.y);
      if (d > reach) {
        wfStep(w, e.x, e.y, 140, dt);
        if (w.stuck > 1.2) { w.stuck = 0; w.stuckN++; w.lastTgt = e.id; if (e.wfTag === w.id) { e.wfTag = null; e.evading = true; } w.tgt = null; w.mode = 'rest'; w.t = 0.5;
          if (w.stuckN >= 3 && !onCam(w.x, w.y, 80)) { const h = z.hub(), sp = wfFreeSpot(h.x, h.y, 40, 160); w.x = sp.x; w.y = sp.y; w.stuckN = 0; } }
        continue;
      }
      if (w.mode === 'hunt') { w.mode = 'fight'; e.wfTag = w.id; w.atkT = 0.4; }
      w.facing = e.x > w.x ? 1 : -1; w.animPhase += dt * 3;
      w.atkT -= dt;
      if (w.atkT <= 0) {
        w.atkT = 1.4; if (CLASS_DEFS[w.cls].range < 100) startSwing(w, e);
        const hit = Math.max(1, Math.round(e.maxHp * (0.1 + Math.random() * 0.04) * Math.max(0.6, 1 + (w.level - e.level) * 0.08)));
        e.hp -= hit;
        if (onCam(e.x, e.y)) { spawnText(e.x + (Math.random() * 14 - 7), e.y - 24, String(hit), '#94a3b8', 11); burst(e.x, e.y, CLASS_DEFS[w.cls].color, 4, { speed: 80, life: 0.35 }); }
        if (w.cls === 'mender' && w.hp < 0.6 && w.healCd <= 0) { w.healCd = 6; w.hp = Math.min(1, w.hp + 0.3); }
        if (e.hp <= 0) wfKill(w, e);
      }
    }
  }
}
// invite a wayfarer you're standing next to
export function inviteWayfarer(id) {
  const list = (state.wf && state.wf[state.mapId]) || [], w = list.find(q => q.id === id); if (!w) return;
  if (state.party.length >= MAX_PARTY) { wfSay(w, WF_SAY.full); showToast('Your party is full (5).'); return; }
  if (w.mode === 'fight') { wfSay(w, WF_SAY.busy, 2); return; }
  const diff = w.level - state.level;
  if (diff > 4) { wfSay(w, WF_SAY.green); Sfx.play('ui_error'); return; }
  if (diff < -4) { wfSay(w, WF_SAY.low); Sfx.play('ui_error'); return; }
  wfRelease(w); list.splice(list.indexOf(w), 1);
  const m = createMember(w.cls, w.x, w.y, { id: w.id, spec: rnd(TREES[w.cls]).id, name: w.name, look: w.look, tier: 'wayfarer', level: w.level,
    hpMul: +(0.92 + Math.random() * 0.16).toFixed(2), powMul: +(0.92 + Math.random() * 0.16).toFixed(2), share: TIERS.wayfarer.share,
    wfUntil: state.playTime + (20 + Math.random() * 20) * 60, wfWipes: 0 });
  state.party.push(m); recalcPartyMaxStats(false); m.hp = getMemberStats(m).maxHp; G.partyFramesKey = '';
  wfSay(m, WF_SAY.join); Sfx.play('hire');
  showToast(`🤝 ${m.name} (Wayfarer, Lv ${m.level} ${CLASS_DEFS[m.cls].name}) joins you · free, takes 28% of gold & loot · stays a while`);
  saveGame(false);
}
// a party wayfarer heads off: back into the world if you're on an open map
export function wayfarerLeave(m, why) {
  state.party = state.party.filter(p => p !== m); G.partyFramesKey = '';
  if (state.selectedAllyId === m.id) state.selectedAllyId = null;
  if (WF_ZONES[state.mapId] && m.hp > 0) {
    if (!state.wf) state.wf = {}; const list = state.wf[state.mapId] || (state.wf[state.mapId] = []);
    const w = wfMake(state.mapId, m.x, m.y); Object.assign(w, { id: m.id, name: m.name, cls: m.cls, look: m.look, level: m.level, life: 90, mode: 'rest', t: 3 });
    wfSay(w, WF_SAY[why] || WF_SAY.time, 4); list.push(w);
  }
  showToast(`👋 ${m.name} (Wayfarer) leaves the party${why === 'wipe' ? ' after one wipe too many' : why === 'dismiss' ? '' : ': their time on the road with you is up'}.`);
  saveGame(false);
}
export function checkWayfarerParty() {
  if (isInstance(state.mapId)) return;   // never abandon you mid-dungeon
  const fighting = getMapEnemies().some(e => e.alive && e.inCombat && !e.wfTag);
  if (fighting) return;
  for (const m of hirelings()) if (m.tier === 'wayfarer' && m.hp > 0 && ((m.wfWipes || 0) >= 2 || state.playTime > (m.wfUntil || 0))) wayfarerLeave(m, (m.wfWipes || 0) >= 2 ? 'wipe' : 'time');
}
export function drawSayBubble(o) {
  if (!o.say || o.say.until < state.time) return;
  ctx.font = '700 10px Inter'; ctx.textAlign = 'center';
  const tw = ctx.measureText(o.say.text).width + 12, bx = o.x - tw / 2, by = o.y - 66 - (o._lift || 0);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.92)'; ctx.fillRect(bx, by, tw, 17); ctx.strokeStyle = '#2dd4bf'; ctx.lineWidth = 1; ctx.strokeRect(bx + 0.5, by + 0.5, tw - 1, 16);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.92)'; ctx.beginPath(); ctx.moveTo(o.x - 4, by + 17); ctx.lineTo(o.x + 4, by + 17); ctx.lineTo(o.x, by + 22); ctx.fill();
  ctx.fillStyle = '#e2e8f0'; ctx.fillText(o.say.text, o.x, by + 12);
}
export function drawWayfarer(w) {
  if (w.mode === 'gather' && w.gT != null) {   // v0.19: kneel at the node (squashed from the feet) with a bobbing tool
    ctx.save(); ctx.translate(w.x, w.y + 22); ctx.scale(1, 0.84); ctx.translate(-w.x, -(w.y + 22)); drawPartyMember(w); ctx.restore();
    const b = Math.abs(Math.sin(state.time * 7)) * 5; ctx.font = '12px Inter'; ctx.textAlign = 'center';
    ctx.fillText(w.gprof === 'mining' ? '⛏️' : w.gprof === 'herbalism' ? '🌿' : '✨', w.x + w.facing * 14, w.y - 4 - b);
  } else drawPartyMember(w);
  ctx.fillStyle = '#5eead4'; ctx.font = '700 9px Inter'; ctx.textAlign = 'center';
  ctx.fillText(`Wayfarer · Lv ${w.level}`, w.x, w.y + 28);
  if (w.mode === 'fight' && w.hp < 0.999) { ctx.fillStyle = 'rgba(2, 6, 23, 0.8)'; ctx.fillRect(w.x - 15, w.y - 44 - (w._lift || 0), 30, 4); ctx.fillStyle = '#2dd4bf'; ctx.fillRect(w.x - 15, w.y - 44 - (w._lift || 0), 30 * w.hp, 4); }
  drawSayBubble(w);
}
