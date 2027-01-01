// =====================================================================================
// TAILOR: clothes cut from flat cloth instead of modelled as lumps. A garment is a grid of points (u across, v down)
// laid where a function says, given a thickness, with crisp stripes, holes (armholes) bound in a neat edge, and
// piping along its hems.
//   Tailor.make()            an empty garment: { sheet, tube, disc, mesh }
//   g.sheet({ nu, nv, at(u, v, out), mat(u, v), thick, wrap, flip, hole })
//       at    puts the point for (u, v) into out (its outer side); mat gives the cell's material, or -1 for no cloth
//       flip  the outer side faces the other way; wrap: u runs all the way round; hole: { u, v, ru, rv } cut out round
//   g.tube(points, r, mat, closed)     piping, a strap's edge, a wire
//   g.disc(c, n, r, h, mat, up)        a button or a coin: a flat round facing n
// The mesh is the same as the sculptor's (position, normal, material), so a garment is just another sculpt.
// =====================================================================================
const Tailor = {
  // A coat of fur for a finished mesh: thousands of thin bent hairs in tufts, lying the way `dir` says (down, if it says
  // nothing) and standing off the skin by `lift`. o: { n how many, len, w, on(m) which materials grow it, k(p, n) how long
  // here (0: none), mat, lift, mess, seed, burn: the material of the singed ones, heat 0..1: how few }. Five points a hair, seen from both sides; lit like the skin under it.
  fluff(src, o) {
    if (!src) return src; const V = src.vertices, I = src.indices, q = makeRng(o.seed || 5), T = [], CD = [], P = [], X = []; let sum = 0;
    for (let i = 0; i < I.length; i += 3) {
      const a = I[i] * 7, b = I[i + 1] * 7, c = I[i + 2] * 7, m = V[a + 6]; if (o.on ? !o.on(m) : m >= 0) continue;
      const x = V[b] - V[a], y = V[b + 1] - V[a + 1], z = V[b + 2] - V[a + 2], u = V[c] - V[a], v = V[c + 1] - V[a + 1], w = V[c + 2] - V[a + 2]; sum += Math.hypot(y * w - z * v, z * u - x * w, x * v - y * u); T.push(i); CD.push(sum);
    }
    const M0 = o.mat === undefined ? -1 : o.mat, D = [0, -1, 0], mess = o.mess === undefined ? 0.35 : o.mess, lift = o.lift === undefined ? 0.45 : o.lift, p = [0, 0, 0], n = [0, 0, 0], Z = [0, 0, 0];
    // (the hairs of one place lie together in a lock: each leans over to the middle of its own)
    const lock = (p, n, c) => { const k = p.map(v => Math.floor(v / c)), h = i => { const v = Math.sin(k[0] * 127.1 + k[1] * 311.7 + k[2] * 74.7 + i * 53.3) * 43758.5; return v - Math.floor(v); }, g = p.map((v, i) => ((k[i] + 0.2 + 0.6 * h(i)) * c - v) * 0.7), d = g[0] * n[0] + g[1] * n[1] + g[2] * n[2]; return [g[0] - n[0] * d, g[1] - n[1] * d, g[2] - n[2] * d]; };
    for (let h = 0; h < o.n; h++) {
      const f = q() * sum; let lo = 0, hi = CD.length - 1; while (lo < hi) { const k = (lo + hi) >> 1; if (CD[k] < f) lo = k + 1; else hi = k; }
      const t = T[lo], a = I[t] * 7, b = I[t + 1] * 7, c = I[t + 2] * 7; let u = q(), v = q(); if (u + v > 1) { u = 1 - u; v = 1 - v; } const w = 1 - u - v;
      for (let j = 0; j < 3; j++) { p[j] = V[a + j] * w + V[b + j] * u + V[c + j] * v; n[j] = V[a + 3 + j] * w + V[b + 3 + j] * u + V[c + 3 + j] * v; }
      V3.normalize(n, n); const K = o.k ? o.k(p, n) : 1; if (K <= 0.02) continue; const d = o.dir ? o.dir(p, n) : D, dn = d[0] * n[0] + d[1] * n[1] + d[2] * n[2];
      const e = [d[0] - n[0] * dn + (q() - 0.5) * 2 * mess, d[1] - n[1] * dn + (q() - 0.5) * 2 * mess, d[2] - n[2] * dn + (q() - 0.5) * 2 * mess]; V3.normalize(e, e);
      const s = V3.cross([0, 0, 0], n, e); V3.normalize(s, s); const ro = (q() - 0.5) * 2.0, cr = Math.cos(ro), sr = Math.sin(ro), s1 = [s[0] * cr + n[0] * sr, s[1] * cr + n[1] * sr, s[2] * cr + n[2] * sr];
      const hot = o.burn && 0.5 + 0.5 * Math.sin(p[0] * 9 + 2 * Math.sin(p[2] * 7)) * Math.sin(p[2] * 8 + 1.7 * Math.sin(p[1] * 6 + p[0] * 5)) + (q() - 0.5) * 0.2 > (o.heat || 0.7), L = o.len * K * (0.6 + q() * 0.8) * (hot ? 0.6 : 1), W = o.w * (0.7 + q() * 0.6) * Math.sqrt(K), l1 = lift * (0.5 + q()), g = o.clump ? lock(p, n, o.clump) : Z, mk = o.mk ? o.mk(p, q()) : -2, at = (al, up, sd, nk) => { X.length = 0; const mat = mk > -2 ? mk : o.burn && hot ? o.burn : M0; for (let j = 0; j < 3; j++) X.push(p[j] + e[j] * L * al + n[j] * (L * up - 0.006) + s1[j] * W * sd + g[j] * al); const m = [n[0] + s[0] * nk + e[0] * 0.25, n[1] + s[1] * nk + e[1] * 0.25, n[2] + s[2] * nk + e[2] * 0.25]; V3.normalize(m, m); P.push(X[0], X[1], X[2], m[0], m[1], m[2], mat); };
      at(0, 0, -0.5, -0.5); at(0, 0, 0.5, 0.5); at(0.5, l1 * 0.55, -0.42, -0.5); at(0.5, l1 * 0.55, 0.42, 0.5); at(1, l1 * 0.62, 0, 0);
    }
    const N = P.length / 35, J = new Uint32Array(N * 18); for (let h = 0, k = 0; h < N; h++) { const b = h * 5; for (const j of [0, 1, 3, 0, 3, 2, 2, 3, 4, 0, 3, 1, 0, 2, 3, 2, 4, 3]) J[k++] = b + j; }
    return { vertices: new Float32Array(P), indices: J };
  },
  make() {
    const V = [], I = [];
    const vert = (p, n, m) => (V.push(p[0], p[1], p[2], n[0], n[1], n[2], m), V.length / 7 - 1);
    const tri = (a, b, c) => I.push(a, b, c);
    const g = {
      sheet(o) {
        const nu = o.nu, nv = o.nv, W = !!o.wrap, th = o.thick === undefined ? 0.01 : o.thick, P = [], N = [], flat = [], e = 0.5;
        const H = o.hole ? (Array.isArray(o.hole) ? o.hole : [o.hole]) : [];
        const inH = (u, v, k) => H.some(h => ((u - h.u) / h.ru) ** 2 + ((v - h.v) / h.rv) ** 2 < (k || 1));
        const U = [], Q = [];
        // (a point just inside a hole whose cells are kept on one side is drawn out onto the hole's edge)
        for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
          let u = i / nu, v = j / nv;
          for (const h of H) { const du = (u - h.u) / h.ru, dv = (v - h.v) / h.rv, r = Math.hypot(du, dv); if (r < 1 && r > 0.02) { u = h.u + du / r * h.ru; v = h.v + dv / r * h.rv; } }
          U.push(u); Q.push(v); P.push(o.at(u, v, [0, 0, 0]));
        }
        const id = (i, j) => j * (nu + 1) + (W ? ((i % nu) + nu) % nu : clamp(i, 0, nu));
        for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
          // the normal off the smooth surface itself, a little way to either side
          const u = U[j * (nu + 1) + i], v = Q[j * (nu + 1) + i], du = e / nu, dv = e / nv;
          const a = o.at(W ? u - du : Math.max(0, u - du), v, [0, 0, 0]), b = o.at(W ? u + du : Math.min(1, u + du), v, [0, 0, 0]);
          const c = o.at(u, Math.max(0, v - dv), [0, 0, 0]), d = o.at(u, Math.min(1, v + dv), [0, 0, 0]);
          const x = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], y = [d[0] - c[0], d[1] - c[1], d[2] - c[2]];
          let n = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
          const l = (Math.hypot(n[0], n[1], n[2]) || 1) * (o.flip ? -1 : 1); N.push([n[0] / l, n[1] / l, n[2] / l]); flat.push(Math.hypot(n[0], n[1], n[2]) < 1e-11);
        }
        // (where the cloth is pinched to a point it faces nowhere: it takes the way of the nearest place that does)
        for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const k = j * (nu + 1) + i; if (!flat[k]) continue; for (let r = 1; r <= nu; r++) { const a = i + (i < nu / 2 ? r : -r); if (a >= 0 && a <= nu && !flat[j * (nu + 1) + a]) { N[k] = N[j * (nu + 1) + a]; break; } } }
        const cell = (i, j) => { if (W) i = (i + nu) % nu; if (i < 0 || j < 0 || i >= nu || j >= nv) return -1; const u = (i + 0.5) / nu, v = (j + 0.5) / nv; return inH(u, v) ? -1 : o.mat(u, v); };
        const seen = new Map();
        const vx = (k, m, side) => {
          const key = k * 512 + m * 2 + side; let r = seen.get(key);
          if (r === undefined) { const p = P[k], n = N[k]; r = side ? vert([p[0] - n[0] * th, p[1] - n[1] * th, p[2] - n[2] * th], [-n[0], -n[1], -n[2]], m) : vert(p, n, m); seen.set(key, r); }
          return r;
        };
        const rim = (k0, k1, m, d) => {
          // the cut edge: from the outer side over to the inner one, facing out of the cloth (d)
          const q = [[k0, 0], [k1, 0], [k1, 1], [k0, 1]].map(([k, s]) => { const p = P[k], n = N[k]; return vert([p[0] - n[0] * th * s, p[1] - n[1] * th * s, p[2] - n[2] * th * s], d, m); });
          const a = P[k0], b = P[k1], n = N[k0], ex = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
          const c = [ex[1] * -n[2] - ex[2] * -n[1], ex[2] * -n[0] - ex[0] * -n[2], ex[0] * -n[1] - ex[1] * -n[0]];
          if (c[0] * d[0] + c[1] * d[1] + c[2] * d[2] > 0) { tri(q[0], q[1], q[2]); tri(q[0], q[2], q[3]); } else { tri(q[0], q[2], q[1]); tri(q[0], q[3], q[2]); }
        };
        for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
          const m = cell(i, j); if (m < 0) continue;
          const a = id(i, j), b = id(i + 1, j), c = id(i + 1, j + 1), d = id(i, j + 1);
          // (solid: a closed thing nobody sees the inside of has only its outer side)
          if (o.solid) { const A = vx(a, m, 0), B = vx(b, m, 0), C = vx(c, m, 0), D = vx(d, m, 0); if (!o.flip) { tri(A, B, C); tri(A, C, D); } else { tri(A, C, B); tri(A, D, C); } continue; }
          const A = vx(a, m, 0), B = vx(b, m, 0), C = vx(c, m, 0), D = vx(d, m, 0), a1 = vx(a, m, 1), b1 = vx(b, m, 1), c1 = vx(c, m, 1), d1 = vx(d, m, 1);
          // (u x v is the outer side, unless flipped)
          if (!o.flip) { tri(A, B, C); tri(A, C, D); tri(a1, c1, b1); tri(a1, d1, c1); } else { tri(A, C, B); tri(A, D, C); tri(a1, b1, c1); tri(a1, c1, d1); }
          const dir = (p, q) => { const x = [P[p][0] - P[q][0], P[p][1] - P[q][1], P[p][2] - P[q][2]], l = Math.hypot(x[0], x[1], x[2]) || 1; return [x[0] / l, x[1] / l, x[2] / l]; };
          if (cell(i - 1, j) < 0) rim(a, d, m, dir(a, b));
          if (cell(i + 1, j) < 0) rim(b, c, m, dir(b, a));
          if (cell(i, j - 1) < 0) rim(a, b, m, dir(a, d));
          if (cell(i, j + 1) < 0) rim(d, c, m, dir(d, a));
        }
        return g;
      },
      tube(pts, r, m, closed, sides) {
        const K = sides || 7, n = pts.length, ring = [];
        let up = [0, 1, 0];
        for (let i = 0; i < n; i++) {
          const p = pts[i], q = pts[closed ? (i + 1) % n : Math.min(n - 1, i + 1)], o = pts[closed ? (i - 1 + n) % n : Math.max(0, i - 1)], t = V3.normalize([0, 0, 0], [q[0] - o[0], q[1] - o[1], q[2] - o[2]]);
          // (a frame carried along the tube, so it never twists)
          const d = up[0] * t[0] + up[1] * t[1] + up[2] * t[2]; let a = [up[0] - t[0] * d, up[1] - t[1] * d, up[2] - t[2] * d];
          if (Math.hypot(a[0], a[1], a[2]) < 0.05) a = Math.abs(t[0]) < 0.8 ? [1 - t[0] * t[0], -t[0] * t[1], -t[0] * t[2]] : [-t[2] * t[0], -t[2] * t[1], 1 - t[2] * t[2]];
          V3.normalize(a, a); up = a;
          const b = [t[1] * a[2] - t[2] * a[1], t[2] * a[0] - t[0] * a[2], t[0] * a[1] - t[1] * a[0]], rr = typeof r === 'function' ? r(i / Math.max(1, n - 1)) : r, row = [];
          for (let k = 0; k < K; k++) { const w = k / K * Math.PI * 2, c = Math.cos(w), s = Math.sin(w), N = [a[0] * c + b[0] * s, a[1] * c + b[1] * s, a[2] * c + b[2] * s]; row.push(vert([p[0] + N[0] * rr, p[1] + N[1] * rr, p[2] + N[2] * rr], N, typeof m === 'function' ? m(i / Math.max(1, n - 1)) : m)); }
          ring.push(row);
          if (!closed && (i === 0 || i === n - 1)) { const s = i ? 1 : -1, N = [t[0] * s, t[1] * s, t[2] * s], mc = typeof m === 'function' ? m(i ? 1 : 0) : m, c = vert(p, N, mc), cap = row.map(q0 => vert([V[q0 * 7], V[q0 * 7 + 1], V[q0 * 7 + 2]], N, mc)); for (let k = 0; k < K; k++) i ? tri(c, cap[k], cap[(k + 1) % K]) : tri(c, cap[(k + 1) % K], cap[k]); }
        }
        for (let i = 0; i < (closed ? n : n - 1); i++) { const A = ring[i], B = ring[(i + 1) % n]; for (let k = 0; k < K; k++) { const l = (k + 1) % K; tri(A[k], A[l], B[l]); tri(A[k], B[l], B[k]); } }
        return g;
      },
      disc(c, nrm, r, h, m, up) {
        const n = V3.normalize([0, 0, 0], nrm); let x = up || [0, 1, 0]; const d = x[0] * n[0] + x[1] * n[1] + x[2] * n[2];
        const a = V3.normalize([0, 0, 0], [x[0] - n[0] * d, x[1] - n[1] * d, x[2] - n[2] * d]), b = [n[1] * a[2] - n[2] * a[1], n[2] * a[0] - n[0] * a[2], n[0] * a[1] - n[1] * a[0]], K = 20;
        // a rounded edge: two rings, then the flat face
        const rows = [[1, 0, 1, 0], [1, 0.7, 1, 0.25], [0.93, 1, 0.5, 0.86], [0.9, 1, 0, 1]].map(([q, y, nr, nn]) => { const o = []; for (let k = 0; k < K; k++) { const w = k / K * 6.28319, u = [a[0] * Math.cos(w) + b[0] * Math.sin(w), a[1] * Math.cos(w) + b[1] * Math.sin(w), a[2] * Math.cos(w) + b[2] * Math.sin(w)]; o.push(vert([c[0] + u[0] * r * q + n[0] * h * y, c[1] + u[1] * r * q + n[1] * h * y, c[2] + u[2] * r * q + n[2] * h * y], V3.normalize([0, 0, 0], [u[0] * nr + n[0] * nn, u[1] * nr + n[1] * nn, u[2] * nr + n[2] * nn]), m)); } return o; });
        for (let i = 0; i < 3; i++) for (let k = 0; k < K; k++) { const l = (k + 1) % K; tri(rows[i][k], rows[i][l], rows[i + 1][l]); tri(rows[i][k], rows[i + 1][l], rows[i + 1][k]); }
        const m0 = vert([c[0] + n[0] * h, c[1] + n[1] * h, c[2] + n[2] * h], n, m); for (let k = 0; k < K; k++) tri(m0, rows[3][k], rows[3][(k + 1) % K]);
        return g;
      },
      // another mesh sewn on, moved by off
      add(mesh, off) { const b = V.length / 7, q = mesh.vertices, o = off || [0, 0, 0]; for (let i = 0; i < q.length; i += 7) V.push(q[i] + o[0], q[i + 1] + o[1], q[i + 2] + o[2], q[i + 3], q[i + 4], q[i + 5], q[i + 6]); for (const i of mesh.indices) I.push(b + i); return g; },
      mesh() { return { vertices: new Float32Array(V), indices: V.length / 7 > 65535 ? new Uint32Array(I) : new Uint16Array(I) }; }
    };
    return g;
  }
};

// ---------- Mr. Morsel's vest ----------
// after the reference: blue-green denim with a dark pinstripe, cut loose and flaring out over his hips, open in a deep V at
// the neck with the collar turned back, one wooden button holding it across the belly and the front corners falling
// away from each other under it; bound armholes; a leather strap over it with a buckle, and his coin
const MORSEL_VEST = {
  // the vest's outline: height, half-width, half-depth
  ring: [[1.5, 0.23, 0.2], [1.44, 0.3, 0.255], [1.34, 0.375, 0.32], [1.2, 0.422, 0.358], [1.05, 0.44, 0.374], [0.9, 0.452, 0.386], [0.76, 0.478, 0.408], [0.62, 0.515, 0.442]],
  size(y) {
    const R = this.ring; let i = 0; while (i < R.length - 2 && y < R[i + 1][0]) i++;
    const t = clamp((R[i][0] - y) / (R[i][0] - R[i + 1][0]), 0, 1), s = t * t * (3 - 2 * t) * 0.35 + t * 0.65;
    return [R[i][1] + (R[i + 1][1] - R[i][1]) * s, R[i][2] + (R[i + 1][2] - R[i][2]) * s];
  },
  // the point at angle a round him (0 = the middle of his front, + toward his +x side), lifted off the cloth by d
  at(a, y, d) {
    const [rx, rz] = this.size(y), w = smoothstep(0.98, 0.62, y), f = 1 + w * 0.03 * Math.sin(a * 9 + 0.6) + w * 0.016 * Math.sin(a * 17);
    return [Math.sin(a) * (rx * f + (d || 0)), y - w * 0.03 * Math.sin(a * 5 + 1) - w * 0.035 * Math.exp(-a * a * 9), -Math.cos(a) * (rz * f + (d || 0))];
  },
  // the front edge's angle at a height: wide open at the neck, crossed over at the button, falling open below it
  edge(y, side) {
    const v = smoothstep(1.13, 1.5, y) * 0.86, b = smoothstep(0.86, 0.6, y) * 0.3;
    return side * (v + b) + (side > 0 ? -0.05 : 0.05) * (1 - Math.min(1, (v + b) * 3)) ;
  }
};
SCULPTS.th_vest = () => {
  const V = MORSEL_VEST, C = MAT.clothGreen, D = MAT.vest, g = Tailor.make(), PI = Math.PI;
  // round him from his -x front edge, over his back, to his +x front edge
  const point = (u, v, o, d) => {
    const y = 1.5 - v * 0.88, a0 = V.edge(y, -1), a1 = V.edge(y, 1), a = a0 - u * (2 * PI + a0 - a1), p = V.at(a, y, (u < 0.06 ? 0.012 * (1 - u / 0.06) : 0) + (d || 0));
    o[0] = p[0]; o[1] = p[1]; o[2] = p[2]; return o;
  };
  const NU = 132, stripe = u => { const k = (u * 44 + 0.32) % 1; return k > 0.8 ? D : C; };
  const holes = [-1, 1].map(s => ({ u: s < 0 ? 0.262 : 0.738, v: 0.225, ru: 0.066, rv: 0.165 }));
  g.sheet({ nu: NU, nv: 44, thick: 0.02, hole: holes, at: (u, v, o) => point(u, v, o), mat: u => stripe(u), flip: true });
  // bound edges: down both fronts, round the neck, round the hem, round the armholes
  const line = (n, f) => { const q = []; for (let i = 0; i <= n; i++) q.push(f(i / n)); return q; };
  g.tube(line(36, t => point(0.002, t, [0, 0, 0], -0.008)), 0.0115, D); g.tube(line(36, t => point(0.998, t, [0, 0, 0], -0.008)), 0.0115, D);
  g.tube(line(90, t => point(t, 0.996, [0, 0, 0], -0.008)), 0.012, D); g.tube(line(60, t => point(t, 0.004, [0, 0, 0], -0.008)), 0.013, D);
  for (const h of holes) { const q = []; for (let i = 0; i < 40; i++) { const w = i / 40 * 2 * PI; q.push(point(h.u + Math.cos(w) * h.ru, h.v + Math.sin(w) * h.rv, [0, 0, 0], -0.008)); } g.tube(q, 0.0135, D, true); }
  // the collar turned back over the chest: a pointed lapel each side of the V
  for (const s of [-1, 1]) {
    const lap = (u, v, o) => {
      const y = 1.49 - v * 0.33, w = (0.05 + 0.115 * Math.sin(Math.min(1, v * 1.25) * PI * 0.62)) * (1 - smoothstep(0.7, 1, v) * 0.92) / 0.36, p = V.at(V.edge(y, s) + s * u * w, y - u * 0.035 * (1 - v), 0.018 + 0.016 * Math.sin(u * PI) - 0.012 * u);
      o[0] = p[0]; o[1] = p[1]; o[2] = p[2]; return o;
    };
    g.sheet({ nu: 8, nv: 18, thick: 0.012, at: lap, mat: () => D, flip: s > 0 });
    g.tube(line(18, t => lap(1, t, [0, 0, 0])), 0.007, C);
  }
  // two wooden buttons, four holes and a cross of thread each: one done up across the belly, one below it hanging loose
  const button = (a, y, r) => {
    const p = V.at(a, y, 0.024), q = V.at(a, y, 0.06), n = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], N = V3.normalize([0, 0, 0], n), X = V3.normalize([0, 0, 0], [N[2], 0, -N[0]]);
    g.disc(p, n, r, 0.018, MAT.copper);
    const s = (x, y1) => [p[0] + N[0] * 0.019 + X[0] * x, p[1] + N[1] * 0.019 + y1, p[2] + N[2] * 0.019 + X[2] * x], e = r * 0.34;
    g.tube([s(-e, -e), s(e, e)], 0.0045, D, false, 5); g.tube([s(e, -e), s(-e, e)], 0.0045, D, false, 5);
  };
  button(0.03, 0.985, 0.04); button(0.075, 0.82, 0.036);
  // a square patch pocket on his -x side, blanket-stitched
  const pock = (u, v, o) => { const p = V.at(-0.5 - (u - 0.5) * 0.46, 0.98 - v * 0.17, 0.014); o[0] = p[0]; o[1] = p[1]; o[2] = p[2]; return o; };
  g.sheet({ nu: 8, nv: 8, thick: 0.012, at: pock, mat: (u, v) => v < 0.16 ? D : C, flip: true });
  for (let i = 0; i <= 6; i++) { const t = i / 6; for (const [a, b] of [[[0, t], [0.09, t]], [[1, t], [0.91, t]], [[t, 1], [t, 0.9]]]) g.tube([pock(a[0], a[1], [0, 0, 0]), pock(b[0], b[1], [0, 0, 0])], 0.0055, MAT.paint, false, 5); }
  // the strap: a flat worn belt from his +x shoulder down to his -x hip, stitched along both edges, and on round his back
  const strap = (t, side, d) => {
    const a = 0.62 - t * 1.62, y = 1.43 - t * 0.6, w = 0.043, p = V.at(a + side * w * 0.45 / 0.4, y - side * w * 0.9, d); return p;
  };
  const belt = (u, v, o) => { const p = strap(u, 1 - 2 * v, 0.03 + 0.006 * Math.sin(v * PI)); o[0] = p[0]; o[1] = p[1]; o[2] = p[2]; return o; };
  g.sheet({ nu: 34, nv: 4, thick: 0.014, at: belt, mat: () => MAT.vest });
  const back = (u, v, o) => { const p = V.at(-1.0 - u * 4.66, 0.83 + 0.6 * smoothstep(0, 1, u) + (1 - 2 * v) * 0.04, 0.026); o[0] = p[0]; o[1] = p[1]; o[2] = p[2]; return o; };
  g.sheet({ nu: 40, nv: 4, thick: 0.014, at: back, mat: () => MAT.vest, flip: true });
  for (let i = 1; i < 24; i++) for (const s of [-0.78, 0.78]) { const t = i / 24; g.tube([strap(t - 0.008, s, 0.034), strap(t + 0.008, s, 0.034)], 0.004, MAT.porcelain, false, 5); }
  // its buckle: a steel frame, the tongue across it, and the strap's end tucked through its loop
  { const b = 0.5, w = 0.045, q = [strap(b - w, 1.3, 0.05), strap(b + w, 1.3, 0.05), strap(b + w, -1.3, 0.05), strap(b - w, -1.3, 0.05)];
    const f = []; for (let i = 0; i < 4; i++) for (let k = 0; k < 6; k++) { const a = q[i], c = q[(i + 1) % 4], t = k / 6; f.push([a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t, a[2] + (c[2] - a[2]) * t]); }
    g.tube(f, 0.0095, MAT.steel, true); g.tube([strap(b - w, 0, 0.056), strap(b + w * 1.15, 0, 0.056)], 0.007, MAT.steel); }
  // his coin, pinned where the strap crosses the shoulder: a rim, and the smile stamped in it
  { const p = V.at(0.36, 1.29, 0.05), q = V.at(0.3, 1.3, 0.1), n = V3.normalize([0, 0, 0], [q[0] - p[0], q[1] - p[1] + 0.012, q[2] - p[2]]), X = V3.normalize([0, 0, 0], [n[2], 0, -n[0]]), Y = [n[1] * X[2] - n[2] * X[1], n[2] * X[0] - n[0] * X[2], n[0] * X[1] - n[1] * X[0]], ys = Y[1] < 0 ? -1 : 1;
    const at = (x, y, z) => [p[0] + X[0] * x + Y[0] * y * ys + n[0] * z, p[1] + X[1] * x + Y[1] * y * ys + n[1] * z, p[2] + X[2] * x + Y[2] * y * ys + n[2] * z];
    g.disc(p, n, 0.088, 0.02, MAT.copper);
    g.tube(line(28, t => at(Math.cos(t * 2 * PI) * 0.079, Math.sin(t * 2 * PI) * 0.079, 0.02)).slice(0, 28), 0.0095, MAT.copper, true);
    for (const x of [-0.027, 0.027]) g.disc(at(x, 0.02, 0.018), n, 0.0115, 0.006, MAT.burnt);
    g.tube(line(12, t => { const w = PI * (1.12 + t * 0.76); return at(Math.cos(w) * 0.044, Math.sin(w) * 0.044 + 0.006, 0.0215); }), 0.0068, MAT.burnt); }
  return g.mesh();
};
SCULPT_ORDER.push('th_vest');
