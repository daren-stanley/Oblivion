# Oblivion: project notes for Claude

Space fleet-command VR game for Meta Quest 3S (WebXR), with a desktop/mobile fallback.
Zero-build ES modules, Three.js 0.170.0 from jsDelivr. Full design: `docs/SCOPE.md`.

"Continue Oblivion" means: read this file, then start on **Next steps**.

## Working with Daren
- He works from his phone and tests on his Quest 3S. Keep replies short.
- Finish each release with a short headset checklist.
- Show real before/after numbers for balance changes.
- Remind him when a new chat would be more token-efficient.
- Update this file (status, bugs, next steps) at the end of each session.

## Art direction (decided by Daren, 25 Dec 2026)
Heavily influenced by the Macross universe, but never a copy of anything in it. Fighters
transform jet -> hover -> mecha. Ships, base and HUD start as classic 80s anime and move
to a modern-era look as technology advances (Mk I -> III). Parody names are welcome. Read "Art
Direction" and its originality rules in `docs/SCOPE.md` before making any model, name or
sound. The specific names, mode stats and phase order there are Claude's proposals.

## Files
- `index.html`: session, input, HUD, audio, combat simulation
- `lib/ships.js`: ship, station, turret, shield and bar builders
- `lib/scenery.js`: Earth, Moon, Sun, debris
- `tools/sim.py`: headless battle balance simulator (setup in its header)

## Status (25 Dec 2026)
Phase 1 is on `main` (code from commit `60d8774`). It loads without errors in desktop
Chrome. Not verified on the headset in these notes.

## Known bugs
1. After Recenter, ships point the wrong way (up to 175 degrees off). `Object3D.lookAt`
   needs world positions but gets `battleRoot`-local ones. Health bars and turrets use
   the same pattern, so check them too.
2. One selected fighter can't be sent at a chosen enemy; clicking an enemy only locks it
   for the fleet. The old behaviour is in commit `06d7233` (`issueCommand`).
3. Docking at the Mothership sends fighters to the Station (`dockAnchor` takes the first
   match, which is always the Station while it is alive).
4. Focus Target (and All Attack) launches docked ships mid-repair. The scope says Focus
   Target is for undocked units only.
5. The audio listener never follows the camera or headset.
6. Restart leaks about 90 geometries each time (`clearBattle` doesn't dispose ships).
7. In VR the player starts mid-battle: enemy in front, own fleet behind.

## Balance baseline
120 battles per approach, 15 minute cap, `tools/sim.py`:

| Approach | Win | Loss | Unfinished |
|---|---|---|---|
| Do nothing | 14% | 0% | 86% |
| Focus mothership once | 52% | 0% | 48% |
| Focus fighters one by one | 91% | 2.5% | 7% (median about 7 min) |

## Next steps
Phase 1.5, recommended before Phase 2:
1. Fix the bugs above.
2. Rebalance: 2-3 minute fights the player can lose. Re-run the simulator.

Then Phase 1.6: one Mk I Kestrel, cel-shaded and transforming through all three modes.
Get Daren's headset approval before restyling anything else.

Suggestions Daren has not decided on, so ask first:
- Shrink the battle to a tabletop hologram (may also suit mixed reality).
- Make unit types counter each other (the three fighter modes are a natural way to do it).
- Trim Phase 2 to one raid sector, one resource and the retreat alert; leave three
  currencies and Mk II/III until that loop is fun.
