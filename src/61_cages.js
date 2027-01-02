// =====================================================================================
// THE CAGES (Sunnyside Home, level 5): where Mr. Morsel dies.
//   (Oliver has taken him by the time you get here: see HarlanHost, the betrayal. The SNATCH below is what happens
//     instead when Harlan's body never loaded: the entry lights die, and in the strobe of the bulbs a long bony arm
//     reaches past you and lifts Mr. Morsel up into the dark.)
//   THE CAGES: four bird cages hang on chains from the dome's ribs round the courtyard. Posie's is small and
//     high, Hugsley's is big; Lovey's hangs just off the lawn with her face level with his, and Mr. Morsel's hangs
//     beside it at the same height (his eyes are about 3.7 m up).
//   THE SCENE (step through the arch): Lovey tore the lock off Posie's cage trying to get her out, and Oliver
//     caught her. Her cage hangs in front of him and his claw is up. Mr. Morsel draws him off her - shouting first,
//     then the one thing nobody should ever say to him - and Oliver turns on him instead. We see it through
//     Oliver's own eyes: the lunge, the claw through the bars, again and again. Then the view drops out of his
//     head onto the lawn, and the stabbing goes on above it until Mr. Morsel stops moving.
// Checkpoints remember how far it got (Game.checkpoint.flags.cages: 1 he has been taken, 2 he is dead).
// =====================================================================================
const CAGES = {
  S: 5,
  // each cage: x, z, its floor's height, radius, wall height, bar count, the way its padlock faces
  cages: {
    lovey: [-18.06, -358.61, 0.7, 1.1, 4.35, 20, 2.4],
    morsel: [-11.94, -358.61, 2.6, 0.62, 1.45, 16, 3.5],
    posie: [-22.39, -362.94, 4.6, 0.46, 1.3, 14, 0.6],
    hugsley: [-7.61, -362.94, 3.3, 1.12, 4.35, 20, 2.0]
  },
  top: 19.8,                      // the chains meet the dome's ribs up here
  proto: [-16.35, -360.25],       // Oliver at Lovey's cage
  strike: [-15.31, -359.87],      // where he stands to put the claw through Mr. Morsel's bars
  leave: [-15.6, -375.0],         // and where he goes when it's done (behind the pillar, into the dark)
  arch: -348.9,                   // walk past the arch and the scene starts
  staff: [-14.2, -342.9]          // where the staff falls
};

const Cages = {
  st: 0, c: {}, list: [], tufts: [], said: {}, q: null, beat: -1, bt: 0, ct: 0,
  entry: [], lamp: null, key: null, mo: null, mYaw: 0, staffAt: null, fall: null, stabs: null, stabI: 0, sf: 0, jerk: 0,
  a: V3.create(), b: V3.create(), d: V3.create(), e: V3.create(), f: V3.create(), g: V3.create(), m: M4.create(), m2: M4.create(), loc: V3.create(), look: V3.create(), t: V3.create(), t2: V3.create(),

  // ---------------------------------------------------------------- build (Layouts.L5 calls this)
  build(L, S) {
    this.list = [];
    for (const k in CAGES.cages) {
      const d = CAGES.cages[k];
      const c = this.c[k] = { key: k, x: d[0], z: d[1], y: d[2], r: d[3], h: d[4], n: d[5], face: d[6], cap: d[3] * 0.55, floor: d[2] < 0.05,
        ax: 0, az: 0, vx: 0, vz: 0, spin: 0, vs: 0, o: V3.create(), R: V3.create(), U: V3.create(), F: V3.create(), hook: V3.create() };
      this.list.push(c);
      // a ring bolted to the rib overhead, and (for the one on the grass) a dent in the lawn round its foot
      L.geom(S, c.x - 0.12, CAGES.top - 0.1, c.z - 0.12, c.x + 0.12, CAGES.top + 0.05, c.z + 0.12, MAT.rustIron);
      // (a cage on the grass, or hanging low enough to walk into, can't be walked through)
      if (c.floor || c.y < 2.2) L.solid(S, c.x - c.r * 0.72, 0, c.z - c.r * 0.72, c.x + c.r * 0.72, c.y + 3.0, c.z + c.r * 0.72, MAT.rustIron, SURFACE.METAL, LAYER.WORLD_STATIC, true);
    }
    // a cold work lamp somebody has hung low over the cages (off until the scene)
    this.lamp = L.light(S, -14.4, 7.4, -357.4, [0.72, 0.8, 1.0], 0, 12, 0, 'none', 0.45);
    // and a second one, lower, on the front of his cage (on only while the scene plays)
    this.key = L.light(S, -13.6, 5.2, -356.8, [0.75, 0.82, 1.0], 0, 7, 0, 'none', 0.2);
  },

  // ---------------------------------------------------------------- state
  reset() {
    this.st = 0; this.said = {}; this.q = null; this.beat = -1; this.bt = 0; this.ct = 0; this.mo = null; this.fall = null; this.stabI = 0; this.sf = 0; this.jerk = 0;
    this.staffAt = null; this.tufts.length = 0; this.dead = 0; this.armOut = 0; this.sag = 0; this.lv = { snarl: 0, look: 0, up: 0 };
    for (const c of this.list) { c.ax = c.az = c.vx = c.vz = c.spin = c.vs = 0; }
    if (this.lamp) this.lamp.base = 0;
    if (this.key) this.key.base = 0;
    for (const l of this.entry) { l.base = l.base0 === undefined ? (l.base0 = l.base) : l.base0; }
  },
  restore() {
    this.reset();
    if (Game.stage !== CAGES.S) return;
    const v = (Game.checkpoint.flags && Game.checkpoint.flags.cages) | 0;
    if (v >= 2) this.finish(true);
    else if (v >= 1) this.taken(true);
  },
  flag() { return this.st >= 5 ? 2 : this.st >= 2 ? 1 : 0; },
  // he is no longer with you (the plush companion stays hidden: the scene draws him itself)
  gone() { return Game.stage === CAGES.S && this.st >= 1; },
  holding() { return this.st === 1 || this.st === 4; },
  objective() {
    if (this.st >= 5 && typeof Escape !== 'undefined' && Escape.st > 0) return;
    UI.setObjective(this.st >= 5 ? 'SUNNYSIDE HOME. Mr. Morsel is gone. Posie, Lovey and Hugsley are still caged under the dome.'
      : this.st >= 2 ? 'SUNNYSIDE HOME. Oliver has Mr. Morsel. Go through the arch and find him.' : OBJECTIVES[5]);
  },
  plush() { return typeof Cast !== 'undefined' ? Cast.plush : null; },
  ready() { return Sculpt.ready('th_body') && Sculpt.ready('lv_body') && Sculpt.ready('hg_body'); },

  // ---------------------------------------------------------------- the snatch
  snatch() {
    const P = this.plush(), b = Player.body.pos;
    this.st = 1; this.ct = 0;
    Dialogue.clear();
    // he stops where he is (a little behind you, toward the lift) and the scene draws him from here on
    const ang = Math.atan2(P.pos[0] - b[0], P.pos[2] - b[2]), dd = clamp(Math.hypot(P.pos[0] - b[0], P.pos[2] - b[2]), 1.8, 2.4);
    this.mo = { p: V3.create(b[0] + Math.sin(ang) * dd, 0, b[2] + Math.cos(ang) * dd), yaw: 0, up: 0, lift: 0 };
    this.mo.yaw = Math.atan2(-(b[0] - this.mo.p[0]), -(b[2] - this.mo.p[2]));
    P.hidden = true; P.mode = 'CAGED';
    // Oliver behind you, his back to the courtyard
    const M = Monster, fx = (b[0] - this.mo.p[0]) / dd, fz = (b[2] - this.mo.p[2]) / dd;
    this.puppet(b[0] + fx * 1.35, b[2] + fz * 1.35, this.mo.yaw);
    M.hideBody = true;
    V3.set(this.t, b[0], Player.cam.eye[1], b[2]);
    V3.set(this.t2, this.mo.p[0], 0.75, this.mo.p[2]);
    Cine.rush(this.t, this.t2, 0.8);
  },
  snatchTick(dt) {
    const t0 = this.ct, t = (this.ct += dt), at = s => t0 < s && t >= s, mo = this.mo, M = Monster;
    // the entry lights: a stutter, then dead; three bright pops while the arm comes; then back, dim
    const pop = (t > 3.15 && t < 3.24) || (t > 3.48 && t < 3.55) || (t > 3.95 && t < 4.04);
    Lights.blackout = t < 0.9 ? (Math.sin(t * 47) > 0.2 ? 0.8 : 0.1) : t < 6.2 ? (pop ? 0 : 0.97) : Math.max(0, 0.97 - (t - 6.2) * 1.4);
    if (at(0.05)) for (const l of this.entry) sfx('click', l.pos);
    if (at(0.4)) sfx('bells', V3.set(this.t, mo.p[0], 7, mo.p[2]));
    if (at(1.0)) Dialogue.say('THIMBLE', '(a whisper; he is staring past you, up into the dark) ...Bud. Don\'t. Move.', DLG_FORCE);
    if (at(3.15) || at(3.48) || at(3.95)) sfx('staticBurst', Player.cam.eye);
    if (at(3.6)) { this.staffAt = [mo.p[0] + 0.15, mo.p[2] - 0.1]; Bat.toss(this.staffAt[0], 0, this.staffAt[1], 0.95, 0.35); sfx('grab', V3.set(this.t, mo.p[0], 1.1, mo.p[2])); Dialogue.clear(true); Dialogue.say('THIMBLE', 'BUD—!', DLG_FORCE); }
    if (at(4.52)) { sfx('metalHit', V3.set(this.t, mo.p[0] + 0.15, 0.1, mo.p[2] - 0.1)); sfx('batRoll', this.t); }
    if (at(4.9)) sfx('bells', V3.set(this.t, mo.p[0], 9, mo.p[2]));
    // he looks up past you; the hand comes over your head and closes on his; up he goes
    mo.up = Math.min(1, Math.max(0, (t - 0.8) / 0.6));
    mo.lift = t < 3.6 ? 0 : Math.min(1, (t - 3.6) / 0.9);
    M.lookAt = V3.set(this.look, mo.p[0], 1.0, mo.p[2]);
    // your eyes go up after him (so the last pops of light catch the arm taking him up into the dark)
    if (t > 3.6 && t < 6.3) {
      const k = Math.min(1, (t - 3.6) / 1.1), up = 0.75 + Math.min(mo.lift, 0.9) * 4.0 * 0.85;
      const [y, p] = Cine.aim(Cine.eye, V3.set(this.t2, mo.p[0], up, mo.p[2]));
      Cine.moveDur = 0; Cine.track = null;
      Cine.yaw += wrapAngle(y - Cine.yaw) * Math.min(1, k * 0.25 + 0.08); Cine.pitch += (p - Cine.pitch) * Math.min(1, k * 0.25 + 0.08);
    }
    if (at(5.2)) { M.active = false; M.visible = false; M.hideBody = false; }
    if (at(6.3)) { Cine.release(1.2); }
    if (t > 7.5) this.taken(false);
  },
  // the snatch is over: he is up in his cage and Oliver is back at Lovey's
  taken(quiet) {
    const P = this.plush();
    if (P) { P.hidden = true; P.mode = 'CAGED'; }
    Lights.blackout = 0;
    if (!this.staffAt) this.staffAt = CAGES.staff.slice();
    this.mo = null; this.st = 2;
    this.puppet(CAGES.proto[0], CAGES.proto[1], this.yawTo(CAGES.proto, this.c.lovey));
    Monster.hideBody = false; Monster.lookAt = this.headOf('lovey', this.look);
    this.objective();
    if (!quiet) {
      if (Cine.holding()) Cine.release(1.0);
      Game.saveCheckpoint(CAGES.S);
      this.run([
        { wait: 1.6 },
        { say: [['THIMBLE', '(far above you, somewhere in the dark) BUD! Put me DOWN, you overgrown coat rack! BUD!']] }
      ]);
    }
  },

  // ---------------------------------------------------------------- the cage scene (a list of beats)
  start() {
    this.st = 4; this.beat = -1; this.bt = 0; this.q = null;
    Dialogue.clear();
    UI.setObjective('');
    this.next();
  },
  next() {
    this.beat++; this.bt = 0; this.b0 = false;
    if (this.beat >= this.BEATS.length) this.finish(false);
  },
  skip() {
    if (this.st === 1) { Dialogue.clear(true); Monster.hideBody = false; this.taken(false); Dialogue.clear(true); this.q = null; return; }
    if (this.st === 4) { Dialogue.clear(true); this.finish(false); Dialogue.clear(true); }
  },
  // the end of it (and where a checkpoint past it comes back to)
  finish(quiet) {
    const P = this.plush();
    if (P) { P.hidden = true; P.mode = 'CAGED'; }
    if (!this.staffAt) this.staffAt = CAGES.staff.slice();
    this.st = 5; this.beat = -1; this.dead = 1; this.armOut = 1; this.sag = 1; this.jerk = 0; this.fall = null; this.lv.snarl = 0;
    const M = Monster; M.active = false; M.visible = false; M.cine = null; M.lookAt = null; M.hideBody = false;
    if (this.key) this.key.base = 0;
    if (this.lamp) this.lamp.base = 0.9;
    if (!this.tufts.length) this.litter();
    this.objective();
    if (quiet) return;
    if (Cine.holding()) Cine.release(1.4);
    Game.saveCheckpoint(CAGES.S);
  },
  // the stuffing on the lawn under his cage, for a checkpoint that comes back after it
  litter() {
    const c = this.c.morsel;
    for (let i = 0; i < 70; i++) {
      const a = i * 2.39996, r = 0.15 + Math.sqrt(i / 70) * 1.3;
      this.tufts.push({ p: V3.create(c.x + Math.cos(a) * r - 0.4, 0.035, c.z + Math.sin(a) * r - 0.2), v: V3.create(), s: 0.03 + (i % 5) * 0.008, sp: i * 1.7, tan: i % 3 === 0, rest: 1 });
    }
  },

  // ADMIN > SCENES: straight to the cage scene ('cages') or to after it ('after'), once the level is built
  jump(k) {
    if (Game.stage !== CAGES.S || !this.list.length || !this.ready()) return false;
    Dialogue.clear(true); this.reset();
    this.staffAt = CAGES.staff.slice();
    if (k === 'after') { this.finish(true); __adminPose(-14.6, -349.6, 0); return true; }
    this.taken(true); __adminPose(-14.6, -347.4, 0); this.start();
    return true;
  },

  run(steps) { this.q = steps; this.qi = 0; this.q0 = false; this.qt = 0; },
  tickQ(dt) {
    const s = this.q && this.q[this.qi];
    if (!s) { this.q = null; return; }
    if (!this.q0) { this.q0 = true; this.qt = 0; if (s.fn) s.fn.call(this); if (s.say) for (const [w, l] of s.say) Dialogue.say(w, l); }
    this.qt += dt;
    if (!(s.say && Dialogue.busy()) && !(s.wait && this.qt < s.wait)) { this.qi++; this.q0 = false; }
  },

  // ---------------------------------------------------------------- Oliver, puppeted
  puppet(x, z, yaw) {
    const M = Monster;
    M.active = true; M.bossHold = true; M.inVent = false; M.visible = true; M.airborne = false; M.lean = 0; M.speed = 0;
    V3.set(M.pos, x, 0, z); M.yaw = yaw; M.snapLegs();
    this.mTo = null;
  },
  walkProto(dt) {
    const M = Monster, to = this.mTo;
    if (!to) { M.speed = damp(M.speed, 0, 6, dt); return true; }
    const dx = to[0] - M.pos[0], dz = to[1] - M.pos[2], d = Math.hypot(dx, dz);
    if (d < 0.04) { M.speed = damp(M.speed, 0, 8, dt); if (to[3] !== undefined) M.yaw += wrapAngle(to[3] - M.yaw) * Math.min(1, dt * 6); return true; }
    const sp = to[2], k = Math.min(d, sp * dt) / d;
    M.pos[0] += dx * k; M.pos[2] += dz * k; M.speed = damp(M.speed, sp, 8, dt);
    M.yaw += wrapAngle(Math.atan2(-dx, -dz) - M.yaw) * Math.min(1, dt * 7);
    return false;
  },
  yawTo(a, c) { return Math.atan2(-(c.x - a[0]), -(c.z - a[1])); },
  // a world point -> Oliver's own frame (x to his right, y up from his feet, z behind him), as bodyPoint uses
  local(o, w) {
    const M = Monster, k = 1 / M.k, c = Math.cos(M.yaw) * k, s = Math.sin(M.yaw) * k, dx = w[0] - M.pos[0], dz = w[2] - M.pos[2];
    o[0] = dx * c - dz * s;
    // (and out of his lean)
    const y = (w[1] - M.pos[1]) * k - (M.bodyBob || 0) - 1.35, z = dx * s + dz * c, cl = Math.cos(M.lean), sl = Math.sin(M.lean);
    o[1] = 1.35 + y * cl + z * sl; o[2] = z * cl - y * sl;
    return o;
  },
  // the middle of a cage's occupant's head (for looks and shots)
  headOf(k, o) {
    const c = this.c[k], real = k === 'morsel' ? this.moO && this.st >= 2 && this.moHd : k === 'lovey' ? this.lvB && this.lvB.hd : k === 'hugsley' ? this.hgB && this.hgB.hd : null; if (real) return V3.copy(o, real);
    const y = k === 'lovey' ? 3.05 : k === 'hugsley' ? 2.75 : k === 'posie' ? 0.85 : 1.08;
    return this.W(c, o, 0, y, 0);
  },

  // ---------------------------------------------------------------- the cages hang and swing
  swing(c, dt) {
    if (!c.floor) {
      const Lc = Math.max(2, CAGES.top - (c.y + c.h + c.cap + 0.2)), w2 = 9.8 / Lc;
      c.vx += (-w2 * c.ax - 0.3 * c.vx) * dt; c.vz += (-w2 * c.az - 0.3 * c.vz) * dt;
      c.ax += c.vx * dt; c.az += c.vz * dt;
      c.vs += (-1.4 * c.spin - 0.45 * c.vs) * dt; c.spin += c.vs * dt;
    }
    this.basis(c);
  },
  basis(c) {
    const hookY = c.h + c.cap + 0.2, Lc = Math.max(2, CAGES.top - (c.y + hookY)), U = c.U, R = c.R, F = c.F;
    V3.set(c.hook, c.x + Lc * c.ax, c.y + hookY, c.z + Lc * c.az);
    V3.set(U, -c.ax, 1, -c.az); V3.normalize(U, U);
    V3.set(R, U[1], -U[0], 0); V3.normalize(R, R);
    V3.cross(F, R, U);
    const a = c.face + c.spin + Math.sin(Game.time * 0.23 + c.x) * 0.03, cs = Math.cos(a), sn = Math.sin(a);
    const rx = R[0] * cs + F[0] * sn, ry = R[1] * cs + F[1] * sn, rz = R[2] * cs + F[2] * sn;
    V3.set(R, rx, ry, rz); V3.cross(F, R, U);
    V3.set(c.o, c.hook[0] - U[0] * hookY, c.hook[1] - U[1] * hookY, c.hook[2] - U[2] * hookY);
  },
  // cage-local -> world (x along R, y up the cage, z along F; origin the middle of its floor)
  W(c, o, x, y, z) {
    o[0] = c.o[0] + c.R[0] * x + c.U[0] * y + c.F[0] * z;
    o[1] = c.o[1] + c.R[1] * x + c.U[1] * y + c.F[1] * z;
    o[2] = c.o[2] + c.R[2] * x + c.U[2] * y + c.F[2] * z;
    return o;
  },
  // a shove (a world-space direction, in radians of swing)
  knock(c, x, z, spin) { if (c.floor) return; c.vx += x; c.vz += z; c.vs += spin || 0; },

  // ---------------------------------------------------------------- stuffing
  burst(p, dir, n, sp) {
    for (let i = 0; i < n; i++) {
      if (this.tufts.length >= 220) { const k = this.tufts.findIndex(q => q.rest); if (k < 0) break; this.tufts.splice(k, 1); }
      const r = () => (gameRng() - 0.5) * 2;
      const v = V3.create(dir[0] * sp * (0.4 + gameRng()) + r() * 0.9, dir[1] * sp + 0.4 + gameRng() * 1.2, dir[2] * sp * (0.4 + gameRng()) + r() * 0.9);
      this.tufts.push({ p: V3.create(p[0] + r() * 0.05, p[1] + r() * 0.05, p[2] + r() * 0.05), v, s: 0.025 + gameRng() * 0.035, sp: gameRng() * 6, tan: gameRng() < 0.3, rest: 0 });
    }
  },
  tickTufts(dt) {
    const c = this.c.morsel;
    for (const q of this.tufts) {
      if (q.rest) continue;
      // light fluff: it falls slowly and flutters
      q.v[1] -= 3.2 * dt;
      const drag = Math.exp(-dt * 2.6);
      q.v[0] *= drag; q.v[1] *= drag; q.v[2] *= drag;
      q.p[0] += (q.v[0] + Math.sin(Game.time * 3 + q.sp) * 0.25) * dt; q.p[1] += q.v[1] * dt; q.p[2] += (q.v[2] + Math.cos(Game.time * 2.6 + q.sp) * 0.25) * dt;
      q.sp += dt * 3;
      // some of it lands on the cage floor, the rest on the lawn
      if (c && Math.hypot(q.p[0] - c.o[0], q.p[2] - c.o[2]) < c.r - 0.04 && q.p[1] < c.o[1] + 0.09 && q.p[1] > c.o[1] - 0.3) { q.p[1] = c.o[1] + 0.09; q.rest = 2; }
      else if (q.p[1] < 0.035) { q.p[1] = 0.035; q.rest = 1; }
    }
  },

  // ---------------------------------------------------------------- every frame
  update(dt) {
    if (Game.stage !== CAGES.S || !this.list.length) return;
    for (const c of this.list) this.swing(c, dt);
    this.tickTufts(dt);
    const b = Player.body.pos, P = this.plush();
    if (this.q) this.tickQ(dt);
    if (this.st === 0) {
      // off the lift: Mr. Morsel is beside you, and it comes for him
      if (!P || P.hidden || Chapter.riding() || !this.ready() || !Game.isGameplay()) return;
      // (Harlan first: he is waiting at the foot of the lift, and calls Oliver down on you - HarlanHost)
      if (b[2] < -343.4 && b[2] > -348) { if (typeof HarlanHost !== 'undefined' && HarlanHost.betrayFirst()) return; this.snatch(); }
      return;
    }
    if (P && !P.hidden && this.st >= 1) { P.hidden = true; P.mode = 'CAGED'; }
    if (this.st === 1) { this.snatchTick(dt); return; }
    if (this.st === 2) {
      // Oliver stands over Lovey's cage, the claw up, waiting for you
      this.idleProto(dt);
      if ((b[2] < CAGES.arch || Math.hypot(b[0] - CAGES.proto[0], b[2] - CAGES.proto[1]) < 9) && !Chapter.riding() && Game.isGameplay()) {
        // (not without the formula: it is still lying at the foot of the lift)
        if (typeof HarlanHost !== 'undefined' && HarlanHost.inj) { if (!this.said.inj) { this.said.inj = true; GrabPack.showHint('The NEGATION FORMULA is still on the floor by the lift. You will need it.'); } }
        else this.start();
      }
      return;
    }
    if (this.st === 4) this.scene(dt);
    if (this.st === 5 && this.lamp) this.lamp.base = 0.9;
  },
  idleProto(dt) {
    const M = Monster, c = this.c.lovey;
    if (!M.active) this.puppet(CAGES.proto[0], CAGES.proto[1], this.yawTo(CAGES.proto, c));
    this.walkProto(dt);
    M.lookAt = this.headOf('lovey', this.look);
    this.poseLoveyBars(0.25 + Math.sin(Game.time * 1.3) * 0.05);
    if (this.lamp) this.lamp.base = 1.5;
  },
  // his arms when he stands over Lovey: the bony hand round her bars, the claw up over her (wind: drawn back)
  poseLoveyBars(wind, grip) {
    const M = Monster, c = this.c.lovey, L = this.loc;
    const bar = this.e;
    // (the bar nearest him, a little to his left: his direction projected into the cage's frame)
    const dx = M.pos[0] - c.x, dz = M.pos[2] - c.z, dl = Math.hypot(dx, dz) || 1;
    const lx = (dx * c.R[0] + dz * c.R[2]) / dl, lz = (dx * c.F[0] + dz * c.F[2]) / dl, side = -0.32;
    this.W(c, bar, (lx * Math.cos(side) - lz * Math.sin(side)) * c.r, 2.45, (lz * Math.cos(side) + lx * Math.sin(side)) * c.r);
    this.local(L, bar);
    const head = this.local(this.f, this.headOf('lovey', this.d));
    const w = wind || 0;
    M.cine = {
      r: [0.85 + 0.1 * w, 3.15 + 0.45 * w, -0.85 + 0.5 * w, head[0], head[1], head[2], 0.15 + 0.6 * w],
      l: [L[0] + 0.06, L[1], L[2] + 0.05, L[0] - 0.3, L[1] + 0.1, L[2] - 0.5, grip === undefined ? 0.75 : grip]
    };
  },

  // ---------------------------------------------------------------- the scene, beat by beat
  // is the scene on one of these beats?
  is(...n) { const B = this.st === 4 && this.BEATS[this.beat]; return !!B && n.includes(B.n); },
  scene(dt) {
    const B = this.BEATS[this.beat];
    if (!B) return;
    const t0 = this.bt, t = (this.bt += dt);
    if (!this.b0) { this.b0 = true; if (B.start) B.start.call(this); if (B.say) for (const [w, l] of B.say) Dialogue.say(w, l, DLG_FORCE); }
    if (B.tick) B.tick.call(this, t, t0, dt);
    this.walkProto(dt);
    // (he is twice as tall as the cage hangs: he bends right down to put his face level with Mr. Morsel's)
    const bn = this.BEATS[this.beat] ? this.BEATS[this.beat].n : '', bow = /neck|promise|word|fury/.test(bn) ? 1 : bn === 'circle' && t > 2.4 ? 0.5 : 0;
    Monster.bow(-0.35 * bow, 1.3 * bow, dt, bow ? 2.6 : 1.6);
    if (this.lamp) this.lamp.base = 1.6;
    if (this.key) this.key.base = this.is('leave') ? Math.max(0, this.key.base - dt * 0.5) : 1.5;
    if (t >= B.d && !(B.talk && Dialogue.busy())) this.next();
  },
  // a shot: eye and look (arrays or functions of the scene)
  shot(eye, look) { V3.set(this.t, eye[0], eye[1], eye[2]); V3.set(this.t2, look[0], look[1], look[2]); Cine.cut(this.t, this.t2); },
  // Oliver's eyes, this frame
  protoEye(o) { const M = Monster; return M.bodyPoint(o, 0, Proto.HY + (M.riseNow === undefined ? 0.5 : M.riseNow), -0.62); },
  // a stab hits: stuffing out through the bars, the cage kicks, he jerks, the view shakes red
  hit(strong) {
    const c = this.c.morsel, M = Monster, ch = this.chest(this.a);
    const dx = c.x - M.pos[0], dz = c.z - M.pos[2], dl = Math.hypot(dx, dz) || 1;
    sfx('stab', ch); sfx('fleshTear', ch);
    if (strong) sfx('boneCrack', ch);
    V3.set(this.d, dx / dl, 0.25, dz / dl);
    this.burst(ch, this.d, strong ? 14 : 9, 1.6);
    V3.set(this.d, -dx / dl, 0.5, -dz / dl);
    this.burst(ch, this.d, 5, 1.2);
    this.knock(c, dx / dl * 0.012, dz / dl * 0.012, (gameRng() - 0.5) * 0.4);
    this.jerk = 1; this.sf = 1;
    Cine.shake = Math.max(Cine.shake || 0, strong ? 0.9 : 0.6);
    if (gameRng() < 0.5) sfx('clamp', ch);
  },
  // where the claw goes in
  chest(o) {
    const c = this.c.morsel, f = this.front(this.g);
    return this.W(c, o, f[0] * 0.2, 0.06 + PLUSH_SCALE * 1.05, f[2] * 0.2);
  },
  // the way he faces inside his cage, in the cage's own frame (toward where Oliver strikes from)
  front(o) {
    const c = this.c.morsel, dx = CAGES.strike[0] - c.x, dz = CAGES.strike[1] - c.z, dl = Math.hypot(dx, dz);
    const wx = dx / dl, wz = dz / dl;
    return V3.set(o, wx * c.R[0] + wz * c.R[2], 0, wx * c.F[0] + wz * c.F[2]);
  },
  // the claw stabbing in and out: e 0 drawn back, 1 in him
  claw(e, frenzy) {
    const M = Monster, L = this.loc, ch = this.local(L, this.chest(this.a));
    const back = [0.62, ch[1] + 0.3 + 0.15 * frenzy, ch[2] + 0.95];
    const dx = ch[0] - back[0], dy = ch[1] - back[1], dz = ch[2] - back[2], dl = Math.hypot(dx, dy, dz) || 1;
    const inn = [ch[0] - dx / dl * 0.42, ch[1] - dy / dl * 0.42, ch[2] - dz / dl * 0.42];
    const k = e * e * (3 - 2 * e);
    const hx = back[0] + (inn[0] - back[0]) * k, hy = back[1] + (inn[1] - back[1]) * k, hz = back[2] + (inn[2] - back[2]) * k;
    if (!M.cine) M.cine = {};
    M.cine.r = [hx, hy, hz, ch[0] + dx / dl * 0.3, ch[1] + dy / dl * 0.3, ch[2] + dz / dl * 0.3, 1];
    // the bony hand holds the cage still while it works
    const bar = this.local(this.b, this.W(this.c.morsel, this.e, this.front(this.g)[0] * 0.62 - 0.25 * this.front(this.g)[2], 0.55, this.front(this.g)[2] * 0.62 + 0.25 * this.front(this.g)[0]));
    M.cine.l = [bar[0] + 0.05, bar[1], bar[2] + 0.06, bar[0] + 0.3, bar[1] + 0.1, bar[2] - 0.4, 0.8];
  },
  // the claw laid along his throat: in between the bars from the side (k: 0 drawn back, 1 there), its flat of blades under his
  // chin; press: how hard. The bony hand has hold of the bars above him
  clawNeck(k, press) {
    const M = Monster, L = this.loc, N = this.local(L, this.moNk || this.chest(this.a)), T = Game.time, e = k * k * (3 - 2 * k), q = Math.sin(T * 9) * 0.004 * press, f = this.front(this.g);
    const to = [N[0] + 0.36, N[1] - 0.1 + press * 0.02 + q, N[2] + 0.24], from = [0.85, 2.95, -0.95]; if (!M.cine) M.cine = {};
    const h = [0, 1, 2].map(i => from[i] + (to[i] - from[i]) * e); h[0] += Math.sin(e * Math.PI) * 0.18;
    M.cine.r = [h[0], h[1], h[2], N[0] - 0.12, N[1] + 0.02 + press * 0.02 + q, N[2] + 0.02, 0.25 + 0.75 * e];
    const bar = this.local(this.b, this.W(this.c.morsel, this.e, f[0] * 0.62 + 0.3 * f[2], 1.28, f[2] * 0.62 - 0.3 * f[0])), g = Math.min(1, e * 1.5);
    M.cine.l = [-0.75 + (bar[0] - 0.02 + 0.75) * g, 2.4 + (bar[1] - 2.4) * g, -1.0 + (bar[2] + 0.06 + 1.0) * g, bar[0] - 0.3, bar[1] + 0.1, bar[2] - 0.4, 0.75 * g];
  },
  // a directed shot in this scene (see Cine.shot)
  film(o) { Cine.shot(o); },
  // the two of them face to face, from the side (d: how far off, up, k: whose side of the middle, 0 Mr. Morsel's .. 1 Oliver's)
  mask(o) { const h = Monster.head; return h && Math.hypot(h[0] - Monster.pos[0], h[2] - Monster.pos[2]) < 2 ? V3.copy(o, h) : this.protoEye(o); },
  pair(o, d, up, k) {
    const m = this.headOf('morsel', this.pa || (this.pa = V3.create())), p = this.mask(this.pb || (this.pb = V3.create())), x = p[0] - m[0], z = p[2] - m[2], l = Math.hypot(x, z) || 1;
    return V3.set(o, m[0] + x * k + z / l * -d, (m[1] * (1 - k) + p[1] * k) + up, m[2] + z * k + x / l * d);
  },
  // the stab envelope at time t for a list of strike times (a quick wind-back, a hard thrust, a short hold)
  env(t, list) {
    let e = 0;
    for (const s of list) {
      const u = t - s;
      if (u < -0.22 || u > 0.42) continue;
      e = Math.max(e, u < -0.06 ? 0 : u < 0.0 ? (u + 0.06) / 0.06 : u < 0.2 ? 1 : 1 - (u - 0.2) / 0.22);
    }
    return Math.min(1, e);
  },

  BEATS: [
    // through the arch: the cages hanging in the dark under the dome, Oliver over Lovey's
    { n: 'arrive', d: 5.2, start() {
        V3.set(this.t, -13.2, 1.5, -352.6); V3.set(this.t2, -15.4, 3.7, -360.5); Cine.rush(this.t, this.t2, 4.6); Cine.setLight(0.5, 0.6);
        sfx('bells', V3.set(this.a, -16, 4, -360)); sfx('drone');
      }, tick(t) { this.idleProto(0); this.poseLoveyBars(0.2); } },
    // Posie, at her bars
    { n: 'plead', d: 2.6, talk: true, say: [['MARIGOLD', 'Oliver, please! Stop! She was only trying to get me out!']],
      start() { this.film({ eye: [-20.7, 4.55, -361.35], eye2: [-20.95, 4.75, -361.6], look: o => this.headOf('posie', o), d: 4, fov: 48, side: 1 }); }, tick() { this.poseLoveyBars(0.25); } },
    // him, over Lovey's shoulder
    { n: 'mine', d: 2.4, talk: true, say: [['SPOOLWRIGHT', 'She opened your door. She put her hands on what is mine.'], ['SPOOLWRIGHT', 'Let me show you what happens to toys that touch my things.']],
      start() { const M = Monster; M.lookAt = this.headOf('lovey', this.look); this.film({ eye: [-19.35, 3.05, -357.15], eye2: [-18.95, 3.2, -357.45], look: o => this.protoEye(o), d: 7, fov: 60, fov2: 50 }); },
      tick(t) { this.poseLoveyBars(0.3 + Math.min(0.3, t * 0.04)); this.lv.up = 0; } },
    // Mr. Morsel, banging on his bars
    { n: 'bang', d: 3.0, talk: true, say: [['THIMBLE', 'HEY! Hey, Oliver! Over here, you walking junk drawer!'], ['THIMBLE', 'Yeah, you! Big hat! I\'m talking to YOU!']],
      start() { this.film({ eye: [-13.75, 3.35, -358.35], eye2: [-13.5, 3.55, -358.45], look: o => this.headOf('morsel', o), d: 5, fov: 58, hand: 1.8 }); this.mPose = 'bang'; },
      tick(t, t0) { this.poseLoveyBars(0.6); if (Math.floor(t * 2.6) !== Math.floor(t0 * 2.6)) { const c = this.c.morsel; sfx('clamp', c.o); Cine.shake = Math.max(Cine.shake, 0.25); this.knock(c, (gameRng() - 0.5) * 0.004, (gameRng() - 0.5) * 0.004, 0.05); } } },
    // he doesn't even look round: the claw goes back - and Lovey comes up off the floor, snarling
    { n: 'rise', d: 3.4, start() { this.film({ eye: [-20.9, 1.95, -355.6], eye2: [-20.5, 1.85, -356.0], look: [-17.9, 2.9, -358.9], look2: [-17.7, 3.6, -358.9], d: 3.4, fov: 66 }); this.mPose = 'grip'; },
      tick(t, t0) {
        this.poseLoveyBars(Math.min(1, 0.6 + t * 0.35));
        if (t0 < 0.7 && t >= 0.7) { sfx('loveySnarl', this.headOf('lovey', this.a)); this.lv.snarl = 1; Cine.shake = 0.5; }
        this.lv.up = Math.min(1, Math.max(0, (t - 0.6) / 0.4));
        if (t0 < 1.6 && t >= 1.6) sfx('protoWindUp', Monster.pos);
      } },
    // the words
    { n: 'words', d: 2.0, talk: true, say: [['THIMBLE', 'She doesn\'t love you, Oliver. Nobody ever did.'], ['THIMBLE', 'That\'s why you wear everybody else\'s arms. It\'s the only way anybody\'ll ever hold you.']],
      start() { this.film({ eye: [-13.35, 3.72, -358.95], eye2: [-13.0, 3.76, -358.85], look: o => this.headOf('morsel', o), d: 8, fov: 54, fov2: 44 }); this.mPose = 'talk'; },
      tick() { this.poseLoveyBars(1.0); } },
    // everything stops. Then his head comes round, slowly - and snaps
    { n: 'turn', d: 4.2, talk: true, start() { const M = Monster; this.mPose = 'grip'; this.freeze = 1; M.lookAt = this.headOf('lovey', this.look); this.film({ eye: [-11.0, 3.95, -357.75], look: o => this.protoEye(o), d: 3.6, fov: 58, fov2: 32, ease: 'in', hand: 0.6 }); },
      tick(t, t0) {
        const M = Monster;
        this.poseLoveyBars(1.0);
        const k = Math.min(1, Math.max(0, (t - 1.0) / 1.5)), a = this.headOf('lovey', this.a), m = this.headOf('morsel', this.b);
        M.lookAt = V3.lerp(this.look, a, m, k * k * (3 - 2 * k));
        // (his head turns smoothly here, not in snaps)
        const L = M.lookAt, dx = L[0] - M.head[0], dy = L[1] - M.head[1], dz = L[2] - M.head[2];
        M.lookYaw = clamp(wrapAngle(Math.atan2(-dx, -dz) - M.yaw), -1.5, 1.5); M.lookPitch = clamp(Math.atan2(dy, Math.hypot(dx, dz)), -0.7, 0.7);
        if (t < 2.55) M.lookRoll = damp(M.lookRoll || 0, 0, 4, 1 / 60);
        M.snapTimer = 1;
        if (t0 < 2.55 && t >= 2.55) { sfx('headSnap', M.head); sfx('boneCrack', M.head); M.lookRoll = 0.9; M.twitch = 1; M.twitchPart = 0; Cine.shake = 0.6; }
        if (t0 < 3.0 && t >= 3.0) Dialogue.say('SPOOLWRIGHT', '...Say that again.', DLG_FORCE);
        if (t > 2.55) M.lookRoll = damp(M.lookRoll, 0.35, 3, 1 / 60);
      } },
    // a look over at you - and then back at him
    { n: 'glance', d: 1.2, talk: true, say: [['THIMBLE', '(glancing over at the arch - at you - very quietly) Run, bud.'], ['THIMBLE', '(turning back to him, chin up) You heard me.']],
      start() { this.film({ eye: [-12.35, 3.55, -356.9], eye2: [-12.3, 3.6, -357.1], look: o => this.headOf('morsel', o), d: 5, fov: 46, side: 1 }); this.mPose = 'glance'; this.freeze = 0; },
      tick() { this.poseLoveyBars(0.8); if (Dialogue.current && Dialogue.current.text.indexOf('You heard') >= 0) this.mPose = 'defy'; } },
    // he leaves Lovey. He takes his time: past the camera in the grass, and round behind Mr. Morsel, to the side his
    // empty eye is on
    { n: 'circle', d: 6.4, talk: true, start() {
        const M = Monster; M.cine = null; this.mPose = 'track'; M.lookAt = this.headOf('morsel', this.look); this.mTo = [-12.75, -361.15, 1.75]; this.w2 = false; sfx('protoStep', M.pos); sfx('bells', M.pos);
        this.film({ eye: [-11.6, 0.5, -354.2], eye2: [-11.9, 0.45, -354.8], look: o => { this.protoEye(o); o[1] -= 0.8; return o; }, d: 2.6, fov: 74, lag: 4, rim: 1.1 });
      }, tick(t, t0) {
        const M = Monster, at = s => t0 < s && t >= s; M.lookAt = this.headOf('morsel', this.look);
        if (at(2.4)) this.film({ eye: [-11.05, 4.05, -357.65], eye2: [-10.95, 4.0, -357.85], look: o => this.protoEye(o), d: 4, fov: 62, fov2: 54, lag: 5 });
        if (at(2.7)) sfx('protoClicks', M.pos);
        if (at(3.1)) Dialogue.say('MARIGOLD', 'Mr. Morsel! Your blind side!', DLG_FORCE);
        if (at(3.5)) this.mTo = [CAGES.strike[0], CAGES.strike[1], 1.15, this.yawTo(CAGES.strike, this.c.morsel)];
        for (const q of [3.6, 4.1, 4.55, 5.0]) if (at(q)) { sfx('metalTap', this.c.morsel.o); this.knock(this.c.morsel, 0, 0, 0.05); }
      } },
    // the claw slides in between the bars and comes to rest along his throat
    { n: 'neck', d: 2.2, talk: true, start() {
        const M = Monster, c = this.c.morsel; this.mTo = [CAGES.strike[0], CAGES.strike[1], 1.4, this.yawTo(CAGES.strike, c)]; M.lookAt = this.headOf('morsel', this.look); this.mPose = 'track';
        this.film({ eye: o => this.pair(o, 2.5, 0.0, -0.22), eye2: o => this.pair(o, 2.15, 0.0, -0.2), look: o => this.pair(o, 0, -0.1, 0.56), d: 7, fov: 62, fov2: 54, hand: 0.8 });
      }, tick(t, t0) {
        const M = Monster, at = s => t0 < s && t >= s; M.lookAt = this.headOf('morsel', this.look); this.clawNeck(clamp((t - 0.35) / 1.0, 0, 1), t > 1.35 ? 1 : 0);
        if (at(0.35)) sfx('surgeonShing', this.moNk || this.c.morsel.o); if (at(1.15)) this.mPose = 'neck'; if (at(1.35)) { sfx('metalTap', this.moNk); sfx('heartbeat'); }
        if (at(2.0)) Dialogue.say('THIMBLE', '(his chin up off the blades, not blinking) He can\'t wrong-side me twice.', DLG_FORCE);
      } },
    // over Oliver's shoulder, to her
    { n: 'promise', d: 3.0, talk: true, say: [['THIMBLE', '(past the claw, up to her cage; gently) Don\'t worry, Posie. We don\'t have to be what they made us.']],
      start() { this.mPose = 'posie'; const h = o => this.headOf('morsel', o); this.film({ eye: o => { h(o); o[0] -= 0.94; o[1] -= 0.05; o[2] += 0.62; return o; }, eye2: o => { h(o); o[0] -= 0.82; o[1] -= 0.03; o[2] += 0.52; return o; }, look: h, d: 5, fov: 46, fov2: 42,hand: 0.6 }); },
      tick(t, t0) {
        this.clawNeck(1, 1); if (t0 < 1 && t >= 1) sfx('heartbeat');
        // (and she hears it)
        if (t0 < 3.1 && t >= 3.1) this.film({ eye: [-20.85, 4.95, -361.75], eye2: [-21.05, 5.05, -361.9], look: o => this.headOf('posie', o), d: 5, fov: 40, side: 1, hand: 0.6 });
      } },
    // and then his one eye comes back down to Oliver
    { n: 'word', d: 3.6, talk: true, say: [['THIMBLE', '(level, right into his face) They made you a monster, Oliver. You\'re the one who stayed one.']],
      start() { this.mPose = 'word'; this.film({ eye: o => this.pair(o, 1.9, -0.15, -0.14), eye2: o => this.pair(o, 1.65, -0.15, -0.12), look: o => this.pair(o, 0, -0.04, 0.46), d: 6, fov: 60, fov2: 52, hand: 0.6 }); this.sT = 0; },
      tick(t, t0) {
        const M = Monster, talking = Dialogue.current && Dialogue.current.speaker === 'THIMBLE'; M.lookAt = this.headOf('morsel', this.look);
        if (!this.sT && t > 1 && !talking) { this.sT = t; this.film({ eye: o => { this.mask(o); o[0] += 1.05; o[1] -= 0.12; o[2] += 2.2; return o; }, look: o => this.mask(o), d: 2.4, fov: 50, fov2: 38, ease: 'in', hand: 0.5, tint: [1.0, 0.72, 0.5] }); }
        const u = this.sT ? t - this.sT : 0, u0 = this.sT ? t0 - this.sT : 0, at = s => u0 < s && u >= s;
        this.clawNeck(1 - clamp((u - 1.6) / 0.5, 0, 1), 1); if (at(0.7)) { M.lookRoll = -0.5; M.twitch = 1; sfx('boneCrack', M.head); } if (at(0.9)) Dialogue.say('SPOOLWRIGHT', '(his own small voice, shaking) ...Stop it.', DLG_FORCE); if (at(1.6)) { sfx('protoWindUp', M.pos); M.lookRoll = 0.6; }
      } },
    // through his eyes: the lunge, and the claw through the bars
    { n: 'fury', d: 6.6, start() {
        const M = Monster;
        this.mPose = 'stabbed'; this.freeze = 0;
        M.hideBody = true; M.lookAt = this.headOf('morsel', this.look);
        this.mTo = [CAGES.strike[0], CAGES.strike[1], 3.6, this.yawTo(CAGES.strike, this.c.morsel)];
        this.stabs = [1.05, 1.8, 2.4, 2.9, 3.3, 3.65, 3.98, 4.3, 4.62]; this.stabI = 0;
        sfx('screech', M.pos); sfx('protoStep', M.pos);
        this.protoEye(this.a); this.chest(this.b); Cine.cut(this.a, this.b); Cine.setLight(1, 0.6, [1.0, 0.7, 0.55]); Cine.hand = 0.5;
        this.fall = null;
      },
      tick(t, t0) {
        const M = Monster, e = this.env(t, this.stabs);
        this.claw(t < 0.9 ? 0 : e, Math.min(1, t / 4));
        while (this.stabI < this.stabs.length && t >= this.stabs[this.stabI]) { this.hit(this.stabI % 3 === 2); this.stabI++; }
        if (t0 < 0.15 && t >= 0.15) sfx('protoStep', M.pos);
        if (t0 < 2.0 && t >= 2.0) sfx('laugh', M.pos);
        // the eye: his head, staring at the chest, jolting with every thrust
        const eye = this.protoEye(this.a), aim = this.chest(this.b);
        aim[1] += 0.18;
        if (t < 5.0) {
          const jolt = e * 0.12;
          V3.copy(Cine.focus, aim); V3.sub(this.d, aim, eye); V3.normalize(this.d, this.d);
          V3.addScaled(eye, eye, this.d, jolt);
          const [y, p] = Cine.aim(eye, aim);
          V3.copy(Cine.eye, eye); Cine.yaw = y + Math.sin(t * 13) * 0.01; Cine.pitch = p; Cine.roll = (M.lookRoll || 0) * 0.25 + Math.sin(t * 7) * 0.03;
          Cine.moveDur = 0; Cine.track = null;
          if (!this.fall) this.fall = { from: this.cl(eye), yaw: y, pitch: p, roll: Cine.roll };
          else { V3.copy(this.fall.from, eye); this.fall.yaw = y; this.fall.pitch = p; this.fall.roll = Cine.roll; }
        } else {
          // the view drops out of his head: down past the body, a turn, the lawn
          const F = this.fall, u = Math.min(1, (t - 5.0) / 0.85), g = u * u;
          if (!F.land) {
            // (it lands out on the lawn to one side, clear of his legs: him and the cage side on, above you)
            const c = this.c.morsel, ax = c.x - M.pos[0], az = c.z - M.pos[2], al = Math.hypot(ax, az) || 1;
            F.land = V3.create((M.pos[0] + c.x) * 0.5 - az / al * 5.2, 0.2, (M.pos[2] + c.z) * 0.5 + ax / al * 5.2);
            sfx('creak', F.from);
          }
          V3.lerp(Cine.eye, F.from, F.land, g);
          Cine.eye[1] = F.from[1] + (F.land[1] - F.from[1]) * g;
          const look = this.W(this.c.morsel, this.d, 0, 0.1, 0);
          const [y2, p2] = Cine.aim(F.land, look);
          Cine.yaw = F.yaw + wrapAngle(y2 - F.yaw) * u; Cine.pitch = F.pitch + (p2 - F.pitch) * Math.min(1, u * 1.2);
          Cine.roll = F.roll + (0.5 - F.roll) * u;
          if (t0 < 5.85 && t >= 5.85) { sfx('thump', F.land); sfx('land', F.land); Cine.shake = 1.2; M.hideBody = false; this.headOf('morsel', Cine.focus); }
        }
      } },
    // from the grass: the stabbing goes on above you until he stops moving
    { n: 'grass', d: 8.6, talk: true, start() { Cine.setLight(1.5, 1.3); this.headOf('morsel', Cine.focus); this.stabs = [0.35, 1.05, 1.85, 2.9, 5.9, 7.7]; this.stabI = 0; this.mPose = 'stabbed'; Monster.hideBody = false; },
      tick(t, t0) {
        const M = Monster, e = this.env(t, this.stabs);
        this.claw(e, t < 4 ? 1 : 0.4);
        while (this.stabI < this.stabs.length && t >= this.stabs[this.stabI]) { this.hit(this.stabI === this.stabs.length - 1); this.stabI++; }
        if (t0 < 3.4 && t >= 3.4) { Dialogue.say('THIMBLE', '(very faint, from above you) ...hey... bud... look after... them...', DLG_FORCE); }
        this.dead = Math.min(1, Math.max(0, (t - 3.3) / 4.6));
        this.armOut = Math.min(1, Math.max(0, (t - 4.2) / 1.6));
        Cine.roll += (0.48 + Math.sin(t * 0.9) * 0.02 - Cine.roll) * 0.05;
      } },
    // after: the claw comes out of him. Posie; and his own small voice
    { n: 'after', d: 2.6, talk: true, say: [['MARIGOLD', '(barely a whisper) Oliver... what have you done...'], ['SPOOLWRIGHT', '(a small, flat child\'s voice - his own) ...He shouldn\'t have said that.']],
      start() { const M = Monster; this.film({ eye: [-14.25, 1.5, -353.4], eye2: [-14.35, 1.6, -352.4], look: [-12.9, 2.9, -359.0], subject: [-12.6, 3.4, -358.9], d: 8, fov: 60 }); M.lookAt = this.headOf('posie', this.look); this.dead = 1; this.armOut = 1; },
      tick(t) {
        const M = Monster, k = Math.min(1, t / 1.4);
        this.claw(0, 0.2);
        M.cine.r[1] -= k * 0.9; M.cine.r[0] += k * 0.1; M.cine.r[6] = 1 - k;
        M.cine.l = null;
      } },
    // he walks away into the dark behind the pillar
    { n: 'leave', d: 4.6, start() { this.mTo = [CAGES.leave[0], CAGES.leave[1], 1.3]; sfx('bells', Monster.pos); Monster.cine = null; },
      tick(t) { if (t > 3.8) { Monster.active = false; Monster.visible = false; } } }
  ],

  // ---------------------------------------------------------------- drawing
  submit(vis) {
    if (Game.stage !== CAGES.S || !this.list.length) return;
    const R = RenderQueue;
    for (const c of this.list) this.drawCage(c);
    // the occupants
    if (Sculpt.ready('lv_body') && !this.c.lovey.empty) this.drawLovey();
    if (Sculpt.ready('hg_body') && !this.c.hugsley.empty) this.drawHugsley();
    if (!this.c.posie.empty) this.drawPosie();
    if (this.st >= 1 || this.mo) this.drawMorsel();
    // his staff on the floor
    if (this.staffAt && !Bat.drawFly()) {
      const s = this.staffAt;
      V3.set(this.a, s[0], 0.06, s[1]); V3.set(this.b, s[0] + 0.62, 0.05, s[1] + 0.2);
      Cast.drawStaff(this.a, this.b, PLUSH_SCALE);
    }
    // stuffing
    for (const q of this.tufts) {
      const it = R.trs('sphereLow', MAT.clothCream, q.p[0], q.p[1], q.p[2], q.sp, q.sp * 0.7, 0, q.s, q.s * (q.rest ? 0.55 : 0.85), q.s * 0.9, false);
      if (it && q.tan) { it.tint[0] = 0.92; it.tint[1] = 0.8; it.tint[2] = 0.62; }
    }
    // his arm through your eyes (his body is hidden while we look out of it)
    const M = Monster;
    if (M.active && M.hideBody && M.cine) {
      const q0 = R.count;
      if (M.cine.r) { const r = M.cine.r; M.drawKillArm(1, r[0], r[1], r[2], r[3], r[4], r[5], r[6], false); }
      if (M.cine.l && this.st === 1) { const l = M.cine.l; M.drawKillArm(-1, l[0], l[1], l[2], l[3], l[4], l[5], 0, true, l[6]); }
      M.trophyFrom = M.trophyTo = -1; M.scorch(q0);
    }
    // the snatch: his hand coming over you
    if (this.st === 1 && this.mo) this.snatchArm();
    // the stabs: red at the edges, the colour pulled apart
    this.sf = Math.max(0, this.sf - 1 / 30);
    this.jerk = Math.max(0, this.jerk - 1 / 18);
    if (this.is('fury', 'grass')) {
      const P = Renderer.post;
      P.hurt = Math.max(P.hurt || 0, 0.03 + this.sf * 0.26);
      P.fear = Math.max(P.fear || 0, this.is('fury') ? 0.09 : 0.04);
      P.redWave = Math.max(P.redWave || 0, this.sf * 0.25);
    }
  },
  snatchArm() {
    const M = Monster, mo = this.mo, L = this.loc;
    const head = V3.set(this.a, mo.p[0], 0.62 * 1.71 + 0.05 + mo.lift * 4.0, mo.p[2]);
    this.local(L, head);
    // it reaches in over your head from behind (the hand only shows in the pops of light)
    const k = Math.min(1, Math.max(0, (this.ct - 3.1) / 0.5)), sm = k * k * (3 - 2 * k);
    const start = [-0.2, 3.6, -0.4];
    const hx = start[0] + (L[0] - start[0]) * sm, hy = start[1] + (L[1] + 0.25 - start[1]) * sm, hz = start[2] + (L[2] + 0.18 - start[2]) * sm;
    M.cine = { r: null, l: [hx, hy, hz, L[0], L[1], L[2] - 0.05, Math.min(1, Math.max(0, (this.ct - 3.5) / 0.2))] };
  },

  drawCage(c) {
    const R = RenderQueue, A = this.a, B = this.b, n = c.n, r = c.r, h = c.h, TAU = Math.PI * 2;
    // the floor: a rusty iron disc
    let it = R.push('cyl', MAT.rustIron);
    if (it) basisMatrix(it.model, this.W(c, A, 0, 0, 0), c.R, c.U, c.F, r + 0.04, 0.07, r + 0.04);
    // the bars, and every other one curving in over the top to the crown
    // (open: the door stands open - the bars either side of the padlock are gone with it. Lovey's are bent apart
    // instead, where Hugsley's hand went in: Escape.bars)
    const bent = c.key === 'lovey' && typeof Escape !== 'undefined' ? Escape.bars || 0 : 0, door = c.key !== 'lovey' && c.open > 0;
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU, x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (door && Math.abs(wrapAngle(a + Math.PI / 2)) < 0.62) continue;
      if (bent > 0) {
        // the way Hugsley stands (worked out in the cage's own frame), and each bar's push away from it
        const wx = 1.3, wz = 1.3, ba = Math.atan2(wx * c.F[0] + wz * c.F[2], wx * c.R[0] + wz * c.R[2]), d = wrapAngle(a - ba), k = Math.exp(-d * d * 3.2) * bent * 0.75 * (d < 0 ? -1 : 1), a2 = a + k;
        const m0 = this.W(c, A, x, 0.06, z), m1 = this.W(c, B, Math.cos(a2) * r * 1.03, h * 0.42, Math.sin(a2) * r * 1.03);
        it = R.seg('cylLow', MAT.steel, m0, m1, 0.012); if (it) { it.tint[0] = 1.55; it.tint[1] = 1.45; it.tint[2] = 1.35; }
        this.W(c, A, x, h, z); it = R.seg('cylLow', MAT.steel, B, A, 0.012); this.W(c, B, x, h, z);
      } else it = R.seg('cylLow', MAT.steel, this.W(c, A, x, 0.06, z), this.W(c, B, x, h, z), 0.012);
      if (it) { it.tint[0] = 1.55; it.tint[1] = 1.45; it.tint[2] = 1.35; }
      if (i % 2 === 0) {
        this.W(c, A, x * 0.66, h + c.cap * 0.72, z * 0.66);
        it = R.seg('cylLow', MAT.steel, B, A, 0.012); if (it) { it.tint[0] = 1.55; it.tint[1] = 1.45; it.tint[2] = 1.35; }
        this.W(c, B, 0, h + c.cap, 0);
        it = R.seg('cylLow', MAT.steel, A, B, 0.012); if (it) { it.tint[0] = 1.55; it.tint[1] = 1.45; it.tint[2] = 1.35; }
      }
    }
    // three hoops round the bars
    for (const y of [0.08, h * 0.52, h]) for (let i = 0; i < n; i++) {
      const a0 = i / n * TAU, a1 = (i + 1) / n * TAU;
      if (y === h * 0.52 && ((door && Math.abs(wrapAngle((a0 + a1) / 2 + Math.PI / 2)) < 0.7) || bent > 0.3)) continue;
      R.seg('cylLow', MAT.rustIron, this.W(c, A, Math.cos(a0) * r, y, Math.sin(a0) * r), this.W(c, B, Math.cos(a1) * r, y, Math.sin(a1) * r), 0.018, false);
    }
    // the crown plate, a big padlock on the door, the hook
    it = R.push('cyl', MAT.rustIron); if (it) basisMatrix(it.model, this.W(c, A, 0, h + c.cap - 0.03, 0), c.R, c.U, c.F, 0.09, 0.06, 0.09);
    if (door) V3.set(A, c.x + 0.5, 0.04, c.z + 0.9 + c.r); else this.W(c, A, 0, h * 0.5, -r - 0.03);
    it = c.key === 'posie' ? null : R.push('box', MAT.copper); if (it) { basisMatrix(it.model, A, c.R, c.U, c.F, 0.09, 0.11, 0.035); it.tint[0] = 0.8; it.tint[1] = 0.7; it.tint[2] = 0.5; }
    this.W(c, B, 0, h * 0.5 + 0.08, -r - 0.03);
    it = door || c.key === 'posie' ? null : R.push('torus', MAT.steel); if (it) ringMatrix(it.model, B, c.F, 0.035);
    const hook = this.W(c, A, 0, h + c.cap + 0.12, 0);
    it = R.push('torus', MAT.steel); if (it) { ringMatrix(it.model, hook, c.R, 0.07); it.tint[0] = it.tint[1] = it.tint[2] = 1.4; }
    // the chain: links up to about three metres, then a dark run up into the rib
    V3.set(this.e, c.x, CAGES.top, c.z);
    V3.sub(this.d, this.e, hook); const cl = V3.len(this.d); V3.scale(this.d, this.d, 1 / cl);
    const links = Math.min(26, Math.floor(cl / 0.105));
    for (let k = 0; k < links; k++) {
      V3.addScaled(B, hook, this.d, 0.1 + k * 0.105);
      it = R.push('torus', MAT.steel, false);
      if (it) { ringMatrix(it.model, B, k % 2 ? c.R : c.F, 0.052); it.tint[0] = 1.25; it.tint[1] = 1.15; it.tint[2] = 1.05; }
    }
    V3.addScaled(B, hook, this.d, 0.1 + links * 0.105);
    if (cl > 0.1 + links * 0.105) R.seg('cylLow', MAT.rubber, B, this.e, 0.024, false);
  },

  // MR. MORSEL in his cage (or in the snatch, standing on the entry floor and then going up)
  drawMorsel() {
    const R = RenderQueue, A = this.a, T = Game.time, dt = Math.min(0.1, Math.max(0, T - (this.moT || T))); this.moT = T; if (!Sculpt.ready('th_arm_r')) return;
    const own = this.moO || (this.moO = { p: V3.create(), state: {}, S: PLUSH_SCALE, arms: [{}, {}], gait: Morsel.gait() }), o = own, X = own.arms;
    o.dt = dt; o.g = null; o.kick = 0; o.lean = o.roll = o.twist = o.sq = o.low = o.tip = o.tipR = o.hop = o.side = o.back = o.tail = 0; o.hands = null;
    for (const x of X) { x.at = null; x.dir = null; x.own = false; x.curl = 0.32; x.n = null; x.bend = undefined; }
    const paw = (i, x, y, z, curl) => { const q = X[i]; q.at = V3.set(q.v || (q.v = V3.create()), x, y, z); q.own = true; q.curl = curl === undefined ? 0.32 : curl; };
    let hy = 0, hp = 0.06, hr = -0.1, talk = false, bat = false, yaw = 0;
    const D = Dialogue.current, speaking = D && D.speaker === 'THIMBLE' && Dialogue.chars < D.text.length;
    if (this.st <= 1 && this.mo) {
      // the snatch: he stares up past you, the bat coming up; then the hand has him by the head and he goes up, kicking
      const mo = this.mo, y = mo.y === undefined ? mo.lift * 4.0 : mo.y, on = mo.lift < 0.02 && !mo.held && y < 0.02 && !(mo.pitch > 0.05);
      V3.set(o.p, mo.p[0], y, mo.p[2]); yaw = mo.yaw; mo.pos = o.p; talk = speaking;
      hp = 0.06 + mo.up * 0.55; hr = -0.1 * (1 - mo.up); o.lean = mo.up * 0.12 + Math.sin(T * 33) * 0.008 * mo.up; o.sq = -0.05 * mo.up;
      if (on) o.g = Gait.update(mo.gait || (mo.gait = Morsel.gait()), o.p, yaw, dt); else { if (mo.gait) mo.gait.on = false; o.kick = mo.held ? 0.55 : mo.lift > 0 ? 1.1 : 0.4; }
      o.tip = (mo.pitch || 0) + mo.lift * 0.1; o.tipR = mo.lift > 0 ? Math.sin(T * 5.1) * 0.09 : 0;
      if (mo.held) {
        // by the scruff: he hangs from it, swinging, and beats at nothing
        hp = 0.12; hr = Math.sin(T * 1.1) * 0.15; o.tipR = Math.sin(T * 1.7) * 0.08; o.tip = 0.12; for (let s = 0; s < 2; s++) paw(s, (s ? 0.55 : -0.55) + Math.sin(T * 6 + s) * 0.1, 0.85 + Math.sin(T * 7 + s * 2) * 0.22, -0.4 + Math.cos(T * 7 + s * 2) * 0.12, 0.7);
      } else if (mo.lift > 0) for (let s = 0; s < 2; s++) paw(s, (s ? 0.34 : -0.34) + Math.sin(T * 19 + s * 2) * 0.05, 1.86 + Math.sin(T * 23 + s * 3) * 0.05, -0.34, 0.85);
      else if (mo.staff !== 0) {
        // the bat in both paws: at the dark over your head, and at Harlan's knees
        bat = true; const q = this.moQ || (this.moQ = { b: null, bf: 0, free: '', l: null, r: null }), g = o.g || mo.gait || (mo.gait = Morsel.gait()); mo.stance = 'ready'; mo.spk = 0; mo.act = null;
        Bat.tick(mo, dt); if (mo.sw) { const w = Bat.swingPose(mo.sw, Bat._sp); o.twist = w[6]; o.lean = w[7]; o.side = w[8]; o.sq = -0.05; } else o.twist = -0.22;
        o.hands = M => Bat.hands(mo, q, g, 1, dt, M);
      } else if (mo.pitch > 0.2) for (let s = 0; s < 2; s++) paw(s, s ? 0.75 : -0.75, 1.25, -0.1, 0.1);
      if (mo.lift > 0.95 && Lights.blackout > 0.5) return;
    } else {
      const c = this.c.morsel, f = this.front(this.g);
      // stood at the front of the cage, his nose to the bars (forward in the cage's frame: f)
      this.W(c, o.p, f[0] * (0.2 + this.sag * 0.08), 0.07, f[2] * (0.2 + this.sag * 0.08));
      const wx = f[0] * c.R[0] + f[2] * c.F[0], wz = f[0] * c.R[2] + f[2] * c.F[2];
      yaw = Math.atan2(-wx, -wz);
      talk = speaking && this.dead < 0.5;
      const pose = this.st >= 5 ? 'dead' : this.mPose || 'grip', j = this.jerk, rx = Math.cos(yaw), rz = -Math.sin(yaw), fx = -Math.sin(yaw), fz = -Math.cos(yaw);
      o.g = Gait.stand(own.gait, o.p, yaw, 0.02);
      // a point on the front of the bars (s across to his right, y up from the cage floor); and his paw round the
      // nearest real bar to it
      const onBar = (s, y, out) => { const q = this.W(c, out, 0, y, 0); q[0] += fx * (c.r - 0.03) + rx * s; q[2] += fz * (c.r - 0.03) + rz * s; return q; };
      const grip = (i, s, y) => {
        const q = X[i], v = q.v || (q.v = V3.create()), w = onBar(s, y, this.g), e = this.e; let best = 1e9; for (let b = 0; b < c.n; b++) { const a = b / c.n * Math.PI * 2; this.W(c, e, Math.cos(a) * c.r, y, Math.sin(a) * c.r); const d = Math.hypot(e[0] - w[0], e[2] - w[2]); if (d < best) { best = d; V3.copy(v, e); } }
        q.at = v; q.own = false; q.dir = V3.copy(q.w || (q.w = V3.create()), c.U); q.curl = 1;
      };
      if (pose === 'bang') {
        // his fists on the bars, his whole back in it
        const ph = T * 2.6 * Math.PI, hit = Math.max(0, Math.sin(ph)) ** 3, bk = 1 - hit;
        o.lean = 0.06 * bk - hit * 0.2; o.twist = Math.sin(ph * 0.5) * 0.1; hp = 0.12 - hit * 0.1; hr = Math.sin(ph * 0.5) * 0.1; o.sq = 0.03 * bk - 0.05 * hit;
        for (let s = 0; s < 2; s++) { const q = onBar(s ? 0.14 : -0.14, 0.8 + bk * 0.1, this.g), v = X[s]; q[0] -= fx * (bk * 0.2 + 0.03); q[2] -= fz * (bk * 0.2 + 0.03); v.at = V3.copy(v.v || (v.v = V3.create()), q); v.own = false; v.curl = 0.95; }
      } else if (this.dead < 0.02 && pose !== 'dead') {
        // gripping the bars; talking with his head; the look over to you; the chin up
        const br = Math.sin(T * 2.4); o.lean = -0.07 + j * 0.32 + br * 0.012; hp = 0.08 + j * 0.25; o.side = Math.sin(T * 0.7) * 0.03;
        if (pose === 'glance') { hy = 1.3; hp = 0.12; o.twist = 0.3; }
        if (pose === 'defy') { hp = 0.22; o.sq = 0.05; o.lean = 0.02; }
        // turning after Oliver as he comes round him; the claw at his throat, his chin lifted off it; past it, to Posie;
        // and then his one eye on Oliver, his neck leant into the blades
        const kt = 1 - Math.exp(-dt * 5), M = Monster, at = this.neckAt || (this.neckAt = { y: 0, p: 0.1, l: -0.07 }); let wy = 0, wp = 0.08, wl = -0.07;
        if (pose === 'track') { wy = clamp(wrapAngle(Math.atan2(-(M.pos[0] - o.p[0]), -(M.pos[2] - o.p[2])) - yaw), -1.4, 1.4); wp = 0.2; o.twist = wy * 0.25; }
        if (pose === 'neck') { wy = 0.16; wp = 0.36; wl = 0.1; o.low = -0.03; o.sq = 0.03; hr = 0.16 + Math.sin(T * 23) * 0.012; }
        if (pose === 'posie') { wy = -0.12; wp = 0.42; wl = 0.05; hr = 0.1 + Math.sin(T * 1.1) * 0.04; }
        if (pose === 'word') { wy = 0.05; wp = 0.26; wl = -0.1; hr = -0.06; }
        at.y += (wy - at.y) * kt; at.p += (wp - at.p) * kt; at.l += (wl - at.l) * kt; if (pose === 'track' || pose === 'neck' || pose === 'posie' || pose === 'word') { hy = at.y; hp = at.p + br * 0.01; o.lean = at.l + br * 0.012; }
        if (pose === 'talk') { hr = Math.sin(T * 2.2) * 0.12; hp = 0.08 + Math.sin(T * 4.4) * 0.04; o.twist = Math.sin(T * 1.6) * 0.09; }
        // (each blow lifts him on his toes)
        if (pose === 'stabbed') { o.lean = 0.12 + j * 0.3; hp = 0.3 + j * 0.3; hr = Math.sin(T * 31) * 0.1 * j; o.low = 0.05 - j * 0.09; o.roll = Math.sin(T * 27) * 0.05 * j; for (const f2 of own.gait.f) f2.pitch = -0.5 * j; }
        for (let s = 0; s < 2; s++) grip(s, s ? 0.15 : -0.15, 0.76 + (pose === 'stabbed' ? 0.08 + j * 0.08 : 0));
      } else {
        // going, then gone: his knees give, he slides down the bars, his head drops, and one arm comes out between
        // them and hangs
        const d = Math.min(1, this.dead), k = d * d * (3 - 2 * d), ao = this.armOut;
        o.lean = (0.12 + j * 0.3) * (1 - k) - 0.36 * k; hp = (0.3 + j * 0.3) * (1 - k) - 0.75 * k; hr = -0.35 * k + Math.sin(T * 31) * 0.1 * j * (1 - k); hy = 0.25 * k; o.roll = 0.12 * k; o.low = 0.05 + 0.2 * k; o.twist = 0.18 * k; for (const f2 of own.gait.f) f2.yaw -= f2.s * 0.35 * k;
        grip(0, -0.15, 0.76 * (1 - k) + 0.42 * k); X[0].curl = 1 - 0.45 * k;
        const inQ = onBar(0.13, 0.76 * (1 - k) + 0.55 * k, this.e), outQ = onBar(0.11, 0.18, this.d); outQ[0] += fx * 0.32; outQ[2] += fz * 0.32; outQ[1] -= 0.25;
        if (ao < 0.05) grip(1, 0.15, 0.76 * (1 - k) + 0.55 * k); else { const q = X[1]; q.at = V3.set(q.v || (q.v = V3.create()), inQ[0] + (outQ[0] - inQ[0]) * ao, inQ[1] + (outQ[1] - inQ[1]) * ao + Math.sin(T * 1.3) * 0.01 * ao, inQ[2] + (outQ[2] - inQ[2]) * ao); q.own = false; q.curl = 0.4 - 0.2 * ao; q.bend = -0.25; }
      }
    }
    o.yaw = yaw; Morsel.pose(o).draw(); if (bat) Bat.drawHeld(this.mo, Morsel);
    // the head and his one glass eye (the flower button in it dims as he goes)
    const hyaw = yaw + hy + o.twist * 0.4, life = 1 - Math.min(1, this.dead * 1.3), er = this.earPose || (this.earPose = { b: [1.1, 1.1], u: [-0.1, 0] }), bl = T % 3.7;
    const HM = Morsel.head(hyaw, hp + o.tip + o.lean * 0.6, hr + o.roll + o.tipR); this.moHd = V3.set(this.moHd || V3.create(), HM[12] + HM[4] * 0.1, HM[13] + HM[5] * 0.1, HM[14] + HM[6] * 0.1); Morsel.at(this.moNk || (this.moNk = V3.create()), 0, 1.5, -0.2);
    // (his ears are laid back the whole time; as he goes they sink)
    for (let i = 0; i < 2; i++) { er.b[i] = 1.15 - 0.55 * (1 - life) + Math.sin(T * 41 + i) * 0.02 * life; er.b[i] = this.mPose === 'posie' ? er.b[i] * 0.45 : er.b[i]; er.u[i] = -0.1 - 0.75 * (1 - life) + Math.sin(T * 1.3 + i * 2) * 0.04 * life; }
    Cast.morselHead(HM, hyaw, { mouth: talk ? Cast.lips(T) : bat && this.mo.sw ? 1 : 0, blink: bl < 0.16 ? Math.sin(bl / 0.16 * Math.PI) * life : 0, lid: (1 - life) * 0.95, life, ears: er });
    // the holes the claw left: dark torn spots on his chest, stuffing poking out of them
    if (this.st >= 5 || this.is('fury', 'grass', 'after', 'leave')) {
      const holes = this.st >= 5 ? 6 : Math.min(6, (this.is('fury') ? this.stabI : this.is('grass') ? 9 + this.stabI : 12) >> 1); let it;
      for (let k = 0; k < holes; k++) {
        Morsel.at(A, -0.16 + (k % 3) * 0.13, 1.02 + ((k * 7) % 4) * 0.09, -0.4);
        it = R.trs('sphereLow', MAT.lining, A[0], A[1], A[2], yaw, 0, 0, 0.03, 0.035, 0.02, false); if (it) { it.tint[0] = 0.45; it.tint[1] = 0.12; it.tint[2] = 0.1; }
        Morsel.at(A, -0.15 + (k % 3) * 0.13, 1.04 + ((k * 7) % 4) * 0.09, -0.43);
        R.trs('sphereLow', MAT.clothCream, A[0], A[1], A[2], k, k * 0.6, 0, 0.022, 0.018, 0.02, false);
      }
    }
  },
  cl(v) { return V3.create(v[0], v[1], v[2]); },
  pt(out, p, yaw, x, y, z) { const S = PLUSH_SCALE, c = Math.cos(yaw), s = Math.sin(yaw); out[0] = p[0] + (x * c + z * s) * S; out[1] = p[1] + y * S; out[2] = p[2] + (-x * s + z * c) * S; return out; },

  // LOVEY on the floor of her cage: hunched over, her one arm on the bars - until she comes up snarling
  drawLovey() {
    const c = this.c.lovey, T = Game.time, lv = this.lv, B = this.lvB || (this.lvB = Bigs.make('lv')), o = B.o || (B.o = { p: V3.create(), look: {}, at: [0, 0, 0] });
    const up = lv.up || 0, snarl = lv.snarl > 0.5 && this.is('rise', 'words', 'turn', 'glance', 'fury', 'grass');
    // she faces Oliver while he is there; after, the way his claw went
    const M = Monster, tx = M.active ? M.pos[0] : CAGES.strike[0], tz = M.active ? M.pos[2] : CAGES.strike[1], p = this.W(c, o.p, 0, 0.07, 0), yaw = Math.atan2(-(tx - p[0]), -(tz - p[2])) + (this.st >= 5 ? 0.6 : 0);
    // folded up small round the place where her arm was, shaking; then on her feet, at the bars, her mouth open
    const cw = this.st >= 5 ? 0.6 : 1 - up, look = this.is('turn', 'glance', 'fury', 'grass') ? 0.7 : 0; o.yaw = yaw; o.stand = true; o.snarl = snarl;
    o.hold = true; o.low = 0.08 + cw * 0.92; o.lean = -0.06 - cw * 0.5 - (snarl ? 0.2 : 0); o.roll = -cw * 0.05; o.shake = 0.35 + cw * 0.5 + (snarl ? 0.8 : 0); o.twist = cw * 0.2; o.side = snarl ? Math.sin(T * 5) * 0.03 : 0;
    o.look.yaw = look + Math.sin(T * 0.4) * 0.06 + cw * Math.sin(T * 0.23) * 0.2; o.look.pitch = 0.05 - cw * 0.25 + up * 0.18 + (snarl ? 0.15 : 0); o.look.roll = (1 - up) * 0.16;
    // her one arm (the left): its hand on the bars in front of her
    const s = cw > 0.75 ? null : this.barAt(c, yaw, -0.34, 1.35 + up * 0.75, this.b2 || (this.b2 = V3.create())); o.hand = s; o.grip = s ? c.U : null;
    Bigs.pose(B, o).draw(B, snarl);
  },
  // the bar of cage c nearest to s across and y up, looking out along yaw
  barAt(c, yaw, s, y, out) {
    const w = this.W(c, this.g, 0, y, 0), e = this.e; w[0] += -Math.sin(yaw) * c.r + Math.cos(yaw) * s; w[2] += -Math.cos(yaw) * c.r - Math.sin(yaw) * s; let best = 1e9;
    for (let i = 0; i < c.n; i++) { const a = i / c.n * Math.PI * 2; this.W(c, e, Math.cos(a) * c.r, y, Math.sin(a) * c.r); const d = Math.hypot(e[0] - w[0], e[2] - w[2]); if (d < best) { best = d; V3.copy(out, e); } } return out;
  },

  // HUGSLEY in his: made on the same pattern as Lovey, standing, his one arm (the right) up holding the bars near
  // the top. His head follows Oliver, and while Oliver is at Mr. Morsel his mouth is open in a snarl.
  drawHugsley() {
    const c = this.c.hugsley, T = Game.time, B = this.hgB || (this.hgB = Bigs.make('hg')), o = B.o || (B.o = { p: V3.create(), look: {} }), p = this.W(c, o.p, 0, 0.07, 0), yaw = Math.atan2(-(-15 - p[0]), -(-361 - p[2]));
    const M = Monster, tgt = M.active ? M.pos : this.c.morsel.o, want = wrapAngle(Math.atan2(-(tgt[0] - p[0]), -(tgt[2] - p[2])) - yaw), snarl = this.is('turn', 'glance', 'circle', 'fury', 'grass');
    // he hangs his weight on the bar he has hold of and rocks the whole cage with it; when it is Mr. Morsel's turn he
    // throws himself at the bars
    const ram = snarl ? Math.max(0, Math.sin(T * 6.5)) ** 3 : 0; o.yaw = yaw; o.stand = true; o.wide = 0.08; o.snarl = snarl; o.lean = -0.1 - 0.16 * ram + (snarl ? 0.06 : 0); o.low = 0.12 + 0.1 * ram + (snarl ? 0.08 : 0); o.side = 0.06 + Math.sin(T * 0.8) * 0.04; o.roll = -0.05 + Math.sin(T * 0.8) * 0.03; o.twist = clamp(want, -0.9, 0.9) * 0.3; o.shake = snarl ? 1 : 0.1;
    o.look.yaw = clamp(want, -0.9, 0.9); o.look.pitch = -0.05 + ram * 0.12; o.look.roll = 0.06 + Math.sin(T * 0.4) * 0.04;
    o.hand = this.barAt(c, yaw, 0.36, Math.min(c.h - 0.35, 3.05), this.b3 || (this.b3 = V3.create())); o.grip = c.U;
    Bigs.pose(B, o).draw(B, snarl);
  },

  // POSIE in hers: up close to the bars, looking down at what he is doing
  drawPosie() {
    if (typeof Cast === 'undefined' || !Sculpt.ready('po_head')) return;
    const c = this.c.posie, D = Cast.doll, sp = this.cl(D.pos), sy = D.yaw, shy = D.headYaw, shp = D.headPitch;
    this.W(c, D.pos, 0, 0.07, 0);
    const M = Monster, tgt = M.active ? M.pos : this.c.morsel.o;
    D.yaw = Math.atan2(-(tgt[0] - D.pos[0]), -(tgt[2] - D.pos[2]));
    D.pos[0] += -Math.sin(D.yaw) * 0.14; D.pos[2] += -Math.cos(D.yaw) * 0.14;
    D.headYaw = 0; D.headPitch = -0.35 + (this.is('plead') ? 0.15 : 0);
    Cast.submitDoll();
    V3.copy(D.pos, sp); D.yaw = sy; D.headYaw = shy; D.headPitch = shp;
  }
};
