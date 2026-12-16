# Level design: The Decompression Works

A factory extraction sector built only from the GrabPack kit already in the game.
It is a design and layout document; nothing here is in the game yet.

**Tone:** oppressive, industrial and high-tension.
- Low sodium lighting with long dark gaps between lamps.
- Constant machine hum, pipes ticking as they cool, gel dripping somewhere you can't see.
- Long silences broken by the Prototype's stolen voices on the tannoy.
- No music in the test rooms until a timer starts.

---

## 1. The hand kit (four hands only)

The NEGATION hand is gone from the game. The BLUE hand's three knuckle tubes start grey and turn green once you find the negation formula (the blueprint note on the Prototype's workbench in the Heart).
No SPRING, FLARE or other hands are used anywhere in this sector.

| Hand | Slot | What it does here (all existing game mechanics) |
|---|---|---|
| **BLUE** | left | Pulls switches and levers, grabs distant items, and latches onto GRAB PLATES to swing along the overhead rail line. |
| **Red** | right | Pairs with BLUE on dual hand scanners. Carries a copper cable that wraps around pillars to close circuits. Has the built-in torch. |
| **CONDUIT** | right | Fire it into a triangular **beacon** to hold one element for 20 s; drawing a new one replaces it. Its tubes and screen show the charge. |
| | | **ELECTRIC** (green bolt beacon): wakes a dead charge socket or receiver. |
| | | **FIRE** (flame beacon): burns rope bows, boards and wire restraints. |
| | | **ICE** (snowflake beacon): freezes falling gel and steam vents solid. |
| **PRESSURE** | right | Latch onto a green hand mark and hold fire to build pressure (green, yellow, then red as it steams), then release to blast. It breaks steel vent grates, slams heavy floor plates, shatters frozen gel and drags heavy crates along their floor tracks. |

**Rules that make the puzzles fair:**
- Only one right hand is fitted at a time, and swapping takes the existing swap animation.
- The CONDUIT never holds two elements, and its charge runs out after 20 s.
- PRESSURE only works on surfaces carrying the green hand mark.
- Unfrozen gel can't be shattered: it swallows the blast.

---

## 2. Sector map

Three tiers connected only by stairs, ladders and the overhead GRAB PLATE rail.

```
 TIER 3  (catwalks, 9 m)   [C3 relay gallery]====rail====[B3 loft]           [Lift head]
                                 |ladder                     |stairs              ||
 TIER 2  (mezzanine, 4.5 m)  [CONTROL CENTRE balcony]----[A2 gantry]           shaft
                                 |main stairs                                     ||
 TIER 1  (floor, 0 m)   [A: GEL FALL] --- [CONTROL CENTRE floor] --- [B: CONTINUITY]
                                               |                            |
                                        [C: FREIGHT GALLERY]          (sub-floor crawl)
                                               |                            |
                                        [HYDRAULIC DECOMPRESSION LIFT]======[pump pit]
```

| Area | Size | Notes |
|---|---|---|
| **Control Centre** | 24 × 18 m, two storeys | The hub. One way into each test room, a balcony on tier 2, and the main stairs. |
| **Test Room A: the Gel Fall** | 14 × 10 m, double height | Puzzle 1. |
| **Test Room B: the Continuity Hall** | 16 × 12 m with a sub-floor | Puzzle 2. |
| **Test Room C: the Freight Gallery** | 30 × 8 m, a long hall | The rail and crate route, ending at the lift. |
| **Hydraulic Decompression Lift** | 4 × 4 m cage in a 20 m shaft | The sector exit. |

---

## 3. Objective chain

**Goal:** route emergency backup power to the hydraulic decompression lift.

1. **The Control Centre is dark.** One wall-sized board shows three dead **relay lamps** (A, B, C) and a lift diagram.
   - The tannoy loops a staff announcement about "decompression in progress".
   - The voice breaks into one of the Prototype's stolen voices every few loops.
2. **Each test room ends in a relay.** Restoring a relay lights its lamp on the board and opens one more shutter in the Control Centre.
3. **With A and B lit**, the floor hatch to the Freight Gallery drops open.
   - Room C's relay is the last one.
   - Lighting it powers the lift's pump pit.
4. **The lift:** step into the cage and pull the descent lever with BLUE.
   - The cage drops a metre, stalls, then grinds down.
   - That is the exit.

---

## 4. Control Centre (hub)

**Floor (tier 1):**
- A long operator desk with a dead monitor bank.
- The **dual hand scanner** door to Room B. BLUE and red must be on the two plates together, so the scanner can't be passed with the CONDUIT or PRESSURE fitted.
- The **steel shutter** to Room A, wired to a dead charge socket beside it.
- A **flame beacon** and a **snowflake beacon**, mounted on opposite pillars. Their light is the only colour in the room.

**Balcony (tier 2):**
- Reached by the main stairs.
- The **green bolt beacon** is up here, so ELECTRIC always costs a climb. That climb is what the timing in Puzzle 1 is built around.
- A ladder runs on up to the tier-3 catwalk.

**Secret 1 (vent behind the monitor bank):**
- A steel vent grate carries a faint green hand mark, half hidden by a fallen cable tray.
- Blast it with PRESSURE (full charge needed) to open a crawl vent to a supervisor's cupboard.
- Inside: **collectible 1**, a VHS tape: the decompression lift's acceptance test.

---

## 5. Test Room A: the Gel Fall (Puzzle 1, elemental conduction)

**Layout:**
- A double-height chamber.
- A **gel waterfall** pours from a burst tank on tier 2 into a floor trough, completely blocking the door to the relay alcove.
- The alcove door has a **dead receiver** and a **security shutter** above it on a visible countdown.
- A snowflake beacon stands in the room. The nearest green bolt beacon is the Control Centre balcony's, about 14 s away at a run.
- The fall has to be frozen from the floor; the gantry (tier 2) overlooks it.

**Steps:**

1. **Fit the CONDUIT** and fire it into the snowflake beacon to take ICE.
   - Fire into the falling gel: it freezes top-down into a solid amber-pink column with a green hand mark frosted onto it.
   - Untouched, the frozen gel creeps back to liquid after 25 s.
2. **Swap to PRESSURE**, latch the mark, build to red and release.
   - The column shatters into chunks.
   - The doorway behind is clear.
   - The receiver arms and the **security shutter starts its 30 s countdown**: a ratcheting klaxon and a red lamp strip ticking down.
3. **Swap back to the CONDUIT**, run up the stairs to the balcony beacon for ELECTRIC, then run back.
   - Fire it into the receiver before the shutter locks.
   - The quickest route, 24 to 26 s, is the gantry ladder down from the balcony straight into Room A.
4. **If the shutter locks:**
   - The tank refills the fall after a few seconds of cooldown, and the room resets to step 1.
   - Nothing is lost.
5. **Success:** the alcove opens and relay A is waiting inside.
   - Pull its lever with BLUE.
   - **Lamp A** lights in the Control Centre.

**Pressure on the player:**
- While the countdown runs, the Prototype's voice on the tannoy counts along with it, a beat behind.
- The lights in the gantry die one by one.

**Secret 2 (the crevice behind the fall):**
- A narrow crack in the rock wall sits behind the trough, sealed by a curtain of slow-dripping gel.
- Freeze the drip with ICE (no PRESSURE needed: a frozen curtain can be walked through where it has cracked).
- Then sidle through the squeeze space.
- At the end: **collectible 2**, one of the four figurines.

---

## 6. Test Room B: the Continuity Hall (Puzzle 2, fire and continuity)

**Layout:**
- A hall with four **copper charging poles** in a square on the floor.
- A **sealed beacon** in a cage on the far wall: a flame beacon, dark, its cage door locked.
- Above the floor's centre hangs a **heavy battery** (the existing green battery) in a cradle, held by a single **wire restraint**: a fat rope bow, the kind FIRE burns.
- Under it is a **sub-floor socket** behind a floor grille.

**Steps:**

1. **BLUE and red together:**
   - Fire the red hand at the first pole's copper cap; it latches.
   - Walk the cable around the other three poles in order, wrapping each one. The game already counts wraps.
   - Bring the cable back to the cage's **contact plate** to close the loop.
   - If the cable crosses itself, a pole sparks and the loop breaks: the circuit has to be continuous.
2. **The loop powers the cage.** It unlocks and the flame beacon lights.
3. **Swap to the CONDUIT.** The swap drops the red hand's cable, but the loop holds because the contact plate latches it.
   - Draw FIRE from the beacon.
   - Fire it into the restraint.
   - The rope burns through and the battery drops through the grille into the **sub-floor socket**.
   - A heavy thump, then the hall's lights come up in sequence.
4. **Relay B** sits in the sub-floor.
   - Reach it down a ladder in the corner pit.
   - Pull the lever with BLUE.
   - **Lamp B** lights.

**Failure states:**
- Burning the restraint before the battery is over its socket can't happen: the cradle only swings into line when the loop is closed.
- If the FIRE charge runs out, walk back to the beacon. It keeps burning while the loop is closed.

**Secret 3 (the sub-floor grate):**
- The sub-floor crawl runs under the whole hall to the pump pit by the lift.
- Halfway along, a **steel vent grate** with a green hand mark leads to a sealed maintenance cubby.
- Blast it with PRESSURE: you have to swap to it in the crawl space, which is tight and dark, so you use the red hand's torch first to find the mark.
- Inside: **collectible 3**, a staff note about why the lift was decompressed.

---

## 7. Test Room C: the Freight Gallery (rail, crates and the last relay)

**Layout:**
- A long, tall hall.
- A **floor track** with a heavy freight crate on it.
- A broken catwalk on tier 2 with a 9 m gap.
- A line of **GRAB PLATES** under an overhead rail along the ceiling.
- **Relay C** sits at the far end, on the catwalk past the gap.

**Steps:**

1. **The crate:**
   - Latch PRESSURE onto the crate's green mark and blast it.
   - It lurches along its track to under the catwalk ladder.
   - The ladder's bottom rungs were torn away, so the crate is the step up.
2. **The gap:**
   - From the catwalk, fire BLUE into the first grab plate and swing across.
   - Chain the plates hand-over-hand to the far catwalk. This is the GRAB PLATE behaviour already in the game.
3. **Relay C:**
   - A dual hand scanner (BLUE and red), then pull the lever.
   - **Lamp C** lights and the pump pit roars into life.
4. **Down to the lift:**
   - Use the far stairs.
   - In the cage, pull the descent lever with BLUE.

**Secret 4 (the frozen freight lock):**
- A side bay holds a crate frozen shut in a block of old gel.
- It is already frozen, so there is no ICE step: PRESSURE shatters the block outright.
- Inside: **collectible 4**, a figurine.
- The bay is only reachable from the catwalk, by dropping down after the rail crossing.

---

## 8. Collectibles: all behind hand-swap puzzles

| # | Where | Gate | Hands |
|---|---|---|---|
| 1 | Control Centre, supervisor's cupboard | Steel vent grate | PRESSURE |
| 2 | Room A, crevice behind the fall | Frozen gel curtain, then the squeeze space | CONDUIT (ICE) |
| 3 | Room B, sub-floor cubby | Steel vent grate in the crawl space | Red (torch), then PRESSURE |
| 4 | Room C, side bay | Frozen gel block | BLUE (rail), then PRESSURE |

---

## 9. What the game already has, and what this level would add

| Mechanic | Status in our code |
|---|---|
| CONDUIT beacons, one element at a time for 20 s | In the game |
| ICE freezes gel, PRESSURE breaks frozen gel | In the game (CONDUIT description) |
| FIRE burns rope bows and boards | In the game |
| PRESSURE on green hand marks, steel vent grates, crates | In the game |
| Dual hand scanners, charge sockets, levers, ladders, squeeze spaces | In the game |
| Cable wrap counting (`wrapCount`) | In the game |
| GRAB PLATES any hand latches onto | In the game (no ceiling rail line yet) |
| Gel **waterfall** that refreezes and refills | **New**: built from the existing gel and ICE pieces |
| Security shutter with a visible countdown | **New** prop and timer |
| Ordered pole loop with a contact plate and a crossing check | **New**: builds on the cable wrap |
| Battery drop into a sub-floor socket | **New** prop (reuses the green battery model) |
| Overhead rail of grab plates | **New** layout using existing grab plates |
| Hydraulic decompression lift | **New** prop (the cage and lever pattern exists) |
