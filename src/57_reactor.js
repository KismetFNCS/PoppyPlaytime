// =====================================================================================
// THE TRANSFER BAY (the Core Reactor, level 4): Harlan's body is giving out, and he needs yours to get a new one.
//   THE BAY: two rows of seven steel cradles stand either side of the core, facing it across the aisles. Thirteen
//     hold a spare of the body Harlan walks about in - a man's frame in a suit, a dead television for a head -
//     slumped in their neck yokes, a data cable plugged into the back of every set. One cradle in the east row
//     stands empty: the DONOR cradle. Between it and the body beside it (number six) is the TRANSFER CONSOLE: a
//     blue scanner on the left, a red one on the right, the TRANSFER lever under them, a status screen on top.
//   THE MEETING: he is waiting outside the lift. He strapped you to a gurney once, and Mr. Morsel has not forgotten
//     it. He offers a trade: help him into a new body and he tells you where Oliver took the others.
//   THE WALK: he shuffles after you (he will not take the stairs). At the bay he finds it dead: the BAY FEED
//     switch is up on the ring catwalk, on the far side of the core. Throw it and the cradles light amber.
//   THE TRANSFER: back at the console he chooses number six. Scan both hands; he steps back into the donor
//     cradle and the yoke closes on his neck; you pull the lever. The core surges, current crawls up the cables,
//     the old body bucks in its clamps, its screen goes to snow and then black - and number six lifts its head,
//     its screen stutters on, and it is him. The yoke opens; he steps down and looks at his hands.
//   AFTER: he tells you where the others are (Sunnyside Home, hung in cages under the dome) and leaves by the
//     control room for "an appointment with an old friend". His old body stays slumped in the donor cradle.
// The freight lift out waits on it (it will not run until he has his new body), unless his model never loaded.
// Checkpoints remember how far it got (Game.checkpoint.flags.reactor: 1 met him, 2 the bay fed, 3 done).
// =====================================================================================
const REACTOR = {
  S: 4,
  rows: [-27.0, -5.0],                                  // the west row faces east, the east row faces west
  zs: [-281.4, -284.6, -287.8, -291.0, -294.2, -297.4, -300.6],
  chosen: 9, donor: 10,                                 // cradle index: row * 7 + slot (east row, slots 2 and 3)
  console: [-4.95, -289.4],                             // the transfer console's face (it faces west, into the aisle)
  feed: [-16, 6.85, -297.72],                           // the BAY FEED switch on the ring's south side, facing the core
  meet: [-16, -271.4],                                  // where Harlan waits for the lift
  wait: [-7.6, -289.4],                                 // where he waits at the console
  door: [[-29.6, -265.9], [-34.0, -265.9]],            // out through the control room door
  // the serial on each cradle (west row, then east): number six is the one he wants; five is the body he is in,
  // and the gaps are bodies somebody already used up
  nums: ['10', '11', '12', '13', '14', '15', '16', '03', '04', '06', '', '07', '08', '09']
};

const Reactor = {
  st: 0, fed: false, cr: [], said: {}, q: null, qi: 0, q0: false, qt: 0, ct: -1, cut: 0, hTo: null, hFace: 0, hSp: 1.25,
  yoke: null, unplug: null, lamp: null, lights: [], feedLever: null, lever: null, scan: [], cols: [], tags: [],
  N: null, D: null, deadMat: null, snowMats: [], poseKey: [], nP: null, dP: null, bob: 0,
  tmp: V3.create(), tmp2: V3.create(), t3: V3.create(), m: M4.create(), X: V3.create(), Y: V3.create(0, 1, 0), K: V3.create(),

  // ---------------------------------------------------------------- build (Layouts.L4 calls this)
  build(L, S) {
    const R = REACTOR;
    this.cr = [];
    for (let row = 0; row < 2; row++) for (let k = 0; k < 7; k++) {
      const f = row ? -1 : 1;
      this.cr.push({ i: row * 7 + k, x: R.rows[row], z: R.zs[k], f, yaw: -f * Math.PI / 2, v: (k * 5 + row * 3) % 3, empty: row * 7 + k === R.donor });
    }
    this.yoke = new Float32Array(14); this.unplug = new Float32Array(14); this.lamp = new Uint8Array(14);
    const box = (c, x0, y0, z0, x1, y1, z1, mat, solid) => {
      const a = this.at(c, x0, y0, z0, this.tmp), b = this.at(c, x1, y1, z1, this.tmp2);
      const ax = Math.min(a[0], b[0]), bx = Math.max(a[0], b[0]), az = Math.min(a[2], b[2]), bz = Math.max(a[2], b[2]);
      if (solid) L.solid(S, ax, y0, az, bx, y1, bz, mat, SURFACE.METAL); else L.geom(S, ax, y0, az, bx, y1, bz, mat);
    };
    for (const c of this.cr) {
      // the base (a hazard lip along its front, two rubber foot plates), the back plate and its pad, the two
      // uprights, the header over the head
      box(c, -0.62, 0, -0.5, 0.62, 0.12, 0.5, MAT.steel, true);
      box(c, -0.62, 0.02, -0.52, 0.62, 0.1, -0.5, MAT.hazard);
      for (const s of [-1, 1]) box(c, s * 0.08, 0.12, -0.16, s * 0.3, 0.135, 0.14, MAT.rubber);
      box(c, -0.5, 0.12, 0.42, 0.5, 2.45, 0.5, MAT.steel, true);
      box(c, -0.36, 0.5, 0.405, 0.36, 2.2, 0.42, MAT.rubber);
      for (const s of [-1, 1]) box(c, s * 0.54, 0, 0.28, s * 0.64, 2.75, 0.5, MAT.steel, true);
      box(c, -0.68, 2.62, -0.22, 0.68, 2.8, 0.55, MAT.steel);
      box(c, -0.68, 2.63, -0.24, 0.68, 2.79, -0.22, c.empty ? MAT.rustIron : MAT.toyMint);
      // the wrist guides: an open steel U from the back plate round each hanging hand (open at the front, so a
      // body walks out of them), and the cable down the back into the floor and along to the row's trunk
      for (const s of [-1, 1]) {
        box(c, s * 0.25, 0.8, -0.08, s * 0.27, 0.86, 0.42, MAT.steel);
        box(c, s * 0.41, 0.8, -0.08, s * 0.43, 0.86, 0.42, MAT.steel);
      }
      const p = this.at(c, 0.3, 0, 0.6, this.tmp);
      L.pipeY(S, p[0], p[2], 0.05, 2.7, 0.045, MAT.cable);
      const q = this.at(c, 0.3, 0, 0.85, this.tmp2);
      L.pipeX(S, Math.min(p[0], q[0]), Math.max(p[0], q[0]), 0.05, p[2], 0.045, MAT.cable);
      // (the body's own collider: the donor cradle's only switches on once somebody is standing in it)
      const a = this.at(c, -0.3, 0, -0.3, this.tmp), b = this.at(c, 0.3, 0, 0.36, this.tmp2);
      c.col = Physics.addBox(Math.min(a[0], b[0]), 0.12, Math.min(a[2], b[2]), Math.max(a[0], b[0]), 2.1, Math.max(a[2], b[2]), LAYER.WORLD_STATIC, SURFACE.METAL, -1, false, S);
      c.col.enabled = !c.empty;
    }
    // each row's trunk behind the cradles, two fat cables from it across the aisle into the core's plinth, and a
    // tray along the headers carrying the data lines
    for (let row = 0; row < 2; row++) {
      const x = R.rows[row], f = row ? -1 : 1, tx = x - f * 0.85;
      L.pipeZ(S, -302.4, -279.6, 0.08, tx, 0.09, MAT.cable);
      for (const dz of [-0.22, 0.22]) { const px = row ? -10.0 : -22.0; L.pipeX(S, Math.min(tx, px), Math.max(tx, px), 0.08, -289.4 + dz, 0.11, MAT.cable); }
      L.geom(S, x - 0.3, 2.8, -301.4, x + 0.1, 2.84, -280.6, MAT.grating);
      L.pipeZ(S, -301.4, -280.6, 2.92, x - 0.1, 0.07, MAT.cable);
      L.pipeZ(S, -301.4, -280.6, 2.9, x + 0.02, 0.05, MAT.cable);
    }
    // the bay lights: one hung under the header of the second and sixth cradle of each row (dark until the feed)
    this.lights = [];
    for (const i of [1, 5, 8, 12]) { const c = this.cr[i], p = this.at(c, 0, 2.5, -0.12, this.tmp); this.lights.push(L.light(S, p[0], p[1], p[2], [1.0, 0.62, 0.32], 0, 7, 0, 'cage', 0.3)); }
    // THE TRANSFER CONSOLE: a tall steel cabinet between cradles 9 and 10, its mint face to the aisle
    const cx = R.console[0], cz = R.console[1];
    L.solid(S, cx, 0, cz - 0.75, cx + 0.7, 2.45, cz + 0.75, MAT.steel, SURFACE.METAL);
    L.geom(S, cx - 0.02, 0.22, cz - 0.7, cx, 2.4, cz + 0.7, MAT.toyMint);
    L.geom(S, cx - 0.02, 0, cz - 0.75, cx, 0.2, cz + 0.75, MAT.hazard);
    L.geom(S, cx - 0.15, 2.45, cz - 0.8, cx + 0.8, 2.55, cz + 0.8, MAT.steel);
    L.pipeY(S, cx + 0.35, cz, 2.55, 2.92, 0.07, MAT.cable);
    // blue on the left as you face it (south), red on the right (north); the lever under them
    this.scan = [
      L.receptacle(S, cx, 1.38, cz - 0.32, -1, 0, false, [], 'RX_SCAN_B', 'TRANSFER - LEFT HAND'),
      L.receptacle(S, cx, 1.38, cz + 0.32, -1, 0, false, [], 'RX_SCAN_R', 'TRANSFER - RIGHT HAND')
    ];
    this.scan[0].scanCol = 'blue'; this.scan[1].scanCol = 'red';
    this.scan[0].okGlow = this.scan[1].okGlow = 0.3;
    for (const r of this.scan) {
      r.gate = () => this.fed;
      r.gateHint = () => { GrabPack.showHint('NO POWER - the transfer bay is dead. The BAY FEED switch is up on the ring catwalk, the far side of the core.'); };
    }
    this.lever = L.lever(S, cx, 0.62, cz, -1, 0, 'RX_TRANSFER');
    this.lever.stuck = () => this.st !== 7;
    this.lever.capHint = () => {
      if (!this.fed) GrabPack.showHint('IT WON\'T MOVE - the bay has no power. Throw the BAY FEED switch on the ring.');
      else if (!this.scanned()) GrabPack.showHint('LOCKED - the console wants both hands first: BLUE on the left scanner, RED on the right.');
      else GrabPack.showHint('LOCKED - nobody is in the donor cradle yet.');
    };
    // THE BAY FEED: a steel panel on the ring's south side, the switch on its face, a cable down to the floor
    const F = R.feed;
    L.solid(S, F[0] - 0.75, 6, F[2] - 0.28, F[0] + 0.75, 8.0, F[2], MAT.steel, SURFACE.METAL);
    L.geom(S, F[0] - 0.7, 6.2, F[2], F[0] + 0.7, 7.95, F[2] + 0.02, MAT.toyMint);
    L.geom(S, F[0] - 0.75, 6.0, F[2], F[0] + 0.75, 6.16, F[2] + 0.02, MAT.hazard);
    L.pipeY(S, F[0] + 0.9, F[2] - 0.5, 0, 8.0, 0.05, MAT.cable);
    this.feedLever = L.lever(S, F[0], F[1], F[2], 0, 1, 'RX_FEED');
  },

  // a point in cradle c's own frame (x across to the body's right, y up, z back behind the body), in the world
  at(c, mx, my, mz, o) { return V3.set(o, c.x - c.f * mz, my, c.z + c.f * mx); },

  // ---------------------------------------------------------------- state
  reset() {
    this.st = 0; this.fed = false; this.said = {}; this.q = null; this.ct = -1; this.cut = 0; this.hTo = null; this.nP = null; this.dP = null; this.nW = 0; this.seatT = undefined; this.dPosed = null; this.gaveNeg = false;
    if (this.yoke) { this.yoke.fill(0); this.unplug.fill(0); }
    for (const c of this.cr) c.col.enabled = !c.empty;
    this.power(0);
  },
  // back from a checkpoint (after Models.reset): set the bay to where the checkpoint left it
  restore() {
    this.reset();
    if (Game.stage !== REACTOR.S) return;
    const v = (Game.checkpoint.flags && Game.checkpoint.flags.reactor) | 0;
    if (v >= 3) { this.finish(true); return; }
    if (v >= 2) { this.fed = true; this.power(1); }
    if (v >= 1) { this.st = 2; this.objective(); }
  },
  // what the checkpoint keeps
  flag() { return this.st >= 9 ? 3 : this.fed ? 2 : this.st >= 2 ? 1 : 0; },
  harlan() { return typeof Models !== 'undefined' && Models.creatures ? Models.creatures.find(c => c.name === 'wanderer') : null; },
  ready() { return typeof Models !== 'undefined' && !!Models.get('wanderer'); },
  scanned() { return this.scan.length === 2 && this.scan[0].powered && this.scan[1].powered; },
  // the freight lift out will not run until he has his new body (unless his model never loaded)
  blocks() { return Game.stage === REACTOR.S && this.ready() && this.st < 9; },
  holding() { return this.st === 8; },
  // he rides down to the Core in Starby, on your wrist (HarlanHost): there is no body to walk with
  host() { return true; },
  say(id, who, line) { if (this.said[id]) return false; this.said[id] = true; Dialogue.say(who, line); return true; },
  objective() {
    const s = this.st;
    UI.setObjective(s <= 2 ? 'THE CORE REACTOR. Harlan needs a new body. Take him to the TRANSFER BAY - the rows of cradles either side of the core.'
      : s === 3 ? 'THE TRANSFER BAY. It has no power. Throw the BAY FEED switch on the ring catwalk (6 m up, on the far side of the core).'
      : s === 4 ? 'THE TRANSFER BAY. The bay has power. Go back down to Harlan at the TRANSFER CONSOLE in the east row.'
      : s <= 6 ? 'THE TRANSFER CONSOLE. Scan your BLUE hand on the left scanner and your RED hand on the right one.'
      : s === 7 ? 'THE TRANSFER CONSOLE. Harlan is waiting in STARBY on your wrist. Pull the TRANSFER lever.'
      : OBJECTIVES[4]);
  },
  // the bay's lights and lamps: 0 dead, 1 fed
  power(on) {
    for (const l of this.lights) { l.base = on ? 2.2 : 0; l.flicker = 0; l.color[0] = 1.0; l.color[1] = 0.62; l.color[2] = 0.32; }
  },
  // Harlan's body becomes a puppet of this scene, in this level
  wake(C) { C.puppet = (c, dt) => this.puppet(c, dt); C.gone = 0; C.sector = REACTOR.S; C.mode = 'PUPPET'; C.lunge = 0; C.head = 0; C.twitch = 0; C.speed = 0; C.ph = C.ph || 0; C.pos[1] = 0; },

  // ---------------------------------------------------------------- [E]-free: levers and scanners
  action(id) {
    if (id === 'RX_FEED') {
      if (!this.fed) {
        this.fed = true; this.power(1);
        const F = REACTOR.feed; V3.set(this.tmp, F[0], F[1], F[2]);
        sfx('power', this.tmp); sfx('relay', this.tmp); Game.pulseLightsNear(-16, 6, -291, 1.6); Player.addTrauma(0.15);
        for (const l of this.lights) sfx('click', l.pos);
        Dialogue.say('THIMBLE', 'Whoa - all the little cradle lights just went orange down there, bud.');
        if (this.st >= 2 && this.st <= 3) { Dialogue.say('HARLAN', '(his voice carrying up from the floor, thin over the hum) There. Hear it? Come back down. Let\'s choose.'); this.st = 4; }
        this.objective();
        if (this.st >= 2) Game.saveCheckpoint(REACTOR.S);
      }
      return true;
    }
    if (id === 'RX_SCAN_B' || id === 'RX_SCAN_R') {
      sfx('relay', this.scan[id === 'RX_SCAN_B' ? 0 : 1].pos);
      if (this.scanned() && this.st === 5) this.toDonor();
      else if (!this.scanned()) GrabPack.showHint(id === 'RX_SCAN_B' ? 'LEFT HAND VERIFIED. Now the RED scanner, with your right hand.' : 'RIGHT HAND VERIFIED. Now the BLUE scanner, with your left hand.');
      return true;
    }
    if (id === 'RX_TRANSFER') { if (this.st === 7) this.transfer(); return true; }
    return false;
  },

  // ---------------------------------------------------------------- the script
  run(steps) { this.q = steps; this.qi = 0; this.q0 = false; this.qt = 0; },
  tickQ(dt) {
    const s = this.q && this.q[this.qi];
    if (!s) { this.q = null; return; }
    if (!this.q0) { this.q0 = true; this.qt = 0; if (s.fn) s.fn.call(this); if (s.say) for (const [w, l] of s.say) Dialogue.say(w, l); }
    this.qt += dt;
    const done = !(s.say && Dialogue.busy()) && !(s.wait && this.qt < s.wait) && !(s.until && !s.until.call(this));
    if (done || this.qt > (s.max || 60)) { this.qi++; this.q0 = false; }
  },
  // walk him to (x, z) and face yaw f there
  go(x, z, f, sp) { if (this.host() && this.st < 9) { this.hTo = null; this.hAt = true; return; } this.hTo = [x, z]; this.hFace = f; this.hSp = sp || 1.25; this.hAt = false; },
  arrived() { return !this.hTo || this.hAt; },

  meet() {
    this.st = 1;
    if (this.host()) {
      this.run([
        { say: [['HARLAN', '(from Starby, the little screen crowded with his face) The Core. Forty years, and it still hums the same note.'],
                ['THIMBLE', 'You\'ve been awful quiet all the way down, Harlan.'],
                ['HARLAN', 'I\'ve been listening. Round the core is the transfer bay. Fourteen cradles of spare bodies. The company never trusted one body to outlive a man.'],
                ['HARLAN', 'The cradles only open for living hands. Yours will do. Help me into one, and I\'ll tell you where he took the others. The doll. The big ones, pink and blue.'],
                ['THIMBLE', '(quietly) ...He\'s got Posie?'],
                ['HARLAN', 'Walk, Mr. Loveitz. The bay is either side of the core.']] },
        { fn() { this.st = 2; this.objective(); Game.saveCheckpoint(REACTOR.S); } }
      ]);
      return;
    }
    this.run([
      { say: [['HARLAN', '(the television on his shoulders crackles awake) Mr. Loveitz. Keep your hands where they are. I\'m not here to put you back on a gurney.'],
              ['THIMBLE', 'HARLAN! Bud, get behind something! He strapped you to a table and asked you questions with a scalpel!'],
              ['HARLAN', 'I did. And I would again, if I had the time. I don\'t. Look at me.']] },
      { fn() { const C = this.harlan(); if (C) C.twitch = 1.2; sfx('wandererStatic', C ? C.pos : null); }, wait: 1.2 },
      { say: [['HARLAN', 'This body was built to last a year. It has lasted thirty. The joints grind, the signal slips, and when it slips for good, Oliver will be standing over it. He has been very patient with me.'],
              ['THIMBLE', 'Good! Let it slip!'],
              ['HARLAN', '(ignoring him) Round the core is the transfer bay. Fourteen cradles of spares. The company never trusted one body to outlive a man.'],
              ['HARLAN', 'But the cradles only open for living hands, and mine stopped reading a long time ago. Yours will do.'],
              ['HARLAN', 'Help me into a new one, and I\'ll tell you where he took the others. The doll. The big ones, pink and blue. I watched him carry them up into the dark.'],
              ['THIMBLE', '(quietly) ...He\'s got Posie?'],
              ['HARLAN', 'Walk with me. Slowly. This body doesn\'t like stairs.']] },
      { fn() { this.st = 2; this.objective(); Game.saveCheckpoint(REACTOR.S); } }
    ]);
  },
  // at the bay with no power: he says so and waits at the console
  dead() {
    this.st = 3;
    this.go(REACTOR.wait[0], REACTOR.wait[1], -Math.PI / 2, 1.2);
    this.run([
      { say: [['HARLAN', '(he stops at the console and lays a hand on it) Cold. Of course it\'s cold. Nobody has fed the bay since the night they all left.'],
              ['HARLAN', 'The feed switch is up on the ring, on the far side of the core, facing it. A big lever. You can\'t miss it.'],
              ['HARLAN', this.host() ? 'Go on up. I\'ll ride along. I always do, now.' : 'I\'ll wait here. The stairs and I stopped speaking years ago.']] },
      { fn() { this.objective(); } }
    ]);
    this.objective();
  },
  // back at the console with the bay lit: he chooses number six
  choose() {
    this.st = 5; this.objective();
    const c = this.cr[REACTOR.chosen], f = this.at(c, 0, 0, -1.0, this.tmp);
    this.go(f[0], f[2], c.yaw + Math.PI, 1.1);
    this.run([
      { until() { return this.arrived(); }, max: 14 },
      { wait: 0.8 },
      { say: [['HARLAN', this.host() ? '(Starby\'s lamp swings to a cradle in the east row) That one. Number six. It was meant to be mine the first time, before they gave me five instead.' : '(he looks it up and down for a long moment) This one. Number six. It was meant to be mine the first time, before they gave me five instead.']] },
      { fn() { const C = this.harlan(); if (C) this.go(REACTOR.wait[0] - 0.4, REACTOR.wait[1] + 0.9, this.yawTo(C.pos, Player.body.pos), 1.0); } },
      { say: [['HARLAN', 'The console wants a technician. Blue print on the left, red on the right. Both hands.']] },
      { fn() { if (this.scanned()) this.toDonor(); } }
    ]);
  },
  // both hands read: he steps back into the donor cradle and the yoke closes on him
  toDonor() {
    if (this.st >= 6) return;
    this.st = 6; this.objective();
    const c = this.cr[REACTOR.donor], f = this.at(c, 0, 0, -0.95, this.tmp);
    V3.set(this.t3, REACTOR.console[0] - 0.05, 2.12, REACTOR.console[1]);
    sfx('checkpoint', this.t3);
    if (this.host()) {
      this.run([
        { say: [['HARLAN', '(a long breath of static) Good. Now hold still. The console will find me on your wrist and pull me down the wire into number six.'],
                ['HARLAN', 'Pull the lever, and don\'t wait for me to look ready. I won\'t.'],
                ['THIMBLE', '(under his breath) Bud... we could just leave him in Starby.'],
                ['HARLAN', 'You could. And you would never find them.']] },
        { fn() { this.st = 7; this.objective(); } }
      ]);
      return;
    }
    this.run([
      { say: [['HARLAN', '(a long breath of static) Good. Now I step in... and you pull the lever. Don\'t wait for me to look ready. I won\'t.']] },
      { fn() { this.go(f[0], f[2], c.yaw, 1.0); }, until() { return this.arrived(); }, max: 14 },
      { wait: 0.8 },
      { fn() { this.seatT = 0; }, until() { return this.seatT >= 1.6; }, max: 5 },
      { say: [['THIMBLE', '(under his breath) Bud... we could just leave him in there.'],
              ['HARLAN', 'You could. And you would never find them.']] },
      { fn() { this.st = 7; this.objective(); } }
    ]);
  },
  // the lever: the transfer itself (a timed scene; see update)
  transfer() {
    this.st = 8; this.ct = 0; this.cut = 0; this.q = null;
    Dialogue.clear();
    UI.setObjective('');
    this.N = Models.instance('wanderer', 4); this.D = Models.instance('wanderer', 5);
    sfx('lever', this.lever.pos); sfx('overload', this.lever.pos);
  },
  // the end of it (and the state a checkpoint past it comes back to)
  finish(quiet) {
    this.st = 9; this.ct = -1;
    const C = this.harlan(), Rc = this.cr[REACTOR.chosen], Dc = this.cr[REACTOR.donor];
    this.yoke[REACTOR.donor] = this.host() ? 0 : 1; this.yoke[REACTOR.chosen] = 0; this.unplug[REACTOR.chosen] = 1;
    Rc.col.enabled = false; Dc.col.enabled = !this.host();
    if (quiet) this.gaveNeg = true;
    this.fed = true; this.power(1);
    for (const r of this.scan) r.powered = true;
    for (const l of [this.feedLever, this.lever]) { l.pulled = true; l.wrench = 1; l.angle = LEVER_DOWN; }
    if (quiet) { this.st = 10; if (C) { C.puppet = null; C.gone = 1; C.hold = true; } UI.setObjective(OBJECTIVES[4]); return; }
    if (C) { this.wake(C); const p = this.nP || this.at(Rc, 0, 0, -1.0, this.tmp); V3.set(C.pos, p[0], 0, p[2]); C.yaw = Rc.yaw; C.speed = 0; C.head = 0; }
    this.hTo = null;
    if (Cine.holding()) Cine.release(1.0);
    UI.setObjective(OBJECTIVES[4]);
    Game.saveCheckpoint(REACTOR.S);
    this.run([
      { wait: 0.6 },
      { say: [['HARLAN', '(he lifts his new hands and turns them over, one finger at a time) Thirty years in a box on a stick, and a while on your wrist. I won\'t miss either.'],
              ['HARLAN', 'I promised to make it worth your while. Hold out the blue hand.']] },
      { fn() { if (typeof HarlanHost !== 'undefined') HarlanHost.giveNegation(); }, wait: 2.2 },
      { say: [['HARLAN', 'The negation formula. The bay kept a reserve, for the day one of us went wrong. It strips the compound out of anything it touches, and Oliver is made of almost nothing else.'],
              ['THIMBLE', 'Bud... your hand\'s glowing green.'],
              ['HARLAN', 'Three doses. Don\'t waste them on anything smaller than him.']] },
      { say: [['HARLAN', 'Sunnyside Home. The children\'s wing, at the very top of the factory, under the glass. He has hung them in cages from the dome. Like birds. Your little doll too.'],
              ['THIMBLE', 'Then that\'s where we\'re going. Come on, bud.'],
              ['HARLAN', 'You go on. I have an appointment with an old friend first. I know a quicker way up. I\'ll see you at the top.']] },
      { fn() { const C2 = this.harlan(); if (C2) this.go(REACTOR.door[0][0], REACTOR.door[0][1], Math.PI / 2, 1.4); }, wait: 1.6 },
      { say: [['HARLAN', '(stopping, half turned back to you) Thank you, Mr. Loveitz. It doesn\'t make me a good man. But I do mean it.']] },
      { fn() { this.go(REACTOR.door[0][0], REACTOR.door[0][1], Math.PI / 2, 1.5); }, until() { return this.arrived(); }, max: 40 },
      { fn() { this.go(REACTOR.door[1][0], REACTOR.door[1][1], Math.PI / 2, 1.3); }, until() { return this.arrived(); }, max: 12 },
      { fn() { const C2 = this.harlan(); if (C2) { C2.puppet = null; C2.gone = 1; } this.st = 10; } }
    ]);
  },
  // ADMIN > SCENES: straight to a point in the scene (call after Game.startAtStage(4)). 'bay': the bay fed and
  // Harlan at the console waiting for you; 'transfer': him in the donor cradle and the lever pulled; 'after':
  // his new body stepping down, the lines after it
  jump(k) {
    const C = this.harlan(), R = REACTOR;
    if (!C || !this.ready() || Game.stage !== R.S) return false;
    Dialogue.clear(); this.q = null; this.said = { core: 1, rows: 1, climb: 1 };
    this.wake(C); if (this.host()) C.gone = 1; this.fed = true; this.power(1); this.feedLever.pulled = true; this.feedLever.angle = LEVER_DOWN;
    if (k === 'bay') {
      this.st = 4; V3.set(C.pos, R.wait[0], 0, R.wait[1]); C.yaw = -Math.PI / 2;
      __adminPose(-9.6, R.console[1], -Math.PI / 2);
    } else {
      for (const r of this.scan) r.powered = true;
      const c = this.cr[R.donor]; this.at(c, 0, 0.12, 0, C.pos); C.yaw = c.yaw;
      this.yoke[R.donor] = this.host() ? 0 : 1; this.seatT = 1.6; this.hTo = null; this.hAt = true; c.col.enabled = !this.host();
      __adminPose(-8.2, R.console[1] + 0.3, -Math.PI / 2);
      this.st = 7;
      if (k === 'transfer') this.transfer();
      else { this.transfer(); this.ct = 14.3; this.nP = this.at(this.cr[R.chosen], 0, 0, -1.0, V3.create()); C.gone = 1; this.finish(false); }
    }
    this.objective();
    return true;
  },
  skip() {
    if (this.st !== 8) return;
    Dialogue.clear();
    this.finish(false);
    Dialogue.clear();
  },
  yawTo(a, b) { return Math.atan2(-(b[0] - a[0]), -(b[2] - a[2])); },

  // ---------------------------------------------------------------- every frame
  update(dt) {
    if (Game.stage !== REACTOR.S || !this.cr.length) return;
    const b = Player.body.pos, R = REACTOR;
    if (this.st === 0) {
      // arrived (the lift has stopped and let you out): he is waiting outside it
      if (!this.ready() || Chapter.riding()) return;
      if (this.host()) this.st = 0.5;
      else { const C = this.harlan(); if (!C) return; this.wake(C); V3.set(C.pos, R.meet[0], 0, R.meet[1]); C.yaw = Math.PI; this.st = 0.5; }
    }
    const C = this.harlan();
    if (this.st === 0.5 && Math.hypot(b[0] - R.meet[0], b[2] - R.meet[1]) < 8 && !Chapter.riding()) this.meet();
    if (this.q) this.tickQ(dt);
    if (this.st === 2 && (C || this.host())) {
      // at the bay (you and him both)
      const dc = Math.hypot(b[0] - R.console[0], b[2] - R.console[1]), dh = this.host() ? dc : Math.hypot(C.pos[0] - R.console[0], C.pos[2] - R.console[1]);
      if (dc < 7 && dh < 12 && !Dialogue.busy()) { if (this.fed) this.st = 4; else this.dead(); }
      // a word or two on the way
      if (!this.q && !Dialogue.busy()) {
        if (Math.hypot(b[0] + 16, b[2] + 291) < 10.5 && (this.host() || V3.dist(C.pos, b) < 7)) this.say('core', 'HARLAN', 'Listen to it. Forty years and it still hums the same note. I used to sleep to that sound.');
        else if (Math.abs(Math.abs(b[0] + 16) - 11) < 3.5 && b[2] < -280 && b[2] > -302) this.say('rows', 'HARLAN', 'Don\'t mind them. They\'re not anyone. Not yet.');
        else if (b[1] > 3 && !this.fed) this.say('climb', 'HARLAN', this.host() ? 'Mind the rail on the third flight. It was never bolted.' : '(calling up after you) I\'ll wait at the bottom. Mind the rail on the third flight, it was never bolted.');
      }
    }
    if (this.st === 4 && !this.q && b[1] < 1 && Math.hypot(b[0] - R.console[0], b[2] - R.console[1]) < 6.5 && !Dialogue.busy()) this.choose();
    if (this.st === 8) this.scene(dt);
    // the donor yoke closing on him as he steps in
    if (this.seatT !== undefined && this.seatT < 1.6 && this.st === 6) {
      const s0 = this.seatT; this.seatT += dt;
      const c = this.cr[R.donor];
      if (s0 < 1.0 && this.seatT >= 1.0) { this.at(c, 0, 1.6, 0, this.tmp); sfx('clamp', this.tmp); sfx('piston', this.tmp); c.col.enabled = true; }
      if (this.seatT > 1.0) this.yoke[R.donor] = Math.min(1, (this.seatT - 1.0) / 0.25);
    }
    // the bay's status lamps
    for (const c of this.cr) this.lamp[c.i] = c.empty ? (this.st >= 6 ? 3 : 0) : this.st >= 9 && c.i === R.chosen ? 2 : this.fed ? 1 : 4;
  },

  // his body this level: where the scene wants him
  puppet(C, dt) {
    const b = Player.body.pos, R = REACTOR;
    C.sector = R.S; C.twitch = Math.max(0, (C.twitch || 0) - dt);
    C.sndT = (C.sndT || 0) - dt;
    if (C.sndT <= 0) { C.sndT = 3.5 + gameRng() * 4; sfx('wandererStatic', V3.set(this.t3, C.pos[0], 1.9, C.pos[2])); if (this.st < 8 && gameRng() < 0.5) C.twitch = 0.35; }
    let face = null, sp = 0;
    const toP = this.yawTo(C.pos, b), dP = Math.hypot(b[0] - C.pos[0], b[2] - C.pos[2]);
    if (this.st === 6 && this.seatT !== undefined && this.hAt) {
      // stepping back into the donor cradle: up onto the base, against the back plate
      const c = this.cr[R.donor], k = Math.min(1, this.seatT / 1.0), e = k * k * (3 - 2 * k);
      const a = this.at(c, 0, 0, -0.95, this.tmp), z = this.at(c, 0, 0, 0, this.tmp2);
      C.pos[0] = a[0] + (z[0] - a[0]) * e; C.pos[2] = a[2] + (z[2] - a[2]) * e; C.pos[1] = 0.12 * Math.min(1, k * 2.5);
      face = c.yaw; sp = k < 1 ? 0.5 : 0;
      C.speed = damp(C.speed, sp, 6, dt);
    } else if (this.st === 7 || (this.st === 8 && this.ct < 3.4)) {
      // in the cradle, the yoke on his neck
      const c = this.cr[R.donor]; this.at(c, 0, 0.12, 0, C.pos); face = c.yaw; C.speed = damp(C.speed, 0, 6, dt);
    } else if (this.hTo) {
      if (!this.hAt && Models.walk(C, this.hTo[0], this.hTo[1], this.hSp, dt) < 0.25) this.hAt = true;
      if (this.hAt) { face = this.hFace; C.speed = damp(C.speed, 0, 6, dt); }
    } else if (this.st === 0.5 || this.st === 1) {
      face = toP; C.speed = damp(C.speed, 0, 6, dt);
    } else if (this.st === 2) {
      // following you: a few steps behind, faster if you leave him behind; he won't climb
      if (b[1] > 1.3 || dP < 3.2 || dP > 45) { face = toP; C.speed = damp(C.speed, 0, 6, dt); }
      else { const k = 2.6 / dP; Models.walk(C, b[0] - (b[0] - C.pos[0]) * k, b[2] - (b[2] - C.pos[2]) * k, dP > 9 ? 1.75 : 1.25, dt); }
    } else { face = toP; C.speed = damp(C.speed, 0, 6, dt); }
    if (face !== null) C.yaw += wrapAngle(face - C.yaw) * Math.min(1, dt * 4);
    const dph = dt * C.speed * 2.6;
    C.ph = (C.ph || 0) + dph;
    if (Math.sin(C.ph) * Math.sin(C.ph - dph) < 0) sfx('wandererShuffle', C.pos);
    // he turns his screen to you when you're close (not while he's clamped in)
    const look = this.st < 7 && dP < 7 ? Math.max(-1.0, Math.min(1.0, wrapAngle(toP - C.yaw))) : 0;
    C.head = damp(C.head || 0, look, 3, dt);
    C.lunge = damp(C.lunge || 0, this.st === 8 ? 0.4 + 0.4 * Math.sin(Game.time * 23) : 0, 8, dt);
    if (this.st === 8) C.twitch = 1;
    // you can't walk through him
    if (C.gone <= 0 && dP < 0.55 && dP > 0.001 && Math.abs(b[1] - C.pos[1]) < 1.5) { const k = (0.55 - dP) / dP; b[0] += (b[0] - C.pos[0]) * k; b[2] += (b[2] - C.pos[2]) * k; }
  },

  // ---------------------------------------------------------------- the transfer (ct: seconds since the lever)
  scene(dt) {
    const t0 = this.ct, t = (this.ct += dt), R = REACTOR, C = this.harlan();
    const at = s => t0 < s && t >= s;
    const Dc = this.cr[R.donor], Nc = this.cr[R.chosen];
    const con = V3.set(this.t3, R.console[0] - 0.1, 2.1, R.console[1]);
    if (t0 === 0) {
      Cine.cut(V3.set(this.tmp, -9.4, 1.75, R.console[1] + 0.2), V3.set(this.tmp2, -4.9, 1.5, R.console[1]));
      sfx('power', con); sfx('cableArc', con); Game.pulseLightsNear(-16, 3, -291, 2.0);
    }
    if (t < 3.4) { Cine.shake = Math.max(Cine.shake || 0, 0.15); if (Math.floor(t * 5) !== Math.floor(t0 * 5)) { sfx('cableArc', con); Game.pulseLightsNear(-16, 3, -291, 1.2 + gameRng()); } }
    for (const l of this.lights) { const fl = t < 11 && gameRng() < 0.25; l.color[0] = fl ? 0.8 : 1.0; l.color[1] = fl ? 0.9 : 0.62; l.color[2] = fl ? 1.0 : 0.32; l.base = t < 11 ? (fl ? 4 : 1.4) : 2.2; }
    if (at(0.7)) Dialogue.say('HARLAN', '(the static climbing over his voice) There it is... it\'s pulling... it\'s pulling me ou—');
    if (at(2.0)) { sfx('scream', this.host() ? con : this.at(Dc, 0, 1.85, 0, this.tmp)); sfx('staticBurst', this.host() ? con : this.tmp); }
    // the swap, under a cut: his old body goes to snow and slumps; he is gone from it
    if (at(3.4) && this.host()) {
      // out of Starby and down the wire: the console's screen fills with snow and spits sparks
      this.cut = 1; this.dP = { t: 0 };
      Cine.cut(V3.set(this.tmp, -8.6, 1.6, R.console[1] - 1.4), V3.set(this.tmp2, R.console[0], 2.1, R.console[1]));
      sfx('staticBurst', con); sfx('shock', con); Particles.burst(con, 18, 'spark');
    } else if (at(3.4)) {
      this.cut = 1;
      Cine.cut(this.at(Dc, 0.25, 1.92, -1.75, this.tmp), this.at(Dc, 0, 1.78, 0, this.tmp2));
      if (C) { C.gone = 1; C.puppet = (c) => { c.gone = 1; }; }
      this.dP = { t: 0 };
      sfx('staticBurst', this.at(Dc, 0, 1.85, 0, this.tmp)); sfx('shock', this.tmp);
      Particles.burst(this.at(Dc, 0, 2.7, -0.2, this.tmp), 18, 'spark');
    }
    if (at(4.5)) { sfx('collapse', this.at(Dc, 0, 1.0, 0, this.tmp)); Dialogue.clear(); }
    // number six: its screen stutters on, its head comes up
    if (at(5.4)) { this.cut = 2; Cine.cut(this.at(Nc, -0.25, 1.92, -1.75, this.tmp), this.at(Nc, 0, 1.78, 0, this.tmp2)); sfx('usherGlitch', this.at(Nc, 0, 1.85, 0, this.tmp)); }
    if (t > 5.6 && t < 7.2 && Math.floor(t * 9) !== Math.floor(t0 * 9) && gameRng() < 0.5) sfx('click', this.at(Nc, 0, 1.85, 0, this.tmp));
    if (at(7.4)) { sfx('staticBurst', this.at(Nc, 0, 1.85, 0, this.tmp)); }
    // the yoke opens, the cable pulls out of his back; he steps down
    if (at(8.1)) { sfx('clamp', this.at(Nc, 0, 1.6, 0, this.tmp)); sfx('piston', this.tmp); Particles.burst(this.tmp, 6, 'steam'); }
    if (t > 8.1) this.yoke[R.chosen] = Math.max(0, 1 - (t - 8.1) / 0.3);
    if (t > 8.5) this.unplug[R.chosen] = Math.min(1, (t - 8.5) / 0.4);
    if (at(8.6)) { this.cut = 3; Cine.rush(V3.set(this.tmp, -9.6, 1.7, -285.4), V3.set(this.tmp2, -5.6, 1.55, Nc.z - 0.4), 1.6); Nc.col.enabled = false; }
    if (at(11.2)) Dialogue.say('HARLAN', '(clear - clearer than you have ever heard him) ...Oh. Oh, that\'s better.');
    if (t > 14.2 && !Dialogue.busy()) this.finish(false);
  },

  // ---------------------------------------------------------------- drawing
  // the bodies' poses (p: chest pitch, head pitch/yaw/roll, arm and forearm pitch per side, leg swing/knee per
  // side, a lift of the pelvis) on copy I of the model
  poseI(I, p) {
    const rig = I.rig, M = Models;
    M.setBone(rig, 0, -1, p.pp || 0, 0, 0, 0, p.dy || 0, 0);
    M.setBone(rig, 1, 0, p.chest, p.cy || 0, p.cr || 0);
    M.setBone(rig, 2, 1, p.hp, p.hy || 0, p.hr || 0);
    for (let sd = 0; sd < 2; sd++) {
      M.setBone(rig, 3 + sd * 2, 0, p.leg ? p.leg[sd] : 0, 0, 0);
      M.setBone(rig, 4 + sd * 2, 3 + sd * 2, p.knee ? p.knee[sd] : 0, 0, 0);
      M.setBone(rig, 7 + sd * 2, 1, p.arm[sd], 0, (sd ? -1 : 1) * (p.ar || 0.05));
      M.setBone(rig, 8 + sd * 2, 7 + sd * 2, p.fore[sd], 0, 0);
    }
    M.skin(I);
  },
  STORED: [
    { chest: -0.1, hp: -0.42, hy: 0.1, hr: 0.12, arm: [0.06, 0.03], fore: [0.12, 0.18], ar: 0.05 },
    { chest: -0.06, hp: -0.3, hy: -0.18, hr: -0.14, arm: [0.02, 0.08], fore: [0.2, 0.1], ar: 0.04 },
    { chest: -0.14, hp: -0.55, hy: 0.02, hr: 0.03, arm: [0.1, 0.05], fore: [0.08, 0.15], ar: 0.06 }
  ],
  STAND: { chest: -0.08, hp: 0.05, hy: 0, hr: 0, arm: [0, 0], fore: [0.25, 0.25], ar: 0.04 },
  lerpP(a, b, k) {
    const o = {};
    for (const key in b) { const va = a[key] === undefined ? 0 : a[key], vb = b[key]; o[key] = Array.isArray(vb) ? vb.map((v, i) => (Array.isArray(va) ? va[i] : 0) + (v - (Array.isArray(va) ? va[i] : 0)) * k) : va + (vb - va) * k; }
    return o;
  },
  // the dead glass of a stored body, and two frames of snow
  mats() {
    if (this.deadMat) return true;
    if (!Renderer.gl) return false;
    this.deadMat = { baseColor: new Float32Array([0.03, 0.035, 0.04, 1]), image: null, tex: null, rough: 0.08, metal: 0, emissive: new Float32Array(3), cutoff: -1, doubleSided: false, texEmissive: 0 };
    for (let k = 0; k < 2; k++) {
      const cv = document.createElement('canvas'); cv.width = 96; cv.height = 72;
      const c = cv.getContext('2d'), im = c.createImageData(96, 72);
      for (let i = 0; i < 96 * 72; i++) { const v = (Math.random() * 200 + 30) | 0, row = ((i / 96) | 0); const band = Math.abs(row - (k ? 20 : 50)) < 5 ? 40 : 0; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = Math.min(255, v + band); im.data[i * 4 + 3] = 255; }
      c.putImageData(im, 0, 0);
      const A = Gear.canvasQuad(cv, 'rxSnow' + k, 1.1);
      this.snowMats.push(Object.assign({}, this.deadMat, { baseColor: new Float32Array([1, 1, 1, 1]), tex: A.prims[0].material.tex, texEmissive: 1.1 }));
    }
    return true;
  },
  // copy k of the model with its screen set to material m (null: his live face)
  screen(I, m) {
    const A = Models.get(I.lod ? 'wanderer_lod' : 'wanderer') || Models.get('wanderer');
    for (const pr of I.prims) if (pr.material === A.screenMat || pr.material === this.deadMat || this.snowMats.indexOf(pr.material) >= 0) pr.material = m || A.screenMat;
  },
  // the light copy of the body (for the far racks): its colour map is the full model's (the same UVs)
  lod() {
    const L = Models.get('wanderer_lod'), A = Models.get('wanderer');
    if (!L || !L.rig || !A) return null;
    if (!L.texFixed) {
      const src = A.prims.find(p => p.material !== A.screenMat), dst = L.prims.find(p => p.material !== L.screenMat);
      if (!src || !dst || !src.material.tex) return null;
      for (const p of L.prims) if (p.material !== L.screenMat) { p.material.tex = src.material.tex; p.material.baseColor = src.material.baseColor; }
      L.texFixed = true;
    }
    return L;
  },
  // the stored copies: one per pose, posed once (again if the copy is ever rebuilt)
  // (far: the light copy; near enough to make out the stitching: the full one)
  stored(v, near) {
    const lod = !near && this.lod(), I = lod ? Models.instance('wanderer_lod', 1 + v) : Models.instance('wanderer', 1 + v), key = v + (lod ? 3 : 0);
    if (!I || !I.rig) return null;
    if (this.poseKey[key] !== I) { this.poseKey[key] = I; I.lod = !!lod; this.screen(I, this.deadMat); this.poseI(I, this.STORED[v]); }
    return I;
  },
  place(m, x, y, z, yaw) {
    const c = Math.cos(yaw), s = Math.sin(yaw);
    m[0] = c; m[1] = 0; m[2] = -s; m[3] = 0; m[4] = 0; m[5] = 1; m[6] = 0; m[7] = 0; m[8] = s; m[9] = 0; m[10] = c; m[11] = 0; m[12] = x; m[13] = y; m[14] = z; m[15] = 1;
    return m;
  },
  // a crackle of current from a to b: a jagged line of thin glowing segments, new every frame
  arc(a, b, n, jit, k) {
    const A0 = this.A0 || (this.A0 = V3.create()), A1 = this.A1 || (this.A1 = V3.create());
    V3.copy(A0, a);
    for (let i = 1; i <= n; i++) {
      const g = i / n, j = i < n ? jit : 0;
      V3.set(A1, a[0] + (b[0] - a[0]) * g + (Math.random() - 0.5) * j, a[1] + (b[1] - a[1]) * g + (Math.random() - 0.5) * j, a[2] + (b[2] - a[2]) * g + (Math.random() - 0.5) * j);
      const it = RenderQueue.seg('cylLow', MAT.cable, A0, A1, 0.008 + 0.006 * Math.random(), false);
      if (it) { it.tint[0] = 0.8; it.tint[1] = 0.95; it.tint[2] = 1; it.emis[0] = 1.4 * k; it.emis[1] = 2.2 * k; it.emis[2] = 3.2 * k; }
      V3.copy(A0, A1);
    }
  },
  // the transfer's current: up the floor cable from the core, up the back of the donor cradle, across the header
  // tray, down into his set; then into number six as it wakes
  arcs() {
    const t = this.ct, R = REACTOR, Dc = this.cr[R.donor], Nc = this.cr[R.chosen], P = this.p3 || (this.p3 = [V3.create(), V3.create()]);
    const on = p => Math.random() < p;
    if (t < 3.4) {
      const k = 0.8 + Math.random() * 0.8;
      if (on(0.5)) { const x0 = -10 + Math.random() * 3; V3.set(P[0], x0, 0.16, -289.4 + (Math.random() - 0.5) * 0.4); V3.set(P[1], x0 + 1.4 + Math.random() * 1.6, 0.16, -289.4 + (Math.random() - 0.5) * 0.4); this.arc(P[0], P[1], 6, 0.16, k); }
      if (on(0.6)) { const y0 = Math.random() * 1.6; this.at(Dc, 0.3, y0, 0.6, P[0]); this.at(Dc, 0.3, y0 + 0.6 + Math.random() * 0.6, 0.6, P[1]); this.arc(P[0], P[1], 5, 0.09, k); }
      if (on(0.55)) { this.at(Dc, (Math.random() - 0.5) * 0.6, 2.6, -0.1, P[0]); this.at(Dc, 0, 1.95, 0.05, P[1]); this.arc(P[0], P[1], 6, 0.12, k * 1.3); }
      if (on(0.35)) { V3.set(P[0], R.console[0] + 0.35, 2.56, R.console[1]); this.at(Dc, 0.5, 2.75, 0.2, P[1]); this.arc(P[0], P[1], 7, 0.18, k); }
    } else if (t > 5.4 && t < 7.6) {
      const k = 0.6 + Math.random() * 0.6;
      if (on(0.45)) { this.at(Nc, (Math.random() - 0.5) * 0.6, 2.6, -0.1, P[0]); this.at(Nc, 0, 1.95, 0.05, P[1]); this.arc(P[0], P[1], 6, 0.12, k); }
      if (on(0.3)) { V3.set(P[0], R.console[0] + 0.35, 2.56, R.console[1]); this.at(Nc, -0.5, 2.75, 0.2, P[1]); this.arc(P[0], P[1], 7, 0.16, k); }
    }
  },
  submit(vis) {
    if (!vis[REACTOR.S] || !this.cr.length) return;
    if (this.st === 8) this.arcs();
    const R = REACTOR, A = Models.get('wanderer'), e = Renderer.camPos, f = Renderer.camFwd, t = Game.time;
    const haveM = A && A.rig && this.mats(), hf = Math.max(0.35, Math.hypot(f[0], f[2]));
    if (haveM) Models.screenOn(A);
    for (const c of this.cr) {
      const dx = c.x - e[0], dz = c.z - e[2], d = Math.hypot(dx, dz);
      const fc = d > 0.01 ? (dx * f[0] + dz * f[2]) / (d * hf) : 1;
      if (d > 3 && fc < -0.35) continue;                                 // behind you
      if (d < 26) this.cradleBits(c, t);
      // the bodies are heavy (one full model each): only the ones in view, near enough to read
      if (!haveM || d > 34 || (d > 2.5 && fc < 0.42)) continue;
      let I = null, y = 0.12, k = 1;
      if (c.empty) {
        // the donor cradle: empty until the transfer leaves his old body in it
        if (this.host() || this.st < 8 || (this.st === 8 && this.ct < 3.4)) continue;
        I = this.oldBody(); if (!I) continue;
      } else if (c.i === R.chosen && this.st >= 8) {
        if (this.st >= 9) continue;
        I = this.newBody(c); if (!I) continue;
        y = this.nP ? this.nP[1] : 0.12;
      } else { I = this.stored(c.v, d < 7); k = 0.82 + 0.06 * c.v; }
      if (!I) continue;
      const p = c.i === R.chosen && this.nP ? this.nP : this.at(c, 0, 0, 0, this.tmp);
      this.place(this.m, p[0], y, p[2], c.yaw);
      const it = AssetQueue.push(I, this.m, d < 9);
      if (it && k !== 1) { it.tint[0] = k; it.tint[1] = k; it.tint[2] = k * 1.02; }
    }
  },
  // his old body after the swap: the snow, the slump, the twitches running down
  oldBody() {
    const I = this.D || (this.D = Models.instance('wanderer', 5));
    if (!I || !I.rig) return null;
    const dt0 = this.st === 8 ? this.ct - 3.4 : 99, S = this.STORED[0];
    this.screen(I, dt0 < 1.1 ? this.snowMats[Math.floor(Game.time * 14) % 2] : this.deadMat);
    if (dt0 > 3 && this.dPosed === I) return I;
    const k = Math.min(1, dt0 / 1.2), e = k * k * (3 - 2 * k), tw = Math.max(0, 1 - dt0 / 2.2) * Math.sin(Game.time * 47);
    const p = this.lerpP(this.STAND, S, e);
    p.hp += tw * 0.25; p.hr = (p.hr || 0) + tw * 0.2; p.arm = [p.arm[0] + tw * 0.3, p.arm[1] - tw * 0.25]; p.chest += tw * 0.08;
    this.poseI(I, p);
    this.dPosed = dt0 > 3 ? I : null;
    return I;
  },
  // number six through the transfer: screen, head, the step down, the look at its hands
  newBody(c) {
    const I = this.N || (this.N = Models.instance('wanderer', 4));
    if (!I || !I.rig) return null;
    const t = this.ct, S = this.STORED[1];
    // the screen: dead, then stuttering on between snow and his face, then his face
    let m = this.deadMat;
    if (t > 5.6 && t < 7.4) { const r = Math.sin(t * 61) + Math.sin(t * 23.7); m = r > 0.9 ? null : r > -0.2 ? this.snowMats[Math.floor(t * 14) % 2] : this.deadMat; }
    else if (t >= 7.4) m = null;
    this.screen(I, m);
    let p;
    if (t < 6.2) p = this.lerpP(S, S, 0);
    else if (t < 7.8) { const k = (t - 6.2) / 1.6, e = k * k * (3 - 2 * k); p = this.lerpP(S, this.STAND, e); p.hp += Math.sin(t * 9) * 0.04 * (1 - e); }
    else p = this.lerpP(this.STAND, this.STAND, 0);
    // the step down: one long stride forward off the base (8.7 .. 10.3 s)
    const w = Math.max(0, Math.min(1, (t - 8.7) / 1.6)), we = w * w * (3 - 2 * w);
    const pos = this.at(c, 0, 0, -1.0 * we, this.nP || (this.nP = V3.create()));
    pos[1] = 0.12 * (1 - Math.min(1, w * 1.6));
    if (w > 0 && w < 1) {
      const ph = w * Math.PI * 2, sw = Math.sin(ph);
      p.leg = [sw * 0.45, -sw * 0.45]; p.knee = [-Math.max(0, -Math.sin(ph + 0.6)) * 0.8, -Math.max(0, Math.sin(ph + 0.6)) * 0.8];
      p.arm = [-sw * 0.3, sw * 0.3];
      if (Math.floor(w * 2) !== Math.floor((this.nW || 0) * 2)) sfx('wandererShuffle', pos);
    }
    this.nW = w;
    // he lifts his hands and looks at them (10.6 .. 13.4 s), flexing the fingers he can't feel yet
    const h = t > 10.6 && t < 13.4 ? Math.sin((t - 10.6) / 2.8 * Math.PI) : 0;
    if (h > 0) {
      p.arm = [p.arm[0] + h * 0.75, p.arm[1] + h * 0.6]; p.fore = [p.fore[0] + h * 1.1, p.fore[1] + h * 1.25];
      p.hp += -0.35 * h; p.hy = 0.15 * h * Math.sin(t * 1.3);
    }
    this.poseI(I, p);
    return I;
  },
  // a cradle's moving and lit parts: the neck yoke (its front bar swings open), the data cable into the back of
  // the set (or hanging loose), the status lamp and the serial tag on the header
  cradleBits(c, t) {
    const RQ = RenderQueue, y = this.yoke[c.i], body = !c.empty || this.st >= 6;
    const closed = c.empty ? y : (c.i === REACTOR.chosen ? (this.st >= 8 ? y : 1) : 1);
    // the yoke: two prongs from the back plate either side of the neck, and the front bar (hinged on the right
    // prong's end) swung shut across the throat, or open, pointing out
    for (const s of [-1, 1]) {
      const a = this.at(c, s * 0.13, 1.6, 0.42, this.tmp), b = this.at(c, s * 0.13, 1.6, -0.1, this.tmp2);
      RQ.segBox(MAT.steel, a, b, 0.035, false);
    }
    {
      const ang = (1 - closed) * 1.5, hx = 0.13, hz = -0.1;
      const ex = hx - Math.cos(ang) * 0.26, ez = hz - Math.sin(ang) * 0.26;
      const a = this.at(c, hx, 1.6, hz, this.tmp), b = this.at(c, ex, 1.6, ez, this.tmp2);
      RQ.segBox(MAT.steel, a, b, 0.035, false);
      const r = this.at(c, hx, 1.6, hz, this.tmp); RQ.trs('cylLow', MAT.steel, r[0], 1.56, r[2], 0, 0, 0, 0.03, 0.09, 0.03, false);
    }
    // the data cable: plugged into the back of the set, or pulled out and swinging
    if (body || c.empty) {
      const u = this.unplug[c.i], a = this.at(c, 0, 2.05, 0.41, this.tmp);
      const sw = Math.sin(t * 2.2 + c.i) * 0.05 * u;
      const b = u > 0 || (c.empty && this.st < 6) ? this.at(c, 0.06 + sw, 2.05 - 0.75 * Math.max(u, c.empty && this.st < 6 ? 1 : 0), 0.3, this.tmp2) : this.at(c, 0, 1.86, 0.2, this.tmp2);
      RQ.seg('cylLow', MAT.cable, a, b, 0.028, false);
      RQ.trs('box', MAT.steel, b[0], b[1], b[2], 0, 0, 0, 0.07, 0.07, 0.07, false);
    }
    // the status lamp: off, amber (fed), green (released), red (the donor in use), dim red (dead)
    const L = this.lamp[c.i], lp = this.at(c, 0.5, 2.71, -0.25, this.tmp);
    const lt = RQ.trs('sphereLow', MAT.lens, lp[0], lp[1], lp[2], 0, 0, 0, 0.035, 0.035, 0.035, false);
    if (lt) {
      const col = L === 1 ? [1.0, 0.55, 0.15] : L === 2 ? [0.2, 1.0, 0.35] : L === 3 ? [1.0, 0.12, 0.08] : L === 4 ? [0.35, 0.05, 0.04] : [0.05, 0.05, 0.05];
      const k = L === 3 ? 0.6 + 0.4 * Math.sin(t * 6) : L === 4 ? 0.4 : 1;
      lt.tint[0] = col[0]; lt.tint[1] = col[1]; lt.tint[2] = col[2]; lt.emis[0] = col[0] * k * 2; lt.emis[1] = col[1] * k * 2; lt.emis[2] = col[2] * k * 2;
    }
    const T = this.tag(c);
    if (T) {
      const p = this.at(c, -0.2, 2.71, -0.245, this.tmp);
      V3.set(this.X, 0, 0, c.f); V3.set(this.K, -c.f, 0, 0);
      basisMatrix(this.m, p, this.X, this.Y, this.K, 0.44, 0.12, 1);
      const it = AssetQueue.push(T, this.m, false); if (it) { it.tint[0] = it.tint[1] = it.tint[2] = 0.9; it.tint[3] = 0.05; }
    }
  },
  // the serial tag on a cradle's header
  tag(c) {
    if (this.tags[c.i] !== undefined) return this.tags[c.i];
    if (!Renderer.gl) return null;
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 70;
    const g = cv.getContext('2d');
    g.fillStyle = 'rgb(232,226,206)'; g.fillRect(0, 0, 256, 70);
    g.strokeStyle = 'rgb(30,30,30)'; g.lineWidth = 4; g.strokeRect(4, 4, 248, 62);
    g.fillStyle = c.empty ? 'rgb(150,20,16)' : 'rgb(24,24,26)'; g.font = 'bold 34px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(c.empty ? 'DONOR' : 'MW-V ' + REACTOR.nums[c.i], 128, 38);
    return (this.tags[c.i] = Gear.canvasQuad(cv, 'rxTag' + c.i, 0.35));
  }
};
// put the player at (x, z) on the floor facing yaw (the admin panel's scene jumps)
function __adminPose(x, z, yaw) { const b = Player.body.pos; V3.set(b, x, 0, z); V3.set(Player.body.vel, 0, 0, 0); Player.yaw = yaw; Player.pitch = 0; Player.updateCamera(0); }
