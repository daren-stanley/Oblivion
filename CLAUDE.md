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
- `lib/tree.js`: what unlocks what; `tree.html`: the viewer and editor
- `lib/units.js`: every unit's stats and the heroes; `lib/state.js`: the save, resources and salvage tables
- `lib/keel.js`: how the base grows, ten steps of shapes, see "The Keel in ten steps"
- `lib/base.js`, `lib/rooms.js`, `lib/home.js`, `lib/homepage.js`, `lib/station.js`: the base between battles, see "The base in the game"
- `lib/ships.js`: ship, station, turret, shield and bar builders
- `lib/style.js`: Mk I palettes and the two-draw ship builder; `lib/effects.js`: explosions; `lib/missiles.js`: the Spaghetti Salvo
- `lib/colonies.js`: colonies, attack sizes, Hyperdrive, repairs, raids on your station; `lib/story.js`: every line of story and radio
- `lib/scenery.js`, `lib/places.js`, `lib/planets.js`, `lib/bake.js`: the sky, see "Skies"; `mockups/atlas/`: every place, to look at
- `lib/tactics.js`: formations, heights and which side a shot hits
- `tools/sim.py`: headless battle balance simulator (setup in its header); `tools/campaign.py`: whole campaigns, to check nobody gets stuck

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
- Magpie One is a pilot, flying your first Kestrel. Shot down: 5 minutes of real time, also while the game is closed; the Kestrel is lost too (see Command depth).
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

## Command depth and a fleet you keep (27 Dec 2026, built and merged; NOT yet seen by Daren on the headset)
He picked benchmark points 1, 3, 5 and 6 (`docs/BENCHMARK.md`). His brief for 6: **the pilot is the hero**, who gives the Kestrel they fly buffs and
needs time to recover if defeated; **Kestrels have to be built again once lost**. Everything else here (numbers, Corvettes too, wrecks, spares) is Claude's proposal.
- `lib/tactics.js`: where a ship in formation should be (`attackPoint`, `moveSlots`) and which side a shot hits (`sideHit`). Numbers are in `lib/units.js`:
  `STANCES`, `FORMATIONS`, `HEIGHTS`, `ARMOUR`, `BUILD`, `PATCHED`.
- **Groups:** `st.selected` is a list. Picking adds ships, picking again removes; an order clears the selection. Kestrels and All ships buttons select in one press.
- **Formation, stance, height** are set per ship (`s.form`, `s.stance`, `s.height`), by buttons that step through three choices: the selected ships, or the whole fleet
  if none are selected. They reset each battle. The enemy always flies loose, steady and level for now.
- Loose and level is the old flying (weaves, full dodge). Anything else holds a place with its nose to the enemy (`s.inLine`) and keeps 60% of its dodge.
- **Armour:** front 0.85, side 1, rear 1.35. Brakk top 0.75, belly 1.35; pirates the other way round. So the right height depends on the enemy. Yellow sparks mark a soft spot.
- Battle space is now 19 units high (`SPACE`). Thin posts to the grid show each ship's height (one draw).
- **Fleet:** the save holds `fleet` (Kestrels up to 5, 3 fly; Corvettes up to 2, 1 flies; the rest are spares). A loss is saved at once. The Mothership always comes back.
- **Never a dead end:** patched-up wrecks (70% hull and shield) fill empty places for free, and after a defeat the crew gets hull metal from your own wrecks. Without both, one
  bad battle was a trap in `tools/campaign.py`. Run it after any change to prices or salvage.
- VR command bar has a second row on top; the Base panel has a Fleet tab, open by default. Ids: `kestrels`, `everyone`, `tactic:form|stance|height`, `build:fighter|corvette`.
- Keys: G Kestrels, X all ships, Q formation, W stance, E height.
- `index.html` stamps all modules with one `VER`; a module that imports another must pass its own `new URL(import.meta.url).search` on, or a cached old file can break the game.
- Tested on the page (desktop, phone) and by trigger in an emulated Quest 3: 326 draws and 129k triangles for both eyes.

Wins with the "counters and dock" bot after 15 wins and no upgrades, hero flying, 40 battles each (so give or take 15 points):

| Whole fleet set to | Brakk | Pirates |
|---|---|---|
| Loose, steady, level | 58% | 42% |
| Right height (below / above) | 90% | 90% |
| Wrong height | 65% | 42% |
| Wall at the right height | 98% | 85% |
| Arrowhead, level | 72% | 55% |
| Evasive | 75% | 72% |
| Aggressive | 70% | 28% |

A fresh fleet with no tactics is close to before: do nothing 44% / 51%, fighters one by one 72% / 58%, counters and dock 100% (100 battles, Brakk / pirates).
Campaign of 20 battles: a good player wins all 20 with about 44 upgrades (48 before rebuilding cost anything); a fair one about 11 of 20; from 15 wins with nothing left, a good one is back to full strength in about 3 battles.

## Calls for help, easy home raids and the story (27 Dec 2026, built and merged; NOT yet seen by Daren on the headset)
His brief: attacks on Earth are always light, with **one attacker fewer than defenders**: easy with the fleet home, lost without it. **When the Mothership's hull reaches 1 the
battle is forfeited**: salvage lost, survivors limp home, Mothership at minimum hull. The first upgrade, as a tutorial, is a **Hyperdrive**; then colonies in Earth orbit call for help, the
Kestrels dock inside the Mothership and jump there, and a saved colony may give extra. Your own base can only be raided after 2 assists, and rarely. Claude chose everything else here.
- **This replaces older notes above:** a defeat no longer keeps 25% or gives hull metal from wrecks, fleets no longer alternate, and `nextFoe` and `LOSER_SHARE` are gone.
- Flow: story (first visit) > first raid > `goHome()` (peace: `st.peace`, Base screen open) > Fit > `sendAid` > `jump` > `startBattle({ mission, arrive })` > end card > `goOn`. `begin()` decides where a visit starts.
  Missions come from `raidMission` and `aidMission`; Restart replays `st.mission`. Until the Hyperdrive is fitted, "Stand watch" gives another raid and the tech tree is locked.
- Home raid: 3 fighters and a Corvette, no Mothership. Calls: three at a time, `TIERS` light, fair, heavy, severe, opening after 0, 1, 3 and 10 saved colonies.
- **Safety net:** each defeat (`rough`, 0 to 2) makes the lightest call smaller. Without it, `tools/campaign.py` found players who could never recover.
- Mothership hull after a forfeit mends free in 4 minutes, or at once for up to 60 Energy; she can't jump under 25%. After any other battle she is whole again.
- Raid while out (`HOME_RAID`): 15% per assist, alarm 20 to 45 s in, 75 s to react. Jump home (colony abandoned; damage and salvage come along), or win first and jump after. Too late: a quarter of all stores gone.
- The Corvette comes along on a jump. The same battle can be restarted for free, as before.
- Three colony shapes in `lib/ships.js` (farm, yard, ring). Radio: `say(key)`, text only; lines marked `once` are saved as heard. The story can be replayed from Help or VR Options.
- "Start a new game" is on the page's Base card only (asks twice).
- Tested on the page (desktop, phone), with an old save, and by trigger in an emulated Quest 3 from story to repair: 268 draws and 118k triangles for both eyes in the first battle.

Wins, hero flying, 40 battles each (home raid at 0 wins: 20), Brakk / pirates, `python3 tools/sim.py 40 brakk:fair`:

| Approach | First battle before | Home raid now | Light | Fair (2 wins) | Heavy | Severe (12 wins, some upgrades) |
|---|---|---|---|---|---|---|
| Do nothing | 44% | 95% | 98 / 98% | 52 / 50% | 38 / 48% | 0 / 0% |
| Focus mothership once | - | 95% | 100 / 95% | 40 / 42% | 2 / 0% | 0 / 0% |
| Focus fighters one by one | 72% | 100% | 100 / 100% | 100 / 95% | 58 / 65% | 5 / 0% |
| Use counters and dock | 100% | 100% | 100 / 100% | 100 / 100% | 100 / 98% | 82 / 55% |

Last Orders alone against a home raid: lost 20 of 20, after about 86 s. Corvettes decide the difficulty: a Mothership and 3 fighters without one lose to a player who does nothing.
Campaign of 20 battles: good player 16 to 19 wins and about 38 upgrades, fair 14 to 15 and about 19, poor 14 to 16 and about 13. Nobody gets stuck, also from a broke save.

## Homeworld benchmark and opening story (27 Dec 2026)
His friend calls Homeworld the benchmark for RTS battles. `docs/BENCHMARK.md`: ten criteria. 1, 3, 5, 6 and 8 (story by radio, as text) are built; 7 (capturing ships) and 10 (music, voices) are not.
`docs/STORY.md`: approved with his two changes and built, see above.

## Base, resources and a gentler start (27 Dec 2026, scope decided, nothing built)
Scope: https://claude.ai/artifact/TqZVccjyP51wKghBaLALaz (a Claude Doc: read it first, it has the rooms, unlock steps, limits, prices, times and crew numbers).
**Version 1: "I really like it"** (28 Dec 2026), with additions, now in version 2, waiting for his verdict: `mockups/base/` (`station.js` the six-room model, `flow.js` the visits, prices and rules, `index.html` the page, `shot.mjs` pictures).
Play it at https://daren-stanley.github.io/Oblivion/mockups/base/ or as an artifact (https://claude.ai/artifact/V6haPmeKXzeHjDXXCT9CAi). No game code until he approves it.
- It plays through the first six visits home plus "Later"; battles are skipped with average salvage, and jobs run 10x faster (`SPEED`). `T.F` in the console is the logic.
- Uses the game's own ships, prices and stats. `station.js` can move to `lib/` when the base is built: rooms are separate models with their own light, glow, hit box and name spot, 5 draws each at most.
- Differs from the doc; he raised no objection: (a) the Stores and Living Quarters are expanded in their own rooms, not in the Workshop; (b) battle 4 is against pirates, otherwise the first expansion (60 Stubbornium) can't be paid at home 4;
  (c) the Kestrel rebuild is offered from home 2, not home 1; (d) finishing a full repair at once costs 15 Energy for a Kestrel, 30 for a Corvette, 60 for the Mothership; (e) the base opens turned to its newest room.
- Seen in the mockup: with the 30 minute first expansion, one more win after home 5 fills Crabonite, Kaboomite, Zoomium, Iridium and Gold, and the rest drifts away. So size 2 of the Stores takes 5 minutes (Claude's choice, he didn't object).
- **His additions (28 Dec 2026):** (1) the base needs power: what it makes and what it uses is the primary information on the base HUD, the excess tops up Energy, and every base upgrade uses a little more;
  (2) the base itself grows from basic to a fortress that travels through space, hunting for a new home; (3) calls for help are a ticker scrolling across the top of the screen; (4) HUD menus further out, they were too invasive; (5) thumbsticks move the battle or base.
  (4) and (5) are built in the game, see the next section. (1) to (3) are in the mockup; numbers, names and rules are Claude's proposals:
  - Power (`power()` in `flow.js`): 4 sizes of solar panels make 12 / 18 / 26 / 36 a minute. Use: 3 for life support, 1 per lit room, 2 per expansion. Short of power, stored Energy drains; at zero, jobs take twice as long. Never stops a battle.
    Taught at home 6, a new step in the scope: before that there is always a small surplus. It replaces the fixed 4 a minute, so the Energy economy needs `tools/campaign.py`.
  - Classes (`CLASSES`): Outpost, Starport (1 day), Citadel (2), Ark (4), Wandering Fortress (7). From Ark on it has engines and leaves Earth; the mockup has three sample skies. Our own design, never the Macross ship: no humanoid shape, no arms. Models are in `station.js` (`grow`).
  - Consequences to design before the Ark is built: raids on Earth and "home" move with the base, colonies come from the current system, and what the search for a new home ends with.
- The ticker is not in VR yet. When built: slow, high in the view, stops while pointed at, and picking a call opens it.
His decisions: (1) upgrades are one step, and every ship of that type then has it; (2) anything over a storage limit is lost for good; (3) timers, about 1 minute at first,
growing to many hours or even days; (4) Living Quarters house crew: ships without an available pilot stay docked and can't fight; (5) rooms are picked from outside the station for now;
(6) one new thing per step, then see how it feels. All numbers in the doc are Claude's proposals.
(7) shot-down crew recover in 2 minutes, and **escape pods** fly them back to the Mothership; (8) each saved colony sends one volunteer; (9) no "bar regulars" rule: crew are never gone for longer than 2 minutes;
(10) **the biggest penalty for a bad battle is hardware repair and rebuild time**: wait for full hulls before answering an SOS, or go in with half hulls and risk it; (11) missiles in space with fading contrails.
Claude's additions for (10), in the doc: hull damage lasts between battles, calls get a deadline (8 minutes of play; without one, waiting is free), Energy finishes a repair at once, free wrecks fly at half hull
(`PATCHED` is 0.7 today), and docking in battle mends hull only up to half (today it mends fully, which would dodge the penalty). Magpie One stays at 5 minutes. Check all of it with `tools/sim.py` and `tools/campaign.py`.
His answers, 28 Dec 2026: **8 minutes for an SOS is right; missiles come right after the calm start; Recenter works after a full refresh** ("must have been me"), so there is no recenter bug to fix.
His headset feedback: the screens after the first battle were overwhelming, so he has not jumped yet.
His brief: feed the player things gradually; first a summary of what was gained and what it is for; a resource card where the enemy list sits, outside battle;
storage limits raised by expanding the base; an intro to the base; rooms (hangar, labs, living quarters, workshop...) that are picked one by one and open their own options.
- Found in the code: in VR `tickPage` calls `goOn()` at once, so the result card is skipped and the full Base panel opens.
- Order: mockup, calm start, missiles and contrails (the Spaghetti Salvo), the base, limits with timers and repairs, crew with escape pods and bigger fleets. This comes first, and replaces step 4 below.

## Thumbsticks and a wider HUD (28 Dec 2026, built and merged; NOT yet seen by Daren on the headset)
- `lib/sticks.js`: left stick pulls, pushes and slides the battle; right stick turns it, up and down raise or lower it. Limits in `REACH`. Works in Command and Tabletop, in battle and at home. Recenter, a new battle or a new view resets it.
  The sky does not turn with it (`turned` in `index.html`), so there is a still horizon against motion sickness. Standing on a ship, the right stick turns in 30 degree steps and the left does nothing.
- HUD: `WIDE` in `lib/hud.js` puts the fleet panels 33 degrees out and higher, the command bar lower, all about 10% smaller. Panels fade to 60% after 2 s without being pointed at. Options > Spacing > Close brings the old layout back.
- Tested in an emulated Quest 3 (distances, limits, every stick direction, all views), and the page still works. Speeds, comfort and lens sharpness at 33 degrees are guesses until he tries them.

## The base in the game (28 Dec 2026, built and merged; NOT yet seen by Daren on the headset)
He approved mockup version 2 and asked for it in the game "for real testing", with six additions. **This replaces older notes above** on the Base screen (`baseState`, tabs), `PATCHED`, `BUILD`,
free hull after a battle, `YARD`, the end card, the fixed fleet of 3+1 and solar 4 a minute.
- **His additions:** (1) base name and all Magpie names are chosen in the opening story, and can be changed later; (2) a wreck shows a W: KF-1 Kestrel 2 becomes KF-1 Kestrel 2W; (3) crew names in the battle HUD;
  (4) pilots who survive a won battle gain experience, each level adds a little accuracy; (5) later Kestrels need a minimum pilot level; (6) accepting an SOS goes to the Hangar, pick the units, then jump.
- Files: `lib/base.js` rules (pure, on a save), `lib/state.js` storage, `lib/rooms.js` what every screen says as plain data plus `press(id)`, `lib/homepage.js` draws that as HTML, `lib/hud.js` draws the same in VR
  (`ITEM`, `drawRoom`, `drawCard`, `drawNames` with a letter keyboard), `lib/home.js` the 3D base with name tags and berths, `lib/station.js` the models (moved from the mockup, which still uses it). **Change texts and buttons in `rooms.js` only.**
- `atHome()`: peace, no jump, no story. `tickHome` replaces `tickBattle` there. Ships at home are the same entities, in berths; `unitsOf(ids)` makes a battle's ships from the save.
- Save v2: `ships` (id, model, n, hull, wreck), `crew` (name, on, out, xp, hero), `jobs`, `size`, `solar`, `cls`, `names`. Old saves are converted in `clean()`. `advance(s, seconds)` runs power, jobs, repairs and recovery, also for time away.
- One new thing per visit: `step(s)` and `NEWS`. The first three calls are fixed (`freshCalls`) so the salvage pays for what opens. Before the Living Quarters open (home 5) nobody needs time to recover.
- **Claude's numbers and rules, to check with him:** levels need 2, 5, 9, 14, 20, 27, 35, 44, 54 experience; a battle gives 1 (raid, light) to 4 (severe); +1 accuracy a level; Corvettes use their crew's average.
  KF-2 Kestrel: pilot level 4, from 5 saved colonies, firepower +15%, hull and shield +20%, speed +10%, its own colours. The Mothership has room for 5 (a Kestrel 1, a Corvette 2; Starport 7).
  Ships left behind add 20 s each to the time the base holds out in a raid, and join the fight if he jumps home. Docking in battle patches up to half hull. Rebuilding a wreck takes 40% of a new ship's time. Solar 14/20/28/38
  (the mockup's 12 could leave a base at zero Energy for good). Citadel: raiders stay away. Ark and Fortress can be looked at but not built ("Not yet"): see the consequences listed above.
- `?fast` in the address makes jobs, repairs and power 20 times faster, for testing.
- **Bug fixed, old:** in VR `placeView` ran `orbit.update()`, which moved the camera off the head before everything was placed. Probably his earlier Recenter complaint. Never call `orbit.update()` while presenting.
- Tested with `tools/play.mjs` (new: plays and takes pictures; `VR=1` for an emulated Quest 3, `SAVE=` for any save) on desktop, phone and Quest: story to second visit, every room, raid while out, restart, new game, an old save.
  Emulated Quest, both eyes: battle 158 draws and 149k triangles, home 140 draws and 148k.

| Fair call, 30 battles | 3+1, full hull | Pilots level 8 | 5 Kestrels, no Corvette | Everyone at half hull |
|---|---|---|---|---|
| Do nothing | 63% | 90% | 87% | 13% |
| Focus fighters one by one | 97% | 100% | 97% | 53% |
| Use counters and dock | 100% | 100% | 100% | 100% |

Campaigns of 14 battles with 5 minutes at home in between (`tools/campaign.py`): good player 11 to 13 wins, fair 10 to 13. A poor player with only wrecks and empty stores wins about every other battle and climbs back.

## The Hangar's list and the Spaghetti Salvo (28 Dec 2026, built and merged; NOT yet seen by Daren on the headset)
- **Hangar (his request):** opens on a list of every ship with its state (Ready, Mending, Patching, Wreck, Crew back, No pilot), hull and crew. Picking one opens its page, the arrows still step through the ships, and "‹ All ships" goes back up.
  In `lib/rooms.js`: `ui.bay` is null for the list; `fleetList`; ids `craft:ID` and `fleet`. Any panel can have a `back` button in its header (page and VR). Pressing the Hangar button on a ship's page also goes up.
- **Salvo:** `lib/missiles.js` moves and draws them (`swarm` in `index.html`), numbers are `SALVO` in `lib/units.js`. Two draws while flying or fading. Trails are pooled pieces, written once, that fade and drift in the shader.
  Hits are rolled at launch as for bolts (`roll`), and `strike` does the damage of both. Ours leave white smoke, theirs orange.
- Rules, all Claude's proposals: the Salvo button (key S) fires the selected Kestrels, or all of them, at the picked enemy, else their own target. 8 missiles each, 1.4x Firepower, 30 s to reload, range 16 (bolts 13). Out of range they are armed and fire on arrival.
  Enemy Corvettes fire 6 by themselves, only in attacks with a Mothership (Fair and up), so home raids and light calls are unchanged.
- `SALVO=1` for `tools/sim.py` presses the button. Emulated Quest, both eyes, two salvos in the air: 306 draws, 137k triangles. Real frame rate with smoke close to the eyes is NOT checked (standing on a ship is the hardest case).

| Wins, 30 battles, Brakk / pirates | Fair before | Fair, button unused | Fair, button used | Heavy, unused | Heavy, used |
|---|---|---|---|---|---|
| Do nothing | 60% and 83% | 47 / 60% | 80 / 73% | 40 / 30% | 60 / 50% |
| Focus fighters one by one | 97 to 100% | 100 / 90% | 100 / 100% | 63 / 40% | 73 / 80% |
| Use counters and dock | 100% | 100 / 100% | 100 / 100% | 100 / 97% | 100 / 100% |

## Evasion, torpedoes, flak and the ace's big salvo (28 Dec 2026, built and merged in three steps; NOT yet seen by Daren on the headset)
His friend's ideas, plus Daren's formula (hit chance = Accuracy - Evasion). His verdict on shields: a mistake for fighters. **This replaces older notes above** on Maneuver, `hitChance`, `DODGE`, `COUNTER` and small ships' shields.
Agreed with him: small ships lose shields, Mothership and station keep theirs; a floor of 10% to hit instead of a cap on Evasion; one torpedo each, dock to rearm; Corvettes as flak escorts; no hidden multipliers. The numbers are Claude's.
- **Evasion** (`EVADE`, `hitChance`, `MIN_HIT` in `lib/units.js`; `dodge`, `cover`, `roll` in `index.html`): a pool in points, `s.evade`. Every shot fired at a ship drains it, hit or miss: fighter 4, Corvette 6, Mothership 2, station 3. 3 points a second come back, all the time (Evasive stance 6).
  The blue bar is the shield of a big ship or the evasion of a small one. Holding a place in formation still leaves 60%. Kestrel 60 as a jet, 40 in WADDLE, 20 as a Brawler; Corvette 25.
- **Firing angles** (`ARC`, `bears` in `lib/tactics.js`): jet 90 degrees, WADDLE 180, Brawler 360. In practice the last two are much alike, since a Kestrel on its feet turns to face its target. Jets on both sides fly attack runs (`attackRun`): dive, break off, come round. Bigger ships have turrets.
- **Torpedoes** (`TORPEDO`, `tickTorpedo`): 40x Firepower, at Motherships and stations only, flies by itself in range, 3 flak hits to shoot down. ◆ by the pilot's name: loaded. Docking loads one in 5 s. Enemy fighters bring theirs only in attacks with a Mothership, and never rearm.
- **Flak** (`FLAK`, `tickFlak`): Corvettes, and Kestrels as Brawlers, shoot at the nearest incoming missile, torpedoes first. `swarm.nearest` and `swarm.hurt` in `lib/missiles.js`.
- **Ace** (`GRAND`): 24 missiles, half at her target and the rest at everyone in reach. Loads only in the dock (7 s). The others keep 8 missiles and 30 s.
- `SEEK` is only whom the enemy prefers to attack; `SEND` is the "best attacker" hint. Neither changes damage.
- Old saves: Shield and Maneuver levels of small ships become Evasion, any spare ones Integrity (`keepLevels`), a job under way too. The first Evasion level costs 35 Crabonite and 12 Zoomium, so the first visit to the Labs can still pay for it.
- Bug found by `tools/campaign.py` and fixed: jumping home crashed after step 1. Run it after every change to battle code, `sim.py` never jumps.
- Emulated Quest, both eyes, 40 missiles in the air: 300 draws, 159k triangles.

| Wins, before / now (20 to 30 battles) | Fair, Brakk | Fair, pirates | Heavy, Brakk | Heavy, pirates | Severe after 12 wins |
|---|---|---|---|---|---|
| Do nothing | 60 / 100% | 53 / 100% | 37 / 45% | 23 / 15% | 3 / 0% |
| Focus mothership once | 30 / 70% | 30 / 45% | 3 / 0% | 0 / 5% | 3 / 0% |
| Focus fighters one by one | 100 / 100% | 93 / 100% | 70 / 55% | 33 / 60% | 33 / 10% |
| Use counters and dock | 100 / 100% | 100 / 100% | 100 / 100% | 100 / 100% | 100 / 100% |

Fair is easier than it was; Severe is harder without good orders. The last bot now also docks for torpedoes and loses 0.1 to 0.6 ships a battle (was 0.4 to 1.2).

## Poses, Labs dots, tech tree and design book (29 Dec 2026, built and merged; NOT yet seen by Daren)
His brief: "the game is in a nice place now", focus on graphics. (1) Brawlers must look less like statues; poses get bolder as pilots and Kestrels improve; he sent a photo of a toy for the mood (it is a real Macross machine: mood only, never copy it or its red and yellow);
(2) designs for KF-2, KF-3 and so on; (3) designs for how the base grows; dots in the Labs for what he can afford; a tech tree he can view and edit, to set what unlocks what and add ideas.
- **Poses:** `kestrel/moves.js`: `TIERS` Rookie, Trained, Ace, 2 to 4 poses each, blended by a spring; `tierOf(pilot level, ace, mark)`: 2 points Trained, 5 Ace (a point per level above 1, 2 for an ace, 2 per mark). `set(m, aim, act)` in `kestrel.js` and `pack.js`; without `act` nothing changes, so Gold is not affected.
  Fighters aim one-handed as an Ace, lean into a drift and recoil on a shot. Only the Brawler is posed; WADDLE and jet are as before. Costs about 0.04 ms a pose. The Hangar steps through jet, WADDLE and the three tiers.
- **Labs:** a dot on every upgrade and ship tab he can pay for, five small pips for the level; the Workshop has dots too. `dot`, `pips` on a row, `dot` on a tab, in both `homepage.js` and `hud.js`. `page: true` on an item leaves it out in VR.
- **Tech tree:** `lib/tree.js` holds what unlocks what (`TREE.needs`, `TREE.ideas`); `missing`, `lockText` and `canImprove` make the game obey it. It starts empty: until he decides, every upgrade is its own ladder of five and nothing depends on anything else, as before.
  `tree.html` (https://daren-stanley.github.io/Oblivion/tree.html, and a button in the Labs on the page): View and Edit. Edits are kept in `localStorage` `oblivion.tree` and work in the game on that device only.
  "Copy for Claude" gives a text he pastes in chat: **put its JSON in `TREE`** to make it permanent, then run `tools/campaign.py` (a bad lock can stall the first visits). Ideas never block anything. In VR there are pips and "Needs ... first", no tree view.
- **Design book:** `mockups/designs/` (https://daren-stanley.github.io/Oblivion/mockups/designs/), waiting for his verdict. `kestrel/designs.js`: KF-2 Hobby (bruiser, green and orange), KF-3 Merlin (blades, slate and coral), KF-4 Peregrine (four wings, white, graphite, cyan light), all on the same skeleton,
  `packKestrel({ design })`, 20 to 22k triangles. `mockups/designs/stages.js`: the growing base, see below. Names, looks and stat hints are Claude's.
  **His verdict on the base (29 Dec 2026): the bird (Ark and Fortress) "looks awful". The base respects normal mecha conventions; only the fighters carry the bird theme.** This holds for every ship and station from now on.
  His verdict on version 4 (29 Dec 2026): better, but the old station "stuck on top like a cherry" is wrong, and the Ark looked like it should be the last step (the Wandering Fortress, for now) with something in between. He asked for 3 concepts and perhaps 10 steps instead of 5.
  Version 5, waiting for his pick: three concepts of ten steps in `mockups/designs/stages.js` (`CONCEPTS`, `show`). The rooms move or are built in, so nothing sits on top. All end in an armoured carrier with one central hull (never a twin-boom bow, arms or legs, so nobody reads it as the famous one):
  A Keel (rooms in a row on a spine, then plated over; two room moves, steps 2 and 5), B Shipyard (the station builds the ship beside it and moves aboard at step 10), C Walls (rooms never move, armour closes round them). At most 33k triangles and 37 draws.
  Once he picks: ten `CLASSES` with prices and times (today five, 1 to 7 days), what each step gives, old saves (`cls` 1 to 5), and `FRAME`, `FAR`, `BERTH` and the wings and room sizes on the new layouts. Mixing concepts is possible: layers are separate.
  The game still flies the KF-2 as a green Mk I called Kestrel and still uses the old stages in `lib/station.js`. If approved: pass `design` in `buildKestrelFighter` (check hero `repaint`), rename in `base.js` and `tree.js`, move the stages into `station.js`, and adjust `FRAME`, `FAR` and `BERTH` in `home.js`.
- Gold's copy of `kestrel/` now also needs `moves.js` and `designs.js` (kestrel.js imports the latter): check `tools/kestrel.sh` there before refreshing.
- Tested on the page (desktop, phone) and in an emulated Quest 3: battle 296 draws, 153k triangles; Labs 130 draws.

## Skies (29 Dec 2026, built and merged; NOT yet seen by Daren on the headset)
**He picked base A, The Keel** (ten steps). His brief for this: units look great, now the scenery needs a real wow effect like Homeworld's, that carries through to the solar system (interplanetary engines) and
the whole galaxy (warp); plan it now and build something jaw-dropping for first-time players. The plan is "Skies and travel" in `docs/SCOPE.md`; tiers, places and names are Claude's proposals.
- **The opening acts out the story** (`BEATS` in `lib/scenery.js`, one entry per line of `STORY.OPENING`; keep them in step): whole Earth, Gate, fleet lamps out, the crust breaks (`sfxBreak`), ash, the Sun behind the Earth, sunrise. Skipping settles into the present in a few seconds.
- **Earth** is one model for both whole and broken: the shell round the wound (mid Atlantic) is cut into 96 pieces that fit exactly; `open` 0 to 1 moves them, `ash` 0 to 1 is the eleven years. Coastlines: `lib/land.webp`, from Natural Earth (public domain).
- **Places** are data (`lib/places.js`): sky colours, Sun, bodies, rubble, Gate, dead fleet, light on the ships. A colony's id is its place's id, so every call has its own sky. `scenery.go(place)` changes it behind a hyperspace shell; `jump` starts it. `wild(n)` makes a system from any number.
- **Cost:** skies (1024 a side) and planets are painted once into cube maps, one face per frame while travelling, so drawing them is 1 to 5 texture reads a pixel. Shaders write screen colours directly. The viewer is always at the sky's origin.
  Emulated Quest, both eyes: battle 274 draws, 195k triangles (was 296 and 153k); home 144 draws, 196k; opening 30 draws. **Frame rate on the real headset is NOT checked.** If it drops: Options > Scenery > Light hides ring dust, embers, small rocks and dead ships. Next cuts: `FACE`, then the Earth's cloud reads.
- On the page the sky is tilted down (`scenery.tilt`), because the camera looks down on the battle; never in VR. In VR the opening's Earth stands higher (`stand`) and the words hang below it.
- The ships' key light follows the place's Sun but always comes a little from the front. Keep places dark enough in the middle to read ships: Bonfire Works had to be calmed for that.
- **Star atlas** `mockups/atlas/` (https://daren-stanley.github.io/Oblivion/mockups/atlas/): all places of all three tiers, and the opening. `tools/atlas.mjs` takes pictures of it. `?sky=0.5` in the game paints at half size; the simulators use 0.05.
- Tested on the page (desktop, phone), by a full jump, for leaks over repeated trips, with `sim.py` and `campaign.py`, and in an emulated Quest 3.

## The Keel in ten steps, and the planets (30 Dec 2026, built and merged; NOT yet seen by Daren)
His request: "build the base steps and the next thing on the list". **This replaces older notes above** on the five `CLASSES`, `FAR`, the Citadel and "Not yet". Numbers, names and perks are Claude's proposals.
- **Files:** `lib/keel.js` shapes (`LAYERS`), where the rooms stand (`SPOTS`) and the solar wings; `CLASSES` and `PERK` in `lib/base.js` for prices, times and what each step gives. `lib/station.js` keeps the rooms; its `grow(cls, solar)` moves them. The design book uses `keel.js` too,
  and a frozen copy of the old station in `mockups/base/station.js`. The old base mockup page itself has not loaded since the Skies change (it still uses the old scenery call); the game replaced it.
- **Steps** (time; what it gives): 2 Spine (2 h; 4 beds), 3 Lifeline (6 h; power, stores +25%), 4 Tug (12 h; the planets), 5 Skeleton (1 day; room for 7 on a jump), 6 Hull (1.5; 4 beds), 7 Armour (2; no raids while out), 8 Ark (3; room for everyone, 10), 9 Warship (4; repairs twice as fast), 10 Wandering Fortress (7; +1 experience a win).
  Still offered from 6 saved colonies on (`step` 7). All ten can be built. **Home stays at Earth for now**, also with engines: whether it travels is his decision, see Next steps.
- **Save v3:** old sizes 1 to 5 became steps 1, 5, 7, 8, 10 (`OLD_CLS`), so nothing paid for is lost; a tech tree edited on his device is converted too (`v` in `lib/tree.js`).
- **Looking at it:** from step 2 the base is seen from three quarters (`SIDE`), and on the page the camera flies to the room that is open (`focus` in `lib/home.js`). In VR it stands further away or is smaller on the table (`placeHome`), and never moves towards the player. `FRAME`, `BERTH` per layout.
  A raid on the base shows the grown base, small and side on (`buildStationCore(cls, solar)`); hit size is unchanged.
- **Planets:** `COLONIES` with `far` (Red Kettle at Mars, Loose Change in the Belt, The Storm Cellar at Jupiter, The Ring Road at Saturn, The Far Shed at Neptune), three new shapes in `lib/ships.js` (`domes`, `rock`, `skimmer`). With the Tug the second call is always from beyond the Moon.
  They open one at a time, in order (`first`: the attack on the first visit), wait without a deadline until the first visit, and get one size smaller per recent defeat. Thanks are 1.5 times as much and always hold 2 or 3 Platinum. `s.far`: planets saved.
- New attack **Siege**: Mothership, 4 fighters, 2 Corvettes, only at Neptune and later at any planet.
- Tested on the page (desktop, phone), old saves, a full jump, room picking, and an emulated Quest 3, both eyes: step 10 at home 212 draws and 234k triangles (Outpost was 144 and 196k), a siege with 7 of your ships 378 draws and 197k. **Frame rate on the headset is NOT checked.**

| Siege, Brakk, 20 battles | 3+1 ships, 14 wins, upgrades 2 | 5+2 ships, 20 wins, upgrades 3 |
|---|---|---|
| Do nothing | 0% | 85% |
| Focus fighters one by one | 0% | 85% |
| Use counters and dock | 5% | 100% |

`tools/campaign.py 40 good tug 720` (starts at the Tug, 12 hours between battles, 3 runs): Skeleton after 7 or 8 battles, all planets saved by battle 8 or 9, step 7 or 8 after 40. A fair player gets stuck on Saturn or Neptune when always answering that call (measured before attacks shrank after a defeat); the Earth calls are the way out.

## Next steps
0. His verdict on the ten steps and the planets, headset first: frame rate at step 10 and in a siege, whether a base this long is comfortable to look at, whether prices and times feel right (step 10 is a long way off). Then still open from before: skies and opening, poses, the rest of the design book (KF-2 to KF-4) and the tech tree (his edits, pasted in chat); evasion, attack runs, torpedoes, flak, the big salvo, whether Fair is too easy; Hangar list, base, names, levels; story, jump, raid alarm, groups, formations, thumbsticks. His friend's on browser play.
1. **Decide with him: does home travel?** Today the Tug only throws the Reluctant to the planets. Proposal: from the Ark on, the base can be parked at any planet already saved, with that sky and that planet's calls. Then warp and the galaxy (skies are built), waking the Gate, and how the search for a new home ends.
2. The MODE button, so the player picks a Kestrel's shape (the shapes differ in evasion and firing angle now); the Brakk fighters' claw-out assault form.
3. Last viewpoint: his own mecha in the battle, once Gold's cockpit is approved.
4. The enemy uses formations and heights too; VR sets an exact height by raising the hand.
