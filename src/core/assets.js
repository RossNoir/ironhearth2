// Project Ironhearth · core/assets.js: ASSET_MANIFEST and AssetManager: loading art, custom uploads, the Art & Icons tab.
import { RACE_IDS, RACE_DEFS } from '../races.js';
import { showToast } from './helpers.js';
import { buildHotbar } from '../ui/hud.js';

// ==================== ASSET MANAGER ====================
export const CUSTOM_ASSETS_KEY = 'project_ironhearth_custom_assets_v04';

export const ASSET_MANIFEST = [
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
  { key: 'prop_ih_waterwheel', category: 'props', label: 'Forge Row Waterwheel', path: './assets/props/ih_waterwheel.png', sizeHint: '34×38' },
  { key: 'prop_ih_pilings', category: 'props', label: 'Dock Pilings', path: './assets/props/ih_pilings.png', sizeHint: '30×20' },
  { key: 'prop_ih_banner', category: 'props', label: 'Open Hearth Banner', path: './assets/props/ih_banner.png', sizeHint: '14×34' },
  { key: 'prop_ww_hollowtree', category: 'props', label: 'The Old Hollow Tree', path: './assets/props/ww_hollowtree.png', sizeHint: '66×76' },
  { key: 'prop_ww_stones', category: 'props', label: 'Standing Stones', path: './assets/props/ww_stones.png', sizeHint: '58×30' },
  { key: 'prop_aq_cablecar', category: 'props', label: 'The Old Cable Car',     path: './assets/props/aq_cablecar.png', sizeHint: '64×84' },
  { key: 'prop_aq_cairns', category: 'props', label: "Miners' Cairns",        path: './assets/props/aq_cairns.png', sizeHint: '34×26' },
  { key: 'prop_ar_anvilrock', category: 'props', label: 'Anvil Rock',            path: './assets/props/ar_anvilrock.png', sizeHint: '72×56' },
  { key: 'prop_tv_windmill', category: 'props', label: 'Bramblewick Windmill',  path: './assets/props/tv_windmill.png', sizeHint: '52×70' },
  { key: 'prop_ww_ruintower', category: 'props', label: 'Fallen Ranger Tower', path: './assets/props/ww_ruintower.png', sizeHint: '40×52' },
  { key: 'prop_ww_lookout', category: 'props', label: "Hunter's Lookout", path: './assets/props/ww_lookout.png', sizeHint: '34×50' },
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
  { key: 'tile_vault_floor', category: 'tiles', label: 'Assay Vault Floor', path: './assets/tiles/vault_floor.png', sizeHint: '16×16 (or 64×16)' },
  { key: 'tile_vault_wall', category: 'tiles', label: 'Assay Vault Wall', path: './assets/tiles/vault_wall.png', sizeHint: '16×16 (or 64×16)' },
  { key: 'tile_av_deep_floor', category: 'tiles', label: 'Vault Floor (Deepvein)', path: './assets/tiles/av_deep_floor.png', sizeHint: '16×16 (or 64×16)' },
  { key: 'tile_av_meri_floor', category: 'tiles', label: 'Vault Floor (Meridian)', path: './assets/tiles/av_meri_floor.png', sizeHint: '16×16 (or 64×16)' },
  { key: 'tile_av_lumen_floor', category: 'tiles', label: 'Vault Floor (Lumen)', path: './assets/tiles/av_lumen_floor.png', sizeHint: '16×16 (or 64×16)' },
  { key: 'tile_av_compact_floor', category: 'tiles', label: 'Vault Floor (Compact)', path: './assets/tiles/av_compact_floor.png', sizeHint: '16×16 (or 64×16)' },
  { key: 'tile_av_inner_floor', category: 'tiles', label: 'Inner Vault Floor', path: './assets/tiles/av_inner_floor.png', sizeHint: '16×16 (or 64×16)' },
  { key: 'tile_vault_sludge', category: 'tiles', label: 'Sludge Seep', path: './assets/tiles/vault_sludge.png', sizeHint: '16×16 (or 64×16)' },
  { key: 'prop_av_scale', category: 'props', label: 'The Great Scale', path: './assets/props/av_scale.png', sizeHint: '60×50' },
  { key: 'prop_av_ledgers', category: 'props', label: 'Ledger Shelf', path: './assets/props/av_ledgers.png', sizeHint: '24×30' },
  { key: 'prop_av_cabinet', category: 'props', label: 'Records Cabinet', path: './assets/props/av_cabinet.png', sizeHint: '20×26' },
  { key: 'prop_av_cabinet_open', category: 'props', label: 'Records Cabinet (open)', path: './assets/props/av_cabinet_open.png', sizeHint: '20×26' },
  { key: 'prop_av_lens', category: 'props', label: 'Lumen Lens Tower', path: './assets/props/av_lens.png', sizeHint: '16×40' },
  { key: 'prop_av_banner', category: 'props', label: 'Compact Sun Banner', path: './assets/props/av_banner.png', sizeHint: '16×34' },
  { key: 'prop_av_socket', category: 'props', label: 'Seal Socket (empty)', path: './assets/props/av_socket.png', sizeHint: '18×16' },
  { key: 'prop_av_socket_0', category: 'props', label: 'Seal Socket (Deepvein)', path: './assets/props/av_socket_0.png', sizeHint: '18×16' },
  { key: 'prop_av_socket_1', category: 'props', label: 'Seal Socket (Meridian)', path: './assets/props/av_socket_1.png', sizeHint: '18×16' },
  { key: 'prop_av_socket_2', category: 'props', label: 'Seal Socket (Lumen)', path: './assets/props/av_socket_2.png', sizeHint: '18×16' },
  { key: 'prop_av_socket_3', category: 'props', label: 'Seal Socket (Compact)', path: './assets/props/av_socket_3.png', sizeHint: '18×16' },
  { key: 'prop_av_sealdoor', category: 'props', label: 'Inner Vault Door', path: './assets/props/av_sealdoor.png', sizeHint: '64×46' },
  { key: 'prop_av_sealdoor_open', category: 'props', label: 'Inner Vault Door (open)', path: './assets/props/av_sealdoor_open.png', sizeHint: '64×46' },
  { key: 'prop_av_pillar', category: 'props', label: 'Vault Pillar', path: './assets/props/av_pillar.png', sizeHint: '16×44' },
  { key: 'prop_av_lamp', category: 'props', label: 'Brass Vault Lamp', path: './assets/props/av_lamp.png', sizeHint: '12×26' },
  { key: 'prop_av_stairs', category: 'props', label: 'Assay Stair', path: './assets/props/av_stairs.png', sizeHint: '44×32' },
  { key: 'prop_av_seep', category: 'props', label: 'Sludge Crack', path: './assets/props/av_seep.png', sizeHint: '22×10' },
  { key: 'prop_av_conduit', category: 'props', label: 'Meridian Conduit Post', path: './assets/props/av_conduit.png', sizeHint: '14×34' },
  { key: 'prop_av_orebin', category: 'props', label: 'Deepvein Ore Bin', path: './assets/props/av_orebin.png', sizeHint: '24×18' },
  { key: 'sprite_avtally', category: 'sprites', label: 'Deepvein Tallyman', path: './assets/sprites/avtally.png', sizeHint: '48×24' },
  { key: 'sprite_avblaster', category: 'sprites', label: 'Deepvein Vault Blaster', path: './assets/sprites/avblaster.png', sizeHint: '48×24' },
  { key: 'sprite_avlines', category: 'sprites', label: 'Meridian Linesman', path: './assets/sprites/avlines.png', sizeHint: '48×24' },
  { key: 'sprite_avtender', category: 'sprites', label: 'Meridian Conduit Tender', path: './assets/sprites/avtender.png', sizeHint: '48×24' },
  { key: 'sprite_avcellwright', category: 'sprites', label: 'Lumen Cellwright', path: './assets/sprites/avcellwright.png', sizeHint: '48×24' },
  { key: 'sprite_avbinder', category: 'sprites', label: 'Lumen Lightbinder', path: './assets/sprites/avbinder.png', sizeHint: '48×24' },
  { key: 'sprite_avwarden', category: 'sprites', label: 'Halcyon Vault Warden', path: './assets/sprites/avwarden.png', sizeHint: '48×24' },
  { key: 'sprite_avsludge', category: 'sprites', label: 'Sludge-Touched', path: './assets/sprites/avsludge.png', sizeHint: '48×24' },
  { key: 'sprite_avrusk', category: 'sprites', label: 'Comptroller Ivo Rusk', path: './assets/sprites/avrusk.png', sizeHint: '64×32' },
  { key: 'sprite_avvarn', category: 'sprites', label: 'Line-Marshal Odile Varn', path: './assets/sprites/avvarn.png', sizeHint: '64×32' },
  { key: 'sprite_avithrel', category: 'sprites', label: 'Archivist Ithrel', path: './assets/sprites/avithrel.png', sizeHint: '64×32' },
  { key: 'sprite_avsayle', category: 'sprites', label: 'Factor Helmund Sayle', path: './assets/sprites/avsayle.png', sizeHint: '64×32' },
  { key: 'sprite_avstandard', category: 'sprites', label: 'The Standard (2 wide frames)', path: './assets/sprites/avstandard.png', sizeHint: '128×48' },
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
  { key: 'icon_slot_6', category: 'icons', label: 'Hotbar Slot 6 (Capstone)',  path: './assets/icons/slot_6.png', sizeHint: '32×32' },
  // v0.26.1 Sunken Archive enemies and bosses (scripts/art/gen_archive_mobs.py)
  { key: 'sprite_samoth', category: 'sprites', label: "Record-Moths", path: './assets/sprites/samoth.png', sizeHint: '48×24' },
  { key: 'sprite_sadiver', category: 'sprites', label: "Deepvein Salvage Diver", path: './assets/sprites/sadiver.png', sizeHint: '48×24' },
  { key: 'sprite_sachain', category: 'sprites', label: "Grapple Chain", path: './assets/sprites/sachain.png', sizeHint: '48×24' },
  { key: 'sprite_saundertow', category: 'sprites', label: "The Undertow (Boss)", path: './assets/sprites/saundertow.png', sizeHint: '56×28' },
  { key: 'sprite_sagrist', category: 'sprites', label: "Salvage-Boss Orla Grist (Boss)", path: './assets/sprites/sagrist.png', sizeHint: '56×28' },
  { key: 'sprite_saengine', category: 'sprites', label: "The Sluice Engine (Boss)", path: './assets/sprites/saengine.png', sizeHint: '56×28' },
  { key: 'sprite_saclerk', category: 'sprites', label: "The Clerk-Warden (Boss)", path: './assets/sprites/saclerk.png', sizeHint: '56×28' },
  // v0.26.1 the Sunken Archive (scripts/art/gen_archive.py)
  { key: 'tile_sa_wall', category: 'tiles', label: "Archive Wall (damp brick)", path: './assets/tiles/sa_wall.png', sizeHint: '16×16 (or 64×16)' },
  { key: 'tile_sa_culvert', category: 'tiles', label: "Storm Culvert Floor", path: './assets/tiles/sa_culvert.png', sizeHint: '16×16 (or 64×16)' },
  { key: 'tile_sa_cellar', category: 'tiles', label: "Cellar Flagstones", path: './assets/tiles/sa_cellar.png', sizeHint: '16×16 (or 64×16)' },
  { key: 'tile_sa_bellstone', category: 'tiles', label: "Bell Foundation Stone", path: './assets/tiles/sa_bellstone.png', sizeHint: '16×16 (or 64×16)' },
  { key: 'tile_sa_silt', category: 'tiles', label: "Break-In Silt", path: './assets/tiles/sa_silt.png', sizeHint: '16×16 (or 64×16)' },
  { key: 'tile_sa_grating', category: 'tiles', label: "Sluice Engine Grating", path: './assets/tiles/sa_grating.png', sizeHint: '16×16 (or 64×16)' },
  { key: 'tile_sa_parquet', category: 'tiles', label: "Archive Parquet", path: './assets/tiles/sa_parquet.png', sizeHint: '16×16 (or 64×16)' },
  { key: 'tile_sa_channel', category: 'tiles', label: "Channel Water", path: './assets/tiles/sa_channel.png', sizeHint: '16×16 (or 64×16)' },
  { key: 'tile_sa_kerb', category: 'tiles', label: "Channel Kerb", path: './assets/tiles/sa_kerb.png', sizeHint: '16×16 (or 64×16)' },
  { key: 'prop_sa_engine', category: 'props', label: "The Sluice Engine", path: './assets/props/sa_engine.png', sizeHint: '72×60' },
  { key: 'prop_sa_valve', category: 'props', label: "Sluice Valve", path: './assets/props/sa_valve.png', sizeHint: '22×26' },
  { key: 'prop_sa_valve_shut', category: 'props', label: "Sluice Valve (shut)", path: './assets/props/sa_valve_shut.png', sizeHint: '22×26' },
  { key: 'prop_sa_bell', category: 'props', label: "Fallen Bell of Sallow", path: './assets/props/sa_bell.png', sizeHint: '44×32' },
  { key: 'prop_sa_bucket', category: 'props', label: "Dredge Bucket (broken through)", path: './assets/props/sa_bucket.png', sizeHint: '48×52' },
  { key: 'prop_sa_shelf', category: 'props', label: "Archive Shelves", path: './assets/props/sa_shelf.png', sizeHint: '26×34' },
  { key: 'prop_sa_shelf_wet', category: 'props', label: "Sodden Shelves", path: './assets/props/sa_shelf_wet.png', sizeHint: '26×34' },
  { key: 'prop_sa_lectern', category: 'props', label: "The Accord Ledger", path: './assets/props/sa_lectern.png', sizeHint: '22×26' },
  { key: 'prop_sa_grate', category: 'props', label: "Drain Grate", path: './assets/props/sa_grate.png', sizeHint: '22×10' },
  { key: 'prop_sa_lantern', category: 'props', label: "River-Oil Lantern", path: './assets/props/sa_lantern.png', sizeHint: '12×24' },
  { key: 'prop_sa_barrels', category: 'props', label: "Cellar Barrels", path: './assets/props/sa_barrels.png', sizeHint: '26×20' },
  { key: 'prop_sa_ladder', category: 'props', label: "Archive Ladder", path: './assets/props/sa_ladder.png', sizeHint: '26×40' },
  // v0.26 Drowned Basin enemies, rares and NPCs (scripts/art/gen_basin_mobs.py)
  { key: 'sprite_db_snapper', category: 'sprites', label: "Basin Snapper", path: './assets/sprites/db_snapper.png', sizeHint: '48×24' },
  { key: 'sprite_db_eel', category: 'sprites', label: "Thorn Eel", path: './assets/sprites/db_eel.png', sizeHint: '48×24' },
  { key: 'sprite_db_reaver', category: 'sprites', label: "Reedfen Reaver", path: './assets/sprites/db_reaver.png', sizeHint: '48×24' },
  { key: 'sprite_db_dredgehand', category: 'sprites', label: "Deepvein Dredgehand", path: './assets/sprites/db_dredgehand.png', sizeHint: '48×24' },
  { key: 'sprite_db_tidewarden', category: 'sprites', label: "Halcyon Tidewarden", path: './assets/sprites/db_tidewarden.png', sizeHint: '48×24' },
  { key: 'sprite_db_bogtender', category: 'sprites', label: "Plaugist Bog-Tender", path: './assets/sprites/db_bogtender.png', sizeHint: '48×24' },
  { key: 'sprite_db_siltborn', category: 'sprites', label: "Siltborn", path: './assets/sprites/db_siltborn.png', sizeHint: '48×24' },
  { key: 'sprite_db_sentinel', category: 'sprites', label: "Sluice Sentinel", path: './assets/sprites/db_sentinel.png', sizeHint: '48×24' },
  { key: 'sprite_db_snapjaw', category: 'sprites', label: "Old Snapjaw (Rare)", path: './assets/sprites/db_snapjaw.png', sizeHint: '56×28' },
  { key: 'sprite_db_kettering', category: 'sprites', label: "Dredge-Master Kettering (Rare)", path: './assets/sprites/db_kettering.png', sizeHint: '56×28' },
  { key: 'sprite_db_bellringer', category: 'sprites', label: "The Bell-Ringer (Rare)", path: './assets/sprites/db_bellringer.png', sizeHint: '56×28' },
  { key: 'npc_db_odile', category: 'npcs', label: "Reeve Odile Fenn", path: './assets/npcs/db_odile.png', sizeHint: '48×24' },
  { key: 'npc_db_pell', category: 'npcs', label: "Old Pell", path: './assets/npcs/db_pell.png', sizeHint: '48×24' },
  { key: 'npc_db_sahr', category: 'npcs', label: "Sahr-Tamar", path: './assets/npcs/db_sahr.png', sizeHint: '48×24' },
  { key: 'npc_db_hannet', category: 'npcs', label: "Stilt-Warden Hannet Crowe", path: './assets/npcs/db_hannet.png', sizeHint: '48×24' },
  { key: 'npc_db_ennis', category: 'npcs', label: "Old Ennis Weir", path: './assets/npcs/db_ennis.png', sizeHint: '48×24' },
  { key: 'npc_db_tolly', category: 'npcs', label: "Tolly Marsh", path: './assets/npcs/db_tolly.png', sizeHint: '48×24' },
  { key: 'npc_db_dace', category: 'npcs', label: "Stilt-Sergeant Dace", path: './assets/npcs/db_dace.png', sizeHint: '48×24' },
  // v0.26 Drowned Basin (scripts/art/gen_basin.py)
  { key: 'tile_db_marsh', category: 'tiles', label: "Basin Marsh", path: './assets/tiles/db_marsh.png', sizeHint: '16×16 (or 64×16)' },
  { key: 'tile_db_mud', category: 'tiles', label: "Basin Mud", path: './assets/tiles/db_mud.png', sizeHint: '16×16 (or 64×16)' },
  { key: 'tile_db_reeds', category: 'tiles', label: "Reed Bed", path: './assets/tiles/db_reeds.png', sizeHint: '16×16 (or 64×16)' },
  { key: 'tile_db_reedwall', category: 'tiles', label: "Reed Wall", path: './assets/tiles/db_reedwall.png', sizeHint: '16×16 (or 64×16)' },
  { key: 'tile_db_shallows', category: 'tiles', label: "Basin Shallows", path: './assets/tiles/db_shallows.png', sizeHint: '16×16 (or 64×16)' },
  { key: 'tile_db_deep', category: 'tiles', label: "Basin Deep Water", path: './assets/tiles/db_deep.png', sizeHint: '16×16 (or 64×16)' },
  { key: 'tile_db_boardwalk', category: 'tiles', label: "Boardwalk", path: './assets/tiles/db_boardwalk.png', sizeHint: '16×16 (or 64×16)' },
  { key: 'tile_db_camp', category: 'tiles', label: "Reedwatch Ground", path: './assets/tiles/db_camp.png', sizeHint: '16×16 (or 64×16)' },
  { key: 'tile_db_yard', category: 'tiles', label: "Lowmark Decking", path: './assets/tiles/db_yard.png', sizeHint: '16×16 (or 64×16)' },
  { key: 'tile_db_cobble', category: 'tiles', label: "Old Sallow Cobble", path: './assets/tiles/db_cobble.png', sizeHint: '16×16 (or 64×16)' },
  { key: 'tile_db_floodcobble', category: 'tiles', label: "Flooded Street", path: './assets/tiles/db_floodcobble.png', sizeHint: '16×16 (or 64×16)' },
  { key: 'tile_db_ruin', category: 'tiles', label: "Drowned Ruin", path: './assets/tiles/db_ruin.png', sizeHint: '16×16 (or 64×16)' },
  { key: 'tile_db_sluice', category: 'tiles', label: "Accord Sluice-Wall", path: './assets/tiles/db_sluice.png', sizeHint: '16×16 (or 64×16)' },
  { key: 'prop_db_inn', category: 'props', label: "The Dry Plank (inn)", path: './assets/props/db_inn.png', sizeHint: '80×58' },
  { key: 'prop_db_store', category: 'props', label: "Lowmark Stores", path: './assets/props/db_store.png', sizeHint: '60×50' },
  { key: 'prop_db_hall', category: 'props', label: "Warden's Hall", path: './assets/props/db_hall.png', sizeHint: '64×62' },
  { key: 'prop_db_stilt', category: 'props', label: "Stilt House", path: './assets/props/db_stilt.png', sizeHint: '44×48' },
  { key: 'prop_db_stilt_b', category: 'props', label: "Stilt House (b)", path: './assets/props/db_stilt_b.png', sizeHint: '44×48' },
  { key: 'prop_db_reeds', category: 'props', label: "Reed Clump", path: './assets/props/db_reeds.png', sizeHint: '20×22' },
  { key: 'prop_db_reeds_b', category: 'props', label: "Reed Clump (b)", path: './assets/props/db_reeds_b.png', sizeHint: '20×22' },
  { key: 'prop_db_willow', category: 'props', label: "Drowned Willow", path: './assets/props/db_willow.png', sizeHint: '52×60' },
  { key: 'prop_db_willow_b', category: 'props', label: "Drowned Willow (b)", path: './assets/props/db_willow_b.png', sizeHint: '52×60' },
  { key: 'prop_db_boat', category: 'props', label: "Punt", path: './assets/props/db_boat.png', sizeHint: '30×14' },
  { key: 'prop_db_fishrack', category: 'props', label: "Fish Rack", path: './assets/props/db_fishrack.png', sizeHint: '30×24' },
  { key: 'prop_db_stake', category: 'props', label: "Survey Stake", path: './assets/props/db_stake.png', sizeHint: '10×20' },
  { key: 'prop_db_dredge_deepvein', category: 'props', label: "Deepvein Dredge", path: './assets/props/db_dredge_deepvein.png', sizeHint: '84×64' },
  { key: 'prop_db_dredge_meridian', category: 'props', label: "Meridian Dredge", path: './assets/props/db_dredge_meridian.png', sizeHint: '84×64' },
  { key: 'prop_db_dredge_halcyon', category: 'props', label: "Halcyon Dredge", path: './assets/props/db_dredge_halcyon.png', sizeHint: '84×64' },
  { key: 'prop_db_drowned', category: 'props', label: "Drowned House", path: './assets/props/db_drowned.png', sizeHint: '56×46' },
  { key: 'prop_db_drowned_b', category: 'props', label: "Drowned House (b)", path: './assets/props/db_drowned_b.png', sizeHint: '56×46' },
  { key: 'prop_db_drowned_c', category: 'props', label: "Drowned House (c)", path: './assets/props/db_drowned_c.png', sizeHint: '56×46' },
  { key: 'prop_db_belltower', category: 'props', label: "Old Sallow Bell Tower", path: './assets/props/db_belltower.png', sizeHint: '40×112' },
  { key: 'prop_db_townhall', category: 'props', label: "Old Sallow Town Hall", path: './assets/props/db_townhall.png', sizeHint: '120×84' },
  { key: 'prop_db_archive', category: 'props', label: "Sunken Archive Hatch", path: './assets/props/db_archive.png', sizeHint: '40×26' },
  { key: 'prop_db_breach', category: 'props', label: "Sluice-Wall Breach", path: './assets/props/db_breach.png', sizeHint: '72×40' },
  { key: 'prop_db_campfire', category: 'props', label: "Reedwatch Campfire", path: './assets/props/db_campfire.png', sizeHint: '26×18' },
  { key: 'prop_db_tent', category: 'props', label: "Refugee Tent", path: './assets/props/db_tent.png', sizeHint: '36×26' },
  { key: 'prop_db_tent_flag', category: 'props', label: "Refugee Tent (flag)", path: './assets/props/db_tent_flag.png', sizeHint: '36×26' },
  { key: 'prop_db_caravan', category: 'props', label: "Tamar Caravan", path: './assets/props/db_caravan.png', sizeHint: '40×30' },
];
// v0.23.0: every class on every non-Human body (scripts/art/gen_races.py)
RACE_IDS.filter(r => r !== 'human').forEach(r => ['vanguard', 'arcanist', 'mender', 'ranger', 'con'].forEach(c => ASSET_MANIFEST.push({
  key: `sprite_${c}_${r}`, category: 'sprites', label: `${RACE_DEFS[r].name} ${c[0].toUpperCase() + c.slice(1)}`,
  path: `./assets/sprites/${c === 'con' ? 'con_thief' : c}_${r}.png`, sizeHint: ['ranger', 'con'].includes(c) ? '72×24 (idle, walk, attack)' : '48×24' })));

export const AssetManager = {
  images: {}, status: {}, customData: {}, activeTab: 'tiles', pendingUploadKey: null, clearArmed: false,
  init() {
    try { const s = localStorage.getItem(CUSTOM_ASSETS_KEY); if (s) this.customData = JSON.parse(s); } catch (e) {}
    // v0.22.7: the title's art first, so the title screen is ready as early as possible
    ASSET_MANIFEST.filter(i => i.category === 'title').concat(ASSET_MANIFEST.filter(i => i.category !== 'title')).forEach(item => this.loadAsset(item));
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
export function triggerAssetUpload(key) { AssetManager.pendingUploadKey = key; document.getElementById('assetFileInput').click(); }
export function setAssetTab(tab) {
  AssetManager.activeTab = tab;
  ['tiles', 'sprites', 'npcs', 'props', 'title', 'icons'].forEach(t => {
    document.getElementById(`tab_${t}`).className = t === tab ? 'px-3 py-1.5 rounded-lg bg-indigo-600 text-white' : 'px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700';
  });
  renderAssetGrid();
}
export function renderAssetGrid() {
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
export function handleClearAllAssets() {
  const btn = document.getElementById('clearAssetsBtn');
  if (!AssetManager.clearArmed) { AssetManager.clearArmed = true; btn.textContent = 'Click Again to Confirm'; return; }
  AssetManager.clearArmed = false; btn.textContent = 'Clear All Custom Art'; AssetManager.clearAll();
}
