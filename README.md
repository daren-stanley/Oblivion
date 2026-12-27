# Oblivion

A real-time space fleet-command game. It plays in any modern browser (computer, tablet or
phone) and in VR on a Meta Quest. No install, no account.

**Play:** https://daren-stanley.github.io/Oblivion/

## How to play
Destroy the enemy fleet before it destroys your Station.

1. Pick one of your ships, in space or in the fleet list.
2. Pick an enemy to attack it, empty space to move there, or your Station to repair.
3. Focus Target sends every ship at the enemy you picked last.

Your Fighters are Kestrels: they change from jet to hover to mecha to suit their target. Press View
until it says Hangar to see one life-size.

Fighters beat the Mothership, Corvettes beat Fighters, and the Mothership beats Corvettes.

One Fighter is a hero, Magpie One, with better stats. If it is shot down it needs 5 minutes to recover.
Beaten enemies leave salvage: the Brakk and the pirates each carry their own elements and precious metals.
**Base** shows your stores, your hero and every unit's stats. Progress is saved in your browser.

| Control | Mouse / touch | Key |
|---|---|---|
| Pick a ship | Click or tap | 1 to 6 |
| Next enemy | Click or tap | Tab |
| Pause (you can still give orders) | Pause | Space |
| All Attack / Focus Target | Buttons | A / F |
| Dock / Launch All | Buttons | D / L |
| Turn and zoom the camera | Drag, scroll or pinch | |
| Base (stores and stats) | Base | B |
| Recenter / change view | Buttons | C / V |
| Sound / help | Buttons | M / H |
| Clear selection | | Esc |

## Working on it
There is no build step: plain JavaScript modules and Three.js from a CDN. Serve the folder and
open it, because browsers block modules opened straight from disk:

    python3 -m http.server 8000     # then open http://localhost:8000

- `CLAUDE.md`: current status, file guide, decisions and next steps. Start here.
- `docs/SCOPE.md`: full design, art direction and roadmap.
- `tools/sim.py`: plays hundreds of battles to check the balance.

Every change must work both on the page and in VR. `main` is the live game, so work on a branch.
