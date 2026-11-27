import './style.css';
import * as Profile from './profile.js';
import { initTitle, showTitle, isTitleOpen } from './title.js';
import { lookSprite } from './recolor.js';

/* ============================================================================
   PROJECT IRONHEARTH — v0.4 KALDERA CANON & FULL WHISPERING WOODS
   3 Maps: Ironhearth Hub (48x36), Whispering Woods (120x90), Slagborn Hollow (44x36)
   ============================================================================ */

const TILE = 32;
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const miniCanvas = document.getElementById('minimapCanvas');
const miniCtx = miniCanvas.getContext('2d');

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  ctx.imageSmoothingEnabled = false;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// ==================== ASSET MANAGER ====================
const CUSTOM_ASSETS_KEY = 'project_ironhearth_custom_assets_v04';

const ASSET_MANIFEST = [
  { key: 'tile_grass',         category: 'tiles',   label: 'Woods Grass',    path: './assets/tiles/grass.png',         sizeHint: '16×16 (or 64×16 = 4 variants)' },
  { key: 'tile_stone',         category: 'tiles',   label: 'Hub Stone',      path: './assets/tiles/stone.png',         sizeHint: '16×16 (or 64×16 = 4 variants)' },
  { key: 'tile_path',          category: 'tiles',   label: 'Lamplight Road', path: './assets/tiles/path.png',          sizeHint: '16×16 (or 64×16 = 4 variants)' },
  { key: 'tile_dungeon_floor', category: 'tiles',   label: 'Shaft Floor',    path: './assets/tiles/dungeon_floor.png', sizeHint: '32×32' },
  { key: 'tile_wall',          category: 'tiles',   label: 'Shaft Wall',     path: './assets/tiles/wall.png',          sizeHint: '32×32' },
  { key: 'tile_portal',        category: 'tiles',   label: 'Portal Tile',    path: './assets/tiles/portal.png',        sizeHint: '32×32' },

  { key: 'sprite_vanguard', category: 'sprites', label: 'Vanguard (Tank)',   path: './assets/sprites/vanguard.png', sizeHint: '32×32 or 64×32' },
  { key: 'sprite_arcanist', category: 'sprites', label: 'Arcanist (DPS)',    path: './assets/sprites/arcanist.png', sizeHint: '32×32 or 64×32' },
  { key: 'sprite_mender',   category: 'sprites', label: 'Mender (Healer)',   path: './assets/sprites/mender.png',   sizeHint: '32×32 or 64×32' },
  { key: 'sprite_wolf',     category: 'sprites', label: 'Forest Wolf',       path: './assets/sprites/wolf.png',     sizeHint: '32×32 or 64×32' },
  { key: 'sprite_boar',     category: 'sprites', label: 'Forest Boar',       path: './assets/sprites/boar.png',     sizeHint: '32×32 or 64×32' },
  { key: 'sprite_surveyor', category: 'sprites', label: 'Meridian Surveyor', path: './assets/sprites/surveyor.png', sizeHint: '32×32 or 64×32' },
  { key: 'sprite_slagborn', category: 'sprites', label: 'Slagborn Miner',    path: './assets/sprites/slagborn.png', sizeHint: '32×32 or 64×32' },
  { key: 'sprite_grimfang', category: 'sprites', label: 'Grimfang (Rare)',   path: './assets/sprites/grimfang.png', sizeHint: '48×48 or 96×48' },
  { key: 'sprite_varek',    category: 'sprites', label: 'Foreman Varek',     path: './assets/sprites/varek.png',    sizeHint: '64×64 or 128×64' },

  { key: 'npc_thorne', category: 'npcs', label: 'Marshal Thorne',          path: './assets/npcs/thorne.png',       sizeHint: '32×32 or 64×64' },
  { key: 'npc_mira',   category: 'npcs', label: 'Apothecary Mira',         path: './assets/npcs/mira.png',         sizeHint: '32×32 or 64×64' },
  { key: 'npc_tessa',  category: 'npcs', label: 'Lamplighter Tessa',       path: './assets/npcs/tessa.png',        sizeHint: '32×32 or 64×64' },
  { key: 'npc_board',  category: 'npcs', label: 'Ironhearth Bounty Board', path: './assets/npcs/bounty_board.png', sizeHint: '32×32 or 64×64' },

  { key: 'title_bg',   category: 'title', label: 'Title Background',          path: './assets/title/title_bg.png',   sizeHint: '320×180 or any 16:9' },
  { key: 'title_logo', category: 'title', label: 'Title Logo (magenta #FF00FF = transparent)', path: './assets/title/title_logo.png', sizeHint: 'any width, magenta background' },

  { key: 'prop_tavern',   category: 'props', label: 'Tavern: The Banked Ember', path: './assets/props/tavern.png',         sizeHint: '90×52' },
  { key: 'prop_forge',    category: 'props', label: 'Forge Row',               path: './assets/props/forge.png',          sizeHint: '75×48' },
  { key: 'prop_charter',  category: 'props', label: 'Charter Stone',           path: './assets/props/charter.png',        sizeHint: '14×16' },
  { key: 'prop_wayshrine',category: 'props', label: 'Wayshrine',               path: './assets/props/wayshrine.png',      sizeHint: '12×20' },
  { key: 'prop_healshrine',category:'props', label: 'Healing Shrine',          path: './assets/props/healing_shrine.png', sizeHint: '22×20' },
  { key: 'prop_lamp',     category: 'props', label: 'Lamp Post',               path: './assets/props/lamp_post.png',      sizeHint: '8×20' },
  { key: 'prop_waystone', category: 'props', label: 'Waystone',                path: './assets/props/waystone.png',       sizeHint: '10×18' },
  { key: 'prop_tree_s',   category: 'props', label: 'Tree (small)',            path: './assets/props/tree_small.png',     sizeHint: '22×26' },
  { key: 'prop_tree_l',   category: 'props', label: 'Tree (large)',            path: './assets/props/tree_large.png',     sizeHint: '28×32' },

  { key: 'icon_slot_1', category: 'icons', label: 'Hotbar Slot 1',             path: './assets/icons/slot_1.png', sizeHint: '32×32' },
  { key: 'icon_slot_2', category: 'icons', label: 'Hotbar Slot 2',             path: './assets/icons/slot_2.png', sizeHint: '32×32' },
  { key: 'icon_slot_3', category: 'icons', label: 'Hotbar Slot 3',             path: './assets/icons/slot_3.png', sizeHint: '32×32' },
  { key: 'icon_slot_4', category: 'icons', label: 'Hotbar Slot 4',             path: './assets/icons/slot_4.png', sizeHint: '32×32' },
  { key: 'icon_slot_5', category: 'icons', label: 'Hotbar Slot 5 (Interrupt)', path: './assets/icons/slot_5.png', sizeHint: '32×32' },
  { key: 'icon_slot_6', category: 'icons', label: 'Hotbar Slot 6 (Capstone)',  path: './assets/icons/slot_6.png', sizeHint: '32×32' }
];

const AssetManager = {
  images: {}, status: {}, customData: {}, activeTab: 'tiles', pendingUploadKey: null, clearArmed: false,
  init() {
    try { const s = localStorage.getItem(CUSTOM_ASSETS_KEY); if (s) this.customData = JSON.parse(s); } catch (e) {}
    ASSET_MANIFEST.forEach(item => this.loadAsset(item));
  },
  loadAsset(item) {
    const key = item.key;
    if (this.customData[key]) {
      const img = new Image();
      img.onload = () => {
        this.images[key] = img; this.status[key] = 'custom';
        if (item.category === 'icons') buildHotbar();
        if (this.onLoad) this.onLoad(item.category);
        if (!document.getElementById('assetsModal').classList.contains('hidden')) renderAssetGrid();
      };
      img.onerror = () => { delete this.images[key]; this.status[key] = 'fallback'; };
      img.src = this.customData[key];
      return;
    }
    this.status[key] = 'fallback';
    const img = new Image();
    img.onload = () => { if (img.naturalWidth > 0) { this.images[key] = img; this.status[key] = 'file'; if (item.category === 'icons') buildHotbar(); if (this.onLoad) this.onLoad(item.category); } };
    img.onerror = () => { delete this.images[key]; this.status[key] = 'fallback'; };
    img.src = item.path;
  },
  get(key) { return this.images[key] || null; },
  setCustom(key, dataUrl) {
    this.customData[key] = dataUrl;
    try { localStorage.setItem(CUSTOM_ASSETS_KEY, JSON.stringify(this.customData)); } catch (e) { showToast('⚠️ Storage full — try smaller 32×32 PNGs'); return; }
    const item = ASSET_MANIFEST.find(a => a.key === key);
    if (item) this.loadAsset(item);
    showToast(`🎨 Loaded custom PNG for ${item ? item.label : key}`);
  },
  resetOne(key) {
    delete this.customData[key]; delete this.images[key];
    try { localStorage.setItem(CUSTOM_ASSETS_KEY, JSON.stringify(this.customData)); } catch (e) {}
    const item = ASSET_MANIFEST.find(a => a.key === key);
    if (item) this.loadAsset(item);
    if (item && item.category === 'icons') buildHotbar();
    renderAssetGrid();
  },
  clearAll() {
    this.customData = {}; this.images = {};
    try { localStorage.removeItem(CUSTOM_ASSETS_KEY); } catch (e) {}
    ASSET_MANIFEST.forEach(item => this.loadAsset(item));
    buildHotbar(); renderAssetGrid(); showToast('🧹 Cleared all custom PNGs');
  }
};

document.getElementById('assetFileInput').addEventListener('change', e => {
  const file = e.target.files[0]; if (!file || !AssetManager.pendingUploadKey) return;
  const reader = new FileReader();
  reader.onload = ev => { AssetManager.setCustom(AssetManager.pendingUploadKey, ev.target.result); AssetManager.pendingUploadKey = null; e.target.value = ''; };
  reader.readAsDataURL(file);
});
function triggerAssetUpload(key) { AssetManager.pendingUploadKey = key; document.getElementById('assetFileInput').click(); }
function setAssetTab(tab) {
  AssetManager.activeTab = tab;
  ['tiles', 'sprites', 'npcs', 'props', 'title', 'icons'].forEach(t => {
    document.getElementById(`tab_${t}`).className = t === tab ? 'px-3 py-1.5 rounded-lg bg-indigo-600 text-white' : 'px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700';
  });
  renderAssetGrid();
}
function renderAssetGrid() {
  const grid = document.getElementById('assetGrid');
  grid.innerHTML = ASSET_MANIFEST.filter(a => a.category === AssetManager.activeTab).map(item => {
    const st = AssetManager.status[item.key] || 'fallback', img = AssetManager.get(item.key);
    const badge = st === 'custom' ? '<span class="px-1.5 py-0.5 rounded bg-emerald-900/80 text-emerald-300 border border-emerald-500/40 text-[10px]">Custom PNG</span>'
      : st === 'file' ? '<span class="px-1.5 py-0.5 rounded bg-sky-900/80 text-sky-300 border border-sky-500/40 text-[10px]">Local File</span>'
      : '<span class="px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700 text-[10px]">Fallback</span>';
    const preview = img ? `<img src="${img.src}" class="w-11 h-11 object-contain pixel-art bg-slate-950 rounded-lg border border-slate-700 p-1 shrink-0" />`
      : `<div class="w-11 h-11 rounded-lg bg-slate-950 border border-slate-700 flex items-center justify-center text-slate-500 text-xs font-mono shrink-0">32px</div>`;
    return `<div class="bg-slate-900/80 border border-slate-700/70 rounded-xl p-2.5 flex items-center gap-3">${preview}
      <div class="min-w-0 flex-1"><div class="flex items-center justify-between gap-1"><span class="font-bold text-xs text-slate-100 truncate">${item.label}</span>${badge}</div>
      <div class="text-[10px] font-mono text-slate-400 truncate mt-0.5">${item.path}</div>
      <div class="flex items-center gap-1.5 mt-2"><button onclick="triggerAssetUpload('${item.key}')" class="text-[10px] bg-indigo-600 hover:bg-indigo-500 text-white px-2.5 py-1 rounded font-semibold">Upload PNG</button>
      ${st === 'custom' ? `<button onclick="AssetManager.resetOne('${item.key}')" class="text-[10px] bg-slate-800 hover:bg-slate-700 text-slate-300 px-2 py-1 rounded border border-slate-600">Reset</button>` : ''}
      <span class="text-[9px] text-slate-500 ml-auto font-mono">${item.sizeHint}</span></div></div></div>`;
  }).join('');
}
function handleClearAllAssets() {
  const btn = document.getElementById('clearAssetsBtn');
  if (!AssetManager.clearArmed) { AssetManager.clearArmed = true; btn.textContent = 'Click Again to Confirm'; return; }
  AssetManager.clearArmed = false; btn.textContent = 'Clear All Custom Art'; AssetManager.clearAll();
}

// ==================== MAP DEFINITIONS (v0.4) ====================
const MAPS = {
  ironhearth: {
    id: 'ironhearth', name: 'Ironhearth', subtitle: 'Capital of the Open Hearth',
    cols: 48, rows: 36, w: 48 * TILE, h: 36 * TILE, dotColor: '#34d399',
    subzones: [
      { id: 'ih_gatewall', name: 'The Gatewall',     sub: 'Western Gate to Whispering Woods', x1: 0,    y1: 0,   x2: 420,  y2: 1152 },
      { id: 'ih_ember',    name: 'The Banked Ember', sub: 'Tavern & Companion Hall',          x1: 420,  y1: 0,   x2: 960,  y2: 520 },
      { id: 'ih_forge',    name: 'Forge Row',        sub: 'Hearthcraft Workshops',            x1: 960,  y1: 0,   x2: 1536, y2: 580 },
      { id: 'ih_shrine',   name: 'Shrine Square',    sub: 'Open Hearth Charter & Wayshrine',  x1: 420,  y1: 520, x2: 1536, y2: 1152 }
    ]
  },
  whispering_woods: {
    id: 'whispering_woods', name: 'Whispering Woods', subtitle: 'Open Hearth Territory (Lv 1–6)',
    cols: 120, rows: 90, w: 120 * TILE, h: 90 * TILE, dotColor: '#fbbf24',
    subzones: [
      { id: 'ww_rangers',   name: "Ranger's Rest",    sub: 'Safe Outpost & Wayshrine',        x1: 52*TILE, y1: 38*TILE, x2: 68*TILE, y2: 52*TILE },
      { id: 'ww_mill',      name: 'Mossgrave Mill',   sub: 'Abandoned Sawmill (Lv 2–3)',      x1: 64*TILE, y1: 6*TILE,  x2: 98*TILE, y2: 34*TILE },
      { id: 'ww_grimfang',  name: "Grimfang's Den",   sub: 'Fallow-Tainted Spring (Lv 5 Elite)', x1: 8*TILE, y1: 8*TILE, x2: 40*TILE, y2: 34*TILE },
      { id: 'ww_cinder',    name: 'Cinder Run',       sub: 'Slagborn Camp (Lv 3–5)',          x1: 12*TILE, y1: 58*TILE, x2: 76*TILE, y2: 86*TILE },
      { id: 'ww_road',      name: 'Lamplight Road',   sub: 'Hand-Lit Waystone Highway',       x1: 0, y1: 0, x2: 120*TILE, y2: 90*TILE }
    ]
  },
  slagborn_hollow: {
    id: 'slagborn_hollow', name: 'Slagborn Hollow', subtitle: 'Collapsed Deepvein Side-Shaft (Lv 6–8)',
    cols: 44, rows: 36, w: 44 * TILE, h: 36 * TILE, dotColor: '#f87171',
    subzones: [
      { id: 'sh_boss',  name: 'Foreman’s Chamber', sub: 'Deepvein Shift Nine Access', x1: 26*TILE, y1: 0, x2: 44*TILE, y2: 36*TILE },
      { id: 'sh_shaft', name: 'Slagborn Hollow',   sub: 'Collapsed Side-Shaft',       x1: 0, y1: 0, x2: 26*TILE, y2: 36*TILE }
    ]
  }
};

// Lamplight Road segments in Whispering Woods (tile coords)
const WW_ROADS = [
  // Main East-West spine: Ironhearth Gate (117,45) -> Ranger's Rest (60,45) -> West Junction (36,45)
  { x1: 36, y1: 43, x2: 118, y2: 47 },
  // North branch to Mossgrave Mill
  { x1: 78, y1: 24, x2: 82, y2: 45 },
  // Northwest branch to Grimfang's Den
  { x1: 36, y1: 24, x2: 40, y2: 45 },
  { x1: 26, y1: 22, x2: 40, y2: 26 },
  // South branch to Cinder Run & Slagborn Hollow
  { x1: 58, y1: 47, x2: 62, y2: 72 },
  { x1: 18, y1: 70, x2: 62, y2: 74 }
];

// Hand-lit Waystones along Lamplight Road
const WW_WAYSTONES = [
  [112,42],[100,42],[88,42],[74,42],[64,42],[48,42],[38,42],
  [76,34],[56,56],[56,68],[42,69],[28,69]
].map(([tx, ty]) => ({ x: tx * TILE, y: ty * TILE }));

// Decorative trees in Whispering Woods (avoiding roads/hubs)
const WW_TREES = [];
(function seedTrees() {
  let s = 42;
  const rand = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  for (let i = 0; i < 190; i++) {
    const tx = 4 + Math.floor(rand() * 112);
    const ty = 4 + Math.floor(rand() * 82);
    // Skip roads, Ranger's Rest, Mill, Cinder Run center, Grimfang Den center
    const onRoad = WW_ROADS.some(r => tx >= r.x1 - 3 && tx <= r.x2 + 3 && ty >= r.y1 - 3 && ty <= r.y2 + 3);
    const inHub = tx >= 50 && tx <= 70 && ty >= 36 && ty <= 54;
    const inMill = tx >= 72 && tx <= 90 && ty >= 14 && ty <= 26;
    const inDen = tx >= 16 && tx <= 30 && ty >= 14 && ty <= 28;
    if (!onRoad && !inHub && !inMill && !inDen) WW_TREES.push({ x: tx * TILE, y: ty * TILE, r: 22 + Math.floor(rand() * 10) });
  }
})();

// Hub Landmarks & Wayshrines
const IH_SHRINE     = { x: 26 * TILE, y: 24 * TILE, r: 54 };
const IH_WAYSHRINE  = { x: 21 * TILE, y: 24 * TILE, r: 30, map: 'ironhearth', name: 'Ironhearth Wayshrine' };
const IH_CHARTER    = { x: 26 * TILE, y: 19 * TILE, r: 28 };
const IH_LAMPS      = [[6,16],[12,16],[18,16],[24,16],[6,21],[12,21],[18,21],[24,21],[23,11],[29,11],[23,26],[29,26]].map(([tx, ty]) => ({ x: tx * TILE + 16, y: ty * TILE + 16 }));
const IH_TAVERN     = { x: 18 * TILE, y: 6 * TILE, w: 180, h: 105 };
const IH_FORGE      = { x: 34 * TILE, y: 6 * TILE, w: 150, h: 96 };

const WW_CAMPFIRE   = { x: 60 * TILE, y: 45 * TILE, r: 58 };
const WW_WAYSHRINE  = { x: 56 * TILE, y: 43 * TILE, r: 30, map: 'whispering_woods', name: "Ranger's Rest Wayshrine" };

// Portals / Zone Transitions
const PORTALS = [
  { id: 'ih_to_ww', map: 'ironhearth',       x: 3 * TILE,   y: 18 * TILE, r: 36, toMap: 'whispering_woods', toX: 114 * TILE, toY: 45 * TILE, label: '[E / A] Exit Gatewall to Whispering Woods', pill: '[E / A] Whispering Woods', icon: '🌲' },
  { id: 'ww_to_ih', map: 'whispering_woods', x: 117 * TILE, y: 45 * TILE, r: 36, toMap: 'ironhearth',       toX: 7 * TILE,   toY: 18 * TILE, label: '[E / A] Enter Ironhearth Gatewall',         pill: '[E / A] Ironhearth',       icon: '🏰' },
  { id: 'ww_to_sh', map: 'whispering_woods', x: 18 * TILE,  y: 72 * TILE, r: 36, toMap: 'slagborn_hollow',  toX: 8 * TILE,   toY: 18 * TILE, label: '[E / A] Enter Slagborn Hollow (Lv 6–8)',    pill: '[E / A] Slagborn Hollow',  icon: '⛏️' },
  { id: 'sh_to_ww', map: 'slagborn_hollow',  x: 4 * TILE,   y: 18 * TILE, r: 36, toMap: 'whispering_woods', toX: 21 * TILE,  toY: 72 * TILE, label: '[E / A] Exit to Cinder Run',                pill: '[E / A] Exit Shaft',       icon: '🚪' }
];

// Deepvein Shift Ledger (spawns in Slagborn Hollow after Foreman Varek falls)
const SHIFT_LEDGER = { map: 'slagborn_hollow', x: 36 * TILE, y: 15 * TILE, r: 28 };

// ==================== QUEST GIVERS & 7-QUEST STARTER ARC ====================
const QUEST_GIVERS = [
  {
    id: 'thorne', map: 'ironhearth', name: 'Marshal Thorne', title: 'Ironhearth Gatewall Captain',
    assetKey: 'npc_thorne', icon: '⚔️', color: '#f59e0b', accent: '#92400e',
    x: 8 * TILE, y: 16 * TILE, kind: 'npc',
    idleLine: 'Keep your Hearthcraft sharp. The cartels only tolerate Ironhearth because we hold the Hearthgate.'
  },
  {
    id: 'mira', map: 'ironhearth', name: 'Apothecary Mira', title: 'Forge Row Hearth-Alchemist',
    assetKey: 'npc_mira', icon: '🧪', color: '#34d399', accent: '#065f46',
    x: 34 * TILE, y: 11 * TILE, kind: 'npc',
    idleLine: 'Real Hearthbloom tinctures beat cartel cell-tonics every day of the week—and leave no Fallow behind.'
  },
  {
    id: 'board', map: 'ironhearth', name: 'Ironhearth Bounty Board', title: 'Repeatable Warrants & Contracts',
    assetKey: 'npc_board', icon: '📋', color: '#38bdf8', accent: '#1e3a8a',
    x: 31 * TILE, y: 23 * TILE, kind: 'board',
    idleLine: 'Townsfolk, caravans, and even cartel agents pin contracts here. Pick carefully who you trust.'
  },
  {
    id: 'tessa', map: 'whispering_woods', name: 'Lamplighter Tessa', title: "Ranger's Rest Waystone Keeper",
    assetKey: 'npc_tessa', icon: '🏮', color: '#fbbf24', accent: '#78350f',
    x: 62 * TILE, y: 43 * TILE, kind: 'npc',
    idleLine: 'Every waystone along Lamplight Road is lit by hand. Stick to the cobbles when you just want to travel.'
  }
];

const QUEST_DEFS = {
  q1_lamplight: {
    id: 'q1_lamplight', title: 'Lamplight Road', giverId: 'thorne', type: 'story', repeatable: false, prereq: null,
    objectives: [
      { id: 'kill_wolf', type: 'kill', target: 'wolf', label: 'Forest Wolves culled', required: 5 },
      { id: 'visit_rangers', type: 'visit', target: 'ww_rangers', label: "Check in at Ranger's Rest", required: 1 }
    ],
    dialogue: {
      offer: 'Step through the Gatewall onto Lamplight Road. Wolves have been creeping close to the timberline—cull five of them off the road, then check in at Ranger’s Rest so Tessa knows the waystones are clear.',
      progress: 'Follow Lamplight Road west to Ranger’s Rest, and thin out five Forest Wolves along the shoulders.',
      turnIn: 'Good work—and now that you’ve attuned the Ranger’s Rest Wayshrine, you can travel straight between Shrine Square and the woods. Take these boots.'
    },
    rewards: {
      xp: 160, gold: 35, tokens: 0, potions: 0, mats: null,
      gear: () => ({ uid: 'q1_boots_' + Date.now(), name: 'Lamplighter Striders', slot: 'boots', rarity: 'uncommon', level: Math.max(2, state.level), hp: 28, power: 5 })
    }
  },
  q2_hearthbloom: {
    id: 'q2_hearthbloom', title: 'Hearthbloom & Copper', giverId: 'mira', type: 'story', repeatable: false, prereq: null,
    objectives: [
      { id: 'gather_herb', type: 'gather', target: 'herb', label: 'Hearthbloom gathered', required: 3 },
      { id: 'gather_ore',  type: 'gather', target: 'ore',  label: 'Copper Veins mined',   required: 2 }
    ],
    dialogue: {
      offer: 'Hearth-alchemy runs on real roots and clean copper, not cartel cells. Gather three Hearthbloom sprigs and two Copper Veins out in Whispering Woods—plenty grow north near Mossgrave Mill.',
      progress: 'Check the clearings around Mossgrave Mill and the woods edges for Hearthbloom and Copper Veins.',
      turnIn: 'Clean, untouched by the Fallow! Here—three fresh Health Potions for your belt, plus spare mats for your pouch.'
    },
    rewards: { xp: 140, gold: 25, tokens: 0, potions: 3, mats: { herb: 4, ore: 4 }, gear: null }
  },
  q3_surveyors: {
    id: 'q3_surveyors', title: 'Surveyors at the Mill', giverId: 'tessa', type: 'story', repeatable: false, prereq: null,
    objectives: [
      { id: 'kill_surveyor', type: 'kill', target: 'surveyor', label: 'Meridian Surveyors driven off', required: 4 }
    ],
    dialogue: {
      offer: 'Meridian Grid’s survey crews have been snooping around Mossgrave Mill north of the road, staking pylon lines on Open Hearth land. Head north and drive off four Meridian Surveyors.',
      progress: 'Take the northern branch off Lamplight Road to Mossgrave Mill. Watch out—Meridian Surveyors attack on sight.',
      turnIn: 'That’ll keep Meridian’s pylons out of our timberline a little longer. Take this Hearth-forged weapon—you’ve earned it.'
    },
    rewards: {
      xp: 320, gold: 55, tokens: 0, potions: 0, mats: null,
      gear: () => {
        const cls = state.controlledId, lv = Math.max(3, state.level);
        if (cls === 'vanguard') return { uid: 'q3_wep_' + Date.now(), name: 'Hearth-Forged Cleaver', slot: 'weapon', rarity: 'uncommon', level: lv, power: 16, hp: 12 };
        if (cls === 'arcanist') return { uid: 'q3_wep_' + Date.now(), name: 'Waystone Focus Staff', slot: 'weapon', rarity: 'uncommon', level: lv, power: 19, hp: 8 };
        return { uid: 'q3_wep_' + Date.now(), name: 'Shrinekeeper’s Mace', slot: 'weapon', rarity: 'uncommon', level: lv, power: 17, hp: 10 };
      }
    }
  },
  q4_cinder: {
    id: 'q4_cinder', title: 'Cinder Run Scouts', giverId: 'tessa', type: 'story', repeatable: false, prereq: 'q3_surveyors',
    objectives: [
      { id: 'kill_slagborn', type: 'kill', target: 'slagborn', label: 'Slagborn defeated in Cinder Run', required: 5 }
    ],
    dialogue: {
      offer: 'South along the burned-out stream—Cinder Run—runaway Deepvein miners calling themselves the Slagborn have set up camp. Their scouts won’t bother travelers, but their enforcers are raiding every wagon. Defeat five Slagborn to push them back toward their shaft.',
      progress: 'Head south from Ranger’s Rest into Cinder Run and defeat five Slagborn Scouts or Enforcers.',
      turnIn: 'I hate fighting runaway miners, truly—Deepvein broke them first. Marshal Thorne wants to see you in Ironhearth about their foreman, and I have one more favor to ask when you’re ready.'
    },
    rewards: {
      xp: 450, gold: 70, tokens: 0, potions: 0, mats: null,
      gear: () => ({ uid: 'q4_ring_' + Date.now(), name: 'Cinder-Forged Band', slot: 'ring', rarity: 'uncommon', level: Math.max(4, state.level), power: 9, hp: 22 })
    }
  },
  q5_grimfang: {
    id: 'q5_grimfang', title: 'Wanted: Grimfang', giverId: 'board', type: 'bounty', repeatable: true, prereq: null,
    objectives: [
      { id: 'kill_grimfang', type: 'kill', target: 'grimfang', label: 'Grimfang the Stalker slain', required: 1 }
    ],
    dialogue: {
      offer: 'BOUNTY WARRANT: A massive alpha wolf—"Grimfang the Stalker"—drank from a Fallow-tainted spring in the northwest hollow. Put the beast down before the blight spreads.',
      progress: 'Track Grimfang to Grimfang’s Den in the northwest corner of Whispering Woods. Interrupt its Rending Howl!',
      turnIn: 'Warrant stamped and paid! Claim your Rare Stalker’s Fang Band and a Dungeon Token. This bounty repeats whenever Grimfang returns.'
    },
    rewards: {
      xp: 550, gold: 90, tokens: 1, potions: 0, mats: null,
      gear: () => ({ uid: 'q5_ring_' + Date.now(), name: 'Stalker’s Fang Band', slot: 'ring', rarity: 'rare', level: Math.max(5, state.level), power: 13, hp: 30 })
    }
  },
  q6_varek: {
    id: 'q6_varek', title: 'Foreman Varek', giverId: 'thorne', type: 'story', repeatable: false, prereq: 'q4_cinder',
    objectives: [
      { id: 'kill_varek', type: 'kill', target: 'varek', label: 'Foreman Varek defeated', required: 1 }
    ],
    dialogue: {
      offer: 'The Slagborn are led by Foreman Varek, a former Deepvein shift-boss holed up in a collapsed side-shaft at the far west end of Cinder Run. Enter Slagborn Hollow, dodge his Earthshatter charges, interrupt his Blight Volley, and end his raids.',
      progress: 'Slagborn Hollow lies at the western end of Cinder Run. Use [R / R2] Regroup to pull your party out of Earthshatter!',
      turnIn: 'Varek was a good foreman before Deepvein sealed his crew in. Still, Ironhearth’s roads are safe again. Wear this Rare armor with pride.'
    },
    rewards: {
      xp: 800, gold: 140, tokens: 2, potions: 0, mats: null,
      gear: () => {
        const isPlate = state.controlledId === 'vanguard';
        return { uid: 'q6_chest_' + Date.now(), name: isPlate ? 'Open Hearth Bulwark' : 'Open Hearth Vestments', slot: 'armor', rarity: 'rare', level: Math.max(6, state.level), hp: isPlate ? 82 : 58, power: isPlate ? 12 : 16 };
      }
    }
  },
  q7_ledger: {
    id: 'q7_ledger', title: 'The Sealed Crew', giverId: 'tessa', type: 'story', repeatable: false, prereq: 'q4_cinder',
    objectives: [
      { id: 'inspect_ledger', type: 'inspect', target: 'shift_ledger', label: 'Deepvein Shift Ledger inspected', required: 1 }
    ],
    dialogue: {
      offer: 'Word is Foreman Varek only walked out because Deepvein refused to dig out a collapsed crew. When you defeat him in Slagborn Hollow, look for the Deepvein Shift Ledger in his chamber—Ironhearth deserves to know the truth.',
      progress: 'Defeat Foreman Varek in Slagborn Hollow, then inspect the Deepvein Shift Ledger that appears in his chamber.',
      turnIn: 'Written off as "acceptable yield loss"... Every name in that ledger needs to be read aloud at Charter Hall. Take this Rare weapon—we’re going to need you when we push into Thornmere Vale.'
    },
    rewards: {
      xp: 650, gold: 110, tokens: 0, potions: 0, mats: null,
      gear: () => {
        const cls = state.controlledId, lv = Math.max(6, state.level);
        if (cls === 'vanguard') return { uid: 'q7_wep_' + Date.now(), name: 'Charter Guard Greatsword', slot: 'weapon', rarity: 'rare', level: lv, power: 24, hp: 18 };
        if (cls === 'arcanist') return { uid: 'q7_wep_' + Date.now(), name: 'Hearthfire Runestaff', slot: 'weapon', rarity: 'rare', level: lv, power: 28, hp: 12 };
        return { uid: 'q7_wep_' + Date.now(), name: 'Dawnlight Censer-Mace', slot: 'weapon', rarity: 'rare', level: lv, power: 25, hp: 16 };
      }
    }
  }
};
const QUEST_ORDER = ['q1_lamplight', 'q2_hearthbloom', 'q3_surveyors', 'q4_cinder', 'q5_grimfang', 'q6_varek', 'q7_ledger'];

// ==================== XP CURVE (Slower Authentic Lv 1-6) ====================
function getXpForLevel(lv) {
  const table = [0, 250, 600, 1100, 1800, 2700, 3800, 5100, 6600, 8300];
  if (lv < table.length) return table[lv];
  return Math.round(8300 + (lv - 9) * 2000);
}

// ==================== CLASS DEFINITIONS ====================
const CLASS_DEFS = {
  vanguard: {
    id: 'vanguard', name: 'Vanguard', role: 'Tank', color: '#f59e0b',
    resName: 'Rage', resColor: '#ef4444', maxRes: 100,
    baseHp: 195, hpPerLv: 30, basePower: 14, powerPerLv: 3.2, range: 56,
    skills: [
      { id: 'shieldSlam',  name: 'Shield Slam',  icon: '🛡️', cd: 4.0,  cost: 0,  rageGain: 18, range: 62,  desc: 'Heavy slam + high threat. Builds Rage.' },
      { id: 'cleave',      name: 'Cleave',       icon: '🪓', cd: 6.0,  cost: 20, range: 88,  desc: 'AoE sweep hitting all nearby foes.' },
      { id: 'battleShout', name: 'Battle Shout', icon: '📯', cd: 16.0, cost: 15, range: 0,   desc: '+25% Party Power for 12s.' },
      { id: 'taunt',       name: 'Taunt',        icon: '🤬', cd: 8.0,  cost: 0,  range: 185, desc: 'Forces target to attack Vanguard.' },
      { id: 'shieldBash',  name: 'Shield Bash',  icon: '👊', cd: 9.0,  cost: 10, range: 68,  desc: 'Interrupts enemy spellcasting.' },
      { id: 'aegisWall',   name: 'Aegis Wall',   icon: '🏰', cd: 25.0, cost: 0,  range: 0,   desc: '50% damage reduction for 8s.' }
    ]
  },
  arcanist: {
    id: 'arcanist', name: 'Arcanist', role: 'DPS', color: '#22d3ee',
    resName: 'Mana', resColor: '#3b82f6', maxRes: 120,
    baseHp: 124, hpPerLv: 17, basePower: 19, powerPerLv: 4.2, range: 235,
    skills: [
      { id: 'fireball',       name: 'Fireball',        icon: '🔥', cd: 2.5,  cost: 14, range: 255, castTime: 1.0, desc: '1.0s Hearthcraft cast. Heavy fire bolt + burn.' },
      { id: 'frostNova',      name: 'Frost Nova',      icon: '❄️', cd: 8.5,  cost: 20, range: 135, desc: 'AoE frost blast + slows nearby foes.' },
      { id: 'arcaneMissiles', name: 'Arcane Missiles', icon: '🔮', cd: 5.5,  cost: 18, range: 255, desc: 'Instant volley of 3 arcane bolts.' },
      { id: 'blinkBarrier',   name: 'Arcane Barrier',  icon: '✨', cd: 14.0, cost: 18, range: 0,   desc: 'Protective barrier (-35% dmg, 8s).' },
      { id: 'counterspell',   name: 'Counterspell',    icon: '🚫', cd: 10.0, cost: 12, range: 260, desc: 'Interrupts enemy spellcasting.' },
      { id: 'meteor',         name: 'Meteor',          icon: '☄️', cd: 24.0, cost: 32, range: 260, desc: 'Massive AoE meteor impact.' }
    ]
  },
  mender: {
    id: 'mender', name: 'Mender', role: 'Healer', color: '#fef08a',
    resName: 'Mana', resColor: '#3b82f6', maxRes: 140,
    baseHp: 138, hpPerLv: 20, basePower: 16, powerPerLv: 3.6, range: 215,
    skills: [
      { id: 'flashHeal',       name: 'Flash Heal',        icon: '💚', cd: 2.8,  cost: 18, range: 260, desc: 'Heals selected or lowest HP ally.' },
      { id: 'renew',           name: 'Renew',             icon: '🌿', cd: 5.5,  cost: 14, range: 260, desc: 'Heal-over-time on target ally.' },
      { id: 'smite',           name: 'Smite',             icon: '⚡', cd: 2.0,  cost: 10, range: 235, desc: 'Radiant bolt against enemies.' },
      { id: 'prayerOfHealing', name: 'Prayer of Healing', icon: '☀️', cd: 10.0, cost: 26, range: 280, desc: 'Heals the entire party.' },
      { id: 'silenceDispel',   name: 'Silence',           icon: '🔕', cd: 11.0, cost: 12, range: 245, desc: 'Interrupts enemy spellcasting.' },
      { id: 'divineHalo',      name: 'Divine Halo',       icon: '👼', cd: 25.0, cost: 34, range: 300, desc: 'Big party heal + protective shield.' }
    ]
  }
};

// ==================== GAME STATE ====================
const state = {
  mapId: 'ironhearth',
  lastSubzoneId: null,
  level: 1, xp: 0, xpToNext: 250,
  gold: 25, dust: 0, tokens: 0,
  potions: 2, potionCd: 0,
  materials: { herb: 0, ore: 0 },
  wayshrines: { ironhearth: true, rangers_rest: false },
  varekDefeated: false,
  controlledId: 'vanguard',
  stance: 'ENGAGE',
  targetEnemyId: null,
  selectedAllyId: null,
  playerCast: null,
  aiOptions: { autoInterrupt: true, autoTaunt: true, aggressiveDps: true },
  quests: { active: {}, completed: {} },
  trackerCollapsed: false,
  activeQuestModalCtx: null,
  party: [], enemies: [], nodes: [],
  projectiles: [], telegraphs: [], floatingTexts: [], particles: [], delayed: [],
  bag: [],
  camera: { x: 0, y: 0 },
  time: 0,
  resetArmed: false
};

// ==================== INIT, SPAWNING, SAVE & LOAD ====================
function createPartyMember(classId, x, y) {
  const def = CLASS_DEFS[classId];
  return {
    id: classId, name: def.name, role: def.role,
    x, y, hp: def.baseHp, maxHp: def.baseHp,
    res: def.resName === 'Rage' ? 0 : def.maxRes, maxRes: def.maxRes,
    cooldowns: [0, 0, 0, 0, 0, 0], autoTimer: 0,
    buffs: { shout: 0, aegis: 0, renew: 0, shield: 0 },
    equipment: { weapon: null, armor: null, boots: null, ring: null },
    facing: 1, animPhase: Math.random() * 4
  };
}

function getMemberStats(m) {
  const def = CLASS_DEFS[m.id];
  const lvHp = (state.level - 1) * def.hpPerLv;
  const lvPow = (state.level - 1) * def.powerPerLv;
  let bonusHp = 0, bonusPow = 0;
  ['weapon', 'armor', 'boots', 'ring'].forEach(slot => {
    const it = m.equipment[slot];
    if (it) { bonusHp += (it.hp || 0); bonusPow += (it.power || 0); }
  });
  let power = def.basePower + lvPow + bonusPow;
  if (m.buffs.shout > 0) power *= 1.25;
  return { maxHp: Math.round(def.baseHp + lvHp + bonusHp), power };
}

function recalcPartyMaxStats(fullHeal = false) {
  state.party.forEach(m => {
    m.maxHp = getMemberStats(m).maxHp;
    if (fullHeal) { m.hp = m.maxHp; m.res = CLASS_DEFS[m.id].resName === 'Rage' ? 0 : m.maxRes; }
    else m.hp = Math.min(m.hp, m.maxHp);
  });
}

function makeEnemy(id, map, name, kind, spriteKey, level, tx, ty, tier, disposition) {
  const hpMult = tier === 'boss' ? 8.0 : tier === 'rare' ? 3.5 : 1;
  const dmgMult = tier === 'boss' ? 1.9 : tier === 'rare' ? 1.4 : 1;
  const maxHp = Math.round((72 + level * 34) * hpMult);
  const x = tx * TILE, y = ty * TILE;
  return {
    id, map, name, kind, spriteKey, level, tier, disposition,
    x, y, homeX: x, homeY: y,
    hp: maxHp, maxHp,
    damage: Math.round((8 + level * 2.6) * dmgMult),
    alive: true, respawnTimer: 0, inCombat: false, evading: false,
    threat: { vanguard: 0, arcanist: 0, mender: 0 },
    attackTimer: 0, cast: null,
    specialTimer: tier === 'boss' ? 5.5 : 8,
    aoeTimer: tier === 'boss' ? 8.5 : 999,
    stunTimer: 0, slowTimer: 0, burnTimer: 0, burnDmg: 0,
    patrolAngle: Math.random() * Math.PI * 2, patrolTimer: 1.5 + Math.random() * 2.5,
    facing: -1, animPhase: Math.random() * 4
  };
}

function spawnWorldEntities() {
  state.enemies = [];
  state.nodes = [];

  // ---- WHISPERING WOODS ----
  // Forest Wolves (Yellow / Neutral, Lv 1-2) — kept well off Lamplight Road!
  [[104,31],[94,34],[106,56],[92,58],[82,56],[72,33],[46,32],[44,56]].forEach(([tx, ty], i) => {
    state.enemies.push(makeEnemy(`ww_wolf_${i}`, 'whispering_woods', 'Forest Wolf', 'wolf', 'sprite_wolf', 1 + (i % 2), tx, ty, 'normal', 'neutral'));
  });

  // Mossgrave Mill (North, Lv 2-3) — Neutral Boars + Hostile Meridian Surveyors
  [[68,20],[74,14],[88,28],[92,16]].forEach(([tx, ty], i) => {
    state.enemies.push(makeEnemy(`ww_boar_${i}`, 'whispering_woods', 'Forest Boar', 'boar', 'sprite_boar', 2 + (i % 2), tx, ty, 'normal', 'neutral'));
  });
  [[76,22],[84,18],[86,24],[72,26],[90,22]].forEach(([tx, ty], i) => {
    state.enemies.push(makeEnemy(`ww_surv_${i}`, 'whispering_woods', 'Meridian Surveyor', 'surveyor', 'sprite_surveyor', 2 + (i % 2), tx, ty, 'normal', 'hostile'));
  });

  // Cinder Run (South, Lv 3-5) — Neutral Slagborn Scouts + Hostile Slagborn Enforcers
  [[66,64],[52,62],[44,64],[36,62],[48,80]].forEach(([tx, ty], i) => {
    state.enemies.push(makeEnemy(`ww_scout_${i}`, 'whispering_woods', 'Slagborn Scout', 'slagborn', 'sprite_slagborn', 3 + (i % 2), tx, ty, 'normal', 'neutral'));
  });
  [[56,78],[40,78],[30,78],[26,66],[32,68]].forEach(([tx, ty], i) => {
    state.enemies.push(makeEnemy(`ww_enf_${i}`, 'whispering_woods', 'Slagborn Enforcer', 'slagborn', 'sprite_slagborn', 4 + (i % 2), tx, ty, 'normal', 'hostile'));
  });

  // Grimfang's Den (Northwest, Lv 5 Elite)
  [[20,25],[28,17]].forEach(([tx, ty], i) => {
    state.enemies.push(makeEnemy(`ww_denwolf_${i}`, 'whispering_woods', 'Fallow-Touched Wolf', 'wolf', 'sprite_wolf', 4, tx, ty, 'normal', 'hostile'));
  });
  state.enemies.push(makeEnemy('rare_grimfang', 'whispering_woods', 'Grimfang the Stalker', 'grimfang', 'sprite_grimfang', 5, 22, 19, 'rare', 'hostile'));

  // ---- SLAGBORN HOLLOW (Lv 6-8 Dungeon) ----
  [[15,14],[15,22],[22,18],[24,13],[24,23]].forEach(([tx, ty], i) => {
    state.enemies.push(makeEnemy(`sh_guard_${i}`, 'slagborn_hollow', 'Slagborn Shaft-Guard', 'slagborn', 'sprite_slagborn', 6, tx, ty, 'normal', 'hostile'));
  });
  state.enemies.push(makeEnemy('boss_varek', 'slagborn_hollow', 'Foreman Varek', 'varek', 'sprite_varek', 7, 34, 18, 'boss', 'hostile'));

  // ---- GATHERING NODES (Hearthbloom & Copper) ----
  [
    { map: 'whispering_woods', tx: 102, ty: 36, type: 'herb', name: 'Hearthbloom' },
    { map: 'whispering_woods', tx: 88,  ty: 33, type: 'herb', name: 'Hearthbloom' },
    { map: 'whispering_woods', tx: 70,  ty: 16, type: 'herb', name: 'Hearthbloom' },
    { map: 'whispering_woods', tx: 93,  ty: 25, type: 'ore',  name: 'Copper Vein' },
    { map: 'whispering_woods', tx: 68,  ty: 28, type: 'ore',  name: 'Copper Vein' },
    { map: 'whispering_woods', tx: 70,  ty: 58, type: 'herb', name: 'Hearthbloom' },
    { map: 'whispering_woods', tx: 46,  ty: 82, type: 'ore',  name: 'Copper Vein' },
    { map: 'whispering_woods', tx: 28,  ty: 80, type: 'ore',  name: 'Copper Vein' },
    { map: 'whispering_woods', tx: 34,  ty: 15, type: 'herb', name: 'Hearthbloom' }
  ].forEach((n, i) => state.nodes.push({ id: `node_${i}`, map: n.map, x: n.tx * TILE, y: n.ty * TILE, type: n.type, name: n.name, respawn: 0 }));
  indexEnemies();
}

function initNewGame() {
  state.mapId = 'ironhearth'; state.lastSubzoneId = null;
  state.level = 1; state.xp = 0; state.xpToNext = getXpForLevel(1);
  state.gold = 25; state.dust = 0; state.tokens = 0;
  state.potions = 2; state.potionCd = 0;
  state.materials = { herb: 0, ore: 0 };
  state.wayshrines = { ironhearth: true, rangers_rest: false };
  state.varekDefeated = false;
  state.controlledId = 'vanguard'; state.stance = 'ENGAGE';
  state.bag = []; state.playerCast = null;
  state.quests = { active: {}, completed: {} };
  state.party = [
    createPartyMember('vanguard', 16 * TILE, 18 * TILE),
    createPartyMember('arcanist', 17.5 * TILE, 19 * TILE),
    createPartyMember('mender',   17.5 * TILE, 17 * TILE)
  ];
  recalcPartyMaxStats(true);
  spawnWorldEntities();
}


function saveGame(showMsg = false) {
  try {
    const payload = {
      mapId: state.mapId, level: state.level, xp: state.xp, xpToNext: state.xpToNext,
      gold: state.gold, dust: state.dust, tokens: state.tokens,
      potions: state.potions, materials: state.materials,
      wayshrines: state.wayshrines, varekDefeated: state.varekDefeated,
      controlledId: state.controlledId, aiOptions: state.aiOptions,
      bag: state.bag, quests: state.quests, trackerCollapsed: state.trackerCollapsed,
      party: state.party.map(m => ({ id: m.id, x: m.x, y: m.y, equipment: m.equipment }))
    };
    if (state.character) { Profile.writeSave(state.character.id, payload); Profile.touchChar(state.character.id, { level: state.level, mapId: state.mapId, played: Date.now() }); }
    if (showMsg) showToast('💾 Game Saved Offline!');
  } catch (e) {}
}

function loadGame(data) {
  try {
    initNewGame();
    if (!data) return;
    state.mapId = MAPS[data.mapId] ? data.mapId : 'ironhearth';
    state.level = data.level || 1; state.xp = data.xp || 0; state.xpToNext = getXpForLevel(state.level);
    state.gold = data.gold ?? 25; state.dust = data.dust || 0; state.tokens = data.tokens || 0;
    state.potions = data.potions ?? 2;
    if (data.materials) state.materials = { herb: data.materials.herb || 0, ore: data.materials.ore || 0 };
    if (data.wayshrines) state.wayshrines = { ironhearth: true, rangers_rest: !!data.wayshrines.rangers_rest };
    state.varekDefeated = !!data.varekDefeated;
    state.controlledId = data.controlledId || 'vanguard';
    if (data.aiOptions) state.aiOptions = { ...state.aiOptions, ...data.aiOptions };
    if (Array.isArray(data.bag)) state.bag = data.bag;
    if (data.quests) state.quests = { active: data.quests.active || {}, completed: data.quests.completed || {} };
    if (typeof data.trackerCollapsed === 'boolean') state.trackerCollapsed = data.trackerCollapsed;
    if (Array.isArray(data.party)) {
      data.party.forEach(saved => {
        const m = state.party.find(p => p.id === saved.id);
        if (m) {
          m.x = saved.x ?? m.x; m.y = saved.y ?? m.y;
          m.equipment = { weapon: null, armor: null, boots: null, ring: null, ...(saved.equipment || {}) };
        }
      });
    }
    recalcPartyMaxStats(true);
  } catch (e) { initNewGame(); }
}

// ---- characters: the chosen main (name/class/look) layered over the save ----
function applyIdentity(meta) {
  const m = state.party.find(p => p.id === meta.classId);
  if (m) { m.name = meta.name; m.look = meta.look; }
}
function beginCharacter(meta, freshSave = false) {
  state.character = meta;
  Profile.setLastChar(meta.id);
  const data = freshSave ? null : Profile.readSave(meta.id);
  loadGame(data);
  if (!data) state.controlledId = meta.classId;
  applyIdentity(meta);
  recalcPartyMaxStats(true);
  state.targetEnemyId = null; state.playerCast = null;
  buildHotbar(); renderQuestTracker(); applyHudMode(); closeModals();
  const p = getPlayer(), map = MAPS[state.mapId];
  state.camera.x = Math.max(0, Math.min(map.w - canvas.width, p.x - canvas.width / 2));
  state.camera.y = Math.max(0, Math.min(map.h - canvas.height, p.y - canvas.height / 2));
  if (!data) saveGame(false);
}
function returnToTitle() { saveGame(false); closeModals(); showTitle('main'); }

// ==================== MAP TRANSITIONS, WAYSHRINES & SUBZONES ====================
function transitionToMap(mapId, x, y, toastMsg = null) {
  state.mapId = mapId;
  state.targetEnemyId = null;
  state.playerCast = null;
  state.projectiles = [];
  state.telegraphs = [];
  state.delayed = [];
  state.party.forEach((m, i) => { m.x = x; m.y = y + (i - 1) * 28; });
  const map = MAPS[mapId];
  state.camera.x = Math.max(0, Math.min(map.w - canvas.width, x - canvas.width / 2));
  state.camera.y = Math.max(0, Math.min(map.h - canvas.height, y - canvas.height / 2));
  state.lastSubzoneId = null;
  if (toastMsg) showToast(toastMsg);
  saveGame(false);
}

function fastTravelWayshrine(dest) {
  if (dest === 'ironhearth') {
    closeModals();
    transitionToMap('ironhearth', IH_WAYSHRINE.x, IH_WAYSHRINE.y + 42, '✨ Wayshrine Travel: Ironhearth Shrine Square');
  } else if (dest === 'rangers_rest' && state.wayshrines.rangers_rest) {
    closeModals();
    transitionToMap('whispering_woods', WW_WAYSHRINE.x, WW_WAYSHRINE.y + 42, "✨ Wayshrine Travel: Ranger's Rest");
  }
}

function checkSubzoneBanner() {
  const p = getPlayer();
  const map = MAPS[state.mapId];
  const sz = map.subzones.find(s => p.x >= s.x1 && p.x <= s.x2 && p.y >= s.y1 && p.y <= s.y2) || map.subzones[0];
  if (sz && sz.id !== state.lastSubzoneId) {
    state.lastSubzoneId = sz.id;
    document.getElementById('subzoneTitle').textContent = sz.name;
    document.getElementById('subzoneSub').textContent = sz.sub;
    const b = document.getElementById('subzoneBanner');
    b.classList.remove('opacity-0', '-translate-y-2');
    b.classList.add('opacity-100', 'translate-y-0');
    clearTimeout(checkSubzoneBanner._t);
    checkSubzoneBanner._t = setTimeout(() => {
      b.classList.add('opacity-0', '-translate-y-2');
      b.classList.remove('opacity-100', 'translate-y-0');
    }, 2600);

    // Ranger's Rest Discovery & Quest 1 Hook
    if (sz.id === 'ww_rangers') {
      if (!state.wayshrines.rangers_rest) {
        state.wayshrines.rangers_rest = true;
        showToast("🏮 Discovered Ranger's Rest Wayshrine! Fast travel unlocked.");
        saveGame(false);
      }
      updateQuestProgress('visit', 'ww_rangers');
    }
  }
}

// ==================== QUEST ENGINE ====================
function isQuestObjectivesDone(qId) {
  const def = QUEST_DEFS[qId], act = state.quests.active[qId];
  if (!def || !act) return false;
  return def.objectives.every(o => (act.progress[o.id] || 0) >= o.required);
}

function isQuestAvailable(qId) {
  const def = QUEST_DEFS[qId];
  if (!def || state.quests.active[qId]) return false;
  if (!def.repeatable && state.quests.completed[qId]) return false;
  if (def.prereq && !state.quests.completed[def.prereq]) return false;
  return true;
}

let questVersion = 0; const _qsCache = {};
function getNpcQuestStatus(npcId) {
  const c = _qsCache[npcId]; if (c && c.v === questVersion) return c.s;
  const s = _computeNpcQuestStatus(npcId); _qsCache[npcId] = { v: questVersion, s }; return s;
}
function _computeNpcQuestStatus(npcId) {
  const npcQuests = QUEST_ORDER.map(id => QUEST_DEFS[id]).filter(q => q.giverId === npcId);
  for (const q of npcQuests) if (state.quests.active[q.id] && isQuestObjectivesDone(q.id)) return { marker: '?', color: '#facc15', questId: q.id, mode: 'turnIn' };
  for (const q of npcQuests) if (isQuestAvailable(q.id) && !q.repeatable) return { marker: '!', color: '#facc15', questId: q.id, mode: 'offer' };
  for (const q of npcQuests) if (isQuestAvailable(q.id) && q.repeatable) return { marker: '!', color: '#38bdf8', questId: q.id, mode: 'offer' };
  for (const q of npcQuests) if (state.quests.active[q.id]) return { marker: '?', color: '#cbd5e1', questId: q.id, mode: 'progress' };
  return { marker: null, color: null, questId: null, mode: 'idle' };
}

function updateQuestProgress(eventType, targetKey) {
  let changed = false;
  Object.keys(state.quests.active).forEach(qId => {
    const def = QUEST_DEFS[qId], act = state.quests.active[qId];
    if (!def || !act) return;
    const wasDone = isQuestObjectivesDone(qId);
    def.objectives.forEach(obj => {
      if (obj.type === eventType && obj.target === targetKey) {
        const cur = act.progress[obj.id] || 0;
        if (cur < obj.required) {
          act.progress[obj.id] = cur + 1;
          changed = true;
          showToast(`📜 ${def.title}: ${obj.label} (${act.progress[obj.id]}/${obj.required})`);
        }
      }
    });
    if (!wasDone && isQuestObjectivesDone(qId)) {
      const p = getPlayer();
      spawnText(p.x, p.y - 44, `QUEST COMPLETE: ${def.title}!`, '#facc15', 15);
      showToast(`⭐ Quest Ready to Turn In: ${def.title}!`);
    }
  });
  if (changed) { renderQuestTracker(); saveGame(false); }
}

function acceptQuest(qId) {
  const def = QUEST_DEFS[qId]; if (!def || !isQuestAvailable(qId)) return;
  const progress = {};
  def.objectives.forEach(o => {
    // Auto-credit Ranger's Rest visit if already discovered
    if (o.type === 'visit' && o.target === 'ww_rangers' && state.wayshrines.rangers_rest) progress[o.id] = 1;
    else progress[o.id] = 0;
  });
  state.quests.active[qId] = { progress };
  showToast(`📜 Accepted: ${def.title}`);
  renderQuestTracker(); saveGame(false); closeModals();
}

function turnInQuest(qId) {
  const def = QUEST_DEFS[qId]; if (!def || !isQuestObjectivesDone(qId)) return;
  delete state.quests.active[qId];
  state.quests.completed[qId] = (state.quests.completed[qId] || 0) + 1;
  const r = def.rewards;
  if (r.gold) state.gold += r.gold;
  if (r.tokens) state.tokens += r.tokens;
  if (r.potions) state.potions += r.potions;
  if (r.mats) { state.materials.herb += (r.mats.herb || 0); state.materials.ore += (r.mats.ore || 0); }
  let gearName = null;
  if (typeof r.gear === 'function') { const item = r.gear(); state.bag.push(item); gearName = item.name; }
  if (r.xp) gainXp(r.xp);
  const p = getPlayer();
  spawnParticles(p.x, p.y, '#facc15', 22);
  spawnText(p.x, p.y - 42, `TURNED IN: ${def.title}`, '#facc15', 15);
  showToast(`🏆 Completed ${def.title}! ${gearName ? `Looted ${gearName}` : `+${r.xp} XP`}`);
  renderQuestTracker(); saveGame(false); closeModals();
}

function openNpcQuestModal(npcId) {
  const npc = QUEST_GIVERS.find(n => n.id === npcId); if (!npc) return;
  const st = getNpcQuestStatus(npcId);
  state.activeQuestModalCtx = { npcId, questId: st.questId, mode: st.mode };
  const img = AssetManager.get(npc.assetKey);
  document.getElementById('qModalPortrait').innerHTML = img ? `<img src="${img.src}" class="w-full h-full object-contain pixel-art p-0.5" />` : `<span class="text-2xl">${npc.icon}</span>`;
  document.getElementById('qModalNpcName').textContent = npc.name;
  document.getElementById('qModalNpcTitle').textContent = npc.title;
  const body = document.getElementById('qModalBody'), footer = document.getElementById('qModalFooter');

  if (st.mode === 'idle' || !st.questId) {
    body.innerHTML = `<p class="text-slate-200 leading-relaxed italic">"${npc.idleLine}"</p><div class="text-[11px] text-slate-400 pt-2 border-t border-slate-800">No active quests available from ${npc.name} right now.</div>`;
    footer.innerHTML = `<button onclick="closeModals()" class="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-bold text-xs">Close [Esc]</button>`;
  } else {
    const q = QUEST_DEFS[st.questId], act = state.quests.active[q.id];
    const badgeHtml = q.repeatable ? `<span class="px-2 py-0.5 rounded bg-sky-900/80 text-sky-300 border border-sky-500/40 text-[10px] font-bold">REPEATABLE BOUNTY</span>` : `<span class="px-2 py-0.5 rounded bg-amber-900/70 text-amber-300 border border-amber-500/40 text-[10px] font-bold">STORY QUEST</span>`;
    const dialogText = st.mode === 'offer' ? q.dialogue.offer : st.mode === 'turnIn' ? q.dialogue.turnIn : q.dialogue.progress;
    const objHtml = q.objectives.map(o => {
      const cur = act ? (act.progress[o.id] || 0) : 0, done = cur >= o.required;
      return `<div class="flex items-center justify-between py-1 px-2 rounded-lg bg-slate-950/70 border ${done ? 'border-emerald-500/50 text-emerald-300' : 'border-slate-800 text-slate-200'}"><span>${done ? '✅' : '▫️'} ${o.label}</span><span class="font-mono font-bold">${st.mode === 'offer' ? `0 / ${o.required}` : `${cur} / ${o.required}`}</span></div>`;
    }).join('');
    const r = q.rewards, rewardCards = [];
    if (r.xp) rewardCards.push(`<div class="px-2.5 py-1.5 rounded-lg bg-violet-950/70 border border-violet-500/40 text-violet-200 font-mono font-bold">+${r.xp} XP</div>`);
    if (r.gold) rewardCards.push(`<div class="px-2.5 py-1.5 rounded-lg bg-amber-950/70 border border-amber-500/40 text-amber-300 font-mono font-bold">🪙 ${r.gold}g</div>`);
    if (r.tokens) rewardCards.push(`<div class="px-2.5 py-1.5 rounded-lg bg-sky-950/70 border border-sky-500/40 text-sky-300 font-mono font-bold">💠 ${r.tokens} Token${r.tokens > 1 ? 's' : ''}</div>`);
    if (r.potions) rewardCards.push(`<div class="px-2.5 py-1.5 rounded-lg bg-rose-950/70 border border-rose-500/40 text-rose-200 font-bold">🧪 ${r.potions}× Health Potion</div>`);
    if (r.mats) rewardCards.push(`<div class="px-2.5 py-1.5 rounded-lg bg-emerald-950/70 border border-emerald-500/40 text-emerald-200 font-bold">🌿 +${r.mats.herb} Herb &amp; ⛏️ +${r.mats.ore} Copper</div>`);
    if (typeof r.gear === 'function') {
      const it = r.gear(), ic = it.slot === 'weapon' ? '🗡️' : it.slot === 'boots' ? '🥾' : it.slot === 'ring' ? '💍' : '🛡️';
      rewardCards.push(`<div class="px-2.5 py-1.5 rounded-lg bg-slate-900 border font-bold rarity-${it.rarity}">${ic} ${it.name} <span class="text-[10px] text-slate-300 font-normal">(${it.power ? `+${it.power} Pwr ` : ''}${it.hp ? `+${it.hp} HP` : ''})</span></div>`);
    }
    body.innerHTML = `<div class="flex items-center justify-between gap-2"><h3 class="text-base font-extrabold text-slate-100">${q.title}</h3>${badgeHtml}</div>
      <p class="text-slate-200 leading-relaxed bg-slate-900/70 p-3 rounded-xl border border-slate-800">"${dialogText}"</p>
      <div class="space-y-1.5"><div class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Objectives</div>${objHtml}</div>
      <div class="space-y-1.5"><div class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Rewards</div><div class="flex flex-wrap gap-1.5 text-[11px]">${rewardCards.join('')}</div></div>`;
    footer.innerHTML = st.mode === 'offer'
      ? `<button onclick="closeModals()" class="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs">Decline</button><button onclick="acceptQuest('${q.id}')" class="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs shadow-lg">Accept Quest [E / A]</button>`
      : st.mode === 'turnIn'
      ? `<button onclick="turnInQuest('${q.id}')" class="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs shadow-lg">Complete &amp; Claim Rewards [E / A]</button>`
      : `<button onclick="closeModals()" class="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-bold text-xs">On It [E / Esc]</button>`;
  }
  closeModals(false);
  document.getElementById('questModal').classList.remove('hidden');
}

function openLoreModal(title, html) {
  closeModals();
  document.getElementById('loreTitle').textContent = title;
  document.getElementById('loreBody').innerHTML = html;
  document.getElementById('loreModal').classList.remove('hidden');
}

function toggleQuestTracker() { state.trackerCollapsed = !state.trackerCollapsed; renderQuestTracker(); saveGame(false); }

function renderQuestTracker() {
  questVersion++;
  const activeIds = Object.keys(state.quests.active);
  document.getElementById('trackerCount').textContent = activeIds.length;
  document.getElementById('questTrackerWrap').dataset.empty = activeIds.length ? '0' : '1';
  const body = document.getElementById('questTrackerBody'), chev = document.getElementById('trackerChevron');
  if (state.trackerCollapsed) { body.classList.add('hidden'); chev.textContent = '◀'; return; }
  body.classList.remove('hidden'); chev.textContent = '▼';
  if (activeIds.length === 0) {
    body.innerHTML = `<div class="text-slate-400 text-[10px] leading-snug">No active quests. Visit <b class="text-amber-300">Marshal Thorne</b>, <b class="text-emerald-300">Apothecary Mira</b>, or <b class="text-amber-200">Lamplighter Tessa</b>!</div>`;
    return;
  }
  body.innerHTML = activeIds.map(qId => {
    const def = QUEST_DEFS[qId], act = state.quests.active[qId]; if (!def || !act) return '';
    const ready = isQuestObjectivesDone(qId), giver = QUEST_GIVERS.find(g => g.id === def.giverId);
    const objs = def.objectives.map(o => {
      const cur = act.progress[o.id] || 0, done = cur >= o.required;
      return `<div class="flex justify-between text-[10px] ${done ? 'text-emerald-300 line-through opacity-80' : 'text-slate-300'}"><span class="truncate pr-1">• ${o.label}</span><span class="font-mono font-bold shrink-0">${cur}/${o.required}</span></div>`;
    }).join('');
    return `<div class="rounded-lg p-1.5 border ${ready ? 'bg-amber-950/50 quest-ready-pulse' : 'bg-slate-950/60 border-slate-800'}">
      <div class="font-bold text-[11px] ${def.repeatable ? 'text-sky-300' : 'text-amber-200'} truncate">${def.title}</div>
      <div class="mt-0.5 space-y-0.5">${objs}</div>
      ${ready ? `<div class="mt-1 text-[10px] font-extrabold text-yellow-300">★ Turn In: ${giver ? giver.name : 'Hub'}</div>` : ''}</div>`;
  }).join('');
}

function renderQuestLogModal() {
  const activeIds = Object.keys(state.quests.active), completedIds = Object.keys(state.quests.completed);
  const activeHtml = activeIds.length === 0 ? `<div class="text-slate-400 py-3 text-center">No active quests.</div>`
    : activeIds.map(qId => {
      const q = QUEST_DEFS[qId], act = state.quests.active[qId], ready = isQuestObjectivesDone(qId), giver = QUEST_GIVERS.find(g => g.id === q.giverId);
      return `<div class="bg-slate-900/80 border ${ready ? 'border-amber-400' : 'border-slate-700'} rounded-xl p-3 space-y-1.5">
        <div class="flex items-center justify-between"><span class="font-extrabold text-sm ${q.repeatable ? 'text-sky-300' : 'text-amber-300'}">${q.title}</span><span class="text-[10px] text-slate-400">${giver ? giver.name : ''}</span></div>
        <div class="space-y-1">${q.objectives.map(o => { const c = act.progress[o.id] || 0; return `<div class="flex justify-between text-xs ${c >= o.required ? 'text-emerald-300' : 'text-slate-200'}"><span>${c >= o.required ? '✅' : '▫️'} ${o.label}</span><span class="font-mono font-bold">${c}/${o.required}</span></div>`; }).join('')}</div>
        ${ready ? `<div class="text-[11px] font-bold text-yellow-300 pt-1">★ Return to ${giver.name} to claim your reward!</div>` : ''}</div>`;
    }).join('');
  const compHtml = completedIds.length === 0 ? `<div class="text-slate-500 text-[11px]">None completed yet.</div>`
    : completedIds.map(qId => { const q = QUEST_DEFS[qId]; return q ? `<div class="flex items-center justify-between px-3 py-1.5 rounded-lg bg-slate-900/50 border border-slate-800 text-slate-300"><span>✅ ${q.title}</span><span class="text-[10px] font-mono text-emerald-400">Done ×${state.quests.completed[qId]}</span></div>` : ''; }).join('');
  document.getElementById('questLogContent').innerHTML = `<div><h3 class="text-xs font-bold uppercase tracking-wider text-amber-300 mb-2">Active Quests (${activeIds.length})</h3><div class="space-y-2">${activeHtml}</div></div>
    <div><h3 class="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Completed Quests (${completedIds.length})</h3><div class="space-y-1.5">${compHtml}</div></div>`;
}

// ==================== LOOT, POTIONS & HELPERS ====================
const WEAPON_NAMES = ['Iron Blade', 'Hearth Staff', 'Shaft Hammer', 'Waystone Wand', 'Slagborn Pick', 'Sunforged Mace'];
const ARMOR_NAMES  = ['Leather Vest', 'Chain Hauberk', 'Lamplight Robes', 'Iron Breastplate', 'Wolfhide Cloak'];
const BOOTS_NAMES  = ['Scout Greaves', 'Traveler Boots', 'Timberline Treads'];
const RING_NAMES   = ['Copper Band', 'Signet of Vigor', 'Cinderloop Ring'];

function generateLoot(level, minRarity = 'common') {
  const roll = Math.random();
  let rarity = 'common';
  if (minRarity === 'rare') rarity = roll < 0.35 ? 'epic' : 'rare';
  else if (minRarity === 'uncommon') rarity = roll < 0.15 ? 'epic' : roll < 0.55 ? 'rare' : 'uncommon';
  else rarity = roll < 0.04 ? 'epic' : roll < 0.16 ? 'rare' : roll < 0.45 ? 'uncommon' : 'common';
  const mult = rarity === 'epic' ? 2.1 : rarity === 'rare' ? 1.55 : rarity === 'uncommon' ? 1.25 : 1.0;
  const slots = ['weapon', 'armor', 'boots', 'ring'], slot = slots[Math.floor(Math.random() * slots.length)];
  const pool = slot === 'weapon' ? WEAPON_NAMES : slot === 'armor' ? ARMOR_NAMES : slot === 'boots' ? BOOTS_NAMES : RING_NAMES;
  const prefix = rarity === 'epic' ? 'Mythic ' : rarity === 'rare' ? 'Gleaming ' : rarity === 'uncommon' ? 'Sturdy ' : 'Worn ';
  return {
    uid: 'itm_' + Date.now() + '_' + Math.floor(Math.random() * 9999),
    name: prefix + pool[Math.floor(Math.random() * pool.length)], slot, rarity, level,
    power: slot === 'weapon' ? Math.round((5 + level * 2.5) * mult) : Math.round((2 + level * 1.0) * mult),
    hp: slot === 'weapon' ? 0 : Math.round((14 + level * 9) * mult)
  };
}

function useHealthPotion() {
  const p = getPlayer();
  if (state.potions <= 0) { showToast('🧪 Out of Health Potions!'); return; }
  if (state.potionCd > 0 || p.hp <= 0) return;
  state.potions--; state.potionCd = 15.0;
  state.party.forEach(m => { if (m.hp > 0) healAlly(p, m, m.maxHp * 0.42); });
  showToast('🧪 Drank Health Potion! Party Restored.');
  saveGame(false);
}

function spawnText(x, y, text, color = '#ffffff', size = 14) { if (state.floatingTexts.length > 70) state.floatingTexts.shift(); state.floatingTexts.push({ x, y, text, color, size, life: 1.15, maxLife: 1.15 }); }
function spawnParticles(x, y, color, count = 8) {
  if (state.particles.length > 350) return;
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2, sp = 35 + Math.random() * 85;
    state.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, color, size: 2.5 + Math.random() * 3, life: 0.35 + Math.random() * 0.25 });
  }
}
function showToast(msg) {
  const el = document.getElementById('toast'); el.textContent = msg; el.classList.remove('hidden');
  clearTimeout(showToast._t); showToast._t = setTimeout(() => el.classList.add('hidden'), 2400);
}

const getPlayer = () => state.party.find(m => m.id === state.controlledId);
const EMPTY_ARR = [];
let enemiesByMap = {}, enemyById = {};
function indexEnemies() { enemiesByMap = {}; enemyById = {}; state.enemies.forEach(e => { (enemiesByMap[e.map] ||= []).push(e); enemyById[e.id] = e; }); }
const getMapEnemies = () => enemiesByMap[state.mapId] || EMPTY_ARR;
const getTargetEnemy = () => { const e = enemyById[state.targetEnemyId]; return e && e.map === state.mapId && e.alive ? e : null; };
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const MODAL_IDS = ['zoneMapModal', 'loreModal', 'questModal', 'questLogModal', 'bagModal', 'partyModal', 'controlsModal', 'assetsModal', 'menuModal'];
let MODAL_ELS = null;
const isAnyModalOpen = () => { if (!MODAL_ELS) MODAL_ELS = MODAL_IDS.map(id => document.getElementById(id)); for (let i = 0; i < MODAL_ELS.length; i++) if (!MODAL_ELS[i].classList.contains('hidden')) return true; return false; };

function tabTarget() {
  const player = getPlayer();
  let best = null, bestD = 460;
  getMapEnemies().forEach(e => {
    if (!e.alive || e.evading) return;
    const d = dist(player, e);
    if (d < bestD && e.id !== state.targetEnemyId) { bestD = d; best = e; }
  });
  if (!best) {
    getMapEnemies().forEach(e => { if (e.alive && !e.evading && dist(player, e) < bestD) { bestD = dist(player, e); best = e; } });
  }
  state.targetEnemyId = best ? best.id : null;
}

// ==================== COMBAT & SKILLS ====================
function dealDamage(attacker, enemy, amount, threatMult = 1.0, isCrit = false, color = '#ffffff') {
  if (!enemy || !enemy.alive || enemy.evading) return;
  const finalDmg = Math.max(1, Math.round(amount * (isCrit ? 1.6 : 1.0)));
  enemy.hp -= finalDmg;
  enemy.inCombat = true;
  enemy.threat[attacker.id] = (enemy.threat[attacker.id] || 0) + finalDmg * threatMult;
  spawnText(enemy.x + (Math.random() * 18 - 9), enemy.y - 24, isCrit ? `${finalDmg}!` : `${finalDmg}`, isCrit ? '#facc15' : color, isCrit ? 18 : 13);
  spawnParticles(enemy.x, enemy.y, color, isCrit ? 10 : 5);
  if (attacker.id === 'vanguard') attacker.res = Math.min(attacker.maxRes, attacker.res + 6);
  if (enemy.hp <= 0) handleEnemyDeath(enemy);
}

function healAlly(caster, ally, amount) {
  if (!ally || ally.hp <= 0) return;
  const actual = Math.min(ally.maxHp - ally.hp, Math.round(amount));
  ally.hp += actual;
  if (actual > 0) {
    spawnText(ally.x, ally.y - 22, `+${actual}`, '#4ade80', 14);
    spawnParticles(ally.x, ally.y, '#4ade80', 6);
    getMapEnemies().forEach(e => { if (e.alive && e.inCombat && !e.evading) e.threat[caster.id] = (e.threat[caster.id] || 0) + actual * 0.35; });
  }
}

function handleEnemyDeath(enemy) {
  enemy.alive = false; enemy.hp = 0; enemy.inCombat = false; enemy.cast = null; enemy.evading = false;
  enemy.respawnTimer = enemy.tier === 'boss' ? 45 : enemy.tier === 'rare' ? 35 : 20;
  if (state.targetEnemyId === enemy.id) state.targetEnemyId = null;

  // Slower Lv 1-6 XP with level-difference scaling (20-45 base for normal mobs)
  let baseXp = enemy.tier === 'boss' ? 180 : enemy.tier === 'rare' ? 95 : Math.min(45, 20 + (enemy.level - 1) * 5);
  const lvDiff = enemy.level - state.level;
  const scale = lvDiff < 0 ? Math.max(0.2, 1 + lvDiff * 0.2) : Math.min(1.3, 1 + lvDiff * 0.1);
  const xpGain = Math.max(5, Math.round(baseXp * scale));
  const goldGain = enemy.tier === 'boss' ? 50 : enemy.tier === 'rare' ? 22 : 4 + enemy.level * 2;
  state.gold += goldGain;
  gainXp(xpGain);
  spawnText(enemy.x, enemy.y - 38, `+${xpGain} XP  +${goldGain}g`, '#c084fc', 13);

  updateQuestProgress('kill', enemy.kind);

  if (enemy.id === 'boss_varek') {
    state.varekDefeated = true;
    state.tokens += 2;
    const loot = generateLoot(Math.max(state.level, enemy.level), 'rare');
    state.bag.push(loot);
    showToast(`🏆 Foreman Varek defeated! Inspect the Deepvein Shift Ledger nearby.`);
    saveGame(false);
  } else if (enemy.tier === 'rare') {
    const loot = generateLoot(Math.max(state.level, enemy.level), 'uncommon');
    state.bag.push(loot);
    showToast(`⭐ Rare Loot: ${loot.name} (${loot.rarity.toUpperCase()})`);
    saveGame(false);
  } else if (Math.random() < 0.32) {
    const loot = generateLoot(enemy.level, 'common');
    state.bag.push(loot);
    spawnText(enemy.x, enemy.y - 54, `Loot: ${loot.name}`, '#4ade80', 12);
  }
}

function gainXp(amount) {
  if (state.level >= 20) return;
  state.xp += amount;
  while (state.xp >= state.xpToNext && state.level < 20) {
    state.xp -= state.xpToNext;
    state.level++;
    state.xpToNext = getXpForLevel(state.level);
    recalcPartyMaxStats(true);
    const p = getPlayer();
    spawnText(p.x, p.y - 45, `LEVEL UP! Lv ${state.level}`, '#facc15', 20);
    spawnParticles(p.x, p.y, '#facc15', 22);
    showToast(`🎉 Level ${state.level} Reached! Party Restored.`);
    saveGame(false);
  }
}

function getHealTarget(caster) {
  if (caster.id === state.controlledId && state.selectedAllyId) {
    const picked = state.party.find(m => m.id === state.selectedAllyId && m.hp > 0);
    if (picked) return picked;
  }
  let lowest = state.party[0], bestPct = 2;
  state.party.forEach(m => { if (m.hp > 0 && m.hp / m.maxHp < bestPct) { bestPct = m.hp / m.maxHp; lowest = m; } });
  return lowest;
}

function fireProjectile(caster, target, color, dmg, isCrit, effect = null) {
  state.projectiles.push({ x: caster.x, y: caster.y, target, caster, color, dmg, isCrit, effect, speed: 430 });
}

function useSkill(caster, slotIdx, explicitTarget = null, bypassCast = false) {
  const def = CLASS_DEFS[caster.id], skill = def.skills[slotIdx];
  if (!skill || caster.cooldowns[slotIdx] > 0 || caster.hp <= 0) return false;
  if (caster.id === state.controlledId && state.playerCast && !bypassCast) return false;
  if (caster.res < skill.cost) {
    if (caster.id === state.controlledId) spawnText(caster.x, caster.y - 26, `Low ${def.resName}`, '#94a3b8', 11);
    return false;
  }

  let target = explicitTarget || getTargetEnemy();
  const offensive = ['shieldSlam','taunt','shieldBash','fireball','arcaneMissiles','counterspell','meteor','smite','silenceDispel'];
  if (!target && offensive.includes(skill.id)) { tabTarget(); target = getTargetEnemy(); }
  if (offensive.includes(skill.id)) {
    if (!target || target.evading) return false;
    if (skill.range > 0 && dist(caster, target) > skill.range + 22) {
      if (caster.id === state.controlledId) spawnText(caster.x, caster.y - 26, 'Out of Range', '#f87171', 11);
      return false;
    }
  }

  if (caster.id === state.controlledId && skill.castTime && !bypassCast) {
    state.playerCast = { skillIdx: slotIdx, target, timer: 0, duration: skill.castTime, name: skill.name };
    return true;
  }

  caster.res -= skill.cost;
  if (skill.rageGain) caster.res = Math.min(caster.maxRes, caster.res + skill.rageGain);
  caster.cooldowns[slotIdx] = skill.cd;
  const stats = getMemberStats(caster), isCrit = Math.random() < 0.18;

  switch (skill.id) {
    case 'shieldSlam': dealDamage(caster, target, stats.power * 1.45, 3.0, isCrit, '#f59e0b'); break;
    case 'cleave':
      getMapEnemies().forEach(e => { if (e.alive && !e.evading && dist(caster, e) <= skill.range + 15) dealDamage(caster, e, stats.power * 1.15, 2.4, isCrit, '#f97316'); });
      spawnParticles(caster.x, caster.y, '#f97316', 12); break;
    case 'battleShout': state.party.forEach(m => { m.buffs.shout = 12; }); spawnText(caster.x, caster.y - 30, 'BATTLE SHOUT! +25% PWR', '#fbbf24', 13); break;
    case 'taunt': {
      const maxT = Math.max(target.threat.vanguard, target.threat.arcanist, target.threat.mender);
      target.threat.vanguard = maxT + 100; target.inCombat = true;
      spawnText(target.x, target.y - 38, 'TAUNTED!', '#fbbf24', 13); break;
    }
    case 'shieldBash':
      dealDamage(caster, target, stats.power * 0.75, 2.0, false, '#f59e0b');
      if (target.cast) { target.cast = null; target.stunTimer = 2.2; spawnText(target.x, target.y - 45, 'INTERRUPTED!', '#facc15', 16); } break;
    case 'aegisWall': caster.buffs.aegis = 8; spawnText(caster.x, caster.y - 30, 'AEGIS WALL (-50% DMG)', '#60a5fa', 13); break;
    case 'fireball': fireProjectile(caster, target, '#f97316', stats.power * 1.65, isCrit, 'burn'); break;
    case 'frostNova':
      getMapEnemies().forEach(e => { if (e.alive && !e.evading && dist(caster, e) <= skill.range + 15) { dealDamage(caster, e, stats.power * 0.95, 1.0, isCrit, '#38bdf8'); e.slowTimer = 4.0; } });
      spawnParticles(caster.x, caster.y, '#7dd3fc', 16); break;
    case 'arcaneMissiles':
      fireProjectile(caster, target, '#c084fc', stats.power * 0.65, isCrit);
      state.delayed.push({ t: 0.16, fn: () => { if (target.alive && target.map === state.mapId) fireProjectile(caster, target, '#a855f7', stats.power * 0.65, false); } });
      state.delayed.push({ t: 0.32, fn: () => { if (target.alive && target.map === state.mapId) fireProjectile(caster, target, '#38bdf8', stats.power * 0.65, false); } }); break;
    case 'blinkBarrier': caster.buffs.shield = 8; spawnText(caster.x, caster.y - 30, 'ARCANE BARRIER', '#38bdf8', 13); break;
    case 'counterspell':
      if (target.cast) { target.cast = null; target.stunTimer = 2.2; spawnText(target.x, target.y - 45, 'INTERRUPTED!', '#facc15', 16); }
      else dealDamage(caster, target, stats.power * 0.4, 0.8, false, '#c084fc'); break;
    case 'meteor':
      getMapEnemies().forEach(e => { if (e.alive && !e.evading && dist(target, e) <= 125) dealDamage(caster, e, stats.power * 2.35, 1.2, isCrit, '#fb923c'); });
      spawnText(target.x, target.y - 44, 'METEOR!', '#fb923c', 16); spawnParticles(target.x, target.y, '#f97316', 24); break;
    case 'flashHeal': healAlly(caster, getHealTarget(caster), stats.power * 2.9); break;
    case 'renew': { const ally = getHealTarget(caster); ally.buffs.renew = 8; spawnText(ally.x, ally.y - 28, 'Renew', '#86efac', 12); break; }
    case 'smite': fireProjectile(caster, target, '#fef08a', stats.power * 0.95, isCrit); break;
    case 'prayerOfHealing': state.party.forEach(m => { if (m.hp > 0) healAlly(caster, m, stats.power * 1.9); }); spawnParticles(caster.x, caster.y, '#fef08a', 16); break;
    case 'silenceDispel':
      if (target.cast) { target.cast = null; target.stunTimer = 2.0; spawnText(target.x, target.y - 45, 'INTERRUPTED!', '#facc15', 16); }
      else dealDamage(caster, target, stats.power * 0.35, 0.5, false, '#fef08a'); break;
    case 'divineHalo':
      state.party.forEach(m => { if (m.hp > 0) { healAlly(caster, m, stats.power * 3.1); m.buffs.shield = 8; } });
      spawnText(caster.x, caster.y - 34, 'DIVINE HALO!', '#fef08a', 15); spawnParticles(caster.x, caster.y, '#fef08a', 20); break;
  }
  return true;
}

// ==================== INPUTS (KEYBOARD, TOUCH, GAMEPAD) ====================
function handleQuestModalConfirm() {
  const c = state.activeQuestModalCtx;
  if (!c) { closeModals(); return; }
  if (c.mode === 'offer' && c.questId) acceptQuest(c.questId);
  else if (c.mode === 'turnIn' && c.questId) turnInQuest(c.questId);
  else closeModals();
}

const keys = {};
window.addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT') return;
  keys[e.code] = true;
  if (e.code === 'Escape') { closeModals(); return; }
  if (e.code === 'KeyM') {
    if (!document.getElementById('zoneMapModal').classList.contains('hidden')) closeModals();
    else if (!isAnyModalOpen()) openModal('zoneMapModal');
    return;
  }
  if (!document.getElementById('questModal').classList.contains('hidden')) {
    if (e.code === 'KeyE' || e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); handleQuestModalConfirm(); }
    return;
  }
  if (!document.getElementById('loreModal').classList.contains('hidden')) {
    if (e.code === 'KeyE' || e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); closeModals(); }
    return;
  }
  if (isAnyModalOpen()) return;
  if (e.code === 'Tab') { e.preventDefault(); tabTarget(); }
  if (e.code === 'Digit1') useSkill(getPlayer(), 0);
  if (e.code === 'Digit2') useSkill(getPlayer(), 1);
  if (e.code === 'Digit3') useSkill(getPlayer(), 2);
  if (e.code === 'Digit4') useSkill(getPlayer(), 3);
  if (e.code === 'Digit5') useSkill(getPlayer(), 4);
  if (e.code === 'Digit6') useSkill(getPlayer(), 5);
  if (e.code === 'KeyQ') useHealthPotion();
  if (e.code === 'KeyR') toggleStance();
  if (e.code === 'KeyE' || e.code === 'Space') { e.preventDefault(); triggerInteract(); }
});
window.addEventListener('keyup', e => { keys[e.code] = false; });

canvas.addEventListener('pointerdown', e => {
  if (isAnyModalOpen()) return;
  const rect = canvas.getBoundingClientRect();
  const wx = (e.clientX - rect.left) + state.camera.x, wy = (e.clientY - rect.top) + state.camera.y;
  const player = getPlayer();
  for (const npc of QUEST_GIVERS.filter(n => n.map === state.mapId)) {
    if (Math.hypot(npc.x - wx, npc.y - wy) < 38) {
      if (dist(player, npc) < 135) openNpcQuestModal(npc.id);
      else showToast(`Walk closer to ${npc.name} to talk!`);
      return;
    }
  }
  for (const n of state.nodes.filter(n => n.map === state.mapId)) {
    if (n.respawn <= 0 && Math.hypot(n.x - wx, n.y - wy) < 32) {
      if (dist(player, n) < 88) gatherNode(n);
      else showToast(`Move closer to gather ${n.name}`);
      return;
    }
  }
  for (const en of getMapEnemies()) {
    if (en.alive && !en.evading && Math.hypot(en.x - wx, en.y - wy) < 38) { state.targetEnemyId = en.id; return; }
  }
});

// Virtual Joystick
const joyZone = document.getElementById('joystickZone'), joyKnob = document.getElementById('joystickKnob');
const joyInput = { x: 0, y: 0, active: false, id: null };
if ('ontouchstart' in window || navigator.maxTouchPoints > 0) joyZone.classList.remove('hidden');
let joyUserChoice = false;
function toggleTouchControls() { joyUserChoice = true; joyZone.classList.toggle('hidden'); }
joyZone.addEventListener('pointerdown', e => { joyZone.setPointerCapture(e.pointerId); joyInput.active = true; joyInput.id = e.pointerId; updateJoystick(e); });
joyZone.addEventListener('pointermove', e => { if (joyInput.active && e.pointerId === joyInput.id) updateJoystick(e); });
function endJoystick(e) { if (e.pointerId !== joyInput.id) return; joyInput.active = false; joyInput.x = 0; joyInput.y = 0; joyKnob.style.left = '32px'; joyKnob.style.top = '32px'; }
joyZone.addEventListener('pointerup', endJoystick); joyZone.addEventListener('pointercancel', endJoystick);
function updateJoystick(e) {
  const rect = joyZone.getBoundingClientRect();
  let dx = e.clientX - (rect.left + rect.width / 2), dy = e.clientY - (rect.top + rect.height / 2);
  const maxR = 38, d = Math.hypot(dx, dy);
  if (d > maxR) { dx = (dx / d) * maxR; dy = (dy / d) * maxR; }
  joyKnob.style.left = `${32 + dx}px`; joyKnob.style.top = `${32 + dy}px`;
  joyInput.x = dx / maxR; joyInput.y = dy / maxR;
}

// HTML5 Gamepad API (Retroid Pocket 3)
const gpPrevButtons = [];
function pollGamepad() {
  const gps = navigator.getGamepads ? navigator.getGamepads() : [], gp = gps[0];
  const badge = document.getElementById('gamepadBadge');
  if (!gp) { badge.classList.add('hidden'); return { x: 0, y: 0 }; }
  if (!gamepadSeen) { gamepadSeen = true; applyHudMode(); badge.classList.remove('hidden'); setTimeout(() => badge.classList.add('hidden'), 4000); }
  const jp = idx => gp.buttons[idx]?.pressed && !gpPrevButtons[idx];
  const held = idx => !!gp.buttons[idx]?.pressed;

  if (!document.getElementById('questModal').classList.contains('hidden')) {
    if (jp(0)) handleQuestModalConfirm();
    if (jp(1)) closeModals();
    for (let i = 0; i < gp.buttons.length; i++) gpPrevButtons[i] = !!gp.buttons[i]?.pressed;
    return { x: 0, y: 0 };
  }
  if (isAnyModalOpen()) {
    if (jp(0) || jp(1) || jp(9)) closeModals();
    for (let i = 0; i < gp.buttons.length; i++) gpPrevButtons[i] = !!gp.buttons[i]?.pressed;
    return { x: 0, y: 0 };
  }

  let gx = Math.abs(gp.axes[0]) > 0.2 ? gp.axes[0] : 0, gy = Math.abs(gp.axes[1]) > 0.2 ? gp.axes[1] : 0;
  if (gp.buttons[12]?.pressed) gy = -1; if (gp.buttons[13]?.pressed) gy = 1;
  if (gp.buttons[14]?.pressed) gx = -1; if (gp.buttons[15]?.pressed) gx = 1;

  const player = getPlayer();
  if (held(4) && jp(1)) useSkill(player, 5);
  else {
    if (jp(0)) { if (activeInteract) triggerInteract(); else useSkill(player, 0); }
    if (jp(1)) useSkill(player, 1); if (jp(2)) useSkill(player, 2);
    if (jp(3)) useSkill(player, 3); if (jp(4)) useSkill(player, 4);
    if (jp(6)) useSkill(player, 5);
  }
  if (jp(5)) tabTarget();
  if (jp(7) || jp(8)) toggleStance();
  if (jp(9)) openModal('zoneMapModal');
  for (let i = 0; i < gp.buttons.length; i++) gpPrevButtons[i] = !!gp.buttons[i]?.pressed;
  return { x: gx, y: gy };
}

// ==================== INTERACTIONS & STANCE ====================
let activeInteract = null;

function gatherNode(n) {
  n.respawn = 28; state.dust += 1; state.gold += 4;
  state.materials[n.type] = (state.materials[n.type] || 0) + 1;
  gainXp(15);
  spawnText(n.x, n.y - 22, `+1 ${n.name}  +15 XP`, n.type === 'ore' ? '#fbbf24' : '#4ade80', 13);
  spawnParticles(n.x, n.y, n.type === 'ore' ? '#f59e0b' : '#4ade80', 10);
  updateQuestProgress('gather', n.type);
}

function checkInteractables() {
  const p = getPlayer();
  activeInteract = null;

  // 1. Quest Givers on current map
  for (const npc of QUEST_GIVERS.filter(n => n.map === state.mapId)) {
    if (dist(p, npc) < 72) {
      const st = getNpcQuestStatus(npc.id);
      const verb = npc.kind === 'board' ? 'Inspect' : (st.mode === 'turnIn' ? 'Turn In' : 'Talk');
      activeInteract = { type: 'npc', npc, x: npc.x, y: npc.y, text: `[E / A] ${verb}: ${npc.name}`, pill: `[E / A] ${verb}`, icon: st.marker === '?' ? '🏆' : '💬' };
      break;
    }
  }

  // 2. Deepvein Shift Ledger (in Slagborn Hollow after Varek defeated)
  if (!activeInteract && state.mapId === 'slagborn_hollow' && state.varekDefeated && dist(p, SHIFT_LEDGER) < 64) {
    activeInteract = { type: 'ledger', x: SHIFT_LEDGER.x, y: SHIFT_LEDGER.y, text: '[E / A] Inspect Deepvein Shift Ledger', pill: '[E / A] Inspect Ledger', icon: '📖' };
  }

  // 3. Wayshrines
  if (!activeInteract && state.mapId === 'ironhearth' && dist(p, IH_WAYSHRINE) < 64) {
    activeInteract = { type: 'wayshrine', x: IH_WAYSHRINE.x, y: IH_WAYSHRINE.y, text: "[E / A] Wayshrine Fast Travel", pill: '[E / A] Wayshrine', icon: '🏮' };
  } else if (!activeInteract && state.mapId === 'whispering_woods' && dist(p, WW_WAYSHRINE) < 64) {
    activeInteract = { type: 'wayshrine', x: WW_WAYSHRINE.x, y: WW_WAYSHRINE.y, text: "[E / A] Wayshrine Fast Travel", pill: '[E / A] Wayshrine', icon: '🏮' };
  }

  // 4. Charter Stone (Ironhearth Lore)
  if (!activeInteract && state.mapId === 'ironhearth' && dist(p, IH_CHARTER) < 58) {
    activeInteract = { type: 'charter', x: IH_CHARTER.x, y: IH_CHARTER.y, text: '[E / A] Read Open Hearth Charter', pill: '[E / A] Read Charter', icon: '🪨' };
  }

  // 5. Portals
  if (!activeInteract) {
    for (const pt of PORTALS.filter(pt => pt.map === state.mapId)) {
      if (dist(p, pt) < 64) {
        activeInteract = { type: 'portal', portal: pt, x: pt.x, y: pt.y, text: pt.label, pill: pt.pill, icon: pt.icon };
        break;
      }
    }
  }

  // 6. Gathering Nodes
  if (!activeInteract) {
    for (const n of state.nodes.filter(n => n.map === state.mapId)) {
      if (n.respawn <= 0 && dist(p, n) < 60) {
        activeInteract = { type: 'node', node: n, x: n.x, y: n.y, text: `[E / A] Gather ${n.name}`, pill: '[E / A] Gather', icon: n.type === 'ore' ? '⛏️' : '🌿' };
        break;
      }
    }
  }

  // 7. Tavern (The Banked Ember)
  if (!activeInteract && state.mapId === 'ironhearth' && Math.hypot(p.x - (IH_TAVERN.x + 90), p.y - (IH_TAVERN.y + 105)) < 74) {
    activeInteract = { type: 'tavern', x: IH_TAVERN.x + 90, y: IH_TAVERN.y + 52, text: '[E / A] Enter The Banked Ember (Party / Class)', pill: '[E / A] Tavern', icon: '🍺' };
  }

  if (activeInteract && !isAnyModalOpen()) {
    setTxt('interactIcon', activeInteract.icon);
    setTxt('interactText', activeInteract.text);
    setHidden('interactBtn', false);
  } else setHidden('interactBtn', true);
}

function triggerInteract() {
  if (!activeInteract) return;
  if (activeInteract.type === 'npc') openNpcQuestModal(activeInteract.npc.id);
  else if (activeInteract.type === 'portal') {
    const pt = activeInteract.portal;
    transitionToMap(pt.toMap, pt.toX, pt.toY, `Entered ${MAPS[pt.toMap].name}`);
  } else if (activeInteract.type === 'node') gatherNode(activeInteract.node);
  else if (activeInteract.type === 'tavern') openModal('partyModal');
  else if (activeInteract.type === 'wayshrine') openModal('zoneMapModal');
  else if (activeInteract.type === 'charter') {
    openLoreModal('🪨 The Open Hearth Charter (YC 24)', `
      <p class="italic text-amber-200">"Hearthcraft belongs to the hand that learns it, never to the ledger that meters it."</p>
      <p>Signed in Year of the Cell 24 when Ironhearth seized its local cell depot. The city stands because it holds the Hearthgate—the only rail pass through the Greyspine mountains.</p>
      <p class="text-slate-400">Healing at Shrine Square is free to all travelers, the opposite of cartel pricing.</p>`);
  } else if (activeInteract.type === 'ledger') {
    updateQuestProgress('inspect', 'shift_ledger');
    openLoreModal('📖 Deepvein Shift Ledger — Shaft Nine Side-Cut', `
      <div class="bg-slate-950/90 border border-amber-500/40 rounded-xl p-3 font-mono text-[11px] space-y-1.5 text-amber-100">
        <div class="text-amber-400 font-bold">DEEPVEIN CONCERN — INCIDENT WRITE-OFF (YC 28)</div>
        <div>Foreman on Duty: <b>Varek, Shift 4</b></div>
        <div>Sealed Crew (Unrecovered): <b>B. Torin, M. Keld, D. Ossa, R. Halden, T. Griggs, K. Venn</b></div>
        <div class="text-rose-300 pt-1 border-t border-slate-800">Tallymaster Note: "Excavation cost exceeds remaining vein yield. Seal bulkhead, dock shift scrip, classify as acceptable yield loss."</div>
      </div>
      <p>Varek wasn't a bandit—he led the walkout after Deepvein left his crew behind. Return to <b>Lamplighter Tessa</b> at Ranger's Rest with this proof.</p>`);
  }
}

function toggleStance() {
  state.stance = state.stance === 'ENGAGE' ? 'REGROUP' : 'ENGAGE';
  const btn = document.getElementById('stanceBtn'), icon = document.getElementById('stanceIcon'), lbl = document.getElementById('stanceLabel');
  if (state.stance === 'ENGAGE') {
    icon.textContent = '⚔️'; lbl.textContent = 'ENGAGE';
    lbl.className = 'text-[9px] sm:text-[10px] font-extrabold tracking-wide text-emerald-300 mt-0.5';
    btn.style.borderColor = 'rgba(16, 185, 129, 0.6)';
  } else {
    icon.textContent = '🏃'; lbl.textContent = 'REGROUP';
    lbl.className = 'text-[9px] sm:text-[10px] font-extrabold tracking-wide text-amber-300 mt-0.5';
    btn.style.borderColor = 'rgba(245, 158, 11, 0.8)';
    spawnText(getPlayer().x, getPlayer().y - 36, 'PARTY REGROUP!', '#fbbf24', 14);
  }
}

// ==================== UPDATE LOOP ====================
function moveEntity(ent, dx, dy) {
  const map = MAPS[state.mapId];
  ent.x = Math.max(36, Math.min(map.w - 36, ent.x + dx));
  ent.y = Math.max(48, Math.min(map.h - 48, ent.y + dy));
  if (Math.abs(dx) > 0.2) ent.facing = dx > 0 ? 1 : -1;
}

function getTopThreatMember(enemy) {
  let best = null, bestT = -1;
  state.party.forEach(m => { if (m.hp > 0 && (enemy.threat[m.id] || 0) > bestT) { bestT = enemy.threat[m.id] || 0; best = m; } });
  return best;
}

function damagePartyMember(m, rawDmg) {
  if (m.hp <= 0) return;
  let dmg = rawDmg;
  if (m.id === 'vanguard') dmg *= 0.78;
  if (m.buffs.aegis > 0) dmg *= 0.5;
  if (m.buffs.shield > 0) dmg *= 0.65;
  const final = Math.max(1, Math.round(dmg));
  m.hp = Math.max(0, m.hp - final);
  if (m.id === 'vanguard') m.res = Math.min(m.maxRes, m.res + 10);
  spawnText(m.x, m.y - 24, `-${final}`, '#f87171', 13);
}

function update(dt) {
  state.time += dt;
  const player = getPlayer(), gp = pollGamepad(), map = MAPS[state.mapId];
  if (state.potionCd > 0) state.potionCd = Math.max(0, state.potionCd - dt);

  if (!isAnyModalOpen()) {
    let mx = gp.x + joyInput.x, my = gp.y + joyInput.y;
    if (keys['KeyW'] || keys['ArrowUp']) my -= 1;
    if (keys['KeyS'] || keys['ArrowDown']) my += 1;
    if (keys['KeyA'] || keys['ArrowLeft']) mx -= 1;
    if (keys['KeyD'] || keys['ArrowRight']) mx += 1;
    const mag = Math.hypot(mx, my);
    if (mag > 0.05 && player.hp > 0) {
      if (state.playerCast) { state.playerCast = null; spawnText(player.x, player.y - 28, 'Cast Cancelled', '#94a3b8', 11); }
      const speed = 185; // Base foot speed kept
      moveEntity(player, (mx / Math.max(1, mag)) * speed * dt, (my / Math.max(1, mag)) * speed * dt);
      player.animPhase += dt * 6;
    } else player.animPhase += dt * 1.8;
  }

  if (state.playerCast) {
    state.playerCast.timer += dt;
    if (state.playerCast.timer >= state.playerCast.duration) {
      const c = state.playerCast; state.playerCast = null;
      if (c.target && c.target.alive && !c.target.evading) useSkill(player, c.skillIdx, c.target, true);
    }
  }

  const mapEnemies = getMapEnemies();
  const inCombat = mapEnemies.some(e => e.alive && e.inCombat);

  state.party.forEach((m, idx) => {
    for (let i = 0; i < 6; i++) if (m.cooldowns[i] > 0) m.cooldowns[i] = Math.max(0, m.cooldowns[i] - dt);
    if (m.buffs.shout > 0) m.buffs.shout -= dt;
    if (m.buffs.aegis > 0) m.buffs.aegis -= dt;
    if (m.buffs.shield > 0) m.buffs.shield -= dt;
    if (m.buffs.renew > 0) {
      m.buffs.renew -= dt;
      if (Math.floor(m.buffs.renew + dt) !== Math.floor(m.buffs.renew)) healAlly(m, m, getMemberStats(m).maxHp * 0.07);
    }

    const nearShrine = state.mapId === 'ironhearth' && dist(m, IH_SHRINE) < IH_SHRINE.r + 22;
    const nearCamp = state.mapId === 'whispering_woods' && !inCombat && dist(m, WW_CAMPFIRE) < WW_CAMPFIRE.r + 24;
    if (nearShrine || nearCamp) {
      m.hp = Math.min(m.maxHp, m.hp + m.maxHp * 0.55 * dt);
      if (CLASS_DEFS[m.id].resName === 'Mana') m.res = Math.min(m.maxRes, m.res + 45 * dt);
    } else if (!inCombat && m.hp > 0) {
      m.hp = Math.min(m.maxHp, m.hp + m.maxHp * 0.08 * dt);
      if (CLASS_DEFS[m.id].resName === 'Mana') m.res = Math.min(m.maxRes, m.res + 14 * dt);
      else m.res = Math.max(0, m.res - 6 * dt);
    } else if (CLASS_DEFS[m.id].resName === 'Mana') {
      m.res = Math.min(m.maxRes, m.res + 4.5 * dt);
    }

    if (m.id === state.controlledId && m.hp > 0) {
      m.autoTimer -= dt;
      const t = getTargetEnemy();
      if (t && !t.evading && !state.playerCast && m.autoTimer <= 0 && dist(m, t) <= CLASS_DEFS[m.id].range + 16) {
        m.autoTimer = 1.25;
        const pow = getMemberStats(m).power;
        if (CLASS_DEFS[m.id].range > 100) fireProjectile(m, t, CLASS_DEFS[m.id].color, pow * 0.72, false);
        else dealDamage(m, t, pow * 0.78, m.id === 'vanguard' ? 1.5 : 1.0, false, '#e2e8f0');
      }
    } else if (m.hp > 0) updateCompanionAI(m, idx, dt);
  });

  if (state.party.every(m => m.hp <= 0)) {
    recalcPartyMaxStats(true);
    mapEnemies.forEach(e => { e.inCombat = false; e.evading = false; e.cast = null; e.hp = e.maxHp; });
    transitionToMap('ironhearth', IH_SHRINE.x, IH_SHRINE.y + 42, '💀 Party defeated — Revived at Ironhearth Shrine!');
  }

  mapEnemies.forEach(e => updateEnemy(e, dt));
  state.nodes.forEach(n => { if (n.respawn > 0) n.respawn -= dt; });

  for (let i = state.delayed.length - 1; i >= 0; i--) {
    const d = state.delayed[i]; d.t -= dt;
    if (d.t <= 0) { state.delayed.splice(i, 1); d.fn(); }
  }

  for (let i = state.projectiles.length - 1; i >= 0; i--) {
    const pr = state.projectiles[i];
    if (!pr.target || !pr.target.alive || pr.target.evading || pr.target.map !== state.mapId) { state.projectiles.splice(i, 1); continue; }
    const dx = pr.target.x - pr.x, dy = pr.target.y - pr.y, d = Math.hypot(dx, dy);
    if (d < 16) {
      dealDamage(pr.caster, pr.target, pr.dmg, 1.0, pr.isCrit, pr.color);
      if (pr.effect === 'burn') { pr.target.burnTimer = 4.0; pr.target.burnDmg = pr.dmg * 0.18; }
      state.projectiles.splice(i, 1);
    } else { pr.x += (dx / d) * pr.speed * dt; pr.y += (dy / d) * pr.speed * dt; }
  }

  for (let i = state.telegraphs.length - 1; i >= 0; i--) {
    const tg = state.telegraphs[i]; tg.timer += dt;
    if (tg.timer >= tg.duration) {
      spawnParticles(tg.x, tg.y, '#ef4444', 24);
      state.party.forEach(m => { if (m.hp > 0 && dist(m, tg) <= tg.radius) damagePartyMember(m, tg.damage); });
      state.telegraphs.splice(i, 1);
    }
  }

  for (let i = state.floatingTexts.length - 1; i >= 0; i--) {
    state.floatingTexts[i].y -= 28 * dt; state.floatingTexts[i].life -= dt;
    if (state.floatingTexts[i].life <= 0) state.floatingTexts.splice(i, 1);
  }
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const pt = state.particles[i]; pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.life -= dt;
    if (pt.life <= 0) state.particles.splice(i, 1);
  }

  const targetCamX = Math.max(0, Math.min(Math.max(0, map.w - canvas.width), player.x - canvas.width / 2));
  const targetCamY = Math.max(0, Math.min(Math.max(0, map.h - canvas.height), player.y - canvas.height / 2));
  state.camera.x += (targetCamX - state.camera.x) * Math.min(1, dt * 8);
  state.camera.y += (targetCamY - state.camera.y) * Math.min(1, dt * 8);

  checkSubzoneBanner();
  checkInteractables();
  hudAcc += dt; if (hudAcc >= 0.05) { hudAcc = 0; updateHUD(); }
}

function updateCompanionAI(m, idx, dt) {
  const player = getPlayer(), def = CLASS_DEFS[m.id];
  if (state.stance === 'REGROUP') {
    const fx = player.x + (idx === 1 ? -42 : 42), fy = player.y + 24, d = Math.hypot(fx - m.x, fy - m.y);
    if (d > 14) { moveEntity(m, ((fx - m.x) / d) * 205 * dt, ((fy - m.y) / d) * 205 * dt); m.animPhase += dt * 6; }
    else m.animPhase += dt * 1.8;
    return;
  }

  // Only assist against enemies already in combat (prevents AI from pulling neutral Yellow mobs!)
  let target = getTargetEnemy();
  if (!target || !target.inCombat || target.evading) target = getMapEnemies().find(e => e.alive && e.inCombat && !e.evading && dist(player, e) < 420) || null;

  if (m.id === 'mender') {
    const lowest = getHealTarget(m);
    if (lowest && lowest.hp / lowest.maxHp < 0.65) {
      if (m.cooldowns[5] <= 0 && lowest.hp / lowest.maxHp < 0.35) useSkill(m, 5);
      else if (m.cooldowns[0] <= 0) useSkill(m, 0);
      else if (m.cooldowns[1] <= 0 && lowest.buffs.renew <= 0) useSkill(m, 1);
    }
    if (target && state.aiOptions.aggressiveDps && lowest.hp / lowest.maxHp > 0.75 && dist(m, target) <= def.range && m.cooldowns[2] <= 0) useSkill(m, 2, target);
  } else if (m.id === 'vanguard' && target) {
    if (m.hp / m.maxHp < 0.42 && m.cooldowns[5] <= 0) useSkill(m, 5);
    if (state.aiOptions.autoTaunt) {
      const healer = state.party.find(p => p.id === 'mender');
      const onHealer = getMapEnemies().find(e => e.alive && e.inCombat && !e.evading && getTopThreatMember(e)?.id === healer.id);
      if (onHealer && m.cooldowns[3] <= 0) useSkill(m, 3, onHealer);
    }
    if (state.aiOptions.autoInterrupt && target.cast && dist(m, target) < 80 && m.cooldowns[4] <= 0) useSkill(m, 4, target);
    if (dist(m, target) <= def.range + 15) {
      if (m.cooldowns[0] <= 0) useSkill(m, 0, target);
      else if (m.cooldowns[1] <= 0 && m.res >= 20) useSkill(m, 1, target);
    }
  } else if (m.id === 'arcanist' && target) {
    if (state.aiOptions.autoInterrupt && target.cast && m.cooldowns[4] <= 0 && dist(m, target) <= 250) useSkill(m, 4, target);
    else if (dist(m, target) <= def.range) {
      if (m.cooldowns[5] <= 0 && target.tier !== 'normal') useSkill(m, 5, target);
      else if (m.cooldowns[2] <= 0) useSkill(m, 2, target);
      else if (m.cooldowns[0] <= 0) useSkill(m, 0, target, true);
    }
  }

  if (target) {
    const d = dist(m, target);
    if (d > def.range - 15) { moveEntity(m, ((target.x - m.x) / d) * 165 * dt, ((target.y - m.y) / d) * 165 * dt); m.animPhase += dt * 5.5; }
    else m.animPhase += dt * 1.8;
    m.autoTimer -= dt;
    if (m.autoTimer <= 0 && d <= def.range + 14) {
      m.autoTimer = 1.35;
      const pow = getMemberStats(m).power;
      if (def.range > 100) fireProjectile(m, target, def.color, pow * 0.65, false);
      else dealDamage(m, target, pow * 0.72, m.id === 'vanguard' ? 1.8 : 1.0, false, '#cbd5e1');
    }
  } else {
    const fx = player.x + (idx === 1 ? -46 : 46), fy = player.y + (idx === 1 ? 30 : -30), d = Math.hypot(fx - m.x, fy - m.y);
    if (d > 20) { moveEntity(m, ((fx - m.x) / d) * 175 * dt, ((fy - m.y) / d) * 175 * dt); m.animPhase += dt * 5; }
    else m.animPhase += dt * 1.8;
  }
}

function updateEnemy(e, dt) {
  if (!e.alive) {
    e.respawnTimer -= dt;
    if (e.respawnTimer <= 0) {
      e.alive = true; e.hp = e.maxHp; e.x = e.homeX; e.y = e.homeY;
      e.inCombat = false; e.evading = false; e.threat = { vanguard: 0, arcanist: 0, mender: 0 }; e.cast = null;
    }
    return;
  }
  e.animPhase += dt * 2.5;

  // Classic WoW EVADE & Leash Return
  if (e.evading) {
    const dx = e.homeX - e.x, dy = e.homeY - e.y, d = Math.hypot(dx, dy);
    if (d < 14) {
      e.x = e.homeX; e.y = e.homeY; e.evading = false; e.hp = e.maxHp;
      e.inCombat = false; e.threat = { vanguard: 0, arcanist: 0, mender: 0 };
    } else {
      e.x += (dx / d) * 220 * dt; e.y += (dy / d) * 220 * dt;
      e.hp = Math.min(e.maxHp, e.hp + e.maxHp * 0.6 * dt);
      if (Math.abs(dx) > 0.1) e.facing = dx > 0 ? 1 : -1;
    }
    return;
  }

  if (e.burnTimer > 0) {
    e.burnTimer -= dt;
    if (Math.floor(e.burnTimer + dt) !== Math.floor(e.burnTimer)) {
      dealDamage(state.party[1], e, e.burnDmg, 0.5, false, '#fb923c');
      if (!e.alive) return;
    }
  }
  if (e.stunTimer > 0) { e.stunTimer -= dt; return; }
  if (e.slowTimer > 0) e.slowTimer -= dt;

  if (!e.inCombat) {
    // Only HOSTILE (Red) mobs aggro on proximity (~4.5 tiles = 144px)
    if (e.disposition === 'hostile') {
      const aggroR = e.tier === 'boss' ? 200 : 144;
      for (const m of state.party) {
        if (m.hp > 0 && dist(e, m) < aggroR) { e.inCombat = true; e.threat[m.id] = 10; break; }
      }
    }
    e.patrolTimer -= dt;
    if (e.patrolTimer <= 0) { e.patrolAngle = Math.random() * Math.PI * 2; e.patrolTimer = 2 + Math.random() * 2.5; }
    const dx = Math.cos(e.patrolAngle) * 24 * dt, dy = Math.sin(e.patrolAngle) * 24 * dt;
    if (Math.hypot(e.x + dx - e.homeX, e.y + dy - e.homeY) < 60) { e.x += dx; e.y += dy; if (Math.abs(dx) > 0.1) e.facing = dx > 0 ? 1 : -1; }
    return;
  }

  // Trigger EVADE if pulled > 14 tiles (448px) from home
  if (Math.hypot(e.x - e.homeX, e.y - e.homeY) > 14 * TILE) {
    e.evading = true; e.inCombat = false; e.cast = null; e.threat = { vanguard: 0, arcanist: 0, mender: 0 };
    spawnText(e.x, e.y - 34, 'EVADE', '#cbd5e1', 14);
    if (state.targetEnemyId === e.id) state.targetEnemyId = null;
    return;
  }

  if (e.cast) {
    e.cast.timer += dt;
    if (e.cast.timer >= e.cast.duration) {
      if (e.cast.type === 'volley') {
        state.party.forEach(m => { if (m.hp > 0 && dist(e, m) < 340) damagePartyMember(m, e.damage * 1.45); });
        spawnText(e.x, e.y - 40, 'BLIGHT VOLLEY!', '#a3e635', 15);
      } else {
        const tgt = getTopThreatMember(e);
        if (tgt) damagePartyMember(tgt, e.damage * 1.75);
      }
      e.cast = null;
    }
    return;
  }

  const target = getTopThreatMember(e);
  if (!target) { e.inCombat = false; return; }

  if (e.tier === 'boss') {
    e.aoeTimer -= dt;
    if (e.aoeTimer <= 0) {
      e.aoeTimer = 9.5;
      state.telegraphs.push({ x: target.x, y: target.y, radius: 95, timer: 0, duration: 2.2, damage: e.damage * 2.35 });
      spawnText(e.x, e.y - 46, 'EARTHSHATTER — MOVE!', '#ef4444', 15);
    }
    e.specialTimer -= dt;
    if (e.specialTimer <= 0) { e.specialTimer = 11; e.cast = { name: 'Blight Volley', timer: 0, duration: 2.6, type: 'volley' }; return; }
  } else if (e.tier === 'rare') {
    e.specialTimer -= dt;
    if (e.specialTimer <= 0) { e.specialTimer = 9; e.cast = { name: 'Rending Howl', timer: 0, duration: 2.3, type: 'strike' }; return; }
  }

  const d = dist(e, target);
  if (d > 42) {
    const sp = e.slowTimer > 0 ? 60 : 112;
    const dx = ((target.x - e.x) / d) * sp * dt;
    e.x += dx; e.y += ((target.y - e.y) / d) * sp * dt;
    if (Math.abs(dx) > 0.1) e.facing = dx > 0 ? 1 : -1;
  } else {
    e.attackTimer -= dt;
    if (e.attackTimer <= 0) { e.attackTimer = 1.65; damagePartyMember(target, e.damage); }
  }
}

// ==================== RENDERING (WORLD, MINIMAP, ZONE MAP) ====================
function drawTiledArea(assetKey, x, y, w, h, fallbackColor, tileSize = 32) {
  const img = AssetManager.get(assetKey);
  if (x > state.camera.x + canvas.width || y > state.camera.y + canvas.height || x + w < state.camera.x || y + h < state.camera.y) return !!img;
  if (!img) { ctx.fillStyle = fallbackColor; ctx.fillRect(x, y, w, h); return false; }
  const startX = Math.max(x, Math.floor(state.camera.x / tileSize) * tileSize);
  const startY = Math.max(y, Math.floor(state.camera.y / tileSize) * tileSize);
  const endX = Math.min(x + w, state.camera.x + canvas.width + tileSize);
  const endY = Math.min(y + h, state.camera.y + canvas.height + tileSize);
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  const nv = img.naturalWidth >= img.naturalHeight * 1.8 ? Math.round(img.naturalWidth / img.naturalHeight) : 1, fw = img.naturalWidth / nv, fh = img.naturalHeight;
  if (nv === 1) { for (let tx = startX; tx < endX; tx += tileSize) for (let ty = startY; ty < endY; ty += tileSize) ctx.drawImage(img, tx, ty, tileSize, tileSize); }
  else for (let tx = startX; tx < endX; tx += tileSize) for (let ty = startY; ty < endY; ty += tileSize) {
    const v = (((tx / tileSize) * 73856093) ^ ((ty / tileSize) * 19349663)) >>> 0;
    ctx.drawImage(img, (v % nv) * fw, 0, fw, fh, tx, ty, tileSize, tileSize);
  }
  ctx.restore(); return true;
}

function drawSpriteOrFallback(assetKey, x, y, drawW, drawH, facing, animPhase, fallbackFn) {
  const img = typeof assetKey === 'string' ? AssetManager.get(assetKey) : assetKey;
  if (!img) { fallbackFn(); return; }
  const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
  const isTwoFrame = iw >= ih * 1.8;
  const frameW = isTwoFrame ? Math.floor(iw / 2) : iw;
  const frameIdx = isTwoFrame ? (Math.floor(animPhase) % 2) : 0;
  ctx.save(); ctx.translate(Math.round(x), Math.round(y));
  if (facing < 0) ctx.scale(-1, 1);
  ctx.drawImage(img, frameIdx * frameW, 0, frameW, ih, -drawW / 2, -drawH / 2, drawW, drawH);
  ctx.restore();
}

function drawProp(key, cx, bottomY, scale = 2) {
  const img = AssetManager.get(key); if (!img) return false;
  const w = img.naturalWidth * scale, h = img.naturalHeight * scale;
  ctx.drawImage(img, Math.round(cx - w / 2), Math.round(bottomY - h), w, h); return true;
}

function renderMapTerrain() {
  const map = MAPS[state.mapId];
  if (state.mapId === 'ironhearth') {
    const drew = drawTiledArea('tile_stone', 0, 0, map.w, map.h, '#1e293b', 32);
    if (!drew) {
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.1)'; ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x < map.w; x += 64) { ctx.moveTo(x, 0); ctx.lineTo(x, map.h); }
      for (let y = 0; y < map.h; y += 64) { ctx.moveTo(0, y); ctx.lineTo(map.w, y); }
      ctx.stroke();
    }
    // Roads inside Ironhearth
    drawTiledArea('tile_path', 3 * TILE, 17 * TILE, 26 * TILE, 3 * TILE, '#334155', 32);
    drawTiledArea('tile_path', 24 * TILE, 10 * TILE, 4 * TILE, 16 * TILE, '#334155', 32);

    // Buildings
    ctx.textAlign = 'center';
    const tImg = AssetManager.get('prop_tavern');
    if (tImg) { ctx.drawImage(tImg, IH_TAVERN.x, IH_TAVERN.y, IH_TAVERN.w, IH_TAVERN.h); ctx.fillStyle = '#fde68a'; ctx.font = '700 11px Inter'; ctx.fillText('THE BANKED EMBER', IH_TAVERN.x + IH_TAVERN.w / 2, IH_TAVERN.y - 6); }
    else {
      ctx.fillStyle = '#451a03'; ctx.fillRect(IH_TAVERN.x, IH_TAVERN.y, IH_TAVERN.w, IH_TAVERN.h);
      ctx.strokeStyle = '#d97706'; ctx.lineWidth = 3; ctx.strokeRect(IH_TAVERN.x, IH_TAVERN.y, IH_TAVERN.w, IH_TAVERN.h);
      ctx.fillStyle = '#fde68a'; ctx.font = '700 12px Inter'; ctx.fillText('🍺 THE BANKED EMBER', IH_TAVERN.x + IH_TAVERN.w / 2, IH_TAVERN.y + 56);
    }
    const fImg = AssetManager.get('prop_forge');
    if (fImg) { ctx.drawImage(fImg, IH_FORGE.x, IH_FORGE.y, IH_FORGE.w, IH_FORGE.h); ctx.fillStyle = '#fdba74'; ctx.font = '700 11px Inter'; ctx.fillText('FORGE ROW', IH_FORGE.x + IH_FORGE.w / 2, IH_FORGE.y - 6); }
    else {
      ctx.fillStyle = '#27272a'; ctx.fillRect(IH_FORGE.x, IH_FORGE.y, IH_FORGE.w, IH_FORGE.h);
      ctx.strokeStyle = '#f97316'; ctx.lineWidth = 2.5; ctx.strokeRect(IH_FORGE.x, IH_FORGE.y, IH_FORGE.w, IH_FORGE.h);
      ctx.fillStyle = '#fdba74'; ctx.font = '700 11px Inter'; ctx.fillText('⚒️ FORGE ROW', IH_FORGE.x + IH_FORGE.w / 2, IH_FORGE.y + 52);
    }

    // Healing Shrine
    const pulse = 0.7 + Math.sin(state.time * 3) * 0.25;
    ctx.fillStyle = `rgba(52, 211, 153, ${0.18 * pulse})`; ctx.beginPath(); ctx.arc(IH_SHRINE.x, IH_SHRINE.y, IH_SHRINE.r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#34d399'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#6ee7b7'; ctx.font = '700 11px Inter';
    if (drawProp('prop_healshrine', IH_SHRINE.x, IH_SHRINE.y + 22)) ctx.fillText('HEALING SHRINE', IH_SHRINE.x, IH_SHRINE.y + 40);
    else ctx.fillText('💚 HEALING SHRINE', IH_SHRINE.x, IH_SHRINE.y + 4);

    // Charter Stone
    if (drawProp('prop_charter', IH_CHARTER.x, IH_CHARTER.y + 16)) { ctx.fillStyle = '#fef08a'; ctx.font = '700 10px Inter'; ctx.fillText('CHARTER STONE', IH_CHARTER.x, IH_CHARTER.y - 20); }
    else {
      ctx.fillStyle = '#475569'; ctx.fillRect(IH_CHARTER.x - 14, IH_CHARTER.y - 18, 28, 32);
      ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2; ctx.strokeRect(IH_CHARTER.x - 14, IH_CHARTER.y - 18, 28, 32);
      ctx.fillStyle = '#fef08a'; ctx.font = '700 10px Inter'; ctx.fillText('🪨 CHARTER STONE', IH_CHARTER.x, IH_CHARTER.y - 24);
    }
    // Lamp posts along the main road
    IH_LAMPS.forEach(l => {
      if (l.x < state.camera.x - 40 || l.x > state.camera.x + canvas.width + 40 || l.y < state.camera.y - 60 || l.y > state.camera.y + canvas.height + 40) return;
      if (drawProp('prop_lamp', l.x, l.y + 4)) { ctx.fillStyle = `rgba(255, 190, 90, ${0.10 + Math.sin(state.time * 2 + l.x) * 0.02})`; ctx.beginPath(); ctx.arc(l.x, l.y - 26, 40, 0, Math.PI * 2); ctx.fill(); }
    });

    // Ironhearth Wayshrine
    drawWayshrineObj(IH_WAYSHRINE.x, IH_WAYSHRINE.y, true);
  } else if (state.mapId === 'whispering_woods') {
    drawTiledArea('tile_grass', 0, 0, map.w, map.h, '#143322', 32);
    // Lamplight Road segments
    WW_ROADS.forEach(r => drawTiledArea('tile_path', r.x1 * TILE, r.y1 * TILE, (r.x2 - r.x1) * TILE, (r.y2 - r.y1) * TILE, '#3f3424', 32));

    // Ranger's Rest Safe Clearing
    ctx.fillStyle = 'rgba(251, 191, 36, 0.08)';
    ctx.beginPath(); ctx.arc(WW_CAMPFIRE.x, WW_CAMPFIRE.y, 175, 0, Math.PI * 2); ctx.fill();
    // Campfire
    const fl = 0.8 + Math.sin(state.time * 8) * 0.2;
    ctx.fillStyle = `rgba(249, 115, 22, ${0.25 * fl})`; ctx.beginPath(); ctx.arc(WW_CAMPFIRE.x, WW_CAMPFIRE.y, WW_CAMPFIRE.r, 0, Math.PI * 2); ctx.fill();
    ctx.font = '22px Inter'; ctx.textAlign = 'center'; ctx.fillText('🔥', WW_CAMPFIRE.x, WW_CAMPFIRE.y + 7);
    ctx.fillStyle = '#fde68a'; ctx.font = '700 10px Inter'; ctx.fillText("RANGER'S REST CAMPFIRE", WW_CAMPFIRE.x, WW_CAMPFIRE.y + 26);
    drawWayshrineObj(WW_WAYSHRINE.x, WW_WAYSHRINE.y, state.wayshrines.rangers_rest);

    // Mossgrave Mill (Abandoned Sawmill)
    ctx.fillStyle = '#3b281c'; ctx.fillRect(78 * TILE, 16 * TILE, 140, 86);
    ctx.strokeStyle = '#92400e'; ctx.lineWidth = 3; ctx.strokeRect(78 * TILE, 16 * TILE, 140, 86);
    ctx.fillStyle = '#d6d3d1'; ctx.font = '700 11px Inter'; ctx.fillText('🪵 MOSSGRAVE MILL', 78 * TILE + 70, 16 * TILE + 48);

    // Cinder Run Burned Stream
    ctx.fillStyle = 'rgba(30, 41, 59, 0.7)'; ctx.fillRect(16 * TILE, 74 * TILE, 54 * TILE, 26);

    // Grimfang's Den Fallow-Tainted Spring
    const gp = 0.5 + Math.sin(state.time * 3) * 0.25;
    ctx.fillStyle = `rgba(132, 204, 22, ${0.28 * gp})`; ctx.beginPath(); ctx.arc(22 * TILE, 19 * TILE, 88, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#84cc16'; ctx.lineWidth = 2; ctx.stroke();

    // Hand-lit Waystones
    WW_WAYSTONES.forEach(ws => {
      if (ws.x < state.camera.x - 40 || ws.x > state.camera.x + canvas.width + 40 || ws.y < state.camera.y - 40 || ws.y > state.camera.y + canvas.height + 40) return;
      ctx.fillStyle = 'rgba(251, 191, 36, 0.18)'; ctx.beginPath(); ctx.arc(ws.x, ws.y, 22, 0, Math.PI * 2); ctx.fill();
      if (!drawProp('prop_waystone', ws.x, ws.y + 8)) {
        ctx.fillStyle = '#64748b'; ctx.fillRect(ws.x - 5, ws.y - 12, 10, 16);
        ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(ws.x, ws.y - 12, 4, 0, Math.PI * 2); ctx.fill();
      }
    });

    // Trees (frustum culled)
    WW_TREES.forEach(t => {
      if (t.x < state.camera.x - 40 || t.x > state.camera.x + canvas.width + 40 || t.y < state.camera.y - 40 || t.y > state.camera.y + canvas.height + 40) return;
      if (drawProp(t.r >= 27 ? 'prop_tree_l' : 'prop_tree_s', t.x, t.y + 24)) return;
      ctx.fillStyle = '#451a03'; ctx.fillRect(t.x - 5, t.y + 6, 10, 16);
      ctx.fillStyle = '#166534'; ctx.beginPath(); ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#15803d'; ctx.beginPath(); ctx.arc(t.x - 5, t.y - 5, t.r * 0.6, 0, Math.PI * 2); ctx.fill();
    });
  } else {
    // Slagborn Hollow
    drawTiledArea('tile_dungeon_floor', 0, 0, map.w, map.h, '#1c1917', 32);
    // Minecart tracks
    ctx.strokeStyle = '#57534e'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(4 * TILE, 17.5 * TILE); ctx.lineTo(32 * TILE, 17.5 * TILE); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(4 * TILE, 18.5 * TILE); ctx.lineTo(32 * TILE, 18.5 * TILE); ctx.stroke();
    // Boss arena circle
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.28)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(34 * TILE, 18 * TILE, 210, 0, Math.PI * 2); ctx.stroke();

    // Deepvein Shift Ledger (after Varek falls)
    if (state.varekDefeated) {
      const gl = 0.6 + Math.sin(state.time * 4) * 0.3;
      ctx.fillStyle = `rgba(250, 204, 21, ${0.3 * gl})`; ctx.beginPath(); ctx.arc(SHIFT_LEDGER.x, SHIFT_LEDGER.y, 24, 0, Math.PI * 2); ctx.fill();
      ctx.font = '20px Inter'; ctx.textAlign = 'center'; ctx.fillText('📖', SHIFT_LEDGER.x, SHIFT_LEDGER.y + 7);
      ctx.fillStyle = '#fef08a'; ctx.font = '700 10px Inter'; ctx.fillText('DEEPVEIN SHIFT LEDGER', SHIFT_LEDGER.x, SHIFT_LEDGER.y - 20);
    }
  }
}

function drawWayshrineObj(x, y, unlocked) {
  ctx.fillStyle = unlocked ? 'rgba(56, 189, 248, 0.22)' : 'rgba(100, 116, 139, 0.18)';
  ctx.beginPath(); ctx.arc(x, y, 26, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = unlocked ? '#38bdf8' : '#64748b'; ctx.lineWidth = 2; ctx.stroke();
  ctx.textAlign = 'center';
  if (!drawProp('prop_wayshrine', x, y + 18)) { ctx.font = '18px Inter'; ctx.fillText('🏮', x, y + 6); }
  ctx.fillStyle = unlocked ? '#7dd3fc' : '#94a3b8'; ctx.font = '700 9px Inter';
  ctx.fillText(unlocked ? 'WAYSHRINE' : 'LOCKED WAYSHRINE', x, y - 20);
}

function drawQuestGiver(npc) {
  const bob = Math.sin(state.time * 3.2 + npc.x) * 2.5;
  ctx.strokeStyle = npc.color; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.ellipse(npc.x, npc.y + 15, 17, 8, 0, 0, Math.PI * 2); ctx.stroke();
  drawSpriteOrFallback(npc.assetKey, npc.x, npc.y - 4, 48, 48, 1, state.time * 2, () => {
    if (npc.kind === 'board') {
      ctx.fillStyle = '#78350f'; ctx.fillRect(npc.x - 16, npc.y - 18, 32, 24);
      ctx.strokeStyle = '#d97706'; ctx.lineWidth = 2; ctx.strokeRect(npc.x - 16, npc.y - 18, 32, 24);
      ctx.fillStyle = '#fef3c7'; ctx.fillRect(npc.x - 11, npc.y - 13, 8, 10); ctx.fillRect(npc.x + 2, npc.y - 11, 9, 10);
    } else {
      ctx.fillStyle = npc.accent; ctx.fillRect(npc.x - 11, npc.y - 12, 22, 22);
      ctx.fillStyle = npc.color;  ctx.fillRect(npc.x - 9, npc.y - 10, 18, 16);
      ctx.fillStyle = '#fde68a';  ctx.fillRect(npc.x - 7, npc.y - 22, 14, 11);
    }
  });
  ctx.fillStyle = '#fef08a'; ctx.font = '700 10px Inter'; ctx.textAlign = 'center';
  ctx.fillText(npc.name, npc.x, npc.y + 29);

  const st = getNpcQuestStatus(npc.id);
  if (st.marker) {
    const my = npc.y - 36 + bob * 1.5;
    ctx.save(); ctx.font = '900 22px Inter, sans-serif'; ctx.textAlign = 'center';
    ctx.strokeStyle = '#020617'; ctx.lineWidth = 5; ctx.strokeText(st.marker, npc.x, my);
    ctx.fillStyle = st.color; ctx.fillText(st.marker, npc.x, my); ctx.restore();
  }
}

function drawPartyMember(m) {
  const def = CLASS_DEFS[m.id], isPlayer = m.id === state.controlledId, bob = Math.sin(m.animPhase * 1.5) * 2;
  ctx.strokeStyle = isPlayer ? '#ffffff' : def.color; ctx.lineWidth = isPlayer ? 2.5 : 1.5;
  ctx.beginPath(); ctx.ellipse(m.x, m.y + 14, 16, 8, 0, 0, Math.PI * 2); ctx.stroke();
  if (m.buffs.aegis > 0 || m.buffs.shield > 0) {
    ctx.strokeStyle = '#60a5fa'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(m.x, m.y, 24, 0, Math.PI * 2); ctx.stroke();
  }
  drawSpriteOrFallback(m.look ? lookSprite(AssetManager.get(`sprite_${m.id}`), m.id, m.look) : `sprite_${m.id}`, m.x, m.y - 4 + bob, 48, 48, m.facing, m.animPhase, () => {
    ctx.fillStyle = m.hp <= 0 ? '#475569' : def.color; ctx.fillRect(m.x - 10, m.y - 12 + bob, 20, 20);
    ctx.fillStyle = '#fde68a'; ctx.fillRect(m.x - 7, m.y - 22 + bob, 14, 11);
    ctx.fillStyle = '#0f172a'; ctx.fillRect(m.x + (m.facing > 0 ? 1 : -5), m.y - 18 + bob, 3, 3);
  });
  ctx.fillStyle = isPlayer ? '#ffffff' : '#cbd5e1'; ctx.font = '700 10px Inter'; ctx.textAlign = 'center';
  ctx.fillText(m.name, m.x, m.y - 28);
}

function drawEnemy(e) {
  const isTarget = e.id === state.targetEnemyId;
  const radius = e.tier === 'boss' ? 28 : e.tier === 'rare' ? 21 : 15;
  const drawSize = e.tier === 'boss' ? 72 : e.tier === 'rare' ? 56 : 48;
  const dispColor = e.disposition === 'neutral' && !e.inCombat ? '#facc15' : '#ef4444';

  if (isTarget) {
    ctx.strokeStyle = dispColor; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(e.x, e.y + radius * 0.65, radius + 8, radius * 0.48, 0, 0, Math.PI * 2); ctx.stroke();
  }
  drawSpriteOrFallback(e.spriteKey, e.x, e.y - 2, drawSize, drawSize, e.facing, e.animPhase, () => {
    ctx.fillStyle = e.tier === 'boss' ? '#991b1b' : e.tier === 'rare' ? '#6b21a8' : e.kind === 'wolf' ? '#64748b' : e.kind === 'boar' ? '#78350f' : e.kind === 'surveyor' ? '#1d4ed8' : '#b91c1c';
    ctx.fillRect(e.x - radius, e.y - radius, radius * 2, radius * 1.8);
    if (e.tier !== 'normal') { ctx.strokeStyle = e.tier === 'boss' ? '#f59e0b' : '#cbd5e1'; ctx.lineWidth = 2.5; ctx.strokeRect(e.x - radius, e.y - radius, radius * 2, radius * 1.8); }
  });
  const bw = radius * 2.4;
  ctx.fillStyle = '#0f172a'; ctx.fillRect(e.x - bw / 2, e.y - radius - 14, bw, 6);
  ctx.fillStyle = dispColor; ctx.fillRect(e.x - bw / 2, e.y - radius - 14, bw * Math.max(0, e.hp / e.maxHp), 6);
  if (e.cast) {
    ctx.fillStyle = '#facc15'; ctx.font = '800 11px Inter'; ctx.textAlign = 'center';
    ctx.fillText(`⚡ ${e.cast.name}`, e.x, e.y - radius - 20);
  }
}

// Rounded-rect path that works on old Android WebViews (ctx.roundRect needs Chrome 99+)
function rrectPath(c, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
const drawList = [];
let lastMiniT = -1, lastMiniMap = null;
function render() {
  ctx.imageSmoothingEnabled = false;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; // self-heal: never inherit a broken transform
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  ctx.translate(-Math.round(state.camera.x), -Math.round(state.camera.y));

  renderMapTerrain();

  // Telegraphs
  state.telegraphs.forEach(tg => {
    const pct = Math.min(1, tg.timer / tg.duration);
    ctx.fillStyle = 'rgba(239, 68, 68, 0.18)'; ctx.beginPath(); ctx.arc(tg.x, tg.y, tg.radius, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(239, 68, 68, 0.42)'; ctx.beginPath(); ctx.arc(tg.x, tg.y, tg.radius * pct, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(tg.x, tg.y, tg.radius, 0, Math.PI * 2); ctx.stroke();
  });

  // Nodes
  state.nodes.filter(n => n.map === state.mapId && n.respawn <= 0).forEach(n => {
    const glow = 0.6 + Math.sin(state.time * 4) * 0.3;
    ctx.fillStyle = n.type === 'ore' ? `rgba(245, 158, 11, ${glow})` : `rgba(74, 222, 128, ${glow})`;
    ctx.beginPath(); ctx.arc(n.x, n.y, 13, 0, Math.PI * 2); ctx.fill();
    ctx.font = '14px Inter'; ctx.textAlign = 'center'; ctx.fillText(n.type === 'ore' ? '⛏️' : '🌿', n.x, n.y + 5);
  });

  // Portals
  PORTALS.filter(pt => pt.map === state.mapId).forEach(pt => {
    const pImg = AssetManager.get('tile_portal');
    if (pImg) ctx.drawImage(pImg, pt.x - pt.r, pt.y - pt.r, pt.r * 2, pt.r * 2);
    else {
      ctx.save(); ctx.translate(pt.x, pt.y); ctx.rotate(state.time * 2.5);
      ctx.strokeStyle = pt.toMap === 'slagborn_hollow' ? '#a855f7' : '#38bdf8'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, 0, pt.r, 0, Math.PI * 1.5); ctx.stroke(); ctx.restore();
      ctx.fillStyle = pt.toMap === 'slagborn_hollow' ? 'rgba(168, 85, 247, 0.28)' : 'rgba(56, 189, 248, 0.25)';
      ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r - 4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#f8fafc'; ctx.font = '700 11px Inter'; ctx.textAlign = 'center';
    ctx.fillText(pt.pill.replace('[E / A] ', '').toUpperCase(), pt.x, pt.y - pt.r - 8);
  });

  // Y-Sorted Entities
  const vx0 = state.camera.x - 90, vy0 = state.camera.y - 110, vx1 = state.camera.x + canvas.width + 90, vy1 = state.camera.y + canvas.height + 90;
  const onScreen = o => o.x > vx0 && o.x < vx1 && o.y > vy0 && o.y < vy1;
  drawList.length = 0;
  for (const npc of QUEST_GIVERS) if (npc.map === state.mapId && onScreen(npc)) drawList.push({ y: npc.y, t: 0, o: npc });
  for (const e of getMapEnemies()) if (e.alive && onScreen(e)) drawList.push({ y: e.y, t: 1, o: e });
  for (const m of state.party) drawList.push({ y: m.y, t: 2, o: m });
  drawList.sort((a, b) => a.y - b.y);
  for (const d of drawList) { if (d.t === 0) drawQuestGiver(d.o); else if (d.t === 1) drawEnemy(d.o); else drawPartyMember(d.o); }

  if (activeInteract && !isAnyModalOpen()) {
    const px = activeInteract.x, py = activeInteract.y - 58;
    ctx.save(); ctx.font = '800 11px Inter, sans-serif';
    const tw = ctx.measureText(activeInteract.pill).width + 18;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)'; ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 1.5;
    ctx.beginPath(); rrectPath(ctx, px - tw / 2, py - 12, tw, 22, 11); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fef3c7'; ctx.textAlign = 'center'; ctx.fillText(activeInteract.pill, px, py + 3); ctx.restore();
  }

  state.projectiles.forEach(pr => {
    ctx.fillStyle = pr.color; ctx.beginPath(); ctx.arc(pr.x, pr.y, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(pr.x, pr.y, 2.5, 0, Math.PI * 2); ctx.fill();
  });
  state.particles.forEach(pt => { ctx.globalAlpha = Math.max(0, pt.life * 2); ctx.fillStyle = pt.color; ctx.fillRect(pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size); });
  ctx.globalAlpha = 1;
  state.floatingTexts.forEach(ft => {
    ctx.globalAlpha = Math.min(1, ft.life / (ft.maxLife * 0.4));
    ctx.font = `800 ${ft.size}px Inter, sans-serif`; ctx.textAlign = 'center';
    ctx.strokeStyle = 'rgba(2, 6, 23, 0.9)'; ctx.lineWidth = 3; ctx.strokeText(ft.text, ft.x, ft.y);
    ctx.fillStyle = ft.color; ctx.fillText(ft.text, ft.x, ft.y);
  });
  ctx.globalAlpha = 1;
  ctx.restore();

  // Minimap redraws ~8x/sec (and instantly on map change) instead of every frame
  if (state.time - lastMiniT > 0.125 || lastMiniMap !== state.mapId) {
    lastMiniT = state.time; lastMiniMap = state.mapId;
    renderMinimap(miniCtx, miniCanvas.width, miniCanvas.height, false);
  }
}

function renderMinimap(c, w, h, full) {
  const map = MAPS[state.mapId];
  const sx = w / map.w, sy = h / map.h;
  c.fillStyle = state.mapId === 'ironhearth' ? '#1e293b' : state.mapId === 'whispering_woods' ? '#143322' : '#1c1917';
  c.fillRect(0, 0, w, h);

  if (state.mapId === 'whispering_woods') {
    c.fillStyle = '#574a35';
    WW_ROADS.forEach(r => c.fillRect(r.x1 * TILE * sx, r.y1 * TILE * sy, (r.x2 - r.x1) * TILE * sx, (r.y2 - r.y1) * TILE * sy));
    // Subzone highlights
    c.fillStyle = 'rgba(132, 204, 22, 0.25)'; c.beginPath(); c.arc(22 * TILE * sx, 19 * TILE * sy, 140 * sx, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgba(251, 191, 36, 0.2)'; c.beginPath(); c.arc(WW_CAMPFIRE.x * sx, WW_CAMPFIRE.y * sy, 180 * sx, 0, Math.PI * 2); c.fill();
    if (full) {
      c.fillStyle = '#e2e8f0'; c.font = '700 12px Inter'; c.textAlign = 'center';
      c.fillText("Ranger's Rest", 60 * TILE * sx, 40 * TILE * sy);
      c.fillText('Mossgrave Mill (Lv 2–3)', 81 * TILE * sx, 13 * TILE * sy);
      c.fillText("Grimfang's Den (Lv 5)", 23 * TILE * sx, 13 * TILE * sy);
      c.fillText('Cinder Run (Lv 3–5)', 46 * TILE * sx, 64 * TILE * sy);
      c.fillText('Lamplight Road', 92 * TILE * sx, 42 * TILE * sy);
    }
  } else if (state.mapId === 'ironhearth' && full) {
    c.fillStyle = '#e2e8f0'; c.font = '700 12px Inter'; c.textAlign = 'center';
    c.fillText('The Gatewall', 7 * TILE * sx, 13 * TILE * sy);
    c.fillText('The Banked Ember', 20 * TILE * sx, 5 * TILE * sy);
    c.fillText('Forge Row', 36 * TILE * sx, 5 * TILE * sy);
    c.fillText('Shrine Square', 26 * TILE * sx, 29 * TILE * sy);
  }

  // Portals
  PORTALS.filter(pt => pt.map === state.mapId).forEach(pt => {
    c.fillStyle = pt.toMap === 'slagborn_hollow' ? '#a855f7' : '#38bdf8';
    c.beginPath(); c.arc(pt.x * sx, pt.y * sy, full ? 7 : 3, 0, Math.PI * 2); c.fill();
  });

  // Quest Giver markers (! / ?)
  QUEST_GIVERS.filter(n => n.map === state.mapId).forEach(npc => {
    const st = getNpcQuestStatus(npc.id);
    if (st.marker) {
      c.fillStyle = st.color; c.font = full ? '900 16px Inter' : '900 10px Inter'; c.textAlign = 'center';
      c.fillText(st.marker, npc.x * sx, npc.y * sy + (full ? 5 : 3));
    }
  });

  // Player dot
  const p = getPlayer();
  c.fillStyle = '#ffffff'; c.beginPath(); c.arc(p.x * sx, p.y * sy, full ? 6 : 3, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#38bdf8'; c.lineWidth = full ? 2.5 : 1.5; c.stroke();
}

function renderZoneMapModal() {
  const map = MAPS[state.mapId];
  document.getElementById('zoneMapTitle').textContent = `🗺️ ${map.name} — ${map.subtitle}`;
  const zc = document.getElementById('zoneMapCanvas');
  renderMinimap(zc.getContext('2d'), zc.width, zc.height, true);

  document.getElementById('wayshrineBar').innerHTML = `
    <span class="font-bold text-sky-300">🏮 Wayshrine Fast Travel:</span>
    <div class="flex flex-wrap gap-2">
      <button onclick="fastTravelWayshrine('ironhearth')" class="px-3 py-1 rounded-lg bg-slate-800 hover:bg-sky-900 border border-sky-500/40 text-sky-200 font-bold">Ironhearth (Shrine Square)</button>
      <button onclick="fastTravelWayshrine('rangers_rest')" ${state.wayshrines.rangers_rest ? '' : 'disabled'} class="px-3 py-1 rounded-lg font-bold border ${state.wayshrines.rangers_rest ? 'bg-slate-800 hover:bg-amber-900 border-amber-400/50 text-amber-200' : 'bg-slate-900 border-slate-700 text-slate-500 cursor-not-allowed'}">
        ${state.wayshrines.rangers_rest ? "Ranger's Rest (Unlocked)" : "Ranger's Rest (Undiscovered)"}
      </button>
    </div>`;
}

// ==================== HUD & MODALS ====================
function buildHotbar() {
  for (let i = 0; i < 6; i++) { delete _el['cdOv_' + i]; delete _el['cdTxt_' + i]; }
  const player = getPlayer(), def = CLASS_DEFS[player.id], gpLabels = ['1/A', '2/B', '3/X', '4/Y', '5/L1', '6/L2'];
  document.getElementById('hotbar').innerHTML = def.skills.map((sk, i) => {
    const iconImg = AssetManager.get(`icon_slot_${i + 1}`);
    const iconHtml = iconImg ? `<img src="${iconImg.src}" class="w-6 h-6 sm:w-8 sm:h-8 object-contain pixel-art" />` : `<span class="text-base sm:text-xl leading-none">${sk.icon}</span>`;
    return `<button onclick="useSkill(getPlayer(), ${i})" id="skillBtn_${i}" class="skill-btn w-11 h-11 sm:w-13 sm:h-13 rounded-xl bg-slate-900 border border-slate-600/80 hover:border-amber-400 flex flex-col items-center justify-center relative" title="${sk.name}: ${sk.desc}">
      ${iconHtml}<span class="text-[8px] sm:text-[9px] font-mono text-slate-300 mt-0.5">${gpLabels[i]}</span>
      <div id="cdOv_${i}" class="cd-overlay" style="height: 0%"></div>
      <span id="cdTxt_${i}" class="absolute inset-0 flex items-center justify-center text-xs font-mono font-extrabold text-amber-300 drop-shadow hidden"></span></button>`;
  }).join('');
}

// ---- cached DOM helpers: only touch the DOM when a value actually changes ----
const _el = {};
const $id = id => _el[id] || (_el[id] = document.getElementById(id));
function setTxt(id, v) { const el = $id(id); v = String(v); if (el._t !== v) { el._t = v; el.textContent = v; } }
function setCls(id, v) { const el = $id(id); if (el._c !== v) { el._c = v; el.className = v; } }
function setW(id, pct) { const el = $id(id), v = pct.toFixed(1) + '%'; if (el._w !== v) { el._w = v; el.style.width = v; } }
function setH(id, pct) { const el = $id(id), v = pct.toFixed(1) + '%'; if (el._hh !== v) { el._hh = v; el.style.height = v; } }
function setHidden(id, hide) { const el = $id(id); if (el._hd !== hide) { el._hd = hide; el.classList.toggle('hidden', hide); } }

let hudAcc = 1, partyFramesKey = '';
function ensurePartyFrames() {
  const key = state.party.map(m => m.id + m.name).join() + '|' + state.controlledId + '|' + state.selectedAllyId + '|' + state.level;
  if (key === partyFramesKey) return;
  partyFramesKey = key;
  document.getElementById('partyFrames').innerHTML = state.party.map(m => {
    const def = CLASS_DEFS[m.id], isCtrl = m.id === state.controlledId, isSel = m.id === state.selectedAllyId;
    return `<div onclick="state.selectedAllyId='${m.id}'" class="hud-panel rounded-xl px-2 py-1.5 cursor-pointer transition ${isCtrl ? 'border-amber-400/90' : isSel ? 'border-emerald-400' : ''}">
      <div class="flex items-center justify-between text-[11px] font-bold mb-1"><span style="color:${def.color}">${isCtrl ? '★ ' : ''}${m.name}</span><span class="pf-lv text-[10px] text-slate-400">Lv ${state.level}</span></div>
      <div class="w-full h-2.5 bg-slate-900 rounded overflow-hidden mb-1"><div id="pfHp_${m.id}" class="h-full bg-emerald-500 transition-all duration-75" style="width:0%"></div></div>
      <div class="w-full h-1.5 bg-slate-900 rounded overflow-hidden"><div id="pfRes_${m.id}" class="h-full transition-all duration-75" style="width:0%; background:${def.resColor}"></div></div></div>`;
  }).join('');
  state.party.forEach(m => { delete _el['pfHp_' + m.id]; delete _el['pfRes_' + m.id]; });
}

function updateHUD() {
  const player = getPlayer(), map = MAPS[state.mapId];
  ensurePartyFrames();
  state.party.forEach(m => {
    setW('pfHp_' + m.id, Math.max(0, (m.hp / m.maxHp) * 100));
    setW('pfRes_' + m.id, Math.max(0, (m.res / m.maxRes) * 100));
  });

  const tgt = getTargetEnemy();
  setHidden('targetFrameWrap', !tgt);
  if (tgt) {
    setCls('targetFrame', 'hud-panel rounded-xl px-3 py-2 ' + (tgt.tier === 'boss' ? 'elite-gold' : tgt.tier === 'rare' ? 'elite-silver' : ''));
    setTxt('targetName', (tgt.tier === 'boss' ? '👑 ' : tgt.tier === 'rare' ? '⭐ ' : '') + tgt.name);
    setTxt('targetLevel', `Lv ${tgt.level}`);
    const topT = getTopThreatMember(tgt);
    setTxt('targetThreat', tgt.inCombat && topT ? `AGG: ${topT.name.slice(0, 4)}` : (tgt.disposition === 'neutral' ? 'NEUTRAL' : 'HOSTILE'));
    setW('targetHpBar', Math.max(0, (tgt.hp / tgt.maxHp) * 100));
    setTxt('targetHpText', `${Math.ceil(tgt.hp)} / ${tgt.maxHp}`);
    setHidden('targetCastWrap', !tgt.cast);
    if (tgt.cast) { setTxt('targetCastName', tgt.cast.name); setW('targetCastBar', Math.min(100, (tgt.cast.timer / tgt.cast.duration) * 100)); }
  }

  setHidden('playerCastWrap', !state.playerCast);
  if (state.playerCast) {
    setTxt('playerCastName', state.playerCast.name);
    setTxt('playerCastTime', `${Math.max(0, state.playerCast.duration - state.playerCast.timer).toFixed(1)}s`);
    setW('playerCastBar', Math.min(100, (state.playerCast.timer / state.playerCast.duration) * 100));
  }

  setTxt('zoneName', map.name);
  const zd = $id('zoneDot'); if (zd._bg !== map.dotColor) { zd._bg = map.dotColor; zd.style.background = map.dotColor; }
  setTxt('goldVal', state.gold); setTxt('dustVal', state.dust); setTxt('tokenVal', state.tokens);

  setTxt('potionCount', state.potions);
  if (state.potionCd > 0) { setH('potionCdOv', (state.potionCd / 15) * 100); setTxt('potionCdTxt', Math.ceil(state.potionCd)); setHidden('potionCdTxt', false); }
  else { setH('potionCdOv', 0); setHidden('potionCdTxt', true); }

  CLASS_DEFS[player.id].skills.forEach((sk, i) => {
    const cd = player.cooldowns[i];
    if (!document.getElementById('cdOv_' + i)) return;
    if (cd > 0) { setH('cdOv_' + i, (cd / sk.cd) * 100); setTxt('cdTxt_' + i, cd.toFixed(1)); setHidden('cdTxt_' + i, false); }
    else { setH('cdOv_' + i, 0); setHidden('cdTxt_' + i, true); }
  });

  const xpPct = state.level >= 20 ? 100 : Math.min(100, (state.xp / state.xpToNext) * 100);
  setW('xpBar', xpPct);
  setTxt('xpText', state.level >= 20 ? 'Level 20 (MAX)' : `Level ${state.level} — ${state.xp} / ${state.xpToNext} XP`);
}

function openModal(id) {
  closeModals();
  document.getElementById(id).classList.remove('hidden');
  if (id === 'bagModal') renderBagModal();
  if (id === 'partyModal') renderPartyModal();
  if (id === 'assetsModal') renderAssetGrid();
  if (id === 'questLogModal') renderQuestLogModal();
  if (id === 'zoneMapModal') renderZoneMapModal();
}

function closeModals(clearQuestCtx = true) {
  MODAL_IDS.forEach(id => document.getElementById(id).classList.add('hidden'));
  if (clearQuestCtx) state.activeQuestModalCtx = null;
  state.resetArmed = false; AssetManager.clearArmed = false;
  const rb = document.getElementById('resetSaveBtn'); if (rb) rb.textContent = 'Reset Save';
  const cb = document.getElementById('clearAssetsBtn'); if (cb) cb.textContent = 'Clear All Custom Art';
}

function renderBagModal() {
  document.getElementById('bagGold').textContent = state.gold; document.getElementById('bagPotions').textContent = state.potions;
  document.getElementById('bagHerb').textContent = state.materials.herb; document.getElementById('bagOre').textContent = state.materials.ore;
  document.getElementById('bagDust').textContent = state.dust; document.getElementById('bagTokens').textContent = state.tokens;
  document.getElementById('equippedGrid').innerHTML = state.party.map(m => {
    const s = getMemberStats(m);
    const slotRow = (icon, key, label) => { const it = m.equipment[key]; return `<div class="text-[11px] truncate">${icon} <span class="${it ? 'rarity-' + it.rarity : 'text-slate-500'}">${it ? it.name : label}</span></div>`; };
    return `<div class="bg-slate-900/80 border border-slate-700/70 rounded-xl p-2.5 text-xs space-y-0.5">
      <div class="font-bold mb-1" style="color:${CLASS_DEFS[m.id].color}">${m.name} <span class="text-slate-400 font-normal">(${s.maxHp} HP / ${Math.round(s.power)} Pwr)</span></div>
      ${slotRow('🗡️','weapon','Empty Weapon')}${slotRow('🛡️','armor','Empty Chest')}${slotRow('🥾','boots','Empty Boots')}${slotRow('💍','ring','Empty Ring')}</div>`;
  }).join('');
  document.getElementById('bagCount').textContent = state.bag.length;
  const bl = document.getElementById('bagList');
  if (state.bag.length === 0) { bl.innerHTML = `<div class="col-span-full text-center text-xs text-slate-500 py-6">Backpack is empty.</div>`; return; }
  bl.innerHTML = state.bag.map(item => {
    const icon = item.slot === 'weapon' ? '🗡️' : item.slot === 'boots' ? '🥾' : item.slot === 'ring' ? '💍' : '🛡️';
    return `<div class="bg-slate-900/80 border rounded-xl p-2.5 text-xs flex flex-col justify-between gap-2 rarity-${item.rarity}">
      <div><div class="font-bold">${icon} ${item.name}</div><div class="text-[11px] text-slate-300 mt-0.5">${item.power ? `+${item.power} Power ` : ''}${item.hp ? `+${item.hp} HP` : ''} • Lv ${item.level}</div></div>
      <div class="flex flex-wrap gap-1">${state.party.map(m => `<button onclick="equipItem('${item.uid}','${m.id}')" class="text-[10px] bg-slate-800 hover:bg-slate-700 text-slate-100 px-2 py-1 rounded border border-slate-600">Equip ${m.name.slice(0,4)}</button>`).join('')}
      <button onclick="salvageItem('${item.uid}')" class="text-[10px] bg-purple-950/80 hover:bg-purple-900 text-purple-200 px-2 py-1 rounded border border-purple-600/50 ml-auto">✨ Salvage</button></div></div>`;
  }).join('');
}

function equipItem(uid, memberId) {
  const idx = state.bag.findIndex(i => i.uid === uid); if (idx === -1) return;
  const item = state.bag[idx], m = state.party.find(p => p.id === memberId), old = m.equipment[item.slot];
  m.equipment[item.slot] = item; state.bag.splice(idx, 1); if (old) state.bag.push(old);
  recalcPartyMaxStats(false); renderBagModal(); saveGame(false);
}
function salvageItem(uid) {
  const idx = state.bag.findIndex(i => i.uid === uid); if (idx === -1) return;
  const item = state.bag[idx], dustGain = item.rarity === 'epic' ? 12 : item.rarity === 'rare' ? 6 : item.rarity === 'uncommon' ? 3 : 1;
  state.dust += dustGain; state.bag.splice(idx, 1); showToast(`✨ Salvaged for +${dustGain} Arcane Dust`); renderBagModal(); saveGame(false);
}
function salvageAllCommon() {
  let count = 0; state.bag = state.bag.filter(i => { if (i.rarity === 'common') { count++; return false; } return true; });
  if (count > 0) { state.dust += count; showToast(`✨ Salvaged ${count} common items`); renderBagModal(); saveGame(false); }
}

function renderPartyModal() {
  document.getElementById('partyClassCards').innerHTML = state.party.map(m => {
    const def = CLASS_DEFS[m.id], isCtrl = m.id === state.controlledId;
    return `<div class="bg-slate-900/80 border ${isCtrl ? 'border-amber-400' : 'border-slate-700'} rounded-xl p-3 flex flex-col justify-between gap-2">
      <div><div class="font-extrabold text-sm" style="color:${def.color}">${m.name}</div><div class="text-[11px] text-slate-400">${def.role} • ${def.resName}</div></div>
      <button onclick="switchClass('${m.id}')" class="w-full py-1.5 rounded-lg text-xs font-bold ${isCtrl ? 'bg-amber-500/20 text-amber-300 border border-amber-400/50' : 'bg-slate-800 hover:bg-slate-700 text-white'}">${isCtrl ? '★ Controlling' : 'Take Control'}</button></div>`;
  }).join('');
  document.getElementById('optAutoInterrupt').checked = state.aiOptions.autoInterrupt;
  document.getElementById('optAutoTaunt').checked = state.aiOptions.autoTaunt;
  document.getElementById('optAggressiveDps').checked = state.aiOptions.aggressiveDps;
}
function switchClass(classId) { state.controlledId = classId; state.playerCast = null; buildHotbar(); renderPartyModal(); showToast(`Switched control to ${CLASS_DEFS[classId].name}!`); }
function updateAiOptions() {
  state.aiOptions.autoInterrupt = document.getElementById('optAutoInterrupt').checked;
  state.aiOptions.autoTaunt = document.getElementById('optAutoTaunt').checked;
  state.aiOptions.aggressiveDps = document.getElementById('optAggressiveDps').checked;
  saveGame(false);
}
function handleResetSave() {
  const btn = document.getElementById('resetSaveBtn');
  if (!state.resetArmed) { state.resetArmed = true; btn.textContent = 'Click Again to Confirm Reset'; return; }
  if (state.character) beginCharacter(state.character, true); else { initNewGame(); buildHotbar(); renderQuestTracker(); closeModals(); }
  showToast('🔄 Save Reset! Starting fresh in Ironhearth.');
}

// ==================== HUD MODE (auto / compact / full) ====================
const HUD_KEY = 'project_ironhearth_hud_mode';
let hudMode = 'auto', gamepadSeen = false;
try { hudMode = localStorage.getItem(HUD_KEY) || 'auto'; } catch (_) {}
function applyHudMode() {
  const compact = hudMode === 'compact' || (hudMode === 'auto' && (gamepadSeen || window.innerHeight < 520));
  document.documentElement.classList.toggle('hud-compact', compact);
  if (compact && gamepadSeen && !joyUserChoice) joyZone.classList.add('hidden'); // physical sticks: no on-screen thumbstick
  const lbl = document.getElementById('hudModeLabel');
  if (lbl) lbl.textContent = 'HUD: ' + (hudMode === 'auto' ? 'Auto' : hudMode === 'compact' ? 'Compact' : 'Full');
}
function cycleHudMode() {
  hudMode = { auto: 'compact', compact: 'full', full: 'auto' }[hudMode];
  try { localStorage.setItem(HUD_KEY, hudMode); } catch (_) {}
  applyHudMode(); showToast('HUD mode: ' + hudMode);
}
window.addEventListener('resize', applyHudMode);
document.getElementById('errBanner').addEventListener('click', e => e.currentTarget.classList.add('hidden'));

// ==================== STARTUP ====================
applyHudMode();
{ const cm = navigator.userAgent.match(/Chrome\/(\d+)/); const el = document.getElementById('uaInfo'); if (el) el.textContent = 'WebView: Chrome ' + (cm ? cm[1] : '?') + ' · v0.6.0'; }
AssetManager.init();
initTitle({ assets: AssetManager, classDefs: CLASS_DEFS, version: 'v0.6.0', onStart: meta => beginCharacter(meta) });
if (/[?&]notitle\b/.test(location.search)) beginCharacter(Profile.lastChar() || Profile.addChar({ name: 'Tester', classId: 'vanguard' }));
else { initNewGame(); buildHotbar(); renderQuestTracker(); showTitle('main'); }

let lastTime = performance.now();
const MIN_FRAME_MS = 10; // caps ~100fps; a 120Hz screen runs at 60, a 60/90Hz screen runs flat out
function loop(now) {
  requestAnimationFrame(loop);
  if (isTitleOpen()) { lastTime = now; return; }
  const elapsed = now - lastTime;
  if (elapsed < MIN_FRAME_MS) return;
  lastTime = now;
  try { update(Math.min(0.05, elapsed / 1000)); } catch (e) { reportError('update', e); }
  try { render(); } catch (e) { reportError('render', e); ctx.setTransform(1, 0, 0, 1, 0, 0); }
}
function reportError(where, e) {
  const msg = where + ': ' + (e && e.message ? e.message : e);
  try { localStorage.setItem('project_ironhearth_last_error', msg + ' @ ' + new Date().toISOString()); } catch (_) {}
  if (reportError._last === msg) return;
  reportError._last = msg;
  const el = document.getElementById('errBanner');
  if (el) { el.textContent = '⚠ ' + msg + ' (tap to hide)'; el.classList.remove('hidden'); }
  console.error(e);
}
document.addEventListener('visibilitychange', () => { lastTime = performance.now(); if (document.hidden) saveGame(false); });
requestAnimationFrame(loop);

// ==================== GLOBAL EXPORTS ====================
// Inline HTML handlers (onclick=...) and debug/test hooks need these on window.
Object.assign(window, { Profile, beginCharacter, returnToTitle, showTitle, MAPS, canvas, cycleHudMode, AssetManager, QUEST_GIVERS, acceptQuest, buildHotbar, closeModals, equipItem, fastTravelWayshrine, gainXp, getMapEnemies, getPlayer, getTargetEnemy, handleClearAllAssets, handleResetSave, initNewGame, openModal, render, renderQuestTracker, salvageAllCommon, salvageItem, saveGame, setAssetTab, state, switchClass, tabTarget, toggleQuestTracker, toggleStance, toggleTouchControls, transitionToMap, triggerAssetUpload, triggerInteract, turnInQuest, update, updateAiOptions, useHealthPotion, useSkill });
