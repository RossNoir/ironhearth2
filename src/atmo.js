// v0.21 Atmosphere: a 24-minute day, a light map for lamps and fires, sun and cloud shadows, and per-zone weather.
// Everything here is visual only. main.js owns the clock (saved) and calls frame() -> addLight()/dropShadow() -> apply().
export const DAY_LEN = 1440;                         // seconds: 2 min dawn, 12 day, 2 dusk, 8 night
export const DAWN_END = 120 / 1440, DUSK_START = 840 / 1440, NIGHT_START = 960 / 1440;
export const START_CLOCK = DAY_LEN * 0.12;           // new characters wake to an early morning

const lerp = (a, b, t) => a + (b - a) * t;
const clamp01 = v => (v < 0 ? 0 : v > 1 ? 1 : v);
const mod = (a, n) => ((a % n) + n) % n;
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function kf(rows, f) {   // rows: [f, ...numbers or arrays]; linear between the two rows around f
  for (let i = 1; i < rows.length; i++) if (f <= rows[i][0]) {
    const a = rows[i - 1], b = rows[i], t = (f - a[0]) / (b[0] - a[0] || 1);
    return a.map((v, j) => (j === 0 ? f : Array.isArray(v) ? v.map((x, k) => lerp(x, b[j][k], t)) : lerp(v, b[j], t)));
  }
  return rows[rows.length - 1];
}
// [f, grade rgb, light strength, vignette, dusk sky]
const GRADE = [
  [0.000, [104, 114, 174], 0.85, 0.36, 0], [0.040, [244, 190, 174], 0.4, 0.16, 0.5], [DAWN_END, [255, 255, 255], 0, 0, 0],
  [DUSK_START, [255, 255, 255], 0, 0, 0], [0.625, [250, 184, 148], 0.55, 0.26, 1], [NIGHT_START, [84, 100, 164], 1, 0.42, 0],
  [0.960, [84, 100, 164], 1, 0.42, 0], [1.000, [104, 114, 174], 0.85, 0.36, 0],
];
// [f, skew, length, alpha]: long morning shadows west, short at noon, long east at dusk, a faint moon shadow at night.
// The swings between sun and moon happen while the shadow is nearly gone.
const SUN = [
  [0.000, 0.3, 0.2, 0.07], [0.018, -1.6, 0.3, 0.03], [0.045, -1.5, 0.36, 0.18], [DAWN_END, -1.1, 0.38, 0.24], [0.333, 0, 0.3, 0.26],
  [DUSK_START, 1.1, 0.38, 0.24], [0.625, 1.5, 0.32, 0.2], [0.655, 1.9, 0.3, 0.04], [NIGHT_START, 0.3, 0.2, 0.07], [1.000, 0.3, 0.2, 0.07],
];
export function phase(f) { return f < DAWN_END ? 'dawn' : f < DUSK_START ? 'day' : f < NIGHT_START ? 'dusk' : 'night'; }
export const PHASE_ICON = { dawn: '🌅', day: '☀️', dusk: '🌇', night: '🌙' };
export const PHASE_AT = { dawn: 0.02, day: 0.2, dusk: 0.6, night: 0.8 };   // dev jumps

// ---- weather (visual only). tint multiplies the frame; sun scales the sun shadows; clouds = drifting cloud shadows
export const WX = {
  clear:    { name: 'Clear', icon: '☀️', clouds: 1 },
  partly:   { name: 'Partly Cloudy', icon: '⛅', clouds: 2.2, sun: 0.9 },
  drizzle:  { name: 'Drizzle', icon: '🌦️', rain: 0.45, tint: [216, 222, 232], tintA: 0.8, sun: 0.5, clouds: 0.3 },
  showers:  { name: 'Showers', icon: '🌧️', rain: 0.8, tint: [200, 208, 222], tintA: 1, sun: 0.3 },
  rain:     { name: 'Rain', icon: '🌧️', rain: 1, tint: [190, 198, 214], tintA: 1, sun: 0.2 },
  overcast: { name: 'Overcast', icon: '☁️', tint: [196, 204, 218], tintA: 1, sun: 0.25 },
  mist:     { name: 'Morning Mist', icon: '🌫️', mist: 1, tint: [228, 232, 238], tintA: 0.6, sun: 0.55, morning: true },
  rivermist:{ name: 'River Mist', icon: '🌫️', mist: 0.9, band: 1, tint: [228, 232, 238], tintA: 0.5, sun: 0.6 },
  smog:     { name: 'Steam & Smog', icon: '🏭', steam: 1, haze: 0.12, hazeC: [150, 140, 122], tint: [214, 206, 190], tintA: 1, sun: 0.5 },
  grit:     { name: 'Grit Gusts', icon: '💨', grit: 1, haze: 0.08, hazeC: [190, 160, 120], tint: [230, 214, 190], tintA: 0.8, sun: 0.7, clouds: 0.4 },
  snow:     { name: 'Snow Flurries', icon: '🌨️', snow: 1, tint: [214, 224, 240], tintA: 0.8, sun: 0.4 },
  ash:      { name: 'Ash Fall', icon: '🌋', ash: 1, haze: 0.06, hazeC: [180, 174, 166], tint: [214, 210, 202], tintA: 0.8, sun: 0.5 },
  dust:     { name: 'Dust Haze', icon: '🟫', haze: 0.15, hazeC: [200, 180, 150], tint: [232, 216, 192], tintA: 0.8, sun: 0.6, clouds: 0.5 },
  fallow:   { name: 'Fallow Haze', icon: '☣️', fallow: 1, haze: 0.1, hazeC: [140, 196, 70], tint: [206, 228, 178], tintA: 0.8, sun: 0.6 },
};
const ZONES = {
  whispering_woods: [['clear', 3], ['partly', 3], ['drizzle', 2], ['mist', 4]],
  thornmere: [['clear', 3], ['partly', 3], ['showers', 2], ['rivermist', 2], ['overcast', 2]],
  ironhearth: [['clear', 2], ['partly', 3], ['rain', 2], ['smog', 2]],
  hearthgate: [['clear', 2], ['partly', 3], ['rain', 2], ['smog', 2]],
  anvil_reaches: [['clear', 3], ['partly', 2], ['grit', 2], ['snow', 2]],
  ashen_quarry: [['clear', 2], ['partly', 2], ['ash', 4], ['dust', 3], ['fallow', 3]],
  drowned_basin: [['overcast', 3], ['rivermist', 4], ['drizzle', 3], ['showers', 2], ['partly', 2]],
};
export const zoneWeathers = zone => (ZONES[zone] || []).map(r => r[0]);
const FADE = 20;
const wx = {};   // zone -> { from, to, t, next }
const isMorning = f => f < 0.22;
function pick(zone, f, avoid) {
  const rows = ZONES[zone].filter(([k]) => !(WX[k].morning && !isMorning(f)) && k !== avoid);
  let tot = 0; rows.forEach(r => { tot += r[1]; });
  let roll = Math.random() * tot;
  for (const [k, w] of rows) { roll -= w; if (roll <= 0) return k; }
  return 'clear';
}
export function updateWeather(zone, dt, f) {
  if (!ZONES[zone]) return;
  let s = wx[zone];
  if (!s) { const w = pick(zone, f); s = wx[zone] = { from: w, to: w, t: 1, next: 150 + Math.random() * 150 }; }
  if (s.t < 1) s.t = Math.min(1, s.t + dt / FADE);
  s.next -= dt;
  if (s.t >= 1 && (s.next <= 0 || (WX[s.to].morning && !isMorning(f)))) {
    const w = pick(zone, f, s.to); s.from = s.to; s.to = w; s.t = 0; s.next = 180 + Math.random() * 180;
  }
}
export function setWeather(zone, k) { if (!ZONES[zone] || !WX[k]) return; const s = wx[zone]; wx[zone] = { from: s ? s.to : k, to: k, t: s ? 0 : 1, next: 300 }; }
export function weatherOf(zone) { const s = wx[zone]; return s ? s.to : null; }

// ---- per-frame state
// v0.21.1 painterly days. Each zone keeps a colour grade all day (morning -> noon -> afternoon), a sun-side
// soft-light wash (warm toward the sun, cool away from it), a day vignette, and zone life (beams, motes, leaves, smoke, birds).
let MOOD = true; export function setMood(v) { MOOD = !!v; }
const DAYMOOD = {
  whispering_woods: { mul: [[200, 220, 192], [222, 236, 200], [244, 218, 168]], sun: '255, 206, 120', cool: '40, 80, 110', soft: 0.55, vig: 0.26, beams: 1, motes: 1, leaves: 1, birds: 1, smoke: 1 },
  thornmere: { mul: [[194, 220, 222], [220, 236, 218], [246, 220, 170]], sun: '255, 212, 140', cool: '30, 80, 110', soft: 0.55, vig: 0.24, motes: 0.7, birds: 1, smoke: 1, glints: 1, flies: 1 },
  anvil_reaches: { mul: [[194, 208, 236], [220, 226, 240], [242, 218, 192]], sun: '255, 230, 186', cool: '36, 56, 118', soft: 0.5, vig: 0.26, birds: 0.7, smoke: 1, drift: 1 },
  ashen_quarry: { mul: [[226, 208, 184], [234, 218, 194], [244, 202, 156]], sun: '255, 198, 126', cool: '74, 58, 50', soft: 0.55, vig: 0.3, smoke: 1, shimmer: 1, vultures: 1, ashmotes: 1 },
  drowned_basin: { mul: [[186, 206, 204], [206, 222, 214], [232, 214, 178]], sun: '240, 214, 160', cool: '30, 70, 80', soft: 0.6, vig: 0.3, motes: 0.5, birds: 0.6, smoke: 1, glints: 1, flies: 1 },
  ironhearth: { mul: [[184, 200, 226], [210, 214, 222], [238, 208, 176]], sun: '255, 186, 120', cool: '30, 50, 96', soft: 0.6, vig: 0.3, motes: 0.8, smoke: 1, birds: 0.7, beams: 0.55 },
  hearthgate: { mul: [[184, 200, 226], [210, 214, 222], [238, 208, 176]], sun: '255, 186, 120', cool: '30, 50, 96', soft: 0.6, vig: 0.3, motes: 0.8, smoke: 1, birds: 0.7, beams: 0.55 },
};
// v0.22.6: the painterly grade, stronger by default: each zone's tint pushed 1.5x further from its own grey (same brightness),
// a stronger warm/cool sun wash and a slightly heavier vignette
const GRADE_BOOST = 1.5, SOFT_BOOST = 1.3, VIG_ADD = 0.06;
for (const z of Object.values(DAYMOOD)) {
  z.mul = z.mul.map(m => { const avg = (m[0] + m[1] + m[2]) / 3; return m.map(c => Math.max(0, Math.min(255, avg + (c - avg) * GRADE_BOOST))); });
  z.soft = Math.min(0.85, z.soft * SOFT_BOOST); z.vig += VIG_ADD;
}
const F = { on: false, full: false, lit: false, shade: false };
const smokes = [], sparks = [];
// forge sparks: any time of day, Full only
export function addSparks(x, y) { if (!F.on || !F.full) return; const sx = x - F.camX, sy = y - F.camY; if (sx < -60 || sx > F.W + 60 || sy < -20 || sy > F.H + 120) return; sparks.push([sx, sy, x]); }
export function addSmoke(x, y) { if (!F.on || !F.full || !F.mood || !F.mood.smoke) return; const sx = x - F.camX, sy = y - F.camY; if (sx < -80 || sx > F.W + 80 || sy < -40 || sy > F.H + 260) return; smokes.push([sx, sy, x]); }
const lights = [];
export const frameOn = () => F.on;
export const shadeOn = () => F.shade;
const NUM = ['rain', 'mist', 'band', 'steam', 'grit', 'snow', 'ash', 'fallow', 'haze', 'tintA'];

// v0.22.3: rivers run any which way now, so river effects ask the zone grid where the water is.
// Returns screen points over water, anchored to a world lattice of `step` px (jittered, so it doesn't read as a grid).
function waterPts(step, seed, margin) {
  const out = [], iw = F.isWater; if (!iw) return out;
  const x0 = Math.floor((F.camX - margin) / step), x1 = Math.ceil((F.camX + F.W + margin) / step);
  const y0 = Math.floor((F.camY - margin) / step), y1 = Math.ceil((F.camY + F.H + margin) / step);
  for (let gy = y0; gy <= y1; gy++) for (let gx = x0; gx <= x1; gx++) {
    const k = Math.abs(gx * 73856 + gy * 19349 + seed), wx = (gx + rnd(k)) * step, wy = (gy + rnd(k + 7)) * step;
    if (iw(wx, wy)) out.push([wx - F.camX, wy - F.camY, k]);
  }
  return out;
}

export function frame(o) {
  // o: { active, mode, f, zone, t, camX, camY, W, H, mapW, mapH, pit, heights, bandY, bandH, isWater(x, y) }
  lights.length = 0; smokes.length = 0; sparks.length = 0;
  F.on = !!o.active && o.mode !== 'off';
  if (!F.on) { F.shade = F.lit = false; return F; }
  F.full = o.mode === 'full'; F.t = o.t; F.camX = o.camX; F.camY = o.camY; F.W = o.W; F.H = o.H; F.mapW = o.mapW; F.mapH = o.mapH; F.zone = o.zone; F.bandY = o.bandY; F.bandH = o.bandH || 0; F.isWater = o.isWater || null; F.pit = o.pit ?? 1; F.heights = o.heights ?? 1;
  const g = kf(GRADE, o.f), s = kf(SUN, o.f);
  // weather blend (from -> to over FADE seconds)
  const st = wx[o.zone], A = WX[st ? st.from : 'clear'], B = WX[st ? st.to : 'clear'], bt = st ? st.t : 1;
  const w = F.w || (F.w = {});
  for (const k of NUM) w[k] = lerp(A[k] || 0, B[k] || 0, bt);
  w.sun = lerp(A.sun ?? 1, B.sun ?? 1, bt); w.clouds = lerp(A.clouds || 0, B.clouds || 0, bt);
  F.sunny = clamp01((w.sun - 0.35) / 0.55);   // v0.22.6: 1 clear or partly cloudy, ~0 in showers, rain and overcast
  const ta = A.tint ? 1 : 0, tb = B.tint ? 1 : 0, tA = A.tint || [255, 255, 255], tB = B.tint || [255, 255, 255];
  const tint = [0, 1, 2].map(i => lerp(lerp(255, tA[i], (A.tintA || 0) * ta), lerp(255, tB[i], (B.tintA || 0) * tb), bt));
  const hA = A.hazeC || [0, 0, 0], hB = B.hazeC || [0, 0, 0], ha = A.haze || 0, hb = B.haze || 0;
  w.hazeC = [0, 1, 2].map(i => (ha + hb ? (hA[i] * ha * (1 - bt) + hB[i] * hb * bt) / (ha * (1 - bt) + hb * bt || 1) : 0));
  w.fallow *= o.pit ?? 1; w.snow *= o.heights ?? 1;
  w.fireflies = o.zone === 'whispering_woods' && o.f > DUSK_START ? clamp01(g[2] * 1.2) * (1 - clamp01(w.rain * 2)) : 0;
  const dim = 1 - Math.min(...tint) / 255;   // how grey the weather made the sky
  F.grade = g[1].map((c, i) => (c * tint[i]) / 255);
  F.k = Math.max(g[2], Math.min(0.35, dim * 1.6)); F.vig = g[3]; F.top = g[4];
  F.sun = { skew: s[1], sy: s[2], a: s[3] * w.sun };
  F.day = 1 - clamp01(g[2] * 1.4);   // 1 in full daylight, 0 from mid-dusk to dawn
  F.lit = F.k > 0.02;
  F.shade = F.sun.a > 0.012;
  // painterly day: zone grade through the day, faded out toward dawn and dusk
  const dm = MOOD ? DAYMOOD[o.zone] : null; F.mood = dm; F.dm = 0;
  if (dm) {
    const u = clamp01((o.f - DAWN_END) / (DUSK_START - DAWN_END)), d = F.day * (1 - clamp01(dim * 1.4) * 0.6);
    const mul = kf([[0, dm.mul[0]], [0.5, dm.mul[1]], [1, dm.mul[2]]], u)[1];
    F.grade = F.grade.map((c, i) => c * lerp(255, mul[i], d) / 255); F.vig = Math.max(F.vig, dm.vig * d); F.dm = d; F.u = u;
  }
  F.white = F.grade.every(c => c > 253.5) && F.vig < 0.01 && !F.lit;
  return F;
}
// fire lights flicker; r is the reach in world pixels; c is "r, g, b"
export function addLight(x, y, r, c, s = 1, fire = false) {
  if (!F.lit) return;
  const sx = x - F.camX, sy = y - F.camY; if (sx < -r || sx > F.W + r || sy < -r || sy > F.H + r) return;
  if (fire) { const q = Math.sin(F.t * 9 + x * 0.7) * 0.5 + Math.sin(F.t * 13.7 + y) * 0.5; s *= 0.9 + q * 0.1; r *= 0.97 + q * 0.03; }
  lights.push({ x: sx, y: sy, r, c, s });
}
export const lightCount = () => lights.length;

// ---- shadows: a black silhouette of the sprite, flattened and sheared onto the ground below its base
const sils = new Map();
function sil(img) {
  let c = sils.get(img); if (c) return c;
  c = mk(img.naturalWidth || img.width, img.naturalHeight || img.height);
  const x = c.getContext('2d'); x.drawImage(img, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height);
  sils.set(img, c); return c;
}
export function dropShadow(ctx, img, x, base, w, h) {
  if (!F.shade || !img) return;
  const s = F.sun, ga = ctx.globalAlpha;
  ctx.save(); ctx.globalAlpha = s.a * ga; ctx.transform(1, 0, -s.skew, -s.sy, x + s.skew * h, base + s.sy * h); ctx.drawImage(sil(img), 0, 0, w, h); ctx.restore();
}

// ---- sprites made once
const glows = new Map();
function glow(c) {
  let g = glows.get(c); if (g) return g;
  g = mk(64, 64); const x = g.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, `rgba(${c}, 0.85)`); gr.addColorStop(0.5, `rgba(${c}, 0.35)`); gr.addColorStop(1, `rgba(${c}, 0)`);
  x.fillStyle = gr; x.fillRect(0, 0, 64, 64); glows.set(c, g); return g;
}
// a soft pool of light on the ground round a fire or a shrine, day or night; fire = true makes it flicker
export function groundGlow(ctx, x, y, r, c, a = 0.6, fire = false, t = 0) {
  if (fire) { const q = Math.sin(t * 9 + x * 0.7) * 0.5 + Math.sin(t * 13.7 + y) * 0.5; a *= 0.88 + q * 0.12; r *= 0.97 + q * 0.03; }
  const ga = ctx.globalAlpha, op = ctx.globalCompositeOperation, sm = ctx.imageSmoothingEnabled;
  ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = ga * a; ctx.imageSmoothingEnabled = true;
  ctx.drawImage(glow(c), x - r, y - r * 0.68, r * 2, r * 1.36);
  ctx.globalCompositeOperation = op; ctx.globalAlpha = ga; ctx.imageSmoothingEnabled = sm;
}
let beamC = null, heatImg = null;
function heat() {   // a tile of wavy light and dark ripples for the heat shimmer
  if (heatImg) return heatImg;
  const c = mk(256, 128), x = c.getContext('2d');
  for (let r = 0; r < 8; r++) for (let px = 0; px < 256; px++) {
    const y = r * 16 + 8 + Math.sin((px / 256) * Math.PI * 2 * 3 + r * 1.7) * 3;
    x.fillStyle = 'rgba(255, 236, 200, 0.55)'; x.fillRect(px, y, 1, 2); x.fillStyle = 'rgba(40, 24, 10, 0.4)'; x.fillRect(px, y + 3, 1, 2);
  }
  return (heatImg = c);
}
function beam(c) {   // a soft vertical shaft of light, brightest near the top
  if (beamC && beamC.c === c) return beamC.img;
  const img = mk(64, 256), x = img.getContext('2d');
  for (let i = 0; i < 64; i++) { const a = Math.exp(-Math.pow((i - 32) / 14, 2)); const gr = x.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, `rgba(${c}, ${a})`); gr.addColorStop(0.6, `rgba(${c}, ${a * 0.45})`); gr.addColorStop(1, `rgba(${c}, 0)`); x.fillStyle = gr; x.fillRect(i, 0, 1, 256); }
  beamC = { c, img }; return img;
}
let smokeImg = null;
function smokeBlob() { if (smokeImg) return smokeImg; const c = mk(64, 64), x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(206, 202, 198, 0.95)'); gr.addColorStop(0.6, 'rgba(196, 192, 190, 0.45)'); gr.addColorStop(1, 'rgba(190, 186, 184, 0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return (smokeImg = c); }
let soft = null;   // a soft dark blob for cloud shadows / a soft white blob for mist (white, tinted by alpha)
function softBlob(dark) {
  if (!soft) soft = {};
  const k = dark ? 'd' : 'w'; if (soft[k]) return soft[k];
  const c = mk(128, 128), x = c.getContext('2d'), gr = x.createRadialGradient(64, 64, 0, 64, 64, 64), col = dark ? '10, 16, 30' : '226, 232, 240';
  gr.addColorStop(0, `rgba(${col}, 1)`); gr.addColorStop(0.55, `rgba(${col}, 0.55)`); gr.addColorStop(1, `rgba(${col}, 0)`);
  x.fillStyle = gr; x.fillRect(0, 0, 128, 128); return (soft[k] = c);
}
let L = null, lx = null, vig = null;
function lightCanvas(W, H) {
  const lw = Math.ceil(W / 4), lh = Math.ceil(H / 4);
  if (!L || L.width !== lw || L.height !== lh) {
    L = mk(lw, lh); lx = L.getContext('2d');
    vig = mk(lw, lh); const v = vig.getContext('2d'), gr = v.createRadialGradient(lw / 2, lh / 2, lh * 0.35, lw / 2, lh / 2, lw * 0.7);
    gr.addColorStop(0, 'rgba(0, 0, 14, 0)'); gr.addColorStop(1, 'rgba(0, 0, 14, 1)'); v.fillStyle = gr; v.fillRect(0, 0, lw, lh);
  }
  return L;
}
const R = n => { const a = []; let s = 9301; for (let i = 0; i < n; i++) { s = (s * 16807) % 2147483647; a.push((s % 10000) / 10000); } return a; };
const RND = R(1600);
const rnd = i => RND[i % RND.length];
const cloudField = new Map();
function clouds(mapW, mapH) {
  const key = mapW + 'x' + mapH; let c = cloudField.get(key); if (c) return c;
  c = []; let i = 0;
  for (let y = 200; y < mapH + 400; y += 900) for (let x = 0; x < mapW + 1200; x += 1100) { c.push([x + rnd(i) * 500, y + rnd(i + 1) * 500, 0.8 + rnd(i + 2) * 0.5]); i += 3; }
  cloudField.set(key, c); return c;
}

// v0.22.6: weather particles (mist banks, steam, rain, grit, snow, ash) are drawn after the night grade, straight onto the
// frame, so they never get crushed to nothing in the dark: moonlit at night (cooler, a little dimmer) instead.
function drawWeather(ctx, W, H, camX, camY, t, w) {
  const k = F.k, nf = 1 - 0.3 * k, mix = (a, b) => a.map((c, i) => Math.round(c + (b[i] - c) * k)).join(', ');
  if (w.mist > 0.01) {   // drifting banks (over the water in Thornmere, everywhere in the Woods)
    const onWater = F.isWater && w.band > 0.01, blob = softBlob(false), band = !onWater && F.bandY != null && w.band > 0.01 ? F.bandY - camY : null, ma = 1 - 0.45 * k;
    ctx.globalAlpha = 0.42 * w.mist * ma;
    if (onWater) waterPts(200, 3100, 260).forEach(([x, y, q]) => { ctx.globalAlpha = 0.5 * w.mist * ma; ctx.drawImage(blob, x - 260 + mod(t * (9 + (q % 4) * 3), 120) - 60, y - 75, 520, 150); });
    else for (let i = 0; i < 12; i++) {
      const span = W + 700, fx = mod(i * 271 + t * (9 + (i % 4) * 3) - camX * 1, span) - 350;
      const fy = band != null ? band + Math.sin(i * 1.7 + t * 0.3) * 40 - 30 + (i % 3) * 30 : mod(i * 157 - camY, H + 300) - 150 + Math.sin(i + t * 0.2) * 30;
      if (band != null && (fy < -150 || fy > H + 150)) continue;
      ctx.drawImage(blob, fx - 260, fy - 75, 520, 150);
    }
    ctx.globalAlpha = 1;
  }
  if (w.steam > 0.01) {   // steam & smog: puffs drifting up out of the streets
    const blob = softBlob(false);
    for (let i = 0; i < 16; i++) {
      const life = mod(t * 0.07 + rnd(i), 1), px = mod(rnd(i + 40) * 3000 - camX + Math.sin(t * 0.4 + i) * 20, W + 200) - 100, py = mod(rnd(i + 80) * 2000 - camY, H + 200) - 100 - life * 160, sz = 40 + life * 90;
      ctx.globalAlpha = 0.22 * w.steam * Math.sin(life * Math.PI) * (1 - 0.4 * k); ctx.drawImage(blob, px - sz, py - sz * 0.7, sz * 2, sz * 1.4);
    }
    ctx.globalAlpha = 1;
  }
  if (w.rain > 0.01) {   // streaks and splash rings
    const n = Math.round(260 * Math.min(1, w.rain + 0.15));
    ctx.strokeStyle = `rgba(${mix([200, 214, 236], [158, 182, 228])}, ${0.5 * Math.min(1, w.rain + 0.2) * (1 - 0.2 * k)})`; ctx.lineWidth = 1; ctx.beginPath();
    for (let i = 0; i < n; i++) { const v = 0.8 + rnd(i + 200) * 0.5, y = mod(rnd(i + 600) * H + t * 620 * v - camY, H + 40) - 20, x = mod(rnd(i) * W - t * 140 * v - camX, W); ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 15); }
    ctx.stroke();
    ctx.strokeStyle = `rgba(${mix([210, 222, 240], [158, 182, 228])}, ${0.3 * w.rain * (1 - 0.2 * k)})`; ctx.beginPath();
    for (let i = 0; i < Math.round(60 * w.rain); i++) { const ph = mod(t * 1.7 + i * 0.137, 1), cyc = Math.floor(t * 1.7 + i * 0.137), sx = mod(i * 397.3 + cyc * 131 - camX, W), sy = mod(i * 211.7 + cyc * 97 - camY, H), rx = 2 + ph * 7;
      ctx.moveTo(sx + rx, sy); ctx.ellipse(sx, sy, rx, 1 + ph * 3, 0, 0, Math.PI * 2); }
    ctx.stroke();
  }
  if (w.grit > 0.01) {   // fast low streaks in gusts
    const gust = 0.35 + 0.65 * Math.pow(Math.sin(t * 0.45) * 0.5 + 0.5, 2);
    ctx.strokeStyle = `rgba(206, 178, 136, ${0.45 * w.grit * gust * nf})`; ctx.lineWidth = 1; ctx.beginPath();
    for (let i = 0; i < 110; i++) { const v = 0.7 + rnd(i + 300) * 0.6, x = mod(rnd(i + 900) * W + t * 520 * v - camX, W + 60) - 30, y = mod(rnd(i + 1000) * H + Math.sin(t * 2 + i) * 6 - camY, H); ctx.moveTo(x, y); ctx.lineTo(x - 14 - 10 * gust, y + 2); }
    ctx.stroke();
  }
  const flakes = (amt, n, col, speed, sway, drift) => {   // snow, ash: small flakes drifting down
    ctx.fillStyle = col; ctx.globalAlpha = nf;
    for (let i = 0; i < Math.round(n * amt); i++) { const v = 0.5 + rnd(i + 400) * 0.6, y = mod(rnd(i + 1200) * H + t * speed * v - camY, H + 20) - 10, x = mod(rnd(i + 1300) * W + Math.sin(t * 0.8 + i) * sway + t * drift - camX, W); ctx.fillRect(x, y, i % 3 ? 2 : 3, i % 3 ? 2 : 3); }
    ctx.globalAlpha = 1;
  };
  if (w.snow > 0.01) flakes(w.snow, 170, `rgba(${mix([240, 246, 255], [200, 216, 246])}, 0.85)`, 60, 22, -10);
  if (w.ash > 0.01) flakes(w.ash, 160, 'rgba(210, 205, 196, 0.7)', 36, 18, 12);
  else if (F.mood && F.mood.ashmotes && F.dm > 0.02) flakes(0.3 * F.dm, 160, 'rgba(214, 206, 192, 0.6)', 18, 26, 8);   // a little ash always on the wind
}

// ---- the screen-space pass: after the world, before names, bars and effects
export function apply(ctx) {
  if (!F.on) return;
  const { W, H, camX, camY, t, w } = F;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  if (F.full) {
    // drifting cloud shadows (world space, wind east), daylight only
    const ca = Math.min(0.34, 0.16 * w.clouds) * F.day * (F.sun.a / 0.26), csc = 1 + Math.max(0, w.clouds - 1) * 0.35;
    if (ca > 0.01) {
      const blob = softBlob(true), span = F.mapW + 1200;
      ctx.globalAlpha = ca;
      for (const [x0, y0, sc] of clouds(F.mapW, F.mapH)) {
        const x = mod(x0 + t * 22, span) - 600 - camX, y = y0 - camY; if (x < -520 || x > W + 520 || y < -400 || y > H + 400) continue;
        for (const [dx, dy, r] of [[0, 0, 210], [150, 40, 160], [-140, 30, 150], [60, -70, 140]]) { const rr = r * sc * csc; ctx.drawImage(blob, x + dx * sc - rr, y + dy * sc - rr * 0.62, rr * 2, rr * 1.24); }
      }
      ctx.globalAlpha = 1;
    }
    const dm = F.mood, d = F.dm;
    if (dm && d > 0.02) {
      if (dm.smoke && smokes.length) {   // chimney smoke drifting east with the wind
        const sb = smokeBlob();
        for (const [sx, sy, wx0] of smokes) for (let j = 0; j < 7; j++) {
          const life = mod(t * 0.16 + j / 7 + wx0 * 0.013, 1), sz = 7 + life * 34;
          ctx.globalAlpha = 0.7 * Math.sin(life * Math.PI) * (1 - life * 0.35) * Math.max(0.4, d);
          ctx.drawImage(sb, sx + life * 38 + Math.sin(t + j) * 3 - sz, sy - life * 110 - sz, sz * 2, sz * 2);
        }
        ctx.globalAlpha = 1;
      }
      if (dm.leaves) {   // leaves tumbling down through the canopy
        const cols = ['#d9a441', '#9cbf4a', '#c46a2e', '#b9c95a'];
        for (let i = 0; i < 22; i++) {
          const v = 0.6 + rnd(i + 700) * 0.6, y = mod(rnd(i + 710) * H + t * 34 * v - camY, H + 30) - 15, x = mod(rnd(i + 720) * W + Math.sin(t * 1.1 * v + i) * 26 + t * 14 - camX, W + 20) - 10, a = t * 3 * v + i;
          ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(1, Math.abs(Math.cos(a * 0.7)) + 0.25); ctx.globalAlpha = 0.9 * d; ctx.fillStyle = cols[i % 4]; ctx.fillRect(-3, -2, 6, 4); ctx.restore();
        }
      }
      if (dm.birds) {   // a small flock's shadows crossing now and then
        const per = 26, cyc = Math.floor(t / per), ph = (t % per) / 9;
        if (ph < 1) {
          const sd = rnd(cyc * 7 + 3), y0 = H * (0.15 + sd * 0.6), dir = sd > 0.5 ? 1 : -1, x0 = dir > 0 ? -80 + ph * (W + 160) : W + 80 - ph * (W + 160);
          ctx.strokeStyle = `rgba(10, 18, 30, ${0.32 * d * dm.birds})`; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath();
          for (let b = 0; b < 5; b++) {
            const bx = x0 - dir * (b === 0 ? 0 : 26 * Math.ceil(b / 2)), by = y0 + (b === 0 ? 0 : (b % 2 ? -1 : 1) * 18 * Math.ceil(b / 2)) + ph * 40, fl = Math.sin(t * 11 + b) * 5;
            ctx.moveTo(bx - 9, by - fl); ctx.lineTo(bx, by); ctx.lineTo(bx + 9, by - fl);
          }
          ctx.stroke(); ctx.lineCap = 'butt';
        }
      }
    }
    if (dm && d > 0.02) {
      if (dm.shimmer && F.pit > 0.5) {   // heat over the pit at midday: wavy bright/dark ripples rising (cheap: no pixel copies)
        const amt = (F.pit - 0.5) * 2 * d * Math.sin(Math.PI * clamp01(F.u));
        if (amt > 0.1) {
          const img = heat(), off = mod(t * 26, 128), y0 = Math.round(H * 0.2);
          ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = 0.5 * amt;
          for (let y = y0 - off; y < H; y += 128) for (let x = -mod(camX * 0.5, 256) + Math.sin(t * 0.8 + y) * 6; x < W; x += 256) ctx.drawImage(img, x, y);
          ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
        }
      }
      if (dm.flies && F.isWater) {   // dragonflies darting over the water and the banks beside it
        waterPts(300, 1800, 120).forEach(([hx, hy, k], i) => {
          const x = hx + Math.sin(t * 0.8 + k) * 50 + Math.sign(Math.sin(t * 2.3 + k * 3)) * 16, y = hy + Math.cos(t * 1.1 + k) * 24 - 10;
          ctx.globalAlpha = d; ctx.fillStyle = k % 2 ? '#2dd4bf' : '#60a5fa'; ctx.fillRect(x - 3, y, 7, 2);
          ctx.globalAlpha = 0.55 * d * (Math.sin(t * 40 + k) * 0.5 + 0.5); ctx.fillStyle = '#e0f2fe'; ctx.fillRect(x - 2, y - 3, 2, 3); ctx.fillRect(x + 1, y - 3, 2, 3);
        });
        ctx.globalAlpha = 1;
      } else if (dm.flies && F.bandY != null) {   // dragonflies darting over the river and the fields beside it
        const by = F.bandY - camY;
        if (by > -200 && by < H + 200) for (let i = 0; i < 7; i++) {
          const hx = mod(rnd(i + 1800) * 2600 - camX, W + 100) - 50, hy = by + (rnd(i + 1810) - 0.5) * 220;
          const x = hx + Math.sin(t * 0.8 + i) * 50 + Math.sign(Math.sin(t * 2.3 + i * 3)) * 16, y = hy + Math.cos(t * 1.1 + i) * 24;
          ctx.globalAlpha = d; ctx.fillStyle = i % 2 ? '#2dd4bf' : '#60a5fa'; ctx.fillRect(x - 3, y, 7, 2);
          ctx.globalAlpha = 0.55 * d * (Math.sin(t * 40 + i) * 0.5 + 0.5); ctx.fillStyle = '#e0f2fe'; ctx.fillRect(x - 2, y - 3, 2, 3); ctx.fillRect(x + 1, y - 3, 2, 3);
        }
        ctx.globalAlpha = 1;
      }
      if (dm.drift && F.heights > 0.4) {   // spindrift off the peaks: thin wisps of snow racing east
        const blob = softBlob(false), a = (F.heights - 0.4) / 0.6;
        for (let i = 0; i < 9; i++) {
          const sp = 160 + rnd(i + 1900) * 120, x = mod(rnd(i + 1910) * 3000 + t * sp - camX, W + 700) - 350, y = mod(rnd(i + 1920) * 1600 - camY * 0.9, H + 100) - 50 + Math.sin(t * 0.7 + i) * 12;
          ctx.globalAlpha = 0.4 * a * d * (Math.sin(t * 0.5 + i * 2) * 0.4 + 0.6); ctx.drawImage(blob, x - 170, y - 12, 340, 24);
        }
        ctx.globalAlpha = 1;
      }
      if (dm.vultures) {   // vulture shadows circling over the quarry
        ctx.strokeStyle = `rgba(16, 12, 10, ${0.3 * d})`; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath();
        for (let i = 0; i < 3; i++) {
          const cx = mod(rnd(i + 2000) * 2400 + t * 5 - camX * 0.92, W + 400) - 200, cy = mod(rnd(i + 2010) * 1600 - camY * 0.92, H + 300) - 150, a = t * (0.35 + i * 0.07) + i * 2.1, r = 90 + i * 30;
          const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.6, h = a + Math.PI / 2, wx = Math.cos(h + Math.PI / 2) * 16, wy = Math.sin(h + Math.PI / 2) * 16, fl = Math.sin(t * 3 + i) * 2;
          ctx.moveTo(x - wx, y - wy + fl); ctx.lineTo(x + Math.cos(h) * 4, y + Math.sin(h) * 4); ctx.lineTo(x + wx, y + wy + fl);
        }
        ctx.stroke(); ctx.lineCap = 'butt';
      }
    }
    // haze (smog, grit, dust, ash, Fallow)
    if (w.haze > 0.005) { ctx.fillStyle = `rgba(${w.hazeC.map(Math.round)}, ${w.haze})`; ctx.fillRect(0, 0, W, H); }
    // the weather's washes tint the scene, so they go under the grade; the particles go over it (drawWeather, below)
    if (w.mist > 0.01) { const thin = F.isWater && w.band > 0.01 || (F.bandY != null && w.band > 0.01); ctx.fillStyle = `rgba(214, 222, 234, ${0.13 * w.mist * (thin ? 0.6 : 1)})`; ctx.fillRect(0, 0, W, H); }
    if (w.rain > 0.01) { ctx.fillStyle = `rgba(60, 72, 96, ${0.08 * w.rain})`; ctx.fillRect(0, 0, W, H); }
  }
  // the grade and light map: multiply the frame by a quarter-resolution light canvas
  if (!F.white) {
    const LC = lightCanvas(W, H), lw = LC.width, lh = LC.height;
    lx.globalCompositeOperation = 'source-over'; lx.globalAlpha = 1;
    lx.fillStyle = `rgb(${F.grade.map(Math.round)})`; lx.fillRect(0, 0, lw, lh);
    if (F.top > 0.01) { const gr = lx.createLinearGradient(0, 0, 0, lh); gr.addColorStop(0, `rgba(130, 110, 170, ${0.22 * F.top})`); gr.addColorStop(1, 'rgba(130, 110, 170, 0)'); lx.fillStyle = gr; lx.fillRect(0, 0, lw, lh); }
    if (F.lit) {
      lx.globalCompositeOperation = 'lighter';
      for (const l of lights) { lx.globalAlpha = Math.min(1, F.k * l.s); const r = l.r / 4; lx.drawImage(glow(l.c), l.x / 4 - r, l.y / 4 - r, r * 2, r * 2); }
      lx.globalCompositeOperation = 'source-over';
    }
    if (F.vig > 0.01) { lx.globalAlpha = F.vig; lx.drawImage(vig, 0, 0); lx.globalAlpha = 1; }
    ctx.globalCompositeOperation = 'multiply'; ctx.imageSmoothingEnabled = true;
    ctx.drawImage(LC, 0, 0, lw, lh, 0, 0, lw * 4, lh * 4);
    ctx.imageSmoothingEnabled = false;
    if (F.lit) {   // a little bloom on the flames and lamps
      ctx.globalCompositeOperation = 'lighter';
      for (const l of lights) { ctx.globalAlpha = Math.min(1, 0.19 * F.k * l.s); const r = l.r * 0.45; ctx.drawImage(glow(l.c), l.x - r, l.y - r, r * 2, r * 2); }
    }
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  }
  if (F.mood && F.dm > 0.02) {
    const dm = F.mood, d = F.dm, sx = W / 2 - F.sun.skew * W * 0.45;
    // soft-light wash: warm toward the sun (north, swinging east to west through the day), cool away from it
    const gr = ctx.createRadialGradient(sx, -H * 0.35, H * 0.2, sx, -H * 0.35, Math.max(W, H) * 1.35);
    gr.addColorStop(0, `rgba(${dm.sun}, 1)`); gr.addColorStop(0.45, `rgba(${dm.sun}, 0.5)`); gr.addColorStop(1, `rgba(${dm.cool}, 0.9)`);
    ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = dm.soft * d * (0.45 + 0.55 * F.sunny); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    if (F.full && dm.beams && F.sunny > 0.02) {   // light shafts slanting through the canopy, leaning with the sun (not under cloud)
      const img = beam(dm.sun), ang = -Math.max(-0.7, Math.min(0.7, Math.atan(F.sun.skew / (1 + F.sun.sy)))), run = Math.tan(-ang) * H;   // v0.27.11 down the same line the shadows fall
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 7; i++) {
        const span = W + 500, bx = mod(rnd(i + 800) * 2600 - camX * 0.85, span) - 250, bw = 60 + rnd(i + 810) * 90, br = Math.sin(t * 0.25 + i * 1.9) * 0.5 + 0.5;
        ctx.save(); ctx.translate(bx - run / 2, -30); ctx.rotate(ang); ctx.globalAlpha = (0.1 + 0.12 * br) * d * dm.beams * F.sunny; ctx.drawImage(img, -bw / 2, 0, bw, H * 1.45); ctx.restore();
      }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    }
  }
  if (F.full) drawWeather(ctx, W, H, camX, camY, t, w);
  if (F.full) {
    if (F.mood && F.dm > 0.02 && F.mood.motes) {   // dust and pollen drifting in the sun
      const g = glow(F.mood.sun), n = Math.round(46 * F.mood.motes); ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < n; i++) {
        const x = mod(rnd(i + 1600) * 2400 + Math.sin(t * 0.21 + i) * 50 + t * 6 - camX, W + 40) - 20, y = mod(rnd(i + 1700) * 1800 + Math.cos(t * 0.17 + i * 1.3) * 40 - t * 4 - camY, H + 40) - 20;
        const tw = Math.sin(t * 0.9 + i * 2.3) * 0.5 + 0.5; ctx.globalAlpha = (0.25 + 0.5 * tw) * F.dm * F.sunny; ctx.drawImage(g, x - 4, y - 4, 8, 8);
      }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    }
    if (F.mood && F.mood.glints && F.dm * F.sunny > 0.02 && F.isWater) {   // sun glinting on the water, wherever it runs
      const g = glow('255, 246, 214'); ctx.globalCompositeOperation = 'lighter';
      for (const [x0, y0, k] of waterPts(44, 2100, 0)) {
        const tw = Math.pow(Math.max(0, Math.sin(t * (1.5 + rnd(k + 1) * 2) + k * 0.37)), 6); if (tw < 0.05) continue;
        const x = x0 + Math.sin(t * 0.3 + k) * 6, y = y0;
        ctx.globalAlpha = tw * F.dm * F.sunny; ctx.drawImage(g, x - 9, y - 5, 18, 10); ctx.fillStyle = '#fffbe6'; ctx.fillRect(x - 3, y, 7, 1); ctx.fillRect(x, y - 2, 1, 5);
      }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    } else if (F.mood && F.mood.glints && F.dm * F.sunny > 0.02 && F.bandY != null) {   // sun glinting on the river
      const top = F.bandY - F.bandH / 2 - camY, g = glow('255, 246, 214'); ctx.globalCompositeOperation = 'lighter';
      if (top > -F.bandH && top < H) for (let i = 0; i < 90; i++) {
        const tw = Math.pow(Math.max(0, Math.sin(t * (1.5 + rnd(i + 2100) * 2) + i * 4.7)), 6); if (tw < 0.05) continue;
        const x = mod(rnd(i + 2110) * 4000 + t * 10 - camX, W + 20) - 10, y = top + 6 + rnd(i + 2120) * (F.bandH - 12);
        ctx.globalAlpha = tw * F.dm * F.sunny; ctx.drawImage(g, x - 9, y - 5, 18, 10); ctx.fillStyle = '#fffbe6'; ctx.fillRect(x - 3, y, 7, 1); ctx.fillRect(x, y - 2, 1, 5);
      }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    }
    if (sparks.length) {   // forge sparks: arcs that rise, fall and wink out
      const g = glow('255, 170, 70'); ctx.globalCompositeOperation = 'lighter';
      for (const [sx, sy, wx0] of sparks) for (let j = 0; j < 9; j++) {
        const life = mod(t * 0.9 + j / 9 + wx0 * 0.017, 1), vx = (rnd(j + Math.round(wx0)) - 0.5) * 60, vy = -70 - rnd(j + 30) * 50;
        const x = sx + vx * life, y = sy + vy * life + 120 * life * life; ctx.globalAlpha = 1 - life;
        ctx.drawImage(g, x - 4, y - 4, 8, 8); ctx.fillStyle = '#ffe4a0'; ctx.fillRect(x - 1, y - 1, 2, 2);
      }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    }
    // glowing motes over the grade: fireflies in the Woods at dusk and night, Fallow spores over the Quarry pit
    const motes = (amt, n, c, sz, rise) => {
      ctx.globalCompositeOperation = 'lighter'; const g = glow(c);
      for (let i = 0; i < Math.round(n * amt); i++) {
        const blink = Math.sin(t * (1.3 + rnd(i + 500)) + i * 2.1) * 0.5 + 0.5; if (blink < 0.15) continue;
        const x = mod(rnd(i + 1400) * 2400 + Math.sin(t * 0.37 + i) * 40 - camX, W + 80) - 40, y = mod(rnd(i + 1500) * 1800 + Math.cos(t * 0.29 + i * 1.3) * 30 - t * rise * (0.6 + rnd(i)) - camY, H + 80) - 40;
        ctx.globalAlpha = blink * amt; ctx.drawImage(g, x - sz, y - sz, sz * 2, sz * 2); ctx.globalAlpha = Math.min(1, blink * amt * 1.2); ctx.fillStyle = `rgb(${c})`; ctx.fillRect(x - 1, y - 1, 2, 2);
      }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    };
    if (w.fireflies > 0.01) motes(w.fireflies, 34, '214, 240, 120', 9, 0);
    if (w.fallow > 0.01) motes(w.fallow, 30, '166, 220, 90', 7, 14);
  }
  ctx.restore();
}
