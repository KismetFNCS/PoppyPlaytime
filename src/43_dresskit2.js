// =====================================================================================
// THE PROPS, MADE AGAIN: the furniture and stock that used to be put together from plain boxes, as real shapes - a
// padded chair with castors, a dented drum with rolled rims, doll heads with cheeks and eyelids, a rocking horse with a
// horse's body, an iron radiator, a console in bays. These take the place of the ones of the same name in 43_dresskit.
//   skin(rings): a smooth surface through rings of points. stack(layers): one built up in height from rounded
//   outlines. limb(path, radii): a thick bent shape along a line. leaf(...): a thin bent blade, seen from both sides.
//   lo: small things in heaps and on shelves are made with fewer corners (there are hundreds of them)
// =====================================================================================
{
  const v0 = Dress.v, s0 = Dress.s;
  Dress.v = function (x0, y0, z0, x1, y1, z1, mat, e, m) { if (!this.lo) return v0.call(this, x0, y0, z0, x1, y1, z1, mat, e, m); this.B.box(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1), Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1), mat, m || this.m); return this; };
  Dress.s = function (x, y, z, r, mat, sx, sy, sz, u, v) { return this.lo ? s0.call(this, x, y, z, r, mat, sx, sy, sz, Math.min(u || 10, r > 0.05 ? 8 : 6), Math.min(v || 7, r > 0.05 ? 6 : 4)) : s0.call(this, x, y, z, r, mat, sx, sy, sz, u, v); };
}
Object.assign(Dress, {
  low(fn) { const k = this.lo; this.lo = true; fn(); this.lo = k; return this; },
  // rings: lists of the same number of points each, every one a closed loop, in the prop's space (or M)
  skin(rings, mat, M) {
    M = M || this.m; const B = this.B, n = rings[0].length, k = rings.length, N = [], base = B.vertCount(), p = this.q0, a3 = this.p; let sum = 0;
    for (let i = 0; i < k; i++) {
      const R = rings[i], lo = rings[Math.max(0, i - 1)], hi = rings[Math.min(k - 1, i + 1)]; let cx = 0, cy = 0, cz = 0; for (const q of R) { cx += q[0] / n; cy += q[1] / n; cz += q[2] / n; }
      for (let j = 0; j < n; j++) {
        const a = R[(j + 1) % n], b = R[(j + n - 1) % n], ux = a[0] - b[0], uy = a[1] - b[1], uz = a[2] - b[2], vx = hi[j][0] - lo[j][0], vy = hi[j][1] - lo[j][1], vz = hi[j][2] - lo[j][2];
        let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l; N.push([x, y, z]);
        sum += x * (R[j][0] - cx) + y * (R[j][1] - cy) + z * (R[j][2] - cz);
      }
    }
    const s = sum < 0 ? -1 : 1;
    for (let i = 0; i < k; i++) for (let j = 0; j < n; j++) {
      const q = rings[i][j], o = N[i * n + j]; V3.set(a3, q[0], q[1], q[2]); M4.transformPoint(p, M, a3);
      let x = (M[0] * o[0] + M[4] * o[1] + M[8] * o[2]) * s, y = (M[1] * o[0] + M[5] * o[1] + M[9] * o[2]) * s, z = (M[2] * o[0] + M[6] * o[1] + M[10] * o[2]) * s; const l = Math.hypot(x, y, z) || 1;
      B.vert(p[0], p[1], p[2], x / l, y / l, z / l, mat);
    }
    for (let i = 0; i < k - 1; i++) for (let j = 0; j < n; j++) { const a = base + i * n + j, b = base + i * n + (j + 1) % n, c = a + n, d = b + n; if (s > 0) { B.tri(a, b, c); B.tri(b, d, c); } else { B.tri(a, c, b); B.tri(b, c, d); } }
    return this;
  },
  // layers from the bottom up: [half width, half depth, height]; pw: 2 round ... 6 nearly square; fn bends each point
  stack(layers, mat, pw, M, fn, n) {
    n = n || 20; const e = 2 / (pw || 4), f = v => Math.sign(v) * Math.pow(Math.abs(v), e);
    return this.skin(layers.map(([w, d, y]) => { const R = []; for (let j = 0; j < n; j++) { const a = (j + 0.5) / n * 6.2832; let q = [f(Math.cos(a)) * w, y, f(Math.sin(a)) * d]; if (fn) q = fn(q) || q; R.push(q); } return R; }), mat, M);
  },
  // a pad: w x d, h thick, its middle at (0, 0, 0) of M
  pad(w, d, h, mat, M, fn, pw) { const a = w / 2, b = d / 2, e = Math.min(h * 0.5, a * 0.4, b * 0.4); return this.stack([[0.001, 0.001, -h / 2], [a - e, b - e, -h / 2], [a - e * 0.25, b - e * 0.25, -h * 0.32], [a, b, 0], [a - e * 0.25, b - e * 0.25, h * 0.32], [a - e, b - e, h / 2], [(a - e) * 0.5, (b - e) * 0.5, h * 0.53], [0.001, 0.001, h * 0.53]], mat, pw || 5, M, fn, 20); },
  limb(path, rad, mat, n, ref, M, blunt) {
    n = n || 10; const lo = this.lo; if (lo) n = Math.min(n, 6); const k = path.length, out = [], R = i => { const r = Array.isArray(rad) ? rad[Math.min(i, rad.length - 1)] : rad; return Array.isArray(r) ? r : [r, r]; };
    const ring = (c, T, r, s) => { let u = ref || [1, 0, 0]; if (Math.abs(u[0] * T[0] + u[1] * T[1] + u[2] * T[2]) > 0.95) u = [0, 0, 1]; const d = u[0] * T[0] + u[1] * T[1] + u[2] * T[2]; u = [u[0] - T[0] * d, u[1] - T[1] * d, u[2] - T[2] * d]; const l = Math.hypot(...u) || 1; u = u.map(v => v / l); const w = [T[1] * u[2] - T[2] * u[1], T[2] * u[0] - T[0] * u[2], T[0] * u[1] - T[1] * u[0]], o = []; for (let j = 0; j < n; j++) { const a = j / n * 6.2832, x = Math.cos(a) * r[0] * s, y = Math.sin(a) * r[1] * s; o.push([c[0] + u[0] * x + w[0] * y, c[1] + u[1] * x + w[1] * y, c[2] + u[2] * x + w[2] * y]); } return o; };
    for (let i = 0; i < k; i++) {
      const a = path[Math.max(0, i - 1)], b = path[Math.min(k - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) || 1, T = [(b[0] - a[0]) / l, (b[1] - a[1]) / l, (b[2] - a[2]) / l], r = R(i), c = path[i], e = Math.min(r[0], r[1]) * (blunt ? 0.12 : 0.62), at = q => [c[0] + T[0] * q, c[1] + T[1] * q, c[2] + T[2] * q];
      if (i === 0) { out.push(ring(at(-e), T, r, 0.01)); if (!lo) out.push(ring(at(-e * 0.7), T, r, blunt ? 0.94 : 0.66)); }
      out.push(ring(c, T, r, 1));
      if (i === k - 1) { if (!lo) out.push(ring(at(e * 0.7), T, r, blunt ? 0.94 : 0.66)); out.push(ring(at(e), T, r, 0.01)); }
    }
    return this.skin(out, mat, M);
  },
  leaf(x, y, z, yaw, len, w, droop, mat, rise) {
    const n = 5, c = Math.cos(yaw), s = Math.sin(yaw), up = rise === undefined ? 1.1 : rise, P = []; let d = 0, h = 0, a = up;
    for (let i = 0; i <= n; i++) { const t = i / n, hw = w * Math.sin(Math.min(1, t * 1.25 + 0.12) * 2.9) * 0.5 + (i === n ? -w * 0.05 : 0.002); P.push([x + c * d, y + h, z + s * d, Math.max(0.001, hw)]); d += Math.cos(a) * len / n; h += Math.sin(a) * len / n; a -= droop / n; }
    for (let i = 0; i < n; i++) { const A = P[i], D = P[i + 1], f = (q, e, o) => [q[0] - s * q[3] * e, q[1] + o * q[3] * 0.35, q[2] + c * q[3] * e]; for (const e of [-1, 1]) for (const u of [1, -1]) this._f([f(A, e, 1), [A[0], A[1], A[2]], [D[0], D[1], D[2]], f(D, e, 1)].map(q => [q[0], q[1] + u * 0.0012, q[2]]), c * -0.3 * u, 0.9 * u, s * -0.3 * u, mat, this.m); }
    return this;
  },
  bolts(list, r, mat) { for (const [x, y, z] of list) this.s(x, y, z, r || 0.01, mat || MAT.chrome, 1, 1, 0.55, 6, 4); return this; },
  // a space of its own inside the prop, for the time of fn
  inside(m, fn) { const k = M4.create(), keep = this.m; k.set(m); this.m = k; fn(k); this.m = keep; return this; },

  // ================================================================ furniture
  // an office chair: a padded seat with a rolled front, a curved back on a sprung bar, five legs on twin castors
  chair(mat, tall) {
    if (!this.clear(-0.26, 0, -0.26, 0.26, 0.9, 0.26, 'chair')) return this; this.col(-0.2, 0, -0.2, 0.2, 0.5, 0.2, SURFACE.WOOD);
    const c = !mat || mat === MAT.wood ? MAT.vinyl : mat, y = tall ? 0.64 : 0.47, F = MAT.machIron;
    for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 + 0.3, x = Math.cos(a), z = Math.sin(a); this.limb([[x * 0.03, 0.115, z * 0.03], [x * 0.14, 0.105, z * 0.14], [x * 0.25, 0.078, z * 0.25]], [[0.024, 0.02], [0.02, 0.016], [0.015, 0.011]], F, 8); this.rod(x * 0.245, 0.075, z * 0.245, x * 0.245, 0.045, z * 0.245, 0.007, MAT.chrome, 6); for (const s of [-1, 1]) this.B.cylinder(0, 0, -0.007, 0.007, 0.027, 12, MAT.rubber, this.sub(x * 0.25 - z * s * 0.012, 0.028, z * 0.25 + x * s * 0.012, -a, Math.PI / 2, 0)); }
    this.turn(0, 0, [[0.034, 0.09], [0.034, 0.13], [0.026, 0.14], [0.026, y * 0.62], [0.016, y * 0.62], [0.016, y - 0.03]], F, 12); this.v(-0.09, y - 0.045, -0.11, 0.09, y - 0.02, 0.09, F, 0.006); this.rod(0.08, y - 0.035, 0.02, 0.2, y - 0.045, 0.04, 0.006, MAT.chrome, 6); this.s(0.205, y - 0.045, 0.04, 0.013, MAT.rubber, 1.4, 1, 1, 7, 5);
    this.pad(0.45, 0.43, 0.075, c, this.sub(0, y + 0.02, 0.01), q => [q[0], q[1] + q[0] * q[0] * 0.35 - Math.max(0, q[2] - 0.1) * 0.35, q[2]], 4);
    this.run([[0, y - 0.03, -0.1], [0, y - 0.02, -0.25], [0, y + 0.12, -0.285], [0, y + 0.3, -0.275]], 0.014, F, 8);
    this.pad(0.4, 0.3, 0.06, c, this.sub(0, y + 0.36, -0.235, 0, Math.PI / 2 - 0.12, 0), q => [q[0], q[1] + q[0] * q[0] * 0.9, q[2]], 4);
    this.pad(0.34, 0.24, 0.02, MAT.rubber, this.sub(0, y + 0.36, -0.262, 0, Math.PI / 2 - 0.12, 0), q => [q[0], q[1] + q[0] * q[0] * 0.9, q[2]], 4);
    return this;
  },
  // a little nursery chair: a shaped seat, turned legs, three spindles and a rounded top rail
  stool(x, z, k, yaw) {
    const C = [MAT.toyRed, MAT.toyBlue, MAT.toyMint, MAT.toyPurple][k % 4];
    return this.inside(this.sub(x, 0, z, yaw || 0), () => {
      this.pad(0.31, 0.29, 0.036, C, this.sub(0, 0.275, 0), q => [q[0], q[1] - 0.05 * (0.022 - Math.min(0.022, q[0] * q[0] + q[2] * q[2])) * 12, q[2]], 4);
      for (const a of [-1, 1]) { for (const f of [-1, 1]) this.limb([[a * 0.11, 0.26, f * 0.1], [a * 0.122, 0.17, f * 0.113], [a * 0.128, 0.13, f * 0.12], [a * 0.142, 0.006, f * 0.135]], [0.013, 0.018, 0.013, 0.011], MAT.wood, 8, null, null, true); this.rod(a * 0.13, 0.12, -0.12, a * 0.13, 0.12, 0.12, 0.007, MAT.wood, 6); this.limb([[a * 0.12, 0.28, -0.12], [a * 0.13, 0.44, -0.145], [a * 0.128, 0.56, -0.165]], [0.013, 0.012, 0.011], MAT.wood, 8); }
      for (const a of [-0.055, 0, 0.055]) this.rod(a, 0.285, -0.12, a, 0.5, -0.158, 0.0065, MAT.wood, 6);
      this.limb([[-0.155, 0.535, -0.155], [-0.08, 0.56, -0.172], [0, 0.566, -0.176], [0.08, 0.56, -0.172], [0.155, 0.535, -0.155]], [[0.012, 0.03], [0.013, 0.042], [0.013, 0.046], [0.013, 0.042], [0.012, 0.03]], C, 10, [0, 0, 1]);
    });
  },
  // a low round nursery table: an apron under a lipped top, legs turned with a ball and a taper, wax drawings left on it
  table(r, chairs, mat) {
    if (!this.clear(-r, 0, -r, r, 0.6, r, 'little table')) return this; this.col(-r * 0.8, 0, -r * 0.8, r * 0.8, 0.52, r * 0.8, SURFACE.WOOD); const M = mat || MAT.toyYellow;
    this.turn(0, 0, [[0, 0.492], [r - 0.03, 0.492], [r - 0.008, 0.498], [r, 0.51], [r - 0.004, 0.524], [r - 0.02, 0.53]], MAT.wood, 32); this.turn(0, 0, [[r - 0.02, 0.53], [r - 0.032, 0.529], [0, 0.529]], M, 32); this.turn(0, 0, [[r * 0.78, 0.42], [r * 0.8, 0.42], [r * 0.8, 0.492]], MAT.wood, 28);
    for (let i = 0; i < 4; i++) { const a = i / 4 * 6.283 + 0.78, c = Math.cos(a), s = Math.sin(a), P = t => [c * r * (0.7 + t * 0.1), 0.49 - t * 0.485, s * r * (0.7 + t * 0.1)]; this.limb([P(0), P(0.18), P(0.22), P(0.3), P(0.38), P(0.42), P(0.9), P(1)], [0.03, 0.03, 0.018, 0.034, 0.018, 0.026, 0.016, 0.02], MAT.wood, 12, null, null, true); }
    for (let i = 0; i < (chairs || 0); i++) { const a = i / chairs * 6.283 + 0.4; this.stool(Math.cos(a) * (r + 0.22), Math.sin(a) * (r + 0.22), i, -a - Math.PI / 2); }
    for (let i = 0; i < 3; i++) this.q(this.pick(['kSun', 'kHouse', 'kHim', 'kPosie', 'kFam']), (this.R() - 0.5) * r, 0.534 + i * 0.002, (this.R() - 0.5) * r, 0.3, 0, 't', this.R() * 6);
    for (let i = 0; i < 5; i++) { const a = this.R() * 6.283, d = this.R() * r * 0.7, x = Math.cos(a) * d, z = Math.sin(a) * d, b = this.R() * 6; this.limb([[x, 0.536, z], [x + Math.cos(b) * 0.07, 0.536, z + Math.sin(b) * 0.07], [x + Math.cos(b) * 0.084, 0.536, z + Math.sin(b) * 0.084]], [0.0055, 0.0055, 0.002], [MAT.toyRed, MAT.toyBlue, MAT.toyYellow, MAT.toyMint, MAT.toyPurple][i], 6, null, null, true); }
    return this;
  },
  // ================================================================ stores
  // an oil drum: rolled rims, two swaged ribs, bungs, a dent or two, its stencilled label
  drum(mat, lying, lid) {
    const r = 0.29, h = 0.88, M = !mat || mat === MAT.rustIron ? this.pick([MAT.machIron, MAT.redPlate, MAT.panelOlive]) : mat, d0 = this.R() * 6.28, d1 = this.R() * 6.28, y1 = 0.2 + this.R() * 0.5;
    const body = m => {
      const L = [[r - 0.004, 0.012], [r + 0.004, 0.004], [r + 0.008, 0.014], [r + 0.002, 0.026], [r - 0.012, 0.032]]; for (const q of [0.31, 0.655]) L.push([r - 0.012, h * q - 0.035], [r - 0.004, h * q - 0.022], [r + 0.01, h * q - 0.008], [r + 0.01, h * q + 0.008], [r - 0.004, h * q + 0.022], [r - 0.012, h * q + 0.035]); L.push([r - 0.012, h - 0.032], [r + 0.002, h - 0.026], [r + 0.008, h - 0.014], [r + 0.004, h - 0.003], [r - 0.006, h], [r - 0.014, h - 0.006], [r - 0.018, h - 0.022]);
      this.stack(L.map(([a, y]) => [a, a, y]), M, 2, m, q => { const a = Math.atan2(q[2], q[0]), e = (A, Y, k, w) => { const t = Math.abs(((a - A + 9.4248) % 6.2832) - 3.1416) / w, u = Math.abs(q[1] - Y) / 0.17; return t < 1 && u < 1 ? k * (1 - t * t) * (1 - u * u) : 0; }, s = 1 - e(d0, y1, 0.13, 0.6) - e(d1, 0.5, 0.07, 0.4); return [q[0] * s, q[1], q[2] * s]; }, 28);
      this.turn(0, 0, [[r - 0.018, h - 0.022], [r * 0.5, h - 0.019], [0, h - 0.018]], M, 24, m); this.turn(0, 0, [[0, 0.01], [r - 0.004, 0.012]], M, 24, m);
      this.turn(0.17, 0.04, [[0.034, h - 0.022], [0.034, h - 0.008], [0.026, h - 0.005], [0.026, h - 0.002], [0, h - 0.002]], MAT.chrome, 10, m); this.turn(-0.17, -0.06, [[0.02, h - 0.022], [0.02, h - 0.01], [0, h - 0.009]], MAT.chrome, 8, m);
    };
    if (lying) { if (!this.clear(-0.46, 0, -0.3, 0.46, 0.6, 0.3, 'drum')) return this; this.col(-0.44, 0, -0.26, 0.44, 0.55, 0.26); const m = M4.create(); m.set(this.sub(h / 2, r + 0.008, 0, 0, 0, Math.PI / 2)); body(m); return this; }
    if (!this.clear(-0.3, 0, -0.3, 0.3, h, 0.3, 'drum')) return this; this.col(-0.26, 0, -0.26, 0.26, h, 0.26); body(this.m); if (lid) this.q(lid, 0, h * 0.485, r + 0.004, 0.2, 0, 'f'); return this;
  },
  // a pail: rolled rim, a foot ring, pressed rings, ears and a wire bail with a wooden grip fallen to one side
  bucket(x, z, mat, y) {
    y = y || 0; const M = !mat || mat === MAT.rustIron ? MAT.chrome : mat;
    this.turn(x, z, [[0, y + 0.01], [0.104, y + 0.01], [0.106, y], [0.112, y], [0.113, y + 0.02], [0.128, y + 0.13], [0.132, y + 0.135], [0.13, y + 0.142], [0.147, y + 0.25], [0.155, y + 0.252], [0.158, y + 0.258], [0.154, y + 0.264], [0.146, y + 0.262], [0.142, y + 0.25], [0.11, y + 0.03], [0, y + 0.03]], M, 20);
    for (const s of [-1, 1]) this.v(x + s * 0.145 - 0.006, y + 0.2, z - 0.018, x + s * 0.145 + 0.006, y + 0.262, z + 0.018, M, 0.004);
    const P = []; for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI; P.push([x + Math.cos(a) * 0.152, y + 0.235 + Math.sin(a) * 0.035, z + Math.sin(a) * 0.165]); } this.run(P, 0.0035, MAT.steel, 5); this.limb([P[5], P[6], P[7]], [0.01, 0.012, 0.01], MAT.wood, 8, null, null, true); return this;
  },
  // the cleaner's bucket and mop: a tangle of cotton strings spread on the wet floor
  mop() {
    if (!this.clear(-0.3, 0, 0.02, 0.3, 1.5, 0.45, 'mop')) return this; const R = this.R; this.stack([[0.001, 0.001, 0.04], [0.15, 0.11, 0.04], [0.165, 0.12, 0.06], [0.2, 0.145, 0.3], [0.212, 0.155, 0.305], [0.212, 0.155, 0.318], [0.196, 0.14, 0.318], [0.16, 0.11, 0.09], [0.001, 0.001, 0.09]], MAT.toyYellow, 3, this.sub(-0.06, 0, 0.2), null, 24);
    for (const a of [-1, 1]) for (const b of [-1, 1]) { this.B.cylinder(0, 0, -0.01, 0.01, 0.026, 12, MAT.rubber, this.sub(-0.06 + a * 0.13, 0.026, 0.2 + b * 0.085, 0.4, Math.PI / 2, 0)); } this.turn(-0.06, 0.2, [[0, 0.24], [0.15, 0.24]], MAT.screen, 16);
    // (the wringer hung on the rim)
    this.v(-0.24, 0.31, 0.11, -0.05, 0.4, 0.29, MAT.toyYellow, 0.02); this.v(-0.22, 0.395, 0.13, -0.07, 0.402, 0.27, MAT.rubber, 0.003); this.run([[-0.235, 0.37, 0.27], [-0.235, 0.62, 0.3], [-0.235, 0.66, 0.34]], 0.009, MAT.steel, 7); this.s(-0.235, 0.67, 0.345, 0.016, MAT.rubber, 1, 1, 1.6, 8, 5);
    const hx = 0.24, hz = 0.3; this.limb([[hx, 0.15, hz], [hx - 0.02, 0.8, 0.17], [hx - 0.04, 1.42, 0.035]], 0.0125, MAT.wood, 8); this.limb([[hx + 0.002, 0.06, hz + 0.01], [hx, 0.17, hz]], [0.03, 0.017], MAT.toyRed, 9);
    for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283 + R() * 0.2, l = 0.1 + R() * 0.1, e = R() * 0.5 - 0.25; this.limb([[hx + Math.cos(a) * 0.012, 0.085, hz + 0.01 + Math.sin(a) * 0.012], [hx + Math.cos(a) * 0.05, 0.05 + R() * 0.02, hz + 0.01 + Math.sin(a) * 0.05], [hx + Math.cos(a + e) * l, 0.01, hz + 0.01 + Math.sin(a + e) * l]], [0.006, 0.008, 0.006], i % 5 ? MAT.clothCream : MAT.canvas, 5); }
    this.q('oil', 0.35, 0.021, 0.4, 0.8, 0.8, 't', 1); return this;
  },
  // a dome-topped bin with a swing flap and a pedal, its papers missed and lying round it
  bin(mat) {
    if (!this.clear(-0.2, 0, -0.2, 0.2, 0.6, 0.2, 'bin')) return this; this.col(-0.17, 0, -0.17, 0.17, 0.55, 0.17); const M = mat || MAT.enamel, R = this.R;
    this.turn(0, 0, [[0, 0], [0.165, 0], [0.172, 0.012], [0.172, 0.04], [0.16, 0.046]], MAT.rubber, 22); this.turn(0, 0, [[0.16, 0.046], [0.166, 0.05], [0.18, 0.44], [0.19, 0.444], [0.192, 0.452], [0.19, 0.46]], M, 22); this.turn(0, 0, [[0.19, 0.46], [0.186, 0.5], [0.165, 0.56], [0.12, 0.605], [0.06, 0.628], [0, 0.634]], MAT.chrome, 22);
    this.inside(this.sub(0, 0.53, 0.158, 0, -0.5, 0), () => { this.v(-0.085, -0.055, -0.01, 0.085, 0.055, 0.012, MAT.rubber, 0.008); }); this.v(-0.045, 0.006, 0.15, 0.045, 0.02, 0.235, MAT.chrome, 0.006);
    for (let i = 0; i < 4; i++) { const a = R() * 6.283, d = 0.24 + R() * 0.16; this.crumple(Math.cos(a) * d, 0.035, Math.sin(a) * d, 0.036 + R() * 0.012); } return this;
  },
  crumple(x, y, z, r) { const s = this.R() * 50; return this.stack([[0.01, 0.01, -1], [0.55, 0.6, -0.8], [0.95, 0.85, -0.25], [0.9, 1.0, 0.3], [0.6, 0.55, 0.8], [0.01, 0.01, 1]].map(l => l.map(v => v * r)), MAT.clothCream, 2, this.sub(x, y, z, s), q => { const k = 1 + Math.sin(q[0] * 220 + s) * 0.16 + Math.sin(q[2] * 260 + q[1] * 190 + s * 2) * 0.18; return [q[0] * k, q[1] * k, q[2] * k]; }, 9); },
  // a doll part. r: how big; k: which
  part(x, y, z, r, k) { if (r < 0.11 && !this.lo) return this.low(() => this.part(x, y, z, r, k));
    k = ((k % 4) + 4) % 4; const R = this.R;
    if (k === 0) return this.dollHead(x, y, z, r, R() * 6.283, (R() - 0.5) * 1.4);
    if (k === 1) { const a = R() * 6.283, c = Math.cos(a), s = Math.sin(a), P = (t, u) => [x + c * r * t, y + r * u, z + s * r * t]; this.limb([P(-1.3, 0), P(-0.5, 0.06), P(0.2, 0.02), P(0.95, -0.02), P(1.12, -0.02)], [0.34, 0.4, 0.3, 0.27, 0.2].map(v => v * r), MAT.dollSkin, 8); this.limb([P(1.15, -0.02), P(1.5, -0.03), P(1.85, -0.06)], [[0.26 * r, 0.18 * r], [0.32 * r, 0.17 * r], [0.22 * r, 0.12 * r]], MAT.dollSkin, 8); this.limb([[x + c * r * 1.3 - s * r * 0.24, y, z + s * r * 1.3 + c * r * 0.24], [x + c * r * 1.6 - s * r * 0.42, y, z + s * r * 1.6 + c * r * 0.42]], 0.085 * r, MAT.dollSkin, 6); this.rod(...P(-1.6, 0), ...P(-1.2, 0), r * 0.12, MAT.steel, 7); return this; }
    if (k === 2) { const e = [R() - 0.5, 0.8, R() - 0.5]; this.s(x, y, z, r * 0.44, MAT.plastic, 1, 1, 1, 12, 9); const l = Math.hypot(...e), P = t => [x + e[0] / l * r * t, y + e[1] / l * r * t, z + e[2] / l * r * t]; this.s(...P(0.26), r * 0.23, this.pick([MAT.toyBlue, MAT.toyMint, MAT.wood]), 1, 1, 1, 10, 8); this.s(...P(0.38), r * 0.13, MAT.rubber, 1, 1, 1, 8, 6); return this; }
    const a = R() * 6.283, c = Math.cos(a), s = Math.sin(a), P = (t, u) => [x + c * r * t, y + r * u, z + s * r * t], C = this.pick([MAT.toyRed, MAT.rubber, MAT.toyBlue]); this.limb([P(-1.3, 0), P(-0.7, 0.05), P(0, 0.02), P(0.7, 0)], [0.44, 0.42, 0.34, 0.24].map(v => v * r), MAT.dollSkin, 8); this.limb([P(0.62, 0), P(0.95, 0)], 0.3 * r, MAT.clothCream, 8, null, null, true); this.limb([P(0.95, -0.02), P(1.2, 0.12), P(1.3, 0.5), P(1.28, 0.75)], [0.3, 0.32, 0.27, 0.24].map(v => v * r), C, 8); return this;
  },
  // a doll's head: brow, cheeks, chin and a button nose, lids with lashes (or an empty eye), a rosebud mouth, moulded
  // curls down to the ears, and the hollow of its neck
  dollHead(x, y, z, r, yaw, tilt) {
    const R = this.R, big = !this.lo, n = this.lo ? 11 : 18, L = this.lo ? 6 : 11, H = this.pick([MAT.hairRed, MAT.hairDark, MAT.dollHair, MAT.hairDark]), blind = R() < 0.35 ? (R() < 0.5 ? -1 : 1) : 0;
    const face = (q, hair) => {
      const [X, Y, Z] = q, f = Math.max(0, Z); let w = 1, px = X * 0.9, py = Y * 1.06, pz = Z * 0.95; const g = (a, b, sx, sy) => Math.exp(-((X - a) * (X - a)) / (sx * sx) - ((Y - b) * (Y - b)) / (sy * sy)) * (Z > 0 ? 1 : 0);
      if (Y < -0.25) { const t = (-0.25 - Y) / 0.75; px *= 1 - t * 0.34; pz *= 1 - t * 0.12; }
      w += (g(0.42, -0.3, 0.26, 0.24) + g(-0.42, -0.3, 0.26, 0.24)) * 0.09 - (g(0.34, 0.03, 0.17, 0.13) + g(-0.34, 0.03, 0.17, 0.13)) * 0.09 + g(0, -0.17, 0.1, 0.1) * 0.13 + g(0, -0.72, 0.2, 0.14) * 0.08 + g(0, -0.43, 0.2, 0.08) * 0.05;
      if (hair) w = 1.07 + Math.sin(Math.atan2(X, -Z) * 9 + Y * 5) * 0.035 + (Y > 0.5 ? 0.02 : 0); return [px * w * r, py * w * r, pz * w * r];
    };
    const sphere = (a0, a1, hair, keep) => { const O = []; for (let i = 0; i <= L; i++) { const t = a0 + (a1 - a0) * i / L, ring = []; for (let j = 0; j < n; j++) { const a = j / n * 6.2832; let T = t; if (keep) T = keep(a, t, i / L); ring.push(face([Math.sin(T) * Math.sin(a), Math.cos(T), Math.sin(T) * Math.cos(a)], hair)); } O.push(ring); } return O; };
    return this.inside(this.sub(x, y, z, yaw || 0, tilt || 0, 0), () => {
      this.skin(sphere(0.02, 2.86), MAT.dollSkin); this.turn(0, 0, [[0.3 * r, -0.94 * r], [0.27 * r, -1.16 * r], [0.31 * r, -1.2 * r], [0.2 * r, -1.2 * r], [0.18 * r, -1.0 * r], [0, -1.0 * r]], MAT.dollSkin, 12);
      // the hair comes down to the ears at the sides and the nape behind, and stops in a fringe over the brow
      this.skin(sphere(0.02, 2.2, true, (a, t, u) => { const f = Math.cos(a), end = f > 0.35 ? 0.98 + Math.sin(a * 11) * 0.05 : 1.0 + (0.35 - f) * 0.95; return 0.02 + (Math.min(2.25, end) - 0.02) * u; }), H);
      for (const s of [-1, 1]) {
        const ex = s * 0.33 * r, ey = 0.03 * r, ez = 0.8 * r; if (blind === s) { this.s(ex, ey, ez * 0.98, r * 0.15, MAT.rubber, 1, 0.9, 0.45, 10, 7); continue; }
        this.s(ex, ey, ez * 0.96, r * 0.155, MAT.plastic, 1, 0.82, 0.62, 10, 8); if (big) this.s(ex, ey - r * 0.01, ez * 1.06, r * 0.085, this.pick([MAT.toyBlue, MAT.wood, MAT.toyMint]), 1, 1, 0.5, 9, 6); this.s(ex, ey - r * 0.01, ez * 1.1, r * 0.045, MAT.rubber, 1, 1, 0.5, 8, 5); if (big) this.s(ex, ey + r * 0.07, ez * 0.985, r * 0.17, MAT.dollSkin, 1, 0.55, 0.64, 10, 7);
        if (big) this.limb([[ex - s * r * 0.15, ey + r * 0.0, ez * 1.03], [ex, ey + r * 0.05, ez * 1.13], [ex + s * r * 0.17, ey + r * 0.03, ez * 0.98]], [r * 0.008, r * 0.016, r * 0.01], MAT.rubber, 5); if (big) this.s(s * r * 0.5, -0.27 * r, 0.7 * r, r * 0.15, MAT.handRose, 1, 0.8, 0.3, 9, 6);
      }
      if (!big) { this.s(0, -0.44 * r, 0.87 * r, r * 0.09, MAT.lipMid, 1.2, 0.7, 0.6); return; }
      this.s(-r * 0.05, -0.435 * r, 0.87 * r, r * 0.055, MAT.lipMid, 1.2, 0.8, 0.6, 8, 5); this.s(r * 0.05, -0.435 * r, 0.87 * r, r * 0.055, MAT.lipMid, 1.2, 0.8, 0.6, 8, 5); this.s(0, -0.49 * r, 0.865 * r, r * 0.05, MAT.lipMid, 1.3, 0.8, 0.6, 8, 5);
    });
  },
  // a pot of something that has been let go: a flared pot with a rim, dry soil, long bent leaves, a few flowers hanging on
  tub(k, r) {
    r = r || 0.24; if (!this.clear(-r, 0, -r, r, 0.7, r, 'tub')) return this; this.col(-r * 0.8, 0, -r * 0.8, r * 0.8, 0.4, r * 0.8, SURFACE.WOOD); const R = this.R, M = [MAT.toyRed, MAT.card, MAT.toyBlue][k % 3];
    this.turn(0, 0, [[0, 0.012], [r * 0.66, 0.012], [r * 0.68, 0], [r * 0.72, 0.01], [r * 0.93, 0.28], [r * 1.02, 0.285], [r * 1.07, 0.3], [r * 1.08, 0.37], [r * 1.05, 0.39], [r * 0.97, 0.39], [r * 0.94, 0.36], [r * 0.93, 0.33]], M, 26); this.turn(0, 0, [[r * 0.94, 0.33], [r * 0.5, 0.345], [0, 0.352]], MAT.burnt, 16); this.turn(0, 0, [[r * 0.88, 0], [r * 0.95, 0.008], [r * 0.98, 0.035], [r * 0.95, 0.035], [r * 0.9, 0.014], [0, 0.014]], M, 24);
    for (let i = 0; i < 15; i++) { const a = i * 2.4 + R() * 0.5, d = R() * r * 0.35, dead = R() < 0.3; this.leaf(Math.cos(a) * d, 0.34, Math.sin(a) * d, a, 0.34 + R() * 0.34, 0.05 + R() * 0.03, dead ? 2.9 : 1.1 + R() * 1.1, dead ? MAT.canvas : MAT.clothGreen, 1.25 - R() * 0.35); }
    if (k % 2 === 0) for (let i = 0; i < 5; i++) { const a = R() * 6.283, b = 0.08 + R() * 0.1, h = 0.66 + R() * 0.24, X = Math.cos(a) * b, Z = Math.sin(a) * b, C = this.pick([MAT.toyRed, MAT.toyYellow, MAT.furMagenta, MAT.toyPurple]); this.run([[X * 0.3, 0.34, Z * 0.3], [X * 0.6, 0.52, Z * 0.6], [X, h, Z]], 0.0045, MAT.clothGreen, 5); for (let q = 0; q < 7; q++) this.leaf(X, h, Z, q * 0.8976 + a, 0.065, 0.034, 1.2, C, 0.55); this.s(X, h + 0.008, Z, 0.016, MAT.toyYellow, 1, 0.7, 1, 8, 5); }
    return this;
  },
  // a rocking horse with a horse's shape: barrel, neck, cheek and muzzle, hooves, a yarn mane, saddle and bridle
  horse() {
    if (!this.clear(-0.3, 0, -0.6, 0.3, 1.0, 0.6, 'rocking horse')) return this; this.col(-0.2, 0, -0.45, 0.2, 0.75, 0.45, SURFACE.WOOD); const W = MAT.clothCream, R = this.R;
    this.limb([[0, 0.6, -0.33], [0, 0.615, -0.25], [0, 0.585, -0.08], [0, 0.58, 0.08], [0, 0.6, 0.22], [0, 0.63, 0.31]], [[0.075, 0.08], [0.125, 0.125], [0.125, 0.125], [0.128, 0.13], [0.118, 0.13], [0.07, 0.09]], W, 16);
    this.limb([[0, 0.62, 0.22], [0, 0.76, 0.31], [0, 0.88, 0.37], [0, 0.96, 0.4]], [[0.085, 0.125], [0.062, 0.095], [0.05, 0.07], [0.045, 0.055]], W, 14); this.limb([[0, 0.965, 0.37], [0, 0.945, 0.45], [0, 0.89, 0.54], [0, 0.85, 0.6]], [[0.05, 0.06], [0.056, 0.07], [0.04, 0.048], [0.038, 0.042]], W, 14);
    for (const s of [-1, 1]) {
      this.limb([[s * 0.03, 1.0, 0.375], [s * 0.042, 1.04, 0.37], [s * 0.046, 1.075, 0.375]], [[0.018, 0.012], [0.016, 0.01], [0.004, 0.003]], W, 8); this.s(s * 0.05, 0.955, 0.445, 0.015, MAT.rubber, 0.6, 1, 1, 9, 7); this.s(s * 0.028, 0.858, 0.62, 0.008, MAT.rubber, 0.7, 1, 1, 6, 4);
      for (const q of [-1, 1]) { const z = q * 0.24, P = [[s * 0.075, 0.56, z], [s * 0.1, 0.42, z + q * 0.02], [s * 0.125, 0.3, z + q * 0.06], [s * 0.15, 0.16, z + q * 0.095]]; this.limb(P, [[0.05, 0.062], [0.032, 0.04], [0.024, 0.028], [0.022, 0.024]], W, 10); this.limb([[s * 0.15, 0.165, z + q * 0.095], [s * 0.16, 0.115, z + q * 0.11]], [0.026, 0.034], MAT.rubber, 10, null, null, true); }
      // the rocker: a bent board on edge, its painted line
      const K = [], J = []; for (let i = 0; i <= 14; i++) { const a = -0.64 + i / 14 * 1.28; K.push([s * 0.17, 1.02 - Math.cos(a) * 0.98, Math.sin(a) * 0.98]); J.push([s * 0.184, 1.02 - Math.cos(a) * 0.98, Math.sin(a) * 0.98]); } this.limb(K, [[0.012, 0.032]], MAT.toyRed, 8, null, null, true); this.limb(J, 0.004, MAT.toyYellow, 5);
      this.run([[s * 0.058, 0.9, 0.5], [s * 0.062, 0.98, 0.4], [s * 0.02, 1.01, 0.4]], 0.006, MAT.clothWine, 5); this.run([[s * 0.05, 0.9, 0.51], [s * 0.075, 0.82, 0.36], [s * 0.05, 0.78, 0.24]], 0.0055, MAT.clothWine, 5); this.run([[s * 0.13, 0.66, 0.02], [s * 0.15, 0.46, 0.03]], 0.008, MAT.clothWine, 6); this.o(s * 0.153, 0.425, 0.03, 0.032, 0.006, MAT.oldBrass, 'z', 14, 6);
    }
    for (const z of [-0.45, 0.45]) this.v(-0.18, 0.105, z - 0.03, 0.18, 0.125, z + 0.03, MAT.wood, 0.005); this.rod(-0.13, 0.885, 0.36, 0.13, 0.885, 0.36, 0.012, MAT.wood, 8); for (const s of [-1, 1]) this.s(s * 0.135, 0.885, 0.36, 0.019, MAT.toyRed, 1, 1, 1, 9, 6);
    this.pad(0.23, 0.27, 0.05, MAT.toyBlue, this.sub(0, 0.715, -0.05), q => [q[0], q[1] - q[0] * q[0] * 4.5 + q[2] * q[2] * 1.9, q[2]], 3); this.pad(0.28, 0.33, 0.014, MAT.clothWine, this.sub(0, 0.702, -0.05), q => [q[0], q[1] - q[0] * q[0] * 4.6 + q[2] * q[2] * 0.6, q[2]], 4);
    for (let i = 0; i < 20; i++) { const t = i / 19, y = 0.72 + t * 0.3, z = 0.19 + t * 0.16 + (t > 0.85 ? 0.04 : 0), s = i % 2 ? 1 : -1; this.limb([[0, y, z], [s * 0.045, y + 0.005, z - 0.015], [s * (0.075 - t * 0.02), y - 0.06, z - 0.02], [s * 0.078, y - 0.12 - R() * 0.03, z + 0.005]], [0.012, 0.014, 0.011, 0.005], MAT.hairRed, 6); }
    for (let i = 0; i < 9; i++) { const a = (i / 8 - 0.5) * 0.1; this.limb([[a * 0.3, 0.64, -0.38], [a * 0.9, 0.63, -0.45], [a * 1.3, 0.5, -0.49], [a * 1.1, 0.33 + R() * 0.05, -0.47]], [0.01, 0.015, 0.014, 0.005], MAT.hairRed, 6); }
    return this;
  },
  // a toy chest with a barrel lid thrown back, brass corners, a hasp; what was in it spilling out
  chest(mat) {
    if (!this.clear(-0.5, 0, 0, 0.5, 0.9, 0.55, 'toy chest')) return this; this.col(-0.5, 0, 0, 0.5, 0.52, 0.52, SURFACE.WOOD); const M = mat || MAT.toyRed, W = MAT.wood;
    for (const [a, b, c, d] of [[-0.49, 0.03, 0.49, 0.055], [-0.49, 0.475, 0.49, 0.5], [-0.49, 0.03, -0.465, 0.5], [0.465, 0.03, 0.49, 0.5]]) for (let i = 0; i < 3; i++) this.v(a, 0.05 + i * 0.145, b, c, 0.19 + i * 0.145, d, M, 0.006); this.b(-0.47, 0.05, 0.04, 0.47, 0.3, 0.48, MAT.rubber); this.v(-0.51, 0, 0.01, 0.51, 0.06, 0.52, W, 0.01); for (const [a, b] of [[0.012, 0.055], [0.475, 0.518]]) this.v(-0.505, 0.475, a, 0.505, 0.505, b, W, 0.006); for (const x of [-0.505, 0.465]) this.v(x, 0.475, 0.03, x + 0.04, 0.505, 0.5, W, 0.006);
    for (const s of [-1, 1]) for (const z of [0.03, 0.5]) { this.v(s * 0.497 - 0.008, 0.05, z - 0.03, s * 0.497 + 0.008, 0.49, z + 0.03, MAT.oldBrass, 0.004); } for (const x of [-0.26, 0.26]) { this.v(x - 0.022, 0.03, 0.498, x + 0.022, 0.5, 0.508, MAT.oldBrass, 0.003); this.bolts([0.1, 0.25, 0.4].map(y => [x, y, 0.51]), 0.008, MAT.oldBrass); }
    this.v(-0.045, 0.36, 0.498, 0.045, 0.47, 0.512, MAT.oldBrass, 0.006); this.s(0, 0.41, 0.514, 0.011, MAT.rubber, 1, 1.5, 0.4, 7, 5); for (const s of [-1, 1]) this.o(s * 0.515, 0.3, 0.26, 0.05, 0.008, MAT.oldBrass, 'x', 14, 6);
    // the lid: curved staves between two ends
    this.inside(this.sub(0, 0.5, 0.03, 0, -1.85, 0), () => { const n = 7, A = i => { const a = i / n * Math.PI; return [0.235 - Math.cos(a) * 0.235, Math.sin(a) * 0.13]; }; for (let i = 0; i < n; i++) { const [z0, y0] = A(i), [z1, y1] = A(i + 1), l = Math.hypot(z1 - z0, y1 - y0), m = this.sub(0, (y0 + y1) / 2, (z0 + z1) / 2, 0, -Math.atan2(y1 - y0, z1 - z0), 0); const t = M4.create(); t.set(m); this.v(-0.49, -0.01, -l / 2 - 0.002, 0.49, 0.01, l / 2 + 0.002, M, 0.005, t); for (const x of [-0.26, 0.26]) this.v(x - 0.022, 0.008, -l / 2 - 0.003, x + 0.022, 0.016, l / 2 + 0.003, MAT.oldBrass, 0.002, t); } });
    const k0 = Math.floor(this.R() * 4); this.plaything(k0 % 2 ? 'bear' : 'rabbit', -0.2, 0.3, 0.25, 0.25, 0.1, 0.16, 1, { hair: 260 }); this.low(() => this.plaything(k0 < 2 ? 'doll' : 'monkey', 0.2, 0.29, 0.24, -0.3, 0.05, -0.2)); this.plaything('block', 0.02, 0.4, 0.4, 0.5, 0.3, 0.1); this.plaything('ball', 0.0, 0.36, 0.14, 1, 0, 0, 0.75); for (let i = 0; i < 6; i++) this.toy(-0.38 + i * 0.15, 0.34 + this.R() * 0.08, 0.13 + this.R() * 0.28, 0.1, i * 3); this.q('logo', 0, 0.22, 0.51, 0.2, 0.2, 'f'); return this;
  },
  // a small toy: a ball, a block, a doll's head, a stuffed bear's head, a spinning top
  toy(x, y, z, r, k) { if (!this.lo) return this.low(() => this.toy(x, y, z, r, k));
    const R = this.R; k %= 5; if (k === 0) return this.dollHead(x, y, z, r * 0.9, R() * 6.28, R() - 0.5); if (k === 1) return this.s(x, y, z, r, this.pick([MAT.toyRed, MAT.toyBlue, MAT.toyYellow]), 1, 1, 1, 14, 10).o(x, y, z, r * 0.99, r * 0.07, MAT.clothCream, this.pick(['x', 'z', 'y']), 18, 5); if (k === 2) return this.block(x, y - r * 0.6, z, r * 1.3, Math.floor(R() * 5), R() * 6);
    if (k === 3) { const C = this.pick([MAT.furTan, MAT.furMagenta, MAT.furTeal, MAT.furLilac]); return this.inside(this.sub(x, y, z, R() * 6.28, R() - 0.5, R() - 0.5), () => { this.s(0, 0, 0, r, C, 1.05, 0.95, 0.95, 12, 9); for (const s of [-1, 1]) { this.s(s * r * 0.72, r * 0.68, 0, r * 0.36, C, 1, 1, 0.6, 9, 7); this.s(s * r * 0.72, r * 0.68, r * 0.14, r * 0.22, MAT.furLight, 1, 1, 0.5, 8, 6); this.s(s * r * 0.34, r * 0.16, r * 0.86, r * 0.1, MAT.rubber, 1, 1, 0.5, 8, 6); } this.s(0, -r * 0.24, r * 0.78, r * 0.36, MAT.furLight, 1.15, 0.85, 0.7, 10, 7); this.s(0, -r * 0.1, r * 1.02, r * 0.11, MAT.rubber, 1.3, 0.9, 0.7, 8, 5); }); }
    return this.inside(this.sub(x, y, z, 0, 0.9, R() * 6), () => { this.turn(0, 0, [[0, -r], [r * 0.16, -r * 0.7], [r * 0.9, 0], [r * 0.95, r * 0.14]], MAT.toyRed, 16); this.turn(0, 0, [[r * 0.95, r * 0.14], [r * 0.5, r * 0.5], [r * 0.14, r * 0.62], [r * 0.12, r * 1.05], [0, r * 1.1]], MAT.toyYellow, 16); });
  },

  // ================================================================ plant and machinery
  // a wall fan: a deep square frame, a round throat, six twisted blades on a hub, a wire guard
  fan(r) {
    r = r || 0.8; if (!this.clear(-r - 0.1, -r - 0.1, 0.02, r + 0.1, r + 0.1, 0.24, 'fan')) return this; const a = r + 0.12, F = MAT.panelOlive;
    this.b(-a, -a, 0, a, a, 0.012, MAT.rubber); for (const s of [-1, 1]) { this.v(-a, s * a - 0.055, 0, a, s * a + 0.055, 0.22, F, 0.016); this.v(s * a - 0.055, -a, 0, s * a + 0.055, a, 0.22, F, 0.016); this.bolts([-0.9, 0.9].flatMap(q => [[q * a, s * a, 0.222], [s * a, q * 0.3 * a, 0.222]]), 0.018); }
    // the corners closed in to a round throat
    for (let q = 0; q < 4; q++) for (let i = 0; i < 6; i++) { const t0 = q * 1.5708 + i / 6 * 1.5708, t1 = t0 + 0.2618, C = t => { const c = Math.cos(t), s = Math.sin(t), k = Math.min(1 / Math.max(0.001, Math.abs(c)), 1 / Math.max(0.001, Math.abs(s))) * (a - 0.05); return [c * k, s * k]; }, A = C(t0), D = C(t1); this._f([[Math.cos(t0) * r, Math.sin(t0) * r, 0.16], [A[0], A[1], 0.16], [D[0], D[1], 0.16], [Math.cos(t1) * r, Math.sin(t1) * r, 0.16]], 0, 0, 1, F, this.m); }
    this.turn(0, 0, [[r * 1.0, 0.02], [r * 0.97, 0.05], [r * 0.97, 0.13], [r * 1.0, 0.165], [r * 1.035, 0.17], [r * 1.04, 0.158]].reverse().map(([q, y]) => [q, y]), MAT.machIron, 36, this._z(0));
    for (let i = 0; i < 6; i++) { const m = M4.create(); m.set(this.sub(0, 0, 0.09, 0, 0, i / 6 * 6.283 + 0.2)); const rings = []; for (let j = 0; j <= 6; j++) { const t = j / 6, y = r * (0.15 + t * 0.78), w = r * (0.13 + Math.sin(t * 2.6 + 0.35) * 0.15), tw = 0.95 - t * 0.6, o = []; for (let q = 0; q < 10; q++) { const b = q / 10 * 6.283, cx = Math.cos(b) * w, cz = Math.sin(b) * 0.007 + (1 - (cx / w) * (cx / w)) * 0.02; o.push([cx * Math.cos(tw) - cz * Math.sin(tw) + t * t * r * 0.1, y, cx * Math.sin(tw) * 0.55 + cz]); } rings.push(o); } this.skin(rings, MAT.machIron, m); }
    this.turn(0, 0, [[0, 0.02], [r * 0.2, 0.02], [r * 0.21, 0.12], [r * 0.17, 0.155], [r * 0.08, 0.17], [0, 0.172]], MAT.oldBrass, 20, this._z(0));
    for (let i = 1; i < 7; i++) this.o(0, 0, 0.215, r * i / 6.15, 0.0045, MAT.chrome, 'z', 36, 5); for (let i = 0; i < 12; i++) { const t = i / 12 * 6.283, c = Math.cos(t), s = Math.sin(t); this.rod(c * r * 0.15, s * r * 0.15, 0.217, c * r * 1.02, s * r * 1.02, 0.212, 0.0045, MAT.chrome, 5); } this.turn(0, 0, [[0, 0.2], [r * 0.16, 0.2], [r * 0.16, 0.222], [0, 0.226]], MAT.panelOlive, 18, this._z(0)); return this.q('logo', 0, 0, 0.228, r * 0.26, r * 0.26, 'f');
  },
  // the prop's space with y turned to come out of its front (for turned shapes on a wall)
  _z(z) { const m = M4.create(); m.set(this.sub(0, 0, z || 0, 0, Math.PI / 2, 0)); return m; },
  // a control pedestal: cast foot, a square post with its conduit, a sloped box with collared buttons and a big red stop
  stand() {
    if (!this.clear(-0.24, 0, -0.2, 0.24, 1.15, 0.2, 'control stand')) return this; this.col(-0.2, 0, -0.16, 0.2, 1.05, 0.16); const Y = MAT.panelYellow, K = MAT.machIron;
    this.stack([[0.18, 0.16, 0], [0.18, 0.16, 0.022], [0.165, 0.145, 0.034], [0.08, 0.07, 0.06], [0.06, 0.055, 0.1]], K, 6, null, null, 24); for (const a of [-1, 1]) for (const b of [-1, 1]) this.turn(a * 0.135, b * 0.115, [[0.018, 0.028], [0.018, 0.044], [0.008, 0.046], [0.008, 0.06], [0, 0.06]], MAT.chrome, 6);
    this.v(-0.052, 0.08, -0.045, 0.052, 0.92, 0.045, Y, 0.012); this.run([[0.07, 0.05, -0.02], [0.07, 0.82, -0.02], [0.05, 0.9, -0.02]], 0.011, MAT.steel, 7); for (const y of [0.25, 0.6]) this.v(0.04, y, -0.035, 0.085, y + 0.025, -0.005, K, 0.004);
    return this.inside(this.sub(0, 1.0, 0, 0, 0.55, 0), () => {
      this.v(-0.23, -0.1, -0.155, 0.23, 0.03, 0.155, Y, 0.024); this.v(-0.205, 0.028, -0.13, 0.205, 0.036, 0.13, K, 0.004); for (const a of [-1, 1]) for (const b of [-1, 1]) this.turn(a * 0.19, b * 0.115, [[0.008, 0.036], [0.007, 0.041], [0, 0.042]], MAT.chrome, 6);
      [MAT.toyMint, MAT.toyYellow, MAT.rubberBlue, MAT.lens].forEach((c, i) => { const x = -0.16 + i * 0.068; this.turn(x, 0.075, [[0.029, 0.036], [0.029, 0.046], [0.024, 0.05], [0.022, 0.046]], MAT.chrome, 16); this.turn(x, 0.075, [[0.021, 0.04], [0.021, 0.054], [0.017, 0.058], [0, 0.059]], c, 14); this.v(x - 0.022, 0.036, 0.11, x + 0.022, 0.0385, 0.123, MAT.clothCream, 0.001); });
      this.turn(0.14, 0.03, [[0.058, 0.036], [0.058, 0.043], [0.04, 0.046], [0.03, 0.05], [0.03, 0.07], [0.05, 0.075], [0.053, 0.084], [0.046, 0.1], [0.028, 0.107], [0, 0.109]], MAT.rubberRed, 20); this.turn(0.14, 0.03, [[0.062, 0.036], [0.062, 0.041], [0.055, 0.042]], MAT.toyYellow, 20); this.turn(0.14, -0.085, [[0.017, 0.036], [0.017, 0.05], [0, 0.051]], MAT.chrome, 12); this.v(0.137, 0.05, -0.105, 0.143, 0.082, -0.065, MAT.oldBrass, 0.002);
      this.turn(-0.09, -0.055, [[0.058, 0.036], [0.058, 0.05], [0.052, 0.054], [0.05, 0.044]], MAT.chrome, 20); this.q('dial', -0.09, 0.0455, -0.055, 0.1, 0.1, 't');
    });
  },
  // a long control desk, built in bays: meters in bezels, rows of guarded switches, lamp keys, big knobs, name strips;
  // an upright at the back with the gauges; louvred doors below
  console(w, mat) {
    const d = 0.75, h = 0.92; if (!this.clear(-w / 2, 0, 0, w / 2, h, d, 'console')) return this; this.col(-w / 2, 0, 0, w / 2, h, d); const M = mat || MAT.toyMint, K = MAT.machIron, n = Math.max(2, Math.round(w / 0.62)), bw = w / n, R = this.R;
    this.b(-w / 2 + 0.03, 0, 0.1, w / 2 - 0.03, 0.08, d - 0.2, MAT.rubber); this.v(-w / 2, 0.08, 0.02, w / 2, 0.74, d - 0.16, M, 0.02); for (const s of [-1, 1]) this.v(s * (w / 2) - 0.025, 0.02, 0, s * (w / 2) + 0.025, 0.98, d - 0.1, M, 0.014);
    for (let i = 0; i < n; i++) { const x = -w / 2 + (i + 0.5) * bw, z = d - 0.16; this.v(x - bw / 2 + 0.035, 0.13, z, x + bw / 2 - 0.035, 0.68, z + 0.016, M, 0.006); for (let q = 0; q < 5; q++) this.inside(this.sub(x, 0.2 + q * 0.03, z + 0.016, 0, 0.5, 0), () => this.b(-bw * 0.26, -0.008, 0, bw * 0.26, 0.004, 0.012, K)); this.turn(x + bw * 0.3, -0.47, [[0.02, z], [0.02, z + 0.026], [0.012, z + 0.03], [0, z + 0.03]], MAT.chrome, 12, this._z(0)); this.bolts([[-1, 0.15], [1, 0.15], [-1, 0.66], [1, 0.66]].map(([a, y]) => [x + a * (bw / 2 - 0.055), y, z + 0.017]), 0.008); }
    // the sloped desk top
    this.inside(this.sub(0, 0.84, 0.36, 0, 0.3, 0), () => {
      this.v(-w / 2 - 0.02, -0.08, -0.34, w / 2 + 0.02, 0.0, 0.42, M, 0.02); this.limb([[-w / 2, -0.035, 0.425], [w / 2, -0.035, 0.425]], [[0.04, 0.03]], MAT.rubber, 12, [0, 1, 0]);
      for (let i = 0; i < n; i++) {
        const x = -w / 2 + (i + 0.5) * bw, a = bw / 2 - 0.022, t = i % 3; this.v(x - a, -0.002, -0.31, x + a, 0.008, 0.37, t === 1 ? MAT.panelWhite : K, 0.003); for (const s of [-1, 1]) for (const z of [-0.29, 0.35]) this.turn(x + s * (a - 0.018), z, [[0.008, 0.008], [0.006, 0.012], [0, 0.0125]], MAT.chrome, 6);
        const lamp = (X, Z, c) => { this.v(X - 0.02, 0.008, Z - 0.016, X + 0.02, 0.014, Z + 0.016, MAT.chrome, 0.002); this.v(X - 0.016, 0.014, Z - 0.012, X + 0.016, 0.024, Z + 0.012, c, 0.004); }, knob = (X, Z, r) => { this.turn(X, Z, [[r * 1.35, 0.008], [r * 1.35, 0.011], [r, 0.012], [r * 0.94, 0.034], [r * 0.8, 0.037], [0, 0.037]], MAT.rubber, 16); this.inside(this.sub(X, 0.037, Z, R() * 5), () => this.b(-0.002, 0, 0, 0.002, 0.003, r * 0.9, MAT.clothCream)); }, sw = (X, Z) => { this.turn(X, Z, [[0.013, 0.008], [0.013, 0.014], [0.007, 0.017]], MAT.chrome, 8); const e = R() < 0.5 ? 1 : -1; this.limb([[X, 0.014, Z], [X, 0.036, Z + e * 0.014]], [0.004, 0.0065], MAT.chrome, 6); }, strip = (Z, k) => this.v(x - a * k, 0.008, Z, x + a * k, 0.0105, Z + 0.02, MAT.clothCream, 0.001);
        const Cc = [MAT.toyRed, MAT.toyYellow, MAT.plastic, MAT.toyMint, MAT.lens];
        if (t === 0) { for (const s of [-1, 1]) { const X = x + s * a * 0.45; this.turn(X, -0.18, [[0.095, 0.008], [0.095, 0.03], [0.084, 0.036], [0.08, 0.02]], MAT.chrome, 24); this.q('dial', X, 0.022, -0.18, 0.16, 0.16, 't'); } strip(-0.06, 0.8); for (let r = 0; r < 2; r++) for (let q = 0; q < 6; q++) sw(x + (q - 2.5) * bw * 0.13, 0.02 + r * 0.08); strip(0.14, 0.8); for (let q = 0; q < 5; q++) lamp(x + (q - 2) * bw * 0.155, 0.22, Cc[(q + i) % 5]); for (let q = 0; q < 3; q++) knob(x + (q - 1) * bw * 0.25, 0.3, 0.02); }
        else if (t === 1) { for (let r = 0; r < 4; r++) { for (let q = 0; q < 5; q++) lamp(x + (q - 2) * bw * 0.155, -0.24 + r * 0.06, Cc[(q * 2 + r * 3 + i) % 5]); } strip(0.02, 0.85); for (const s of [-1, 0, 1]) { const X = x + s * bw * 0.25; this.v(X - 0.012, 0.008, 0.07, X + 0.012, 0.01, 0.3, MAT.rubber, 0.001); const Z = 0.1 + R() * 0.16; this.v(X - 0.022, 0.01, Z - 0.014, X + 0.022, 0.034, Z + 0.014, [MAT.rubberRed, MAT.plastic, MAT.rubberBlue][s + 1], 0.005); } }
        else { this.v(x - a * 0.86, 0.008, -0.28, x + a * 0.86, 0.03, -0.02, MAT.chrome, 0.008); this.b(x - a * 0.8, 0.029, -0.265, x + a * 0.8, 0.0315, -0.035, MAT.screen); this.q('lamps', x, 0.033, -0.15, a * 1.4, 0.19, 't'); strip(0.02, 0.7); for (let q = 0; q < 4; q++) knob(x + (q - 1.5) * bw * 0.2, 0.1, 0.018); for (let q = 0; q < 6; q++) sw(x + (q - 2.5) * bw * 0.13, 0.2); for (let q = 0; q < 4; q++) lamp(x + (q - 1.5) * bw * 0.18, 0.3, Cc[(q + 1) % 5]); }
      }
    });
    return this;
  },
  // a step ladder leant on the wall: flat rails, deep grooved treads on iron brackets, rubber feet, old paint on it
  ladder(h) {
    h = h || 3; if (!this.clear(-0.24, 0, 0.02, 0.24, h, 0.7, 'ladder')) return this; this.col(-0.2, 0, 0.4, 0.2, 1.2, 0.66, SURFACE.WOOD); const t = 0.62, a = Math.atan2(t - 0.05, h), L = Math.hypot(h, t - 0.05);
    return this.inside(this.sub(0, 0, t, 0, -a, 0), () => {
      for (const s of [-1, 1]) { this.v(s * 0.2 - 0.013, 0.03, -0.035, s * 0.2 + 0.013, L, 0.035, MAT.wood, 0.005); this.v(s * 0.2 - 0.018, 0, -0.042, s * 0.2 + 0.018, 0.06, 0.042, MAT.rubber, 0.006); }
      let i = 0; for (let y = 0.28; y < L - 0.12; y += 0.27, i++) { this.inside(this.sub(0, y, 0, 0, a, 0), () => { this.v(-0.19, -0.011, -0.045, 0.19, 0.011, 0.05, MAT.wood, 0.004); for (const q of [-0.02, 0.005, 0.03]) this.b(-0.18, 0.011, q, 0.18, 0.0125, q + 0.008, MAT.rubber); }); for (const s of [-1, 1]) { this.v(s * 0.185 - 0.004, y - 0.05, -0.02, s * 0.185 + 0.004, y - 0.008, 0.02, MAT.steel, 0.002); this.s(s * 0.215, y, 0, 0.008, MAT.chrome, 0.6, 1, 1, 6, 4); } if (i % 3 === 1) this.rod(-0.19, y - 0.06, -0.01, 0.19, y - 0.06, -0.01, 0.0045, MAT.steel, 5); }
      this.v(-0.215, L - 0.05, -0.05, 0.215, L - 0.015, 0.07, MAT.toyRed, 0.008);
    });
  },
  // a hand basin: a china bowl with a rolled edge, cross-headed taps, a swan spout, its trap and pipes, a framed mirror
  basin() {
    if (!this.clear(-0.28, 0.5, 0.02, 0.28, 1.2, 0.42, 'basin')) return this; this.col(-0.26, 0.6, 0, 0.26, 0.92, 0.4); const W = MAT.plastic;
    this.stack([[0.04, 0.04, 0.68], [0.13, 0.1, 0.69], [0.2, 0.155, 0.74], [0.255, 0.195, 0.83], [0.28, 0.21, 0.885], [0.283, 0.213, 0.9], [0.276, 0.207, 0.91], [0.235, 0.16, 0.908], [0.215, 0.14, 0.895], [0.17, 0.1, 0.8], [0.05, 0.035, 0.765], [0.001, 0.001, 0.765]], W, 3.2, this.sub(0, 0, 0.215), q => [q[0], q[1], q[2] + (q[1] > 0.75 && Math.abs(q[0]) < 0.24 && Math.abs(q[2]) < 0.17 && q[1] < 0.909 ? 0.025 : 0)], 28);
    this.turn(0, 0.24, [[0.02, 0.766], [0.02, 0.77], [0.012, 0.771], [0, 0.768]], MAT.chrome, 12); this.v(-0.28, 0.89, 0, 0.28, 1.03, 0.022, W, 0.008); this.run([[0, 0.7, 0.21], [0, 0.56, 0.21], [0, 0.52, 0.2], [0, 0.52, 0.15], [0, 0.56, 0.13], [0, 0.6, 0.11], [0, 0.6, 0.0]], 0.019, MAT.chrome, 10); this.turn(0, 0.21, [[0.03, 0.66], [0.03, 0.69], [0, 0.69]], MAT.chrome, 12);
    for (const s of [-1, 1]) { const x = s * 0.15; this.turn(x, 0.075, [[0.022, 0.905], [0.022, 0.915], [0.012, 0.925], [0.012, 0.96], [0.017, 0.965], [0.017, 0.975], [0, 0.98]], MAT.chrome, 12); for (const q of [0, 1]) this.limb(q ? [[x - 0.032, 0.972, 0.075], [x + 0.032, 0.972, 0.075]] : [[x, 0.972, 0.043], [x, 0.972, 0.107]], 0.0065, MAT.chrome, 7); this.s(x, 0.982, 0.075, 0.009, s < 0 ? MAT.toyRed : MAT.toyBlue, 1, 0.5, 1, 8, 5); this.run([[x, 0.86, 0.06], [x, 0.3, 0.05], [x, 0.3, 0]], 0.0075, MAT.copper, 7); this.v(s * 0.2 - 0.012, 0.66, 0, s * 0.2 + 0.012, 0.84, 0.15, MAT.enamel, 0.005); }
    this.run([[0, 0.91, 0.07], [0, 1.02, 0.07], [0, 1.055, 0.1], [0, 1.055, 0.15], [0, 1.03, 0.175], [0, 1.0, 0.178]], 0.0095, MAT.chrome, 9); this.turn(0, 0.07, [[0.022, 0.905], [0.018, 0.925], [0.01, 0.935]], MAT.chrome, 12); this.pad(0.075, 0.045, 0.02, MAT.handRose, this.sub(0.2, 0.92, 0.14, 0.4));
    this.v(-0.25, 1.22, 0, 0.25, 1.74, 0.022, MAT.chrome, 0.01); this.b(-0.225, 1.245, 0.022, 0.225, 1.715, 0.024, MAT.screen); this.v(-0.24, 1.15, 0, 0.24, 1.162, 0.1, MAT.chrome, 0.004); this.turn(-0.15, 0.06, [[0.028, 1.162], [0.032, 1.25], [0.029, 1.25], [0.025, 1.17], [0, 1.17]], MAT.plastic, 14); this.rod(-0.15, 1.17, 0.06, -0.125, 1.33, 0.065, 0.004, MAT.toyRed, 6); this.v(-0.131, 1.31, 0.058, -0.119, 1.34, 0.075, MAT.clothCream, 0.003);
    return this.q('rust', 0, 0.62, 0.012, 0.4, 0.5, 'f');
  },
  // a drip stand: a weighted star on castors, a clamp, a limp bag with its label and chamber, the pump on the pole
  drip() {
    if (!this.clear(-0.2, 0, -0.2, 0.2, 1.9, 0.2, 'drip stand')) return this; const C = MAT.chrome;
    for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283, x = Math.cos(a), z = Math.sin(a); this.limb([[x * 0.03, 0.1, z * 0.03], [x * 0.12, 0.085, z * 0.12], [x * 0.22, 0.062, z * 0.22]], [[0.016, 0.014], [0.013, 0.011], [0.01, 0.008]], C, 8); this.rod(x * 0.215, 0.06, z * 0.215, x * 0.215, 0.04, z * 0.215, 0.006, C, 6); for (const s of [-1, 1]) this.B.cylinder(0, 0, -0.005, 0.005, 0.022, 12, MAT.rubber, this.sub(x * 0.22 - z * s * 0.009, 0.022, z * 0.22 + x * s * 0.009, -a, Math.PI / 2, 0)); }
    this.turn(0, 0, [[0.03, 0.08], [0.03, 0.12], [0.016, 0.13], [0.016, 1.0], [0.022, 1.0], [0.022, 1.05], [0.01, 1.06], [0.01, 1.86], [0, 1.865]], C, 12); this.limb([[0.02, 1.025, 0], [0.06, 1.025, 0]], [0.005, 0.012], MAT.rubber, 7);
    this.run([[-0.13, 1.89, 0], [-0.125, 1.845, 0], [-0.08, 1.84, 0], [0.08, 1.84, 0], [0.125, 1.845, 0], [0.13, 1.89, 0]], 0.005, C, 6);
    this.stack([[0.001, 0.001, 1.53], [0.03, 0.01, 1.535], [0.055, 0.021, 1.57], [0.06, 0.024, 1.65], [0.057, 0.013, 1.73], [0.056, 0.005, 1.785], [0.05, 0.003, 1.81], [0.001, 0.001, 1.812]], MAT.plastic, 3, this.sub(0.1, 0, 0), null, 16); this.stack([[0.001, 0.001, 1.534], [0.028, 0.0115, 1.54], [0.054, 0.0222, 1.57], [0.0605, 0.0248, 1.62], [0.058, 0.02, 1.64], [0.001, 0.001, 1.64]], MAT.gel, 3, this.sub(0.1, 0, 0), null, 16); this.q('label', 0.1, 1.71, 0.02, 0.07, 0.06, 'f');
    this.turn(0.1, 0, [[0.004, 1.53], [0.004, 1.49], [0.012, 1.485], [0.012, 1.42], [0.004, 1.41], [0.003, 1.39]].reverse(), MAT.lens, 10); this.sag([0.1, 1.4, 0], [0.05, 1.19, 0.07], -0.04, 0.0035, MAT.clothCream, 5); this.sag([0.04, 1.12, 0.075], [0.17, 0.5, 0.16], -0.08, 0.0035, MAT.clothCream, 7);
    this.v(-0.065, 1.1, 0.012, 0.075, 1.28, 0.105, MAT.enamel, 0.014); this.b(-0.045, 1.215, 0.105, 0.055, 1.262, 0.107, MAT.screen); for (let i = 0; i < 6; i++) this.v(-0.045 + (i % 3) * 0.035, 1.13 + (i > 2 ? 0.035 : 0), 0.104, -0.021 + (i % 3) * 0.035, 1.153 + (i > 2 ? 0.035 : 0), 0.11, [MAT.toyMint, MAT.plastic, MAT.toyRed][i % 3], 0.003); return this;
  },
  // a cast-iron column radiator: sections with rounded tops, feet, a wheel valve, the pipe into the floor
  radiator(w) {
    w = w || 1.0; if (!this.clear(-w / 2, 0.1, 0.02, w / 2, 0.8, 0.2, 'radiator')) return this; const M = MAT.enamel, n = Math.round(w / 0.078);
    for (let i = 0; i < n; i++) { const x = -w / 2 + (i + 0.5) * w / n; for (const z of [0.075, 0.155]) this.limb([[x, 0.15, z], [x, 0.22, z], [x, 0.7, z], [x, 0.765, z]], [[0.022, 0.02], [0.027, 0.03], [0.027, 0.03], [0.022, 0.022]], M, 8); for (const y of [0.165, 0.745]) this.limb([[x, y, 0.06], [x, y, 0.17]], [[0.024, 0.03]], M, 8); if (i === 0 || i === n - 1) for (const z of [0.07, 0.16]) this.limb([[x, 0.15, z], [x, 0.03, z + (z > 0.1 ? 0.015 : -0.01)], [x, 0.006, z + (z > 0.1 ? 0.025 : -0.015)]], [0.02, 0.014, 0.022], M, 8); }
    for (const y of [0.2, 0.71]) this.rod(-w / 2 - 0.01, y, 0.115, w / 2 + 0.01, y, 0.115, 0.022, M, 9); const X = w / 2 + 0.1; this.run([[w / 2, 0.2, 0.115], [X, 0.2, 0.115], [X, 0, 0.115]], 0.0135, MAT.copper, 8); this.turn(X, 0.115, [[0.019, 0.175], [0.024, 0.18], [0.024, 0.222], [0.013, 0.23], [0.013, 0.262], [0.036, 0.266], [0.04, 0.276], [0.036, 0.288], [0, 0.29]], MAT.rubber, 12); this.turn(X, 0.115, [[0.04, 0], [0.036, 0.008], [0.014, 0.011]], MAT.chrome, 14); this.turn(-w / 2 - 0.022, 0.115, [[0.012, 0.69], [0.012, 0.73], [0, 0.732]], MAT.oldBrass, 8); return this;
  },
  // an electrical cabinet: its door standing a hand's breadth open on the breakers, bars and wires inside
  elec(w, h, top, y) {
    w = w || 0.8; h = h || 1.1; y = y === undefined ? 0.7 : y; if (!this.clear(-w / 2, y, 0.02, w / 2, y + h, 0.26, 'electrical')) return this; if (y < 1.7) this.col(-w / 2, y, 0, w / 2, y + h, 0.24); const M = MAT.panelOlive, K = MAT.machIron, a = w / 2, R = this.R;
    for (const [x0, y0, x1, y1] of [[-a, y, -a + 0.018, y + h], [a - 0.018, y, a, y + h], [-a, y, a, y + 0.018], [-a, y + h - 0.018, a, y + h]]) this.v(x0, y0, 0, x1, y1, 0.2, M, 0.005); this.b(-a, y, 0, a, y + h, 0.02, M); this.v(-a + 0.05, y + 0.06, 0.02, a - 0.05, y + h - 0.06, 0.045, MAT.panelWhite, 0.004);
    const open = h > 0.7 && w > 0.5;
    if (open) this.low(() => {
      const rows = Math.max(1, Math.floor((h - 0.45) / 0.22)), cols = Math.floor((w - 0.2) / 0.058);
      for (let r = 0; r < rows; r++) { const Y = y + 0.24 + r * 0.22; this.rod(-a + 0.07, Y + 0.05, 0.05, a - 0.07, Y + 0.05, 0.05, 0.008, MAT.chrome, 6); for (let i = 0; i < cols; i++) { const x = -a + 0.1 + (i + 0.5) * 0.058; this.v(x - 0.026, Y, 0.045, x + 0.026, Y + 0.105, 0.1, MAT.rubber, 0.004); this.v(x - 0.009, Y + 0.035 + (R() < 0.75 ? 0.018 : 0), 0.1, x + 0.009, Y + 0.058 + (R() < 0.75 ? 0.018 : 0), 0.118, R() < 0.8 ? MAT.clothCream : MAT.toyRed, 0.003); this.b(x - 0.014, Y + 0.088, 0.1, x + 0.014, Y + 0.098, 0.1012, MAT.clothCream); if (R() < 0.45) { const q = R() * 0.05 - 0.025, C = this.pick([MAT.toyRed, MAT.toyBlue, MAT.cable, MAT.toyYellow]); this.run([[x, Y + 0.1, 0.07], [x + q * 0.4, Y + 0.13, 0.1], [x + q, Y + 0.165, 0.085], [x + q, Y + 0.215, 0.055]], 0.0042, C, 5); } } }
      for (let i = 0; i < 3; i++) this.v(-a + 0.075, y + 0.08 + i * 0.04, 0.06, a - 0.075, y + 0.1 + i * 0.04, 0.066, MAT.copper, 0.002);
    });
    // the door
    const ang = open ? -(0.55 + R() * 0.9) : 0; this.inside(this.sub(-a, y, 0.2, ang), () => {
      this.v(0, 0, 0, w, h, 0.022, M, 0.007); this.v(0.05, 0.05, 0.02, w - 0.05, h - 0.05, 0.029, M, 0.008); for (const v of [0.15, 0.85]) { this.turn(-0.002, 0.012, [[0.013, h * v - 0.05], [0.013, h * v + 0.05], [0, h * v + 0.051]], MAT.steel, 8); }
      for (let i = 0; i < 2; i++) { const X = w / 2 + (i - 0.5) * 0.22; this.turn(X, -h * 0.8, [[0.085, 0.028], [0.085, 0.046], [0.076, 0.052], [0.073, 0.04]], MAT.chrome, 22, this._z(0)); this.q('dial', X, h * 0.8, 0.042, 0.145, 0.145, 'f'); } for (let i = 0; i < 5; i++) this.inside(this.sub(w / 2, h * 0.2 + i * 0.032, 0.029, 0, 0.5, 0), () => this.b(-w * 0.24, -0.008, 0, w * 0.24, 0.004, 0.012, K));
      this.q('wBolt', w / 2, h * 0.52, 0.031, 0.17, 0, 'f'); this.v(w - 0.07, h * 0.44, 0.028, w - 0.035, h * 0.58, 0.036, MAT.chrome, 0.004); this.limb([[w - 0.052, h * 0.55, 0.04], [w - 0.052, h * 0.55, 0.058], [w - 0.052, h * 0.45, 0.062]], [0.008, 0.009, 0.007], MAT.chrome, 8);
    });
    if (top) for (let i = 0; i < 3; i++) { const x = (i - 1) * w * 0.26; this.rod(x, y + h, 0.09, x, top, 0.09, 0.022, i % 2 ? MAT.chrome : K, 9); this.turn(x, 0.09, [[0.034, y + h], [0.034, y + h + 0.03], [0.026, y + h + 0.045]], MAT.chrome, 10); for (let q = y + h + 0.5; q < top; q += 1.3) { this.v(x - 0.05, q, 0, x + 0.05, q + 0.028, 0.118, K, 0.004); this.bolts([[x - 0.04, q + 0.014, 0.12], [x + 0.04, q + 0.014, 0.12]], 0.007); } } return this;
  },
  // a fire extinguisher on its bracket: a welded shoulder, squeeze handle, pin and gauge, hose to a horn, its sign
  extinguisher(y) {
    y = y || 0.85; if (!this.clear(-0.14, 0.4, 0.02, 0.14, 1.9, 0.2, 'extinguisher')) return this; const Z = 0.105;
    this.turn(0, Z, [[0, y - 0.31], [0.06, y - 0.315], [0.072, y - 0.325], [0.078, y - 0.318], [0.079, y - 0.29], [0.079, y + 0.1], [0.074, y + 0.135], [0.058, y + 0.17], [0.034, y + 0.192], [0.022, y + 0.2], [0.022, y + 0.215]], MAT.rubberRed, 22); this.turn(0, Z, [[0.03, y + 0.205], [0.03, y + 0.225], [0.018, y + 0.235], [0.018, y + 0.255], [0, y + 0.257]], MAT.oldBrass, 12); this.turn(0, Z, [[0.0805, y - 0.29], [0.0805, y - 0.27]], MAT.rubber, 22);
    this.limb([[0, y + 0.25, Z - 0.02], [0, y + 0.262, Z + 0.05], [0, y + 0.25, Z + 0.11]], [[0.013, 0.006], [0.014, 0.006], [0.012, 0.005]], MAT.machIron, 8); this.limb([[0, y + 0.262, Z - 0.02], [0, y + 0.3, Z + 0.04], [0, y + 0.302, Z + 0.1]], [[0.013, 0.006], [0.014, 0.006], [0.012, 0.005]], MAT.machIron, 8); this.o(0.03, y + 0.268, Z + 0.01, 0.013, 0.002, MAT.chrome, 'x', 12, 4);
    this.turn(0, -(y + 0.235), [[0.014, Z + 0.018], [0.014, Z + 0.036], [0.011, Z + 0.038], [0, Z + 0.036]], MAT.chrome, 12, this._z(0)); this.run([[-0.02, y + 0.235, Z], [-0.07, y + 0.225, Z + 0.02], [-0.1, y + 0.16, Z + 0.03], [-0.1, y - 0.02, Z + 0.03], [-0.09, y - 0.1, Z + 0.03]], 0.0095, MAT.rubber, 8); this.limb([[-0.09, y - 0.09, Z + 0.03], [-0.088, y - 0.14, Z + 0.03], [-0.084, y - 0.24, Z + 0.03]], [0.011, 0.014, 0.03], MAT.rubber, 12, null, null, true);
    this.v(-0.035, y - 0.3, 0, 0.035, y + 0.12, 0.014, MAT.machIron, 0.004); for (const q of [y - 0.16, y + 0.05]) this.turn(0, Z, [[0.0815, q], [0.0815, q + 0.018]], MAT.chrome, 22); this.q('label', 0, y - 0.05, Z + 0.083, 0.1, 0.13, 'f'); return this.q('fire', 0, y + 0.62, 0.012, 0.24, 0, 'f');
  },
  // steel shelving: slotted angle posts, folded shelf edges, cross braces; what is on it by kind
  rack(w, h, kind, mat) {
    const d = 0.46, M = !mat || mat === MAT.steel ? MAT.machIron : mat, R = this.R; if (!this.clear(-w / 2, 0, 0, w / 2, h, d, 'rack ' + kind)) return this; this.col(-w / 2, 0, 0, w / 2, h, d);
    for (const sx of [-1, 1]) for (const sz of [0, 1]) { const x = sx * w / 2, z = sz ? d : 0, ix = -sx, iz = sz ? -1 : 1; this.b(x, 0, z, x + ix * 0.04, h, z + iz * 0.004, M); this.b(x, 0, z, x + ix * 0.004, h, z + iz * 0.04, M); this.v(x + ix * 0.022 - 0.026, 0, z + iz * 0.022 - 0.026, x + ix * 0.022 + 0.026, 0.008, z + iz * 0.022 + 0.026, M, 0.002); if (sz) for (let y = 0.1; y < h; y += 0.1) this.b(x + ix * 0.015, y, z, x + ix * 0.026, y + 0.03, z + 0.0008, MAT.rubber); }
    this.rod(-w / 2, 0.2, 0.004, w / 2, h - 0.1, 0.004, 0.006, MAT.steel, 5); this.rod(w / 2, 0.2, 0.004, -w / 2, h - 0.1, 0.004, 0.006, MAT.steel, 5);
    const was = this.lo; this.lo = true; const step = kind === 'books' ? 0.36 : 0.46; for (let y = 0.14, r = 0; y < h - 0.12; y += step, r++) {
      this.b(-w / 2 + 0.004, y - 0.004, 0.005, w / 2 - 0.004, y, d - 0.005, M); this.v(-w / 2 + 0.004, y - 0.036, d - 0.01, w / 2 - 0.004, y, d - 0.004, M, 0.002); this.b(-w / 2 + 0.004, y - 0.034, 0.005, w / 2 - 0.004, y, 0.009, M); for (const s of [-1, 1]) this.s(s * (w / 2 - 0.02), y - 0.018, d + 0.001, 0.008, MAT.chrome, 1, 1, 0.5, 6, 4); let x = -w / 2 + 0.08;
      if (kind === 'jars') { this.jars(x, w / 2 - 0.08, y, 0.3, 0.12); this.jars(x + 0.04, w / 2 - 0.08, y, 0.14, 0.13); continue; }
      while (x < w / 2 - 0.14) {
        const q = R();
        if (kind === 'toys') { if (q < 0.66) this.toybox(x + 0.1, y, 0.24 + R() * 0.06, Math.floor(R() * 5), 0.22 + R() * 0.03, (R() - 0.5) * 0.24); else if (q < 0.88) this.toy(x + 0.1, y + 0.085, 0.27, 0.085, Math.floor(R() * 5)); x += 0.27; }
        else if (kind === 'books') { if (q < 0.84) { const n = 2 + Math.floor(R() * 5), C = this.pick([MAT.clothWine, MAT.clothTeal, MAT.ragBlue, MAT.clothGreen, MAT.oldRed, MAT.strapTan, MAT.card]); for (let i = 0; i < n && x < w / 2 - 0.1; i++) x += this.book(x, y, 0.3, 0.022 + R() * 0.026, 0.2 + R() * 0.085, R() < 0.6 ? C : this.pick([MAT.clothWine, MAT.clothTeal, MAT.ragBlue, MAT.ragGold, MAT.clothGreen]), i === n - 1 && R() < 0.5 ? 0.16 : 0) + 0.002; } else x += 0.08 + R() * 0.1; }
        else if (kind === 'parts') { this.tote(x, y, 0.05, 0.3, 0.16, d - 0.1, this.pick([MAT.toyBlue, MAT.toyYellow, MAT.toyRed])); const K = Math.floor(R() * 4); for (let i = 0; i < 4; i++) this.part(x + 0.06 + R() * 0.18, y + 0.125 + R() * 0.03, 0.13 + R() * 0.22, 0.045 + R() * 0.012, R() < 0.7 ? K : i); x += 0.33; }
        else { const cw = 0.26 + R() * 0.16, ch = 0.18 + R() * 0.2; if (q < 0.86) this.carton(x + cw / 2, y, 0.24, cw, Math.min(ch, step - 0.08), 0.34, (R() - 0.5) * 0.12, R() < 0.12); x += cw + 0.05; }
      }
    }
    this.lo = was; return this;
  },
  // a book: boards round its pages, bands on the spine; lean: tipped against the next. Returns the room it took
  book(x, y, z, t, h, mat, lean) {
    this.inside(this.sub(x + (lean ? h * lean : 0), y, z, 0, 0, lean || 0), () => { this.b(0, 0, -0.15, 0.0028, h, 0, mat); this.b(t - 0.0028, 0, -0.15, t, h, 0, mat); this.v(0, 0, -0.002, t, h, 0.006, mat, 0.003); this.b(0.0028, 0.004, -0.144, t - 0.0028, h - 0.005, -0.002, MAT.clothCream); for (const q of [0.14, 0.78]) this.b(0.001, h * q, 0.0055, t - 0.001, h * q + 0.007, 0.0072, MAT.ragGold); }); return t + (lean ? h * lean : 0);
  },
  // an open stacking bin: tapered walls, a lip all round, the low front you reach over, a card in its holder
  tote(x, y, z, w, h, d, mat) {
    const e = 0.012, f = h * 0.55, W = (x0, y0, z0, x1, y1, z1) => this.v(x0, y0, z0, x1, y1, z1, mat, 0.003); W(x, y, z, x + w, y + 0.01, z + d); W(x, y, z, x + e, y + h, z + d * 0.72); W(x + w - e, y, z, x + w, y + h, z + d * 0.72); W(x, y, z, x + w, y + h, z + e); W(x, y, z + d * 0.7, x + e, y + f, z + d); W(x + w - e, y, z + d * 0.7, x + w, y + f, z + d); W(x, y, z + d - e, x + w, y + f, z + d);
    for (const s of [0, 1]) this.v(x + s * w - 0.01, y + h - 0.006, z, x + s * w + 0.01, y + h + 0.004, z + d * 0.72, mat, 0.003); this.v(x - 0.005, y + f - 0.006, z + d - 0.014, x + w + 0.005, y + f + 0.004, z + d + 0.008, mat, 0.003); this.b(x + w * 0.28, y + f * 0.25, z + d, x + w * 0.72, y + f * 0.78, z + d + 0.002, MAT.clothCream); this.v(x + w * 0.26, y + f * 0.18, z + d, x + w * 0.74, y + f * 0.28, z + d + 0.005, MAT.chrome, 0.002); return this;
  },
  // a market stall: a boarded front between turned posts, a striped awning sagging on its rafters with a scalloped edge,
  // crates of toys tipped to the front, price cards on sticks, a lantern
  stall(k) {
    if (!this.clear(-1.0, 0, -0.5, 1.0, 1.0, 0.5, 'stall')) return this; this.col(-0.95, 0, -0.42, 0.95, 0.9, 0.42, SURFACE.WOOD); const W = MAT.wood, C = [[MAT.ragWine, MAT.clothCream], [MAT.ragBlue, MAT.clothCream], [MAT.clothTeal, MAT.ragGold]][k % 3], R = this.R;
    this.v(-1.0, 0.845, -0.46, 1.0, 0.885, 0.47, W, 0.012); for (let i = 0; i < 9; i++) this.v(-0.92 + i * 0.205, 0.08, 0.38 + (i % 2) * 0.004, -0.92 + (i + 1) * 0.205 - 0.008, 0.8, 0.398 + (i % 2) * 0.004, W, 0.004); for (const y of [0.07, 0.76]) this.v(-0.94, y, 0.39, 0.94, y + 0.08, 0.42, C[0] === MAT.ragWine ? MAT.toyRed : k % 3 === 1 ? MAT.toyBlue : MAT.toyMint, 0.008); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) this.v(s * 0.92 - 0.01, 0.08, -0.38 + i * 0.19, s * 0.92 + 0.01, 0.84, -0.38 + i * 0.19 + 0.183, W, 0.004);
    for (const x of [-0.94, 0.94]) for (const z of [-0.4, 0.42]) { const H = z > 0 ? 2.06 : 2.36; this.stack([[0.034, 0.034, 0], [0.034, 0.034, 0.95]], W, 8, this.sub(x, 0, z), null, 12); this.turn(x, z, [[0.034, 0.95], [0.022, 0.98], [0.034, 1.02], [0.02, 1.06], [0.024, 1.3], [0.026, H - 0.3], [0.02, H - 0.26], [0.032, H - 0.22], [0.026, H - 0.17], [0.03, H]], W, 12); }
    // the awning: five rafters, cloth hanging between them
    const Y = (x, z) => { const t = (z + 0.47) / 1.15, u = ((x + 1.05) / 2.1 * 4) % 1; return 2.4 - t * 0.36 - Math.sin(t * 3.14) * 0.03 - Math.sin(u * 3.1416) * 0.045 * (0.3 + t); }; for (let i = 0; i < 5; i++) { const x = -1.03 + i * 0.515; this.rod(x, 2.37, -0.46, x, 2.02, 0.67, 0.014, W, 6); }
    for (let i = 0; i < 16; i++) for (let j = 0; j < 4; j++) { const x0 = -1.05 + i * 0.13125, x1 = x0 + 0.13125, z0 = -0.47 + j * 0.2875, z1 = z0 + 0.2875, c = C[(i >> 1) % 2]; for (const u of [1, -1]) this._f([[x0, Y(x0, z0) + u * 0.0015, z0], [x1, Y(x1, z0) + u * 0.0015, z0], [x1, Y(x1, z1) + u * 0.0015, z1], [x0, Y(x0, z1) + u * 0.0015, z1]], 0, u * 0.95, u * 0.3, c, this.m); }
    for (let i = 0; i < 8; i++) { const x0 = -1.05 + i * 0.2625, c = C[i % 2], n = 6; for (let q = 0; q < n; q++) { const a = x0 + q / n * 0.2625, b = x0 + (q + 1) / n * 0.2625, D = X => 0.1 + Math.sin((X - x0) / 0.2625 * 3.1416) * 0.07; for (const u of [1, -1]) this._f([[a, Y(a, 0.68) + 0.002, 0.681], [b, Y(b, 0.68) + 0.002, 0.681], [b, Y(b, 0.68) - D(b), 0.69 + u * 0.0012], [a, Y(a, 0.68) - D(a), 0.69 + u * 0.0012]], 0, 0, u, c, this.m); } }
    // the goods
    for (let i = 0; i < 4; i++) { const x = -0.7 + i * 0.46; this.inside(this.sub(x, 0.92, 0.1, (R() - 0.5) * 0.12, 0.2, 0), () => { for (const [a, b, c, d] of [[-0.2, -0.2, 0.2, -0.188], [-0.2, 0.188, 0.2, 0.2], [-0.2, -0.2, -0.188, 0.2], [0.188, -0.2, 0.2, 0.2]]) for (let q = 0; q < 2; q++) this.v(a, 0.005 + q * 0.065, b, c, 0.062 + q * 0.065, d, W, 0.003); this.b(-0.19, 0, -0.19, 0.19, 0.02, 0.19, W); for (let q = 0; q < 9; q += 1 + (q & 1)) this.toy(-0.12 + (q % 3) * 0.12, 0.085 + R() * 0.03, -0.12 + Math.floor(q / 3) * 0.12, 0.062, i + k + (q % 4 ? 0 : 2)); this.rod(0.15, 0.1, 0.17, 0.15, 0.26, 0.18, 0.004, W, 5); this.v(0.09, 0.22, 0.178, 0.21, 0.3, 0.184, MAT.card, 0.003); }); }
    const lx = 0.62, lz = 0.5; this.rod(lx, 1.9, lz, lx, 2.07, lz, 0.004, MAT.steel, 5); this.turn(lx, lz, [[0, 1.62], [0.06, 1.62], [0.06, 1.645], [0.045, 1.65]], MAT.machIron, 12); this.turn(lx, lz, [[0.045, 1.65], [0.055, 1.72], [0.05, 1.78], [0.035, 1.81]], MAT.lens, 12); this.turn(lx, lz, [[0.035, 1.81], [0.06, 1.82], [0.03, 1.87], [0.012, 1.88], [0.012, 1.9], [0, 1.9]], MAT.machIron, 12); return this;
  }
});
