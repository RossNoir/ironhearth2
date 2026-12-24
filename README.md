![Ironhearth: The Offline MMO](docs/screenshots/title.png)

# Ironhearth: The Offline MMO

**A classic MMO you can play with no internet, no subscription and no other people.**

Ironhearth is a 2D pixel-art RPG for Android phones and gaming handhelds. It has the things that make old-school MMOs great: a tank, a healer and damage dealers, threat and interrupts, talent trees, dungeon bosses and a big world to level through. The difference is that it all runs on your device. You hire your party at the inn, or team up with wayfarers you meet on the road, and the game plays them for you.

![A party of four at the Old Hollow Tree in the Whispering Woods](docs/screenshots/whispering-woods.png)

## The world

Thirty-one years ago, magic became an industry.

It used to be a craft called **Hearthcraft**, learned slowly and drawn straight from the world. Now it comes refined in **crystal cells** that light the lamps, run the lifts and drive the golems. Three cartels control the supply. People who once worked magic by hand rent it back from them, and whole trades have been replaced by machines.

Spent cells have to go somewhere. Where they're dumped, the land sickens. People call it **the Fallow**.

You start in the rail yard at Hearthgate, on the edge of the free city of **Ironhearth**, in the west of a continent called **Kaldera**. Something is wrong with the waystones on the road out of town, and someone is making money from it.

![The world map of Kaldera](public/assets/ui/world_map.jpg)

## What's in the game

- **Five classes**, each with three talent trees: Vanguard (tank), Mender (healer), Arcanist, Ranger (with a pet) and Con (a thief who fights from stealth)
- **Five peoples** to play as: Humans, Dwarves, Tech Elves, the lizard-folk Hajat, and the Firstforged, golems with minds of their own
- **A party of up to four.** Hire adventurers at inns, bring your other characters along, or invite wandering wayfarers who level, fight and gather on their own
- **110 quests** across five zones and two towns, with a main story and side stories
- **Five dungeons with hard modes**, plus the wolf den of Grimfang the Stalker
- **Boss fights to learn**: dodge the marked ground, interrupt the big casts, keep your healer standing
- **Three professions**: Herbalism, Mining and Essence, each with its own crafting
- **Nine factions** that remember which side you took
- **Day and night, weather**, and music for every zone

![A party of four dodging a boss's steam vent in Millward Depot](docs/screenshots/boss-fight.png)

| Zone | Levels | Dungeon |
| :--- | :--- | :--- |
| Whispering Woods | 1–6 | Slagborn Hollow |
| Thornmere Vale | 6–12 | Millward Depot |
| Anvil Reaches | 12–17 | Shaft Nine |
| Ashen Quarry | 15–18 | The Assay Vault |
| Drowned Basin | 18–20 | The Sunken Archive |

| | |
| :---: | :---: |
| ![Thornmere Crossing](docs/screenshots/thornmere.png) | ![Brasshollow, in the Anvil Reaches](docs/screenshots/anvil-reaches.png) |
| Thornmere Crossing | Brasshollow, in the Anvil Reaches |

![Reedwatch camp, in the Drowned Basin](docs/screenshots/drowned-basin.png)

## Where it's at

Ironhearth is in active development and playable from the first quest through the Sunken Archive. The level cap is 35. The zones for the higher levels are on the world map but aren't built yet.

It's a personal project, tested on a Pixel Fold and a Retroid Pocket 3. Updates sometimes change things that call for a new character.

## Controls

Play with touch, a gamepad or a keyboard.

| Action | Touch | Gamepad | Keyboard |
| :--- | :--- | :--- | :--- |
| Move | Thumbstick | Left stick / D-pad | WASD / arrows |
| Skills 1–4 | Hotbar | A, B, X, Y | 1–4 |
| Interrupt | Hotbar | L1 | 5 |
| Big skill | Hotbar | L2 | 6 |
| Next target | TGT | R1 | Tab |
| Party: attack or regroup | AUTO | R2 | R |
| Talk, use, gather | On-screen prompt | A | E / Space |

## Install it on Android

There's no store release, so you build the APK and install it yourself. The easiest way needs no tools on your computer:

1. Open this repo's **Actions** tab and pick **Build Android APK**. A build runs on every push to `main`, or start one with **Run workflow**. (If this isn't your repo, fork it first.)
2. When it finishes, download **ironhearth-debug-apk** and unzip it to get `app-debug.apk`.
3. Copy the APK to your device and tap it. Allow installs from unknown apps if Android asks. Over USB, `adb install -r app-debug.apk` works too.

New builds install over the old one and **keep your save**. Uninstalling the app erases it.

## For developers

Ironhearth is plain JavaScript on an HTML5 canvas, built with Vite and Tailwind and wrapped for Android with Capacitor. There's no server.

```
npm install
npm run dev           # live-reload server; open the printed LAN URL on your phone to test touch
npm run build         # production bundle into dist/
npm test              # headless smoke test (needs a Chromium; see scripts/smoke.mjs)
npm run android:apk   # build the APK locally (needs Node 20+, JDK 17 and the Android SDK)
npm run android:open  # open the project in Android Studio
```

The local APK lands at `android/app/build/outputs/apk/debug/app-debug.apk`. After changing web code, run `npm run android:sync` before rebuilding from Android Studio.

```
index.html          HUD and modal markup
src/main.js         entry point: loads every module, startup, frame loop
src/                game code by system: core, data, world, party, quests, items, combat, dungeons, render, ui
src/zones/          zone maps, generated by scripts/maps/
public/assets/      art and music (see ASSET_MANIFEST in src/core/assets.js)
scripts/art/        scripts that draw some of the pixel art
android/            Capacitor Android project
docs/HANDOFF.md     original design doc: world, lore and early roadmap
CLAUDE.md           where things live in the code
```

- Saves live in the app's WebView storage.
- `android/debug.keystore` is a throwaway debug key, not a secret. Use a real one for a store release.
