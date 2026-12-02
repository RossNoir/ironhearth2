// Sound effects. Every sound is synthesized with Web Audio as a placeholder.
// To replace one, drop public/assets/sfx/<name>.mp3 (or .ogg) — e.g. sfx/fireball.mp3 —
// and it is used instead of the synth version automatically. Full list: docs/SFX.md.
let ac = null, master = null, volume = 0.7, muted = false, noiseBuf = null;
const files = {};          // name -> HTMLAudioElement (when a real file exists)
const lastAt = {};         // throttle per sound
const GAP = { bow: 0.05, bark: 0.4, telegraph: 0.25, zap: 0.15, steam: 0.3, hit: 0.06, coin: 0.12, quest_progress: 0.15, heal: 0.12, ui_error: 0.3, ui_click: 0.05, enemy_cast: 0.4, hurt: 0.12, missile: 0.05, gather: 0.2, loot: 0.1, splash: 0.25, wade: 0.34 };

function ctx() {
  if (ac) return ac;
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
  ac = new AC(); master = ac.createGain(); master.gain.value = muted ? 0 : volume; master.connect(ac.destination);
  const len = ac.sampleRate; noiseBuf = ac.createBuffer(1, len, ac.sampleRate);
  const d = noiseBuf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  return ac;
}
export function unlock() { const a = ctx(); if (a && a.state === 'suspended') a.resume().catch(() => {}); }
['pointerdown', 'keydown', 'touchstart'].forEach(ev => window.addEventListener(ev, unlock, { passive: true }));
export function setVolume(v) { volume = Math.max(0, Math.min(1, v)); if (master) master.gain.value = muted ? 0 : volume; }
export function setMuted(m) { muted = !!m; if (master) master.gain.value = muted ? 0 : volume; }

// ---------- synth building blocks ----------
function env(g, t, a, peak, dur) { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); }
function tone(f, dur, { type = 'sine', vol = 0.2, to = null, at = 0, a = 0.005 } = {}) {
  const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + dur);
  env(g, t, a, vol, dur); o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05);
}
function noise(dur, { vol = 0.2, type = 'lowpass', f = 1200, to = null, q = 1, at = 0, a = 0.005 } = {}) {
  const t = ac.currentTime + at, s = ac.createBufferSource(), bf = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = noiseBuf; bf.type = type; bf.frequency.setValueAtTime(f, t); if (to) bf.frequency.exponentialRampToValueAtTime(Math.max(30, to), t + dur); bf.Q.value = q;
  env(g, t, a, vol, dur); s.connect(bf); bf.connect(g); g.connect(master); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
}
const arp = (notes, step, opt) => notes.forEach((f, i) => tone(f, opt.dur || step * 1.6, { ...opt, at: (opt.at || 0) + i * step }));

// ---------- recipes ----------
const R = {
  // menus
  ui_click: () => tone(1100, 0.035, { type: 'square', vol: 0.05 }),
  // v0.23.2 water: stepping in, and a quiet slosh per stride while wading
  splash: () => { noise(0.36, { type: 'bandpass', f: 1500, to: 320, q: 0.8, vol: 0.2 }); noise(0.16, { type: 'highpass', f: 3200, vol: 0.05, at: 0.04 }); tone(320, 0.12, { vol: 0.04, to: 130 }); },
  wade: () => noise(0.22, { type: 'bandpass', f: 900 + Math.random() * 300, to: 480, q: 1.3, vol: 0.06, a: 0.03 }),
  ui_open: () => tone(520, 0.09, { type: 'triangle', vol: 0.12, to: 820 }),
  ui_close: () => tone(760, 0.08, { type: 'triangle', vol: 0.1, to: 480 }),
  ui_error: () => { tone(180, 0.1, { type: 'square', vol: 0.09 }); tone(140, 0.12, { type: 'square', vol: 0.09, at: 0.08 }); },
  coin: () => { tone(1320, 0.06, { type: 'triangle', vol: 0.12 }); tone(1760, 0.12, { type: 'triangle', vol: 0.12, at: 0.06 }); },
  loot: () => { tone(660, 0.12, { type: 'triangle', vol: 0.12, to: 990 }); noise(0.08, { vol: 0.05, type: 'highpass', f: 5000 }); },
  upgrade: () => arp([784, 988, 1175, 1568], 0.07, { type: 'triangle', vol: 0.14 }),
  equip: () => { noise(0.05, { vol: 0.14, type: 'bandpass', f: 2200, q: 2 }); tone(320, 0.08, { type: 'square', vol: 0.06, at: 0.03 }); },
  sell: () => { tone(1568, 0.06, { type: 'triangle', vol: 0.11 }); tone(1175, 0.06, { type: 'triangle', vol: 0.11, at: 0.06 }); tone(1760, 0.14, { type: 'triangle', vol: 0.11, at: 0.12 }); },
  learn: () => arp([523, 659, 784, 1047], 0.09, { type: 'sine', vol: 0.16, dur: 0.35 }),
  talent: () => { arp([659, 880, 1319], 0.08, { type: 'sine', vol: 0.15, dur: 0.4 }); noise(0.4, { vol: 0.04, type: 'highpass', f: 6000, at: 0.1 }); },
  // quests & progression
  quest_accept: () => { tone(523, 0.12, { type: 'triangle', vol: 0.14 }); tone(784, 0.22, { type: 'triangle', vol: 0.14, at: 0.1 }); },
  quest_progress: () => tone(988, 0.08, { type: 'sine', vol: 0.1 }),
  quest_complete: () => { arp([523, 659, 784], 0.09, { type: 'triangle', vol: 0.15 }); [523, 659, 784, 1047].forEach(f => tone(f, 0.7, { type: 'triangle', vol: 0.08, at: 0.3 })); },
  level_up: () => {
    arp([392, 523, 659, 784], 0.1, { type: 'triangle', vol: 0.15, dur: 0.18 });
    [523, 659, 784, 1047].forEach(f => tone(f, 1.4, { type: 'triangle', vol: 0.09, at: 0.42, a: 0.03 }));
    [1047, 1319].forEach(f => tone(f, 1.2, { type: 'sine', vol: 0.05, at: 0.42, a: 0.05 }));
    noise(1.2, { vol: 0.05, type: 'highpass', f: 6000, at: 0.4, a: 0.1 });
  },
  // combat
  hit: () => { noise(0.07, { vol: 0.18, type: 'lowpass', f: 1600, to: 500 }); tone(140, 0.07, { type: 'sine', vol: 0.12, to: 70 }); },
  crit: () => { noise(0.12, { vol: 0.25, type: 'lowpass', f: 2600, to: 400 }); tone(220, 0.14, { type: 'square', vol: 0.1, to: 60 }); noise(0.03, { vol: 0.12, type: 'highpass', f: 4000 }); },
  hit_heavy: () => { noise(0.12, { vol: 0.24, type: 'lowpass', f: 1200, to: 300 }); tone(110, 0.16, { type: 'sine', vol: 0.18, to: 50 }); },
  cleave: () => { noise(0.18, { vol: 0.16, type: 'bandpass', f: 900, to: 2600, q: 1.5 }); tone(160, 0.12, { type: 'sine', vol: 0.1, to: 80, at: 0.08 }); },
  hurt: () => tone(240, 0.11, { type: 'sawtooth', vol: 0.08, to: 120 }),
  enemy_die: () => { noise(0.28, { vol: 0.16, type: 'lowpass', f: 900, to: 150 }); tone(260, 0.25, { type: 'triangle', vol: 0.08, to: 70 }); },
  ally_die: () => { tone(330, 0.6, { type: 'sine', vol: 0.12, to: 110 }); tone(247, 0.6, { type: 'sine', vol: 0.08, to: 82, at: 0.05 }); },
  cast_start: () => tone(330, 0.3, { type: 'sine', vol: 0.07, to: 660, a: 0.05 }),
  enemy_cast: () => { tone(880, 0.12, { type: 'square', vol: 0.05 }); tone(660, 0.12, { type: 'square', vol: 0.05, at: 0.14 }); },
  interrupt: () => { noise(0.1, { vol: 0.18, type: 'highpass', f: 2500 }); tone(1400, 0.14, { type: 'square', vol: 0.07, to: 300 }); },
  telegraph: () => { tone(196, 0.22, { type: 'sawtooth', vol: 0.05, to: 262, a: 0.04 }); tone(392, 0.18, { type: 'triangle', vol: 0.04, to: 523, at: 0.04 }); },
  steam: () => noise(0.7, { vol: 0.2, type: 'highpass', f: 1800, to: 900, a: 0.02 }),
  zap: () => { noise(0.18, { vol: 0.16, type: 'bandpass', f: 3000, q: 3 }); tone(90, 0.25, { type: 'square', vol: 0.08, to: 60 }); tone(1800, 0.12, { type: 'sawtooth', vol: 0.05, to: 600, at: 0.02 }); },
  boss_phase: () => { tone(98, 0.8, { type: 'sawtooth', vol: 0.12, a: 0.05 }); tone(147, 0.8, { type: 'sawtooth', vol: 0.08, a: 0.05, at: 0.05 }); noise(0.6, { vol: 0.06, type: 'lowpass', f: 500 }); },
  // spells
  fireball: () => { noise(0.3, { vol: 0.16, type: 'bandpass', f: 600, to: 1800, q: 0.8 }); tone(90, 0.25, { type: 'sawtooth', vol: 0.05, to: 140 }); },
  fire_hit: () => { noise(0.35, { vol: 0.26, type: 'lowpass', f: 1400, to: 200 }); tone(80, 0.3, { type: 'sine', vol: 0.2, to: 40 }); },
  missile: () => tone(1300, 0.08, { type: 'sine', vol: 0.07, to: 2000 }),
  arcane_hit: () => { tone(1600, 0.08, { type: 'triangle', vol: 0.06, to: 800 }); noise(0.05, { vol: 0.06, type: 'highpass', f: 4000 }); },
  frost: () => { noise(0.45, { vol: 0.18, type: 'highpass', f: 2800, to: 6000 }); tone(1700, 0.35, { type: 'triangle', vol: 0.06, to: 700 }); },
  smite: () => { tone(1047, 0.3, { type: 'sine', vol: 0.12 }); tone(1568, 0.3, { type: 'sine', vol: 0.06 }); },
  holy_hit: () => { tone(1319, 0.2, { type: 'sine', vol: 0.09, to: 1760 }); noise(0.08, { vol: 0.06, type: 'highpass', f: 5000 }); },
  heal: () => { tone(523, 0.3, { type: 'sine', vol: 0.09, to: 784, a: 0.03 }); tone(1047, 0.35, { type: 'sine', vol: 0.04, at: 0.08 }); },
  renew: () => tone(660, 0.25, { type: 'sine', vol: 0.08, to: 880, a: 0.04 }),
  shield: () => { tone(300, 0.3, { type: 'triangle', vol: 0.12, to: 520 }); tone(600, 0.3, { type: 'sine', vol: 0.05, to: 1040, at: 0.04 }); },
  taunt: () => { tone(150, 0.22, { type: 'sawtooth', vol: 0.12, to: 105 }); noise(0.15, { vol: 0.08, type: 'lowpass', f: 700 }); },
  shout: () => { tone(110, 0.4, { type: 'sawtooth', vol: 0.12, to: 175 }); tone(165, 0.4, { type: 'sawtooth', vol: 0.06, to: 260 }); noise(0.25, { vol: 0.08, type: 'lowpass', f: 900 }); },
  aegis: () => { [220, 330, 440].forEach((f, i) => tone(f, 0.5, { type: 'triangle', vol: 0.07, at: i * 0.03 })); noise(0.3, { vol: 0.05, type: 'bandpass', f: 3000 }); },
  prayer: () => arp([523, 659, 784, 1047], 0.07, { type: 'sine', vol: 0.1, dur: 0.6 }),
  halo: () => { arp([659, 880, 1175, 1568], 0.06, { type: 'sine', vol: 0.11, dur: 0.8 }); noise(0.7, { vol: 0.05, type: 'highpass', f: 5000, at: 0.1 }); },
  meteor: () => noise(0.5, { vol: 0.14, type: 'bandpass', f: 2400, to: 300, q: 1 }),
  rez: () => { arp([392, 523, 659, 784, 1047], 0.1, { type: 'sine', vol: 0.11, dur: 0.6 }); noise(0.8, { vol: 0.04, type: 'highpass', f: 6000, at: 0.2 }); },
  // world
  gather: () => { noise(0.08, { vol: 0.1, type: 'bandpass', f: 3200, q: 2 }); noise(0.08, { vol: 0.1, type: 'bandpass', f: 2600, q: 2, at: 0.1 }); tone(880, 0.1, { type: 'triangle', vol: 0.06, at: 0.18 }); },
  potion: () => { tone(420, 0.09, { type: 'sine', vol: 0.12, to: 300 }); tone(380, 0.09, { type: 'sine', vol: 0.12, to: 260, at: 0.12 }); tone(880, 0.3, { type: 'sine', vol: 0.06, to: 1320, at: 0.26 }); },
  hearth_cast: () => { tone(1200, 0.9, { type: 'sine', vol: 0.05, to: 1800, a: 0.2 }); noise(1.0, { vol: 0.04, type: 'highpass', f: 5000, a: 0.3 }); },
  teleport: () => { noise(0.6, { vol: 0.16, type: 'bandpass', f: 300, to: 3000, q: 0.9 }); tone(440, 0.6, { type: 'sine', vol: 0.06, to: 1760 }); },
  zone: () => noise(0.5, { vol: 0.06, type: 'bandpass', f: 400, to: 1200, q: 0.7, a: 0.15 }),
  inn: () => { noise(0.12, { vol: 0.12, type: 'lowpass', f: 600 }); tone(196, 0.16, { type: 'triangle', vol: 0.08, at: 0.05 }); },
  hire: () => { tone(784, 0.1, { type: 'triangle', vol: 0.12 }); tone(1047, 0.2, { type: 'triangle', vol: 0.12, at: 0.09 }); },
  waystone: () => { tone(880, 0.35, { type: 'sine', vol: 0.1, to: 1320 }); noise(0.3, { vol: 0.05, type: 'highpass', f: 5000, at: 0.1 }); },
  // v0.17 Ranger & Con
  bow: () => { tone(220, 0.09, { type: 'triangle', vol: 0.12, to: 110 }); noise(0.08, { vol: 0.08, type: 'highpass', f: 3000, at: 0.02 }); },
  bark: () => { tone(320, 0.07, { type: 'square', vol: 0.06, to: 220 }); tone(300, 0.08, { type: 'square', vol: 0.05, to: 200, at: 0.11 }); },
  stealth: () => noise(0.35, { vol: 0.08, type: 'bandpass', f: 1800, to: 300, q: 0.8, a: 0.04 }),
  unstealth: () => noise(0.22, { vol: 0.07, type: 'bandpass', f: 400, to: 1600, q: 0.8 }),
  smoke: () => { noise(0.5, { vol: 0.12, type: 'lowpass', f: 900, to: 200 }); tone(90, 0.2, { type: 'sine', vol: 0.08, to: 50 }); },
  pickpocket: () => { tone(1568, 0.05, { type: 'triangle', vol: 0.07 }); tone(2093, 0.07, { type: 'triangle', vol: 0.06, at: 0.05 }); }
};
export const NAMES = Object.keys(R);

// Real sound files override the synth versions. Drop e.g. src/sfx/crit.mp3 (or .ogg/.wav) and rebuild —
// Vite finds them at build time, so there are no runtime lookups for files that don't exist.
const FOUND = import.meta.glob('./sfx/*.{mp3,ogg,wav}', { eager: true, query: '?url', import: 'default' });
export function init() {
  for (const path in FOUND) {
    const n = path.split('/').pop().replace(/\.(mp3|ogg|wav)$/, '');
    if (!R[n]) continue;
    const a = new Audio(); a.preload = 'auto'; a.src = FOUND[path];
    a.addEventListener('canplaythrough', () => { files[n] = a; }, { once: true });
  }
}

export function play(name, vol = 1) {
  if (muted || volume <= 0) return;
  const now = performance.now() / 1000;
  if (lastAt[name] && now - lastAt[name] < (GAP[name] || 0.03)) return;
  lastAt[name] = now;
  if (files[name]) { try { const a = files[name].cloneNode(); a.volume = Math.min(1, volume * vol); a.play().catch(() => {}); } catch (_) {} return; }
  const a = ctx(); if (!a || !R[name]) return;
  if (a.state === 'suspended') { a.resume().catch(() => {}); }
  try { R[name](); } catch (_) {}
}
