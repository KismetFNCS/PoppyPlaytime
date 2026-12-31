// THE PROTOTYPE, rebuilt to his two pictures =========================================
// A jester's chest in cracked blue paint, a red collar turned up round a long leather neck, stuffed sleeves that end in
// rolled, rotten cuffs with the machine arms coming out of them; under it a cage of old ribs with a lamp set in it, on
// six heavy iron legs with gear wheels for joints and long black blades for feet; and, hanging off the front of him, the
// arms he took: Lovey's own and Hugsley's own (the very sculpts they wear: 73_bigs.js).
//   pt_core      the chassis (origin: his body's middle, 1.35 up)
//   pt_trunk     what stands on the front of it: hip sockets, ribs, side cables, waist (y 0..1, drawn out or pressed
//                together as he stands up or folds himself down); pt_lamp: the square lamp bolted to it
//   pt_armc      the thin smooth arm, hanging too, seven soft joints long
//   pt_femur     hip (y 0) to knee (y 1.35), x is up and outward; pt_shin: knee to the point of the blade (y 1.65)
//   pt_coat      chest, coat, collar, cravat (origin: the middle of his chest)
//   pt_puffa/b   a stuffed sleeve piece, along +y 0..1; pt_cuff: the rolled cuff, the same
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
  // a solid plate: an outline (r out from c at the angle a) with bevelled edges, lying across the axis `ax`
  const plate = (g, c, ax, R, th, m, n, bev) => {
    const A = nrm(ax), X = nrm(cross(Math.abs(A[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], A)), Y = cross(A, X), b = bev || 0.006, S = [[0.0, th], [1, th, b], [1, th - b, 0], [1, b - th, 0], [1, -th, b], [0.0, -th]];
    skin(g, { nu: n, nv: 5, wrap: true, solid: true, at: (u, v, o) => { const q = clamp(v, 0, 1) * 5, i = Math.min(4, Math.floor(q)), w = q - i, a = u * 2 * PI, r = R(a), e = S[i], f = S[i + 1], ra = e[0] ? r - (e[2] || 0) : 0.002, rb = f[0] ? r - (f[2] || 0) : 0.002, rr = ra + (rb - ra) * w, h = e[1] + (f[1] - e[1]) * w, x = Math.cos(a) * rr, y = Math.sin(a) * rr; return put(o, c[0] + X[0] * x + Y[0] * y + A[0] * h, c[1] + X[1] * x + Y[1] * y + A[1] * h, c[2] + X[2] * x + Y[2] * y + A[2] * h); }, mat: typeof m === 'function' ? m : () => m }, c, 0.31, 0.5);
  };
  const gear = (g, c, ax, R, n, th, m) => plate(g, c, ax, a => R * (1 + 0.075 * clamp(Math.sin(a * n) * 3, -1, 1)), th, m, n * 6, th * 0.25), wheel = (g, c, ax, R, th, m, bev) => plate(g, c, ax, () => R, th, m, 22, bev);
  // a wheel that looks like it turns: rim, sunk face, hub, bolts
  const joint = (g, c, ax, R, th, teeth) => {
    const A = nrm(ax), I = MAT.spiderIron, at = k => [c[0] + A[0] * k, c[1] + A[1] * k, c[2] + A[2] * k], X = nrm(cross(Math.abs(A[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], A)), Y = cross(A, X);
    gear(g, c, ax, R, teeth, th * 0.55, MAT.steel);
    for (const s of [-1, 1]) {
      wheel(g, at(s * th * 0.7), ax, R * 0.86, th * 0.3, I, 0.008); g.tube(line(24, t => { const a = t * 2 * PI, p = at(s * th * 1.02); return p.map((q, j) => q + (X[j] * Math.cos(a) + Y[j] * Math.sin(a)) * R * 0.74); }), R * 0.075, I, true, 6);
      wheel(g, at(s * th * 1.12), ax, R * 0.42, th * 0.24, MAT.steel, 0.008); wheel(g, at(s * th * 1.4), ax, R * 0.19, th * 0.14, MAT.copper, 0.006);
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

  const parts = {
    // hip to knee: a pair of side plates with the ram between them, an armoured back, wire wound round and round it
    pt_femur: () => {
      const g = Tailor.make(), I = MAT.spiderIron, S = MAT.steel;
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
      const g = Tailor.make(), I = MAT.spiderIron, S = MAT.steel;
      joint(g, [0, 0, 0], [0, 0, 1], 0.165, 0.09, 10);
      for (const z of [-0.07, 0.07]) slab(g, t => [0.02 + 0.035 * Math.sin(t * PI), 0.04 + t * 0.66, z], t => 0.078 - 0.018 * t, () => 0.014, () => [1, 0, 0], I, 8);
      g.tube([[-0.03, 0.1, 0], [-0.02, 0.42, 0]], 0.036, S, false, 10); g.tube([[-0.02, 0.4, 0], [0.005, 0.7, 0]], 0.017, MAT.chrome, false, 8);
      { const at = (u, v, o) => { const q = (u - 0.5) * 2; return put(o, 0.115 + 0.035 * (1 - q * q) + 0.03 * Math.sin(v * PI), 0.1 + v * 0.5 + (1 - q * q) * (v - 0.5) * 0.06, q * (0.095 - 0.02 * v)); }; skin(g, { nu: 9, nv: 7, thick: 0.013, at, mat: () => I }, [0, 0.35, 0], 0.4, 0.5); for (const v of [0.12, 0.88]) for (const u of [0.16, 0.84]) g.disc(at(u, v, [0, 0, 0]), [1, 0, (u - 0.5) * 1.6], 0.012, 0.007, S); }
      joint(g, [0.022, 0.72, 0], [0, 0, 1], 0.1, 0.075, 8);
      // the blade: broad where it leaves the ankle, bowed out, running down to a needle; a ground edge along each side
      const cx = t => 0.03 + 0.085 * Math.sin(Math.min(1, t * 1.25) * PI * 0.8) - 0.1 * t * t, W = t => (t < 0.2 ? 0.062 + 0.062 * smoothstep(0, 0.2, t) : 0.124 * Math.pow(1 - (t - 0.2) / 0.8, 0.82)) + 0.0015, H = t => 0.03 * Math.pow(1 - t, 0.7) + 0.0012;
      skin(g, { nu: 12, nv: 22, wrap: true, solid: true, at: (u, v, o) => { const t = clamp(v, 0, 1), a = u * 2 * PI, c = Math.cos(a), s = Math.sin(a), k = 1 / Math.pow(Math.pow(Math.abs(c), 1.25) + Math.pow(Math.abs(s), 1.25), 0.8); return put(o, cx(t) + c * k * W(t), 0.7 + t * 0.95, s * k * H(t)); }, mat: (u, v) => { const e = Math.min(u % 0.5, 0.5 - u % 0.5); return e < 0.05 && v > 0.12 ? MAT.chrome : v < 0.3 + 0.12 * hash(Math.floor(u * 12), 2) ? I : S; } }, [0.05, 1.1, 0], 0.2, 0.4);
      slab(g, t => [0.03 + 0.06 * t, 0.66 + t * 0.32, 0], t => 0.07 - 0.02 * t, t => 0.052 - 0.012 * t, () => [1, 0, 0], I, 6);
      for (const z of [-0.05, 0.05]) g.disc([0.075, 0.88, z * 0.86], [0, 0, Math.sign(z)], 0.02, 0.01, S);
      wires(g, 17, 5, (i, q) => { const a0 = q() * 6.28, tw = (q() < 0.5 ? -1 : 1) * (1.6 + q() * 2.4), s1 = 0.62 + q() * 0.3; return line(16, t => { const a = a0 + tw * t, r = 0.098 + 0.05 * Math.sin(t * PI) * (Math.cos(a) < 0 ? 1.3 : 0.25); return [Math.cos(a) * r + 0.015, -0.06 + (s1 + 0.06) * t, Math.sin(a) * r]; }); }, 0.0105);
      return g.mesh();
    },
    // the chassis: an engine block on its side, six sockets for the legs, and in front of it, open, the old ribs
    pt_core: () => {
      const g = Tailor.make(), I = MAT.spiderIron, S = MAT.steel, D = MAT.rubber;
      g.add(SDF.mesh([
        { t: 'box', c: [0, -0.02, 0.14], h: [0.2, 0.15, 0.46], rr: 0.05, m: I }, { t: 'cyl', c: [0, 0.06, 0.62], r: 0.235, h: 0.17, rr: 0.03, rot: [0, PI / 2, 0], m: I, k: 0.03 }, { t: 'cyl', c: [0, 0.06, 0.82], r: 0.17, h: 0.08, rr: 0.02, rot: [0, PI / 2, 0], m: S, k: 0.02 }, { t: 'cyl', c: [0, 0.06, 0.93], r: 0.11, h: 0.05, rr: 0.01, rot: [0, PI / 2, 0], m: MAT.burnt, k: 0.01 }, { t: 'cyl', c: [0, 0.06, 1.0], r: 0.08, h: 0.06, rot: [0, PI / 2, 0], op: 's', k: 0.005, sm: D },
        { t: 'tor', c: [0, 0.06, 0.5], R: 0.235, r: 0.022, rot: [0, PI / 2, 0], m: S, k: 0.006 }, { t: 'tor', c: [0, 0.06, 0.72], R: 0.235, r: 0.022, rot: [0, PI / 2, 0], m: S, k: 0.006 },
        ...[-0.35, 0.15, 0.75].map((z, i) => ({ t: 'box', c: [0, [0.03, 0, -0.03][i], z], h: [[0.42, 0.5, 0.46][i], 0.055, 0.07], rr: 0.02, m: I, k: 0.03 })),
        { t: 'cap', a: [0, 0.02, -0.1], b: [0, 0.02, -0.34], r: 0.15, r2: 0.13, m: S, k: 0.05 }, { t: 'box', c: [0, -0.18, 0.1], h: [0.13, 0.07, 0.3], rr: 0.03, m: S, k: 0.03 },
        ...[-1, 1].flatMap(s => [{ t: 'cap', a: [s * 0.15, 0.25, 0.28], b: [s * 0.15, 0.25, 0.62], r: 0.07, m: MAT.burnt, k: 0.01 }, { t: 'tor', c: [s * 0.15, 0.25, 0.36], R: 0.07, r: 0.011, rot: [0, PI / 2, 0], m: S, k: 0.004 }, { t: 'tor', c: [s * 0.15, 0.25, 0.54], R: 0.07, r: 0.011, rot: [0, PI / 2, 0], m: S, k: 0.004 }, { t: 'cap', a: [s * 0.2, 0.05, 0.86], b: [s * 0.26, 0.3, 1.0], r: 0.032, m: S, k: 0.01 }])
      ], [-0.56, -0.3, -0.5], [0.56, 0.5, 1.06], 84));
      // sockets for the six legs
      for (const [x, y, z] of [[0.45, 0.05, -0.35], [0.55, 0, 0.15], [0.5, -0.05, 0.75]]) for (const s of [-1, 1]) wheel(g, [s * (x - 0.05), y, z], [1, 0, 0], 0.115, 0.05, I, 0.014);
      // everything is tied to everything with wire
      wires(g, 33, 26, (i, q) => {
        const s = i % 2 ? 1 : -1, A = [[s * 0.1, 0.12, -0.36], [s * 0.14, 0.18, 0.3], [s * 0.05, 0.14, -0.2], [s * 0.18, -0.1, 0.4], [s * 0.05, -0.12, -0.3]][i % 5], C = [[s * 0.42, 0.06, -0.33], [s * 0.5, 0.02, 0.15], [s * 0.45, -0.02, 0.74], [s * 0.3, -0.12, -0.2], [s * 0.24, 0.08, 0.72]][(i * 3 + 1) % 5], h = (q() - 0.35) * 0.3, d = -0.05 - q() * 0.22;
        return line(14, t => { const u = 1 - t, b = Math.sin(t * PI); return [A[0] * u + C[0] * t + s * b * 0.06 * q(), A[1] * u + C[1] * t + b * (h > 0 ? h * 0.6 : d), A[2] * u + C[2] * t + b * (q() - 0.5) * 0.012 - b * 0.03]; });
      }, 0.0125);
      return g.mesh();
    },
    // hips, ribs, waist: y 0..1
    pt_trunk: () => {
      const g = Tailor.make(), S = MAT.steel, B = MAT.oldBone, D = MAT.rubber, I = MAT.spiderIron, tor = (c, ax, R, r, m, n) => { const A = nrm(ax), X = nrm(cross(Math.abs(A[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], A)), Y = cross(A, X); g.tube(line(n || 22, t => { const a = t * 2 * PI; return c.map((q, j) => q + (X[j] * Math.cos(a) + Y[j] * Math.sin(a)) * R); }), r, m, true, 8); };
      // the dark middle of him: a column of pump and pipe, plates of vertebrae up the back
      g.add(SDF.mesh([
        { t: 'cap', a: [0, 0.02, 0.02], b: [0, 0.74, 0.03], r: 0.12, m: D, n: [0.012, 22] }, { t: 'ell', c: [0, 0.03, 0], r: [0.25, 0.13, 0.17], m: S, k: 0.05, n: [0.01, 16] }, { t: 'box', c: [0, -0.06, -0.13], h: [0.12, 0.07, 0.05], rr: 0.02, m: I, k: 0.01 }, { t: 'box', c: [0, -0.06, -0.185], h: [0.08, 0.012, 0.01], rr: 0.004, m: MAT.copper, k: 0.004 },
        { t: 'cyl', c: [0.055, 0.42, -0.1], r: 0.026, h: 0.2, m: S, k: 0.01 }, { t: 'cyl', c: [-0.05, 0.4, -0.1], r: 0.02, h: 0.22, m: D, k: 0.01 }, { t: 'box', c: [0, 0.76, 0], h: [0.2, 0.03, 0.13], rr: 0.02, m: S, k: 0.03 },
        ...[0.12, 0.24, 0.36, 0.48, 0.6].flatMap(y => [{ t: 'box', c: [0, y, 0.15], h: [0.05, 0.035, 0.05], rr: 0.015, m: B, k: 0.01 }, { t: 'cap', a: [0, y, 0.18], b: [0, y - 0.05, 0.25], r: 0.02, r2: 0.008, m: B, k: 0.012 }])
      ], [-0.27, -0.15, -0.21], [0.27, 0.82, 0.27], 76));
      // four a side, thick as an arm at the flank and coming down to a blunt point beside the middle
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
        const y0 = 0.36 + i * 0.112, k = [0.86, 1, 1.02, 0.92][i], br = hash(i, s + 3) * 0.02;
        slab(g, t => { const a = 0.35 + t * 2.42; return [s * (Math.sin(a) * 0.29 * k + 0.012), y0 + 0.05 * Math.sin(t * PI * 0.9) - 0.115 * smoothstep(0.45, 1, t) + br, 0.02 + Math.cos(a) * 0.235 * k]; }, t => 0.024 + 0.05 * Math.pow(Math.sin(clamp(t * 1.02, 0, 1) * PI), 0.75) + 0.008 * t, t => 0.018 + 0.022 * Math.sin(clamp(t, 0, 1) * PI), t => [s * 0.25, 1, -0.45 * t], B, 20, 12);
      }
      // rusted plates under the arms, like the last of some other machine's shoulders
      for (const s of [-1, 1]) { const at = (u, v, o) => put(o, s * (0.13 + 0.17 * u - 0.04 * v), 0.84 - 0.2 * v - 0.07 * u * u, -0.15 + 0.17 * u * u + 0.03 * v); skin(g, { nu: 8, nv: 6, thick: 0.014, at, mat: () => I }, [0, 0.75, 0.1], 0.5, 0.5); for (const u of [0.15, 0.8]) g.disc(at(u, 0.2, [0, 0, 0]), [s * u, 0.2, -1], 0.013, 0.008, S); }
      // where the big arms hang from: two rings with a dark socket in each
      for (const s of [-1, 1]) { const c = [s * 0.155, 0.12, -0.17], ax = [s * 0.2, -0.75, -0.62]; tor(c, ax, 0.092, 0.026, S); tor([c[0] + s * 0.004, c[1] - 0.026, c[2] - 0.022], ax, 0.084, 0.016, I); wheel(g, c, ax, 0.075, 0.02, D, 0.004); }
      // the waist: black bellows
      skin(g, { nu: 22, nv: 40, wrap: true, solid: true, at: (u, v, o) => { const a = u * 2 * PI, r = (0.135 - 0.03 * Math.sin(v * PI)) * (1 + 0.1 * Math.pow(Math.abs(Math.sin(v * PI * 5)), 0.6)); return put(o, Math.sin(a) * r, 0.74 + v * 0.34, -Math.cos(a) * r * 0.86 + 0.01); }, mat: () => D }, [0, 0.9, 0]);
      // great loops of cable down either side of him
      for (const s of [-1, 1]) for (const [w, z, r, m, d] of [[0.43, -0.03, 0.03, D, 0], [0.4, 0.09, 0.026, S, 0.03], [0.46, 0.05, 0.015, MAT.lining, 0.05], [0.37, -0.11, 0.013, MAT.lining, 0.02]]) g.tube(line(22, t => { const b = Math.pow(Math.sin(t * PI), 0.8); return [s * (0.13 + (w - 0.13) * b + 0.07 * t), 0.86 - t * 0.86 - d * b, z + 0.03 * Math.sin(t * 7 + d * 60)]; }), t => r * (1 + (m === D ? 0.07 * Math.sin(t * 190) : 0)), m, false, 8);
      wires(g, 71, 12, (i, q) => { const s = i % 2 ? 1 : -1, x0 = q() * 0.12, x1 = 0.1 + q() * 0.24; return line(12, t => [s * (x0 + (x1 - x0) * t + 0.05 * Math.sin(t * PI)), 0.95 - t * (0.5 + 0.4 * (i % 3) / 2), -0.12 - 0.04 * Math.sin(t * PI) + 0.12 * t]); }, 0.0105);
      return g.mesh();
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
    // his coat and everything about his neck
    pt_coat: () => {
      const g = Tailor.make(), BL = MAT.jesterBlue, GO = MAT.copper, RD = MAT.oldRed, RG = MAT.oldRag, K = [[0.205, 0.105, 0.1], [0.185, 0.2, 0.12], [0.13, 0.3, 0.14], [0.03, 0.3, 0.165], [-0.06, 0.262, 0.182], [-0.15, 0.225, 0.172], [-0.24, 0.182, 0.148], [-0.32, 0.158, 0.13], [-0.38, 0.17, 0.142], [-0.44, 0.198, 0.168]];
      const body = (a, v, d) => { const [y, rx, rz] = cr(K, v), f = 0.006 * Math.sin(a * 9 + v * 9) * smoothstep(0.55, 1, v), q = d || 0, br = 0.02 * Math.exp(-(((v - 0.4) / 0.16) ** 2)) * Math.max(0, Math.cos(a)); return [Math.sin(a) * (rx + q + f), y, -Math.cos(a) * (rz + q + f + br)]; };
      const hem = a => { const q = Math.abs(((a / PI * 4) % 1 + 1) % 1 - 0.5) * 2; return 0.02 + 0.075 * (1 - q); };
      skin(g, { nu: 64, nv: 26, wrap: true, thick: 0.012, at: (u, v, o) => { const a = u * 2 * PI, p = body(a, v); if (v > 0.86) p[1] -= hem(a) * (v - 0.86) / 0.14; return put(o, p[0], p[1], p[2]); }, mat: (u, v) => v > 0.93 && hash(Math.floor(u * 64), 9) < 0.18 ? -1 : BL }, [0, -0.1, 0]);
      g.tube(line(128, t => { const a = t * 2 * PI, p = body(a, 0.985, 0.004); p[1] -= hem(a) * 0.9; return p; }), 0.0062, GO, true, 5);
      // the yoke, scalloped, edged in gold
      const yk = a => 0.4 + 0.075 * Math.abs(Math.cos(a * 3)) - 0.03 * Math.abs(Math.sin(a * 6));
      skin(g, { nu: 96, nv: 10, wrap: true, thick: 0.01, at: (u, v, o) => { const a = u * 2 * PI, p = body(a, 0.03 + v * (yk(a) - 0.03), 0.011); return put(o, p[0], p[1], p[2]); }, mat: () => BL }, [0, 0, 0]);
      g.tube(line(192, t => { const a = t * 2 * PI; return body(a, yk(a), 0.016); }), 0.0072, GO, true, 6);
      // the front: a lapped edge down it, gold, and buttons
      for (const [a, w] of [[0.1, 0.006], [-0.42, 0.004], [0.62, 0.004]]) g.tube(line(24, t => body(a * (1 - 0.35 * t), 0.34 + t * 0.5, 0.006)), w, GO, false, 5);
      for (let i = 0; i < 6; i++) { const p = body(-0.13, 0.5 + i * 0.075, 0.004), n = nrm([p[0], 0, p[2] * 1.6]); g.disc(p, n, 0.0165, 0.009, GO); g.disc(p.map((q, j) => q + n[j] * 0.009), n, 0.009, 0.003, MAT.copper); }
      // gold chain slung under his chest
      g.tube(line(30, t => { const a = -0.9 + t * 1.8, p = body(a * 0.62, 0.56 + 0.09 * Math.sin(t * PI), 0.022); return p; }), t => 0.0062 + 0.0028 * Math.sin(t * 190), GO, false, 5);
      // shoulders: a strap of old leather and a tarnished plate
      for (const s of [-1, 1]) {
        for (const [x, r, w, m] of [[0.262, 0.118, 0.026, RG], [0.302, 0.108, 0.022, BL], [0.334, 0.092, 0.024, RG]]) g.tube(line(26, t => { const a = t * 2 * PI; return [s * (x + 0.006 * Math.sin(a * 5)), 0.12 + Math.cos(a) * r * 0.86, Math.sin(a) * r]; }), t => w * (1 + 0.12 * Math.sin(t * 40 + x * 70)), m, true, 8);
        skin(g, { nu: 8, nv: 5, thick: 0.01, at: (u, v, o) => put(o, s * (0.19 + v * 0.15), 0.232 - 0.05 * v * v, -0.05 + (u - 0.5) * 0.11), mat: () => GO }, [s * 0.2, 0, 0], 0.5, 0.5);
      }
      // inside collar: two turns of brown leather, creased; then the great red one, turned out, edged in gold
      for (const [r0, r1, y0, y1, op, m, ph] of [[0.088, 0.118, 0.15, 0.4, 0.1, RG, 0], [0.105, 0.17, 0.14, 0.335, 0.34, RG, 2]]) skin(g, { nu: 44, nv: 10, thick: 0.014, at: (u, v, o) => { const a = PI + (u - 0.5) * 2 * (PI - op), f = 0.009 * Math.sin(a * 6 + v * 7 + ph) * v, r = r0 + (r1 - r0) * v * v + f; return put(o, Math.sin(a) * r * 1.05, y0 + (y1 - y0) * v + 0.014 * Math.sin(a * 3 + ph) * v, -Math.cos(a) * r); }, mat: () => m }, [0, 0.25, 0], 0.5, 0.6);
      const col = (u, v, o) => { const q = (u - 0.5) * 2, a = PI + q * (PI - 0.42 + 0.12 * v), e = Math.pow(Math.abs(q), 5), r = 0.118 + 0.05 * v + 0.15 * v * v * (0.7 + 0.5 * Math.abs(q)) + e * v * 0.055 + 0.006 * Math.sin(a * 7 + v * 3) * v; return put(o, Math.sin(a) * r * 1.12, 0.13 + 0.3 * v - 0.095 * v * v * (1 + 1.3 * e) - 0.03 * e, -Math.cos(a) * r - e * v * 0.03); };
      skin(g, { nu: 56, nv: 14, thick: 0.014, at: col, mat: () => RD }, [0, 0.4, 0], 0.5, 0.6);
      g.tube([...line(12, t => col(0, t, [0, 0, 0])), ...line(80, t => col(t, 1, [0, 0, 0])).slice(1), ...line(12, t => col(1, 1 - t, [0, 0, 0])).slice(1)], 0.0088, GO, false, 6);
      // the cravat: a knot, two striped ends, twisted
      g.add(SDF.mesh([{ t: 'ell', c: [0, 0.12, -0.178], r: [0.052, 0.04, 0.034], m: RD, n: [0.008, 26] }, { t: 'cap', a: [-0.05, 0.135, -0.172], b: [0.05, 0.11, -0.176], r: 0.027, m: RD, k: 0.02 }], [-0.1, 0.06, -0.24], [0.1, 0.18, -0.12], 28));
      for (const [x1, y1, tw, w] of [[-0.075, -0.24, 0.5, 0.05], [0.055, -0.17, -0.7, 0.045]]) skin(g, { nu: 7, nv: 14, thick: 0.008, at: (u, v, o) => { const c = [x1 * v, 0.1 + (y1 - 0.1) * v, -0.2 - 0.04 * Math.sin(v * PI * 0.7) - 0.012 * v], a = tw * v + 0.14 * Math.sin(v * 9), q = (u - 0.5) * 2 * w * (0.5 + 0.62 * v); return put(o, c[0] + Math.cos(a) * q, c[1] + (v > 0.95 ? -0.022 * Math.abs(Math.sin(u * 14)) : 0), c[2] + Math.sin(a) * q * 0.8 + 0.006 * Math.sin(u * 12 + v * 6)); }, mat: (u, v) => Math.floor(u * 7) % 3 === 1 ? MAT.canvas : Math.floor(u * 7) % 3 === 2 ? MAT.lining : RD }, [x1 / 2, 0, 0], 0.5, 0.5);
      // scraps of wire at the waist, where the coat ends and the machine begins
      wires(g, 51, 9, (i, q) => { const a = q() * 6.28, b = a + (q() - 0.5) * 2; return line(10, t => [Math.sin(a + (b - a) * t) * (0.135 + 0.05 * Math.sin(t * PI)), -0.3 - t * 0.3, -Math.cos(a + (b - a) * t) * (0.12 + 0.05 * Math.sin(t * PI))]); }, 0.01);
      return g.mesh();
    },
    pt_puffa: () => PUFF(MAT.jesterBlue, 3), pt_puffb: () => PUFF(MAT.oldRag, 8),
    // the cuff: thick brown cloth rolled back over itself three times, its edge gone to threads
    pt_cuff: () => {
      const g = Tailor.make(), R = MAT.oldRag, q = makeRng(12);
      for (const [y, r, w, ph] of [[0.16, 0.098, 0.042, 0], [0.42, 0.122, 0.05, 2], [0.7, 0.132, 0.052, 4]]) skin(g, { nu: 34, nv: 10, wrap: true, solid: true, at: (u, v, o) => { const a = u * 2 * PI, b = v * 2 * PI, f = 1 + 0.13 * Math.sin(a * 7 + ph + Math.sin(b) * 1.4) + 0.06 * Math.sin(a * 13 + ph), rr = r + Math.cos(b) * w * f; return put(o, Math.cos(a) * rr, y + 0.02 * Math.sin(a * 2 + ph) + Math.sin(b) * 0.165 * f, Math.sin(a) * rr); }, mat: () => R }, [0, y, 0], 0.3, 0.02);
      const J = Array.from({ length: 40 }, () => q()); skin(g, { nu: 40, nv: 6, wrap: true, thick: 0.008, at: (u, v, o) => { const a = u * 2 * PI, r = 0.108 - 0.014 * v + 0.012 * Math.sin(a * 8 + v * 4); return put(o, Math.cos(a) * r, 0.78 + v * (0.22 + 0.3 * J[Math.floor(((u % 1) + 1) % 1 * 39.9)]), Math.sin(a) * r); }, mat: (u, v) => v > 0.6 && J[Math.floor(u * 40) % 40] < 0.3 ? -1 : R }, [0, 0.9, 0]);
      for (let i = 0; i < 22; i++) { const a = q() * 6.28, l = 0.2 + q() * 0.5; g.tube([[Math.cos(a) * 0.1, 0.95, Math.sin(a) * 0.1], [Math.cos(a + 0.1) * 0.108, 1.1, Math.sin(a + 0.1) * 0.108], [Math.cos(a + 0.2) * 0.1, 1.1 + l, Math.sin(a + 0.2) * 0.1]], 0.0028, R, false, 3); }
      return g.mesh();
    },
    // elbow to wrist: two black iron bones, tendons of wire strung between collars, one old bone strapped to them
    pt_fore: () => {
      const g = Tailor.make(), S = MAT.steel, D = MAT.rubber;
      for (const s of [-1, 1]) g.tube(line(10, t => [s * (0.034 - 0.018 * Math.sin(t * PI)), t, 0.012 * Math.sin(t * PI)]), t => 0.015 + 0.007 * (Math.abs(t - 0.5) * 2) ** 3, S, false, 7);
      for (const [y, r] of [[0.03, 0.06], [0.34, 0.044], [0.66, 0.042], [0.95, 0.052]]) { g.tube(line(18, t => [Math.cos(t * 2 * PI) * r, y, Math.sin(t * 2 * PI) * r]), 0.0085, y > 0.9 || y < 0.1 ? MAT.copper : S, true, 5); wheel(g, [0, y, 0], [0, 1, 0], r * 0.92, 0.012, S, 0.004); }
      const q = makeRng(5); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, b = a + (q() - 0.5) * 0.9; g.tube(line(8, t => { const c = a + (b - a) * t, r = 0.05 - 0.012 * Math.sin(t * PI); return [Math.cos(c) * r, 0.03 + t * 0.92, Math.sin(c) * r]; }), 0.0052, i % 4 === 1 ? MAT.lining : D, false, 4); }
      g.tube(line(12, t => [0.052 - 0.01 * Math.sin(t * PI), 0.12 + t * 0.72, -0.034]), t => 0.014 + 0.013 * (Math.abs(t - 0.5) * 2) ** 4, MAT.oldBone, false, 8);
      return g.mesh();
    },
    // the neck: rings of leather over a cable core
    pt_neck: () => {
      const g = Tailor.make(); skin(g, { nu: 18, nv: 60, wrap: true, solid: true, at: (u, v, o) => { const a = u * 2 * PI, r = (0.078 - 0.012 * Math.sin(v * PI)) * (1 + 0.1 * Math.pow(Math.abs(Math.sin(v * PI * 11)), 0.6)) + 0.002 * Math.sin(a * 5 + v * 30); return put(o, Math.cos(a) * r, v, Math.sin(a) * r); }, mat: () => MAT.oldRag }, [0, 0.5, 0]);
      wires(g, 61, 6, (i, q) => { const a = i * 1.05, tw = (q() - 0.5) * 2.6; return line(14, t => [Math.cos(a + tw * t) * (0.088 + 0.02 * Math.sin(t * PI) * q()), t, Math.sin(a + tw * t) * 0.09]); }, 0.0095); return g.mesh();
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
  const PUFF = (m, ph) => {
    const g = Tailor.make(); skin(g, { nu: 30, nv: 16, wrap: true, solid: true, at: (u, v, o) => { const a = u * 2 * PI, r = 0.052 + 0.056 * Math.pow(Math.sin(clamp(v * 0.94 + 0.04, 0, 1) * PI), 0.62) + 0.006 * Math.sin(a * 8 + ph + v * 2) * Math.sin(v * PI); return put(o, Math.cos(a) * r, v * 1.04 - 0.02 + 0.03 * Math.sin(a + ph) * v, Math.sin(a) * r); }, mat: () => m }, [0, 0.5, 0]);
    g.tube(line(22, t => [Math.cos(t * 2 * PI) * 0.07, 0.99, Math.sin(t * 2 * PI) * 0.07]), 0.012, MAT.oldRag, true, 6); return g.mesh();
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
  SH: [0.41, 2.52, -0.45],   // his shoulders
  put(name, mat, o, X, Y, Z, sx, sy, sz) { const it = Sculpt.ready(name) ? RenderQueue.push(name, mat) : null; if (it) basisMatrix(it.model, o, X, Y, Z, sx, sy, sz); return it; },
  // a piece from a to b along its +y (len: its own length), its x toward `out`
  seg(name, mat, a, b, len, w, out) {
    const X = this.X, Y = this.Y, Z = this.Z; V3.sub(Y, b, a); const l = V3.len(Y) || 1e-4; V3.scale(Y, Y, 1 / l); const d = V3.dot(out, Y); V3.addScaled(X, out, Y, -d);
    if (V3.len(X) < 1e-3) V3.set(X, Y[1], -Y[0], 0.01); V3.normalize(X, X); V3.cross(Z, X, Y); return this.put(name, mat, a, X, Y, Z, w, l / len, w);
  },
  tint(it, r, g, b) { if (it) { it.tint[0] = r; it.tint[1] = g === undefined ? r : g; it.tint[2] = b === undefined ? r : b; } return it; },
  // chassis, trunk, lamp, coat
  body(M) {
    const R = RenderQueue, yaw = M.yaw, lean = M.lean, J = M.spineJerk || 0, P = this.P, C = this.C, X = this.X, Y = this.Y, Z = this.Z; let it;
    it = R.push('pt_core', MAT.spiderIron); if (it) { M4.compose(it.model, M.pos[0], M.pos[1] + 1.35 + M.bodyBob - M.drop, M.pos[2], yaw, lean * 0.32 + J * 0.1, J * 0.08, 1, 1, 1); this.m.set(it.model); }
    const rs = M.rise(); M.low(P, 0, 1.4, -0.36); M.bodyPoint(M.chest, 0, 2.36 + rs, -0.46); const cy = yaw + Math.sin(M.breathe * 1.1) * 0.05, cp = lean * 0.6 - 0.06, br = 1 + 0.012 * Math.sin(M.breathe * 1.7);
    it = R.push('pt_coat', MAT.jesterBlue); if (it) { M4.compose(it.model, M.chest[0], M.chest[1], M.chest[2], cy, cp, Math.sin(M.headTilt) * 0.08 + J * 0.05, 1.27 * br, 1.27, 1.27 * br); this.n.set(it.model); }
    // the trunk goes from his hips to the inside of the coat, however far apart the two are
    V3.set(_mh.local, 0, -0.35, 0.0); M4.transformPoint(C, this.n, _mh.local); V3.sub(Y, C, P); const L = V3.len(Y) || 0.01; V3.scale(Y, Y, 1 / L); V3.set(Z, Math.sin(yaw), 0, Math.cos(yaw)); V3.addScaled(Z, Z, Y, -V3.dot(Z, Y)); V3.normalize(Z, Z); V3.cross(X, Y, Z);
    const sy = clamp(L / 1.0, 0.42, 1.25), w = 1.08; this.sy = sy; const tr = this.put('pt_trunk', MAT.spiderIron, P, X, Y, Z, w, sy, w); if (tr) this.tr = tr.model;
    const la = this.lamp; V3.addScaled(la, P, Y, 0.8 * sy); V3.addScaled(la, la, Z, -0.235 * w); this.put('pt_lamp', MAT.rubber, la, X, Y, Z, 1.12, 1.12, 1.12);
    // it stares: warm white, dipping when he strains, shivering while he talks
    const T = Game.time, talk = Dialogue.current && Dialogue.current.speaker === 'SPOOLWRIGHT' ? 0.35 * Math.max(0, Math.sin(T * 31) * Math.sin(T * 13.7)) : 0, g = (1.35 + 0.1 * Math.sin(M.breathe * 3)) * (1 - talk) * (Math.sin(T * 0.7) * Math.sin(T * 5.3) > 0.93 ? 0.45 : 1);
    V3.addScaled(this.a, la, Z, -0.016); it = this.put('sphere', MAT.screen, this.a, X, Y, Z, 0.094, 0.094, 0.022); if (it) { it.castShadow = false; this.tint(it, 1, 0.92, 0.6); it.emis[0] = g; it.emis[1] = g * 0.86; it.emis[2] = g * 0.42; }
    this.glow = g; return it;
  },
  // Lovey's right arm and Hugsley's left, torn off at the shoulder and hung on him: nothing in them. They swing late,
  // give at the elbow, and drag their fingers when he goes low. k: which; S: where from (world); s: how big
  A: [0, 1].map(i => ({ m: i ? -1 : 1, rig: Bones.make([[-1, 0, 0, 0], [-1, 0, -0.82, -0.015], [-1, 0, -0.82, -0.015], [-1, 0, -1.66, -0.035], ...[0, 1, 2, 3].map(j => [3, 0, -1.93, -0.115 + j * 0.05]), ...[0, 1, 2, 3].map(j => [4 + j, (i ? 0.014 : -0.014), -2.02, -0.12 + j * 0.052]), [3, (i ? 0.01 : -0.01), -1.79, -0.14]]), x: Spring.make(), z: Spring.make(), h: Spring.make(), last: V3.create(), v: V3.create(), T: -9, M: M4.create() })),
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
  fur(k, fade) {
    const q = this.A[k], r = q.rig, lv = k === 0, t = lv ? LOVEY_TINT : Bigs.HG, x0 = lv ? '' : '_l', A = Bones.draw('lv_arm' + x0, lv ? MAT.furMagenta : MAT.clothTeal, r, q.M, t), H = Bones.draw('lv_hand' + x0, lv ? MAT.paint : MAT.furLight, r, q.M, lv ? Bigs.HL : Bigs.HH);
    if (fade) for (const it of [A, H]) if (it) for (let i = 0; i < 3; i++) it.tint[i] *= fade[i];
  },
  // one of them on the ground, from its shoulder at a to its fingers at b
  lay(k, a, b, fade) {
    const q = this.A[k], m = q.m, r = q.rig, X = this.X, Y = this.Y, Z = this.Z, E = this.R4, I = this.R0; V3.sub(Y, a, b); const L = V3.len(Y) || 1; V3.scale(Y, Y, 1 / L); V3.set(X, 0, m, 0); V3.addScaled(X, X, Y, -V3.dot(X, Y)); V3.normalize(X, X); V3.cross(Z, X, Y); const s = L / 1.95; basisMatrix(q.M, a, X, Y, Z, s, s, s);
    R3.euler(I, 0, 0, 0); Bones.put(r, 0, I, 0, 0, 0, 1.12, 1, 1.12); R3.euler(E, 0, 0.2, 0); Bones.from(r, 1, E); R3.euler(E, 0, 0.42, 0); Bones.from(r, 2, E); R3.euler(E, 0, -0.3, -m * 0.3); Bones.from(r, 3, E); for (let i = 0; i < 4; i++) { R3.euler(E, 0, 0, -m * (0.5 + 0.08 * i)); Bones.from(r, 4 + i, E); R3.euler(E, 0, 0, -m * 0.6); Bones.from(r, 8 + i, E); } R3.euler(E, m * 0.3, 0, 0); Bones.from(r, 12, E); this.fur(k, fade);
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
V3.set(_mh.local, 0.52, 0.1, -0.2); M4.transformPoint(this.C, this.tr, _mh.local); V3.copy(this.P, this.C); this.thin(this.P, M.yaw, 1.0, f0, 0.95, 0.72, 0.8);
  },
  // a sleeve: blue, then brown, stuffed and tied off, then a great roll of a cuff; and the machine arm out of the end of it
  sleeve(B, H, side) {
    const a = this.a, b = this.b, o = V3.set(this.c, side, 0.2, 0), p = (n, mat, t0, t1, w) => { V3.lerp(a, B, H, t0); V3.lerp(b, B, H, t1); return this.seg(n, mat, a, b, 1, w, o); };
    p('pt_puffa', MAT.jesterBlue, -0.03, 0.27, 1.5); p('pt_puffb', MAT.oldRag, 0.22, 0.4, 1.36); p('pt_puffb', MAT.oldRag, 0.36, 0.54, 1.3); p('pt_cuff', MAT.oldRag, 0.46, 0.96, 1.36);
  },
  fore(H, X) { V3.set(this.c, 0, 1, 0.1); return this.seg('pt_fore', MAT.steel, H, X, 1, 1.15, this.c); },
  neck(B, H) { V3.set(this.c, Math.cos(1.2), 0, 0.5); return this.seg('pt_neck', MAT.oldRag, B, H, 1, 1.2, this.c); },
  // a leg: x of both pieces points up and away from him
  leg(hip, knee, foot, side, yaw) {
    const o = this.c; V3.set(o, side * Math.cos(yaw) * 0.8, 0.6, -side * Math.sin(yaw) * 0.8); this.seg('pt_femur', MAT.spiderIron, hip, knee, 1.35, 1.14, o); V3.set(o, side * Math.cos(yaw), 0.25, -side * Math.sin(yaw)); this.seg('pt_shin', MAT.spiderIron, knee, foot, 1.65, 1.2, o);
  },
  // a tail of his cap along the eight points of its chain
  tails: [0, 1, 2].map(() => Bones.make(Array.from({ length: 7 }, (_, i) => [i - 1, 0, -i / 7, 0]))), T0: [[0.5, 1.15, 2.5], [1.75, 1.6, 1.15], [1.0, 1.0, 1.0]], Q: R3.make(),
  tail(t, p, s, yaw) {
    const r = this.tails[t], u = V3.set(this.X, 0, -1, 0), v = V3.set(this.Y, 1, 0, 0), n = V3.set(this.e, Math.cos(yaw), 0.1, -Math.sin(yaw)), d = this.d, w = 0.92 * s;
    for (let i = 0; i < 7; i++) { V3.sub(d, p[i + 1], p[i]); const l = V3.len(d) || 0.01; R3.align(this.Q, u, v, d, n); V3.set(n, this.Q[0], this.Q[1], this.Q[2]); Bones.put(r, i, this.Q, p[i][0], p[i][1], p[i][2], w, l * 7, w); }
    if (!this.I[15]) this.I[15] = 1; M4.compose(this.I, 0, 0, 0, 0, 0, 0, 1, 1, 1); return Bones.draw('pt_tail', t === 2 ? MAT.oldRed : MAT.oldRag, r, this.I, this.T0[t]);
  }
};
