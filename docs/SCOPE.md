# Oblivion — Project Scope & Roadmap

**Target Platform:** Meta Quest 3S (WebXR `immersive-vr`) with Desktop/Mobile `OrbitControls` fallback  
**Tech Stack:** Zero-build Vanilla ES Modules, Three.js v0.170.0 (jsDelivr importmap), Procedural Web Audio API (HRTF spatial sound), `localStorage` persistence  
**Repository:** `daren-stanley/Oblivion`

---

## 1. High-Level Vision & Setting
**Oblivion** is a real-time, deep-space tactical VR game built around a **raid → harvest → expand → jump → defend** loop.

* **Home Sector:** Your bare-bones space station orbits a scarred, war-ravaged **Earth** with magma fractures, thick ash bands, an orbital debris belt, the **Moon**, and a distant **Sun**.
* **Visual Style:** Low-poly baked sci-fi silhouettes optimized for Quest 3S draw-call budgets, additive radial glow sprites, alpha-fading particle spark pools, and dual-layer Shield/Hull bars.

---

## 2. Core Gameplay Loop
1. **Defend & Command (Earth Orbit):** Start with a bare-bones Station Core, a Mothership, and a small fighter wing.
2. **Warp & Raid:** Jump via the **Warp Gate** to outer solar system sectors to raid enemy ships and bases.
3. **Harvest Resources:** Collect loot from destroyed ships and raided bases:
   * **Scrap** — Hull repairs, basic station modules, fighters
   * **Alloy** — Capital ships, turrets, mechas
   * **Energy Cores** — Warp gate jumps, shields, high-tier upgrades
4. **Build & Upgrade:** Return home to expand your station on snap-point hardpoints, repair/launch fleets, level up surviving units, and unlock better ship/mecha chassis.
5. **Base Under Attack / Retreat:** Enemy raiders can threaten your home station even while you are mid-raid in another sector. An alert on your wrist HUD lets you **Retreat via Warp Gate** back to Earth orbit.

---

## 3. Core Systems & Features

### A. Station Building (Snap-Point Hardpoints)
Instead of complex freeform 3D placement in VR, modules snap onto glowing hardpoint pylons radiating from the central hub:
* **Command Core** *(built)* — Station HP/shields, tactical telemetry, basic dorsal turret.
* **Hangar Bay** — Unlocks more fighter/mecha slots & faster dock/repair rates.
* **Refinery / Storage** — Passive scrap processing & higher loot capacity.
* **Defense Turret Ring** — Auto-firing turrets that protect the station while you are away or under attack.
* **Warp Gate** — Connects Earth orbit to outer solar system sectors.
* **Shipyard / Mech Foundry** — Unlocks higher-tier hulls and Mecha manufacturing.

### B. Fleet, Progression & Mechas
* **Ship Classes:**
  * **Fighters** — Fast, evasive, jinking/rolling AI, dockable for repairs.
  * **Corvettes / Frigates** — Mid-tier escorts with dual tracking turrets.
  * **Mothership / Capital Ships** — Heavy shields, hangar bays, multi-turret broadsides.
  * **Mechas** — Close-range assault units that boost in, fire high-output bursts, and excel at breaching enemy bases and turrets.
* **Leveling & Chassis Upgrades:** Surviving units gain **XP** from kills/raids to boost **Hull, Shields, Speed, and Firepower**. Resources unlock higher-tier visual models (**Mk I → Mk II → Mk III**).

### C. Combat & VR Command UX
* **Shields & Hull:** Translucent wireframe shield bubbles that flash on hit, recharge after a cooldown out of fire, and restore faster when docked.
* **Evasive Maneuvers & Turrets:** Fighters weave laterally with banking rolls; Motherships and Stations fire independent tracking turrets.
* **Dock & Launch Loop:** Select a fighter → point at Station/Mothership (or press **DOCK**) to repair shields & hull. Click a docked fighter or press **LAUNCH ALL** to scramble back into the fight.
* **Recenter on Fight:** One-click **Recenter** shifts `battleRoot` so the centroid of all active ships moves comfortably back in front of your command view.
* **Focus-Fire Command:** Select an enemy ship or base → press **FOCUS TARGET** to order all undocked Allied units to concentrate fire on that target.
* **Left-Wrist Tactical HUD:** Canvas-textured VR panel showing live ship counts, status messages, and quick-command buttons (**Focus Target**, **Recenter**, **Launch All**, **Dock / Launch**, **Restart**, **Exit VR**).

---

## 4. Modular File Architecture
| File | Responsibility | Status |
| :--- | :--- | :--- |
| `index.html` | WebXR session, scene loop, `battleRoot` recenter, input raycasting, HUD wiring, dynamic import error guard | **Active (Phase 1)** |
| `lib/ships.js` | Baked 3D builders (`buildMothership`, `buildFighter`, `buildStationCore`), turrets, shields, bars, glow sprites | **Active (Phase 1)** |
| `lib/scenery.js` | War-ravaged Earth (procedural canvas texture), ash halo, debris ring, Moon, Sun glare | **Active (Phase 1)** |
| `lib/state.js` | Single source of truth for resources, station modules, fleet roster, XP/levels, `localStorage` save/load | Planned (Phase 2) |
| `lib/sectors.js` | Sector map (Earth Orbit, Lunar Graveyard, Mars Foundry, Asteroid Belt), enemy scaling, loot tables | Planned (Phase 2) |

---

## 5. Phased Implementation Plan

### Phase 1 — Completed
* Zero-build WebXR `immersive-vr` + desktop `OrbitControls` scene.
* Baked procedural Mothership, Fighter, and Home Station Core with 4 snap-point hardpoints.
* Shields, passive regen, evasive maneuvers, independent tracking turrets, Dock & Launch commands.
* War-ravaged Earth, Moon, Sun, and orbital debris backdrop.
* **Recenter** button, **Focus Target** command, and on-screen `#err` diagnostic banner.

### Phase 1.5 — Built
* Bug fixes, optional tabletop hologram view, Corvettes, unit counters and a rebalance to 2-3 minute battles.

> **Phase 2 is trimmed (Dec 2026):** one raid sector, one resource and the retreat alert first. Mechas, three currencies and Mk II/III wait until that loop is fun.

### Phase 2 — Next Steps (Warp Gate, Sectors, Mechas & Loot)
1. Create **`lib/state.js`** to track **Scrap / Alloy / Energy Cores**, fleet roster, XP/levels, and `localStorage` auto-save.
2. Create **`lib/sectors.js`** with 3–4 solar system sectors (Earth Orbit, Lunar Graveyard, Mars Foundry, Asteroid Belt) and raid loot drops.
3. Add **`buildWarpGate()`** and **`buildMecha()`** to **`lib/ships.js`**.
4. Wire **Warp Jump** and **Retreat to Earth** onto the wrist panel and 2D bar.

### Phase 3 — Station Building & Base Defense
1. Click/trigger empty snap-point pylons on the Home Station Core to construct **Hangar Bay**, **Refinery**, **Turret Ring**, **Shipyard**, and **Warp Gate**.
2. Add **Home Base Under Attack** timer/alerts while raiding away from Earth orbit.
3. Add a simple **Fleet Upgrade / Buy** panel for leveling up ships, buying new fighters/mechas, and unlocking Mk II / Mk III hulls.

---

## 6. Immediate Next Action
Once Phase 1 is verified running cleanly on the Quest 3S, the next deliverable is **Phase 2**: generating `lib/state.js`, `lib/sectors.js`, and updating `lib/ships.js` + `index.html` with the **Warp Gate**, **Mecha** unit class, and **resource looting**.