// =====================================================================================
// LOVEY AND HUGSLEY'S BODIES: one skeleton for the two of them (they were cut from one pattern): hips, belly, chest
// and neck, long legs with knees and feet that roll from heel to toe, and the one arm each has left, with an elbow, a
// wrist and four fingers and a thumb that close. Whatever shows them (the cages, getting out, the train) says where
// they are and what they are doing; the walking, the weight and the breathing are here.
// Their own units: hips 2.06, neck 2.94, facing -z, their left -x; BIG_K makes that metres.
// =====================================================================================
const BIG_K = 0.95;
// how much bigger the hand is drawn than it is sewn (about the wrist), and the rig of one arm with that hand on it
const BIG_HAND = 1.4;
const bigArm = m => { const h = (b, x, y, z) => [b, x * BIG_HAND, -1.66 + (y + 1.66) * BIG_HAND, -0.035 + (z + 0.035) * BIG_HAND]; return Bones.make([[-1, 0, 0, 0], [-1, 0, -0.82, -0.015], [-1, 0, -0.82, -0.015], [-1, 0, -1.66, -0.035], ...[0, 1, 2, 3].map(i => h(3, 0, -1.93, -0.115 + i * 0.05)), ...[0, 1, 2, 3].map(i => h(4 + i, -m * 0.014, -2.02, -0.12 + i * 0.052)), h(3, -m * 0.01, -1.79, -0.14)]); };
(() => {
  const S = smoothstep;
  SKINS.lv_body = SKINS.hg_body = SKINS.lv_trim = SKINS.hg_trim = (x, y, z, w) => {
    const s = x < 0 ? 4 : 9, a = S(2.08, 1.84, y) * S(0, 0.06, Math.abs(x));
    if (a > 0) {
      const foot = S(0.24, 0.1, y), toe = foot * S(-0.2, -0.3, z), up = S(0.98, 1.18, y), mid = Math.max(0, 1 - Math.abs(y - BIG_KNEE) / 0.16) * 0.75, low = (1 - up) * (1 - foot);
      w(s, a * up * (1 - mid)); w(s + 1, a * mid); w(s + 2, a * low * (1 - mid)); w(s + 3, a * (foot - toe)); w(s + 4, a * toe);
    }
    const b = 1 - a; if (b <= 0) return; const t1 = S(2.02, 2.28, y), t2 = S(2.26, 2.56, y), nk = S(2.8, 2.92, y) * S(0.17, 0.1, Math.abs(x));
    w(0, b * (1 - t1)); w(1, b * t1 * (1 - t2)); w(2, b * t2 * (1 - nk)); w(3, b * nk);
  };
  const arm = m => (x, y, z, w) => { const mid = Math.max(0, 1 - Math.abs(y + 0.82) / 0.2) * 0.75, up = S(-0.94, -0.7, y); w(0, up * (1 - mid)); w(1, mid); w(2, (1 - up) * (1 - mid)); };
  SKINS.lv_arm = arm(1); SKINS.lv_arm_l = arm(-1);
  // the hand: palm, four fingers in two pieces each (told apart front to back), a thumb
  const hand = m => (x, y, z, w) => {
    x = x * m / BIG_HAND; y = -1.66 + (y + 1.66) / BIG_HAND; z = -0.035 + (z + 0.035) / BIG_HAND; const th = S(-0.12, -0.155, z) * S(-1.99, -1.93, y) * S(-1.72, -1.78, y), f = S(-1.89, -1.97, y) * (1 - th); w(12, th); w(3, (1 - f) * (1 - th)); if (f <= 0) return;
    const q = (z + 0.115) / 0.05, i = clamp(Math.floor(q), 0, 3), j = clamp(i + 1, 0, 3), u = i === j ? 0 : S(0.35, 0.65, clamp(q - i, 0, 1)), d = S(-1.99, -2.06, y);
    w(4 + i, f * (1 - u) * (1 - d)); w(8 + i, f * (1 - u) * d); if (u > 0) { w(4 + j, f * u * (1 - d)); w(8 + j, f * u * d); }
  };
  SKINS.lv_hand = hand(1); SKINS.lv_hand_l = hand(-1);
  SCULPTS.lv_arm_l = () => Bones.mirror(PRIM.lv_arm); SCULPTS.lv_hand_l = () => Bones.mirror(PRIM.lv_hand); SCULPT_ORDER.push('lv_arm_l', 'lv_hand_l');
  // their coats, hair by hair, on the same bones as the skin under them (which is drawn darker, as the roots)
  { const crust = m => m === MAT.hairDark, F = (n, src, o) => { SCULPTS[n] = () => { const a = Tailor.fluff(src(), o); if (!a || !o.crust) return a; return Tailor.make().add(a).add(Tailor.fluff(src(), { n: o.crust, len: o.len * 0.24, w: o.w * 0.62, seed: 11, lift: 0.5, mess: 0.8, clump: o.clump * 0.7, on: crust, k: (p, n) => (n[2] < -0.3 && BigSculpt.inMouth(p[0], p[1], 0.02) && p[1] < 0.5 ? 0 : 1), mk: (p, r) => (r < 0.74 ? MAT.hairDark : r < 0.9 ? MAT.vest : MAT.clothWine) })).mesh(); }; SKINS[n] = SKINS[n.slice(0, -2)]; SCULPT_ORDER.push(n); };
    // (it lies sleek down the limbs, in locks, longer at the wrists and over the feet, a skirt of it round the hips; it runs
    // up and back off the face into the two tufts. None where they are burnt or torn, none under a bandage)
    const B = BigSculpt, hd = [0, 0, 0], dir = p => { const u = S(0.1, 0.42, p[1]); hd[0] = p[0] * (1.2 + 1.9 * u); hd[1] = -0.55 + 1.75 * u; hd[2] = 0.5 + 2.2 * S(0.46, 0.56, p[1]) * S(0.24, 0.12, Math.abs(p[0])); return V3.normalize(hd, hd); };
    const hk = hg => (p, n) => { const [x, y, z] = p; let q = 0.74 + 0.2 * S(0.42, 0.55, y) + 0.2 * S(-0.02, 0.1, z); if (z < 0) { if (B.inMouth(x, y, 0.03)) return 0; const e = Math.min(Math.hypot(x - 0.096, y - 0.362), Math.hypot(x + 0.096, y - 0.362)); if (e < 0.058) return 0; q *= (0.4 + 0.6 * S(0.06, 0.17, e)) * (0.5 + 0.5 * S(0.0, 0.1, Math.abs(x) > 0.25 ? 0.1 : Math.min(Math.abs(y - B.lipAt(B.UP, x)), Math.abs(y - B.lipAt(B.LO, x))))); if (hg && Math.hypot((x - 0.24) / 0.07, (y - 0.53) / 0.05) < 1) return 0; } return hg ? q : q * (1 - B.charH(x, y, z)); };
    const bk = k => (p, n) => { const [x, y, z] = p; let q = y < 0.5 ? 1.0 - 0.25 * S(0.2, 0.45, y) : y < 1.8 ? 0.68 : y < 2.3 ? 1.15 : y > 2.66 ? 0.62 : 0.85; q *= B.underBand(k, x, y, z, 0.15 * q + 0.02); if (q <= 0) return 0;
      if (k === 'lv') { q *= 1 - B.charB(x, y, z); if (z < 0) q *= B.clear(x, y, 0.075, 2.52, 0.098, 0.12) * B.clear(x, y, 0, 2.79, 0.12, 0.05); if (z < -0.05 && Math.hypot(x - 0.075, (y - 2.53) * 0.95) < 0.1) return 0; } else { q *= 1 - B.holeB(x, y, z); if (z < 0) q *= B.clear(x, y, -0.085, 2.57, 0.115, 0.12) * B.clear(x, y, -0.13, 2.2, 0.13, 0.12); if (z < -0.05 && ((Math.abs(x + 0.085) < 0.09 && Math.abs(y - 2.585) < 0.085) || (x > 0.0 && x < 0.18 && y > 2.43 && y < 2.84))) return 0; if (x > 0.44 && y < 2.19) return 0; }
      if (Math.abs(x) < 0.16 && y > 2.9) return 0; return q; };
    // (singed dark along the edge of a burn, soaked red round a hole)
    const sh = (p, r) => { const c = B.charH(p[0], p[1], p[2]); return c > 0.04 && r < c * 1.6 + 0.2 ? (r < 0.3 ? MAT.clothWine : MAT.hairDark) : -1; }, sl = (p, r) => { const c = B.charB(p[0], p[1], p[2]); return c > 0.04 && r < c * 1.6 + 0.2 ? (r < 0.35 ? MAT.clothWine : MAT.hairDark) : -1; }, sg = (p, r) => (B.holeB(p[0], p[1], p[2]) > 0.03 && r < 0.7 ? MAT.lining : -1);
    F('lv_arm_f', () => PRIM.lv_arm, { n: 4600, len: 0.15, w: 0.021, seed: 3, lift: 0.34, mess: 0.15, clump: 0.085, k: p => B.armK(p, false) }); F('lv_arm_l_f', () => PRIM.lv_arm_l, { n: 4600, len: 0.15, w: 0.021, seed: 4, lift: 0.34, mess: 0.15, clump: 0.085, k: p => B.armK(p, true) });
    F('lv_body_f', () => PRIM.lv_body, { n: 11500, len: 0.15, w: 0.022, seed: 5, lift: 0.32, mess: 0.15, clump: 0.09, k: bk('lv'), mk: sl, crust: 2200 }); F('hg_body_f', () => PRIM.hg_body, { n: 11500, len: 0.15, w: 0.022, seed: 6, lift: 0.32, mess: 0.15, clump: 0.09, k: bk('hg'), mk: sg });
    F('lv_head_f', () => PRIM.lv_head, { n: 7000, len: 0.1, w: 0.0145, seed: 7, lift: 0.32, mess: 0.15, clump: 0.06, dir, k: hk(false), mk: sh, crust: 2600 }); F('hg_head_f', () => PRIM.hg_head, { n: 7000, len: 0.1, w: 0.0145, seed: 7, lift: 0.32, mess: 0.15, clump: 0.06, dir, k: hk(true) });
  }
})();

const Bigs = {
  M: M4.create(), H: M4.create(), R: R3.make(), L: R3.make(), Q: R3.make(), N: R3.make(), I: R3.make(),
  a: V3.create(), b: V3.create(), c: V3.create(), d: V3.create(), e: V3.create(), f: V3.create(), k: V3.create(), l: V3.create(), n: V3.create(), t: V3.create(), w: V3.create(),
  // one of them. k: 'lv' or 'hg'
  make(k) {
    const m = k === 'lv' ? 1 : -1, legs = s => [[0, s * 0.18, BIG_HIP - 0.02, 0], [0, s * 0.19, BIG_KNEE, 0], [0, s * 0.19, BIG_KNEE, 0], [0, s * 0.19, 0.12, 0.02], [0, s * 0.19, 0.05, -0.2]];
    const B = {
      k, m, S: BIG_K, low: 0, st: {}, rig: Bones.make([[-1, 0, BIG_HIP, 0], [0, 0, 2.22, 0], [1, 0, 2.46, 0], [2, 0, 2.84, 0], ...legs(-1), ...legs(1)]),
      arm: bigArm(m), skull: Bones.make([[-1, 0, 0, 0], [-1, 0, 0.326, -0.1]]), jaw: 0.84, J: M4.create(),
      sp: { hy: Spring.make(), hp: Spring.make(), hr: Spring.make(), lean: Spring.make(), roll: Spring.make(), side: Spring.make(), low: Spring.make() }, curl: 0.2, reach: 0, hand: V3.create(), T: 0
    };
    B.G = Gait.make({ w: 0.185, hip: 1.78, travel: 1.25, s0: 0.5, s1: 0.22, smax: 2.0, lift: 0.15, run: 3.6, slack: 0.17, toe: k === 'lv' ? 0.05 : 0.2, feel: true, step: p => sfx('bigStep', p, 0.12) });
    return B;
  },
  mat(B) { return B.k === 'lv' ? MAT.furMagenta : MAT.furTeal; }, tint(B) { return B.k === 'lv' ? this.LV : this.HG; }, HG: [1.95, 1.4, 2.05], LV: [0.66, 1.35, 0.72], LIP: [1.1, 1.0, 1.0],
  // o: p (metres), yaw, stand (feet just under them: a cage) or ride (the floor carries them) or air (feet hang), lean
  // (forward -), roll, twist, low (knees giving, own units), side, look {yaw, pitch, roll} from the body, hand: a world
  // point or null, grip: a bar's direction there (or null: an open hand on it), at: the hand's own-space place when it
  // is not on anything, curl, shake, breath, wide
  pose(B, o) {
    const T = Game.time, dt = Math.min(0.1, Math.max(0, T - (B.T || T))); B.T = T; const S = B.S, r = B.rig, G = B.G, R = this.R, L = this.L, a = this.a, b = this.b, c = this.c, d = this.d, sp = B.sp, to = (s, w, f, z) => (B.on ? Spring.to(s, w, f, z, dt) : (s.v = 0, s.x = w));
    M4.compose(this.M, o.p[0], o.p[1], o.p[2], o.yaw, 0, 0, S, S, S);
    if (o.stand) Gait.stand(G, o.p, o.yaw, o.wide || 0.03); else if (o.air) G.on = false; else { if (o.ride) Gait.carry(G, o.p); Gait.update(G, o.p, o.yaw, dt); }
    const g = o.air ? null : G, mv = g ? G.move : 0, rk = g ? G.runK : 0, sw = g ? G.sway : 0, bob = g ? G.bob / S : 0, lv = B.k === 'lv', hurt = lv ? 1 : 0.45, br = Math.sin(T * (lv ? 2.3 : 1.55)), sh = o.shake ? Math.sin(T * 39) * 0.012 * o.shake : 0;
    // hers: the bandaged leg gives under her; his: a big heavy swing from side to side
    const limp = lv ? Math.max(0, -sw) * mv * (1 - rk) : 0, fa = g ? clamp((G.ax * -Math.sin(o.yaw) + G.az * -Math.cos(o.yaw)) * -0.01, -0.1, 0.1) : 0;
    const lean = to(sp.lean, (o.lean || 0) - 0.05 * mv - 0.16 * rk + fa - limp * 0.07, 2.2, 0.6), roll = to(sp.roll, (o.roll || 0) + limp * 0.09 + Math.sin(T * 0.55 + (lv ? 0 : 2)) * 0.018 * (1 - mv), 2.0, 0.6), side = to(sp.side, (o.side || 0) + Math.sin(T * 0.42 + (lv ? 1 : 3)) * 0.03 * (1 - mv), 1.6, 0.8), tw = o.twist || 0;
    let low = Math.max(0, to(sp.low, (o.low || 0) + limp * 0.06, 2.4, 0.8)), ex = 0;
    if (o.hand) this.into(this.t, o.hand);
    // (his whole body goes after what his hand has hold of: down on his knees and over, as far as it takes)
    for (let n = 0; n < (o.hand ? 5 : 1); n++) {
      let hy = BIG_HIP - 0.045 - low + bob * 0.8 + (o.hop || 0) / S, hx = side + sw * 0.055 * mv;
      if (g) { let need = 0; for (const f of G.f) { if (f.sw) continue; this.into(a, f.p); const h = Math.min(1.3, Math.hypot(a[0] - hx - f.s * 0.18, a[2])); need = Math.max(need, hy - 0.02 - (a[1] + 0.12 + Math.sqrt(3.67 - h * h))); } if (!n) G.dip = damp(G.dip || 0, clamp(need, 0, 0.45), 16, dt); hy -= G.dip; }
      const ln = lean - ex * 0.8, bk = Math.max(0, -ln) * 0.32 + low * 0.1;
      R3.euler(R, sw * -0.13 * mv + tw * 0.2, ln * 0.4, roll * 0.5 + sw * 0.05 * mv); Bones.put(r, 0, R, hx, hy, bk, 1, 1, 1);
      R3.euler(L, tw * 0.35 + sw * 0.1 * mv, ln * 0.32, roll * 0.25 - sw * 0.04 * mv); Bones.from(r, 1, L);
      R3.euler(L, tw * 0.45 + sw * 0.14 * mv, ln * 0.28 + br * 0.012 * hurt, roll * 0.25 - sw * 0.05 * mv + sh); Bones.from(r, 2, L, 1 + br * 0.014, 1 + br * 0.01, 1 + br * 0.03 * (0.5 + hurt));
      R3.euler(L, 0, -ln * 0.3, -roll * 0.3); Bones.from(r, 3, L);
      if (!o.hand) break; Bones.at(b, r, 2, B.m * 0.37, 2.72, 0); const D = V3.dist(b, this.t); if (D <= 1.84) break; const m = Math.min(0.5, D - 1.84); if (this.t[1] < b[1]) low = Math.min(0.85, low + m * 0.55); ex += m * 0.45;
    }
    // the legs
    for (let i = 0; i < 2; i++) {
      const s = i ? 1 : -1, q = 4 + i * 5, f = g && G.f[i]; Bones.at(a, r, 0, s * 0.18, BIG_HIP - 0.02, 0); let fy = -s * 0.1, fp = -0.5, toe = 0;
      if (f) {
        this.into(b, f.p); fy = wrapAngle(f.yaw - o.yaw); fp = f.pitch * 0.85; const px = fp < 0 ? -0.26 : 0.1, z = 0.02 - px, y = 0.12, zz = z * Math.cos(fp) + y * Math.sin(fp), yy = y * Math.cos(fp) - z * Math.sin(fp), lz = px + zz;
        b[0] += Math.sin(fy) * lz; b[2] += Math.cos(fy) * lz; b[1] += f.y / S + yy; toe = fp < 0 && !f.sw ? -fp : 0;
      } else { const w = T * 7 + i * 2.7, k = o.kick || 0.3; Bones.at(b, r, 0, s * 0.2, 0.2, 0.05); b[2] += Math.sin(w) * 0.35 * k; b[1] += (0.15 + 0.2 * Math.cos(w)) * k; }
      V3.set(c, s * 0.1 - Math.sin(fy) * 0.7, 0.05, -Math.cos(fy)); Bones.knee(d, a, b, 0.961, 0.961, c);
      Bones.limb(r, q, q + 1, q + 2, a, d, b, c, s * 0.01, -0.96, 0, 0, -0.96, 0.02, _moF, 1);
      R3.euler(R, fy, fp, 0); Bones.put(r, q + 3, R, b[0], b[1], b[2]); R3.euler(L, 0, toe, 0); Bones.from(r, q + 4, L);
    }
    this.armTo(B, o, dt, mv, sw, lv); B.on = true;
    // the head: heavy, a moment behind the rest
    const k = o.look || this.no; B.hy = to(sp.hy, clamp(k.yaw || 0, -1.1, 1.1), 1.5, 0.75); B.hp = to(sp.hp, (k.pitch || 0) + lean * 0.35 - 0.05 * mv + bob * 0.4, 1.9, 0.5); B.hr = to(sp.hr, (k.roll || 0) + roll * 0.6 - sw * 0.05 * mv, 1.7, 0.45);
    Bones.at(this.e, r, 3, 0, 2.875, 0); M4.transformPoint(this.e, this.M, this.e); const nod = o.snarl ? Math.sin(T * 29) * 0.016 : 0;
    M4.compose(this.H, this.e[0], this.e[1], this.e[2], o.yaw + B.hy + tw * 0.6, B.hp + nod + br * 0.012 * hurt, B.hr + sh, 1.5 * S, 1.5 * S, 1.5 * S); const H = this.H; V3.set(B.hd || (B.hd = V3.create()), H[12] + H[4] * 0.2, H[13] + H[5] * 0.2, H[14] + H[6] * 0.2);
    // the mouth: hanging open round all those teeth, breathing; wide when he means it
    B.jaw = damp(B.jaw, o.snarl ? 1.17 : 0.84 + 0.02 * br + 0.03 * Math.sin(T * 0.37 + (lv ? 0 : 2)), 11, dt); const jw = B.jaw + (o.snarl ? 0.03 * Math.sin(T * 37) : 0), q = B.skull; R3.euler(R, 0, 0, 0); Bones.put(q, 0, R, 0, 0, 0); Bones.put(q, 1, R, 0, 0.326, -0.1, 1, jw, 1); const J = B.J; J.set(H); for (let i = 0; i < 3; i++) { J[4 + i] = H[4 + i] * jw; J[12 + i] = H[12 + i] + H[4 + i] * 0.326 * (1 - jw); }
    return this;
  },
  no: {},
  into(o, w) { const M = this.M, k = 1 / (BIG_K * BIG_K), x = w[0] - M[12], y = w[1] - M[13], z = w[2] - M[14]; return V3.set(o, (x * M[0] + y * M[1] + z * M[2]) * k, (x * M[4] + y * M[5] + z * M[6]) * k, (x * M[8] + y * M[9] + z * M[10]) * k); },
  armTo(B, o, dt, mv, sw, lv) {
    const r = B.arm, m = B.m, sh = this.a, wr = this.b, el = this.d, F = this.f, n = this.n, pole = this.c, t = this.t, u = this.w, R = this.R, H = this.L, T = Game.time, rg = B.rig;
    Bones.at(sh, rg, 2, m * 0.37, 2.72, 0); B.reach = damp(B.reach, o.hand ? 1 : 0, 9, dt);
    // where it is when it has nothing to do: hers holds the place where the other one was; his hangs and swings
    const A = this.k, S = this.l; if (o.at) Bones.at(A, rg, 2, o.at[0], o.at[1], o.at[2]); else { const s = -sw * m * mv; Bones.at(A, rg, 2, m * (0.5 + 0.05 * Math.sin(T * 0.8)), 1.12 + 0.12 * Math.abs(s), -0.16 - 0.55 * s * (0.7 + 0.6 * B.G.runK)); if (lv && mv < 0.98) { Bones.at(S, rg, 2, -0.3, 2.52 + Math.sin(T * 2.3) * 0.012, -0.26); V3.lerp(A, S, A, smoothstep(0, 1, mv)); } }
    if (!B.on) V3.copy(B.hand, A); V3.lerp(B.hand, B.hand, A, 1 - Math.exp(-dt * 9));
    const k = smoothstep(0, 1, B.reach); if (o.hand) V3.copy(B.last || (B.last = V3.create()), t); V3.copy(t, B.hand); if (k > 0.001 && B.last) V3.lerp(t, t, B.last, k);
    // the elbow hangs down and out; the hand goes on from the forearm, or squares up to the bar it is round
    V3.set(pole, m * 0.55, -0.7, 0.45); const g = o.grip && k > 0.4 ? 1 : 0; V3.sub(F, t, sh); const D = V3.len(F) || 1; V3.scale(F, F, 1 / D);
    if (g) {
      const G = o.grip, M = this.M, q = 1 / BIG_K; V3.set(u, (G[0] * M[0] + G[1] * M[1] + G[2] * M[2]) * q, (G[0] * M[4] + G[1] * M[5] + G[2] * M[6]) * q, (G[0] * M[8] + G[1] * M[9] + G[2] * M[10]) * q);
      const e = V3.dot(F, u); V3.addScaled(F, F, u, -e); V3.normalize(F, F); V3.cross(n, u, F);
      // (thumb up the bar: palm = bar x fingers for a right hand, the other way for a left)
      if (m < 0) V3.scale(n, n, -1); V3.set(wr, t[0] - F[0] * 0.37 - n[0] * 0.11, t[1] - F[1] * 0.37 - n[1] * 0.11, t[2] - F[2] * 0.37 - n[2] * 0.11);
    } else { V3.addScaled(wr, t, F, -Math.min(0.32, D * 0.3)); V3.set(n, -m, -0.15, -0.2 * k); if (o.palm) V3.copy(n, o.palm); }
    Bones.knee(el, sh, wr, 0.82, 0.84, pole);
    V3.set(u, 0, -1, 0); V3.set(pole, -m, 0, 0); const N = this.e, w = this.k; V3.sub(w, el, sh); V3.set(N, -m, -0.1, -0.1); R3.align(R, u, pole, w, N); Bones.put(r, 0, R, sh[0], sh[1], sh[2]);
    V3.sub(w, wr, el); R3.align(this.Q, u, pole, w, n); Bones.put(r, 2, this.Q, el[0], el[1], el[2]); R3.mix(this.N, R, this.Q, 0.5); Bones.put(r, 1, this.N, el[0], el[1], el[2], 1.02, 1, 1.02);
    if (g) R3.align(H, u, pole, F, n); else { V3.sub(F, t, wr); if (V3.len(F) < 0.02) V3.copy(F, w); R3.align(H, u, pole, F, n); }
    Bones.put(r, 3, H, wr[0], wr[1], wr[2]);
    const want = o.curl !== undefined ? o.curl : g ? 1 : lv && mv < 0.5 && !o.hand && !o.at ? 0.55 : 0.22 + 0.05 * Math.sin(T * 0.9); B.curl = damp(B.curl, want, 10, dt);
    for (let i = 0; i < 4; i++) { const c = B.curl * (0.9 + 0.08 * i) + (g ? 0 : Math.sin(T * 1.3 + i * 0.7) * 0.03); R3.euler(this.I, 0, 0, -m * 1.25 * c); Bones.from(r, 4 + i, this.I); R3.euler(this.I, 0, 0, -m * 1.45 * c); Bones.from(r, 8 + i, this.I); }
    R3.euler(this.I, m * 0.5 * B.curl, 0, -m * 0.7 * B.curl); Bones.from(r, 12, this.I);
  },
  draw(B, snarl) {
    const mt = this.mat(B), tn = this.tint(B), M = this.M, k = B.k, e = k === 'lv' ? '' : '_l';
    if (!Bones.draw(k + '_body', mt, B.rig, M, tn)) return; Bones.draw(k + '_trim', mt, B.rig, M, this.W); Bones.draw('lv_arm' + e, mt, B.arm, M, tn); if (e) Bones.draw('hg_armt', mt, B.arm, M, this.W); Bones.draw('lv_hand' + e, MAT.paint, B.arm, M, k === 'lv' ? this.HL : this.HH);
    Bones.draw(k + '_head', mt, B.skull, this.H, tn);
    if (Settings.values.textureQuality !== 'LOW' && Math.hypot(this.H[12] - Renderer.eyeAt[0], this.H[14] - Renderer.eyeAt[2]) < 15) {
      const ft = this.ft || (this.ft = [0, 0, 0]); for (let i = 0; i < 3; i++) ft[i] = tn[i] * 1.12; Bones.draw(k + '_body_f', mt, B.rig, M, ft, false); Bones.draw('lv_arm' + e + '_f', mt, B.arm, M, ft, false); Bones.draw(k + '_head_f', mt, B.skull, this.H, ft, false);
    }
    for (let i = 0; i < 4; i++) { const n = k + this.FACE[i], it = Sculpt.ready(n) ? RenderQueue.push(n, i > 1 ? MAT.lipGloss : mt, false) : null; if (!it) continue; it.model.set(i % 2 ? B.J : this.H); if (i > 1) { it.tint[0] = this.LIP[0]; it.tint[1] = this.LIP[1]; it.tint[2] = this.LIP[2]; } }
  },
  W: [1, 1, 1], FACE: ['_face', '_jaw', '_lipu', '_lipl'],
  HL: [1.25, 1.15, 0.8], HH: [1.6, 1.5, 0.8]
};
// a great soft foot full of stuffing: a low thud you feel, a sigh of cloth, a board or two giving
SFX.bigStep = function (t, pos) { const out = Audio.dest(pos, 'sfx', 5, 0.8), v = 0.7 + Math.random() * 0.4; Audio.tone(t, 'sine', 74 + Math.random() * 12, 38, 0.17, 0.5 * v, out); Audio.noise(t, 0.11, 0.3 * v, 210 + Math.random() * 70, 'lowpass', out, 0.7); Audio.noise(t + 0.03, 0.16, 0.05 * v, 1500 + Math.random() * 500, 'bandpass', out, 0.7); };
