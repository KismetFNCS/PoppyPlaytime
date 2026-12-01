# Merriweather Works — Chapter 6: "Resurrection"

A fan-made, first-person survival-horror slice inspired by industrial toy-factory horror games, built as a
**single self-contained `index.html`** on a custom WebGL2 deferred renderer. Every mesh, texture, sound, tape
and UI element is generated in code at runtime. The game uses no engines, libraries, image files or audio files.

The setting and cast are original: Merriweather Toy Works, Sector 06 "Reclamation", the **LIFELINE** (twin
launchable hands) and Experiment 1006, **"The Epxirtype"**. It is not affiliated with any studio.

## Play

Open `index.html` in a current desktop Chrome, Edge or Firefox (WebGL2 required). Click the view to capture the mouse.

| Action | Keyboard / mouse | Gamepad | Touch |
|---|---|---|---|
| Move / sprint / crouch | WASD (arrows) / Shift / C | Left stick / L3 / B | Left stick / RUN |
| Look | Mouse (arrow keys turn) | Right stick | Drag right half |
| Fire Blue hand (left) | Left mouse or Q | LB / LT | L |
| Fire Red hand (right) | Right mouse or R | RB / RT | R |
| Jump / interact | Space / E | A / X | JUMP / USE |
| Flashlight / mute / pause | F / M / Esc or P | Y / – / Start | – / – / II |
| Pause screen: inventory tabs | Q / E (up/down + Enter pick a button) | LB / RB | |
| Debug / fidelity overlay / self-test | F1 / F2 / F9 | | `?test=1` |

**Cutscenes are unskippable:** tapes, Harlan Smithers's broadcasts, the ambush, the drops between areas and
every conversation play out in full. Subtitles sit at the bottom of the screen, and each line waits for the
voice before it to finish, so nobody talks over anyone else.

**Clean screen:** no crosshair, objective text or cassette icon while you play; just subtitles, prompts and an
**FPS counter** in the top right (real frame rate; toggle it under GRAPHICS). Starby's wrist screen shows
what's going on instead: a smiley, a **loading** ring while the game saves, a flashing **threat** triangle when
something is hunting you, and **sonar** rings when a hand, key, note or tape is close by.

**Pause screen (Esc):** RESUME, RESTART CHECKPOINT, LOAD GAME, SETTINGS, MAIN MENU, QUIT GAME on the left over a
blurred view, the current objective in the top right, and your **inventory** under it in four tabs switched with
**Q / E**: KEYS (keys, fuses, the gas mask), VHS TAPES, NOTES (every note you've read, in full) and HANDS.
Notes are paper sheets around the factory ([E] READ NOTE), starting with **"Caution: Red Smoke"** in the gallery.

**Getting hurt:** below about 70% health a crimson vignette closes in from the edges and pulses with a heartbeat
you can hear; any hit also knocks your blue hand off its power node and snaps the tether. While Harlan Smithers
speaks from a screen you can look around but can't move or fire until he's finished.

**Settings** (five tabs, **Q / E** to switch, **R** resets the tab, **Esc** back; the highlighted option is
described on the right): **Controls** - camera sensitivity, vertical sensitivity, invert Y, toggle crouch, toggle
sprint, customize keybinds; controller button icons (type A / type B), mapping (default / southpaw) and
vibration. **Display** - window mode (fullscreen / borderless windowed / windowed), resolution, frame-rate
limit, VSync, field of view (80-120), gamma. **Graphics** - overall preset (low to epic), resolution scale,
anti-aliasing (FXAA; TAA/TSR aren't available in this renderer), texture / shadow / effects quality,
post-processing, view distance, FPS counter. **Audio** - master, music, SFX and dialogue volume, character
voices. **Interface** - language, subtitles, subtitle size, subtitle background opacity, film grain, motion blur,
vignette, camera/UI shake. Factory defaults: fullscreen, native resolution, 60 FPS with VSync, FOV 90, everything
EPIC, full volume.

**Tapes and TVs:** every TV is a big wood-cased CRT hung on the nearest wall on a heavy steel shelf-bracket,
with its VCR and the tape right beside it on the same shelf. Press E and the tape plays on that set's screen
while you keep moving; walk away to stop it. On some tapes Harlan Smithers breaks into the same screen when it
ends. In the records office every monitor on the rack plays the same tape.

**Boot:** the game opens on a made-up studio logo (Moth Entertainment, a moth whose wing-spots open like eyes),
then the opening credits and the title card while everything builds in the background, with a small loading
percentage in the corner. Any key or click skips to the title card; the menu opens once loading is done.

**The boss fight:** the freight lift drops into **The Loom**, a machine hall with pillars for cover and four live power nodes on the walls. Latch one hand onto a live node, then strike the Epxirtype with your other hand to shock it. Each shock stuns it and burns out that node for the rest of the phase. It takes six shocks over three phases: it hunts you, gets faster, and finally starts pouncing (it crouches first, so dodge sideways). Between phases it retreats into the ceiling ducts and drops back in from another vent.

**Hiding:** lockers stand in the Reclamation Hall, the Pressure Gallery and the Spool Foundry. Press **E** in front of one to hide and peek out through the slats; press **E** again to leave. The Epxirtype can't see you inside, but it will sniff around, and if it watched you climb in, it walks over and rips the door open. Hide before it sees you, never after.

**How the circuit puzzles work:** fire a hand into a glowing power node to latch it. The cable from your
pack to that node goes live. Walk so the cable wraps around the amber relay pegs; they turn green as they link.
Then fire your *other* hand into the door receptacle. Firing the latched hand again releases the tether.
Overstretching the cable (42 m) snaps it, and arcs crawl along it as it nears the limit.

**Clamping and levers:** a hand that hits something snaps its fingers shut around it with a ratchet clink
(and a spray of sparks and a blue flash on metal). On a lever it stays clamped: **hold** the fire button and
drag your view **down** (or back away) to wrench the handle over; let go too early and it springs back.

**Gear:**
- **Hands.** Your left hand is blue and never changes. You start with your old hands on the wheel: **ROSE**
  (your red right hand), **CONDUIT** (glossy green), **BELLOWS** (silver, with a pressure gauge), **SPRING**,
  **MAGNET** and **FLARE** (a finger-gun flare launcher: it fires burning pellets instead of grabbing).
  Four hands have to be found, each locked away by a puzzle of its own:
  - **THUMPER** (gold-orange, with a little face screen) hangs in a wire basket on the Reclamation Hall's crane
    hoist. The brake is spring-loaded: two levers on the back of the fence, and they only stay down if you wrench
    **both at once** - clamp one with each hand and drag down. Pull one alone and it springs back.
  - **LANTERN** sits in a wax-sealed display case in the Pressure Gallery. The wax only melts while **all three
    of the gallery's gas lamps burn together**: light them with FLARE pellets (one over the steam line, one in
    the smog, one high over the steam lever). Each burns out after 30 seconds; bulbs on the plinth show which
    are lit.
  - **STITCHER** (purple, with a rose circuit board) is in the foundry safe: four dials, the **blue hand clicks
    a dial up, the red hand clicks it down**. The combination is written in blacklight ink on the gallery wall
    (Starby's blacklight, [B]). The safe faces the dark where the Epxirtype creeps: keep your eyes front.
  - **ANCHOR**, the ninth hand counting the blue one, lies on a scrap crate in the Salvage Yards.
  Tap **[X]** / pad Y for the next hand; the scroll wheel no longer swaps.
- **Scanners** only read the hand of their colour: blue scanner = blue (left) hand, red scanner = red (right)
  hand. **Charge sockets** take a charged CONDUIT hand or a live cable.
- **Hand wheel.** Hold **[Tab]** (or hold [X] / pad Y) to open a wheel of your hands; the camera holds still
  while you aim at a slot with the mouse or stick (or press 1-4), and releasing equips it. The old hand spins
  like a wheel as it drops out of view, then the new one rises into place. A quick tap of [X] still cycles.
- **STARBY** is a chunky yellow star strapped small across the back of your left wrist: a round black screen
  in a grey bezel, two little buttons, a speaker grille, a thin antenna and a lamp on the top point. Its dotted
  LED face: a smile (safe), a soft smile (a puzzle solved), a dotted ring (saving), starry eyes (a find), a sun
  (flashlight on), a spooked grid mouth (a scare), a grimace (danger), a frown (a mistake), a green battery
  (carrying power), violet sunglasses (blacklight on) and, near the Epxirtype's tracking monitors, a dark,
  twitching hacked face with static. Its lamp is your flashlight, and **[B]** switches it to a blacklight that
  reveals messages painted in invisible ink.
- **The hands** sit out in front of you on the GrabPack's thick launcher pipes, which run up out of the bottom
  corners of the view into the cuffs. All in solid paint (no glow): the left hand is always plain blue; on the
  right, ROSE, a grey-steel THUMPER with a green gauge, a purple STITCHER with a circuit board, a yellow LANTERN
  with a little face plate, a maroon CONDUIT with a green circuit board, a green BELLOWS, a red SPRING, the
  MAGNET, the ANCHOR, and the orange FLARE gun (one fat barrel, a curled fist, a green ammo screen, plugged into
  its launcher pipe).
- **The Epxirtype's eyes:** rows of monitors in the station yard, the fabrication line, the sorting hub and the
  core vault show one big eye each: shut (a blue crescent), waking (a blue iris), tracking (a red eye in red
  static) or synced (a white ring on every screen while it hunts). A tracking bank close to you hacks Starby,
  talks through the screens and sharpens the hunt. Smash a screen with a hand to blind it.
- **Wall phones** ring as you pass; [E] answers. Eight calls: an old freight driver's message, Harlan in the
  records office, a child on the toy line, Chuckles breathing down the line, the Epxirtype in Posie's voice, a
  taped-over safety message, the infirmary file on Lovey, and Harlan on how Supervisor Oliver was sorted.
- **Every room** has a big duct near the ceiling, pipe runs on brackets, grey conduit with junction boxes and
  switch boxes, and cables sagging across the ceiling.
- **Area dialogue:** the first time you enter each area your friends (or Harlan, or something in the walls)
  have something to say, and while you explore quietly there's another exchange every minute or so.
- **Music:** every area has its own theme, including Tick-Tock Gallery, Spool and Anvil, The Guts (catacombs),
  Sorting Song (hub) and a music-box waltz while you ride the cable car.
- **Gas mask.** Take it from the intake-lift desk and put it on or off with **[G]**: you see through two lens
  windows, hear your breath rasp through the filters and watch it fog. The back corner of the Pressure Gallery
  is full of toxic lint smog that chokes you without it.
- A VHS cassette icon spins at the top left while the game saves or loads a checkpoint.

**Fighting back:** you can't kill the Epxirtype until the Loom, but you can stop it. A plain hand hit
staggers it for a moment; a *charged* hit (your other hand tethered to a live node) shocks it for a long stun,
and a stalker then slinks back into the vents. Only in the Loom boss fight can it actually be beaten.

**The opening.** A new game starts in the **Station Yard** under the main office, facing Harlan Smithers's old desk
computer (his eye watches you from the CRT). His briefing locks your movement until he has finished. Your
hands are in a crate by the tracks (until you take them the triggers do nothing); Morsel is already with you,
and you have to **find Posie**: she is hiding up on a high platform by the north-west wall and calls down to you
until you reach her (the catwalk stairs by the bench, across the bridge over the tracks, then the **cable car**
from the west landing up to her platform, where Chuckles' tape waits on a desk). Then loop the yard-gate
circuit and the freight lift takes you down into the Intake, where a second monitor picks up the story. After the Loom, the lift keeps going to the Fabrication Line.

**Menus.** The game opens on a 3D factory exterior at dusk (PLAY / LOAD / SETTINGS / QUIT), then a six-chapter
select where only Chapter 6 can be played, then the Chapter 6 screen with the Epxirtype behind it. The pause
menu offers RESUME / RESTART CHECKPOINT / LOAD GAME / SETTINGS / MAIN MENU, and when you die an ally tells you to
get back up before the checkpoint reloads. The gas mask drops down over your face; you see out through two
rubber-lined lenses with hairline cracks at the edges.

You wake in the intake lift under a big flickering monitor: Harlan Smithers's eye watches you from it while it gives
the opening briefing (the LIFELINE hands, the hand scanner, STARBY, and a warning about the bells).

Route: Intake Lift → Reclamation Hall (circuit puzzle 1, a found tape) → Pressure Gallery (you meet Mister
Morsel, who comes along; something only rattles through the ducts overhead and taunts you over the PA; a
steam lever and circuit puzzle 2) → Spool Foundry (the Epxirtype is finally revealed standing at the far end: it never moves while you watch it, but each time
you look away it jerks closer into a new, twisted pose, its hat bells jingling softly; when it reaches you it
confronts you both, then the chase: Morsel's overloaded socket or the high shutter lever) → Freight Lift → the Loom (boss
fight). It is not in the menu or the early levels: it is the chapter's later boss.

**Act II: the Deep Works.** Beating the Epxirtype in the Loom doesn't end it: it drags itself down the drain
shaft and the freight lift follows it into five more levels (sectors 6-10, each with its own checkpoint):

1. **Station Yard.** Harlan Smithers speaks from a monitor on a pole. The landing tore your right hand off the pack
   (the right trigger does nothing): reattach it from the crate by the tracks. Morsel and Posie wait on the
   platform. Loop the yard-gate circuit across the tracks while a shunter car patrols the second line (it
   knocks you flying).
2. **Fabrication Line.** Three conveyor belts carry you sideways toward the end stampers, and a heavy carrier
   rides the middle line. Route the cable across them, then hit the piston override: Morsel crawls into the
   machinery and jams the four crushing pistons (stand under one before that and you're crushed). Posie
   watches from the overhead walkway.
3. **Drainage Catacombs.** A tunnel maze: a gel floor with almost no traction between live cables, lock
   terminals Posie overrides through the wiring, a pipe that collapses behind you, a sludge channel with a
   shaky catwalk that drops once you're across, and an exit ladder you wrench down (latch the ring, drag your
   view down) and climb with W.
4. **Sorting Hub.** Three bands of colour-coded containers. When the intercom calls a colour, every
   container of that colour slides between its gap and its pocket (each band always keeps one way through; a
   closing container shoves you out). Then time a run past two crushing walls.
5. **Core Vault.** The Epxirtype descends. Phase 1: trains cross the vault on two lines and lift pads rise
   and sink. Lure it onto a line and fire a hand at the track switch on the west wall: Morsel throws it and
   the next train runs down that line. Three hits, then phase 2: Posie overloads the generators, and you
   latch each exposed core and drag it out. Three cores start the containment cinematic and the ending.

## The ending

You play **Richard "Rich" Loveitz**. At the freight lift you collapse. Posie found the transfer sheets in the
vault: fourteen children sent down to Sector 06, countersigned by **Supervisor Oliver** (the man they turned into
the Epxirtype, the prototype) and escorted down to him by R. Loveitz: you. She pulls the emergency brake: the lift rises
with her and Lovey while your floor sinks into the sub-level. With Mr. Morsel you climb out against a 4:30
clock (the flooded maintenance shafts, the toy recycling furnace, the broken intake fan and its skylight),
out into the snow as the factory goes up. After the ending tape, Harlan Smithers' mainframe has one more message.
The three escape segments play as a short sequence in the dark rather than as full levels.

## Admin panel

An **ADMIN** button sits under the sound button. Click it and the game pauses while the panel is open.
**F9** (or Ctrl+Shift+A) hides the button or brings it back; it remembers your choice in this browser.

- **Cheats:** god mode, noclip flying (Space up, C down, Shift fast), super speed, slow motion, infinite
  cable, no hand cooldown, freeze every monster, hide the HUD.
- **Give:** unlock every hand, key, fuse and the gas mask; full health; reveal every hidden message.
- **World:** open every door in the area, solve the puzzles in the area, stun the Epxirtype for 30 s, beat
  the current boss.
- **Jump to:** any level or boss fight.

## Puzzles added across the levels

- **Intake gate:** two scanners, blue and red. Each takes only its own hand.
- **Fuses:** the gallery gate, the yard gate and the fabrication line's LINE POWER have empty fuse boxes.
  - The gallery fuse is on a crate.
  - The yard fuse is in the locked records office (the key is at the end of the crawl duct). The office is
    full: a rack of five monitors, filing cabinets, a bookcase of labelled tapes, the clerk's chair, papers,
    a mug, a phone, a corkboard and a rug.
  - The station yard has a catwalk loop: stairs up beside the platform, along the east wall to the office roof
    (a shift log is up there), a bridge across the tracks to a west landing, and down onto the boxcar roof. A
    second crawl duct runs under the east catwalk (a maintenance note at its dead end).
  - The line fuse is on a crate by the east wall.
- **Hidden messages:** there are twelve blacklight messages, one on almost every floor.
- **FLARE:** the flare gun fires burning pellets instead of launching the hand. Wherever one lands it starts
  a fire that burns for a few seconds, scatters small creatures, stuns lurkers and makes the Epxirtype recoil.

## The Loom (first boss)

Nine shocks across three phases. **Hunt:** all four wall nodes are live. **Blackout:** it rips the power on the
way back in - every node is dead and the lights drop until you wrench **both** breaker levers by the freight-lift
door while it hunts you, and it starts to pounce. **The Loom:** the breakers trip again; once restored only one
node holds current at a time (it hops every few seconds), and the loom shuttle tears across the floor on its
rails after a red warning - it kills you, but if you lure the Epxirtype into a lane it is slammed and stunned for
a free shot. Defeated, it is blasted back in blue sparks, drags itself up, bolts for the darkest corner and leaps
up into the shadows.

The second defeat (the Core Vault) leaves it broken and glitching: it scuttles off promising to mend itself with
Posie Gel and come back. The third, in the Heart, tears it apart.

## Level select

**LEVEL SELECT** on the Chapter 6 menu jumps straight into any area or boss fight (the Loom, the Core Vault, the Heart) with every hand, key and the mask you would have by then.

## Act III: the upper wings

- **Celestial Wing:** run the pad circuit past the pews: it powers the spring pad, lifts the bars and opens the
  door, and leaves the Seraph's lamp sparking - one hand hit smashes it. Stairs up the east wall lead to the loft.
  Four rafter dolls (cracked porcelain baby heads on steel legs) and three little ones with poppies on their
  heads; they bite (it hurts, it doesn't kill outright) and bump into each other and the pews. Lovey, Morsel and
  Posie smash them - Posie asks Lovey to put her down,
  fights, then Lovey lifts her back onto her shoulder.
- **Sunken Toybox:** the far drain valve is boxed in behind a rotten panel (BELLOWS).
- **Ghost Line:** a signal lever on the west wall holds both Conductors at red for 25 s.
- **Executive Suite:** Harlan's desk drawer (the executive key) is on its own circuit round a relay past the Suits.
- **Salvage Yards:** the gantry magnets are dead until you power them.
- **The Heart:** Lovey knocks it flat for 9 s and her blows show on its health bar.

Every area has its own music theme, with a walking pulse that follows your footsteps. Arriving somewhere new,
the group talks it over; quiet stretches turn into conversations between Morsel and Posie. Lines are never cut
off: a new scene waits for the current line to finish. Allies and creatures collide with walls and climb steps
and stairs; they are solid (you bump into them) and can't be pushed.


At the Core Vault the containment works - until **Harlan Smithers** cracks the cradle open from every screen in the room. The Epxirtype tears loose and flees north through a door that was never there before, and you follow it up through five new wings to the factory's **Heart**:

1. **Celestial Wing** (the Choir loft): a theatre-church of pews and stained glass. A blind **Seraph** hangs in the rafters sweeping a gold-orange searchlight over the floor - the light doesn't kill you, it calls the **rafter dolls** down off the ceiling onto you (hit them with a hand, get out of the beam). **The Choir** - porcelain doll heads melted into one crawling mass on a skirt of metal arms - lunges from the pews and pins your ankles (fire a hand at it to break free) while the beam swings onto you. A pack of **rafter dolls** skitters across the ceiling and shrieks if you run. Run a cable from the east-wall node round the two relays in front of the altar to free the caged **SPRING** hand, then bounce off the spring pad up into the loft (the Epxirtype's old workshop, with a tape) and pull the organ lever.
2. **Sunken Toybox**: flooded toy storage. Keep to the toy-block walkways. **Puffers** (bloated vinyl fish around a rose gas core) burst into choking rose gas if you rush them - wear the mask; **Anglers** rise on telescoping necks from the deep pools and snap at anything moving close; **Leeches** (fused plush limbs) latch on while you wade and slow you - fire a hand to knock them off, three will drag you under; **Drowned Outimals** crawl after you through the water (your light holds them still). Open both drain valves - only then can you reach the **FLARE** hand lying at the bottom of the pool; it scatters them all.
3. **Ghost Line**: a dead subway station. **Conductors** - faceless mannequins fused into the noses of the engines - hear you: sprint, jump or fire near a line and the next train comes early and fast. Carry a power cable from the node across both lines to the platform gate.
4. **Executive Suite**: plush offices patrolled by empty 1950s **Suits** with brass lens-cluster heads sweeping teal laser grids - crouch under the beams or they draw and fire. Harlan's own office holds the executive key.
5. **Salvage Yards**: scrap heaps and a **Scrapling** swarm (doll heads on dinosaur bodies with claws) - your flashlight scatters them, any hand pops one, two on you at once is the end. Power the cage by the chasm to free the **MAGNET** hand, then zip across the chasm on the gantry's magnet plates, then work the crane.
6. **The Heart** - the final showdown. The Epxirtype drops in around the reactor. Pull all three reactor clamps while **Lovey** slams it back and **Morsel** shocks it with his staff; each clamp surges the reactor and stuns it. Then the **takedown**: Lovey pins it in the cradle with its core exposed - fire **both hands** into the core.
7. **Self-destruct**: the reactor goes critical and the factory starts coming apart around you - 40 seconds to reach the freight lift.
8. **The end**: Posie's betrayal at the lift, the escape with Morsel, and the snow (see *The ending* above).

Hands: your **old hands** (ROSE, THUMPER, STITCHER, LANTERN) are on the wheel from the start; the new ones are hard to get. New hands (our own designs): **SPRING** (violet) (fire it at a spring pad to launch yourself up and across), **MAGNET** (locks onto magnet plates and zips you over gaps) and **FLARE** (every impact bursts into a burning flare that scatters small creatures and stuns lurkers).

Every level is dressed with ceiling pipe runs, wall conduits and junction boxes, hanging cables, grime and rust streaks, crates, barrels and spilled toy parts, faded factory posters and pools of dark rose-purple **Posie Gel** that pulse and bubble. The Epxirtype's legs hiss, clack and whine at every joint.

## Enemies before the Epxirtype

- **Chuckles the Cherub** - there is only one. A long furry caterpillar of armoured beige segments striped
  red, yellow and blue, with steel spines down his back, on thick jointed mechanical legs (plated thighs with
  brass pistons, disc knees, blade shins) whose knees fold as he walks. His jester face (black heart eyes, red
  nose, a wide grin, a jester cap and a pleated ruff) rides on a ribbed neck. He has one real arm, furry and
  disc-jointed in a white cartoon glove, holding up a gold pocket watch on a chain that swings like a pendulum
  (its hands run backwards); his other "arm" is one of his legs, a big bladed limb he leans on like a crutch and
  raises over you when he wakes. You hear the watch ticking before you see him.
  He speaks deep, slow and raspy, mostly in a whisper ("Shhh. Don't wake me. You won't like me awake.") with a
  growl under the words - and ROARS when you wake him ("YOU'RE LATE!"). He sleeps facing the wall in one of his
  lairs in the Reclamation Hall and the Pressure Gallery. Come within 5 m and his head snaps round 180 degrees,
  he roars and sirens, then drags himself into the nearest vent (he never attacks you, but the siren calls
  Seraphim Sam). Walk past his vent and he talks to you from inside it. Later he comes out of another lair
  further on. A THUMPER hit smashes him ("YOU... BROKE... MY... CLOCK..."); he pulls himself back together and
  returns a minute later.
- **The PRESS HERE cutout:** a cardboard Chuckles holding a sign with a real red button. The first presses play
  a cheery toy recording (jokes), then the tape drags, the real Chuckles starts talking through the speaker,
  deep and quiet, until he roars RUN and the speaker blows; after that it loops glitched lines.
- **Seraphim Sam** (a parade marionette): a cracked porcelain angel face with dark tear streaks, a hood
  behind it, a tattered jester tunic split purple and gold down the middle with a big dagged gold collar, bells
  and a rope belt, six huge rusted lattice-truss wings fanned out like an angel's, hung with angular metal
  blade-feathers and carrying syringes, long blades and snapping scissors, and a braided cable bundle dragging
  down to a rig of two spoked, rusted wheels. It prowls the gallery rafters (you mostly see its red camera-eye, and hear metal
  scraping overhead). Chuckles' siren, or your light held on its face for 2 s, brings it crashing down to
  chase you, booming over its chest PA ("SYSTEM ALERT. FORBIDDEN MATERIAL DETECTED..."). Sprint, break line of
  sight or get into a locker; its strike hurts badly, then it climbs back up. Your hands stun it (a charged
  hand the longest).

## Cast

All original designs, built to read like the genre without copying any existing character:

- **The Epxirtype** (Experiment 6-06): the chapter's later boss (it looms in the menu backdrop, but you only hear it in the ducts and over the PA until it drops in on you in the foundry). A spool-bodied machine with a long, ribbed mechanical abdomen stretching out behind it (ending in a big rear drum and a needle), the shaggy violet fur draped over its back, with an open bone ribcage full of swirling red gas that throws red light around it, red pressure canisters, and six chunky plated legs with knuckle drums, hydraulic rams and hooked blade feet. Its upper body stands high on a thin segmented spine of vertebrae and gold brackets: a skeletal frame in filthy, ragged jester's motley: ruby cloth patched with teal and orange harlequin diamonds, a tall stand-up collar (blue outside, yellow inside) with a red bow at the throat, a dagged hem of pointed tatters, pom-pom buttons, puffed, segmented motley sleeves (teal, ruby and orange pieces with orange cuff rings) leading to bone-white forearms wrapped in red cables, and ribs showing through a rip. Three stolen toy arms dangle under its chest: shaggy teal and rose fur arms with yellowish plush hands, and in the middle a smooth, solid pink arm with a darker pink hand and a blue glove-ring at the wrist. Its face is a rounded, withered and chipped porcelain mask (a raised rim, strapped on behind) frozen in a huge ear-to-ear grin with two full rows of big blocky teeth that never moves; both eye sockets are pitch black, the left one holding a single small yellow point of light. Its neck and hood hold still; only the porcelain mask moves, and never smoothly: it holds still, then snaps round inside the hood to stare at you (cocking sideways) with a dry porcelain crack - far more often while it talks. If it must look further than the mask can turn, the hood snaps round with it. It wears a ragged rose, teal and gold patchwork hood (gold trim round the face, a frayed drape down the back) with a battered harlequin top hat sewn onto its crown as one piece, the hat pieced from rose, teal and gold panels, with two long drooping tails, each ending in a tarnished brass jingle bell (a slotted ball with a hanging ring and a clapper inside) that sways and jingles softly whenever it moves. A yellow measuring tape trails behind it.
- **Harlan Smithers**: a hooded, robed watcher on spindly black machine limbs whose face is a CRT lens showing one roving teal eye. It speaks to you over the factory PA when it appears at a vantage point in each area, then glitches out of existence if you stare at it or walk up to it.
- **Posie**: a shattered porcelain display doll (matted raven hair, dusty wine dress with a torn hem, half her cheek broken away into a hollow head, one milky glass eye) who acts as your guide. She introduces herself near the first tape, talks you through each area, moves ahead of you through the factory while you aren't looking, and waits in the freight lift at the end. Look away and her head is already turned toward you; catch her and she ticks.
- **Mr. Morsel (Giblet)**: your small (about a metre tall) companion: a rust-orange burlap plush, patched and cross-stitched in yellow thread, with worn holes. Big ears sticking out to the sides (pink felt inside, red fur tufts and stitched rims), a red tuft on top and bushy red brows, a round grey leather eyepatch with white stitching on a strap, a big glass eye with a violet flower-button iris, a screw in his cheek, and an enormous grin full of chunky dirty-yellow square teeth. He wears a green striped vest and a leather strap across his chest with a gold smiley-coin badge, carrying a brown satchel at his hip, with mismatched patchwork gloves. His plug staff rides on his back (a baseball on top, a knurled grip wrapped in red and yellow wires, a navy battery pack strapped on with gold-orange tape, and a plug with copper prongs); he only takes it in hand to jam it into a socket.
  - You meet him at the start of the Pressure Gallery. You never speak; he talks to you anyway, following your trail with a waddle: ambient chatter, remarks when you sprint ahead, stand still looking around, bump into things or switch your flashlight off (he then lights the way with a soft warm glow), hints if you are stuck on the gallery puzzle for 45 s, and a warning before he dives into the vents when the Epxirtype prowls close (he comes back once it has gone). The Epxirtype taunts you both over the PA.
  - At the start of the foundry chase the Epxirtype drops in front of you; you are pinned while it and Morsel trade words, until Morsel slams his needle into the floor and a purple blast stuns it. At the shutter he jams the needle into a broken socket; the surge overloads, and you clamp a hand on his staff and **hold** to ground it through your pack, which raises the shutter (the high lever still works too).
  - Down in the Loom he waits with Posie, and once the Epxirtype is beaten the two of them talk about the sky.
- **Lovey (Lovey Girly)**: an original plush ally you find hiding on the fabrication line (follow the blood trail from where the Epxirtype stabbed her while she was with Hugsley). About 3.4 m tall, skinny and long-limbed in shaggy lavender-rose fur, with a broad head rising into two pointed tufts, big glossy black button eyes with lashes, a huge red sausage-lipped grin with sharp little teeth, a teal bow at her throat, and gold-orange felt hands and feet. She is badly hurt: her left arm is broken and strapped across her chest in a teal star-patterned sling over a wooden splint, the fur on that arm and the right half of her face is burnt black (that eye swollen shut), her shin is stitched, and her bandages are bloody. She never speaks - her voice box was pulled out - so Posie and Morsel speak for her. Gentle with friends: Posie rides on her shoulder, she follows a few steps behind and pats you if you stand beside her. Fierce with anything that comes for you: she charges and swats the cherub to pieces, knocks the seraph out of the air and slams the Epxirtype back for a long stun.
- **Chumley**: a big, silent, original plush in the Sorting Hub's entry hall: tall shaggy red fur, a tall head
  with two huge glossy eyes under heavy pink lids, long arms with yellow hands, yellow feet, and a belly that is
  a mouth - an oval maw with a pink gum rim and a ring of long fangs, normally covered by a yellow fur flap. He
  never speaks (Morsel and Starby talk about him). In an emergency, [E] at his belly: the flap drops, his arms
  scoop you in and it closes over you. It works like a locker the Epxirtype can never open; instead it comes
  and talks to him while you hide.
- **STARBY**: your pocket companion on your wrist. A yellow star with an LED dot-matrix face that talks with the hints, cheers when a circuit closes, sulks when one is refused, winks at relays, panics in chases and fills with static when you're caught.
- **The LIFELINE pack**: two big sculpted padded gloves (teal left, rose right) with stitched seams and brass cuff rings, held up in view on corrugated hoses and fired with the mouse buttons; they switch to a clenched mesh when gripping.

The supporting characters and the Epxirtype's mask, hood and torso are sculpted: each is described as smoothly blended shapes with carved details (eye sockets, grins, teeth, cracks, ringlets, stitches), and turned into a single smooth, multi-material mesh while the game loads (`src/19_sculpt.js`).

Characters speak through on-screen dialogue with a name label, and their lines are read aloud by the browser's built-in speech voices. The game ranks the voices your browser has and picks the most natural ones (neural / "natural" / online voices first), matched to each character, with gentle pitch and pace shaping and a little variation phrase by phrase rather than extreme robot settings. The Epxirtype speaks in **stolen voices**: it hops between Posie's, Morsel's, Harlan's, STARBY's and Lovey's voices mid-sentence, with a crackle at each switch, before ending in its own. **Settings → Audio** has dialogue volume and turns speech off (falling back to typewriter blips).

**Music** is an adaptive score on one shared tempo grid whose layers crossfade with the situation: a warped,
detuned piano over a cello pad while exploring ("Faded Threads"); a loom-press thud and arpeggio while a live
tether is out ("The Looming Rhythm"); the chase percussion; strings, brass and a carousel tune that bends out of
tune as the Epxirtype closes in during the boss fight ("Pins and Needles"); and a solo violin over a sub drone
after it ("Shattered Porcelain"), with the drone dropping out while Posie speaks. Whenever anyone speaks the
music ducks by 6 dB behind a 4 kHz low-pass, and Morsel's blasts land with a bass-drum hit and a minor chord.

## Custom models

Drop `.glb` files into `assets/` to replace the creature, its mask, either gauntlet or the tapes, or to
place your own props in the level. The file name picks the slot (`monster.glb`, `monster_head.glb`,
`hand_left.glb`, `hand_right.glb`, `tape.glb`, anything else = prop), and models are auto-scaled to fit.

- Serve the folder with `python3 -m http.server` and list the files in `assets/assets.json`, which also
  positions the props. (Browsers block a page opened straight from disk from reading other files, so
  custom models need the local server. The old in-game loader in Settings was removed; any models it
  had saved in the browser are cleared on start.)

Full instructions, manifest fields and Blender export settings are in [`assets/README.md`](assets/README.md).

## Repository layout

```
index.html          the built game (single file, open directly)
src/shell.html      document shell, CSS, DOM for menus/HUD/overlays, boot guard
src/00_contracts.js fidelity contracts: lighting, materials, scale, UI, feel targets, anchors
src/01_core.js      allocation-free vec3/mat4, RNG, event bus (ring buffer), pools, persistence
src/02_ecs.js       sparse-set ECS (component stores, entity recycling, system scheduler)
src/03_physics.js   collision layers, AABB colliders, BVH build/query/raycast, character controller
src/04_textures.js  procedural material synthesis into 2D texture arrays (albedo + Sobel normals)
src/05_meshes.js    primitive builders (box, cylinder, sphere, cone, torus, spool), static batching
src/06_renderer.js  WebGL2 deferred pipeline + post stack + render queue
src/07_level.js     sector layout, doors, puzzle entities, lights, vents, nav grid + A*
src/08_grabpack.js  LIFELINE hands, Verlet cables, peg wrapping, circuit closure, cable tube mesh
src/09_world.js     particles, light flicker models, doors, steam, triggers, sector streaming
src/10_ai.js        Epxirtype behavior tree + FSM, perception, locomotion, 6-leg IK rig
src/11_audio.js     Web Audio engine: FM threat drone, adaptive score + dialogue ducking, HRTF emitters, SFX
src/12_player.js    input (keyboard/mouse/pointer-lock/gamepad/touch), player controller + camera
src/13_vhs_ui.js    VHS transmission archive, settings, menus, HUD, F1/F2 overlays
src/14_game.js      global state machine, director, checkpoints, jumpscare/failure/victory, scene submit
src/15_harness.js   __TEST__ / __TEST_FIDELITY__ hooks and the embedded self-test (F9)
src/19_sculpt.js    signed-distance-field sculpting + Surface Nets meshing for the characters
src/20_boss.js      the Epxirtype boss fight in the Loom (phases, shocks, pounce, defeat)
src/21_companion.js Morsel's companion chatter and reactions, the foundry ambush scene, Loom banter
src/18_characters.js  Harlan Smithers, Posie, Mr. Morsel and the STARBY HUD companion
src/16_assets.js    .glb loader, model slots, assets/ folder manifest
src/17_boot.js      main loop, error resilience, resize/DPI, input wiring
src/32_watchers.js  the Epxirtype's eye monitors (shut / waking / tracking / synced; hack Starby; smashable)
src/33_cablecar.js  cable cars (the station yard car up to Posie's high platform)
src/34_phones.js    ringing wall phones and their calls
src/35_chum.js      Chumley, the silent plush whose belly-mouth hides you
src/36_banter.js    area-entry conversations and idle banter for every area
assets/             your .glb models + assets.json manifest (see assets/README.md)
tools/build.mjs     concatenates src/ into index.html
tools/static_check.py  structural/static checks on the built file
tools/run_game.cjs  headless runner: harness + screenshots at 1920/768/320 widths
tools/shots.cjs     captures named gameplay poses for visual review
tools/cast_shots.cjs  renders the cast and gauntlets for visual review
tools/make_sample_glb.mjs  regenerates assets/examples/sample_crate.glb
```

Build and verify:

```bash
node tools/build.mjs
python3 tools/static_check.py index.html
node tools/run_game.cjs index.html shots
```

## The 20 brief sections → implementation

1. **Boot & states:** `STATE` with BOOT_LOADING, MAIN_MENU, SETTINGS_PANEL, CINEMATIC_VHS, GAMEPLAY_ACTIVE,
   INTERACTIVE_PUZZLE, CHASE_SEQUENCE and FAILURE_STATE, plus CREDITS, PAUSED, JUMPSCARE and VICTORY. A
   preallocated handler table drives everything through a single `setState`. Assets are synthesized across
   frames by a staged loader.
2. **Modularity:** a sparse-set ECS; logic pushes draw items into a `RenderQueue` and never touches GL.
3. **Deferred rendering:** an MRT G-buffer (albedo+roughness, normal+metalness, emissive) and a depth texture.
   Each point light is a scissored full-screen pass, so hundreds of flickering lights are supported (the limit is set per quality tier).
4. **Lighting:** GGX/Smith/Schlick BRDF, a shadow-mapped flashlight spot with hardware PCF, hemisphere
   ambient, SSAO, emissive surfaces, and analytic inverse-square in-scattering per light.
5. **Post:** ACES filmic, bloom, VHS tracking jitter/rolling band/head-switching/chroma bleed/scanlines,
   fear-driven radial chromatic aberration, exponential height fog, a volumetric flashlight cone (ray-marched
   through the shadow map), and a vignette.
6. **Materials:** tileable value-noise/fbm/Worley recipes for fractured concrete (with a crack distance field
   that widens around impacts at runtime), rusted sheet iron, pulsing hazard neon, grating, cracked porcelain
   and fur with canvas stitching. Triplanar mapping uses whiteout normal blending.
7. **Camera:** mouse/gamepad/touch look; breathing, walk and sprint bob, sprint lean, a landing spring, recoil,
   and trauma-squared chase shake.
8. **Raycasting:** eye-ray aiming through the crosshair against the `WORLD_STATIC`, `INTERACTIVE_PUZZLE`,
   `GRAB_RECEPTACLE` and `MONSTER_HITBOX` (sphere) layers.
9. **Hands:** inertial launch (inherits player momentum), gravity drop, swept collision, a reach limit,
   latch/recall states, and a left/right mapping.
10. **Cables:** 28-node Verlet chains pinned at the hand, the wrap anchors and the muzzle, with span-wise rest
    lengths, floor/geometry push-out and a live glow. They render as a streamed tube mesh.
11. **Circuits:** XZ sweep-triangle peg wrapping with sign-based unwrapping. Receptacles require specific relay
    pegs; success unlocks doors and saves a checkpoint.
12. **Collision:** median-split BVH over static AABBs plus dynamic door colliders. The character controller
    uses axis-separated sweeps, step-up, and momentum-based bump deceleration.
13. **Streaming:** five sectors, each batched into one VBO, with portal visibility through open doors and
    frustum culling. Lights and draws outside visible sectors are skipped.
14. **AI:** a behavior tree (catch → chase → stalk noise → search → return → vent patrol) over an FSM. It
    perceives through a sight cone with LOS raycasts and through hearing on the event bus, paths with A* on a
    0.75 m nav grid, and walks on procedural tripod-gait IK legs.
15. **Music:** a dual FM drone whose pitch, modulation index, filter and tremolo tighten with threat, plus a
    lookahead-scheduled chase score.
16. **Spatial audio:** HRTF emitters (steam, siren, creature rattle) and equal-power one-shots (metal/concrete/
    wood footsteps, wet clicks, door rumbles), with voice budgeting.
17. **VHS archive:** a canvas training-tape renderer (an original mascot, waveform audio logs), typewriter text
    with per-character pitch-modulated voice blips, and tracking tears.
18. **Settings:** FOV 90–100 (Hor+), X/Y sensitivity, invert Y, master/music/effects volume, quality tiers
    LOW/MEDIUM/HIGH/CINEMATIC AAA, VHS strength, shadows, reduced motion and hints. All persist across sessions.
19. **Jumpscare (the kill):** an override state that locks the view onto the mask. The Epxirtype lunges,
    walks up to you with its needle claw fanned out, grabs you with its bony, cable-wrapped other hand and lifts
    you to its face, then laughs (a crackling old-time-radio showman's laugh) while slowly winding the claw back
    as its needles pinch into one spike, and stabs: a red flash, crack and shock-wave, then the failure card.
20. **Checkpoints:** a preallocated struct that snapshots doors, receptacles, levers, pegs, tapes, triggers,
    steam and AI mode, and is persisted (defensively parsed) for CONTINUE. Restoring clears physics, recalls
    the hands, empties the particle pools and the event queue, and resets the AI.
