// =====================================================================================
// THE BELFRY (sector 19) and CHERUBIN CLARA - the old clock chapel through the locked door in the fabrication
// line's west wall, and the little doll who wants you to go in there.
//
//   THE FABRICATION LINE (sector 7)
//     Scythe-Hound Samuel crawls out with the LINE POWER fuse in his jaws and scuttles into the Belfry (that
//     reveal is 22_enemies.js). Clara is crying in a glass case by the west wall.
//     CASE      the PRESSURE hand cracks the glass; the third crack shatters it
//     FREED     out she steps - and her key runs down (RUNDOWN): latch one hand on the power node by the case and
//               hit her with the other. A charged hit winds her (KEY_WOUND: a red-eyed glitch, "Hiccups!")
//     FOLLOW    she walks (and flutters, over the belts) along behind you, chatting (46_clara_talk.js)
//     DOOR      the Belfry door is locked. Fire a hand at the open transom over it: she rides the hand up (PERCH),
//               drops over (OVER) and unlocks it from inside
//     LEAD      she trots ahead down the aisle, past a brass plate set right across the floor, and waits for you...
//   THE TRAP
//     Step on the plate (or past it): the door slams and locks, the lights go crimson, and Clara flies up into a glass-fronted
//     booth high on the north wall. The sweet little voice drops away and the real one tells you why she was in
//     the box. "Sam, darling. Wake up. We have company." (Checkpoint.)
//   PHASE 1 - PILLARS
//     Samuel hunts you by sight AND sound, and from the booth Clara calls out where you are ("To your left,
//     Sam!") whenever she can see you - unless you are crouched and still, or hidden. Four big amplifiers stand
//     against the walls (SUB-01 to SUB-04): hit one with a hand and it fires a sonic blast (8 s to recharge).
//     If Samuel is within 14 m it overloads his chest sensor and he THRASHES: a blind run at the nearest pillar,
//     which he smashes to rubble. Three pillars down and the roof gives: a hole tears open over the clock and
//     the booth comes off the wall with Clara in it.
//   PHASE 2 - SHOCKS
//     Clara climbs out of the wreck and runs to one of two truss circuit panels on the west wall to rewire it:
//     14 s and part of the roof caves in where you stand. Hit her with a hand and it hooks her key: a tug of war
//     (mash fire). Win it and she spins off, DAZED for 5 s: hit her with a charged hand (one hand latched on a
//     power node) to shock her. Every shock she SHRIEKS - you slow to a crawl for a moment, your head rings - and
//     Samuel goes berserk (a 6 s blitz). Three shocks and her key overwinds: she bursts apart and lies broken.
//   FINALE
//     Samuel, wild with grief, starts to POUNCE (a 0.9 s crouch, then a leap that carries on 3.5 m past where you
//     stood). Pull the CLOCK CLUTCH on the west wall: the great clock's gears spin for 10 s. Make him pounce at
//     you in front of them and he lands in the teeth - PINNED. Then something reaches down through the hole in
//     the roof: the Prototype's long skeletal arm takes Samuel, and comes back for Clara.
//   The door opens, the fuse (it fell out of his jaws) is yours, and the game saves.
// Hands never break Samuel; they only make him reel.
// =====================================================================================
const BELFRY = {
  x0: -44, x1: -14.5, z0: -214, z1: -178, h: 14, d0: -196.4, d1: -194.4,
  bell: [-29, -196], bellY: 7.2,
  pillars: [[-21.5, -186], [-29, -186], [-36.5, -186], [-21.5, -206], [-29, -206], [-36.5, -206]],
  plate: [-23.0, -196.0, 0.55, 3.7],   // the brass threshold plate right across the aisle: centre x, z and half-sizes
  booth: [-29, 6.0, -212.7],          // centre of the booth floor
  claraBooth: [-29, 6.0, -212.3],
  amps: [['SUB-01', -19.5, -213.6, 1], ['SUB-02', -38.5, -213.6, 1], ['SUB-03', -22.5, -178.4, -1], ['SUB-04', -37.5, -178.4, -1]],
  panels: [-184.5, -207.5],           // z of the two truss circuit panels on the west wall
  gearZ: [-201.2, -190.8],            // the clock's gear housing on the west wall (x -44 .. -42.7)
  clutch: [-43.9, 1.3, -188.6],
  hole: [-38.4, -196.2, 4.2, 5.0],    // the roof hole: centre x, z and half-sizes
  caseC: [-10.6, 0.3, -178.6],        // Clara's glass case in the fabrication line (sector 7)
  door: [-14.25, -195.4]
};
// the LINE POWER fuse: Samuel carries it in his jaws; when the arm takes him it falls in front of the clock
{ const fz = PICKUP_SPOTS.find(p => p.key === 'FUSE_F'); if (fz) { fz.sector = 19; fz.pos = [-39.6, 0.12, -196.2]; fz.lockIf = 'belfry:won'; } }
const BELFRY_NOTE = NOTES.length;
NOTES.push({ title: 'BELFRY - TIMEKEEPER\'S LOG', stamp: 'EXP. 1104 / 1105', text: 'They moved the two Guardian Angels down here when the chapel closed. 1104 sleeps in the rafters. They call him Samuel. Sam.\n\nHe is not blind, whatever the day shift says. He sees you, and he HEARS you. Walk and he knows. Run and he knows from the other end of the room. Crouch down and keep still and he loses you.\n\nThe four amplifiers (SUB-01 to 04) were put in to soothe him with a low tone. At full volume they do the opposite. If he is close when one goes off he panics and runs at whatever is in front of him. Last time it was a pillar. The roof is old. Three pillars, the engineer says, and it comes down.\n\n1105 is in the glass case on the line. Do NOT let her out. She is small and sweet and she cries, and every man who has opened that case is gone. She talks to Sam. Sam listens.\n\nIf the worst happens: the clock clutch on the west wall throws the big gears in. Nothing gets out of those teeth.\n\n- E. Wendell, Timekeeper' });
PICKUP_SPOTS.push(
  { kind: 'note', note: BELFRY_NOTE, sector: 19, pos: [-16.3, 1.04, -190.2] },
  { kind: 'collect', c: 36, label: 'SUNBEAM HOUSE CREST', sector: 19, pos: [-27.4, 0.1, -209.4], lockIf: 'belfry:won' }
);
while (COLLECT_TINT.length < 36) COLLECT_TINT.push([1.0, 1.0, 1.0]);
COLLECT_TINT.push([1.5, 1.15, 0.42]);
UV_SECRETS.push(
  { sector: 7, pos: [-13.98, 2.3, -177.4], yaw: -Math.PI / 2, lines: ['DON\'T LET HER OUT.', 'SHE TALKS TO HIM.'] },
  { sector: 19, pos: [-14.52, 2.6, -189.5], yaw: Math.PI / 2, lines: ['HE HEARS YOUR FEET.', 'CROUCH. KEEP STILL.'] },
  { sector: 19, pos: [-43.98, 2.4, -204.0], yaw: -Math.PI / 2, lines: ['THE SPEAKERS HURT HIM.', 'BRING HIM CLOSE. THEN HIT THEM.'] }
);
// Clara's own words. ClaraTalk (46_clara_talk.js) has the scenes with Posie and Mr. Morsel at each beat; these
// are hers alone: sweet (CHERUB) until the plate, cold and grown-up (CHERUB_COLD) after it
const BELFRY_LINES = {
  rundown: '(her key slowing, the voice dragging) Oh... oh no... my key... it\'s all run d-o-w-n... a little zap? From the plug on the wall...?',
  zapWrong: '(woozy) Not like that, silly... it needs a ZAP. One hand on the plug, then boop me with the other...',
  tickle: ['(giggling) Hey! That tickles, sweetie!', '(sweetly) Careful! I\'m only little.'],
  doorWait: 'Up there, sweetie! Over the door! Shoot your hand at the little window!',
  ride: '(squealing as she swings up) Wheee—',
  leadWait: ['Come ON, slowpoke!', 'This way, this way!', '(beckoning) Just a little further, sweetie.'],
  plate: '(standing very still, smiling) Right here. Stand right... there.',
  trapGiggle: '(a giggle that stops dead) Hee-hee-hee. ...There.',
  mono: [
    '(the sweet little voice gone - cold, clear, grown-up) Nobody is ever wrong about me, {who}. They just don\'t want to be right.',
    'Did you think they put a Guardian Angel in a glass box for being GOOD? I make friends. And my friends always stand exactly where I tell them.',
    '(from the booth, high on the wall) Sam, darling. Wake up. We have company.'
  ],
  resume: '(bored, from the booth) Back again? ...Sam. Up.',
  call: {
    left: ['To your left, Sam!', 'Left, darling! LEFT!'],
    right: ['Your right, Sam - RIGHT!', 'On your right, you silly dog!'],
    behind: ['Behind you, Sam! BEHIND you!', 'Turn around, darling!'],
    ahead: ['Right in front of you, Sam!', 'Straight ahead, sweetheart. Can\'t you SEE it?'],
    pews: ['In the pews, Sam! It\'s crawling in the pews!'],
    pillar: ['Behind the pillar, darling!'],
    door: ['It\'s at the door, Sam! ...It\'s locked, sweetie. I locked it.'],
    clock: ['Under the clock, Sam!'],
    amp: ['By the speakers, Sam! Careful!']
  },
  lost: ['(peering down through the glass) Where did you go, sweetie? Come out where I can see you...', '(humming, bored) I can wait. I\'m very good at waiting.'],
  glass: ['(tapping the glass) Bulletproof, sweetie. I checked.', '(laughing) You can\'t reach me up here. Nobody ever could.'],
  ampWarn: '(shrieking) Sam! Away from the speakers! AWAY!',
  pillar: ['(shrieking) Stop breaking my Belfry, you stupid animal!', '(furious) Sam! SAM! Not the pillars!', '(the booth creaking under her) ...Sam? Sam, the roof—'],
  fall: '(screaming as the booth tears off the wall) No— no no NO— Sam, CATCH M—',
  getUp: '(climbing out of the wreck, one wing bent) ...Fine. FINE. If I can\'t watch, I\'ll bring the roof down on you myself.',
  rewire: ['(humming, pulling wires) Snip... snip... do you hear the roof creaking, sweetie?', '(sing-song) This little wire holds up the roof... this little wire holds up nothing at all...', '(sweetly) The whole roof is old copper and spite. Let\'s see which goes first.'],
  caveIn: ['Snip! Mind your head, sweetie!', '(giggling) Oopsie. Was that you under there?'],
  hooked: ['(shrieking) Let GO of my KEY!', '(screaming) Don\'t you TOUCH my key!'],
  tugWin: '(spinning, dizzy) Wh-which way is... up...',
  tugLose: '(laughing) Butterfingers.',
  dazedPoke: '(woozy giggle) ...that\'s not how you wind me, sweetie...',
  shock: ['(screaming, sparks pouring out of her) AAAH! SAM! SAAAM!', '(screaming) It BURNS! Sam, get it, GET IT!', '(screaming, her key spinning backwards) STOP— stop winding me—'],
  overwind: '(her voice speeding up, skipping) No-no-no-no, too tight, too TIGHT, I\'m wound too t-t-t-t—',
  taken: '(a tiny wind-down whisper as she is lifted) ...not... fair...'
};
// Mr. Morsel's tips (each said once, and only when nobody else is talking)
const BELFRY_TIPS = {
  amps: 'Bud! Those big speakers by the walls - he HATES loud. Get him close to one and smack it with a hand!',
  crouch: 'She\'s calling out where you are! Crouch down and keep still - she can\'t point at what isn\'t moving.',
  hands: 'Your hands just make him flinch, bud. He\'s too big. Use the room!',
  sweep: 'He\'s going low - JUMP!',
  pillars: 'Hear the roof creaking? Every pillar he smashes... Keep going, bud. Bring it down on her!',
  tug: 'She\'s pulling wires out of that panel! Hook her key with a hand and PULL - fire, fire, fire!',
  daze: 'She\'s dizzy! Grab a power node with one hand and zap her with the other!',
  pounce: 'He\'s crouching - he\'s gonna JUMP at you! Move!',
  clutch: 'The clock gears! Pull the CLOCK CLUTCH, stand in front of the gears, and let him jump at you!'
};
const belfryPick = L => L[Math.floor(gameRng() * L.length) % L.length];
const _bf = { a: V3.create(), b: V3.create(), c: V3.create(), d: V3.create(), e: V3.create(), o: V3.create(), l: V3.create(), m: M4.create(), m2: M4.create(), bm: M4.create(), k: V3.create(), n: V3.create() };

const Belfry = {
  built: false, phase: 0, trapped: false, won: false, doorOpen: false,
  get fightOn() { return this.phase >= 1 && this.phase <= 3; },
  shriekT: 0, pillarsDown: 0, shocks: 0, holeOpen: false, holeT: 0, crimson: 0, plateDown: 0, trapT: -1, resumeT: -1,
  pillars: [], amps: [], lights: [], rubble: [], caveIns: [], navSaved: [], crumbs: [],
  booth: { fall: 0, t: -1 }, gears: { spin: 0, ang: 0, grindT: 0 }, arm: { state: 'NONE', t: 0, who: null, hand: V3.create(), from: V3.create(), grip: 0 },
  tug: { h: null, v: 0 }, ride: null, caseB: null, clutch: null, wreckCol: null, path: new Float32Array(400), pathLen: 0, pathIdx: 0, repath: 0,
  said: {}, tips: {}, tipCool: 0, callT: 0, lostT: 0, lineCool: 0, flashT: 0, hit: null, assets: null, clockFace: null,

  // ---------------------------------------------------------------- the room
  build(L) {
    const S = 19, B = BELFRY, DH = SCALE.doorHeight;
    this.hit = makeHit();
    this.lights.length = 0; this.pillars.length = 0; this.amps.length = 0; this.rubble.length = 0;
    L.sector(S, 'THE BELFRY', B.x0, B.z0, -14.0, B.z1, B.h);
    // the east wall's opening runs a metre above the door: the open transom
    L.room(S, B.x0, B.z0, B.x1, B.z1, B.h, MAT.wood, MAT.paint, MAT.wood, { e: [[B.d0, B.d1, DH + 1.0]] }, SURFACE.WOOD);
    L.door('DB', 7, S, 'x', -14.25, B.d0, B.d1, DH, false);
    L.geom(S, -14.56, DH, B.d0 - 0.15, -14.44, DH + 0.08, B.d1 + 0.15, MAT.wood);
    L.geom(S, -14.56, DH + 1.0, B.d0 - 0.2, -14.44, DH + 1.14, B.d1 + 0.2, MAT.wood);
    for (const z of [B.d0 - 0.08, B.d1 + 0.08]) L.geom(S, -14.56, DH, z - 0.07, -14.44, DH + 1.0, z + 0.07, MAT.wood);
    // dark wood wainscot round the walls (a gap for the door)
    L.geom(S, B.x0, 0, B.z0, B.x0 + 0.06, 1.3, B.z1, MAT.wood);
    L.geom(S, B.x0, 0, B.z0, B.x1, 1.3, B.z0 + 0.06, MAT.wood);
    L.geom(S, B.x0, 0, B.z1 - 0.06, B.x1, 1.3, B.z1, MAT.wood);
    L.geom(S, B.x1 - 0.06, 0, B.z0, B.x1, 1.3, B.d0 - 0.25, MAT.wood);
    L.geom(S, B.x1 - 0.06, 0, B.d1 + 0.25, B.x1, 1.3, B.z1, MAT.wood);
    // a worn red runner from the door up the aisle to the clock
    L.geom(S, -42.4, 0.001, -196.0, -14.5, 0.012, -194.8, MAT.clothWine);
    // the great clock's backing board, and under it the gear housing (the gears themselves turn: see submit)
    L.geom(S, -44, 4.7, -199.6, -43.9, 11.2, -192.4, MAT.wood);
    L.solid(S, -44, 0, B.gearZ[0], -42.7, 4.5, B.gearZ[1], MAT.rustIron, SURFACE.METAL, LAYER.WORLD_STATIC, true);
    L.geom(S, -44, 0, B.gearZ[0], -43.8, 4.6, B.gearZ[1], MAT.rustIron);
    L.geom(S, -44, 4.5, B.gearZ[0] - 0.12, -42.55, 4.72, B.gearZ[1] + 0.12, MAT.wood);
    for (const z of B.gearZ) L.geom(S, -44, 0, z - 0.12, -42.55, 4.5, z + 0.12, MAT.wood);
    L.geom(S, -42.72, 0, B.gearZ[0], -42.6, 0.22, B.gearZ[1], MAT.hazard);
    // the CLOCK CLUTCH: a lever on a plate south of the gears
    L.geom(S, -44, 0.5, -189.25, -43.86, 2.3, -187.95, MAT.paintMetal);
    L.geom(S, -43.88, 2.32, -189.3, -43.84, 2.5, -187.9, MAT.hazard);
    this.clutch = L.lever(S, B.clutch[0], B.clutch[1], B.clutch[2], 1, 0, 'BF_CLUTCH');
    // the two truss circuit panels Clara rewires
    for (const pz of B.panels) {
      L.solid(S, -44, 0.5, pz - 0.65, -43.72, 2.5, pz + 0.65, MAT.paintMetal, SURFACE.METAL);
      L.geom(S, -43.74, 2.5, pz - 0.7, -43.7, 2.62, pz + 0.7, MAT.hazard);
    }
    // the stone pillars that hold the roof up: drawn live (they break), each with a stone plinth and capital
    for (const [x, z] of B.pillars) {
      L.geom(S, x - 0.75, 0, z - 0.75, x + 0.75, 0.4, z + 0.75, MAT.concrete);
      L.geom(S, x - 0.7, 9.6, z - 0.7, x + 0.7, 10.0, z + 0.7, MAT.concrete);
      const col = Physics.addBox(x - 0.52, 0, z - 0.52, x + 0.52, B.h, z + 0.52, LAYER.WORLD_STATIC, SURFACE.CONCRETE, -1, true, S);
      this.pillars.push({ x, z, hp: 3, col, shake: 0, seed: x * 1.7 + z });
    }
    // rafters (Samuel sleeps along the one nearest the door) and the bell frame
    for (const z of [-182, -186, -190, -202, -206, -210]) L.geom(S, B.x0, 9.8, z - 0.2, B.x1, 10.3, z + 0.2, MAT.wood);
    for (const x of [-21.5, -36.5]) L.geom(S, x - 0.2, 10.3, B.z0, x + 0.2, 10.75, B.z1, MAT.wood);
    L.geom(S, -32, 11.6, -196.35, -22, 12.2, -195.65, MAT.wood);
    L.geom(S, -29.4, 11.2, -196.4, -28.6, 11.6, -195.6, MAT.rustIron);
    // pews in two blocks either side of the aisle, all facing the clock
    for (const px of [-25.5, -22.0, -18.5]) for (const [za, zb] of [[-192.2, -187.4], [-204.6, -199.8]]) {
      L.solid(S, px, 0, za, px + 0.55, 0.48, zb, MAT.wood, SURFACE.WOOD);
      L.solid(S, px + 0.45, 0.48, za, px + 0.55, 1.05, zb, MAT.wood, SURFACE.WOOD);
      L.geom(S, px + 0.02, 0.48, za + 0.05, px + 0.45, 0.53, zb - 0.05, MAT.clothWine);
      for (const z of [za + 0.15, zb - 0.15]) L.geom(S, px - 0.02, 0, z - 0.06, px + 0.57, 0.85, z + 0.06, MAT.wood);
    }
    // tall carved choir screens: cover to break his line of sight
    for (const z of [-182.2, -208.6]) {
      L.solid(S, -33.9, 0, z - 0.12, -31.5, 2.6, z + 0.12, MAT.wood, SURFACE.WOOD);
      L.geom(S, -34.0, 2.6, z - 0.16, -31.4, 2.75, z + 0.16, MAT.wood);
      for (const x of [-33.6, -31.8]) L.geom(S, x - 0.3, 0, z - 0.4, x + 0.3, 0.12, z + 0.4, MAT.wood);
    }
    // the timekeeper's lectern by the door (his log is on it)
    L.solid(S, -16.6, 0, -190.5, -16.0, 1.0, -189.9, MAT.wood, SURFACE.WOOD);
    L.geom(S, -16.7, 0.98, -190.6, -15.9, 1.02, -189.8, MAT.wood);
    // lockers to hide in
    L.locker(S, -14.85, -184, Math.PI / 2); L.locker(S, -14.85, -208, Math.PI / 2);
    L.locker(S, -29.5, -178.35, 0); L.locker(S, -16.4, -213.65, Math.PI);
    // power nodes for a charged hand: one by each circuit panel and one on each other wall
    L.powerSource(S, -43.95, 1.5, -181.0, 1, 0); L.powerSource(S, -43.95, 1.5, -211.0, 1, 0);
    L.powerSource(S, -14.55, 1.5, -201, -1, 0); L.powerSource(S, -34, 1.5, -213.95, 0, 1); L.powerSource(S, -24, 1.5, -178.05, 0, -1);
    // the four amplifiers, standing against the walls (their cones, grilles and labels are drawn live)
    for (const [name, x, z, nz] of B.amps) {
      L.solid(S, x - 0.8, 0, z - 0.4, x + 0.8, 2.0, z + 0.4, MAT.wood, SURFACE.WOOD, LAYER.WORLD_STATIC, true);
      this.amps.push({ name, x, z, nz, cool: 0, blastT: -1, pos: V3.create(x, 1.1, z + nz * 0.42) });
    }
    // crates and clutter in the corners, a pipe run along the top of the walls
    L.crate(S, -42.6, -212.6, 1.1, 2); L.crate(S, -41.3, -212.9, 0.8, 1); L.crate(S, -42.7, -179.4, 1.0, 2); L.crate(S, -16.3, -179.6, 1.0, 2);
    L.pipeX(S, B.x0, B.x1, 12.6, -213.6, 0.2); L.pipeX(S, B.x0, B.x1, 12.2, -178.4, 0.16, MAT.copper);
    L.pipeZ(S, B.z0, B.z1, 12.8, -43.6, 0.18);
    // what the roof collapse leaves: the booth's wreck and two heaps of rubble (solid once they are there)
    this.wreckCol = Physics.addBox(-33, 0, -214, -25, 1.7, -210.6, LAYER.WORLD_STATIC, SURFACE.WOOD, -1, true, S); this.wreckCol.enabled = false;
    for (const [x, z, r] of [[-34.0, -201.4, 1.3], [-35.6, -190.8, 1.1]]) {
      const col = Physics.addBox(x - r * 0.75, 0, z - r * 0.75, x + r * 0.75, 0.9, z + r * 0.75, LAYER.WORLD_STATIC, SURFACE.CONCRETE, -1, true, S); col.enabled = false;
      this.rubble.push({ x, z, r, col });
    }
    // light: warm and low; the booth's red lamp; moonlight through the roof hole once there is one
    const add = (l, kind) => { this.lights.push({ L: l, b0: l.base, f0: l.flicker, c0: Float32Array.from(l.color), kind }); return l; };
    add(L.light(S, -29, 9.2, -196, [1.0, 0.6, 0.3], 4.2, 18, 0, 'none', 0.5), 'room');
    add(L.light(S, -41.0, 7.0, -196, [1.0, 0.52, 0.24], 3.4, 12, 0, 'none', 0.6), 'room');
    add(L.light(S, -16.6, 3.6, -195.4, LIGHTING.fillColor, 2.6, 9, 0, 'cage', 0.4), 'room');
    for (const [x, z] of [[-22, -183.2], [-22, -208.8], [-36, -183.2], [-36, -208.8]]) add(L.light(S, x, 4.4, z, [0.95, 0.55, 0.3], 3.0, 11, 1, 'bulb', 0.4), 'room');
    add(L.light(S, -29, 7.9, -212.2, [1.0, 0.15, 0.1], 1.8, 5, 0, 'bulb', 0.3), 'booth');
    for (const pz of B.panels) add(L.hazardLamp(S, -43.5, 2.95, pz), 'panel');
    this.moon = add(L.light(S, B.hole[0], 12.4, B.hole[1], [0.55, 0.68, 1.0], 5.5, 16, 0, 'none', 1.6), 'moon');
    this.moon.base = 0;
    // ---- in the fabrication line: Clara's glass case on its plinth, by the west wall ----
    const C = B.caseC;
    L.solid(7, C[0] - 0.55, 0, C[2] - 0.55, C[0] + 0.55, 0.3, C[2] + 0.55, MAT.wood, SURFACE.WOOD);
    L.geom(7, C[0] - 0.6, 0.28, C[2] - 0.6, C[0] + 0.6, 0.32, C[2] + 0.6, MAT.copper);
    this.caseB = L.breakable(7, C[0] - 0.45, 0.32, C[2] - 0.45, C[0] + 0.45, 1.62, C[2] + 0.45, 'glass');
    L.geom(7, C[0] - 0.47, 1.62, C[2] - 0.47, C[0] + 0.47, 1.68, C[2] + 0.47, MAT.wood);
    this.built = true;
  },

  // ---------------------------------------------------------------- state
  // (called from Enemies.reset on a new game or a reload, and again at the end of Game.restoreCheckpoint, once
  // the checkpoint's stage and doors are back in place)
  reset() {
    if (!this.built) return;
    const c = Enemies.cherubs[0], S = Enemies.seraph, cp = Game.checkpoint, DB = Level.doorById('DB');
    if (Player.lockTarget === this.arm.hand) { Player.lockTarget = null; Player.lockAmt = 0; }
    this.won = Game.stage >= 7 || (Game.stage === 6 && !!(cp && cp.valid && cp.stage === 6 && cp.belfry));
    const resume = !this.won && Game.stage === 6 && !!(cp && cp.valid && cp.stage === 6 && cp.belfryTrap);
    this.phase = this.won ? 4 : 0; this.trapped = resume || this.won; this.doorOpen = this.won;
    this.shriekT = 0; this.pillarsDown = 0; this.shocks = 0; this.holeOpen = this.won; this.holeT = this.won ? 99 : 0;
    this.crimson = resume ? 1 : 0; this.plateDown = this.trapped ? 1 : 0; this.trapT = -1; this.resumeT = resume ? 0 : -1;
    this.said = {}; this.tips = {}; this.tipCool = 6; this.callT = 4; this.lostT = 0; this.lineCool = 0; this.flashT = 0;
    this.caveIns.length = 0; this.crumbs.length = 0; this.pathLen = 0; this.repath = 0;
    this.booth.fall = this.won ? 1 : 0; this.booth.t = -1;
    this.gears.spin = 0; this.gears.ang = 0;
    this.arm.state = 'NONE'; this.arm.t = 0; this.arm.who = null; this.arm.grip = 0;
    this.tug.h = null; this.ride = null;
    for (const h of GrabPack.hands) h.hold = false;
    if (this.clutch) { const l = this.clutch; l.pulled = false; l.wrench = 0; l.grab = null; l.angle = LEVER_UP; }
    for (const a of this.amps) { a.cool = 0; a.blastT = -1; }
    this.navRestore();
    // the pillars, the roof and the rubble: whole again (or, after the win, as the fight left them)
    for (let i = 0; i < this.pillars.length; i++) { const p = this.pillars[i]; p.hp = this.won && (i === 1 || i === 3 || i === 5) ? 0 : 3; p.shake = 0; p.col.max[1] = p.hp ? BELFRY.h : 1.3; }
    if (this.won) { this.pillarsDown = 3; this.dropRubble(true); }
    else { this.wreckCol.enabled = false; for (const r of this.rubble) r.col.enabled = false; }
    for (const q of this.lights) { q.L.flicker = q.f0; q.L.base = q.b0; q.L.color.set(q.c0); }
    if (this.moon) this.moon.base = this.won ? 5.5 : 0;
    if (DB) DB.locked = !this.won && !this.doorOpen;
    if (typeof ClaraTalk !== 'undefined') ClaraTalk.reset();
    // Samuel and the pack: gone (won), back on their rafters (the trap), or not here yet (the fabrication line
    // reveal brings Samuel; Silas and Sadie are already asleep up there by then)
    for (const Q of Enemies.seraphs) {
      if (this.won) { Q.active = false; Q.state = 'TAKEN_GONE'; Q.fuse = false; }
      else if (resume) Enemies.roost(Q);
      else if (Game.stage === 6 && Enemies.reveal && Enemies.reveal.done) Enemies.roost(Q);
      else { Q.active = false; Q.state = 'DORMANT'; }
    }
    if (Enemies.reveal && this.trapped) Enemies.reveal.done = true;
    // Clara: in her case, up in the booth, or gone
    if (c) {
      c.dead = false; c.friendly = false; c.fighting = false; c.timer = 0; c.cracks = 0; c.wingsOff = false; c.redEye = 0; c.hitFlash = 0; c.fly = 0; c.vy = 0;
      c.lean = 0; c.roll = 0; c.headYaw = 0; c.headPitch = 0; c.headRoll = 0; c.walkAmt = 0; c.keySpin = 0.8; c.work = 0; c.tug = 0; c.trail.length = 0; c.scale = 0.9;
      if (this.won) { c.state = 'GONE'; c.sector = 19; }
      else if (resume) this.placeClaraBooth(c);
      else { c.state = 'CASE'; c.sector = 7; V3.set(c.pos, BELFRY.caseC[0], BELFRY.caseC[1], BELFRY.caseC[2]); c.yaw = -Math.PI / 2; }
    }
  },
  placeClaraBooth(c) {
    c.state = 'BOOTH'; c.sector = 19; c.friendly = false; c.timer = 0; c.fly = 0; c.redEye = 1;
    V3.set(c.pos, BELFRY.claraBooth[0], BELFRY.claraBooth[1], BELFRY.claraBooth[2]); c.yaw = Math.PI;
  },
  isOpen(k) { return k === 'won' ? this.won : false; },
  // the boss bar: pillars to bring down, then shocks to give her, then Samuel himself
  barInfo() {
    if (this.phase === 1) return { n: 3 - this.pillarsDown, max: 3, name: 'LOAD-BEARING PILLARS', key: 1 };
    if (this.phase === 2) return { n: 3 - this.shocks, max: 3, name: 'CHERUBIN CLARA', key: 2 };
    if (this.phase === 3) { const S = Enemies.seraph; return { n: S && (S.state === 'PINNED' || S.state === 'TAKEN' || S.state === 'TAKEN_GONE') ? 0 : 1, max: 1, name: 'SCYTHE-HOUND SAMUEL', key: 3 }; }
    return null;
  },
  bar() { const b = this.barInfo(); return b ? b.n : -1; },
  say(who, line, opts) { return Dialogue.say(who, line, opts); },
  tipOnce(k) {
    if (this.tips[k] || this.tipCool > 0 || !BELFRY_TIPS[k]) return;
    if (typeof ClaraTalk !== 'undefined' && !ClaraTalk.morselHere()) return;
    if (this.say('THIMBLE', BELFRY_TIPS[k], DLG_BARK)) { this.tips[k] = true; this.tipCool = 8; }
  },
  // where on the floor Samuel can wander to: open spots round the room
  wanderPoint(out) {
    const P = [[-17.5, -196.5], [-27.5, -196.0], [-33.0, -196.0], [-39.5, -186.5], [-39.5, -205.5], [-26.0, -183.0], [-26.0, -209.5], [-18.0, -183.0], [-18.0, -209.0], [-36.5, -196.0], [-29.5, -200.8], [-29.5, -191.2]];
    const p = P[Math.floor(gameRng() * P.length) % P.length];
    return V3.set(out, p[0] + (gameRng() - 0.5) * 1.2, 0, p[1] + (gameRng() - 0.5) * 1.2);
  },
  // inside the room (and out of the gear housing, unless he is caught in it)
  keepIn(p, landing) {
    const B = BELFRY;
    p[0] = clamp(p[0], B.x0 + 1.0, B.x1 - 0.8); p[2] = clamp(p[2], B.z0 + 1.0, B.z1 - 1.0);
    if (p[2] > B.gearZ[0] - 0.4 && p[2] < B.gearZ[1] + 0.4) p[0] = Math.max(p[0], landing ? -42.0 : -42.1);
    return p;
  },
  pillarAt(i) { const p = this.pillars[i]; return [p.x, p.z]; },
  // the spot 1.9 m off a pillar on the side he is coming from
  pillarSpot(i, out, from) {
    const p = this.pillars[i]; if (!p || p.hp <= 0) return null;
    const dx = from[0] - p.x, dz = from[2] - p.z, l = Math.hypot(dx, dz) || 1;
    return V3.set(out, p.x + dx / l * 1.9, 0, p.z + dz / l * 1.9);
  },
  nearestPillar(pos) {
    let best = -1, bd = 1e9;
    for (let i = 0; i < this.pillars.length; i++) { const p = this.pillars[i]; if (p.hp <= 0) continue; const d = Math.hypot(p.x - pos[0], p.z - pos[2]); if (d < bd) { bd = d; best = i; } }
    return best;
  },
  // nav cells under the wreck and the rubble are blocked once they come down (and freed again on a reset)
  navMark(x0, z0, x1, z1) {
    if (!NavGrid.blocked) return;
    for (let x = x0; x <= x1; x += NavGrid.cell * 0.5) for (let z = z0; z <= z1; z += NavGrid.cell * 0.5) {
      const idx = NavGrid.index(x, z); if (idx < 0 || NavGrid.blocked[idx]) continue;
      this.navSaved.push(idx); NavGrid.blocked[idx] = 1;
    }
  },
  navRestore() { if (NavGrid.blocked) for (const idx of this.navSaved) NavGrid.blocked[idx] = 0; this.navSaved.length = 0; },
  dropRubble(quiet) {
    this.wreckCol.enabled = true; this.navMark(-33.4, -214, -24.6, -210.2);
    for (const r of this.rubble) { r.col.enabled = true; this.navMark(r.x - r.r, r.z - r.r, r.x + r.r, r.z + r.r); }
    if (!quiet) for (const r of this.rubble) { V3.set(_bf.a, r.x, 0.5, r.z); Particles.burst(_bf.a, 30, 'debris'); }
  },
  // Clara's key, in the world (for the hand that hooks it)
  keyPos(c, out) {
    const s = c.scale || 1;
    return V3.set(out, c.pos[0] + Math.sin(c.yaw) * 0.2 * s, c.pos[1] + 0.55 * s, c.pos[2] + Math.cos(c.yaw) * 0.2 * s);
  },

  // ---------------------------------------------------------------- every frame
  update(dt) {
    if (!this.built || Enemies.disabled) return;
    const c = Enemies.cherubs[0], S = Enemies.seraph, b = Player.body.pos;
    this.tipCool -= dt; this.lineCool -= dt; this.flashT = Math.max(0, this.flashT - dt);
    this.shriekT = Math.max(0, this.shriekT - dt);
    // the shriek: your head rings, the room swims red
    if (this.shriekT > 0) { const P = Renderer.post; P.redWave = Math.max(P.redWave, 0.35 * Math.min(1, this.shriekT)); P.fear = Math.max(P.fear, 0.5); Player.addTrauma(dt * 0.25); }
    // a hand that is holding on (Clara's key in a tug, or the transom she is riding): it stays clamped
    for (const h of [this.tug.h, this.ride]) if (h) { h.state = HAND.LATCHED; h.latchKind = 'clara'; h.latchTime = 0; h.hold = true; }
    // a reload puts the breakables back after the cast: once she is out of her case, it stays broken
    if (c && c.state !== 'CASE' && this.caseB && !this.caseB.broken) { this.caseB.broken = true; this.caseB.collider.enabled = false; this.caseB.t = 99; }
    if (c) this.updateClara(dt, c, b);
    if (Game.stage !== 6) return;
    this.updateRoom(dt, c, S, b);
  },

  // ---------------------------------------------------------------- Clara
  claraWalk(c, tx, tz, sp, dt, face) {
    const dx = tx - c.pos[0], dz = tz - c.pos[2], d = Math.hypot(dx, dz);
    if (d > 0.04) {
      const st = Math.min(d, sp * dt); c.pos[0] += dx / d * st; c.pos[2] += dz / d * st;
      if (face !== false) c.yaw += wrapAngle(Math.atan2(-dx, -dz) - c.yaw) * Math.min(1, dt * 8);
      c.walkPh += st * 9; c.walkAmt = damp(c.walkAmt, 1, 10, dt);
    } else c.walkAmt = damp(c.walkAmt, 0, 8, dt);
    return d;
  },
  claraPath(c, tx, tz, sp, dt) {
    this.repath -= dt;
    if (this.repath <= 0 || !this.pathLen) { this.repath = 0.5; this.pathLen = NavGrid.findPath(c.pos[0], c.pos[2], tx, tz, this.path, 200); this.pathIdx = Math.min(1, this.pathLen - 1); }
    let gx = tx, gz = tz;
    if (this.pathLen > 1 && Math.hypot(tx - c.pos[0], tz - c.pos[2]) > 1.6) {
      while (this.pathIdx < this.pathLen - 1 && Math.hypot(this.path[this.pathIdx * 2] - c.pos[0], this.path[this.pathIdx * 2 + 1] - c.pos[2]) < 0.5) this.pathIdx++;
      gx = this.path[this.pathIdx * 2]; gz = this.path[this.pathIdx * 2 + 1];
    }
    this.claraWalk(c, gx, gz, sp, dt);
    return Math.hypot(tx - c.pos[0], tz - c.pos[2]);
  },
  faceYaw(c, tx, tz, k, dt) { c.yaw += wrapAngle(Math.atan2(-(tx - c.pos[0]), -(tz - c.pos[2])) - c.yaw) * Math.min(1, dt * k); },
  setHands(c, l, r, k, dt) { for (let i = 0; i < 3; i++) { c.hl[i] = damp(c.hl[i], l[i], k, dt); c.hr[i] = damp(c.hr[i], r[i], k, dt); } },
  claraTo(c, state) { c.state = state; c.timer = 0; },
  overBelt(x, z) { if (Math.abs(x) > 12.8) return false; for (const B of FAB_BELTS) if (z > B.z0 - 0.3 && z < B.z1 + 0.3) return true; return false; },

  updateClara(dt, c, b) {
    const t = Game.time, CT = typeof ClaraTalk !== 'undefined' ? ClaraTalk : null, DH = SCALE.doorHeight;
    c.timer += dt; c.hitFlash = Math.max(0, c.hitFlash - dt * 3);
    c.keyAng += dt * c.keySpin;
    const dP = Math.hypot(b[0] - c.pos[0], b[2] - c.pos[2]);
    const idleHands = () => this.setHands(c, [-0.17, 0.36 + Math.sin(t * 2) * 0.01, -0.03], [0.17, 0.36 + Math.sin(t * 2 + 1) * 0.01, -0.03], 6, dt);
    switch (c.state) {
      case 'GONE': case 'HIDDEN': return;
      case 'CASE': {
        // crying behind the glass: her hands over her face, shoulders shaking
        c.walkAmt = 0; c.fly = 0; c.lean = 0.12; c.headPitch = 0.35 + Math.sin(t * 7) * 0.04; c.headRoll = Math.sin(t * 1.3) * 0.06; c.keySpin = 0.3;
        this.setHands(c, [-0.05, 0.72 + Math.sin(t * 7) * 0.012, -0.13], [0.05, 0.72 + Math.sin(t * 7 + 0.5) * 0.012, -0.13], 8, dt);
        if (Game.stage !== 6) return;
        if (!this.said.caseSeen && Streaming.visible[7] && dP < 6.5 && Enemies.reveal && Enemies.reveal.done && Game.isGameplay()) {
          this.said.caseSeen = true;
          if (!(CT && CT.moment('CASE_SEEN'))) this.say('CHERUB', '(crying, muffled through the glass) Hello? Is somebody there? Please... please don\'t leave me in here...');
          GrabPack.showHint('A DOLL IN A GLASS CASE - your BLUE hand\'s pressure cracks glass');
        }
        if (this.caseB && this.caseB.broken) {
          this.claraTo(c, 'FREED'); c.friendly = true; c.headPitch = 0;
          sfx('cherubGiggle', V3.set(_bf.a, c.pos[0], 1.0, c.pos[2]));
          if (!(CT && CT.moment('FREED'))) this.say('CHERUB', '(gasping, then sweet as sugar) Oh! Thank you, thank you! I\'m Clara. Cherubin Clara!');
        }
        return;
      }
      case 'FREED': {
        // she hops down off the plinth and toddles to the wall by the power node... and her key runs down
        if (c.timer < 0.5) { c.pos[1] = BELFRY.caseC[1] + Math.sin(c.timer / 0.5 * Math.PI) * 0.25; c.fly = 0.4; }
        else { c.pos[1] = Math.max(0, c.pos[1] - dt * 2); c.fly = damp(c.fly, 0, 6, dt); }
        c.lean = damp(c.lean, 0, 4, dt); c.headRoll = damp(c.headRoll, 0, 4, dt);
        this.setHands(c, [-0.2, 0.62, -0.05], [0.2, 0.62, -0.05], 6, dt);
        const d = this.claraWalk(c, -12.5, -179.1, 1.2, dt);
        if (d < 0.1 && c.timer > 2.2) {
          this.claraTo(c, 'RUNDOWN'); c.keySpin = 0;
          sfx('dollTick', V3.set(_bf.a, c.pos[0], 0.6, c.pos[2]));
          this.say('CHERUB', BELFRY_LINES.rundown);
          UI.setObjective('Clara\'s key has run down. Latch a hand on the power node by her case, then hit her with your other hand to wind her up.');
        }
        return;
      }
      case 'RUNDOWN':
        // slumped, the key still, facing you
        c.walkAmt = damp(c.walkAmt, 0, 6, dt); c.lean = damp(c.lean, 0.35, 3, dt); c.headPitch = damp(c.headPitch, 0.55, 3, dt); c.headRoll = damp(c.headRoll, 0.25, 2, dt);
        this.setHands(c, [-0.15, 0.28, 0.02], [0.15, 0.28, 0.02], 4, dt);
        this.faceYaw(c, b[0], b[2], 2, dt);
        return;
      case 'WOUND':
        // the charge runs through her: the key whirs, her head jerks, the eyes go red for a blink
        c.keySpin = damp(c.keySpin, c.timer < 0.8 ? 18 : 1, 3, dt); c.lean = damp(c.lean, 0, 6, dt); c.headPitch = damp(c.headPitch, 0, 6, dt);
        c.headRoll = c.timer < 1.0 ? Math.sin(c.timer * 40) * 0.3 : damp(c.headRoll, 0, 6, dt);
        c.redEye = c.timer > 0.5 && c.timer < 0.85 ? 1 : 0;
        idleHands();
        if (c.timer > 2.2) { this.claraTo(c, 'FOLLOW'); c.redEye = 0; c.keySpin = 0.8; this.crumbs.length = 0; UI.setObjective('Clara knows the way into THE BELFRY - the locked door in the west wall. Get the LINE POWER fuse back from Samuel.'); }
        return;
      case 'FOLLOW': {
        if (CT) CT.banter(dt);
        // along your trail: walking, and fluttering over the belts (and to catch up)
        const cr = this.crumbs, last = cr.length ? cr[cr.length - 1] : null;
        if (!last || Math.hypot(b[0] - last[0], b[2] - last[1]) > 0.5) { cr.push([b[0], b[2]]); if (cr.length > 80) cr.shift(); }
        while (cr.length > 1 && Math.hypot(cr[0][0] - c.pos[0], cr[0][1] - c.pos[2]) < 0.35) cr.shift();
        const far = dP > 9;
        if (dP > 2.1 && cr.length) this.claraWalk(c, cr[0][0], cr[0][1], far ? 5.2 : 3.4, dt);
        else { c.walkAmt = damp(c.walkAmt, 0, 8, dt); this.faceYaw(c, b[0], b[2], 3, dt); }
        const air = far || this.overBelt(c.pos[0], c.pos[2]);
        c.fly = damp(c.fly, air ? 1 : 0, 5, dt); c.pos[1] = damp(c.pos[1], air ? 0.6 : 0, 5, dt);
        c.lean = damp(c.lean, c.walkAmt * 0.1, 4, dt); c.headPitch = damp(c.headPitch, -0.1, 4, dt); c.headRoll = damp(c.headRoll, 0, 4, dt);
        // now and then, when you are not looking straight at her, the red in her eyes comes and goes
        c.redEye = Math.sin(t * 0.37) > 0.995 ? 1 : 0;
        idleHands();
        if (dP > 40) { V3.set(c.pos, b[0] - 1.5, 0, b[2] + 1.0); cr.length = 0; }
        if (Streaming.current === 7 && Math.hypot(b[0] - BELFRY.door[0], b[2] - BELFRY.door[1]) < 7.5 && this.doorOpen) this.claraTo(c, 'LEAD');
        else if (Streaming.current === 7 && Math.hypot(b[0] - BELFRY.door[0], b[2] - BELFRY.door[1]) < 7.5) {
          this.claraTo(c, 'DOOR');
          if (!(CT && CT.moment('DOOR'))) this.say('CHERUB', 'It\'s locked! There\'s a little window over the door - send a hand up and I\'ll ride it over!');
          UI.setObjective('THE BELFRY DOOR IS LOCKED. Fire a hand at the open gap over the door - Clara will ride it over and unlock it from inside.');
        }
        return;
      }
      case 'DOOR': {
        // by the door, looking up at the transom, bouncing on her toes
        const d = this.claraWalk(c, -13.1, -195.4, 3.0, dt);
        c.fly = damp(c.fly, 0, 6, dt); c.pos[1] = damp(c.pos[1], 0, 6, dt);
        if (d < 0.1) { c.yaw += wrapAngle(Math.PI / 2 - c.yaw) * Math.min(1, dt * 6); c.headPitch = damp(c.headPitch, -0.45, 4, dt); }
        this.setHands(c, [-0.18, 0.8 + Math.sin(t * 6) * 0.03, -0.1], [0.18, 0.8 + Math.sin(t * 6 + 2) * 0.03, -0.1], 6, dt);
        if (c.timer > 6 && !this.said.perch && !Dialogue.busy()) { this.said.perch = true; if (!(CT && CT.moment('PERCH'))) this.say('CHERUB', BELFRY_LINES.doorWait); }
        if (c.timer > 26 && c.timer % 20 < dt) this.say('CHERUB', BELFRY_LINES.doorWait, DLG_BARK);
        return;
      }
      case 'RIDE': {
        // she jumps for the hand on the transom and swings herself up onto the sill
        const u = Math.min(1, c.timer / 0.7);
        c.pos[0] = c.from[0] + (-14.1 - c.from[0]) * u; c.pos[2] = c.from[2] + (-195.4 - c.from[2]) * u;
        c.pos[1] = c.from[1] + (DH + 0.12 - c.from[1]) * u + Math.sin(u * Math.PI) * 0.6;
        c.fly = 1; c.yaw = Math.PI / 2; this.setHands(c, [-0.12, 1.0, -0.08], [0.12, 1.0, -0.08], 12, dt);
        if (u >= 1) { this.claraTo(c, 'PERCH'); sfx('clamp', c.pos); }
        return;
      }
      case 'PERCH':
        // sitting on the transom sill, legs dangling, waving down at you
        c.fly = damp(c.fly, 0.5, 6, dt); c.pos[1] = DH + 0.12; c.yaw += wrapAngle(-Math.PI / 2 - c.yaw) * Math.min(1, dt * 5);
        this.setHands(c, [-0.17, 0.4, -0.03], [0.2, 0.95 + Math.sin(t * 9) * 0.05, -0.06], 10, dt);
        if (c.timer > 1.3) {
          if (this.ride) { GrabPack.release(this.ride, true); this.ride.hold = false; this.ride = null; }
          this.claraTo(c, 'OVER'); V3.copy(c.from, c.pos); c.sector = 19;
        }
        return;
      case 'OVER': {
        // down the other side; a rattle and a clunk at the lock; the door rolls open
        if (c.timer < 0.6) { const u = c.timer / 0.6; c.pos[0] = c.from[0] - 1.0 * u; c.pos[1] = (DH + 0.12) * (1 - u * u); c.fly = 1 - u; c.yaw = Math.PI / 2; }
        else { c.pos[1] = 0; c.fly = 0; c.yaw += wrapAngle(-Math.PI / 2 - c.yaw) * Math.min(1, dt * 6); this.setHands(c, [-0.06, 0.55, -0.32], [0.06, 0.6, -0.32], 10, dt); }
        if (c.timer > 0.9 && c.timer - dt <= 0.9) sfx('click', V3.set(_bf.a, -14.6, 1.2, -195.4));
        if (c.timer > 2.0) {
          const DB = Level.doorById('DB'); if (DB) DB.locked = false;
          Doors.setOpen('DB', true); this.doorOpen = true;
          sfx('doorStart', V3.set(_bf.a, -14.25, 1.5, -195.4));
          if (!(CT && CT.moment('OVER'))) this.say('CHERUB', '(from the other side) Got it! It\'s open! Come in, come in!');
          this.claraTo(c, 'LEAD');
        }
        return;
      }
      case 'LEAD': {
        if (CT) CT.banter(dt);
        // down the aisle to the brass plate, a few steps at a time, waiting for you
        const inRoom = b[0] < -14.6;
        c.sector = c.pos[0] < -14.3 ? 19 : 7;
        if (inRoom && !this.said.lead) { this.said.lead = true; if (!(CT && CT.moment('LEAD'))) this.say('CHERUB', 'This way! The fuse is just through here!'); }
        const tx = BELFRY.plate[0] - 2.4, gap = Math.hypot(b[0] - c.pos[0], b[2] - c.pos[2]);
        if (!this.said.lead || gap > 7) { c.walkAmt = damp(c.walkAmt, 0, 8, dt); this.faceYaw(c, b[0], b[2], 4, dt); this.setHands(c, [-0.17, 0.36, -0.03], [0.22, 0.9 + Math.sin(t * 8) * 0.06, -0.1], 8, dt); if (gap > 9 && this.lineCool <= 0) { this.lineCool = 9; this.say('CHERUB', belfryPick(BELFRY_LINES.leadWait), DLG_BARK); } }
        else if (this.claraWalk(c, tx, -195.4, 1.7, dt) < 0.1) {
          this.faceYaw(c, b[0], b[2], 5, dt);
          this.setHands(c, [-0.17, 0.36, -0.03], [0.24, 0.62, -0.28], 8, dt);
          if (!this.said.plate && gap < 6) { this.said.plate = true; this.say('CHERUB', BELFRY_LINES.plate, DLG_BARK); }
        } else idleHands();
        c.fly = damp(c.fly, 0, 6, dt); c.pos[1] = damp(c.pos[1], 0, 6, dt);
        return;
      }
      case 'TRAP': {
        // up she goes, wings beating, in a long arc to the booth on the north wall
        const u = Math.min(1, c.timer / 2.6), e = u * u * (3 - 2 * u);
        c.pos[0] = c.from[0] + (BELFRY.claraBooth[0] - c.from[0]) * e; c.pos[2] = c.from[2] + (BELFRY.claraBooth[2] - c.from[2]) * e;
        c.pos[1] = c.from[1] + (BELFRY.claraBooth[1] - c.from[1]) * e + Math.sin(u * Math.PI) * 2.5;
        c.fly = 1; c.redEye = damp(c.redEye, 1, 3, dt); c.keySpin = 4;
        c.yaw += wrapAngle(Math.atan2(-(BELFRY.claraBooth[0] - c.from[0]), -(BELFRY.claraBooth[2] - c.from[2])) - c.yaw) * Math.min(1, dt * 4);
        this.setHands(c, [-0.24, 0.55, 0.05], [0.24, 0.55, 0.05], 6, dt);
        if (u >= 1) { this.placeClaraBooth(c); c.keySpin = 0.8; }
        return;
      }
      case 'BOOTH':
        // in her booth: arms folded, watching, pointing whenever she calls out
        c.fly = damp(c.fly, 0, 4, dt); c.redEye = 1; c.walkAmt = 0; c.lean = 0; c.headPitch = damp(c.headPitch, 0.25, 3, dt);
        this.faceYaw(c, b[0], b[2], 2, dt); c.yaw = clamp(wrapAngle(c.yaw - Math.PI), -1.1, 1.1) + Math.PI;
        if (c.pointT > 0) { c.pointT -= dt; this.setHands(c, [0.06, 0.5, -0.12], [0.14, 0.78, -0.36], 12, dt); }
        else this.setHands(c, [0.07, 0.5, -0.13], [-0.07, 0.52, -0.13], 6, dt);
        return;
      case 'FALL': {
        // down with the booth
        const B = this.booth;
        c.pos[1] = BELFRY.claraBooth[1] * (1 - B.fall) + 0.2 * B.fall; c.pos[2] = BELFRY.claraBooth[2] + 2.3 * B.fall;
        c.roll = Math.sin(c.timer * 9) * 0.5 * (1 - B.fall); c.fly = 0.6;
        this.setHands(c, [-0.25, 0.95, -0.05], [0.25, 0.95, -0.05], 12, dt);
        if (B.fall >= 1) { this.claraTo(c, 'FALLEN'); c.pos[1] = 0; c.cracks = 1; }
        return;
      }
      case 'FALLEN':
        // in the wreck on her back... then up, one wing bent
        c.fly = 0; c.roll = c.timer < 1.6 ? damp(c.roll, 1.3, 6, dt) : damp(c.roll, 0, 5, dt); c.lean = c.timer < 1.6 ? -0.4 : damp(c.lean, 0, 5, dt);
        idleHands();
        if (c.timer > 2.6) {
          this.say('CHERUB_COLD', BELFRY_LINES.getUp);
          c.fighting = true; c.panel = Math.abs(b[2] - BELFRY.panels[0]) > Math.abs(b[2] - BELFRY.panels[1]) ? 0 : 1;
          this.claraTo(c, 'TO_PANEL'); this.pathLen = 0;
        }
        return;
      case 'TO_PANEL': {
        c.roll = damp(c.roll, 0, 6, dt); c.lean = damp(c.lean, 0.15, 4, dt); c.fly = 0; c.pos[1] = 0;
        this.setHands(c, [-0.2, 0.5, 0.05], [0.2, 0.5, 0.05], 6, dt);
        const pz = BELFRY.panels[c.panel];
        if (this.claraPath(c, -42.95, pz, 2.6, dt) < 0.25) { this.claraTo(c, 'REWIRE'); this.lineCool = 3; }
        if (c.timer > 20) { V3.set(c.pos, -42.95, 0, pz); }
        return;
      }
      case 'REWIRE': {
        // tearing at the truss circuit: sparks, and the roof groaning
        c.yaw += wrapAngle(Math.PI / 2 - c.yaw) * Math.min(1, dt * 8); c.walkAmt = 0; c.lean = 0.1;
        this.setHands(c, [-0.09, 0.62 + Math.sin(t * 11) * 0.04, -0.3], [0.09, 0.6 + Math.sin(t * 13) * 0.05, -0.32], 14, dt);
        c.work += dt / 14;
        const pz = BELFRY.panels[c.panel];
        if (gameRng() < dt * (3 + c.work * 10)) { V3.set(_bf.a, -43.6, 1.5 + gameRng() * 0.6, pz + (gameRng() - 0.5) * 0.8); Particles.burst(_bf.a, 5, 'spark'); if (gameRng() < 0.3) sfx('cableArc', _bf.a); }
        if (this.lineCool <= 0) { this.lineCool = 7 + gameRng() * 4; this.say('CHERUB_COLD', belfryPick(BELFRY_LINES.rewire), DLG_BARK); }
        this.tipOnce('tug');
        if (c.work >= 1) {
          c.work = 0; this.caveIn(b[0], b[2]);
          this.say('CHERUB_COLD', belfryPick(BELFRY_LINES.caveIn), DLG_BARK);
          c.panel = 1 - c.panel; this.claraTo(c, 'TO_PANEL'); this.pathLen = 0;
        }
        return;
      }
      case 'TUGGED': {
        // hooked by the key: she digs her heels in and pulls away from you
        const h = this.tug.h;
        if (!h || V3.dist(Player.body.pos, c.pos) > 24) { this.loseTug(c); return; }
        this.tug.v -= dt * (0.2 + this.shocks * 0.05);
        const dx = c.pos[0] - b[0], dz = c.pos[2] - b[2], l = Math.hypot(dx, dz) || 1;
        c.yaw += wrapAngle(Math.atan2(dx, dz) - c.yaw) * Math.min(1, dt * 8);   // her back (the key) to you
        c.lean = -0.25 - Math.sin(t * 17) * 0.05; c.walkPh += dt * 14; c.walkAmt = 0.7; c.keySpin = -6;
        c.pos[0] += dx / l * dt * 0.3 * (1 - this.tug.v); c.pos[2] += dz / l * dt * 0.3 * (1 - this.tug.v);
        this.setHands(c, [-0.2, 0.7, -0.15], [0.2, 0.72, -0.15], 12, dt);
        this.keyPos(c, h.pos);
        this.keepIn(c.pos, false);
        if (this.tug.v >= 1) this.winTug(c);
        else if (this.tug.v <= 0) this.loseTug(c);
        return;
      }
      case 'DAZED':
        // spun round and dizzy: the key wobbling backwards, her head lolling
        c.lean = damp(c.lean, 0, 4, dt); c.walkAmt = 0; c.keySpin = -2 + Math.sin(t * 3) * 1.5;
        c.headRoll = Math.sin(t * 4) * 0.35; c.headPitch = 0.2 + Math.sin(t * 3.1) * 0.15; c.yaw += dt * 1.2;
        this.setHands(c, [-0.24, 0.42 + Math.sin(t * 5) * 0.05, 0.0], [0.24, 0.42 + Math.cos(t * 5) * 0.05, 0.0], 6, dt);
        if (gameRng() < dt * 3) { V3.set(_bf.a, c.pos[0], 1.1, c.pos[2]); Particles.burst(_bf.a, 2, 'spark'); }
        if (c.timer > 5) { c.headRoll = 0; this.claraTo(c, 'TO_PANEL'); this.pathLen = 0; }
        return;
      case 'SHOCKED':
        // the charge goes through her: rigid, sparking, smoking
        c.keySpin = 30; c.lean = Math.sin(c.timer * 40) * 0.15; c.headRoll = Math.sin(c.timer * 33) * 0.3; c.hitFlash = 0.6;
        this.setHands(c, [-0.3, 0.9, -0.05], [0.3, 0.9, -0.05], 14, dt);
        if (gameRng() < dt * 14) { V3.set(_bf.a, c.pos[0], 0.7, c.pos[2]); Particles.burst(_bf.a, 3, 'spark'); }
        if (gameRng() < dt * 6) { V3.set(_bf.a, c.pos[0], 1.0, c.pos[2]); Particles.burst(_bf.a, 1, 'steam'); }
        if (c.timer > 1.5) {
          c.lean = 0; c.headRoll = 0; c.keySpin = 0.8;
          if (this.shocks >= 3) { this.claraTo(c, 'OVERWIND'); Dialogue.clear(); this.say('CHERUB_COLD', BELFRY_LINES.overwind); sfx('servoWhine', c.pos); }
          else { c.panel = 1 - c.panel; this.claraTo(c, 'TO_PANEL'); this.pathLen = 0; }
        }
        return;
      case 'OVERWIND': {
        // her key spins faster and faster and will not stop
        c.keySpin = 8 + c.timer * 30; c.lean = Math.sin(c.timer * (10 + c.timer * 20)) * 0.12; c.headRoll = Math.sin(c.timer * 27) * 0.4; c.headYaw = Math.sin(c.timer * 19) * 0.5;
        c.redEye = 1; c.hitFlash = Math.max(c.hitFlash, c.timer * 0.3);
        this.setHands(c, [-0.06, 0.82, -0.12], [0.06, 0.82, -0.12], 12, dt);
        c.tickT = (c.tickT || 0) - dt; if (c.tickT <= 0) { c.tickT = Math.max(0.04, 0.25 - c.timer * 0.08); sfx('dollTick', c.pos); }
        if (gameRng() < dt * (4 + c.timer * 10)) { V3.set(_bf.a, c.pos[0], 0.6, c.pos[2]); Particles.burst(_bf.a, 3, 'spark'); }
        if (c.timer > 2.6) this.detonate(c);
        return;
      }
      case 'BROKEN':
        // in pieces on the boards, smoking now and then
        c.keySpin = 0; c.redEye = damp(c.redEye, 0, 0.5, dt); c.roll = 1.45; c.lean = -0.2; c.headYaw = 0.7; c.headRoll = 0.4; c.headPitch = 0.3; c.hitFlash = 0;
        this.setHands(c, [-0.28, 0.3, -0.1], [0.3, 0.45, 0.1], 4, dt);
        if (gameRng() < dt * 0.8) { V3.set(_bf.a, c.pos[0], 0.3, c.pos[2]); Particles.burst(_bf.a, 2, 'steam'); if (gameRng() < 0.5) Particles.burst(_bf.a, 3, 'spark'); }
        return;
      case 'TAKEN':
        // in the arm's fist (it moves her)
        c.keySpin = 0; c.fly = 0.3; c.roll = damp(c.roll, 0, 3, dt); c.headPitch = 0.5; idleHands();
        return;
    }
  },
  // she bursts: sparks, smoke, her wings torn off, and she lies broken
  detonate(c) {
    V3.set(_bf.a, c.pos[0], 0.6, c.pos[2]);
    sfx('overload', _bf.a); sfx('shatter', _bf.a); sfx('blast', _bf.a);
    Particles.burst(_bf.a, 80, 'spark'); Particles.burst(_bf.a, 30, 'steam'); Particles.burst(_bf.a, 24, 'debris');
    Lights.pulse(_bf.a, 1.0, 0.6, 0.3, 9, 6, 0.6);
    Player.addTrauma(0.5); Renderer.post.flash = 0.5;
    c.wingsOff = true; c.cracks = 4; c.fighting = false; c.redEye = 1; c.headYaw = 0;
    this.claraTo(c, 'BROKEN');
    const CT = typeof ClaraTalk !== 'undefined' ? ClaraTalk : null;
    const S = Enemies.seraph;
    this.phase = 3;
    // Samuel sees what you did to her
    if (S && S.active) { S.blitz = 3; S.state = 'CHASE'; S.timer = 0; S.lastT = 0; V3.copy(S.last, Player.body.pos); S.guard = 0; }
    Dialogue.clear();
    this.say('SERAPH', '(roaring, a long broken howl through the mask) CLAAARAAA!');
    if (CT) CT.moment('CLARA_BROKEN');
    UI.setObjective('CLARA IS BROKEN - and Samuel is coming for you. Pull the CLOCK CLUTCH on the west wall, stand in front of the spinning gears, and let him pounce.');
    GrabPack.showHint('PULL THE CLOCK CLUTCH (west wall), THEN LURE HIS POUNCE INTO THE GEARS');
  },
  // the hand that hit her hooked her key: the tug of war starts
  startTug(c, h) {
    this.tug.h = h; this.tug.v = 0.35;
    h.state = HAND.LATCHED; h.latchKind = 'clara'; h.latchRef = null; h.latchTime = 0; h.hold = true; this.keyPos(c, h.pos);
    c.state = 'TUGGED'; c.timer = 0;
    sfx('clamp', h.pos); Particles.burst(h.pos, 10, 'spark');
    this.say('CHERUB_COLD', belfryPick(BELFRY_LINES.hooked), DLG_CUT);
    GrabPack.showHint('HOOKED HER KEY - MASH FIRE TO PULL HER OFF THE PANEL');
  },
  endTug(release) {
    const h = this.tug.h; this.tug.h = null;
    if (h) { h.hold = false; if (release) GrabPack.release(h, true); }
  },
  winTug(c) {
    this.endTug(true);
    // yanked off her feet towards you, spinning
    const b = Player.body.pos, dx = b[0] - c.pos[0], dz = b[2] - c.pos[2], l = Math.hypot(dx, dz) || 1;
    c.pos[0] += dx / l * 1.4; c.pos[2] += dz / l * 1.4; this.keepIn(c.pos, false);
    c.state = 'DAZED'; c.timer = 0; c.work = Math.max(0, c.work - 0.35);
    V3.set(_bf.a, c.pos[0], 0.4, c.pos[2]); sfx('thump', _bf.a); Particles.burst(_bf.a, 12, 'debris');
    this.say('CHERUB_COLD', BELFRY_LINES.tugWin, DLG_BARK);
    GrabPack.showHint('SHE\'S DAZED - latch a power node with one hand, hit her with the other!');
    this.tipOnce('daze');
  },
  loseTug(c) {
    this.endTug(true);
    sfx('snap', c.pos);
    c.state = 'REWIRE'; c.timer = 0;
    if (Math.abs(c.pos[0] + 42.95) > 0.6) { c.state = 'TO_PANEL'; this.pathLen = 0; }
    this.say('CHERUB_COLD', BELFRY_LINES.tugLose, DLG_BARK);
    GrabPack.showHint('SHE PULLED FREE - hook her again and mash fire faster');
  },
  // presses of fire while her key is hooked go into the tug (and do not fire hands)
  tugInput(f0, f1) {
    if (!this.tug.h) return false;
    const n = (f0 ? 1 : 0) + (f1 ? 1 : 0);
    if (n) { this.tug.v += 0.085 * n; sfx('servoWhine', this.tug.h.pos); Player.addTrauma(0.04); }
    return true;
  },
  shock(c, at) {
    this.shocks++;
    Dialogue.clear();
    this.say('CHERUB_COLD', BELFRY_LINES.shock[(this.shocks - 1) % BELFRY_LINES.shock.length]);
    sfx('shock', at); sfx('cherubShriek', at); Particles.burst(at, 40, 'spark');
    Lights.pulse(at, 0.45, 0.85, 1.0, 7, 4.5, 0.6);
    c.state = 'SHOCKED'; c.timer = 0; c.cracks = Math.min(4, c.cracks + 1);
    // her shriek: your legs go to jelly a moment, and Samuel goes berserk
    this.shriekT = 3.0;
    const S = Enemies.seraph;
    if (S && S.active) { S.blitz = 6; Dialogue.say('SERAPH', belfryPick(SERAPH_LINES.blitz), DLG_BARK); if (S.state === 'STUNNED') S.stun = Math.min(S.stun, 0.3); }
    GrabPack.showHint(this.shocks >= 3 ? 'HER KEY IS OVERWINDING' : 'SHOCKED (' + this.shocks + '/3) - she shrieks and Samuel goes berserk: RUN');
  },

  // ---------------------------------------------------------------- the room's business: the trap and the fight
  updateRoom(dt, c, S, b) {
    const inRoom = Level.sectorAt(b[0], b[2]) === 19 && Game.isGameplay();
    // the amplifiers recharge, the pillars settle, the gears turn
    for (const a of this.amps) { a.cool = Math.max(0, a.cool - dt); if (a.blastT >= 0) { a.blastT += dt; if (a.blastT > 0.6) a.blastT = -1; } }
    for (const p of this.pillars) p.shake = Math.max(0, p.shake - dt * 2);
    this.updateGears(dt, S);
    this.updateCaveIns(dt, b);
    if (this.booth.t >= 0) { this.booth.t += dt; this.booth.fall = Math.min(1, this.booth.t / 1.1); if (this.booth.fall >= 1 && this.booth.t - dt < 1.1) this.boothLand(); }
    if (this.holeOpen) { this.holeT += dt; this.lightShafts(dt); }
    this.updateLights(dt, S);
    // ---- before the trap: the plate ----
    if (this.phase === 0 && !this.trapped) {
      const P = BELFRY.plate, onPlate = Math.abs(b[0] - P[0]) < P[2] + 0.2 && Math.abs(b[2] - P[1]) < P[3];
      if (c && c.state === 'LEAD' && inRoom && (onPlate || b[0] < P[0] - 1.5)) this.springTrap(c, S);
      // (in without her - the door was only open for him a moment: it lets you back out)
      else if (inRoom && !this.doorOpen && c && c.state !== 'LEAD' && Enemies.reveal && Enemies.reveal.done) {
        const DB = Level.doorById('DB'); if (DB) DB.locked = false; Doors.setOpen('DB', true); this.doorOpen = true;
      }
      return;
    }
    // ---- the trap: her speech from the booth, then she wakes him ----
    if (this.phase === 0 && this.trapped) {
      if (this.trapT >= 0) {
        this.trapT += dt;
        if (this.trapT > 0.6 && this.trapT - dt <= 0.6) { this.trapped = true; Game.saveCheckpoint(6); }
        if ((this.trapT > 7 && !Dialogue.busy()) || this.trapT > 40) this.beginFight(S);
      } else if (this.resumeT >= 0) {
        this.resumeT += dt;
        if (this.resumeT > 1.2 && this.resumeT - dt <= 1.2) this.say('CHERUB_COLD', BELFRY_LINES.resume);
        if (this.resumeT > 3.5) this.beginFight(S);
      }
      return;
    }
    if (this.phase === 1) this.updateCallouts(dt, c, S, b);
    if (this.phase >= 1 && this.phase <= 2 && S && S.state === 'CHASE' && this.tipCool <= 0) this.tipOnce(this.phase === 1 ? 'amps' : 'hands');
    if (this.phase === 3) this.updateFinale(dt, c, S, b);
  },
  springTrap(c, S) {
    this.trapped = true; this.trapT = 0; this.plateDown = 1; this.crimson = 1;
    V3.set(_bf.a, Player.body.pos[0], 0.1, Player.body.pos[2]); sfx('click', _bf.a); sfx('thump', _bf.a);
    const DB = Level.doorById('DB'); Doors.setOpen('DB', false, true); if (DB) DB.locked = true; this.doorOpen = false;
    V3.set(_bf.b, -14.25, 1.5, -195.4); sfx('doorSlam', _bf.b);
    for (const q of this.lights) if (q.kind === 'room') q.L.flicker = 2;
    this.flashT = 1.6;
    Player.addTrauma(0.3); Pip.react('scared', 3);
    if (c) { c.friendly = false; V3.copy(c.from, c.pos); c.state = 'TRAP'; c.timer = 0; c.sector = 19; sfx('cherubGiggle', c.pos); }
    // the others' shock (ClaraTalk's TRAP moment cuts off whatever was being said), then the real Clara
    const CT = typeof ClaraTalk !== 'undefined' ? ClaraTalk : null;
    if (!(CT && CT.moment('TRAP'))) { Dialogue.clear(); this.say('CHERUB', BELFRY_LINES.trapGiggle, DLG_CUT); }
    const who = CT && CT.morselHere() ? 'Mister Morsel' : 'sweetie';
    for (const line of BELFRY_LINES.mono) this.say('CHERUB_COLD', line.replace('{who}', who));
    UI.setObjective('IT WAS A TRAP. The door is locked behind you and Clara is up in the booth...');
  },
  beginFight(S) {
    this.phase = 1; this.trapT = -1; this.resumeT = -1; this.crimson = 0.55;
    for (const q of this.lights) if (q.kind === 'room') q.L.flicker = q.f0;
    // all three come down, Samuel first, then Silas and Sadie off their own rafters
    for (const Q of Enemies.seraphs) { if (Q.state !== 'ROOST') Enemies.roost(Q); Enemies.wake(Q); }
    UI.setObjective('TRAPPED IN THE BELFRY. Samuel sees AND hears you - crouch and keep still to go quiet, and break his line of sight. Lure him near an amplifier (SUB-01 to SUB-04) and hit it: the blast drives him into the pillars. Bring three down.');
    GrabPack.showHint('HE HEARS YOUR FEET: walking carries, sprinting carries far, crouched and still is silent');
  },
  // from the booth she tells him where you are, whenever she can see you moving
  updateCallouts(dt, c, S, b) {
    if (!c || c.state !== 'BOOTH' || !S || !S.active) return;
    this.callT -= dt;
    if (this.callT > 0) return;
    const eye = V3.set(_bf.a, BELFRY.claraBooth[0], 7.1, BELFRY.claraBooth[2] + 0.9);
    const still = Math.hypot(Player.body.vel[0], Player.body.vel[2]) < 0.35;
    const sees = !Player.hidden && !(Player.crouching && still) && Enemies.clearLine(eye, Player.eyePos);
    if (!sees) {
      this.callT = 1.0; this.lostT += 1.0;
      if (this.lostT > 14 && this.lineCool <= 0) { this.lostT = 0; this.lineCool = 10; this.say('CHERUB_COLD', belfryPick(BELFRY_LINES.lost), DLG_BARK); }
      if (Player.crouching && still && !this.tips.crouch) this.tips.crouch = true;
      return;
    }
    this.lostT = 0;
    this.callT = (S.blitz > 0 ? 2.5 : 4.2) + gameRng() * 1.8;
    Enemies.tell(b[0], b[2]);
    c.pointT = 1.2;
    this.say('CHERUB_COLD', this.calloutLine(S, b), DLG_BARK);
    if (!this.tips.crouch && this.tipCool <= 0) this.tipOnce('crouch');
  },
  // "To your left, Sam!": where you are, from where he is looking (or a landmark if you are near one)
  calloutLine(S, b) {
    const L = BELFRY_LINES.call;
    if (b[0] > -17.5 && Math.abs(b[2] + 195.4) < 3) return belfryPick(L.door);
    if (b[0] < -39 && b[2] > -200 && b[2] < -192) return belfryPick(L.clock);
    for (const a of this.amps) if (Math.hypot(b[0] - a.x, b[2] - a.z) < 3) return belfryPick(L.amp);
    if (b[0] > -26 && b[0] < -17.8 && ((b[2] > -192.4 && b[2] < -187.2) || (b[2] > -204.8 && b[2] < -199.6))) return belfryPick(L.pews);
    for (const p of this.pillars) if (p.hp > 0 && Math.hypot(b[0] - p.x, b[2] - p.z) < 1.6) return belfryPick(L.pillar);
    const a = wrapAngle(Math.atan2(-(b[0] - S.pos[0]), -(b[2] - S.pos[2])) - S.yaw);
    if (Math.abs(a) < 0.6) return belfryPick(L.ahead);
    if (Math.abs(a) > 2.3) return belfryPick(L.behind);
    return belfryPick(a > 0 ? L.left : L.right);
  },
  // the gears: the clutch throws them in for 10 s
  updateGears(dt, S) {
    const G = this.gears, l = this.clutch;
    if (l && l.pulled && G.spin <= 0 && this.fightOn && !(S && S.state === 'PINNED')) {
      G.spin = 10; V3.set(_bf.a, -43.2, 2.2, -196); sfx('lever', _bf.a); sfx('klaxon', _bf.a); sfx('grind', _bf.a);
      GrabPack.showHint('THE GEARS ARE SPINNING (10 s) - get in front of them and make him jump');
    }
    if (G.spin > 0) {
      G.spin -= dt; G.ang += dt * 2.6;
      G.grindT -= dt; if (G.grindT <= 0) { G.grindT = 0.9; V3.set(_bf.a, -42.8, 2.2, -196); sfx('protoGrind', _bf.a); }
      if (G.spin <= 0 && l && !(S && (S.state === 'PINNED' || S.state === 'TAKEN'))) { l.pulled = false; l.wrench = 0; l.grab = null; l.angle = LEVER_UP; sfx('lever', l.pos); }
    } else G.ang += dt * 0.05;
    if (S && S.state === 'PINNED') G.ang += Math.sin(Game.time * 30) * dt * 0.6;
  },
  gearsSpinning() { return this.gears.spin > 0; },
  // where his pounce came down: in the turning gears, he is caught
  pounceLanded(S) {
    const B = BELFRY, inZone = S.pos[0] < -40.3 && S.pos[2] > B.gearZ[0] - 0.6 && S.pos[2] < B.gearZ[1] + 0.6;
    if (!inZone) return false;
    V3.set(_bf.a, -42.6, 1.6, S.pos[2]);
    if (!this.gearsSpinning()) {
      sfx('crash', _bf.a); Particles.burst(_bf.a, 14, 'debris');
      if (this.phase === 3 && !this.said.clutchTip) { this.said.clutchTip = true; this.tips.clutch = false; this.tipCool = 0; this.tipOnce('clutch'); }
      return false;
    }
    // PINNED: the teeth have him
    S.state = 'PINNED'; S.timer = 0; S.pos[0] = -41.3; S.yaw = -Math.PI / 2; S.blitz = 0;
    sfx('crash', _bf.a); sfx('boneCrack', _bf.a); sfx('protoGrind', _bf.a); Particles.burst(_bf.a, 40, 'spark'); Particles.burst(_bf.a, 20, 'debris');
    Player.addTrauma(0.6);
    Dialogue.clear(); this.say('SERAPH', SERAPH_LINES.pinned);
    // the fuse falls out of his jaws and clatters across the boards
    S.fuse = false; V3.set(_bf.b, -39.6, 0.2, -196.2); sfx('thump', _bf.b); Particles.burst(_bf.b, 8, 'spark');
    this.gears.spin = 99;
    this.arm.state = 'WAIT'; this.arm.t = 0; this.arm.who = 'SAM';
    GrabPack.showHint('PINNED IN THE GEARS');
    return true;
  },
  // the finale: the clutch, the pounces, and what comes down through the roof
  updateFinale(dt, c, S, b) {
    if (S && S.state === 'CHASE' && !this.tips.clutch && this.tipCool <= 0) this.tipOnce('clutch');
    const A = this.arm;
    if (A.state === 'NONE') return;
    A.t += dt;
    const H = BELFRY.hole;
    const target = A.who === 'SAM' ? V3.set(_bf.c, S.pos[0], S.pos[1] + 2.4, S.pos[2]) : V3.set(_bf.c, c.pos[0], c.pos[1] + 0.9, c.pos[2]);
    switch (A.state) {
      case 'WAIT':
        if (A.t > (A.who === 'SAM' ? 1.8 : 1.6)) {
          A.state = 'DOWN'; A.t = 0; V3.set(A.hand, H[0], 15.5, H[1]); A.grip = 0;
          V3.set(_bf.a, H[0], 13.5, H[1]); sfx('protoTick', _bf.a); sfx('creak', _bf.a); Particles.burst(_bf.a, 30, 'debris');
          Player.lockTarget = A.hand; Player.lockAmt = 0;
          if (A.who === 'SAM' && this.said.armSeen !== true) { this.said.armSeen = true; this.say('THIMBLE', '(barely a whisper) Bud... look up. Up in the hole...', DLG_NONE); }
        }
        break;
      case 'DOWN': {
        const u = Math.min(1, A.t / 1.8), e = u * u * (3 - 2 * u);
        V3.set(A.hand, H[0] + (target[0] - H[0]) * e, 15.5 + (target[1] + 0.6 - 15.5) * e, H[1] + (target[2] - H[1]) * e);
        A.grip = 0; Player.lockAmt = Math.min(0.05, Player.lockAmt + dt * 0.05);
        if (u >= 1) { A.state = 'GRAB'; A.t = 0; sfx('grab', A.hand); sfx('boneCrack', A.hand); Player.addTrauma(0.3); }
        break;
      }
      case 'GRAB':
        A.grip = Math.min(1, A.t / 0.5); V3.set(A.hand, target[0], target[1] + 0.6 - A.grip * 0.3, target[2]);
        if (A.t > 0.8) {
          A.state = 'UP'; A.t = 0; V3.copy(A.from, A.hand);
          if (A.who === 'SAM') { S.state = 'TAKEN'; S.timer = 0; this.say('SERAPH', SERAPH_LINES.taken); this.gears.spin = 0.5; }
          else { c.state = 'TAKEN'; c.timer = 0; this.say('CHERUB_COLD', BELFRY_LINES.taken); }
          sfx('protoWindUp', A.hand);
        }
        break;
      case 'UP': {
        const u = Math.min(1, A.t / 2.6), e = u * u;
        V3.set(A.hand, A.from[0] + (H[0] - A.from[0]) * e, A.from[1] + (17.5 - A.from[1]) * e, A.from[2] + (H[1] - A.from[2]) * e);
        if (A.who === 'SAM') { V3.set(S.pos, A.hand[0], A.hand[1] - 2.7, A.hand[2]); S.yaw += dt * 0.6; }
        else { V3.set(c.pos, A.hand[0], A.hand[1] - 1.2, A.hand[2]); }
        if (gameRng() < dt * 8) { V3.set(_bf.a, A.hand[0], A.hand[1] - 1, A.hand[2]); Particles.burst(_bf.a, 2, 'debris'); }
        if (u >= 1) {
          if (A.who === 'SAM') { S.state = 'TAKEN_GONE'; S.active = false; A.state = 'WAIT'; A.t = 0; A.who = 'CLARA'; }
          else { c.state = 'GONE'; A.state = 'NONE'; Player.lockTarget = null; Player.lockAmt = 0; this.win(); }
        }
        break;
      }
    }
  },
  win() {
    this.won = true; this.phase = 4; this.crimson = 0;
    const DB = Level.doorById('DB'); if (DB) DB.locked = false;
    Doors.setOpen('DB', true); this.doorOpen = true;
    for (const q of this.lights) { q.L.flicker = q.f0; }
    V3.set(_bf.a, BELFRY.bell[0], 8, BELFRY.bell[1]); sfx('bells', _bf.a);
    Player.addTrauma(0.2); Pip.react('scared', 2);
    this.say('THIMBLE', '(whispering) That was the Prototype. It took them. Both of them. ...It was right above us the whole time, bud.');
    this.say('THIMBLE', 'The fuse - it fell out of his mouth, by the clock. Grab it and let\'s get OUT of here.');
    UI.setObjective('Take the LINE POWER fuse Samuel dropped by the clock, then power the fabrication line: node on the west wall, loop both relays, plug LINE POWER.');
    GrabPack.showHint('THE BELFRY IS QUIET. The fuse is on the floor in front of the clock');
    if (Game.stage === 6) { Game.saveCheckpoint(6); Game.checkpoint.belfry = true; }
    if (typeof Banter !== 'undefined' && Banter.note) Banter.note('belfryWon');
  },

  // ---------------------------------------------------------------- the amplifiers, the pillars, the roof
  blastAmp(a, h) {
    // the amplifiers only come alive with the trap (Clara's booth powers them); before it, and after, they are dead
    if (!this.fightOn) { sfx('deny', a.pos); return; }
    if (a.cool > 0) { sfx('deny', a.pos); GrabPack.showHint(a.name + ' RECHARGING (' + Math.ceil(a.cool) + ' s)'); return; }
    a.cool = 8; a.blastT = 0;
    sfx('blast', a.pos); sfx('staticBurst', a.pos); sfx('thump', a.pos);
    Particles.burst(a.pos, 20, 'steam'); Particles.burst(a.pos, 12, 'spark');
    Lights.pulse(a.pos, 0.7, 0.8, 1.0, 9, 3.5, 0.35);
    const b = Player.body.pos, d = Math.hypot(b[0] - a.x, b[2] - a.z);
    Player.addTrauma(d < 8 ? 0.35 : 0.12);
    const S = Enemies.seraph, c = Enemies.cherubs[0];
    const pillar = this.phase === 1 ? this.nearestPillar(S ? S.pos : a.pos) : -1;
    // (the blast reaches the other two as well: they reel, but only Samuel is big enough to bring a pillar down)
    for (const Q of Enemies.seraphs) if (Q !== S) Enemies.overload(Q, a.pos, -1);
    if (S && Enemies.overload(S, a.pos, pillar)) {
      if (this.phase === 1 && c && c.state === 'BOOTH') this.say('CHERUB_COLD', BELFRY_LINES.ampWarn, DLG_BARK);
      GrabPack.showHint(pillar >= 0 ? 'OVERLOADED - HE IS RUNNING BLIND AT A PILLAR' : 'OVERLOADED - HE IS REELING');
    } else {
      // too far away: he only heard it (and comes to see what it was)
      EventBus.emit(EV.NOISE, a.x, 1, a.z, 30, 0);
      GrabPack.showHint('TOO FAR - HE HAS TO BE WITHIN 14 m OF ' + a.name);
    }
  },
  smashPillar(i, S) {
    const p = this.pillars[i]; if (!p || p.hp <= 0) return;
    p.hp--; p.shake = 1;
    V3.set(_bf.a, p.x, 1.8, p.z);
    sfx('crash', _bf.a); sfx('boneCrack', _bf.a); Particles.burst(_bf.a, 24, 'debris'); Particles.burst(_bf.a, 6, 'steam');
    Player.addTrauma(0.25);
    V3.set(_bf.b, p.x, 12.5, p.z); Particles.burst(_bf.b, 12, 'debris');
    if (p.hp > 0) return;
    // it goes: the shaft bursts, the top hangs from the roof, rubble everywhere
    p.col.max[1] = 1.3;
    sfx('collapse', _bf.a); sfx('bells', V3.set(_bf.b, BELFRY.bell[0], 8, BELFRY.bell[1]));
    Particles.burst(_bf.a, 50, 'debris'); Particles.burst(_bf.a, 16, 'steam');
    Player.addTrauma(0.5);
    this.pillarsDown++;
    const c = Enemies.cherubs[0];
    if (this.pillarsDown >= 3) { this.collapse(); return; }
    this.flashT = 1.0;
    if (c && c.state === 'BOOTH') this.say('CHERUB_COLD', BELFRY_LINES.pillar[Math.min(2, this.pillarsDown - 1)], DLG_CUT);
    GrabPack.showHint('PILLAR DOWN (' + this.pillarsDown + '/3)');
    if (this.pillarsDown === 2) this.tipOnce('pillars');
  },
  // three pillars gone: the roof tears open over the clock and the booth comes off the wall
  collapse() {
    const c = Enemies.cherubs[0], S = Enemies.seraph, H = BELFRY.hole;
    this.phase = 2; this.holeOpen = true; this.holeT = 0; this.booth.t = 0; this.crimson = 0.35; this.flashT = 2.0;
    V3.set(_bf.a, H[0], 13, H[1]); sfx('collapse', _bf.a); sfx('crash', _bf.a);
    for (let k = 0; k < 6; k++) { V3.set(_bf.b, H[0] + (gameRng() - 0.5) * H[2] * 2, 12.5, H[1] + (gameRng() - 0.5) * H[3] * 2); Particles.burst(_bf.b, 25, 'debris'); }
    Player.addTrauma(1.0); Renderer.post.flash = 0.6;
    this.moon.base = 5.5;
    if (S && S.active && S.state !== 'TAKEN') { S.state = 'STUNNED'; S.stun = 3.5; S.timer = 0; S.guard = 0; S.swing = 0; }
    // the roof coming in sends Silas and Sadie bolting up the walls into the dark: the rest is Samuel's fight
    for (const Q of Enemies.seraphs) if (Q !== S) Enemies.flee(Q);
    if (c) { c.state = 'FALL'; c.timer = 0; }
    Dialogue.clear(); this.say('CHERUB_COLD', BELFRY_LINES.fall);
    UI.setObjective('THE ROOF IS COMING DOWN - Clara is rewiring the truss circuits on the west wall to drop the rest on you. Hook her key with a hand and mash fire to pull her off, then hit her with a charged hand while she is dazed. Three shocks.');
  },
  boothLand() {
    V3.set(_bf.a, -29, 0.5, -211.5); sfx('crash', _bf.a); sfx('glassShatter', _bf.a); sfx('thump', _bf.a);
    Particles.burst(_bf.a, 60, 'debris'); Particles.burst(_bf.a, 30, 'spark');
    Player.addTrauma(0.6);
    this.dropRubble(false);
  },
  // part of the roof caves in where you stand: a trickle of grit, a warning ring, then the slab
  caveIn(x, z) {
    this.caveIns.push({ x, z, t: 0, y: 13.6, v: 0, state: 'WARN', rot: gameRng() * 6 });
    V3.set(_bf.a, x, 13.2, z); sfx('creak', _bf.a); Particles.burst(_bf.a, 10, 'debris');
  },
  updateCaveIns(dt, b) {
    for (let i = this.caveIns.length - 1; i >= 0; i--) {
      const q = this.caveIns[i]; q.t += dt;
      if (q.state === 'WARN') {
        if (gameRng() < dt * 12) { V3.set(_bf.a, q.x + (gameRng() - 0.5) * 1.6, 13.3, q.z + (gameRng() - 0.5) * 1.6); Particles.burst(_bf.a, 2, 'debris'); }
        if (q.t > 1.4) { q.state = 'FALL'; q.t = 0; }
      } else if (q.state === 'FALL') {
        q.v += 30 * dt; q.y = Math.max(0, q.y - q.v * dt);
        if (q.y <= 0) {
          q.state = 'REST'; q.t = 0; V3.set(_bf.a, q.x, 0.3, q.z);
          sfx('crash', _bf.a); Particles.burst(_bf.a, 40, 'debris'); Particles.burst(_bf.a, 10, 'steam'); Player.addTrauma(0.45);
          if (Math.hypot(b[0] - q.x, b[2] - q.z) < 1.7) Enemies.hurt(20, _bf.a, 'BURIED IN THE BELFRY ROOF');
        }
      } else if (q.t > 10) this.caveIns.splice(i, 1);
    }
  },
  // dust turning in the moonlight under the hole
  lightShafts(dt) {
    if (!Streaming.visible[19]) return;
    const H = BELFRY.hole;
    this.shaftAcc = (this.shaftAcc || 0) + dt * 10;
    while (this.shaftAcc > 1) {
      this.shaftAcc -= 1;
      const u = gameRng(), x = H[0] + (gameRng() - 0.5) * H[2] * 1.4, z = H[1] + (gameRng() - 0.5) * H[3] * 1.4;
      const p = Particles.spawn(PKIND.DUST, x - u * 1.2, 13.5 - u * 12.5, z + u * 0.6);
      if (!p) break;
      p.max = 2.5 + gameRng() * 2; p.size = 0.55 + gameRng() * 0.6; p.alpha = 0.05; p.additive = true; p.grow = 0.1; p.gravity = 0; p.drag = 0.5;
      V3.set(p.color, 0.5, 0.62, 0.9); V3.set(p.vel, -0.05, -0.08, 0.02);
      if (gameRng() < 0.6) { const q = Particles.spawn(PKIND.DUST, x + (gameRng() - 0.5), 1 + gameRng() * 9, z + (gameRng() - 0.5)); if (q) { q.alpha = 0.9; V3.set(q.color, 0.7, 0.8, 1.0); } }
    }
  },
  // the lights: warm; crimson when the trap springs; an ember red in the fight; moonlight through the hole
  updateLights(dt, S) {
    const k = this.crimson, fl = this.flashT > 0;
    for (const q of this.lights) {
      const L = q.L;
      if (q.kind === 'room') {
        const cr = k > 0.8 ? [1.0, 0.07, 0.05] : [1.0, 0.3, 0.18];
        for (let i = 0; i < 3; i++) L.color[i] = damp(L.color[i], q.c0[i] * (1 - k) + cr[i] * k * (q.c0[0] + q.c0[1] + q.c0[2]) / 2, 3, dt);
        L.flicker = fl ? 2 : (this.trapT >= 0 && this.trapT < 3 ? 2 : q.f0);
        L.base = q.b0 * (this.phase === 2 ? 0.8 : 1);
      } else if (q.kind === 'booth') L.base = this.booth.fall > 0 ? 0 : q.b0;
      else if (q.kind === 'panel') L.flicker = this.phase === 2 ? 1 : q.f0;
    }
  },

  // ---------------------------------------------------------------- hands
  handHit(h, o, d, len, type, charged, tether, test) {
    if (!this.built || Game.stage !== 6) return false;
    const c = Enemies.cherubs[0], DH = SCALE.doorHeight, A = _bf.a;
    // the transom over the locked door: Clara rides the hand over
    if (c && c.state === 'DOOR' && !this.ride && test(V3.set(A, -14.25, DH + 0.55, -195.4), 0.55)) {
      V3.copy(h.pos, A); h.state = HAND.LATCHED; h.latchKind = 'clara'; h.latchRef = null; h.latchTime = 0; h.hold = true; h.grip = 0;
      this.ride = h; V3.copy(c.from, c.pos); c.state = 'RIDE'; c.timer = 0;
      sfx('clamp', h.pos); this.say('CHERUB', BELFRY_LINES.ride, DLG_BARK);
      return true;
    }
    // the amplifiers: hit the cones
    if (Streaming.visible[19]) for (const a of this.amps) {
      if (!test(a.pos, 0.95)) continue;
      V3.copy(h.pos, a.pos); sfx('handHit', a.pos, SURFACE.METAL);
      this.blastAmp(a, h);
      return true;
    }
    if (!c || c.state === 'GONE' || c.state === 'CASE' || c.state === 'HIDDEN' || !Streaming.visible[c.sector]) return false;
    // the booth's glass front (she is behind it)
    if (c.state === 'BOOTH' && this.booth.fall === 0) {
      for (let x = -32.4; x <= -25.6; x += 1.7) {
        if (!test(V3.set(A, x, 7.6, -211.35), 0.8)) continue;
        V3.copy(h.pos, A); sfx('glassCrack', A); Particles.burst(A, 6, 'spark');
        if (this.lineCool <= 0) { this.lineCool = 6; this.say('CHERUB_COLD', belfryPick(BELFRY_LINES.glass), DLG_BARK); }
        return true;
      }
      return false;
    }
    // Clara herself
    const s = c.scale || 1, roll = Math.abs(c.roll) > 0.7;
    let hit = false;
    for (const [y, r] of roll ? [[0.25, 0.5]] : [[0.5, 0.42], [1.0, 0.36]]) { if (test(V3.set(A, c.pos[0], c.pos[1] + y * s, c.pos[2]), r)) { hit = true; break; } }
    if (!hit) return false;
    V3.copy(h.pos, A);
    switch (c.state) {
      case 'FREED': case 'RUNDOWN':
        if (charged) {
          GrabPack.release(tether, false);
          sfx('shock', A); Particles.burst(A, 30, 'spark'); Lights.pulse(A, 0.45, 0.85, 1.0, 5, 3, 0.4);
          c.state = 'WOUND'; c.timer = 0; c.friendly = true;
          const CT = typeof ClaraTalk !== 'undefined' ? ClaraTalk : null;
          if (!(CT && CT.moment('KEY_WOUND'))) this.say('CHERUB', '(her key spins up with a whine) Ooh! That tickles! ...Hee! Sorry! Hiccups!');
        } else { sfx('handHitFlesh', A); if (c.state === 'RUNDOWN' && this.lineCool <= 0) { this.lineCool = 5; this.say('CHERUB', BELFRY_LINES.zapWrong, DLG_BARK); } GrabPack.showHint('IT NEEDS A CHARGED HIT: one hand on the power node, then hit her with the other'); }
        return true;
      case 'TO_PANEL': case 'REWIRE':
        if (this.tug.h) return true;
        this.startTug(c, h);
        return true;
      case 'DAZED':
        if (charged) { GrabPack.release(tether, false); this.shock(c, A); }
        else { sfx('handHitFlesh', A); c.hitFlash = 0.6; if (this.lineCool <= 0) { this.lineCool = 5; this.say('CHERUB_COLD', BELFRY_LINES.dazedPoke, DLG_BARK); } GrabPack.showHint('NOT CHARGED - latch a power node with one hand first'); }
        return true;
      case 'FOLLOW': case 'DOOR': case 'LEAD': case 'WOUND':
        sfx('handHitFlesh', A); c.hitFlash = 0.5;
        if (this.lineCool <= 0) { this.lineCool = 6; this.say('CHERUB', belfryPick(BELFRY_LINES.tickle), DLG_BARK); }
        return true;
      default:
        sfx('handHitFlesh', A); Particles.burst(A, 4, 'debris');
        return true;
    }
  },
  // Lovey swats her (phase 2): knocked off the panel and dizzy for a moment
  hitCherub(c, amount, src) {
    if (!c || (c.state !== 'TO_PANEL' && c.state !== 'REWIRE')) return;
    c.state = 'DAZED'; c.timer = 2.5; c.work = Math.max(0, c.work - 0.25); c.hitFlash = 1;
    sfx('thump', src || c.pos);
  },
  // the LANTERN hand's burst: she flinches off her wires
  burst(pos) {
    const c = Enemies.cherubs[0];
    if (c && c.state === 'REWIRE' && V3.dist(c.pos, pos) < 6) { c.work = Math.max(0, c.work - 0.2); c.hitFlash = 1; }
  },

  // ---------------------------------------------------------------- drawing
  submit(vis) {
    if (!this.built) return;
    const R = RenderQueue, t = Game.time;
    if (vis[7]) this.drawCasePlaque(R);
    if (!vis[19]) return;
    this.drawBell(R, t);
    this.drawClock(R, t);
    this.drawGears(R, t);
    this.drawPillars(R, t);
    this.drawAmps(R, t);
    this.drawPanels(R, t);
    this.drawPlate(R);
    this.drawBooth(R, t);
    this.drawRoof(R, t);
    this.drawArm(R, t);
    this.drawLabels(R);
  },
  tint(it, r, g, b) { if (it) { it.tint[0] = r; it.tint[1] = g; it.tint[2] = b; } return it; },
  glow(it, r, g, b, e) { if (it) { it.tint[0] = r; it.tint[1] = g; it.tint[2] = b; it.emis[0] = r * e; it.emis[1] = g * e; it.emis[2] = b * e; } return it; },
  // the bell hangs over the aisle; it rings when the pillars go
  drawBell(R, t) {
    const A = _bf.a, Bv = _bf.b, bx = BELFRY.bell[0], bz = BELFRY.bell[1], y = BELFRY.bellY;
    this.bellRing = Math.max(0, (this.bellRing || 0) - 0.01);
    const sw = Math.sin(t * 0.7) * 0.02 + Math.sin(t * 5) * 0.06 * (this.flashT > 0 ? 1 : 0);
    const P = (h, out) => { const dd = 2.9 - h; return V3.set(out, bx + Math.sin(sw) * dd, y + 2.9 - Math.cos(sw) * dd, bz); };
    const br = k => (it) => this.tint(it, 1.25 * k, 0.82 * k, 0.4 * k);
    P(0.05, A); P(3.1, Bv); br(1)(R.seg('cone', MAT.copper, A, Bv, 1.28, false));
    P(0.55, A); P(2.15, Bv); br(0.95)(R.seg('cyl', MAT.copper, A, Bv, 0.92, false));
    P(2.15, A); br(1.05)(R.trs('sphereLow', MAT.copper, A[0], A[1], A[2], 0, 0, sw, 0.92, 0.6, 0.92, false));
    P(0.08, A); const lip = R.push('torus', MAT.copper, false); if (lip) { V3.set(_bf.d, Math.sin(sw), Math.cos(sw), 0); ringMatrix(lip.model, A, _bf.d, 1.27); lip.model[4] *= 0.7; lip.model[5] *= 0.7; lip.model[6] *= 0.7; br(1.2)(lip); }
    P(0.06, A); R.trs('cylLow', MAT.rubber, A[0], A[1], A[2], 0, 0, sw, 1.14, 0.02, 1.14, false);
    P(0.35, A); R.trs('sphereLow', MAT.rustIron, A[0], A[1], A[2], 0, 0, 0, 0.24, 0.24, 0.24, false);
    P(2.9, A); V3.set(Bv, bx, 11.2, bz);
    this.tint(R.seg('cylLow', MAT.steel, A, Bv, 0.06, false), 0.8, 0.8, 0.8);
  },
  // the great clock on the west wall: a printed face with its hands running BACKWARDS
  drawClock(R, t) {
    if (!this.clockFace && typeof Gear !== 'undefined' && Gear.canvasQuad && Renderer.gl) this.clockFace = Gear.canvasQuad(this.clockCanvas(), 'belfry-clock', 0, true);
    const cx = -43.84, cy = 7.9, cz = -196, A = _bf.a, Bv = _bf.b;
    if (this.clockFace) {
      M4.compose(_bf.m, cx, cy, cz, -Math.PI / 2, 0, 0, 6.2, 6.2, 1);
      const q = AssetQueue.push(this.clockFace, _bf.m, false); if (q) { q.tint[0] = 1.0; q.tint[1] = 0.96; q.tint[2] = 0.86; }
    }
    V3.set(A, cx + 0.06, cy, cz);
    const sp = this.gears.spin > 0 ? 12 : 1;
    for (const [ang, len, wd] of [[-t * 0.35 * sp, 2.4, 0.09], [-t * 0.03 * sp + 2.1, 1.55, 0.14]]) {
      V3.set(Bv, A[0], A[1] + Math.cos(ang) * len, A[2] - Math.sin(ang) * len);
      R.segBox(MAT.rubber, A, Bv, wd, false);
    }
    R.trs('sphereLow', MAT.copper, A[0], A[1], A[2], 0, 0, 0, 0.16, 0.16, 0.16, false);
  },
  // the clock's works under it: three big toothed gears on iron axles, turning (fast once the clutch is in)
  drawGears(R, t) {
    const G = this.gears, A = _bf.a, Bv = _bf.b, X = -42.85, ax = V3.set(_bf.n, 1, 0, 0);
    const list = [[2.2, -196.0, 1.95, 1, 18], [3.25, -199.55, 1.15, -1.7, 12], [1.45, -192.55, 1.25, -1.56, 12]];
    for (const [cy, cz, r, ratio, teeth] of list) {
      const a0 = G.ang * ratio, hot = G.spin > 0;
      V3.set(A, X - 0.1, cy, cz); V3.set(Bv, X + 0.08, cy, cz);
      this.tint(R.seg('cyl', MAT.rustIron, A, Bv, r * 0.86, false), 0.9, 0.75, 0.6);
      const rim = R.push('torus', MAT.copper, false); if (rim) { ringMatrix(rim.model, V3.set(_bf.c, X + 0.02, cy, cz), ax, r * 0.9); rim.model[0] *= 0.5; this.tint(rim, 1.3, 0.95, 0.45); }
      for (let k = 0; k < teeth; k++) {
        const a = a0 + k / teeth * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
        V3.set(A, X, cy + ca * (r - 0.05), cz + sa * (r - 0.05)); V3.set(Bv, X, cy + ca * (r + 0.24), cz + sa * (r + 0.24));
        this.tint(R.segBox(MAT.copper, A, Bv, 0.11, false), hot ? 1.5 : 1.2, hot ? 1.1 : 0.9, 0.42);
      }
      for (let k = 0; k < 5; k++) {
        const a = a0 + k / 5 * Math.PI * 2;
        V3.set(A, X + 0.1, cy, cz); V3.set(Bv, X + 0.1, cy + Math.cos(a) * r * 0.85, cz + Math.sin(a) * r * 0.85);
        this.tint(R.segBox(MAT.steel, A, Bv, 0.09, false), 0.7, 0.68, 0.66);
      }
      V3.set(A, X - 0.9, cy, cz); V3.set(Bv, X + 0.25, cy, cz);
      this.tint(R.seg('cylLow', MAT.steel, A, Bv, 0.16, false), 0.8, 0.8, 0.82);
    }
    // a red warning lamp on the housing that turns while the gears are in
    const on = G.spin > 0, e = on ? (Math.sin(t * 12) > 0 ? 3 : 0.6) : 0.15;
    this.glow(R.trs('sphereLow', MAT.screen, -42.55, 4.85, -196, 0, 0, 0, 0.14, 0.14, 0.14, false), 1.0, 0.15, 0.08, e);
  },
  // the pillars: whole, cracked, gouged, and shattered (a stump, a stub hanging from the roof, rubble)
  drawPillars(R, t) {
    const H = BELFRY.h;
    for (const p of this.pillars) {
      const sx = p.shake > 0 ? Math.sin(t * 60) * 0.04 * p.shake : 0, x = p.x + sx, z = p.z, rnd = k => Math.sin(p.seed * 12.9898 + k * 78.233) * 0.5 + 0.5;
      const shaft = (y0, y1, r) => this.tint(R.trs('cyl', MAT.concrete, x, y0, z, 0, 0, 0, r, y1 - y0, r), 0.95, 0.92, 0.88);
      if (p.hp >= 3) shaft(0.4, H, 0.55);
      else if (p.hp === 2) shaft(0.4, H, 0.55);
      else if (p.hp === 1) { shaft(0.4, 3.9, 0.55); shaft(3.9, 5.7, 0.33); shaft(5.7, H, 0.55); }
      else {
        // the stump and the hanging top, with jagged ends
        shaft(0.4, 1.1, 0.55); shaft(10.0, H, 0.55);
        for (let k = 0; k < 5; k++) {
          const a = k * 1.3 + p.seed, ca = Math.cos(a), sa = Math.sin(a);
          this.tint(R.trs('box', MAT.concrete, x + ca * 0.32, 1.15 + rnd(k) * 0.2, z + sa * 0.32, a, 0.3 * (rnd(k + 9) - 0.5), 0.4 * (rnd(k + 3) - 0.5), 0.36, 0.35 + rnd(k + 1) * 0.3, 0.3), 0.85, 0.82, 0.78);
          this.tint(R.trs('box', MAT.concrete, x + ca * 0.3, 9.85 - rnd(k + 5) * 0.4, z + sa * 0.3, -a, 0.3 * (rnd(k + 2) - 0.5), 0.3, 0.32, 0.5 + rnd(k + 6) * 0.4, 0.28), 0.85, 0.82, 0.78);
        }
        // the rubble heap round its foot
        for (let k = 0; k < 9; k++) {
          const a = k * 0.73 + p.seed, rr = 0.7 + rnd(k + 11) * 0.9, s = 0.18 + rnd(k + 4) * 0.28;
          this.tint(R.trs('box', MAT.concrete, x + Math.cos(a) * rr, s * 0.45, z + Math.sin(a) * rr, a * 2, rnd(k) * 0.6, rnd(k + 7) * 0.5, s * 1.4, s, s * 1.1), 0.82, 0.8, 0.76);
        }
        continue;
      }
      // cracks and chips on a damaged shaft
      if (p.hp < 3) {
        const n = p.hp === 2 ? 7 : 14;
        for (let k = 0; k < n; k++) {
          const a = k * 2.4 + p.seed, yy = 1.0 + (k % 7) * 0.75 + rnd(k) * 0.4;
          this.tint(R.trs('box', MAT.rubber, x + Math.cos(a) * 0.553, yy, z + Math.sin(a) * 0.553, -a, 0, 0.5 + rnd(k + 3) * 0.9, 0.025, 0.55 + rnd(k + 1) * 0.5, 0.02, false), 0.3, 0.3, 0.3);
        }
        for (let k = 0; k < (p.hp === 2 ? 3 : 7); k++) {
          const a = k * 1.9 + p.seed, rr = 0.7 + rnd(k + 2) * 0.6, s = 0.12 + rnd(k + 8) * 0.12;
          this.tint(R.trs('box', MAT.concrete, x + Math.cos(a) * rr, s * 0.4, z + Math.sin(a) * rr, a, rnd(k) * 0.5, rnd(k + 5) * 0.5, s * 1.3, s, s), 0.82, 0.8, 0.76);
        }
      }
    }
  },
  // the amplifiers: a dark cabinet, two big speaker cones and a horn behind a grille, a lit label and a lamp
  // (green: ready; red, blinking: recharging); the cones throb after a blast
  drawAmps(R, t) {
    for (const a of this.amps) {
      const nz = a.nz, fz = a.z + nz * 0.4, yaw = nz > 0 ? Math.PI : 0, kick = a.blastT >= 0 ? Math.sin(a.blastT * 60) * 0.05 * (1 - a.blastT / 0.6) : 0;
      this.tint(R.trs('box', MAT.wood, a.x, 1.0, a.z, 0, 0, 0, 1.6, 2.0, 0.8), 0.32, 0.26, 0.24);
      this.tint(R.trs('box', MAT.steel, a.x, 2.04, a.z, 0, 0, 0, 1.66, 0.08, 0.86), 0.5, 0.5, 0.52);
      for (const [cy, r] of [[0.62, 0.42], [1.38, 0.42]]) {
        const C = V3.set(_bf.a, a.x, cy, fz + nz * 0.01), N = V3.set(_bf.n, 0, 0, nz);
        const rim = R.push('torus', MAT.rubber, false); if (rim) { ringMatrix(rim.model, C, N, r); this.tint(rim, 0.35, 0.35, 0.36); }
        V3.set(_bf.b, a.x, cy, fz - nz * (0.22 - kick));
        this.tint(R.seg('cone', MAT.rubber, _bf.b, C, r * 0.95, false), 0.22, 0.22, 0.24);
        this.tint(R.trs('sphereLow', MAT.rubber, a.x, cy, fz - nz * (0.12 - kick), 0, 0, 0, 0.12, 0.12, 0.06), 0.4, 0.4, 0.42);
      }
      this.tint(R.trs('box', MAT.steel, a.x + 0.52, 1.0, fz + nz * 0.02, 0, 0, 0, 0.3, 0.16, 0.04), 0.6, 0.6, 0.62);
      for (let k = 0; k < 6; k++) this.tint(R.trs('box', MAT.steel, a.x - 0.6 + k * 0.24, 1.0, fz + nz * 0.03, 0, 0, 0, 0.02, 1.85, 0.02, false), 0.45, 0.45, 0.47);
      const live = this.fightOn, ready = a.cool <= 0, e = !live ? 0.05 : ready ? 2.4 : (Math.sin(t * 10) > 0 ? 2.4 : 0.3);
      this.glow(R.trs('sphereLow', MAT.screen, a.x + 0.62, 1.82, fz + nz * 0.03, 0, 0, 0, 0.06, 0.06, 0.06, false), ready ? 0.2 : 1.0, ready ? 1.0 : 0.12, ready ? 0.3 : 0.08, e);
      a.yaw = yaw;
    }
  },
  // the truss circuit panels: door hanging open, lamps showing how far she has got, loose wires
  drawPanels(R, t) {
    const c = Enemies.cherubs[0];
    for (let i = 0; i < BELFRY.panels.length; i++) {
      const pz = BELFRY.panels[i], work = c && c.panel === i && (c.state === 'REWIRE' || c.state === 'TUGGED') ? c.work : 0, open = this.phase >= 2;
      // the door, swung open on its hinge
      const dy = open ? 0.9 : 0;
      // (hinged on its +z edge: the door's middle swings out round the hinge)
      this.tint(R.trs('box', MAT.paintMetal, -43.68 + Math.sin(dy) * 0.62, 1.5, pz + 0.62 - Math.cos(dy) * 0.62, dy, 0, 0, 0.04, 1.9, 1.25), 0.55, 0.62, 0.55);
      for (let k = 0; k < 3; k++) {
        const lit = work > (k + 1) / 4;
        this.glow(R.trs('sphereLow', MAT.screen, -43.68, 2.25, pz - 0.35 + k * 0.35, 0, 0, 0, 0.06, 0.06, 0.06, false), lit ? 1.0 : 0.3, lit ? 0.25 : 0.3, 0.08, lit ? 2.6 : 0.2);
      }
      if (!open) continue;
      for (let k = 0; k < 5; k++) {
        V3.set(_bf.a, -43.7, 1.9 - k * 0.12, pz - 0.4 + k * 0.2); V3.set(_bf.b, -43.2 - Math.sin(t * 3 + k) * 0.05 * (work > 0 ? 1 : 0), 0.9 - k * 0.1, pz - 0.5 + k * 0.25);
        this.tint(R.seg('cylLow', MAT.cable, _bf.a, _bf.b, 0.018, false), k % 2 ? 1.4 : 0.4, k % 2 ? 0.3 : 0.4, k % 3 ? 0.3 : 1.2);
      }
    }
  },
  // the brass threshold plate across the aisle, in three hinged sections (they sink with a clunk)
  drawPlate(R) {
    const [px, pz, hx, hz] = BELFRY.plate, y = 0.022 - this.plateDown * 0.018;
    this.tint(R.trs('box', MAT.rubber, px, 0.006, pz, 0, 0, 0, hx * 2 + 0.14, 0.012, hz * 2 + 0.14), 0.25, 0.25, 0.25);
    for (const k of [-1, 0, 1]) {
      const z = pz + k * hz * 2 / 3;
      this.tint(R.trs('box', MAT.copper, px, y, z, 0, 0, 0, hx * 2, 0.03, hz * 2 / 3 - 0.04), 1.3, 0.95, 0.42);
      for (const dx of [-0.3, 0, 0.3]) this.tint(R.trs('box', MAT.copper, px + dx, y + 0.017, z, 0, 0, 0, 0.04, 0.008, hz * 2 / 3 - 0.3, false), 1.6, 1.2, 0.5);
    }
  },
  // Clara's booth, high on the north wall: a wooden box with a glass front and a red lamp; it falls with the roof
  drawBooth(R, t) {
    const B = this.booth, f = B.fall, base = BELFRY.booth;
    const y = base[1] + (0.85 - base[1]) * f * f, z = base[2] + 1.4 * f, pitch = 0.55 * f, roll = 0.12 * f;
    M4.compose(_bf.bm, base[0], y, z, 0, pitch, roll, 1, 1, 1);
    const part = (mesh, mat, lx, ly, lz, sx, sy, sz, r, g, b) => {
      const it = R.push(mesh, mat, true); if (!it) return null;
      M4.compose(_bf.m2, lx, ly, lz, 0, 0, 0, sx, sy, sz); M4.multiply(it.model, _bf.bm, _bf.m2);
      return this.tint(it, r, g, b);
    };
    part('box', MAT.wood, 0, -0.15, 0, 8, 0.3, 2.6, 0.55, 0.42, 0.34);
    for (const sx of [-4, 4]) part('box', MAT.wood, sx, 1.3, 0, 0.16, 2.6, 2.6, 0.5, 0.38, 0.3);
    part('box', MAT.wood, 0, 2.7, 0.1, 8.4, 0.2, 2.9, 0.45, 0.34, 0.28);
    part('box', MAT.wood, 0, 0.45, 1.25, 8, 0.9, 0.12, 0.6, 0.45, 0.35);
    part('box', MAT.copper, 0, 0.92, 1.3, 8.05, 0.05, 0.16, 1.3, 0.95, 0.42);
    if (f < 0.5) for (const mx of [-4, -2, 0, 2, 4]) part('box', MAT.steel, mx, 1.75, 1.3, 0.06, 1.7, 0.06, 0.6, 0.6, 0.62);
    // the glass: faint streaks of reflection (shattered once it falls)
    if (f < 0.5) for (const [x0, x1, y0, y1] of [[-3.5, -2.6, 1.0, 2.4], [-0.8, 0.3, 1.1, 2.5], [1.6, 2.3, 1.0, 2.0], [2.9, 3.7, 1.4, 2.5]]) {
      M4.transformPoint(_bf.a, _bf.bm, V3.set(_bf.l, x0, y0, 1.31)); M4.transformPoint(_bf.b, _bf.bm, V3.set(_bf.l, x1, y1, 1.31));
      this.glow(R.seg('cylLow', MAT.porcelain, _bf.a, _bf.b, 0.006, false), 0.9, 0.9, 0.95, 0.06);
    }
    // the red lamp, a microphone on a stand, a little switch panel
    const lamp = part('sphereLow', MAT.screen, 2.8, 2.35, -0.7, 0.16, 0.16, 0.16, 1.0, 0.15, 0.1); if (lamp && f === 0) { lamp.emis[0] = 3; lamp.emis[1] = 0.4; lamp.emis[2] = 0.3; }
    part('cylLow', MAT.steel, -2.4, 0, 0.6, 0.02, 1.2, 0.02, 0.6, 0.6, 0.6);
    part('sphereLow', MAT.rubber, -2.4, 1.25, 0.6, 0.07, 0.1, 0.07, 0.3, 0.3, 0.3);
    part('box', MAT.paintMetal, 3.2, 0.95, 0.9, 1.0, 0.1, 0.5, 0.5, 0.55, 0.5);
    // the brackets holding it to the wall (they snap)
    if (f === 0) for (const bx of [-3, 3]) { V3.set(_bf.a, base[0] + bx, base[1] - 2.2, BELFRY.z0 + 0.05); V3.set(_bf.b, base[0] + bx, base[1] - 0.1, base[2] + 1.1); this.tint(R.segBox(MAT.wood, _bf.a, _bf.b, 0.14, true), 0.45, 0.34, 0.27); }
  },
  // the roof once it has torn open: a ragged hole onto the night, broken planks round it, a rafter hanging down
  drawRoof(R, t) {
    if (!this.holeOpen) return;
    const H = BELFRY.hole, hx = H[0], hz = H[1], ex = H[2], ez = H[3];
    this.glow(R.trs('box', MAT.screen, hx, 13.97, hz, 0, 0, 0, ex * 2, 0.02, ez * 2, false), 0.16, 0.2, 0.32, 0.9);
    for (let k = 0; k < 22; k++) {
      const side = k % 4, u = ((k * 0.618) % 1) * 2 - 1, j = Math.sin(k * 3.7) * 0.5 + 0.5;
      let x = hx, z = hz, yaw = 0;
      if (side === 0) { x = hx + u * ex; z = hz - ez; } else if (side === 1) { x = hx + u * ex; z = hz + ez; yaw = Math.PI; }
      else if (side === 2) { x = hx - ex; z = hz + u * ez; yaw = Math.PI / 2; } else { x = hx + ex; z = hz + u * ez; yaw = -Math.PI / 2; }
      this.tint(R.trs('box', MAT.wood, x, 13.75 - j * 0.6, z, yaw, 0.6 + j * 0.6, 0, 0.32, 0.06, 0.9 + j * 0.9), 0.5, 0.38, 0.3);
    }
    // a broken rafter dangling from one end
    V3.set(_bf.a, hx + ex - 0.3, 10.3, hz - ez + 0.6); V3.set(_bf.b, hx + 1.0, 4.9 + Math.sin(t * 0.8) * 0.05, hz - 1.2);
    this.tint(R.segBox(MAT.wood, _bf.a, _bf.b, 0.22, true), 0.55, 0.42, 0.33);
    // slabs falling where Clara's cave-ins come down, and the warning ring under each
    for (const q of this.caveIns) {
      if (q.state === 'WARN') { const it = R.push('torus', MAT.screen, false); if (it) { ringMatrix(it.model, V3.set(_bf.a, q.x, 0.04, q.z), V3.set(_bf.n, 0, 1, 0), 1.5 - q.t * 0.2); this.glow(it, 1.0, 0.25, 0.1, 1.2 + Math.sin(q.t * 20)); } }
      if (q.state === 'FALL' || q.state === 'REST') {
        this.tint(R.trs('box', MAT.concrete, q.x, q.y + 0.35, q.z, q.rot, q.state === 'REST' ? 0.15 : 0.4, 0.2, 1.7, 0.6, 1.3), 0.8, 0.78, 0.74);
        this.tint(R.trs('box', MAT.wood, q.x + 0.5, q.y + 0.8, q.z - 0.2, q.rot + 0.5, 0.3, 0.5, 0.25, 0.15, 1.8), 0.5, 0.38, 0.3);
      }
    }
    // the rubble heaps
    for (const r of this.rubble) for (let k = 0; k < 7; k++) {
      const a = k * 0.9 + r.x, rr = r.r * (0.2 + (k % 3) * 0.3), s = 0.3 + (k % 4) * 0.15;
      this.tint(R.trs('box', k % 3 ? MAT.concrete : MAT.wood, r.x + Math.cos(a) * rr, s * 0.45, r.z + Math.sin(a) * rr, a, (k % 2) * 0.4, (k % 3) * 0.3, s * 1.6, s, s * 1.2), 0.75, 0.72, 0.68);
    }
  },
  // the Prototype's arm, reaching down through the hole: a long bone forearm pinned with brass and bound with
  // red rope, and a skeletal steel hand that closes round what it came for
  drawArm(R, t) {
    const A = this.arm;
    if (A.state === 'NONE' || A.state === 'WAIT') return;
    const H = BELFRY.hole, E = V3.set(_bf.e, H[0] + 0.6, 14.4, H[1] - 0.3), W = A.hand;
    // the upper arm, going up out of sight
    V3.set(_bf.a, H[0] + 1.6, 19, H[1] - 1.0);
    this.tint(R.seg('cylLow', MAT.porcelain, _bf.a, E, 0.2, true), 0.82, 0.76, 0.62);
    // two forearm bones, side by side
    V3.sub(_bf.d, W, E); const len = V3.len(_bf.d); V3.scale(_bf.d, _bf.d, 1 / (len || 1));
    V3.set(_bf.n, -_bf.d[2], 0, _bf.d[0]); V3.normalize(_bf.n, _bf.n);
    for (const s of [-1, 1]) {
      V3.set(_bf.a, E[0] + _bf.n[0] * s * 0.09, E[1], E[2] + _bf.n[2] * s * 0.09); V3.set(_bf.b, W[0] + _bf.n[0] * s * 0.07, W[1] + 0.25, W[2] + _bf.n[2] * s * 0.07);
      this.tint(R.seg('cylLow', MAT.porcelain, _bf.a, _bf.b, s > 0 ? 0.075 : 0.06, true), 0.86, 0.8, 0.66);
    }
    // the elbow, brass pins down the bone, red rope binding it
    this.tint(R.trs('sphereLow', MAT.porcelain, E[0], E[1], E[2], 0, 0, 0, 0.28, 0.24, 0.28, true), 0.82, 0.76, 0.62);
    for (let k = 1; k < 8; k++) {
      const f = k / 8; V3.set(_bf.c, E[0] + (W[0] - E[0]) * f, E[1] + (W[1] + 0.25 - E[1]) * f, E[2] + (W[2] - E[2]) * f);
      if (k % 2) this.tint(R.trs('sphereLow', MAT.copper, _bf.c[0] + _bf.n[0] * 0.13, _bf.c[1], _bf.c[2] + _bf.n[2] * 0.13, 0, 0, 0, 0.04, 0.04, 0.04, false), 1.6, 1.2, 0.45);
      else { const rp = R.push('torus', MAT.lining, false); if (rp) { ringMatrix(rp.model, _bf.c, _bf.d, 0.16); this.tint(rp, 1.8, 0.3, 0.25); } }
    }
    // the hand: a steel palm and four long jointed fingers (and a thumb) that curl in as it grips
    const P = V3.set(_bf.c, W[0], W[1] + 0.12, W[2]), g = A.grip;
    this.tint(R.trs('box', MAT.steel, P[0], P[1], P[2], Math.atan2(_bf.d[0], _bf.d[2]), 0, 0, 0.42, 0.14, 0.36), 0.75, 0.74, 0.72);
    for (let f = 0; f < 5; f++) {
      const a = (f / 5) * Math.PI * 2 + 0.3, ca = Math.cos(a), sa = Math.sin(a), Lf = f === 4 ? 0.45 : 0.62;
      let px = P[0] + ca * 0.18, py = P[1] - 0.05, pz = P[2] + sa * 0.18;
      for (let j = 0; j < 3; j++) {
        const spread = (1 - g) * 0.9 + 0.15, curl = g * (0.6 + j * 0.5);
        const nx = px + ca * Math.cos(curl) * spread * Lf * 0.5, ny = py - Lf * (0.55 - 0.15 * j) * (1 - g * 0.3), nz = pz + sa * Math.cos(curl) * spread * Lf * 0.5;
        const qx = j === 2 ? nx - ca * g * 0.25 : nx, qz = j === 2 ? nz - sa * g * 0.25 : nz;
        V3.set(_bf.a, px, py, pz); V3.set(_bf.b, qx, ny, qz);
        this.tint(R.seg('cylLow', MAT.steel, _bf.a, _bf.b, 0.035 - j * 0.006, true), 0.8, 0.8, 0.82);
        this.tint(R.trs('sphereLow', MAT.copper, px, py, pz, 0, 0, 0, 0.045, 0.045, 0.045, false), 1.5, 1.1, 0.42);
        px = qx; py = ny; pz = qz;
      }
    }
  },
  // the printed labels: the amps, the clutch, the panels
  drawLabels(R) {
    if (!this.assets && typeof Gear !== 'undefined' && Gear.canvasQuad && Renderer.gl) {
      this.assets = {};
      for (const a of this.amps) this.assets[a.name] = Gear.canvasQuad(this.labelCanvas(a.name, 'SONIC UNIT', 'rgb(120,200,255)'), 'belfry-' + a.name, 1.0, true);
      this.assets.clutch = Gear.canvasQuad(this.labelCanvas('CLOCK CLUTCH', 'PULL TO ENGAGE GEARS', 'rgb(255,190,80)'), 'belfry-clutch', 0.8, true);
      this.assets.panelA = Gear.canvasQuad(this.labelCanvas('TRUSS CIRCUIT A', 'ROOF SUPPORT', 'rgb(255,120,90)'), 'belfry-panelA', 0.6, true);
      this.assets.panelB = Gear.canvasQuad(this.labelCanvas('TRUSS CIRCUIT B', 'ROOF SUPPORT', 'rgb(255,120,90)'), 'belfry-panelB', 0.6, true);
    }
    if (!this.assets) return;
    for (const a of this.amps) {
      const fz = a.z + a.nz * 0.43;
      M4.compose(_bf.m, a.x - 0.1, 1.86, fz, a.nz > 0 ? Math.PI : 0, 0, 0, 0.9, 0.225, 1);
      AssetQueue.push(this.assets[a.name], _bf.m, false);
    }
    M4.compose(_bf.m, -43.83, 2.0, -188.6, -Math.PI / 2, 0, 0, 1.15, 0.29, 1); AssetQueue.push(this.assets.clutch, _bf.m, false);
    M4.compose(_bf.m, -43.66, 2.38, BELFRY.panels[0], -Math.PI / 2, 0, 0, 1.15, 0.29, 1); AssetQueue.push(this.assets.panelA, _bf.m, false);
    M4.compose(_bf.m, -43.66, 2.38, BELFRY.panels[1], -Math.PI / 2, 0, 0, 1.15, 0.29, 1); AssetQueue.push(this.assets.panelB, _bf.m, false);
  },
  // the brass plaque on Clara's case
  drawCasePlaque(R) {
    if (!this.plaque && typeof Gear !== 'undefined' && Gear.canvasQuad && Renderer.gl) this.plaque = Gear.canvasQuad(this.labelCanvas('EXPERIMENT 1105', 'GUARDIAN ANGEL - DO NOT OPEN', 'rgb(60,40,20)', 'rgb(214,170,90)'), 'belfry-plaque', 0, false);
    if (!this.plaque) return;
    const C = BELFRY.caseC;
    M4.compose(_bf.m, C[0] + 0.565, 0.16, C[2], -Math.PI / 2, 0, 0, 0.8, 0.2, 1); AssetQueue.push(this.plaque, _bf.m, false);
  },
  labelCanvas(title, sub, ink, bg) {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 128;
    const c = cv.getContext('2d');
    c.fillStyle = bg || 'rgb(16,14,14)'; c.fillRect(0, 0, 512, 128);
    c.strokeStyle = ink; c.lineWidth = 6; c.strokeRect(6, 6, 500, 116);
    c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = 'bold 54px Arial, sans-serif'; c.fillText(title, 256, 52);
    c.font = 'bold 22px Arial, sans-serif'; c.fillText(sub, 256, 100);
    return cv;
  },
  // the clock face: cream card, a heavy dark ring, Roman numerals running ANTI-clockwise, and a line of print
  clockCanvas() {
    const cv = document.createElement('canvas'); cv.width = cv.height = 512;
    const c = cv.getContext('2d'), ink = 'rgb(30,22,18)';
    c.beginPath(); c.arc(256, 256, 250, 0, Math.PI * 2); c.fillStyle = 'rgb(60,34,22)'; c.fill();
    c.beginPath(); c.arc(256, 256, 226, 0, Math.PI * 2); c.fillStyle = 'rgb(232,220,190)'; c.fill();
    c.lineWidth = 6; c.strokeStyle = ink; c.stroke();
    c.beginPath(); c.arc(256, 256, 160, 0, Math.PI * 2); c.lineWidth = 2; c.stroke();
    for (let i = 0; i < 60; i++) {
      const a = i / 60 * Math.PI * 2, r0 = i % 5 ? 212 : 200;
      c.lineWidth = i % 5 ? 2 : 5; c.beginPath(); c.moveTo(256 + Math.sin(a) * r0, 256 - Math.cos(a) * r0); c.lineTo(256 + Math.sin(a) * 222, 256 - Math.cos(a) * 222); c.stroke();
    }
    const NUM = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
    c.fillStyle = ink; c.font = 'bold 38px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let i = 0; i < 12; i++) {
      const a = -i / 12 * Math.PI * 2;   // backwards: I sits where XI should be
      c.save(); c.translate(256 + Math.sin(a) * 180, 256 - Math.cos(a) * 180); c.rotate(a); c.fillText(NUM[i], 0, 0); c.restore();
    }
    c.font = 'bold 22px Georgia, serif'; c.fillStyle = 'rgb(120,36,30)'; c.fillText('POSIE PLAYWRIGHT', 256, 120);
    c.font = 'italic 18px Georgia, serif'; c.fillStyle = ink; c.fillText('the angels keep the hours', 256, 390);
    return cv;
  }
};
