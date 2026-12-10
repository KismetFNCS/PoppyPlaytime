// =====================================================================================
// THE PROLOGUE: a new game opens in the MAINFRAME CONTROL ROOM (the master doc's "frozen mainframe core
// terminal"), sealed off beside the hospital wing in the catacombs' sector 8 - not in the station yard.
//   THE CORE: frosted server racks down both walls, their lamps dead; the monolithic monitor on the west wall
//     dark; Mr. Morsel with you. The breaker panel on the south wall has an empty pair of fuse clips.
//   THE FUSE: a spare cartridge fuse lies in an open drawer of one of the racks (it buzzes). Take it, and fit
//     it: the panel door swings open, the fuse goes into its clips, the door shuts, the handle throws, the
//     racks spin up one by one and the wall monitor wakes up in red and blue snow.
//   THE GRID: throw the backup grid switch on the core terminal - and Harlan is on the monitor (Collapse: the
//     overload, the fall, the stretcher, the trauma ward, waking up with no hands).
//   THE HOSPITAL: Ward (the vault, the PACK 4.0, the blast doors). In the ward store behind the blast doors,
//     the freight lift: it goes up to the freight line - the station yard (stage 5 proper).
// The prologue runs as stage 5 with `part` set (1 control room, 2 woke up, 3 have the pack); checkpoints
// remember the part, so dying in the hospital puts you back in the hospital.
// The realistic fuse (a ribbed ceramic cartridge) and the breaker panel it goes in live here too: every
// fuse box in the game is drawn with them, and fits its fuse with the same animation.
// =====================================================================================
const CONTROL = {
  room: [15, -255.6, 31, -249.6, 5.2],                          // x0, z0, x1, z1, height (sealed: the collapse is the way out)
  spawn: [28.6, -252.6, Math.PI / 2],                           // the east end, looking down the aisle at the monitor
  screen: { x: 15.22, y: 2.95, z: -252.6, w: 4.6, h: 2.6 },     // the monolithic monitor on the west wall (faces east)
  desk: [15.3, -254.3, 16.5, -250.9],                           // the core terminal under it
  lever: [16.5, 1.02, -252.6],                                  // the grid switch on the terminal's front edge
  stand: [17.75, -252.6],                                       // where you stand to throw it
  box: [22.6, 1.5, -249.6],                                     // the breaker panel on the south wall (faces north)
  fuse: [26.5, 1.16, -254.38],                                  // the spare fuse, in an open rack drawer (north side)
  racksN: [18.4, 30.4], racksS: [[18.4, 21.6], [23.6, 30.4]],   // server racks, 1 m apart
  lift: [39.5, 1.3, -251.75],                                   // the freight lift's call panel in the ward store
  woke: [24.1, -229.15, Math.PI],                               // checkpoint: on your feet by the operating table
  packed: [40.6, -226.0, -Math.PI / 2]                          // checkpoint: by the vault in the prep room
};

const Prologue = {
  part: 0, fuse: 0, fit: -1, grid: 0, gridT: -1, ride: -1, hum: 0, said: {}, lamps: [], tmp: V3.create(), tmp2: V3.create(), m: M4.create(),
  ww: null, prompt: '',

  on() { return this.part > 0 && Game.stage === 5; },
  holding() { return this.ride >= 0 || (this.fit >= 0 && this.fit < 2.6); },
  reset() {
    this.part = 0; this.fuse = 0; this.fit = -1; this.grid = 0; this.gridT = -1; this.ride = -1; this.hum = 0; this.said = {};
  },

  // ---------------------------------------------------------------- build (from Level.build, after Ward)
  build(L) {
    const S = 8, C = CONTROL, [x0, z0, x1, z1, h] = C.room;
    const s = L.sectors[S];
    if (s) s.min[2] = Math.min(s.min[2], z0 - 0.5);
    L.room(S, x0, z0, x1, z1, h, MAT.concrete, MAT.paintMetal, MAT.concrete, {}, SURFACE.METAL);
    // the raised floor: grating over a cable void, with a frosted floor-strip down the aisle
    L.geom(S, x0, 0, -254.7, x1, 0.02, -250.5, MAT.grating);
    // the monitor: a monolithic black bezel the height of the wall, its screen drawn in submit
    const M = C.screen;
    L.solid(S, x0, M.y - M.h / 2 - 0.25, M.z - M.w / 2 - 0.25, x0 + 0.2, M.y + M.h / 2 + 0.25, M.z + M.w / 2 + 0.25, MAT.rubber, SURFACE.METAL);
    // the core terminal: a steel desk with a slanted keyboard deck
    const D = C.desk;
    L.solid(S, D[0], 0, D[1], D[2], 0.92, D[3], MAT.steel, SURFACE.METAL);
    L.geom(S, D[0] + 0.1, 0.92, D[1] + 0.2, D[2] - 0.15, 0.98, D[3] - 0.2, MAT.rubber);
    // the racks: tall steel cabinets down both walls, frost on their tops
    const rack = (x, za, zb) => {
      L.solid(S, x - 0.45, 0, za, x + 0.45, 2.45, zb, MAT.paintMetal, SURFACE.METAL);
      L.geom(S, x - 0.46, 2.45, za, x + 0.46, 2.5, zb, MAT.porcelain);
    };
    for (let x = C.racksN[0]; x <= C.racksN[1] + 0.01; x += 1) rack(x, z0, -254.75);
    for (const [a, b] of C.racksS) for (let x = a; x <= b + 0.01; x += 1) rack(x, -250.45, z1);
    // overhead cable trays and the ram's ceiling rail
    L.geom(S, x0, h - 0.5, -255.0, x1, h - 0.45, -254.6, MAT.grating);
    L.geom(S, x0, h - 0.5, -250.6, x1, h - 0.45, -250.2, MAT.grating);
    L.geom(S, 16.6, h - 0.12, -255.0, 17.5, h, -250.2, MAT.rustIron);
    // the light: cold and low until the grid comes up
    this.lamps = [
      L.light(S, 23.0, h - 0.3, -252.6, [0.55, 0.75, 1.0], 2.4, 10, 0, 'tubeX', 0.25),
      L.light(S, 18.0, h - 0.3, -252.6, [0.55, 0.75, 1.0], 1.8, 8, 3, 'tubeX', 0.25),
      L.light(S, 28.0, h - 0.3, -252.6, [0.55, 0.75, 1.0], 1.8, 8, 0, 'tubeX', 0.25),
      L.light(S, 16.2, 2.9, -252.6, [0.45, 0.6, 1.0], 1.6, 7, 0, 'none', 0.1)
    ];
    for (const l of this.lamps) l.full = l.base;
    this.hazard = L.hazardLamp(S, 22.6, 2.6, -249.75);
    // the catacombs door into the hospital corridor: locked shut for the whole prologue
    this.ww = L.door('WW', S, S, 'x', 14.25, WARD.door[0], WARD.door[1], SCALE.doorHeight, true);
    if (L.navBlocks) L.navBlocks.push([D[0], D[1], D[2], D[3]]);
  },

  // ---------------------------------------------------------------- the story
  // NEW GAME: you open your eyes in the control room, Mr. Morsel beside you
  start() {
    this.reset(); this.part = 1;
    Game.stage = 5;
    const C = CONTROL;
    V3.set(this.tmp, C.spawn[0], 0, C.spawn[1]);
    Player.reset(this.tmp, C.spawn[2]);
    Gear.handsLost = false;
    GrabPack.reset();
    Cast.reset();
    DeepWorks.placeThimble();
    this.objective();
    Game.fadeIn = 1;
    Game.saveCheckpoint(5);
    Dialogue.say('THIMBLE', '(whispering) This is it, bud. The mainframe core. Every door, every lift, every light on this level runs through this room.');
    Dialogue.say('THIMBLE', 'The backup grid\'s dead, though. Somebody pulled the fuse out of the breaker panel. There are always spares in the racks - listen for the buzz.');
  },
  objective() {
    const p = this.part;
    if (p === 1) UI.setObjective(this.grid ? 'THE MAINFRAME CORE. Throw the BACKUP GRID switch on the core terminal, under the big monitor.'
      : this.fuse ? 'THE MAINFRAME CORE. Fit the FUSE in the BREAKER PANEL on the south wall.'
      : 'THE MAINFRAME CORE. The backup grid is dead: find a spare FUSE in the server racks and fit it in the BREAKER PANEL (south wall).');
    else if (p === 2) UI.setObjective('ESCAPE THE WARD BARE-HANDED - open the vault in the prep room');
    else if (p === 3) UI.setObjective(Ward.flags.blast ? 'THE WARD STORE. Take the FREIGHT LIFT up to the freight line (the call panel on the north wall).'
      : 'Open the BLAST DOORS: latch a hand on the power node, loop the line round both relays, fire the other hand into the door grid.');
  },
  // a checkpoint here: where to put you back, if this is the prologue
  pose(part) { const C = CONTROL; return part === 1 ? C.spawn : part === 2 ? C.woke : part === 3 ? C.packed : null; },
  saveHere(part) { this.part = part; Game.saveCheckpoint(5); },
  // after a checkpoint restore: put the prologue back the way it was at that part
  restore(part) {
    this.reset(); this.part = Game.stage === 5 ? part : 0;
    if (!this.part) return;
    const P = Cast.plush;
    if (this.part === 1) { Collapse.reset(); Ward.reset(); Gear.handsLost = false; }
    if (this.part >= 2) {
      this.fuse = 1; this.grid = 1; this.fit = 9;
      Collapse.reset(); Collapse.phase = 'done'; Collapse.fall = 1; Collapse.fallen = true;
      if (typeof HarlanBody !== 'undefined') HarlanBody.away = true;
      Ward.scene = 2; Ward.sync = 0; Ward.broken = true; Ward.said.enter2 = true;
    }
    if (this.part === 2) {
      Gear.handsLost = true; for (const h of GrabPack.hands) GrabPack.dock(h);
      const d = Level.doorById('WL'); if (d) { d.target = d.open = 0; d.locked = true; d.collider.enabled = true; d.collider.min[1] = 0; }
      Collapse.parkMorsel();
    }
    if (this.part === 3) {
      Gear.handsLost = false;
      Object.assign(Ward.flags, { hatch: true, vault: true, pack: true });
      if (Ward.cage) { Ward.cage.kp.open = true; Ward.cage.lift = 1; }
      Ward.vent = 2;
      if (P) { P.hidden = false; P.mode = 'FOLLOW'; }
    }
    this.objective();
  },

  // ---------------------------------------------------------------- every frame
  update(dt) {
    // the catacombs door: shut and locked while the prologue runs, open for the rest of the game
    const W = this.ww;
    if (W) {
      if (this.on() && !W.locked) { W.locked = true; W.target = W.open = 0; W.collider.enabled = true; W.collider.min[1] = 0; }
      else if (!this.on() && W.locked && Game.stage !== 5) { W.locked = false; Doors.setOpen('WW', true); }
    }
    // the lights come up with the grid; a cold blue glow before it
    for (const l of this.lamps) l.base = l.full * (0.3 + 0.7 * this.grid);
    if (this.hazard) this.hazard.base = this.part === 1 && !this.grid ? 3.0 : 0.6;
    if (!this.on()) return;
    const C = CONTROL, b = Player.body.pos;
    // the spare fuse buzzes in its drawer, so you can find it by ear
    if (this.part === 1 && !this.fuse && Game.isGameplay()) {
      this.hum -= dt;
      if (this.hum <= 0) { this.hum = 2.4; sfx('fuseHum', V3.set(this.tmp, C.fuse[0], C.fuse[1], C.fuse[2])); }
    }
    // fitting the fuse: door, clips, door, handle - then the racks wake up one by one
    if (this.fit >= 0 && this.fit < 9) {
      const t0 = this.fit; this.fit += dt; const t = this.fit, at = k => t0 < k && t >= k, B = V3.set(this.tmp, C.box[0], C.box[1], C.box[2] - 0.12);
      if (at(0.02)) sfx('lockerOpen', B);
      if (at(1.3)) { sfx('clamp', B); sfx('click', B); Particles.burst(B, 6, 'spark'); }
      if (at(1.45)) sfx('fuseHum', B);
      if (at(1.85)) sfx('lockerClose', B);
      if (at(2.35)) { sfx('lever', B); sfx('relay', B); }
      if (at(2.5)) { sfx('power', B); this.gridT = 0; Player.addTrauma(0.15); }
      if (at(2.6)) Cine.release(0.7);
      if (t >= 9) this.fit = 9;
    }
    if (this.gridT >= 0) {
      const g0 = this.gridT; this.gridT += dt; const g = this.gridT, at = k => g0 < k && g >= k;
      this.grid = Math.min(1, g / 2.6);
      for (let i = 0; i < 6; i++) if (at(0.3 + i * 0.35)) sfx('servoWhine', V3.set(this.tmp, 18.6 + i * 2.2, 1.6, i % 2 ? -250.8 : -254.4));
      if (at(2.4)) { sfx('staticBurst', V3.set(this.tmp, C.screen.x, C.screen.y, C.screen.z)); sfx('usherGlitch', this.tmp); }
      if (at(3.0)) {
        this.gridT = -1; this.objective();
        Dialogue.say('THIMBLE', '(the racks roar up around you) Listen to that! She\'s waking up! Now the big switch on the terminal, under the monitor. Throw it and every door down here opens.');
      }
    }
    // the freight lift: the doors grind shut and up you go
    if (this.ride >= 0) {
      const r0 = this.ride; this.ride += dt;
      if (r0 < 0.5 && this.ride >= 0.5) { sfx('cableStart', b); Player.addTrauma(0.3); }
      Player.addTrauma(dt * 0.3);
      Renderer.post.fade = Game.fadeIn = clamp((this.ride - 1.6) / 1.4, 0, 1);
      if (this.ride >= 3.2) { this.ride = -1; this.part = 0; DeepWorks.startOpening(); Game.fadeIn = 1; }
    }
    // Mr. Morsel finds the store and the lift with you
    if (this.part === 3 && Ward.flags.blast && b[0] > 35 && b[2] < -240 && !this.said.store) {
      this.said.store = true; this.objective();
      Dialogue.say('THIMBLE', 'A freight lift! That\'s the freight line, bud - it goes all the way up to the station yard. Anywhere\'s better than here.');
    }
  },

  // [E] things in the control room (and the lift in the ward store); called from Ward.use
  use(use, W) {
    if (!this.on() || Streaming.current !== 8 || !Game.isGameplay() || this.holding()) return false;
    const C = CONTROL, eye = Player.eyePos, f = Renderer.camFwd;
    const near = (p, r) => { V3.set(this.tmp, p[0] - eye[0], p[1] - eye[1], p[2] - eye[2]); const d = V3.len(this.tmp); return d < r && (this.tmp[0] * f[0] + this.tmp[1] * f[1] + this.tmp[2] * f[2]) / (d || 1) > 0.55; };
    let act = null;
    if (this.part === 1) {
      if (!this.fuse && near(C.fuse, 2.2)) act = ['[E] TAKE THE FUSE', 'fuse'];
      else if (this.fuse && this.fit < 0 && near(C.box, 2.4)) act = ['[E] FIT THE FUSE', 'fit'];
      else if (!this.fuse && near(C.box, 2.0)) act = ['[E] BREAKER PANEL (the fuse clips are empty)', 'empty'];
      else if (this.grid >= 1 && this.gridT < 0 && Collapse.phase === '' && near(C.lever, 2.4)) act = ['[E] THROW THE BACKUP GRID SWITCH', 'grid'];
      else if (!this.grid && near(C.lever, 2.0)) act = ['[E] BACKUP GRID SWITCH (no power)', 'dead'];
    } else if (this.part === 3 && Ward.flags.blast && near(C.lift, 2.6)) act = ['[E] RIDE THE FREIGHT LIFT UP', 'lift'];
    if (!act) return false;
    W.prompt = act[0]; W.target = act[1];
    if (!use) return true;
    switch (act[1]) {
      case 'fuse':
        this.fuse = 1; sfx('pickup', Player.body.pos); sfx('click', Player.body.pos); this.objective();
        GrabPack.showHint('FUSE - a heavy cartridge fuse, the glass still clean. Fit it in the breaker panel on the south wall');
        Dialogue.say('THIMBLE', 'That\'s a good one! Glass is clean. Breaker panel\'s on the south wall.');
        break;
      case 'fit':
        this.fit = 0;
        Cine.rush(V3.copy(this.tmp2, Player.cam.eye), V3.set(this.tmp, C.box[0], C.box[1], C.box[2]), 0.45);
        break;
      case 'empty': case 'dead':
        if (GrabPack.hintTimer <= 0) GrabPack.showHint(act[1] === 'empty' ? 'BREAKER PANEL - the fuse clips are empty. Find a spare fuse in the racks' : 'BACKUP GRID SWITCH - dead. The breaker panel has no fuse');
        sfx('deny', Player.body.pos);
        break;
      case 'grid':
        sfx('lever', V3.set(this.tmp, C.lever[0], C.lever[1], C.lever[2])); sfx('relay', this.tmp); sfx('power', this.tmp);
        this.grid = 1; this.leverT = 0;
        Collapse.start();
        break;
      case 'lift':
        this.ride = 0; Dialogue.clear();
        sfx('doorSlam', Player.body.pos); sfx('lever', Player.body.pos);
        // the gate winch's handle is long gone: the GEAR hand's teeth bite onto the bare spindle and wind it
        LeftHand.crank(1.6); GrabPack.showHint('THE GEAR HAND BITES ONTO THE WINCH - its brass teeth wind the gate shut');
        Dialogue.say('THIMBLE', 'Hold on to something. These old lifts drop a foot before they go up.');
        break;
    }
    return true;
  },

  // ---------------------------------------------------------------- drawing
  // a realistic cartridge fuse at p, its axis along (cos ky, 0, -sin ky): a ribbed ceramic body with an amber
  // glass window down it (the filament inside glows), knurled brass end caps, flat contact blades and a red
  // rating band. glow 0 is a dead fuse
  drawFuse(R, p, ky, glow, s) {
    s = s || 1;
    const ax = Math.cos(ky), az = -Math.sin(ky), P0 = this._f0 || (this._f0 = V3.create()), P1 = this._f1 || (this._f1 = V3.create());
    const at = (k, o, dy) => V3.set(o, p[0] + ax * k * s, p[1] + (dy || 0) * s, p[2] + az * k * s);
    at(-0.085, P0); at(0.085, P1); const body = R.seg('cyl', MAT.porcelain, P0, P1, 0.036 * s); if (body) { body.tint[0] = 0.92; body.tint[1] = 0.88; body.tint[2] = 0.8; }
    for (const k of [-0.06, 0.06]) { at(k - 0.004, P0); at(k + 0.004, P1); R.seg('cyl', MAT.porcelain, P0, P1, 0.0385 * s); }
    at(-0.015, P0); at(0.015, P1); const band = R.seg('cyl', MAT.lining, P0, P1, 0.0375 * s); if (band) { band.tint[0] = 1.3; band.tint[1] = 0.25; band.tint[2] = 0.2; }
    at(0, P0, 0.034); const win = R.trs('box', MAT.screen, P0[0], P0[1], P0[2], ky, 0, 0, 0.12 * s, 0.008 * s, 0.018 * s, false);
    if (win) { win.emis[0] = 2.2 * glow + 0.05; win.emis[1] = 1.2 * glow + 0.03; win.emis[2] = 0.25 * glow; }
    for (const k of [-1, 1]) {
      at(k * 0.085, P0); at(k * 0.112, P1); const c = R.seg('cyl', MAT.copper, P0, P1, 0.042 * s); if (c) { c.tint[0] = 1.5; c.tint[1] = 1.1; c.tint[2] = 0.5; }
      at(k * 0.13, P0); const bl = R.trs('box', MAT.copper, P0[0], P0[1], P0[2], ky, 0, 0, 0.04 * s, 0.032 * s, 0.007 * s, false); if (bl) { bl.tint[0] = 1.5; bl.tint[1] = 1.1; bl.tint[2] = 0.5; }
    }
  },
  // a breaker panel on the wall at p (its back on the wall), facing n: a grey steel box, a hinged door with a
  // wired-glass window (open: 0 shut .. 1 wide), the fuse clips inside (the fuse in them when fit > 0, glowing
  // with live), a throw handle on its side (thrown 0..1) and a lamp (red dead, green live)
  drawPanel(R, p, n, open, fuseIn, live, thrown, t) {
    const Y = this._Y || (this._Y = V3.create(0, 1, 0)), X = V3.cross(this._X || (this._X = V3.create()), Y, n); V3.normalize(X, X);
    const at = (x, y, z, o) => V3.set(o, p[0] + X[0] * x + n[0] * z, p[1] + y, p[2] + X[2] * x + n[2] * z);
    const q = this._q || (this._q = V3.create());
    const put = (mesh, mat, x, y, z, sx, sy, sz, cast) => { const it = R.push(mesh, mat, !!cast); if (it) basisMatrix(it.model, at(x, y, z, q), X, Y, n, sx, sy, sz); return it; };
    // the box and its back plate (the inside, dark)
    const bx = put('box', MAT.steel, 0, 0, 0.1, 0.62, 0.82, 0.2, true); if (bx) { bx.tint[0] = bx.tint[1] = 0.62; bx.tint[2] = 0.66; }
    const ins = put('box', MAT.rubber, 0, 0, 0.201, 0.54, 0.74, 0.004); if (ins) ins.tint[0] = ins.tint[1] = ins.tint[2] = 0.35;
    // the clips: two brass jaws on ceramic stand-offs
    for (const sx of [-1, 1]) {
      put('box', MAT.porcelain, sx * 0.13, 0.04, 0.16, 0.05, 0.07, 0.07);
      const j = put('box', MAT.copper, sx * 0.13, 0.04, 0.2, 0.035, 0.08, 0.03); if (j) { j.tint[0] = 1.4; j.tint[1] = 1.05; j.tint[2] = 0.5; }
    }
    // the fuse in its clips: it comes in from in front of the panel as fuseIn goes 0..1
    if (fuseIn > 0) {
      const k = Math.min(1, fuseIn), e = k * k * (3 - 2 * k);
      at(0, 0.04 + (1 - e) * 0.06, 0.205 + (1 - e) * 0.55, q);
      this.drawFuse(R, q, Math.atan2(-X[2], X[0]), live ? 0.75 + 0.25 * Math.sin(t * 7) : 0.08, 1.05);
    }
    // the door: hinged on its right edge (seen from the front), swinging out toward you
    const th = open * 1.95, hx = 0.31, ca = Math.cos(th), sa = Math.sin(th);
    const dx = hx - ca * 0.31, dz = 0.21 + sa * 0.31;
    const DX = this._DX || (this._DX = V3.create()), DZ = this._DZ || (this._DZ = V3.create());
    V3.set(DX, X[0] * ca + n[0] * -sa, 0, X[2] * ca + n[2] * -sa);
    V3.set(DZ, n[0] * ca + X[0] * sa, 0, n[2] * ca + X[2] * sa);
    const dd = R.push('box', MAT.steel, true); if (dd) { basisMatrix(dd.model, at(dx, 0, dz, q), DX, Y, DZ, 0.62, 0.82, 0.022); dd.tint[0] = dd.tint[1] = 0.66; dd.tint[2] = 0.7; }
    const wq = R.push('box', MAT.screen, false);
    if (wq) {
      V3.set(q, p[0] + X[0] * dx + n[0] * dz + DZ[0] * 0.013, p[1] + 0.12, p[2] + X[2] * dx + n[2] * dz + DZ[2] * 0.013);
      basisMatrix(wq.model, q, DX, Y, DZ, 0.3, 0.26, 0.004);
      const k = live ? 0.35 + 0.1 * Math.sin(t * 4) : 0.04; wq.emis[0] = 0.6 * k; wq.emis[1] = 0.45 * k; wq.emis[2] = 0.15 * k;
    }
    // the throw handle on the side: up (dead) to down (live)
    const ha = (1 - thrown) * 0.9 - 0.45, hy = 0.12;
    at(-0.36, hy, 0.12, q); const piv = R.push('cyl', MAT.rubber, false); if (piv) basisMatrix(piv.model, q, n, Y, X, 0.05, 0.05, 0.05);
    const HY = this._HY || (this._HY = V3.create()); V3.set(HY, 0, Math.cos(ha), 0); const hz = Math.sin(ha);
    V3.set(HY, n[0] * hz, Math.cos(ha), n[2] * hz); V3.normalize(HY, HY);
    const HZ = V3.cross(this._HZ || (this._HZ = V3.create()), X, HY);
    const hd = R.push('box', MAT.paint, true);
    if (hd) { V3.set(q, q[0] + HY[0] * 0.12, q[1] + HY[1] * 0.12, q[2] + HY[2] * 0.12); basisMatrix(hd.model, q, X, HY, HZ, 0.03, 0.24, 0.03); hd.tint[0] = 1.2; hd.tint[1] = 0.25; hd.tint[2] = 0.2; }
    // the lamp over the door
    const lp = put('sphereLow', MAT.screen, 0, 0.47, 0.12, 0.05, 0.05, 0.05);
    if (lp) { if (live) { lp.emis[1] = 2.0; lp.emis[0] = 0.2; } else { const b = Math.sin(t * 5) > 0 ? 2.2 : 0.4; lp.emis[0] = b; lp.emis[1] = 0.08; } }
  },
  submit(vis) {
    if (!vis[8]) return;
    const R = RenderQueue, C = CONTROL, t = Game.time, b = Player.body.pos;
    if (b[0] < 13 && Streaming.current === 8) return;   // (deep in the catacombs: none of this can be seen)
    const ctl = b[2] < -249.4 && b[0] > 14.5 && b[0] < 31.5 || Collapse.holding() && Collapse.phase !== 'stretcher' && Collapse.phase !== 'room';
    if (ctl || this.part === 1) {
      // the breaker panel
      const fit = this.fit, open = fit < 0 ? 0 : fit < 0.5 ? fit / 0.5 : fit < 1.85 ? 1 : fit < 2.3 ? 1 - (fit - 1.85) / 0.45 : 0;
      const fin = fit < 0.5 ? 0 : (fit - 0.5) / 0.8, live = this.grid > 0.05 || fit >= 2.5, thrown = fit < 2.3 ? 0 : Math.min(1, (fit - 2.3) / 0.15);
      const n = V3.set(this.tmp2, 0, 0, -1);
      this.drawPanel(R, V3.set(this.tmp, C.box[0], C.box[1], C.box[2]), n, open, fit < 0 ? 0 : fin, live, thrown, t);
      // the spare fuse in its open drawer, until you take it
      R.trs('box', MAT.steel, C.fuse[0], C.fuse[1] - 0.08, C.fuse[2] - 0.05, 0, 0, 0, 0.6, 0.12, 0.42, true);
      if (!this.fuse) this.drawFuse(R, V3.set(this.tmp, C.fuse[0], C.fuse[1], C.fuse[2]), 0.25, 0.3 + 0.2 * Math.sin(t * 9) * Math.sin(t * 2.3));
      // the racks' lamps: dead, then coming up rack by rack from the panel outward; frost-blue status strips
      const g = this.grid;
      for (let x = C.racksN[0]; x <= C.racksN[1] + 0.01; x += 1) this.rackLights(R, x, -254.74, 1, g, t);
      for (const [a, bb] of C.racksS) for (let x = a; x <= bb + 0.01; x += 1) this.rackLights(R, x, -250.46, -1, g, t);
      // the grid switch on the terminal: a big knife switch, thrown when the grid goes
      const L = C.lever, up = this.leverT === undefined ? 0 : Math.min(1, (this.leverT += 1 / 60) * 4);
      const ang = -0.9 + up * 1.8;
      R.trs('box', MAT.rubber, L[0] - 0.12, L[1], L[2], 0, 0, 0, 0.22, 0.1, 0.36, true);
      const hd = R.trs('box', MAT.paint, L[0] + 0.02 + Math.sin(ang) * 0.1, L[1] + 0.06 + Math.cos(ang) * 0.1, L[2], 0, 0, -ang, 0.035, 0.22, 0.2, true);
      if (hd) { hd.tint[0] = 1.25; hd.tint[1] = 0.22; hd.tint[2] = 0.16; }
      const lit = R.trs('sphereLow', MAT.screen, L[0] - 0.12, L[1] + 0.07, L[2] - 0.22, 0, 0, 0, 0.035, 0.035, 0.035, false);
      if (lit) { if (g >= 1) { lit.emis[1] = 2.2; lit.emis[2] = 0.4; } else lit.emis[0] = 0.4; }
      // the terminal's own little green screens
      for (const z of [-253.6, -251.6]) { const s = R.trs('box', MAT.screen, 16.0, 1.25, z, 0, 0, 0, 0.02, 0.3, 0.45, false); if (s && g > 0.3) { s.emis[1] = 0.5 * g + 0.1 * Math.sin(t * 13 + z); s.emis[0] = 0.08; } }
      this.drawMonitor(R, t);
    }
    // the freight lift in the ward store: a scissor gate on the north wall and its call panel
    if (b[0] > 33 && b[2] < -239) {
      const P = C.lift;
      for (let i = 0; i < 9; i++) { const x = 38.4 + i * 0.27; R.trs('box', MAT.rustIron, x, 1.3, -251.92, 0, 0, 0, 0.03, 2.5, 0.03, false); }
      for (const y of [0.1, 2.5]) R.trs('box', MAT.rustIron, 39.5, y, -251.92, 0, 0, 0, 2.3, 0.06, 0.06, false);
      R.trs('box', MAT.steel, P[0] + 1.35, P[1], -251.9, 0, 0, 0, 0.22, 0.34, 0.1, false);
      const lp = R.trs('sphereLow', MAT.screen, P[0] + 1.35, P[1] + 0.08, -251.84, 0, 0, 0, 0.04, 0.04, 0.04, false);
      if (lp) { if (Ward.flags.blast) lp.emis[1] = 1.6 + 0.4 * Math.sin(t * 4); else lp.emis[0] = 0.5; }
    }
  },
  rackLights(R, x, z, dir, g, t) {
    // this rack's turn to wake: the sweep runs out from the breaker panel
    const k = clamp(g * 3.2 - Math.abs(x - CONTROL.box[0]) * 0.22, 0, 1);
    for (let i = 0; i < 4; i++) {
      const y = 0.55 + i * 0.48, blink = Math.sin(t * (3 + ((x * 7 + i * 3) % 5)) + x * 2 + i) > -0.2 ? 1 : 0.25;
      const it = R.trs('box', MAT.screen, x - 0.28, y, z + dir * 0.012, 0, 0, 0, 0.18, 0.025, 0.012, false);
      if (it) { const e = k * blink; it.emis[0] = i === 3 ? 1.4 * e : 0.12 * e; it.emis[1] = i === 3 ? 0.3 * e : 1.1 * e; it.emis[2] = i === 3 ? 0.1 * e : 1.6 * e; }
    }
    const st = R.trs('box', MAT.screen, x + 0.12, 1.4, z + dir * 0.012, 0, 0, 0, 0.42, 1.6, 0.008, false);
    if (st) { const e = k * (0.18 + 0.06 * Math.sin(t * 2 + x)); st.emis[1] = 0.35 * e; st.emis[2] = 0.7 * e; }
  },
  // the monolithic monitor: dark glass, then red and blue snow when the grid comes up, then his face while
  // he talks (it tears back to snow between lines and while the overload blows)
  drawMonitor(R, t) {
    const M = CONTROL.screen, m = this.m;
    const harlan = typeof Cast !== 'undefined' && Cast.screen, cur = Dialogue.current;
    const talking = cur && (cur.speaker === 'USHER' || cur.speaker === 'HARLAN');
    const boom = Collapse.phase === 'boom';
    let asset = null;
    if (this.grid > 0.85) {
      if (typeof Ward !== 'undefined') Ward.initStatic();
      const tear = boom ? Math.sin(t * 37) > 0.1 : Collapse.phase === 'overload' && Math.sin(t * 11) > 0.93;
      asset = (talking || Collapse.phase === 'overload') && !tear && harlan ? harlan : Ward.snow;
    }
    if (!asset) { R.trs('box', MAT.screen, M.x - 0.01, M.y, M.z, 0, 0, 0, 0.01, M.h, M.w, false); return; }
    V3.set(this.tmp, M.x, M.y, M.z);
    basisMatrix(m, this.tmp, [0, 0, 1], [0, 1, 0], [-1, 0, 0], M.w, M.h, 1);
    AssetQueue.push(asset, m, false);
  }
};
