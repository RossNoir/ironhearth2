// Accounts -> characters -> saves. All local (offline-first), but everything goes through this module
// so an online sign-in provider can replace the storage calls later without touching the game.
//
// localStorage layout:
//   ironhearth_accounts_v1            { v, active, accounts: { [id]: { id, name, created, lastChar, chars: [meta] } } }
//   ironhearth_save_<acct>_<char>     the game save payload for one character
//   project_ironhearth_v04_save       legacy single save (migrated once, left in place as a backup)
const ACC_KEY = 'ironhearth_accounts_v1';
const LEGACY_SAVE = 'project_ironhearth_v04_save';
const uid = () => Math.random().toString(36).slice(2, 7) + Date.now().toString(36).slice(-3);
const saveKey = (a, c) => `ironhearth_save_${a}_${c}`;

let db = { v: 1, active: null, accounts: {} };
try { const d = JSON.parse(localStorage.getItem(ACC_KEY)); if (d && d.accounts) db = d; } catch (_) {}
function persist() { try { localStorage.setItem(ACC_KEY, JSON.stringify(db)); } catch (_) {} }

export const DEFAULT_LOOK = { skin: null, hair: null, accent: null };

function migrateLegacy() {
  if (Object.keys(db.accounts).length) return;
  const a = { id: 'a_' + uid(), name: 'Player 1', created: Date.now(), lastChar: null, chars: [] };
  db.accounts[a.id] = a; db.active = a.id;
  try {
    const raw = localStorage.getItem(LEGACY_SAVE);
    if (raw) {
      const d = JSON.parse(raw);
      const cls = ['vanguard', 'arcanist', 'mender', 'ranger', 'con'].includes(d.controlledId) ? d.controlledId : 'vanguard';
      const meta = { id: 'c_' + uid(), name: 'Adventurer', classId: cls, look: { ...DEFAULT_LOOK }, level: d.level || 1, mapId: d.mapId || 'ironhearth', played: Date.now() };
      a.chars.push(meta); a.lastChar = meta.id;
      localStorage.setItem(saveKey(a.id, meta.id), raw);
    }
  } catch (_) {}
  persist();
}
migrateLegacy();
if (!db.accounts[db.active]) { db.active = Object.keys(db.accounts)[0]; persist(); }

// ---------- accounts ----------
export const accounts = () => Object.values(db.accounts).sort((a, b) => a.created - b.created);
export const activeAccount = () => db.accounts[db.active];
export function createAccount(name) {
  name = (name || '').trim().slice(0, 16) || 'Player ' + (accounts().length + 1);
  const a = { id: 'a_' + uid(), name, created: Date.now(), lastChar: null, chars: [] };
  db.accounts[a.id] = a; db.active = a.id; persist(); return a;
}
export function switchAccount(id) { if (db.accounts[id]) { db.active = id; persist(); } return activeAccount(); }
export function deleteAccount(id) {
  const a = db.accounts[id]; if (!a || accounts().length < 2) return false;
  a.chars.forEach(c => { try { localStorage.removeItem(saveKey(id, c.id)); } catch (_) {} });
  delete db.accounts[id]; if (db.active === id) db.active = Object.keys(db.accounts)[0]; persist(); return true;
}
export function renameAccount(id, name) { const a = db.accounts[id]; if (a && name.trim()) { a.name = name.trim().slice(0, 16); persist(); } }

// ---------- characters (of the active account) ----------
export const chars = () => (activeAccount()?.chars || []).slice().sort((a, b) => (b.played || 0) - (a.played || 0));
export const getChar = id => activeAccount()?.chars.find(c => c.id === id) || null;
export function lastChar() { const a = activeAccount(); return (a && getChar(a.lastChar)) || chars()[0] || null; }
export function addChar({ name, classId, look, tutorial = false }) {
  const a = activeAccount();
  const meta = { id: 'c_' + uid(), name: (name || '').trim().slice(0, 14) || 'Adventurer', classId, look: { ...DEFAULT_LOOK, ...(look || {}) }, level: 1, mapId: tutorial ? 'hearthgate' : 'ironhearth', played: Date.now(), tutorial: !!tutorial };
  a.chars.push(meta); a.lastChar = meta.id; persist(); return meta;
}
export function setLastChar(id) { const a = activeAccount(), c = getChar(id); if (a && c) { a.lastChar = id; c.played = Date.now(); persist(); } }
export function touchChar(id, patch) { const c = getChar(id); if (c) { Object.assign(c, patch); persist(); } }
export function deleteChar(id) {
  const a = activeAccount(); if (!a) return;
  a.chars = a.chars.filter(c => c.id !== id); if (a.lastChar === id) a.lastChar = null;
  try { localStorage.removeItem(saveKey(a.id, id)); } catch (_) {} persist();
}

// ---------- saves ----------
export function readSave(charId) {
  try { const raw = localStorage.getItem(saveKey(db.active, charId)); return raw ? JSON.parse(raw) : null; } catch (_) { return null; }
}
export function writeSave(charId, payload) { try { localStorage.setItem(saveKey(db.active, charId), JSON.stringify(payload)); return true; } catch (_) { return false; } }
export function deleteSave(charId) { try { localStorage.removeItem(saveKey(db.active, charId)); } catch (_) {} }
