// =====================================================================================
// SYSTEM CONTROL (the chapter's opening, the way it first played - brought back at the player's call): a new
// game opens in the factory's system control room, sealed off north of the Ward's corridor. The overload is
// the only way out of it.
//   THE ROOM: down the north wall a row of fourteen dark SYSTEM CONTROL cabinets - a SECTOR plate on each, a
//     keypad, two rows of lamps, vents and a handle. One stands open: a fluorescent tube inside, the Gaze
//     computer (the player's model: a beige CRT and its keyboard) on a shelf run out past the front, and in the
//     bay below it the backup grid's red CLOSE lever. The factory grid board on the west wall; the operators' desks and the breaker panel (its fuse
//     clips empty) on the south wall; a spare fuse buzzing in a drawer pulled out of one of the cabinets.
//   THE GRID: take the fuse and fit it in the breaker panel. The cabinets wake one at a time and the CRT shows
//     the system's eye - blue, and it watches you. Then throw the lever with a hand (fire, hold, pull back).
//   THE OVERLOAD (Collapse.overload runs the script, this draws it): the eye stops on you; snow; Harlan's face.
//     "Well now. This is a rather interesting turn of events." Mr. Morsel shouts back at him. "Forcing a system
//     overload. Three... two..." Every lamp goes red, the cabinets spit sparks, the tubes burst, the CRT blows,
//     the ceiling comes down. Black - and you come round strapped to a gurney in the Ward's corridor.
// No GrabPack is lost anywhere in it: you keep both hands throughout.
// =====================================================================================
const CONTROL = {
  room: [15, -256.2, 31, -249.4, 4.0],              // x0, z0, x1, z1, height
  spawn: [29.4, -252.4, Math.PI / 2],               // the east end, looking down the room (west)
  cab: { x0: 16, n: 14, w: 1.0, d: 0.6, h: 2.35, open: 7, drawer: 1 },   // the cabinet row along the north wall
  crt: [23.49, 1.56, -255.76],                      // the middle of the CRT's glass (faces south)
  crt0: [23.5, 1.37, -255.64],                      // (the drawn stand-in CRT's glass, until the Gaze model loads)
  gaze: [23.5, 1.15, -255.74, 0.63],                 // the Gaze model on the shelf: middle of its base, and its height
  lever: [23.5, 0.44, -256.16],                     // the backup grid lever, on the open cabinet's back wall
  panel: [26.6, 1.45, -249.4],                      // the breaker panel on the south wall (faces north)
  fuse: [17.5, 0.64, -255.36],                      // the spare fuse, in the drawer pulled out of cabinet 2
  view: [23.5, 1.6, -253.75],                       // where the view is drawn to for the overload
  board: [15.0, 2.05, -252.8],                      // the factory grid board on the west wall (faces east)
  // Mr. Morsel: by you at the start; by the breaker panel once you have the fuse; by the open cabinet once the
  // grid is up (he stays there for the overload)
  morsel: [[28.2, -251.2], [25.4, -250.5], [22.05, -253.95]]
};

const Control = {
  stage: 0, fitT: -1, wakeT: -1, hasFuse: false, hack: 0, hackT: 0, red: 0, boomT: -1, said: {},
  lever: null, tubes: [], cabTube: null, crtLight: null, fuseLight: null, panelLight: null,
  eye: { x: 0, y: 0, tx: 0, ty: 0, blink: 1, dil: 1, nextT: 0, lock: 0 }, gTo: null, gFace: null,
  crtCv: null, crtC: null, small: null, smallC: null, assets: null,
  op: -1, falls: [], camK: 0, cam0: V3.create(), lookK: V3.create(), paintAt: -1, kx: V3.create(-1, 0, 0), ky: V3.create(0, -0.08, -1), kz: V3.create(0, -1, 0.08),
  tmp: V3.create(), tmp2: V3.create(), N: V3.create(0, 0, 1), S: V3.create(0, 0, -1), E: V3.create(1, 0, 0), p: V3.create(),

  // ---------------------------------------------------------------- build (Ward.build calls this)
  build(L) {
    const S = 0, C = CONTROL, [x0, z0, x1, z1, h] = C.room, K = C.cab, zf = z0 + K.d;
    L.room(S, x0, z0, x1, z1, h, MAT.concrete, MAT.concrete, MAT.concrete, {}, SURFACE.CONCRETE);
    // a dark dado round the walls, a teal stripe over it; the raised-floor grating down the aisle
    L.geom(S, x0, 0, z1 - 0.03, x1, 1.1, z1, MAT.steel);
    L.geom(S, x0, 1.1, z1 - 0.035, x1, 1.16, z1, MAT.clothTeal);
    L.geom(S, x0, 0, z0, x0 + 0.03, 1.1, z1, MAT.steel); L.geom(S, x1 - 0.03, 0, z0, x1, 1.1, z1, MAT.steel);
    L.geom(S, x0 + 0.03, 1.1, z0, x0 + 0.035, 1.16, z1, MAT.clothTeal); L.geom(S, x1 - 0.035, 1.1, z0, x1 - 0.03, 1.16, z1, MAT.clothTeal);
    L.geom(S, 15.3, 0, -254.7, 30.7, 0.015, -250.9, MAT.grating);
    // the cabinets: thirteen shut ones (solid) and the open one (a hollow bay with its door swung back)
    for (let i = 0; i < K.n; i++) {
      const a = K.x0 + i * K.w, b = a + K.w;
      if (i === K.open) continue;
      L.solid(S, a + 0.012, 0, z0, b - 0.012, K.h, zf, MAT.steel, SURFACE.METAL);
      L.geom(S, a + 0.012, 0, zf, b - 0.012, 0.09, zf + 0.006, MAT.rubber);
    }
    {
      const a = K.x0 + K.open * K.w, b = a + K.w;
      L.solid(S, a, 0, z0, b, 0.06, zf, MAT.steel, SURFACE.METAL);
      L.solid(S, a, 0, z0, b, K.h, z0 + 0.04, MAT.steel, SURFACE.METAL);
      L.solid(S, a, 0, z0, a + 0.03, K.h, zf, MAT.steel, SURFACE.METAL);
      L.solid(S, b - 0.03, 0, z0, b, K.h, zf, MAT.steel, SURFACE.METAL);
      L.solid(S, a, K.h - 0.03, z0, b, K.h, zf, MAT.steel, SURFACE.METAL);
      // the shelf, run out past the cabinet's front so the computer and its keyboard both sit on it
      L.geom(S, a + 0.03, 1.12, z0 + 0.04, b - 0.03, 1.15, zf + 0.26, MAT.steel);
      L.geom(S, a + 0.03, 1.07, zf + 0.22, b - 0.03, 1.12, zf + 0.26, MAT.steel);
      // the door, swung back square against its hinges on the left
      L.solid(S, a - 0.045, 0.03, zf, a - 0.005, K.h - 0.03, zf + K.w - 0.04, MAT.steel, SURFACE.METAL);
    }
    // the cornice along the top of the row, and the cable tray over it
    L.geom(S, K.x0 - 0.02, K.h, z0, K.x0 + K.n * K.w + 0.02, K.h + 0.09, zf + 0.025, MAT.steel);
    L.geom(S, x0, h - 0.62, z0 + 0.05, x1, h - 0.57, z0 + 0.7, MAT.grating);
    for (let x = 16.4; x < 30.5; x += 2.1) L.geom(S, x, K.h + 0.09, z0 + 0.3, x + 0.06, h - 0.62, z0 + 0.36, MAT.cable);
    // the drawer pulled out of cabinet 2, with the spare fuse in it
    {
      const a = K.x0 + K.drawer * K.w;
      L.solid(S, a + 0.08, 0.42, zf, a + K.w - 0.08, 0.6, zf + 0.42, MAT.steel, SURFACE.METAL);
      L.geom(S, a + 0.11, 0.6, zf + 0.03, a + K.w - 0.11, 0.61, zf + 0.39, MAT.rubber);
    }
    // the operators' desks on the south wall (their monitors dead), two chairs, one knocked over
    L.desk(S, 18.0, z1 - 0.5, false); L.desk(S, 20.4, z1 - 0.5, false);
    L.geom(S, 17.75, 0.45, -251.25, 18.25, 0.5, -250.75, MAT.rubber); L.geom(S, 17.75, 0.5, -250.8, 18.25, 0.95, -250.74, MAT.rubber);
    L.geom(S, 17.97, 0, -251.03, 18.03, 0.45, -250.97, MAT.steel);
    L.geom(S, 20.9, 0.0, -251.6, 21.4, 0.06, -251.1, MAT.rubber); L.geom(S, 21.35, 0.0, -251.62, 21.85, 0.45, -251.56, MAT.rubber);
    // papers spilled off the desk; cable bundles snaking from the cabinets across the floor
    for (const [x, z, r] of [[19.2, -250.9, 0.3], [19.6, -251.3, 1.1], [20.1, -251.0, 2.0], [22.2, -252.1, 0.7]]) L.geom(S, x - 0.11, 0.016, z - 0.15, x + 0.11, 0.02, z + 0.15, MAT.porcelain);
    L.geom(S, 24.4, 0.0, -255.55, 24.5, 0.05, -252.2, MAT.cable); L.geom(S, 24.4, 0.0, -252.3, 26.4, 0.05, -252.2, MAT.cable);
    L.geom(S, 26.35, 0.0, -252.25, 26.45, 0.05, -249.6, MAT.cable);
    L.geom(S, 19.6, 0.0, -255.55, 19.7, 0.05, -253.0, MAT.cable);
    // pipes along the ceiling, a duct over the desks
    L.pipeX(S, x0, x1, h - 0.22, z1 - 0.3, 0.08, MAT.rustIron);
    L.pipeX(S, x0, x1, h - 0.4, z1 - 0.55, 0.05, MAT.steel);
    L.geom(S, x0, h - 0.5, z1 - 1.5, x1, h - 0.1, z1 - 0.9, MAT.steel);
    // the way in, at the east end: a steel door, jammed and buckled in its frame
    L.geom(S, x1 - 0.06, 0, -253.55, x1, 2.45, -251.45, MAT.rustIron);
    L.geom(S, x1 - 0.1, 2.45, -253.7, x1, 2.6, -251.3, MAT.steel);
    L.geom(S, x1 - 0.1, 0, -253.7, x1, 2.45, -253.55, MAT.steel); L.geom(S, x1 - 0.1, 0, -251.45, x1, 2.45, -251.3, MAT.steel);
    // the factory grid board on the west wall
    L.geom(S, x0, 1.15, -254.45, x0 + 0.07, 2.95, -251.15, MAT.steel);
    // the light: cold, dim and stuttering until the grid comes up
    this.tubes = [18.6, 23.0, 27.4].map((x, i) => L.light(S, x, h - 0.15, -252.9, [0.62, 0.76, 1.0], 0.5, 9, i === 1 ? 3 : 0, 'tubeX', 0.22));
    this.cabTube = L.light(S, 23.5, 2.05, -255.8, [0.78, 0.88, 1.0], 0.6, 3.0, 3, 'none', 0.12);
    // (the screen's spill on the room: out in front of the glass, no halo of its own over the picture)
    this.crtLight = L.light(S, 23.5, 1.5, -254.85, [0.25, 0.5, 1.0], 0, 2.8, 0, 'none', 0);
    this.fuseLight = L.light(S, C.fuse[0], 0.95, -255.15, LIGHTING.hazardColor, 0.7, 2.2, 0, 'none', 0.2);
    this.panelLight = L.light(S, C.panel[0], 2.75, -249.75, LIGHTING.hazardColor, 1.2, 5, 0, 'cage', 0.3);
    for (const l of [...this.tubes, this.cabTube, this.crtLight, this.panelLight]) l.col0 = Float32Array.from(l.color);
    // the backup grid lever in the open cabinet's lower bay: stuck fast until the grid has power
    const P = C.lever;
    this.lever = L.lever(S, P[0], P[1], P[2], 0, 1, 'CONTROL_GRID');
    this.lever.stuck = () => this.stage < 4;
    this.lever.capHint = () => {
      GrabPack.showHint('IT WON\'T MOVE - the grid is dead. Fit a fuse in the BREAKER PANEL first.');
      this.say('stuck', 'THIMBLE', 'It\'s locked out, bud. No juice, no switch. We need that fuse in the panel first.');
    };
  },

  // ---------------------------------------------------------------- the story
  reset() {
    this.stage = 0; this.fitT = -1; this.wakeT = -1; this.hasFuse = false; this.hack = 0; this.hackT = 0; this.red = 0; this.boomT = -1;
    this.said = {}; this.op = -1; this.gTo = null; this.gFace = null; this.falls.length = 0; this.camK = 0; this.blown = false;
    const E = this.eye; E.x = E.y = E.tx = E.ty = 0; E.blink = 1; E.dil = 1; E.nextT = 0; E.lock = 0;
    if (this.lever) { this.lever.pulled = false; this.lever.wrench = 0; this.lever.angle = LEVER_UP; this.lever.grab = null; }
    this.lights(0);
  },
  on() { return this.stage > 0 && this.stage < 6; },
  say(id, who, line) { if (this.said[id]) return; this.said[id] = true; Dialogue.say(who, line); },
  // a new game (Collapse.start): on your feet at the east end, Mr. Morsel beside you
  begin() {
    this.reset(); this.stage = 1;
    const C = CONTROL;
    V3.set(this.tmp, C.spawn[0], 0, C.spawn[1]);
    Player.reset(this.tmp, C.spawn[2]);
    const P = typeof Cast !== 'undefined' && Cast.plush;
    if (P) { const m = C.morsel[0]; P.mode = 'REUNION'; P.hidden = false; V3.set(P.pos, m[0], 0, m[1]); P.sector = 0; P.yaw = Math.PI / 2 + 0.5; P.walk = 0; P.wave = 0; }
    this.objective();
    // the game opens in the dark on Harlan's voice; the dead monitor flickers up with his face, and goes dead again
    this.op = 0;
    Dialogue.say('USHER', 'Well now. This is a rather interesting turn of events.', DLG_HOLD);
    Dialogue.say('THIMBLE', '(whispering) ...You heard that too, right, bud? The speakers in here have been dead for years.');
    Dialogue.say('THIMBLE', '(whispering) This is it. The mainframe core. Every door, every lift, every light on this level runs through this room.');
    Dialogue.say('THIMBLE', 'The backup grid\'s dead, though. Somebody pulled the fuse out of the breaker panel. There are always spares in the racks - listen for the buzz.', DLG_WALK);
  },
  objective() {
    const s = this.stage;
    UI.setObjective(s === 1 ? 'SYSTEM CONTROL. The backup grid is dead: find a spare FUSE in the cabinets (listen for the buzz) and fit it in the BREAKER PANEL on the south wall.'
      : s === 2 || s === 3 ? 'SYSTEM CONTROL. Fit the FUSE in the BREAKER PANEL on the south wall.'
      : 'SYSTEM CONTROL. Throw the red BACKUP GRID lever in the open cabinet: fire a hand at its grip, hold, and pull back.');
  },
  // [E] things (Ward.use asks; near(p, r) is "close enough and looking at it")
  act(near) {
    if (this.stage === 1 && near(CONTROL.fuse, 2.0)) return ['[E] TAKE THE FUSE', 'ctlFuse'];
    const pn = V3.set(this.tmp2, CONTROL.panel[0], CONTROL.panel[1], CONTROL.panel[2] - 0.15);
    if ((this.stage === 1 || this.stage === 2) && near(pn, 2.3)) return this.stage === 2 ? ['[E] FIT THE FUSE IN THE BREAKER PANEL', 'ctlFit'] : ['[E] CHECK THE BREAKER PANEL', 'ctlPanel'];
    return null;
  },
  use(id) {
    const C = CONTROL;
    if (id === 'ctlFuse') {
      this.stage = 2; this.hasFuse = true; this.fuseLight.base = 0;
      sfx('pickup', V3.set(this.tmp, C.fuse[0], C.fuse[1], C.fuse[2])); sfx('fuseHum', this.tmp);
      GrabPack.showHint('FUSE taken.');
      Dialogue.say('THIMBLE', 'That\'s a good one! Glass is clean. Breaker panel\'s on the south wall.');
      this.walkMorsel(1); this.objective();
    } else if (id === 'ctlPanel') {
      sfx('click', V3.set(this.tmp, C.panel[0], C.panel[1], C.panel[2]));
      GrabPack.showHint('The fuse clips are empty. There\'s a spare in the cabinets somewhere - listen for the buzz.');
    } else if (id === 'ctlFit') {
      this.stage = 3; this.fitT = 0; this.hasFuse = false;
      sfx('lockerOpen', V3.set(this.tmp, C.panel[0], C.panel[1], C.panel[2]));
    }
  },
  // Mr. Morsel walks to his next spot (down the open aisle, which nothing stands in)
  walkMorsel(i) { const m = CONTROL.morsel[i]; this.gTo = [m[0], m[1]]; },

  // ---------------------------------------------------------------- the lights
  // 0 dead (the tubes at a stutter, the cabinet tube on its battery), 1 live, then the overload's red and dark
  lights(mode) {
    const T = this.tubes;
    if (!T.length) return;
    const col = (l, r, g, b) => { l.color[0] = l.col0[0] * r; l.color[1] = l.col0[1] * g; l.color[2] = l.col0[2] * b; };
    for (const l of [...T, this.cabTube, this.crtLight, this.panelLight]) { col(l, 1, 1, 1); l.flicker = 0; }
    if (mode === 0) { T.forEach((l, i) => { l.base = i === 1 ? 0.7 : 0.4; l.flicker = i === 1 ? 3 : 0; }); this.cabTube.base = 0.6; this.cabTube.flicker = 3; this.crtLight.base = 0; this.panelLight.base = 1.2; if (this.fuseLight) this.fuseLight.base = 0.7; }
    else if (mode === 1) { T.forEach(l => { l.base = 2.6; }); this.cabTube.base = 0.9; this.crtLight.base = 0.7; this.panelLight.base = 0.3; }
  },

  // ---------------------------------------------------------------- every frame (Collapse.update)
  update(dt) {
    if (!this.on()) return;
    const C = CONTROL, t = Game.time, P = typeof Cast !== 'undefined' && Cast.plush;
    if (this.op >= 0) this.opening(dt);
    // the fuse buzzes in its drawer
    if (this.stage === 1 && Math.floor(t * 0.9) !== Math.floor((t - dt) * 0.9)) sfx('fuseHum', V3.set(this.tmp, C.fuse[0], C.fuse[1], C.fuse[2]));
    // fitting it: the door swings open, the fuse goes into its clips, the door shuts, the handle throws - live
    if (this.fitT >= 0) {
      const f0 = this.fitT; this.fitT += dt;
      const pp = V3.set(this.tmp, C.panel[0], C.panel[1], C.panel[2] - 0.1);
      if (f0 < 0.75 && this.fitT >= 0.75) sfx('clamp', pp);
      if (f0 < 1.6 && this.fitT >= 1.6) sfx('lockerClose', pp);
      if (f0 < 2.0 && this.fitT >= 2.0) { sfx('lever', pp); sfx('power', pp); Particles.burst(pp, 8, 'spark'); Player.addTrauma(0.12); }
      if (this.fitT >= 2.3) { this.fitT = -1; this.stage = 4; this.wakeT = 0; this.lights(1); this.objective(); this.walkMorsel(2); Dialogue.say('THIMBLE', '(the racks roar up around you) Listen to that! She\'s waking up! Now the big switch on the terminal, under the monitor. Throw it and every door down here opens.'); }
    }
    // the cabinets wake one at a time, east to west; the CRT last of all, and its eye opens
    if (this.wakeT >= 0) {
      const w0 = this.wakeT; this.wakeT += dt;
      for (let i = 0; i < C.cab.n; i++) {
        const at = (C.cab.n - 1 - i) * 0.16;
        if (w0 < at && this.wakeT >= at) sfx('relay', V3.set(this.tmp, C.cab.x0 + (i + 0.5) * C.cab.w, 1.8, -255.5));
      }
      if (w0 < 2.4 && this.wakeT >= 2.4) { sfx('staticBurst', V3.set(this.tmp, C.crt[0], C.crt[1], C.crt[2])); sfx('servoWhine', this.tmp); }
    }
    this.updateEye(dt);
    // Mr. Morsel to his spot, then turned to you (or to the screen, once Harlan is on it)
    if (P && !P.hidden) {
      P.sector = 0;
      if (this.gTo) {
        const dx = this.gTo[0] - P.pos[0], dz = this.gTo[1] - P.pos[2], d = Math.hypot(dx, dz);
        if (d < 0.05) { this.gTo = null; P.walk = 0; }
        else { const st = Math.min(d, dt * 1.5); P.pos[0] += dx / d * st; P.pos[2] += dz / d * st; P.yaw += wrapAngle(Math.atan2(-dx, -dz) - P.yaw) * Math.min(1, dt * 8); P.walk = 1; }
      } else {
        const tg = this.hack >= 1 ? C.crt : Player.eyePos;
        P.yaw += wrapAngle(Math.atan2(-(tg[0] - P.pos[0]), -(tg[2] - P.pos[2])) - P.yaw) * Math.min(1, dt * 2.5);
        P.walk = 0;
      }
    }
    // the overload
    if (this.stage === 5) this.updateOverload(dt);
  },
  // the first thing in the game: a dead room, a dead screen, and him on it for as long as his one line lasts
  opening(dt) {
    const C = CONTROL, o0 = this.op, o = (this.op += dt), at = s => o0 < s && o >= s, c = V3.set(this.tmp, C.crt[0], C.crt[1], C.crt[2]), cur = Dialogue.current, l = this.crtLight;
    // close on the screen, creeping closer; when he is gone the view falls back to your own eyes across the room
    if (!Cine.holding()) { Cine.cut(V3.set(this.tmp2, C.crt[0] + 0.16, C.crt[1] - 0.05, C.crt[2] + 1.02), c); Cine.fov = 52; Cine.setLight(0, 0); }
    const k = smoothstep(0, 6.5, o); V3.set(Cine.eye, C.crt[0] + 0.16 - 0.12 * k, C.crt[1] - 0.05 + 0.035 * k, C.crt[2] + 1.02 - 0.42 * k);
    const [y, p] = Cine.aim(Cine.eye, c); Cine.yaw = y + 0.006 * Math.sin(o * 0.9); Cine.pitch = p + 0.004 * Math.sin(o * 1.3 + 1);
    if (this.hack) this.hackT += dt;
    if (at(1.1)) { this.hack = 1; this.hackT = 0; l.base = 1.4; l.color[0] = l.color[1] = l.color[2] = 0.9; sfx('staticBurst', c); }
    if (at(1.75)) { this.hack = 2; this.hackT = 0; l.color[0] = 0.9; l.color[1] = 0.85; l.color[2] = 1.0; sfx('usherGlitch', c); }
    if (Input.justPressed.has('Enter') || Input.padJust(1)) Dialogue.skip();
    if (o > 2.4 && this.hack === 2 && (!cur || cur.speaker !== 'USHER') || o > 12) this.openingOver();
  },
  openingOver() {
    if (this.op < 0) return;
    const c = V3.set(this.tmp, CONTROL.crt[0], CONTROL.crt[1], CONTROL.crt[2]), l = this.crtLight;
    this.op = -1; this.hack = 0; this.hackT = 0; l.base = 0; for (let i = 0; i < 3; i++) l.color[i] = l.col0[i];
    sfx('usherGlitch', c); sfx('click', c); Cine.release(1.5);
  },
  // the system's eye: it wanders, glances, now and then fixes on you; once the grid is thrown it stops on you
  updateEye(dt) {
    const E = this.eye, t = Game.time, C = CONTROL;
    if (this.wakeT < 2.4) return;
    E.blink = Math.max(0, E.blink - dt * 2.2);
    E.nextT -= dt;
    const eye = Player.eyePos, dx = eye[0] - C.crt[0], dy = eye[1] - C.crt[1], dz = eye[2] - C.crt[2], d = Math.hypot(dx, dy, dz) || 1;
    const lx = clamp(dx / d * 1.6, -1, 1), ly = clamp(dy / d * 1.6, -1, 1);
    if (E.lock > 0 || this.stage >= 5) { E.tx = lx; E.ty = ly; }
    else if (E.nextT <= 0) {
      // a new glance: at you more often the nearer you are
      const at = gameRng() < (d < 4 ? 0.7 : 0.35);
      E.tx = at ? lx : (gameRng() * 2 - 1) * 0.9; E.ty = at ? ly : (gameRng() * 2 - 1) * 0.6;
      E.nextT = 0.6 + gameRng() * 1.6;
      if (gameRng() < 0.15) E.blink = 1;
    }
    const k = Math.min(1, dt * (this.stage >= 5 ? 14 : 7));
    E.x += (E.tx - E.x) * k; E.y += (E.ty - E.y) * k;
    E.dil = damp(E.dil, this.stage >= 5 ? 0.55 : 0.9 + 0.12 * Math.sin(t * 0.7), 3, dt);
  },
  // Collapse.overload's cues
  cue(what) {
    const C = CONTROL, c = V3.set(this.tmp, C.crt[0], C.crt[1], C.crt[2]);
    if (what === 'surge') {
      this.stage = 5; this.camK = 0; V3.copy(this.cam0, Renderer.camPos);
      V3.set(this.lookK, Renderer.camPos[0] + Renderer.camFwd[0] * 3, Renderer.camPos[1] + Renderer.camFwd[1] * 3, Renderer.camPos[2] + Renderer.camFwd[2] * 3);
      for (const l of this.tubes) l.base = 3.4;
      sfx('overload', c); Player.addTrauma(0.2);
      this.gTo = null; const P = Cast.plush; if (P) { const m = C.morsel[2]; V3.set(P.pos, m[0], 0, m[1]); }
    } else if (what === 'stare') { this.eye.lock = 1; this.eye.blink = 0; sfx('servoWhine', c); }
    else if (what === 'snow') { this.hack = 1; this.hackT = 0; sfx('staticBurst', c); sfx('usherGlitch', c); this.crtLight.base = 1.4; }
    else if (what === 'face') {
      this.hack = 2; this.hackT = 0; sfx('staticBurst', c);
      const l = this.crtLight; l.color[0] = 0.9; l.color[1] = 0.85; l.color[2] = 1.0;
    } else if (what === 'count') { this.red = 0.0001; sfx('protoKlaxon', c); }
    else if (what === 'boom') { this.boomT = 0; }
    else if (what === 'dark') { this.stage = 6; for (const l of [...this.tubes, this.cabTube, this.crtLight, this.panelLight]) l.base = 0; }
  },
  // the overload: red creeping cabinet to cabinet while he counts, then the blast and the ceiling coming down
  updateOverload(dt) {
    const C = CONTROL, t = Game.time;
    if (this.hack) this.hackT += dt;
    if (this.red > 0 && this.boomT < 0) {
      this.red = Math.min(1, this.red + dt * 0.28);
      const k = this.red;
      for (const l of this.tubes) { l.color[0] = l.col0[0] * (1 + k * 2.2); l.color[1] = l.col0[1] * (1 - k * 0.8); l.color[2] = l.col0[2] * (1 - k * 0.88); l.flicker = k > 0.6 ? 3 : 0; }
      this.panelLight.base = 1.2 + 1.6 * k; this.panelLight.flicker = 3;
      if (Math.floor(t * 1.4) !== Math.floor((t - dt) * 1.4)) sfx('protoKlaxon', V3.set(this.tmp, 23, 3, -252.8));
      if (gameRng() < dt * 6 * k) { const i = (gameRng() * C.cab.n) | 0; Particles.burst(V3.set(this.tmp, C.cab.x0 + (i + 0.3 + gameRng() * 0.4) * C.cab.w, 1.6 + gameRng() * 0.6, -255.55), 5, 'spark'); sfx('shock', this.tmp, { vol: 0.35 }); }
      Player.addTrauma(dt * 0.25 * k);
    }
    if (this.boomT >= 0) {
      const b0 = this.boomT; this.boomT += dt;
      // the blast: the CRT goes, the tubes burst one after another, every cabinet spits
      if (b0 === 0) {
        V3.set(this.tmp, C.crt[0], C.crt[1], C.crt[2] + 0.1);
        sfx('blast', this.tmp); sfx('glassShatter', this.tmp); sfx('shock', this.tmp); Particles.burst(this.tmp, 30, 'spark'); Particles.burst(this.tmp, 14, 'debris');
        this.blown = true; this.hack = 3; this.cabTube.base = 0;
        // (the set burns: an orange flicker from the shelf lights what comes down)
        { const l = this.crtLight; l.color[0] = 1.6; l.color[1] = 0.55; l.color[2] = 0.12; l.base = 3.2; l.radius = 6; l.flicker = 3; }
        Cine.shake = Math.max(Cine.shake, 1.0); Player.addTrauma(0.8);
        for (const l of this.tubes) { l.color[0] = 1.0; l.color[1] = 0.12; l.color[2] = 0.06; }
        // what comes down: tray, panels, a tube fixture, straight over where you stand
        const v = C.view;
        this.falls = [[v[0] - 0.7, v[2] - 0.6, 0.15, 1.2, 0.05, 0.6], [v[0] + 0.8, v[2] + 0.2, 0.35, 0.9, 0.06, 0.9], [v[0] - 0.1, v[2] + 0.35, 0.75, 1.4, 0.07, 1.1], [v[0] + 0.15, v[2] - 0.05, 1.25, 1.8, 0.1, 1.6]]
          .map(([x, z, at, w, th, d]) => ({ x, z, at, w, th, d, y: C.room[4] - 0.1, v: 0, rot: gameRng() * 0.6 - 0.3, hit: false }));
      }
      for (let i = 0; i < 3; i++) {
        const at = 0.15 + i * 0.22;
        if (b0 < at && this.boomT >= at) { const l = this.tubes[i]; V3.set(this.tmp, l.pos[0], l.pos[1], l.pos[2]); sfx('glassShatter', this.tmp); Particles.burst(this.tmp, 18, 'spark'); l.base = 0; }
      }
      for (let i = 0; i < C.cab.n; i++) {
        const at = 0.05 + Math.abs(i - C.cab.open) * 0.07;
        if (b0 < at && this.boomT >= at) { V3.set(this.tmp, C.cab.x0 + (i + 0.5) * C.cab.w, 1.9, -255.5); Particles.burst(this.tmp, 10, 'spark'); if (i % 3 === 0) sfx('shock', this.tmp); }
      }
      this.panelLight.base = this.boomT < 2.0 ? 3.0 * (Math.sin(t * 23) > 0 ? 1 : 0.15) : 0;
      for (const f of this.falls) {
        if (this.boomT < f.at) continue;
        if (!f.hit) {
          f.v += 9.8 * dt; f.y -= f.v * dt;
          if (f.y <= 0.05) { f.y = 0.05; f.hit = true; V3.set(this.tmp, f.x, 0.1, f.z); sfx('metalHit', this.tmp); Particles.burst(this.tmp, 12, 'debris'); Cine.shake = Math.max(Cine.shake, 0.6); }
          if (f.y < 1.9 && !f.near) { f.near = true; Particles.burst(V3.set(this.tmp, f.x, f.y, f.z), 6, 'debris'); }
        }
      }
      if (b0 < 0.4 && this.boomT >= 0.4) sfx('grind', V3.set(this.tmp, C.view[0], 3.6, C.view[2]));
    }
  },
  // the view while the scene has you: drawn from where you stood up to the open cabinet, on the screen; round
  // to Mr. Morsel while he shouts back at it; up at the ceiling as it comes down
  camera(dt) {
    const C = CONTROL;
    this.camK = Math.min(1, this.camK + dt * 0.55);
    const e = this.camK * this.camK * (3 - 2 * this.camK);
    const eye = V3.lerp(this.tmp, this.cam0, V3.set(this.tmp2, C.view[0], C.view[1], C.view[2]), e);
    const cur = Dialogue.current, P = typeof Cast !== 'undefined' && Cast.plush;
    let tx = C.crt[0], ty = C.crt[1] + 0.03, tz = C.crt[2];
    if (cur && cur.speaker === 'THIMBLE' && P && !P.hidden && this.boomT < 0) { tx = tx * 0.45 + P.pos[0] * 0.55; ty = ty * 0.45 + 0.75 * 0.55; tz = tz * 0.45 + P.pos[2] * 0.55; }
    if (this.boomT >= 0) { const k = Math.min(1, this.boomT / 0.7); tx += (C.view[0] + 0.1 - tx) * k * 0.8; ty += (C.room[4] - ty) * k; tz += (C.view[2] - 0.4 - tz) * k * 0.8; }
    const L = this.lookK, k = Math.min(1, dt * (this.boomT >= 0 ? 5 : 2.2));
    L[0] += (tx - L[0]) * k; L[1] += (ty - L[1]) * k; L[2] += (tz - L[2]) * k;
    // knocked down at the end: the view drops toward the floor as the last panel comes at it
    if (this.boomT > 1.2) { const k2 = Math.min(1, (this.boomT - 1.2) / 0.6); eye[1] -= 0.9 * k2 * k2; }
    Cine.cut(eye, L);
  },

  // ---------------------------------------------------------------- drawing
  // the canvases: the cabinet door's face (keypad, vents, stickers), the header plates (one per cabinet), the
  // grid board, the wiring diagram inside the open door, the CRT's glass
  init() {
    if (this.assets) return true;
    if (typeof Gear === 'undefined' || !Gear.canvasQuad || !Renderer.gl) return false;
    const Q = (cv, name, emis) => { const a = Gear.canvasQuad(cv, name, emis, false); a.materials[0].rough = 0.8; return a; };
    const A = this.assets = { head: [] };
    A.door = Q(this.doorCanvas(), 'ctl-door', 0);
    for (let i = 0; i < CONTROL.cab.n; i++) A.head.push(Q(this.headCanvas(i), 'ctl-head' + i, 0.25));
    A.board = Q(this.boardCanvas(), 'ctl-board', 0.15);
    A.wiring = Q(this.wiringCanvas(), 'ctl-wiring', 0);
    A.keys = Q(this.keysCanvas(), 'ctl-keys', 0);
    this.crtCv = document.createElement('canvas'); this.crtCv.width = 256; this.crtCv.height = 192; this.crtC = this.crtCv.getContext('2d');
    this.small = document.createElement('canvas'); this.small.width = 128; this.small.height = 96; this.smallC = this.small.getContext('2d');
    this.crtC.fillStyle = 'rgb(3,4,6)'; this.crtC.fillRect(0, 0, 256, 192);
    A.crt = Gear.canvasQuad(this.crtCv, 'ctl-crt', 1.5, false); A.crt.materials[0].rough = 0.15;
    return true;
  },
  doorCanvas() {
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 512;
    const c = cv.getContext('2d');
    c.fillStyle = 'rgb(44,48,52)'; c.fillRect(0, 0, 256, 512);
    // grime: soft blotches and drips
    for (let i = 0; i < 140; i++) { const a = 0.03 + Math.random() * 0.06; c.fillStyle = Math.random() < 0.5 ? 'rgba(0,0,0,' + a + ')' : 'rgba(120,110,95,' + a * 0.6 + ')'; c.beginPath(); c.arc(Math.random() * 256, Math.random() * 512, 3 + Math.random() * 14, 0, Math.PI * 2); c.fill(); }
    for (let i = 0; i < 18; i++) { const x = Math.random() * 256, y = 200 + Math.random() * 250; c.fillStyle = 'rgba(70,45,25,0.12)'; c.fillRect(x, y, 2, 20 + Math.random() * 60); }
    // the door's inset panel and the gap round it
    c.strokeStyle = 'rgba(0,0,0,0.75)'; c.lineWidth = 4; c.strokeRect(10, 10, 236, 492);
    c.strokeStyle = 'rgba(140,145,150,0.25)'; c.lineWidth = 2; c.strokeRect(16, 16, 224, 480);
    // the control module: a dark recess, a green LCD strip and a 3 x 4 keypad
    c.fillStyle = 'rgb(20,22,24)'; c.fillRect(30, 120, 120, 150);
    c.fillStyle = 'rgb(28,62,40)'; c.fillRect(40, 130, 100, 22);
    c.fillStyle = 'rgba(120,230,140,0.8)'; c.font = 'bold 14px monospace'; c.fillText('READY', 48, 146);
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];
    c.font = 'bold 13px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let k = 0; k < 12; k++) {
      const x = 46 + (k % 3) * 32, y = 168 + Math.floor(k / 3) * 25;
      c.fillStyle = 'rgb(150,152,150)'; c.fillRect(x - 12, y - 10, 24, 20);
      c.fillStyle = 'rgb(205,207,203)'; c.fillRect(x - 12, y - 10, 24, 3);
      c.fillStyle = 'rgb(30,30,30)'; c.fillText(keys[k], x, y + 1);
    }
    // the lamp bezel plate (the lamps themselves are drawn lit or dark)
    c.fillStyle = 'rgb(26,28,30)'; c.fillRect(160, 120, 70, 70);
    // louvred vents, top and bottom
    for (let y = 300; y < 360; y += 10) { c.fillStyle = 'rgb(14,15,16)'; c.fillRect(40, y, 176, 5); c.fillStyle = 'rgba(160,165,170,0.25)'; c.fillRect(40, y + 5, 176, 1); }
    for (let y = 430; y < 486; y += 10) { c.fillStyle = 'rgb(14,15,16)'; c.fillRect(40, y, 176, 5); c.fillStyle = 'rgba(160,165,170,0.25)'; c.fillRect(40, y + 5, 176, 1); }
    // a yellow warning sticker (a bolt in a triangle) and a white instruction label
    c.fillStyle = 'rgb(230,190,40)'; c.beginPath(); c.moveTo(190, 380); c.lineTo(222, 380); c.lineTo(206, 352); c.closePath(); c.fill();
    c.strokeStyle = 'rgb(20,20,20)'; c.lineWidth = 2; c.stroke();
    c.fillStyle = 'rgb(20,20,20)'; c.beginPath(); c.moveTo(208, 358); c.lineTo(201, 370); c.lineTo(207, 370); c.lineTo(203, 378); c.lineTo(212, 366); c.lineTo(206, 366); c.closePath(); c.fill();
    c.fillStyle = 'rgb(214,212,204)'; c.fillRect(40, 372, 130, 34);
    c.fillStyle = 'rgb(40,40,40)'; c.font = 'bold 10px sans-serif'; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    c.fillText('AUTHORISED STAFF ONLY', 46, 386); c.font = '8px sans-serif'; c.fillText('ISOLATE AT PANEL BEFORE OPENING', 46, 399);
    // rivets
    c.fillStyle = 'rgba(170,175,180,0.5)'; for (const [x, y] of [[22, 22], [234, 22], [22, 490], [234, 490]]) { c.beginPath(); c.arc(x, y, 3, 0, Math.PI * 2); c.fill(); }
    return cv;
  },
  headCanvas(i) {
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64;
    const c = cv.getContext('2d');
    c.fillStyle = 'rgb(16,17,18)'; c.fillRect(0, 0, 256, 64);
    c.strokeStyle = 'rgba(150,150,150,0.4)'; c.lineWidth = 2; c.strokeRect(4, 4, 248, 56);
    c.fillStyle = 'rgb(225,225,218)'; c.font = 'bold 20px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('SYSTEM CONTROL', 128, 22);
    c.fillStyle = 'rgb(230,170,50)'; c.font = 'bold 15px monospace';
    c.fillText('SECTOR ' + String(i + 1).padStart(2, '0'), 128, 46);
    return cv;
  },
  boardCanvas() {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 280;
    const c = cv.getContext('2d');
    c.fillStyle = 'rgb(24,34,40)'; c.fillRect(0, 0, 512, 280);
    c.strokeStyle = 'rgba(200,210,200,0.5)'; c.lineWidth = 3; c.strokeRect(6, 6, 500, 268);
    c.fillStyle = 'rgb(225,222,210)'; c.font = 'bold 22px sans-serif'; c.textAlign = 'center'; c.fillText('MERRIWEATHER WORKS  -  FACTORY GRID', 256, 36);
    // the schematic: the levels as boxes, their feeders, the backup bus along the bottom
    const box = (x, y, w, h, s) => { c.strokeStyle = 'rgba(160,220,190,0.75)'; c.lineWidth = 2; c.strokeRect(x, y, w, h); c.fillStyle = 'rgba(170,230,200,0.85)'; c.font = 'bold 12px monospace'; c.fillText(s, x + w / 2, y + h / 2 + 4); };
    box(30, 60, 110, 44, 'PRODUCTION'); box(160, 60, 100, 44, 'LOWER LAB'); box(280, 60, 90, 44, 'REACTOR'); box(390, 60, 92, 44, 'SUNNYSIDE');
    box(30, 130, 110, 44, 'THE WARD'); box(160, 130, 100, 44, 'BETTER PLACE'); box(280, 130, 90, 44, 'FREIGHT'); box(390, 130, 92, 44, 'CONTROL');
    c.strokeStyle = 'rgba(230,180,60,0.8)'; c.lineWidth = 3; c.beginPath(); c.moveTo(30, 230); c.lineTo(482, 230); c.stroke();
    for (const x of [85, 210, 325, 436]) { c.beginPath(); c.moveTo(x, 230); c.lineTo(x, 174); c.stroke(); c.beginPath(); c.moveTo(x, 130); c.lineTo(x, 104); c.stroke(); }
    c.fillStyle = 'rgba(230,180,60,0.9)'; c.font = 'bold 12px monospace'; c.fillText('BACKUP BUS  -  7', 256, 252);
    return cv;
  },
  wiringCanvas() {
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 360;
    const c = cv.getContext('2d');
    c.fillStyle = 'rgb(206,200,180)'; c.fillRect(0, 0, 256, 360);
    for (let i = 0; i < 60; i++) { c.fillStyle = 'rgba(120,90,50,' + (0.03 + Math.random() * 0.05) + ')'; c.beginPath(); c.arc(Math.random() * 256, Math.random() * 360, 4 + Math.random() * 18, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = 'rgb(40,40,60)'; c.font = 'bold 14px sans-serif'; c.textAlign = 'center'; c.fillText('BACKUP GRID 7', 128, 26);
    c.font = '10px sans-serif'; c.fillText('WIRING - DO NOT REMOVE', 128, 42);
    c.strokeStyle = 'rgb(40,50,90)'; c.lineWidth = 1.5;
    for (let r = 0; r < 7; r++) { const y = 70 + r * 36; c.strokeRect(30, y, 50, 22); c.strokeRect(176, y, 50, 22); c.beginPath(); c.moveTo(80, y + 11); c.lineTo(128, y + 11 + (r % 2 ? 8 : -8)); c.lineTo(176, y + 11); c.stroke(); }
    c.fillStyle = 'rgb(160,40,30)'; c.font = 'bold 11px sans-serif'; c.fillText('ISOLATE FIRST', 128, 340);
    return cv;
  },
  keysCanvas() {
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 96;
    const c = cv.getContext('2d');
    c.fillStyle = 'rgb(180,170,148)'; c.fillRect(0, 0, 256, 96);
    for (let r = 0; r < 5; r++) for (let k = 0; k < 14; k++) {
      const w = r === 4 && k > 3 && k < 10 ? 0 : 15, x = 8 + k * 17 + (r % 2) * 4, y = 8 + r * 17;
      if (!w) continue;
      c.fillStyle = 'rgb(120,112,96)'; c.fillRect(x, y, 15, 15); c.fillStyle = 'rgb(214,206,184)'; c.fillRect(x + 1, y + 1, 13, 11);
    }
    c.fillStyle = 'rgb(120,112,96)'; c.fillRect(80, 76, 100, 15); c.fillStyle = 'rgb(214,206,184)'; c.fillRect(81, 77, 98, 11);
    return cv;
  },
  // the CRT's picture, ~15 times a second: dark; the system's eye; snow; Harlan; dead and cracked. Painted small
  // and blown up blocky, then scan lines and the glass's vignette over it
  paintCRT(t) {
    const c = this.crtC, s = this.smallC, W = 256, H = 192;
    s.fillStyle = 'rgb(3,4,6)'; s.fillRect(0, 0, 128, 96);
    const live = this.wakeT >= 2.4 && !this.blown;
    if (live) {
      if (this.hack === 1) {
        const img = this.snow || (this.snow = s.createImageData(128, 96)), d = img.data;
        for (let i = 0; i < d.length; i += 4) { const v = (gameRng() * 255) | 0; d[i] = v; d[i + 1] = v; d[i + 2] = Math.min(255, v + 20); d[i + 3] = 255; }
        s.putImageData(img, 0, 0);
      } else if (this.hack === 2 && typeof HarlanTV !== 'undefined' && HarlanTV.ready && typeof Cast !== 'undefined') {
        HarlanTV.draw(s, 0, 0, 128, 96, Cast.usher);
      } else if (this.hack === 2 && typeof Cast !== 'undefined' && Cast.screenCanvas) {
        // (his pictures not loaded yet: the set's own drawn face)
        Cast.drawScreen(t); s.drawImage(Cast.screenCanvas, 0, 0, 128, 96);
      } else this.paintEye(s, t);
      if (this.hack !== 1 && this.wakeT < 3.0) { s.fillStyle = 'rgba(230,235,240,' + (1 - (this.wakeT - 2.4) / 0.6) + ')'; s.fillRect(0, 0, 128, 96); }
      if (this.red > 0) { s.fillStyle = 'rgba(255,20,10,' + (0.35 * this.red * (0.6 + 0.4 * Math.sin(t * 9))) + ')'; s.fillRect(0, 0, 128, 96); }
    }
    c.imageSmoothingEnabled = false;
    c.drawImage(this.small, 0, 0, W, H);
    if (this.blown) {
      c.strokeStyle = 'rgba(200,210,220,0.55)'; c.lineWidth = 1.5;
      for (let k = 0; k < 9; k++) { const a = k * 0.7 + 0.3; c.beginPath(); c.moveTo(150, 80); c.lineTo(150 + Math.cos(a) * 60, 80 + Math.sin(a) * 50); c.lineTo(150 + Math.cos(a + 0.2) * 140, 80 + Math.sin(a + 0.2) * 120); c.stroke(); }
      return;
    }
    if (!live) return;
    c.fillStyle = 'rgba(0,0,0,0.25)'; for (let y = 0; y < H; y += 3) c.fillRect(0, y, W, 1);
    const roll = (t * 40) % (H + 40) - 20; c.fillStyle = 'rgba(255,255,255,0.05)'; c.fillRect(0, roll, W, 14);
    const g = c.createRadialGradient(W / 2, H / 2, H * 0.32, W / 2, H / 2, W * 0.62);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.4)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  },
  // the eye: a deep blue field with a faint grid, an almond of pale sclera, a big blue iris with its streaks,
  // the pupil (it tightens when it finds you) and a highlight; the lids close over it when it blinks
  paintEye(s, t) {
    const E = this.eye, W = 128, H = 96;
    s.fillStyle = 'rgb(6,14,34)'; s.fillRect(0, 0, W, H);
    s.fillStyle = 'rgba(70,120,210,0.16)';
    for (let x = 0; x < W; x += 8) s.fillRect(x, 0, 1, H);
    for (let y = 0; y < H; y += 8) s.fillRect(0, y, W, 1);
    const cx = W / 2, cy = H / 2 + 2, rx = 50, ry = Math.max(0.5, 27 * (1 - E.blink));
    s.save();
    s.beginPath(); s.moveTo(cx - rx, cy); s.quadraticCurveTo(cx, cy - ry * 2, cx + rx, cy); s.quadraticCurveTo(cx, cy + ry * 2, cx - rx, cy); s.closePath();
    s.clip();
    const sg = s.createRadialGradient(cx, cy, 4, cx, cy, rx); sg.addColorStop(0, 'rgb(220,232,245)'); sg.addColorStop(0.7, 'rgb(150,170,200)'); sg.addColorStop(1, 'rgb(60,80,120)');
    s.fillStyle = sg; s.fillRect(0, 0, W, H);
    const ix = cx + E.x * 22, iy = cy - E.y * 10, ir = 19;
    const ig = s.createRadialGradient(ix, iy, 3, ix, iy, ir);
    ig.addColorStop(0, 'rgb(160,225,255)'); ig.addColorStop(0.45, 'rgb(40,135,235)'); ig.addColorStop(0.88, 'rgb(14,52,135)'); ig.addColorStop(1, 'rgb(5,14,40)');
    s.fillStyle = ig; s.beginPath(); s.arc(ix, iy, ir, 0, Math.PI * 2); s.fill();
    const pr = 6.5 * E.dil;
    s.strokeStyle = 'rgba(200,240,255,0.35)'; s.lineWidth = 1;
    for (let k = 0; k < 18; k++) { const a = k / 18 * Math.PI * 2 + 0.1; s.beginPath(); s.moveTo(ix + Math.cos(a) * (pr + 1), iy + Math.sin(a) * (pr + 1)); s.lineTo(ix + Math.cos(a) * ir * 0.85, iy + Math.sin(a) * ir * 0.85); s.stroke(); }
    s.fillStyle = 'rgb(2,4,8)'; s.beginPath(); s.arc(ix, iy, pr, 0, Math.PI * 2); s.fill();
    s.fillStyle = 'rgba(255,255,255,0.9)'; s.beginPath(); s.arc(ix - 6, iy - 6, 3, 0, Math.PI * 2); s.fill();
    const lg = s.createLinearGradient(0, cy - ry, 0, cy - ry + 14); lg.addColorStop(0, 'rgba(0,0,10,0.7)'); lg.addColorStop(1, 'rgba(0,0,10,0)');
    s.fillStyle = lg; s.fillRect(0, cy - ry, W, 14);
    s.restore();
    s.strokeStyle = 'rgb(30,60,120)'; s.lineWidth = 2;
    s.beginPath(); s.moveTo(cx - rx, cy); s.quadraticCurveTo(cx, cy - ry * 2, cx + rx, cy); s.quadraticCurveTo(cx, cy + ry * 2, cx - rx, cy); s.stroke();
  },
  inRoom(p, m) { const R = CONTROL.room; return p[0] > R[0] - m && p[0] < R[2] + m && p[2] > R[1] - m && p[2] < R[3] + m; },

  submit(vis) {
    if (!vis[0] || !this.inRoom(Renderer.camPos, 0.5) || !this.init() || !Props.init()) return;
    const C = CONTROL, K = C.cab, t = Game.time, A = this.assets, R = RenderQueue, zf = C.room[1] + K.d, PR = Props;
    // the CRT's picture
    if (Math.abs(t - this.paintAt) >= 1 / 15 && (this.wakeT >= 2.4 || this.blown)) {
      this.paintAt = t; this.paintCRT(t);
      const gl = Renderer.gl; gl.bindTexture(gl.TEXTURE_2D, A.crt.materials[0].tex);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, this.crtCv); gl.generateMipmap(gl.TEXTURE_2D);
    }
    // the shut cabinets: door face, header plate, lamps, handle
    const live = this.wakeT >= 0;
    for (let i = 0; i < K.n; i++) {
      if (i === K.open) continue;
      const cx = K.x0 + (i + 0.5) * K.w;
      PR.frame(V3.set(this.p, cx, 0, zf), this.N);
      PR.quad(A.door, 0, 1.13, 0.004, 0.94, 2.06);
      PR.quad(A.head[i], 0, 2.25, 0.004, 0.94, 0.2);
      PR.box(MAT.steel, 0.38, 1.05, 0.03, 0.03, 0.26, 0.04, [0.7, 0.7, 0.72]);
      for (const y of [0.98, 1.12]) PR.box(MAT.steel, 0.38, y, 0.012, 0.05, 0.02, 0.025, [0.5, 0.5, 0.52]);
      const awake = live && this.wakeT >= (K.n - 1 - i) * 0.16;
      for (let r = 0; r < 2; r++) for (let k = 0; k < 3; k++) {
        const it = PR.box(MAT.screen, 0.1 + k * 0.075, 1.87 - r * 0.075, 0.012, 0.035, 0.035, 0.012);
        if (!it) continue;
        let R0 = 0.05, G0 = 0.05, B0 = 0.04;
        if (this.red > 0 || this.boomT >= 0) { const on = this.boomT >= 0 ? (this.boomT < 1.0 && Math.sin(t * 30 + i) > 0) : Math.sin(t * 8 + i * 0.7 + k) > 0.2 - this.red; if (on) { R0 = 3.2; G0 = 0.12; B0 = 0.05; } }
        else if (awake) { const h = (i * 7 + r * 3 + k * 5) % 11; const blink = h === 3 ? Math.sin(t * 5 + i) > 0 : h === 7 ? Math.sin(t * 1.3 + k) > 0.6 : true; if (blink) { if (h % 4 === 0) { R0 = 2.6; G0 = 0.2; B0 = 0.08; } else if (h % 5 === 1) { R0 = 2.4; G0 = 1.4; B0 = 0.1; } else { R0 = 0.25; G0 = 2.6; B0 = 0.4; } } }
        it.emis[0] = R0; it.emis[1] = G0; it.emis[2] = B0;
      }
    }
    // the open cabinet: its galvanised back, the tube up inside, the wiring diagram on the door, the CRT, the
    // keyboard on its pull-out
    {
      const cx = K.x0 + (K.open + 0.5) * K.w;
      PR.frame(V3.set(this.p, cx, 0, C.room[1] + 0.04), this.N);
      PR.box(MAT.paintMetal, 0, 1.2, 0.003, 0.92, 2.2, 0.004, [0.2, 0.21, 0.21]);
      PR.box(MAT.paintMetal, 0, 2.2, 0.05, 0.86, 0.05, 0.07, [0.6, 0.6, 0.58]);
      const tube = PR.box(MAT.screen, 0, 2.17, 0.06, 0.78, 0.025, 0.025);
      if (tube) { const on = this.blown ? 0 : this.cabTube.base > 0 && (this.stage >= 4 || Math.sin(t * 17) * Math.sin(t * 3.1) > -0.3) ? 1 : 0.1; tube.emis[0] = 2.2 * on; tube.emis[1] = 2.4 * on; tube.emis[2] = 2.6 * on; }
      // loose wiring down the back and a circuit board on the left wall
      for (const [x, c] of [[-0.3, [0.6, 0.1, 0.08]], [-0.26, [0.1, 0.2, 0.6]], [0.33, [0.7, 0.6, 0.1]]]) PR.box(MAT.cable, x, 1.6, 0.03, 0.015, 1.0, 0.015, c);
      PR.frame(V3.set(this.p, cx - K.w / 2 + 0.032, 0, C.room[1] + 0.32), this.E);
      PR.box(MAT.paintMetal, 0, 1.7, 0.004, 0.3, 0.36, 0.006, [0.08, 0.3, 0.12]);
      for (let k = 0; k < 4; k++) PR.box(MAT.rubber, -0.08 + k * 0.05, 1.72, 0.012, 0.025, 0.06, 0.012, [0.1, 0.1, 0.1]);
      // the door swung back against its hinges: the diagram taped inside it, facing east
      PR.frame(V3.set(this.p, cx - K.w / 2 - 0.004, 0, zf + 0.48), this.E);
      PR.quad(A.wiring, 0, 1.45, 0.002, 0.5, 0.7);
      // the computer on its shelf: the player's Gaze model (the CRT and its keyboard) with the picture laid on its
      // glass; until it loads, a drawn beige CRT and a keyboard
      const G = typeof Models !== 'undefined' && Models.get('gaze');
      if (G) {
        const H = C.gaze[3], k = H / G.def.h, m = this.gm || (this.gm = M4.create());
        M4.identity(m); m[0] = m[5] = m[10] = k; m[12] = C.gaze[0] + 0.11 * H; m[13] = C.gaze[1]; m[14] = C.gaze[2];
        const it = AssetQueue.push(G, m, true);
        if (it && this.blown) { it.tint[0] = 0.45; it.tint[1] = 0.42; it.tint[2] = 0.4; }
        // the picture on the model's own glass (the rectangle Models found there), a few mm off it so the bevel
        // round the tube overlaps its edges, a touch bigger than the glass so no dark rim shows
        const B = G.screenBox, gl = B ? [m[12] + (B[0] + B[1]) / 2 * k, m[13] + (B[2] + B[3]) / 2 * k, m[14] + (B[4] + 0.005) * k, (B[1] - B[0]) * k * 1.04, (B[3] - B[2]) * k * 1.04]
          : [C.crt[0], C.crt[1], C.crt[2], 0.52 * H, 0.4 * H];
        PR.frame(V3.set(this.p, gl[0], gl[1], gl[2]), this.N);
        const glass = PR.quad(A.crt, 0, 0, 0, gl[3], gl[4]);
        if (glass) { const f = this.blown ? 0.25 : 0.9 + 0.1 * Math.sin(t * 29) * Math.sin(t * 5); glass.tint[0] = glass.tint[1] = glass.tint[2] = f; glass.tint[3] = this.blown ? 0 : 0.1; }
      } else {
        PR.frame(V3.set(this.p, C.crt0[0], C.crt0[1], C.crt0[2]), this.N);
        const BEIGE = [0.62, 0.58, 0.5], DARK = [0.4, 0.37, 0.32];
        PR.box(MAT.paintMetal, 0, -0.01, -0.17, 0.5, 0.42, 0.34, BEIGE, true);
        PR.box(MAT.paintMetal, 0, 0.01, -0.39, 0.34, 0.3, 0.1, DARK);
        PR.box(MAT.rubber, 0, 0.025, 0.001, 0.41, 0.315, 0.008, [0.16, 0.15, 0.13]);
        const glass = PR.quad(A.crt, 0, 0.025, 0.007, 0.37, 0.28);
        if (glass) { const f = this.blown ? 0.25 : 0.9 + 0.1 * Math.sin(t * 29) * Math.sin(t * 5); glass.tint[0] = glass.tint[1] = glass.tint[2] = f; glass.tint[3] = this.blown ? 0 : 0.1; }
        for (const x of [0.12, 0.18]) PR.disc(MAT.rubber, x, -0.165, 0, 0.018, 0.014, [0.2, 0.2, 0.2]);
        const led = PR.box(MAT.screen, -0.17, -0.165, 0.004, 0.018, 0.01, 0.006);
        if (led) { const on = this.wakeT >= 2.4 && !this.blown; led.emis[0] = on ? 0.2 : 0.02; led.emis[1] = on ? 2.4 : 0.02; led.emis[2] = on ? 0.3 : 0.02; }
        PR.box(MAT.paintMetal, -0.08, -0.165, 0.004, 0.12, 0.022, 0.004, [0.35, 0.33, 0.3]);
        // the keyboard (its keys face up)
        const kb = V3.set(this.tmp, cx, 1.165, zf + 0.06);
        R.trs('box', MAT.paintMetal, kb[0], kb[1], kb[2], 0, -0.08, 0, 0.46, 0.03, 0.17, false);
        const kq = this.kq || (this.kq = M4.create());
        basisMatrix(kq, V3.set(this.tmp2, kb[0], kb[1] + 0.016, kb[2]), this.kx, this.ky, this.kz, 0.44, 0.155, 1);
        AssetQueue.push(A.keys, kq, false);
      }
    }
    // the grid board on the west wall, its feeder lamps
    PR.frame(V3.set(this.p, C.board[0] + 0.071, C.board[1], C.board[2]), this.E);
    PR.quad(A.board, 0, 0, 0.001, 3.2, 1.75);
    for (let k = 0; k < 8; k++) {
      const it = PR.box(MAT.screen, -1.25 + (k % 4) * 0.82, (k < 4 ? 0.5 : 0.15), 0.01, 0.05, 0.05, 0.012);
      if (!it) continue;
      const on = this.boomT >= 0 ? 0 : this.red > 0 ? (Math.sin(t * 7 + k) > 0 ? 1 : 0) : live ? 1 : (k === 4 ? (Math.sin(t * 3) > 0 ? 0.6 : 0) : 0);
      const red = this.red > 0 || k === 4 && !live;
      it.emis[0] = (red ? 2.8 : 0.3) * on; it.emis[1] = (red ? 0.15 : 2.4) * on; it.emis[2] = (red ? 0.05 : 0.4) * on;
    }
    // the breaker panel, and the fuse in its drawer
    const fit = this.fitT, f = fit < 0 ? 0 : fit;
    const open = this.stage >= 4 ? 0 : fit < 0 ? 0 : f < 0.6 ? f / 0.6 : f < 1.3 ? 1 : f < 1.9 ? 1 - (f - 1.3) / 0.6 : 0;
    const fuseIn = this.stage >= 4 ? 1 : fit < 0 ? 0 : clamp((f - 0.5) / 0.4, 0, 1);
    const thrown = this.stage >= 4 ? 1 : fit < 0 ? 0 : clamp((f - 1.9) / 0.3, 0, 1);
    FuseBox.drawPanel(R, V3.set(this.p, C.panel[0], C.panel[1], C.panel[2]), this.S, open, fuseIn, this.stage >= 4 && this.boomT < 0, thrown, t);
    if (this.stage === 1) FuseBox.drawFuse(R, V3.set(this.p, C.fuse[0], C.fuse[1], C.fuse[2]), 0.2, 0.55 + 0.45 * Math.abs(Math.sin(t * 6)), 1);
    // what comes down in the overload
    for (const fl of this.falls) {
      if (this.boomT < fl.at) continue;
      R.trs('box', MAT.grating, fl.x, fl.y, fl.z, fl.rot, fl.hit ? 0.3 : 0.6, fl.hit ? 0.15 : 0.35, fl.w, fl.th, fl.d, true);
      R.trs('box', MAT.steel, fl.x, fl.y + 0.05, fl.z, fl.rot, fl.hit ? 0.3 : 0.6, fl.hit ? 0.15 : 0.35, fl.w * 0.9, 0.03, 0.06, false);
    }
  }
};
