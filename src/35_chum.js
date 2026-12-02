// =====================================================================================
// CHUMLEY: an original big plush who never speaks. Tall shaggy red fur, a tall head with a tuft on top and
// two huge glossy eyes under heavy pink lids, long arms with yellow hands, yellow feet - and his belly is a
// MOUTH: a big oval maw ringed with long curved fangs, dark red inside, normally covered by a yellow fur flap.
// In an emergency he hides you: [E] at his belly and the flap drops, the fangs show, his arms scoop you in
// and the flap closes over you. It works like a locker - except the Epxirtype cannot open him. It talks to
// him instead.
// =====================================================================================
// he waits in the sorting hub's exit hall, by the door to the Core Vault
const CHUM_SPOT = { sector: 9, x: 3.0, z: -290.6, yaw: Math.PI };   // beside the vault door, facing back into the hub
// THE LAST STAND: you walk up to him and he snatches you into his belly a moment before the Epxirtype walks in.
// You watch through the fangs: he wants you handed over; Chumley will not. He tears off Chumley's arm,
// Chumley screams and fights him with the other one, and he puts his blade through Chumley's chest - the belly
// bursts and you spill out onto the floor - and hurls him away into the dark. Then he turns to you, and you run
// for the Core. (t = seconds into the scene)
const CHUM_BEATS = [3.6, 8.0, 13.0, 18.0, 20.5, 24.5, 27.5, 32.0, 36.0, 38.5];
const CHUM_SCENE = [
  [0.0, 'THIMBLE', 'CHUMLEY! Oh, you big beautiful lump - bud, this is Chum-- ...Chumley? What is it? What do you hear?'],
  [3.6, 'SPOOLWRIGHT', '(from the dark, slow, almost fond) Chumley. Old friend. Still standing guard over the scraps, I see.'],
  [8.0, 'SPOOLWRIGHT', '(closer, sniffing) No - not scraps. Cable grease. Copper. A heartbeat going far too fast... I found you. ...Butcher.'],
  [13.0, 'SPOOLWRIGHT', 'You let him slip through your arms once, Chumley. I forgave you. Open up and hand him to me, and I will forgive you again.'],
  [18.0, 'SPOOLWRIGHT', '(very quietly) ...No? You always did love them more than you loved me.'],
  [27.5, 'SPOOLWRIGHT', '(breathing hard, standing over the place where Chumley fell) I am sorry, my good friend. We were stitched on the same line, you and I...'],
  [32.0, 'SPOOLWRIGHT', 'But you were always too soft. And soft things are no USE to me anymore.'],
  [36.0, 'SPOOLWRIGHT', '(turning his head toward you, slowly) Run to the Core, Butcher. Run as fast as those little legs will carry you. I want you tired when I catch you.']
];
const CHUM_MEET = [
  ['THIMBLE', 'CHUMLEY! Oh, you big beautiful lump! Bud - this is Chumley. He doesn\'t talk. He never did.'],
  ['THIMBLE', 'But if anything big comes this way, get close to him. His belly opens up. Teeth all round, I know, I KNOW... but nothing gets you in there.'],
  ['THIMBLE', '(quietly) He\'s waving at you. I think. It\'s hard to tell with the arms.']
];
// the Epxirtype talking to Chumley while you hide inside him (it knows; it cannot get in)
const CHUM_EPX = [
  '(close, outside, sniffing) Chumley. My old soft friend. Have you seen a little man in a GrabPack?',
  '(a low hum) You never could lie, Chumley. Your belly growls when you do.',
  '(patiently) Open up, Chumley. Just a little peek. ...No? Then I will wait. I am very good at waiting.',
  '(moving away) Keep him warm for me, Chumley. I will come back for him later.',
  '(softly) We were made on the same line, you and I. Why do you always take their side?'
];
const Chum = {
  scene: null, armLost: false, gone: false, armPos: V3.create(), fling: 0, fight: 0,
  met: false, epxN: 0, epxT: 0, open: 0, openT: 0, scoop: 0, look: 0, blink: 0, locker: null, pos: V3.create(CHUM_SPOT.x, 0, CHUM_SPOT.z), m: M4.create(),
  build(L) {
    const p = this.pos, yaw = CHUM_SPOT.yaw, fx = -Math.sin(yaw), fz = -Math.cos(yaw);
    Physics.addBox(p[0] - 0.55, 0, p[2] - 0.55, p[0] + 0.55, 2.4, p[2] + 0.55, LAYER.WORLD_STATIC, SURFACE.WOOD, -1, false, CHUM_SPOT.sector);
    L.light(CHUM_SPOT.sector, p[0] + fx * 1.4, 3.4, p[2] + fz * 1.4, LIGHTING.fillColor, 2.6, 6, 1, 'bulb', 0.3);   // a lamp over him
    // his belly works as a hiding place (drawn here, not as a steel locker)
    this.locker = { id: L.lockers.length, sector: CHUM_SPOT.sector, pos: V3.create(p[0], 0, p[2]), yaw, front: V3.create(p[0] + fx * 1.0, 0, p[2] + fz * 1.0), door: 0, doorTarget: 0, occupied: false, chum: true };
    L.lockers.push(this.locker);
  },
  reset() {
    this.met = false; this.epxN = 0; this.epxT = 0; this.open = 0; this.openT = 0; this.scoop = 0;
    // past the hub, the scene has already happened: he is gone
    this.scene = null; this.fight = 0; this.fling = 0;
    this.armLost = this.gone = Game.stage >= 9 && Game.stage <= 10;
    V3.set(this.pos, CHUM_SPOT.x, 0, CHUM_SPOT.z);
    if (this.locker) this.locker.pos[1] = this.gone ? -50 : 0;
  },
  // skipping the scene: everything it does happens at once and the chase begins
  skip() {
    const S = this.scene; if (!S) return;
    if (Player.hidden === this.locker) Game.leaveLocker();
    this.armLost = true; this.gone = true; this.fight = 0; if (this.locker) this.locker.pos[1] = -50;
    L_side(this, this.armPos);
    Dialogue.reset(); Dialogue.scriptOnly = true;
    V3.set(Player.body.pos, CHUM_SPOT.x - 2.0, 0, CHUM_SPOT.z - 0.7);
    if (!Monster.active) { Monster.reset(); Monster.active = true; Monster.inVent = false; Monster.visible = true; }
    V3.set(Monster.pos, CHUM_SPOT.x, 0, CHUM_SPOT.z + 1.5); Monster.bossHold = true;
    S.t = 38.45; S.hold = 0;
  },
  // the whole scene runs from here while it plays
  updateScene(dt) {
    const S = this.scene, M = Monster, b = Player.body.pos, prev = S.t;
    Dialogue.scriptOnly = true;   // nothing else talks over this
    // each beat waits for the line before it to finish being spoken (up to a few seconds)
    const next = CHUM_BEATS.find(k => k > prev);
    if (next !== undefined && S.t + dt >= next && Dialogue.busy() && (S.hold || 0) < 4) { S.hold = (S.hold || 0) + dt; }
    else { S.hold = 0; S.t += dt; }
    const at = k => prev < k && S.t >= k;
    for (const [k, sp, line] of CHUM_SCENE) if (at(k)) Dialogue.say(sp, line, true);
    const P = Cast.plush;
    // he snatches you in, and Morsel dives for a vent
    if (at(1.6)) { this.openT = 1.2; Game.enterLocker(this.locker); P.hidden = true; sfx('chumGrowl', this.pos); }
    // the Epxirtype walks in from the hub and stops in front of him
    if (at(3.0)) {
      M.reset(); M.active = true; M.inVent = false; M.visible = true; M.bossHold = true; M.scripted = false;
      V3.set(M.pos, CHUM_SPOT.x, 0, -281.6); M.yaw = 0; M.snapLegs && M.snapLegs();
      sfx('monsterStep', M.pos);
    }
    if (M.active && S.t > 3.0 && S.t < 13) {
      // slow steps toward him; his head turns to the belly
      const tz = this.pos[2] + 2.9, dz = tz - M.pos[2];
      if (Math.abs(dz) > 0.05) { M.pos[2] += Math.sign(dz) * Math.min(Math.abs(dz), dt * 1.1); S.step = (S.step || 0) - dt; if (S.step <= 0) { S.step = 0.55; sfx('monsterStep', M.pos); } }
      M.yaw = 0;
    }
    if (at(8.0) || at(13.0)) sfx('chumGrowl', this.pos);
    // he takes hold of the arm and TEARS it off; Chumley screams and fights him with the other one
    if (at(20.5)) {
      this.armLost = true; sfx('fleshTear', this.pos); sfx('chumScream', this.pos);
      L_side(this, this.armPos); this.fling = 1;
      V3.set(_ch.a, this.pos[0] - 0.4, 1.5, this.pos[2] + 0.6); Particles.burst(_ch.a, 40, 'debris');
      Player.addTrauma(0.75); Pip.react('cry', 4);
      Dialogue.say('THIMBLE', '(from inside the vent, a strangled cry) NO! CHUMLEY!', true);
    }
    if (S.t > 20.5 && S.t < 24.5) {
      this.fight = 1;
      if (Math.sin(S.t * 9) > 0.95) { sfx('thump', M.pos); M.flinchAmt = 1; Player.addTrauma(0.15); }
    }
    // the blade goes into his chest; the belly bursts open and you spill out onto the floor
    if (at(24.5)) {
      M.pos[2] = this.pos[2] + 1.2; M.jaw = 1;
      sfx('stab', this.pos); sfx('chumScream', this.pos);
      const FX = Renderer.post; FX.flash = 0.8; FX.flashTint[0] = 0.9; FX.flashTint[1] = 0.05; FX.flashTint[2] = 0.05;
      Player.addTrauma(0.9);
      Game.leaveLocker();
      V3.set(b, CHUM_SPOT.x - 2.0, 0, CHUM_SPOT.z - 0.7); Player.yaw = Math.PI * 0.92;   // flung out beside the vault door, facing him
      Player.lockTarget = S.look; Player.lockAmt = 0;
    }
    // then hurls him away into the dark, out of sight
    if (S.t > 25.4 && !this.gone) {
      this.fight = 0;
      const k = Math.min(1, (S.t - 25.4) / 0.7);
      this.pos[0] = CHUM_SPOT.x + k * 8.5; this.pos[2] = CHUM_SPOT.z + k * 1.6;   // away to the east, out of sight
      if (k >= 1) { this.gone = true; this.locker.pos[1] = -50; sfx('crash', V3.set(_ch.a, CHUM_SPOT.x + 9, 1, CHUM_SPOT.z + 1.6)); Player.addTrauma(0.5); }
    }
    if (S.t > 24.5) { V3.set(S.look, M.pos[0], 2.2, M.pos[2]); Player.lockAmt = Math.min(0.1, Player.lockAmt + dt * 0.08); }
    // then he comes for you: run for the Core
    if (at(38.5)) {
      Player.lockTarget = null; Player.lockAmt = 0; P.hidden = false;
      Doors.setOpen('D9', true);
      M.bossHold = false; M.startChaseFrom && M.startChaseFrom(M.pos);
      Game.chaseActive = true;
      UI.setObjective('RUN! Through the door ahead - into the CORE VAULT.');
      GrabPack.showHint('RUN - into the Core Vault!');
      Dialogue.scriptOnly = false;
      Dialogue.say('THIMBLE', '(scrambling out of the vent) RUN, bud! Don\'t look back - into the vault, GO!');
      this.scene = null;
    }
  },
  update(dt) {
    if (this.scene) this.updateScene(dt);
    if (this.gone) return;
    this.blink = Math.max(0, this.blink - dt * 6); if (gameRng() < dt * 0.25) this.blink = 1;
    const inside = Player.hidden === this.locker;
    // the flap: it drops open while he takes you in or lets you out, opens a crack while you hide (so you can
    // peek between the fangs), and stays closed otherwise; it also drops open when danger is near and you
    // are close, as if offering
    if (this.locker && (this.locker.doorTimer > 0)) this.openT = 1.1;
    this.openT = Math.max(0, this.openT - dt);
    const b = Player.body.pos, dx = b[0] - this.pos[0], dz = b[2] - this.pos[2], d = Math.hypot(dx, dz);
    const danger = Game.threat > 0.4 || (Monster.active && V3.distXZ(Monster.pos, this.pos) < 25);
    const want = this.openT > 0 ? 1 : inside ? 0.18 : (danger && d < 4 && CHUM_SPOT.sector === Streaming.current) ? 0.7 : 0;
    this.open = damp(this.open, want, 5, dt);
    this.scoop = damp(this.scoop, this.openT > 0.3 ? 1 : 0, 6, dt);
    if (CHUM_SPOT.sector !== Streaming.current || !Game.isGameplay() && !inside) return;
    // his head turns to follow you
    const lw = d < 9 ? clamp(wrapAngle(Math.atan2(-dx, -dz) - CHUM_SPOT.yaw), -0.9, 0.9) : 0;
    this.look = damp(this.look, inside ? 0 : lw, 3, dt);
    if (!this.met && d < 6 && !this.scene && Game.stage === 8) { this.met = true; Dialogue.clear(); this.scene = { t: 0, look: V3.create() }; }
    else if (!this.met && d < 5.5 && !Dialogue.busy()) { this.met = true; for (const [sp, line] of CHUM_MEET) Dialogue.say(sp, line); }
    // inside him: the Epxirtype comes and talks to him through his fur
    if (inside && !this.scene) {
      this.epxT += dt;
      if (this.epxT > 3 && (!Dialogue.busy() || this.epxT > 7)) { this.epxT = -14; Dialogue.say('SPOOLWRIGHT', CHUM_EPX[this.epxN++ % CHUM_EPX.length]); sfx('monsterSniff', this.locker.front); Player.addTrauma(0.12); }
    } else this.epxT = Math.min(this.epxT, 0) + dt * 0.2;
  },
  submit(vis) {
    if (!vis[CHUM_SPOT.sector]) return;
    // the torn-off arm lies where it landed
    if (this.armLost) {
      const a = this.armPos, R0 = RenderQueue;
      V3.set(_ch.b, a[0] + 0.5, 0.12, a[2] + 0.2);
      const q = R0.seg('cyl', MAT.furMagenta, a, _ch.b, 0.14); if (q) { q.tint[0] = 1.6; q.tint[1] = 0.3; q.tint[2] = 0.38; }
      const h = R0.trs('sphere', MAT.furTan, _ch.b[0] + 0.12, 0.1, _ch.b[2] + 0.05, 0.4, 0, 0, 0.11, 0.09, 0.1); if (h) { h.tint[0] = 1.7; h.tint[1] = 1.4; h.tint[2] = 0.3; }
      const st = R0.trs('sphereLow', MAT.furLight, a[0] - 0.05, 0.14, a[2], 0, 0, 0, 0.12, 0.08, 0.12); if (st) { st.tint[0] = 1.4; st.tint[1] = 1.35; st.tint[2] = 1.25; }
    }
    if (this.gone) return;
    const R = RenderQueue, t = Game.time, p = this.pos, yaw = CHUM_SPOT.yaw, RED = [1.6, 0.3, 0.38], YEL = [1.7, 1.4, 0.3];
    const breathe = 1 + Math.sin(t * 1.6) * 0.012, sway = Math.sin(t * 0.9) * 0.02;
    M4.compose(this.m, p[0], 0, p[2], yaw, 0, sway, breathe, 1 / breathe, breathe);
    const L = (x, y, z, o) => { V3.set(_ch.l, x, y, z); return M4.transformPoint(o, this.m, _ch.l); };
    let it = Sculpt.ready('chum_fur') ? R.push('chum_fur', MAT.furMagenta) : null;
    if (it) { it.model.set(this.m); it.tint[0] = RED[0]; it.tint[1] = RED[1]; it.tint[2] = RED[2]; }
    it = Sculpt.ready('chum_tan') ? R.push('chum_tan', MAT.furTan) : null;
    if (it) { it.model.set(this.m); it.tint[0] = YEL[0]; it.tint[1] = YEL[1]; it.tint[2] = YEL[2]; }
    // inside the mouth: wet, glossy flesh - a pink gum rim, ridged rings of dark red throat going down into the
    // dark, a fleshy floor, and long curved fangs of mixed sizes all round, the longest at the top
    V3.set(_ch.f, -Math.sin(yaw), 0, -Math.cos(yaw));
    const ring = (z, rad, ry, col, thick) => { L(0, 1.0, z, _ch.a); const r = R.push('torus', MAT.gel, false); if (r) { ringMatrix(r.model, _ch.a, _ch.f, rad); r.model[4] *= thick; r.model[5] *= thick; r.model[6] *= thick; for (let k = 8; k < 11; k++) r.model[k] *= ry; r.tint[0] = col[0]; r.tint[1] = col[1]; r.tint[2] = col[2]; } };
    ring(-0.38, 0.3, 1.42, [1.05, 0.42, 0.45], 0.17);
    for (let k = 0; k < 5; k++) ring(-0.32 + k * 0.07, 0.25 - k * 0.035, 1.38, [0.55 - k * 0.07, 0.07, 0.09], 0.22);
    L(0, 1.0, 0.04, _ch.a); it = R.trs('sphere', MAT.gel, _ch.a[0], _ch.a[1], _ch.a[2], yaw, 0, 0, 0.14, 0.2, 0.06, false); if (it) { it.tint[0] = 0.16; it.tint[1] = 0.01; it.tint[2] = 0.03; }
    L(0, 0.7, -0.2, _ch.a); it = R.trs('sphere', MAT.gel, _ch.a[0], _ch.a[1], _ch.a[2], yaw, 0.3, 0, 0.2, 0.08, 0.2, false); if (it) { it.tint[0] = 0.75; it.tint[1] = 0.16; it.tint[2] = 0.18; }
    for (let k = 0; k < 20; k++) {
      const a = k / 20 * Math.PI * 2, rx = Math.cos(a) * 0.29, ry = Math.sin(a) * 0.41, top = Math.sin(a) > 0.2, bottom = Math.sin(a) < -0.5;
      if (bottom && k % 2) continue;
      const len = (top ? 0.2 : bottom ? 0.08 : 0.11) * (0.6 + 0.4 * Math.abs(Math.sin(k * 2.3)));
      // a fang in two parts: out of the gum, then curving in toward the throat
      L(rx, 1.0 + ry, -0.37, _ch.a);
      L(rx * (1 - len * 1.4), 1.0 + ry * (1 - len * 1.1), -0.43, _ch.b);
      L(rx * (1 - len * 2.7), 1.0 + ry * (1 - len * 2.3), -0.36, _ch.c);
      const w = top ? 0.036 : 0.026;
      let tt = R.seg('cyl', MAT.porcelain, _ch.a, _ch.b, w * 0.85, false); if (tt) { tt.tint[0] = 1.1; tt.tint[1] = 1.0; tt.tint[2] = 0.74; }
      tt = R.seg('cone', MAT.porcelain, _ch.b, _ch.c, w * 0.85, false); if (tt) { tt.tint[0] = 1.15; tt.tint[1] = 1.05; tt.tint[2] = 0.8; }
    }
    // the yellow belly flap, hinged at the bottom of the mouth: up and closed, or dropped forward and open
    L(0, 0.56, -0.4, _ch.a);
    const fl = Sculpt.ready('chum_flap') ? R.push('chum_flap', MAT.furTan) : null;
    if (fl) { M4.compose(fl.model, _ch.a[0], _ch.a[1], _ch.a[2], yaw, -this.open * 2.0 + Math.sin(t * 1.6) * 0.01, sway, breathe, breathe, breathe); fl.tint[0] = YEL[0]; fl.tint[1] = YEL[1]; fl.tint[2] = YEL[2]; }
    // long arms out to the sides (A-pose), scooping forward when he takes you in
    for (const sx of [-1, 1]) {
      if (sx === 1 && this.armLost) {
        // a ragged stump spilling white stuffing
        L(0.46, 1.48, 0.0, _ch.a); it = R.trs('sphereLow', MAT.furLight, _ch.a[0], _ch.a[1], _ch.a[2], 0, 0, 0, 0.17, 0.15, 0.17); if (it) { it.tint[0] = 1.4; it.tint[1] = 1.35; it.tint[2] = 1.25; }
        continue;
      }
      const k = this.fight > 0 ? 0.5 + 0.5 * Math.sin(Game.time * 9) : this.scoop;
      L(sx * 0.46, 1.48, 0.0, _ch.a);
      L(sx * (0.86 - k * 0.3), 1.12 + k * 0.05, -0.05 - k * 0.55, _ch.b);
      L(sx * (1.08 - k * 0.72), 0.78 + k * 0.25, -0.1 - k * 0.75, _ch.c);
      for (const [P0, P1, r] of [[_ch.a, _ch.b, 0.15], [_ch.b, _ch.c, 0.13]]) {
        it = R.seg('cyl', MAT.furMagenta, P0, P1, r); if (it) { it.tint[0] = RED[0]; it.tint[1] = RED[1]; it.tint[2] = RED[2]; }
        V3.lerp(_ch.d, P0, P1, 0.5); it = R.trs('sphereLow', MAT.furMagenta, _ch.d[0], _ch.d[1], _ch.d[2], 0, 0, 0, r * 1.25, r * 1.25, r * 1.25); if (it) { it.tint[0] = RED[0]; it.tint[1] = RED[1]; it.tint[2] = RED[2]; }
      }
      it = R.trs('sphereLow', MAT.furMagenta, _ch.b[0], _ch.b[1], _ch.b[2], 0, 0, 0, 0.16, 0.16, 0.16); if (it) { it.tint[0] = RED[0]; it.tint[1] = RED[1]; it.tint[2] = RED[2]; }
      // the yellow hand: a fat palm and three curled fingers
      it = R.trs('sphere', MAT.furTan, _ch.c[0], _ch.c[1] - 0.04, _ch.c[2], yaw, 0, 0, 0.1, 0.09, 0.08); if (it) { it.tint[0] = YEL[0]; it.tint[1] = YEL[1]; it.tint[2] = YEL[2]; }
      for (let f = 0; f < 3; f++) { L(sx * (1.08 - k * 0.72) + (f - 1) * 0.045, 0.7 + k * 0.25, -0.16 - k * 0.75, _ch.d); it = R.trs('sphereLow', MAT.furTan, _ch.d[0], _ch.d[1], _ch.d[2], 0, 0, 0, 0.04, 0.05, 0.04); if (it) { it.tint[0] = YEL[0]; it.tint[1] = YEL[1]; it.tint[2] = YEL[2]; } }
    }
    // the eyes: big glossy black pupils in white rims, under heavy pink lids, turning to follow you
    for (const sx of [-1, 1]) {
      L(sx * 0.13, 2.2, -0.24, _ch.a);
      let e = R.trs('sphere', MAT.porcelain, _ch.a[0], _ch.a[1], _ch.a[2], 0, 0, 0, 0.1, 0.1, 0.1); if (e) { e.tint[0] = e.tint[1] = e.tint[2] = 1.2; }
      L(sx * 0.13 + Math.sin(this.look) * 0.025, 2.2, -0.29, _ch.b);
      e = R.trs('sphere', MAT.rubber, _ch.b[0], _ch.b[1], _ch.b[2], 0, 0, 0, 0.075, 0.075, 0.06); if (e) { e.tint[0] = e.tint[1] = e.tint[2] = 0.15; }
      L(sx * 0.13 - 0.02, 2.23, -0.345, _ch.b);
      e = R.trs('sphereLow', MAT.porcelain, _ch.b[0], _ch.b[1], _ch.b[2], 0, 0, 0, 0.014, 0.014, 0.014, false); if (e) { e.tint[0] = e.tint[1] = e.tint[2] = 1.5; }
      const lid = 0.5 + this.blink * 0.5;
      L(sx * 0.13, 2.2 + 0.1 * (1 - lid), -0.245, _ch.b);
      e = R.trs('sphere', MAT.furMagenta, _ch.b[0], _ch.b[1], _ch.b[2], yaw, sx * 0.25, 0, 0.115, 0.115 * lid, 0.115); if (e) { e.tint[0] = 1.5; e.tint[1] = 0.45; e.tint[2] = 0.55; }
    }
  }
};
// where the torn-off arm lands: a couple of metres out in front of him, toward the hall
function L_side(C, out) { const yaw = CHUM_SPOT.yaw; return V3.set(out, C.pos[0] - Math.sin(yaw) * 2.2 + 0.4, 0.14, C.pos[2] - Math.cos(yaw) * 2.2 + 1.2); }
const _ch = { m: M4.create(), l: V3.create(), a: V3.create(), b: V3.create(), c: V3.create(), d: V3.create(), f: V3.create() };
