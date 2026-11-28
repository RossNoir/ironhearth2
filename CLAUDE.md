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
- Millward Depot (dungeon) is next (v0.11): tv7_depot ends with Osk clearing a coal chute.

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
