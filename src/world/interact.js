// Project Ironhearth · world/interact.js: Vendors, gathering, the interact prompt and stance.
import { headLift } from '../render/sprites.js';
import * as Sfx from '../sfx.js';
import { G } from '../core/g.js';
import { TILE } from '../core/canvas.js';
import { state } from '../core/state.js';
import { dgState } from '../dungeons/dungeon-state.js';
import { CLASS_DEFS, mobXp } from '../data/classes.js';
import { AQ_STORE_DOOR, AQ_WAYSHRINE, BH_STORE_DOOR, BH_WAYSHRINE, CAMP_BINDS, curInn, DB_CAMPFIRE, DB_STORE_DOOR, DB_WAYSHRINE, GD, IH_CHARTER, IH_STORE_DOOR, IH_WAYSHRINE, INN_L, innBarkeep, INNS, MAPS, PORTALS, SA, SHIFT_LEDGER, SN, TV_STORE_DOOR, TV_WAYSHRINE, WW_WAYSHRINE } from './maps.js';
import { dist, getMapEnemies, getPlayer, showToast, spawnParticles, spawnText } from '../core/helpers.js';
import { QUEST_GIVERS } from '../data/npcs.js';
import { WORLD_OBJECTS, objectUsable, useWorldObject } from '../data/quest-index.js';
import { RACE_GATHER, RACE_GATHER_CH, hirelings, myRace } from '../party/party.js';
import { transitionToMap } from './travel.js';
import { getNpcQuestStatus, openNpc, updateQuestProgress } from '../quests/engine.js';
import { openLoreModal } from '../quests/quest-ui.js';
import { gainXp } from '../combat/combat.js';
import { SN_MINERS, snOpenBox, snRide, snStartEvent } from '../dungeons/shaft-nine.js';
import { canPick, pickPocket } from '../combat/stealth.js';
import { MATS, MAT_COLOR, PROFS, addMat, nodeAccess, profSkillUp } from '../items/professions.js';
import { denStash } from '../dungeons/dungeons.js';
import { DUNGEON_DEFS, curDg, dgOpenChest, openDepotConsole } from '../dungeons/defs.js';
import { saCloseValve, saValveNear } from '../dungeons/sunken-archive.js';
const SA_VALVE_XY = i => ({ x: SA.valves[i][0] * TILE, y: SA.valves[i][1] * TILE });
import { inviteWayfarer, wfList } from './wayfarers.js';
import { setMapTab } from '../ui/world-map.js';
import { openModal } from '../ui/hud.js';
import { saveGame } from '../core/game.js';
import { enterInn, leaveInn, openInn } from '../ui/party.js';

export let activeInteract = null;
export const VENDORS = [{ map: 'ironhearth', door: IH_STORE_DOOR, name: 'Quartermaster' }, { map: 'thornmere', door: TV_STORE_DOOR, name: 'Crossing Store' }, { map: 'anvil_reaches', door: BH_STORE_DOOR, name: 'Brasshollow Provisions' }, { map: 'ashen_quarry', door: AQ_STORE_DOOR, name: 'Ashwatch Quartermaster' }, { map: 'drowned_basin', door: DB_STORE_DOOR, name: 'Lowmark Stores' }];
// you can sell only standing at a vendor's door (open the bag there, or press the Sell prompt)
export const atVendor = () => { const p = getPlayer(); return !!p && VENDORS.some(v => v.map === state.mapId && Math.hypot(p.x - v.door.x, p.y - (v.door.y + 16)) < 70); };

export function gatherNode(n) {
  const acc = nodeAccess(n), m = MATS[n.mat]; if (!acc) return;
  if (acc === 'low') { showToast(`${m.icon} ${n.name} needs ${PROFS[m.prof].name} ${m.skill} (you have ${state.prof.skill}).`); Sfx.play('ui_error'); return; }
  n.respawn = 28; state.dust += 1; state.gold += 3;
  let what = n.name;
  if (acc === 'yes') { const amt = 1 + (state.prof.skill >= m.skill + 25 && Math.random() < 0.5 ? 1 : 0) + (RACE_GATHER[myRace()] === m.prof && Math.random() < RACE_GATHER_CH ? 1 : 0); addMat(n.mat, amt); what = `${amt} ${n.name}`; profSkillUp(m.skill); }
  Sfx.play('gather');
  const got = gainXp(Math.round(mobXp(state.level) * 0.5)), col = `rgb(${MAT_COLOR[m.prof]})`;
  spawnText(n.x, n.y - 22, `+${what}  +${got} XP`, col, 13);
  spawnParticles(n.x, n.y, col, 10);
  updateQuestProgress('gather', n.type);
}

export function checkInteractables() {
  const p = getPlayer();
  activeInteract = null;

  // 1. Quest Givers on current map
  for (const npc of QUEST_GIVERS.filter(n => n.map === state.mapId && !(n.hidden && n.hidden()))) {
    if (dist(p, npc) < 72) {
      const st = getNpcQuestStatus(npc.id);
      const verb = st.mode === 'turnIn' ? 'Turn In' : st.mode === 'talk' ? 'Talk' : npc.kind === 'board' ? 'Inspect' : npc.kind === 'trainer' ? 'Train' : npc.prof && st.mode !== 'offer' ? PROFS[npc.prof].name : 'Talk';
      activeInteract = { type: 'npc', npc, x: npc.x, y: npc.y - headLift(npc.assetKey), text: `[E / A] ${verb}: ${npc.name}`, pill: `[E / A] ${verb}`, icon: st.mode === 'turnIn' ? '🏆' : '💬' };
      break;
    }
  }

  // 1a. v0.17 Pick Pocket: hidden Con, humanoid that isn't fighting
  if (!activeInteract && state.stealth && !state.stealth.combat && p.cls === 'con') {
    let best = null, bd = 60; for (const e of getMapEnemies()) { if (!canPick(e)) continue; const d = dist(p, e); if (d < bd) { bd = d; best = e; } }
    if (best) activeInteract = { type: 'pickpocket', e: best, x: best.x, y: best.y - 30, text: `[E / A] Pick Pocket: ${best.name}`, pill: '[E / A] Pick Pocket', icon: '🫳' };
  }

  // 1b. Wayfarers: walk up and invite them
  for (const w of wfList()) {   // the closer of a wayfarer and an NPC wins the prompt
    if (dist(p, w) < 60 && (!activeInteract || (activeInteract.type === 'npc' && dist(p, w) < dist(p, activeInteract.npc) - 8))) { activeInteract = { type: 'wayfarer', w, x: w.x, y: w.y - (w._lift || 0), text: `[E / A] Invite: ${w.name} (Lv ${w.level} ${CLASS_DEFS[w.cls].name})`, pill: '[E / A] Invite', icon: '🤝' }; break; }
  }

  // 2. Deepvein Shift Ledger (in Slagborn Hollow after Varek defeated)
  if (!activeInteract && state.mapId === 'slagborn_hollow' && state.varekDefeated && dist(p, SHIFT_LEDGER) < 64) {
    activeInteract = { type: 'ledger', x: SHIFT_LEDGER.x, y: SHIFT_LEDGER.y, text: '[E / A] Inspect Deepvein Shift Ledger', pill: '[E / A] Inspect Ledger', icon: '📖' };
  }

  // 3. Wayshrines
  if (!activeInteract && state.mapId === 'ironhearth' && dist(p, IH_WAYSHRINE) < 64) {
    activeInteract = { type: 'wayshrine', x: IH_WAYSHRINE.x, y: IH_WAYSHRINE.y, text: "[E / A] Wayshrine Fast Travel", pill: '[E / A] Wayshrine', icon: '🏮' };
  } else if (!activeInteract && state.mapId === 'whispering_woods' && dist(p, WW_WAYSHRINE) < 64) {
    activeInteract = { type: 'wayshrine', x: WW_WAYSHRINE.x, y: WW_WAYSHRINE.y, text: "[E / A] Wayshrine Fast Travel", pill: '[E / A] Wayshrine', icon: '🏮' };
  } else if (!activeInteract && state.mapId === 'thornmere' && dist(p, TV_WAYSHRINE) < 64) {
    activeInteract = { type: 'wayshrine', x: TV_WAYSHRINE.x, y: TV_WAYSHRINE.y, text: "[E / A] Wayshrine Fast Travel", pill: '[E / A] Wayshrine', icon: '🏮' };
  } else if (!activeInteract && state.mapId === 'anvil_reaches' && dist(p, BH_WAYSHRINE) < 64) {
    activeInteract = { type: 'wayshrine', x: BH_WAYSHRINE.x, y: BH_WAYSHRINE.y, text: "[E / A] Wayshrine Fast Travel", pill: '[E / A] Wayshrine', icon: '🏮' };
  } else if (!activeInteract && state.mapId === 'ashen_quarry' && dist(p, AQ_WAYSHRINE) < 64) {
    activeInteract = { type: 'wayshrine', x: AQ_WAYSHRINE.x, y: AQ_WAYSHRINE.y, text: "[E / A] Wayshrine Fast Travel", pill: '[E / A] Wayshrine', icon: '🏮' };
  } else if (!activeInteract && state.mapId === 'drowned_basin' && dist(p, DB_WAYSHRINE) < 64) {
    activeInteract = { type: 'wayshrine', x: DB_WAYSHRINE.x, y: DB_WAYSHRINE.y, text: "[E / A] Wayshrine Fast Travel", pill: '[E / A] Wayshrine', icon: '🏮' };
  } else if (!activeInteract && state.mapId === 'drowned_basin' && state.hearth.bind !== 'reedwatch' && dist(p, DB_CAMPFIRE) < 70) {
    activeInteract = { type: 'campbind', bind: 'reedwatch', x: DB_CAMPFIRE.x, y: DB_CAMPFIRE.y - 20, text: '[E / A] Bind your Hearthstone to the Reedwatch campfire', pill: '[E / A] Bind Hearthstone', icon: '🔥' };
  }

  // 3b. Millward Depot: the Dungeon Console and the strongbox
  if (!activeInteract && state.mapId === 'sunken_archive') { const vi = saValveNear(p); if (vi >= 0) activeInteract = { type: 'savalve', i: vi, x: SA_VALVE_XY(vi).x, y: SA_VALVE_XY(vi).y - 24, text: '[E / A] Shut the sluice valve', pill: '[E / A] Shut Valve', icon: '🔧' }; }
  if (!activeInteract && DUNGEON_DEFS[state.mapId]) {
    const D = DUNGEON_DEFS[state.mapId];
    if (dist(p, D.console) < 62) activeInteract = { type: 'console', x: D.console.x, y: D.console.y - 20, text: '[E / A] Dungeon Console (difficulty · reset)', pill: '[E / A] Console', icon: '⚙️' };
    else if (!dgState(state.mapId).chest && (!D.chestGate || D.chestGate()) && dist(p, D.chest) < 58) activeInteract = { type: 'chest', x: D.chest.x, y: D.chest.y, text: `[E / A] Open the ${D.chestName}`, pill: '[E / A] Open', icon: '🧰' };
  }
  // 3c. v0.18 Shaft Nine: lifts, shackles, the Paymaster's strongbox
  if (!activeInteract && state.mapId === 'shaft_nine') {
    const d = dgState('shaft_nine');
    for (const L of SN.lifts) if (dist(p, { x: L.x * TILE, y: (L.y + 0.8) * TILE }) < 54) { activeInteract = { type: 'snlift', lift: L, x: L.x * TILE, y: (L.y - 1.5) * TILE, text: `[E / A] ${L.text}`, pill: '[E / A] Cage Lift', icon: '⛓️' }; break; }
    if (!activeInteract && !d.rescued && !state.playerCast) SN.shackles.forEach(([x, y], i) => {
      if (activeInteract || (G.snEvent && G.snEvent.freed.has(i))) return;
      if (Math.hypot(p.x - x * TILE, p.y - (y + (y > 44 ? -1 : 1)) * TILE) < 58) activeInteract = { type: 'shackle', i, x: x * TILE, y: (y - 0.6) * TILE, text: `[E / A] Break ${SN_MINERS[i]}’s shackle`, pill: '[E / A] Break Shackle', icon: '⛓️' };
    });
    if (!activeInteract && d.key && !d.box && dist(p, SN.box) < 58) activeInteract = { type: 'snbox', x: SN.box.x, y: SN.box.y - 20, text: '[E / A] Open the Paymaster’s strongbox', pill: '[E / A] Open', icon: '🔑' };
  }
  if (!activeInteract && state.mapId === 'grimfang_den' && !state.denStash && dist(p, GD.stash) < 56)
    activeInteract = { type: 'stash', x: GD.stash.x, y: GD.stash.y, text: '[E / A] Search the old trapper’s cache', pill: '[E / A] Search', icon: '🎒' };

  // 4. Charter Stone (Ironhearth Lore)
  if (!activeInteract && state.mapId === 'ironhearth' && dist(p, IH_CHARTER) < 58) {
    activeInteract = { type: 'charter', x: IH_CHARTER.x, y: IH_CHARTER.y, text: '[E / A] Read Open Hearth Charter', pill: '[E / A] Read Charter', icon: '🪨' };
  }

  // 5. Portals
  if (!activeInteract) {
    for (const pt of PORTALS.filter(pt => pt.map === state.mapId)) {
      if (dist(p, pt) < 64) {
        const lk = pt.locked && pt.locked();
        activeInteract = { type: 'portal', portal: pt, x: pt.x, y: pt.y, text: lk ? pt.lockedLabel : pt.label, pill: lk ? '[E / A] Blocked' : pt.pill, icon: lk ? '🪨' : pt.icon };
        break;
      }
    }
  }

  // 5b. Quest objects (waystones, stakes, crates, strongboxes, spring)
  if (!activeInteract) for (const o of WORLD_OBJECTS) {
    if (o.map === state.mapId && objectUsable(o) && dist(p, o) < 58) { activeInteract = { type: 'object', obj: o, x: o.x, y: o.y, text: `[E / A] ${o.verb}`, pill: `[E / A] ${o.verb.split(' ')[0]}`, icon: o.icon }; break; }
  }

  // 6. Gathering Nodes
  if (!activeInteract) {
    for (const n of state.nodes.filter(n => n.map === state.mapId)) {
      const acc = n.respawn <= 0 && dist(p, n) < 60 ? nodeAccess(n) : null;
      if (acc) {
        activeInteract = { type: 'node', node: n, x: n.x, y: n.y, text: acc === 'low' ? `${n.name}: needs ${PROFS[MATS[n.mat].prof].name} ${MATS[n.mat].skill}` : `[E / A] Gather ${n.name}`, pill: acc === 'low' ? `🔒 ${PROFS[MATS[n.mat].prof].name} ${MATS[n.mat].skill}` : '[E / A] Gather', icon: MATS[n.mat].icon };
        break;
      }
    }
  }

  // 7. Inside an inn: the barkeep (hire, hearthstone) and the door out
  if (!activeInteract && state.mapId === 'inn') {
    const inn = curInn();
    if (Math.hypot(p.x - INN_L.keeper.x * TILE, p.y - (INN_L.bar.y + 0.6) * TILE) < 84)
      activeInteract = { type: 'keeper', x: INN_L.keeper.x * TILE, y: INN_L.keeper.y * TILE - 46 - headLift('npc_barkeep'), text: `[E / A] Talk to ${innBarkeep(inn)} (Hire Adventurers)`, pill: '[E / A] Hire', icon: '🍺' };
    else if (Math.hypot(p.x - INN_L.exit.x, p.y - INN_L.exit.y) < 46)
      activeInteract = { type: 'innexit', x: INN_L.exit.x, y: INN_L.exit.y - 24, text: `[E / A] Step outside to ${MAPS[inn.map].name}`, pill: '[E / A] Leave', icon: '🚪' };
  }
  // 7. Inns (hire adventurers, bind Hearthstone) and the Quartermaster (sell)
  if (!activeInteract || activeInteract.type === 'wayfarer') for (const inn of Object.values(INNS)) {   // a door beats a passing wayfarer you're not closer to
    const dd = Math.hypot(p.x - inn.door.x, p.y - (inn.door.y + 16));
    if (inn.map === state.mapId && dd < 62 && (!activeInteract || dd < dist(p, activeInteract.w))) {
      activeInteract = { type: 'inn', inn, x: inn.door.x, y: inn.door.y - 30, text: `[E / A] Enter ${inn.name}`, pill: '[E / A] Enter', icon: '🍺' };
      break;
    }
  }
  for (const v of VENDORS) if (!activeInteract && state.mapId === v.map && Math.hypot(p.x - v.door.x, p.y - (v.door.y + 16)) < 58) {
    activeInteract = { type: 'vendor', x: v.door.x, y: v.door.y - 30, text: `[E / A] ${v.name}: Shop & Sell`, pill: '[E / A] Shop', icon: '🪙', name: v.name };
  }
}

export function triggerInteract() {
  if (!activeInteract) return;
  if (activeInteract.type === 'npc') openNpc(activeInteract.npc.id);
  else if (activeInteract.type === 'wayfarer') inviteWayfarer(activeInteract.w.id);
  else if (activeInteract.type === 'object') useWorldObject(activeInteract.obj);
  else if (activeInteract.type === 'portal') {
    const pt = activeInteract.portal;
    if (pt.locked && pt.locked()) { showToast(pt.lockedMsg); Sfx.play('ui_error'); return; }
    if (pt.dungeon && hirelings().length < 2 && state.time - G.mdSoloWarnAt > 8) {
      G.mdSoloWarnAt = state.time; Sfx.play('ui_error');
      showToast(`⚠️ ${MAPS[pt.toMap].name} is built for a party of 3 (you have ${hirelings().length ? 'one hire' : 'no hires'}). Press again to drop in anyway.`); return;
    }
    transitionToMap(pt.toMap, pt.toX, pt.toY);
  } else if (activeInteract.type === 'node') gatherNode(activeInteract.node);
  else if (activeInteract.type === 'inn') enterInn(activeInteract.inn.id);
  else if (activeInteract.type === 'keeper') openInn(curInn().id);
  else if (activeInteract.type === 'innexit') leaveInn();
  else if (activeInteract.type === 'console') openDepotConsole();
  else if (activeInteract.type === 'chest') dgOpenChest(curDg());
  else if (activeInteract.type === 'snlift') snRide(activeInteract.lift);
  else if (activeInteract.type === 'snbox') snOpenBox();
  else if (activeInteract.type === 'shackle') { snStartEvent(); state.playerCast = { special: 'shackle', idx: activeInteract.i, timer: 0, duration: 2.0, name: `Breaking ${SN_MINERS[activeInteract.i]}’s shackle` }; Sfx.play('cast_start'); }
  else if (activeInteract.type === 'stash') denStash();
  else if (activeInteract.type === 'pickpocket') pickPocket(activeInteract.e);
  else if (activeInteract.type === 'vendor') { openModal('shopModal'); const t = document.getElementById('shopTitle'); if (t) t.textContent = `🪙 ${activeInteract.name}`; }
  else if (activeInteract.type === 'savalve') saCloseValve(activeInteract.i);
  else if (activeInteract.type === 'campbind') { state.hearth.bind = activeInteract.bind; Sfx.play('inn'); showToast(`🏠 Hearthstone bound to the ${CAMP_BINDS[activeInteract.bind].name}.`); saveGame(false); }
  else if (activeInteract.type === 'wayshrine') { G.mapTab = 'world'; openModal('zoneMapModal'); G.mapFromShrine = true; setMapTab('world'); }
  else if (activeInteract.type === 'charter') {
    openLoreModal('🪨 The Open Hearth Charter (YC 24)', `
      <p class="italic text-amber-200">"Hearthcraft belongs to the hand that learns it, never to the ledger that meters it."</p>
      <p>Signed in Year of the Cell 24 when Ironhearth seized its local cell depot. The city stands because it holds the Hearthgate—the only rail pass through the Greyspine mountains.</p>
      <p class="text-slate-400">Healing at Shrine Square is free to all travelers, the opposite of cartel pricing.</p>`);
  } else if (activeInteract.type === 'ledger') {
    updateQuestProgress('inspect', 'shift_ledger');
    openLoreModal('📖 Deepvein Shift Ledger — Shaft Nine Side-Cut', `
      <div class="bg-slate-950/90 border border-amber-500/40 rounded-xl p-3 font-mono text-[11px] space-y-1.5 text-amber-100">
        <div class="text-amber-400 font-bold">DEEPVEIN CONCERN — INCIDENT WRITE-OFF (YC 28)</div>
        <div>Foreman on Duty: <b>Varek, Shift 4</b></div>
        <div>Sealed Crew (Unrecovered): <b>B. Torin, M. Keld, D. Ossa, R. Halden, T. Griggs, K. Venn</b></div>
        <div class="text-rose-300 pt-1 border-t border-slate-800">Tallymaster Note: "Excavation cost exceeds remaining vein yield. Seal bulkhead, dock shift scrip, classify as acceptable yield loss."</div>
      </div>
      <p>Varek wasn't a bandit—he led the walkout after Deepvein left his crew behind. Return to <b>Lamplighter Tessa</b> at Ranger's Rest with this proof.</p>`);
  }
}

export function toggleStance() { setAutoAttack(!state.autoAttack); }
export function setAutoAttack(on) {
  state.autoAttack = !!on; renderAutoBtn();
  spawnText(getPlayer().x, getPlayer().y - 36, on ? 'AUTO ATTACK ON' : 'AUTO ATTACK OFF', on ? '#6ee7b7' : '#fbbf24', 13); Sfx.play('ui_click');
}
export function renderAutoBtn() {
  const btn = document.getElementById('stanceBtn'), icon = document.getElementById('stanceIcon'), lbl = document.getElementById('stanceLabel');
  if (!btn) return;
  icon.textContent = state.autoAttack ? '⚔️' : '✋'; lbl.textContent = state.autoAttack ? 'AUTO: ON' : 'AUTO: OFF';
  lbl.className = 'text-[9px] sm:text-[10px] font-extrabold tracking-wide mt-0.5 ' + (state.autoAttack ? 'text-emerald-300' : 'text-amber-300');
  btn.style.borderColor = state.autoAttack ? 'rgba(16, 185, 129, 0.6)' : 'rgba(245, 158, 11, 0.8)';
  btn.title = 'Auto Attack ' + (state.autoAttack ? 'ON' : 'OFF') + ' [R / R2]';
}
// Break combat: drop the target, stop swinging, cancel your cast; the party falls back to you (unless something is hitting them)
export function breakCombat() {
  const p = getPlayer(), had = state.targetEnemyId || state.playerCast || state.stance !== 'REGROUP';
  state.targetEnemyId = null; state.engagedId = null; state.playerCast = null; state.stance = 'REGROUP';
  if (had) { spawnText(p.x, p.y - 36, 'FALL BACK!', '#fbbf24', 14); Sfx.play('ui_close'); }
}
