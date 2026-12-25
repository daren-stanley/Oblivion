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

## Files
- `index.html`: session, input, HUD, audio, combat simulation
- `lib/ships.js`: ship, station, turret, shield and bar builders
- `lib/scenery.js`: Earth, Moon, Sun, debris
- `tools/sim.py`: headless battle balance simulator (setup in its header)

## Status (25 Dec 2026)
Phase 1.5 is built (branch `phase-1.5`). Tested in headless Chromium and an emulated
Quest 3 (`iwer`): entering VR, both views, Recenter, exit. NOT yet tried on the real headset.

What changed:
- All seven Phase 1 bugs fixed (headings after Recenter, single-ship attack, dock choice,
  Focus/All Attack leaving docked ships alone, audio listener, Restart leak, VR start).
- Tabletop view is an OPTION, not the default: button on the page bar and wrist panel,
  saved in `localStorage` as `oblivion.view` (`bridge` or `table`). See `VIEWS`/`placeView`.
- Unit counters (`COUNTER`) and a Corvette per side: fighters beat motherships, corvettes
  beat fighters, motherships beat corvettes.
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
  sector, one resource and the retreat alert (no mechas, three currencies or Mk II/III yet).

## Next steps
1. Daren's headset feedback on Phase 1.5.
2. HUD: he prefers a HUD over the wrist menu. Mockup awaiting his feedback:
   https://claude.ai/artifact/PKjRTX7Fa3W9T5t8nz5nZg (fleet left, target right, commands
   and Options at the bottom). Build it once he has approved it.
3. Trimmed Phase 2.
