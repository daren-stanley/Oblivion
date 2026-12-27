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
  Looks only: no stat differences yet (Next steps, 5). On its legs it stays upright and faces its target. Sound: `sfxChange`.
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
- `lib/units.js`: every unit's stats and the heroes; `lib/state.js`: the save, resources and salvage tables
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

## Heroes, stats and resources (27 Dec 2026, built and merged; NOT yet seen by Daren on the headset)
His brief (hero idea is his friend's): hero units with better stats and a recovery time when beaten; eight stats per unit that the tech tree will upgrade;
Energy from solar panels, invented elements for building, precious metals for chips; elements and metals come from battle debris, with Brakk and human pirates
dropping different things. Between battles the game becomes building the station, the fleet and the tech tree (the tree is built, see below).
All names, numbers, the 5 minutes and the 25% below are Claude's proposals.
- `lib/units.js`: `BASE` stats per faction, `HEROES`, `unitStats(faction, kind, hero, upgrades)`. Upgrades are a share of the base value, e.g. `{ firepower: 0.1 }`,
  made from the save by `techShares`; a hero gets its kind's upgrades. `GEAR` (range, fire rate, regen) is not upgradable.
- Crit damage is the extra: 50% means a critical does 1.5x. Accuracy is the share of shots that hit a target that isn't dodging; the target's Maneuver
  dodges up to 40% of those (`hitChance`). `shootAt` decides hit and crit as it fires: hits curve after the target, misses are aimed past it.
  Before this every ship hit about 96% of its shots; now 52 to 66%, matching the formula.
- Old numbers were multiplied by 10 for finer upgrade steps. `DMG` and `ENEMY_DMG` are gone: enemy strength is in `BASE.brakk` and `BASE.pirate`.
- Magpie One replaces Fighter 1. Shot down: 5 minutes of real time, also while the game is closed, and a standard Fighter fills in from the next battle.
  Black and gold (`livery` in `kestrel/pack.js`), with a star over its bars. Gold doesn't need this change to `kestrel/`.
- `lib/state.js`: the save, `localStorage` `oblivion.save`: resources, solar clock, hero recovery, battles, tech levels. 4 energy a minute, full at 500, also while away.
  Brakk drop Crabonite, Kaboomite, Iridium; pirates Stubbornium, Zoomium, Gold; both rarely Platinum. Banked when the battle ends; a defeat keeps 25%, Restart keeps nothing.
- Pirates are a new enemy with their own ships (`lib/ships.js`, `PAL.pirate`): quicker, more crits, weaker hulls and shields. Fleets alternate per finished battle (`nextFoe`).
- Base screen: `baseState()` feeds the page card (B key) and the VR panel (Base on the command bar). It holds the battle, and opens by itself in VR after a battle.
- On phones Restart is only on the Base card ("New battle"), to keep two rows of buttons.
- Tested on the page (desktop, phone) and in an emulated Quest 3, buttons by trigger: 304 draws and 120k triangles for both eyes in a pirate battle.

## The tech tree (27 Dec 2026, built and merged; NOT yet seen by Daren on the headset)
His choices: one branch per ship type; about 2 upgrades per battle at first, then slower; the enemy gets a little stronger with each win. Prices, steps and the enemy curve are Claude's.
- `lib/units.js`: `TECH` (step and price per stat), `BRANCHES`, `techCost`, `techShares`, `THREAT`. Five levels per stat, 150 in all; the Station has no Maneuver or Speed.
  Every level must change the shown number (rounding can hide small steps): check after changing a step.
- The save holds levels, `tech[kind][stat]`, not shares, so prices and steps can be retuned without touching saves. `state.buy` is the only thing that writes them.
- Upgrades fly from the next battle (`st.tech`, `st.wins` are fixed in `startBattle`). Magpie One gets the Fighter branch.
- The enemy gains Firepower, Integrity and Shield: 5 wins +8%, 15 +21%, 40 +44%, 100 +71%. Defeats don't raise it, so a stuck player can catch up on salvage.
- Winning non-stop and buying the cheapest level first: 4 upgrades after 2 battles, 26 after 10, 48 after 20, 78 after 40, 129 after 100. Iridium and Gold are the limit, not Energy.
- UI: VR Base panel has tabs (Units, then the branches) and element symbols; the page shows full names and the branch above the unit table. ▲ marks a branch where one is affordable.
  Ids `tech:KIND` and `buy:KIND:STAT` go through `pressHud`. The page card is drawn in three parts so the recovery clock can't swallow a tap.
- Tested on the page (desktop, phone) and by trigger in an emulated Quest 3: 332 draws and 129k triangles for both eyes with the Base panel open.

## Balance
120 battles per approach, `python3 tools/sim.py 120 brakk|pirate hero|nohero`. Wins, 27 Dec 2026. Numbers to tune: `BASE` in `lib/units.js`.

| Approach | Before heroes | Brakk, hero | Brakk, no hero | Pirates, hero | Pirates, no hero |
|---|---|---|---|---|---|
| Do nothing | 18% | 38% | 11% | 38% | 9% |
| Focus mothership once | 0% | 8% | 0% | 7% | 0% |
| Focus fighters one by one | 28% | 52% | 14% | 47% | 16% |
| Use counters and dock hurt ships | 100% | 100% | 99% | 100% | 97% |

With the tech tree, hero flying, 60 battles each, Brakk and pirates averaged (`sim.py 60 brakk hero WINS TECH`; upgrades as in the buying order above):

| Approach | 5 wins | 15 wins | 15 wins, no upgrades | 40 wins | 100 wins |
|---|---|---|---|---|---|
| Do nothing | 34% | 41% | 0% | 44% | 65% |
| Focus mothership once | 4% | 9% | 0% | 5% | 12% |
| Focus fighters one by one | 40% | 48% | 1% | 63% | 71% |
| Use counters and dock hurt ships | 100% | 100% | 60% | 100% | 100% |

Battles last about 2 to 2.5 minutes. The last row is a bot that re-orders every 2 seconds, so a person will win less often.

## Decisions (25 Dec 2026)
- Tabletop is an option, not fixed.
- 27 Dec 2026: several resources after all (his brief above). This replaces "one resource" in the next line.
- His only change to the suggestions was the tabletop one, read as a yes to: unit counters, and trimming Phase 2 to one raid
  sector, one resource and the retreat alert (no three currencies or Mk II/III yet).
  Mechas came back in later that day as a fighter mode, Phase 1.6.

## Homeworld benchmark and opening story (27 Dec 2026)
His friend calls Homeworld the benchmark for RTS battles. `docs/BENCHMARK.md`: ten criteria, scored against Oblivion, with a suggested order.
Biggest gaps: groups/formations/stances, height in move orders (`orderMove` keeps the ship's own height), direction of attack, a fleet that persists, capturing ships.
`docs/STORY.md`: draft 1 of the opening and first-battle radio lines. **Neither is approved yet**: get his answers before building either.

## Next steps
0. Ask Daren: story draft (four questions at the end of `docs/STORY.md`), and whether command depth goes ahead of station modules (Claude recommends yes).
1. Feedback from Daren's friend on browser play, and Daren's headset verdict on the head-fixed HUD, the Mk I restyle, heroes and the tech tree.
2. HUD mockup, for reference: https://claude.ai/artifact/PKjRTX7Fa3W9T5t8nz5nZg
3. Last viewpoint: his own mecha in the battle, once step 4 gives us a mecha.
4. **Now:** station modules on the four docks, bought on the Base screen. Decide with Daren first: which modules, what each does, and prices
   (ideas in `docs/SCOPE.md` 3A: Hangar Bay, Refinery, Turret Ring, Warp Gate). Also ask how the tech tree's pace and the enemy's growth feel.
5. Phase 1.6 step 4: Kestrel modes as modifiers on the same eight stats, and the MODE button (VR and page); re-run `tools/sim.py`. Then step 5, the Spaghetti Salvo.
   The Brakk fighters' claw-out assault form is still to do.
6. Trimmed Phase 2 (raid sector, retreat alert).

Later, not urgent: a richer star field (he finds this one too simple and boring).
