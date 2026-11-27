import './style.css';
import * as Profile from './profile.js';
import { initTitle, showTitle, isTitleOpen } from './title.js';
import * as Music from './music.js';
import { TREES, TIER_REQ, talentPointsAt, findTalent, treeOf, pointsInTree, spentPoints, canLearn, autoPicks, computeFx } from './talents.js';
import { lookSprite, SKIN_TONES, HAIR_COLORS, ACCENTS } from './recolor.js';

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
  { key: 'tile_plaza',         category: 'tiles',   label: 'Shrine Square Flagstones', path: './assets/tiles/plaza.png', sizeHint: '16×16 (or 64×16 = 4 variants)' },
  { key: 'tile_citywall',      category: 'tiles',   label: 'City Wall',      path: './assets/tiles/citywall.png',      sizeHint: '16×16 (or 32×16)' },
  { key: 'tile_gravel',        category: 'tiles',   label: 'Rail Yard Gravel', path: './assets/tiles/gravel.png',        sizeHint: '16×16 (or 64×16)' },
  { key: 'tile_rail',          category: 'tiles',   label: 'Rail Track',       path: './assets/tiles/rail.png',          sizeHint: '16×16 (or 32×16)' },
  { key: 'tile_portal',        category: 'tiles',   label: 'Portal Tile',    path: './assets/tiles/portal.png',        sizeHint: '32×32' },

  { key: 'sprite_vanguard', category: 'sprites', label: 'Vanguard (Tank)',   path: './assets/sprites/vanguard.png', sizeHint: '32×32 or 64×32' },
  { key: 'sprite_arcanist', category: 'sprites', label: 'Arcanist (DPS)',    path: './assets/sprites/arcanist.png', sizeHint: '32×32 or 64×32' },
  { key: 'sprite_mender',   category: 'sprites', label: 'Mender (Healer)',   path: './assets/sprites/mender.png',   sizeHint: '32×32 or 64×32' },
  { key: 'sprite_wolf',     category: 'sprites', label: 'Forest Wolf',       path: './assets/sprites/wolf.png',     sizeHint: '32×32 or 64×32' },
  { key: 'sprite_boar',     category: 'sprites', label: 'Forest Boar',       path: './assets/sprites/boar.png',     sizeHint: '32×32 or 64×32' },
  { key: 'sprite_surveyor', category: 'sprites', label: 'Meridian Surveyor', path: './assets/sprites/surveyor.png', sizeHint: '32×32 or 64×32' },
  { key: 'sprite_slagborn', category: 'sprites', label: 'Slagborn Miner',    path: './assets/sprites/slagborn.png', sizeHint: '32×32 or 64×32' },
  { key: 'sprite_boar_ash', category: 'sprites', label: 'Bramble Boar (recolour)', path: './assets/sprites/variants/boar_ash.png', sizeHint: '48×24' },
  { key: 'sprite_rat',   category: 'sprites', label: 'Yard Rat',            path: './assets/sprites/rat.png',   sizeHint: '48×24' },
  { key: 'sprite_dummy', category: 'sprites', label: 'Training Dummy',      path: './assets/sprites/dummy.png', sizeHint: '48×24' },
  { key: 'sprite_grimfang', category: 'sprites', label: 'Grimfang (Rare)',   path: './assets/sprites/grimfang.png', sizeHint: '48×48 or 96×48' },
  { key: 'sprite_varek',    category: 'sprites', label: 'Foreman Varek',     path: './assets/sprites/varek.png',    sizeHint: '64×64 or 128×64' },

  { key: 'npc_thorne', category: 'npcs', label: 'Marshal Thorne',          path: './assets/npcs/thorne.png',       sizeHint: '32×32 or 64×64' },
  { key: 'npc_mira',   category: 'npcs', label: 'Apothecary Mira',         path: './assets/npcs/mira.png',         sizeHint: '32×32 or 64×64' },
  { key: 'npc_tessa',  category: 'npcs', label: 'Lamplighter Tessa',       path: './assets/npcs/tessa.png',        sizeHint: '32×32 or 64×64' },
  { key: 'npc_hollis', category: 'npcs', label: 'Old Hollis (Hermit)',     path: './assets/npcs/hollis.png',       sizeHint: '48×24' },
  { key: 'npc_kova',   category: 'npcs', label: 'Drillmaster Kova (Trainer)', path: './assets/npcs/kova.png',     sizeHint: '48×24' },
  { key: 'npc_ilse',   category: 'npcs', label: 'Warden Ilse (Trainer)',      path: './assets/npcs/ilse.png',     sizeHint: '48×24' },
  { key: 'npc_corra',    category: 'npcs', label: 'Yardmaster Corra',        path: './assets/npcs/corra.png',    sizeHint: '48×24' },
  { key: 'npc_brennick', category: 'npcs', label: 'Brennick (Trainer)',      path: './assets/npcs/brennick.png', sizeHint: '48×24' },
  { key: 'npc_hesk',     category: 'npcs', label: 'Matron Hesk (Canteen)',   path: './assets/npcs/hesk.png',     sizeHint: '48×24' },
  { key: 'npc_board',  category: 'npcs', label: 'Ironhearth Bounty Board', path: './assets/npcs/bounty_board.png', sizeHint: '32×32 or 64×64' },

  { key: 'title_bg',   category: 'title', label: 'Title Background',          path: './assets/title/title_bg.png',   sizeHint: '320×180 or any 16:9' },
  { key: 'title_logo', category: 'title', label: 'Title Logo (magenta #FF00FF = transparent)', path: './assets/title/title_logo.png', sizeHint: 'any width, magenta background' },

  { key: 'prop_tavern',   category: 'props', label: 'Tavern: The Banked Ember', path: './assets/props/tavern.png',         sizeHint: '90×52' },
  { key: 'prop_forge',    category: 'props', label: 'Forge Row',               path: './assets/props/forge.png',          sizeHint: '75×48' },
  { key: 'prop_house_0',  category: 'props', label: 'House (terracotta)',      path: './assets/props/house_0.png',        sizeHint: '48×40' },
  { key: 'prop_house_1',  category: 'props', label: 'House (slate)',           path: './assets/props/house_1.png',        sizeHint: '48×40' },
  { key: 'prop_house_2',  category: 'props', label: 'House (thatch)',          path: './assets/props/house_2.png',        sizeHint: '48×40' },
  { key: 'prop_apothecary',category:'props', label: "Mira's Apothecary",       path: './assets/props/apothecary.png',     sizeHint: '56×42' },
  { key: 'prop_store',    category: 'props', label: 'Quartermaster (vendor)',  path: './assets/props/store.png',          sizeHint: '56×42' },
  { key: 'prop_lodge',    category: 'props', label: "Ranger's Rest Lodge (inn)", path: './assets/props/lodge.png',        sizeHint: '70×44' },
  { key: 'prop_mill',     category: 'props', label: 'Mossgrave Mill',          path: './assets/props/mill.png',           sizeHint: '74×46' },
  { key: 'prop_cabin',    category: 'props', label: "Hollis's Cabin",          path: './assets/props/cabin.png',          sizeHint: '44×36' },
  { key: 'prop_canteen',   category: 'props', label: 'Coal-Lamp Canteen (inn)', path: './assets/props/canteen.png',   sizeHint: '64×42' },
  { key: 'prop_shed_0',    category: 'props', label: 'Cargo Shed (green)',  path: './assets/props/shed_0.png',     sizeHint: '48×36' },
  { key: 'prop_shed_1',    category: 'props', label: 'Cargo Shed (brown)',  path: './assets/props/shed_1.png',     sizeHint: '48×36' },
  { key: 'prop_train',     category: 'props', label: 'Night Train',         path: './assets/props/train.png',      sizeHint: '150×30' },
  { key: 'prop_signalbox', category: 'props', label: 'Signal Box',          path: './assets/props/signalbox.png',  sizeHint: '20×30' },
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
      { id: 'ih_shrine',   name: 'Shrine Square', sub: 'Open Hearth Charter & Wayshrine',  x1: 16 * TILE, y1: 20 * TILE, x2: 32 * TILE, y2: 34 * TILE },
      { id: 'ih_gatewall', name: 'The Gatewall',  sub: 'Western Gate to Whispering Woods', x1: 0, y1: 0, x2: 7 * TILE, y2: 36 * TILE },
      { id: 'ih_street',   name: 'Ember Street',  sub: 'Inn, Apothecary, Quartermaster & Forge', x1: 0, y1: 0, x2: 48 * TILE, y2: 20.5 * TILE },
      { id: 'ih_lantern',  name: 'Lantern Row',   sub: 'Ironhearth Homes',                 x1: 0, y1: 0, x2: 48 * TILE, y2: 36 * TILE }
    ]
  },
  whispering_woods: {
    id: 'whispering_woods', name: 'Whispering Woods', subtitle: 'Open Hearth Territory (Lv 1–6)',
    cols: 120, rows: 90, w: 120 * TILE, h: 90 * TILE, dotColor: '#fbbf24',
    subzones: [
      { id: 'ww_rangers',   name: "Ranger's Rest",    sub: 'Lodge, Campfire & Wayshrine',     x1: 52*TILE, y1: 38*TILE, x2: 68*TILE, y2: 56*TILE },
      { id: 'ww_hollow',    name: "Hollis's Hollow",  sub: 'Hermit Cabin & Wild Hives (Lv 3)', x1: 86*TILE, y1: 54*TILE, x2: 110*TILE, y2: 76*TILE },
      { id: 'ww_mill',      name: 'Mossgrave Mill',   sub: 'Abandoned Sawmill (Lv 2–3)',      x1: 64*TILE, y1: 6*TILE,  x2: 98*TILE, y2: 34*TILE },
      { id: 'ww_grimfang',  name: "Grimfang's Den",   sub: 'Fallow-Tainted Spring (Lv 5 Elite)', x1: 8*TILE, y1: 8*TILE, x2: 40*TILE, y2: 34*TILE },
      { id: 'ww_cinder',    name: 'Cinder Run',       sub: 'Slagborn Camp (Lv 3–5)',          x1: 12*TILE, y1: 58*TILE, x2: 76*TILE, y2: 86*TILE },
      { id: 'ww_road',      name: 'Lamplight Road',   sub: 'Hand-Lit Waystone Highway',       x1: 0, y1: 0, x2: 120*TILE, y2: 90*TILE }
    ]
  },
  hearthgate: {
    id: 'hearthgate', name: 'Hearthgate Rail Yard', subtitle: 'Open Hearth Rail Terminus (Lv 1–3)',
    cols: 56, rows: 30, w: 56 * TILE, h: 30 * TILE, dotColor: '#fbbf24',
    subzones: [
      { id: 'hg_platform', name: 'Arrival Platform', sub: 'The night train from the Greyspine pass', x1: 29 * TILE, y1: 0, x2: 56 * TILE, y2: 12.5 * TILE },
      { id: 'hg_drill',    name: 'Drill Yard',       sub: 'Training dummies & Hearthcraft drills',  x1: 15 * TILE, y1: 16 * TILE, x2: 32 * TILE, y2: 30 * TILE },
      { id: 'hg_sheds',    name: 'Cargo Sheds',      sub: 'Rats in the freight',                    x1: 32 * TILE, y1: 16 * TILE, x2: 56 * TILE, y2: 30 * TILE },
      { id: 'hg_yard',     name: 'Hearthgate Rail Yard', sub: 'West gate to Ironhearth',            x1: 0, y1: 0, x2: 56 * TILE, y2: 30 * TILE }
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

// ---------------- IRONHEARTH TOWN LAYOUT (tile coords) ----------------
// Every building's bottom edge sits on the street/lane it faces, so doors open onto a road.
const IH_STREET  = { x1: 0,  y1: 17, x2: 48, y2: 20 };   // Ember Street: west gate -> east gate (Hearthgate)
const IH_LANE_N  = { x1: 4,  y1: 10, x2: 44, y2: 12 };   // back lane (north homes)
const IH_LANE_S  = { x1: 4,  y1: 30, x2: 44, y2: 32 };   // Lantern Row (south homes)
const IH_ALLEY   = { x1: 21, y1: 12, x2: 23, y2: 17 };   // alley: back lane <-> Ember Street
const IH_PLAZA   = { x1: 16, y1: 20, x2: 32, y2: 30 };   // Shrine Square (opens onto Ember Street & Lantern Row)
const IH_ROADS   = [IH_STREET, IH_LANE_N, IH_LANE_S, IH_ALLEY];
const IH_GARDENS = [{ x1: 4, y1: 21, x2: 14, y2: 27 }, { x1: 34, y1: 21, x2: 44, y2: 27 }];
const IH_GARDEN_TREES = [[6, 23.5], [9.5, 26], [12.5, 23], [36, 23.5], [39.5, 26], [42.5, 23]].map(([tx, ty]) => ({ x: tx * TILE, y: ty * TILE }));
const IH_WALLS = [
  { x: 0, y: 0, w: 48 * TILE, h: 2 * TILE }, { x: 0, y: 34 * TILE, w: 48 * TILE, h: 2 * TILE },
  { x: 46 * TILE, y: 0, w: 2 * TILE, h: 17 * TILE }, { x: 46 * TILE, y: 20 * TILE, w: 2 * TILE, h: 16 * TILE },
  { x: 0, y: 0, w: 2 * TILE, h: 17 * TILE }, { x: 0, y: 20 * TILE, w: 2 * TILE, h: 16 * TILE }
];
const BSIZE = { prop_canteen: [128, 84], prop_shed_0: [96, 72], prop_shed_1: [96, 72], prop_house_0: [96, 80], prop_house_1: [96, 80], prop_house_2: [96, 80], prop_apothecary: [112, 84], prop_store: [112, 84],
  prop_tavern: [180, 104], prop_forge: [150, 96], prop_lodge: [140, 88], prop_mill: [148, 92], prop_cabin: [88, 72] };
const mkB = (key, tx, by, extra = {}) => { const [w, h] = BSIZE[key]; return { key, x: Math.round(tx * TILE), y: by * TILE - h, w, h, ...extra }; };
const IH_BUILDINGS = [
  // Ember Street (north side)
  mkB('prop_house_1', 4, 17), mkB('prop_tavern', 7.5, 17, { label: 'THE BANKED EMBER · INN', color: '#fde68a' }),
  mkB('prop_apothecary', 14, 17, { label: "MIRA'S APOTHECARY", color: '#99f6e4' }), mkB('prop_house_0', 17.5, 17),
  mkB('prop_store', 24, 17, { label: 'QUARTERMASTER', color: '#fde68a' }), mkB('prop_forge', 28.5, 17, { label: 'FORGE ROW', color: '#fdba74' }),
  mkB('prop_house_2', 34, 17), mkB('prop_house_0', 37.5, 17), mkB('prop_house_1', 41, 17),
  // back lane (north homes)
  mkB('prop_house_0', 5, 10), mkB('prop_house_2', 9, 10), mkB('prop_house_1', 13, 10), mkB('prop_house_2', 17, 10),
  mkB('prop_house_0', 25, 10), mkB('prop_house_2', 29, 10), mkB('prop_house_1', 33, 10), mkB('prop_house_0', 37, 10), mkB('prop_house_2', 41, 10),
  // Lantern Row (south homes)
  mkB('prop_house_2', 4, 30), mkB('prop_house_0', 7.5, 30), mkB('prop_house_1', 11, 30),
  mkB('prop_house_1', 33.5, 30), mkB('prop_house_2', 37, 30), mkB('prop_house_0', 40.5, 30)
];
const IH_INN_DOOR   = { x: 7.5 * TILE + 90, y: 17 * TILE + 18 };
const IH_STORE_DOOR = { x: 24 * TILE + 56, y: 17 * TILE + 18 };
const IH_SHRINE     = { x: 24 * TILE, y: 26 * TILE, r: 54 };
const IH_WAYSHRINE  = { x: 19 * TILE, y: 25.5 * TILE, r: 30, map: 'ironhearth', name: 'Ironhearth Wayshrine' };
const IH_CHARTER    = { x: 24 * TILE, y: 22 * TILE, r: 28 };
const IH_LAMPS      = [[5,20.4],[10,20.4],[14,20.4],[34,20.4],[38,20.4],[43,20.4],[16.6,21.2],[31.4,21.2],[16.6,29.4],[31.4,29.4],[8,12.4],[16,12.4],[28,12.4],[36,12.4],[8,32.4],[16,32.4],[32,32.4],[40,32.4]]
  .map(([tx, ty]) => ({ x: tx * TILE, y: ty * TILE }));

// ---------------- WHISPERING WOODS ----------------
// Lamplight Road segments (tile coords)
const WW_ROADS = [
  { x1: 36, y1: 43, x2: 118, y2: 47 },   // main East-West spine: Ironhearth Gate -> Ranger's Rest -> West Junction
  { x1: 78, y1: 24, x2: 82, y2: 43 },    // north branch: ends at Mossgrave Mill's door
  { x1: 36, y1: 24, x2: 40, y2: 43 },    // northwest branch to Grimfang's Den
  { x1: 26, y1: 22, x2: 40, y2: 26 },
  { x1: 66, y1: 47, x2: 70, y2: 74 },    // south branch to Cinder Run & Slagborn Hollow
  { x1: 18, y1: 70, x2: 70, y2: 74 },
  { x1: 95, y1: 47, x2: 97, y2: 60 }     // footpath to Hollis's Hollow
];
const WW_CLEARINGS = [{ x: 60 * TILE, y: 50 * TILE, r: 190 }, { x: 96 * TILE, y: 63 * TILE, r: 150 }];
const WW_BUILDINGS = [
  mkB('prop_lodge', 56, 43, { label: "RANGER'S REST LODGE · INN", color: '#fde68a' }),
  mkB('prop_mill', 80 - 74 / TILE * 1, 24, { label: 'MOSSGRAVE MILL', color: '#d6d3d1' }),
  mkB('prop_cabin', 96 - 44 / TILE, 60, { label: "HOLLIS'S CABIN", color: '#d9f99d' })
];
// ---------------- HEARTHGATE RAIL YARD (starting zone, tile coords) ----------------
const HG_ROAD     = { x1: 0, y1: 13, x2: 55, y2: 16 };
const HG_PLATFORM = { x1: 30, y1: 8, x2: 55, y2: 13 };
const HG_LANE     = { x1: 33, y1: 24, x2: 55, y2: 26 };
const HG_DRILL    = { x1: 16, y1: 17, x2: 31, y2: 27 };
const HG_TRACKS   = [4, 7];
const HG_WALLS = [
  { x: 0, y: 0, w: 56 * TILE, h: TILE }, { x: 0, y: 29 * TILE, w: 56 * TILE, h: TILE }, { x: 55 * TILE, y: 0, w: TILE, h: 30 * TILE },
  { x: 0, y: 0, w: TILE, h: 13 * TILE }, { x: 0, y: 16 * TILE, w: TILE, h: 14 * TILE }
];
const HG_TRAIN = { x: 33 * TILE, y: 5 * TILE + 6 - 60, w: 300, h: 60 };
const HG_BUILDINGS = [
  mkB('prop_house_1', 6, 13), mkB('prop_canteen', 16, 13, { label: 'THE COAL-LAMP CANTEEN · INN', color: '#fde68a' }),
  mkB('prop_shed_0', 35, 24, { label: 'CARGO SHEDS', color: '#d6d3d1' }), mkB('prop_shed_1', 41, 24), mkB('prop_shed_0', 47, 24)
];
const HG_SIGNAL = { x: 12.6 * TILE, y: 12.9 * TILE };
const HG_INN_DOOR = { x: 16 * TILE + 64, y: 13 * TILE + 18 };
const HG_LAMPS = [[4, 16.3], [10, 16.3], [34, 16.3], [40, 16.3], [46, 16.3], [52, 16.3], [32, 12.6], [40, 12.6], [48, 12.6]].map(([tx, ty]) => ({ x: tx * TILE, y: ty * TILE }));
const HG_ARRIVAL = { x: 51 * TILE, y: 10.5 * TILE };

const RR_INN_DOOR = { x: 56 * TILE + 70, y: 43 * TILE + 18 };
const SOLIDS = {
  ironhearth: IH_WALLS.concat(IH_BUILDINGS.map(b => ({ x: b.x + 2, y: b.y + 10, w: b.w - 4, h: b.h - 10 }))),
  whispering_woods: WW_BUILDINGS.map(b => ({ x: b.x + 2, y: b.y + 10, w: b.w - 4, h: b.h - 10 })),
  slagborn_hollow: [],
  hearthgate: HG_WALLS.concat(HG_BUILDINGS.map(b => ({ x: b.x + 2, y: b.y + 10, w: b.w - 4, h: b.h - 10 })), [{ x: HG_TRAIN.x, y: HG_TRAIN.y + 20, w: HG_TRAIN.w, h: HG_TRAIN.h - 20 }])
};
const INNS = {
  ironhearth:   { id: 'ironhearth',   name: 'The Banked Ember', map: 'ironhearth',       door: IH_INN_DOOR, keeper: 'Innkeep Bramwell' },
  hearthgate:   { id: 'hearthgate', name: 'The Coal-Lamp Canteen', map: 'hearthgate', door: HG_INN_DOOR, keeper: 'Matron Hesk' },
  rangers_rest: { id: 'rangers_rest', name: "Ranger's Rest Lodge", map: 'whispering_woods', door: RR_INN_DOOR, keeper: 'Warden Ilse' }
};

// Hand-lit Waystones along Lamplight Road
const WW_WAYSTONES = [
  [112,42],[100,42],[88,42],[74,42],[64,42],[48,42],[38,42],
  [77,32],[65,58],[65,66],[50,69],[30,69],[94,53]
].map(([tx, ty]) => ({ x: tx * TILE, y: ty * TILE }));

// Decorative trees in Whispering Woods (avoiding roads/hubs)
const WW_TREES = [];
(function seedTrees() {
  let s = 42;
  const rand = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  for (let i = 0; i < 210; i++) {
    const tx = 4 + Math.floor(rand() * 112);
    const ty = 4 + Math.floor(rand() * 82);
    const onRoad = WW_ROADS.some(r => tx >= r.x1 - 3 && tx <= r.x2 + 3 && ty >= r.y1 - 3 && ty <= r.y2 + 3);
    const inHub = tx >= 50 && tx <= 70 && ty >= 36 && ty <= 56;
    const inMill = tx >= 72 && tx <= 90 && ty >= 14 && ty <= 26;
    const inDen = tx >= 16 && tx <= 30 && ty >= 14 && ty <= 28;
    const inHollow = tx >= 89 && tx <= 104 && ty >= 55 && ty <= 70;
    if (!onRoad && !inHub && !inMill && !inDen && !inHollow) WW_TREES.push({ x: tx * TILE, y: ty * TILE, r: 22 + Math.floor(rand() * 10) });
  }
})();

const WW_CAMPFIRE   = { x: 60 * TILE, y: 50.5 * TILE, r: 58 };
const WW_WAYSHRINE  = { x: 55.5 * TILE, y: 50 * TILE, r: 30, map: 'whispering_woods', name: "Ranger's Rest Wayshrine" };

// Portals / Zone Transitions
const PORTALS = [
  { id: 'ih_to_ww', map: 'ironhearth',       x: 2.5 * TILE, y: 18.5 * TILE, r: 36, toMap: 'whispering_woods', toX: 114 * TILE, toY: 45 * TILE, label: '[E / A] Exit Gatewall to Whispering Woods', pill: '[E / A] Whispering Woods', icon: '🌲' },
  { id: 'ww_to_ih', map: 'whispering_woods', x: 117 * TILE, y: 45 * TILE, r: 36, toMap: 'ironhearth',       toX: 5.5 * TILE, toY: 18.5 * TILE, label: '[E / A] Enter Ironhearth Gatewall',         pill: '[E / A] Ironhearth',       icon: '🏰' },
  { id: 'ww_to_sh', map: 'whispering_woods', x: 18 * TILE,  y: 72 * TILE, r: 36, toMap: 'slagborn_hollow',  toX: 8 * TILE,   toY: 18 * TILE, label: '[E / A] Enter Slagborn Hollow (Lv 6–8)',    pill: '[E / A] Slagborn Hollow',  icon: '⛏️' },
  { id: 'ih_to_hg', map: 'ironhearth',       x: 46.9 * TILE, y: 18.5 * TILE, r: 36, toMap: 'hearthgate',       toX: 3.5 * TILE, toY: 14.5 * TILE, label: '[E / A] East Gate to Hearthgate Rail Yard',  pill: '[E / A] Rail Yard', icon: '🚂' },
  { id: 'hg_to_ih', map: 'hearthgate',       x: 1.4 * TILE,  y: 14.5 * TILE, r: 36, toMap: 'ironhearth',       toX: 44.4 * TILE, toY: 18.5 * TILE, label: '[E / A] Enter Ironhearth (East Gate)',      pill: '[E / A] Ironhearth', icon: '🏰' },
  { id: 'sh_to_ww', map: 'slagborn_hollow',  x: 4 * TILE,   y: 18 * TILE, r: 36, toMap: 'whispering_woods', toX: 21 * TILE,  toY: 72 * TILE, label: '[E / A] Exit to Cinder Run',                pill: '[E / A] Exit Shaft',       icon: '🚪' }
];

// Deepvein Shift Ledger (spawns in Slagborn Hollow after Foreman Varek falls)
const SHIFT_LEDGER = { map: 'slagborn_hollow', x: 36 * TILE, y: 15 * TILE, r: 28 };

// ==================== QUEST GIVERS & 7-QUEST STARTER ARC ====================
const QUEST_GIVERS = [
  {
    id: 'thorne', map: 'ironhearth', name: 'Marshal Thorne', title: 'Ironhearth Gatewall Captain',
    assetKey: 'npc_thorne', icon: '⚔️', color: '#f59e0b', accent: '#92400e',
    x: 3.2 * TILE, y: 21.2 * TILE, kind: 'npc',
    idleLine: 'Keep your Hearthcraft sharp. The cartels only tolerate Ironhearth because we hold the Hearthgate.'
  },
  {
    id: 'mira', map: 'ironhearth', name: 'Apothecary Mira', title: 'Forge Row Hearth-Alchemist',
    assetKey: 'npc_mira', icon: '🧪', color: '#34d399', accent: '#065f46',
    x: 15.75 * TILE, y: 17.7 * TILE, kind: 'npc',
    idleLine: 'Real Hearthbloom tinctures beat cartel cell-tonics every day of the week—and leave no Fallow behind.'
  },
  {
    id: 'board', map: 'ironhearth', name: 'Ironhearth Bounty Board', title: 'Repeatable Warrants & Contracts',
    assetKey: 'npc_board', icon: '📋', color: '#38bdf8', accent: '#1e3a8a',
    x: 29.5 * TILE, y: 24.5 * TILE, kind: 'board',
    idleLine: 'Townsfolk, caravans, and even cartel agents pin contracts here. Pick carefully who you trust.'
  },
  {
    id: 'tessa', map: 'whispering_woods', name: 'Lamplighter Tessa', title: "Ranger's Rest Waystone Keeper",
    assetKey: 'npc_tessa', icon: '🏮', color: '#fbbf24', accent: '#78350f',
    x: 64 * TILE, y: 49 * TILE, kind: 'npc',
    idleLine: 'Every waystone along Lamplight Road is lit by hand. Stick to the cobbles when you just want to travel.'
  },
  {
    id: 'corra', map: 'hearthgate', name: 'Yardmaster Corra', title: 'Hearthgate Rail Terminus',
    assetKey: 'npc_corra', icon: '🚂', color: '#fbbf24', accent: '#1e3a8a',
    x: 47 * TILE, y: 10.4 * TILE, kind: 'npc',
    idleLine: 'Last train in from the Greyspine pass. Everyone who steps off it gets the same welcome: work.'
  },
  {
    id: 'brennick', map: 'hearthgate', name: 'Brennick', title: 'Kova’s Apprentice · Trainer',
    assetKey: 'npc_brennick', icon: '🔨', color: '#fbbf24', accent: '#78350f',
    x: 23 * TILE, y: 17.6 * TILE, kind: 'trainer',
    idleLine: 'The dummies don’t hit back. That’s the only kind thing anyone in this yard will do for you.'
  },
  {
    id: 'hesk', map: 'hearthgate', name: 'Matron Hesk', title: 'The Coal-Lamp Canteen',
    assetKey: 'npc_hesk', icon: '☕', color: '#fda4af', accent: '#4c0519',
    x: 21.6 * TILE, y: 13.6 * TILE, kind: 'npc',
    idleLine: 'Sit, eat, then go hire someone sensible. Nobody walks Lamplight Road alone twice.'
  },
  {
    id: 'kova', map: 'ironhearth', name: 'Drillmaster Kova', title: 'Hearthcraft Trainer · All Disciplines',
    assetKey: 'npc_kova', icon: '🔨', color: '#fbbf24', accent: '#78350f',
    x: 33.6 * TILE, y: 17.7 * TILE, kind: 'trainer',
    idleLine: 'Hearthcraft is learned, not rented. Show me what the road taught you.'
  },
  {
    id: 'ilse', map: 'whispering_woods', name: 'Warden Ilse', title: "Ranger's Rest Trainer",
    assetKey: 'npc_ilse', icon: '🏹', color: '#86efac', accent: '#14532d',
    x: 61.4 * TILE, y: 42.4 * TILE, kind: 'trainer',
    idleLine: 'Kova taught me in the old drill yard. I teach out here, where the lessons bite back.'
  },
  {
    id: 'hollis', map: 'whispering_woods', name: 'Old Hollis', title: 'Hedge-Hermit of the Hollow',
    assetKey: 'npc_hollis', icon: '🍯', color: '#a3e635', accent: '#3f6212',
    x: 98.2 * TILE, y: 61 * TILE, kind: 'npc',
    idleLine: 'Bees don\'t care about cartels or charters. They just want their flowers and a bit of quiet. Can\'t fault them.'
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
      gear: () => questItem('boots', 'uncommon', Math.max(2, state.level), 5, 28, { vanguard: 'Lamplighter Sabatons', arcanist: 'Lamplighter Slippers', mender: 'Lamplighter Striders' })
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
      gear: () => questItem('weapon', 'uncommon', Math.max(3, state.level), 17, 10, { vanguard: 'Hearth-Forged Cleaver', arcanist: 'Waystone Focus Staff', mender: 'Shrinekeeper’s Mace' })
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
      gear: () => questItem('ring', 'uncommon', Math.max(4, state.level), 9, 22, 'Cinder-Forged Band')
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
      gear: () => questItem('ring', 'rare', Math.max(5, state.level), 13, 30, 'Stalker’s Fang Band')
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
      gear: () => questItem('armor', 'rare', Math.max(6, state.level), 14, 70, { vanguard: 'Open Hearth Bulwark', arcanist: 'Open Hearth Vestments', mender: 'Open Hearth Jerkin' })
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
      gear: () => questItem('weapon', 'rare', Math.max(6, state.level), 26, 14, { vanguard: 'Charter Guard Greatsword', arcanist: 'Hearthfire Runestaff', mender: 'Dawnlight Censer-Mace' })
    }
  }
};
QUEST_DEFS.q8_hollis = {
  id: 'q8_hollis', title: "The Hermit's Hives", giverId: 'hollis', type: 'story', repeatable: false, prereq: null,
  objectives: [
    { id: 'kill_bramble', type: 'kill', target: 'bramble', label: 'Bramble Boars driven off', required: 5 },
    { id: 'gather_honey', type: 'gather', target: 'honey', label: 'Wild Honeycomb collected', required: 4 }
  ],
  dialogue: {
    offer: 'Eh? A visitor! Mind the skeps. Bramble Boars have been rooting through my garden since the Fallow crept into the briars—thorny, mean, and twice the size they ought to be. Run off five of them, and gather four combs of wild honey from the hollow before they trample the lot.',
    progress: 'The Bramble Boars wallow in the briars all round my cabin. Wild honeycomb glows gold in the hollows—you can’t miss it.',
    turnIn: 'Ha! Sweet as the old days. I was a Charter ranger once, before the knees gave out. Take this charm I carved, and a couple of honey tonics for the road.'
  },
  rewards: { xp: 300, gold: 45, tokens: 0, potions: 2, mats: null, gear: () => questItem('ring', 'uncommon', Math.max(3, state.level), 8, 26, 'Hollis’s Honeyed Charm') }
};
// ---------------- v0.8 quests: fill Lv 1–7 so quests carry ~60% of the XP ----------------
Object.assign(QUEST_DEFS, {
  q0_trainer: {
    id: 'q0_trainer', title: 'Hearthcraft Drills', giverId: 'thorne', turnInId: 'kova', type: 'story', repeatable: false, prereq: null,
    objectives: [{ id: 'talk_kova', type: 'talk', target: 'kova', label: 'Speak with Drillmaster Kova (Forge Row)', required: 1 }],
    dialogue: {
      offer: 'Before you set foot past the Gatewall, see Drillmaster Kova outside Forge Row. Every Hearthcraft discipline in Ironhearth passes through her drills. Come back stronger each time the road teaches you something.',
      progress: 'Kova drills recruits outside Forge Row, east along Ember Street.',
      turnIn: 'Thorne sent you? Good. Hearthcraft isn’t rented from a cell; it’s earned. Each time you grow, come find me or Warden Ilse at Ranger’s Rest and I’ll teach you the next form.'
    },
    rewards: { gold: 10, tokens: 0, potions: 1, mats: null, gear: null }
  },
  q_waystones: {
    id: 'q_waystones', title: 'Relight the Waystones', giverId: 'tessa', type: 'story', repeatable: false, prereq: 'q1_lamplight',
    objectives: [{ id: 'relight', type: 'inspect', target: 'waystone', label: 'Dark waystones relit', required: 4 }],
    dialogue: {
      offer: 'Four waystones along Lamplight Road went dark last night. Meridian says it’s "line maintenance." I say someone pinched the wicks. Relight them by hand, the old way. Look for the stones with no glow.',
      progress: 'The dark waystones are on the main road between the Gatewall and the west junction.',
      turnIn: 'Every one of them burning again. That’s how the Open Hearth keeps a road: by hand, every night.'
    },
    rewards: { gold: 20, tokens: 0, potions: 1, mats: null, gear: null }
  },
  q_boars: {
    id: 'q_boars', title: 'Warrant: Mossgrave Boars', giverId: 'board', type: 'bounty', repeatable: false, prereq: null,
    objectives: [{ id: 'kill_boar', type: 'kill', target: 'boar', label: 'Forest Boars culled near the mill', required: 6 }],
    dialogue: {
      offer: 'WARRANT: Forest Boars have overrun the clearings around Mossgrave Mill and gored two timber haulers. Cull six. Payment on return.',
      progress: 'The boars root around the clearings north of Lamplight Road, near Mossgrave Mill.',
      turnIn: 'Warrant stamped. The haulers send their thanks, and a few coins.'
    },
    rewards: { gold: 25, tokens: 0, potions: 0, mats: null, gear: () => questItem('boots', 'uncommon', Math.max(3, state.level), 4, 30, { vanguard: 'Hauler’s Sabatons', arcanist: 'Hauler’s Wraps', mender: 'Hauler’s Boots' }) }
  },
  q_stakes: {
    id: 'q_stakes', title: 'Pull the Stakes', giverId: 'tessa', type: 'story', repeatable: false, prereq: 'q_waystones',
    objectives: [{ id: 'stakes', type: 'inspect', target: 'stake', label: 'Meridian survey stakes pulled', required: 5 }],
    dialogue: {
      offer: 'Meridian’s surveyors are staking pylon lines around Mossgrave Mill: glowing cyan stakes, you can’t miss them. Every stake is a claim on Open Hearth timber. Pull five.',
      progress: 'The survey stakes glow cyan in the clearings around Mossgrave Mill.',
      turnIn: 'No stakes, no claim, at least until they send more surveyors. Here, take this for the trouble.'
    },
    rewards: { gold: 30, tokens: 0, potions: 0, mats: null, gear: () => questItem('armor', 'uncommon', Math.max(3, state.level), 5, 48, { vanguard: 'Timberline Hauberk', arcanist: 'Timberline Robe', mender: 'Timberline Jerkin' }) }
  },
  q_crates: {
    id: 'q_crates', title: 'Raided Crates', giverId: 'tessa', type: 'story', repeatable: false, prereq: 'q4_cinder',
    objectives: [{ id: 'crates', type: 'inspect', target: 'crate', label: 'Raided cartel crates searched', required: 4 }],
    dialogue: {
      offer: 'The Slagborn have been raiding cartel wagons and stacking the crates down in Cinder Run. I need to know what Deepvein is hauling through our woods. Search four of them.',
      progress: 'The raided crates are stacked around the Slagborn camps in Cinder Run, south of Ranger’s Rest.',
      turnIn: 'Spent cells. Crates of them, cracked and leaking. They’re not hauling supplies through the woods, they’re dumping Fallow in it. Thorne needs to hear this.'
    },
    rewards: { gold: 40, tokens: 0, potions: 1, mats: null, gear: null }
  },
  q_trail: {
    id: 'q_trail', title: 'Grimfang’s Trail', giverId: 'hollis', type: 'story', repeatable: false, prereq: 'q8_hollis',
    objectives: [
      { id: 'visit_den', type: 'visit', target: 'ww_grimfang', label: 'Find the den in the northwest', required: 1 },
      { id: 'spring', type: 'inspect', target: 'spring', label: 'Tainted spring examined', required: 1 }
    ],
    dialogue: {
      offer: 'Those boars didn’t turn thorny on their own. Something up in the northwest hollow is drinking from a spring that glows the wrong colour. Find it, look at the water, and tell me what you see. Don’t drink it.',
      progress: 'Follow the northwest branch of Lamplight Road to the hollow. The spring glows sickly green.',
      turnIn: 'Fallow in the water. That’s where the big wolf comes from, the one on the bounty board. If you mean to hunt it, bring friends.'
    },
    rewards: { gold: 35, tokens: 0, potions: 1, mats: null, gear: null }
  },
  q_guards: {
    id: 'q_guards', title: 'Clear the Shaft', giverId: 'thorne', type: 'story', repeatable: false, prereq: 'q4_cinder', dungeon: true,
    objectives: [{ id: 'kill_guard', type: 'kill', target: 'shaftguard', label: 'Slagborn Shaft-Guards defeated', required: 5 }],
    dialogue: {
      offer: 'Varek’s shaft-guards hold the entrance to Slagborn Hollow at the west end of Cinder Run. Before anyone can talk to their foreman, those guards have to fall. Take a full party.',
      progress: 'Enter Slagborn Hollow from the west end of Cinder Run and defeat five Shaft-Guards.',
      turnIn: 'The way to Varek is open. Rest, resupply, and finish it.'
    },
    rewards: { gold: 60, tokens: 1, potions: 0, mats: null, gear: () => questItem('ring', 'rare', Math.max(6, state.level), 11, 34, 'Shaft-Guard Signet') }
  },
  q_scrip: {
    id: 'q_scrip', title: 'Paid in Scrip', giverId: 'mira', type: 'story', repeatable: false, prereq: 'q2_hearthbloom', dungeon: true,
    objectives: [{ id: 'scrip', type: 'inspect', target: 'scrip', label: 'Deepvein scrip strongboxes found', required: 3 }],
    dialogue: {
      offer: 'Deepvein pays its miners in scrip that’s only good at company stores. The Charter council won’t believe how bad it is without proof. Slagborn Hollow was a company shaft: find the scrip strongboxes and bring me what’s inside.',
      progress: 'The strongboxes are inside Slagborn Hollow, along the walls of the collapsed shaft.',
      turnIn: 'Worthless outside a company store, and every miner was in debt to the store. The council will read every page. Thank you.'
    },
    rewards: { gold: 55, tokens: 0, potions: 2, mats: null, gear: null }
  },
  q_thornmere: {
    id: 'q_thornmere', title: 'The Road to Thornmere', giverId: 'thorne', turnInId: 'tessa', type: 'story', repeatable: false, prereq: 'q6_varek',
    objectives: [{ id: 'talk_tessa', type: 'talk', target: 'tessa', label: 'Ask Lamplighter Tessa about the vale road', required: 1 }],
    dialogue: {
      offer: 'With Varek gone, the cartels will move on Thornmere Vale next: Millward Depot is the last rail yard the Open Hearth still runs. Tessa knows the vale road. Go see her.',
      progress: 'Lamplighter Tessa is at Ranger’s Rest.',
      turnIn: 'Thornmere? The road runs south past the old mill-race. A rockslide has it shut for now. When the rail crews clear it, you’ll be first through. (Thornmere Vale arrives in the next update.)'
    },
    rewards: { gold: 40, tokens: 1, potions: 0, mats: null, gear: null }
  }
});
// ---------------- v0.9: Hearthgate tutorial chain (each quest teaches one thing; `tip` fires on accept) ----------------
Object.assign(QUEST_DEFS, {
  hg1_rats: {
    id: 'hg1_rats', title: 'Last Stop: Hearthgate', giverId: 'corra', type: 'story', repeatable: false, prereq: null, tutorial: true, tip: 'target',
    objectives: [{ id: 'rats', type: 'kill', target: 'rat', label: 'Yard Rats cleared from the Cargo Sheds', required: 4 }],
    dialogue: {
      offer: 'Welcome to Hearthgate, last stop before Ironhearth. You want to earn your keep? Rats are chewing through the freight in the Cargo Sheds, south-east of the platform. Clear four of them.',
      progress: 'The Cargo Sheds are down the ramp and east along the yard road.',
      turnIn: 'Not bad for someone fresh off the train. Now let’s see if you can do more than swing at rats.'
    },
    rewards: { gold: 8, tokens: 0, potions: 1, mats: null, gear: null }
  },
  hg2_dummies: {
    id: 'hg2_dummies', title: 'Straw Opponents', giverId: 'corra', turnInId: 'brennick', type: 'story', repeatable: false, prereq: 'hg1_rats', tutorial: true, tip: 'abilities',
    objectives: [{ id: 'abilities', type: 'ability', target: 'any', label: 'Abilities used (try the Drill Yard dummies)', required: 4 }],
    dialogue: {
      offer: 'Brennick runs the Drill Yard across the road. Kova’s apprentice, and proud of it. Show him your Hearthcraft: use your abilities on his straw dummies, then report to him.',
      progress: 'The Drill Yard is south of the yard road. Use your hotbar abilities on the dummies.',
      turnIn: 'Corra sent you? Good form, rough edges. Stick around: I can teach you something useful.'
    },
    rewards: { gold: 8, tokens: 0, potions: 0, mats: null, gear: null }
  },
  hg3_counter: {
    id: 'hg3_counter', title: 'The Counter-Form', giverId: 'brennick', type: 'story', repeatable: false, prereq: 'hg2_dummies', tutorial: true, tip: 'trainer',
    objectives: [{ id: 'learn', type: 'learn', target: 'any', label: 'Learn a new ability from Brennick', required: 1 }],
    dialogue: {
      offer: 'Every discipline has a counter-form: a strike that breaks an enemy’s spell mid-cast. You’re ready for yours. Talk to me again and I’ll train you. It costs a little gold. Kova insists.',
      progress: 'Talk to me and pick “Learn” next to your interrupt (slot 5).',
      turnIn: 'That’s the form. When you see a yellow cast bar, that’s your cue. Corra could use it right now, actually.'
    },
    rewards: { gold: 12, tokens: 0, potions: 0, mats: null, gear: null }
  },
  hg4_saboteur: {
    id: 'hg4_saboteur', title: 'Saboteur on the Line', giverId: 'corra', type: 'story', repeatable: false, prereq: 'hg3_counter', tutorial: true, tip: 'cast',
    objectives: [
      { id: 'interrupt', type: 'interrupt', target: 'any', label: 'Interrupt the Blasting Charge', required: 1 },
      { id: 'saboteur', type: 'kill', target: 'saboteur', label: 'Slagborn Saboteur stopped', required: 1 }
    ],
    dialogue: {
      offer: 'There’s a Slagborn by the signal box, west along the tracks, setting charges on my line. When he starts the Blasting Charge, break it with your counter-form, then put him down.',
      progress: 'The saboteur is by the signal box at the west end of the tracks. Interrupt his yellow cast bar.',
      turnIn: 'Line’s safe. Here: we pulled this out of his stash. It’s better than what you came in with.'
    },
    rewards: { gold: 15, tokens: 0, potions: 1, mats: null, gear: () => questItem('weapon', 'uncommon', 2, 13, 8, { vanguard: 'Yard Warden’s Blade', arcanist: 'Signal Lamp Staff', mender: 'Coal-Lamp Mace' }) }
  },
  hg5_gear: {
    id: 'hg5_gear', title: 'Dressed for the Road', giverId: 'corra', type: 'story', repeatable: false, prereq: 'hg4_saboteur', tutorial: true, tip: 'bag',
    objectives: [{ id: 'equip', type: 'equip', target: 'any', label: 'Equip your new weapon', required: 1 }],
    dialogue: {
      offer: 'Don’t carry it around like a souvenir. Open your bag and equip it. The green ▲ means it’s an upgrade over what you’re holding.',
      progress: 'Open your Bag and press Equip on the item marked ▲ UPGRADE.',
      turnIn: 'Now you look like you mean it. Go and see Hesk at the canteen before you set out.'
    },
    rewards: { gold: 5, tokens: 0, potions: 0, mats: null, gear: null }
  },
  hg6_crew: {
    id: 'hg6_crew', title: 'A Crew of Your Own', giverId: 'hesk', type: 'story', repeatable: false, prereq: 'hg5_gear', tutorial: true, tip: 'gather',
    objectives: [
      { id: 'herbs', type: 'gather', target: 'herb', label: 'Hearthbloom picked between the rails', required: 2 },
      { id: 'hire', type: 'hire', target: 'any', label: 'Hire an adventurer at the canteen', required: 1 }
    ],
    dialogue: {
      offer: 'Hearthbloom grows between the rails up north: pick me two for the stew. Then come inside and find yourself a companion. The yard covers your first hire; after that they’ll want a fee and a cut of what you earn.',
      progress: 'Gather two Hearthbloom between the tracks, then open the canteen (the door beside me) and hire someone.',
      turnIn: 'There, you’ve a crew and a hot meal in you. My canteen is bound to your Hearthstone now, so you can always find your way back.'
    },
    rewards: { gold: 10, tokens: 0, potions: 2, mats: null, gear: null }
  },
  hg7_gatewall: {
    id: 'hg7_gatewall', title: 'Report to the Gatewall', giverId: 'hesk', turnInId: 'thorne', type: 'story', repeatable: false, prereq: 'hg6_crew', tutorial: true, tip: 'map',
    objectives: [{ id: 'thorne', type: 'talk', target: 'thorne', label: 'Report to Marshal Thorne in Ironhearth', required: 1 }],
    dialogue: {
      offer: 'Follow the yard road west through the gate: that’s Ironhearth. Marshal Thorne keeps the far gate, the Gatewall, on the other side of town. He’ll put you to proper work.',
      progress: 'Walk west through Ironhearth along Ember Street to the Gatewall. Marshal Thorne stands just inside it.',
      turnIn: 'Hesk sends me a new one every week and most of them run back to the train. You didn’t. Good. Lamplight Road needs walking.'
    },
    rewards: { gold: 15, tokens: 0, potions: 1, mats: null, gear: null }
  }
});
['hg1_rats', 'hg2_dummies', 'hg3_counter', 'hg4_saboteur', 'hg5_gear', 'hg6_crew', 'hg7_gatewall'].forEach((id, i) => { QUEST_DEFS[id].level = i < 2 ? 1 : 2; });
// Quest level drives its XP: 18% of that level's XP bar (29% for dungeon/boss quests), less if you outlevel it.
const QUEST_LEVELS = { q0_trainer: 1, q1_lamplight: 1, q2_hearthbloom: 2, q_waystones: 2, q_boars: 3, q3_surveyors: 3, q_stakes: 3,
  q8_hollis: 4, q4_cinder: 4, q_crates: 5, q_trail: 5, q5_grimfang: 5, q_guards: 6, q_scrip: 6, q6_varek: 7, q7_ledger: 7, q_thornmere: 7 };
['q6_varek', 'q7_ledger', 'q5_grimfang'].forEach(id => { QUEST_DEFS[id].dungeon = true; });
for (const id in QUEST_LEVELS) QUEST_DEFS[id].level = QUEST_LEVELS[id];
function questXp(q) {
  const lv = q.level || 1, base = getXpForLevel(lv) * (q.tutorial ? (lv === 1 ? 0.5 : 0.35) : q.dungeon ? 0.29 : 0.18) * (q.id === 'q0_trainer' ? 0.5 : 1);
  const over = state.level - lv;
  return Math.round(base * (over >= 5 ? 0.2 : over >= 3 ? 0.5 : 1) * (q.repeatable && state.quests.completed[q.id] ? 0.5 : 1));
}
const QUEST_ORDER = ['hg1_rats', 'hg2_dummies', 'hg3_counter', 'hg4_saboteur', 'hg5_gear', 'hg6_crew', 'hg7_gatewall', 'q0_trainer', 'q1_lamplight', 'q2_hearthbloom', 'q_waystones', 'q_boars', 'q3_surveyors', 'q_stakes', 'q8_hollis', 'q4_cinder',
  'q_crates', 'q_trail', 'q5_grimfang', 'q_guards', 'q_scrip', 'q6_varek', 'q7_ledger', 'q_thornmere'];

// ---------------- interactable world objects for quests ----------------
const DARK_WAYSTONES = [2, 3, 5, 6];   // indexes into WW_WAYSTONES
const WORLD_OBJECTS = [
  ...DARK_WAYSTONES.map(i => ({ id: 'ws_' + i, map: 'whispering_woods', kind: 'waystone', quest: 'q_waystones', verb: 'Relight Waystone', icon: '🕯️', ref: i })),
  ...[[73, 19], [86, 20], [91, 27], [70, 25], [84, 14], [76, 29]].map(([x, y], i) => ({ id: 'stake_' + i, map: 'whispering_woods', kind: 'stake', quest: 'q_stakes', verb: 'Pull Survey Stake', icon: '📍', x: x * TILE, y: y * TILE })),
  ...[[34, 64], [46, 60], [58, 66], [28, 77], [50, 79]].map(([x, y], i) => ({ id: 'crate_' + i, map: 'whispering_woods', kind: 'crate', quest: 'q_crates', verb: 'Search Crate', icon: '📦', x: x * TILE, y: y * TILE })),
  { id: 'spring', map: 'whispering_woods', kind: 'spring', quest: 'q_trail', verb: 'Examine the Spring', icon: '💧', x: 25 * TILE, y: 21 * TILE },
  ...[[12, 11], [12, 25], [20, 9], [20, 27]].map(([x, y], i) => ({ id: 'scrip_' + i, map: 'slagborn_hollow', kind: 'scrip', quest: 'q_scrip', verb: 'Open Strongbox', icon: '🧰', x: x * TILE, y: y * TILE }))
];
WORLD_OBJECTS.forEach(o => { if (o.kind === 'waystone') { o.x = WW_WAYSTONES[o.ref].x; o.y = WW_WAYSTONES[o.ref].y; } });
const waystoneDark = i => DARK_WAYSTONES.includes(i) && !state.objectsUsed['ws_' + i];
function objectUsable(o) {
  if (state.objectsUsed[o.id]) return false;
  const act = state.quests.active[o.quest]; if (!act) return false;
  const obj = QUEST_DEFS[o.quest].objectives.find(x => x.type === 'inspect' && x.target === o.kind);
  return obj && (act.progress[obj.id] || 0) < obj.required;
}
function useWorldObject(o) {
  if (!objectUsable(o)) return;
  state.objectsUsed[o.id] = true;
  spawnParticles(o.x, o.y, o.kind === 'waystone' ? '#fde047' : o.kind === 'stake' ? '#59e6ff' : '#fbbf24', 16);
  const msg = { waystone: 'Waystone relit', stake: 'Stake pulled', crate: 'Crate searched: spent cells', spring: 'The water glows Fallow-green', scrip: 'Strongbox opened: Deepvein scrip' }[o.kind];
  spawnText(o.x, o.y - 30, msg, '#fef3c7', 12);
  if (o.kind === 'crate' || o.kind === 'scrip') { const g = earnGold(o.kind === 'scrip' ? 6 : 3); spawnText(o.x, o.y - 46, `+${g.got}g`, '#fbbf24', 11); }
  updateQuestProgress('inspect', o.kind);
}

// ==================== XP CURVE (Slower Authentic Lv 1-6) ====================
// XP to go from level lv to lv+1. Tuned so 1→10 takes ~1–1.5 h at 1× with quests giving ~60% of it.
const XP_TABLE = [0, 500, 780, 1120, 1530, 2000, 2530, 3120, 3780, 4500, 5700, 6500, 7300, 8200, 9100, 10100, 11100, 12200, 13300, 14500];
function getXpForLevel(lv) { return XP_TABLE[Math.max(1, Math.min(19, lv))]; }
const mobXp = lv => lv <= 10 ? 20 + 5 * (lv - 1) : 65 + 4 * (lv - 10);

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
  controlledId: 'main',
  stance: 'ENGAGE',
  inns: {}, hearth: { bind: 'ironhearth', cd: 0 }, playTime: 0, oocTimer: 0, rezTimer: 0, bagFilter: 'all',
  known: {}, talents: {}, respecs: 0, rested: 0, objectsUsed: {},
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
// ==================== PARTY: YOUR MAIN + HIRED ADVENTURERS ====================
// m.id is unique ('main' or 'h_xxxx'); m.cls is the class key into CLASS_DEFS.
const MAX_PARTY = 5;
const TIERS = {
  green:    { name: 'Green',     color: '#4ade80', share: 0.08, fee: 10,  lvOff: -1, mult: 0.92, weight: 34 },
  seasoned: { name: 'Seasoned',  color: '#38bdf8', share: 0.14, fee: 30,  lvOff: 0,  mult: 1.00, weight: 36 },
  veteran:  { name: 'Veteran',   color: '#c084fc', share: 0.20, fee: 75,  lvOff: 1,  mult: 1.10, weight: 20 },
  elite:    { name: 'Elite',     color: '#f59e0b', share: 0.28, fee: 150, lvOff: 2,  mult: 1.22, weight: 10 },
  loyal:    { name: 'Companion', color: '#94a3b8', share: 0,    fee: 0,   lvOff: 0,  mult: 1.00, weight: 0 },
  alt:      { name: 'Your Character', color: '#fbbf24', share: 0, fee: 0, lvOff: 0,  mult: 1.00, weight: 0 }
};
const HIRE_NAMES = ['Aldric', 'Brenna', 'Corvin', 'Dara', 'Edda', 'Fenn', 'Garrick', 'Hale', 'Isolde', 'Joren', 'Kaela', 'Lorne', 'Maren', 'Nolan', 'Orla', 'Pell',
  'Quill', 'Rowan', 'Sable', 'Tobin', 'Ula', 'Vance', 'Wren', 'Yara', 'Bram', 'Cyra', 'Dunstan', 'Elsbeth', 'Fitch', 'Greta', 'Hollin', 'Ivo', 'Jessa', 'Kell', 'Lio', 'Mott', 'Nessa', 'Osric', 'Petra', 'Rook', 'Sten', 'Tamsin', 'Vela', 'Wyn'];
const HIRE_EPITHETS = ['the Steady', 'Ironjaw', 'of Greyspine', 'Quickhand', 'the Lamplit', 'Ashborn', 'Cinderwise', 'the Patient', 'Brightbough', 'Two-Coins', 'the Unbowed', 'Hearthsworn'];
const rnd = a => a[Math.floor(Math.random() * a.length)];

function createMember(cls, x, y, extra = {}) {
  const def = CLASS_DEFS[cls];
  return {
    id: 'main', cls, name: def.name, role: def.role,
    x, y, hp: def.baseHp, maxHp: def.baseHp,
    res: def.resName === 'Rage' ? 0 : def.maxRes, maxRes: def.maxRes,
    cooldowns: [0, 0, 0, 0, 0, 0], autoTimer: 0,
    buffs: { shout: 0, aegis: 0, renew: 0, shield: 0, rampage: 0 }, spec: null,
    equipment: { weapon: null, armor: null, boots: null, ring: null },
    facing: 1, animPhase: Math.random() * 4,
    tier: null, level: 1, xp: 0, hpMul: 1, powMul: 1, share: 0, earned: 0, isAlt: false, altId: null, look: null,
    ...extra
  };
}
// ==================== ABILITIES (trainer) & TALENTS ====================
// Hotbar slot -> level it becomes trainable. Two abilities at Lv 1 so every class can solo; interrupts at Lv 4.
const SKILL_UNLOCK = { vanguard: [1, 4, 6, 1, 2, 8], arcanist: [1, 4, 1, 6, 2, 8], mender: [1, 4, 1, 6, 2, 8] };
const RANK_LEVELS = [12, 16, 20];                        // Rank 2/3/4 (each +20% effect)
const maxRankAt = lv => 1 + RANK_LEVELS.filter(r => r <= lv).length;
const trainCost = lv => Math.max(1, Math.round(1.5 * lv * lv));
function skillRank(m, i) {
  if (m.id === 'main') return state.known[i] || 0;
  return SKILL_UNLOCK[m.cls][i] <= memberLevel(m) ? maxRankAt(memberLevel(m)) : 0;
}
// What the trainer can teach the main right now: [{ slot, rank, cost }]
function trainable() {
  const p = getPlayer(), out = []; if (!p) return out;
  CLASS_DEFS[p.cls].skills.forEach((sk, i) => {
    const have = state.known[i] || 0, unlock = SKILL_UNLOCK[p.cls][i];
    if (!have && unlock <= state.level) out.push({ slot: i, rank: 1, cost: trainCost(unlock) });
    else if (have && have < maxRankAt(state.level)) out.push({ slot: i, rank: have + 1, cost: trainCost(RANK_LEVELS[have - 1]) });
  });
  return out;
}
function levelUpNews(lv) {
  const p = getPlayer(), bits = [];
  CLASS_DEFS[p.cls].skills.forEach((sk, i) => { if (SKILL_UNLOCK[p.cls][i] === lv) bits.push(sk.name); });
  if (RANK_LEVELS.includes(lv)) bits.push('new ranks');
  let msg = bits.length ? `📘 Visit a trainer: ${bits.join(', ')}.` : '';
  if (lv >= 5) msg += ` ✨ Talent point ready (N).`;
  return msg.trim();
}
function talentPointsFree() { return talentPointsAt(state.level) - spentPoints(state.talents); }
let talentVer = 0;
function getFx(m) {
  const key = memberLevel(m) + '|' + (m.id === 'main' ? 't' + talentVer : m.spec);
  if (m._fxk !== key) {
    m._fxk = key;
    m._fx = computeFx(m.cls, m.id === 'main' ? state.talents : autoPicks(m.cls, m.spec || TREES[m.cls][0].id, talentPointsAt(memberLevel(m))));
  }
  return m._fx;
}
const fx = (m, k) => (m && getFx(m)[k]) || 0;
const partyAura = k => state.party.reduce((a, p) => a + fx(p, k), 0);
const specName = m => { const t = treeOf(m.cls, m.spec); return t ? t.name : ''; };
const hirelings = () => state.party.filter(m => m.id !== 'main');
const memberLevel = m => m.id === 'main' ? state.level : m.level;
const partyShare = () => hirelings().reduce((a, m) => a + (m.share || 0), 0);
const hasGear = m => !!(m.equipment && (m.equipment.weapon || m.equipment.armor || m.equipment.boots || m.equipment.ring));

function getMemberStats(m) {
  const def = CLASS_DEFS[m.cls], lv = memberLevel(m);
  let bonusHp = 0, bonusPow = 0;
  if (m.id === 'main' || hasGear(m)) {
    ['weapon', 'armor', 'boots', 'ring'].forEach(slot => { const it = m.equipment[slot]; if (it) { bonusHp += (it.hp || 0); bonusPow += (it.power || 0); } });
  } else {
    // hired adventurers bring their own kit: roughly an uncommon set for their level, scaled by tier and personal knack
    const t = TIERS[m.tier] || TIERS.seasoned;
    bonusPow = (9 + 5 * lv) * t.mult * (m.powMul || 1);
    bonusHp = (30 + 20 * lv) * t.mult * (m.hpMul || 1);
  }
  let power = (def.basePower + (lv - 1) * def.powerPerLv + bonusPow) * (1 + fx(m, 'powerPct') + partyAura('partyPowPct'));
  if (m.buffs.shout > 0) power *= 1.25 + (m.shoutBonus || 0);
  if (m.buffs.rampage > 0) power *= 1.2;
  return { maxHp: Math.round((def.baseHp + (lv - 1) * def.hpPerLv + bonusHp) * (1 + fx(m, 'hpPct') + partyAura('partyHpPct'))), power };
}

function recalcPartyMaxStats(fullHeal = false) {
  state.party.forEach(m => {
    m.maxHp = getMemberStats(m).maxHp;
    if (fullHeal) { m.hp = m.maxHp; m.res = CLASS_DEFS[m.cls].resName === 'Rage' ? 0 : m.maxRes; }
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
    threat: {},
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
  [[104,31],[94,34],[110,54],[86,55],[82,56],[72,33],[46,32],[44,56]].forEach(([tx, ty], i) => {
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
  [[74,63],[52,62],[44,64],[36,62],[48,80]].forEach(([tx, ty], i) => {
    state.enemies.push(makeEnemy(`ww_scout_${i}`, 'whispering_woods', 'Slagborn Scout', 'slagborn', 'sprite_slagborn', 3 + (i % 2), tx, ty, 'normal', 'neutral'));
  });
  [[56,78],[40,78],[30,78],[26,66],[32,68]].forEach(([tx, ty], i) => {
    state.enemies.push(makeEnemy(`ww_enf_${i}`, 'whispering_woods', 'Slagborn Enforcer', 'slagborn', 'sprite_slagborn', 4 + (i % 2), tx, ty, 'normal', 'hostile'));
  });

  // Hearthgate Rail Yard (starting zone)
  [[36, 19], [42, 19.5], [49, 19], [38, 27], [45, 27.5], [52, 27]].forEach(([tx, ty], i) => {
    const e = makeEnemy(`hg_rat_${i}`, 'hearthgate', 'Yard Rat', 'rat', 'sprite_rat', 1, tx, ty, 'normal', 'hostile');
    e.maxHp = e.hp = 46; e.damage = 5; state.enemies.push(e);
  });
  [[19, 21], [23, 21], [27, 21]].forEach(([tx, ty], i) => {
    const e = makeEnemy(`hg_dummy_${i}`, 'hearthgate', 'Straw Training Dummy', 'dummy', 'sprite_dummy', 1, tx, ty, 'normal', 'neutral');
    e.maxHp = e.hp = 600; e.damage = 0; state.enemies.push(e);
  });
  { const e = makeEnemy('hg_saboteur', 'hearthgate', 'Slagborn Saboteur', 'saboteur', 'sprite_slagborn', 2, 14, 10, 'normal', 'neutral');
    e.maxHp = e.hp = 150; e.damage = 9; e.specialTimer = 2.5; state.enemies.push(e); }

  // Hollis's Hollow (Southeast, Lv 3) — Bramble Boars are a recoloured boar: same body, new palette
  [[90,64],[101,65],[105,60],[93,69],[100,71],[88,59]].forEach(([tx, ty], i) => {
    state.enemies.push(makeEnemy(`ww_bramble_${i}`, 'whispering_woods', 'Bramble Boar', 'bramble', 'sprite_boar_ash', 3, tx, ty, 'normal', 'hostile'));
  });

  // Grimfang's Den (Northwest, Lv 5 Elite)
  [[20,25],[28,17]].forEach(([tx, ty], i) => {
    state.enemies.push(makeEnemy(`ww_denwolf_${i}`, 'whispering_woods', 'Fallow-Touched Wolf', 'wolf', 'sprite_wolf', 4, tx, ty, 'normal', 'hostile'));
  });
  state.enemies.push(makeEnemy('rare_grimfang', 'whispering_woods', 'Grimfang the Stalker', 'grimfang', 'sprite_grimfang', 5, 22, 19, 'rare', 'hostile'));

  // ---- SLAGBORN HOLLOW (Lv 6-8 Dungeon) ----
  [[15,14],[15,22],[22,18],[24,13],[24,23]].forEach(([tx, ty], i) => {
    state.enemies.push(makeEnemy(`sh_guard_${i}`, 'slagborn_hollow', 'Slagborn Shaft-Guard', 'shaftguard', 'sprite_slagborn', 6, tx, ty, 'normal', 'hostile'));
  });
  state.enemies.push(makeEnemy('boss_varek', 'slagborn_hollow', 'Foreman Varek', 'varek', 'sprite_varek', 7, 34, 18, 'boss', 'hostile'));

  // ---- GATHERING NODES (Hearthbloom & Copper) ----
  [
    { map: 'whispering_woods', tx: 102, ty: 36, type: 'herb', name: 'Hearthbloom' },
    { map: 'whispering_woods', tx: 88,  ty: 33, type: 'herb', name: 'Hearthbloom' },
    { map: 'whispering_woods', tx: 70,  ty: 16, type: 'herb', name: 'Hearthbloom' },
    { map: 'whispering_woods', tx: 93,  ty: 25, type: 'ore',  name: 'Copper Vein' },
    { map: 'whispering_woods', tx: 68,  ty: 28, type: 'ore',  name: 'Copper Vein' },
    { map: 'hearthgate', tx: 6, ty: 5.6, type: 'herb', name: 'Hearthbloom' },
    { map: 'hearthgate', tx: 21, ty: 5.6, type: 'herb', name: 'Hearthbloom' },
    { map: 'hearthgate', tx: 27, ty: 5.6, type: 'herb', name: 'Hearthbloom' },
    { map: 'whispering_woods', tx: 73,  ty: 57, type: 'herb', name: 'Hearthbloom' },
    { map: 'whispering_woods', tx: 91,  ty: 61, type: 'honey', name: 'Wild Honeycomb' },
    { map: 'whispering_woods', tx: 103, ty: 62, type: 'honey', name: 'Wild Honeycomb' },
    { map: 'whispering_woods', tx: 97,  ty: 67, type: 'honey', name: 'Wild Honeycomb' },
    { map: 'whispering_woods', tx: 89,  ty: 68, type: 'honey', name: 'Wild Honeycomb' },
    { map: 'whispering_woods', tx: 104, ty: 69, type: 'honey', name: 'Wild Honeycomb' },
    { map: 'whispering_woods', tx: 46,  ty: 82, type: 'ore',  name: 'Copper Vein' },
    { map: 'whispering_woods', tx: 28,  ty: 80, type: 'ore',  name: 'Copper Vein' },
    { map: 'whispering_woods', tx: 34,  ty: 15, type: 'herb', name: 'Hearthbloom' }
  ].forEach((n, i) => state.nodes.push({ id: `node_${i}`, map: n.map, x: n.tx * TILE, y: n.ty * TILE, type: n.type, name: n.name, respawn: 0 }));
  indexEnemies();
}

function initNewGame(cls) {
  cls = CLASS_DEFS[cls] ? cls : (state.character ? state.character.classId : 'vanguard');
  state.mapId = 'ironhearth'; state.lastSubzoneId = null;
  state.level = 1; state.xp = 0; state.xpToNext = getXpForLevel(1);
  state.gold = 25; state.dust = 0; state.tokens = 0;
  state.potions = 2; state.potionCd = 0;
  state.materials = { herb: 0, ore: 0, honey: 0 };
  state.wayshrines = { ironhearth: true, rangers_rest: false };
  state.varekDefeated = false;
  state.controlledId = 'main'; state.stance = 'ENGAGE';
  state.bag = []; state.playerCast = null; state.selectedAllyId = null;
  state.quests = { active: {}, completed: {} };
  state.inns = {}; state.hearth = { bind: 'ironhearth', cd: 0 }; state.playTime = 0; state.oocTimer = 0;
  state.talents = {}; state.respecs = 0; state.rested = 0; state.objectsUsed = {}; talentVer++;
  state.known = {}; SKILL_UNLOCK[cls].forEach((lv, i) => { if (lv <= 1) state.known[i] = 1; });
  state.party = [createMember(cls, 5.5 * TILE, 18.5 * TILE)];
  // WoW-style starter kit: a worn weapon and chest for your class
  state.party[0].equipment.weapon = makeItem(cls, 'weapon', 'common', 1);
  state.party[0].equipment.armor = makeItem(cls, 'armor', 'common', 1);
  recalcPartyMaxStats(true);
  spawnWorldEntities();
}


function saveGame(showMsg = false) {
  try {
    const main = state.party[0];
    const payload = {
      v: 2, mapId: state.mapId, level: state.level, xp: state.xp, xpToNext: state.xpToNext,
      gold: state.gold, dust: state.dust, tokens: state.tokens,
      potions: state.potions, materials: state.materials,
      wayshrines: state.wayshrines, varekDefeated: state.varekDefeated,
      aiOptions: state.aiOptions, bag: state.bag, quests: state.quests, trackerCollapsed: state.trackerCollapsed,
      inns: state.inns, hearth: state.hearth, playTime: state.playTime,
      freeHire: !!state.freeHire, known: state.known, talents: state.talents, respecs: state.respecs, rested: Math.round(state.rested), objectsUsed: state.objectsUsed, savedAt: Date.now(), restingAtInn: inTown(),
      main: { x: main.x, y: main.y, equipment: main.equipment },
      hirelings: hirelings().map(m => ({ id: m.id, cls: m.cls, name: m.name, look: m.look, tier: m.tier, level: m.level, xp: m.xp, hpMul: m.hpMul, powMul: m.powMul,
        share: m.share, earned: m.earned, isAlt: m.isAlt, spec: m.spec, altId: m.altId, equipment: hasGear(m) ? m.equipment : null, x: m.x, y: m.y }))
    };
    if (state.character) { Profile.writeSave(state.character.id, payload); Profile.touchChar(state.character.id, { level: state.level, mapId: state.mapId, played: Date.now() }); }
    if (showMsg) showToast('💾 Game Saved Offline!');
  } catch (e) {}
}

function loadGame(data, cls) {
  try {
    initNewGame(cls);
    if (!data) return;
    state.mapId = MAPS[data.mapId] ? data.mapId : 'ironhearth';
    state.level = data.level || 1; state.xp = data.xp || 0; state.xpToNext = getXpForLevel(state.level);
    state.gold = data.gold ?? 25; state.dust = data.dust || 0; state.tokens = data.tokens || 0;
    state.potions = data.potions ?? 2;
    if (data.materials) state.materials = { herb: data.materials.herb || 0, ore: data.materials.ore || 0, honey: data.materials.honey || 0 };
    if (data.wayshrines) state.wayshrines = { ironhearth: true, rangers_rest: !!data.wayshrines.rangers_rest };
    state.varekDefeated = !!data.varekDefeated;
    if (data.aiOptions) state.aiOptions = { ...state.aiOptions, ...data.aiOptions };
    if (Array.isArray(data.bag)) state.bag = data.bag;
    if (data.quests) state.quests = { active: data.quests.active || {}, completed: data.quests.completed || {} };
    if (typeof data.trackerCollapsed === 'boolean') state.trackerCollapsed = data.trackerCollapsed;
    if (data.inns) state.inns = data.inns;
    if (data.hearth) state.hearth = { bind: INNS[data.hearth.bind] ? data.hearth.bind : 'ironhearth', cd: data.hearth.cd || 0 };
    state.playTime = data.playTime || 0;
    // abilities: pre-0.8 characters keep everything they had reached, free
    if (data.known) state.known = data.known;
    else { state.known = {}; SKILL_UNLOCK[cls].forEach((lv, i) => { if (lv <= state.level) state.known[i] = maxRankAt(state.level); }); }
    state.freeHire = !!data.freeHire;
    state.talents = data.talents || {}; state.respecs = data.respecs || 0; state.objectsUsed = data.objectsUsed || {}; talentVer++;
    if (state.xp >= state.xpToNext) state.xp = state.xpToNext - 1;   // XP curve changed in v0.8
    // Rested XP: 10% of a level per real hour logged out in a town/inn (a quarter of that in the wild), up to 1.5 levels
    state.rested = data.rested || 0; restedGain = 0;
    if (data.savedAt && state.level < 20) {
      const hrs = Math.max(0, (Date.now() - data.savedAt) / 3.6e6), cap = state.xpToNext * 1.5;
      const add = Math.min(cap - state.rested, hrs * 0.10 * state.xpToNext * (data.restingAtInn ? 1 : 0.25));
      if (add > 0) { state.rested += add; restedGain = Math.round(add); }
    }
    const main = state.party[0];
    const fill = eq => ({ weapon: null, armor: null, boots: null, ring: null, ...(eq || {}) });
    if (data.v === 2) {
      if (data.main) { main.x = data.main.x ?? main.x; main.y = data.main.y ?? main.y; main.equipment = fill(data.main.equipment); }
      (data.hirelings || []).forEach(h => {
        if (!CLASS_DEFS[h.cls]) return;
        const m = createMember(h.cls, h.x ?? main.x, h.y ?? main.y, { id: h.id, spec: treeOf(h.cls, h.spec) ? h.spec : defaultSpec(h.cls), name: h.name, look: h.look, tier: h.tier, level: h.level || 1, xp: h.xp || 0,
          hpMul: h.hpMul || 1, powMul: h.powMul || 1, share: h.share || 0, earned: h.earned || 0, isAlt: !!h.isAlt, altId: h.altId || null, equipment: fill(h.equipment) });
        state.party.push(m);
      });
    } else if (Array.isArray(data.party)) {
      // v1 save (fixed 3-class party): your class becomes the main, the other two stay on as free companions
      data.party.forEach(saved => {
        if (saved.id === main.cls) { main.x = saved.x ?? main.x; main.y = saved.y ?? main.y; main.equipment = fill(saved.equipment); return; }
        if (!CLASS_DEFS[saved.id]) return;
        state.party.push(createMember(saved.id, saved.x ?? main.x, saved.y ?? main.y, { id: 'h_' + saved.id, spec: defaultSpec(saved.id), name: rnd(HIRE_NAMES), tier: 'loyal', level: state.level,
          look: randomLook(), equipment: fill(saved.equipment) }));
      });
    }
    // nudge anyone standing inside a building (old saves used the old town layout)
    state.party.forEach(m => { if (blockedAt(m.x, m.y)) { m.x = 5.5 * TILE; m.y = 18.5 * TILE; if (state.mapId !== 'ironhearth') { m.x = main.x; m.y = main.y; } } });
    if (blockedAt(main.x, main.y)) { state.mapId = 'ironhearth'; state.party.forEach(m => { m.x = 5.5 * TILE; m.y = 18.5 * TILE; }); }
    recalcPartyMaxStats(true);
  } catch (e) { console.error(e); initNewGame(cls); }
}

// ---- characters: the chosen main (name/class/look) layered over the save ----
let restedGain = 0;
const ZONE_MUSIC = { hearthgate: 'zone_hearthgate', ironhearth: 'zone_ironhearth', whispering_woods: 'zone_woods', slagborn_hollow: 'zone_slagborn' };
function playZoneMusic() { if (typeof isTitleOpen === 'function' && isTitleOpen()) return; Music.setVolume(settings.musicVol); Music.setMuted(settings.musicMuted); Music.play(ZONE_MUSIC[state.mapId], 2000); }
const defaultSpec = cls => cls === 'vanguard' ? 'bulwark' : cls === 'mender' ? 'dawn' : 'ember';
function applyIdentity(meta) {
  const m = state.party[0];
  if (m) { m.name = meta.name; m.look = meta.look; }
}
function beginCharacter(meta, freshSave = false) {
  state.character = meta;
  Profile.setLastChar(meta.id);
  const data = freshSave ? null : Profile.readSave(meta.id);
  loadGame(data, meta.classId);
  state.controlledId = 'main';
  if (!data && meta.tutorial) startTutorial();
  playZoneMusic();
  applyIdentity(meta);
  recalcPartyMaxStats(true);
  state.targetEnemyId = null; state.playerCast = null;
  buildHotbar(); renderQuestTracker(); applyHudMode(); closeModals(); refreshBagBadge(); partyFramesKey = '';
  const p = getPlayer(), map = MAPS[state.mapId];
  state.camera.x = Math.max(0, Math.min(map.w - canvas.width, p.x - canvas.width / 2));
  state.camera.y = Math.max(0, Math.min(map.h - canvas.height, p.y - canvas.height / 2));
  if (!data) saveGame(false);
  if (restedGain > 0) setTimeout(() => showToast(`💤 You feel well rested: +${restedGain} bonus XP from kills.`), 900);
  refreshTalentBadge();
}
function startTutorial() {
  state.mapId = 'hearthgate'; state.lastSubzoneId = null;
  state.quests.completed.q0_trainer = 1;          // Brennick covers Kova's drills
  state.freeHire = true;
  state.party.forEach((m, i) => { const o = FORMATION[i] || [0, 0]; m.x = HG_ARRIVAL.x + o[0]; m.y = HG_ARRIVAL.y + o[1]; });
  setTimeout(() => showTip('welcome'), 1400);
}
function returnToTitle() { saveGame(false); closeModals(); showTitle('main'); }

// ==================== MAP TRANSITIONS, WAYSHRINES & SUBZONES ====================
function transitionToMap(mapId, x, y, toastMsg = null) {
  state.mapId = mapId;
  playZoneMusic();
  setTimeout(renderQuestTracker, 0);
  state.targetEnemyId = null;
  state.playerCast = null;
  state.projectiles = [];
  state.telegraphs = [];
  state.delayed = [];
  state.party.forEach((m, i) => { const o = FORMATION[i] || [0, 0]; m.x = x + o[0] * 0.7; m.y = y + o[1] * 0.7; });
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
    if (sz.id !== 'ww_rangers') updateQuestProgress('visit', sz.id);
    document.getElementById('subzoneTitle').textContent = sz.name;
    document.getElementById('subzoneSub').textContent = sz.sub;
    const b = document.getElementById('subzoneBanner');
    b.style.top = getTargetEnemy() ? '86px' : '4px'; // never cover the target frame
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
  const all = QUEST_ORDER.map(id => QUEST_DEFS[id]);
  for (const q of all) if ((q.turnInId || q.giverId) === npcId && state.quests.active[q.id] && isQuestObjectivesDone(q.id)) return { marker: '?', color: '#facc15', questId: q.id, mode: 'turnIn' };
  const npcQuests = all.filter(q => q.giverId === npcId);
  for (const q of npcQuests) if (isQuestAvailable(q.id) && !q.repeatable) return { marker: '!', color: '#facc15', questId: q.id, mode: 'offer' };
  for (const q of npcQuests) if (isQuestAvailable(q.id) && q.repeatable) return { marker: '!', color: '#38bdf8', questId: q.id, mode: 'offer' };
  for (const q of npcQuests) if (state.quests.active[q.id]) return { marker: '?', color: '#cbd5e1', questId: q.id, mode: 'progress' };
  const npc = QUEST_GIVERS.find(n => n.id === npcId);
  if (npc && npc.kind === 'trainer' && (trainable().length || talentPointsFree() > 0)) return { marker: '✚', color: '#4ade80', questId: null, mode: 'idle' };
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
  WORLD_OBJECTS.forEach(o => { if (o.quest === qId && o.kind !== 'waystone') delete state.objectsUsed[o.id]; });
  if (def.tip) setTimeout(() => showTip(def.tip), 700);
  showToast(`📜 Accepted: ${def.title}`);
  renderQuestTracker(); saveGame(false); closeModals();
}

function turnInQuest(qId) {
  const def = QUEST_DEFS[qId]; if (!def || !isQuestObjectivesDone(qId)) return;
  delete state.quests.active[qId];
  state.quests.completed[qId] = (state.quests.completed[qId] || 0) + 1;
  const r = def.rewards;
  let goldNote = '';
  if (r.gold) { const g = earnGold(r.gold); goldNote = g.cut ? ` (party cut −${g.cut}g)` : ''; }
  if (r.tokens) state.tokens += r.tokens;
  if (r.potions) state.potions += r.potions;
  if (r.mats) { state.materials.herb += (r.mats.herb || 0); state.materials.ore += (r.mats.ore || 0); }
  let gearName = null;
  if (typeof r.gear === 'function') { const item = r.gear(); state.bag.push(item); gearName = item.name; refreshBagBadge(); }
  const xpGot = gainXp(questXp(def));
  if (qId === 'hg7_gatewall') setTimeout(() => showTip('done'), 1200);
  const p = getPlayer();
  spawnParticles(p.x, p.y, '#facc15', 22);
  spawnText(p.x, p.y - 42, `TURNED IN: ${def.title}`, '#facc15', 15);
  showToast(`🏆 Completed ${def.title}! +${xpGot} XP${goldNote}${gearName ? ` · ${gearName}` : ''}`);
  renderQuestTracker(); saveGame(false); closeModals();
}

function openNpc(npcId) {
  updateQuestProgress('talk', npcId);
  const npc = QUEST_GIVERS.find(n => n.id === npcId);
  const mode = getNpcQuestStatus(npcId).mode;
  if (npc && npc.kind === 'trainer' && mode !== 'turnIn' && mode !== 'offer') { openTrainer(npcId); return; }
  openNpcQuestModal(npcId);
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
    rewardCards.push(`<div class="px-2.5 py-1.5 rounded-lg bg-violet-950/70 border border-violet-500/40 text-violet-200 font-mono font-bold">+${Math.round(questXp(q) * settings.xpRate)} XP</div>`);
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
    body.innerHTML = state.mapId === 'hearthgate'
      ? `<div class="text-slate-400 text-[10px] leading-snug">Look for a yellow <b class="text-yellow-300">!</b>: start with <b class="text-amber-300">Yardmaster Corra</b> on the platform.</div>`
      : `<div class="text-slate-400 text-[10px] leading-snug">No active quests. Visit <b class="text-amber-300">Marshal Thorne</b>, <b class="text-emerald-300">Apothecary Mira</b>, or <b class="text-amber-200">Lamplighter Tessa</b>!</div>`;
    return;
  }
  body.innerHTML = activeIds.map(qId => {
    const def = QUEST_DEFS[qId], act = state.quests.active[qId]; if (!def || !act) return '';
    const ready = isQuestObjectivesDone(qId), giver = QUEST_GIVERS.find(g => g.id === (def.turnInId || def.giverId));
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
      const q = QUEST_DEFS[qId], act = state.quests.active[qId], ready = isQuestObjectivesDone(qId), giver = QUEST_GIVERS.find(g => g.id === (q.turnInId || q.giverId));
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

// ==================== LOOT & GEAR (armor types, class weapons, junk, selling) ====================
const ARMOR_TYPE = { vanguard: 'Plate', arcanist: 'Cloth', mender: 'Leather' };
const WEAPON_TYPES = { vanguard: ['Sword', 'Axe', 'Warhammer'], arcanist: ['Staff', 'Wand', 'Orb'], mender: ['Mace', 'Censer', 'Scepter'] };
const GEAR_NAMES = {
  vanguard: { Sword: ['Longsword', 'Bastion Blade', 'Gate-Warden Sword'], Axe: ['Bearded Axe', 'Cleaver', 'Timber Axe'], Warhammer: ['Warhammer', 'Shaft Maul', 'Anvil Hammer'],
              armor: ['Breastplate', 'Plate Hauberk', 'Bulwark Cuirass'], boots: ['Sabatons', 'Plated Greaves', 'Ironshod Boots'] },
  arcanist: { Staff: ['Hearth Staff', 'Runestaff', 'Ashwood Staff'], Wand: ['Waystone Wand', 'Ember Wand', 'Copper Wand'], Orb: ['Ember Orb', 'Lamplight Orb', 'Cell Lantern'],
              armor: ['Lamplight Robes', 'Spellweave Robe', 'Silk Vestments'], boots: ['Runed Slippers', 'Cloth Sandals', 'Ashwalker Slippers'] },
  mender:   { Mace: ['Sunforged Mace', 'Shrine Mace', 'Pilgrim Mace'], Censer: ['Dawn Censer', 'Hearth Censer', 'Smoke Censer'], Scepter: ['Shrine Scepter', 'Dawn Scepter', 'Bloom Scepter'],
              armor: ['Wolfhide Jerkin', 'Pilgrim’s Tunic', 'Leather Brigandine'], boots: ['Timberline Treads', 'Traveler Boots', 'Mossstep Boots'] },
  ring: ['Copper Band', 'Signet of Vigor', 'Cinderloop Ring', 'Ember Loop', 'Waystone Ring']
};
const RARITY_ORDER = { poor: 0, common: 1, uncommon: 2, rare: 3, epic: 4 };
const RARITY_COLOR = { poor: '#9ca3af', common: '#f8fafc', uncommon: '#4ade80', rare: '#38bdf8', epic: '#c084fc' };
const SUFFIXES = [{ n: ' of the Bear', hp: 1.25, pw: 0.85 }, { n: ' of the Eagle', hp: 0.8, pw: 1.2 }, { n: ' of the Wolf', hp: 1.05, pw: 1.05 }];
const JUNK = { wolf: ['Matted Wolf Pelt', 'Chipped Wolf Fang'], grimfang: ['Fallow-Stained Pelt'], boar: ['Coarse Boar Bristle', 'Cracked Tusk'], bramble: ['Thorny Hide', 'Briar-Snagged Tusk'],
  surveyor: ['Smudged Survey Chart', 'Meridian Grid Badge'], slagborn: ['Cooled Slag Chunk', 'Bent Pick Head'], shaftguard: ['Foreman’s Guard Badge', 'Cooled Slag Chunk'], rat: ['Rat Tail', 'Gnawed Rail Ticket'], saboteur: ['Blasting Cap', 'Fuse Coil'] };

const itemClasses = it => it.slot === 'junk' ? [] : (it.classes || null);   // null = anyone (rings & pre-0.7 items)
const canEquip = (it, cls) => { if (it.slot === 'junk') return false; const c = itemClasses(it); return !c || c.includes(cls); };
const CLASS_WEIGHT = { vanguard: [1.6, 0.34], arcanist: [2.4, 0.16], mender: [2.2, 0.2] };
const itemScore = (it, cls) => { if (!it) return 0; const w = CLASS_WEIGHT[cls] || [2, 0.25]; return (it.power || 0) * w[0] + (it.hp || 0) * w[1]; };
function upgradeDelta(it) { const p = getPlayer(); if (!p || !canEquip(it, p.cls)) return null; return Math.round(itemScore(it, p.cls) - itemScore(p.equipment[it.slot], p.cls)); }
function sellValue(it) { if (it.slot === 'junk') return it.value || 2; return Math.max(1, Math.round((3 + (it.level || 1) * 2) * ([1, 1, 2, 4, 8][RARITY_ORDER[it.rarity] ?? 1]))); }
function itemTypeLabel(it) {
  if (it.slot === 'junk') return 'Junk · sell to a vendor';
  if (it.slot === 'ring') return 'Ring · any class';
  const c = itemClasses(it); if (!c) return (it.slot === 'weapon' ? 'Weapon' : it.slot === 'boots' ? 'Boots' : 'Chest') + ' · any class';
  return `${it.type || ARMOR_TYPE[c[0]]} ${it.slot === 'boots' ? 'Boots' : it.slot === 'armor' ? 'Chest' : ''} · ${c.map(k => CLASS_DEFS[k].name).join('/')}`.replace('  ', ' ');
}

function makeItem(cls, slot, rarity, level, nameOverride) {
  const mult = rarity === 'epic' ? 2.1 : rarity === 'rare' ? 1.55 : rarity === 'uncommon' ? 1.25 : 1.0;
  let power, hp, type = null, base;
  if (slot === 'ring') { power = (2 + level) * mult; hp = (8 + 5 * level) * mult; base = rnd(GEAR_NAMES.ring); cls = null; }
  else if (slot === 'weapon') {
    type = rnd(WEAPON_TYPES[cls]); base = rnd(GEAR_NAMES[cls][type]);
    power = (5 + level * 2.5) * mult * (cls === 'arcanist' ? 1.12 : 1); hp = cls === 'vanguard' ? (2 + level * 2) * mult : 0;
  } else {
    type = ARMOR_TYPE[cls]; base = rnd(GEAR_NAMES[cls][slot]);
    const k = slot === 'boots' ? 0.6 : 1;
    if (type === 'Plate')   { hp = (18 + 11 * level) * mult * k; power = (1 + 0.7 * level) * mult * k; }
    else if (type === 'Cloth') { hp = (10 + 7 * level) * mult * k; power = (3 + 1.3 * level) * mult * k; }
    else { hp = (14 + 9 * level) * mult * k; power = (2 + 1.0 * level) * mult * k; }
  }
  let suffix = '';
  if (RARITY_ORDER[rarity] >= 2 && Math.random() < 0.5) { const sf = rnd(SUFFIXES); suffix = sf.n; hp *= sf.hp; power *= sf.pw; }
  const prefix = rarity === 'epic' ? 'Mythic ' : rarity === 'rare' ? 'Gleaming ' : rarity === 'uncommon' ? 'Sturdy ' : 'Worn ';
  return {
    uid: 'itm_' + Date.now() + '_' + Math.floor(Math.random() * 99999),
    name: nameOverride || (prefix + base + suffix), slot, rarity, level, type,
    classes: cls ? [cls] : null,
    power: Math.round(power), hp: Math.round(hp)
  };
}

function generateLoot(level, minRarity = 'common') {
  const roll = Math.random();
  let rarity = 'common';
  if (minRarity === 'rare') rarity = roll < 0.35 ? 'epic' : 'rare';
  else if (minRarity === 'uncommon') rarity = roll < 0.15 ? 'epic' : roll < 0.55 ? 'rare' : 'uncommon';
  else rarity = roll < 0.04 ? 'epic' : roll < 0.16 ? 'rare' : roll < 0.45 ? 'uncommon' : 'common';
  const slot = rnd(['weapon', 'armor', 'boots', 'ring']);
  // smart loot: about 60% of class gear rolls for your class, the rest is for others (sell or salvage it)
  const cls = Math.random() < 0.6 ? getPlayer().cls : rnd(['vanguard', 'arcanist', 'mender']);
  return makeItem(cls, slot, rarity, level);
}
function questItem(slot, rarity, level, power, hp, names) {
  const cls = typeof names === 'string' ? null : getPlayer().cls;
  const it = makeItem(cls || 'vanguard', slot, rarity, level, typeof names === 'string' ? names : names[cls]);
  it.power = power; it.hp = hp; it.uid = 'q_' + Date.now() + '_' + Math.floor(Math.random() * 999);
  if (!cls) it.classes = null;
  return it;
}
function generateJunk(enemy) {
  const names = JUNK[enemy.kind] || ['Tattered Scrap'];
  return { uid: 'jnk_' + Date.now() + '_' + Math.floor(Math.random() * 99999), name: rnd(names), slot: 'junk', rarity: 'poor', level: enemy.level, value: Math.round(2 + enemy.level * 1.5), power: 0, hp: 0 };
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

const getPlayer = () => state.party[0];
const EMPTY_ARR = [];
let enemiesByMap = {}, enemyById = {};
function indexEnemies() { enemiesByMap = {}; enemyById = {}; state.enemies.forEach(e => { (enemiesByMap[e.map] ||= []).push(e); enemyById[e.id] = e; }); }
const NODE_ICON = { ore: '⛏️', herb: '🌿', honey: '🍯' };
const getMapEnemies = () => enemiesByMap[state.mapId] || EMPTY_ARR;
const getTargetEnemy = () => { const e = enemyById[state.targetEnemyId]; return e && e.map === state.mapId && e.alive ? e : null; };
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const MODAL_IDS = ['zoneMapModal', 'loreModal', 'questModal', 'questLogModal', 'bagModal', 'partyModal', 'controlsModal', 'assetsModal', 'menuModal', 'innModal', 'optionsModal', 'trainerModal', 'talentModal'];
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
  let amt = amount;
  if (enemy.hp / enemy.maxHp < 0.3) amt *= 1 + fx(attacker, 'executePct');
  if (enemy.slowTimer > 0) amt *= 1 + fx(attacker, 'slowedDmgPct');
  const finalDmg = Math.max(1, Math.round(amt * (isCrit ? 1.6 : 1.0)));
  enemy.hp -= finalDmg;
  if (enemy.kind === 'dummy' && enemy.hp < enemy.maxHp * 0.15) enemy.hp = enemy.maxHp;
  enemy.inCombat = true;
  enemy.threat[attacker.id] = (enemy.threat[attacker.id] || 0) + finalDmg * threatMult * (1 + fx(attacker, 'threatPct'));
  spawnText(enemy.x + (Math.random() * 18 - 9), enemy.y - 24, isCrit ? `${finalDmg}!` : `${finalDmg}`, isCrit ? '#facc15' : color, isCrit ? 18 : 13);
  spawnParticles(enemy.x, enemy.y, color, isCrit ? 10 : 5);
  if (attacker.cls === 'vanguard') attacker.res = Math.min(attacker.maxRes, attacker.res + 6 * (1 + fx(attacker, 'rageGenPct')));
  const ls = fx(attacker, 'lifestealPct'); if (ls && attacker.hp > 0) attacker.hp = Math.min(attacker.maxHp, attacker.hp + finalDmg * ls);
  if (enemy.hp <= 0) {
    handleEnemyDeath(enemy);
    if (fx(attacker, 'rampage')) { attacker.cooldowns[0] = 0; attacker.buffs.rampage = 6; spawnText(attacker.x, attacker.y - 34, 'RAMPAGE!', '#f87171', 13); }
  }
}

function healAlly(caster, ally, amount) {
  if (!ally || ally.hp <= 0) return;
  const actual = Math.min(ally.maxHp - ally.hp, Math.round(amount * (1 + fx(caster, 'healPct'))));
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

  // Level-difference XP scaling (grey mobs give little), then the Options XP rate
  let baseXp = mobXp(enemy.level) * (enemy.tier === 'boss' ? 6 : enemy.tier === 'rare' ? 3 : 1);
  const lvDiff = enemy.level - state.level;
  const scale = lvDiff < 0 ? Math.max(0.2, 1 + lvDiff * 0.2) : Math.min(1.3, 1 + lvDiff * 0.1);
  const xpGot = gainXp(Math.max(5, Math.round(baseXp * scale)), true);
  const g = earnGold(enemy.tier === 'boss' ? 50 : enemy.tier === 'rare' ? 22 : 4 + enemy.level * 2);
  spawnText(enemy.x, enemy.y - 38, `+${xpGot} XP${lastRestedBonus ? ` (+${lastRestedBonus} rested)` : ''}  +${g.got}g${g.cut ? ` (−${g.cut} cut)` : ''}`, '#c084fc', 13);

  updateQuestProgress('kill', enemy.kind);

  if (enemy.id === 'boss_varek') {
    state.varekDefeated = true;
    state.tokens += 2;
    lootDrop(generateLoot(Math.max(state.level, enemy.level), 'rare'), enemy.x, enemy.y);
    showToast(`🏆 Foreman Varek defeated! Inspect the Deepvein Shift Ledger nearby.`);
    saveGame(false);
  } else if (enemy.tier === 'rare') {
    const loot = generateLoot(Math.max(state.level, enemy.level), 'uncommon');
    if (lootDrop(loot, enemy.x, enemy.y)) showToast(`⭐ Rare Loot: ${loot.name} (${loot.rarity.toUpperCase()})`);
    saveGame(false);
  } else {
    if (Math.random() < 0.45) lootDrop(generateJunk(enemy), enemy.x, enemy.y - 14);
    if (Math.random() < 0.24) lootDrop(generateLoot(enemy.level, 'common'), enemy.x, enemy.y);
  }
}

// XP rate (Options slider) is a device-wide setting
const SETTINGS_KEY = 'ironhearth_settings';
const settings = { xpRate: 1, musicVol: 0.7, musicMuted: false, v: 2 };
try { Object.assign(settings, JSON.parse(localStorage.getItem(SETTINGS_KEY)) || {}); } catch (_) {}
if ((settings.v || 1) < 2) { settings.xpRate = 1; settings.v = 2; } // v0.8: 1× is now the designed pace
function saveSettings() { try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch (_) {} }

let lastRestedBonus = 0;
function gainXp(amount, fromKill = false) {
  let got = Math.max(1, Math.round(amount * settings.xpRate));
  lastRestedBonus = 0;
  if (fromKill && state.rested > 0 && state.level < 20) { lastRestedBonus = Math.min(state.rested, got); state.rested -= lastRestedBonus; got += lastRestedBonus; }
  // hired adventurers learn alongside you (capped a few levels above you)
  hirelings().forEach(m => {
    if (m.level >= Math.min(20, state.level + 3)) return;
    m.xp += got;
    while (m.xp >= getXpForLevel(m.level) && m.level < Math.min(20, state.level + 3)) {
      m.xp -= getXpForLevel(m.level); m.level++;
      const keep = m.hp / Math.max(1, m.maxHp); m.maxHp = getMemberStats(m).maxHp; m.hp = Math.round(m.maxHp * keep);
      spawnText(m.x, m.y - 40, `${m.name} reached Lv ${m.level}!`, '#a5f3fc', 13);
      partyFramesKey = '';
    }
  });
  if (state.level >= 20) return got;
  state.xp += got;
  while (state.xp >= state.xpToNext && state.level < 20) {
    state.xp -= state.xpToNext;
    state.level++;
    state.xpToNext = getXpForLevel(state.level);
    recalcPartyMaxStats(true);
    const p = getPlayer();
    spawnText(p.x, p.y - 45, `DING! Level ${state.level}`, '#facc15', 20);
    spawnParticles(p.x, p.y, '#facc15', 26);
    const news = levelUpNews(state.level);
    if (state.level === 5) setTimeout(() => showTip('talents'), 2600);
    showToast(`🎉 Level ${state.level}! ${news || 'Party restored.'}`);
    partyFramesKey = ''; buildHotbar(); questVersion++; refreshTalentBadge();
    saveGame(false);
  }
  return got;
}

// Gold earned is split with your hired adventurers (their cut is fractional, rounded fairly over time)
function earnGold(amount) {
  let cut = 0;
  hirelings().forEach(m => {
    if (!m.share) return;
    const raw = amount * m.share, c = Math.floor(raw) + (Math.random() < raw - Math.floor(raw) ? 1 : 0);
    m.earned = (m.earned || 0) + c; cut += c;
  });
  state.gold += amount - cut;
  return { got: amount - cut, cut };
}
// Each drop has (total party share)% chance of being claimed by a hireling as their pay
function lootDrop(item, x, y) {
  const hs = hirelings().filter(m => m.share > 0), total = hs.reduce((a, m) => a + m.share, 0);
  if (hs.length && Math.random() < total) {
    let r = Math.random() * total, who = hs[0];
    for (const m of hs) { r -= m.share; if (r <= 0) { who = m; break; } }
    who.earned = (who.earned || 0) + sellValue(item);
    spawnText(x, y - 54, `${who.name} claims ${item.name}`, '#94a3b8', 11);
    if (item.rarity !== 'poor' && item.rarity !== 'common') showToast(`🤝 ${who.name} claims ${item.name} as their share.`);
    return false;
  }
  state.bag.push(item);
  const d = upgradeDelta(item);
  if (d != null && d > 0) {
    showTip('bag');
    spawnText(x, y - 54, `▲ UPGRADE: ${item.name}`, '#4ade80', 13);
    showToast(`▲ Upgrade found: ${item.name} (+${d})`);
  } else spawnText(x, y - 54, item.slot === 'junk' ? item.name : `Loot: ${item.name}`, RARITY_COLOR[item.rarity] || '#e2e8f0', 12);
  refreshBagBadge();
  return true;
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
  const def = CLASS_DEFS[caster.cls], skill = def.skills[slotIdx];
  if (!skill || caster.cooldowns[slotIdx] > 0 || caster.hp <= 0) return false;
  const rank = skillRank(caster, slotIdx);
  if (!rank) { if (caster.id === state.controlledId) spawnText(caster.x, caster.y - 26, `Learn at a trainer (Lv ${SKILL_UNLOCK[caster.cls][slotIdx]})`, '#94a3b8', 11); return false; }
  if (caster.id === state.controlledId && state.playerCast && !bypassCast) return false;
  const cost = Math.round(skill.cost * (1 + fx(caster, 'costPct:' + skill.id)));
  if (caster.res < cost) {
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
    state.playerCast = { skillIdx: slotIdx, target, timer: 0, duration: Math.max(0.3, skill.castTime - fx(caster, 'castFaster')), name: skill.name };
    return true;
  }

  caster.res -= cost;
  if (skill.rageGain) caster.res = Math.min(caster.maxRes, caster.res + skill.rageGain * (1 + fx(caster, 'rageGenPct')));
  const cd = skill.cd * Math.max(0.4, 1 + fx(caster, 'cdPct:' + skill.id));
  caster.cooldowns[slotIdx] = cd; (caster.cdMax || (caster.cdMax = []))[slotIdx] = cd;
  const stats = { ...getMemberStats(caster) }, isCrit = Math.random() < 0.18 + fx(caster, 'critPct');
  stats.power *= (1 + 0.2 * (rank - 1)) * (1 + fx(caster, 'dmgPct:' + skill.id));
  const stun = 2.2 + fx(caster, 'stunDur');

  switch (skill.id) {
    case 'shieldSlam': dealDamage(caster, target, stats.power * 1.45, 3.0, isCrit, '#f59e0b'); break;
    case 'cleave':
      getMapEnemies().forEach(e => { if (e.alive && !e.evading && dist(caster, e) <= skill.range + 15) dealDamage(caster, e, stats.power * 1.15, 2.4, isCrit, '#f97316'); });
      spawnParticles(caster.x, caster.y, '#f97316', 12); break;
    case 'battleShout': {
      const dur = 12 + fx(caster, 'shoutDur'), bonus = fx(caster, 'shoutPct');
      state.party.forEach(m => { m.buffs.shout = dur; m.shoutBonus = bonus; if (fx(caster, 'banner') && m.hp > 0) healAlly(caster, m, m.maxHp * 0.15); });
      spawnText(caster.x, caster.y - 30, `BATTLE SHOUT! +${Math.round((0.25 + bonus) * 100)}% PWR`, '#fbbf24', 13); break;
    }
    case 'taunt': {
      const maxT = Math.max(0, ...Object.values(target.threat));
      target.threat[caster.id] = maxT + 100; target.inCombat = true;
      spawnText(target.x, target.y - 38, 'TAUNTED!', '#fbbf24', 13); break;
    }
    case 'shieldBash':
      dealDamage(caster, target, stats.power * 0.75, 2.0, false, '#f59e0b');
      if (target.cast) { target.cast = null; target.stunTimer = stun; spawnText(target.x, target.y - 45, 'INTERRUPTED!', '#facc15', 16); if (caster.id === 'main') updateQuestProgress('interrupt', 'any'); } break;
    case 'aegisWall': caster.buffs.aegis = 8; spawnText(caster.x, caster.y - 30, 'AEGIS WALL (-50% DMG)', '#60a5fa', 13); break;
    case 'fireball': fireProjectile(caster, target, '#f97316', stats.power * 1.65, isCrit, 'burn'); break;
    case 'frostNova':
      getMapEnemies().forEach(e => {
        if (!e.alive || e.evading || dist(caster, e) > skill.range + 15) return;
        dealDamage(caster, e, stats.power * 0.95, 1.0, isCrit, '#38bdf8'); e.slowTimer = 4.0 + fx(caster, 'slowDur');
        if (fx(caster, 'deepFreeze') && e.tier !== 'boss' && e.alive) { e.stunTimer = Math.max(e.stunTimer, 2); spawnText(e.x, e.y - 40, 'FROZEN', '#bae6fd', 12); }
      });
      spawnParticles(caster.x, caster.y, '#7dd3fc', 16); break;
    case 'arcaneMissiles':
{ fireProjectile(caster, target, '#c084fc', stats.power * 0.65, isCrit);
      const n = fx(caster, 'surge') ? 5 : 3;
      for (let k = 1; k < n; k++) state.delayed.push({ t: 0.16 * k, fn: () => { if (target.alive && target.map === state.mapId) fireProjectile(caster, target, k % 2 ? '#a855f7' : '#38bdf8', stats.power * 0.65, false); } });
      if (fx(caster, 'surge') && Math.random() < 0.3) { caster.cooldowns[slotIdx] = 0; spawnText(caster.x, caster.y - 34, 'ARCANE SURGE!', '#e9d5ff', 13); }
      break; }
    case 'blinkBarrier': caster.buffs.shield = 8; caster.barrierBonus = fx(caster, 'barrierPct'); spawnText(caster.x, caster.y - 30, 'ARCANE BARRIER', '#38bdf8', 13); break;
    case 'counterspell':
      if (target.cast) { target.cast = null; target.stunTimer = stun; spawnText(target.x, target.y - 45, 'INTERRUPTED!', '#facc15', 16); if (caster.id === 'main') updateQuestProgress('interrupt', 'any'); }
      else dealDamage(caster, target, stats.power * 0.4, 0.8, false, '#c084fc'); break;
    case 'meteor':
      getMapEnemies().forEach(e => { if (e.alive && !e.evading && dist(target, e) <= 125) dealDamage(caster, e, stats.power * 2.35, 1.2, isCrit, '#fb923c'); });
      spawnText(target.x, target.y - 44, 'METEOR!', '#fb923c', 16); spawnParticles(target.x, target.y, '#f97316', 24); break;
    case 'flashHeal': {
      const ally = getHealTarget(caster); let amt = stats.power * 2.9;
      if (fx(caster, 'guardian') && ally.hp / ally.maxHp < 0.35) { amt *= 1.5; ally.buffs.shield = Math.max(ally.buffs.shield, 6); ally.barrierBonus = 0; spawnText(ally.x, ally.y - 36, 'GUARDIAN LIGHT', '#fde68a', 12); }
      healAlly(caster, ally, amt); break;
    }
    case 'renew': {
      const ally = getHealTarget(caster), dur = 8 + fx(caster, 'renewDur'), mult = (1 + fx(caster, 'renewPct')) * (1 + 0.2 * (rank - 1));
      ally.buffs.renew = dur; ally.renewMult = mult;
      if (fx(caster, 'evergrowth')) state.party.forEach(m => { if (m !== ally && m.hp > 0 && m.buffs.renew <= 0) { m.buffs.renew = dur; m.renewMult = mult * 0.5; } });
      spawnText(ally.x, ally.y - 28, 'Renew', '#86efac', 12); break;
    }
    case 'smite': fireProjectile(caster, target, '#fef08a', stats.power * 0.95, isCrit, 'smite'); break;
    case 'prayerOfHealing': state.party.forEach(m => { if (m.hp > 0) healAlly(caster, m, stats.power * 1.9); }); spawnParticles(caster.x, caster.y, '#fef08a', 16); break;
    case 'silenceDispel':
      if (target.cast) { target.cast = null; target.stunTimer = stun - 0.2; spawnText(target.x, target.y - 45, 'INTERRUPTED!', '#facc15', 16); if (caster.id === 'main') updateQuestProgress('interrupt', 'any'); }
      else dealDamage(caster, target, stats.power * 0.35, 0.5, false, '#fef08a'); break;
    case 'divineHalo':
      state.party.forEach(m => { if (m.hp > 0) { healAlly(caster, m, stats.power * 3.1); m.buffs.shield = 8; m.barrierBonus = 0; } });
      spawnText(caster.x, caster.y - 34, 'DIVINE HALO!', '#fef08a', 15); spawnParticles(caster.x, caster.y, '#fef08a', 20); break;
  }
  if (caster.id === 'main') updateQuestProgress('ability', 'any');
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
  if (e.code === 'KeyH') useHearthstone();
  if (e.code === 'KeyN') openModal('talentModal');
  if (e.code === 'KeyB') openModal('bagModal');
  if (e.code === 'KeyP') openModal('partyModal');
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
      if (dist(player, npc) < 135) openNpc(npc.id);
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

// Menu navigation for controllers: spatial focus between visible buttons, A clicks, B closes
let padFocus = null, padKey = null; const padRep = {};
function padEls(root) { return [...root.querySelectorAll('button:not([disabled]), input, [data-nav]')].filter(e => e.offsetParent !== null); }
function padSet(el) { if (padFocus) padFocus.classList.remove('nav-focus'); padFocus = el; padKey = el ? (el.getAttribute('onclick') || el.id || el.textContent) : null; if (el) { el.classList.add('nav-focus'); if (el.scrollIntoView) el.scrollIntoView({ block: 'nearest' }); } }
function padResolve(root) {
  if (padFocus && root.contains(padFocus)) return padFocus;
  if (!padKey) return null; // menu re-rendered: find the same control again
  const el = padEls(root).find(e => (e.getAttribute('onclick') || e.id || e.textContent) === padKey); if (el) padSet(el); return el || null;
}
function padMove(root, dx, dy) {
  const els = padEls(root); if (!els.length) return;
  const cur = padResolve(root);
  if (!cur) { padSet(els.find(e => e.tagName === 'BUTTON' && !/closeModals/.test(e.getAttribute('onclick') || '')) || els[0]); return; }
  if (cur.type === 'range' && dx) { cur.value = Number(cur.value) + dx * Number(cur.step || 1); cur.dispatchEvent(new Event('input', { bubbles: true })); return; }
  const cr = cur.getBoundingClientRect(), cx = cr.left + cr.width / 2, cy = cr.top + cr.height / 2;
  let best = null, bs = 1e9;
  els.forEach(el => {
    if (el === cur) return;
    const r = el.getBoundingClientRect(), ex = r.left + r.width / 2 - cx, ey = r.top + r.height / 2 - cy, along = dx ? ex * dx : ey * dy;
    if (along <= 2) return;
    const sc = along + (dx ? Math.abs(ey) : Math.abs(ex)) * 2.5; if (sc < bs) { bs = sc; best = el; }
  });
  if (best) padSet(best);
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
  for (let i = 0; i < gp.buttons.length; i++) if (gp.buttons[i] && gp.buttons[i].pressed) { lastInput = 'pad'; break; }
  if (isAnyModalOpen()) {
    const root = MODAL_ELS.find(el => !el.classList.contains('hidden'));
    const now = performance.now(), ax = gp.axes[0] || 0, ay = gp.axes[1] || 0;
    const dirs = { u: held(12) || ay < -0.6, d: held(13) || ay > 0.6, l: held(14) || ax < -0.6, r: held(15) || ax > 0.6 };
    for (const k in dirs) {
      if (dirs[k]) { if (!padRep[k] || now - padRep[k] > (padRep[k + 'f'] ? 160 : 360)) { padRep[k + 'f'] = !!padRep[k]; padRep[k] = now; padMove(root, k === 'l' ? -1 : k === 'r' ? 1 : 0, k === 'u' ? -1 : k === 'd' ? 1 : 0); } }
      else { padRep[k] = 0; padRep[k + 'f'] = false; }
    }
    if (jp(0)) { const f = padResolve(root); if (f) f.click(); else padMove(root, 0, 0); }
    if (jp(1) || jp(9)) closeModals();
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
  if (jp(7)) toggleStance();
  if (jp(8)) useHearthstone();
  if (jp(9)) openModal('menuModal');
  for (let i = 0; i < gp.buttons.length; i++) gpPrevButtons[i] = !!gp.buttons[i]?.pressed;
  return { x: gx, y: gy };
}

// ==================== INTERACTIONS & STANCE ====================
let activeInteract = null;

function gatherNode(n) {
  n.respawn = 28; state.dust += 1; state.gold += 4;
  state.materials[n.type] = (state.materials[n.type] || 0) + 1;
  const got = gainXp(Math.round(mobXp(state.level) * 0.5)), col = n.type === 'ore' ? '#fbbf24' : n.type === 'honey' ? '#facc15' : '#4ade80';
  spawnText(n.x, n.y - 22, `+1 ${n.name}  +${got} XP`, col, 13);
  spawnParticles(n.x, n.y, col, 10);
  updateQuestProgress('gather', n.type);
}

function checkInteractables() {
  const p = getPlayer();
  activeInteract = null;

  // 1. Quest Givers on current map
  for (const npc of QUEST_GIVERS.filter(n => n.map === state.mapId)) {
    if (dist(p, npc) < 72) {
      const st = getNpcQuestStatus(npc.id);
      const verb = st.mode === 'turnIn' ? 'Turn In' : npc.kind === 'board' ? 'Inspect' : npc.kind === 'trainer' ? 'Train' : 'Talk';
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

  // 5b. Quest objects (waystones, stakes, crates, strongboxes, spring)
  if (!activeInteract) for (const o of WORLD_OBJECTS) {
    if (o.map === state.mapId && objectUsable(o) && dist(p, o) < 58) { activeInteract = { type: 'object', obj: o, x: o.x, y: o.y, text: `[E / A] ${o.verb}`, pill: `[E / A] ${o.verb.split(' ')[0]}`, icon: o.icon }; break; }
  }

  // 6. Gathering Nodes
  if (!activeInteract) {
    for (const n of state.nodes.filter(n => n.map === state.mapId)) {
      if (n.respawn <= 0 && dist(p, n) < 60) {
        activeInteract = { type: 'node', node: n, x: n.x, y: n.y, text: `[E / A] Gather ${n.name}`, pill: '[E / A] Gather', icon: NODE_ICON[n.type] || '🌿' };
        break;
      }
    }
  }

  // 7. Tavern (The Banked Ember)
  // 7. Inns (hire adventurers, bind Hearthstone) and the Quartermaster (sell)
  if (!activeInteract) for (const inn of Object.values(INNS)) {
    if (inn.map === state.mapId && Math.hypot(p.x - inn.door.x, p.y - (inn.door.y + 16)) < 62) {
      activeInteract = { type: 'inn', inn, x: inn.door.x, y: inn.door.y - 30, text: `[E / A] Enter ${inn.name} (Hire Adventurers)`, pill: '[E / A] Inn', icon: '🍺' };
      break;
    }
  }
  if (!activeInteract && state.mapId === 'ironhearth' && Math.hypot(p.x - IH_STORE_DOOR.x, p.y - (IH_STORE_DOOR.y + 16)) < 58) {
    activeInteract = { type: 'vendor', x: IH_STORE_DOOR.x, y: IH_STORE_DOOR.y - 30, text: '[E / A] Quartermaster: Sell Items', pill: '[E / A] Sell', icon: '🪙' };
  }

  if (activeInteract && !isAnyModalOpen()) {
    setTxt('interactIcon', activeInteract.icon);
    setTxt('interactText', activeInteract.text);
    setHidden('interactBtn', false);
  } else setHidden('interactBtn', true);
}

function triggerInteract() {
  if (!activeInteract) return;
  if (activeInteract.type === 'npc') openNpc(activeInteract.npc.id);
  else if (activeInteract.type === 'object') useWorldObject(activeInteract.obj);
  else if (activeInteract.type === 'portal') {
    const pt = activeInteract.portal;
    transitionToMap(pt.toMap, pt.toX, pt.toY, `Entered ${MAPS[pt.toMap].name}`);
  } else if (activeInteract.type === 'node') gatherNode(activeInteract.node);
  else if (activeInteract.type === 'inn') openInn(activeInteract.inn.id);
  else if (activeInteract.type === 'vendor') openModal('bagModal');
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
function blockedAt(x, y) {
  const solids = SOLIDS[state.mapId]; if (!solids) return false;
  const fy = y + 14; // feet
  for (let i = 0; i < solids.length; i++) { const r = solids[i]; if (x > r.x - 9 && x < r.x + r.w + 9 && fy > r.y && fy < r.y + r.h) return true; }
  return false;
}
function moveEntity(ent, dx, dy) {
  const map = MAPS[state.mapId];
  const nx = Math.max(36, Math.min(map.w - 36, ent.x + dx)), ny = Math.max(48, Math.min(map.h - 48, ent.y + dy));
  const stuck = blockedAt(ent.x, ent.y); // let anyone already inside a wall walk out
  if (stuck || !blockedAt(nx, ent.y)) ent.x = nx;
  if (stuck || !blockedAt(ent.x, ny)) ent.y = ny;
  if (Math.abs(dx) > 0.2) ent.facing = dx > 0 ? 1 : -1;
}

function getTopThreatMember(enemy) {
  let best = null, bestT = -1;
  state.party.forEach(m => { if (m.hp > 0 && (enemy.threat[m.id] || 0) > bestT) { bestT = enemy.threat[m.id] || 0; best = m; } });
  return best;
}

function damagePartyMember(m, rawDmg) {
  if (m.hp <= 0) return;
  let dmg = rawDmg * Math.max(0.5, 1 + fx(m, 'dmgTakenPct'));
  if (m.cls === 'vanguard') dmg *= 0.78;
  if (m.buffs.aegis > 0) dmg *= 0.5;
  if (m.buffs.shield > 0) dmg *= Math.max(0.3, 0.65 - (m.barrierBonus || 0));
  const final = Math.max(1, Math.round(dmg));
  m.hp = Math.max(0, m.hp - final);
  if (m.cls === 'vanguard') m.res = Math.min(m.maxRes, m.res + 10 * (1 + fx(m, 'rageGenPct')));
  spawnText(m.x, m.y - 24, `-${final}`, '#f87171', 13);
  if (m.hp > 0 && m.hp / m.maxHp < 0.3 && fx(m, 'lastStand') && state.time - (m.lastStandAt || -999) > 60) {
    m.lastStandAt = state.time; m.buffs.aegis = 8; spawnText(m.x, m.y - 40, 'LAST STAND!', '#60a5fa', 14);
  }
}

function update(dt) {
  state.time += dt;
  const player = getPlayer(), gp = pollGamepad(), map = MAPS[state.mapId];
  if (state.potionCd > 0) state.potionCd = Math.max(0, state.potionCd - dt);
  state.playTime += dt;
  if (state.hearth.cd > 0) state.hearth.cd = Math.max(0, state.hearth.cd - dt);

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
      if (c.special === 'hearth') finishHearth();
      else if (c.target && c.target.alive && !c.target.evading) useSkill(player, c.skillIdx, c.target, true);
    }
  }

  const mapEnemies = getMapEnemies();
  const inCombat = mapEnemies.some(e => e.alive && e.inCombat);

  state.party.forEach((m, idx) => {
    for (let i = 0; i < 6; i++) if (m.cooldowns[i] > 0) m.cooldowns[i] = Math.max(0, m.cooldowns[i] - dt);
    if (m.buffs.shout > 0) m.buffs.shout -= dt;
    if (m.buffs.aegis > 0) m.buffs.aegis -= dt;
    if (m.buffs.rampage > 0) m.buffs.rampage -= dt;
    if (m.buffs.shield > 0) m.buffs.shield -= dt;
    if (m.buffs.renew > 0) {
      m.buffs.renew -= dt;
      if (Math.floor(m.buffs.renew + dt) !== Math.floor(m.buffs.renew)) healAlly(m, m, getMemberStats(m).maxHp * 0.07 * (m.renewMult || 1));
    }

    const nearShrine = state.mapId === 'ironhearth' && dist(m, IH_SHRINE) < IH_SHRINE.r + 22;
    const nearCamp = state.mapId === 'whispering_woods' && !inCombat && dist(m, WW_CAMPFIRE) < WW_CAMPFIRE.r + 24;
    if (nearShrine || nearCamp) {
      m.hp = Math.min(m.maxHp, m.hp + m.maxHp * 0.55 * dt);
      if (CLASS_DEFS[m.cls].resName === 'Mana') m.res = Math.min(m.maxRes, m.res + 45 * dt * (1 + fx(m, 'manaRegenPct')));
    } else if (!inCombat && m.hp > 0) {
      m.hp = Math.min(m.maxHp, m.hp + m.maxHp * 0.08 * dt);
      if (CLASS_DEFS[m.cls].resName === 'Mana') m.res = Math.min(m.maxRes, m.res + 14 * dt * (1 + fx(m, 'manaRegenPct')));
      else m.res = Math.max(0, m.res - 6 * dt);
    } else if (CLASS_DEFS[m.cls].resName === 'Mana') {
      m.res = Math.min(m.maxRes, m.res + 4.5 * dt * (1 + fx(m, 'manaRegenPct')));
    }

    if (m.id === state.controlledId && m.hp > 0) {
      m.autoTimer -= dt;
      const t = getTargetEnemy();
      if (t && !t.evading && !state.playerCast && m.autoTimer <= 0 && dist(m, t) <= CLASS_DEFS[m.cls].range + 16) {
        m.autoTimer = 1.25;
        const pow = getMemberStats(m).power * (1 + fx(m, 'autoPct'));
        if (CLASS_DEFS[m.cls].range > 100) fireProjectile(m, t, CLASS_DEFS[m.cls].color, pow * 0.72, false);
        else dealDamage(m, t, pow * 0.78, m.cls === 'vanguard' ? 1.5 : 1.0, false, '#e2e8f0');
      }
    } else if (m.hp > 0) updateCompanionAI(m, idx, dt);
  });

  state.oocTimer = inCombat ? 0 : state.oocTimer + dt;
  if (state.party.every(m => m.hp <= 0)) partyWipe('💀 Party defeated');
  else if (!inCombat && state.party.some(m => m.hp <= 0)) {
    // After combat a living Mender resurrects the fallen (you first). With no Mender, your spirit returns to the graveyard.
    const healer = state.party.find(m => m.cls === 'mender' && m.hp > 0);
    state.rezTimer -= dt;
    if (healer && state.oocTimer > 2 && state.rezTimer <= 0) {
      const dead = player.hp <= 0 ? player : state.party.find(m => m.hp <= 0);
      dead.hp = Math.round(dead.maxHp * 0.35); dead.res = CLASS_DEFS[dead.cls].resName === 'Rage' ? 0 : Math.round(dead.maxRes * 0.35);
      state.rezTimer = 2.5;
      spawnText(dead.x, dead.y - 36, `RESURRECTED by ${healer.name}`, '#fef08a', 13); spawnParticles(dead.x, dead.y, '#fef08a', 18);
    } else if (!healer && state.oocTimer > 4) {
      if (player.hp <= 0) partyWipe('💀 You died');
      else state.party.forEach(m => { if (m.hp <= 0) { m.hp = Math.round(m.maxHp * 0.25); spawnText(m.x, m.y - 30, `${m.name} gets back up`, '#cbd5e1', 12); } });
    }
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
      if (pr.effect === 'burn') {
        const bd = pr.dmg * 0.18 * (1 + fx(pr.caster, 'burnPct'));
        pr.target.burnTimer = 4.0; pr.target.burnDmg = bd; pr.target.burnSrc = pr.caster;
        if (pr.isCrit && fx(pr.caster, 'pyroclasm')) getMapEnemies().forEach(e => { if (e !== pr.target && e.alive && !e.evading && dist(e, pr.target) < 110) { e.burnTimer = 4; e.burnDmg = bd; e.burnSrc = pr.caster; e.inCombat = true; } });
      }
      if (pr.effect === 'smite') {
        const hp = fx(pr.caster, 'smiteHealPct') + (fx(pr.caster, 'wrath') ? 0.5 : 0);
        if (hp > 0) { const w = getHealTarget(pr.caster); if (w && w.hp < w.maxHp) healAlly(pr.caster, w, pr.dmg * hp); }
        if (fx(pr.caster, 'wrath') && Math.random() < 0.25 && pr.target.alive && pr.target.tier !== 'boss') { pr.target.stunTimer = Math.max(pr.target.stunTimer, 1.5); pr.target.cast = null; spawnText(pr.target.x, pr.target.y - 40, 'WRATH!', '#facc15', 13); }
      }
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

const FORMATION = [[0, 0], [-46, 28], [46, 28], [-34, -32], [34, -32]];
function updateCompanionAI(m, idx, dt) {
  const player = getPlayer(), def = CLASS_DEFS[m.cls], [ox, oy] = FORMATION[idx] || [0, 44];
  if (dist(m, player) > 560) { m.x = player.x + ox; m.y = player.y + oy; } // never lose a companion behind a building
  if (state.stance === 'REGROUP') {
    const fx = player.x + ox * 0.9, fy = player.y + oy * 0.8, d = Math.hypot(fx - m.x, fy - m.y);
    if (d > 14) { moveEntity(m, ((fx - m.x) / d) * 205 * dt, ((fy - m.y) / d) * 205 * dt); m.animPhase += dt * 6; }
    else m.animPhase += dt * 1.8;
    return;
  }

  // Only assist against enemies already in combat (prevents AI from pulling neutral Yellow mobs!)
  let target = getTargetEnemy();
  if (!target || !target.inCombat || target.evading) target = getMapEnemies().find(e => e.alive && e.inCombat && !e.evading && dist(player, e) < 420) || null;

  if (m.cls === 'mender') {
    const lowest = getHealTarget(m);
    if (lowest && lowest.hp / lowest.maxHp < 0.65) {
      if (m.cooldowns[5] <= 0 && lowest.hp / lowest.maxHp < 0.35) useSkill(m, 5);
      else if (m.cooldowns[3] <= 0 && state.party.filter(p => p.hp > 0 && p.hp / p.maxHp < 0.6).length >= 3) useSkill(m, 3);
      else if (m.cooldowns[0] <= 0) useSkill(m, 0);
      else if (m.cooldowns[1] <= 0 && lowest.buffs.renew <= 0) useSkill(m, 1);
    }
    if (target && state.aiOptions.autoInterrupt && target.cast && m.cooldowns[4] <= 0 && dist(m, target) <= def.range) useSkill(m, 4, target);
    if (target && state.aiOptions.aggressiveDps && lowest && lowest.hp / lowest.maxHp > 0.75 && dist(m, target) <= def.range && m.cooldowns[2] <= 0) useSkill(m, 2, target);
  } else if (m.cls === 'vanguard' && target) {
    if (m.hp / m.maxHp < 0.42 && m.cooldowns[5] <= 0) useSkill(m, 5);
    if (state.aiOptions.autoTaunt && m.cooldowns[3] <= 0) {
      // a hired tank peels anything that is hitting a non-tank
      const loose = getMapEnemies().find(e => { if (!e.alive || !e.inCombat || e.evading || dist(m, e) > 185) return false; const t = getTopThreatMember(e); return t && t.cls !== 'vanguard'; });
      if (loose) useSkill(m, 3, loose);
    }
    if (state.aiOptions.autoInterrupt && target.cast && dist(m, target) < 80 && m.cooldowns[4] <= 0) useSkill(m, 4, target);
    if (dist(m, target) <= def.range + 15) {
      if (m.cooldowns[0] <= 0) useSkill(m, 0, target);
      else if (m.cooldowns[1] <= 0 && m.res >= 20) useSkill(m, 1, target);
      else if (m.cooldowns[2] <= 0 && m.res >= 15) useSkill(m, 2);
    }
  } else if (m.cls === 'arcanist' && target) {
    if (state.aiOptions.autoInterrupt && target.cast && m.cooldowns[4] <= 0 && dist(m, target) <= 250) useSkill(m, 4, target);
    else if (dist(m, target) <= def.range) {
      if (m.hp / m.maxHp < 0.5 && m.cooldowns[3] <= 0) useSkill(m, 3);
      else if (m.cooldowns[5] <= 0 && target.tier !== 'normal') useSkill(m, 5, target);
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
      const pow = getMemberStats(m).power * (1 + fx(m, 'autoPct'));
      if (def.range > 100) fireProjectile(m, target, def.color, pow * 0.65, false);
      else dealDamage(m, target, pow * 0.72, m.cls === 'vanguard' ? 1.8 : 1.0, false, '#cbd5e1');
    }
  } else {
    const fx = player.x + ox, fy = player.y + oy, d = Math.hypot(fx - m.x, fy - m.y);
    if (d > 20) { moveEntity(m, ((fx - m.x) / d) * 175 * dt, ((fy - m.y) / d) * 175 * dt); m.animPhase += dt * 5; }
    else m.animPhase += dt * 1.8;
  }
}

// Graveyards: Ranger's Rest once discovered (when you fall in the woods), else Ironhearth's Shrine
function partyWipe(prefix) {
  recalcPartyMaxStats(true);
  getMapEnemies().forEach(e => { e.inCombat = false; e.evading = false; e.cast = null; e.hp = e.maxHp; e.threat = {}; });
  if (state.mapId === 'hearthgate') transitionToMap('hearthgate', HG_INN_DOOR.x, HG_INN_DOOR.y + 50, `${prefix}: revived at the Coal-Lamp Canteen.`);
  else if (state.mapId === 'whispering_woods' && state.wayshrines.rangers_rest) transitionToMap('whispering_woods', WW_CAMPFIRE.x, WW_CAMPFIRE.y + 60, `${prefix} — revived at Ranger's Rest.`);
  else transitionToMap('ironhearth', IH_SHRINE.x, IH_SHRINE.y + 60, `${prefix} — revived at Ironhearth Shrine.`);
}

// ==================== HEARTHSTONE ====================
const HEARTH_CD = 300, HEARTH_CAST = 6;
function useHearthstone() {
  const p = getPlayer(); if (!p || p.hp <= 0 || state.playerCast) return;
  if (state.hearth.cd > 0) { showToast(`🏠 Hearthstone ready in ${fmtTime(state.hearth.cd)}`); return; }
  if (getMapEnemies().some(e => e.alive && e.inCombat)) { showToast('🏠 Can’t use your Hearthstone in combat.'); return; }
  state.playerCast = { special: 'hearth', timer: 0, duration: HEARTH_CAST, name: `Hearthstone → ${INNS[state.hearth.bind].name}` };
}
function finishHearth() {
  const inn = INNS[state.hearth.bind]; state.hearth.cd = HEARTH_CD;
  spawnParticles(getPlayer().x, getPlayer().y, '#38bdf8', 22);
  transitionToMap(inn.map, inn.door.x, inn.door.y + 46, `🏠 Hearthed to ${inn.name}`);
}
const fmtTime = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

function updateEnemy(e, dt) {
  if (!e.alive) {
    e.respawnTimer -= dt;
    if (e.respawnTimer <= 0) {
      e.alive = true; e.hp = e.maxHp; e.x = e.homeX; e.y = e.homeY;
      e.inCombat = false; e.evading = false; e.threat = {}; e.cast = null;
    }
    return;
  }
  e.animPhase += dt * 2.5;
  if (e.kind === 'dummy') { e.inCombat = false; e.threat = {}; e.cast = null; e.hp = Math.min(e.maxHp, e.hp + e.maxHp * 0.04 * dt); return; }

  // Classic WoW EVADE & Leash Return
  if (e.evading) {
    const dx = e.homeX - e.x, dy = e.homeY - e.y, d = Math.hypot(dx, dy);
    if (d < 14) {
      e.x = e.homeX; e.y = e.homeY; e.evading = false; e.hp = e.maxHp;
      e.inCombat = false; e.threat = {};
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
      dealDamage(e.burnSrc || getPlayer(), e, e.burnDmg, 0.5, false, '#fb923c');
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
    e.evading = true; e.inCombat = false; e.cast = null; e.threat = {};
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
  } else if (e.kind === 'saboteur') {
    e.specialTimer -= dt;
    if (e.specialTimer <= 0) { e.specialTimer = 6.5; e.cast = { name: 'Blasting Charge', timer: 0, duration: 3.2, type: 'strike' }; showTip('interrupt'); return; }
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

const T2 = r => [r.x1 * TILE, r.y1 * TILE, (r.x2 - r.x1) * TILE, (r.y2 - r.y1) * TILE];
function drawBuilding(b) {
  if (b.x > state.camera.x + canvas.width || b.x + b.w < state.camera.x || b.y > state.camera.y + canvas.height || b.y + b.h < state.camera.y - 24) return;
  const img = AssetManager.get(b.key);
  if (img) ctx.drawImage(img, b.x, b.y, b.w, b.h);
  else { ctx.fillStyle = '#3b2a20'; ctx.fillRect(b.x, b.y, b.w, b.h); ctx.strokeStyle = '#a16207'; ctx.lineWidth = 2; ctx.strokeRect(b.x, b.y, b.w, b.h); }
  if (b.label) {
    ctx.font = '800 10px Inter'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(2, 6, 23, 0.85)';
    ctx.strokeText(b.label, b.x + b.w / 2, b.y - 5); ctx.fillStyle = b.color || '#fde68a'; ctx.fillText(b.label, b.x + b.w / 2, b.y - 5);
  }
}
const onCam = (x, y, pad = 60) => x > state.camera.x - pad && x < state.camera.x + canvas.width + pad && y > state.camera.y - pad && y < state.camera.y + canvas.height + pad;

function renderMapTerrain() {
  const map = MAPS[state.mapId];
  ctx.textAlign = 'center';
  if (state.mapId === 'ironhearth') {
    const drew = drawTiledArea('tile_stone', 0, 0, map.w, map.h, '#1e293b', 32);
    if (!drew) {
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.1)'; ctx.lineWidth = 1; ctx.beginPath();
      for (let x = 0; x < map.w; x += 64) { ctx.moveTo(x, 0); ctx.lineTo(x, map.h); }
      for (let y = 0; y < map.h; y += 64) { ctx.moveTo(0, y); ctx.lineTo(map.w, y); }
      ctx.stroke();
    }
    IH_GARDENS.forEach(g => drawTiledArea('tile_grass', ...T2(g), '#1f3d2a', 32));
    IH_ROADS.forEach(r => drawTiledArea('tile_path', ...T2(r), '#334155', 32));
    drawTiledArea('tile_plaza', ...T2(IH_PLAZA), '#57534e', 32);
    IH_WALLS.forEach(w => drawTiledArea('tile_citywall', w.x, w.y, w.w, w.h, '#3a3f4f', 32));
    // Gatewall towers flanking the west gate
    [[0, 14.6 * TILE], [0, 20 * TILE]].forEach(([tx, ty]) => {
      ctx.fillStyle = '#323a50'; ctx.fillRect(tx, ty, 2.6 * TILE, 2.4 * TILE);
      ctx.fillStyle = '#58627f'; ctx.fillRect(tx, ty, 2.6 * TILE, 4);
      ctx.fillStyle = '#ffb03b'; ctx.fillRect(tx + 34, ty + 26, 10, 16); ctx.fillStyle = '#ffe08a'; ctx.fillRect(tx + 36, ty + 29, 6, 10);
      ctx.fillStyle = '#b8321e'; ctx.fillRect(tx + 52, ty - 16, 16, 10); ctx.fillStyle = '#17111f'; ctx.fillRect(tx + 50, ty - 18, 2, 20);
    });
    ctx.fillStyle = '#fde68a'; ctx.font = '800 10px Inter'; ctx.fillText('THE GATEWALL', 2.6 * TILE, 14.2 * TILE);
    [[45.4 * TILE, 14.6 * TILE], [45.4 * TILE, 20 * TILE]].forEach(([tx, ty]) => {
      ctx.fillStyle = '#323a50'; ctx.fillRect(tx, ty, 2.6 * TILE, 2.4 * TILE); ctx.fillStyle = '#58627f'; ctx.fillRect(tx, ty, 2.6 * TILE, 4);
      ctx.fillStyle = '#ffb03b'; ctx.fillRect(tx + 34, ty + 26, 10, 16);
    });
    ctx.fillStyle = '#fde68a'; ctx.fillText('EAST GATE · RAIL YARD', 45.4 * TILE, 14.2 * TILE);
    IH_GARDEN_TREES.forEach(t => { if (onCam(t.x, t.y)) drawProp('prop_tree_s', t.x, t.y + 20); });
    IH_BUILDINGS.forEach(drawBuilding);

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
      ctx.fillStyle = '#fef08a'; ctx.font = '700 10px Inter'; ctx.fillText('🪨 CHARTER STONE', IH_CHARTER.x, IH_CHARTER.y - 24);
    }
    IH_LAMPS.forEach(l => {
      if (!onCam(l.x, l.y)) return;
      if (drawProp('prop_lamp', l.x, l.y + 4)) { ctx.fillStyle = `rgba(255, 190, 90, ${0.10 + Math.sin(state.time * 2 + l.x) * 0.02})`; ctx.beginPath(); ctx.arc(l.x, l.y - 26, 40, 0, Math.PI * 2); ctx.fill(); }
    });
    drawWayshrineObj(IH_WAYSHRINE.x, IH_WAYSHRINE.y, true);
  } else if (state.mapId === 'whispering_woods') {
    drawTiledArea('tile_grass', 0, 0, map.w, map.h, '#143322', 32);
    WW_CLEARINGS.forEach(c => { ctx.fillStyle = 'rgba(110, 86, 52, 0.28)'; ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2); ctx.fill(); });
    WW_ROADS.forEach(r => drawTiledArea('tile_path', ...T2(r), '#3f3424', 32));

    // Ranger's Rest
    ctx.fillStyle = 'rgba(251, 191, 36, 0.07)'; ctx.beginPath(); ctx.arc(WW_CAMPFIRE.x, WW_CAMPFIRE.y, 175, 0, Math.PI * 2); ctx.fill();
    const fl = 0.8 + Math.sin(state.time * 8) * 0.2;
    ctx.fillStyle = `rgba(249, 115, 22, ${0.25 * fl})`; ctx.beginPath(); ctx.arc(WW_CAMPFIRE.x, WW_CAMPFIRE.y, WW_CAMPFIRE.r, 0, Math.PI * 2); ctx.fill();
    ctx.font = '22px Inter'; ctx.fillText('🔥', WW_CAMPFIRE.x, WW_CAMPFIRE.y + 7);
    ctx.fillStyle = '#fde68a'; ctx.font = '700 10px Inter'; ctx.fillText("RANGER'S REST CAMPFIRE", WW_CAMPFIRE.x, WW_CAMPFIRE.y + 26);
    drawWayshrineObj(WW_WAYSHRINE.x, WW_WAYSHRINE.y, state.wayshrines.rangers_rest);
    WW_BUILDINGS.forEach(drawBuilding);

    // Cinder Run burned stream
    ctx.fillStyle = 'rgba(30, 41, 59, 0.7)'; ctx.fillRect(16 * TILE, 75 * TILE, 50 * TILE, 26);
    // Grimfang's Den Fallow-tainted spring
    const gp = 0.5 + Math.sin(state.time * 3) * 0.25;
    ctx.fillStyle = `rgba(132, 204, 22, ${0.28 * gp})`; ctx.beginPath(); ctx.arc(22 * TILE, 19 * TILE, 88, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#84cc16'; ctx.lineWidth = 2; ctx.stroke();

    WW_WAYSTONES.forEach((ws, wi) => {
      if (!onCam(ws.x, ws.y, 40)) return;
      if (waystoneDark(wi)) {
        ctx.fillStyle = '#4b5563'; ctx.fillRect(ws.x - 7, ws.y - 18, 14, 24); ctx.fillStyle = '#1f2937'; ctx.fillRect(ws.x - 5, ws.y - 24, 10, 7);
        if (state.quests.active.q_waystones) { ctx.font = '900 14px Inter'; ctx.textAlign = 'center'; ctx.fillStyle = '#fde047'; ctx.fillText('✦', ws.x, ws.y - 32 + Math.sin(state.time * 4 + ws.x) * 3); }
        return;
      }
      ctx.fillStyle = 'rgba(251, 191, 36, 0.18)'; ctx.beginPath(); ctx.arc(ws.x, ws.y, 22, 0, Math.PI * 2); ctx.fill();
      if (!drawProp('prop_waystone', ws.x, ws.y + 8)) {
        ctx.fillStyle = '#64748b'; ctx.fillRect(ws.x - 5, ws.y - 12, 10, 16);
        ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(ws.x, ws.y - 12, 4, 0, Math.PI * 2); ctx.fill();
      }
    });
    WW_TREES.forEach(t => {
      if (!onCam(t.x, t.y, 40)) return;
      if (drawProp(t.r >= 27 ? 'prop_tree_l' : 'prop_tree_s', t.x, t.y + 24)) return;
      ctx.fillStyle = '#451a03'; ctx.fillRect(t.x - 5, t.y + 6, 10, 16);
      ctx.fillStyle = '#166534'; ctx.beginPath(); ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2); ctx.fill();
    });
  } else if (state.mapId === 'hearthgate') {
    drawTiledArea('tile_gravel', 0, 0, map.w, map.h, '#3d3a3a', 32);
    HG_TRACKS.forEach(ty => drawTiledArea('tile_rail', 0, ty * TILE, map.w, TILE, '#5a4a3a', 32));
    drawTiledArea('tile_plaza', ...T2(HG_PLATFORM), '#57534e', 32);
    drawTiledArea('tile_path', ...T2(HG_ROAD), '#3f3424', 32);
    drawTiledArea('tile_path', ...T2(HG_LANE), '#3f3424', 32);
    // Drill Yard fence
    const [dx, dy, dw, dh] = T2(HG_DRILL);
    ctx.strokeStyle = '#7d5232'; ctx.lineWidth = 3; ctx.strokeRect(dx, dy, dw, dh);
    ctx.fillStyle = '#5a3822'; for (let x = dx; x <= dx + dw; x += 48) { ctx.fillRect(x - 3, dy - 6, 6, 12); ctx.fillRect(x - 3, dy + dh - 6, 6, 12); }
    ctx.fillStyle = '#fde68a'; ctx.font = '800 10px Inter'; ctx.textAlign = 'center'; ctx.fillText('DRILL YARD', dx + dw / 2, dy + dh - 10);
    HG_WALLS.forEach(w => drawTiledArea('tile_citywall', w.x, w.y, w.w, w.h, '#3a3f4f', 32));
    [[0, 11.6 * TILE], [0, 16 * TILE]].forEach(([tx, ty]) => { ctx.fillStyle = '#323a50'; ctx.fillRect(tx, ty, 1.6 * TILE, 1.4 * TILE); ctx.fillStyle = '#ffb03b'; ctx.fillRect(tx + 18, ty + 14, 10, 14); });
    ctx.fillStyle = '#fde68a'; ctx.fillText('TO IRONHEARTH', 2.6 * TILE, 12.6 * TILE);
    const tr = AssetManager.get('prop_train');
    if (tr) ctx.drawImage(tr, HG_TRAIN.x, HG_TRAIN.y, HG_TRAIN.w, HG_TRAIN.h); else { ctx.fillStyle = '#2f3a52'; ctx.fillRect(HG_TRAIN.x, HG_TRAIN.y + 10, HG_TRAIN.w, HG_TRAIN.h - 10); }
    const steam = (state.time * 18) % 40;
    ctx.fillStyle = 'rgba(226, 232, 240, 0.25)'; ctx.beginPath(); ctx.arc(HG_TRAIN.x + 22, HG_TRAIN.y - 6 - steam, 10 + steam * 0.3, 0, Math.PI * 2); ctx.fill();
    HG_BUILDINGS.forEach(drawBuilding);
    drawProp('prop_signalbox', HG_SIGNAL.x, HG_SIGNAL.y);
    HG_LAMPS.forEach(l => { if (onCam(l.x, l.y) && drawProp('prop_lamp', l.x, l.y + 4)) { ctx.fillStyle = 'rgba(255, 190, 90, 0.1)'; ctx.beginPath(); ctx.arc(l.x, l.y - 26, 40, 0, Math.PI * 2); ctx.fill(); } });
    ctx.fillStyle = '#fde68a'; ctx.font = '800 10px Inter'; ctx.fillText('ARRIVAL PLATFORM', 42 * TILE, 12.6 * TILE);
  } else {
    // Slagborn Hollow
    drawTiledArea('tile_dungeon_floor', 0, 0, map.w, map.h, '#1c1917', 32);
    ctx.strokeStyle = '#57534e'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(4 * TILE, 17.5 * TILE); ctx.lineTo(32 * TILE, 17.5 * TILE); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(4 * TILE, 18.5 * TILE); ctx.lineTo(32 * TILE, 18.5 * TILE); ctx.stroke();
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.28)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(34 * TILE, 18 * TILE, 210, 0, Math.PI * 2); ctx.stroke();
    if (state.varekDefeated) {
      const gl = 0.6 + Math.sin(state.time * 4) * 0.3;
      ctx.fillStyle = `rgba(250, 204, 21, ${0.3 * gl})`; ctx.beginPath(); ctx.arc(SHIFT_LEDGER.x, SHIFT_LEDGER.y, 24, 0, Math.PI * 2); ctx.fill();
      ctx.font = '20px Inter'; ctx.fillText('📖', SHIFT_LEDGER.x, SHIFT_LEDGER.y + 7);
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
  const def = CLASS_DEFS[m.cls], isPlayer = m.id === state.controlledId, bob = Math.sin(m.animPhase * 1.5) * 2;
  ctx.strokeStyle = isPlayer ? '#ffffff' : def.color; ctx.lineWidth = isPlayer ? 2.5 : 1.5;
  ctx.beginPath(); ctx.ellipse(m.x, m.y + 14, 16, 8, 0, 0, Math.PI * 2); ctx.stroke();
  if (m.buffs.aegis > 0 || m.buffs.shield > 0) {
    ctx.strokeStyle = '#60a5fa'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(m.x, m.y, 24, 0, Math.PI * 2); ctx.stroke();
  }
  drawSpriteOrFallback(m.look ? lookSprite(AssetManager.get(`sprite_${m.cls}`), m.cls, m.look) : `sprite_${m.cls}`, m.x, m.y - 4 + bob, 48, 48, m.facing, m.animPhase, () => {
    ctx.fillStyle = m.hp <= 0 ? '#475569' : def.color; ctx.fillRect(m.x - 10, m.y - 12 + bob, 20, 20);
    ctx.fillStyle = '#fde68a'; ctx.fillRect(m.x - 7, m.y - 22 + bob, 14, 11);
    ctx.fillStyle = '#0f172a'; ctx.fillRect(m.x + (m.facing > 0 ? 1 : -5), m.y - 18 + bob, 3, 3);
  });
  if (m.hp <= 0) { ctx.globalAlpha = 0.7; ctx.font = '16px Inter'; ctx.textAlign = 'center'; ctx.fillText('💀', m.x, m.y - 30); ctx.globalAlpha = 1; }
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
    ctx.fillStyle = n.type === 'ore' ? `rgba(245, 158, 11, ${glow})` : n.type === 'honey' ? `rgba(250, 204, 21, ${glow})` : `rgba(74, 222, 128, ${glow})`;
    ctx.beginPath(); ctx.arc(n.x, n.y, 13, 0, Math.PI * 2); ctx.fill();
    ctx.font = '14px Inter'; ctx.textAlign = 'center'; ctx.fillText(NODE_ICON[n.type] || '🌿', n.x, n.y + 5);
  });

  // Quest objects
  for (const o of WORLD_OBJECTS) {
    if (o.map !== state.mapId || o.kind === 'waystone' || !onCam(o.x, o.y)) continue;
    const usable = objectUsable(o), used = state.objectsUsed[o.id];
    if (o.kind === 'stake') { if (used) continue; ctx.fillStyle = '#5a3822'; ctx.fillRect(o.x - 2, o.y - 22, 4, 26); ctx.fillStyle = '#59e6ff'; ctx.fillRect(o.x - 4, o.y - 28, 8, 7); ctx.fillStyle = '#1fa6d4'; ctx.fillRect(o.x + 2, o.y - 20, 8, 5); }
    else if (o.kind === 'crate') { ctx.fillStyle = used ? '#3b2a1a' : '#7d5232'; ctx.fillRect(o.x - 13, o.y - 16, 26, 20); ctx.fillStyle = '#4a3020'; ctx.fillRect(o.x - 13, o.y - 8, 26, 3); ctx.fillStyle = '#a3e635'; if (!used) ctx.fillRect(o.x - 3, o.y - 14, 6, 4); }
    else if (o.kind === 'scrip') { ctx.fillStyle = used ? '#27272a' : '#52525b'; ctx.fillRect(o.x - 12, o.y - 14, 24, 17); ctx.fillStyle = '#c9a24a'; ctx.fillRect(o.x - 12, o.y - 9, 24, 3); ctx.fillRect(o.x - 2, o.y - 12, 4, 6); }
    else if (o.kind === 'spring') { ctx.fillStyle = 'rgba(163, 230, 53, 0.55)'; ctx.beginPath(); ctx.ellipse(o.x, o.y, 22, 10, 0, 0, Math.PI * 2); ctx.fill(); }
    if (usable) { ctx.font = '900 14px Inter'; ctx.textAlign = 'center'; ctx.fillStyle = '#fde047'; ctx.fillText('✦', o.x, o.y - 34 + Math.sin(state.time * 4 + o.x) * 3); }
  }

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

  const R = (r, col) => { c.fillStyle = col; c.fillRect(r.x1 * TILE * sx, r.y1 * TILE * sy, (r.x2 - r.x1) * TILE * sx, (r.y2 - r.y1) * TILE * sy); };
  const B = (b, col) => { c.fillStyle = col; c.fillRect(b.x * sx, b.y * sy, b.w * sx, b.h * sy); };
  if (state.mapId === 'ironhearth') {
    IH_GARDENS.forEach(g => R(g, '#244a30')); IH_ROADS.forEach(r => R(r, '#574a35')); R(IH_PLAZA, '#8a7d62');
    IH_WALLS.forEach(w => B(w, '#4a5166')); IH_BUILDINGS.forEach(b => B(b, b.label ? '#a0603a' : '#6b4a30'));
    c.fillStyle = '#34d399'; c.beginPath(); c.arc(IH_SHRINE.x * sx, IH_SHRINE.y * sy, full ? 6 : 2.5, 0, Math.PI * 2); c.fill();
  }
  if (state.mapId === 'hearthgate') {
    HG_TRACKS.forEach(ty => R({ x1: 0, y1: ty, x2: 56, y2: ty + 1 }, '#6b7389'));
    R(HG_PLATFORM, '#8a7d62'); R(HG_ROAD, '#574a35'); R(HG_LANE, '#574a35');
    HG_WALLS.forEach(w => B(w, '#4a5166')); HG_BUILDINGS.forEach(b => B(b, '#a0603a')); B(HG_TRAIN, '#2f3a52');
    if (full) { c.fillStyle = '#e2e8f0'; c.font = '700 12px Inter'; c.textAlign = 'center';
      c.fillText('Platform', 42 * TILE * sx, 9.6 * TILE * sy); c.fillText('Canteen (Inn)', 18 * TILE * sx, 9.2 * TILE * sy);
      c.fillText('Drill Yard', 23.5 * TILE * sx, 24 * TILE * sy); c.fillText('Cargo Sheds', 44 * TILE * sx, 18.4 * TILE * sy); c.fillText('← Ironhearth', 4 * TILE * sx, 12.4 * TILE * sy); }
  }
  if (state.mapId === 'whispering_woods') {
    WW_ROADS.forEach(r => R(r, '#574a35'));
    WW_BUILDINGS.forEach(b => B(b, '#a0603a'));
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
      c.fillText("Hollis's Hollow (Lv 3)", 96 * TILE * sx, 56 * TILE * sy);
    }
  } else if (state.mapId === 'ironhearth' && full) {
    c.fillStyle = '#e2e8f0'; c.font = '700 12px Inter'; c.textAlign = 'center';
    c.fillText('The Gatewall', 3.5 * TILE * sx, 23.5 * TILE * sy);
    c.fillText('Inn', 10.3 * TILE * sx, 15 * TILE * sy);
    c.fillText('Apothecary', 15.8 * TILE * sx, 15 * TILE * sy);
    c.fillText('Quartermaster', 25.8 * TILE * sx, 15 * TILE * sy);
    c.fillText('Forge', 30.8 * TILE * sx, 15 * TILE * sy);
    c.fillText('Shrine Square', 24 * TILE * sx, 29 * TILE * sy);
    c.fillText('Lantern Row', 10 * TILE * sx, 33.3 * TILE * sy);
    c.fillText('Rail Yard →', 43 * TILE * sx, 23 * TILE * sy);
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
  const player = getPlayer(), def = CLASS_DEFS[player.cls], gpLabels = ['1/A', '2/B', '3/X', '4/Y', '5/L1', '6/L2'];
  document.getElementById('hotbar').innerHTML = def.skills.map((sk, i) => {
    const rank = skillRank(player, i), unlock = SKILL_UNLOCK[player.cls][i], ready = !rank && unlock <= state.level;
    const iconImg = AssetManager.get(`icon_slot_${i + 1}`);
    const iconHtml = iconImg ? `<img src="${iconImg.src}" class="w-6 h-6 sm:w-8 sm:h-8 object-contain pixel-art" />` : `<span class="text-base sm:text-xl leading-none">${sk.icon}</span>`;
    const lockHtml = rank ? '' : `<span class="absolute inset-0 rounded-xl flex flex-col items-center justify-center ${ready ? 'bg-amber-950/70' : 'bg-slate-950/80'} text-[9px] font-extrabold ${ready ? 'text-amber-300' : 'text-slate-400'}">${ready ? '📘<span>TRAIN</span>' : `🔒<span>Lv ${unlock}</span>`}</span>`;
    return `<button onclick="useSkill(getPlayer(), ${i})" id="skillBtn_${i}" class="skill-btn w-11 h-11 sm:w-13 sm:h-13 rounded-xl bg-slate-900 border ${rank ? 'border-slate-600/80 hover:border-amber-400' : 'border-slate-800'} flex flex-col items-center justify-center relative" title="${sk.name}: ${sk.desc}${rank ? (rank > 1 ? ` (Rank ${rank})` : '') : ` · learn at a trainer from Lv ${unlock}`}">
      ${iconHtml}<span class="text-[8px] sm:text-[9px] font-mono text-slate-300 mt-0.5">${gpLabels[i]}</span>${rank > 1 ? `<span class="absolute top-0 right-0.5 text-[8px] font-extrabold text-amber-300">${['', '', 'II', 'III', 'IV'][rank]}</span>` : ''}
      <div id="cdOv_${i}" class="cd-overlay" style="height: 0%"></div>
      <span id="cdTxt_${i}" class="absolute inset-0 flex items-center justify-center text-xs font-mono font-extrabold text-amber-300 drop-shadow hidden"></span>${lockHtml}</button>`;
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
  const key = state.party.map(m => m.id + m.name + memberLevel(m)).join() + '|' + state.selectedAllyId;
  if (key === partyFramesKey) return;
  partyFramesKey = key;
  document.getElementById('partyFrames').innerHTML = state.party.map(m => {
    const def = CLASS_DEFS[m.cls], isCtrl = m.id === state.controlledId, isSel = m.id === state.selectedAllyId;
    return `<div onclick="state.selectedAllyId='${m.id}'" class="hud-panel rounded-xl px-2 py-1.5 cursor-pointer transition ${isCtrl ? 'border-amber-400/90' : isSel ? 'border-emerald-400' : ''}">
      <div class="flex items-center justify-between text-[11px] font-bold mb-1"><span class="truncate" style="color:${def.color}">${isCtrl ? '★ ' : ''}${m.name}</span><span class="pf-lv text-[10px] text-slate-400 shrink-0 ml-1">${def.name.slice(0, 3)} ${memberLevel(m)}</span></div>
      <div class="w-full h-2.5 bg-slate-900 rounded overflow-hidden mb-1"><div id="pfHp_${m.id}" class="h-full bg-emerald-500 transition-all duration-75" style="width:0%"></div></div>
      <div class="w-full h-1.5 bg-slate-900 rounded overflow-hidden"><div id="pfRes_${m.id}" class="h-full transition-all duration-75" style="width:0%; background:${def.resColor}"></div></div></div>`;
  }).join('');
  state.party.forEach(m => { delete _el['pfHp_' + m.id]; delete _el['pfRes_' + m.id]; });
}
// WoW-style difficulty colours for enemy levels
function conColor(lv) { const d = lv - state.level; return d >= 5 ? '#ef4444' : d >= 3 ? '#f97316' : d >= -2 ? '#facc15' : d >= -5 ? '#4ade80' : '#9ca3af'; }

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
    const cc = conColor(tgt.level), tn = $id('targetName'); if (tn._cc !== cc) { tn._cc = cc; tn.style.color = cc; $id('targetLevel').style.color = cc; }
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
  setTxt('hearthCdTxt', state.hearth.cd > 0 ? fmtTime(state.hearth.cd) : 'Home');
  if (state.potionCd > 0) { setH('potionCdOv', (state.potionCd / 15) * 100); setTxt('potionCdTxt', Math.ceil(state.potionCd)); setHidden('potionCdTxt', false); }
  else { setH('potionCdOv', 0); setHidden('potionCdTxt', true); }

  CLASS_DEFS[player.cls].skills.forEach((sk, i) => {
    const cd = player.cooldowns[i];
    if (!document.getElementById('cdOv_' + i)) return;
    if (cd > 0) { setH('cdOv_' + i, Math.min(100, (cd / ((player.cdMax && player.cdMax[i]) || sk.cd)) * 100)); setTxt('cdTxt_' + i, cd.toFixed(1)); setHidden('cdTxt_' + i, false); }
    else { setH('cdOv_' + i, 0); setHidden('cdTxt_' + i, true); }
  });

  const xpPct = state.level >= 20 ? 100 : Math.min(100, (state.xp / state.xpToNext) * 100);
  setW('xpBar', xpPct);
  const rb = $id('restedBar'), rp = state.level >= 20 ? 0 : Math.min(100 - xpPct, (state.rested / state.xpToNext) * 100), rk = xpPct.toFixed(1) + '|' + rp.toFixed(1);
  if (rb._k !== rk) { rb._k = rk; rb.style.left = xpPct + '%'; rb.style.width = rp + '%'; }
  setTxt('xpText', state.level >= 20 ? 'Level 20 (MAX)' : `Level ${state.level} — ${state.xp} / ${state.xpToNext} XP${state.rested > 0 ? ' · 💤 Rested' : ''}`);
}

function openModal(id) {
  closeModals();
  document.getElementById(id).classList.remove('hidden');
  if (!MODAL_ELS) MODAL_ELS = MODAL_IDS.map(m => document.getElementById(m));
  if (id === 'bagModal') renderBagModal();
  if (id === 'partyModal') renderPartyModal();
  if (id === 'innModal') renderInnModal();
  if (id === 'optionsModal') renderOptionsModal();
  if (id === 'trainerModal') { state.respecArmed = false; renderTrainerModal(); }
  if (id === 'talentModal') renderTalentModal();
  if (id === 'assetsModal') renderAssetGrid();
  if (id === 'questLogModal') renderQuestLogModal();
  if (id === 'zoneMapModal') renderZoneMapModal();
}

function closeModals(clearQuestCtx = true) {
  MODAL_IDS.forEach(id => document.getElementById(id).classList.add('hidden'));
  if (padFocus) { padFocus.classList.remove('nav-focus'); padFocus = null; }
  state.dismissArmed = null;
  if (clearQuestCtx) state.activeQuestModalCtx = null;
  state.resetArmed = false; AssetManager.clearArmed = false;
  const rb = document.getElementById('resetSaveBtn'); if (rb) rb.textContent = 'Reset Save';
  const cb = document.getElementById('clearAssetsBtn'); if (cb) cb.textContent = 'Clear All Custom Art';
}

const SLOT_ICON = { weapon: '🗡️', armor: '🛡️', boots: '🥾', ring: '💍', junk: '🦴' };
const inTown = () => state.mapId === 'ironhearth' || state.mapId === 'hearthgate' || (state.mapId === 'whispering_woods' && dist(getPlayer(), WW_CAMPFIRE) < 420);
function refreshBagBadge() {
  const n = state.bag.filter(it => (upgradeDelta(it) || 0) > 0).length;
  ['bagBadge', 'menuBadge'].forEach(id => { const el = document.getElementById(id); if (el) { el.textContent = '▲' + n; el.classList.toggle('hidden', n === 0); } });
}
function deltaBadge(it, p) {
  if (it.slot === 'junk') return `<span class="text-[10px] text-slate-400">🪙 ${sellValue(it)}g</span>`;
  if (!canEquip(it, p.cls)) return `<span class="px-1.5 rounded bg-slate-800 text-rose-300 text-[10px] font-bold">✕ Can't use</span>`;
  const d = upgradeDelta(it);
  if (d > 0) return `<span class="px-1.5 rounded bg-emerald-900/80 text-emerald-300 border border-emerald-500/50 text-[10px] font-extrabold">▲ +${d} UPGRADE</span>`;
  if (d < 0) return `<span class="px-1.5 rounded bg-rose-950/80 text-rose-300 text-[10px] font-bold">▼ ${d}</span>`;
  return `<span class="px-1.5 rounded bg-slate-800 text-slate-300 text-[10px] font-bold">= Same</span>`;
}
function setBagFilter(f) { state.bagFilter = f; renderBagModal(); }
function renderBagModal() {
  const p = getPlayer(), s = getMemberStats(p), def = CLASS_DEFS[p.cls], town = inTown();
  document.getElementById('bagGold').textContent = state.gold; document.getElementById('bagPotions').textContent = state.potions;
  document.getElementById('bagHerb').textContent = state.materials.herb; document.getElementById('bagOre').textContent = state.materials.ore;
  document.getElementById('bagDust').textContent = state.dust; document.getElementById('bagTokens').textContent = state.tokens;
  const slotRow = (key, label) => {
    const it = p.equipment[key];
    return `<div class="flex items-center justify-between gap-2 px-2 py-1 rounded-lg bg-slate-950/60 border border-slate-800 text-[11px]">
      <span class="truncate">${SLOT_ICON[key]} <span class="${it ? 'rarity-' + it.rarity : 'text-slate-500'}">${it ? it.name : label}</span></span>
      <span class="font-mono text-slate-400 shrink-0">${it ? `${it.power ? '+' + it.power + ' Pwr ' : ''}${it.hp ? '+' + it.hp + ' HP' : ''}` : ''}</span></div>`;
  };
  document.getElementById('equippedGrid').innerHTML = `<div class="bg-slate-900/80 border border-slate-700/70 rounded-xl p-2.5 space-y-1">
    <div class="flex items-center justify-between text-xs font-bold"><span style="color:${def.color}">${p.name} · ${def.name}</span>
      <span class="text-slate-300 font-mono">${s.maxHp} HP · ${Math.round(s.power)} Power · wears ${ARMOR_TYPE[p.cls]}</span></div>
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-1">${slotRow('weapon', 'No weapon')}${slotRow('armor', 'No chest')}${slotRow('boots', 'No boots')}${slotRow('ring', 'No ring')}</div></div>`;
  const f = state.bagFilter || 'all';
  ['all', 'usable', 'junk'].forEach(k => { const b = document.getElementById('bagTab_' + k); if (b) b.className = 'px-2.5 py-1 rounded-lg text-[11px] font-bold ' + (k === f ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-300'); });
  document.getElementById('sellJunkBtn').classList.toggle('hidden', !town);
  document.getElementById('bagTownNote').textContent = town ? '🪙 Vendor nearby: you can sell here.' : 'Sell gear and junk in a town (Ironhearth or Ranger’s Rest).';
  const score = it => it.slot === 'junk' ? -1e6 : canEquip(it, p.cls) ? 1e5 + (upgradeDelta(it) || 0) * 10 + RARITY_ORDER[it.rarity] : RARITY_ORDER[it.rarity] * 10 + (it.level || 0);
  const list = state.bag.filter(it => f === 'all' || (f === 'junk' ? it.slot === 'junk' : canEquip(it, p.cls))).sort((a, b) => score(b) - score(a));
  document.getElementById('bagCount').textContent = state.bag.length;
  const bl = document.getElementById('bagList');
  if (!list.length) { bl.innerHTML = `<div class="col-span-full text-center text-xs text-slate-500 py-6">${state.bag.length ? 'Nothing in this filter.' : 'Backpack is empty.'}</div>`; return; }
  bl.innerHTML = list.map(item => {
    const usable = canEquip(item, p.cls), d = upgradeDelta(item);
    return `<div class="bg-slate-900/80 border rounded-xl p-2.5 text-xs flex flex-col justify-between gap-1.5 rarity-${item.rarity} ${d > 0 ? 'upgrade-glow' : ''} ${!usable && item.slot !== 'junk' ? 'opacity-70' : ''}">
      <div><div class="flex items-start justify-between gap-1"><span class="font-bold">${SLOT_ICON[item.slot] || '•'} ${item.name}</span>${deltaBadge(item, p)}</div>
        <div class="text-[10px] mt-0.5 ${usable || item.slot === 'junk' ? 'text-slate-400' : 'text-rose-300'}">${itemTypeLabel(item)}</div>
        ${item.slot !== 'junk' ? `<div class="text-[11px] text-slate-200 mt-0.5">${item.power ? `+${item.power} Power ` : ''}${item.hp ? `+${item.hp} HP` : ''} · iLvl ${item.level}</div>` : ''}</div>
      <div class="flex flex-wrap gap-1">
        ${usable ? `<button onclick="equipItem('${item.uid}')" class="text-[10px] bg-emerald-800 hover:bg-emerald-700 text-white px-2.5 py-1 rounded font-bold">Equip</button>` : ''}
        ${town ? `<button onclick="sellItem('${item.uid}')" class="text-[10px] bg-amber-900/80 hover:bg-amber-800 text-amber-100 px-2 py-1 rounded border border-amber-600/50">Sell ${sellValue(item)}g</button>` : ''}
        ${item.slot !== 'junk' ? `<button onclick="salvageItem('${item.uid}')" class="text-[10px] bg-purple-950/80 hover:bg-purple-900 text-purple-200 px-2 py-1 rounded border border-purple-600/50 ml-auto">✨ Salvage</button>` : ''}</div></div>`;
  }).join('');
}
function equipItem(uid) {
  const idx = state.bag.findIndex(i => i.uid === uid); if (idx === -1) return;
  const item = state.bag[idx], m = getPlayer();
  if (!canEquip(item, m.cls)) { showToast(`✕ ${CLASS_DEFS[m.cls].name}s can't use ${item.type || 'that'}.`); return; }
  const old = m.equipment[item.slot];
  m.equipment[item.slot] = item; state.bag.splice(idx, 1); if (old) state.bag.push(old);
  updateQuestProgress('equip', 'any');
  recalcPartyMaxStats(false); refreshBagBadge(); renderBagModal(); saveGame(false);
}
function sellItem(uid) {
  if (!inTown()) { showToast('Find a vendor in town to sell.'); return; }
  const idx = state.bag.findIndex(i => i.uid === uid); if (idx === -1) return;
  const v = sellValue(state.bag[idx]); state.gold += v; state.bag.splice(idx, 1);
  showToast(`🪙 Sold for ${v}g`); refreshBagBadge(); renderBagModal(); saveGame(false);
}
function sellAllJunk() {
  if (!inTown()) return;
  let total = 0, n = 0;
  state.bag = state.bag.filter(it => { if (it.slot === 'junk') { total += sellValue(it); n++; return false; } return true; });
  if (n) { state.gold += total; showToast(`🪙 Sold ${n} junk item${n > 1 ? 's' : ''} for ${total}g`); renderBagModal(); saveGame(false); }
}
function salvageItem(uid) {
  const idx = state.bag.findIndex(i => i.uid === uid); if (idx === -1) return;
  const item = state.bag[idx], dustGain = item.rarity === 'epic' ? 12 : item.rarity === 'rare' ? 6 : item.rarity === 'uncommon' ? 3 : 1;
  state.dust += dustGain; state.bag.splice(idx, 1); showToast(`✨ Salvaged for +${dustGain} Arcane Dust`); refreshBagBadge(); renderBagModal(); saveGame(false);
}
function salvageAllCommon() {
  let count = 0; state.bag = state.bag.filter(i => { if (i.rarity === 'common' && (upgradeDelta(i) || 0) <= 0) { count++; return false; } return true; });
  if (count > 0) { state.dust += count; showToast(`✨ Salvaged ${count} common items`); renderBagModal(); saveGame(false); }
}

// ==================== PORTRAITS ====================
function randomLook() { return { skin: rnd(SKIN_TONES), hair: rnd(HAIR_COLORS), accent: Math.random() < 0.3 ? null : rnd(ACCENTS).hue }; }
function portraitHtml(cls, look, size = 44) { return `<canvas class="pixel-art rounded-lg bg-slate-950 border border-slate-700 shrink-0" width="${size}" height="${size}" data-pcls="${cls}" data-plook='${JSON.stringify(look || null)}' style="width:${size}px;height:${size}px"></canvas>`; }
function paintPortraits(root) {
  root.querySelectorAll('canvas[data-pcls]').forEach(cv => {
    const cls = cv.dataset.pcls, look = JSON.parse(cv.dataset.plook || 'null'), base = AssetManager.get('sprite_' + cls);
    const c = cv.getContext('2d'); c.imageSmoothingEnabled = false; c.clearRect(0, 0, cv.width, cv.height);
    if (!base) { c.fillStyle = CLASS_DEFS[cls].color; c.fillRect(cv.width * 0.3, cv.height * 0.2, cv.width * 0.4, cv.height * 0.6); return; }
    const img = look ? lookSprite(base, cls, look) : base, fw = (img.naturalWidth || img.width) / 2, fh = img.naturalHeight || img.height;
    c.drawImage(img, 0, 0, fw, fh, 0, 0, cv.width, cv.height);
  });
}

// ==================== PARTY MODAL ====================
function renderPartyModal() {
  const share = Math.round(partyShare() * 100);
  document.getElementById('partySummary').innerHTML = `Party <b>${state.party.length}/${MAX_PARTY}</b> · Hired cut <b class="text-amber-300">${share}%</b> of gold &amp; loot · Hire at <b>The Banked Ember</b> (Ironhearth) or <b>Ranger’s Rest Lodge</b>.`;
  document.getElementById('partyClassCards').innerHTML = state.party.map(m => {
    const def = CLASS_DEFS[m.cls], st = getMemberStats(m), t = TIERS[m.tier], isMain = m.id === 'main', armed = state.dismissArmed === m.id;
    return `<div class="bg-slate-900/80 border ${isMain ? 'border-amber-400' : 'border-slate-700'} rounded-xl p-2.5 flex gap-2.5 items-center">
      ${portraitHtml(m.cls, m.look, 48)}
      <div class="min-w-0 flex-1">
        <div class="flex items-center gap-1.5"><span class="font-extrabold text-sm truncate" style="color:${def.color}">${m.name}</span>${isMain ? '<span class="text-[10px] text-amber-300 font-bold">YOU</span>' : `<span class="text-[10px] font-bold" style="color:${t ? t.color : '#94a3b8'}">${t ? t.name : ''}</span>`}</div>
        <div class="text-[11px] text-slate-400">Lv ${memberLevel(m)} ${isMain ? '' : specName(m) + ' '}${def.name} · ${def.role} · ${st.maxHp} HP · ${Math.round(st.power)} Pwr</div>
        ${isMain ? '' : `<div class="text-[10px] text-slate-400">${m.share ? `Takes <b class="text-amber-300">${Math.round(m.share * 100)}%</b> of gold &amp; loot · earned ${m.earned || 0}g` : m.isAlt ? 'Your own character · no cut' : 'Loyal companion · no cut'}</div>`}
      </div>
      ${isMain ? '' : `<button onclick="dismissMember('${m.id}')" class="text-[11px] px-2.5 py-1.5 rounded-lg font-bold ${armed ? 'bg-rose-600 text-white' : 'bg-slate-800 text-rose-300 border border-rose-700/50'}">${armed ? 'Confirm' : 'Dismiss'}</button>`}
    </div>`;
  }).join('') + (state.party.length === 1 ? `<div class="text-xs text-slate-400 text-center py-2">You're adventuring solo. Visit an inn to hire a party.</div>` : '');
  paintPortraits(document.getElementById('partyClassCards'));
  document.getElementById('optAutoInterrupt').checked = state.aiOptions.autoInterrupt;
  document.getElementById('optAutoTaunt').checked = state.aiOptions.autoTaunt;
  document.getElementById('optAggressiveDps').checked = state.aiOptions.aggressiveDps;
}
function dismissMember(id) {
  if (state.dismissArmed !== id) { state.dismissArmed = id; renderPartyModal(); return; }
  const m = state.party.find(p => p.id === id); if (!m || m.id === 'main') return;
  state.party = state.party.filter(p => p.id !== id); state.dismissArmed = null;
  if (state.selectedAllyId === id) state.selectedAllyId = null;
  partyFramesKey = '';
  showToast(`👋 ${m.name} leaves the party${m.isAlt ? '' : ' and heads back to the inn'}.`);
  saveGame(false); renderPartyModal();
}

// ==================== INNS: HIRE ADVENTURERS ====================
function rollTier() { let r = Math.random() * 100; for (const k of ['green', 'seasoned', 'veteran', 'elite']) { r -= TIERS[k].weight; if (r <= 0) return k; } return 'green'; }
function makeCandidate() {
  const tier = rollTier(), cls = rnd(['vanguard', 'arcanist', 'mender']);
  return { id: 'h_' + Math.random().toString(36).slice(2, 8), cls, tier, spec: rnd(TREES[cls]).id, name: rnd(HIRE_NAMES) + (tier === 'elite' || Math.random() < 0.25 ? ' ' + rnd(HIRE_EPITHETS) : ''),
    look: randomLook(), level: Math.max(1, Math.min(20, state.level + TIERS[tier].lvOff)),
    hpMul: +(0.88 + Math.random() * 0.27).toFixed(2), powMul: +(0.88 + Math.random() * 0.27).toFixed(2) };
}
function innPool(innId, force = false) {
  let pool = state.inns[innId];
  if (force || !pool || state.playTime - pool.t > 600 || pool.lv !== state.level) {
    pool = state.inns[innId] = { t: state.playTime, lv: state.level, list: Array.from({ length: 6 }, makeCandidate) };
    // make sure every role is on offer
    ['vanguard', 'arcanist', 'mender'].forEach((c, i) => { if (!pool.list.some(x => x.cls === c)) { pool.list[i].cls = c; pool.list[i].spec = rnd(TREES[c]).id; } });
  }
  pool.list.forEach(c => { if (!treeOf(c.cls, c.spec)) c.spec = defaultSpec(c.cls); });
  return pool;
}
function openInn(innId) {
  state.currentInn = innId;
  showTip('hearth');
  if (state.hearth.bind !== innId) { state.hearth.bind = innId; showToast(`🏠 Hearthstone bound to ${INNS[innId].name}.`); saveGame(false); }
  openModal('innModal');
}
function knackLabel(c) { const h = c.hpMul, p = c.powMul; return h > 1.07 && p > 1.07 ? 'Gifted' : h > 1.07 ? 'Sturdy' : p > 1.07 ? 'Hard-hitting' : h < 0.95 && p < 0.95 ? 'Rusty' : 'Steady'; }
function renderInnModal() {
  const inn = INNS[state.currentInn] || INNS.ironhearth, pool = innPool(inn.id), full = state.party.length >= MAX_PARTY;
  document.getElementById('innTitle').textContent = `🍺 ${inn.name}`;
  const cards = pool.list.map(c => {
    const def = CLASS_DEFS[c.cls], t = TIERS[c.tier], st = getMemberStats(createMember(c.cls, 0, 0, { id: 'x', spec: c.spec, tier: c.tier, level: c.level, hpMul: c.hpMul, powMul: c.powMul }));
    const fee = state.freeHire ? 0 : t.fee, poor = state.gold < fee, why = full ? 'Party full' : poor ? `Need ${fee}g` : '';
    return `<div class="bg-slate-900/80 border rounded-xl p-2.5 flex gap-2.5" style="border-color:${t.color}55">
      ${portraitHtml(c.cls, c.look, 52)}
      <div class="min-w-0 flex-1 space-y-0.5">
        <div class="flex items-center justify-between gap-1"><span class="font-extrabold text-sm truncate" style="color:${def.color}">${c.name}</span><span class="text-[10px] font-extrabold shrink-0" style="color:${t.color}">${t.name}</span></div>
        <div class="text-[11px] text-slate-300">Lv ${c.level} ${treeOf(c.cls, c.spec) ? treeOf(c.cls, c.spec).name + ' ' : ''}${def.name} · ${def.role} · <i class="text-slate-400">${knackLabel(c)}</i></div>
        <div class="text-[11px] text-slate-400 font-mono">${st.maxHp} HP · ${Math.round(st.power)} Pwr</div>
        <div class="flex items-center justify-between gap-1 pt-1">
          <span class="text-[10px] text-slate-300">Fee <b class="text-amber-300">${state.freeHire ? 'FREE' : t.fee + 'g'}</b> · cut <b class="text-amber-300">${Math.round(t.share * 100)}%</b></span>
          <button onclick="hireCandidate('${c.id}')" ${why ? 'disabled' : ''} class="text-[11px] px-3 py-1 rounded-lg font-extrabold ${why ? 'bg-slate-800 text-slate-500' : 'bg-amber-500 hover:bg-amber-400 text-slate-950'}">${why || 'Hire'}</button>
        </div></div></div>`;
  }).join('');
  const alts = Profile.chars().filter(c => !state.character || c.id !== state.character.id);
  const altHtml = alts.length ? alts.map(a => {
    const inParty = state.party.some(m => m.altId === a.id), def = CLASS_DEFS[a.classId];
    return `<div class="bg-slate-900/80 border border-amber-500/30 rounded-xl p-2 flex items-center gap-2">${portraitHtml(a.classId, a.look, 40)}
      <div class="flex-1 min-w-0"><div class="font-bold text-sm truncate" style="color:${def.color}">${a.name}</div><div class="text-[11px] text-slate-400">Lv ${a.level || 1} ${def.name} · free, no cut</div></div>
      <button onclick="inviteAlt('${a.id}')" ${inParty || full ? 'disabled' : ''} class="text-[11px] px-3 py-1 rounded-lg font-extrabold ${inParty || full ? 'bg-slate-800 text-slate-500' : 'bg-emerald-600 hover:bg-emerald-500 text-white'}">${inParty ? 'In party' : full ? 'Party full' : 'Invite'}</button></div>`;
  }).join('') : '<div class="text-[11px] text-slate-500">Make more characters on this account and they’ll drink here too.</div>';
  const mins = Math.max(0, Math.ceil((600 - (state.playTime - pool.t)) / 60));
  document.getElementById('innBody').innerHTML = `
    <div class="flex flex-wrap items-center justify-between gap-2 text-xs bg-slate-900/70 border border-slate-700/70 rounded-xl px-3 py-2">
      <span>🪙 <b class="text-amber-300">${state.gold}g</b> · Party <b>${state.party.length}/${MAX_PARTY}</b> · Hired cut <b class="text-amber-300">${Math.round(partyShare() * 100)}%</b> · 🏠 Hearthstone bound here</span>
      <span class="flex gap-1.5"><button onclick="openModal('partyModal')" class="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-200 font-bold">Manage Party</button>
      <button onclick="buyRound()" ${state.gold < 5 ? 'disabled' : ''} class="px-2.5 py-1 rounded-lg bg-amber-900/80 text-amber-100 font-bold border border-amber-600/50">🍺 Buy a Round (5g): new faces</button></span>
    </div>
    <div class="text-[11px] text-slate-400 italic">“${inn.keeper}: ${state.party.length === 1 ? 'Travelling alone? Lamplight Road eats the lonely. Pick a crew.' : 'Your lot looks thirsty. Pay ’em fair and they’ll stand by you.'}” · New adventurers drift in every ~${mins || 10} min.</div>
    <div><h3 class="text-xs font-bold uppercase tracking-wider text-amber-300 mb-1.5">Adventurers for Hire</h3><div class="grid grid-cols-1 sm:grid-cols-2 gap-2">${cards}</div></div>
    <div><h3 class="text-xs font-bold uppercase tracking-wider text-amber-300 mb-1.5">Your Characters</h3><div class="grid grid-cols-1 sm:grid-cols-2 gap-2">${altHtml}</div></div>
    <div class="text-[10px] text-slate-500">Fee is paid once when hired. The cut comes out of every gold reward, and each item drop has that % chance of being claimed as their pay. Hirelings bring their own gear and level up with you.</div>`;
  paintPortraits(document.getElementById('innBody'));
}
function hireCandidate(cid) {
  const pool = innPool(state.currentInn), c = pool.list.find(x => x.id === cid); if (!c) return;
  const t = TIERS[c.tier];
  if (state.party.length >= MAX_PARTY) { showToast('Your party is full (5). Dismiss someone first.'); return; }
  const fee = state.freeHire ? 0 : t.fee;
  if (state.gold < fee) { showToast(`Not enough gold: ${c.name} wants ${fee}g up front.`); return; }
  state.gold -= fee; state.freeHire = false; updateQuestProgress('hire', 'any'); pool.list = pool.list.filter(x => x !== c);
  const inn = INNS[state.currentInn], p = getPlayer();
  const m = createMember(c.cls, p.x + 30, p.y + 20, { id: c.id, spec: c.spec || defaultSpec(c.cls), name: c.name, look: c.look, tier: c.tier, level: c.level, hpMul: c.hpMul, powMul: c.powMul, share: t.share });
  m.maxHp = getMemberStats(m).maxHp; m.hp = m.maxHp; state.party.push(m); partyFramesKey = '';
  showToast(`🤝 ${c.name} (${t.name} ${CLASS_DEFS[c.cls].name}) joins your party!`);
  saveGame(false); renderInnModal();
}
function inviteAlt(altId) {
  const a = Profile.getChar(altId); if (!a || state.party.some(m => m.altId === altId)) return;
  if (state.party.length >= MAX_PARTY) { showToast('Your party is full (5).'); return; }
  const data = Profile.readSave(altId);
  const eq = data ? (data.v === 2 ? data.main && data.main.equipment : ((data.party || []).find(x => x.id === a.classId) || {}).equipment) : null;
  const p = getPlayer();
  const m = createMember(a.classId, p.x - 30, p.y + 20, { id: 'alt_' + altId, spec: defaultSpec(a.classId), name: a.name, look: a.look, tier: 'alt', level: a.level || 1, isAlt: true, altId,
    equipment: { weapon: null, armor: null, boots: null, ring: null, ...(eq || {}) } });
  m.maxHp = getMemberStats(m).maxHp; m.hp = m.maxHp; state.party.push(m); partyFramesKey = '';
  updateQuestProgress('hire', 'any');
  showToast(`🤝 ${a.name} joins you from the common room.`); saveGame(false); renderInnModal();
}
function buyRound() {
  if (state.gold < 5) return;
  state.gold -= 5; innPool(state.currentInn, true); showToast('🍺 You buy a round. Word spreads, and new faces wander in.'); renderInnModal();
}

// ==================== TUTORIAL TIPS (one-time, input-aware) ====================
let lastInput = ('ontouchstart' in window) ? 'touch' : 'kb';
window.addEventListener('keydown', () => { lastInput = 'kb'; }, true);
window.addEventListener('pointerdown', e => { lastInput = e.pointerType === 'touch' ? 'touch' : (lastInput === 'pad' ? 'pad' : 'kb'); }, true);
const TIPS = {
  welcome: { t: 'Welcome to Hearthgate', kb: 'Move with WASD or the arrow keys. Walk up to Yardmaster Corra (the yellow ! on the platform) and press E to talk.',
    pad: 'Move with the left stick. Walk up to Yardmaster Corra (the yellow ! on the platform) and press A to talk.',
    touch: 'Drag the joystick (bottom-left) to move. Walk up to Yardmaster Corra (the yellow !) and tap the prompt to talk.' },
  target: { t: 'Targeting & auto-attack', kb: 'Press Tab (or click an enemy) to target it. You auto-attack your target whenever you’re in range.',
    pad: 'Press R1 to target the nearest enemy. You auto-attack your target whenever you’re in range.',
    touch: 'Tap an enemy (or TGT) to target it. You auto-attack your target whenever you’re in range.' },
  abilities: { t: 'Your hotbar', kb: 'Keys 1–6 fire your abilities. 🔒 slots unlock with levels and are learned from trainers.',
    pad: 'A, B, X, Y, L1 and L2 fire your abilities (A talks instead when someone is next to you). 🔒 slots are learned from trainers.',
    touch: 'Tap the hotbar buttons to fire abilities. 🔒 slots unlock with levels and are learned from trainers.' },
  trainer: { t: 'Trainers', all: 'A green ✚ over a trainer means they can teach you something. Talk to them to learn new abilities and stronger ranks for a little gold.' },
  cast: { t: 'Yellow cast bars', kb: 'A yellow bar over an enemy means it can be interrupted. Press 5 (your interrupt) before it finishes.',
    pad: 'A yellow bar over an enemy means it can be interrupted. Press L1 (your interrupt) before it finishes.',
    touch: 'A yellow bar over an enemy means it can be interrupted. Tap your 5th hotbar button before it finishes.' },
  interrupt: { t: 'Interrupt it!', kb: 'The saboteur is casting. Press 5 now!', pad: 'The saboteur is casting. Press L1 now!', touch: 'The saboteur is casting. Tap your 5th hotbar button now!' },
  bag: { t: 'Gear upgrades', kb: 'Press B for your bag. ▲ UPGRADE items beat what you’re wearing: press Equip.',
    pad: 'Press Start for the menu, choose Bag, then Equip the ▲ UPGRADE item (D-pad moves, A selects, B closes).',
    touch: 'Tap 🎒 Bag (or ☰ → Bag). ▲ UPGRADE items beat what you’re wearing: tap Equip.' },
  gather: { t: 'Gathering', kb: 'Walk up to a glowing node and press E to gather it.', pad: 'Walk up to a glowing node and press A to gather it.', touch: 'Walk up to a glowing node and tap the prompt to gather it.' },
  hearth: { t: 'Inns & your Hearthstone', kb: 'Visiting an inn binds your Hearthstone. Press H anywhere to return here (5 min cooldown).',
    pad: 'Visiting an inn binds your Hearthstone. Press Select anywhere to return here (5 min cooldown).',
    touch: 'Visiting an inn binds your Hearthstone. Tap 🏠 anywhere to return here (5 min cooldown).' },
  map: { t: 'Finding your way', kb: 'Press M for the zone map. Follow the yard road west through the gate.', pad: 'Press Start → Map for the zone map. Follow the yard road west through the gate.',
    touch: 'Tap the minimap for the zone map. Follow the yard road west through the gate.' },
  talents: { t: 'Talents unlocked', kb: 'You earn a talent point every level from now on. Press N to spend it.', pad: 'You earn a talent point every level from now on. Start → Talents to spend it.',
    touch: 'You earn a talent point every level from now on. Tap ✨ Talents to spend it.' },
  done: { t: 'You’re ready', all: 'Marshal Thorne will send you down Lamplight Road. Tips can be switched off in Options.' }
};
let tipTimer = 0;
function showTip(key) {
  if (settings.tips === false || !TIPS[key] || (settings.tipsSeen || {})[key]) return;
  (settings.tipsSeen = settings.tipsSeen || {})[key] = 1; saveSettings();
  const tip = TIPS[key], body = tip.all || tip[lastInput] || tip.kb;
  const box = document.getElementById('tipBox'); if (!box) return;
  document.getElementById('tipTitle').textContent = tip.t; document.getElementById('tipBody').textContent = body;
  box.classList.remove('hidden'); clearTimeout(tipTimer); tipTimer = setTimeout(hideTip, 12000);
}
function hideTip() { const b = document.getElementById('tipBox'); if (b) b.classList.add('hidden'); }
function setTipsEnabled(on) { settings.tips = !!on; saveSettings(); renderOptionsModal(); }
function resetTips() { settings.tipsSeen = {}; settings.tips = true; saveSettings(); showToast('💡 Tips will show again.'); renderOptionsModal(); }

// ==================== TRAINER ====================
function openTrainer(npcId) { state.currentTrainer = npcId; openModal('trainerModal'); }
const respecCost = () => Math.min(200, 10 * Math.pow(2, state.respecs || 0));
function renderTrainerModal() {
  const p = getPlayer(), def = CLASS_DEFS[p.cls], npc = QUEST_GIVERS.find(n => n.id === state.currentTrainer) || QUEST_GIVERS.find(n => n.id === 'kova');
  document.getElementById('trainerTitle').textContent = `📘 ${npc.name}`;
  const rows = def.skills.map((sk, i) => {
    const have = state.known[i] || 0, unlock = SKILL_UNLOCK[p.cls][i], next = trainable().find(t => t.slot === i);
    const nextRankLv = have ? RANK_LEVELS[have - 1] : unlock;
    const status = next
      ? `<button onclick="learnSkill(${i})" ${state.gold < next.cost ? 'disabled' : ''} class="text-[11px] px-3 py-1.5 rounded-lg font-extrabold shrink-0 ${state.gold < next.cost ? 'bg-slate-800 text-slate-500' : 'bg-amber-500 hover:bg-amber-400 text-slate-950'}">${next.rank === 1 ? 'Learn' : 'Rank ' + ['', '', 'II', 'III', 'IV'][next.rank]} · ${next.cost}g</button>`
      : have ? `<span class="text-[11px] font-bold text-emerald-300 shrink-0">✓ ${have > 1 ? 'Rank ' + ['', '', 'II', 'III', 'IV'][have] : 'Known'}${nextRankLv ? `<span class="block text-[10px] text-slate-500 font-normal">next rank Lv ${nextRankLv}</span>` : ''}</span>`
      : `<span class="text-[11px] font-bold text-slate-500 shrink-0">🔒 Lv ${unlock}</span>`;
    return `<div class="flex items-center gap-2.5 bg-slate-900/80 border ${next ? 'border-amber-500/50' : 'border-slate-700/70'} rounded-xl px-2.5 py-2">
      <span class="text-xl w-8 text-center">${sk.icon}</span>
      <div class="flex-1 min-w-0"><div class="font-bold text-sm text-slate-100">${sk.name} <span class="text-[10px] font-mono text-slate-400">[${['1/A', '2/B', '3/X', '4/Y', '5/L1', '6/L2'][i]}]</span></div><div class="text-[11px] text-slate-400">${sk.desc}</div></div>${status}</div>`;
  }).join('');
  const free = talentPointsFree(), spent = spentPoints(state.talents);
  document.getElementById('trainerBody').innerHTML = `
    <div class="text-[11px] text-slate-400 italic">“${npc.idleLine}”</div>
    <div class="flex items-center justify-between text-xs bg-slate-900/70 border border-slate-700/70 rounded-xl px-3 py-2"><span>🪙 <b class="text-amber-300">${state.gold}g</b> · ${def.name} Lv ${state.level}</span><span class="text-slate-400">Ranks II/III/IV at Lv 12/16/20</span></div>
    <div class="space-y-1.5">${rows}</div>
    <div class="flex flex-wrap items-center justify-between gap-2 bg-slate-900/70 border border-violet-500/30 rounded-xl px-3 py-2 text-xs">
      <span>✨ Talents: <b class="text-violet-300">${free}</b> unspent · ${spent} spent</span>
      <span class="flex gap-1.5"><button onclick="openModal('talentModal')" class="px-2.5 py-1 rounded-lg bg-violet-700 hover:bg-violet-600 text-white font-bold">Open Talents</button>
      <button onclick="resetTalents()" ${!spent || state.gold < respecCost() ? 'disabled' : ''} class="px-2.5 py-1 rounded-lg font-bold ${!spent || state.gold < respecCost() ? 'bg-slate-800 text-slate-500' : 'bg-rose-900/80 text-rose-200 border border-rose-600/50'}">${state.respecArmed ? 'Confirm reset' : `Reset Talents · ${respecCost()}g`}</button></span>
    </div>`;
}
function learnSkill(i) {
  const t = trainable().find(x => x.slot === i); if (!t) return;
  if (state.gold < t.cost) { showToast(`Not enough gold (${t.cost}g).`); return; }
  state.gold -= t.cost; state.known[i] = t.rank; updateQuestProgress('learn', 'any');
  const sk = CLASS_DEFS[getPlayer().cls].skills[i];
  showToast(t.rank === 1 ? `📘 Learned ${sk.name}!` : `📘 ${sk.name} is now Rank ${['', '', 'II', 'III', 'IV'][t.rank]}.`);
  spawnParticles(getPlayer().x, getPlayer().y, '#fbbf24', 16);
  buildHotbar(); questVersion++; saveGame(false); renderTrainerModal();
}
function resetTalents() {
  const cost = respecCost(); if (!spentPoints(state.talents) || state.gold < cost) return;
  if (!state.respecArmed) { state.respecArmed = true; renderTrainerModal(); return; }
  state.respecArmed = false; state.gold -= cost; state.respecs = (state.respecs || 0) + 1; state.talents = {}; talentVer++;
  recalcPartyMaxStats(false); refreshTalentBadge(); questVersion++; saveGame(false);
  showToast(`✨ Talents reset (${cost}g). Your points are ready to spend again.`); renderTrainerModal();
}

// ==================== TALENTS ====================
function refreshTalentBadge() {
  const n = state.party.length ? talentPointsFree() : 0;
  ['talentBadge', 'menuTalentBadge'].forEach(id => { const el = document.getElementById(id); if (el) { el.textContent = n; el.classList.toggle('hidden', n <= 0); } });
}
function selectTalent(id) { state.talentSel = id; renderTalentModal(); }
function learnTalent(id) {
  const p = getPlayer(), why = canLearn(p.cls, state.talents, id, talentPointsAt(state.level));
  if (why) { showToast(why); return; }
  state.talents[id] = (state.talents[id] || 0) + 1; talentVer++;
  recalcPartyMaxStats(false); refreshTalentBadge(); questVersion++; saveGame(false);
  const f = findTalent(p.cls, id); spawnText(p.x, p.y - 40, `✨ ${f.t.name} ${state.talents[id]}/${f.t.ranks}`, '#c4b5fd', 13);
  renderTalentModal();
}
function renderTalentModal() {
  const p = getPlayer(), trees = TREES[p.cls], total = talentPointsAt(state.level), free = talentPointsFree();
  document.getElementById('talentHeader').innerHTML = `<b class="text-violet-300">${free}</b> point${free === 1 ? '' : 's'} to spend · ${spentPoints(state.talents)} spent · ${state.level < 5 ? 'first point at Lv 5' : '1 point per level'} · reset at a trainer`;
  document.getElementById('talentTrees').innerHTML = trees.map(tr => {
    const inTree = pointsInTree(p.cls, state.talents, tr.id);
    const tiers = [0, 1, 2, 3].map(tier => {
      const nodes = tr.talents.filter(t => t.tier === tier).map(t => {
        const r = state.talents[t.id] || 0, locked = inTree < TIER_REQ[t.tier], sel = state.talentSel === t.id, maxed = r >= t.ranks;
        const can = !canLearn(p.cls, state.talents, t.id, total);
        return `<button onclick="selectTalent('${t.id}')" class="talent-node ${sel ? 'sel' : ''} ${locked ? 'locked' : ''} ${maxed ? 'maxed' : r ? 'partial' : ''} ${can ? 'can' : ''}" style="--tc:${tr.color}" title="${t.name}">
          <span class="text-lg leading-none">${t.icon}</span><span class="text-[9px] font-mono font-bold">${r}/${t.ranks}</span></button>`;
      }).join('');
      return `<div class="flex justify-center gap-2">${nodes}</div>${tier < 3 ? `<div class="text-center text-[9px] text-slate-500 leading-none">${TIER_REQ[tier + 1]} pts</div>` : ''}`;
    }).join('');
    return `<div class="bg-slate-900/80 border rounded-xl p-2 space-y-1.5" style="border-color:${tr.color}55">
      <div class="flex items-center justify-between"><b class="text-sm" style="color:${tr.color}">${tr.name}</b><span class="text-[10px] text-slate-400">${tr.role} · ${inTree} pts</span></div>${tiers}</div>`;
  }).join('');
  const sel = state.talentSel && findTalent(p.cls, state.talentSel);
  const det = document.getElementById('talentDetail');
  if (!sel) { det.innerHTML = `<div class="text-xs text-slate-400">Select a talent to see what it does. Deeper rows unlock as you put points into that tree; each tree ends in a capstone.</div>`; return; }
  const r = state.talents[sel.t.id] || 0, why = canLearn(p.cls, state.talents, sel.t.id, total);
  det.innerHTML = `<div class="flex items-start gap-3"><span class="text-2xl">${sel.t.icon}</span>
    <div class="flex-1 min-w-0"><div class="font-extrabold text-sm" style="color:${sel.tree.color}">${sel.t.name} <span class="text-slate-400 font-mono text-xs">${r}/${sel.t.ranks}</span></div>
    <div class="text-xs text-slate-200">${sel.t.desc}</div><div class="text-[10px] text-slate-500">${sel.tree.name} · row ${sel.t.tier + 1}${TIER_REQ[sel.t.tier] ? ` · needs ${TIER_REQ[sel.t.tier]} points in ${sel.tree.name}` : ''}</div></div>
    <button onclick="learnTalent('${sel.t.id}')" ${why ? 'disabled' : ''} class="px-3 py-2 rounded-lg text-xs font-extrabold shrink-0 ${why ? 'bg-slate-800 text-slate-500' : 'bg-violet-600 hover:bg-violet-500 text-white'}">${why || 'Learn (1 pt)'}</button></div>`;
}

// ==================== OPTIONS ====================
function xpRateHint(r) { const mins = Math.round(75 / r); return `${r.toFixed(2)}× · about ${mins >= 90 ? (mins / 60).toFixed(1) + ' h' : mins + ' min'} to Lv 10${r === 1 ? ' (designed pace)' : ''}`; }
function setMusicVol(v) {
  settings.musicVol = Math.max(0, Math.min(1, Number(v))); settings.musicMuted = settings.musicVol === 0; saveSettings();
  Music.setVolume(settings.musicVol); Music.setMuted(settings.musicMuted);
  document.getElementById('musicVolLabel').textContent = settings.musicVol === 0 ? 'Off' : Math.round(settings.musicVol * 100) + '%';
}
function renderOptionsModal() {
  const tb = document.getElementById('tipsToggle'); if (tb) tb.textContent = settings.tips === false ? '💡 Tips: Off' : '💡 Tips: On';
  document.getElementById('musicVolSlider').value = settings.musicMuted ? 0 : settings.musicVol;
  document.getElementById('musicVolLabel').textContent = settings.musicMuted || !settings.musicVol ? 'Off' : Math.round(settings.musicVol * 100) + '%';
  const sl = document.getElementById('xpRateSlider'); sl.value = settings.xpRate;
  document.getElementById('xpRateLabel').textContent = xpRateHint(settings.xpRate);
  applyHudMode();
}
function setXpRate(v) {
  settings.xpRate = Math.max(0.25, Math.min(2, Math.round(Number(v) * 20) / 20)); saveSettings();
  document.getElementById('xpRateSlider').value = settings.xpRate;
  document.getElementById('xpRateLabel').textContent = xpRateHint(settings.xpRate);
}
const nudgeXpRate = d => setXpRate(settings.xpRate + d);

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
{ const cm = navigator.userAgent.match(/Chrome\/(\d+)/); const el = document.getElementById('uaInfo'); if (el) el.textContent = 'WebView: Chrome ' + (cm ? cm[1] : '?') + ' · v0.9.0'; }
AssetManager.init();
initTitle({ assets: AssetManager, classDefs: CLASS_DEFS, version: 'v0.9.0', settings, onMute: m => { settings.musicMuted = m; saveSettings(); }, onStart: meta => beginCharacter(meta) });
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
Object.assign(window, { Profile, settings, dealDamage, openNpc, handleQuestModalConfirm, gatherNode, HG_INN_DOOR, getNpcQuestStatus, triggerInteract, getActiveInteract: () => activeInteract, showTip, hideTip, setTipsEnabled, resetTips, startTutorial, innPool, getMemberStats, learnSkill, resetTalents, selectTalent, learnTalent, openTrainer, trainable, talentPointsFree, questXp, WORLD_OBJECTS, useWorldObject, objectUsable, QUEST_DEFS, getXpForLevel, setMusicVol, Music, isAnyModalOpen, memberLevel, moveEntity, updateQuestProgress, TIERS, INNS, hirelings, openInn, hireCandidate, inviteAlt, dismissMember, buyRound, setBagFilter, sellItem, sellAllJunk, setXpRate, nudgeXpRate, useHearthstone, generateLoot, upgradeDelta, canEquip, blockedAt, earnGold, lootDrop, partyShare, beginCharacter, returnToTitle, showTitle, MAPS, canvas, cycleHudMode, AssetManager, QUEST_GIVERS, acceptQuest, buildHotbar, closeModals, equipItem, fastTravelWayshrine, gainXp, getMapEnemies, getPlayer, getTargetEnemy, handleClearAllAssets, handleResetSave, initNewGame, openModal, render, renderQuestTracker, salvageAllCommon, salvageItem, saveGame, setAssetTab, state, tabTarget, toggleQuestTracker, toggleStance, toggleTouchControls, transitionToMap, triggerAssetUpload, triggerInteract, turnInQuest, update, updateAiOptions, useHealthPotion, useSkill });
