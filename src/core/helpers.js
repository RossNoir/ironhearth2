// Project Ironhearth · core/helpers.js: Small shared helpers: floating text, toasts, getPlayer, enemy lookup, dist, MODAL_IDS, tab-targeting.
import { G } from './g.js';
import { canvas } from './canvas.js';
import { state } from './state.js';
import { burst } from '../render/fx.js';

export function spawnText(x, y, text, color = '#ffffff', size = 14) { if (state.floatingTexts.length > 70) state.floatingTexts.shift(); state.floatingTexts.push({ x, y, text, color, size, life: 1.15, maxLife: 1.15 }); }
export function spawnParticles(x, y, color, count = 8) { burst(x, y, color, count, { speed: 110, life: 0.45 }); }
export function spawnParticlesOld(x, y, color, count = 8) {
  if (state.particles.length > 350) return;
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2, sp = 35 + Math.random() * 85;
    state.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, color, size: 2.5 + Math.random() * 3, life: 0.35 + Math.random() * 0.25 });
  }
}
export function showToast(msg) { const el = document.getElementById('toast'); el.textContent = msg; el.classList.remove('hidden'); placeToast(); clearTimeout(showToast._t); showToast._t = setTimeout(() => el.classList.add('hidden'), 2400); }
// v0.18.2: pop-ups ride just under your character (feet are ~22px below p.y) instead of the top of the screen; render() keeps it there
export function placeToast() {
  const el = document.getElementById('toast'); if (el.classList.contains('hidden')) return;
  const p = getPlayer(); if (!p) return;
  const r = canvas.getBoundingClientRect(), h = el.offsetHeight || 30, w = el.offsetWidth || 200;
  let top = r.top + (p.y - state.camera.y) + 30;
  if (top + h > window.innerHeight - 8) top = r.top + (p.y - state.camera.y) - 70 - h;   // too close to the bottom: above the name instead
  // a window is open: don't sit on it. Quest window → just above its panel; centred windows → the strip under them at the bottom edge
  const qm = document.getElementById('questModal');
  if (!qm.classList.contains('hidden')) top = Math.min(top, document.getElementById('qStagePanel').getBoundingClientRect().top - h - 22);
  else if (document.querySelector('.fixed.inset-0.z-40.flex:not(.hidden)')) top = window.innerHeight - h - 4;
  const x = Math.max(w / 2 + 8, Math.min(window.innerWidth - w / 2 - 8, r.left + (p.x - state.camera.x)));
  el.style.top = Math.round(top) + 'px'; el.style.left = Math.round(x) + 'px';
}

export const getPlayer = () => state.party[0];
export const EMPTY_ARR = [];
export let enemiesByMap = {}, enemyById = {};
export function indexEnemies() { enemiesByMap = {}; enemyById = {}; state.enemies.forEach(e => { (enemiesByMap[e.map] ||= []).push(e); enemyById[e.id] = e; }); }
export const NODE_ICON = { ore: '⛏️', herb: '🌿', honey: '🍯', essence: '✨' };
export const getMapEnemies = () => enemiesByMap[state.mapId] || EMPTY_ARR;
export const getTargetEnemy = () => { const e = enemyById[state.targetEnemyId]; return e && e.map === state.mapId && e.alive ? e : null; };
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const questGold = g => Math.round((g || 0) * 0.7);   // v0.25.1 quest gold is 30% lower than the numbers in the quest files
export const MODAL_IDS = ['shopModal', 'profModal', 'chestModal', 'depotModal', 'devModal', 'zoneMapModal', 'loreModal', 'questModal', 'questLogModal', 'bagModal', 'partyModal', 'controlsModal', 'assetsModal', 'menuModal', 'innModal', 'optionsModal', 'trainerModal', 'talentModal', 'repModal'];
G.MODAL_ELS = null;
export const isAnyModalOpen = () => { if (!G.MODAL_ELS) G.MODAL_ELS = MODAL_IDS.map(id => document.getElementById(id)); for (let i = 0; i < G.MODAL_ELS.length; i++) if (!G.MODAL_ELS[i].classList.contains('hidden')) return true; return false; };

export function tabTarget() {
  const player = getPlayer();
  let best = null, bestD = 460;
  getMapEnemies().forEach(e => {
    if (!e.alive || e.evading || e.wfTag || e.dormant) return;
    const d = dist(player, e);
    if (d < bestD && e.id !== state.targetEnemyId) { bestD = d; best = e; }
  });
  if (!best) {
    getMapEnemies().forEach(e => { if (e.alive && !e.evading && !e.wfTag && dist(player, e) < bestD) { bestD = dist(player, e); best = e; } });
  }
  state.targetEnemyId = best ? best.id : null;
  if (state.engagedId && state.engagedId !== state.targetEnemyId) state.engagedId = null;
}
