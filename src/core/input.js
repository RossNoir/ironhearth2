// Project Ironhearth · core/input.js: Keyboard, touch joystick and gamepad input, and menu focus for pads.
import { cycleNpcQuest } from '../quests/quest-ui.js';
import { G } from './g.js';
import { canvas } from './canvas.js';
import { state } from './state.js';
import { useHealthPotion } from '../items/loot.js';
import { dist, getMapEnemies, getPlayer, isAnyModalOpen, showToast, tabTarget } from './helpers.js';
import { QUEST_GIVERS } from '../data/npcs.js';
import { useHearthstone } from '../world/travel.js';
import { acceptQuest, openNpc, turnInQuest } from '../quests/engine.js';
import { useSkill } from '../combat/combat.js';
import { nodeAccess } from '../items/professions.js';
import { activeInteract, breakCombat, gatherNode, toggleStance, triggerInteract } from '../world/interact.js';
import { devOn, devToggleNoclip, toggleDevMode } from './dev.js';
import { inviteWayfarer, wfList } from '../world/wayfarers.js';
import { setMapTab, worldHop, worldSelect, worldTravelSelected, worldZoom } from '../ui/world-map.js';
import { closeModals, openModal } from '../ui/hud.js';
import { applyHudMode } from '../main.js';

// ==================== INPUTS (KEYBOARD, TOUCH, GAMEPAD) ====================
export function handleQuestModalConfirm() {
  const c = state.activeQuestModalCtx;
  if (!c) { closeModals(); return; }
  if (c.mode === 'offer' && c.questId) acceptQuest(c.questId);
  else if (c.mode === 'turnIn' && c.questId) turnInQuest(c.questId);
  else closeModals();
}

export const keys = {};
window.addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT') return;
  keys[e.code] = true;
  if (e.code === 'Escape') { if (isAnyModalOpen()) closeModals(); else breakCombat(); return; }
  if (G.mapTab === 'world' && !document.getElementById('zoneMapModal').classList.contains('hidden')) {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.code];
    if (d) { e.preventDefault(); worldHop(d[0], d[1]); return; }
    if (e.code === 'Enter') { worldTravelSelected(); return; }
    if (e.code === 'Equal' || e.code === 'NumpadAdd') { worldZoom(1.35); return; } if (e.code === 'Minus' || e.code === 'NumpadSubtract') { worldZoom(1 / 1.35); return; }
  }
  if (e.code === 'Backquote') { e.preventDefault(); if (e.shiftKey) { if (!devOn()) toggleDevMode(true); openModal('devModal'); } else toggleDevMode(); return; }
  if (e.code === 'KeyM') {
    if (!document.getElementById('zoneMapModal').classList.contains('hidden')) closeModals();
    else if (!isAnyModalOpen()) openModal('zoneMapModal');
    return;
  }
  if (!document.getElementById('questModal').classList.contains('hidden')) {
    if (e.code === 'KeyE' || e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); handleQuestModalConfirm(); }
    else if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') { e.preventDefault(); cycleNpcQuest(e.code === 'ArrowLeft' ? -1 : 1); }   // v0.27.4
    return;
  }
  if (!document.getElementById('loreModal').classList.contains('hidden')) {
    if (e.code === 'KeyE' || e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); closeModals(); }
    return;
  }
  if (isAnyModalOpen()) return;
  if (e.code === 'Tab') { e.preventDefault(); tabTarget(); }
  if (e.code === 'Digit1') useSkill(getPlayer(), 0);
  if (e.code === 'Digit2') useSkill(getPlayer(), 1);
  if (e.code === 'Digit3') useSkill(getPlayer(), 2);
  if (e.code === 'Digit4') useSkill(getPlayer(), 3);
  if (e.code === 'Digit5') useSkill(getPlayer(), 4);
  if (e.code === 'Digit6') useSkill(getPlayer(), 5);
  if (e.code === 'KeyQ') useHealthPotion();
  if (e.code === 'KeyH') useHearthstone();
  if (e.code === 'KeyN') openModal('talentModal');
  if (e.code === 'KeyB') openModal('bagModal');
  if (e.code === 'KeyP') openModal('partyModal');
  if (e.code === 'KeyR') toggleStance();
  if (e.code === 'KeyC' && devOn()) devToggleNoclip();
  if (e.code === 'KeyE' || e.code === 'Space') { e.preventDefault(); triggerInteract(); }
});
window.addEventListener('keyup', e => { keys[e.code] = false; });

canvas.addEventListener('pointerdown', e => {
  if (isAnyModalOpen()) return;
  const rect = canvas.getBoundingClientRect();
  const wx = (e.clientX - rect.left) + state.camera.x, wy = (e.clientY - rect.top) + state.camera.y;
  // tapping the hint pill (or the thing it's over) interacts
  if (activeInteract) {
    const ax = activeInteract.x, ay = activeInteract.y;
    if ((Math.abs(wx - ax) < 90 && Math.abs(wy - (ay - 58)) < 22) || Math.hypot(wx - ax, wy - ay) < 44) { triggerInteract(); return; }
  }
  const player = getPlayer();
  for (const npc of QUEST_GIVERS.filter(n => n.map === state.mapId && !(n.hidden && n.hidden()))) {
    if (Math.hypot(npc.x - wx, npc.y - wy) < 38) {
      if (dist(player, npc) < 135) openNpc(npc.id);
      else showToast(`Walk closer to ${npc.name} to talk!`);
      return;
    }
  }
  for (const w of wfList()) {
    if (Math.hypot(w.x - wx, w.y - wy) < 30) { if (dist(player, w) < 135) inviteWayfarer(w.id); else showToast(`Walk closer to ${w.name} to invite them.`); return; }
  }
  for (const n of state.nodes.filter(n => n.map === state.mapId)) {
    if (n.respawn <= 0 && nodeAccess(n) && Math.hypot(n.x - wx, n.y - wy) < 32) {
      if (dist(player, n) < 88) gatherNode(n);
      else showToast(`Move closer to gather ${n.name}`);
      return;
    }
  }
  for (const en of getMapEnemies()) {
    if (en.alive && !en.evading && Math.hypot(en.x - wx, en.y - wy) < 38) { state.targetEnemyId = en.id; return; }
  }
});

// TGT button: tap = next target, press-and-hold = break combat
(function wireTgtButton() {
  const b = document.getElementById('tgtBtn'); if (!b) return;
  let t0 = 0, fired = false, timer = 0;
  const down = e => { e.preventDefault(); t0 = performance.now(); fired = false; b.classList.add('holding'); clearTimeout(timer); timer = setTimeout(() => { fired = true; b.classList.remove('holding'); breakCombat(); }, TGT_HOLD); };
  const up = e => { e.preventDefault(); clearTimeout(timer); b.classList.remove('holding'); if (!fired && t0) tabTarget(); t0 = 0; };
  const cancel = () => { clearTimeout(timer); b.classList.remove('holding'); t0 = 0; };
  b.addEventListener('pointerdown', down); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', cancel); b.addEventListener('pointerleave', cancel);
})();

// Virtual Joystick
export const joyZone = document.getElementById('joystickZone'), joyKnob = document.getElementById('joystickKnob');
export const joyInput = { x: 0, y: 0, active: false, id: null };
if ('ontouchstart' in window || navigator.maxTouchPoints > 0) joyZone.classList.remove('hidden');
export let joyUserChoice = false;
export function toggleTouchControls() { joyUserChoice = true; joyZone.classList.toggle('hidden'); }
joyZone.addEventListener('pointerdown', e => { joyZone.setPointerCapture(e.pointerId); joyInput.active = true; joyInput.id = e.pointerId; updateJoystick(e); });
joyZone.addEventListener('pointermove', e => { if (joyInput.active && e.pointerId === joyInput.id) updateJoystick(e); });
export function endJoystick(e) { if (e.pointerId !== joyInput.id) return; joyInput.active = false; joyInput.x = 0; joyInput.y = 0; joyKnob.style.left = '32px'; joyKnob.style.top = '32px'; }
joyZone.addEventListener('pointerup', endJoystick); joyZone.addEventListener('pointercancel', endJoystick);
export function updateJoystick(e) {
  const rect = joyZone.getBoundingClientRect();
  let dx = e.clientX - (rect.left + rect.width / 2), dy = e.clientY - (rect.top + rect.height / 2);
  const maxR = 38, d = Math.hypot(dx, dy);
  if (d > maxR) { dx = (dx / d) * maxR; dy = (dy / d) * maxR; }
  joyKnob.style.left = `${32 + dx}px`; joyKnob.style.top = `${32 + dy}px`;
  joyInput.x = dx / maxR; joyInput.y = dy / maxR;
}

// Menu navigation for controllers: spatial focus between visible buttons, A clicks, B closes
export let padSelCombo = false, padTgtDown = 0;
export const TGT_HOLD = 450;   // ms: hold the target button this long to break combat
export let padKey = null; G.padFocus = null; export const padRep = {};
export function padEls(root) { return [...root.querySelectorAll('button:not([disabled]), input, [data-nav]')].filter(e => e.offsetParent !== null); }
export function padSet(el) { if (G.padFocus) G.padFocus.classList.remove('nav-focus'); G.padFocus = el; if (el && el.dataset && el.dataset.zone) worldSelect(el.dataset.zone, true); padKey = el ? (el.getAttribute('onclick') || el.id || el.textContent) : null; if (el) { el.classList.add('nav-focus'); if (el.scrollIntoView) el.scrollIntoView({ block: 'nearest' }); } }
export function padResolve(root) {
  if (G.padFocus && root.contains(G.padFocus)) return G.padFocus;
  if (!padKey) return null; // menu re-rendered: find the same control again
  const el = padEls(root).find(e => (e.getAttribute('onclick') || e.id || e.textContent) === padKey); if (el) padSet(el); return el || null;
}
export function padMove(root, dx, dy) {
  const els = padEls(root); if (!els.length) return;
  const cur = padResolve(root);
  if (!cur) { padSet(els.find(e => e.tagName === 'BUTTON' && !/closeModals/.test(e.getAttribute('onclick') || '')) || els[0]); return; }
  if (cur.type === 'range' && dx) { cur.value = Number(cur.value) + dx * Number(cur.step || 1); cur.dispatchEvent(new Event('input', { bubbles: true })); return; }
  const cr = cur.getBoundingClientRect(), cx = cr.left + cr.width / 2, cy = cr.top + cr.height / 2;
  let best = null, bs = 1e9;
  els.forEach(el => {
    if (el === cur) return;
    const r = el.getBoundingClientRect(), ex = r.left + r.width / 2 - cx, ey = r.top + r.height / 2 - cy, along = dx ? ex * dx : ey * dy;
    if (along <= 2) return;
    const sc = along + (dx ? Math.abs(ey) : Math.abs(ex)) * 2.5; if (sc < bs) { bs = sc; best = el; }
  });
  if (best) padSet(best);
}

// HTML5 Gamepad API (Retroid Pocket 3)
export const gpPrevButtons = [];
export function pollGamepad() {
  const gps = navigator.getGamepads ? navigator.getGamepads() : [], gp = gps[0];
  const badge = document.getElementById('gamepadBadge');
  if (!gp) { badge.classList.add('hidden'); return { x: 0, y: 0 }; }
  if (!G.gamepadSeen) { G.gamepadSeen = true; applyHudMode(); badge.classList.remove('hidden'); setTimeout(() => badge.classList.add('hidden'), 4000); }
  const jp = idx => gp.buttons[idx]?.pressed && !gpPrevButtons[idx];
  const held = idx => !!gp.buttons[idx]?.pressed;

  if (!document.getElementById('questModal').classList.contains('hidden')) {
    if (jp(0)) handleQuestModalConfirm();
    if (jp(1)) closeModals();
    if (jp(14)) cycleNpcQuest(-1); if (jp(15)) cycleNpcQuest(1);   // v0.27.4 d-pad left/right switches quest tab
    for (let i = 0; i < gp.buttons.length; i++) gpPrevButtons[i] = !!gp.buttons[i]?.pressed;
    return { x: 0, y: 0 };
  }
  for (let i = 0; i < gp.buttons.length; i++) if (gp.buttons[i] && gp.buttons[i].pressed) { G.lastInput = 'pad'; break; }
  if (isAnyModalOpen() && G.mapTab === 'world' && !document.getElementById('zoneMapModal').classList.contains('hidden')) {
    const now = performance.now(), ax = gp.axes[0] || 0, ay = gp.axes[1] || 0;
    const dirs = { u: held(12) || ay < -0.6, d: held(13) || ay > 0.6, l: held(14) || ax < -0.6, r: held(15) || ax > 0.6 };
    for (const k in dirs) {
      if (dirs[k]) { if (!padRep[k] || now - padRep[k] > (padRep[k + 'f'] ? 200 : 380)) { padRep[k + 'f'] = !!padRep[k]; padRep[k] = now; worldHop(k === 'l' ? -1 : k === 'r' ? 1 : 0, k === 'u' ? -1 : k === 'd' ? 1 : 0); } }
      else { padRep[k] = 0; padRep[k + 'f'] = false; }
    }
    if (jp(0)) worldTravelSelected();
    if (jp(2)) worldZoom(1.35); if (jp(3)) worldZoom(1 / 1.35);
    if (jp(4) || jp(5)) setMapTab('zone');
    if (jp(1) || jp(9)) closeModals();
    for (let i = 0; i < gp.buttons.length; i++) gpPrevButtons[i] = !!gp.buttons[i]?.pressed;
    return { x: 0, y: 0 };
  }
  if (isAnyModalOpen() && !document.getElementById('zoneMapModal').classList.contains('hidden') && (jp(4) || jp(5))) { setMapTab('world'); for (let i = 0; i < gp.buttons.length; i++) gpPrevButtons[i] = !!gp.buttons[i]?.pressed; return { x: 0, y: 0 }; }
  if (isAnyModalOpen()) {
    const root = G.MODAL_ELS.find(el => !el.classList.contains('hidden'));
    const now = performance.now(), ax = gp.axes[0] || 0, ay = gp.axes[1] || 0;
    const dirs = { u: held(12) || ay < -0.6, d: held(13) || ay > 0.6, l: held(14) || ax < -0.6, r: held(15) || ax > 0.6 };
    for (const k in dirs) {
      if (dirs[k]) { if (!padRep[k] || now - padRep[k] > (padRep[k + 'f'] ? 160 : 360)) { padRep[k + 'f'] = !!padRep[k]; padRep[k] = now; padMove(root, k === 'l' ? -1 : k === 'r' ? 1 : 0, k === 'u' ? -1 : k === 'd' ? 1 : 0); } }
      else { padRep[k] = 0; padRep[k + 'f'] = false; }
    }
    if (jp(0)) { const f = padResolve(root); if (f) f.click(); else padMove(root, 0, 0); }
    if (jp(1) || jp(9)) closeModals();
    for (let i = 0; i < gp.buttons.length; i++) gpPrevButtons[i] = !!gp.buttons[i]?.pressed;
    return { x: 0, y: 0 };
  }

  let gx = Math.abs(gp.axes[0]) > 0.2 ? gp.axes[0] : 0, gy = Math.abs(gp.axes[1]) > 0.2 ? gp.axes[1] : 0;
  if (gp.buttons[12]?.pressed) gy = -1; if (gp.buttons[13]?.pressed) gy = 1;
  if (gp.buttons[14]?.pressed) gx = -1; if (gp.buttons[15]?.pressed) gx = 1;

  const player = getPlayer();
  if (held(4) && jp(1)) useSkill(player, 5);
  else {
    if (jp(0)) { if (activeInteract) triggerInteract(); else useSkill(player, 0); }
    if (jp(1)) useSkill(player, 1); if (jp(2)) useSkill(player, 2);
    if (jp(3)) useSkill(player, 3); if (jp(4)) useSkill(player, 4);
    if (jp(6)) useSkill(player, 5);
  }
  if (jp(5)) padTgtDown = performance.now();
  if (held(5) && padTgtDown && performance.now() - padTgtDown > TGT_HOLD) { padTgtDown = 0; breakCombat(); }
  if (!held(5) && gpPrevButtons[5] && padTgtDown) { padTgtDown = 0; tabTarget(); }
  if (jp(7)) toggleStance();
  if (jp(8)) padSelCombo = false;
  if (jp(9)) { if (held(8)) { padSelCombo = true; toggleDevMode(); } else openModal('menuModal'); }
  if (!held(8) && gpPrevButtons[8] && !padSelCombo) useHearthstone();
  if (devOn() && jp(11)) devToggleNoclip();
  if (devOn() && jp(10)) openModal('devModal');
  for (let i = 0; i < gp.buttons.length; i++) gpPrevButtons[i] = !!gp.buttons[i]?.pressed;
  return { x: gx, y: gy };
}
