// =====================================================================================
// LOVEY AND HUGSLEY: what they are made of. One pattern for the two of them, after the reference sheets: a wide wedge of
// a head whose top corners run up into two tufts and which narrows to the chin, a great red-lipped grin full of needle
// teeth, round button eyes, a short pear of a body, legs more than half of their height, arms to the knee, stitched
// yellow mitts for hands and feet, and a coat that lies down sleek in long locks.
// Hers: dusty rose, one side of her burnt to a crust from the ear to the ribs, brown sacking tied twice round her
// belly, a felt heart sewn on her chest and a teal bow. His: blue, strips of bandage, a hole in his belly with the
// stuffing tied back in, a square of felt over another, one eye a button sewn on with a cross of thread, and a scarf.
// Body units: feet 0, knees 1.3, hips 2.5, shoulders 3.17, neck 3.39, facing -z. The head has its own (x 1.5),
// from the neck. They are moved by 73.
// =====================================================================================
// (they are cut short in the leg, hips at 2.06 and knees at 1.08, and drawn out after: BIG_UP longer)
const BIG_UP = 0.45, BIG_HIP = 2.06 + BIG_UP, BIG_KNEE = 1.305;
const BigSculpt = {
  // a height as it was cut, as it is once the legs are drawn out; and back
  up(y) { return y < 0.2 ? y : y < 1.9 ? 0.2 + (y - 0.2) * (1 + BIG_UP / 1.7) : y + BIG_UP; }, old(y) { return y < 0.2 ? y : y < 1.9 + BIG_UP ? 0.2 + (y - 0.2) / (1 + BIG_UP / 1.7) : y - BIG_UP; },
  // how the burnt hide stands up: folds running round one place, and across them the cracks
  relief(x, y, z, c) { const Q = c[3] || 1; x *= Q; y *= Q; z *= Q; const w = 1.6 * Math.sin(x * 21 + 2 * Math.sin(y * 13 + z * 9)) + 1.3 * Math.sin(y * 27 - z * 19 + x * 7), d = Math.hypot(x - c[0] * Q, (y - c[1] * Q) * 0.8, z - c[2] * Q), a = Math.abs(Math.sin(d * 46 + w)), b = Math.abs(Math.sin(x * 24 + y * 31 + 1.9 * Math.sin(z * 23 + y * 11) + w * 0.6)); return 0.009 * a ** 0.6 + 0.006 * b ** 0.5 - 0.007; },
  // the last of it, on a copy of the sewn shape: the burnt places get their hide (ch: how burnt, c: what the folds run
  // round), and a body its long legs
  done(m, ch, c, legs) {
    if (!m) return m; const q = Tailor.make().add(m).mesh(), V = q.vertices, e = 0.003;
    for (let i = 0; i < V.length; i += 7) {
      const x = V[i], y = V[i + 1], z = V[i + 2], k = ch ? ch.call(this, x, y, z) : 0;
      if (k > 0.1 && V[i + 6] < 0) {
        const w = smoothstep(0.1, 0.75, k), h = this.relief(x, y, z, c), g = [(this.relief(x + e, y, z, c) - h) / e, (this.relief(x, y + e, z, c) - h) / e, (this.relief(x, y, z + e, c) - h) / e], n = [V[i + 3], V[i + 4], V[i + 5]], d = g[0] * n[0] + g[1] * n[1] + g[2] * n[2], o = [0, 0, 0];
        for (let j = 0; j < 3; j++) { V[i + j] += n[j] * h * w; o[j] = n[j] - (g[j] - n[j] * d) * w; } V3.normalize(o, o); V[i + 3] = o[0]; V[i + 4] = o[1]; V[i + 5] = o[2]; if (k > 0.62) V[i + 6] = MAT.charSkin;
      }
      if (legs) V[i + 1] = this.up(y);
    }
    return q;
  },
  // half of the opening of the mouth (the other half is its mirror): the upper lip from the middle to the corner, the
  // lower one back to the middle
  UP: [[0, 0.252], [0.07, 0.24], [0.14, 0.247], [0.2, 0.281], [0.246, 0.326]], LO: [[0.246, 0.326], [0.212, 0.235], [0.155, 0.142], [0.088, 0.06], [0.034, 0.02], [0, 0.013]],
  curve(P, t) { const n = P.length - 1, k = clamp(t, 0, 1) * n, i = Math.min(n - 1, Math.floor(k)), f = k - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n, i + 2)], h = j => 0.5 * (2 * b[j] + (c[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f * f * f); return [h(0), h(1)]; },
  lipAt(P, x) { x = Math.abs(x); for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], lo = Math.min(a[0], b[0]), hi = Math.max(a[0], b[0]); if (x >= lo && x <= hi) return lerp(a[1], b[1], (x - a[0]) / ((b[0] - a[0]) || 1)); } return 0.326; },
  inMouth(x, y, m) { return Math.abs(x) < 0.246 + m && y < this.lipAt(this.UP, x) + m && y > this.lipAt(this.LO, x) - m; },
  // the plain shapes, no lumps: the surface everything else is laid on
  core: { head: null, body: null },
  headCore() { const F = -1; return [
    { t: 'ell', c: [0, 0.335, 0.005], r: [0.285, 0.235, 0.188], m: F }, { t: 'ell', c: [0, 0.14, -0.02], r: [0.168, 0.175, 0.15], m: F, k: 0.11 }, { t: 'ell', c: [0, 0.475, 0.015], r: [0.255, 0.105, 0.135], m: F, k: 0.07 },
    { t: 'cap', a: [-0.19, 0.42, 0.01], b: [-0.35, 0.58, 0.02], r: 0.13, r2: 0.055, m: F, k: 0.1 }, { t: 'cap', a: [0.19, 0.42, 0.01], b: [0.35, 0.58, 0.02], r: 0.13, r2: 0.055, m: F, k: 0.1 },
    { t: 'cap', a: [-0.33, 0.56, 0.02], b: [-0.405, 0.672, 0.03], r: 0.062, r2: 0.008, m: F, k: 0.05 }, { t: 'cap', a: [0.33, 0.56, 0.02], b: [0.405, 0.672, 0.03], r: 0.062, r2: 0.008, m: F, k: 0.05 }]; },
  bodyCore() { const F = -1, n = [
    { t: 'ell', c: [0, 2.53, 0], r: [0.258, 0.35, 0.185], m: F }, { t: 'ell', c: [0, 2.24, 0.01], r: [0.29, 0.26, 0.208], m: F, k: 0.12 }, { t: 'ell', c: [0, 2.05, 0.015], r: [0.318, 0.19, 0.212], m: F, k: 0.1 },
    { t: 'cap', a: [-0.3, 2.73, 0], b: [0.3, 2.73, 0], r: 0.082, m: F, k: 0.1 }, { t: 'cap', a: [0, 2.75, 0], b: [0, 2.95, 0], r: 0.08, m: F, k: 0.06 }];
    for (const s of [-1, 1]) n.push({ t: 'cap', a: [s * 0.178, 2.04, 0], b: [s * 0.19, 1.08, 0], r: 0.11, r2: 0.084, m: F, k: 0.05 }, { t: 'cap', a: [s * 0.19, 1.08, 0], b: [s * 0.19, 0.13, 0.02], r: 0.084, r2: 0.096, m: F, k: 0.03 });
    return n; },
  get(k) { const C = this.core; if (!C[k]) { C[k] = k === 'head' ? this.headCore() : this.bodyCore(); SDF.prepare(C[k]); } return C[k]; },
  // from a point, straight on along d until the surface; what comes back stands off it by o
  on(k, p, d, o) { const N = this.get(k); let t = 0; for (let i = 0; i < 26; i++) { const e = SDF.eval(N, p[0] + d[0] * t, p[1] + d[1] * t, p[2] + d[2] * t); t += e; if (e < 0.0006 || t > 1) break; } t -= o || 0; return [p[0] + d[0] * t, p[1] + d[1] * t, p[2] + d[2] * t]; },
  nrm(k, p) { const N = this.get(k), e = 0.004, g = (x, y, z) => SDF.eval(N, x, y, z); return V3.normalize([0, 0, 0], [g(p[0] + e, p[1], p[2]) - g(p[0] - e, p[1], p[2]), g(p[0], p[1] + e, p[2]) - g(p[0], p[1] - e, p[2]), g(p[0], p[1], p[2] + e) - g(p[0], p[1], p[2] - e)]); },
  face(x, y, o) { return this.on('head', [x, y, -0.6], [0, 0, 1], o); },
  // a strip wound once round a part of them: c the axis [x, z], at height y(a), w wide, lying o off the fur; it
  // wrinkles, and its edges are not straight
  band(g, k, c, y, w, o, m, sd) {
    const f = (u, v) => { const a = u * Math.PI * 2, q = v - 0.5, yy = y(a) + q * w * (1 + 0.16 * Math.sin(a * 3 + sd)) + 0.007 * Math.sin(a * 5 + sd * 2), s = Math.sin(a), n = Math.cos(a), r0 = c[0] ? 0.17 : 0.55, p = this.on(k, [c[0] + s * r0, yy, c[1] + n * r0], [-s, 0, -n], o + 0.006 * Math.sin(v * 15 + 2 * Math.sin(a * 2 + sd)) * (1 - 4 * q * q) - 0.006 * 4 * q * q); return p; };
    const nu = 44, nv = 6, T = []; for (let j = 0; j <= nv * 2; j++) for (let i = 0; i <= nu * 2; i++) T.push(f(i / nu / 2, j / nv / 2));
    g.sheet({ nu, nv, wrap: true, thick: 0.01, at: (u, v, out) => { u = ((u % 1) + 1) % 1; const x = u * nu * 2, z = clamp(v, 0, 1) * nv * 2, i = Math.min(nu * 2 - 1, Math.floor(x)), j = Math.min(nv * 2 - 1, Math.floor(z)), fx = x - i, fz = z - j, W = nu * 2 + 1, a = T[j * W + i], b = T[j * W + i + 1], d = T[(j + 1) * W + i], e = T[(j + 1) * W + i + 1]; for (let q = 0; q < 3; q++) out[q] = lerp(lerp(a[q], b[q], fx), lerp(d[q], e[q], fx), fz); return out; }, mat: () => m });
  },
  // a round eye: its white, and the big black button standing out of it. q: how big, r: where the black ends
  eye(g, c, n, r, h, white, black, e) {
    const u = V3.normalize([0, 0, 0], V3.cross([0, 0, 0], [0, 1, 0], n)), w = V3.cross([0, 0, 0], n, u), bell = t => Math.sqrt(Math.max(0, 1 - t * t)), dome = (R, H, z0, m, sq) => g.sheet({ nu: 22, nv: 7, wrap: true, solid: true, flip: true, at: (a, v, o) => { const A = a * Math.PI * 2, t = Math.sin(v * Math.PI / 2), x = Math.cos(A) * R * t, y = Math.sin(A) * R * t * (sq || 1), z = z0 + H * bell(t); for (let j = 0; j < 3; j++) o[j] = c[j] + u[j] * x + w[j] * y + n[j] * z; return o; }, mat: () => m });
    dome(r, h, -0.012, white); dome(r * 0.85, h * 1.03, 0.006, black, e);
  },
  // a tooth: a long needle from a to b, a little bent
  tooth(g, a, b, r, m, c) { const p = [0, 0.4, 0.75, 1].map(t => [lerp(a[0], b[0], t) + (c || 0) * t * (1 - t) * 4, lerp(a[1], b[1], t), lerp(a[2], b[2], t) - 0.014 * Math.sin(t * 3.14)]); g.tube(p, t => r * Math.max(0.05, 1 - t ** 1.5), m, false, 5); },
  // crossed thread over an edge
  stitch(g, a, b, r, m) { const c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], l = V3.dist(a, b); c[2] -= l * 0.12; g.tube([a, c, b], r, m, false, 5); },
  // (all of it as it was cut, before it is turned over: her burn at -x)
  // where she is burnt (0 not at all, 1 to a crust): on the head and on the body
  charH(x, y, z) { const q = (a, b, c, r) => Math.hypot(x - a, y - b, z - c) / r, w = 0.09 * Math.sin(x * 31 + y * 19) + 0.08 * Math.sin(y * 37 - z * 23); return (1 - smoothstep(0.86, 1.2, Math.min(q(-0.27, 0.47, 0, 0.19), q(-0.16, 0.5, 0.02, 0.12), q(-0.26, 0.36, -0.06, 0.15), q(-0.15, 0.37, -0.16, 0.07), q(-0.24, 0.3, 0.06, 0.16), q(-0.24, 0.2, -0.03, 0.1), q(-0.16, 0.09, 0, 0.1)) + w)) * smoothstep(0.05, 0.12, Math.hypot(x + 0.41, y - 0.64, z - 0.03)); },
  charB(x, y, z) { const q = (a, b, c, r) => Math.hypot(x - a, (y - b) * 0.8, z - c) / r, w = 0.1 * Math.sin(x * 27 + y * 17) + 0.1 * Math.sin(y * 29 - z * 21); return 1 - smoothstep(0.84, 1.25, Math.min(q(-0.36, 2.72, 0, 0.17), q(-0.27, 2.56, 0, 0.18), q(-0.29, 2.32, 0, 0.16), q(-0.31, 2.1, 0, 0.12), q(-0.12, 2.84, 0, 0.09)) + w); },
  // his holes: how far inside the torn edge (1 in, 0 out)
  holeB(x, y, z) { return z > 0.02 ? 0 : 1 - smoothstep(0.85, 1.2, Math.hypot((x + 0.12) / 0.15, (y - 2.19) / 0.155) + 0.1 * Math.sin(x * 50 + y * 33)); },
  // the bands each of them wears: y along the axis, half width, and which part (0 the trunk, -1 and 1 a leg)
  BANDS: {
    lv: [{ k: 0, y: a => 2.315 + 0.065 * Math.sin(a + 0.25), w: 0.125 }, { k: 0, y: a => 2.165 - 0.045 * Math.sin(a - 0.2), w: 0.135 }],
    hg: [{ k: 0, y: a => 2.475 + 0.02 * Math.sin(a), w: 0.05 }, { k: 0, y: a => 2.43 - 0.03 * Math.sin(a + 1), w: 0.045 }, { k: 1, y: a => 1.5 + 0.012 * Math.sin(a), w: 0.05 }, { k: 1, y: a => 1.43 - 0.02 * Math.sin(a), w: 0.055 }, { k: 1, y: a => 0.4 + 0.02 * Math.sin(a), w: 0.07 }, { k: -1, y: a => 0.86 + 0.02 * Math.sin(a), w: 0.05 }]
  },
  // how long the coat is at a place, 0 where there is none: under a strip, and short enough above one not to hang over it
  underBand(k, x, y, z, len) { let q = 1; for (const b of this.BANDS[k]) { const s = b.k, cx = s * 0.19; if (s ? y > 1.8 || (x < 0 ? -1 : 1) !== s : y < 1.9) continue; const Y = b.y(Math.atan2(x - cx, z)), t = y - (Y + b.w * 0.5); if (t < 0 && y > Y - b.w * 0.5) return 0; if (t >= 0 && t < len) q = Math.min(q, 0.15 + 0.85 * t / len); } return q; },
  // the same over a patch or a hole, round (x, y) and r wide
  clear(x, y, px, py, r, len) { const dx = Math.abs(x - px); if (dx >= r || y < py) return 1; const t = y - py - Math.sqrt(r * r - dx * dx); return t < 0 ? 0 : t < len ? 0.12 + 0.88 * t / len : 1; },
  // the mitts: three fat fingers sewn together with black thread, and a thumb. Hanging from the wrist at y -1.66
  hand() {
    const Y = -1, n = [{ t: 'ell', c: [0, -1.8, -0.04], r: [0.05, 0.13, 0.112], m: Y }];
    for (let i = 0; i < 3; i++) { const z = -0.108 + i * 0.066, l = i === 1 ? 0.2 : 0.17; n.push({ t: 'cap', a: [0, -1.86, z], b: [-0.014, -1.9 - l, z * 1.02 + 0.001], r: 0.038, r2: 0.034, m: Y, k: 0.022 }); }
    n.push({ t: 'cap', a: [-0.005, -1.75, -0.12], b: [-0.03, -1.86, -0.196], r: 0.036, r2: 0.03, m: Y, k: 0.035 });
    return n;
  }
};
{
  const S = smoothstep, B = BigSculpt;
  // ---------- the head ----------
  const head = hg => {
    const F = -1, n = B.headCore(), P = []; for (const o of n) o.n = [0.006, 24];
    for (let i = 0; i <= 16; i++) P.push(B.curve(B.UP, i / 16)); for (let i = 1; i <= 16; i++) P.push(B.curve(B.LO, i / 16)); for (let i = 15; i > 0; i--) { const q = B.curve(B.LO, i / 16); P.push([-q[0], q[1]]); } for (let i = 16; i > 0; i--) { const q = B.curve(B.UP, i / 16); P.push([-q[0], q[1]]); }
    if (!hg) {
      // the burnt side has melted into two lumps, the ear sunk down on them, a fold of it hanging over the eye
      n[3].b = [-0.345, 0.55, 0.02]; n[5].a = [-0.325, 0.54, 0.02]; n[5].b = [-0.405, 0.645, 0.03]; n[5].r = 0.058;
      n.push({ t: 'sph', c: [-0.275, 0.49, -0.025], r: 0.118, m: F, k: 0.035 }, { t: 'sph', c: [-0.15, 0.495, -0.015], r: 0.105, m: F, k: 0.02 }, { t: 'sph', c: [-0.25, 0.36, -0.07], r: 0.1, m: F, k: 0.05 }, { t: 'cap', a: [-0.2, 0.425, -0.125], b: [-0.08, 0.425, -0.16], r: 0.036, r2: 0.024, m: F, k: 0.03 });
    } else n.push({ t: 'ell', c: [0.24, 0.53, -0.13], r: [0.05, 0.035, 0.08], rot: [0, 0, 0.6], op: 's', k: 0.012, sm: MAT.clothWine });
    n.push({ t: 'poly', c: [0, 0, -0.33], p: P.map(q => [q[0] * 0.985, q[1] * 0.97 + 0.005]), h: 0.28, rr: 0.01, rot: [0, Math.PI / 2, 0], op: 's', k: 0.012, sm: MAT.hairDark });
    const m = SDF.mesh(n, [-0.5, -0.12, -0.3], [0.5, 0.78, 0.26], hg ? 104 : 128); return hg ? m : B.done(m, B.charH, [-0.27, 0.5, -0.14]);
  };
  SCULPTS.lv_head = () => head(false); SCULPTS.hg_head = () => head(true);
  // what is set in the face: the upper lip, the gum, the teeth in it, the eyes. And the lower half of the mouth, which
  // opens and shuts on its own
  const half = (P, n, f) => { const o = []; for (let i = n; i > 0; i--) { const q = B.curve(P, i / n); o.push(f(-q[0], q[1])); } for (let i = 0; i <= n; i++) { const q = B.curve(P, i / n); o.push(f(q[0], q[1])); } return o; };
  const lips = (g, P, hg, lo) => {
    const L = -1, n = 15, pts = (lo ? half(P.slice().reverse(), n, (x, y) => B.face(x * 1.0, y, 0.004)) : half(P, n, (x, y) => B.face(x, y, 0.004)));
    g.tube(pts, t => 0.021 + 0.0075 * Math.sin(t * Math.PI) + 0.002 * Math.sin(t * 19), hg ? L : t => (t < (lo ? 0.33 : 0.28) + 0.03 * Math.sin(t * 90) ? MAT.lipChar : t < (lo ? 0.47 : 0.42) + 0.04 * Math.sin(t * 77) ? MAT.lipMid : L), false, 9);
  };
  const teeth = (g, P, lo, sd) => {
    const q = makeRng(sd), Q = lo ? P.slice().reverse() : P, sg = lo ? 1 : -1;
    g.tube(half(Q, 12, (x, y) => { const p = B.face(x * 0.93, y + sg * 0.012, 0); p[2] += 0.034; return p; }), 0.02, MAT.clothWine, false, 6);
    for (const [cnt, in_, dz, L] of [[19, 0.95, 0.024, 1], [15, 0.84, 0.058, 0.85], [11, 0.7, 0.088, 0.75]]) for (let i = 0; i < cnt; i++) {
      const u = (i + 0.5 + (q() - 0.5) * 0.5) / cnt * 2 - 1, c = B.curve(Q, Math.abs(u) * 0.96), x = c[0] * Math.sign(u) * in_, gap = Math.max(0.01, B.lipAt(B.UP, c[0]) - B.lipAt(B.LO, c[0])), l = Math.min(gap * 0.56, (0.05 + 0.055 * (1 - Math.abs(u) ** 1.6)) * L * (0.7 + q() * 0.6)), z = B.face(x, c[1], 0)[2] + dz;
      B.tooth(g, [x, c[1] + sg * 0.004, z], [x * (0.94 - q() * 0.06) + (q() - 0.5) * 0.014, c[1] + sg * l, z + 0.012], 0.0064 + q() * 0.0032, q() < 0.7 ? MAT.porcelain : MAT.furLight, (q() - 0.5) * 0.012);
    }
  };
  const face = hg => {
    const g = Tailor.make(), K = MAT.rubber; teeth(g, B.UP, false, hg ? 31 : 17);
    const W = MAT.plastic, E = (x, y, r) => { const c = B.face(x, y, 0), n = B.nrm('head', c); n[0] *= 0.55; n[1] *= 0.4; V3.normalize(n, n); return [c, n, r]; };
    const [c, n, r] = E(0.096, 0.362, 0.058); B.eye(g, c, n, r, 0.046, W, MAT.screen);
    if (!hg) {
      // five stiff lashes; and on the burnt side the other eye, sunk in and half shut under what is left of the lid
      for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.42 + 0.06, x = c[0] + Math.sin(a) * 0.058, y = c[1] + Math.cos(a) * 0.058, L = 0.052 - Math.abs(i - 2) * 0.006, z = c[2] - 0.016; g.tube([[x, y, z], [x + Math.sin(a) * L * 0.5, y + Math.cos(a) * L * 0.55, z - 0.02], [x + Math.sin(a) * L * 1.15, y + Math.cos(a) * L, z - 0.022]], t => 0.0052 * (1.05 - t), K, false, 5); }
      const [d, m] = E(-0.1, 0.35, 0.058); d[2] -= 0.012; B.eye(g, d, m, 0.055, 0.032, MAT.charSkin, MAT.screen);
      g.sheet({ nu: 14, nv: 5, thick: 0.01, at: (u, v, o) => { const a = Math.PI * (0.02 + 0.96 * u), t = 1 - v * 0.72; o[0] = d[0] + Math.cos(a) * 0.062 * (0.35 + 0.65 * t) * 1.02; o[1] = d[1] + 0.004 + Math.sin(a) * 0.058 * t; o[2] = d[2] - 0.006 - 0.046 * Math.sqrt(Math.max(0, 1 - t * t * 0.96)) + 0.004 * Math.sin(u * 23); return o; }, mat: () => MAT.charSkin });
      for (let i = 0; i < 3; i++) { const a = (i - 1) * 0.5 - 0.1, x = d[0] + Math.sin(a) * 0.055, y = d[1] + Math.cos(a) * 0.05, z = d[2] - 0.03; g.tube([[x, y, z], [x + Math.sin(a) * 0.02, y + 0.018, z - 0.016], [x + Math.sin(a) * 0.045, y + 0.04, z - 0.018]], t => 0.005 * (1.05 - t), K, false, 5); }
    } else {
      // his other eye: a button, two holes' worth of white thread crossed over it
      const [d, m] = E(-0.096, 0.362, 0.058); B.eye(g, d, m, 0.058, 0.03, W, MAT.screen);
      for (const s of [-1, 1]) g.tube([-1, -0.4, 0.4, 1].map((t, i) => [d[0] + t * 0.026 - m[0] * 0, d[1] + s * t * 0.026, d[2] + m[2] * (0.04 + (i % 3 ? 0.006 : -0.004))]), 0.0052, MAT.clothCream, false, 5);
      // the split in his brow, sewn shut
      for (let i = 0; i < 5; i++) { const t = (i - 2) / 2, x = 0.24 + t * 0.045, y = 0.53 + t * 0.03; B.stitch(g, B.face(x - 0.02, y + 0.034, 0.004), B.face(x + 0.018, y - 0.03, 0.004), 0.0042, MAT.cable); }
    }
    return g.mesh();
  };
  SCULPTS.lv_face = () => face(false); SCULPTS.hg_face = () => face(true);
  const jaw = hg => { const g = Tailor.make(); teeth(g, B.LO, true, hg ? 47 : 23); return g.mesh(); };
  const lipU = hg => { const g = Tailor.make(); lips(g, B.UP, hg, false); for (const s of [-1, 1]) { const c = B.face(s * 0.246, 0.326, 0.002); g.sheet({ nu: 12, nv: 8, wrap: true, solid: true, flip: true, at: (u, v, o) => { const a = u * Math.PI * 2, b = v * Math.PI; o[0] = c[0] + Math.sin(b) * Math.cos(a) * 0.0265; o[1] = c[1] + Math.sin(b) * Math.sin(a) * 0.0265; o[2] = c[2] + Math.cos(b) * 0.0265; return o; }, mat: () => (!hg && s < 0 ? MAT.lipChar : -1) }); } return g.mesh(); }, lipL = hg => { const g = Tailor.make(); lips(g, B.LO, hg, true); return g.mesh(); };
  SCULPTS.lv_lipu = () => lipU(false); SCULPTS.hg_lipu = () => lipU(true); SCULPTS.lv_lipl = () => lipL(false); SCULPTS.hg_lipl = () => lipL(true);
  SCULPTS.lv_jaw = () => jaw(false); SCULPTS.hg_jaw = () => jaw(true);

  // ---------- the body ----------
  const body = hg => {
    const F = -1, n = B.bodyCore(); for (const o of n) o.n = [0.008, 24];
    if (!hg) {
      n.push({ t: 'sph', c: [-0.335, 2.7, 0], r: 0.1, m: F, k: 0.04 }, { t: 'sph', c: [-0.215, 2.52, 0], r: 0.13, m: F, k: 0.07 });
    } else {
      // what is left of his arm: nearly down to where the elbow was
      n.push({ t: 'cap', a: [0.34, 2.72, 0], b: [0.5, 2.2, -0.01], r: 0.086, r2: 0.082, m: F, k: 0.06, n: [0.008, 24] }, { t: 'sph', c: [0.525, 2.125, -0.012], r: 0.066, op: 's', k: 0.01, sm: MAT.clothWine });
      n.push({ t: 'ell', c: [-0.13, 2.2, -0.225], r: [0.13, 0.14, 0.08], op: 's', k: 0.02, sm: MAT.clothWine, n: [0.02, 30] }, { t: 'ell', c: [0.13, 2.24, -0.205], r: [0.085, 0.018, 0.04], rot: [0, 0, -0.35], op: 's', k: 0.008, sm: MAT.clothWine });
      // and where he has worn through: shins, a thigh
      for (const [x, y, z, r] of [[0.19, 1.16, -0.09, 0.05], [-0.2, 0.6, -0.08, 0.06], [-0.16, 1.62, -0.11, 0.05], [0.2, 0.72, 0.08, 0.05]]) n.push({ t: 'ell', c: [x, y, z], r: [r * 0.8, r * 1.5, r], op: 'c', on: F, m: MAT.clothWine, n: [0.03, 40] });
    }
    return B.done(SDF.mesh(n, hg ? [-0.46, 0.0, -0.3] : [-0.5, 0.0, -0.3], hg ? [0.64, 3.0, 0.3] : [0.46, 3.0, 0.3], 140), hg ? null : B.charB, [-0.24, 2.58, -0.12, 0.62], true);
  };
  SCULPTS.lv_body = () => body(false); SCULPTS.hg_body = () => body(true);
  // everything on them that is not fur, in its own colours: the feet, the strips, the patches, what is round the neck
  const feet = () => { const Y = MAT.paint, n = []; for (const s of [-1, 1]) { n.push({ t: 'ell', c: [s * 0.19, 0.075, -0.05], r: [0.088, 0.072, 0.14], m: Y }); for (let i = 0; i < 3; i++) { const x = s * 0.19 + (i - 1) * 0.055; n.push({ t: 'cap', a: [x, 0.062, -0.08], b: [x * 1.0 + (i - 1) * 0.006, 0.045, -0.31 - (i === 1 ? 0.02 : 0)], r: 0.046, r2: 0.041, m: Y, k: 0.022 }); } n.push({ t: 'cap', a: [s * 0.13, 0.055, -0.06], b: [s * 0.075, 0.045, -0.15], r: 0.038, r2: 0.034, m: Y, k: 0.03 }); } return n; };
  const trim = hg => {
    const g = Tailor.make(), K = MAT.cable, f = SDF.mesh(feet(), [-0.34, -0.02, -0.4], [0.34, 0.17, 0.12], 92); if (f) g.add(f);
    // black thread in the valleys between the toes, with a stitch across it here and there
    const fs = feet(); SDF.prepare(fs); const top = (x, z) => { let y = 0.3; for (let i = 0; i < 20; i++) { const e = SDF.eval(fs, x, y, z); y -= e; if (e < 0.0006) break; } return y; };
    for (const s of [-1, 1]) for (const j of [-0.5, 0.5]) { const x = s * 0.19 + j * 0.056; g.tube([0, 1, 2, 3, 4, 5].map(i => { const z = -0.08 - i * 0.05; return [x + j * i * 0.0012, top(x, z) + 0.001, z]; }), 0.0055, K, false, 5); for (let i = 0; i < 4; i++) { const z = -0.1 - i * 0.055; g.tube([[x - 0.014, top(x - 0.014, z) + 0.002, z - 0.004], [x, top(x, z) + 0.008, z], [x + 0.014, top(x + 0.014, z) + 0.002, z + 0.004]], 0.0042, K, false, 4); } }
    B.BANDS[hg ? 'hg' : 'lv'].forEach((b, i) => { const s = b.k; B.band(g, 'body', [s * (s ? 0.19 : 0), 0.01], b.y, b.w, (hg ? 0.024 : 0.032) + i % 2 * 0.008, hg ? MAT.clothCream : MAT.strapTan, i * 1.7 + 1); });
    const on = (x, y, o) => B.on('body', [x, y, -0.6], [0, 0, 1], o), patch = (nu, nv, at, m) => g.sheet({ nu, nv, thick: 0.012, flip: true, at: (u, v, o) => { const q = at(u, v), p = on(q[0], q[1], 0.026 + 0.003 * Math.sin(u * 9 + v * 7)); o[0] = p[0]; o[1] = p[1]; o[2] = p[2]; return o; }, mat: () => m });
    if (!hg) {
      // the rags of the sleeve that burnt off her, round the stump
      for (let i = 0; i < 46; i++) { const a = i * 0.1366 + (i % 3) * 0.1, c = Math.cos(a), s = Math.sin(a), q = 0.008 + (i * 7 % 5) * 0.008; g.tube([[-0.345, 2.71 + c * 0.1, s * 0.1], [-0.385 - q * 0.3, 2.715 + c * (0.118 + q * 0.2), s * (0.118 + q * 0.2)], [-0.385 - q, 2.69 + c * (0.115 + q * 0.9) - q * 0.5, s * (0.115 + q * 0.9)]], t => 0.0075 * (1.1 - t), MAT.hairDark, false, 4); }
      // her heart, felt, sewn on crooked
      const H = t => { const a = t * Math.PI * 2; return [0.0052 * 16 * Math.sin(a) ** 3, 0.0052 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))]; }, hx = 0.075, hy = 2.52, T = (q, k) => { const c = Math.cos(0.12), s = Math.sin(0.12); return [hx + (q[0] * c - q[1] * s) * k, hy + (q[0] * s + q[1] * c) * k]; };
      patch(36, 5, (u, v) => T(H(u), Math.max(0.02, v)), MAT.lining);
      for (let i = 0; i < 14; i++) { const t = (i + 0.5) / 14, a = T(H(t), 0.86), b = T(H(t), 1.16); B.stitch(g, on(a[0], a[1], 0.03), on(b[0], b[1], 0.022), 0.0042, MAT.clothCream); }
      // the bow
      const z = on(0, 2.79, 0.03)[2], bow = s => g.sheet({ nu: 10, nv: 8, thick: 0.007, at: (u, v, o) => { const r = Math.sin(u * 3.14) ** 0.6, a = (v - 0.5) * 2; o[0] = s * (0.01 + u * 0.115); o[1] = 2.79 + a * (0.018 + 0.034 * u) + u * 0.012; o[2] = z - 0.02 - 0.024 * r * (1 - a * a) + 0.006 * Math.sin(v * 9); return o; }, flip: s > 0, mat: () => MAT.handTeal });
      bow(-1); bow(1); g.add(SDF.mesh([{ t: 'ell', c: [0, 2.791, z - 0.026], r: [0.023, 0.026, 0.02], m: MAT.handTeal }], [-0.04, 2.745, z - 0.06], [0.04, 2.835, z + 0.01], 14) || { vertices: [], indices: [] });
      for (const s of [-1, 1]) g.sheet({ nu: 4, nv: 9, thick: 0.006, flip: true, at: (u, v, o) => { const p = on(s * (0.012 + v * 0.05) + (u - 0.5) * 0.034, 2.78 - v * (s > 0 ? 0.17 : 0.14), 0.03 + 0.006 * Math.sin(v * 8 + s)); o[0] = p[0]; o[1] = p[1]; o[2] = p[2]; return o; }, mat: () => MAT.handTeal });
    } else {
      // his square of felt, and the stitches round it
      const Q = (u, v, k) => { const x = (u - 0.5) * 0.15 * k, y = (v - 0.5) * 0.14 * k, c = Math.cos(0.17), s = Math.sin(0.17); return [-0.085 + x * c - y * s, 2.585 + x * s + y * c]; };
      patch(7, 7, (u, v) => Q(u, 1 - v, 1), MAT.furLight);
      for (let i = 0; i < 16; i++) { const e = i % 4, t = (Math.floor(i / 4) + 0.5) / 4, u = e === 0 ? t : e === 1 ? 1 : e === 2 ? t : 0, v = e === 0 ? 0 : e === 1 ? t : e === 2 ? 1 : t, a = Q(u, v, 0.84), b = Q(u, v, 1.2); B.stitch(g, on(a[0], a[1], 0.03), on(b[0], b[1], 0.022), 0.0042, K); }
      // the stuffing in his belly, soaked, tied in with cord
      const W = MAT.handRose, st = [{ t: 'ell', c: [-0.12, 2.19, -0.19], r: [0.125, 0.13, 0.08], m: W, n: [0.01, 18] }, { t: 'ell', c: [-0.215, 2.2, -0.215], r: [0.062, 0.07, 0.06], m: W, k: 0.008, n: [0.012, 18] }, { t: 'ell', c: [-0.1, 2.235, -0.25], r: [0.078, 0.085, 0.066], m: W, k: 0.008, n: [0.012, 18] }, { t: 'ell', c: [-0.02, 2.19, -0.225], r: [0.055, 0.08, 0.055], m: W, k: 0.008, n: [0.012, 18] }, { t: 'ell', c: [-0.135, 2.1, -0.245], r: [0.082, 0.07, 0.062], m: W, k: 0.008, n: [0.012, 18] }];
      for (const [x, y, r] of [[-0.1, 2.27, 0.05], [-0.22, 2.17, 0.04], [-0.15, 2.07, 0.04], [0, 2.16, 0.035]]) st.push({ t: 'sph', c: [x, y, -0.3], r, op: 'c', m: MAT.clothCream, n: [0.05, 30] });
      for (const [x, y, r, q] of [[-0.245, 2.245, 0.034, 0], [-0.065, 2.2, 0.034, 1], [-0.18, 2.12, 0.036, 0], [-0.13, 2.3, 0.03, 1], [-0.085, 2.08, 0.034, 1], [-0.16, 2.21, 0.03, 0], [-0.005, 2.24, 0.03, 0]]) st.push({ t: 'sph', c: [x, y, -0.29], r, op: 'c', m: q ? MAT.lining : MAT.clothWine, n: [0.045, 36] });
      st.push({ t: 'sph', c: [0.505, 2.19, -0.01], r: 0.062, m: W, n: [0.016, 30] }, { t: 'sph', c: [0.53, 2.16, -0.03], r: 0.035, op: 'c', m: MAT.lining, n: [0.03, 30] });
      const sm = SDF.mesh(st, [-0.3, 2.0, -0.35], [0.62, 2.36, 0.08], 100); if (sm) g.add(sm); const sp = st.filter(o => !o.op).slice(0, 5); SDF.prepare(sp);
      const bl = (x, y) => { let z = -0.5; for (let i = 0; i < 20; i++) { const e = SDF.eval(sp, x, y, z); z += e; if (e < 0.001 || z > -0.1) break; } const c = on(x, y, 0.014)[2]; return [x, y, Math.min(z, c) - 0.004]; };
      for (const L of [[-0.28, 2.31, 0.02, 2.1], [0.02, 2.31, -0.27, 2.06], [-0.11, 2.36, -0.135, 2.0]]) g.tube(Array.from({ length: 11 }, (_, i) => bl(lerp(L[0], L[2], i / 10), lerp(L[1], L[3], i / 10))), 0.0065, MAT.furTan, false, 5);
      g.tube([bl(-0.135, 2.02), [-0.13, 1.98, -0.29], [-0.15, 1.91, -0.28], [-0.14, 1.84, -0.265]], 0.0055, MAT.furTan, false, 5);
      for (let i = 0; i < 4; i++) { const x = 0.065 + i * 0.037, y = 2.262 - i * 0.0135; B.stitch(g, on(x - 0.006, y + 0.034, 0.02), on(x + 0.006, y - 0.034, 0.02), 0.0042, MAT.furTan); }
      // a strip over one shoulder, down across his chest to the others
      patch(16, 3, (u, v) => { const w = (v - 0.5) * 0.052 + 0.004 * Math.sin(u * 17); return [lerp(-0.13, 0.19, u) + w * 0.6, lerp(2.84, 2.5, u) + w * 0.8]; }, MAT.clothCream);
      // loose threads at the end of his arm
      for (let i = 0; i < 5; i++) { const a = i * 1.26; g.tube([[0.505 + Math.cos(a) * 0.06, 2.17, Math.sin(a) * 0.06], [0.53 + Math.cos(a) * 0.075, 2.11, Math.sin(a) * 0.075], [0.525 + Math.cos(a) * 0.06, 2.02 - (i % 3) * 0.03, Math.sin(a) * 0.07]], 0.0032, MAT.lining, false, 4); }
      // his scarf: twice round, one end down his front
      const Y = MAT.toyYellow; for (const [y, R, t, sd] of [[2.845, 0.112, 0.1, 0], [2.79, 0.135, -0.12, 2]]) g.sheet({ nu: 34, nv: 9, wrap: true, solid: true, flip: true, at: (u, v, o) => { const a = u * Math.PI * 2, b = v * Math.PI * 2, r = 0.034 * (1 + 0.16 * Math.sin(a * 7 + 3 * Math.sin(b + sd))); const k = R + Math.cos(b) * r * 0.8; o[0] = Math.sin(a) * k * 1.12; o[2] = Math.cos(a) * k; o[1] = y + t * Math.cos(a) * 0.35 + Math.sin(b) * r * 1.15; return o; }, mat: () => Y });
      g.sheet({ nu: 6, nv: 14, thick: 0.014, flip: true, at: (u, v, o) => { const w = 0.055 + 0.02 * v, x = 0.075 + 0.03 * v + (u - 0.5) * w * 2, p = on(x, 2.8 - v * 0.36, 0.045 + 0.008 * Math.sin(u * 14) + 0.01 * Math.sin(v * 6)); o[0] = p[0]; o[1] = p[1]; o[2] = p[2]; return o; }, mat: (u, v) => (Math.abs(v - 0.8) < 0.05 ? MAT.toyRed : Y) });
      for (let i = 0; i < 8; i++) { const x = 0.045 + i * 0.0185, a = on(x, 2.445, 0.05), b = on(x + 0.004 * Math.sin(i * 2), 2.395 - (i % 2) * 0.014, 0.05); g.tube([a, b], 0.006, Y, false, 4); }
    }
    return B.done(g.mesh(), null, null, true);
  };
  SCULPTS.lv_trim = () => trim(false); SCULPTS.hg_trim = () => trim(true);

  // ---------- the arm and the mitt ----------
  const AR = [[0, 0.096], [-0.5, 0.088], [-0.84, 0.088], [-1.2, 0.102], [-1.5, 0.126], [-1.68, 0.092]];
  SCULPTS.lv_arm = () => { const n = []; for (let i = 1; i < AR.length; i++) n.push({ t: 'cap', a: [0, AR[i - 1][0], AR[i - 1][0] * 0.02], b: [0, AR[i][0], AR[i][0] * 0.02], r: AR[i - 1][1], r2: AR[i][1], m: -1, k: i > 1 ? 0.03 : 0, n: [0.008, 24] }); return SDF.mesh(n, [-0.18, -1.84, -0.22], [0.18, 0.13, 0.17], 88); };
  // his arm's bandages
  const ABANDS = [[-0.52, 0.05], [-0.6, 0.045], [-1.08, 0.055]], armR = y => { let i = 1; while (i < AR.length - 1 && y < AR[i][0]) i++; return lerp(AR[i - 1][1], AR[i][1], clamp((AR[i - 1][0] - y) / (AR[i - 1][0] - AR[i][0]), 0, 1)); };
  SCULPTS.hg_armt = () => { const g = Tailor.make(); ABANDS.forEach(([y, w], j) => g.sheet({ nu: 26, nv: 5, wrap: true, thick: 0.01, at: (u, v, o) => { const a = u * Math.PI * 2, yy = y + (v - 0.5) * w + 0.016 * Math.sin(a + j * 2), r = armR(yy) + 0.02 + 0.005 * Math.sin(v * 12 + a * 2); o[0] = Math.sin(a) * r; o[1] = yy; o[2] = yy * 0.02 + Math.cos(a) * r; return o; }, mat: () => MAT.clothCream })); return g.mesh(); };
  SKINS.hg_armt = (x, y, z, w) => SKINS.lv_arm_l(x, y, z, w);
  BigSculpt.armK = (p, hg) => { let q = 0.62 + 0.85 * S(-0.95, -1.5, p[1]); if (hg) for (const [y, w] of ABANDS) { const Y = y + 0.016 * Math.sin(Math.atan2(p[0], p[2]) + ABANDS.findIndex(b => b[0] === y) * 2), t = p[1] - (Y + w / 2); if (t < 0 && p[1] > Y - w / 2) return 0; if (t >= 0 && t < 0.12) q = Math.min(q, 0.1 + 0.7 * t / 0.12); } return q; };
  SCULPTS.lv_hand = () => {
    const N = B.hand(), g = Tailor.make(), m = SDF.mesh(N, [-0.16, -2.2, -0.28], [0.12, -1.6, 0.12], 74); if (!m) return m; g.add(m); SDF.prepare(N);
    const at = (s, y, z, o) => { let x = s * 0.2; for (let i = 0; i < 20; i++) { const e = SDF.eval(N, x, y, z); x -= s * e; if (e < 0.0006) break; } return [x + s * o, y, z]; };
    for (const s of [-1, 1]) for (const z of [-0.075, -0.009]) { g.tube([0, 1, 2, 3, 4, 5, 6].map(i => at(s, -1.8 - i * 0.043, z, 0)), 0.0042, MAT.cable, false, 5); for (let i = 0; i < 4; i++) { const y = -1.82 - i * 0.055; g.tube([at(s, y + 0.003, z - 0.012, 0.001), at(s, y, z, 0.005), at(s, y - 0.003, z + 0.012, 0.001)], 0.0034, MAT.cable, false, 4); } }
    const q = g.mesh(), V = q.vertices, k = BIG_HAND; for (let i = 0; i < V.length; i += 7) { V[i] *= k; V[i + 1] = -1.66 + (V[i + 1] + 1.66) * k; V[i + 2] = -0.035 + (V[i + 2] + 0.035) * k; } return q;
  };
  SCULPT_ORDER.push('lv_body', 'hg_body', 'lv_trim', 'hg_trim', 'lv_head', 'hg_head', 'lv_face', 'hg_face', 'lv_jaw', 'hg_jaw', 'lv_lipu', 'hg_lipu', 'lv_lipl', 'hg_lipl', 'lv_arm', 'hg_armt', 'lv_hand');
  // (they were drawn the wrong way round: in the sheets it is her right side that is burnt, and his left arm that is gone.
  // So everything but the arms is turned over when it is done)
  for (const k of ['lv', 'hg']) for (const q of ['body', 'trim', 'head', 'face', 'jaw', 'lipu', 'lipl']) { const n = k + '_' + q, f = SCULPTS[n]; SCULPTS[n] = () => { const m = f(); return m && Bones.mirror(m); }; }
  // the head's own two bones: the skull, and the chin that goes with the lower lip
  SKINS.lv_head = SKINS.hg_head = (x, y, z, w) => { const u = B.lipAt(B.UP, x), l = Math.min(u - 0.05, B.lipAt(B.LO, x)), q = S(0, 1, clamp((u - y) / (u - l), 0, 1)) * S(0.1, -0.02, z); w(1, q); w(0, 1 - q); };
}
