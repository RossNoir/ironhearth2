// Title screen, character creator, roster and account switcher.
// Works with touch, mouse, keyboard and gamepad (D-pad/stick to move focus, A = select, B = back).
import * as Profile from './profile.js';
import { SKIN_TONES, HAIR_COLORS, ACCENTS, lookSprite } from './recolor.js';
import { art16Of } from './core/assets.js';
import { drawFace, hiSheet, sheet16 } from './render/sprites.js';
import { RACE_IDS, RACE_DEFS, raceOf, heroKey } from './races.js';
import * as Music from './music.js';

let opts = null, root = null, view = 'main', open = false, focusEl = null, previewTimer = 0, gpRaf = 0;
let draft = null, armedDelete = null;
const BLURB = {
  vanguard: 'Holds the line. Builds Rage, taunts and interrupts.',
  arcanist: 'Heavy ranged damage with arcane bolts and bursts.',
  mender: 'Keeps the party alive with heals, shields and renewals.',
  ranger: 'Bow at range, sword up close, and an animal companion.',
  con: 'Knives and stealth. Ambush from the shadows, pick pockets.'
};
const NAMES = ['Aldric', 'Brenna', 'Corvin', 'Dara', 'Edda', 'Fenn', 'Garrick', 'Hale', 'Isolde', 'Joren', 'Kaela', 'Lorne', 'Maren', 'Nolan', 'Orla', 'Pell', 'Quill', 'Rowan', 'Sable', 'Tobin', 'Ula', 'Vance', 'Wren', 'Yara'];
const rollName = () => NAMES[Math.floor(Math.random() * NAMES.length)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export const isTitleOpen = () => open;

export function initTitle(o) {
  opts = o; root = document.getElementById('titleScreen');
  root.addEventListener('click', onClick);
  root.addEventListener('input', e => { if (e.target.id === 'tName' && draft) draft.name = e.target.value; });
  window.addEventListener('keydown', onKey, true);
  window.addEventListener('keyup', e => { if (open) e.stopPropagation(); }, true);
  root.innerHTML = '<div class="t-loadmsg">Loading…</div><div id="tBgLayer"></div><div class="t-shade"></div><div id="tView"></div><div class="t-ver"></div><button id="tMute" class="t-mute" data-nav data-act="mute" aria-label="Music on/off">🔊</button>';
  root.classList.add('hidden');   // showTitle() un-hides it in the same task (no paint between); ?notitle leaves it hidden
  opts.assets.onLoad = cat => { if (open && cat === 'title') { mountBg(); render(); if (artReady()) reveal(); } };
}
// v0.22.7: the title fades in once its logo and background have loaded (or after 3 s regardless), so nothing pops in
const artReady = () => !!(opts.assets.get('title_logo') && opts.assets.get('title_bg'));
let revealTimer = 0;
function reveal() { clearTimeout(revealTimer); root.classList.add('t-ready'); }

export function showTitle(v = 'main') {
  open = true; armedDelete = null; root.classList.remove('hidden'); openedAt = performance.now();
  mountBg(); go(v); startGamepad();
  if (artReady()) reveal(); else { clearTimeout(revealTimer); revealTimer = setTimeout(reveal, 3000); }
  Music.setVolume(opts.settings ? opts.settings.musicVol : 0.7); Music.setMuted(opts.settings && opts.settings.musicMuted);
  Music.play('title', 1800); syncMute();
}
let openedAt = 0;
function hideTitle() {
  open = false; root.classList.add('hidden'); clearInterval(previewTimer); cancelAnimationFrame(gpRaf);
  Music.stop(1500);
  const v = root.querySelector('video'); if (v) v.pause();
}
function go(v) { view = v; armedDelete = null; render(); }

// ---------------- chroma-keyed logo (magenta background -> transparent) ----------------
const keyed = new WeakMap();
function keyedLogo(img) {
  if (!img) return null;
  if (keyed.has(img)) return keyed.get(img);
  let out = null;
  try {
    const w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d'); x.drawImage(img, 0, 0);
    const id = x.getImageData(0, 0, w, h), d = id.data;
    for (let i = 0; i < d.length; i += 4) {
      const r = d[i], g = d[i + 1], b = d[i + 2], m = Math.min(r, b) - g;
      if (m > 110 && r > 150 && b > 150) d[i + 3] = 0;
      else if (m > 45 && r > 120 && b > 120) { // edge fringe: fade + despill
        d[i + 3] = Math.min(d[i + 3], Math.round(255 * (1 - (m - 45) / 65)));
        d[i] = Math.min(r, g + 25); d[i + 2] = Math.min(b, g + 25);
      }
    }
    x.putImageData(id, 0, 0); out = c;
  } catch (_) { out = null; }
  keyed.set(img, out || img); return out || img;
}

// ---------------- rendering ----------------
// Background priority: a custom upload from the Art menu (PNG or animated GIF), then the looping video
// public/assets/title/title_bg.mp4 (title_bg.png doubles as its poster), then title_bg.png alone, then a gradient.
const BG_VIDEO = './assets/title/title_bg.mp4';
let bgMounted = null;
function mountBg() {
  const layer = document.getElementById('tBgLayer'); if (!layer) return;
  const bg = opts.assets.get('title_bg'), custom = opts.assets.status && opts.assets.status.title_bg === 'custom';
  const key = custom ? 'custom:' + bg.src.length : 'video:' + (bg ? bg.src : '');
  if (bgMounted === key) { const v = layer.querySelector('video'); if (v && v.paused) v.play().catch(() => {}); return; }
  bgMounted = key;
  if (custom) { layer.innerHTML = `<img class="t-bg" src="${bg.src}" alt="">`; return; }
  layer.innerHTML = `<video class="t-bg" src="${BG_VIDEO}" ${bg ? `poster="${bg.src}"` : ''} autoplay muted loop playsinline preload="auto"></video>`;
  const v = layer.querySelector('video');
  v.muted = true; v.play().catch(() => {});
  v.addEventListener('error', () => { layer.innerHTML = bg ? `<img class="t-bg" src="${bg.src}" alt="">` : '<div class="t-bg t-bg-fallback"></div>'; });
}
function syncMute() { const b = document.getElementById('tMute'); if (b) b.textContent = Music.isMuted() ? '🔇' : '🔊'; }
function logoHtml(small) {
  return `<div class="t-logo${small ? ' t-logo-small' : ''}"><span id="tLogoSlot"></span></div>`;
}
function mountLogo() {
  const slot = document.getElementById('tLogoSlot'); if (!slot) return;
  const img = opts.assets.get('title_logo');
  if (!img) { slot.outerHTML = '<div class="t-logo-text">IRONHEARTH</div>'; return; }
  const k = keyedLogo(img), c = document.createElement('canvas');
  c.width = k.naturalWidth || k.width; c.height = k.naturalHeight || k.height;
  c.getContext('2d').drawImage(k, 0, 0); c.className = 't-logo-img'; slot.replaceWith(c);
}
function classDef(id) { return opts.classDefs[id]; }
function nBtn(act, label, extra = '', cls = '') {
  return `<button class="t-btn ${cls}" data-nav data-act="${act}" ${extra}>${label}</button>`;
}

function render() {
  clearInterval(previewTimer);
  const acct = Profile.activeAccount(), cs = Profile.chars(), last = Profile.lastChar();
  let body = '';
  if (view === 'main') {
    const cont = last
      ? nBtn('continue', `<span class="t-b1">Continue</span><span class="t-b2">${esc(last.name)} · Lv ${last.level || 1} ${esc(classDef(last.classId).name)}</span>`, 'data-default', 't-primary')
      : '';
    body = `${logoHtml(false)}
      <div class="t-panel t-main">
        ${cont}
        ${nBtn('new', '<span class="t-b1">New Character</span>', last ? '' : 'data-default', last ? '' : 't-primary')}
        ${cs.length > 1 ? nBtn('roster', `<span class="t-b1">Characters</span><span class="t-b2">${cs.length} on this account</span>`) : ''}
        ${nBtn('accounts', `<span class="t-b1">Account</span><span class="t-b2">${esc(acct.name)}</span>`)}
      </div>`;
  } else if (view === 'create') {
    if (!draft) draft = { tutorial: Profile.chars().length === 0, name: rollName(), classId: 'vanguard', look: { race: 'human', skin: SKIN_TONES[2], hair: HAIR_COLORS[1], accent: null } };
    const rid = raceOf(draft.look), rd = RACE_DEFS[rid], fixing = !!draft.fixId;   // fixing: an existing character choosing their race (once)
    const races = `<div class="t-races">${RACE_IDS.map(id => `<button class="t-race${rid === id ? ' sel' : ''}" data-nav data-act="race" data-v="${id}">${RACE_DEFS[id].name}</button>`).join('')}</div>
        <div class="t-race-d"><b>${rd.passive}</b> · ${rd.passiveText} <em>· ${rd.repText}</em><span>${rd.blurb}</span></div>`;
    const cls = ['vanguard', 'arcanist', 'mender', 'ranger', 'con'].map(id => {
      const d = classDef(id);
      return `<button class="t-class${draft.classId === id ? ' sel' : ''}" data-nav data-act="class" data-v="${id}" style="border-color:${draft.classId === id ? d.color : 'transparent'}">
        <span class="t-class-n" style="color:${d.color}">${d.name}</span><span class="t-class-r">${d.role} · ${d.resName}</span><span class="t-class-d">${BLURB[id]}</span></button>`;
    }).join('');
    const sw = (act, arr, cur, label) => `<div class="t-row"><span class="t-lbl">${label}</span>${arr.map(v => `<button class="t-sw${cur === v ? ' sel' : ''}" data-nav data-act="${act}" data-v="${v}" style="background:${v}" aria-label="${v}"></button>`).join('')}</div>`;
    const acc = `<div class="t-row"><span class="t-lbl">Outfit</span>${ACCENTS.map(a => `<button class="t-sw t-acc${draft.look.accent === a.hue ? ' sel' : ''}" data-nav data-act="accent" data-v="${a.hue}" style="background:${a.hue == null ? 'linear-gradient(135deg,#d98e1e,#4a3a96,#2f8f5a)' : `hsl(${a.hue},60%,50%)`}" title="${a.name}" aria-label="${a.name}"></button>`).join('')}</div>`;
    const a16 = art16Of(heroKey(draft.classId, draft.look)), hairOn = !!(a16 && a16.hair);   // hair colour: only 16-bit sheets know which pixels are hair
    body = `<div class="t-panel t-create">
      <div class="t-cl">
        <canvas id="tPreview" width="144" height="144"></canvas>
        ${fixing ? `<div class="t-name t-fixname">${esc(draft.name)}<span>${classDef(draft.classId).name}</span></div>` : `<div class="t-name"><input id="tName" maxlength="14" value="${esc(draft.name)}" autocomplete="off" data-nav aria-label="Character name"><button class="t-mini" data-nav data-act="roll" title="Random name">🎲</button></div>`}
      </div>
      <div class="t-cr">
        ${fixing ? '<div class="t-note t-fixnote">Choose a race for this character. You can do this once; their quests, gear and level stay as they are.</div>' : ''}
        ${races}
        ${fixing ? '' : `<div class="t-classes">${cls}</div>`}
        ${sw('skin', rd.skins, draft.look.skin, rd.skinLabel)}${hairOn ? sw('hair', rd.hairs, draft.look.hair, rd.hairLabel) : ''}${acc}
        ${fixing ? '' : `<button class="t-tut${draft.tutorial ? ' on' : ''}" data-nav data-act="tut">${draft.tutorial ? '☑' : '☐'} Start in Hearthgate (tutorial)<span>${draft.tutorial ? '10–15 min walkthrough of the basics' : 'Skip: start in Ironhearth (for alts)'}</span></button>`}
        <div class="t-actions">${nBtn(fixing ? 'roster' : 'back', 'Back', '', 't-sec')}${fixing ? nBtn('saverace', 'Save Race', 'data-default', 't-primary t-go') : nBtn('create', 'Begin Adventure', 'data-default', 't-primary t-go')}</div>
      </div></div>`;
  } else if (view === 'roster') {
    body = `<div class="t-panel t-list"><h2>Characters · ${esc(acct.name)}</h2><div class="t-scroll">${cs.map(c => {
      const d = classDef(c.classId), armed = armedDelete === c.id;
      return `<div class="t-item"><canvas class="t-face" width="48" height="48" data-cid="${c.id}"></canvas>
        <div class="t-info"><b style="color:${d.color}">${esc(c.name)}</b><span>Lv ${c.level || 1} ${RACE_DEFS[raceOf(c.look)].name} ${d.name} · ${c.mapId === 'whispering_woods' ? 'Whispering Woods' : c.mapId === 'slagborn_hollow' ? 'Slagborn Hollow' : c.mapId === 'hearthgate' ? 'Hearthgate' : 'Ironhearth'}</span></div>
        ${c.look && c.look.race ? '' : nBtn('pickrace', 'Race', `data-v="${c.id}" title="Choose this character's race (once)"`, 't-sec t-s')}${nBtn('play', 'Play', `data-v="${c.id}"`, 't-primary t-s')}${nBtn('del', armed ? 'Sure?' : '✕', `data-v="${c.id}"`, 't-sec t-s')}</div>`;
    }).join('')}</div><div class="t-actions">${nBtn('back', 'Back', 'data-default', 't-sec')}${nBtn('new', 'New Character', '', 't-primary')}</div></div>`;
  } else if (view === 'accounts') {
    const list = Profile.accounts();
    body = `<div class="t-panel t-list"><h2>Account</h2><div class="t-scroll">${list.map(a => {
      const on = a.id === acct.id, armed = armedDelete === a.id;
      return `<div class="t-item${on ? ' on' : ''}"><div class="t-info"><b>${on ? '✓ ' : ''}${esc(a.name)}</b><span>${a.chars.length} character${a.chars.length === 1 ? '' : 's'}</span></div>
        ${on ? '' : nBtn('switch', 'Switch', `data-v="${a.id}"`, 't-primary t-s')}${list.length > 1 ? nBtn('delacct', armed ? 'Sure?' : '✕', `data-v="${a.id}"`, 't-sec t-s') : ''}</div>`;
    }).join('')}</div>
      <div class="t-row t-newacct"><input id="aName" maxlength="16" placeholder="New account name" autocomplete="off" data-nav>${nBtn('newacct', 'Create', '', 't-primary t-s')}</div>
      <div class="t-note">Accounts are profiles stored on this device, each with its own characters and saves. Online sign-in can plug in here later.</div>
      <div class="t-actions">${nBtn('back', 'Back', 'data-default', 't-sec')}</div></div>`;
  }
  document.getElementById('tView').innerHTML = `<div class="t-wrap${view === 'main' ? '' : ' t-wrap-sub'}">${body}</div>`;
  root.querySelector('.t-ver').textContent = opts.version;
  if (view === 'main') mountLogo();
  if (view === 'create') { drawPreview(0); let f = 0; previewTimer = setInterval(() => drawPreview(++f), 170); }
  if (view === 'roster') paintFaces();
  focusEl = null; const first = root.querySelector('[data-default]') || root.querySelector('[data-nav]');
  if (first && (usedPad || usedKey)) setFocus(first);
}

function spriteFor(classId, look) {
  const img = opts.assets.get(heroKey(classId, look)) || opts.assets.get('sprite_' + classId);
  return img ? lookSprite(img, classId, look) : null;
}
function drawPreview(frame) {
  const cv = document.getElementById('tPreview'); if (!cv || !draft) return;
  const c = cv.getContext('2d'); c.imageSmoothingEnabled = false; c.clearRect(0, 0, 144, 144);
  const img = spriteFor(draft.classId, draft.look);
  c.fillStyle = 'rgba(0,0,0,0.35)'; c.beginPath(); c.ellipse(72, 124, 40, 10, 0, 0, Math.PI * 2); c.fill();
  if (!img) { c.fillStyle = classDef(draft.classId).color; c.fillRect(48, 36, 48, 84); return; }
  const fh = img.naturalHeight || img.height, fw = fh, n = Math.round((img.naturalWidth || img.width) / fw);
  // v0.23.4: a 10-frame hero sheet walks in place (frames 2-5); older 2-frame art alternates slowly as before
  const fi = n >= 10 ? 2 + (frame % 4) : (Math.floor(frame / 2) % 2);
  const hi = hiSheet(img);
  if (sheet16(img)) c.drawImage(img, fi * fw, 0, fw, fh, 72 - fw * 2, 136 - fh * 4, fw * 4, fh * 4);   // 16-bit art: exact 4x
  else if (hi) c.drawImage(hi.img, fi * hi.fw, 0, hi.fw, hi.fh, 72 - hi.fw, 136 - hi.fh * 2, hi.fw * 2, hi.fh * 2);   // exact 2x, feet on the shadow
  else c.drawImage(img, fi * fw, 0, fw, fh, 0, 0, 144, 144);
}
function paintFaces() {
  root.querySelectorAll('canvas.t-face').forEach(cv => {
    const meta = Profile.getChar(cv.dataset.cid); if (!meta) return;
    const img = spriteFor(meta.classId, meta.look), c = cv.getContext('2d'); c.imageSmoothingEnabled = false;
    if (!img) return;
    drawFace(c, img, 48, 48);
  });
}

// ---------------- actions ----------------
// v0.27.6 building the world takes a moment (most of a second on a handheld), so cover the title with a message first and let it paint before the work starts
let starting = false;
function start(meta) {
  if (starting) return; starting = true;
  const v = document.createElement('div');
  v.style.cssText = 'position:fixed;inset:0;z-index:80;background:rgba(11,16,32,.94);display:flex;align-items:center;justify-content:center;color:#e8d9b0;font:600 18px/1.2 system-ui,sans-serif;letter-spacing:.08em';
  v.innerHTML = '<span style="animation:enterPulse 1.2s ease-in-out infinite alternate">Entering Kaldera…</span>';
  if (!document.getElementById('enterPulseCss')) { const st = document.createElement('style'); st.id = 'enterPulseCss'; st.textContent = '@keyframes enterPulse{from{opacity:.55}to{opacity:1}}'; document.head.appendChild(st); }
  document.body.appendChild(v);
  setTimeout(() => { try { hideTitle(); opts.onStart(meta); } finally { v.remove(); starting = false; } }, 80);
}
function onClick(e) {
  const t = e.target.closest('[data-act]'); if (!t) return;
  const act = t.dataset.act, v = t.dataset.v;
  if (act === 'mute') { Music.setMuted(!Music.isMuted()); if (opts.onMute) opts.onMute(Music.isMuted()); syncMute(); if (!Music.isMuted()) Music.play('title', 600); }
  else if (act === 'continue') { const c = Profile.lastChar(); if (c) start(c); }
  else if (act === 'new') { draft = null; go('create'); }
  else if (act === 'roster') go('roster');
  else if (act === 'accounts') go('accounts');
  else if (act === 'back') go('main');
  else if (act === 'tut') { draft.tutorial = !draft.tutorial; refreshCreate(); }
  else if (act === 'class') { draft.classId = v; refreshCreate(); }
  else if (act === 'race') {   // a new race brings its own colours (scales, metal finishes...); keep the outfit
    const d = RACE_DEFS[v]; if (!d) return;
    draft.look = { race: v, skin: d.skins[Math.min(2, d.skins.length - 1)], hair: d.hairs[1], accent: draft.look.accent }; refreshCreate();
  }
  else if (act === 'pickrace') { const c = Profile.getChar(v); if (!c) return; draft = { fixId: c.id, name: c.name, classId: c.classId, tutorial: false, look: { race: 'human', ...(c.look || {}) } }; go('create'); }
  else if (act === 'saverace') { if (draft && draft.fixId) { Profile.touchChar(draft.fixId, { look: { ...draft.look, race: raceOf(draft.look) } }); draft = null; go('roster'); } }
  else if (act === 'skin') { draft.look.skin = v; refreshCreate(); }
  else if (act === 'hair') { draft.look.hair = v; refreshCreate(); }
  else if (act === 'accent') { draft.look.accent = v === 'null' ? null : Number(v); refreshCreate(); }
  else if (act === 'roll') { draft.name = rollName(); const i = document.getElementById('tName'); if (i) i.value = draft.name; }
  else if (act === 'create') {
    const name = (document.getElementById('tName').value || '').trim() || rollName();
    const meta = Profile.addChar({ name, classId: draft.classId, look: { ...draft.look }, tutorial: draft.tutorial }); draft = null; start(meta);
  }
  else if (act === 'play') { const c = Profile.getChar(v); if (c) start(c); }
  else if (act === 'del') { if (armedDelete === v) { Profile.deleteChar(v); armedDelete = null; go(Profile.chars().length ? 'roster' : 'main'); } else { armedDelete = v; keepFocus(() => render()); } }
  else if (act === 'switch') { Profile.switchAccount(v); go('main'); }
  else if (act === 'delacct') { if (armedDelete === v) { Profile.deleteAccount(v); armedDelete = null; go('accounts'); } else { armedDelete = v; keepFocus(() => render()); } }
  else if (act === 'newacct') { const n = document.getElementById('aName').value; Profile.createAccount(n); go('main'); }
}
// re-render the creator while keeping focus on the same control (so gamepad users don't lose their place)
function keepFocus(fn) {
  const act = focusEl && focusEl.dataset.act, v = focusEl && focusEl.dataset.v, wasFocus = !!focusEl;
  const nameVal = document.getElementById('tName') && document.getElementById('tName').value;
  fn();
  if (nameVal != null && draft) { const i = document.getElementById('tName'); if (i) { i.value = nameVal; draft.name = nameVal; } }
  if (wasFocus) { const el = [...root.querySelectorAll('[data-nav]')].find(x => x.dataset.act === act && x.dataset.v === v); if (el) setFocus(el); }
}
function refreshCreate() { keepFocus(() => render()); }

// ---------------- focus navigation (keyboard + gamepad) ----------------
let usedPad = false, usedKey = false;
function navEls() { return [...root.querySelectorAll('[data-nav]')].filter(e => e.offsetParent !== null); }
function setFocus(el) {
  if (focusEl) focusEl.classList.remove('nav-focus');
  focusEl = el; if (!el) return; el.classList.add('nav-focus');
  if (el.scrollIntoView) el.scrollIntoView({ block: 'nearest' });
}
function move(dx, dy) {
  const els = navEls(); if (!els.length) return;
  if (!focusEl || !els.includes(focusEl)) { setFocus(root.querySelector('[data-default]') || els[0]); return; }
  const cr = focusEl.getBoundingClientRect(), cx = cr.left + cr.width / 2, cy = cr.top + cr.height / 2;
  let best = null, bs = 1e9;
  els.forEach(el => {
    if (el === focusEl) return;
    const r = el.getBoundingClientRect(), ex = r.left + r.width / 2 - cx, ey = r.top + r.height / 2 - cy;
    const along = dx ? ex * dx : ey * dy; if (along <= 2) return;
    const s = along + (dx ? Math.abs(ey) : Math.abs(ex)) * 2.5; if (s < bs) { bs = s; best = el; }
  });
  if (best) setFocus(best);
}
function activate() {
  if (!focusEl) return;
  if (focusEl.tagName === 'INPUT') { focusEl.focus(); return; }
  focusEl.click();
}
function back() { if (view !== 'main') go('main'); }

function onKey(e) {
  if (!open) return;
  e.stopPropagation(); // keep the game's own key handlers (M, E, WASD...) out of the menu
  if (e.repeat || performance.now() - openedAt < 250) { e.preventDefault(); return; }   // v0.23.2: the key that opened us is not a press
  const typing = document.activeElement && document.activeElement.tagName === 'INPUT';
  const k = e.key;
  if (typing) {
    if (k === 'Escape' || k === 'Enter') { document.activeElement.blur(); e.preventDefault(); }
    else if (k === 'ArrowUp' || k === 'ArrowDown') { document.activeElement.blur(); usedKey = true; move(0, k === 'ArrowDown' ? 1 : -1); e.preventDefault(); }
    return;
  }
  if (k === 'ArrowUp') { usedKey = true; move(0, -1); e.preventDefault(); }
  else if (k === 'ArrowDown') { usedKey = true; move(0, 1); e.preventDefault(); }
  else if (k === 'ArrowLeft') { usedKey = true; move(-1, 0); e.preventDefault(); }
  else if (k === 'ArrowRight') { usedKey = true; move(1, 0); e.preventDefault(); }
  else if (k === 'Enter') { usedKey = true; if (!focusEl) move(0, 0); else activate(); e.preventDefault(); }
  else if (k === 'Escape') { back(); e.preventDefault(); }
}

function startGamepad() {
  cancelAnimationFrame(gpRaf);
  // v0.23.2: seed with what's already held, so the A that picked "Title Screen" in the game isn't read as a fresh press here
  const g0 = navigator.getGamepads ? navigator.getGamepads()[0] : null, prev = g0 ? g0.buttons.map(b => !!(b && b.pressed)) : [], rep = {};
  const tick = now => {
    if (!open) return;
    gpRaf = requestAnimationFrame(tick);
    const gp = navigator.getGamepads ? navigator.getGamepads()[0] : null; if (!gp) return;
    const ax = gp.axes[0] || 0, ay = gp.axes[1] || 0;
    const dirs = { u: gp.buttons[12]?.pressed || ay < -0.6, d: gp.buttons[13]?.pressed || ay > 0.6, l: gp.buttons[14]?.pressed || ax < -0.6, r: gp.buttons[15]?.pressed || ax > 0.6 };
    for (const k in dirs) {
      if (dirs[k]) { if (!rep[k] || now - rep[k] > (rep[k + 'f'] ? 170 : 380)) { rep[k + 'f'] = !!rep[k]; rep[k] = now; usedPad = true; move(k === 'l' ? -1 : k === 'r' ? 1 : 0, k === 'u' ? -1 : k === 'd' ? 1 : 0); } }
      else { rep[k] = 0; rep[k + 'f'] = false; }
    }
    const jp = i => gp.buttons[i]?.pressed && !prev[i];
    if (jp(0)) { usedPad = true; if (!focusEl) move(0, 0); else activate(); }
    if (jp(1)) back();
    for (let i = 0; i < gp.buttons.length; i++) prev[i] = !!gp.buttons[i]?.pressed;
  };
  gpRaf = requestAnimationFrame(tick);
}
