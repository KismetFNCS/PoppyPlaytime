// =====================================================================================
// POSIE: the porcelain doll, in her two official designs, and everything she does with herself
//   cloaked      a heavy, moth-eaten blue-grey cloak, floor long and open at the front, big stitched buttons down one
//                edge and slashed buttonholes down the other, pinned at the throat with a bent surgical clamp. Its hood
//                goes up and down: she pulls it herself, with both hands
//   uncloaked    blue pinstriped bodice, puff sleeves, a frilled collar, a striped pleated skirt in two tiers under
//                what is left of a blue overskirt, a sash, bandaged arms, black shoes (from the waking scene on)
// The right half of her face is broken in: dark red strands under floating pieces of porcelain, a hollow socket, a
// torn cheek with the teeth showing, the perforated plate of her talk-box at the temple (it spits an orange spark now
// and then). The other eye is a big blue glass one.
// Space: hers, y up, she faces -z, the broken side is +x. The head's own middle is the middle of its sculpt.
// Source: [ASSUMED] the player's own two pictures of her and their written description.
// =====================================================================================
(() => {
  const HR = [0.232, 0.232, 0.215], PI = Math.PI, RD = PI / 180;
  const nrm = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], mixv = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], dt3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  // a direction out of the middle of her head: az degrees round from straight ahead (+ to the broken side), lat up
  const D = (az, lat) => [Math.sin(az * RD) * Math.cos(lat * RD), Math.sin(lat * RD), -Math.cos(az * RD) * Math.cos(lat * RD)], onD = (d, f, out) => { const g = f === undefined ? 1 : f, p = [d[0] * HR[0] * g, d[1] * HR[1] * g, d[2] * HR[2] * g]; if (!out) return p; const n = nrm([d[0] / HR[0], d[1] / HR[1], d[2] / HR[2]]); return [p[0] + n[0] * out, p[1] + n[1] * out, p[2] + n[2] * out]; }, P = (az, lat, f, out) => onD(D(az, lat), f, out);
  const line = (n, f) => { const q = []; for (let i = 0; i <= n; i++) q.push(f(i / n)); return q; };
  const smooth3 = (K, t) => { const n = K.length - 1, q = clamp(t, 0, 1) * n, i = Math.min(n - 1, Math.floor(q)), w = q - i, a = K[Math.max(0, i - 1)], b = K[i], c = K[i + 1], d = K[Math.min(n, i + 2)]; return b.map((_, j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * w + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * w * w + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * w * w * w)); };
  // a flat drawing of the sphere round A: where a direction lands in it
  const about = A => { const X = nrm(cross([0, 1, 0], A)), Y = cross(A, X); return { A, X, Y, of: d => { const k = 1 + dt3(d, A); return [2 * dt3(d, X) / k, 2 * dt3(d, Y) / k]; }, back: q => { const r2 = (q[0] * q[0] + q[1] * q[1]) / 4, k = 1 / (1 + r2); return nrm([0, 1, 2].map(i => (A[i] * (1 - r2) + X[i] * q[0] + Y[i] * q[1]) * k)); } }; };
  // a sheet that always shows its outer side: `mid` is a point inside it
  const sheet = (g, o, mid, tu, tv) => {
    const u = tu || 0.5, v = tv || 0.5, a = o.at(u - 0.01, v, [0, 0, 0]), b = o.at(u + 0.01, v, [0, 0, 0]), c = o.at(u, v - 0.01, [0, 0, 0]), d = o.at(u, v + 0.01, [0, 0, 0]), n = cross([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [d[0] - c[0], d[1] - c[1], d[2] - c[2]]);
    o.flip = n[0] * (a[0] - mid[0]) + n[1] * (a[1] - mid[1]) + n[2] * (a[2] - mid[2]) < 0; g.sheet(o); return g;
  };
  const put = (o, p) => { o[0] = p[0]; o[1] = p[1]; o[2] = p[2]; return o; };
  // the half of her face that is broken in, and where everything on it sits
  const HOLE = [[3, -4], [6, 8], [1, 20], [5, 30], [-2, 42], [4, 56], [20, 74], [60, 78], [100, 62], [108, 30], [100, -2], [98, -30], [84, -50], [58, -68], [30, -68], [17, -60], [21, -51], [13, -42], [21, -34], [9, -26], [12, -16]];
  const SOCK = D(25.5, -13.7), EYED = D(-25.5, -13.7), MOUTH = D(0, -45), HA = about(D(48, 5)), HP = HOLE.map(q => HA.of(D(q[0], q[1]))), inHole = d => SDF.outline(HP, ...HA.of(d)) < 0, apart = (a, b) => Math.acos(clamp(dt3(a, b), -1, 1)) / RD;
  // a ring round a direction, `r` degrees out from it
  const ring = (d, r, f, out, n, a0, a1) => { const X = nrm(cross([0, 1, 0], d)), Y = cross(d, X); return line(n, t => { const a = (a0 || 0) + ((a1 === undefined ? 2 * PI : a1) - (a0 || 0)) * t, c = Math.cos(r * RD), s = Math.sin(r * RD); return onD(nrm([0, 1, 2].map(i => d[i] * c + (X[i] * Math.cos(a) + Y[i] * Math.sin(a)) * s)), f, out); }); };
  // a curved piece of porcelain, its corners given as directions; laid at f, `up` out from it, tipped a little
  const chip = (g, C, up, th, m, tip) => {
    const V = C.map(q => q.length === 2 ? D(q[0], q[1]) : q), c = nrm(V.reduce((a, q) => [a[0] + q[0], a[1] + q[1], a[2] + q[2]], [0, 0, 0])), X = nrm(cross([0, 1, 0], c)), Y = cross(c, X), T = tip || [0, 0], E = [];
    for (let i = 0; i < V.length; i++) for (let k = 0; k < 4; k++) E.push(mixv(V[i], V[(i + 1) % V.length], k / 4));
    const at = (d, l) => onD(d, 1, l + up + (dt3(d, X) * T[0] + dt3(d, Y) * T[1]) * 0.2), N = E.length, S = [[0.004, 0], [0.5, 0], [0.93, 0], [1, -0.0014], [1, -th]], nv = S.length - 1;
    sheet(g, { nu: N, nv, wrap: true, thick: 0.0012, at: (u, v, o) => { const iu = ((u * N) % N + N) % N, i = Math.floor(iu), q = v * nv, j = Math.min(nv - 1, Math.floor(q)), w = q - j; return put(o, at(nrm(mixv(c, mixv(E[i], E[(i + 1) % N], iu - i), S[j][0] + (S[j + 1][0] - S[j][0]) * w)), S[j][1] + (S[j + 1][1] - S[j][1]) * w)); }, mat: () => m }, [0, 0, 0], 0.5, 0.3);
    return (az, lat, l) => at(D(az, lat), l || 0);
  };

  // ---------------------------------------------------------------- her hair
  // one big soft mass of it, parted on the broken side and thrown over to the other. a goes along the parting from the
  // forehead to the nape, s from the root over the top and down; l is how far out in the mass (1 the outside of it)
  const HK = { r: [D(16, 38), D(28, 64), [0.16, 0.98, -0.02], [0.14, 0.85, 0.5], [0.16, 0.6, 0.8], [0.45, 0.45, 0.8]], m: [D(-20, 13), D(-38, 34), [-0.72, 0.7, -0.1], [-0.65, 0.55, 0.55], [-0.2, 0.4, 0.9], [0.45, 0.15, 0.9]], e: [D(-42.5, -21), D(-58, -14), [-1, -0.08, 0.05], [-0.72, -0.15, 0.7], [-0.2, -0.2, 0.97], [0.5, -0.25, 0.85]], q: [[0.1, 0.17], [0.4, 0.3], [0.62, 0.31], [0.58, 0.27], [0.42, 0.21], [0.24, 0.13]] };
  const hairAt = (a, s, l, o) => {
    const r = nrm(smooth3(HK.r, a)), m = nrm(smooth3(HK.m, a)), e = nrm(smooth3(HK.e, a)), [L, H] = smooth3(HK.q, a), k = o || {}, ov = 0.62, t = Math.min(1, s / ov), d = nrm([0, 1, 2].map(i => (1 - t) ** 2 * r[i] + 2 * t * (1 - t) * (2 * m[i] - 0.5 * (r[i] + e[i])) + t * t * e[i]));
    const lift = 0.015 + (L * (k.L === undefined ? 1 : k.L) * Math.sin(Math.min(1, t * 1.7) * PI / 2) + 0.03) * l, p = onD(d, 1 + lift);
    if (s > ov) { const h = (s - ov) / (1 - ov), q = Math.hypot(e[0], e[2]) || 1, inn = 0.05 * Math.sin(h * PI) - 0.07 * h * h; p[1] -= H * (k.H || 1) * h * (1.0 + 0.15 * l); p[0] += e[0] / q * inn; p[2] += e[2] / q * inn; }
    if (k.w) { const w = k.w * smoothstep(0.08, 0.75, s), z = s * k.n * 6.2832 + k.ph; p[0] += Math.sin(z) * w * 0.8; p[2] += Math.cos(z * 1.06 + 1) * w; p[1] += Math.sin(z * 0.9 + 2) * w * 0.45; }
    return p;
  };
  const taper = r => t => r * (0.35 + 0.65 * smoothstep(0, 0.2, t)) * (1 - t * t * t * 0.85);
  // her curls. A dark shell so no light comes through; over it NL locks, each a broad glossy ribbon that lies flat and
  // rolls in long waves over her crown, then turns over and winds itself into a big loose ringlet where it hangs
  const curls = (g, seed, a0, a1, NL, o) => {
    const r = makeRng(seed), H = MAT.dollHair, D = MAT.hairRed, K = MAT.dollRoot, A = a1 - a0, N = o.n || 54, nu = 6;
    const wave = (a, t) => Math.sin(t * 9.4 + a * 4.4 + 0.7 * Math.sin(a * 9)), base = (a, t, l, H1, z) => { const k = smoothstep(0.04, 0.3, t), w = z === undefined ? 1 : z, p = hairAt(clamp(a + 0.042 * w * wave(a, t) * k, 0, 1), t, l, { L: o.L, H: H1 }), b = 0.021 * w * wave(a + 0.25, t + 0.15) * k, d = nrm([p[0], p[1] * 0.6, p[2]]); return [p[0] + d[0] * b, p[1] + d[1] * b, p[2] + d[2] * b]; };
    sheet(g, { nu: Math.round(50 * A) + 8, nv: 20, thick: 0.012, at: (u, v, q) => put(q, base(a0 + A * u, v * 0.92, 0.7, o.H * 0.9)), mat: (u, v) => (v < 0.1 ? K : D) }, [0, -0.06, 0], 0.5, 0.35);
    for (let c = 0; c < NL; c++) {
      const top = c % 5 < 3, ac = a0 + A * clamp((c * 0.618 % 1) + (r() - 0.5) * 0.02, 0.004, 0.996), lc = top ? 1.0 + r() * 0.2 : 0.8 + r() * 0.12, R1 = (0.024 + r() * 0.014) * (o.R || 1), dir = r() < 0.5 ? -1 : 1, ph = r() * 6.28, Hc = o.H * (0.66 + r() * 0.5), W = (0.052 + r() * 0.026) * (o.W || 1), cut = 0.05 + r() * 0.07, dark = r() < 0.2, turns = (1.35 + r() * 0.75) * (o.turns || 1), s0 = 0.34 + r() * 0.12, tip = 0.25 + r() * 0.5;
      const ax = [], T = [], O = [], Sd = [], M = N + 8;
      for (let i = 0; i <= M; i++) ax.push(base(ac, i / M, lc, Hc, 1));
      for (let i = 0; i <= M; i++) {
        const p = ax[i], q = ax[Math.min(M, i + 1)], b = ax[Math.max(0, i - 1)], t = nrm([q[0] - b[0], q[1] - b[1], q[2] - b[2]]), h = smoothstep(0.5, 0.7, i / M); let v = nrm([p[0], p[1] * (1 - h) + 0.02, p[2]]); const d = v[0] * t[0] + v[1] * t[1] + v[2] * t[2];
        v = nrm([v[0] - t[0] * d, v[1] - t[1] * d, v[2] - t[2] * d]); T.push(t); O.push(v); Sd.push([t[1] * v[2] - t[2] * v[1], t[2] * v[0] - t[0] * v[2], t[0] * v[1] - t[1] * v[0]]);
      }
      const at = (u, v, out) => {
        u = 0.5 - 0.5 * Math.cos(clamp(u, 0, 1) * PI); const t = clamp(v, 0, 1), x = t * M, i = Math.min(M - 1, Math.floor(x)), f = x - i, k = smoothstep(s0, s0 + 0.3, t), fl = 0.5 * k + 0.25 * smoothstep(0.7, 1, t), R = R1 * k * (1 - 0.3 * smoothstep(0.85, 1, t)) + 0.002, q = u * 2 - 1, w = W * (0.3 + 0.7 * smoothstep(0, 0.16, t)) * (1 - 0.12 * k) * (1 - 0.9 * Math.pow(t, 9)) * 0.5, th = ph * k + dir * 6.2832 * (turns * Math.max(0, t - s0) / (1 - s0) + tip * Math.pow(Math.max(0, (t - 0.6) / 0.4), 1.7)), cs = Math.cos(th), sn = Math.sin(th), bul = 0.0075 * (1 - q * q) + 0.0012 * Math.cos(q * 9.4);
        for (let e = 0; e < 3; e++) { const a = ax[i][e] + (ax[i + 1][e] - ax[i][e]) * f, n = O[i][e] + (O[i + 1][e] - O[i][e]) * f, s1 = Sd[i][e] + (Sd[i + 1][e] - Sd[i][e]) * f, tt = T[i][e] + (T[i + 1][e] - T[i][e]) * f, rad = n * cs + s1 * sn; out[e] = a + rad * (R + bul * (0.35 + 0.65 * k)) + n * bul * (1 - k) * 0.65 + (s1 * (1 - fl) + tt * fl) * q * w; }
        return out;
      };
      const m0 = ax[Math.floor(M * 0.2)], o0 = O[Math.floor(M * 0.2)];
      sheet(g, { nu, nv: N, thick: 0.0035, at, mat: (u, v) => (v < cut || (u < 0.17 && v < 0.97) ? K : dark ? D : H) }, [m0[0] - o0[0] * 0.05, m0[1] - o0[1] * 0.05, m0[2] - o0[2] * 0.05], 0.5, 0.2);
    }
    // fine loose ones that will not stay in, each a spring of its own
    for (let i = 0; i < NL * (o.fly || 1.3); i++) { const a = a0 + A * r(), s0 = 0.2 + r() * 0.6, l = 1.05 + r() * 0.1, R = 0.012 + r() * 0.02, n = 1.6 + r() * 2.4, ph = r() * 6.28, up = 0.1 + r() * 0.25, H1 = o.H * (0.85 + r() * 0.35); g.tube(line(26, t => { const p = base(a, Math.min(1, s0 + t * 0.26), l + t * up, H1), th = ph + t * n * 6.2832, w = R * (0.2 + 0.8 * t); return [p[0] + Math.cos(th) * w, p[1] + Math.sin(th * 1.02) * w * 0.8, p[2] + Math.sin(th) * w]; }), 0.0013, r() < 0.3 ? D : H, false, 3); }
  };
  // what hangs down behind the broken side: thin, but it curls too
  const strings = (g, seed, n, roots, ends, hang, r0) => { const r = makeRng(seed); for (let i = 0; i < n; i++) { const t0 = (i + r()) / n, A = nrm(mixv(roots[0], roots[1], t0)), B = nrm(mixv(ends[0], ends[1], t0)), h = hang * (0.65 + r() * 0.6), c = Math.floor(t0 * n / 4), ph = c * 1.9 + r() * 0.7, w = 0.013 + 0.008 * hash1(c) + r() * 0.003, f = 15 + 7 * hash1(c + 5), m = r() < 0.25 ? MAT.hairRed : MAT.dollHair; g.tube(line(24, t => { const q = Math.min(1, t / 0.4), p = onD(nrm(mixv(A, B, q)), 1.03 + 0.04 * Math.sin(q * PI)), k = Math.max(0, (t - 0.4) / 0.6), v = w * (0.15 + 0.85 * k); p[1] -= k * h; p[0] += Math.sin(t * f + ph) * v; p[2] += Math.cos(t * f + ph) * v; return p; }), taper(r0 * (0.6 + r() * 0.8)), t => t < 0.2 + r() * 0.1 ? MAT.dollRoot : m, false, 4); } };
  const hash1 = i => { const v = Math.sin(i * 91.3 + 2.1) * 4371.7; return v - Math.floor(v); };

  const parts = {
    po_head: () => {
      const SK1 = MAT.dollSkin, IN = MAT.dollRoot, DK = MAT.rubber, LIP = MAT.rubberRed, rng = makeRng(5), g = Tailor.make(), lipAt = (az, lat, o) => P(az, lat, 1, o);
      const n = [
        { t: 'ell', c: [0, 0, 0], r: HR.slice(), m: SK1 },
        { t: 'ell', c: P(-24, -40, 0.72), r: [0.075, 0.066, 0.07], m: SK1, k: 0.05 }, { t: 'ell', c: P(0, -66, 0.84), r: [0.05, 0.04, 0.045], m: SK1, k: 0.04 },
        // the hole, clean through the shell, and dark red inside it
        { t: 'ang', c: [0, 0, 0], r: 0.3, h: 0.1, A: HA.A, X: HA.X, Y: HA.Y, p: HP, op: 's', k: 0.001, sm: IN },
        { t: 'ell', c: [0, 0, 0], r: HR.map(q => q * 0.93), m: IN },
        // the ruined socket: a pit, with what is left of the eye far back in it; the good eye's, raw inside the lids
        { t: 'sph', c: onD(SOCK, 0.94), r: 0.054, op: 's', k: 0.004, sm: DK },
        { t: 'ell', c: onD(EYED, 0.8), r: [0.0575, 0.0565, 0.0565], op: 's', k: 0.005, sm: LIP },
        // the torn cheek
        { t: 'ell', c: P(35, -43, 0.95), r: [0.04, 0.02, 0.034], rot: [-0.6, -0.4, 0.35], op: 's', k: 0.004, sm: MAT.screen },
        // a small round nose
        { t: 'ell', c: P(-0.5, -32, 1, 0.002), r: [0.0145, 0.0105, 0.0115], m: SK1, k: 0.014 }, { t: 'cap', a: P(-1, -12, 0.985), b: P(-0.5, -29, 1.0), r: 0.004, r2: 0.0075, m: SK1, k: 0.024 },
        { t: 'sph', c: P(2, -34.5, 1, 0.004), r: 0.0034, op: 's', k: 0.002, sm: LIP }, { t: 'sph', c: P(-3, -34.5, 1, 0.004), r: 0.0034, op: 's', k: 0.002, sm: LIP }
      ];
      // the ear on the broken side
      const E = P(86, -9, 1); n.push({ t: 'ell', c: [E[0] + 0.006, E[1], E[2]], r: [0.017, 0.043, 0.031], rot: [0.35, 0, -0.14], m: SK1, k: 0.006 }, { t: 'ell', c: [E[0] + 0.021, E[1] + 0.004, E[2] - 0.006], r: [0.012, 0.027, 0.018], rot: [0.35, 0, -0.14], op: 's', k: 0.005, sm: MAT.screen }, { t: 'box', c: [E[0] + 0.012, E[1] + 0.043, E[2] + 0.012], h: [0.03, 0.011, 0.016], rot: [0, 0.6, 0.7], op: 's', k: 0.001, sm: SK1 });
      g.add(SDF.mesh(n, [-0.246, -0.25, -0.245], [0.272, 0.242, 0.226], 78));

      // ---- dark red strands stretched over the hollow of her head, from the crown to the jaw
      for (let i = 0; i < 84; i++) {
        const az = -2 + rng() * 108, sw = (rng() - 0.5) * 14, f = 0.935 + rng() * 0.035, m = rng() < 0.45 ? IN : rng() < 0.4 ? MAT.lining : MAT.dollHair, q = [];
        for (let k = 0; k <= 18; k++) { const t = k / 18; const d = D(az + sw * Math.sin(t * PI) + Math.sin(t * 13 + i) * 0.7, 80 - t * 146); if (apart(d, SOCK) > 15 && inHole(d) && apart(d, D(35, -43)) > 8) q.push(onD(d, f)); else if (q.length > 3) break; else q.length = 0; }
        if (q.length > 3) g.tube(q, 0.0011 + rng() * 0.002, m, false, 4);
      }
      // the shell's broken edge, and dark in the crack under it
      g.tube(HP.flatMap((p, i) => { const q = HP[(i + 1) % HP.length]; return [0, 1, 2, 3].map(k => onD(HA.back([p[0] + (q[0] - p[0]) * k / 4, p[1] + (q[1] - p[1]) * k / 4]), 0.992)); }), 0.0042, SK1, true, 5);
      // the socket's rim of old brown leather, sagging underneath, and the raw star in the dark of it
      g.tube(ring(SOCK, 14.2, 0.965, 0, 40), t => 0.0062 + 0.0045 * Math.max(0, -Math.sin(t * 2 * PI + 0.2)), MAT.burnt, true, 7); g.tube(ring(SOCK, 17.2, 0.955, 0, 24, PI * 1.02, PI * 1.98), t => 0.0065 * Math.sin((t * 0.9 + 0.05) * PI), MAT.canvas, false, 6);
      for (let i = 0; i < 4; i++) { const a = -PI / 2 + (i - 1.5) * 0.5 + (i === 3 ? 2.4 : 0), l = 0.012 + rng() * 0.012, C = onD(SOCK, 0.745); g.tube(line(4, t => [C[0] + Math.cos(a) * l * t, C[1] + Math.sin(a) * l * t + Math.sin(t * 7 + i) * 0.0015, C[2] - t * t * 0.004]), t => 0.002 * (1 - t * 0.7), LIP, false, 4); }

      // ---- the pieces still hanging on, as in the picture: some still nearly where they belong, some adrift
      const brow = chip(g, [[7, 5], [6, 21], [23, 27], [41, 22], [46, 8], [37, 2.5], [25, 1], [14, 2]], 0.001, 0.011, SK1);
      g.tube(line(12, t => brow(13 + t * 24, 14 + Math.sin(t * PI * 0.9) * 6.5 - t * 3, 0.001)), t => 0.0036 * Math.sin((t * 0.84 + 0.1) * PI), DK, false, 5);
      chip(g, [[43, -3], [50, 7], [58, -1], [56, -17], [47, -27], [41, -21], [42, -12]], 0.0, 0.011, SK1, [0.1, 0]);
      const plate = chip(g, [[62, 34], [70, 46], [86, 42], [96, 24], [94, 6], [82, -1], [68, 4], [61, 17]], 0.004, 0.012, SK1, [0.1, 0.05]);
      for (let a = 0; a < 7; a++) for (let b = 0; b < 9; b++) { const az = 67 + a * 4 + (b % 2) * 2, la = 6 + b * 3.9; if (az > 93 - Math.max(0, la - 24) * 0.5 || az < 66 + Math.max(0, la - 32) * 0.6) continue; const p = plate(az, la, 0.0002), q = plate(az, la, 0.01); g.disc(p, [q[0] - p[0], q[1] - p[1], q[2] - p[2]], 0.0025, 0.0002, DK); }
      for (const [C, up, tip] of [
        [[[40, 38], [47, 48], [58, 45], [59, 33], [50, 28], [43, 30]], 0.011, [0.25, -0.2]], [[[17, 46], [22, 63], [31, 60], [27, 40]], 0.012, [-0.3, 0.2]], [[[3, 27], [13, 36], [3, 44]], 0.004, [0.1, 0]], [[[29, 34], [35, 39], [37, 31]], 0.008, [0.2, 0.3]], [[[36, 58], [46, 66], [56, 57], [45, 52]], 0.004, [0, 0.2]], [[[66, 53], [80, 60], [82, 51]], 0.004, null],
        [[[61, -24], [76, -14], [92, -22], [90, -40], [74, -47], [60, -38]], 0.001, null], [[[40, -53], [53, -48], [66, -52], [60, -64], [44, -65]], 0.001, null], [[[50, -31], [56, -30], [55, -41], [49, -38]], 0.007, [0.3, 0.1]], [[[33, -29.5], [39, -31], [35.5, -38]], 0.006, [0, -0.4]], [[[12, -47], [21, -45], [27, -53], [22, -60], [14, -57]], 0.0045, [0.3, 0.1]], [[[9, -27], [16, -31], [24, -29], [27, -36], [19, -42], [10, -38]], 0.0035, [0.35, 0]], [[[68, -3], [78, -5], [75, -13], [66, -14]], 0.003, null]
      ]) chip(g, C, up, 0.011, SK1, tip);
      // teeth standing in the torn cheek
      for (const [az, lat, a, k] of [[29, -41.5, 0.3, 1.25], [33.5, -40.5, -0.2, 1.5], [38, -41, 0.35, 1.1], [31, -46.5, 2.9, 1], [36, -46.5, 3.3, 1.15]]) { const p = P(az, lat, 0.955); chip(g, [0, 1, 2].map(i => { const w = a + i * 2.094 - PI / 2, d = D(az + Math.cos(w) * 2.3 * k, lat + Math.sin(w) * 2.9 * k); return d; }), -0.008, 0.008, MAT.enamel); }

      // ---- the rest of her face, cracked right across into a hundred pieces
      const FA = about(D(-16, -6)), seeds = []; for (let i = 0; i < 2600 && seeds.length < 120; i++) { const q = [(rng() - 0.5) * 3.6, (rng() - 0.5) * 3.8], d = apart(FA.back(q), EYED) < 24 ? 0.21 : 0.3; if (seeds.every(o => Math.hypot(o[0] - q[0], o[1] - q[1]) > d)) seeds.push(q); }
      seeds.forEach((s, si) => {
        let C = [[-2.4, -2.4], [2.4, -2.4], [2.4, 2.4], [-2.4, 2.4]].map(q => [...q, -1]);
        seeds.forEach((o, oi) => { if (oi === si) return; const nx = o[0] - s[0], ny = o[1] - s[1], k = (o[0] * o[0] + o[1] * o[1] - s[0] * s[0] - s[1] * s[1]) / 2, Q = []; for (let i = 0; i < C.length; i++) { const a = C[i], b = C[(i + 1) % C.length], da = a[0] * nx + a[1] * ny - k, db = b[0] * nx + b[1] * ny - k; if (da <= 0) Q.push(a); if ((da < 0) !== (db < 0)) { const t = da / (da - db); Q.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, da < 0 ? oi : a[2]]); } } C = Q; });
        C.forEach((a, i) => {
          if (a[2] <= si || (si * 7 + a[2] * 3) % 7 === 0) return; const b = C[(i + 1) % C.length], w = 0.0012 + ((si * 5 + a[2]) % 4) * 0.00045, q = [];
          for (let k = 0; k <= 5; k++) { const t = k / 5, j = Math.sin(t * PI) * Math.sin(t * 9 + si) * 0.02, d = FA.back([a[0] + (b[0] - a[0]) * t + j, a[1] + (b[1] - a[1]) * t - j]); if (!inHole(d) && apart(d, EYED) > 15.5 && Math.hypot((apart(d, MOUTH)) / 14) > 0.75 && apart(d, D(0, -31)) > 5) q.push(onD(d, 1, d[1] < -0.3 ? 0.0022 * smoothstep(0.3, 0.6, -d[1]) : 0.0002)); }
          if (q.length > 2) g.tube(q, w, IN, false, 4);
        });
      });
      // (on: where her face really is in a direction, `out` off it. Her cheeks and chin stand out of the plain egg, and whatever
      // is laid on the egg itself comes and goes through them)
      // (a shape that came out of the page ready carved was never prepared for being asked about)
      if (!n[0].bc) SDF.prepare(n);
      const on = (az, lat, out) => { let a = 0.05, b = -0.04; for (let i = 0; i < 13; i++) { const m = (a + b) / 2, q = P(az, lat, 1, m); if (SDF.eval(n, q[0], q[1], q[2]) > 0) a = m; else b = m; } return P(az, lat, 1, a + out); };
      // full painted lips, a little parted, the upper one bowed
      const lat0 = az => -45.4 + 0.011 * az * az, lip = (top, H, bulge) => sheet(g, { nu: 26, nv: 9, thick: 0.007, at: (u, v, o) => { const az = -12.6 + u * 25.2, q = Math.sin(u * PI), w = top ? Math.pow(q, 0.95) : Math.pow(q, 1.25), h = H * Math.max(w, 0.07) * (top ? 1 - 0.3 * Math.exp(-(((u - 0.5) / 0.07) ** 2)) + 0.14 * (Math.exp(-(((u - 0.37) / 0.07) ** 2)) + Math.exp(-(((u - 0.63) / 0.07) ** 2))) : 1), sd = top ? 1 : -1; return put(o, on(az, lat0(az) - 0.5 * q * q + sd * (0.12 * w + h * v), 0.0016 + bulge * w * Math.pow(Math.sin(Math.min(1, v * 1.02) * PI * 0.92 + 0.12), 0.7))); }, mat: () => LIP }, onD(MOUTH, 0.9), 0.4, 0.3);
      lip(true, 3.7, 0.0092); lip(false, 5.2, 0.0125); g.tube(line(20, t => { const az = -12.2 + t * 24.4, q = Math.sin(t * PI); return on(az, lat0(az) - 0.5 * q * q, 0.0028 + 0.0024 * q); }), t => 0.0017 * Math.sin((t * 0.86 + 0.07) * PI), IN, false, 5);
      // a crack out of each corner of her mouth
      g.tube([on(-12.4, -43.6, 0.0012), on(-19, -43.5, 0.0005), on(-24, -41.4, 0.0005), on(-30, -40, 0.0005), on(-38, -41, 0.0005), on(-42, -38, 0.0005), on(-46, -34, 0.0005)], t => 0.002 * (1.1 - t), IN, false, 5); g.tube([on(12.4, -43.6, 0.0012), on(13.6, -43.5, 0.0008), on(14.8, -43.2, 0.0008)], 0.0016, IN, false, 5);
      // ---- round the good eye: a rolled lid, dark wet lining, thin black brows, smudged lower lashes, freckles
      g.tube(ring(EYED, 14.8, 0.985, 0, 36), 0.0058, SK1, true, 6); g.tube(ring(EYED, 13.6, 0.985, 0.0033, 36), 0.0024, DK, true, 5);
      g.tube(line(12, t => P(-11 - t * 30, 8 + Math.sin(t * PI * 0.8) * 6 - t * 2, 1, 0.001)), t => 0.0034 * Math.sin((t * 0.84 + 0.1) * PI), DK, false, 5);
      g.tube(ring(EYED, 12.0, 0.985, 0.001, 26, PI * 0.98, PI * 2.1), t => 0.0052 * Math.sin((t * 0.88 + 0.06) * PI), LIP, false, 6);
      { const X = nrm(cross([0, 1, 0], EYED)), Y = cross(EYED, X); for (let i = 0; i < 11; i++) { const a = -2.75 + i * 0.235, q = r => onD(nrm([0, 1, 2].map(j => EYED[j] * Math.cos(r * RD) + (X[j] * Math.cos(a + (r - 13) * 0.012) + Y[j] * Math.sin(a + (r - 13) * 0.012)) * Math.sin(r * RD))), 1, 0.003 + (r - 13) * 0.0003); g.tube([q(13.4), q(16), q(18.6 + (i % 3) * 1.4)], t => 0.0023 * (1.06 - t), DK, false, 4); } }
      for (let i = 0; i < 20; i++) { const az = -44 + rng() * 50, la = -24 - rng() * 17; if (apart(D(az, la), EYED) < 15 || Math.abs(az) < 7 || inHole(D(az, la))) continue; const p = on(az, la, -0.0012), q = on(az, la, 0.015); g.disc(p, [q[0] - p[0], q[1] - p[1], q[2] - p[2]], 0.0007 + rng() * 0.0008, 0.0022, MAT.burnt); }
      // ---- frayed copper and red wire out of the temple and the jaw
      for (const [A, b, c, d, m] of [[P(64, 22, 0.95), [0.27, 0.11, -0.12], [0.285, 0.05, -0.1], P(88, 2, 1.0), MAT.copper], [P(60, 28, 0.95), [0.26, 0.15, -0.1], [0.28, 0.1, -0.05], P(98, 24, 1), DK], [P(46, -46, 0.94), [0.16, -0.23, -0.16], [0.2, -0.25, -0.08], P(66, -64, 0.95), MAT.copper], [P(40, -47, 0.94), [0.12, -0.25, -0.16], [0.14, -0.27, -0.09], P(52, -72, 0.95), MAT.lining], [P(36, 30, 0.95), [0.17, 0.13, -0.21], [0.19, 0.09, -0.2], P(58, 16, 0.96), MAT.copper]]) g.tube(line(12, t => { const u = 1 - t; return [0, 1, 2].map(i => A[i] * u * u * u + 3 * b[i] * u * u * t + 3 * c[i] * u * t * t + d[i] * t * t * t); }), 0.0018, m, false, 4);
      return g.mesh();
    },
    // the glass eye, in two parts so only the iris has any light in it: a dark ball, red toward the lids, with a clean
    // black pupil (no white to it: what there was only caught the light in patches); and the iris, one soft colour, its fibres only a fine relief you see when it turns
    po_eye: () => {
      const g = Tailor.make(), R = 0.0545, NV = 40;
      sheet(g, { nu: 72, nv: NV, wrap: true, thick: 0.002, at: (u, v, o) => { const a = u * 2 * PI, e = v * 1.7, d = R * (1 + 0.012 * smoothstep(0.46, 0.14, v)); o[0] = Math.cos(a) * Math.sin(e) * d; o[1] = Math.sin(a) * Math.sin(e) * d; o[2] = -Math.cos(e) * d; return o; },
        mat: (u, v) => v < 0.5 ? MAT.rubber : MAT.rubberRed }, [0, 0, 0], 0.5, 0.2);
      return g.mesh();
    },
    po_iris: () => {
      const g = Tailor.make(), R = 0.0545;
      sheet(g, { nu: 144, nv: 12, wrap: true, thick: 0.001, at: (u, v, o) => { const a = u * 2 * PI, e = (0.165 + v * 0.285) * 1.7, q = Math.sin(v * PI), d = R * (1.0165 + 0.005 * q * (0.5 + 0.5 * Math.sin(u * 2 * PI * 36 + 2 * Math.sin(u * 2 * PI * 5))) - 0.006 * (1 - q)); o[0] = Math.cos(a) * Math.sin(e) * d; o[1] = Math.sin(a) * Math.sin(e) * d; o[2] = -Math.cos(e) * d; return o; }, mat: () => MAT.enamel }, [0, 0, 0], 0.5, 0.2);
      return g.mesh();
    },
    // the upper lid, heavy, painted dark along its edge, and its lashes. It turns about the eye to close
    po_lid: () => {
      const g = Tailor.make(), R = 0.0572, DK = MAT.rubber, dir = (a, e, r, o) => { o[0] = Math.sin(a) * Math.cos(e) * r; o[1] = Math.sin(e) * r; o[2] = -Math.cos(a) * Math.cos(e) * r; return o; }, edge = a => 0.42 - 0.5 * (a / 1.35) ** 2 + a * 0.1;
      sheet(g, { nu: 24, nv: 13, thick: 0.004, at: (u, v, o) => { const a = (u - 0.5) * 2.7, e0 = edge(a); return dir(a, 1.45 + (e0 - 1.45) * v, R * (1 + 0.025 * smoothstep(0.75, 1, v)), o); }, mat: (u, v) => v > 0.92 ? DK : v > 0.72 ? MAT.clothWine : MAT.dollSkin }, [0, 0, 0]);
      // thick lashes, sweeping up and out, longest at the outer corner; a heavy dark line where they are set
      g.tube(line(26, t => { const a = -1.3 + t * 2.6; return dir(a, edge(a) - 0.015, R * 1.035, [0, 0, 0]); }), t => 0.0026 + 0.0016 * Math.sin(t * PI), DK, false, 5);
      for (let i = 0; i < 17; i++) { const a = -1.3 + i * 0.1625, e = edge(a), l = 0.021 + 0.008 * Math.abs(Math.sin(i * 1.9)) + 0.007 * smoothstep(0.1, 1.3, -a); g.tube(line(7, t => dir(a * (1 + 0.2 * t), e + t * t * 0.5 - t * 0.1, R * 1.03 + l * t * (1 - 0.18 * t), [0, 0, 0])), t => 0.0031 * Math.pow(1.02 - t, 0.75), DK, false, 5); }
      return g.mesh();
    },
    // her hair let down; and as much of it as shows while the hood is up
    po_hair: () => { const g = Tailor.make(); curls(g, 21, 0, 1, 64, { L: 1, H: 1 }); strings(g, 5, 16, [[0.5, 0.6, 0.65], [0.62, 0.6, 0.3]], [[0.75, -0.3, 0.62], [0.96, -0.2, 0.1]], 0.2, 0.0048); return g.mesh(); },
    po_hairin: () => {
      const g = Tailor.make(); curls(g, 33, 0, 0.36, 18, { L: 0.4, H: 0.56, R: 0.8, n: 30, fly: 0.8 });
      strings(g, 6, 40, [D(38, 18), D(74, 22)], [D(45, -6), D(92, -14)], 0.17, 0.0088); strings(g, 9, 9, [D(42, 20), D(54, 20)], [D(47, -14), D(60, -14)], 0.3, 0.0058);  return g.mesh();
    },
    // the hood, up: a great soft sack of heavy cloth, its brim pulled down low and crooked across her eyes, bulging
    // out over her hair at the sides and gathered in under her chin (in the head's space)
    po_hood: () => {
      const g = Tailor.make(), H = [0.372, 0.312, 0.335], C0 = [0, -0.018, 0.02], K = [[0.015, -0.262, -0.15], [-0.075, -0.225, -0.215], [-0.165, -0.15, -0.245], [-0.255, -0.05, -0.225], [-0.272, 0.012, -0.235], [-0.15, 0.008, -0.302], [0.0, -0.028, -0.325], [0.15, -0.066, -0.302], [0.272, -0.09, -0.235], [0.262, -0.125, -0.225], [0.17, -0.18, -0.245], [0.075, -0.232, -0.215], [-0.015, -0.262, -0.15]];
      const at = (u, v, o) => {
        const L = smooth3(K, u), th = (u - 0.5) * -5.9, sn = Math.sin(th), cs = Math.cos(th), M = [-sn, cs, 0.02], B = nrm([-sn * 0.3, -0.22 + cs * 0.3, 1]), l = [L[0] - C0[0], L[1] - C0[1], L[2] - C0[2]], Lh = nrm([l[0] / H[0], l[1] / H[1], l[2] / H[2]]), Q1 = nrm(mixv(Lh, nrm(M), 0.5)), Q2 = nrm(mixv(nrm(M), B, 0.55)), d = nrm(smooth3([Lh, Q1, nrm(M), Q2, B], v));
        const lk = Math.hypot(l[0] / H[0], l[1] / H[1], l[2] / H[2]), rr = lk + (1 - lk) * smoothstep(0, 0.2, v), sd = smoothstep(1.2, 1.9, Math.abs(th)), w = Math.sin(v * PI);
        const k = rr * (1 + 0.05 * (0.5 - Math.pow(Math.abs(Math.sin(th * 2.6 + 1.1 * Math.sin(v * 4 + 0.6) + 0.5)), 0.6)) * smoothstep(0.04, 0.3, v) * w + 0.03 * sd * Math.sin(v * 15 + th * 2.4) * smoothstep(0, 0.2, v) * w - 0.07 * Math.exp(-(((th + 0.42) / 0.09) ** 2)) * Math.exp(-(((v - 0.09) / 0.08) ** 2)) + 0.03 * Math.exp(-(((v - 0.06) / 0.05) ** 2)) * (1 - sd) + 0.05 * Math.max(0, cs) * Math.exp(-(((v - 0.6) / 0.2) ** 2)));
        o[0] = C0[0] + d[0] * H[0] * k; o[1] = C0[1] + d[1] * H[1] * k; o[2] = C0[2] + d[2] * H[2] * k; return o;
      };
      sheet(g, { nu: 96, nv: 34, thick: 0.01, at, mat: () => MAT.dollCloth }, [0, 0, 0.02], 0.5, 0.45);
      g.tube(line(110, t => at(0.001 + t * 0.998, 0.003, [0, 0, 0])), 0.0092, MAT.dollCloth, false, 7);
      for (let i = 14; i < 58; i++) { const u = i / 72; g.tube([at(u - 0.003, 0.045, [0, 0, 0]), at(u + 0.003, 0.045, [0, 0, 0])].map(p => [p[0] * 1.005, p[1] + 0.001, p[2] * 1.006]), 0.0018, MAT.vest, false, 4); }
      return g.mesh();
    },
    // the hood, down: folded over on itself round her shoulders and hanging in a bag behind (in her body's space)
    po_hoodd: () => {
      const g = Tailor.make(), K = [[0.07, 0.0], [0.1, 0.035], [0.15, 0.042], [0.19, 0.008], [0.196, -0.06], [0.165, -0.125], [0.12, -0.14]];
      const at = (u, v, o) => { const a = (u - 0.5) * 5.4, b = Math.cos(a / 2) ** 2, [r, y] = smooth3(K, v), f = (0.01 * Math.sin(a * 5 + v * 6) + 0.007 * Math.sin(a * 11 + 2 + v * 3)) * smoothstep(0, 0.35, v), R = 0.062 + (r - 0.062) * (0.36 + 0.8 * b) + f; o[0] = Math.sin(a) * R * 1.1; o[1] = 0.512 + y * (0.42 + 1.0 * b) - 0.012 * (1 - b) + f * 0.5; o[2] = Math.cos(a) * R; return o; };
      sheet(g, { nu: 70, nv: 22, thick: 0.01, at, mat: () => MAT.dollCloth }, [0, 0.48, 0], 0.5, 0.5); g.tube(line(80, t => at(0.001 + t * 0.998, 0.998, [0, 0, 0])), 0.0088, MAT.dollCloth, false, 6); return g.mesh();
    },
    po_cloak: () => {
      const g = Tailor.make(), rng = makeRng(19), jag = Array.from({ length: 64 }, () => rng()), J = u => { const q = u * 63, i = Math.floor(q), w = q - i; return jag[i] + (jag[Math.min(63, i + 1)] - jag[i]) * w; }, gap = v => 0.14 + 0.56 * smoothstep(0.0, 0.7, v);
      const at = (u, v, o) => {
        const a = (u - 0.5) * 2 * (PI - gap(v)), vv = v * (0.95 + 0.05 * J(u)), sh = smoothstep(0, 0.15, vv), r = 0.062 + 0.06 * sh + 0.2 * Math.pow(Math.max(0, vv - 0.1) / 0.9, 1.02), y = 0.53 - 0.06 * Math.pow(sh, 1.6) - 0.435 * smoothstep(0, 1, vv * 0.5) * 2 * smoothstep(0.03, 0.2, vv), ed = Math.min(u, 1 - u), roll = Math.exp(-((ed / 0.03) ** 2)), f = (0.012 * Math.sin(a * 5 + 0.8) + 0.007 * Math.sin(a * 9 + vv * 4)) * vv * (0.4 + vv) + 0.016 * roll * vv;
        o[0] = Math.sin(a) * (r * 1.06 + f); o[1] = Math.max(0.014, y); o[2] = 0.006 + Math.cos(a) * (r * 0.96 + f); return o;
      };
      const h = (a, b) => { const v = Math.sin(a * 51.7 + b * 77.3) * 7341.7; return v - Math.floor(v); };
      sheet(g, { nu: 84, nv: 34, thick: 0.011, at, mat: (u, v) => { const i = Math.floor(u * 84), j = Math.floor(v * 34); return j > 31 && u > 0.04 && u < 0.96 && h(i, 3) < (j - 31) * 0.2 ? -1 : MAT.dollCloth; } }, [0, 0.3, 0], 0.5, 0.6);
      for (const u of [0.002, 0.998]) g.tube(line(48, t => at(u, 0.005 + t * 0.96, [0, 0, 0])), 0.0085, MAT.dollCloth, false, 6);
      g.tube(line(90, t => at(0.02 + t * 0.96, 0.985, [0, 0, 0])), 0.0062, MAT.canvas, false, 5);
      // the big buttons down her left edge, each sewn on; the slashed holes for them down the other
      for (let i = 0; i < 6; i++) {
        const v = 0.24 + i * 0.112, p = at(0.026, v, [0, 0, 0]), q = at(0.05, v, [0, 0, 0]), w = at(0.026, v + 0.02, [0, 0, 0]), x = nrm([q[0] - p[0], q[1] - p[1], q[2] - p[2]]), y = nrm([w[0] - p[0], w[1] - p[1], w[2] - p[2]]); let n = nrm(cross(x, y)); if (n[0] * p[0] + n[2] * p[2] < 0) n = n.map(k => -k);
        const c = p.map((k, j) => k + n[j] * 0.003); g.disc(c, n, 0.0215, 0.009, MAT.panelWhite); g.disc(c.map((k, j) => k + n[j] * 0.009), n, 0.0155, 0.0008, MAT.vest); const s = (a, b) => c.map((k, j) => k + n[j] * 0.0108 + x[j] * a - y[j] * b); g.tube([s(-0.0085, 0.002), s(0.0085, -0.002)], 0.0022, MAT.canvas, false, 4);
        if (i < 5) { const A = at(0.915, v + 0.01, [0, 0, 0]), M = at(0.945, v + 0.004, [0, 0, 0]), B = at(0.972, v + 0.014, [0, 0, 0]); g.tube([A, M, B].map(z => [z[0] * 1.016, z[1], z[2] * 1.016]), t => 0.0052 * Math.sin((t * 0.9 + 0.05) * PI), MAT.screen, false, 5); }
      }
      // the clamp at her throat: two bent steel jaws through the cloth, the hinge and the finger rings
      const S = MAT.steel, cy = 0.508, cz = -0.088;
      for (const s of [-1, 1]) { g.tube([[s * 0.046, cy + 0.008, cz + 0.026], [s * 0.028, cy + 0.004 * s, cz], [0.004 * s, cy - 0.003, cz - 0.006], [-s * 0.01, cy - 0.02, cz - 0.009], [-s * 0.016, cy - 0.04, cz - 0.012]], t => 0.0038 - t * 0.0011, S, false, 6); g.tube(Array.from({ length: 12 }, (_, i) => { const a = i / 12 * 2 * PI; return [-s * 0.017 + Math.cos(a) * 0.0095, cy - 0.051 + Math.sin(a) * 0.011, cz - 0.013]; }), 0.0021, S, true, 5); }
      g.disc([0, cy - 0.006, cz - 0.009], [0, 0, -1], 0.0054, 0.003, S);
      return g.mesh();
    },
    // bodice, puff sleeves, what is left of the overskirt, and the sash: everything of hers that is blue
    po_blue: () => {
      const g = Tailor.make(), C = MAT.dollCloth, V = MAT.canvas, rng = makeRng(3), jag = Array.from({ length: 40 }, () => rng());
      sheet(g, { nu: 90, nv: 14, wrap: true, thick: 0.004, at: (u, v, o) => put(o, BD(u * 2 * PI, 0.528 - v * 0.178, 0.0014 * Math.sin(u * 2 * PI * 24))), mat: (u, v) => Math.floor(u * 90) % 5 === 0 ? V : u < 0.2 && u > 0.04 && Math.sin(u * 60) * 0.12 + v > 0.55 - 0.5 * Math.sin(u * 16) ? MAT.burnt : C }, [0, 0.43, 0]);
      // a high torn collar standing up round her neck
      sheet(g, { nu: 72, nv: 6, wrap: true, thick: 0.004, at: (u, v, o) => { const a = u * 2 * PI, w = Math.abs(Math.sin(a * 5)); return put(o, [Math.sin(a) * (0.036 + v * (0.034 + 0.008 * w)), 0.516 + Math.sin(v * PI * 0.62) * 0.024 + v * w * 0.013, -Math.cos(a) * (0.034 + v * (0.028 + 0.007 * w))]); }, mat: () => C }, [0, 0.52, 0]);
      // puff sleeves gathered at the shoulder, torn into points below
      for (const s of [-1, 1]) {
        const A = [s * 0.052, 0.49, 0], B = [s * 0.118, 0.44, -0.008], ax = nrm([B[0] - A[0], B[1] - A[1], B[2] - A[2]]), X = nrm([-ax[1] * s, ax[0] * s, 0]), Y = cross(ax, X), L = 0.078;
        const at = (u, v, o) => { const a = u * 2 * PI, fr = v > 0.72 ? (v - 0.72) / 0.28 : 0, q = Math.min(1, v / 0.72), r = 0.02 + 0.026 * Math.pow(Math.sin(q * PI * 0.92 + 0.14), 0.75) + 0.003 * Math.sin(a * 10) * Math.sin(q * PI) + fr * 0.017, l = q * L * 0.9 + fr * (0.01 + 0.02 * jag[Math.floor(((u % 1) + 1) % 1 * 17.9)]) - 0.004; for (let i = 0; i < 3; i++) o[i] = A[i] + ax[i] * l + (X[i] * Math.cos(a) + Y[i] * Math.sin(a)) * r; return o; };
        sheet(g, { nu: 40, nv: 12, wrap: true, thick: 0.0035, at, mat: (u, v) => v > 0.92 || Math.floor(u * 40) % 8 === 0 ? V : C }, [A[0] + ax[0] * 0.04, A[1] + ax[1] * 0.04, 0], 0.5, 0.4);
      }
      // the overskirt: torn away in front, long and ragged at the sides, black where it frays
      const over = (u, v, o) => { const a = 0.6 + u * (2 * PI - 1.2), j = jag[Math.floor(u * 39.9)], sd = Math.abs(Math.sin(a)), t = v * (0.5 + 0.3 * j + 0.12 * sd); return put(o, SK(a, 0.012 + t * 0.95, 0.009 + 0.028 * t + 0.009 * Math.sin(a * 8) * v)); };
      sheet(g, { nu: 80, nv: 16, thick: 0.004, at: over, mat: (u, v) => v > 0.6 && jag[Math.floor(u * 80) % 40] < (v - 0.6) * 1.3 ? -1 : v > 0.72 + 0.15 * jag[(Math.floor(u * 80) * 3) % 40] ? V : u > 0.86 && v < 0.6 - 0.3 * jag[Math.floor(u * 80) % 40] ? MAT.burnt : C }, [0, 0.2, 0], 0.5, 0.5);
      return g.mesh();
    },
    // the old skirt, its petticoat, the belt knotted round her waist and the lace down her front
    po_skirt: () => {
      const g = Tailor.make(), rng = makeRng(44), jag = Array.from({ length: 90 }, () => rng()), T = MAT.dollDress, h = (a, b) => { const v = Math.sin(a * 33.7 + b * 71.3) * 5341.7; return v - Math.floor(v); }, NU = 126;
      for (const [v0, v1, d] of [[0.42, 1, 0], [0, 0.56, 0.0065]]) {
        const at = (u, v, o) => put(o, SK(u * 2 * PI, v0 + (v1 - v0) * v - (v > 0.97 && v1 === 1 ? jag[Math.floor(((u % 1) + 1) % 1 * 89.9)] * 0.07 : 0) + (v1 < 1 ? (0.022 * Math.abs(Math.sin(u * PI * 13)) + 0.008 * Math.sin(u * 40)) * v : 0), d + (v1 < 1 ? 0.004 * smoothstep(0.8, 1, v) : 0)));
        sheet(g, { nu: NU, nv: 14, wrap: true, thick: 0.004, at, mat: (u, v) => { const i = Math.floor(u * NU), j = Math.floor(v * 14); return v1 === 1 && j > 11 && h(i, 5) < 0.12 + (j - 12) * 0.3 ? -1 : T; } }, [0, 0.2, 0]);
        if (v1 < 1) g.tube(line(180, t => at(t, 0.99, [0, 0, 0])), 0.0028, MAT.canvas, false, 4);
      }
      g.tube(line(200, t => SK(t * 2 * PI, 0.785 + 0.014 * Math.abs(Math.sin(t * PI * 21)), 0.0035)), 0.0022, MAT.clothCream, false, 4);
      for (const a of [-0.03, 0.03]) g.tube(line(16, t => SK(a * (1 + t * 0.4), 0.02 + t * 0.9, 0.008 - 0.004 * smoothstep(0.5, 0.6, t))), 0.0016, MAT.canvas, false, 4);
      for (let i = 0; i < 46; i++) { const a = rng() * 2 * PI, l = 0.01 + rng() * 0.024; g.tube([SK(a, 0.96, 0), SK(a + 0.03, 0.98, 0.003), SK(a + 0.05, 1, 0.003)].map((p, k) => k === 2 ? [p[0], Math.max(0.012, p[1] - l), p[2]] : p), 0.0012, MAT.vest, false, 3); }
      sheet(g, { nu: 40, nv: 8, wrap: true, thick: 0.003, at: (u, v, o) => put(o, SK(u * 2 * PI, 0.05 + v * 0.9, -0.016)), mat: () => MAT.canvas }, [0, 0.2, 0]);
      // belt, its knot and tails; the lacing
      sheet(g, { nu: 70, nv: 5, wrap: true, thick: 0.005, at: (u, v, o) => { const a = u * 2 * PI; return put(o, BD(a, 0.366 - v * 0.024 + 0.003 * Math.sin(a * 2), 0.007 + 0.004 * Math.sin(v * PI) + 0.0012 * Math.sin(v * 13 + a * 3))); }, mat: () => MAT.clothCream }, [0, 0.35, 0]);
      g.tube([BD(0.05, 0.36, 0.012), BD(-0.12, 0.352, 0.02), BD(-0.3, 0.362, 0.013)], t => 0.0105 * Math.sin((t * 0.7 + 0.15) * PI), MAT.clothCream, false, 7);
      for (const [a, l] of [[-0.05, 0.05], [-0.22, 0.075]]) sheet(g, { nu: 5, nv: 8, thick: 0.003, at: (u, v, o) => { const p = BD(a + (u - 0.5) * 0.16 + v * 0.05, 0.352, 0.018 + v * 0.02); p[1] -= v * l * (0.92 + 0.16 * u); p[2] -= v * 0.012; return put(o, p); }, mat: () => MAT.clothCream }, [0, 0.33, 0]);
      sheet(g, { nu: 6, nv: 16, thick: 0.003, at: (u, v, o) => put(o, BD((u - 0.5) * 0.52 * (1 - v * 0.3), 0.51 - v * 0.14, 0.0035)), mat: () => MAT.clothCream }, [0, 0.43, 0]);
      for (let i = 0; i < 6; i++) { const y = 0.5 - i * 0.022; for (const s of [-1, 1]) g.tube([BD(s * 0.15, y, 0.0065), BD(-s * 0.15, y - 0.018, 0.0065)], 0.0014, MAT.canvas, false, 4); }
      return g.mesh();
    },
    po_leg: () => {
      const g = Tailor.make(), DK = MAT.rubber;
      g.tube(line(6, t => [0, 0.16 - t * 0.12, 0]), t => 0.019 - 0.004 * t + 0.001 * Math.sin(t * 40), MAT.clothCream, false, 9);
      g.add(SDF.mesh([{ t: 'ell', c: [0, 0.022, -0.026], r: [0.026, 0.021, 0.042], m: DK }, { t: 'ell', c: [0, 0.027, 0.004], r: [0.023, 0.028, 0.025], m: DK, k: 0.01 }, { t: 'box', c: [0, -0.012, 0], h: [0.06, 0.012, 0.1], op: 's', k: 0.002, sm: DK }, { t: 'tor', c: [0, 0.048, 0.003], R: 0.018, r: 0.005, m: DK, k: 0.003 }, { t: 'sph', c: [0.022, 0.046, -0.004], r: 0.005, m: MAT.copper }], [-0.034, -0.002, -0.074], [0.034, 0.06, 0.036], 34));
      return g.mesh();
    }
  };
  // the skirt's shape: a round the waist (0 front), e down it 0..1, d out from it; and her body's: a round it, at y
  const SK = (a, e, d) => { const pl = (Math.sin(a * 18) * 0.0075 + Math.sin(a * 7 + 1) * 0.004) * smoothstep(0.02, 0.5, e) * (0.5 + e * 0.7), r = 0.064 + 0.152 * Math.pow(e, 0.78) + pl + (d || 0); return [Math.sin(a) * r * 1.04, 0.35 - 0.292 * e + 0.004 * Math.sin(a * 5) * e, -Math.cos(a) * r * 0.96 + 0.004]; };
  const BR = [[0.54, 0.032, 0.03], [0.51, 0.044, 0.038], [0.475, 0.066, 0.05], [0.43, 0.066, 0.057], [0.385, 0.056, 0.049], [0.345, 0.063, 0.057]], BD = (a, y, d) => { let i = 0; while (i < BR.length - 2 && y < BR[i + 1][0]) i++; const t = clamp((BR[i][0] - y) / (BR[i][0] - BR[i + 1][0]), 0, 1), o = d || 0; return [Math.sin(a) * (BR[i][1] + (BR[i + 1][1] - BR[i][1]) * t + o), y, -Math.cos(a) * (BR[i][2] + (BR[i + 1][2] - BR[i][2]) * t + o)]; };
  // the arms hang down -y from the joint: an upper arm, and a forearm with its hand. Bandages wound round porcelain
  const wrap = (g, l, r0, r1, seed) => {
    const N = 7.5, at = (u, v, o) => { const a = u * 2 * PI, t = v * N + u, k = t - Math.floor(t), r = (r0 + (r1 - r0) * v) * (1 + 0.09 * k) + 0.0008 * Math.sin(a * 3 + Math.floor(t) * 2); o[0] = Math.cos(a) * r; o[1] = 0.006 - v * (l + 0.006); o[2] = Math.sin(a) * r; return o; };
    sheet(g, { nu: 14, nv: 30, wrap: true, thick: 0.002, at, mat: () => MAT.clothCream }, [0, -l / 2, 0]);
    g.tube(line(Math.round(N * 14), t => { const a = t * N * 2 * PI + seed, v = (t * N + 0.02) / N, r = (r0 + (r1 - r0) * v) * 1.03; return [Math.cos(-a) * r, 0.004 - v * (l + 0.002), Math.sin(-a) * r]; }), 0.0021, MAT.vest, false, 4);
  };
  parts.po_uarm = () => { const g = Tailor.make(); wrap(g, 0.128, 0.0215, 0.0195, 1); return g.mesh(); };
  for (const s of [-1, 1]) parts[s > 0 ? 'po_farmr' : 'po_farml'] = () => {
    const g = Tailor.make(), P = MAT.porcelain, K = MAT.canvas, n = [{ t: 'ell', c: [0, -0.128, 0], r: [0.0095, 0.022, 0.018], m: P }, { t: 'cap', a: [0, -0.1, 0], b: [0, -0.12, 0], r: 0.012, m: P, k: 0.008 }]; wrap(g, 0.112, 0.0195, 0.0145, 4);
    for (let i = 0; i < 4; i++) { const z = 0.0125 - i * 0.0085, l = [0.026, 0.031, 0.032, 0.027][i], a = [0, -0.143 + Math.abs(i - 1.5) * 0.002, z], b = [-s * 0.004, a[1] - l * 0.55, z * 1.25], c = [-s * 0.011, a[1] - l, z * 1.35]; n.push({ t: 'cap', a, b, r: 0.0052, r2: 0.0047, m: P, k: 0.003 }, { t: 'cap', a: b, b: c, r: 0.0047, r2: 0.0036, m: K, k: 0.002 }); }
    n.push({ t: 'cap', a: [-s * 0.002, -0.12, -0.014], b: [-s * 0.006, -0.138, -0.028], r: 0.0056, r2: 0.0048, m: P, k: 0.004 }, { t: 'cap', a: [-s * 0.006, -0.138, -0.028], b: [-s * 0.011, -0.152, -0.031], r: 0.0048, r2: 0.0038, m: K, k: 0.002 });
    g.add(SDF.mesh(n, [-0.022, -0.182, -0.04], [0.022, -0.09, 0.028], 52)); return g.mesh();
  };
  for (const k in parts) { SCULPTS[k] = parts[k]; SCULPT_ORDER.push(k); }
})();

// ---------------------------------------------------------------- how she moves
// Posie as the game sees her: the cloak, the hood she pulls up when she is afraid and takes down to talk to you, an eye
// that finds you, hands that say something. Everything is worked out from the clock, so any scene can simply draw her
const Posie = {
  h: 1, want: 1, force: null, act: null, t: 0, line: null, quiet: 0, said: 0, next: 4, last: -1, spark: 3, gl: 0, bounce: 0, reach: null,
  L: [-0.13, 0.3, -0.2], R: [0.13, 0.3, -0.2], o: { lean: 0, roll: 0, tw: 0, hy: 0, hp: 0, hr: 0, sq: 0, up: 0 }, ex: 0, ey: 0, sx: 0, sy: 0, sac: 0,
  m: M4.create(), hm: M4.create(), n: M4.create(), a: V3.create(), b: V3.create(), c: V3.create(), d: V3.create(), e: V3.create(),
  // is she without it? (only at the very end, in the nursery, when there is nobody left to hide from)
  bare() { return this.noCloak !== undefined ? this.noCloak : Game.stage === 5 && typeof Ending !== 'undefined' && Ending.st >= 23; },
  // what her hands and the rest of her do. t: seconds in; q: l and r where the wrists go (from her feet, facing -z),
  // lean (forward -), roll, tw, hy hp hr the head, sq a stretch
  ACTS: {
    clasp: [6, (t, q) => { q.l = [-0.022, 0.335 + Math.sin(t * 1.4) * 0.003, -0.185]; q.r = [0.026, 0.33, -0.19]; q.hp = -0.05; }],
    cheek: [4.2, (t, q) => { const u = Math.sin(t * 2.2) * 0.008; q.r = [0.2, 0.575 + u, -0.17]; q.hr = -0.1; q.hy = 0.18; q.hp = -0.08; q.lean = -0.02; }],
    smooth: [3.4, (t, q) => { const u = Math.sin(t * 4.4); q.l = [-0.115, 0.29 + u * 0.03, -0.21]; q.r = [0.115, 0.29 - u * 0.03, -0.21]; q.hp = -0.32; q.lean = -0.06; }],
    tug: [3.2, (t, q) => { const u = smoothstep(0.1, 0.7, t); q.l = [-0.035 - 0.05 * (1 - u), 0.42, -0.17]; q.r = [0.035 + 0.05 * (1 - u), 0.41, -0.175]; q.hp = -0.1; q.hr = Math.sin(t * 5) * 0.02; q.sq = -0.015; q.lean = -0.03; }],
    look: [3.6, (t, q) => { const u = Math.sin((t - 0.3) * 1.8); q.hy = u * 0.62; q.tw = u * 0.18; q.hp = 0.05; q.l = [-0.1, 0.36, -0.2]; q.r = [0.13, 0.3, -0.18]; }],
    tilt: [2.8, (t, q) => { q.hr = 0.24 * smoothstep(0, 0.4, t); q.hy = -0.12; q.r = [0.05, 0.37, -0.2]; }],
    // --- with what she says
    say1: [2.4, (t, q) => { const u = Math.sin(t * 3.1); q.r = [0.15, 0.42 + u * 0.03, -0.24 - u * 0.012]; q.hr = 0.07 * u; q.hp = 0.03 * Math.sin(t * 6); q.lean = -0.03; }],
    say2: [2.6, (t, q) => { const u = Math.sin(t * 2.7); q.l = [-0.14, 0.4 + u * 0.03, -0.235]; q.r = [0.14, 0.4 - u * 0.03, -0.235]; q.hy = 0.1 * u; q.hp = 0.03 * Math.sin(t * 5.4); }],
    heart: [2.8, (t, q) => { q.r = [-0.012, 0.435 + Math.sin(t * 2.4) * 0.004, -0.165]; q.l = [-0.04, 0.4, -0.175]; q.hp = -0.13; q.hr = 0.1; }],
    plead: [3.0, (t, q) => { const u = Math.sin(t * 8) * 0.006; q.l = [-0.014, 0.44 + u, -0.215]; q.r = [0.018, 0.44 + u, -0.215]; q.lean = -0.1; q.hp = 0.14; q.hr = 0.07; }],
    point: [2.2, (t, q) => { const u = smoothstep(0, 0.35, t); q.r = [0.12, 0.33 + 0.16 * u, -0.14 - 0.14 * u]; q.hy = -0.1; q.lean = -0.05 * u; }],
    hush: [2.4, (t, q) => { q.r = [0.045, 0.52, -0.29]; q.l = [-0.09, 0.37, -0.21]; q.lean = -0.08; q.hp = -0.06; q.hy = Math.sin(t * 2.6) * 0.16; }],
    alarm: [1.6, (t, q) => { const u = Math.exp(-t * 2.4); q.l = [-0.1, 0.47 + 0.04 * u, -0.24]; q.r = [0.1, 0.48 + 0.04 * u, -0.24]; q.lean = 0.1 * u; q.sq = 0.03 * u; q.hp = 0.1 * u; }],
    no: [2.0, (t, q) => { q.hy = Math.sin(t * 7) * 0.2 * (1 - smoothstep(1.3, 2, t)); q.hp = -0.06; q.l = [-0.08, 0.38, -0.21]; q.r = [0.08, 0.38, -0.21]; }],
    shrug: [2.0, (t, q) => { const u = Math.sin(clamp(t / 1.9, 0, 1) * Math.PI); q.l = [-0.17 - 0.02 * u, 0.37 + 0.06 * u, -0.17]; q.r = [0.17 + 0.02 * u, 0.37 + 0.06 * u, -0.17]; q.hr = 0.13 * u; q.up = 0.012 * u; }],
    hurt: [3.2, (t, q) => { q.l = [-0.02, 0.38, -0.17]; q.r = [0.06, 0.4, -0.165]; q.lean = -0.14; q.hp = -0.26; q.hr = -0.08; }],
    // --- afraid of him: folded in on herself, shaking
    cower: [99, (t, q) => { const w = Math.sin(t * 37) * 0.004, pk = smoothstep(2.6, 2.9, t % 4.6) * (1 - smoothstep(3.7, 4.1, t % 4.6)); q.l = [-0.05 + w, 0.45, -0.2]; q.r = [0.055 + w, 0.455, -0.2]; q.sq = -0.03; q.lean = -0.1; q.hp = -0.16 + pk * 0.26; q.hy = Math.sin(t * 1.3) * 0.1 * pk + w * 2; q.roll = w; }]
  },
  play(name) { const A = this.ACTS[name]; if (A) this.act = { name, t: 0, d: A[0], f: A[1] }; },
  tick(dt) {
    const D = Cast.doll, M = Monster, c = Dialogue.current, mine = c && c.speaker === 'MARIGOLD', talk = mine && Dialogue.chars < c.text.length;
    const danger = !!(M && M.active && M.visible && !M.inVent && V3.dist(M.pos, Player.body.pos) < 16), o = this.o;
    this.t += dt; if (this.act) { this.act.t += dt; if (this.act.t > this.act.d) this.act = null; }
    // ---- the words choose the hands
    if (danger) { if (!this.act || this.act.name !== 'cower') this.play('cower'); } else if (this.act && this.act.name === 'cower') this.act = null;
    if (mine && this.line !== c) {
      this.line = c; this.said++; const x = c.text;
      if (!danger) this.play(/whisper|quiet|shh|hush|listen/i.test(x) ? 'hush' : /please|help|promise|come back/i.test(x) ? 'plead' : /sorry|friend|family|love|remember|thank/i.test(x) ? 'heart' : /^no\b|never|don't|can't|not /i.test(x) ? 'no' : /there|look|that way|behind|up |down /i.test(x) ? 'point' : /!/.test(x) ? 'alarm' : /\?/.test(x) ? (x.length % 2 ? 'tilt' : 'shrug') : /hurt|broke|dark|alone|died|dead/i.test(x) ? 'hurt' : x.length % 2 ? 'say1' : 'say2');
    } else if (talk && !this.act) this.play(['say1', 'say2', 'tilt', 'clasp'][(this.said + Math.floor(this.t)) % 4]);
    if (!mine) this.line = null;
    if (!this.act && (this.next -= dt) < 0) { this.next = 3.5 + gameRng() * 5; this.play(['clasp', 'cheek', 'smooth', 'tug', 'look', 'tilt', 'clasp'][Math.floor(gameRng() * 7)]); }
    // ---- the hood: up whenever he may be about; down for you, now and then, when she has something to say
    this.quiet = mine ? 0 : this.quiet + dt;
    if (danger) this.want = 1; else if (mine && this.quiet === 0 && this.said % 3 === 1 && this.want === 1 && c.text.length > 40) { this.want = 0; } else if (this.quiet > 14) this.want = 1;
    const to = this.force !== null ? this.force : this.want, was = this.h; this.h = to > this.h ? Math.min(to, this.h + dt / 1.15) : Math.max(to, this.h - dt / 1.0);
    if ((was > 0.5) !== (this.h > 0.5)) this.bounce = 1; this.bounce = damp(this.bounce, 0, 5, dt);
    // ---- toward the pose, never a snap
    const q = { lean: 0, roll: 0, tw: 0, hy: 0, hp: 0, hr: 0, sq: 0, up: 0 }, ck = !this.bare(), br = Math.sin(this.t * 1.5), rest = ck ? [0.14, 0.3, -0.215] : [0.2, 0.325, -0.055];
    q.l = [-rest[0], rest[1] + br * 0.003, rest[2]]; q.r = [rest[0], rest[1] + br * 0.003, rest[2]];
    if (this.act) this.act.f(this.act.t, q);
    // (both hands go up to the brim, take hold and carry it back over her head, or forward again)
    const k = this.h, mv = k > 0.001 && k < 0.999; let sp = 7;
    if (mv) { const g = to < 0.5 ? 1 - k : k, a = 1 - k, near = to < 0.5 ? smoothstep(0, 0.3, g) * (1 - smoothstep(0.88, 1, g)) : smoothstep(0, 0.25, g) * (1 - smoothstep(0.85, 1, g)), y = 0.7 + 0.2 * Math.sin(Math.min(1, a * 1.25) * 2.4) - 0.17 * smoothstep(0.55, 1, a), z = -0.25 + 0.36 * a; q.l = [lerp(q.l[0], -0.19, near), lerp(q.l[1], y, near), lerp(q.l[2], z, near)]; q.r = [lerp(q.r[0], 0.19, near), lerp(q.r[1], y - 0.03, near), lerp(q.r[2], z, near)]; q.hp = -0.14 * near; q.hy = 0; sp = 15; }
    if (this.reach) { if (this.reach.l) q.l = this.reach.l; if (this.reach.r) q.r = this.reach.r; sp = 14; }
    for (let i = 0; i < 3; i++) { this.L[i] = damp(this.L[i], q.l[i], sp, dt); this.R[i] = damp(this.R[i], q.r[i], sp, dt); }
    for (const n in o) o[n] = damp(o[n], q[n], 7, dt);
    // a broken voice box: now and then her head ticks, and it spits a spark
    this.gl = damp(this.gl, 0, 9, dt); this.spark -= dt * (talk ? 3 : 1);
    if (this.spark < 0) { this.spark = 5 + gameRng() * 9; this.gl = 1; this.spit = true; }
    // the eye: it finds you, wanders, comes back
    if ((this.sac -= dt) < 0) { this.sac = 0.5 + gameRng() * 2.2; const w = gameRng() < 0.6 ? 0 : 1; this.sx = (gameRng() - 0.5) * (0.06 + w * 0.5); this.sy = (gameRng() - 0.5) * (0.04 + w * 0.24); }
  },
  // one limb: from a to b in her own space, its -y along the way, the thumb's side (-z) toward `th`
  bone(name, mat, a, b, th, k, w) {
    const it = RenderQueue.push(name, mat); if (!it) return null; let yx = a[0] - b[0], yy = a[1] - b[1], yz = a[2] - b[2]; const l = Math.hypot(yx, yy, yz) || 1; yx /= l; yy /= l; yz /= l;
    const d = th[0] * yx + th[1] * yy + th[2] * yz; let zx = yx * d - th[0], zy = yy * d - th[1], zz = yz * d - th[2]; const q = Math.hypot(zx, zy, zz) || 1; zx /= q; zy /= q; zz /= q;
    const n = this.n; n[0] = (yy * zz - yz * zy) * w; n[1] = (yz * zx - yx * zz) * w; n[2] = (yx * zy - yy * zx) * w; n[3] = 0; n[4] = yx * k; n[5] = yy * k; n[6] = yz * k; n[7] = 0; n[8] = zx * w; n[9] = zy * w; n[10] = zz * w; n[11] = 0; n[12] = a[0]; n[13] = a[1]; n[14] = a[2]; n[15] = 1;
    M4.multiply(it.model, this.m, n); return it;
  },
  draw(D) {
    if (!Sculpt.ready('po_head')) return;
    const T = Game.time, dt = clamp(T - this.last, 0, 0.1); if (this.last < 0 || T < this.last || T - this.last > 1.5) { this.last = T; this.tick(1 / 60); } else if (dt > 0) { this.last = T; this.tick(dt); }
    const R = RenderQueue, o = this.o, p = D.pos, m = this.m, hm = this.hm, n = this.n, ck = !this.bare(), h = ck ? this.h : 0, up = ck && h > 0.5, loose = p[0] === 0 && p[1] === 0 && p[2] === 0;
    const push = (name, mat, M, r, g, b) => { const it = R.push(name, mat); if (it) { it.model.set(M); if (r !== undefined) { it.tint[0] = r; it.tint[1] = g; it.tint[2] = b; } } return it; };
    // ---- her body: leaning from the feet, shifting her weight
    const sway = Math.sin(this.t * 0.9) * 0.012, s = 1 + o.sq + Math.sin(this.t * 1.5) * 0.0025; M4.compose(m, p[0], p[1], p[2], D.yaw + o.tw, o.lean, o.roll + sway, 1 - (s - 1) * 0.5, s, 1 - (s - 1) * 0.5);
    push('po_blue', MAT.dollCloth, m, 1.0, 1.15, 1.9); push('po_skirt', MAT.dollDress, m, 0.84, 0.82, 0.8);
    for (const x of [-1, 1]) { M4.compose(n, x * 0.055, 0, x * 0.006, -x * 0.16, 0, 0, 1, 1, 1); M4.multiply(n, m, n); push('po_leg', MAT.rubber, n); }
    // ---- arms
    for (const x of [-1, 1]) {
      const A = V3.set(this.a, x * 0.084, 0.462 + o.up, -0.012), B = V3.copy(this.b, x < 0 ? this.L : this.R), hi = B[1] > 0.45; Bones.knee(this.c, A, B, 0.104, 0.09, V3.set(this.d, x * 1.0, hi ? -0.55 : -0.3, hi ? 0.25 : 0.5));
      const th = V3.set(this.d, -x * 0.35, 0.8, -0.6); let it = this.bone('po_uarm', MAT.clothCream, A, this.c, V3.set(this.e, 0, 0.2, -1), 0.82, 0.8); if (it) it.tint[0] = it.tint[1] = it.tint[2] = 0.68;
      it = this.bone(x > 0 ? 'po_farmr' : 'po_farml', MAT.clothCream, this.c, B, th, 0.82, 0.8); if (it) it.tint[0] = it.tint[1] = it.tint[2] = 0.68;
    }
    if (ck) push('po_cloak', MAT.dollCloth, m);
    // ---- her head on its neck, a little to one side the way it always is
    const tick = this.gl > 0.05 ? Math.sin(T * 71) * this.gl * 0.07 : 0, hy = D.headYaw - o.tw + o.hy, hp = D.headPitch + o.hp - o.lean * 0.6, hr = 0.05 + o.hr + tick - o.roll;
    M4.compose(n, 0, 0.51 + o.up, -0.004, hy, hp, hr, 1, 1, 1); M4.multiply(hm, m, n); V3.set(this.a, 0, 0.236, -0.008); M4.transformPoint(this.b, hm, this.a); hm[12] = this.b[0]; hm[13] = this.b[1]; hm[14] = this.b[2];
    push('po_head', MAT.dollSkin, hm);
    // the eye turns to you if it can
    const E = V3.set(this.a, -0.0776, -0.044, -0.151); M4.transformPoint(this.b, hm, E); V3.copy(D.eyePos, this.b); let ex = this.sx, ey = this.sy;
    if (!loose) { const c = Player.cam.eye, dx = c[0] - this.b[0], dy = c[1] - this.b[1], dz = c[2] - this.b[2], lx = dx * hm[0] + dy * hm[1] + dz * hm[2], ly = dx * hm[4] + dy * hm[5] + dz * hm[6], lz = dx * hm[8] + dy * hm[9] + dz * hm[10]; if (lz < 0) { ex += clamp(Math.atan2(-lx, -lz), -0.42, 0.42); ey += clamp(Math.atan2(ly, Math.hypot(lx, lz)), -0.3, 0.3); } }
    this.ex = damp(this.ex, clamp(ex, -0.45, 0.45), 18, 1 / 60); this.ey = damp(this.ey, clamp(ey, -0.32, 0.32), 18, 1 / 60);
    M4.compose(n, E[0], E[1], E[2], this.ex, this.ey, 0, 1, 1, 1); M4.multiply(n, hm, n); let it = push('po_eye', MAT.tileWhite, n, 0.86, 0.8, 0.78); it = push('po_iris', MAT.enamel, n, 0.1, 0.33, 0.4); if (it) { const g = up ? 1 : 0.5; it.castShadow = false; it.emis[0] = 0.014 * g; it.emis[1] = 0.1 * g; it.emis[2] = 0.13 * g; }
    // one small round glint, high on the glass, that stays put while the eye moves under it
    V3.set(this.a, E[0] - 0.0165, E[1] + 0.021, E[2] - 0.0495); M4.transformPoint(this.b, hm, this.a); it = RenderQueue.trs('sphereLow', MAT.screen, this.b[0], this.b[1], this.b[2], 0, 0, 0, 0.0052, 0.0052, 0.0052, false); if (it) { it.tint[0] = it.tint[1] = it.tint[2] = 1; it.emis[0] = 0.5; it.emis[1] = 0.56; it.emis[2] = 0.6; }
    const own = this.t % 4.7, bl = Math.max(D.blink || 0, own < 0.17 ? 1 - Math.abs(own - 0.085) / 0.085 : 0, h > 0 && h < 1 ? 0.35 : 0); M4.compose(n, E[0], E[1], E[2], 0, this.ey * 0.55 - 0.86 * bl - 0.05, 0, 1, 1, 1); M4.multiply(n, hm, n); push('po_lid', MAT.dollSkin, n);
    // ---- hair and hood. Up: only what is tucked in shows. On its way: the hood turns back about her ears, and the hair
    // springs out as it clears her crown
    if (up) {
      const a = 1 - smoothstep(0.5, 1, h), z = 1 - 0.12 * a; push('po_hairin', MAT.dollHair, hm, 1.0, 1.55, 0.85);
      M4.compose(n, 0, 0.1 * a, 0.09 * a, 0, 0.95 * a + 0.02 * this.bounce * Math.sin(T * 20), 0, z, z, z); M4.multiply(n, hm, n); push('po_hood', MAT.dollCloth, n);
    } else {
      const j = this.bounce, z = 1 - 0.13 * j; M4.compose(n, 0, 0, 0, 0.05 * Math.sin(T * 14) * j - clamp(o.hy * 0.05, -0.05, 0.05), 0, 0.03 * Math.sin(T * 11) * j + 0.006 * Math.sin(this.t * 1.1), z, z, z); M4.multiply(n, hm, n); push('po_hair', MAT.dollHair, n, 1.0, 1.55, 0.85);
      if (ck) { const a = 1 - smoothstep(0, 0.5, h) * 0.35, y = 0.05 * (1 - a) * 3; M4.compose(n, 0, y, 0.02 * (1 - a), hy * 0.25, 0, 0, a, 1 + (1 - a) * 0.8, a); n[13] += 0.51 * (1 - 1 - (1 - a) * 0.8); M4.multiply(n, m, n); push('po_hoodd', MAT.dollCloth, n); }
    }
    // ---- an orange spark out of the hole in her cheek
    if (this.spit && !loose) { this.spit = false; V3.set(this.a, 0.09, -0.15, -0.16); M4.transformPoint(this.b, hm, this.a); Particles.burst(this.b, 3, 'spark'); Lights.pulse(this.b, 1.0, 0.45, 0.12, 1.1, 0.5, 0.16, 0); }
  }
};
if (typeof Cast !== 'undefined') Cast.submitDoll = function () { Posie.draw(this.doll); };
