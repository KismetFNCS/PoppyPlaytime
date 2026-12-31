// THE DRILL ============================================================================
// How the burnt Prototype kills you. He is on you in half a second, has you by the collar and lifts you off the floor to his face; his other hand comes up
// beside your face, the needle fingers fold over each other notch by notch and wind together into one long bit; it
// coughs, stops, and runs; he looks at you along it, and then he puts it through you.
//   dr_bit     the finished bit, five cutting edges round a core, along +y from 0 (the chuck) to 0.66 (the point)
//   dr_chuck   the toothed collar that turns with it
// Everything here is in world space at his true size; arms() hands it to him at the size he was sculpted (Monster.un).
// =====================================================================================
(() => {
  const PI = Math.PI, parts = {
    dr_bit: () => {
      const g = Tailor.make(), N = 5, saw = s => { s -= Math.floor(s); return s < 0.8 ? s / 0.8 : (1 - s) / 0.2; };
      g.sheet({ nu: 80, nv: 96, wrap: true, solid: true, flip: false, mat: (u, v) => (v < 0.03 ? MAT.copper : MAT.steel), at: (u, v, o) => {
        const a = -u * 2 * PI, y = 0.66 * v, c = 0.092 * Math.pow(1 - v, 0.8) + 0.0025, r = c * (0.58 + 0.42 * saw((a + 12.5 * v) * N / (2 * PI))); o[0] = Math.cos(a) * r; o[1] = y; o[2] = Math.sin(a) * r; return o;
      } });
      return g.mesh();
    },
    dr_chuck: () => {
      const g = Tailor.make(), ring = (y, r, h, m) => g.sheet({ nu: 28, nv: 6, wrap: true, solid: true, mat: () => m, at: (u, v, o) => { const a = -u * 2 * PI, q = r + 0.012 * Math.sin(v * PI); o[0] = Math.cos(a) * q; o[1] = y + (v - 0.5) * h; o[2] = Math.sin(a) * q; return o; } });
      ring(-0.05, 0.078, 0.07, MAT.spiderIron); ring(0.0, 0.1, 0.05, MAT.copper); ring(0.045, 0.086, 0.05, MAT.steel);
      g.disc([0, 0.07, 0], [0, 1, 0], 0.088, 0.02, MAT.steel); g.disc([0, -0.085, 0], [0, -1, 0], 0.078, 0.02, MAT.steel);
      for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI, c = Math.cos(a), s = Math.sin(a); g.tube([[c * 0.1, -0.022, s * 0.1], [c * 0.126, 0, s * 0.126], [c * 0.1, 0.022, s * 0.1]], 0.013, MAT.copper, false, 6); }
      for (let i = 0; i < 5; i++) { const a = i / 5 * 2 * PI; g.tube([[Math.cos(a) * 0.088, 0.03, Math.sin(a) * 0.088], [Math.cos(a) * 0.07, 0.12, Math.sin(a) * 0.07]], 0.014, MAT.rubberRed, false, 7); }
      return g.mesh();
    }
  };
  for (const k in parts) { SCULPTS[k] = parts[k]; SCULPT_ORDER.push(k); }
})();
const Drill = {
  on: false, t: 0, cue: 0, wrap: 0, spin: 0, rate: 0, grabK: 0, far: 0, spark: 0, bore: 0, push: 0, LOCK: 5.3, BITE: 4.25,
  W: V3.create(), A: V3.create(), eye: V3.create(), look: V3.create(), F: V3.create(), Rt: V3.create(), U: V3.create(), p: V3.create(), q: V3.create(), a: V3.create(), b: V3.create(), x: V3.create(), z: V3.create(),
  // a scene that ends with him getting you (the climb, the platform, the train)
  take() {
    if (Game.invulnerable || Admin.god || !Game.isGameplay()) return;
    const M = Monster; Cine.stop(); M.cine = null; M.ruinArms = null; M.lookAt = null; M.hunch = 0; M.lean = 0; M.airborne = false; M.active = M.visible = true; Game.failReason = 'EPXIRTYPE'; setState(STATE.JUMPSCARE);
  },
  begin() {
    const M = Monster; this.on = true; this.t = 0; this.cue = 0; this.wrap = 0; this.spin = 0; this.rate = 0; this.grabK = 0; this.bore = 0; this.push = 0; this.spark = 0; M.k = 1.22; M.kT = Game.time; V3.copy(M.kAt, M.pos); V3.copy(this.look, M.head);
    if (Ruin.head) Ruin.head.own = false; sfx('screech', M.pos);
  },
  // the notches his fingers close in: each one a hard stop
  notch(t) { let k = 0; for (const [a, d] of [[1.4, 0.3], [1.65, 0.33], [1.9, 0.37]]) k += d * smoothstep(a, a + 0.09, t); return Math.min(1, k); },
  update(dt) {
    const M = Monster, G = Game, t = (this.t += dt), P = Renderer.post, B = this.BITE, c = n => this.cue === n && (this.cue++, true);
    // caught; held out at the end of his arm, all of him in front of you; and in, to his face
    const out = smoothstep(0.55, 1.15, t), inn = smoothstep(2.0, 2.75, t), lift = out, up = smoothstep(0.85, 1.3, t);
    G.placeJumpscareMonster(3.4 - 1.1 * smoothstep(0, 0.5, t) + 2.35 * out - 2.65 * inn); M.speed = t < 0.5 ? 4 : t < 1.15 || inn > 0 && inn < 1 ? 1.4 : 0; M.lean = -0.1 * smoothstep(2.7, 3.3, t) - 0.08 * smoothstep(B - 0.1, B + 0.2, t);
    this.grabK = M.kill.grab = smoothstep(0.42, 0.62, t); M.headTilt = 0; M.flinchAmt = 0; M.jaw = 0.5 + 0.3 * smoothstep(B - 0.3, B, t); M.lookYaw = 0; M.lookPitch = 0; M.lookRoll = 0.34 * (smoothstep(1.15, 1.3, t) * (1 - smoothstep(1.95, 2.05, t)) - smoothstep(2.8, 2.95, t) * (1 - smoothstep(3.35, 3.45, t))); M.animateLegs(dt, false);
    this.far = out * (1 - inn); const E = this.eye, F = this.F, R = this.Rt, U = this.U; V3.copy(E, Player.eyePos); const roof = Level.ceilingAt(E[0], E[2]) - 0.35, y1 = Math.min(M.pos[1] + 2.9, roof), y2 = Math.min(M.pos[1] + 3.33 * 1.22 - 0.3, roof);
    E[1] = lerp(lerp(E[1], Math.max(E[1] + 0.3, y1), out), Math.max(E[1] + 0.4, y2), inn); const sway = 0.03 * Math.sin(t * 1.9) * lift, hx = -Math.sin(Player.yaw), hz = -Math.cos(Player.yaw); E[0] -= hz * sway; E[2] += hx * sway;
    V3.sub(F, M.head, E); V3.normalize(F, F); V3.set(this.p, 0, 1, 0); V3.cross(R, F, this.p); V3.normalize(R, R); V3.cross(U, R, F);
    // the other hand: up beside him where you can watch it; then up beside your face; levelled at you, drawn back, put in
    const lev = smoothstep(2.85, 3.25, t), back = smoothstep(2.95, 3.35, t) * (1 - smoothstep(3.42, 3.6, t)), hit = smoothstep(3.42, 3.6, t); this.bore = smoothstep(B, this.LOCK - 0.15, t);
    const creep = smoothstep(3.7, B, t), jig = this.rate / 48;
    const f = lerp(lerp(0.98, 1.02, lev) + back * 0.24, 0.86 - 0.12 * creep - 0.24 * this.bore, hit), r = -lerp(lerp(0.5, 0.46, lev), 0.36 - 0.2 * this.bore, hit), u = lerp(-0.32, lerp(-0.2, -0.25 + 0.15 * this.bore, hit), lev);
    const W = this.W, Q = this.q; V3.addScaled(W, E, F, f); V3.addScaled(W, W, R, r); V3.addScaled(W, W, U, u);
    V3.set(Q, M.pos[0] - hx * 1.25, M.pos[1] + lerp(1.1, 3.0, up), M.pos[2] - hz * 1.25); V3.addScaled(Q, Q, R, -1.45); V3.lerp(W, Q, W, inn);
    V3.addScaled(W, W, R, Math.sin(t * 61) * 0.006 * jig); V3.addScaled(W, W, U, Math.cos(t * 53) * 0.006 * jig);
    // where it points: up, leaning in; then across you, at the middle of what you see
    const A = this.A; V3.scale(A, U, 1); V3.addScaled(A, A, F, -0.3); V3.addScaled(A, A, R, lerp(-0.12, 0.22, inn)); V3.normalize(A, A);
    V3.addScaled(this.p, E, F, lerp(0.22, 0.07, creep)); V3.sub(this.p, this.p, W); V3.normalize(this.p, this.p); V3.lerp(A, A, this.p, lev); V3.normalize(A, A);
    // the motor: a cough, a stop, and then it runs; it drags as it bites
    const want = t < 2.12 ? 0 : t < 2.3 ? 16 : t < 2.5 ? 0 : t < B ? 48 : 34 + 12 * Math.sin(t * 9); this.rate = damp(this.rate, want, t < 2.6 ? 26 : 9, dt); this.spin += this.rate * dt; this.wrap = this.notch(t);
    // you
    this.push = damp(this.push, t > B ? 0.42 : t > 3.6 ? 0.05 : 0, 9, dt);
    V3.lerp(this.look, M.head, W, 0.16 * inn + 0.25 * creep); V3.set(this.p, M.pos[0], M.pos[1] + 2.45, M.pos[2]); V3.lerp(this.look, this.look, this.p, 0.92 * out * (1 - inn)); Player.lockTarget = this.look; Player.lockAmt = Math.min(1, Player.lockAmt + dt * 10);
    Player.trauma = t < 0.42 ? 0.3 : t < 0.75 ? 0.95 : t < 2.5 ? 0.12 : t < B ? 0.2 + 0.25 * creep : 0.75 + 0.25 * this.bore; const rm = Settings.values.reduceMotion ? 0.3 : 1; Player.updateCamera(dt, rm);
    const C = Player.cam, buzz = t > B ? rm * (0.012 + 0.01 * this.bore) : 0; for (let i = 0; i < 3; i++) C.eye[i] += E[i] - Player.eyePos[i]; C.eye[1] -= 0.1 * this.push; V3.addScaled(C.eye, C.eye, F, -this.push + Math.sin(t * 97) * buzz); C.eye[1] += Math.sin(t * 83) * buzz;
    // (your own neck looks from where you stood: up here it has to be worked out again)
    { const q = Cine.aim(C.eye, this.look), j = Player.trauma * Player.trauma * 0.035 * rm; C.yaw += wrapAngle(q[0] - C.yaw) * lift + Math.sin(t * 43) * j; C.pitch = lerp(C.pitch, q[1], lift) + Math.sin(t * 37 + 1) * j; }
    Renderer.setCamera(C.eye, C.yaw, C.pitch + Math.sin(t * 71) * buzz, C.roll + 0.03 * Math.sin(t * 2.1) * lift + 0.16 * this.bore + Math.sin(t * 89) * buzz * 1.6, Settings.values.fov); Player.updateFlashlight(dt);
    // what you hear and see of it
    const tip = this.p; V3.addScaled(tip, W, A, 0.8);
    if (t > 0.45 && c(0)) { sfx('grab'); sfx('metalHit', W); }
    if (t > 0.9 && c(1)) { sfx('laugh'); sfx('servoWhine', W); }
    if (t > 1.4 && c(2)) this.click(7); if (t > 1.65 && c(3)) this.click(9); if (t > 1.9 && c(4)) this.click(14);
    if (t > 2.12 && c(5)) sfx('drillCough', W); if (t > 2.5 && c(6)) sfx('drillRun', W); if (t > 3.42 && c(7)) sfx('protoWindUp', W);
    if (t > B && c(8)) { sfx('drillBite'); sfx('stab'); for (let i = 0; i < 3; i++) G.fracture[i] = C.eye[i]; G.fracture[3] = 4; G.fractureAmt = 1; }
    this.spark -= dt; if (this.spark < 0 && this.rate > 20) { this.spark = t > B ? 0.03 : 0.085; Particles.burst(W, 1, 'spark'); if (t > B) { V3.addScaled(this.q, C.eye, F, 0.55); V3.addScaled(this.q, this.q, U, -0.06); Particles.burst(this.q, 3, 'spark'); } }
    Particles.update(dt, C.eye);
    const bz = t > B ? 0.5 + 0.5 * Math.sin(t * 47) : 0; P.redWave = t < B ? 0.05 + 0.03 * Math.sin(t * 9) + 0.12 * creep : 0.3 + 0.6 * this.bore + 0.08 * bz; P.fear = 1; P.flash = t > 0.45 && t < 0.52 ? 0.35 : t > B && t < B + 0.1 ? 0.7 : bz * 0.12 * (1 - this.bore);
    P.flashTint[0] = 1; P.flashTint[1] = t < 1 ? 0.05 : 0.32; P.flashTint[2] = t < 1 ? 0.02 : 0.08; P.fade = smoothstep(this.LOCK - 0.2, this.LOCK - 0.04, t);
    Lights.update(dt, G.time + t, Streaming.visible); Audio.updateChase(false);
    if (t >= this.LOCK) { this.on = false; Player.lockAmt = 0; Player.lockTarget = null; Player.trauma = 0; M.catchCooldown = 2; M.kill.on = false; M.lean = 0; M.flinchAmt = 0; setState(STATE.FAILURE_STATE); }
  },
  click(n) { sfx('drillFold', this.W); V3.addScaled(this.q, this.W, this.A, 0.12); Particles.burst(this.q, n, 'spark'); Lights.pulse(this.q, 1, 0.6, 0.25, 4, 1.6, 0.16, 0); Player.addTrauma(0.12); },
  // his arms while it goes on: the bony hand that holds you up, and this
  arms(M) {
    const R = RenderQueue, K = M.kill, B = this.a, H = this.b, X = M.un(this.W, this.q), ce = M.un(Player.cam.eye, _mh.ce), cy = ce[1] - M.pos[1] - M.bodyBob, cz = -Math.hypot(ce[0] - M.pos[0], ce[2] - M.pos[2]), k = K.grab;
    M.drawKillArm(-1, -0.8 + 0.56 * k, cy - 0.75 + 0.44 * k, cz + 1.0 - 0.4 * k, 0, cy - 0.27 * k, cz + 0.1 * k, 0, true, k);
    M.bodyPoint(B, 0.3, 2.39 + M.rise(), -0.47); const c = Math.cos(M.yaw), s = Math.sin(M.yaw), cn = this.p, A = this.A, chrome = (it, v) => { if (it) { it.tint[0] = v; it.tint[1] = v * 0.97; it.tint[2] = v; } return it; };
    V3.addScaled(cn, X, A, -0.1); V3.lerp(H, B, cn, 0.5); H[0] += c * 0.34; H[2] -= s * 0.34; H[1] -= 0.16;
    R.trs('sphere', MAT.clothWine, B[0], B[1], B[2], 0, 0, 0, 0.1, 0.1, 0.1); R.seg('cyl', MAT.steel, B, H, 0.045); R.seg('box', MAT.steel, B, H, 0.06); Ruin.wires(H, 3, 0.35, 2); R.trs('sphere', MAT.copper, H[0], H[1], H[2], 0, 0, 0, 0.075, 0.075, 0.075); Proto.fore(H, cn);
    // a frame round the bit's own line, turning with it
    const x = this.x, z = this.z, u = Math.abs(A[1]) < 0.9 ? V3.set(z, 0, 1, 0) : V3.set(z, 1, 0, 0); V3.cross(x, A, u); V3.normalize(x, x); V3.cross(z, x, A);
    const S = this.spin, cs = Math.cos(S), sn = Math.sin(S), rx = this.look2 || (this.look2 = V3.create()), rz = this.look3 || (this.look3 = V3.create()); for (let i = 0; i < 3; i++) { rx[i] = x[i] * cs + z[i] * sn; rz[i] = z[i] * cs - x[i] * sn; }
    let it = R.push('dr_chuck', MAT.steel); if (it) { basisMatrix(it.model, X, rx, A, rz, 1, 1, 1); chrome(it, 2.0); }
    const w = this.wrap, hot = this.bore, core = smoothstep(0.55, 1, w);
    if (core > 0.02) { it = R.push('dr_bit', MAT.steel); if (it) { V3.addScaled(cn, X, A, 0.05); const fat = core * (1 + 4.2 * hot * hot); basisMatrix(it.model, cn, rx, A, rz, fat, 0.6 + 0.4 * core, fat); chrome(it, 3.4); it.emis[0] = 0.03 * hot; it.emis[1] = 0.006 * hot; } }
    if (w > 0.985) return;
    // the fingers, on their way to being it
    const n = 14, a = this.a, b = this.b;
    for (let f = 0; f < 5; f++) {
      const twitch = 0.06 * Math.sin(this.t * 23 + f * 2.1) * (1 - w);
      for (let i = 0; i <= n; i++) {
        const v = i / n, fan = (0.05 + (0.3 + twitch) * v - 0.16 * v * v) * (f === 4 ? 0.85 : 1), cone = 0.086 * Math.pow(1 - v, 0.8) + 0.003, r = lerp(fan, cone, w), g = f / 5 * 2 * Math.PI - 12.5 * v * w, y = 0.05 + v * lerp(0.82, 0.66, w), p = i & 1 ? b : a, q = i & 1 ? a : b;
        for (let j = 0; j < 3; j++) p[j] = X[j] + A[j] * y + (rx[j] * Math.cos(g) + rz[j] * Math.sin(g)) * r;
        if (i) chrome(R.seg(i === n ? 'cone' : 'cylLow', MAT.steel, q, p, 0.0165 - 0.007 * v), 3.2); if (i === 0 || i === 5 || i === 10) chrome(R.trs('sphereLow', MAT.steel, p[0], p[1], p[2], 0, 0, 0, 0.034 - 0.012 * v, 0.034 - 0.012 * v, 0.034 - 0.012 * v), 2.2);
      }
    }
  }
};
