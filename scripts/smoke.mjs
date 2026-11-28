// Headless smoke test: serves ./dist, plays a few seconds, fails on any console/page error.
// Usage: npm run build && npm test   (needs: npx playwright install chromium)
import { chromium } from 'playwright';
import { createServer } from 'vite';

const server = await createServer({ root: process.cwd(), server: { port: 4173 }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const page = await browser.newPage({ viewport: { width: 1334, height: 750 } });
const errors = [];
page.on('pageerror', e => errors.push('pageerror: ' + e.message));
page.on('console', m => { if (m.type() === 'error' && !/ERR_|404/.test(m.text())) errors.push(m.text()); });
await page.goto('http://localhost:4173/?notitle');
await page.waitForTimeout(800);
const r = await page.evaluate(() => {
  const out = {};
  initNewGame(); buildHotbar(); renderQuestTracker();
  transitionToMap('whispering_woods', 74 * 32, 21 * 32);
  getMapEnemies().filter(e => e.disposition === 'hostile').slice(0, 3).forEach(e => { e.inCombat = true; e.threat.vanguard = 50; });
  tabTarget();
  for (let i = 0; i < 300; i++) { if (i % 10 === 0) for (let s = 0; s < 6; s++) useSkill(getPlayer(), s); update(0.016); render(); }
  for (const id of ['zoneMapModal', 'questLogModal', 'bagModal', 'partyModal', 'controlsModal', 'assetsModal']) { openModal(id); closeModals(); }
  out.hotbar = document.querySelectorAll('#hotbar button').length;
  out.soloStart = state.party.length;
  state.gold = 500; openInn('ironhearth');
  for (let k = 0; k < 4; k++) hireCandidate(state.inns.ironhearth.list[0].id);
  closeModals(); update(0.016); render(); update(0.06);
  out.party = document.querySelectorAll('#partyFrames > div').length;
  out.cut = Math.round(partyShare() * 100);
  const it = generateLoot(5); out.lootOk = !!it.name && (it.slot === 'ring' ? it.classes === null : it.classes.length === 1);
  for (const id of ['innModal', 'optionsModal']) { openModal(id); closeModals(); }
  return out;
});
// Inline onclick handlers must resolve (module scope -> window exports)
await page.click('button[title^="Bag & Equipment"]');
const bagOpen = await page.evaluate(() => !document.getElementById('bagModal').classList.contains('hidden'));
await page.keyboard.press('Escape');
await page.click('#stanceBtn');
r.bagOpen = bagOpen; r.autoOff = await page.evaluate(() => state.autoAttack === false);
// Title flow: fresh profile -> New Character -> creator -> Begin Adventure -> in game
const p2 = await browser.newPage({ viewport: { width: 1334, height: 750 } });
p2.on('pageerror', e => errors.push('pageerror(title): ' + e.message));
await p2.goto('http://localhost:4173/'); await p2.evaluate(() => localStorage.clear()); await p2.reload(); await p2.waitForTimeout(500);
await p2.click('[data-act=new]'); await p2.click('[data-act=class][data-v=arcanist]'); await p2.fill('#tName', 'Smoke'); await p2.click('[data-act=create]');
await p2.waitForTimeout(400);
r.title = await p2.evaluate(() => ({ open: !document.getElementById('titleScreen').classList.contains('hidden'), name: state.character && state.character.name, ctrl: state.controlledId, cls: state.party[0].cls, saved: !!Profile.readSave(state.character.id) }));
await browser.close(); await server.close();
if (r.title.open || r.title.name !== 'Smoke' || r.title.cls !== 'arcanist' || !r.title.saved) { console.error('TITLE FAIL', r.title); process.exit(1); }
if (errors.length || r.hotbar !== 6 || r.soloStart !== 1 || r.party !== 5 || !r.lootOk || !r.bagOpen || !r.autoOff) { console.error('SMOKE FAIL', r, errors); process.exit(1); }
console.log('SMOKE OK', r);
