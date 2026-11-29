# CLAUDE.md — Project Ironhearth

Read `docs/HANDOFF.md` first. It is the design source of truth (lore, specs, roadmap). Do not contradict it; if code and doc disagree, ask the user which is right.

## Hard constraints
- Offline-first. No CDNs, no web fonts, no network calls at runtime. Everything ships in the bundle.
- Controls parity for every feature: keyboard, touch (thumbstick + hotbar + interact button), gamepad (Retroid Pocket 3, see HANDOFF section 1).
- Target hardware is a low-power handheld GPU. No `backdrop-filter`, no per-frame DOM rebuilds, no per-frame allocations in hot paths.
- The Retroid's Android WebView can be OLD. Don't use newer Canvas/JS APIs (e.g. `ctx.roundRect` needs Chrome 99+ and crashed the renderer on the RP3). Feature-check or use a manual path. `render()` resets its transform each frame; keep it that way.
- CSS: no `inset-*` shorthand reliance, no `:where/:is`, no `aspect-ratio`; the PostCSS plugin in `postcss.config.js` rewrites Tailwind's `inset` and `:where`. `npm run compat` enforces this (CI runs it). Flexbox `gap` needs Chrome 84+.
- Android: landscape, immersive. Test layout at 1334x750 (RP3) and 844x390 (phone landscape).

## Rules for changes
- HUD: build DOM once, update with the `setTxt/setW/setH/setHidden/setCls` helpers (they skip unchanged values). Never reassign `innerHTML` in `updateHUD`.
- Timed game effects use `state.delayed`, never `setTimeout`.
- Enemies: use `getMapEnemies()` / `getTargetEnemy()` (indexed). `spawnWorldEntities()` must end with `indexEnemies()`.
- Quest changes must call `renderQuestTracker()` (it also invalidates the quest-marker cache).
- New content (quests, mobs, zones) goes in data tables, not scattered logic.
- New Tailwind classes are fine; the build compiles them.
- Anything called from an inline `onclick` must be listed in the `Object.assign(window, …)` block at the bottom of `src/main.js`.
- Save key is `project_ironhearth_v04_save`. If the save shape changes, migrate in `loadGame()`; don't silently break old saves.

## Verify before saying done
`npm run build && npm test`. Then for visual/UX changes, screenshot at both sizes above.
The sandbox cannot build the APK (Android SDK hosts are blocked); the GitHub Action does that.

## Planned structure (not done yet)
Split `src/main.js` into modules: `data/` (classes, maps, quests, assets), `systems/` (combat, quests, ai, save), `render/`, `ui/`. Do it incrementally, one system at a time, with the smoke test green after each step.

## Art pipeline
- Pixel art is authored at 1x and drawn at an exact 2x (tiles 16px -> 32, characters 24px -> 48). Keep that ratio.
- `python3 scripts/art/gen_gatewall.py` regenerates Gatewall art into public/assets (tiles/sprites/npcs/props). Drop-in PNGs override via Bag > Assets.
- Tile PNGs may be variant strips (64x16 = 4 variants); sprites are 2-frame sheets (48x24). Buildings/props use `drawProp()`.
- World style rule: tech tier by zone. Small towns = timber/slate/brass/hand-lit; big cities = more futuristic. Gatewall is tier 1.
- Enemy art: `python3 scripts/art/gen_enemies.py`. Normal 24px, rare 28px, boss 36px (drawn 48/56/72). Bodies take a palette dict so creatures re-theme per zone; extra palette variants are written to public/assets/sprites/variants/ (not yet wired to zones).

## Backlog (art/map)
- TOWN LAYOUT (next map build): rework Gatewall so buildings, road, plazas and lamps form a believable town (not a cross road with buildings floating). Include tavern + forge entrances facing the road, a plaza around the charter stone/shrine, and room for future shops.

## Title / characters / accounts (v0.6.0)
- `src/profile.js`: accounts -> characters -> per-character saves (`ironhearth_save_<acct>_<char>`). All storage goes through it so an online login provider can replace it later. Legacy single save is migrated once into "Player 1".
- `src/title.js`: title screen, creator, roster, account switcher. Gamepad: D-pad/stick move focus, A select, B back. Every focusable control needs `data-nav`.
- `src/recolor.js`: runtime skin/hair/outfit palette-swap for the main character (uses the exact base colours in gen_gatewall.py; change those together).
- Title art: drop `public/assets/title/title_bg.png` and `title_logo.png` (logo on solid magenta #FF00FF, keyed out at runtime). `scripts/art/gen_title.py` makes placeholders.
- `?notitle` URL flag skips the title (used by npm test).
- The main character is `state.character`; starting companions are still the two other classes until tavern recruiting is built.

## v0.7.0 structure (party, gear, town)
- Party = `state.party[0]` is always your main (`id: 'main'`); hirelings follow. `m.id` is UNIQUE, `m.cls` is the class. Never key anything by class (threat, frames, sprites use cls only for art/defs).
- Hirelings: tiers in `TIERS` (fee, % cut, level offset, stat mult). Hired only at `INNS` (inn modal, `innPool()` per inn, refresh every 10 min of play or "Buy a Round"). Dismiss anytime (Party modal). Alts from the same account join free via the inn.
- Hirelings never equip gear: `getMemberStats` gives them virtual kit by level/tier/knack. Only the main equips (and alts/legacy companions keep the gear they had).
- Money: all gold rewards go through `earnGold()` (applies hireling cuts); all drops through `lootDrop()` (cut % chance a hireling claims it, upgrade toast).
- Gear: `makeItem(cls, slot, rarity, level)`; items carry `classes` (null = anyone, rings). Armor types: Vanguard Plate, Arcanist Cloth, Mender Leather. `upgradeDelta()` compares to the main's equipped slot by class-weighted score. Grey junk (`slot: 'junk'`) only sells; selling only `inTown()`.
- XP: `gainXp()` applies `settings.xpRate` (device-wide, Options modal, default 0.5) and returns the scaled amount.
- Town/woods layout: `IH_*` and `WW_*` constants + `mkB()` buildings; `SOLIDS` drives collision (feet point, see `blockedAt`). Put building bottoms on the road they face.
- Gamepad in menus: `padMove/padResolve` (D-pad moves, A clicks, B/Start closes). Select = Hearthstone, R2 = Regroup.
- Art: `python3 scripts/art/gen_town.py` (houses, shops, lodge, mill, cabin, plaza, wall, Hollis).

## Intro screen media (v0.7.1)
- Background: `public/assets/title/title_bg.mp4` (looping, muted, H.264) with `title_bg.png` as poster/fallback. Made from the user's 15.8 MB GIF: `ffmpeg -i bg.gif -an -c:v libx264 -preset veryfast -crf 23 -tune animation -pix_fmt yuv420p -movflags +faststart title_bg.mp4`.
- Logo: `title_logo.png` was pre-keyed from a magenta JPG (alpha + despill, cropped, 1200px wide). The runtime keyer in title.js still handles a raw magenta image if one is dropped in.
- Music: `src/music.js` (crossfading single track, `TRACKS` map, pauses when the app is backgrounded). Title theme at `public/assets/audio/title.mp3`; zone tracks get added to `TRACKS`. Options has a music volume slider; the title has a mute button. Android autoplay is enabled in MainActivity (`setMediaPlaybackRequiresUserGesture(false)`); browsers start music on the first tap/key.

## v0.8.0 progression
- XP: `XP_TABLE` (to Lv 20) + `mobXp(lv)`; quests get XP from `questXp(q)` = 18% of their level's bar (29% for `dungeon: true`), reduced when outlevelled. Every quest needs a `level` in `QUEST_LEVELS`. Target: 1→10 in ~1–1.5 h at 1×, quests ≈ 60% of XP.
- Quests can be turned in to a different NPC (`turnInId`). Objective types: kill, gather, visit (any subzone id), inspect (WORLD_OBJECTS kind), talk (NPC id, fired by `openNpc`).
- `WORLD_OBJECTS`: quest-only interactables (dark waystones, survey stakes, crates, spring, scrip strongboxes). Usable while their quest objective is open; used state in `state.objectsUsed`.
- Abilities: `SKILL_UNLOCK[cls][slot]` levels, learned at trainers (`kind: 'trainer'` NPCs Kova/Ilse) into `state.known[slot] = rank`; ranks at `RANK_LEVELS` (+20% each). Hirelings know everything for their level.
- Talents: `src/talents.js` (3 trees × 7 per class, tiers need 0/4/8/12 points, 1 point per level from Lv 5). Effects are flat keys read with `fx(member, key)`; hirelings auto-fill their `spec` tree. Bump `talentVer` after changing `state.talents`.
- Rested XP: accrues from real time logged out (`savedAt`, `restingAtInn`), doubles kill XP until used.

## v0.9.0 starting zone & music
- `hearthgate` map (Hearthgate Rail Yard, `HG_*` constants) is the tutorial start, linked to Ironhearth's east gate (`ih_to_hg`/`hg_to_ih`). New characters choose it in the creator (default on for an account's first character, off for alts); `meta.tutorial` → `startTutorial()`.
- Tutorial chain `hg1..hg7` (`tutorial: true`, `tip` shown on accept). Objective types added: ability, learn, interrupt, equip, hire. Interrupts now unlock at Lv 2 (taught by Brennick); the old Lv 2 slot moved to Lv 4. First hire is free (`state.freeHire`).
- Tips: `TIPS` + `showTip(key)` (one-time, input-aware: kb/pad/touch via `lastInput`), stored in `settings.tipsSeen`; toggle/reset in Options.
- Gamepad Start now opens the ☰ menu (Bag, Map, Talents… reachable with the D-pad).
- Zone music: `ZONE_MUSIC` (map → track) + `TRACKS` in src/music.js; `playZoneMusic()` on map change. File list in docs/MUSIC.md.

## v0.9.1 sound & spell effects
- SFX: `src/sfx.js` — every sound is a small Web Audio synth recipe in `R` (no files needed). Call `Sfx.play('name')`; per-sound throttle in `GAP`. Real files override recipes: drop `src/sfx/<name>.mp3|ogg|wav` and rebuild (`import.meta.glob`, no runtime 404s). Sound list in docs/SFX.md. Volume = `settings.sfxVol` (Options slider).
- VFX: `burst(x, y, color, n, opts)` (additive glowing particles; `spawnParticles` now wraps it) and `state.fx` shapes via `addFx` / `ring()` — ring, beam, column, slash, line, meteor. `castFx(caster, skillId, target)` runs at the end of `useSkill` and owns each ability's look + sound; `impactFx(pr)` for projectiles (`pr.kind`: fire/arcane/holy/bolt). Casting runes under the player and casting enemies; frost/burn tints on enemies; shield bubbles on party.
- Meteor now falls for 0.5 s before it lands (damage is in the fx's `onHit`).
- Level-up: `levelBeam(member, small)` — big golden pillar for you, small one for hirelings, rezzes, trainer ranks and hearth arrival.
- Screen shake: only on YOUR crits (`shake()`), off switch `settings.shake`. `settings.effects = 'reduced'` cuts particles ~60% and caps at 160 (Options).
- Old WebView: effects only use `globalCompositeOperation = 'lighter'`, gradients, arc/ellipse — no ctx.filter.

## v0.10.0 Dev Mode & Thornmere Vale
- Dev Mode (`settings.dev`, device-wide): toggle in Options, ` key, or Select+Start. While on: orange DEV strip (left edge) with one-tap Noclip/Ghost; panel = `devModal` (`renderDevModal`). `devOn(k)` gates: ghost (no aggro, no damage, enemies evade), god (no damage, full res, no cooldowns), noclip (player ignores SOLIDS in `moveEntity`), speed, overlay (`drawDevOverlay` world pass + `drawDevReadout` screen pass). Actions: `devUnstuck` (nearest open ground via `devFindOpen`), `devZoneStart`/`devSafePoint` (+`DEV_SAFE`), `devTeleport`/`devTpSub`, `devSetLevel` (sets known skills to max rank for the level, resets talents if over), quest tools incl. `devSkipTo` (marks earlier QUEST_ORDER entries done, no rewards). Keys: C noclip, Shift+` panel; pad: R3 noclip, L3 panel. Select alone = Hearthstone on release.
- Thornmere Vale: map `thornmere` (120×84), constants `TV_*` (roads, river + `TV_BRIDGES`, fields, Seep, yard, pylons, buildings), drawn by `renderThornmere()`. River is solid except the two bridges. Hub = Thornmere Crossing (inn `INNS.thornmere`, store in `VENDORS`, `TV_HEARTH` heals like the Woods campfire and counts as town, wayshrine `state.wayshrines.thornmere`).
- Entry: Woods south road now runs to the rockslide (`WW_SLIDE`); portal `ww_to_tv` has `locked()` until `slideClear()` (tv1_slide boulders shifted). Portals can now carry `locked/lockedLabel/lockedMsg`.
- 17 quests `tv*` (Reeve story, Pell farms, Sesh-Ri assay/recharge secret, Osk yard, notice-post bounties); new inspect kinds rubble, meter, crop, manifest, sluice, cellcrate, pylon, drum, relay, gate. Route check (all quests + ~0.6 incidental kills per required kill): Lv 7.3 → 12.0.
- Enemies: `e.special` = interruptible cast for normal mobs (Wardens: Arc Lash, Plaugist: Blight Spit); rares take `castName`/`castType` (Mother Silt volley "Fallow Surge", Sorrel "Grid Discharge"); both named rares have 2× rare HP. `valeGear(slot, rarity, names)` makes class-scaled quest gear.
- Art: `python3 scripts/art/gen_thornmere.py --preview`.
- Fixed: repeatable quests paid half XP on their first turn-in (XP is now computed before marking complete).

## v0.10.1 calmer world, less on-screen noise
- Hearthgate Yard Rats are neutral.
- Respawns: an enemy whose timer is up waits while any party member is within `RESPAWN_CLEAR` (10 tiles) of its spawn, then comes back with `e.calm = RESPAWN_CALM` (6 s) during which hostiles don't proximity-aggro.
- Messages: no toast on map change (portal/wayshrine/hearth; zone banner covers it). Quest events show once: progress = tracker + sound only; completion and turn-in = one toast each (no floating "QUEST COMPLETE"/"TURNED IN" text).
- Interaction: the bottom `interactBtn` is gone. The only hint is the canvas pill over the target, shown only in range; tapping the pill (or the target) calls `triggerInteract()`. Quest-object ✦ markers stay visible from a distance on purpose.

## v0.11.0 hire balance & the Kaldera world map
- Inns: `INNS[id].band` = local talent range (hires never exceed its top, or your level) and `mix` = Green/Seasoned/Veteran/Elite odds. Canteen 1–4, Ranger's Rest 1–7, Millrace 6–12, Banked Ember (capital) 1–20 with the best odds. Pools regenerate when `pool.v !== 2`.
- Hire strength: no level bonus above you (`TIERS.lvOff` 0 except Green -1); built-in kit = `hireKit(cls, lv)` (average uncommon set one level below, class-true) × `TIERS.mult` × `HIRE_POW`/`HIRE_HP`. Measured vs a quest-geared hero (tools: balance harness): Green ≈0.7×, Seasoned ≈0.85×, Veteran ≈0.95×, Elite ≈1.0–1.1× damage. Hires level with you but never past you.
- Companion AI: `openDelay` staggers each hire's abilities at the start of a fight (auto-attacks only until it expires; menders still heal emergencies). Movement/auto-attack split into `companionMove`.
- Rares & bosses: +50% max HP per extra living party member while in combat (`e._scaled`), undone when combat ends or on respawn.
- World map: map window has tabs 🧭 Zone / 🌍 Kaldera (`setMapTab`). Image `public/assets/ui/world_map.jpg` (1600×893, from Ross's painting). Zones in `WORLD_ZONES` (ellipses in the original 2576×1438 painting's pixels; `maps` links built zones to game maps). Explored = any linked map in `state.visited` (saved; inferred from completed quests for older saves). Unexplored/unbuilt zones are drawn darker; explored ones are revealed with a feathered mask (`buildWorldComposite`). Pin = current zone; `!N` badges = active quests whose giver/turn-in or objects are there. Pan (drag), pinch/wheel/± zoom. Pad: d-pad hops zone centres (`worldHop`), A travel, X/Y zoom, L1/R1 tabs; keyboard arrows/Enter/±.
- Wayshrine rule now enforced: `fastTravelWayshrine` only works when the map was opened from a wayshrine (`mapFromShrine`) or in Dev Mode. Opening at a shrine shows the Kaldera tab with Travel buttons.

## v0.11.1 HUD & Bag layout
- Bottom: one centre console `#actionConsole` flush to the screen edge (stance, potion, Home, `#hotbar`, TGT), XP bar `#consoleXp` is its bottom edge; cast bar floats above it.
- Top right: minimap `#minimapWrap` in the corner (tap = map window); zone/gold pill + buttons sit to its left; quest tracker under it. The separate Map button is gone (compact-mode menu keeps its Map tile).
- Zone banner `#subzoneBanner`: bold name with the description centred underneath; its `top` follows the target frame every HUD update.
- Bag = paper doll `#bagDoll` | icon grid `#bagList` (upgrades first) | details `#bagDetail`. `state.bagSel` = item uid or `eq:<slot>`; `bagSelect()` picks, picking the same usable item again equips. Defaults to the top upgrade. CSS: `.bag-layout`, `.bag-tile`, `.doll*` in style.css.

## v0.11.2 Auto Attack & breaking combat
- The old Engage/Regroup button is now Auto Attack On/Off (`state.autoAttack`, saved, default On; R / R2 / tap; `setAutoAttack`, `renderAutoBtn`).
- Your auto-swings need Auto Attack on AND a target that is already in combat (hostile, non-dummy) or that you've hit with an offensive ability (`state.engagedId`). Targeting a neutral mob or a dummy no longer starts a fight. Changing target clears `engagedId`.
- `breakCombat()`: tap-and-hold TGT (`TGT_HOLD` 450 ms), hold R1, or Esc with no window open. Drops target + engaged flag, cancels your cast, sets `state.stance = 'REGROUP'` so hires follow you; they still defend if anyone in the party was hit in the last 1.5 s (`m.hurtAt`). Any offensive ability or swing sets stance back to ENGAGE. Tap TGT / Tab / tap R1 = next target as before.

## v0.11.3 HUD corners
- Top right: `#hudRail` (🎒 Bag with `bagBadge`, ☰ Menu with `menuDot` = unspent talent points) beside `#hudCol` (minimap 196×130, `#locPill` zone + currencies on two lines, gamepad pill, quest tracker). Everything else lives in the ☰ menu (`#menuModal` > `#menuPanel`, a dropdown positioned beside the rail; still a modal so Start/d-pad/B work; tapping outside closes it).
- Quest tracker: tapping a quest calls `openQuestLog(qId)` (log opens with that quest first, outlined, scrolled into view); the 📜 header opens the log. The log now shows each quest's "where to go" hint.
- Target frame `#targetFrameWrap` sits right of your party frame, same width (CSS handles normal/sm/compact), with `→ Name` aggro tag and HP; an interruptible cast adds a bar inside. The zone banner no longer moves for it.

## v0.12.0 Millward Depot (dungeon, Lv 10–12 · Hard 14–16)
- Map `millward` (120×52 tiles). Layout lives in `MD` (rooms, corridors `halls`, boss `doors`, prop spots). Everything outside `MD.walk` is solid (`mdBlocked` in `blockedAt`); a boss's doorways bar shut while it is in combat (`mdDoorShut`). Enemies in the depot don't cut through walls when chasing (`mdWalkable`). Art: `scripts/art/gen_millward.py`.
- Entry: Osk's coal chute portal `tv_to_md` on the depot's west wall (locked until `tv7_depot` is done; warns once if you have fewer than 2 hires). Exit `md_to_tv`. Osk waits inside (`osk_depot`).
- Quests: `tv8_chute` (Osk → Osk inside), `tv9_nine` (kill oldnine/ivet/prest → Reeve), `tvd_crew` (3 cages in the Storage Bay), `tvd_cells` (Sesh-Ri: 4 rack cells in the Charging Hall).
- Run state `state.depot` (saved): `mode` normal/hard, `dead` (ids killed since last reset; they never respawn on their own), `chest`, `clears`, `pity`, `hardOpen` (after first Normal clear). `spawnDepot()` rebuilds the depot's enemies from `MD_SPAWNS`/`MD_BOSSES` (Hard = +4 levels, bosses ×1.3 HP ×1.22 dmg, trash ×1.15/×1.12).
- Dungeon Console (`#depotModal`, `renderDepotModal`): pick Normal/Hard only while fresh (nothing killed since reset); Reset Dungeon needs a second tap to confirm and is blocked mid-fight. Dev Mode has a Millward section (reset, force mode, unlock hard, heal/kill target, room teleports).
- Wipe rule: `partyWipe` in the depot → back at the chute, `mdStandDown()` resets live fights (bosses full HP, adds removed); cleared trash stays dead. Leaving the map mid-fight does the same.
- Telegraphs: `tgPush({shape:'circle'|'cone'|'line', …, duration, damage, owner})`, drawn by `drawTelegraph`, resolved by `resolveTelegraph` (hit test `tgHits`). Hires step out after a 0.2–0.5 s beat (`dodgeVec`/`dodgeMove`) and keep healing while they move. Hires notice enemy casts after 0.4–1 s (bosses up to ~1.8 s) via `canKick`. Companions pushing into a wall corner for 1.2 s catch up to you (`cMove`).
- Bosses (`BOSS_AI[e.script]`, return true while busy): Old Nine (Steam Vent cone, Ram line charge; <50% vents faster, Hard vents both ways), Ivet (Overcharge 3 s interruptible party hit, Arc Field circles under everyone; <40% calls Cell Tech adds), Prest (phases 60%/30%: Grid Discharge interruptible; ph2+ rupture circles and Ruptured Draw-Cell adds that crawl to him and heal 6%/8% if they arrive; ph3 faster). Enemy casts can carry `onDone`. New trash: Hollowforged Stoker (Coal Toss circle, teaches red ground via the `telegraph` tip), Cell Tech (Mend Cell, interruptible).
- Loot (`MD_DROP`): Old Nine/Ivet 50% (Hard 65%) one blue; Prest always gold + tokens + 2 Charged Draw-Cells, 70% (Hard 80%) gear, of which 12% (Hard 15%) is the class's named purple weapon (`MD_PURPLE`) + 4% per clear without it (reset when it drops). Item level 11–12 / 15–16. Strongbox in the Storage Bay once per reset.
- Tuning (probe `_depot.mjs`, party of 3 veterans, rare/uncommon gear): Normal Lv 11 ≈ 50 s / 50 s / 80–95 s, party dips to 30–55%; Hard Lv 15 ≈ 50 s / 55 s / 80–105 s, dips to 20–45%.
- World map: Thornmere zone owns `millward`; zones with a `dungeon` get a ⚙ marker and a card chip. Music slot `dungeon_millward` (falls back to the Thornmere song until the file exists). New SFX: telegraph, steam, zap, boss_phase.

## v0.12.1 Fixes from Ross's first test pass
- Respawns: a dying enemy drops its burn/slow/stun and threat (and again on respawn). Before, a leftover burn tick on a respawned mob called `dealDamage`, which put it straight back into combat with you from anywhere on the map.
- Intro: tutorial quest XP is 25% (Lv 1 quests) / 13% (Lv 2) of the level bar, so Hearthgate ends at Lv 2 and about halfway (was Lv 3+). Yard rats 75 HP / 7 dmg, Saboteur 460 HP / 12 dmg, Blasting Charge every 5.5 s (fight lasts 8–15 s, 1–2 casts).
- Selling only at a vendor (`atVendor()`: within ~2 tiles of the Quartermaster or Crossing Store door). Salvage works anywhere.
- Small screens: the RP3's browser gives the game about 889×500 CSS px, not 1334×750 — test there. Bag columns 232 | 1fr | 196 under 960 px wide (smaller doll slots); world map box sized to the screen height (`#worldBox`), zone map canvas too; Dungeon Console's reset sits in a footer (`#depotFoot`) that never scrolls away. The ☰ menu's version line shows the real screen size and pixel ratio.

## v0.13.0 Professions (foundation) + harder combat
- One profession per character (`state.prof {id, skill, tier}`), learned at its trainer in Ironhearth: Herbalism → Apothecary (Apothecary Mira, `prof: 'herbalism'` on her NPC), Mining → Smithing (Forgemaster Dunn, Forge Row), Essence → Hearthwright (Shrinekeeper Ansel, Shrine Square). Switching needs a second tap and starts the new one at skill 1 (the old one is gone). Art: `scripts/art/gen_professions.py`.
- Skill 1–100 in `PROF_TIERS` (Novice 25 / Journeyman 50 / Expert 75 / Artisan 100), each trained at your trainer at character Lv 1/6/10/14 (0/40/120/300g). Skill-ups (`profSkillUp`): within 10 of the requirement always, 10–19 → 60%, 20–34 → 30%, beyond → none. ~37 gathers on skill-1 nodes to reach 25.
- Materials live in `state.mats` (`MATS`: 4 per profession, each with a skill). Nodes carry `mat` (`NODE_MAT` by name); `nodeAccess(n)` → 'yes' (your profession and skill), 'low' (yours, skill too low: drawn dim, a 🔒 pill), 'quest' (an active quest needs that node type: anyone may gather, no material), or null (hidden, not drawn, not on the minimap). New nodes: more copper, Cinder Tin (Cinder Run), Blightcap (Thornmere blight), Deepvein Silver (Slagborn, depot), Ember Motes (Ironhearth shrine square, Ranger's Rest), Waystone Glow (lit Lamplight Road waystones), Vale Motes (Thornmere hearth/lamps), Hearthglass Shards (Extraction Chamber). Old saves' herb/ore/honey become hearthbloom/copper/honeycomb.
- Crafting only next to your trainer (`nearTrainer`, ~4 tiles), from ☰ → Profession or by talking to the trainer (`#profModal`, `renderProfModal`). `RECIPES` (6 per profession): consumables (Healing/Greater Draught add potions; Elixirs of Might/Fortitude/Warding and Hearth Ward are bag items with `slot: 'use'`, used from the bag; Field Kits are a counter, `state.kits`, auto-used once per fight when someone falls), crafted rings/weapons (Iron-bound weapon asks which class), and gear upgrades: one temper (`it.temper` 1–2, +8% item stats each, `itemStats`) and one enchant (`it.ench`, `ENCHANTS`: Ember/Hearthfire weapon Power, Warmth armor Health, Waystride boots speed, Kindling ring crit) per piece. Elixir (one at a time) and ward timers (`state.elixir`, `state.ward`) run on play time and affect only you.
- Essence players also get motes/shards from salvaging gear, and can salvage Prest's Charged Draw-Cells (`essenceFromSalvage`).
- Hearth Chest: account-wide (`localStorage ironhearth_chest_<account>`), opened from any inn (🧰 in the inn window). Items (60 max), materials, potions and field kits move between your characters.
- Combat: everything you and your hires deal is ×0.8 (`PARTY_DMG` in `dealDamage`). Millward fights are ~20–25% longer (Normal Lv 11: ~55–66 s / 59–63 s / 99–108 s; Hard Lv 15: 66 / 71 / 114 s; no wipes with rare/uncommon gear). Early world mobs still die in 1–4 s to a full opener.
- Dev Mode has a Profession section (set profession, +skill, +mats, go to trainer, open the chest).

## v0.13.1 World scale
- Buildings are drawn 20% bigger (`BSCALE` in `mkB`), grown around their old centre so doors, vendors and inn entrances keep their coordinates; collision follows. Ironhearth's Ember Street: house_1 moved to 3.6, house_0 to 18.2 to stop overlaps.
- Hearthgate's train is 450×90 (exactly 3× its art), same track.
- Trees (`TREE_SETS`: Whispering Woods, Thornmere, Ironhearth gardens) get a sprite and a scale (small 2.1–2.9×, large 2.4–3.5×, about 1.2–2.3 characters tall). `settleTrees()` (end of `spawnWorldEntities`) drops trees within ~2 tiles of nodes, quest objects, NPCs, portals, doors, shrines and hearths (and ~1 tile of enemy spawns), then adds solid trunks to `SOLIDS` (`tree: true`; Dev overlay outlines them green). Trees are drawn in the depth-sorted pass (`drawTree`), so walking north of one puts you behind its leaves; the canopy fades to 45% while a party member is behind it.
- Probe `_scale.mjs`: no building overlaps, no NPC/door/node/object/portal/spawn inside a solid; a party walking 40 tiles through the woods never needed a catch-up teleport.

## v0.14.0 Anvil Reaches (Lv 12–17)
- New zone `anvil_reaches` (120×90). Entry: the **North Gate** at the top of Ironhearth's alley (`IH_NORTH` road, gap in the north wall, portal `ih_to_ar`), locked until `tv9_nine` is turned in (`northGateOpen()`); `ar_to_ih` at the zone's south edge.
- Layout (`AR_*` constants, tile coords): the Ore Road runs south→north (`AR_ROADS[0]`); **Brasshollow** hub south-west (`BH_SQUARE`, inn *The Paid-Up Pick* = `INNS.brasshollow`, vendor *Brasshollow Provisions*, `BH_WAYSHRINE` = `state.wayshrines.brasshollow`, `BH_HEARTH` heals, graveyard on wipe); **Station Nine** centre; **Slag Terraces** west; **Scrapfield** east; **Greyspine Foothills** + the sealed **Shaft Nine** head north. Two cliff bands (`AR_CLIFFS`, solid, with cuts where roads climb). Pines are a `TREE_SETS` entry (`t.pine`, snowy ones near the top). Subzone ids `ar_brass/ar_shaft/ar_station/ar_slag/ar_scrap/ar_foothills/ar_road`.
- Enemies (all ×`AR_TOUGH` = 3.2 HP, 1.45 damage; rares an extra ×1.75 on top of their double health): Crag Ram (neutral), Foremen's Guard (Pick Swing), Deepvein Tallyman (Debt Lash, interruptible), Hollowforged Smelter (pours slag where someone stands: red-ground telegraph), Slag Hound, Firstforged Husk (+25% HP), Greyspine Stalker (`stalkerPounce`: leaps on the party member furthest away, new tip `pounce`), Shaft Nine Sentries. Rares: Tallymaster Crane, the Scrapheap King, Old Whitemane (pounces too). Normal mobs with a special get their first one 2.5–4.5 s into a fight (`e.firstSpecial`). On this map, enemies respect solids (cliffs/buildings) while chasing.
- Quests (19, `ar*`): Reeve → Hild (story) · Mott (Station Nine: notices, tally desks, the Halcyon contract → Sesh-Ri, the night-shift escape, Crane) · Brin (terraces) · Slagg (the Firstforged who held Shaft Nine's door: memory cores, the Scrapheap King, the sealing) · the Brasshollow Notice Stone (rams, infirmary herbs, Whitemane, repeatable Guard/Hound warrants). Ends at the cage lift on the Shaft Nine head (dungeon is v0.15). Quests alone take Lv 12 → 16; kills cover the rest.
- Professions: every profession now has a trainer in **Thornmere Crossing** (Abra, Tobin, Iselle) and **Brasshollow** (Venn, Durra, Maelis) as well as Ironhearth (`PROFS[x].trainers`; `trainerNpc()` returns the nearest, `nearTrainer()` uses it; craft/learn/train next to any of them). New Artisan materials: Crag Sage (herb 85), Slagsteel Seam (mining 85, Slag Terraces), Forge Mote (essence 85, by the smelters; epic salvage at 85+ gives one too). Artisan recipes: Elixir of the Crag (+8% Power & Health), Highland Draught (+3 potions), Slagsteel Weapon (rare ilvl 15, `FORGED.slagsteel`), Temper III (+24%), Enchant Armor: Forgeheart (+14% Health), Greater Hearth Ward (−15% damage taken).
- Music: `zone_anvil_reaches.mp3` slot, falls back to Ironhearth's song (`FALLBACK` in music.js); `zone_thornmere` also accepts the alternate filename `zone_thornmere_vale.mp3`.
- Art: `scripts/art/gen_anvil.py` (tiles rock/scree/snow/slag/haulroad/cliff/scrap/bh_flag; Brasshollow + Station Nine buildings; headframes, smelter, carts, heaps, pines, boulder, lift, desk, notice post, anvil; 7 enemies + sentry; 3 rares; Hild, Brin, Ketta, Mott, Slagg, debt-miner and the 6 new trainers).
- Probes: `_anvil.mjs` (layout: nothing inside solids, no hostiles near town NPCs, trainers spaced; screenshots at 889×500; quest wiring), `_anvilfight.mjs` (pairs of normals ~6–10 s with a party of 3, rares ~45–65 s with 5), `_arwalk.mjs` (gate → Brasshollow → terraces → foothills → shaft head with no blocks), `_archain.mjs` (the full chain accepts and turns in).


## v0.15.0 Wayfarers (bot adventurers)
- Other adventurers roam the open maps (`WF_ZONES`: Hearthgate 1, Ironhearth 2 (town: they just stroll), Woods 3, Thornmere 3, Anvil Reaches 3). Never in instances (Slagborn Hollow, Millward, future dungeons) unless they're in your party. They live in `state.wf[map]` (not saved; rebuilt when you enter a map) and are only simulated on the map you're on (`updateWayfarers`).
- A world wayfarer cycles rest → hunt → fight → rest: it picks a normal mob near its level (not one within ~6 tiles of you, not one already fighting), tags it (`e.wfTag`) and fights it with simple %-of-health hits. A tagged mob fights only that wayfarer (branch at the top of `updateEnemy`), is skipped by Tab-targeting, and if it dies (to them or to you) it gives you no XP, gold, loot or quest credit ("Tagged by …"). They rest at the hub every few kills, move on after 6–14 minutes, and new ones arrive.
- Invite: walk up (prompt `[E / A] Invite: Name (Lv N Class)`; the nearer of a wayfarer and an NPC wins the prompt) or tap them. They join if within 4 levels of you (else a polite no). In the party they are hire-AI members with tier `wayfarer` (`TIERS.wayfarer`: no fee, `share` 0.28 = an Elite hire's cut, power ×0.95), several allowed up to the party cap. They follow you anywhere, dungeons included.
- They leave after 20–40 minutes of play (`m.wfUntil`) or after a second party wipe (`m.wfWipes`), only when out of combat and never inside an instance; dismissing one sends them back to wandering (`wayfarerLeave`). Saved with the party (`wfUntil`, `wfWipes`).
- Cut cap: the whole party can take at most `CUT_CAP` = 60% of gold and loot (you always keep 40%); `earnGold` scales cuts down and `lootDrop` caps the claim chance. Applies to hires too.
- Chat bubbles (`wfSay`, `drawSayBubble`): join / decline / busy / goodbye / arrive lines only; personalities come later. Teal dots on the minimap; "Wayfarer · Lv N" under their feet.
- Dev Mode › Wayfarers: Spawn Here, Spawn in Party, Time Up.
- Probes: `_wf.mjs` (roaming on every open map, no rewards from their kills, invite/decline, 28% cut, 40% floor, save, leaving rules, ~1 ms per frame), `_depotwf.mjs` (Millward cleared with two wayfarers: no wipes, boss times like Veteran hires).

## v0.15.1 Auto-attack fix + melee swings
- Auto-attack: with Auto ON, the controlled character now swings/shoots at any target you selected (tap or Tab) once in range, neutral or not yet aggroed (before, it only swung at mobs already fighting you or ones you'd opened on with a skill). A mob a Wayfarer has tagged is skipped unless you opened on it.
- Melee swings (`startSwing`, `swingP`, `lunge`, `drawSlash`): Vanguard auto-attacks and melee skills (player, hires, Wayfarers) do a short lunge and a white slash arc toward the target, drawn on top of canopies. Enemies lunge too and leave three strike lines on whoever they hit (`hitFlash`, `drawHitFx`).
- Sprite strips may now have a 3rd square frame = attack pose; `drawSpriteOrFallback(..., attacking)` shows it during a swing (party members). 1- and 2-frame strips work as before.

## v0.16.0 Underground (shared dungeons, Slagborn rebuild, Grimfang's Den)
- Shared dungeon system: every walled-in map has a layout in `LAYOUTS` (`millward: MD`, `slagborn_hollow: SH`, `grimfang_den: GD`): `rooms` + `halls` (`walk`) minus `blocks`, plus boss `doors`. `dgWalkable(map, x, y)` / `dgBlocked` (doors via `mdDoorShut`) back `blockedAt`. Old `mdWalkable` / `mdBlocked` / `mdStandDown` / `spawnDepot` / `mdBossLoot` are thin wrappers.
- `DUNGEON_DEFS[map]` describes a dungeon (name, layout, id prefix, trash `spawns`, `bosses` `[kind, name, lv, x, y, hpk, id, script]`, Hard level bump `up`, final boss, item levels, named purples, chest rewards, messages, `tune(e, kind)`). State per dungeon in `dgState(map)` (Millward stays in `state.depot`; others in `state.dungeons[map]`, saved). `spawnDungeon(map)`, `dgBossLoot`, `dgOpenChest(map)`, `depotSetMode/depotReset(…, map)` and the Dungeon Console modal (`#depotTitle`) work for any dungeon. Hard unlocks after a Normal clear; old saves with `varekDefeated` get Slagborn Hard open.
- Slagborn Hollow (84×40, Lv 6–8 · Hard 10–12): adit (entry, Dungeon Console) → long run → cache (side room, pay chest) → slag-channel crossing (two bridges) → Shift-Boss Krell's chamber (door bars) → Foreman Varek. 14 trash (rats, Shaftguards with Slag Swing, Slagdiggers). Mine tiles/props (timbers, lamps with glow, rubble, carts). Varek keeps his Earthshatter + Blight Volley; boss hpk Krell 2.7, Varek 3.6.
- Shift-Boss Krell (`BOSS_AI.krell`): every 9 s (7 s Hard) rubble circles drop on each party member (r 56, ×1.7 dmg); below 50% he calls 2 diggers (3 on Hard).
- Grimfang's Den (60×40 cave, Lv 4–5): entered from a cave mouth in the Whispering Woods (`WW_DEN_MOUTH`, rock `WW_DEN_ROCK` is solid). Mouth → pack room → spring (q_trail object) → trapper's nook (cache, `denStash()`, `state.denStash`, restocks when Grimfang dies) → lair with Grimfang (51, 28.6). Not an instance: wolves respawn 120 s, Grimfang 240 s. Music `zone_woods`.
- Enemies on walled maps sidestep along walls when blocked (`e._side`), so they don't freeze at slag channels or corners.
- Art: `scripts/art/gen_underground.py` (mine/cave tiles, props, `cavemouth`, `paychest(_open)`, `slagdigger`, `krell`).
- Probes: `_under.mjs` (blocked/reachability flood-fill + screenshots), `_sh.mjs` (Slagborn autopilot with BFS pathing; `COMPS`, `MODE`, `LV`), `_den.mjs` (walk the den, cache, Grimfang, climb out). Results: Normal Lv 7 Krell ~40–56 s, Varek ~58–97 s; Hard Lv 11 Krell ~51–55 s, Varek ~72–76 s, no wipes; Grimfang 8–13 s at Lv 5.

## v0.16.1 Inn interiors, abandon quests, whole-number XP
- Inn interiors: every inn's door now leads into one shared common room, map `inn` (26×16, layout `INN_L` in `LAYOUTS`: room, blocks for the bar/hearth/stairs/tables, `entry`, `exit`). `state.currentInn` says which inn you're in (saved as `currentInn`); `curInn()`, `outerMapId()` (the town outside, used for music, world map zone, title-screen location). The map's name/subtitle/subzone are getters. Barkeep = `inn.barkeep || inn.keeper` (Hesk and Ilse stand outside their inns, so Pell and Corin tend those bars). Interacts: `inn` (door, enters via `enterInn`), `keeper` (opens the hire window, binds the hearthstone), `innexit` (`leaveInn`, back outside the door). A door beats a passing wayfarer for the prompt unless you're closer to the wayfarer. The hearthstone lands you inside your bound inn; a wipe still revives you outside. Inside counts as town (full rested rate). Furniture and patrons are y-sorted through `drawList` entries `t: 5` (`innDrawables`). Art: `scripts/art/gen_inn.py`.
- Small maps sit centred: `camAxis(p, size, view)` replaces the camera clamps.
- Abandon: each active quest in the Quest Log has an Abandon button (first tap arms it for 3 s, second tap drops it). `abandonQuest(qId)` removes it and resets its world objects (waystones included), so the giver offers it fresh.
- XP is always whole: the rested pool is rounded when it's topped up at load, the rested bonus is floored, and old saves round `xp`, `rested` and hire `xp` on load.
- Fix: enemies on walled maps move with `dgBlocked` (doors included), so a boss can no longer follow someone out of its room through its own bars and evade-reset (seen with Varek when the tank was outside at the pull).
- Probes: `_inn.mjs` (every inn: door, barkeep, hire window, room blocking, exit, hire inside, hearthstone in, save/load inside, screenshots), `_abandon.mjs` (arm/timeout/abandon, waystones reset, re-accept, fractional rested save stays whole). `_sh.mjs`/`_den.mjs` autopilots start pathing from any open neighbouring tile and log boss resets.

## v0.17.0 Ranger & Con
- Two new classes in `CLASS_DEFS` (`ALL_CLASSES` lists all five; loot, inns and wayfarers roll from it). New resources refill all the time (`def.regen`, double out of combat): Ranger **Focus** 10/s, Con **Nerve** 14/s. `SKILL_UNLOCK` ranger `[1,4,1,6,2,8]`, con `[1,1,2,6,2,8]` (Throat Jab at Lv 2 so a Con can do the Hearthgate interrupt step). Slot 5 (index 4) is every class's interrupt.
- **Ranger** (range 230, `melee: 74`): `autoHit()` shoots arrows (projectile kind `arrow`) beyond 74px and swings the short sword inside it (sprite frame 3 = attack pose). Skills: Aimed Shot, Twin Slash (melee), Sic 'Em, Fall Back (leap 120px away + slow), Pinning Shot (interrupt), Volley (3 waves, `arrowdrop` fx).
- **Pets** (`PET_DEFS` hound/hawk/lynx, `m.pet`, not a party slot): every Ranger in the party has one (`updatePets`). Fights the owner's target, attacks scale off the owner's Power, can be the enemy's target (`getTopThreatMember` includes pets; `damagePartyMember` hands pets to `petTakeHit`). Down → back 4s after combat at 50%. Hound: tanky, high threat (a hired tank won't taunt off it). Hawk: flies, screeches casters quiet. Lynx: most damage. Swap at Warden Ilse (kennels section of her trainer window, `choosePet`). Saved as `petKind` (you) and per hire. Pet bar under its owner in the party frames.
- **Con** (melee): Shiv (+35% when the target is busy with someone else), Shadow (stealth, out of combat), Ambush (from Shadow only for you; a hired Con opens with it once per foe), Smoke Bomb (zeroes your threat, 3s hidden; if nothing is fighting when it clears you stay hidden), Throat Jab (interrupt), Thousand Cuts (AoE flurry).
- **Stealth** (`state.stealth = { combat, t }`, you only): you're noticed only within 38px (52 for bosses), move at 80%, no auto-attacks, Shadow button glows. Broken by attacking, taking damage, being noticed, changing maps. Hires hold where they stood (`m.hold`, "⏸ holding"), catch up if you're 15+ tiles away, and drop the hold when a fight starts.
- **Pick Pocket** (`PICKABLE` humanoid kinds, `pickPocket`): hidden Con next to a humanoid that isn't fighting gets the prompt. Gold ≈ (6 + 3·lv) ±25% (rare ×3, boss ×6), 25% chance of a sellable trinket, 12% chance to be caught (fight starts). Once per enemy until it respawns (`e.picked`). Lifted gold isn't shared with hires; total in `state.stolen`.
- Talents (talents.js): Ranger Beastmaster / Marksman / Skirmisher, Con Shadow / Knife-work / Grift. New fx keys: `petHpPct petDmgPct petDmgTaken petThreatPct bestialWrath farDmgPct trickShot dodgePct twinAuto stealthSpeed ambushCrit vanish poisonPct pickGoldPct pickSafe lightFingers`.
- Gear: bows (Bow/Longbow/Recurve) and knives (Daggers/Knives/Stilettos), Leather armour. Quest rewards without a name for the new classes get one from the Vanguard name (`gearName`: "Lamplighter Sabatons" → "Lamplighter Striders"). Named purples, Ironbound/Slagsteel crafts have Ranger/Con versions.
- New trainer **Vess** (Con flavour, teaches everyone) in the alley behind the Ironhearth Quartermaster. Hire tuning `HIRE_POW` ranger 0.75 (its pet adds the rest), con 0.88. `state.dmgLog` (when a probe sets it) tallies damage by member for balance runs.
- Title screen shows five classes (3 + 2 rows); class sprites with 3 frames are read as square frames everywhere. Recolor bases for Ranger (cloak `#3f6b3a`) and Con (scarf `#6b3fa0`). New synth sounds: bow, bark, stealth, unstealth, smoke, pickpocket. Art: `scripts/art/gen_classes.py` (the Con sprite is `con_thief.png`: `con.png` is a reserved file name on Windows).
- Balance (autopilot, full clears): as leader, Ranger+pet and Con land within ~5% of the Arcanist (Slagborn Lv 7 and Hard Lv 11, Millward Lv 11); as hires within ~6% of an Arcanist hire. All five classes clear Grimfang's Den solo at Lv 5.
- Probes: `_classes.mjs` (pet, auto bow/sword, every skill, pet down/back/swap, stealth radius, hires holding, pick pocket, Ambush gate, Smoke Bomb, save/load). `_sh.mjs`, `_depot.mjs`, `_den.mjs` know Ranger/Con rotations and log damage per member.
