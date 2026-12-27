# Oblivion: project notes for Claude

Space fleet-command game for Meta Quest 3S (WebXR) that is also fully playable in a browser.
Zero-build ES modules, Three.js 0.170.0 from jsDelivr. Full design: `docs/SCOPE.md`.

"Continue Oblivion" means: read this file, then start on **Next steps**.

## Working with Daren
- He works from his phone and tests on his Quest 3S. Keep replies short.
- Finish each release with a short headset checklist.
- Show real before/after numbers for balance changes.
- Remind him when a new chat would be more token-efficient.
- The GitHub access here can't open pull requests; merge with `git push origin BRANCH:main` (fast-forward).
- Always merge finished, tested work to `main` without asking, unless he says not to (26 Dec 2026).
- Update this file (status, bugs, next steps) at the end of each session.

## Two ways to play (26 Dec 2026)
A friend of Daren's is joining the project and has no VR headset. Every new feature must work
both in VR and on the page (mouse, keyboard and touch), and be tested in both before merging.

## Art direction (decided by Daren, 25 Dec 2026)
Heavily influenced by the Macross universe, but never a copy of anything in it. Fighters
transform jet -> hover -> mecha. Ships, base and HUD start as classic 80s anime and move
to a modern-era look as technology advances (Mk I -> III). Parody names are welcome. Read "Art
Direction" and its originality rules in `docs/SCOPE.md` before making any model, name or
sound. The specific names, mode stats and phase order there are Claude's proposals.

## The Kestrel is shared with gold-enigma (agreed with Daren, 27 Dec 2026)
Two repos, not one. Each part has one owner and is only edited there; the other repo holds a copy, refreshed by script when we choose.
- Oblivion owns the Kestrel (`kestrel/`: body, head, arms, rifle, colours, transformation) and the cel-shading kit.
- Gold (daren-stanley/gold-enigma) owns the cockpit, port, walking and hunt. Once he approves the cockpit on the headset,
  Oblivion copies it in for the "in your own mecha" view.
- Order: (1) mockup approved, (2) build into Oblivion with a light fleet version, (3) Gold swaps its own mecha parts for `kestrel/`, (4) cockpit comes here.

**Version 4 approved by Daren** (27 Dec 2026), and step (2) is built, see "The Kestrel in the game" below. Step (3) is built in Gold too (27 Dec 2026), waiting for his headset verdict; then step (4).
Mockup. `mockups/kestrel/index.html` (needs a server; set `self.KBASE = '../../'`, or serve it
from the repo root as the published page does). Page: https://claude.ai/artifact/HFV2Q8QNvVCqP3AV9sh5CH
- His verdict on version 1: colours spot on; cockpit far too big (room for three), which stretched arms and neck. His concept picture sets mood and
  proportions (slim, canopy in the chest, feathered shoulders, talons). It is close to a famous Macross craft and carries real-world and Macross markings,
  so take proportions and mood only: no roundels, no "GU-11", no twin tail fins, keep our beak, fan tail, cape wings and cheek stripes.
- His verdict on version 2: "pretty close". Version 3 is his list: pilot 0.42 m further back in Brawler (`tub.back`; the machine slides forward round him,
  so the eye stays the origin), screens in one row ahead, forearms +20%, head x0.8, knees raised so knee-to-ankle (3.17 m) is twice hip-to-knee (1.58 m).
- His verdict on version 3: "pretty close now". Version 4 is his list: canopy hoops moved (`HOOPS`: in Brawler one sits behind the row of screens, the other
  above the view); in the jet the legs touch (`hip.x`, plus grey filler panels `doorT`/`doorS` that slide back inside the legs), the arms lie straight and tight beside
  them with fists retracted and a booster nozzle out (`arm.noz`, `sh` moves in, down and back); nose winglets removed. WADDLE and Brawler proportions unchanged.
- **His cockpit idea:** the tub swings nose-down with the machine (jet 0, WADDLE 25, Brawler 90 degrees) and the seat swings the other way, so the pilot
  stays upright and level. In Brawler the canopy is a tall window down to the feet: he can look down without leaning, under the row of screens.
- `kestrel/kestrel.js`: `buildKestrel({ cockpit })` returns `set(m, aim)`, m 0 jet, 1 WADDLE, 2 Brawler, in between while changing. All poses are in `POSE`.
  Origin is the pilot's eye, forward -z, metres. Built round one real pilot: tub 1.24 m outside, 0.95 m inside. `inside(true)` for the view from the seat.
- `mockups/kestrel/seat.js`: sketch of the swinging cockpit (tub, seat rig, three moving screens). `mockups/kestrel/cockpit.js`: copy of Gold's, for its screens.
- `kestrel/parts.js`: only rifle (scaled 0.68) and fists (0.74) are still Gold's. `kestrel/kit.js`: toon, ink, box, loft. `kestrel/bake.js`: Gold's merger.
- The longer forearms let the rifle be aimed two-handed: left hand on the front grip, elbow pushed down and forward to stay outside the glass. Carried one-handed when lowered.
- As built it is about 44k triangles and 125 draws; `kestrel/pack.js` cuts that, see next.

## The Kestrel in the game (Phase 1.6 steps 1 and 2, merged 27 Dec 2026)
- `kestrel/pack.js`: `packKestrel({ lite })` makes the whole machine one skinned mesh (paint + ink, 2 draws), one bone per moving part. A hidden master
  is posed with `buildKestrel().set`, then its matrices are copied, so all Kestrels share geometry and only pay when the pose changes. Edit poses and parts in
  `kestrel.js` only. `lite` (fleet) drops pieces under 0.42 m, lettering and glass. Ink width is set in the shader: steady on screen between two limits.
- `packKestrel({ own: true })` is for Gold: a machine with its own master, whose arms and legs the game moves itself (`K`, then `sync()`). `size` in `kestrel.js` gives
  the limb lengths. After changing `kestrel/`, run `sh tools/kestrel.sh PATH_TO_OBLIVION` in Gold to refresh its copy.
- Your three fighters are lite Kestrels (`buildKestrelFighter`, `KESTREL_SCALE`). He approved the look, so the other ships now match.
- `tickCraft` picks the shape: jet to travel, launch, dock and dogfight; WADDLE against corvettes; Brawler against the Mothership or anything big. A change takes 1 s, at most every 3 s.
  Looks only: no stat differences yet (Phase 1.6 step 4). On its legs it stays upright and faces its target. Sound: `sfxChange`.
- Hangar (`lib/hangar.js`): the detailed Kestrel, life-size on a turntable. View button on the page, Options > Your Kestrel in VR. Picking anywhere steps
  jet, WADDLE, Brawler, aiming. The battle waits. Never saved as the start view.
- Tested headless on the page at desktop and phone size, and in an emulated Quest 3 (`iwer`, trigger included), then approved by Daren on the headset.
  Emulated Quest totals for both eyes: battle 366 draws and 88k triangles, hangar 40 draws and 87k.

## Headset verdict and the Mk I restyle (27 Dec 2026)
Daren tested the Kestrel, hangar, HUD and views on the headset: "everything went well". His two HUD points are fixed and merged:
- **The VR HUD is fixed to the head** (his request; it used to wait for 45 degrees of turn and jump). `renderer.xr.updateCamera(camera)` runs at the
  start of each VR frame, otherwise `camera` is one frame old and the HUD trails the head. Keep that line. Options > HUD > Pinned leaves it in space.
  Positions: `FIXED` and `PINNED` in `lib/hud.js`. Fixed panels sit closer to the middle, since you can't turn towards them.
- The right panel lists the whole enemy fleet, like the page. Rows can be picked.

Phase 1.6 step 3 built and merged, NOT yet seen by him on the headset:
- `lib/style.js`: palettes (`PAL`) and `build(name, fn)`, which makes a ship as two draws (paint and ink) with one shared geometry per ship type.
  It uses the Kestrel's `paint` and `inkMaterial`. Shapes are in `lib/ships.js`: `reluctant`, `gunboat`, `lastOrders`, `brakk...`. Hit sizes and stats are unchanged.
- `lib/effects.js`: fireballs, star flashes, smoke. Pooled, at most three draws.
- HUD and page panels: green CRT for us, amber for them, with scanlines.
- Emulated Quest, both eyes: battle 330 draws (was 366) and 129k triangles (was 88k).

## Files
- `kestrel/`: the shared mecha, see above
- `index.html`: session, input, HUD content/actions (`hudState`, `HUD_ACTIONS`), audio, combat simulation
- `lib/hud.js`: draws and places the VR HUD, pointer hits; all positions are in `FIXED` and `PINNED`
- `lib/page.js`: the page UI for players without a headset (fleet lists, help, end card, tooltip)
- `lib/hangar.js`: the life-size Kestrel view
- `lib/ships.js`: ship, station, turret, shield and bar builders
- `lib/style.js`: Mk I palettes and the two-draw ship builder; `lib/effects.js`: explosions
- `lib/scenery.js`: Earth, Moon, Sun, debris
- `tools/sim.py`: headless battle balance simulator (setup in its header)

## Status (26 Dec 2026)
Phase 1.5 is merged to `main` (26 Dec 2026). Tested in headless Chromium and an emulated
Quest 3 (`iwer`): entering VR, both views, Recenter, exit. NOT yet tried on the real headset.

Phase 1.7 step 1, the HUD, is merged to `main` (26 Dec 2026). It passed an emulated
Quest 3 test of every button. Frame rate and text size are NOT checked on the real headset.
- Replaces the wrist panel. Both controllers can point. Fleet rows act like the ship itself.
- Fixed to the head since 27 Dec 2026, see above (or Pinned; Recenter brings it back).
- Pinned in tabletop view, the command bar stands behind the table, because at the bottom it
  would cover his own fleet. This differs from the mockup.
- Viewpoints (Phase 1.7 step 2, merged 26 Dec 2026): Options > Stand on > Station or Mothership,
  or the View button on the page. The battle is 3x bigger there (`VIEWS`, `placeRide`, `tickRide`).
  The player never turns and the ship steers underneath; movement is damped and capped at
  3.3 m/s. Losing the ship returns to command view. Size, eye height and comfort are guesses
  until he tries them. The mecha viewpoint waits for the Phase 1.6 Kestrel.
- Options (view, follow/pinned, size, sound) save in `localStorage` as `oblivion.hud`.

Browser play, merged to `main` (26 Dec 2026). Tested in headless Chromium with mouse, keyboard
and touch at desktop and phone sizes, plus an emulated Quest 3. NOT tried on Safari, Firefox or
a real phone.
- Both fleets listed with shield/hull bars; rows act like the ship itself (`pressHud`).
- Help card on first visit (`oblivion.helpSeen`) that holds the battle; end card; ship names on hover.
- Pause (page only, `paused`): orders still work while paused. Entering VR always unpauses.
- Shortcuts are in `KEYS`, buttons in `BUTTONS`. Scroll zooms the lens when standing on a ship.
- `iwer` 2.10 needs `installRuntime({ forceInstall: true })` in the emulated headset test.

What changed in Phase 1.5:
- All seven Phase 1 bugs fixed (headings after Recenter, single-ship attack, dock choice,
  Focus/All Attack leaving docked ships alone, audio listener, Restart leak, VR start).
- Tabletop view is an OPTION, not the default: button on the page bar and in the HUD Options,
  saved in `localStorage` as `oblivion.view` (`bridge`, `table`, `station` or `mothership`). See `VIEWS`/`placeView`.
- Unit counters (`COUNTER`) and a Corvette per side: fighters beat motherships, corvettes
  beat fighters, motherships beat corvettes.
- Sky (Earth, Moon, Sun, debris, stars, lights) is one group, 20x bigger, that follows the
  camera and turns with the battle, so nothing can reach the planet. Its materials need
  `fog: false`.
- The Mothership can be selected: attack, move (it then holds position), or fall back to
  the Station. It can't dock. `hold` is cleared by any attack order.
- Shots lead their target. Losing the Station is defeat.

`battleRoot` can be moved, turned and scaled. Simulation code is battle-local: use
`faceDir` for headings, `battleRoot.localToWorld` before any `lookAt` or sound position.

## Balance
120 battles per approach, 15 minute cap, `tools/sim.py`. Knobs: `DMG`, `ENEMY_DMG`.

| Approach | Win | Loss | Unfinished | Median |
|---|---|---|---|---|
| Do nothing (Phase 1: 14% win, 86% unfinished) | 18% | 82% | 0% | 161s |
| Focus mothership once (was 52% win) | 0% | 100% | 0% | 139s |
| Focus fighters one by one (was 91% win, 7 min) | 28% | 72% | 0% | 170s |
| Use counters and dock hurt ships (new) | 100% | 0% | 0% | 123s |

The last row is a bot that re-orders every 2 seconds, so a person will win less often.

## Decisions (25 Dec 2026)
- Tabletop is an option, not fixed.
- His only change to the suggestions was the tabletop one, read as a yes to: unit counters, and trimming Phase 2 to one raid
  sector, one resource and the retreat alert (no three currencies or Mk II/III yet).
  Mechas came back in later that day as a fighter mode, Phase 1.6.

## Next steps
1. Feedback from Daren's friend on browser play, and Daren's headset verdict on the head-fixed HUD and the Mk I restyle.
2. HUD mockup, for reference: https://claude.ai/artifact/PKjRTX7Fa3W9T5t8nz5nZg
3. Last viewpoint: his own mecha in the battle, once step 4 gives us a mecha.
4. **Now:** Phase 1.6 step 4: different stats per Kestrel mode and the MODE button (VR and page), then re-run `tools/sim.py` and show him the numbers.
   Then step 5, the Spaghetti Salvo. The Brakk fighters' claw-out assault form is still to do.
5. Trimmed Phase 2.

Later, not urgent: a richer star field (he finds this one too simple and boring).
