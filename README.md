# HEX KARTS 2.1 — Territory Circuit

A standalone, single-player HTML5 Canvas arcade game developed from the original Hex Territory Karts prototype. It needs no game engine, third-party runtime packages, fonts, assets, API key, or network connection to play.

## What's new in 2.1

- **Lethal trails:** hit an exposed enemy trail to knock its owner out; crossing your own exposed trail also knocks you out.
- **Full territory loss:** eliminated players lose every owned cell and every unclosed trail. Their territory becomes neutral, not automatically the attacker's.
- **Respawn flow:** three-second countdown, a safe seven-cell starting region, and two seconds of spawn protection.
- **Endless mode:** human respawning is on by default and can be disabled from the menu; bots continue to respawn.
- **Tactical AI:** bots seek exposed rival trails, watch threats near their own trail, avoid crossing it, and use a breadth-first search to return home.
- **Match feedback:** knockout reason, credited kill feed, visible spawn protection, revised score handling, and saving personal best during continuous play.

## Upgrade an existing 2.0 repository

1. Save and commit your existing project as a backup before replacing files.
2. Extract the 2.1 update ZIP directly into the root of your existing repository. Allow matching files to be overwritten; retain all other source files and Git history.
3. The official test folder is named `tests/`. If your copy uses `test/`, rename it to `tests/` before applying this update so that there is only one test suite. If both exist, reconcile them rather than deleting unreviewed code.
4. Run `npm test` and then `python3 tools/build_offline.py` in Codespaces (or the Windows Python equivalent below). The ZIP already includes a freshly generated offline HTML.
5. Review changes with `git status`, then commit the updated files and push to your current branch. No new runtime dependencies are required.

## Start playing immediately

1. Extract the ZIP to a folder.
2. Double-click **PLAY_OFFLINE.html** in Chrome, Edge, Firefox, or another modern browser.
3. Pick a mode, kart color, and difficulty. Select **Enter Arena**.

The standalone file includes the same code as the modular project. If your browser restricts local-file execution or local storage, use the HTTP method instead.

## Development in VS Code (Windows / macOS / Linux)

Open the project folder (the directory containing `index.html`) in VS Code. Use Terminal > New Terminal.
Run one of these commands from the folder containing index.html:

```powershell
# Windows (Python installed)
py -m http.server 8000
```

```bash
# macOS / Linux
python3 -m http.server 8000
```

Open http://localhost:8000 in your browser. In GitHub Codespaces, open the forwarded port 8000 from the Ports tab. Stop the server with Ctrl+C.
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
### Elimination rules

| Situation | Outcome |
|---|---|
| You cross an exposed rival trail | Rival is knocked out; you earn one KO and one trail cut |
| Rival crosses your exposed trail | You are knocked out |
| You cross your own exposed trail | You are knocked out; no rival earns a KO unless a rival also strikes in the same tick |
| You enter ordinary rival-owned territory | Safe unless a trail or kart collision occurs |
| Two karts enter the same cell, swap cells, or hit a stationary kart | Both are knocked out unless protected |
| You hit the arena boundary | Automatically turn into a legal hex instead of dying |

A KO immediately removes **all** of the victim's territory and exposed trail. Tiles become neutral and may be captured by any survivor. The attacker does not inherit the victim's territory. Match stats (KO, trail cuts, cumulative captured hexes, deaths and peak territory) survive respawns.

A normal shield protects against one kart collision only, **not trail cuts**. Phase protects a trail against rivals; a kart trying to enter a protected rival trail is stopped before the tile, preserving its own trail continuity. Phase and shields do not forgive crossing your own exposed trail. In a tick, kart contacts resolve first, then simultaneous trail strikes, then surviving players' captures. Mutual trail strikes both count; a cut wins over a same-tick return. If several causes target one player, only one death and one KO credit are recorded.

A living player who loses all home cells through territory capture can re-establish a one-cell foothold when possible (retained from 2.0).

### Game modes

| Mode | Rule |
|---|---|
| Conquest | 180 seconds; every player can respawn; most territory at time-up wins |
| Last Kart | No respawns; survive until all rivals are eliminated; your own KO ends the run |
| Endless | Bots and humans respawn indefinitely by default; disable Human respawn in Endless for a one-life record run |

A KO in a respawning mode starts a three-second countdown. Respawn requires a safe neutral seven-cell region, free of trails and pickups and at least five hexes from every live kart; if none exists, the player waits. New respawns have two seconds of protection from enemy trail cuts and collision damage. Kart contact involving a protected spawn does not kill either participant from that contact; it stops both. The protection timer is independent of the shield pickup.

Conquest final ranking uses territory actually owned at time-up (zero while dead); a one-life KO result reports territory just before death. Leaderboard ties use peak territory, then stable player ID. All six selectable kart skins are cosmetic and have identical mechanics.
Normal speed: one cell every 0.24s; boost: one every 0.16s; slow: one every 0.40s. Standard boost drains 30 energy/sec and non-boosting restores 13/sec.

## Pickups

Each diamond is labeled: + energy refill, S shield (6 sec or one ordinary kart contact), P pulse (nearby opponents slowed for 3 sec), T patch (adds adjacent neutral untrailed cells upon returning home), Φ phase (5 sec protection against rival trail cuts), N free nitro (3 sec).
A shield or free boost can be collected during play. Pickups replenish to a maximum of 12. All audio uses original Web Audio synthesized effects, with no background music.

## Project layout

- index.html / styles.css: modular game UI
- src/grid.js: axial coordinates, neighbors and flood-fill
- src/engine.js: 80ms fixed ticks, simultaneous movement/collisions, claims, items, clocks and scoring
- src/ai.js: tactical opponent strategies, safe return BFS and difficulty
- src/render.js: procedural 2.5D karts, hexes, radar, effects and camera
- src/input.js: mouse, keyboard and mobile joystick
- src/sound.js: procedural sound effects
- src/main.js: game states, menus, settings and HUD
- tests/: 29 automated tests using Node's built-in test runner
- tools/build_offline.py: no-dependency single-file builder
- PLAY_OFFLINE.html: generated self-contained edition

## Static hosting

Deploy the contents of this directory (at least index.html, styles.css and the entire src directory) to a static web host such as Netlify, GitHub Pages, Cloudflare Pages, or an S3/CloudFront static site. No build command or server-side runtime is needed; use the extracted folder containing index.html as the publication directory. Use HTTPS for public deployments. PLAY_OFFLINE.html can also be hosted as a single file.
Never upload API credentials. This project has none.

## Test report and limitations

**29/29 automated tests passed** using Node 24. Tests cover grid and flood-fill, boundary redirection, same-cell and swap collisions, lethal enemy and self-trail cuts, territory neutralization, mutual cuts, same-tick return versus attack, phase/shield differences, spawn protection, safe respawn and blocked spawn, classic/Last Kart/Endless game rules, KO and score preservation, nitro, AI threat avoidance and attack targeting, seeded simulation invariants, input logic and mocked DOM/canvas UI lifecycle.

The regenerated single-file edition is syntax-checked, and the update ZIP is verified for integrity. Real-browser rendering, audible audio, physical touch controls and measured FPS have not been validated in this environment. Perform a manual browser smoke test before publishing: try all three modes, cross your own trail, cut a rival trail, confirm all victim territory is neutral, observe a respawn and its protection countdown, toggle Endless human respawn, collect each pickup, pause/resume, and test keyboard, mouse and mobile controls.

This is an offline release candidate, not a commercially tested or online multiplayer game. No account system, online matchmaking, network multiplayer, server-authoritative anti-cheat, online ranking, XP/unlocks, 3D model assets or soundtrack. Bots use heuristic local decision logic and safe return breadth-first search, not neural networks or advanced global planning. No balance, accessibility or cross-device certification has been performed. The personal best and audio preference use localStorage where available. The offline file's storage behavior depends on browser file-origin policy.
