// =====================================================================================
// THE ESCAPE (Sunnyside Home, after Mr. Morsel): your friends out of their cages, and the Sunnyside Express.
//   THE WINCHES: two winch cabinets stand by the dome's south legs. They are dead: the generator lever is in the
//     boiler room, and then a live cable has to be carried from the node on its outside wall to the winches' socket.
//   POSIE: her winch lets her cage down. Lovey tore the lock off it before Oliver caught her, so she walks out by
//     herself - and up onto your shoulder, where she rides from now on.
//   HUGSLEY: his winch has no handle (somebody took it to bed: it is in the dormitory). With his cage on the grass,
//     hold Posie up to the padlock and she picks it: three pins, [E] as the mark crosses the gap.
//   LOVEY: Hugsley bends her bars apart with his one arm.
//   GOODBYE: the four of you stand under Mr. Morsel's cage. Then Oliver, on the speakers: he has let go of the rods
//     in the Core, and he is taking the whole factory home with him. There is one way up fast enough.
//   THE SUNNYSIDE EXPRESS (sector 7, through the shutter in the east wall): the children's wind-up train, a red
//     engine and three open wagons, that used to take them up to see the big green light. Wind the key; it goes.
//     It really pulls out of the station and into the tunnel; from there the tunnel comes past the train.
//   THE CHASE: the lamps die behind you one by one and he is under them, running. Cut the freight loose onto him
//     (three lashings on the last wagon, when he is close), duck what he swings and what hangs from the roof; he
//     climbs aboard; Lovey has one arm, Hugsley has the other; pull the coupling pin and let the wagon take him.
//     The brakes went with it. The Express goes through the wall of the Core at full speed.
// Checkpoints remember how far it got (Game.checkpoint.flags.escape): 1 the winches have power, 2 Posie rides with
// you, 3 all of them are free, 4 the station. (66_ending.js goes on from 5: the Core.)
// =====================================================================================
const ESC_SECTOR = 7;
const ESC = {
  gen: [-11.8, 1.15, -386.4],         // the generator's lever, in the boiler room
  node: [-9.9, 1.5, -382.78],         // the node on the boiler room's outside wall
  winchA: [-24.5, -375.5],            // Posie's winch (south-west leg)
  winchB: [-5.45, -375.5],            // Hugsley's (south-east leg); the socket is on this one
  handle: [-36.9, 0.62, -360.8],      // the winch handle, on a bed in the dormitory
  door: [-371.4, -367.4, 3.4],        // the station shutter in the east wall: z0, z1, its height
  // the station hall [x0, z0, x1, z1, h], its platform's edge (x), the bed's depth, the tunnel [x0, x1, z0, z1, h]
  hall: [10.5, -386, 17.4, -356, 5.6], edge: 13.3, bed: -1.1, tunnel: [12.75, 16.75, -356, -284, 4.1],
  track: 14.75, wide: 2.66,           // the train: its middle line and its width
  t0: -371.2, t1: -318,               // the middle of the middle wagon: in the station, and out in the tunnel
  pitch: 5.7, len: 5.2                // wagon to wagon, and a wagon's length
};

const Escape = {
  st: 0, t: 0, q: null, prompt: '', said: {}, pos: 0, hug: 0, lov: 0, pin: null, sh: 0, shP: V3.create(), shYaw: 0, blink: 0,
  hugP: { x: 0, z: 0, yaw: 0, path: null, ph: 0 }, lovP: { x: 0, z: 0, yaw: 0, path: null, ph: 0 },
  T: ESC.t0, dist: 0, speed: 0, key: 0, keyA: 0, ride: null, drums: [], lamps: [],
  a: V3.create(), b: V3.create(), d: V3.create(), e: V3.create(), f: V3.create(), v: V3.create(), w: V3.create(), m: M4.create(), loc: V3.create(),

  // ---------------------------------------------------------------- build (Layouts.L5 calls this)
  build(L, S) {
    // the generator: a squat green set against the boiler room's west wall, its lever on the front
    const G = ESC.gen;
    L.solid(S, -11.85, 0, -387.2, -11.1, 1.9, -385.6, MAT.toyMint, SURFACE.METAL); L.geom(S, -11.12, 0.3, -387.0, -11.06, 0.5, -385.8, MAT.hazard);
    L.pipeY(S, -11.5, -387.0, 1.9, 3.2, 0.08, MAT.cable);
    this.gen = L.lever(S, -11.08, G[1], G[2], 1, 0, 'ESC_GEN');
    this.gen.stuck = () => Cages.st < 5 || Cages.q;
    this.gen.capHint = () => GrabPack.showHint('THE GENERATOR. It won\'t turn over yet.');
    // the node on the outside wall, the winches' socket
    this.node = L.powerSource(S, ESC.node[0], ESC.node[1], ESC.node[2], 0, 1);
    this.node.dead = true;
    L.pipeY(S, ESC.node[0], ESC.node[2] + 0.02, 1.9, 3.2, 0.05, MAT.cable);
    this.winch = [];
    for (const [k, w] of [['A', ESC.winchA], ['B', ESC.winchB]]) {
      const [x, z] = w;
      L.solid(S, x - 0.75, 0, z - 0.35, x + 0.75, 1.75, z + 0.35, MAT.rustIron, SURFACE.METAL);
      L.geom(S, x - 0.78, 1.7, z - 0.38, x + 0.78, 1.8, z + 0.38, MAT.steel); L.geom(S, x - 0.75, 0.12, z + 0.35, x + 0.75, 0.24, z + 0.36, MAT.hazard);
      // the chain drum in its frame on top
      for (const dx of [-0.5, 0.5]) L.geom(S, x + dx - 0.05, 1.8, z - 0.2, x + dx + 0.05, 2.45, z + 0.2, MAT.steel);
      L.pipeY(S, x + 0.62, z - 0.1, 1.8, 11, 0.05, MAT.cable);
      const lv = L.lever(S, x - (k === 'B' ? 0.35 : 0), 1.0, z + 0.36, 0, 1, 'ESC_WINCH_' + k);
      const o = { k, x, z, lever: lv, turn: 0, lamp: L.light(S, x + 0.55, 2.0, z + 0.5, [1.0, 0.25, 0.18], 0.7, 2.4, 0, 'none', 0.3) };
      lv.stuck = () => !this.canWinch(k);
      lv.capHint = () => this.winchHint(k);
      this.winch.push(o);
    }
    this.sock = L.receptacle(S, ESC.winchB[0] + 0.42, 1.15, ESC.winchB[1] + 0.36, 0, 1, true, [], 'ESC_POWER', 'WINCHES - POWER');
    PICKUP_SPOTS.push({ kind: 'key', key: 'WINCH_HANDLE', label: 'THE WINCH HANDLE', sector: S, pos: ESC.handle.slice(), found: 'THE WINCH HANDLE: it fits Hugsley\'s winch, by the south-east leg of the dome.' });
    this.station(L);
  },
  // the station and its tunnel: their own sector, the other side of the shutter
  station(L) {
    const S = ESC_SECTOR, [x0, z0, x1, z1, h] = ESC.hall, [tx0, tx1, tz0, tz1, th] = ESC.tunnel, E = ESC.edge, BD = ESC.bed, T = 0.25;
    const sec = L.sector(S, 'THE SUNNYSIDE EXPRESS', x0 - 0.24, z0, x1 + 0.4, tz1, h);
    sec.min[1] = BD - 0.6;
    const [d0, d1, dh] = ESC.door;
    L.door('EXPRESS', 5, S, 'x', 10.25, d0, d1, dh, false);
    this.door = L.doors[L.doors.length - 1]; this.door.speed = 0.5;
    // the hall: a boarded platform, cream walls with a red band, the bed cut down beside it
    L.solid(S, x0 - 0.5, BD - 0.5, z0 - T, x1 + T, BD, tz1, MAT.concrete, SURFACE.CONCRETE);
    L.solid(S, x0 - 0.25, BD, z0, E, 0, z1, MAT.wood, SURFACE.WOOD); L.geom(S, E - 0.3, 0, z0, E, 0.012, z1, MAT.hazard);
    L.solid(S, x0 - 0.25, h, z0 - T, x1 + T, h + 0.3, z1 + T, MAT.paintMetal);
    L.solid(S, x0 - 0.25, BD, z0 - T, x1 + T, h, z0, MAT.paint); L.solid(S, x1, BD, z0, x1 + T, h, z1, MAT.paint);
    for (const [a, b, y] of [[z0, d0, 0], [d1, z1, 0], [d0, d1, dh]]) L.solid(S, x0 - 0.24, y, a, x0, h, b, MAT.paint);
    L.geom(S, x1 - 0.02, 1.1, z0, x1, 1.4, z1, MAT.toyRed); for (const [a, b] of [[z0, d0 - 0.3], [d1 + 0.3, z1]]) L.geom(S, x0, 1.1, a, x0 + 0.02, 1.4, b, MAT.toyRed);
    // the hall's north wall, open where the tunnel starts: a painted arch round its mouth
    L.solid(S, x0 - 0.25, 0, z1, tx0, h, z1 + T, MAT.paint); L.solid(S, tx1, BD, z1, x1 + T, h, z1 + T, MAT.paint); L.solid(S, tx0, th, z1, tx1, h, z1 + T, MAT.paint);
    for (const x of [tx0 - 0.3, tx1]) L.geom(S, x, BD, z1 - 0.12, x + 0.3, th + 0.3, z1, MAT.toyYellow);
    L.geom(S, tx0 - 0.3, th, z1 - 0.12, tx1 + 0.3, th + 0.4, z1, MAT.toyYellow);
    L.solid(S, tx0 - 0.02, BD, z1 - 0.5, tx0, 0, z1, MAT.concrete);
    // the tunnel's shell
    L.solid(S, tx0 - 0.4, BD, tz0, tx0, th, tz1, MAT.concrete); L.solid(S, tx1, BD, tz0, tx1 + 0.4, th, tz1, MAT.concrete);
    L.solid(S, tx0 - 0.4, th, tz0, tx1 + 0.4, th + 0.4, tz1, MAT.concrete); L.solid(S, tx0, BD, tz1 - 0.2, tx1, th, tz1, MAT.rubber);
    L.solid(S, tx0, BD, z0, tx1, th, z0 + 0.05, MAT.concrete);
    // station things: benches, a ticket booth, the name over the platform, bunting, posters of the train
    for (const z of [-383, -378, -362]) L.solid(S, x0 + 0.05, 0, z - 0.9, x0 + 0.5, 0.42, z + 0.9, MAT.toyBlue, SURFACE.WOOD);
    L.solid(S, x0, 0, -375.6, x0 + 1.0, 1.0, -374.0, MAT.toyRed, SURFACE.WOOD); for (const z of [-375.6, -374.08]) L.geom(S, x0 + 0.92, 1.0, z, x0 + 1.0, 2.3, z + 0.08, MAT.toyYellow);
    L.geom(S, x0, 2.3, -375.8, x0 + 1.25, 2.5, -373.8, MAT.toyYellow);
    for (let z = z0 + 1.4, k = 0; z < z1 - 1; z += 4.2, k++) { L.geom(S, x0, 3.4, z - 0.07, E - 0.4, 3.52, z + 0.07, MAT.toyBlue); L.pipeY(S, E - 0.5, z, 0, 3.4, 0.05, MAT.toyBlue); L.solid(S, E - 0.56, 0, z - 0.06, E - 0.44, 3.4, z + 0.06, MAT.toyBlue, SURFACE.METAL, LAYER.WORLD_STATIC, true); }
    for (const [z, i] of [[-383.6, 0], [-375, 1], [-365, 0], [-359, 0]]) L.light(S, x0 + 1.8, 3.2, z, [1.0, 0.8, 0.52], 1.8, 7, i, 'bulb', 0.3);
    // the rails (the sleepers go by: drawn)
    for (const dx of [-0.72, 0.72]) { L.geom(S, ESC.track + dx - 0.04, BD, z0, ESC.track + dx + 0.04, BD + 0.14, tz1, MAT.steel); }
    // the train's own lamps: the engine's headlamp, two warm bulbs in the wagons; and the lamps that go by
    this.head = L.light(S, ESC.track, 1.0, ESC.t0 + 14, [1.0, 0.9, 0.68], 2.6, 16, 0, 'none', 0.5);
    this.bulbs = [0, 1].map(() => L.light(S, ESC.track, 2.2, ESC.t0, [1.0, 0.78, 0.5], 1.3, 6, 0, 'none', 0.2));
    this.lamps = []; for (let i = 0; i < 5; i++) this.lamps.push(L.light(S, tx0 + 0.3, 2.6, tz0 + 6, [1.0, 0.72, 0.42], 0, 8, 0, 'none', 0.35));
    // the train's colliders: floors (the last wagon by itself: it is cut loose), the two sides, the door gaps, ends
    const box = () => Physics.addBox(0, 0, 0, 0.1, 0.1, 0.1, LAYER.WORLD_STATIC, SURFACE.WOOD, -1, true, S);
    this.col = { floor: [box(), box()], side: [box(), box()], gate: box(), back: [box(), box()], front: box(), sideA: [box(), box()] };
    this.place();
  },
  setBox(c, x0, y0, z0, x1, y1, z1) { V3.set(c.min, x0, y0, z0); V3.set(c.max, x1, y1, z1); },
  // the wagons' middles: 0 the freight wagon at the back, 1, 2; the engine's footplate starts at end()
  wagZ(i) { return this.T + (i - 1) * ESC.pitch - (i === 0 && this.ride ? this.ride.cut : 0); },
  endZ() { return this.T + ESC.pitch + ESC.len / 2 + 0.5; },
  // put the train's colliders where it is
  place() {
    const c = this.col, X0 = ESC.track - ESC.wide / 2, X1 = ESC.track + ESC.wide / 2, L = ESC.len / 2, G = 0.5;
    if (!c) return;
    const r0 = this.wagZ(0) - L, r1 = this.wagZ(0) + L + (this.ride && this.ride.cut > 0 ? 0 : G), f0 = this.wagZ(1) - L, f1 = this.endZ() + 1.7, moving = !!this.ride;
    this.setBox(c.floor[0], X0, -0.3, r0, X1, 0.02, r1); this.setBox(c.floor[1], X0, -0.3, f0, X1, 0.02, f1);
    // (the platform side is open only at the middle wagon's step, while the train stands)
    const z = this.T;
    this.setBox(c.side[0], X0 - 0.06, 0, r0, X0 + 0.04, 2.6, z - 0.8); this.setBox(c.side[1], X0 - 0.06, 0, z + 0.8, X0 + 0.04, 2.6, f1);
    this.setBox(c.gate, X0 - 0.06, 0, z - 0.8, X0 + 0.04, 2.6, z + 0.8); c.gate.enabled = moving;
    this.setBox(c.sideA[0], X1 - 0.04, 0, r0, X1 + 0.06, 2.6, f1); c.sideA[1].enabled = false;
    this.setBox(c.back[0], X0, 0, r0 - 0.1, X1, 2.6, r0); this.setBox(c.back[1], X0, 0, f0 - 0.1, X1, 2.6, f0); c.back[1].enabled = !!(this.ride && this.ride.cut > 0);
    this.setBox(c.front, X0, 0, f1 - 0.35, X1, 2.6, f1);
    if (this.head) V3.set(this.head.pos, ESC.track, 0.9, this.endZ() + 6.2);
    if (this.bulbs) { V3.set(this.bulbs[0].pos, ESC.track, 2.1, this.wagZ(1)); V3.set(this.bulbs[1].pos, ESC.track, 2.1, this.wagZ(2)); }
  },

  // ---------------------------------------------------------------- state
  reset() {
    this.st = 0; this.t = 0; this.q = null; this.prompt = ''; this.said = {}; this.pos = 0; this.hug = 0; this.lov = 0; this.pin = null; this.sh = 0; this.idle = 20; this.pa = 0;
    this.T = ESC.t0; this.dist = 0; this.speed = 0; this.key = 0; this.keyA = 0; this.ride = null; this.bars = 0; this.shake = 0; this.farewell = 0;
    this.drums = [0, 1, 2].map(i => ({ i, on: true, z: 0, y: 0, v: 0, r: 0 }));
    const c = Cages.c; if (c.posie) { const d = CAGES.cages; for (const k in d) { c[k].y = d[k][2]; c[k].empty = false; c[k].open = 0; } }
    if (this.node) this.node.dead = true;
    if (this.winch) for (const w of this.winch) { w.turn = 0; V3.set(w.lamp.color, 1.0, 0.25, 0.18); w.lamp.base = 0.7; }
    if (typeof Express !== 'undefined') Express.reset();
    if (this.col) this.place();
    for (const l of this.lamps) l.base = 0;
    this.put(this.hugP, CAGES.cages.hugsley[0], CAGES.cages.hugsley[1], -1.2); this.put(this.lovP, CAGES.cages.lovey[0], CAGES.cages.lovey[1], 0);
  },
  put(p, x, z, yaw) { p.x = x; p.z = z; p.yaw = yaw; p.path = null; p.ph = 0; p.face = null; p.grip = null; p.snarl = false; p.y = 0; p.lean = 0; p.hop = 0; },
  flag() { return Math.max(this.st >= 6 ? 4 : this.st >= 4 ? 3 : this.pos >= 4 ? 2 : this.st >= 2 ? 1 : 0, 0); },
  restore() {
    this.reset();
    const v = (Game.checkpoint.flags && Game.checkpoint.flags.escape) | 0;
    if (Game.stage !== CAGES.S || v > 4) return;
    if (Cages.st < 5) return;
    this.st = 1;
    if (v >= 1) this.power(true);
    if (v >= 2) { this.pos = 4; this.sh = 1; Cages.c.posie.empty = true; Cages.c.posie.y = 0.02; }
    if (v >= 3) this.allFree(true);
    if (v >= 4) this.atStation(true);
    if (v >= 1) this.objective();
    // where you come back to
    const at = v >= 4 ? [11.6, -372.6, -Math.PI / 2] : v >= 3 ? [-9.5, -353.2, 0.6] : v >= 2 ? [-20.4, -361.4, 0.8] : v >= 1 ? [-9.6, -377.6, -1.2] : null;
    if (at) { V3.set(this.a, at[0], 0, at[1]); Player.reset(this.a, at[2]); }
  },
  // ADMIN > SCENES: 'winch' the generator is running, 'free' everybody out, 'station', 'chase', 'aboard'
  jump(k) {
    if (Game.stage !== CAGES.S || !this.door || !Cages.ready()) return false;
    Dialogue.clear(true); Cages.reset(); HarlanHost.reset(); HarlanHost.restore(); HarlanHost.neg = true; HarlanHost.bt = 9; HarlanHost.lay(); HarlanHost.giveNegation(); Cages.staffAt = CAGES.staff.slice(); Cages.finish(true); this.reset(); this.st = 1;
    if (k === 'winch') { this.power(true); __adminPose(-20.5, -373.0, 2.4); return true; }
    if (k === 'free') { this.power(true); this.pos = 4; this.sh = 1; Cages.c.posie.empty = true; Cages.c.posie.y = 0.02; this.hug = 2; Cages.c.hugsley.y = 0.02; __adminPose(-9.4, -361.4, -2.2); this.objective(); return true; }
    this.power(true); this.allFree(true); this.atStation(true); V3.set(this.a, 11.6, 0, -372.6); __adminPose(11.6, -372.6, -Math.PI / 2);
    if (k === 'station') return true;
    __adminPose(ESC.track, this.endZ() + 0.4, Math.PI); this.board = 1; this.key = 1; Express.depart(); this.T = ESC.t1; this.speed = 14; this.place(); this.door.open = 0;
    V3.set(Player.body.pos, ESC.track, 0.02, this.wagZ(1)); Player.yaw = 0;
    if (k === 'aboard') { this.ride.hits = 3; Express.next(1); this.ride.gap = 9; Express.aboard(); }
    else { this.ride.t = 15.4; Dialogue.clear(true); }
    return true;
  },
  // Posie rides with you (from her cage to the end)
  riding() { return this.pos >= 4; },
  holding() { return this.st === 4 || (this.st === 7 && !!this.ride && this.ride.hold); },
  skip() {
    if (this.st === 4) { Dialogue.clear(true); this.q = null; this.toDoor(false); return; }
    if (this.st === 7 && this.ride) this.ride.skip = true;
  },
  objective() {
    const s = this.st;
    UI.setObjective(s === 1 ? 'SUNNYSIDE HOME. Get them out. The winches by the dome\'s legs are dead: start the GENERATOR in the boiler room.'
      : s === 2 ? 'SUNNYSIDE HOME. The generator is running. Carry a live cable from the node on the boiler room\'s wall to the WINCH SOCKET.'
      : s === 3 ? (this.pos < 2 ? 'SUNNYSIDE HOME. Pull the winch by the SOUTH-WEST leg and let Posie\'s cage down.' : this.pos < 4 ? 'SUNNYSIDE HOME. Let Posie out.'
        : this.hug < 1 ? (Gear.hasKey('WINCH_HANDLE') ? 'SUNNYSIDE HOME. You have the handle. Let Hugsley down: the winch by the SOUTH-EAST leg.' : 'SUNNYSIDE HOME. Hugsley\'s winch has no HANDLE. Posie thinks one of the little ones took it to bed: look in the DORMITORY.')
        : 'SUNNYSIDE HOME. Hold Posie up to the padlock on Hugsley\'s cage.')
      : s === 5 ? 'SUNNYSIDE HOME. Follow Lovey and Hugsley to the station: the big shutter in the east wall.'
      : s === 6 ? 'THE SUNNYSIDE EXPRESS. Get on at the middle wagon, go forward to the engine and WIND THE KEY.' : '');
  },

  // ---------------------------------------------------------------- the winches
  canWinch(k) { return this.st === 3 && (k === 'A' ? this.pos === 0 : this.pos >= 4 && Gear.hasKey('WINCH_HANDLE') && this.hug === 0); },
  winchHint(k) {
    GrabPack.showHint(this.st < 3 ? 'DEAD - the winches have no power' : k === 'A' ? 'Her cage is down' : !Gear.hasKey('WINCH_HANDLE') ? 'NO HANDLE - somebody has pulled it off. Look in the DORMITORY.' : this.pos < 4 ? 'Posie first' : 'His cage is down');
  },
  action(id) {
    if (id.indexOf('ESC_') !== 0) return false;
    if (id === 'ESC_GEN') { this.genOn(); return true; }
    if (id === 'ESC_POWER') { this.power(false); return true; }
    if (id === 'ESC_WINCH_A') { this.pos = 1; this.t = 0; sfx('gearRatchet', V3.set(this.a, ESC.winchA[0], 1.5, ESC.winchA[1])); return true; }
    if (id === 'ESC_WINCH_B') { this.hug = 1; this.t = 0; sfx('gearRatchet', V3.set(this.a, ESC.winchB[0], 1.5, ESC.winchB[1])); Dialogue.say('MARIGOLD', 'Gently! Gently, he bruises.', DLG_FORCE); return true; }
    return true;
  },
  genOn() {
    if (this.st < 1) this.st = 1;
    if (this.st !== 1) return;
    this.st = 2; this.node.dead = false; sfx('klaxon', V3.set(this.a, -11, 1.5, -386)); sfx('override', this.a);
    Dialogue.say('MARIGOLD', '(calling, from high up) I heard it! That\'s the old generator. There is a node on the outside wall. The winches want a cable.');
    this.objective();
  },
  power(quiet) {
    this.st = 3; if (this.node) this.node.dead = false;
    for (const w of this.winch) { V3.set(w.lamp.color, 0.35, 1.0, 0.45); w.lamp.base = 1.1; }
    if (this.sock) this.sock.powered = true;
    if (this.gen) { this.gen.pulled = true; this.gen.angle = LEVER_DOWN; }
    this.objective();
    if (quiet) return;
    sfx('power', this.sock.pos); sfx('checkpoint');
    Dialogue.say('MARIGOLD', '(calling) They\'re lit! Me first. Lovey tore the lock clean off mine before he caught her.');
    Game.saveCheckpoint(CAGES.S);
  },
  // everybody is out of their cage
  allFree(quiet) {
    this.pos = 4; this.sh = 1; this.hug = 4; this.lov = 3; this.bars = 1; this.pin = null;
    const c = Cages.c; c.posie.empty = c.hugsley.empty = c.lovey.empty = true; c.posie.y = c.hugsley.y = 0.02; c.lovey.open = 1; c.hugsley.open = 0.6;
    this.put(this.hugP, -10.0, -355.9, 2.2); this.put(this.lovP, -13.2, -355.4, -2.6);
    if (quiet) { this.st = 5; this.toDoor(true); }
  },

  // ---------------------------------------------------------------- update
  run(steps) { this.q = steps; this.qi = 0; this.q0 = false; this.qt = 0; },
  tickQ(dt) {
    const s = this.q && this.q[this.qi]; if (!s) { this.q = null; return; }
    if (!this.q0) { this.q0 = true; this.qt = 0; if (s.fn) s.fn.call(this); if (s.say) for (const [w, l] of s.say) Dialogue.say(w, l, DLG_FORCE); }
    this.qt += dt;
    if (s.until ? !(s.until.call(this) || this.qt > (s.max || 20)) : (s.say && Dialogue.busy()) || (s.wait && this.qt < s.wait)) return;
    this.qi++; this.q0 = false;
  },
  update(dt) {
    if (Game.stage !== CAGES.S || !this.door) return;
    // (the shutter is bolted until Hugsley opens it)
    this.blink = Math.max(0, this.blink - dt * 7); if (gameRng() < dt * 0.22) this.blink = 1;
    if (this.st === 0) {
      if (Cages.st === 5 && !Cages.q && !Cine.holding() && Game.isGameplay()) {
        this.st = 1; this.t = 0;
        this.run([
          { wait: 2.2 },
          { say: [['MARIGOLD', '(from her cage, high up; it takes her a while) ...He was so small. He was always so small, and he never once noticed.']] },
          { wait: 1.0 },
          { say: [['MARIGOLD', 'Rich. Listen to me. There are winches, by the legs of the dome. They\'ll bring us down. The generator for them is in the boiler room, behind you.'],
            ['MARIGOLD', 'He\'ll be back for the rest of us. Please hurry.']] },
          { fn() { this.objective(); } }
        ]);
      }
      return;
    }
    this.t += dt;
    if (this.q) this.tickQ(dt);
    const c = Cages.c, b = Player.body.pos;
    for (const [i, on] of [[0, this.pos === 1], [1, this.hug === 1]]) if (on) this.winch[i].turn += dt * 3;
    // the cages coming down
    if (this.pos === 1) this.lower(c.posie, CAGES.cages.posie[2], 5.0, dt, () => { this.pos = 2; Dialogue.say('MARIGOLD', 'Oof. ...The door. Would you? It sticks.', DLG_FORCE); this.objective(); });
    if (this.hug === 1) this.lower(c.hugsley, CAGES.cages.hugsley[2], 5.0, dt, () => { this.hug = 2; Cine.shake = Math.max(Cine.shake || 0, 0.4); Player.addTrauma(0.25); Dialogue.say('MARIGOLD', 'His lock\'s still on. Hold me up to it. I\'ve had a hairpin in my shoe since I was made.', DLG_FORCE); this.objective(); });
    if (this.pos === 3) { this.sh = Math.min(1, this.sh + dt / 1.5); if (this.sh >= 1) { this.pos = 4; this.objective(); Game.saveCheckpoint(CAGES.S); } }
    if (this.pin) this.pinTick(dt);
    if (this.hug === 3) this.hugWalk(dt);
    this.move(this.hugP, dt); this.move(this.lovP, dt);
    if (this.st === 4) this.goodbye(dt);
    if (this.st === 5 && this.door.open > 0.6 && b[0] > 10.3) this.atStation(false);
    if (this.st === 6 || this.st === 7) Express.update(dt);
    if (this.riding() && this.st === 3 && !this.q) this.chatter(dt);
  },
  lower(c, y0, dur, dt, done) {
    const t = this.t, k = smoothstep(0, 1, t / dur);
    c.y = y0 + (0.02 - y0) * k;
    if (Math.floor(t * 5) !== Math.floor((t - dt) * 5) && t < dur) sfx('gearRatchet', c.o);
    if (t - dt === 0) sfx('grind', c.o);
    c.vx += Math.sin(t * 5) * dt * 0.12;
    if (t >= dur) { c.y = 0.02; sfx('thump', c.o); sfx('clamp', c.o); Particles.burst(c.o, 10, 'debris'); done(); }
  },
  // [E] by a cage: let Posie out; hold her up to Hugsley's lock
  use(press) {
    this.prompt = '';
    if (Game.stage !== CAGES.S || !Game.isGameplay() || Cine.holding()) return;
    const b = Player.body.pos, c = Cages.c, near = (k, r) => Math.hypot(b[0] - c[k].x, b[2] - c[k].z) < c[k].r + r;
    if (this.pos === 2 && near('posie', 1.7)) {
      this.prompt = '[E] LET POSIE OUT';
      if (press) { this.pos = 3; this.sh = 0; c.posie.empty = true; c.posie.open = 1; V3.set(this.shP, c.posie.x, 0.1, c.posie.z); sfx('creak', c.posie.o); sfx('pickup'); Dialogue.say('MARIGOLD', 'Up. Lift me up, please. ...There. I can see everything from here. Don\'t let go of me.', DLG_FORCE); }
    } else if (this.hug === 2 && !this.pin && near('hugsley', 1.4)) {
      this.prompt = '[E] HOLD POSIE UP TO THE LOCK';
      if (press) { this.pin = { n: 0, t: 0, v: 0.9, miss: 0, w: 0.17, c: 0.62, cool: 0.35 }; sfx('click', c.hugsley.o); }
    } else if (this.pin) {
      if (!near('hugsley', 1.9)) { this.pin = null; return; }
      const P = this.pin, N = 19; let s = '';
      for (let i = 0; i < N; i++) { const u = i / (N - 1); s += Math.abs(u - this.pinU()) < 0.5 / (N - 1) + 1e-4 ? '|' : Math.abs(u - P.c) < P.w / 2 ? '=' : '-'; }
      this.prompt = '[E] SET PIN ' + (P.n + 1) + ' OF 3    ' + s;
      if (press && P.cool <= 0) {
        P.cool = 0.25;
        if (Math.abs(this.pinU() - P.c) < P.w / 2 + 0.03) {
          sfx('click', c.hugsley.o); sfx('lever', c.hugsley.o); P.n++; P.v += 0.22; P.w -= 0.025; P.c = [0.62, 0.34, 0.74][P.n] || 0.5; P.t = gameRng();
          if (P.n >= 3) this.unlock(); else Dialogue.say('MARIGOLD', ['That\'s one.', 'Two. Hold still, I\'m nearly there.'][P.n - 1], DLG_FORCE);
        } else { P.miss++; sfx('metalHit', c.hugsley.o); if (P.miss === 2) Dialogue.say('MARIGOLD', 'Slipped. Wait until I\'m over the gap.', DLG_FORCE); }
      }
    }
    Express.use(press);
  },
  pinU() { return 0.5 - 0.5 * Math.cos(this.pin.t * this.pin.v * Math.PI); },
  pinTick(dt) { this.pin.t += dt; this.pin.cool -= dt; },
  // Hugsley's door swings; he steps out and goes straight to Lovey
  unlock() {
    this.pin = null; this.hug = 3; this.t = 0; const c = Cages.c;
    sfx('lockerOpen', c.hugsley.o); sfx('creak', c.hugsley.o); c.hugsley.empty = true; c.hugsley.open = 0.6;
    this.put(this.hugP, c.hugsley.x, c.hugsley.z, 1.2);
    Dialogue.say('MARIGOLD', 'There! Oh, you great soft thing. Go on. Go and get her.', DLG_FORCE);
    this.go(this.hugP, [[-9.4, -361.9], [-11.0, -356.2], [-15.6, -356.4], [-16.75, -357.3]], 2.3);
    UI.setObjective('SUNNYSIDE HOME. Follow Hugsley.');
  },
  // his walk to her cage, and the bars
  hugWalk(dt) {
    const H = this.hugP, c = Cages.c.lovey;
    if (this.lov === 0 && !H.path) {
      this.lov = 1; this.t = 0; H.face = [c.x, c.z]; H.snarl = true; sfx('loveyGrowl', c.o);
      Dialogue.say('MARIGOLD', '(softly, close to your ear) Watch.', DLG_FORCE);
    }
    if (this.lov === 1) {
      // one arm, three heaves
      const t = this.t, p = Math.max(0, Math.sin(Math.min(t, 3.6) * Math.PI / 1.2)); H.grip = 1; H.lean = 0.1 + 0.16 * p; H.shake = p;
      this.bars = Math.min(1, (Math.floor(Math.min(t, 3.59) / 1.2) + smoothstep(0.1, 0.6, (t % 1.2) / 1.2)) / 3);
      for (const s of [0.35, 1.55, 2.75]) if (t - dt < s && t >= s) { sfx('metalCrush', c.o); sfx('creak', c.o); Particles.burst(V3.set(this.a, c.x + 0.8, 1.9, c.z + 0.7), 12, 'spark'); Player.addTrauma(0.3); }
      if (t > 3.9) {
        this.lov = 2; H.grip = null; H.lean = 0; H.shake = 0; H.snarl = false; c.empty = true; c.open = 1; this.t = 0; sfx('loveySnarl', c.o);
        this.put(this.lovP, c.x, c.z, -2.3); this.go(H, [[-13.4, -355.6]], 1.6);
        this.go(this.lovP, [[-16.7, -357.3], [-15.2, -356.1]], 1.5);
      }
    }
    if (this.lov === 2 && !this.lovP.path && this.t > 2.6 && !Dialogue.busy()) { this.hug = 4; this.lov = 3; this.st = 4; this.t = 0; this.farewell = 0; }
  },

  // ---------------------------------------------------------------- goodbye, and Oliver on the speakers
  goodbye(dt) {
    const m = Cages.c.morsel, H = this.hugP, V = this.lovP;
    if (!this.farewell) {
      this.farewell = 1; UI.setObjective('');
      H.face = V.face = [m.x, m.z];
      const cut = (e, l, f) => { Cine.cut(V3.set(this.a, e[0], e[1], e[2]), V3.set(this.b, l[0], l[1], l[2])); Cine.fov = f; };
      this.run([
        { fn() { this.put(H, -10.3, -356.2, 0); this.put(V, -13.7, -356.0, 0); H.face = V.face = [m.x, m.z]; H.headP = V.headP = 0.28; this.shSet = [-12.0, -355.3]; cut([-10.2, 1.05, -352.4], [-12.1, 2.3, -358.6], 58); }, wait: 2.6 },
        { say: [['MARIGOLD', 'You talked too much, Mr. Morsel. You talked every single day, and I told you so, every single day.']] },
        { fn() { cut([-12.6, 1.0, -357.7], [-12.0, 0.95, -355.3], 50); }, wait: 0.6 },
        { say: [['MARIGOLD', '(her voice going) I would give anything to hear you complain about the cold.']] },
        { fn() { cut([-12.5, 4.2, -360.3], [-12.0, 0.9, -355.4], 60); H.headP = V.headP = -0.3; }, wait: 2.4 },
        { fn() { Lights.blackout = 0; this.pa = 1; sfx('klaxon', V3.set(this.a, -15, 9, -366)); sfx('staticBurst', this.a); H.headP = V.headP = 0.3; H.snarl = true; cut([-14.6, 0.9, -353.2], [-13.6, 5.5, -365], 66); }, wait: 1.6 },
        { say: [['SPOOLWRIGHT', '(over the speakers, every voice at once) Did you open all the little doors? Good. I don\'t need them shut any more.'],
          ['SPOOLWRIGHT', '(over the speakers) I am in the Core, Posie. I have taken my hand off the rods. In a little while there will be no upstairs, and no downstairs. Only home. All of us, in one place, forever.']] },
        { fn() { cut([-13.1, 0.95, -357.1], [-11.95, 0.85, -355.3], 46); H.snarl = false; H.headP = V.headP = -0.2; }, wait: 0.5 },
        { say: [['MARIGOLD', 'He means it. If the Core goes, the whole factory comes down on top of us. We have to stop him there. You have three doses, Rich.'],
          ['MARIGOLD', 'The lift is too slow. But there\'s a train. They used to take the children up to see the big green light. Hugsley! The station!']] },
        { fn() { this.toDoor(false); } }
      ]);
    }
    // a little moonlight from the glass, and the lamp under his cage
    Lights.pulse(V3.set(this.v, -14.4, 3.4, -353.4), 0.75, 0.85, 1.0, 9, 2.6, 0.1, 0); Lights.pulse(V3.set(this.v, -11.4, 2.2, -358.4), 1.0, 0.72, 0.42, 7, 2.2, 0.1, 0);
    if (this.pa) Lights.threatLevel = Math.max(Lights.threatLevel || 0, 0.4);
  },
  // to the shutter in the east wall: Hugsley puts his hand under it and lifts
  toDoor(quiet) {
    this.st = 5; this.t = 0; this.pa = 1; this.shSet = null; this.farewell = 2;
    const H = this.hugP, V = this.lovP; H.face = V.face = null; H.headP = V.headP = 0; H.snarl = false;
    if (Cine.holding()) Cine.release(1.0);
    if (quiet) { this.put(H, 8.6, -370.6, -Math.PI / 2); this.put(V, 7.2, -367.6, -Math.PI / 2); H.lift = 1; this.door.locked = false; this.door.target = 1; this.objective(); return; }
    this.go(H, [[-5.0, -366.6], [2.0, -368.4], [8.7, -370.4]], 3.1); this.go(V, [[-9.0, -367.4], [-1.0, -369.8], [6.6, -366.9]], 2.9);
    this.objective(); Game.saveCheckpoint(CAGES.S);
    this.run([
      { until() { return !this.hugP.path; }, max: 14 },
      { fn() { H.face = [12, -369.4]; H.grip = 2; H.snarl = true; sfx('loveySnarl', V3.set(this.a, H.x, 2.5, H.z)); }, wait: 0.7 },
      { fn() { H.lean = 0.2; this.door.locked = false; this.door.target = 1; sfx('metalCrush', V3.set(this.a, 10, 1, -369.4)); sfx('doorStart', this.a); Player.addTrauma(0.2); }, wait: 2.4 },
      { fn() { H.grip = null; H.lean = 0; H.snarl = false; H.face = null; this.go(H, [[9.6, -370.2], [12.2, -370.4], [12.4, -368.6]], 2.4); this.go(V, [[9.4, -368.6], [11.8, -368.6], [12.2, -365.6]], 2.4); }, say: [['MARIGOLD', 'It\'s still here. Oh, it\'s still here. The Sunnyside Express.']] }
    ]);
  },
  // through the shutter: the platform
  atStation(quiet) {
    this.st = 6; this.t = 0; this.door.locked = false; this.door.target = 1; if (quiet) this.door.open = 1;
    this.objective();
    this.board = 0;
    if (quiet) { this.put(this.hugP, 12.2, -368.6, -2); this.put(this.lovP, 12.0, -365.8, -2); return; }
    UI.showAreaTitle('THE SUNNYSIDE EXPRESS'); Game.saveCheckpoint(CAGES.S);
  },

  // ---------------------------------------------------------------- the two big ones on foot
  go(p, pts, sp) { p.path = pts.map(q => q.slice()); p.sp = sp; },
  move(p, dt) {
    if (!p.path) {
      if (p.face) { const y = Math.atan2(-(p.face[0] - p.x), -(p.face[1] - p.z)); p.yaw += wrapAngle(y - p.yaw) * Math.min(1, dt * 5); }
      p.w = damp(p.w || 0, 0, 8, dt); return;
    }
    const to = p.path[0], dx = to[0] - p.x, dz = to[1] - p.z, d = Math.hypot(dx, dz), m = Math.min(d, p.sp * dt);
    p.w = damp(p.w || 0, 1, 8, dt);
    if (d > 0.001) { p.x += dx / d * m; p.z += dz / d * m; p.yaw += wrapAngle(Math.atan2(-dx, -dz) - p.yaw) * Math.min(1, dt * 6); }
    const f0 = Math.floor(p.ph); p.ph += m * 0.95; if (Math.floor(p.ph) !== f0) sfx('protoStep', V3.set(this.v, p.x, p.y || 0, p.z), 0.35);
    if (d - m < 0.05) { p.path.shift(); if (!p.path.length) p.path = null; }
  },
  // k: 'lv' or 'hg'. Standing free: a plush's rocking walk, the head on what it is looking at, the one arm hanging,
  // or on something (hand: a world point)
  drawBig(k, p, hand) {
    const R = RenderQueue, K = 0.86, T = Game.time, A = this.a, B = this.b, lv = k === 'lv', mat = lv ? MAT.furMagenta : MAT.clothTeal, tn = lv ? LOVEY_TINT : [1.22, 1.22, 1.18], w = p.w || 0, s = Math.sin(p.ph * Math.PI);
    let it = R.push(k + '_body', mat); if (!it) return;
    const y = (p.y || 0) + Math.abs(s) * 0.07 * w + (p.hop || 0), pitch = -0.05 - 0.05 * w - (p.lean || 0) + Math.sin(T * 0.9 + (lv ? 0 : 2)) * 0.01, roll = s * 0.075 * w + (p.shake ? Math.sin(T * 38) * 0.012 * p.shake : 0);
    M4.compose(it.model, p.x, y, p.z, p.yaw + s * 0.05 * w, pitch, roll, K, K, K); it.tint[0] = tn[0]; it.tint[1] = tn[1]; it.tint[2] = tn[2];
    const BM = it.model;
    V3.set(this.loc, 0, 2.94, 0); M4.transformPoint(A, BM, this.loc);
    // the head: at you, unless there is something else to look at
    const lk = p.look || Player.body.pos, hy = clamp(wrapAngle(Math.atan2(-(lk[0] - p.x), -(lk[2] - p.z)) - p.yaw), -0.85, 0.85); p.hy = damp(p.hy || 0, p.headP ? 0 : hy, 3, 1 / 60);
    const mesh = p.snarl && Sculpt.ready(k + '_head_snarl') ? k + '_head_snarl' : k + '_head';
    it = Sculpt.ready(mesh) ? R.push(mesh, mat) : null;
    if (it) { M4.compose(it.model, A[0], A[1], A[2], p.yaw + p.hy, pitch - 0.1 + (p.headP || 0) + (p.snarl ? Math.sin(T * 28) * 0.014 : 0), roll + Math.sin(T * 0.5 + (lv ? 0 : 1)) * 0.03, 1.5 * K, 1.5 * K, 1.5 * K); it.tint[0] = tn[0]; it.tint[1] = tn[1]; it.tint[2] = tn[2]; }
    // the one arm (hers the right, his the left): swinging as they walk, or stretched out to what it holds
    const sd = lv ? 1 : -1;
    V3.set(this.loc, 0.38 * sd, 2.74, 0); M4.transformPoint(A, BM, this.loc);
    if (hand) V3.sub(this.d, hand, A); else { V3.set(this.loc, (0.38 + 0.42) * sd, 1.15, -0.35 * w * s * sd - 0.12); M4.transformPoint(B, BM, this.loc); V3.sub(this.d, B, A); }
    const L = V3.len(this.d) || 1; V3.scale(this.d, this.d, 1 / L); V3.addScaled(B, A, this.d, -(hand ? clamp(L / 1.9, K * 0.8, K * 1.12) : K));
    for (const m of ['lv_arm', 'lv_hand']) {
      it = Sculpt.ready(m) ? R.push(m, m === 'lv_arm' ? mat : lv ? MAT.paint : MAT.furLight) : null; if (!it) continue;
      M4.segment(it.model, A, B, K);
      if (m === 'lv_arm') { it.tint[0] = tn[0]; it.tint[1] = tn[1]; it.tint[2] = tn[2]; } else if (lv) { it.tint[0] = 1.0; it.tint[1] = 0.95; it.tint[2] = 0.8; } else it.tint[0] = it.tint[1] = it.tint[2] = 1.15;
    }
  },

  // ---------------------------------------------------------------- Posie on your shoulder
  // she sits on your right shoulder, at the edge of what you see, looking where you look; she leans in and turns to
  // you when she talks. (shSet: a scene from outside puts her on the ground there, [x, z])
  drawPosie() {
    if (typeof Cast === 'undefined' || !Sculpt.ready('mg_body') || this.pos < 3) return;
    const D = Cast.doll, sp = V3.copy(this.f, D.pos), sy = D.yaw, hy = D.headYaw, hp = D.headPitch, bl = D.blink, c = Dialogue.current, talk = c && c.speaker === 'MARIGOLD' && Dialogue.chars < c.text.length;
    this.tk = damp(this.tk || 0, talk ? 1 : 0, 4, 1 / 60);
    let near = 0;
    if (this.shSet && Cine.holding()) {
      V3.set(D.pos, this.shSet[0], 0.0, this.shSet[1]); D.yaw = Math.atan2(-(Cages.c.morsel.x - D.pos[0]), -(Cages.c.morsel.z - D.pos[2])); D.headYaw = 0; D.headPitch = 0.3 * (this.pa ? 0.3 : 1); D.blink = this.blink;
    } else {
      if (Cine.on && Cine.w > 0.25) return;
      const e = Player.cam.eye, y = Player.yaw, cy = Math.cos(y), sn = Math.sin(y), k = this.tk, bob = Math.sin(Game.time * 1.7) * 0.004, dn = Math.min(0, Player.pitch) * 0.12;
      const rx = 0.86 - 0.1 * k, uy = -0.67 + 0.03 * k + bob + dn, fz = 0.78;
      V3.set(this.v, e[0] + cy * rx - sn * fz, e[1] + uy, e[2] - sn * rx - cy * fz);
      // (climbing up: from her cage to your shoulder)
      const s = smoothstep(0, 1, this.sh); V3.lerp(D.pos, this.shP, this.v, s); D.pos[1] += Math.sin(s * Math.PI) * 0.35;
      D.yaw = y + 0.75; D.headYaw = 0.55 + 0.75 * k + Math.sin(Game.time * 0.6) * 0.1; D.headPitch = 0.02 + 0.05 * k; D.blink = this.blink; near = s;
    }
    // (on your shoulder everything of hers is drawn in toward your eye: the same picture, but she never
    // pokes through a wall you are walking beside)
    const n0 = RenderQueue.count, e = Player.cam.eye, q = 1 - 0.5 * near;
    Cast.submitDoll();
    if (near > 0.01) for (let i = n0; i < RenderQueue.count; i++) { const m = RenderQueue.items[i].model; for (let j = 0; j < 12; j++) if (j % 4 !== 3) m[j] *= q; for (let j = 0; j < 3; j++) m[12 + j] = e[j] + (m[12 + j] - e[j]) * q; if (near > 0.9) RenderQueue.items[i].castShadow = false; }
    V3.copy(D.pos, sp); D.yaw = sy; D.headYaw = hy; D.headPitch = hp; D.blink = bl;
  },
  chatter(dt) {
    this.idle -= dt; if (this.idle > 0 || Dialogue.busy()) return;
    this.idle = 26 + gameRng() * 14; this.ci = (this.ci || 0) + 1;
    const h = this.hug === 0 && !Gear.hasKey('WINCH_HANDLE');
    const say = h ? ['The littlest boy in the third bed used to hide things. Spoons. Buttons. Winch handles.', 'The dormitory is on the west side. Mind the beds. They still creak.'] : ['It smells the same down here. Chalk and floor polish.', 'You\'re warm. I\'d forgotten people were warm.'];
    Dialogue.say('MARIGOLD', say[this.ci % 2]);
  },

  // ---------------------------------------------------------------- drawing
  submit(vis) {
    if (Game.stage !== CAGES.S && !(typeof Ending !== 'undefined' && Ending.active && Ending.active())) return;
    if (Game.stage === CAGES.S && Cages.st >= 5) {
      const H = this.hugP, V = this.lovP;
      if (this.hug >= 3 && !(this.ride && this.ride.gone)) { let hand = null; if (H.grip === 1) hand = V3.set(this.w, Cages.c.lovey.x + 0.72 + this.bars * 0.25, 2.2, Cages.c.lovey.z + 0.76); else if (H.grip === 2) hand = V3.set(this.w, 10.0, 0.25 + this.door.open * 2.6, H.z + 0.5); else if (H.grip === 3) hand = H.hand; this.drawBig('hg', H, hand); }
      if (this.lov >= 2 && !(this.ride && this.ride.gone)) this.drawBig('lv', V, V.grip === 3 ? V.hand : null);
      this.drawPosie();
    }
    if (vis[CAGES.S]) this.drawWinches();
    if (vis[ESC_SECTOR]) Express.draw();
  },
  drawWinches() {
    const R = RenderQueue;
    if (!this.winch || Game.stage !== CAGES.S) return;
    for (const w of this.winch) {
      const it = R.trs('cyl', MAT.steel, w.x - 0.45, 2.15, w.z, 0, 0, -Math.PI / 2, 0.24, 0.9, 0.24); if (it) it.tint[0] = it.tint[1] = it.tint[2] = 0.7;
      for (let i = 0; i < 6; i++) { const q = R.push('torus', MAT.steel, false); if (q) { ringMatrix(q.model, V3.set(this.a, w.x - 0.36 + i * 0.14, 2.15, w.z), V3.set(this.b, 1, 0, 0), 0.27); q.tint[0] = q.tint[1] = q.tint[2] = 0.95 + 0.15 * Math.sin(w.turn * 4 + i); } }
    }
  }
};
