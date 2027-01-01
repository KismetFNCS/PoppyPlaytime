// =====================================================================================
// DRESSING: the things that make a level look lived in and left. A kit of props built into each sector's static
// batch (no draw calls of their own), and one sheet of printed matter - posters, signs, papers, stencils, smears,
// box fronts, children's drawings - laid over the walls, floors and boxes as a single mesh a sector.
//   Dress.on(L, S) picks the sector; Dress.face(x, z, nx, nz, y) or Dress.at(x, z, yaw, y) picks the spot. Every
//   prop is drawn in its own space: x to its right, y up, z OUT of its front (a wall prop has its back at z 0).
// The level is dressed last, once the puzzles have found their places: a prop that would stand on, or in front of,
// anything you use (or inside a wall) leaves itself out and is noted in Dress.lost.
// What stands where: 44_dresslevels.js.
// =====================================================================================
const Dress = {
  L: null, S: 0, B: null, m: M4.create(), t: M4.create(), k: M4.create(), R: null, X: 0, Y: 0, Z: 0,
  keep: [], lost: [], decals: [], n: 0, asset: null, sheet: null, name: '', force: false,
  p: V3.create(), q0: V3.create(), q1: V3.create(), q2: V3.create(),

  // ---------------------------------------------------------------- where
  begin() { this.decals.length = 0; this.lost.length = 0; this.gaps.length = 0; this.n = 0; this.asset = null; },
  on(L, S, seed) { this.L = L; this.S = S; this.B = L.builders[S]; this.R = makeRng((seed === undefined ? 977 + S * 131 : Math.abs(Math.round(seed * 97)) + 5) >>> 0); this.force = false; return this; },
  at(x, z, yaw, y, pitch, roll, s) { this.X = x; this.Y = y || 0; this.Z = z; M4.compose(this.m, x, y || 0, z, yaw || 0, pitch || 0, roll || 0, s || 1, s || 1, s || 1); return this; },
  face(x, z, nx, nz, y) { return this.at(x, z, Math.atan2(nx, nz), y); },
  // a part turned in the prop's own space
  sub(x, y, z, yaw, pitch, roll, sx, sy, sz) { M4.compose(this.t, x, y, z, yaw || 0, pitch || 0, roll || 0, sx || 1, sy || sx || 1, sz || sx || 1); return M4.multiply(this.k, this.m, this.t); },
  // everything you can use, so nothing is put in its way: [sector or -1, x, y, z, radius]
  gather(L) {
    const K = this.keep; K.length = 0;
    const add = (S, p, r) => { if (p && p[0] !== undefined) K.push([S === undefined ? -1 : S, p[0], p[1] || 0, p[2], r]); };
    const pos = e => e.pos || (e.x !== undefined ? [e.x, e.y || 0, e.z] : null);
    for (const [list, r] of [[L.levers, 0.75], [L.receptacles, 0.75], [L.sources, 0.7], [L.elements, 0.8], [L.tapes, 0.8], [L.lockers, 0.75], [L.vents, 0.7], [L.pushables, 1.3], [L.screens, 0.3], [L.pegs, 0.5]]) for (const e of list || []) add(e.sector, pos(e), r);
    for (const p of PICKUP_SPOTS) add(p.sector, p.pos, 0.6);
    for (const [list, r] of [[Gel.webs, 0.9], [Gel.falls, 0.9], [Gel.taps, 0.6], [Puzzles.shutoffs, 0.7], [Puzzles.keypads, 0.6]]) for (const e of list || []) add(undefined, pos(e), r);
    for (const d of L.doors) add(undefined, d.axis === 'z' ? [(d.a + d.b) / 2, 0, d.line] : [d.line, 0, (d.a + d.b) / 2], Math.abs(d.b - d.a) / 2 + 0.3);
  },
  // is this box (in the prop's space) clear of everything you use and of everything solid?
  _bb: new Float32Array(6),
  bounds(x0, y0, z0, x1, y1, z1) {
    const b = this._bb, m = this.m; b[0] = b[1] = b[2] = Infinity; b[3] = b[4] = b[5] = -Infinity;
    for (let i = 0; i < 8; i++) { V3.set(this.p, i & 1 ? x1 : x0, i & 2 ? y1 : y0, i & 4 ? z1 : z0); M4.transformPoint(this.q0, m, this.p); for (let k = 0; k < 3; k++) { b[k] = Math.min(b[k], this.q0[k]); b[k + 3] = Math.max(b[k + 3], this.q0[k]); } }
    return b;
  },
  clear(x0, y0, z0, x1, y1, z1, name) {
    if (this.force) { this.n++; return true; }
    const b = this.bounds(x0, y0, z0, x1, y1, z1);
    for (const k of this.keep) {
      if (k[0] >= 0 && k[0] !== this.S) continue; const r = k[4];
      const dx = Math.max(b[0] - k[1], 0, k[1] - b[3]), dz = Math.max(b[2] - k[3], 0, k[3] - b[5]);
      if (dx * dx + dz * dz < r * r && b[1] < k[2] + 1.0 && b[4] > k[2] - 1.1) { this.lost.push([this.S, name, +this.X.toFixed(1), +this.Z.toFixed(1), 'use']); return false; }
    }
    for (const c of Physics.colliders) {
      if (c.sector !== this.S || !c.enabled) continue; const e = 0.07;
      if (b[0] + e < c.max[0] && b[3] - e > c.min[0] && b[1] + e < c.max[1] && b[4] - e > c.min[1] && b[2] + e < c.max[2] && b[5] - e > c.min[2]) { this.lost.push([this.S, name, +this.X.toFixed(1), +this.Z.toFixed(1), 'wall']); return false; }
    }
    this.n++; return true;
  },
  // the solid part of a prop
  col(x0, y0, z0, x1, y1, z1, surf) { const b = this.bounds(x0, y0, z0, x1, y1, z1); return Physics.addBox(b[0], b[1], b[2], b[3], b[4], b[5], LAYER.WORLD_STATIC, surf === undefined ? SURFACE.METAL : surf, -1, false, this.S); },

  // ---------------------------------------------------------------- shapes
  b(x0, y0, z0, x1, y1, z1, mat) { this.B.box(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1), Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1), mat, this.m); return this; },
  // a flat face through these points, turned to look along (nx, ny, nz)
  _f(pts, nx, ny, nz, mat, m) {
    const a = pts[0], b = pts[1], c = pts[2], ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    const flip = (uy * vz - uz * vy) * nx + (uz * vx - ux * vz) * ny + (ux * vy - uy * vx) * nz < 0;
    const B = this.B, base = B.vertCount(), n = this.q1, p = this.q2;
    n[0] = m[0] * nx + m[4] * ny + m[8] * nz; n[1] = m[1] * nx + m[5] * ny + m[9] * nz; n[2] = m[2] * nx + m[6] * ny + m[10] * nz; V3.normalize(n, n);
    const four = pts.length === 4, cut = Math.abs(nx) + Math.abs(ny) + Math.abs(nz) > 1.2; let c4 = 0;
    for (const v of pts) { M4.transformPoint(p, m, v); c4++; B.vert(p[0], p[1], p[2], n[0], n[1], n[2], mat < 0 ? mat : mat + (cut ? 5 : four ? c4 : 0) / 16); }
    for (let i = 1; i < pts.length - 1; i++) flip ? B.tri(base, base + i + 1, base + i) : B.tri(base, base + i, base + i + 1);
  },
  // a box with its edges taken off (e): they catch the light
  v(x0, y0, z0, x1, y1, z1, mat, e, m) {
    if (this.lo) { this.B.box(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1), Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1), mat, m || this.m); return this; }   // (small things far off: no bevels)
    const M = m || this.m, lo = [Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)], hi = [Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)];
    e = Math.min(e || 0.015, (hi[0] - lo[0]) * 0.45, (hi[1] - lo[1]) * 0.45, (hi[2] - lo[2]) * 0.45);
    const P = (ax, sx, sy, sz) => { const s = [sx, sy, sz], o = [0, 0, 0]; for (let k = 0; k < 3; k++) o[k] = s[k] > 0 ? hi[k] - (k === ax ? 0 : e) : lo[k] + (k === ax ? 0 : e); return o; };
    for (const s of [-1, 1]) {
      this._f([P(0, s, -1, -1), P(0, s, 1, -1), P(0, s, 1, 1), P(0, s, -1, 1)], s, 0, 0, mat, M);
      this._f([P(1, -1, s, -1), P(1, 1, s, -1), P(1, 1, s, 1), P(1, -1, s, 1)], 0, s, 0, mat, M);
      this._f([P(2, -1, -1, s), P(2, 1, -1, s), P(2, 1, 1, s), P(2, -1, 1, s)], 0, 0, s, mat, M);
    }
    const h = 0.7071;
    for (const a of [-1, 1]) for (const b of [-1, 1]) {
      this._f([P(0, a, b, -1), P(0, a, b, 1), P(1, a, b, 1), P(1, a, b, -1)], a * h, b * h, 0, mat, M);
      this._f([P(0, a, -1, b), P(0, a, 1, b), P(2, a, 1, b), P(2, a, -1, b)], a * h, 0, b * h, mat, M);
      this._f([P(1, -1, a, b), P(1, 1, a, b), P(2, 1, a, b), P(2, -1, a, b)], 0, a * h, b * h, mat, M);
      for (const c of [-1, 1]) this._f([P(0, a, b, c), P(1, a, b, c), P(2, a, b, c)], a, b, c, mat, M);
    }
    return this;
  },
  c(x, z, y0, y1, r, mat, seg) { this.B.cylinder(x, z, y0, y1, r, seg || 12, mat, this.m); return this; },
  // a round bar from a to b in the prop's space
  rod(ax, ay, az, bx, by, bz, r, mat, seg, caps) {
    let dx = bx - ax, dy = by - ay, dz = bz - az; const len = Math.hypot(dx, dy, dz); if (len < 1e-4) return this; dx /= len; dy /= len; dz /= len;
    let ux, uy, uz; if (Math.abs(dy) < 0.9) { ux = -dz; uy = 0; uz = dx; } else { ux = 1 - dx * dx; uy = -dx * dy; uz = -dx * dz; }
    const ul = Math.hypot(ux, uy, uz); ux /= ul; uy /= ul; uz /= ul; const m = this.t;
    m[0] = ux; m[1] = uy; m[2] = uz; m[3] = 0; m[4] = dx; m[5] = dy; m[6] = dz; m[7] = 0; m[8] = uy * dz - uz * dy; m[9] = uz * dx - ux * dz; m[10] = ux * dy - uy * dx; m[11] = 0; m[12] = ax; m[13] = ay; m[14] = az; m[15] = 1;
    this.B.cylinder(0, 0, 0, len, r, seg || 8, mat, M4.multiply(this.k, this.m, m), !!caps); return this;
  },
  // bent pipe or cable through the points
  run(pts, r, mat, seg) { for (let i = 0; i < pts.length - 1; i++) { this.rod(...pts[i], ...pts[i + 1], r, mat, seg || 8); if (i) this.s(...pts[i], r * 1.02, mat, 1, 1, 1, 8, 5); } return this; },
  // a hanging cable: from a to b, sagging
  sag(a, b, d, r, mat, n) { n = n || 8; const P = i => { const t = i / n; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - d * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]; }; for (let i = 0; i < n; i++) this.rod(...P(i), ...P(i + 1), r, mat, 5); return this; },
  s(x, y, z, r, mat, sx, sy, sz, u, v) { if (this.lo) { u = Math.min(u || 7, 7); v = Math.min(v || 4, 4); } this.B.sphere(x, y, z, r, u || 10, v || 7, mat, sx || 1, sy || 1, sz || 1, this.m); return this; },
  // a ring round the y axis (axis 'x' or 'z' to stand it up)
  o(x, y, z, R, r, mat, axis, u, v) { if (this.lo) { u = Math.min(u || 10, 10); v = Math.min(v || 4, 4); } this.B.torus(0, 0, 0, R, r, u || 18, v || 6, mat, this.sub(x, y, z, 0, axis === 'z' ? Math.PI / 2 : 0, axis === 'x' ? Math.PI / 2 : 0)); return this; },
  // a turned shape: [[radius, height], ...] from the bottom up, round the y axis at (x, z); m: another space
  turn(x, z, P, mat, seg, m) {
    seg = this.lo ? Math.min(seg || 10, 10) : seg || 14; const B = this.B, M = m || this.m, N = []; const p = this.q0, n = this.q1, a3 = this.p;
    for (let i = 0; i < P.length - 1; i++) { const dr = P[i + 1][0] - P[i][0], dy = P[i + 1][1] - P[i][1], l = Math.hypot(dr, dy) || 1; N.push([dy / l, -dr / l]); }
    for (let i = 0; i < P.length - 1; i++) {
      const base = B.vertCount();
      for (let e = 0; e < 2; e++) {
        const o = N[i + (e ? 1 : -1)]; let nr = N[i][0], ny = N[i][1]; if (o && o[0] * nr + o[1] * ny > 0.6) { nr += o[0]; ny += o[1]; const l = Math.hypot(nr, ny) || 1; nr /= l; ny /= l; }
        for (let j = 0; j <= seg; j++) {
          const a = j / seg * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a), q = P[i + e];
          V3.set(a3, x + ca * q[0], q[1], z + sa * q[0]); M4.transformPoint(p, M, a3);
          n[0] = M[0] * ca * nr + M[4] * ny + M[8] * sa * nr; n[1] = M[1] * ca * nr + M[5] * ny + M[9] * sa * nr; n[2] = M[2] * ca * nr + M[6] * ny + M[10] * sa * nr; V3.normalize(n, n);
          B.vert(p[0], p[1], p[2], n[0], n[1], n[2], mat);
        }
      }
      for (let j = 0; j < seg; j++) { const a = base + j, b = a + seg + 1; B.tri(a, b, b + 1); B.tri(a, b + 1, a + 1); }
    }
    return this;
  },
  // a picture from the printed sheet on the prop: its middle, its size (h 0: as the picture is), the side it is on
  // ('f' front, 'b' back, 'l', 'r', 't' top) and its turn
  q(name, x, y, z, w, h, side, roll) {
    const A = DRESS_ART[name]; if (!A) { this.lost.push([this.S, 'no picture ' + name]); return this; }
    if (!h) h = w * A[1] / A[0]; const m = this.m, c = Math.cos(roll || 0), s = Math.sin(roll || 0);
    const R0 = side === 'b' ? [-1, 0, 0] : side === 'r' ? [0, 0, -1] : side === 'l' ? [0, 0, 1] : [1, 0, 0], U0 = side === 't' ? [0, 0, -1] : [0, 1, 0];
    const r = [0, 1, 2].map(i => R0[i] * c + U0[i] * s), u = [0, 1, 2].map(i => U0[i] * c - R0[i] * s), T = v => [m[0] * v[0] + m[4] * v[1] + m[8] * v[2], m[1] * v[0] + m[5] * v[1] + m[9] * v[2], m[2] * v[0] + m[6] * v[1] + m[10] * v[2]];
    V3.set(this.p, x, y, z); M4.transformPoint(this.q0, m, this.p); this.decal(name, this.q0, T(r), T(u), w, h); return this;
  },
  decal(name, p, r, u, w, h) { this.decals.push([this.S, name, p[0], p[1], p[2], r[0], r[1], r[2], u[0], u[1], u[2], w, h]); },
  // the same on a wall facing (nx, nz), and flat on the floor
  wall(name, x, y, z, nx, nz, w, h, roll) { this.at(x, z, Math.atan2(nx, nz), y); return this.q(name, 0, 0, 0.012, w, h, 'f', roll); },
  floor(name, x, z, w, h, turn, y) {
    const A = DRESS_ART[name], H = h || w * A[1] / A[0], c = Math.cos(turn || 0), s = Math.sin(turn || 0); y = y || 0;
    // it lies on whatever is really there: a flat patch, here or a step to one side
    for (const [ox, oz] of this.near ? this.STEPS : [[0, 0]]) { let lo = 9, hi = -9; if (this.near) for (const [a, b] of this.SPOTS) { const X = x + ox + c * a * w + s * b * H, Z = z + oz - s * a * w + c * b * H, t = this.look(X, y + 0.5, Z, 0, -1, 0, 1.2); lo = Math.min(lo, 0.5 - t); hi = Math.max(hi, 0.5 - t); } else lo = hi = 0; if (hi - lo > 0.03 || hi < -0.3) continue; this.at(x + ox, z + oz, turn || 0, y + hi); return this.q(name, 0, 0.008 + (this.decals.length % 5) * 0.0012, 0, w, h, 't'); }
    this.lost.push([this.S, name, +x.toFixed(1), +z.toFixed(1), 'no flat floor']); return this;
  },
  SPOTS: (() => { const P = []; for (const a of [-0.48, 0.48, 0, -0.24, 0.24]) for (const b of [-0.46, -0.31, -0.16, 0, 0.16, 0.31, 0.46]) P.push([a, b]); return P; })(),
  STEPS: [[0, 0], [0.3, 0], [-0.3, 0], [0, 0.3], [0, -0.3], [0.6, 0.3], [-0.6, 0.3], [0.6, -0.3], [-0.6, -0.3], [0, 0.9], [0, -0.9], [0.9, 0], [-0.9, 0]],
  // what the level itself is built of here, sorted into 2 m squares, so a picture can be held against the real thing
  survey(L, S) {
    const B = L.builders[S], v = B.v, I = B.idx, G = this.near = new Map(); this.nv = v; this.far = [];
    for (let i = 0; i < I.length; i += 3) { const a = I[i] * 7, b = I[i + 1] * 7, c = I[i + 2] * 7, x0 = Math.floor(Math.min(v[a], v[b], v[c]) / 2 - 0.01), x1 = Math.floor(Math.max(v[a], v[b], v[c]) / 2 + 0.01), z0 = Math.floor(Math.min(v[a + 2], v[b + 2], v[c + 2]) / 2 - 0.01), z1 = Math.floor(Math.max(v[a + 2], v[b + 2], v[c + 2]) / 2 + 0.01); if ((x1 - x0 + 1) * (z1 - z0 + 1) > 60) { this.far.push(a, b, c); continue; } for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) { const k = x * 4096 + z; let q = G.get(k); if (!q) G.set(k, q = []); q.push(a, b, c); } }
  },
  // how far from (x, y, z) along (dx, dy, dz) the level's first surface is
  look(x, y, z, dx, dy, dz, max) {
    const v = this.nv; let best = max; const run = q => { if (q) for (let i = 0; i < q.length; i += 3) { const a = q[i], b = q[i + 1], c = q[i + 2], ax = v[a], ay = v[a + 1], az = v[a + 2], e1 = v[b] - ax, e2 = v[b + 1] - ay, e3 = v[b + 2] - az, f1 = v[c] - ax, f2 = v[c + 1] - ay, f3 = v[c + 2] - az, p1 = dy * f3 - dz * f2, p2 = dz * f1 - dx * f3, p3 = dx * f2 - dy * f1, d = e1 * p1 + e2 * p2 + e3 * p3; if (d > -1e-9 && d < 1e-9) continue; const k = 1 / d, t1 = x - ax, t2 = y - ay, t3 = z - az, u = (t1 * p1 + t2 * p2 + t3 * p3) * k; if (u < -1e-4 || u > 1.0001) continue; const q1 = t2 * e3 - t3 * e2, q2 = t3 * e1 - t1 * e3, q3 = t1 * e2 - t2 * e1, w = (dx * q1 + dy * q2 + dz * q3) * k; if (w < -1e-4 || u + w > 1.0001) continue; const t = (f1 * q1 + f2 * q2 + f3 * q3) * k; if (t > 1e-4 && t < best) best = t; } };
    const X = Math.floor(x / 2), Z = Math.floor(z / 2), X1 = Math.floor((x + dx * max) / 2), Z1 = Math.floor((z + dz * max) / 2); run(this.near.get(X * 4096 + Z)); if (X1 !== X || Z1 !== Z) run(this.near.get(X1 * 4096 + Z1)); run(this.far); return best;
  },

  // ---------------------------------------------------------------- the printed sheet and its meshes
  build(L) { this.gather(L); if (this.off) return; DressLevels.build(this, L); },
  upload() {
    if (this.asset || !this.decals.length || !Renderer.gl) return;
    const sheet = this.sheet = DressArt.paint(), gl = Renderer.gl, tex = gl.createTexture(); let cv = sheet.cv;
    if (typeof Settings !== 'undefined' && /MOBILE|LOW/.test(Settings.values.preset || '')) { const h = document.createElement('canvas'); h.width = cv.width / 2; h.height = cv.height / 2; h.getContext('2d').drawImage(cv, 0, 0, h.width, h.height); cv = h; }
    gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, gl.RGBA, gl.UNSIGNED_BYTE, cv); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    this.asset = {};
    for (const lit of [0, 1]) for (const S of new Set(this.decals.map(d => d[0]))) {
      const list = this.decals.filter(d => d[0] === S && !DRESS_ART[d[1]][4] && !!DRESS_ART[d[1]][3] === !!lit); if (!list.length) continue;
      const v = new Float32Array(list.length * 32), idx = new Uint16Array(list.length * 6);
      list.forEach((d, i) => {
        const [, name, px, py, pz, rx, ry, rz, ux, uy, uz, w, h] = d, a = sheet.at[name], nx = ry * uz - rz * uy, ny = rz * ux - rx * uz, nz = rx * uy - ry * ux, e = 1.5;
        const u0 = (a[0] + e) / sheet.cv.width, u1 = (a[0] + a[2] - e) / sheet.cv.width, v0 = (a[1] + e) / sheet.cv.height, v1 = (a[1] + a[3] - e) / sheet.cv.height;
        [[-1, -1, u0, v1], [1, -1, u1, v1], [1, 1, u1, v0], [-1, 1, u0, v0]].forEach(([a0, b0, uu, vv], k) => { const o = (i * 4 + k) * 8; v[o] = px + (rx * w * a0 + ux * h * b0) / 2; v[o + 1] = py + (ry * w * a0 + uy * h * b0) / 2; v[o + 2] = pz + (rz * w * a0 + uz * h * b0) / 2; v[o + 3] = nx; v[o + 4] = ny; v[o + 5] = nz; v[o + 6] = uu; v[o + 7] = vv; });
        idx.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3], i * 6);
      });
      const mat = { baseColor: new Float32Array([0.86, 0.86, 0.86, 1]), image: null, tex, rough: 0.82, metal: 0, emissive: new Float32Array(3), cutoff: 0.42, doubleSided: false, texEmissive: lit ? 1.15 : 0 };
      const A = { name: 'dress-' + S + '-' + lit, prims: [{ vertices: v, indices: idx, node: M4.create(), material: mat, gpu: null, tris: list.length * 2 }], materials: [mat], fit: M4.create(), ready: true, size: V3.create(1, 1, 0) };
      Assets.upload(A); mat.tex = tex; (this.asset[S] || (this.asset[S] = [])).push(A);
    }
  },
  _id: M4.create(),
  submit(vis) { PosterWall.submit(vis); if (!this.asset) return; for (const S in this.asset) if (vis[S]) for (const A of this.asset[S]) AssetQueue.push(A, this._id, false); }
};
