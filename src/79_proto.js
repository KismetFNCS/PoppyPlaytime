// THE PROTOTYPE, rebuilt to his two pictures =========================================
// A showman's blue tail coat with gold edges, a wine-lined collar, a red bow, sleeves of three lanterns (wine, blue, gold)
// with bone and wire coming out of them; a spine of brass links; under it the cracked shell of his ribs between red
// guards, a lamp set over them; behind, a barrel of a body under a lilac hide; six heavy iron legs with gear wheels for
// joints and long blades for feet; and, hanging off the front of him, the arms he took: Lovey's own and Hugsley's own (the very sculpts they wear: 73_bigs.js).
//   pt_core      the chassis, the barrel behind it (origin: his body's middle, 1.35 up); pt_glow: what is in its canisters;
//                pt_hide, pt_hide_f: the lilac hide over it and its fur
//   pt_trunk     what stands on the front of it: hip sockets, the shell of his ribs, red guards, pivots (y 0..1, pressed
//                together as he folds himself down); pt_lamp: the square lamp bolted to it; pt_link: a link of his spine
//   pt_armc      the thin smooth arm, hanging too, seven soft joints long
//   pt_femur     hip (y 0) to knee (y 1.35), x is up and outward; pt_shin: knee to the point of the blade (y 1.65)
//   pt_coat      chest, coat, collar, cravat (origin: the middle of his chest)
//   pt_coxa, pt_thigh, pt_calf, pt_blade   a leg in four pieces (pt_femur and pt_shin: the torn-off ones in the wreck)
//   pt_puff      a lantern of a sleeve, along +y 0..1 (wine, blue, gold); pt_cuff: the gold cuff, the same
//   pt_fore      the skeleton forearm, elbow at y 0, wrist at y 1
//   pt_neck      his neck, 0..1
//   pt_tail      a tail of the hat, hanging down -y, eight bones long
// =====================================================================================
(() => {
  const PI = Math.PI, nrm = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], put = (o, x, y, z) => { o[0] = x; o[1] = y; o[2] = z; return o; }, line = (n, f) => { const q = []; for (let i = 0; i <= n; i++) q.push(f(i / n)); return q; };
  const cr = (K, t) => { const n = K.length - 1, q = clamp(t, 0, 1) * n, i = Math.min(n - 1, Math.floor(q)), w = q - i, a = K[Math.max(0, i - 1)], b = K[i], c = K[i + 1], d = K[Math.min(n, i + 2)]; return b.map((_, j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * w + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * w * w + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * w * w * w)); };
  const hash = (a, b) => { const v = Math.sin(a * 91.7 + b * 37.3) * 7341.1; return v - Math.floor(v); };
  // a sheet whose outer side faces away from `mid`
  const skin = (g, o, mid, tu, tv) => {
    const u = tu || 0.31, v = tv || 0.5, a = o.at(u - 0.01, v, [0, 0, 0]), b = o.at(u + 0.01, v, [0, 0, 0]), c = o.at(u, v - 0.01, [0, 0, 0]), d = o.at(u, v + 0.01, [0, 0, 0]), n = cross([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [d[0] - c[0], d[1] - c[1], d[2] - c[2]]);
    o.flip = n[0] * (a[0] - mid[0]) + n[1] * (a[1] - mid[1]) + n[2] * (a[2] - mid[2]) < 0; if (o.solid) o.thick = 0; return g.sheet(o);
  };
  const bunch = sd => {
    const g = Tailor.make(), at = (u, v, o) => { const a = u * 2 * PI, t = clamp(v, 0, 1), pin = Math.pow(Math.abs(t - 0.42) / 0.58, 1.5), w = 0.042 + 0.042 * pin, f = 1 + 0.27 * Math.sin(a * 6 + t * 2.4 * sd) * (0.6 + 0.4 * pin) + 0.08 * Math.sin(a * 13 - t * 3); return put(o, Math.cos(a) * w * f + sd * 0.012 * Math.sin(t * 5), t, Math.sin(a) * w * 0.7 * f); };
    // (gold down the inner side of the one on his right, down the outer side of the other)
    skin(g, { nu: 64, nv: 18, wrap: true, solid: true, at, mat: (u, v) => { const x = Math.cos(u * 2 * PI), f = Math.sin(u * 2 * PI) < 0.3; return sd > 0 ? (x < -0.05 + 0.3 * (v - 0.5) && f ? MAT.ragGold : MAT.ragBlue) : (x < -0.62 && f ? MAT.ragGold : MAT.ragBlue); } }, [0, 0.5, 0]);
    return g.mesh();
  };
  // a solid plate: an outline (r out from c at the angle a) with bevelled edges, lying across the axis `ax`
  const plate = (g, c, ax, R, th, m, n, bev) => {
    const A = nrm(ax), X = nrm(cross(Math.abs(A[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], A)), Y = cross(A, X), b = bev || 0.006, S = [[0.0, th], [1, th, b], [1, th - b, 0], [1, b - th, 0], [1, -th, b], [0.0, -th]];
    skin(g, { nu: n, nv: 5, wrap: true, solid: true, at: (u, v, o) => { const q = clamp(v, 0, 1) * 5, i = Math.min(4, Math.floor(q)), w = q - i, a = u * 2 * PI, r = R(a), e = S[i], f = S[i + 1], ra = e[0] ? r - (e[2] || 0) : 0.002, rb = f[0] ? r - (f[2] || 0) : 0.002, rr = ra + (rb - ra) * w, h = e[1] + (f[1] - e[1]) * w, x = Math.cos(a) * rr, y = Math.sin(a) * rr; return put(o, c[0] + X[0] * x + Y[0] * y + A[0] * h, c[1] + X[1] * x + Y[1] * y + A[1] * h, c[2] + X[2] * x + Y[2] * y + A[2] * h); }, mat: typeof m === 'function' ? m : () => m }, c, 0.31, 0.5);
  };
  const gear = (g, c, ax, R, n, th, m) => plate(g, c, ax, a => R * (1 + 0.075 * clamp(Math.sin(a * n) * 3, -1, 1)), th, m, n * 6, th * 0.25), wheel = (g, c, ax, R, th, m, bev) => plate(g, c, ax, () => R, th, m, 22, bev);
  // a wheel that looks like it turns: rim, sunk face, hub, bolts
  const joint = (g, c, ax, R, th, teeth) => {
    const A = nrm(ax), I = MAT.machIron, at = k => [c[0] + A[0] * k, c[1] + A[1] * k, c[2] + A[2] * k], X = nrm(cross(Math.abs(A[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], A)), Y = cross(A, X);
    gear(g, c, ax, R, teeth, th * 0.55, MAT.steel);
    for (const s of [-1, 1]) {
      wheel(g, at(s * th * 0.7), ax, R * 0.86, th * 0.3, I, 0.008); g.tube(line(24, t => { const a = t * 2 * PI, p = at(s * th * 1.02); return p.map((q, j) => q + (X[j] * Math.cos(a) + Y[j] * Math.sin(a)) * R * 0.74); }), R * 0.075, I, true, 6);
      wheel(g, at(s * th * 1.12), ax, R * 0.42, th * 0.24, MAT.steel, 0.008); wheel(g, at(s * th * 1.4), ax, R * 0.19, th * 0.14, MAT.chrome, 0.006);
      for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * PI + 0.3, p = at(s * th * 1.03); g.disc(p.map((q, j) => q + (X[j] * Math.cos(a) + Y[j] * Math.sin(a)) * R * 0.58), A.map(q => q * s), R * 0.065, 0.008, MAT.steel); }
    }
  };
  // a flat bar with an oval section along a path. w: half its breadth (along `side`), t: half its thickness
  const slab = (g, path, w, t, side, m, n, nu) => {
    const at = (u, v, o) => { const p = path(v), q = path(Math.min(1, v + 0.01)), p0 = path(Math.max(0, v - 0.01)), T = nrm([q[0] - p0[0], q[1] - p0[1], q[2] - p0[2]]); let S = side(v); const d = S[0] * T[0] + S[1] * T[1] + S[2] * T[2]; S = nrm([S[0] - T[0] * d, S[1] - T[1] * d, S[2] - T[2] * d]); const N = cross(T, S), a = u * 2 * PI, c = Math.cos(a), s = Math.sin(a), W = w(v), H = t(v); return put(o, p[0] + S[0] * c * W + N[0] * s * H, p[1] + S[1] * c * W + N[1] * s * H, p[2] + S[2] * c * W + N[2] * s * H); };
    const M = path(0.5); skin(g, { nu: nu || 10, nv: n, wrap: true, solid: true, at, mat: typeof m === 'function' ? m : () => m }, M, 0.31, 0.5);
    for (const e of [0, 1]) { const c = path(e), q = path(e ? 0.98 : 0.02); skin(g, { nu: nu || 10, nv: 1, wrap: true, solid: true, at: (u, v, o) => { const p = at(u, e, [0, 0, 0]); return put(o, c[0] + (p[0] - c[0]) * (0.02 + v * 0.98), c[1] + (p[1] - c[1]) * (0.02 + v * 0.98), c[2] + (p[2] - c[2]) * (0.02 + v * 0.98)); }, mat: typeof m === 'function' ? () => m(0, e) : () => m }, q, 0.31, 0.5); }
  };
  const RED = MAT => MAT.lining, wires = (g, seed, n, f, r) => { const q = makeRng(seed); for (let i = 0; i < n; i++) g.tube(f(i, q), (r || 0.011) * (0.75 + q() * 0.6), i % 3 === 1 ? MAT.rubber : MAT.lining, false, 5); };

  const CLINK = (L, w) => {
    const g = Tailor.make(), I = MAT.machIron, S = MAT.steel, C = MAT.chrome;
    g.add(SDF.mesh([...[-1, 1].map(s => ({ t: 'cap', a: [s * 0.0175 * w, 0, 0], b: [s * 0.0175 * w, L, 0], r: 0.0175 * w, r2: 0.015 * w, m: I, k: 0.002 })), { t: 'box', c: [0, L * 0.52, 0.004], h: [0.013 * w, L * 0.3, 0.017 * w], rr: 0.005, m: S, k: 0.004 },
      ...[-1, 1].map(s => ({ t: 'box', c: [s * 0.05 * w, L * 0.5, 0], h: [0.0225 * w, L, 0.04], op: 's', k: 0.002, sm: I })), { t: 'box', c: [0, L * 0.5, 0.0235 * w], h: [0.0235 * w, L * 0.3, 0.008 * w], rr: 0.005, m: I, k: 0.003 }, { t: 'box', c: [0, L * 0.56, 0.034 * w], h: [0.0075 * w, L * 0.24, 0.006 * w], rr: 0.003, m: S, k: 0.003 }
    ], [-0.045, -0.03, -0.035], [0.045, L + 0.03, 0.05], 44));
    wheel(g, [0, 0, 0], [1, 0, 0], 0.0285 * w, 0.046 * w, S, 0.005); for (const s of [-1, 1]) { wheel(g, [s * 0.0275 * w, 0, 0], [1, 0, 0], 0.0145 * w, 0.01, C, 0.003); g.disc([s * 0.0215 * w, L * 0.3, 0.027 * w], [0, 0, 1], 0.0055, 0.008, S); g.disc([s * 0.0215 * w, L * 0.7, 0.027 * w], [0, 0, 1], 0.0055, 0.008, S); }
    g.tube([[0, L * 0.14, -0.024 * w], [0, L * 0.56, -0.027 * w]], 0.0098 * w, I, false, 9); g.tube([[0, L * 0.52, -0.027 * w], [0, L * 0.92, -0.021 * w]], 0.005 * w, C, false, 7); for (const s of [-1, 1]) g.tube(line(8, t => [s * (0.022 + 0.007 * Math.sin(t * PI)) * w, L * t, -0.012 - 0.006 * Math.sin(t * PI)]), 0.0036, MAT.lining, false, 5);
    return g.mesh();
  };
  // the canisters on his flanks: which side, the bottom of each, its top
  const CANS = [-1, 1].flatMap(s => [[s, [s * 0.45, 0.03, -0.21], [s * 0.42, 0.35, -0.02]], [s, [s * 0.47, 0.05, 0.02], [s * 0.44, 0.37, 0.2]]]);
  // the lie of the hide over the barrel: across, and along
  const HIDE = (u, v, o) => { const q = (u - 0.5) * 2, z = -0.3 + 1.24 * v, hu = Math.exp(-(((z - 0.3) / 0.17) ** 2)), fr = smoothstep(0.0, -0.3, z), A = 1.45 + 0.65 * hu + 0.12 * fr - 0.25 * smoothstep(0.6, 0.94, z) + 0.12 * Math.sin(v * 31 + q * 2) * Math.abs(q), a = q * A, e = Math.abs(a), rx = 0.385 + 0.045 * hu - 0.03 * smoothstep(0.7, 0.94, z), ry = 0.375 + 0.12 * hu * (0.75 + 0.25 * Math.cos(a * 2)) + 0.1 * fr, f = 0.01 * Math.sin(a * 7 + z * 11) + 0.007 * Math.sin(z * 34 + a * 3), dn = Math.max(0, e - PI / 2); return put(o, Math.sign(a) * (Math.sin(Math.min(e, PI / 2)) * (rx + f) + dn * 0.03), 0.27 + Math.cos(Math.min(e, PI / 2)) * (ry + f) - dn * 0.4, z + 0.02 * Math.sin(a * 5) * v); };
  const parts = {
    // hip to knee: a pair of side plates with the ram between them, an armoured back, wire wound round and round it
    pt_femur: () => {
      const g = Tailor.make(), I = MAT.machIron, S = MAT.steel;
      joint(g, [0, 0, 0], [0, 0, 1], 0.2, 0.085, 12);
      for (const z of [-0.078, 0.078]) slab(g, t => [0.012 - 0.01 * t + 0.02 * Math.sin(t * PI), 0.1 + t * 1.2, z * (1 - 0.18 * t)], t => 0.098 - 0.034 * t + 0.016 * Math.sin(t * PI), () => 0.014, () => [1, 0, 0], I, 10);
      // the ram
      g.tube([[0.0, 0.2, 0], [0, 0.78, 0]], 0.048, S, false, 12); g.tube([[0, 0.76, 0], [0, 1.24, 0]], 0.022, MAT.chrome, false, 9); wheel(g, [0, 0.79, 0], [0, 1, 0], 0.056, 0.022, MAT.copper);
      g.tube([[0.1, 0.18, 0], [0.105, 0.62, 0]], 0.03, MAT.copper, false, 9); g.tube([[0.105, 0.6, 0], [0.075, 1.18, 0]], 0.014, MAT.chrome, false, 7);
      // the plate over its back, in two lapped pieces, riveted
      for (const [a, b, w, h] of [[0.22, 0.78, 0.112, 0.13], [0.7, 1.2, 0.092, 0.112]]) {
        const at = (u, v, o) => { const q = (u - 0.5) * 2, y = a + (b - a) * v; return put(o, h + 0.045 * (1 - q * q) - 0.03 * v + 0.012 * Math.sin(v * PI), y - 0.03 * q * q * (v < 0.5 ? -1 : 1), q * w); };
        skin(g, { nu: 10, nv: 8, thick: 0.014, at, mat: () => I }, [0, (a + b) / 2, 0], 0.4, 0.5);
        for (const v of [0.1, 0.5, 0.9]) for (const u of [0.14, 0.86]) { const p = at(u, v, [0, 0, 0]); g.disc(p, [1, 0, (u - 0.5) * 1.6], 0.012, 0.007, S); }
      }
      for (const y of [0.34, 0.6, 0.86, 1.08]) g.tube([[-0.03, y, -0.1], [-0.03, y, 0.1]], 0.014, S, false, 6);
      wires(g, 7, 7, (i, q) => { const a0 = q() * 6.28, tw = (q() < 0.5 ? -1 : 1) * (2.2 + q() * 2.6), s0 = 0.05 + q() * 0.2, s1 = 1.0 + q() * 0.3, sag = 0.02 + q() * 0.05; return line(22, t => { const a = a0 + tw * t, y = s0 + (s1 - s0) * t, r = 0.115 - 0.02 * t + sag * Math.sin(t * PI) * (Math.cos(a) < 0 ? 1.5 : 0.35); return [Math.cos(a) * r * 1.05 + 0.02, y, Math.sin(a) * r]; }); });
      return g.mesh();
    },
    // knee to floor: the knee's wheel, a short strong shank with its own ram, an ankle, and the blade
    pt_shin: () => {
      const g = Tailor.make(), I = MAT.machIron, S = MAT.steel;
      joint(g, [0, 0, 0], [0, 0, 1], 0.165, 0.09, 10);
      for (const z of [-0.07, 0.07]) slab(g, t => [0.02 + 0.035 * Math.sin(t * PI), 0.04 + t * 0.66, z], t => 0.078 - 0.018 * t, () => 0.014, () => [1, 0, 0], I, 8);
      g.tube([[-0.03, 0.1, 0], [-0.02, 0.42, 0]], 0.036, S, false, 10); g.tube([[-0.02, 0.4, 0], [0.005, 0.7, 0]], 0.017, MAT.chrome, false, 8);
      { const at = (u, v, o) => { const q = (u - 0.5) * 2; return put(o, 0.115 + 0.035 * (1 - q * q) + 0.03 * Math.sin(v * PI), 0.1 + v * 0.5 + (1 - q * q) * (v - 0.5) * 0.06, q * (0.095 - 0.02 * v)); }; skin(g, { nu: 9, nv: 7, thick: 0.013, at, mat: () => I }, [0, 0.35, 0], 0.4, 0.5); for (const v of [0.12, 0.88]) for (const u of [0.16, 0.84]) g.disc(at(u, v, [0, 0, 0]), [1, 0, (u - 0.5) * 1.6], 0.012, 0.007, S); }
      joint(g, [0.022, 0.72, 0], [0, 0, 1], 0.1, 0.075, 8);
      // the blade: broad where it leaves the ankle, bowed out, running down to a needle; a ground edge along each side
      const cx = t => 0.03 + 0.06 * Math.sin(Math.min(1, t * 1.25) * PI * 0.8) - 0.045 * t * t, W = t => (t < 0.2 ? 0.062 + 0.062 * smoothstep(0, 0.2, t) : 0.124 * Math.pow(1 - (t - 0.2) / 0.8, 0.82)) + 0.0015, H = t => 0.03 * Math.pow(1 - t, 0.7) + 0.0012;
      skin(g, { nu: 12, nv: 22, wrap: true, solid: true, at: (u, v, o) => { const t = clamp(v, 0, 1), a = u * 2 * PI, c = Math.cos(a), s = Math.sin(a), k = 1 / Math.pow(Math.pow(Math.abs(c), 1.25) + Math.pow(Math.abs(s), 1.25), 0.8); return put(o, cx(t) + c * k * W(t), 0.7 + t * 0.95, s * k * H(t)); }, mat: (u, v) => { const e = Math.min(u % 0.5, 0.5 - u % 0.5); return e < 0.05 && v > 0.12 ? MAT.chrome : v < 0.3 + 0.12 * hash(Math.floor(u * 12), 2) ? I : S; } }, [0.05, 1.1, 0], 0.2, 0.4);
      slab(g, t => [0.03 + 0.06 * t, 0.66 + t * 0.32, 0], t => 0.07 - 0.02 * t, t => 0.052 - 0.012 * t, () => [1, 0, 0], I, 6);
      for (const z of [-0.05, 0.05]) g.disc([0.075, 0.88, z * 0.86], [0, 0, Math.sign(z)], 0.02, 0.01, S);
      wires(g, 17, 5, (i, q) => { const a0 = q() * 6.28, tw = (q() < 0.5 ? -1 : 1) * (1.6 + q() * 2.4), s1 = 0.62 + q() * 0.3; return line(16, t => { const a = a0 + tw * t, r = 0.098 + 0.05 * Math.sin(t * PI) * (Math.cos(a) < 0 ? 1.3 : 0.25); return [Math.cos(a) * r + 0.015, -0.06 + (s1 + 0.06) * t, Math.sin(a) * r]; }); }, 0.0105);
      return g.mesh();
    },
    // ---- his legs, four pieces each: a stub out from the hip, a thigh that comes DOWN from it, a shank that goes back up
    // and out, and the great blade that drops from there to the floor (all along +y, x: away from him, drums across z) ----
    pt_coxa: () => {
      const g = Tailor.make(), I = MAT.machIron, S = MAT.steel; joint(g, [0, 0, 0], [0, 0, 1], 0.17, 0.1, 12);
      for (const z of [-0.1, 0.1]) slab(g, t => [0.0, -0.02 + t * 0.44, z], t => 0.125 + 0.03 * Math.sin(t * PI), () => 0.026, () => [1, 0, 0], I, 8);
      g.tube([[0, 0.06, 0], [0, 0.4, 0]], 0.082, I, false, 12); for (const x of [-0.1, 0.1]) g.tube([[x, 0.08, 0], [x, 0.36, 0]], 0.034, S, false, 9); wires(g, 41, 5, (i, q) => { const a = q() * 6.28; return line(10, t => [Math.cos(a) * 0.15, 0.02 + 0.4 * t, Math.sin(a) * (0.13 + 0.05 * Math.sin(t * PI))]); }, 0.0135); return g.mesh();
    },
    pt_thigh: () => {
      const g = Tailor.make(), I = MAT.machIron, S = MAT.steel; joint(g, [0, 0, 0], [0, 0, 1], 0.215, 0.125, 14);
      for (const z of [-0.112, 0.112]) slab(g, t => [0.035 * Math.sin(t * PI), 0.05 + t * 0.72, z * (1 - 0.12 * t)], t => 0.135 - 0.03 * t + 0.02 * Math.sin(t * PI), () => 0.024, () => [1, 0, 0], I, 12);
      g.tube([[-0.02, 0.14, 0], [-0.01, 0.5, 0]], 0.062, S, false, 12); g.tube([[-0.01, 0.48, 0], [0, 0.78, 0]], 0.03, MAT.chrome, false, 9);
      const at = (u, v, o) => { const q = (u - 0.5) * 2; return put(o, 0.15 + 0.05 * (1 - q * q) + 0.035 * Math.sin(v * PI), 0.13 + v * 0.5 + (1 - q * q) * (v - 0.5) * 0.09, q * (0.135 - 0.03 * v)); }; skin(g, { nu: 10, nv: 8, thick: 0.02, at, mat: () => I }, [0, 0.4, 0], 0.4, 0.5); for (const v of [0.12, 0.88]) for (const u of [0.15, 0.85]) g.disc(at(u, v, [0, 0, 0]), [1, 0, (u - 0.5) * 1.6], 0.018, 0.01, S);
      for (const y of [0.28, 0.46, 0.62]) g.tube([[-0.04, y, -0.125], [-0.04, y, 0.125]], 0.02, S, false, 7);
      // (the red cables hang off the inside of it like muscle)
      wires(g, 43, 10, (i, q) => { const z = (i / 9 - 0.5) * 0.2, sg = 0.1 + q() * 0.09, y1 = 0.62 + q() * 0.18; return line(16, t => [-0.11 - sg * Math.sin(t * PI) + 0.02 * Math.sin(t * 9 + i), -0.02 + t * y1, z + 0.02 * Math.sin(t * 6 + i)]); }, 0.0165); return g.mesh();
    },
    pt_calf: () => {
      const g = Tailor.make(), I = MAT.machIron, S = MAT.steel; joint(g, [0, 0, 0], [0, 0, 1], 0.175, 0.13, 12);
      for (const z of [-0.098, 0.098]) slab(g, t => [0.02 * Math.sin(t * PI), 0.03 + t * 0.68, z], t => 0.09 + 0.045 * t * t + 0.012 * Math.sin(t * PI), () => 0.022, () => [1, 0, 0], I, 10);
      g.tube([[0.03, 0.12, 0], [0.02, 0.42, 0]], 0.05, S, false, 11); g.tube([[0.02, 0.4, 0], [0, 0.7, 0]], 0.025, MAT.chrome, false, 8); for (const y of [0.24, 0.44]) g.tube([[0, y, -0.115], [0, y, 0.115]], 0.018, S, false, 7);
      wires(g, 47, 12, (i, q) => { const sd = i % 2 ? 1 : -1, z = (q() - 0.5) * 0.18, sg = 0.08 + q() * 0.08; return line(16, t => [sd * (0.07 + sg * Math.sin(t * PI)) + 0.015 * Math.sin(t * 8 + i), 0.0 + t * 0.7, z]); }, 0.0155); return g.mesh();
    },
    pt_blade: () => {
      const g = Tailor.make(), I = MAT.machIron, S = MAT.steel; joint(g, [0, 0, 0], [0, 0, 1], 0.19, 0.12, 12);
      g.add(SDF.mesh([{ t: 'box', c: [0.02, 0.17, 0], h: [0.135, 0.16, 0.088], rr: 0.03, m: I }, { t: 'box', c: [0.05, 0.36, 0], h: [0.125, 0.09, 0.07], rr: 0.03, m: I, k: 0.05 }, { t: 'box', c: [-0.13, 0.27, 0], h: [0.05, 0.1, 0.2], rr: 0.01, op: 's', k: 0.01, sm: MAT.rubber }, { t: 'box', c: [0.04, 0.29, 0.1], h: [0.05, 0.075, 0.02], rr: 0.008, op: 's', k: 0.004, sm: MAT.rubber }, { t: 'box', c: [0.04, 0.29, -0.1], h: [0.05, 0.075, 0.02], rr: 0.008, op: 's', k: 0.004, sm: MAT.rubber }], [-0.17, -0.03, -0.12], [0.22, 0.49, 0.12], 40));
      const cx = t => 0.055 + 0.075 * Math.sin(Math.min(1, t * 1.2) * PI * 0.8) - 0.13 * t * t, W = t => (t < 0.22 ? 0.1 + 0.055 * smoothstep(0, 0.22, t) : 0.155 * Math.pow(1 - (t - 0.22) / 0.78, 0.8)) + 0.0015, H = t => 0.052 * Math.pow(1 - t, 0.7) + 0.0014;
      skin(g, { nu: 14, nv: 24, wrap: true, solid: true, at: (u, v, o) => { const t = clamp(v, 0, 1), a = u * 2 * PI, c = Math.cos(a), s = Math.sin(a), k = 1 / Math.pow(Math.pow(Math.abs(c), 1.25) + Math.pow(Math.abs(s), 1.25), 0.8); return put(o, cx(t) + c * k * W(t), 0.36 + t * 0.84, s * k * H(t)); }, mat: (u, v) => { const e = Math.min(u % 0.5, 0.5 - u % 0.5); return e < 0.05 && v > 0.1 ? MAT.chrome : v < 0.34 + 0.12 * hash(Math.floor(u * 14), 2) ? I : S; } }, [0.08, 0.7, 0], 0.2, 0.4);
      for (const z of [-0.075, 0.075]) { g.disc([0.1, 0.43, z], [0, 0, Math.sign(z)], 0.024, 0.014, S); g.disc([0.0, 0.43, z], [0, 0, Math.sign(z)], 0.024, 0.014, S); } return g.mesh();
    },
    // the chassis: an engine block slung between six sockets, and behind it, step inside step, the great barrel with its
    // hatch; canisters strapped to its flanks, wire from everything to everything
    pt_core: () => {
      const g = Tailor.make(), I = MAT.machIron, S = MAT.steel, D = MAT.rubber, AX = 0.27, HIP = [[0.45, 0.05, -0.35], [0.55, 0, 0.15], [0.5, -0.05, 0.75]];
      const ring = (c, ax, R, r, m, n, k) => { const A = nrm(ax), X = nrm(cross(Math.abs(A[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], A)), Y = cross(A, X); g.tube(line(n || 28, t => { const a = t * 2 * PI; return c.map((q, j) => q + (X[j] * Math.cos(a) + Y[j] * Math.sin(a)) * R); }), r, m, true, k || 7); };
      g.add(SDF.mesh([
        { t: 'box', c: [0, -0.01, 0.12], h: [0.2, 0.15, 0.46], rr: 0.05, m: I }, { t: 'box', c: [0, 0.2, 0.0], h: [0.23, 0.16, 0.34], rr: 0.07, m: I, k: 0.04 }, { t: 'box', c: [0, 0.3, -0.24], h: [0.21, 0.2, 0.06], rr: 0.03, m: S, k: 0.03 },
        ...[-0.35, 0.15, 0.75].map((z, i) => ({ t: 'box', c: [0, [0.03, 0, -0.03][i], z], h: [[0.4, 0.48, 0.44][i], 0.06, 0.075], rr: 0.02, m: I, k: 0.03 })),
        // the belly: a dark boiler between two straps that spread toward the back
        { t: 'ell', c: [0, -0.12, 0.2], r: [0.19, 0.13, 0.4], m: D, k: 0.03 }, ...[-1, 1].flatMap(s => [{ t: 'cap', a: [s * 0.035, -0.21, -0.28], b: [s * 0.06, -0.25, 0.14], r: 0.022, m: S, k: 0.01 }, { t: 'cap', a: [s * 0.06, -0.25, 0.14], b: [s * 0.17, -0.18, 0.56], r: 0.022, m: S, k: 0.01 }]),
        ...HIP.flatMap(([x, y, z]) => [-1, 1].map(s => ({ t: 'cyl', c: [s * x * 0.6, y - 0.1, z], r: 0.07, h: 0.075, rr: 0.02, m: S, k: 0.012 })))
      ], [-0.54, -0.32, -0.46], [0.54, 0.5, 0.86], 80));
      // the barrel, its profile turned round the long axis
      const PR = [[0.26, 0.2], [0.3, 0.31], [0.52, 0.315], [0.54, 0.345], [0.7, 0.345], [0.72, 0.335], [0.72, 0.285], [0.765, 0.285], [0.765, 0.32], [0.78, 0.328], [0.93, 0.315], [0.945, 0.305], [0.945, 0.255], [0.99, 0.255], [0.99, 0.285], [1.005, 0.293], [1.15, 0.28], [1.165, 0.268], [1.165, 0.215], [1.21, 0.215], [1.21, 0.02]], NP = PR.length - 1;
      const bar = (u, v, o) => { const q = clamp(v, 0, 1) * NP, i = Math.min(NP - 1, Math.floor(q)), w = q - i, a = u * 2 * PI, r = PR[i][1] + (PR[i + 1][1] - PR[i][1]) * w; return put(o, Math.sin(a) * r, AX + Math.cos(a) * r, PR[i][0] + (PR[i + 1][0] - PR[i][0]) * w); };
      for (let k = 0; k < NP; k++) skin(g, { nu: 44, nv: 1, wrap: true, solid: true, at: (u, v, o) => bar(u, (k + clamp(v, 0.002, 0.998)) / NP, o), mat: () => [5, 6, 7, 11, 12, 13, 17, 18].includes(k) ? D : k === 9 || k === 15 || k === 3 ? S : I }, [0, AX, (PR[k][0] + PR[k + 1][0]) / 2 - (k > 0 && PR[k + 1][1] < PR[k][1] - 0.02 ? 0.12 : k > 0 && PR[k + 1][1] > PR[k][1] + 0.02 ? -0.12 : 0)]);
      for (const [z, R, n] of [[0.742, 0.31, 22], [0.967, 0.278, 20], [1.187, 0.238, 18]]) gear(g, [0, AX, z], [0, 0, 1], R, n, 0.012, S);
      for (const [z, r] of [[0.56, 0.349], [0.8, 0.331], [1.02, 0.296]]) for (let i = 0; i < 10; i++) { const a = i / 10 * 2 * PI + 0.2; g.disc([Math.sin(a) * r, AX + Math.cos(a) * r, z + 0.02], [Math.sin(a), Math.cos(a), 0], 0.011, 0.006, S); }
      // the hatch: brass collar, plate, a turned key, a little ring, and the whip of an aerial
      ring([0, AX, 1.212], [0, 0, 1], 0.19, 0.022, MAT.oldBrass, 36); wheel(g, [0, AX, 1.222], [0, 0, 1], 0.172, 0.016, S, 0.008); ring([0, AX, 1.236], [0, 0, 1], 0.152, 0.006, D, 32, 5);
      wheel(g, [0, AX + 0.085, 1.25], [0, 0, 1], 0.03, 0.02, I, 0.006); ring([0.055, AX + 0.02, 1.242], [0, 0, 1], 0.026, 0.0055, D, 16, 5); g.tube([[-0.06, AX - 0.03, 1.25], [0.05, AX - 0.03, 1.25]], 0.012, S, false, 7); wheel(g, [-0.062, AX - 0.03, 1.25], [0, 0, 1], 0.02, 0.012, S, 0.004);
      g.tube(line(12, t => [0.01 + 0.03 * t * t, AX + 0.085 + 0.1 * t * t, 1.255 + 0.36 * t]), t => 0.005 - 0.003 * t, D, false, 5);
      // underneath: vents in every step of it, and red hose in a hoop round the first
      for (const [z0, z1, r] of [[0.56, 0.69, 0.347], [0.795, 0.92, 0.325], [1.02, 1.14, 0.29]]) { const f = (u, v, o) => { const a = PI + (u - 0.5) * 1.1, R = r + 0.004; return put(o, Math.sin(a) * R, AX + Math.cos(a) * R, z0 + (z1 - z0) * v); }; skin(g, { nu: 10, nv: 1, thick: 0.004, at: f, mat: () => D }, [0, AX, (z0 + z1) / 2], 0.5, 0.5); for (let i = 0; i < 11; i++) { const a = f((i + 0.5) / 11, 0.08, [0, 0, 0]), b = f((i + 0.5) / 11, 0.92, [0, 0, 0]); g.tube([[a[0], a[1] - 0.004, a[2]], [b[0], b[1] - 0.004, b[2]]], 0.0065, i % 3 === 1 ? MAT.lining : S, false, 5); } }
      g.tube(line(26, t => { const a = PI * 0.52 + t * PI * 0.96; return [Math.sin(a) * 0.372, AX + Math.cos(a) * 0.372, 0.525]; }), 0.017, MAT.lining, false, 7);
      // the round joints that come up through the hide on either side: iron, steel, a red heart with a bolt in it
      for (const s of [-1, 1]) { const c = [s * 0.372, 0.43, 0.3], ax = [s, 0.16, 0]; wheel(g, c, ax, 0.1, 0.07, I, 0.012); ring([c[0] + s * 0.066, c[1] + 0.008, c[2]], ax, 0.076, 0.013, S); wheel(g, [c[0] + s * 0.06, c[1] + 0.007, c[2]], ax, 0.066, 0.016, MAT.redPlate, 0.006); wheel(g, [c[0] + s * 0.078, c[1] + 0.009, c[2]], ax, 0.02, 0.012, S, 0.004); }
      // sockets for the six legs
      for (const [x, y, z] of HIP) for (const s of [-1, 1]) { wheel(g, [s * (x - 0.05), y, z], [1, 0, 0], 0.118, 0.05, I, 0.014); ring([s * (x - 0.004), y, z], [1, 0, 0], 0.088, 0.014, S, 22); }
      // two canisters a side, slung aslant: straps, caps, a cage of three bars over each window (what is in them: pt_glow)
      for (const [s, a, b] of CANS) { const at = t => a.map((q, j) => q + (b[j] - q) * t), ax = nrm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]); g.tube([at(0), at(0.52)], 0.074, D, false, 16); g.tube([at(0.86), at(0.95)], 0.074, D, false, 16); g.tube([at(0.95), at(1.03)], t => 0.06 - 0.028 * t, D, false, 14); g.tube([at(1.0), at(1.1)], 0.016, S, false, 7);
        for (const t of [0.02, 0.2, 0.5, 0.87]) ring(at(t), ax, 0.076, 0.0085, S, 20, 6); const X = nrm(cross([0, 0, 1], ax)), Y = cross(ax, X); for (let i = 0; i < 6; i++) { const w = i / 6 * 2 * PI, p = at(0.5), q = at(0.88), o = X.map((k, j) => (k * Math.cos(w) + Y[j] * Math.sin(w)) * 0.07); g.tube([p.map((k, j) => k + o[j]), q.map((k, j) => k + o[j])], 0.0065, S, false, 5); }
        for (const t of [0.16, 0.7]) { const p = at(t); g.tube([p, [p[0] - s * 0.12, p[1] - 0.01, p[2]]], 0.022, I, false, 7); } }
      // wire, red and black, from everything to everything
      wires(g, 33, 30, (i, q) => {
        const s = i % 2 ? 1 : -1, A = [[s * 0.1, 0.12, -0.36], [s * 0.2, 0.2, 0.3], [s * 0.18, 0.24, -0.2], [s * 0.18, -0.1, 0.4], [s * 0.08, -0.12, -0.3], [s * 0.22, 0.3, 0.1]][i % 6], C = [[s * 0.42, 0.06, -0.33], [s * 0.5, 0.02, 0.15], [s * 0.45, -0.02, 0.74], [s * 0.3, -0.12, -0.2], [s * 0.28, 0.06, 0.6]][(i * 3 + 1) % 5], h = (q() - 0.35) * 0.3, d = -0.05 - q() * 0.2;
        return line(14, t => { const u = 1 - t, b = Math.sin(t * PI); return [A[0] * u + C[0] * t + s * b * 0.06 * q(), A[1] * u + C[1] * t + b * (h > 0 ? h * 0.5 : d), A[2] * u + C[2] * t + b * (q() - 0.5) * 0.012 - b * 0.03]; });
      }, 0.0125);
      return g.mesh();
    },
    // what is left in the canisters
    pt_glow: () => { const g = Tailor.make(); for (const [, a, b] of CANS) { const at = t => a.map((q, j) => q + (b[j] - q) * t); g.tube([at(0.5), at(0.9)], 0.056, -1, false, 14); } return g.mesh(); },
    // the hide somebody threw over his back: a saddle of matted lilac fur, highest over the joints, ragged at the hem
    pt_hide: () => {
      const g = Tailor.make(), F = MAT.screen; skin(g, { nu: 60, nv: 36, thick: 0.02, at: HIDE, mat: (u, v) => Math.min(u, 1 - u) * 2 < 0.07 * hash(Math.floor(v * 36), u < 0.5 ? 3 : 5) ? -1 : F }, [0, 0.1, 0.3], 0.5, 0.5);
      const m = g.mesh(); for (let i = 6; i < m.vertices.length; i += 7) if (m.vertices[i] === F) m.vertices[i] = -1; return m;
    },
    pt_hide_f: () => Tailor.fluff(PRIM.pt_hide || parts.pt_hide(), { n: 9000, len: 0.09, w: 0.0125, seed: 21, burn: MAT.burnt, heat: 0.6, lift: 0.36, mess: 0.42, on: m => m === -1, k: (p, n) => (Math.hypot(p[1] - 0.44, p[2] - 0.3) < 0.1 && Math.abs(p[0]) > 0.2 ? 0 : 1), dir: p => [p[0] * 1.6, -0.55, 0.35] }),
    // what stands on the front of it: the ribs, whole, like a shell, cracked down the middle; red plates about them, and
    // the two big pivots his back turns on (y 0..1, pressed together when he folds himself down)
    pt_trunk: () => {
      const g = Tailor.make(), S = MAT.steel, B = MAT.paleBone, D = MAT.rubber, I = MAT.machIron, RP = MAT.redPlate, tor = (c, ax, R, r, m, n) => { const A = nrm(ax), X = nrm(cross(Math.abs(A[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], A)), Y = cross(A, X); g.tube(line(n || 22, t => { const a = t * 2 * PI; return c.map((q, j) => q + (X[j] * Math.cos(a) + Y[j] * Math.sin(a)) * R); }), r, m, true, 8); };
      g.add(SDF.mesh([
        { t: 'cap', a: [0, 0.04, 0.04], b: [0, 0.84, 0.05], r: 0.13, m: D, n: [0.012, 22] }, { t: 'ell', c: [0, 0.05, 0.02], r: [0.25, 0.12, 0.17], m: S, k: 0.05, n: [0.01, 16] }, { t: 'box', c: [0, -0.02, -0.12], h: [0.13, 0.06, 0.06], rr: 0.02, m: I, k: 0.01 },
        { t: 'box', c: [0, 0.86, 0.02], h: [0.2, 0.06, 0.11], rr: 0.025, m: I, k: 0.03 }, { t: 'box', c: [0, 0.5, 0.12], h: [0.2, 0.34, 0.06], rr: 0.03, m: I, k: 0.03 }
      ], [-0.27, -0.15, -0.21], [0.27, 1.0, 0.27], 64));
      // the shell. x: -1..1 across, v down it; four swells a side with dark slits between them, a crooked crack
      const crack = v => 0.05 * (Math.abs(((v * 3.2 + 0.15) % 1) - 0.5) * 2 - 0.5) + 0.012 * Math.sin(v * 40);
      const rib = (x, v) => { const e = Math.abs(x), q = v * 4.25 + 0.42 * e * e - 0.35 * e + 0.1; return [q, Math.abs(q % 1 - 0.5) * 2]; };
      const shell = (x, v, o, d) => { const e = Math.abs(x), a = x * 1.42, w = 0.265 * (0.8 + 0.34 * Math.sin((0.1 + v * 0.83) * PI)), [, s] = rib(x, v), y = 0.74 - v * 0.62 + 0.03 * e * e, sw = 0.05 * smoothstep(0.03, 0.32, e) * (1 - Math.pow(s, 2.6)), r = w + (d || 0) + sw * (0.75 + 0.25 * e) - 0.012 * Math.exp(-((x * 8) ** 2)); return put(o, Math.sin(a) * r * 1.02, y - 0.05 * sw, -0.035 - Math.cos(a) * r * 0.9); };
      for (const sd of [-1, 1]) skin(g, { nu: 30, nv: 44, thick: 0.018, at: (u, v, o) => { const x0 = crack(v) + sd * 0.006, x = x0 + (sd - x0) * u; return shell(x, v, o); }, mat: (u, v) => { const x = crack(v) + (sd - crack(v)) * u, [q, s] = rib(x, v), e = Math.abs(x); return q > 4.22 && e > 0.5 || (s > 0.86 && e > 0.24 + 0.1 * hash(Math.floor(q), sd + 2) && q > 0.7) ? -9 : B; } }, [0, 0.4, 0.05], 0.5, 0.45);
      // (behind the slits: the dark, and a net of red cable)
      wires(g, 91, 26, (i, q) => { const s = i % 2 ? 1 : -1, y = 0.12 + q() * 0.56, y1 = y + (q() - 0.5) * 0.24; return line(12, t => { const a = 0.35 + t * 1.75, r = 0.225 + 0.02 * q(); return [s * Math.sin(a) * r * (1 + 0.12 * Math.sin(t * PI)), y + (y1 - y) * t + 0.02 * Math.sin(t * 9 + i), -0.02 - Math.cos(a) * r * 0.86]; }); }, 0.0115);
      for (const s of [-1, 1]) {
        // the big guard over his flank: ruled between a front edge cut away round the ribs and a straight back one
        const F = [[-0.2, 0.93], [-0.27, 0.88], [-0.285, 0.72], [-0.17, 0.56], [-0.1, 0.4], [-0.1, 0.24], [-0.17, 0.1], [-0.23, 0.02]], Q = [[0.13, 0.95], [0.18, 0.82], [0.2, 0.68], [0.16, 0.54], [0.08, 0.36], [0.02, 0.2], [-0.06, 0.06], [-0.17, -0.03]];
        const gd = (u, v, o) => { const a = cr(F, v), b = cr(Q, v), z = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u; return put(o, s * (0.268 + 0.045 * Math.sin(v * PI) - 0.035 * smoothstep(-0.12, -0.3, z) - 0.03 * smoothstep(0.35, 0, y)), y, z); };
        skin(g, { nu: 10, nv: 26, thick: 0.02, at: gd, mat: () => RP }, [0, 0.5, 0], 0.5, 0.5); g.tube(line(40, t => gd(0, t, [0, 0, 0])), 0.0095, RP, false, 6); g.tube(line(40, t => gd(1, t, [0, 0, 0])), 0.0095, RP, false, 6);
        for (const [u, v] of [[0.18, 0.06], [0.85, 0.08], [0.85, 0.3], [0.2, 0.27], [0.5, 0.62], [0.5, 0.9]]) { const p = gd(u, v, [0, 0, 0]); g.disc(p, [s, 0, 0], 0.014, 0.008, S); }
        // and the small one in front, between it and the lamp
        const fr = (u, v, o) => put(o, s * (0.135 + 0.14 * u), 0.93 - (0.26 - 0.08 * u) * v - 0.02 * u, -0.235 + 0.055 * u * u); skin(g, { nu: 5, nv: 6, thick: 0.018, at: fr, mat: () => RP }, [0, 0.8, 0.2], 0.5, 0.5); for (const [u, v] of [[0.3, 0.2], [0.3, 0.75]]) g.disc(fr(u, v, [0, 0, 0]), [0, 0, -1], 0.011, 0.007, S);
        // the pivot: a stack of drums, and its red face
        for (const [x, r, w, m] of [[0.17, 0.075, 0.03, S], [0.225, 0.098, 0.022, I], [0.268, 0.11, 0.022, S], [0.312, 0.118, 0.024, I]]) wheel(g, [s * x, 0.95, 0.03], [1, 0, 0], r, w, m, 0.01);
        tor([s * 0.336, 0.95, 0.03], [1, 0, 0], 0.09, 0.013, S); tor([s * 0.336, 0.95, 0.03], [1, 0, 0], 0.062, 0.01, D); wheel(g, [s * 0.336, 0.95, 0.03], [1, 0, 0], 0.056, 0.012, RP, 0.005); wheel(g, [s * 0.35, 0.95, 0.03], [1, 0, 0], 0.017, 0.01, S, 0.004);
        // wings of dark painted plate up either side of his spine
        const wg = (u, v, o) => put(o, s * (0.09 + 0.05 * u + 0.09 * v), 1.17 - 0.2 * v - 0.03 * u, -0.07 + 0.16 * u); skin(g, { nu: 5, nv: 6, thick: 0.014, at: wg, mat: () => RP }, [0, 1.05, 0], 0.5, 0.5);
        // where the big arms hang from: a steel ring with a dark socket in it
        const c = [s * 0.155, 0.12, -0.17], ax = [s * 0.2, -0.75, -0.62]; tor(c, ax, 0.092, 0.026, S); tor([c[0] + s * 0.004, c[1] - 0.026, c[2] - 0.022], ax, 0.084, 0.016, MAT.paleBone); wheel(g, c, ax, 0.075, 0.02, D, 0.004);
      }
      wheel(g, [0, 0.1, -0.24], [0, -0.5, -0.8], 0.062, 0.02, S, 0.006); tor([0, 0.088, -0.256], [0, -0.5, -0.8], 0.05, 0.012, D);
      wires(g, 71, 14, (i, q) => { const s = i % 2 ? 1 : -1, x0 = 0.1 + q() * 0.1, x1 = 0.12 + q() * 0.14; return line(12, t => [s * (x0 + (x1 - x0) * t + 0.05 * Math.sin(t * PI)), 0.2 - t * (0.18 + 0.14 * (i % 3) / 2), -0.1 - 0.05 * Math.sin(t * PI) + 0.12 * t]); }, 0.0115);
      return g.mesh();
    },
    // one link of his spine, y 0..0.2: a brass yoke with a V cut in the front of it, pinned through
    pt_link: () => {
      const g = Tailor.make(), O = MAT.oldBrass, D = MAT.rubber; for (const f of [1, -1]) {
        const at = (u, v, o) => { const q = (u - 0.5) * 2, e = Math.abs(q), nt = Math.max(0, 1 - e / 0.55), top = 0.205 - 0.075 * nt - 0.02 * smoothstep(0.55, 0.6, e) * smoothstep(1, 0.9, e), bot = 0.05 - 0.085 * nt * nt * (f > 0 ? 1 : 0.4) + 0.012 * e; return put(o, q * 0.112, bot + (top - bot) * v, -f * (0.105 - 0.03 * q * q)); };
        skin(g, { nu: 22, nv: 4, thick: 0.022, at, mat: () => O }, [0, 0.1, 0], 0.5, 0.5); for (const v of [0, 1]) g.tube(line(26, t => at(t, v, [0, 0, 0])), 0.0075, O, false, 6); for (const s of [-1, 1]) g.disc(at(0.5 + s * 0.42, 0.5, [0, 0, 0]), [0, 0, -f], 0.012, 0.007, MAT.steel);
      }
      for (const s of [-1, 1]) { wheel(g, [s * 0.112, 0.12, 0], [1, 0, 0], 0.062, 0.024, O, 0.008); wheel(g, [s * 0.134, 0.12, 0], [1, 0, 0], 0.03, 0.014, D, 0.004); wheel(g, [s * 0.112, 0.02, 0], [1, 0, 0], 0.044, 0.014, MAT.steel, 0.006); }
      skin(g, { nu: 16, nv: 6, wrap: true, solid: true, at: (u, v, o) => { const a = u * 2 * PI; return put(o, Math.cos(a) * 0.07, -0.05 + v * 0.3, Math.sin(a) * 0.07); }, mat: () => D }, [0, 0.1, 0], 0.3, 0.5); return g.mesh();
    },
    // the lamp (origin: the middle of its glass, facing -z): a black box camera with a hooded eye
    pt_lamp: () => {
      const g = Tailor.make(), S = MAT.steel, D = MAT.rubber; plate(g, [0, 0, 0.075], [0, 0, 1], a => 0.142 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a)) * 1.08, 0.8), 0.08, D, 40, 0.018);
      wheel(g, [0, 0, 0], [0, 0, 1], 0.108, 0.018, S, 0.006); for (const [r, w, z] of [[0.1, 0.014, -0.02], [0.084, 0.009, -0.012]]) g.tube(line(30, t => [Math.cos(t * 2 * PI) * r, Math.sin(t * 2 * PI) * r, z]), w, D, true, 7);
      for (const x of [-1, 1]) for (const y of [-1, 1]) g.disc([x * 0.112, y * 0.102, -0.004], [0, 0, -1], 0.013, 0.008, MAT.copper);
      skin(g, { nu: 14, nv: 4, thick: 0.008, at: (u, v, o) => { const a = 0.3 + u * (PI - 0.6); return put(o, Math.cos(a) * (0.112 + v * 0.012), Math.sin(a) * (0.112 + v * 0.012), -0.01 - v * 0.075); }, mat: () => S }, [0, 0, 0], 0.5, 0.5);
      for (const s of [-1, 1]) g.tube([[s * 0.142, -0.06, 0.08], [s * 0.19, -0.05, 0.13], [s * 0.18, 0.03, 0.22]], 0.02, S, false, 8); g.tube([[0, 0.13, 0.1], [0.02, 0.2, 0.12], [0.03, 0.24, 0.2]], 0.017, MAT.lining, false, 7);
      return g.mesh();
    },
    // the third arm: a doll's, thin and smooth and pink, hanging straight down like the other two (shoulder at y 0, the
    // wrist and its blue ring at -0.98, the fingers below)
    pt_armc: () => {
      const g = Tailor.make(), P = -1; g.tube(line(34, t => [0.012 * Math.sin(t * 6), -t * 1.0, 0.01 * Math.sin(t * 4)]), t => 0.05 - 0.017 * t + 0.008 * Math.exp(-(((t - 0.48) / 0.05) ** 2)) + 0.012 * Math.exp(-((t / 0.05) ** 2)), P, false, 12);
      g.tube(line(20, t => [Math.cos(t * 2 * PI) * 0.036, -0.98, Math.sin(t * 2 * PI) * 0.036]), 0.013, MAT.toyBlue, true, 7);
      g.add(SDF.mesh([{ t: 'ell', c: [0, -1.06, 0], r: [0.026, 0.075, 0.05], m: P }, { t: 'cap', a: [0, -1.0, 0], b: [0, -1.05, 0], r: 0.032, m: P, k: 0.02 }], [-0.05, -1.16, -0.07], [0.05, -0.95, 0.07], 30));
      for (let i = 0; i < 5; i++) { const th = i === 4, z = th ? -0.044 : (i - 1.5) * 0.026, l = th ? 0.1 : 0.17 - 0.02 * Math.abs(i - 1.6); g.tube(line(12, t => [-0.05 * t * t * (1 + 0.3 * i), (th ? -1.03 : -1.11) - t * l, z * (1 + 0.5 * t) - (th ? 0.05 * t : 0)]), t => 0.0125 - 0.0045 * t + 0.0016 * Math.sin(t * 9), P, false, 8); }
      return g.mesh();
    },
    // his coat: blue cloth cut like a showman's tails, gold all along its edges; a wine-lined collar standing up round two
    // iron pipes, a big red bow, points on the shoulders, a W of a hem in front and one long tail down his back
    pt_coat: () => {
      const g = Tailor.make(), BL = MAT.ragBlue, GO = MAT.oldBrass, WI = MAT.ragWine, RD = MAT.ragWine, S = MAT.steel, D = MAT.rubber, K = [[0.215, 0.1, 0.1], [0.2, 0.19, 0.125], [0.16, 0.262, 0.145], [0.09, 0.272, 0.165], [0.01, 0.246, 0.172], [-0.07, 0.21, 0.162], [-0.15, 0.172, 0.142], [-0.22, 0.148, 0.124], [-0.27, 0.142, 0.12], [-0.31, 0.146, 0.124]];
      const body = (a, v, d) => { const [y, rx, rz] = cr(K, v), f = 0.004 * Math.sin(a * 9 + v * 9) * smoothstep(0.5, 1, v), q = d || 0, br = 0.022 * Math.exp(-(((v - 0.38) / 0.2) ** 2)) * Math.max(0, Math.cos(a)); return [Math.sin(a) * (rx + q + f), y, -Math.cos(a) * (rz + q + f + br)]; };
      // the hem: two points in front with a notch between them, up over the hips, and away under the tail
      const wr = a => Math.atan2(Math.sin(a), Math.cos(a)), hem = a => { const e = Math.abs(wr(a)); return -0.075 * Math.exp(-(((e - 0.36) / 0.2) ** 2)) + 0.03 * Math.exp(-((e / 0.13) ** 2)) + 0.055 * smoothstep(0.7, 1.5, e); };
      const shell = (a, v, d) => { const p = body(a, v, d); p[1] += hem(a) * smoothstep(0.62, 1, v); return p; };
      skin(g, { nu: 72, nv: 26, wrap: true, thick: 0.012, at: (u, v, o) => { const p = shell(u * 2 * PI, v); return put(o, p[0], p[1], p[2]); }, mat: () => BL }, [0, -0.05, 0]);
      g.tube(line(144, t => shell(t * 2 * PI, 0.995, 0.003)), 0.0068, GO, true, 6);
      // the front: the opening, the lapels lying back over it with their notch, two buttons and a gold line by each
      g.tube(line(26, t => shell(0.0 + 0.03 * Math.sin(t * 5), 0.12 + t * 0.87, 0.004)), 0.0055, GO, false, 5);
      for (const s of [-1, 1]) {
        const ED = [[0.12, 0.13], [0.46, 0.22], [0.66, 0.34], [0.52, 0.4], [0.62, 0.45], [0.4, 0.58], [0.1, 0.72]], lp = (u, v, o) => { const e = ((v) => { const q = clamp(v, 0, 1) * (ED.length - 1), i = Math.min(ED.length - 2, Math.floor(q)), w = q - i; return [ED[i][0] + (ED[i + 1][0] - ED[i][0]) * w, ED[i][1] + (ED[i + 1][1] - ED[i][1]) * w]; })(v), v1 = 0.12 + v * 0.6, a = 0.03 + (e[0] - 0.03) * u, p = shell(s * a, v1 + (e[1] - v1) * u, 0.011 + 0.009 * u * (1 - v)); return put(o, p[0], p[1], p[2]); };
        skin(g, { nu: 8, nv: 36, thick: 0.009, at: lp, mat: () => BL }, [0, 0, 0], 0.6, 0.4); g.tube(line(72, t => { const p = lp(1, t, [0, 0, 0]); p[2] -= 0.004; return p; }), 0.006, GO, false, 6);
        for (const v of [0.79]) { const p = shell(s * 0.3, v, 0.004), n = nrm([p[0], 0, p[2] * 1.3]); g.disc(p, n, 0.019, 0.011, GO); }
        // a pocket's flap low on the breast
        const pk = t => shell(s * (0.72 + 0.5 * t), 0.6 - 0.03 * t, 0.006); g.tube(line(10, pk), 0.0045, GO, false, 5);
        // the shoulder: a stiff cap drawn out to a point, edged in gold, a strap across it
        const cap = (u, v, o) => { const q = (u - 0.5) * 2, w = 0.115 * (1 - 0.72 * v * v), x = 0.13 + 0.25 * v; return put(o, s * x, 0.232 - 0.05 * v + 0.075 * v * v * v - 0.055 * q * q * (1 - 0.55 * v), 0.0 + q * w - 0.02 * v); };
        skin(g, { nu: 12, nv: 10, thick: 0.013, at: cap, mat: () => BL }, [s * 0.2, 0, 0], 0.5, 0.4); g.tube([...line(14, t => cap(0, t, [0, 0, 0])), ...line(12, t => cap(t, 1, [0, 0, 0])).slice(1), ...line(14, t => cap(1, 1 - t, [0, 0, 0])).slice(1)], 0.0066, GO, false, 6);
        g.tube(line(12, t => { const p = cap(t, 0.42, [0, 0, 0]); p[1] += 0.004; return p; }), 0.0085, GO, false, 6);
        // the armhole: a dark socket for the sleeve to come out of
        wheel(g, [s * 0.262, 0.118, 0], [1, 0.15, 0], 0.086, 0.03, D, 0.01);
      }
      // the back: a seam, and two keys pinned through the cloth, each on its red washer
      g.tube(line(22, t => shell(PI, 0.1 + t * 0.8, 0.003)), 0.0045, GO, false, 5);
      for (const y of [0.09, -0.04]) { const p = [0, y, y > 0 ? 0.168 : 0.166]; wheel(g, p, [0, 0, 1], 0.027, 0.01, WI, 0.004); g.tube([p, [0, y, p[2] + 0.075]], 0.0095, GO, false, 8); wheel(g, [0, y, p[2] + 0.078], [0, 0, 1], 0.015, 0.007, GO, 0.003); g.tube([[0, y, p[2] + 0.05], [0, y + 0.034, p[2] + 0.05]], 0.006, GO, false, 6); }
      // the tail: narrow at his waist, spreading, right down onto the hide, creased, gold down both sides
      const tl = (u, v, o) => { const q = (u - 0.5) * 2, w = 0.125 + 0.02 * v + 0.085 * v * v, y = -0.16 - 0.5 * v; return put(o, q * w, y - 0.015 * Math.sin(q * 5) * v, 0.135 - 0.05 * q * q * (1 - v * 0.3) + 0.1 * v * v + 0.008 * Math.sin(q * 8 + v * 3) * v); };
      skin(g, { nu: 20, nv: 22, thick: 0.013, at: tl, mat: (u, v) => v > 0.95 && hash(Math.floor(u * 20), 4) < 0.3 ? -1 : BL }, [0, -0.4, -0.4], 0.5, 0.5); for (const u of [0.012, 0.988]) g.tube(line(24, t => { const p = tl(u, t, [0, 0, 0]); p[2] += 0.003; return p; }), 0.0065, GO, false, 6);
      // the collar: stands high, open in front, its corners drawn out; blue outside, wine-red leather inside, gold round it
      const col = (u, v, o, d) => { const q = (u - 0.5) * 2, e = Math.pow(Math.abs(q), 4), a = PI + q * (PI - 0.86 - 0.24 * v), r = 0.142 + 0.02 * v + 0.04 * v * v + e * v * v * 0.15 + (d || 0) + 0.004 * Math.sin(a * 6) * v; return put(o, Math.sin(a) * r * 1.1, 0.15 + (0.215 + 0.03 * e) * v, -Math.cos(a) * r - 0.05 * v); };
      skin(g, { nu: 52, nv: 12, thick: 0.007, at: (u, v, o) => col(u, v, o, 0.008), mat: () => BL }, [0, 0.3, 0], 0.5, 0.5); skin(g, { nu: 52, nv: 12, thick: 0.007, at: (u, v, o) => col(u, v, o, 0), mat: () => WI }, [0, 0.3, 0], 0.5, 0.5);
      g.tube([...line(12, t => col(0, t, [0, 0, 0], 0.003)), ...line(80, t => col(t, 1, [0, 0, 0], 0.003)).slice(1), ...line(12, t => col(1, 1 - t, [0, 0, 0], 0.003)).slice(1)], 0.0088, GO, false, 6);
      // his throat: two iron pipes and a dark core
      g.tube([[0, 0.12, 0], [0, 0.36, -0.02]], 0.062, D, false, 12); // (and in front of it two pale ribbed posts with a broad flat cap on each: what the cloth of the hood is tucked down behind)
      for (const s of [-1, 1]) { const PB = MAT.paleBone, px = s * 0.074, pz = -0.094; g.tube(line(40, t => [px, 0.08 + 0.135 * t, pz]), t => 0.041 + 0.0045 * Math.sin(t * 40 * 0.9), PB, false, 16); for (const [y, R, h] of [[0.219, 0.06, 0.0085], [0.205, 0.05, 0.007]]) wheel(g, [px, y, pz], [0, 1, 0], R, h, y > 0.21 ? MAT.scorched : PB, 0.004); wheel(g, [px, 0.229, pz], [0, 1, 0], 0.03, 0.005, S, 0.002); }
      // the bow: a pinched knot, two full loops hanging either side of it, two short ends behind
      g.add(SDF.mesh([{ t: 'ell', c: [0, 0.135, -0.185], r: [0.034, 0.036, 0.032], m: RD, n: [0.006, 30] },
        ...[-1, 1].flatMap(s => [{ t: 'cap', a: [s * 0.02, 0.128, -0.182], b: [s * 0.075, 0.0, -0.215], r: 0.022, r2: 0.05, m: RD, k: 0.02, n: [0.007, 24] }, { t: 'ell', c: [s * 0.082, -0.035, -0.212], r: [0.052, 0.045, 0.034], m: RD, k: 0.03, n: [0.007, 24] }, { t: 'cap', a: [s * 0.045, 0.06, -0.24], b: [s * 0.08, -0.05, -0.262], r: 0.007, r2: 0.012, op: 's', k: 0.012, sm: RD }])
      ], [-0.16, -0.11, -0.28], [0.16, 0.19, -0.12], 56));
      for (const s of [-1, 1]) skin(g, { nu: 5, nv: 10, thick: 0.007, at: (u, v, o) => { const q = (u - 0.5) * 2; return put(o, s * (0.018 + 0.03 * v) + q * (0.016 + 0.014 * v), 0.11 - 0.23 * v + (v > 0.95 ? 0.014 * q * s : 0), -0.196 - 0.012 * Math.sin(v * 4) + 0.004 * q); }, mat: () => RD }, [0, 0, 0], 0.5, 0.5);
      // what hangs out of the bottom of it: the dark works of his waist, and wire
      g.tube([[0, -0.05, 0.0], [0, -0.33, 0.0]], t => 0.1 - 0.02 * t, D, false, 14);
      wires(g, 51, 8, (i, q) => { const a = q() * 6.28, b = a + (q() - 0.5) * 1.6; return line(10, t => [Math.sin(a + (b - a) * t) * (0.1 + 0.025 * Math.sin(t * PI)), -0.2 - t * 0.2, -Math.cos(a + (b - a) * t) * (0.09 + 0.025 * Math.sin(t * PI))]); }, 0.009);
      return g.mesh();
    },
    // one lantern of a sleeve, y 0..1 (three to an arm: wine, blue, gold): pinched at both ends, widest at a pale seam
    pt_puff: () => {
      const g = Tailor.make(), M0 = MAT.screen; skin(g, { nu: 48, nv: 20, wrap: true, solid: true, at: (u, v, o) => { const a = u * 2 * PI, t = clamp(v, 0, 1), k = 1 - Math.abs(2 * t - 1), pl = Math.sin(a * 11 + 0.6 * Math.sin(a * 3)), r = 0.056 + 0.062 * Math.pow(k, 0.8) + 0.0055 * pl * (1 - 0.75 * k) + 0.003 * Math.sin(a * 4 + t * 9); return put(o, Math.cos(a) * r, 0.03 + t * 0.94, Math.sin(a) * r); }, mat: () => M0 }, [0, 0.5, 0], 0.31, 0.3);
      for (const [y, r, w, m] of [[0.5, 0.117, 0.0085, MAT.canvas], [0.02, 0.058, 0.013, MAT.rubber], [0.98, 0.058, 0.013, MAT.rubber]]) g.tube(line(36, t => [Math.cos(t * 2 * PI) * r, y + 0.006 * Math.sin(t * 25), Math.sin(t * 2 * PI) * r]), w, m, true, 6);
      g.tube([[0, -0.06, 0], [0, 1.06, 0]], 0.042, MAT.rubber, false, 10); const m = g.mesh(); for (let i = 6; i < m.vertices.length; i += 7) if (m.vertices[i] === M0) m.vertices[i] = -1; return m;
    },
    // the cuff, y 0..1: a stiff gold band, a strap round it, two studs; the iron comes out of the far end
    pt_cuff: () => {
      const g = Tailor.make(), Y = MAT.ragGold; skin(g, { nu: 36, nv: 8, wrap: true, thick: 0.01, at: (u, v, o) => { const a = u * 2 * PI, r = 0.07 + 0.012 * smoothstep(0, 0.2, v) + 0.006 * smoothstep(0.75, 1, v) + 0.003 * Math.sin(a * 9 + v * 5); return put(o, Math.cos(a) * r, v, Math.sin(a) * r); }, mat: () => Y }, [0, 0.5, 0], 0.3, 0.5);
      for (const [y, r, w, m] of [[0.03, 0.074, 0.009, Y], [0.97, 0.09, 0.01, Y], [0.42, 0.088, 0.014, MAT.oldRag], [0.55, 0.088, 0.014, MAT.oldRag]]) g.tube(line(30, t => [Math.cos(t * 2 * PI) * r, y, Math.sin(t * 2 * PI) * r]), w, m, true, 6);
      for (const a of [0.6, 3.6]) g.disc([Math.cos(a) * 0.098, 0.49, Math.sin(a) * 0.098], [Math.cos(a), 0, Math.sin(a)], 0.014, 0.008, MAT.oldBrass); wheel(g, [0, 0.93, 0], [0, 1, 0], 0.078, 0.02, MAT.rubber, 0.006); return g.mesh();
    },
    // elbow to wrist: two old bones, spread like a wishbone at the cuff and drawn together at the wrist, iron between
    // them, and red and black tendons wound round the lot
    pt_fore: () => {
      const g = Tailor.make(), S = MAT.steel, D = MAT.rubber, B = MAT.paleBone;
      for (const s of [-1, 1]) g.tube(line(18, t => [s * (0.062 * Math.pow(1 - t, 1.5) + 0.02 + 0.006 * Math.sin(t * PI)), 0.0 + t * 0.97, s * 0.01 * Math.sin(t * PI)]), t => 0.0165 + 0.014 * Math.pow(1 - t, 5) + 0.009 * Math.pow(t, 7), B, false, 9);
      g.tube([[0, 0, 0.012], [0, 0.97, 0.004]], 0.017, S, false, 8); g.tube([[0, 0.05, -0.024], [0, 0.5, -0.022]], 0.013, D, false, 7); g.tube([[0, 0.48, -0.022], [0, 0.94, -0.014]], 0.0075, MAT.chrome, false, 6);
      for (const [y, r] of [[0.02, 0.07], [0.46, 0.043], [0.72, 0.038], [0.96, 0.046]]) { g.tube(line(18, t => [Math.cos(t * 2 * PI) * r * 1.1, y, Math.sin(t * 2 * PI) * r * 0.8]), 0.0075, S, true, 5); wheel(g, [0, y, 0], [0, 1, 0], r * 0.8, 0.012, S, 0.004); }
      const q = makeRng(5); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, b = a + (q() - 0.5) * 2.4; g.tube(line(12, t => { const c = a + (b - a) * t, r = (0.062 - 0.026 * t) * (1 - 0.12 * Math.sin(t * PI)); return [Math.cos(c) * r * 1.1, 0.02 + t * 0.94, Math.sin(c) * r * 0.85]; }), 0.0058, i % 3 === 2 ? D : MAT.lining, false, 5); }
      return g.mesh();
    },
    // ---- the burnt one's hands: claws of heavy plate, a drum in every joint and a ram under every finger. All of them
    // lie along +y, their backs to +z, hinged across x ----
    // the palm: wrist drum, box of plate, four knuckle lugs; two rams on the back of it
    cl_palm: () => {
      const g = Tailor.make(), I = MAT.machIron, S = MAT.steel, D = MAT.rubber, C = MAT.chrome;
      g.add(SDF.mesh([
        { t: 'box', c: [0, 0.1, 0], h: [0.098, 0.085, 0.026], rr: 0.012, m: I }, { t: 'box', c: [0, 0.035, -0.004], h: [0.062, 0.05, 0.034], rr: 0.012, m: I, k: 0.02 }, { t: 'box', c: [0, 0.112, 0.034], h: [0.076, 0.058, 0.011], rr: 0.007, m: S },
        { t: 'box', c: [0, 0.112, 0.05], h: [0.012, 0.05, 0.012], rr: 0.005, m: I, k: 0.004 }, { t: 'box', c: [0, 0.1, -0.034], h: [0.07, 0.05, 0.012], rr: 0.01, m: D },
        ...[-1, 1].flatMap(s => [{ t: 'box', c: [s * 0.05, 0.112, 0.047], h: [0.008, 0.045, 0.004], rr: 0.002, op: 's', k: 0.002, sm: D }, { t: 'box', c: [s * 0.108, 0.07, -0.004], h: [0.014, 0.034, 0.024], rr: 0.006, m: S, k: 0.01 }]),
        ...[0, 1, 2, 3].flatMap(i => [-1, 1].map(s => ({ t: 'box', c: [(i - 1.5) * 0.062 + s * 0.0235, 0.198, 0], h: [0.0045, 0.03, 0.022], rr: 0.004, m: S, k: 0.004 })))
      ], [-0.135, -0.03, -0.06], [0.135, 0.24, 0.075], 74));
      wheel(g, [0, 0, 0], [1, 0, 0], 0.05, 0.13, S, 0.008); wheel(g, [0, 0, 0], [1, 0, 0], 0.056, 0.05, I, 0.008); for (const s of [-1, 1]) { wheel(g, [s * 0.068, 0, 0], [1, 0, 0], 0.026, 0.02, C, 0.005); g.tube([[s * 0.042, 0.005, 0.05], [s * 0.046, 0.075, 0.056]], 0.013, I, false, 9); g.tube([[s * 0.046, 0.07, 0.056], [s * 0.05, 0.15, 0.05]], 0.0065, C, false, 7); for (const y of [0.075, 0.15]) g.disc([s * 0.068, y, 0.046], [0, 0, 1], 0.0085, 0.006, S); }
      wires(g, 17, 7, (i, q) => { const x = (i - 3) * 0.022, k = (q() - 0.5) * 0.03; return line(10, t => [x + k * Math.sin(t * PI), -0.06 + t * 0.26, -0.046 - 0.016 * Math.sin(t * PI)]); }, 0.0052); return g.mesh();
    },
    // a finger's link, `L` long: the drum it turns on, two cheeks, a spine of plate, the ram under it
    cl_link: () => CLINK(0.17, 1), cl_link2: () => CLINK(0.14, 0.88),
    // the claw: a drum, a socket, and a hooked blade as thick as a thumb with a ground edge
    cl_claw: () => {
      const g = Tailor.make(), I = MAT.machIron, S = MAT.steel, C = MAT.chrome; wheel(g, [0, 0, 0], [1, 0, 0], 0.0255, 0.042, S, 0.005); for (const s of [-1, 1]) wheel(g, [s * 0.024, 0, 0], [1, 0, 0], 0.012, 0.01, C, 0.003);
      const mid = t => [0, 0.012 + 0.235 * t - 0.03 * t * t, 0.004 - 0.115 * t * t], prof = (u, v, o) => { const c = mid(v), a = u * 2 * PI, w = (0.0165 * (1 - Math.pow(v, 2.2)) + 0.0006) * (1 + 0.15 * Math.exp(-(((v - 0.12) / 0.09) ** 2))), h = 0.03 * Math.pow(1 - v, 0.75) + 0.0008, sn = Math.sin(a), y = Math.cos(a), tl = -0.95 * v, sh = y < 0 ? Math.pow(Math.abs(y), 1.5) : Math.pow(y, 0.7), X = Math.sign(sn) * Math.pow(Math.abs(sn), y < 0 ? 1.5 : 0.75) * w, Z = Math.sign(y) * sh * h; return put(o, X, c[1] + Z * Math.sin(-tl) * 0.8, c[2] + Z * Math.cos(tl)); };
      skin(g, { nu: 16, nv: 26, wrap: true, solid: true, at: prof, mat: () => S }, [0, 0.12, -0.02], 0.4, 0.4);
      g.add(SDF.mesh([{ t: 'box', c: [0, 0.034, 0.002], h: [0.0235, 0.03, 0.028], rr: 0.007, m: I }, { t: 'box', c: [0, 0.066, 0.004], h: [0.04, 0.012, 0.05], rot: [0, 0.35, 0], op: 's', k: 0.003, sm: I }], [-0.04, -0.01, -0.045], [0.04, 0.085, 0.05], 26));
      for (const s of [-1, 1]) for (const y of [0.026, 0.046]) g.disc([s * 0.023, y, 0.004], [s, 0, 0], 0.006, 0.005, S); return g.mesh();
    },
    // the neck: rings of leather over a cable core
    pt_neck: () => {
      const g = Tailor.make(); skin(g, { nu: 18, nv: 60, wrap: true, solid: true, at: (u, v, o) => { const a = u * 2 * PI, r = (0.078 - 0.012 * Math.sin(v * PI)) * (1 + 0.1 * Math.pow(Math.abs(Math.sin(v * PI * 11)), 0.6)) + 0.002 * Math.sin(a * 5 + v * 30); return put(o, Math.cos(a) * r, v, Math.sin(a) * r); }, mat: () => MAT.oldRag }, [0, 0.5, 0]);
      wires(g, 61, 6, (i, q) => { const a = i * 1.05, tw = (q() - 0.5) * 2.6; return line(14, t => [Math.cos(a + tw * t) * (0.088 + 0.02 * Math.sin(t * PI) * q()), t, Math.sin(a + tw * t) * 0.09]); }, 0.0095); return g.mesh();
    },
    // the cloth of his throat, 0..1 up from the collar into the hood: gathered in folds round the back and the sides of
    // his neck and open in front; the hood's own colours, red on his right, gold on his left, blue behind
    pt_throat: () => {
      const g = Tailor.make(), at = (u, v, o) => { const a = 0.95 + u * (2 * PI - 1.9), t = clamp(v, 0, 1), r = 0.15 - 0.02 * Math.sin(t * PI) + 0.05 * t * t + (0.013 * Math.sin(a * 11 + t * 2.2) + 0.007 * Math.sin(a * 5 - t * 5)) * (0.7 + 0.6 * Math.sin(t * PI)); return put(o, Math.sin(a) * r, t, -Math.cos(a) * r * 0.95); };
      skin(g, { nu: 100, nv: 16, thick: 0.012, at, mat: u => u < 0.3 ? MAT.ragWine : u > 0.7 ? MAT.ragGold : MAT.ragBlue }, [0, 0.5, 0]); return g.mesh();
    },
    // one of the two bunches the hood is gathered into under his chin, 0..1 up: wide at the hem, pinched, running out
    // again into the collar; deep pleats; a gold edge to the blue. x: across his front, to his right
    pt_bun0: () => bunch(1), pt_bun1: () => bunch(-1),
    // the cracks at his dead eye, over the plate (sp_mask): black ones running from the broken edge of the socket out to the
    // rim, and pale ones, like roots, across the dark inside it
    pt_crk: () => {
      const g = Tailor.make(), jag = (P, n, w, z) => { const q = []; for (let i = 0; i < P.length - 1; i++) for (let k = 0; k < n; k++) { const t = k / n, x = P[i][0] + (P[i + 1][0] - P[i][0]) * t, y = P[i][1] + (P[i + 1][1] - P[i][1]) * t, j = k ? w : 0, X = x + (hash(i + k, x * 99) - 0.5) * j, Y = y + (hash(k, y * 77 + i) - 0.5) * j; q.push([X, Y, z(X, Y)]); } const e = P[P.length - 1]; q.push([e[0], e[1], z(e[0], e[1])]); return q; };
      const face = (x, y) => { const d = Math.hypot(x, y) - 0.368; return PLATE.z(Math.min(-0.33 * Math.sqrt(Math.max(0.03, 1 - (x / 0.385) ** 2 - (y / 0.395) ** 2)), -0.118 - Math.sqrt(Math.max(0, 0.0245 * 0.0245 - d * d)))) - 0.0014; };
      const hole = (x, y) => face(x, y) + 0.007;
      for (const [P, r] of [[[[-0.138, 0.255], [-0.124, 0.29], [-0.118, 0.318], [-0.1, 0.35], [-0.094, 0.366]], 0.0048], [[[-0.24, 0.162], [-0.231, 0.199], [-0.217, 0.243], [-0.204, 0.287], [-0.19, 0.322]], 0.0046], [[[-0.19, 0.232], [-0.203, 0.248], [-0.219, 0.243]], 0.0034], [[[-0.166, 0.233], [-0.178, 0.262], [-0.204, 0.287]], 0.0034],
        [[[-0.246, 0.17], [-0.268, 0.18], [-0.288, 0.194], [-0.318, 0.2]], 0.0046], [[[-0.288, 0.194], [-0.282, 0.224], [-0.26, 0.262]], 0.0036], [[[-0.276, 0.096], [-0.298, 0.09], [-0.318, 0.078], [-0.324, 0.05], [-0.345, 0.03]], 0.0044], [[[-0.268, 0.18], [-0.285, 0.15], [-0.298, 0.12], [-0.298, 0.09]], 0.0036], [[[-0.298, 0.12], [-0.33, 0.13], [-0.35, 0.12]], 0.003],
        [[[-0.15, -0.032], [-0.13, -0.064], [-0.103, -0.088], [-0.092, -0.108]], 0.0042], [[[-0.13, -0.064], [-0.152, -0.084]], 0.003]])
        g.tube(jag(P, 5, 0.008, face), t => r * 1.2 * (1 - 0.45 * t), MAT.rubber, false, 5);
      for (const [P, r] of [[[[-0.247, 0.168], [-0.203, 0.146], [-0.162, 0.124], [-0.122, 0.105], [-0.101, 0.08], [-0.098, 0.042], [-0.084, 0.008]], 0.0066], [[[-0.138, 0.258], [-0.115, 0.224], [-0.084, 0.193], [-0.071, 0.143], [-0.078, 0.099], [-0.098, 0.078]], 0.0036], [[[-0.128, 0.225], [-0.159, 0.193], [-0.176, 0.161], [-0.164, 0.126]], 0.0036], [[[-0.159, 0.158], [-0.164, 0.126]], 0.003],
        [[[-0.122, 0.105], [-0.176, 0.096], [-0.23, 0.089], [-0.27, 0.088]], 0.003], [[[-0.23, 0.089], [-0.25, 0.066]], 0.002], [[[-0.152, 0.039], [-0.193, 0.036], [-0.176, 0.002], [-0.166, -0.02], [-0.148, -0.036]], 0.0036], [[[-0.203, 0.146], [-0.215, 0.118], [-0.23, 0.089]], 0.0024]])
        g.tube(jag(P, 4, 0.0055, hole), t => r * 0.85 * (1 - 0.5 * t), MAT.paleBone, false, 6);
      return g.mesh();
    },
    pt_tail: () => {
      const g = Tailor.make(), at = (u, v, o) => { const a = u * 2 * PI, t = clamp(v, 0, 1), r = (0.17 * Math.pow(1 - t, 0.72) + 0.02) * (1 + 0.05 * Math.sin(a * 3 + t * 9) + 0.045 * Math.sin(t * 46 + Math.sin(a * 2) * 2) * (1 - t)); return put(o, Math.cos(a) * r, -t, Math.sin(a) * r); };
      skin(g, { nu: 20, nv: 42, wrap: true, solid: true, at, mat: () => MAT.screen }, [0, -0.5, 0]); for (const u of [0.02, 0.52]) g.tube(line(40, t => { const p = at(u, t, [0, 0, 0]); return [p[0] * 1.02, p[1], p[2] * 1.02]; }), 0.0055, MAT.canvas, false, 4);
      // patches somebody sewed on, once
      for (const [u0, v0, m] of [[0.2, 0.12, MAT.oldRag], [0.66, 0.3, MAT.canvas]]) { const f = (u, v, o) => { const p = at(u0 + u * 0.24, v0 + v * 0.12, [0, 0, 0]); return put(o, p[0] * 1.035, p[1], p[2] * 1.035); }; skin(g, { nu: 7, nv: 6, thick: 0.006, at: f, mat: () => m }, [0, -v0, 0], 0.5, 0.5); }
      // (the tail's own cloth is whatever it is drawn in)
      const m = g.mesh(); for (let i = 6; i < m.vertices.length; i += 7) if (m.vertices[i] === MAT.screen) m.vertices[i] = -1; return m;
    }
  };
  // the tail's eight bones: each has hold of its own stretch and hands over softly to the next
  SKINS.pt_tail = (x, y, z, w) => { const q = clamp(-y * 7, 0, 7), i = Math.min(6, Math.floor(q)), f = q - i; if (f < 0.5) { const k = smoothstep(-0.5, 0.5, f); w(i, k); if (i > 0) w(i - 1, 1 - k); else w(0, 1 - k); } else { const k = smoothstep(0.5, 1.5, f); w(i, 1 - k); w(Math.min(6, i + 1), k); } };
  SKINS.pt_armc = (x, y, z, w) => { const q = clamp(-y * 6, 0, 6.999), i = Math.min(6, Math.floor(q)), f = q - i, k = smoothstep(0.55, 1, f); w(i, 1 - 0.5 * k); w(Math.min(6, i + 1), 0.5 * k); if (i > 0) w(i - 1, 0.5 * (1 - smoothstep(0, 0.45, f))); };
  for (const k in parts) { SCULPTS[k] = parts[k]; SCULPT_ORDER.push(k); }
})();

// ------------------------------------------------------------------------------------- putting him together
// Monster.draw (10_ai.js) calls these, all at his sculpted size, in his body's own frame
const Proto = {
  m: M4.create(), n: M4.create(), I: M4.create(), P: V3.create(), C: V3.create(), X: V3.create(), Y: V3.create(), Z: V3.create(), a: V3.create(), b: V3.create(), c: V3.create(), d: V3.create(), e: V3.create(), f: V3.create(), lamp: V3.create(),
  SH: [0.465, 2.54, -0.46], HEAD: 0.82, HY: 3.25,   // his shoulders
  put(name, mat, o, X, Y, Z, sx, sy, sz) { const it = Sculpt.ready(name) ? RenderQueue.push(name, mat) : null; if (it) basisMatrix(it.model, o, X, Y, Z, sx, sy, sz); return it; },
  // a piece from a to b along its +y (len: its own length), its x toward `out`
  seg(name, mat, a, b, len, w, out) {
    const X = this.X, Y = this.Y, Z = this.Z; V3.sub(Y, b, a); const l = V3.len(Y) || 1e-4; V3.scale(Y, Y, 1 / l); const d = V3.dot(out, Y); V3.addScaled(X, out, Y, -d);
    if (V3.len(X) < 1e-3) V3.set(X, Y[1], -Y[0], 0.01); V3.normalize(X, X); V3.cross(Z, X, Y); return this.put(name, mat, a, X, Y, Z, w, l / len, w);
  },
  tint(it, r, g, b) { if (it) { it.tint[0] = r; it.tint[1] = g === undefined ? r : g; it.tint[2] = b === undefined ? r : b; } return it; },
  // (hair by hair only where you could tell: near, and not on the lowest graphics)
  furOn(M) { return V3.dist(M.pos, Renderer.eyeAt) < 17 && Settings.values.textureQuality !== 'LOW'; },
  // chassis, trunk, lamp, coat
  body(M) {
    const R = RenderQueue, yaw = M.yaw, lean = M.lean, J = M.spineJerk || 0, P = this.P, C = this.C, X = this.X, Y = this.Y, Z = this.Z; let it;
    it = R.push('pt_core', MAT.machIron); if (it) { M4.compose(it.model, M.pos[0], M.pos[1] + 1.35 + M.bodyBob - M.drop, M.pos[2], yaw, lean * 0.32 + J * 0.1, J * 0.08, 1, 1, 1); this.m.set(it.model); }
    it = Sculpt.ready('pt_hide') ? R.push('pt_hide', MAT.furLilac) : null; if (it) { it.model.set(this.m); this.tint(it, 0.4, 0.37, 0.4); } it = this.furOn(M) && Sculpt.ready('pt_hide_f') ? R.push('pt_hide_f', MAT.furLilac, false) : null; if (it) { it.model.set(this.m); this.tint(it, 0.86, 0.8, 0.82); }
    it = Sculpt.ready('pt_glow') ? R.push('pt_glow', MAT.screen, false) : null; if (it) { it.model.set(this.m); const q = 1.0 + 0.16 * Math.sin(Game.time * 2.1); this.tint(it, 1, 0.06, 0.04); it.emis[0] = q; it.emis[1] = 0.035 * q; it.emis[2] = 0.025 * q; }
    const rs = M.rise(); M.low(P, 0, 1.4, -0.36); M.bodyPoint(M.chest, 0, 2.36 + rs, -0.46); const cy = yaw + Math.sin(M.breathe * 1.1) * 0.05, cp = lean * 0.6 - 0.06, br = 1 + 0.012 * Math.sin(M.breathe * 1.7);
    it = R.push('pt_coat', MAT.ragBlue); if (it) { M4.compose(it.model, M.chest[0], M.chest[1], M.chest[2], cy, cp, Math.sin(M.headTilt) * 0.08 + J * 0.05, 1.46 * br, 1.46, 1.46 * br); this.n.set(it.model); }
    // the trunk goes from his hips to the inside of the coat, however far apart the two are
    V3.set(_mh.local, 0, -0.23, 0.0); M4.transformPoint(C, this.n, _mh.local); V3.sub(Y, C, P); const L = V3.len(Y) || 0.01; V3.scale(Y, Y, 1 / L); V3.set(Z, Math.sin(yaw), 0, Math.cos(yaw)); V3.addScaled(Z, Z, Y, -V3.dot(Z, Y)); V3.normalize(Z, Z); V3.cross(X, Y, Z);
    const sy = clamp(L * 0.8, 0.42, 0.72), w = 1.12; this.sy = sy; const tr = this.put('pt_trunk', MAT.machIron, P, X, Y, Z, w, sy, w); if (tr) this.tr = tr.model;
    // his spine: brass links from the pivots up into the coat, drawn apart as he stands
    { const T0 = this.f, a = this.d, b = this.e; V3.addScaled(T0, P, Y, 0.93 * sy); const g = V3.dist(T0, C) + 0.06, n = 4, ln = g / (n - 0.6); if (V3.dist(P, C) > V3.dist(P, T0)) for (let i = 0; i < n; i++) { V3.addScaled(a, T0, Y, ln * i); V3.addScaled(b, a, Y, Math.max(0.1, ln * 0.98)); this.seg('pt_link', MAT.oldBrass, a, b, 0.2, 1.06, X); } }
    const la = this.lamp; V3.addScaled(la, P, Y, 0.92 * sy); V3.addScaled(la, la, Z, -0.3 * w); this.put('pt_lamp', MAT.rubber, la, X, Y, Z, 1.0, 1.0, 1.0);
    // it stares: warm white, dipping when he strains, shivering while he talks
    const T = Game.time, talk = Dialogue.current && Dialogue.current.speaker === 'SPOOLWRIGHT' ? 0.35 * Math.max(0, Math.sin(T * 31) * Math.sin(T * 13.7)) : 0, g = (1.35 + 0.1 * Math.sin(M.breathe * 3)) * (1 - talk) * (Math.sin(T * 0.7) * Math.sin(T * 5.3) > 0.93 ? 0.45 : 1);
    V3.addScaled(this.a, la, Z, -0.016); it = this.put('sphere', MAT.screen, this.a, X, Y, Z, 0.084, 0.084, 0.022); if (it) { it.castShadow = false; this.tint(it, 1, 0.92, 0.6); it.emis[0] = g; it.emis[1] = g * 0.86; it.emis[2] = g * 0.42; }
    this.glow = g; return it;
  },
  // Lovey's right arm and Hugsley's left, torn off at the shoulder and hung on him: nothing in them. They swing late,
  // give at the elbow, and drag their fingers when he goes low. k: which; S: where from (world); s: how big
  A: [0, 1].map(i => ({ m: i ? -1 : 1, rig: bigArm(i ? -1 : 1), x: Spring.make(), z: Spring.make(), h: Spring.make(), last: V3.create(), v: V3.create(), T: -9, M: M4.create() })),
  R0: R3.make(), R1: R3.make(), R2: R3.make(), R4: R3.make(),
  limp(k, S, yaw, s, floor, fade) {
    const q = this.A[k], m = q.m, r = q.rig, T = Game.time, dt = clamp(T - q.T, 0, 0.1), c = Math.cos(yaw), n = Math.sin(yaw), a = this.a, b = this.b, e = this.c, F = this.d, pole = this.e, N = this.f, u = this.X, v0 = this.Y;
    if (!Sculpt.ready('lv_arm')) return;
    // which way the shoulder is going, in his own frame: the arm stays behind
    let vx = 0, vz = 0; if (dt > 0.001 && V3.dist(S, q.last) < 1.5) { const wx = (S[0] - q.last[0]) / dt, wz = (S[2] - q.last[2]) / dt; vx = wx * c - wz * n; vz = wx * n + wz * c; } q.v[0] = damp(q.v[0], vx, 9, dt); q.v[2] = damp(q.v[2], vz, 9, dt); V3.copy(q.last, S); const on = T - q.T < 0.6; q.T = T;
    const tx = clamp(-q.v[0] * 0.13, -0.6, 0.6) + 0.025 * Math.sin(T * 0.83 + k * 2.4), tz = clamp(-q.v[2] * 0.12, -0.75, 0.75) + 0.03 * Math.sin(T * 0.71 + k), go = (p, t, f, z) => (on && dt > 0 ? Spring.to(p, t, f, z, dt) : (p.v = 0, p.x = t)), x = go(q.x, tx, 0.62, 0.22), z = go(q.z, tz, 0.58, 0.2), h = go(q.h, z * 1.5, 0.9, 0.18);
    M4.compose(q.M, S[0], S[1], S[2], yaw, 0, 0, s, s, s); const deep = (S[1] - floor) / s;
    // wrist: hanging, swung; held up off the floor if he is down low, so the elbow gives
    V3.set(a, 0, 0, 0); V3.set(b, m * 0.14 + x * 1.5, -1.52 * Math.cos(clamp(z, -1, 1)), z * 1.5 - 0.06); const lie = b[1] < -(deep - 0.2); if (lie) { const up = -(deep - 0.2) - b[1]; b[1] += up; b[0] += m * Math.min(0.5, up * 0.5); b[2] += (z >= -0.05 ? 1 : -1) * Math.min(0.7, up * 0.6); }
    V3.set(pole, m * 1.0, -0.1, -0.35 - z * 0.6); Bones.knee(e, a, b, 0.82, 0.84, pole);
    V3.set(u, 0, -1, 0); V3.set(v0, -m, 0, 0); V3.sub(F, e, a); V3.set(N, -m, -0.1, -0.1); const w = 1.12; R3.align(this.R0, u, v0, F, N); Bones.put(r, 0, this.R0, 0, 0, 0, w, 1, w);
    V3.sub(F, b, e); V3.set(N, -m * 0.8, 0, -0.5); R3.align(this.R1, u, v0, F, N); Bones.put(r, 2, this.R1, e[0], e[1], e[2], w, 1, w); R3.mix(this.R2, this.R0, this.R1, 0.5); Bones.put(r, 1, this.R2, e[0], e[1], e[2], w * 1.03, 1, w * 1.03);
    // the hand hangs from the wrist, or lies on the floor and is pulled along
    const fl = clamp((-(deep - 0.42) - b[1]) / 0.25, 0, 1); V3.normalize(F, F); V3.set(F, lerp(F[0] * 0.5 - m * 0.22, m * 0.25, fl), lerp(-1, -0.12, fl), lerp(F[2] * 0.6 + clamp(h - z, -0.6, 0.6) - 0.1, z > -0.05 ? 0.9 : -0.9, fl)); V3.set(N, -m * (1 - fl), -fl, -0.25); R3.align(this.R1, u, v0, F, N); Bones.put(r, 3, this.R1, b[0], b[1], b[2]);
    for (let i = 0; i < 4; i++) { const C = (0.36 + 0.07 * i) * (1 - fl * 0.6) + 0.04 * Math.sin(T * 0.9 + i + k); R3.euler(this.R4, 0, 0, -m * 0.9 * C); Bones.from(r, 4 + i, this.R4); R3.euler(this.R4, 0, 0, -m * 1.2 * C); Bones.from(r, 8 + i, this.R4); } R3.euler(this.R4, m * 0.25, 0, -m * 0.3); Bones.from(r, 12, this.R4);
    this.fur(k, fade);
  },
  BLUE: [0.8, 1.22, 1.75],
  floor(M) { const fl = M.groundAt ? M.groundAt(M.pos[0], M.pos[2]) : M.pos[1]; return M.pos[1] + ((Number.isFinite(fl) ? fl : M.pos[1]) - M.pos[1]) / M.kd; },
  // (brighter than on the two of them: what the fire left of them is clean)
  PK: [1.15, 1.0, 1.12], TL: [1.3, 1.2, 1.26],
  fur(k, fade) {
    const q = this.A[k], r = q.rig, lv = k === 0, t = lv ? this.PK : this.TL, x0 = lv ? '' : '_l', A = Bones.draw('lv_arm' + x0, lv ? MAT.furMagenta : MAT.furTeal, r, q.M, t), W = Settings.values.textureQuality !== 'LOW' && V3.dist(Renderer.eyeAt, Monster.pos) < 17 ? Bones.draw('lv_arm' + x0 + '_f', lv ? MAT.furMagenta : MAT.furTeal, r, q.M, t, false) : null, H = Bones.draw('lv_hand' + x0, MAT.paint, r, q.M, lv ? Bigs.HL : Bigs.HH); if (!lv) Bones.draw('hg_armt', MAT.clothCream, r, q.M, Bigs.W);
    if (fade) for (const it of [A, W, H]) if (it) for (let i = 0; i < 3; i++) it.tint[i] *= fade[i];
  },
  // one of them on the ground, from its shoulder at a to its fingers at b
  lay(k, a, b, fade) {
    const q = this.A[k], m = q.m, r = q.rig, X = this.X, Y = this.Y, Z = this.Z, E = this.R4, I = this.R0; V3.sub(Y, a, b); const L = V3.len(Y) || 1; V3.scale(Y, Y, 1 / L); V3.set(X, 0, m, 0); V3.addScaled(X, X, Y, -V3.dot(X, Y)); V3.normalize(X, X); V3.cross(Z, X, Y); const s = L / 1.95; basisMatrix(q.M, a, X, Y, Z, s, s, s);
    R3.euler(I, 0, 0, 0); Bones.put(r, 0, I, 0, 0, 0, 1.12, 1, 1.12); R3.euler(E, 0, 0.15, 0); Bones.put(r, 1, E, 0, -0.82, -0.015); R3.euler(E, 0, 0.3, 0); Bones.put(r, 2, E, 0, -0.82, -0.015); { const w = -0.84, v = -0.02; R3.euler(this.R1, 0, 0.1, -m * 0.3); Bones.put(r, 3, this.R1, E[3] * w + E[6] * v, -0.82 + E[4] * w + E[7] * v, -0.015 + E[5] * w + E[8] * v); } for (let i = 0; i < 4; i++) { R3.euler(E, 0, 0, -m * (0.5 + 0.08 * i)); Bones.from(r, 4 + i, E); R3.euler(E, 0, 0, -m * 0.6); Bones.from(r, 8 + i, E); } R3.euler(E, m * 0.3, 0, 0); Bones.from(r, 12, E); this.fur(k, fade);
  },
  // the thin one: a rope of a thing, swinging from the shoulder, each part of it later than the one above
  C3: { rig: Bones.make(Array.from({ length: 7 }, (_, i) => [i - 1, 0, -i / 6, 0])), x: Spring.make(), z: Spring.make(), x2: Spring.make(), z2: Spring.make(), last: V3.create(), v: V3.create(), T: -9, M: M4.create() },
  thin(S, yaw, s, floor, tr, tg, tb) {
    const q = this.C3, r = q.rig, T = Game.time, dt = clamp(T - q.T, 0, 0.1), c = Math.cos(yaw), n = Math.sin(yaw), E = this.R4, on = T - q.T < 0.6; if (!Sculpt.ready('pt_armc')) return; let vx = 0, vz = 0;
    if (dt > 0.001 && V3.dist(S, q.last) < 1.5) { const wx = (S[0] - q.last[0]) / dt, wz = (S[2] - q.last[2]) / dt; vx = wx * c - wz * n; vz = wx * n + wz * c; } q.v[0] = damp(q.v[0], vx, 9, dt); q.v[2] = damp(q.v[2], vz, 9, dt); V3.copy(q.last, S); q.T = T;
    const go = (p, t, f, z) => (on && dt > 0 ? Spring.to(p, t, f, z, dt) : (p.v = 0, p.x = t)), x = go(q.x, clamp(-q.v[0] * 0.15, -0.6, 0.6) + 0.03 * Math.sin(T * 0.77 + 5), 0.66, 0.16), z = go(q.z, clamp(-q.v[2] * 0.14, -0.8, 0.8) + 0.035 * Math.sin(T * 0.69 + 3), 0.6, 0.15), x2 = go(q.x2, x * 1.5, 0.95, 0.14), z2 = go(q.z2, z * 1.5, 0.9, 0.14);
    M4.compose(q.M, S[0], S[1], S[2], yaw, 0, 0, s, s, s); let y = 0; const deep = (S[1] - floor) / s;
    for (let i = 0; i < 7; i++) { const k = i / 6, low = smoothstep(deep - 0.3, deep, y + 0.16); R3.euler(E, 0, -lerp(z, z2, k) - 0.1 * Math.sin(k * 4) - 1.35 * low, lerp(x, x2, k) + 0.07 * Math.sin(k * 5 + 0.6)); if (i === 0) Bones.put(r, 0, E, 0, 0, 0); else { const p = r.par[i], m = r.mat, a = p * 12, j = i * 3, A = r.at; Bones.put(r, i, E, m[a] * A[j] + m[a + 1] * A[j + 1] + m[a + 2] * A[j + 2] + m[a + 3], m[a + 4] * A[j] + m[a + 5] * A[j + 1] + m[a + 6] * A[j + 2] + m[a + 7], m[a + 8] * A[j] + m[a + 9] * A[j + 1] + m[a + 10] * A[j + 2] + m[a + 11]); } y = -r.pos[i * 3 + 1]; }
    this.tint(Bones.draw('pt_armc', MAT.handRose, r, q.M), tr, tg, tb);
  },
  // the two of them out of the rings in his hips, and the thin one beside them
  limbs(M) {
    if (!this.tr) return; const f0 = this.floor(M);
    for (const k of [0, 1]) { V3.set(_mh.local, (k ? -1 : 1) * 0.158, 0.1, -0.185); M4.transformPoint(this.C, this.tr, _mh.local); V3.copy(this.P, this.C); this.limp(k, this.P, M.yaw, 0.7, f0, k ? this.BLUE : null); }
V3.set(_mh.local, 0, 0.07, -0.25); M4.transformPoint(this.C, this.tr, _mh.local); V3.copy(this.P, this.C); this.thin(this.P, M.yaw, 1.0, f0, 0.95, 0.72, 0.8);
  },
  // a sleeve: three lanterns, wine, blue and gold, and a gold cuff; the machine arm comes out of the end of it
  sleeve(B, H, side) {
    const a = this.a, b = this.b, o = V3.set(this.c, side, 0.2, 0), p = (n, mat, t0, t1, w) => { V3.lerp(a, B, H, t0); V3.lerp(b, B, H, t1); return this.seg(n, mat, a, b, 1, w, o); };
    p('pt_puff', MAT.ragWine, 0.0, 0.29, 1.32); p('pt_puff', MAT.ragBlue, 0.28, 0.56, 1.26); p('pt_puff', MAT.ragGold, 0.55, 0.83, 1.22); p('pt_cuff', MAT.ragGold, 0.82, 1.02, 1.1);
  },
  fore(H, X) { V3.set(this.c, 0, 1, 0.1); return this.seg('pt_fore', MAT.steel, H, X, 1, 1.15, this.c); },
  // a claw of a hand at p (world), its fingers toward f, its back toward u; curl 0..1; spread 0..1; side: 1 his right
  claw(p, f, u, curl, side, s, spread) {
    if (!Sculpt.ready('cl_palm')) return; const q = this.cw || (this.cw = Array.from({ length: 9 }, () => V3.create())), [F, U, X, a, d, n, x, b, e] = q, R = RenderQueue, sp = spread === undefined ? 1 : spread, k = s * 1.12, T = Game.time;
    V3.normalize(F, f); V3.addScaled(U, u, F, -V3.dot(u, F)); if (V3.len(U) < 0.05) V3.set(U, F[1], -F[0], 0.01); V3.normalize(U, U); V3.cross(X, F, U); V3.normalize(X, X); V3.copy(b, p);
    const piece = (name, o, xx, yy, zz, z) => { const it = R.push(name, MAT.machIron); if (it) { basisMatrix(it.model, o, xx, yy, zz, z, z, z); this.tint(it, 1.7, 1.66, 1.6); } }, turn = (A, B, w) => { const c = Math.cos(w), sn = Math.sin(w); for (let j = 0; j < 3; j++) { const v = A[j], z = B[j]; A[j] = v * c + z * sn; B[j] = z * c - v * sn; } };
    piece('cl_palm', b, X, F, U, k);
    for (let i = 0; i < 5; i++) {
      const th = i === 4, o = th ? side : i - 1.5, tw = 0.05 * Math.sin(T * (1.3 + i * 0.37) + i * 2.1 + side); V3.copy(d, F); V3.copy(n, U); V3.copy(x, X);
      // (where it is bolted on, and which way it points before it bends)
      for (let j = 0; j < 3; j++) a[j] = b[j] + (th ? X[j] * o * 0.118 + F[j] * 0.07 - U[j] * 0.01 : X[j] * o * 0.062 + F[j] * 0.205) * k;
      if (th) { turn(d, x, side * (0.55 + 0.4 * sp)); turn(n, x, -side * 0.7); turn(d, n, -0.1); } else turn(d, x, o * 0.115 * sp);
      const B = th ? [0.1 + curl * 0.5 + tw, 0.2 + curl * 0.6] : [0.06 + curl * 0.75 + tw * (1 - curl), 0.16 + curl * 1.05, 0.12 + curl * 0.75], N = th ? ['cl_link2', 'cl_claw'] : ['cl_link', 'cl_link2', 'cl_claw'], L = th ? [0.14] : [0.17, 0.14], z = k * (th ? 1.05 : i === 0 || i === 3 ? 0.92 : 1);
      N.forEach((nm, j) => { turn(d, n, -B[j]); piece(nm, a, x, d, n, z); if (j < L.length) V3.addScaled(a, a, d, L[j] * z); });
    }
  },
  // the neck, and round it the cloth of the hood gathered in under his chin and tucked down into the collar
  neck(B, H, hood) {
    V3.set(this.c, Math.cos(1.2), 0, 0.5); this.tint(this.seg('pt_neck', MAT.oldRag, B, H, 1, 1.2, this.c), 0.5, 0.45, 0.42);
    const a = this.nA || (this.nA = V3.create()), b = this.nB || (this.nB = V3.create()), M = Monster; V3.lerp(a, B, H, 0.02); V3.lerp(b, B, H, 0.66); V3.set(this.c, Math.cos(M.yaw), 0, -Math.sin(M.yaw)); this.tint(this.seg('pt_throat', MAT.oldRag, a, b, 1, 1, this.c), 0.7, 0.66, 0.62);
    // the two bunches: from the hem of the hood down behind the caps of the posts in his collar
    if (hood) for (const s of [1, -1]) { M.headLocal(hood, s * 0.115, -0.535, -0.03, b); V3.set(_mh.local, s * 0.068, 0.2, -0.066); M4.transformPoint(a, this.n, _mh.local); this.tint(this.seg(s > 0 ? 'pt_bun0' : 'pt_bun1', MAT.ragBlue, a, b, 1, 0.82, this.c), 1.1, 1.05, 1); }
  },
  // a leg, bent the way his are: out of the hip and a little up, down to a low joint, back up and out to a high one, and
  // the blade from there to the floor. knee: told where the first joint is
  leg(hip, knee, foot, side, yaw) {
    const D = this.lD || (this.lD = V3.create()), A = this.lA || (this.lA = V3.create()), B = this.lB || (this.lB = V3.create()), C = this.lC || (this.lC = V3.create()), o = this.c, pl = this.lP || (this.lP = V3.create()), I = MAT.machIron;
    V3.set(D, foot[0] - hip[0], 0, foot[2] - hip[2]); let d = V3.len(D); if (d < 0.25) V3.set(D, side * Math.cos(yaw), 0, -side * Math.sin(yaw)); V3.normalize(D, D);
    // (the blade leans out at the bottom; folded up under him, everything comes in closer)
    const up = Math.min(1.12, Math.max(0.55, hip[1] - foot[1] + 0.25)), c = Math.max(0.55, d - 0.2); V3.set(C, hip[0] + D[0] * c, foot[1] + up, hip[2] + D[2] * c);
    { const a = Math.min(0.4, c * 0.4); V3.set(A, hip[0] + D[0] * a, hip[1] + 0.13, hip[2] + D[2] * a); }
    V3.set(pl, -D[0] * 0.12, -1, -D[2] * 0.12); V3.copy(o, C); Bones.knee(B, A, o, 0.8, 0.72, pl); if (B[1] < foot[1] + 0.3) B[1] = foot[1] + 0.3; V3.copy(knee, A);
    const it = (n, a, b, l, x, y, z) => { V3.set(this.d, x, y, z); this.tint(this.seg(n, I, a, b, l, 1, this.d), 1.45, 1.42, 1.4); };
    it('pt_coxa', hip, A, 0.42, 0, 1, 0); it('pt_thigh', A, B, 0.8, D[0], 0.35, D[2]); it('pt_calf', B, C, 0.72, -D[0] * 0.4, 1, -D[2] * 0.4); it('pt_blade', C, foot, 1.2, D[0], 0.2, D[2]);
  },
  // a tail of his cap along the eight points of its chain
  tails: [0, 1, 2].map(() => Bones.make(Array.from({ length: 7 }, (_, i) => [i - 1, 0, -i / 7, 0]))), T0: [[1.1, 1.1, 1.1], [1.25, 1.2, 1.1], [1.15, 1.1, 1.1]], TM: [MAT.ragBlue, MAT.ragGold, MAT.ragWine], Q: R3.make(),
  tail(t, p, s, yaw) {
    const r = this.tails[t], u = V3.set(this.X, 0, -1, 0), v = V3.set(this.Y, 1, 0, 0), n = V3.set(this.e, Math.cos(yaw), 0.1, -Math.sin(yaw)), d = this.d, w = 0.92 * s;
    for (let i = 0; i < 7; i++) { V3.sub(d, p[i + 1], p[i]); const l = V3.len(d) || 0.01; R3.align(this.Q, u, v, d, n); V3.set(n, this.Q[0], this.Q[1], this.Q[2]); Bones.put(r, i, this.Q, p[i][0], p[i][1], p[i][2], w, l * 7, w); }
    if (!this.I[15]) this.I[15] = 1; M4.compose(this.I, 0, 0, 0, 0, 0, 0, 1, 1, 1); return Bones.draw('pt_tail', this.TM[t], r, this.I, this.T0[t]);
  }
};
