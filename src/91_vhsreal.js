// =====================================================================================
// THE PEOPLE ON THE TAPES, FILMED. The faces on the tapes were flat drawings; now each person is modelled in 3D as a
// signed distance field (a skull, the face over it, cheekbones, a brow, a nose with its nostrils, lips, eyelids over
// real round eyeballs, ears, the neck and the shoulders, the hair as its own volume, glasses, a moustache) and lit
// like a studio portrait: a warm key light from the upper left with soft shadows, a cool fill, a rim light from
// behind, ambient light that the folds and corners shut out, skin that glows red where the light falls off, wet
// eyes with an iris and a catchlight, hair with a sheen across it, and the clothes (a jacket with its lapels, the
// shirt and tie, a lab coat, a child's jumper).
//   Each bust is rendered once, in slices between frames (it starts when a tape starts, during the tape's leader),
//   and kept. The mouth has three shapes (shut, half open, open) and the eyes a blink; those are small patches
//   rendered over the face, picked frame by frame as the person talks. Until a bust is ready the old drawing is used.
//   The faces nobody knows yet are still blacked out (TapeFaces).
// Source: [ASSUMED] three-point portrait lighting and the usual proportions of the human head (the eyes halfway
// down, the nose and mouth in the lower third); sphere tracing of signed distance fields; all our own people.
// =====================================================================================
const REAL_RES = 46;                              // pixels per head unit in the stored bust (drawn scaled to the tape)
const REAL_BOX = [-2.25, 2.25, -3.05, 1.5];       // the bust's extent in head units: x from, x to, y from, y to
const REAL_IRIS = { nora: [62, 104, 132], child: [70, 110, 140], child4: [74, 118, 150], host: [78, 112, 84], harlan: [92, 102, 98], child6: [84, 116, 90] };

const RealCast = {
  busts: {}, queue: [], active: null,

  // ---------------------------------------------------------------- the person, as numbers
  cfg(who) {
    const P = PORTRAIT_PEOPLE[who]; if (!P) return null;
    const lin = a => [Math.pow(a[0] / 255, 2.2), Math.pow(a[1] / 255, 2.2), Math.pow(a[2] / 255, 2.2)];
    return {
      who, kid: !!P.child, fem: !!P.female, age: P.age || 0, skin: lin(P.skin), hair: lin(P.hair), style: P.hairStyle || 'side',
      suit: lin(P.suit), tie: P.tie ? lin(P.tie) : null, glasses: !!P.glasses, tache: P.beard === 'moustache', coat: who === 'varga',
      iris: lin(REAL_IRIS[who] || (P.hair[0] > 180 ? [84, 110, 130] : [92, 62, 38])), yaw: 0.3 * (who.length % 2 ? 1 : -1),
      lips: lin(P.female && !P.child ? [170, 70, 78] : [P.skin[0] * 0.82, P.skin[1] * 0.58, P.skin[2] * 0.56])
    };
  },

  // ---------------------------------------------------------------- distance field helpers
  ell(x, y, z, a, b, c) { const k0 = Math.sqrt(x * x / (a * a) + y * y / (b * b) + z * z / (c * c)), k1 = Math.sqrt(x * x / (a * a * a * a) + y * y / (b * b * b * b) + z * z / (c * c * c * c)); return k1 < 1e-6 ? -Math.min(a, b, c) : k0 * (k0 - 1) / k1; },
  sph(x, y, z, r) { return Math.sqrt(x * x + y * y + z * z) - r; },
  cap(x, y, z, ax, ay, az, bx, by, bz, r) { const px = x - ax, py = y - ay, pz = z - az, dx = bx - ax, dy = by - ay, dz = bz - az; const h = Math.max(0, Math.min(1, (px * dx + py * dy + pz * dz) / (dx * dx + dy * dy + dz * dz))); const qx = px - dx * h, qy = py - dy * h, qz = pz - dz * h; return Math.sqrt(qx * qx + qy * qy + qz * qz) - r; },
  smin(a, b, k) { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; },
  smax(a, b, k) { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * k * 0.25; },
  hash(x, y, z) { let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; },
  noise(x, y, z) {
    const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z), fx = x - ix, fy = y - iy, fz = z - iz;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), w = fz * fz * (3 - 2 * fz), H = this.hash.bind(this);
    const l = (a, b, t) => a + (b - a) * t;
    return l(l(l(H(ix, iy, iz), H(ix + 1, iy, iz), u), l(H(ix, iy + 1, iz), H(ix + 1, iy + 1, iz), u), v), l(l(H(ix, iy, iz + 1), H(ix + 1, iy, iz + 1), u), l(H(ix, iy + 1, iz + 1), H(ix + 1, iy + 1, iz + 1), u), v), w);
  },

  // ---------------------------------------------------------------- the field: every part's distance (R.d is the nearest)
  // st.m = how far the mouth is open (0..1), st.b = 1 while blinking. Writes R.skin, R.eye, R.hair, R.frame, R.d
  field(C, st, x0, y0, z0, R) {
    const cy = Math.cos(C.yaw), sy = Math.sin(C.yaw), x = x0 * cy - z0 * sy, y = y0, z = x0 * sy + z0 * cy;
    const K = C.kid, F = C.fem, drop = st.m * 0.085, ax = Math.abs(x);
    // the skull and the face over it
    let d = this.ell(x, y - 0.2, z + 0.05, K ? 0.8 : 0.74, K ? 0.9 : 0.84, K ? 0.9 : 0.86);
    d = this.smin(d, this.ell(x, y + 0.12, z - 0.18, K ? 0.6 : 0.6, K ? 0.72 : 0.78, 0.62), 0.3);
    // the jaw and the chin (they drop as the mouth opens)
    d = this.smin(d, this.ell(x, y + (K ? 0.55 : 0.6) + drop * 0.8, z - 0.15, K ? 0.45 : F ? 0.47 : 0.55, K ? 0.27 : 0.31, 0.5), 0.25);
    d = this.smin(d, this.sph(x, y + (K ? 0.78 : 0.84) + drop, z - (K ? 0.38 : 0.42), K ? 0.14 : F ? 0.15 : 0.17), 0.2);
    // cheekbones, the brow ridge
    d = this.smin(d, this.ell(ax - 0.42, y + 0.02, z - 0.4, 0.22, K ? 0.19 : 0.16, 0.2), 0.15);
    d = this.smin(d, this.ell(x, y - 0.2, z - 0.58, 0.5, K ? 0.07 : F ? 0.085 : 0.105, 0.16), 0.12);
    // the eye sockets
    d = this.smax(d, -this.sph(ax - 0.3, y - 0.05, z - 0.64, K ? 0.15 : 0.16), 0.09);
    // the nose: the bridge, the tip, the wings, the nostrils
    const ns = K ? 0.8 : F ? 0.9 : 1;
    d = this.smin(d, this.cap(x, y, z, 0, 0.13, 0.62, 0, -0.17 * ns, 0.64 + 0.27 * ns, 0.07 * ns), 0.07);
    d = this.smin(d, this.sph(x, y + 0.21 * ns, z - 0.64 - 0.24 * ns, 0.08 * ns), 0.06);
    d = this.smin(d, this.sph(ax - 0.105 * ns, y + 0.27 * ns, z - 0.72 - (ns - 1) * 0.1, 0.063 * ns), 0.05);
    d = this.smax(d, -this.sph(ax - 0.058 * ns, y + 0.32 * ns, z - 0.76 - (ns - 1) * 0.1, 0.03 * ns), 0.015);
    // the lips, and the mouth between them
    const lipF = F && !K ? 1.15 : 1;
    d = this.smin(d, this.ell(x, y + 0.44, z - 0.72, 0.19, 0.05 * lipF, 0.085), 0.03);
    d = this.smin(d, this.ell(x, y + 0.53 + drop, z - 0.7 + drop * 0.2, 0.17, 0.058 * lipF, 0.085), 0.03);
    d = this.smax(d, -this.ell(x, y + 0.485 + drop * 0.5, z - 0.8, st.m > 0 ? 0.15 : 0.165, st.m > 0 ? 0.01 + drop * 0.55 : 0.006, st.m > 0 ? 0.16 : 0.05), 0.012);
    // the ears
    d = this.smin(d, this.ell(ax - (K ? 0.79 : 0.76), y - 0.02, z + 0.05, 0.085, K ? 0.19 : 0.2, 0.14), 0.06);
    // the eyelids: the upper lid over the top of the ball (all of it in a blink), the lower lid under it
    for (const s of [-1, 1]) {
      const ex = x - s * 0.3, ey = y - 0.05, ez = z - 0.5, shell = this.sph(ex, ey, ez, 0.166);
      d = this.smin(d, this.smax(shell, st.b ? -0.03 - ey : 0.026 - ey, 0.01), 0.02);
      d = this.smin(d, this.smax(shell, ey + 0.056, 0.01), 0.02);
    }
    // the neck, the shoulders and the chest
    let b = this.cap(x, y, z, 0, -0.4, -0.26, 0, -1.5, -0.24, K ? 0.29 : F ? 0.3 : 0.35);
    // the trapezius sloping from the neck to the shoulders, the shoulders, the chest
    b = this.smin(b, this.ell(x, y + 1.5, z + 0.22, K ? 0.9 : F ? 1.05 : 1.15, 0.3, 0.42), 0.25);
    b = this.smin(b, this.ell(x, y + 2.1, z + 0.2, K ? 1.2 : F ? 1.42 : 1.58, 0.68, 0.6), 0.3);
    b = this.smin(b, this.ell(x, y + 2.75, z + 0.02, K ? 1.05 : F ? 1.25 : 1.36, 0.95, 0.62), 0.2);
    // the collar standing round the neck
    if (!K || C.tie) b = this.smin(b, this.smax(this.cap(x, y, z, 0, -1.05, -0.18, 0, -1.45, -0.2, K ? 0.33 : 0.39), -(z + 0.08 - (y + 1.45) * 0.25), 0.05), 0.04);
    else b = this.smin(b, this.cap(x, y, z, 0, -1.28, -0.18, 0, -1.42, -0.2, K ? 0.34 : 0.4), 0.05);
    d = this.smin(d, b, 0.1);
    R.skin = d;
    // the eyeballs
    R.eye = Math.min(this.sph(x - 0.3, y - 0.05, z - 0.51, 0.14), this.sph(x + 0.3, y - 0.05, z - 0.51, 0.14));
    // the hair
    R.hair = this.hairField(C, x, y, z);
    // glasses: two rims, the bridge, the arms back to the ears
    R.frame = 9;
    if (C.glasses) {
      let g = 9;
      for (const s of [-1, 1]) { const qx = x - s * 0.3, qy = (y - 0.05) / 0.82, qz = z - 0.76, r = Math.sqrt(qx * qx + qy * qy) - 0.19; g = Math.min(g, Math.sqrt(r * r + qz * qz) - 0.022, this.cap(x, y, z, s * 0.44, 0.08, 0.74, s * 0.79, 0.1, 0.0, 0.014)); }
      R.frame = Math.min(g, this.cap(x, y, z, -0.11, 0.08, 0.78, 0.11, 0.08, 0.78, 0.018));
    }
    R.d = Math.min(R.skin, R.eye, R.hair, R.frame);
    return R.d;
  },
  hairField(C, x, y, z) {
    const st = C.style, ax = Math.abs(x);
    let shell, hl;
    // where the hair grows: high over the forehead, lower at the temples, down the back
    const front = Math.max(0, Math.min(1, (z - 0.05) / 0.6));
    if (st === 'curls') {
      shell = this.ell(x, y - 0.16, z + 0.02, 0.96, 1.0, 0.98) - 0.035 * Math.sin(x * 17 + 3 * Math.sin(y * 9)) * Math.sin(y * 15 + 2 * Math.sin(z * 11)) * Math.sin(z * 16 + 2.5 * Math.sin(x * 10));
      hl = front * 0.5 + (1 - front) * -0.62 - Math.max(0, ax - 0.55) * front * 0.4;
    } else if (st === 'bob') {
      shell = this.ell(x, y - 0.2, z + 0.03, 0.88, 0.96, 0.95);
      hl = front * 0.3 + (1 - front) * -0.5;
      shell = this.smax(shell, -0.56 - y, 0.04);
    } else {
      const tight = st === 'slick' ? 0.97 : 1;
      shell = this.ell(x, y - 0.24, z + 0.06, 0.79 * tight, 0.9 * tight, 0.92 * tight);
      hl = front * (st === 'slick' ? 0.55 : 0.5) + (1 - front) * (C.fem ? -0.35 : -0.15) - Math.max(0, ax - 0.55) * 0.5;
      // a parting on the left, the hair swept over from it
      if (st === 'side') shell -= 0.025 * Math.max(0, Math.min(1, (x + 0.25) * 3)) * front;
    }
    let h = this.smax(shell, hl - y, 0.08);
    if (st === 'bun') h = this.smin(h, this.sph(x, y - 0.8, z + 0.45, 0.3), 0.08);
    if (st === 'pigtails') for (const s of [-1, 1]) h = this.smin(h, this.cap(x, y, z, s * 0.72, 0.05, -0.2, s * 0.9, -0.75, -0.1, 0.15), 0.08);
    // the moustache
    if (C.tache) h = Math.min(h, this.ell(x, y + 0.37, z - 0.79, 0.23, 0.05, 0.06));
    return h;
  },

  // ---------------------------------------------------------------- the colour of a point, lit
  shade(C, st, px, py, pz, R, out) {
    const f = (x, y, z) => this.field(C, st, x, y, z, R);
    // what was hit
    f(px, py, pz);
    const mat = R.eye <= R.skin && R.eye <= R.hair && R.eye <= R.frame ? 'eye' : R.hair <= R.skin && R.hair <= R.frame ? 'hair' : R.frame <= R.skin ? 'frame' : 'skin';
    // the surface normal
    const e = 0.004, n = [
      f(px + e, py - e, pz - e) * 1 + f(px - e, py - e, pz + e) * -1 + f(px - e, py + e, pz - e) * -1 + f(px + e, py + e, pz + e) * 1,
      f(px + e, py - e, pz - e) * -1 + f(px - e, py - e, pz + e) * -1 + f(px - e, py + e, pz - e) * 1 + f(px + e, py + e, pz + e) * 1,
      f(px + e, py - e, pz - e) * -1 + f(px - e, py - e, pz + e) * 1 + f(px - e, py + e, pz - e) * -1 + f(px + e, py + e, pz + e) * 1];
    const nl = Math.hypot(n[0], n[1], n[2]) || 1; n[0] /= nl; n[1] /= nl; n[2] /= nl;
    // model-space point (the field turns the head; the colours follow the same turn)
    const cyw = Math.cos(C.yaw), syw = Math.sin(C.yaw), x = px * cyw - pz * syw, y = py, z = px * syw + pz * cyw;
    // the albedo
    let a, spec = 0.18, gloss = 28, wrap = 0.2, sss = 0;
    if (mat === 'eye') {
      const s = x > 0 ? 1 : -1, ex = x - s * 0.3, ey = y - 0.05, ez = z - 0.51, el = Math.hypot(ex, ey, ez) || 1;
      const gx = -Math.sin(C.yaw) - s * 0.03, gz = Math.cos(C.yaw), dot = (ex * gx + ey * 0.03 + ez * gz) / el / Math.hypot(gx, 0.03, gz), ang = Math.acos(Math.max(-1, Math.min(1, dot)));
      if (ang < 0.18) a = [0.01, 0.01, 0.012];
      else if (ang < 0.5) { const k = (ang - 0.18) / 0.32, streak = 0.75 + 0.5 * this.noise(Math.atan2(ey, ex) * 9, ang * 30, s * 5); a = [C.iris[0] * streak * (1.2 - k * 0.5), C.iris[1] * streak * (1.2 - k * 0.5), C.iris[2] * streak * (1.2 - k * 0.5)]; if (ang > 0.46) { a[0] *= 0.45; a[1] *= 0.45; a[2] *= 0.45; } }
      else { const v = 0.5 - Math.max(0, ang - 0.7) * 0.2; a = [v, v * 0.95, v * 0.9]; if (this.noise(x * 60, y * 60, z * 60) > 0.78) { a[0] *= 1.05; a[1] *= 0.8; a[2] *= 0.8; } }
      spec = 1.2; gloss = 180; wrap = 0.1;
    } else if (mat === 'hair') {
      const strand = 0.78 + 0.44 * this.noise(x * 7, y * 38 + Math.sin(x * 5) * 3, z * 7) * (0.6 + 0.4 * this.noise(x * 40, y * 90, z * 40));
      a = [C.hair[0] * strand, C.hair[1] * strand, C.hair[2] * strand]; spec = 0.5; gloss = 14; wrap = 0.2;
    } else if (mat === 'frame') { a = [0.025, 0.02, 0.018]; spec = 0.9; gloss = 90; wrap = 0; }
    else if (y < -1.08 - Math.max(0, 0.1 - z) * 0.6 - Math.abs(x) * 0.15) {
      // the clothes: the jacket (or coat, or a child's jumper), the shirt in its V, the tie
      const v = C.kid && !C.tie ? -1 : (-1.2 - y) * (C.kid ? 0.3 : 0.36), ax = Math.abs(x);
      a = C.suit.slice(); spec = 0.06; gloss = 8; wrap = 0.3;
      const weave = 0.92 + 0.16 * this.noise(x * 60, y * 60, z * 60); a = [a[0] * weave, a[1] * weave, a[2] * weave];
      if (C.kid && !C.tie && y > -1.5) { a[0] *= 0.7; a[1] *= 0.7; a[2] *= 0.7; }
      if (z > 0 && ax < v + 0.06) {
        if (C.tie && ax < 0.075 + (-1.3 - y) * 0.035 && y < -1.22) { a = C.tie.slice(); spec = 0.25; gloss = 20; if (y > -1.34) { a[0] *= 0.7; a[1] *= 0.7; a[2] *= 0.7; } }
        else if (ax < v) a = C.coat ? [0.05, 0.05, 0.06] : C.kid ? [C.suit[0] * 0.6, C.suit[1] * 0.6, C.suit[2] * 0.6] : [0.78, 0.76, 0.72];
        else { a[0] *= 0.55; a[1] *= 0.55; a[2] *= 0.55; }
      } else if (!C.kid && z > 0 && ax < v + 0.3 && ax > v + 0.22) { a[0] *= 0.7; a[1] *= 0.7; a[2] *= 0.7; }
      if (C.coat && z > 0 && x < -0.55 && x > -0.95 && y < -1.95 && y > -2.4) { a = y > -2.15 ? [0.6, 0.04, 0.03] : [0.03, 0.06, 0.4]; }
      if (!C.kid && C.who !== 'nora' && z > 0 && x > 0.55 && x < 1.0 && y < -1.9 && y > -2.2) a = y > -1.97 ? [0.55, 0.03, 0.03] : [0.62, 0.6, 0.55];
    } else {
      // skin: its tone, a little mottling, warmer on the cheeks, nose and ears, the lips, the brows
      const mot = 0.94 + 0.1 * this.noise(x * 18, y * 18, z * 18) + 0.04 * this.noise(x * 80, y * 80, z * 80);
      a = [C.skin[0] * mot * 1.02, C.skin[1] * mot * 0.9, C.skin[2] * mot * 0.82];
      const flush = Math.max(0, 1 - Math.hypot(Math.abs(x) - 0.42, y + 0.15) / 0.28) * (C.kid ? 0.5 : 0.28) + Math.max(0, 1 - Math.hypot(x, y + 0.2, z - 0.85) / 0.15) * 0.3;
      a[0] *= 1 + flush * 0.25; a[1] *= 1 - flush * 0.12; a[2] *= 1 - flush * 0.1;
      const lipF = C.fem && !C.kid ? 1.15 : 1, dl = Math.min(this.ell(x, y + 0.44, z - 0.72, 0.19, 0.05 * lipF, 0.085), this.ell(x, y + 0.53 + st.m * 0.085, z - 0.7 + st.m * 0.017, 0.17, 0.058 * lipF, 0.085)), lip = z > 0.55 ? Math.max(0, Math.min(1, (0.02 - dl) / 0.02)) : 0;
      if (lip > 0) { a = [a[0] + (C.lips[0] - a[0]) * lip, a[1] + (C.lips[1] - a[1]) * lip, a[2] + (C.lips[2] - a[2]) * lip]; spec = 0.35; gloss = 40; }
      // inside the open mouth: the dark, the top teeth
      if (st.m > 0 && Math.abs(x) < 0.16 && z > 0.6 && z < 0.79 && y < -0.44 && y > -0.52 - st.m * 0.09) { a = y > -0.475 ? [0.62, 0.58, 0.5] : [0.06, 0.012, 0.012]; spec = 0.1; }
      const bx = Math.abs(x), browY = 0.235 - (bx - 0.3) * (bx - 0.3) * 0.9;
      if (bx > 0.1 && bx < 0.5 && z > 0.45 && Math.abs(y - browY) < (C.fem ? 0.028 : 0.04) && !st.b) { const h = 0.5 + 0.4 * this.noise(x * 90, y * 90, 1); a = [a[0] * (1 - h) + C.hair[0] * h * 0.8, a[1] * (1 - h) + C.hair[1] * h * 0.8, a[2] * (1 - h) + C.hair[2] * h * 0.8]; }
      // the lash line along each upper lid (and a fainter one under the eye), the lid's crease
      { const ex = Math.abs(x) - 0.3, ey = y - 0.05; if (Math.abs(ex) < 0.17 && z > 0.5) { const top = st.b ? -0.025 : 0.027, lash = Math.max(0, 1 - Math.abs(ey - top + ex * ex * 0.9) / (C.fem && !C.kid ? 0.014 : 0.009)), low = Math.max(0, 1 - Math.abs(ey + 0.055 - ex * ex * 0.6) / 0.01) * 0.35, crease = st.b ? 0 : Math.max(0, 1 - Math.abs(ey - 0.095 + ex * ex * 1.2) / 0.012) * 0.25, k = Math.min(1, lash * 0.9 + low + crease); a = [a[0] * (1 - k) + 0.02 * k, a[1] * (1 - k) + 0.015 * k, a[2] * (1 - k) + 0.012 * k]; } }
      // the years: creases at the eyes and from the nose to the mouth
      if (C.age > 0.5) { const cr = Math.max(0, 1 - Math.abs(Math.hypot(Math.abs(x) - 0.02, y + 0.22) - 0.3) / 0.016) * (z > 0.5 && y < -0.2 && y > -0.56 && Math.abs(x) > 0.16 ? 1 : 0); a[0] *= 1 - cr * 0.25; a[1] *= 1 - cr * 0.3; a[2] *= 1 - cr * 0.3; }
      if (!C.fem && !C.kid) { const stub = y < -0.35 && y > -1.0 && Math.abs(x) < 0.55 ? 0.08 * this.noise(x * 120, y * 120, z * 120) : 0; a[0] *= 1 - stub - 0.03; a[1] *= 1 - stub - 0.02; a[2] *= 1 - stub; }
      sss = C.kid ? 1 : 0.8;
      if (y > -0.1 && y < 0.5 && Math.abs(Math.abs(x) - 0.2) < 0.25 && z > 0.6) { spec = 0.3; gloss = 30; }
    }
    // the light: a warm key from the upper left, a cool fill from the right, a rim from behind, the room
    const V = [0, 0, 1], lights = [[-0.6, 0.5, 0.62, 1.0, 0.93, 0.84, 1.45, 1], [0.75, 0.0, 0.5, 0.62, 0.72, 0.9, 0.2, 0], [0.55, 0.5, -0.65, 0.9, 0.92, 1.0, 0.7, 0]];
    let r = 0, g = 0, bl = 0;
    // ambient occlusion: how shut in this point is
    let ao = 0; for (let k = 1; k <= 4; k++) { const h = 0.03 * k * k; ao += (h - f(px + n[0] * h, py + n[1] * h, pz + n[2] * h)) / (k * k); }
    ao = Math.max(0.15, 1 - ao * 3.2);
    for (const L of lights) {
      const ll = Math.hypot(L[0], L[1], L[2]), lx = L[0] / ll, ly = L[1] / ll, lz = L[2] / ll;
      const nd = n[0] * lx + n[1] * ly + n[2] * lz;
      let dif = Math.max(0, (nd + wrap) / (1 + wrap));
      // soft shadows from the key light
      if (L[7] && dif > 0) { let sh = 1, t = 0.03; for (let i = 0; i < 18 && t < 2.5; i++) { const h = f(px + lx * t, py + ly * t, pz + lz * t); if (h < 0.001) { sh = 0; break; } sh = Math.min(sh, 7 * h / t); t += Math.max(0.02, h); } dif *= 0.15 + 0.85 * Math.max(0, sh); }
      // skin: the light bleeds red into the shadow side
      const bleed = sss * Math.max(0, 1 - Math.abs(nd + 0.1) * 3) * 0.22;
      const hx = lx + V[0], hy = ly + V[1], hz = lz + V[2], hl = Math.hypot(hx, hy, hz), nh = Math.max(0, (n[0] * hx + n[1] * hy + n[2] * hz) / hl);
      const fres = 0.04 + 0.96 * Math.pow(1 - Math.max(0, n[2]), 5);
      const sp = spec * Math.pow(nh, gloss) * (0.4 + fres) * (nd > 0 ? 1 : 0);
      r += L[3] * L[6] * (a[0] * dif + a[0] * bleed * 1.6 + sp); g += L[4] * L[6] * (a[1] * dif + a[1] * bleed * 0.5 + sp); bl += L[5] * L[6] * (a[2] * dif + a[2] * bleed * 0.35 + sp);
    }
    const amb = 0.12 * ao; r += a[0] * amb * 0.95; g += a[1] * amb; bl += a[2] * amb * 1.1;
    r *= 0.55 + 0.45 * ao; g *= 0.55 + 0.45 * ao; bl *= 0.55 + 0.45 * ao;
    // the hair's sheen, a band across it
    if (mat === 'hair') { const band = Math.max(0, 1 - Math.abs(n[1] - 0.45) * 4) * 0.12 * (0.5 + this.noise(x * 30, y * 30, z * 30)); r += band; g += band * 0.95; bl += band * 0.9; }
    const tone = v => { v *= 0.92; if (v > 0.78) v = 0.78 + 0.22 * (1 - Math.exp(-(v - 0.78) / 0.22)); return 255 * Math.pow(Math.max(0, v), 1 / 2.2); };
    out[0] = tone(r); out[1] = tone(g); out[2] = tone(bl);
  },

  // ---------------------------------------------------------------- rendering in slices
  // a job renders a rectangle of the bust (in pixels of the stored image) for a mouth/blink state, row by row
  job(C, st, px0, py0, pw, ph, key) {
    const W = Math.round((REAL_BOX[1] - REAL_BOX[0]) * REAL_RES), H = Math.round((REAL_BOX[3] - REAL_BOX[2]) * REAL_RES);
    px0 = Math.max(0, px0); py0 = Math.max(0, py0); pw = Math.min(W - px0, pw); ph = Math.min(H - py0, ph);
    return { C, st, px0, py0, pw, ph, key, row: 0, data: new Uint8ClampedArray(pw * ph * 4), R: { skin: 0, eye: 0, hair: 0, frame: 0, d: 0 }, out: [0, 0, 0] };
  },
  // pixel rows to head units
  ux(px) { return REAL_BOX[0] + (px + 0.5) / REAL_RES; },
  uy(py) { return REAL_BOX[3] - (py + 0.5) / REAL_RES; },
  step(J) {
    const y = this.uy(J.py0 + J.row), R = J.R, C = J.C, st = J.st;
    for (let i = 0; i < J.pw; i++) {
      const x = this.ux(J.px0 + i), o = (J.row * J.pw + i) * 4;
      // the rays come straight at the camera (a long lens); they start in front of the nose
      let z = 1.4, hit = false, cover = 0;
      if (Math.abs(x) > 1.75 && y > -1.0) { J.data[o + 3] = 0; continue; }
      for (let k = 0; k < 64; k++) { const d = this.field(C, st, x, y, z, R); if (d < 0.0015) { hit = true; break; } z -= Math.max(0.003, d * 0.9); if (z < -1.6) break; }
      if (!hit) { J.data[o + 3] = 0; continue; }
      this.shade(C, st, x, y, z, R, J.out);
      cover = 255;
      J.data[o] = J.out[0]; J.data[o + 1] = J.out[1]; J.data[o + 2] = J.out[2]; J.data[o + 3] = cover;
    }
    J.row++;
    return J.row >= J.ph;
  },
  // the bust of someone: the whole picture, then the mouth's two open shapes and the blink as patches
  want(who) {
    if (this.busts[who] || !PORTRAIT_PEOPLE[who] || who.indexOf(':') >= 0 || who.startsWith('monster')) return;
    const C = this.cfg(who); if (!C) return;
    const W = Math.round((REAL_BOX[1] - REAL_BOX[0]) * REAL_RES), H = Math.round((REAL_BOX[3] - REAL_BOX[2]) * REAL_RES);
    const B = this.busts[who] = { C, ready: false, base: null, patches: {}, left: 4 };
    const mouth = [Math.floor((-0.55 - REAL_BOX[0]) * REAL_RES), Math.floor((REAL_BOX[3] + 0.28) * REAL_RES), Math.ceil(1.1 * REAL_RES), Math.ceil(0.8 * REAL_RES)];
    const eyes = [Math.floor((-0.6 - REAL_BOX[0]) * REAL_RES), Math.floor((REAL_BOX[3] - 0.26) * REAL_RES), Math.ceil(1.2 * REAL_RES), Math.ceil(0.44 * REAL_RES)];
    this.queue.push(this.job(C, { m: 0, b: 0 }, 0, 0, W, H, who + '|base'));
    this.queue.push(this.job(C, { m: 0.5, b: 0 }, mouth[0], mouth[1], mouth[2], mouth[3], who + '|m1'));
    this.queue.push(this.job(C, { m: 1, b: 0 }, mouth[0], mouth[1], mouth[2], mouth[3], who + '|m2'));
    this.queue.push(this.job(C, { m: 0, b: 1 }, eyes[0], eyes[1], eyes[2], eyes[3], who + '|blink'));
  },
  ready(who) { const B = this.busts[who]; return !!(B && B.ready); },
  // work through the queue for about ms milliseconds
  pump(ms) {
    const clock = typeof performance !== 'undefined' && performance.now ? () => performance.now() : () => Date.now(), t0 = clock();
    while (this.queue.length && clock() - t0 < ms) {
      const J = this.queue[0];
      if (this.step(J)) { this.queue.shift(); this.finish(J); }
    }
  },
  finish(J) {
    const [who, part] = J.key.split('|'), B = this.busts[who]; if (!B) return;
    const cv = document.createElement('canvas'); cv.width = J.pw; cv.height = J.ph; cv.setAttribute('width', J.pw); cv.setAttribute('height', J.ph); cv._wantReal = true;
    const c = cv.getContext('2d'), img = c.createImageData(J.pw, J.ph); img.data.set(J.data); c.putImageData(img, 0, 0);
    const P = { cv, x: J.px0, y: J.py0 };
    if (part === 'base') B.base = P; else B.patches[part] = P;
    if (--B.left <= 0) B.ready = true;
  },
  // draw the bust with its head centred on (cx, cy), one head unit = hs pixels
  draw(c, who, cx, cy, hs, t, talking, tilt) {
    const B = this.busts[who], k = hs / REAL_RES, ox = cx + REAL_BOX[0] * hs, oy = cy - REAL_BOX[3] * hs;
    const mo = talking ? Math.abs(Math.sin(t * 11.3) * Math.sin(t * 3.7 + 1)) : 0, blink = ((t + who.length * 0.37) % 3.9) < 0.12;
    c.save(); c.translate(cx, cy); c.rotate(tilt); c.translate(-cx, -cy);
    c.imageSmoothingEnabled = true;
    const put = P => c.drawImage(P.cv, ox + P.x * k, oy + P.y * k, P.cv.width * k, P.cv.height * k);
    put(B.base);
    if (mo > 0.55) put(B.patches.m2); else if (mo > 0.2) put(B.patches.m1);
    if (blink) put(B.patches.blink);
    c.restore();
  }
};

(() => {
  // the busts take the place of the drawings as soon as they are ready
  const person = VHSLook.person;
  VHSLook.person = function (c, who, cx, baseY, hs, t, talking, hide, look) {
    if (hide || !PORTRAIT_PEOPLE[who]) return person.apply(this, arguments);
    RealCast.want(who);
    if (!RealCast.ready(who)) return person.apply(this, arguments);
    const bob = Math.sin(t * 1.3) * hs * 0.015 + (talking ? Math.sin(t * 4.1) * hs * 0.01 : 0), tilt = Math.sin(t * 0.7) * 0.03 + (look || 0) * 0.04;
    const k = 0.8; RealCast.draw(c, who, cx, baseY - hs * 0.55 + bob + hs * 0.15, hs * k, t, talking, tilt);
  };
  // the rooms behind the people go out of focus, as they would behind anyone filmed close up
  const set = VHSLook.set, soft = {};
  VHSLook.set = function (kind) {
    const S = set.call(this, kind);
    if (!/^(studio|office|home|yard|square)$/.test(kind)) return S;
    if (soft[kind]) return soft[kind];
    const w = VHS_W, h = VHS_H, a = this.mk(w / 4, h / 4), b = this.mk(w, h), ac = a.getContext('2d'), bc = b.getContext('2d');
    ac.imageSmoothingEnabled = true; ac.drawImage(S, 0, 0, w / 4, h / 4);
    bc.imageSmoothingEnabled = true; bc.drawImage(a, 0, 0, w, h);
    bc.globalAlpha = 0.35; bc.drawImage(S, 0, 0); bc.globalAlpha = 1;
    return (soft[kind] = b);
  };
  // the work goes on while a tape plays: harder during its leader, when nothing moves
  const play = VHS.play, draw = VHS.draw;
  VHS.play = function (id, onDone) { const r = play.call(this, id, onDone); const tp = TAPES[id]; if (tp && tp.people) for (const w of tp.people) if (!tp.presenter || TapeFaces.revealed(w)) RealCast.want(w); return r; };
  VHS.draw = function () { RealCast.pump(this.time < 1.6 ? 28 : 10); return draw.apply(this, arguments); };
})();
