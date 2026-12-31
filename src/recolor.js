// Runtime palette-swap for the player's chosen look. Class sprites are authored with known base colours
// (see scripts/art/gen_gatewall.py); we remap skin / hair / outfit-accent on a cached copy of the sheet.
// Old-WebView safe: plain canvas + getImageData only.
export const SKIN_TONES = ['#f6d9bd', '#f0c49c', '#d9a374', '#a8704a', '#7a4a2f', '#4f3022'];
export const HAIR_COLORS = ['#1d1a24', '#4a2a1a', '#8a4a22', '#d9b45a', '#e8e4f4', '#b8321e', '#3a5fb0', '#2f8f5a'];
export const ACCENTS = [
  { name: 'Classic', hue: null }, { name: 'Crimson', hue: 355 }, { name: 'Amber', hue: 38 }, { name: 'Emerald', hue: 145 },
  { name: 'Azure', hue: 208 }, { name: 'Violet', hue: 270 }, { name: 'Rose', hue: 325 }
];
// colours the generator used for each class
const BASE = {
  vanguard: { skin: '#d9a374', hair: null,      accents: ['#d98e1e'] },
  arcanist: { skin: '#f0c49c', hair: '#e8e4f4', accents: ['#4a3a96', '#8f7bf0', '#5a48b0', '#3a2d78'] },
  mender:   { skin: '#a8704a', hair: '#4a2a1a', accents: ['#2f8f5a'] },
  ranger:   { skin: '#d9a374', hair: '#8a4a22', accents: ['#3f6b3a'] },
  con:      { skin: '#f0c49c', hair: '#1d1a24', accents: ['#6b3fa0'] }
};
const F = [0.55, 0.6, 0.65, 0.7, 0.75, 0.78, 0.8, 0.82, 0.85, 0.9, 0.95, 1, 1.05, 1.1, 1.12, 1.15, 1.2, 1.25, 1.3];

const rgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const sh = (c, f) => c.map(v => Math.max(0, Math.min(255, Math.floor(v * f))));
const key = c => (c[0] << 16) | (c[1] << 8) | c[2];
function toHsl([r, g, b]) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; let h = 0, s = 0;
  if (mx !== mn) {
    const d = mx - mn; s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6;
  }
  return [h, s, l];
}
function fromHsl(h, s, l) {
  const f = (p, q, t) => { if (t < 0) t += 1; if (t > 1) t -= 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
  if (s === 0) { const v = Math.round(l * 255); return [v, v, v]; }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
  return [f(p, q, h + 1 / 3), f(p, q, h), f(p, q, h - 1 / 3)].map(v => Math.round(v * 255));
}
// v0.23.0 race sheets (scripts/art/gen_races.py): beards and crests use the class hair colour, or RACE_HAIR when the class
// has none; Firstforged eyes are drawn in FF_EYE and take the chosen "hair" colour as their glow
const RACE_HAIR = '#3b2a1c', FF_EYE = '#5be4fd';
function buildMap(classId, look) {
  const base = BASE[classId], map = new Map();
  if (!base) return map;
  const race = look.race || 'human';
  const scaled = (from, to) => { const a = rgb(from), b = rgb(to); F.forEach(f => map.set(key(sh(a, f)), sh(b, f))); };
  if (look.skin && look.skin !== base.skin) scaled(base.skin, look.skin);
  if (race === 'firstforged') { if (look.hair && look.hair !== FF_EYE) map.set(key(rgb(FF_EYE)), rgb(look.hair)); }
  else { const hb = base.hair || (race !== 'human' ? RACE_HAIR : null); if (look.hair && hb && look.hair !== hb) scaled(hb, look.hair); }
  if (look.accent != null) base.accents.forEach(hex => {
    const a = rgb(hex); F.forEach(f => { const from = sh(a, f), [, s, l] = toHsl(from); map.set(key(from), fromHsl(look.accent / 360, s, l)); });
  });
  return map;
}

// v0.28 hi-res (48×48+) HSL-band recoloring: remaps skin/scales/finish and secondary outfit color cleanly on shaded 16-bit sprites
const RACE_BASE_SKIN = {
  human: '#d9a374', dwarf: '#d9a374', elf: '#f0d6c4', hajat: '#7fa85a', firstforged: '#c9a24a'
};
// Hue bands (degrees) for each class's secondary cloth/cloak/trim color
const ACCENT_BAND = {
  vanguard: [198, 255, 0.16, 0.72],
  arcanist: [230, 305, 0.14, 0.72],
  mender:   [145, 200, 0.16, 0.68],
  ranger:   [75,  155, 0.15, 0.60],
  con:      [255, 340, 0.13, 0.68]
};
function recolorHiRes(d, w, h, classId, look) {
  const race = look.race || 'human';
  const baseHex = RACE_BASE_SKIN[race] || RACE_BASE_SKIN.human;
  const doSkin = !!(look.skin && look.skin.toLowerCase() !== baseHex);
  const doAcc = look.accent != null;
  if (!doSkin && !doAcc) return;
  const [tH, tS, tL] = doSkin ? toHsl(rgb(look.skin)) : [0, 0, 0];
  const [, bS, bL] = doSkin ? toHsl(rgb(baseHex)) : [0, 0, 1];
  const band = doAcc ? ACCENT_BAND[classId] : null;
  const accH = doAcc ? (((look.accent % 360) + 360) % 360) / 360 : 0;

  for (let y = 0; y < h; y++) {
    const fy = y / h;
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (d[i + 3] === 0) continue;
      const [hh, s, l] = toHsl([d[i], d[i + 1], d[i + 2]]);
      if (l < 0.15 || (l > 0.91 && s < 0.16)) continue;   // preserve dark outlines & specular white
      const deg = hh * 360;

      // 1. Secondary outfit color (cloak / robe / tunic / scarf)
      let hitAcc = false;
      if (band && deg >= band[0] && deg <= band[1] && s >= band[2] && l <= band[3]) {
        // For Hajat Ranger (green scales + green cloak), limit cloak remap to lower body / darker cloak shadow so scales stay intact
        if (!(race === 'hajat' && classId === 'ranger' && (fy < 0.34 || l > 0.44))) {
          const ns = Math.min(0.80, Math.max(s * 1.05, 0.34));
          const [nr, ng, nb] = fromHsl(accH, ns, l);
          d[i] = nr; d[i + 1] = ng; d[i + 2] = nb;
          hitAcc = true;
        }
      }
      if (hitAcc || !doSkin) continue;

      // 2. Skin / Scales / Metal Finish
      let isSkin = false;
      if (race === 'hajat') {
        isSkin = deg >= 72 && deg <= 178 && s >= 0.18 && l >= 0.22 && l <= 0.82;
      } else if (race === 'firstforged') {
        isSkin = deg >= 20 && deg <= 56 && s >= 0.16 && l >= 0.22 && l <= 0.82;
      } else {
        // Human / Dwarf / Tech Elf flesh: warm peach/tan in head/face or lighter hand pixels (spares dark brown leather/wood)
        isSkin = deg >= 10 && deg <= 44 && s >= 0.15 && s <= 0.78 && (
          (fy < 0.44 && l >= 0.40 && l <= 0.90) ||
          (fy >= 0.44 && l >= 0.56 && l <= 0.88 && s <= 0.62)
        );
      }
      if (isSkin) {
        const lRatio = Math.max(0.45, Math.min(1.45, tL / Math.max(0.25, bL)));
        const nl = Math.max(0.18, Math.min(0.92, l * lRatio));
        const ns = race === 'firstforged'
          ? Math.max(0.03, Math.min(0.85, tS * (0.65 + 0.35 * (s / Math.max(0.15, bS)))))
          : Math.max(0.08, Math.min(0.82, tS * 0.7 + s * 0.3));
        const [nr, ng, nb] = fromHsl(tH, ns, nl);
        d[i] = nr; d[i + 1] = ng; d[i + 2] = nb;
      }
    }
  }
}

// 16-bit sheets (src/data/art16.json) name their own colours: { skin, hair, cloth }, each main colour first, then its shades.
// Skin and hair shades keep their brightness relative to the main colour; cloth only changes hue.
function buildMap16(art, look) {
  const map = new Map();
  const shades = (list, to) => { if (!list || !list.length || !to) return; const a = rgb(list[0]), b = rgb(to);
    list.forEach(hex => { const c = rgb(hex); map.set(key(c), b.map((v, i) => Math.max(0, Math.min(255, Math.round(v * c[i] / Math.max(1, a[i])))))); }); };
  shades(art.skin, look.skin); shades(art.hair, look.hair);
  if (look.accent != null) (art.cloth || []).forEach(hex => { const c = rgb(hex), [, s, l] = toHsl(c); map.set(key(c), fromHsl(look.accent / 360, Math.max(s, 0.35), l)); });
  return map;
}

const cache = new WeakMap();
/** Returns the original image when the look is default, else a recoloured canvas (same frame layout). */
export function lookSprite(img, classId, look) {
  if (!img || !look || (look.skin == null && look.hair == null && look.accent == null)) return img;   // (a race alone is its own sheet)
  let per = cache.get(img); if (!per) { per = new Map(); cache.set(img, per); }
  const k = classId + '|' + (look.race || 'human') + '|' + look.skin + '|' + look.hair + '|' + look.accent;
  let out = per.get(k); if (out) return out;
  const w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
  out = document.createElement('canvas'); out.width = w; out.height = h; if (img.art16) out.art16 = img.art16;
  const c = out.getContext('2d'); c.drawImage(img, 0, 0);
  try {
    const data = c.getImageData(0, 0, w, h), d = data.data;
    if (h >= 40 && !img.art16) {
      recolorHiRes(d, w, h, classId, look);
    } else {
      const map = img.art16 ? buildMap16(img.art16, look) : buildMap(classId, look);
      for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] === 0) continue;
        const to = map.get((d[i] << 16) | (d[i + 1] << 8) | d[i + 2]);
        if (to) { d[i] = to[0]; d[i + 1] = to[1]; d[i + 2] = to[2]; }
      }
    }
    c.putImageData(data, 0, 0);
  } catch (_) { /* tainted canvas (file://) -> fall back to the plain sprite */ per.set(k, img); return img; }
  per.set(k, out); return out;
}
