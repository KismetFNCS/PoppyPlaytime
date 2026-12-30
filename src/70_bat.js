// =====================================================================================
// MR. MORSEL'S ELECTRIC BAT. A baseball for a handle, a ribbed rubber neck, a toothed collar, a barrel covered in
// little steel scales, a battery strapped to its side with a slotted strap, red and yellow wire looped round the lot,
// a rusted drum, a rod, and a claw with two brass-lined prongs.
//   He holds it in both paws like a ballplayer: over his shoulder, up by his ear, across his chest on the march. He
//   swings it, jabs with the prongs, wakes dead machinery with it, clears gel and, once or twice, wakes you.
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
  // HOW HE HOLDS IT. A stance is where the middle of his grip is and which way the bat points, in his chest's own
  // space, so it goes with him as he turns and leans. Both paws are on it, the left one down by the ball, the right one
  // above it, thumbs toward the barrel. The bat has weight: it lags behind his paws' new place and swings past it
  STANCE: {
    shoulder: [0.3, 1.07, -0.42, 0.76, 0.52, 0.4],      // laid back over his right shoulder
    ready: [0.36, 1.1, -0.42, 0.55, 0.83, 0.08],              // up behind his ear, waiting for the pitch
    port: [0.07, 1.0, -0.5, 0.68, 0.7, -0.16],             // across his chest, on the march
    low: [0.03, 0.9, -0.5, 0.55, -0.32, -0.76],            // hanging out in front
    lean: [0.02, 0.8, -0.6, 0, -1, 0.02],                  // stood on its prongs, both paws on top
    hug: [0, 1.12, -0.42, 0.16, 0.98, 0.06]                // held tight to him
  },
  // a full swing: time, grip x y z, direction x y z, chest twist, lean, side
  SWING: [
    [0.00, 0.36, 1.10, -0.42, 0.55, 0.83, 0.08, -0.25, 0.0, 0.0],
    [0.22, 0.42, 1.20, -0.24, 0.55, 0.62, 0.56, -0.72, 0.06, 0.06],
    [0.31, 0.20, 1.10, -0.52, 0.82, 0.22, -0.30, -0.10, -0.08, 0.0],
    [0.36, 0.00, 1.02, -0.66, 0.05, 0.00, -1.00, 0.32, -0.14, -0.05],
    [0.42, -0.20, 1.06, -0.56, -0.85, 0.12, -0.50, 0.66, -0.12, -0.08],
    [0.55, -0.36, 1.18, -0.30, -0.70, 0.48, 0.52, 0.95, -0.05, -0.08],
    [0.72, -0.34, 1.16, -0.34, -0.66, 0.66, 0.36, 0.80, -0.03, -0.07],
    [0.98, -0.02, 1.02, -0.54, 0.10, 0.55, -0.82, 0.25, 0.0, -0.02],
    [1.25, 0.36, 1.10, -0.42, 0.55, 0.83, 0.08, -0.25, 0.0, 0.0]
  ],
  HIT: 0.36,
  // he swings (at a point in the world, or at nothing for practice); then: called as the prongs come through
  swing(P, at, then, rate) { if (P.sw) return false; P.sw = { t: 0, at: at || null, then: then || null, hit: false, whoosh: false, rate: rate || 1 }; return true; },
  swingPose(sw, out) {
    const K = this.SWING, t = sw.t; let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++;
    const a = K[Math.max(0, i - 1)], b = K[i], c = K[i + 1], d = K[Math.min(K.length - 1, i + 2)], u = clamp((t - b[0]) / (c[0] - b[0]), 0, 1), u2 = u * u, u3 = u2 * u;
    for (let j = 1; j < 10; j++) { const h = c[0] - b[0], m0 = (c[j] - a[j]) / Math.max(0.01, c[0] - a[0]) * h, m1 = (d[j] - b[j]) / Math.max(0.01, d[0] - b[0]) * h; out[j - 1] = (2 * u3 - 3 * u2 + 1) * b[j] + (u3 - 2 * u2 + u) * m0 + (3 * u2 - 2 * u3) * c[j] + (u3 - u2) * m1; }
    return out;
  },
  _sp: new Float32Array(9), _g: new Float32Array(6),
  // which stance now: q what he is acting (q.b: a stance of its own), still 0..1. Fills _g, and returns how quick to get there
  choose(P, q, G, still, T) {
    const g = this._g, S = this.STANCE, put = (a, k) => { for (let i = 0; i < 6; i++) g[i] += (a[i] - g[i]) * k; };
    const w = T / 9.5, k = Math.floor(w), h = Math.sin(k * 78.2 + 1.3) * 43758.5453, r = h - Math.floor(h), calm = P.stance || (r < 0.45 ? 'shoulder' : r < 0.9 ? 'ready' : 'lean');   // (P.stance: a scene can ask for one)
    g.set(S[this.broken && calm === 'lean' ? 'low' : calm]);
    if (calm === 'ready' && still > 0.5) { g[3] += Math.sin(T * 5.2) * 0.1; g[5] += Math.cos(T * 5.2) * 0.12; g[1] += Math.sin(T * 2.6) * 0.012; }
    const mv = G ? G.move : 0, rk = G ? G.runK : 0, st = G ? Math.sin(G.ph * Math.PI * 2) : 0;
    if (mv > 0.02) {
      put(S.port, mv); g[3] += st * 0.1 * mv; g[0] += st * 0.035 * mv; g[1] += Math.abs(st) * 0.03 * mv;
      // running, it pumps from side to side in front of him
      if (rk > 0.02) { put([0.02 + st * 0.13, 1.0 + Math.abs(st) * 0.05, -0.5, 0.82, 0.42 - st * 0.12, -0.28 - st * 0.42], rk); }
    }
    if (P.spk > 0.05 && mv < 0.4) { const b = T / 0.55, n = Math.floor(b), f = b - n, y = Math.sin(Math.min(1, f * 2.2) * Math.PI) * ((n * 7) % 3 ? 1 : 0.4), k1 = P.spk * (1 - mv) * (P.act ? 0 : 1); put([0.06 + ((n * 5) % 3 - 1) * 0.05, 1.08 - y * 0.07, -0.52, 0.32 + ((n * 5) % 3 - 1) * 0.22, 0.86, -0.32 - y * 0.35], k1); }
    if (q.b) put(q.b, 1);
    return q.b ? (q.bf || 3.6) : 2.5;
  },
  // Works out the bat and both arms for Morsel.pose (called once his chest is in place)
  hands(P, q, G, still, dt, M) {
    const T = Game.time, B = P.bat && P.bat.s ? P.bat : (P.bat = { s: Array.from({ length: 6 }, () => Spring.make()), t: V3.create(0, 1, 0), on: false, lit: 0, j: 0 }), g = this._g, A = this._arms;
    let f = this.choose(P, q, G, still, T);
    if (P.sw) { this.swingPose(P.sw, this._sp); for (let i = 0; i < 6; i++) g[i] = this._sp[i]; }
    for (let i = 0; i < 6; i++) { const s = B.s[i]; if (!B.on || P.sw) { const x = B.on ? s.x + (g[i] - s.x) * Math.min(1, dt * (12 + 190 * P.sw.t)) : g[i]; s.v = B.on ? (x - s.x) / Math.max(dt, 0.004) * 0.5 : 0; s.x = x; } else Spring.to(s, g[i], f, 0.72, dt); g[i] = s.x; }
    B.on = true;
    const c = this.hc, d = this.he, r = M.rig; Bones.at(c, r, 1, g[0], g[1], g[2]); const l = Math.hypot(g[3], g[4], g[5]) || 1; R3.apply(d, r.R[1], g[3] / l, g[4] / l, g[5] / l);
    // a job for the prongs: both paws drive them at it
    const J = P.job; B.j = damp(B.j, J ? 1 : 0, 13, dt);
    if (J) { B.at = B.at || V3.create(); V3.copy(B.at, J.at); B.th = J.th || 0; }
    if (B.j > 0.01 && B.at) {
      const w = M.into(this.o1, B.at), k = B.j, gx = 0.02, gy = 1.04, gz = -0.4 - 0.26 * (B.th || 0); V3.set(this.o2, w[0] - gx, w[1] - gy, w[2] - gz); if (V3.len(this.o2) < 0.05) V3.set(this.o2, 0, 0, -1); V3.normalize(this.o2, this.o2);
      c[0] += (gx - c[0]) * k; c[1] += (gy - c[1]) * k; c[2] += (gz - c[2]) * k; V3.lerp(d, d, this.o2, k); V3.normalize(d, d);
    }
    // his head is as wide as the rest of him: the bat goes round it, never through
    Bones.at(this.o1, r, 1, 0.04, 1.98, -0.04);
    for (let n = 0; n < 3; n++) for (let k = 0; k < 3; k++) { const e = 0.4 + k * 0.23, x = c[0] + d[0] * e - this.o1[0], y = c[1] + d[1] * e - this.o1[1], z = c[2] + d[2] * e - this.o1[2], D = Math.hypot(x, y * 1.12, z) || 0.01, R = 0.57; if (D < R) { const m = (R - D) / D / e; d[0] += x * m; d[1] += y * m * 0.6; d[2] += z * m; V3.normalize(d, d); } }
    // the paws' thumbs keep to the barrel; when he turns the bat over to stand it on its prongs it turns in his paws
    const down = smoothstep(-0.55, -0.85, d[1]); V3.set(this.o2, d[0] * (1 - down) + 0.05 * down, d[1] * (1 - down) + down, d[2] * (1 - down) - 0.12 * down); if (V3.len(this.o2) < 0.3) this.o2[1] += 0.5; V3.normalize(this.o2, this.o2);
    const u = 1 / PLUSH_SCALE, t = 1 - Math.exp(-dt * 16); V3.lerp(B.t, B.t, this.o2, t); V3.normalize(B.t, B.t);
    const L = A[0], R = A[1], lo = (0.066 + (0.02 - 0.066) * down) * u, hi = ((this.broken ? 0.165 : 0.178) + (0.085 - 0.178) * down) * u, mid = 0.122 * u;
    // the ball end lies `mid` behind the middle of his grip
    const ball = this.ho; for (let n = 0; n < 2; n++) for (let i = 0; i < 2; i++) {
      // (no further out than the arms that hold it go)
      if (q.free && q.free.includes(i ? 'r' : 'l')) continue; Bones.at(this.o1, r, 1, i ? 0.385 : -0.385, 1.33, 0); const e = (i ? hi : lo) - mid, x = c[0] + d[0] * e - this.o1[0], y = c[1] + d[1] * e - this.o1[1], z = c[2] + d[2] * e - this.o1[2], D = Math.hypot(x, y, z); if (D > 0.85) { const m = (D - 0.85) / D; c[0] -= x * m; c[1] -= y * m; c[2] -= z * m; }
    }
    V3.set(ball, c[0] - d[0] * mid, c[1] - d[1] * mid, c[2] - d[2] * mid);
    V3.set(L.at, ball[0] + d[0] * lo, ball[1] + d[1] * lo, ball[2] + d[2] * lo); V3.set(R.at, ball[0] + d[0] * hi, ball[1] + d[1] * hi, ball[2] + d[2] * hi);
    if (down > 0) { L.at[0] -= 0.05 * down; R.at[0] += 0.04 * down; }
    V3.copy(L.dir, B.t); V3.copy(R.dir, B.t); L.on = R.on = true; L.curl = R.curl = 1;
    // a paw he has taken off it for a moment
    for (let i = 0; i < 2; i++) {
      const X = A[i], want = q.free && q.free.includes(i ? 'r' : 'l') ? 1 : 0, fr = B.f || (B.f = [0, 0]); fr[i] = damp(fr[i], want, 11, dt); const p = q[i ? 'r' : 'l']; X.free = fr[i];
      if (p) { const F = B.fp || (B.fp = [V3.create(), V3.create()]); Bones.at(F[i], r, 1, p[0], p[1], p[2]); }
      if (fr[i] > 0.02 && B.fp) { V3.lerp(X.at, X.at, B.fp[i], fr[i]); X.curl = 1 - 0.75 * fr[i]; if (fr[i] > 0.45) X.on = false; }
    }
    const O = this._out; for (let i = 0; i < 2; i++) { const X = A[i], o = O[i]; o.at = X.at; o.own = true; o.dir = X.on ? X.dir : null; o.curl = X.curl; }
    B.lit = Math.max(0, B.lit - dt * 1.6); if (J && J.lit) B.lit = Math.max(B.lit, J.lit); if (P.sw && P.sw.at && Math.abs(P.sw.t - this.HIT) < 0.09) B.lit = 1;
    return O;
  },
  _arms: [0, 1].map(() => ({ at: V3.create(), dir: V3.create(), curl: 1, on: true, free: 0 })), _out: [{}, {}], o1: V3.create(), o2: V3.create(),
  // it leaves his paws: over and over through the air to where it will lie (x, z on the floor at y), in `dur` seconds
  toss(x, y, z, dur, up) { const F = this.fly = this.fly || { a: V3.create(), d: V3.create(), b: V3.create(), e: V3.create(), c: V3.create(), s: V3.create() }; V3.copy(F.a, Cast.staff.top); V3.copy(F.d, Cast.staff.dir); V3.set(F.b, x, y + 0.05, z); F.t = Game.time; F.T = dur; F.up = up || 0.4; F.on = true; },
  drawFly() {
    const F = this.fly; if (!F || !F.on) return false; const k = (Game.time - F.t) / F.T; if (k >= 1 || k < 0) { F.on = false; return false; }
    // (it turns end over end round its middle, and comes down flat)
    const m = V3.lerp(F.c, F.a, F.b, k); m[1] = F.a[1] + (F.b[1] - F.a[1]) * k * k + F.up * 4 * k * (1 - k); const a = Math.atan2(F.d[1], Math.hypot(F.d[0], F.d[2])), t = a + (Math.PI * 2 - a) * k, h = Math.atan2(F.d[2], F.d[0]), h2 = h + wrapAngle(0.312 - h) * k, c = Math.cos(t); V3.set(F.e, c * Math.cos(h2), Math.sin(t), c * Math.sin(h2)); V3.set(F.s, -Math.sin(t) * Math.cos(h2), c, -Math.sin(t) * Math.sin(h2));
    this.draw(m, F.e, F.s, 0, this.parts); return true;
  },
  // his swing's clock, and what it does as it comes through
  tick(P, dt) {
    const w = P.sw; if (!w) return; w.t += dt * w.rate;
    if (!w.whoosh && w.t > this.HIT - 0.1) { w.whoosh = true; sfx('batSwing', P.pos); }
    if (!w.hit && w.t >= this.HIT) { w.hit = true; if (w.then) w.then(); }
    if (w.t >= this.SWING[this.SWING.length - 1][0]) P.sw = null;
  },
  // drawn where hands() put it (o: Morsel, posed), the battery on the side away from his upper paw
  drawHeld(P, M) {
    const w = this.o1, d = this.hd, q = this.he, A = M.arms[1]; M.out(this.ho, this.ho); M.back(d, q[0], q[1], q[2]);
    // (his upper paw's palm faces the handle: the battery sits beyond it)
    const H = A.R[3]; M.back(w, -H[6], -H[7], -H[8]); const down = smoothstep(-0.4, -0.8, d[1]); w[0] += -M.sy * 1.4 * down; w[2] += -M.cy * 1.4 * down;
    this.draw(this.ho, d, w, P.bat ? P.bat.lit : 0, this.parts);
    const st = Cast.staff, L = M.arms[0].pos; V3.copy(st.top, this.ho); V3.copy(st.dir, d); V3.addScaled(st.tip, this.ho, d, BAT_LEN); V3.set(st.paw, L[9], L[10], L[11]); M.out(st.paw, st.paw);
  },
  hd: V3.create(0, -1, 0), ho: V3.create(), hc: V3.create(), he: V3.create()
};
const _batA = V3.create(), _batB = V3.create();
// the bat through the air: a short breath that rises and drops as it goes by
SFX.batSwing = function (t, pos) { const out = Audio.dest(pos, 'sfx', 3, 0.9), v = 0.8 + Math.random() * 0.3, n = Audio.noise(t, 0.26, 0.34 * v, 420, 'bandpass', out, 1.1); if (n && n.frequency) { n.frequency.setValueAtTime(300, t); n.frequency.exponentialRampToValueAtTime(1500, t + 0.11); n.frequency.exponentialRampToValueAtTime(320, t + 0.26); } };
// dropped on a hard floor: it knocks, knocks again, and rolls to a stop on its scales
SFX.batRoll = function (t, pos) { const out = Audio.dest(pos, 'sfx', 4, 0.8); [0, 0.13, 0.21, 0.26].forEach((d, i) => { const v = Math.pow(0.55, i); Audio.ring(t + d, [410 + i * 14, 987, 1730], 0.16, 0.16 * v, out); Audio.noise(t + d, 0.05, 0.3 * v, 900, 'bandpass', out, 0.9); }); for (let i = 0; i < 9; i++) Audio.noise(t + 0.34 + i * (0.045 + i * 0.006), 0.03, 0.09 * (1 - i / 10), 2100 + (i % 3) * 300, 'bandpass', out, 2.2); };
