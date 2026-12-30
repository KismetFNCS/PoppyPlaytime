// =====================================================================================
// MR. MORSEL'S BODY: his skeleton (hips, chest, two legs with knees, two arms with elbows and fingers that close, a
// tail, the pouch on his hip), how he walks on it, and how he holds his bat: both paws round the handle, one above the
// other, like the ballplayer he thinks he is. Everything that shows him asks Morsel.draw - following you, up in the
// cage, going up in the claw.
// His own units: he stands 2 high (PLUSH_SCALE makes that metres), faces -z, his left is -x.
// =====================================================================================
const MO_HIP = 0.62, MO_KNEE = 0.36, MO_ANK = 0.13, MO_ARM = 0.86;
// what each point of him follows
(() => {
  const S = smoothstep, leg = (x, y, w, m) => {
    // the leg's share of a point, by side and height (m: how much of it); returns what is left for the body
    const s = x < 0 ? 2 : 6, a = S(0.68, 0.47, y) * S(0.0, 0.11, Math.abs(x)) * (m === undefined ? 1 : m); if (a <= 0) return 1;
    const foot = S(0.215, 0.115, y), up = S(0.29, 0.43, y), mid = Math.max(0, 1 - Math.abs(y - MO_KNEE) / 0.09) * 0.7, low = (1 - up) * (1 - foot);
    w(s, a * up * (1 - mid)); w(s + 1, a * mid); w(s + 2, a * low * (1 - mid)); w(s + 3, a * foot); return 1 - a;
  };
  SKINS.th_body = (x, y, z, w) => {
    if (z > 0.25 && y > 0.62 && y < 0.92 && Math.abs(x) < 0.16) { const t = S(0.24, 0.31, z); w(10, t); w(0, 1 - t); return; }
    if (x < -0.43 && y > 0.62 && y < 1.0) { const t = S(-0.42, -0.5, x); w(11, t); w(0, (1 - t) * 0.6); w(1, (1 - t) * 0.4); return; }
    const b = leg(x, y, w), t = S(0.78, 1.16, y); w(1, b * t); w(0, b * (1 - t));
  };
  SKINS.th_vest = (x, y, z, w) => { const b = leg(x, y, w, 0.45), t = S(0.78, 1.16, y); w(1, b * t); w(0, b * (1 - t)); };
  // the arm lies up +y: shoulder, elbow (and half an elbow), hand, knuckles, fingertips, thumb
  SKINS.th_arm = SKINS.th_arm_r = (x, y, z, w) => {
    const ax = Math.abs(x), mid = Math.max(0, 1 - Math.abs(y - 0.4) / 0.15) * 0.75, up = S(0.47, 0.33, y), hand = S(0.7, 0.84, y);
    const thumb = ax > 0.1 && y > 0.86 ? S(0.1, 0.145, ax) * S(0.86, 0.92, y) * S(1.09, 1.04, y) : 0, f = S(0.965, 1.04, y) * (1 - thumb), t = S(1.055, 1.1, y);
    w(0, up * (1 - mid)); w(1, mid); w(2, (1 - up) * (1 - mid) * (1 - hand)); const h = hand * (1 - mid); w(3, h * (1 - f) * (1 - thumb)); w(4, h * f * (1 - t)); w(5, h * f * t); w(6, h * thumb);
  };
  SCULPTS.th_arm_r = () => Bones.mirror(PRIM.th_arm); SCULPT_ORDER.push('th_arm_r');
})();

const Morsel = {
  rig: Bones.make([[-1, 0, 0.72, 0], [0, 0, 0.98, 0],
    [0, -0.2, MO_HIP, 0], [0, -0.22, MO_KNEE, -0.01], [0, -0.22, MO_KNEE, -0.01], [0, -0.235, MO_ANK, -0.02],
    [0, 0.2, MO_HIP, 0], [0, 0.22, MO_KNEE, -0.01], [0, 0.22, MO_KNEE, -0.01], [0, 0.235, MO_ANK, -0.02],
    [0, 0, 0.78, 0.26], [0, -0.44, 0.96, 0.03]]),
  arms: [-1, 1].map(s => Bones.make([[-1, 0, 0, 0], [-1, 0, 0.4, 0], [-1, 0, 0.4, 0], [-1, 0, 0.78, 0], [3, 0, 1.0, -0.03], [4, 0, 1.075, -0.045], [3, -s * 0.1, 0.9, -0.04]])),
  M: M4.create(), H: M4.create(), R: R3.make(), Q: R3.make(), L: R3.make(), N: R3.make(),
  a: V3.create(), b: V3.create(), c: V3.create(), d: V3.create(), e: V3.create(), f: V3.create(), k: V3.create(), l: V3.create(), n: V3.create(), o1: V3.create(), u: V3.create(),
  gait() { return Gait.make({ w: 0.138, hip: MO_HIP * PLUSH_SCALE, travel: 0.25, s0: 0.17, s1: 0.115, smax: 0.95, lift: 0.075, run: 3.0, slack: 0.07, toe: 0.16, feel: true, step: (p, G) => { if (Game.time - (Morsel.stepT || 0) > 0.07) { Morsel.stepT = Game.time; sfx('pawStep', p); } } }); },

  // world to his own space and back
  into(o, w) { const M = this.M; return this.turn(o, w[0] - M[12], w[1] - M[13], w[2] - M[14], 1 / (this.S * this.S)); },
  out(o, l) { return M4.transformPoint(o, this.M, l); },
  // a direction, the world's to his and back
  turn(o, x, y, z, k) { const M = this.M; return V3.set(o, (x * M[0] + y * M[1] + z * M[2]) * k, (x * M[4] + y * M[5] + z * M[6]) * k, (x * M[8] + y * M[9] + z * M[10]) * k); },
  back(o, x, y, z) { const M = this.M, k = 1 / this.S; return V3.set(o, (M[0] * x + M[4] * y + M[8] * z) * k, (M[1] * x + M[5] * y + M[9] * z) * k, (M[2] * x + M[6] * y + M[10] * z) * k); },
  // feet that just stand (in a cage, say): under him where he is
  stand(G, p, yaw, wide) { G.on = false; G.move = G.runK = G.sway = G.bob = G.turn = G.v = 0; for (const f of G.f) { Gait.home(f.p, G, f, p, yaw); const c = Math.cos(yaw), s = Math.sin(yaw), e = f.s * (wide || 0); f.p[0] += c * e; f.p[2] -= s * e; f.yaw = yaw - f.s * G.toe; f.pitch = f.y = 0; f.sw = false; } return G; },
  // where a resting point of his chest (or his hips) is now, in the world
  at(o, x, y, z, hips) { Bones.at(o, this.rig, hips ? 0 : 1, x, y, z); return M4.transformPoint(o, this.M, o); },

  // THE POSE. o: p (the floor under him, metres), yaw; g his Gait (feet on the floor) or none (they hang, kicking by
  // `kick`); drop: metres off that floor; lean (forward -), roll, twist (the chest round), sq (stretch +, squash -),
  // side, hop, low (knees giving), tip and tipR (all of him over, when he is thrown); arms: [left, right], each { at: world or own-space point (own: true), dir: a handle's direction or
  // nothing, thumb: which way along it, curl 0..1, n: which way the palm faces }; tail; breath
  pose(o) {
    const S = this.S = o.S || PLUSH_SCALE, r = this.rig, G = o.g, T = Game.time, R = this.R, L = this.L, a = this.a, b = this.b, c = this.c, d = this.d;
    this.cy = Math.cos(o.yaw); this.sy = Math.sin(o.yaw); M4.compose(this.M, o.p[0], o.p[1] + (o.drop || 0), o.p[2], o.yaw, o.tip || 0, o.tipR || 0, S, S, S);
    const lean = o.lean || 0, roll = o.roll || 0, sq = o.sq || 0, tw = o.twist || 0, hop = o.hop || 0, mv = G ? G.move : 0, rk = G ? G.runK : 0, sw = G ? G.sway : 0, br = Math.sin(T * 1.7) * 0.5 + 0.5;
    // the hips: over the foot he is standing on, tipping and turning with each step; drawn down when a planted foot is
    // further off than the leg is long
    let hy = 0.705 + sq * 0.62 - (o.low || 0) + hop / 1 + (G ? G.bob / S : 0), hx = (o.side || 0) + sw * 0.035 * mv, hz = o.back || 0;
    if (G) {
      let need = 0;
      for (const f of G.f) { if (f.sw) continue; this.into(a, f.p); const h = Math.min(0.42, Math.hypot(a[0] - hx - f.s * 0.2, a[2] - hz)), top = a[1] + MO_ANK + Math.sqrt(0.2376 - h * h) + 0.1; if (hop < 0.02) need = Math.max(need, hy - top); }
      G.dip = damp(G.dip || 0, Math.min(0.16, need), 18, o.dt || 0.016); hy -= G.dip;
    }
    R3.euler(R, sw * -0.16 * mv + tw * 0.25, lean * 0.4, roll * 0.55 + sw * 0.055 * mv); Bones.put(r, 0, R, hx, hy, hz, 1 - sq * 0.45, 1 + sq * 0.8, 1 - sq * 0.45);
    R3.euler(L, tw * 0.75 + sw * 0.26 * mv, lean * 0.6 - 0.05 * rk * mv, roll * 0.45 - sw * 0.075 * mv); Bones.from(r, 1, L, 1 - sq * 0.45 + br * 0.012, 1 + sq * 0.8 + br * 0.01, 1 - sq * 0.45 + br * 0.02);
    // the legs
    for (let i = 0; i < 2; i++) {
      const s = i ? 1 : -1, q = 2 + i * 4, f = G && G.f[i]; Bones.at(a, r, 0, s * 0.2, MO_HIP, 0);
      let fy = -s * 0.16, fp = 0;
      if (f) {
        this.into(b, f.p); fy = wrapAngle(f.yaw - o.yaw); fp = f.pitch; const h = b[1] + f.y / S + Math.max(0, hop) * 0.9;
        // the ankle over the ball of the foot (or the heel, toe up)
        const px = fp < 0 ? -0.2 : 0.08, z = -0.02 - px, y = MO_ANK - 0.03, zz = z * Math.cos(fp) + y * Math.sin(fp), yy = y * Math.cos(fp) - z * Math.sin(fp);
        const lz = px + zz; b[0] += Math.sin(fy) * lz; b[2] += Math.cos(fy) * lz; b[1] = h + 0.03 + yy;
      } else {
        // off the floor: they hang and kick
        const k = o.kick || 0, w = T * (9 + k * 9) + i * 2.6; Bones.at(b, r, 0, s * 0.235, MO_ANK - 0.02, -0.03 + 0.03 * Math.sin(T * 1.3 + i)); b[2] += Math.sin(w) * 0.2 * k; b[1] += (0.06 + 0.1 * Math.cos(w)) * k; fp = -0.35 + Math.sin(w + 1) * 0.35 * k;
      }
      V3.set(c, s * 0.16 - Math.sin(fy) * 0.6, 0, -Math.cos(fy)); Bones.knee(d, a, b, 0.262, 0.232, c);
      this.bone2(r, q, q + 1, q + 2, a, d, b, c, s * 0.02, -0.26, -0.01, s * 0.015, -0.23, -0.01, _moF, 1);
      R3.euler(R, fy, fp, 0); Bones.put(r, q + 3, R, b[0], b[1], b[2]);
    }
    // the tail wags, and the pouch swings on its strap
    const J = o.state || (o.state = {}), tl = J.tail || (J.tail = Spring.make()), pc = J.pouch || (J.pouch = Spring.make()), dt = o.dt || 0.016;
    Spring.to(tl, (o.tail || 0) * Math.sin(T * 11) * 0.6 + (G ? -G.turn * 0.06 : 0), 3.2, 0.35, dt); Spring.to(pc, (G ? G.bob / S * 3 + Math.abs(sw) * 0.12 * mv : 0) + hop * 0.5, 3.4, 0.25, dt);
    R3.euler(L, tl.x, 0.1, 0); Bones.from(r, 10, L); R3.euler(L, 0, sw * 0.12 * mv, -clamp(pc.x, -0.4, 0.6)); Bones.from(r, 11, L);
    // the arms (hands: whatever he is holding says where his paws go, now that his chest is in its place)
    const A = o.hands ? o.hands(this) : o.arms; for (let i = 0; i < 2; i++) this.arm(i, A && A[i], J, dt);
    return this;
  },
  // two bones and the half-turned one between them: from a by way of k to b, resting along (x0..) and (x1..), the bend
  // facing `pole`; v0 is where the pole pointed at rest
  bone2(r, q0, qm, q1, a, k, b, pole, x0, y0, z0, x1, y1, z1, v0, s) {
    const u = this.u, w = this.n, R = this.R, Q = this.Q; V3.set(u, x0, y0, z0); V3.sub(w, k, a); R3.align(R, u, v0, w, pole); Bones.put(r, q0, R, a[0], a[1], a[2], s, s, s);
    V3.set(u, x1, y1, z1); V3.sub(w, b, k); R3.align(Q, u, v0, w, pole); Bones.put(r, q1, Q, k[0], k[1], k[2], s, s, s); R3.mix(this.N, R, Q, 0.5); Bones.put(r, qm, this.N, k[0], k[1], k[2], s * 1.03, s, s * 1.03);
  },
  arm(i, A, J, dt) {
    const s = i ? 1 : -1, r = this.arms[i], K = MO_ARM, sh = this.a, t = this.b, wr = this.c, el = this.d, F = this.f, X = this.k, R = this.Q, H = this.L, pole = this.l, n = this.o1;
    Bones.at(sh, this.rig, 1, s * 0.385, 1.33, 0);
    if (A && A.at) { if (A.own) V3.copy(t, A.at); else this.into(t, A.at); } else Bones.at(t, this.rig, 1, s * 0.6, 0.64, -0.12);
    // (he is only a plush: no further than his arm goes)
    V3.sub(F, t, sh); let L = V3.len(F) || 1; const mx = A && A.dir ? 0.86 : 0.8; if (L > mx) { V3.scale(F, F, mx / L); V3.add(t, sh, F); L = mx; }
    V3.set(pole, s * (0.62 - 0.3 * (A && A.dir ? 1 : 0)), -0.75, 0.5); let curl = A && A.curl !== undefined ? A.curl : 0.32;
    if (A && A.dir) {
      // round a handle: the thumb lies along it, the fingers go on from the forearm, squared to it
      V3.scale(F, F, 1 / L); F[2] -= 0.55; F[1] += 0.1; const D = A.thumb || A.dir; if (A.own) V3.copy(X, D); else this.turn(X, D[0], D[1], D[2], 1 / this.S); V3.scale(X, X, -s);
      R3.basis(H, X, F); R3.apply(wr, H, 0, 0.215 * K, -0.105 * K); V3.sub(wr, t, wr); if (curl === 0.32) curl = 1;
      Bones.knee(el, sh, wr, 0.4 * K, 0.38 * K, pole); V3.set(n, -H[6], -H[7], -H[8]);
    } else {
      // free: the paw goes on from the forearm, palm in toward him low down, out in front when it is up
      V3.copy(wr, t); Bones.knee(el, sh, wr, 0.4 * K, 0.53 * K, pole); const up = smoothstep(1.15, 1.65, t[1]);
      if (A && A.n) V3.copy(n, A.n); else V3.set(n, -s * (1 - up * 0.8), -0.25 * (1 - up), -0.25 - up);
      V3.sub(F, wr, el); V3.normalize(F, F); V3.set(wr, el[0] + F[0] * 0.38 * K, el[1] + F[1] * 0.38 * K, el[2] + F[2] * 0.38 * K);
    }
    const u = this.u, w = this.n, P = this.R; V3.set(u, 0, 1, 0);
    V3.sub(w, wr, el); V3.normalize(w, w); V3.set(pole, w[0] + n[0] * 0.35, w[1] + n[1] * 0.35, w[2] + n[2] * 0.35); V3.sub(F, el, sh); R3.align(P, u, _moF, F, pole); Bones.put(r, 0, P, sh[0], sh[1], sh[2], K, K, K);
    V3.set(u, 0, 1, 0); R3.align(this.N, u, _moF, w, n); Bones.put(r, 2, this.N, el[0], el[1], el[2], K, K, K); R3.mix(_moH, P, this.N, 0.5); Bones.put(r, 1, _moH, el[0], el[1], el[2], K * 1.03, K, K * 1.03);
    if (!(A && A.dir)) { R3.euler(_moH, 0, A && A.bend !== undefined ? A.bend : -0.12, 0); R3.mul(H, this.N, _moH); }
    Bones.put(r, 3, H, wr[0], wr[1], wr[2], K, K, K);
    // (the fingers take a moment to close)
    const g = J.curl || (J.curl = [0.3, 0.3]); g[i] = damp(g[i], curl, 14, dt); const q = g[i];
    R3.euler(_moH, 0, -1.25 * q, 0); Bones.from(r, 4, _moH, K, K, K); R3.euler(_moH, 0, -1.35 * q, 0); Bones.from(r, 5, _moH, K, K, K); R3.euler(_moH, -s * -0.9 * q, -0.5 * q, 0); Bones.from(r, 6, _moH, K, K, K);
  },
  // his body, vest and arms, as posed
  draw() {
    Bones.draw('th_body', MAT.furTan, this.rig, this.M); Bones.draw('th_vest', MAT.clothGreen, this.rig, this.M, _moVest);
    Bones.draw('th_arm', MAT.furTan, this.arms[0], this.M); Bones.draw('th_arm_r', MAT.furTan, this.arms[1], this.M);
  },
  // where his head goes: on top of his chest; yaw is the world's, pitch and roll his own
  head(yaw, pitch, roll) { const S = this.S; this.at(this.e, 0.04, 1.71, -0.02); return M4.compose(this.H, this.e[0], this.e[1], this.e[2], yaw, pitch, roll, S * 1.08, S, S); }
};
const _moF = V3.create(0, 0, -1), _moH = R3.make(), _moVest = [1.08, 0.9, 1.25];
// a stuffed foot on a hard floor: a soft pat with a little scuff in it
SFX.pawStep = function (t, pos) { const out = Audio.dest(pos, 'sfx', 2.2, 1.1), v = 0.5 + Math.random() * 0.35; Audio.noise(t, 0.05, 0.2 * v, 260 + Math.random() * 120, 'lowpass', out, 0.7); Audio.tone(t, 'sine', 118 + Math.random() * 22, 62, 0.07, 0.2 * v, out); Audio.noise(t + 0.012, 0.05, 0.035 * v, 2300 + Math.random() * 900, 'bandpass', out, 0.8); };
