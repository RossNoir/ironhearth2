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
  [0.000, [112, 118, 166], 0.85, 0.34, 0], [0.040, [238, 196, 182], 0.4, 0.14, 0.5], [DAWN_END, [255, 255, 255], 0, 0, 0],
  [DUSK_START, [255, 255, 255], 0, 0, 0], [0.625, [244, 196, 168], 0.55, 0.22, 1], [NIGHT_START, [92, 104, 152], 1, 0.4, 0],
  [0.960, [92, 104, 152], 1, 0.4, 0], [1.000, [112, 118, 166], 0.85, 0.34, 0],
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
  whispering_woods: [['clear', 5], ['drizzle', 2], ['mist', 4]],
  thornmere: [['clear', 5], ['showers', 2], ['rivermist', 2], ['overcast', 2]],
  ironhearth: [['clear', 4], ['rain', 2], ['smog', 2]],
  hearthgate: [['clear', 4], ['rain', 2], ['smog', 2]],
  anvil_reaches: [['clear', 4], ['grit', 2], ['snow', 2]],
  ashen_quarry: [['clear', 2], ['ash', 4], ['dust', 3], ['fallow', 3]],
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
const F = { on: false, full: false, lit: false, shade: false };
const lights = [];
export const frameOn = () => F.on;
export const shadeOn = () => F.shade;
const NUM = ['rain', 'mist', 'band', 'steam', 'grit', 'snow', 'ash', 'fallow', 'haze', 'tintA'];
export function frame(o) {
  // o: { active, mode, f, zone, t, camX, camY, W, H, mapW, mapH, pit, heights, bandY }
  lights.length = 0;
  F.on = !!o.active && o.mode !== 'off';
  if (!F.on) { F.shade = F.lit = false; return F; }
  F.full = o.mode === 'full'; F.t = o.t; F.camX = o.camX; F.camY = o.camY; F.W = o.W; F.H = o.H; F.mapW = o.mapW; F.mapH = o.mapH; F.zone = o.zone; F.bandY = o.bandY;
  const g = kf(GRADE, o.f), s = kf(SUN, o.f);
  // weather blend (from -> to over FADE seconds)
  const st = wx[o.zone], A = WX[st ? st.from : 'clear'], B = WX[st ? st.to : 'clear'], bt = st ? st.t : 1;
  const w = F.w || (F.w = {});
  for (const k of NUM) w[k] = lerp(A[k] || 0, B[k] || 0, bt);
  w.sun = lerp(A.sun ?? 1, B.sun ?? 1, bt); w.clouds = lerp(A.clouds || 0, B.clouds || 0, bt);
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

// ---- the screen-space pass: after the world, before names, bars and effects
export function apply(ctx) {
  if (!F.on) return;
  const { W, H, camX, camY, t, w } = F;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  if (F.full) {
    // drifting cloud shadows (world space, wind east), daylight only
    const ca = 0.16 * w.clouds * F.day * (F.sun.a / 0.26);
    if (ca > 0.01) {
      const blob = softBlob(true), span = F.mapW + 1200;
      ctx.globalAlpha = ca;
      for (const [x0, y0, sc] of clouds(F.mapW, F.mapH)) {
        const x = mod(x0 + t * 22, span) - 600 - camX, y = y0 - camY; if (x < -520 || x > W + 520 || y < -400 || y > H + 400) continue;
        for (const [dx, dy, r] of [[0, 0, 210], [150, 40, 160], [-140, 30, 150], [60, -70, 140]]) { const rr = r * sc; ctx.drawImage(blob, x + dx * sc - rr, y + dy * sc - rr * 0.62, rr * 2, rr * 1.24); }
      }
      ctx.globalAlpha = 1;
    }
    // haze (smog, grit, dust, ash, Fallow)
    if (w.haze > 0.005) { ctx.fillStyle = `rgba(${w.hazeC.map(Math.round)}, ${w.haze})`; ctx.fillRect(0, 0, W, H); }
    // mist: drifting banks (a river band in Thornmere, everywhere in the Woods)
    if (w.mist > 0.01) {
      const blob = softBlob(false), band = F.bandY != null && w.band > 0.01 ? F.bandY - camY : null;
      ctx.globalAlpha = 0.42 * w.mist;
      for (let i = 0; i < 12; i++) {
        const span = W + 700, fx = mod(i * 271 + t * (9 + (i % 4) * 3) - camX * 1, span) - 350;
        const fy = band != null ? band + Math.sin(i * 1.7 + t * 0.3) * 40 - 30 + (i % 3) * 30 : mod(i * 157 - camY, H + 300) - 150 + Math.sin(i + t * 0.2) * 30;
        if (band != null && (fy < -150 || fy > H + 150)) continue;
        ctx.drawImage(blob, fx - 260, fy - 75, 520, 150);
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = `rgba(214, 222, 234, ${0.13 * w.mist * (band != null ? 0.6 : 1)})`; ctx.fillRect(0, 0, W, H);
    }
    // steam & smog: puffs drifting up out of the streets
    if (w.steam > 0.01) {
      const blob = softBlob(false); ctx.globalAlpha = 0.2 * w.steam;
      for (let i = 0; i < 16; i++) {
        const life = mod(t * 0.07 + rnd(i), 1), px = mod(rnd(i + 40) * 3000 - camX + Math.sin(t * 0.4 + i) * 20, W + 200) - 100, py = mod(rnd(i + 80) * 2000 - camY, H + 200) - 100 - life * 160, sz = 40 + life * 90;
        ctx.globalAlpha = 0.22 * w.steam * Math.sin(life * Math.PI); ctx.drawImage(blob, px - sz, py - sz * 0.7, sz * 2, sz * 1.4);
      }
      ctx.globalAlpha = 1;
    }
    // rain: streaks, splash rings, a cool wash
    if (w.rain > 0.01) {
      const n = Math.round(260 * Math.min(1, w.rain + 0.15));
      ctx.strokeStyle = `rgba(200, 214, 236, ${0.5 * Math.min(1, w.rain + 0.2)})`; ctx.lineWidth = 1; ctx.beginPath();
      for (let i = 0; i < n; i++) { const v = 0.8 + rnd(i + 200) * 0.5, y = mod(rnd(i + 600) * H + t * 620 * v - camY, H + 40) - 20, x = mod(rnd(i) * W - t * 140 * v - camX, W); ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 15); }
      ctx.stroke();
      ctx.strokeStyle = `rgba(210, 222, 240, ${0.3 * w.rain})`; ctx.beginPath();
      for (let i = 0; i < Math.round(60 * w.rain); i++) { const ph = mod(t * 1.7 + i * 0.137, 1), cyc = Math.floor(t * 1.7 + i * 0.137), sx = mod(i * 397.3 + cyc * 131 - camX, W), sy = mod(i * 211.7 + cyc * 97 - camY, H), rx = 2 + ph * 7;
        ctx.moveTo(sx + rx, sy); ctx.ellipse(sx, sy, rx, 1 + ph * 3, 0, 0, Math.PI * 2); }
      ctx.stroke();
      ctx.fillStyle = `rgba(60, 72, 96, ${0.08 * w.rain})`; ctx.fillRect(0, 0, W, H);
    }
    // grit: fast low streaks in gusts
    if (w.grit > 0.01) {
      const gust = 0.35 + 0.65 * Math.pow(Math.sin(t * 0.45) * 0.5 + 0.5, 2);
      ctx.strokeStyle = `rgba(206, 178, 136, ${0.45 * w.grit * gust})`; ctx.lineWidth = 1; ctx.beginPath();
      for (let i = 0; i < 110; i++) { const v = 0.7 + rnd(i + 300) * 0.6, x = mod(rnd(i + 900) * W + t * 520 * v - camX, W + 60) - 30, y = mod(rnd(i + 1000) * H + Math.sin(t * 2 + i) * 6 - camY, H); ctx.moveTo(x, y); ctx.lineTo(x - 14 - 10 * gust, y + 2); }
      ctx.stroke();
    }
    // snow, ash: small flakes drifting down
    const flakes = (amt, n, col, speed, sway, drift) => {
      ctx.fillStyle = col;
      for (let i = 0; i < Math.round(n * amt); i++) { const v = 0.5 + rnd(i + 400) * 0.6, y = mod(rnd(i + 1200) * H + t * speed * v - camY, H + 20) - 10, x = mod(rnd(i + 1300) * W + Math.sin(t * 0.8 + i) * sway + t * drift - camX, W); ctx.fillRect(x, y, i % 3 ? 2 : 3, i % 3 ? 2 : 3); }
    };
    if (w.snow > 0.01) flakes(w.snow, 170, 'rgba(240, 246, 255, 0.85)', 60, 22, -10);
    if (w.ash > 0.01) flakes(w.ash, 160, 'rgba(210, 205, 196, 0.7)', 36, 18, 12);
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
  if (F.full) {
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
