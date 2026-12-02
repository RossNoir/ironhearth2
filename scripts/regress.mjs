// Deterministic regression run (v0.23.3): plays a fixed script with seeded randomness, a fake clock and no free-running
// frame loop, and writes a fingerprint of the game state, every menu's HTML and the canvas after each step.
// Use it around refactors: node scripts/regress.mjs before.json  ...change...  node scripts/regress.mjs after.json --diff before.json
// (--dist runs it against the built bundle in dist/ instead of the source)
import { chromium } from 'playwright';
import { createServer, preview } from 'vite';
import fs from 'fs';
import crypto from 'crypto';

const out = process.argv[2] || 'regress.json';
const diffIdx = process.argv.indexOf('--diff'), against = diffIdx > 0 ? process.argv[diffIdx + 1] : null;
const useDist = process.argv.includes('--dist');   // test the built bundle (npm run build first) instead of the source
const server = useDist ? await preview({ preview: { port: 4199 }, logLevel: 'error' }) : await createServer({ root: process.cwd(), server: { port: 4199 }, logLevel: 'error' });
if (!useDist) await server.listen();
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const page = await browser.newPage({ viewport: { width: 889, height: 500 } });
const errors = [];
page.on('pageerror', e => errors.push('pageerror: ' + e.message));
page.on('console', m => { if (m.type() === 'error' && !/ERR_|404|Failed to load resource/.test(m.text())) errors.push(m.text()); });
await page.addInitScript(d => { window.__dump = d;
  let s = 1234567;   // mulberry32
  Math.random = () => { s = (s + 0x6D2B79F5) | 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  window.__simT = 0;
  Date.now = () => 1790000000000 + Math.round(window.__simT);   // a fixed clock, so item ids repeat run to run
  performance.now = () => window.__simT;
  window.requestAnimationFrame = () => 0; window.cancelAnimationFrame = () => {};
  const timers = []; let tid = 1;
  window.setTimeout = (fn, ms = 0) => { const id = tid++; timers.push({ id, fn, at: window.__simT + (ms || 0) }); return id; };
  window.clearTimeout = id => { const i = timers.findIndex(t => t.id === id); if (i >= 0) timers.splice(i, 1); };
  window.setInterval = () => tid++; window.clearInterval = () => {};
  window.__step = (n, dt = 1 / 60) => {
    for (let i = 0; i < n; i++) {
      window.__simT += dt * 1000; window.update(dt);
      for (let k = 0; k < timers.length;) { if (timers[k].at <= window.__simT) { const t = timers.splice(k, 1)[0]; try { t.fn(); } catch (e) { console.error('timer', e && e.message); } } else k++; }
      if (i % 30 === 29) window.render();
    }
  };
}, !!process.env.REGRESS_DUMP);
await page.goto('http://localhost:4199/?notitle');
await page.waitForFunction(() => typeof window.update === 'function' && window.AssetManager);
await page.waitForTimeout(1500);   // let the art load, so the canvas has real sprites

const fp = await page.evaluate(async () => {
  const res = {};
  const h = s => { let x = 2166136261; for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); } return (x >>> 0).toString(16); };
  const strip = o => JSON.stringify(o, (k, v) => (k === 'savedAt' || k === 'played' || typeof v === 'function') ? undefined : (typeof v === 'number' ? Math.round(v * 1000) / 1000 : v));
  const snapState = () => strip({ s: { ...state, character: null, floatingTexts: state.floatingTexts.length, particles: (state.particles || []).length, fx: (state.fx || []).length }, party: state.party.map(m => ({ id: m.id, x: m.x, y: m.y, hp: m.hp, mp: m.mp, lv: m.level })) });
  const canvasHash = () => { window.render(); const c = document.getElementById('gameCanvas') || document.querySelector('canvas'); return h(c.toDataURL()); };
  const step = (name, n) => { window.__step(n); if (window.__dump) (res.raw = res.raw || {})[name] = snapState(); res[name] = { state: h(snapState()), canvas: canvasHash(), party: state.party.map(m => `${m.id}:${Math.round(m.x)},${Math.round(m.y)},${Math.round(m.hp)}`).join(' '), gold: state.gold, xp: state.xp, lv: state.level, quests: Object.keys(state.quests.active).length + '/' + Object.keys(state.quests.completed).length, enemies: getMapEnemies().filter(e => e.alive).length }; };
  const fight = (n) => { for (let k = 0; k < n; k += 20) { if (!state.targetEnemyId) tabTarget(); for (let sl = 0; sl < 6; sl++) useSkill(getPlayer(), sl); window.__step(20); } };

  initNewGame('vanguard'); applyIdentity({ name: 'Regress', look: { race: 'dwarf', skin: '#d9a374', hair: '#4a2a1a', accent: null } }); recalcPartyMaxStats(true);
  buildHotbar(); renderQuestTracker();
  step('start', 60);
  state.gold = 2000; openInn('ironhearth'); for (let k = 0; k < 4; k++) hireCandidate(state.inns.ironhearth.list[0].id); closeModals();
  step('hired', 60);
  // quests: take what's on offer from the first givers
  for (const q of QUEST_ORDER.slice(0, 12)) acceptQuest(q);
  step('quests', 30);
  // open world fights
  const zones = [['whispering_woods', 74, 21], ['thornmere', 90, 60], ['anvil_reaches', 100, 100], ['ashen_quarry', 60, 60]];
  devSetLevel(12); state.party.forEach(m => { if (m.id !== 'main') m.level = 12; }); recalcPartyMaxStats(true);
  const engage = map => {   // walk up to the first hostile with room around it and pull it
    if (state.mapId !== map) transitionToMap(map, 300, 300);
    const e = getMapEnemies().find(x => x.alive && x.disposition === 'hostile' && !blockedAt(x.x - 70, x.y)) || getMapEnemies().find(x => x.alive);
    if (!e) return; transitionToMap(map, e.x - 70, e.y); state.party.forEach((m, i) => { m.x = e.x - 70 - (i % 2) * 20; m.y = e.y + (i - 2) * 14; });
    state.targetEnemyId = e.id; e.inCombat = true; e.threat.main = 50;
  };
  for (const [map] of zones) { engage(map); fight(420); step('fight_' + map, 60); }
  // wading
  transitionToMap('thornmere', 85.5 * 32, 112.4 * 32 - 14); for (let i = 0; i < 60; i++) moveEntity(getPlayer(), 1.5, 0.5); step('wade', 60);
  // dungeons
  for (const [map, dn] of [['slagborn_hollow', 'slagborn_hollow'], ['shaft_nine', 'shaft_nine']]) {
    spawnDungeon(dn); const e0 = getMapEnemies(); transitionToMap(map, 200, 200); engage(map);
    fight(360); step('dg_' + map, 60);
  }
  engage('millward'); fight(300); step('dg_millward', 60);
  // every menu
  transitionToMap('ironhearth', 36 * 32, 27 * 32); step('home', 30);
  const html = {};
  for (const id of ['bagModal', 'partyModal', 'questLogModal', 'optionsModal', 'controlsModal', 'talentModal', 'repModal', 'zoneMapModal', 'menuModal', 'devModal']) {
    openModal(id); window.__step(2); html[id] = h(document.getElementById(id).innerHTML.replace(/\d{10,}/g, '')); closeModals();
  }
  openTrainer('kova'); html.trainer = h(document.getElementById('trainerModal').innerHTML); closeModals();
  openProfession(); html.prof = h(document.getElementById('profModal').innerHTML); closeModals();
  openInn('ironhearth'); html.inn = h(document.getElementById('innModal').innerHTML); closeModals();
  openNpc('thorne'); html.npc = h(document.getElementById('questModal').innerHTML); closeModals();
  res.menus = html;
  // save + reload
  state.character = { id: 'regress', name: 'Regress', classId: 'vanguard', look: { race: 'dwarf' } };
  saveGame(false); const sv = Profile.readSave('regress'); res.save = h(strip(sv));
  loadGame(sv, 'vanguard'); applyIdentity(state.character); step('reloaded', 30);
  res.hud = h(document.getElementById('partyFrames').innerHTML + document.getElementById('questTrackerBody').innerHTML);
  return res;
});
fp.errors = errors;
fs.writeFileSync(out, JSON.stringify(fp, null, 1));
await browser.close(); await (useDist ? server.httpServer.close() : server.close());
if (against) {
  const a = JSON.parse(fs.readFileSync(against, 'utf8')), diffs = [];
  const walk = (x, y, p) => { if (typeof x === 'object' && x && y && typeof y === 'object') { for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); } else if (JSON.stringify(x) !== JSON.stringify(y)) diffs.push(`${p}: ${JSON.stringify(x)} -> ${JSON.stringify(y)}`); };
  walk(a, fp, '');
  if (diffs.length) { console.log('REGRESS DIFF\n' + diffs.join('\n')); process.exit(1); }
  console.log('REGRESS SAME', Object.keys(fp).length, 'checks');
} else console.log('REGRESS WROTE', out, errors.length ? errors : '');
