// =====================================================================================
// THE CLIMB (Ending st 13 and 14): up through the Core with him climbing alongside. He never follows you up the
// stairs; he goes up the scaffold beside them, level with your eyes, and takes swings at you. Twice he tears the next
// flight out of the wall, and then the only way on is a magnet plate (41_handwork.js). At the top he goes through the
// walkway to the platform, crawls up the west wall, and sits there watching while you look for the last plate. He
// takes you off the end of that haul, in the air, before you get there (Ending s15).
// ph: 0 the first flight, 1 the landing at 6 m (plate), 2 the third flight and its girder, 3 the landing at 18 m
// (plate), 4 the high walkway, 5 the walkway is gone and he is on the wall.
// =====================================================================================
const Climb = {
  ph: 0, pt: 0, data: [], cols: [[], [], []], stop: [], torn: [0, 0, 0], sw: null, G: null, next: 2, tear: null, side: 1, low: 0, air: 0, vis: false,
  a: V3.create(), b: V3.create(), c: V3.create(), d: V3.create(), h: [0, 1].map(() => ({ w: V3.create(), f: V3.create(), u: V3.create(), curl: 0.6, s: 0.95 })),
  // the three planes he climbs on: ax the axis that runs along it, at where it is, n the side he is on, off how far out
  STAIR: { ax: 2, at: 3.15, n: -1, off: 2.85, yaw: -Math.PI / 2 }, BRIDGE: { ax: 0, at: -266.3, n: -1, off: 2.85, yaw: Math.PI }, WALL: { ax: 2, at: -40, n: 1, off: 2.6, yaw: -Math.PI / 2 },
  SIT: [-37.4, 15.6, -277], CORNER: [-16, 24.02, -265.3],
  // the pieces he can tear out: pivot y, z (each runs toward +z from it), how far it swings, how far it then drops
  PIECE: [[6, -280, 0.95, 0], [18, -280, 1.35, 12.2], [24, -285.5, 1.5, 0]],

  // ---------- build ----------
  // build fn's geometry as a piece of its own (drawn by itself, so that it can move) and remember its colliders
  piece(L, S, i, fn) { const B = L.builders[S], n = Physics.colliders.length; L.builders[S] = makeMeshBuilder(); fn(); this.data[i] = L.builders[S].finish(); L.builders[S] = B; this.cols[i] = Physics.colliders.slice(n); },
  build(L, S) {
    const G = (ax, ay, az, bx, by, bz, r, m) => Layouts.beam(L, S, ax, ay, az, bx, by, bz, r, m || MAT.rustIron);
    // the scaffold beside the stair, and the trestle under the high walkway
    for (const z of [-281, -276, -271, -266.4]) G(3.15, 0, z, 3.15, 23.7, z, 0.06);
    for (let y = 2; y <= 22; y += 2) if (y !== 6) G(3.15, y, -281, 3.15, y, -266.4, 0.035);
    for (const [y, z] of [[2, -281], [8, -276], [14, -281], [18, -271]]) G(3.15, y, z, 3.15, y + 4, z + 5, 0.028, MAT.steel);
    for (const x of [-1.5, -6.5, -11.5]) G(x, 0, -266.3, x, 23.7, -266.3, 0.06);
    for (let y = 12; y <= 22; y += 2) G(3.15, y, -266.3, -13.5, y, -266.3, 0.035);
    // where you would walk off into nothing once a piece is gone
    this.stop = [[[3.4, 6, -280.15, 5.5, 7.05, -280.0], [3.4, 12, -270.0, 5.5, 13.05, -269.9]], [[3.4, 18, -280.15, 5.5, 19.05, -280.0], [3.4, 24, -270.0, 5.5, 25.05, -269.9]], [[-16.8, 24, -267.25, -15.2, 25.05, -267.1], [-16.8, 24, -285.5, -15.2, 25.05, -285.4]]].map(p => p.map(q => { const c = Physics.addBox(...q, LAYER.WORLD_STATIC, SURFACE.METAL, -1, true, S); c.enabled = false; return c; }));
    this.lamp = L.light(S, -33.4, 20.5, -274.6, [1.0, 0.56, 0.36], 0, 16, 1, 'none', 0.08);
    // a lamp by each plate, lit when it is the only way on
    this.pl = [[4.4, 16.4, -266.2], [4.4, 27.6, -266.4], [-16, 27.4, -283.6]].map(q => L.light(S, q[0], q[1], q[2], [0.62, 0.8, 1.0], 0, 7, 1, 'none', 0.5));
    // the frame the last plate hangs in, over the way on to the platform
    for (const x of [-17.0, -15.0]) G(x, 24, -285.7, x, 28.5, -285.7, 0.055, MAT.steel);
    G(-17.05, 28.45, -285.7, -14.95, 28.45, -285.7, 0.055, MAT.steel); G(-17, 27.0, -285.7, -15, 27.0, -285.7, 0.03, MAT.steel);
  },
  // (after every other plate: HandWork.build)
  plates(L) {
    const S = 4; if (!L.sectors[S] || !this.data[0]) return;
    const add = (w, n, py, to, mid) => { const sp = { S, w, n, y: to[1] - 0.02, F: { id: 'climb', steps: [0], S }, i: 1, end: false, done: false, glow: 0, blue: 0, red: 0, plate: null, col: null, X: V3.create(n[1], 0, -n[0]), N: V3.create(n[0], 0, n[1]), to: V3.create(...to), mid: V3.create(...mid) }; HandWork.addPlate(L, sp, py); return sp; };
    for (const y of [16.4, 28]) { Layouts.beam(L, S, 4.4, y + 0.5, -262, 4.4, y + 0.3, -264.52, 0.07, MAT.steel); Layouts.beam(L, S, 4.4, y - 0.6, -262, 4.4, y - 0.3, -264.52, 0.05, MAT.steel); }
    add([4.4, -264.5], [0, -1], 16.4, [4.6, 12.02, -268], [4.4, 14.2, -270.5]); add([4.4, -264.5], [0, -1], 28, [4.6, 24.02, -267], [4.4, 26.2, -270.5]);
    this.last = add([-16, -285.62], [0, 1], 27.4, [-16, 24.02, -287.4], [-16, 26.6, -282]);
  },

  // ---------- state ----------
  reset() {
    this.ph = 0; this.pt = 0; this.sw = null; this.G = null; this.tear = null; this.next = 2; this.low = 0; this.air = 0; this.torn[0] = this.torn[1] = this.torn[2] = 0; this.p = null;
    for (let i = 0; i < 3; i++) { for (const c of this.cols[i]) c.enabled = true; for (const c of this.stop[i] || []) c.enabled = false; }
    if (this.lamp) { this.lamp.base = 0; for (const l of this.pl) l.base = 0; } Monster.perch = null;
  },
  gone(i) { if (!this.torn[i]) this.torn[i] = 9; for (const c of this.cols[i]) c.enabled = false; for (const c of this.stop[i]) c.enabled = true; },
  holding() { return !!this.G; },
  to(ph) { this.ph = ph; this.pt = 0; this.sw = null; this.next = Math.max(this.next, 1.6); Ending.objective(); },
  // put straight into a later part (a checkpoint)
  from(ph) {
    this.reset(); if (ph >= 2) this.gone(0); if (ph >= 4) this.gone(1); if (ph >= 5) { this.gone(2); this.lamp.base = 34; } this.ph = ph;
    const M = Monster, b = Player.body.pos; M.active = M.visible = true; M.bossHold = true; M.whole = true; M.airborne = false; M.ruinArms = null; M.hunch = 0; M.tuck = 0.6;
    if (ph >= 5) { this.p = this.WALL; V3.set(M.pos, ...this.SIT); M.yaw = this.WALL.yaw; } else { this.p = this.STAIR; V3.set(M.pos, 0.3, Math.max(0, b[1] - 5.6), ph ? b[2] : -279); M.yaw = this.STAIR.yaw; }
    M.perch = M.pos[1] > 0.4 ? (l, o) => this.foot(l, o) : null; M.groundAt = () => M.pos[1]; M.snapLegs();
  },

  // ---------- him ----------
  // where a foot holds on: on the plane he is climbing, on the nearest rail, the front legs high and the back ones low
  foot(l, o) {
    const M = Monster, p = this.p, ot = 2 - p.ax, sd = l.rest[0] > 0 ? 1 : -1, rk = clamp((l.rest[2] + 1.3) / 2.6, 0, 1), sg = p.ax === 0 ? Math.cos(M.yaw) : -Math.sin(M.yaw), y = M.pos[1] + (p === this.WALL ? lerp(5.6, -0.3, rk) : lerp(3.6, -0.2, rk));
    o[p.ax] = M.pos[p.ax] + sg * sd * (p === this.WALL ? 2.9 - 0.9 * Math.abs(rk - 0.5) : 2.3 - 0.5 * rk); o[ot] = p.at + p.n * 0.1; o[1] = p === this.WALL ? y : Math.max(0.05, Math.round(y / 2) * 2); return o;
  },
  // up (or along) the plane p after a place: along s, height y, no faster than v
  climb(dt, p, s, y, v) {
    const M = Monster, ot = 2 - p.ax, k = v * dt, ds = clamp(s - M.pos[p.ax], -k * 1.5, k * 1.5), dy = clamp(y - M.pos[1], -k * 1.6, k), across = p.at + p.n * p.off, sp = Math.hypot(ds, dy) / Math.max(dt, 1e-3);
    M.pos[p.ax] += ds; M.pos[1] += dy; M.pos[ot] = damp(M.pos[ot], across, 5, dt); M.yaw += wrapAngle(p.yaw - M.yaw) * Math.min(1, dt * 6); M.speed = damp(M.speed, sp, 6, dt); V3.set(M.vel, 0, 0, 0);
    const up = M.pos[1] > 0.4; if (up !== !!M.perch) M.perch = up ? (l, o) => this.foot(l, o) : null; M.groundAt = up ? () => M.pos[1] : () => 0; M.airborne = false;
    if (sp > 0.8 && gameRng() < dt * 1.6) sfx('glassScrape', M.pos);
    return Math.abs(s - M.pos[p.ax]) < 0.6 && Math.abs(y - M.pos[1]) < 0.3;
  },
  // both hands: holding on to the scaffold (k how high), unless one of them has something else to do
  hands(dt) {
    const M = Monster, p = this.p, ot = 2 - p.ax, sg = p.ax === 0 ? Math.cos(M.yaw) : -Math.sin(M.yaw), T = Game.time, sit = p === this.WALL; if (M.pos[1] < 0.4 && !this.sw && !this.tear) { M.ruinArms = null; return; }
    for (let i = 0; i < 2; i++) {
      const A = this.h[i], sd = i ? 1 : -1, W = this.c; W[p.ax] = M.pos[p.ax] + sg * sd * (sit ? 2.3 : 2.0); W[ot] = sit ? M.pos[ot] + 2.5 : p.at + p.n * 0.15; W[1] = M.pos[1] + (sit ? 1.6 + 0.12 * Math.sin(T * 1.1 + i * 2) : 5.7 + (i ? 0.5 : -0.2) + 0.25 * Math.sin(M.pos[1] * 1.6 + M.pos[p.ax] * 1.3 + i * Math.PI));
      if (sit) { V3.set(A.f, 0.5, -1, 0); V3.set(A.u, 1, 0.4, 0); A.curl = 0.25; } else { V3.set(A.f, 0, 0.5, 0); A.f[ot] = -p.n; V3.set(A.u, 0, 1, 0); A.u[ot] = p.n * 0.4; A.curl = 0.72; }
      let busy = false; const S = this.sw, t = this.tear;
      if (S && S.arm === i) { busy = true; this.swing(S, W, A); } else if (t && t.hold) { busy = true; V3.set(W, t.x, t.y, t.z + sd * 1.3 * sg); V3.set(A.f, 1, -0.5, 0); A.curl = 0.85; }
      else if (this.G && this.G.arm === i) { busy = true; V3.copy(W, this.G.eye); W[1] -= 0.5; V3.set(A.f, 0, 0.3, 0); A.f[ot] = -p.n; A.curl = 0.8; }
      if (A.T === undefined || T - A.T > 0.5) V3.copy(A.w, W); else V3.damp ? V3.damp(A.w, A.w, W, busy ? 30 : 9, dt) : V3.lerp(A.w, A.w, W, 1 - Math.exp(-(busy ? 30 : 9) * dt)); A.T = T;
    }
    M.ruinArms = { l: this.h[0], r: this.h[1] };
  },

  // ---------- a swing at you: drawn back, a place picked (it glows), down, stuck in the grating for a moment ----------
  WU: 0.95, LOCK: 0.5, HIT: 1.12, FREE: 1.85, END: 2.3,
  swing(S, W, A) {
    const p = this.p, ot = 2 - p.ax, M = Monster, t = S.t, g = S.at, up = this.d; up[p.ax] = lerp(M.pos[p.ax], g[p.ax], 0.5) + 0.6 * (S.arm ? 1 : -1); up[ot] = p.at + p.n * 1.0; up[1] = g[1] + 3.1;
    const k = smoothstep(0, this.WU * 0.8, t), d = smoothstep(this.WU, this.HIT, t), b = smoothstep(this.FREE, this.END, t);
    V3.copy(this.b, W); V3.lerp(W, this.b, up, k); V3.lerp(W, W, g, d * d); V3.lerp(W, W, this.b, b); V3.set(A.f, 0, lerp(0.6, -1, d), 0); A.f[ot] = -p.n * lerp(0.4, 0.5, d); A.curl = lerp(0.1, 0.45, d); V3.set(A.u, 0, 1, 0); A.u[ot] = p.n;
  },
  swipe(dt, lead) {
    const M = Monster, b = Player.body.pos, v = Player.body.vel, S = this.sw, E = Ending;
    if (!S) {
      if (this.tear || this.G || Player.zip || Dialogue.chars > 0 && this.pt < 1.5) return; this.next -= dt; if (this.next > 0) return;
      const sg = this.p.ax === 0 ? Math.cos(M.yaw) : -Math.sin(M.yaw); this.sw = { t: 0, at: V3.copy(V3.create(), b), arm: (b[this.p.ax] - M.pos[this.p.ax]) * sg > 0 ? 1 : 0, lead: lead && gameRng() < 0.6 ? 0.5 : 0.12 }; sfx('protoWindUp', M.head); sfx('servo', M.head); return;
    }
    const t0 = S.t; S.t += dt; const at = s => t0 < s && S.t >= s;
    if (S.t < this.LOCK) { V3.set(S.at, b[0] + v[0] * S.lead, b[1] + 0.05, b[2] + v[2] * S.lead); if (this.p === this.STAIR) S.at[0] = clamp(S.at[0], 3.5, 7.5); else S.at[2] = -265.25; }
    if (at(this.WU)) sfx('whoosh', M.head);
    if (at(this.HIT)) {
      sfx('protoStep', S.at); sfx('metalHit', S.at); Particles.burst(S.at, 24, 'spark'); Particles.burst(S.at, 8, 'debris'); E.quake(0.34); Lights.pulse(S.at, 1, 0.5, 0.2, 7, 5, 0.25, 0);
      if (Math.hypot(b[0] - S.at[0], b[2] - S.at[2]) < 1.05 && Math.abs(b[1] - S.at[1]) < 1.7 && !Player.zip) { this.grabbed(S.arm); return; }
      if (!E.said.miss) E.bark('miss', 'MARIGOLD', 'Watch the floor! When it glows, MOVE!');
    }
    if (at(this.FREE)) sfx('glassScrape', S.at);
    if (S.t > this.END) { this.sw = null; this.next = [1.5, 1.6, 1.5, 1.4, 1.3, 9][this.ph] + gameRng() * 0.9; }
  },
  // he has you: hauled in toward his face until you fight your way out of his hand
  grabbed(arm) {
    this.sw = null; this.G = { t: 0, n: 0, arm, eye: V3.copy(V3.create(), Player.cam.eye), e0: V3.copy(V3.create(), Player.cam.eye) }; GrabPack.reset(); Player.snapTether && Player.snapTether(); V3.set(Player.body.vel, 0, 0, 0);
    sfx('grab', Player.cam.eye); sfx('hurt'); sfx('laugh', Monster.head); Player.addTrauma(0.6);
  },
  held(dt) {
    const G = this.G, M = Monster, E = Ending, t = (G.t += dt), k = smoothstep(0, 1.1, t); if (!G) return;
    V3.copy(this.a, M.head); V3.sub(this.b, G.e0, M.head); const l = V3.len(this.b) || 1; V3.addScaled(this.a, M.head, this.b, 2.5 / l); this.a[1] = lerp(G.e0[1] + 0.5, M.head[1] - 0.3, 0.6); V3.lerp(G.eye, G.e0, this.a, k * (1 - 0.06 * G.n));
    E.pov(G.eye[0] + Math.sin(t * 31) * 0.02, G.eye[1] + Math.sin(t * 27) * 0.02, G.eye[2], M.head, Math.min(1, dt * 9), Math.sin(t * 11) * 0.06); Cine.fov = 70; Renderer.post.fear = 0.8; M.jaw = 0.9;
    E.prompt = '[E] BREAK FREE  ' + G.n + ' / 6';
    if (Input.justPressed.has('KeyE') || Input.mouseJust[0] || Input.padJust(2)) { G.n++; E.quake(0.15); sfx('metalTap', G.eye); Particles.burst(G.eye, 6, 'spark'); }
    if (G.n >= 6 || (Admin.god && t > 1.6)) { this.G = null; this.next = 2.6; Cine.release(0.25); sfx('monsterHurt', M.head); Player.hurt(22, 'EPXIRTYPE', null, true); return; }
    if (t > 3.6) { this.G = null; M.perch = null; M.whole = false; Cine.stop(); sfx('scream', M.head); Drill.take(); }
  },

  // ---------- tearing a flight out ----------
  rip(i, x, y, z, line) { this.tear = { i, t: 0, x, y, z, hold: true, line }; for (const c of this.stop[i]) c.enabled = true; this.sw = null; sfx('metalHit', V3.set(this.a, x, y, z)); sfx('protoWindUp', Monster.head); },
  tearing(dt) {
    const T = this.tear, t0 = T.t, t = (T.t += dt), at = s => t0 < s && t >= s, P = V3.set(this.a, T.x, T.y, T.z);
    if (at(0.35) || at(0.65)) { sfx('metalCrush', P); Particles.burst(P, 12, 'spark'); Ending.quake(0.2); }
    if (at(0.95)) { this.gone(T.i); this.torn[T.i] = 0.001; Ending.boom(T.x + 1, T.y, T.z, 0.9); sfx('crash', P); sfx('collapse', P); Ending.quake(0.5); if (T.line) Dialogue.say('MARIGOLD', T.line, DLG_WALK); }
    T.hold = t < 1.25; if (t > 1.7) this.tear = null;
  },
  fall(dt) { const on = this.ph === 1 ? 0 : this.ph === 3 ? 1 : this.ph === 5 ? 2 : -1; for (let i = 0; i < 3; i++) this.pl[i].base = i === on ? 2.6 + 1.6 * Math.sin(Game.time * 5) : 0; for (let i = 0; i < 3; i++) if (this.torn[i] && this.torn[i] < 8) { const t0 = this.torn[i], t = (this.torn[i] += dt), q = this.PIECE[i]; if (t0 < 0.75 && t >= 0.75) { V3.set(this.a, i === 2 ? -16 : 4.4, q[0] - 3, q[1] + 7); sfx('crash', this.a); Particles.burst(this.a, 24, 'debris'); Ending.quake(0.35); } } },
  // the piece's place now: swung down about its foot, and then (if there is nothing under it) away
  put(i, m) {
    const [y, z, a, drop] = this.PIECE[i], t = this.torn[i], u = clamp(t / 0.75, 0, 1), th = t ? a * u * u - 0.05 * Math.sin(Math.min(1, Math.max(0, t - 0.75) * 2.4) * Math.PI * 2) * Math.exp(-4 * Math.max(0, t - 0.75)) : 0, c = Math.cos(th), s = Math.sin(th), d = drop && t > 0.75 ? 9 * (t - 0.75) * (t - 0.75) : 0; if (drop && d > drop) return false;
    const sh = this.tear && this.tear.i === i && !t ? Math.sin(Game.time * 60) * 0.02 * smoothstep(0.2, 0.9, this.tear.t) : 0;
    m.fill(0); m[0] = 1; m[5] = c; m[6] = s; m[9] = -s; m[10] = c; m[15] = 1; m[12] = sh; m[13] = y - (c * y - s * z) - d; m[14] = z - (s * y + c * z); return true;
  },

  // ---------- st 13 ----------
  tick(dt, t) {
    const M = Monster, b = Player.body.pos, E = Ending; this.pt += dt; M.active = M.visible = true; M.bossHold = true; M.whole = true; E.rumble(dt, 4); this.fall(dt);
    if (this.G) { this.held(dt); if (this.G) this.hands(dt); return; }
    const busy = this.sw || this.tear; Ruin.eyeA += dt * (this.sw ? 14 : 4); Ruin.eyeK = this.sw ? 1 : 0.6 + 0.3 * Math.sin(t * 3); Ruin.wing = 0.5 + 0.4 * Math.sin(t * 2.2); M.jaw = this.sw ? 1 : 0.35; M.tuck = 0.6; M.lookAt = V3.copy(this.look || (this.look = V3.create()), Player.cam.eye);
    M.bow(this.sw && this.sw.t > this.WU && this.sw.t < this.FREE ? -0.42 : -0.16, this.p === this.STAIR && M.pos[1] < 0.4 ? clamp(0.9 - b[1] * 0.16, 0, 0.9) : 0.1, dt, 5); Renderer.post.fear = Math.max(Renderer.post.fear || 0, this.sw ? 0.5 * smoothstep(0, 0.8, this.sw.t) : 0);
    this.low = Math.max(0, this.low - dt);
    if (this.ph < 4) { this.p = this.STAIR; this.climb(dt, this.p, clamp(b[2] + (busy ? 0 : -0.8), -281.5, -268.5), Math.max(0, b[1] - (this.low > 0 ? 12 : 5.6)), this.low > 2 ? 7 : 3.4); }
    if (this.ph === 0) {
      if (E.at(3.4)) E.bark('m1', 'SPOOLWRIGHT', '(in Morsel\'s voice) Wait up, bud! Wait up! My legs are only little!');
      if (b[1] > 5.1) { this.to(1); this.rip(0, 3.5, 9.2, -274.8, 'He\'s taken the stairs! The plate, Rich! Up there, the magnet! Fire a hand at it!'); E.objective(); }
    } else if (this.ph === 1) {
      if (b[1] > 11.6 && !Player.zip) { this.to(2); this.low = 5.5; E.want = 6; E.gird = 1; E.gk = 0; E.gfall = 0.001; E.gcol.enabled = true; E.boom(1.2, 11, -270, 1); sfx('monsterHurt', M.head); sfx('crash', E.g); Dialogue.say('MARIGOLD', 'It\'s across the stairs! Pull it, Rich, pull it off!', DLG_WALK); Game.saveCheckpoint(4); E.objective(); }
    } else if (this.ph === 2) {
      E.pull(dt, b); if (this.pt > 9) E.bark('m3', 'SPOOLWRIGHT', '(his own voice) You told me to WAIT! I waited thirty YEARS!');
      if (b[1] > 17.1) { this.to(3); this.rip(1, 3.5, 20.8, -275.2, 'Not again! There\'s another one, over the top landing! Shoot it!'); E.objective(); }
    } else if (this.ph === 3) { E.pull(dt, b); if (b[1] > 23.6 && !Player.zip) { this.to(4); this.air = 0.9; sfx('scream', M.head); Dialogue.say('MARIGOLD', 'Along the walkway! Don\'t stop, don\'t let him get ahead of you!', DLG_WALK); E.objective(); } }
    else if (this.ph === 4) {
      // along under the walkway, his head over the edge of it, always a little in front of you
      this.p = this.BRIDGE; this.air -= dt; this.climb(dt, this.p, clamp(b[0] + clamp(Player.body.vel[0] * 0.25, -1.5, 1.5), -12.6, 1.2), 17.9, this.air > 0 ? 9 : 5.4); if (this.air > 0) M.airborne = true; Lights.pulse(V3.set(this.a, M.pos[0], 25.4, -267.6), 1, 0.66, 0.45, 9, 7, 0.07, 0);
      if (b[0] < -11.5 && !this.sw) { this.to(5); E.top(); return; }
    }
    if (!this.tear) this.swipe(dt, this.ph >= 3); else this.tearing(dt);
    this.hands(dt);
  },

  // ---------- st 14: through the walkway, up the wall, and there he sits ----------
  wall(dt, t) {
    const M = Monster, b = Player.body.pos, E = Ending, S = this.SIT, W = this.WALL; this.pt += dt; M.active = M.visible = true; M.bossHold = true; M.whole = true; this.fall(dt); const q = this.pt, at = s => q - dt < s && q >= s;
    if (this.sit) { V3.copy(M.pos, S); this.p = W; M.yaw = W.yaw; }
    else if (q < 1.15) {   // he throws himself across, into the walkway
      if (at(0.02) || !this.f0) { this.f0 = V3.copy(V3.create(), M.pos); M.perch = null; sfx('scream', M.head); } const k = q / 1.15; M.airborne = true; V3.set(M.pos, lerp(this.f0[0], -18.5, k), lerp(this.f0[1], 18.5, k) + Math.sin(k * Math.PI) * 1.2, lerp(this.f0[2], -275, k)); M.yaw += wrapAngle(Math.PI / 2 - M.yaw) * Math.min(1, dt * 5); M.ruinArms = null; M.armReach = 1; M.speed = 0;
      if (at(0.95)) { this.gone(2); this.torn[2] = 0.001; E.boom(-16, 24, -275, 1.5); sfx('crash', E.g); sfx('collapse', E.g); E.quake(0.6); }
    } else if (q < 2.1) { const k = (q - 1.15) / 0.95; V3.set(M.pos, lerp(-18.5, S[0], k), lerp(18.5, 6.5, k * k), lerp(-275, S[2], k)); M.airborne = true; if (at(2.05)) { sfx('protoStep', M.pos); E.quake(0.3); Particles.burst(M.pos, 20, 'debris'); } }
    else if (q < 5.6) { if (!M.perch || this.p !== W) { this.p = W; M.airborne = false; M.perch = (l, o) => this.foot(l, o); M.groundAt = () => M.pos[1]; M.snapLegs(); } const k = smoothstep(2.1, 5.3, q); M.pos[0] = S[0]; M.pos[2] = S[2] + Math.sin(k * 9) * 0.25; M.pos[1] = lerp(6.5, S[1], k); M.yaw = Math.PI / 2; M.speed = 2.6 * (1 - k); this.lamp.base = 34 * k; M.ruinArms = null; M.armReach = 0.9; if (gameRng() < dt * 3) sfx('glassScrape', M.pos); }
    else { this.sit = true; sfx('headSnap', M.head); }
    Ruin.eyeA = -Math.PI / 2; Ruin.eyeK = 0.15; Ruin.wing = 0.25 + 0.1 * Math.sin(t); M.lookAt = V3.copy(this.look || (this.look = V3.create()), Player.cam.eye);
    if (this.sit) { if (!M.perch) { M.perch = (l, o) => this.foot(l, o); M.groundAt = () => M.pos[1]; M.airborne = false; M.snapLegs(); } this.lamp.base = 34; M.speed = 0; M.jaw = 0.15; M.bow(-0.3 + 0.03 * Math.sin(t * 0.9), 0.5, dt, 4); M.headTilt = 0.3 * Math.sin(t * 0.37); this.hands(dt); } else M.bow(-0.2, 0.2, dt, 5);
  },
  // (drawn whether or not the ending is on: until he tears them out they are simply the stairs)
  submit(vis) {
    if (!vis[4] || !this.data[0]) return; const R = RenderQueue;
    for (let i = 0; i < 3; i++) { const n = 'fin_piece' + i; if (!Renderer.meshes[n] || this.up !== this.data) Renderer.meshes[n] = Renderer.uploadMesh(this.data[i]); const it = R.push(n, MAT.steel, true); if (it && !this.put(i, it.model)) it.model.fill(0); } this.up = this.data;
    const S = this.sw; if (S && Ending.st === 13 && S.t > 0.25 && S.t < this.HIT) { const k = smoothstep(0.25, this.LOCK, S.t), r = 1.05, on = S.t > this.LOCK ? 1 : 0.55; for (const [q, y] of [[r, 0.02], [r * 0.55, 0.03]]) { const it = R.trs('torus', MAT.screen, S.at[0], S.at[1] + y, S.at[2], 0, 0, 0, q, 0.1, q, false); if (it) { it.emis[0] = 1.7 * k * on; it.emis[1] = 0.16 * k * on; it.emis[2] = 0.05 * k; } } Lights.pulse(S.at, 1, 0.12, 0.05, 4, 2.6 * k, 0.06, 0); }
  }
};
