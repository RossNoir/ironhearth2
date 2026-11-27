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
