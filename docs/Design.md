# Lost Legion — Cornerstone Game Design Document

**Genre:** Kinetic 3D Arcade Formation-Reflex Action\
**Perspective:** 16:9 Lower-Centered 3rd-Person **Optio-Cam**\
**Art Direction:** Stylized PBR 3D (Crimson & Iron Geometry vs. Misty Earth, Fur & Woad)\
**Target Scope:** 5-Level Escape Campaign (3 Waves per Level)

---

## 1. Story & Tone

History records that **Legio IX Hispana** vanished in the early 2nd century CE. *Lost Legion* follows a single surviving **60-man century** cut off deep in hostile northern Caledonia, fighting its way south through ambushes, highland passes, and shifting tribal warbands.

* **Player Identity:** You command the century from the rear rank directly above the **Optio's** head, reacting to battlefield telegraphs to snap 60 legionaries between formations in real time.
* **Enemies:** A loose, nameless **Frontier Coalition** of highland tribes, forest skirmishers, woad-painted berserkers, armored chieftain guards, and mounted raiders.
* **Open Ending:** Completing Level 5 breaks the century out of the storm-swept pass onto a ridge overlooking an endless expanse of hostile frontier (or a silent, abandoned Roman watchtower). The victory is real, yet the closing card honors history's unanswered mystery: *"They broke the northern pass. Rome never recorded their return."*

---

## 2. Camera, Visual Readability & HUD Guardrails

Use the locked **5-image visual bible** (Model Master Sheet + 4 Optio-Cam formation mockups) as the primary visual truth for 3D modeling and staging.

* **Optio-Cam Framing:** Centered directly behind and slightly above the **Optio's** helmet, shoulders, and vertical staff at the bottom-center foreground, looking straight down the spine of the 60-man century into the road ahead.
* **Hero Landmarks (Always Readable):**
  * **Rear Center:** **Optio** (vertical staff, closest to camera—reacts visibly on every stance input).
  * **Center Spine:** **Signifer** (wolf-pelt hood + tall golden eagle standard rising above the helmets, anchoring orientation even in heavy fog).
  * **Front Spearhead:** **Centurion** (wide transverse crimson helmet crest + red cape + *vitis* vine staff).
* **Minimal HUD:**
  * **Top-Left:** Compact unit badge showing `WAVE X/3` and `60/60`.
  * **Top-Center:** Subtle level banner (e.g., `LEVEL 1: THE AMBUSH PASS`).
  * **Bottom-Center:** 4-button horizontal formation bar (`1 SHIELD WALL`, `2 TESTUDO`, `3 WEDGE`, `4 SPEAR BRACE`) with an active gold-blue highlight on the current stance.

---

## 3. Core Gameplay Loop & 4-Formation Counter Matrix

*Lost Legion* is a **telegraphed reflex-response game**, not a deceptive guessing game. Every incoming enemy wave announces itself with a clear visual silhouette and audio cue before impact.

* **Marching Rhythm:** Between waves, the century marches forward down the road (\~3–4 seconds of breathing room) before the next threat telegraphs.
* **Morph Choreography:** Switching formations triggers a **0.5–1.0s** physical shuffle as all 60 legionaries snap shields and weapons into place, accompanied by a horn blast and shouted order.
* **Binary Wave Outcome (Arcade Stakes):**
  * **Correct Formation → Clean Win:** 0 casualties, cinematic clash/smash-through spectacle, immediate advance to the next wave.
  * **Vulnerable Formation → Rout & Instant Reset:** Punchy \~1.5s rout animation followed by a sub-second reset to **Wave 1** of the current level.

### Formation & Telegraph Reference

| Key | Formation | Chase-Cam Silhouette | Counters | Enemy Telegraph (Visual + Audio) |
| :--- | :--- | :--- | :--- | :--- |
| `1` | **Shield Wall** *(Start)* | Broad flat horizontal bar | **Berserker Swarm** | Wide rushing mob with woad paint & axes; wild war cries |
| `2` | **Testudo** *(L1 W1)* | Tight rectangular roofed box | **Archer Volley** | Hooded skirmishers on ledges; bowstring twang & dark arrow arc |
| `3` | **Wedge** *(L1 W2)* | Sharp forward V-triangle | **Enemy Shield Wall** | Tight armored infantry blockade; rhythmic shield-banging |
| `4` | **Spear Brace** *(L1 W3)* | Crouched bristling forward spikes | **Cavalry Charge** | Mounted raiders down center road; thundering hooves & mud plume |

### Win / Fail Matrix

| Incoming Threat | Shield Wall (`1`) | Testudo (`2`) | Wedge (`3`) | Spear Brace (`4`) |
| :--- | :--- | :--- | :--- | :--- |
| **Berserker Swarm** | **WIN** | Fail (swarmed) | Fail (flanked) | Fail (overrun) |
| **Archer Volley** | Fail (hit from above) | **WIN** | Fail (picked off) | Fail (hit from above) |
| **Enemy Shield Wall** | Fail (halted/crushed) | Fail (halted) | **WIN** | Fail (pushed back) |
| **Cavalry Charge** | Fail (trampled) | Fail (trampled) | Fail (shattered) | **WIN** |

---

## 4. Level 1–5 Campaign Progression

All four formations are unlocked by the end of **Level 1** (Tutorial). Levels 2–5 escalate strictly through **shorter reaction windows**, **weather/visibility**, and **mid-wave feints** (an enemy wave shifting threat mid-approach).

| Level | Setting & Mechanical Twist | Reaction Window | Wave 1 → Wave 2 → Wave 3 |
| :--- | :--- | :--- | :--- |
| **Level 1: The Ambush Pass** | **Tutorial** — Misty pine canyon; starts in Shield Wall; Centurion callouts, glowing counter button, and brief slow-mo | **3.5s** | Archers (*unlocks Testudo*) → Enemy Shield Wall (*unlocks Wedge*) → Cavalry (*unlocks Spear Brace*) |
| **Level 2: Highland Causeway** | **Training Wheels Off** — Sweeping misty moorland; button highlights and slow-mo disabled | **2.5s** | Berserkers → Cavalry → Archers |
| **Level 3: The Burning Bridge** | **First Feint** — Dusk lighting, flaming arrows; Wave 3 shifts mid-charge | **2.0s** | Enemy Shield Wall → Berserkers → *Feint:* Archers → Cavalry |
| **Level 4: Fog of Caledonia** | **Low Visibility** — Thick highland mist hides silhouettes until late; audio cues become critical | **1.6s** | Cavalry → *Feint:* Enemy Shield Wall → Archers → *Feint:* Berserkers → Cavalry |
| **Level 5: Sight of the Wall** | **Final Gauntlet** — Rainstorm with distant frontier torches; multi-shift waves | **1.3s** | *Feint:* Archers → Enemy Shield Wall → *Feint:* Cavalry → Berserkers → *Triple Final:* Archers → Cavalry → Enemy Shield Wall |

---

## 5. Minimal 3D Asset & Animation Roster

To keep 3D production lean while delivering a 60-man spectacle, the Roman century uses **one shared humanoid rig** with modular officer prop swaps (or 4 discrete meshes sharing the same skeleton).

### Roman Century (60 Units Total — 1 Shared Rig)

1. **Miles (Base ×57):** Segmented iron *lorica segmentata*, crimson tunic, Galea helmet, curved crimson-and-gold *scutum* shield, *pilum* spear, and hip *gladius*. Carries all gear needed for all 4 stances—no magic gear swaps.
2. **Optio (×1, Rear Center):** Base *Miles* rig + tall vertical wooden *hastile* staff (and optional small vertical helmet plume).
3. **Signifer (×1, Center Spine):** Base *Miles* rig + wolf-pelt hood + tall golden eagle-and-medallion standard with red ribbons.
4. **Centurion (×1, Front Tip):** Base *Miles* rig + wide transverse (sideways) crimson helmet crest + crimson cape + *vitis* vine staff.

### Frontier Enemies (4 Archetypes)

5. **Archer:** Hooded dark-green forest cloak, fur trim, quiver, wooden longbow.
6. **Berserker:** Bare-chested tribal raider with blue woad war-paint, fur pelts, heavy battle axe.
7. **Shield Wall:** Heavy armored tribal oath-sworn warrior in iron helm, dark chainmail, fur cloak, spear, and iron-rimmed round shield.
8. **Cavalry:** Mounted highland raider in fur cloak with wooden lance atop a shaggy dark-brown warhorse.

### Shared Roman Animation Set (6 Core Clips)

* `March_Forward` (default travel between waves)
* `Stance_ShieldWall` (wide locked front shields, *gladius* thrust)
* `Stance_Testudo` (tight box, shields locked overhead and along flanks)
* `Stance_Wedge` (aggressive V-prow leaning forward, *gladius* drive)
* `Stance_SpearBrace` (crouched behind shields, *pila* angled forward at 45°)
* `Reaction_Rout` (1.5s break/scatter animation on vulnerable mismatch)
