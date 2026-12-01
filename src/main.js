import './style.css';
import * as Profile from './profile.js';
import { initTitle, showTitle, isTitleOpen } from './title.js';
import * as Music from './music.js';
import * as Sfx from './sfx.js';
import * as Atmo from './atmo.js';
import * as Zone from './zone.js';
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
  { key: 'tile_vale_grass',    category: 'tiles',   label: 'Thornmere Grass',  path: './assets/tiles/vale_grass.png',   sizeHint: '16×16 (or 64×16)' },
  { key: 'tile_field',         category: 'tiles',   label: 'Crop Field',       path: './assets/tiles/field.png',        sizeHint: '16×16 (or 64×16)' },
  { key: 'tile_field_blight',  category: 'tiles',   label: 'Blighted Field',   path: './assets/tiles/field_blight.png', sizeHint: '16×16 (or 64×16)' },
  { key: 'tile_water',         category: 'tiles',   label: 'River Water',      path: './assets/tiles/water.png',        sizeHint: '16×16 (or 64×16)' },
  { key: 'tile_bridge',        category: 'tiles',   label: 'Bridge Planks',    path: './assets/tiles/bridge.png',       sizeHint: '16×16 (or 32×16)' },
  { key: 'tile_blight',        category: 'tiles',   label: 'Seep Sludge',      path: './assets/tiles/blight.png',       sizeHint: '16×16 (or 64×16)' },
  { key: 'tile_portal',        category: 'tiles',   label: 'Portal Tile',    path: './assets/tiles/portal.png',        sizeHint: '32×32' },

  { key: 'sprite_vanguard', category: 'sprites', label: 'Vanguard (Tank)',   path: './assets/sprites/vanguard.png', sizeHint: '32×32 or 64×32' },
  { key: 'sprite_arcanist', category: 'sprites', label: 'Arcanist (DPS)',    path: './assets/sprites/arcanist.png', sizeHint: '32×32 or 64×32' },
  { key: 'sprite_mender',   category: 'sprites', label: 'Mender (Healer)',   path: './assets/sprites/mender.png',   sizeHint: '32×32 or 64×32' },
  { key: 'sprite_ranger',   category: 'sprites', label: 'Ranger (DPS)',      path: './assets/sprites/ranger.png',   sizeHint: '72×24 (idle, walk, attack)' },
  { key: 'sprite_con',      category: 'sprites', label: 'Con (DPS)',         path: './assets/sprites/con_thief.png', sizeHint: '72×24 (idle, walk, attack)' },
  { key: 'sprite_pet_hound', category: 'sprites', label: 'Ranger Pet: Hound', path: './assets/sprites/pet_hound.png', sizeHint: '48×24' },
  { key: 'sprite_pet_hawk',  category: 'sprites', label: 'Ranger Pet: Hawk',  path: './assets/sprites/pet_hawk.png',  sizeHint: '48×24' },
  { key: 'sprite_pet_lynx',  category: 'sprites', label: 'Ranger Pet: Lynx',  path: './assets/sprites/pet_lynx.png',  sizeHint: '48×24' },
  { key: 'npc_vess',        category: 'npcs',    label: 'Vess (Con trainer)', path: './assets/npcs/vess.png',      sizeHint: '48×24' },
  { key: 'sprite_wolf',     category: 'sprites', label: 'Forest Wolf',       path: './assets/sprites/wolf.png',     sizeHint: '32×32 or 64×32' },
  { key: 'sprite_boar',     category: 'sprites', label: 'Forest Boar',       path: './assets/sprites/boar.png',     sizeHint: '32×32 or 64×32' },
  { key: 'sprite_surveyor', category: 'sprites', label: 'Meridian Surveyor', path: './assets/sprites/surveyor.png', sizeHint: '32×32 or 64×32' },
  { key: 'sprite_slagborn', category: 'sprites', label: 'Slagborn Miner',    path: './assets/sprites/slagborn.png', sizeHint: '32×32 or 64×32' },
  { key: 'sprite_boar_ash', category: 'sprites', label: 'Bramble Boar (recolour)', path: './assets/sprites/variants/boar_ash.png', sizeHint: '48×24' },
  { key: 'sprite_rat',   category: 'sprites', label: 'Yard Rat',            path: './assets/sprites/rat.png',   sizeHint: '48×24' },
  { key: 'sprite_dummy', category: 'sprites', label: 'Training Dummy',      path: './assets/sprites/dummy.png', sizeHint: '48×24' },
  { key: 'sprite_wolf_briar', category: 'sprites', label: 'Briar Wolf',         path: './assets/sprites/variants/wolf_briar.png', sizeHint: '48×24' },
  { key: 'sprite_boar_mire',  category: 'sprites', label: 'Seep-Mire Boar',     path: './assets/sprites/variants/boar_mire.png',  sizeHint: '48×24' },
  { key: 'sprite_thornling',  category: 'sprites', label: 'Thornling',          path: './assets/sprites/thornling.png', sizeHint: '48×24' },
  { key: 'sprite_warden',     category: 'sprites', label: 'Meridian Line Warden', path: './assets/sprites/warden.png',  sizeHint: '48×24' },
  { key: 'sprite_hollow',     category: 'sprites', label: 'Hollowforged Laborer', path: './assets/sprites/hollow.png',  sizeHint: '48×24' },
  { key: 'sprite_plaugist',   category: 'sprites', label: 'Plaugist Scavenger', path: './assets/sprites/plaugist.png',  sizeHint: '48×24' },
  { key: 'sprite_silt',       category: 'sprites', label: 'Mother Silt (Rare)', path: './assets/sprites/silt.png',      sizeHint: '56×28' },
  { key: 'sprite_sorrel',     category: 'sprites', label: 'Line-Captain Sorrel (Rare)', path: './assets/sprites/sorrel.png', sizeHint: '56×28' },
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
  { key: 'npc_reeve',  category: 'npcs', label: 'Reeve Maddock',     path: './assets/npcs/reeve.png', sizeHint: '48×24' },
  { key: 'npc_pell',   category: 'npcs', label: 'Pell Ashby',        path: './assets/npcs/pell.png',  sizeHint: '48×24' },
  { key: 'npc_dunn',   category: 'npcs', label: 'Forgemaster Dunn',  path: './assets/npcs/dunn.png',  sizeHint: '48×24' },
  { key: 'npc_ansel',  category: 'npcs', label: 'Shrinekeeper Ansel', path: './assets/npcs/ansel.png', sizeHint: '48×24' },
  { key: 'npc_osk',    category: 'npcs', label: 'Signalman Osk',     path: './assets/npcs/osk.png',   sizeHint: '48×24' },
  { key: 'npc_sesh',   category: 'npcs', label: 'Sesh-Ri (Hajat)',   path: './assets/npcs/sesh.png',  sizeHint: '48×24' },
  { key: 'npc_brask',  category: 'npcs', label: 'Sergeant Brask (Trainer)', path: './assets/npcs/brask.png', sizeHint: '48×24' },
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
  { key: 'prop_pylon',     category: 'props', label: 'Meridian Pylon',      path: './assets/props/pylon.png',     sizeHint: '18×46' },
  { key: 'prop_barn',      category: 'props', label: 'Bramblewick Barn',    path: './assets/props/barn.png',      sizeHint: '64×46' },
  { key: 'prop_vale_inn',  category: 'props', label: 'The Millrace Inn',    path: './assets/props/vale_inn.png',  sizeHint: '76×50' },
  // v0.19 Thornmere Crossing rebuild (scripts/art/gen_crossing.py)
  { key: 'prop_tv_hall',     category: 'props', label: "Reeve's Hall",          path: './assets/props/tv_hall.png',      sizeHint: '80×58' },
  { key: 'prop_tv_workshop', category: 'props', label: "Iselle's Lampworks",    path: './assets/props/tv_workshop.png',  sizeHint: '58×46' },
  { key: 'prop_tv_cottage',  category: 'props', label: "Hedgewife's Cottage",   path: './assets/props/tv_cottage.png',   sizeHint: '50×42' },
  { key: 'prop_tv_wagon',    category: 'props', label: 'Caravan Wagon',         path: './assets/props/tv_wagon.png',     sizeHint: '46×32' },
  { key: 'prop_tv_wagon_b',  category: 'props', label: 'Caravan Wagon (red)',   path: './assets/props/tv_wagon_b.png',   sizeHint: '46×32' },
  { key: 'prop_tv_crates',   category: 'props', label: 'Caravan Crates',        path: './assets/props/tv_crates.png',    sizeHint: '24×18' },
  { key: 'prop_tv_herbbed',  category: 'props', label: 'Herb Bed',              path: './assets/props/tv_herbbed.png',   sizeHint: '30×14' },
  { key: 'prop_tv_herbbed_b',category: 'props', label: 'Herb Bed (2)',          path: './assets/props/tv_herbbed_b.png', sizeHint: '30×14' },
  { key: 'prop_tv_rack',     category: 'props', label: 'Weapon Rack',           path: './assets/props/tv_rack.png',      sizeHint: '24×24' },
  { key: 'prop_tv_dummy',    category: 'props', label: 'Straw Dummy',           path: './assets/props/tv_dummy.png',     sizeHint: '16×26' },
  { key: 'prop_tv_stones',   category: 'props', label: 'Cut Stone',             path: './assets/props/tv_stones.png',    sizeHint: '30×18' },
  { key: 'prop_tv_forge',    category: 'props', label: 'Field Forge',           path: './assets/props/tv_forge.png',     sizeHint: '30×30' },
  { key: 'prop_tv_lamprack', category: 'props', label: 'Lamp Rack',             path: './assets/props/tv_lamprack.png',  sizeHint: '22×26' },
  { key: 'prop_depot',     category: 'props', label: 'Millward Depot',      path: './assets/props/depot.png',     sizeHint: '128×68' },
  { key: 'prop_drums',     category: 'props', label: 'Cell Drums',          path: './assets/props/drums.png',     sizeHint: '22×18' },
  { key: 'prop_thorns',    category: 'props', label: 'Bramble Thorns',      path: './assets/props/thorns.png',    sizeHint: '26×16' },
  { key: 'prop_rubble',    category: 'props', label: 'Rockslide',           path: './assets/props/rubble.png',    sizeHint: '56×30' },
  { key: 'prop_hay',       category: 'props', label: 'Hay Bale',            path: './assets/props/hay.png',       sizeHint: '18×14' },
  { key: 'prop_meterbox',  category: 'props', label: 'Meridian Lock-Box',   path: './assets/props/meterbox.png',  sizeHint: '14×20' },
  // v0.12 Millward Depot (dungeon)
  { key: 'tile_depot_floor', category: 'tiles', label: 'Depot Brick Floor',   path: './assets/tiles/depot_floor.png', sizeHint: '16×16 (or 64×16)' },
  { key: 'tile_coal_floor',  category: 'tiles', label: 'Coal Bunker Floor',   path: './assets/tiles/coal_floor.png',  sizeHint: '16×16 (or 64×16)' },
  { key: 'tile_grate',       category: 'tiles', label: 'Meridian Grating',    path: './assets/tiles/grate.png',       sizeHint: '16×16 (or 64×16)' },
  { key: 'tile_depot_wall',  category: 'tiles', label: 'Depot Brick Wall',    path: './assets/tiles/depot_wall.png',  sizeHint: '16×16 (or 64×16)' },
  { key: 'tile_gate_bars',   category: 'tiles', label: 'Sealed Door Bars',    path: './assets/tiles/gate_bars.png',   sizeHint: '16×16' },
  { key: 'prop_chute',       category: 'props', label: 'Coal Chute',          path: './assets/props/chute.png',       sizeHint: '32×40' },
  { key: 'prop_console',     category: 'props', label: 'Dungeon Console',     path: './assets/props/console.png',     sizeHint: '26×28' },
  { key: 'prop_coalpile',    category: 'props', label: 'Coal Pile',           path: './assets/props/coalpile.png',    sizeHint: '28×16' },
  { key: 'prop_engine',      category: 'props', label: 'Parked Engine',       path: './assets/props/engine.png',      sizeHint: '96×44' },
  { key: 'prop_cellrack',    category: 'props', label: 'Draw-Cell Rack',      path: './assets/props/cellrack.png',    sizeHint: '28×36' },
  { key: 'prop_cellrack_spent', category: 'props', label: 'Draw-Cell Rack (emptied)', path: './assets/props/cellrack_spent.png', sizeHint: '28×36' },
  { key: 'prop_coil',        category: 'props', label: 'Arc Coil',            path: './assets/props/coil.png',        sizeHint: '18×42' },
  { key: 'prop_rig',         category: 'props', label: 'The Draw Engine',     path: './assets/props/rig.png',         sizeHint: '120×62' },
  { key: 'prop_cage',        category: 'props', label: 'Cell-Locked Cage',    path: './assets/props/cage.png',        sizeHint: '24×30' },
  { key: 'prop_cage_open',   category: 'props', label: 'Cage (opened)',       path: './assets/props/cage_open.png',   sizeHint: '24×30' },
  // v0.16 Underground: Slagborn Hollow mine + Grimfang's Den cave
  { key: 'tile_mine_floor',   category: 'tiles', label: 'Mine Floor',        path: './assets/tiles/mine_floor.png',   sizeHint: '16×16 (or 64×16)' },
  { key: 'tile_mine_wall',    category: 'tiles', label: 'Mine Wall (timbered)', path: './assets/tiles/mine_wall.png', sizeHint: '16×16 (or 64×16)' },
  { key: 'tile_slag_channel', category: 'tiles', label: 'Slag Channel',      path: './assets/tiles/slag_channel.png', sizeHint: '16×16 (or 64×16)' },
  { key: 'tile_cave_floor',   category: 'tiles', label: 'Cave Floor',        path: './assets/tiles/cave_floor.png',   sizeHint: '16×16 (or 64×16)' },
  { key: 'tile_cave_moss',    category: 'tiles', label: 'Mossy Cave Floor',  path: './assets/tiles/cave_moss.png',    sizeHint: '16×16 (or 64×16)' },
  { key: 'tile_cave_wall',    category: 'tiles', label: 'Cave Wall',         path: './assets/tiles/cave_wall.png',    sizeHint: '16×16 (or 64×16)' },
  { key: 'prop_timber',     category: 'props', label: 'Mine Timber Frame',   path: './assets/props/timber.png',     sizeHint: '34×40' },
  { key: 'tile_inn_floor',    category: 'tiles', label: 'Inn Floorboards',   path: './assets/tiles/inn_floor.png',    sizeHint: '16×16 (or 64×16)' },
  { key: 'tile_inn_wall',     category: 'tiles', label: 'Inn Wall',          path: './assets/tiles/inn_wall.png',     sizeHint: '16×16 (or 64×16)' },
  { key: 'prop_inn_bar',      category: 'props', label: 'Inn Bar Counter',   path: './assets/props/inn_bar.png',      sizeHint: '192×26' },
  { key: 'prop_inn_backbar',  category: 'props', label: 'Inn Back Bar',      path: './assets/props/inn_backbar.png',  sizeHint: '176×24' },
  { key: 'prop_inn_fireplace', category: 'props', label: 'Inn Fireplace (2 frames)', path: './assets/props/inn_fireplace.png', sizeHint: '112×40' },
  { key: 'prop_inn_stairs',   category: 'props', label: 'Inn Stairs',        path: './assets/props/inn_stairs.png',   sizeHint: '64×52' },
  { key: 'prop_inn_table1',   category: 'props', label: 'Inn Table 1',       path: './assets/props/inn_table1.png',   sizeHint: '40×24' },
  { key: 'prop_inn_table2',   category: 'props', label: 'Inn Table 2',       path: './assets/props/inn_table2.png',   sizeHint: '40×24' },
  { key: 'prop_inn_table3',   category: 'props', label: 'Inn Table 3',       path: './assets/props/inn_table3.png',   sizeHint: '40×24' },
  { key: 'prop_inn_stool',    category: 'props', label: 'Inn Stool',         path: './assets/props/inn_stool.png',    sizeHint: '10×10' },
  { key: 'prop_inn_rug',      category: 'props', label: 'Inn Rug',           path: './assets/props/inn_rug.png',      sizeHint: '64×30' },
  { key: 'prop_inn_barrel',   category: 'props', label: 'Inn Barrel',        path: './assets/props/inn_barrel.png',   sizeHint: '14×18' },
  { key: 'npc_barkeep',       category: 'npcs',  label: 'Barkeep (inns)',    path: './assets/npcs/barkeep.png',       sizeHint: '48×24' },
  { key: 'npc_patron_a',      category: 'npcs',  label: 'Inn Patron (miner)', path: './assets/npcs/patron_a.png',     sizeHint: '48×24' },
  { key: 'npc_patron_b',      category: 'npcs',  label: 'Inn Patron (farmhand)', path: './assets/npcs/patron_b.png',  sizeHint: '48×24' },
  { key: 'npc_patron_c',      category: 'npcs',  label: 'Inn Patron (traveller)', path: './assets/npcs/patron_c.png', sizeHint: '48×24' },
  { key: 'tile_shaft_floor',  category: 'tiles', label: 'Shaft Nine Floor',  path: './assets/tiles/shaft_floor.png',  sizeHint: '16×16 (or 64×16)' },
  { key: 'tile_shaft_wall',   category: 'tiles', label: 'Shaft Nine Wall',   path: './assets/tiles/shaft_wall.png',   sizeHint: '16×16 (or 64×16)' },
  { key: 'tile_silver_floor', category: 'tiles', label: 'Deep Silver Floor', path: './assets/tiles/silver_floor.png', sizeHint: '16×16 (or 64×16)' },
  { key: 'tile_shaft_water',  category: 'tiles', label: 'Shaft Floodwater',  path: './assets/tiles/shaft_water.png',  sizeHint: '16×16 (or 64×16)' },
  { key: 'prop_liftplat',     category: 'props', label: 'Cage Lift',         path: './assets/props/liftplat.png',     sizeHint: '40×46' },
  { key: 'prop_shackle',      category: 'props', label: 'Shackle Post',      path: './assets/props/shackle.png',      sizeHint: '14×26' },
  { key: 'prop_ropecoil',     category: 'props', label: 'Rope Coil',         path: './assets/props/ropecoil.png',     sizeHint: '20×12' },
  { key: 'prop_halcrate',     category: 'props', label: 'Halcyon Crate',     path: './assets/props/halcrate.png',     sizeHint: '22×18' },
  { key: 'prop_halcrate_b',   category: 'props', label: 'Halcyon Crate (banded)', path: './assets/props/halcrate_b.png', sizeHint: '22×18' },
  { key: 'prop_strongbox',    category: 'props', label: 'Paymaster’s Strongbox', path: './assets/props/strongbox.png', sizeHint: '24×20' },
  { key: 'prop_strongbox_open', category: 'props', label: 'Strongbox (open)', path: './assets/props/strongbox_open.png', sizeHint: '24×20' },
  { key: 'sprite_snwarden',   category: 'sprites', label: 'Deepvein Shaft-Warden', path: './assets/sprites/snwarden.png', sizeHint: '48×24' },
  { key: 'sprite_driller',    category: 'sprites', label: 'Hollowforged Driller', path: './assets/sprites/driller.png',  sizeHint: '48×24' },
  { key: 'sprite_rifleman',   category: 'sprites', label: 'Halcyon Rifleman',  path: './assets/sprites/rifleman.png',   sizeHint: '48×24' },
  { key: 'sprite_crawler',    category: 'sprites', label: 'Silver Crawler',    path: './assets/sprites/crawler.png',    sizeHint: '48×24' },
  { key: 'sprite_paymaster',  category: 'sprites', label: 'Paymaster’s Guard', path: './assets/sprites/paymaster.png',  sizeHint: '48×24' },
  { key: 'sprite_miner0',     category: 'sprites', label: 'Shaft Nine Miner 1', path: './assets/sprites/miner0.png',    sizeHint: '48×24' },
  { key: 'sprite_miner1',     category: 'sprites', label: 'Shaft Nine Miner 2', path: './assets/sprites/miner1.png',    sizeHint: '48×24' },
  { key: 'sprite_miner2',     category: 'sprites', label: 'Shaft Nine Miner 3', path: './assets/sprites/miner2.png',    sizeHint: '48×24' },
  { key: 'sprite_hagan',      category: 'sprites', label: 'Rope-Boss Hagan',   path: './assets/sprites/hagan.png',      sizeHint: '64×32' },
  { key: 'sprite_aurel',      category: 'sprites', label: 'Factor Aurel',      path: './assets/sprites/aurel.png',      sizeHint: '64×32' },
  { key: 'sprite_auger',      category: 'sprites', label: 'The Silver Auger (2 wide frames)', path: './assets/sprites/auger.png', sizeHint: '128×48' },
  { key: 'prop_minerubble', category: 'props', label: 'Mine Rubble',         path: './assets/props/mine_rubble.png', sizeHint: '30×18' },
  { key: 'prop_minelamp',   category: 'props', label: 'Mine Lamp',           path: './assets/props/minelamp.png',   sizeHint: '10×24' },
  { key: 'prop_stalagmite', category: 'props', label: 'Stalagmites',         path: './assets/props/stalagmite.png', sizeHint: '18×26' },
  { key: 'prop_glowshroom', category: 'props', label: 'Fallow Glowshrooms',  path: './assets/props/glowshroom.png', sizeHint: '16×12' },
  { key: 'prop_bones',      category: 'props', label: 'Bones',               path: './assets/props/bones.png',      sizeHint: '22×10' },
  { key: 'prop_cavemouth',  category: 'props', label: "Grimfang's Den (cave mouth)", path: './assets/props/cavemouth.png', sizeHint: '160×84' },
  { key: 'prop_paychest',   category: 'props', label: 'Deepvein Paychest',   path: './assets/props/paychest.png',   sizeHint: '24×18' },
  { key: 'prop_paychest_open', category: 'props', label: 'Deepvein Paychest (open)', path: './assets/props/paychest_open.png', sizeHint: '24×18' },
  { key: 'sprite_slagdigger', category: 'sprites', label: 'Slagborn Digger',   path: './assets/sprites/slagdigger.png', sizeHint: '48×24' },
  { key: 'sprite_krell',      category: 'sprites', label: 'Shift-Boss Krell (Mini-boss)', path: './assets/sprites/krell.png', sizeHint: '64×32' },
  // v0.14 Anvil Reaches
  { key: 'tile_rock',     category: 'tiles', label: 'Mountain Rock',       path: './assets/tiles/rock.png',     sizeHint: '16×16 (or 64×16)' },
  { key: 'tile_scree',    category: 'tiles', label: 'Scree',               path: './assets/tiles/scree.png',    sizeHint: '16×16 (or 64×16)' },
  { key: 'tile_snow',     category: 'tiles', label: 'Snow',                path: './assets/tiles/snow.png',     sizeHint: '16×16 (or 64×16)' },
  { key: 'tile_slag',     category: 'tiles', label: 'Slag Crust',          path: './assets/tiles/slag.png',     sizeHint: '16×16 (or 64×16)' },
  { key: 'tile_haulroad', category: 'tiles', label: 'Ore Road',            path: './assets/tiles/haulroad.png', sizeHint: '16×16 (or 64×16)' },
  { key: 'tile_cliff',    category: 'tiles', label: 'Cliff Face',          path: './assets/tiles/cliff.png',    sizeHint: '16×16 (or 64×16)' },
  { key: 'tile_scrap',    category: 'tiles', label: 'Scrapfield Ground',   path: './assets/tiles/scrap.png',    sizeHint: '16×16 (or 64×16)' },
  { key: 'tile_bh_flag',  category: 'tiles', label: 'Brasshollow Flagstones', path: './assets/tiles/bh_flag.png', sizeHint: '16×16 (or 64×16)' },
  { key: 'prop_bh_inn',    category: 'props', label: 'The Paid-Up Pick (inn)', path: './assets/props/bh_inn.png',   sizeHint: '76×50' },
  { key: 'prop_bh_store',  category: 'props', label: 'Brasshollow Provisions', path: './assets/props/bh_store.png', sizeHint: '56×42' },
  { key: 'prop_bh_hall',   category: 'props', label: "Free Miners' Hall",      path: './assets/props/bh_hall.png',  sizeHint: '64×48' },
  { key: 'prop_bh_house_0', category: 'props', label: 'Brasshollow House',     path: './assets/props/bh_house_0.png', sizeHint: '48×40' },
  { key: 'prop_bh_house_1', category: 'props', label: 'Brasshollow House (2)', path: './assets/props/bh_house_1.png', sizeHint: '48×40' },
  { key: 'prop_st_office', category: 'props', label: 'Deepvein Debt Office',   path: './assets/props/st_office.png', sizeHint: '80×52' },
  { key: 'prop_st_bunk',   category: 'props', label: 'Company Bunkhouse',      path: './assets/props/st_bunk.png',   sizeHint: '60×36' },
  { key: 'prop_headframe', category: 'props', label: 'Mine Headframe',         path: './assets/props/headframe.png', sizeHint: '44×66' },
  { key: 'prop_headframe_sealed', category: 'props', label: 'Shaft Nine Headframe (sealed)', path: './assets/props/headframe_sealed.png', sizeHint: '44×66' },
  { key: 'prop_smelter',   category: 'props', label: 'Smelter Stack',          path: './assets/props/smelter.png',   sizeHint: '30×58' },
  { key: 'prop_orecart',   category: 'props', label: 'Ore Cart',               path: './assets/props/orecart.png',   sizeHint: '20×16' },
  { key: 'prop_orecart_empty', category: 'props', label: 'Ore Cart (dumped)',  path: './assets/props/orecart_empty.png', sizeHint: '20×16' },
  { key: 'prop_slagheap',  category: 'props', label: 'Slag Heap',              path: './assets/props/slagheap.png',  sizeHint: '40×18' },
  { key: 'prop_scrapheap', category: 'props', label: 'Golem Scrap Heap',       path: './assets/props/scrapheap.png', sizeHint: '36×22' },
  { key: 'prop_pine_s',    category: 'props', label: 'Pine (small)',           path: './assets/props/pine_small.png', sizeHint: '16×28' },
  { key: 'prop_pine_l',    category: 'props', label: 'Pine (large)',           path: './assets/props/pine_large.png', sizeHint: '22×38' },
  { key: 'prop_pine_snow', category: 'props', label: 'Pine (snowy)',           path: './assets/props/pine_snow.png',  sizeHint: '22×38' },
  { key: 'prop_boulder',   category: 'props', label: 'Boulder',                path: './assets/props/boulder.png',   sizeHint: '24×16' },
  { key: 'prop_lift',      category: 'props', label: 'Shaft Nine Cage Lift',   path: './assets/props/lift.png',      sizeHint: '30×34' },
  { key: 'prop_tallydesk', category: 'props', label: 'Tally Desk',             path: './assets/props/tallydesk.png', sizeHint: '22×18' },
  { key: 'prop_noticepost', category: 'props', label: 'Debt Notice Post',      path: './assets/props/noticepost.png', sizeHint: '14×24' },
  { key: 'prop_anvil',     category: 'props', label: 'Anvil',                  path: './assets/props/anvil.png',     sizeHint: '16×12' },
  { key: 'sprite_cragram',   category: 'sprites', label: 'Crag Ram',               path: './assets/sprites/cragram.png',   sizeHint: '48×24' },
  { key: 'sprite_foreguard', category: 'sprites', label: "Foremen's Guard",        path: './assets/sprites/foreguard.png', sizeHint: '48×24' },
  { key: 'sprite_sentry',    category: 'sprites', label: 'Shaft Nine Sentry',      path: './assets/sprites/sentry.png',    sizeHint: '48×24' },
  { key: 'sprite_tallyman',  category: 'sprites', label: 'Deepvein Tallyman',      path: './assets/sprites/tallyman.png',  sizeHint: '48×24' },
  { key: 'sprite_smelter',   category: 'sprites', label: 'Hollowforged Smelter',   path: './assets/sprites/smelter.png',   sizeHint: '48×24' },
  { key: 'sprite_slaghound', category: 'sprites', label: 'Slag Hound',             path: './assets/sprites/slaghound.png', sizeHint: '48×24' },
  { key: 'sprite_husk',      category: 'sprites', label: 'Firstforged Husk',       path: './assets/sprites/husk.png',      sizeHint: '48×24' },
  { key: 'sprite_stalker',   category: 'sprites', label: 'Greyspine Stalker',      path: './assets/sprites/stalker.png',   sizeHint: '48×24' },
  { key: 'sprite_crane',     category: 'sprites', label: 'Tallymaster Crane (Rare)', path: './assets/sprites/crane.png',   sizeHint: '56×28' },
  { key: 'sprite_scrapking', category: 'sprites', label: 'The Scrapheap King (Rare)', path: './assets/sprites/scrapking.png', sizeHint: '56×28' },
  { key: 'sprite_whitemane', category: 'sprites', label: 'Old Whitemane (Rare)',   path: './assets/sprites/whitemane.png', sizeHint: '56×28' },
  { key: 'npc_hild',   category: 'npcs', label: 'Forewoman Hild Torin', path: './assets/npcs/hild.png',   sizeHint: '48×24' },
  { key: 'npc_brin',   category: 'npcs', label: 'Brin Torin',           path: './assets/npcs/brin.png',   sizeHint: '48×24' },
  { key: 'npc_ketta',  category: 'npcs', label: 'Drillwarden Ketta (Trainer)', path: './assets/npcs/ketta.png', sizeHint: '48×24' },
  { key: 'npc_mott',   category: 'npcs', label: 'Quiet Mott',           path: './assets/npcs/mott.png',   sizeHint: '48×24' },
  { key: 'npc_slagg',  category: 'npcs', label: 'Slagg (Firstforged)',  path: './assets/npcs/slagg.png',  sizeHint: '48×24' },
  { key: 'npc_debtminer', category: 'npcs', label: 'Debt-Miner',        path: './assets/npcs/debtminer.png', sizeHint: '48×24' },
  { key: 'npc_abra',   category: 'npcs', label: 'Hedgewife Abra (Herbalism)', path: './assets/npcs/abra.png',   sizeHint: '48×24' },
  { key: 'npc_tobin',  category: 'npcs', label: 'Quarryman Tobin (Mining)',   path: './assets/npcs/tobin.png',  sizeHint: '48×24' },
  { key: 'npc_iselle', category: 'npcs', label: 'Lampwright Iselle (Essence)', path: './assets/npcs/iselle.png', sizeHint: '48×24' },
  { key: 'npc_venn',   category: 'npcs', label: 'Crag-Herbalist Venn (Herbalism)', path: './assets/npcs/venn.png', sizeHint: '48×24' },
  { key: 'npc_durra',  category: 'npcs', label: 'Seam-Boss Durra (Mining)',   path: './assets/npcs/durra.png',  sizeHint: '48×24' },
  { key: 'npc_maelis', category: 'npcs', label: 'Forge-Sister Maelis (Essence)', path: './assets/npcs/maelis.png', sizeHint: '48×24' },
  // v0.20 Ashen Quarry (scripts/art/gen_quarry.py)
  { key: 'tile_aq_ash', category: 'tiles', label: "Quarry Ash", path: './assets/tiles/aq_ash.png', sizeHint: '16×16 (or 64×16)' },
  { key: 'tile_aq_bench', category: 'tiles', label: "Quarry Bench", path: './assets/tiles/aq_bench.png', sizeHint: '16×16 (or 64×16)' },
  { key: 'tile_aq_floor', category: 'tiles', label: "Pit Floor", path: './assets/tiles/aq_floor.png', sizeHint: '16×16 (or 64×16)' },
  { key: 'tile_aq_wall', category: 'tiles', label: "Quarry Wall", path: './assets/tiles/aq_wall.png', sizeHint: '16×16 (or 64×16)' },
  { key: 'tile_aq_fort', category: 'tiles', label: "Ashwatch Yard", path: './assets/tiles/aq_fort.png', sizeHint: '16×16 (or 64×16)' },
  { key: 'tile_aq_palisade', category: 'tiles', label: "Palisade", path: './assets/tiles/aq_palisade.png', sizeHint: '16×16 (or 64×16)' },
  { key: 'prop_aq_inn', category: 'props', label: "The Picket (inn)", path: './assets/props/aq_inn.png', sizeHint: '78×52' },
  { key: 'prop_aq_store', category: 'props', label: "Ashwatch Quartermaster", path: './assets/props/aq_store.png', sizeHint: '58×44' },
  { key: 'prop_aq_command', category: 'props', label: "Command Post", path: './assets/props/aq_command.png', sizeHint: '62×50' },
  { key: 'prop_aq_assay', category: 'props', label: "The Assay House", path: './assets/props/aq_assay.png', sizeHint: '84×62' },
  { key: 'prop_aq_tower', category: 'props', label: "Watchtower", path: './assets/props/aq_tower.png', sizeHint: '30×58' },
  { key: 'prop_aq_tent', category: 'props', label: "Militia Tent", path: './assets/props/aq_tent.png', sizeHint: '36×26' },
  { key: 'prop_aq_tent_flag', category: 'props', label: "Militia Tent (flag)", path: './assets/props/aq_tent_flag.png', sizeHint: '36×26' },
  { key: 'prop_aq_htent', category: 'props', label: "Halcyon Tent", path: './assets/props/aq_htent.png', sizeHint: '40×30' },
  { key: 'prop_aq_lamptower', category: 'props', label: "Halcyon Lamp-Tower", path: './assets/props/aq_lamptower.png', sizeHint: '22×60' },
  { key: 'prop_aq_tripod', category: 'props', label: "Survey Tripod", path: './assets/props/aq_tripod.png', sizeHint: '20×26' },
  { key: 'prop_aq_charges', category: 'props', label: "Blasting Charges", path: './assets/props/aq_charges.png', sizeHint: '24×20' },
  { key: 'prop_aq_shed', category: 'props', label: "Blasting Shed", path: './assets/props/aq_shed.png', sizeHint: '36×30' },
  { key: 'prop_aq_cellheap', category: 'props', label: "Spent Cell Heap", path: './assets/props/aq_cellheap.png', sizeHint: '36×22' },
  { key: 'prop_aq_drillrig', category: 'props', label: "Drill Rig", path: './assets/props/aq_drillrig.png', sizeHint: '30×42' },
  { key: 'prop_aq_deadtree', category: 'props', label: "Dead Tree", path: './assets/props/aq_deadtree.png', sizeHint: '26×38' },
  { key: 'prop_aq_deadtree_b', category: 'props', label: "Dead Tree (2)", path: './assets/props/aq_deadtree_b.png', sizeHint: '26×38' },
  { key: 'sprite_aq_vulture', category: 'sprites', label: "Ash Vulture", path: './assets/sprites/aq_vulture.png', sizeHint: '48×24' },
  { key: 'sprite_aq_blaster', category: 'sprites', label: "Deepvein Blaster", path: './assets/sprites/aq_blaster.png', sizeHint: '48×24' },
  { key: 'sprite_aq_crusher', category: 'sprites', label: "Hollowforged Crusher", path: './assets/sprites/aq_crusher.png', sizeHint: '48×24' },
  { key: 'sprite_aq_surveyor', category: 'sprites', label: "Halcyon Surveyor", path: './assets/sprites/aq_surveyor.png', sizeHint: '48×24' },
  { key: 'sprite_aq_cwarden', category: 'sprites', label: "Compact Warden", path: './assets/sprites/aq_cwarden.png', sizeHint: '48×24' },
  { key: 'sprite_aq_ashlung', category: 'sprites', label: "Plaugist Ashlung", path: './assets/sprites/aq_ashlung.png', sizeHint: '48×24' },
  { key: 'sprite_aq_celleater', category: 'sprites', label: "Plaugist Cell-Eater", path: './assets/sprites/aq_celleater.png', sizeHint: '48×24' },
  { key: 'sprite_aq_ninefold', category: 'sprites', label: "Old Ninefold (Rare)", path: './assets/sprites/aq_ninefold.png', sizeHint: '56×28' },
  { key: 'sprite_aq_corvane_s', category: 'sprites', label: "Surveyor-Captain Corvane (Rare)", path: './assets/sprites/aq_corvane_s.png', sizeHint: '48×24' },
  { key: 'sprite_aq_motherash', category: 'sprites', label: "Mother Ash (Rare)", path: './assets/sprites/aq_motherash.png', sizeHint: '56×28' },
  { key: 'npc_aq_marr', category: 'npcs', label: "Captain Ysolde Marr", path: './assets/npcs/aq_marr.png', sizeHint: '48×24' },
  { key: 'npc_aq_kesh', category: 'npcs', label: "Kesh-Tamar", path: './assets/npcs/aq_kesh.png', sizeHint: '48×24' },
  { key: 'npc_aq_orrin', category: 'npcs', label: "Field-Medic Orrin (Herbalism)", path: './assets/npcs/aq_orrin.png', sizeHint: '48×24' },
  { key: 'npc_aq_gruda', category: 'npcs', label: "Sapper Gruda (Mining)", path: './assets/npcs/aq_gruda.png', sizeHint: '48×24' },
  { key: 'npc_aq_teo', category: 'npcs', label: "Lampwarden Teo (Essence)", path: './assets/npcs/aq_teo.png', sizeHint: '48×24' },
  { key: 'npc_aq_corik', category: 'npcs', label: "Blastman Corik", path: './assets/npcs/aq_corik.png', sizeHint: '48×24' },
  { key: 'npc_aq_wren', category: 'npcs', label: "Wren of the Ash", path: './assets/npcs/aq_wren.png', sizeHint: '48×24' },
  { key: 'prop_depot_chest', category: 'props', label: 'Meridian Strongbox',  path: './assets/props/depot_chest.png', sizeHint: '22×18' },
  { key: 'prop_depot_chest_open', category: 'props', label: 'Strongbox (opened)', path: './assets/props/depot_chest_open.png', sizeHint: '22×18' },
  { key: 'sprite_stoker',    category: 'sprites', label: 'Hollowforged Stoker', path: './assets/sprites/stoker.png',  sizeHint: '48×24' },
  { key: 'sprite_celltech',  category: 'sprites', label: 'Meridian Cell Tech',  path: './assets/sprites/celltech.png', sizeHint: '48×24' },
  { key: 'sprite_drawcell',  category: 'sprites', label: 'Ruptured Draw-Cell',  path: './assets/sprites/drawcell.png', sizeHint: '48×24' },
  { key: 'sprite_oldnine',   category: 'sprites', label: 'Old Nine (Boss)',     path: './assets/sprites/oldnine.png',  sizeHint: '72×36' },
  { key: 'sprite_ivet',      category: 'sprites', label: 'Cell-Matron Ivet (Boss)', path: './assets/sprites/ivet.png', sizeHint: '72×36' },
  { key: 'sprite_prest',     category: 'sprites', label: 'Chief Engineer Prest (Boss)', path: './assets/sprites/prest.png', sizeHint: '72×36' },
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
      { id: 'ww_grimfang',  name: "Grimfang's Den",   sub: 'Cave Mouth · Fallow-Tainted (Lv 4–5)', x1: 8*TILE, y1: 8*TILE, x2: 40*TILE, y2: 34*TILE },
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
  thornmere: {
    id: 'thornmere', name: 'Thornmere Vale', subtitle: 'Open Hearth Farmland (Lv 7–12)',
    cols: 120, rows: 84, w: 120 * TILE, h: 84 * TILE, dotColor: '#a3e635',
    subzones: [
      { id: 'tv_crossing', name: 'Thornmere Crossing', sub: "Reeve's Hall, Millrace Inn & Wayshrine", x1: 40 * TILE, y1: 10 * TILE, x2: 84 * TILE, y2: 37 * TILE },
      { id: 'tv_ridge',    name: 'Pylon Ridge',        sub: 'Meridian Grid Line (Lv 8–10)',           x1: 64 * TILE, y1: 0, x2: 120 * TILE, y2: 36 * TILE },
      { id: 'tv_yard',     name: 'Millward Yard',      sub: 'Seized Open Hearth Rail Depot (Lv 10–11)', x1: 84 * TILE, y1: 48 * TILE, x2: 120 * TILE, y2: 84 * TILE },
      { id: 'tv_seep',     name: 'Seep Holding',       sub: 'Meridian Fallow Dump (Lv 10–11)',        x1: 52 * TILE, y1: 52 * TILE, x2: 84 * TILE, y2: 84 * TILE },
      { id: 'tv_farms',    name: 'Bramblewick Farms',  sub: 'Blighted Fields (Lv 7–9)',               x1: 0, y1: 48 * TILE, x2: 50 * TILE, y2: 84 * TILE },
      { id: 'tv_millrace', name: 'The Mill-Race',      sub: 'Old Mill & River Banks (Lv 8–9)',        x1: 0, y1: 29 * TILE, x2: 50 * TILE, y2: 48 * TILE },
      { id: 'tv_meadow',   name: 'North Meadow',       sub: 'Sheep Pasture & Briar Wolves (Lv 6–7)',  x1: 0, y1: 0, x2: 47 * TILE, y2: 29 * TILE },
      { id: 'tv_road',     name: 'The Vale Road',      sub: 'Thornmere Vale',                          x1: 0, y1: 0, x2: 120 * TILE, y2: 84 * TILE }
    ]
  },
  slagborn_hollow: {
    id: 'slagborn_hollow', name: 'Slagborn Hollow', subtitle: 'Dungeon (Lv 6–8 · Hard 10–12)', dungeon: true,
    cols: 84, rows: 40, w: 84 * TILE, h: 40 * TILE, dotColor: '#f87171',
    subzones: [
      { id: 'sh_adit',     name: 'Entry Adit',          sub: 'Dungeon Console · Slagborn Hollow', x1: 0, y1: 0, x2: 17 * TILE, y2: 40 * TILE },
      { id: 'sh_cache',    name: 'Paymaster’s Cache',   sub: 'Deepvein Paychest',                 x1: 29 * TILE, y1: 32 * TILE, x2: 41 * TILE, y2: 40 * TILE },
      { id: 'sh_run',      name: 'The Cinder Run',      sub: 'Slag Gallery',                      x1: 17 * TILE, y1: 0, x2: 50 * TILE, y2: 40 * TILE },
      { id: 'sh_crossing', name: 'The Collapsed Crossing', sub: 'Shift-Boss Krell',               x1: 50 * TILE, y1: 0, x2: 66 * TILE, y2: 40 * TILE },
      { id: 'sh_boss',     name: 'Foreman’s Chamber',   sub: 'Foreman Varek · Deepvein Shift Nine Access', x1: 66 * TILE, y1: 0, x2: 84 * TILE, y2: 40 * TILE }
    ]
  },
  grimfang_den: {
    id: 'grimfang_den', name: "Grimfang's Den", subtitle: 'Fallow-Tainted Cave (Lv 4–5)', cave: true,
    cols: 60, rows: 40, w: 60 * TILE, h: 40 * TILE, dotColor: '#84cc16',
    subzones: [
      { id: 'gd_lair',    name: "Grimfang's Lair",   sub: 'Grimfang the Stalker (Lv 5 Elite)', x1: 41 * TILE, y1: 21 * TILE, x2: 60 * TILE, y2: 40 * TILE },
      { id: 'gd_spring',  name: 'The Tainted Spring', sub: 'Fallow-Touched Grotto',            x1: 14 * TILE, y1: 0, x2: 31 * TILE, y2: 8 * TILE },
      { id: 'gd_mouth',   name: 'Den Mouth',          sub: "Grimfang's Den",                    x1: 0, y1: 0, x2: 15 * TILE, y2: 11 * TILE },
      { id: 'gd_tunnels', name: 'The Fallow Tunnels', sub: "Grimfang's Den",                    x1: 0, y1: 0, x2: 60 * TILE, y2: 40 * TILE }
    ]
  },
  shaft_nine: {   // v0.18
    id: 'shaft_nine', name: 'Shaft Nine', subtitle: 'Dungeon (Lv 16–18 · Hard 20–22)', dungeon: true,
    cols: 96, rows: 52, w: 96 * TILE, h: 52 * TILE, dotColor: '#b8d4ff',
    subzones: [
      { id: 'sn_collar',  name: 'The Collar',        sub: 'Shaft Nine · Level One',          x1: 0, y1: 0, x2: 96 * TILE, y2: 17 * TILE },
      { id: 'sn_ledge',   name: 'The Rope Ledge',    sub: 'Rope-Boss Hagan',                 x1: 33 * TILE, y1: 17 * TILE, x2: 55 * TILE, y2: 35 * TILE },
      { id: 'sn_gallery', name: 'The Galleries',     sub: 'Shaft Nine · Level Two',          x1: 0, y1: 17 * TILE, x2: 96 * TILE, y2: 35 * TILE },
      { id: 'sn_cut',     name: 'The Prisoners’ Cut', sub: 'Six men, chained to the vein',   x1: 39 * TILE, y1: 35 * TILE, x2: 59 * TILE, y2: 52 * TILE },
      { id: 'sn_auger',   name: 'The Auger Chamber', sub: 'Factor Aurel of Halcyon',         x1: 63 * TILE, y1: 35 * TILE, x2: 96 * TILE, y2: 52 * TILE },
      { id: 'sn_ninth',   name: 'The Ninth Level',   sub: 'Deep silver · Shaft Nine',        x1: 0, y1: 35 * TILE, x2: 96 * TILE, y2: 52 * TILE }
    ]
  },
  inn: {
    id: 'inn', get name() { return curInn().name; }, get subtitle() { return `${MAPS[curInn().map].name} · Common Room`; }, interior: true,
    cols: 26, rows: 16, w: 26 * TILE, h: 16 * TILE, dotColor: '#fbbf24',
    subzones: [{ id: 'inn_room', get name() { return curInn().name; }, get sub() { return `Innkeeper: ${innBarkeep(curInn())}`; }, x1: 0, y1: 0, x2: 26 * TILE, y2: 16 * TILE }]
  },
  anvil_reaches: {
    id: 'anvil_reaches', name: 'Anvil Reaches', subtitle: 'Deepvein Mining Country (Lv 12–17)',
    cols: 120, rows: 90, w: 120 * TILE, h: 90 * TILE, dotColor: '#fb923c',
    subzones: [
      { id: 'ar_brass',     name: 'Brasshollow',         sub: "Free Miners' Town · Inn, Store & Wayshrine", x1: 12 * TILE, y1: 56 * TILE, x2: 46 * TILE, y2: 80 * TILE },
      { id: 'ar_shaft',     name: 'Shaft Nine',          sub: 'Sealed Deepvein Shaft Head (Lv 17)',      x1: 50 * TILE, y1: 0, x2: 70 * TILE, y2: 15 * TILE },
      { id: 'ar_station',   name: 'Station Nine',        sub: 'Deepvein Company Town (Lv 13–15)',        x1: 42 * TILE, y1: 26 * TILE, x2: 82 * TILE, y2: 50 * TILE },
      { id: 'ar_slag',      name: 'The Slag Terraces',   sub: 'Hollowforged Smelters (Lv 14–16)',        x1: 0, y1: 26 * TILE, x2: 42 * TILE, y2: 50 * TILE },
      { id: 'ar_scrap',     name: 'The Scrapfield',      sub: 'Firstforged Graveyard (Lv 15–16)',        x1: 82 * TILE, y1: 26 * TILE, x2: 120 * TILE, y2: 50 * TILE },
      { id: 'ar_foothills', name: 'Greyspine Foothills', sub: 'Snowline & Stalker Country (Lv 16–17)',   x1: 0, y1: 0, x2: 120 * TILE, y2: 26 * TILE },
      { id: 'ar_road',      name: 'The Ore Road',        sub: 'Deepvein Haul Road (Lv 12–13)',           x1: 0, y1: 0, x2: 120 * TILE, y2: 90 * TILE }
    ]
  },
  ashen_quarry: {
    id: 'ashen_quarry', name: 'Ashen Quarry', subtitle: 'Shared Ground · The Last Deposits (Lv 15–18)',
    cols: 120, rows: 90, w: 120 * TILE, h: 90 * TILE, dotColor: '#d6d3d1',
    subzones: [
      { id: 'aq_ashwatch', name: 'Ashwatch',                 sub: 'Open Hearth Militia Outpost · Inn, Store & Wayshrine', x1: 2 * TILE, y1: 0, x2: 32 * TILE, y2: 20 * TILE },
      { id: 'aq_camp',     name: 'Halcyon Expedition Camp',  sub: 'Compact Surveyors & Wardens (Lv 17)',                  x1: 100 * TILE, y1: 22 * TILE, x2: 120 * TILE, y2: 74 * TILE },
      { id: 'aq_floor',    name: 'The Ash Pit',              sub: 'Fallow Sludge & the Plaugist (Lv 17–18)',              x1: 46 * TILE, y1: 38 * TILE, x2: 84 * TILE, y2: 72 * TILE },
      { id: 'aq_benches',  name: 'The Benches',              sub: 'Deepvein Blasting Terraces (Lv 16)',                   x1: 32 * TILE, y1: 24 * TILE, x2: 98 * TILE, y2: 86 * TILE },
      { id: 'aq_rim',      name: 'The Ashen Rim',            sub: 'Vultures, Goats & Rim Works (Lv 15)',                  x1: 0, y1: 0, x2: 120 * TILE, y2: 90 * TILE }
    ]
  },
  millward: {
    id: 'millward', name: 'Millward Depot', subtitle: 'Dungeon (Lv 10–12 · Hard 14–16)', dungeon: true,
    cols: 120, rows: 52, w: 120 * TILE, h: 52 * TILE, dotColor: '#59e6ff',
    subzones: [
      { id: 'md_bunker',  name: 'Coal Bunker',        sub: 'Millward Depot',                x1: 0, y1: 0, x2: 25 * TILE, y2: 52 * TILE },
      { id: 'md_shed',    name: 'Engine Shed',        sub: 'Old Nine’s Turntable',          x1: 25 * TILE, y1: 0, x2: 55 * TILE, y2: 52 * TILE },
      { id: 'md_bay',     name: 'Storage Bay',        sub: 'Cell-Locked Cages',             x1: 58 * TILE, y1: 38 * TILE, x2: 82 * TILE, y2: 52 * TILE },
      { id: 'md_hall',    name: 'Charging Hall',      sub: 'Cell-Matron Ivet’s Racks',      x1: 55 * TILE, y1: 0, x2: 85 * TILE, y2: 52 * TILE },
      { id: 'md_chamber', name: 'Extraction Chamber', sub: 'Depot Nine · The Draw Engine',  x1: 85 * TILE, y1: 0, x2: 120 * TILE, y2: 52 * TILE }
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
const IH_NORTH   = { x1: 21, y1: 0,  x2: 24, y2: 10 };   // v0.14: North Gate road up to the Ore Road
const IH_ROADS   = [IH_STREET, IH_LANE_N, IH_LANE_S, IH_ALLEY, IH_NORTH];
const IH_GARDENS = [{ x1: 4, y1: 21, x2: 14, y2: 27 }, { x1: 34, y1: 21, x2: 44, y2: 27 }];
const IH_GARDEN_TREES = [[6, 23.5], [9.5, 26], [12.5, 23], [36, 23.5], [39.5, 26], [42.5, 23]].map(([tx, ty]) => ({ x: tx * TILE, y: ty * TILE }));
const IH_WALLS = [
  { x: 0, y: 0, w: 21 * TILE, h: 2 * TILE }, { x: 24 * TILE, y: 0, w: 24 * TILE, h: 2 * TILE }, { x: 0, y: 34 * TILE, w: 48 * TILE, h: 2 * TILE },
  { x: 46 * TILE, y: 0, w: 2 * TILE, h: 17 * TILE }, { x: 46 * TILE, y: 20 * TILE, w: 2 * TILE, h: 16 * TILE },
  { x: 0, y: 0, w: 2 * TILE, h: 17 * TILE }, { x: 0, y: 20 * TILE, w: 2 * TILE, h: 16 * TILE }
];
const BSIZE = { prop_canteen: [128, 84], prop_shed_0: [96, 72], prop_shed_1: [96, 72], prop_house_0: [96, 80], prop_house_1: [96, 80], prop_house_2: [96, 80], prop_apothecary: [112, 84], prop_store: [112, 84],
  prop_tavern: [180, 104], prop_forge: [150, 96], prop_lodge: [140, 88], prop_mill: [148, 92], prop_cabin: [88, 72],
  prop_vale_inn: [152, 100], prop_barn: [128, 92], prop_depot: [256, 136], prop_tv_hall: [160, 116], prop_tv_workshop: [116, 92], prop_tv_cottage: [100, 84],
  prop_aq_inn: [156, 104], prop_aq_store: [116, 88], prop_aq_command: [124, 100], prop_aq_assay: [168, 124], prop_bh_inn: [152, 100], prop_bh_store: [112, 84], prop_bh_hall: [128, 96], prop_bh_house_0: [96, 80], prop_bh_house_1: [96, 80], prop_st_office: [160, 104], prop_st_bunk: [120, 72] };
const BSCALE = 1.2;   // v0.13.1: buildings drawn 20% bigger than their 2x art, grown around their centre (doors and bottoms stay put)
const mkB = (key, tx, by, extra = {}) => { const [w0, h0] = BSIZE[key], w = Math.round(w0 * BSCALE), h = Math.round(h0 * BSCALE), cx = tx * TILE + w0 / 2; return { key, x: Math.round(cx - w / 2), y: by * TILE - h, w, h, ...extra }; };
const IH_BUILDINGS = [
  // Ember Street (north side)
  mkB('prop_house_1', 3.6, 17), mkB('prop_tavern', 7.5, 17, { label: 'THE BANKED EMBER · INN', color: '#fde68a' }),
  mkB('prop_apothecary', 14, 17, { label: "MIRA'S APOTHECARY", color: '#99f6e4' }), mkB('prop_house_0', 18.2, 17),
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
  { x1: 66, y1: 74, x2: 70, y2: 86 },    // v0.10: on past the rockslide to Thornmere Vale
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
const HG_TRAIN = { x: 33 * TILE, y: 5 * TILE + 6 - 90, w: 450, h: 90 };
const HG_BUILDINGS = [
  mkB('prop_house_1', 6, 13), mkB('prop_canteen', 16, 13, { label: 'THE COAL-LAMP CANTEEN · INN', color: '#fde68a' }),
  mkB('prop_shed_0', 35, 24, { label: 'CARGO SHEDS', color: '#d6d3d1' }), mkB('prop_shed_1', 41, 24), mkB('prop_shed_0', 47, 24)
];
const HG_SIGNAL = { x: 12.6 * TILE, y: 12.9 * TILE };
const HG_INN_DOOR = { x: 16 * TILE + 64, y: 13 * TILE + 18 };
const HG_LAMPS = [[4, 16.3], [10, 16.3], [34, 16.3], [40, 16.3], [46, 16.3], [52, 16.3], [32, 12.6], [40, 12.6], [48, 12.6]].map(([tx, ty]) => ({ x: tx * TILE, y: ty * TILE }));
const HG_ARRIVAL = { x: 51 * TILE, y: 10.5 * TILE };

// ---------------- THORNMERE VALE (Lv 7-12, tile coords) ----------------
// Farm valley south of the Woods. A mill-race river cuts it east-west (two bridges). Crossing hub top-centre,
// Meridian's Pylon Ridge north-east, Millward Yard (seized depot) south-east, the Seep dump south-centre, farms south-west.
const TV_ROADS = [
  { x1: 58, y1: 0, x2: 62, y2: 44 },     // vale road: Woods rockslide -> Crossing -> river bridge -> river road
  { x1: 8, y1: 44, x2: 112, y2: 47 },    // river road (south bank), mill <-> yard
  { x1: 62, y1: 15, x2: 120, y2: 18 },   // ridge road under the pylons (v0.20: on east to Ashen Quarry)
  { x1: 42, y1: 15, x2: 58, y2: 18 },    // Crossing back lane (v0.19: on west to Tobin's stone yard)
  { x1: 100, y1: 18, x2: 104, y2: 52 },  // ridge -> east bridge -> Millward Yard
  { x1: 22, y1: 47, x2: 26, y2: 80 },    // farm track (Bramblewick)
  { x1: 17, y1: 64, x2: 32, y2: 66 },    // farmyard
  { x1: 66, y1: 47, x2: 70, y2: 58 }     // gravel cut down to the Seep
];
const TV_SQUARE = { x1: 48, y1: 23, x2: 74, y2: 32 };   // v0.19: the square grew; the quest givers moved out to their own places
// v0.19 Thornmere Crossing: everyone has a place of their own around the square (tile coords)
const TV_TOWN = { x1: 40, y1: 10, x2: 84, y2: 37 };
const TV_MILITIA = { x1: 75.5, y1: 24.2, x2: 82.6, y2: 31.8 };   // Brask's fenced yard, open on the square side
const TV_DECOR = [   // [prop, x, bottom y, solid?]
  ['prop_tv_dummy', 77.6, 27.6], ['prop_tv_dummy', 80.4, 27.6], ['prop_tv_dummy', 79.0, 30.8], ['prop_tv_rack', 81.5, 25.9, true],
  ['prop_tv_wagon', 65.6, 35.9, true], ['prop_tv_wagon_b', 69.6, 34.9, true], ['prop_tv_crates', 71.6, 36.2, true],
  ['prop_tv_herbbed', 43.4, 30.9], ['prop_tv_herbbed_b', 46.6, 30.9], ['prop_tv_herbbed_b', 43.4, 32.7], ['prop_tv_herbbed', 46.6, 32.7],
  ['prop_tv_forge', 46.4, 21.6, true], ['prop_tv_stones', 42.6, 21.9, true], ['prop_tv_stones', 43.4, 19.9, true], ['prop_anvil', 44.6, 22.4],
  ['prop_tv_lamprack', 50.2, 36.1, true]
].map(([k, x, y, s]) => ({ k, x: x * TILE, y: y * TILE, solid: !!s }));
const TV_CAMPFIRE = { x: 63.4 * TILE, y: 35.2 * TILE };
const TV_RIVER = { y1: 37, y2: 40 };
const TV_BRIDGES = [{ x1: 58, x2: 62 }, { x1: 100, x2: 104 }];
const TV_FIELDS = [{ x1: 6, y1: 50, x2: 20, y2: 60, blight: false }, { x1: 30, y1: 50, x2: 46, y2: 60, blight: true },
  { x1: 6, y1: 67, x2: 20, y2: 80, blight: true }, { x1: 30, y1: 67, x2: 46, y2: 80, blight: true }];
const TV_SEEP = { x1: 53, y1: 55, x2: 83, y2: 83 };
const TV_YARD = { x1: 84, y1: 50, x2: 120, y2: 84 };
const TV_TRACKS = [61, 66];
const TV_POOLS = [[60, 64, 64], [72, 70, 84], [64, 77, 58], [77, 60, 50]];
const TV_PYLONS = [[68, 14.6], [76, 14.6], [84, 14.6], [92, 14.6], [106, 14.6], [113, 21], [113, 30]].map(([x, y]) => ({ x: x * TILE, y: y * TILE }));
const TV_BUILDINGS = [
  mkB('prop_house_2', 49, 15), mkB('prop_house_0', 52.5, 15), mkB('prop_house_1', 63, 15), mkB('prop_house_2', 66.5, 15),
  mkB('prop_vale_inn', 51.5, 23, { label: 'THE MILLRACE INN', color: '#fde68a' }),
  mkB('prop_store', 63, 23, { label: 'CROSSING STORE', color: '#fde68a' }),
  mkB('prop_tv_hall', 67.8, 23, { label: 'REEVE’S HALL', color: '#bef264' }),
  mkB('prop_tv_cottage', 43, 28.6, { label: 'HEDGEWIFE’S COTTAGE', color: '#86efac' }),
  mkB('prop_tv_workshop', 51.7, 36.2, { label: 'ISELLE’S LAMPWORKS', color: '#fde68a' }),
  mkB('prop_mill', 14, 44, { label: 'MILL-RACE MILL', color: '#d6d3d1' }),
  mkB('prop_house_2', 18, 64), mkB('prop_barn', 27, 64, { label: 'BRAMBLEWICK FARM', color: '#fde68a' }),
  mkB('prop_shed_1', 80, 44), mkB('prop_depot', 100, 60, { label: 'MILLWARD DEPOT · SEALED BY MERIDIAN', color: '#7dd3fc' })
];
const TV_INN_DOOR = { x: 51.5 * TILE + 76, y: 23 * TILE + 18 };
const TV_STORE_DOOR = { x: 63 * TILE + 56, y: 23 * TILE + 18 };
const TV_HEARTH = { x: 64.6 * TILE, y: 28.6 * TILE, r: 58 };
const TV_WAYSHRINE = { x: 55 * TILE, y: 27.4 * TILE, r: 30, map: 'thornmere', name: 'Thornmere Crossing Wayshrine' };
const TV_LAMPS = [[49, 32.2], [57.3, 32.2], [62.7, 32.2], [73.4, 32.2], [57.3, 21.6], [62.7, 21.6], [57.3, 14.6], [62.7, 14.6], [74.6, 23.6], [48.2, 23.8], [47.8, 18.8], [74.8, 27.2]].map(([x, y]) => ({ x: x * TILE, y: y * TILE }));
const TV_HAY = [[23, 62], [31.5, 63.6], [8, 62.5], [12, 63], [33, 48.6]].map(([x, y]) => ({ x: x * TILE, y: y * TILE }));
const TV_THORNS = [[29, 52], [47, 55], [29, 70], [47, 72], [5, 72], [21, 76], [52, 60], [53, 70], [84, 64], [52, 79], [40, 63], [12, 64.5]].map(([x, y]) => ({ x: x * TILE, y: y * TILE }));
const TV_DRUMS = [[57, 62], [63, 69], [70, 61], [75, 74], [80, 67], [59, 78], [68, 81], [79, 57]].map(([x, y]) => ({ x: x * TILE, y: y * TILE }));
const TV_SIGNAL = { x: 84.8 * TILE, y: 50 * TILE };
const TV_TREES = [];
(function seedValeTrees() {
  let sd = 77; const rand = () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; };
  const inR = (tx, ty, r, m = 0) => tx >= r.x1 - m && tx <= r.x2 + m && ty >= r.y1 - m && ty <= r.y2 + m;
  for (let i = 0; i < 260; i++) {
    const tx = 2 + Math.floor(rand() * 116), ty = 2 + Math.floor(rand() * 80), r = 22 + Math.floor(rand() * 10);
    if (TV_ROADS.some(q => inR(tx, ty, q, 2)) || inR(tx, ty, { x1: 40, y1: 10, x2: 84, y2: 37 }) || (ty >= TV_RIVER.y1 - 2 && ty <= TV_RIVER.y2 + 1)) continue;
    if (TV_FIELDS.some(f => inR(tx, ty, f, 1)) || inR(tx, ty, TV_SEEP, 1) || inR(tx, ty, TV_YARD, 1) || inR(tx, ty, { x1: 12, y1: 40, x2: 34, y2: 66 })) continue;
    if (inR(tx, ty, { x1: 64, y1: 6, x2: 118, y2: 34 }) && rand() < 0.75) continue;   // the ridge is mostly cleared for the pylons
    TV_TREES.push({ x: tx * TILE, y: ty * TILE, r });
  }
})();
// Woods side: the south branch runs on past Cinder Run to the rockslide (and the vale road beyond it)
const WW_SLIDE = { x: 68 * TILE, y: 79.4 * TILE };
const slideClear = () => !!(state.quests.completed.tv1_slide || (state.quests.active.tv1_slide && state.quests.active.tv1_slide.progress.rubble >= 3));
const NODE_MAT = { 'Hearthbloom': 'hearthbloom', 'Wild Honeycomb': 'honeycomb', 'Vale Hearthbloom': 'valebloom', 'Blightcap': 'blightcap', 'Copper Vein': 'copper', 'Cinder Tin': 'tin',
  'Iron Seam': 'iron', 'Deepvein Silver': 'silver', 'Ember Mote': 'ember', 'Waystone Glow': 'glow', 'Vale Mote': 'vale', 'Hearthglass Shard': 'hearthglass',
  'Crag Sage': 'cragsage', 'Slagsteel Seam': 'slagsteel', 'Forge Mote': 'forgemote' };
// v0.19 gathering: the open maps get their nodes scattered over open ground (seeded, so the same spots every game), by zone level.
// Towns never get any (Ranger's Rest, Thornmere Crossing, Brasshollow, Station Nine, Ironhearth); Hearthgate's three Hearthbloom
// only show while a quest needs herbs (questOnly). Each subzone lists what grows there as [herb, ore, essence], each [[mat, weight]...].
const NODE_NAME = { hearthbloom: 'Hearthbloom', valebloom: 'Vale Hearthbloom', blightcap: 'Blightcap', cragsage: 'Crag Sage', copper: 'Copper Vein', tin: 'Cinder Tin',
  iron: 'Iron Seam', silver: 'Deepvein Silver', slagsteel: 'Slagsteel Seam', ember: 'Ember Mote', glow: 'Waystone Glow', vale: 'Vale Mote', hearthglass: 'Hearthglass Shard', forgemote: 'Forge Mote' };
const NODE_TYPES = ['herb', 'ore', 'essence'];
const NODE_FIELDS = {
  whispering_woods: { n: 34, roads: () => WW_ROADS, no: ['ww_rangers'], start: () => WW_WAYSHRINE, avoid: () => [],
    zones: { ww_mill: [[['hearthbloom', 1]], [['copper', 1]], [['ember', 1]]], ww_hollow: [[['hearthbloom', 1]], [['copper', 1]], [['ember', 1]]],
      ww_grimfang: [[['hearthbloom', 1]], [['tin', 1]], [['glow', 1]]], ww_cinder: [[['hearthbloom', 1]], [['tin', 2], ['copper', 1]], [['glow', 2], ['ember', 1]]],
      ww_road: [[['hearthbloom', 1]], [['copper', 2], ['tin', 1]], [['ember', 3], ['glow', 2]]] } },
  thornmere: { n: 32, roads: () => TV_ROADS, no: ['tv_crossing'], start: () => TV_WAYSHRINE, avoid: () => TV_FIELDS, extra: (tx, ty) => ty >= TV_RIVER.y1 - 2 && ty <= TV_RIVER.y2 + 1.5,
    zones: { tv_meadow: [[['valebloom', 1]], [['iron', 3], ['tin', 2]], [['vale', 3], ['glow', 2]]], tv_millrace: [[['valebloom', 1]], [['iron', 1]], [['vale', 1]]],
      tv_farms: [[['blightcap', 1], ['valebloom', 1]], [['iron', 1]], [['vale', 1]]], tv_ridge: [[['valebloom', 1]], [['iron', 1]], [['vale', 1]]],
      tv_seep: [[['blightcap', 1]], [['silver', 1], ['iron', 1]], [['vale', 1], ['hearthglass', 1]]], tv_yard: [[['blightcap', 1]], [['silver', 1]], [['hearthglass', 1]]],
      tv_road: [[['valebloom', 1]], [['iron', 1]], [['vale', 1]]] } },
  ashen_quarry: { n: 34, roads: () => AQ_ROADS.concat(AQ_HAUL), no: ['aq_ashwatch'], start: () => AQ_WAYSHRINE, avoid: () => [AQ_FORT],
    zones: { aq_camp: [[['cragsage', 1]], [['silver', 1]], [['hearthglass', 1]]], aq_floor: [[['blightcap', 1], ['cragsage', 1]], [['slagsteel', 1], ['silver', 1]], [['hearthglass', 1], ['forgemote', 1]]],
      aq_benches: [[['cragsage', 1]], [['slagsteel', 2], ['silver', 1]], [['forgemote', 1]]], aq_rim: [[['cragsage', 1], ['valebloom', 1]], [['silver', 1], ['iron', 1]], [['forgemote', 1], ['vale', 1]]] } },
  anvil_reaches: { n: 34, roads: () => AR_ROADS, no: ['ar_brass', 'ar_station'], start: () => BH_WAYSHRINE, avoid: () => [AR_STATION],
    zones: { ar_road: [[['valebloom', 1]], [['iron', 3], ['silver', 2]], [['vale', 1], ['hearthglass', 1]]],
      ar_slag: [[['cragsage', 1]], [['slagsteel', 3], ['silver', 2]], [['forgemote', 1]]], ar_scrap: [[['cragsage', 1]], [['slagsteel', 1], ['silver', 1]], [['forgemote', 1], ['hearthglass', 1]]],
      ar_foothills: [[['cragsage', 1]], [['silver', 1], ['slagsteel', 1]], [['forgemote', 1]]], ar_shaft: [[['cragsage', 1]], [['silver', 1], ['slagsteel', 1]], [['forgemote', 1]]] } }
};
function scatterNodes() {
  const fixedPts = [IH_WAYSHRINE, WW_WAYSHRINE, TV_WAYSHRINE, WW_CAMPFIRE, TV_HEARTH, BH_WAYSHRINE, BH_HEARTH, AQ_WAYSHRINE, AQ_HEARTH, AQ_VAULT];
  for (const map in NODE_FIELDS) {
    const F = NODE_FIELDS[map], M = MAPS[map], solids = SOLIDS_BASE[map] || SOLIDS[map] || [];
    let sd = 0; for (const ch of map) sd = (sd * 31 + ch.charCodeAt(0)) >>> 0;
    const rand = () => { sd = (sd + 0x6D2B79F5) >>> 0; let t = sd; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const solidAt = (x, y, pad = 0) => { const fy = y + 14; return solids.some(r => x > r.x - 9 - pad && x < r.x + r.w + 9 + pad && fy > r.y - pad && fy < r.y + r.h + pad); };
    // reachable tiles: flood from the hub over everything that isn't solid
    const cols = M.cols, rows = M.rows, seen = new Uint8Array(cols * rows), s0 = F.start(), q = [Math.floor(s0.y / TILE) * cols + Math.floor(s0.x / TILE)];
    seen[q[0]] = 1;
    while (q.length) { const k = q.pop(), x = k % cols, y = (k - x) / cols;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, nk = ny * cols + nx;
        if (nx < 1 || ny < 1 || nx >= cols - 1 || ny >= rows - 1 || seen[nk] || solidAt((nx + 0.5) * TILE, (ny + 0.5) * TILE)) continue; seen[nk] = 1; q.push(nk); } }
    const inR = (tx, ty, r, mg = 0) => tx >= r.x1 - mg && tx <= r.x2 + mg && ty >= r.y1 - mg && ty <= r.y2 + mg;
    const noZones = M.subzones.filter(z => F.no.includes(z.id)), roads = F.roads(), avoid = F.avoid();
    const pts = [...QUEST_GIVERS.filter(n => n.map === map), ...WORLD_OBJECTS.filter(o => o.map === map), ...PORTALS.filter(p => p.map === map),
      ...Object.values(INNS).filter(i => i.map === map).map(i => i.door), ...VENDORS.filter(v => v.map === map).map(v => v.door),
      ...fixedPts.filter(w => !w.map || w.map === map), ...(map === 'whispering_woods' ? WW_WAYSTONES : [])].filter(Boolean);
    const homes = state.enemies.filter(e => e.map === map), trees = TREE_SETS[map] || [], placed = state.nodes.filter(n => n.map === map).slice();
    let made = 0;
    for (let tries = 0; tries < 6000 && made < F.n; tries++) {
      const tx = 3 + rand() * (cols - 6), ty = 3 + rand() * (rows - 6), x = tx * TILE, y = ty * TILE;
      if (roads.some(r => inR(tx, ty, r, 1.5)) || avoid.some(r => inR(tx, ty, r, 1)) || (F.extra && F.extra(tx, ty))) continue;
      if (noZones.some(z => x > z.x1 - TILE && x < z.x2 + TILE && y > z.y1 - TILE && y < z.y2 + TILE)) continue;
      if (!seen[Math.floor(ty) * cols + Math.floor(tx)] || solidAt(x, y, 12)) continue;
      if (pts.some(p => Math.hypot(p.x - x, p.y - y) < 2.6 * TILE) || homes.some(e => Math.hypot(e.homeX - x, e.homeY - y) < 56)) continue;
      if (trees.some(t => Math.hypot(t.x - x, (t.base || t.y + 24) - y) < 40)) continue;
      if (placed.some(n => Math.hypot(n.x - x, n.y - y) < 6.5 * TILE)) continue;
      const zone = M.subzones.find(z => x >= z.x1 && x <= z.x2 && y >= z.y1 && y <= z.y2), list = (F.zones[zone && zone.id] || F.zones[M.subzones[M.subzones.length - 1].id]);
      const type = NODE_TYPES[made % 3], opts = list[made % 3];
      let r = rand() * opts.reduce((a, o) => a + o[1], 0), mat = opts[0][0]; for (const [k, w] of opts) { r -= w; if (r <= 0) { mat = k; break; } }
      const n = { id: `node_${map}_${made}`, map, x: Math.round(x), y: Math.round(y), type, name: NODE_NAME[mat], mat, respawn: 0 };
      state.nodes.push(n); placed.push(n); made++;
    }
  }
}
const DEV_SAFE = { shaft_nine: { x: 8 * TILE, y: 8 * TILE }, anvil_reaches: { x: 32.5 * TILE, y: 73.6 * TILE }, ashen_quarry: { x: 16.2 * TILE, y: 12.8 * TILE }, thornmere: { x: TV_WAYSHRINE.x, y: TV_WAYSHRINE.y + 60 }, slagborn_hollow: { x: 7 * TILE, y: 21 * TILE }, inn: { x: 13 * TILE, y: 13.1 * TILE }, grimfang_den: { x: 7.5 * TILE, y: 6.4 * TILE }, millward: { x: 8 * TILE, y: 24.5 * TILE } };

// ---------------- MILLWARD DEPOT (v0.12 dungeon) · tile coords ----------------
// Five rooms on one line west→east (bunker, shed, hall, chamber) plus a side bay south of the hall.
// Everything outside a room or corridor is solid. A boss's doorways bar shut while it is fighting.
const MD = {
  rooms: { bunker: { x1: 2, y1: 16, x2: 22, y2: 34 }, shed: { x1: 28, y1: 12, x2: 52, y2: 38 }, hall: { x1: 58, y1: 12, x2: 82, y2: 36 },
    bay: { x1: 61, y1: 41, x2: 79, y2: 50 }, chamber: { x1: 88, y1: 8, x2: 117, y2: 40 } },
  halls: [{ x1: 21, y1: 22, x2: 29, y2: 27 }, { x1: 51, y1: 22, x2: 59, y2: 27 }, { x1: 68, y1: 35, x2: 72, y2: 42 }, { x1: 81, y1: 22, x2: 89, y2: 27 }],
  doors: [{ boss: 'md_oldnine', x1: 27, y1: 22, x2: 28, y2: 27 }, { boss: 'md_oldnine', x1: 52, y1: 22, x2: 53, y2: 27 },
    { boss: 'md_ivet', x1: 57, y1: 22, x2: 58, y2: 27 }, { boss: 'md_ivet', x1: 82, y1: 22, x2: 83, y2: 27 }, { boss: 'md_ivet', x1: 68, y1: 36, x2: 72, y2: 37 },
    { boss: 'md_prest', x1: 87, y1: 22, x2: 88, y2: 27 }],
  entry: { x: 8 * TILE, y: 24.5 * TILE },
  chute: { x: 4.8 * TILE, y: 22.4 * TILE },
  console: { x: 10.5 * TILE, y: 18.6 * TILE },
  chest: { x: 77.2 * TILE, y: 43.8 * TILE },
  engine: { x: 36 * TILE, y: 16.8 * TILE },
  rig: { x: 102.5 * TILE, y: 12.6 * TILE },
  racks: [[60.8, 15], [64.2, 15], [75.8, 15], [79.2, 15]],
  coils: [[92, 13.2], [113, 13.2], [70, 14.6]],
  piles: [[16, 18.6], [19.5, 32.8], [4.4, 32.6], [12.6, 33.2], [20.4, 17.6]],
  turntable: { x: 45 * TILE, y: 25 * TILE, r: 150 },
  lamps: [[34, 13.4], [46, 13.4], [64, 13.4], [76, 13.4], [8, 17.4], [16, 17.4], [95, 9.4], [110, 9.4]]
};
MD.walk = [...Object.values(MD.rooms), ...MD.halls];

// ---------------- SLAGBORN HOLLOW (v0.16 rebuild · tile coords) ----------------
// Entry Adit (console) -> the Cinder Run (slag gallery, cut by two glowing channels you cross on bridges; the Paymaster's Cache
// south) -> the Collapsed Crossing (Shift-Boss Krell) -> the Foreman's Chamber (Varek). Rooms overlap their halls by a tile.
const SH = {
  rooms: { adit: { x1: 2, y1: 16, x2: 16, y2: 26 }, run: { x1: 23, y1: 9, x2: 46, y2: 32 }, cache: { x1: 30, y1: 33, x2: 40, y2: 39 },
    crossing: { x1: 52, y1: 12, x2: 64, y2: 30 }, chamber: { x1: 70, y1: 8, x2: 82, y2: 34 } },
  halls: [{ x1: 15, y1: 19, x2: 24, y2: 23 }, { x1: 33, y1: 31, x2: 37, y2: 34 }, { x1: 45, y1: 19, x2: 53, y2: 23 }, { x1: 63, y1: 19, x2: 71, y2: 23 }],
  blocks: [   // solid ground inside rooms: molten channels (bridged), rubble from the collapse, chamber pillars
    { x1: 24, y1: 15.2, x2: 31, y2: 16.6, k: 'slag' }, { x1: 34, y1: 15.2, x2: 45, y2: 16.6, k: 'slag' },
    { x1: 24, y1: 25.4, x2: 38, y2: 26.8, k: 'slag' }, { x1: 41, y1: 25.4, x2: 45, y2: 26.8, k: 'slag' },
    { x1: 54, y1: 14, x2: 57, y2: 16.2, k: 'rubble' }, { x1: 59.6, y1: 25.4, x2: 62.4, y2: 27.8, k: 'rubble' }, { x1: 53.6, y1: 23.6, x2: 55.8, y2: 25.4, k: 'rubble' },
    { x1: 72, y1: 11, x2: 73.4, y2: 12.6, k: 'pillar' }, { x1: 79, y1: 11, x2: 80.4, y2: 12.6, k: 'pillar' },
    { x1: 72, y1: 28.4, x2: 73.4, y2: 30, k: 'pillar' }, { x1: 79, y1: 28.4, x2: 80.4, y2: 30, k: 'pillar' }
  ],
  doors: [{ boss: 'sh_krell', x1: 51.6, y1: 19, x2: 52.6, y2: 23 }, { boss: 'sh_krell', x1: 63.4, y1: 19, x2: 64.4, y2: 23 },
    { boss: 'boss_varek', x1: 69.4, y1: 19, x2: 70.4, y2: 23 }],
  entry: { x: 7 * TILE, y: 21 * TILE },
  exit: { x: 3.6 * TILE, y: 21 * TILE },
  console: { x: 10.5 * TILE, y: 17.4 * TILE },
  chest: { x: 35 * TILE, y: 37.6 * TILE },
  addSpots: [[53.6, 21], [62.4, 21], [58, 13.4]],
  timbers: [[19.6, 19.1], [27, 9.1], [34, 9.1], [41, 9.1], [49, 19.1], [56, 12.1], [61, 12.1], [67, 19.1], [74, 8.1], [78, 8.1], [6, 16.1], [12, 16.1]],
  lamps: [[5, 17.2], [14, 17.2], [26, 10.2], [43, 10.2], [33, 33.4], [38, 33.4], [53.4, 13.2], [62.6, 13.2], [71.4, 9.2], [80.6, 9.2], [71.4, 32.4], [80.6, 32.4]],
  carts: [[18.6, 22.2], [44, 22.2], [31, 37.4]],
  rubble: [[55.5, 16.4], [61, 28], [54.7, 25.6], [49.6, 30.6], [24.4, 31], [65.6, 13.4]]
};
SH.walk = [...Object.values(SH.rooms), ...SH.halls];

// ---------------- GRIMFANG'S DEN (v0.16 · cave, tile coords) ----------------
// The mouth opens off the north-west Woods. A tunnel drops to a junction: west to the wolf pack, north to the tainted spring,
// east and down past a side passage to an old trapper's cache, then on to Grimfang's lair.
const GD = {
  rooms: { mouth: { x1: 2, y1: 2, x2: 14, y2: 10 }, pack: { x1: 1, y1: 17, x2: 10, y2: 26 }, spring: { x1: 15, y1: 1, x2: 30, y2: 7 },
    nook: { x1: 12, y1: 23, x2: 18, y2: 33 }, lair: { x1: 42, y1: 22, x2: 58, y2: 38 } },
  halls: [{ x1: 9, y1: 9, x2: 13, y2: 18 }, { x1: 9, y1: 14, x2: 31, y2: 18 }, { x1: 3, y1: 14, x2: 10, y2: 18 }, { x1: 21, y1: 6, x2: 25, y2: 15 },
    { x1: 27, y1: 14, x2: 31, y2: 31 }, { x1: 17, y1: 24, x2: 28, y2: 28 }, { x1: 27, y1: 29, x2: 43, y2: 33 }],
  blocks: [],
  entry: { x: 7.5 * TILE, y: 6.4 * TILE },
  exit: { x: 4.6 * TILE, y: 3.8 * TILE },
  stash: { x: 14.6 * TILE, y: 31.2 * TILE },
  stalagmites: [[3.4, 8.8], [12.8, 3.8], [16.2, 6.2], [29, 2.6], [44, 24.4], [56.4, 24.8], [56, 36.6], [43.4, 36.6], [1.8, 25.6], [12.8, 32.6], [30.6, 17.8], [8.6, 25.8]],
  shrooms: [[10, 24.8], [14.4, 28], [19, 5.6], [28.6, 5.8], [48, 37.2], [56.6, 30], [30.2, 30.8], [11, 16.8], [2.6, 18.6], [46, 23.6]],
  bones: [[50, 32], [54, 35.4], [45.4, 27], [4.4, 8.6], [8, 24.8], [34, 32.2]]
};
GD.walk = [...Object.values(GD.rooms), ...GD.halls];
// ---------------- SHAFT NINE (v0.18 · Lv 16–18 · Hard 20–22) ----------------
// Three levels stacked in one map, joined by cage lifts: the Collar (west→east), the Galleries (east→west, Rope-Boss Hagan),
// the Ninth Level (west→east: the prisoners' cut, then the Auger chamber with Factor Aurel).
const SN = {
  rooms: {
    landing: { x1: 2, y1: 3, x2: 14, y2: 13 }, guard: { x1: 20, y1: 3, x2: 36, y2: 14 }, carts: { x1: 52, y1: 3, x2: 70, y2: 14 }, liftA: { x1: 80, y1: 3, x2: 92, y2: 13 },
    vault: { x1: 41, y1: 12.5, x2: 49, y2: 16.5 },
    liftAb: { x1: 80, y1: 20, x2: 92, y2: 31 }, flood: { x1: 58, y1: 20, x2: 73, y2: 32 }, ledge: { x1: 34, y1: 19.5, x2: 54, y2: 33 }, liftBt: { x1: 14, y1: 20, x2: 26, y2: 31 },
    liftBb: { x1: 4, y1: 38, x2: 16, y2: 49 }, veins: { x1: 20, y1: 38, x2: 38, y2: 49 }, cut: { x1: 40, y1: 37, x2: 58, y2: 50 }, chamber: { x1: 64, y1: 36.5, x2: 94, y2: 51 }
  },
  halls: [{ x1: 13, y1: 6.5, x2: 21, y2: 10 }, { x1: 35, y1: 7, x2: 53, y2: 11 }, { x1: 44, y1: 10, x2: 46, y2: 13 }, { x1: 69, y1: 7, x2: 81, y2: 11 },
    { x1: 72, y1: 23.5, x2: 81, y2: 27.5 }, { x1: 53, y1: 24, x2: 59, y2: 28 }, { x1: 25, y1: 24, x2: 35, y2: 28 },
    { x1: 15, y1: 42, x2: 21, y2: 46 }, { x1: 37, y1: 42, x2: 41, y2: 46 }, { x1: 57, y1: 42, x2: 65, y2: 46 }],
  blocks: [{ x1: 61, y1: 26, x2: 66, y2: 31, k: 'water' }, { x1: 66, y1: 20.5, x2: 71, y2: 23.2, k: 'water' }, { x1: 26, y1: 3, x2: 28.4, y2: 4.4, k: 'crate' },
    { x1: 66, y1: 3, x2: 68.4, y2: 4.4, k: 'crate' }, { x1: 66.5, y1: 37, x2: 69, y2: 38.4, k: 'crate' }, { x1: 89.5, y1: 49.4, x2: 92, y2: 50.8, k: 'crate' }],
  doors: [
    { boss: 'sn_hagan', x1: 54.2, y1: 24, x2: 55.2, y2: 28 }, { boss: 'sn_hagan', x1: 33.0, y1: 24, x2: 34.0, y2: 28 },
    { boss: 'sn_auger', x1: 63.0, y1: 42, x2: 64.0, y2: 46 }, { boss: 'sn_aurel', x1: 63.0, y1: 42, x2: 64.0, y2: 46 },
    { k: 'rescue', x1: 39.0, y1: 42, x2: 40.0, y2: 46, gate: () => !!snEvent },
    { k: 'gate', x1: 58.2, y1: 42, x2: 59.2, y2: 46, gate: () => !dgState('shaft_nine').rescued },
    { k: 'vault', x1: 44, y1: 11.6, x2: 46, y2: 12.4, gate: () => !dgState('shaft_nine').key }
  ],
  entry: { x: 8 * TILE, y: 8 * TILE }, exit: { x: 4.6 * TILE, y: 5.4 * TILE }, console: { x: 11.4 * TILE, y: 4.8 * TILE }, chest: { x: 59.6 * TILE, y: 30.6 * TILE },
  box: { x: 45 * TILE, y: 15.4 * TILE },
  lifts: [   // the cage lifts between levels: [x, y] of the cage, where it puts you, and what it says
    { x: 88.5, y: 5.6, to: [88.5, 24.4], text: 'Ride the cage down to the Galleries' }, { x: 88.5, y: 21.8, to: [88.5, 8.2], text: 'Ride the cage up to the Collar' },
    { x: 18, y: 21.8, to: [10, 42.4], text: 'Ride the cage down to the Ninth Level' }, { x: 10, y: 39.8, to: [18, 24.4], text: 'Ride the cage up to the Galleries' }
  ],
  shackles: [[43, 38.4], [47, 38.4], [51, 38.4], [55, 38.4], [45, 49.4], [53, 49.4]],
  waveSpots: [[42.5, 43.5], [56, 40], [56, 48], [49, 48.6], [49, 39.6]],
  cellSpots: [[66.5, 40], [66.5, 49.4], [92, 47], [92, 39]],
  auger: [82, 44], aurel: [90.5, 40], ropeAt: [44, 20.6],
  lamps: [[6, 3.4], [12, 9], [24, 3.4], [33, 3.4], [56, 3.4], [64, 3.4], [84, 3.4], [91, 9], [84, 20.4], [62, 20.4], [40, 19.9], [50, 19.9], [18, 20.4],
    [8, 38.4], [24, 38.4], [34, 38.4], [68, 37], [80, 37], [92, 37]],
  timbers: [[17, 8.2], [38, 9], [50, 9], [74, 9], [76, 25.5], [56, 26], [30, 26], [18, 44], [39, 44], [61, 44]],
  crates: [[30, 13.2, 1], [60, 13.2, 0], [70, 30.4, 1], [77, 49.6, 0], [72, 49.6, 1], [86, 37.6, 0]],
  carts: [[57, 12.6], [62, 4.6], [24, 30], [30, 47.6]],
  coils: [[38, 31.6], [50, 31.6], [36, 21.2]]
};
SN.walk = [...Object.values(SN.rooms), ...SN.halls];
// ---------------- INN INTERIOR (v0.16.1) ----------------
// Every inn's door opens into this common room (for now they share it); the sign and the barkeep follow state.currentInn.
const INN_L = {
  room: { x1: 1, y1: 3, x2: 25, y2: 15 },
  bar: { x: 13, y: 5.5 }, keeper: { x: 13, y: 3.95 },
  tables: [[5, 9.2, 1], [11.5, 11.5, 2], [16.8, 8.8, 3], [21.4, 11.8, 1]],
  patrons: [[5, 8.35, 'a'], [16.8, 7.95, 'b'], [21.4, 10.95, 'c']],
  barrels: [[1.7, 14.2], [24.3, 14.2], [20, 4.6]],
  entry: { x: 13 * TILE, y: 13.1 * TILE },
  exit: { x: 13 * TILE, y: 14.3 * TILE }
};
INN_L.walk = [INN_L.room];
INN_L.blocks = [{ x1: 7, y1: 3, x2: 19, y2: 5.4 }, { x1: 2, y1: 3, x2: 5.8, y2: 4.4 }, { x1: 21, y1: 3, x2: 25, y2: 5.9 }, { x1: 19.6, y1: 3, x2: 20.4, y2: 4.5 },
  ...INN_L.tables.map(([x, y]) => ({ x1: x - 1.15, y1: y - 0.55, x2: x + 1.15, y2: y + 0.45 }))];
const curInn = () => INNS[state.currentInn] || INNS[state.hearth && state.hearth.bind] || INNS.ironhearth;
const innBarkeep = inn => inn.barkeep || inn.keeper;
const outerMapId = () => state.mapId === 'inn' ? curInn().map : state.mapId;
// every walled-in map: what you can stand on, what's solid inside it, and the doors that bar while a boss fights
const LAYOUTS = { millward: MD, slagborn_hollow: SH, grimfang_den: GD, inn: INN_L, shaft_nine: SN };
const MD_SOLIDS = [{ x: MD.engine.x - 92, y: MD.engine.y - 50, w: 184, h: 46 }, { x: MD.rig.x - 114, y: MD.rig.y - 70, w: 228, h: 70 }]
  .concat(MD.racks.map(([x, y]) => ({ x: x * TILE - 26, y: y * TILE - 30, w: 52, h: 30 })))
  .concat(MD.coils.map(([x, y]) => ({ x: x * TILE - 12, y: y * TILE - 18, w: 24, h: 18 })));

// ---------------- ANVIL REACHES (v0.14 · Lv 12–17, tile coords) ----------------
// Deepvein mining country north of Ironhearth. The Ore Road climbs from the North Gate (south edge) past Brasshollow (free
// miners' town, south-west) through a cliff cut to Station Nine (company town, centre); the Slag Terraces lie west, the Scrapfield
// east, and a second cliff band rises to the Greyspine Foothills and the sealed head of Shaft Nine.
const AR_ROADS = [
  { x1: 57, y1: 8, x2: 62, y2: 90 },     // the Ore Road: North Gate -> Brasshollow turn -> Station Nine -> Shaft Nine
  { x1: 43, y1: 68, x2: 57, y2: 71 },    // Brasshollow road
  { x1: 14, y1: 41, x2: 18, y2: 73 },    // Brasshollow north path, up through the west cliff cut
  { x1: 14, y1: 70, x2: 22, y2: 73 },
  { x1: 14, y1: 38, x2: 102, y2: 41 },   // Station Nine street: west to the Terraces, east to the Scrapfield
  { x1: 98, y1: 18, x2: 102, y2: 38 },   // Scrapfield climb
  { x1: 18, y1: 18, x2: 22, y2: 38 },    // Terraces climb
  { x1: 18, y1: 18, x2: 102, y2: 21 }    // foothill trail
];
const AR_CLIFFS = [   // cliff bands: solid rock faces with cuts where the roads climb
  { y1: 24.2, y2: 26.4, gaps: [[17, 23], [56, 63], [97, 103]] },
  { y1: 50.6, y2: 52.8, gaps: [[12, 20], [56, 63]] }
];
AR_CLIFFS.forEach(c => { c.segs = []; let x = 0; c.gaps.forEach(([a, b]) => { if (a > x) c.segs.push([x, a]); x = b; }); if (x < 120) c.segs.push([x, 120]); });
const AR_SNOW = { x1: 0, y1: 0, x2: 120, y2: 9 };
const AR_SLAG = { x1: 1, y1: 27, x2: 40, y2: 49 };
const AR_STATION = { x1: 43, y1: 27, x2: 81, y2: 50 };
const AR_SCRAP = { x1: 84, y1: 27, x2: 119, y2: 50 };
const BH_SQUARE = { x1: 22, y1: 66, x2: 43, y2: 77 };
const AR_BUILDINGS = [
  mkB('prop_bh_house_0', 17.5, 66), mkB('prop_bh_inn', 22, 66, { label: 'THE PAID-UP PICK · INN', color: '#fde68a' }),
  mkB('prop_bh_hall', 28.6, 66, { label: "FREE MINERS' HALL", color: '#fdba74' }), mkB('prop_bh_store', 34.4, 66, { label: 'BRASSHOLLOW PROVISIONS', color: '#fde68a' }),
  mkB('prop_bh_house_1', 39.4, 66),
  mkB('prop_st_bunk', 44, 38), mkB('prop_st_bunk', 49, 38), mkB('prop_st_office', 63.5, 38, { label: 'DEEPVEIN DEBT OFFICE · STATION NINE', color: '#fca5a5' }), mkB('prop_st_bunk', 70.5, 38)
];
const BH_INN_DOOR = { x: 22 * TILE + 76, y: 66 * TILE + 18 };
const BH_STORE_DOOR = { x: 34.4 * TILE + 56, y: 66 * TILE + 18 };
const BH_HEARTH = { x: 32.5 * TILE, y: 71.4 * TILE, r: 58 };
const BH_WAYSHRINE = { x: 24.6 * TILE, y: 70.4 * TILE, r: 30, map: 'anvil_reaches', name: 'Brasshollow Wayshrine' };
const AR_ENTRY = { x: 59.5 * TILE, y: 86.2 * TILE };
const AR_LAMPS = [[23, 76.6], [42, 76.6], [23, 67.6], [42, 67.6], [47, 71.6], [53, 71.6], [56.4, 66], [62.6, 66], [56.4, 80], [62.6, 80],
  [56.4, 41.6], [62.6, 41.6], [56.4, 36.6], [62.6, 36.6], [17.2, 52.4], [13.2, 52.4]].map(([x, y]) => ({ x: x * TILE, y: y * TILE }));
const AR_SMELTERS = [[6, 31.2], [15, 29.6], [28, 31.2], [9, 42.4], [24, 44.4], [35, 34]].map(([x, y]) => ({ x: x * TILE, y: y * TILE }));
const AR_HEAPS = [[19, 33], [4, 46], [31.4, 43.6], [37, 47.4]].map(([x, y]) => ({ x: x * TILE, y: y * TILE }));
const AR_SCRAPS = [[88, 31], [96, 34], [106, 30], [114, 36], [92, 46], [110, 47], [102, 44], [117, 29.4]].map(([x, y]) => ({ x: x * TILE, y: y * TILE }));
const AR_POOLS = [[11, 36, 40], [20, 47.4, 34], [33, 29, 30], [3, 40, 26]];
const AR_CARTS_DECOR = [[47, 46.7], [53, 46.7], [68, 46.7], [74, 46.7]].map(([x, y]) => ({ x: x * TILE, y: y * TILE }));
const AR_HEADFRAME = { x: 77.6 * TILE, y: 38 * TILE };
const AR_SHAFT = { x: 59.5 * TILE, y: 6.6 * TILE };
const AR_BOULDERS = [[70, 62], [86, 58], [102, 66], [94, 78], [110, 84], [76, 84], [46, 86], [34, 84], [8, 62], [6, 80], [40, 58], [80, 30], [44, 22], [72, 22], [88, 12], [12, 6], [108, 22], [30, 14]]
  .map(([x, y]) => ({ x: x * TILE, y: y * TILE }));
const AR_TREES = [];
(function seedPines() {
  let sd = 9091; const rand = () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; };
  const inR = (tx, ty, r, m = 0) => tx >= r.x1 - m && tx <= r.x2 + m && ty >= r.y1 - m && ty <= r.y2 + m;
  for (let i = 0; i < 300; i++) {
    const tx = 2 + Math.floor(rand() * 116), ty = 2 + Math.floor(rand() * 85), r = 22 + Math.floor(rand() * 10);
    if (AR_ROADS.some(q => inR(tx, ty, q, 2)) || inR(tx, ty, { x1: 10, y1: 54, x2: 46, y2: 80 }) || inR(tx, ty, AR_STATION, 1) || inR(tx, ty, AR_SLAG, 1) || inR(tx, ty, AR_SCRAP, 1)) continue;
    if (AR_CLIFFS.some(c => ty >= c.y1 - 2 && ty <= c.y2 + 1) || inR(tx, ty, { x1: 50, y1: 0, x2: 70, y2: 15 })) continue;
    if (ty > 54 && tx > 64 && rand() < 0.55) continue;   // the ram pastures stay open
    AR_TREES.push({ x: tx * TILE, y: ty * TILE, r, snow: ty < 11 });
  }
})();
const AR_SOLIDS = AR_BUILDINGS.map(b => ({ x: b.x + 2, y: b.y + 10, w: b.w - 4, h: b.h - 10 }))
  .concat(...AR_CLIFFS.map(c => c.segs.map(([a, b]) => ({ x: a * TILE, y: c.y1 * TILE + 6, w: (b - a) * TILE, h: (c.y2 - c.y1) * TILE - 10 }))))
  .concat(AR_SMELTERS.map(p => ({ x: p.x - 26, y: p.y - 22, w: 52, h: 22 })))
  .concat([{ x: AR_HEADFRAME.x - 36, y: AR_HEADFRAME.y - 20, w: 72, h: 20 }, { x: AR_SHAFT.x - 38, y: AR_SHAFT.y - 22, w: 76, h: 22 }]);
const northGateOpen = () => !!state.quests.completed.tv9_nine;
// v0.22 remap: Ironhearth's South Gate (Vale Road to Thornmere) opens once you have reached the Reeve (The Mill-Race Road turned in)
const southGateOpen = () => !!state.quests.completed.tv1_slide;
const AR_TOUGH = { hp: 3.2, dmg: 1.45, rareHp: 1.75 };   // Anvil Reaches enemies vs the base formula (rares: on top of their usual double health)

// ---------------- ASHEN QUARRY (v0.20 · Lv 15–18, tile coords) ----------------
// Shared ground east of Thornmere where the three cartels and the Halcyon Compact race for the last deposits. A terraced open
// pit: the Rim (Ashwatch, the Open Hearth militia outpost, north-west; rim works west), two Benches cut by Deepvein blasters,
// and the Ash Pit floor flooded with Fallow sludge, where the Plaugist live and the Assay House keeps its vault. The Halcyon
// Expedition Camp holds the east rim. Ramps (gaps in the wall bands) switchback down: north → west → north → floor.
const AQ_RINGS = [{ x1: 32, y1: 24, x2: 98, y2: 86 }, { x1: 39, y1: 31, x2: 91, y2: 79 }, { x1: 46, y1: 38, x2: 84, y2: 72 }];
const AQ_RAMPS = [[0, 'top', 41, 46], [0, 'right', 48, 54], [1, 'left', 49, 55], [1, 'bottom', 62, 68], [2, 'top', 62, 68], [2, 'right', 52, 57]];
const AQ_WALLS = [];   // wall bands (2 tiles thick) cut by the ramps: { x1, y1, x2, y2, side }
AQ_RINGS.forEach((r, i) => {
  const sides = { top: [r.x1, r.y1, r.x2, r.y1 + 2], bottom: [r.x1, r.y2 - 2, r.x2, r.y2], left: [r.x1, r.y1 + 2, r.x1 + 2, r.y2 - 2], right: [r.x2 - 2, r.y1 + 2, r.x2, r.y2 - 2] };
  for (const side in sides) {
    const [x1, y1, x2, y2] = sides[side], horiz = side === 'top' || side === 'bottom';
    const gaps = AQ_RAMPS.filter(g => g[0] === i && g[1] === side).map(g => [g[2], g[3]]).sort((p, q) => p[0] - q[0]);
    let s = horiz ? x1 : y1; const end = horiz ? x2 : y2;
    gaps.forEach(([ga, gb]) => { if (ga > s) AQ_WALLS.push(horiz ? { x1: s, y1, x2: ga, y2, side } : { x1, y1: s, x2, y2: ga, side }); s = gb; });
    if (s < end) AQ_WALLS.push(horiz ? { x1: s, y1, x2: end, y2, side } : { x1, y1: s, x2, y2: end, side });
  }
});
const AQ_ROADS = [
  { x1: 0, y1: 15, x2: 104, y2: 18 },    // the Rim Road: west from Thornmere's ridge road, past Ashwatch's gate, east to the Compact camp
  { x1: 41, y1: 18, x2: 46, y2: 26 },    // down to the first ramp
  { x1: 100, y1: 18, x2: 104, y2: 56 },  // the Compact's camp road
  { x1: 96, y1: 48, x2: 100, y2: 54 },   // camp spur onto the east ramp
  { x1: 14, y1: 18, x2: 18, y2: 86 },    // west rim track past the rim works
  { x1: 14, y1: 86, x2: 64, y2: 89 }     // south rim track (ends at the Drowned Basin cliffs)
];
const AQ_HAUL = [   // Deepvein haul roads down the benches (follow them to the floor)
  { x1: 34, y1: 27, x2: 46, y2: 30 }, { x1: 34.5, y1: 30, x2: 38, y2: 55 }, { x1: 38, y1: 50, x2: 42, y2: 54 }, { x1: 42, y1: 34, x2: 45.5, y2: 54 },
  { x1: 42, y1: 34, x2: 68, y2: 37 }, { x1: 62.5, y1: 37, x2: 67.5, y2: 41 }, { x1: 91, y1: 49, x2: 96, y2: 53 }, { x1: 85, y1: 52.5, x2: 91, y2: 56.5 }
];
const AQ_FORT = { x1: 4, y1: 2, x2: 30, y2: 14 };
const AQ_PALISADE = [{ x1: 3.5, y1: 1.6, x2: 30.5, y2: 2.2 }, { x1: 3.5, y1: 1.6, x2: 4.1, y2: 14.4 }, { x1: 29.9, y1: 1.6, x2: 30.5, y2: 14.4 },
  { x1: 3.5, y1: 13.8, x2: 14.6, y2: 14.4 }, { x1: 19.4, y1: 13.8, x2: 30.5, y2: 14.4 }];   // gate in the south wall at x 14.6–19.4
const AQ_CAMP = { x1: 101, y1: 24, x2: 119, y2: 72 };
const AQ_BUILDINGS = [
  mkB('prop_aq_inn', 5, 7.6, { label: 'THE PICKET · CANTEEN & INN', color: '#fde68a' }),
  mkB('prop_aq_command', 13.2, 7.6, { label: 'COMMAND POST · CAPT. MARR', color: '#fdba74' }),
  mkB('prop_aq_store', 20.6, 7.6, { label: 'ASHWATCH QUARTERMASTER', color: '#fde68a' }),
  mkB('prop_aq_assay', 61.4, 52, { label: 'THE ASSAY HOUSE · SEALED', color: '#fca5a5' })
];
const AQ_INN_DOOR = { x: 5 * TILE + 78, y: 7.6 * TILE + 18 };
const AQ_STORE_DOOR = { x: 20.6 * TILE + 70, y: 7.6 * TILE + 18 };
const AQ_HEARTH = { x: 16.2 * TILE, y: 11.0 * TILE, r: 58 };
const AQ_WAYSHRINE = { x: 9.6 * TILE, y: 10.6 * TILE, r: 30, map: 'ashen_quarry', name: 'Ashwatch Wayshrine' };
const AQ_ENTRY = { x: 2.6 * TILE, y: 16.5 * TILE };
const AQ_VAULT = { x: 64.0 * TILE, y: 52.6 * TILE };
const AQ_LAKE = { x: 65 * TILE, y: 63.5 * TILE, rx: 8.5 * TILE, ry: 3.6 * TILE };   // Fallow sludge: solid
const AQ_POOLS = [[51.5, 58, 26], [79, 49, 22], [55, 69, 20], [76, 61, 18]];   // little sludge pools (walkable, just grim)
const AQ_DECOR = [   // [prop, x, bottom y, solid?]
  ['prop_aq_tower', 12.8, 14.6, true], ['prop_aq_tower', 21.2, 14.6, true], ['prop_aq_tent_flag', 26.4, 13.2, true], ['prop_aq_tent', 27.8, 7.4, true], ['prop_aq_tent', 6.6, 13.4, true],
  ['prop_aq_shed', 8.5, 30, true], ['prop_aq_shed', 24.5, 42, true], ['prop_aq_shed', 8.5, 56, true], ['prop_aq_shed', 24, 70, true], ['prop_aq_shed', 36.6, 37.4, true],
  ['prop_aq_drillrig', 20, 28, true], ['prop_aq_drillrig', 10, 46, true], ['prop_aq_drillrig', 26, 58, true], ['prop_aq_drillrig', 12, 78, true],
  ['prop_aq_drillrig', 36.6, 66, true], ['prop_aq_drillrig', 72, 29, true], ['prop_aq_drillrig', 93.6, 40, true], ['prop_aq_drillrig', 87, 44, true], ['prop_aq_drillrig', 56, 76.6, true],
  ['prop_aq_htent', 106, 30, true], ['prop_aq_htent', 113, 30, true], ['prop_aq_htent', 108, 40, true], ['prop_aq_htent', 116, 44, true], ['prop_aq_htent', 105, 61, true], ['prop_aq_htent', 113, 65, true],
  ['prop_aq_lamptower', 103.8, 27, true], ['prop_aq_lamptower', 118, 36, true], ['prop_aq_lamptower', 106, 47, true], ['prop_aq_lamptower', 118, 57, true], ['prop_aq_lamptower', 110, 71, true],
  ['prop_aq_tripod', 110, 50], ['prop_aq_tripod', 115.4, 52.6], ['prop_halcrate', 108.4, 56.4, true], ['prop_halcrate', 114.6, 36.6, true], ['prop_halcrate', 103.4, 66.4, true],
  ['prop_aq_tripod', 106, 35], ['prop_aq_tripod', 114.4, 57.2], ['prop_aq_tripod', 108.6, 67.2],
  ['prop_aq_cellheap', 70.5, 45.6], ['prop_aq_cellheap', 56.5, 57.4], ['prop_aq_cellheap', 79, 69.4]
].map(([k, x, y, s]) => ({ k, x: x * TILE, y: y * TILE, solid: !!s }));
const AQ_TREES_DEAD = [];   // dead trees on the rim (decor, not solid)
(function seedDeadTrees() {
  let sd = 2027; const rand = () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; };
  const inR = (tx, ty, r, mg = 0) => tx >= r.x1 - mg && tx <= r.x2 + mg && ty >= r.y1 - mg && ty <= r.y2 + mg;
  for (let i = 0; i < 160 && AQ_TREES_DEAD.length < 34; i++) {
    const tx = 2 + rand() * 116, ty = 2 + rand() * 85;
    if (inR(tx, ty, AQ_RINGS[0], 1.5) || inR(tx, ty, AQ_CAMP, 1) || inR(tx, ty, { x1: 2, y1: 0, x2: 32, y2: 20 }) || AQ_ROADS.some(q => inR(tx, ty, q, 1.5))) continue;
    if (AQ_DECOR.some(d => Math.hypot(d.x / TILE - tx, d.y / TILE - ty) < 3)) continue;
    AQ_TREES_DEAD.push({ x: tx * TILE, y: ty * TILE, k: rand() < 0.5 ? 'prop_aq_deadtree' : 'prop_aq_deadtree_b' });
  }
})();
const AQ_BOULDERS = [[34, 8], [62, 10], [90, 12], [114, 14], [6, 38], [28, 30], [4, 64], [28, 80], [40, 88], [104, 80], [116, 84], [110, 76]].map(([x, y]) => ({ x: x * TILE, y: y * TILE }));
const AQ_LAMPS = [[14.2, 15.6], [19.8, 15.6], [6, 8.6], [29, 8.6], [40.4, 18.6], [46.6, 18.6], [99.4, 18.6], [104.6, 18.6]].map(([x, y]) => ({ x: x * TILE, y: y * TILE }));
const AQ_SOLIDS = AQ_BUILDINGS.map(b => ({ x: b.x + 2, y: b.y + 10, w: b.w - 4, h: b.h - 10 }))
  .concat(AQ_WALLS.map(w => ({ x: w.x1 * TILE, y: w.y1 * TILE - (w.side === 'top' ? 4 : 0), w: (w.x2 - w.x1) * TILE, h: (w.y2 - w.y1) * TILE - (w.side === 'top' ? 4 : 10) })))
  .concat(AQ_PALISADE.map(p => ({ x: p.x1 * TILE, y: p.y1 * TILE - 6, w: (p.x2 - p.x1) * TILE, h: (p.y2 - p.y1) * TILE + 6 })))
  .concat(AQ_DECOR.filter(d => d.solid).map(d => ({ x: d.x - 20, y: d.y - 14, w: 40, h: 12 })))
  .concat([{ x: AQ_LAKE.x - AQ_LAKE.rx * 0.95, y: AQ_LAKE.y - AQ_LAKE.ry * 0.55 - 14, w: AQ_LAKE.rx * 1.9, h: AQ_LAKE.ry * 1.1 },
    { x: AQ_LAKE.x - AQ_LAKE.rx * 0.7, y: AQ_LAKE.y - AQ_LAKE.ry * 0.9 - 14, w: AQ_LAKE.rx * 1.4, h: AQ_LAKE.ry * 1.8 }]);
const AQ_TOUGH = { hp: 3.9, dmg: 1.7, rareHp: 1.6 };   // a notch above the Reaches

const RR_INN_DOOR = { x: 56 * TILE + 70, y: 43 * TILE + 18 };
const WW_DEN_ROCK = { x: 19.2 * TILE, y: 16.6 * TILE, w: 9.6 * TILE, h: 3.8 * TILE };   // v0.16: the outcrop over Grimfang's Den
const SOLIDS = {
  ironhearth: IH_WALLS.concat(IH_BUILDINGS.map(b => ({ x: b.x + 2, y: b.y + 10, w: b.w - 4, h: b.h - 10 }))),
  whispering_woods: WW_BUILDINGS.map(b => ({ x: b.x + 2, y: b.y + 10, w: b.w - 4, h: b.h - 10 })).concat([WW_DEN_ROCK]),
  slagborn_hollow: [], grimfang_den: [], inn: [], shaft_nine: [],
  millward: MD_SOLIDS,
  anvil_reaches: AR_SOLIDS,
  ashen_quarry: AQ_SOLIDS,
  thornmere: TV_BUILDINGS.map(b => ({ x: b.x + 2, y: b.y + 10, w: b.w - 4, h: b.h - 10 }))
    .concat([[0, 58], [62, 100], [104, 120]].map(([a, b]) => ({ x: a * TILE, y: TV_RIVER.y1 * TILE - 6, w: (b - a) * TILE, h: (TV_RIVER.y2 - TV_RIVER.y1) * TILE - 4 })))
    .concat(TV_PYLONS.map(p => ({ x: p.x - 14, y: p.y - 10, w: 28, h: 10 })))
    .concat(TV_DECOR.filter(d => d.solid).map(d => ({ x: d.x - 22, y: d.y - 14, w: 44, h: 12 })))
    .concat([[TV_MILITIA.x1, TV_MILITIA.y1, TV_MILITIA.x2, TV_MILITIA.y1], [TV_MILITIA.x1, TV_MILITIA.y2, TV_MILITIA.x2, TV_MILITIA.y2], [TV_MILITIA.x2, TV_MILITIA.y1, TV_MILITIA.x2, TV_MILITIA.y2],
      [TV_MILITIA.x1, TV_MILITIA.y1, TV_MILITIA.x1, 26.6], [TV_MILITIA.x1, 29.6, TV_MILITIA.x1, TV_MILITIA.y2]].map(([a, b, c2, d]) => ({ x: a * TILE - 3, y: b * TILE - 8, w: (c2 - a) * TILE + 6, h: (d - b) * TILE + 10 }))),
  hearthgate: HG_WALLS.concat(HG_BUILDINGS.map(b => ({ x: b.x + 2, y: b.y + 10, w: b.w - 4, h: b.h - 10 })), [{ x: HG_TRAIN.x, y: HG_TRAIN.y + 30, w: HG_TRAIN.w, h: HG_TRAIN.h - 30 }])
};
const INNS = {
  // band = local talent level range (hires never exceed its top, nor your level); mix = odds of Green/Seasoned/Veteran/Elite
  ironhearth:   { id: 'ironhearth',   name: 'The Banked Ember', map: 'ironhearth',       door: IH_INN_DOOR, keeper: 'Innkeep Bramwell', band: [1, 20], mix: [15, 40, 30, 15], blurb: 'The capital draws the best blades in Kaldera.' },
  hearthgate:   { id: 'hearthgate', name: 'The Coal-Lamp Canteen', map: 'hearthgate', door: HG_INN_DOOR, keeper: 'Matron Hesk', barkeep: 'Pell, Canteen Cook', band: [1, 4], mix: [55, 40, 5, 0], blurb: 'Rail hands and farm kids looking for their first job.' },
  rangers_rest: { id: 'rangers_rest', name: "Ranger's Rest Lodge", map: 'whispering_woods', door: RR_INN_DOOR, keeper: 'Warden Ilse', barkeep: 'Corin, Lodge Cook', band: [1, 7], mix: [35, 45, 18, 2], blurb: 'Woodsfolk and wardens between patrols.' },
  thornmere:    { id: 'thornmere', name: 'The Millrace Inn', map: 'thornmere', door: TV_INN_DOOR, keeper: 'Widow Fenn', band: [6, 12], mix: [25, 45, 24, 6], blurb: 'Vale militia and caravan guards, hardened by the Grid.' },
  ashwatch:     { id: 'ashwatch', name: 'The Picket', map: 'ashen_quarry', door: AQ_INN_DOOR, keeper: 'Sergeant-Cook Hallam', band: [12, 18], mix: [8, 38, 40, 14], blurb: 'Militia off watch, quarry hands between shifts and the odd Hajat caravan guard. Hardy, and they know the benches.' },
  brasshollow:  { id: 'brasshollow', name: 'The Paid-Up Pick', map: 'anvil_reaches', door: BH_INN_DOOR, keeper: 'Innkeep Dorrit Vane', band: [10, 17], mix: [15, 42, 33, 10], blurb: 'Free miners and Open Hearth smiths who know every switchback on the mountain.' }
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
const WW_DEN_MOUTH  = { x: 24 * TILE, y: 21 * TILE };   // v0.16: the cave mouth into Grimfang's Den
const WW_WAYSHRINE  = { x: 55.5 * TILE, y: 50 * TILE, r: 30, map: 'whispering_woods', name: "Ranger's Rest Wayshrine" };

// Portals / Zone Transitions
const PORTALS = [
  { id: 'ih_to_ww', map: 'ironhearth',       x: 2.5 * TILE, y: 18.5 * TILE, r: 36, toMap: 'whispering_woods', toX: 114 * TILE, toY: 45 * TILE, label: '[E / A] Exit Gatewall to Whispering Woods', pill: '[E / A] Whispering Woods', icon: '🌲' },
  { id: 'ww_to_ih', map: 'whispering_woods', x: 117 * TILE, y: 45 * TILE, r: 36, toMap: 'ironhearth',       toX: 5.5 * TILE, toY: 18.5 * TILE, label: '[E / A] Enter Ironhearth Gatewall',         pill: '[E / A] Ironhearth',       icon: '🏰' },
  { id: 'ww_to_sh', map: 'whispering_woods', x: 18 * TILE,  y: 72 * TILE, r: 36, toMap: 'slagborn_hollow',  toX: SH.entry.x, toY: SH.entry.y, label: '[E / A] Enter Slagborn Hollow (Lv 6–8)',    pill: '[E / A] Slagborn Hollow',  icon: '⛏️' },
  { id: 'ih_to_hg', map: 'ironhearth',       x: 46.9 * TILE, y: 18.5 * TILE, r: 36, toMap: 'hearthgate',       toX: 3.5 * TILE, toY: 14.5 * TILE, label: '[E / A] East Gate to Hearthgate Rail Yard',  pill: '[E / A] Rail Yard', icon: '🚂' },
  { id: 'hg_to_ih', map: 'hearthgate',       x: 1.4 * TILE,  y: 14.5 * TILE, r: 36, toMap: 'ironhearth',       toX: 44.4 * TILE, toY: 18.5 * TILE, label: '[E / A] Enter Ironhearth (East Gate)',      pill: '[E / A] Ironhearth', icon: '🏰' },
  { id: 'ww_to_tv', map: 'whispering_woods', x: 68 * TILE, y: 84.6 * TILE, r: 36, toMap: 'thornmere', toX: 60 * TILE, toY: 4.6 * TILE, label: '[E / A] Take the vale road to Thornmere Vale (Lv 7–12)', pill: '[E / A] Thornmere Vale', icon: '🌾',
    locked: () => !slideClear(), lockedLabel: 'Rockslide: the vale road is blocked', lockedMsg: '🪨 The rockslide still blocks the vale road. Lamplighter Tessa at Ranger’s Rest knows who’s clearing it.' },
  { id: 'tv_to_ww', map: 'thornmere',        x: 60 * TILE, y: 1.7 * TILE, r: 36, toMap: 'whispering_woods', toX: 68 * TILE, toY: 82.4 * TILE, label: '[E / A] North to Whispering Woods', pill: '[E / A] Whispering Woods', icon: '🌲' },
  { id: 'sh_to_ww', map: 'slagborn_hollow',  x: SH.exit.x, y: SH.exit.y, r: 36, toMap: 'whispering_woods', toX: 21 * TILE,  toY: 72 * TILE, label: '[E / A] Exit to Cinder Run',                pill: '[E / A] Exit Shaft',       icon: '🚪' },
  { id: 'tv_to_md', map: 'thornmere', x: 99.1 * TILE, y: 61.6 * TILE, r: 30, toMap: 'millward', toX: MD.entry.x, toY: MD.entry.y, label: '[E / A] Drop down the coal chute: Millward Depot (Lv 10–12 · party of 3)', pill: '[E / A] Coal Chute', icon: '⛏️', dungeon: true,
    locked: () => !state.quests.completed.tv7_depot, lockedLabel: 'Coal chute: jammed solid', lockedMsg: '⛏️ The coal chute is jammed with clinker. Reeve Maddock wants you to look at the depot doors first, then find Signalman Osk.' },
  { id: 'md_to_tv', map: 'millward', x: MD.chute.x, y: MD.chute.y + 14, r: 34, toMap: 'thornmere', toX: 97.2 * TILE, toY: 62.6 * TILE, label: '[E / A] Climb the chute back to Millward Yard', pill: '[E / A] Climb Out', icon: '🪜' },
  // v0.16 Grimfang's Den is a cave now
  { id: 'ww_to_gd', map: 'whispering_woods', x: WW_DEN_MOUTH.x, y: WW_DEN_MOUTH.y + 6, r: 30, toMap: 'grimfang_den', toX: GD.entry.x, toY: GD.entry.y, label: "[E / A] Enter Grimfang's Den (Lv 4–5 cave)", pill: '[E / A] Enter Den', icon: '🕳️' },
  { id: 'gd_to_ww', map: 'grimfang_den', x: GD.exit.x, y: GD.exit.y, r: 34, toMap: 'whispering_woods', toX: WW_DEN_MOUTH.x, toY: WW_DEN_MOUTH.y + 1.6 * TILE, label: '[E / A] Climb out to the Whispering Woods', pill: '[E / A] Leave Den', icon: '🌲' },
  // v0.14 Anvil Reaches: the North Gate at the top of Ironhearth's alley
  { id: 'ih_to_ar', map: 'ironhearth', x: 22.5 * TILE, y: 1.5 * TILE, r: 36, toMap: 'anvil_reaches', toX: AR_ENTRY.x, toY: AR_ENTRY.y, label: '[E / A] North Gate: the Ore Road to the Anvil Reaches (Lv 12–17)', pill: '[E / A] Anvil Reaches', icon: '⛰️',
    locked: () => !northGateOpen(), lockedLabel: 'North Gate: barred by the Gatewall watch', lockedMsg: '🚧 The North Gate stays barred. The watch opens it for nobody without the Reeve of Thornmere’s word, and he wants Millward dealt with first.' },
  // v0.18 Shaft Nine: the cage lift runs once the chain is cut
  { id: 'ar_to_sn', map: 'anvil_reaches', x: AR_SHAFT.x, y: AR_SHAFT.y + 48, r: 30, toMap: 'shaft_nine', toX: SN.entry.x, toY: SN.entry.y, label: '[E / A] Ride the cage lift down Shaft Nine (Lv 16–18 · party of 3)', pill: '[E / A] Cage Lift', icon: '⛓️',
    locked: () => !snLiftOpen(), lockedLabel: 'Cage lift: chained shut', lockedMsg: '⛓️ Cartel chain and a Deepvein seal hold the cage. Forewoman Hild Torin in Brasshollow is working on it.' },
  { id: 'sn_to_ar', map: 'shaft_nine', x: SN.exit.x, y: SN.exit.y + 20, r: 34, toMap: 'anvil_reaches', toX: AR_SHAFT.x, toY: AR_SHAFT.y + 74, label: '[E / A] Ride the cage up to the shaft head', pill: '[E / A] Surface', icon: '⛓️' },
  { id: 'tv_to_aq', map: 'thornmere', x: 118.8 * TILE, y: 16.5 * TILE, r: 36, toMap: 'ashen_quarry', toX: AQ_ENTRY.x, toY: AQ_ENTRY.y, label: '[E / A] East along the ridge road: Ashen Quarry (Lv 15–18)', pill: '[E / A] Ashen Quarry', icon: '⛰️' },
  { id: 'aq_to_tv', map: 'ashen_quarry', x: 0.9 * TILE, y: 16.5 * TILE, r: 36, toMap: 'thornmere', toX: 116.6 * TILE, toY: 16.5 * TILE, label: '[E / A] West to Thornmere Vale', pill: '[E / A] Thornmere Vale', icon: '🌾' },
  { id: 'ar_to_ih', map: 'anvil_reaches', x: 59.5 * TILE, y: 88.7 * TILE, r: 36, toMap: 'ironhearth', toX: 22.5 * TILE, toY: 4.2 * TILE, label: '[E / A] South through the North Gate to Ironhearth', pill: '[E / A] Ironhearth', icon: '🏰' }
];


// ---------------- TREES (v0.13.1) ----------------
// Each tree: sprite (small/large) and a scale, so the woods mix saplings and old giants (about 1.2–2.3 characters tall).
// The trunk is solid; the canopy is drawn in depth order, so walking north of a tree puts you behind its leaves.
const TREE_SETS = { whispering_woods: WW_TREES, thornmere: TV_TREES, ironhearth: IH_GARDEN_TREES, anvil_reaches: AR_TREES };
(function sizeTrees() {
  for (const k in TREE_SETS) TREE_SETS[k].forEach(t => {
    const h = Math.abs(Math.sin(t.x * 12.9898 + t.y * 78.233) * 43758.5453) % 1;
    t.big = k !== 'ironhearth' && (t.r || 22) >= 27;
    t.s = t.big ? 2.4 + h * 1.1 : 2.1 + h * 0.8;
    if (k === 'anvil_reaches') { t.pine = true; t.s = t.big ? 2.0 + h * 0.8 : 1.9 + h * 0.7; }   // pines: tall and narrow
    t.base = t.y + 24;
  });
})();
const SOLIDS_BASE = {};
// called after spawning: drop any tree that would trap a node, quest object, NPC, portal, door or enemy spawn, then make the trunks solid
function settleTrees() {
  for (const map in TREE_SETS) {
    const list = TREE_SETS[map], keep = [];
    const pts = [...state.nodes.filter(n => n.map === map),
      ...WORLD_OBJECTS.filter(o => o.map === map), ...QUEST_GIVERS.filter(n => n.map === map), ...PORTALS.filter(p => p.map === map),
      ...Object.values(INNS).filter(i => i.map === map).map(i => i.door), ...VENDORS.filter(v => v.map === map).map(v => v.door),
      ...[IH_WAYSHRINE, WW_WAYSHRINE, TV_WAYSHRINE, WW_CAMPFIRE, TV_HEARTH, BH_WAYSHRINE, BH_HEARTH].filter(w => !w.map || w.map === map)];
    const homes = state.enemies.filter(e => e.map === map);
    for (const t of list) if (!pts.some(p => p && Math.hypot(p.x - t.x, p.y - t.base) < 62) && !homes.some(e => Math.hypot(e.homeX - t.x, e.homeY + 14 - t.base) < 34)) keep.push(t);
    list.length = 0; keep.forEach(t => list.push(t));
    if (!SOLIDS_BASE[map]) SOLIDS_BASE[map] = (SOLIDS[map] || []).slice();
    SOLIDS[map] = SOLIDS_BASE[map].concat(list.map(t => { const w = Math.round(6 * t.s) - 2; return { x: t.x - w / 2, y: t.base - 12, w, h: 12, tree: true }; }));
  }
}
function drawTree(t) {
  // you (or a party member) behind the leaves: the canopy fades so you never lose your character
  const hw = (t.pine ? (t.big ? 11 : 8) : t.big ? 14 : 11) * t.s, top = t.base - (t.pine ? (t.big ? 38 : 28) : t.big ? 32 : 26) * t.s;
  const hid = state.party.some(m => m.hp > 0 && m.y < t.base - 10 && m.y + 14 > top && Math.abs(m.x - t.x) < hw);
  if (hid) ctx.globalAlpha = 0.45;
  const ok = drawProp(treeKey(t), t.x, t.base, t.s);
  ctx.globalAlpha = 1; if (ok) return;
  ctx.fillStyle = '#451a03'; ctx.fillRect(t.x - 2.5 * t.s, t.base - 9 * t.s, 5 * t.s, 9 * t.s);
  ctx.fillStyle = '#166534'; ctx.beginPath(); ctx.arc(t.x, t.base - 16 * t.s, 10 * t.s, 0, Math.PI * 2); ctx.fill();
}

// Deepvein Shift Ledger (spawns in Slagborn Hollow after Foreman Varek falls)
const SHIFT_LEDGER = { map: 'slagborn_hollow', x: 80.6 * TILE, y: 16 * TILE, r: 28 };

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
    x: 15.75 * TILE, y: 17.7 * TILE, kind: 'npc', prof: 'herbalism',
    idleLine: 'Real Hearthbloom tinctures beat cartel cell-tonics every day of the week—and leave no Fallow behind.'
  },
  {
    id: 'dunn', map: 'ironhearth', name: 'Forgemaster Dunn', title: 'Forge Row · Mining & Smithing',
    assetKey: 'npc_dunn', icon: '⚒️', color: '#fbbf24', accent: '#7a3e2c',
    x: 30.3 * TILE, y: 17.75 * TILE, kind: 'npc', prof: 'mining',
    idleLine: 'Copper teaches patience, iron teaches respect. Cartel alloy teaches you to check your receipts.'
  },
  {
    id: 'ansel', map: 'ironhearth', name: 'Shrinekeeper Ansel', title: 'Shrine Square · Essence & Hearthwright',
    assetKey: 'npc_ansel', icon: '🔮', color: '#c084fc', accent: '#7a2a20',
    x: 21.4 * TILE, y: 28.2 * TILE, kind: 'npc', prof: 'essence',
    idleLine: 'Every shrine sheds a little warmth. Catch it before it fades, and it will hold a blade’s edge for a year.'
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
  {   // v0.17: the Cons' teacher works the alley behind the Quartermaster
    id: 'vess', map: 'ironhearth', name: 'Vess', title: 'Back-Alley Trainer · All Disciplines',
    assetKey: 'npc_vess', icon: '🪙', color: '#a78bfa', accent: '#2e1065',
    x: 21.4 * TILE, y: 12.3 * TILE, kind: 'trainer',
    idleLine: 'Kova teaches you to stand in front of the trouble. I teach you to be standing behind it. Same fee.'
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
  },
  // ---- Thornmere Vale ----
  { id: 'reeve', map: 'thornmere', name: 'Reeve Maddock', title: 'Reeve of Thornmere Crossing', assetKey: 'npc_reeve', icon: '📜', color: '#fbbf24', accent: '#7a3224',
    x: 71.9 * TILE, y: 24.7 * TILE, kind: 'npc', idleLine: 'Thornmere fed Ironhearth through three bad winters. We\'d like to think Ironhearth remembers.' },
  { id: 'tvboard', map: 'thornmere', name: 'Thornmere Notice Post', title: 'The Reeve\'s Warrants', assetKey: 'npc_board', icon: '📋', color: '#38bdf8', accent: '#1e3a8a',
    x: 56.6 * TILE, y: 24.8 * TILE, kind: 'board', idleLine: 'Lost sheep, a stolen cart, and three warrants with the Reeve\'s seal pressed in hard.' },
  { id: 'sesh', map: 'thornmere', name: 'Sesh-Ri', title: 'Hajat Assayer · Tamar Caravans', assetKey: 'npc_sesh', icon: '🔍', color: '#a3e635', accent: '#7a5a2e',
    x: 67.4 * TILE, y: 33.4 * TILE, kind: 'npc', idleLine: 'Glass, water-rights and honest measures. The Grid sells none of the three.' },
  { id: 'brask', map: 'thornmere', name: 'Sergeant Brask', title: 'Crossing Militia · Trainer', assetKey: 'npc_brask', icon: '🛡️', color: '#86efac', accent: '#14532d',
    x: 76.8 * TILE, y: 29.4 * TILE, kind: 'trainer', idleLine: 'Kova drilled me for six years. I drill farmers for six weeks. Guess which one hits harder.' },
  { id: 'pell', map: 'thornmere', name: 'Pell Ashby', title: 'Bramblewick Farm', assetKey: 'npc_pell', icon: '🌾', color: '#d9bf5a', accent: '#6b4a2c',
    x: 29.2 * TILE, y: 65.2 * TILE, kind: 'npc', idleLine: 'Four generations on this land and it\'s never once tried to eat us. Until now.' },
  { id: 'osk', map: 'thornmere', name: 'Signalman Osk', title: 'Millward Depot (in hiding)', assetKey: 'npc_osk', icon: '🚦', color: '#f87171', accent: '#1e3a8a',
    x: 86.6 * TILE, y: 50.4 * TILE, kind: 'npc', idleLine: 'Twenty years I signalled trains into that shed. Now I count Wardens.' },
  // ---- v0.14 profession trainers in the smaller towns (craft next to any trainer of your profession)
  { id: 'abra', map: 'thornmere', name: 'Hedgewife Abra', title: 'Thornmere · Herbalism & Apothecary', assetKey: 'npc_abra', icon: '🌿', color: '#4ade80', accent: '#3f6a2e',
    x: 48.4 * TILE, y: 29.6 * TILE, kind: 'npc', prof: 'herbalism', idleLine: 'Mira taught me the Hearthbloom. The Blightcap I taught myself, the hard way.' },
  { id: 'tobin', map: 'thornmere', name: 'Quarryman Tobin', title: 'Thornmere · Mining & Smithing', assetKey: 'npc_tobin', icon: '⛏️', color: '#fbbf24', accent: '#5a4a3a',
    x: 44.6 * TILE, y: 23.6 * TILE, kind: 'npc', prof: 'mining', idleLine: 'Iron in the ridge, silver under the depot. Meridian only ever wanted the cells.' },
  { id: 'iselle', map: 'thornmere', name: 'Lampwright Iselle', title: 'Thornmere · Essence & Hearthwright', assetKey: 'npc_iselle', icon: '🔮', color: '#c084fc', accent: '#3a4a6a',
    x: 57.1 * TILE, y: 34.0 * TILE, kind: 'npc', prof: 'essence', idleLine: 'Vale motes drift off the hearth like sparks off a forge. Catch them before the Grid does.' },
  // ---- v0.14 Anvil Reaches

  // ---- ASHEN QUARRY (v0.20) ----
  { id: 'marr', map: 'ashen_quarry', name: 'Captain Ysolde Marr', title: 'Ashwatch · Open Hearth Militia', assetKey: 'npc_aq_marr', icon: '🛡️', color: '#fb923c', accent: '#8d929e',
    x: 15.2 * TILE, y: 8.9 * TILE, kind: 'npc', get idleLine() { return state.quests.completed.aq11_vault ? 'Three seals and a sun on one door. Get ready. When that door opens, every cartel in Kaldera will want to be standing in front of it.' : 'Ashwatch holds the rim for the Open Hearth. Nobody owns this pit. That is the problem, and it is about to get worse.'; } },
  { id: 'kesh', map: 'ashen_quarry', name: 'Kesh-Tamar', title: 'Hajat Assayer · Tamar Caravans', assetKey: 'npc_aq_kesh', icon: '⚖️', color: '#fdba74', accent: '#3a6a8a',
    x: 23.0 * TILE, y: 12.4 * TILE, kind: 'npc', idleLine: 'Sesh-Ri is my cousin. She weighs gossip. I weigh rock. Both of us are worried.' },
  { id: 'aqboard', map: 'ashen_quarry', name: 'Ashwatch Duty Board', title: 'Militia Warrants', assetKey: 'npc_board', icon: '📋', color: '#38bdf8', accent: '#1e3a8a',
    x: 19.0 * TILE, y: 9.6 * TILE, kind: 'board', idleLine: 'Watch rotas, ration counts, and a long list of things not to touch in the pit.' },
  { id: 'orrin', map: 'ashen_quarry', name: 'Field-Medic Orrin', title: 'Ashwatch · Herbalism & Apothecary', assetKey: 'npc_aq_orrin', icon: '🌿', color: '#4ade80', accent: '#5a7a4a',
    x: 6.6 * TILE, y: 10.9 * TILE, kind: 'npc', prof: 'herbalism', idleLine: 'Crag sage grows in the ash if you know where the wind drops it. Half my kit is sage. The other half is bandages.' },
  { id: 'gruda', map: 'ashen_quarry', name: 'Sapper Gruda', title: 'Ashwatch · Mining & Smithing', assetKey: 'npc_aq_gruda', icon: '⛏️', color: '#fbbf24', accent: '#6a5a46',
    x: 25.8 * TILE, y: 10.2 * TILE, kind: 'npc', prof: 'mining', idleLine: 'Deepvein blasts the benches like they’re late for something. Slagsteel runs in the scars. Pick it before they bury it.' },
  { id: 'teo', map: 'ashen_quarry', name: 'Lampwarden Teo', title: 'Ashwatch · Essence & Hearthwright', assetKey: 'npc_aq_teo', icon: '🔮', color: '#c084fc', accent: '#3a3a5a',
    x: 10.4 * TILE, y: 12.6 * TILE, kind: 'npc', prof: 'essence', idleLine: 'Forge motes drift up out of the pit at night. The Compact’s lamps draw them like moths. I draw them better.' },
  { id: 'corik', map: 'ashen_quarry', name: 'Blastman Corik', title: 'Ex-Deepvein · The West Bench', assetKey: 'npc_aq_corik', icon: '🧨', color: '#fca5a5', accent: '#3f6a8a',
    x: 36.6 * TILE, y: 39.2 * TILE, kind: 'npc', idleLine: 'I cut the patch off my coat with my own knife. Best thing I ever blew up.' },
  { id: 'wren', map: 'ashen_quarry', name: 'Wren of the Ash', title: 'Plaugist · Water-Carrier', assetKey: 'npc_aq_wren', icon: '🏺', color: '#bef264', accent: '#6a6252',
    x: 72.5 * TILE, y: 35.8 * TILE, kind: 'npc', get idleLine() { return state.quests.completed.aq10_mother ? 'She sleeps now. The others are quieter. I still carry water. Somebody has to.' : 'Don’t look at my hands. Look at the water. Clean water is the only thing anybody down here wants.'; } },
  { id: 'hild', map: 'anvil_reaches', name: 'Forewoman Hild Torin', title: "Brasshollow · Free Miners' Hall", assetKey: 'npc_hild', icon: '⛏️', color: '#fb923c', accent: '#3f8f5a',
    x: 30.6 * TILE, y: 68.2 * TILE, kind: 'npc', get idleLine() { return state.quests.completed.ar15_down ? 'Bram sleeps fourteen hours a day and eats like a furnace. The Free Miners’ Hall has never been this loud. Thank you.' : 'My brother went down Shaft Nine with five others and the cartel wrote them off as yield loss. I never signed that.'; } },
  { id: 'bram', map: 'anvil_reaches', name: 'Bram Torin', title: 'Brasshollow · Back from Shaft Nine', assetKey: 'sprite_miner0', icon: '⛏️', color: '#86efac', accent: '#14532d',   // v0.18
    x: 28.2 * TILE, y: 69 * TILE, kind: 'npc', hidden: () => !state.quests.completed.ar15_down,
    idleLine: 'Nine years of their silver. The light up here hurts. I don’t care. Leave the door open, would you?' },
  { id: 'brin', map: 'anvil_reaches', name: 'Brin Torin', title: 'Lookout · Slag Terraces', assetKey: 'npc_brin', icon: '🔭', color: '#fdba74', accent: '#6a5a3e',
    x: 20.2 * TILE, y: 49.2 * TILE, kind: 'npc', idleLine: 'Aunt Hild says I watch. So I watch. Smelters pour every forty breaths. Hounds come running when they do.' },
  { id: 'mott', map: 'anvil_reaches', name: 'Quiet Mott', title: 'Debt-Miner · Station Nine', assetKey: 'npc_mott', icon: '🏷️', color: '#cbd5e1', accent: '#5a5048',
    x: 44.6 * TILE, y: 48 * TILE, kind: 'npc', idleLine: 'Tag four-four-one. Owe them eleven years. Talk low.' },
  { id: 'slagg', map: 'anvil_reaches', name: 'Slagg', title: 'Firstforged · The Scrapfield', assetKey: 'npc_slagg', icon: '🔥', color: '#fbbf24', accent: '#6a4426',
    x: 86.4 * TILE, y: 44.4 * TILE, kind: 'npc', get idleLine() { return state.quests.completed.ar15_down ? 'THE DOOR IS OPEN. I HELD IT SHUT FOR THEM FOR NINE YEARS. NOW I HOLD IT OPEN. IT IS LIGHTER.' : 'I WAS BUILT TO HOLD A DOOR. THEY TOLD ME TO HOLD IT SHUT. I STILL REMEMBER WHO WAS ON THE OTHER SIDE.'; } },
  { id: 'ketta', map: 'anvil_reaches', name: 'Drillwarden Ketta', title: 'Brasshollow · Trainer', assetKey: 'npc_ketta', icon: '🔨', color: '#86efac', accent: '#14532d',
    x: 41.4 * TILE, y: 73.6 * TILE, kind: 'trainer', idleLine: 'Kova sends me her worst. I send them back up the mountain. Most of them come down again.' },
  { id: 'bhboard', map: 'anvil_reaches', name: 'Brasshollow Notice Stone', title: "The Free Miners' Warrants", assetKey: 'npc_board', icon: '📋', color: '#38bdf8', accent: '#1e3a8a',
    x: 39.8 * TILE, y: 68.8 * TILE, kind: 'board', idleLine: 'Carved, not pinned: the wind up here takes paper. Bounties, a lost goat, a wedding.' },
  { id: 'venn', map: 'anvil_reaches', name: 'Crag-Herbalist Venn', title: 'Brasshollow · Herbalism & Apothecary', assetKey: 'npc_venn', icon: '🌿', color: '#4ade80', accent: '#5a4a3a',
    x: 25.6 * TILE, y: 75.4 * TILE, kind: 'npc', prof: 'herbalism', idleLine: 'Crag Sage grows where nothing else will. Bitter as a foreman, and twice as useful.' },
  { id: 'durra', map: 'anvil_reaches', name: 'Seam-Boss Durra', title: 'Brasshollow · Mining & Smithing', assetKey: 'npc_durra', icon: '⛏️', color: '#fbbf24', accent: '#6a4a3a',
    x: 31.6 * TILE, y: 75.6 * TILE, kind: 'npc', prof: 'mining', idleLine: 'Slagsteel is what you get when the smelters run too hot. The cartel calls it waste. I call it the best blade metal in Kaldera.' },
  { id: 'maelis', map: 'anvil_reaches', name: 'Forge-Sister Maelis', title: 'Brasshollow · Essence & Hearthwright', assetKey: 'npc_maelis', icon: '🔮', color: '#c084fc', accent: '#6a241c',
    x: 37.6 * TILE, y: 75.4 * TILE, kind: 'npc', prof: 'essence', idleLine: 'A forge mote is a hearth’s spark that forgot to go out. They gather where the smelters breathe.' },
  { id: 'osk_depot', map: 'millward', name: 'Signalman Osk', title: 'Coal Bunker · Millward Depot', assetKey: 'npc_osk', icon: '🚦', color: '#f87171', accent: '#1e3a8a',
    x: 5.4 * TILE, y: 28.4 * TILE, kind: 'npc', idleLine: 'That console by the chute is my old lever frame. Throw the big red one and the whole shed starts over. Don’t ask how.' }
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
      progress: 'Grimfang’s Den is a cave in the north-west corner of the Whispering Woods. Grimfang waits in the lair at the very bottom. Interrupt its Rending Howl!',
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
      progress: 'Slagborn Hollow lies at the western end of Cinder Run. Hold the target button [TGT / R1] to break off and pull your party out of Earthshatter!',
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
      progress: 'Follow the north-west branch of Lamplight Road to the cave mouth in the hollow. Inside, a side tunnel to the north leads to the spring. It glows sickly green.',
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
      turnIn: 'Thornmere? The road runs south past Cinder Run, down to the old mill-race. A rockslide has it shut. The rail crew could use a strong back. Talk to me again when you’re ready to go.'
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
// ---------------- v0.10: Thornmere Vale (Lv 7-12) ----------------
// Story: Meridian seized Millward Depot, is draining Thornmere's Hearthcraft through its pylons into new "draw-cells",
// and dumps the spent cells in the Seep. Chains: Reeve (story) · Pell (farms) · Sesh-Ri (assay & the recharge secret) · Osk (the yard) · board.
const valeGear = (slot, rarity, names) => () => {
  const cls = getPlayer().cls, it = makeItem(cls, slot, rarity, Math.max(7, state.level), typeof names === 'string' ? names : gearName(names, cls, slot));
  it.uid = 'q_' + Date.now() + '_' + Math.floor(Math.random() * 999); if (slot === 'ring') it.classes = null; return it;
};
Object.assign(QUEST_DEFS, {
  tv1_slide: {
    id: 'tv1_slide', title: 'The Mill-Race Road', giverId: 'tessa', turnInId: 'reeve', type: 'story', repeatable: false, prereq: 'q_thornmere',
    objectives: [
      { id: 'rubble', type: 'inspect', target: 'rubble', label: 'Rockslide boulders shifted (end of the south road)', required: 3 },
      { id: 'crossing', type: 'visit', target: 'tv_crossing', label: 'Reach Thornmere Crossing', required: 1 }
    ],
    dialogue: {
      offer: 'The rail crew’s been picking at that rockslide for a week. Follow the south branch past Cinder Run to the very end and help them shift the three big boulders. Then go on down to Thornmere Crossing. Reeve Maddock should hear that Ironhearth hasn’t forgotten them.',
      progress: 'The rockslide is at the far south end of the road, past Cinder Run. Shift the boulders, then follow the vale road south.',
      turnIn: 'Tessa sent you? Then the road’s open, and someone up north still remembers we’re here. Welcome to Thornmere. Mind where you step. The fields bite now.'
    },
    rewards: { gold: 45, tokens: 0, potions: 1, mats: null, gear: null }
  },
  tv2_power: {
    id: 'tv2_power', title: 'Throttled', giverId: 'reeve', type: 'story', repeatable: false, prereq: 'tv1_slide',
    objectives: [
      { id: 'meter', type: 'inspect', target: 'meter', label: 'Meridian throttle boxes smashed', required: 3 },
      { id: 'warden', type: 'kill', target: 'warden', label: 'Line Wardens driven off', required: 4 }
    ],
    dialogue: {
      offer: 'Meridian ran their pylons along our ridge last spring, "to bring the Grid to Thornmere". Now they throttle our lamps every night to keep the price up. Their lock-boxes sit under the first pylons east of here. Smash three, and show their Line Wardens we notice.',
      progress: 'Follow the ridge road east from the Crossing. The throttle boxes sit under the first three pylons.',
      turnIn: 'Lights in every window tonight. They’ll fix it by morning, but for one night Thornmere remembered what a lamp is for.'
    },
    rewards: { gold: 50, tokens: 0, potions: 0, mats: null, gear: valeGear('armor', 'uncommon', { vanguard: 'Crossing Militia Hauberk', arcanist: 'Lamplit Robe', mender: 'Reeve’s Jerkin' }) }
  },
  tv_b1: {
    id: 'tv_b1', title: 'Thorns in the Furrows', giverId: 'pell', type: 'story', repeatable: false, prereq: 'tv1_slide',
    objectives: [{ id: 'thorn', type: 'kill', target: 'thornling', label: 'Thornlings cut down', required: 6 }],
    dialogue: {
      offer: 'Those aren’t weeds. Three weeks ago the east field started sprouting stalks that get up and walk. They’ve already put my hound in the ground. Cut six of them down before they reach the house.',
      progress: 'The Thornlings walk the grey fields east and south of the farm track.',
      turnIn: 'Six. Burn the stalks or they stand back up. ...Thank you. Truly.'
    },
    rewards: { gold: 40, tokens: 0, potions: 0, mats: null, gear: valeGear('weapon', 'uncommon', { vanguard: 'Hedge-Cutter’s Blade', arcanist: 'Rowan Stave', mender: 'Thresher’s Flail' }) }
  },
  tv_bounty1: {
    id: 'tv_bounty1', title: 'Warrant: Briar Wolves', giverId: 'tvboard', type: 'bounty', repeatable: false, prereq: 'tv1_slide',
    objectives: [{ id: 'briar', type: 'kill', target: 'briarwolf', label: 'Briar Wolves culled in the North Meadow', required: 6 }],
    dialogue: {
      offer: 'WARRANT (Reeve’s seal): Briar wolves are taking sheep from the North Meadow, west of the vale road. Cull six. Payment on return.',
      progress: 'The North Meadow lies west of the vale road, north of the river.',
      turnIn: 'Warrant stamped. The shepherds will sleep tonight.'
    },
    rewards: { gold: 45, tokens: 0, potions: 1, mats: null, gear: null }
  },
  tv3_osk: {
    id: 'tv3_osk', title: 'The Last Signalman', giverId: 'reeve', turnInId: 'osk', type: 'story', repeatable: false, prereq: 'tv2_power',
    objectives: [
      { id: 'yard', type: 'visit', target: 'tv_yard', label: 'Reach Millward Yard', required: 1 },
      { id: 'osk', type: 'talk', target: 'osk', label: 'Find Signalman Osk', required: 1 }
    ],
    dialogue: {
      offer: 'Millward Depot was ours: the last rail yard the Open Hearth ran this side of the Greyspine. Two weeks ago Meridian walked in with a writ and a wall of Line Wardens, and nobody’s come out since. One signalman got word to us. Osk. He’s hiding by the yard, south of the east bridge. Find him.',
      progress: 'Take the ridge road east, cross the east bridge and follow the road south to Millward Yard. Osk hides by the shed at the yard’s edge.',
      turnIn: 'Keep your voice down. You’re from the Crossing? Good. I’ve been living on signal-hut biscuits for nine days. Listen: they aren’t running power through Millward. They’re running freight.'
    },
    rewards: { gold: 35, tokens: 0, potions: 0, mats: null, gear: null }
  },
  tv_b2: {
    id: 'tv_b2', title: 'Blighted Harvest', giverId: 'pell', type: 'story', repeatable: false, prereq: 'tv_b1',
    objectives: [{ id: 'crop', type: 'inspect', target: 'crop', label: 'Blighted crop samples cut', required: 5 }],
    dialogue: {
      offer: 'If I send samples to Mira in Ironhearth she can tell what’s in the soil. Cut me five blighted stalks from the grey fields, the ones with green rot in the heads. Gloves, mind.',
      progress: 'The grey fields are east and south of the farmhouse. Look for the stalks glowing green.',
      turnIn: 'Grey right down to the root. That’s not blight. That’s Fallow. Something’s in the water.'
    },
    rewards: { gold: 45, tokens: 0, potions: 1, mats: { herb: 3 }, gear: null }
  },
  tv4_manifest: {
    id: 'tv4_manifest', title: 'Freight Manifests', giverId: 'osk', type: 'story', repeatable: false, prereq: 'tv3_osk',
    objectives: [
      { id: 'manifest', type: 'inspect', target: 'manifest', label: 'Freight manifests torn from crates', required: 4 },
      { id: 'warden', type: 'kill', target: 'warden', label: 'Yard Line Wardens defeated', required: 5 }
    ],
    dialogue: {
      offer: 'Every train into Millward now is sealed: Meridian cars, Meridian locks. The manifests are nailed to the crates. Bring me four. If the Wardens see you, make sure they can’t tell anyone.',
      progress: 'The freight crates are stacked around the yard, between and beside the tracks.',
      turnIn: '"Spent cells, Grade C. Destination: Seep Holding." The Seep. That’s the old gravel pit south of the river road. They aren’t shipping power through Thornmere. They’re dumping it here.'
    },
    rewards: { gold: 60, tokens: 0, potions: 0, mats: null, gear: valeGear('boots', 'uncommon', { vanguard: 'Yard Warden’s Greaves', arcanist: 'Cinder-Step Slippers', mender: 'Signal-Walker Boots' }) }
  },
  tv_b3: {
    id: 'tv_b3', title: 'Fouled Water', giverId: 'pell', turnInId: 'reeve', type: 'story', repeatable: false, prereq: 'tv_b2',
    objectives: [
      { id: 'sluice', type: 'inspect', target: 'sluice', label: 'Mill-race sluice gate checked', required: 1 },
      { id: 'mire', type: 'kill', target: 'mireboar', label: 'Seep-mire boars culled', required: 5 }
    ],
    dialogue: {
      offer: 'If it’s in the water, it comes down the mill-race. Check the sluice gate by the old mill, west along the river road, and thin out those sick boars wallowing on the banks. Then tell the Reeve. He won’t hear it from me.',
      progress: 'The Mill-Race Mill stands on the river road, far west. The sluice is beside the waterwheel. The mire boars wallow along both banks.',
      turnIn: 'The sluice runs green? Then every field from the mill to the farms has been drinking Fallow for a month. Pell was right. I owe her an apology, and the whole vale an answer.'
    },
    rewards: { gold: 55, tokens: 0, potions: 1, mats: null, gear: null }
  },
  tv_c1: {
    id: 'tv_c1', title: 'Cold Cores', giverId: 'sesh', type: 'story', repeatable: false, prereq: 'tv2_power',
    objectives: [{ id: 'hollow', type: 'kill', target: 'hollow', label: 'Hollowforged Laborers stilled', required: 5 }],
    dialogue: {
      offer: 'Sesh-Ri, assayer, of the Tamar caravans. Meridian’s labor golems work the far end of the ridge: Hollowforged, empty-headed things. Their cells are cartel standard, and I want to know what is left in one after a season’s work. Still five, and I will read the cores.',
      progress: 'The Hollowforged work the east end of Pylon Ridge, beyond the last Wardens.',
      turnIn: 'Half charge. Every one. They swap the cells at half and throw the rest in a pit. Wasteful, or deliberate. I begin to think deliberate.'
    },
    rewards: { gold: 55, tokens: 0, potions: 0, mats: null, gear: valeGear('ring', 'uncommon', 'Tamar Glass Ring') }
  },
  tv5_seep: {
    id: 'tv5_seep', title: 'What the Trains Carry', giverId: 'osk', turnInId: 'reeve', type: 'story', repeatable: false, prereq: 'tv4_manifest',
    objectives: [
      { id: 'seep', type: 'visit', target: 'tv_seep', label: 'Find Seep Holding', required: 1 },
      { id: 'crates', type: 'inspect', target: 'cellcrate', label: 'Meridian cell crates logged', required: 3 },
      { id: 'plaugist', type: 'kill', target: 'plaugist', label: 'Plaugist scavengers driven off', required: 5 }
    ],
    dialogue: {
      offer: 'Go and see it with your own eyes, then tell the Reeve. The Seep is down the gravel cut south of the river road. Count the crates. And watch for the Plaugist: people who lived too close to a dump. Not all of them are hostile, but the ones out there are hungry.',
      progress: 'Take the gravel cut south from the river road, east of the vale bridge. The crates are stacked where the cut opens into the pit.',
      turnIn: 'Seep Holding. A Meridian dump in the middle of our vale, and the Grid billing us for the lamps it poisons. ...No. This ends.'
    },
    rewards: { gold: 70, tokens: 0, potions: 1, mats: null, gear: valeGear('weapon', 'rare', { vanguard: 'Reeve’s Oathblade', arcanist: 'Millrace Focus', mender: 'Harvest-Moon Mace' }) }
  },
  tv_c2: {
    id: 'tv_c2', title: 'Charge Readings', giverId: 'sesh', type: 'story', repeatable: false, prereq: 'tv_c1',
    objectives: [{ id: 'pylon', type: 'inspect', target: 'pylon', label: 'Pylon charge readings taken', required: 4 }],
    dialogue: {
      offer: 'Now the pylons. Hold my glass to the insulators on four of the eastern pylons. If the Grid is sending power into Thornmere, the glass shows gold. If it is taking power out, it shows blue.',
      progress: 'The eastern pylons stand along the far end of the ridge road and down toward the river.',
      turnIn: 'Blue. All four. They are not powering the vale, they are draining it: the Crossing’s hearths, the mill, even the old charms on the barn doors. Someone has found a way to pull Hearthcraft into a cell.'
    },
    rewards: { gold: 60, tokens: 1, potions: 0, mats: null, gear: null }
  },
  tv_bounty2: {
    id: 'tv_bounty2', title: 'Warrant: Line Wardens', giverId: 'tvboard', type: 'bounty', repeatable: true, prereq: 'tv3_osk',
    objectives: [{ id: 'warden', type: 'kill', target: 'warden', label: 'Line Wardens discouraged', required: 6 }],
    dialogue: {
      offer: 'WARRANT (Reeve’s seal, unofficial): Line Wardens are stopping carts on the ridge road and "inspecting" them. Discourage six. The Reeve pays from his own purse. Repeatable.',
      progress: 'Line Wardens patrol Pylon Ridge and Millward Yard.',
      turnIn: 'Six fewer Wardens on the road. The carters say thank you, quietly.'
    },
    rewards: { gold: 50, tokens: 0, potions: 0, mats: null, gear: null }
  },
  tv_b4: {
    id: 'tv_b4', title: 'Mother Silt', giverId: 'pell', type: 'story', repeatable: false, prereq: 'tv5_seep',
    objectives: [{ id: 'silt', type: 'kill', target: 'silt', label: 'Mother Silt stopped', required: 1 }],
    dialogue: {
      offer: 'The Plaugist out at the Seep follow one of their own: a great swollen woman they call Mother Silt. She sends the others to the farms at night for food. I’m not asking you to hate her. I’m asking you to stop her. Take friends: she calls the Fallow up out of the mud.',
      progress: 'Mother Silt keeps to the largest pool in the middle of the Seep. Interrupt her Fallow Surge.',
      turnIn: '...Thank you. I hope wherever she’s gone, the water’s clean.'
    },
    rewards: { gold: 70, tokens: 1, potions: 1, mats: null, gear: valeGear('ring', 'rare', 'Silt-Mother’s Charm') }
  },
  tv_seep2: {
    id: 'tv_seep2', title: 'Seal the Seep', giverId: 'sesh', type: 'story', repeatable: false, prereq: 'tv_c2',
    objectives: [
      { id: 'drum', type: 'inspect', target: 'drum', label: 'Leaking cell drums sealed', required: 4 },
      { id: 'plaugist', type: 'kill', target: 'plaugist', label: 'Plaugist scavengers driven off', required: 6 }
    ],
    dialogue: {
      offer: 'Hajat glass-wax seals a cracked cell for a season. Not a cure, but the farms get a summer. Take these pots to the Seep and seal four of the worst drums. The scavengers will not thank you. They live off what leaks.',
      progress: 'The leaking drums are scattered across the Seep, south of the river road.',
      turnIn: 'Four drums sealed. The mill-race will run clearer by the next moon. A season is not nothing.'
    },
    rewards: { gold: 70, tokens: 0, potions: 2, mats: null, gear: null }
  },
  tv6_sorrel: {
    id: 'tv6_sorrel', title: 'Line-Captain Sorrel', giverId: 'reeve', type: 'story', repeatable: false, prereq: 'tv5_seep',
    objectives: [{ id: 'sorrel', type: 'kill', target: 'sorrel', label: 'Line-Captain Sorrel defeated', required: 1 }],
    dialogue: {
      offer: 'The officer who holds Millward Yard is Line-Captain Sorrel. She signed the writ. She signs every shipment into the Seep. Take a full crew to the yard and bring her down. Then we talk about getting inside that depot.',
      progress: 'Sorrel stands guard on the tracks before the depot’s great doors. Interrupt her Grid Discharge.',
      turnIn: 'Her orders were in her coat. "Depot Nine: extraction trial. Load draw-cells from the Thornmere pylons. Ship east, Halcyon buyer." They’re selling our Hearthcraft across the mountains.'
    },
    rewards: { gold: 90, tokens: 1, potions: 0, mats: null, gear: valeGear('armor', 'rare', { vanguard: 'Sorrel’s Grid-Plate', arcanist: 'Line-Captain’s Greatcoat', mender: 'Warden-Breaker Vest' }) }
  },
  tv_c3: {
    id: 'tv_c3', title: 'A Cell That Remembers', giverId: 'sesh', type: 'story', repeatable: false, prereq: 'tv_c2',
    objectives: [
      { id: 'relay', type: 'inspect', target: 'relay', label: 'Ridge relay opened', required: 1 },
      { id: 'hollow', type: 'kill', target: 'hollow', label: 'Hollowforged stilled (ridge or yard)', required: 4 }
    ],
    dialogue: {
      offer: 'The eastern pylons feed a relay box where the line turns south toward the river. Open it and bring me its master cell. The Hollowforged carry the same draw-cells: still four more so I can compare.',
      progress: 'The relay sits where the pylon line turns south, above the river at the ridge’s east end.',
      turnIn: 'Feel it. Warm. A cartel cell, warm with Hearthcraft. They have made a cell that can be filled from a living hearth. And if a cell can be filled, it can be refilled. Everything the cartels say about spent cells is a lie.'
    },
    rewards: { gold: 80, tokens: 1, potions: 1, mats: null, gear: null }
  },
  tv7_depot: {
    id: 'tv7_depot', title: 'The Gates of Millward', giverId: 'reeve', turnInId: 'osk', type: 'story', repeatable: false, prereq: 'tv6_sorrel',
    objectives: [{ id: 'gate', type: 'inspect', target: 'gate', label: 'Depot doors examined', required: 1 }],
    dialogue: {
      offer: 'With Sorrel gone the yard is ours, all but the depot itself. Go and look at those doors, then find Osk. If anyone knows a way into that shed, it’s him.',
      progress: 'The depot’s great doors face the tracks in Millward Yard. Osk waits by the shed at the yard’s west edge.',
      turnIn: 'Meridian seals on every bay. Cell-locked: no key, no lever. But I drove engines into that shed for twenty years, and there’s a coal chute they never sealed. Give me a moment to clear it, and get your crew ready.'
    },
    rewards: { gold: 60, tokens: 1, potions: 0, mats: null, gear: null }
  },
  // ---- v0.12 Millward Depot (dungeon)
  tv8_chute: {
    id: 'tv8_chute', title: 'Down the Chute', giverId: 'osk', turnInId: 'osk_depot', type: 'story', repeatable: false, prereq: 'tv7_depot',
    objectives: [{ id: 'bunker', type: 'visit', target: 'md_bunker', label: 'Drop into the Coal Bunker', required: 1 }],
    dialogue: {
      offer: 'Chute’s clear. It drops you into the coal bunker, behind every seal Meridian bolted on. This isn’t a yard patrol: take two blades with you at least. I’ll follow you down.',
      progress: 'The coal chute is on the west wall of the depot, by the tracks in Millward Yard. Osk meets you at the bottom.',
      turnIn: 'Still in one piece? Good. Mind the stokers: Meridian rewired our coal-golems and they throw what they shovel. Watch the floor. When it glows red, move.'
    },
    rewards: { gold: 30, tokens: 0, potions: 1, mats: null, gear: null }
  },
  tv9_nine: {
    id: 'tv9_nine', title: 'Depot Nine', giverId: 'osk_depot', turnInId: 'reeve', type: 'story', repeatable: false, prereq: 'tv8_chute',
    objectives: [
      { id: 'oldnine', type: 'kill', target: 'oldnine', label: 'Old Nine stopped (Engine Shed)', required: 1 },
      { id: 'ivet', type: 'kill', target: 'ivet', label: 'Cell-Matron Ivet defeated (Charging Hall)', required: 1 },
      { id: 'prest', type: 'kill', target: 'prest', label: 'Chief Engineer Prest defeated (Extraction Chamber)', required: 1 }
    ],
    dialogue: {
      offer: 'That’s our shed. Old Nine still works the turntable, only now it wears a Meridian visor. Past it, Ivet runs the charging hall. At the end of the line, Prest and his Draw Engine. Break all three and Depot Nine goes dark.',
      progress: 'Old Nine is in the Engine Shed, Ivet in the Charging Hall, Prest in the Extraction Chamber at the far east end. Step out of red ground; interrupt the big casts.',
      turnIn: 'Osk sent word up the line before you were halfway back. The pylons are dark and the hearth-glass is coming home. Thornmere owes you its lamps.'
    },
    rewards: { gold: 150, tokens: 2, potions: 2, mats: null, gear: valeGear('boots', 'rare', { vanguard: 'Turntable Sabatons', arcanist: 'Charging-Hall Slippers', mender: 'Signal-Crew Boots' }) }
  },
  tvd_crew: {
    id: 'tvd_crew', title: 'The Signal Crew', giverId: 'osk_depot', type: 'story', repeatable: false, prereq: 'tv8_chute',
    objectives: [{ id: 'cage', type: 'inspect', target: 'cage', label: 'Signal crew freed (Storage Bay)', required: 3 }],
    dialogue: {
      offer: 'My crew never came out. Meridian keeps “uncooperative staff” in cell-locked cages in the storage bay, south off the charging hall. Short the locks and get them to the chute.',
      progress: 'The Storage Bay is through the south door of the Charging Hall.',
      turnIn: 'Tam, Bettany, old Hask. All three. I’d given up on Hask. Here: his lamp-ring. He wants you to have it.'
    },
    rewards: { gold: 60, tokens: 0, potions: 2, mats: null, gear: valeGear('ring', 'rare', 'Signalman’s Lamp-Ring') }
  },
  tvd_cells: {
    id: 'tvd_cells', title: 'Charged Cells', giverId: 'sesh', type: 'story', repeatable: false, prereq: 'tv7_depot',
    objectives: [{ id: 'cellrack', type: 'inspect', target: 'cellrack', label: 'Charged draw-cells pulled (Charging Hall racks)', required: 4 }],
    dialogue: {
      offer: 'If the signalman has a way in, take my jars. The racks in their charging hall hold cells filled from your own hearths. Bring me four, still full. With those I can prove to every town in Kaldera that a cell can be refilled.',
      progress: 'The draw-cell racks line the north wall of the Charging Hall, deep inside Millward Depot.',
      turnIn: 'Still warm. Four cells of Thornmere’s own fire. The cartels will call it theft. Let them explain to a courtroom how you steal what was yours.'
    },
    rewards: { gold: 70, tokens: 1, potions: 1, mats: null, gear: null }
  }
});
// ---------------- v0.14: Anvil Reaches (Lv 12-17) ----------------
// Story: Depot Nine and Shaft Nine are two halves of one cartel deal. Deepvein sealed six miners in Shaft Nine to work the last deep
// vein in secret; Meridian's draw-cells and a Halcyon buyer pay for it. Chains: Hild (story) · Mott (Station Nine) · Brin (terraces) ·
// Slagg (the sealing) · the notice stone. Ends at the sealed head of Shaft Nine (dungeon next update).
const reachGear = (slot, rarity, names) => () => {
  const cls = getPlayer().cls, it = makeItem(cls, slot, rarity, Math.max(12, state.level), typeof names === 'string' ? names : gearName(names, cls, slot));
  it.uid = 'q_' + Date.now() + '_' + Math.floor(Math.random() * 999); if (slot === 'ring') it.classes = null; return it;
};
Object.assign(QUEST_DEFS, {
  ar1_road: {
    id: 'ar1_road', title: 'The Ore Road', giverId: 'reeve', turnInId: 'hild', type: 'story', repeatable: false, prereq: 'tv9_nine',
    objectives: [{ id: 'brass', type: 'visit', target: 'ar_brass', label: 'Reach Brasshollow (North Gate, Ironhearth)', required: 1 }],
    dialogue: {
      offer: 'Read this. Prest’s orders: "Depot Nine output to the Shaft Nine account. Halcyon buyer confirmed." Depot Nine is our shed. Shaft Nine is Deepvein’s, up in the Anvil Reaches. Whatever they’re building, Millward was only half of it. Take the North Gate out of Ironhearth and find Forewoman Hild Torin in Brasshollow. If anyone knows what’s down Shaft Nine, it’s her.',
      progress: 'The North Gate is at the top of the alley behind Ember Street in Ironhearth. Follow the Ore Road north and take the west turn to Brasshollow.',
      turnIn: 'Maddock sent you? With Prest’s papers? ...Sit down. That shaft took my brother. Deepvein says the Shaft Nine crew died in a collapse. The cartel never closed a shaft that was still making money.'
    },
    rewards: { gold: 60, tokens: 1, potions: 1, mats: null, gear: null }
  },
  ar2_convoy: {
    id: 'ar2_convoy', title: 'Ore on the Road', giverId: 'hild', type: 'story', repeatable: false, prereq: 'ar1_road',
    objectives: [
      { id: 'cart', type: 'inspect', target: 'cart', label: 'Deepvein ore carts dumped (Ore Road)', required: 3 },
      { id: 'guard', type: 'kill', target: 'foreguard', label: "Foremen's Guard driven off", required: 6 }
    ],
    dialogue: {
      offer: 'Every cart that comes down the Ore Road carries ore from a "closed" shaft. Dump three of them on the shoulder and look at what spills out. The Foremen’s Guard will object. Object back.',
      progress: 'The convoys stop along the Ore Road between the North Gate and the cliff cut. Tip the carts; deal with their guards.',
      turnIn: 'Deep silver. You only get that colour below the ninth level. They are working Shaft Nine, and they are lying about it.'
    },
    rewards: { gold: 70, tokens: 0, potions: 1, mats: null, gear: reachGear('boots', 'uncommon', { vanguard: 'Ore Road Greaves', arcanist: 'Switchback Slippers', mender: 'Haul-Track Boots' }) }
  },
  ar_rams: {
    id: 'ar_rams', title: 'Warrant: Crag Rams', giverId: 'bhboard', type: 'bounty', repeatable: false, prereq: 'ar1_road',
    objectives: [{ id: 'ram', type: 'kill', target: 'cragram', label: 'Crag Rams culled in the pastures', required: 6 }],
    dialogue: {
      offer: 'NOTICE: The rams have learned the convoys carry salt licks. They’ve learned to charge the carts. They’ve learned to charge us. Cull six in the pastures east of the Ore Road. The town pays in coin and mutton.',
      progress: 'Crag Rams graze the open pastures east of the Ore Road. They won’t start the fight.',
      turnIn: 'Six fewer horns on the road. Dorrit at the Pick says the mutton’s on her.'
    },
    rewards: { gold: 55, tokens: 0, potions: 1, mats: null, gear: null }
  },
  ar_infirmary: {
    id: 'ar_infirmary', title: 'Notice: Infirmary Stock', giverId: 'bhboard', type: 'bounty', repeatable: false, prereq: 'ar1_road',
    objectives: [{ id: 'herb', type: 'gather', target: 'herb', label: 'Herbs gathered (Crag Sage on the heights, Hearthbloom in the pastures)', required: 5 }],
    dialogue: {
      offer: 'NOTICE: Every miner who walks off Station Nine walks in coughing. The infirmary needs herbs: Crag Sage on the high ground, Hearthbloom in the low pastures. Anyone may pick them for this.',
      progress: 'Crag Sage grows in the Greyspine Foothills and the eastern pastures; Hearthbloom in the pastures off the Ore Road. While this notice is open you can pick them whatever your profession.',
      turnIn: 'Venn will have it steeped by nightfall. The coughing will quiet. Some of it.'
    },
    rewards: { gold: 50, tokens: 0, potions: 2, mats: null, gear: null }
  },
  ar3_station: {
    id: 'ar3_station', title: 'Station Nine', giverId: 'hild', turnInId: 'mott', type: 'story', repeatable: false, prereq: 'ar2_convoy',
    objectives: [
      { id: 'station', type: 'visit', target: 'ar_station', label: 'Reach Station Nine (north up the Ore Road)', required: 1 },
      { id: 'notice', type: 'inspect', target: 'notice', label: 'Debt notices read on Station Nine street', required: 3 }
    ],
    dialogue: {
      offer: 'Station Nine sits on top of the cliff cut. Company town: company store, company scrip, company debt. Read their notice posts, then find a man called Mott. Tag four-four-one. He sends word down to us when he can.',
      progress: 'Take the Ore Road north through the cliff cut. Read three notice posts on the street, then look for Mott at the west end, behind the bunkhouses.',
      turnIn: '...You read the notices? Then you know. "Shaft Nine: crew lost in collapse. Debts transferred to next of kin." They moved six men’s debt onto their families and kept the men.'
    },
    rewards: { gold: 70, tokens: 0, potions: 0, mats: null, gear: null }
  },
  ar4_scrip: {
    id: 'ar4_scrip', title: 'Paper Chains', giverId: 'mott', type: 'story', repeatable: false, prereq: 'ar3_station',
    objectives: [
      { id: 'desk', type: 'inspect', target: 'desk', label: 'Tally desks burned (outside the Debt Office)', required: 4 },
      { id: 'tally', type: 'kill', target: 'tallyman', label: 'Tallymen stopped', required: 5 }
    ],
    dialogue: {
      offer: 'Every name in this town is in a book on a tally desk outside the Debt Office. Burn the books and nobody knows who owes what. Mind the Tallymen. Their Debt Lash hurts like the real thing. Stop them reading and it stops.',
      progress: 'The tally desks stand in front of the Debt Office, east of the Ore Road. Interrupt a Tallyman’s Debt Lash if you can.',
      turnIn: 'Smell that? Eleven years of my life going up like kindling. They’ll rewrite it. But not tonight.'
    },
    rewards: { gold: 80, tokens: 0, potions: 1, mats: null, gear: reachGear('weapon', 'uncommon', { vanguard: 'Tally-Breaker Axe', arcanist: 'Burnt-Ledger Wand', mender: 'Scrip-Ash Censer' }) }
  },
  ar_halcyon: {
    id: 'ar_halcyon', title: 'Halcyon’s Signature', giverId: 'mott', turnInId: 'sesh', type: 'story', repeatable: false, prereq: 'ar4_scrip',
    objectives: [{ id: 'contract', type: 'inspect', target: 'contract', label: 'The Halcyon contract taken (Debt Office strongbox)', required: 1 }],
    dialogue: {
      offer: 'In the fire, one book didn’t burn. Cartel paper, wax seal, a sun on it. Halcyon. It’s locked in the strongbox by the office door. Take it to someone who can read cartel ink. Not me. I just mine.',
      progress: 'The strongbox sits beside the Debt Office door. Take the contract to Sesh-Ri in Thornmere Crossing.',
      turnIn: 'A Compact seal. Halcyon buys "deep-vein hearth ore, delivered charged". Charged, from Meridian’s cells. Deepvein digs it, Meridian fills it from your hearths, Halcyon buys it. Three cartels, one contract. I will make copies. Many copies.'
    },
    rewards: { gold: 90, tokens: 1, potions: 0, mats: null, gear: null }
  },
  ar5_escape: {
    id: 'ar5_escape', title: 'The Night Shift', giverId: 'mott', type: 'story', repeatable: false, prereq: 'ar4_scrip',
    objectives: [
      { id: 'bunk', type: 'inspect', target: 'bunk', label: 'Debt-miners woken and sent down to Brasshollow', required: 4 },
      { id: 'guard', type: 'kill', target: 'foreguard', label: "Foremen's Guard kept busy", required: 5 }
    ],
    dialogue: {
      offer: 'Books are ash. Nobody can prove who owes. So tonight, anyone who wants to walk out, walks. Knock on the bunkhouse doors and the pit cage, tell them Brasshollow will have them, and keep the Guard looking at you.',
      progress: 'Bunkhouses line the north side of Station Nine street; the pit cage is under the headframe at the east end.',
      turnIn: 'Forty-one of them on the Ore Road by moonrise. Hild will feed them. I’m staying. Somebody has to tell the next shift.'
    },
    rewards: { gold: 90, tokens: 1, potions: 1, mats: null, gear: reachGear('armor', 'uncommon', { vanguard: 'Night-Shift Cuirass', arcanist: 'Lamp-Black Robe', mender: 'Bunkhouse Jerkin' }) }
  },
  ar_bounty2: {
    id: 'ar_bounty2', title: "Warrant: Foremen's Guard", giverId: 'bhboard', type: 'bounty', repeatable: true, prereq: 'ar3_station',
    objectives: [{ id: 'guard', type: 'kill', target: 'foreguard', label: "Foremen's Guard discouraged", required: 8 }],
    dialogue: {
      offer: "WARRANT (Free Miners' Hall): The Foremen's Guard are stopping our carts as well as theirs. Discourage eight, on the Ore Road or in Station Nine. Repeatable.",
      progress: "The Foremen's Guard ride the Ore Road convoys and hold Station Nine.",
      turnIn: 'Eight. The Hall pays, and the carters drink to you.'
    },
    rewards: { gold: 70, tokens: 0, potions: 0, mats: null, gear: null }
  },
  ar_crane: {
    id: 'ar_crane', title: 'Tallymaster Crane', giverId: 'mott', type: 'story', repeatable: false, prereq: 'ar5_escape', dungeon: true,
    objectives: [{ id: 'crane', type: 'kill', target: 'crane', label: 'Tallymaster Crane defeated (Debt Office steps)', required: 1 }],
    dialogue: {
      offer: 'Crane runs the office. He wrote "acceptable yield loss" in the Shaft Nine ledger. He stands on the office steps every evening and reads the day’s debts aloud. Bring your crew. His Foreclosure will put a fighter on the ground.',
      progress: 'Tallymaster Crane holds the street in front of the Debt Office. Interrupt his Foreclosure.',
      turnIn: 'He kept a little book in his coat. Every name he ever "wrote down". Hild should have it.'
    },
    rewards: { gold: 110, tokens: 1, potions: 1, mats: null, gear: reachGear('ring', 'rare', 'Tallymaster’s Signet') }
  },
  ar6_terraces: {
    id: 'ar6_terraces', title: 'Slag and Smoke', giverId: 'hild', turnInId: 'brin', type: 'story', repeatable: false, prereq: 'ar5_escape',
    objectives: [
      { id: 'smelter', type: 'kill', target: 'smelter', label: 'Hollowforged Smelters stilled', required: 5 },
      { id: 'hound', type: 'kill', target: 'slaghound', label: 'Slag Hounds put down', required: 4 }
    ],
    dialogue: {
      offer: 'The silver from Shaft Nine has to be smelted somewhere. The Slag Terraces, west of Station Nine. Deepvein runs them with Hollowforged that pour slag like rain. Step out of the glowing ground. Then find my nephew Brin at the terraces’ south end. He’s been counting.',
      progress: 'The Slag Terraces are west along Station Nine street, or up the path from Brasshollow. Smelters pour burning slag where you stand: move.',
      turnIn: 'You came through the terraces? Without a burn? Aunt Hild said you would. Listen: every forty breaths they pour, and the stacks run day and night. They’re smelting more than any open shaft could feed.'
    },
    rewards: { gold: 80, tokens: 0, potions: 1, mats: null, gear: null }
  },
  ar7_stacks: {
    id: 'ar7_stacks', title: 'Choke the Stacks', giverId: 'brin', type: 'story', repeatable: false, prereq: 'ar6_terraces',
    objectives: [
      { id: 'stack', type: 'inspect', target: 'stack', label: 'Smelter dampers jammed', required: 3 },
      { id: 'smelter', type: 'kill', target: 'smelter', label: 'Smelters stilled', required: 4 }
    ],
    dialogue: {
      offer: 'Every stack has a damper lever at its foot. Jam three shut and the furnaces choke for a week. The silver stops moving. Deepvein will have to come and look, and then we’ll know who comes.',
      progress: 'The damper levers are at the foot of the smelter stacks across the Slag Terraces.',
      turnIn: 'Three stacks dark! Look at the smoke: just the one now. ...Aunt Hild will say I shouldn’t have cheered.'
    },
    rewards: { gold: 90, tokens: 1, potions: 0, mats: null, gear: reachGear('weapon', 'rare', { vanguard: 'Damper-Bar Maul', arcanist: 'Stack-Iron Rod', mender: 'Smoke-Choke Censer' }) }
  },
  ar_bounty3: {
    id: 'ar_bounty3', title: 'Warrant: Slag Hounds', giverId: 'brin', type: 'bounty', repeatable: true, prereq: 'ar6_terraces',
    objectives: [{ id: 'hound', type: 'kill', target: 'slaghound', label: 'Slag Hounds put down', required: 6 }],
    dialogue: {
      offer: 'The hounds come down the path to Brasshollow at night now. Put down six and I’ll sleep. Brin’s warrant, Hild’s coin. Repeatable.',
      progress: 'Slag Hounds run the Slag Terraces.',
      turnIn: 'Quiet tonight. Thank you.'
    },
    rewards: { gold: 70, tokens: 0, potions: 0, mats: null, gear: null }
  },
  ar9_scrap: {
    id: 'ar9_scrap', title: 'The Scrapfield', giverId: 'hild', turnInId: 'slagg', type: 'story', repeatable: false, prereq: 'ar6_terraces',
    objectives: [
      { id: 'scrap', type: 'visit', target: 'ar_scrap', label: 'Reach the Scrapfield (east along Station Nine street)', required: 1 },
      { id: 'husk', type: 'kill', target: 'husk', label: 'Firstforged Husks laid to rest', required: 6 }
    ],
    dialogue: {
      offer: 'East of Station Nine, Deepvein dumps the old Firstforged when the cartel swaps them for Hollowforged. Most are dead iron. Some still walk, and remember nothing but anger. Brin swears one of them talks. If it saw Shaft Nine sealed, I need to hear it.',
      progress: 'Follow Station Nine street east to the Scrapfield. The husks are slow and hit hard. The one who talks waits by the road at the Scrapfield’s west edge.',
      turnIn: 'YOU HAVE THE TORIN LOOK. TALL AS A DOOR AND TWICE AS STUBBORN. ...NO. YOU ARE NOT A TORIN. BUT SHE SENT YOU. I AM SLAGG. I HELD THE DOOR OF SHAFT NINE.'
    },
    rewards: { gold: 80, tokens: 0, potions: 1, mats: null, gear: null }
  },
  ar11_cores: {
    id: 'ar11_cores', title: 'Memory Cores', giverId: 'slagg', type: 'story', repeatable: false, prereq: 'ar9_scrap',
    objectives: [{ id: 'core', type: 'inspect', target: 'core', label: 'Memory cores pulled from the scrap heaps', required: 4 }],
    dialogue: {
      offer: 'MY MEMORY IS HOLES. THE OTHERS WHO STOOD WITH ME AT THE DOOR ARE IN THE HEAPS. THEIR CORES STILL HOLD WHAT THEY SAW. BRING ME FOUR. I WILL LISTEN TO THEM AND TELL YOU THE NIGHT OF THE SEALING.',
      progress: 'The memory cores glow inside the scrap heaps across the Scrapfield.',
      turnIn: 'THEY SAY IT TOGETHER NOW. "SIX DOWN. LOWER THE CAGE. CHAIN IT. SEND FOOD ON THE ROPE. THE VEIN COMES UP, THE FOOD GOES DOWN." THE CREW WAS NOT KILLED. THEY WERE KEPT.'
    },
    rewards: { gold: 90, tokens: 1, potions: 1, mats: null, gear: null }
  },
  ar_king: {
    id: 'ar_king', title: 'The Scrapheap King', giverId: 'slagg', type: 'story', repeatable: false, prereq: 'ar11_cores', dungeon: true,
    objectives: [{ id: 'king', type: 'kill', target: 'scrapking', label: 'The Scrapheap King laid to rest', required: 1 }],
    dialogue: {
      offer: 'ONE OF US BUILT HIMSELF FROM THE OTHERS. HE WEARS A DOZEN OF MY BROTHERS AND HEARS ALL OF THEM SCREAMING. AT THE FAR END OF THE FIELD. PUT HIM DOWN. BRING FRIENDS. HIS SCRAP STORM HITS EVERYONE NEAR.',
      progress: 'The Scrapheap King stands at the north-east end of the Scrapfield. Spread out when he calls his Scrap Storm.',
      turnIn: 'QUIET. THEY ARE QUIET NOW. THANK YOU.'
    },
    rewards: { gold: 120, tokens: 1, potions: 1, mats: null, gear: reachGear('armor', 'rare', { vanguard: 'King-Scrap Bulwark', arcanist: 'Verdigris Vestments', mender: 'Rivet-Stitched Jerkin' }) }
  },
  ar12_sealing: {
    id: 'ar12_sealing', title: 'The Sealing', giverId: 'slagg', turnInId: 'hild', type: 'story', repeatable: false, prereq: 'ar11_cores',
    objectives: [
      { id: 'foot', type: 'visit', target: 'ar_foothills', label: 'Climb to the Greyspine Foothills', required: 1 },
      { id: 'stalker', type: 'kill', target: 'stalker', label: 'Greyspine Stalkers driven off the trail', required: 6 }
    ],
    dialogue: {
      offer: 'THE FOOD STILL GOES DOWN THE ROPE. THEY STILL LIVE. TELL THE TORIN WOMAN. THE TRAIL TO THE SHAFT HEAD RUNS THROUGH THE FOOTHILLS, AND THE STALKERS HAVE LEARNED THAT PEOPLE CARRY FOOD UP IT. CLEAR IT. THEN GO TO HER.',
      progress: 'Climb the cliff cuts north of Station Nine, the Terraces or the Scrapfield to the Greyspine Foothills. Stalkers pounce on whoever looks weakest: keep your healer close to your tank.',
      turnIn: 'Alive. Kept. Fed on a rope like pit ponies. ...Thank you for telling me plainly. Now I know what to do.'
    },
    rewards: { gold: 100, tokens: 1, potions: 1, mats: null, gear: reachGear('boots', 'rare', { vanguard: 'Snowline Sabatons', arcanist: 'Greyspine Slippers', mender: 'Stalker-Hide Boots' }) }
  },
  ar_white: {
    id: 'ar_white', title: 'Warrant: Old Whitemane', giverId: 'bhboard', type: 'bounty', repeatable: false, prereq: 'ar12_sealing', dungeon: true,
    objectives: [{ id: 'white', type: 'kill', target: 'whitemane', label: 'Old Whitemane brought down', required: 1 }],
    dialogue: {
      offer: 'WARRANT (every family in Brasshollow, signed): Old Whitemane has taken two goats, a mule, and Pellam Grue’s good boots with Pellam still in them. She hunts the snowline west of the shaft head. Bring a full crew. Her roar brings the snow down.',
      progress: 'Old Whitemane prowls the snowfields in the north-west of the Greyspine Foothills.',
      turnIn: 'The whole town will want to touch that pelt. Let them. Then it goes on the Hall wall.'
    },
    rewards: { gold: 120, tokens: 1, potions: 1, mats: null, gear: reachGear('ring', 'rare', 'Whitemane Fang Ring') }
  },
  ar13_shafthead: {
    id: 'ar13_shafthead', title: 'The Head of Shaft Nine', giverId: 'hild', type: 'story', repeatable: false, prereq: 'ar12_sealing',
    objectives: [
      { id: 'shaft', type: 'visit', target: 'ar_shaft', label: 'Reach the Shaft Nine head (top of the Ore Road)', required: 1 },
      { id: 'lift', type: 'inspect', target: 'lift', label: 'The cage lift examined', required: 1 }
    ],
    dialogue: {
      offer: 'The Ore Road ends at the Shaft Nine head, above the foothills. Deepvein keeps sentries on it. Get past them, look at that cage lift, and tell me exactly how it’s chained. When we go down, I want to go down knowing.',
      progress: 'Follow the Ore Road north through Station Nine and the foothill cut to the top. The cage lift is under the headframe.',
      turnIn: 'Cartel chain, a Deepvein seal, and the winding gear jammed with a spike. We will need smiths, rope, and a crew who doesn’t scare. ...I have the first two. When the lift is ready, Shaft Nine opens. We bring them up.'
    },
    rewards: { gold: 140, tokens: 2, potions: 2, mats: null, gear: reachGear('weapon', 'rare', { vanguard: 'Torin Family Pick', arcanist: 'Headframe Lantern-Staff', mender: 'Lift-Cage Censer' }) }
  },
  // ---- v0.18 Shaft Nine
  ar14_lift: {
    id: 'ar14_lift', title: 'Open the Lift', giverId: 'hild', type: 'story', repeatable: false, prereq: 'ar13_shafthead',
    objectives: [
      { id: 'tools', type: 'talk', target: 'ketta', label: 'Borrow chain-cutters from Drillwarden Ketta (Brasshollow)', required: 1 },
      { id: 'rope', type: 'talk', target: 'brin', label: 'Collect the winding rope from Brin (Slag Terraces)', required: 1 },
      { id: 'chain', type: 'inspect', target: 'chain', label: 'Cut the cartel chain at the Shaft Nine head', required: 1 }
    ],
    dialogue: {
      offer: 'Ketta keeps a pair of cutters that will bite Deepvein iron. Brin has been braiding winding rope since the day they sealed it; he thinks I don’t know. Get both, go up to the shaft head and cut that chain. The moment that cage runs, we go down.',
      progress: 'Ketta is by the Brasshollow forge. Brin keeps watch at the south edge of the Slag Terraces. Then up the Ore Road to the shaft head: the chain is wrapped round the cage.',
      turnIn: 'You cut it. ...Then it’s real. Take whoever you trust. Six men, Halden, Ossa, Keld, Griggs, Venn, and my brother Bram. Ride the cage down. Bring them up.'
    },
    rewards: { gold: 150, tokens: 2, potions: 2, mats: null, gear: reachGear('ring', 'rare', 'Lift-Winder’s Band') }
  },
  ar15_down: {
    id: 'ar15_down', title: 'Bring Them Up', giverId: 'hild', type: 'story', repeatable: false, prereq: 'ar14_lift',
    objectives: [
      { id: 'free', type: 'inspect', target: 'shackle', label: 'Miners freed in the prisoners’ cut', required: 6 },
      { id: 'aurel', type: 'kill', target: 'aurel', label: 'Factor Aurel of Halcyon defeated', required: 1 }
    ],
    dialogue: {
      offer: 'Down the cage. Deepvein guards the first levels; past the rope ledge is Hagan, who lowers their food and takes a cut of it. The men are on the ninth level, chained to the silver. Whoever is buying that silver will be down there with them. Bring them up, and bring me whoever is in charge.',
      progress: 'Ride the cage lift at the shaft head (party of 3 recommended). Three levels, joined by lifts. Free all six in the prisoners’ cut, then finish whoever runs the Auger.',
      turnIn: 'Bram. ...Bram. Six of them, thin as rope, all walking. And this, from the Factor’s coat: a Halcyon charter for every deep vein in the Reaches, signed by Deepvein and witnessed by Meridian. They weren’t buying silver. They were buying the mountain. That’s a fight for later. Tonight, Brasshollow drinks.'
    },
    rewards: { gold: 300, tokens: 4, potions: 3, mats: null, gear: reachGear('armor', 'rare', { vanguard: 'Ninth-Level Hauberk', arcanist: 'Silver-Lit Vestments', mender: 'Rescuer’s Jerkin', ranger: 'Shaft Nine Leathers', con: 'Cut-Rope Coat' }) }
  }
});

// ---------------- ASHEN QUARRY QUESTS (v0.20 · Lv 15-18) ----------------
const quarryGear = (slot, rarity, names) => () => {
  const cls = getPlayer().cls, it = makeItem(cls, slot, rarity, Math.max(15, state.level), typeof names === 'string' ? names : gearName(names, cls, slot));
  it.uid = 'q_' + Date.now() + '_' + Math.floor(Math.random() * 999); if (slot === 'ring') it.classes = null; return it;
};
Object.assign(QUEST_DEFS, {
  aq0_east: {
    id: 'aq0_east', title: 'East of the Ridge', giverId: 'sesh', turnInId: 'marr', type: 'story', repeatable: false, prereq: 'ar_halcyon', minLevel: 15,
    objectives: [{ id: 'watch', type: 'visit', target: 'aq_ashwatch', label: 'Reach Ashwatch (ridge road east out of Thornmere)', required: 1 }],
    dialogue: {
      offer: 'The Compact charter Mott copied has been everywhere I have been. My cousin Kesh writes from the Ashen Quarry: Halcyon wagons roll in empty and leave heavy, and Deepvein blasts the benches day and night. The Open Hearth has put a militia post on the rim, Ashwatch. Take the ridge road east. Captain Marr should see the charter. So should you.',
      progress: 'Follow the ridge road east under the pylons, past the end of Thornmere, to the Ashen Quarry. Ashwatch is the palisade on the rim.',
      turnIn: 'A Compact seal on a Deepvein contract, witnessed by Meridian. The Hearth Council will want this framed. I want it understood. Welcome to Ashwatch. Don’t drink the water.'
    },
    rewards: { gold: 80, tokens: 1, potions: 1, mats: null, gear: null }
  },
  aq1_picket: {
    id: 'aq1_picket', title: 'Picket Duty', giverId: 'marr', type: 'story', repeatable: false, prereq: 'aq0_east',
    objectives: [{ id: 'vult', type: 'kill', target: 'vulture', label: 'Ash Vultures driven off the supply road', required: 8 }],
    dialogue: {
      offer: 'Our supplies come up the ridge road on two carts a week. The vultures here learned that carts mean mules, and mules mean dinner. They have taken one mule and half a quartermaster. Thin them out along the rim.',
      progress: 'Ash Vultures circle the whole rim: west by the rim works, north along the road, east beyond the Compact camp.',
      turnIn: 'The carters will stop flinching at shadows. Good. Now for the shadows that matter.'
    },
    rewards: { gold: 90, tokens: 0, potions: 1, mats: null, gear: null }
  },
  aq2_charges: {
    id: 'aq2_charges', title: 'Count the Charges', giverId: 'marr', type: 'story', repeatable: false, prereq: 'aq0_east',
    objectives: [{ id: 'sheds', type: 'inspect', target: 'shed', label: 'Deepvein blasting sheds searched (west rim works)', required: 3 }],
    dialogue: {
      offer: 'Deepvein claims it is quarrying. Quarrymen blast twice a day. Deepvein blasts every hour. Their blasting sheds stand along the west rim. Get inside three and count what they keep. The blasters guarding them will not invite you in.',
      progress: 'The blasting sheds are on the west rim, along the track south of Ashwatch. Deepvein Blasters guard them: watch for their thrown charges.',
      turnIn: 'Twice what a quarry needs, and the wrong kind. That is not quarrying. That is stripping the benches before somebody else can. Someone down there knows why. I have a name.'
    },
    rewards: { gold: 100, tokens: 1, potions: 0, mats: null, gear: quarryGear('boots', 'uncommon', { vanguard: 'Rim-Patrol Sabatons', arcanist: 'Ash-Walker Slippers', mender: 'Picket Boots', ranger: 'Ridge Tracker Boots', con: 'Soft-Ash Shoes' }) }
  },
  aq3_corik: {
    id: 'aq3_corik', title: 'A Man Who Cut His Patch Off', giverId: 'marr', type: 'story', repeatable: false, prereq: 'aq2_charges',
    objectives: [{ id: 'corik', type: 'talk', target: 'corik', label: 'Find Blastman Corik on the west bench', required: 1 }],
    dialogue: {
      offer: 'One of Deepvein’s blastmen walked out of their camp three days ago and didn’t come to us either. Corik. He is hiding in a shed on the west bench, the first terrace down. Take the haul road down the north ramp, then follow it west. Bring him a reason to talk.',
      progress: 'Down the north ramp onto the first bench, then west along the haul road. Corik is by the blasting shed on the west bench.',
      turnIn: 'Marr sent you? Then she can have it. They’re not blasting for stone. They’re blasting for a seam that runs under the Assay House. Halcyon pays by the depth.'
    },
    rewards: { gold: 60, tokens: 0, potions: 1, mats: null, gear: null }
  },
  aq4_fuses: {
    id: 'aq4_fuses', title: 'Pull the Fuses', giverId: 'corik', type: 'story', repeatable: false, prereq: 'aq3_corik',
    objectives: [
      { id: 'fuse', type: 'inspect', target: 'charge', label: 'Charge stacks made safe on the benches', required: 4 },
      { id: 'blast', type: 'kill', target: 'blaster', label: 'Deepvein Blasters stopped', required: 6 }
    ],
    dialogue: {
      offer: 'Tonight they set the big stacks. If those go, the west bench comes down on the Plaugist at the bottom, and Deepvein writes it up as rock-fall. I know where the stacks are. I can’t go back there. You can. Pull the fuses. Stop the men lighting them.',
      progress: 'Charge stacks sit on both benches: the west bench, the north bench above it, the east bench and the south bench. Blasters throw charges: step out of the red.',
      turnIn: 'No rock-fall tonight. They’ll know it was someone who knew the stacks. Fine. I’m done hiding in sheds.'
    },
    rewards: { gold: 130, tokens: 1, potions: 1, mats: null, gear: null }
  },
  aq_crushers: {
    id: 'aq_crushers', title: 'Stone-Breakers', giverId: 'corik', type: 'story', repeatable: false, prereq: 'aq3_corik',
    objectives: [{ id: 'crush', type: 'kill', target: 'crusher', label: 'Hollowforged Crushers broken', required: 6 }],
    dialogue: {
      offer: 'The crushers do what the blasters can’t: grind the benches down to the seam, one maul-swing at a time. No minds in them, nothing to talk to. Break six. Watch for the overhead swing: it hits like a falling bench. Interrupt it or get clear.',
      progress: 'Hollowforged Crushers work both benches, most of them on the lower one. Interrupt their Crushing Blow.',
      turnIn: 'Six fewer hammers. The benches will hold a little longer.'
    },
    rewards: { gold: 120, tokens: 1, potions: 0, mats: null, gear: null }
  },
  aq_ninefold: {
    id: 'aq_ninefold', title: 'Old Ninefold', giverId: 'corik', type: 'story', repeatable: false, prereq: 'aq4_fuses', dungeon: true,
    objectives: [{ id: 'nine', type: 'kill', target: 'ninefold', label: 'Old Ninefold brought down (east side, lower bench)', required: 1 }],
    dialogue: {
      offer: 'Ninefold was the first excavator they walked into this pit. Bucket-wheel the size of a house, nine buckets, never stops. Now it’s cutting through the lower bench toward the floor, and anything in front of its wheel goes into a bucket. Bring a crew. Spread out when it sweeps.',
      progress: 'Old Ninefold grinds along the east side of the lower bench, near the south-east corner. Its Bucket Sweep hits everyone near it.',
      turnIn: 'It stopped. First time in eleven years. I didn’t think I’d miss the noise.'
    },
    rewards: { gold: 160, tokens: 2, potions: 1, mats: null, gear: quarryGear('weapon', 'rare', { vanguard: 'Ninefold Bucket-Edge', arcanist: 'Wheelhouse Rod', mender: 'Excavator’s Mace', ranger: 'Bucket-Tooth Bow', con: 'Ninefold Shiv' }) }
  },
  aq5_camp: {
    id: 'aq5_camp', title: 'Lamps on the Rim', giverId: 'marr', type: 'story', repeatable: false, prereq: 'aq4_fuses',
    objectives: [{ id: 'plate', type: 'inspect', target: 'plate', label: 'Halcyon survey plates taken from the camp', required: 3 }],
    dialogue: {
      offer: 'Corik says Halcyon pays by the depth. The Compact surveys every vein from their camp on the east rim, and they write it on brass plates beside each survey tripod. I want three plates. Their wardens will object. Their surveyors will patch the wardens up. Hit the surveyors first.',
      progress: 'The Halcyon Expedition Camp is on the east rim, down the camp road. Survey plates hang on the tripods. Interrupt the Surveyors’ Recalibrate.',
      turnIn: 'Numbers. Hundreds of them, in Compact script. I can’t read it. I know who can.'
    },
    rewards: { gold: 140, tokens: 1, potions: 1, mats: null, gear: null }
  },
  aq6_samples: {
    id: 'aq6_samples', title: 'Assay This', giverId: 'kesh', type: 'story', repeatable: false, prereq: 'aq5_camp',
    objectives: [{ id: 'surv', type: 'kill', target: 'surveyor', label: 'Assay satchels taken from Halcyon Surveyors', required: 6 }],
    dialogue: {
      offer: 'These plates are yields, depth by depth. They fall off very fast. To be sure, I need what the surveyors carry: their sample satchels, rock from every vein they test. Six satchels. The surveyors will not give them up, and they mend each other unless you interrupt.',
      progress: 'Halcyon Surveyors walk the Compact camp on the east rim. Interrupt their Recalibrate, or they heal the Wardens.',
      turnIn: 'I weighed every stone twice. The veins are nearly empty. Not this pit. All of them. The cartels have known for years. This is the last good rock in Kaldera, and they are racing each other to dig it.'
    },
    rewards: { gold: 150, tokens: 1, potions: 1, mats: null, gear: quarryGear('ring', 'rare', { vanguard: 'Assayer’s Signet', arcanist: 'Assayer’s Signet', mender: 'Assayer’s Signet', ranger: 'Assayer’s Signet', con: 'Assayer’s Signet' }) }
  },
  aq7_corvane: {
    id: 'aq7_corvane', title: 'The Surveyor-Captain', giverId: 'marr', type: 'story', repeatable: false, prereq: 'aq6_samples', dungeon: true,
    objectives: [{ id: 'corv', type: 'kill', target: 'corvane', label: 'Surveyor-Captain Corvane defeated', required: 1 }],
    dialogue: {
      offer: 'If Kesh is right, Halcyon isn’t buying ore. It’s buying the last of it, so nobody else can have any. The woman who decides which veins they buy is Surveyor-Captain Ilse Corvane. She runs the camp from the middle of it, and her lamp barrage lights up a whole crew at once. Spread out. Bring her orders back.',
      progress: 'Surveyor-Captain Corvane stands in the middle of the Halcyon camp, among the survey tripods. Spread out for her Lamp Barrage.',
      turnIn: 'Her orders: "Secure the Assay House vault before the Accord parties. Records first, then the seam." The Accord. I’ve heard that word once before, from an Ironhearth councillor who never said it again.'
    },
    rewards: { gold: 200, tokens: 2, potions: 2, mats: null, gear: quarryGear('armor', 'rare', { vanguard: 'Ashwatch Plate', arcanist: 'Lampsilk Robes', mender: 'Field-Chaplain’s Mail', ranger: 'Rimstalker Leathers', con: 'Compact-Cut Coat' }) }
  },
  aq8_wren: {
    id: 'aq8_wren', title: 'The Water-Carrier', giverId: 'marr', turnInId: 'wren', type: 'story', repeatable: false, prereq: 'aq7_corvane',
    objectives: [{ id: 'wren', type: 'talk', target: 'wren', label: 'Find the Plaugist water-carrier on the lower bench', required: 1 }],
    dialogue: {
      offer: 'The vault is on the pit floor, and the pit floor belongs to the Plaugist. My scouts have seen a woman carrying water up from the bottom, every day, to the lower bench and back. She has never attacked anyone. Find her before we march anyone down there.',
      progress: 'Take the west ramp down to the lower bench and follow the haul road north. The water-carrier waits near the ramp to the floor.',
      turnIn: 'You came down with your sword sheathed. That is rare. I’m Wren. Before you go further, you should know what is at the bottom, and why.'
    },
    rewards: { gold: 80, tokens: 0, potions: 1, mats: null, gear: null }
  },
  aq9_cells: {
    id: 'aq9_cells', title: 'Where the Ash Comes From', giverId: 'wren', type: 'story', repeatable: false, prereq: 'aq8_wren',
    objectives: [{ id: 'cells', type: 'inspect', target: 'cells', label: 'Spent cell heaps on the floor read', required: 4 }],
    dialogue: {
      offer: 'We were quarry families. Then the cartel wagons started tipping spent cells into the pit, because a pit is a hole and nobody asks what goes in a hole. The sludge got into the water, and the water got into us. Read the stamps on the heaps. Then tell me we did this to ourselves.',
      progress: 'Spent cell heaps lie in the four corners of the pit floor. The Ashlungs cough clouds of ash: move out of them. Cell-Eaters leap at whoever stands back.',
      turnIn: 'Lumen made them. Meridian charged them. Deepvein dug the hole they dumped them in. And Halcyon wants the rock under it. Every one of them has a hand in this.'
    },
    rewards: { gold: 160, tokens: 1, potions: 1, mats: null, gear: null }
  },
  aq10_mother: {
    id: 'aq10_mother', title: 'Mother Ash', giverId: 'wren', type: 'story', repeatable: false, prereq: 'aq9_cells', dungeon: true,
    objectives: [{ id: 'mother', type: 'kill', target: 'motherash', label: 'Mother Ash put to rest', required: 1 }],
    dialogue: {
      offer: 'Mother Ash took us in when the first of us changed. She was kind. Now the cells have grown into her head, and she sends the others at anything that moves, even me. She would hate what she has become. Please. Put her to rest. Bring friends. When she raises the Fallow Bloom, scatter.',
      progress: 'Mother Ash keeps to the north-east of the pit floor, past the Assay House. Spread out when she raises the Fallow Bloom.',
      turnIn: 'She is quiet. Thank you. Go to your vault. And if there is anything inside about the cells, about who knew, bring it into the light.'
    },
    rewards: { gold: 220, tokens: 2, potions: 2, mats: null, gear: quarryGear('boots', 'rare', { vanguard: 'Ashen Greaves', arcanist: 'Sludge-Proof Slippers', mender: 'Water-Carrier’s Boots', ranger: 'Pitfloor Treads', con: 'Silent Ash Boots' }) }
  },
  aq11_vault: {
    id: 'aq11_vault', title: 'The Assay House', giverId: 'wren', turnInId: 'marr', type: 'story', repeatable: false, prereq: 'aq10_mother',
    objectives: [{ id: 'vault', type: 'inspect', target: 'vault', label: 'Examine the vault door in the Assay House', required: 1 }],
    dialogue: {
      offer: 'The Assay House is in the middle of the floor. It is where the cartels weighed everything they took from here. The vault under it is where they keep the weights. Look at the door. Then go to your captain.',
      progress: 'The Assay House stands in the middle of the pit floor, north of the sludge lake. Examine its vault door, then report to Captain Marr at Ashwatch.',
      turnIn: 'Three cartel seals and a Compact sun, all on one door. The true yields are in there, and the Accord, if Corvane’s orders are right. Everyone who ever signed it will come for that vault. So will we. Rest. When we open it, we go in together.'
    },
    rewards: { gold: 240, tokens: 3, potions: 2, mats: null, gear: null }
  },
  aq_goats: {
    id: 'aq_goats', title: 'Rim Rations', giverId: 'aqboard', type: 'bounty', repeatable: false, prereq: 'aq0_east',
    objectives: [{ id: 'goat', type: 'kill', target: 'ashgoat', label: 'Ash Goats taken for the canteen', required: 6 }],
    dialogue: {
      offer: 'NOTICE (Sergeant-Cook Hallam): The ridge carts are late again. Six Ash Goats from the north rim and the Picket eats this week. They kick. Respect the kick.',
      progress: 'Ash Goats graze the north rim along the road. They only fight if you start it.',
      turnIn: 'Goat stew again. Nobody complains twice.'
    },
    rewards: { gold: 70, tokens: 0, potions: 1, mats: null, gear: null }
  },
  aq_warrant1: {
    id: 'aq_warrant1', title: 'Warrant: Deepvein Blasters', giverId: 'aqboard', type: 'bounty', repeatable: true, prereq: 'aq2_charges',
    objectives: [{ id: 'blast', type: 'kill', target: 'blaster', label: 'Deepvein Blasters stopped', required: 8 }],
    dialogue: {
      offer: 'WARRANT (Ashwatch): Deepvein blasters are throwing charges at our patrols. Stop eight, on the west rim works or the benches. Repeatable.',
      progress: 'Deepvein Blasters work the west rim and both benches.',
      turnIn: 'Eight. The patrols will walk taller.'
    },
    rewards: { gold: 85, tokens: 0, potions: 0, mats: null, gear: null }
  },
  aq_warrant2: {
    id: 'aq_warrant2', title: 'Warrant: Compact Wardens', giverId: 'aqboard', type: 'bounty', repeatable: true, prereq: 'aq5_camp',
    objectives: [{ id: 'ward', type: 'kill', target: 'cwarden', label: 'Compact Wardens beaten back', required: 6 }],
    dialogue: {
      offer: 'WARRANT (Ashwatch): Compact Wardens have pushed the camp line west twice this week. Push back: six of them. Repeatable.',
      progress: 'Compact Wardens hold the Halcyon camp on the east rim. Their Shield Bash can be interrupted.',
      turnIn: 'The line holds where it was. Paid.'
    },
    rewards: { gold: 95, tokens: 0, potions: 0, mats: null, gear: null }
  }
});
['hg1_rats', 'hg2_dummies', 'hg3_counter', 'hg4_saboteur', 'hg5_gear', 'hg6_crew', 'hg7_gatewall'].forEach((id, i) => { QUEST_DEFS[id].level = i < 2 ? 1 : 2; });
// Quest level drives its XP: 18% of that level's XP bar (29% for dungeon/boss quests), less if you outlevel it.
const QUEST_LEVELS = { q0_trainer: 1, q1_lamplight: 1, q2_hearthbloom: 2, q_waystones: 2, q_boars: 3, q3_surveyors: 3, q_stakes: 3,
  q8_hollis: 4, q4_cinder: 4, q_crates: 5, q_trail: 5, q5_grimfang: 5, q_guards: 6, q_scrip: 6, q6_varek: 7, q7_ledger: 7, q_thornmere: 7,
  tv1_slide: 7, tv2_power: 7, tv_b1: 7, tv_bounty1: 7, tv3_osk: 8, tv_b2: 8, tv4_manifest: 9, tv_b3: 9, tv_c1: 9, tv5_seep: 10, tv_c2: 10, tv_bounty2: 10,
  tv_b4: 10, tv_seep2: 11, tv6_sorrel: 11, tv_c3: 11, tv7_depot: 11, tv8_chute: 11, tvd_cells: 11, tvd_crew: 11, tv9_nine: 12,
  ar1_road: 12, ar2_convoy: 12, ar_rams: 12, ar_infirmary: 12, ar3_station: 13, ar4_scrip: 13, ar_halcyon: 13, ar_bounty2: 14, ar5_escape: 14,
  ar6_terraces: 14, ar7_stacks: 15, ar_bounty3: 15, ar_crane: 15, ar9_scrap: 15, ar11_cores: 15, ar_king: 16, ar12_sealing: 16, ar_white: 16, ar13_shafthead: 17, ar14_lift: 17, ar15_down: 18,
  aq0_east: 15, aq1_picket: 15, aq2_charges: 15, aq_goats: 15, aq3_corik: 16, aq4_fuses: 16, aq_crushers: 16, aq_warrant1: 16, aq_ninefold: 17, aq5_camp: 17, aq6_samples: 17,
  aq_warrant2: 17, aq7_corvane: 17, aq8_wren: 17, aq9_cells: 18, aq10_mother: 18, aq11_vault: 18 };
['q6_varek', 'q7_ledger', 'q5_grimfang', 'tv_b4', 'tv6_sorrel', 'tv9_nine', 'tvd_cells', 'tvd_crew', 'ar15_down'].forEach(id => { QUEST_DEFS[id].dungeon = true; });
for (const id in QUEST_LEVELS) QUEST_DEFS[id].level = QUEST_LEVELS[id];
function questXp(q) {
  const lv = q.level || 1, base = getXpForLevel(lv) * (q.tutorial ? (lv === 1 ? 0.25 : 0.13) : q.dungeon ? 0.29 : 0.18) * (q.id === 'q0_trainer' ? 0.5 : 1);
  const over = state.level - lv;
  return Math.round(base * (over >= 5 ? 0.2 : over >= 3 ? 0.5 : 1) * (q.repeatable && state.quests.completed[q.id] ? 0.5 : 1));
}
const QUEST_ORDER = ['hg1_rats', 'hg2_dummies', 'hg3_counter', 'hg4_saboteur', 'hg5_gear', 'hg6_crew', 'hg7_gatewall', 'q0_trainer', 'q1_lamplight', 'q2_hearthbloom', 'q_waystones', 'q_boars', 'q3_surveyors', 'q_stakes', 'q8_hollis', 'q4_cinder',
  'q_crates', 'q_trail', 'q5_grimfang', 'q_guards', 'q_scrip', 'q6_varek', 'q7_ledger', 'q_thornmere',
  'tv1_slide', 'tv2_power', 'tv_b1', 'tv_bounty1', 'tv3_osk', 'tv_b2', 'tv4_manifest', 'tv_c1', 'tv_b3', 'tv5_seep', 'tv_c2', 'tv_bounty2', 'tv_b4', 'tv_seep2', 'tv6_sorrel', 'tv_c3', 'tv7_depot',
  'tv8_chute', 'tvd_cells', 'tvd_crew', 'tv9_nine',
  'ar1_road', 'ar2_convoy', 'ar_rams', 'ar_infirmary', 'ar3_station', 'ar4_scrip', 'ar_halcyon', 'ar5_escape', 'ar_bounty2', 'ar_crane', 'ar6_terraces',
  'ar7_stacks', 'ar_bounty3', 'ar9_scrap', 'ar11_cores', 'ar_king', 'ar12_sealing', 'ar_white', 'ar13_shafthead', 'ar14_lift', 'ar15_down'];
QUEST_ORDER.push('aq0_east', 'aq1_picket', 'aq2_charges', 'aq_goats', 'aq3_corik', 'aq4_fuses', 'aq_crushers', 'aq_warrant1', 'aq_ninefold', 'aq5_camp', 'aq6_samples', 'aq_warrant2', 'aq7_corvane', 'aq8_wren', 'aq9_cells', 'aq10_mother', 'aq11_vault');

// ---------------- interactable world objects for quests ----------------
const DARK_WAYSTONES = [2, 3, 5, 6];   // indexes into WW_WAYSTONES
const WORLD_OBJECTS = [
  ...DARK_WAYSTONES.map(i => ({ id: 'ws_' + i, map: 'whispering_woods', kind: 'waystone', quest: 'q_waystones', verb: 'Relight Waystone', icon: '🕯️', ref: i })),
  ...[[73, 19], [86, 20], [91, 27], [70, 25], [84, 14], [76, 29]].map(([x, y], i) => ({ id: 'stake_' + i, map: 'whispering_woods', kind: 'stake', quest: 'q_stakes', verb: 'Pull Survey Stake', icon: '📍', x: x * TILE, y: y * TILE })),
  ...[[34, 64], [46, 60], [58, 66], [28, 77], [50, 79]].map(([x, y], i) => ({ id: 'crate_' + i, map: 'whispering_woods', kind: 'crate', quest: 'q_crates', verb: 'Search Crate', icon: '📦', x: x * TILE, y: y * TILE })),
  { id: 'spring', map: 'grimfang_den', kind: 'spring', quest: 'q_trail', verb: 'Examine the Spring', icon: '💧', x: 22.6 * TILE, y: 3.6 * TILE },
  ...[[27, 11.4], [43.4, 30.2], [33, 36.2], [60.6, 14.2]].map(([x, y], i) => ({ id: 'scrip_' + i, map: 'slagborn_hollow', kind: 'scrip', quest: 'q_scrip', verb: 'Open Strongbox', icon: '🧰', x: x * TILE, y: y * TILE })),
  // v0.10 Thornmere Vale
  ...[[65.6, 80.6], [68, 81.4], [70.4, 80.6]].map(([x, y], i) => ({ id: 'rubble_' + i, map: 'whispering_woods', kind: 'rubble', quest: 'tv1_slide', verb: 'Shift Boulder', icon: '🪨', x: x * TILE, y: y * TILE })),
  ...[[69.6, 15.2], [77.6, 15.2], [85.6, 15.2]].map(([x, y], i) => ({ id: 'meter_' + i, map: 'thornmere', kind: 'meter', quest: 'tv2_power', verb: 'Smash Lock-Box', icon: '🔨', x: x * TILE, y: y * TILE })),
  ...[[32, 54], [42, 57], [38, 51.5], [8, 70], [17, 76], [40, 74], [34, 78]].map(([x, y], i) => ({ id: 'crop_' + i, map: 'thornmere', kind: 'crop', quest: 'tv_b2', verb: 'Cut Blighted Stalk', icon: '🌾', x: x * TILE, y: y * TILE })),
  ...[[87.5, 58], [95, 63.6], [113, 71], [90, 75], [106, 80]].map(([x, y], i) => ({ id: 'manifest_' + i, map: 'thornmere', kind: 'manifest', quest: 'tv4_manifest', verb: 'Tear Off Manifest', icon: '📄', x: x * TILE, y: y * TILE })),
  { id: 'sluice', map: 'thornmere', kind: 'sluice', quest: 'tv_b3', verb: 'Check the Sluice', icon: '💧', x: 13 * TILE, y: 42.4 * TILE },
  ...[[63.4, 58.2], [66, 56.6], [71.6, 57.6], [74, 56.4]].map(([x, y], i) => ({ id: 'cellcrate_' + i, map: 'thornmere', kind: 'cellcrate', quest: 'tv5_seep', verb: 'Log Cell Crate', icon: '📦', x: x * TILE, y: y * TILE })),
  ...[3, 4, 5, 6].map(i => ({ id: 'pylon_' + i, map: 'thornmere', kind: 'pylon', quest: 'tv_c2', verb: 'Take a Reading', icon: '🔍', x: TV_PYLONS[i].x, y: TV_PYLONS[i].y + 16 })),
  ...[[57, 62], [63, 69], [75, 74], [80, 67], [59, 78]].map(([x, y], i) => ({ id: 'drum_' + i, map: 'thornmere', kind: 'drum', quest: 'tv_seep2', verb: 'Seal Drum', icon: '🫙', x: x * TILE, y: y * TILE + 8 })),
  { id: 'relay', map: 'thornmere', kind: 'relay', quest: 'tv_c3', verb: 'Open the Relay', icon: '⚡', x: 115.4 * TILE, y: 33.2 * TILE },
  { id: 'gate', map: 'thornmere', kind: 'gate', quest: 'tv7_depot', verb: 'Examine the Doors', icon: '🚪', x: 104 * TILE, y: 60.6 * TILE },
  // v0.12 Millward Depot
  ...[[64, 46.6], [70, 47.8], [76, 46.6]].map(([x, y], i) => ({ id: 'cage_' + i, map: 'millward', kind: 'cage', quest: 'tvd_crew', verb: 'Short the Cell-Lock', icon: '🔓', x: x * TILE, y: y * TILE })),
  ...MD.racks.map(([x, y], i) => ({ id: 'cellrack_' + i, map: 'millward', kind: 'cellrack', quest: 'tvd_cells', verb: 'Pull a Charged Cell', icon: '🔋', x: x * TILE, y: (y + 0.7) * TILE })),
  // v0.14 Anvil Reaches
  ...[[64.4, 82.2], [55, 76.4], [64.6, 60.4]].map(([x, y], i) => ({ id: 'cart_' + i, map: 'anvil_reaches', kind: 'cart', quest: 'ar2_convoy', verb: 'Dump the Ore Cart', icon: '⛏️', x: x * TILE, y: y * TILE })),
  ...[[46.6, 42.6], [53.8, 42.6], [76.8, 42.6]].map(([x, y], i) => ({ id: 'notice_' + i, map: 'anvil_reaches', kind: 'notice', quest: 'ar3_station', verb: 'Read the Notices', icon: '📄', x: x * TILE, y: y * TILE })),
  ...[[63.6, 43.4], [66.6, 43.4], [69.6, 43.4], [72.6, 43.4]].map(([x, y], i) => ({ id: 'desk_' + i, map: 'anvil_reaches', kind: 'desk', quest: 'ar4_scrip', verb: 'Burn the Tally Book', icon: '🔥', x: x * TILE, y: y * TILE })),
  { id: 'contract', map: 'anvil_reaches', kind: 'contract', quest: 'ar_halcyon', verb: 'Open the Strongbox', icon: '🧰', x: 68.8 * TILE, y: 38.8 * TILE },
  ...[[45.9, 38.7], [50.9, 38.7], [72.4, 38.7], [77.6, 38.9]].map(([x, y], i) => ({ id: 'bunk_' + i, map: 'anvil_reaches', kind: 'bunk', quest: 'ar5_escape', verb: i === 3 ? 'Call Down the Pit' : 'Knock on the Bunkhouse', icon: '✊', x: x * TILE, y: y * TILE })),
  ...[0, 2, 4].map(i => ({ id: 'stack_' + i, map: 'anvil_reaches', kind: 'stack', quest: 'ar7_stacks', verb: 'Jam the Damper', icon: '🔧', x: AR_SMELTERS[i].x + 30, y: AR_SMELTERS[i].y + 6 })),
  ...[1, 3, 4, 6].map(i => ({ id: 'core_' + i, map: 'anvil_reaches', kind: 'core', quest: 'ar11_cores', verb: 'Pull a Memory Core', icon: '🔶', x: AR_SCRAPS[i].x + 26, y: AR_SCRAPS[i].y + 8 })),
  { id: 'lift', map: 'anvil_reaches', kind: 'lift', quest: 'ar13_shafthead', verb: 'Examine the Cage Lift', icon: '⛓️', x: AR_SHAFT.x, y: AR_SHAFT.y + 30 },
  ...[[8.5, 30.8], [24.5, 42.8], [8.5, 56.8], [24, 70.8]].map(([x, y], i) => ({ id: 'aqshed_' + i, map: 'ashen_quarry', kind: 'shed', quest: 'aq2_charges', verb: 'Search the Blasting Shed', icon: '🧨', x: x * TILE, y: y * TILE })),
  ...[[36.5, 41], [62, 29.6], [93.5, 46], [75, 82.2], [43.5, 57]].map(([x, y], i) => ({ id: 'aqcharge_' + i, map: 'ashen_quarry', kind: 'charge', quest: 'aq4_fuses', verb: 'Pull the Fuse', icon: '🧯', x: x * TILE, y: y * TILE })),
  ...[[106, 35.7], [114.4, 57.9], [108.6, 67.9]].map(([x, y], i) => ({ id: 'aqplate_' + i, map: 'ashen_quarry', kind: 'plate', quest: 'aq5_camp', verb: 'Take the Survey Plate', icon: '🪧', x: x * TILE, y: y * TILE })),
  ...[[52.6, 45], [77.6, 44.6], [52.6, 66.4], [78.4, 67]].map(([x, y], i) => ({ id: 'aqcells_' + i, map: 'ashen_quarry', kind: 'cells', quest: 'aq9_cells', verb: 'Read the Cell Stamps', icon: '🔋', x: x * TILE, y: y * TILE })),
  { id: 'aqvault', map: 'ashen_quarry', kind: 'vault', quest: 'aq11_vault', verb: 'Examine the Vault Door', icon: '🔒', x: AQ_VAULT.x, y: AQ_VAULT.y },
  { id: 'sn_chain', map: 'anvil_reaches', kind: 'chain', quest: 'ar14_lift', verb: 'Cut the Cartel Chain', icon: '⛓️', x: AR_SHAFT.x + 44, y: AR_SHAFT.y + 40 }
];
WORLD_OBJECTS.forEach(o => { if (o.kind === 'waystone') { o.x = WW_WAYSTONES[o.ref].x; o.y = WW_WAYSTONES[o.ref].y; } });
const waystoneDark = i => DARK_WAYSTONES.includes(i) && !state.objectsUsed['ws_' + i];
function objectUsable(o) {
  if (state.objectsUsed[o.id]) return false;
  const act = state.quests.active[o.quest]; if (!act) return false;
  if (o.kind === 'chain' && !((act.progress.tools || 0) && (act.progress.rope || 0))) return false;   // v0.18: cutters and rope first
  const obj = QUEST_DEFS[o.quest].objectives.find(x => x.type === 'inspect' && x.target === o.kind);
  return obj && (act.progress[obj.id] || 0) < obj.required;
}
function useWorldObject(o) {
  if (!objectUsable(o)) return;
  state.objectsUsed[o.id] = true; Sfx.play(o.kind === 'waystone' ? 'waystone' : 'gather');
  spawnParticles(o.x, o.y, o.kind === 'waystone' ? '#fde047' : o.kind === 'stake' ? '#59e6ff' : '#fbbf24', 16);
  const msg = { waystone: 'Waystone relit', stake: 'Stake pulled', crate: 'Crate searched: spent cells', spring: 'The water glows Fallow-green', scrip: 'Strongbox opened: Deepvein scrip',
    rubble: 'Boulder shifted', meter: 'Lock-box smashed: the lamps flare', crop: 'Stalk cut: green rot in the head', manifest: '"Spent cells, Grade C"', sluice: 'The sluice runs Fallow-green',
    cellcrate: 'Crate logged: MERIDIAN · SPENT', pylon: 'The glass shows blue', drum: 'Drum sealed with glass-wax', relay: 'Master cell: warm to the touch', gate: 'Cell-locked Meridian seals',
    chain: 'The cutters bite: the cartel chain falls away', cage: 'Lock shorted: a signalman stumbles free', cellrack: 'Charged cell pulled: still warm',
    cart: 'Cart dumped: deep silver spills out', notice: '"Debts transferred to next of kin"', desk: 'Tally book burning', contract: 'A Compact seal: a sun in wax',
    bunk: 'A debt-miner slips out toward Brasshollow', stack: 'Damper jammed: the furnace chokes', core: 'Memory core: still warm, still whispering', lift: 'Cartel chain, a Deepvein seal, a spike in the gear',
    shed: 'Shed tally: twice the charges a quarry needs', charge: 'Fuse pulled: the charge goes quiet', plate: 'Survey plate: every vein numbered, every number falling',
    cells: 'Stamped LUMEN · CHARGED BY MERIDIAN · SPENT', vault: 'Deepvein, Lumen, Meridian... and a Compact sun' }[o.kind];
  if (o.kind === 'cage' || o.kind === 'cellrack') burst(o.x, o.y - 20, '#59e6ff', 16, { speed: 150 });
  if (o.kind === 'rubble') { shake(3, 0.2); burst(o.x, o.y, '#a8a29e', 18, { speed: 140, glow: false, grav: 260, angle: -Math.PI / 2, spread: 2.4 }); }
  if (o.kind === 'meter' || o.kind === 'relay') burst(o.x, o.y - 10, '#59e6ff', 16, { speed: 160 });
  spawnText(o.x, o.y - 30, msg, '#fef3c7', 12);
  if (o.kind === 'desk' || o.kind === 'stack') burst(o.x, o.y - 14, '#fb923c', 16, { speed: 130, angle: -Math.PI / 2, spread: 1.4 });
  if (o.kind === 'core') burst(o.x, o.y - 10, '#ffb03b', 14, { speed: 110 });
  if (o.kind === 'cart' || o.kind === 'lift') shake(2, 0.15);
  if (o.kind === 'crate' || o.kind === 'scrip' || o.kind === 'manifest' || o.kind === 'cellcrate' || o.kind === 'cart' || o.kind === 'contract') { const g = earnGold(o.kind === 'scrip' ? 6 : o.kind === 'crate' ? 3 : 7); spawnText(o.x, o.y - 46, `+${g.got}g`, '#fbbf24', 11); }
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
  },
  // v0.17: bow at range, short sword up close (switches by itself), and an animal companion
  ranger: {
    id: 'ranger', name: 'Ranger', role: 'DPS', color: '#84cc16',
    resName: 'Focus', resColor: '#facc15', maxRes: 100, regen: 10,
    baseHp: 150, hpPerLv: 22, basePower: 17.5, powerPerLv: 3.9, range: 230, melee: 74,
    skills: [
      { id: 'aimedShot',   name: 'Aimed Shot',   icon: '🏹', cd: 3.0,  cost: 22, range: 250, desc: 'Heavy bow shot. Your main damage.' },
      { id: 'twinSlash',   name: 'Twin Slash',   icon: '⚔️', cd: 5.0,  cost: 18, range: 72, melee: true, desc: 'Two fast sword cuts when a foe is close.' },
      { id: 'sicEm',       name: 'Sic ’Em',      icon: '🐾', cd: 9.0,  cost: 15, range: 260, desc: 'Your pet pounces for a big hit and draws the foe.' },
      { id: 'fallBack',    name: 'Fall Back',    icon: '💨', cd: 14.0, cost: 10, range: 0,   desc: 'Leap away and slow your target (3s).' },
      { id: 'pinningShot', name: 'Pinning Shot', icon: '📌', cd: 10.0, cost: 12, range: 250, desc: 'Interrupts enemy spellcasting.' },
      { id: 'volley',      name: 'Volley',       icon: '🌧️', cd: 22.0, cost: 35, range: 260, desc: 'Arrows rain on an area in three waves.' }
    ]
  },
  // v0.17: knives, stealth and dirty tricks
  con: {
    id: 'con', name: 'Con', role: 'DPS', color: '#a78bfa',
    resName: 'Nerve', resColor: '#e879f9', maxRes: 100, regen: 14,
    baseHp: 140, hpPerLv: 21, basePower: 18.5, powerPerLv: 4.1, range: 56,
    skills: [
      { id: 'shiv',         name: 'Shiv',           icon: '🔪', cd: 2.2,  cost: 18, range: 62, melee: true, desc: 'Quick knife. Hits harder while the foe is busy with someone else.' },
      { id: 'shadow',       name: 'Shadow',         icon: '🌑', cd: 2.0,  cost: 0,  range: 0,   desc: 'Stealth (out of combat). Hires hold back. Press again to step out.' },
      { id: 'ambush',       name: 'Ambush',         icon: '🗡️', cd: 8.0,  cost: 30, range: 66, melee: true, desc: 'From Shadow only: a huge opener that stuns 2s.' },
      { id: 'smokeBomb',    name: 'Smoke Bomb',     icon: '💭', cd: 20.0, cost: 20, range: 0,   desc: 'Drop all enemy attention on you and vanish for 3s.' },
      { id: 'throatJab',    name: 'Throat Jab',     icon: '✋', cd: 10.0, cost: 15, range: 66, melee: true, desc: 'Interrupts enemy spellcasting.' },
      { id: 'thousandCuts', name: 'Thousand Cuts',  icon: '🌪️', cd: 18.0, cost: 35, range: 0,   desc: 'A flurry that cuts everything around you.' }
    ]
  }
};
const ALL_CLASSES = ['vanguard', 'arcanist', 'mender', 'ranger', 'con'];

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
  stance: 'ENGAGE', autoAttack: true, engagedId: null,
  inns: {}, hearth: { bind: 'ironhearth', cd: 0 }, playTime: 0, oocTimer: 0, rezTimer: 0, bagFilter: 'all',
  known: {}, talents: {}, respecs: 0, rested: 0, objectsUsed: {},
  depot: null, prof: { id: null, skill: 1, tier: 0 }, mats: {}, elixir: null, ward: null, kits: 0,
  targetEnemyId: null,
  selectedAllyId: null,
  playerCast: null,
  aiOptions: { autoInterrupt: true, autoTaunt: true, aggressiveDps: true },
  quests: { active: {}, completed: {} },
  trackerCollapsed: false,
  activeQuestModalCtx: null,
  party: [], enemies: [], nodes: [],
  projectiles: [], telegraphs: [], floatingTexts: [], particles: [], delayed: [], fx: [], shakeT: 0, shakeMag: 0,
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
  green:    { name: 'Green',     color: '#4ade80', share: 0.08, fee: 10,  lvOff: -1, mult: 0.74, weight: 34 },
  seasoned: { name: 'Seasoned',  color: '#38bdf8', share: 0.14, fee: 30,  lvOff: 0,  mult: 0.88, weight: 36 },
  veteran:  { name: 'Veteran',   color: '#c084fc', share: 0.20, fee: 75,  lvOff: 0,  mult: 1.00, weight: 20 },
  elite:    { name: 'Elite',     color: '#f59e0b', share: 0.28, fee: 150, lvOff: 0,  mult: 1.14, weight: 10 },
  wayfarer: { name: 'Wayfarer',  color: '#2dd4bf', share: 0.28, fee: 0,   lvOff: 0,  mult: 0.95, weight: 0 },   // v0.15: free, takes an Elite's cut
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
const SKILL_UNLOCK = { vanguard: [1, 4, 6, 1, 2, 8], arcanist: [1, 4, 1, 6, 2, 8], mender: [1, 4, 1, 6, 2, 8], ranger: [1, 4, 1, 6, 2, 8], con: [1, 1, 2, 6, 2, 8] };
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
const fx = (m, k) => (m && !m.isPet && getFx(m)[k]) || 0;
const partyAura = k => state.party.reduce((a, p) => a + fx(p, k), 0);
const specName = m => { const t = treeOf(m.cls, m.spec); return t ? t.name : ''; };
const hirelings = () => state.party.filter(m => m.id !== 'main');
const memberLevel = m => m.id === 'main' ? state.level : m.level;
// v0.15: however many cuts you carry, you always keep at least 40% (CUT_CAP is the most the party can take)
const CUT_CAP = 0.6;
const partyShareRaw = () => hirelings().reduce((a, m) => a + (m.share || 0), 0);
const partyShare = () => Math.min(CUT_CAP, partyShareRaw());
const hasGear = m => !!(m.equipment && (m.equipment.weapon || m.equipment.armor || m.equipment.boots || m.equipment.ring));

// A hire's built-in gear = the average uncommon set (one level below) for their class, so every class keeps pace with you
function hireKit(cls, lv) {
  const L = Math.max(1, lv - 1), u = 1.25, type = ARMOR_TYPE[cls];
  let power = (5 + L * 2.5) * u * (WEAPON_POW[cls] || 1) + (2 + L) * u, hp = (cls === 'vanguard' ? (2 + L * 2) * u : 0) + (8 + 5 * L) * u;
  const arm = type === 'Plate' ? [18 + 11 * L, 1 + 0.7 * L] : type === 'Cloth' ? [10 + 7 * L, 3 + 1.3 * L] : [14 + 9 * L, 2 + L];
  hp += arm[0] * u * 1.6; power += arm[1] * u * 1.6;   // armour + boots (0.6)
  return { power, hp };
}
const HIRE_POW = { vanguard: 1.05, arcanist: 0.95, mender: 1, ranger: 0.75, con: 0.88 }, HIRE_HP = { vanguard: 0.92, arcanist: 1, mender: 1, ranger: 1, con: 1 };   // per-class fine tuning of hire damage (AI rotation differs from yours)
function getMemberStats(m) {
  const def = CLASS_DEFS[m.cls], lv = memberLevel(m);
  let bonusHp = 0, bonusPow = 0;
  if (m.id === 'main' || hasGear(m)) {
    ['weapon', 'armor', 'boots', 'ring'].forEach(slot => { const it = m.equipment[slot]; if (it) { const st = itemStats(it); bonusHp += st.hp; bonusPow += st.power; } });
  } else {
    // hired adventurers bring their own kit: roughly an uncommon set for their level, scaled by tier and personal knack
    const t = TIERS[m.tier] || TIERS.seasoned, k = hireKit(m.cls, lv);
    bonusPow = k.power * t.mult * (m.powMul || 1) * HIRE_POW[m.cls];
    bonusHp = k.hp * t.mult * (m.hpMul || 1) * HIRE_HP[m.cls];
  }
  let power = (def.basePower + (lv - 1) * def.powerPerLv + bonusPow) * (1 + fx(m, 'powerPct') + partyAura('partyPowPct'));
  if (m.buffs.shout > 0) power *= 1.25 + (m.shoutBonus || 0);
  if (m.buffs.rampage > 0) power *= 1.2;
  power *= 1 + gearEnch(m, 'pow') + (m.id === 'main' && buffOn('might') ? 0.10 : 0) + (m.id === 'main' && buffOn('crag') ? 0.08 : 0);
  const hpK = 1 + gearEnch(m, 'hp') + (m.id === 'main' && buffOn('fortitude') ? 0.12 : 0) + (m.id === 'main' && buffOn('crag') ? 0.08 : 0);
  return { maxHp: Math.round((def.baseHp + (lv - 1) * def.hpPerLv + bonusHp) * (1 + fx(m, 'hpPct') + partyAura('partyHpPct')) * hpK), power };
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
    const e = makeEnemy(`hg_rat_${i}`, 'hearthgate', 'Yard Rat', 'rat', 'sprite_rat', 1, tx, ty, 'normal', 'neutral');
    e.maxHp = e.hp = 75; e.damage = 7; state.enemies.push(e);
  });
  [[19, 21], [23, 21], [27, 21]].forEach(([tx, ty], i) => {
    const e = makeEnemy(`hg_dummy_${i}`, 'hearthgate', 'Straw Training Dummy', 'dummy', 'sprite_dummy', 1, tx, ty, 'normal', 'neutral');
    e.maxHp = e.hp = 600; e.damage = 0; state.enemies.push(e);
  });
  { const e = makeEnemy('hg_saboteur', 'hearthgate', 'Slagborn Saboteur', 'saboteur', 'sprite_slagborn', 2, 14, 10, 'normal', 'neutral');
    e.maxHp = e.hp = 460; e.damage = 12; e.specialTimer = 2.5; state.enemies.push(e); }

  // Hollis's Hollow (Southeast, Lv 3) — Bramble Boars are a recoloured boar: same body, new palette
  [[90,64],[101,65],[105,60],[93,69],[100,71],[88,59]].forEach(([tx, ty], i) => {
    state.enemies.push(makeEnemy(`ww_bramble_${i}`, 'whispering_woods', 'Bramble Boar', 'bramble', 'sprite_boar_ash', 3, tx, ty, 'normal', 'hostile'));
  });

  // Grimfang's Den (v0.16: a cave off the north-west Woods; Lv 4-5, Grimfang in the lair at the bottom)
  [[4, 20.4, 4], [7.6, 23.4, 4], [3.6, 24, 4], [20, 16, 4], [18, 4, 5], [27.6, 4.2, 5], [36, 31, 5], [46, 34.4, 5]].forEach(([tx, ty, lv], i) => {
    state.enemies.push(makeEnemy(`gd_wolf_${i}`, 'grimfang_den', 'Fallow-Touched Wolf', 'wolf', 'sprite_wolf', lv, tx, ty, 'normal', 'hostile'));
  });
  state.enemies.push(makeEnemy('rare_grimfang', 'grimfang_den', 'Grimfang the Stalker', 'grimfang', 'sprite_grimfang', 5, 51, 28.6, 'rare', 'hostile'));

  // ---- THORNMERE VALE (Lv 6-12) ----
  const V = (id, name, kind, sprite, lv, tx, ty, tier, disp, extra) => { const e = makeEnemy(id, 'thornmere', name, kind, sprite, lv, tx, ty, tier, disp); if (extra) Object.assign(e, extra); state.enemies.push(e); return e; };
  const ARC = { special: { name: 'Arc Lash', every: 9, dur: 2.2 } }, SPIT = { special: { name: 'Blight Spit', every: 10, dur: 2.0 } };
  [[20, 10], [30, 7], [36, 11], [14, 21], [32, 22], [44, 5], [8, 12], [26, 27], [52, 7], [70, 7]].forEach(([x, y], i) => V(`tv_briar_${i}`, 'Briar Wolf', 'briarwolf', 'sprite_wolf_briar', 6 + (i % 2), x, y, 'normal', 'neutral'));
  [[6, 32], [14, 30.5], [32, 33], [36, 32], [4, 42.5], [30, 42.5], [44, 42]].forEach(([x, y], i) => V(`tv_mire_${i}`, 'Seep-Mire Boar', 'mireboar', 'sprite_boar_mire', 8 + (i % 2), x, y, 'normal', 'neutral'));
  [[56, 60], [80, 62], [62, 81]].forEach(([x, y], i) => V(`tv_mire2_${i}`, 'Seep-Mire Boar', 'mireboar', 'sprite_boar_mire', 10, x, y, 'normal', 'hostile'));
  [[34, 52.6], [40, 55.4], [44, 51.4], [36, 58.4], [10, 69], [15, 72.6], [34, 69.4], [42, 71]].forEach(([x, y], i) => V(`tv_thorn_${i}`, 'Thornling', 'thornling', 'sprite_thornling', 7 + (i % 2), x, y, 'normal', 'hostile'));
  [[12, 77.4], [18, 78.4], [38, 77], [44, 78.4]].forEach(([x, y], i) => V(`tv_thorn2_${i}`, 'Thornling', 'thornling', 'sprite_thornling', 9, x, y, 'normal', 'hostile'));
  [[72, 10], [80, 9], [88, 10], [91, 27], [89, 21], [95, 21.6]].forEach(([x, y], i) => V(`tv_warden_${i}`, 'Meridian Line Warden', 'warden', 'sprite_warden', 8 + (i % 2), x, y, 'normal', 'hostile', ARC));
  [[100, 8], [108, 7], [116, 10], [110, 24], [117, 26], [106, 30]].forEach(([x, y], i) => V(`tv_hollow_${i}`, 'Hollowforged Laborer', 'hollow', 'sprite_hollow', 9 + (i % 2), x, y, 'normal', 'neutral'));
  [[90.5, 56], [96, 57], [112, 55], [116, 64], [96, 71], [88, 68.5], [108, 74], [92, 79]].forEach(([x, y], i) => V(`tv_ywarden_${i}`, 'Meridian Line Warden', 'warden', 'sprite_warden', 10 + (i % 2), x, y, 'normal', 'hostile', ARC));
  [[90, 63.5], [110, 68], [117, 58], [100, 78]].forEach(([x, y], i) => V(`tv_yhollow_${i}`, 'Hollowforged Laborer', 'hollow', 'sprite_hollow', 10 + (i % 2), x, y, 'normal', 'hostile'));
  [[58, 66], [62.5, 72.5], [70, 65.5], [76, 70], [80.5, 74.5], [66.5, 79], [74, 79.5], [56, 74]].forEach(([x, y], i) => V(`tv_plaug_${i}`, 'Plaugist Scavenger', 'plaugist', 'sprite_plaugist', 10 + (i % 2), x, y, 'normal', 'hostile', SPIT));
  // the two named rares are "bring a crew" fights: double the usual rare health
  [V('rare_silt', 'Mother Silt', 'silt', 'sprite_silt', 11, 71, 71, 'rare', 'hostile', { castName: 'Fallow Surge', castType: 'volley' }),
   V('rare_sorrel', 'Line-Captain Sorrel', 'sorrel', 'sprite_sorrel', 11, 104, 63.6, 'rare', 'hostile', { castName: 'Grid Discharge' })].forEach(e => { e.maxHp = e.hp = e.maxHp * 2; });

  // ---- ANVIL REACHES (Lv 12-17) ----
  // the Reaches hit harder than the vale: a real step up at Lv 12 (see AR_TOUGH)
  const A = (id, name, kind, sprite, lv, tx, ty, tier, disp, extra) => { const e = makeEnemy(id, 'anvil_reaches', name, kind, sprite, lv, tx, ty, tier, disp); if (extra) Object.assign(e, extra);
    e.maxHp = e.hp = Math.round(e.maxHp * AR_TOUGH.hp * (tier === 'rare' ? AR_TOUGH.rareHp : 1)); e.damage = Math.round(e.damage * AR_TOUGH.dmg);
    if (tier === 'normal' && (e.special || kind === 'smelter' || kind === 'stalker')) e.firstSpecial = 2.5;   // their trick comes early in the fight
    state.enemies.push(e); return e; };
  const PICK = { special: { name: 'Pick Swing', every: 10, dur: 2.0 } }, DEBT = { special: { name: 'Debt Lash', every: 8, dur: 2.4 } };
  [[70, 60], [78, 66], [88, 62], [96, 70], [106, 64], [112, 74], [84, 80], [100, 84], [72, 76], [92, 56], [44, 84], [30, 86]].forEach(([x, y], i) => A(`ar_ram_${i}`, 'Crag Ram', 'cragram', 'sprite_cragram', 12 + (i % 2), x, y, 'normal', 'neutral'));
  [[64.8, 80.2], [55.4, 77.6], [64, 72.6], [55.2, 62], [64, 57.6], [54.4, 56]].forEach(([x, y], i) => A(`ar_convoy_${i}`, "Foremen's Guard", 'foreguard', 'sprite_foreguard', 12 + (i % 2), x, y, 'normal', 'hostile', PICK));
  [[52, 40.4], [66, 41.6], [75, 40.4], [51.4, 44.4], [71, 48], [60, 33]].forEach(([x, y], i) => A(`ar_guard_${i}`, "Foremen's Guard", 'foreguard', 'sprite_foreguard', 13 + (i % 3), x, y, 'normal', 'hostile', PICK));
  [[55, 44.4], [62, 47.4], [64, 45], [78, 45], [58.4, 40.6], [50.2, 41]].forEach(([x, y], i) => A(`ar_tally_${i}`, 'Deepvein Tallyman', 'tallyman', 'sprite_tallyman', 13 + (i % 3), x, y, 'normal', 'hostile', DEBT));
  [[8, 34.6], [17, 32.2], [26, 34.6], [12, 45.4], [27, 46.6], [36, 30.6], [31.6, 30]].forEach(([x, y], i) => A(`ar_smelt_${i}`, 'Hollowforged Smelter', 'smelter', 'sprite_smelter', 14 + (i % 3), x, y, 'normal', 'hostile'));
  [[4, 37.6], [11, 39.6], [20, 35.6], [31, 36], [33.6, 44.2], [37, 41.6], [6, 28.6], [23, 29]].forEach(([x, y], i) => A(`ar_hound_${i}`, 'Slag Hound', 'slaghound', 'sprite_slaghound', 14 + (i % 2), x, y, 'normal', 'hostile'));
  [[92, 30], [100, 31], [110, 33.6], [117, 41], [96, 47.6], [106, 41.6], [113, 47.4], [104, 35]].forEach(([x, y], i) => { const e = A(`ar_husk_${i}`, 'Firstforged Husk', 'husk', 'sprite_husk', 15 + (i % 2), x, y, 'normal', 'hostile'); e.maxHp = e.hp = Math.round(e.maxHp * 1.25); });
  [[10, 14], [26, 12], [38, 16], [46, 6], [74, 14], [84, 8], [94, 15], [110, 12], [116, 20], [6, 21]].forEach(([x, y], i) => A(`ar_stalk_${i}`, 'Greyspine Stalker', 'stalker', 'sprite_stalker', 16 + (i % 2), x, y, 'normal', 'hostile'));
  [[54, 10.4], [65, 10.4], [60, 14]].forEach(([x, y], i) => A(`ar_sentry_${i}`, 'Shaft Nine Sentry', 'foreguard', 'sprite_sentry', 17, x, y, 'normal', 'hostile', PICK));
  // named rares: double health like Thornmere's, so they're worth bringing your crew for
  [A('rare_crane', 'Tallymaster Crane', 'crane', 'sprite_crane', 15, 66.2, 40.6, 'rare', 'hostile', { castName: 'Foreclosure' }),
   A('rare_scrapking', 'The Scrapheap King', 'scrapking', 'sprite_scrapking', 16, 112, 30.4, 'rare', 'hostile', { castName: 'Scrap Storm', castType: 'volley' }),
   A('rare_whitemane', 'Old Whitemane', 'whitemane', 'sprite_whitemane', 17, 28, 5, 'rare', 'hostile', { castName: 'Avalanche Roar', castType: 'volley', pounce: true })].forEach(e => { e.maxHp = e.hp = e.maxHp * 2; });

  // ---- ASHEN QUARRY (v0.20 · Lv 15-18) ----
  // a notch above the Reaches (AQ_TOUGH). New tricks reuse old ones by `ai`: 'pour' (red ground under someone), 'gas' (a
  // delayed cloud under the target), 'mend' (heals a hurt ally unless interrupted), 'pounce' (leaps on whoever stands furthest back)
  const Q = (id, name, kind, sprite, lv, tx, ty, tier, disp, extra) => { const e = makeEnemy(id, 'ashen_quarry', name, kind, sprite, lv, tx, ty, tier, disp); if (extra) Object.assign(e, extra);
    e.maxHp = e.hp = Math.round(e.maxHp * AQ_TOUGH.hp * (tier === 'rare' ? AQ_TOUGH.rareHp : 1)); e.damage = Math.round(e.damage * AQ_TOUGH.dmg);
    if (tier === 'normal' && (e.special || e.ai)) e.firstSpecial = 2.5;
    if (e.ai === 'gas') e.gasT = 3 + Math.random() * 4;
    state.enemies.push(e); return e; };
  const BLAST = { ai: 'pour', aiText: 'BLASTING CHARGE!', aiCol: '#fca5a5' }, CRUSH = { special: { name: 'Crushing Blow', every: 9, dur: 2.2 } }, BASH = { special: { name: 'Shield Bash', every: 8, dur: 2.0 } };
  [[38, 7], [52, 10], [66, 6], [80, 10], [92, 6], [110, 8], [116, 20], [6, 88], [112, 86]].forEach(([x, y], i) => Q(`aq_goat_${i}`, 'Ash Goat', 'ashgoat', 'sprite_cragram', 15, x, y, 'normal', 'neutral'));
  [[6, 24], [24, 24], [28, 36], [3, 48], [28, 50], [5, 68], [28, 64], [22, 80], [8, 84], [52, 21], [80, 21.5], [114, 12], [108, 82], [116, 78]].forEach(([x, y], i) => {
    const e = Q(`aq_vulture_${i}`, 'Ash Vulture', 'vulture', 'sprite_aq_vulture', 15, x, y, 'normal', 'hostile', { fast: true }); e.maxHp = e.hp = Math.round(e.maxHp * 0.8); });
  [[11.5, 32], [21.5, 44], [11.5, 58.4], [21, 72.4], [6, 44], [26, 31]].forEach(([x, y], i) => Q(`aq_rimblast_${i}`, 'Deepvein Blaster', 'blaster', 'sprite_aq_blaster', 15 + (i % 2), x, y, 'normal', 'hostile', BLAST));
  [[50, 28.5], [66, 28.5], [84, 28.5], [36.5, 34], [36.5, 62], [36.5, 72], [93.5, 36], [93.5, 64], [48, 81.5], [60, 81.5], [80, 81.5]].forEach(([x, y], i) => Q(`aq_blast_${i}`, 'Deepvein Blaster', 'blaster', 'sprite_aq_blaster', 16, x, y, 'normal', 'hostile', BLAST));
  [[93.5, 58], [70, 81.5], [56, 28.5], [50, 35.5], [76, 35.5], [86.5, 46], [86.5, 62], [43.5, 62], [43.5, 68], [52, 74.5], [64, 74.5], [76, 74.5]].forEach(([x, y], i) => Q(`aq_crush_${i}`, 'Hollowforged Crusher', 'crusher', 'sprite_aq_crusher', 16 + (i > 2 ? 1 : 0), x, y, 'normal', 'hostile', CRUSH));
  [[104, 33], [111, 34.6], [115, 40], [106, 52], [112, 59.6], [117, 66]].forEach(([x, y], i) => Q(`aq_surv_${i}`, 'Halcyon Surveyor', 'surveyor', 'sprite_aq_surveyor', 17, x, y, 'normal', 'hostile', { ai: 'mend', aiText: 'Recalibrate' }));
  [[102.5, 31], [109, 44.6], [117, 48], [103, 57], [110, 62], [115.6, 69]].forEach(([x, y], i) => Q(`aq_cward_${i}`, 'Compact Warden', 'cwarden', 'sprite_aq_cwarden', 17, x, y, 'normal', 'hostile', BASH));
  [[109.5, 26.5], [118.4, 42], [103, 40], [107, 70]].forEach(([x, y], i) => { const e = Q(`aq_rifle_${i}`, 'Halcyon Rifleman', 'rifleman', 'sprite_rifleman', 17, x, y, 'normal', 'hostile');
    e.maxHp = e.hp = Math.round(e.maxHp * 0.85); e.ranged = 200; e.special = { name: 'Aimed Shot', every: 9, dur: 2.2 }; e.firstSpecial = 2.5; });
  [[50, 43], [58, 42], [74, 42], [80.5, 52], [50, 52], [56, 55], [77, 56], [68, 69], [60, 69.4]].forEach(([x, y], i) => Q(`aq_lung_${i}`, 'Plaugist Ashlung', 'ashlung', 'sprite_aq_ashlung', 17 + (i % 2), x, y, 'normal', 'hostile', { ai: 'gas', aiText: 'ASH COUGH!' }));
  [[53, 62], [80.5, 63], [71, 54], [50, 48], [80.5, 45]].forEach(([x, y], i) => { const e = Q(`aq_eater_${i}`, 'Plaugist Cell-Eater', 'celleater', 'sprite_aq_celleater', 18, x, y, 'normal', 'hostile', { ai: 'pounce' }); e.maxHp = e.hp = Math.round(e.maxHp * 1.2); });
  [Q('rare_ninefold', 'Old Ninefold', 'ninefold', 'sprite_aq_ninefold', 17, 86.5, 68.4, 'rare', 'hostile', { castName: 'Bucket Sweep', castType: 'volley' }),
   Q('rare_corvane', 'Surveyor-Captain Corvane', 'corvane', 'sprite_aq_corvane_s', 17, 112.4, 48.6, 'rare', 'hostile', { castName: 'Lamp Barrage', castType: 'volley', ranged: 190 }),
   Q('rare_motherash', 'Mother Ash', 'motherash', 'sprite_aq_motherash', 18, 75.5, 49.8, 'rare', 'hostile', { castName: 'Fallow Bloom', castType: 'volley' })].forEach(e => { e.maxHp = e.hp = e.maxHp * 2; });

  // ---- SLAGBORN HOLLOW: spawned by the dungeon system (spawnDungeon) ----

  // ---- GATHERING NODES ----
  // v0.19: hand-placed ones are only the quest-only Hearthgate herbs, Hollis's hives and the dungeon seams; scatterNodes() does the open maps
  [
    ...[6, 21, 27].map(tx => ({ map: 'hearthgate', tx, ty: 5.6, type: 'herb', name: 'Hearthbloom', questOnly: true })),   // "picked between the rails" (A Crew of Your Own)
    ...[[91, 61], [103, 62], [97, 67], [89, 68], [104, 69]].map(([tx, ty]) => ({ map: 'whispering_woods', tx, ty, type: 'honey', name: 'Wild Honeycomb' })),
    { map: 'slagborn_hollow', tx: 30, ty: 8, type: 'ore', name: 'Deepvein Silver' }, { map: 'slagborn_hollow', tx: 40, ty: 28, type: 'ore', name: 'Deepvein Silver' },
    { map: 'millward', tx: 20.4, ty: 30.6, type: 'ore', name: 'Deepvein Silver' }, { map: 'millward', tx: 114, ty: 36, type: 'ore', name: 'Deepvein Silver' },
    { map: 'millward', tx: 96, ty: 15.4, type: 'essence', name: 'Hearthglass Shard' }, { map: 'millward', tx: 109, ty: 15.4, type: 'essence', name: 'Hearthglass Shard' }
  ].forEach((n, i) => state.nodes.push({ id: `node_${i}`, map: n.map, x: n.tx * TILE, y: n.ty * TILE, type: n.type, name: n.name, mat: NODE_MAT[n.name], respawn: 0, questOnly: !!n.questOnly }));
  scatterNodes();
  spawnDepot(); spawnDungeon('slagborn_hollow'); spawnDungeon('shaft_nine');
  settleTrees();
}

function initNewGame(cls) {
  cls = CLASS_DEFS[cls] ? cls : (state.character ? state.character.classId : 'vanguard');
  state.mapId = 'ironhearth'; state.lastSubzoneId = null; state.clock = Atmo.START_CLOCK;
  state.level = 1; state.xp = 0; state.xpToNext = getXpForLevel(1);
  state.gold = 25; state.dust = 0; state.tokens = 0;
  state.potions = 2; state.potionCd = 0;
  state.mats = {}; state.prof = profDefaults(null); state.elixir = null; state.ward = null; state.kits = 0;
  state.wayshrines = { ironhearth: true, rangers_rest: false, thornmere: false, brasshollow: false, ashwatch: false }; state.visited = {};
  state.varekDefeated = false;
  state.controlledId = 'main'; state.stance = 'ENGAGE'; state.autoAttack = true; state.engagedId = null;
  state.bag = []; state.playerCast = null; state.selectedAllyId = null;
  state.quests = { active: {}, completed: {} };
  state.inns = {}; state.currentInn = null; state.petKind = null; state.stolen = 0; state.stealth = null; state.hearth = { bind: 'ironhearth', cd: 0 }; state.playTime = 0; state.oocTimer = 0;
  state.talents = {}; state.respecs = 0; state.rested = 0; state.objectsUsed = {}; talentVer++;
  state.depot = mdDefaults(); state.wf = {}; state.dungeons = { slagborn_hollow: mdDefaults(), shaft_nine: mdDefaults() }; state.denStash = false;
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
      potions: state.potions, mats: state.mats, prof: state.prof, elixir: state.elixir, ward: state.ward, kits: state.kits,
      wayshrines: state.wayshrines, varekDefeated: state.varekDefeated,
      aiOptions: state.aiOptions, autoAttack: state.autoAttack, bag: state.bag, quests: state.quests, trackerCollapsed: state.trackerCollapsed, visited: state.visited,
      inns: state.inns, hearth: state.hearth, playTime: state.playTime,
      freeHire: !!state.freeHire, known: state.known, talents: state.talents, respecs: state.respecs, rested: Math.round(state.rested), objectsUsed: state.objectsUsed, currentInn: state.currentInn || null, petKind: state.petKind || null, stolen: state.stolen || 0, depot: state.depot, dungeons: { slagborn_hollow: dgState('slagborn_hollow'), shaft_nine: dgState('shaft_nine') }, denStash: !!state.denStash, savedAt: Date.now(), restingAtInn: inTown(), layouts: { ...MAP_LAYOUT }, clock: Math.round(state.clock || 0),
      main: { x: main.x, y: main.y, equipment: main.equipment },
      hirelings: hirelings().map(m => ({ id: m.id, cls: m.cls, name: m.name, look: m.look, tier: m.tier, level: m.level, xp: m.xp, hpMul: m.hpMul, powMul: m.powMul,
        share: m.share, earned: m.earned, isAlt: m.isAlt, spec: m.spec, altId: m.altId, equipment: hasGear(m) ? m.equipment : null, x: m.x, y: m.y, wfUntil: m.wfUntil, wfWipes: m.wfWipes, petKind: m.petKind || null }))
    };
    if (state.character) { Profile.writeSave(state.character.id, payload); Profile.touchChar(state.character.id, { level: state.level, mapId: outerMapId(), played: Date.now() }); }
    if (showMsg) showToast('💾 Game Saved Offline!');
  } catch (e) {}
}

function loadGame(data, cls) {
  try {
    initNewGame(cls);
    if (!data) return;
    state.mapId = MAPS[data.mapId] ? data.mapId : 'ironhearth';
    state.level = data.level || 1; state.xp = Math.round(data.xp || 0); state.xpToNext = getXpForLevel(state.level);
    state.gold = data.gold ?? 25; state.dust = data.dust || 0; state.tokens = data.tokens || 0;
    state.potions = data.potions ?? 2;
    state.mats = data.mats || {};
    if (data.materials && !data.mats) { addMat('hearthbloom', data.materials.herb || 0); addMat('copper', data.materials.ore || 0); addMat('honeycomb', data.materials.honey || 0); }   // pre-0.13 saves
    state.prof = profDefaults(data.prof); state.elixir = data.elixir || null; state.ward = data.ward || null; state.kits = data.kits || 0;
    if (data.wayshrines) state.wayshrines = { ironhearth: true, rangers_rest: !!data.wayshrines.rangers_rest, thornmere: !!data.wayshrines.thornmere, brasshollow: !!data.wayshrines.brasshollow, ashwatch: !!data.wayshrines.ashwatch };
    state.varekDefeated = !!data.varekDefeated;
    if (data.aiOptions) state.aiOptions = { ...state.aiOptions, ...data.aiOptions };
    state.autoAttack = data.autoAttack !== false; state.stance = 'ENGAGE'; state.engagedId = null;
    if (Array.isArray(data.bag)) state.bag = data.bag;
    if (data.quests) state.quests = { active: data.quests.active || {}, completed: data.quests.completed || {} };
    if (typeof data.trackerCollapsed === 'boolean') state.trackerCollapsed = data.trackerCollapsed;
    state.visited = data.visited || {};
    if (!data.visited) {   // older saves: anywhere you finished a quest, or a wayshrine you found, counts as visited
      Object.keys(state.quests.completed).forEach(id => { const d = QUEST_DEFS[id]; if (!d) return; [d.giverId, d.turnInId].forEach(n => { const q = QUEST_GIVERS.find(g => g.id === n); if (q) state.visited[q.map] = true; }); });
      if (state.wayshrines.rangers_rest) state.visited.whispering_woods = true; if (state.wayshrines.thornmere) state.visited.thornmere = true;
    }
    state.visited[state.mapId] = true;
    if (data.inns) state.inns = data.inns;
    if (data.hearth) state.hearth = { bind: INNS[data.hearth.bind] ? data.hearth.bind : 'ironhearth', cd: data.hearth.cd || 0 };
    state.currentInn = INNS[data.currentInn] ? data.currentInn : state.hearth.bind;
    state.petKind = PET_DEFS[data.petKind] ? data.petKind : null; state.stolen = data.stolen || 0;
    state.playTime = data.playTime || 0;
    state.clock = typeof data.clock === 'number' ? data.clock % Atmo.DAY_LEN : Atmo.START_CLOCK;
    // abilities: pre-0.8 characters keep everything they had reached, free
    if (data.known) state.known = data.known;
    else { state.known = {}; SKILL_UNLOCK[cls].forEach((lv, i) => { if (lv <= state.level) state.known[i] = maxRankAt(state.level); }); }
    state.freeHire = !!data.freeHire;
    state.talents = data.talents || {}; state.respecs = data.respecs || 0; state.objectsUsed = data.objectsUsed || {}; talentVer++;
    state.depot = mdDefaults(data.depot); spawnDepot();
    state.dungeons = { slagborn_hollow: mdDefaults((data.dungeons || {}).slagborn_hollow), shaft_nine: mdDefaults((data.dungeons || {}).shaft_nine) };
    if (state.varekDefeated) state.dungeons.slagborn_hollow.hardOpen = true;   // cleared it before v0.16: Hard is open
    spawnDungeon('slagborn_hollow'); spawnDungeon('shaft_nine'); state.denStash = !!data.denStash;
    if (state.xp >= state.xpToNext) state.xp = state.xpToNext - 1;   // XP curve changed in v0.8
    // Rested XP: 10% of a level per real hour logged out in a town/inn (a quarter of that in the wild), up to 1.5 levels
    state.rested = Math.round(data.rested || 0); restedGain = 0;
    if (data.savedAt && state.level < 20) {
      const hrs = Math.max(0, (Date.now() - data.savedAt) / 3.6e6), cap = state.xpToNext * 1.5;
      const add = Math.round(Math.min(cap - state.rested, hrs * 0.10 * state.xpToNext * (data.restingAtInn ? 1 : 0.25)));
      if (add > 0) { state.rested += add; restedGain = add; }
    }
    const main = state.party[0];
    const fill = eq => ({ weapon: null, armor: null, boots: null, ring: null, ...(eq || {}) });
    if (data.v === 2) {
      if (data.main) { main.x = data.main.x ?? main.x; main.y = data.main.y ?? main.y; main.equipment = fill(data.main.equipment); }
      (data.hirelings || []).forEach(h => {
        if (!CLASS_DEFS[h.cls]) return;
        const m = createMember(h.cls, h.x ?? main.x, h.y ?? main.y, { id: h.id, spec: treeOf(h.cls, h.spec) ? h.spec : defaultSpec(h.cls), name: h.name, look: h.look, tier: h.tier, level: h.level || 1, xp: Math.round(h.xp || 0), petKind: PET_DEFS[h.petKind] ? h.petKind : null,
          hpMul: h.hpMul || 1, powMul: h.powMul || 1, share: h.share || 0, earned: h.earned || 0, isAlt: !!h.isAlt, altId: h.altId || null, equipment: fill(h.equipment),
          wfUntil: h.wfUntil, wfWipes: h.wfWipes || 0 });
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
    // v0.22: saved on an older layout of this map (a remapped zone)? wake by its wayshrine (or the platform) instead
    const lv = (data.layouts || {})[state.mapId] ?? 1;
    if (MAP_SAFE[state.mapId] && lv !== MAP_LAYOUT[state.mapId]) { const sp = MAP_SAFE[state.mapId](); state.party.forEach((m, i) => { m.x = sp.x + (i % 3 - 1) * 26; m.y = sp.y + Math.floor(i / 3) * 22; }); }
    recalcPartyMaxStats(true);
  } catch (e) { console.error(e); initNewGame(cls); }
}

// ---- characters: the chosen main (name/class/look) layered over the save ----
let restedGain = 0;
const ZONE_MUSIC = { hearthgate: 'zone_hearthgate', ironhearth: 'zone_ironhearth', whispering_woods: 'zone_woods', slagborn_hollow: 'zone_slagborn', grimfang_den: 'zone_woods', thornmere: 'zone_thornmere', millward: 'dungeon_millward', shaft_nine: 'dungeon_shaft_nine', anvil_reaches: 'zone_anvil_reaches', ashen_quarry: 'zone_ashen_quarry' };
function playZoneMusic() { if (typeof isTitleOpen === 'function' && isTitleOpen()) return; Music.setVolume(settings.musicVol); Music.setMuted(settings.musicMuted); Music.play(ZONE_MUSIC[outerMapId()], 2000); }
const defaultSpec = cls => ({ vanguard: 'bulwark', mender: 'dawn', arcanist: 'ember', ranger: 'marksman', con: 'knifework' })[cls] || 'ember';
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
  state.camera.x = camAxis(p.x, map.w, canvas.width); state.camera.y = camAxis(p.y, map.h, canvas.height);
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
// camera along one axis: follow and clamp to the map, or centre a map smaller than the screen (inn interiors)
const camAxis = (p, size, view) => size <= view ? (size - view) / 2 : Math.max(0, Math.min(size - view, p - view / 2));
function transitionToMap(mapId, x, y, toastMsg = null) {
  state.stealth = null; state.party.forEach(m => { m.hold = null; });
  if (state.mapId !== mapId) Sfx.play('zone');
  if (DUNGEON_DEFS[state.mapId]) dgStandDown(state.mapId);
  if (DUNGEON_DEFS[mapId] && mapId !== state.mapId) dgStandDown(mapId);
  state.mapId = mapId; if (state.visited) state.visited[mapId] = true;
  playZoneMusic();
  setTimeout(renderQuestTracker, 0);
  state.targetEnemyId = null;
  state.playerCast = null;
  state.projectiles = []; state.fx = []; state.shakeT = 0;
  state.telegraphs = [];
  state.delayed = [];
  state.party.forEach((m, i) => { const o = FORMATION[i] || [0, 0]; m.x = x + o[0] * 0.7; m.y = y + o[1] * 0.7; });
  const map = MAPS[mapId];
  state.camera.x = camAxis(x, map.w, canvas.width); state.camera.y = camAxis(y, map.h, canvas.height);
  state.lastSubzoneId = null;
  if (toastMsg) showToast(toastMsg);
  saveGame(false);
}

function fastTravelWayshrine(dest) {
  if (!mapFromShrine && !devOn()) { showToast('🏮 Fast travel works from a wayshrine.'); Sfx.play('ui_error'); return; }
  if (dest === 'ironhearth') {
    closeModals();
    transitionToMap('ironhearth', IH_WAYSHRINE.x, IH_WAYSHRINE.y + 42);
  } else if (dest === 'thornmere' && state.wayshrines.thornmere) {
    closeModals();
    transitionToMap('thornmere', TV_WAYSHRINE.x, TV_WAYSHRINE.y + 42);
  } else if (dest === 'brasshollow' && state.wayshrines.brasshollow) {
    closeModals();
    transitionToMap('anvil_reaches', BH_WAYSHRINE.x, BH_WAYSHRINE.y + 42);
  } else if (dest === 'ashwatch' && state.wayshrines.ashwatch) {
    closeModals();
    transitionToMap('ashen_quarry', AQ_WAYSHRINE.x, AQ_WAYSHRINE.y + 42);
  } else if (dest === 'rangers_rest' && state.wayshrines.rangers_rest) {
    closeModals();
    transitionToMap('whispering_woods', WW_WAYSHRINE.x, WW_WAYSHRINE.y + 42);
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
    document.getElementById('subzoneSub').textContent = sz.sub + (DUNGEON_DEFS[state.mapId] ? (dgState(state.mapId).mode === 'hard' ? ' · Hard' : ' · Normal') : '');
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
    if (state.mapId === 'ironhearth' && !state.prof.id && state.level >= 2) showTip('profession');
    if (sz.id === 'tv_crossing' && !state.wayshrines.thornmere) {
      state.wayshrines.thornmere = true; showToast('🏮 Discovered Thornmere Crossing Wayshrine! Fast travel unlocked.'); saveGame(false);
    }
    if (sz.id === 'aq_ashwatch' && !state.wayshrines.ashwatch) { state.wayshrines.ashwatch = true; showToast('🏮 Discovered Ashwatch Wayshrine! Fast travel unlocked.'); saveGame(false); }
    if (sz.id === 'ar_brass' && !state.wayshrines.brasshollow) {
      state.wayshrines.brasshollow = true; showToast('🏮 Discovered Brasshollow Wayshrine! Fast travel unlocked.'); saveGame(false);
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
  if (def.minLevel && state.level < def.minLevel) return false;   // v0.20: the Quarry breadcrumb waits for Lv 15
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
  if (npc && npc.prof) {
    const pr = state.prof, next = PROF_TIERS[pr.tier + 1];
    if (!pr.id && state.level >= 2) return { marker: '⚒', color: '#c084fc', questId: null, mode: 'idle' };
    if (pr.id === npc.prof && next && state.level >= next.lv) return { marker: '⚒', color: '#c084fc', questId: null, mode: 'idle' };
  }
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
          act.progress[obj.id] = cur + 1; Sfx.play(act.progress[obj.id] >= obj.required ? 'quest_complete' : 'quest_progress');
          changed = true;
        }
      }
    });
    if (!wasDone && isQuestObjectivesDone(qId)) {
      const p = getPlayer();
      showToast(`⭐ Quest Ready to Turn In: ${def.title}!`);
    }
  });
  if (changed) { renderQuestTracker(); saveGame(false); }
}

function acceptQuest(qId) {
  const def = QUEST_DEFS[qId]; if (!def || !isQuestAvailable(qId)) return;
  Sfx.play('quest_accept');
  const progress = {};
  def.objectives.forEach(o => {
    // Auto-credit Ranger's Rest visit if already discovered
    if (o.type === 'visit' && o.target === 'ww_rangers' && state.wayshrines.rangers_rest) progress[o.id] = 1;
    else progress[o.id] = 0;
  });
  state.quests.active[qId] = { progress };
  WORLD_OBJECTS.forEach(o => { if (o.quest === qId && o.kind !== 'waystone') delete state.objectsUsed[o.id]; });
  if (def.tip) setTimeout(() => showTip(def.tip), 700);
  renderQuestTracker(); saveGame(false); closeModals();
}

function turnInQuest(qId) {
  const def = QUEST_DEFS[qId]; if (!def || !isQuestObjectivesDone(qId)) return;
  const questXpDue = questXp(def);   // before marking it done, so a repeatable's first turn-in pays in full
  delete state.quests.active[qId];
  state.quests.completed[qId] = (state.quests.completed[qId] || 0) + 1;
  const r = def.rewards;
  let goldNote = '';
  if (r.gold) { const g = earnGold(r.gold); goldNote = g.cut ? ` (party cut −${g.cut}g)` : ''; }
  if (r.tokens) state.tokens += r.tokens;
  if (r.potions) state.potions += r.potions;
  if (r.mats) { addMat('hearthbloom', r.mats.herb || 0); addMat('copper', r.mats.ore || 0); }
  let gearName = null;
  if (typeof r.gear === 'function') { const item = r.gear(); state.bag.push(item); gearName = item.name; refreshBagBadge(); }
  Sfx.play('quest_complete');
  const xpGot = gainXp(questXpDue);
  if (qId === 'hg7_gatewall') setTimeout(() => showTip('done'), 1200);
  const p = getPlayer();
  spawnParticles(p.x, p.y, '#facc15', 22);
  spawnText(p.x, p.y - 54, 'QUEST COMPLETE', '#facc15', 16); spawnText(p.x, p.y - 36, `+${xpGot} XP`, '#c084fc', 13);   // v0.18.2: no pill
  renderQuestTracker(); saveGame(false); closeModals();
}

function openNpc(npcId) {
  updateQuestProgress('talk', npcId);
  const npc = QUEST_GIVERS.find(n => n.id === npcId);
  const mode = getNpcQuestStatus(npcId).mode;
  if (npc && npc.kind === 'trainer' && mode !== 'turnIn' && mode !== 'offer') { openTrainer(npcId); return; }
  if (npc && npc.prof && mode !== 'turnIn' && mode !== 'offer') { openProfession(npc.prof); return; }
  openNpcQuestModal(npcId);
}
function openNpcQuestModal(npcId) {
  const npc = QUEST_GIVERS.find(n => n.id === npcId); if (!npc) return;
  const st = getNpcQuestStatus(npcId);
  state.activeQuestModalCtx = { npcId, questId: st.questId, mode: st.mode };
  // the giver stands on the panel: first frame of their sprite strip only (strips are square frames side by side)
  const img = AssetManager.get(npc.assetKey), por = document.getElementById('qModalPortrait');
  const frames = img && img.naturalHeight ? Math.max(1, Math.round(img.naturalWidth / img.naturalHeight)) : 1;
  if (img && img.src) { por.innerHTML = ''; por.style.backgroundImage = `url("${img.src}")`; por.style.backgroundSize = `${frames * 100}% 100%`; por.style.backgroundPosition = '0 0'; }
  else { por.style.backgroundImage = 'none'; por.innerHTML = `<div class="w-full h-full flex items-end justify-center text-7xl">${npc.icon}</div>`; }
  document.getElementById('qModalNpcName').textContent = npc.name;
  document.getElementById('qModalNpcTitle').textContent = npc.title;
  const body = document.getElementById('qModalBody'), rail = document.getElementById('qModalRail'), footer = document.getElementById('qModalFooter');
  const label = t => `<div class="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">${t}</div>`;
  const btn = (fn, text, kind, flex = 'flex-1') => `<button onclick="${fn}" class="${flex} min-h-[44px] px-2 rounded-xl text-xs ${kind === 'go' ? 'bg-amber-500 hover:bg-amber-400 border border-amber-300 text-slate-950 font-extrabold' : kind === 'win' ? 'bg-emerald-500 hover:bg-emerald-400 border border-emerald-300 text-slate-950 font-extrabold' : 'bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 font-bold'}">${text}</button>`;
  const key = k => ` <span class="text-[10px] font-extrabold px-1 py-0.5 rounded bg-black/20">${k}</span>`;

  document.getElementById('qStagePanel').classList.toggle('q-short', st.mode === 'idle' || !st.questId);
  if (st.mode === 'idle' || !st.questId) {
    body.innerHTML = `<p class="text-[13px] text-slate-200 leading-relaxed italic">“${npc.idleLine}”</p>`;
    rail.innerHTML = `<div class="text-[11px] text-slate-400 leading-snug">No quests from ${npc.name} right now.</div>`;
    footer.innerHTML = btn('closeModals()', 'Close' + key('Esc'));
  } else {
    const q = QUEST_DEFS[st.questId], act = state.quests.active[q.id];
    const badge = q.repeatable ? `<span class="px-2 py-0.5 rounded-full bg-sky-900/70 text-sky-300 border border-sky-500/40 text-[10px] font-extrabold tracking-wide">BOUNTY</span>`
      : `<span class="px-2 py-0.5 rounded-full bg-amber-900/50 text-amber-300 border border-amber-500/40 text-[10px] font-extrabold tracking-wide">${q.type === 'story' ? 'STORY' : 'QUEST'}</span>`;
    const dialogText = st.mode === 'offer' ? q.dialogue.offer : st.mode === 'turnIn' ? q.dialogue.turnIn : q.dialogue.progress;
    body.innerHTML = `<div class="flex items-center gap-2 flex-wrap"><h3 class="text-lg font-extrabold text-slate-50 leading-tight">${q.title}</h3>${badge}${st.mode === 'turnIn' ? `<span class="px-2 py-0.5 rounded-full bg-emerald-900/60 text-emerald-300 border border-emerald-500/40 text-[10px] font-extrabold tracking-wide">COMPLETE</span>` : ''}</div>
      <p class="text-[13px] text-slate-300 leading-relaxed">“${dialogText}”</p>`;
    const objHtml = q.objectives.map(o => {
      const cur = st.mode === 'offer' ? 0 : act ? (act.progress[o.id] || 0) : 0, done = cur >= o.required;
      return `<div class="flex items-start gap-1.5 text-[11px] leading-snug ${done ? 'text-emerald-300' : 'text-slate-200'}"><span class="mt-0.5 w-3 h-3 shrink-0 rounded-sm border-2 ${done ? 'border-emerald-400 bg-emerald-400' : 'border-emerald-400/80'}"></span><span class="flex-1 min-w-0 text-[12px]">${o.label}</span><span class="font-mono font-bold ${done ? 'text-emerald-300' : 'text-emerald-200/80'}">${cur}/${o.required}</span></div>`;
    }).join('');
    const r = q.rewards, chip = (cls, t) => `<span class="px-2 py-0.5 rounded-full border text-[11px] font-bold ${cls}">${t}</span>`, chips = [];
    chips.push(chip('bg-violet-950/70 border-violet-400/40 text-violet-200', `+${Math.round(questXp(q) * settings.xpRate).toLocaleString()} XP`));
    if (r.gold) chips.push(chip('bg-amber-950/70 border-amber-400/40 text-amber-200', `${r.gold}g`));
    if (r.tokens) chips.push(chip('bg-sky-950/70 border-sky-400/40 text-sky-200', `${r.tokens} Token${r.tokens > 1 ? 's' : ''}`));
    if (r.potions) chips.push(chip('bg-rose-950/70 border-rose-400/40 text-rose-200', `${r.potions} Potion${r.potions > 1 ? 's' : ''}`));
    if (r.mats) chips.push(chip('bg-emerald-950/70 border-emerald-400/40 text-emerald-200', `+${r.mats.herb} Herb · +${r.mats.ore} Copper`));
    let gearHtml = '';
    if (typeof r.gear === 'function') {
      const it = r.gear(), ic = it.slot === 'weapon' ? '🗡️' : it.slot === 'boots' ? '🥾' : it.slot === 'ring' ? '💍' : '🛡️';
      gearHtml = `<div class="flex items-center gap-2 px-2 py-1 rounded-lg bg-slate-950 border border-slate-700"><span class="text-base leading-none">${ic}</span><div class="min-w-0"><div class="text-[11px] font-extrabold leading-tight rarity-${it.rarity}">${it.name}</div><div class="text-[10px] text-slate-400">${it.rarity[0].toUpperCase() + it.rarity.slice(1)} ${it.slot}${it.power ? ` · +${it.power} Pwr` : ''}${it.hp ? ` · +${it.hp} HP` : ''}</div></div></div>`;
    }
    body.innerHTML += `<div class="pt-2 border-t border-slate-800 space-y-1">${label(q.objectives.length > 1 ? 'Objectives' : 'Objective')}${objHtml}</div>`;
    rail.innerHTML = `${label('Rewards')}${gearHtml}<div class="flex flex-wrap gap-1">${chips.join('')}</div>`;
    footer.innerHTML = st.mode === 'offer' ? btn('closeModals()', 'Decline') + btn(`acceptQuest('${q.id}')`, 'Accept' + key('E / A'), 'go', 'flex-[1.7]')
      : st.mode === 'turnIn' ? btn(`turnInQuest('${q.id}')`, 'Claim Rewards' + key('E / A'), 'win')
      : btn('closeModals()', 'On It' + key('E / Esc'));
  }
  closeModals(false);
  document.getElementById('questModal').classList.remove('hidden');
  body.scrollTop = 0; rail.scrollTop = 0;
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
    return `<div onclick="openQuestLog('${qId}')" class="rounded-lg p-1.5 border cursor-pointer hover:border-amber-400/60 ${ready ? 'bg-amber-950/50 quest-ready-pulse' : 'bg-slate-950/60 border-slate-800'}">
      <div class="font-bold text-[11px] ${def.repeatable ? 'text-sky-300' : 'text-amber-200'} truncate">${def.title}</div>
      <div class="mt-0.5 space-y-0.5">${objs}</div>
      ${ready ? `<div class="mt-1 text-[10px] font-extrabold text-yellow-300">★ Turn In: ${giver ? giver.name : 'Hub'}</div>` : ''}</div>`;
  }).join('');
}

function openQuestLog(qId) {
  state.questLogFocus = qId || null; openModal('questLogModal');
  if (qId) requestAnimationFrame(() => { const el = document.getElementById('qlog_' + qId); if (el) el.scrollIntoView({ block: 'nearest' }); });
}
// Abandon (v0.16.1): first tap arms the button for 3 s, second tap drops the quest. Progress and the quest's world objects
// (boulders, waystones, crates...) reset, and the giver offers it again.
let qlArmed = null, qlArmT = null;
function abandonQuest(qId) {
  if (!state.quests.active[qId]) return;
  if (qlArmed !== qId) {
    qlArmed = qId; clearTimeout(qlArmT); qlArmT = setTimeout(() => { qlArmed = null; if (!document.getElementById('questLogModal').classList.contains('hidden')) renderQuestLogModal(); }, 3000);
    renderQuestLogModal(); return;
  }
  qlArmed = null; clearTimeout(qlArmT);
  delete state.quests.active[qId];
  WORLD_OBJECTS.forEach(o => { if (o.quest === qId) delete state.objectsUsed[o.id]; });
  if (state.questLogFocus === qId) state.questLogFocus = null;
  questVersion++; renderQuestTracker(); saveGame(false);
  showToast(`📜 Abandoned: ${QUEST_DEFS[qId].title}. Its giver can offer it again.`); Sfx.play('ui_error');
  renderQuestLogModal();
}
function renderQuestLogModal() {
  const f = state.questLogFocus, activeIds = Object.keys(state.quests.active).sort((a, b) => (b === f) - (a === f)), completedIds = Object.keys(state.quests.completed);
  const activeHtml = activeIds.length === 0 ? `<div class="text-slate-400 py-3 text-center">No active quests.</div>`
    : activeIds.map(qId => {
      const q = QUEST_DEFS[qId], act = state.quests.active[qId], ready = isQuestObjectivesDone(qId), giver = QUEST_GIVERS.find(g => g.id === (q.turnInId || q.giverId));
      return `<div id="qlog_${qId}" class="bg-slate-900/80 border ${ready ? 'border-amber-400' : 'border-slate-700'} ${qId === f ? 'quest-focus' : ''} rounded-xl p-3 space-y-1.5">
        <div class="flex items-center justify-between"><span class="font-extrabold text-sm ${q.repeatable ? 'text-sky-300' : 'text-amber-300'}">${q.title}</span><span class="text-[10px] text-slate-400">${giver ? giver.name : ''}</span></div>
        <div class="space-y-1">${q.objectives.map(o => { const c = act.progress[o.id] || 0; return `<div class="flex justify-between text-xs ${c >= o.required ? 'text-emerald-300' : 'text-slate-200'}"><span>${c >= o.required ? '✅' : '▫️'} ${o.label}</span><span class="font-mono font-bold">${c}/${o.required}</span></div>`; }).join('')}</div>
        ${ready ? `<div class="text-[11px] font-bold text-yellow-300 pt-1">★ Return to ${giver.name} to claim your reward!</div>` : (q.dialogue && q.dialogue.progress ? `<div class="text-[11px] text-slate-400 italic pt-0.5">🧭 ${q.dialogue.progress}</div>` : '')}
        <div class="flex justify-end pt-1"><button onclick="abandonQuest('${qId}')" class="text-[10px] px-2.5 py-1 rounded-lg font-bold ${qlArmed === qId ? 'bg-rose-600 text-white' : 'bg-slate-800 hover:bg-slate-700 text-slate-400'}">${qlArmed === qId ? 'Tap again to abandon' : 'Abandon'}</button></div></div>`;
    }).join('');
  const compHtml = completedIds.length === 0 ? `<div class="text-slate-500 text-[11px]">None completed yet.</div>`
    : completedIds.map(qId => { const q = QUEST_DEFS[qId]; return q ? `<div class="flex items-center justify-between px-3 py-1.5 rounded-lg bg-slate-900/50 border border-slate-800 text-slate-300"><span>✅ ${q.title}</span><span class="text-[10px] font-mono text-emerald-400">Done ×${state.quests.completed[qId]}</span></div>` : ''; }).join('');
  document.getElementById('questLogContent').innerHTML = `<div><h3 class="text-xs font-bold uppercase tracking-wider text-amber-300 mb-2">Active Quests (${activeIds.length})</h3><div class="space-y-2">${activeHtml}</div></div>
    <div><h3 class="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Completed Quests (${completedIds.length})</h3><div class="space-y-1.5">${compHtml}</div></div>`;
}

// ==================== VISUAL EFFECTS ====================
// Particles glow additively; `state.fx` holds shaped effects (rings, beams, slashes, lines, meteors, heal columns).
const reducedFx = () => settings.effects === 'reduced';
function burst(x, y, color, n, o = {}) {
  if (state.particles.length > (reducedFx() ? 160 : 520)) return;
  if (reducedFx()) n = Math.ceil(n * 0.4);
  for (let i = 0; i < n; i++) {
    const a = o.angle != null ? o.angle + (Math.random() - 0.5) * (o.spread ?? 6.28) : Math.random() * 6.28, sp = (o.speed || 110) * (0.4 + Math.random() * 0.8);
    const life = (o.life || 0.5) * (0.6 + Math.random() * 0.7);
    state.particles.push({ x: x + (o.jitter ? (Math.random() - 0.5) * o.jitter : 0), y: y + (o.jitterY ? (Math.random() - 0.5) * o.jitterY : 0),
      vx: Math.cos(a) * sp, vy: Math.sin(a) * sp + (o.vy || 0), color, size: (o.size || 3) * (0.6 + Math.random() * 0.8), life, maxLife: life,
      grav: o.grav || 0, drag: o.drag || 0, glow: o.glow !== false });
  }
}
function addFx(o) { if (state.fx.length > 70) state.fx.shift(); o.t = 0; state.fx.push(o); return o; }
const ring = (x, y, color, r0, r1, dur = 0.45, width = 3, ground = true) => addFx({ type: 'ring', x, y, color, r0, r1, dur, width, ground });
function healFx(m, big) { addFx({ type: 'column', m, dur: big ? 0.8 : 0.55, color: '#4ade80', h: big ? 90 : 60 }); burst(m.x, m.y + 10, '#86efac', big ? 12 : 6, { angle: -Math.PI / 2, spread: 1.2, speed: 70, life: 0.7, size: 3, jitter: 26 }); }
function levelBeam(m, small = false) {
  addFx({ type: 'beam', m, dur: small ? 1.4 : 2.4, w: small ? 16 : 28, h: small ? 150 : 300, color: '#fde047' });
  ring(m.x, m.y + 14, '#fde047', 10, small ? 60 : 110, 0.8, 4);
  if (!small) state.delayed.push({ t: 0.45, fn: () => ring(m.x, m.y + 14, '#fef9c3', 10, 140, 0.9, 3) });
}
function shake(mag = 4, dur = 0.14) { if (settings.shake === false) return; state.shakeT = dur; state.shakeMag = mag; }
// Per-ability look & sound (called once a skill actually fires)
function castFx(caster, id, target) {
  const tx = target ? target.x : caster.x, ty = target ? target.y : caster.y;
  switch (id) {
    case 'shieldSlam': addFx({ type: 'slash', x: tx, y: ty, ang: Math.atan2(ty - caster.y, tx - caster.x), r: 34, dur: 0.2, color: '#fcd34d', w: 6 }); burst(tx, ty, '#f59e0b', 10, { speed: 160 }); Sfx.play('hit_heavy'); break;
    case 'cleave': addFx({ type: 'slash', x: caster.x, y: caster.y, ang: caster.facing > 0 ? 0 : Math.PI, r: 70, arc: 2.4, dur: 0.22, color: '#e2e8f0', w: 7 }); Sfx.play('cleave'); break;
    case 'battleShout': ring(caster.x, caster.y + 10, '#fbbf24', 20, 170, 0.6, 5); burst(caster.x, caster.y, '#fde68a', 16, { speed: 200, life: 0.5 }); Sfx.play('shout'); break;
    case 'taunt': if (target) { addFx({ type: 'line', a: caster, b: target, dur: 0.4, color: '#ef4444' }); ring(tx, ty + 10, '#ef4444', 6, 46, 0.4, 3); } Sfx.play('taunt'); break;
    case 'shieldBash': burst(tx, ty, '#fde047', 8, { speed: 140 }); Sfx.play('hit_heavy'); break;
    case 'aegisWall': ring(caster.x, caster.y, '#60a5fa', 30, 60, 0.5, 4, false); burst(caster.x, caster.y, '#93c5fd', 14, { speed: 90 }); Sfx.play('aegis'); break;
    case 'fireball': burst(caster.x + caster.facing * 14, caster.y - 6, '#fb923c', 8, { speed: 60 }); Sfx.play('fireball'); break;
    case 'frostNova': {
      const r = CLASS_DEFS.arcanist.skills.find(k => k.id === 'frostNova').range || 140;
      ring(caster.x, caster.y + 10, '#bae6fd', 12, r, 0.5, 6); ring(caster.x, caster.y + 10, '#ffffff', 8, r * 0.7, 0.4, 2);
      burst(caster.x, caster.y, '#e0f2fe', 26, { speed: 260, life: 0.45, size: 3.5 }); Sfx.play('frost'); break;
    }
    case 'blinkBarrier': ring(caster.x, caster.y, '#c084fc', 28, 40, 0.4, 4, false); Sfx.play('shield'); break;
    case 'counterspell': burst(tx, ty, '#c084fc', 10, { speed: 150 }); break;
    case 'meteor': break; // meteor fx is spawned with its delayed impact
    case 'smite': Sfx.play('smite'); break;
    case 'renew': Sfx.play('renew'); break;
    case 'prayerOfHealing': ring(caster.x, caster.y + 10, '#86efac', 20, 190, 0.7, 5); Sfx.play('prayer'); break;
    case 'silenceDispel': burst(tx, ty, '#fef08a', 8, { speed: 120 }); break;
    case 'divineHalo': ring(caster.x, caster.y + 10, '#fde047', 20, 220, 0.8, 6); ring(caster.x, caster.y + 10, '#ffffff', 10, 160, 0.6, 2); Sfx.play('halo'); break;
  }
}
function impactFx(pr) {
  const t = pr.target;
  if (pr.kind === 'fire') { burst(t.x, t.y, '#fb923c', 18, { speed: 170, life: 0.45 }); burst(t.x, t.y, '#fde047', 8, { speed: 90 }); ring(t.x, t.y + 8, '#f97316', 6, 44, 0.35, 3); Sfx.play('fire_hit'); }
  else if (pr.kind === 'arcane') { burst(t.x, t.y, '#d8b4fe', 9, { speed: 120, life: 0.35 }); Sfx.play('arcane_hit'); }
  else if (pr.kind === 'holy') { burst(t.x, t.y, '#fef08a', 12, { speed: 130 }); ring(t.x, t.y + 8, '#fde047', 4, 34, 0.3, 2); Sfx.play('holy_hit'); }
  else burst(t.x, t.y, pr.color, 6, { speed: 100, life: 0.3 });
}
function updateFx(dt) {
  if (state.shakeT > 0) state.shakeT -= dt;
  for (let i = state.fx.length - 1; i >= 0; i--) {
    const f = state.fx[i]; f.t += dt;
    if (f.type === 'beam' && f.m && !reducedFx()) {   // sparkles rising through the beam
      f.acc = (f.acc || 0) + dt;
      while (f.acc > 0.03) { f.acc -= 0.03; burst(f.m.x + (Math.random() - 0.5) * f.w * 1.6, f.m.y + 10, Math.random() < 0.5 ? '#fde047' : '#ffffff', 1, { angle: -Math.PI / 2, spread: 0.3, speed: 220, life: 0.8, size: 3 }); }
    }
    if (f.type === 'meteor' && f.t >= f.dur && !f.done) { f.done = true; f.onHit && f.onHit(); }
    if (f.t >= f.dur + (f.type === 'meteor' ? 0.05 : 0)) state.fx.splice(i, 1);
  }
}
function drawFx(ground) {
  for (const f of state.fx) {
    const k = Math.min(1, f.t / f.dur);
    if (f.type === 'ring' && f.ground === ground) {
      const r = f.r0 + (f.r1 - f.r0) * (1 - Math.pow(1 - k, 2));
      ctx.globalAlpha = (1 - k) * 0.9; ctx.strokeStyle = f.color; ctx.lineWidth = f.width * (1 - k * 0.5);
      ctx.beginPath(); if (ground) ctx.ellipse(f.x, f.y, r, r * 0.5, 0, 0, Math.PI * 2); else ctx.arc(f.x, f.y, r, 0, Math.PI * 2); ctx.stroke();
    } else if (ground) continue;
    else if (f.type === 'beam') {
      const m = f.m, a = k < 0.12 ? k / 0.12 : k > 0.7 ? (1 - k) / 0.3 : 1, w = f.w * (0.85 + Math.sin(f.t * 18) * 0.15);
      const g = ctx.createLinearGradient(0, m.y - f.h, 0, m.y + 16);
      g.addColorStop(0, 'rgba(253, 224, 71, 0)'); g.addColorStop(0.35, 'rgba(253, 224, 71, 0.45)'); g.addColorStop(0.8, 'rgba(254, 249, 195, 0.5)'); g.addColorStop(1, 'rgba(254, 249, 195, 0.25)');
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a;
      ctx.fillStyle = g; ctx.fillRect(m.x - w, m.y - f.h, w * 2, f.h + 16);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.45)'; ctx.fillRect(m.x - w * 0.2, m.y - f.h * 0.9, w * 0.4, f.h * 0.9 - 30);
      ctx.fillStyle = 'rgba(253, 224, 71, 0.35)'; ctx.beginPath(); ctx.ellipse(m.x, m.y + 14, w * 2.2, w * 0.9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
    } else if (f.type === 'column') {
      const m = f.m, a = (1 - k) * 0.7, g = ctx.createLinearGradient(0, m.y - f.h, 0, m.y + 16);
      g.addColorStop(0, 'rgba(74, 222, 128, 0)'); g.addColorStop(1, 'rgba(134, 239, 172, 0.8)');
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a; ctx.fillStyle = g; ctx.fillRect(m.x - 14, m.y - f.h, 28, f.h + 16);
      ctx.globalCompositeOperation = 'source-over';
    } else if (f.type === 'slash') {
      const arc = f.arc || 1.6, a0 = f.ang - arc / 2 + arc * k * 0.3;
      ctx.globalAlpha = 1 - k; ctx.strokeStyle = f.color; ctx.lineWidth = f.w * (1 - k * 0.6); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (0.8 + k * 0.3), a0, a0 + arc * Math.min(1, k * 2.5)); ctx.stroke(); ctx.lineCap = 'butt';
    } else if (f.type === 'arrowdrop') {   // v0.17 Volley: an arrow falling into the ground
      const y = f.y - 90 * (1 - k); ctx.globalAlpha = k < 0.85 ? 1 : (1 - k) / 0.15;
      ctx.strokeStyle = '#7d5232'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(f.x - 4, y - 18); ctx.lineTo(f.x, y); ctx.stroke();
      ctx.strokeStyle = '#d9f99d'; ctx.beginPath(); ctx.moveTo(f.x - 7, y - 18); ctx.lineTo(f.x - 4, y - 18); ctx.lineTo(f.x - 2, y - 22); ctx.stroke();
    } else if (f.type === 'line') {
      ctx.globalAlpha = 1 - k; ctx.strokeStyle = f.color; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(f.a.x, f.a.y - 8); ctx.lineTo(f.b.x, f.b.y - 8); ctx.stroke();
    } else if (f.type === 'meteor') {
      const sx = f.x - 160, sy = f.y - 340, x = sx + (f.x - sx) * k, y = sy + (f.y - sy) * k;
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'lighter';
      for (let j = 1; j <= 5; j++) { const kk = Math.max(0, k - j * 0.04); ctx.fillStyle = `rgba(249, 115, 22, ${0.35 - j * 0.05})`; ctx.beginPath(); ctx.arc(sx + (f.x - sx) * kk, sy + (f.y - sy) * kk, 14 - j, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2); ctx.fill();
      ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#7c2d12'; ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 0.25 + k * 0.4; ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(f.x, f.y + 8, 125 * k, 62 * k, 0, 0, Math.PI * 2); ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
}
// Casting runes under anyone mid-cast (you and enemies)
function drawRunes(x, y, color, t, r = 22) {
  ctx.save(); ctx.translate(x, y + 14); ctx.scale(1, 0.5); ctx.rotate(t * 2.2);
  ctx.globalAlpha = 0.75; ctx.strokeStyle = color; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; ctx.fillStyle = color; ctx.fillRect(Math.cos(a) * r * 0.82 - 2, Math.sin(a) * r * 0.82 - 2, 4, 4); }
  ctx.restore(); ctx.globalAlpha = 1;
}

// ==================== LOOT & GEAR (armor types, class weapons, junk, selling) ====================
const ARMOR_TYPE = { vanguard: 'Plate', arcanist: 'Cloth', mender: 'Leather', ranger: 'Leather', con: 'Leather' };
const WEAPON_TYPES = { vanguard: ['Sword', 'Axe', 'Warhammer'], arcanist: ['Staff', 'Wand', 'Orb'], mender: ['Mace', 'Censer', 'Scepter'], ranger: ['Bow', 'Longbow', 'Recurve'], con: ['Daggers', 'Knives', 'Stilettos'] };
const WEAPON_POW = { arcanist: 1.12, ranger: 1.06, con: 1.08 };
const GEAR_NAMES = {
  vanguard: { Sword: ['Longsword', 'Bastion Blade', 'Gate-Warden Sword'], Axe: ['Bearded Axe', 'Cleaver', 'Timber Axe'], Warhammer: ['Warhammer', 'Shaft Maul', 'Anvil Hammer'],
              armor: ['Breastplate', 'Plate Hauberk', 'Bulwark Cuirass'], boots: ['Sabatons', 'Plated Greaves', 'Ironshod Boots'] },
  arcanist: { Staff: ['Hearth Staff', 'Runestaff', 'Ashwood Staff'], Wand: ['Waystone Wand', 'Ember Wand', 'Copper Wand'], Orb: ['Ember Orb', 'Lamplight Orb', 'Cell Lantern'],
              armor: ['Lamplight Robes', 'Spellweave Robe', 'Silk Vestments'], boots: ['Runed Slippers', 'Cloth Sandals', 'Ashwalker Slippers'] },
  mender:   { Mace: ['Sunforged Mace', 'Shrine Mace', 'Pilgrim Mace'], Censer: ['Dawn Censer', 'Hearth Censer', 'Smoke Censer'], Scepter: ['Shrine Scepter', 'Dawn Scepter', 'Bloom Scepter'],
              armor: ['Wolfhide Jerkin', 'Pilgrim’s Tunic', 'Leather Brigandine'], boots: ['Timberline Treads', 'Traveler Boots', 'Mossstep Boots'] },
  ranger:   { Bow: ['Hunting Bow', 'Yew Bow', 'Warden Bow'], Longbow: ['Longbow', 'Ashwood Longbow', 'Ridgeline Longbow'], Recurve: ['Recurve Bow', 'Horn Recurve', 'Hearthwood Recurve'],
              armor: ['Warden Leathers', 'Hooded Brigandine', 'Mossweave Jerkin'], boots: ['Warden Treads', 'Trailstalker Boots', 'Soft Hide Boots'] },
  con:      { Daggers: ['Twin Daggers', 'Alley Daggers', 'Coin-Cutters'], Knives: ['Paired Knives', 'Quiet Knives', 'Lamp-Black Knives'], Stilettos: ['Stilettos', 'Needle Pair', 'Rooftop Stilettos'],
              armor: ['Night Leathers', 'Pickpocket’s Coat', 'Shadow Jerkin'], boots: ['Softsoles', 'Cat-Step Boots', 'Rooftop Boots'] },
  ring: ['Copper Band', 'Signet of Vigor', 'Cinderloop Ring', 'Ember Loop', 'Waystone Ring']
};
const RARITY_ORDER = { poor: 0, common: 1, uncommon: 2, rare: 3, epic: 4 };
const RARITY_COLOR = { poor: '#9ca3af', common: '#f8fafc', uncommon: '#4ade80', rare: '#38bdf8', epic: '#c084fc' };
const SUFFIXES = [{ n: ' of the Bear', hp: 1.25, pw: 0.85 }, { n: ' of the Eagle', hp: 0.8, pw: 1.2 }, { n: ' of the Wolf', hp: 1.05, pw: 1.05 }];
const JUNK = { briarwolf: ['Burr-Matted Pelt', 'Thorn-Snagged Fang'], thornling: ['Rotted Wheat-Head', 'Walking Stalk'], warden: ['Meridian Warden Badge', 'Spent Baton Cell'], hollow: ['Hollowforged Rivet', 'Dim Labor Cell'],
  plaugist: ['Scavenged Scrap', 'Sealed Jar of Growth'], mireboar: ['Mire-Caked Bristle', 'Greened Tusk'], wolf: ['Matted Wolf Pelt', 'Chipped Wolf Fang'], grimfang: ['Fallow-Stained Pelt'], boar: ['Coarse Boar Bristle', 'Cracked Tusk'], bramble: ['Thorny Hide', 'Briar-Snagged Tusk'],
  surveyor: ['Smudged Survey Chart', 'Meridian Grid Badge'], slagborn: ['Cooled Slag Chunk', 'Bent Pick Head'], shaftguard: ['Foreman’s Guard Badge', 'Cooled Slag Chunk'], rat: ['Rat Tail', 'Gnawed Rail Ticket'], saboteur: ['Blasting Cap', 'Fuse Coil'],
  stoker: ['Clinker Lump', 'Scorched Firebox Grate'], celltech: ['Cracked Cell Gauge', 'Meridian Work Order'],
  cragram: ['Coarse Ram Fleece', 'Chipped Ram Horn'], foreguard: ["Foreman's Lamp Wick", 'Deepvein Duty Tag'], tallyman: ['Blotted Tally Sheet', 'Bent Pince-Nez'],
  smelter: ['Cooled Slag Bead', 'Cracked Ladle Lip'], slaghound: ['Scorched Fang', 'Clinker-Matted Hide'], husk: ['Verdigris Plate', 'Firstforged Rivet'],
  stalker: ['Spotted Greyspine Pelt', 'Stalker Claw'], crane: ['Tallymaster’s Seal'], scrapking: ['Crown of Rebar'], whitemane: ['Frost-White Mane'] };

const itemClasses = it => it.slot === 'junk' ? [] : (it.classes || null);   // null = anyone (rings & pre-0.7 items)
const canEquip = (it, cls) => { if (it.slot === 'junk' || it.slot === 'use') return false; const c = itemClasses(it); return !c || c.includes(cls); };
const CLASS_WEIGHT = { vanguard: [1.6, 0.34], arcanist: [2.4, 0.16], mender: [2.2, 0.2], ranger: [2.3, 0.2], con: [2.3, 0.2] };
const itemScore = (it, cls) => { if (!it) return 0; const w = CLASS_WEIGHT[cls] || [2, 0.25], k = 1 + 0.08 * (it.temper || 0); return (it.power || 0) * k * w[0] + (it.hp || 0) * k * w[1]; };
function upgradeDelta(it) { const p = getPlayer(); if (!p || !canEquip(it, p.cls)) return null; return Math.round(itemScore(it, p.cls) - itemScore(p.equipment[it.slot], p.cls)); }
function sellValue(it) { if (it.slot === 'junk' || it.slot === 'use') return it.value || 2; return Math.max(1, Math.round((3 + (it.level || 1) * 2) * ([1, 1, 2, 4, 8][RARITY_ORDER[it.rarity] ?? 1]))); }
function itemTypeLabel(it) {
  if (it.slot === 'junk') return 'Junk · sell to a vendor';
  if (it.slot === 'use') return 'Consumable · use from the bag';
  if (it.slot === 'ring') return 'Ring · any class';
  const c = itemClasses(it); if (!c) return (it.slot === 'weapon' ? 'Weapon' : it.slot === 'boots' ? 'Boots' : 'Chest') + ' · any class';
  return `${it.type || ARMOR_TYPE[c[0]]} ${it.slot === 'boots' ? 'Boots' : it.slot === 'armor' ? 'Chest' : ''} · ${c.map(k => CLASS_DEFS[k].name).join('/')}`.replace('  ', ' ');
}

const GEAR_NOUN = { ranger: { weapon: ['Longbow', 'Recurve', 'Hunting Bow'], armor: ['Leathers', 'Brigandine', 'Jerkin'], boots: ['Treads', 'Trail Boots', 'Striders'] },
  con: { weapon: ['Knives', 'Stilettos', 'Daggers'], armor: ['Coat', 'Night Leathers', 'Jerkin'], boots: ['Softsoles', 'Cat-Steps', 'Quiet Boots'] } };
function gearName(names, cls, slot) {
  if (!names) return undefined; if (names[cls]) return names[cls];
  const base = names.vanguard, nouns = GEAR_NOUN[cls] && GEAR_NOUN[cls][slot]; if (!base || !nouns) return undefined;
  const words = base.split(' '), stem = words.length > 1 ? words.slice(0, -1).join(' ') : base;
  let h = 0; for (const ch of base) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return stem + ' ' + nouns[h % nouns.length];
}
function makeItem(cls, slot, rarity, level, nameOverride) {
  const mult = rarity === 'epic' ? 2.1 : rarity === 'rare' ? 1.55 : rarity === 'uncommon' ? 1.25 : 1.0;
  let power, hp, type = null, base;
  if (slot === 'ring') { power = (2 + level) * mult; hp = (8 + 5 * level) * mult; base = rnd(GEAR_NAMES.ring); cls = null; }
  else if (slot === 'weapon') {
    type = rnd(WEAPON_TYPES[cls]); base = rnd(GEAR_NAMES[cls][type]);
    power = (5 + level * 2.5) * mult * (WEAPON_POW[cls] || 1); hp = cls === 'vanguard' ? (2 + level * 2) * mult : 0;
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
  const cls = Math.random() < 0.6 ? getPlayer().cls : rnd(ALL_CLASSES);
  return makeItem(cls, slot, rarity, level);
}
function questItem(slot, rarity, level, power, hp, names) {
  const cls = typeof names === 'string' ? null : getPlayer().cls;
  const it = makeItem(cls || 'vanguard', slot, rarity, level, typeof names === 'string' ? names : gearName(names, cls, slot));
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
  state.potions--; state.potionCd = 15.0; Sfx.play('potion');
  state.party.forEach(m => { if (m.hp > 0) healAlly(p, m, m.maxHp * 0.42); });
  showToast('🧪 Drank Health Potion! Party Restored.');
  saveGame(false);
}

function spawnText(x, y, text, color = '#ffffff', size = 14) { if (state.floatingTexts.length > 70) state.floatingTexts.shift(); state.floatingTexts.push({ x, y, text, color, size, life: 1.15, maxLife: 1.15 }); }
function spawnParticles(x, y, color, count = 8) { burst(x, y, color, count, { speed: 110, life: 0.45 }); }
function spawnParticlesOld(x, y, color, count = 8) {
  if (state.particles.length > 350) return;
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2, sp = 35 + Math.random() * 85;
    state.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, color, size: 2.5 + Math.random() * 3, life: 0.35 + Math.random() * 0.25 });
  }
}
function showToast(msg) { const el = document.getElementById('toast'); el.textContent = msg; el.classList.remove('hidden'); placeToast(); clearTimeout(showToast._t); showToast._t = setTimeout(() => el.classList.add('hidden'), 2400); }
// v0.18.2: pop-ups ride just under your character (feet are ~22px below p.y) instead of the top of the screen; render() keeps it there
function placeToast() {
  const el = document.getElementById('toast'); if (el.classList.contains('hidden')) return;
  const p = getPlayer(); if (!p) return;
  const r = canvas.getBoundingClientRect(), h = el.offsetHeight || 30, w = el.offsetWidth || 200;
  let top = r.top + (p.y - state.camera.y) + 30;
  if (top + h > window.innerHeight - 8) top = r.top + (p.y - state.camera.y) - 70 - h;   // too close to the bottom: above the name instead
  // a window is open: don't sit on it. Quest window → just above its panel; centred windows → the strip under them at the bottom edge
  const qm = document.getElementById('questModal');
  if (!qm.classList.contains('hidden')) top = Math.min(top, document.getElementById('qStagePanel').getBoundingClientRect().top - h - 22);
  else if (document.querySelector('.fixed.inset-0.z-40.flex:not(.hidden)')) top = window.innerHeight - h - 4;
  const x = Math.max(w / 2 + 8, Math.min(window.innerWidth - w / 2 - 8, r.left + (p.x - state.camera.x)));
  el.style.top = Math.round(top) + 'px'; el.style.left = Math.round(x) + 'px';
}

const getPlayer = () => state.party[0];
const EMPTY_ARR = [];
let enemiesByMap = {}, enemyById = {};
function indexEnemies() { enemiesByMap = {}; enemyById = {}; state.enemies.forEach(e => { (enemiesByMap[e.map] ||= []).push(e); enemyById[e.id] = e; }); }
const NODE_ICON = { ore: '⛏️', herb: '🌿', honey: '🍯', essence: '✨' };
const getMapEnemies = () => enemiesByMap[state.mapId] || EMPTY_ARR;
const getTargetEnemy = () => { const e = enemyById[state.targetEnemyId]; return e && e.map === state.mapId && e.alive ? e : null; };
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const MODAL_IDS = ['profModal', 'chestModal', 'depotModal', 'devModal', 'zoneMapModal', 'loreModal', 'questModal', 'questLogModal', 'bagModal', 'partyModal', 'controlsModal', 'assetsModal', 'menuModal', 'innModal', 'optionsModal', 'trainerModal', 'talentModal'];
let MODAL_ELS = null;
const isAnyModalOpen = () => { if (!MODAL_ELS) MODAL_ELS = MODAL_IDS.map(id => document.getElementById(id)); for (let i = 0; i < MODAL_ELS.length; i++) if (!MODAL_ELS[i].classList.contains('hidden')) return true; return false; };

function tabTarget() {
  const player = getPlayer();
  let best = null, bestD = 460;
  getMapEnemies().forEach(e => {
    if (!e.alive || e.evading || e.wfTag || e.dormant) return;
    const d = dist(player, e);
    if (d < bestD && e.id !== state.targetEnemyId) { bestD = d; best = e; }
  });
  if (!best) {
    getMapEnemies().forEach(e => { if (e.alive && !e.evading && !e.wfTag && dist(player, e) < bestD) { bestD = dist(player, e); best = e; } });
  }
  state.targetEnemyId = best ? best.id : null;
  if (state.engagedId && state.engagedId !== state.targetEnemyId) state.engagedId = null;
}

// ==================== COMBAT & SKILLS ====================
const PARTY_DMG = 0.8;   // v0.13: everything you and your hires deal is 20% lower
function dealDamage(attacker, enemy, amount, threatMult = 1.0, isCrit = false, color = '#ffffff') {
  if (!enemy || !enemy.alive || enemy.evading) return;
  if (enemy.dormant) { spawnText(enemy.x, enemy.y - 30, 'untouchable', '#94a3b8', 11); return; }
  let amt = amount * (attacker && attacker.cls ? PARTY_DMG : 1);
  if (enemy.hp / enemy.maxHp < 0.3) amt *= 1 + fx(attacker, 'executePct');
  if (enemy.slowTimer > 0) amt *= 1 + fx(attacker, 'slowedDmgPct');
  let finalDmg = Math.max(1, Math.round(amt * (isCrit ? 1.6 : 1.0)));
  if (enemy.ward > 0) {   // v0.18 Aurel's silver ward soaks damage until it breaks
    const ab = Math.min(enemy.ward, finalDmg); enemy.ward -= ab; finalDmg -= ab;
    if (enemy.ward <= 0) { enemy.ward = 0; spawnText(enemy.x, enemy.y - 58, 'WARD BROKEN!', '#e0f2fe', 15); burst(enemy.x, enemy.y - 10, '#b8d4ff', 20, { speed: 200 }); Sfx.play('interrupt'); }
  }
  enemy.hp -= finalDmg;
  if (state.dmgLog) { const k = attacker.miner ? 'miners' : attacker.isPet ? 'pet' : attacker.id === 'main' ? 'main' : attacker.cls; state.dmgLog[k] = (state.dmgLog[k] || 0) + finalDmg; }   // probes only
  if (enemy.kind === 'dummy' && enemy.hp < enemy.maxHp * 0.15) enemy.hp = enemy.maxHp;
  enemy.inCombat = true;
  enemy.threat[attacker.id] = (enemy.threat[attacker.id] || 0) + finalDmg * threatMult * (1 + fx(attacker, 'threatPct'));
  spawnText(enemy.x + (Math.random() * 18 - 9), enemy.y - 24, isCrit ? `${finalDmg}!` : `${finalDmg}`, isCrit ? '#facc15' : color, isCrit ? 18 : 13);
  if (color !== '#fb923c' || isCrit) {
    if (isCrit) { Sfx.play('crit'); if (attacker.id === 'main') shake(4, 0.14); burst(enemy.x, enemy.y, '#fde047', 10, { speed: 190, life: 0.35 }); }
    else Sfx.play('hit');
  }
  spawnParticles(enemy.x, enemy.y, color, isCrit ? 10 : 5);
  if (attacker.cls === 'vanguard') attacker.res = Math.min(attacker.maxRes, attacker.res + 6 * (1 + fx(attacker, 'rageGenPct')));
  const ls = fx(attacker, 'lifestealPct'); if (ls && attacker.hp > 0) attacker.hp = Math.min(attacker.maxHp, attacker.hp + finalDmg * ls);
  if (enemy.hp <= 0) {
    handleEnemyDeath(enemy);
    if (fx(attacker, 'rampage')) { attacker.cooldowns[0] = 0; attacker.buffs.rampage = 6; spawnText(attacker.x, attacker.y - 34, 'RAMPAGE!', '#f87171', 13); }
  }
}

function healAlly(caster, ally, amount, quiet = false) {
  if (!ally || ally.hp <= 0) return;
  const actual = Math.min(ally.maxHp - ally.hp, Math.round(amount * (1 + fx(caster, 'healPct'))));
  ally.hp += actual;
  if (actual > 0) {
    spawnText(ally.x, ally.y - 22, `+${actual}`, '#4ade80', 14);
    if (quiet) burst(ally.x, ally.y + 6, '#86efac', 3, { angle: -Math.PI / 2, spread: 1, speed: 50, life: 0.5, jitter: 20 });
    else { healFx(ally, actual > ally.maxHp * 0.2); Sfx.play('heal'); }
    getMapEnemies().forEach(e => { if (e.alive && e.inCombat && !e.evading) e.threat[caster.id] = (e.threat[caster.id] || 0) + actual * 0.35; });
  }
}

function handleEnemyDeath(enemy) {
  Sfx.play('enemy_die');
  burst(enemy.x, enemy.y + 8, '#a8a29e', 14, { speed: 90, life: 0.6, glow: false, angle: -Math.PI / 2, spread: 2.8, drag: 2 });
  enemy.alive = false; enemy.hp = 0; enemy.inCombat = false; enemy.cast = null; enemy.evading = false; enemy.threat = {};
  enemy.burnTimer = 0; enemy.burnDmg = 0; enemy.burnSrc = null; enemy.slowTimer = 0; enemy.stunTimer = 0; enemy.act = null;
  enemy.respawnTimer = enemy.tier === 'boss' ? 45 : enemy.tier === 'rare' ? 35 : 20;
  if (state.targetEnemyId === enemy.id) state.targetEnemyId = null;
  if (enemy.wfTag) {   // a wayfarer's kill: no XP, gold, loot or quest credit for you
    const w = wfById(enemy.wfTag); enemy.wfTag = null;
    if (!enemy._wfKill) spawnText(enemy.x, enemy.y - 38, `Tagged by ${w ? w.name : 'another adventurer'}`, '#94a3b8', 12);
    return;
  }
  if (enemy.map === 'grimfang_den') { enemy.respawnTimer = enemy.tier === 'rare' ? 240 : 120; if (enemy.kind === 'grimfang') state.denStash = false; }   // the den restocks slowly
  if (DUNGEON_DEFS[enemy.map]) {
    enemy.respawnTimer = Infinity;
    if (enemy.add) { const xa = gainXp(Math.round(mobXp(enemy.level) * 0.3), true); spawnText(enemy.x, enemy.y - 38, `+${xa} XP`, '#c084fc', 12); return; }
    dgState(enemy.map).dead[enemy.id] = 1;
    if (enemy.script) { state.telegraphs = state.telegraphs.filter(t => t.owner !== enemy.id); enemy.act = null; mdClearAdds(enemy); }
  }

  // Level-difference XP scaling (grey mobs give little), then the Options XP rate
  let baseXp = mobXp(enemy.level) * (enemy.tier === 'boss' ? 6 : enemy.tier === 'rare' ? 3 : 1);
  const lvDiff = enemy.level - state.level;
  const scale = lvDiff < 0 ? Math.max(0.2, 1 + lvDiff * 0.2) : Math.min(1.3, 1 + lvDiff * 0.1);
  const xpGot = gainXp(Math.max(5, Math.round(baseXp * scale)), true);
  const g = earnGold(enemy.tier === 'boss' ? 50 : enemy.tier === 'rare' ? 22 : 4 + enemy.level * 2);
  spawnText(enemy.x, enemy.y - 38, `+${xpGot} XP${lastRestedBonus ? ` (+${lastRestedBonus} rested)` : ''}  +${g.got}g${g.cut ? ` (−${g.cut} cut)` : ''}`, '#c084fc', 13);

  updateQuestProgress('kill', enemy.kind);

  if (DUNGEON_DEFS[enemy.map] && enemy.tier === 'boss') {
    if (enemy.id === 'sn_auger') { const a = enemyById.sn_aurel; if (a && a.alive) { a.dormant = false; a.inCombat = true; partyAlive().forEach(m => { a.threat[m.id] = 5; }); setTimeout(() => { if (a.alive) { yell(a, 'Fine. I will do it myself.', '#e2e8f0'); Sfx.play('boss_phase'); } }, 600); } }
    if (enemy.id === 'sn_hagan') { const d = dgState('shaft_nine'); if (!d.key) { d.key = true; setTimeout(() => showToast('🔑 Hagan’s keyring: the Paymaster’s strongbox key. The vault is off the Collar hall, back up the lift.'), 2200); } }
    if (enemy.id === 'boss_varek') { const first = !state.varekDefeated; state.varekDefeated = true; if (first) setTimeout(() => showToast('📖 Inspect the Deepvein Shift Ledger in the Foreman’s Chamber.'), 2600); }
    dgBossLoot(enemy);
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
const settings = { xpRate: 1, musicVol: 0.7, musicMuted: false, v: 2, sfxVol: 0.7, shake: true, effects: 'full', atmo: 'full' };
try { Object.assign(settings, JSON.parse(localStorage.getItem(SETTINGS_KEY)) || {}); } catch (_) {}
Sfx.setVolume(settings.sfxVol ?? 0.7); Sfx.init();
if ((settings.v || 1) < 2) { settings.xpRate = 1; settings.v = 2; } // v0.8: 1× is now the designed pace
function saveSettings() { try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch (_) {} }

let lastRestedBonus = 0;
function gainXp(amount, fromKill = false) {
  let got = Math.max(1, Math.round(amount * settings.xpRate));
  lastRestedBonus = 0;
  if (fromKill && state.rested >= 1 && state.level < 20) { lastRestedBonus = Math.min(Math.floor(state.rested), got); state.rested = Math.max(0, Math.round(state.rested - lastRestedBonus)); got += lastRestedBonus; }
  // hired adventurers learn alongside you (capped a few levels above you)
  hirelings().forEach(m => {
    if (m.level >= Math.min(20, state.level)) return;
    m.xp += got;
    while (m.xp >= getXpForLevel(m.level) && m.level < Math.min(20, state.level)) {
      m.xp -= getXpForLevel(m.level); m.level++;
      const keep = m.hp / Math.max(1, m.maxHp); m.maxHp = getMemberStats(m).maxHp; m.hp = Math.round(m.maxHp * keep);
      spawnText(m.x, m.y - 40, `${m.name} reached Lv ${m.level}!`, '#a5f3fc', 13); levelBeam(m, true);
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
    levelBeam(p); Sfx.play('level_up');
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
  let cut = 0; const raw0 = partyShareRaw(), k = raw0 > CUT_CAP ? CUT_CAP / raw0 : 1;
  hirelings().forEach(m => {
    if (!m.share) return;
    const raw = amount * m.share * k, c = Math.floor(raw) + (Math.random() < raw - Math.floor(raw) ? 1 : 0);
    m.earned = (m.earned || 0) + c; cut += c;
  });
  state.gold += amount - cut;
  if (amount - cut > 0) Sfx.play('coin');
  return { got: amount - cut, cut };
}
// Each drop has (total party share)% chance of being claimed by a hireling as their pay
function lootDrop(item, x, y) {
  const hs = hirelings().filter(m => m.share > 0), total = hs.reduce((a, m) => a + m.share, 0);
  if (hs.length && Math.random() < Math.min(CUT_CAP, total)) {
    let r = Math.random() * total, who = hs[0];
    for (const m of hs) { r -= m.share; if (r <= 0) { who = m; break; } }
    who.earned = (who.earned || 0) + sellValue(item);
    spawnText(x, y - 54, `${who.name} claims ${item.name}`, '#94a3b8', 11);
    if (item.rarity !== 'poor' && item.rarity !== 'common') showToast(`🤝 ${who.name} claims ${item.name} as their share.`);
    return false;
  }
  state.bag.push(item);
  const d = upgradeDelta(item);
  Sfx.play(d != null && d > 0 ? 'upgrade' : 'loot');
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

// v0.17: a basic attack. Ranged classes shoot; melee swing. A Ranger draws the sword when the target is close and the bow when it isn't.
function autoHit(m, t, rangedK, meleeK, threatMult, col) {
  const def = CLASS_DEFS[m.cls], pow = getMemberStats(m).power * (1 + fx(m, 'autoPct'));
  const melee = def.range < 100 || (def.melee && dist(m, t) <= def.melee);
  if (!melee) { fireProjectile(m, t, def.color, pow * rangedK, false); if (m.cls === 'ranger') Sfx.play('bow'); return; }
  startSwing(m, t); dealDamage(m, t, pow * meleeK * (m.cls === 'ranger' ? 1.08 : 1), threatMult, false, col);
  if (fx(m, 'twinAuto') && m.cls === 'ranger') state.delayed.push({ t: 0.16, fn: () => { if (t.alive && t.map === state.mapId) dealDamage(m, t, pow * meleeK * 0.6, threatMult, false, col); } });
}
function fireProjectile(caster, target, color, dmg, isCrit, effect = null) {
  const kind = effect === 'burn' ? 'fire' : effect === 'smite' ? 'holy' : caster.cls === 'arcanist' ? 'arcane' : caster.cls === 'mender' ? 'holy' : caster.cls === 'ranger' ? 'arrow' : 'bolt';
  if (kind === 'arcane' && caster.id === 'main') Sfx.play('missile');
  state.projectiles.push({ x: caster.x, y: caster.y - 6, target, caster, color, dmg, isCrit, effect, kind, speed: kind === 'arrow' ? 640 : 430 });
}

function useSkill(caster, slotIdx, explicitTarget = null, bypassCast = false) {
  const def = CLASS_DEFS[caster.cls], skill = def.skills[slotIdx];
  if (!skill || caster.cooldowns[slotIdx] > 0 || caster.hp <= 0) return false;
  const rank = skillRank(caster, slotIdx);
  if (!rank) { if (caster.id === state.controlledId) spawnText(caster.x, caster.y - 26, `Learn at a trainer (Lv ${SKILL_UNLOCK[caster.cls][slotIdx]})`, '#94a3b8', 11); return false; }
  if (caster.id === state.controlledId && state.playerCast && !bypassCast) return false;
  const cost = Math.round(skill.cost * (1 + fx(caster, 'costPct:' + skill.id)));
  if (caster.res < cost) {
    if (caster.id === state.controlledId) { spawnText(caster.x, caster.y - 26, `Low ${def.resName}`, '#94a3b8', 11); Sfx.play('ui_error'); }
    return false;
  }

  const gate = skillGate(caster, skill.id);
  if (gate) { if (caster.id === state.controlledId) { spawnText(caster.x, caster.y - 26, gate, '#94a3b8', 11); Sfx.play('ui_error'); } return false; }
  let target = explicitTarget || getTargetEnemy();
  const offensive = ['shieldSlam','taunt','shieldBash','fireball','arcaneMissiles','counterspell','meteor','smite','silenceDispel','aimedShot','twinSlash','sicEm','pinningShot','volley','shiv','ambush','throatJab'];
  if (!target && offensive.includes(skill.id)) { tabTarget(); target = getTargetEnemy(); }
  if (offensive.includes(skill.id)) {
    if (!target || target.evading) return false;
    if (skill.range > 0 && dist(caster, target) > skill.range + 22) {
      if (caster.id === state.controlledId) spawnText(caster.x, caster.y - 26, 'Out of Range', '#f87171', 11);
      return false;
    }
  }

  if (caster.id === 'main' && target && offensive.includes(skill.id)) { state.engagedId = target.id; state.stance = 'ENGAGE'; }
  if (target && target.maxHp && (CLASS_DEFS[caster.cls].range < 100 || skill.melee) && skill.range > 0 && skill.range <= 100) startSwing(caster, target);
  if (caster.id === state.controlledId && skill.castTime && !bypassCast) {
    state.playerCast = { skillIdx: slotIdx, target, timer: 0, duration: Math.max(0.3, skill.castTime - fx(caster, 'castFaster')), name: skill.name };
    Sfx.play('cast_start');
    return true;
  }

  caster.res -= cost;
  if (skill.rageGain) caster.res = Math.min(caster.maxRes, caster.res + skill.rageGain * (1 + fx(caster, 'rageGenPct')));
  const cd = skill.cd * Math.max(0.4, 1 + fx(caster, 'cdPct:' + skill.id));
  caster.cooldowns[slotIdx] = cd; (caster.cdMax || (caster.cdMax = []))[slotIdx] = cd;
  const stats = { ...getMemberStats(caster) }, isCrit = Math.random() < 0.18 + fx(caster, 'critPct') + gearEnch(caster, 'crit');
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
      if (target.cast) { target.cast = null; target.stunTimer = stun; spawnText(target.x, target.y - 45, 'INTERRUPTED!', '#facc15', 16); if (caster.id === 'main') updateQuestProgress('interrupt', 'any'); Sfx.play('interrupt'); burst(target.x, target.y - 20, '#facc15', 14, { speed: 200, life: 0.4 }); } break;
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
      if (target.cast) { target.cast = null; target.stunTimer = stun; spawnText(target.x, target.y - 45, 'INTERRUPTED!', '#facc15', 16); if (caster.id === 'main') updateQuestProgress('interrupt', 'any'); Sfx.play('interrupt'); burst(target.x, target.y - 20, '#facc15', 14, { speed: 200, life: 0.4 }); }
      else dealDamage(caster, target, stats.power * 0.4, 0.8, false, '#c084fc'); break;
    case 'meteor': { const mx = target.x, my = target.y, pow = stats.power, mapId = state.mapId; Sfx.play('meteor');
      addFx({ type: 'meteor', x: mx, y: my, dur: 0.5, onHit: () => {
        if (state.mapId !== mapId) return;
        getMapEnemies().forEach(e => { if (e.alive && !e.evading && Math.hypot(e.x - mx, e.y - my) <= 125) dealDamage(caster, e, pow * 2.35, 1.2, isCrit, '#fb923c'); });
        spawnText(mx, my - 44, 'METEOR!', '#fb923c', 16); burst(mx, my, '#f97316', 30, { speed: 240, life: 0.6 }); burst(mx, my, '#fde047', 14, { speed: 140 });
        burst(mx, my + 10, '#57534e', 14, { speed: 120, life: 0.7, glow: false, grav: 200, angle: -Math.PI / 2, spread: 2.4 });
        ring(mx, my + 8, '#f97316', 10, 130, 0.5, 6); Sfx.play('fire_hit');
      } }); break;
    }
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
      if (target.cast) { target.cast = null; target.stunTimer = stun - 0.2; spawnText(target.x, target.y - 45, 'INTERRUPTED!', '#facc15', 16); if (caster.id === 'main') updateQuestProgress('interrupt', 'any'); Sfx.play('interrupt'); burst(target.x, target.y - 20, '#facc15', 14, { speed: 200, life: 0.4 }); }
      else dealDamage(caster, target, stats.power * 0.35, 0.5, false, '#fef08a'); break;
    // ---- v0.17 Ranger
    case 'aimedShot': {
      const k = 1.6 * (dist(caster, target) > 6 * TILE ? 1 + fx(caster, 'farDmgPct') : 1);
      fireProjectile(caster, target, '#a3e635', stats.power * k, isCrit); Sfx.play('bow');
      if (fx(caster, 'trickShot')) { const o = getMapEnemies().find(e => e !== target && e.alive && !e.evading && e.inCombat && dist(e, target) < 160); if (o) fireProjectile(caster, o, '#a3e635', stats.power * k * 0.5, false); }
      break;
    }
    case 'twinSlash':
      dealDamage(caster, target, stats.power * 0.82, 1.0, isCrit, '#e2e8f0'); Sfx.play('cleave');
      state.delayed.push({ t: 0.17, fn: () => { if (target.alive && target.map === state.mapId && caster.hp > 0) { startSwing(caster, target); dealDamage(caster, target, stats.power * 0.82, 1.0, false, '#e2e8f0'); } } });
      break;
    case 'sicEm': petSic(caster, target); break;
    case 'fallBack': {
      const from = target && target.alive && dist(caster, target) < 420 ? target : null;
      let ax = from ? caster.x - from.x : -caster.facing, ay = from ? caster.y - from.y : 0; const L = Math.hypot(ax, ay) || 1; ax /= L; ay /= L;
      burst(caster.x, caster.y + 8, '#d9f99d', 10, { speed: 90, glow: false, life: 0.4 });
      for (let i = 0; i < 12; i++) moveEntity(caster, ax * 10, ay * 10);
      if (from) { from.slowTimer = Math.max(from.slowTimer || 0, 3); spawnText(from.x, from.y - 40, 'SLOWED', '#bef264', 12); }
      spawnText(caster.x, caster.y - 30, 'FALL BACK', '#bef264', 12); Sfx.play('stealth'); break;
    }
    case 'pinningShot':
      fireProjectile(caster, target, '#a3e635', stats.power * 0.45, false); Sfx.play('bow');
      if (!kickCast(caster, target, stun)) target.slowTimer = Math.max(target.slowTimer || 0, 2);
      break;
    case 'volley': {
      const vx = target.x, vy = target.y, pow = stats.power, mapId = state.mapId;
      ring(vx, vy + 8, '#a3e635', 20, 115, 0.5, 4); spawnText(vx, vy - 44, 'VOLLEY!', '#bef264', 15);
      for (let w = 0; w < 3; w++) state.delayed.push({ t: 0.3 + w * 0.35, fn: () => {
        if (state.mapId !== mapId) return; Sfx.play('bow');
        for (let k = 0; k < 9; k++) addFx({ type: 'arrowdrop', x: vx + (Math.random() - 0.5) * 210, y: vy + (Math.random() - 0.5) * 100, dur: 0.22 });
        getMapEnemies().forEach(e => { if (e.alive && !e.evading && Math.hypot(e.x - vx, e.y - vy) <= 115) dealDamage(caster, e, pow * 0.8, 1.0, w === 0 && isCrit, '#a3e635'); });
      } });
      break;
    }
    // ---- v0.17 Con
    case 'shiv': {
      const busy = target.inCombat && getTopThreatMember(target) !== caster;
      dealDamage(caster, target, stats.power * 1.25 * (busy ? 1.35 : 1), 1.0, isCrit, '#e9d5ff'); Sfx.play('hit');
      const pz = fx(caster, 'poisonPct'); if (pz && target.alive) { target.burnTimer = 4; target.burnDmg = stats.power * pz * 0.5; target.burnSrc = caster; }
      break;
    }
    case 'shadow': if (state.stealth) breakStealth(); else enterStealth(false); break;
    case 'ambush': {
      const crit = isCrit || Math.random() < fx(caster, 'ambushCrit');
      dealDamage(caster, target, stats.power * 3.0, 1.2, crit, '#c4b5fd');
      if (target.alive && target.tier !== 'boss') { target.stunTimer = Math.max(target.stunTimer || 0, 2 + fx(caster, 'stunDur')); target.cast = null; spawnText(target.x, target.y - 46, 'AMBUSHED!', '#c4b5fd', 15); }
      else spawnText(target.x, target.y - 46, 'AMBUSH!', '#c4b5fd', 15);
      burst(target.x, target.y - 6, '#c4b5fd', 16, { speed: 170, life: 0.45 }); if (caster.id === 'main') shake(3, 0.12);
      break;
    }
    case 'smokeBomb':
      getMapEnemies().forEach(e => { if (e.threat && e.threat[caster.id]) e.threat[caster.id] = 0; });
      caster.smokeT = 3; if (caster.id === 'main') enterStealth(true);
      burst(caster.x, caster.y, '#94a3b8', 26, { speed: 120, life: 0.9, glow: false, drag: 2 }); ring(caster.x, caster.y + 10, '#cbd5e1', 10, 90, 0.6, 5);
      spawnText(caster.x, caster.y - 34, 'SMOKE BOMB', '#cbd5e1', 13); Sfx.play('smoke');
      if (fx(caster, 'vanish')) caster.cooldowns[2] = 0;
      break;
    case 'throatJab': if (!kickCast(caster, target, stun)) dealDamage(caster, target, stats.power * 0.6, 1.0, false, '#e9d5ff'); break;
    case 'thousandCuts': {
      const pow = stats.power; spawnText(caster.x, caster.y - 34, 'THOUSAND CUTS!', '#c4b5fd', 14);
      for (let k = 0; k < 4; k++) state.delayed.push({ t: k * 0.2, fn: () => {
        if (caster.hp <= 0) return; Sfx.play('cleave');
        addFx({ type: 'slash', x: caster.x, y: caster.y, ang: k * 1.6, r: 64, arc: 2.2, dur: 0.18, color: '#e9d5ff', w: 5 });
        getMapEnemies().forEach(e => { if (e.alive && !e.evading && dist(caster, e) <= 95) dealDamage(caster, e, pow * 0.62, 1.0, k === 0 && isCrit, '#e9d5ff'); });
      } });
      break;
    }
    case 'divineHalo':
      state.party.forEach(m => { if (m.hp > 0) { healAlly(caster, m, stats.power * 3.1); m.buffs.shield = 8; m.barrierBonus = 0; } });
      spawnText(caster.x, caster.y - 34, 'DIVINE HALO!', '#fef08a', 15); spawnParticles(caster.x, caster.y, '#fef08a', 20); break;
  }
  castFx(caster, skill.id, target);
  if (caster.id === 'main') updateQuestProgress('ability', 'any');
  if (caster.id === 'main' && state.stealth && skill.id !== 'shadow' && skill.id !== 'smokeBomb') breakStealth();
  return true;
}
// ---------------- v0.17 RANGER COMPANIONS ----------------
// Every Ranger in the party (you or a hire) has one. Not a party slot: it lives on its owner (m.pet), fights the owner's
// target, can hold an enemy's attention (enemies may target it) and comes back by itself a few seconds after a fight.
const PET_DEFS = {
  hound: { name: 'Hound', icon: '🐕', hp: 0.72, dmg: 0.19, threat: 3.8, atk: 1.5, reach: 40, speed: 205, armor: 0.85, blurb: 'Sturdy. Holds a foe’s attention.' },
  hawk:  { name: 'Hawk',  icon: '🦅', hp: 0.38, dmg: 0.19, threat: 1.0, atk: 1.5, reach: 120, speed: 240, armor: 1, fly: true, kick: true, blurb: 'Fragile. Strikes from the air and screeches casters quiet.' },
  lynx:  { name: 'Lynx',  icon: '🐈', hp: 0.50, dmg: 0.28, threat: 1.3, atk: 1.3, reach: 40, speed: 225, armor: 1, blurb: 'Hits hardest.' }
};
const PET_KINDS = Object.keys(PET_DEFS);
function makePet(m, kind) {
  const def = PET_DEFS[kind], mh = Math.round(m.maxHp * def.hp);
  return { id: m.id + '_pet', isPet: true, ownerId: m.id, kind, cls: 'pet', name: m.id === 'main' ? def.name : `${m.name.split(' ')[0]}’s ${def.name}`,
    x: m.x - 26, y: m.y + 18, hp: mh, maxHp: mh, facing: 1, animPhase: Math.random() * 4, atkT: 1, kickCd: 0, buffs: {}, level: memberLevel(m), reviveT: null };
}
const petOwner = pt => state.party.find(m => m.id === pt.ownerId);
function petMove(pt, dx, dy) { moveEntity(pt, dx, dy); if (Math.abs(dx) > 0.2) pt.facing = dx > 0 ? 1 : -1; }
function petTarget(pt, m) {
  if (pt.sicId) { const e = enemyById[pt.sicId]; if (e && e.alive && !e.evading && e.map === state.mapId) return e; pt.sicId = null; }
  if (m.hold) return null;
  const t = getTargetEnemy(); if (t && t.inCombat && !t.evading) return t;
  return getMapEnemies().find(e => e.alive && e.inCombat && !e.evading && dist(m, e) < 420) || null;
}
function updatePets(dt, inCombat) {
  for (const m of state.party) {
    if (m.cls !== 'ranger') { m.pet = null; continue; }
    const kind = m.id === 'main' ? (state.petKind || 'hound') : (m.petKind || (m.petKind = rnd(PET_KINDS)));
    if (!m.pet || m.pet.kind !== kind) m.pet = makePet(m, kind);
    const pt = m.pet, def = PET_DEFS[kind];
    pt.level = memberLevel(m);
    const mh = Math.max(1, Math.round(m.maxHp * def.hp * (1 + fx(m, 'petHpPct')))); if (pt.maxHp !== mh) { pt.hp = Math.round(pt.hp / pt.maxHp * mh); pt.maxHp = mh; }
    if (pt.swingT > 0) pt.swingT -= dt; if (pt.kickCd > 0) pt.kickCd -= dt; if (pt.wrathT > 0) pt.wrathT -= dt;
    if (pt.hp <= 0) {   // down: back on its feet a few seconds after the fight
      if (inCombat) pt.reviveT = 4;
      else { pt.reviveT = (pt.reviveT == null ? 4 : pt.reviveT) - dt; if (pt.reviveT <= 0) { pt.hp = Math.round(pt.maxHp * 0.5); pt.reviveT = null; pt.x = m.x - 26; pt.y = m.y + 18; spawnText(pt.x, pt.y - 30, `${def.name} is back`, '#bef264', 11); } }
      continue;
    }
    if (!inCombat) pt.hp = Math.min(pt.maxHp, pt.hp + pt.maxHp * 0.08 * dt);
    if (dist(pt, m) > 600) { pt.x = m.x - 26; pt.y = m.y + 18; }
    const t = petTarget(pt, m);
    if (t) {
      const d = dist(pt, t);
      if (d > def.reach) { petMove(pt, (t.x - pt.x) / d * def.speed * dt, (t.y - pt.y) / d * def.speed * dt); pt.animPhase += dt * 7; }
      else { pt.animPhase += dt * 2; if (Math.abs(t.x - pt.x) > 2) pt.facing = t.x > pt.x ? 1 : -1; }
      pt.atkT -= dt;
      if (pt.atkT <= 0 && d <= def.reach + 12) {
        pt.atkT = def.atk;
        const pow = getMemberStats(m).power * def.dmg * (1 + fx(m, 'petDmgPct')) * (pt.wrathT > 0 ? 2 : 1);
        startSwing(pt, t); dealDamage(pt, t, pow, def.threat * (1 + fx(m, 'petThreatPct')), false, '#d9f99d');
      }
      if (def.kick && state.aiOptions.autoInterrupt && pt.kickCd <= 0 && d < 170 && canKick(pt, t)) { pt.kickCd = 12; if (kickCast(pt, t, 1.8)) spawnText(pt.x, pt.y - 34, 'SCREECH!', '#fde68a', 12); }
    } else {
      const fx0 = m.x - 30 * (m.facing || 1), fy0 = m.y + 20, d = Math.hypot(fx0 - pt.x, fy0 - pt.y);
      if (d > 18) { const sp = Math.min(def.speed, 60 + d * 3); petMove(pt, (fx0 - pt.x) / d * sp * dt, (fy0 - pt.y) / d * sp * dt); pt.animPhase += dt * 6; }
      else pt.animPhase += dt * 1.5;
    }
  }
}
function petSic(m, target) {   // Sic 'Em: the pet leaps onto the target, hits hard and grabs its attention
  const pt = m.pet; if (!pt || pt.hp <= 0 || !target) return;
  const def = PET_DEFS[pt.kind], d = dist(pt, target);
  if (d > def.reach) { const k = Math.max(0, (d - def.reach * 0.8) / d); pt.x += (target.x - pt.x) * k; pt.y += (target.y - pt.y) * k; }
  burst(pt.x, pt.y, '#d9f99d', 12, { speed: 150, life: 0.4 });
  pt.sicId = target.id; pt.atkT = def.atk;
  const pow = getMemberStats(m).power * 1.25 * (1 + fx(m, 'petDmgPct')) * (1 + fx(m, 'dmgPct:sicEm'));
  startSwing(pt, target); dealDamage(pt, target, pow, (def.threat + 1.5) * (1 + fx(m, 'petThreatPct')), false, '#bef264');
  if (fx(m, 'bestialWrath')) { pt.wrathT = 6; spawnText(pt.x, pt.y - 34, 'BESTIAL WRATH!', '#bef264', 13); }
  if (def.kick && target.alive && target.cast) kickCast(pt, target, 1.8);
  Sfx.play('bark');
}
function petTakeHit(pt, raw) {
  if (pt.hp <= 0 || devOn('god')) return;
  const m = petOwner(pt), def = PET_DEFS[pt.kind];
  const dmg = Math.max(1, Math.round(raw * def.armor * Math.max(0.5, 1 + (m ? fx(m, 'petDmgTaken') : 0))));
  pt.hp = Math.max(0, pt.hp - dmg); pt.hurtAt = state.time;
  spawnText(pt.x, pt.y - 22, `-${dmg}`, '#fca5a5', 11);
  if (pt.hp <= 0) { pt.reviveT = 4; pt.sicId = null; spawnText(pt.x, pt.y - 34, `${def.name} is down`, '#94a3b8', 12); burst(pt.x, pt.y, '#94a3b8', 10, { speed: 80, glow: false, life: 0.6 }); }
}
function drawPet(pt) {
  const def = PET_DEFS[pt.kind], down = pt.hp <= 0, fly = def.fly && !down;
  const hover = fly ? 22 + Math.sin(state.time * 3 + pt.animPhase) * 4 : 0, [lx, ly] = lunge(pt);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)'; ctx.beginPath(); ctx.ellipse(pt.x, pt.y + 14, fly ? 10 : 15, fly ? 4 : 6, 0, 0, Math.PI * 2); ctx.fill();
  if (down) ctx.globalAlpha = 0.45;
  drawSpriteOrFallback('sprite_pet_' + pt.kind, pt.x + lx, pt.y - hover + ly, 42, 42, pt.facing, fly ? state.time * 6 : pt.animPhase, () => {
    ctx.fillStyle = '#7a5232'; ctx.fillRect(pt.x - 10, pt.y - 6 - hover, 20, 12);
  });
  ctx.globalAlpha = 1;
  if (down) { ctx.font = '12px Inter'; ctx.textAlign = 'center'; ctx.fillText('💤', pt.x, pt.y - 20); return; }
  if (pt.hp < pt.maxHp) { const y = pt.y - hover - 24; ctx.fillStyle = 'rgba(2, 6, 23, 0.8)'; ctx.fillRect(pt.x - 13, y, 26, 4); ctx.fillStyle = '#84cc16'; ctx.fillRect(pt.x - 13, y, 26 * pt.hp / pt.maxHp, 4); }
}
function choosePet(kind) {
  if (!PET_DEFS[kind] || getPlayer().cls !== 'ranger') return;
  state.petKind = kind; Sfx.play('bark'); showToast(`${PET_DEFS[kind].icon} Your ${PET_DEFS[kind].name} trots over.`); saveGame(false); renderTrainerModal();
}

// ---------------- v0.18 SHAFT NINE: the rescue, the lifts, the Paymaster's strongbox ----------------
const SN_MINERS = ['Bram Torin', 'Mads Keld', 'Dov Ossa', 'Rett Halden', 'Tam Griggs', 'Kel Venn'];
const SN_WAVES = [[0, ['crawler', 'crawler', 'crawler']], [14, ['snwarden', 'rifleman']], [28, ['crawler', 'crawler', 'driller']], [42, ['snwarden', 'rifleman', 'rifleman']]];
const SN_NAMES = { crawler: 'Silver Crawler', snwarden: 'Deepvein Shaft-Warden', rifleman: 'Halcyon Rifleman', driller: 'Hollowforged Driller', drawcell: 'Ruptured Draw-Cell' };
let snEvent = null, snMiners = [];
function snCancelEvent() {
  if (!snEvent && !snMiners.some(m => !m.leaving)) return;
  snEvent = null; snMiners = snMiners.filter(m => m.leaving); state.enemies = state.enemies.filter(e => e.boss !== 'sn_rescue'); indexEnemies();
}
function snSpawnAdds(boss, kind, n, at) {
  const D = DUNGEON_DEFS.shaft_nine, hard = dgState('shaft_nine').mode === 'hard', alive = partyAlive();
  for (let i = 0; i < n; i++) {
    const [tx, ty] = at ? at[i % at.length] : kind === 'drawcell' ? SN.cellSpots[(Math.random() * SN.cellSpots.length) | 0] : [SN.aurel[0] - 3 + i * 6, SN.aurel[1] + 1.5];
    const lv = (boss.level || (17 + (hard ? 4 : 0))) - 1;
    const e = makeEnemy('sn_add_' + (++mdAddSeq), 'shaft_nine', SN_NAMES[kind], kind, 'sprite_' + kind, lv, tx, ty, 'normal', 'hostile');
    D.tune(e, kind); if (hard) { e.maxHp = e.hp = Math.round(e.maxHp * 1.15); e.damage = Math.round(e.damage * 1.12); }
    e.add = true; e.boss = boss.id; e.hard = hard; e.inCombat = true; e.respawnTimer = Infinity; e.specialTimer = 2 + Math.random() * 3;
    if (alive.length && kind !== 'drawcell') e.threat[rnd(alive).id] = 5;
    state.enemies.push(e); burst(e.x, e.y, kind === 'drawcell' ? '#59e6ff' : '#a8a29e', 12, { speed: 130, glow: kind === 'drawcell' });
  }
  indexEnemies();
}
// the defend-while-you-free-them event in the prisoners' cut
function snStartEvent() {
  const d = dgState('shaft_nine'); if (snEvent || d.rescued) return;
  snEvent = { t: 0, wave: 0, freed: new Set(), doneT: 0 }; snMiners = [];
  Sfx.play('boss_phase'); shake(3, 0.3); showToast('⛓️ The cartel heard the chains. Hold the cut while you break all six shackles!');
  spawnText(49 * TILE, 40 * TILE, 'THE CARTEL IS COMING!', '#fca5a5', 16);
}
function snFree(i) {
  if (!snEvent || snEvent.freed.has(i)) return;
  snEvent.freed.add(i); const [x, y] = SN.shackles[i];
  snMiners.push({ id: 'snm_' + i, isPet: true, miner: true, cls: 'pet', name: SN_MINERS[i], sprite: 'sprite_miner' + (i % 3), x: x * TILE, y: (y + (y > 44 ? -1.4 : 1.4)) * TILE, facing: 1, animPhase: Math.random() * 4, atkT: 1, buffs: {}, level: state.level, leaving: false });
  burst(x * TILE, y * TILE, '#cbd5e1', 14, { speed: 140, glow: false }); Sfx.play('interrupt');
  spawnText(x * TILE, (y - 1) * TILE, `${SN_MINERS[i]} is free!`, '#86efac', 13);
  updateQuestProgress('inspect', 'shackle');
}
function snTick(dt) {
  if (state.mapId !== 'shaft_nine') return;
  const d = dgState('shaft_nine'), hard = d.mode === 'hard';
  if (snEvent) {
    snEvent.t += dt;
    const W = SN_WAVES[snEvent.wave];
    if (W && snEvent.t >= W[0]) {
      const kinds = hard ? W[1].concat(['crawler']) : W[1];
      kinds.forEach((k, i) => snSpawnAdds({ id: 'sn_rescue', level: 17 + (hard ? 4 : 0) + 1 }, k, 1, [SN.waveSpots[(snEvent.wave + i) % SN.waveSpots.length]]));
      snEvent.wave++; Sfx.play('enemy_cast');
    }
    const adds = getMapEnemies().some(e => e.alive && e.boss === 'sn_rescue');
    if (snEvent.freed.size === 6 && snEvent.wave >= SN_WAVES.length && !adds) {
      d.rescued = true; snEvent = null; const g = earnGold(hard ? 90 : 50);
      showToast(`⛓️ All six miners are free! The cut is yours. +${g.got}g`); Sfx.play('quest_complete'); levelBeam(getPlayer(), true);
      snMiners.forEach((m, k) => { m.leaving = true; m.leaveT = 7 + k * 0.4; });
      if (snMiners[0]) state.delayed.push({ t: 0.8, fn: () => spawnText(snMiners[0].x, snMiners[0].y - 40, 'Hild sent you? ...Then we go up. Now.', '#bbf7d0', 13) });
      saveGame(false);
    }
  }
  for (const m of snMiners) {   // freed miners pitch in (weakly), then make for the lift
    m.animPhase += dt * 3; if (m.swingT > 0) m.swingT -= dt;
    if (m.leaving) { m.leaveT -= dt; const gx = 61 * TILE, gy = 44 * TILE, dd = Math.hypot(gx - m.x, gy - m.y); if (dd > 10) { moveEntity(m, (gx - m.x) / dd * 120 * dt, (gy - m.y) / dd * 120 * dt); m.facing = 1; } continue; }
    const t = getMapEnemies().filter(e => e.alive && !e.evading && e.inCombat && dist(e, m) < 320).sort((a, b) => dist(a, m) - dist(b, m))[0];
    if (!t) continue;
    const dd = dist(m, t);
    if (dd > 44) { moveEntity(m, (t.x - m.x) / dd * 140 * dt, (t.y - m.y) / dd * 140 * dt); m.facing = t.x > m.x ? 1 : -1; }
    else { m.atkT -= dt; if (m.atkT <= 0) { m.atkT = 1.6; startSwing(m, t); dealDamage(m, t, (6 + state.level * 1.6) * (hard ? 1.3 : 1), 0.3, false, '#bbf7d0'); } }
  }
  snMiners = snMiners.filter(m => !m.leaving || m.leaveT > 0);
}
function snRide(L) {
  if (partyFighting()) { showToast('⛓️ Not with a fight on. The cage won’t wait for you.'); Sfx.play('ui_error'); return; }
  const [tx, ty] = L.to;
  state.party.forEach((m, i) => { const o = FORMATION[i] || [0, 0]; m.x = tx * TILE + o[0] * 0.6; m.y = ty * TILE + o[1] * 0.6; m.hold = null; if (m.pet) { m.pet.x = m.x - 26; m.pet.y = m.y + 18; } });
  const p = getPlayer(), map = MAPS.shaft_nine; state.camera.x = camAxis(p.x, map.w, canvas.width); state.camera.y = camAxis(p.y, map.h, canvas.height);
  state.lastSubzoneId = null; state.targetEnemyId = null; Sfx.play('zone'); shake(2, 0.3);
  spawnText(p.x, p.y - 40, ty > L.y ? '▼ down the shaft' : '▲ up the shaft', '#cbd5e1', 13); saveGame(false);
}
function snOpenBox() {
  const d = dgState('shaft_nine'), hard = d.mode === 'hard'; if (!d.key || d.box) return;
  d.box = true; const g = earnGold(hard ? 130 : 75); state.potions += 1; Sfx.play('loot'); burst(SN.box.x, SN.box.y - 16, '#fbbf24', 22, { speed: 150 });
  const it = makeItem(Math.random() < 0.6 ? getPlayer().cls : rnd(ALL_CLASSES), rnd(['weapon', 'armor', 'boots', 'ring']), hard && Math.random() < 0.3 ? 'epic' : 'rare', DUNGEON_DEFS.shaft_nine.ilvl[hard ? 'hard' : 'normal'] + 1);
  const got = lootDrop(it, SN.box.x, SN.box.y);
  const ingot = () => ({ uid: 'jnk_' + Date.now() + '_' + Math.floor(Math.random() * 99999), name: 'Deep Silver Ingot', slot: 'junk', rarity: 'poor', level: 18, value: hard ? 64 : 40, power: 0, hp: 0 });
  state.bag.push(ingot(), ingot()); refreshBagBadge();
  showToast(`🧰 The Paymaster’s strongbox: +${g.got}g, +1 potion, 2 Deep Silver Ingots${got ? ' · ' + it.name : ''}`); saveGame(false);
}
function snDrawables(list) {
  const d = dgState('shaft_nine');
  if (!d.rescued) SN.shackles.forEach(([x, y], i) => {   // still chained (or just freed)
    if (snEvent && snEvent.freed.has(i)) return;
    const my = (y + (y > 44 ? -1.2 : 1.2)) * TILE;
    list.push({ y: my, t: 5, o: () => {
      ctx.strokeStyle = '#6a6e78'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x * TILE, y * TILE + (y > 44 ? -8 : 8)); ctx.lineTo(x * TILE + 6, my - 4); ctx.stroke();
      ctx.globalAlpha = 0.9; drawSpriteOrFallback('sprite_miner' + (i % 3), x * TILE + 6, my - 2, 44, 44, i % 2 ? -1 : 1, 0, () => {}); ctx.globalAlpha = 1;
      ctx.fillStyle = '#cbd5e1'; ctx.font = '700 9px Inter'; ctx.textAlign = 'center'; ctx.fillText(SN_MINERS[i], x * TILE + 6, my + 30);
    } });
  });
  snMiners.forEach(m => list.push({ y: m.y, t: 5, o: () => {
    const [lx, ly] = lunge(m); if (m.leaving && m.leaveT < 1) ctx.globalAlpha = Math.max(0, m.leaveT);
    drawSpriteOrFallback(m.sprite, m.x + lx, m.y - 4 + ly + Math.sin(m.animPhase) * 1.5, 48, 48, m.facing, m.animPhase, () => {});
    ctx.fillStyle = '#bbf7d0'; ctx.font = '700 9px Inter'; ctx.textAlign = 'center'; ctx.fillText(m.name, m.x, m.y - 28); ctx.globalAlpha = 1;
  } }));
}
// v0.18: the lift at the shaft head runs once the chain is cut
const snLiftOpen = () => !!(state.quests.completed.ar14_lift || (state.quests.active.ar14_lift && (state.quests.active.ar14_lift.progress.chain || 0) >= 1));

// v0.17 Shadow: enemies only notice you up close, you move a bit slower, your hires hold where they are.
// Smoke Bomb gives 3s of it mid-fight; if nothing is still fighting when the smoke clears, you stay hidden.
function enterStealth(combat) {
  const p = getPlayer(); if (!p || p.cls !== 'con') return;
  state.stealth = { combat: !!combat, t: state.time };
  if (!combat) { spawnText(p.x, p.y - 30, 'SHADOW', '#c4b5fd', 12); Sfx.play('stealth'); hirelings().forEach(m => { m.hold = { x: m.x, y: m.y }; }); }
}
function breakStealth(why) {
  if (!state.stealth) return; state.stealth = null;
  const p = getPlayer(); hirelings().forEach(m => { m.hold = null; });
  if (p) { spawnText(p.x, p.y - 30, why === 'caught' ? 'SPOTTED!' : why === 'hit' ? 'REVEALED' : 'OUT OF SHADOW', why ? '#f87171' : '#94a3b8', 12); Sfx.play('unstealth'); }
}
function tickStealth() {
  const st = state.stealth; if (!st) return;
  const p = getPlayer(); if (!p || p.hp <= 0 || p.cls !== 'con') { state.stealth = null; return; }
  if (st.combat && state.time - st.t > 3) { if (partyFighting()) breakStealth(); else { st.combat = false; hirelings().forEach(m => { m.hold = { x: m.x, y: m.y }; }); } }
}
// v0.17 Pick Pocket: sneak up to a humanoid that isn't fighting and lift some coin (once per enemy until it respawns)
const PICKABLE = new Set(['snwarden', 'rifleman', 'paymaster', 'hagan', 'surveyor', 'slagborn', 'saboteur', 'warden', 'plaugist', 'sorrel', 'foreguard', 'tallyman', 'crane', 'celltech', 'ivet', 'prest', 'shaftguard', 'digger', 'krell', 'varek']);
const canPick = e => e && e.alive && !e.inCombat && !e.evading && !e.picked && !e.wfTag && !e.dormant && PICKABLE.has(e.kind);
function pickPocket(e) {
  const p = getPlayer(); if (!p || p.cls !== 'con' || !state.stealth || state.stealth.combat || !canPick(e)) return;
  e.picked = true;
  const mult = e.tier === 'boss' ? 6 : e.tier === 'rare' ? 3 : 1;
  const gold = Math.max(1, Math.round((6 + e.level * 3) * mult * (0.75 + Math.random() * 0.5) * (1 + fx(p, 'pickGoldPct'))));
  state.gold += gold; state.stolen = (state.stolen || 0) + gold; Sfx.play('pickpocket');
  if (e.kind === 'paymaster' && e.map === 'shaft_nine' && !dgState('shaft_nine').key) { dgState('shaft_nine').key = true; setTimeout(() => showToast('🔑 You lift the Paymaster’s strongbox key. The vault is off the Collar hall.'), 400); }
  spawnText(e.x, e.y - 44, `🫳 +${gold}g lifted`, '#fde047', 14);
  if (Math.random() < (fx(p, 'lightFingers') ? 0.5 : 0.25)) {
    const j = generateJunk(e); j.value = Math.round(j.value * 1.5); state.bag.push(j); refreshBagBadge();
    spawnText(e.x, e.y - 60, `+ ${j.name}`, '#9ca3af', 11);
  }
  const caughtCh = Math.max(0.03, 0.12 - fx(p, 'pickSafe')) * (fx(p, 'lightFingers') ? 0.5 : 1);
  if (Math.random() < caughtCh) { breakStealth('caught'); e.inCombat = true; e.threat[p.id] = 20; spawnText(e.x, e.y - 30, 'HEY!', '#f87171', 16); }
  saveGame(false);
}
// v0.17: things a skill needs before it can fire (pet alive, out of combat for Shadow, Shadow for Ambush)
function skillGate(m, id) {
  if (id === 'sicEm' && !(m.pet && m.pet.hp > 0)) return 'Your pet is down';
  if (id === 'shadow') { if (m.id !== 'main') return 'n/a'; if (!state.stealth && partyFighting()) return 'Can’t hide in combat'; }
  if (id === 'ambush' && m.id === 'main' && !(state.stealth && (!state.stealth.combat || fx(m, 'vanish')))) return 'Only from Shadow';
  return '';
}
const partyFighting = () => getMapEnemies().some(e => e.alive && e.inCombat && !e.evading);
function kickCast(caster, target, stun) {
  if (!target || !target.cast) return false;
  target.cast = null; target.stunTimer = stun; spawnText(target.x, target.y - 45, 'INTERRUPTED!', '#facc15', 16);
  if (caster.id === 'main') updateQuestProgress('interrupt', 'any'); Sfx.play('interrupt'); burst(target.x, target.y - 20, '#facc15', 14, { speed: 200, life: 0.4 });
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
  if (e.code === 'Escape') { if (isAnyModalOpen()) closeModals(); else breakCombat(); return; }
  if (mapTab === 'world' && !document.getElementById('zoneMapModal').classList.contains('hidden')) {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.code];
    if (d) { e.preventDefault(); worldHop(d[0], d[1]); return; }
    if (e.code === 'Enter') { worldTravelSelected(); return; }
    if (e.code === 'Equal' || e.code === 'NumpadAdd') { worldZoom(1.35); return; } if (e.code === 'Minus' || e.code === 'NumpadSubtract') { worldZoom(1 / 1.35); return; }
  }
  if (e.code === 'Backquote') { e.preventDefault(); if (e.shiftKey) { if (!devOn()) toggleDevMode(true); openModal('devModal'); } else toggleDevMode(); return; }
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
  if (e.code === 'KeyC' && devOn()) devToggleNoclip();
  if (e.code === 'KeyE' || e.code === 'Space') { e.preventDefault(); triggerInteract(); }
});
window.addEventListener('keyup', e => { keys[e.code] = false; });

canvas.addEventListener('pointerdown', e => {
  if (isAnyModalOpen()) return;
  const rect = canvas.getBoundingClientRect();
  const wx = (e.clientX - rect.left) + state.camera.x, wy = (e.clientY - rect.top) + state.camera.y;
  // tapping the hint pill (or the thing it's over) interacts
  if (activeInteract) {
    const ax = activeInteract.x, ay = activeInteract.y;
    if ((Math.abs(wx - ax) < 90 && Math.abs(wy - (ay - 58)) < 22) || Math.hypot(wx - ax, wy - ay) < 44) { triggerInteract(); return; }
  }
  const player = getPlayer();
  for (const npc of QUEST_GIVERS.filter(n => n.map === state.mapId && !(n.hidden && n.hidden()))) {
    if (Math.hypot(npc.x - wx, npc.y - wy) < 38) {
      if (dist(player, npc) < 135) openNpc(npc.id);
      else showToast(`Walk closer to ${npc.name} to talk!`);
      return;
    }
  }
  for (const w of wfList()) {
    if (Math.hypot(w.x - wx, w.y - wy) < 30) { if (dist(player, w) < 135) inviteWayfarer(w.id); else showToast(`Walk closer to ${w.name} to invite them.`); return; }
  }
  for (const n of state.nodes.filter(n => n.map === state.mapId)) {
    if (n.respawn <= 0 && nodeAccess(n) && Math.hypot(n.x - wx, n.y - wy) < 32) {
      if (dist(player, n) < 88) gatherNode(n);
      else showToast(`Move closer to gather ${n.name}`);
      return;
    }
  }
  for (const en of getMapEnemies()) {
    if (en.alive && !en.evading && Math.hypot(en.x - wx, en.y - wy) < 38) { state.targetEnemyId = en.id; return; }
  }
});

// TGT button: tap = next target, press-and-hold = break combat
(function wireTgtButton() {
  const b = document.getElementById('tgtBtn'); if (!b) return;
  let t0 = 0, fired = false, timer = 0;
  const down = e => { e.preventDefault(); t0 = performance.now(); fired = false; b.classList.add('holding'); clearTimeout(timer); timer = setTimeout(() => { fired = true; b.classList.remove('holding'); breakCombat(); }, TGT_HOLD); };
  const up = e => { e.preventDefault(); clearTimeout(timer); b.classList.remove('holding'); if (!fired && t0) tabTarget(); t0 = 0; };
  const cancel = () => { clearTimeout(timer); b.classList.remove('holding'); t0 = 0; };
  b.addEventListener('pointerdown', down); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', cancel); b.addEventListener('pointerleave', cancel);
})();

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
let padSelCombo = false, padTgtDown = 0;
const TGT_HOLD = 450;   // ms: hold the target button this long to break combat
let padFocus = null, padKey = null; const padRep = {};
function padEls(root) { return [...root.querySelectorAll('button:not([disabled]), input, [data-nav]')].filter(e => e.offsetParent !== null); }
function padSet(el) { if (padFocus) padFocus.classList.remove('nav-focus'); padFocus = el; if (el && el.dataset && el.dataset.zone) worldSelect(el.dataset.zone, true); padKey = el ? (el.getAttribute('onclick') || el.id || el.textContent) : null; if (el) { el.classList.add('nav-focus'); if (el.scrollIntoView) el.scrollIntoView({ block: 'nearest' }); } }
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
  if (isAnyModalOpen() && mapTab === 'world' && !document.getElementById('zoneMapModal').classList.contains('hidden')) {
    const now = performance.now(), ax = gp.axes[0] || 0, ay = gp.axes[1] || 0;
    const dirs = { u: held(12) || ay < -0.6, d: held(13) || ay > 0.6, l: held(14) || ax < -0.6, r: held(15) || ax > 0.6 };
    for (const k in dirs) {
      if (dirs[k]) { if (!padRep[k] || now - padRep[k] > (padRep[k + 'f'] ? 200 : 380)) { padRep[k + 'f'] = !!padRep[k]; padRep[k] = now; worldHop(k === 'l' ? -1 : k === 'r' ? 1 : 0, k === 'u' ? -1 : k === 'd' ? 1 : 0); } }
      else { padRep[k] = 0; padRep[k + 'f'] = false; }
    }
    if (jp(0)) worldTravelSelected();
    if (jp(2)) worldZoom(1.35); if (jp(3)) worldZoom(1 / 1.35);
    if (jp(4) || jp(5)) setMapTab('zone');
    if (jp(1) || jp(9)) closeModals();
    for (let i = 0; i < gp.buttons.length; i++) gpPrevButtons[i] = !!gp.buttons[i]?.pressed;
    return { x: 0, y: 0 };
  }
  if (isAnyModalOpen() && !document.getElementById('zoneMapModal').classList.contains('hidden') && (jp(4) || jp(5))) { setMapTab('world'); for (let i = 0; i < gp.buttons.length; i++) gpPrevButtons[i] = !!gp.buttons[i]?.pressed; return { x: 0, y: 0 }; }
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
  if (jp(5)) padTgtDown = performance.now();
  if (held(5) && padTgtDown && performance.now() - padTgtDown > TGT_HOLD) { padTgtDown = 0; breakCombat(); }
  if (!held(5) && gpPrevButtons[5] && padTgtDown) { padTgtDown = 0; tabTarget(); }
  if (jp(7)) toggleStance();
  if (jp(8)) padSelCombo = false;
  if (jp(9)) { if (held(8)) { padSelCombo = true; toggleDevMode(); } else openModal('menuModal'); }
  if (!held(8) && gpPrevButtons[8] && !padSelCombo) useHearthstone();
  if (devOn() && jp(11)) devToggleNoclip();
  if (devOn() && jp(10)) openModal('devModal');
  for (let i = 0; i < gp.buttons.length; i++) gpPrevButtons[i] = !!gp.buttons[i]?.pressed;
  return { x: gx, y: gy };
}

// ==================== INTERACTIONS & STANCE ====================
// ==================== PROFESSIONS (v0.13) ====================
// One per character. Learn at a trainer in Ironhearth; switching starts the new one from skill 1 (the old one is gone).
// Skill 1–100 in four tiers, each unlocked at your trainer once you reach its character level. You gather only your own nodes
// (any node a quest asks for is open to everyone while the quest is active). You craft standing next to your trainer.
const PROFS = {
  herbalism: { name: 'Herbalism', craft: 'Apothecary', icon: '🌿', trainer: 'mira', trainers: ['mira', 'abra', 'venn', 'orrin'], color: '#4ade80', blurb: 'Gather Hearthbloom and honey; brew potions, elixirs and field kits.' },
  mining:    { name: 'Mining', craft: 'Smithing', icon: '⛏️', trainer: 'dunn', trainers: ['dunn', 'tobin', 'durra', 'gruda'], color: '#fbbf24', blurb: 'Mine copper, tin, iron and silver; temper gear and forge rings and weapons.' },
  essence:   { name: 'Essence', craft: 'Hearthwright', icon: '🔮', trainer: 'ansel', trainers: ['ansel', 'iselle', 'maelis', 'teo'], color: '#c084fc', blurb: 'Catch motes drifting over the open country, salvage gear for essence; enchant gear and craft wards.' }
};
const TRAINER_TOWNS = 'Ironhearth, Thornmere Crossing, Brasshollow or Ashwatch';
const PROF_TIERS = [{ name: 'Novice', cap: 25, lv: 1, cost: 0 }, { name: 'Journeyman', cap: 50, lv: 6, cost: 40 }, { name: 'Expert', cap: 75, lv: 10, cost: 120 }, { name: 'Artisan', cap: 100, lv: 14, cost: 300 }];
const MATS = {
  hearthbloom: { name: 'Hearthbloom', icon: '🌿', prof: 'herbalism', skill: 1 }, honeycomb: { name: 'Wild Honeycomb', icon: '🍯', prof: 'herbalism', skill: 25 },
  valebloom: { name: 'Vale Hearthbloom', icon: '🌼', prof: 'herbalism', skill: 50 }, blightcap: { name: 'Blightcap', icon: '🍄', prof: 'herbalism', skill: 75 },
  copper: { name: 'Copper Ore', icon: '🟤', prof: 'mining', skill: 1 }, tin: { name: 'Cinder Tin', icon: '🔘', prof: 'mining', skill: 25 },
  iron: { name: 'Iron Ore', icon: '⚙️', prof: 'mining', skill: 50 }, silver: { name: 'Deepvein Silver', icon: '🥈', prof: 'mining', skill: 75 },
  ember: { name: 'Ember Mote', icon: '🔸', prof: 'essence', skill: 1 }, glow: { name: 'Waystone Glow', icon: '💡', prof: 'essence', skill: 25 },
  vale: { name: 'Vale Mote', icon: '🔹', prof: 'essence', skill: 50 }, hearthglass: { name: 'Hearthglass Shard', icon: '💎', prof: 'essence', skill: 75 },
  // v0.14 Anvil Reaches: Artisan-tier materials (Artisan unlocks at Lv 14)
  cragsage: { name: 'Crag Sage', icon: '🌱', prof: 'herbalism', skill: 85 }, slagsteel: { name: 'Slagsteel Ore', icon: '🔩', prof: 'mining', skill: 85 },
  forgemote: { name: 'Forge Mote', icon: '🔥', prof: 'essence', skill: 85 }
};
const MAT_COLOR = { herbalism: '74, 222, 128', mining: '245, 158, 11', essence: '192, 132, 252' };
const profDefaults = p => ({ id: p && PROFS[p.id] ? p.id : null, skill: p && p.skill ? Math.max(1, Math.min(100, p.skill)) : 1, tier: p && p.tier ? Math.max(0, Math.min(3, p.tier)) : 0 });
const profCap = () => PROF_TIERS[state.prof.tier].cap;
const addMat = (id, n = 1) => { state.mats[id] = (state.mats[id] || 0) + n; };
const haveMat = id => id === 'dust' ? state.dust : (state.mats[id] || 0);
const matLabel = id => id === 'dust' ? '✨ Arcane Dust' : `${MATS[id].icon} ${MATS[id].name}`;
// gear upgrades: one temper (Smithing) and one enchant (Hearthwright) per piece
const ENCHANTS = {
  ember:      { name: 'Ember',      slot: 'weapon', pow: 0.06, desc: '+6% Power' },
  hearthfire: { name: 'Hearthfire', slot: 'weapon', pow: 0.12, desc: '+12% Power' },
  warmth:     { name: 'Warmth',     slot: 'armor',  hp: 0.08,  desc: '+8% Health' },
  waystride:  { name: 'Waystride',  slot: 'boots',  speed: 0.08, desc: '+8% move speed' },
  kindling:   { name: 'Kindling',   slot: 'ring',   crit: 0.04, desc: '+4% critical chance' },
  forgeheart: { name: 'Forgeheart', slot: 'armor',  hp: 0.14,  desc: '+14% Health' }
};
const TEMPER_STEP = 0.08;
const itemStats = it => { const k = 1 + TEMPER_STEP * (it.temper || 0); return { power: (it.power || 0) * k, hp: (it.hp || 0) * k }; };
const gearEnch = (m, key) => ['weapon', 'armor', 'boots', 'ring'].reduce((a, sl) => { const it = m && m.equipment && m.equipment[sl], e = it && it.ench && ENCHANTS[it.ench]; return a + (e && e[key] || 0); }, 0);
const modsLabel = it => [it.temper ? `Temper ${'I'.repeat(it.temper)}` : '', it.ench && ENCHANTS[it.ench] ? `✦ ${ENCHANTS[it.ench].name} (${ENCHANTS[it.ench].desc})` : ''].filter(Boolean).join(' · ');
// buffs from consumables (the drinker only); timers run on play time
const BUFFS = {
  might:     { name: 'Elixir of Might', kind: 'elixir', desc: '+10% Power', mins: 30 },
  fortitude: { name: 'Elixir of Fortitude', kind: 'elixir', desc: '+12% Health', mins: 30 },
  warding:   { name: 'Elixir of Warding', kind: 'elixir', desc: '−25% damage from red ground', mins: 30 },
  ward:      { name: 'Hearth Ward', kind: 'ward', desc: '−10% damage taken', mins: 30 },
  crag:      { name: 'Elixir of the Crag', kind: 'elixir', desc: '+8% Power and +8% Health', mins: 30 },
  gward:     { name: 'Greater Hearth Ward', kind: 'ward', desc: '−15% damage taken', mins: 30 }
};
const buffOn = id => { const b = BUFFS[id], cur = b && (b.kind === 'ward' ? state.ward : state.elixir); return !!(cur && cur.id === id && cur.until > state.playTime); };
const consumable = (use, rarity = 'uncommon') => ({ uid: 'use_' + Date.now() + '_' + Math.floor(Math.random() * 99999), name: BUFFS[use].name, slot: 'use', use, rarity, level: 1, value: 8, power: 0, hp: 0 });
function useConsumable(uid) {
  const idx = state.bag.findIndex(i => i.uid === uid); if (idx === -1) return;
  const it = state.bag[idx], b = BUFFS[it.use]; if (!b) return;
  const slot = b.kind === 'ward' ? 'ward' : 'elixir';
  state[slot] = { id: it.use, until: state.playTime + b.mins * 60 };
  state.bag.splice(idx, 1); state.bagSel = null; Sfx.play('potion'); levelBeam(getPlayer(), true);
  showToast(`🧪 ${b.name}: ${b.desc} for ${b.mins} min${b.kind === 'elixir' ? ' (replaces any other elixir)' : ''}`);
  recalcPartyMaxStats(false); renderBagModal(); saveGame(false);
}
// recipes: skill = level needed; mats; out = what it makes. target: 'temper1' | 'temper2' | 'enchant' (pick an item) · 'class' (pick who it's for)
const RECIPES = [
  { id: 'draught', prof: 'herbalism', name: 'Healing Draught', skill: 1, mats: { hearthbloom: 2 }, desc: '+1 Health Potion', make: () => { state.potions += 1; } },
  { id: 'might', prof: 'herbalism', name: 'Elixir of Might', skill: 10, mats: { hearthbloom: 4 }, desc: 'Drink for +10% Power, 30 min', make: () => state.bag.push(consumable('might')) },
  { id: 'fortitude', prof: 'herbalism', name: 'Elixir of Fortitude', skill: 30, mats: { honeycomb: 2, hearthbloom: 2 }, desc: 'Drink for +12% Health, 30 min', make: () => state.bag.push(consumable('fortitude')) },
  { id: 'kit', prof: 'herbalism', name: 'Field Kit', skill: 40, mats: { honeycomb: 3, hearthbloom: 1 }, desc: 'Carried. When someone in your party falls mid-fight, it brings them back at 30% (once per fight)', make: () => { state.kits = (state.kits || 0) + 1; } },
  { id: 'warding', prof: 'herbalism', name: 'Elixir of Warding', skill: 55, mats: { valebloom: 3 }, desc: 'Drink for −25% damage from red ground, 30 min', make: () => state.bag.push(consumable('warding')) },
  { id: 'gdraught', prof: 'herbalism', name: 'Greater Healing Draught', skill: 75, mats: { blightcap: 2, valebloom: 1 }, desc: '+2 Health Potions', make: () => { state.potions += 2; } },
  { id: 'copperband', prof: 'mining', name: 'Copper Band', skill: 1, mats: { copper: 4 }, desc: 'Uncommon ring (item level 5)', make: () => craftItem(null, 'ring', 'uncommon', 5, 'Copper Band') },
  { id: 'temper1', prof: 'mining', name: 'Temper I', skill: 10, mats: { copper: 5 }, target: 'temper1', desc: 'A gear piece gets +8% to its stats (one temper per piece)' },
  { id: 'tinsignet', prof: 'mining', name: 'Cinder Tin Signet', skill: 30, mats: { tin: 4, copper: 2 }, desc: 'Uncommon ring (item level 9)', make: () => craftItem(null, 'ring', 'uncommon', 9, 'Cinder Tin Signet') },
  { id: 'ironbound', prof: 'mining', name: 'Iron-bound Weapon', skill: 50, mats: { iron: 6, tin: 2 }, target: 'class', desc: 'Rare weapon (item level 11) for the class you choose' },
  { id: 'temper2', prof: 'mining', name: 'Temper II', skill: 60, mats: { iron: 4, tin: 2 }, target: 'temper2', desc: 'A Temper I piece goes to +16%' },
  { id: 'silvercharm', prof: 'mining', name: 'Deepvein Silver Charm', skill: 80, mats: { silver: 4, iron: 2 }, desc: 'Rare ring (item level 14)', make: () => craftItem(null, 'ring', 'rare', 14, 'Deepvein Silver Charm') },
  { id: 'e_ember', prof: 'essence', name: 'Enchant Weapon: Ember', skill: 1, mats: { ember: 3, dust: 2 }, target: 'enchant', ench: 'ember', desc: 'Weapon: +6% Power (one enchant per piece)' },
  { id: 'ward', prof: 'essence', name: 'Hearth Ward', skill: 12, mats: { ember: 4 }, desc: 'Use for −10% damage taken, 30 min', make: () => state.bag.push(consumable('ward')) },
  { id: 'e_warmth', prof: 'essence', name: 'Enchant Armor: Warmth', skill: 30, mats: { glow: 3, ember: 2 }, target: 'enchant', ench: 'warmth', desc: 'Chest: +8% Health' },
  { id: 'e_waystride', prof: 'essence', name: 'Enchant Boots: Waystride', skill: 45, mats: { glow: 4 }, target: 'enchant', ench: 'waystride', desc: 'Boots: +8% move speed' },
  { id: 'e_kindling', prof: 'essence', name: 'Enchant Ring: Kindling', skill: 60, mats: { vale: 4, dust: 4 }, target: 'enchant', ench: 'kindling', desc: 'Ring: +4% critical chance' },
  { id: 'e_hearthfire', prof: 'essence', name: 'Enchant Weapon: Hearthfire', skill: 80, mats: { hearthglass: 2, vale: 3 }, target: 'enchant', ench: 'hearthfire', desc: 'Weapon: +12% Power (replaces Ember)' },
  // v0.14 Artisan recipes (Anvil Reaches materials)
  { id: 'crag', prof: 'herbalism', name: 'Elixir of the Crag', skill: 85, mats: { cragsage: 3, valebloom: 2 }, desc: 'Drink for +8% Power and +8% Health, 30 min', make: () => state.bag.push(consumable('crag', 'rare')) },
  { id: 'hdraught', prof: 'herbalism', name: 'Highland Draught', skill: 95, mats: { cragsage: 2, blightcap: 2 }, desc: '+3 Health Potions', make: () => { state.potions += 3; } },
  { id: 'slagblade', prof: 'mining', name: 'Slagsteel Weapon', skill: 85, mats: { slagsteel: 6, silver: 2 }, target: 'class', forge: 'slagsteel', desc: 'Rare weapon (item level 15) for the class you choose' },
  { id: 'temper3', prof: 'mining', name: 'Temper III', skill: 95, mats: { slagsteel: 4, silver: 2 }, target: 'temper3', desc: 'A Temper II piece goes to +24%' },
  { id: 'e_forgeheart', prof: 'essence', name: 'Enchant Armor: Forgeheart', skill: 85, mats: { forgemote: 3, vale: 2 }, target: 'enchant', ench: 'forgeheart', desc: 'Chest: +14% Health (replaces Warmth)' },
  { id: 'gward', prof: 'essence', name: 'Greater Hearth Ward', skill: 95, mats: { forgemote: 3, hearthglass: 1 }, desc: 'Use for −15% damage taken, 30 min', make: () => state.bag.push(consumable('gward', 'rare')) }
];
const IRONBOUND = { vanguard: ['Iron-bound Warhammer', 'Warhammer'], arcanist: ['Iron-bound Staff', 'Staff'], mender: ['Iron-bound Censer', 'Censer'], ranger: ['Iron-bound Longbow', 'Longbow'], con: ['Iron-bound Knives', 'Knives'] };
const FORGED = { ironbound: { names: IRONBOUND, level: 11 }, slagsteel: { names: { vanguard: ['Slagsteel Maul', 'Warhammer'], arcanist: ['Slagsteel Rod', 'Staff'], mender: ['Slagsteel Censer', 'Censer'], ranger: ['Slagsteel Recurve', 'Recurve'], con: ['Slagsteel Stilettos', 'Stilettos'] }, level: 15 } };
function craftItem(cls, slot, rarity, level, name) {
  const it = makeItem(cls || 'vanguard', slot, rarity, level, name); it.crafted = true; it.uid = 'crf_' + Date.now() + '_' + Math.floor(Math.random() * 99999);
  if (slot === 'ring') it.classes = null;
  state.bag.push(it); refreshBagBadge(); return it;
}
// skill-ups: orange (within 10) always, yellow (10–19) 60%, green (20–34) 30%, grey never
const skillColor = (skill, req) => { const d = skill - req; return d < 10 ? '#fb923c' : d < 20 ? '#facc15' : d < 35 ? '#4ade80' : '#94a3b8'; };
function profSkillUp(req) {
  const pr = state.prof; if (!pr.id) return;
  const cap = profCap();
  if (pr.skill >= cap) { if (state.time - (state._capToastAt || -99) > 30) { state._capToastAt = state.time; showToast(pr.tier < 3 ? `${PROFS[pr.id].icon} ${PROF_TIERS[pr.tier].name} cap (${cap}). Train ${PROF_TIERS[pr.tier + 1].name} with any ${PROFS[pr.id].name} trainer at Lv ${PROF_TIERS[pr.tier + 1].lv}.` : `${PROFS[pr.id].icon} ${PROFS[pr.id].name} is maxed.`); } return; }
  const d = pr.skill - req, ch = d < 10 ? 1 : d < 20 ? 0.6 : d < 35 ? 0.3 : 0;
  if (Math.random() < ch) { pr.skill++; const p = getPlayer(); spawnText(p.x, p.y - 52, `${PROFS[pr.id].icon} ${PROFS[pr.id].name} ${pr.skill}`, PROFS[pr.id].color, 13); Sfx.play('quest_progress'); }
}
// gathering: your own profession's nodes, or any node a quest still needs
function nodeQuestOpen(n) {
  for (const id in state.quests.active) { const d = QUEST_DEFS[id], a = state.quests.active[id]; if (d && d.objectives.some(o => o.type === 'gather' && o.target === n.type && (a.progress[o.id] || 0) < o.required)) return true; }
  return false;
}
function nodeAccess(n) {
  const m = MATS[n.mat]; if (!m) return null;
  if (n.questOnly && !nodeQuestOpen(n)) return null;   // v0.19: town nodes only exist for the quest that needs them
  if (state.prof.id === m.prof) return state.prof.skill >= m.skill ? 'yes' : nodeQuestOpen(n) ? 'quest' : 'low';
  return nodeQuestOpen(n) ? 'quest' : null;
}
// crafting happens next to your trainer
// every profession has a trainer in Ironhearth, Thornmere Crossing and Brasshollow; trainerNpc() gives the one nearest you (or Ironhearth's)
const trainerNpc = profId => { const p = getPlayer(), list = PROFS[profId].trainers.map(id => QUEST_GIVERS.find(n => n.id === id)).filter(Boolean);
  const here = p && list.filter(t => t.map === state.mapId).sort((a, b) => dist(p, a) - dist(p, b))[0]; return here || list[0]; };
const trainerDist = profId => { const t = trainerNpc(profId), p = getPlayer(); return t && p && t.map === state.mapId ? dist(p, t) : Infinity; };
const nearTrainer = (profId = state.prof.id) => !!profId && trainerDist(profId) < 130;
let profView = { sel: null, pick: null, trainerOf: null };
function openProfession(trainerProf = null) { profView = { sel: null, pick: null, trainerOf: trainerProf }; state.profArmed = null; openModal('profModal'); }
function chooseProf(id) {
  if (!nearTrainer(id)) { showToast(`Learn ${PROFS[id].name} from its trainer in ${TRAINER_TOWNS}.`); return; }
  if (state.prof.id && state.prof.id !== id && state.profArmed !== id) { state.profArmed = id; renderProfModal(); return; }
  state.prof = { id, skill: 1, tier: 0 }; state.profArmed = null; Sfx.play('learn'); levelBeam(getPlayer(), true);
  showToast(`${PROFS[id].icon} You've learned ${PROFS[id].name} (Novice, skill 1/25). Your gathering spots now glow in the world and show as dots on the minimap.`);
  questVersion++; saveGame(false); renderProfModal();
}
function trainProfTier() {
  const pr = state.prof, next = PROF_TIERS[pr.tier + 1]; if (!pr.id || !next) return;
  if (!nearTrainer()) { showToast(`Train with a ${PROFS[pr.id].name} trainer (${TRAINER_TOWNS}).`); return; }
  if (state.level < next.lv) { showToast(`${next.name} needs character level ${next.lv}.`); Sfx.play('ui_error'); return; }
  if (state.gold < next.cost) { showToast(`${next.name} costs ${next.cost}g.`); Sfx.play('ui_error'); return; }
  state.gold -= next.cost; pr.tier++; Sfx.play('learn'); levelBeam(getPlayer(), true);
  showToast(`${PROFS[pr.id].icon} ${next.name} ${PROFS[pr.id].name}: skill cap now ${next.cap}, new recipes unlocked.`);
  questVersion++; saveGame(false); renderProfModal();
}
const recipeKnown = r => r.prof === state.prof.id && r.skill <= profCap();
const canAfford = r => Object.entries(r.mats).every(([k, n]) => haveMat(k) >= n);
function spendMats(r) { for (const [k, n] of Object.entries(r.mats)) { if (k === 'dust') state.dust -= n; else state.mats[k] -= n; } }
function craftTargets(r) {   // items you could temper/enchant: your equipped gear first, then the bag
  const p = getPlayer(), out = [];
  const ok = it => it && it.slot !== 'junk' && it.slot !== 'use' && (r.target === 'temper1' ? !it.temper : r.target === 'temper2' ? it.temper === 1 : r.target === 'temper3' ? it.temper === 2 : ENCHANTS[r.ench].slot === it.slot && it.ench !== r.ench);
  ['weapon', 'armor', 'boots', 'ring'].forEach(sl => { const it = p.equipment[sl]; if (ok(it)) out.push({ key: 'eq:' + sl, it, where: 'Equipped' }); });
  state.bag.forEach(it => { if (ok(it)) out.push({ key: it.uid, it, where: 'Bag' }); });
  return out;
}
function craftRecipe(id, arg) {
  const r = RECIPES.find(x => x.id === id); if (!r) return;
  if (!recipeKnown(r)) return;
  if (!nearTrainer()) { showToast(`Craft next to a ${PROFS[r.prof].name} trainer (${TRAINER_TOWNS}).`); Sfx.play('ui_error'); return; }
  if (!canAfford(r)) { showToast('Not enough materials.'); Sfx.play('ui_error'); return; }
  let made = r.name;
  if (r.target === 'class') {
    if (!arg) { profView.pick = r.id; renderProfModal(); return; }
    const fg = FORGED[r.forge || 'ironbound'], [nm, type] = fg.names[arg]; const it = craftItem(arg, 'weapon', 'rare', fg.level, nm); it.type = type; made = nm;
  } else if (r.target) {
    if (!arg) { profView.pick = r.id; renderProfModal(); return; }
    const p = getPlayer(), it = arg.startsWith('eq:') ? p.equipment[arg.slice(3)] : state.bag.find(i => i.uid === arg);
    if (!it || !craftTargets(r).some(t => t.it === it)) return;
    if (r.target === 'temper1') it.temper = 1; else if (r.target === 'temper2') it.temper = 2; else if (r.target === 'temper3') it.temper = 3;
    else { const had = it.ench && ENCHANTS[it.ench] ? ENCHANTS[it.ench].name : null; it.ench = r.ench; if (had) made += ` (replaced ${had})`; }
    made += ` → ${it.name}`;
  } else r.make();
  spendMats(r); profSkillUp(r.skill); profView.pick = null;
  Sfx.play('upgrade'); burst(getPlayer().x, getPlayer().y - 20, PROFS[r.prof].color, 14, { speed: 120 });
  showToast(`${PROFS[r.prof].icon} Crafted ${made}`);
  recalcPartyMaxStats(false); refreshBagBadge(); saveGame(false); renderProfModal();
}
function renderProfModal() {
  const body = document.getElementById('profBody'); if (!body || document.getElementById('profModal').classList.contains('hidden')) return;
  const pr = state.prof, p = getPlayer();
  const trainerHere = Object.keys(PROFS).filter(k => nearTrainer(k)).sort((a, b) => trainerDist(a) - trainerDist(b))[0] || null;
  const card = id => {
    const P = PROFS[id], t = trainerNpc(id), mine = pr.id === id, here = trainerHere === id, armed = state.profArmed === id;
    const btn = mine ? '<span class="chip bg-emerald-900/80 text-emerald-200">Your profession</span>'
      : here ? `<button onclick="chooseProf('${id}')" class="px-3 py-1.5 rounded-lg font-extrabold text-xs ${armed ? 'bg-rose-600 text-white' : 'bg-amber-500 text-slate-950'}">${armed ? `Yes: drop ${PROFS[pr.id].name} ${pr.skill}, start ${P.name} at 1` : pr.id ? `Switch to ${P.name}` : `Learn ${P.name}`}</button>`
      : `<span class="text-[10px] text-slate-400">Learn from ${t.map === state.mapId ? t.name : `a ${P.name} trainer: ${TRAINER_TOWNS}`}</span>`;
    return `<div class="rounded-xl border p-2.5 space-y-1" style="border-color:${P.color}66;background:rgba(15,23,42,.75)"><div class="flex items-center justify-between gap-2"><b class="text-sm" style="color:${P.color}">${P.icon} ${P.name} → ${P.craft}</b>${btn}</div><div class="text-[11px] text-slate-300">${P.blurb}</div></div>`;
  };
  if (!pr.id) {
    body.innerHTML = `<div class="text-xs text-slate-300">Pick one profession. You'll only see and gather its nodes, and craft next to its trainer. You can switch later, but you start the new one from skill 1.</div>
      <div class="space-y-2">${Object.keys(PROFS).map(card).join('')}</div>`;
    return;
  }
  const P = PROFS[pr.id], cap = profCap(), tier = PROF_TIERS[pr.tier], next = PROF_TIERS[pr.tier + 1], atMine = trainerHere === pr.id;
  const trainBtn = next ? (atMine ? `<button onclick="trainProfTier()" ${state.level < next.lv || state.gold < next.cost ? 'disabled' : ''} class="px-2.5 py-1 rounded-lg text-[11px] font-extrabold ${state.level < next.lv || state.gold < next.cost ? 'bg-slate-800 text-slate-500' : 'bg-amber-500 text-slate-950'}">Train ${next.name} (Lv ${next.lv}, ${next.cost}g)</button>`
    : `<span class="text-[10px] text-slate-400">Next: ${next.name} at Lv ${next.lv} (${next.cost}g) from any ${P.name} trainer</span>`) : '<span class="text-[10px] text-emerald-300">Artisan: fully trained</span>';
  const buffs = [state.elixir && state.elixir.until > state.playTime ? `${BUFFS[state.elixir.id].name} ${fmtTime(state.elixir.until - state.playTime)}` : '', state.ward && state.ward.until > state.playTime ? `Hearth Ward ${fmtTime(state.ward.until - state.playTime)}` : '', state.kits ? `🩹 Field Kits ×${state.kits}` : ''].filter(Boolean);
  const pouch = Object.keys(MATS).filter(k => state.mats[k]).map(k => `<span class="chip bg-slate-800 text-slate-200">${MATS[k].icon} ${MATS[k].name} ×${state.mats[k]}</span>`).join('') || '<span class="text-[11px] text-slate-500">No materials yet.</span>';
  const list = RECIPES.filter(r => r.prof === pr.id);
  if (!profView.sel || !list.some(r => r.id === profView.sel)) profView.sel = (list.find(r => recipeKnown(r) && canAfford(r)) || list[0]).id;
  const rows = list.map(r => {
    const known = recipeKnown(r), afford = known && canAfford(r);
    return `<button onclick="profSelect('${r.id}')" class="prof-row ${profView.sel === r.id ? 'sel' : ''} ${known ? '' : 'dim'}"><span class="truncate" style="color:${known ? skillColor(pr.skill, r.skill) : '#64748b'}">${r.name}</span><span class="text-[10px] font-mono ${afford ? 'text-emerald-300' : 'text-slate-500'}">${known ? (afford ? 'ready' : r.skill) : PROF_TIERS.find(t => t.cap >= r.skill).name}</span></button>`;
  }).join('');
  const r = list.find(x => x.id === profView.sel), known = recipeKnown(r);
  const matsHtml = Object.entries(r.mats).map(([k, n]) => `<div class="flex justify-between text-[11px] ${haveMat(k) >= n ? 'text-slate-200' : 'text-rose-300'}"><span>${matLabel(k)}</span><span class="font-mono">${haveMat(k)}/${n}</span></div>`).join('');
  let pick = '';
  if (profView.pick === r.id && r.target === 'class') pick = `<div class="grid grid-cols-3 gap-1.5">${Object.keys(IRONBOUND).map(c => `<button onclick="craftRecipe('${r.id}', '${c}')" class="py-1.5 rounded-lg bg-slate-800 border border-slate-600 text-[11px] font-bold" style="color:${CLASS_DEFS[c].color}">${CLASS_DEFS[c].name}</button>`).join('')}</div>`;
  else if (profView.pick === r.id) {
    const ts = craftTargets(r);
    pick = ts.length ? `<div class="space-y-1 max-h-40 overflow-y-auto">${ts.map(t => `<button onclick="craftRecipe('${r.id}', '${t.key}')" class="w-full text-left px-2 py-1.5 rounded-lg bg-slate-800 border border-slate-600 text-[11px]"><b style="color:${RARITY_COLOR[t.it.rarity]}">${t.it.name}</b> <span class="text-slate-400">· ${t.where}${modsLabel(t.it) ? ' · ' + modsLabel(t.it) : ''}</span></button>`).join('')}</div>`
      : `<div class="text-[11px] text-slate-400">Nothing to use this on. ${r.target === 'temper2' ? 'Temper II needs a piece that already has Temper I.' : r.target === 'temper3' ? 'Temper III needs a piece that already has Temper II.' : r.ench ? `Needs a ${ENCHANTS[r.ench].slot}.` : 'Every piece is already tempered.'}</div>`;
  }
  const canCraft = known && atMine && canAfford(r);
  body.innerHTML = `
    <div class="flex flex-wrap items-center gap-2 justify-between">
      <div><b class="text-sm" style="color:${P.color}">${P.icon} ${P.name} → ${P.craft}</b> <span class="text-[11px] text-slate-400">${tier.name}</span></div>${trainBtn}</div>
    <div class="h-2 rounded bg-slate-800 overflow-hidden"><div class="h-full" style="width:${pr.skill}%;background:${P.color}"></div></div>
    <div class="flex justify-between text-[10px] text-slate-400 -mt-1"><span>Skill ${pr.skill} / ${cap}</span><span>${atMine ? '⚒ At your trainer: you can craft here' : `⚒ Craft next to a ${P.name} trainer (${TRAINER_TOWNS})`}</span></div>
    <div class="prof-cols">
      <div class="space-y-1 overflow-y-auto">${rows}</div>
      <div class="rounded-xl bg-slate-900/70 border border-slate-700 p-2.5 space-y-1.5 flex flex-col">
        <b class="text-[13px]" style="color:${known ? skillColor(pr.skill, r.skill) : '#94a3b8'}">${r.name}</b>
        <div class="text-[11px] text-slate-300">${r.desc}</div>
        <div class="text-[10px] text-slate-500">Needs skill ${r.skill}${known ? '' : ` · unlocks with ${PROF_TIERS.find(t => t.cap >= r.skill).name}`}</div>
        <div class="space-y-0.5">${matsHtml}</div>
        ${pick}
        <button onclick="craftRecipe('${r.id}')" ${canCraft ? '' : 'disabled'} class="mt-auto py-2 rounded-xl font-extrabold text-xs ${canCraft ? 'bg-emerald-700 hover:bg-emerald-600 text-white' : 'bg-slate-800 text-slate-500'}">${!known ? 'Not learned yet' : !atMine ? 'Craft at your trainer' : !canAfford(r) ? 'Missing materials' : r.target ? (profView.pick === r.id ? 'Pick one above' : 'Craft… (pick a target)') : 'Craft'}</button>
      </div>
    </div>
    <div class="flex flex-wrap gap-1">${pouch}</div>
    ${buffs.length ? `<div class="text-[11px] text-sky-200">Active: ${buffs.join(' · ')}</div>` : ''}
    ${trainerHere && trainerHere !== pr.id ? `<div class="pt-1 border-t border-slate-800">${card(trainerHere)}</div>` : ''}`;
}
function profSelect(id) { profView.sel = id; profView.pick = null; renderProfModal(); }
// Essence: salvaging gear (and Prest's Charged Draw-Cells) also yields motes and shards
function essenceFromSalvage(it) {
  if (state.prof.id !== 'essence') return '';
  const sk = state.prof.skill, got = {};
  const add = (k, n) => { if (n > 0) { addMat(k, n); got[k] = (got[k] || 0) + n; } };
  if (it.slot === 'junk') { if (it.name === 'Charged Draw-Cell') { add(sk >= 50 ? 'vale' : 'glow', 2); profSkillUp(45); } }
  else if (it.rarity === 'epic') { add(sk >= 75 ? 'hearthglass' : 'vale', 2); if (sk >= 85) add('forgemote', 1); profSkillUp(70); }
  else if (it.rarity === 'rare') { add(sk >= 50 ? 'vale' : sk >= 25 ? 'glow' : 'ember', 2); if (sk >= 75 && Math.random() < 0.5) add('hearthglass', 1); profSkillUp(sk >= 50 ? 50 : 25); }
  else if (it.rarity === 'uncommon') { add(sk >= 25 ? 'glow' : 'ember', 1); profSkillUp(sk >= 25 ? 25 : 1); }
  else add('ember', 1);
  return Object.entries(got).map(([k, n]) => ` +${n} ${MATS[k].name}`).join(',');
}

let activeInteract = null;
const VENDORS = [{ map: 'ironhearth', door: IH_STORE_DOOR, name: 'Quartermaster' }, { map: 'thornmere', door: TV_STORE_DOOR, name: 'Crossing Store' }, { map: 'anvil_reaches', door: BH_STORE_DOOR, name: 'Brasshollow Provisions' }, { map: 'ashen_quarry', door: AQ_STORE_DOOR, name: 'Ashwatch Quartermaster' }];
// you can sell only standing at a vendor's door (open the bag there, or press the Sell prompt)
const atVendor = () => { const p = getPlayer(); return !!p && VENDORS.some(v => v.map === state.mapId && Math.hypot(p.x - v.door.x, p.y - (v.door.y + 16)) < 70); };

function gatherNode(n) {
  const acc = nodeAccess(n), m = MATS[n.mat]; if (!acc) return;
  if (acc === 'low') { showToast(`${m.icon} ${n.name} needs ${PROFS[m.prof].name} ${m.skill} (you have ${state.prof.skill}).`); Sfx.play('ui_error'); return; }
  n.respawn = 28; state.dust += 1; state.gold += 3;
  let what = n.name;
  if (acc === 'yes') { const amt = 1 + (state.prof.skill >= m.skill + 25 && Math.random() < 0.5 ? 1 : 0); addMat(n.mat, amt); what = `${amt} ${n.name}`; profSkillUp(m.skill); }
  Sfx.play('gather');
  const got = gainXp(Math.round(mobXp(state.level) * 0.5)), col = `rgb(${MAT_COLOR[m.prof]})`;
  spawnText(n.x, n.y - 22, `+${what}  +${got} XP`, col, 13);
  spawnParticles(n.x, n.y, col, 10);
  updateQuestProgress('gather', n.type);
}

function checkInteractables() {
  const p = getPlayer();
  activeInteract = null;

  // 1. Quest Givers on current map
  for (const npc of QUEST_GIVERS.filter(n => n.map === state.mapId && !(n.hidden && n.hidden()))) {
    if (dist(p, npc) < 72) {
      const st = getNpcQuestStatus(npc.id);
      const verb = st.mode === 'turnIn' ? 'Turn In' : npc.kind === 'board' ? 'Inspect' : npc.kind === 'trainer' ? 'Train' : npc.prof && st.mode !== 'offer' ? PROFS[npc.prof].name : 'Talk';
      activeInteract = { type: 'npc', npc, x: npc.x, y: npc.y, text: `[E / A] ${verb}: ${npc.name}`, pill: `[E / A] ${verb}`, icon: st.marker === '?' ? '🏆' : '💬' };
      break;
    }
  }

  // 1a. v0.17 Pick Pocket: hidden Con, humanoid that isn't fighting
  if (!activeInteract && state.stealth && !state.stealth.combat && p.cls === 'con') {
    let best = null, bd = 60; for (const e of getMapEnemies()) { if (!canPick(e)) continue; const d = dist(p, e); if (d < bd) { bd = d; best = e; } }
    if (best) activeInteract = { type: 'pickpocket', e: best, x: best.x, y: best.y - 30, text: `[E / A] Pick Pocket: ${best.name}`, pill: '[E / A] Pick Pocket', icon: '🫳' };
  }

  // 1b. Wayfarers: walk up and invite them
  for (const w of wfList()) {   // the closer of a wayfarer and an NPC wins the prompt
    if (dist(p, w) < 60 && (!activeInteract || (activeInteract.type === 'npc' && dist(p, w) < dist(p, activeInteract.npc) - 8))) { activeInteract = { type: 'wayfarer', w, x: w.x, y: w.y, text: `[E / A] Invite: ${w.name} (Lv ${w.level} ${CLASS_DEFS[w.cls].name})`, pill: '[E / A] Invite', icon: '🤝' }; break; }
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
  } else if (!activeInteract && state.mapId === 'thornmere' && dist(p, TV_WAYSHRINE) < 64) {
    activeInteract = { type: 'wayshrine', x: TV_WAYSHRINE.x, y: TV_WAYSHRINE.y, text: "[E / A] Wayshrine Fast Travel", pill: '[E / A] Wayshrine', icon: '🏮' };
  } else if (!activeInteract && state.mapId === 'anvil_reaches' && dist(p, BH_WAYSHRINE) < 64) {
    activeInteract = { type: 'wayshrine', x: BH_WAYSHRINE.x, y: BH_WAYSHRINE.y, text: "[E / A] Wayshrine Fast Travel", pill: '[E / A] Wayshrine', icon: '🏮' };
  } else if (!activeInteract && state.mapId === 'ashen_quarry' && dist(p, AQ_WAYSHRINE) < 64) {
    activeInteract = { type: 'wayshrine', x: AQ_WAYSHRINE.x, y: AQ_WAYSHRINE.y, text: "[E / A] Wayshrine Fast Travel", pill: '[E / A] Wayshrine', icon: '🏮' };
  }

  // 3b. Millward Depot: the Dungeon Console and the strongbox
  if (!activeInteract && DUNGEON_DEFS[state.mapId]) {
    const D = DUNGEON_DEFS[state.mapId];
    if (dist(p, D.console) < 62) activeInteract = { type: 'console', x: D.console.x, y: D.console.y - 20, text: '[E / A] Dungeon Console (difficulty · reset)', pill: '[E / A] Console', icon: '⚙️' };
    else if (!dgState(state.mapId).chest && dist(p, D.chest) < 58) activeInteract = { type: 'chest', x: D.chest.x, y: D.chest.y, text: `[E / A] Open the ${D.chestName}`, pill: '[E / A] Open', icon: '🧰' };
  }
  // 3c. v0.18 Shaft Nine: lifts, shackles, the Paymaster's strongbox
  if (!activeInteract && state.mapId === 'shaft_nine') {
    const d = dgState('shaft_nine');
    for (const L of SN.lifts) if (dist(p, { x: L.x * TILE, y: (L.y + 0.8) * TILE }) < 54) { activeInteract = { type: 'snlift', lift: L, x: L.x * TILE, y: (L.y - 1.5) * TILE, text: `[E / A] ${L.text}`, pill: '[E / A] Cage Lift', icon: '⛓️' }; break; }
    if (!activeInteract && !d.rescued && !state.playerCast) SN.shackles.forEach(([x, y], i) => {
      if (activeInteract || (snEvent && snEvent.freed.has(i))) return;
      if (Math.hypot(p.x - x * TILE, p.y - (y + (y > 44 ? -1 : 1)) * TILE) < 58) activeInteract = { type: 'shackle', i, x: x * TILE, y: (y - 0.6) * TILE, text: `[E / A] Break ${SN_MINERS[i]}’s shackle`, pill: '[E / A] Break Shackle', icon: '⛓️' };
    });
    if (!activeInteract && d.key && !d.box && dist(p, SN.box) < 58) activeInteract = { type: 'snbox', x: SN.box.x, y: SN.box.y - 20, text: '[E / A] Open the Paymaster’s strongbox', pill: '[E / A] Open', icon: '🔑' };
  }
  if (!activeInteract && state.mapId === 'grimfang_den' && !state.denStash && dist(p, GD.stash) < 56)
    activeInteract = { type: 'stash', x: GD.stash.x, y: GD.stash.y, text: '[E / A] Search the old trapper’s cache', pill: '[E / A] Search', icon: '🎒' };

  // 4. Charter Stone (Ironhearth Lore)
  if (!activeInteract && state.mapId === 'ironhearth' && dist(p, IH_CHARTER) < 58) {
    activeInteract = { type: 'charter', x: IH_CHARTER.x, y: IH_CHARTER.y, text: '[E / A] Read Open Hearth Charter', pill: '[E / A] Read Charter', icon: '🪨' };
  }

  // 5. Portals
  if (!activeInteract) {
    for (const pt of PORTALS.filter(pt => pt.map === state.mapId)) {
      if (dist(p, pt) < 64) {
        const lk = pt.locked && pt.locked();
        activeInteract = { type: 'portal', portal: pt, x: pt.x, y: pt.y, text: lk ? pt.lockedLabel : pt.label, pill: lk ? '[E / A] Blocked' : pt.pill, icon: lk ? '🪨' : pt.icon };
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
      const acc = n.respawn <= 0 && dist(p, n) < 60 ? nodeAccess(n) : null;
      if (acc) {
        activeInteract = { type: 'node', node: n, x: n.x, y: n.y, text: acc === 'low' ? `${n.name}: needs ${PROFS[MATS[n.mat].prof].name} ${MATS[n.mat].skill}` : `[E / A] Gather ${n.name}`, pill: acc === 'low' ? `🔒 ${PROFS[MATS[n.mat].prof].name} ${MATS[n.mat].skill}` : '[E / A] Gather', icon: MATS[n.mat].icon };
        break;
      }
    }
  }

  // 7. Inside an inn: the barkeep (hire, hearthstone) and the door out
  if (!activeInteract && state.mapId === 'inn') {
    const inn = curInn();
    if (Math.hypot(p.x - INN_L.keeper.x * TILE, p.y - (INN_L.bar.y + 0.6) * TILE) < 84)
      activeInteract = { type: 'keeper', x: INN_L.keeper.x * TILE, y: INN_L.keeper.y * TILE - 46, text: `[E / A] Talk to ${innBarkeep(inn)} (Hire Adventurers)`, pill: '[E / A] Hire', icon: '🍺' };
    else if (Math.hypot(p.x - INN_L.exit.x, p.y - INN_L.exit.y) < 46)
      activeInteract = { type: 'innexit', x: INN_L.exit.x, y: INN_L.exit.y - 24, text: `[E / A] Step outside to ${MAPS[inn.map].name}`, pill: '[E / A] Leave', icon: '🚪' };
  }
  // 7. Inns (hire adventurers, bind Hearthstone) and the Quartermaster (sell)
  if (!activeInteract || activeInteract.type === 'wayfarer') for (const inn of Object.values(INNS)) {   // a door beats a passing wayfarer you're not closer to
    const dd = Math.hypot(p.x - inn.door.x, p.y - (inn.door.y + 16));
    if (inn.map === state.mapId && dd < 62 && (!activeInteract || dd < dist(p, activeInteract.w))) {
      activeInteract = { type: 'inn', inn, x: inn.door.x, y: inn.door.y - 30, text: `[E / A] Enter ${inn.name}`, pill: '[E / A] Enter', icon: '🍺' };
      break;
    }
  }
  for (const v of VENDORS) if (!activeInteract && state.mapId === v.map && Math.hypot(p.x - v.door.x, p.y - (v.door.y + 16)) < 58) {
    activeInteract = { type: 'vendor', x: v.door.x, y: v.door.y - 30, text: `[E / A] ${v.name}: Sell Items`, pill: '[E / A] Sell', icon: '🪙' };
  }
}

function triggerInteract() {
  if (!activeInteract) return;
  if (activeInteract.type === 'npc') openNpc(activeInteract.npc.id);
  else if (activeInteract.type === 'wayfarer') inviteWayfarer(activeInteract.w.id);
  else if (activeInteract.type === 'object') useWorldObject(activeInteract.obj);
  else if (activeInteract.type === 'portal') {
    const pt = activeInteract.portal;
    if (pt.locked && pt.locked()) { showToast(pt.lockedMsg); Sfx.play('ui_error'); return; }
    if (pt.dungeon && hirelings().length < 2 && state.time - mdSoloWarnAt > 8) {
      mdSoloWarnAt = state.time; Sfx.play('ui_error');
      showToast(`⚠️ Millward Depot is built for a party of 3 (you have ${hirelings().length ? 'one hire' : 'no hires'}). Press again to drop in anyway.`); return;
    }
    transitionToMap(pt.toMap, pt.toX, pt.toY);
  } else if (activeInteract.type === 'node') gatherNode(activeInteract.node);
  else if (activeInteract.type === 'inn') enterInn(activeInteract.inn.id);
  else if (activeInteract.type === 'keeper') openInn(curInn().id);
  else if (activeInteract.type === 'innexit') leaveInn();
  else if (activeInteract.type === 'console') openDepotConsole();
  else if (activeInteract.type === 'chest') dgOpenChest(curDg());
  else if (activeInteract.type === 'snlift') snRide(activeInteract.lift);
  else if (activeInteract.type === 'snbox') snOpenBox();
  else if (activeInteract.type === 'shackle') { snStartEvent(); state.playerCast = { special: 'shackle', idx: activeInteract.i, timer: 0, duration: 2.0, name: `Breaking ${SN_MINERS[activeInteract.i]}’s shackle` }; Sfx.play('cast_start'); }
  else if (activeInteract.type === 'stash') denStash();
  else if (activeInteract.type === 'pickpocket') pickPocket(activeInteract.e);
  else if (activeInteract.type === 'vendor') openModal('bagModal');
  else if (activeInteract.type === 'wayshrine') { mapTab = 'world'; openModal('zoneMapModal'); mapFromShrine = true; setMapTab('world'); }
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

function toggleStance() { setAutoAttack(!state.autoAttack); }
function setAutoAttack(on) {
  state.autoAttack = !!on; renderAutoBtn();
  spawnText(getPlayer().x, getPlayer().y - 36, on ? 'AUTO ATTACK ON' : 'AUTO ATTACK OFF', on ? '#6ee7b7' : '#fbbf24', 13); Sfx.play('ui_click');
}
function renderAutoBtn() {
  const btn = document.getElementById('stanceBtn'), icon = document.getElementById('stanceIcon'), lbl = document.getElementById('stanceLabel');
  if (!btn) return;
  icon.textContent = state.autoAttack ? '⚔️' : '✋'; lbl.textContent = state.autoAttack ? 'AUTO: ON' : 'AUTO: OFF';
  lbl.className = 'text-[9px] sm:text-[10px] font-extrabold tracking-wide mt-0.5 ' + (state.autoAttack ? 'text-emerald-300' : 'text-amber-300');
  btn.style.borderColor = state.autoAttack ? 'rgba(16, 185, 129, 0.6)' : 'rgba(245, 158, 11, 0.8)';
  btn.title = 'Auto Attack ' + (state.autoAttack ? 'ON' : 'OFF') + ' [R / R2]';
}
// Break combat: drop the target, stop swinging, cancel your cast; the party falls back to you (unless something is hitting them)
function breakCombat() {
  const p = getPlayer(), had = state.targetEnemyId || state.playerCast || state.stance !== 'REGROUP';
  state.targetEnemyId = null; state.engagedId = null; state.playerCast = null; state.stance = 'REGROUP';
  if (had) { spawnText(p.x, p.y - 36, 'FALL BACK!', '#fbbf24', 14); Sfx.play('ui_close'); }
}

// ==================== UPDATE LOOP ====================
// ---- v0.22 remap groundwork ----
// Rebuilt zones keep their ground as a tile grid (src/zones/<id>.json, made by scripts/maps/*.py, read by src/zone.js).
// ZONE_DEFS fills in as each zone is rebuilt; until then a map keeps its hand-placed layout.
const ZONE_DEFS = {};
const ZONE_RENDER = {};   // per rebuilt zone: draws its buildings, props and landmarks over the grid
const ZONE_GRIDS = {};
const zoneGrid = id => { if (!ZONE_DEFS[id]) return null; return ZONE_GRIDS[id] || (ZONE_GRIDS[id] = Zone.loadZone(ZONE_DEFS[id], TILE)); };
// Roads are a little quicker to walk (party and wayfarers, not enemies). Old maps: their road rectangles, rasterized once.
const ROAD_SPEED = 1.1;
const ROAD_RECTS = () => ({ ironhearth: [...IH_ROADS, IH_PLAZA], hearthgate: [HG_ROAD, HG_LANE], whispering_woods: WW_ROADS, thornmere: TV_ROADS,
  anvil_reaches: AR_ROADS, ashen_quarry: [...AQ_ROADS, ...AQ_HAUL] });
const roadMasks = {};
function onRoad(id, x, y) {
  const z = zoneGrid(id); if (z) return Zone.roadAt(z, x, y);
  let m = roadMasks[id];
  if (m === undefined) {
    const rects = ROAD_RECTS()[id], map = MAPS[id];
    if (!rects || !map) { roadMasks[id] = null; return false; }
    m = roadMasks[id] = { cols: map.cols, a: new Uint8Array(map.cols * map.rows) };
    for (const r of rects) for (let ty = Math.floor(r.y1); ty < Math.ceil(r.y2); ty++) for (let tx = Math.floor(r.x1); tx < Math.ceil(r.x2); tx++) if (tx >= 0 && ty >= 0 && tx < map.cols && ty < map.rows) m.a[ty * map.cols + tx] = 1;
  }
  if (!m) return false;
  const tx = Math.floor(x / TILE), ty = Math.floor(y / TILE);
  return tx >= 0 && ty >= 0 && tx < m.cols && !!m.a[ty * m.cols + tx];
}
// Each open map has a layout version. A save made on an older layout wakes you somewhere safe on the new one.
const MAP_LAYOUT = { hearthgate: 1, ironhearth: 1, whispering_woods: 1, thornmere: 1, anvil_reaches: 1, ashen_quarry: 1 };
const MAP_SAFE = {
  hearthgate: () => HG_ARRIVAL, ironhearth: () => ({ x: IH_WAYSHRINE.x, y: IH_WAYSHRINE.y + 44 }),
  whispering_woods: () => ({ x: WW_WAYSHRINE.x, y: WW_WAYSHRINE.y + 44 }), thornmere: () => ({ x: TV_WAYSHRINE.x, y: TV_WAYSHRINE.y + 44 }),
  anvil_reaches: () => ({ x: BH_WAYSHRINE.x, y: BH_WAYSHRINE.y + 44 }), ashen_quarry: () => ({ x: AQ_WAYSHRINE.x, y: AQ_WAYSHRINE.y + 44 }),
};

function blockedAt(x, y) {
  const zg = zoneGrid(state.mapId); if (zg && Zone.solidAt(zg, x, y + 14)) return true;
  if (LAYOUTS[state.mapId] && dgBlocked(state.mapId, x, y)) return true;
  const solids = SOLIDS[state.mapId]; if (!solids) return false;
  const fy = y + 14; // feet
  for (let i = 0; i < solids.length; i++) { const r = solids[i]; if (x > r.x - 9 && x < r.x + r.w + 9 && fy > r.y && fy < r.y + r.h) return true; }
  return false;
}
function moveEntity(ent, dx, dy) {
  const map = MAPS[state.mapId];
  if (!ent.threat && onRoad(state.mapId, ent.x, ent.y + 14)) { dx *= ROAD_SPEED; dy *= ROAD_SPEED; }   // v0.22: roads are a little quicker
  const nx = Math.max(36, Math.min(map.w - 36, ent.x + dx)), ny = Math.max(48, Math.min(map.h - 48, ent.y + dy));
  if (ent.id === 'main' && devOn('noclip')) { ent.x = nx; ent.y = ny; if (Math.abs(dx) > 0.2) ent.facing = dx > 0 ? 1 : -1; return; }
  const stuck = blockedAt(ent.x, ent.y); // let anyone already inside a wall walk out
  if (stuck || !blockedAt(nx, ent.y)) ent.x = nx;
  if (stuck || !blockedAt(ent.x, ny)) ent.y = ny;
  if (Math.abs(dx) > 0.2) ent.facing = dx > 0 ? 1 : -1;
}

function getTopThreatMember(enemy) {
  let best = null, bestT = -1;
  state.party.forEach(m => {
    if (m.hp <= 0 || m.smokeT > 0 || (m.id === 'main' && state.stealth)) return;
    if ((enemy.threat[m.id] || 0) > bestT) { bestT = enemy.threat[m.id] || 0; best = m; }
    const pt = m.pet; if (pt && pt.hp > 0 && (enemy.threat[pt.id] || 0) > bestT) { bestT = enemy.threat[pt.id] || 0; best = pt; }
  });
  return best;
}

function damagePartyMember(m, rawDmg) {
  if (m.isPet) { petTakeHit(m, rawDmg); return; }
  if (m.hp <= 0 || devOn('ghost') || devOn('god')) return;
  if (m.id === 'main' && state.stealth) breakStealth('hit');
  if (fx(m, 'dodgePct') && Math.random() < fx(m, 'dodgePct')) { spawnText(m.x, m.y - 24, 'DODGE', '#e2e8f0', 12); return; }
  let dmg = rawDmg * Math.max(0.5, 1 + fx(m, 'dmgTakenPct'));
  if (m.cls === 'vanguard') dmg *= 0.78;
  if (m.buffs.aegis > 0) dmg *= 0.5;
  if (m.buffs.shield > 0) dmg *= Math.max(0.3, 0.65 - (m.barrierBonus || 0));
  if (m.id === 'main' && buffOn('ward')) dmg *= 0.9;
  if (m.id === 'main' && buffOn('gward')) dmg *= 0.85;
  const final = Math.max(1, Math.round(dmg));
  m.hp = Math.max(0, m.hp - final);
  if (m.cls === 'vanguard') m.res = Math.min(m.maxRes, m.res + 10 * (1 + fx(m, 'rageGenPct')));
  spawnText(m.x, m.y - 24, `-${final}`, '#f87171', 13);
  if (m.id === 'main') Sfx.play('hurt');
  m.hurtAt = state.time;
  if (m.hp <= 0) { Sfx.play('ally_die'); burst(m.x, m.y, '#94a3b8', 12, { speed: 80, glow: false, life: 0.6 }); }
  if (m.hp > 0 && m.hp / m.maxHp < 0.3 && fx(m, 'lastStand') && state.time - (m.lastStandAt || -999) > 60) {
    m.lastStandAt = state.time; m.buffs.aegis = 8; spawnText(m.x, m.y - 40, 'LAST STAND!', '#60a5fa', 14);
  }
}

function update(dt) {
  state.time += dt;
  const player = getPlayer(), gp = pollGamepad(), map = MAPS[state.mapId];
  if (state.potionCd > 0) state.potionCd = Math.max(0, state.potionCd - dt);
  state.playTime += dt;
  if (!devOn('clockFreeze')) state.clock = ((state.clock || 0) + dt) % Atmo.DAY_LEN;
  if (ATMO_MAPS.has(state.mapId)) Atmo.updateWeather(state.mapId, dt, state.clock / Atmo.DAY_LEN);
  for (const k of ['elixir', 'ward']) if (state[k] && state[k].until <= state.playTime) { const b = BUFFS[state[k].id]; state[k] = null; recalcPartyMaxStats(false); if (b) showToast(`⌛ ${b.name} wore off`); }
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
      const speed = 185 * (1 + gearEnch(player, 'speed')) * (devOn() ? dev().speed : 1) * (state.stealth ? Math.min(1, 0.8 + fx(player, 'stealthSpeed')) : 1);
      moveEntity(player, (mx / Math.max(1, mag)) * speed * dt, (my / Math.max(1, mag)) * speed * dt);
      player.animPhase += dt * 6;
    } else player.animPhase += dt * 1.8;
  }

  if (state.playerCast) {
    state.playerCast.timer += dt;
    if (state.playerCast.timer >= state.playerCast.duration) {
      const c = state.playerCast; state.playerCast = null;
      if (c.special === 'hearth') finishHearth();
      else if (c.special === 'shackle') snFree(c.idx);
      else if (c.target && c.target.alive && !c.target.evading) useSkill(player, c.skillIdx, c.target, true);
    }
  }

  const mapEnemies = getMapEnemies();
  const inCombat = mapEnemies.some(e => e.alive && e.inCombat);

  state.party.forEach((m, idx) => {
    for (let i = 0; i < 6; i++) if (m.cooldowns[i] > 0) m.cooldowns[i] = Math.max(0, m.cooldowns[i] - dt);
    if (CLASS_DEFS[m.cls].regen && m.hp > 0) m.res = Math.min(m.maxRes, m.res + CLASS_DEFS[m.cls].regen * dt * (inCombat ? 1 : 2));   // v0.17 Focus / Nerve
    if (m.smokeT > 0) m.smokeT -= dt;
    if (m.buffs.shout > 0) m.buffs.shout -= dt;
    if (m.buffs.aegis > 0) m.buffs.aegis -= dt;
    if (m.buffs.rampage > 0) m.buffs.rampage -= dt;
    if (m.buffs.shield > 0) m.buffs.shield -= dt;
    if (m.buffs.renew > 0) {
      m.buffs.renew -= dt;
      if (Math.floor(m.buffs.renew + dt) !== Math.floor(m.buffs.renew)) healAlly(m, m, getMemberStats(m).maxHp * 0.07 * (m.renewMult || 1), true);
    }

    const nearShrine = state.mapId === 'ironhearth' && dist(m, IH_SHRINE) < IH_SHRINE.r + 22;
    const nearCamp = !inCombat && ((state.mapId === 'whispering_woods' && dist(m, WW_CAMPFIRE) < WW_CAMPFIRE.r + 24) || (state.mapId === 'thornmere' && dist(m, TV_HEARTH) < TV_HEARTH.r + 24) || (state.mapId === 'anvil_reaches' && dist(m, BH_HEARTH) < BH_HEARTH.r + 24));
    if (nearShrine || nearCamp) {
      m.hp = Math.min(m.maxHp, m.hp + m.maxHp * 0.55 * dt);
      if (CLASS_DEFS[m.cls].resName === 'Mana') m.res = Math.min(m.maxRes, m.res + 45 * dt * (1 + fx(m, 'manaRegenPct')));
    } else if (!inCombat && m.hp > 0) {
      m.hp = Math.min(m.maxHp, m.hp + m.maxHp * 0.08 * dt);
      if (CLASS_DEFS[m.cls].resName === 'Mana') m.res = Math.min(m.maxRes, m.res + 14 * dt * (1 + fx(m, 'manaRegenPct')));
      else if (!CLASS_DEFS[m.cls].regen) m.res = Math.max(0, m.res - 6 * dt);
    } else if (CLASS_DEFS[m.cls].resName === 'Mana') {
      m.res = Math.min(m.maxRes, m.res + 4.5 * dt * (1 + fx(m, 'manaRegenPct')));
    }

    if (m.id === state.controlledId && m.hp > 0) {
      m.autoTimer -= dt;
      const t = getTargetEnemy();
      // v0.15.1: Auto ON + a target you selected (tap or Tab) = swing as soon as you're in range, neutral or not.
      // (A mob another adventurer has tagged is left alone unless you opened on it with a skill.)
      const swing = t && state.autoAttack && !state.stealth && (state.engagedId === t.id || !t.wfTag);
      if (swing && !t.evading && !state.playerCast && m.autoTimer <= 0 && dist(m, t) <= CLASS_DEFS[m.cls].range + 16) {
        state.engagedId = t.id; state.stance = 'ENGAGE';
        m.autoTimer = 1.25;
        autoHit(m, t, 0.72, 0.78, m.cls === 'vanguard' ? 1.5 : 1.0, '#e2e8f0');
      }
    } else if (m.hp > 0) updateCompanionAI(m, idx, dt);
  });

  if (inCombat && state.kits > 0 && !state.kitUsed && state.party.some(m => m.hp > 0)) {
    const down = state.party.find(m => m.hp <= 0);
    if (down) { state.kitUsed = true; state.kits--; down.hp = Math.round(down.maxHp * 0.3); spawnText(down.x, down.y - 40, `🩹 FIELD KIT: ${down.name} is back up`, '#86efac', 14); healFx(down, true); Sfx.play('rez'); saveGame(false); }
  }
  if (!inCombat) state.kitUsed = false;
  if (devOn('god')) { state.potionCd = 0; state.party.forEach(m => { if (m.hp > 0) { m.hp = m.maxHp; m.res = m.maxRes; } if (m.id === 'main') m.cooldowns.fill(0); }); }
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
      spawnText(dead.x, dead.y - 36, `RESURRECTED by ${healer.name}`, '#fef08a', 13); levelBeam(dead, true); Sfx.play('rez');
    } else if (!healer && state.oocTimer > 4) {
      if (player.hp <= 0) partyWipe('💀 You died');
      else state.party.forEach(m => { if (m.hp <= 0) { m.hp = Math.round(m.maxHp * 0.25); spawnText(m.x, m.y - 30, `${m.name} gets back up`, '#cbd5e1', 12); } });
    }
  }

  tickStealth(); updatePets(dt, inCombat); snTick(dt);
  mapEnemies.forEach(e => updateEnemy(e, dt));
  updateWayfarers(dt); tickSwings(dt);
  state.wfCheckT = (state.wfCheckT || 0) - dt; if (state.wfCheckT <= 0) { state.wfCheckT = 1; checkWayfarerParty(); }
  state.party.forEach(m => { if (m.say && m.say.until < state.time) m.say = null; });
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
      impactFx(pr);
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
    } else { pr.dx = dx / d; pr.dy = dy / d; pr.x += pr.dx * pr.speed * dt; pr.y += pr.dy * pr.speed * dt; }
  }

  for (let i = state.telegraphs.length - 1; i >= 0; i--) {
    const tg = state.telegraphs[i]; tg.timer += dt;
    if (tg.timer >= tg.duration) { state.telegraphs.splice(i, 1); resolveTelegraph(tg); }
  }

  for (let i = state.floatingTexts.length - 1; i >= 0; i--) {
    state.floatingTexts[i].y -= 28 * dt; state.floatingTexts[i].life -= dt;
    if (state.floatingTexts[i].life <= 0) state.floatingTexts.splice(i, 1);
  }
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const pt = state.particles[i]; pt.vy += (pt.grav || 0) * dt; if (pt.drag) { pt.vx *= 1 - pt.drag * dt; pt.vy *= 1 - pt.drag * dt; }
    pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.life -= dt;
    if (pt.life <= 0) state.particles.splice(i, 1);
  }
  updateFx(dt);
  // projectile trails
  for (const pr of state.projectiles) {
    if (reducedFx() && (state.time * 60 | 0) % 2) continue;
    if (pr.kind === 'fire') burst(pr.x, pr.y, Math.random() < 0.5 ? '#fb923c' : '#fde047', 2, { speed: 30, life: 0.35, size: 3, vy: -20 });
    else if (pr.kind === 'arcane') burst(pr.x, pr.y, '#e9d5ff', 1, { speed: 25, life: 0.3, size: 2.5 });
    else if (pr.kind === 'holy') burst(pr.x, pr.y, '#fef08a', 1, { speed: 20, life: 0.25, size: 2.5 });
  }

  const targetCamX = camAxis(player.x, map.w, canvas.width), targetCamY = camAxis(player.y, map.h, canvas.height);
  state.camera.x += (targetCamX - state.camera.x) * Math.min(1, dt * 8);
  state.camera.y += (targetCamY - state.camera.y) * Math.min(1, dt * 8);

  checkSubzoneBanner();
  checkInteractables();
  hudAcc += dt; if (hudAcc >= 0.05) { hudAcc = 0; updateHUD(); }
}

const FORMATION = [[0, 0], [-46, 28], [46, 28], [-34, -32], [34, -32]];
// a hire spots an enemy cast a beat after it starts (0.4–1s; a boss's big cast can take them up to ~1.8s), like a person would
function canKick(m, t) {
  if (!t || !t.cast) return false;
  const r = t.cast.react || (t.cast.react = {}); if (r[m.id] == null) r[m.id] = t.tier === 'boss' ? 0.5 + Math.random() * 1.3 : 0.4 + Math.random() * 0.6;
  return t.cast.timer >= r[m.id];
}
function updateCompanionAI(m, idx, dt) {
  const player = getPlayer(), def = CLASS_DEFS[m.cls], [ox, oy] = FORMATION[idx] || [0, 44];
  // v0.17: while you sneak in Shadow your hires wait where they stood (and catch up if you get far away); a fight breaks it
  if (state.stealth && !state.stealth.combat && !m.hold && !partyFighting()) m.hold = { x: m.x, y: m.y };
  if (m.hold) {
    if (!state.stealth || partyFighting()) m.hold = null;
    else {
      if (dist(player, m.hold) > 15 * TILE) m.hold = { x: player.x + ox, y: player.y + oy };
      const d = Math.hypot(m.hold.x - m.x, m.hold.y - m.y);
      if (d > 14) { cMove(m, (m.hold.x - m.x) / d * 175 * dt, (m.hold.y - m.y) / d * 175 * dt, dt); m.animPhase += dt * 5; } else m.animPhase += dt * 1.8;
      return;
    }
  }
  if (dist(m, player) > 560) { m.x = player.x + ox; m.y = player.y + oy; } // never lose a companion behind a building
  const dv = state.telegraphs.length ? dodgeVec(m) : null;
  if (state.stance === 'REGROUP' && !state.party.some(q => q.hp > 0 && state.time - (q.hurtAt || -9) < 1.5)) {
    if (dv) { dodgeMove(m, dv, dt); return; }
    const fx = player.x + ox * 0.9, fy = player.y + oy * 0.8, d = Math.hypot(fx - m.x, fy - m.y);
    if (d > 14) { cMove(m, ((fx - m.x) / d) * 205 * dt, ((fy - m.y) / d) * 205 * dt, dt); m.animPhase += dt * 6; }
    else m.animPhase += dt * 1.8;
    return;
  }

  // Only assist against enemies already in combat (prevents AI from pulling neutral Yellow mobs!)
  let target = getTargetEnemy();
  if (!target || !target.inCombat || target.evading) target = getMapEnemies().find(e => e.alive && e.inCombat && !e.evading && dist(player, e) < 420) || null;
  // damage dealers peel onto a boss's adds (draw-cells crawling to Prest, techs mending Ivet); the tank stays put
  if (m.cls !== 'vanguard' && target && target.tier === 'boss') { const add = getMapEnemies().find(e => e.alive && e.add && e.boss === target.id && dist(m, e) < 460); if (add) target = add; }
  // staggered openers: each hire waits a beat before using abilities on a new fight (they don't all fire at once)
  if (target && !m._engaged) { m._engaged = true; m.openDelay = 0.6 + idx * 0.45 + Math.random() * 0.8; }
  if (!target) m._engaged = false;
  if (m.openDelay > 0) m.openDelay -= dt;
  const holdSkills = m.openDelay > 0 && !(m.cls === 'mender' && getHealTarget(m) && getHealTarget(m).hp / getHealTarget(m).maxHp < 0.5);
  if (holdSkills) { if (dv) dodgeMove(m, dv, dt); else companionMove(m, target, def, dt, player, ox, oy); return; }

  if (m.cls === 'mender') {
    const lowest = getHealTarget(m);
    if (lowest && lowest.hp / lowest.maxHp < 0.65) {
      if (m.cooldowns[5] <= 0 && lowest.hp / lowest.maxHp < 0.35) useSkill(m, 5);
      else if (m.cooldowns[3] <= 0 && state.party.filter(p => p.hp > 0 && p.hp / p.maxHp < 0.6).length >= 3) useSkill(m, 3);
      else if (m.cooldowns[0] <= 0) useSkill(m, 0);
      else if (m.cooldowns[1] <= 0 && lowest.buffs.renew <= 0) useSkill(m, 1);
    }
    if (target && state.aiOptions.autoInterrupt && canKick(m, target) && m.cooldowns[4] <= 0 && dist(m, target) <= def.range) useSkill(m, 4, target);
    if (target && state.aiOptions.aggressiveDps && lowest && lowest.hp / lowest.maxHp > 0.75 && dist(m, target) <= def.range && m.cooldowns[2] <= 0) useSkill(m, 2, target);
  } else if (m.cls === 'vanguard' && target) {
    if (m.hp / m.maxHp < 0.42 && m.cooldowns[5] <= 0) useSkill(m, 5);
    if (state.aiOptions.autoTaunt && m.cooldowns[3] <= 0) {
      // a hired tank peels anything that is hitting a non-tank
      const loose = getMapEnemies().find(e => { if (!e.alive || !e.inCombat || e.evading || dist(m, e) > 185) return false; const t = getTopThreatMember(e); return t && t.cls !== 'vanguard' && !(t.isPet && t.kind === 'hound'); });
      if (loose) useSkill(m, 3, loose);
    }
    if (state.aiOptions.autoInterrupt && canKick(m, target) && dist(m, target) < 80 && m.cooldowns[4] <= 0) useSkill(m, 4, target);
    if (dist(m, target) <= def.range + 15) {
      if (m.cooldowns[0] <= 0) useSkill(m, 0, target);
      else if (m.cooldowns[1] <= 0 && m.res >= 20) useSkill(m, 1, target);
      else if (m.cooldowns[2] <= 0 && m.res >= 15) useSkill(m, 2);
    }
  } else if (m.cls === 'arcanist' && target) {
    if (state.aiOptions.autoInterrupt && canKick(m, target) && m.cooldowns[4] <= 0 && dist(m, target) <= 250) useSkill(m, 4, target);
    else if (dist(m, target) <= def.range) {
      if (m.hp / m.maxHp < 0.5 && m.cooldowns[3] <= 0) useSkill(m, 3);
      else if (m.cooldowns[5] <= 0 && target.tier !== 'normal') useSkill(m, 5, target);
      else if (m.cooldowns[2] <= 0) useSkill(m, 2, target);
      else if (m.cooldowns[0] <= 0) useSkill(m, 0, target, true);
    }
  } else if (m.cls === 'ranger' && target) {
    const d = dist(m, target), top = getTopThreatMember(target);
    if (state.aiOptions.autoInterrupt && canKick(m, target) && m.cooldowns[4] <= 0 && d <= 250) useSkill(m, 4, target);
    else if (m.cooldowns[2] <= 0 && m.pet && m.pet.hp > 0 && d <= 260) useSkill(m, 2, target);
    else if (top === m && d < 90 && m.cooldowns[3] <= 0) useSkill(m, 3, target);
    else if (d <= 74 && m.cooldowns[1] <= 0) useSkill(m, 1, target);
    else if (d <= 250) {
      const pack = getMapEnemies().filter(e => e.alive && e.inCombat && !e.evading && dist(e, target) < 115).length;
      if (m.cooldowns[5] <= 0 && (target.tier !== 'normal' || pack >= 3)) useSkill(m, 5, target);
      else if (m.cooldowns[0] <= 0) useSkill(m, 0, target);
    }
  } else if (m.cls === 'con' && target) {
    const d = dist(m, target), top = getTopThreatMember(target);
    const pack = getMapEnemies().filter(e => e.alive && e.inCombat && !e.evading && dist(e, m) < 95).length;
    if (top === m && m.cooldowns[3] <= 0 && (target.tier !== 'normal' || m.hp / m.maxHp < 0.7)) useSkill(m, 3);
    else if (state.aiOptions.autoInterrupt && canKick(m, target) && m.cooldowns[4] <= 0 && d <= 80) useSkill(m, 4, target);
    else if (d <= 74) {
      if (m.cooldowns[2] <= 0 && top !== m && m._ambushed !== target.id) { if (useSkill(m, 2, target)) m._ambushed = target.id; }   // a hired Con opens with Ambush once per foe
      else if (m.cooldowns[5] <= 0 && (pack >= 2 || target.tier !== 'normal')) useSkill(m, 5);
      else if (m.cooldowns[0] <= 0) useSkill(m, 0, target);
    }
  }

  if (dv) { dodgeMove(m, dv, dt); m.autoTimer -= dt; } else companionMove(m, target, def, dt, player, ox, oy);
}
// a companion pushing into a wall corner for over a second (dungeon corridors) catches up to you
function cMove(m, dx, dy, dt) {
  const x0 = m.x, y0 = m.y; moveEntity(m, dx, dy);
  if (Math.abs(m.x - x0) + Math.abs(m.y - y0) < 0.01) { m._stuck = (m._stuck || 0) + dt; if (m._stuck > 1.2) { const p = getPlayer(); m.x = p.x; m.y = p.y + 8; m._stuck = 0; } }
  else m._stuck = 0;
}
function companionMove(m, target, def, dt, player, ox, oy) {
  if (target) {
    const d = dist(m, target);
    // v0.17: a Con slips round behind whatever the target is fighting
    const top = m.cls === 'con' ? getTopThreatMember(target) : null;
    if (top && top !== m && d < 170) {
      let bx = target.x - top.x, by = target.y - top.y; const L = Math.hypot(bx, by) || 1;
      const gx = target.x + bx / L * 30, gy = target.y + by / L * 30, gd = Math.hypot(gx - m.x, gy - m.y);
      if (gd > 10) { cMove(m, (gx - m.x) / gd * 170 * dt, (gy - m.y) / gd * 170 * dt, dt); m.animPhase += dt * 5.5; } else m.animPhase += dt * 1.8;
    }
    else if (d > def.range - 15) { cMove(m, ((target.x - m.x) / d) * 165 * dt, ((target.y - m.y) / d) * 165 * dt, dt); m.animPhase += dt * 5.5; }
    else m.animPhase += dt * 1.8;
    m.autoTimer -= dt;
    if (m.autoTimer <= 0 && d <= def.range + 14) {
      m.autoTimer = 1.35;
      autoHit(m, target, 0.65, 0.72, m.cls === 'vanguard' ? 1.8 : 1.0, '#cbd5e1');
    }
  } else {
    const fx = player.x + ox, fy = player.y + oy, d = Math.hypot(fx - m.x, fy - m.y);
    if (d > 20) { cMove(m, ((fx - m.x) / d) * 175 * dt, ((fy - m.y) / d) * 175 * dt, dt); m.animPhase += dt * 5; }
    else m.animPhase += dt * 1.8;
  }
}

// ==================== MILLWARD DEPOT: telegraphs, bosses & the run (v0.12) ====================
// Telegraphs: red ground that fills up, then hits whoever is still standing in it.
// shape 'circle' {x,y,radius} · 'cone' {x,y,ang,arc,radius} · 'line' {x,y,x2,y2,width}. silent = visual only.
function tgPush(o) { o.timer = 0; o.shape = o.shape || 'circle'; state.telegraphs.push(o); Sfx.play('telegraph'); return o; }
function tgHits(tg, m) {
  if (tg.shape === 'cone') {
    const dx = m.x - tg.x, dy = m.y - tg.y, d = Math.hypot(dx, dy);
    if (d > tg.radius + 8) return false; if (d < 20) return true;
    let a = Math.atan2(dy, dx) - tg.ang; a = Math.atan2(Math.sin(a), Math.cos(a)); return Math.abs(a) <= tg.arc / 2 + 0.06;
  }
  if (tg.shape === 'line') {
    const lx = tg.x2 - tg.x, ly = tg.y2 - tg.y, L = Math.hypot(lx, ly) || 1, ux = lx / L, uy = ly / L, px = m.x - tg.x, py = m.y - tg.y, t = px * ux + py * uy;
    return t >= -16 && t <= L + 16 && Math.abs(px * uy - py * ux) <= tg.width / 2 + 8;
  }
  return Math.hypot(m.x - tg.x, m.y - tg.y) <= tg.radius;
}
function resolveTelegraph(tg) {
  if (tg.onHit) { tg.onHit(tg); return; }
  if (tg.silent) return;
  if (tg.shape === 'cone') { for (let i = 0; i < 18; i++) { const a = tg.ang + (Math.random() - 0.5) * tg.arc, r = Math.random() * tg.radius; burst(tg.x + Math.cos(a) * r, tg.y + Math.sin(a) * r, '#e2e8f0', 1, { speed: 50, life: 0.7, size: 5, glow: false, vy: -30 }); } Sfx.play('steam'); }
  else spawnParticles(tg.x, tg.y, '#ef4444', 24);
  const log = state.tgLog || (state.tgLog = {});
  state.party.forEach(m => { if (m.hp > 0 && tgHits(tg, m)) { damagePartyMember(m, tg.damage * (m.id === 'main' && buffOn('warding') ? 0.75 : 1)); log[m.id === 'main' ? 'main' : 'hires'] = (log[m.id === 'main' ? 'main' : 'hires'] || 0) + 1; } });
}
function drawTelegraph(tg) {
  const pct = Math.min(1, tg.timer / tg.duration), late = tg.duration - tg.timer < 0.3, edge = late && (state.time * 20 | 0) % 2 ? '#fecaca' : '#ef4444';
  ctx.lineWidth = 3; ctx.strokeStyle = edge;
  if (tg.shape === 'cone') {
    const a0 = tg.ang - tg.arc / 2, a1 = tg.ang + tg.arc / 2;
    ctx.fillStyle = 'rgba(239, 68, 68, 0.16)'; ctx.beginPath(); ctx.moveTo(tg.x, tg.y); ctx.arc(tg.x, tg.y, tg.radius, a0, a1); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(239, 68, 68, 0.38)'; ctx.beginPath(); ctx.moveTo(tg.x, tg.y); ctx.arc(tg.x, tg.y, Math.max(1, tg.radius * pct), a0, a1); ctx.closePath(); ctx.fill();
  } else if (tg.shape === 'line') {
    const L = Math.hypot(tg.x2 - tg.x, tg.y2 - tg.y), w = tg.width;
    ctx.save(); ctx.translate(tg.x, tg.y); ctx.rotate(Math.atan2(tg.y2 - tg.y, tg.x2 - tg.x));
    ctx.fillStyle = 'rgba(239, 68, 68, 0.16)'; ctx.fillRect(0, -w / 2, L, w); ctx.strokeRect(0, -w / 2, L, w);
    ctx.fillStyle = 'rgba(239, 68, 68, 0.38)'; ctx.fillRect(0, -w / 2, L * pct, w);
    ctx.fillStyle = 'rgba(254, 202, 202, 0.7)'; for (let x = 24; x < L - 10; x += 46) { ctx.beginPath(); ctx.moveTo(x, -10); ctx.lineTo(x + 14, 0); ctx.lineTo(x, 10); ctx.closePath(); ctx.fill(); }
    ctx.restore();
  } else {
    ctx.fillStyle = 'rgba(239, 68, 68, 0.18)'; ctx.beginPath(); ctx.arc(tg.x, tg.y, tg.radius, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(239, 68, 68, 0.42)'; ctx.beginPath(); ctx.arc(tg.x, tg.y, tg.radius * pct, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(tg.x, tg.y, tg.radius, 0, Math.PI * 2); ctx.stroke();
  }
}
// Hires see red ground after a short beat (they aren't psychic) and step out of it. Healers keep casting while they move.
function dodgeVec(m) {
  for (const tg of state.telegraphs) {
    if (tg.duration - tg.timer < 0.08 || !tgHits(tg, m)) continue;
    const seen = tg.seen || (tg.seen = {});
    if (seen[m.id] == null) seen[m.id] = tg.timer + 0.22 + Math.random() * 0.3;
    if (tg.timer < seen[m.id]) continue;
    let vx, vy;
    if (tg.shape === 'line') {
      const lx = tg.x2 - tg.x, ly = tg.y2 - tg.y, L = Math.hypot(lx, ly) || 1, ux = lx / L, uy = ly / L, side = ((m.x - tg.x) * uy - (m.y - tg.y) * ux) >= 0 ? 1 : -1;
      vx = uy * side; vy = -ux * side;
    } else if (tg.shape === 'cone') {
      const a = Math.atan2(m.y - tg.y, m.x - tg.x), da = Math.atan2(Math.sin(a - tg.ang), Math.cos(a - tg.ang)), side = da >= 0 ? 1 : -1;
      vx = Math.cos(tg.ang + side * Math.PI / 2); vy = Math.sin(tg.ang + side * Math.PI / 2);
    } else {
      const dx = m.x - tg.x, dy = m.y - tg.y, d = Math.hypot(dx, dy);
      if (d < 4) { const a = (m.id.length * 1.7) % (Math.PI * 2); vx = Math.cos(a); vy = Math.sin(a); } else { vx = dx / d; vy = dy / d; }
    }
    return { x: vx, y: vy };
  }
  return null;
}
function dodgeMove(m, v, dt) {
  const sp = 215 * dt;
  for (const rot of [0, Math.PI / 2, -Math.PI / 2, Math.PI]) {
    const c = Math.cos(rot), sn = Math.sin(rot), vx = v.x * c - v.y * sn, vy = v.x * sn + v.y * c;
    if (!blockedAt(m.x + vx * sp * 3, m.y + vy * sp * 3)) { moveEntity(m, vx * sp, vy * sp); m.animPhase += dt * 6; return; }
  }
}

// ---- dungeon state (saved): difficulty, who is dead since the last reset, strongbox, clears, purple luck
// v0.16: one shape for every dungeon. Millward's lives in state.depot (as before), the others in state.dungeons[map].
const dgState = map => map === 'millward' ? (state.depot || (state.depot = mdDefaults())) : ((state.dungeons || (state.dungeons = {}))[map] || (state.dungeons[map] = mdDefaults()));
const mdDefaults = (d = {}) => ({ mode: d.mode === 'hard' ? 'hard' : 'normal', dead: d.dead || {}, chest: d.chest || 0,
  clears: { normal: 0, hard: 0, ...(d.clears || {}) }, pity: { normal: 0, hard: 0, ...(d.pity || {}) }, hardOpen: !!d.hardOpen,
  rescued: !!d.rescued, key: !!d.key, box: !!d.box });   // v0.18 Shaft Nine: the rescue is done, the Paymaster's key, the strongbox
const MD_SPAWNS = [   // id, name, kind, sprite, level (Normal; Hard is +4), tile x, tile y
  ['stoker_0', 'Hollowforged Stoker', 'stoker', 'sprite_stoker', 10, 14, 21.6], ['stoker_1', 'Hollowforged Stoker', 'stoker', 'sprite_stoker', 10, 17.6, 27.6],
  ['stoker_2', 'Hollowforged Stoker', 'stoker', 'sprite_stoker', 11, 12.4, 30.6],
  ['rat_0', 'Coal Rat', 'rat', 'sprite_rat', 10, 18.6, 20.2], ['rat_1', 'Coal Rat', 'rat', 'sprite_rat', 10, 20, 24.6], ['rat_2', 'Coal Rat', 'rat', 'sprite_rat', 10, 16, 32],
  ['shed_w0', 'Meridian Line Warden', 'warden', 'sprite_warden', 10, 33, 23.6], ['shed_w1', 'Meridian Line Warden', 'warden', 'sprite_warden', 11, 34, 28.6],
  ['shed_h0', 'Hollowforged Laborer', 'hollow', 'sprite_hollow', 11, 38.4, 20.4],
  ['hall_w0', 'Meridian Line Warden', 'warden', 'sprite_warden', 11, 61.6, 28.6], ['hall_t0', 'Meridian Cell Tech', 'celltech', 'sprite_celltech', 11, 63.6, 31.2],
  ['hall_w1', 'Meridian Line Warden', 'warden', 'sprite_warden', 11, 78, 28.6], ['hall_t1', 'Meridian Cell Tech', 'celltech', 'sprite_celltech', 11, 76, 31.2],
  ['bay_h0', 'Hollowforged Laborer', 'hollow', 'sprite_hollow', 11, 66, 44.2], ['bay_t0', 'Meridian Cell Tech', 'celltech', 'sprite_celltech', 11, 73.6, 44.6],
  ['ch_w0', 'Meridian Line Warden', 'warden', 'sprite_warden', 11, 91.6, 30], ['ch_w1', 'Meridian Line Warden', 'warden', 'sprite_warden', 12, 93.6, 34]
];
const MD_BOSSES = [['oldnine', 'Old Nine', 11, 45, 25, 4.1], ['ivet', 'Cell-Matron Ivet', 11, 70, 22.4, 4.2], ['prest', 'Chief Engineer Prest', 12, 102.5, 22, 5.8]];   // last = HP vs a normal boss
let mdAddSeq = 0, mdSoloWarnAt = -99;
// Spawns a dungeon from its definition (DUNGEON_DEFS): trash, then bosses; Hard adds levels, health and damage. Anything
// killed since the last reset stays dead.
function spawnDungeon(map) {
  const D = DUNGEON_DEFS[map], d = dgState(map), hard = d.mode === 'hard', up = hard ? D.up : 0;
  state.enemies = state.enemies.filter(e => e.map !== map);
  D.spawns.forEach(([id, name, kind, sprite, lv, x, y]) => {
    const e = makeEnemy(D.prefix + id, map, name, kind, sprite, lv + up, x, y, 'normal', 'hostile');
    if (D.tune) D.tune(e, kind);
    if (hard) { e.maxHp = e.hp = Math.round(e.maxHp * 1.15); e.damage = Math.round(e.damage * 1.12); }
    e.hard = hard; e.respawnTimer = Infinity; state.enemies.push(e);
  });
  D.bosses.forEach(([kind, name, lv, x, y, hpk, id, script]) => {
    const e = makeEnemy(id || D.prefix + kind, map, name, kind, 'sprite_' + kind, lv + up, x, y, 'boss', 'hostile');
    e.maxHp = e.hp = Math.round(e.maxHp * hpk * (hard ? 1.3 : 1)); e.leash = 20 * TILE; e.hard = hard;
    if (D.tune && map === 'shaft_nine') D.tune(e, kind);
    if (script !== null) e.script = script || kind;
    if (D.abil && D.abil[kind]) e.abilMul = D.abil[kind];
    if (hard) e.damage = Math.round(e.damage * 1.22);
    e.respawnTimer = Infinity; if (e.script) mdBossReset(e); state.enemies.push(e);
  });
  state.enemies.forEach(e => { if (e.map === map && d.dead[e.id]) { e.alive = false; e.hp = 0; e.respawnTimer = Infinity; } });
  indexEnemies();
}
function spawnDepot() { spawnDungeon('millward'); }
const dgFresh = map => Object.keys(dgState(map).dead).length === 0;
const mdFresh = () => dgFresh('millward');
function mdRoomOf(x, y) { for (const k in MD.rooms) { const r = MD.rooms[k]; if (x >= r.x1 * TILE && x <= r.x2 * TILE && y >= r.y1 * TILE && y <= r.y2 * TILE) return r; } return null; }
// walls everywhere except the rooms and halls of a layout; solid blocks inside rooms; doors bar while their boss fights
function dgWalkable(map, x, y) {
  const L = LAYOUTS[map], fy = y + 14; let ok = false;
  for (const r of L.walk) if (x > r.x1 * TILE + 10 && x < r.x2 * TILE - 10 && fy > r.y1 * TILE + 4 && fy < r.y2 * TILE - 2) { ok = true; break; }
  if (!ok) return false;
  if (L.blocks) for (const b of L.blocks) if (x > b.x1 * TILE - 8 && x < b.x2 * TILE + 8 && fy > b.y1 * TILE && fy < b.y2 * TILE + 4) return false;
  return true;
}
const mdWalkable = (x, y) => dgWalkable('millward', x, y);
const mdDoorShut = dr => { if (dr.gate) return dr.gate(); const b = enemyById[dr.boss]; return !!(b && b.alive && b.inCombat && !b.evading); };
function dgBlocked(map, x, y) {
  if (!dgWalkable(map, x, y)) return true;
  const L = LAYOUTS[map], fy = y + 14;
  if (L.doors) for (const dr of L.doors) if (x > dr.x1 * TILE - 6 && x < dr.x2 * TILE + 6 && fy > dr.y1 * TILE && fy < dr.y2 * TILE && mdDoorShut(dr)) return true;
  return false;
}
const mdBlocked = (x, y) => dgBlocked('millward', x, y);
function mdClearAdds(boss) {
  const before = state.enemies.length;
  state.enemies = state.enemies.filter(e => !(e.add && (!boss || e.boss === boss.id)));
  if (state.enemies.length !== before) indexEnemies();
}
function mdBossReset(e) {
  e.act = null; e.cast = null; e.ph = 1; e.phase2 = false;
  if (e.script === 'oldnine') { e.t1 = 6; e.t2 = 12; }
  else if (e.script === 'ivet') { e.t1 = 9; e.t2 = 5; }
  else if (e.script === 'krell') { e.t1 = 6; }
  else if (e.script === 'hagan') { e.t1 = 7; e.t2 = 4; e.t3 = 2; }
  else if (e.script === 'auger') { e.t1 = 5; e.t2 = 9; e.t3 = 12; }
  else if (e.script === 'aurel') { e.t1 = 7; e.t2 = 4; e.t3 = 16; e.ward = 0; e.wardUp = false; e.dormant = !dgState('shaft_nine').dead.sn_auger; }
  else { e.t1 = 6; e.t3 = 2.5; e.t4 = 18; }
  if (state.telegraphs) state.telegraphs = state.telegraphs.filter(t => t.owner !== e.id);
  if (enemyById[e.id] === e) mdClearAdds(e);
}
// leaving, wiping or hearthing out: every fight in the depot stands down (cleared rooms stay cleared)
function mdStandDown() { dgStandDown('millward'); }
function dgStandDown(map) {
  if (map === 'shaft_nine') snCancelEvent();
  for (const e of (enemiesByMap[map] || [])) {
    if (!e.alive) continue;
    e.inCombat = false; e.evading = false; e.threat = {}; e.cast = null; e.x = e.homeX; e.y = e.homeY;
    if (e._scaled) { e.maxHp = Math.round(e.maxHp / e._scaled); e._scaled = 0; }
    e.hp = e.maxHp; if (e.script) mdBossReset(e);
  }
  mdClearAdds();
}
const partyAlive = () => state.party.filter(m => m.hp > 0);
const yell = (e, text, color = '#fca5a5') => spawnText(e.x, e.y - 60, text, color, 15);
function mdClampToRoom(e, x, y, pad = 40) {
  const r = mdRoomOf(e.homeX, e.homeY); if (!r) return { x, y };
  return { x: Math.max(r.x1 * TILE + pad, Math.min(r.x2 * TILE - pad, x)), y: Math.max(r.y1 * TILE + pad, Math.min(r.y2 * TILE - pad, y)) };
}
function mdSpawnAdds(boss, kind, n) {
  const alive = partyAlive();
  for (let i = 0; i < n; i++) {
    let x, y;
    if (kind === 'drawcell') { x = MD.rig.x + (i % 2 ? 1 : -1) * (100 + Math.random() * 50); y = MD.rig.y + 34 + Math.random() * 24; }
    else { const r = MD.racks[(i * 3 + 1) % MD.racks.length]; x = r[0] * TILE; y = (r[1] + 1.4) * TILE; }
    const e = makeEnemy('md_add_' + (++mdAddSeq), 'millward', kind === 'drawcell' ? 'Ruptured Draw-Cell' : 'Meridian Cell Tech', kind, 'sprite_' + kind, boss.level - 1, x / TILE, y / TILE, 'normal', 'hostile');
    e.add = true; e.boss = boss.id; e.hard = boss.hard; e.inCombat = true; e.respawnTimer = Infinity; e.specialTimer = 1.5;
    if (kind === 'drawcell') { e.maxHp = e.hp = Math.round(e.maxHp * 0.5); e.damage = 0; }
    if (alive.length) e.threat[rnd(alive).id] = 5;
    state.enemies.push(e); burst(x, y, '#59e6ff', 14, { speed: 150 }); ring(x, y + 8, '#59e6ff', 6, 46, 0.4, 3);
  }
  indexEnemies();
}

// Grimfang's Den: a dead trapper's cache in a side passage, restocked each time Grimfang comes back
function denStash() {
  if (state.denStash) return; state.denStash = true; Sfx.play('loot');
  const g = earnGold(12 + Math.floor(Math.random() * 14)); state.potions += 1; let note = `+${g.got}g, +1 potion`;
  if (Math.random() < 0.45) { const it = generateLoot(Math.max(4, Math.min(6, state.level)), Math.random() < 0.25 ? 'rare' : 'uncommon'); if (lootDrop(it, GD.stash.x, GD.stash.y)) note += ` · ${it.name}`; }
  burst(GD.stash.x, GD.stash.y - 10, '#fbbf24', 14, { speed: 120 });
  showToast(`🎒 Trapper’s cache: ${note}. It fills up again whenever Grimfang returns.`); saveGame(false);
}
function shSpawnDiggers(boss, n) {
  const alive = partyAlive();
  for (let i = 0; i < n; i++) {
    const [tx, ty] = SH.addSpots[i % SH.addSpots.length];
    const e = makeEnemy('sh_add_' + (++mdAddSeq), 'slagborn_hollow', 'Slagborn Digger', 'digger', 'sprite_slagdigger', boss.level - 1, tx, ty, 'normal', 'hostile');
    e.add = true; e.boss = boss.id; e.hard = boss.hard; e.inCombat = true; e.respawnTimer = Infinity;
    if (alive.length) e.threat[rnd(alive).id] = 5;
    state.enemies.push(e); burst(e.x, e.y, '#a8a29e', 14, { speed: 140, glow: false }); shake(2, 0.15);
  }
  indexEnemies();
}

// ---- boss scripts: return true when the boss is busy (winding up, charging, channelling) this frame
const BOSS_AI = {
  // v0.16 Shift-Boss Krell (Slagborn Hollow mini-boss): brings the roof down on everyone, calls his diggers at half health
  krell(e, dt, target) {
    const H = e.hard;
    e.t1 -= dt;
    if (e.t1 <= 0) {
      e.t1 = H ? 8 : 11;   // v0.18.2: was 7 / 9, and x1.7 damage
      yell(e, rnd(['BRING IT DOWN!', 'Pull the props!', 'Mind your heads!']), '#fdba74'); shake(3, 0.2);
      partyAlive().forEach(m => tgPush({ x: m.x, y: m.y + 8, radius: 56, duration: H ? 1.5 : 1.75, damage: e.damage * 1.3, owner: e.id }));
      showTip('telegraph');
    }
    if (!e.phase2 && e.hp / e.maxHp < 0.5) { e.phase2 = true; yell(e, 'Diggers! Get in here!', '#fdba74'); Sfx.play('boss_phase'); shSpawnDiggers(e, H ? 2 : 1); }
    return false;
  },
  // ---- v0.18 Shaft Nine
  hagan(e, dt, target) {   // Rope-Boss Hagan: hooks the furthest of you in, lashes the rope across the ledge, then drops the supply crates
    const H = e.hard;
    if (e.act) { e.act.t += dt; if (e.act.t >= e.act.dur) e.act = null; return true; }
    if (!e.phase2 && e.hp / e.maxHp < 0.5) { e.phase2 = true; e.t3 = 1.2; yell(e, 'Cut the rope! Let it ALL come down!', '#fdba74'); Sfx.play('boss_phase'); }
    e.t1 -= dt; e.t2 -= dt;
    if (e.phase2) {
      e.t3 -= dt;
      if (e.t3 <= 0) {
        e.t3 = H ? 5 : 6; const n = H ? 5 : 4, R = SN.rooms.ledge;
        for (let i = 0; i < n; i++) { const m = partyAlive()[i % Math.max(1, partyAlive().length)], far = i >= partyAlive().length;
          const x = far ? (R.x1 + 2 + Math.random() * (R.x2 - R.x1 - 4)) * TILE : m.x, y = far ? (R.y1 + 2 + Math.random() * (R.y2 - R.y1 - 4)) * TILE : m.y + 8;
          tgPush({ x, y, radius: 62, duration: 1.8 + i * 0.08, damage: e.damage * 1.8, owner: e.id }); }
        spawnText(SN.ropeAt[0] * TILE, SN.ropeAt[1] * TILE + 40, 'SUPPLY CRATES FALLING!', '#fdba74', 14);
      }
    }
    if (e.t1 <= 0) {
      e.t1 = H ? 9 : 11;
      const top = getTopThreatMember(e), v = partyAlive().filter(m => m !== top).sort((a, b) => dist(b, e) - dist(a, e))[0];
      if (v && dist(v, e) > 90) {
        addFx({ type: 'line', a: e, b: v, dur: 0.5, color: '#d6b46a' }); yell(e, `Get over HERE, ${v.name.split(' ')[0]}!`, '#fdba74');
        state.delayed.push({ t: 0.45, fn: () => {
          if (!e.alive || v.hp <= 0 || state.mapId !== 'shaft_nine') return;
          const ang = Math.atan2(v.y - e.y, v.x - e.x), nx = e.x + Math.cos(ang) * 46, ny = e.y + Math.sin(ang) * 46;
          if (!blockedAt(nx, ny)) { v.x = nx; v.y = ny; }
          damagePartyMember(v, e.damage * 1.4); spawnText(v.x, v.y - 40, 'HOOKED!', '#fdba74', 14); shake(3, 0.15); Sfx.play('hit_heavy');
        } });
        e.act = { kind: 'hook', t: 0, dur: 0.6 }; return true;
      }
      e.t1 = 3;
    }
    if (e.t2 <= 0) {
      e.t2 = H ? 6.5 : 8; const alive = partyAlive(); if (!alive.length) return false;
      const v = rnd(alive), ang = Math.atan2(v.y - e.y, v.x - e.x), L = 520;
      tgPush({ shape: 'line', x: e.x, y: e.y + 6, x2: e.x + Math.cos(ang) * L, y2: e.y + 6 + Math.sin(ang) * L, width: 60, duration: H ? 1.4 : 1.7, damage: e.damage * 2.0, owner: e.id });
      yell(e, 'ROPE LASH!', '#fdba74'); e.act = { kind: 'lash', t: 0, dur: 0.5 }; return true;
    }
    return false;
  },
  auger(e, dt, target) {   // the Silver Auger: drill lines, cave-ins, and draw-cells crawling in to refuel it
    const H = e.hard;
    if (e.act) { e.act.t += dt; if (e.act.t >= e.act.dur) e.act = null; return true; }
    e.t1 -= dt; e.t2 -= dt; e.t3 -= dt;
    if (e.t1 <= 0) {
      e.t1 = H ? 7.5 : 9;
      const picks = partyAlive().slice().sort(() => Math.random() - 0.5).slice(0, H ? 3 : 2);
      picks.forEach((v, i) => { const ang = Math.atan2(v.y - e.y, v.x - e.x); tgPush({ shape: 'line', x: e.x, y: e.y + 6, x2: e.x + Math.cos(ang) * 560, y2: e.y + 6 + Math.sin(ang) * 560, width: 64, duration: (H ? 1.5 : 1.8) + i * 0.15, damage: e.damage * 2.2, owner: e.id }); });
      spawnText(e.x, e.y - 84, 'THE AUGER BITES!', '#b8d4ff', 15); Sfx.play('steam'); e.act = { kind: 'drill', t: 0, dur: 0.6 }; return true;
    }
    if (e.t2 <= 0) { e.t2 = H ? 10 : 12; partyAlive().forEach(m => tgPush({ x: m.x, y: m.y + 8, radius: 58, duration: H ? 1.5 : 1.75, damage: e.damage * 1.6, owner: e.id })); shake(3, 0.2); spawnText(e.x, e.y - 84, 'CAVE-IN!', '#cbd5e1', 15); }
    if (e.t3 <= 0) { e.t3 = H ? 13 : 16; snSpawnAdds(e, 'drawcell', H ? 3 : 2); spawnText(e.x, e.y - 100, 'DRAW-CELLS! Break them before they feed it!', '#67e8f9', 14); }
    return false;
  },
  aurel(e, dt, target) {   // Factor Aurel: a silver ward to break, a Requiem to interrupt, riflemen on call
    const H = e.hard;
    if (!e.wardUp) { e.wardUp = true; e.ward = Math.round(e.maxHp * 0.2); yell(e, 'Halcyon thanks you for the demonstration.', '#e2e8f0'); }
    if (!e.phase2 && e.hp / e.maxHp < 0.5) { e.phase2 = true; e.ward = Math.round(e.maxHp * 0.2); yell(e, 'Ward. And again: ward.', '#b8d4ff'); Sfx.play('boss_phase'); e.t3 = Math.min(e.t3, 2); }
    if (e.act) { e.act.t += dt; if (e.act.t >= e.act.dur) e.act = null; return true; }
    e.t1 -= dt; e.t2 -= dt; e.t3 -= dt;
    if (e.t1 <= 0) {
      e.t1 = H ? 12 : 14;
      e.cast = { name: 'Silver Requiem', timer: 0, duration: H ? 2.6 : 3.2, type: 'special', onDone: en => {
        state.party.forEach(m => { if (m.hp > 0) damagePartyMember(m, en.damage * (H ? 2.6 : 2.3)); });
        ring(en.x, en.y + 8, '#b8d4ff', 20, 560, 0.7, 6); burst(en.x, en.y - 10, '#e0f2fe', 30, { speed: 260, life: 0.5 }); shake(5, 0.25); Sfx.play('holy_hit'); yell(en, 'REQUIEM.', '#b8d4ff');
      } };
      return true;
    }
    if (e.t2 <= 0) {
      e.t2 = H ? 8 : 10; const alive = partyAlive().slice().sort(() => Math.random() - 0.5).slice(0, H ? 3 : 2);
      alive.forEach((m, i) => tgPush({ x: m.x, y: m.y + 8, radius: 60, duration: 1.7 + i * 0.1, damage: e.damage * 1.7, owner: e.id }));
      spawnText(e.x, e.y - 60, 'SILVER SHARDS', '#b8d4ff', 13); e.act = { kind: 'shards', t: 0, dur: 0.5 }; return true;
    }
    if (e.t3 <= 0) { e.t3 = H ? 18 : 22; snSpawnAdds(e, 'rifleman', 2); yell(e, 'Riflemen. The ones still standing.', '#e2e8f0'); }
    return false;
  },
  oldnine(e, dt, target) {
    const H = e.hard, a = e.act;
    if (a) {
      a.t += dt;
      if (a.kind === 'ramWind') { if (a.t >= a.dur) { e.act = { kind: 'ram', t: 0, x2: a.x2, y2: a.y2, hit: {} }; Sfx.play('hit_heavy'); } return true; }
      if (a.kind === 'ram') {
        const dx = a.x2 - e.x, dy = a.y2 - e.y, d = Math.hypot(dx, dy), sp = 660 * dt;
        if (d <= sp || a.t > 1.6) { e.x = a.x2; e.y = a.y2; e.act = { kind: 'rest', t: 0, dur: H ? 0.7 : 1.1 }; burst(e.x, e.y + 12, '#a8a29e', 18, { speed: 130, glow: false, life: 0.6 }); shake(4, 0.18); Sfx.play('hit_heavy'); }
        else { e.x += dx / d * sp; e.y += dy / d * sp; e.facing = dx > 0 ? 1 : -1; if (Math.random() < 0.7) burst(e.x - dx / d * 20, e.y + 16, '#78716c', 2, { speed: 50, glow: false, life: 0.45 }); }
        for (const m of state.party) if (m.hp > 0 && !a.hit[m.id] && dist(m, e) < 46) { a.hit[m.id] = 1; damagePartyMember(m, e.damage * (H ? 2.8 : 2.5)); spawnText(m.x, m.y - 42, 'RAMMED!', '#f87171', 13); }
        return true;
      }
      if (a.t >= a.dur) e.act = null;
      return true;
    }
    const low = e.hp / e.maxHp < 0.5;
    if (low && !e.phase2) { e.phase2 = true; yell(e, 'BOILER OVERPRESSURE!', '#fb923c'); Sfx.play('boss_phase'); burst(e.x, e.y - 30, '#e2e8f0', 20, { speed: 90, glow: false, vy: -40, life: 0.9, size: 5 }); }
    e.t1 -= dt; e.t2 -= dt;
    if (e.t1 <= 0) {
      e.t1 = (low ? 6.5 : 9) * (H ? 0.82 : 1);
      const ang = Math.atan2(target.y - e.y, target.x - e.x), dur = H ? 1.25 : 1.5;
      const cone = an => tgPush({ shape: 'cone', x: e.x, y: e.y + 6, ang: an, arc: H ? 1.5 : 1.2, radius: 215, duration: dur, damage: e.damage * (H ? 2.3 : 2.1), owner: e.id });
      cone(ang); if (low && H) cone(ang + Math.PI);
      e.facing = Math.cos(ang) >= 0 ? 1 : -1; e.act = { kind: 'vent', t: 0, dur: dur + 0.2 };
      yell(e, 'STEAM VENT!', '#fdba74'); return true;
    }
    if (e.t2 <= 0) {
      e.t2 = H ? 11.5 : 14;
      const alive = partyAlive(), top = getTopThreatMember(e), pick = alive.filter(m => m !== top), v = pick.length ? rnd(pick) : target;
      // a straight charge that stops where it first meets the room wall
      const ang = Math.atan2(v.y - e.y, v.x - e.x), ux = Math.cos(ang), uy = Math.sin(ang), r = mdRoomOf(e.homeX, e.homeY), pad = 40;
      let L = 440;
      if (r) {
        if (ux > 0.001) L = Math.min(L, (r.x2 * TILE - pad - e.x) / ux); else if (ux < -0.001) L = Math.min(L, (r.x1 * TILE + pad - e.x) / ux);
        if (uy > 0.001) L = Math.min(L, (r.y2 * TILE - pad - e.y) / uy); else if (uy < -0.001) L = Math.min(L, (r.y1 * TILE + pad - e.y) / uy);
      }
      if (L < 90) { e.t2 = 3; return false; }
      const x2 = e.x + ux * L, y2 = e.y + uy * L, dur = H ? 1.35 : 1.7;
      tgPush({ shape: 'line', x: e.x, y: e.y + 6, x2, y2: y2 + 6, width: 74, duration: dur, damage: 0, owner: e.id, silent: true });
      e.act = { kind: 'ramWind', t: 0, dur, x2, y2 }; e.facing = ux >= 0 ? 1 : -1;
      yell(e, `RAM → ${v.name.split(' ')[0]}!`, '#f87171'); return true;
    }
    return false;
  },
  ivet(e, dt, target) {
    const H = e.hard;
    if (e.act) { e.act.t += dt; if (e.act.t >= e.act.dur) e.act = null; return true; }
    if (e.hp / e.maxHp < 0.4 && !e.phase2) { e.phase2 = true; yell(e, 'Techs! Get those racks back online!', '#7dd3fc'); Sfx.play('boss_phase'); mdSpawnAdds(e, 'celltech', H ? 2 : 1); }
    e.t1 -= dt; e.t2 -= dt;
    if (e.t1 <= 0) {
      e.t1 = H ? 10 : 13;
      e.cast = { name: 'Overcharge', timer: 0, duration: H ? 2.4 : 3.0, type: 'special', onDone: en => {
        state.party.forEach(m => { if (m.hp > 0) damagePartyMember(m, en.damage * (H ? 2.0 : 1.8)); });
        ring(en.x, en.y + 8, '#59e6ff', 20, 560, 0.6, 6); burst(en.x, en.y - 10, '#59e6ff', 30, { speed: 260, life: 0.5 }); shake(6, 0.25); Sfx.play('zap'); yell(en, 'OVERCHARGE!', '#67e8f9');
      } };
      return true;
    }
    if (e.t2 <= 0) {
      e.t2 = H ? 8.5 : 11; const dur = H ? 1.6 : 1.9;
      partyAlive().forEach(m => tgPush({ x: m.x, y: m.y + 8, radius: 64, duration: dur, damage: e.damage * (H ? 1.9 : 1.7), owner: e.id }));
      e.act = { kind: 'arc', t: 0, dur: 0.6 }; yell(e, 'ARC FIELD!', '#7dd3fc'); Sfx.play('zap'); return true;
    }
    return false;
  },
  prest(e, dt, target) {
    const H = e.hard, pct = e.hp / e.maxHp, ph = pct > 0.6 ? 1 : pct > 0.3 ? 2 : 3;
    if (ph > (e.ph || 1)) {
      e.ph = ph; Sfx.play('boss_phase'); shake(5, 0.3);
      if (ph === 2) { yell(e, 'The cells are rupturing! Feed them to the engine!', '#67e8f9'); mdSpawnAdds(e, 'drawcell', H ? 3 : 2); e.t3 = 2.5; e.t4 = 18; }
      else { yell(e, 'Overpressure! Faster! FASTER!', '#fb923c'); e.t1 = Math.min(e.t1, 2.5); e.t3 = Math.min(e.t3, 1.5); }
    }
    if (e.act) { e.act.t += dt; if (e.act.t >= e.act.dur) e.act = null; return true; }
    e.t1 -= dt;
    if (e.t1 <= 0) {
      e.t1 = (ph === 1 ? 8 : ph === 2 ? 11 : 6.5) * (H ? 0.82 : 1);
      e.cast = { name: 'Grid Discharge', timer: 0, duration: ph === 3 ? (H ? 1.6 : 1.9) : (H ? 2.2 : 2.6), type: 'special', onDone: en => {
        state.party.forEach(m => { if (m.hp > 0) { damagePartyMember(m, en.damage * (H ? 1.75 : 1.55)); addFx({ type: 'line', x1: MD.rig.x, y1: MD.rig.y - 90, x2: m.x, y2: m.y - 10, color: '#59e6ff', dur: 0.35, width: 4 }); } });
        burst(en.x, en.y - 20, '#59e6ff', 24, { speed: 220, life: 0.5 }); shake(5, 0.22); Sfx.play('zap'); yell(en, 'GRID DISCHARGE!', '#67e8f9');
      } };
      return true;
    }
    if (ph >= 2) {
      e.t3 -= dt; e.t4 -= dt;
      if (e.t3 <= 0) {
        e.t3 = (ph === 2 ? 5 : 3.5) * (H ? 0.8 : 1);
        const alive = partyAlive(), n = (ph === 2 ? 3 : 4) + (H ? 1 : 0), dur = H ? 1.5 : 1.8;
        for (let i = 0; i < n && alive.length; i++) {
          const m = alive[i % alive.length], far = i >= alive.length, a = Math.random() * Math.PI * 2, r = far ? 70 + Math.random() * 150 : Math.random() * 24;
          const p = mdClampToRoom(e, m.x + Math.cos(a) * r, m.y + 8 + Math.sin(a) * r, 30);
          tgPush({ x: p.x, y: p.y, radius: 72, duration: dur + i * 0.06, damage: e.damage * (H ? 1.9 : 1.7), owner: e.id });
        }
        e.act = { kind: 'rupture', t: 0, dur: 0.4 }; spawnText(MD.rig.x, MD.rig.y - 130, 'CELL RUPTURE!', '#67e8f9', 14); return true;
      }
      if (e.t4 <= 0) { e.t4 = H ? 15 : 18; mdSpawnAdds(e, 'drawcell', 2); yell(e, 'More cells! Feed the engine!', '#67e8f9'); }
    }
    return false;
  }
};

// ---- loot: chances, not certainties. Named purple weapons per class (Normal & Hard), with a little bad-luck protection.
const MD_PURPLE = {
  normal: { vanguard: ['Prest’s Piston-Hammer', 'Warhammer'], arcanist: ['Depot Nine Draw-Staff', 'Staff'], mender: ['Signal-Lamp Censer', 'Censer'], ranger: ['Prest’s Signal-Line Longbow', 'Longbow'], con: ['Depot Nine Wire-Cutters', 'Knives'] },
  hard:   { vanguard: ['Nine-Bore Piston Maul', 'Warhammer'], arcanist: ['Wellspring Rod of Depot Nine', 'Staff'], mender: ['Hearth-Refilled Censer', 'Censer'], ranger: ['Turntable Recurve of Depot Nine', 'Recurve'], con: ['Grid-Thief Stilettos', 'Stilettos'] }
};
const MD_DROP = { boss: { normal: 0.5, hard: 0.65 }, prestGear: { normal: 0.7, hard: 0.8 }, purple: { normal: 0.12, hard: 0.15 }, pity: 0.04 };
// ---- v0.16 every dungeon in one table: spawns, bosses, levels, loot, chest, console. The functions below read from it.
const SH_PURPLE = {
  normal: { vanguard: ['Varek’s Shift-Breaker', 'Warhammer'], arcanist: ['Foreman’s Slag-Glass Rod', 'Staff'], mender: ['Deepvein Overseer’s Censer', 'Censer'], ranger: ['Varek’s Pit-Watch Longbow', 'Longbow'], con: ['Foreman’s Tally-Knives', 'Knives'] },
  hard:   { vanguard: ['Shift Nine Breaker', 'Warhammer'], arcanist: ['Slagborn Heart-Rod', 'Staff'], mender: ['Cinder-Sworn Censer', 'Censer'], ranger: ['Slag-Glass Recurve', 'Recurve'], con: ['Cinder-Edge Stilettos', 'Stilettos'] }
};
const DUNGEON_DEFS = {
  millward: { map: 'millward', name: 'Millward Depot', layout: MD, prefix: 'md_', spawns: MD_SPAWNS, bosses: MD_BOSSES, up: 4, final: 'prest',
    lv: { normal: 'Lv 10–12', hard: 'Lv 14–16' }, ilvl: { normal: 11, hard: 15 }, purple: MD_PURPLE, purpleName: 'Prest’s named purple',
    drop: { boss: MD_DROP.boss, final: MD_DROP.prestGear, purple: MD_DROP.purple, pity: MD_DROP.pity }, finalGold: [90, 150], finalJunk: ['Charged Draw-Cell', 28, 45],
    clearMsg: 'Depot Nine shut down!', chestName: 'Meridian strongbox', chestGold: [35, 60], chestKeys: ['prop_depot_chest', 'prop_depot_chest_open'], wipeMsg: 'back at the bottom of the chute',
    tune(e, kind) { if (kind === 'warden') e.special = { name: 'Arc Lash', every: 9, dur: 2.2 }; if (kind === 'stoker' || kind === 'celltech') e.specialTimer = 2.5 + Math.random() * 3; } },
  slagborn_hollow: { map: 'slagborn_hollow', name: 'Slagborn Hollow', layout: SH, prefix: 'sh_', up: 4, final: 'varek',
    spawns: [   // id, name, kind, sprite, level (Normal; Hard +4), tile x, tile y
      ['rat_0', 'Slag Rat', 'rat', 'sprite_rat', 6, 11.6, 19.6], ['rat_1', 'Slag Rat', 'rat', 'sprite_rat', 6, 13.4, 24.2],
      ['guard_0', 'Slagborn Shaft-Guard', 'shaftguard', 'sprite_slagborn', 6, 28, 12.6], ['guard_1', 'Slagborn Shaft-Guard', 'shaftguard', 'sprite_slagborn', 7, 40, 12.6],
      ['guard_2', 'Slagborn Shaft-Guard', 'shaftguard', 'sprite_slagborn', 7, 33, 22.6], ['dig_0', 'Slagborn Digger', 'digger', 'sprite_slagdigger', 6, 43, 29.6],
      ['dig_1', 'Slagborn Digger', 'digger', 'sprite_slagdigger', 7, 26, 29], ['rat_2', 'Slag Rat', 'rat', 'sprite_rat', 6, 37, 19],
      ['guard_3', 'Slagborn Shaft-Guard', 'shaftguard', 'sprite_slagborn', 7, 35, 36],
      ['dig_2', 'Slagborn Digger', 'digger', 'sprite_slagdigger', 7, 55, 19], ['dig_3', 'Slagborn Digger', 'digger', 'sprite_slagdigger', 7, 58.6, 28.4],
      ['guard_4', 'Slagborn Shaft-Guard', 'shaftguard', 'sprite_slagborn', 7, 66.6, 21],
      ['guard_5', 'Slagborn Shaft-Guard', 'shaftguard', 'sprite_slagborn', 8, 73.6, 14.4], ['guard_6', 'Slagborn Shaft-Guard', 'shaftguard', 'sprite_slagborn', 8, 73.6, 27.4]
    ],
    bosses: [['krell', 'Shift-Boss Krell', 7, 58.4, 21, 1.9, 'sh_krell'], ['varek', 'Foreman Varek', 8, 77, 21, 2.7, 'boss_varek', null]],   // Varek keeps his Earthshatter + Blight Volley
    abil: { varek: 0.8 },   // v0.18.2: Varek's Earthshatter / Blight Volley hit 20% softer
    lv: { normal: 'Lv 6–8', hard: 'Lv 10–12' }, ilvl: { normal: 7, hard: 11 }, purple: SH_PURPLE, purpleName: 'Varek’s named purple',
    drop: { boss: { normal: 0.5, hard: 0.65 }, final: { normal: 0.7, hard: 0.8 }, purple: { normal: 0.12, hard: 0.15 }, pity: 0.04 }, finalGold: [45, 80], finalJunk: ['Slag-Glass Nugget', 14, 24],
    clearMsg: 'Slagborn Hollow cleared!', chestName: 'Deepvein paychest', chestGold: [20, 38], chestKeys: ['prop_paychest', 'prop_paychest_open'], wipeMsg: 'back at the adit mouth',
    tune(e, kind) { if (kind === 'shaftguard') e.special = { name: 'Slag Swing', every: 10, dur: 2.0 }; } }
};
// v0.18 Shaft Nine: Normal 16–18, Hard 20–22
const SN_PURPLE = {
  normal: { vanguard: ['Hagan’s Rope-Cutter', 'Axe'], arcanist: ['Silver-Vein Rod of Shaft Nine', 'Staff'], mender: ['Torin Family Lamp-Censer', 'Censer'], ranger: ['Ninth-Level Longbow', 'Longbow'], con: ['Paymaster’s Quiet Knives', 'Knives'] },
  hard:   { vanguard: ['Auger-Bit Greataxe', 'Axe'], arcanist: ['Factor’s Silver Rod', 'Staff'], mender: ['Halcyon-Broken Censer', 'Censer'], ranger: ['Deep Silver Recurve', 'Recurve'], con: ['Factor’s Gilt Stilettos', 'Stilettos'] }
};
const SNW = (id, lv, x, y) => [id, 'Deepvein Shaft-Warden', 'snwarden', 'sprite_snwarden', lv, x, y];
const SNR = (id, lv, x, y) => [id, 'Halcyon Rifleman', 'rifleman', 'sprite_rifleman', lv, x, y];
const SND = (id, lv, x, y) => [id, 'Hollowforged Driller', 'driller', 'sprite_driller', lv, x, y];
const SNC = (id, lv, x, y) => [id, 'Silver Crawler', 'crawler', 'sprite_crawler', lv, x, y];
DUNGEON_DEFS.shaft_nine = { map: 'shaft_nine', name: 'Shaft Nine', layout: SN, prefix: 'sn_', up: 4, final: 'aurel',
  spawns: [
    SNW('w0', 16, 24, 6), SNW('w1', 17, 32, 11), SNR('r0', 16, 34, 5), SNC('c0', 15, 26, 11.6), SNC('c1', 15, 28, 12.2), SNC('c2', 15, 27, 10.6),
    ['pay', 'Deepvein Paymaster’s Guard', 'paymaster', 'sprite_paymaster', 17, 30, 7.4],
    SND('d0', 17, 57, 6), SND('d1', 17, 64, 11), SNR('r1', 17, 68, 5.4), SNW('w2', 17, 61, 8.5), SNW('w3', 17, 86, 10.4), SNR('r2', 17, 91, 10),
    SNC('c3', 16, 83, 28), SNC('c4', 16, 85, 29), SNC('c5', 16, 86, 27.4), SNR('r3', 17, 60, 22.4), SNW('w4', 17, 66, 25.4), SND('d2', 17, 70, 30), SNC('c6', 16, 59.6, 29), SNC('c7', 16, 67, 30.6),
    SNW('w5', 17, 20, 28), SNR('r4', 17, 15.6, 23.4),
    SND('d3', 17, 26, 41), SND('d4', 18, 33, 46.4), SNR('r5', 18, 36, 40.4), SNW('w6', 18, 29, 44), SNC('c8', 17, 23, 46.4), SNC('c9', 17, 24.4, 47.4), SNC('c10', 17, 22, 45.4)
  ],
  bosses: [['hagan', 'Rope-Boss Hagan', 17, 44, 26, 4.4, 'sn_hagan'], ['auger', 'The Silver Auger', 18, 82, 44, 4.3, 'sn_auger'], ['aurel', 'Factor Aurel of Halcyon', 18, 90.5, 40, 4.0, 'sn_aurel']],
  lv: { normal: 'Lv 16–18', hard: 'Lv 20–22' }, ilvl: { normal: 17, hard: 21 }, purple: SN_PURPLE, purpleName: 'Aurel’s named purple',
  drop: { boss: { normal: 0.55, hard: 0.7 }, final: { normal: 0.75, hard: 0.85 }, purple: { normal: 0.12, hard: 0.15 }, pity: 0.04 }, finalGold: [140, 230], finalJunk: ['Deep Silver Ingot', 40, 64],
  clearMsg: 'Shaft Nine is open. The miners are coming up.', chestName: 'Halcyon payroll chest', chestGold: [60, 100], chestKeys: ['prop_halcrate_b', 'prop_halcrate'], wipeMsg: 'back at the lift landing',
  tune(e, kind) {
    if (kind === 'snwarden') { e.maxHp = e.hp = Math.round(e.maxHp * 1.25); e.special = { name: 'Shield Charge', every: 10, dur: 2.0 }; }
    if (kind === 'rifleman') { e.maxHp = e.hp = Math.round(e.maxHp * 0.85); e.ranged = 200; e.special = { name: 'Aimed Shot', every: 9, dur: 2.2 }; }
    if (kind === 'driller') { e.gasT = 3 + Math.random() * 4; }
    if (kind === 'crawler') { e.maxHp = e.hp = Math.round(e.maxHp * 0.55); e.damage = Math.round(e.damage * 0.7); e.fast = true; }
    if (kind === 'paymaster') { e.special = { name: 'Ledger Swing', every: 11, dur: 2.0 }; }
    if (kind === 'auger') { e.stationary = true; e.leash = 40 * TILE; }
    if (kind === 'aurel') { e.ranged = 220; e.leash = 34 * TILE; e.dormant = !dgState('shaft_nine').dead.sn_auger; }
  } };
for (const k in DUNGEON_DEFS) { const D = DUNGEON_DEFS[k]; D.entry = D.layout.entry; D.console = D.layout.console; D.chest = D.layout.chest; }
const curDg = () => (DUNGEON_DEFS[state.mapId] ? state.mapId : 'millward');
const dgPurpleChance = (map, mode) => DUNGEON_DEFS[map].drop.purple[mode] + DUNGEON_DEFS[map].drop.pity * (dgState(map).pity[mode] || 0);
const mdPurpleChance = mode => dgPurpleChance('millward', mode);
function dgGear(map, rarity, hard) { const cls = Math.random() < 0.6 ? getPlayer().cls : rnd(ALL_CLASSES); return makeItem(cls, rnd(['weapon', 'armor', 'boots', 'ring']), rarity, DUNGEON_DEFS[map].ilvl[hard ? 'hard' : 'normal'] + (Math.random() < 0.5 ? 1 : 0)); }
const mdGear = (rarity, hard) => dgGear('millward', rarity, hard);
// bosses drop loot about half the time; the final boss pays out and rolls for its named purple (with bad-luck protection)
function dgBossLoot(e) {
  const D = DUNGEON_DEFS[e.map], d = dgState(e.map), mode = d.mode, hard = mode === 'hard';
  if (e.kind !== D.final) {
    if (Math.random() < D.drop.boss[mode]) { const it = dgGear(e.map, 'rare', hard); if (lootDrop(it, e.x, e.y)) showToast(`🔷 ${e.name} dropped ${it.name}`); }
    else { spawnText(e.x, e.y - 62, 'No loot this time', '#94a3b8', 12); showToast(`${e.name} is down. No loot this time.`); }
    saveGame(false); return;
  }
  const g = earnGold(D.finalGold[hard ? 1 : 0]); state.tokens += hard ? 3 : 2;
  const [jn, jv, jvh] = D.finalJunk;
  const junk = () => ({ uid: 'jnk_' + Date.now() + '_' + Math.floor(Math.random() * 99999), name: jn, slot: 'junk', rarity: 'poor', level: e.level, value: hard ? jvh : jv, power: 0, hp: 0 });
  state.bag.push(junk(), junk()); refreshBagBadge();
  let got = null;
  if (Math.random() < D.drop.final[mode]) {
    if (Math.random() < dgPurpleChance(e.map, mode)) {
      const p = getPlayer(), [nm, type] = D.purple[mode][p.cls];
      got = makeItem(p.cls, 'weapon', 'epic', D.ilvl[mode] + 1, nm); got.type = type; got.power = Math.round(got.power * 1.08); got.named = true;
    } else got = dgGear(e.map, 'rare', hard);
  }
  if (got && got.named) { d.pity[mode] = 0; state.bag.push(got); refreshBagBadge(); Sfx.play('upgrade'); spawnText(e.x, e.y - 70, `🟣 ${got.name}`, RARITY_COLOR.epic, 16); levelBeam(getPlayer(), true); }
  else { d.pity[mode] = (d.pity[mode] || 0) + 1; if (got) lootDrop(got, e.x, e.y); }
  d.clears[mode] = (d.clears[mode] || 0) + 1;
  const firstNormal = !hard && !d.hardOpen; d.hardOpen = true;
  showToast(got && got.named ? `🟣 ${got.name}! The named weapon is yours.` : `🏆 ${D.clearMsg} +${g.got}g, 2 ${jn}s${got ? ' · ' + got.name : ' · no gear this time'}`);
  if (firstNormal) setTimeout(() => showToast(`⚙️ Hard mode unlocked at the Dungeon Console (${D.lv.hard}).`), 2800);
  saveGame(false);
}
const mdBossLoot = dgBossLoot;
function dgOpenChest(map = curDg()) {
  const D = DUNGEON_DEFS[map], d = dgState(map), hard = d.mode === 'hard'; if (d.chest) return;
  d.chest = 1; const g = earnGold(D.chestGold[hard ? 1 : 0]); state.potions += 1; Sfx.play('loot');
  burst(D.chest.x, D.chest.y - 16, '#fbbf24', 18, { speed: 140 });
  let note = `+${g.got}g, +1 potion`;
  if (Math.random() < 0.6) { const it = dgGear(map, Math.random() < 0.35 ? 'rare' : 'uncommon', hard); if (lootDrop(it, D.chest.x, D.chest.y)) note += ` · ${it.name}`; }
  showToast(`🧰 ${D.chestName[0].toUpperCase() + D.chestName.slice(1)}: ${note}`); saveGame(false);
}
const mdOpenChest = () => dgOpenChest(curDg());

// ---- the Dungeon Console (at every dungeon's entrance): difficulty + Reset Dungeon
function openDepotConsole() { state.depotArmed = false; const t = document.getElementById('depotTitle'); if (t) t.textContent = `⚙️ Dungeon Console · ${DUNGEON_DEFS[curDg()].name}`; openModal('depotModal'); }
function depotBusy(map = curDg()) { return (enemiesByMap[map] || []).some(e => e.alive && e.inCombat); }
function depotSetMode(m, force = false, map = curDg()) {
  const D = DUNGEON_DEFS[map], d = dgState(map);
  if (d.mode === m) return;
  if (!force && m === 'hard' && !d.hardOpen) { showToast('⚙️ Hard mode unlocks after your first Normal clear.'); Sfx.play('ui_error'); return; }
  // v0.18.2: a run in progress no longer greys the other button out (that read as "Hard doesn't work"): tapping it asks to reset on that difficulty
  if (!force && !dgFresh(map)) { if (depotBusy(map)) { showToast('⚔️ Not while you’re fighting.'); Sfx.play('ui_error'); return; } state.depotArmed = m; renderDepotModal(); return; }
  d.mode = m; if (force) { d.dead = {}; d.chest = 0; d.rescued = false; d.key = false; d.box = false; } spawnDungeon(map); state.telegraphs = []; Sfx.play('equip'); saveGame(false); renderDepotModal();
  showToast(m === 'hard' ? `⚙️ ${D.name} set to HARD (${D.lv.hard})` : `⚙️ ${D.name} set to Normal (${D.lv.normal})`);
}
function depotReset(fromDev = false, map = curDg()) {
  const D = DUNGEON_DEFS[map];
  if (!fromDev && depotBusy(map)) { showToast('⚔️ Not while you’re fighting.'); Sfx.play('ui_error'); return; }
  if (!fromDev && !state.depotArmed) { state.depotArmed = true; renderDepotModal(); return; }
  const switchTo = typeof state.depotArmed === 'string' ? state.depotArmed : null;
  state.depotArmed = false; const d = dgState(map); d.dead = {}; d.chest = 0; d.rescued = false; d.key = false; d.box = false; if (map === 'shaft_nine') snCancelEvent();
  if (switchTo) d.mode = switchTo;
  spawnDungeon(map); state.telegraphs = []; if (state.mapId === map) { state.targetEnemyId = null; state.engagedId = null; }
  shake(3, 0.2); Sfx.play('teleport');
  showToast(switchTo ? `⚙️ ${D.name} reset on ${switchTo === 'hard' ? `HARD (${D.lv.hard})` : `Normal (${D.lv.normal})`}` : `🔄 ${D.name} reset (${d.mode === 'hard' ? 'Hard' : 'Normal'}): everything is back, loot re-rolled.`);
  saveGame(false); renderDepotModal();
}
function depotCancel() { state.depotArmed = false; renderDepotModal(); }
function renderDepotModal() {
  const body = document.getElementById('depotBody'); if (!body || document.getElementById('depotModal').classList.contains('hidden')) return;
  const map = curDg(), D = DUNGEON_DEFS[map], d = dgState(map), fresh = dgFresh(map), busy = depotBusy(map), mine = (enemiesByMap[map] || []).filter(e => !e.add);
  const trash = mine.filter(e => e.tier !== 'boss'), down = trash.filter(e => d.dead[e.id]).length;
  const bossRow = ([k, name, , , , , id]) => { const dead = d.dead[id || D.prefix + k]; return `<div class="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-slate-900/70 border ${dead ? 'border-emerald-500/40' : 'border-slate-700'}"><span class="font-bold ${dead ? 'text-emerald-200' : 'text-slate-100'}">👑 ${name}</span><span class="text-[11px] font-bold ${dead ? 'text-emerald-300' : 'text-slate-400'}">${dead ? '✓ Defeated' : 'Standing'}</span></div>`; };
  const modeBtn = (m, label, sub, lock) => `<button onclick="depotSetMode('${m}')" class="depot-mode flex-1 rounded-xl border-2 px-3 py-2 text-left ${d.mode === m ? (m === 'hard' ? 'border-rose-400 bg-rose-950/60' : 'border-cyan-400 bg-cyan-950/50') : 'border-slate-700 bg-slate-900/70'} ${lock ? 'opacity-50 cursor-not-allowed' : 'hover:border-slate-400'}">
      <div class="font-extrabold text-sm ${m === 'hard' ? 'text-rose-200' : 'text-cyan-200'}">${d.mode === m ? '● ' : ''}${label}</div><div class="text-[10px] text-slate-400">${sub}</div></button>`;
  const hardLock = !d.hardOpen, note = !d.hardOpen ? 'Hard unlocks after your first Normal clear.' : !fresh ? 'Tap the other difficulty to reset the dungeon on it.' : 'Pick a difficulty, then head east.';
  const pc = Math.round(dgPurpleChance(map, d.mode) * 100), luck = d.pity[d.mode] || 0;
  body.innerHTML = `
    <div><div class="text-[10px] font-extrabold uppercase tracking-wider text-cyan-300 mb-1.5">Difficulty</div>
      <div class="flex gap-2">${modeBtn('normal', 'Normal', `${D.lv.normal} · item level ${D.ilvl.normal}–${D.ilvl.normal + 1}`, false)}${modeBtn('hard', 'Hard', `${D.lv.hard} · item level ${D.ilvl.hard}–${D.ilvl.hard + 1}, better drops`, hardLock)}</div>
      <div class="text-[10px] text-slate-400 mt-1">${note}</div></div>
    <div><div class="text-[10px] font-extrabold uppercase tracking-wider text-cyan-300 mb-1.5">This run</div>
      <div class="space-y-1">${D.bosses.map(b => bossRow(b)).join('')}</div>
      <div class="flex justify-between text-[11px] text-slate-300 mt-1.5 px-1"><span>Guards cleared: <b>${down}/${trash.length}</b></span><span>${D.chestName[0].toUpperCase() + D.chestName.slice(1)}: <b>${d.chest ? 'opened' : 'sealed'}</b></span></div></div>
    <div class="rounded-xl bg-slate-900/60 border border-slate-700 px-3 py-2 text-[11px] text-slate-300 space-y-0.5">
      <div>Clears: <b class="text-cyan-200">Normal ${d.clears.normal || 0}</b> · <b class="text-rose-200">Hard ${d.clears.hard || 0}</b></div>
      <div>${D.purpleName}: <b class="text-purple-300">${pc}%</b> if he drops gear${luck ? ` <span class="text-slate-400">(+${luck * Math.round(D.drop.pity * 100)}% luck from ${luck} clear${luck > 1 ? 's' : ''} without it)</span>` : ''}</div>
      <div class="text-slate-500">Bosses drop loot about half the time. Leaving keeps your progress; resetting brings everything back with new rolls.</div></div>`;
  // the reset button sits in a footer that never scrolls away (short screens like the RP3)
  document.getElementById('depotFoot').innerHTML = `${state.depotArmed ? `<div class="rounded-xl border-2 border-amber-400 bg-amber-950/50 p-3 space-y-2"><div class="font-bold text-amber-200 text-xs">${typeof state.depotArmed === 'string' ? `Switch to ${state.depotArmed === 'hard' ? 'Hard' : 'Normal'}? That resets this run: every guard and boss comes back, the strongbox re-seals, and all loot is re-rolled.` : 'Are you sure? Every guard and boss comes back, the strongbox re-seals, and all loot is re-rolled.'}</div>
      <div class="flex gap-2"><button onclick="depotReset()" class="flex-1 px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs">${typeof state.depotArmed === 'string' ? `Yes, reset on ${state.depotArmed === 'hard' ? 'Hard' : 'Normal'}` : 'Yes, reset the dungeon'}</button><button onclick="depotCancel()" class="px-3 py-2 rounded-xl bg-slate-800 border border-slate-600 text-slate-200 font-bold text-xs">Cancel</button></div></div>`
    : `<button onclick="depotReset()" ${busy ? 'disabled' : ''} class="w-full px-3 py-2.5 rounded-xl font-extrabold text-sm border-2 ${busy ? 'bg-slate-800 border-slate-700 text-slate-500 cursor-not-allowed' : 'bg-rose-900/70 hover:bg-rose-800 border-rose-400/70 text-rose-100'}">🔄 Reset Dungeon${busy ? ' (not while fighting)' : ''}</button>`}`;
}

// Graveyards: Ranger's Rest once discovered (when you fall in the woods), else Ironhearth's Shrine
function partyWipe(prefix) {
  hirelings().forEach(m => { if (m.tier === 'wayfarer') m.wfWipes = (m.wfWipes || 0) + 1; });
  recalcPartyMaxStats(true);
  if (DUNGEON_DEFS[state.mapId]) { const D = DUNGEON_DEFS[state.mapId]; dgStandDown(state.mapId); transitionToMap(state.mapId, D.entry.x, D.entry.y, `${prefix}: ${D.wipeMsg}. Bosses reset; cleared rooms stay clear.`); return; }
  if (state.mapId === 'grimfang_den') { getMapEnemies().forEach(e => { e.inCombat = false; e.evading = false; e.cast = null; e.hp = e.maxHp; e.threat = {}; e.x = e.homeX; e.y = e.homeY; }); transitionToMap('grimfang_den', GD.entry.x, GD.entry.y, `${prefix}: you come to at the den mouth.`); return; }
  getMapEnemies().forEach(e => { e.inCombat = false; e.evading = false; e.cast = null; e.hp = e.maxHp; e.threat = {}; });
  if (state.mapId === 'hearthgate') transitionToMap('hearthgate', HG_INN_DOOR.x, HG_INN_DOOR.y + 50, `${prefix}: revived at the Coal-Lamp Canteen.`);
  else if (state.mapId === 'thornmere' && state.wayshrines.thornmere) transitionToMap('thornmere', TV_HEARTH.x, TV_HEARTH.y + 50, `${prefix} — revived at Thornmere Crossing.`);
  else if (state.mapId === 'anvil_reaches') transitionToMap('anvil_reaches', BH_HEARTH.x, BH_HEARTH.y + 50, `${prefix} — revived at Brasshollow.`);
  else if (state.mapId === 'ashen_quarry') transitionToMap('ashen_quarry', AQ_HEARTH.x, AQ_HEARTH.y + 50, `${prefix} — revived at Ashwatch.`);
  else if ((state.mapId === 'whispering_woods' || state.mapId === 'thornmere') && state.wayshrines.rangers_rest) transitionToMap('whispering_woods', WW_CAMPFIRE.x, WW_CAMPFIRE.y + 60, `${prefix} — revived at Ranger's Rest.`);
  else transitionToMap('ironhearth', IH_SHRINE.x, IH_SHRINE.y + 60, `${prefix} — revived at Ironhearth Shrine.`);
}

// ==================== GAME DEV MODE ====================
// Device-wide (settings.dev). Ghost: nothing aggroes or hurts you. God: no damage, full resources, no cooldowns.
// Noclip: walk through anything. Speed 1-3x. Overlay: coords, FPS, collision boxes, spawns, portals.
const DEV_DEFAULT = { on: false, ghost: true, god: false, noclip: false, speed: 1, overlay: false, clockFreeze: false };
const dev = () => (settings.dev = Object.assign({}, DEV_DEFAULT, settings.dev || {}));
const devOn = k => !!(settings.dev && settings.dev.on && (!k || settings.dev[k]));
let devQIdx = 0, devTpMap = null, fpsAvg = 60;
function toggleDevMode(force) {
  const d = dev(); d.on = force === undefined ? !d.on : !!force; saveSettings();
  if (d.on && d.ghost) devCalmEnemies();
  showToast(d.on ? `🛠 Dev Mode ON${d.ghost ? ' · 👻 Ghost' : ''}${d.noclip ? ' · 🧱 Noclip' : ''}` : '🛠 Dev Mode OFF');
  if (!d.on && !document.getElementById('devModal').classList.contains('hidden')) closeModals();
  refreshDevHud(); if (!document.getElementById('optionsModal').classList.contains('hidden')) renderOptionsModal();
}
function devSet(k, v) {
  const d = dev(); d[k] = v === undefined ? !d[k] : v; saveSettings();
  if (k === 'ghost' && d.ghost) devCalmEnemies();
  if (k === 'noclip' && !d.noclip) devUnstuck(true);
  refreshDevHud(); renderDevModal();
}
function devToggleNoclip() { devSet('noclip'); showToast(dev().noclip ? '🧱 Noclip ON — walk through anything' : '🧱 Noclip OFF'); }
function devCycleSpeed() { devSet('speed', dev().speed >= 3 ? 1 : dev().speed + 1); }
function refreshDevHud() {
  const on = devOn(), d = dev();
  document.getElementById('devHud').classList.toggle('hidden', !on);
  const mt = document.getElementById('menuDevTile'); if (mt) mt.classList.toggle('hidden', !on);
  const set = (id, act) => { const el = document.getElementById(id); if (el) { el.classList.toggle('dev-on', !!act); } };
  set('devNoclipBtn', d.noclip); set('devGhostBtn', d.ghost); set('devGodBtn', d.god);
}
function devCalmEnemies() {
  getMapEnemies().forEach(e => { if (e.alive && (e.inCombat || e.cast)) { e.inCombat = false; e.evading = true; e.cast = null; e.threat = {}; } });
  state.telegraphs = [];
}
function devFindOpen(x, y) {
  const map = MAPS[state.mapId], ok = (px, py) => px > 36 && px < map.w - 36 && py > 48 && py < map.h - 48 && !blockedAt(px, py);
  if (ok(x, y)) return { x, y };
  for (let r = 16; r <= 900; r += 16) for (let a = 0; a < 24; a++) {
    const nx = x + Math.cos(a / 24 * Math.PI * 2) * r, ny = y + Math.sin(a / 24 * Math.PI * 2) * r;
    if (ok(nx, ny)) return { x: nx, y: ny };
  }
  return null;
}
function devSafePoint(mapId) {
  if (mapId === 'ironhearth') return { x: IH_SHRINE.x, y: IH_SHRINE.y + 60 };
  if (mapId === 'whispering_woods') return { x: WW_CAMPFIRE.x, y: WW_CAMPFIRE.y + 60 };
  if (mapId === 'hearthgate') return { x: HG_ARRIVAL.x, y: HG_ARRIVAL.y };
  if (DEV_SAFE[mapId]) return DEV_SAFE[mapId];
  const p = PORTALS.find(q => q.toMap === mapId); if (p) return { x: p.toX, y: p.toY };
  return { x: MAPS[mapId].w / 2, y: MAPS[mapId].h / 2 };
}
function devGatherParty() { const p = getPlayer(); state.party.forEach((m, i) => { if (m !== p) { const [ox, oy] = FORMATION[i] || [0, 44]; m.x = p.x + ox; m.y = p.y + oy; } }); }
function devUnstuck(quiet = false) {
  const p = getPlayer(); state.playerCast = null; devCalmEnemies();
  if (!blockedAt(p.x, p.y)) { if (!quiet) showToast('🛟 Not stuck in anything — combat cleared. Use “Zone Start” to jump to safety.'); return; }
  const o = devFindOpen(p.x, p.y);
  if (o) { p.x = o.x; p.y = o.y; devGatherParty(); if (!quiet) showToast('🛟 Unstuck — moved to open ground.'); }
  else devZoneStart();
}
function devZoneStart() { const s = devSafePoint(state.mapId); devTeleport(state.mapId, s.x, s.y); }
function devTeleport(mapId, x, y) {
  state.playerCast = null;
  if (state.mapId !== mapId) transitionToMap(mapId, x, y, `🛠 Teleported to ${MAPS[mapId].name}`);
  const p = getPlayer(), o = devFindOpen(x, y) || { x, y }; p.x = o.x; p.y = o.y; devGatherParty();
  state.camera.x = camAxis(p.x, MAPS[mapId].w, canvas.width); state.camera.y = camAxis(p.y, MAPS[mapId].h, canvas.height);
  if (devOn('ghost')) devCalmEnemies();
}
function devTpSub(mapId, i) {
  const z = MAPS[mapId].subzones[i];
  devTeleport(mapId, (z.x1 + z.x2) / 2, (z.y1 + z.y2) / 2); closeModals();
  showToast(`🛠 ${z.name}`);
}
function devHealAll() {
  state.party.forEach(m => { m.hp = m.maxHp; m.res = CLASS_DEFS[m.cls].resName === 'Rage' ? m.maxRes : m.maxRes; m.cooldowns.fill(0); });
  state.potionCd = 0; showToast('💚 Party healed & revived');
}
function devProf(id) { state.prof = { id, skill: 1, tier: 0 }; questVersion++; saveGame(false); renderDevModal(); showToast(`⚒ Profession: ${PROFS[id].name}`); }
function devProfSkill(n) { const pr = state.prof; if (!pr.id) return; pr.tier = Math.max(pr.tier, PROF_TIERS.findIndex(t => t.cap >= Math.min(100, pr.skill + n))); pr.skill = Math.min(100, pr.skill + n); saveGame(false); renderDevModal(); }
function devProfMats() { if (!state.prof.id) return; Object.keys(MATS).forEach(k => { if (MATS[k].prof === state.prof.id) addMat(k, 10); }); state.dust += 10; saveGame(false); showToast('⚒ +10 of each of your materials, +10 dust'); renderDevModal(); }
function devHealTarget() { const t = getTargetEnemy(); if (!t) { showToast('🎯 No target — Tab to pick one'); return; } t.hp = t.maxHp; showToast(`💚 ${t.name} back to full`); }
function devDepotUnlockHard() { state.depot.hardOpen = true; saveGame(false); renderDevModal(); showToast('⚙️ Hard mode unlocked'); }
function devResetEnemies() {
  if (DUNGEON_DEFS[state.mapId]) { depotReset(true, state.mapId); return; }
  getMapEnemies().forEach(e => { e.alive = true; e.hp = e.maxHp; e.x = e.homeX; e.y = e.homeY; e.inCombat = false; e.evading = false; e.threat = {}; e.cast = null; e.burnTimer = 0; e.slowTimer = 0; e.stunTimer = 0; });
  state.telegraphs = []; state.targetEnemyId = null; showToast('🔄 Every enemy on this map respawned & reset');
}
function devKillTarget() {
  const t = getTargetEnemy(); if (!t || !t.alive) { showToast('🎯 No target — Tab to pick one'); return; }
  t.evading = false; dealDamage(getPlayer(), t, t.hp + 99999, 0, false, '#f97316');
}
function devSetLevel(lv) {
  lv = Math.max(1, Math.min(20, lv | 0)); const p = getPlayer();
  state.level = lv; state.xp = 0; state.xpToNext = getXpForLevel(lv);
  state.known = {}; SKILL_UNLOCK[p.cls].forEach((u, i) => { if (u <= lv) state.known[i] = maxRankAt(lv); });
  if (spentPoints(state.talents) > talentPointsAt(lv)) { state.talents = {}; talentVer++; }
  hirelings().forEach(m => { if (m.level > lv + 3) m.level = lv + 3; });
  recalcPartyMaxStats(true); partyFramesKey = ''; buildHotbar(); questVersion++; refreshTalentBadge();
  levelBeam(p); Sfx.play('level_up'); saveGame(false); renderDevModal();
}
function devGold(n) { state.gold += n; Sfx.play('coin'); saveGame(false); renderDevModal(); }
function devPotions() { state.potions = Math.max(state.potions, 10); state.potionCd = 0; Sfx.play('potion'); renderDevModal(); }
function devHearth() { state.hearth.cd = 0; showToast('🏠 Hearthstone ready'); renderDevModal(); }
function devQuestDone(qId) {
  const def = QUEST_DEFS[qId], act = state.quests.active[qId]; if (!def || !act) return;
  def.objectives.forEach(o => { act.progress[o.id] = o.required; });
  questVersion++; renderQuestTracker(); saveGame(false); renderDevModal();
}
function devQuestFinish(qId) { devQuestDone(qId); turnInQuest(qId); openModal('devModal'); }
function devQuestDrop(qId) { delete state.quests.active[qId]; questVersion++; renderQuestTracker(); saveGame(false); renderDevModal(); }
function devQuestStep(d) { devQIdx = (devQIdx + d + QUEST_ORDER.length) % QUEST_ORDER.length; renderDevModal(); }
function devSkipTo() {
  // Marks every quest before the chosen one as done (no rewards), so it becomes available at its giver.
  QUEST_ORDER.slice(0, devQIdx).forEach(id => { delete state.quests.active[id]; if (!state.quests.completed[id]) state.quests.completed[id] = 1; });
  questVersion++; renderQuestTracker(); saveGame(false);
  showToast(`⏭ Story skipped to “${QUEST_DEFS[QUEST_ORDER[devQIdx]].title}”`); renderDevModal();
}
function devAcceptPicked() { const id = QUEST_ORDER[devQIdx]; if (!isQuestAvailable(id)) { showToast('Not available yet — Skip to here first (or it is done/active)'); return; } acceptQuest(id); openModal('devModal'); }
function renderDevModal() {
  const body = document.getElementById('devBody'); if (!body || document.getElementById('devModal').classList.contains('hidden')) return;
  const d = dev(), p = getPlayer(), tg = (on, label, fn) => `<button onclick="${fn}" class="dev-btn ${on ? 'dev-on' : ''}">${label}</button>`;
  const btn = (label, fn, cls = '') => `<button onclick="${fn}" class="dev-btn ${cls}">${label}</button>`;
  const mapId = devTpMap || state.mapId;
  const sec = (t, inner) => `<div class="bg-slate-900/70 rounded-xl p-2.5 border border-slate-700/70"><div class="text-[10px] font-extrabold uppercase tracking-wider text-orange-300 mb-1.5">${t}</div>${inner}</div>`;
  const qid = QUEST_ORDER[devQIdx], qdef = QUEST_DEFS[qid];
  const qState = state.quests.active[qid] ? 'active' : state.quests.completed[qid] ? 'done' : isQuestAvailable(qid) ? 'available' : 'locked';
  const active = Object.keys(state.quests.active);
  body.innerHTML =
    sec('Toggles', `<div class="grid grid-cols-3 gap-1.5">
      ${tg(d.ghost, '👻 Ghost', "devSet('ghost')")}${tg(d.god, '🛡️ God', "devSet('god')")}${tg(d.noclip, '🧱 Noclip', 'devToggleNoclip()')}
      ${tg(d.speed > 1, `👟 Speed ${d.speed}×`, 'devCycleSpeed()')}${tg(d.overlay, '📐 Overlay', "devSet('overlay')")}${btn('⏻ Dev Off', 'toggleDevMode(false)', 'text-rose-300')}</div>
      <div class="text-[10px] text-slate-500 mt-1">Ghost: nothing aggroes or hurts you (turn it off to fight). God: you can fight but can't be hurt, no cooldowns.</div>`) +
    sec(`Atmosphere · ${clockText()} ${Atmo.phase((state.clock || 0) / Atmo.DAY_LEN)}${ATMO_MAPS.has(state.mapId) ? ' · ' + Atmo.WX[Atmo.weatherOf(state.mapId) || 'clear'].name : ' · indoors'} · ${settings.atmo || 'full'}`, `<div class="grid grid-cols-4 gap-1.5 mb-1.5">
      ${['dawn', 'day', 'dusk', 'night'].map(ph => tg(Atmo.phase((state.clock || 0) / Atmo.DAY_LEN) === ph, Atmo.PHASE_ICON[ph] + ' ' + ph[0].toUpperCase() + ph.slice(1), `devTime('${ph}')`)).join('')}
      ${btn('⏩ +1 hr', 'devTime(60)')}${btn('⏩ +3 hr', 'devTime(180)')}${tg(d.clockFreeze, '⏸ Freeze', "devSet('clockFreeze'); renderDevModal()")}${btn('🌦️ ' + { full: 'Full', low: 'Low', off: 'Off' }[settings.atmo || 'full'], 'cycleAtmo(); renderDevModal()')}</div>
      <div class="flex flex-wrap gap-1">${Atmo.zoneWeathers(state.mapId).map(k => tg(Atmo.weatherOf(state.mapId) === k, Atmo.WX[k].icon + ' ' + Atmo.WX[k].name, `devWeather('${k}')`)).join('') || '<span class="text-slate-500">No weather indoors.</span>'}</div>`) +
    sec('Move', `<div class="grid grid-cols-2 gap-1.5 mb-1.5">${btn('🛟 Unstuck', 'devUnstuck(); closeModals()')}${btn('🚩 Zone Start', 'devZoneStart(); closeModals()')}</div>
      <div class="flex flex-wrap gap-1 mb-1.5">${Object.keys(MAPS).map(id => tg(id === mapId, MAPS[id].name, `setDevTpMap('${id}'); renderDevModal()`)).join('')}</div>
      <div class="grid grid-cols-2 gap-1">${MAPS[mapId].subzones.map((z, i) => btn(`📍 ${z.name}`, `devTpSub('${mapId}', ${i})`)).join('')}</div>`) +
    sec(`Character · Lv ${state.level} · ${state.gold}g · ${state.potions} potions`, `<div class="flex items-center gap-1.5 mb-1.5">
      ${btn('− Lv', `devSetLevel(${state.level - 1})`)}${[1, 6, 10, 12, 15, 20].map(n => btn(String(n), `devSetLevel(${n})`, n === state.level ? 'dev-on' : '')).join('')}${btn('+ Lv', `devSetLevel(${state.level + 1})`)}</div>
      <div class="grid grid-cols-3 gap-1.5">${btn('🪙 +100', 'devGold(100)')}${btn('🪙 +1000', 'devGold(1000)')}${btn('🧪 Potions', 'devPotions()')}
      ${btn('💚 Heal Party', 'devHealAll()')}${btn('🏠 Hearth Ready', 'devHearth()')}${btn('💀 Kill Target', 'devKillTarget()')}
      ${btn('🔄 Reset Enemies', 'devResetEnemies()')}</div>`) +
    sec(`Profession · ${state.prof.id ? `${PROFS[state.prof.id].name} ${state.prof.skill}/${profCap()} (${PROF_TIERS[state.prof.tier].name})` : 'none'}`, `<div class="grid grid-cols-3 gap-1.5">
      ${Object.keys(PROFS).map(k => tg(state.prof.id === k, PROFS[k].icon + ' ' + PROFS[k].name, `devProf('${k}')`)).join('')}
      ${btn('+10 skill', 'devProfSkill(10)')}${btn('+25 skill', 'devProfSkill(25)')}${btn('📦 +10 mats', 'devProfMats()')}
      ${btn('⚒ Trainer', "devTeleport('ironhearth', QUEST_GIVERS.find(n => n.id === PROFS[state.prof.id || 'herbalism'].trainer).x, QUEST_GIVERS.find(n => n.id === PROFS[state.prof.id || 'herbalism'].trainer).y + 50); closeModals()")}${btn('🧰 Chest', "state.currentInn = 'ironhearth'; openChest()")}${btn('⚒ Window', 'openProfession()')}</div>
      <div class="text-[10px] text-slate-500 mt-1">+skill also trains the tier it reaches (ignores the level lock).</div>`) +
    sec(`Millward Depot · ${state.depot.mode === 'hard' ? 'Hard' : 'Normal'} · ${Object.keys(state.depot.dead).length} down · clears ${state.depot.clears.normal}/${state.depot.clears.hard}`, `<div class="grid grid-cols-3 gap-1.5 mb-1.5">
      ${btn('🔄 Reset Dungeon', "depotReset(true, 'millward'); renderDevModal()")}${tg(state.depot.mode === 'normal', 'Normal', "depotSetMode('normal', true, 'millward'); renderDevModal()")}${tg(state.depot.mode === 'hard', 'Hard', "depotSetMode('hard', true, 'millward'); renderDevModal()")}
      ${btn('🔓 Unlock Hard', 'devDepotUnlockHard()')}${btn('💚 Heal Target', 'devHealTarget()')}${btn('💀 Kill Target', 'devKillTarget()')}</div>
      <div class="grid grid-cols-3 gap-1">${MAPS.millward.subzones.map((z, i) => btn(`📍 ${z.name}`, `devTpSub('millward', ${i})`)).join('')}${btn('⚙️ Console', `devTeleport('millward', MD.console.x, MD.console.y + 50); closeModals()`)}</div>`) +
    sec(`Slagborn Hollow · ${dgState('slagborn_hollow').mode === 'hard' ? 'Hard' : 'Normal'} · ${Object.keys(dgState('slagborn_hollow').dead).length} down · clears ${dgState('slagborn_hollow').clears.normal}/${dgState('slagborn_hollow').clears.hard}`, `<div class="grid grid-cols-3 gap-1.5 mb-1.5">
      ${btn('🔄 Reset Dungeon', "depotReset(true, 'slagborn_hollow'); renderDevModal()")}${tg(dgState('slagborn_hollow').mode === 'normal', 'Normal', "depotSetMode('normal', true, 'slagborn_hollow'); renderDevModal()")}${tg(dgState('slagborn_hollow').mode === 'hard', 'Hard', "depotSetMode('hard', true, 'slagborn_hollow'); renderDevModal()")}
      ${btn('🔓 Unlock Hard', "dgState('slagborn_hollow').hardOpen = true; saveGame(false); renderDevModal()")}${btn('⚙️ Console', `devTeleport('slagborn_hollow', SH.console.x, SH.console.y + 50); closeModals()`)}${btn("🐺 Grimfang's Den", `devTeleport('grimfang_den', GD.entry.x, GD.entry.y); closeModals()`)}</div>
      <div class="grid grid-cols-3 gap-1">${MAPS.slagborn_hollow.subzones.map((z, i) => btn(`📍 ${z.name}`, `devTpSub('slagborn_hollow', ${i})`)).join('')}${btn('🐺 Lair', `devTeleport('grimfang_den', 46 * TILE, 30 * TILE); closeModals()`)}</div>`) +
    sec('Shaft Nine', `<div class="grid grid-cols-3 gap-1 mb-1">${btn('⛓️ Open Lift', "state.quests.completed.ar13_shafthead = true; state.quests.completed.ar14_lift = true; saveGame(false); renderDevModal()")}${btn('🔓 Unlock Hard', "dgState('shaft_nine').hardOpen = true; saveGame(false); renderDevModal()")}${btn('🔑 Key', "dgState('shaft_nine').key = true; saveGame(false); renderDevModal()")}</div>
      <div class="grid grid-cols-3 gap-1">${MAPS.shaft_nine.subzones.map((z, i) => btn(`📍 ${z.name}`, `devTpSub('shaft_nine', ${i})`)).join('')}${btn('⚙️ Console', `devTeleport('shaft_nine', SN.console.x, SN.console.y + 50); closeModals()`)}</div>`) +
    sec('Wayfarers', `<div class="grid grid-cols-3 gap-1.5">${btn('🧭 Spawn Here', 'devWfSpawn()')}${btn('🤝 Spawn in Party', 'devWfJoin()')}${btn('⏩ Time Up', 'devWfExpire()')}</div>
      <div class="text-[10px] text-slate-400 mt-1">${WF_ZONES[state.mapId] ? `On this map: ${wfList().map(w => `${w.name} L${w.level} (${w.mode}${w.gathered ? `, ${w.gathered} gathered` : ''})`).join(', ') || 'none'}` : 'None roam here (instance).'}</div>`) +
    sec('Quests', (active.length ? active.map(id => `<div class="flex items-center gap-1 mb-1"><span class="flex-1 truncate text-slate-200">${QUEST_DEFS[id].title}${isQuestObjectivesDone(id) ? ' ✅' : ''}</span>
        ${btn('Complete', `devQuestDone('${id}')`)}${btn('Finish', `devQuestFinish('${id}')`)}${btn('Drop', `devQuestDrop('${id}')`, 'text-rose-300')}</div>`).join('') : '<div class="text-slate-500 mb-1">No active quests.</div>') +
      `<div class="flex items-center gap-1 mt-2">${btn('◀', 'devQuestStep(-1)')}<span class="flex-1 text-center truncate"><b class="text-amber-200">${qdef.title}</b> <span class="text-slate-400">Lv ${QUEST_LEVELS[qid] || '?'} · ${qState}</span></span>${btn('▶', 'devQuestStep(1)')}</div>
      <div class="grid grid-cols-2 gap-1.5 mt-1.5">${btn('⏭ Skip story to here', 'devSkipTo()')}${btn('📜 Accept it', 'devAcceptPicked()')}</div>
      <div class="text-[10px] text-slate-500 mt-1">Skip marks every earlier quest done (no rewards) so this one is offered by its giver.</div>`);
}
function devWfSpawn() { if (!WF_ZONES[state.mapId]) { showToast('No wayfarers in instances.'); return; } wfEnsure(state.mapId, true); const p = getPlayer(), sp = wfFreeSpot(p.x, p.y, 50, 90), w = wfMake(state.mapId, sp.x, sp.y); w.level = state.level; state.wf[state.mapId].push(w); wfSay(w, WF_SAY.arrive); renderDevModal(); }
function devWfJoin() { devWfSpawn(); const l = state.wf[state.mapId]; if (l && l.length) { const w = l[l.length - 1]; w.mode = 'rest'; inviteWayfarer(w.id); } renderDevModal(); }
function devWfExpire() { hirelings().forEach(m => { if (m.tier === 'wayfarer') m.wfUntil = 0; }); wfList().forEach(w => { w.life = 0; }); showToast('🛠 Wayfarers: time is up for everyone.'); }
function drawDevOverlay() {
  // world-space pass (inside camera transform)
  const solids = SOLIDS[state.mapId] || [];
  ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(248, 113, 113, 0.9)'; ctx.fillStyle = 'rgba(248, 113, 113, 0.12)';
  for (const r of solids) if (onCam(r.x + r.w / 2, r.y + r.h / 2, Math.max(r.w, r.h))) {
    if (r.tree) { ctx.strokeStyle = 'rgba(134, 239, 172, 0.8)'; ctx.strokeRect(r.x + 0.5, r.y + 0.5, r.w, r.h); ctx.strokeStyle = 'rgba(248, 113, 113, 0.9)'; continue; } ctx.fillRect(r.x, r.y, r.w, r.h); ctx.strokeRect(r.x + 0.5, r.y + 0.5, r.w, r.h); }
  ctx.font = '700 10px monospace'; ctx.textAlign = 'center';
  for (const e of getMapEnemies()) {
    if (!onCam(e.homeX, e.homeY, 460)) continue;
    ctx.strokeStyle = e.disposition === 'hostile' ? 'rgba(239, 68, 68, 0.35)' : 'rgba(250, 204, 21, 0.35)';
    ctx.beginPath(); ctx.arc(e.homeX, e.homeY, e.tier === 'boss' ? 200 : 144, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = e.alive ? '#f87171' : '#64748b'; ctx.fillRect(e.homeX - 3, e.homeY - 3, 6, 6);
    ctx.fillText(`${e.name} L${e.level}${e.alive ? '' : ' ✝' + Math.ceil(e.respawnTimer)}`, e.homeX, e.homeY + 14);
  }
  for (const pt of PORTALS) if (pt.map === state.mapId) { ctx.strokeStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.stroke(); ctx.fillStyle = '#7dd3fc'; ctx.fillText('→ ' + pt.toMap, pt.x, pt.y - pt.r - 4); }
  for (const o of WORLD_OBJECTS) if (o.map === state.mapId) { ctx.strokeStyle = '#c084fc'; ctx.strokeRect(o.x - 14, o.y - 14, 28, 28); }
}
function drawDevReadout() {
  const p = getPlayer(), map = MAPS[state.mapId];
  const sz = map.subzones.find(z => p.x >= z.x1 && p.x <= z.x2 && p.y >= z.y1 && p.y <= z.y2) || map.subzones[0];
  const lines = [`${map.name} · ${sz.name}`, `tile ${(p.x / TILE).toFixed(1)}, ${(p.y / TILE).toFixed(1)}  (px ${p.x | 0}, ${p.y | 0})`,
    `${fpsAvg.toFixed(0)} fps · ${getMapEnemies().filter(e => e.alive).length} enemies · ${state.particles.length} particles${blockedAt(p.x, p.y) ? ' · INSIDE SOLID' : ''}`];
  ctx.font = '700 11px monospace'; ctx.textAlign = 'left';
  const w = Math.max(...lines.map(l => ctx.measureText(l).width)) + 14, y0 = canvas.height - 150;
  ctx.fillStyle = 'rgba(2, 6, 23, 0.78)'; ctx.fillRect(8, y0, w, lines.length * 15 + 8);
  ctx.fillStyle = '#fdba74'; lines.forEach((l, i) => ctx.fillText(l, 15, y0 + 15 + i * 15));
}

// ==================== WAYFARERS (v0.15) ====================
// Other adventurers on the road. A few roam each open map: they walk between hunting spots, fight their own pulls (a mob they've
// tagged gives you nothing), rest at the hearth, and sometimes move on. Walk up and invite one: they join free for a while
// (20–40 min), fight with the hire AI and take an Elite hire's cut (28%). Never inside instances unless you bring them in.
const WF_ZONES = {
  hearthgate:       { n: 1, lv: [1, 3],  hub: () => ({ x: HG_INN_DOOR.x, y: HG_INN_DOOR.y + 60 }) },
  ironhearth:       { n: 2, lv: [1, 17], hub: () => ({ x: IH_SHRINE.x, y: IH_SHRINE.y + 70 }), town: true },
  whispering_woods: { n: 3, lv: [1, 7],  hub: () => ({ x: WW_CAMPFIRE.x, y: WW_CAMPFIRE.y + 60 }) },
  thornmere:        { n: 3, lv: [6, 12], hub: () => ({ x: TV_HEARTH.x, y: TV_HEARTH.y + 60 }) },
  anvil_reaches:    { n: 3, lv: [12, 17], hub: () => ({ x: BH_HEARTH.x, y: BH_HEARTH.y + 60 }) },
  ashen_quarry:     { n: 3, lv: [15, 18], hub: () => ({ x: AQ_HEARTH.x, y: AQ_HEARTH.y + 60 }) }
};
const WF_LAST = ['Coalfoot', 'Ashby', 'Tallow', 'Wick', 'Brannock', 'Steadman', 'Quill', 'Harrow', 'Fenwick', 'Marrow', 'Lantry', 'Ostler', 'Pike', 'Rook', 'Sable', 'Thatch', 'Vane', 'Wren', 'Ember', 'Holloway'];
const WF_SAY = {
  join: ['Sure, let’s go!', 'Glad for the company.', 'Lead on.', 'Two blades beat one.', 'Finally, a group!'],
  green: ['You’re a bit green for this road.', 'Come find me with a few more levels.'],
  low: ['I’d only slow you down. Good luck though!', 'Bit out of my depth with you. Next time!'],
  busy: ['Give me a sec!', 'Kinda busy here!'],
  full: ['Your group’s full, friend.'],
  time: ['That’s me for today. Good hunting!', 'Gotta head out. Thanks for the run!', 'I’m spent. Safe roads!'],
  wipe: ['This group’s cursed. Good luck out there.', 'I’m out. Two wipes is my limit.'],
  bye: ['Heading out. Good hunting!', 'Off to the next town.'],
  arrive: ['Morning.', 'Busy road today.', 'Anyone seen the Reeve?'],
  // v0.19 gathering
  mining: ['Nice vein.', 'Good ore in these hills.', 'That’ll smelt nicely.', 'Another one for the pack.'],
  herbalism: ['Fresh ones!', 'Mira will want these.', 'Smells like rain.', 'Picked clean.'],
  essence: ['Caught it!', 'Warm little thing.', 'That one nearly got away.', 'Bright one.']
};
const WF_GPROF = ['mining', 'herbalism', 'essence'];
const wfSkill = w => Math.min(100, w.level * 7);   // roughly what a gatherer of that level could pick
function wfDropNode(w) { const n = w.node && state.nodes.find(q => q.id === w.node); if (n && n.wfClaim === w.id) n.wfClaim = null; w.node = null; w.gT = null; }
function wfPickNode(w) {   // a node of their trade near them that nobody (you above all) is about to take
  const p = getPlayer(), sk = wfSkill(w); let best = null, bd = 18 * TILE;
  for (const n of state.nodes) {
    if (n.map !== state.mapId || n.questOnly || n.respawn > 0 || n.wfClaim) continue;
    const mt = MATS[n.mat]; if (!mt || mt.prof !== w.gprof || mt.skill > sk) continue;
    if (p && Math.hypot(p.x - n.x, p.y - n.y) < 4 * TILE) continue;
    const d = Math.hypot(n.x - w.x, n.y - w.y); if (d < bd) { bd = d; best = n; }
  }
  return best;
}
let wfSeq = 0;
const wfList = () => (state.wf && state.wf[state.mapId]) || EMPTY_ARR;
const wfById = id => wfList().find(w => w.id === id);
const isInstance = map => !WF_ZONES[map];
function wfSay(o, lines, secs = 3.2) { o.say = { text: Array.isArray(lines) ? rnd(lines) : lines, until: state.time + secs }; }
function wfPickLevel(z) {
  const lv = state.level + Math.round(Math.random() * 6 - 3);
  return Math.max(z.lv[0], Math.min(z.lv[1], lv));
}
function wfMake(map, x, y) {
  const z = WF_ZONES[map], cls = rnd(ALL_CLASSES);
  const used = new Set([...state.party.map(m => m.name), ...((state.wf && state.wf[map]) || []).map(w => w.name)]);
  let name = ''; for (let i = 0; i < 20 && (!name || used.has(name)); i++) name = rnd(HIRE_NAMES) + ' ' + rnd(WF_LAST);
  return { id: 'wf_' + (++wfSeq) + '_' + Math.random().toString(36).slice(2, 6), wf: true, name, cls, look: randomLook(), level: wfPickLevel(z), map, x, y,
    hp: 1, maxHp: 1, facing: 1, animPhase: Math.random() * 4, buffs: { aegis: 0, shield: 0 }, mode: 'rest', t: 2 + Math.random() * 6, dest: null, tgt: null,
    atkT: 0, healCd: 0, potion: true, kills: 0, stuck: 0, stuckN: 0, life: 360 + Math.random() * 480, say: null, gprof: rnd(WF_GPROF), node: null, gT: null, gathered: 0 };
}
function wfFreeSpot(cx, cy, r0 = 50, r1 = 150) {   // somewhere open, and not standing on an NPC or a door
  const busy = [...QUEST_GIVERS.filter(n => n.map === state.mapId && !(n.hidden && n.hidden())), ...Object.values(INNS).filter(i => i.map === state.mapId).map(i => i.door), ...VENDORS.filter(v => v.map === state.mapId).map(v => v.door)];
  for (let i = 0; i < 30; i++) { const a = Math.random() * Math.PI * 2, r = r0 + Math.random() * (r1 - r0), x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r; if (!blockedAt(x, y) && !busy.some(q => Math.hypot(q.x - x, q.y - y) < 70)) return { x, y }; }
  for (let i = 0; i < 24; i++) { const a = Math.random() * Math.PI * 2, r = r0 + Math.random() * (r1 - r0), x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r; if (!blockedAt(x, y)) return { x, y }; }
  return { x: cx, y: cy };
}
function wfEnsure(map, initial) {
  const z = WF_ZONES[map]; if (!z) return;
  if (!state.wf) state.wf = {};
  const list = state.wf[map] || (state.wf[map] = []);
  while (list.length < z.n && initial) { const h = z.hub(), sp = wfFreeSpot(h.x, h.y, 40, 220); list.push(wfMake(map, sp.x, sp.y)); }
}
function wfRelease(w) {   // a wayfarer leaving the map lets go of whatever it was fighting (and the node it was walking to)
  wfDropNode(w);
  getMapEnemies().forEach(e => { if (e.wfTag === w.id) { e.wfTag = null; e.evading = true; e.inCombat = false; e.threat = {}; } });
}
function wfHuntTarget(w) {
  const p = getPlayer();
  let best = null, bd = 18 * TILE;
  for (const e of getMapEnemies()) {
    if (!e.alive || e.evading || e.inCombat || e.wfTag || e.tier !== 'normal' || e.kind === 'dummy' || e.kind === 'saboteur' || e.id === w.lastTgt) continue;
    if (e.level < w.level - 4 || e.level > w.level + 1) continue;
    if (p && Math.hypot(p.x - e.x, p.y - e.y) < 200) continue;   // leave the mobs you're about to pull alone
    const d = Math.hypot(e.x - w.x, e.y - w.y); if (d < bd) { bd = d; best = e; }
  }
  return best;
}
function wfStep(w, tx, ty, sp, dt) {
  const d = Math.hypot(tx - w.x, ty - w.y); if (d < 3) return true;
  const dx = (tx - w.x) / d * Math.min(d, sp * dt), dy = (ty - w.y) / d * Math.min(d, sp * dt), x0 = w.x, y0 = w.y;
  if (!blockedAt(w.x + dx, w.y)) w.x += dx; if (!blockedAt(w.x, w.y + dy)) w.y += dy;
  if (Math.abs(dx) > 0.2) w.facing = dx > 0 ? 1 : -1;
  w.animPhase += dt * 6;
  if (Math.hypot(w.x - x0, w.y - y0) < sp * dt * 0.25) w.stuck += dt; else w.stuck = Math.max(0, w.stuck - dt);
  return false;
}
function wfTakeHit(w, e) {
  w.hp -= Math.max(0.025, 0.05 + 0.012 * (e.level - w.level)) * (e.kind === 'husk' ? 1.2 : 1);
  if (onCam(w.x, w.y)) spawnText(w.x, w.y - 24, '-' + Math.max(1, Math.round(e.damage * 0.6)), '#94a3b8', 11);
  if (w.hp < 0.35 && w.healCd <= 0 && (w.cls === 'mender' || w.potion)) {
    if (w.cls === 'mender') w.healCd = 6; else w.potion = false;
    w.hp = Math.min(1, w.hp + 0.45); if (onCam(w.x, w.y)) burst(w.x, w.y - 6, '#86efac', 8, { angle: -Math.PI / 2, spread: 1.2, speed: 70 });
  }
  w.hp = Math.max(0.08, w.hp);   // the road is kind to its regulars: they win their own fights
}
function wfKill(w, e) {
  e._wfKill = true; handleEnemyDeath(e); e._wfKill = false;
  w.tgt = null; w.lastTgt = e.id; w.kills++; w.potion = true;
  w.mode = 'rest'; w.t = 3 + Math.random() * 4;
}
function updateWayfarers(dt) {
  const z = WF_ZONES[state.mapId]; if (!z) return;
  if (!state.wf || !state.wf[state.mapId]) wfEnsure(state.mapId, true);
  const list = state.wf[state.mapId];
  // refill: new faces arrive from the hub every couple of minutes
  if (list.length < z.n) { state.wfRefill = (state.wfRefill || 90) - dt; if (state.wfRefill <= 0) { state.wfRefill = 70 + Math.random() * 80; const h = z.hub(), sp = wfFreeSpot(h.x, h.y, 60, 240); const w = wfMake(state.mapId, sp.x, sp.y); wfSay(w, WF_SAY.arrive); list.push(w); } }
  for (let i = list.length - 1; i >= 0; i--) {
    const w = list[i];
    if (w.say && w.say.until < state.time) w.say = null;
    if (w.healCd > 0) w.healCd -= dt;
    w.life -= dt;
    if (w.mode !== 'fight') w.hp = Math.min(1, w.hp + 0.06 * dt);
    if (w.life <= 0 && w.mode !== 'fight') {   // moves on: vanishes once out of sight (with a goodbye if you're watching)
      if (!onCam(w.x, w.y, 40)) { wfRelease(w); list.splice(i, 1); continue; }
      if (!w.leaving) { w.leaving = true; wfSay(w, WF_SAY.bye); w.mode = 'walk'; const h = z.hub(); w.dest = { x: h.x + (Math.random() < 0.5 ? -1 : 1) * 900, y: h.y + 200 }; }
    }
    if (w.mode === 'rest') {
      w.t -= dt; w.animPhase += dt * 1.8;
      if (w.t <= 0) {
        if (!z.town && !w.leaving && w.gprof && Math.random() < 0.4) {   // v0.19: between hunts, gather
          const n = wfPickNode(w); if (n) { n.wfClaim = w.id; w.node = n.id; w.gT = null; w.mode = 'gather'; w.stuck = 0; continue; }
        }
        if (!z.town && !w.leaving && (w.kills % 5 !== 4 || w.restedAtHub)) {
          const e = wfHuntTarget(w);
          if (e) { w.tgt = e.id; w.mode = 'hunt'; w.restedAtHub = false; w.stuckN = 0; continue; }
        }
        // wander: back to the hub for a breather, or a stroll around town
        const h = z.hub(), sp = wfFreeSpot(h.x, h.y, 30, z.town ? 420 : 160); w.dest = sp; w.mode = 'walk'; w.restedAtHub = true;
      }
    } else if (w.mode === 'gather') {
      const n = state.nodes.find(q => q.id === w.node), p = getPlayer();
      // gave way: it's gone, you're on it (within 3 tiles), or someone else claimed it
      if (!n || n.respawn > 0 || n.wfClaim !== w.id || (p && Math.hypot(p.x - n.x, p.y - n.y) < 3 * TILE) || w.leaving) { wfDropNode(w); w.mode = 'rest'; w.t = 1 + Math.random() * 2; continue; }
      if (w.gT == null) {
        const sx = n.x + (w.x < n.x ? -18 : 18), sy = n.y + 4;
        if (!wfStep(w, sx, sy, 120, dt)) { if (w.stuck > 1.2) { w.stuck = 0; wfDropNode(w); w.mode = 'rest'; w.t = 1; } continue; }
        w.gT = 2.2; w.facing = n.x > w.x ? 1 : -1;
      }
      w.gT -= dt;
      if (onCam(n.x, n.y) && Math.random() < dt * 7) burst(n.x, n.y - 4, `rgb(${MAT_COLOR[MATS[n.mat].prof]})`, 1, { speed: 30, life: 0.5, vy: -26, size: 2 });
      if (w.gT <= 0) {
        n.respawn = 28; w.gathered++;
        if (onCam(n.x, n.y)) { spawnText(n.x, n.y - 22, `+${n.name}`, '#94a3b8', 11); if (Math.random() < 0.3) wfSay(w, WF_SAY[w.gprof], 2.6); }
        wfDropNode(w); w.mode = 'rest'; w.t = 2 + Math.random() * 4;
      }
    } else if (w.mode === 'walk') {
      if (wfStep(w, w.dest.x, w.dest.y, 130, dt) || w.stuck > 1.2) { w.stuck = 0; w.mode = 'rest'; w.t = z.town ? 6 + Math.random() * 10 : 8 + Math.random() * 12; }
    } else if (w.mode === 'hunt' || w.mode === 'fight') {
      const e = getMapEnemies().find(q => q.id === w.tgt);
      if (!e || !e.alive || e.evading || (e.inCombat && e.wfTag !== w.id) || (e.wfTag && e.wfTag !== w.id)) { w.tgt = null; w.mode = 'rest'; w.t = 1 + Math.random() * 2; continue; }
      const reach = CLASS_DEFS[w.cls].range < 100 ? 44 : 165, d = Math.hypot(e.x - w.x, e.y - w.y);
      if (d > reach) {
        wfStep(w, e.x, e.y, 140, dt);
        if (w.stuck > 1.2) { w.stuck = 0; w.stuckN++; w.lastTgt = e.id; if (e.wfTag === w.id) { e.wfTag = null; e.evading = true; } w.tgt = null; w.mode = 'rest'; w.t = 0.5;
          if (w.stuckN >= 3 && !onCam(w.x, w.y, 80)) { const h = z.hub(), sp = wfFreeSpot(h.x, h.y, 40, 160); w.x = sp.x; w.y = sp.y; w.stuckN = 0; } }
        continue;
      }
      if (w.mode === 'hunt') { w.mode = 'fight'; e.wfTag = w.id; w.atkT = 0.4; }
      w.facing = e.x > w.x ? 1 : -1; w.animPhase += dt * 3;
      w.atkT -= dt;
      if (w.atkT <= 0) {
        w.atkT = 1.4; if (CLASS_DEFS[w.cls].range < 100) startSwing(w, e);
        const hit = Math.max(1, Math.round(e.maxHp * (0.1 + Math.random() * 0.04) * Math.max(0.6, 1 + (w.level - e.level) * 0.08)));
        e.hp -= hit;
        if (onCam(e.x, e.y)) { spawnText(e.x + (Math.random() * 14 - 7), e.y - 24, String(hit), '#94a3b8', 11); burst(e.x, e.y, CLASS_DEFS[w.cls].color, 4, { speed: 80, life: 0.35 }); }
        if (w.cls === 'mender' && w.hp < 0.6 && w.healCd <= 0) { w.healCd = 6; w.hp = Math.min(1, w.hp + 0.3); }
        if (e.hp <= 0) wfKill(w, e);
      }
    }
  }
}
// invite a wayfarer you're standing next to
function inviteWayfarer(id) {
  const list = (state.wf && state.wf[state.mapId]) || [], w = list.find(q => q.id === id); if (!w) return;
  if (state.party.length >= MAX_PARTY) { wfSay(w, WF_SAY.full); showToast('Your party is full (5).'); return; }
  if (w.mode === 'fight') { wfSay(w, WF_SAY.busy, 2); return; }
  const diff = w.level - state.level;
  if (diff > 4) { wfSay(w, WF_SAY.green); Sfx.play('ui_error'); return; }
  if (diff < -4) { wfSay(w, WF_SAY.low); Sfx.play('ui_error'); return; }
  wfRelease(w); list.splice(list.indexOf(w), 1);
  const m = createMember(w.cls, w.x, w.y, { id: w.id, spec: rnd(TREES[w.cls]).id, name: w.name, look: w.look, tier: 'wayfarer', level: w.level,
    hpMul: +(0.92 + Math.random() * 0.16).toFixed(2), powMul: +(0.92 + Math.random() * 0.16).toFixed(2), share: TIERS.wayfarer.share,
    wfUntil: state.playTime + (20 + Math.random() * 20) * 60, wfWipes: 0 });
  state.party.push(m); recalcPartyMaxStats(false); m.hp = getMemberStats(m).maxHp; partyFramesKey = '';
  wfSay(m, WF_SAY.join); Sfx.play('hire');
  showToast(`🤝 ${m.name} (Wayfarer, Lv ${m.level} ${CLASS_DEFS[m.cls].name}) joins you · free, takes 28% of gold & loot · stays a while`);
  saveGame(false);
}
// a party wayfarer heads off: back into the world if you're on an open map
function wayfarerLeave(m, why) {
  state.party = state.party.filter(p => p !== m); partyFramesKey = '';
  if (state.selectedAllyId === m.id) state.selectedAllyId = null;
  if (WF_ZONES[state.mapId] && m.hp > 0) {
    if (!state.wf) state.wf = {}; const list = state.wf[state.mapId] || (state.wf[state.mapId] = []);
    const w = wfMake(state.mapId, m.x, m.y); Object.assign(w, { id: m.id, name: m.name, cls: m.cls, look: m.look, level: m.level, life: 90, mode: 'rest', t: 3 });
    wfSay(w, WF_SAY[why] || WF_SAY.time, 4); list.push(w);
  }
  showToast(`👋 ${m.name} (Wayfarer) leaves the party${why === 'wipe' ? ' after one wipe too many' : why === 'dismiss' ? '' : ': their time on the road with you is up'}.`);
  saveGame(false);
}
function checkWayfarerParty() {
  if (isInstance(state.mapId)) return;   // never abandon you mid-dungeon
  const fighting = getMapEnemies().some(e => e.alive && e.inCombat && !e.wfTag);
  if (fighting) return;
  for (const m of hirelings()) if (m.tier === 'wayfarer' && m.hp > 0 && ((m.wfWipes || 0) >= 2 || state.playTime > (m.wfUntil || 0))) wayfarerLeave(m, (m.wfWipes || 0) >= 2 ? 'wipe' : 'time');
}
function drawSayBubble(o) {
  if (!o.say || o.say.until < state.time) return;
  ctx.font = '700 10px Inter'; ctx.textAlign = 'center';
  const tw = ctx.measureText(o.say.text).width + 12, bx = o.x - tw / 2, by = o.y - 66;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.92)'; ctx.fillRect(bx, by, tw, 17); ctx.strokeStyle = '#2dd4bf'; ctx.lineWidth = 1; ctx.strokeRect(bx + 0.5, by + 0.5, tw - 1, 16);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.92)'; ctx.beginPath(); ctx.moveTo(o.x - 4, by + 17); ctx.lineTo(o.x + 4, by + 17); ctx.lineTo(o.x, by + 22); ctx.fill();
  ctx.fillStyle = '#e2e8f0'; ctx.fillText(o.say.text, o.x, by + 12);
}
function drawWayfarer(w) {
  if (w.mode === 'gather' && w.gT != null) {   // v0.19: kneel at the node (squashed from the feet) with a bobbing tool
    ctx.save(); ctx.translate(w.x, w.y + 22); ctx.scale(1, 0.84); ctx.translate(-w.x, -(w.y + 22)); drawPartyMember(w); ctx.restore();
    const b = Math.abs(Math.sin(state.time * 7)) * 5; ctx.font = '12px Inter'; ctx.textAlign = 'center';
    ctx.fillText(w.gprof === 'mining' ? '⛏️' : w.gprof === 'herbalism' ? '🌿' : '✨', w.x + w.facing * 14, w.y - 4 - b);
  } else drawPartyMember(w);
  ctx.fillStyle = '#5eead4'; ctx.font = '700 9px Inter'; ctx.textAlign = 'center';
  ctx.fillText(`Wayfarer · Lv ${w.level}`, w.x, w.y + 28);
  if (w.mode === 'fight' && w.hp < 0.999) { ctx.fillStyle = 'rgba(2, 6, 23, 0.8)'; ctx.fillRect(w.x - 15, w.y - 44, 30, 4); ctx.fillStyle = '#2dd4bf'; ctx.fillRect(w.x - 15, w.y - 44, 30 * w.hp, 4); }
  drawSayBubble(w);
}

// ==================== HEARTHSTONE ====================
const HEARTH_CD = 300, HEARTH_CAST = 6;
function useHearthstone() {
  const p = getPlayer(); if (!p || p.hp <= 0 || state.playerCast) return;
  if (state.hearth.cd > 0) { showToast(`🏠 Hearthstone ready in ${fmtTime(state.hearth.cd)}`); return; }
  if (getMapEnemies().some(e => e.alive && e.inCombat)) { showToast('🏠 Can’t use your Hearthstone in combat.'); return; }
  Sfx.play('hearth_cast');
  state.playerCast = { special: 'hearth', timer: 0, duration: HEARTH_CAST, name: `Hearthstone → ${INNS[state.hearth.bind].name}` };
}
function finishHearth() {
  const inn = INNS[state.hearth.bind]; state.hearth.cd = HEARTH_CD; Sfx.play('teleport'); levelBeam(getPlayer(), true);
  spawnParticles(getPlayer().x, getPlayer().y, '#38bdf8', 22);
  state.currentInn = state.hearth.bind; transitionToMap('inn', INN_L.entry.x, INN_L.entry.y);
}
const fmtTime = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

function stalkerPounce(e, v) {
  const a = Math.atan2(v.y - e.y, v.x - e.x), fx0 = e.x, fy0 = e.y;
  e.x = v.x - Math.cos(a) * 30; e.y = v.y - Math.sin(a) * 30; e.facing = Math.cos(a) > 0 ? 1 : -1;
  damagePartyMember(v, e.damage * (e.tier === 'rare' ? 1.6 : 1.45));
  const l = state.tgLog || (state.tgLog = {}); l.pounce = (l.pounce || 0) + 1;
  spawnText(e.x, e.y - 36, 'POUNCE!', '#e2e8f0', 13); burst(fx0, fy0 + 10, '#cbd5e1', 10, { speed: 90, glow: false, life: 0.5 }); shake(2, 0.15);
  showTip('pounce');
}
const RESPAWN_CLEAR = 10 * TILE, RESPAWN_CALM = 6;   // respawns wait for you to leave, then stay calm briefly
function updateEnemy(e, dt) {
  if (!e.alive) {
    e.respawnTimer -= dt;
    if (e.respawnTimer <= 0) {
      // no pop-ins: wait until nobody in the party is near the spawn point (~10 tiles)
      if (e.map === state.mapId && state.party.some(m => m.hp > 0 && Math.hypot(m.x - e.homeX, m.y - e.homeY) < RESPAWN_CLEAR)) { e.respawnTimer = 1; return; }
      e.alive = true; e.hp = e.maxHp; e.x = e.homeX; e.y = e.homeY;
      if (e._scaled) { e.maxHp = Math.round(e.maxHp / e._scaled); e._scaled = 0; }
      e.hp = e.maxHp; e.inCombat = false; e.evading = false; e.threat = {}; e.cast = null; e.calm = RESPAWN_CALM; e.picked = false;
      e.burnTimer = 0; e.burnDmg = 0; e.burnSrc = null; e.slowTimer = 0; e.stunTimer = 0; e.wfTag = null;
    }
    return;
  }
  if (e.calm > 0) e.calm -= dt;
  if (e.tier !== 'normal') {
    if (e.inCombat && !e._scaled) { const k = 1 + 0.5 * Math.max(0, state.party.filter(m => m.hp > 0).length - 1); e._scaled = k; e.maxHp = Math.round(e.maxHp * k); e.hp = Math.round(e.hp * k); }
    else if (!e.inCombat && e._scaled) { e.maxHp = Math.round(e.maxHp / e._scaled); e.hp = Math.min(e.maxHp, Math.round(e.hp / e._scaled)); e._scaled = 0; }
  }
  e.animPhase += dt * 2.5;
  if (e.firstSpecial) { if (e.inCombat && !e._fought) { e._fought = true; e.specialTimer = e.firstSpecial + Math.random() * 2; } else if (!e.inCombat) e._fought = false; }
  if (e.cast && !e._castWas && onCam(e.x, e.y)) Sfx.play('enemy_cast');
  e._castWas = !!e.cast;
  if (e.kind === 'dummy') { e.inCombat = false; e.threat = {}; e.cast = null; e.hp = Math.min(e.maxHp, e.hp + e.maxHp * 0.04 * dt); return; }
  if (e.wfTag) {   // v0.15: fighting a wayfarer (not your fight)
    const w = wfById(e.wfTag);
    if (!w || w.mode !== 'fight' || Math.hypot(e.x - e.homeX, e.y - e.homeY) > 14 * TILE) { e.wfTag = null; e.evading = true; e.inCombat = false; e.threat = {}; return; }
    e.inCombat = false; e.cast = null; e.threat = {};
    const d = dist(e, w);
    if (d > 40) { const sp = 100 * dt, dx = (w.x - e.x) / d * sp, dy = (w.y - e.y) / d * sp; if (!blockedAt(e.x + dx, e.y)) e.x += dx; if (!blockedAt(e.x, e.y + dy)) e.y += dy; if (Math.abs(dx) > 0.1) e.facing = dx > 0 ? 1 : -1; }
    else { e.attackTimer -= dt; if (e.attackTimer <= 0) { e.attackTimer = 1.65; startSwing(e, w); if (onCam(w.x, w.y)) hitFlash(w, e); wfTakeHit(w, e); } }
    return;
  }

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
  if (e.dormant) { e.inCombat = false; e.threat = {}; return; }   // v0.18: Aurel watches until the Auger falls
  if (e.kind === 'drawcell') {   // crawls to Prest; if it reaches him it feeds him and pops
    const b = enemyById[e.boss];
    if (!b || !b.alive || !b.inCombat) { e.alive = false; e.hp = 0; return; }
    const dx = b.x - e.x, dy = b.y - e.y, d = Math.hypot(dx, dy), sp = (e.slowTimer > 0 ? 30 : 56) * (e.hard ? 1.15 : 1) * dt;
    if (d < 42) {
      const amt = Math.round(b.maxHp * (e.hard ? 0.08 : 0.06)); b.hp = Math.min(b.maxHp, b.hp + amt);
      spawnText(b.x, b.y - 52, `+${amt} · fed a draw-cell`, '#67e8f9', 14); const l = state.tgLog || (state.tgLog = {}); l.fed = (l.fed || 0) + 1; burst(b.x, b.y - 10, '#59e6ff', 20, { speed: 160 }); Sfx.play('zap');
      e.alive = false; e.hp = 0; if (state.targetEnemyId === e.id) state.targetEnemyId = null; return;
    }
    e.x += dx / d * sp; e.y += dy / d * sp; e.facing = dx > 0 ? 1 : -1; e.animPhase += dt * 4; return;
  }

  if (!e.inCombat) {
    // Only HOSTILE (Red) mobs aggro on proximity (~4.5 tiles = 144px)
    if (e.disposition === 'hostile' && !devOn('ghost') && !(e.calm > 0)) {
      const aggroR = e.tier === 'boss' ? 200 : 144;
      for (const m of state.party) {
        const hid = m.id === 'main' && state.stealth, r = hid ? (e.tier === 'boss' ? 52 : 38) : aggroR;
        if (m.hp > 0 && dist(e, m) < r) { e.inCombat = true; e.threat[m.id] = 10; if (hid) { breakStealth('caught'); spawnText(e.x, e.y - 34, '!', '#f87171', 18); } break; }
      }
    }
    e.patrolTimer -= dt;
    if (e.patrolTimer <= 0) { e.patrolAngle = Math.random() * Math.PI * 2; e.patrolTimer = 2 + Math.random() * 2.5; }
    const dx = Math.cos(e.patrolAngle) * 24 * dt, dy = Math.sin(e.patrolAngle) * 24 * dt;
    if (Math.hypot(e.x + dx - e.homeX, e.y + dy - e.homeY) < 60) { e.x += dx; e.y += dy; if (Math.abs(dx) > 0.1) e.facing = dx > 0 ? 1 : -1; }
    return;
  }

  if (devOn('ghost')) { e.inCombat = false; e.evading = true; e.cast = null; e.threat = {}; return; }
  // Trigger EVADE if pulled > 14 tiles (448px) from home (dungeon bosses: their whole room)
  if (Math.hypot(e.x - e.homeX, e.y - e.homeY) > (e.leash || 14 * TILE)) {
    e.evading = true; e.inCombat = false; e.cast = null; e.threat = {}; if (e.script) mdBossReset(e);
    spawnText(e.x, e.y - 34, 'EVADE', '#cbd5e1', 14);
    if (state.targetEnemyId === e.id) state.targetEnemyId = null;
    return;
  }

  if (e.cast) {
    e.cast.timer += dt;
    if (e.cast.timer >= e.cast.duration) {
      if (e.cast.onDone) { e.cast.onDone(e); if (e.tier === 'boss') { const l = state.tgLog || (state.tgLog = {}); l.landed = (l.landed || 0) + 1; } }
      else if (e.cast.type === 'volley') {
        const vr = e.tier === 'boss' ? 340 : 260;
        state.party.forEach(m => { if (m.hp > 0 && dist(e, m) < vr) damagePartyMember(m, e.damage * (e.tier === 'boss' ? 1.45 : 1.2) * (e.abilMul || 1)); });
        spawnText(e.x, e.y - 40, (e.cast.name || 'Blight Volley').toUpperCase() + '!', '#a3e635', 15); ring(e.x, e.y + 8, '#9be22e', 10, vr, 0.5, 5);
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

  if (e.script) { if (BOSS_AI[e.script](e, dt, target)) return; }
  else if (e.tier === 'boss') {
    e.aoeTimer -= dt;
    if (e.aoeTimer <= 0) {
      e.aoeTimer = 9.5;
      tgPush({ x: target.x, y: target.y, radius: 95, duration: 2.2, damage: e.damage * 2.35 * (e.abilMul || 1), owner: e.id });
      spawnText(e.x, e.y - 46, 'EARTHSHATTER — MOVE!', '#ef4444', 15);
    }
    e.specialTimer -= dt;
    if (e.specialTimer <= 0) { e.specialTimer = 11; e.cast = { name: 'Blight Volley', timer: 0, duration: 2.6, type: 'volley' }; return; }
  } else if (e.kind === 'saboteur') {
    e.specialTimer -= dt;
    if (e.specialTimer <= 0) { e.specialTimer = 5.5; e.cast = { name: 'Blasting Charge', timer: 0, duration: 3.2, type: 'strike' }; showTip('interrupt'); return; }
  } else if (e.tier === 'rare') {
    if (e.pounce) { e.aoeTimer = (e.aoeTimer > 50 ? 6 : e.aoeTimer) - dt; if (e.aoeTimer <= 0) { e.aoeTimer = 12; const v = partyAlive().sort((a, b) => dist(b, e) - dist(a, e))[0]; if (v && dist(v, e) > 70) { stalkerPounce(e, v); return; } } }
    e.specialTimer -= dt;
    if (e.specialTimer <= 0) { e.specialTimer = 9; e.cast = { name: e.castName || 'Rending Howl', timer: 0, duration: e.castType === 'volley' ? 2.8 : 2.3, type: e.castType || 'strike' }; return; }
  } else if (e.kind === 'stoker') {   // teaches red ground: a scoop of burning coal lands where you stand
    e.specialTimer -= dt;
    if (e.specialTimer <= 0) {
      e.specialTimer = (e.hard ? 6 : 7.5) * (0.85 + Math.random() * 0.3); const v = rnd(partyAlive());
      if (v) { tgPush({ x: v.x, y: v.y + 8, radius: 62, duration: e.hard ? 1.4 : 1.7, damage: e.damage * 1.8, owner: e.id }); spawnText(e.x, e.y - 36, 'COAL TOSS!', '#fdba74', 12); showTip('telegraph'); }
    }
  } else if (e.kind === 'smelter' || e.ai === 'pour') {   // pours a ladle of slag where someone stands: step off the red ground
    e.specialTimer -= dt;
    if (e.specialTimer <= 0) {
      e.specialTimer = 7 * (0.85 + Math.random() * 0.3); const v = rnd(partyAlive());
      if (v) { tgPush({ x: v.x, y: v.y + 8, radius: 64, duration: 1.7, damage: e.damage * 1.9, owner: e.id }); spawnText(e.x, e.y - 36, e.aiText || 'SLAG POUR!', e.aiCol || '#fb923c', 12); showTip('telegraph'); }
    }
  } else if (e.kind === 'stalker' || e.ai === 'pounce') {   // leaps on whoever stands furthest back (usually your healer), then the tank has to pull it off
    e.specialTimer -= dt;
    if (e.specialTimer <= 0) {
      e.specialTimer = 10 * (0.85 + Math.random() * 0.3);
      const v = partyAlive().sort((a, b) => dist(b, e) - dist(a, e))[0];
      if (v && dist(v, e) > 70 && dist(v, e) < 340) { stalkerPounce(e, v); return; }
    }
  } else if (e.kind === 'driller' || e.ai === 'gas') {   // v0.18 firedamp: a gas pocket under its target that goes up a few seconds later
    e.gasT -= dt;
    if (e.gasT <= 0) { e.gasT = (e.hard ? 7.5 : 9) * (0.8 + Math.random() * 0.4); tgPush({ x: target.x, y: target.y + 8, radius: 58, duration: 3.0, damage: e.damage * 1.9, owner: e.id }); spawnText(e.x, e.y - 40, e.aiText || 'FIREDAMP!', '#9be22e', 12); }
    if (e.special) {}
  } else if (e.kind === 'celltech' || e.ai === 'mend') {   // mends a hurt ally (bosses too) unless interrupted
    e.specialTimer -= dt;
    if (e.specialTimer <= 0) {
      const hurt = getMapEnemies().filter(o => o.alive && o !== e && o.inCombat && o.kind !== 'drawcell' && o.hp < o.maxHp * 0.85 && dist(o, e) < 440).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
      if (hurt) {
        e.specialTimer = e.hard ? 6.5 : 8;
        e.cast = { name: e.aiText || 'Mend Cell', timer: 0, duration: e.hard ? 2.0 : 2.4, type: 'special', onDone: () => {
          if (!hurt.alive) return; const amt = Math.round(hurt.maxHp * (hurt.tier === 'boss' ? 0.07 : 0.3)); hurt.hp = Math.min(hurt.maxHp, hurt.hp + amt);
          spawnText(hurt.x, hurt.y - 46, `+${amt}`, '#4ade80', 14); burst(hurt.x, hurt.y, '#86efac', 12, { angle: -Math.PI / 2, spread: 1.2, speed: 70 }); Sfx.play('heal');
        } };
        return;
      }
      e.specialTimer = 1.5;
    }
  } else if (e.special) {
    e.specialTimer -= dt;
    if (e.specialTimer <= 0) { e.specialTimer = e.special.every * (0.8 + Math.random() * 0.4); e.cast = { name: e.special.name, timer: 0, duration: e.special.dur, type: 'strike' }; return; }
  }

  const d = dist(e, target), reach = e.ranged || 42;
  if (e.stationary) {   // v0.18 the Auger doesn't move; it grinds whatever stands next to it
    if (d <= 100) { e.attackTimer -= dt; if (e.attackTimer <= 0) { e.attackTimer = 1.65; hitFlash(target, e); damagePartyMember(target, e.damage); } }
    return;
  }
  if (d > reach) {
    const sp = e.slowTimer > 0 ? 60 : e.fast ? 150 : 112;
    const dx = ((target.x - e.x) / d) * sp * dt, dy = ((target.y - e.y) / d) * sp * dt;
    if (LAYOUTS[e.map]) {   // walled maps: slide along walls; if fully stuck (a slag channel, rubble), sidestep along it until clear
      const x0 = e.x, y0 = e.y, ok = (x, y) => !dgBlocked(e.map, x, y);   // v0.16.1: boss doors bar enemies too, so a boss can't follow someone out of its room
      if (ok(e.x + dx, e.y)) e.x += dx; if (ok(e.x, e.y + dy)) e.y += dy;
      if (Math.abs(e.x - x0) + Math.abs(e.y - y0) < 0.05) {
        e._side = e._side || (Math.random() < 0.5 ? 1 : -1);
        let sx = -dy * e._side, sy = dx * e._side;
        if (!ok(e.x + sx, e.y + sy)) { e._side = -e._side; sx = -sx; sy = -sy; }
        if (ok(e.x + sx, e.y + sy)) { e.x += sx; e.y += sy; }
      } else if (Math.random() < 0.01) e._side = 0;
    }
    else if ((e.map === 'anvil_reaches' || e.map === 'ashen_quarry') && e.map === state.mapId) { if (!blockedAt(e.x + dx, e.y)) e.x += dx; if (!blockedAt(e.x, e.y + dy)) e.y += dy; }
    else { e.x += dx; e.y += dy; }
    if (Math.abs(dx) > 0.1) e.facing = dx > 0 ? 1 : -1;
  } else {
    e.attackTimer -= dt;
    if (e.attackTimer <= 0) { e.attackTimer = 1.65; if (e.ranged) { addFx({ type: 'line', a: e, b: target, dur: 0.15, color: e.kind === 'aurel' ? '#b8d4ff' : '#fde68a' }); Sfx.play('bow'); damagePartyMember(target, e.damage * 0.85); } else { startSwing(e, target); hitFlash(target, e); damagePartyMember(target, e.damage); } }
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

// ---- v0.15.1 melee swings: a quick lunge toward the target and a slash arc (party) or strike flash (enemies)
const SWING_T = 0.26;
function startSwing(a, t) { if (!a || !t) return; a.swingT = SWING_T; a.swingA = Math.atan2(t.y - a.y, t.x - a.x); if (Math.abs(t.x - a.x) > 2) a.facing = t.x > a.x ? 1 : -1; }
const swingP = a => a.swingT > 0 ? 1 - a.swingT / SWING_T : -1;   // 0..1 while swinging
const lunge = a => { const p = swingP(a); if (p < 0) return [0, 0]; const k = Math.sin(p * Math.PI) * 7; return [Math.cos(a.swingA) * k, Math.sin(a.swingA) * k * 0.6]; };
function tickSwings(dt) {
  state.party.forEach(m => { if (m.swingT > 0) m.swingT -= dt; });
  wfList().forEach(w => { if (w.swingT > 0) w.swingT -= dt; });
  getMapEnemies().forEach(e => { if (e.swingT > 0) e.swingT -= dt; });
  if (state.hitFx) state.hitFx = state.hitFx.filter(h => (h.t -= dt) > 0);
}
function hitFlash(victim, e) { (state.hitFx || (state.hitFx = [])).push({ x: victim.x, y: victim.y - 8, a: Math.atan2(victim.y - e.y, victim.x - e.x), t: 0.18, big: e.tier !== 'normal' }); }
function drawSlash(m) {   // white crescent swept across the front of a melee swing
  const p = swingP(m); if (p < 0) return;
  const a = m.swingA, cx = m.x + Math.cos(a) * 6, cy = m.y - 6 + Math.sin(a) * 4, r = 33;
  const a0 = a - 1.25, a1 = a0 + 2.5 * Math.min(1, p * 1.7), fade = 1 - Math.max(0, p - 0.45) / 0.55;
  ctx.save(); ctx.lineCap = 'round';
  ctx.strokeStyle = `rgba(15, 23, 42, ${0.35 * fade})`; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(cx, cy, r, a0, a1); ctx.stroke();   // dark rim so it reads on grass and snow
  ctx.strokeStyle = `rgba(255, 255, 255, ${0.95 * fade})`; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(cx, cy, r, a0, a1); ctx.stroke();
  ctx.strokeStyle = `rgba(186, 230, 253, ${0.7 * fade})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, r - 7, a0 + 0.25, a1); ctx.stroke();
  ctx.fillStyle = `rgba(255, 255, 255, ${fade})`; ctx.beginPath(); ctx.arc(cx + Math.cos(a1) * r, cy + Math.sin(a1) * r, 3.5, 0, Math.PI * 2); ctx.fill();   // the blade's leading edge
  ctx.restore();
}
function drawHitFx() {
  if (!state.hitFx) return;
  ctx.save(); ctx.lineCap = 'round';
  state.hitFx.forEach(h => {   // three short claw/strike lines across the victim
    const k = h.t / 0.18, L = h.big ? 16 : 11; ctx.strokeStyle = `rgba(254, 226, 226, ${k})`; ctx.lineWidth = h.big ? 3 : 2;
    const px = -Math.sin(h.a), py = Math.cos(h.a);
    for (let i = -1; i <= 1; i++) { const ox = px * i * 6, oy = py * i * 6; ctx.beginPath(); ctx.moveTo(h.x + ox - Math.cos(h.a + 0.5) * L, h.y + oy - Math.sin(h.a + 0.5) * L); ctx.lineTo(h.x + ox + Math.cos(h.a + 0.5) * L, h.y + oy + Math.sin(h.a + 0.5) * L); ctx.stroke(); }
  });
  ctx.restore();
}

// Sprite strips: 1 frame, 2 frames (walk), or 3+ frames (frame 3 = attack pose, shown during a swing). Frames are square.
function drawSpriteOrFallback(assetKey, x, y, drawW, drawH, facing, animPhase, fallbackFn, attacking = false) {
  const img = typeof assetKey === 'string' ? AssetManager.get(assetKey) : assetKey;
  if (!img) { fallbackFn(); return; }
  const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
  const frames = iw >= ih * 1.8 ? Math.max(2, Math.round(iw / ih)) : 1;
  const frameW = Math.floor(iw / frames);
  const frameIdx = attacking && frames >= 3 ? 2 : frames >= 2 ? (Math.floor(animPhase) % 2) : 0;
  ctx.save(); ctx.translate(Math.round(x), Math.round(y));
  if (facing < 0) ctx.scale(-1, 1);
  ctx.drawImage(img, frameIdx * frameW, 0, frameW, ih, -drawW / 2, -drawH / 2, drawW, drawH);
  ctx.restore();
}

// ---- v0.21 Atmosphere hooks: props cast sun shadows while the terrain pass draws them; lamps and fires add light
// light: [height up the sprite (0-1), reach at 2x, "r, g, b", strength, flickers]
const PROP_LIGHT = {
  prop_lamp: [0.85, 130, '255, 196, 130', 1], prop_minelamp: [0.8, 110, '255, 190, 110', 1, true], prop_smelter: [0.3, 150, '255, 140, 60', 1, true],
  prop_aq_lamptower: [0.87, 180, '207, 232, 255', 1], prop_tv_forge: [0.4, 140, '255, 140, 60', 1, true], prop_tv_lamprack: [0.7, 100, '255, 196, 130', 0.8, true],
  prop_healshrine: [0.5, 120, '110, 231, 183', 0.8], prop_glowshroom: [0.5, 70, '190, 242, 100', 0.7], prop_signalbox: [0.75, 70, '255, 190, 110', 0.7],
};
const NO_SHADE = new Set(['prop_inn_rug', 'prop_tv_herbbed', 'prop_tv_herbbed_b', 'prop_glowshroom', 'prop_cavemouth', 'prop_liftplat', 'prop_chute', 'prop_bones']);
// lit windows after dark: [reach, "r, g, b", strength, share of these buildings lit, flickers]
const BLD_LIGHT = {};
['prop_tavern', 'prop_vale_inn', 'prop_bh_inn', 'prop_aq_inn', 'prop_canteen', 'prop_lodge'].forEach(k => { BLD_LIGHT[k] = [150, '255, 196, 120', 1, 1]; });
['prop_store', 'prop_bh_store', 'prop_aq_store', 'prop_apothecary', 'prop_tv_workshop', 'prop_tv_hall', 'prop_bh_hall', 'prop_aq_command', 'prop_st_office', 'prop_tv_cottage', 'prop_cabin', 'prop_mill'].forEach(k => { BLD_LIGHT[k] = [120, '255, 200, 130', 0.85, 1]; });
['prop_house_0', 'prop_house_1', 'prop_house_2', 'prop_bh_house_0', 'prop_bh_house_1', 'prop_st_bunk'].forEach(k => { BLD_LIGHT[k] = [100, '255, 200, 130', 0.8, 0.65]; });
BLD_LIGHT.prop_forge = [170, '255, 140, 60', 1, 1, true];
// v0.21.1 chimney tops (share of the building's width, height) for daytime smoke
const CHIMNEY = { prop_house_0: [0.81, 0.06], prop_house_1: [0.81, 0.06], prop_house_2: [0.81, 0.06], prop_tavern: [0.82, 0.04], prop_forge: [0.8, 0.05],
  prop_tv_cottage: [0.77, 0.03], prop_vale_inn: [0.83, 0.03], prop_tv_hall: [0.84, 0.03], prop_cabin: [0.77, 0.04], prop_lodge: [0.85, 0.03], prop_tv_workshop: [0.8, 0.03],
  prop_bh_house_0: [0.78, 0.03], prop_bh_house_1: [0.22, 0.03], prop_bh_inn: [0.8, 0.03], prop_canteen: [0.82, 0.03], prop_st_bunk: [0.86, 0.04], prop_aq_inn: [0.89, 0.03] };
const ATMO_MAPS = new Set(['ironhearth', 'hearthgate', 'whispering_woods', 'thornmere', 'anvil_reaches', 'ashen_quarry']);
let atmoTerrain = false;   // true only while renderMapTerrain runs: props drawn then cast inline shadows
const treeKey = t => (t.pine ? (t.snow && t.big ? 'prop_pine_snow' : t.big ? 'prop_pine_l' : 'prop_pine_s') : t.big ? 'prop_tree_l' : 'prop_tree_s');

function drawProp(key, cx, bottomY, scale = 2) {
  const img = AssetManager.get(key); if (!img) return false;
  const w = img.naturalWidth * scale, h = img.naturalHeight * scale;
  if (atmoTerrain && !NO_SHADE.has(key) && Atmo.shadeOn() && onCam(cx, bottomY, w + h)) Atmo.dropShadow(ctx, img, Math.round(cx - w / 2), Math.round(bottomY) - 2, w, h);
  const L = PROP_LIGHT[key]; if (L) Atmo.addLight(cx, bottomY - h * L[0], L[1] * scale / 2, L[2], L[3], L[4]);
  if (key === 'prop_smelter' || key === 'prop_tv_forge') Atmo.addSparks(cx, bottomY - h * 0.45);
  ctx.drawImage(img, Math.round(cx - w / 2), Math.round(bottomY - h), w, h); return true;
}

const T2 = r => [r.x1 * TILE, r.y1 * TILE, (r.x2 - r.x1) * TILE, (r.y2 - r.y1) * TILE];
function drawBuilding(b) {
  if (b.x > state.camera.x + canvas.width || b.x + b.w < state.camera.x || b.y > state.camera.y + canvas.height || b.y + b.h < state.camera.y - 24) return;
  const img = AssetManager.get(b.key);
  if (img && atmoTerrain) Atmo.dropShadow(ctx, img, b.x, b.y + b.h - 4, b.w, b.h);
  if (CHIMNEY[b.key]) Atmo.addSmoke(b.x + b.w * CHIMNEY[b.key][0], b.y + b.h * CHIMNEY[b.key][1]);
  if (b.key === 'prop_forge') Atmo.addSparks(b.x + b.w * 0.5, b.y + b.h * 0.72);
  const BL = BLD_LIGHT[b.key];
  if (BL && (BL[3] >= 1 || ((b.x * 7 + b.y * 13) % 100) / 100 < BL[3])) Atmo.addLight(b.x + b.w / 2, b.y + b.h * 0.75, BL[0], BL[1], BL[2], BL[4]);
  if (img) ctx.drawImage(img, b.x, b.y, b.w, b.h);
  else { ctx.fillStyle = '#3b2a20'; ctx.fillRect(b.x, b.y, b.w, b.h); ctx.strokeStyle = '#a16207'; ctx.lineWidth = 2; ctx.strokeRect(b.x, b.y, b.w, b.h); }
  if (b.label) {
    ctx.font = '800 10px Inter'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(2, 6, 23, 0.85)';
    ctx.strokeText(b.label, b.x + b.w / 2, b.y - 5); ctx.fillStyle = b.color || '#fde68a'; ctx.fillText(b.label, b.x + b.w / 2, b.y - 5);
  }
}
const onCam = (x, y, pad = 60) => x > state.camera.x - pad && x < state.camera.x + canvas.width + pad && y > state.camera.y - pad && y < state.camera.y + canvas.height + pad;

function renderThornmere(map) {
  drawTiledArea('tile_vale_grass', 0, 0, map.w, map.h, '#4a6a2e', 32);
  TV_FIELDS.forEach(f => drawTiledArea(f.blight ? 'tile_field_blight' : 'tile_field', ...T2(f), f.blight ? '#5a5040' : '#8a7a3a', 32));
  drawTiledArea('tile_blight', ...T2(TV_SEEP), '#3d4a2e', 32);
  drawTiledArea('tile_gravel', ...T2(TV_YARD), '#3d3a3a', 32);
  TV_TRACKS.forEach(ty => drawTiledArea('tile_rail', TV_YARD.x1 * TILE, ty * TILE, (TV_YARD.x2 - TV_YARD.x1) * TILE, TILE, '#5a4a3a', 32));
  const ry = TV_RIVER.y1 * TILE, rh = (TV_RIVER.y2 - TV_RIVER.y1) * TILE;
  if (onCam(state.camera.x + 10, ry, rh + 40)) {
    drawTiledArea('tile_water', 0, ry, map.w, rh, '#2a5a78', 32);
    ctx.fillStyle = 'rgba(58, 74, 36, 0.85)'; ctx.fillRect(state.camera.x - 40, ry - 5, canvas.width + 80, 5); ctx.fillRect(state.camera.x - 40, ry + rh, canvas.width + 80, 5);
    ctx.fillStyle = 'rgba(159, 214, 234, 0.25)'; const sh = (state.time * 30) % 64;
    for (let x = Math.floor(state.camera.x / 64) * 64; x < state.camera.x + canvas.width + 64; x += 64) ctx.fillRect(x + sh, ry + rh * 0.35 + ((x / 64) % 2) * 22, 18, 2);
  }
  TV_ROADS.forEach(r => drawTiledArea('tile_path', ...T2(r), '#6b5638', 32));
  drawTiledArea('tile_plaza', ...T2(TV_SQUARE), '#a89878', 32);
  TV_BRIDGES.forEach(b => {
    const bx = (b.x1 - 0.4) * TILE, bw = (b.x2 - b.x1 + 0.8) * TILE, by = ry - 10, bh = rh + 20;
    if (!onCam(bx + bw / 2, by + bh / 2, 200)) return;
    drawTiledArea('tile_bridge', bx, by, bw, bh, '#8a6440', 32);
    ctx.fillStyle = '#4a3020'; ctx.fillRect(bx - 4, by, 6, bh); ctx.fillRect(bx + bw - 2, by, 6, bh);
    for (let y = by; y < by + bh; y += 24) { ctx.fillStyle = '#6a4a30'; ctx.fillRect(bx - 6, y, 10, 6); ctx.fillRect(bx + bw - 4, y, 10, 6); }
  });
  // the Seep's Fallow pools
  const gp = 0.55 + Math.sin(state.time * 2.4) * 0.2;
  TV_POOLS.forEach(([x, y, r]) => {
    if (!onCam(x * TILE, y * TILE, r + 20)) return;
    Atmo.addLight(x * TILE, y * TILE, r * 2, '155, 226, 46', 0.5);
    ctx.fillStyle = `rgba(155, 226, 46, ${0.32 * gp})`; ctx.beginPath(); ctx.ellipse(x * TILE, y * TILE, r, r * 0.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(95, 158, 26, 0.9)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = 'rgba(212, 255, 122, 0.5)'; ctx.fillRect(x * TILE - r * 0.3 + Math.sin(state.time + x) * 6, y * TILE - 3, 6, 2);
  });
  ctx.textAlign = 'center';
  // Millward Yard: signal hut, crates, and Osk's coal chute on the depot's west wall
  drawProp('prop_signalbox', TV_SIGNAL.x, TV_SIGNAL.y);
  if (onCam(99.1 * TILE, 60 * TILE, 120)) drawProp('prop_chute', 99.1 * TILE, 60.9 * TILE, 1.5);
  // hub: brazier hearth (heals like Ranger's Rest campfire)
  const fl = 0.8 + Math.sin(state.time * 8) * 0.2;
  Atmo.addLight(TV_HEARTH.x, TV_HEARTH.y, 190, '255, 150, 70', 1, true); Atmo.addSmoke(TV_HEARTH.x, TV_HEARTH.y - 14);
  ctx.fillStyle = `rgba(249, 115, 22, ${0.22 * fl})`; ctx.beginPath(); ctx.arc(TV_HEARTH.x, TV_HEARTH.y, TV_HEARTH.r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4a5166'; ctx.fillRect(TV_HEARTH.x - 12, TV_HEARTH.y - 2, 24, 12); ctx.fillStyle = '#6b7389'; ctx.fillRect(TV_HEARTH.x - 14, TV_HEARTH.y - 4, 28, 4);
  ctx.font = '20px Inter'; ctx.fillText('🔥', TV_HEARTH.x, TV_HEARTH.y);
  ctx.fillStyle = '#fde68a'; ctx.font = '700 10px Inter'; ctx.fillText('CROSSING HEARTH', TV_HEARTH.x, TV_HEARTH.y + 26);
  drawWayshrineObj(TV_WAYSHRINE.x, TV_WAYSHRINE.y, state.wayshrines.thornmere);
  // v0.19 Crossing: Brask's militia yard (packed earth, rail fence), Sesh-Ri's camp fire, then everyone's props
  if (onCam((TV_MILITIA.x1 + TV_MILITIA.x2) / 2 * TILE, (TV_MILITIA.y1 + TV_MILITIA.y2) / 2 * TILE, 260)) {
    drawTiledArea('tile_path', ...T2(TV_MILITIA), '#6b5638', 32);
    const fx1 = TV_MILITIA.x1 * TILE, fy1 = TV_MILITIA.y1 * TILE, fx2 = TV_MILITIA.x2 * TILE, fy2 = TV_MILITIA.y2 * TILE, gap1 = 26.6 * TILE, gap2 = 29.6 * TILE;
    const rail = (x1, y1, x2, y2) => { ctx.fillStyle = '#5a3820'; if (y1 === y2) { ctx.fillRect(x1, y1 - 16, x2 - x1, 3); ctx.fillRect(x1, y1 - 8, x2 - x1, 3); for (let x = x1; x <= x2; x += 32) ctx.fillRect(x - 2, y1 - 20, 5, 20); }
      else { ctx.fillRect(x1 - 2, y1 - 20, 5, y2 - y1 + 20); for (let y = y1; y <= y2; y += 32) { ctx.fillStyle = '#7d5232'; ctx.fillRect(x1 - 4, y - 4, 9, 4); ctx.fillStyle = '#5a3820'; } } };
    rail(fx1, fy1, fx2, fy1); rail(fx1, fy2, fx2, fy2); rail(fx2, fy1, fx2, fy2); rail(fx1, fy1, fx1, gap1); rail(fx1, gap2, fx1, fy2);
    ctx.fillStyle = '#fde68a'; ctx.font = '800 10px Inter'; ctx.textAlign = 'center'; ctx.fillText('CROSSING MILITIA YARD', (fx1 + fx2) / 2, fy1 - 26);
  }
  if (onCam(TV_CAMPFIRE.x, TV_CAMPFIRE.y, 120)) {
    const f2 = 0.8 + Math.sin(state.time * 9 + 1) * 0.2; Atmo.addLight(TV_CAMPFIRE.x, TV_CAMPFIRE.y, 150, '255, 140, 60', 1, true); Atmo.addSmoke(TV_CAMPFIRE.x, TV_CAMPFIRE.y - 10);
    ctx.fillStyle = `rgba(249, 115, 22, ${0.18 * f2})`; ctx.beginPath(); ctx.arc(TV_CAMPFIRE.x, TV_CAMPFIRE.y, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#6b6658'; for (let i = 0; i < 7; i++) { const an = i / 7 * Math.PI * 2; ctx.fillRect(TV_CAMPFIRE.x + Math.cos(an) * 12 - 3, TV_CAMPFIRE.y + Math.sin(an) * 6 - 2, 6, 4); }
    ctx.font = '16px Inter'; ctx.textAlign = 'center'; ctx.fillText('🔥', TV_CAMPFIRE.x, TV_CAMPFIRE.y + 4);
    ctx.fillStyle = '#fde68a'; ctx.font = '800 10px Inter'; ctx.fillText('TAMAR CARAVAN CAMP', 67.6 * TILE, 36.75 * TILE);
  }
  if (onCam(44.6 * TILE, 20 * TILE, 200)) { drawTiledArea('tile_path', 41 * TILE, 18 * TILE, 7.6 * TILE, 5 * TILE, '#6b5638', 32); ctx.fillStyle = '#fde68a'; ctx.font = '800 10px Inter'; ctx.textAlign = 'center'; ctx.fillText('TOBIN’S STONE YARD', 44.6 * TILE, 18.6 * TILE); }
  TV_DECOR.forEach(d => { if (onCam(d.x, d.y)) drawProp(d.k, d.x, d.y); });
  TV_HAY.forEach(h => { if (onCam(h.x, h.y)) drawProp('prop_hay', h.x, h.y); });
  TV_THORNS.forEach(t => { if (onCam(t.x, t.y)) drawProp('prop_thorns', t.x, t.y); });
  TV_DRUMS.forEach(d => { if (onCam(d.x, d.y)) drawProp('prop_drums', d.x, d.y + 8); });
  TV_BUILDINGS.forEach(b => { if (onCam(b.x + b.w / 2, b.y + b.h / 2, Math.max(b.w, b.h))) drawBuilding(b); });
  // pylons + sagging cables (cyan pulses run toward the yard: the Grid is draining the vale)
  for (let i = 0; i < TV_PYLONS.length; i++) {
    const a = TV_PYLONS[i], b = TV_PYLONS[i + 1];
    if (b && (onCam(a.x, a.y - 60, 300) || onCam(b.x, b.y - 60, 300))) {
      const ax = a.x, ay = a.y - 74, bx = b.x, by = b.y - 74, mx = (ax + bx) / 2, my = Math.max(ay, by) + 26;
      ctx.strokeStyle = 'rgba(23, 17, 31, 0.85)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo(mx, my, bx, by); ctx.stroke();
      const k = ((state.time * 0.6 + i * 0.3) % 1), qx = (1 - k) * (1 - k) * ax + 2 * (1 - k) * k * mx + k * k * bx, qy = (1 - k) * (1 - k) * ay + 2 * (1 - k) * k * my + k * k * by;
      ctx.fillStyle = '#59e6ff'; ctx.fillRect(qx - 2, qy - 2, 4, 4);
    }
    if (onCam(a.x, a.y - 40, 60)) {
      drawProp('prop_pylon', a.x, a.y + 4);
      ctx.fillStyle = `rgba(89, 230, 255, ${0.12 + Math.sin(state.time * 3 + i) * 0.05})`; ctx.beginPath(); ctx.arc(a.x, a.y - 84, 16, 0, Math.PI * 2); ctx.fill();
    }
  }
  TV_LAMPS.forEach(l => { if (onCam(l.x, l.y) && drawProp('prop_lamp', l.x, l.y + 4)) { ctx.fillStyle = 'rgba(255, 190, 90, 0.1)'; ctx.beginPath(); ctx.arc(l.x, l.y - 26, 40, 0, Math.PI * 2); ctx.fill(); } });
  ctx.fillStyle = '#fde68a'; ctx.font = '800 10px Inter'; ctx.textAlign = 'center';
  ctx.fillText('NORTH TO WHISPERING WOODS', 60 * TILE, 3.4 * TILE);
  if (onCam(66 * TILE, 50 * TILE)) ctx.fillText('SEEP HOLDING · KEEP OUT · MERIDIAN GRID', 68 * TILE, 49.2 * TILE);
}

function renderAnvil(map) {
  drawTiledArea('tile_rock', 0, 0, map.w, map.h, '#5c574f', 32);
  drawTiledArea('tile_scree', 0, 9 * TILE, map.w, 15 * TILE, '#76705f', 32);
  drawTiledArea('tile_snow', ...T2(AR_SNOW), '#dfe6ee', 32);
  if (onCam(state.camera.x + 10, 9 * TILE, 80)) { ctx.fillStyle = 'rgba(223, 230, 238, 0.85)'; for (let x = Math.floor(state.camera.x / 48) * 48; x < state.camera.x + canvas.width + 48; x += 48) { const h = 8 + ((x / 48) % 3) * 7; ctx.fillRect(x, 9 * TILE, 30, h); ctx.fillRect(x + 30, 9 * TILE, 18, h * 0.5); } }
  drawTiledArea('tile_slag', ...T2(AR_SLAG), '#2a2220', 32);
  drawTiledArea('tile_gravel', ...T2(AR_STATION), '#3d3a3a', 32);
  drawTiledArea('tile_scrap', ...T2(AR_SCRAP), '#4e4238', 32);
  drawTiledArea('tile_rail', AR_STATION.x1 * TILE, 46 * TILE, (AR_STATION.x2 - AR_STATION.x1) * TILE, TILE, '#5a4a3a', 32);
  AR_ROADS.forEach(r => drawTiledArea('tile_haulroad', ...T2(r), '#6a6255', 32));
  drawTiledArea('tile_bh_flag', ...T2(BH_SQUARE), '#55555e', 32);
  // slag pools glow and breathe
  const gp = 0.6 + Math.sin(state.time * 2.2) * 0.2;
  AR_POOLS.forEach(([x, y, r]) => {
    if (!onCam(x * TILE, y * TILE, r + 20)) return;
    Atmo.addLight(x * TILE, y * TILE, r * 2.2, '255, 122, 42', 0.7, true);
    ctx.fillStyle = `rgba(255, 122, 42, ${0.28 * gp})`; ctx.beginPath(); ctx.ellipse(x * TILE, y * TILE, r, r * 0.55, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(168, 50, 26, 0.9)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = 'rgba(255, 192, 74, 0.55)'; ctx.fillRect(x * TILE - r * 0.3 + Math.sin(state.time + x) * 6, y * TILE - 2, 7, 2);
  });
  // cliff bands: a lit lip, the rock face, a shadow at the foot; cuts where the roads climb
  AR_CLIFFS.forEach(c => c.segs.forEach(([a, b]) => {
    const x = a * TILE, w = (b - a) * TILE, y = c.y1 * TILE, h = (c.y2 - c.y1) * TILE;
    if (!onCam(x + w / 2, y + h / 2, w / 2 + 80)) return;
    drawTiledArea('tile_cliff', x, y, w, h, '#4a443c', 32);
    ctx.fillStyle = 'rgba(140, 133, 115, 0.9)'; ctx.fillRect(x, y - 3, w, 4);
    ctx.fillStyle = 'rgba(20, 16, 12, 0.35)'; ctx.fillRect(x, y + h, w, 8);
    ctx.fillStyle = '#3a352f'; ctx.fillRect(x, y, 4, h); ctx.fillRect(x + w - 4, y, 4, h);
  }));
  AR_BOULDERS.forEach(b => { if (onCam(b.x, b.y)) drawProp('prop_boulder', b.x, b.y); });
  AR_HEAPS.forEach(h => { if (onCam(h.x, h.y)) drawProp('prop_slagheap', h.x, h.y); });
  AR_SCRAPS.forEach(h => { if (onCam(h.x, h.y)) drawProp('prop_scrapheap', h.x, h.y); });
  AR_CARTS_DECOR.forEach(c => { if (onCam(c.x, c.y)) drawProp('prop_orecart', c.x, c.y); });
  // Brasshollow hearth (heals like the other town hearths) and wayshrine
  const fl = 0.8 + Math.sin(state.time * 8) * 0.2;
  Atmo.addLight(BH_HEARTH.x, BH_HEARTH.y, 190, '255, 150, 70', 1, true); Atmo.addSmoke(BH_HEARTH.x, BH_HEARTH.y - 14);
  ctx.fillStyle = `rgba(249, 115, 22, ${0.22 * fl})`; ctx.beginPath(); ctx.arc(BH_HEARTH.x, BH_HEARTH.y, BH_HEARTH.r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a3940'; ctx.fillRect(BH_HEARTH.x - 14, BH_HEARTH.y - 2, 28, 12); ctx.fillStyle = '#c9a24a'; ctx.fillRect(BH_HEARTH.x - 16, BH_HEARTH.y - 4, 32, 4);
  ctx.font = '20px Inter'; ctx.textAlign = 'center'; ctx.fillText('🔥', BH_HEARTH.x, BH_HEARTH.y);
  ctx.fillStyle = '#fde68a'; ctx.font = '700 10px Inter'; ctx.fillText('BRASSHOLLOW HEARTH', BH_HEARTH.x, BH_HEARTH.y + 26);
  drawWayshrineObj(BH_WAYSHRINE.x, BH_WAYSHRINE.y, state.wayshrines.brasshollow);
  drawProp('prop_anvil', 29.6 * TILE, 76.2 * TILE);
  AR_BUILDINGS.forEach(b => { if (onCam(b.x + b.w / 2, b.y + b.h / 2, Math.max(b.w, b.h))) drawBuilding(b); });
  if (onCam(AR_HEADFRAME.x, AR_HEADFRAME.y - 60, 120)) drawProp('prop_headframe', AR_HEADFRAME.x, AR_HEADFRAME.y + 2);
  if (onCam(AR_SHAFT.x, AR_SHAFT.y - 60, 140)) {
    drawProp('prop_headframe_sealed', AR_SHAFT.x, AR_SHAFT.y + 2, 2.4);
    ctx.fillStyle = '#fca5a5'; ctx.font = '800 10px Inter'; ctx.fillText(snLiftOpen() ? 'SHAFT NINE · THE CAGE RUNS' : 'SHAFT NINE · SEALED BY DEEPVEIN', AR_SHAFT.x, AR_SHAFT.y - 168);
  }
  AR_SMELTERS.forEach((p, i) => {
    if (!onCam(p.x, p.y - 50, 90)) return;
    const jam = state.objectsUsed['stack_' + i];
    drawProp('prop_smelter', p.x, p.y + 2);
    if (!jam) { const k = (state.time * 14 + i * 9) % 50; ctx.fillStyle = `rgba(90, 85, 82, ${0.45 - k / 120})`; ctx.beginPath(); ctx.arc(p.x + Math.sin(state.time + i) * 6, p.y - 116 - k, 10 + k * 0.35, 0, Math.PI * 2); ctx.fill(); }
  });
  AR_LAMPS.forEach(l => { if (onCam(l.x, l.y) && drawProp('prop_lamp', l.x, l.y + 4)) { ctx.fillStyle = 'rgba(255, 190, 90, 0.1)'; ctx.beginPath(); ctx.arc(l.x, l.y - 26, 40, 0, Math.PI * 2); ctx.fill(); } });
  ctx.fillStyle = '#fde68a'; ctx.font = '800 10px Inter'; ctx.textAlign = 'center';
  ctx.fillText('SOUTH TO IRONHEARTH · NORTH GATE', 59.5 * TILE, 87.2 * TILE);
  if (onCam(60 * TILE, 53.6 * TILE)) ctx.fillText('STATION NINE ↑ · DEEPVEIN COMPANY LAND', 59.5 * TILE, 54.4 * TILE);
  if (onCam(16 * TILE, 53.6 * TILE)) ctx.fillText('SLAG TERRACES ↑', 16 * TILE, 54.2 * TILE);
  if (onCam(50 * TILE, 69 * TILE)) ctx.fillText('← BRASSHOLLOW', 50 * TILE, 67.6 * TILE);
}

// ---- v0.20 Ashen Quarry: ash rim, two benches and the pit floor; wall bands drawn as rock faces with a lit lip
function renderQuarry(map) {
  const RR = r => [r.x1 * TILE, r.y1 * TILE, (r.x2 - r.x1) * TILE, (r.y2 - r.y1) * TILE];
  drawTiledArea('tile_aq_ash', 0, 0, map.w, map.h, '#7d7a74', 32);
  drawTiledArea('tile_aq_bench', ...RR(AQ_RINGS[0]), '#a39d90', 32);
  ctx.fillStyle = 'rgba(20, 18, 14, 0.16)'; ctx.fillRect(...RR(AQ_RINGS[1]));   // each bench a little deeper in shadow
  drawTiledArea('tile_aq_floor', ...RR(AQ_RINGS[2]), '#4a4844', 32);
  drawTiledArea('tile_aq_bench', ...RR(AQ_CAMP), '#a39d90', 32); ctx.fillStyle = 'rgba(232, 236, 242, 0.12)'; ctx.fillRect(...RR(AQ_CAMP));
  drawTiledArea('tile_aq_fort', ...RR(AQ_FORT), '#7a6a52', 32);
  AQ_ROADS.forEach(r => drawTiledArea('tile_haulroad', ...RR(r), '#6a6255', 32));
  ctx.globalAlpha = 0.65; AQ_HAUL.forEach(r => drawTiledArea('tile_haulroad', ...RR(r), '#6a6255', 32)); ctx.globalAlpha = 1;
  // wall bands: rock strata; a lit lip along the top edge and a shadow at the foot of the south-facing faces
  AQ_WALLS.forEach(w => {
    const [x, y, ww, hh] = RR(w); if (!onCam(x + ww / 2, y + hh / 2, Math.max(ww, hh) / 2 + 80)) return;
    drawTiledArea('tile_aq_wall', x, y, ww, hh, '#7a756a', 32);
    if (w.side === 'top') { ctx.fillStyle = 'rgba(190, 184, 170, 0.9)'; ctx.fillRect(x, y - 3, ww, 4); ctx.fillStyle = 'rgba(20, 16, 12, 0.4)'; ctx.fillRect(x, y + hh, ww, 10); }
    else if (w.side === 'bottom') { ctx.fillStyle = 'rgba(20, 16, 12, 0.35)'; ctx.fillRect(x, y, ww, hh); ctx.fillStyle = 'rgba(190, 184, 170, 0.8)'; ctx.fillRect(x, y - 3, ww, 4); }
    else { ctx.fillStyle = w.side === 'left' ? 'rgba(20, 16, 12, 0.28)' : 'rgba(240, 232, 215, 0.08)'; ctx.fillRect(x, y, ww, hh); ctx.fillStyle = 'rgba(190, 184, 170, 0.7)'; ctx.fillRect(w.side === 'left' ? x : x + ww - 3, y, 3, hh); }
  });
  // Fallow sludge: the lake breathes, the pools glint
  const gp = 0.6 + Math.sin(state.time * 1.8) * 0.2;
  if (onCam(AQ_LAKE.x, AQ_LAKE.y, AQ_LAKE.rx + 40)) {
    Atmo.addLight(AQ_LAKE.x, AQ_LAKE.y, AQ_LAKE.rx * 1.4, '166, 200, 74', 0.5);
    ctx.fillStyle = '#3e5a26'; ctx.beginPath(); ctx.ellipse(AQ_LAKE.x, AQ_LAKE.y, AQ_LAKE.rx, AQ_LAKE.ry, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = `rgba(166, 200, 74, ${0.35 * gp})`; ctx.beginPath(); ctx.ellipse(AQ_LAKE.x, AQ_LAKE.y, AQ_LAKE.rx * 0.8, AQ_LAKE.ry * 0.7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(74, 106, 42, 0.95)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(AQ_LAKE.x, AQ_LAKE.y, AQ_LAKE.rx, AQ_LAKE.ry, 0, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 5; i++) { const k = (state.time * 0.7 + i * 0.37) % 1; ctx.fillStyle = `rgba(200, 230, 120, ${0.5 * (1 - k)})`; ctx.beginPath(); ctx.arc(AQ_LAKE.x + Math.sin(i * 2.3) * AQ_LAKE.rx * 0.6, AQ_LAKE.y + Math.cos(i * 1.7) * AQ_LAKE.ry * 0.5, 3 + k * 6, 0, Math.PI * 2); ctx.fill(); }
  }
  AQ_POOLS.forEach(([x, y, r]) => { if (!onCam(x * TILE, y * TILE, r + 20)) return; Atmo.addLight(x * TILE, y * TILE, r * 2, '166, 200, 74', 0.45); ctx.fillStyle = `rgba(122, 154, 58, ${0.5 * gp + 0.2})`; ctx.beginPath(); ctx.ellipse(x * TILE, y * TILE, r, r * 0.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = 'rgba(74, 106, 42, 0.9)'; ctx.lineWidth = 2; ctx.stroke(); });
  // Ashwatch palisade: stakes along each run (the south wall has the gate)
  AQ_PALISADE.forEach(p => {
    const x = p.x1 * TILE, y = p.y1 * TILE, w = (p.x2 - p.x1) * TILE, h = (p.y2 - p.y1) * TILE; if (!onCam(x + w / 2, y, Math.max(w, h) / 2 + 60)) return;
    if (w > h) drawTiledArea('tile_aq_palisade', x, y - 26, w, 32, '#6a4a2c', 32); else drawTiledArea('tile_aq_palisade', x - 2, y - 26, w + 4, h + 26, '#6a4a2c', 32);
  });
  AQ_TREES_DEAD.forEach(t => { if (onCam(t.x, t.y)) drawProp(t.k, t.x, t.y); });
  AQ_BOULDERS.forEach(b => { if (onCam(b.x, b.y)) drawProp('prop_boulder', b.x, b.y); });
  AQ_DECOR.forEach(d => { if (onCam(d.x, d.y - 40, 90)) drawProp(d.k, d.x, d.y); });
  WORLD_OBJECTS.forEach(o => { if (o.map !== 'ashen_quarry' || !onCam(o.x, o.y)) return;
    if (o.kind === 'charge') drawProp('prop_aq_charges', o.x, o.y + 10); else if (o.kind === 'cells') drawProp('prop_aq_cellheap', o.x, o.y + 10); });
  // Halcyon lamp-towers burn day and night
  AQ_DECOR.forEach(d => { if (d.k === 'prop_aq_lamptower' && onCam(d.x, d.y - 100, 80)) { ctx.fillStyle = 'rgba(207, 232, 255, 0.16)'; ctx.beginPath(); ctx.arc(d.x, d.y - 104, 54, 0, Math.PI * 2); ctx.fill(); } });
  // Ashwatch hearth and wayshrine
  const fl = 0.8 + Math.sin(state.time * 8) * 0.2;
  Atmo.addLight(AQ_HEARTH.x, AQ_HEARTH.y, 190, '255, 150, 70', 1, true); Atmo.addSmoke(AQ_HEARTH.x, AQ_HEARTH.y - 14);
  ctx.fillStyle = `rgba(249, 115, 22, ${0.22 * fl})`; ctx.beginPath(); ctx.arc(AQ_HEARTH.x, AQ_HEARTH.y, AQ_HEARTH.r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4a443c'; ctx.fillRect(AQ_HEARTH.x - 14, AQ_HEARTH.y - 2, 28, 12); ctx.fillStyle = '#d9622a'; ctx.fillRect(AQ_HEARTH.x - 16, AQ_HEARTH.y - 4, 32, 4);
  ctx.font = '20px Inter'; ctx.textAlign = 'center'; ctx.fillText('🔥', AQ_HEARTH.x, AQ_HEARTH.y);
  ctx.fillStyle = '#fde68a'; ctx.font = '700 10px Inter'; ctx.fillText('ASHWATCH HEARTH', AQ_HEARTH.x, AQ_HEARTH.y + 26);
  drawWayshrineObj(AQ_WAYSHRINE.x, AQ_WAYSHRINE.y, state.wayshrines.ashwatch);
  AQ_BUILDINGS.forEach(b => { if (onCam(b.x + b.w / 2, b.y + b.h / 2, Math.max(b.w, b.h))) drawBuilding(b); });
  if (onCam(AQ_VAULT.x, AQ_VAULT.y)) { Atmo.addLight(AQ_VAULT.x, AQ_VAULT.y - 30, 120, '166, 200, 74', 0.6); const g = 0.5 + Math.sin(state.time * 3) * 0.2; ctx.fillStyle = `rgba(166, 200, 74, ${0.18 * g})`; ctx.beginPath(); ctx.arc(AQ_VAULT.x, AQ_VAULT.y - 30, 46, 0, Math.PI * 2); ctx.fill(); }
  AQ_LAMPS.forEach(l => { if (onCam(l.x, l.y) && drawProp('prop_lamp', l.x, l.y + 4)) { ctx.fillStyle = 'rgba(255, 190, 90, 0.1)'; ctx.beginPath(); ctx.arc(l.x, l.y - 26, 40, 0, Math.PI * 2); ctx.fill(); } });
  ctx.fillStyle = '#fde68a'; ctx.font = '800 10px Inter'; ctx.textAlign = 'center';
  if (onCam(4 * TILE, 19 * TILE)) ctx.fillText('← WEST TO THORNMERE VALE', 5 * TILE, 19.2 * TILE);
  if (onCam(17 * TILE, 15 * TILE)) ctx.fillText('ASHWATCH · OPEN HEARTH MILITIA', 17 * TILE, 15.1 * TILE - 2);
  if (onCam(43.5 * TILE, 21 * TILE)) ctx.fillText('THE BENCHES ↓ · DEEPVEIN BLASTING', 43.5 * TILE, 21.2 * TILE);
  if (onCam(102 * TILE, 21 * TILE)) { ctx.fillStyle = '#bfdbfe'; ctx.fillText('HALCYON COMPACT SURVEY · KEEP OUT', 102 * TILE, 21.2 * TILE); }
  if (onCam(60 * TILE, 88 * TILE)) { ctx.fillStyle = '#94a3b8'; ctx.fillText('THE DROWNED BASIN LIES BELOW · NO ROAD YET', 52 * TILE, 88.6 * TILE); }
  if (onCam(65 * TILE, 41 * TILE)) { ctx.fillStyle = '#d9f99d'; ctx.fillText('THE ASH PIT', 65 * TILE, 42 * TILE); }
}

// ---- v0.16 walled maps share one look: wall faces above every room and hall, floor over them, a soft top shadow
function drawWalledLayout(L, wallKey, wallCol, floorFor) {
  const R = r => [r.x1 * TILE, r.y1 * TILE, (r.x2 - r.x1) * TILE, (r.y2 - r.y1) * TILE];
  L.walk.forEach(r => drawTiledArea(wallKey, r.x1 * TILE, (r.y1 - 1.5) * TILE, (r.x2 - r.x1) * TILE, 1.5 * TILE, wallCol, 32));
  L.walk.forEach(r => { const [k, c] = floorFor(r); drawTiledArea(k, ...R(r), c, 32); });
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)'; for (const r of L.walk) { const [x, y, w] = R(r); if (onCam(x + w / 2, y, w / 2 + 40)) ctx.fillRect(x, y, w, 6); }
}
function drawDoorBars(L, tint) {
  if (L.doors) for (const dr of L.doors) if (mdDoorShut(dr)) {
    const x = dr.x1 * TILE, y = dr.y1 * TILE, w = (dr.x2 - dr.x1) * TILE, h = (dr.y2 - dr.y1) * TILE;
    drawTiledArea('tile_gate_bars', x, y, w, h, '#24324a', 32);
    ctx.fillStyle = `rgba(${tint}, ${0.15 + Math.sin(state.time * 8) * 0.08})`; ctx.fillRect(x, y, w, h);
  }
}
function lampGlow(x, y, col, r = 46) {
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 2, x, y, r); g.addColorStop(0, `rgba(${col}, 0.32)`); g.addColorStop(1, `rgba(${col}, 0)`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
}
function renderSlagborn(map) {
  ctx.fillStyle = '#0f0c0b'; ctx.fillRect(state.camera.x - 40, state.camera.y - 40, canvas.width + 80, canvas.height + 80);
  const d = dgState('slagborn_hollow');
  drawWalledLayout(SH, 'tile_mine_wall', '#3a3029', () => ['tile_mine_floor', '#3a322d']);
  drawTiledArea('tile_rail', 15 * TILE, 21 * TILE, 38 * TILE, TILE, '#5a4a3a', 32);
  drawTiledArea('tile_rail', 63 * TILE, 21 * TILE, 8 * TILE, TILE, '#5a4a3a', 32);
  // molten channels (bridged where the rails cross), rubble from the collapse, the chamber's pillars
  const pulse = 0.6 + Math.sin(state.time * 2.6) * 0.2;
  SH.blocks.forEach(b => {
    const x = b.x1 * TILE, y = b.y1 * TILE, w = (b.x2 - b.x1) * TILE, h = (b.y2 - b.y1) * TILE;
    if (!onCam(x + w / 2, y + h / 2, w / 2 + 60)) return;
    if (b.k === 'slag') {
      drawTiledArea('tile_slag_channel', x, y, w, h, '#c2411c', 32);
      ctx.fillStyle = '#2a2320'; ctx.fillRect(x, y - 3, w, 3); ctx.fillRect(x, y + h, w, 3);
      lampGlow(x + w / 2, y + h / 2, '255, 122, 42', Math.min(160, w * 0.6) * pulse + 30);
    } else if (b.k === 'pillar') {
      drawTiledArea('tile_mine_wall', x, y - TILE, w, h + TILE, '#3a3029', 32); ctx.fillStyle = 'rgba(0, 0, 0, 0.35)'; ctx.fillRect(x, y + h, w, 6);
    }
  });
  SH.rubble.forEach(([x, y]) => { if (onCam(x * TILE, y * TILE)) drawProp('prop_minerubble', x * TILE, y * TILE + 8); });
  SH.carts.forEach(([x, y]) => { if (onCam(x * TILE, y * TILE)) drawProp('prop_orecart', x * TILE, y * TILE + 6); });
  SH.timbers.forEach(([x, y]) => { if (onCam(x * TILE, y * TILE, 80)) drawProp('prop_timber', x * TILE, y * TILE + 2 * TILE); });
  SH.lamps.forEach(([x, y]) => { if (!onCam(x * TILE, y * TILE)) return; drawProp('prop_minelamp', x * TILE, y * TILE + 10); lampGlow(x * TILE, y * TILE - 22, '255, 196, 110'); });
  ctx.textAlign = 'center';
  // the console and the paychest
  const D = DUNGEON_DEFS.slagborn_hollow;
  if (drawProp('prop_console', D.console.x, D.console.y + 6)) {
    lampGlow(D.console.x, D.console.y - 26, d.mode === 'hard' ? '244, 63, 94' : '89, 230, 255', 40);
    ctx.fillStyle = '#a5f3fc'; ctx.font = '800 10px Inter'; ctx.fillText(`DUNGEON CONSOLE · ${d.mode === 'hard' ? 'HARD' : 'NORMAL'}`, D.console.x, D.console.y - 64);
  }
  drawProp(d.chest ? 'prop_paychest_open' : 'prop_paychest', D.chest.x, D.chest.y + 8);
  drawDoorBars(SH, '255, 122, 42');
  ctx.fillStyle = '#fdba74'; ctx.font = '800 10px Inter';
  [['THE CINDER RUN', 34.5, 8.4], ['PAYMASTER’S CACHE', 35, 32.4], ['THE COLLAPSED CROSSING', 58, 11.4], ['FOREMAN’S CHAMBER', 76, 7.4]]
    .forEach(([t, x, y]) => { if (onCam(x * TILE, y * TILE, 200)) ctx.fillText(t, x * TILE, y * TILE); });
}
function renderShaft(map) {   // v0.18
  const T = TILE, d = dgState('shaft_nine');
  ctx.fillStyle = '#0b0a0c'; ctx.fillRect(state.camera.x - 40, state.camera.y - 40, canvas.width + 80, canvas.height + 80);
  drawWalledLayout(SN, 'tile_shaft_wall', '#2a2526', r => r.y1 >= 35 ? ['tile_silver_floor', '#24232c'] : ['tile_shaft_floor', '#2e2a2a']);
  const pulse = 0.6 + Math.sin(state.time * 1.7) * 0.2;
  SN.blocks.forEach(b => {
    const x = b.x1 * T, y = b.y1 * T, w = (b.x2 - b.x1) * T, h = (b.y2 - b.y1) * T; if (!onCam(x + w / 2, y + h / 2, w / 2 + 60)) return;
    if (b.k === 'water') { drawTiledArea('tile_shaft_water', x, y, w, h, '#10161c', 32); ctx.fillStyle = 'rgba(0, 0, 0, 0.35)'; ctx.fillRect(x, y, w, 5); }
    else drawProp(b === SN.blocks[2] || b === SN.blocks[4] ? 'prop_halcrate_b' : 'prop_halcrate', x + w / 2, y + h + 4);
  });
  // deep silver glows on the Ninth Level
  [[24, 43], [32, 40], [46, 44], [52, 41], [72, 40], [86, 47], [78, 50]].forEach(([x, y]) => { if (onCam(x * T, y * T, 120)) lampGlow(x * T, y * T, '184, 212, 255', 70 * pulse + 20); });
  SN.carts.forEach(([x, y]) => { if (onCam(x * T, y * T)) drawProp('prop_orecart', x * T, y * T + 6); });
  SN.coils.forEach(([x, y]) => { if (onCam(x * T, y * T)) drawProp('prop_ropecoil', x * T, y * T + 4); });
  SN.crates.forEach(([x, y, k]) => { if (onCam(x * T, y * T)) drawProp(k ? 'prop_halcrate_b' : 'prop_halcrate', x * T, y * T + 4); });
  SN.timbers.forEach(([x, y]) => { if (onCam(x * T, y * T, 80)) drawProp('prop_timber', x * T, y * T + 2 * T); });
  SN.lamps.forEach(([x, y]) => { if (!onCam(x * T, y * T)) return; drawProp('prop_minelamp', x * T, y * T + 10); lampGlow(x * T, y * T - 22, '255, 196, 110'); });
  ctx.textAlign = 'center';
  // the cage lifts
  SN.lifts.forEach(L => { if (!onCam(L.x * T, L.y * T, 120)) return; drawProp('prop_liftplat', L.x * T, (L.y + 1.1) * T); lampGlow(L.x * T, (L.y - 1.2) * T, '255, 211, 107', 40);
    ctx.fillStyle = '#cbd5e1'; ctx.font = '800 9px Inter'; ctx.fillText(L.to[1] > L.y ? 'CAGE ▼' : 'CAGE ▲', L.x * T, (L.y - 2.4) * T); });
  if (onCam(SN.exit.x, SN.exit.y, 120)) { drawProp('prop_liftplat', SN.exit.x, SN.exit.y + 1.1 * T); ctx.fillStyle = '#fde68a'; ctx.font = '800 9px Inter'; ctx.fillText('CAGE ▲ SURFACE', SN.exit.x, SN.exit.y - 2.4 * T); }
  // the food rope on Hagan's ledge (cut once he cuts it)
  const hg = enemyById.sn_hagan, cut = !hg || !hg.alive || hg.phase2, [rx, ry] = SN.ropeAt;
  if (onCam(rx * T, ry * T, 200)) {
    ctx.strokeStyle = '#b8945a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(rx * T, (SN.rooms.ledge.y1 - 1.5) * T); ctx.lineTo(rx * T + Math.sin(state.time) * 3, (cut ? ry - 1.2 : ry + 1.4) * T); ctx.stroke();
    if (!cut) drawProp('prop_halcrate', rx * T, (ry + 2.2) * T);
    ctx.fillStyle = '#fdba74'; ctx.font = '800 10px Inter'; ctx.fillText('THE FOOD ROPE', rx * T, (ry - 1.6) * T);
  }
  // the shackle posts in the prisoners' cut
  SN.shackles.forEach(([x, y]) => { if (onCam(x * T, y * T)) drawProp('prop_shackle', x * T, y * T + (y > 44 ? 14 : 22)); });
  // Aurel's gilt dais
  if (onCam(SN.aurel[0] * T, SN.aurel[1] * T, 160)) { ctx.fillStyle = 'rgba(217, 180, 74, 0.35)'; ctx.beginPath(); ctx.ellipse(SN.aurel[0] * T, SN.aurel[1] * T + 18, 50, 18, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#d9b44a'; ctx.lineWidth = 2; ctx.stroke(); }
  // console, the payroll chest, the Paymaster's strongbox
  const D = DUNGEON_DEFS.shaft_nine;
  if (drawProp('prop_console', D.console.x, D.console.y + 6)) { lampGlow(D.console.x, D.console.y - 26, d.mode === 'hard' ? '244, 63, 94' : '89, 230, 255', 40); ctx.fillStyle = '#a5f3fc'; ctx.font = '800 10px Inter'; ctx.fillText(`DUNGEON CONSOLE · ${d.mode === 'hard' ? 'HARD' : 'NORMAL'}`, D.console.x, D.console.y - 64); }
  drawProp(d.chest ? 'prop_strongbox_open' : 'prop_halcrate_b', D.chest.x, D.chest.y + 8);
  drawProp(d.box ? 'prop_strongbox_open' : 'prop_strongbox', SN.box.x, SN.box.y + 8);
  drawDoorBars(SN, '184, 212, 255');
  ctx.fillStyle = '#cbd5e1'; ctx.font = '800 10px Inter';
  [['THE COLLAR · LIFT LANDING', 8, 2.4], ['GUARD POST', 28, 2.4], ['CART GALLERY', 61, 2.4], ['PAYMASTER’S VAULT', 45, 12.1], ['THE FLOODED CUT', 66, 19.4], ['THE ROPE LEDGE', 44, 18.9], ['THE NINTH LEVEL', 29, 37.4], ['THE PRISONERS’ CUT', 49, 36.4], ['THE AUGER CHAMBER', 79, 35.9]]
    .forEach(([t, x, y]) => { if (onCam(x * T, y * T, 220)) ctx.fillText(t, x * T, y * T); });
  if (!d.key && onCam(45 * T, 12 * T, 120)) { ctx.fillStyle = '#fde68a'; ctx.font = '700 9px Inter'; ctx.fillText('🔒 locked · the Paymaster has the key', 45 * T, 10.4 * T); }
}
function drawAuger(e) {   // the Auger is a machine, not a figure: drawn from its own wide frames at twice size
  const img = AssetManager.get('sprite_auger'), isTarget = e.id === state.targetEnemyId, f = Math.floor(state.time * (e.inCombat ? 8 : 2)) % 2;
  if (isTarget) { ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(e.x, e.y + 30, 70, 22, 0, 0, Math.PI * 2); ctx.stroke(); }
  if (img) { const fw = (img.naturalWidth || img.width) / 2, fh = img.naturalHeight || img.height; ctx.drawImage(img, f * fw, 0, fw, fh, Math.round(e.x - fw), Math.round(e.y + 36 - fh * 2), fw * 2, fh * 2); }
  else { ctx.fillStyle = '#e8e4f0'; ctx.fillRect(e.x - 60, e.y - 50, 120, 80); }
  if (e.inCombat && Math.random() < 0.3) burst(e.x + 60, e.y - 8, '#e0f2fe', 2, { speed: 90, life: 0.3 });
  const bw = 90; ctx.fillStyle = '#0f172a'; ctx.fillRect(e.x - bw / 2, e.y - 72, bw, 6); ctx.fillStyle = '#ef4444'; ctx.fillRect(e.x - bw / 2, e.y - 72, bw * Math.max(0, e.hp / e.maxHp), 6);
}
function renderInn(map) {
  const T = TILE, inn = curInn();
  ctx.fillStyle = '#0e0906'; ctx.fillRect(state.camera.x - 40, state.camera.y - 40, canvas.width + 80, canvas.height + 80);
  drawWalledLayout(INN_L, 'tile_inn_wall', '#b8a882', () => ['tile_inn_floor', '#8a5e34']);
  // the sign over the back bar
  ctx.font = '800 12px Inter';
  const tw = ctx.measureText(inn.name).width + 26, sx = 13 * T - tw / 2, sy = 0.35 * T;
  ctx.fillStyle = '#4a2e1a'; ctx.fillRect(sx, sy, tw, 22); ctx.fillStyle = '#7a5232'; ctx.fillRect(sx, sy, tw, 3); ctx.fillStyle = '#2b1a0e'; ctx.fillRect(sx, sy + 19, tw, 3);
  ctx.fillStyle = '#c9a24a'; ctx.fillRect(sx + 6, sy - 6, 2, 6); ctx.fillRect(sx + tw - 8, sy - 6, 2, 6);
  ctx.fillStyle = '#fde68a'; ctx.textAlign = 'center'; ctx.fillText(inn.name, 13 * T, sy + 15);
  drawProp('prop_inn_backbar', 13 * T, 3 * T);
  drawProp('prop_inn_rug', 4.4 * T, 6.9 * T);
  drawProp('prop_inn_stairs', 23 * T, 6.05 * T);
  const fp = AssetManager.get('prop_inn_fireplace');   // a 2-frame strip of wide frames: pick the half by hand
  if (fp) { const fw = (fp.naturalWidth || fp.width) / 2, fh = fp.naturalHeight || fp.height, f = Math.floor(state.time * 7) % 2; ctx.drawImage(fp, f * fw, 0, fw, fh, Math.round(3.9 * T - fw), Math.round(4.45 * T - fh * 2), fw * 2, fh * 2); }
  else { ctx.fillStyle = '#6a6460'; ctx.fillRect(2 * T, 1.9 * T, 3.6 * T, 2.6 * T); }
  // the barkeep, then the counter in front of them
  drawSpriteOrFallback('npc_barkeep', INN_L.keeper.x * T, INN_L.keeper.y * T - 4, 48, 48, 1, state.time * 1.5, () => { ctx.fillStyle = '#e6e0d0'; ctx.fillRect(INN_L.keeper.x * T - 10, INN_L.keeper.y * T - 16, 20, 24); });
  if (!drawProp('prop_inn_bar', INN_L.bar.x * T, INN_L.bar.y * T)) { ctx.fillStyle = '#7a5232'; ctx.fillRect(7 * T, 4.2 * T, 12 * T, 1.3 * T); }
  ctx.font = '700 10px Inter'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(14, 9, 6, 0.85)'; ctx.strokeText(innBarkeep(inn), INN_L.keeper.x * T, INN_L.keeper.y * T - 26); ctx.fillStyle = '#fef08a'; ctx.fillText(innBarkeep(inn), INN_L.keeper.x * T, INN_L.keeper.y * T - 26);
  // warm light: the hearth, wall lamps, candles on the tables
  const fl = 0.85 + Math.sin(state.time * 9) * 0.08 + Math.sin(state.time * 23) * 0.05;
  lampGlow(3.9 * T, 3.6 * T, '255, 150, 60', 150 * fl); lampGlow(3.9 * T, 3.6 * T, '255, 200, 120', 70 * fl);
  [[9, 2.1], [17, 2.1], [1.4, 9], [24.6, 9]].forEach(([x, y]) => lampGlow(x * T, y * T, '255, 211, 107', 60));
  INN_L.tables.forEach(([x, y]) => lampGlow(x * T, (y - 0.3) * T, '255, 211, 107', 40));
  // the way out: daylight in the doorway
  ctx.fillStyle = 'rgba(255, 236, 190, 0.22)'; ctx.fillRect(12 * T, 14.6 * T, 2 * T, 0.4 * T);
  ctx.fillStyle = '#2b1a0e'; ctx.fillRect(11.8 * T, 15 * T, 2.4 * T, 0.35 * T); ctx.fillStyle = '#fde68a'; ctx.font = '700 9px Inter'; ctx.fillText('EXIT', 13 * T, 15.75 * T);
}
// furniture and patrons sort with the party so you can walk in front of and behind them
function innDrawables(list) {
  const T = TILE;
  INN_L.tables.forEach(([x, y, k]) => {
    list.push({ y: (y + 0.3) * T, t: 5, o: () => { drawProp('prop_inn_stool', (x - 1.55) * T, (y + 0.55) * T); drawProp('prop_inn_stool', (x + 1.55) * T, (y + 0.55) * T); drawProp('prop_inn_table' + k, x * T, (y + 0.75) * T); } });
  });
  INN_L.patrons.forEach(([x, y, k], i) => list.push({ y: y * T, t: 5, o: () => drawSpriteOrFallback('npc_patron_' + k, x * T, y * T - 4, 48, 48, i % 2 ? -1 : 1, state.time * (1.1 + i * 0.3) + i, () => {}) }));
  INN_L.barrels.forEach(([x, y]) => list.push({ y: y * T, t: 5, o: () => drawProp('prop_inn_barrel', x * T, (y + 0.3) * T) }));
}
function renderDen(map) {
  ctx.fillStyle = '#090a08'; ctx.fillRect(state.camera.x - 40, state.camera.y - 40, canvas.width + 80, canvas.height + 80);
  drawWalledLayout(GD, 'tile_cave_wall', '#2a2b27', r => r === GD.rooms.spring || r === GD.rooms.lair ? ['tile_cave_moss', '#2e3a2a'] : ['tile_cave_floor', '#33342f']);
  // daylight spilling in at the mouth; the spring and the lair glow fallow-green
  lampGlow(GD.exit.x, GD.exit.y, '255, 244, 214', 120);
  const gp = 0.5 + Math.sin(state.time * 3) * 0.25;
  if (onCam(22.6 * TILE, 3.6 * TILE, 200)) { ctx.fillStyle = `rgba(132, 204, 22, ${0.25 * gp})`; ctx.beginPath(); ctx.ellipse(22.6 * TILE, 3.6 * TILE, 70, 34, 0, 0, Math.PI * 2); ctx.fill(); lampGlow(22.6 * TILE, 3.6 * TILE, '132, 204, 22', 120); }
  if (onCam(51 * TILE, 30 * TILE, 300)) { ctx.fillStyle = `rgba(132, 204, 22, ${0.12 * gp})`; ctx.beginPath(); ctx.ellipse(51 * TILE, 30 * TILE, 150, 80, 0, 0, Math.PI * 2); ctx.fill(); }
  GD.bones.forEach(([x, y]) => { if (onCam(x * TILE, y * TILE)) drawProp('prop_bones', x * TILE, y * TILE + 6); });
  GD.stalagmites.forEach(([x, y]) => { if (onCam(x * TILE, y * TILE, 60)) drawProp('prop_stalagmite', x * TILE, y * TILE + 8); });
  GD.shrooms.forEach(([x, y]) => { if (!onCam(x * TILE, y * TILE)) return; drawProp('prop_glowshroom', x * TILE, y * TILE + 6); lampGlow(x * TILE, y * TILE - 4, '190, 242, 100', 34); });
  // the trapper's cache
  if (onCam(GD.stash.x, GD.stash.y)) {
    ctx.fillStyle = '#5a3a22'; ctx.fillRect(GD.stash.x - 12, GD.stash.y - 14, 24, 14); ctx.fillStyle = '#7a5232'; ctx.fillRect(GD.stash.x - 12, GD.stash.y - 14, 24, 3);
    ctx.fillStyle = state.denStash ? '#3b2418' : '#c9a24a'; ctx.fillRect(GD.stash.x - 3, GD.stash.y - 10, 6, 5);
    if (!state.denStash) { ctx.fillStyle = '#fde68a'; ctx.font = '700 9px Inter'; ctx.textAlign = 'center'; ctx.fillText('TRAPPER’S CACHE', GD.stash.x, GD.stash.y - 22); }
  }
  ctx.fillStyle = '#d9f99d'; ctx.font = '800 10px Inter'; ctx.textAlign = 'center';
  if (onCam(50 * TILE, 21 * TILE, 200)) ctx.fillText("GRIMFANG'S LAIR", 50 * TILE, 21.2 * TILE);
}
function renderMillward(map) {
  ctx.fillStyle = '#0d0b0f'; ctx.fillRect(state.camera.x - 40, state.camera.y - 40, canvas.width + 80, canvas.height + 80);
  const R = r => [r.x1 * TILE, r.y1 * TILE, (r.x2 - r.x1) * TILE, (r.y2 - r.y1) * TILE];
  // north wall faces first (rooms and side corridors), then floors on top
  [...Object.values(MD.rooms), MD.halls[0], MD.halls[1], MD.halls[3]].forEach(r => drawTiledArea('tile_depot_wall', r.x1 * TILE, (r.y1 - 1.5) * TILE, (r.x2 - r.x1) * TILE, 1.5 * TILE, '#4a2a22', 32));
  const FLOOR = { bunker: 'tile_coal_floor', shed: 'tile_depot_floor', hall: 'tile_grate', bay: 'tile_depot_floor', chamber: 'tile_grate' };
  for (const k in MD.rooms) drawTiledArea(FLOOR[k], ...R(MD.rooms[k]), k === 'hall' || k === 'chamber' ? '#141a24' : '#2c2326', 32);
  MD.halls.forEach(h => drawTiledArea('tile_depot_floor', ...R(h), '#2c2326', 32));
  // rails in from the chute side, across the turntable and on to the chamber
  drawTiledArea('tile_rail', 21 * TILE, 24 * TILE, 68 * TILE, TILE, '#5a4a3a', 32);
  // soft shadow along each room's south and side edges
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  for (const r of MD.walk) { const [x, y, w, h] = R(r); ctx.fillRect(x, y, w, 6); }
  // turntable
  const tt = MD.turntable;
  if (onCam(tt.x, tt.y, 200)) {
    ctx.strokeStyle = '#5a4030'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(tt.x, tt.y, tt.r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#8a6a4a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(tt.x, tt.y, tt.r - 5, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = 'rgba(90, 64, 48, 0.35)'; ctx.beginPath(); ctx.arc(tt.x, tt.y, tt.r - 8, 0, Math.PI * 2); ctx.fill();
  }
  ctx.textAlign = 'center';
  // bunker: chute, console, coal
  MD.piles.forEach(([x, y]) => { if (onCam(x * TILE, y * TILE)) drawProp('prop_coalpile', x * TILE, y * TILE); });
  drawProp('prop_chute', MD.chute.x, MD.chute.y + 20);
  if (drawProp('prop_console', MD.console.x, MD.console.y + 6)) {
    const g = 0.5 + Math.sin(state.time * 3) * 0.2; ctx.fillStyle = state.depot.mode === 'hard' ? `rgba(244, 63, 94, ${0.16 * g})` : `rgba(89, 230, 255, ${0.16 * g})`;
    ctx.beginPath(); ctx.arc(MD.console.x, MD.console.y - 26, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#a5f3fc'; ctx.font = '800 10px Inter'; ctx.fillText(`DUNGEON CONSOLE · ${state.depot.mode === 'hard' ? 'HARD' : 'NORMAL'}`, MD.console.x, MD.console.y - 64);
  }
  // shed: parked engine
  drawProp('prop_engine', MD.engine.x, MD.engine.y);
  // hall: racks (emptied once you pull their cell) and the centre coil
  MD.racks.forEach(([x, y], i) => drawProp(state.objectsUsed['cellrack_' + i] ? 'prop_cellrack_spent' : 'prop_cellrack', x * TILE, y * TILE));
  MD.coils.forEach(([x, y]) => { if (onCam(x * TILE, y * TILE - 40)) { drawProp('prop_coil', x * TILE, y * TILE); ctx.fillStyle = `rgba(89, 230, 255, ${0.12 + Math.sin(state.time * 5 + x) * 0.05})`; ctx.beginPath(); ctx.arc(x * TILE, y * TILE - 76, 18, 0, Math.PI * 2); ctx.fill(); } });
  // bay: cages + strongbox
  const freed = !!state.quests.completed.tvd_crew;
  WORLD_OBJECTS.forEach(o => { if (o.kind === 'cage' && onCam(o.x, o.y)) drawProp(freed || state.objectsUsed[o.id] ? 'prop_cage_open' : 'prop_cage', o.x, o.y + 8); });
  drawProp(state.depot.chest ? 'prop_depot_chest_open' : 'prop_depot_chest', MD.chest.x, MD.chest.y + 8);
  // chamber: the Draw Engine (its hearth-glass pulses harder as Prest weakens)
  if (onCam(MD.rig.x, MD.rig.y - 60, 300)) {
    drawProp('prop_rig', MD.rig.x, MD.rig.y);
    const pr = enemyById.md_prest, k = pr && pr.alive ? 1 + (1 - pr.hp / pr.maxHp) * 1.5 : 0.4;
    ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255, 176, 59, ${0.10 + Math.sin(state.time * 3 * k) * 0.05})`;
    ctx.beginPath(); ctx.arc(MD.rig.x, MD.rig.y - 96, 46 + k * 6, 0, Math.PI * 2); ctx.fill(); ctx.globalCompositeOperation = 'source-over';
  }
  // hanging lamps
  ctx.globalCompositeOperation = 'lighter';
  MD.lamps.forEach(([x, y]) => { if (!onCam(x * TILE, y * TILE, 120)) return; const cx = x * TILE, cy = y * TILE + 24, g = ctx.createRadialGradient(cx, cy, 4, cx, cy, 96);
    g.addColorStop(0, x > 55 ? 'rgba(89, 230, 255, 0.16)' : 'rgba(255, 190, 90, 0.2)'); g.addColorStop(1, 'rgba(0, 0, 0, 0)'); ctx.fillStyle = g; ctx.fillRect(cx - 96, cy - 96, 192, 192); });
  ctx.globalCompositeOperation = 'source-over';
  MD.lamps.forEach(([x, y]) => { if (!onCam(x * TILE, y * TILE)) return; const cyan = x > 55;
    ctx.fillStyle = '#17111f'; ctx.fillRect(x * TILE - 1, y * TILE - 30, 2, 26); ctx.fillStyle = cyan ? '#59e6ff' : '#ffd36b'; ctx.fillRect(x * TILE - 4, y * TILE - 6, 8, 6); });
  // sealed doorways while a boss fights
  for (const dr of MD.doors) if (mdDoorShut(dr)) {
    const x = dr.x1 * TILE, y = dr.y1 * TILE, w = (dr.x2 - dr.x1) * TILE, h = (dr.y2 - dr.y1) * TILE;
    drawTiledArea('tile_gate_bars', x, y, w, h, '#24324a', 32);
    ctx.fillStyle = `rgba(89, 230, 255, ${0.15 + Math.sin(state.time * 8) * 0.08})`; ctx.fillRect(x, y, w, h);
  }
  // Ivet pulls power from the racks while she channels Overcharge
  const iv = enemyById.md_ivet;
  if (iv && iv.alive && iv.cast && onCam(iv.x, iv.y, 300)) {
    ctx.strokeStyle = '#59e6ff'; ctx.lineWidth = 2;
    MD.racks.forEach(([x, y]) => { ctx.beginPath(); let px = x * TILE, py = y * TILE - 30; ctx.moveTo(px, py);
      for (let i = 1; i <= 5; i++) { const t = i / 5; px = x * TILE + (iv.x - x * TILE) * t + (i < 5 ? (Math.random() - 0.5) * 22 : 0); py = (y * TILE - 30) + (iv.y - 20 - (y * TILE - 30)) * t + (i < 5 ? (Math.random() - 0.5) * 22 : 0); ctx.lineTo(px, py); }
      ctx.stroke(); });
  }
}

function renderMapTerrain() {
  const map = MAPS[state.mapId];
  ctx.textAlign = 'center';
  const zg = zoneGrid(state.mapId);
  if (zg) { Zone.drawZone(zg, ctx, state.camera.x, state.camera.y, canvas.width, canvas.height, k => AssetManager.get(k)); if (ZONE_RENDER[state.mapId]) ZONE_RENDER[state.mapId](map, zg); return; }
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
      ctx.fillStyle = '#ffb03b'; ctx.fillRect(tx + 34, ty + 26, 10, 16); ctx.fillStyle = '#ffe08a'; ctx.fillRect(tx + 36, ty + 29, 6, 10); Atmo.addLight(tx + 39, ty + 34, 80, '255, 176, 59', 0.8);
      ctx.fillStyle = '#b8321e'; ctx.fillRect(tx + 52, ty - 16, 16, 10); ctx.fillStyle = '#17111f'; ctx.fillRect(tx + 50, ty - 18, 2, 20);
    });
    ctx.fillStyle = '#fde68a'; ctx.font = '800 10px Inter'; ctx.fillText('THE GATEWALL', 2.6 * TILE, 14.2 * TILE);
    [[45.4 * TILE, 14.6 * TILE], [45.4 * TILE, 20 * TILE]].forEach(([tx, ty]) => {
      ctx.fillStyle = '#323a50'; ctx.fillRect(tx, ty, 2.6 * TILE, 2.4 * TILE); ctx.fillStyle = '#58627f'; ctx.fillRect(tx, ty, 2.6 * TILE, 4);
      ctx.fillStyle = '#ffb03b'; ctx.fillRect(tx + 34, ty + 26, 10, 16); Atmo.addLight(tx + 39, ty + 34, 80, '255, 176, 59', 0.8);
    });
    ctx.fillStyle = '#fde68a'; ctx.fillText('EAST GATE · RAIL YARD', 45.4 * TILE, 14.2 * TILE);
    // v0.14 North Gate: two squat towers over the alley road, barred until the Reeve's word comes
    [19.2, 24].forEach(tx => {
      ctx.fillStyle = '#323a50'; ctx.fillRect(tx * TILE, 0, 1.8 * TILE, 2.6 * TILE); ctx.fillStyle = '#58627f'; ctx.fillRect(tx * TILE, 2.6 * TILE - 4, 1.8 * TILE, 4);
      Atmo.addLight(tx * TILE + 28, 1.1 * TILE + 7, 80, '255, 176, 59', 0.8); ctx.fillStyle = '#ffb03b'; ctx.fillRect(tx * TILE + 23, 1.1 * TILE, 10, 14); ctx.fillStyle = '#ffe08a'; ctx.fillRect(tx * TILE + 25, 1.1 * TILE + 3, 6, 8);
    });
    if (!northGateOpen()) { ctx.fillStyle = '#3b2418'; for (let i = 0; i < 5; i++) ctx.fillRect(21 * TILE + 6 + i * 19, 0, 6, 2.2 * TILE); ctx.fillStyle = '#7d5232'; ctx.fillRect(21 * TILE, 0.8 * TILE, 3 * TILE, 6); }
    ctx.fillStyle = '#fde68a'; ctx.fillText(northGateOpen() ? 'NORTH GATE · THE ORE ROAD' : 'NORTH GATE · BARRED', 22.5 * TILE, 3.3 * TILE);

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
    const fl = 0.8 + Math.sin(state.time * 8) * 0.2; Atmo.addLight(WW_CAMPFIRE.x, WW_CAMPFIRE.y, 190, '255, 150, 70', 1, true); Atmo.addSmoke(WW_CAMPFIRE.x, WW_CAMPFIRE.y - 10);
    ctx.fillStyle = `rgba(249, 115, 22, ${0.25 * fl})`; ctx.beginPath(); ctx.arc(WW_CAMPFIRE.x, WW_CAMPFIRE.y, WW_CAMPFIRE.r, 0, Math.PI * 2); ctx.fill();
    ctx.font = '22px Inter'; ctx.fillText('🔥', WW_CAMPFIRE.x, WW_CAMPFIRE.y + 7);
    ctx.fillStyle = '#fde68a'; ctx.font = '700 10px Inter'; ctx.fillText("RANGER'S REST CAMPFIRE", WW_CAMPFIRE.x, WW_CAMPFIRE.y + 26);
    drawWayshrineObj(WW_WAYSHRINE.x, WW_WAYSHRINE.y, state.wayshrines.rangers_rest);
    WW_BUILDINGS.forEach(drawBuilding);

    // Cinder Run burned stream
    ctx.fillStyle = 'rgba(30, 41, 59, 0.7)'; ctx.fillRect(16 * TILE, 75 * TILE, 50 * TILE, 26);
    // Grimfang's Den: a mossy outcrop with the cave mouth at its foot (v0.16)
    if (onCam(WW_DEN_MOUTH.x, WW_DEN_MOUTH.y - 80, 220)) {
      const gp = 0.5 + Math.sin(state.time * 3) * 0.25;
      Atmo.addLight(WW_DEN_MOUTH.x, WW_DEN_MOUTH.y - 10, 120, '132, 204, 22', 0.5);
      ctx.fillStyle = `rgba(132, 204, 22, ${0.16 * gp})`; ctx.beginPath(); ctx.ellipse(WW_DEN_MOUTH.x, WW_DEN_MOUTH.y + 4, 90, 30, 0, 0, Math.PI * 2); ctx.fill();
      drawProp('prop_cavemouth', WW_DEN_MOUTH.x, WW_DEN_MOUTH.y + 4);
      ctx.fillStyle = '#d9f99d'; ctx.font = '800 10px Inter'; ctx.textAlign = 'center'; ctx.fillText("GRIMFANG'S DEN", WW_DEN_MOUTH.x, WW_DEN_MOUTH.y - 170);
    }

    WW_WAYSTONES.forEach((ws, wi) => {
      if (!onCam(ws.x, ws.y, 40)) return;
      if (waystoneDark(wi)) {
        ctx.fillStyle = '#4b5563'; ctx.fillRect(ws.x - 7, ws.y - 18, 14, 24); ctx.fillStyle = '#1f2937'; ctx.fillRect(ws.x - 5, ws.y - 24, 10, 7);
        if (state.quests.active.q_waystones) { ctx.font = '900 14px Inter'; ctx.textAlign = 'center'; ctx.fillStyle = '#fde047'; ctx.fillText('✦', ws.x, ws.y - 32 + Math.sin(state.time * 4 + ws.x) * 3); }
        return;
      }
      Atmo.addLight(ws.x, ws.y - 10, 70, '251, 191, 36', 0.6); ctx.fillStyle = 'rgba(251, 191, 36, 0.18)'; ctx.beginPath(); ctx.arc(ws.x, ws.y, 22, 0, Math.PI * 2); ctx.fill();
      if (!drawProp('prop_waystone', ws.x, ws.y + 8)) {
        ctx.fillStyle = '#64748b'; ctx.fillRect(ws.x - 5, ws.y - 12, 10, 16);
        ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(ws.x, ws.y - 12, 4, 0, Math.PI * 2); ctx.fill();
      }
    });
    if (onCam(WW_SLIDE.x, WW_SLIDE.y, 200)) {
      if (!slideClear()) { drawProp('prop_rubble', WW_SLIDE.x, WW_SLIDE.y + 22); ctx.fillStyle = '#fde68a'; ctx.font = '800 10px Inter'; ctx.textAlign = 'center'; ctx.fillText('ROCKSLIDE · RAIL CREW AT WORK', WW_SLIDE.x, WW_SLIDE.y - 62); }
      else { drawProp('prop_rubble', WW_SLIDE.x - 120, WW_SLIDE.y + 18, 1.2); drawProp('prop_rubble', WW_SLIDE.x + 124, WW_SLIDE.y + 14, 1.1); ctx.fillStyle = '#d9f99d'; ctx.font = '800 10px Inter'; ctx.textAlign = 'center'; ctx.fillText('THE VALE ROAD → THORNMERE', WW_SLIDE.x, WW_SLIDE.y - 34); }
    }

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
    [[0, 11.6 * TILE], [0, 16 * TILE]].forEach(([tx, ty]) => { ctx.fillStyle = '#323a50'; ctx.fillRect(tx, ty, 1.6 * TILE, 1.4 * TILE); ctx.fillStyle = '#ffb03b'; ctx.fillRect(tx + 18, ty + 14, 10, 14); Atmo.addLight(tx + 23, ty + 21, 80, '255, 176, 59', 0.8); });
    ctx.fillStyle = '#fde68a'; ctx.fillText('TO IRONHEARTH', 2.6 * TILE, 12.6 * TILE);
    const tr = AssetManager.get('prop_train');
    if (tr) ctx.drawImage(tr, HG_TRAIN.x, HG_TRAIN.y, HG_TRAIN.w, HG_TRAIN.h); else { ctx.fillStyle = '#2f3a52'; ctx.fillRect(HG_TRAIN.x, HG_TRAIN.y + 10, HG_TRAIN.w, HG_TRAIN.h - 10); }
    const steam = (state.time * 18) % 40;
    ctx.fillStyle = 'rgba(226, 232, 240, 0.25)'; ctx.beginPath(); ctx.arc(HG_TRAIN.x + 33, HG_TRAIN.y - 6 - steam, 14 + steam * 0.4, 0, Math.PI * 2); ctx.fill();
    HG_BUILDINGS.forEach(drawBuilding);
    drawProp('prop_signalbox', HG_SIGNAL.x, HG_SIGNAL.y);
    HG_LAMPS.forEach(l => { if (onCam(l.x, l.y) && drawProp('prop_lamp', l.x, l.y + 4)) { ctx.fillStyle = 'rgba(255, 190, 90, 0.1)'; ctx.beginPath(); ctx.arc(l.x, l.y - 26, 40, 0, Math.PI * 2); ctx.fill(); } });
    ctx.fillStyle = '#fde68a'; ctx.font = '800 10px Inter'; ctx.fillText('ARRIVAL PLATFORM', 42 * TILE, 12.6 * TILE);
  } else if (state.mapId === 'thornmere') {
    renderThornmere(map);
  } else if (state.mapId === 'millward') {
    renderMillward(map);
  } else if (state.mapId === 'anvil_reaches') {
    renderAnvil(map);
  } else if (state.mapId === 'ashen_quarry') {
    renderQuarry(map);
  } else if (state.mapId === 'shaft_nine') {
    renderShaft(map);
  } else if (state.mapId === 'inn') {
    renderInn(map);
  } else if (state.mapId === 'grimfang_den') {
    renderDen(map);
  } else {
    renderSlagborn(map);
    if (state.varekDefeated) {
      const gl = 0.6 + Math.sin(state.time * 4) * 0.3;
      ctx.fillStyle = `rgba(250, 204, 21, ${0.3 * gl})`; ctx.beginPath(); ctx.arc(SHIFT_LEDGER.x, SHIFT_LEDGER.y, 24, 0, Math.PI * 2); ctx.fill();
      ctx.font = '20px Inter'; ctx.fillText('📖', SHIFT_LEDGER.x, SHIFT_LEDGER.y + 7);
      ctx.fillStyle = '#fef08a'; ctx.font = '700 10px Inter'; ctx.fillText('DEEPVEIN SHIFT LEDGER', SHIFT_LEDGER.x, SHIFT_LEDGER.y - 20);
    }
  }
}

function drawWayshrineObj(x, y, unlocked) {
  Atmo.addLight(x, y - 6, unlocked ? 110 : 60, '150, 190, 255', unlocked ? 1 : 0.4);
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
    const col = m.buffs.aegis > 0 ? '96, 165, 250' : '192, 132, 252', pulse = 0.5 + Math.sin(state.time * 5) * 0.15;
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = `rgba(${col}, ${0.12 * pulse + 0.05})`; ctx.beginPath(); ctx.arc(m.x, m.y - 4, 27, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = `rgba(${col}, ${0.55 + pulse * 0.3})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(m.x, m.y - 4, 27, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)'; ctx.beginPath(); ctx.arc(m.x - 9, m.y - 15, 4, 0, Math.PI * 2); ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
  }
  const [lx, ly] = lunge(m), hid = (m.id === 'main' && state.stealth) || m.smokeT > 0;
  if (hid) {
    const pl = 0.5 + Math.sin(state.time * 4) * 0.2;
    ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(196, 181, 253, ${0.35 * pl})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(m.x, m.y - 4, 18, 26, 0, 0, Math.PI * 2); ctx.stroke(); ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 0.38;
  }
  drawSpriteOrFallback(m.look ? lookSprite(AssetManager.get(`sprite_${m.cls}`), m.cls, m.look) : `sprite_${m.cls}`, m.x + lx, m.y - 4 + bob + ly, 48, 48, m.facing, m.animPhase, () => {
    ctx.fillStyle = m.hp <= 0 ? '#475569' : def.color; ctx.fillRect(m.x - 10 + lx, m.y - 12 + bob + ly, 20, 20);
    ctx.fillStyle = '#fde68a'; ctx.fillRect(m.x - 7 + lx, m.y - 22 + bob + ly, 14, 11);
    ctx.fillStyle = '#0f172a'; ctx.fillRect(m.x + lx + (m.facing > 0 ? 1 : -5), m.y - 18 + bob + ly, 3, 3);
  }, swingP(m) >= 0);
  ctx.globalAlpha = 1;
  if (m.hold) { ctx.fillStyle = '#c4b5fd'; ctx.font = '700 9px Inter'; ctx.textAlign = 'center'; ctx.fillText('⏸ holding', m.x, m.y + 30); }

  if (m.hp <= 0) { ctx.globalAlpha = 0.7; ctx.font = '16px Inter'; ctx.textAlign = 'center'; ctx.fillText('💀', m.x, m.y - 30); ctx.globalAlpha = 1; }
  ctx.fillStyle = isPlayer ? '#ffffff' : '#cbd5e1'; ctx.font = '700 10px Inter'; ctx.textAlign = 'center';
  ctx.fillText(m.name, m.x, m.y - 28);
}

function drawEnemy(e) {
  if (e.kind === 'auger') { drawAuger(e); return; }
  if (e.dormant) ctx.globalAlpha = 0.75;
  const isTarget = e.id === state.targetEnemyId;
  const radius = e.tier === 'boss' ? 28 : e.tier === 'rare' ? 21 : 15;
  const drawSize = e.tier === 'boss' ? 72 : e.tier === 'rare' ? 56 : 48;
  const dispColor = e.disposition === 'neutral' && !e.inCombat ? '#facc15' : '#ef4444';

  if (isTarget) {
    ctx.strokeStyle = dispColor; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(e.x, e.y + radius * 0.65, radius + 8, radius * 0.48, 0, 0, Math.PI * 2); ctx.stroke();
  }
  const [elx, ely] = lunge(e);
  drawSpriteOrFallback(e.spriteKey, e.x + elx, e.y - 2 + ely, drawSize, drawSize, e.facing, e.animPhase, () => {
    ctx.fillStyle = e.tier === 'boss' ? '#991b1b' : e.tier === 'rare' ? '#6b21a8' : e.kind === 'wolf' ? '#64748b' : e.kind === 'boar' ? '#78350f' : e.kind === 'surveyor' ? '#1d4ed8' : '#b91c1c';
    ctx.fillRect(e.x - radius, e.y - radius, radius * 2, radius * 1.8);
    if (e.tier !== 'normal') { ctx.strokeStyle = e.tier === 'boss' ? '#f59e0b' : '#cbd5e1'; ctx.lineWidth = 2.5; ctx.strokeRect(e.x - radius, e.y - radius, radius * 2, radius * 1.8); }
  });
  if (e.slowTimer > 0 || e.burnTimer > 0) {
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.28 + Math.sin(state.time * 6) * 0.06;
    ctx.fillStyle = e.slowTimer > 0 ? '#7dd3fc' : '#f97316'; ctx.beginPath(); ctx.ellipse(e.x, e.y - 2, drawSize * 0.36, drawSize * 0.42, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    if (e.burnTimer > 0 && Math.random() < 0.3) burst(e.x + (Math.random() - 0.5) * 20, e.y - 10, '#fb923c', 1, { angle: -Math.PI / 2, spread: 0.6, speed: 40, life: 0.4 });
  }
  atmoUi(() => enemyBars(e, radius));
  if (e.dormant) ctx.globalAlpha = 1;
}
function enemyBars(e, radius) {
  const bw = radius * 2.4, dispColor = e.disposition === 'neutral' && !e.inCombat ? '#facc15' : '#ef4444';
  ctx.fillStyle = '#0f172a'; ctx.fillRect(e.x - bw / 2, e.y - radius - 14, bw, 6);
  ctx.fillStyle = dispColor; ctx.fillRect(e.x - bw / 2, e.y - radius - 14, bw * Math.max(0, e.hp / e.maxHp), 6);
  if (e.ward > 0) { const w = Math.min(1, e.ward / (e.maxHp * 0.2)); ctx.fillStyle = 'rgba(224, 242, 254, 0.9)'; ctx.fillRect(e.x - bw / 2, e.y - radius - 14, bw * w, 3); }
  if (e.cast) {
    ctx.fillStyle = '#facc15'; ctx.font = '800 11px Inter'; ctx.textAlign = 'center';
    ctx.fillText(`⚡ ${e.cast.name}`, e.x, e.y - radius - 20);
  }
  if (e.dormant) { ctx.globalAlpha = 1; ctx.fillStyle = '#e2e8f0'; ctx.font = 'italic 700 10px Inter'; ctx.textAlign = 'center'; ctx.fillText('watching', e.x, e.y - radius - 22); }
}

// Rounded-rect path that works on old Android WebViews (ctx.roundRect needs Chrome 99+)
function rrectPath(c, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
const drawList = [];
let lastMiniT = -1, lastMiniMap = null;
// ---- v0.21 Atmosphere: while the grade is on, world text (names, labels, markers, node icons) and a few overlays
// (bars, telegraphs, speech) are queued and drawn after the light map, so night never makes them hard to read.
let atmoQ = null;
const _fillText = CanvasRenderingContext2D.prototype.fillText, _strokeText = CanvasRenderingContext2D.prototype.strokeText;
function qText(stroke) { return function (s, x, y, mw) { atmoQ.push({ s, x, y, mw, stroke, m: this.getTransform(), font: this.font, st: stroke ? this.strokeStyle : this.fillStyle, lw: this.lineWidth, al: this.textAlign, bl: this.textBaseline, ga: this.globalAlpha }); }; }
const qFill = qText(false), qStroke = qText(true);
function atmoUi(fn) { if (atmoQ) atmoQ.push({ fn, m: ctx.getTransform(), ga: ctx.globalAlpha }); else fn(); }
function atmoUnpatch() { delete ctx.fillText; delete ctx.strokeText; }
function atmoFlush() {
  const q = atmoQ; atmoQ = null; atmoUnpatch(); if (!q) return;
  ctx.save();
  for (const e of q) {
    ctx.setTransform(e.m); ctx.globalAlpha = e.ga;
    if (e.fn) { ctx.save(); e.fn(); ctx.restore(); continue; }
    ctx.font = e.font; ctx.textAlign = e.al; ctx.textBaseline = e.bl;
    if (e.stroke) { ctx.strokeStyle = e.st; ctx.lineWidth = e.lw; if (e.mw === undefined) ctx.strokeText(e.s, e.x, e.y); else ctx.strokeText(e.s, e.x, e.y, e.mw); }
    else { ctx.fillStyle = e.st; if (e.mw === undefined) ctx.fillText(e.s, e.x, e.y); else ctx.fillText(e.s, e.x, e.y, e.mw); }
  }
  ctx.restore();
}
const subAt = (map, p) => map.subzones.find(z => p.x >= z.x1 && p.x <= z.x2 && p.y >= z.y1 && p.y <= z.y2);
function atmoFrame(camX, camY) {
  const map = MAPS[state.mapId], p = getPlayer(), id = state.mapId;
  let pit = 1, heights = 1, bandY = null;
  if (id === 'ashen_quarry' && p) { const z = subAt(map, p); pit = z && z.id === 'aq_floor' ? 1 : z && z.id === 'aq_benches' ? 0.7 : 0.3; }
  if (id === 'anvil_reaches' && p) heights = Math.max(0.25, Math.min(1, 1 - (p.y / TILE - 12) / 30));
  if (id === 'thornmere') bandY = (TV_RIVER.y1 + TV_RIVER.y2) / 2 * TILE;
  const bandH = id === 'thornmere' ? (TV_RIVER.y2 - TV_RIVER.y1) * TILE : 0;
  Atmo.frame({ active: ATMO_MAPS.has(id), mode: settings.atmo || 'full', f: (state.clock || 0) / Atmo.DAY_LEN, zone: id, t: state.time, camX, camY, W: canvas.width, H: canvas.height, mapW: map.w, mapH: map.h, pit, heights, bandY, bandH });
}

function render() {
  placeToast();
  ctx.imageSmoothingEnabled = false;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; // self-heal: never inherit a broken transform
  atmoUnpatch(); atmoQ = null;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  const sh = state.shakeT > 0 ? state.shakeMag * (state.shakeT / 0.14) : 0;
  const camX = Math.round(state.camera.x + (Math.random() - 0.5) * sh * 2), camY = Math.round(state.camera.y + (Math.random() - 0.5) * sh * 2);
  ctx.translate(-camX, -camY);
  atmoFrame(camX, camY);
  if (Atmo.frameOn()) { atmoQ = []; ctx.fillText = qFill; ctx.strokeText = qStroke; }

  atmoTerrain = true; renderMapTerrain(); atmoTerrain = false;

  // Telegraphs (above the night grade when it is on)
  state.telegraphs.forEach(tg => atmoUi(() => drawTelegraph(tg)));

  // Nodes
  for (const n of state.nodes) {
    if (n.map !== state.mapId || n.respawn > 0 || !onCam(n.x, n.y)) continue;
    const acc = nodeAccess(n); if (!acc) continue;
    const m = MATS[n.mat], low = acc === 'low', glow = low ? 0.25 : 0.6 + Math.sin(state.time * 4 + n.x) * 0.3;
    if (n.type === 'essence') {
      const fy = n.y - 6 + Math.sin(state.time * 2 + n.x) * 4;
      if (!low) Atmo.addLight(n.x, fy, 60, MAT_COLOR.essence, 0.7);
      ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(${MAT_COLOR.essence}, ${glow * 0.5})`; ctx.beginPath(); ctx.arc(n.x, fy, 16, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = n.mat === 'ember' ? `rgba(255, 176, 59, ${glow})` : n.mat === 'hearthglass' ? `rgba(255, 224, 138, ${glow})` : n.mat === 'forgemote' ? `rgba(255, 122, 42, ${glow})` : `rgba(125, 211, 252, ${glow})`;
      ctx.beginPath(); ctx.arc(n.x, fy, 6, 0, Math.PI * 2); ctx.fill(); ctx.globalCompositeOperation = 'source-over';
      if (!reducedFx() && Math.random() < 0.08) burst(n.x, fy, '#fde68a', 1, { speed: 20, life: 0.6, vy: -20, size: 2 });
    } else {
      ctx.fillStyle = `rgba(${MAT_COLOR[m.prof]}, ${glow})`; ctx.beginPath(); ctx.arc(n.x, n.y, 13, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = low ? 0.5 : 1; ctx.font = '14px Inter'; ctx.textAlign = 'center'; ctx.fillText(m.icon, n.x, n.y + 5); ctx.globalAlpha = 1;
    }
  }

  // Quest objects
  for (const o of WORLD_OBJECTS) {
    if (o.map !== state.mapId || o.kind === 'waystone' || !onCam(o.x, o.y)) continue;
    const usable = objectUsable(o), used = state.objectsUsed[o.id];
    if (o.kind === 'stake') { if (used) continue; ctx.fillStyle = '#5a3822'; ctx.fillRect(o.x - 2, o.y - 22, 4, 26); ctx.fillStyle = '#59e6ff'; ctx.fillRect(o.x - 4, o.y - 28, 8, 7); ctx.fillStyle = '#1fa6d4'; ctx.fillRect(o.x + 2, o.y - 20, 8, 5); }
    else if (o.kind === 'crate') { ctx.fillStyle = used ? '#3b2a1a' : '#7d5232'; ctx.fillRect(o.x - 13, o.y - 16, 26, 20); ctx.fillStyle = '#4a3020'; ctx.fillRect(o.x - 13, o.y - 8, 26, 3); ctx.fillStyle = '#a3e635'; if (!used) ctx.fillRect(o.x - 3, o.y - 14, 6, 4); }
    else if (o.kind === 'scrip') { ctx.fillStyle = used ? '#27272a' : '#52525b'; ctx.fillRect(o.x - 12, o.y - 14, 24, 17); ctx.fillStyle = '#c9a24a'; ctx.fillRect(o.x - 12, o.y - 9, 24, 3); ctx.fillRect(o.x - 2, o.y - 12, 4, 6); }
    else if (o.kind === 'spring') { ctx.fillStyle = 'rgba(163, 230, 53, 0.55)'; ctx.beginPath(); ctx.ellipse(o.x, o.y, 22, 10, 0, 0, Math.PI * 2); ctx.fill(); }
    else if (o.kind === 'rubble') { if (used || slideClear()) continue; ctx.fillStyle = '#7d766a'; ctx.beginPath(); ctx.ellipse(o.x, o.y - 6, 22, 15, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#9c9486'; ctx.beginPath(); ctx.ellipse(o.x - 5, o.y - 12, 10, 6, 0, 0, Math.PI * 2); ctx.fill(); }
    else if (o.kind === 'meter') { if (!drawProp('prop_meterbox', o.x, o.y + 4)) { ctx.fillStyle = '#3a4a63'; ctx.fillRect(o.x - 10, o.y - 30, 20, 16); } if (used) { ctx.fillStyle = '#17111f'; ctx.fillRect(o.x - 8, o.y - 34, 16, 4); } }
    else if (o.kind === 'crop') { if (used) continue; ctx.fillStyle = '#7d7a5a'; ctx.fillRect(o.x - 2, o.y - 24, 4, 26); ctx.fillStyle = '#9be22e'; ctx.fillRect(o.x - 5, o.y - 30, 10, 8); }
    else if (o.kind === 'manifest' || o.kind === 'cellcrate') {
      ctx.fillStyle = used ? '#3b2a1a' : '#7d5232'; ctx.fillRect(o.x - 16, o.y - 22, 32, 26); ctx.fillStyle = '#4a3020'; ctx.fillRect(o.x - 16, o.y - 12, 32, 3);
      ctx.fillStyle = '#3a4a63'; ctx.fillRect(o.x - 6, o.y - 20, 12, 7); ctx.fillStyle = '#59e6ff'; ctx.fillRect(o.x - 3, o.y - 18, 6, 2);
      if (!used) { ctx.fillStyle = '#efe3b8'; ctx.fillRect(o.x + 6, o.y - 8, 8, 9); }
    }
    else if (o.kind === 'sluice') { ctx.fillStyle = '#5a3822'; ctx.fillRect(o.x - 14, o.y - 22, 28, 6); ctx.fillRect(o.x - 14, o.y - 22, 5, 26); ctx.fillRect(o.x + 9, o.y - 22, 5, 26); ctx.fillStyle = used ? 'rgba(155, 226, 46, 0.8)' : '#2a5a78'; ctx.fillRect(o.x - 9, o.y - 16, 18, 20); }
    else if (o.kind === 'drum') { if (used) { ctx.fillStyle = 'rgba(159, 214, 234, 0.6)'; ctx.fillRect(o.x - 12, o.y - 22, 24, 4); } }
    else if (o.kind === 'cart') { drawProp(used ? 'prop_orecart_empty' : 'prop_orecart', o.x, o.y + 4); if (used) { ctx.fillStyle = '#9a9384'; ctx.fillRect(o.x + 16, o.y - 2, 10, 5); ctx.fillStyle = '#c9a24a'; ctx.fillRect(o.x + 22, o.y - 4, 4, 3); } }
    else if (o.kind === 'notice') drawProp('prop_noticepost', o.x, o.y + 4);
    else if (o.kind === 'desk') { drawProp('prop_tallydesk', o.x, o.y + 4); if (used) { const f = 0.6 + Math.sin(state.time * 9 + o.x) * 0.3; ctx.fillStyle = `rgba(255, 122, 42, ${f})`; ctx.fillRect(o.x - 12, o.y - 26, 10, 8); ctx.fillStyle = 'rgba(255, 192, 74, 0.8)'; ctx.fillRect(o.x - 9, o.y - 30, 4, 5); } }
    else if (o.kind === 'contract') { ctx.fillStyle = used ? '#27272a' : '#3a3940'; ctx.fillRect(o.x - 12, o.y - 16, 24, 18); ctx.fillStyle = '#8a2a22'; ctx.fillRect(o.x - 12, o.y - 10, 24, 3); ctx.fillStyle = '#c9a24a'; ctx.fillRect(o.x - 3, o.y - 13, 6, 6); }
    else if (o.kind === 'bunk' && used) { const f = (state.time * 0.8 + o.x) % 1; ctx.globalAlpha = 1 - f; drawSpriteOrFallback('npc_debtminer', o.x - 10 + f * 30, o.y + 8 + f * 30, 48, 48, 1, state.time * 3, () => {}); ctx.globalAlpha = 1; }
    else if (o.kind === 'stack') { ctx.fillStyle = '#3a3940'; ctx.fillRect(o.x - 3, o.y - 26, 6, 26); ctx.fillStyle = used ? '#6a6e78' : '#c9a24a'; ctx.save(); ctx.translate(o.x, o.y - 24); ctx.rotate(used ? 1.2 : -0.5); ctx.fillRect(-2, -16, 4, 16); ctx.restore(); }
    else if (o.kind === 'core') { if (!used) { const f = 0.55 + Math.sin(state.time * 3 + o.x) * 0.3; ctx.fillStyle = `rgba(255, 176, 59, ${f})`; ctx.beginPath(); ctx.arc(o.x, o.y - 8, 7, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#ffe08a'; ctx.fillRect(o.x - 2, o.y - 10, 4, 4); } }
    else if (o.kind === 'lift') drawProp('prop_lift', o.x, o.y + 6);
    else if (o.kind === 'chain' && !used) { ctx.strokeStyle = '#8d929e'; ctx.lineWidth = 3; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.ellipse(o.x - 12 + k * 8, o.y - 8, 5, 3, 0.6, 0, Math.PI * 2); ctx.stroke(); } ctx.fillStyle = '#8a2a22'; ctx.fillRect(o.x + 16, o.y - 14, 8, 10); }
    else if (o.kind === 'relay') { ctx.fillStyle = '#24324a'; ctx.fillRect(o.x - 18, o.y - 34, 36, 36); ctx.fillStyle = '#3a4a63'; ctx.fillRect(o.x - 15, o.y - 31, 30, 30); ctx.fillStyle = used ? '#475569' : '#59e6ff'; ctx.fillRect(o.x - 6, o.y - 24, 12, 14); }
    if (usable) { ctx.font = '900 14px Inter'; ctx.textAlign = 'center'; ctx.fillStyle = '#fde047'; ctx.fillText('✦', o.x, o.y - 34 + Math.sin(state.time * 4 + o.x) * 3); }
  }

  // Portals
  PORTALS.filter(pt => pt.map === state.mapId).forEach(pt => {
    Atmo.addLight(pt.x, pt.y, pt.r * 3, '120, 200, 255', 0.8);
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

  drawFx(true);
  if (state.playerCast) drawRunes(getPlayer().x, getPlayer().y, state.playerCast.special === 'hearth' ? '#38bdf8' : CLASS_DEFS[getPlayer().cls].color, state.time);
  for (const e of getMapEnemies()) if (e.alive && e.cast && onCam(e.x, e.y)) drawRunes(e.x, e.y, '#facc15', state.time * 1.4, e.tier === 'boss' ? 34 : 24);

  // Y-Sorted Entities
  const vx0 = state.camera.x - 90, vy0 = state.camera.y - 110, vx1 = state.camera.x + canvas.width + 90, vy1 = state.camera.y + canvas.height + 90;
  const onScreen = o => o.x > vx0 && o.x < vx1 && o.y > vy0 && o.y < vy1;
  drawList.length = 0;
  for (const npc of QUEST_GIVERS) if (npc.map === state.mapId && !(npc.hidden && npc.hidden()) && onScreen(npc)) drawList.push({ y: npc.y, t: 0, o: npc });
  for (const e of getMapEnemies()) if (e.alive && onScreen(e)) drawList.push({ y: e.y, t: 1, o: e });
  for (const m of state.party) drawList.push({ y: m.y, t: 2, o: m });
  for (const w of wfList()) if (onScreen(w)) drawList.push({ y: w.y, t: 4, o: w });
  for (const m of state.party) if (m.pet && onScreen(m.pet)) drawList.push({ y: m.pet.y, t: 6, o: m.pet });
  if (state.mapId === 'shaft_nine') snDrawables(drawList);
  if (state.mapId === 'inn') innDrawables(drawList);
  const trees = TREE_SETS[state.mapId];
  if (trees) for (const t of trees) if (t.x > vx0 - 60 && t.x < vx1 + 60 && t.base > vy0 && t.base < vy1 + 140) drawList.push({ y: t.base - 14, t: 3, o: t });
  if (trees && Atmo.shadeOn()) for (const t of trees) {   // tree shadows go down before anyone stands on them
    if (t.x < vx0 - 160 || t.x > vx1 + 160 || t.base < vy0 - 40 || t.base > vy1 + 60) continue;
    const img = AssetManager.get(treeKey(t)); if (!img) continue;
    const w = img.naturalWidth * t.s, h = img.naturalHeight * t.s; Atmo.dropShadow(ctx, img, Math.round(t.x - w / 2), Math.round(t.base) - 2, w, h);
  }
  if (Atmo.frameOn()) {   // the party carries a little light; fire bolts light the ground they cross
    for (const m of state.party) if (m.hp > 0) Atmo.addLight(m.x, m.y - 6, m.id === state.controlledId ? 130 : 80, '190, 200, 230', m.id === state.controlledId ? 1 : 0.5);
    for (const pr of state.projectiles) if (pr.kind === 'fire') Atmo.addLight(pr.x, pr.y, 90, '255, 150, 70', 0.8);
  }
  drawList.sort((a, b) => a.y - b.y);
  for (const d of drawList) { if (d.t === 5) d.o(); else if (d.t === 6) drawPet(d.o); else if (d.t === 0) drawQuestGiver(d.o); else if (d.t === 1) drawEnemy(d.o); else if (d.t === 3) drawTree(d.o); else if (d.t === 4) drawWayfarer(d.o); else { drawPartyMember(d.o); const o = d.o; atmoUi(() => drawSayBubble(o)); } }
  state.party.forEach(drawSlash); wfList().forEach(drawSlash); drawHitFx();   // effects on top: canopies never hide a swing
  if (atmoQ) { atmoUnpatch(); Atmo.apply(ctx); atmoFlush(); }   // v0.21 the grade, lights and weather, then the readable bits

  if (activeInteract && !isAnyModalOpen()) {
    const px = activeInteract.x, py = activeInteract.y - 58;
    ctx.save(); ctx.font = '800 11px Inter, sans-serif';
    const tw = ctx.measureText(activeInteract.pill).width + 18;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)'; ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 1.5;
    ctx.beginPath(); rrectPath(ctx, px - tw / 2, py - 12, tw, 22, 11); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fef3c7'; ctx.textAlign = 'center'; ctx.fillText(activeInteract.pill, px, py + 3); ctx.restore();
  }

  drawFx(false);
  ctx.globalCompositeOperation = 'lighter';
  state.projectiles.forEach(pr => {
    if (pr.kind === 'arrow') {
      const dx = pr.dx != null ? pr.dx : 1, dy = pr.dy != null ? pr.dy : 0, tx = pr.x - dx * 18, ty = pr.y - dy * 18;
      ctx.strokeStyle = '#7d5232'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(pr.x, pr.y); ctx.stroke();
      ctx.fillStyle = '#e2e8f0'; ctx.beginPath(); ctx.moveTo(pr.x + dx * 6, pr.y + dy * 6); ctx.lineTo(pr.x - dy * 3, pr.y + dx * 3); ctx.lineTo(pr.x + dy * 3, pr.y - dx * 3); ctx.fill();
      ctx.strokeStyle = pr.isCrit ? '#facc15' : '#a3e635'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(tx - dy * 4, ty + dx * 4); ctx.lineTo(tx + dx * 4, ty + dy * 4); ctx.lineTo(tx + dy * 4, ty - dx * 4); ctx.stroke();
      return;
    }
    const big = pr.kind === 'fire' ? 13 : pr.kind === 'arcane' ? 10 : pr.kind === 'holy' ? 9 : 8;
    ctx.globalAlpha = 0.35; ctx.fillStyle = pr.color; ctx.beginPath(); ctx.arc(pr.x, pr.y, big, 0, Math.PI * 2); ctx.fill();
    if (pr.kind === 'holy' && pr.dx != null) { ctx.globalAlpha = 0.8; ctx.strokeStyle = '#fde047'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(pr.x - pr.dx * 26, pr.y - pr.dy * 26); ctx.lineTo(pr.x, pr.y); ctx.stroke(); }
    ctx.globalAlpha = 1; ctx.fillStyle = pr.color; ctx.beginPath(); ctx.arc(pr.x, pr.y, big * 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(pr.x, pr.y, big * 0.22, 0, Math.PI * 2); ctx.fill();
  });
  for (const pt of state.particles) {
    if (!pt.glow) continue;
    const k = Math.max(0, pt.life / (pt.maxLife || 0.5)), sz = pt.size * (0.5 + k * 0.5);
    ctx.globalAlpha = Math.min(1, k * 1.6); ctx.fillStyle = pt.color; ctx.fillRect(pt.x - sz / 2, pt.y - sz / 2, sz, sz);
  }
  ctx.globalCompositeOperation = 'source-over';
  for (const pt of state.particles) {
    if (pt.glow) continue;
    const k = Math.max(0, pt.life / (pt.maxLife || 0.5)); ctx.globalAlpha = Math.min(1, k * 1.6); ctx.fillStyle = pt.color; ctx.fillRect(pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size);
  }
  ctx.globalAlpha = 1;
  state.floatingTexts.forEach(ft => {
    ctx.globalAlpha = Math.min(1, ft.life / (ft.maxLife * 0.4));
    ctx.font = `800 ${ft.size}px Inter, sans-serif`; ctx.textAlign = 'center';
    ctx.strokeStyle = 'rgba(2, 6, 23, 0.9)'; ctx.lineWidth = 3; ctx.strokeText(ft.text, ft.x, ft.y);
    ctx.fillStyle = ft.color; ctx.fillText(ft.text, ft.x, ft.y);
  });
  ctx.globalAlpha = 1;
  if (devOn('overlay')) drawDevOverlay();
  ctx.restore();
  if (devOn('overlay')) drawDevReadout();

  // Minimap redraws ~8x/sec (and instantly on map change) instead of every frame
  if (state.time - lastMiniT > 0.125 || lastMiniMap !== state.mapId) {
    lastMiniT = state.time; lastMiniMap = state.mapId;
    renderMinimap(miniCtx, miniCanvas.width, miniCanvas.height, false);
  }
}

function renderMinimap(c, w, h, full) {
  const map = MAPS[state.mapId];
  const sx = w / map.w, sy = h / map.h;
  c.fillStyle = state.mapId === 'ironhearth' ? '#1e293b' : state.mapId === 'whispering_woods' ? '#143322' : state.mapId === 'thornmere' ? '#3e5a26' : state.mapId === 'millward' || state.mapId === 'slagborn_hollow' ? '#0d0b0f' : state.mapId === 'grimfang_den' ? '#090a08' : state.mapId === 'inn' ? '#0e0906' : state.mapId === 'shaft_nine' ? '#0b0a0c' : state.mapId === 'anvil_reaches' ? '#57524a' : state.mapId === 'ashen_quarry' ? '#6e6b65' : '#1c1917';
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
    c.fillText(northGateOpen() ? '↑ North Gate' : '↑ North Gate (barred)', 22.5 * TILE * sx, 4.6 * TILE * sy);
  }

  if (state.mapId === 'thornmere') {
    TV_FIELDS.forEach(f => R(f, f.blight ? '#6a6248' : '#9a8a40')); R(TV_SEEP, '#4a5a30'); R(TV_YARD, '#555050');
    R({ x1: 0, y1: TV_RIVER.y1, x2: 120, y2: TV_RIVER.y2 }, '#2f6a8c'); TV_ROADS.forEach(r => R(r, '#7a6445')); R(TV_SQUARE, '#a89878');
    TV_BRIDGES.forEach(b => R({ x1: b.x1, y1: TV_RIVER.y1, x2: b.x2, y2: TV_RIVER.y2 }, '#8a6440'));
    TV_BUILDINGS.forEach(b => B(b, b.key === 'prop_depot' ? '#3a4a63' : '#a0603a'));
    c.fillStyle = '#59e6ff'; TV_PYLONS.forEach(p => c.fillRect(p.x * sx - 1, p.y * sy - 1, full ? 4 : 2, full ? 4 : 2));
    c.fillStyle = 'rgba(155, 226, 46, 0.35)'; TV_POOLS.forEach(([x, y, r]) => { c.beginPath(); c.arc(x * TILE * sx, y * TILE * sy, r * sx * 1.2, 0, Math.PI * 2); c.fill(); });
    if (full) {
      c.fillStyle = '#e2e8f0'; c.font = '700 12px Inter'; c.textAlign = 'center';
      c.fillText('Thornmere Crossing', 60 * TILE * sx, 11 * TILE * sy); c.fillText('Pylon Ridge (Lv 8–10)', 92 * TILE * sx, 6 * TILE * sy);
      c.fillText('North Meadow (Lv 6–7)', 24 * TILE * sx, 18 * TILE * sy); c.fillText('The Mill-Race (Lv 8–9)', 22 * TILE * sx, 35 * TILE * sy);
      c.fillText('Bramblewick Farms (Lv 7–9)', 26 * TILE * sx, 63 * TILE * sy); c.fillText('Seep Holding (Lv 10–11)', 68 * TILE * sx, 69 * TILE * sy);
      c.fillText('Millward Yard (Lv 10–11)', 102 * TILE * sx, 72 * TILE * sy); c.fillText('↑ Whispering Woods', 60 * TILE * sx, 3.5 * TILE * sy);
      if (state.quests.completed.tv7_depot) { c.fillStyle = '#d8b4fe'; c.fillText('⛏ Coal Chute: Millward Depot', 98 * TILE * sx, 64.6 * TILE * sy); }
    }
  }
  if (state.mapId === 'ashen_quarry') {
    R(AQ_RINGS[0], '#9a9486'); R(AQ_RINGS[1], '#878174'); R(AQ_RINGS[2], '#45433f'); R(AQ_CAMP, '#b8bcc4'); R(AQ_FORT, '#7a6a52');
    AQ_ROADS.forEach(r => R(r, '#8a8070')); AQ_HAUL.forEach(r => R(r, '#a0957f'));
    AQ_WALLS.forEach(w => R(w, '#4e4a42')); AQ_PALISADE.forEach(p => R(p, '#5a4028'));
    c.fillStyle = '#4a6a2a'; c.beginPath(); c.ellipse(AQ_LAKE.x * sx, AQ_LAKE.y * sy, AQ_LAKE.rx * sx, AQ_LAKE.ry * sy, 0, 0, Math.PI * 2); c.fill();
    AQ_BUILDINGS.forEach(b => B(b, b.key === 'prop_aq_assay' ? '#6e6a62' : '#8a6a46'));
    if (full) {
      c.fillStyle = '#f1f5f9'; c.font = '700 12px Inter'; c.textAlign = 'center';
      c.fillText('Ashwatch', 17 * TILE * sx, 1.4 * TILE * sy + 10); c.fillText('The Ashen Rim (Lv 15)', 16 * TILE * sx, 50 * TILE * sy);
      c.fillText('The Benches (Lv 16)', 65 * TILE * sx, 28.6 * TILE * sy); c.fillText('The Ash Pit (Lv 17–18)', 65 * TILE * sx, 44 * TILE * sy);
      c.fillStyle = '#1e3a8a'; c.fillText('Halcyon Camp (Lv 17)', 110 * TILE * sx, 26 * TILE * sy);
      c.fillStyle = '#fca5a5'; c.fillText('Assay House', 64 * TILE * sx, 55 * TILE * sy); c.fillStyle = '#f1f5f9'; c.fillText('← Thornmere', 5 * TILE * sx, 20 * TILE * sy);
    }
  }
  if (state.mapId === 'anvil_reaches') {
    R({ x1: 0, y1: 9, x2: 120, y2: 24 }, '#6c6656'); R(AR_SNOW, '#d3dce6'); R(AR_SLAG, '#2e2522'); R(AR_STATION, '#4a4646'); R(AR_SCRAP, '#5a4a3e');
    AR_ROADS.forEach(r => R(r, '#857b68')); R(BH_SQUARE, '#6a6a74');
    AR_CLIFFS.forEach(cl => cl.segs.forEach(([a, b]) => R({ x1: a, y1: cl.y1, x2: b, y2: cl.y2 }, '#2e2a25')));
    AR_BUILDINGS.forEach(b => B(b, b.key === 'prop_st_office' ? '#8a2a22' : b.key === 'prop_st_bunk' ? '#5a5e68' : '#a0603a'));
    c.fillStyle = '#fb923c'; AR_SMELTERS.forEach(p => c.fillRect(p.x * sx - 1, p.y * sy - 1, full ? 4 : 2, full ? 4 : 2));
    c.fillStyle = '#fca5a5'; c.fillRect(AR_SHAFT.x * sx - 2, AR_SHAFT.y * sy - 2, full ? 6 : 3, full ? 6 : 3);
    if (full) {
      c.fillStyle = '#e2e8f0'; c.font = '700 12px Inter'; c.textAlign = 'center';
      c.fillText('Brasshollow', 32 * TILE * sx, 64 * TILE * sy); c.fillText('The Ore Road (Lv 12–13)', 78 * TILE * sx, 76 * TILE * sy);
      c.fillText('Station Nine (Lv 13–15)', 62 * TILE * sx, 31 * TILE * sy); c.fillText('Slag Terraces (Lv 14–16)', 20 * TILE * sx, 27.6 * TILE * sy);
      c.fillText('The Scrapfield (Lv 15–16)', 101 * TILE * sx, 27.6 * TILE * sy); c.fillText('Greyspine Foothills (Lv 16–17)', 90 * TILE * sx, 4 * TILE * sy);
      c.fillStyle = '#fca5a5'; c.fillText(snLiftOpen() ? 'Shaft Nine (cage lift)' : 'Shaft Nine (sealed)', 59.5 * TILE * sx, 2.4 * TILE * sy); c.fillStyle = '#e2e8f0'; c.fillText('↓ Ironhearth', 59.5 * TILE * sx, 89 * TILE * sy);
    }
  }
  if (state.mapId === 'slagborn_hollow') {
    SH.walk.forEach(r => R(r, '#4a3a36')); SH.blocks.forEach(b => R(b, b.k === 'slag' ? '#f97316' : '#2a2320'));
    for (const e of (enemiesByMap.slagborn_hollow || [])) if (e.alive && e.tier === 'boss') { c.fillStyle = '#ef4444'; c.font = full ? '900 15px Inter' : '900 9px Inter'; c.textAlign = 'center'; c.fillText('☠', e.x * sx, e.y * sy + 4); }
    if (!dgState('slagborn_hollow').chest) { c.fillStyle = '#fbbf24'; c.fillRect(SH.chest.x * sx - 2, SH.chest.y * sy - 2, full ? 6 : 3, full ? 6 : 3); }
    c.fillStyle = '#59e6ff'; c.fillRect(SH.console.x * sx - 2, SH.console.y * sy - 2, full ? 6 : 3, full ? 6 : 3);
    if (full) { c.fillStyle = '#e2e8f0'; c.font = '700 12px Inter'; c.textAlign = 'center';
      c.fillText('Entry Adit', 9 * TILE * sx, 14.6 * TILE * sy); c.fillText('The Cinder Run', 34.5 * TILE * sx, 7.6 * TILE * sy); c.fillText('Cache', 35 * TILE * sx, 32.2 * TILE * sy);
      c.fillText('Crossing · Krell', 58 * TILE * sx, 10.6 * TILE * sy); c.fillText('Chamber · Varek', 76 * TILE * sx, 6.6 * TILE * sy); }
  }
  if (state.mapId === 'shaft_nine') {
    SN.walk.forEach(r => R(r, r.y1 >= 35 ? '#3a3a52' : '#4a3a36')); SN.blocks.forEach(b => R(b, b.k === 'water' ? '#1e3a4a' : '#6a5a3a'));
    for (const e of (enemiesByMap.shaft_nine || [])) if (e.alive && e.tier === 'boss') { c.fillStyle = '#ef4444'; c.font = full ? '900 15px Inter' : '900 9px Inter'; c.textAlign = 'center'; c.fillText('☠', e.homeX * sx, e.homeY * sy + 4); }
    c.fillStyle = '#cbd5e1'; SN.lifts.forEach(L => c.fillRect(L.x * TILE * sx - 2, L.y * TILE * sy - 2, full ? 6 : 3, full ? 6 : 3));
    c.fillStyle = '#59e6ff'; c.fillRect(SN.console.x * sx - 2, SN.console.y * sy - 2, full ? 6 : 3, full ? 6 : 3);
    if (!dgState('shaft_nine').chest) { c.fillStyle = '#fbbf24'; c.fillRect(SN.chest.x * sx - 2, SN.chest.y * sy - 2, full ? 6 : 3, full ? 6 : 3); }
    if (full) { c.fillStyle = '#e2e8f0'; c.font = '700 12px Inter'; c.textAlign = 'center';
      c.fillText('1 · The Collar →', 40 * TILE * sx, 2 * TILE * sy); c.fillText('← 2 · The Galleries · Hagan', 52 * TILE * sx, 18.6 * TILE * sy); c.fillText('3 · The Ninth Level → Cut · Auger', 50 * TILE * sx, 35.8 * TILE * sy); }
  }
  if (state.mapId === 'inn') { R(INN_L.room, '#6a4528'); INN_L.blocks.forEach(b => R(b, '#2e1c10')); c.fillStyle = '#fbbf24'; c.fillRect(INN_L.exit.x * sx - 3, (INN_L.exit.y + 10) * sy - 2, 6, 4); }
  if (state.mapId === 'grimfang_den') {
    GD.walk.forEach(r => R(r, '#3e3f38')); R(GD.rooms.spring, '#3a5a2e'); R(GD.rooms.lair, '#3a5a2e');
    if (full) { c.fillStyle = '#e2e8f0'; c.font = '700 12px Inter'; c.textAlign = 'center';
      c.fillText('Mouth ↖ Woods', 8 * TILE * sx, 1.4 * TILE * sy + 10); c.fillText('Wolf Pack', 5.5 * TILE * sx, 27.6 * TILE * sy); c.fillText('Tainted Spring', 22.5 * TILE * sx, 8.8 * TILE * sy);
      c.fillText('Trapper’s Cache', 15 * TILE * sx, 34.6 * TILE * sy); c.fillStyle = '#bef264'; c.fillText("Grimfang's Lair", 50 * TILE * sx, 21 * TILE * sy); }
  }
  if (state.mapId === 'millward') {
    MD.walk.forEach(r => R(r, '#4a3a36')); R(MD.rooms.hall, '#26324a'); R(MD.rooms.chamber, '#26324a');
    MD_SOLIDS.forEach(b => B(b, '#3a4a63'));
    for (const e of (enemiesByMap.millward || [])) if (e.alive && e.tier === 'boss') { c.fillStyle = '#ef4444'; c.font = full ? '900 15px Inter' : '900 9px Inter'; c.textAlign = 'center'; c.fillText('☠', e.homeX * sx, e.homeY * sy + (full ? 5 : 3)); }
    if (!state.depot.chest) { c.fillStyle = '#fbbf24'; c.fillRect(MD.chest.x * sx - 2, MD.chest.y * sy - 2, full ? 6 : 3, full ? 6 : 3); }
    c.fillStyle = '#59e6ff'; c.fillRect(MD.console.x * sx - 2, MD.console.y * sy - 2, full ? 6 : 3, full ? 6 : 3);
    if (full) { c.fillStyle = '#e2e8f0'; c.font = '700 12px Inter'; c.textAlign = 'center';
      c.fillText('Coal Bunker', 12 * TILE * sx, 14.8 * TILE * sy); c.fillText('Engine Shed · Old Nine', 40 * TILE * sx, 10.8 * TILE * sy); c.fillText('Charging Hall · Ivet', 70 * TILE * sx, 10.8 * TILE * sy);
      c.fillText('Storage Bay', 70 * TILE * sx, 51.4 * TILE * sy); c.fillText('Extraction Chamber · Prest', 102.5 * TILE * sx, 6.8 * TILE * sy); }
  }
  if (state.mapId === 'whispering_woods' && full) { c.fillStyle = '#d9f99d'; c.font = '700 12px Inter'; c.textAlign = 'center'; c.fillText(slideClear() ? 'To Thornmere Vale ↓' : 'Rockslide ↓', 68 * TILE * sx, 78 * TILE * sy); }

  // Portals
  PORTALS.filter(pt => pt.map === state.mapId).forEach(pt => {
    c.fillStyle = pt.toMap === 'slagborn_hollow' || pt.toMap === 'millward' ? '#a855f7' : '#38bdf8';
    c.beginPath(); c.arc(pt.x * sx, pt.y * sy, full ? 7 : 3, 0, Math.PI * 2); c.fill();
  });

  // your gathering spots (and any a quest needs)
  for (const n of state.nodes) {
    if (n.map !== state.mapId || n.respawn > 0) continue;
    const acc = nodeAccess(n); if (acc !== 'yes' && acc !== 'quest') continue;
    c.fillStyle = `rgb(${MAT_COLOR[MATS[n.mat].prof]})`; c.fillRect(n.x * sx - (full ? 3 : 1.5), n.y * sy - (full ? 3 : 1.5), full ? 6 : 3, full ? 6 : 3);
  }
  // Quest Giver markers (! / ?)
  QUEST_GIVERS.filter(n => n.map === state.mapId && !(n.hidden && n.hidden())).forEach(npc => {
    const st = getNpcQuestStatus(npc.id);
    if (st.marker) {
      c.fillStyle = st.color; c.font = full ? '900 16px Inter' : '900 10px Inter'; c.textAlign = 'center';
      c.fillText(st.marker, npc.x * sx, npc.y * sy + (full ? 5 : 3));
    }
  });

  // wayfarers on this map
  c.fillStyle = '#2dd4bf'; for (const w of wfList()) c.fillRect(w.x * sx - (full ? 2.5 : 1), w.y * sy - (full ? 2.5 : 1), full ? 5 : 2, full ? 5 : 2);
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
    <span class="font-bold text-sky-300">🏮 Wayshrine Fast Travel${mapFromShrine || devOn() ? ':' : ' <span class="text-slate-400 font-normal">(use a wayshrine to travel)</span>'}</span>
    <div class="flex flex-wrap gap-2">
      <button onclick="fastTravelWayshrine('ironhearth')" class="px-3 py-1 rounded-lg bg-slate-800 hover:bg-sky-900 border border-sky-500/40 text-sky-200 font-bold">Ironhearth (Shrine Square)</button>
      <button onclick="fastTravelWayshrine('rangers_rest')" ${state.wayshrines.rangers_rest ? '' : 'disabled'} class="px-3 py-1 rounded-lg font-bold border ${state.wayshrines.rangers_rest ? 'bg-slate-800 hover:bg-amber-900 border-amber-400/50 text-amber-200' : 'bg-slate-900 border-slate-700 text-slate-500 cursor-not-allowed'}">
        ${state.wayshrines.rangers_rest ? "Ranger's Rest (Unlocked)" : "Ranger's Rest (Undiscovered)"}
      </button>
      ${state.wayshrines.thornmere || state.quests.completed.q_thornmere ? `<button onclick="fastTravelWayshrine('thornmere')" ${state.wayshrines.thornmere ? '' : 'disabled'} class="px-3 py-1 rounded-lg font-bold border ${state.wayshrines.thornmere ? 'bg-slate-800 hover:bg-lime-900 border-lime-400/50 text-lime-200' : 'bg-slate-900 border-slate-700 text-slate-500 cursor-not-allowed'}">${state.wayshrines.thornmere ? 'Thornmere Crossing' : 'Thornmere Crossing (Undiscovered)'}</button>` : ''}
      ${state.wayshrines.brasshollow || state.quests.completed.tv9_nine ? `<button onclick="fastTravelWayshrine('brasshollow')" ${state.wayshrines.brasshollow ? '' : 'disabled'} class="px-3 py-1 rounded-lg font-bold border ${state.wayshrines.brasshollow ? 'bg-slate-800 hover:bg-orange-900 border-orange-400/50 text-orange-200' : 'bg-slate-900 border-slate-700 text-slate-500 cursor-not-allowed'}">${state.wayshrines.brasshollow ? 'Brasshollow' : 'Brasshollow (Undiscovered)'}</button>` : ''}
      ${state.wayshrines.ashwatch || state.quests.completed.ar_halcyon ? `<button onclick="fastTravelWayshrine('ashwatch')" ${state.wayshrines.ashwatch ? '' : 'disabled'} class="px-3 py-1 rounded-lg font-bold border ${state.wayshrines.ashwatch ? 'bg-slate-800 hover:bg-stone-900 border-stone-400/50 text-stone-200' : 'bg-slate-900 border-slate-700 text-slate-500 cursor-not-allowed'}">${state.wayshrines.ashwatch ? 'Ashwatch' : 'Ashwatch (Undiscovered)'}</button>` : ''}
    </div>`;
}

// ==================== WORLD MAP (Kaldera) ====================
// Ross's painted map with tappable zones. Explored zones are lit; everything else is visible but darker.
// Zone areas are ellipses in the ORIGINAL painting's pixels (2576×1438); the shipped image is 1600 wide.
const WORLD_W = 1600, WORLD_H = 893, WK = WORLD_W / 2576;
const WORLD_ZONES = [   // big areas first so smaller ones sit on top for taps
  { id: 'rimewall',   name: 'Rimewall Fjords',   lv: [22, 27], at: [1290, 180, 460, 125] },
  { id: 'anvil',      name: 'Anvil Reaches',     lv: [12, 17], at: [600, 330, 390, 185], maps: ['anvil_reaches', 'shaft_nine'], shrine: 'brasshollow', shrineName: 'Brasshollow' },
  { id: 'greyspine',  name: 'Greyspine Heights', lv: [20, 24], at: [1300, 640, 200, 320] },
  { id: 'sunscar',    name: 'Sunscar Deep',      lv: [25, 30], at: [420, 1180, 400, 225] },
  { id: 'fallow',     name: 'Fallowmarch',       lv: [28, 33], at: [1650, 1240, 320, 155] },
  { id: 'drowned',    name: 'Drowned Basin',     lv: [18, 20], at: [1150, 1185, 310, 150] },
  { id: 'glasswake',  name: 'Glasswake Isles',   lv: [32, 37], at: [2330, 960, 215, 255] },
  { id: 'stillheart', name: 'Stillheart',        lv: [37, 40], at: [2350, 280, 185, 225] },
  { id: 'furnace',    name: 'Furnace Reach',     lv: [12, 17], at: [1830, 390, 320, 195] },
  { id: 'woods',      name: 'Whispering Woods',  lv: [1, 6],   at: [430, 620, 240, 175], maps: ['whispering_woods', 'slagborn_hollow', 'grimfang_den'], shrine: 'rangers_rest', shrineName: "Ranger's Rest",
    dungeon: { name: 'Slagborn Hollow', lv: 'Lv 6–8 · Hard 10–12', map: 'slagborn_hollow', at: [330, 690] } },
  { id: 'thornmere',  name: 'Thornmere Vale',    lv: [6, 12],  at: [650, 820, 330, 125], maps: ['thornmere', 'millward'], shrine: 'thornmere', shrineName: 'Thornmere Crossing',
    dungeon: { name: 'Millward Depot', lv: 'Lv 10–12 · Hard 14–16', map: 'millward', at: [880, 885] } },
  { id: 'ashen',      name: 'Ashen Quarry',      lv: [15, 18], at: [1190, 935, 250, 160], maps: ['ashen_quarry'], shrine: 'ashwatch', shrineName: 'Ashwatch' },
  { id: 'coilwater',  name: 'Coilwater Delta',   lv: [6, 12],  at: [1760, 930, 225, 135] },
  { id: 'lantern',    name: 'Lanternfields',     lv: [1, 6],   at: [1610, 680, 215, 155] },
  { id: 'halcyon',    name: 'Halcyon',           sub: 'Compact Capital', at: [1980, 690, 185, 165] },
  { id: 'ironhearth', name: 'Ironhearth',        sub: 'Hearth Capital', at: [740, 610, 150, 120], maps: ['ironhearth', 'hearthgate'], shrine: 'ironhearth', shrineName: 'Shrine Square' }
];
WORLD_ZONES.forEach(z => { z.maps = z.maps || []; const [x, y, rx, ry] = z.at; z.x = x * WK; z.y = y * WK; z.rx = rx * WK; z.ry = ry * WK; });
const zoneOfMap = mapId => WORLD_ZONES.find(z => z.maps.includes(mapId === 'inn' ? curInn().map : mapId));
const zoneExplored = z => z.maps.some(m => state.visited[m]);
let worldImg = null, worldComp = null, worldCompKey = '', worldSel = null, worldRAF = 0, mapFromShrine = false, mapTab = 'zone';
const wv = { z: 1, x: 0, y: 0 };
let wMoved = false;
function worldImage() { if (!worldImg) { worldImg = new Image(); worldImg.onload = () => { worldCompKey = ''; drawWorld(); }; worldImg.src = './assets/ui/world_map.jpg'; } return worldImg; }
function buildWorldComposite() {
  const img = worldImage(); if (!img.complete || !img.naturalWidth) return null;
  const key = WORLD_ZONES.map(z => zoneExplored(z) ? 1 : 0).join('');
  if (worldComp && key === worldCompKey) return worldComp;
  worldCompKey = key;
  const c = worldComp || document.createElement('canvas'); c.width = WORLD_W; c.height = WORLD_H;
  const g = c.getContext('2d'); g.globalCompositeOperation = 'source-over';
  g.drawImage(img, 0, 0, WORLD_W, WORLD_H); g.fillStyle = 'rgba(6, 9, 18, 0.58)'; g.fillRect(0, 0, WORLD_W, WORLD_H);
  WORLD_ZONES.filter(zoneExplored).forEach(z => {   // feathered reveal of explored zones
    const pad = 1.18, bw = Math.ceil(z.rx * 2 * pad), bh = Math.ceil(z.ry * 2 * pad), bx = Math.round(z.x - bw / 2), by = Math.round(z.y - bh / 2);
    const t = document.createElement('canvas'); t.width = bw; t.height = bh; const tg = t.getContext('2d');
    tg.drawImage(img, bx / WORLD_W * img.naturalWidth, by / WORLD_H * img.naturalHeight, bw / WORLD_W * img.naturalWidth, bh / WORLD_H * img.naturalHeight, 0, 0, bw, bh);
    tg.globalCompositeOperation = 'destination-in'; tg.save(); tg.translate(bw / 2, bh / 2); tg.scale(1, z.ry / z.rx);
    const gr = tg.createRadialGradient(0, 0, 0, 0, 0, z.rx * pad); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.72, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    tg.fillStyle = gr; tg.beginPath(); tg.arc(0, 0, z.rx * pad, 0, Math.PI * 2); tg.fill(); tg.restore();
    g.drawImage(t, bx, by);
  });
  return (worldComp = c);
}
function worldScale() { const cv = document.getElementById('worldCanvas'); return (cv.clientWidth / WORLD_W) * wv.z; }
function clampWorld() {
  const cv = document.getElementById('worldCanvas'), s = worldScale();
  wv.z = Math.max(1, Math.min(3.5, wv.z));
  wv.x = Math.max(0, Math.min(WORLD_W - cv.clientWidth / s, wv.x)); wv.y = Math.max(0, Math.min(WORLD_H - cv.clientHeight / s, wv.y));
}
function worldZoom(f, cx, cy) {
  const cv = document.getElementById('worldCanvas'), s0 = worldScale();
  if (cx == null) { cx = cv.clientWidth / 2; cy = cv.clientHeight / 2; }
  const ix = wv.x + cx / s0, iy = wv.y + cy / s0; wv.z *= f; clampWorld(); const s1 = worldScale();
  wv.x = ix - cx / s1; wv.y = iy - cy / s1; clampWorld(); layoutWorld();
}
function worldFit() { wv.z = 1; wv.x = 0; wv.y = 0; layoutWorld(); }
function drawWorld() {
  const cv = document.getElementById('worldCanvas'); if (!cv || cv.offsetParent === null) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1), cw = cv.clientWidth, ch = cv.clientHeight;
  if (cv.width !== Math.round(cw * dpr)) { cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr); }
  const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = '#0b1220'; g.fillRect(0, 0, cw, ch);
  const comp = buildWorldComposite(), s = worldScale();
  if (!comp) { g.fillStyle = '#94a3b8'; g.font = '700 13px Inter'; g.textAlign = 'center'; g.fillText('Unrolling the map…', cw / 2, ch / 2); return; }
  g.imageSmoothingEnabled = true; g.drawImage(comp, -wv.x * s, -wv.y * s, WORLD_W * s, WORLD_H * s);
  const sx = x => (x - wv.x) * s, sy = y => (y - wv.y) * s, t = performance.now() / 1000;
  const sel = WORLD_ZONES.find(z => z.id === worldSel);
  if (sel) {
    g.save(); g.translate(sx(sel.x), sy(sel.y)); g.scale(1, sel.ry / sel.rx);
    g.strokeStyle = 'rgba(253, 224, 71, 0.95)'; g.lineWidth = 2.5; g.setLineDash([8, 6]); g.lineDashOffset = -t * 20;
    g.beginPath(); g.arc(0, 0, sel.rx * s * 0.92, 0, Math.PI * 2); g.stroke(); g.restore(); g.setLineDash([]);
  }
  const here = zoneOfMap(state.mapId);
  if (here) {   // you-are-here pin
    const px = sx(here.x), py = sy(here.y - (here.id === 'ironhearth' ? 10 : 0)), k = (t * 1.2) % 1;
    g.strokeStyle = `rgba(56, 189, 248, ${1 - k})`; g.lineWidth = 3; g.beginPath(); g.arc(px, py, 8 + k * 26, 0, Math.PI * 2); g.stroke();
    g.fillStyle = '#38bdf8'; g.beginPath(); g.arc(px, py - 14, 8, Math.PI, 0); g.lineTo(px, py); g.closePath(); g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(px, py - 14, 3, 0, Math.PI * 2); g.fill();
  }
}
function worldLoop() { cancelAnimationFrame(worldRAF); const step = () => { if (mapTab !== 'world' || document.getElementById('zoneMapModal').classList.contains('hidden')) return; drawWorld(); worldRAF = requestAnimationFrame(step); }; worldRAF = requestAnimationFrame(step); }
function zoneQuestCount(z) {
  let n = 0;
  for (const id in state.quests.active) {
    const d = QUEST_DEFS[id]; if (!d) continue;
    const npcId = isQuestObjectivesDone(id) ? (d.turnInId || d.giverId) : d.giverId, npc = QUEST_GIVERS.find(q => q.id === npcId);
    const objMaps = WORLD_OBJECTS.filter(o => o.quest === id).map(o => o.map);
    if ((npc && z.maps.includes(npc.map)) || objMaps.some(m => z.maps.includes(m))) n++;
  }
  return n;
}
function layoutWorld() {
  clampWorld();
  const box = document.getElementById('worldPins'); if (!box) return;
  const s = worldScale();
  box.innerHTML = WORLD_ZONES.map(z => {
    const w = z.rx * 2 * s * 0.72, h = z.ry * 2 * s * 0.72, l = (z.x - wv.x) * s - w / 2, tp = (z.y - wv.y) * s - h / 2, q = zoneQuestCount(z);
    return `<button data-zone="${z.id}" onclick="worldPick('${z.id}')" class="world-zone ${z.id === worldSel ? 'sel' : ''}" style="left:${l}px;top:${tp}px;width:${w}px;height:${h}px" aria-label="${z.name}">${q ? `<span class="world-q">!${q > 1 ? q : ''}</span>` : ''}</button>`;
  }).join('') + WORLD_ZONES.filter(z => z.dungeon && zoneExplored(z)).map(z => {
    const dx = (z.dungeon.at[0] * WK - wv.x) * s, dy = (z.dungeon.at[1] * WK - wv.y) * s;
    return `<span class="world-dpin" style="left:${dx}px;top:${dy}px" title="${z.dungeon.name}">⚙</span>`;
  }).join('');
  drawWorld();
}
function worldPick(id) { if (wMoved) return; worldSelect(id); }
// d-pad / arrow keys hop between zone centres; A travels (at a shrine); X/Y zoom; L1/R1 switch tabs
function worldHop(dx, dy) {
  const cur = WORLD_ZONES.find(z => z.id === worldSel) || zoneOfMap(state.mapId) || WORLD_ZONES[0];
  let best = null, bs = 1e9;
  WORLD_ZONES.forEach(z => {
    if (z === cur) return;
    const ex = z.x - cur.x, ey = z.y - cur.y, along = dx ? ex * dx : ey * dy; if (along <= 4) return;
    const sc = along + (dx ? Math.abs(ey) : Math.abs(ex)) * 1.6; if (sc < bs) { bs = sc; best = z; }
  });
  if (best) worldSelect(best.id, true);
}
function worldTravelSelected() { const b = [...document.querySelectorAll('#worldCard button')].find(x => /Travel/.test(x.textContent)); if (b) b.click(); }
function worldSelect(id, fromPad) {
  worldSel = id; const z = WORLD_ZONES.find(q => q.id === id), s = worldScale(), cv = document.getElementById('worldCanvas');
  if (fromPad && wv.z > 1) { wv.x = z.x - cv.clientWidth / s / 2; wv.y = z.y - cv.clientHeight / s / 2; clampWorld(); }
  document.querySelectorAll('#worldPins .world-zone').forEach(b => b.classList.toggle('sel', b.dataset.zone === id));
  if (fromPad && wv.z > 1) layoutWorld();
  renderWorldCard(); drawWorld(); Sfx.play('ui_click');
}
function renderWorldCard() {
  const el = document.getElementById('worldCard'), z = WORLD_ZONES.find(q => q.id === worldSel);
  if (!z) { el.innerHTML = `<span class="text-slate-400">Tap a region${lastInput === 'pad' ? ' (d-pad to move, A to pick)' : ''} to see what's there. Drag to pan, pinch or use +/− to zoom.</span>`; return; }
  const built = z.maps.length > 0, explored = zoneExplored(z), here = z.maps.includes(outerMapId()), q = zoneQuestCount(z);
  const lv = z.lv ? `Lv ${z.lv[0]}–${z.lv[1]}` : z.sub;
  const beyond = z.lv && z.lv[0] >= 20 && z.lv[1] > 20;
  const status = here ? '<span class="chip bg-sky-900/80 text-sky-200">📍 You are here</span>' : explored ? '<span class="chip bg-emerald-900/80 text-emerald-200">Explored</span>'
    : built ? '<span class="chip bg-amber-900/80 text-amber-200">Not yet visited</span>' : `<span class="chip bg-slate-800 text-slate-300">Coming in a later update${beyond ? ' · beyond the Lv 1–20 slice' : ''}</span>`;
  let travel = '';
  if (z.shrine && state.wayshrines[z.shrine]) {
    const can = (mapFromShrine || devOn()) && !(here && state.mapId === WAYSHRINE_MAP[z.shrine]);
    travel = can ? `<button onclick="fastTravelWayshrine('${z.shrine}')" class="px-3 py-1.5 rounded-lg bg-sky-800 hover:bg-sky-700 border border-sky-400/60 text-sky-100 font-bold">🏮 Travel to ${z.shrineName}</button>`
      : `<span class="text-[11px] text-slate-400">🏮 ${z.shrineName} wayshrine${here ? '' : ' · travel from any wayshrine'}</span>`;
  }
  const dg = z.dungeon && explored ? `<span class="chip bg-purple-900/80 text-purple-200">⚙ Dungeon: ${z.dungeon.name} (${z.dungeon.lv})${DUNGEON_DEFS[z.dungeon.map] && dgState(z.dungeon.map).clears.normal + dgState(z.dungeon.map).clears.hard ? ` · cleared ×${dgState(z.dungeon.map).clears.normal + dgState(z.dungeon.map).clears.hard}` : ''}</span>` : '';
  el.innerHTML = `<div class="flex items-center gap-2 flex-wrap"><b class="text-amber-200 text-sm">${z.name}</b><span class="text-slate-300 font-bold">${lv}</span>${status}${q ? `<span class="chip bg-yellow-900/80 text-yellow-200">! ${q} active quest${q > 1 ? 's' : ''}</span>` : ''}${dg}</div>
    <div class="flex items-center justify-between gap-2 mt-1 min-h-[30px]">${travel}</div>`;
}
const WAYSHRINE_MAP = { ironhearth: 'ironhearth', rangers_rest: 'whispering_woods', thornmere: 'thornmere', brasshollow: 'anvil_reaches', ashwatch: 'ashen_quarry' };
function setMapTab(tab) {
  mapTab = tab;
  document.getElementById('mapTabZone').classList.toggle('tab-on', tab === 'zone'); document.getElementById('mapTabWorld').classList.toggle('tab-on', tab === 'world');
  document.getElementById('zonePane').classList.toggle('hidden', tab !== 'zone'); document.getElementById('worldPane').classList.toggle('hidden', tab !== 'world');
  if (tab === 'world') {
    if (!worldSel) worldSel = (zoneOfMap(state.mapId) || WORLD_ZONES[0]).id;
    requestAnimationFrame(() => { layoutWorld(); renderWorldCard(); worldLoop(); });
  } else renderZoneMapModal();
}
(function wireWorldPointer() {
  const wrap = document.getElementById('worldWrap'); if (!wrap) return;
  const pts = new Map(); let drag = null, pinch = null;
  wrap.addEventListener('pointerdown', e => { pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (pts.size === 1) { drag = { x: e.clientX, y: e.clientY, vx: wv.x, vy: wv.y }; wMoved = false; } else if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), z: wv.z }; drag = null; } });
  wrap.addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const r = wrap.getBoundingClientRect();
    if (pinch && pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a.x - b.x, a.y - b.y); wMoved = true; worldZoom((pinch.z * d / pinch.d) / wv.z, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top); return; }
    if (drag) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.hypot(dx, dy) > 6) wMoved = true; if (wMoved) { const s = worldScale(); wv.x = drag.vx - dx / s; wv.y = drag.vy - dy / s; layoutWorld(); } }
  });
  const end = e => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; if (!pts.size) { drag = null; setTimeout(() => { wMoved = false; }, 0); } };
  wrap.addEventListener('pointerup', end); wrap.addEventListener('pointercancel', end); wrap.addEventListener('pointerleave', end);
  wrap.addEventListener('wheel', e => { e.preventDefault(); const r = wrap.getBoundingClientRect(); worldZoom(e.deltaY < 0 ? 1.2 : 1 / 1.2, e.clientX - r.left, e.clientY - r.top); }, { passive: false });
  window.addEventListener('resize', () => { if (mapTab === 'world') layoutWorld(); });
})();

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
  const key = state.party.map(m => m.id + m.name + memberLevel(m) + (m.pet ? m.pet.kind : '')).join() + '|' + state.selectedAllyId;
  if (key === partyFramesKey) return;
  partyFramesKey = key;
  document.getElementById('partyFrames').innerHTML = state.party.map(m => {
    const def = CLASS_DEFS[m.cls], isCtrl = m.id === state.controlledId, isSel = m.id === state.selectedAllyId;
    return `<div onclick="state.selectedAllyId='${m.id}'" class="hud-panel rounded-xl px-2 py-1.5 cursor-pointer transition ${isCtrl ? 'border-amber-400/90' : isSel ? 'border-emerald-400' : ''}">
      <div class="flex items-center justify-between text-[11px] font-bold mb-1"><span class="truncate" style="color:${def.color}">${isCtrl ? '★ ' : ''}${m.name}</span><span class="pf-lv text-[10px] text-slate-400 shrink-0 ml-1">${def.name.slice(0, 3)} ${memberLevel(m)}</span></div>
      <div class="w-full h-2.5 bg-slate-900 rounded overflow-hidden mb-1"><div id="pfHp_${m.id}" class="h-full bg-emerald-500 transition-all duration-75" style="width:0%"></div></div>
      <div class="w-full h-1.5 bg-slate-900 rounded overflow-hidden"><div id="pfRes_${m.id}" class="h-full transition-all duration-75" style="width:0%; background:${def.resColor}"></div></div>
      ${m.pet ? `<div class="flex items-center gap-1 mt-1 text-[9px] leading-none"><span>${PET_DEFS[m.pet.kind].icon}</span><div class="flex-1 h-1.5 bg-slate-900 rounded overflow-hidden"><div id="pfPet_${m.id}" class="h-full bg-lime-500" style="width:0%"></div></div></div>` : ''}</div>`;
  }).join('');
  state.party.forEach(m => { delete _el['pfHp_' + m.id]; delete _el['pfRes_' + m.id]; delete _el['pfPet_' + m.id]; });
}
// WoW-style difficulty colours for enemy levels
function conColor(lv) { const d = lv - state.level; return d >= 5 ? '#ef4444' : d >= 3 ? '#f97316' : d >= -2 ? '#facc15' : d >= -5 ? '#4ade80' : '#9ca3af'; }

function updateHUD() {
  const player = getPlayer(), map = MAPS[state.mapId];
  ensurePartyFrames();
  state.party.forEach(m => {
    setW('pfHp_' + m.id, Math.max(0, (m.hp / m.maxHp) * 100));
    setW('pfRes_' + m.id, Math.max(0, (m.res / m.maxRes) * 100));
    if (m.pet && $id('pfPet_' + m.id)) setW('pfPet_' + m.id, Math.max(0, (m.pet.hp / m.pet.maxHp) * 100));
  });
  { const sb = document.getElementById('skillBtn_1'), on = !!state.stealth && player.cls === 'con';   // v0.17: the Shadow button glows while you're hidden
    if (sb && sb._st !== on) { sb._st = on; sb.style.boxShadow = on ? '0 0 0 2px #c4b5fd, 0 0 14px #a78bfa' : ''; } }

  const tgt = getTargetEnemy();
  setHidden('targetFrameWrap', !tgt);
  if (tgt) {
    setCls('targetFrame', 'hud-panel rounded-xl px-2 py-1.5 ' + (tgt.tier === 'boss' ? 'elite-gold' : tgt.tier === 'rare' ? 'elite-silver' : ''));
    setTxt('targetName', (tgt.tier === 'boss' ? '👑 ' : tgt.tier === 'rare' ? '⭐ ' : '') + tgt.name);
    setTxt('targetLevel', `Lv ${tgt.level}`);
    const cc = conColor(tgt.level), tn = $id('targetName'); if (tn._cc !== cc) { tn._cc = cc; tn.style.color = cc; $id('targetLevel').style.color = cc; }
    const topT = getTopThreatMember(tgt);
    setTxt('targetThreat', tgt.inCombat && topT ? `→ ${topT.name.split(' ')[0]}` : (tgt.disposition === 'neutral' ? 'NEUTRAL' : 'HOSTILE'));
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

  setTxt('zoneName', DUNGEON_DEFS[state.mapId] && dgState(state.mapId).mode === 'hard' ? map.name + ' · Hard' : map.name);
  const zd = $id('zoneDot'); if (zd._bg !== map.dotColor) { zd._bg = map.dotColor; zd.style.background = map.dotColor; }
  const ti = $id('todIcon');
  if (ti) {
    const out = ATMO_MAPS.has(state.mapId), ph = Atmo.phase((state.clock || 0) / Atmo.DAY_LEN), wk = out ? Atmo.weatherOf(state.mapId) : null;
    const ic = out ? Atmo.PHASE_ICON[ph] : '', tip = out ? `${ph[0].toUpperCase() + ph.slice(1)} · ${clockText()}${wk ? ' · ' + Atmo.WX[wk].name : ''}` : '';
    if (ti._ic !== ic) { ti._ic = ic; ti.textContent = ic; ti.classList.toggle('hidden', !ic); }
    if (ti._tip !== tip) { ti._tip = tip; ti.title = tip; }
  }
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
  closeModals(true, true); Sfx.play('ui_open');
  document.getElementById(id).classList.remove('hidden');
  if (!MODAL_ELS) MODAL_ELS = MODAL_IDS.map(m => document.getElementById(m));
  if (id === 'bagModal') renderBagModal();
  if (id === 'partyModal') renderPartyModal();
  if (id === 'innModal') renderInnModal();
  if (id === 'optionsModal') renderOptionsModal();
  if (id === 'devModal') { devTpMap = null; renderDevModal(); }
  if (id === 'trainerModal') { state.respecArmed = false; renderTrainerModal(); }
  if (id === 'talentModal') renderTalentModal();
  if (id === 'assetsModal') renderAssetGrid();
  if (id === 'questLogModal') renderQuestLogModal();
  if (id === 'depotModal') renderDepotModal();
  if (id === 'profModal') renderProfModal();
  if (id === 'chestModal') renderChestModal();
  if (id === 'zoneMapModal') { worldSel = null; wv.z = 1; wv.x = 0; wv.y = 0; setMapTab(mapTab); }
}

function closeModals(clearQuestCtx = true, silent = false) {
  if (!silent && MODAL_IDS.some(id => !document.getElementById(id).classList.contains('hidden'))) Sfx.play('ui_close');
  MODAL_IDS.forEach(id => document.getElementById(id).classList.add('hidden'));
  mapFromShrine = false;
  if (padFocus) { padFocus.classList.remove('nav-focus'); padFocus = null; }
  state.dismissArmed = null;
  if (clearQuestCtx) state.activeQuestModalCtx = null;
  state.resetArmed = false; state.depotArmed = false; state.profArmed = null; AssetManager.clearArmed = false;
  const rb = document.getElementById('resetSaveBtn'); if (rb) rb.textContent = 'Reset Save';
  const cb = document.getElementById('clearAssetsBtn'); if (cb) cb.textContent = 'Clear All Custom Art';
}

const SLOT_ICON = { weapon: '🗡️', armor: '🛡️', boots: '🥾', ring: '💍', junk: '🦴', use: '🧪' };
const inTown = () => state.mapId === 'inn' || state.mapId === 'ironhearth' || state.mapId === 'hearthgate' || (state.mapId === 'whispering_woods' && dist(getPlayer(), WW_CAMPFIRE) < 420) || (state.mapId === 'thornmere' && dist(getPlayer(), TV_HEARTH) < 640) || (state.mapId === 'anvil_reaches' && dist(getPlayer(), BH_HEARTH) < 440) || (state.mapId === 'ashen_quarry' && dist(getPlayer(), AQ_HEARTH) < 460);
function refreshBagBadge() {
  const n = state.bag.filter(it => (upgradeDelta(it) || 0) > 0).length;
  ['bagBadge'].forEach(id => { const el = document.getElementById(id); if (el) { el.textContent = '▲' + n; el.classList.toggle('hidden', n === 0); } });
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
// Bag = paper doll (left) · icon grid sorted upgrades-first (middle) · details + compare for the picked item (right).
// Tap/A a tile to pick it; tap/A the picked tile again (or the Equip button) to equip.
const RARITY_NAME = { poor: 'Junk', common: 'Common', uncommon: 'Uncommon', rare: 'Rare', epic: 'Epic' };
function bagSelect(key) {
  const cit = state.bag.find(i => i.uid === key); if (cit && cit.slot === 'use' && state.bagSel === key) { useConsumable(key); return; }
  const p = getPlayer();
  if (state.bagSel === key && !key.startsWith('eq:')) { const it = state.bag.find(i => i.uid === key); if (it && canEquip(it, p.cls)) { equipItem(key); return; } }
  state.bagSel = key; Sfx.play('ui_click'); renderBagModal();
}
function bagDeltaHtml(it) {
  const d = upgradeDelta(it);
  return d == null ? '' : d > 0 ? `<span style="color:#4ade80">▲${d}</span>` : d < 0 ? `<span style="color:#f87171">▼${-d}</span>` : '<span style="color:#94a3b8">=</span>';
}
const statLine = it => it ? [it.power ? `+${it.power} Power` : '', it.hp ? `+${it.hp} HP` : ''].filter(Boolean).join(' · ') : '';
function renderBagModal() {
  const p = getPlayer(), s = getMemberStats(p), def = CLASS_DEFS[p.cls], town = atVendor();
  // -- paper doll
  const slot = k => {
    const it = p.equipment[k], key = 'eq:' + k;
    return `<button onclick="bagSelect('${key}')" class="doll-slot ${state.bagSel === key ? 'bag-tile sel' : ''}" style="border-color:${it ? RARITY_COLOR[it.rarity] : '#334155'}" title="${it ? it.name : 'Empty ' + k}">
      <span style="${it ? '' : 'opacity:.3'}">${SLOT_ICON[k]}</span><span class="lv">${it ? 'iLvl ' + it.level : k}</span></button>`;
  };
  const who = p.name && p.name !== def.name ? `${p.name} · ${def.name}` : def.name;
  document.getElementById('bagDoll').innerHTML = `
    <div class="text-center text-[13px] font-extrabold" style="color:${def.color}">${who} · Lv ${state.level}</div>
    <div class="doll">${slot('weapon')}<div class="doll-hero">${portraitHtml(p.cls, p.look || null, 88)}</div>${slot('ring')}${slot('armor')}${slot('boots')}</div>
    <div class="grid grid-cols-2 gap-1.5">
      <div class="stat-box"><div class="text-[10px] font-bold text-slate-500">HEALTH</div><div class="text-base font-black text-emerald-400">${s.maxHp}</div></div>
      <div class="stat-box"><div class="text-[10px] font-bold text-slate-500">POWER</div><div class="text-base font-black text-amber-400">${Math.round(s.power)}</div></div>
    </div>
    <div class="text-[10px] text-slate-500 text-center">Wears ${ARMOR_TYPE[p.cls]} · ${def.role || ''}</div>
    <div class="mt-auto grid grid-cols-3 gap-1 text-[11px] font-bold text-slate-300 stat-box">
      <span title="Gold">🪙 ${state.gold}</span><span title="Potions">🧪 ${state.potions}</span><span title="Arcane Dust">✨ ${state.dust}</span>
      <span title="Field Kits">🩹 ${state.kits || 0}</span><span title="Profession" class="truncate">${state.prof.id ? `${PROFS[state.prof.id].icon} ${state.prof.skill}` : '⚒ —'}</span><span title="Tokens">💠 ${state.tokens}</span>
    </div>`;
  paintPortraits(document.getElementById('bagDoll'));
  // -- grid
  const f = state.bagFilter || 'all';
  ['all', 'usable', 'junk'].forEach(k => { const b = document.getElementById('bagTab_' + k); if (b) b.className = 'px-2.5 py-1 rounded-lg text-[11px] font-bold ' + (k === f ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-300'); });
  document.getElementById('sellJunkBtn').classList.toggle('hidden', !town);
  document.getElementById('bagTownNote').textContent = town ? '🪙 Vendor nearby: you can sell here.' : 'Sell at a vendor: the Quartermaster in Ironhearth or the Crossing Store in Thornmere.';
  const score = it => it.slot === 'junk' ? -1e6 : canEquip(it, p.cls) ? 1e5 + (upgradeDelta(it) || 0) * 10 + RARITY_ORDER[it.rarity] : RARITY_ORDER[it.rarity] * 10 + (it.level || 0);
  const list = state.bag.filter(it => f === 'all' || (f === 'junk' ? it.slot === 'junk' : canEquip(it, p.cls) || it.slot === 'use')).sort((a, b) => score(b) - score(a));
  document.getElementById('bagCount').textContent = state.bag.length;
  if (!state.bagSel || (!state.bagSel.startsWith('eq:') && !state.bag.some(i => i.uid === state.bagSel))) state.bagSel = list.length ? list[0].uid : 'eq:weapon';
  const bl = document.getElementById('bagList');
  bl.innerHTML = list.length ? list.map(it => {
    const usable = it.slot === 'junk' || canEquip(it, p.cls);
    return `<button onclick="bagSelect('${it.uid}')" class="bag-tile ${state.bagSel === it.uid ? 'sel' : ''} ${usable ? '' : 'dim'} ${upgradeDelta(it) > 0 ? 'upgrade-glow' : ''}" style="border-color:${RARITY_COLOR[it.rarity]}" title="${it.name}">
      ${SLOT_ICON[it.slot] || '•'}<span class="d">${bagDeltaHtml(it)}</span><span class="lv">${it.slot === 'junk' ? '' : it.level}</span></button>`;
  }).join('') : `<div class="col-span-full text-center text-xs text-slate-500 py-6">${state.bag.length ? 'Nothing in this filter.' : 'Backpack is empty.'}</div>`;
  // -- details
  const det = document.getElementById('bagDetail');
  const eqKey = state.bagSel.startsWith('eq:') ? state.bagSel.slice(3) : null;
  const it = eqKey ? p.equipment[eqKey] : state.bag.find(i => i.uid === state.bagSel);
  if (!it) { det.innerHTML = `<div class="text-xs text-slate-500 m-auto text-center">${eqKey ? `Nothing in your ${eqKey} slot yet.<br>Pick a ${eqKey} from the backpack.` : 'Pick an item to see it here.'}</div>`; return; }
  const usable = it.slot !== 'junk' && canEquip(it, p.cls), cur = !eqKey && it.slot !== 'junk' && it.slot !== 'use' ? p.equipment[it.slot] : null, d = upgradeDelta(it);
  const kind = it.slot === 'junk' ? 'Junk · sell it to a vendor' : `${RARITY_NAME[it.rarity] || ''} ${itemTypeLabel(it)} · iLvl ${it.level}`;
  const compare = (modsLabel(it) ? `<div class="text-[11px] font-bold text-purple-200">${modsLabel(it)}</div>` : '') + (eqKey ? `<div class="stat-box text-[11px] text-sky-300 font-bold">Equipped</div>`
    : it.slot === 'use' ? `<div class="stat-box text-[11px] text-slate-300">${BUFFS[it.use] ? BUFFS[it.use].desc + ' for ' + BUFFS[it.use].mins + ' min' : ''}</div>`
    : it.slot === 'junk' ? '' : !usable ? `<div class="stat-box text-[11px] text-rose-300 font-bold">✕ ${def.name}s can't use this</div>`
    : `<div class="stat-box text-[11px] font-bold text-slate-400">vs equipped ${cur ? `<span style="color:${RARITY_COLOR[cur.rarity]}">${cur.name}</span><br><span class="text-slate-300">${statLine(cur)}</span>` : `<span class="text-slate-500">(empty slot)</span>`}
        <div class="mt-1 text-[13px]">${d > 0 ? `<span class="text-emerald-400">▲${d} better overall</span>` : d < 0 ? `<span class="text-rose-400">▼${-d} worse overall</span>` : '<span class="text-slate-400">about the same</span>'}</div></div>`);
  det.innerHTML = `
    <div class="text-[15px] font-black leading-snug" style="color:${RARITY_COLOR[it.rarity]}">${it.name}</div>
    <div class="text-[11px] font-bold text-slate-400 -mt-1">${kind}</div>
    ${it.slot !== 'junk' && it.slot !== 'use' ? `<div class="text-sm font-extrabold text-slate-100">${statLine(itemStats(it))}</div>` : ''}
    ${compare}
    <div class="mt-auto grid gap-1.5">
      ${usable && !eqKey ? `<button onclick="equipItem('${it.uid}')" class="py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-black text-sm">Equip <span class="text-[10px] font-bold opacity-80">(tap again / A)</span></button>` : ''}
      ${it.slot === 'use' ? `<button onclick="useConsumable('${it.uid}')" class="py-2.5 rounded-xl bg-sky-700 hover:bg-sky-600 text-white font-black text-sm">Use</button>` : ''}
      ${eqKey ? '' : `<div class="grid ${it.slot === 'junk' ? 'grid-cols-1' : 'grid-cols-2'} gap-1.5">
        ${town ? `<button onclick="sellItem('${it.uid}')" class="py-2 rounded-xl bg-amber-900 hover:bg-amber-800 text-amber-100 font-extrabold text-xs">Sell ${sellValue(it)}g</button>` : `<button disabled class="py-2 rounded-xl bg-slate-800 text-slate-500 font-bold text-xs">Sell at a vendor</button>`}
        ${(it.slot !== 'junk' && it.slot !== 'use') || (state.prof.id === 'essence' && it.name === 'Charged Draw-Cell') ? `<button onclick="salvageItem('${it.uid}')" class="py-2 rounded-xl bg-purple-950 hover:bg-purple-900 text-purple-200 font-extrabold text-xs">✨ Salvage</button>` : ''}</div>`}
    </div>`;
}
function equipItem(uid) {
  state.bagSel = null;
  const idx = state.bag.findIndex(i => i.uid === uid); if (idx === -1) return;
  const item = state.bag[idx], m = getPlayer();
  if (!canEquip(item, m.cls)) { showToast(`✕ ${CLASS_DEFS[m.cls].name}s can't use ${item.type || 'that'}.`); return; }
  const old = m.equipment[item.slot];
  m.equipment[item.slot] = item; state.bag.splice(idx, 1); if (old) state.bag.push(old);
  updateQuestProgress('equip', 'any'); Sfx.play('equip');
  recalcPartyMaxStats(false); refreshBagBadge(); renderBagModal(); saveGame(false);
}
function sellItem(uid) {
  state.bagSel = null;
  if (!atVendor()) { showToast('🪙 Sell at a vendor: the Quartermaster (Ironhearth) or the Crossing Store (Thornmere).'); return; }
  const idx = state.bag.findIndex(i => i.uid === uid); if (idx === -1) return;
  const v = sellValue(state.bag[idx]); state.gold += v; state.bag.splice(idx, 1); Sfx.play('sell');
  showToast(`🪙 Sold for ${v}g`); refreshBagBadge(); renderBagModal(); saveGame(false);
}
function sellAllJunk() {
  if (!atVendor()) return;
  let total = 0, n = 0;
  state.bag = state.bag.filter(it => { if (it.slot === 'junk') { total += sellValue(it); n++; return false; } return true; });
  if (n) { state.gold += total; Sfx.play('sell'); showToast(`🪙 Sold ${n} junk item${n > 1 ? 's' : ''} for ${total}g`); renderBagModal(); saveGame(false); }
}
function salvageItem(uid) {
  state.bagSel = null;
  const idx = state.bag.findIndex(i => i.uid === uid); if (idx === -1) return;
  const item = state.bag[idx], dustGain = item.slot === 'junk' ? 0 : item.rarity === 'epic' ? 12 : item.rarity === 'rare' ? 6 : item.rarity === 'uncommon' ? 3 : 1;
  if (item.slot === 'junk' && !(state.prof.id === 'essence' && item.name === 'Charged Draw-Cell')) return;
  const ess = essenceFromSalvage(item);
  state.dust += dustGain; state.bag.splice(idx, 1); showToast(`✨ Salvaged:${dustGain ? ` +${dustGain} Arcane Dust` : ''}${ess}`); refreshBagBadge(); renderBagModal(); saveGame(false);
}
function salvageAllCommon() {
  let count = 0; state.bag = state.bag.filter(i => { if (i.rarity === 'common' && i.slot !== 'use' && (upgradeDelta(i) || 0) <= 0) { count++; essenceFromSalvage(i); return false; } return true; });
  if (count > 0) { state.dust += count; showToast(`✨ Salvaged ${count} common items`); renderBagModal(); saveGame(false); }
}

// ==================== HEARTH CHEST (v0.13) ====================
// One chest per account, opened at any inn. Every character on the account shares it: items, materials, potions, field kits.
const CHEST_MAX = 60;
const chestKey = () => 'ironhearth_chest_' + ((Profile.activeAccount && Profile.activeAccount()) ? Profile.activeAccount().id : 'local');
function chestLoad() { let c = {}; try { c = JSON.parse(localStorage.getItem(chestKey()) || '{}') || {}; } catch (_) {} return { items: c.items || [], mats: c.mats || {}, potions: c.potions || 0, kits: c.kits || 0 }; }
function chestSave(c) { try { localStorage.setItem(chestKey(), JSON.stringify(c)); return true; } catch (_) { showToast('⚠️ Device storage is full: the chest could not be saved.'); return false; } }
function openChest() { if (!state.currentInn) return; openModal('chestModal'); }
function chestPut(uid) {
  const c = chestLoad(), idx = state.bag.findIndex(i => i.uid === uid); if (idx === -1) return;
  if (c.items.length >= CHEST_MAX) { showToast(`🧰 The chest is full (${CHEST_MAX}).`); return; }
  c.items.push(state.bag[idx]); if (!chestSave(c)) return;
  state.bag.splice(idx, 1); Sfx.play('loot'); refreshBagBadge(); saveGame(false); renderChestModal();
}
function chestTake(uid) {
  const c = chestLoad(), idx = c.items.findIndex(i => i.uid === uid); if (idx === -1) return;
  const it = c.items.splice(idx, 1)[0]; if (!chestSave(c)) return;
  state.bag.push(it); Sfx.play('loot'); refreshBagBadge(); saveGame(false); renderChestModal();
}
function chestMat(k, dir) {   // dir 1 = put all in, -1 = take all out
  const c = chestLoad();
  if (k === 'potions' || k === 'kits') { const mine = k === 'potions' ? state.potions : state.kits; if (dir > 0 ? mine < 1 : c[k] < 1) return; c[k] += dir; if (!chestSave(c)) return; if (k === 'potions') state.potions -= dir; else state.kits -= dir; }
  else { const n = dir > 0 ? (state.mats[k] || 0) : (c.mats[k] || 0); if (!n) return; c.mats[k] = (c.mats[k] || 0) + dir * n; if (!c.mats[k]) delete c.mats[k]; if (!chestSave(c)) return; addMat(k, -dir * n); if (!state.mats[k]) delete state.mats[k]; }
  Sfx.play('gather'); saveGame(false); renderChestModal();
}
function renderChestModal() {
  const body = document.getElementById('chestBody'); if (!body || document.getElementById('chestModal').classList.contains('hidden')) return;
  const c = chestLoad();
  const tile = (it, fn) => `<button onclick="${fn}('${it.uid}')" class="bag-tile" style="border-color:${RARITY_COLOR[it.rarity]}" title="${it.name}${modsLabel(it) ? ' · ' + modsLabel(it) : ''}">${SLOT_ICON[it.slot] || '•'}<span class="lv">${it.slot === 'junk' || it.slot === 'use' ? '' : it.level}</span></button>`;
  const keys = [...new Set([...Object.keys(state.mats).filter(k => state.mats[k]), ...Object.keys(c.mats)])];
  const row = (label, mine, theirs, k) => `<div class="flex items-center gap-1.5 text-[11px]"><span class="flex-1 truncate">${label}</span><span class="font-mono w-8 text-right">${mine}</span>
    <button onclick="chestMat('${k}', 1)" ${mine ? '' : 'disabled'} class="px-2 py-0.5 rounded bg-slate-800 border border-slate-600 font-bold">→</button><button onclick="chestMat('${k}', -1)" ${theirs ? '' : 'disabled'} class="px-2 py-0.5 rounded bg-slate-800 border border-slate-600 font-bold">←</button><span class="font-mono w-8">${theirs}</span></div>`;
  body.innerHTML = `
    <div class="text-[11px] text-slate-400">Shared by every character on this account, at any inn. Tap an item to move it across. Materials and potions move with the arrows.</div>
    <div class="chest-cols">
      <div class="bag-col"><b class="text-[11px] uppercase tracking-wider text-slate-400">Your bag (${state.bag.length})</b><div class="bag-tiles">${state.bag.map(it => tile(it, 'chestPut')).join('') || '<div class="col-span-full text-[11px] text-slate-500">Empty</div>'}</div></div>
      <div class="bag-col"><b class="text-[11px] uppercase tracking-wider text-amber-300">Hearth Chest (${c.items.length}/${CHEST_MAX})</b><div class="bag-tiles">${c.items.map(it => tile(it, 'chestTake')).join('') || '<div class="col-span-full text-[11px] text-slate-500">Empty</div>'}</div></div>
    </div>
    <div class="rounded-xl bg-slate-900/70 border border-slate-700 p-2 space-y-1">
      <div class="flex text-[10px] text-slate-500 font-bold"><span class="flex-1">You → chest / ← take</span><span>you · chest</span></div>
      ${row('🧪 Health Potions (one at a time)', state.potions, c.potions, 'potions')}${row('🩹 Field Kits (one at a time)', state.kits || 0, c.kits, 'kits')}
      ${keys.map(k => row(matLabel(k), state.mats[k] || 0, c.mats[k] || 0, k)).join('')}
    </div>`;
}

// ==================== PORTRAITS ====================
function randomLook() { return { skin: rnd(SKIN_TONES), hair: rnd(HAIR_COLORS), accent: Math.random() < 0.3 ? null : rnd(ACCENTS).hue }; }
function portraitHtml(cls, look, size = 44) { return `<canvas class="pixel-art rounded-lg bg-slate-950 border border-slate-700 shrink-0" width="${size}" height="${size}" data-pcls="${cls}" data-plook='${JSON.stringify(look || null)}' style="width:${size}px;height:${size}px"></canvas>`; }
function paintPortraits(root) {
  root.querySelectorAll('canvas[data-pcls]').forEach(cv => {
    const cls = cv.dataset.pcls, look = JSON.parse(cv.dataset.plook || 'null'), base = AssetManager.get('sprite_' + cls);
    const c = cv.getContext('2d'); c.imageSmoothingEnabled = false; c.clearRect(0, 0, cv.width, cv.height);
    if (!base) { c.fillStyle = CLASS_DEFS[cls].color; c.fillRect(cv.width * 0.3, cv.height * 0.2, cv.width * 0.4, cv.height * 0.6); return; }
    const img = look ? lookSprite(base, cls, look) : base, fh = img.naturalHeight || img.height, fw = fh;
    c.drawImage(img, 0, 0, fw, fh, 0, 0, cv.width, cv.height);
  });
}

// ==================== PARTY MODAL ====================
function renderPartyModal() {
  const share = Math.round(partyShare() * 100);
  document.getElementById('partySummary').innerHTML = `Party <b>${state.party.length}/${MAX_PARTY}</b> · Party cut <b class="text-amber-300">${share}%</b> of gold &amp; loot${partyShareRaw() > CUT_CAP ? ' (capped: you always keep 40%)' : ''} · Hire at any inn, or invite a <b class="text-teal-300">Wayfarer</b> you meet on the road.`;
  document.getElementById('partyClassCards').innerHTML = state.party.map(m => {
    const def = CLASS_DEFS[m.cls], st = getMemberStats(m), t = TIERS[m.tier], isMain = m.id === 'main', armed = state.dismissArmed === m.id;
    return `<div class="bg-slate-900/80 border ${isMain ? 'border-amber-400' : 'border-slate-700'} rounded-xl p-2.5 flex gap-2.5 items-center">
      ${portraitHtml(m.cls, m.look, 48)}
      <div class="min-w-0 flex-1">
        <div class="flex items-center gap-1.5"><span class="font-extrabold text-sm truncate" style="color:${def.color}">${m.name}</span>${isMain ? '<span class="text-[10px] text-amber-300 font-bold">YOU</span>' : `<span class="text-[10px] font-bold" style="color:${t ? t.color : '#94a3b8'}">${t ? t.name : ''}</span>`}</div>
        <div class="text-[11px] text-slate-400">Lv ${memberLevel(m)} ${isMain ? '' : specName(m) + ' '}${def.name} · ${def.role} · ${st.maxHp} HP · ${Math.round(st.power)} Pwr</div>
        ${isMain ? '' : `<div class="text-[10px] text-slate-400">${m.share ? `Takes <b class="text-amber-300">${Math.round(m.share * 100)}%</b> of gold &amp; loot · earned ${m.earned || 0}g${m.tier === 'wayfarer' ? ` · on the road with you ~${Math.max(1, Math.round(((m.wfUntil || 0) - state.playTime) / 60))} min more` : ''}` : m.isAlt ? 'Your own character · no cut' : 'Loyal companion · no cut'}</div>`}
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
  if (m.tier === 'wayfarer') { state.dismissArmed = null; wayfarerLeave(m, 'dismiss'); renderPartyModal(); return; }
  state.party = state.party.filter(p => p.id !== id); state.dismissArmed = null;
  if (state.selectedAllyId === id) state.selectedAllyId = null;
  partyFramesKey = '';
  showToast(`👋 ${m.name} leaves the party${m.isAlt ? '' : ' and heads back to the inn'}.`);
  saveGame(false); renderPartyModal();
}

// ==================== INNS: HIRE ADVENTURERS ====================
function rollTier(mix) {
  const keys = ['green', 'seasoned', 'veteran', 'elite'], w = mix || keys.map(k => TIERS[k].weight), tot = w.reduce((a, b) => a + b, 0);
  let r = Math.random() * tot; for (let i = 0; i < 4; i++) { r -= w[i]; if (r <= 0 && w[i] > 0) return keys[i]; } return 'green';
}
const innTop = inn => Math.min(20, (inn && inn.band ? inn.band[1] : 20));
function makeCandidate(inn) {
  const tier = rollTier(inn && inn.mix), cls = rnd(ALL_CLASSES);
  return { id: 'h_' + Math.random().toString(36).slice(2, 8), cls, tier, spec: rnd(TREES[cls]).id, name: rnd(HIRE_NAMES) + (tier === 'elite' || Math.random() < 0.25 ? ' ' + rnd(HIRE_EPITHETS) : ''),
    look: randomLook(), level: Math.max(1, Math.min(innTop(inn), state.level + TIERS[tier].lvOff)),
    hpMul: +(0.88 + Math.random() * 0.27).toFixed(2), powMul: +(0.88 + Math.random() * 0.27).toFixed(2) };
}
function innPool(innId, force = false) {
  let pool = state.inns[innId];
  if (force || !pool || pool.v !== 2 || state.playTime - pool.t > 600 || pool.lv !== state.level) {
    pool = state.inns[innId] = { t: state.playTime, lv: state.level, v: 2, list: Array.from({ length: 6 }, () => makeCandidate(INNS[innId])) };
    // make sure every role is on offer
    ['vanguard', 'arcanist', 'mender'].forEach((c, i) => { if (!pool.list.some(x => x.cls === c)) { pool.list[i].cls = c; pool.list[i].spec = rnd(TREES[c]).id; } });
  }
  pool.list.forEach(c => { if (!treeOf(c.cls, c.spec)) c.spec = defaultSpec(c.cls); });
  return pool;
}
function enterInn(innId) {
  state.currentInn = innId; Sfx.play('inn');
  transitionToMap('inn', INN_L.entry.x, INN_L.entry.y);
}
function leaveInn() {
  const inn = curInn(); transitionToMap(inn.map, inn.door.x, inn.door.y + 44);
}
function openInn(innId) {
  state.currentInn = innId;
  showTip('hearth'); Sfx.play('inn');
  if (state.hearth.bind !== innId) { state.hearth.bind = innId; showToast(`🏠 Hearthstone bound to ${INNS[innId].name}.`); saveGame(false); }
  openModal('innModal');
}
function knackLabel(c) { const h = c.hpMul, p = c.powMul; return h > 1.07 && p > 1.07 ? 'Gifted' : h > 1.07 ? 'Sturdy' : p > 1.07 ? 'Hard-hitting' : h < 0.95 && p < 0.95 ? 'Rusty' : 'Steady'; }
function renderInnModal() {
  const inn = INNS[state.currentInn] || INNS.ironhearth, pool = innPool(inn.id), full = state.party.length >= MAX_PARTY;
  document.getElementById('innTitle').innerHTML = `🍺 ${inn.name} <span class="text-[11px] font-bold text-slate-400 ml-2">Local talent: Lv ${inn.band[0]}–${innTop(inn)}${innTop(inn) < state.level ? ' · <span class="text-amber-300">a backwater for your level</span>' : ''}</span>`;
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
      <span class="flex gap-1.5"><button onclick="openChest()" class="px-2.5 py-1 rounded-lg bg-amber-800/80 text-amber-100 font-bold border border-amber-500/50">🧰 Hearth Chest</button><button onclick="openModal('partyModal')" class="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-200 font-bold">Manage Party</button>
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
  state.gold -= fee; state.freeHire = false; updateQuestProgress('hire', 'any'); Sfx.play('hire'); pool.list = pool.list.filter(x => x !== c);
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
document.addEventListener('click', e => { if (e.target.closest && e.target.closest('button')) Sfx.play('ui_click'); }, true);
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
  done: { t: 'You’re ready', all: 'Marshal Thorne will send you down Lamplight Road. Tips can be switched off in Options.' },
  profession: { t: 'Professions', all: 'Learn one in Ironhearth: Herbalism from Apothecary Mira, Mining from Forgemaster Dunn on Forge Row, Essence from Shrinekeeper Ansel by the shrine. Thornmere Crossing and Brasshollow have trainers too. Look for the purple ⚒.' },
  pounce: { t: 'Pounce!', all: 'Stalkers leap on whoever stands furthest back, often your healer. Keep your party close to your tank, and taunt or hit the stalker off them.' },
  telegraph: { t: 'Red ground: move!', all: 'Red shapes on the floor fill up, then hit everyone still standing in them. Step out before they fill. Your hires dodge too.' }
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
    ${p.cls === 'ranger' && npc.id === 'ilse' ? `<div class="bg-slate-900/70 border border-lime-500/40 rounded-xl px-3 py-2 space-y-1.5"><div class="text-xs font-bold text-lime-300">🐾 The Lodge Kennels · choose your companion</div>
      <div class="grid grid-cols-3 gap-1.5">${PET_KINDS.map(k => { const d = PET_DEFS[k], on = (state.petKind || 'hound') === k; return `<button onclick="choosePet('${k}')" class="text-left rounded-lg px-2 py-1.5 border ${on ? 'border-lime-400 bg-lime-900/40' : 'border-slate-700 bg-slate-800 hover:bg-slate-700'}"><div class="text-sm font-extrabold text-slate-100">${d.icon} ${d.name}${on ? ' ✓' : ''}</div><div class="text-[10px] text-slate-400 leading-tight">${d.blurb}</div></button>`; }).join('')}</div></div>` : ''}
    ${p.cls === 'ranger' && npc.id !== 'ilse' ? `<div class="text-[11px] text-lime-300/80">🐾 Warden Ilse at Ranger’s Rest keeps the lodge kennels, if you want a different companion.</div>` : ''}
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
  state.gold -= t.cost; state.known[i] = t.rank; updateQuestProgress('learn', 'any'); Sfx.play('learn'); levelBeam(getPlayer(), true);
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
  ['menuDot', 'menuTalentBadge'].forEach(id => { const el = document.getElementById(id); if (el) { el.textContent = n; el.classList.toggle('hidden', n <= 0); } });
}
function selectTalent(id) { state.talentSel = id; renderTalentModal(); }
function learnTalent(id) {
  const p = getPlayer(), why = canLearn(p.cls, state.talents, id, talentPointsAt(state.level));
  if (why) { showToast(why); Sfx.play('ui_error'); return; }
  state.talents[id] = (state.talents[id] || 0) + 1; talentVer++; Sfx.play('talent');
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
function setSfxVol(v) { settings.sfxVol = Math.max(0, Math.min(1, Number(v))); saveSettings(); Sfx.setVolume(settings.sfxVol); document.getElementById('sfxVolLabel').textContent = settings.sfxVol === 0 ? 'Off' : Math.round(settings.sfxVol * 100) + '%'; Sfx.play('coin'); }
function toggleShake() { settings.shake = settings.shake === false; saveSettings(); renderOptionsModal(); if (settings.shake) shake(5, 0.2); }
// the 24-minute day maps onto a 24-hour clock face, starting at 5:00 (dawn)
function clockText() { const m = Math.floor((((state.clock || 0) / Atmo.DAY_LEN) * 24 * 60 + 5 * 60) % (24 * 60)); return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; }
function cycleAtmo() { const order = ['full', 'low', 'off'], cur = settings.atmo || 'full'; settings.atmo = order[(order.indexOf(cur) + 1) % 3]; saveSettings(); renderOptionsModal(); }
function devTime(ph) { if (Atmo.PHASE_AT[ph] != null) state.clock = Atmo.PHASE_AT[ph] * Atmo.DAY_LEN; else state.clock = ((state.clock || 0) + Number(ph)) % Atmo.DAY_LEN; renderDevModal(); }
function devWeather(k) { Atmo.setWeather(state.mapId, k); renderDevModal(); }
function toggleEffects() { settings.effects = settings.effects === 'reduced' ? 'full' : 'reduced'; saveSettings(); renderOptionsModal(); }
function renderOptionsModal() {
  document.getElementById('devToggle').textContent = devOn() ? '🛠 Dev Mode: On' : '🛠 Dev Mode: Off';
  document.getElementById('sfxVolSlider').value = settings.sfxVol ?? 0.7;
  document.getElementById('sfxVolLabel').textContent = (settings.sfxVol ?? 0.7) === 0 ? 'Off' : Math.round((settings.sfxVol ?? 0.7) * 100) + '%';
  document.getElementById('shakeToggle').textContent = settings.shake === false ? '📳 Crit Shake: Off' : '📳 Crit Shake: On';
  document.getElementById('effectsToggle').textContent = settings.effects === 'reduced' ? '✨ Effects: Reduced' : '✨ Effects: Full';
  const at = document.getElementById('atmoToggle'); if (at) at.textContent = `🌦️ Atmosphere: ${{ full: 'Full', low: 'Low', off: 'Off' }[settings.atmo || 'full']}`;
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
{ const cm = navigator.userAgent.match(/Chrome\/(\d+)/), el = document.getElementById('uaInfo');
  const ua = () => { if (el) el.textContent = `WebView: Chrome ${cm ? cm[1] : '?'} · screen ${window.innerWidth}×${window.innerHeight} @${(window.devicePixelRatio || 1).toFixed(2)}x · v0.16.0`; };
  ua(); window.addEventListener('resize', ua); }
AssetManager.init();
initTitle({ assets: AssetManager, classDefs: CLASS_DEFS, version: 'v0.22.0', settings, onMute: m => { settings.musicMuted = m; saveSettings(); }, onStart: meta => beginCharacter(meta) });
if (/[?&]notitle\b/.test(location.search)) beginCharacter(Profile.lastChar() || Profile.addChar({ name: 'Tester', classId: 'vanguard' }));
else { initNewGame(); buildHotbar(); renderQuestTracker(); showTitle('main'); }

let lastTime = performance.now();
const MIN_FRAME_MS = 10; // caps ~100fps; a 120Hz screen runs at 60, a 60/90Hz screen runs flat out
function loop(now) {
  requestAnimationFrame(loop);
  if (isTitleOpen()) { lastTime = now; return; }
  const elapsed = now - lastTime;
  if (elapsed < MIN_FRAME_MS) return;
  lastTime = now; fpsAvg = fpsAvg * 0.95 + (1000 / elapsed) * 0.05;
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
refreshDevHud(); renderAutoBtn();
Object.assign(window, { onRoad, MAP_LAYOUT, southGateOpen, moveEntity, cycleAtmo, devTime, devWeather, __atmo: Atmo, AQ_ENTRY, AQ_INN_DOOR, AQ_STORE_DOOR, AQ_WAYSHRINE, AQ_VAULT, AQ_HEARTH, SN, snFree, snStartEvent, snRide, snOpenBox, snLiftOpen, snCancelEvent, snEventState: () => snEvent, snMinersList: () => snMiners, damagePartyMember, checkInteractables, choosePet, PET_DEFS, pickPocket, canPick, enterStealth, breakStealth, petSic, ALL_CLASSES, gearName, abandonQuest, enterInn, leaveInn, INN_L, curInn, outerMapId, SHIFT_LEDGER, PORTALS, DUNGEON_DEFS, dgState, spawnDungeon, dgWalkable, dgBlocked, dgStandDown, dgOpenChest, denStash, LAYOUTS, SH, GD, WW_DEN_MOUTH, depotReset, depotSetMode, openDepotConsole, dist, startSwing, swingP, getTargetEnemy, WW_CAMPFIRE, partyWipe, WF_ZONES, wfList, wfEnsure, wfMake, inviteWayfarer, wayfarerLeave, checkWayfarerParty, updateWayfarers, partyShare, partyShareRaw, CUT_CAP, earnGold, devWfSpawn, devWfJoin, devWfExpire, inTown, questXp, QUEST_LEVELS, QUEST_ORDER, getXpForLevel, nearTrainer, AR_ENTRY, AR_SHAFT, AR_TREES, AR_BUILDINGS, AR_SOLIDS, AR_CLIFFS, BH_HEARTH, BH_WAYSHRINE, northGateOpen, stalkerPounce, trainerDist, TRAINER_TOWNS, WORLD_OBJECTS, QUEST_GIVERS, TREE_SETS, IH_BUILDINGS, HG_BUILDINGS, TV_BUILDINGS, WW_BUILDINGS, HG_TRAIN, VENDORS, settleTrees, PROFS, PROF_TIERS, MATS, RECIPES, ENCHANTS, BUFFS, chooseProf, trainProfTier, craftRecipe, openProfession, profSelect, renderProfModal, useConsumable, nodeAccess, gatherNode, itemStats, gearEnch, buffOn,
  openChest, chestPut, chestTake, chestMat, chestLoad, devProf, devProfSkill, devProfMats, trainerNpc, nearTrainer, essenceFromSalvage, PARTY_DMG, loadGame, getTopThreatMember, partyWipe, enemyIdx: () => enemyById, spawnDepot, depotReset, depotSetMode, openDepotConsole, mdOpenChest, mdStandDown, MD, MD_DROP, BOSS_AI, tgHits, dodgeVec, mdPurpleChance, openQuestLog, breakCombat, setAutoAttack, renderAutoBtn, bagSelect, worldHop, setMapTab, worldPick, worldZoom, worldFit, WORLD_ZONES, worldState: () => ({ sel: worldSel, tab: mapTab, fromShrine: mapFromShrine, view: { ...wv } }), Profile, settings, SOLIDS, QUEST_ORDER, makeItem, TIERS, defaultSpec, recalcPartyMaxStats, getMemberStats, INNS, objectUsable, isQuestAvailable, isQuestObjectivesDone, slideClear, TV_HEARTH, PORTALS, blockedAt, toggleDevMode, devSet, devToggleNoclip, devCycleSpeed, devUnstuck, devZoneStart, devTeleport, devTpSub, devHealAll, devResetEnemies, devKillTarget, devSetLevel, devGold, devPotions, devHearth, devQuestDone, devQuestFinish, devQuestDrop, devQuestStep, devSkipTo, devAcceptPicked, renderDevModal, devOn, setDevTpMap: v => { devTpMap = v; }, Sfx, setSfxVol, toggleShake, toggleEffects, levelBeam, dealDamage, openNpc, handleQuestModalConfirm, gatherNode, HG_INN_DOOR, getNpcQuestStatus, triggerInteract, getActiveInteract: () => activeInteract, showTip, hideTip, setTipsEnabled, resetTips, startTutorial, innPool, getMemberStats, learnSkill, resetTalents, selectTalent, learnTalent, openTrainer, trainable, talentPointsFree, questXp, WORLD_OBJECTS, useWorldObject, objectUsable, QUEST_DEFS, getXpForLevel, setMusicVol, Music, isAnyModalOpen, memberLevel, moveEntity, updateQuestProgress, TIERS, INNS, hirelings, openInn, hireCandidate, inviteAlt, dismissMember, buyRound, setBagFilter, sellItem, sellAllJunk, setXpRate, nudgeXpRate, useHearthstone, generateLoot, upgradeDelta, canEquip, blockedAt, earnGold, lootDrop, partyShare, beginCharacter, returnToTitle, showTitle, MAPS, canvas, cycleHudMode, AssetManager, QUEST_GIVERS, acceptQuest, buildHotbar, closeModals, equipItem, fastTravelWayshrine, gainXp, getMapEnemies, getPlayer, getTargetEnemy, handleClearAllAssets, handleResetSave, initNewGame, openModal, render, renderQuestTracker, salvageAllCommon, salvageItem, saveGame, setAssetTab, state, tabTarget, toggleQuestTracker, toggleStance, toggleTouchControls, transitionToMap, triggerAssetUpload, triggerInteract, turnInQuest, update, updateAiOptions, useHealthPotion, useSkill });
