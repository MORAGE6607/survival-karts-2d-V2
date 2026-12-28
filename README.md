# HEX KARTS 2.0 — Territory Circuit

A standalone, single-player HTML5 Canvas arcade game developed from the original Hex Territory Karts prototype. It needs no game engine, third-party runtime packages, fonts, assets, API key, or network connection to play.

## Start playing immediately

1. Extract the ZIP to a folder.
2. Double-click **PLAY_OFFLINE.html** in Chrome, Edge, Firefox, or another modern browser.
3. Pick a mode, kart color, and difficulty. Select **Enter Arena**.

The standalone file includes the same code as the modular project. If your browser restricts local-file execution or local storage, use the HTTP method instead.

## Development in VS Code (Windows / macOS / Linux)

Open the extracted `hex-karts-2` folder in VS Code. Use Terminal > New Terminal.
Run one of these commands from the folder containing index.html:

```powershell
# Windows (Python installed)
py -m http.server 8000
```

```bash
# macOS / Linux
python3 -m http.server 8000
```

Open http://localhost:8000 in your browser. Stop the server with Ctrl+C.
Alternatively use the VS Code Live Server extension and open index.html.
Never open the modular index.html directly via file://; ES module imports may be blocked.
No npm install is required. For tests, install Node.js 20+ and run `npm test`.
After modifying the modular source, regenerate PLAY_OFFLINE.html with
`python tools/build_offline.py` (or `py tools/build_offline.py` on Windows).

## Controls

- Mouse: move the cursor in the desired direction relative to your kart; hold left mouse button to boost. No click is needed to steer.
- Keyboard: WASD or arrows; combine keys for diagonal intent. Space boosts. Escape pauses.
- Touch: drag the virtual joystick, hold BOOST with the other thumb.
- Keyboard/mouse switch automatically according to the last steering action. On release, your kart continues in its current direction. A cursor dead zone avoids oscillation near the kart.
- Steer along the six legal hex directions; at the boundary the kart turns to a legal direction instead of dying.
- The top-right buttons toggle audio and pause; hidden-tab switching pauses active gameplay.

## Rules and modes

You begin with seven owned cells on an 817-cell arena. Drive outside your territory to draw a luminous trail; return to your owned area to lock the trail and fill enclosed cells. Opponents can steal cells by capturing territory.
Crossing an enemy's exposed trail severs it (not an automatic KO); a severed kart must return home before starting another trail. Phase protects a trail from cuts.
A same-cell collision, a position swap, or a moving kart hitting a stationary rival knocks out both unless a shield protects one or both. A shield is consumed on contact and the protected kart remains at its origin.
A player with no territory re-establishes a one-cell foothold when it can safely do so.

| Mode | Rule |
|---|---|
| Conquest | 180 seconds; every player can respawn; most territory when time runs out wins |
| Last Kart | No respawns; survive until all rivals are eliminated; if you are knocked out the run ends |
| Endless | Bots respawn; your run ends on KO; try to improve your personal best |

Respawning is delayed at least 3 seconds and waits for a safe, neutral location. Ties use peak territory, then stable player ID. All six selectable kart skins are cosmetic and have identical mechanics.
Normal speed: one cell every 0.24s; boost: one every 0.16s; slow: one every 0.40s. Standard boost drains 30 energy/sec and non-boosting restores 13/sec.

## Pickups

Each diamond is labeled: + energy refill, S shield (6 sec or one contact), P pulse (nearby opponents slowed for 3 sec), T patch (adds adjacent neutral untrailed cells upon returning home), Φ phase (5 sec trail protection), N free nitro (3 sec).
A shield or free boost can be collected during play. Pickups replenish to a maximum of 12. All audio uses original Web Audio synthesized effects, with no background music.

## Project layout

- index.html / styles.css: modular game UI
- src/grid.js: axial coordinates, neighbors and flood-fill
- src/engine.js: 80ms fixed ticks, simultaneous movement/collisions, claims, items, clocks and scoring
- src/ai.js: heuristic opponent strategies and difficulty
- src/render.js: procedural 2.5D karts, hexes, radar, effects and camera
- src/input.js: mouse, keyboard and mobile joystick
- src/sound.js: procedural sound effects
- src/main.js: game states, menus, settings and HUD
- tests/: 14 automated tests using Node's built-in test runner
- tools/build_offline.py: no-dependency single-file builder
- PLAY_OFFLINE.html: generated self-contained edition

## Static hosting

Deploy the contents of this directory (at least index.html, styles.css and the entire src directory) to a static web host such as Netlify, GitHub Pages, Cloudflare Pages, or an S3/CloudFront static site. No build command or server-side runtime is needed; use the extracted folder containing index.html as the publication directory. Use HTTPS for public deployments. PLAY_OFFLINE.html can also be hosted as a single file.
Never upload API credentials. This project has none.

## Test report and limitations

**14/14 automated tests passed** using Node 24. Tests cover grid geometry, enclosed regions, boundary handling, collision and swap, preserving final score, trail severance and capture, shield, nitro, classic timeout, safe respawn, seeded match invariants, input events and UI lifecycle with mocked DOM/canvas. The mock UI test initializes the menu, renders the game loop, starts and pauses/resumes a match and returns to menu.

A real Chromium run was attempted: the local Chromium executable was unavailable and the cloud browser could not reach the local host. Therefore real-browser rendering, audible sound, touch hardware behavior and FPS have NOT been validated. Run a manual smoke test in your browser before publishing. Suggested checklist: choose each mode, steer with keyboard and mouse, hold click to boost, pause/resume, trigger a capture, pick up items, get knocked out, verify restart and personal best, rotate a phone and try both touch controls.

This is a polished **offline release candidate**, not a commercially tested or online multiplayer game. No account system, online matchmaking, network multiplayer, server-authoritative anti-cheat, multiplayer ranking, XP/unlocks, 3D model assets or soundtrack. Bots use lightweight heuristic decision logic and local threat awareness rather than neural networks or full A* path planning. No balance, accessibility or cross-device certification has been performed. The player best and audio preference use localStorage where available. The one-file edition may behave differently for localStorage depending on browser file-origin policy.
