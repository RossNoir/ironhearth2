# Project Ironhearth

Offline-first 2D tab-target MMORPG. Vite + Tailwind web game wrapped for Android with Capacitor.
Design source of truth: [`docs/HANDOFF.md`](docs/HANDOFF.md).

## Get an APK (pick one)

### A. GitHub Actions (no Android tools on your machine)
1. Create a GitHub repo and push this folder to `main`.
2. Open the repo's **Actions** tab, pick **Build Android APK**, click **Run workflow**.
3. When it finishes (a few minutes), download the **ironhearth-debug-apk** artifact and unzip it to get `app-debug.apk`.

### B. Local command line
Needs Node 20+, JDK 17 and the Android SDK (Android Studio installs the SDK).
```
npm install
npm run android:apk
```
APK lands at `android/app/build/outputs/apk/debug/app-debug.apk`.

### C. Android Studio
```
npm install
npm run android:open
```
Then press Run, or Build > Build APK(s).

## Sideload
- **Phone:** copy the APK over, tap it, allow "install unknown apps" for your file manager or browser when asked.
- **Retroid Pocket 3 / any device on USB:** `adb install -r app-debug.apk`, or copy the file over and open it from the file manager.
- Every build uses the same committed debug key, so a new APK installs over the old one and **keeps your save**.

## Develop
```
npm run dev       # live-reload server; open the printed LAN URL on your phone to test touch
npm run build     # production bundle into dist/
npm test          # headless smoke test (needs a Chromium; see scripts/smoke.mjs)
```
After changing web code for the app: `npm run android:sync` and rebuild the APK.

## Layout
```
index.html          HUD + modal markup
src/main.js         entry point (loads every module in order, startup, frame loop)
src/core|data|world|party|quests|items|combat|dungeons|render|ui/   game code by system (see CLAUDE.md "Where things live")
src/style.css       Tailwind entry + custom CSS
public/assets/      drop PNGs here: tiles/ sprites/ npcs/ icons/ (see ASSET_MANIFEST in src/core/assets.js)
android/            Capacitor Android project (landscape, immersive, keep-screen-on)
docs/HANDOFF.md    design doc and roadmap
```

## Notes
- Saves live in the app's WebView storage (`project_ironhearth_v04_save`). Uninstalling the app erases them.
- The committed `android/debug.keystore` is a throwaway debug key, not a secret. Use a real keystore if you ever publish to Play.
- Game code is currently exposed to inline HTML handlers through `window` exports at the bottom of `src/main.js`.
