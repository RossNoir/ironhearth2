// Music: one looping track at a time with crossfades. Tracks are optional; a missing file just stays silent.
// Browsers block audio until the first tap/key; the Android build allows autoplay (see MainActivity).
export const TRACKS = {
  title: './assets/audio/title.mp3',
  // one song per major zone (see docs/MUSIC.md); a missing file just stays silent
  zone_hearthgate: './assets/audio/zone_hearthgate.mp3',
  zone_ironhearth: './assets/audio/zone_ironhearth.mp3',
  zone_woods: './assets/audio/zone_woods.mp3',
  zone_slagborn: './assets/audio/zone_slagborn.mp3',
  zone_thornmere: './assets/audio/zone_thornmere.mp3',
  zone_thornmere_vale: './assets/audio/zone_thornmere_vale.mp3',   // alternate filename for the Thornmere song
  dungeon_millward: './assets/audio/dungeon_millward_depot.mp3',
  zone_anvil_reaches: './assets/audio/zone_anvil_reaches.mp3',
  zone_ashen_quarry: './assets/audio/zone_ashen_quarry.mp3',
  zone_sunken_ruins: './assets/audio/zone_sunken_ruins.mp3',   // v0.26 the Drowned Basin
  dungeon_sunken_archive: './assets/audio/dungeon_sunken_archive.mp3',   // v0.26.1
  // v0.24.1 every place that asks for a song has to be listed here, or it stays silent and never reaches its fallback
  dungeon_grimfang: './assets/audio/dungeon_grimfang.mp3',
  dungeon_shaft_nine: './assets/audio/dungeon_shaft_nine.mp3',
  dungeon_assay_vault: './assets/audio/dungeon_assay_vault.mp3',
  inn: './assets/audio/inn.mp3'   // every inn shares it; until it exists the inn plays the song of the zone it's in
};
// a missing track falls back to another: new zones play a neighbour's song until their own file is added
const FALLBACK = { zone_sunken_ruins: 'zone_thornmere', dungeon_sunken_archive: 'zone_sunken_ruins', dungeon_grimfang: 'zone_woods', zone_ashen_quarry: 'zone_anvil_reaches', dungeon_shaft_nine: 'zone_anvil_reaches', dungeon_assay_vault: 'zone_ashen_quarry', dungeon_millward: 'zone_thornmere', zone_anvil_reaches: 'zone_ironhearth', zone_thornmere: 'zone_thornmere_vale' };
let cur = null, curKey = null, want = null, volume = 0.7, muted = false;
const fades = new Set();

function fade(el, to, ms, done) {
  const from = el.volume, t0 = Date.now();
  const id = setInterval(() => {
    const k = Math.min(1, (Date.now() - t0) / Math.max(1, ms));
    try { el.volume = Math.max(0, Math.min(1, from + (to - from) * k)); } catch (_) {}
    if (k >= 1) { clearInterval(id); fades.delete(id); if (done) done(); }
  }, 40);
  fades.add(id);
}
const target = () => (muted ? 0 : volume);

export function play(key, ms = 1200, fb = null) {   // fb: where to fall back to if this file is missing (else FALLBACK)
  want = key;
  if (curKey === key && cur) { if (cur.paused) cur.play().catch(() => {}); fade(cur, target(), ms); return; }
  stop(ms);
  const src = TRACKS[key]; if (!src) return;
  const el = new Audio(src); el.loop = true; el.volume = 0; el.preload = 'auto';
  const alt = fb || FALLBACK[key];
  if (alt) el.addEventListener('error', () => { if (cur === el) { cur = null; curKey = null; play(alt, ms); } }, { once: true });
  cur = el; curKey = key;
  el.play().then(() => fade(el, target(), ms)).catch(() => {}); // blocked until a user gesture: unlock() retries
}
export function stop(ms = 1200) {
  want = null;
  const el = cur; cur = null; curKey = null;
  if (el) fade(el, 0, ms, () => { el.pause(); el.removeAttribute('src'); try { el.load(); } catch (_) {} });
}
export function setVolume(v) { volume = Math.max(0, Math.min(1, v)); if (cur) cur.volume = target(); }
export function setMuted(m) { muted = !!m; if (cur) cur.volume = target(); }
export const isMuted = () => muted;
export function unlock() {
  if (cur && cur.paused && want) cur.play().then(() => fade(cur, target(), 800)).catch(() => {});
}
['pointerdown', 'keydown', 'touchstart'].forEach(ev => window.addEventListener(ev, unlock, { passive: true }));
document.addEventListener('visibilitychange', () => {
  if (!cur) return;
  if (document.hidden) cur.pause(); else if (want) cur.play().catch(() => {});
});
