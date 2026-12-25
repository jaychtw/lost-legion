# Lost Legion · 失落軍團

A playable formation game from Jolly Chubby Studio. Lead sixty soldiers of the Ninth south through a fictional Caledonian ambush. The Optio, the eagle and the Centurion keep the camera, center and front readable as the ranks move.

![An offscreen render of the opening volley striking the testudo](docs/frames/Testudo.jpg)

## Play

Open **Lost-Legion.html** in a desktop browser with WebGL 2 and hardware acceleration. Choose **Begin March**. Use the gold countdown to time your last order. The correct formation preserves the entire century. A rout returns you to the first wave of that level. Choose **Field orders** to review the counters. The first three waves introduce the roof, wedge and brace. In later stages the enemy changes tactics during the approach.

| Threat | Formation | Keyboard | Xbox layout |
|---|---|---|---|
| Berserkers | Shield Wall | 1 | A |
| Archers | Testudo | 2 | B |
| Shield line | Wedge | 3 | X |
| Cavalry | Spear Brace | 4 | Y |

Click or tap the formation icons. Escape or Menu pauses the march. M toggles sound. Use Tab and Enter, or the D-pad and A, to navigate menus. B backs out of a panel. A keyboard or pointer gesture may be needed to start sound in some browsers. A standard gamepad mapping is required for controller input. The labels use the Xbox button positions.

Choose English or 繁中 at the title or in settings. Longer reaction time adds 55% from the next signal. Reduce camera motion suppresses bob, recoil, lightning and rain streaks, and limits secondary motion. The game keeps the highest level reached and preferences in local browser storage when allowed. New Campaign starts at level one while retaining that checkpoint. No account, analytics, server calls or external fonts are used.

**繁體中文**　以支援 WebGL 2 的瀏覽器開啟單檔版，選「揮軍南下」。金線耗盡前，依最後出現的敵軍下令。按 1 用盾牆陣擋狂戰士、2 用龜甲陣防箭雨、3 用楔形陣破敵軍盾牆、4 用架矛陣迎擊騎兵。潰敗後從本關第一波重來。按 Esc 暫停。可在設定中延長反應時間或減少鏡頭動態。

## Build and test

Use Node 22 or later. The build and the first three tests use only Node and the bundled scripts. From this directory run

```sh
node tools/build.cjs
node tests/campaign.cjs
node tests/enemies.cjs
node tests/audio.cjs
```

Open the resulting dist/Lost-Legion.html. The multi-file index.html is for an HTTP origin, for example a local static server from this directory. Loading separate local image files through a file URL can block texture reads.

These extra checks use a 2D canvas implementation. The interaction test evaluates the built HTML with emulated DOM and controller events and a renderer spy. It does not launch a browser.

```sh
npm install --no-save --package-lock=false @napi-rs/canvas@0.1.100
node tests/motion.cjs
node tests/interaction.cjs
```

## Source and art

- src/game.js owns the 15 encounters, 22 signals and order deadline. src/main.js connects the real-time loop, persistent settings and controls. src/controller.js handles standard gamepad edges.
- src/romans.js builds a shared articulated figure with modular officers, grips, march phases, a compact roof, rank-specific shield angles and contact shadows. src/enemies.js builds opponents, their equipment, mounts and arrows.
- src/world.js, src/terrain.js and src/vfx.js cover the camera, lighting, ground, bridge, fires, weather and impacts. src/ui.js draws the bilingual display. The matching native controls live over the canvas in landscape or below the scene in portrait.
- src/foley.js synthesizes the original nonmusical effects at runtime. The prototype has no score or recorded dialogue. Text cues and the horn carry the orders.
- art/Aquila.blend is the editable standard. Blender 5.3 generated src/aquila.js. Regenerate from the procedural master with `blender -b --factory-startup --python tools/aquila.py`. To write a new editable file, add `-- --save-blend dist/Aquila.blend`. Regeneration replaces src/aquila.js.
- art/originals holds the six original AI-generated PNGs for the title, ground and distant vistas. The game uses their WebP derivatives in assets. The models, props, near terrain and action are created in 3D. The uploaded concept references informed the camera and costumes. No assets or music from a commercial game are included.
- vendor/three.min.js is Three.js r160 under the MIT license in vendor/THREE-LICENSE.txt. The standalone build embeds the license. No additional license is granted here for the project-specific artwork or code.
- docs/Design.md preserves the supplied design brief. docs/Review.md separates observed checks from open production questions. The narrative is historical fiction.
- tools/brief.py rebuilds the English pitch from the artwork and offscreen frames with Python 3 and ReportLab. It uses local fonts when available and falls back to standard PDF fonts. Run `python3 tools/brief.py` after installing ReportLab.

## Optional macOS frame inspection

The C++ utility provides an offline OpenGL target for inspecting selected in-engine views without a browser. It uses the local macOS SDK header, Node 26.13.1 experimental FFI and the same optional canvas dependency as the interaction test. It only implements the GL calls exercised by this project. The command below writes frames under dist/frames. The utility is never linked into the game.

```sh
clang++ -std=c++17 -dynamiclib -O2 -framework OpenGL tools/offscreen/render.cpp -o tools/offscreen/render.dylib
GLCHECK=1 node tools/offscreen/frames.cjs
```

Set FIRST_FRAME_ONLY=1 to stop after the volley. The script steps the campaign, settles poses for each camera sample and renders a still with the same UI. The diagnostic translates shader headers to desktop GL, uses the lighter shadow and rain preset and composites the HUD separately. These images show the composition at the sampled state. They cannot establish frame rate or animation quality during normal play.
