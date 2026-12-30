// =====================================================================================
// MR. MORSEL'S ELECTRIC BAT. A baseball for a handle, a ribbed rubber neck, a toothed collar, a barrel covered in
// little steel scales, a battery strapped to its side with a slotted strap, red and yellow wire looped round the lot,
// a rusted drum, a rod, and a claw with two brass-lined prongs.
//   He leans on it like a cane; he jabs with the prongs; it wakes dead machinery, clears gel and, once or twice, you.
//   After the Prototype's claw comes down on it there are only the pieces.
// The model is in parts so that it can come apart: ball, grip (+ scales), pack (+ caps), head, and the torn ends.
// Its own space: metres, the ball's centre at 0, the bat running down -y to the prong tips at -BAT_LEN, the battery on
// its +x side and the strap and wires on its -z side.
// Source: [ASSUMED] sampled by eye from the user's reference render 355 (baseball #cdb893, scales gunmetal, caps yellow-green #a8a32c, emblem teal
// #2aa88c on ochre, wires red #c23a22 and yellow #d9b81e, everything steel rusted at the edges).
// =====================================================================================
const BAT_LEN = 0.56;
const BAT = { ball: 0.061, barrel: 0.0405, tint: { ball: [0.56, 0.44, 0.29], scales: [0.15, 0.15, 0.165], caps: [0.6, 0.64, 0.1], bright: [0.8, 0.74, 0.62], iron: [0.125, 0.108, 0.1], box: [0.036, 0.042, 0.06] } };

(() => {
  const PI = Math.PI, TAU = PI * 2;
  // a point on the barrel: s down the bat, a round it (0 = the battery's side, -90 degrees = the front), r out
  const at = (s, deg, r) => { const a = deg * PI / 180; return [Math.cos(a) * r, -s, Math.sin(a) * r]; };
  // a smooth line through points
  const smooth = (P, n) => { const o = [], N = P.length; for (let i = 0; i < N - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(N - 1, i + 2)]; for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; o.push([0, 1, 2].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3))); } } o.push(P[N - 1]); return o; };
  const M = (x, y, z, yw, pt, rl) => M4.compose(M4.create(), x, y, z, yw || 0, pt || 0, rl || 0, 1, 1, 1);
  // a solid turned on a lathe down the bat: [s, radius] pairs, crisp edges
  const turned = (b, prof, m, seg, wob) => {
    for (let i = 0; i < prof.length - 1; i++) {
      const [s0, r0] = prof[i], [s1, r1] = prof[i + 1], dr = r1 - r0, ds = s1 - s0, l = Math.hypot(dr, ds) || 1, nr = ds / l, ny = dr / l, base = b.vertCount();
      for (let k = 0; k <= seg; k++) { const a = k / seg * TAU, c = Math.cos(a), s = Math.sin(a), w = wob ? 1 + wob * Math.sin(a * 5 + s0 * 90) * Math.sin(a * 11 + 1) : 1; b.vert(c * r0 * w, -s0, s * r0 * w, c * nr, ny, s * nr, m); b.vert(c * r1 * w, -s1, s * r1 * w, c * nr, ny, s * nr, m); }
      for (let k = 0; k < seg; k++) { const q = base + k * 2; b.tri(q, q + 2, q + 3); b.tri(q, q + 3, q + 1); }
    }
  };
  // a box with its edges taken off, turned by a matrix
  const block = (b, x, y, z, hx, hy, hz, e, m0, mx, edge) => {
    let m = m0;
    const p = V3.create(), q = V3.create(), n = V3.create(), put = (P, N) => { V3.set(q, x + P[0], y + P[1], z + P[2]); if (mx) { M4.transformPoint(p, mx, q); n[0] = mx[0] * N[0] + mx[4] * N[1] + mx[8] * N[2]; n[1] = mx[1] * N[0] + mx[5] * N[1] + mx[9] * N[2]; n[2] = mx[2] * N[0] + mx[6] * N[1] + mx[10] * N[2]; } else { V3.copy(p, q); V3.set(n, N[0], N[1], N[2]); } return b.vert(p[0], p[1], p[2], n[0], n[1], n[2], m); };
    const H = [hx, hy, hz], face = (P, N) => { const a = P.map(v => put(v, N)), u = [0, 1, 2].map(i => P[1][i] - P[0][i]), w = [0, 1, 2].map(i => P[2][i] - P[0][i]), c = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], f = c[0] * N[0] + c[1] * N[1] + c[2] * N[2] > 0; for (let i = 1; i < P.length - 1; i++) f ? b.tri(a[0], a[i], a[i + 1]) : b.tri(a[0], a[i + 1], a[i]); };
    for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { const j = (i + 1) % 3, k = (i + 2) % 3, N = [0, 0, 0]; N[i] = s; face([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, w]) => { const P = [0, 0, 0]; P[i] = s * H[i]; P[j] = u * (H[j] - e); P[k] = w * (H[k] - e); return P; }), N); }
    if (edge !== undefined) m = edge;
    const r = Math.SQRT1_2; for (let i = 0; i < 3; i++) for (const s of [-1, 1]) for (const t of [-1, 1]) { const j = (i + 1) % 3, k = (i + 2) % 3, N = [0, 0, 0]; N[j] = s * r; N[k] = t * r; const P = (u, a, c) => { const o = [0, 0, 0]; o[i] = u * (H[i] - e); o[j] = s * (H[j] - a); o[k] = t * (H[k] - c); return o; }; face([P(-1, 0, e), P(1, 0, e), P(1, e, 0), P(-1, e, 0)], N); }
    const c = 1 / Math.sqrt(3); for (const s of [-1, 1]) for (const t of [-1, 1]) for (const u of [-1, 1]) face([[s * hx, t * (hy - e), u * (hz - e)], [s * (hx - e), t * hy, u * (hz - e)], [s * (hx - e), t * (hy - e), u * hz]], [s * c, t * c, u * c]);
  };
  const join = (b, extra) => { const g = Tailor.make(); g.add(b.finish()); extra(g); return g.mesh(); };
  // a cup-headed screw with a cross in it, facing n
  const screw = (g, c, n, r, m, dark) => { g.disc(c, n, r, r * 0.55, m); const q = V3.normalize([0, 0, 0], n), u = Math.abs(q[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], d = u[0] * q[0] + u[1] * q[1] + u[2] * q[2], x = V3.normalize([0, 0, 0], [u[0] - q[0] * d, u[1] - q[1] * d, u[2] - q[2] * d]), y = [q[1] * x[2] - q[2] * x[1], q[2] * x[0] - q[0] * x[2], q[0] * x[1] - q[1] * x[0]], h = r * 0.55; for (const w of [x, y]) g.tube([-1, 1].map(s => [0, 1, 2].map(i => c[i] + q[i] * h + w[i] * s * r * 0.62)), r * 0.13, dark, false, 4); };

  const parts = {
    // the baseball: its two-piece cover (the seam's own curve), and a chevron of red stitches all the way round it
    bat_ball: () => {
      const b = makeMeshBuilder(), R = BAT.ball; b.sphere(0, 0, 0, R, 40, 28, -1);
      return join(b, g => {
        const A = 0.72, B = 0.28, C = 2 * Math.sqrt(A * B), P = t => [A * Math.cos(t) + B * Math.cos(3 * t), A * Math.sin(t) - B * Math.sin(3 * t), C * Math.sin(2 * t)];
        const out = (p, k) => { const l = Math.hypot(p[0], p[1], p[2]); return [p[0] / l * R * k, p[1] / l * R * k, p[2] / l * R * k]; }, line = [];
        for (let i = 0; i < 120; i++) line.push(out(P(i / 120 * TAU), 0.9935)); g.tube(line, 0.0011, MAT.wood, true, 5);
        for (let i = 0; i < 84; i++) {
          const t = i / 84 * TAU, p = P(t), q = P(t + 0.01), d = V3.normalize([0, 0, 0], [q[0] - p[0], q[1] - p[1], q[2] - p[2]]), n = V3.normalize([0, 0, 0], p), s = [n[1] * d[2] - n[2] * d[1], n[2] * d[0] - n[0] * d[2], n[0] * d[1] - n[1] * d[0]];
          for (const w of [-1, 1]) g.tube([0, 1].map(k => out([0, 1, 2].map(j => p[j] + s[j] * w * (0.012 + k * 0.1) - d[j] * k * 0.062), k ? 0.996 : 1.004)), 0.00125, MAT.rubberRed, false, 5);
        }
      });
    },
    // the scales: rows of small domed plates, each overlapping the row under it
    bat_scales: () => {
      const b = makeMeshBuilder(), rows = 27, cols = 32, s0 = 0.134, s1 = 0.302, ps = (s1 - s0) / rows, pa = TAU / cols, R = BAT.barrel, K = 7;
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        const s = s0 + (j + 0.5) * ps, a = (i + (j % 2) * 0.5) * pa, w = R * pa * 0.53, h = ps * 0.86, dent = SDF.hash3(i, j, 3), out = R + 0.0007 + dent * 0.0004, ca = Math.cos(a), sa = Math.sin(a), c = b.vert(ca * (out + 0.0011), -s, sa * (out + 0.0011), ca, 0.05, sa, -1);
        for (let k = 0; k <= K; k++) { const q = k / K * TAU, x = Math.cos(q), y = Math.sin(q), aa = a + x * w / R, rr = out - 0.0006 + y * 0.0004, n = V3.normalize([0, 0, 0], [Math.cos(aa) - Math.sin(aa) * x * 0.75, y * 0.7, Math.sin(aa) + Math.cos(aa) * x * 0.75]); b.vert(Math.cos(aa) * rr, -s + y * h, Math.sin(aa) * rr, n[0], n[1], n[2], -1); }
        for (let k = 0; k < K; k++) b.tri(c, c + 1 + k + 1, c + 1 + k);
      }
      return b.finish();
    },
    // the grip: the ribbed neck, the toothed collar with its rusted band, the barrel under the scales, and the wires
    bat_grip: () => {
      const b = makeMeshBuilder(), neck = [[0.05, 0.0]]; for (let i = 0; i < 5; i++) neck.push([0.052 + i * 0.0075, 0.024 + i * 0.0012], [0.0555 + i * 0.0075, 0.0265 + i * 0.0012], [0.0575 + i * 0.0075, 0.0265 + i * 0.0012], [0.059 + i * 0.0075, 0.0235 + i * 0.0012]);
      turned(b, neck, MAT.rubber, 28);
      turned(b, [[0.131, BAT.barrel - 0.0009], [0.305, BAT.barrel - 0.0009]], MAT.rubber, 32);
      return join(b, g => {
        const w = 0.0036, r = BAT.barrel;
        // round the barrel under the strap, in long loose loops
        g.tube(smooth([at(0.150, 48, r - 0.004), at(0.152, 15, r + 0.006), at(0.157, -35, r + 0.006), at(0.163, -80, r + 0.0075), at(0.173, -122, r + 0.007), at(0.186, -142, r + 0.007), at(0.2, -138, r + 0.009), at(0.208, -110, r + 0.012), at(0.212, -72, r + 0.0125), at(0.221, -48, r + 0.0095), at(0.234, -44, r + 0.0085), at(0.248, -66, r + 0.0095), at(0.259, -100, r + 0.011), at(0.272, -134, r + 0.0095), at(0.285, -150, r + 0.006), at(0.293, -146, r - 0.004)], 7), w, MAT.rubberRed, false, 8);
        g.tube(smooth([at(0.162, 52, r - 0.004), at(0.164, 10, r + 0.006), at(0.169, -40, r + 0.0065), at(0.176, -86, r + 0.0085), at(0.188, -120, r + 0.009), at(0.199, -118, r + 0.0145), at(0.203, -92, r + 0.018), at(0.206, -62, r + 0.0145), at(0.216, -38, r + 0.0065), at(0.23, -32, r + 0.0065), at(0.24, -52, r + 0.01), at(0.252, -92, r + 0.0175), at(0.268, -138, r + 0.0195), at(0.283, -166, r + 0.012), at(0.292, -164, r - 0.004)], 7), w, MAT.toyYellow, false, 8);
        // the ferrules they go in by
        for (const [s, d] of [[0.293, -146], [0.292, -164]]) g.disc(at(s, d, r - 0.0005), at(0, d, 1), 0.006, 0.0028, MAT.copper);
      });
    },
    // the toothed collar with its rusted band
    bat_collar: () => {
      const b = makeMeshBuilder();
      turned(b, [[0.087, 0.02], [0.087, 0.046], [0.0885, 0.0475], [0.105, 0.0475], [0.107, 0.044]], -1, 40, 0.006); turned(b, [[0.107, 0.044], [0.109, 0.044], [0.1105, 0.0478], [0.113, 0.0478]], -1, 40, 0.006);
      turned(b, [[0.129, 0.0478], [0.131, 0.0478], [0.1325, 0.0465], [0.1325, 0.04]], -1, 40, 0.006);
      for (let i = 0; i < 30; i++) { const a = i / 30 * TAU; block(b, 0, 0, 0, 0.0026, 0.0078, 0.0028, 0.0008, -1, M(Math.cos(a) * 0.0486, -0.097, Math.sin(a) * 0.0486, -a)); }
      return b.finish();
    },
    // what the rust has got into: the collar's band and the drum's shoulder (its own colours: no tint on it)
    bat_rust: () => { const b = makeMeshBuilder(); turned(b, [[0.1115, 0.0478], [0.1125, 0.0484], [0.1295, 0.0484], [0.1305, 0.0478]], MAT.rustIron, 40, 0.006); return b.finish(); },
    bat_rust2: () => { const b = makeMeshBuilder(); turned(b, [[0.3035, 0.0505], [0.3045, 0.0516], [0.3155, 0.0516], [0.3165, 0.0508]], MAT.rustIron, 44, 0.008); return b.finish(); },
    // the battery: its dark case, the strap over it with its slots and its screw, the catch, the badge, two loops of wire
    bat_pack: () => {
      const b = makeMeshBuilder(), cx = 0.0785;
      // the badge: an ochre lozenge and a teal hourglass lying across it
      const X = cx + 0.0352, flat = (P, x, h, m) => { const c = P.reduce((q, p) => [q[0] + p[0] / P.length, q[1] + p[1] / P.length], [0, 0]), top = P.map(p => b.vert(x + h, p[0], p[1], 1, 0, 0, m)); for (let i = 1; i < P.length - 1; i++) { const u = [P[i][0] - P[0][0], P[i][1] - P[0][1]], v = [P[i + 1][0] - P[0][0], P[i + 1][1] - P[0][1]]; u[0] * v[1] - u[1] * v[0] > 0 ? b.tri(top[0], top[i], top[i + 1]) : b.tri(top[0], top[i + 1], top[i]); } for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; let n = [p[1] - q[1], q[0] - p[0]]; const l = Math.hypot(n[0], n[1]) || 1, f = n[0] * ((p[0] + q[0]) / 2 - c[0]) + n[1] * ((p[1] + q[1]) / 2 - c[1]) > 0 ? 1 : -1; n = [n[0] / l * f, n[1] / l * f]; const k = [[x, p], [x, q], [x + h, q], [x + h, p]].map(([z, w]) => b.vert(z, w[0], w[1], 0, n[0], n[1], m)); f > 0 ? (b.tri(k[0], k[2], k[1]), b.tri(k[0], k[3], k[2])) : (b.tri(k[0], k[1], k[2]), b.tri(k[0], k[2], k[3])); } };
      const y0 = -0.256; flat([[y0 + 0.027, 0], [y0, 0.027], [y0 - 0.027, 0], [y0, -0.027]], X, 0.0022, MAT.paint);
      for (const s of [-1, 1]) flat([[y0, 0], [y0 + s * 0.0215 + 0.006, 0.0215], [y0 + s * 0.0215 - 0.006, -0.0215]], X + 0.0021, 0.0022, MAT.toyMint);
      // the catch on the end cap
      block(b, cx + 0.004, -0.327, -0.0405, 0.0115, 0.0165, 0.0035, 0.001, MAT.rubber); block(b, cx + 0.004, -0.321, -0.0445, 0.0075, 0.006, 0.003, 0.001, MAT.steel); block(b, cx + 0.004, -0.336, -0.0445, 0.0095, 0.003, 0.0035, 0.001, MAT.steel);
      return join(b, g => {
        const R = BAT.barrel + 0.0052, a = -1.72; screw(g, [Math.cos(a) * (R + 0.0002), -0.2075, Math.sin(a) * (R + 0.0002)], [Math.cos(a), 0, Math.sin(a)], 0.0062, MAT.copper, MAT.rubber);
        // the wires out of the top cap, looping back down into the collar
        g.tube(smooth([[cx + 0.012, -0.112, -0.012], [cx + 0.013, -0.092, -0.014], [cx + 0.004, -0.074, -0.02], [cx - 0.016, -0.071, -0.028], [cx - 0.031, -0.088, -0.034], [cx - 0.037, -0.113, -0.036], [cx - 0.04, -0.137, -0.03], [cx - 0.045, -0.144, -0.02]], 8), 0.0036, MAT.toyYellow, false, 8);
        g.tube(smooth([[cx + 0.004, -0.112, 0.014], [cx + 0.004, -0.098, 0.012], [cx - 0.008, -0.088, 0.004], [cx - 0.024, -0.091, -0.006], [cx - 0.033, -0.108, -0.014], [cx - 0.038, -0.135, -0.016], [cx - 0.045, -0.142, -0.01]], 8), 0.0036, MAT.rubberRed, false, 8);
        for (const s of [-1, 1]) g.disc([cx + 0.006, -0.262, s * 0.0373], [0, 0, s], 0.0036, 0.002, MAT.chrome);
      });
    },
    // the battery's dark case, its edges worn to grey
    bat_case: () => { const b = makeMeshBuilder(), cx = 0.0785; block(b, cx, -0.23, 0, 0.0345, 0.088, 0.0355, 0.0016, -1, null, MAT.vest); for (const s of [-1, 1]) block(b, cx, -0.23, s * 0.0362, 0.0225, 0.07, 0.0012, 0.0008, -1); return b.finish(); },
    // the strap over it
    bat_strap: () => {
      const cx = 0.0785, g = Tailor.make();
      // over the case, down its front, across the barrel to a point: three slots, a screw, one slot more
      const R = BAT.barrel + 0.0052, path = smooth([[cx + 0.0362, 0, 0.041], [cx + 0.0368, 0, 0.0], [cx + 0.0364, 0, -0.0375], [cx + 0.031, 0, -0.0405], [cx + 0.003, 0, -0.0432], [0.047, 0, -0.0452], [0.026, 0, -0.0478], [0.008, 0, -R - 0.0012], [-0.012, 0, -R + 0.0008], [-0.0285, 0, -0.0362], [-0.0405, 0, -0.0215]], 8), n = path.length - 1, hw = 0.0142;
      const pt = v => { const f = v * n, i = Math.min(n - 1, Math.floor(f)), t = f - i, a = path[i], c = path[i + 1]; return [a[0] + (c[0] - a[0]) * t, 0, a[2] + (c[2] - a[2]) * t]; };
      const y = v => -0.183 - v * 0.034, hole = v => ({ u: 0.5, v, ru: 0.27, rv: 0.02 });
      g.sheet({ nu: 20, nv: 110, thick: 0.0028, hole: [0.43, 0.487, 0.544, 0.875].map(hole), at: (u, v, o) => { const p = pt(v), w = hw * (v > 0.93 ? 1 - (v - 0.93) / 0.07 * 0.92 : 1); o[0] = p[0]; o[1] = y(v) + (0.5 - u) * 2 * w; o[2] = p[2]; return o; }, mat: () => MAT.paintMetal });
      return g.mesh();
    },
    // the pack's four painted end blocks
    bat_caps: () => { const b = makeMeshBuilder(), cx = 0.0785; for (const y of [-0.136, -0.324]) for (const s of [-1, 1]) block(b, cx + 0.0002, y, s * 0.0202, 0.0385, 0.0262, 0.0194, 0.0016, -1); return b.finish(); },
    // the head: the rusted drum, the rod, the clamp with its ribs and cross-block, and the two prongs
    bat_head: () => {
      const b = makeMeshBuilder(), prof = [[0.303, 0.03], [0.303, 0.0498], [0.3045, 0.0512], [0.333, 0.0512], [0.3345, 0.0495], [0.337, 0.0495], [0.3385, 0.052], [0.364, 0.052], [0.3665, 0.0495], [0.3665, 0.017], [0.3635, 0.0165]];
      turned(b, prof, -1, 44, 0.008);
      for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; block(b, 0, 0, 0, 0.0011, 0.006, 0.0022, 0.0005, -1, M(Math.cos(a) * 0.052, -0.357, Math.sin(a) * 0.052, -a)); }
      turned(b, [[0.366, 0.0165], [0.3695, 0.0165], [0.3695, 0.012]], -1, 16);
      // the clamp's body, square, with two ribs over it and a bolt each side
      block(b, 0, -0.424, 0, 0.0195, 0.0225, 0.0165, 0.002, -1);
      for (const y of [-0.411, -0.427]) { block(b, 0, y, 0, 0.0222, 0.0028, 0.0192, 0.001, -1); for (const s of [-1, 1]) block(b, s * 0.015, y - 0.001, -0.0195, 0.0024, 0.0042, 0.0022, 0.0008, -1); }
      // the cross-block the jaws hang in: a yoke across x, open through the middle
      block(b, 0, -0.4545, 0, 0.034, 0.0125, 0.0145, 0.002, -1); for (const s of [-1, 1]) { block(b, s * 0.0305, -0.462, 0, 0.0085, 0.0165, 0.019, 0.002, -1); block(b, s * 0.0145, -0.447, -0.0165, 0.006, 0.006, 0.004, 0.001, -1); }
      return join(b, g => {
        for (const s of [-1, 1]) {
          // each prong: a dark arm bowing out and turning in at the end, a brass strip riveted down the inside of it
          const line = smooth([[s * 0.0265, -0.458, 0], [s * 0.031, -0.478, 0], [s * 0.0365, -0.498, 0], [s * 0.0375, -0.516, 0], [s * 0.0325, -0.534, 0], [s * 0.0285, -0.552, 0]], 6), n = line.length - 1;
          const bar = (off, hw, th, m, k0, k1) => g.sheet({ nu: 6, nv: 26, thick: th, flip: s < 0, at: (u, v, o) => { const f = clamp((k0 + (k1 - k0) * v) * n, 0, n - 0.001), i = Math.floor(f), t = f - i, a = line[i], c = line[i + 1], dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy) || 1, w = hw * (1 - 0.35 * smoothstep(0.55, 1, v)); o[0] = a[0] + dx * t - dy / l * off * s * -1; o[1] = a[1] + dy * t + dx / l * off * s * -1; o[2] = (u - 0.5) * 2 * w; return o; }, mat: () => m });
          bar(0.0045, 0.0105, 0.0085, MAT.paintMetal, 0, 0.93);
          for (const k of [0.32, 0.66]) { const p = line[Math.round(k * n)]; g.disc([p[0] + s * 0.0048, p[1], 0], [s, 0.1, 0], 0.0036, 0.002, MAT.paintMetal); }
        }
        for (const s of [-1, 1]) g.disc([0.006, -0.424, s * 0.0166], [0, 0, s], 0.0055, 0.004, MAT.paintMetal);
      });
    },
    // the bright parts: the rod, and the brass strip riveted down the inside of each prong
    bat_bright: () => {
      const b = makeMeshBuilder(); turned(b, [[0.36, 0.0128], [0.418, 0.0128]], MAT.chrome, 8);
      return join(b, g => {
        for (const s of [-1, 1]) {
          const line = smooth([[s * 0.0265, -0.458, 0], [s * 0.031, -0.478, 0], [s * 0.0365, -0.498, 0], [s * 0.0375, -0.516, 0], [s * 0.0325, -0.534, 0], [s * 0.0285, -0.552, 0]], 6), n = line.length - 1;
          const bar = (off, hw, th, m, k0, k1) => g.sheet({ nu: 6, nv: 26, thick: th, flip: s < 0, at: (u, v, o) => { const f = clamp((k0 + (k1 - k0) * v) * n, 0, n - 0.001), i = Math.floor(f), t = f - i, a = line[i], c = line[i + 1], dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy) || 1, w = hw * (1 - 0.35 * smoothstep(0.55, 1, v)); o[0] = a[0] + dx * t - dy / l * off * s * -1; o[1] = a[1] + dy * t + dx / l * off * s * -1; o[2] = (u - 0.5) * 2 * w; return o; }, mat: () => m });
          bar(-0.0042, 0.0062, 0.0028, MAT.toyYellow, 0.08, 1); for (const k of [0.32, 0.66]) { const p = line[Math.round(k * n)]; g.disc([p[0] - s * 0.0066, p[1], 0], [-s, 0, 0], 0.0026, 0.0014, MAT.copper); }
        }
      });
    },
    // what is left where the barrel was cut through: a jagged tin edge, and four wires with their copper showing
    bat_torn: () => {
      const g = Tailor.make(), r = BAT.barrel - 0.0004, tooth = u => 0.012 + 0.017 * Math.abs(Math.sin(u * 23.5)) * (0.4 + 0.6 * SDF.hash3(Math.floor(u * 7.5), 1, 5)) + 0.006 * Math.sin(u * 61);
      g.sheet({ nu: 64, nv: 5, thick: 0.0016, wrap: true, flip: true, at: (u, v, o) => { const a = u * TAU, k = 1 + v * v * 0.13 * Math.sin(a * 3 + 1); o[0] = Math.cos(a) * r * k; o[1] = -0.297 - v * tooth(u); o[2] = Math.sin(a) * r * k; return o; }, mat: () => MAT.rustIron });
      [[0.012, 0.01, MAT.rubberRed, 0.09], [-0.014, 0.008, MAT.toyYellow, 0.115], [0.004, -0.016, MAT.rubberRed, 0.065], [-0.006, -0.008, MAT.toyYellow, 0.05]].forEach(([x, z, m, l], i) => {
        const L = [[x, -0.28, z], [x * 1.3, -0.3 - l * 0.3, z * 1.4], [x * 2.6 + 0.01 * Math.sin(i * 4), -0.3 - l * 0.65, z * 2.3], [x * 3.2, -0.3 - l, z * 3 + 0.012 * Math.cos(i * 3)]], P = smooth(L, 6), e = P[P.length - 1], d = P[P.length - 3]; g.tube(P, 0.0034, m, false, 7);
        for (let k = 0; k < 5; k++) { const a = k * 1.26, s = 0.006; g.tube([e, [e[0] + (e[0] - d[0]) + Math.cos(a) * s, e[1] + (e[1] - d[1]) * 1.2, e[2] + (e[2] - d[2]) + Math.sin(a) * s]], 0.0007, MAT.copper, false, 4); }
      });
      return g.mesh();
    }
  };
  for (const k in parts) { SCULPTS[k] = parts[k]; SCULPT_ORDER.push(k); }
})();

const Bat = {
  m: M4.create(), x: V3.create(), y: V3.create(), z: V3.create(), p: V3.create(), q: V3.create(),
  // where its parts go: `o` the ball's centre, `d` the way the prongs point, `side` roughly the way the battery faces;
  // `lit` how hard the prongs are sparking; `parts` which pieces (all of it when left out)
  draw(o, d, side, lit, parts) {
    const R = RenderQueue, X = this.x, Y = this.y, Z = this.z; V3.set(Y, -d[0], -d[1], -d[2]); V3.normalize(Y, Y);
    const k = side[0] * Y[0] + side[1] * Y[1] + side[2] * Y[2]; V3.set(X, side[0] - Y[0] * k, side[1] - Y[1] * k, side[2] - Y[2] * k); if (V3.len(X) < 0.05) V3.set(X, Y[1], -Y[0], 0.01); V3.normalize(X, X); V3.cross(Z, X, Y);
    basisMatrix(this.m, o, X, Y, Z, 1, 1, 1);
    const put = (mesh, mat, t, tk) => { if (!Sculpt.ready(mesh)) return null; const it = R.push(mesh, mat, true); if (!it) return null; it.model.set(this.m); it.tk = tk || 5; if (t) { it.tint[0] = t[0]; it.tint[1] = t[1]; it.tint[2] = t[2]; } return it; };
    const has = n => !parts || parts.includes(n), T = BAT.tint;
    if (has('grip')) { put('bat_ball', MAT.plastic, T.ball); put('bat_grip', MAT.rubber); put('bat_collar', MAT.paintMetal, T.iron); put('bat_rust', MAT.rustIron, null, 1.6); put('bat_scales', MAT.paintMetal, T.scales); }
    if (has('pack')) { put('bat_pack', MAT.rubber); put('bat_case', MAT.paintMetal, T.box); put('bat_strap', MAT.paintMetal, T.iron); put('bat_caps', MAT.paintMetal, T.caps); }
    if (has('head')) { put('bat_head', MAT.paintMetal, T.iron); put('bat_bright', MAT.chrome, T.bright); put('bat_rust2', MAT.rustIron, null, 1.6); }
    if (parts && has('torn')) put('bat_torn', MAT.rustIron);
    if (lit > 0.02 && has('head')) this.arc(lit);
  },
  // a point in the bat's own space, in the world (after draw)
  point(out, x, y, z) { V3.set(this.q, x, y, z); return M4.transformPoint(out, this.m, this.q); },
  // the spark standing between the prongs: a jagged blue-white thread, redrawn every frame
  arc(k) {
    const R = RenderQueue, a = _batA, b = _batB; let px = -0.027, py = -0.548; const n = 6;
    for (let i = 1; i <= n; i++) {
      const x = -0.027 + 0.054 * i / n, y = i < n ? -0.548 - 0.012 * Math.sin(i / n * Math.PI) + (gameRng() - 0.5) * 0.02 : -0.548, z = i < n ? (gameRng() - 0.5) * 0.016 : 0;
      this.point(a, px, py, this.pz || 0); this.point(b, x, y, z); this.pz = z; px = x; py = y;
      const it = R.seg('cylLow', MAT.screen, a, b, 0.0013 + 0.0012 * k * gameRng(), false); if (it) { it.emis[0] = 0.9 * k; it.emis[1] = 1.35 * k; it.emis[2] = 1.8 * k; }
    }
    this.pz = 0;
  },

  // ---------------------------------------------------------------- in his paw
  broken: false,
  get parts() { return this.broken ? ['grip', 'torn'] : null; },
  // Where the bat is this frame, and where that puts his paws (paw: the left, on it; off: the right, wanted by w `offW`).
  // Standing and walking it is a cane: the prongs stand on the floor beside him and he leans on the ball; each step the
  // tip swings on ahead and is planted again. Running, or when he is waving that paw about, he has it by the barrel. When
  // he has a job for it (P.job: where the prongs go, how far the lunge is) it is in both paws, prongs first
  hold(P, p, yaw, S, bob, Q, dt, still) {
    const B = P.bat || (P.bat = { tip: V3.create(), from: V3.create(), n: -1, k: 1, j: 0, lit: 0, on: false }), C = Cast, fx = -Math.sin(yaw), fz = -Math.cos(yaw), T = Game.time;
    const paw = this.paw, off = this.off, d = this.hd, o = this.ho, c = this.hc, e = this.he, v = P.speed || 0, L = BAT_LEN;
    const J = P.job, acting = Q.w > 0.3 && Q.l && (Q.l[1] > 1.02 || Q.l[2] < -0.3);
    B.k = damp(B.k, this.broken || v > 4.5 || acting || P.vy > 1 ? 1 : 0, 9, dt); B.j = damp(B.j, J ? 1 : 0, 13, dt);
    // --- the cane
    C.pt(c, p, yaw, -0.74 * S, 0, -0.16 * S);                       // under the paw
    const rate = 2 + P.walk * 9 + Math.max(0, v - 4) * 1.9, u0 = P.phase / Math.PI, n = Math.floor(u0), u = u0 - n, ahead = v * (Math.PI / rate) * 0.27;
    const far = Math.hypot(B.tip[0] - c[0], B.tip[2] - c[2]);
    if (!B.on || far > 0.75) { C.pt(B.tip, p, yaw, -0.84 * S, 0, -0.42 * S); V3.copy(B.from, B.tip); B.on = true; B.n = n; }
    if (v > 0.35) {
      if (n !== B.n) { B.n = n; V3.set(B.tip, c[0] + fx * ahead, p[1], c[2] + fz * ahead); V3.copy(B.from, B.tip); if (B.k < 0.4 && V3.dist(Player.eyePos, p) < 10) sfx('caneTap', B.tip); }
      else if (u < 0.5) V3.copy(B.tip, B.from);
      else { const w = (u - 0.5) * 2, q = w * w * (3 - 2 * w), nx = c[0] + fx * ahead, nz = c[2] + fz * ahead; B.tip[0] = B.from[0] + (nx - B.from[0]) * q; B.tip[2] = B.from[2] + (nz - B.from[2]) * q; B.tip[1] = p[1] + Math.sin(w * Math.PI) * 0.075; }
    } else {
      // stood still: the tip rests out in front of him, a little to the side
      C.pt(e, p, yaw, -0.86 * S, 0, -0.4 * S); const g = Math.min(1, dt * 7), far1 = Math.hypot(e[0] - B.tip[0], e[2] - B.tip[2]);
      B.tip[0] += (e[0] - B.tip[0]) * g; B.tip[2] += (e[2] - B.tip[2]) * g; B.tip[1] = p[1] + Math.min(0.06, far1 * 0.4); V3.copy(B.from, B.tip); B.n = n;
    }
    // the ball stands over his paw's place, as high as the bat reaches from where the tip is
    let hx = c[0] - B.tip[0], hz = c[2] - B.tip[2], h = Math.hypot(hx, hz); if (h > 0.42) { hx *= 0.42 / h; hz *= 0.42 / h; h = 0.42; }
    V3.set(o, B.tip[0] + hx, B.tip[1] + Math.sqrt(L * L - h * h), B.tip[2] + hz); V3.set(d, (B.tip[0] - o[0]) / L, (B.tip[1] - o[1]) / L, (B.tip[2] - o[2]) / L);
    V3.set(paw, o[0], o[1] + 0.045, o[2]);
    // --- by the barrel
    if (B.k > 0.01) {
      const m = Math.sin(P.phase) * P.walk, w = Q.w, l = Q.l || [0, 0, 0], x = -0.62, y = 0.66 + Math.max(0, -m) * 0.12, z = -0.08 + m * 0.18;
      const lx = x + (l[0] - (Q.roll || 0) * l[1] - x) * w, ly = y + (l[1] * (1 + (Q.sq || 0)) - y) * w + bob, lz = z + (l[2] + (Q.lean || 0) * l[1] - z) * w;
      C.pt(c, p, yaw, lx * S, ly * S, lz * S);
      // up over his head it points at the roof; down by his side it points ahead of him and at the floor
      const hi = smoothstep(1.15, 1.7, ly) * w, dy = -0.45 + 1.35 * hi, f = 0.86 - 0.5 * hi, sd = -0.16, g = this.broken ? 0.13 : 0.19;
      V3.set(e, fx * f + Math.cos(yaw) * sd, dy, fz * f - Math.sin(yaw) * sd); V3.normalize(e, e);
      const k = B.k; for (let i = 0; i < 3; i++) { paw[i] += (c[i] - paw[i]) * k; o[i] += (c[i] - e[i] * g - o[i]) * k; d[i] += (e[i] - d[i]) * k; } V3.normalize(d, d);
    }
    // --- both paws, prongs first
    this.offW = 0;
    if (B.j > 0.01 && (J || B.at)) {
      if (J) { B.at = B.at || V3.create(); V3.copy(B.at, J.at); B.th = J.th || 0; }
      const th = B.th || 0, k = B.j; C.pt(c, p, yaw, (-0.2 + 0.06 * th) * S, (1.02 + bob) * S, (-0.34 - 0.36 * th) * S);
      V3.set(e, B.at[0] - c[0], B.at[1] - c[1], B.at[2] - c[2]); if (V3.len(e) < 0.05) V3.set(e, fx, 0, fz); V3.normalize(e, e);
      for (let i = 0; i < 3; i++) { paw[i] += (c[i] - paw[i]) * k; o[i] += (c[i] - e[i] * 0.12 - o[i]) * k; d[i] += (e[i] - d[i]) * k; } V3.normalize(d, d);
      V3.set(off, c[0] + e[0] * 0.17, c[1] + e[1] * 0.17 - 0.03, c[2] + e[2] * 0.17); this.offW = k;
    }
    // (the old names, for whatever still asks where his staff is)
    const st = C.staff; V3.copy(st.paw, paw); V3.copy(st.top, o); V3.copy(st.dir, d); V3.addScaled(st.tip, o, d, L);
    B.lit = Math.max(0, B.lit - dt * 1.6); if (J && J.lit) B.lit = Math.max(B.lit, J.lit);
  },
  // drawn where hold() put it, the battery turned out to where you can see it
  drawHeld(P, yaw) {
    const e = this.he; V3.set(e, -Math.cos(yaw) * 0.75 - Math.sin(yaw) * 0.66, 0.15, Math.sin(yaw) * 0.75 - Math.cos(yaw) * 0.66);
    this.draw(this.ho, this.hd, e, P.bat ? P.bat.lit : 0, this.parts);
  },
  paw: V3.create(), off: V3.create(), offW: 0, hd: V3.create(0, -1, 0), ho: V3.create(), hc: V3.create(), he: V3.create()
};
const _batA = V3.create(), _batB = V3.create();
// the prongs coming down on the floor: a dull knock with a little iron in it
SFX.caneTap = function (t, pos) { const out = Audio.dest(pos, 'sfx', 3, 0.9), v = 0.55 + Math.random() * 0.3; Audio.noise(t, 0.02, 0.32 * v, 900 + Math.random() * 300, 'bandpass', out, 1.6); Audio.tone(t, 'sine', 190, 120, 0.05, 0.22 * v, out); Audio.ring(t, [1730 + Math.random() * 120, 2890], 0.05, 0.05 * v, out); };
