// =====================================================================================
// THE BELFRY (sector 19): the factory's old clock room, through the west door of the fabrication line. It is
// where CHUCKLES lives now, and where the three SERAPHIM roost in the rafters. He took the line fuse in there
// with him, so you have to go in and get it.
//   You walk in down the aisle between the pews: Chuckles is curled up asleep on the dais under the great
//   backwards clock, and the Seraphim hang in the dark above you. A few steps in (or one hand in his face) and
//   the door slams, the bells go, and the fight is on.
//   CHUCKLES hunts you round the room on his long jointed legs, talking all the while:
//     SWIPE   up close he rears his bladed arm over his head and slams it down in front of him. Get out of
//             reach in the wind-up; after a slam the blade is stuck in the floor for a moment (he takes double)
//     CHARGE  from range he crouches, paws, and charges in a straight line. Sidestep it - and if there is a stone
//             pillar (or a pew, or the bell) behind you, he runs into it and is DAZED (he takes 2.5x)
//     ROAR    from the second phase he roars to call the Seraphim down off the rafters
//   At two thirds of his health he calls the second Seraph; at 40 he drags himself into a wall vent (all three
//   Seraphim are awake then), and comes bursting out of the other one a while later, faster and angrier.
//   Ways to hurt him: any hand (weak while he is hunting), a charged hand (latch one hand on a power node, hit
//   him with the other: a big shock that dazes him), the BELL - pull the brake lever on the south-middle pillar
//   while he is under it - and a STITCHER pin slows him down.
//   The SERAPHIM (22_enemies.js) drop on you when they notice you; stun one with a hand, then hit it again while
//   it reels to crack its face. Three cracks and it shatters. The bell smashes one outright, and Chuckles'
//   own charge and blade crack any that are in his way.
//   Beat Chuckles AND break all three Seraphim: the door opens and the fuse is yours (it is on the dais).
// =====================================================================================
const BELFRY = {
  x0: -44, x1: -14.5, z0: -214, z1: -178, h: 14, d0: -196.4, d1: -194.4,
  bell: [-29, -196], bellTop: 7.0,
  pillars: [[-21.5, -186], [-29, -186], [-36.5, -186], [-21.5, -206], [-29, -206], [-36.5, -206]],
  vents: [[-30, -212.8], [-30, -179.2]],
  enter: -18.5   // walk this far in (x) and he wakes
};
// the line fuse: he keeps it on the dais with his gloves; you can only take it once the fight is won
{ const fz = PICKUP_SPOTS.find(p => p.key === 'FUSE_F'); if (fz) { fz.sector = 19; fz.pos = [-35.0, 0.26, -197.4]; fz.lockIf = 'belfry:won'; } }
const BELFRY_NOTE = NOTES.length;
NOTES.push({ title: 'CLOCK ROOM - KEEPER\'S LOG', stamp: 'OVERWOUND', text: 'Day 1. They wheeled the new one in tonight and set him under the big clock. He is to keep time for the line - every bell, every shift change.\n\nDay 9. He keeps perfect time. He also counts us in and out. He knows who is late.\n\nDay 14. Three gloves missing from the cloakroom. Found them on the dais, laid out in a ring like a clock face.\n\nDay 15. The Seraphim have been hung up in the rafters "for his protection". Protection from what?\n\nDay 16. I was four minutes late. He was waiting by the door. He said: "You owe me four minutes."\n\nIf you are reading this: the bell brake on the south pillar still works. I made sure of it.\n\n- E. Wendell, Timekeeper' });
PICKUP_SPOTS.push(
  { kind: 'note', note: BELFRY_NOTE, sector: 19, pos: [-16.3, 1.04, -190.2] },
  { kind: 'collect', c: 36, label: 'BRASS POCKET WATCH', sector: 19, pos: [-38.9, 0.24, -193.2], lockIf: 'belfry:won' }
);
while (COLLECT_TINT.length < 36) COLLECT_TINT.push([1.0, 1.0, 1.0]);
COLLECT_TINT.push([1.5, 1.15, 0.42]);
UV_SECRETS.push(
  { sector: 19, pos: [-14.52, 2.6, -189.5], yaw: Math.PI / 2, lines: ['MAKE HIM RUN INTO THE STONE.', 'THEN HIT HIM. HARD.'] },
  { sector: 19, pos: [-43.98, 2.4, -204.0], yaw: -Math.PI / 2, lines: ['THE BELL KILLS WHAT IS UNDER IT.', 'BRAKE LEVER ON THE SOUTH PILLAR  >>>'] },
  { sector: 19, pos: [-20.0, 2.4, -178.02], yaw: 0, lines: ['THE ANGELS HEAR EVERYTHING.', 'STUN THEM. THEN CRACK THEM.'] }
);
// Chuckles in the Belfry: deep, slow and raspy; a (roaring ...) line is LOUD
const BELFRY_LINES = {
  enter: '(whispering) There he is. On the dais, under the big clock. ...And look up, bud. The rafters. Those are Seraphim. Three of them.',
  wake: '(the head snapping up off the dais, the voice tearing) WHO... wound... MY CLOCK? ...Oh. Oh, it\'s YOU. The little worker with the borrowed hands.',
  wake2: '(roaring, the whole room ringing) DOORS SHUT! BELLS UP! CHOIR - WE HAVE A VISITOR!',
  taunt: [
    '(raspy, circling) Tick. Tock. Every step you take is one I take back.',
    '(a deep, wet laugh) You were LATE for your shift, you know. Every single day.',
    '(low) Those hands aren\'t yours. I can tell. They don\'t fit you yet.',
    '(singsong, horribly slow) Hickory... dickory... DEAD.',
    '(raspy) Nobody leaves the Belfry before the bell. And I AM the bell.',
    '(a rattling breath) I kept the time for this whole factory. Nobody thanked me. Nobody ever wound me.',
    '(low, amused) The Seraphim like you. They want to see how you come apart.',
    '(deep) Run, run. A clock never gets tired.'
  ],
  lost: [
    '(sniffing, very close) I can SMELL the oil on those hands. Come out, come out.',
    '(a deep, patient breath) Hide, then. I have all the time in the world. I have YOURS.',
    '(raspy, prowling) Somewhere... somewhere... I can hear you ticking.'
  ],
  swipe: ['(roaring) HOLD STILL!', '(bellowing) CHOP CHOP!', '(roaring) STOP THE CLOCK!'],
  charge: ['(a rising howl) HERE... I... COME!', '(roaring) MIDNIGHT!', '(bellowing) OUT OF MY WAY, LITTLE HAND!'],
  crash: ['(groggy, ringing like a struck bell) ...ow... ow... which way is UP...', '(dazed, mumbling) ...the hands... are spinning... the WRONG way...', '(a stunned groan) ...who... moved... the wall...'],
  hit: ['(snarling) That TICKLES.', '(roaring) You scratched my FACE!', '(raspy) Again? Again. Do it again. See what happens.', '(a deep hiss) Careful with those hands. I want them in one piece.'],
  bigHit: ['(a roar cracking apart) AAGH! My GEARS!', '(howling) YOU... CHEAT!', '(screaming static) STOP! STOP WINDING ME BACKWARDS!'],
  bell: '(under the bell, a muffled howl that rings for seconds) AAAAAGH - MY HEAD! MY... BELL...',
  phase2: '(roaring, the bells answering) ENOUGH! CHOIR! WAKE UP! ALL OF YOU! WAKE UP AND HARVEST!',
  roar: ['(a roar that shakes the rafters) DOWN! COME DOWN!', '(bellowing) CHOIR! FETCH!'],
  ventIn: '(dragging himself off on his belly, wheezing) ...not done... not DONE... wait right there... I know a shortcut...',
  vent: [
    '(from inside the walls, very close) ...I can hear your little heart. It\'s ahead by three seconds.',
    '(through a grate, a deep chuckle) Heh... heh... which vent? Which vent? Which vent?',
    '(in the walls) Seraphim. Bring me the hands. Leave the rest.',
    '(somewhere above you) Tick... tock... tick...'
  ],
  ventOut: '(bursting out of the grate, roaring) SURPRISE! TIME\'S UP, LITTLE WORKER!',
  defeat: ['(a roar breaking into static) YOU... BROKE... MY... CLOCK...', '(very quiet, slowing like a run-down watch) ...tick...... tock...... it was always... a quarter... past...'],
  tips: [
    'Make him charge, bud! Stand in front of a pillar and jump aside at the last second!',
    'The bell! Get him under the bell, then pull the brake lever on the pillar by the south pews!',
    'Latch a hand on a power node and hit him with the other - a shock knocks him silly!',
    'When the blade sticks in the floor, that\'s your moment - hit him!',
    'Seraph on the floor! Stun it, then hit it again while it reels - crack that face!'
  ]
};
const belfryPick = L => L[Math.floor(gameRng() * L.length) % L.length];
const BELFRY_FLOOR = { STALK: 1, DROP: 1, CHASE: 1, WINDUP: 1, STRIKE: 1, RECOVER: 1, SEARCH: 1 };
const _bf = { a: V3.create(), b: V3.create(), c: V3.create(), o: V3.create(), d: V3.create(), l: V3.create(), m: M4.create() };

const Belfry = {
  built: false, fightOn: false, won: false, cherubDown: false, phase: 0,
  bell: { y: 7.0, v: 0, state: 'UP', t: 0, ring: 0, sway: 0, clank: 0, col: null },
  pillarCols: [], pillarCracks: [0, 0, 0, 0, 0, 0], lights: [], lever: null,
  last: V3.create(), lastT: 99, wander: V3.create(), wanderT: 0, chargeDir: V3.create(), chargeId: 0,
  path: new Float32Array(400), pathLen: 0, pathIdx: 0, repath: 0,
  lineCool: 0, tipCool: 0, tipIdx: 0, stepT: 0, sparkT: 0, ventIn: 0, ventSay: 0, flickerT: 0, consumeT: 0, said: {},
  hit: null, clockFace: null,

  // ---------------------------------------------------------------- the room
  build(L) {
    const S = 19, B = BELFRY, DH = SCALE.doorHeight;
    this.hit = makeHit();
    this.pillarCols.length = 0; this.lights.length = 0;
    L.sector(S, 'THE BELFRY', B.x0, B.z0, -14.0, B.z1, B.h);
    L.room(S, B.x0, B.z0, B.x1, B.z1, B.h, MAT.wood, MAT.paint, MAT.wood, { e: [[B.d0, B.d1, DH]] }, SURFACE.WOOD);
    L.door('DB', 7, S, 'x', -14.25, B.d0, B.d1, DH, true);
    // dark wood wainscot round the walls (a gap for the door)
    L.geom(S, B.x0, 0, B.z0, B.x0 + 0.06, 1.3, B.z1, MAT.wood);
    L.geom(S, B.x0, 0, B.z0, B.x1, 1.3, B.z0 + 0.06, MAT.wood);
    L.geom(S, B.x0, 0, B.z1 - 0.06, B.x1, 1.3, B.z1, MAT.wood);
    L.geom(S, B.x1 - 0.06, 0, B.z0, B.x1, 1.3, B.d0 - 0.25, MAT.wood);
    L.geom(S, B.x1 - 0.06, 0, B.d1 + 0.25, B.x1, 1.3, B.z1, MAT.wood);
    // the dais under the clock (low enough to walk - and crawl - straight onto) with its worn red carpet
    L.solid(S, -40, 0, -199.5, -33, 0.2, -192.5, MAT.wood, SURFACE.WOOD);
    L.geom(S, -39.6, 0.2, -198.6, -33.4, 0.215, -193.4, MAT.clothWine);
    // a red runner down the aisle from the door to the dais
    L.geom(S, -33, 0.001, -196.6, -14.5, 0.012, -195.4, MAT.clothWine);
    // the great clock's backing board, and its pendulum case below
    L.geom(S, -44, 4.0, -199.6, -43.9, 11.2, -192.4, MAT.wood);
    L.geom(S, -44, 0.2, -197.0, -43.55, 4.0, -195.0, MAT.wood);
    // six stone pillars hold the roof (and stop a charging Chuckles dead)
    for (const [x, z] of B.pillars) {
      L.builders[S].cylinder(x, z, 0, B.h, 0.55, 14, MAT.concrete);
      L.geom(S, x - 0.75, 0, z - 0.75, x + 0.75, 0.4, z + 0.75, MAT.concrete);
      L.geom(S, x - 0.7, 9.6, z - 0.7, x + 0.7, 10.0, z + 0.7, MAT.concrete);
      this.pillarCols.push(L.solid(S, x - 0.52, 0, z - 0.52, x + 0.52, B.h, z + 0.52, MAT.concrete, SURFACE.CONCRETE, LAYER.WORLD_STATIC, true));
    }
    // the rafters the Seraphim hang from (none across the middle, over the bell and in front of the clock)
    for (const z of [-182, -186, -190, -202, -206, -210]) L.geom(S, B.x0, 9.8, z - 0.2, B.x1, 10.3, z + 0.2, MAT.wood);
    for (const x of [-21.5, -36.5]) L.geom(S, x - 0.2, 10.3, B.z0, x + 0.2, 10.75, B.z1, MAT.wood);
    // the bell frame: a heavy beam across the middle with its pulley block
    L.geom(S, -36, 11.6, -196.35, -22, 12.2, -195.65, MAT.wood);
    L.geom(S, -29.4, 11.2, -196.4, -28.6, 11.6, -195.6, MAT.rustIron);
    // pews in two blocks either side of the aisle, all facing the clock
    for (const px of [-25.5, -22.0, -18.5]) for (const [za, zb] of [[-192.2, -187.4], [-204.6, -199.8]]) {
      L.solid(S, px, 0, za, px + 0.55, 0.48, zb, MAT.wood, SURFACE.WOOD);
      L.solid(S, px + 0.45, 0.48, za, px + 0.55, 1.05, zb, MAT.wood, SURFACE.WOOD);
      L.geom(S, px + 0.02, 0.48, za + 0.05, px + 0.45, 0.53, zb - 0.05, MAT.clothWine);
      for (const z of [za + 0.15, zb - 0.15]) L.geom(S, px - 0.02, 0, z - 0.06, px + 0.57, 0.85, z + 0.06, MAT.wood);
    }
    // the timekeeper's lectern by the door (his log is on it)
    L.solid(S, -16.6, 0, -190.5, -16.0, 1.0, -189.9, MAT.wood, SURFACE.WOOD);
    L.geom(S, -16.7, 0.98, -190.6, -15.9, 1.02, -189.8, MAT.wood);
    // lockers to hide in
    L.locker(S, -14.85, -184, Math.PI / 2); L.locker(S, -14.85, -208, Math.PI / 2);
    L.locker(S, -24, -213.65, Math.PI); L.locker(S, -36, -178.35, 0); L.locker(S, -43.65, -207, -Math.PI / 2);
    // power nodes (for a charged hand): one on every wall
    L.powerSource(S, -14.55, 1.5, -201, -1, 0); L.powerSource(S, -43.95, 1.5, -186, 1, 0);
    L.powerSource(S, -34, 1.5, -213.95, 0, 1); L.powerSource(S, -24, 1.5, -178.05, 0, -1);
    // the two crawl vents he uses (low and wide, at floor level), with their dented grates
    for (const [vx, vz] of B.vents) {
      const zw = vz < -196 ? B.z0 : B.z1, s = vz < -196 ? 1 : -1;
      L.geom(S, vx - 1.3, 0, zw + s * 0.02, vx + 1.3, 1.7, zw + s * 0.06, MAT.rubber);
      L.geom(S, vx - 1.25, 0.05, zw + s * 0.07, vx + 1.25, 1.65, zw + s * 0.11, MAT.grating);
      L.geom(S, vx - 1.4, 1.7, zw + s * 0.02, vx + 1.4, 1.85, zw + s * 0.14, MAT.hazard);
      L.hazardLamp(S, vx + 1.9, 2.3, zw + s * 0.25);
    }
    // the BELL BRAKE: a lever on the pillar by the south pews, facing the bell
    this.lever = L.lever(S, -29, 1.3, -186.62, 0, -1, 'BF_BELL');
    L.geom(S, -29.5, 2.0, -186.6, -28.5, 2.3, -186.56, MAT.hazard);
    // the bell itself (drawn every frame, it moves) gets a collider while it sits on the floor
    this.bell.col = Physics.addBox(B.bell[0] - 1.15, 0, B.bell[1] - 1.15, B.bell[0] + 1.15, 2.6, B.bell[1] + 1.15, LAYER.WORLD_STATIC, SURFACE.METAL, -1, true, S);
    this.bell.col.enabled = false;
    // crates and clutter in the corners, a pipe run along the top of the walls
    L.crate(S, -42.6, -212.6, 1.1, 2); L.crate(S, -16.2, -212.5, 1.0, 1); L.crate(S, -42.7, -179.4, 1.0, 2); L.crate(S, -41.3, -212.8, 0.8, 1);
    L.pipeX(S, B.x0, B.x1, 12.6, -213.6, 0.2); L.pipeX(S, B.x0, B.x1, 12.2, -178.4, 0.16, MAT.copper);
    L.pipeZ(S, B.z0, B.z1, 12.8, -43.6, 0.18);
    // light: warm, dim and low; a glow on the clock; hazard by the brake
    const add = (l, f) => { this.lights.push({ L: l, f0: l.flicker, b0: l.base, fight: f }); return l; };
    add(L.light(S, -29, 9.2, -196, [1.0, 0.6, 0.3], 4.2, 18, 0, 'none', 0.5), 2);
    add(L.light(S, -40.6, 6.5, -196, [1.0, 0.52, 0.24], 3.6, 12, 3, 'none', 0.6), 0);
    add(L.light(S, -16.6, 3.6, -195.4, LIGHTING.fillColor, 2.6, 9, 0, 'cage', 0.4), 2);
    for (const [x, z] of [[-22, -183.2], [-22, -208.8], [-36, -183.2], [-36, -208.8]]) add(L.light(S, x, 4.4, z, [0.95, 0.55, 0.3], 3.0, 11, 1, 'bulb', 0.4), 2);
    // a lamp hung over the bell, lighting it from above and the floor where it lands
    add(L.light(S, -29, 10.8, -193.2, [1.0, 0.7, 0.4], 2.6, 12, 0, 'bulb', 0.4), 2);
    add(L.light(S, -29, 2.6, -187.3, LIGHTING.hazardColor, 1.6, 4, 0, 'bulb', 0.4), 0);
    this.built = true;
  },

  // ---------------------------------------------------------------- state
  reset() {
    const c = Enemies.cherubs[0];
    this.won = Game.stage >= 7 || (Game.stage === 6 && !!(Game.checkpoint && Game.checkpoint.belfry));
    this.fightOn = false; this.phase = 0; this.cherubDown = this.won; this.said = {};
    this.lineCool = 3; this.tipCool = 10; this.tipIdx = 0; this.lastT = 99; this.pathLen = 0; this.repath = 0; this.wanderT = 0;
    this.ventIn = 0; this.ventSay = 0; this.ventDone = false; this.flickerT = 0; this.consumeT = 0.6;
    const B = this.bell; B.y = BELFRY.bellTop; B.v = 0; B.state = 'UP'; B.t = 0; B.ring = 0; B.sway = 0;
    if (B.col) B.col.enabled = false;
    for (let i = 0; i < this.pillarCracks.length; i++) this.pillarCracks[i] = 0;
    this.resetLever();
    for (const q of this.lights) { q.L.flicker = q.f0; q.L.base = q.b0; }
    if (c) {
      c.hp = 100; c.fighting = false; c.belly = null; c.moveAmt = null; c.alertAmt = null; c.crouch = 0; c.swing = 0; c.headPitch = null;
      c.hitFlash = 0; c.slow = 0; c.dazeT = 0; c.swCool = 0; c.chCool = 3; c.roarCool = 8; c.combo = false; c.struck = false;
    }
    const SE = Enemies.seraphs;
    if (this.won) {
      // it is over: he lies where he fell, the Seraphim are smashed on the floor
      if (c) { c.sector = 19; c.state = 'DEFEATED'; c.timer = 99; V3.set(c.pos, -27.5, 0, -196.2); c.yaw = Math.PI / 2 + 0.4; c.trail = null; c.belly = true; c.split = 0.3; c.head = 0.3; c.moveAmt = 0; c.alertAmt = 0; }
      const lay = [[-22.5, -184.2], [-31.5, -203.5], [-39.5, -188]];
      for (let i = 0; i < SE.length; i++) { const S = SE[i]; S.active = true; S.broken = true; S.state = 'BROKEN'; S.hp = 0; S.fall = 1; S.timer = 99; S.eyeGlow = 0; S.wing = 0.15; V3.set(S.pos, lay[i][0], 0, lay[i][1]); S.yaw = i * 2.1; }
    } else {
      // asleep on the dais, the Seraphim hanging quiet in the rafters
      if (c) { c.crouch = 0.9; c.headPitch = 0.45; c.moveAmt = 0; c.alertAmt = 0; }
      for (const S of SE) { S.active = true; S.state = 'DORMANT'; S.eyeGlow = 0.25; }
    }
  },
  resetLever() { const l = this.lever; if (!l) return; l.pulled = false; l.wrench = 0; l.grab = null; l.angle = LEVER_UP; },
  isOpen(k) { return k === 'won' ? this.won : false; },
  // the boss bar: ten segments of his health while the fight is on
  bar() { const c = Enemies.cherubs[0]; return this.fightOn && c && c.state !== 'DEFEATED' ? Math.max(1, Math.ceil(c.hp / 10)) : -1; },
  activate(i) {
    const S = Enemies.seraphs[i]; if (!S || S.broken) return;
    S.active = true; if (S.state === 'DORMANT') { S.state = 'PROWL'; S.timer = 0; S.sus = 0.25; S.cool = 1.5 + i; S.eyeGlow = 0.6; sfx('ceilingScrape', S.pos); }
  },
  // the Seraphim only come down a few at a time: one at first, two once he is hurt or hiding, all three when he is down
  mayDrop(S) {
    if (S.sector !== 19) return true;
    if (!this.fightOn && !this.cherubDown) return false;
    let n = 0;
    for (const o of Enemies.seraphs) if (o !== S && o.active && !o.broken && (BELFRY_FLOOR[o.state] || (o.state === 'STUNNED' && o.pos[1] < 0.3))) n++;
    const c = Enemies.cherubs[0], hiding = c && (c.state === 'VENT' || c.state === 'VENT_IN' || c.state === 'VENT_OUT');
    const lim = this.cherubDown ? 3 : (this.phase >= 3 || hiding) ? 2 : 1;
    return n < lim;
  },
  say(who, line) { Dialogue.say(who, line); },
  tip() {
    if (this.tipCool > 0 || Dialogue.busy()) return;
    this.tipCool = 22 + gameRng() * 8;
    this.say('THIMBLE', BELFRY_LINES.tips[this.tipIdx++ % BELFRY_LINES.tips.length]);
  },

  // ---------------------------------------------------------------- the room's own business: the bell, the lights
  update(dt) {
    if (!this.built) return;
    if (this.consumeT > 0) { this.consumeT -= dt; if (this.lever && this.lever.pulled && this.bell.state === 'UP') this.resetLever(); }
    if (!Streaming.visible[19] && this.bell.state === 'UP') return;
    const B = this.bell, c = Enemies.cherubs[0], b = Player.body.pos;
    B.ring = Math.max(0, B.ring - dt * 0.35); B.sway += dt;
    switch (B.state) {
      case 'UP':
        if (this.lever && this.lever.pulled && this.consumeT <= 0) {
          B.state = 'FALL'; B.v = 0; B.t = 0;
          V3.set(_bf.a, BELFRY.bell[0], 11.0, BELFRY.bell[1]); sfx('shock', _bf.a); sfx('crash', _bf.a); Particles.burst(_bf.a, 20, 'spark');
          GrabPack.showHint('THE BELL IS COMING DOWN');
        }
        break;
      case 'FALL':
        B.v += 24 * dt; B.y = Math.max(0, B.y - B.v * dt);
        if (B.y < 2.2 && Math.hypot(b[0] - BELFRY.bell[0], b[2] - BELFRY.bell[1]) < 1.25) { V3.set(_bf.a, BELFRY.bell[0], 0, BELFRY.bell[1]); Enemies.hurt(45, _bf.a, 'CRUSHED UNDER THE BELL'); }
        if (B.y <= 0) { B.y = 0; B.state = 'DOWN'; B.t = 0; this.bellLand(c); }
        break;
      case 'DOWN':
        B.t += dt; if (B.t > 4.5) { B.state = 'WIND'; B.t = 0; }
        break;
      case 'WIND':
        // a winch drags it back up, clanking, a link at a time; the brake re-sets when it is home
        B.t += dt; B.y = Math.min(BELFRY.bellTop, B.y + 0.55 * dt);
        B.clank -= dt; if (B.clank <= 0) { B.clank = 0.7; V3.set(_bf.a, BELFRY.bell[0], 11.4, BELFRY.bell[1]); sfx('legJoint', _bf.a); }
        if (B.y >= BELFRY.bellTop) { B.state = 'UP'; this.resetLever(); sfx('lever', this.lever.pos); }
        break;
    }
    if (B.col) { B.col.enabled = B.y < 2.4; B.col.min[1] = B.y; B.col.max[1] = B.y + 2.6; }
    // the fight's lights: they stutter while he roars or crashes, and sink low while he is in the walls
    this.flickerT = Math.max(0, this.flickerT - dt);
    const inWalls = c && c.state === 'VENT';
    for (const q of this.lights) {
      q.L.flicker = this.flickerT > 0 && q.fight ? 2 : q.f0;
      q.L.base = q.b0 * (inWalls && q.fight ? 0.45 : 1);
    }
  },
  bellLand(c) {
    const bx = BELFRY.bell[0], bz = BELFRY.bell[1], T = _bf.a, b = Player.body.pos;
    V3.set(T, bx, 0.3, bz);
    sfx('bells', T); sfx('crash', T); sfx('thump', T); Particles.burst(T, 60, 'debris'); Player.addTrauma(0.9);
    EventBus.emit(EV.NOISE, bx, 0, bz, 30);
    this.bell.ring = 1;
    // anything of Chuckles under the rim
    if (c && this.fightOn && c.state !== 'DEFEATED' && c.state !== 'VENT' && c.state !== 'VENT_OUT') {
      const fx = -Math.sin(c.yaw), fz = -Math.cos(c.yaw);
      for (const k of [0, 1.0, 2.0, 3.0]) {
        if (Math.hypot(c.pos[0] - fx * k - bx, c.pos[2] - fz * k - bz) > 2.3) continue;
        if (c.state !== 'VENT_IN') { c.state = 'DAZED'; c.timer = 0; c.dazeT = 4.5; }
        this.say('CHERUB', BELFRY_LINES.bell);
        this.damage(c, 25, T, true);
        GrabPack.showHint('THE BELL GOT HIM! Hit him while he\'s dazed');
        break;
      }
    }
    // a Seraph on the floor under it is smashed flat
    for (const S of Enemies.seraphs) if (S.active && !S.broken && S.sector === 19 && S.pos[1] < 1 && Math.hypot(S.pos[0] - bx, S.pos[2] - bz) < 2.0) { V3.set(_bf.b, S.pos[0], 1.6, S.pos[2]); Enemies.crackSeraph(S, 3, _bf.b); }
    if (Math.hypot(b[0] - bx, b[2] - bz) < 1.5) Enemies.hurt(45, T, 'CRUSHED UNDER THE BELL');
  },

  // ---------------------------------------------------------------- Chuckles
  updateCherub(dt, c, b) {
    if (!this.built || !c || c.sector !== 19) return;
    c.hitFlash = Math.max(0, (c.hitFlash || 0) - dt * 3);
    this.lineCool -= dt; this.tipCool -= dt;
    if (!Streaming.visible[19] && !this.fightOn) return;
    // his pocket watch: you hear it ticking whenever you are near, faster when he is awake
    c.tickT = (c.tickT || 0) - dt;
    const near = Math.hypot(b[0] - c.pos[0], b[2] - c.pos[2]) < 16;
    if (c.state !== 'DEFEATED' && c.state !== 'VENT' && near && c.tickT <= 0) { c.tickT = this.fightOn ? 0.3 : 0.55; c.tock = !c.tock; V3.set(_bf.a, c.pos[0], 1.4, c.pos[2]); sfx('watchTick', _bf.a, c.tock); }
    if (c.state === 'DEFEATED') { this.updateDefeated(dt, c); this.checkWin(c); return; }
    if (!this.fightOn) { this.updateSleep(dt, c, b); return; }
    this.updateFight(dt, c, b);
    this.checkWin(c);
  },
  updateSleep(dt, c, b) {
    // curled up on the dais, breathing slowly, the head drooped
    c.state = 'SIT'; c.belly = false; c.moveAmt = 0; c.alertAmt = 0; c.swing = 0; c.split = damp(c.split || 0, 0, 3, dt);
    c.crouch = 0.85 + Math.sin(Game.time * 1.1) * 0.08; c.headPitch = 0.45; c.head = Math.sin(Game.time * 0.4) * 0.15;
    const inRoom = Level.sectorAt(b[0], b[2]) === 19 && Game.isGameplay();
    if (!inRoom) return;
    if (!this.said.enter && b[0] < -14.8) { this.said.enter = true; this.say('THIMBLE', BELFRY_LINES.enter); }
    const d = Math.hypot(b[0] - c.pos[0], b[2] - c.pos[2]);
    if (this.lineCool <= 0 && d < 18 && !Dialogue.busy()) { this.lineCool = 9 + gameRng() * 4; this.say('CHERUB', cherubLine('sleep')); }
    if (b[0] < BELFRY.enter || d < 7) this.start(c, false);
  },
  start(c, rude) {
    if (this.fightOn || this.won) return;
    this.fightOn = true; this.phase = 1; c.fighting = true; c.hp = 100; c.state = 'WAKE'; c.timer = 0;
    c.swCool = 1; c.chCool = 4; c.roarCool = 12; this.lastT = 0; V3.copy(this.last, Player.body.pos);
    Doors.setOpen('DB', false, true);
    this.flickerT = 1.6;
    V3.set(_bf.a, BELFRY.bell[0], 8, BELFRY.bell[1]); sfx('bells', _bf.a); this.bell.ring = 0.8;
    Player.addTrauma(0.35); Pip.react('scared', 3);
    Dialogue.clear();
    this.say('CHERUB', rude ? '(jerking awake, the head snapping round) OW! Who - YOU! You SLAPPED me!' : BELFRY_LINES.wake);
    this.say('CHERUB', BELFRY_LINES.wake2);
    this.activate(0);
    UI.setObjective('THE BELFRY: beat CHUCKLES and break all THREE SERAPHIM. Bait his charge into a pillar, drop the bell on him (brake lever on the south pillar) or shock him with a charged hand - then hit him while he is dazed.');
    GrabPack.showHint('CHUCKLES: dodge the blade, sidestep the charge - and make him hit the stone');
  },
  updateFight(dt, c, b) {
    c.timer += dt;
    V3.set(_bf.o, c.pos[0], c.belly ? 1.0 : 2.85, c.pos[2]);
    const dx = b[0] - c.pos[0], dz = b[2] - c.pos[2], d = Math.hypot(dx, dz);
    const sees = c.state !== 'VENT' && !Player.hidden && Enemies.clearLine(_bf.o, Player.eyePos);
    if (sees) { V3.set(this.last, b[0], 0, b[2]); this.lastT = 0; } else this.lastT += dt;
    const want = Math.atan2(-dx, -dz), ang = wrapAngle(want - c.yaw);
    const face = k => { c.yaw += clamp(wrapAngle(want - c.yaw), -k * dt, k * dt); };
    const look = k => { c.head = damp(c.head || 0, clamp(wrapAngle(want - c.yaw), -1.1, 1.1), k, dt); };
    c.swCool -= dt; c.chCool -= dt; c.roarCool -= dt; c.slow = Math.max(0, (c.slow || 0) - dt);
    const sp = [0, 2.6, 3.1, 3.7][this.phase] * (c.slow > 0 ? 0.55 : 1);
    const go = (st, t) => { c.state = st; c.timer = t || 0; };
    switch (c.state) {
      case 'WAKE':
        // he uncurls, rears up and turns on you
        c.crouch = damp(c.crouch, 0, 2.5, dt); c.headPitch = damp(c.headPitch || 0, -0.3, 3, dt); c.alertAmt = damp(c.alertAmt || 0, 1, 3, dt);
        c.split = damp(c.split || 0, 1, 4, dt); c.moveAmt = 0.4; face(1.4); look(3);
        if (c.timer > 0.5 && !c.snapped) { c.snapped = true; sfx('headSnap', _bf.o); sfx('cherubSiren', _bf.o); Player.addTrauma(0.4); }
        if (c.timer > 3.2) { c.snapped = false; go('HUNT'); }
        break;
      case 'HUNT': {
        c.belly = false; c.swing = 0;
        c.crouch = damp(c.crouch, 0, 4, dt); c.alertAmt = damp(c.alertAmt || 0, 0.35, 3, dt); c.headPitch = damp(c.headPitch || 0, 0, 3, dt);
        c.split = damp(c.split || 0, sees ? 0.6 : 0.2, 3, dt); look(4);
        let tx, tz;
        if (this.lastT < 0.2) { tx = b[0]; tz = b[2]; }
        else if (this.lastT < 7) { tx = this.last[0]; tz = this.last[2]; }
        else {
          // lost you: he wanders the room, sniffing
          this.wanderT -= dt;
          if (this.wanderT <= 0 || Math.hypot(this.wander[0] - c.pos[0], this.wander[2] - c.pos[2]) < 1.5) {
            this.wanderT = 6; V3.set(this.wander, -40 + gameRng() * 23, 0, -210 + gameRng() * 28);
          }
          tx = this.wander[0]; tz = this.wander[2];
        }
        const v = this.walk(c, tx, tz, sp, dt);
        c.moveAmt = clamp(v / 2.4, 0.2, 1.5);
        this.stepT -= dt * Math.max(0.3, c.moveAmt); if (this.stepT <= 0) { this.stepT = 0.42; sfx('legJoint', c.pos); }
        if (sees && d < 3.9 && Math.abs(ang) < 0.85 && c.swCool <= 0) { go('SWIPE_WIND'); sfx('legJoint', _bf.o); if (!Dialogue.busy()) this.say('CHERUB', belfryPick(BELFRY_LINES.swipe)); }
        else if (sees && d > 6.5 && d < 19 && c.chCool <= 0 && Math.abs(ang) < 0.55) { go('CHARGE_WIND'); sfx('legJoint', _bf.o); if (!Dialogue.busy()) this.say('CHERUB', belfryPick(BELFRY_LINES.charge)); }
        else if (this.phase >= 2 && c.roarCool <= 0 && d < 24) go('ROAR');
        else if (this.lineCool <= 0 && !Dialogue.busy()) { this.lineCool = 9 + gameRng() * 5; this.say('CHERUB', belfryPick(this.lastT > 3 ? BELFRY_LINES.lost : BELFRY_LINES.taunt)); }
        else this.tip();
        break;
      }
      case 'SWIPE_WIND':
        // the blade goes up over his head - get out of reach
        c.alertAmt = damp(c.alertAmt || 0, 1, 10, dt); c.swing = 0; c.split = damp(c.split || 0, 1, 8, dt); c.moveAmt = 0.2;
        face(3.2); look(8);
        if (c.timer > (this.phase >= 3 ? 0.55 : 0.75)) { go('SWIPE'); c.struck = false; }
        break;
      case 'SWIPE':
        c.swing = Math.min(1, c.timer / 0.2);
        if (!c.struck && c.swing >= 0.85) { c.struck = true; this.slam(c, b, d, ang); }
        if (c.timer > 0.3) {
          if (this.phase >= 3 && !c.combo && gameRng() < 0.45) { c.combo = true; c.swing = 0; c.alertAmt = 1; go('SWIPE_WIND', 0.25); }
          else { c.combo = false; go('RECOVER'); c.swCool = 1.3; }
        }
        break;
      case 'RECOVER':
        // the blade is stuck in the floorboards: he has to wrench it out
        c.swing = c.timer < 0.6 ? 1 : Math.max(0, 1 - (c.timer - 0.6) / 0.4); c.alertAmt = 1; c.moveAmt = 0.1;
        c.crouch = damp(c.crouch, 0, 4, dt); c.split = damp(c.split || 0, 0.3, 4, dt); look(2);
        if (c.timer > 1.1) { c.swing = 0; go('HUNT'); }
        break;
      case 'CHARGE_WIND':
        // down on his front legs, pawing at the boards
        c.crouch = damp(c.crouch, 1, 6, dt); c.alertAmt = damp(c.alertAmt || 0, 0, 6, dt); c.split = damp(c.split || 0, 1, 8, dt); c.moveAmt = 0.7;
        face(2.4); look(8);
        if (c.timer > (this.phase >= 3 ? 0.7 : 0.95)) {
          const vx = Player.body.vel[0], vz = Player.body.vel[2];
          const tx = b[0] + vx * 0.35 - c.pos[0], tz = b[2] + vz * 0.35 - c.pos[2], l = Math.hypot(tx, tz) || 1;
          V3.set(this.chargeDir, tx / l, 0, tz / l); c.yaw = Math.atan2(-this.chargeDir[0], -this.chargeDir[2]);
          go('CHARGE'); c.hitPlayer = false; this.chargeId++; sfx('cherubSiren', _bf.o); Player.addTrauma(0.2);
        }
        break;
      case 'CHARGE': {
        c.crouch = damp(c.crouch, 0.55, 6, dt); c.moveAmt = 2.2; c.head = damp(c.head || 0, 0, 8, dt); c.headPitch = damp(c.headPitch || 0, 0.15, 6, dt);
        const D = this.chargeDir, st = Math.min(11, 4 + c.timer * 24) * dt, H = this.hit;
        V3.set(_bf.c, c.pos[0], 0.8, c.pos[2]);
        if (Physics.raycast(_bf.c, D, 1.5 + st, LAYER.WORLD_STATIC, H) && Math.abs(H.normal[1]) < 0.5) { this.crash(c, H.point, H.collider); break; }
        c.pos[0] += D[0] * st; c.pos[2] += D[2] * st;
        const B = BELFRY;
        if (c.pos[0] < B.x0 + 1.3 || c.pos[0] > B.x1 - 1.3 || c.pos[2] < B.z0 + 1.3 || c.pos[2] > B.z1 - 1.3) { V3.set(_bf.c, c.pos[0] + D[0] * 1.3, 1, c.pos[2] + D[2] * 1.3); this.crash(c, _bf.c, null); break; }
        this.stepT -= dt; if (this.stepT <= 0) { this.stepT = 0.16; sfx('thump', c.pos); Player.addTrauma(0.05); }
        if (!c.hitPlayer && !Player.hidden && Math.hypot(b[0] - c.pos[0], b[2] - c.pos[2]) < 2.0) { c.hitPlayer = true; Enemies.hurt(35, c.pos, 'TRAMPLED BY CHUCKLES'); }
        // a Seraph in his way gets bowled over and cracked
        for (const S of Enemies.seraphs) {
          if (!S.active || S.broken || S.sector !== 19 || S.pos[1] > 0.5 || S.trampled === this.chargeId) continue;
          if (Math.hypot(S.pos[0] - c.pos[0], S.pos[2] - c.pos[2]) < 1.9) { S.trampled = this.chargeId; V3.set(_bf.b, S.pos[0], 1.6, S.pos[2]); Enemies.crackSeraph(S, 2, _bf.b); if (!this.said.trample) { this.said.trample = true; this.say('THIMBLE', 'HA! He ran right over his own Seraph! Do that again!'); } }
        }
        if (c.timer > 1.9) { go('RECOVER', 0.5); c.swing = 0; c.chCool = this.phase >= 3 ? 4.5 : 6; }
        break;
      }
      case 'DAZED':
        // seeing stars: slumped, the head lolling
        c.crouch = damp(c.crouch, 1, 5, dt); c.headPitch = damp(c.headPitch || 0, 0.55, 4, dt); c.head = Math.sin(c.timer * 3.1) * 0.45;
        c.split = damp(c.split || 0, 0, 4, dt); c.alertAmt = damp(c.alertAmt || 0, 0, 4, dt); c.moveAmt = 0; c.swing = 0;
        this.sparkT -= dt; if (this.sparkT <= 0) { this.sparkT = 0.35; V3.set(_bf.c, c.pos[0] + (gameRng() - 0.5) * 0.8, 2.4, c.pos[2] + (gameRng() - 0.5) * 0.8); Particles.burst(_bf.c, 3, 'spark'); }
        if (c.timer > c.dazeT) { go('HUNT'); c.swCool = 0.6; }
        break;
      case 'STAGGER':
        c.crouch = damp(c.crouch, 0.5, 6, dt); c.headPitch = damp(c.headPitch || 0, -0.35, 6, dt); c.alertAmt = damp(c.alertAmt || 0, 0.2, 6, dt); c.swing = 0; c.moveAmt = 0;
        if (c.timer > 1.0) go('HUNT');
        break;
      case 'ROAR':
        c.crouch = damp(c.crouch, 0, 4, dt); c.headPitch = damp(c.headPitch || 0, -0.5, 5, dt); c.split = damp(c.split || 0, 1, 10, dt);
        c.alertAmt = damp(c.alertAmt || 0, 1, 6, dt); c.swing = 0; c.moveAmt = 0.3; look(6);
        if (c.timer >= 0.35 && c.timer - dt < 0.35) {
          sfx('cherubSiren', _bf.o); V3.set(_bf.a, BELFRY.bell[0], 8, BELFRY.bell[1]); sfx('bells', _bf.a); this.bell.ring = 0.7;
          Player.addTrauma(0.4); this.flickerT = 1.4;
          Enemies.siren(c.pos); if (this.phase >= 3) Enemies.siren(c.pos);
          if (this.phase === 2 && !this.said.p2) { this.said.p2 = true; Dialogue.clear(); this.say('CHERUB', BELFRY_LINES.phase2); this.say('THIMBLE', 'He\'s calling the others down! Watch the rafters, bud!'); }
          else if (!Dialogue.busy()) this.say('CHERUB', belfryPick(BELFRY_LINES.roar));
        }
        if (c.timer > 2.0) { go('HUNT'); c.roarCool = 15 + gameRng() * 5; }
        break;
      case 'VENT_IN': {
        // flat on his belly, dragging himself to the nearest grate
        c.belly = true; c.crouch = 0; c.alertAmt = 0; c.swing = 0; c.headPitch = null; c.split = damp(c.split || 0, 0.3, 4, dt);
        c.head = Math.sin(c.timer * 14) * 0.4; c.moveAmt = 1.6;
        const V = BELFRY.vents[this.ventIn];
        this.walk(c, V[0], V[1], 5.2, dt);
        if (Math.hypot(V[0] - c.pos[0], V[1] - c.pos[2]) < 0.8 || c.timer > 9) {
          go('VENT'); sfx('cherubFlee', c.pos); this.ventSay = 2.5;
          this.activate(0); this.activate(1); this.activate(2);
          for (const S of Enemies.seraphs) if (S.active && !S.broken && S.state === 'PROWL') S.cool = 0;
          Enemies.siren(b); Enemies.siren(b);
          this.say('THIMBLE', 'He\'s in the walls! Deal with the Seraphim while he\'s gone - quick!');
        }
        break;
      }
      case 'VENT': {
        // somewhere in the walls: you hear him crawling round you, and he talks through the grates
        this.ventSay -= dt;
        if (this.ventSay <= 0) {
          this.ventSay = 5 + gameRng() * 2;
          const a = gameRng() * Math.PI * 2;
          V3.set(_bf.a, clamp(b[0] + Math.cos(a) * 9, BELFRY.x0, BELFRY.x1), 2 + gameRng() * 6, clamp(b[2] + Math.sin(a) * 9, BELFRY.z0, BELFRY.z1));
          sfx('ceilingScrape', _bf.a); sfx('watchTick', _bf.a, true);
          if (!Dialogue.busy()) this.say('CHERUB', belfryPick(BELFRY_LINES.vent));
        }
        let left = 0; for (const S of Enemies.seraphs) if (S.active && !S.broken) left++;
        if (c.timer > 15 || (left === 0 && c.timer > 3)) {
          // out of the other grate, roaring
          const o = BELFRY.vents[1 - this.ventIn], north = o[1] < -196;
          V3.set(c.pos, o[0], 0, o[1]); c.yaw = north ? Math.PI : 0; c.trail = null; c.belly = true; c.head = 0;
          V3.set(_bf.a, o[0], 0.8, north ? BELFRY.z0 + 0.1 : BELFRY.z1 - 0.1);
          sfx('crash', _bf.a); sfx('cherubFlee', _bf.a); Particles.burst(_bf.a, 40, 'debris'); Player.addTrauma(0.5);
          Dialogue.clear(); this.say('CHERUB', BELFRY_LINES.ventOut);
          go('VENT_OUT');
        }
        break;
      }
      case 'VENT_OUT': {
        c.belly = true; c.moveAmt = 1.6; c.head = Math.sin(c.timer * 10) * 0.3;
        const st = 3.2 * dt; c.pos[0] -= Math.sin(c.yaw) * st; c.pos[2] -= Math.cos(c.yaw) * st;
        if (c.timer > 1.3) { c.belly = false; this.phase = 3; c.roarCool = 0; c.chCool = 2; go('ROAR'); }
        break;
      }
    }
    this.keepInside(c);
    this.shove(c, b);
  },
  // the slam: the blade comes down in front of him
  slam(c, b, d, ang) {
    const fx = -Math.sin(c.yaw), fz = -Math.cos(c.yaw), rx = Math.cos(c.yaw), rz = -Math.sin(c.yaw), T = _bf.c;
    V3.set(T, c.pos[0] + fx * 2.5 - rx * 0.4, 0.1, c.pos[2] + fz * 2.5 - rz * 0.4);
    sfx('crash', T); sfx('thump', T); Particles.burst(T, 26, 'debris');
    const dp = Math.hypot(b[0] - T[0], b[2] - T[2]);
    Player.addTrauma(dp < 6 ? 0.55 : 0.2);
    EventBus.emit(EV.NOISE, T[0], 0, T[2], 12);
    if (!Player.hidden && (dp < 1.8 || (d < 3.3 && Math.abs(ang) < 0.6))) { Enemies.hurt(30, c.pos, 'CHOPPED BY CHUCKLES'); const P = Renderer.post; P.redWave = 0.5; }
    for (const S of Enemies.seraphs) if (S.active && !S.broken && S.sector === 19 && S.pos[1] < 0.5 && Math.hypot(S.pos[0] - T[0], S.pos[2] - T[2]) < 1.6) { V3.set(_bf.b, S.pos[0], 1.6, S.pos[2]); Enemies.crackSeraph(S, 1, _bf.b); }
  },
  crash(c, at, col) {
    c.state = 'DAZED'; c.timer = 0; c.dazeT = 3.6; c.chCool = this.phase >= 3 ? 4.5 : 6; c.swing = 0;
    sfx('crash', at); sfx('thump', at); Particles.burst(at, 40, 'debris'); Player.addTrauma(0.5);
    EventBus.emit(EV.NOISE, at[0], 1, at[2], 18);
    const pi = this.pillarCols.indexOf(col);
    if (pi >= 0) { this.pillarCracks[pi] = Math.min(3, this.pillarCracks[pi] + 1); V3.set(_bf.a, BELFRY.bell[0], 8, BELFRY.bell[1]); sfx('bells', _bf.a); this.bell.ring = Math.min(1, this.bell.ring + 0.5); }
    this.flickerT = 0.8;
    Dialogue.clear(); this.say('CHERUB', belfryPick(BELFRY_LINES.crash));
    if (!this.said.crash) { this.said.crash = true; this.say('THIMBLE', 'He\'s dazed! Hit him NOW, bud - everything you\'ve got!'); }
    GrabPack.showHint('DAZED - hit him now (he takes 2.5x)');
  },
  // follow the nav grid round pillars and pews (straight at the target when it is close), turning his long body
  walk(c, tx, tz, sp, dt) {
    this.repath -= dt;
    if (this.repath <= 0 || !this.pathLen) { this.repath = 0.4; this.pathLen = NavGrid.findPath(c.pos[0], c.pos[2], tx, tz, this.path, 200); this.pathIdx = Math.min(1, Math.max(0, this.pathLen - 1)); }
    let gx = tx, gz = tz;
    if (this.pathLen > 1 && Math.hypot(tx - c.pos[0], tz - c.pos[2]) > 2.0) {
      while (this.pathIdx < this.pathLen - 1 && Math.hypot(this.path[this.pathIdx * 2] - c.pos[0], this.path[this.pathIdx * 2 + 1] - c.pos[2]) < 0.9) this.pathIdx++;
      gx = this.path[this.pathIdx * 2]; gz = this.path[this.pathIdx * 2 + 1];
    }
    const vx = gx - c.pos[0], vz = gz - c.pos[2], vd = Math.hypot(vx, vz);
    if (vd < 0.08) return 0;
    const turn = wrapAngle(Math.atan2(-vx, -vz) - c.yaw);
    c.yaw += clamp(turn, -2.4 * dt, 2.4 * dt);
    const st = Math.min(vd, sp * Math.max(0.3, Math.cos(Math.min(Math.abs(turn), 1.4))) * dt);
    c.pos[0] += vx / vd * st; c.pos[2] += vz / vd * st;
    return st / Math.max(dt, 1e-4);
  },
  keepInside(c) {
    const B = BELFRY;
    c.pos[0] = clamp(c.pos[0], B.x0 + 1.0, B.x1 - 1.0); c.pos[2] = clamp(c.pos[2], B.z0 + 0.9, B.z1 - 0.9);
  },
  // you can't stand inside him: his head and the front of his body push you out (never into a wall)
  shove(c, b) {
    if (c.state === 'VENT' || b[1] > 2.6) return;
    const fx = -Math.sin(c.yaw), fz = -Math.cos(c.yaw);
    for (const k of [0, 1.2, 2.4, 3.6]) {
      const px = c.pos[0] - fx * k, pz = c.pos[2] - fz * k, r = k === 0 ? 1.15 : (c.belly ? 0.8 : 1.0);
      const dx = b[0] - px, dz = b[2] - pz, d = Math.hypot(dx, dz);
      if (d >= r || d < 1e-3) continue;
      const nx = px + dx / d * r, nz = pz + dz / d * r;
      if (Physics.queryBox(nx - 0.3, b[1] + 0.3, nz - 0.3, nx + 0.3, b[1] + 1.6, nz + 0.3, LAYER.WORLD_STATIC) === 0) { b[0] = nx; b[2] = nz; }
    }
  },
  // ---------------------------------------------------------------- hurting him
  damage(c, amt, at, noStagger) {
    if (!this.fightOn || c.state === 'DEFEATED') return;
    if (c.state === 'VENT_IN' || c.state === 'VENT' || c.state === 'VENT_OUT' || c.state === 'WAKE') return;
    c.hp = Math.max(0, c.hp - amt); c.hitFlash = 1;
    if (c.hp <= 0) { this.defeat(c); return; }
    if (this.lineCool <= 4 && !Dialogue.busy()) { this.lineCool = 7; this.say('CHERUB', belfryPick(amt >= 12 ? BELFRY_LINES.bigHit : BELFRY_LINES.hit)); }
    if (this.phase === 1 && c.hp <= 66) { this.phase = 2; this.activate(1); c.state = 'ROAR'; c.timer = 0; c.roarCool = 0; return; }
    if (this.phase === 2 && c.hp <= 40 && !this.ventDone) {
      this.ventDone = true;
      this.ventIn = Math.hypot(c.pos[0] - BELFRY.vents[0][0], c.pos[2] - BELFRY.vents[0][1]) < Math.hypot(c.pos[0] - BELFRY.vents[1][0], c.pos[2] - BELFRY.vents[1][1]) ? 0 : 1;
      c.state = 'VENT_IN'; c.timer = 0; this.pathLen = 0; c.belly = true; c.swing = 0; c.alertAmt = 0; c.crouch = 0;
      Dialogue.clear(); this.say('CHERUB', BELFRY_LINES.ventIn);
    }
  },
  handHitCherub(c, type, charged, tether, at) {
    if (c.sector !== 19 || this.won) return false;
    if (!this.fightOn) { if (c.state === 'SIT') { sfx('handHitFlesh', at); this.start(c, true); } return true; }
    const st = c.state;
    if (st === 'DEFEATED') return false;
    if (st === 'WAKE' || st === 'VENT_IN' || st === 'VENT_OUT' || st === 'VENT') {
      sfx('handHit', at, SURFACE.METAL); Particles.burst(at, 6, 'spark');
      GrabPack.showHint(st === 'VENT_IN' ? 'He\'s getting away - deal with the Seraphim!' : 'It didn\'t hurt him - wait for an opening');
      return true;
    }
    let dmg = type === 'THUMPER' ? 4 + 14 * (Gear.pressureShot || 0) : type === 'STITCHER' ? 5 : 4;
    let mult = st === 'DAZED' ? 2.5 : st === 'RECOVER' ? 2 : st === 'STAGGER' || st === 'SWIPE_WIND' || st === 'CHARGE_WIND' ? 1.5 : 0.6;
    if (Math.hypot(at[0] - c.pos[0], at[2] - c.pos[2]) < 1.1 && at[1] > (c.belly ? 0.5 : 2.0)) mult *= 1.3;   // right in the face
    if (type === 'STITCHER') { c.slow = 2.5; GrabPack.showHint('PINNED - he\'s slowed down'); }
    if (charged) {
      GrabPack.release(tether, false);
      sfx('shock', at); Particles.burst(at, 40, 'spark'); Lights.pulse(at, 0.45, 0.85, 1.0, 7, 4, 0.6);
      dmg = st === 'DAZED' ? 24 : 16; mult = 1;
      if (st !== 'DAZED') { c.state = 'DAZED'; c.timer = 0; c.dazeT = 2.4; }
      GrabPack.showHint('SHOCKED! He\'s dazed - hit him again while he\'s down');
    } else {
      sfx(type === 'THUMPER' ? 'thump' : type === 'STITCHER' ? 'pin' : 'handHitFlesh', at); Particles.burst(at, 10, 'debris');
    }
    const total = dmg * mult;
    // a heavy blow knocks him out of his wind-up
    if (!charged && total >= 9 && (st === 'SWIPE_WIND' || st === 'CHARGE_WIND' || (st === 'HUNT' && type === 'THUMPER' && Gear.pressureShot > 0.85))) { c.state = 'STAGGER'; c.timer = 0; }
    this.damage(c, total, at);
    return true;
  },
  // an ally (Lovey's charge, Thimble's staff) hitting him
  hitCherub(c, amount, src) {
    if (c.sector !== 19 || this.won) return;
    if (!this.fightOn) { this.start(c, true); return; }
    if (amount >= 10 && (c.state === 'HUNT' || c.state === 'SWIPE_WIND' || c.state === 'CHARGE_WIND')) { c.state = 'STAGGER'; c.timer = 0; }
    this.damage(c, amount, src || c.pos);
  },
  // the LANTERN's flash blinds him for a moment
  burst(pos) {
    const c = Enemies.cherubs[0];
    if (!c || !this.fightOn || c.sector !== 19) return;
    if ((c.state === 'HUNT' || c.state === 'SWIPE_WIND' || c.state === 'CHARGE_WIND' || c.state === 'CHARGE') && Math.hypot(c.pos[0] - pos[0], c.pos[2] - pos[2]) < 7) { c.state = 'DAZED'; c.timer = 0; c.dazeT = 1.6; GrabPack.showHint('BLINDED - hit him!'); }
  },
  defeat(c) {
    c.state = 'DEFEATED'; c.timer = 0; c.fighting = false; c.belly = true; c.swing = 0; c.alertAmt = 0; c.crouch = 0; c.moveAmt = 0; c.split = 0.4; c.headPitch = null;
    V3.set(_bf.a, c.pos[0], 1.2, c.pos[2]);
    sfx('cherubSiren', _bf.a); sfx('crash', _bf.a); Particles.burst(_bf.a, 50, 'spark'); Particles.burst(_bf.a, 30, 'debris'); Player.addTrauma(0.6);
    Dialogue.clear(); this.say('CHERUB', BELFRY_LINES.defeat[0]); this.say('CHERUB', BELFRY_LINES.defeat[1]);
    this.cherubDown = true;
    let left = 0;
    for (const S of Enemies.seraphs) {
      if (S.broken) continue;
      left++; this.activate(S.id);
      if (S.state === 'PROWL' || S.state === 'CLIMB') { S.cool = 0; S.sus = 1; V3.copy(S.last, Player.body.pos); S.lastT = 0; Enemies.stalk(S); }
    }
    if (left) this.say('THIMBLE', 'He\'s DOWN! ...The Seraphim aren\'t. Finish them, bud, or they finish us.');
  },
  updateDefeated(dt, c) {
    // he twitches for a while, then goes still
    c.timer += dt; c.belly = true; c.moveAmt = 0; c.alertAmt = 0; c.swing = 0;
    c.head = (c.head || 0) * 0.98 + Math.sin(Game.time * 25) * 0.06 * Math.max(0, 1 - c.timer / 4);
    c.split = damp(c.split || 0, 0.15, 0.5, dt);
    this.shove(c, Player.body.pos);
  },
  onSeraphBroken(S) {
    if (S.sector !== 19) return;
    let n = 0; for (const o of Enemies.seraphs) if (o.broken) n++;
    GrabPack.showHint('SERAPHIM BROKEN: ' + n + ' / 3');
    const c = Enemies.cherubs[0];
    if (n === 1 && !this.said.s1) { this.said.s1 = true; this.say('THIMBLE', 'One down! Its face just... came apart. Two more, bud.'); }
    if (n === 3 && c && c.state !== 'DEFEATED') this.say('THIMBLE', 'That\'s all the Seraphim! Just the big one left!');
  },
  checkWin(c) {
    if (!this.fightOn || this.won || c.state !== 'DEFEATED') return;
    for (const S of Enemies.seraphs) if (!S.broken) return;
    this.win(c);
  },
  win(c) {
    this.won = true; this.fightOn = false;
    Doors.setOpen('DB', true);
    for (const q of this.lights) { q.L.flicker = q.f0; q.L.base = q.b0; }
    V3.set(_bf.a, BELFRY.bell[0], 8, BELFRY.bell[1]); sfx('bells', _bf.a);
    Player.addTrauma(0.2); Pip.react('love', 3);
    this.say('THIMBLE', '...Is that it? Is it over? ...Bud. Bud, you DID it. All of them.');
    this.say('THIMBLE', 'The fuse is up on the dais with his gloves. Grab it, and let\'s get out of here before he starts ticking again.');
    UI.setObjective('Take the LINE POWER fuse from the dais in the Belfry, then power the fabrication line: node on the west wall, loop both relays, plug LINE POWER.');
    GrabPack.showHint('THE BELFRY IS QUIET. Take the fuse from the dais');
    if (Game.stage === 6) { Game.saveCheckpoint(6); Game.checkpoint.belfry = true; }
    if (typeof Banter !== 'undefined' && Banter.note) Banter.note('belfryWon');
  },

  // ---------------------------------------------------------------- drawing: the bell, the clock, his hoard
  submit(vis) {
    if (!this.built || !vis[19]) return;
    const R = RenderQueue, t = Game.time, A = _bf.a, Bv = _bf.b, B = this.bell, bx = BELFRY.bell[0], bz = BELFRY.bell[1];
    // ---- the bell: a bronze body (flared cone, waist and crown), a dark mouth, the clapper and the chain ----
    const sw = (B.state === 'UP' ? Math.sin(B.sway * 0.7) * 0.02 : 0) + Math.sin(B.sway * 5) * 0.09 * B.ring, y = B.y;
    const BR = [1.25, 0.82, 0.4];
    const tint = (it, k) => { if (it) { it.tint[0] = BR[0] * k; it.tint[1] = BR[1] * k; it.tint[2] = BR[2] * k; } return it; };
    // tilt about the top of the bell (y + 2.9): a point d below the pivot moves sideways by d * sin(sw)
    const P = (h, out) => { const dd = 2.9 - h; return V3.set(out, bx + Math.sin(sw) * dd, y + 2.9 - Math.cos(sw) * dd, bz); };
    P(0.05, A); P(3.1, Bv);
    tint(R.seg('cone', MAT.copper, A, Bv, 1.28, false), 1.0);
    P(0.55, A); P(2.15, Bv); tint(R.seg('cyl', MAT.copper, A, Bv, 0.92, false), 0.95);
    P(2.15, A); tint(R.trs('sphereLow', MAT.copper, A[0], A[1], A[2], 0, 0, sw, 0.92, 0.6, 0.92, false), 1.05);
    P(0.08, A); const lip = R.push('torus', MAT.copper, false); if (lip) { V3.set(_bf.d, Math.sin(sw), Math.cos(sw), 0); ringMatrix(lip.model, A, _bf.d, 1.27); lip.model[4] *= 0.7; lip.model[5] *= 0.7; lip.model[6] *= 0.7; tint(lip, 1.2); }
    for (const h of [0.75, 1.9]) { P(h, A); const bd = R.push('torus', MAT.copper, false); if (bd) { V3.set(_bf.d, Math.sin(sw), Math.cos(sw), 0); ringMatrix(bd.model, A, _bf.d, h < 1 ? 1.05 : 0.93); bd.model[4] *= 0.4; bd.model[5] *= 0.4; bd.model[6] *= 0.4; tint(bd, 0.75); } }
    P(0.06, A); R.trs('cylLow', MAT.rubber, A[0], A[1], A[2], 0, 0, sw, 1.14, 0.02, 1.14, false);
    P(0.35, A); A[0] += Math.sin(t * 2.3) * 0.1 * B.ring; R.trs('sphereLow', MAT.rustIron, A[0], A[1], A[2], 0, 0, 0, 0.24, 0.24, 0.24, false);
    P(2.75, A); R.trs('box', MAT.rustIron, A[0], A[1], A[2], 0, 0, sw, 0.6, 0.3, 0.3, false);
    // the chain up to the pulley (thick while it hangs, slack coils while it winds)
    P(2.9, A); V3.set(Bv, bx, 11.2, bz);
    const ch = R.seg('cylLow', MAT.steel, A, Bv, 0.06, false); if (ch) { ch.tint[0] = ch.tint[1] = ch.tint[2] = 0.8; }
    for (let k = 0.5; k < Bv[1] - A[1]; k += 0.9) { V3.set(_bf.c, bx, A[1] + k, bz); const lk = R.push('torus', MAT.steel, false); if (lk) { V3.set(_bf.d, k % 1.8 < 0.9 ? 1 : 0, 0, k % 1.8 < 0.9 ? 0 : 1); ringMatrix(lk.model, _bf.c, _bf.d, 0.09); } }
    // ---- the great clock on the west wall: a printed face, its hands running BACKWARDS, and a brass pendulum ----
    if (!this.clockFace && typeof Gear !== 'undefined' && Gear.canvasQuad && Renderer.gl) this.clockFace = Gear.canvasQuad(this.clockCanvas(), 'belfry-clock', 0, true);
    const cx = -43.84, cy = 7.6, cz = -196;
    if (this.clockFace) {
      M4.compose(_bf.m, cx, cy, cz, -Math.PI / 2, 0, 0, 6.4, 6.4, 1);
      const q = AssetQueue.push(this.clockFace, _bf.m, false); if (q) { q.tint[0] = 1.0; q.tint[1] = 0.96; q.tint[2] = 0.86; }
    }
    V3.set(A, cx + 0.06, cy, cz);
    for (const [ang, len, wd] of [[-t * 0.35, 2.5, 0.09], [-t * 0.03 + 2.1, 1.6, 0.14]]) {
      V3.set(Bv, A[0], A[1] + Math.cos(ang) * len, A[2] - Math.sin(ang) * len);
      R.segBox(MAT.rubber, A, Bv, wd, false);
    }
    R.trs('sphereLow', MAT.copper, A[0], A[1], A[2], 0, 0, 0, 0.16, 0.16, 0.16, false);
    const pa = Math.sin(t * 1.6) * 0.32;
    V3.set(A, -43.5, 3.9, cz); V3.set(Bv, A[0], A[1] - Math.cos(pa) * 2.2, A[2] + Math.sin(pa) * 2.2);
    tint(R.seg('cylLow', MAT.copper, A, Bv, 0.035, false), 1.2);
    tint(R.trs('cyl', MAT.copper, Bv[0], Bv[1], Bv[2], 0, 0, Math.PI / 2, 0.42, 0.06, 0.42, false), 1.4);
    // ---- his hoard: a ring of white gloves round the dais, and more hung from the rafters on cords ----
    if (Sculpt.ready('cherub_glove')) {
      for (let i = 0; i < 12; i++) {
        const a = i / 12 * Math.PI * 2, gx = -36.5 + Math.cos(a) * 2.6, gz = -196 + Math.sin(a) * 2.6;
        M4.compose(_bf.m, gx, 0.24, gz, -a + Math.PI / 2, -1.45, 0, 1.0, 1.0, 1.0);
        const gl = R.push('cherub_glove', MAT.porcelain); if (gl) { gl.model.set(_bf.m); gl.tint[0] = 1.05; gl.tint[1] = 1.02; gl.tint[2] = 0.96; }
      }
      for (const [gx, gz, gy] of [[-24, -184, 6.2], [-33, -189, 5.4], [-19, -208, 5.9], [-38, -203, 6.6], [-27, -211, 5.1], [-41, -184, 6.0], [-17, -200, 6.4], [-34, -181, 5.7]]) {
        const swg = Math.sin(t * 0.8 + gx) * 0.08;
        V3.set(A, gx, 9.8, gz); V3.set(Bv, gx + Math.sin(swg) * (9.8 - gy), gy, gz);
        R.seg('cylLow', MAT.cable, A, Bv, 0.008, false);
        M4.compose(_bf.m, Bv[0], gy - 0.12, gz, gx * 1.3, 3.0, swg, 1.1, 1.1, 1.1);
        const gl = R.push('cherub_glove', MAT.porcelain); if (gl) { gl.model.set(_bf.m); gl.tint[0] = 1.0; gl.tint[1] = 0.97; gl.tint[2] = 0.92; }
      }
    }
    // ---- cracks in the pillars he has run into ----
    for (let i = 0; i < this.pillarCols.length; i++) {
      const n = this.pillarCracks[i]; if (!n) continue;
      const [px, pz] = BELFRY.pillars[i];
      for (let k = 0; k < n * 3; k++) {
        const a = k * 2.4 + i, yy = 0.8 + (k % 4) * 0.45;
        R.trs('box', MAT.rubber, px + Math.cos(a) * 0.555, yy, pz + Math.sin(a) * 0.555, -a, 0, 0.6 + (k % 3) * 0.5, 0.02, 0.5, 0.02, false);
      }
    }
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
    c.font = 'italic 18px Georgia, serif'; c.fillStyle = ink; c.fillText('every minute is mine', 256, 390);
    return cv;
  }
};
