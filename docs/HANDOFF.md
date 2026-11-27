# Project Ironhearth — Claude Code Development Handoff

## 1. Project Overview
**Project Ironhearth** is an offline-first, 2D top-down Action-Tab-Target MMORPG built as an HTML5 Canvas web application / PWA. It is designed to run smoothly on **mobile phones, iPads, and the Retroid Pocket 3** (via the HTML5 Gamepad API).

It fuses classic *World of Warcraft* mechanics (Holy Trinity, cooldown hotbars, threat/aggro, cast bars, talent trees, color-coded loot) with handheld offline-MMO pacing (*Phantasy Star Portable 2*'s 5–10 minute instanced dungeons, *Dragon Quest IX* / *White Knight Chronicles*' customizable AI party members, and *9th Dawn*'s open overworld zones and gathering/crafting).

### Core Technical Constraints
* **Architecture:** Currently a single self-contained HTML5 file (`project_ironhearth.html`) using Vanilla JavaScript, HTML5 Canvas (`imageSmoothingEnabled = false`), and Tailwind CSS (CDN). Feel free to keep it single-file or refactor into a clean Vite/ES-module PWA structure if requested by the user.
* **Offline-First:** Zero backend required. All game saves (`project_ironhearth_v03_save`) and custom uploaded pixel art (`project_ironhearth_custom_assets_v03`) persist in `localStorage` (migrate to `IndexedDB` if save/asset size grows).
* **Controls Parity:** Every feature must work seamlessly across:
  * **Keyboard:** `WASD`/Arrows (Move), `Tab` (Target), `1–6` (Skills), `Q` (Potion), `R` (Engage/Regroup), `E`/`Space` (Interact).
  * **Touch (Phone/iPad):** Virtual thumbstick + bottom hotbar + contextual interact button.
  * **Gamepad (Retroid Pocket 3):** Left Stick/D-Pad (Move), `A` (Interact if near NPC/Node/Portal, else Skill 1), `B/X/Y` (Skills 2–4), `L1` (Skill 5 / Interrupt), `L2` or `L1+B` (Skill 6 / Capstone), `R1` (Tab-Target), `R2`/Select (Regroup), Start (Bag).

---

## 2. Current Codebase State (`project_ironhearth.html` — v0.3)

### Implemented Systems
* **3-Class Party System:** Play as **Vanguard** (Tank, Plate, Rage), **Arcanist** (Ranged DPS, Cloth, Mana), or **Mender** (Healer, Mail, Mana). The other two run as AI companions with configurable Gambits (`Auto-Interrupt`, `Auto-Taunt`, `Aggressive DPS`) and a 1-tap `ENGAGE / REGROUP` stance toggle.
* **6-Slot Cooldown Hotbar:** 4 core rotation skills + Slot 5 (Interrupt) + Slot 6 (Capstone), plus auto-attacks, player cast bar (e.g., Arcanist *Fireball*), and a shared Health Potion button (`[Q]`).
* **Combat & Boss Mechanics:** Threat/aggro table per enemy, floating combat text, red floor telegraphs (*Earthshatter*), and yellow interruptible cast bars (*Shadow Volley* / *Rending Howl*).
* **Quest System (v0.3):** 3 Hub Quest Givers (**Marshal Thorne**, **Apothecary Mira**, **Ironhearth Bounty Board**), bobbing floating markers (`Gold !` story, `Blue !` repeatable bounty, `Silver ?` in progress, `Gold ?` ready to turn in), compact dialogue/reward modals, Quest Log modal, and a collapsible live HUD Quest Tracker.
* **Loot & Gear:** 4 equipment slots per party member (`weapon`, `armor`, `boots`, `ring`), 4 rarities (`common`, `uncommon`, `rare`, `epic`), salvage-to-Arcane-Dust, infinite Material Pouch (`herb`, `ore`, `dust`, `tokens`, `gold`).
* **AssetManager (v0.2+):** Looks for PNGs under `./assets/tiles/`, `./assets/sprites/`, `./assets/npcs/`, and `./assets/icons/` with silent procedural Canvas fallbacks. Includes an in-game **🎨 Assets** modal to upload and persist 32×32 PNGs (or 64×32 2-frame horizontal sprite sheets, which auto-animate and flip horizontally).

---

## 3. World Canon & Lore (Kaldera)

### Core Premise & Themes
* **Year of the Cell (YC) 31:** Magic became an industry within living memory (31 years ago). People who once practiced magic as a craft now rent power from three rival corporations.
* **Allegory:** Magic stands in for modern automation/AI—genuinely useful, concentrated in a few hands, displacing trades, and carrying a hidden environmental cost.
* **Two Forms of Magic:**
  * **Hearthcraft (Old Magic):** Small-scale, personal, learned over years. Drawn directly from the world with no crystal cell. *(Gameplay tie-in: this is why Arcanist spells have cast times.)*
  * **Crystal Cells:** Refined resonant crystal with a standard charge that powers lamps, lifts, and golems. Only refiners can make them.
* **The Three Costs:**
  1. **Depletion:** Surface crystal veins are nearly exhausted (the cartels are hiding this).
  2. **Obsolescence:** Cell machines replace whole crews (smiths, lamplighters, engineers).
  3. **The Fallow:** Spent cells are dumped as waste, blighting land/water and mutating exposed humans into the **Plaugist**.
* **The Unresolved Mystery:** Two possible third paths—either cells can be **recharged** instead of dumped, or **Hearthcraft** can be scaled up with modern methods.

### The Three Cartels
* **Deepvein Concern:** Controls mines and mining labor (company towns, scrip wages, debt bondage, *Foremen's Guard*).
* **Lumen Cellworks:** Elf-led refiners who control the cell standard and bury recharge research.
* **Meridian Grid:** Controls power distribution (*Line Wardens* act as private law; throttles supply to hold prices up).
* **The Secret:** All three signed the secret *Tariff Accord* (YC 17). Surface yields collapsed in YC 28, and they are quietly racing to lock down the last deposits in **Ashen Quarry** and beneath the **Drowned Basin (Sunken Ruins)**.

### Peoples of Kaldera
* **Tech Elves:** Engineer-aristocrats running Lumen (though a minority fear the cost).
* **Dwarves:** Former master engineers reduced to Deepvein miners working off debt.
* **Humans:** Split between cartel offices and displaced workers paid in scrip.
* **Hajat (Lizard-folk):** Independent desert caravan traders (assay, glass, water-rights) who distrust the grid.
* **Golems:** Sentient **Firstforged** (built c. YC -300) were replaced by mindless **Hollowforged** models; Firstforged are now scrapped, bound to service terms, or free and wary.
* **Plaugist:** Mutated humans living near Fallow dump zones.

### Geography & Leveling Spine (Continent of Kaldera)
Split down the middle by the **Greyspine Mountains**. **Open Hearth** holds the west (capital: **Ironhearth**, holding the **Hearthgate** rail pass); **Halcyon Compact** holds the east (capital: **Halcyon**, City of Ten Thousand Lamps).

| Levels | Open Hearth Path (West — Build First) | Halcyon Compact Path (East — Future) |
| :--- | :--- | :--- |
| **1–6** | **Whispering Woods** · Dungeon: *Slagborn Hollow* | *Lanternfields* · Dungeon: *Foundry Undercroft* |
| **6–12** | **Thornmere Vale** · Dungeon: *Millward Depot* | *Coilwater Delta* · Dungeon: *The Drowned Sluice* |
| **12–17** | **Anvil Reaches** · Dungeon: *Shaft Nine* | *Furnace Reach* · Dungeon: *Refinery Seven* |
| **15–18** | **Ashen Quarry** (Shared) · Dungeon: *The Assay Vault* | *(Shared)* |
| **18–20** | **Drowned Basin / Sunken Ruins** (Shared) · Dungeon: *The Sunken Archive* (v1 Finale & Heroic) | *(Shared)* |
| **20–40** | Expansion zones: *Greyspine Heights, Rimewall Fjords, Sunscar Deep, Fallowmarch, Glasswake Isles, Stillheart* | *(Shared)* |

---

## 4. Immediate Next Milestone: v0.4 Specification

The user playtested v0.3 and identified **4 specific issues** to fix alongside syncing the prototype to the Kaldera canon. All design decisions below are **confirmed by the user**:

### A. Confirmed Design Decisions
1. **Boss Rename:** `Warchief Varek` → **Foreman Varek** (former Deepvein shift foreman who led a walkout after a shaft collapse).
2. **Travel Speed:** **Keep base foot speed** (no sprint/mount button yet).
3. **Ranger's Rest NPC:** Use a grounded placeholder name (e.g., **Lamplighter Tessa** or **Warden-Scout Bram**).

### B. Playtest Fixes
1. **Slower, Authentic Lv 1–6 XP Curve:**
   * Replace fast v0.3 leveling with: `Lv 1→2: 250 XP`, `Lv 2→3: 600 XP`, `Lv 3→4: 1100 XP`, `Lv 4→5: 1800 XP`, `Lv 5→6: 2700 XP`.
   * Normal mobs grant `20–45 XP` (with level-difference taper). Quests drive the big progression chunks.
2. **Neutral (Yellow) vs. Hostile (Red) Disposition & Safe Roads:**
   * Add `disposition: 'neutral' | 'hostile'` to enemies.
   * **Yellow (Neutral):** Forest Wolves, Boars, and outer **Slagborn Scouts** will NOT aggro on sight—only when attacked or provoked (matching canon).
   * **Red (Hostile):** Deep camp **Slagborn Enforcers**, **Meridian Surveyors**, **Grimfang**, and dungeon mobs.
   * Push spawn anchors well off **Lamplight Road** and tighten hostile aggro radius to ~4–5 tiles (`130–160px`).
3. **Classic WoW Leashing / Evade:**
   * If an enemy is pulled > ~14 tiles (`450px`) from its `homeX/homeY`, it enters **Evade**, drops combat/threat, heals back up, and jogs home.
4. **Expanded World Space & Navigation:**
   * Expand **Whispering Woods** to roughly **120 × 90 tiles** (~`3840 × 2880px`, ~6× the v0.3 space) so travel feels meaningful.
   * Add **Subzone Entry Banners** (fade-in text at top-center when crossing subzone boundaries).
   * Add a **Corner Minimap** + toggleable **Full Zone Map** (`[M]` key or tap minimap) showing roads, hubs, quest turn-ins, and party position.
   * Add a **Wayshrine Fast-Travel Link** between Ironhearth's **Shrine Square** and **Ranger's Rest** (unlocks upon discovering Ranger's Rest).

### C. Full *Whispering Woods* Layout (Lv 1–6) & Canon Sync
* **Ironhearth Hub Districts:** Organize Hub into distinct corners: **Shrine Square** (Healing Shrine, Quest Board, Charter Stone), **The Banked Ember** (Tavern), **Forge Row** (Apothecary Mira & Forge), and **The Gatewall** (Marshal Thorne).
* **Canon Renames:**
  * `Peacebloom` → **Hearthbloom**
  * `Defias Cutthroat` → **Slagborn Scout** (Yellow) / **Slagborn Enforcer** (Red)
  * `The Bandit Hollow` → **Slagborn Hollow**
  * `Warchief Varek` → **Foreman Varek**
  * `Shadow Volley` → **Blight Volley** (discharge from stolen, unstable cells)
* **5 Whispering Woods Subzones + Dungeon:**
  1. **Lamplight Road (Safe):** Waystone-lit main road running west from Ironhearth.
  2. **Ranger's Rest (Safe Outpost):** Mid-zone hub with the first **Wayshrine**, campfire, and forward quest giver (**Lamplighter Tessa**).
  3. **Mossgrave Mill (Lv 2–3, North):** Abandoned sawmill undercut by cell-saws. Enemies: Boars (Yellow), **Meridian Surveyors** (Red). Nodes: Hearthbloom, Copper.
  4. **Cinder Run (Lv 3–5, South):** Burned-out stream with Slagborn campfires and raided cartel crates. Enemies: **Slagborn Scouts** (Yellow), **Slagborn Enforcers** (Red).
  5. **Grimfang's Den (Lv 5 Elite, Northwest):** Hollow beside a glowing Fallow-tainted spring. Enemies: **Grimfang the Stalker** (Rare Elite) + wolves.
  6. **Slagborn Hollow (Lv 6–8 Dungeon, Far West of Cinder Run):** Collapsed Deepvein side-shaft. Enemies: Slagborn defenders + **Foreman Varek** (*Earthshatter* + *Blight Volley*). After Varek falls, spawn an interactive **Deepvein Shift Ledger** object revealing the sealed crew's names and the company write-off.
* **7-Quest Starter Arc:** Expand the 5 v0.3 quests to 7 across Ironhearth and Ranger's Rest, rewritten in the Kaldera voice (waystones, Meridian survey stakes at Mossgrave Mill, Slagborn camps, Fallow-tainted spring, and recovering the Shift Ledger).

---

## 5. Future Roadmap (v0.5+)
* **v0.5 — Talent Trees & Professions:** 3-tier compact Talent Trees (7 nodes per spec, 3 specs per class, 1 point/level from Lv 5) + Smithing, Alchemy, and Enchanting benches at Forge Row.
* **v0.6 — 4th Class & Companion Roster:** Add **Stalker** (Leather / Energy / Stealth / Bleeds) and recruitable named companions (Firstforged Golem Vanguard, Plaugist Stalker/Mender, Hajat guide).
* **v0.7 — PWA Packaging:** Add `manifest.json` and Service Worker for true offline home-screen installation on Android/iOS/Retroid Pocket 3.
* **v0.8+ — Next Zones:** *Thornmere Vale* (Lv 6–12) and the *Halcyon Compact* starting path (*Lanternfields*).