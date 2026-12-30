# Oblivion — Project Scope & Roadmap

**Target Platform:** Meta Quest 3S (WebXR `immersive-vr`) and any modern browser (mouse, keyboard or touch), both fully playable  
**Tech Stack:** Zero-build Vanilla ES Modules, Three.js v0.170.0 (jsDelivr importmap), Procedural Web Audio API (HRTF spatial sound), `localStorage` persistence  
**Repository:** `daren-stanley/Oblivion`

---

## 1. High-Level Vision & Setting
**Oblivion** is a real-time, deep-space tactical VR game built around a **raid → harvest → expand → jump → defend** loop.

* **Home Sector:** Your bare-bones space station, one of a handful that survive, orbits a scarred, war-ravaged **Earth** with magma fractures, thick ash bands, an orbital debris belt, the **Moon**, and a distant **Sun**.
* **Visual Style:** Classic 1980s transforming-mecha anime, evolving into a modern-era look as your technology advances (see **Art Direction** below). Still low-poly, baked and built for Quest 3S draw-call budgets.

### Art Direction: 80s Mecha Anime, Our Own Universe
**Main influence:** the Macross universe. We take the *feel*: jets that become robots, missile swarms, a battered home fleet, and melodrama in orbit. We do not take the content.

**Originality rules (apply to every model, name, sound and line of text):**
* No Macross names, terms, logos, insignia, characters, music, story or recognisable designs. "Gerwalk" and similar words stay out of the game itself.
* Every craft starts from our own silhouette. If a fan would name a specific Macross craft on seeing it, redesign it.
* Names are affectionate parodies of the *genre*, not one-letter-off versions of real names.
* No signature set pieces: the mothership never becomes a giant humanoid, and there is no pop-idol storyline.

**The look evolves with the technology.** Each hull mark is an anime era, so upgrading changes how the game looks as well as its numbers:

| Mark | Era | Ships and mechas | Effects and HUD |
| :--- | :--- | :--- | :--- |
| **Mk I** | 1980s TV anime | Chunky shapes, visible hinges, flat two-tone cel shading, ink outlines, white/cream hulls with bold primary stripes | Round fireballs, star-shaped flashes, thick smoke trails, green CRT wrist panel with scanlines |
| **Mk II** | 1990s OVA | Sleeker, more panel lines and vents, darker military colours, sharper highlights | Longer ribbon trails, layered explosions, amber/cyan multi-window HUD |
| **Mk III** | Modern era | Thin, swept, segmented armour with glowing seams and smooth gradient shading | Bright energy trails, particle bursts, clean holographic HUD |

Fleets can be mixed: a veteran Mk I flying beside a Mk III should look like two generations of hardware. Enemy forces advance through the same eras by sector.

**Working names (easy to change):**

| Thing | Name | Note |
| :--- | :--- | :--- |
| Player faction | **Earth Orbital Remnant** | Underfunded and overconfident |
| Mothership | **EOS *Reluctant*** | A freighter hull with far too many guns bolted on |
| Home station | **Last Orders Station** | One of the last bases in orbit, and the last bar |
| Player wing | **Magpie Squadron** | Steals everything that isn't welded down; fits the raid-and-loot loop |
| Fighter Mk I / II / III | **Kestrel / Shrike / Wraith** | One family, three eras |
| Hover mode | **WADDLE** (Wing And Drop-Down Leg Evasion) | Official acronym; pilots hate it |
| Mecha mode | **Brawler** | |
| Missile swarm | **Spaghetti Salvo** | Named after its smoke trails |
| Enemy | **The Brakk** | Ships like armoured deep-sea crustaceans: dark shells, claws, ember-lit joints |
| Second enemy | **Pirates**, led by the *Final Demand* | Human ships, stolen and welded together. Rust, teeth and unpaid bills |

---

## 2. Core Gameplay Loop
1. **Defend & Command (Earth Orbit):** Start with a bare-bones Station Core, a Mothership, and a small fighter wing.
2. **Warp & Raid:** Jump via the **Warp Gate** to outer solar system sectors to raid enemy ships and bases.
3. **Harvest Resources:** Haul in the debris of beaten ships. **Built (27 Dec 2026)**, see `lib/state.js`:
   * **Energy** — from the station's solar panels, over time, up to what the batteries hold
   * **Elements** — for building: Crabonite (shields) and Kaboomite (weapons) from the Brakk; Stubbornium (hulls, station) and Zoomium (engines) from pirates
   * **Precious metals** — for chips and technology: Iridium from the Brakk, Gold from pirates, Platinum rarely from both
4. **Build & Upgrade:** Return home to expand your station on snap-point hardpoints, repair/launch fleets, level up surviving units, and unlock better ship/mecha chassis.
5. **Calls for help. Built (27 Dec 2026):** other colonies in Earth orbit ask for aid. The Mothership takes the Kestrels aboard and jumps to them with her Hyperdrive.
6. **Base Under Attack / Retreat (built for calls for help):** Enemy raiders can threaten your home station even while you are mid-raid in another sector. An alert on your wrist HUD lets you **Retreat via Warp Gate** back to Earth orbit.

---

## 3. Core Systems & Features

### A. Station Building (Snap-Point Hardpoints)
Instead of complex freeform 3D placement in VR, modules snap onto glowing hardpoint pylons radiating from the central hub:
**Look:** *Last Orders* starts as a patched-up 80s habitat: drum sections, exposed girders, painted hazard stripes, blinking beacons and big stencilled numbers. Each new module is built in the era of your current technology, so the station visibly records your progress.

* **Command Core** *(built)* — Station HP/shields, tactical telemetry, basic dorsal turret.
* **Hangar Bay** — Unlocks more fighter slots & faster dock/repair rates.
* **Refinery / Storage** — Passive scrap processing & higher loot capacity.
* **Defense Turret Ring** — Auto-firing turrets that protect the station while you are away or under attack.
* **Warp Gate** — Connects Earth orbit to outer solar system sectors.
* **Shipyard / Mech Foundry** — Unlocks Mk II / Mk III hulls and upgrades to each transformation mode.

### B. Fleet, Progression & Mechas
* **Ship Classes:**
  * **Transforming Fighters** — One unit, three modes (see below). Fast, evasive, dockable for repairs.
  * **Corvettes / Frigates** — Mid-tier escorts with dual tracking turrets.
  * **Mothership / Capital Ships** — Heavy shields, hangar bays, multi-turret broadsides. *Reluctant* has its own transformation, **Broadside Mode**: flank armour folds out to expose extra gun decks, trading movement for firepower.
* **Fighter Transformation:** Mechas are a fighter *mode*, not a separate unit.

  | Mode | Shape | Strength | Weakness |
  | :--- | :--- | :--- | :--- |
  | **Jet** | Full fighter | Fastest; intercepts; launches the Spaghetti Salvo | Weak against armour; must keep moving |
  | **WADDLE** | Jet body with legs and arms out | Hovers, brakes hard and strafes; good against turrets and for defending a spot | Average speed and firepower |
  | **Brawler** | Full mecha | Highest close-range damage; breaches bases and capital ships | Slowest and easiest to hit |

  * Fighters pick a sensible mode for their order by default (travel = Jet, guard = WADDLE, assault = Brawler). A **MODE** button overrides it for the selected fighter.
  * A transformation takes about 1 second with a clunk-whirr-clunk sound and a pose at the end. It can happen mid-flight.
  * Enemy fighters get their own unfolding, claw-out assault form rather than a copy of ours.
* **Stats:** every unit has Firepower, Integrity, Shield (big ships) or Evasion (small ones), Crit rate, Crit damage, Accuracy and Speed. The tech tree raises them, one branch per ship type. **Built.**
* **Heroes:** a named unit with better stats that takes a standard unit's place, and needs recovery time after a defeat. First: **Magpie One**. **Built.**
* **Leveling & Chassis Upgrades:** Surviving units gain **XP** from kills/raids to boost **Hull, Shields, Speed, and Firepower**. Resources unlock higher-tier visual models (**Mk I → Mk II → Mk III**), each in its own anime era.

### C. Combat & VR Command UX
* **Evasion, torpedoes and flak (28 Dec 2026):** fighters and Corvettes have no shields: hit chance is Accuracy minus Evasion, and every shot wears Evasion down. Kestrels carry one torpedo for big ships, Corvettes shoot missiles down. Numbers in `lib/units.js`.
* **Shields & Hull (Motherships and stations):** Translucent wireframe shield bubbles that flash on hit, recharge after a cooldown out of fire, and restore faster when docked.
* **Missile Swarms:** Jets fire bursts of small missiles that weave towards their targets on curling smoke trails. This is the game's signature visual, so it gets its own performance budget.
* **Evasive Maneuvers & Turrets:** Fighters weave laterally with banking rolls; Motherships and Stations fire independent tracking turrets.
* **Dock & Launch Loop:** Select a fighter → point at Station/Mothership (or press **DOCK**) to repair shields & hull. Click a docked fighter or press **LAUNCH ALL** to scramble back into the fight.
* **Recenter on Fight:** One-click **Recenter** shifts `battleRoot` so the centroid of all active ships moves comfortably back in front of your command view.
* **Focus-Fire Command:** Select an enemy ship or base → press **FOCUS TARGET** to order all undocked Allied units to concentrate fire on that target.
* **Left-Wrist Tactical HUD:** Canvas-textured VR panel showing live ship counts, status messages, and quick-command buttons (**Focus Target**, **Mode**, **Recenter**, **Launch All**, **Dock / Launch**, **Restart**, **Exit VR**).
* **Sound:** Synth-heavy 80s effects and original music, generated in Web Audio. Radio chatter is short, dramatic and slightly ridiculous. Sound modernises with each Mark.

### D. Making It Run on Quest 3S
* **Cel shading:** `MeshToonMaterial` with a small 2-3 step gradient, replacing the current Lambert materials. Mk III uses a smoother gradient.
* **Ink outlines:** A slightly enlarged back-face copy of each hull, merged into one mesh. This roughly doubles hull triangles, so drop it on distant ships.
* **Transformation:** `bake()` currently merges a whole ship into static meshes, so nothing can hinge. Bake each moving part separately (target: 8 parts or fewer per fighter) and animate between three stored poses.
* **Draw calls:** Share parts between fighters with `InstancedMesh`, grouped by Mark and team.
* **Missile trails:** One pooled mesh for all trails, with a fixed maximum. No objects created per missile.
* **Gate:** Measure on the headset. If it can't hold 72 fps, cut distant outlines first, then trail length, then missile count.

---

### E. Skies and travel (29 Dec 2026)
The scenery is a reward: every step out from Earth shows something the player has never seen. Everything uses one engine, so a new place is one entry of data in `lib/places.js`.

| Tier | Opens with (base A, The Keel) | Places | State |
| :--- | :--- | :--- | :--- |
| **Earth orbit** | Hyperdrive | Low orbit, and a different view for each of the six colonies | **In the game** |
| **Solar system** | Interplanetary engines: step 4, *Tug* | Mars, the Belt, Jupiter, Saturn, Neptune | **In the game** (30 Dec 2026): one colony at each, opened one after another |
| **The galaxy** | Warp: step 8, *Ark*, by waking the dead Warp Gate that hangs in the sky from the first minute | The Nursery, The Drain (a black hole), The Green Lamp, and any number of systems made from a number (`wild(n)`) | Skies built, in the star atlas; no map or missions yet |

* **First five minutes:** the opening acts out the story. Earth is whole and blue, the Gate opens, the fleet's lamps go out, the crust breaks and lifts, eleven years of ash settle, the Sun goes behind the Earth and comes up again as the fleet wakes.
* **Payoff:** the Gate is the first thing the Brakk came through and the last door the player opens. Waking it should repeat the opening's effect.
* Which step opens which tier, and all names, are Claude's proposals.

---

## 4. Modular File Architecture
| File | Responsibility | Status |
| :--- | :--- | :--- |
| `index.html` | WebXR session, scene loop, `battleRoot` recenter, input raycasting, HUD wiring, dynamic import error guard | **Active (Phase 1)** |
| `lib/ships.js` | Baked 3D builders (`buildMothership`, `buildFighter`, `buildStationCore`), turrets, shields, bars, glow sprites | **Active (Phase 1)** |
| `lib/scenery.js` | The sky of the place you are in, the opening, hyperspace. Uses `lib/places.js` (data), `lib/planets.js` (models and shaders), `lib/bake.js` (paints skies and planets once) | **Active (29 Dec 2026)** |
| `lib/hud.js` | VR HUD panels: fleet, target, command bar, Options | **Active (Phase 1.7)** |
| `lib/page.js` | Page UI for players without a headset | **Active (Phase 1.7)** |
| `kestrel/` | The Kestrel: model, poses, and `pack.js`, which makes it cheap to draw | **Active (Phase 1.6)** |
| `lib/hangar.js` | Life-size Kestrel to look at from close by | **Active (Phase 1.6)** |
| `lib/style.js` | Era palettes, toon materials, outlines, name tables (one place to restyle or rename everything) | **Active (Phase 1.6)** |
| `lib/effects.js` | Fireballs, star flashes and smoke | **Active (Phase 1.6)** |
| `lib/transform.js` | Mode poses, transformation animation, mode stats | Planned (Phase 1.6) |
| `lib/units.js` | Unit stats, factions, heroes | **Active** |
| `lib/state.js` | Save: resources, solar energy, hero recovery, salvage tables. Tech levels. Station modules will join it | **Active** |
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
* Planet, Moon, Sun and stars are a far-away sky that can never be reached. The Mothership takes orders.

### Phase 1.6 — 80s Anime Restyle & Transformation
1. Create **`lib/style.js`** and restyle one **Kestrel** (Mk I) with cel shading and ink outlines. Daren approves the look on the headset before anything else is restyled. **Built and approved (27 Dec 2026).**
2. Make that Kestrel transform: **Jet → WADDLE → Brawler**, with sound. **Built.**
3. Restyle *Reluctant*, *Last Orders*, the Brakk ships, explosions and the CRT wrist panel to match Mk I. **Built (27 Dec 2026), awaiting headset test.**
4. Give the modes their different stats, add the **MODE** button and default mode choice, then re-run `tools/sim.py`.
5. Add the **Spaghetti Salvo** and check the frame rate on the headset. **Built (28 Dec 2026), awaiting headset test.**

### Phase 1.7 — HUD & Viewpoints
1. Replace the wrist menu with a HUD (mockup linked in `CLAUDE.md`). **Built, awaiting headset test.** Station and Mothership viewpoints are built too; the mecha one waits for Phase 1.6.
2. Once the HUD is in, add switchable viewpoints (Daren's request, 26 Dec 2026):
   * **Command view** (current "god mode")
   * **From the Station**
   * **From the Mothership** (*Reluctant*)
   * **In your own mecha**, joining the battle yourself
3. A richer star field. **Built (29 Dec 2026)**, see Skies and travel.

> **Phase 2 is trimmed (Dec 2026):** one raid sector, one resource and the retreat alert first. Three currencies and Mk II/III wait until that loop is fun.

### Phase 2 — Warp Gate, Sectors & Loot
1. **`lib/state.js`** tracks resources and saves them (**built**), and the tech tree (**built**); add the fleet roster and XP/levels.
2. Create **`lib/sectors.js`** with 3–4 solar system sectors (Earth Orbit, Lunar Graveyard, Mars Foundry, Asteroid Belt) and raid loot drops.
3. Add **`buildWarpGate()`** to **`lib/ships.js`**. (Mechas now arrive in Phase 1.6 as a fighter mode.)
4. Wire **Warp Jump** and **Retreat to Earth** onto the wrist panel and 2D bar.

### Phase 3 — Station Building & Base Defense
1. Click/trigger empty snap-point pylons on the Home Station Core to construct **Hangar Bay**, **Refinery**, **Turret Ring**, **Shipyard**, and **Warp Gate**.
2. Add **Home Base Under Attack** timer/alerts while raiding away from Earth orbit.
3. Add a simple **Fleet Upgrade / Buy** panel for leveling up ships, buying new fighters, and unlocking Mk II / Mk III hulls.
4. Build the **Mk II (1990s)** and **Mk III (modern)** looks: hulls, effects, HUD, sound and station modules. Add *Reluctant*'s **Broadside Mode**.

---

## 6. Immediate Next Action
Station modules on the four docks. See Next steps in `CLAUDE.md`.
