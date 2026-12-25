// =====================================================================================
// SCULPT: signed-distance-field character modelling meshed at load time (naive Surface Nets).
//   A model is a list of nodes evaluated in order:
//     op 'u' smooth union (k), 's' smooth subtraction (carves; `sm` = material of the cut face)
//   shapes: sph (c, r) | ell (c, r[3]) | cap (a, b, r, r2 tapered) | box (c, h[3], rr, rot) |
//           tor (c, R, r, rot) | cyl (c, r, h, rr, rot)
//   optional per node: n = [amplitude, frequency] noise displacement (fur lumps, frayed hems)
//   Each vertex stores the material of the dominant node, so one draw call renders a
//   multi-material character with smooth normals.
// =====================================================================================

const SDF = {
  // 3D value noise for surface displacement
  hash3(x, y, z) {
    let n = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
  },
  noise3(x, y, z) {
    const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
    const xf = x - xi, yf = y - yi, zf = z - zi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);
    const a = lerp(lerp(this.hash3(xi, yi, zi), this.hash3(xi + 1, yi, zi), u), lerp(this.hash3(xi, yi + 1, zi), this.hash3(xi + 1, yi + 1, zi), u), v);
    const b = lerp(lerp(this.hash3(xi, yi, zi + 1), this.hash3(xi + 1, yi, zi + 1), u), lerp(this.hash3(xi, yi + 1, zi + 1), this.hash3(xi + 1, yi + 1, zi + 1), u), v);
    return lerp(a, b, w) * 2 - 1;
  },
  smin(a, b, k) { if (k <= 0) return Math.min(a, b); const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1); return lerp(b, a, h) - k * h * (1 - h); },
  smax(a, b, k) { return -this.smin(-a, -b, k); },

  // Precompute inverse rotations for rotated shapes (yaw, pitch, roll in radians).
  prepare(nodes) {
    for (const n of nodes) {
      if (n.rot) {
        const m = M4.compose(M4.create(), 0, 0, 0, n.rot[0], n.rot[1], n.rot[2], 1, 1, 1);
        n.inv = new Float32Array([m[0], m[4], m[8], m[1], m[5], m[9], m[2], m[6], m[10]]); // transpose = inverse
      }
      if (n.t === 'cap') {
        n.ab = [n.b[0] - n.a[0], n.b[1] - n.a[1], n.b[2] - n.a[2]];
        n.abl2 = n.ab[0] * n.ab[0] + n.ab[1] * n.ab[1] + n.ab[2] * n.ab[2] || 1e-9;
      }
      // bounding sphere (centre + radius) for culling nodes that cannot affect a sample
      const pad = (n.n ? Math.abs(n.n[0]) : 0) + (n.k || 0);
      if (n.t === 'cap') {
        n.bc = [(n.a[0] + n.b[0]) / 2, (n.a[1] + n.b[1]) / 2, (n.a[2] + n.b[2]) / 2];
        n.br = Math.sqrt(n.abl2) / 2 + Math.max(n.r, n.r2 === undefined ? n.r : n.r2) + pad;
      } else {
        n.bc = n.c;
        n.br = pad + (n.t === 'sph' ? n.r : n.t === 'ell' ? Math.max(n.r[0], n.r[1], n.r[2]) : n.t === 'box' ? Math.hypot(n.h[0], n.h[1], n.h[2])
          : n.t === 'tor' ? n.R + n.r : n.t === 'star' ? Math.hypot(n.R, n.h) : Math.hypot(n.r, n.h));
      }
    }
    return nodes;
  },

  shape(n, x, y, z) {
    let px = x, py = y, pz = z;
    if (n.c) { px -= n.c[0]; py -= n.c[1]; pz -= n.c[2]; }
    if (n.inv) {
      const I = n.inv, qx = I[0] * px + I[1] * py + I[2] * pz, qy = I[3] * px + I[4] * py + I[5] * pz, qz = I[6] * px + I[7] * py + I[8] * pz;
      px = qx; py = qy; pz = qz;
    }
    switch (n.t) {
      case 'sph': return Math.sqrt(px * px + py * py + pz * pz) - n.r;
      case 'ell': {
        const r = n.r;
        const k0 = Math.sqrt((px / r[0]) ** 2 + (py / r[1]) ** 2 + (pz / r[2]) ** 2);
        const k1 = Math.sqrt((px / (r[0] * r[0])) ** 2 + (py / (r[1] * r[1])) ** 2 + (pz / (r[2] * r[2])) ** 2) || 1e-9;
        return k0 * (k0 - 1) / k1;
      }
      case 'cap': {
        const ax = x - n.a[0], ay = y - n.a[1], az = z - n.a[2];
        const t = clamp((ax * n.ab[0] + ay * n.ab[1] + az * n.ab[2]) / n.abl2, 0, 1);
        const dx = ax - n.ab[0] * t, dy = ay - n.ab[1] * t, dz = az - n.ab[2] * t;
        return Math.sqrt(dx * dx + dy * dy + dz * dz) - lerp(n.r, n.r2 === undefined ? n.r : n.r2, t);
      }
      case 'box': {
        const rr = n.rr || 0;
        const qx = Math.abs(px) - n.h[0] + rr, qy = Math.abs(py) - n.h[1] + rr, qz = Math.abs(pz) - n.h[2] + rr;
        const ox = Math.max(qx, 0), oy = Math.max(qy, 0), oz = Math.max(qz, 0);
        return Math.sqrt(ox * ox + oy * oy + oz * oz) + Math.min(Math.max(qx, Math.max(qy, qz)), 0) - rr;
      }
      case 'tor': {
        const q = Math.sqrt(px * px + pz * pz) - n.R;
        return Math.sqrt(q * q + py * py) - n.r;
      }
      case 'star': {
        // a soft five-pointed star in the x-y plane (one point up, +y), extruded along z with rounded edges: five
        // spokes, each a tapering strip from the middle (half width wb) out to its tip (half width wt), grown by rt
        // so every tip is round, blended together (sk) so the valleys between the points are rounded too.
        // R: tip to middle; h: half the thickness; rr: the rounding of the front and back edges
        let d2 = 1e9;
        const L = n.R - n.rt, he = L / 2, k2x = n.wt - n.wb, k2y = 2 * he, k2l = k2x * k2x + k2y * k2y;
        for (let i = 0; i < 5; i++) {
          const an = Math.PI / 2 + i * Math.PI * 2 / 5, ca = Math.cos(an), sa = Math.sin(an);
          const X = Math.abs(-px * sa + py * ca), Y = px * ca + py * sa - he;
          const cax = X - Math.min(X, Y < 0 ? n.wb : n.wt), cay = Math.abs(Y) - he;
          const t = clamp(((n.wt - X) * k2x + (he - Y) * k2y) / k2l, 0, 1);
          const cbx = X - n.wt + k2x * t, cby = Y - he + k2y * t;
          const ds = (cbx < 0 && cay < 0 ? -1 : 1) * Math.sqrt(Math.min(cax * cax + cay * cay, cbx * cbx + cby * cby)) - n.rt;
          d2 = this.smin(d2, ds, n.sk || 0);
        }
        const rr = n.rr || 0, wx = d2 + rr, wy = Math.abs(pz) - n.h + rr;
        return Math.min(Math.max(wx, wy), 0) + Math.hypot(Math.max(wx, 0), Math.max(wy, 0)) - rr;
      }
      case 'tri': {
        // an equilateral triangle in the x-y plane (side 2r, a point toward +y), extruded along z (half depth h),
        // its corners and edges rounded by rr
        const rr = n.rr || 0, r = n.r - rr * 1.7320508, k = 1.7320508;
        let x = Math.abs(px) - r, y = py + r / k;
        if (x + k * y > 0) { const tx = (x - k * y) / 2, ty = (-k * x - y) / 2; x = tx; y = ty; }
        x -= clamp(x, -2 * r, 0);
        const d2 = -Math.hypot(x, y) * Math.sign(y) - rr, wy = Math.abs(pz) - n.h + rr * 0.5;
        return Math.min(Math.max(d2, wy), 0) + Math.hypot(Math.max(d2, 0), Math.max(wy, 0)) - rr * 0.5;
      }
      case 'cyl': {
        const rr = n.rr || 0;
        const dx = Math.sqrt(px * px + pz * pz) - n.r + rr, dy = Math.abs(py) - n.h + rr;
        return Math.min(Math.max(dx, dy), 0) + Math.sqrt(Math.max(dx, 0) ** 2 + Math.max(dy, 0) ** 2) - rr;
      }
    }
    return 1e9;
  },

  // Evaluate the whole model; writes the dominant material into SDF.mat.
  mat: 0,
  eval(nodes, x, y, z) {
    let d = 1e9, mat = 0;
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      // conservative cull: the shape is at least this far away
      const bd = Math.sqrt((x - n.bc[0]) ** 2 + (y - n.bc[1]) ** 2 + (z - n.bc[2]) ** 2) - n.br;
      if (n.op === 's' ? bd > -d + 1e-3 : bd > d + 1e-3) continue;
      let s = this.shape(n, x, y, z);
      if (n.n) s -= n.n[0] * this.noise3(x * n.n[1], y * n.n[1], z * n.n[1]);
      if (n.op === 's') {
        const nd = this.smax(d, -s, n.k || 0);
        if (-s > d - 1e-4 && n.sm !== undefined) mat = n.sm;
        d = nd;
      } else {
        if (s < d) mat = n.m;
        d = this.smin(d, s, n.k || 0);
      }
    }
    this.mat = mat;
    return d;
  },

  // Naive Surface Nets over [min, max] with roughly `res` cells on the longest axis.
  // (on the MOBILE preset every sculpted model is meshed coarser: far fewer triangles, a faster load)
  resMul: 1,
  mesh(nodes, min, max, res) {
    res = Math.max(28, Math.round(res * this.resMul));
    this.prepare(nodes);
    const ext = Math.max(max[0] - min[0], max[1] - min[1], max[2] - min[2]);
    const h = ext / res;
    const nx = Math.ceil((max[0] - min[0]) / h), ny = Math.ceil((max[1] - min[1]) / h), nz = Math.ceil((max[2] - min[2]) / h);
    const sx = nx + 1, sy = ny + 1, sz = nz + 1;
    const vals = new Float32Array(sx * sy * sz);
    // narrow band: a coarse pass (every C cells) decides where the fine field is needed
    const C = 4, cx = Math.ceil(nx / C) + 1, cy = Math.ceil(ny / C) + 1, cz = Math.ceil(nz / C) + 1;
    const coarse = new Float32Array(cx * cy * cz);
    for (let k = 0; k < cz; k++) for (let j = 0; j < cy; j++) for (let i = 0; i < cx; i++) {
      coarse[(k * cy + j) * cx + i] = this.eval(nodes, min[0] + i * C * h, min[1] + j * C * h, min[2] + k * C * h);
    }
    const band = C * h * 1.6;
    for (let k = 0; k < sz; k++) for (let j = 0; j < sy; j++) for (let i = 0; i < sx; i++) {
      const ci = Math.min(cx - 1, Math.round(i / C)), cj = Math.min(cy - 1, Math.round(j / C)), ck = Math.min(cz - 1, Math.round(k / C));
      const dc = coarse[(ck * cy + cj) * cx + ci];
      vals[(k * sy + j) * sx + i] = Math.abs(dc) > band ? dc : this.eval(nodes, min[0] + i * h, min[1] + j * h, min[2] + k * h);
    }
    const V = (i, j, k) => vals[(k * sy + j) * sx + i];
    const cellVert = new Int32Array(nx * ny * nz).fill(-1);
    const verts = [], idx = [];
    const e = h * 0.5;
    const corner = new Float32Array(8);
    for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      let mask = 0;
      for (let c = 0; c < 8; c++) {
        const v = V(i + (c & 1), j + ((c >> 1) & 1), k + ((c >> 2) & 1));
        corner[c] = v;
        if (v < 0) mask |= 1 << c;
      }
      if (mask === 0 || mask === 255) continue;
      // vertex = mean of edge crossings
      let px = 0, py = 0, pz = 0, cnt = 0;
      for (let ed = 0; ed < 12; ed++) {
        const a = SN_EDGES[ed * 2], b = SN_EDGES[ed * 2 + 1];
        const va = corner[a], vb = corner[b];
        if ((va < 0) === (vb < 0)) continue;
        const t = va / (va - vb);
        px += (a & 1) + (((b & 1) - (a & 1)) * t);
        py += ((a >> 1) & 1) + ((((b >> 1) & 1) - ((a >> 1) & 1)) * t);
        pz += ((a >> 2) & 1) + ((((b >> 2) & 1) - ((a >> 2) & 1)) * t);
        cnt++;
      }
      const x = min[0] + (i + px / cnt) * h, y = min[1] + (j + py / cnt) * h, z = min[2] + (k + pz / cnt) * h;
      // smooth normal from the field gradient; material from the field at the vertex
      const gx = this.eval(nodes, x + e, y, z) - this.eval(nodes, x - e, y, z);
      const gy = this.eval(nodes, x, y + e, z) - this.eval(nodes, x, y - e, z);
      const gz = this.eval(nodes, x, y, z + e) - this.eval(nodes, x, y, z - e);
      const gl = Math.hypot(gx, gy, gz) || 1;
      this.eval(nodes, x, y, z);
      cellVert[(k * ny + j) * nx + i] = verts.length / 7;
      verts.push(x, y, z, gx / gl, gy / gl, gz / gl, this.mat);
    }
    const cv = (i, j, k) => (i < 0 || j < 0 || k < 0 || i >= nx || j >= ny || k >= nz ? -1 : cellVert[(k * ny + j) * nx + i]);
    const quad = (a, b, c, d, flip) => {
      if (a < 0 || b < 0 || c < 0 || d < 0) return;
      if (flip) idx.push(a, c, b, a, d, c); else idx.push(a, b, c, a, c, d);
    };
    for (let k = 0; k < sz; k++) for (let j = 0; j < sy; j++) for (let i = 0; i < sx; i++) {
      const v0 = V(i, j, k);
      if (i < nx) { const v1 = V(i + 1, j, k); if ((v0 < 0) !== (v1 < 0)) quad(cv(i, j - 1, k - 1), cv(i, j, k - 1), cv(i, j, k), cv(i, j - 1, k), v0 >= 0); }
      if (j < ny) { const v1 = V(i, j + 1, k); if ((v0 < 0) !== (v1 < 0)) quad(cv(i - 1, j, k - 1), cv(i - 1, j, k), cv(i, j, k), cv(i, j, k - 1), v0 >= 0); }
      if (k < nz) { const v1 = V(i, j, k + 1); if ((v0 < 0) !== (v1 < 0)) quad(cv(i - 1, j - 1, k), cv(i, j - 1, k), cv(i, j, k), cv(i - 1, j, k), v0 >= 0); }
    }
    const vertices = new Float32Array(verts);
    const indices = vertices.length / 7 > 65535 ? new Uint32Array(idx) : new Uint16Array(idx);
    return { vertices, indices };
  }
};
const SN_EDGES = new Uint8Array([0, 1, 2, 3, 4, 5, 6, 7, 0, 2, 1, 3, 4, 6, 5, 7, 0, 4, 1, 5, 2, 6, 3, 7]);

// THE BASE GLOVE every GrabPack hand is built on, after the player's red and blue hand sheets: a big, thick, square
// palm plate, short chunky fingers of three rounded segments each with thin seams between them, the last one
// domed; a two-segment thumb set out from the side of the palm at about thirty degrees; a broad raised dome at
// the heel of the hand with the cable socket in it (a raised ring round a dark hole); a screw in each bottom
// corner; the top edge of the palm swelling up a little under each finger. The per-hand fittings (14_game.js
// handFittings) go on top of it. Measured off the sheet in units of the palm's width (0.14 m): the palm is 0.95
// of it tall; the middle finger 0.73 of the palm; the index finger starts a sixth of the way in from the thumb
// side, so the four fingers sit toward the little-finger edge and the little finger stands a hair proud of it.
// (glove space: x across - the thumb on -x for mirror 1 - y out of the back of the hand, z toward the fingers;
// the bottom edge of the palm, where it plugs onto the launcher, at z -0.114; the knuckle line at GLOVE.zk; the
// back of the plate at about y 0.038 so the fittings sit on it)
// (the player's side-by-side with their reference: the fingers fanned out with a gap between each, round
// and plump like a real hand's, the thumb set lower and swung further out, the heel more rounded off)
const GLOVE = {
  zb: -0.132, zk: 0.018, hw: 0.073, fy: 0.012, splay: 0.17,
  // per finger (index, middle, ring, little): centre across the hand (thumb side negative), width, thickness
  fx: [-0.041, -0.003, 0.034, 0.066], fw: [0.034, 0.036, 0.032, 0.027], fth: [0.031, 0.032, 0.029, 0.026],
  // the thumb: where it leaves the palm, which way it runs (open), its two segments' lengths, width, thickness
  tA: [-0.058, 0.01, -0.042], tD: [-0.8, -0.05, 0.6], tL: [0.044, 0.042], tw: 0.035, tth: 0.032,
  // the heel dome and its socket (toward the little-finger side), the two screws
  dome: [0.023, -0.097], screws: [[-0.03, -0.104], [0.036, -0.104]]
};
function sculptGlove(mirror, grip, steel) {
  const G = -1, B = MAT.rubber, S = MAT.steel, st = [], Gv = GLOVE, m = mirror;
  // a cut that trims the outline of the hand along the line from (x0, z0) to (x1, z1), taking off whatever lies on
  // its outer side (a big box laid along the line just outside it, its edge softened)
  const trim = (x0, z0, x1, z1) => {
    const dx = x1 - x0, dz = z1 - z0, L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L;
    let nx = uz, nz = -ux;
    if (nx * (x0 + x1) < 0) { nx = -nx; nz = -nz; }   // (outward: away from the middle of the hand)
    const c = [((x0 + x1) / 2 + nx * 0.05) * m, Gv.fy, (z0 + z1) / 2 + nz * 0.05];
    // (the sculptor turns a shape by the inverse of its angles: this lays the box's x along the outward normal)
    return { t: 'box', c, h: [0.05, 0.06, 0.12], rot: [Math.atan2(nz, nx) * m, 0, 0], op: 's', k: 0.012, sm: G };
  };
  const n = [
    // the back of the hand, shaped like a hand rather than a plate: full width across the knuckles, then the
    // little-finger side curving in to a narrower wrist, the ball of the thumb swelling out low on the other side
    // and rounding off under it, and a short wrist below that plugs into the arm's cuff. The back stays flat on
    // top (y 0.038) so the hands' fittings sit on it
    { t: 'box', c: [0.01 * m, Gv.fy, (Gv.zk + Gv.zb) / 2], h: [Gv.hw - 0.008, 0.026, (Gv.zk - Gv.zb) / 2], rr: 0.018, m: G },
    { t: 'box', c: [-0.052 * m, Gv.fy, -0.0775], h: [0.021, 0.026, 0.0475], rr: 0.018, m: G, k: 0.02 },
    trim(0.075, -0.035, 0.045, -0.136),
    trim(-0.073, -0.1, -0.03, -0.14),
    { t: 'box', c: [0.012 * m, Gv.fy, Gv.zb + 0.006], h: [0.036, 0.022, 0.02], rr: 0.017, m: G, k: 0.02 },
    // the heel dome, the socket's raised ring on top of it and the dark hole in the middle
    { t: 'ell', c: [Gv.dome[0] * m, 0.034, Gv.dome[1]], r: [0.034, 0.0155, 0.028], m: G, k: 0.005 },
    { t: 'tor', c: [(Gv.dome[0] + 0.002) * m, 0.0475, Gv.dome[1] - 0.006], R: 0.0098, r: 0.0037, m: G, k: 0.002 },
    { t: 'cyl', c: [(Gv.dome[0] + 0.002) * m, 0.049, Gv.dome[1] - 0.006], r: 0.0066, h: 0.012, op: 's', k: 0.001, sm: B }
  ];
  // a screw in each bottom corner: a little dark domed head in a shallow recess
  for (const [x, z] of Gv.screws) {
    const ys = 0.038;
    n.push({ t: 'cyl', c: [x * m, ys + 0.0005, z], r: 0.0062, h: 0.0022, op: 's', k: 0.0006, sm: B });
    n.push({ t: 'ell', c: [x * m, ys - 0.0012, z], r: [0.0048, 0.0021, 0.0048], m: B });
    // its cross slot
    n.push({ t: 'box', c: [x * m, ys + 0.001, z], h: [0.0034, 0.0006, 0.0006], op: 's', sm: B });
    n.push({ t: 'box', c: [x * m, ys + 0.001, z], h: [0.0006, 0.0006, 0.0034], op: 's', sm: B });
  }
  // a steel sleeve lining the socket's hole
  st.push({ t: 'cyl', c: [(Gv.dome[0] + 0.002) * m, 0.044, Gv.dome[1] - 0.006], r: 0.0068, h: 0.0045, m: S }, { t: 'cyl', c: [(Gv.dome[0] + 0.002) * m, 0.045, Gv.dome[1] - 0.006], r: 0.0054, h: 0.008, op: 's' });
  // a finger segment: a rounded block from a to b, oriented by the finger's splay and curl
  // (the sculptor turns a shape by the INVERSE of its rot angles, so the angles are worked out from the a->b
  // direction to land the block's long axis exactly along it - otherwise each block sits twisted off the line)
  const rotTo = (dx, dy, dz) => [-Math.asin(clamp(dx, -1, 1)), Math.atan2(dy, dz), 0];
  const seg = (a, b, w, t, rr) => {
    const c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    n.push({ t: 'box', c, h: [w / 2, t / 2, L / 2], rr, rot: rotTo((b[0] - a[0]) / L, (b[1] - a[1]) / L, (b[2] - a[2]) / L), m: G });
  };
  // a seam: a thin cut straight across the finger at a joint, dark inside, with a dark core filling it so it reads
  // as a fine line rather than a gap
  const seams = [];
  const seam = (p, d, w, t) => seams.push(p, d, w, t);
  const cutSeams = () => {
    for (let k = 0; k < seams.length; k += 4) { const [p, d, w, t] = seams.slice(k, k + 4); n.push({ t: 'box', c: p, h: [w / 2 + 0.0008, t / 2 + 0.002, 0.0008], rot: rotTo(d[0], d[1], d[2]), op: 's', sm: B }); }
    for (let k = 0; k < seams.length; k += 4) { const [p, d, w, t] = seams.slice(k, k + 4); n.push({ t: 'box', c: p, h: [w / 2 - 0.0016, t / 2 - 0.0016, 0.0012], rr: Math.min(w, t) / 2 - 0.0024, rot: rotTo(d[0], d[1], d[2]), m: B }); }
    seams.length = 0;
  };
  // a digit from a, three (or two) segments of lengths L along dirs; the last domed
  const digit = (a, dirs, L, w, th) => {
    let p = a;
    for (let j = 0; j < L.length; j++) {
      const d = dirs[j], last = j === L.length - 1, q = [p[0] + d[0] * L[j], p[1] + d[1] * L[j], p[2] + d[2] * L[j]];
      const ww = w * (1 - j * 0.04), tt = th * (1 - j * 0.04);
      seam(p, d, ww, tt);
      // (rounded right off, nearly round in section, so the fingers read as plump fingers, not blocks)
      const rr = Math.min(ww, tt) * 0.47;
      if (!last) seg([p[0] - d[0] * 0.004, p[1] - d[1] * 0.004, p[2] - d[2] * 0.004], [q[0] + d[0] * 0.004, q[1] + d[1] * 0.004, q[2] + d[2] * 0.004], ww, tt, rr);
      else {
        // the tip: a round dome at the end
        const r = Math.min(ww, tt) / 2;
        seg([p[0] - d[0] * 0.004, p[1] - d[1] * 0.004, p[2] - d[2] * 0.004], [q[0] - d[0] * r * 0.9, q[1] - d[1] * r * 0.9, q[2] - d[2] * r * 0.9], ww, tt, rr);
        n.push({ t: 'cap', a: [p[0] + d[0] * r, p[1] + d[1] * r, p[2] + d[2] * r], b: [q[0] - d[0] * r, q[1] - d[1] * r, q[2] - d[2] * r], r: r * 1.02, m: G, k: 0.004 });
      }
      p = q;
    }
  };
  for (let i = 0; i < 4; i++) {
    const L = HAND_FINGERS[i], w = Gv.fw[i], th = Gv.fth[i], x = Gv.fx[i] * m;
    const yaw = (i - 1.5) * Gv.splay * (1 - grip) * m;
    // the palm's top edge swells up a little under the finger
    n.push({ t: 'ell', c: [x, Gv.fy, Gv.zk - 0.004], r: [w * 0.44, 0.0145, 0.008], m: G, k: 0.006 });
    const dirs = []; let ang = 0;
    for (let j = 0; j < 3; j++) { ang += grip * (j === 0 ? 1.1 : 1.25); dirs.push([Math.sin(yaw) * Math.cos(ang), -Math.sin(ang), Math.cos(yaw) * Math.cos(ang)]); }
    digit([x, Gv.fy, Gv.zk], dirs, L, w, th);
  }
  // the thumb: two segments set out from the side of the palm; as the grip closes it swings in across the palm
  {
    const tdx = (Gv.tD[0] + grip * 0.85) * m, tdz = Gv.tD[2] - grip * 0.12, tdy = Gv.tD[1] - grip * 0.5, tl = Math.hypot(tdx, tdy, tdz);
    const d = [tdx / tl, tdy / tl, tdz / tl], a = [Gv.tA[0] * m, Gv.tA[1], Gv.tA[2]];
    // its root: a rounded boss in the palm's corner that the first segment turns on
    n.push({ t: 'ell', c: [a[0] + 0.006 * m, a[1], a[2] - 0.006], r: [0.019, 0.021, 0.019], m: G, k: 0.01 });
    digit(a, [d, d], Gv.tL, Gv.tw, Gv.tth);
  }
  cutSeams();
  const lo = [-0.15, -0.13, -0.15], hi = [0.14, 0.07, 0.13];
  if (steel) return SDF.mesh(st, lo, hi, 140);
  return SDF.mesh(n, lo, hi, 140);
}

// GLOWBY (Starby), after the player's model sheets: a chunky toy star, one point straight up, soft and rounded all
// over. Its front half is yellow and its back half cream, meeting at a thin seam round the sides; a big round black
// screen (sunk a little into the front) is ringed by a thick polished silver bezel; a raised triangular speaker
// grille sits on the lower-left point; a yellow antenna with a light grey cap stands up out of the back shell,
// just right of the top point. (x across, +x his right as you look at him; y up; z out of his face toward you;
// his outer radius is GLOWBY.R.) part: 'front' (yellow, with the antenna rod), 'back' (cream) or 'trim' (the
// bezel and the antenna cap)
const GLOWBY = { R: 0.104, front: 0.024, back: 0.028, screen: 0.049, sink: 0.0035, ant: [0.044, -0.013], antTop: 0.104,
  grille: [-0.05, -0.06, 0.2], blue: [0.058, 0.037, 0.0047], red: [0.0676, 0.0235, 0.0064] };
function sculptGlowby(part) {
  const G = -1, K = MAT.rubber, Gw = GLOWBY, R = Gw.R, half = (z0, z1) => ({ t: 'star', c: [0, 0, (z0 + z1) / 2], R, wb: 0.048, wt: 0.005, rt: 0.015, sk: 0.014, h: (z1 - z0) / 2, rr: 0.0055, m: G });
  const n = [];
  if (part === 'front') {
    n.push(half(0, Gw.front));
    // the screen's well, sunk into the face (dark: the glass sits in it)
    n.push({ t: 'cyl', c: [0, 0, Gw.front], r: Gw.screen, h: Gw.sink, rr: 0.0012, rot: [0, Math.PI / 2, 0], op: 's', k: 0.0015, sm: K });
    // the speaker grille: a raised, rounded triangle on the lower-left point
    n.push({ t: 'tri', c: [Gw.grille[0], Gw.grille[1], Gw.front], r: 0.0155, h: 0.0028, rr: 0.004, rot: [0, 0, Gw.grille[2]], m: G, k: 0.002 });
    // the antenna rod, standing up out of the back shell
    n.push({ t: 'cap', a: [Gw.ant[0], 0.03, Gw.ant[1]], b: [Gw.ant[0], Gw.antTop, Gw.ant[1]], r: 0.006, m: G });
    return SDF.mesh(n, [-0.12, -0.11, -0.022], [0.12, 0.13, 0.035], 110);
  }
  if (part === 'back') {
    n.push(half(-Gw.back, 0));
    // the socket the antenna stands in, a ring proud of the shell's top edge
    n.push({ t: 'cyl', c: [Gw.ant[0], 0.052, Gw.ant[1]], r: 0.0085, h: 0.006, rr: 0.003, m: G, k: 0.004 });
    return SDF.mesh(n, [-0.12, -0.11, -0.04], [0.12, 0.13, 0.005], 110);
  }
  // the bezel: a thick rounded ring round the glass, standing proud of the face; and the antenna's rounded cap
  n.push({ t: 'tor', c: [0, 0, Gw.front + 0.0008], R: Gw.screen + 0.0042, r: 0.0047, rot: [0, Math.PI / 2, 0], m: G });
  n.push({ t: 'cyl', c: [Gw.ant[0], Gw.antTop + 0.0045, Gw.ant[1]], r: 0.0074, h: 0.0066, rr: 0.0038, m: G });
  return SDF.mesh(n, [-0.065, -0.065, -0.022], [0.065, 0.125, 0.035], 130);
}

// FLARE hand: a "finger gun". The index and middle fingers are fused into two stacked flare barrels pointing
// straight ahead (a fat upper barrel with grooves and a hollow muzzle, a slimmer one under it), a thick
// two-part thumb stands up and leans back a little, the ring and little fingers are curled into a fist under
// the barrels, the back of the hand carries a dark ammo screen (its glowing digit and round gauge are drawn
// live) with a rubber grip pad below it, and the wrist ends in a round cable socket. Matte terracotta orange.
// (x across the hand, y up = the thumb, z forward = the barrels; mirror flips x for the other hand; the screen
// and grip pad are on the -mirror side)
// where the FLARE's ammo counter sits on the flare_gun sculpt: a point on the sloped back of the hand behind the
// thumb where it lies flat, its half width / height, its plate thickness, and how far that slope tips up from
// straight back. flareCounterFrame() gives its local axes: T across (+x), U up the slope, N out of its face.
const FLARE_COUNTER = { c: [0, 0.026, -0.1], w: 0.02, h: 0.026, th: 0.0026, psi: 0.5 };
function flareCounterFrame() {
  const C = FLARE_COUNTER, cs = Math.cos(C.psi), sn = Math.sin(C.psi);
  return { c: C.c, T: [1, 0, 0], U: [0, cs, sn], N: [0, sn, -cs] };
}
function sculptFlareGun(mirror) {
  // after the reference: a big, smooth, rounded terracotta toy hand making a "finger gun". Two round barrels
  // (the index and middle fingers) one over the other - the top one longer with a flat rail along it, the lower
  // one carrying the maker's stamp - with a dark seam ringing both where they leave the hand. A thick (not too
  // thick) thumb stands up in two rounded segments. The ring and little fingers are curled into a tight fist,
  // pressed into the palm under the barrels. The back of the hand behind the thumb slopes, and the thin ammo
  // counter lies flat on that slope facing you; a rough dark rubber grip pad covers the lower palm; a round
  // socket boss closes the bottom of the back. (o = the palm side, the side you see in your hand.)
  const G = -1, K = MAT.rubber, S = MAT.steel, P = MAT.rubber, X = Math.PI / 2, m = mirror, o = -m, n = [
    { t: 'box', c: [0, -0.033, -0.04], h: [0.046, 0.097, 0.075], rr: 0.028, m: G },
    { t: 'ell', c: [o * 0.006, 0.006, -0.045], r: [0.046, 0.058, 0.06], m: G, k: 0.02 }
  ];
  // the slope behind the thumb: the top of the back of the hand planed off flat, facing back and up
  const F = flareCounterFrame(), C = FLARE_COUNTER, rot = [0, -C.psi, 0];
  const on = (dt, du, dn) => [F.c[0] + F.T[0] * dt + F.U[0] * du + F.N[0] * dn, F.c[1] + F.U[1] * du + F.N[1] * dn, F.c[2] + F.U[2] * du + F.N[2] * dn];
  n.push({ t: 'box', c: on(0, 0.06, 0.1), h: [0.2, 0.09, 0.1], rr: 0.008, rot, op: 's', k: 0.008 });
  n.push(
    // the wrist: a round socket boss low on the back, a ring round a sunken middle with the cable hole
    { t: 'cyl', c: [o * 0.004, -0.08, -0.112], r: 0.042, h: 0.014, rr: 0.012, rot: [0, X, 0], m: G, k: 0.014 },
    { t: 'tor', c: [o * 0.004, -0.08, -0.126], R: 0.029, r: 0.0024, rot: [0, X, 0], op: 's', sm: K },
    { t: 'cyl', c: [o * 0.004, -0.08, -0.129], r: 0.022, h: 0.004, rot: [0, X, 0], op: 's', k: 0.002 },
    { t: 'cyl', c: [o * 0.004, -0.08, -0.131], r: 0.011, h: 0.02, rot: [0, X, 0], op: 's', k: 0.002, sm: K },
    // the top barrel (index finger): round and plain, a dark bore, a flat rail along its top. It sits high, its
    // top up level with the thumb's joint, and its back end runs right into the thumb
    { t: 'cyl', c: [0, 0.052, 0.1], r: 0.03, h: 0.1, rr: 0.008, rot: [0, X, 0], m: G, k: 0.01 },
    { t: 'cyl', c: [0, 0.052, 0.2], r: 0.016, h: 0.022, rot: [0, X, 0], op: 's', k: 0.002, sm: K },
    { t: 'box', c: [0, 0.083, 0.09], h: [0.011, 0.005, 0.108], rr: 0.0032, m: G, k: 0.004 },
    { t: 'tor', c: [0, 0.052, 0.068], R: 0.0305, r: 0.0026, rot: [0, X, 0], op: 's', sm: K },
    // the second barrel stacked tight under it (middle finger): a little slimmer and shorter, its own dark bore
    { t: 'cyl', c: [0, -0.004, 0.086], r: 0.027, h: 0.088, rr: 0.008, rot: [0, X, 0], m: G, k: 0.006 },
    { t: 'cyl', c: [0, -0.004, 0.174], r: 0.013, h: 0.02, rot: [0, X, 0], op: 's', k: 0.002, sm: K },
    // the dark seam ringing both barrels where they leave the hand (not reaching down into the fist)
    { t: 'box', c: [0, 0.03, 0.042], h: [0.06, 0.06, 0.0016], op: 's', sm: K },
    // screw holes on the lower barrel: by the muzzle and by the seam
    { t: 'sph', c: [o * 0.026, -0.012, 0.15], r: 0.0032, op: 's', sm: K },
    { t: 'sph', c: [o * 0.026, -0.016, 0.058], r: 0.0032, op: 's', sm: K }
  );
  // the thumb, in two segments: a slimmer lower one rising from right behind the top barrel's back end, then a
  // joint crease and a fatter, rounder top segment (wider than the one below it, so the joint shows as a step),
  // its round end leaning a touch forward over the barrel
  const TH = [[o * 0.004, 0.056, -0.034], [o * 0.002, 0.108, -0.037], [o * 0.001, 0.12, -0.037], [0, 0.184, -0.042]];
  n.push({ t: 'cap', a: TH[0], b: TH[1], r: 0.0265, m: G, k: 0.012 });
  // the top segment: a fat round-ended cylinder (a little wider than the lower one), tipped back a touch
  n.push({ t: 'cap', a: TH[2], b: TH[3], r: 0.0315, m: G, k: 0.003 });
  // the thumb's line: a dark gap all round the joint where the top segment sits on the lower one
  n.push({ t: 'tor', c: [TH[1][0], TH[1][1] + 0.007, TH[1][2]], R: 0.0272, r: 0.0034, op: 's', sm: K });
  // and a second line round the top segment, about halfway up it, where the tip joint bends
  n.push({ t: 'tor', c: [o * 0.0005, 0.163, -0.0404], R: 0.031, r: 0.0032, rot: [0, 0.075, 0], op: 's', sm: K });
  // the ring and little fingers curled into a big chunky fist under the barrels, one over the other, out where you
  // can see them: each finger runs forward along the back side of the hand, rounds over a fat knuckle at the
  // front, and folds back along the palm side - bulging well out of the palm - to a round fingertip tucked
  // against the palm just in front of the grip pad. Dark creases at each fold, one dark line between the fingers.
  for (const [y, r] of [[-0.057, 0.03], [-0.111, 0.028]]) {
    n.push({ t: 'cap', a: [-o * 0.01, y + 0.002, 0.02], b: [-o * 0.01, y + 0.002, 0.078], r: r * 0.95, m: G, k: 0.012 });
    n.push({ t: 'sph', c: [o * 0.008, y + 0.001, 0.092], r: r * 1.05, m: G, k: 0.012 });
    n.push({ t: 'cap', a: [o * 0.032, y, 0.09], b: [o * 0.044, y - 0.002, 0.046], r: r * 0.95, m: G, k: 0.008 });
    n.push({ t: 'sph', c: [o * 0.047, y - 0.003, 0.028], r: r * 0.86, m: G, k: 0.008 });
    n.push({ t: 'tor', c: [o * 0.037, y - 0.001, 0.071], R: r * 0.96, r: 0.0028, rot: [0, X - 0.3 * o, 0], op: 's', sm: K });
  }
  n.push({ t: 'box', c: [o * 0.014, -0.084, 0.06], h: [0.06, 0.0016, 0.05], op: 's', sm: K });
  // the ammo counter: a thin dark plate lying flat on the slope behind the thumb, facing you, its screen window
  // just sunk into it (14_game lights the digit and the round gauge on it), a tiny screw at each corner
  n.push({ t: 'box', c: on(0, 0, C.th), h: [C.w, C.h, C.th], rr: 0.002, rot, m: K, k: 0.0015 });
  n.push({ t: 'box', c: on(0, 0, 2 * C.th), h: [C.w - 0.0042, C.h - 0.0045, 0.001], rot, op: 's', sm: MAT.screen });
  for (const [dt, du] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) n.push({ t: 'sph', c: on(dt * (C.w - 0.0022), du * (C.h - 0.0022), 2 * C.th), r: 0.0013, m: S });
  // screws on the palm: two near the back edge, one by the knuckle
  for (const [yy, zz] of [[0.036, -0.07], [-0.03, -0.088], [0.008, 0.024]]) n.push({ t: 'sph', c: [o * 0.0465, yy, zz], r: 0.0031, m: S, k: 0.001 });
  // the grip pad's screw (the pad itself is the separate flare_pad mesh, drawn dark over the lower palm)
  n.push({ t: 'sph', c: [o * 0.0498, -0.084, -0.05], r: 0.0023, m: S });
  return SDF.mesh(n, [-0.095, -0.16, -0.16], [0.095, 0.21, 0.23], 120);
}

// the FLARE's grip pad, its own mesh so it can be cut to the exact outline: a thin rubber plate on the palm,
// narrow along the top at the back, wide and rounded along the bottom, its upper front edge a smooth scooped
// curve (drawn with the gun's matrix, dark grey)
function sculptFlarePad(mirror) {
  const o = -mirror, x = o * 0.0468, t = 0.0034, RX = [0, 0, Math.PI / 2], n = [];
  // a rounded rectangle y -0.105..-0.023, z -0.085..0.0: two crossed slabs and a round post at each corner
  const cy = -0.064, cz = -0.0425, hy = 0.041, hz = 0.0425, rc = 0.011;
  n.push({ t: 'box', c: [x, cy, cz], h: [t, hy - rc, hz], rr: 0.0022, m: -1 });
  n.push({ t: 'box', c: [x, cy, cz], h: [t, hy, hz - rc], rr: 0.0022, m: -1 });
  for (const sy of [-1, 1]) for (const sz of [-1, 1]) n.push({ t: 'cyl', c: [x, cy + sy * (hy - rc), cz + sz * (hz - rc)], r: rc, h: t, rr: 0.0022, rot: RX, m: -1 });
  // the scoop out of its upper front corner: a circle through the top edge and the front edge
  n.push({ t: 'cyl', c: [x, -0.0139, 0.0213], r: 0.06, h: 0.02, rot: RX, op: 's', k: 0.004 });
  return SDF.mesh(n, [x - 0.01, -0.11, -0.09], [x + 0.01, -0.018, 0.005], 70);
}

// Lovey's body, and Hugsley's (hg): the same pattern, he in his own colours, his own patch and scarf, and
// mirrored, so it is his right arm that is gone
function sculptLoveyBody(hg) {
    const F = -1, W = MAT.porcelain, K = MAT.rubber, L = MAT.lining, C = MAT.canvas, fur = [0.018, 30], n = [
      { t: 'ell', c: [0, 2.38, 0], r: [0.3, 0.48, 0.22], m: F, n: fur },
      { t: 'ell', c: [0, 1.86, 0.02], r: [0.24, 0.34, 0.2], m: F, k: 0.14, n: fur },
      { t: 'cap', a: [-0.34, 2.75, 0], b: [0.34, 2.75, 0], r: 0.1, m: F, k: 0.1, n: fur },
      { t: 'cap', a: [0, 2.75, 0], b: [0, 2.94, 0], r: 0.075, m: F, k: 0.05, n: fur },
      // the split seam on her right side, stuffing bulging out
      { t: 'ell', c: [0.27, 2.15, -0.04], r: [0.07, 0.15, 0.07], op: 's', k: 0.02, sm: W }
    ];
    if (!hg) {
      // her sewn heart patch on the chest
      n.push({ t: 'sph', c: [-0.055, 2.5, -0.2], r: 0.07, m: L, k: 0.01, n: [0.003, 60] }, { t: 'sph', c: [0.055, 2.5, -0.2], r: 0.07, m: L, k: 0.01, n: [0.003, 60] });
      n.push({ t: 'cap', a: [-0.085, 2.46, -0.195], b: [0, 2.35, -0.205], r: 0.045, r2: 0.012, m: L, k: 0.02 }, { t: 'cap', a: [0.085, 2.46, -0.195], b: [0, 2.35, -0.205], r: 0.045, r2: 0.012, m: L, k: 0.02 });
    } else {
      // his: a square of khaki felt sewn crooked over a hole in his chest, big stitches all round it
      n.push({ t: 'box', c: [-0.07, 2.47, -0.198], h: [0.085, 0.075, 0.012], rr: 0.012, rot: [0, 0, 0.16], m: MAT.furLight, k: 0.01, n: [0.003, 60] });
      for (let i = 0; i < 12; i++) {
        const a = i / 12 * Math.PI * 2, cx = Math.cos(a), cy = Math.sin(a), q = Math.max(Math.abs(cx), Math.abs(cy)), x = cx / q * 0.088, y = cy / q * 0.078;
        const rx = x * 0.987 - y * 0.159, ry = x * 0.159 + y * 0.987;
        n.push({ t: 'cap', a: [-0.07 + rx * 0.86, 2.47 + ry * 0.86, -0.212], b: [-0.07 + rx * 1.12, 2.47 + ry * 1.12, -0.208], r: 0.0045, m: K });
      }
    }
    for (let i = 0; i < 9; i++) n.push({ t: 'sph', c: [0.27 + (i % 3) * 0.022, 2.04 + i * 0.024, -0.06 + ((i * 5) % 3) * 0.025], r: 0.035 + (i % 2) * 0.01, m: W, k: 0.02, n: [0.012, 50] });
    // her left arm is gone: torn off at the shoulder (Oliver wears it now). A ragged stump wrapped in a
    // bloody bandage, stuffing bursting out of the open end, loose threads hanging off it
    const BU = MAT.hairDark;
    n.push({ t: 'cap', a: [-0.34, 2.74, 0], b: [-0.44, 2.6, -0.01], r: 0.1, r2: 0.088, m: F, k: 0.06, n: fur });
    for (let i = 0; i < 3; i++) n.push({ t: 'tor', c: [-0.39 - i * 0.025, 2.69 - i * 0.04, -0.005], R: 0.088, r: 0.016, rot: [0.15 * (i - 1), 0, 0.95], m: W, k: 0.006, n: [0.004, 50] });
    for (let i = 0; i < 8; i++) { const a = i * 2.4; n.push({ t: 'sph', c: [-0.47 + Math.cos(a) * 0.035, 2.56 + Math.sin(a * 1.3) * 0.03, Math.sin(a) * 0.04], r: 0.03 + (i % 3) * 0.008, m: W, k: 0.012, n: [0.012, 50] }); }
    for (let i = 0; i < 4; i++) n.push({ t: 'cap', a: [-0.45 + i * 0.02, 2.56, -0.04 + i * 0.025], b: [-0.47 + i * 0.03, 2.38 - i * 0.04, -0.05 + i * 0.03], r: 0.004, m: MAT.lining });
    // singed, charred patches spreading onto her side and shoulder
    for (const [x, y, z, r] of [[-0.3, 2.55, -0.12, 0.08], [-0.26, 2.3, 0.1, 0.07], [-0.2, 1.9, -0.15, 0.06], [-0.1, 2.7, 0.15, 0.06]]) n.push({ t: 'sph', c: [x, y, z], r, m: BU, k: 0.03, n: [0.015, 30] });
    // a bandage wrapped round her middle
    for (let i = 0; i < 4; i++) n.push({ t: 'tor', c: [0, 1.78 + i * 0.07, 0.02], R: 0.235 - Math.abs(i - 1.5) * 0.01, r: 0.018, rot: [0.08 * (i % 2 ? 1 : -1), 0, 0.06 * (i - 1.5)], m: W, k: 0.006, n: [0.004, 50] });
    // stitches round the heart and down the front seam
    if (!hg) for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; n.push({ t: 'cap', a: [Math.cos(a) * 0.14, 2.46 + Math.sin(a) * 0.11, -0.2], b: [Math.cos(a) * 0.17, 2.46 + Math.sin(a) * 0.135, -0.19], r: 0.005, m: K }); }
    // long, skinny legs with big soft feet; the left leg is bandaged and the knees are patched
    for (const sx of [-1, 1]) {
      n.push({ t: 'cap', a: [sx * 0.13, 1.62, 0], b: [sx * 0.15, 0.12, 0.02], r: 0.1, r2: 0.082, m: F, k: 0.08, n: fur });
      // long flat yellow felt feet like her hands (no palm patch), stitched toes
      n.push({ t: 'ell', c: [sx * 0.15, 0.065, -0.17], r: [0.11, 0.07, 0.3], m: hg ? MAT.furLight : MAT.paint, k: 0.04, n: [0.004, 40] });
      for (let tz = 0; tz < 3; tz++) n.push({ t: 'cap', a: [sx * 0.15 - 0.05 + tz * 0.05, 0.13, -0.36], b: [sx * 0.15 - 0.05 + tz * 0.05, 0.12, -0.44], r: 0.005, m: MAT.rubber });
      n.push({ t: 'ell', c: [sx * 0.145, 0.86, -0.08], r: [0.075, 0.07, 0.025], m: sx < 0 ? C : hg ? MAT.toyYellow : L, k: 0.01, n: [0.004, 60] });
    }
    for (let i = 0; i < 7; i++) { const y = 0.3 + i * 0.07, x = 0.15 + Math.sin(i * 1.3) * 0.02; n.push({ t: 'cap', a: [x - 0.025, y, -0.08], b: [x + 0.025, y + 0.02, -0.08], r: 0.005, m: MAT.rubber }); if (i) n.push({ t: 'cap', a: [0.15 + Math.sin((i - 1) * 1.3) * 0.02, y - 0.06, -0.085], b: [x, y, -0.085], r: 0.004, m: MAT.lining }); }
    for (let i = 0; i < 8; i++) n.push({ t: 'tor', c: [-0.145, 0.3 + i * 0.075, 0.01], R: 0.095, r: 0.016, rot: [i * 0.3, 0.12 * (i % 2 ? 1 : -1), 0], m: W, k: 0.006, n: [0.004, 50] });
    // a stitched seam round the neck, and dark speckles through the fur
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; n.push({ t: 'cap', a: [Math.cos(a) * 0.085, 2.88, Math.sin(a) * 0.085], b: [Math.cos(a) * 0.085, 2.95, Math.sin(a) * 0.085], r: 0.006, m: MAT.rubber }); }
    // a little teal ribbon bow tied at the throat, its two tails hanging down the chest
    if (!hg) {
      n.push({ t: 'ell', c: [-0.055, 2.86, -0.1], r: [0.05, 0.028, 0.014], rot: [0, 0, 0.35], m: MAT.handTeal, k: 0.006 });
      n.push({ t: 'ell', c: [0.055, 2.86, -0.1], r: [0.05, 0.028, 0.014], rot: [0, 0, -0.35], m: MAT.handTeal, k: 0.006 });
      n.push({ t: 'sph', c: [0, 2.86, -0.105], r: 0.018, m: MAT.handTeal, k: 0.004 });
      n.push({ t: 'cap', a: [-0.01, 2.85, -0.105], b: [-0.04, 2.66, -0.13], r: 0.008, m: MAT.handTeal, k: 0.004 });
      n.push({ t: 'cap', a: [0.01, 2.85, -0.105], b: [0.05, 2.7, -0.13], r: 0.008, m: MAT.handTeal, k: 0.004 });
    } else {
      // his mustard scarf: one loop round the neck, a knot under his chin and two frayed tails down his chest
      const Y = MAT.toyYellow;
      n.push({ t: 'tor', c: [0, 2.8, 0], R: 0.098, r: 0.042, rot: [0, 0.12, 0.05], m: Y, k: 0.012, n: [0.008, 22] });
      n.push({ t: 'sph', c: [0.035, 2.77, -0.125], r: 0.046, m: Y, k: 0.015, n: [0.008, 22] });
      n.push({ t: 'cap', a: [0.045, 2.76, -0.14], b: [0.085, 2.47, -0.21], r: 0.04, r2: 0.034, rot: [0, 0, 0], m: Y, k: 0.02, n: [0.008, 22] });
      n.push({ t: 'cap', a: [0.02, 2.76, -0.14], b: [-0.02, 2.56, -0.205], r: 0.036, r2: 0.03, m: Y, k: 0.02, n: [0.008, 22] });
      for (let i = 0; i < 4; i++) n.push({ t: 'cap', a: [0.065 + i * 0.013, 2.46, -0.212], b: [0.06 + i * 0.016, 2.41 - (i % 2) * 0.02, -0.215], r: 0.008, m: Y, k: 0.004 });
      for (let i = 0; i < 3; i++) n.push({ t: 'cap', a: [-0.035 + i * 0.015, 2.55, -0.206], b: [-0.04 + i * 0.017, 2.51 - (i % 2) * 0.015, -0.21], r: 0.007, m: Y, k: 0.004 });
    }
    // grime and old stains
    for (let k = 0; k < 10; k++) { const a = k * 2.4; n.push({ t: 'sph', c: [Math.sin(a) * 0.27, 1.5 + (k * 0.17) % 1.3, Math.cos(a) * 0.19], r: 0.055, m: MAT.burnt, k: 0.03, n: [0.012, 40] }); }
    // blood soaked through the bandages: dark red blotches on the shoulder wrap, the middle and the leg, and a
    // stain spreading down from the stump
    const BL = MAT.clothWine;
    for (const [x, y, z, r] of [[-0.45, 2.62, -0.05, 0.05], [-0.42, 2.7, 0.04, 0.04], [-0.49, 2.5, -0.06, 0.035], [0.12, 1.86, -0.21, 0.045], [-0.15, 1.95, -0.2, 0.04], [0.2, 1.8, 0.1, 0.04],
      [-0.2, 0.55, -0.08, 0.04], [-0.12, 0.42, -0.1, 0.035], [-0.16, 0.7, 0.07, 0.03], [-0.5, 2.3, -0.08, 0.02]]) n.push({ t: 'sph', c: [x, y, z], r, m: BL, k: 0.015, n: [0.006, 60] });
    // more injuries: a torn gash across the belly with stuffing poking out and crude stitches, a ripped knee
    // spilling stuffing, a stitched tear up the back of the neck, scratches on the chest
    n.push({ t: 'cap', a: [-0.18, 2.12, -0.2], b: [0.05, 2.02, -0.21], r: 0.03, op: 's', k: 0.01, sm: MAT.porcelain });
    for (let i = 0; i < 6; i++) n.push({ t: 'sph', c: [-0.15 + i * 0.04, 2.1 - i * 0.017, -0.2], r: 0.022 + (i % 2) * 0.008, m: MAT.porcelain, k: 0.01, n: [0.01, 60] });
    for (let i = 0; i < 5; i++) { const x = -0.16 + i * 0.05, y = 2.11 - i * 0.02; n.push({ t: 'cap', a: [x, y + 0.035, -0.215], b: [x + 0.01, y - 0.035, -0.215], r: 0.005, m: MAT.rubber }); }
    n.push({ t: 'sph', c: [0.15, 0.86, -0.1], r: 0.045, op: 's', k: 0.01, sm: MAT.porcelain });
    for (let i = 0; i < 4; i++) n.push({ t: 'sph', c: [0.14 + (i % 2) * 0.02, 0.84 + i * 0.012, -0.11], r: 0.022, m: MAT.porcelain, k: 0.008, n: [0.01, 60] });
    for (let i = 0; i < 6; i++) n.push({ t: 'cap', a: [-0.03, 2.62 + i * 0.05, 0.19], b: [0.03, 2.64 + i * 0.05, 0.19], r: 0.004, m: MAT.rubber });
    for (const [x0, y0, x1, y1] of [[0.05, 2.62, 0.2, 2.5], [0.08, 2.58, 0.22, 2.47], [-0.18, 2.3, -0.05, 2.22]]) n.push({ t: 'cap', a: [x0, y0, -0.205], b: [x1, y1, -0.2], r: 0.006, op: 's', sm: BL });
    if (hg) for (const o of n) {
      for (const k of ['c', 'a', 'b']) if (o[k]) o[k] = [-o[k][0], o[k][1], o[k][2]];
      if (o.rot) o.rot = [-o.rot[0], o.rot[1], -o.rot[2]];
    }
    return SDF.mesh(n, hg ? [-0.42, -0.02, -0.42] : [-0.6, -0.02, -0.42], hg ? [0.6, 3.0, 0.42] : [0.42, 3.0, 0.42], 112);
}

// Lovey's head (shared by her plain face and her snarl), and Hugsley's (hg): the same head in his colours, both
// eyes open (the left a button sewn on with a cross of white thread), no lashes, his lips a dark faded wine
function sculptLoveyHead(snarl, hg) {
  const F = -1, K = MAT.rubber, W = MAT.porcelain, RL = hg ? MAT.clothWine : MAT.lining, n = [
    { t: 'ell', c: [0, 0.29, 0.0], r: [0.29, 0.27, 0.2], m: F, n: [0.015, 26] },
    { t: 'ell', c: [0, 0.14, -0.04], r: [0.2, 0.15, 0.16], m: F, k: 0.1, n: [0.012, 26] },
    { t: 'cap', a: [0, 0.12, 0.02], b: [0, -0.02, 0.02], r: 0.11, r2: 0.075, m: F, k: 0.08 },
    // the two pointed tufts at the top corners
    { t: 'cap', a: [-0.17, 0.42, 0.0], b: [-0.31, 0.72, 0.02], r: 0.13, r2: 0.012, m: hg ? F : MAT.hairDark, k: 0.08, n: [0.02, 20] },
    { t: 'cap', a: [0.17, 0.42, 0.0], b: [0.31, 0.72, 0.02], r: 0.13, r2: 0.012, m: F, k: 0.08, n: [0.014, 20] },
    // big round glossy eyes: a white rim round a huge wet black button
    { t: 'sph', c: [-0.075, 0.34, -0.165], r: 0.06, m: W, k: 0.008 },
    { t: 'sph', c: [0.075, 0.34, -0.165], r: 0.06, m: W, k: 0.008 },
    { t: 'sph', c: [0.075, 0.335, -0.19], r: 0.048, m: MAT.screen }
  ];
  if (!hg) {
    // the burnt side of her face: charred, crusted fur over the right half, that eye swollen shut
    n.push({ t: 'ell', c: [-0.17, 0.33, -0.06], r: [0.15, 0.26, 0.15], m: MAT.hairDark, k: 0.03, n: [0.016, 18] });
    n.push({ t: 'ell', c: [-0.075, 0.335, -0.2], r: [0.062, 0.05, 0.03], m: MAT.hairDark, k: 0.015, n: [0.01, 30] });
    n.push({ t: 'cap', a: [-0.12, 0.33, -0.232], b: [-0.03, 0.34, -0.232], r: 0.006, op: 's', sm: MAT.rubber });
  } else {
    // his left eye is open too: a black button, sewn on with a cross of white thread
    n.push({ t: 'sph', c: [-0.075, 0.335, -0.19], r: 0.048, m: MAT.screen });
    n.push({ t: 'cap', a: [-0.1, 0.36, -0.237], b: [-0.05, 0.31, -0.237], r: 0.0045, m: W });
    n.push({ t: 'cap', a: [-0.05, 0.36, -0.237], b: [-0.1, 0.31, -0.237], r: 0.0045, m: W });
  }
  for (const ex of [0.075]) {
    n.push({ t: 'sph', c: [ex - 0.016, 0.352, -0.234], r: 0.009, m: W });
    // three lashes flicking up off the top of each eye
    if (!hg) for (let k = 0; k < 3; k++) { const a = (k - 1) * 0.45 + (ex < 0 ? -0.15 : 0.15); n.push({ t: 'cap', a: [ex + Math.sin(a) * 0.055, 0.34 + Math.cos(a) * 0.055, -0.205], b: [ex + Math.sin(a) * 0.085, 0.34 + Math.cos(a) * 0.088, -0.2], r: 0.006, m: K }); }
  }
  // the smile: thick glossy red sausage lips in a wide U from cheek to cheek, closed over a thin dark line. When she attacks it gapes: the upper lip rises and the lower drops into a huge rounded opening,
  // dark inside, rimmed all round with rows of needle teeth pointing in from both lips
  // calm, it is a weak, lopsided, hurting smile - barely curved, one corner dragged down; open, the full wide U
  const lip = snarl ? (t => [-0.21 + t * 0.42, 0.225 - Math.sin(t * Math.PI) * 0.085, -0.236 + Math.abs(t - 0.5) * 0.16])
    : (t => [-0.19 + t * 0.38, 0.2 - Math.sin(t * Math.PI) * 0.03 - (1 - t) * 0.026, -0.232 + Math.abs(t - 0.5) * 0.14]);
  const upY = t => snarl ? 0.03 + 0.035 * Math.sin(t * Math.PI) : 0.02;
  const dnY = t => snarl ? 0.034 + 0.085 * Math.sin(t * Math.PI) : 0.021;
  // the snarl is a real hollow mouth: the face is carved out behind the lips, dark and deep
  if (snarl) for (let i = 0; i <= 14; i++) {
    const t = i / 14, pm = lip(t), yu = pm[1] + upY(t) - 0.012, yl = pm[1] - dnY(t) + 0.012;
    if (yu <= yl) continue;
    n.push({ t: 'cap', a: [pm[0], yu, pm[2] + 0.035], b: [pm[0], yl, pm[2] + 0.035], r: 0.03, op: 's', k: 0.012, sm: K });
    n.push({ t: 'cap', a: [pm[0] * 0.9, yu - 0.006, pm[2] + 0.075], b: [pm[0] * 0.9, yl + 0.006, pm[2] + 0.075], r: 0.032, op: 's', k: 0.014, sm: K });
  }
  for (let i = 0; i < 14; i++) {
    const t0 = i / 14, t1 = (i + 1) / 14, p0 = lip(t0), p1 = lip(t1);
    n.push({ t: 'cap', a: [p0[0], p0[1] + upY(t0), p0[2]], b: [p1[0], p1[1] + upY(t1), p1[2]], r: snarl ? 0.023 : 0.021, m: RL, k: 0.012 });
    n.push({ t: 'cap', a: [p0[0], p0[1] - dnY(t0), p0[2]], b: [p1[0], p1[1] - dnY(t1), p1[2]], r: snarl ? 0.025 : 0.023, m: RL, k: 0.012 });
    // the dark of her mouth: a thin line when she smiles (when she snarls it is the carved-out hole above)
    if (!snarl) n.push({ t: 'cap', a: [p0[0], p0[1], p0[2] + 0.002], b: [p1[0], p1[1], p1[2] + 0.002], r: 0.009, m: K, k: 0.003 });
  }
  // her calm smile is closed: the lips meet over a thin dark line, no teeth showing - the teeth only show when
  // the mouth opens
  if (snarl) {
    // SHARP teeth all the way round: a ring of big white fangs on the inside of both lips right into the
    // corners, then a second and a third ring set deeper and deeper back in the mouth, every one a long
    // tapering point aimed in at the middle of the mouth (longest in the middle of each row)
    const rows = [[22, 1.0, 0.004, 0.0105, 1.0], [18, 0.86, 0.036, 0.0095, 0.82], [14, 0.72, 0.066, 0.0085, 0.68]];
    for (const [cnt, xs, dz, rb, ls] of rows) {
      for (let i = 0; i < cnt; i++) {
        for (const up of [1, 0]) {
          const t = 0.035 + (i + (up ? 0 : 0.5)) / cnt * 0.93, p = lip(Math.min(0.965, t));
          const yu = p[1] + upY(t) * ls - 0.014, yl = p[1] - dnY(t) * ls + 0.014, gap = yu - yl;
          if (gap < 0.012) continue;
          const len = Math.min(gap * 0.48, (0.02 + 0.03 * Math.sin(t * Math.PI)) * ls), x = p[0] * xs, z = p[2] + dz;
          const y0 = up ? yu : yl, y1 = up ? yu - len : yl + len;
          n.push({ t: 'cap', a: [x, y0, z], b: [x + (0.5 - t) * 0.01, y1, z + 0.006], r: rb, r2: 0.0012, m: W, k: 0.0015 });
        }
      }
    }
  }
  // she is hurt, not happy: the good eye's heavy lid droops half over it (she has no eyebrows), a stitched gash runs down her cheek to the corner of her mouth, and a dark bruise sits
  // under the eye
  n.push({ t: 'ell', c: [0.075, 0.372, -0.2], r: [0.068, 0.034, 0.048], rot: [0, 0, 0.18], m: F, k: 0.006, n: [0.01, 26] });
  n.push({ t: 'ell', c: [0.085, 0.28, -0.205], r: [0.045, 0.02, 0.02], m: MAT.burnt, k: 0.012, n: [0.008, 30] });
  const zs = (x, y) => -0.2 * Math.sqrt(Math.max(0.02, 1 - (x / 0.29) ** 2 - ((y - 0.29) / 0.27) ** 2));
  n.push({ t: 'cap', a: [0.13, 0.32, zs(0.13, 0.32)], b: [0.14, 0.235, zs(0.14, 0.235)], r: 0.0045, op: 's', sm: K });
  for (let i = 0; i < 4; i++) { const y = 0.31 - i * 0.024, x = 0.132 + i * 0.0025, z = zs(x, y) - 0.002; n.push({ t: 'cap', a: [x - 0.013, y + 0.004, z], b: [x + 0.013, y - 0.004, z], r: 0.003, m: K }); }
  // her injuries: a stitched cut over the brow, a torn patch
  for (let i = 0; i < 4; i++) n.push({ t: 'cap', a: [0.11 + i * 0.03, 0.46 - i * 0.012, -0.17], b: [0.12 + i * 0.03, 0.42 - i * 0.012, -0.18], r: 0.004, m: K });
  n.push({ t: 'sph', c: [0.22, 0.24, -0.12], r: 0.035, op: 's', k: 0.01, sm: W, n: [0.012, 40] });
  for (let i = 0; i < 3; i++) n.push({ t: 'sph', c: [0.215 + (i % 2) * 0.012, 0.235 + i * 0.012, -0.13], r: 0.016, m: W, k: 0.008, n: [0.01, 60] });
  return SDF.mesh(n, [-0.48, -0.1, -0.3], [0.48, 0.86, 0.3], 104);

}

// Mr. Morsel's head (his ears are their own pieces, th_ear_l / th_ear_r, so they can move). mouth: 0 = how he rests, his
// lips pressed shut and sewn together from cheek to cheek; 1 = grinning, every tooth out; 2 = the jaw dropped open
function sculptThimbleHead(mouth) {
  const open = mouth === 2, shut = mouth === 0;
  const F = MAT.furTan, R = MAT.hairRed, D = MAT.rubber, Y = MAT.paint, P = MAT.handRose, T = MAT.porcelain, G = MAT.vest, I = MAT.steel;
  // the big shapes: a wide skull, cheeks pushed up by the grin, a broad muzzle and a chin
  const mass = [[0, 0.03, 0, 0.36, 0.29, 0.29], [-0.225, -0.085, -0.13, 0.16, 0.15, 0.155], [0.225, -0.085, -0.13, 0.16, 0.15, 0.155], [0, -0.11, -0.2, 0.27, 0.165, 0.165], [0, -0.235, -0.13, 0.2, 0.1, 0.15]];
  const n = mass.map((q, i) => ({ t: 'ell', c: [q[0], q[1], q[2]], r: [q[3], q[4], q[5]], m: F, k: i ? 0.07 : 0, n: [0.007, 16] }));
  // the front of all that at (x, y)
  const front = (x, y) => Math.min(...mass.map(q => { const u = 1 - ((x - q[0]) / q[3]) ** 2 - ((y - q[1]) / q[4]) ** 2; return u > 0 ? q[2] - q[5] * Math.sqrt(u) : -0.1; }));
  const line = (pts, r, m, off, extra) => { for (let i = 0; i + 1 < pts.length; i++) { const [a, b] = [pts[i], pts[i + 1]]; n.push(Object.assign({ t: 'cap', a: [a[0], a[1], front(a[0], a[1]) - off], b: [b[0], b[1], front(b[0], b[1]) - off], r, m, k: 0.003 }, extra)); } };
  // a wire staple across a seam at (x, y), turned a: the wire, and a pinhole at each end
  const staple = (x, y, a, w, m) => { const c = Math.cos(a) * w, q = Math.sin(a) * w; n.push({ t: 'cap', a: [x - c, y - q, front(x - c, y - q) - 0.012], b: [x + c, y + q, front(x + c, y + q) - 0.012], r: 0.0088, m: m || Y, k: 0.002 }); for (const s of [-1, 1]) n.push({ t: 'sph', c: [x + s * c * 1.2, y + s * q * 1.2, front(x + s * c * 1.2, y + s * q * 1.2)], r: 0.008, op: 's', k: 0.002, sm: D }); };
  // --- the mouth: from cheek to cheek, corners up
  const half = 0.315, my = s => -0.175 + 0.135 * s * s, hh = s => (open ? 0.088 : 0.046) * (1 - 0.72 * s * s), N = 12;
  const Q = []; for (let i = 0; i <= N; i++) Q.push(i / N * 2 - 1);
  if (shut) {
    // two fat rolled lips, the deep dark seam between them, and the thick thread that keeps them together
    const at = (q, dy, off) => { const x = q * half, y = my(q) + dy; return [x, y, front(x, y) - off]; };
    for (let i = 0; i < N; i++) {
      for (const sg of [-1, 1]) n.push({ t: 'cap', a: at(Q[i], sg * 0.023, 0.004), b: at(Q[i + 1], sg * 0.023, 0.004), r: 0.021 + 0.005 * (1 - Q[i] * Q[i]), m: F, k: 0.014, n: [0.003, 40] });
    }
    for (let i = 0; i < N; i++) n.push({ t: 'cap', a: at(Q[i], 0, 0.024), b: at(Q[i + 1], 0, 0.024), r: 0.0115, op: 's', k: 0.006, sm: D });
    for (let i = 0; i < 13; i++) {
      const q = (i / 12 * 2 - 1) * 0.88, w = 0.04 + (i % 3) * 0.005, sl = (i % 2 ? 1 : -1) * 0.007 + q * -0.012, A = at(q, w, 0.012), B = at(q, -w, 0.012), C = at(q, 0, 0.036); A[0] += sl; B[0] -= sl;
      n.push({ t: 'cap', a: A, b: C, r: 0.0088, m: Y, k: 0.002 }, { t: 'cap', a: C, b: B, r: 0.0088, m: Y, k: 0.002 });
    }
  } else {
    for (let i = 0; i < N; i++) { const a = Q[i], b = Q[i + 1], f = q => [q * half, my(q) - (open ? 0.02 : 0) * (1 - q * q), front(q * half, my(q)) + 0.012]; n.push({ t: 'cap', a: f(a), b: f(b), r: hh(a), r2: hh(b), op: 's', k: 0.012, sm: MAT.clothWine }); }
    // the gums behind, and (open) a tongue
    for (let i = 1; i < N; i++) { const q = Q[i], z = front(q * half, my(q)) + 0.05; n.push({ t: 'sph', c: [q * half, my(q) + hh(q) * 0.9, z], r: 0.022, m: MAT.rubberRed, k: 0.01 }); }
    if (open) n.push({ t: 'ell', c: [0.01, -0.235, -0.27], r: [0.1, 0.025, 0.08], m: MAT.rubberRed, k: 0.006 });
    // chunky uneven teeth, two gone from the top row and one from the bottom
    for (let row = 0; row < 2; row++) for (let i = 0; i < (row ? 8 : 9); i++) {
      if ((row === 0 && (i === 2 || i === 6)) || (row === 1 && i === 5)) continue;
      const c = row ? 8 : 9, q = ((i + 0.5) / c * 2 - 1) * 0.86, x = q * half, g = hh(q), j = Math.sin(i * 7.3 + row * 3) * 0.5, th = Math.max(0.012, (open ? 0.026 : g * 0.5) + j * 0.005);
      const y = my(q) + (row ? -1 : 1) * (open ? g - th * 0.8 : g * 0.5) - (open && row ? 0.02 * (1 - q * q) : 0);
      n.push({ t: 'box', c: [x, y, front(x, my(q)) + 0.008 + j * 0.006], h: [half * 0.8 / c, th, 0.016], rr: 0.005, rot: [0, -q * 0.75, j * 0.1], m: (i + row) % 4 === 1 ? Y : T, k: 0.001, n: [0.002, 60] });
    }
    // fat stitched lips round it, and staples holding the corners shut
    for (const sg of [-1, 1]) for (let i = 0; i < N; i++) {
      const f = q => { const y = my(q) + sg * (hh(q) + 0.012) - (open ? 0.02 : 0) * (1 - q * q) * (sg < 0 ? 1.4 : 0.6); return [q * half * 1.02, y, front(q * half * 1.02, y) + 0.001]; };
      n.push({ t: 'cap', a: f(Q[i]), b: f(Q[i + 1]), r: 0.018 + 0.004 * (1 - Q[i] * Q[i]), m: F, k: 0.012, n: [0.003, 40] });
    }
  }
  for (const sx of [-1, 1]) { for (const q of [0.93, 1.03, 1.13]) staple(sx * q * half * 0.97, my(q) + 0.004, Math.PI / 2 - sx * 0.7, 0.026); n.push({ t: 'sph', c: [sx * half * 1.03, my(1.02), front(sx * half * 1.03, my(1.02))], r: 0.014, op: 's', k: 0.008, sm: D }); }
  // laugh lines: a deep crease folded down either cheek
  for (const sx of [-1, 1]) line([[sx * 0.15, 0.0], [sx * 0.24, 0.03], [sx * 0.31, 0.015], [sx * 0.35, -0.05]], 0.011, D, -0.002, { op: 's', k: 0.02, sm: F });
  // --- the seams: down the middle of the face to the lip, on down the chin, and across one cheek
  line([[0.004, 0.29], [0, 0.2], [0.004, 0.1], [0, 0], [0.003, -0.1]], 0.006, D, -0.001, { op: 's', k: 0.006, sm: D });
  for (const y of [0.26, 0.21, 0.16, -0.045, -0.09]) staple(0, y, 0.12 * Math.sin(y * 40), 0.03);
  for (const y of [-0.245, -0.285]) if (!open) staple(0.0, y, 0.1, 0.028);
  line([[0.13, -0.03], [0.2, -0.035], [0.27, -0.02], [0.33, 0.02]], 0.006, D, -0.001, { op: 's', k: 0.005, sm: D });
  for (const [x, y] of [[0.16, -0.032], [0.215, -0.033], [0.27, -0.018]]) staple(x, y, Math.PI / 2 + 0.15, 0.022);
  // the square bolt he has for a nose, its slot, and two small rivets over it
  { const z = front(0, 0.045); n.push({ t: 'box', c: [0, 0.045, z - 0.008], h: [0.033, 0.031, 0.022], rr: 0.005, rot: [0, 0, 0.14], m: MAT.chrome, k: 0.003 }, { t: 'box', c: [0, 0.045, z - 0.032], h: [0.024, 0.006, 0.008], rot: [0, 0, 0.7], op: 's', sm: D }); }
  for (const [x, y] of [[-0.012, 0.115], [0.016, 0.135]]) n.push({ t: 'sph', c: [x, y, front(x, y) - 0.004], r: 0.015, m: MAT.chrome, k: 0.002 });
  // --- the eye: a deep socket with a heavy rim (the glass eye, its lid and the flower are drawn in it)
  { const x = -0.13, y = 0.09, z = front(x, y); n.push({ t: 'sph', c: [x, y, z + 0.005], r: 0.083, op: 's', k: 0.014, sm: D }); for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, b = (i + 1) / 14 * Math.PI * 2, f = u => { const px = x + Math.cos(u) * 0.09, py = y + Math.sin(u) * 0.085; return [px, py, front(px, py) - 0.004]; }; n.push({ t: 'cap', a: f(a), b: f(b), r: 0.0155, m: F, k: 0.009, n: [0.003, 40] }); } }
  // the patch: a domed grey leather cup, creased, white stitches all round, on a strap
  { const x = 0.14, y = 0.095, z = front(x, y), ya = -0.42, r = 0.115; n.push({ t: 'ell', c: [x, y, z + 0.008], r: [r, r * 0.97, 0.05], rot: [0, ya, 0], m: G, k: 0.008, n: [0.003, 22] });
    for (let i = 0; i < 15; i++) { const a = i / 15 * Math.PI * 2, at = (u, q) => { const lx = Math.cos(u) * r * q, ly = Math.sin(u) * r * 0.97 * q, dz = -0.05 * Math.sqrt(Math.max(0, 1 - q * q)) - 0.01; return [x + lx * Math.cos(ya) - dz * Math.sin(ya) * -1, y + ly, z + 0.004 + lx * -Math.sin(ya) + dz * Math.cos(ya)]; }; n.push({ t: 'cap', a: at(a, 0.86), b: at(a + 0.22, 0.86), r: 0.0095, m: MAT.enamel, k: 0.001 }); }
    line([[0.08, 0.16], [0.11, 0.06]], 0.004, D, 0.03, { op: 's', k: 0.006, sm: G }); }
  { const surf = d => { const t = 1 / Math.sqrt((d[0] / 0.36) ** 2 + (d[1] / 0.29) ** 2 + (d[2] / 0.29) ** 2); return [d[0] * t * 1.03, 0.03 + d[1] * t * 1.03, d[2] * t * 1.03]; };
    for (const run of [[[0.8, 0.2, -0.75], [1, 0.42, -0.2], [0.75, 0.5, 0.55], [0.1, 0.4, 1]], [[0.24, 0.62, -0.75], [0.0, 0.95, -0.3], [-0.05, 0.95, 0.35], [0.1, 0.4, 1]]]) {
      const pts = []; for (let i = 0; i + 1 < run.length; i++) for (let k = 0; k < 4; k++) pts.push(surf(run[i].map((v, j) => v + (run[i + 1][j] - v) * k / 4))); pts.push(surf(run[run.length - 1]));
      for (let i = 0; i + 1 < pts.length; i++) n.push({ t: 'cap', a: pts[i], b: pts[i + 1], r: 0.017, m: G, k: 0.004 });
    } }
  // --- hair: a thick red brow over the eye, a thin one over the patch, a tuft tied up on top, and tufts out of the seams
  for (let i = 0; i < 9; i++) { const x = -0.235 + i * 0.026, y = 0.19 + Math.sin(i / 8 * Math.PI) * 0.03; n.push({ t: 'cap', a: [x, y, front(x, y) + 0.004], b: [x - 0.018 + (i % 3) * 0.012, y + 0.04 + (i % 2) * 0.014, front(x, y) - 0.03], r: 0.02, r2: 0.006, m: R, k: 0.012, n: [0.006, 60] }); }
  for (let i = 0; i < 6; i++) { const x = 0.08 + i * 0.03; n.push({ t: 'cap', a: [x, 0.215, front(x, 0.215)], b: [x + 0.012, 0.25, front(x, 0.215) - 0.016], r: 0.014, r2: 0.005, m: R, k: 0.008, n: [0.006, 60] }); }
  n.push({ t: 'cyl', c: [0, 0.315, 0.03], r: 0.045, h: 0.014, m: G, k: 0.004 });
  for (let i = 0; i < 13; i++) { const a = i * 2.4, l = 0.15 + (i % 4) * 0.05, w = 0.05 + (i % 3) * 0.03; n.push({ t: 'cap', a: [Math.cos(a) * 0.02, 0.3, 0.03 + Math.sin(a) * 0.02], b: [Math.cos(a) * w + 0.02, 0.32 + l, 0.05 + Math.sin(a) * w], r: 0.022, r2: 0.005, m: R, k: 0.008, n: [0.006, 60] }); }
  for (let i = 0; i < 30; i++) { const sx = i % 2 ? 1 : -1, k = (i >> 1) / 14, x = sx * (0.335 - 0.15 * k), y = 0.04 - 0.32 * k, z = 0.03 + 0.06 * Math.sin(i * 3); n.push({ t: 'cap', a: [x, y, z], b: [x + sx * (0.03 + 0.012 * (i % 3)), y - 0.045, z + 0.035], r: 0.019, r2: 0.004, m: R, k: 0.012, n: [0.006, 60] }); }
  // --- thirty years of wear: raised pink veins, worn-through holes with stuffing in them, a crooked patch
  line([[-0.33, -0.02], [-0.3, -0.055], [-0.31, -0.1], [-0.27, -0.13]], 0.0095, P, 0.005); line([[-0.3, -0.055], [-0.255, -0.045], [-0.235, -0.07]], 0.008, P, 0.005);
  line([[-0.045, -0.02], [-0.07, -0.05], [-0.06, -0.085]], 0.0085, P, 0.005); line([[-0.07, -0.05], [-0.105, -0.055]], 0.0075, P, 0.005);
  line([[0.3, -0.12], [0.265, -0.1], [0.25, -0.065]], 0.0085, P, 0.005);
  for (const [x, y, r] of [[0.075, -0.055, 0.013], [0.24, -0.09, 0.016], [-0.19, -0.03, 0.012], [-0.05, 0.23, 0.014], [0.33, 0.07, 0.013]]) n.push({ t: 'sph', c: [x, y, front(x, y) - 0.002], r, op: 's', k: 0.005, sm: D });
  return SDF.mesh(n, [-0.5, -0.4, -0.45], [0.5, 0.58, 0.38], 124);
}
// one of his ears, from its root (the origin) out along s x: a big soft pointed ear, pink felt folded inside, its rim
// hemmed with staples and frayed red
function sculptMorselEar(s) {
  const F = MAT.furTan, P = MAT.handRose, R = MAT.hairRed, Y = MAT.paint, X = v => [v[0] * s, v[1], v[2]], n = [
    { t: 'cap', a: X([-0.06, -0.01, 0.0]), b: X([0.05, 0.01, 0.0]), r: 0.075, m: F },
    { t: 'ell', c: X([0.15, 0.035, 0.012]), r: [0.17, 0.135, 0.05], rot: [0, 0, s * 0.3], m: F, k: 0.05, n: [0.006, 22] },
    { t: 'ell', c: X([0.27, 0.1, 0.008]), r: [0.13, 0.09, 0.04], rot: [0, 0, s * 0.55], m: F, k: 0.05, n: [0.006, 22] },
    { t: 'ell', c: X([0.365, 0.175, 0.0]), r: [0.075, 0.042, 0.026], rot: [0, 0, s * 0.72], m: F, k: 0.04 },
    { t: 'ell', c: X([0.15, 0.035, -0.055]), r: [0.125, 0.092, 0.045], rot: [0, 0, s * 0.3], op: 's', k: 0.02, sm: P },
    { t: 'ell', c: X([0.265, 0.1, -0.05]), r: [0.09, 0.055, 0.036], rot: [0, 0, s * 0.55], op: 's', k: 0.02, sm: P },
    { t: 'cap', a: X([0.05, 0.0, -0.012]), b: X([0.27, 0.095, -0.02]), r: 0.021, r2: 0.01, m: P, k: 0.018 },
    { t: 'cap', a: X([0.05, -0.045, -0.014]), b: X([0.2, 0.0, -0.022]), r: 0.016, r2: 0.008, m: P, k: 0.014 }
  ];
  const rim = [[0.02, 0.1], [0.1, 0.155], [0.2, 0.18], [0.29, 0.195], [0.365, 0.21], [0.42, 0.21], [0.39, 0.15], [0.33, 0.07], [0.25, 0.0], [0.16, -0.075], [0.06, -0.09]];
  rim.forEach((q, i) => {
    const o = i < 5 ? [-0.25, 1] : i === 5 ? [1, 0.7] : [0.75, -0.7];
    if (i % 2) n.push({ t: 'cap', a: X([q[0] - o[0] * 0.03, q[1] - o[1] * 0.03, -0.012]), b: X([q[0] + o[0] * 0.03, q[1] + o[1] * 0.03, 0.005]), r: 0.019, r2: 0.004, m: R, k: 0.008, n: [0.006, 60] });
    else n.push({ t: 'cap', a: X([q[0] - o[0] * 0.034, q[1] - o[1] * 0.034, -0.03]), b: X([q[0] - o[0] * 0.004, q[1] - o[1] * 0.004, -0.02]), r: 0.0062, m: Y, k: 0.002 });
  });
  n.push({ t: 'sph', c: X([0.3, 0.05, 0]), r: 0.02, op: 's', k: 0.006, sm: MAT.rubber });   // a moth hole in the edge
  const a = [-0.16, -0.18, -0.1], b = [0.5, 0.28, 0.1]; return s > 0 ? SDF.mesh(n, a, b, 62) : SDF.mesh(n, [-b[0], a[1], a[2]], [-a[0], b[1], b[2]], 62);
}

// Battered harlequin top hat nodes (base at y 0); sewn onto the crown of the Spoolwright's hood (sp_hood)
function hatNodes() {
    // a soft, stuffed jester cap: a gathered crown band and three long tapering tails - teal straight up, gold
    // out to the left, rose out to the right - each stitched from worn canvas with a seam down its length.
    // (the brass bells on the tips are a separate model, sp_bell)
    const RO = MAT.clothWine, TE = MAT.clothTeal, GO = MAT.paint, n = [
      { t: 'ell', c: [0, 0.08, 0.02], r: [0.3, 0.16, 0.28], m: TE, n: [0.006, 24] },
      { t: 'tor', c: [0, 0.0, 0.02], R: 0.29, r: 0.028, m: GO, k: 0.02, n: [0.004, 40] }
    ];
    // only the root of each tail is sewn into the cap: the rest of each tail is a floppy simulated chain
    // (Monster.hatTails), so they swing and flop as he moves
    const stub = (pts, r0, m) => { const a = pts[0], b = pts[1]; n.push({ t: 'cap', a, b: [a[0] + (b[0] - a[0]) * 0.55, a[1] + (b[1] - a[1]) * 0.55, a[2] + (b[2] - a[2]) * 0.55], r: r0 + 0.008, r2: r0 * 0.9, m, k: 0.04, n: [0.006, 26] }); };
    stub(HAT_TIPS.up, 0.15, TE);
    stub(HAT_TIPS.left, 0.14, GO);
    stub(HAT_TIPS.right, 0.14, RO);
    // grime and scorch on the cloth
    for (let k = 0; k < 9; k++) { const a = k * 2.3; n.push({ t: 'sph', c: [Math.sin(a) * 0.27, 0.1 + (k % 3) * 0.05, Math.cos(a) * 0.25], r: 0.035, m: MAT.burnt, k: 0.015, n: [0.01, 40] }); }
    return n;
}
// the three tail centrelines of the jester cap (cap space; the cap sits on the hood's crown)
const HAT_TIPS = {
  // heavy, limp tails: the side ones arc out over the shoulders and droop down past the face, the top one
  // rises and flops over the back of the head
  up: [[0, 0.12, 0.04], [0.02, 0.46, 0.1], [0.06, 0.68, 0.32], [0.1, 0.62, 0.6], [0.14, 0.36, 0.8]],
  left: [[-0.12, 0.1, 0.02], [-0.45, 0.26, -0.02], [-0.76, 0.12, -0.06], [-0.92, -0.25, -0.08], [-0.96, -0.62, -0.1]],
  right: [[0.12, 0.1, 0.02], [0.45, 0.24, -0.02], [0.76, 0.08, -0.06], [0.9, -0.3, -0.08], [0.93, -0.68, -0.1]]
};

// ---------- shared creature parts (pushed into a node list) ----------
// a porcelain doll head: painted eyes with irises, brows, rosy cheeks, a small red mouth, hair cap and curls, a crack
function dollHead(n, x, y, z, r, yaw, hairMat) {
  const P = MAT.porcelain, K = MAT.rubber, s = Math.sin(yaw), c = Math.cos(yaw);
  const at = (lx, ly, lz) => [x + lx * c + lz * s, y + ly, z - lx * s + lz * c];
  n.push({ t: 'sph', c: [x, y, z], r, m: P, k: 0.03, n: [0.002, 40] });
  n.push({ t: 'ell', c: at(0, -r * 0.35, -r * 0.55), r: [r * 0.6, r * 0.5, r * 0.5], m: P, k: r * 0.4 });
  for (const ex of [-1, 1]) {
    n.push({ t: 'sph', c: at(ex * r * 0.36, r * 0.08, -r * 0.84), r: r * 0.2, op: 's', k: r * 0.05, sm: K });
    n.push({ t: 'sph', c: at(ex * r * 0.36, r * 0.08, -r * 0.78), r: r * 0.16, m: P });
    n.push({ t: 'sph', c: at(ex * r * 0.36, r * 0.08, -r * 0.92), r: r * 0.09, m: MAT.screen });
    n.push({ t: 'cap', a: at(ex * r * 0.2, r * 0.32, -r * 0.9), b: at(ex * r * 0.5, r * 0.36, -r * 0.82), r: r * 0.025, m: K });
    n.push({ t: 'ell', c: at(ex * r * 0.48, -r * 0.25, -r * 0.82), r: [r * 0.16, r * 0.1, r * 0.06], m: MAT.lining, k: r * 0.05 });
  }
  n.push({ t: 'ell', c: at(0, -r * 0.45, -r * 0.88), r: [r * 0.13, r * 0.07, r * 0.06], m: MAT.clothWine, k: r * 0.03 });
  n.push({ t: 'ell', c: at(0, r * 0.5, r * 0.18), r: [r * 1.02, r * 0.62, r * 0.98], m: hairMat, k: r * 0.15, n: [0.005, 50] });
  for (const ex of [-1, 1]) n.push({ t: 'cap', a: at(ex * r * 0.85, r * 0.2, 0), b: at(ex * r * 0.95, -r * 0.5, r * 0.2), r: r * 0.16, r2: r * 0.1, m: hairMat, k: r * 0.1, n: [0.004, 60] });
  n.push({ t: 'cap', a: at(-r * 0.5, r * 0.7, -r * 0.6), b: at(-r * 0.1, -r * 0.1, -r * 0.98), r: 0.004, op: 's', sm: K });
}
// a gear: a disc with a hub and square teeth, its axle along 'x', 'y' or 'z'
function gear(n, c, r, axis, m) {
  const rot = axis === 'z' ? [0, Math.PI / 2, 0] : axis === 'x' ? [0, 0, Math.PI / 2] : null, h = r * 0.18;
  n.push(Object.assign({ t: 'cyl', c, r, h, rr: h * 0.4, m }, rot ? { rot } : {}));
  n.push(Object.assign({ t: 'cyl', c, r: r * 0.35, h: h * 1.8, m: MAT.steel }, rot ? { rot } : {}));
  const N = Math.max(8, Math.round(r * 120));
  for (let k = 0; k < N; k++) {
    const a = k / N * Math.PI * 2, u = Math.cos(a) * r * 1.05, v = Math.sin(a) * r * 1.05, tz = r * 0.12;
    const p = axis === 'z' ? [c[0] + u, c[1] + v, c[2]] : axis === 'x' ? [c[0], c[1] + v, c[2] + u] : [c[0] + u, c[1], c[2] + v];
    n.push({ t: 'box', c: p, h: axis === 'z' ? [tz, tz, h] : axis === 'x' ? [h, tz, tz] : [tz, h, tz], rot: axis === 'z' ? [0, 0, a] : axis === 'x' ? [a, 0, 0] : [-a, 0, 0], m });
  }
}
// a cluster of camera lenses in black rubber rims set in brass gears, looking along -z
function lensCluster(n, c, r, m) {
  const L = [[0, 0, 1], [-1.6, 0.6, 0.7], [1.6, 0.5, 0.75], [-0.9, -1.4, 0.6], [1.0, -1.3, 0.65], [0.1, 1.6, 0.55], [-2.3, -0.6, 0.45], [2.3, -0.4, 0.5]];
  gear(n, [c[0], c[1], c[2] + 0.04], r * 2.6, 'z', m);
  for (const [dx, dy, s] of L) {
    const p = [c[0] + dx * r, c[1] + dy * r, c[2]];
    n.push({ t: 'cyl', c: p, r: r * s * 1.25, h: r * 0.35, rr: r * 0.1, rot: [0, Math.PI / 2, 0], m: MAT.rubber });
    n.push({ t: 'sph', c: [p[0], p[1], p[2] - r * 0.25], r: r * s * 0.85, m: MAT.lens });
  }
}
// machine legs splayed round a body: hip drum, piston thigh with a coil spring, knee gear, shin, a toy wheel
function wheeledLegs(n, count, hipR, hipY, reach) {
  const S = MAT.rustIron, C = MAT.copper, K = MAT.rubber;
  for (let k = 0; k < count; k++) {
    const a = (k + 0.5) / count * Math.PI * 2, x = Math.sin(a), z = Math.cos(a);
    const hip = [x * hipR, hipY, z * hipR], knee = [x * reach * 0.72, hipY + 0.05, z * reach * 0.72], foot = [x * reach, 0.13, z * reach];
    n.push({ t: 'sph', c: hip, r: 0.06, m: S });
    n.push({ t: 'cap', a: hip, b: knee, r: 0.035, m: S });
    for (let i = 0; i < 5; i++) { const q = 0.2 + i * 0.13; n.push({ t: 'tor', c: [hip[0] + (knee[0] - hip[0]) * q, hip[1] + 0.07, hip[2] + (knee[2] - hip[2]) * q], R: 0.03, r: 0.007, rot: [0, -a, Math.PI / 2], m: C }); }
    n.push({ t: 'cyl', c: knee, r: 0.07, h: 0.025, rot: [0, -a, Math.PI / 2], m: C });
    n.push({ t: 'cap', a: knee, b: foot, r: 0.03, m: S });
    n.push({ t: 'cap', a: [knee[0], knee[1] - 0.05, knee[2]], b: [foot[0] * 0.95, 0.3, foot[2] * 0.95], r: 0.012, m: MAT.steel });
    n.push({ t: 'cyl', c: [foot[0], 0.1, foot[2]], r: 0.1, h: 0.035, rr: 0.01, rot: [0, -a, Math.PI / 2], m: K });
    n.push({ t: 'cyl', c: [foot[0], 0.1, foot[2]], r: 0.045, h: 0.045, rot: [0, -a, Math.PI / 2], m: S });
  }
}
// plush animals fused into the heaps: a monkey face, a rubber duck, a crocodile and a shark (head + snout)
function plushMonkey(n, c, r) {
  n.push({ t: 'sph', c, r, m: MAT.burnt, k: 0.02, n: [0.006, 40] });
  n.push({ t: 'ell', c: [c[0], c[1] - r * 0.2, c[2] - r * 0.7], r: [r * 0.6, r * 0.45, r * 0.35], m: MAT.canvas, k: 0.02 });
  for (const sx of [-1, 1]) { n.push({ t: 'sph', c: [c[0] + sx * r * 1.0, c[1] + r * 0.1, c[2]], r: r * 0.35, m: MAT.canvas, k: 0.01 }); n.push({ t: 'sph', c: [c[0] + sx * r * 0.32, c[1] + r * 0.2, c[2] - r * 0.85], r: r * 0.12, m: MAT.screen }); }
}
function plushDuck(n, c, r) {
  n.push({ t: 'sph', c, r, m: MAT.paint, k: 0.02 });
  n.push({ t: 'ell', c: [c[0], c[1] - r * 0.2, c[2] - r * 1.0], r: [r * 0.55, r * 0.18, r * 0.5], m: MAT.copper, k: 0.02 });
  for (const sx of [-1, 1]) n.push({ t: 'sph', c: [c[0] + sx * r * 0.42, c[1] + r * 0.3, c[2] - r * 0.78], r: r * 0.13, m: MAT.screen });
}
function plushCroc(n, c, r, yaw) {
  const s = Math.sin(yaw), co = Math.cos(yaw), at = (lx, ly, lz) => [c[0] + lx * co + lz * s, c[1] + ly, c[2] - lx * s + lz * co];
  n.push({ t: 'ell', c: at(0, 0, 0), r: [r * 0.9, r * 0.7, r * 1.0], m: MAT.handTeal, k: 0.03, n: [0.008, 30] });
  n.push({ t: 'ell', c: at(0, -r * 0.1, -r * 1.6), r: [r * 0.6, r * 0.38, r * 1.1], m: MAT.handTeal, k: 0.06, n: [0.008, 30] });
  for (const sx of [-1, 1]) { n.push({ t: 'sph', c: at(sx * r * 0.4, r * 0.55, -r * 0.4), r: r * 0.22, m: MAT.porcelain, k: 0.01 }); n.push({ t: 'sph', c: at(sx * r * 0.42, r * 0.6, -r * 0.58), r: r * 0.1, m: MAT.screen }); }
  for (let i = 0; i < 6; i++) for (const sx of [-1, 1]) n.push({ t: 'cap', a: at(sx * r * 0.5, -r * 0.3, -r * (0.9 + i * 0.25)), b: at(sx * r * 0.52, -r * 0.48, -r * (0.92 + i * 0.25)), r: r * 0.05, r2: r * 0.01, m: MAT.porcelain });
}
function plushShark(n, c, r, yaw) {
  const s = Math.sin(yaw), co = Math.cos(yaw), at = (lx, ly, lz) => [c[0] + lx * co + lz * s, c[1] + ly, c[2] - lx * s + lz * co];
  n.push({ t: 'ell', c: at(0, 0, 0), r: [r * 0.8, r * 0.75, r * 1.4], m: MAT.steel, k: 0.03, n: [0.004, 30] });
  n.push({ t: 'ell', c: at(0, -r * 0.35, -r * 0.6), r: [r * 0.7, r * 0.35, r * 0.9], m: MAT.furLight, k: 0.03 });
  n.push({ t: 'ell', c: at(0, r * 0.85, r * 0.1), r: [r * 0.12, r * 0.5, r * 0.4], rot: [-0.4, 0, 0], m: MAT.steel, k: 0.02 });
  n.push({ t: 'ell', c: at(0, -r * 0.3, -r * 1.1), r: [r * 0.5, r * 0.12, r * 0.25], op: 's', k: 0.01, sm: MAT.rubber });
  for (let i = 0; i < 7; i++) { const lx = (i - 3) * r * 0.13; n.push({ t: 'cap', a: at(lx, -r * 0.22, -r * (1.12 - Math.abs(i - 3) * 0.04)), b: at(lx, -r * 0.33, -r * (1.12 - Math.abs(i - 3) * 0.04)), r: r * 0.035, r2: r * 0.005, m: MAT.porcelain }); }
  for (const sx of [-1, 1]) n.push({ t: 'sph', c: at(sx * r * 0.55, r * 0.15, -r * 0.75), r: r * 0.1, m: MAT.screen });
}

// ---------- character models ----------
// HARD SURFACES: clean moulded and turned parts, for things a sculpt makes too soft. Everything is a loft: a
// rounded rectangle (w and h are half sizes, r its corner radius; w = h = r is a circle) carried through a list of
// stations from back to front, closed at the ends you ask for. Edges sharper than about 40 degrees stay sharp.
// Local axes: the loft runs toward -z; `at` turns it (o: where its origin goes, d: the way it runs).
class HardMesh {
  constructor() { this.v = []; this.i = []; }
  frame(o, d) {
    const l = Math.hypot(d[0], d[1], d[2]), D = [d[0] / l, d[1] / l, d[2] / l], q = Math.abs(D[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
    const dot = q[0] * D[0] + q[1] * D[1] + q[2] * D[2], Y = [q[0] - D[0] * dot, q[1] - D[1] * dot, q[2] - D[2] * dot], yl = Math.hypot(Y[0], Y[1], Y[2]);
    for (let k = 0; k < 3; k++) Y[k] /= yl;
    return { o, D, Y, X: [D[1] * Y[2] - D[2] * Y[1], D[2] * Y[0] - D[0] * Y[2], D[0] * Y[1] - D[1] * Y[0]] };
  }
  vert(F, x, y, z, nx, ny, nz, m) {
    if (F) {
      const { o, X, Y, D } = F, px = o[0] + X[0] * x + Y[0] * y - D[0] * z, py = o[1] + X[1] * x + Y[1] * y - D[1] * z, pz = o[2] + X[2] * x + Y[2] * y - D[2] * z;
      const ax = X[0] * nx + Y[0] * ny - D[0] * nz, ay = X[1] * nx + Y[1] * ny - D[1] * nz, az = X[2] * nx + Y[2] * ny - D[2] * nz;
      this.v.push(px, py, pz, ax, ay, az, m);
    } else this.v.push(x, y, z, nx, ny, nz, m);
    return this.v.length / 7 - 1;
  }
  tri(a, b, c) {
    const v = this.v, A = a * 7, B = b * 7, C = c * 7, ux = v[B] - v[A], uy = v[B + 1] - v[A + 1], uz = v[B + 2] - v[A + 2], wx = v[C] - v[A], wy = v[C + 1] - v[A + 1], wz = v[C + 2] - v[A + 2];
    const gx = uy * wz - uz * wy, gy = uz * wx - ux * wz, gz = ux * wy - uy * wx;
    if (gx * gx + gy * gy + gz * gz < 1e-16) return;
    if (gx * (v[A + 3] + v[B + 3] + v[C + 3]) + gy * (v[A + 4] + v[B + 4] + v[C + 4]) + gz * (v[A + 5] + v[B + 5] + v[C + 5]) >= 0) this.i.push(a, b, c); else this.i.push(a, c, b);
  }
  // st: [z, w, h, r, x, y] each; o: { m, n (steps a corner), a, b (cap the back / the front), F }
  loft(st, o) {
    const n = o.n || 5, m = o.m === undefined ? -1 : o.m, F = o.F || null, N = 4 * (n + 1), ring = s => {
      const [z, w, h, r0, x, y] = s, r = Math.min(r0, w, h), out = [];
      for (let c = 0; c < 4; c++) for (let j = 0; j <= n; j++) {
        const a = (c + j / n) * Math.PI / 2, ca = Math.cos(a), sa = Math.sin(a), qx = c === 0 || c === 3 ? 1 : -1, qy = c < 2 ? 1 : -1;
        out.push([(x || 0) + qx * (w - r) + ca * r, (y || 0) + qy * (h - r) + sa * r, z, ca, sa]);
      }
      return out;
    };
    const R = st.map(ring), nrm = [];
    for (let i = 0; i + 1 < R.length; i++) nrm.push(R[i].map((p, k) => { const q = R[i + 1][k], dr = (q[0] - p[0]) * p[3] + (q[1] - p[1]) * p[4], dz = q[2] - p[2], l = Math.hypot(dr, dz) || 1; return [-dz / l, dr / l]; }));
    const mix = (i, j, k) => { const p = nrm[i][k], q = nrm[j] && nrm[j][k]; if (!q || p[0] * q[0] + p[1] * q[1] < 0.77) return p; const x = p[0] + q[0], y = p[1] + q[1], l = Math.hypot(x, y); return [x / l, y / l]; };
    for (let i = 0; i + 1 < R.length; i++) {
      const base = this.v.length / 7;
      for (const [e, j] of [[i, i - 1], [i + 1, i + 1]]) for (let k = 0; k < N; k++) { const p = R[e][k], q = mix(i, j, k); this.vert(F, p[0], p[1], p[2], p[3] * q[0], p[4] * q[0], q[1], m); }
      for (let k = 0; k < N; k++) { const k1 = (k + 1) % N; this.tri(base + k, base + k1, base + N + k1); this.tri(base + k, base + N + k1, base + N + k); }
    }
    for (const [on, e, nz] of [[o.a, 0, 1], [o.b, R.length - 1, -1]]) if (on) {
      const s = st[e], c0 = this.vert(F, s[4] || 0, s[5] || 0, s[0], 0, 0, nz, m), base = this.v.length / 7;
      for (const p of R[e]) this.vert(F, p[0], p[1], p[2], 0, 0, nz, m);
      for (let k = 0; k < N; k++) this.tri(c0, base + k, base + (k + 1) % N);
    }
    return this;
  }
  // a block with bevelled edges (c: centre, h: half sizes)
  block(c, h, bv, m, r) {
    const [x, y, z] = c, [w, q, d] = h;
    return this.loft([[z + d, w - bv, q - bv, r || bv, x, y], [z + d - bv, w, q, r || bv, x, y], [z - d + bv, w, q, r || bv, x, y], [z - d, w - bv, q - bv, r || bv, x, y]], { m, n: r ? 4 : 1, a: true, b: true });
  }
  // a turned part: [how far along d, radius] from its foot
  turn(o, d, prof, m, n) { return this.loft(prof.map(([t, r]) => [-t, r, r, r]), { m, n: n || 5, F: this.frame(o, d), a: true, b: true }); }
  rod(a, b, r, m, r2) { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; return this.turn(a, d, [[0, r], [Math.hypot(d[0], d[1], d[2]), r2 || r]], m, 2); }
  ball(c, r, m) { const p = []; for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI; p.push([r - Math.cos(a) * r, Math.max(1e-4, Math.sin(a) * r)]); } return this.turn([c[0], c[1] - r, c[2]], [0, 1, 0], p, m, 3); }
  // (flip: the other way round, left for right)
  finish(flip) {
    if (flip) { for (let i = 0; i < this.v.length; i += 7) { this.v[i] *= -1; this.v[i + 3] *= -1; } for (let i = 0; i < this.i.length; i += 3) { const t = this.i[i]; this.i[i] = this.i[i + 1]; this.i[i + 1] = t; } }
    const vertices = new Float32Array(this.v); return { vertices, indices: this.v.length / 7 > 65535 ? new Uint32Array(this.i) : new Uint16Array(this.i) };
  }
}

// AN OLD PORTABLE TELEVISION (x right, y up from the surface it stands on, z back). TV: where the picture sits and
// how big it is (4:3, on the tube's curved glass). Two meshes: the case, tinted per set (moulded plastic, or
// veneer): a front shell, a seam, a back shell that steps down over the tube to its neck, vent slots, a folding
// handle; and the trim: the deep black mask round the glass with its corners rounded over the picture, a chrome
// bead, a metal panel with two tuning dials, three small knobs and the speaker, rubber feet, and the rabbit
// ears - two chrome telescopes, each on its own hinge, standing out of a weighted base that sits on the case.
// (Both are laid out with the controls at +x and flipped as they are finished: they belong on the viewer's right.)
const TV = { x: 0.075, y: 0.32, z: -0.294, w: 0.51, h: 0.3825, bulge: 0.026, W: 0.39, H: 0.285, cy: 0.32 };
// SIX KINDS OF SET, so no two rooms have the same one. For each: where its picture sits (x, y, z of the glass's
// edge, w, h), its two meshes, what its case is made of, the colours it came in, and its power lamp
const TVS = [
  // 0: the two-dial portable with rabbit ears
  { ...TV, id: 'tv0', mat: 'plastic', led: [-0.332, 0.282, -0.3375], shells: [[0.52, 0.48, 0.4], [0.36, 0.27, 0.22], [0.47, 0.46, 0.42]] },
  // 1: a 1950s wooden cabinet on four legs, a cloth-fronted speaker under the glass
  { x: 0, y: 0.446, z: -0.262, w: 0.46, h: 0.345, id: 'tv1', mat: 'wood', trim: 0.8, cream: 1, led: [0, 0.158, -0.3135], shells: [[1.5, 0.92, 0.6], [0.95, 0.62, 0.45], [1.7, 1.25, 0.85]] },
  // 2: a 1960s space-age pod on a pedestal
  { x: 0, y: 0.372, z: -0.262, w: 0.42, h: 0.315, id: 'tv2', mat: 'plastic', led: [-0.075, 0.1815, -0.3145], shells: [[0.62, 0.2, 0.055], [0.62, 0.57, 0.45], [0.13, 0.27, 0.26]] },
  // 3: a small 1980s cube, push-buttons and a loop aerial
  { x: 0, y: 0.342, z: -0.288, w: 0.46, h: 0.345, id: 'tv3', mat: 'plastic', led: [0.222, 0.05, -0.3385], shells: [[0.42, 0.055, 0.045], [0.2, 0.2, 0.21], [0.55, 0.53, 0.47]] },
  // 4: a steel security monitor under a glare hood
  { x: 0, y: 0.33, z: -0.252, w: 0.5, h: 0.375, id: 'tv4', mat: 'paintMetal', led: [-0.245, 0.068, -0.3085], shells: [[0.32, 0.36, 0.33], [0.42, 0.42, 0.4], [0.2, 0.23, 0.26]] },
  // 5: a big black stereo set, a speaker down each side
  { x: 0, y: 0.332, z: -0.288, w: 0.56, h: 0.42, id: 'tv5', mat: 'plastic', led: [-0.395, 0.066, -0.3385], shells: [[0.075, 0.075, 0.08], [0.3, 0.29, 0.28], [0.12, 0.095, 0.08]] }
];
// the top of the back shell at depth z
const tvTop = z => TV.cy + 0.272 - (z + 0.18) / 0.37 * 0.008;
function meshTVCase() {
  const M = new HardMesh(), c = TV.cy, S = (z, w, h, r, x, y) => [z, w, h, r, x || 0, c + (y || 0)];
  M.loft([
    S(0.45, 0.118, 0.098, 0.03, -0.03, -0.01), S(0.442, 0.132, 0.112, 0.034, -0.03, -0.01), S(0.375, 0.152, 0.132, 0.036, -0.03, -0.01),
    S(0.366, 0.232, 0.188, 0.045, -0.025, -0.008), S(0.35, 0.248, 0.202, 0.05, -0.025, -0.008), S(0.215, 0.322, 0.243, 0.05, -0.012),
    S(0.205, 0.345, 0.256, 0.046, -0.004), S(0.19, 0.355, 0.264, 0.044), S(-0.18, 0.366, 0.272, 0.042),
    S(-0.183, 0.358, 0.264, 0.04), S(-0.197, 0.358, 0.264, 0.04), S(-0.2, 0.383, 0.279, 0.044), S(-0.208, 0.39, 0.285, 0.046),
    S(-0.31, 0.39, 0.285, 0.046), S(-0.323, 0.3875, 0.2825, 0.045), S(-0.332, 0.381, 0.276, 0.042), S(-0.336, 0.372, 0.267, 0.038), S(-0.336, 0.366, 0.261, 0.034),
    S(-0.31, 0.364, 0.259, 0.032)
  ], { m: -1, n: 6, a: true });
  // the plate the trim is set into
  M.loft([S(-0.3, 0.366, 0.261, 0.03), S(-0.302, 0.02, 0.02, 0.01, 0.3)], { m: MAT.rubber, n: 2 });
  // the control panel's painted metal face
  M.block([0.278, c, -0.322], [0.079, 0.25, 0.015], 0.003, MAT.paintMetal, 0.012);
  // vent slots: across the top behind the handle, and up both sides
  for (let i = 0; i < 9; i++) { const z = 0.165 - i * 0.017; if (z > 0.115 || z < 0.02) for (const x of [-0.19, 0.19]) M.block([x, tvTop(z) - 0.004, z], [0.075, 0.0048, 0.0032], 0.0008, MAT.rubber); }
  for (const s of [-1, 1]) for (let i = 0; i < 11; i++) { const z = 0.15 - i * 0.02; M.block([s * (0.3555 + (0.15 - z) / 0.37 * 0.011), c + 0.02, z], [0.0014, 0.11, 0.0035], 0.0006, MAT.rubber); }
  for (let i = 0; i < 6; i++) M.block([-0.03, c - 0.075 + i * 0.026, 0.4508], [0.07, 0.0045, 0.0012], 0.0005, MAT.rubber);
  // the handle, folded down into its two brackets
  const hy = tvTop(-0.12);
  for (const s of [-1, 1]) { M.block([s * 0.15, hy + 0.007, -0.12], [0.016, 0.011, 0.017], 0.004, -1); M.rod([s * 0.134, hy + 0.012, -0.12], [s * 0.128, hy + 0.012, -0.12], 0.006, MAT.steel); }
  M.loft([[0.13, 0.012, 0.0055, 0.0055], [0.122, 0.014, 0.0075, 0.007], [-0.122, 0.014, 0.0075, 0.007], [-0.13, 0.012, 0.0055, 0.0055]], { m: MAT.rubber, n: 4, a: true, b: true, F: M.frame([0, hy + 0.0125, -0.12], [1, 0, 0]) });
  return M.finish(true);
}
function meshTVTrim() {
  const M = new HardMesh(), c = TV.cy, K = MAT.rubber, C = MAT.chrome, sx = -TV.x, S = (z, w, h, r) => [z, w, h, r, sx, c];
  // the mask: a flat lip, then a deep curve in to the glass
  M.loft([S(-0.3, 0.268, 0.25, 0.026), S(-0.338, 0.268, 0.25, 0.026), S(-0.3425, 0.265, 0.247, 0.025), S(-0.344, 0.261, 0.243, 0.024),
    S(-0.344, 0.2555, 0.206, 0.05), S(-0.3415, 0.253, 0.2, 0.052), S(-0.332, 0.249, 0.19, 0.053), S(-0.318, 0.2445, 0.182, 0.052), S(-0.3, 0.242, 0.179, 0.05), S(-0.27, 0.242, 0.179, 0.05)], { m: K, n: 7 });
  M.loft([S(-0.342, 0.2585, 0.2115, 0.052), S(-0.3458, 0.258, 0.211, 0.052), S(-0.3458, 0.256, 0.2085, 0.052), S(-0.342, 0.2555, 0.208, 0.052)], { m: C, n: 7 });
  // the maker's plate under the glass
  M.block([sx, c - 0.228, -0.3445], [0.042, 0.0075, 0.0015], 0.0008, C, 0.002); M.block([sx, c - 0.228, -0.346], [0.034, 0.0028, 0.0006], 0.0003, K);
  // the control panel
  const px = 0.278, z = -0.337;
  for (const [y, R, r, tk] of [[c + 0.168, 0.056, 0.034, 12], [c + 0.045, 0.043, 0.025, 9]]) {
    M.turn([px, y, z + 0.001], [0, 0, -1], [[0, R], [0.004, R], [0.0055, R - 0.002]], K, 7);
    M.turn([px, y, z - 0.0035], [0, 0, -1], [[0, R - 0.004], [0.0028, R - 0.004]], C, 7); M.turn([px, y, z - 0.004], [0, 0, -1], [[0, R - 0.0062], [0.003, R - 0.0062]], K, 7);
    for (let i = 0; i < tk; i++) { const a = i / tk * Math.PI * 2 + 0.26, q = (R + r) / 2 - 0.002; const F = [px + Math.cos(a) * q, y + Math.sin(a) * q, z - 0.0068]; M.rod([F[0] - Math.cos(a) * 0.0032, F[1] - Math.sin(a) * 0.0032, F[2]], [F[0] + Math.cos(a) * 0.0032, F[1] + Math.sin(a) * 0.0032, F[2]], 0.0011, MAT.porcelain); }
    // the knob: a skirt, a waist, and the bar you turn it by, with its white pointer
    M.turn([px, y, z - 0.005], [0, 0, -1], [[0, r], [0.007, r * 0.96], [0.009, r * 0.9], [0.0095, r * 0.7], [0.012, r * 0.68]], K, 7);
    const a = tk === 12 ? 0.9 : 2.3, ca = Math.cos(a), sa = Math.sin(a), F = M.frame([px, y, z - 0.011], [0, 0, -1]), bar = [];
    for (const [t, w, h] of [[0, r * 0.2, r * 0.86], [0.012, r * 0.17, r * 0.82], [0.0145, r * 0.12, r * 0.77]]) bar.push([-t, w, h, r * 0.1]);
    F.X = [ca, sa, 0]; F.Y = [-sa, ca, 0]; M.loft(bar, { m: K, n: 2, b: true, F });
    M.rod([px - sa * r * 0.35, y + ca * r * 0.35, z - 0.0255], [px - sa * r * 0.72, y + ca * r * 0.72, z - 0.0255], 0.0012, MAT.porcelain);
  }
  for (const x of [-0.042, 0, 0.042]) { M.turn([px + x, c - 0.038, z + 0.001], [0, 0, -1], [[0, 0.0145], [0.003, 0.014]], C, 4); M.turn([px + x, c - 0.038, z - 0.002], [0, 0, -1], [[0, 0.0105], [0.012, 0.0095], [0.0135, 0.008]], K, 4); }
  // the speaker: a dark recess behind thin louvres, in a chrome frame
  M.block([px, c - 0.15, z - 0.0002], [0.064, 0.081, 0.001], 0.0005, K, 0.006);
  for (let i = 0; i < 12; i++) M.block([px, c - 0.2222 + i * 0.0131, z - 0.0032], [0.061, 0.0028, 0.0032], 0.001, MAT.steel);
  for (const s of [-1, 1]) { M.block([px + s * 0.065, c - 0.15, z - 0.003], [0.002, 0.083, 0.004], 0.0008, C); M.block([px, c - 0.15 + s * 0.082, z - 0.003], [0.067, 0.002, 0.004], 0.0008, C); }
  // feet
  for (const x of [-0.3, 0.3]) for (const fz of [-0.27, 0.13]) M.turn([x, 0, fz], [0, 1, 0], [[0, 0.02], [0.006, 0.024], [0.06, 0.028]], K, 4);
  // the rabbit ears: a weighted base on four pads, sat flat on the case; a hinge each side; the rods in three draws
  const bz = 0.0675, by = tvTop(bz);
  M.turn([0, by - 0.003, bz], [0, 1, 0], [[0, 0.05], [0.008, 0.052], [0.014, 0.05], [0.022, 0.042], [0.029, 0.028], [0.032, 0.016]], K, 7);
  M.turn([0, by + 0.0035, bz], [0, 1, 0], [[0, 0.0525], [0.0022, 0.0525]], C, 7);
  for (const s of [-1, 1]) {
    const o = [s * 0.019, by + 0.03, bz], an = s < 0 ? 0.62 : 0.5, d = [s * Math.sin(an), Math.cos(an), s < 0 ? 0.1 : 0.2], at = t => [o[0] + d[0] * t, o[1] + d[1] * t, o[2] + d[2] * t];
    M.turn([o[0], by + 0.016, bz], [0, 1, 0], [[0, 0.0085], [0.013, 0.0075]], C, 3); M.ball(o, 0.0088, C);
    const L = s < 0 ? [0.15, 0.285, 0.4] : [0.15, 0.27, 0.33];
    M.rod(at(0.004), at(0.02), 0.0056, K); M.rod(at(0.018), at(L[0]), 0.0042, C); M.rod(at(L[0] - 0.004), at(L[0]), 0.0049, C);
    M.rod(at(L[0] - 0.002), at(L[1]), 0.003, C); M.rod(at(L[1] - 0.004), at(L[1]), 0.0037, C); M.rod(at(L[1] - 0.002), at(L[2]), 0.002, C); M.ball(at(L[2]), 0.0044, C);
  }
  // its flat lead, back over the edge of the case and down to the terminals
  const w = [[0.012, by + 0.006, bz + 0.046], [0.02, by + 0.004, bz + 0.09], [0.03, tvTop(0.185) + 0.004, 0.185], [0.034, c + 0.244, 0.215], [0.03, c + 0.196, 0.352], [0.02, c + 0.15, 0.386], [0.0, c + 0.105, 0.42]];
  for (let i = 0; i + 1 < w.length; i++) M.rod(w[i], w[i + 1], 0.0034, K);
  return M.finish(true);
}
// the deep black surround of a picture tube: a flat lip out to [ow, oh, or], then a curve in to the glass, and a bright
// bead round the opening. T: the set (its picture); zf: how far forward its face stands
function tvMask(M, T, zf, ow, oh, or, bead, m) {
  const K = m === undefined ? MAT.rubber : m, hw = T.w / 2, hh = T.h / 2, S = (z, w, h, r) => [z, w, h, r, -T.x, T.y], g = T.z - 0.006;
  M.loft([S(zf + 0.045, ow, oh, or), S(zf + 0.006, ow, oh, or), S(zf + 0.0015, ow - 0.003, oh - 0.003, or - 0.002), S(zf, ow - 0.007, oh - 0.007, or - 0.004),
    S(zf, hw + 0.001, hh + 0.014, 0.05), S(zf + 0.0025, hw - 0.002, hh + 0.008, 0.052), S(lerp(zf, g, 0.27), hw - 0.006, hh - 0.001, 0.053), S(lerp(zf, g, 0.6), hw - 0.01, hh - 0.009, 0.052), S(g, hw - 0.013, hh - 0.012, 0.05), S(g + 0.03, hw - 0.013, hh - 0.012, 0.05)], { m: K, n: 7 });
  if (bead) M.loft([S(zf + 0.002, hw + 0.0042, hh + 0.0195, 0.052), S(zf - 0.0018, hw + 0.0037, hh + 0.019, 0.052), S(zf - 0.0018, hw + 0.0015, hh + 0.0165, 0.052), S(zf + 0.002, hw + 0.001, hh + 0.016, 0.052)], { m: bead, n: 7 });
}
// a knob on the face at z: a bright skirt, the grip, its pointer turned to angle a
function tvKnob(M, x, y, z, r, a, m1, m2) {
  M.turn([x, y, z], [0, 0, -1], [[0, r], [0.003, r], [0.0042, r * 0.95]], m1, 5); M.turn([x, y, z - 0.003], [0, 0, -1], [[0, r * 0.74], [0.012, r * 0.68], [0.0145, r * 0.58]], m2, 5);
  M.rod([x - Math.sin(a) * r * 0.12, y + Math.cos(a) * r * 0.12, z - 0.0175], [x - Math.sin(a) * r * 0.5, y + Math.cos(a) * r * 0.5, z - 0.0175], r * 0.06, MAT.porcelain);
}
// 1: veneer over a square cabinet, brass, speaker cloth behind thin brass rails, splayed legs in brass shoes
function meshTV1Case() {
  const M = new HardMesh(), c = 0.392, S = (z, w, h, r, y) => [z, w, h, r, 0, c + (y || 0)];
  M.loft([S(0.24, 0.335, 0.243, 0.022), S(0.236, 0.342, 0.25, 0.026), S(-0.3, 0.348, 0.254, 0.028), S(-0.312, 0.346, 0.252, 0.027), S(-0.318, 0.34, 0.246, 0.024), S(-0.318, 0.331, 0.237, 0.018), S(-0.3, 0.329, 0.235, 0.017)], { m: -1, n: 6 });
  M.loft([S(-0.302, 0.33, 0.236, 0.017), [-0.302, 0.286, 0.179, 0.026, 0, TVS[1].y], [-0.27, 0.286, 0.179, 0.026, 0, TVS[1].y]], { m: -1, n: 6 });
  // the pressed-board back over the tube, its vents
  M.loft([S(0.4, 0.1, 0.085, 0.02), S(0.394, 0.108, 0.092, 0.024), S(0.33, 0.12, 0.104, 0.026), S(0.322, 0.2, 0.15, 0.03), S(0.31, 0.212, 0.162, 0.036), S(0.234, 0.27, 0.2, 0.04), S(0.234, 0.336, 0.244, 0.02)], { m: MAT.burnt, n: 5, a: true });
  for (const x of [-0.29, 0.29]) for (let i = 0; i < 7; i++) M.block([x, c - 0.12 + i * 0.03, 0.2342], [0.028, 0.006, 0.0014], 0.0005, MAT.rubber);
  for (const x of [-0.27, 0.27]) for (const z of [-0.235, 0.17]) {
    const t = [x, 0.142, z], f = [x * 1.16, 0.004, z + (z < 0 ? -0.03 : 0.03)];
    M.turn(t, [f[0] - t[0], f[1] - t[1], f[2] - t[2]], [[0, 0.021], [0.1, 0.0135]], -1, 4); const q = V3.dist(t, f), d = [(f[0] - t[0]) / q, (f[1] - t[1]) / q, (f[2] - t[2]) / q], a = k => [t[0] + d[0] * k, t[1] + d[1] * k, t[2] + d[2] * k];
    M.turn(a(0.098), d, [[0, 0.0142], [0.036, 0.0108], [q - 0.098, 0.0112]], MAT.copper, 4);
  }
  return M.finish(true);
}
function meshTV1Trim() {
  const M = new HardMesh(), T = TVS[1], K = MAT.rubber, B = MAT.copper, zf = -0.313, gy = 0.2;
  tvMask(M, T, zf, 0.292, 0.185, 0.03, B, MAT.plastic);
  // the speaker cloth and its brass rails
  M.block([0, gy, -0.3045], [0.2, 0.038, 0.003], 0.001, MAT.canvas); for (let i = 0; i < 17; i++) M.block([-0.192 + i * 0.024, gy, -0.31], [0.0022, 0.038, 0.004], 0.001, B);
  for (const s of [-1, 1]) M.block([0, gy + s * 0.04, -0.3095], [0.204, 0.0028, 0.0055], 0.001, B);
  tvKnob(M, -0.262, gy, -0.303, 0.03, 0.8, B, K); tvKnob(M, 0.262, gy, -0.303, 0.03, -1.4, B, K);
  // the maker's script plate on the rail
  M.block([0, 0.158 + 0.0815, -0.3118], [0.05, 0.006, 0.002], 0.0008, B, 0.003);
  return M.finish(true);
}
// 2: a moulded pod, round at the back, its face a dark visor; a turned pedestal; one telescopic aerial
function meshTV2Case() {
  const M = new HardMesh(), c = 0.372, st = [];
  for (let i = 0; i <= 13; i++) { const a = i / 13 * Math.PI / 2, k = Math.sin(a), z = 0.31 - (1 - Math.cos(a)) * 0.4; st.push([z, Math.max(0.004, 0.33 * Math.pow(k, 0.86)), Math.max(0.004, 0.272 * Math.pow(k, 0.86)), Math.max(0.004, 0.272 * Math.pow(k, 0.86) * lerp(1, 0.68, k)), 0, c]); }
  for (const [z, w, h, r] of [[-0.18, 0.333, 0.274, 0.18], [-0.27, 0.326, 0.267, 0.172], [-0.306, 0.314, 0.256, 0.162], [-0.324, 0.302, 0.245, 0.153], [-0.33, 0.29, 0.234, 0.144], [-0.326, 0.279, 0.224, 0.135], [-0.312, 0.273, 0.219, 0.13], [-0.27, 0.27, 0.216, 0.128]]) st.push([z, w, h, r, 0, c]);
  M.loft(st, { m: -1, n: 11, a: true });
  // the seam round its middle, and the pedestal
  M.loft([[-0.1, 0.3315, 0.2735, 0.183, 0, c], [-0.1, 0.3352, 0.277, 0.186, 0, c], [-0.106, 0.3352, 0.277, 0.186, 0, c], [-0.106, 0.3315, 0.2735, 0.183, 0, c]], { m: MAT.rubber, n: 11 });
  M.turn([0, 0, -0.03], [0, 1, 0], [[0, 0.178], [0.006, 0.184], [0.014, 0.181], [0.022, 0.16], [0.032, 0.118], [0.048, 0.084], [0.07, 0.072], [0.092, 0.078], [0.108, 0.1], [0.12, 0.13]], -1, 9);
  M.turn([0, 0.066, -0.03], [0, 1, 0], [[0, 0.0755], [0.008, 0.0755]], MAT.chrome, 9);
  for (let i = 0; i < 7; i++) M.block([0, c + 0.06 - i * 0.02, 0.299 - Math.abs(i - 3) * 0.0035], [0.06, 0.004, 0.0035], 0.001, MAT.rubber);
  return M.finish(true);
}
function meshTV2Trim() {
  const M = new HardMesh(), T = TVS[2], C = MAT.chrome, K = MAT.rubber, zf = -0.314;
  tvMask(M, T, zf, 0.274, 0.22, 0.131, C);
  for (const [x, r] of [[-0.03, 0.0095], [0.0, 0.0095], [0.03, 0.0095]]) { M.turn([x, T.y - 0.1905, zf + 0.001], [0, 0, -1], [[0, r], [0.005, r], [0.0065, r * 0.8]], C, 4); }
  M.turn([0.09, T.y - 0.1865, zf + 0.001], [0, 0, -1], [[0, 0.0125], [0.004, 0.012], [0.012, 0.0095], [0.0135, 0.0075]], C, 5);
  // the aerial, folded out of a socket on the crown
  const o = [0.09, T.y + 0.254, 0.02], d = [0.42, 0.88, 0.22], at = t => [o[0] + d[0] * t, o[1] + d[1] * t, o[2] + d[2] * t];
  M.turn([0.09, T.y + 0.24, 0.02], [0.1, 1, 0], [[0, 0.02], [0.012, 0.018], [0.018, 0.011]], C, 5); M.ball([o[0], o[1] + 0.006, o[2]], 0.0095, C);
  M.rod(at(0.01), at(0.03), 0.006, K); M.rod(at(0.028), at(0.15), 0.0044, C); M.rod(at(0.148), at(0.27), 0.0032, C); M.rod(at(0.268), at(0.37), 0.0021, C); M.ball(at(0.37), 0.0046, C);
  return M.finish(true);
}
// 3: a cube: its glass nearly fills the face; a row of station buttons, one dial; a carrying slot; a loop aerial
function meshTV3Case() {
  const M = new HardMesh(), c = 0.288, S = (z, w, h, r, y) => [z, w, h, r, 0, c + (y || 0)];
  M.loft([S(0.35, 0.13, 0.12, 0.03, -0.03), S(0.342, 0.142, 0.132, 0.034, -0.03), S(0.27, 0.158, 0.148, 0.038, -0.028), S(0.258, 0.236, 0.212, 0.044, -0.02), S(0.24, 0.25, 0.226, 0.05, -0.018), S(0.1, 0.288, 0.264, 0.046, -0.002),
    S(0.085, 0.292, 0.268, 0.04), S(0.082, 0.286, 0.262, 0.038), S(0.072, 0.286, 0.262, 0.038), S(0.069, 0.294, 0.27, 0.04), S(-0.315, 0.298, 0.274, 0.04), S(-0.33, 0.295, 0.271, 0.038), S(-0.338, 0.287, 0.263, 0.032), S(-0.338, 0.276, 0.252, 0.026), S(-0.33, 0.274, 0.25, 0.025)], { m: -1, n: 6, a: true });
  M.loft([S(-0.331, 0.276, 0.252, 0.025), [-0.331, 0.256, 0.188, 0.024, 0, TVS[3].y], [-0.3, 0.256, 0.188, 0.024, 0, TVS[3].y]], { m: -1, n: 4 });
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) M.block([s * 0.2952, c + 0.03, 0.02 - i * 0.02], [0.0024, 0.1, 0.0045], 0.0006, MAT.rubber);
  for (let i = 0; i < 6; i++) M.block([0, c - 0.09 + i * 0.024, 0.3508], [0.09, 0.0045, 0.0012], 0.0005, MAT.rubber);
  // the carrying slot across the top, its bar level with the case
  M.block([0, c + 0.2725, -0.12], [0.13, 0.003, 0.034], 0.001, MAT.rubber, 0.02); M.loft([[0.13, 0.01, 0.006, 0.006], [-0.13, 0.01, 0.006, 0.006]], { m: -1, n: 4, F: M.frame([0, c + 0.2775, -0.12], [1, 0, 0]) });
  for (const x of [-0.22, 0.22]) for (const z of [-0.26, 0.03]) M.turn([x, 0, z], [0, 1, 0], [[0, 0.018], [0.005, 0.021], [0.03, 0.023]], MAT.rubber, 4);
  return M.finish(true);
}
function meshTV3Trim() {
  const M = new HardMesh(), T = TVS[3], C = MAT.chrome, K = MAT.rubber, zf = -0.341, top = 0.288 + 0.272;
  tvMask(M, T, zf, 0.262, 0.194, 0.028, 0);
  // the strip of controls under the glass
  M.block([0, 0.086, -0.334], [0.262, 0.05, 0.004], 0.0015, K, 0.008); M.block([0, 0.1345, -0.3385], [0.262, 0.0016, 0.0015], 0.0005, C);
  for (let i = 0; i < 8; i++) { const x = -0.236 + i * 0.034; M.block([x, 0.092, -0.3415], [0.0135, 0.019, 0.0055 - (i === 2 ? 0.0035 : 0)], 0.002, i === 2 ? MAT.porcelain : C, 0.003); M.block([x, 0.0615, -0.3383], [0.008, 0.0022, 0.0005], 0.0002, MAT.porcelain); }
  tvKnob(M, 0.112, 0.088, -0.338, 0.03, 2.2, C, K); for (let i = 0; i < 11; i++) { const a = -2.3 + i * 0.46; M.rod([0.112 + Math.sin(a) * 0.034, 0.088 + Math.cos(a) * 0.034, -0.3384], [0.112 + Math.sin(a) * 0.039, 0.088 + Math.cos(a) * 0.039, -0.3384], 0.0009, MAT.porcelain); }
  for (let i = 0; i < 6; i++) M.block([0.208, 0.068 + i * 0.0092, -0.3385], [0.038, 0.0026, 0.0014], 0.0005, C);
  // the loop: a stub in the top, a spring clip, and the ring of flat strip
  M.block([0, top + 0.009, 0.02], [0.034, 0.013, 0.02], 0.004, K); M.rod([0, top + 0.016, 0.02], [0, top + 0.045, 0.02], 0.0055, K);
  const R = 0.088, cy = top + 0.045 + R; for (let i = 0; i < 40; i++) { const a = -Math.PI / 2 + 0.09 + i / 40 * (Math.PI * 2 - 0.18), b = -Math.PI / 2 + 0.09 + (i + 1) / 40 * (Math.PI * 2 - 0.18); for (const z of [0.016, 0.02, 0.024]) M.rod([Math.cos(a) * R, cy + Math.sin(a) * R, z], [Math.cos(b) * R, cy + Math.sin(b) * R, z], 0.0026, C); }
  return M.finish(true);
}
// 4: folded steel: a glare hood, screws, rack handles, four knobs and a switch, sockets at the back
function meshTV4Case() {
  const M = new HardMesh(), c = 0.284, S = (z, w, h, r, y) => [z, w, h, r, 0, c + (y || 0)];
  M.loft([S(0.38, 0.29, 0.252, 0.006), S(0.376, 0.296, 0.258, 0.008), S(-0.292, 0.296, 0.258, 0.008), S(-0.296, 0.293, 0.255, 0.006)], { m: -1, n: 2, a: true });
  // the front panel, thicker than the box behind it
  M.loft([S(-0.288, 0.32, 0.268, 0.01), S(-0.302, 0.32, 0.268, 0.01), S(-0.306, 0.316, 0.264, 0.008), [-0.306, 0.262, 0.2, 0.016, 0, TVS[4].y], [-0.27, 0.262, 0.2, 0.016, 0, TVS[4].y]], { m: -1, n: 3 });
  // the hood: a lid and two cheeks cut back at the bottom
  M.block([0, T4y(1) + 0.034, -0.336], [0.29, 0.0022, 0.036], 0.0006, -1); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const d = 0.036 * (1 - i * 0.14); M.block([s * 0.288, T4y(1) + 0.008 - i * 0.05, -0.3 - d], [0.0022, 0.0252, d], 0.0005, -1); }
  for (const s of [-1, 1]) for (let r = 0; r < 2; r++) for (let i = 0; i < 12; i++) M.block([s * 0.2963, c + 0.05 - r * 0.13, 0.31 - i * 0.026], [0.0012, 0.05, 0.0055], 0.0005, MAT.rubber);
  for (let i = 0; i < 12; i++) for (const x of [-0.14, 0.14]) M.block([x, c + 0.2583, 0.31 - i * 0.026], [0.11, 0.0012, 0.0055], 0.0005, MAT.rubber);
  for (const x of [-0.24, 0.24]) for (const z of [-0.24, 0.32]) M.turn([x, 0, z], [0, 1, 0], [[0, 0.02], [0.004, 0.0225], [0.028, 0.0225]], MAT.rubber, 4);
  return M.finish(true);
}
function T4y(top) { return TVS[4].y + (top ? TVS[4].h / 2 : -TVS[4].h / 2); }
function meshTV4Trim() {
  const M = new HardMesh(), T = TVS[4], C = MAT.chrome, K = MAT.rubber, zf = -0.3085;
  tvMask(M, T, zf, 0.268, 0.206, 0.02, 0);
  for (const s of [-1, 1]) {
    // the pull handles and the screws that hold the panel
    M.rod([s * 0.303, 0.44, -0.304], [s * 0.303, 0.44, -0.338], 0.0055, C); M.rod([s * 0.303, 0.2, -0.304], [s * 0.303, 0.2, -0.338], 0.0055, C); M.rod([s * 0.303, 0.1945, -0.338], [s * 0.303, 0.4455, -0.338], 0.0055, C);
    for (const y of [0.04, 0.53]) { M.turn([s * 0.305, y, -0.3055], [0, 0, -1], [[0, 0.0078], [0.002, 0.0072], [0.0032, 0.005]], C, 4); M.block([s * 0.305, y, -0.309], [0.005, 0.0009, 0.0005], 0.0002, K); }
  }
  // the engraved strip, four trimmer knobs, the switch in its guard
  M.block([0.0, 0.0685, -0.307], [0.13, 0.031, 0.0012], 0.0005, K, 0.003); for (let i = 0; i < 4; i++) { const x = -0.099 + i * 0.066; tvKnob(M, x, 0.074, -0.308, 0.0165, 0.5 + i * 1.7, C, K); M.block([x, 0.0465, -0.3084], [0.016, 0.0018, 0.0004], 0.0002, MAT.porcelain); }
  M.block([-0.185, 0.068, -0.3075], [0.036, 0.012, 0.0014], 0.0006, MAT.porcelain, 0.002); M.block([-0.185, 0.068, -0.3091], [0.027, 0.0025, 0.0004], 0.0002, K);
  M.turn([0.18, 0.068, -0.306], [0, 0, -1], [[0, 0.0125], [0.004, 0.0125], [0.006, 0.009]], C, 5); M.rod([0.18, 0.068, -0.311], [0.18, 0.082, -0.329], 0.0032, C, 0.0045);
  // the sockets round the back, a lead still in one of them
  for (let i = 0; i < 3; i++) M.turn([-0.06 + i * 0.06, 0.12, 0.379], [0, 0, 1], [[0, 0.013], [0.004, 0.013], [0.005, 0.0085], [0.02, 0.0085]], C, 4);
  const w = [[0, 0.12, 0.4], [0, 0.118, 0.425], [0.012, 0.085, 0.438], [0.04, 0.03, 0.43], [0.08, 0.006, 0.4], [0.16, 0.005, 0.385]]; for (let i = 0; i + 1 < w.length; i++) M.rod(w[i], w[i + 1], 0.0052, K);
  return M.finish(true);
}
// 5: the last set they bought: wide and black, a slotted speaker down each side, the controls behind a flap
function meshTV5Case() {
  const M = new HardMesh(), c = 0.312, S = (z, w, h, r, y) => [z, w, h, r, 0, c + (y || 0)];
  M.loft([S(0.44, 0.15, 0.12, 0.03, -0.02), S(0.432, 0.162, 0.132, 0.034, -0.02), S(0.35, 0.185, 0.15, 0.04, -0.02), S(0.336, 0.262, 0.2, 0.05, -0.014), S(0.316, 0.28, 0.214, 0.056, -0.012), S(0.06, 0.375, 0.256, 0.05, -0.004), S(0.04, 0.404, 0.266, 0.044),
    S(-0.18, 0.418, 0.272, 0.036), S(-0.183, 0.412, 0.266, 0.034), S(-0.194, 0.412, 0.266, 0.034), S(-0.197, 0.426, 0.276, 0.034), S(-0.316, 0.43, 0.28, 0.034), S(-0.331, 0.427, 0.277, 0.032), S(-0.338, 0.419, 0.269, 0.026), [-0.338, 0.288, 0.227, 0.016, 0, TVS[5].y], [-0.3, 0.288, 0.227, 0.016, 0, TVS[5].y]], { m: -1, n: 6, a: true });
  for (let i = 0; i < 10; i++) M.block([0, c + 0.2745 - i * 0.0007, 0.02 - i * 0.017], [0.27, 0.0022, 0.0045], 0.0006, MAT.rubber);
  for (let i = 0; i < 8; i++) M.block([0, c - 0.1 + i * 0.022, 0.4408], [0.1, 0.004, 0.0012], 0.0005, MAT.rubber);
  // the plinth it swivels on
  M.block([0, 0.012, -0.08], [0.3, 0.012, 0.17], 0.005, MAT.rubber, 0.03); M.block([0, 0.03, -0.08], [0.24, 0.01, 0.13], 0.002, MAT.rubber, 0.03);
  return M.finish(true);
}
function meshTV5Trim() {
  const M = new HardMesh(), T = TVS[5], C = MAT.chrome, K = MAT.rubber, zf = -0.341;
  tvMask(M, T, zf, 0.294, 0.233, 0.02, 0);
  for (const s of [-1, 1]) {
    M.block([s * 0.36, 0.345, -0.336], [0.052, 0.2, 0.0042], 0.0015, K, 0.008);
    for (let i = 0; i < 30; i++) M.block([s * 0.36, 0.158 + i * 0.0129, -0.3418], [0.047, 0.0026, 0.0022], 0.0008, MAT.steel);
    M.block([s * 0.36, 0.555, -0.3405], [0.03, 0.0035, 0.0008], 0.0003, C);
  }
  // under the glass: the flap with its finger notch, a silver badge, the power button and four little keys
  M.block([-0.02, 0.066, -0.3385], [0.19, 0.0195, 0.0018], 0.0008, K, 0.004); M.block([-0.02, 0.0475, -0.3408], [0.022, 0.003, 0.0012], 0.0005, MAT.steel, 0.002);
  M.block([-0.02, 0.0685, -0.3405], [0.042, 0.0068, 0.0009], 0.0004, C, 0.002); M.block([-0.02, 0.0685, -0.3415], [0.033, 0.0022, 0.0004], 0.0002, K);
  M.block([0.352, 0.066, -0.341], [0.026, 0.0125, 0.0045], 0.002, K, 0.004); M.block([0.352, 0.066, -0.3458], [0.0014, 0.0065, 0.0004], 0.0002, C);
  for (let i = 0; i < 4; i++) M.block([0.206 + i * 0.03, 0.066, -0.34], [0.0105, 0.0072, 0.0035], 0.0014, K, 0.002);
  return M.finish(true);
}
// a bare studio monitor, its glass 0.56 across at z = 0 (the Ward's heaps): the same construction, no controls
function meshMonitor() {
  const M = new HardMesh(), C = -1, w = 0.28, h = 0.21, S = (z, a, b, r, y) => [z, a, b, r, 0, y || 0];
  M.loft([S(0.6, 0.09, 0.075, 0.02, -0.02), S(0.592, 0.1, 0.085, 0.024, -0.02), S(0.5, 0.115, 0.1, 0.026, -0.02), S(0.49, 0.165, 0.135, 0.03, -0.015), S(0.475, 0.178, 0.148, 0.034, -0.012), S(0.24, 0.262, 0.2, 0.036),
    S(0.228, 0.284, 0.216, 0.034), S(0.1, 0.292, 0.224, 0.03), S(0.097, 0.286, 0.218, 0.03), S(0.085, 0.286, 0.218, 0.03), S(0.082, 0.307, 0.239, 0.032), S(0.076, 0.312, 0.244, 0.034),
    S(-0.004, 0.312, 0.244, 0.034), S(-0.014, 0.309, 0.241, 0.032), S(-0.018, 0.303, 0.235, 0.028), S(-0.018, w + 0.008, h + 0.008, 0.024), S(-0.015, w + 0.002, h + 0.002, 0.028), S(-0.006, w - 0.003, h - 0.003, 0.03), S(0.01, w - 0.005, h - 0.005, 0.03)], { m: C, n: 5, a: true });
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) M.block([s * 0.2885, 0.01, 0.21 - i * 0.018], [0.0022, 0.12, 0.0032], 0.0006, MAT.rubber);
  for (let i = 0; i < 6; i++) M.block([0, 0.2205, 0.21 - i * 0.018], [0.16, 0.0025, 0.0032], 0.0006, MAT.rubber);
  for (let i = 0; i < 4; i++) M.turn([0.18 + i * 0.026, -h - 0.02, -0.017], [0, 0, -1], [[0, 0.007], [0.006, 0.0062]], MAT.rubber, 3);
  return M.finish();
}
// the chasm's rock (and A Better Place's crags): stacked lumps, each knocked about by noise, a ledge stepping in
// up its side
function chasmRockNodes() {
  const K = MAT.rock;
  return [
    { t: 'ell', c: [0, 0.35, 0], r: [0.95, 0.5, 0.85], m: K, n: [0.07, 3.2] },
    { t: 'ell', c: [0.12, 0.85, -0.05], r: [0.72, 0.45, 0.66], m: K, k: 0.12, n: [0.06, 4.1] },
    { t: 'ell', c: [-0.08, 1.3, 0.06], r: [0.55, 0.42, 0.52], m: K, k: 0.1, n: [0.05, 5.3] },
    { t: 'ell', c: [0.05, 1.72, -0.02], r: [0.36, 0.3, 0.34], m: K, k: 0.08, n: [0.04, 6.7] },
    { t: 'ell', c: [0.62, 0.6, 0.3], r: [0.4, 0.5, 0.38], m: K, k: 0.1, n: [0.05, 5] },
    { t: 'ell', c: [-0.55, 1.0, -0.35], r: [0.35, 0.4, 0.32], m: K, k: 0.1, n: [0.04, 6] },
    { t: 'box', c: [0.4, 1.12, 0.1], h: [0.3, 0.05, 0.4], rot: [0.4, 0, 0.12], m: K, k: 0.06, n: [0.03, 7] }
  ];
}

// a broken slab of bedrock (about 1 wide, 2 tall, 0.6 deep): blocky, split along flat faces, the top sheared off
// at an angle and chips knocked out of its edges, with a fine grain of noise - stone that has cracked, not
// lumps that have been piled (the squeeze cracks are lined with it)
function cragSlabNodes() {
  const K = MAT.rock;
  return [
    { t: 'box', c: [0, 0.95, 0], h: [0.42, 0.95, 0.26], rr: 0.02, rot: [0.06, 0.04, 0.03], m: K, n: [0.018, 6.5] },
    { t: 'box', c: [0.17, 0.52, 0.08], h: [0.3, 0.52, 0.24], rr: 0.02, rot: [0.3, 0.1, -0.08], m: K, k: 0.03, n: [0.016, 7.3] },
    { t: 'box', c: [-0.12, 1.42, -0.04], h: [0.32, 0.5, 0.22], rr: 0.02, rot: [-0.25, -0.06, 0.12], m: K, k: 0.03, n: [0.016, 8.1] },
    { t: 'box', c: [0.36, 2.06, 0], h: [0.5, 0.3, 0.6], rot: [0, 0, 0.55], op: 's', sm: K, k: 0.015 },
    { t: 'box', c: [-0.46, 1.96, 0], h: [0.4, 0.25, 0.6], rot: [0, 0, -0.7], op: 's', sm: K, k: 0.015 },
    { t: 'box', c: [0.43, 1.1, 0.3], h: [0.15, 0.4, 0.15], rot: [0.7, 0, 0.3], op: 's', sm: K, k: 0.015 },
    { t: 'box', c: [-0.46, 0.62, 0.28], h: [0.12, 0.3, 0.14], rot: [-0.6, 0.2, 0], op: 's', sm: K, k: 0.015 },
    { t: 'box', c: [0.05, 1.5, 0.33], h: [0.3, 0.12, 0.1], rot: [0.2, 0.5, 0.15], op: 's', sm: K, k: 0.015 }
  ];
}

const SCULPTS = {
  tv0_case: () => meshTVCase(), tv0_trim: () => meshTVTrim(),
  tv1_case: () => meshTV1Case(), tv1_trim: () => meshTV1Trim(),
  tv2_case: () => meshTV2Case(), tv2_trim: () => meshTV2Trim(),
  tv3_case: () => meshTV3Case(), tv3_trim: () => meshTV3Trim(),
  tv4_case: () => meshTV4Case(), tv4_trim: () => meshTV4Trim(),
  tv5_case: () => meshTV5Case(), tv5_trim: () => meshTV5Trim(),
  tv_monitor: () => meshMonitor(),
  gasmask: () => {
    // a worn old-style respirator: a bulbous brick-red rubber hood, two
    // big round CLEAR lenses in thick raised rims (open right through: the dark band you see in them is the strap), a ribbed blue rubber snout ending in a round blue valve
    // ring, and two fat yellow filter canisters angled forward and out beside the snout, each capped in blue
    // with concentric grooves; black straps round the back. (x across, y up, -z out of the face) Nothing on it
    // glows: the canisters are a worn ochre paint
    const RB = MAT.rubberRed, BL = MAT.rubberBlue, Y = MAT.paint, K = MAT.rubber, X = Math.PI / 2, n = [
      { t: 'ell', c: [0, 0.01, 0], r: [0.118, 0.155, 0.11], m: RB, n: [0.0007, 22] },
      { t: 'ell', c: [0, -0.07, -0.035], r: [0.082, 0.09, 0.085], m: RB, k: 0.045, n: [0.0007, 22] },
      { t: 'ell', c: [0, 0.015, 0.045], r: [0.1, 0.132, 0.088], op: 's', k: 0.01, sm: K },          // hollow back (walls ~2 cm thick)
      // thick raised lens rims and the lens holes
      { t: 'tor', c: [-0.054, 0.04, -0.097], R: 0.046, r: 0.0145, rot: [0, X, 0], m: RB, k: 0.012 },
      { t: 'tor', c: [0.054, 0.04, -0.097], R: 0.046, r: 0.0145, rot: [0, X, 0], m: RB, k: 0.012 },
      // the lens openings go right through the shell: the glass is clear, so you see out of (and into) the mask;
      // their walls are the hood's own rubber (the dark edge is drawMask's steel ring)
      { t: 'cyl', c: [-0.054, 0.04, -0.075], r: 0.039, h: 0.06, rot: [0, X, 0], op: 's', k: 0.003, sm: RB },
      { t: 'cyl', c: [0.054, 0.04, -0.075], r: 0.039, h: 0.06, rot: [0, X, 0], op: 's', k: 0.003, sm: RB },
      // the blue snout: a collar out of the chin, ribs stepping down toward a fat round valve ring
      { t: 'cyl', c: [0, -0.08, -0.112], r: 0.047, h: 0.026, rot: [0, X, 0], rr: 0.01, m: BL, k: 0.02 },
      { t: 'cyl', c: [0, -0.08, -0.172], r: 0.017, h: 0.02, rot: [0, X, 0], op: 's', k: 0.004, sm: K },
      // black straps round the back of the head and under the jaw
      { t: 'tor', c: [0, 0.03, 0.02], R: 0.119, r: 0.009, rot: [0.25, 0, 0], m: K, k: 0.002 },
      { t: 'tor', c: [0, -0.06, 0.03], R: 0.1, r: 0.008, rot: [-0.35, 0, 0], m: K, k: 0.002 }
    ];
    for (let i = 0; i < 4; i++) n.push({ t: 'tor', c: [0, -0.08, -0.125 - i * 0.011], R: 0.044 - i * 0.0035, r: 0.0078, rot: [0, X, 0], m: BL, k: 0.003 });
    n.push({ t: 'tor', c: [0, -0.08, -0.172], R: 0.024, r: 0.0095, rot: [0, X, 0], m: BL, k: 0.004 });
    // the two yellow canisters, set low beside the snout and turned forward-and-out, blue grooved caps
    for (const sx of [-1, 1]) {
      const ax = sx * 0.78, az = -0.62, cx = sx * 0.112, cy = -0.1, cz = -0.1, yaw = Math.atan2(ax, az);
      const at = k => [cx + ax * k, cy, cz + az * k];
      n.push({ t: 'cyl', c: at(0), r: 0.056, h: 0.042, rr: 0.008, rot: [yaw, X, 0], m: Y, k: 0.006, n: [0.0008, 40] });   // a tight seam, so the red/yellow edge stays clean
      n.push({ t: 'cyl', c: at(0.047), r: 0.057, h: 0.008, rr: 0.004, rot: [yaw, X, 0], m: BL, k: 0.003 });
      for (let i = 0; i < 4; i++) n.push({ t: 'tor', c: at(0.056), R: 0.011 + i * 0.011, r: 0.0026, rot: [yaw, X, 0], op: 's', sm: K });
    }
    return SDF.mesh(n, [-0.22, -0.21, -0.22], [0.22, 0.18, 0.17], 112);
  },
  // (restored: the chapter-select toys, the VHS tape, the VCR and the brass key had dropped out of this table)
  card_rabbit: () => {
    const T = MAT.handTeal, S = MAT.steel, P = MAT.porcelain, K = MAT.rubber, R = MAT.handRose, U = MAT.rustIron, n = [
      { t: 'ell', c: [0, 0.82, 0], r: [0.3, 0.38, 0.26], m: T, n: [0.003, 30] },
      { t: 'ell', c: [0, 0.78, -0.17], r: [0.2, 0.25, 0.12], m: P, k: 0.03 },                       // belly plate
      { t: 'sph', c: [0.06, 0.7, -0.28], r: 0.05, op: 's', k: 0.02, sm: P },                           // a dent
      { t: 'tor', c: [0, 1.1, 0], R: 0.22, r: 0.02, m: S, k: 0.01 },                                   // neck collar
      { t: 'ell', c: [0, 1.4, -0.02], r: [0.26, 0.24, 0.24], m: T, k: 0.05, n: [0.003, 30] },
      { t: 'ell', c: [0, 1.33, -0.2], r: [0.13, 0.09, 0.09], m: P, k: 0.04 },                        // muzzle
      { t: 'sph', c: [0, 1.38, -0.29], r: 0.035, m: R, k: 0.01 },                                      // nose
      { t: 'box', c: [-0.022, 1.26, -0.27], h: [0.018, 0.03, 0.01], rr: 0.005, m: P, k: 0.003 },       // buck teeth
      { t: 'box', c: [0.022, 1.26, -0.27], h: [0.018, 0.03, 0.01], rr: 0.005, m: P, k: 0.003 },
      { t: 'sph', c: [-0.105, 1.47, -0.18], r: 0.07, op: 's', k: 0.01, sm: K },
      { t: 'sph', c: [0.105, 1.47, -0.18], r: 0.07, op: 's', k: 0.01, sm: K },
      { t: 'sph', c: [-0.105, 1.47, -0.17], r: 0.06, m: K, k: 0.004 },                               // glossy button eyes
      { t: 'sph', c: [0.105, 1.47, -0.17], r: 0.06, m: K, k: 0.004 },
      { t: 'sph', c: [-0.125, 1.5, -0.225], r: 0.014, m: P },
      { t: 'sph', c: [0.085, 1.5, -0.225], r: 0.014, m: P },
      // ears: the left stands straight, the right is bent over halfway up
      { t: 'cap', a: [-0.1, 1.56, 0], b: [-0.14, 2.06, 0.03], r: 0.075, r2: 0.05, m: T, k: 0.04 },
      { t: 'ell', c: [-0.13, 1.82, -0.05], r: [0.035, 0.18, 0.02], m: R, k: 0.01 },
      { t: 'cap', a: [0.1, 1.56, 0], b: [0.13, 1.82, 0.02], r: 0.075, r2: 0.06, m: T, k: 0.04 },
      { t: 'cap', a: [0.13, 1.82, 0.02], b: [0.3, 1.86, -0.08], r: 0.06, r2: 0.045, m: T, k: 0.03 },
      { t: 'ell', c: [0.12, 1.72, -0.055], r: [0.03, 0.1, 0.02], m: R, k: 0.01 },
      // arms with mitten paws, stubby legs with big feet
      { t: 'cap', a: [-0.28, 1.0, 0], b: [-0.36, 0.7, -0.1], r: 0.08, r2: 0.07, m: T, k: 0.04 },
      { t: 'cap', a: [0.28, 1.0, 0], b: [0.38, 0.8, -0.16], r: 0.08, r2: 0.07, m: T, k: 0.04 },
      { t: 'sph', c: [-0.37, 0.64, -0.12], r: 0.085, m: P, k: 0.02 },
      { t: 'sph', c: [0.4, 0.76, -0.2], r: 0.085, m: P, k: 0.02 },
      { t: 'cap', a: [-0.14, 0.5, 0], b: [-0.15, 0.16, -0.02], r: 0.1, m: T, k: 0.04 },
      { t: 'cap', a: [0.14, 0.5, 0], b: [0.15, 0.16, -0.02], r: 0.1, m: T, k: 0.04 },
      { t: 'ell', c: [-0.15, 0.08, -0.08], r: [0.11, 0.08, 0.18], m: P, k: 0.03 },
      { t: 'ell', c: [0.15, 0.08, -0.08], r: [0.11, 0.08, 0.18], m: P, k: 0.03 },
      { t: 'cyl', c: [0, 0.86, 0.27], r: 0.05, h: 0.03, rot: [0, Math.PI / 2, 0], m: S, k: 0.01 }   // key socket
    ];
    // rivets down the side seams and round the head
    for (let i = 0; i < 9; i++) for (const sx of [-1, 1]) { const y = 0.5 + i * 0.07, ry = 1 - ((y - 0.82) / 0.38) ** 2; n.push({ t: 'sph', c: [sx * 0.3 * Math.sqrt(Math.max(0.05, ry)), y, 0], r: 0.014, m: S, k: 0.003 }); }
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; n.push({ t: 'sph', c: [Math.cos(a) * 0.255, 1.4, Math.sin(a) * 0.235 - 0.02], r: 0.012, m: S, k: 0.003 }); }
    // flaking paint: rust patches showing through
    for (const c of [[0.22, 0.95, -0.12], [-0.2, 0.62, -0.14], [0.17, 1.52, -0.12], [-0.25, 1.32, 0.05], [0.1, 0.3, -0.06]]) n.push({ t: 'ell', c, r: [0.05, 0.035, 0.05], m: U, k: 0.006, n: [0.012, 70] });
    return SDF.mesh(n, [-0.46, -0.02, -0.36], [0.46, 2.14, 0.34], 84);
  },
  card_sally: () => {
    const Pk = MAT.handRose, W = MAT.wood, K = MAT.rubber, L = MAT.lining, C = MAT.clothWine, P = MAT.porcelain, n = [
      { t: 'ell', c: [0, 2.78, 0], r: [0.17, 0.21, 0.16], m: Pk, n: [0.002, 40] },
      { t: 'ell', c: [-0.065, 2.8, -0.13], r: [0.05, 0.065, 0.03], m: K, k: 0.01 },
      { t: 'ell', c: [0.065, 2.8, -0.13], r: [0.05, 0.065, 0.03], m: K, k: 0.01 },
      { t: 'sph', c: [-0.08, 2.83, -0.155], r: 0.014, m: P },
      { t: 'sph', c: [0.05, 2.83, -0.155], r: 0.014, m: P },
      { t: 'ell', c: [-0.11, 2.7, -0.12], r: [0.04, 0.025, 0.02], m: L, k: 0.01 },
      { t: 'ell', c: [0.11, 2.7, -0.12], r: [0.04, 0.025, 0.02], m: L, k: 0.01 },
      { t: 'cap', a: [-0.07, 2.66, -0.145], b: [0.07, 2.66, -0.145], r: 0.012, op: 's', k: 0.01, sm: K },  // a thin painted smile
      { t: 'cap', a: [0.02, 2.95, -0.13], b: [0.09, 2.72, -0.15], r: 0.004, op: 's', sm: K, n: [0.004, 90] }, // face crack
      // a little top hat, knocked to one side
      { t: 'cyl', c: [0.07, 3.0, 0.01], r: 0.15, h: 0.012, rot: [0, 0, -0.25], m: C, k: 0.01 },
      { t: 'cyl', c: [0.09, 3.1, 0.01], r: 0.09, h: 0.1, rot: [0, 0, -0.25], m: C, k: 0.01 },
      { t: 'cyl', c: [0.084, 3.06, 0.01], r: 0.093, h: 0.02, rot: [0, 0, -0.25], m: L, k: 0.004 },
      // neck, corset bodice, hips, frilled skirt
      { t: 'cap', a: [0, 2.6, 0], b: [0, 2.45, 0], r: 0.035, m: W },
      { t: 'cap', a: [0, 2.4, 0], b: [0, 1.95, 0], r: 0.12, r2: 0.075, m: C, k: 0.04, n: [0.002, 50] },
      { t: 'ell', c: [0, 1.88, 0], r: [0.13, 0.08, 0.11], m: Pk, k: 0.03 },
      { t: 'tor', c: [0, 1.84, 0], R: 0.17, r: 0.05, m: L, k: 0.02, n: [0.02, 30] },
      { t: 'tor', c: [0, 1.76, 0], R: 0.21, r: 0.045, m: Pk, k: 0.02, n: [0.02, 34] }
    ];
    for (let i = 0; i < 6; i++) n.push({ t: 'tor', c: [0, 1.98 + i * 0.07, 0], R: 0.1 + (i * 0.008), r: 0.006, m: P, k: 0.002 });   // corset laces
    // arms: shoulder ball, long upper arm, elbow ball, long forearm, spindly hand
    for (const sx of [-1, 1]) {
      const sh = [sx * 0.16, 2.38, 0], el = [sx * 0.42, 1.95, -0.05], wr = [sx * 0.6, 1.5, -0.12];
      n.push({ t: 'sph', c: sh, r: 0.05, m: W, k: 0.01 }, { t: 'cap', a: sh, b: el, r: 0.032, m: Pk, k: 0.01 }, { t: 'sph', c: el, r: 0.04, m: W, k: 0.01 },
        { t: 'cap', a: el, b: wr, r: 0.028, m: Pk, k: 0.01 }, { t: 'sph', c: wr, r: 0.035, m: W, k: 0.01 });
      for (let f = 0; f < 3; f++) n.push({ t: 'cap', a: wr, b: [wr[0] + sx * (0.02 + f * 0.025), wr[1] - 0.14, wr[2] - 0.02 + f * 0.02], r: 0.01, r2: 0.006, m: Pk, k: 0.006 });
      // legs: hip ball, thigh, knee ball, shin, then the wooden stilt down to the floor
      const hp = [sx * 0.08, 1.8, 0], kn = [sx * 0.1, 1.2, -0.03], an = [sx * 0.11, 0.72, 0];
      n.push({ t: 'sph', c: hp, r: 0.045, m: W, k: 0.01 }, { t: 'cap', a: hp, b: kn, r: 0.04, r2: 0.032, m: Pk, k: 0.01 }, { t: 'sph', c: kn, r: 0.045, m: W, k: 0.01 },
        { t: 'cap', a: kn, b: an, r: 0.03, r2: 0.025, m: Pk, k: 0.01 }, { t: 'ell', c: [an[0], an[1] - 0.04, an[2] - 0.04], r: [0.04, 0.035, 0.08], m: K, k: 0.01 },
        { t: 'box', c: [sx * 0.11, 0.38, 0], h: [0.03, 0.36, 0.03], rr: 0.01, m: W, k: 0.005 }, { t: 'box', c: [sx * 0.11, 0.73, -0.01], h: [0.05, 0.02, 0.07], rr: 0.01, m: W, k: 0.005 });
    }
    return SDF.mesh(n, [-0.72, -0.02, -0.3], [0.72, 3.22, 0.3], 96);
  },
  card_owl: () => {
    const V = MAT.furViolet, L = MAT.furLight, B = MAT.copper, K = MAT.rubber, C = MAT.canvas, n = [
      { t: 'ell', c: [0, 0.82, 0], r: [0.5, 0.6, 0.45], m: V, n: [0.01, 40] },
      { t: 'ell', c: [0, 1.25, -0.08], r: [0.42, 0.3, 0.36], m: V, k: 0.1, n: [0.01, 40] },
      { t: 'ell', c: [0, 0.72, -0.3], r: [0.3, 0.38, 0.17], m: L, k: 0.05, n: [0.006, 55] },     // belly
      { t: 'ell', c: [0, 1.24, -0.34], r: [0.33, 0.2, 0.1], m: L, k: 0.06 },                      // face disc
      { t: 'cap', a: [0, 1.17, -0.43], b: [0, 1.06, -0.52], r: 0.05, r2: 0.012, m: B, k: 0.02 },   // beak
      // tufted ears
      { t: 'cap', a: [-0.24, 1.42, -0.05], b: [-0.38, 1.72, 0.0], r: 0.08, r2: 0.02, m: V, k: 0.05, n: [0.01, 40] },
      { t: 'cap', a: [0.24, 1.42, -0.05], b: [0.38, 1.72, 0.0], r: 0.08, r2: 0.02, m: V, k: 0.05, n: [0.01, 40] },
      // folded wings
      { t: 'ell', c: [-0.46, 0.85, 0.04], r: [0.12, 0.42, 0.3], rot: [0, 0, -0.15], m: V, k: 0.05, n: [0.012, 35] },
      { t: 'ell', c: [0.46, 0.85, 0.04], r: [0.12, 0.42, 0.3], rot: [0, 0, 0.15], m: V, k: 0.05, n: [0.012, 35] },
      // a stitched canvas patch on the belly and a split seam with stuffing
      { t: 'box', c: [0.12, 0.62, -0.44], h: [0.09, 0.08, 0.02], rr: 0.01, rot: [0, 0, 0.2], m: C, k: 0.01 },
      { t: 'cap', a: [-0.32, 0.42, -0.25], b: [-0.2, 0.3, -0.33], r: 0.03, op: 's', k: 0.01, sm: L },
      { t: 'sph', c: [-0.27, 0.36, -0.3], r: 0.04, m: MAT.porcelain, k: 0.01, n: [0.015, 80] }
    ];
    // brass lantern rims round the eyes (glass drawn separately)
    for (const sx of [-1, 1]) {
      n.push({ t: 'tor', c: [sx * 0.15, 1.26, -0.42], R: 0.1, r: 0.022, rot: [0, Math.PI / 2, 0], m: B, k: 0.01 });
      n.push({ t: 'sph', c: [sx * 0.15, 1.26, -0.4], r: 0.09, op: 's', k: 0.01, sm: K });
      for (let i = 0; i < 3; i++) n.push({ t: 'cap', a: [sx * (0.12 + i * 0.05), 0.24, -0.25], b: [sx * (0.12 + i * 0.06), 0.02, -0.38], r: 0.022, r2: 0.01, m: B, k: 0.01 });
    }
    for (let i = 0; i < 8; i++) n.push({ t: 'cap', a: [0.04 + i * 0.022, 0.71, -0.462], b: [0.05 + i * 0.022, 0.53, -0.462], r: 0.004, m: K });   // stitches
    return SDF.mesh(n, [-0.62, -0.02, -0.56], [0.62, 1.8, 0.48], 84);
  },
  card_dough: () => {
    const D = MAT.furLight, H = MAT.porcelain, A = MAT.porcelain, K = MAT.rubber, W = MAT.wood, n = [
      { t: 'ell', c: [0, 0.6, 0], r: [0.42, 0.5, 0.38], m: D, n: [0.018, 9] },
      { t: 'ell', c: [-0.12, 0.95, -0.05], r: [0.3, 0.25, 0.28], m: D, k: 0.12, n: [0.016, 11] },
      { t: 'ell', c: [0.04, 1.28, -0.03], r: [0.28, 0.25, 0.26], m: D, k: 0.1, n: [0.014, 12] },
      { t: 'ell', c: [0.2, 1.18, -0.06], r: [0.12, 0.1, 0.12], m: D, k: 0.06 },
      // knuckle-pressed dents all over the dough
      { t: 'sph', c: [0.2, 0.55, -0.34], r: 0.05, op: 's', k: 0.03, sm: D }, { t: 'sph', c: [-0.25, 0.75, -0.28], r: 0.045, op: 's', k: 0.03, sm: D },
      { t: 'sph', c: [0.32, 0.9, -0.12], r: 0.04, op: 's', k: 0.03, sm: D }, { t: 'sph', c: [-0.05, 1.42, -0.24], r: 0.035, op: 's', k: 0.02, sm: D },
      // baker's hat: a band and a puffed, floury top
      { t: 'cyl', c: [0.02, 1.5, -0.02], r: 0.2, h: 0.07, m: H, k: 0.02 },
      { t: 'ell', c: [0.0, 1.66, -0.02], r: [0.27, 0.15, 0.25], m: H, k: 0.05, n: [0.02, 18] },
      // a huge open black laughing mouth gouged into the dough
      { t: 'ell', c: [0.05, 1.19, -0.25], r: [0.17, 0.1, 0.12], op: 's', k: 0.025, sm: MAT.rubber },
      // apron
      { t: 'ell', c: [0, 0.6, -0.33], r: [0.3, 0.38, 0.06], m: A, k: 0.02 },
      { t: 'tor', c: [0, 0.96, 0], R: 0.36, r: 0.015, m: A, k: 0.01 },
      // lumpy arms; the right one clamps a rolling pin
      { t: 'cap', a: [-0.36, 0.9, 0], b: [-0.5, 0.55, -0.12], r: 0.11, r2: 0.09, m: D, k: 0.07, n: [0.015, 14] },
      // the right hand comes up to the side of his face as he laughs
      { t: 'cap', a: [0.36, 0.9, 0], b: [0.42, 1.12, -0.18], r: 0.11, r2: 0.09, m: D, k: 0.07, n: [0.015, 14] },
      { t: 'ell', c: [0.36, 1.24, -0.24], r: [0.07, 0.11, 0.06], rot: [0, 0, -0.3], m: D, k: 0.04, n: [0.01, 16] },
      // the rolling pin dropped at his feet
      { t: 'cap', a: [-0.5, 0.05, -0.32], b: [0.1, 0.05, -0.42], r: 0.05, m: W, k: 0.005 },
      // stubby feet
      { t: 'ell', c: [-0.17, 0.08, -0.1], r: [0.13, 0.09, 0.17], m: D, k: 0.06 },
      { t: 'ell', c: [0.17, 0.08, -0.1], r: [0.13, 0.09, 0.17], m: D, k: 0.06 }
    ];
    // black eyes squeezed shut in laughter: upturned crescents
    for (const ex of [-0.06, 0.15]) for (let i = 0; i < 4; i++) {
      const a0 = -1.1 + i * 0.55, a1 = a0 + 0.55;
      n.push({ t: 'cap', a: [ex + Math.sin(a0) * 0.045, 1.37 + Math.cos(a0) * 0.03, -0.258], b: [ex + Math.sin(a1) * 0.045, 1.37 + Math.cos(a1) * 0.03, -0.258], r: 0.013, m: K, k: 0.004 });
    }
    return SDF.mesh(n, [-0.66, -0.02, -0.44], [0.82, 1.84, 0.42], 84);
  },
  card_claw: () => {
    // (S is painted metal, not bare steel: the card's one key light has nothing else for bare steel to reflect)
    const S = MAT.paintMetal, B = MAT.copper, R = MAT.lining, F = MAT.furBlue, n = [
      { t: 'cap', a: [-0.04, 0, 0.05], b: [-0.03, 0.75, 0.02], r: 0.035, m: S, k: 0.01 },
      { t: 'cap', a: [0.05, 0, 0.05], b: [0.04, 0.75, 0.02], r: 0.03, m: S, k: 0.01 },
      { t: 'tor', c: [0, 0.3, 0.04], R: 0.1, r: 0.05, m: F, k: 0.02, n: [0.02, 40] },             // frayed cuff
      { t: 'tor', c: [0, 0.38, 0.04], R: 0.09, r: 0.025, m: R, k: 0.01 },
      { t: 'sph', c: [0, 0.8, 0.02], r: 0.06, m: B, k: 0.01 },                                      // wrist ball
      { t: 'box', c: [0, 0.96, 0], h: [0.13, 0.13, 0.035], rr: 0.02, rot: [0.15, 0, 0], m: S, k: 0.02, n: [0.003, 40] }
    ];
    for (let i = 0; i < 6; i++) n.push({ t: 'sph', c: [(i % 3 - 1) * 0.08, 0.9 + (i >> 1 & 1) * 0.12, -0.045], r: 0.012, m: B, k: 0.003 });
    for (let f = 0; f < 4; f++) {
      const x = (f - 1.5) * 0.075, spread = (f - 1.5) * 0.05;
      const k1 = [x, 1.1, -0.02], k2 = [x + spread, 1.3, -0.08], k3 = [x + spread * 1.6, 1.45, -0.18], tip = [x + spread * 3, 2.05, -0.42];
      n.push({ t: 'sph', c: k1, r: 0.03, m: B, k: 0.005 }, { t: 'cap', a: k1, b: k2, r: 0.02, m: S, k: 0.005 }, { t: 'sph', c: k2, r: 0.025, m: B, k: 0.005 },
        { t: 'cap', a: k2, b: k3, r: 0.017, m: S, k: 0.005 }, { t: 'sph', c: k3, r: 0.02, m: B, k: 0.005 }, { t: 'cap', a: k3, b: tip, r: 0.012, r2: 0.002, m: S, k: 0.003 });
    }
    n.push({ t: 'sph', c: [-0.15, 0.95, -0.02], r: 0.028, m: B }, { t: 'cap', a: [-0.15, 0.95, -0.02], b: [-0.3, 1.15, -0.15], r: 0.018, m: S, k: 0.005 }, { t: 'cap', a: [-0.3, 1.15, -0.15], b: [-0.48, 1.5, -0.35], r: 0.012, r2: 0.002, m: S });
    // red cables winding up the forearm
    for (let i = 0; i < 10; i++) { const a = i * 0.9, a2 = (i + 1) * 0.9; n.push({ t: 'cap', a: [Math.cos(a) * 0.05, 0.05 + i * 0.07, 0.03 + Math.sin(a) * 0.05], b: [Math.cos(a2) * 0.05, 0.12 + i * 0.07, 0.03 + Math.sin(a2) * 0.05], r: 0.009, m: R, k: 0.003 }); }
    return SDF.mesh(n, [-0.6, -0.04, -0.52], [0.36, 2.1, 0.16], 96);
  },
  vhs_tape: () => {
    const G = -1, n = [
      { t: 'box', c: [0, 0.0125, 0], h: [0.095, 0.0125, 0.052], rr: 0.002, m: G, n: [0.0003, 90] },
      { t: 'box', c: [0, 0.026, 0.008], h: [0.07, 0.003, 0.022], rr: 0.004, op: 's', k: 0.001, sm: MAT.rubber },
      { t: 'box', c: [0, 0.0255, -0.033], h: [0.07, 0.0008, 0.014], m: MAT.porcelain },
      { t: 'box', c: [0, 0.0125, -0.0525], h: [0.08, 0.009, 0.0008], m: MAT.porcelain },
      { t: 'box', c: [0, 0.0125, 0.054], h: [0.06, 0.006, 0.003], op: 's', k: 0.001, sm: MAT.rubber }
    ];
    for (const sx of [-1, 1]) {
      n.push({ t: 'cyl', c: [sx * 0.04, 0.019, 0.008], r: sx < 0 ? 0.021 : 0.014, h: 0.004, m: MAT.rubber });
      n.push({ t: 'cyl', c: [sx * 0.04, 0.021, 0.008], r: 0.008, h: 0.004, m: MAT.porcelain });
      for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; n.push({ t: 'box', c: [sx * 0.04 + Math.cos(a) * 0.006, 0.0235, 0.008 + Math.sin(a) * 0.006], h: [0.0015, 0.001, 0.0015], m: MAT.rubber }); }
    }
    return SDF.mesh(n, [-0.1, -0.002, -0.058], [0.1, 0.03, 0.058], 80);
  },
  vcr: () => {
    const G = -1, S = MAT.steel, n = [
      { t: 'box', c: [0, 0.05, 0], h: [0.23, 0.045, 0.17], rr: 0.008, m: G, n: [0.0006, 60] },
      { t: 'box', c: [-0.05, 0.062, -0.17], h: [0.11, 0.012, 0.02], op: 's', k: 0.002, sm: MAT.rubber },
      { t: 'box', c: [-0.05, 0.062, -0.158], h: [0.105, 0.01, 0.004], m: S },
      { t: 'box', c: [0.14, 0.064, -0.168], h: [0.055, 0.016, 0.006], m: MAT.rubber, k: 0.002 },
      { t: 'box', c: [0, 0.092, 0.0], h: [0.21, 0.002, 0.15], m: S, k: 0.002 }
    ];
    for (let i = 0; i < 6; i++) n.push({ t: 'box', c: [-0.17 + i * 0.04, 0.025, -0.171], h: [0.014, 0.008, 0.006], rr: 0.002, m: S });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) n.push({ t: 'cyl', c: [sx * 0.2, 0.003, sz * 0.14], r: 0.015, h: 0.004, m: MAT.rubber });
    return SDF.mesh(n, [-0.25, -0.005, -0.2], [0.25, 0.11, 0.19], 72);
  },
  key_brass: () => {
    const B = -1, n = [
      { t: 'tor', c: [0, 0, 0], R: 0.028, r: 0.007, rot: [0, 0, Math.PI / 2], m: B },
      { t: 'tor', c: [-0.022, 0.016, 0], R: 0.014, r: 0.005, rot: [0, 0, Math.PI / 2], m: B },
      { t: 'tor', c: [-0.022, -0.016, 0], R: 0.014, r: 0.005, rot: [0, 0, Math.PI / 2], m: B },
      { t: 'cyl', c: [0.04, 0, 0], r: 0.009, h: 0.006, rot: [0, 0, Math.PI / 2], m: B },
      { t: 'cap', a: [0.03, 0, 0], b: [0.15, 0, 0], r: 0.0055, m: B },
      { t: 'box', c: [0.135, -0.012, 0], h: [0.014, 0.012, 0.003], m: B },
      { t: 'box', c: [0.112, -0.009, 0], h: [0.006, 0.009, 0.003], m: B },
      { t: 'box', c: [0.137, -0.022, 0], h: [0.004, 0.004, 0.0035], op: 's', sm: B },
      { t: 'sph', c: [0.015, 0.012, 0.004], r: 0.006, m: MAT.burnt, k: 0.003, n: [0.001, 120] }
    ];
    return SDF.mesh(n, [-0.05, -0.05, -0.02], [0.17, 0.05, 0.02], 72);
  },
  // a craggy rock spire for the chasm (unit size: about 2 wide, 2 tall; the chasm stretches it into crags and
  // the spires the pylons stand on): stacked lumps, each knocked about by noise, ledges stepping in up its side
  chasm_rock: () => SDF.mesh(chasmRockNodes(), [-1.15, -0.2, -1.05], [1.15, 2.1, 1.05], 64),
  // the same rock, coarse: for crags far enough off that the detail can't be seen (the fine one is tens of
  // thousands of triangles, and a cave wall is a hundred of them)
  chasm_rock_lo: () => SDF.mesh(chasmRockNodes(), [-1.15, -0.2, -1.05], [1.15, 2.1, 1.05], 22),
  crag_slab: () => SDF.mesh(cragSlabNodes(), [-0.75, -0.05, -0.55], [0.75, 2.05, 0.55], 36),
  glove_R_open: () => sculptGlove(1, 0.04),
  glove_R_grip: () => sculptGlove(1, 0.95),
  glove_L_open: () => sculptGlove(-1, 0.04),
  glove_L_grip: () => sculptGlove(-1, 0.95),
  glove_R_open_st: () => sculptGlove(1, 0.04, true),
  glove_R_grip_st: () => sculptGlove(1, 0.95, true),
  glove_L_open_st: () => sculptGlove(-1, 0.04, true),
  glove_L_grip_st: () => sculptGlove(-1, 0.95, true),
  flare_gun: () => sculptFlareGun(-1),
  flare_pad: () => sculptFlarePad(-1),
  glowby_front: () => sculptGlowby('front'),
  glowby_back: () => sculptGlowby('back'),
  glowby_trim: () => sculptGlowby('trim'),
  // the Epxirtype's hand: a grimy, shield-shaped steel back plate pointed toward the wrist, with bolts, wire
  // slots and a knuckle bar across the front that the finger rods hinge from (x lateral, y back, z to fingers)
  sp_palm: () => {
    const S = -1, B = MAT.rubber, n = [
      { t: 'box', c: [0, 0, 0.015], h: [0.08, 0.016, 0.065], rr: 0.012, m: S, n: [0.0015, 90] },
      { t: 'box', c: [0, 0, -0.06], h: [0.05, 0.015, 0.05], rr: 0.012, rot: [Math.PI / 4, 0, 0], m: S, k: 0.03 },
      { t: 'cyl', c: [0, -0.004, 0.08], r: 0.024, h: 0.085, rr: 0.006, rot: [0, 0, Math.PI / 2], m: S, k: 0.012 },
      { t: 'box', c: [0, 0.02, 0.0], h: [0.055, 0.006, 0.045], rr: 0.005, m: S, k: 0.006 }
    ];
    for (const sx of [-0.022, 0, 0.022]) n.push({ t: 'box', c: [sx, 0.026, -0.02], h: [0.006, 0.01, 0.022], rr: 0.003, op: 's', k: 0.002, sm: B });
    for (const [bx, bz] of [[-0.06, 0.04], [0.06, 0.04], [-0.05, -0.04], [0.05, -0.04], [0, -0.075]]) n.push({ t: 'sph', c: [bx, 0.017, bz], r: 0.008, m: MAT.steel, k: 0.002 });
    return SDF.mesh(n, [-0.11, -0.05, -0.12], [0.11, 0.05, 0.12], 60);
  },
  // a long bone (y 0 -> 1 along it, unit radius across): a knobbly two-lobed head at each end
  sp_bone: () => {
    const P = -1, n = [
      { t: 'cyl', c: [0, 0.5, 0], r: 0.62, h: 0.44, rr: 0.2, m: P, n: [0.03, 18] }
    ];
    for (const y of [0.04, 0.96]) for (const sx of [-0.6, 0.6]) n.push({ t: 'ell', c: [sx, y, 0], r: [0.9, 0.07, 0.95], m: P, k: 0.25 });
    return SDF.mesh(n, [-1.7, -0.06, -1.3], [1.7, 1.06, 1.3], 56);
  },
  // Spoolwright porcelain mask: heavy brow, gaunt cheeks, deep sockets, ear-to-ear grin of needle teeth,
  // a smashed skull plate and a web of carved cracks.
  sp_mask: () => {
    // withered, chipped porcelain face frozen in a huge ear-to-ear grin of big, uneven, blocky teeth
    const P = MAT.porcelain, D = MAT.rubber, n = [
      // a rounder porcelain mask shell, with a raised rim round its edge and a dark strap behind
      { t: 'ell', c: [0, 0, 0], r: [0.37, 0.41, 0.33], m: P, n: [0.004, 30] },
      { t: 'tor', c: [0, 0, 0.13], R: 0.355, r: 0.022, rot: [0, Math.PI / 2, 0], m: P, k: 0.03 },
      { t: 'ell', c: [0, 0, 0.2], r: [0.33, 0.37, 0.16], op: 's', k: 0.03, sm: D },
      { t: 'cap', a: [-0.36, 0.05, 0.12], b: [0.36, 0.05, 0.12], r: 0.025, m: D, k: 0.01 },
      { t: 'cap', a: [-0.2, 0.13, -0.23], b: [0.2, 0.13, -0.23], r: 0.05, m: P, k: 0.07 },
      { t: 'ell', c: [0, -0.3, -0.1], r: [0.16, 0.11, 0.13], m: P, k: 0.08 },
      // sunken, withered hollows
      { t: 'sph', c: [0.25, -0.05, -0.22], r: 0.07, op: 's', k: 0.06, sm: P },
      { t: 'sph', c: [-0.25, -0.05, -0.22], r: 0.07, op: 's', k: 0.06, sm: P },
      // huge, tall oval eye sockets, deep and black
      { t: 'ell', c: [0.14, 0.1, -0.29], r: [0.105, 0.135, 0.11], rot: [0, 0, -0.12], op: 's', k: 0.02, sm: D },
      { t: 'ell', c: [-0.14, 0.1, -0.29], r: [0.105, 0.135, 0.11], rot: [0, 0, 0.12], op: 's', k: 0.02, sm: D },
      { t: 'box', c: [0.17, 0.33, -0.1], h: [0.09, 0.07, 0.1], rot: [0.5, 0.4, 0.8], op: 's', k: 0.003, sm: D, n: [0.02, 40] },
      { t: 'box', c: [-0.24, 0.24, -0.12], h: [0.05, 0.04, 0.08], rot: [0.2, -0.6, 0.3], op: 's', k: 0.002, sm: D, n: [0.015, 50] }
    ];   // no nose: just the eyes and the grin
    // the grin: a wide crescent carved across the face, corners curling up into the cheeks
    // a huge ear-to-ear grin: a wide crescent whose corners curl right up into the cheeks
    const arc = a => [Math.sin(a) * 0.35, -0.15 + a * a * 0.14, -Math.cos(a) * 0.3 + 0.005];
    for (let i = 0; i <= 20; i++) {
      const a = -1.26 + i * 0.126, [x, y, z] = arc(a), edge = Math.abs(a) > 1.1;
      n.push({ t: 'ell', c: [x, y, z], r: [0.058, edge ? 0.05 : 0.115, 0.1], rot: [a, 0, 0], op: 's', k: 0.01, sm: D });
    }
    // raw rose gums above and below the teeth
    for (let i = 0; i <= 14; i++) { const a = -1.16 + i * 0.166, [x, y, z] = arc(a); n.push({ t: 'ell', c: [x * 0.99, y + 0.115 - Math.abs(a) * 0.035, z + 0.02], r: [0.05, 0.022, 0.02], rot: [a, 0, 0], m: MAT.lining, k: 0.01 }); n.push({ t: 'ell', c: [x * 0.99, y - 0.105 + Math.abs(a) * 0.03, z + 0.02], r: [0.05, 0.02, 0.02], rot: [a, 0, 0], m: MAT.lining, k: 0.01 }); }
    // two full rows of tall, square, slightly uneven teeth, with dark gaps between them
    for (let i = 0; i < 17; i++) {
      const a = -1.14 + i * 0.1425;
      const [x, y, z] = arc(a);
      const jag = ((i * 5) % 3) * 0.004;
      const hu = 0.068 - Math.abs(a) * 0.02 - jag, hl = 0.06 - Math.abs(a) * 0.02 - jag * 0.5;
      n.push({ t: 'box', c: [x * 0.995, y + 0.004 + hu, z + 0.012], h: [0.0175, hu, 0.016], rr: 0.004, rot: [a, 0, 0.03 * ((i % 3) - 1)], m: P, k: 0.001 });
      n.push({ t: 'box', c: [x * 0.995, y - 0.004 - hl, z + 0.014], h: [0.0165, hl, 0.015], rr: 0.004, rot: [a, 0, -0.03 * ((i % 3) - 1)], m: P, k: 0.001 });
    }
    // crazing cracks across the whole face
    // (cracks stay on the brow, cheeks and chin edge - none run through the teeth)
    const cracks = [[0.05, 0.38, -0.2, 0.09, 0.25, -0.27], [-0.2, 0.3, -0.2, -0.28, 0.12, -0.18],
      [-0.05, 0.4, -0.12, -0.1, 0.27, -0.25], [0.24, 0.3, -0.18, 0.3, 0.16, -0.17], [0.08, -0.36, -0.2, 0.14, -0.4, -0.14]];
    for (const c of cracks) n.push({ t: 'cap', a: [c[0], c[1], c[2]], b: [c[3], c[4], c[5]], r: 0.011, op: 's', sm: D, n: [0.005, 60] });
    // chunks broken out of the rim
    for (const c of [[0.33, 0.2, -0.08], [-0.3, -0.28, -0.1], [0.08, 0.4, -0.12]]) n.push({ t: 'box', c, h: [0.05, 0.04, 0.06], rot: [c[0] * 3, 0.4, 0.7], op: 's', k: 0.002, sm: D, n: [0.012, 50] });
    // burnt: char along the rim, up the brow and down the chin (thin crusts lying in the porcelain's own surface)
    for (const [x, y, z, a, b, r] of [[-0.3, 0.2, -0.12, 0.09, 0.14, 0.5], [-0.16, 0.34, -0.14, 0.13, 0.06, 0.2], [0.27, 0.27, -0.12, 0.08, 0.1, -0.5], [0.33, 0.02, -0.08, 0.05, 0.13, 0], [-0.33, -0.08, -0.08, 0.05, 0.1, 0], [0.13, -0.37, -0.12, 0.1, 0.05, -0.2], [-0.1, -0.39, -0.1, 0.09, 0.04, 0.1], [0.02, 0.27, -0.25, 0.035, 0.09, 0.3]])
      n.push({ t: 'ell', c: [x, y, z], r: [a, b, 0.06], rot: [-Math.atan2(x, -z - 0.02) * 0.9, 0, r], m: MAT.burnt, k: 0.004, n: [0.02, 34] });
    return SDF.mesh(n, [-0.42, -0.48, -0.4], [0.42, 0.48, 0.36], 84);
  },
  // Spoolwright femur (y 0 -> 1 along the bone): plated I-beam with lightening holes, hip drum, knee
  // knuckle, a copper hydraulic ram and rivets
  sp_femur: () => {
    const S = MAT.steel, C = MAT.copper, n = [
      { t: 'box', c: [0, 0.5, 0], h: [0.085, 0.4, 0.06], rr: 0.025, m: S, n: [0.002, 40] },
      { t: 'box', c: [0, 0.5, 0.068], h: [0.07, 0.32, 0.01], rr: 0.006, m: S, k: 0.01 },
      { t: 'box', c: [0, 0.5, -0.068], h: [0.07, 0.32, 0.01], rr: 0.006, m: S, k: 0.01 },
      { t: 'cyl', c: [0, 0.02, 0], r: 0.12, h: 0.08, rr: 0.02, rot: [0, 0, Math.PI / 2], m: S, k: 0.03 },
      { t: 'cyl', c: [0, 0.02, 0], r: 0.05, h: 0.1, rr: 0.01, rot: [0, 0, Math.PI / 2], m: C, k: 0.01 },
      { t: 'cyl', c: [0, 0.98, 0], r: 0.09, h: 0.075, rr: 0.02, rot: [0, 0, Math.PI / 2], m: S, k: 0.03 },
      { t: 'cap', a: [0.11, 0.12, 0], b: [0.11, 0.55, 0], r: 0.034, m: C, k: 0.01 },
      { t: 'cap', a: [0.11, 0.55, 0], b: [0.11, 0.88, 0], r: 0.016, m: S, k: 0.005 },
      { t: 'sph', c: [0.1, 0.1, 0], r: 0.03, m: S, k: 0.02 },
      { t: 'sph', c: [0.1, 0.9, 0], r: 0.026, m: S, k: 0.02 }
    ];
    for (let i = 0; i < 3; i++) n.push({ t: 'cyl', c: [-0.01, 0.3 + i * 0.2, 0], r: 0.03, h: 0.1, rot: [0, Math.PI / 2, 0], op: 's', k: 0.01, sm: MAT.rubber });
    for (let i = 0; i < 6; i++) for (const z of [-0.08, 0.08]) n.push({ t: 'sph', c: [0.055 * (i % 2 ? 1 : -1), 0.22 + i * 0.11, z], r: 0.011, m: C, k: 0.004 });
    return SDF.mesh(n, [-0.2, -0.12, -0.14], [0.2, 1.1, 0.14], 68);
  },
  // Spoolwright tibia (knee at y 0, tip at y 1): knuckle, two plated shaft sections with a copper collar,
  // ribbed sleeve, and a flat hooked blade
  sp_tibia: () => {
    const S = MAT.steel, C = MAT.copper, n = [
      { t: 'cyl', c: [0, 0.02, 0], r: 0.08, h: 0.07, rr: 0.02, rot: [0, 0, Math.PI / 2], m: S, k: 0.03 },
      { t: 'box', c: [0, 0.26, 0], h: [0.06, 0.2, 0.045], rr: 0.02, m: S, k: 0.03, n: [0.002, 40] },
      { t: 'tor', c: [0, 0.48, 0], R: 0.055, r: 0.016, m: C, k: 0.01 },
      { t: 'box', c: [0, 0.62, 0], h: [0.048, 0.14, 0.038], rr: 0.015, m: S, k: 0.03 },
      { t: 'box', c: [0.012, 0.84, 0], h: [0.05, 0.11, 0.011], rr: 0.004, rot: [0, 0, 0.1], m: S, k: 0.03 },
      { t: 'cap', a: [0.012, 0.92, 0], b: [-0.045, 1.01, 0], r: 0.02, r2: 0.002, m: S, k: 0.02 }
    ];
    for (let i = 0; i < 3; i++) n.push({ t: 'tor', c: [0, 0.14 + i * 0.1, 0], R: 0.06, r: 0.008, rot: [0, 0, 0], m: C, k: 0.004 });
    return SDF.mesh(n, [-0.12, -0.1, -0.1], [0.12, 1.05, 0.1], 64);
  },
  // a flared, stuffed sleeve puff (axis +y, 0..1): gathered at the top, belling out to a padded rim with folds
  sp_puff: () => {
    const C = -1, n = [
      { t: 'cap', a: [0, 0.05, 0], b: [0, 0.8, 0], r: 0.45, r2: 0.95, m: C, k: 0.1, n: [0.02, 7] },
      { t: 'tor', c: [0, 0.82, 0], R: 0.85, r: 0.14, m: C, k: 0.08, n: [0.02, 9] }
    ];
    for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; n.push({ t: 'cap', a: [Math.cos(a) * 0.42, 0.12, Math.sin(a) * 0.42], b: [Math.cos(a) * 0.92, 0.8, Math.sin(a) * 0.92], r: 0.07, m: C, k: 0.08 }); }
    return SDF.mesh(n, [-1.15, -0.05, -1.15], [1.15, 1.0, 1.15], 48);
  },
  // a brass jingle bell (origin at its centre): a ball with a hanging ring on top, a band round its middle,
  // a slot cut round the lower half ending in two round sound holes, and the dark clapper ball inside
  sp_bell: () => {
    const B = -1, K = MAT.rubber, n = [
      { t: 'sph', c: [0, 0, 0], r: 0.05, m: B, n: [0.0008, 120] },
      { t: 'tor', c: [0, 0.062, 0], R: 0.014, r: 0.0045, rot: [Math.PI / 2, 0, 0], m: B },
      { t: 'cyl', c: [0, 0.048, 0], r: 0.012, h: 0.006, m: B, k: 0.004 },
      { t: 'tor', c: [0, 0.004, 0], R: 0.05, r: 0.003, m: B, k: 0.002 },
      { t: 'box', c: [0, -0.02, 0], h: [0.042, 0.0045, 0.06], op: 's', k: 0.001, sm: K },
      { t: 'sph', c: [0.038, -0.02, 0], r: 0.0095, op: 's', sm: K },
      { t: 'sph', c: [-0.038, -0.02, 0], r: 0.0095, op: 's', sm: K },
      { t: 'box', c: [0, -0.04, 0], h: [0.0045, 0.02, 0.06], op: 's', k: 0.001, sm: K },
      { t: 'sph', c: [0, -0.012, 0], r: 0.02, m: K },
      // tarnish and soot
      { t: 'sph', c: [0.03, 0.025, -0.03], r: 0.02, m: MAT.burnt, k: 0.01, n: [0.003, 80] },
      { t: 'sph', c: [-0.035, -0.005, 0.025], r: 0.016, m: MAT.burnt, k: 0.01, n: [0.003, 80] }
    ];
    return SDF.mesh(n, [-0.065, -0.065, -0.065], [0.065, 0.085, 0.065], 56);
  },
  // Torn canvas hood that frames the mask

  // Battered tailor's top hat (base at y 0): dented black felt crown, curled brim, a measuring-tape band,
  // a spool of red thread tucked in the band, a torn hole and two pins stuck through the crown
  // Ragged patchwork hood worn under the hat (head origin, opening facing -z): rose cloth pieced with teal and
  // gold panels, a gold trim round the face, a frayed drape hanging down the back, stitched seams and grime
  sp_hood: () => {
    const RO = MAT.clothWine, TE = MAT.handTeal, GO = MAT.paint, n = [
      { t: 'ell', c: [0, 0.04, 0.07], r: [0.43, 0.5, 0.42], m: RO, n: [0.02, 14] },
      { t: 'cap', a: [0, 0.0, 0.3], b: [0, -0.5, 0.42], r: 0.3, r2: 0.2, m: RO, k: 0.12, n: [0.03, 10] },
      { t: 'ell', c: [0, 0.03, 0.03], r: [0.37, 0.45, 0.37], op: 's', k: 0.02, sm: RO },
      { t: 'box', c: [0, -0.06, -0.38], h: [0.4, 0.55, 0.28], op: 's', k: 0.05, sm: RO, n: [0.03, 9] },
      { t: 'box', c: [0, -0.72, 0.4], h: [0.4, 0.12, 0.3], op: 's', k: 0.03, sm: RO, n: [0.06, 8] }
    ];
    // pieced panels: teal and gold sewn over the rose
    for (let k = 0; k < 9; k++) {
      const ang = -2.2 + k * 0.55, y = 0.05 + ((k * 3) % 4) * 0.08;
      const rr = Math.sqrt(Math.max(0.05, 1 - ((y - 0.04) / 0.5) ** 2));
      n.push({ t: 'box', c: [Math.sin(ang) * 0.43 * rr, y, 0.07 + Math.cos(ang) * 0.42 * rr], h: [0.12, 0.16, 0.014], rr: 0.01, rot: [ang, -0.2, 0], m: k % 3 === 0 ? MAT.clothTeal : k % 3 === 1 ? GO : RO, k: 0.015, n: [0.008, 40] });
    }
    // a thick, padded gold band round the face opening, sewn to the hood all the way round and wide enough to
    // overlap the edge of the mask, with dark cloth filling the opening behind the mask so no gap shows
    // the rim sits right on the cut edge of the hood (so it is sewn on, not floating), an oval that hugs the
    // mask, and each part of it matches the tail on that side: teal over the top, gold down his left (the
    // gold tail), rose down his right (the rose tail)
    {
      const SEG = 28, ex = 0.385, ey = 0.425, z = -0.11;
      const colAt = a => { const d = ((a % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI); return d > Math.PI * 0.32 && d < Math.PI * 0.68 ? MAT.clothTeal : d >= Math.PI * 0.68 && d < Math.PI * 1.5 ? GO : RO; };
      for (let k = 0; k < SEG; k++) {
        const a0 = k / SEG * Math.PI * 2, a1 = (k + 1) / SEG * Math.PI * 2, am = (a0 + a1) / 2;
        n.push({ t: 'cap', a: [Math.cos(a0) * ex, -0.02 + Math.sin(a0) * ey, z], b: [Math.cos(a1) * ex, -0.02 + Math.sin(a1) * ey, z], r: 0.052, m: colAt(am), k: 0.03, n: [0.006, 40] });
      }
      // stitches where the colours meet
      for (const a of [Math.PI * 0.32, Math.PI * 0.68, Math.PI * 1.5]) n.push({ t: 'cap', a: [Math.cos(a) * (ex - 0.05), -0.02 + Math.sin(a) * (ey - 0.05), z - 0.04], b: [Math.cos(a) * (ex + 0.05), -0.02 + Math.sin(a) * (ey + 0.05), z - 0.04], r: 0.006, m: MAT.rubber });
    }
    n.push({ t: 'cyl', c: [0, -0.02, -0.02], r: 0.42, h: 0.03, rot: [0, Math.PI / 2, 0], m: MAT.canvas, k: 0.06 });
    // stitched seam down the back, grime and soot
    for (let k = 0; k < 6; k++) { const y = 0.36 - k * 0.07; n.push({ t: 'cap', a: [-0.015, y, 0.49 - k * 0.01], b: [0.015, y - 0.03, 0.49 - k * 0.01], r: 0.005, m: GO, k: 0.002 }); }
    // soot pressed into the upper hood only (lower blotches floated free of the cloth)
    for (let k = 0; k < 8; k++) { const ang = k * 2.4, y = 0.2 - (k * 0.09) % 0.6; if (y < 0.05) continue; n.push({ t: 'sph', c: [Math.sin(ang) * 0.4, y, 0.07 + Math.cos(ang) * 0.39], r: 0.04, m: MAT.burnt, k: 0.02, n: [0.01, 40] }); }
    // the battered harlequin top hat, sewn onto the crown of the hood as one piece
    const off = [0.03, 0.47, 0.06];
    for (const h of hatNodes()) {
      for (const key of ['c', 'a', 'b']) if (h[key]) h[key] = [h[key][0] + off[0], h[key][1] + off[1], h[key][2] + off[2]];
      n.push(h);
    }
    // torn, scorched holes in the hood cloth
    for (const c of [[0.36, 0.05, 0.25], [-0.38, -0.2, 0.18], [0.2, 0.32, 0.36], [-0.25, 0.3, 0.3]]) n.push({ t: 'sph', c, r: 0.06, op: 's', k: 0.01, sm: MAT.rubber, n: [0.025, 35] });
    return SDF.mesh(n, [-1.25, -0.8, -0.5], [1.25, 1.35, 1.05], 116);
  },
  // Filthy, ragged jester's motley on a skeletal upper torso (origin at the chest, facing -z): ruby cloth with
  // teal and orange harlequin diamonds, a pleated teal/ruby ruff, a dagged hem of pointed tatters, pom-pom
  // buttons, holes, grime, and ribs showing through a rip in the front
  // his jacket: a long, threadbare wine tailcoat cut for a far too skinny frame - padded shoulders with
  // frayed gold epaulettes, teal-lined lapels with tarnished gold piping, a stand-up collar and red bow, a front
  // torn open over the ribcage, long ragged tails, burn holes, soot and grime everywhere
  sp_coat: () => {
    const RU = MAT.clothTeal, TE = MAT.clothWine, GO = MAT.paint, OR = MAT.paint, P = MAT.porcelain, G = MAT.burnt, n = [
      { t: 'ell', c: [0, -0.04, 0], r: [0.27, 0.3, 0.16], m: RU, n: [0.012, 16] },
      { t: 'cap', a: [-0.33, 0.13, 0.01], b: [0.33, 0.13, 0.01], r: 0.085, m: RU, k: 0.07, n: [0.01, 20] },
      { t: 'cap', a: [0, -0.25, 0.01], b: [0, -0.72, 0.03], r: 0.17, r2: 0.13, m: RU, k: 0.08, n: [0.014, 14] },
      { t: 'box', c: [0, -0.4, -0.15], h: [0.045, 0.3, 0.06], op: 's', k: 0.03, sm: MAT.rubber, n: [0.02, 30] }
    ];
    // frayed gold epaulettes with hanging fringe
    for (const sx of [-1, 1]) {
      n.push({ t: 'ell', c: [sx * 0.34, 0.19, 0.0], r: [0.1, 0.035, 0.09], m: GO, k: 0.015, n: [0.006, 50] });
      for (let k = 0; k < 6; k++) n.push({ t: 'cap', a: [sx * (0.27 + k * 0.024), 0.17, -0.06 + (k % 2) * 0.12], b: [sx * (0.29 + k * 0.026), 0.07 - (k % 3) * 0.025, -0.06 + (k % 2) * 0.12], r: 0.008, r2: 0.004, m: GO, k: 0.004 });
    }
    // lapels: teal lining folded back from the collar to the waist, edged in tarnished gold piping
    for (const sx of [-1, 1]) {
      n.push({ t: 'box', c: [sx * 0.1, 0.02, -0.158], h: [0.055, 0.2, 0.012], rot: [0, 0, sx * 0.22], m: TE, k: 0.01, n: [0.004, 40] });
      n.push({ t: 'cap', a: [sx * 0.05, 0.22, -0.17], b: [sx * 0.15, -0.18, -0.168], r: 0.009, m: GO, k: 0.004 });
      n.push({ t: 'cap', a: [sx * 0.15, -0.18, -0.168], b: [sx * 0.06, -0.3, -0.16], r: 0.008, m: GO, k: 0.004 });
    }
    // gold piping down the front edges and round the cuffs of the shoulders
    for (const sx of [-1, 1]) n.push({ t: 'tor', c: [sx * 0.39, 0.13, 0.01], R: 0.085, r: 0.008, rot: [0, 0, Math.PI / 2], m: GO, k: 0.004 });
    // long ragged coat tails behind, torn to different lengths
    for (const sx of [-1, 1]) {
      n.push({ t: 'cap', a: [sx * 0.07, -0.5, 0.13], b: [sx * 0.15, -1.05 + (sx > 0 ? 0.12 : 0), 0.2], r: 0.085, r2: 0.025, m: RU, k: 0.05, n: [0.016, 18] });
      n.push({ t: 'sph', c: [sx * 0.13, -0.8, 0.22], r: 0.035, op: 's', k: 0.01, sm: MAT.rubber, n: [0.015, 40] });
    }
    // a tall stand-up collar: rose outside with gold piping, and inside it a stiff grey shirt collar standing up
    // round the neck in two points
    n.push({ t: 'cap', a: [0, 0.18, -0.01], b: [0, 0.5, -0.05], r: 0.16, r2: 0.3, m: TE, k: 0.02, n: [0.008, 30] });
    n.push({ t: 'cap', a: [0, 0.16, -0.01], b: [0, 0.54, -0.05], r: 0.13, r2: 0.27, op: 's', k: 0.01, sm: MAT.vest });
    n.push({ t: 'tor', c: [0, 0.5, -0.05], R: 0.29, r: 0.012, m: GO, k: 0.005 });
    for (const sx of [-1, 1]) n.push({ t: 'box', c: [sx * 0.06, 0.32, -0.12], h: [0.045, 0.1, 0.01], rot: [0.25, 0, sx * 0.25], m: MAT.vest, k: 0.01, n: [0.003, 50] });
    // a curved gold chest plate below the lapels and gold piping down the front edge
    n.push({ t: 'box', c: [0, -0.3, -0.165], h: [0.11, 0.06, 0.02], rr: 0.01, rot: [0.1, 0, 0], m: GO, k: 0.01, n: [0.002, 60] });
    n.push({ t: 'cap', a: [0, -0.05, -0.17], b: [0, -0.24, -0.172], r: 0.008, m: GO });
    for (const y of [-0.1, -0.17]) for (const sx of [-1, 1]) n.push({ t: 'cyl', c: [sx * 0.05, y, -0.172], r: 0.014, h: 0.006, rot: [0, Math.PI / 2, 0], m: GO });
    n.push({ t: 'box', c: [0, 0.38, -0.24], h: [0.08, 0.16, 0.12], op: 's', k: 0.02, sm: TE });
    n.push({ t: 'ell', c: [0, 0.3, 0], r: [0.1, 0.1, 0.08], op: 's', k: 0.02, sm: RU });
    // a big, crumpled red bow at the throat with long tails hanging down the shirt front
    for (const sx of [-1, 1]) {
      n.push({ t: 'ell', c: [sx * 0.085, 0.22, -0.18], r: [0.085, 0.055, 0.03], rot: [0, 0, sx * 0.3], m: MAT.lining, k: 0.012, n: [0.006, 40] });
      n.push({ t: 'cap', a: [sx * 0.02, 0.19, -0.185], b: [sx * 0.06, -0.02, -0.19], r: 0.035, r2: 0.018, m: MAT.lining, k: 0.012, n: [0.005, 40] });
      n.push({ t: 'cap', a: [sx * 0.06, -0.02, -0.19], b: [sx * 0.05, -0.1, -0.185], r: 0.018, r2: 0.006, m: MAT.lining, k: 0.008 });
    }
    n.push({ t: 'ell', c: [0, 0.215, -0.192], r: [0.032, 0.036, 0.024], m: MAT.lining, k: 0.01 });
    // dagged hem round the waist
    for (let k = 0; k < 11; k++) {
      const ang = (k / 11) * Math.PI * 2, x = Math.sin(ang) * 0.15, z = Math.cos(ang) * 0.12 + 0.03;
      const len = 0.1 + ((k * 7) % 4) * 0.03;
      n.push({ t: 'cap', a: [x, -0.7, z], b: [x * 1.15, -0.7 - len, z * 1.15], r: 0.04, r2: 0.006, m: RU, k: 0.02, n: [0.012, 30] });
    }
    // ribs and breastbone where the front is torn open
    n.push({ t: 'cap', a: [0, -0.12, -0.1], b: [0, -0.5, -0.1], r: 0.014, m: P, k: 0.01 });
    for (let i = 0; i < 5; i++) { const y = -0.16 - i * 0.07; n.push({ t: 'cap', a: [-0.07, y - 0.02, -0.09], b: [0.07, y - 0.02, -0.09], r: 0.011, m: P, k: 0.006 }); }
    // tarnished buttons (one torn off, leaving a thread)
    for (let i = 0; i < 3; i++) if (i !== 1) n.push({ t: 'cyl', c: [0.16, -0.22 - i * 0.12, -0.15], r: 0.022, h: 0.006, rot: [0, Math.PI / 2, 0], m: OR, k: 0.004 });
    n.push({ t: 'cap', a: [0.16, -0.34, -0.155], b: [0.17, -0.39, -0.16], r: 0.003, m: GO });
    // burn holes, scorched edges, soot and grime all over
    for (const c of [[0.15, 0.02, -0.13], [-0.16, -0.5, -0.12], [0.2, -0.3, 0.1], [-0.2, 0.0, 0.12], [0.08, -0.62, 0.12], [-0.3, 0.12, -0.04]]) n.push({ t: 'sph', c, r: 0.04, op: 's', k: 0.01, sm: MAT.rubber, n: [0.02, 45] });
    for (let k = 0; k < 16; k++) { const a = k * 2.3; n.push({ t: 'sph', c: [Math.sin(a) * 0.22, 0.15 - (k * 0.11) % 0.95, Math.cos(a) * 0.15], r: 0.05, m: k % 3 ? G : MAT.rustIron, k: 0.015, n: [0.014, 40] }); }
    // a crude stitched repair up one side
    for (let i = 0; i < 4; i++) {
      const y = 0.0 - i * 0.07, x = -0.24, z = -0.04;
      n.push({ t: 'cap', a: [x, y - 0.015, z - 0.015], b: [x, y + 0.015, z + 0.015], r: 0.004, m: GO, k: 0.002 });
      n.push({ t: 'cap', a: [x, y + 0.015, z - 0.015], b: [x, y - 0.015, z + 0.015], r: 0.004, m: GO, k: 0.002 });
    }
    return SDF.mesh(n, [-0.52, -1.12, -0.42], [0.52, 0.58, 0.4], 84);
  },

  // Stolen plush arm (shoulder at y 0, fingertips at y 1), coloured per draw: shaggy fur sleeve, a frayed
  // torn shoulder, and a soft four-fingered hand
  sp_trophyArm: () => {
    // shaggy fur sleeve ending at the wrist (the hand is drawn separately, see sp_trophyHand)
    const M = -1, n = [
      { t: 'cap', a: [0, 0.03, 0], b: [0, 0.72, 0], r: 0.075, r2: 0.062, m: M, n: [0.012, 14] },
      { t: 'sph', c: [0, 0.03, 0], r: 0.088, m: M, k: 0.04, n: [0.022, 18] },
      { t: 'cap', a: [0, 0.72, 0], b: [0, 0.78, -0.005], r: 0.055, m: M, k: 0.03 }
    ];
    for (let i = 0; i < 26; i++) {
      const a = i * 2.4, y = 0.08 + (i * 0.027) % 0.64;
      n.push({ t: 'sph', c: [Math.cos(a) * 0.058, y, Math.sin(a) * 0.058], r: 0.026 + (i % 3) * 0.006, m: M, k: 0.05, n: [0.012, 55] });
    }
    return SDF.mesh(n, [-0.14, -0.08, -0.12], [0.14, 0.82, 0.12], 52);
  },
  // smooth, solid (not furry) stolen arm ending at the wrist
  sp_trophyArmSmooth: () => {
    const M = -1, n = [
      { t: 'cap', a: [0, 0.03, 0], b: [0, 0.76, 0], r: 0.055, r2: 0.04, m: M },
      { t: 'sph', c: [0, 0.38, 0.0], r: 0.05, m: M, k: 0.08 },
      { t: 'sph', c: [0, 0.03, 0], r: 0.07, m: M, k: 0.04, n: [0.015, 18] }
    ];
    return SDF.mesh(n, [-0.1, -0.06, -0.1], [0.1, 0.8, 0.1], 44);
  },
  // a furry plush hand (wrist at y 0.76, fingertips at y 1)
  sp_trophyHand: () => {
    const M = -1, n = [
      { t: 'cap', a: [0, 0.75, 0], b: [0, 0.8, -0.005], r: 0.05, m: M },
      { t: 'ell', c: [0, 0.86, -0.012], r: [0.068, 0.07, 0.032], m: M, k: 0.03, n: [0.006, 30] },
      { t: 'cap', a: [0.055, 0.82, -0.02], b: [0.095, 0.9, -0.05], r: 0.02, m: M, k: 0.02 }
    ];
    for (let f = 0; f < 4; f++) {
      const x = -0.048 + f * 0.032, len = f === 1 || f === 2 ? 0.08 : 0.065;
      n.push({ t: 'cap', a: [x, 0.9, -0.012], b: [x * 1.15, 0.9 + len * 0.6, -0.022], r: 0.018, m: M, k: 0.014 });
      n.push({ t: 'cap', a: [x * 1.15, 0.9 + len * 0.6, -0.022], b: [x * 1.2, 0.9 + len, -0.05], r: 0.016, m: M, k: 0.012 });
    }
    // a worn black patch on the palm
    n.push({ t: 'ell', c: [0, 0.865, -0.04], r: [0.05, 0.056, 0.014], m: MAT.rubber, k: 0.006, n: [0.003, 60] });
    // covered in shaggy fur like the arm: matted clumps over the back of the hand and the fingers
    for (let i = 0; i < 22; i++) {
      const a = i * 2.4, y = 0.78 + (i * 0.023) % 0.22, rr = y > 0.9 ? 0.04 : 0.055;
      n.push({ t: 'sph', c: [Math.cos(a) * rr, y, -0.012 + Math.sin(a) * 0.028], r: 0.014 + (i % 3) * 0.004, m: M, k: 0.02, n: [0.006, 70] });
    }
    return SDF.mesh(n, [-0.13, 0.7, -0.11], [0.13, 1.06, 0.07], 56);
  },
  // a stolen plush hand in Lovey's design (wrist at y 0.76, fingertips at y 1.06): a padded yellow palm with
  // a worn black square patch IN the palm, four long stitched fingers and a thumb (drawn in her yellow)
  sp_trophyHandLv: () => {
    const Y = -1, K = MAT.rubber, n = [
      { t: 'cap', a: [0, 0.74, 0], b: [0, 0.79, -0.005], r: 0.05, m: Y },
      { t: 'ell', c: [0, 0.86, -0.012], r: [0.075, 0.085, 0.038], m: Y, k: 0.03, n: [0.004, 40] },
      { t: 'box', c: [0, 0.86, -0.05], h: [0.036, 0.036, 0.006], rr: 0.005, m: K, k: 0.003 }
    ];
    for (let i = 0; i < 4; i++) {
      const x = -0.05 + i * 0.033, len = i === 1 || i === 2 ? 0.13 : 0.105;
      n.push({ t: 'cap', a: [x, 0.93, -0.012], b: [x * 1.1, 0.93 + len, -0.03], r: 0.017, r2: 0.0145, m: Y, k: 0.014, n: [0.003, 40] });
      n.push({ t: 'cap', a: [x - 0.01, 0.93 + len * 0.5, -0.044], b: [x + 0.01, 0.93 + len * 0.5, -0.044], r: 0.0028, m: K });
    }
    n.push({ t: 'cap', a: [0.066, 0.83, -0.016], b: [0.118, 0.91, -0.042], r: 0.02, r2: 0.017, m: Y, k: 0.02 });
    return SDF.mesh(n, [-0.14, 0.7, -0.11], [0.16, 1.1, 0.07], 58);
  },
  // the smooth pink arm's hand: a slim palm and long, thin, jointed fingers (wrist at y 0.76, tips at y 1.1)
  sp_trophyHandSmooth: () => {
    const M = -1, n = [
      { t: 'cap', a: [0, 0.74, 0], b: [0, 0.8, -0.004], r: 0.04, m: M },
      { t: 'ell', c: [0, 0.85, -0.01], r: [0.058, 0.06, 0.022], m: M, k: 0.025 },
      { t: 'cap', a: [0.045, 0.81, -0.015], b: [0.1, 0.9, -0.04], r: 0.014, r2: 0.011, m: M, k: 0.015 }
    ];
    for (let f = 0; f < 4; f++) {
      const x = -0.042 + f * 0.028, len = f === 1 || f === 2 ? 0.2 : 0.16;
      n.push({ t: 'cap', a: [x, 0.89, -0.01], b: [x * 1.25, 0.89 + len * 0.55, -0.018], r: 0.011, m: M, k: 0.01 });
      n.push({ t: 'cap', a: [x * 1.25, 0.89 + len * 0.55, -0.018], b: [x * 1.35, 0.89 + len, -0.045], r: 0.0095, r2: 0.006, m: M, k: 0.008 });
    }
    return SDF.mesh(n, [-0.13, 0.7, -0.09], [0.15, 1.12, 0.05], 56);
  },
  // Spoolwright torso (pivot at y 1.35): lumpy fur sac, spool drum with flanges, ribcage, spine
  sp_body: () => {
    const V = MAT.furViolet, n = [];
    for (let i = 0; i < FUR_SAC.length; i += 5) {
      n.push({ t: 'ell', c: [FUR_SAC[i], FUR_SAC[i + 1] - 1.35, FUR_SAC[i + 2]], r: [FUR_SAC[i + 3], FUR_SAC[i + 3] * 0.85, FUR_SAC[i + 3] * 1.1], m: V, k: 0.16, n: [0.035, 11] });
    }
    // shaggy violet mane of matted clumps across the back
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * Math.PI - Math.PI / 2, zz = 0.45 + (i * 0.137) % 1.3;
      n.push({ t: 'ell', c: [Math.sin(a) * 0.5, 0.42 + Math.cos(a) * 0.22 - (zz - 0.45) * 0.12, zz], r: [0.1, 0.07, 0.13], rot: [0, 0.3 * Math.sin(i), 0], m: V, k: 0.06, n: [0.03, 30] });
    }
    // spool flanges either side, ribcage hoops around the open chest, spine along the back
    for (const sx of [-0.53, 0.53]) n.push({ t: 'cyl', c: [sx, 0.1, 0], r: 0.5, h: 0.035, rr: 0.02, rot: [0, 0, Math.PI / 2], m: MAT.copper, k: 0.01 });
    n.push({ t: 'cyl', c: [0, 0.1, 0], r: 0.16, h: 0.52, rr: 0.02, rot: [0, 0, Math.PI / 2], m: MAT.steel, k: 0.02 });
    for (let k = 0; k < 6; k++) {
      const s = 1 - Math.abs(k - 2.5) * 0.07;
      n.push({ t: 'tor', c: [0, 0.07, -0.4 + k * 0.16], R: 0.56 * s, r: 0.032, rot: [0, Math.PI / 2, 0], m: MAT.porcelain, k: 0.02, n: [0.004, 40] });
    }
    // the ribcage is cracked and broken: snapped ribs with gaps, splintered ends, hairline cracks and soot
    for (const [k, a, w] of [[0, 1.2, 0.06], [1, -0.4, 0.08], [2, 2.3, 0.05], [3, 0.6, 0.09], [4, -1.9, 0.06], [5, 1.8, 0.07], [2, -0.9, 0.04]]) {
      const s = 1 - Math.abs(k - 2.5) * 0.07, R = 0.56 * s, z = -0.4 + k * 0.16;
      n.push({ t: 'box', c: [Math.cos(a) * R, 0.07 + Math.sin(a) * R, z], h: [w, w, 0.06], rot: [0, 0, a + 0.4], op: 's', k: 0.002, sm: MAT.burnt, n: [0.01, 60] });
      n.push({ t: 'sph', c: [Math.cos(a + 0.25) * R, 0.07 + Math.sin(a + 0.25) * R, z], r: 0.036, m: MAT.burnt, k: 0.01, n: [0.01, 60] });
    }
    n.push({ t: 'cap', a: [0, -0.45, -0.42], b: [0, -0.45, 0.42], r: 0.04, m: MAT.porcelain, k: 0.03 });
    for (let k = 0; k < 8; k++) n.push({ t: 'ell', c: [0, 0.6 - k * 0.02, 0.4 + k * 0.2], r: [0.08, 0.065, 0.075], m: MAT.porcelain, k: 0.04 });
    n.push({ t: 'cyl', c: [0, 0.27, -0.5], r: 0.17, h: 0.06, rr: 0.02, rot: [0, Math.PI / 2, 0], m: MAT.steel, k: 0.03 });
    // a long, ribbed mechanical abdomen stretching out behind, ending in a big rear drum and a needle
    n.push({ t: 'cap', a: [0, 0.02, 0.7], b: [0, -0.04, 2.35], r: 0.42, r2: 0.33, m: MAT.rustIron, k: 0.1, n: [0.006, 20] });
    for (let k = 0; k < 6; k++) {
      const z = 1.0 + k * 0.24, r = 0.43 - k * 0.016;
      n.push({ t: 'tor', c: [0, 0.01 - k * 0.008, z], R: r, r: 0.035, rot: [0, Math.PI / 2, 0], m: MAT.steel, k: 0.015 });
    }
    n.push({ t: 'cyl', c: [0, -0.04, 2.42], r: 0.36, h: 0.08, rr: 0.03, rot: [0, Math.PI / 2, 0], m: MAT.steel, k: 0.03 });
    n.push({ t: 'cyl', c: [0, -0.04, 2.5], r: 0.2, h: 0.04, rr: 0.02, rot: [0, Math.PI / 2, 0], m: MAT.copper, k: 0.02 });
    n.push({ t: 'cap', a: [0, -0.04, 2.5], b: [0, 0.02, 2.95], r: 0.035, r2: 0.004, m: MAT.steel, k: 0.02 });
    for (const sx of [-1, 1]) n.push({ t: 'cyl', c: [sx * 0.4, 0.05, 1.55], r: 0.12, h: 0.05, rr: 0.02, rot: [0, 0, Math.PI / 2], m: MAT.copper, k: 0.02 });
    // the violet fur draped down over the top of the abdomen
    for (let i = 0; i < 12; i++) {
      const z = 1.7 + i * 0.05, sx = Math.sin(i * 2.1) * 0.25;
      n.push({ t: 'ell', c: [sx, 0.3 - i * 0.012, z], r: [0.24, 0.12, 0.18], m: V, k: 0.08, n: [0.03, 25] });
    }
    return SDF.mesh(n, [-0.9, -0.75, -0.75], [0.9, 0.95, 3.0], 88);
  },
  // Marigold seated body: dusty wine dress with a torn hem, grimy pinafore, cracked porcelain limbs
  mg_body: () => {
    // Posie: a dusty teal dress with an ivory lace pinafore
    const Y = MAT.handTeal, W = MAT.furLight, P = MAT.porcelain, B = MAT.rubber, n = [
      { t: 'ell', c: [0, 0.13, 0.02], r: [0.26, 0.15, 0.25], m: Y, n: [0.01, 34] },
      { t: 'tor', c: [0, 0.035, 0.02], R: 0.24, r: 0.035, m: Y, k: 0.02, n: [0.016, 48] },
      { t: 'box', c: [0, 0.0, 0.0], h: [0.4, 0.03, 0.4], op: 's', k: 0.01, sm: Y, n: [0.03, 22] },
      { t: 'ell', c: [0, 0.35, 0.03], r: [0.1, 0.15, 0.08], m: Y, k: 0.06 },
      { t: 'box', c: [0, 0.3, -0.045], h: [0.075, 0.13, 0.012], rr: 0.01, m: W, k: 0.01, n: [0.004, 60] },
      { t: 'ell', c: [0, 0.16, -0.17], r: [0.13, 0.1, 0.04], m: W, k: 0.03, n: [0.006, 50] },
      { t: 'tor', c: [0, 0.49, 0.03], R: 0.045, r: 0.016, m: W, k: 0.01 },
      { t: 'cap', a: [0, 0.48, 0.03], b: [0, 0.57, 0.03], r: 0.023, m: P, k: 0.01 }
    ];
    for (const sx of [-1, 1]) {
      n.push({ t: 'ell', c: [sx * 0.115, 0.45, 0.03], r: [0.055, 0.045, 0.05], m: Y, k: 0.03, n: [0.006, 50] });
      n.push({ t: 'cap', a: [sx * 0.12, 0.43, 0.03], b: [sx * 0.135, 0.3, -0.04], r: 0.023, m: P, k: 0.015 });
      n.push({ t: 'cap', a: [sx * 0.135, 0.3, -0.04], b: [sx * 0.1, 0.22, -0.13], r: 0.02, m: P, k: 0.015 });
      n.push({ t: 'sph', c: [sx * 0.095, 0.21, -0.145], r: 0.026, m: P, k: 0.01 });
      for (let f = 0; f < 3; f++) n.push({ t: 'cap', a: [sx * 0.095, 0.2, -0.16], b: [sx * (0.085 + f * 0.012), 0.165, -0.19], r: 0.006, m: P, k: 0.006 });
      n.push({ t: 'cap', a: [sx * 0.07, 0.07, -0.08], b: [sx * 0.08, 0.05, -0.32], r: 0.031, r2: 0.026, m: P, k: 0.02 });
      n.push({ t: 'ell', c: [sx * 0.08, 0.045, -0.37], r: [0.036, 0.03, 0.056], m: B, k: 0.012 });
    }
    // a cracked-off knee showing the hollow inside
    n.push({ t: 'sph', c: [0.085, 0.085, -0.2], r: 0.022, op: 's', k: 0.004, sm: B, n: [0.006, 80] });
    // a round lace collar, three little pearl buttons down the pinafore, puffed shoulders, a scalloped lace hem,
    // a big sash bow at the back and the straps of her shoes
    n.push({ t: 'ell', c: [0, 0.475, 0.02], r: [0.1, 0.022, 0.085], m: W, k: 0.01, n: [0.003, 70] });
    for (const sx of [-1, 1]) n.push({ t: 'ell', c: [sx * 0.045, 0.47, -0.055], r: [0.05, 0.012, 0.035], rot: [0, sx * 0.4, 0], m: W, k: 0.006 });
    for (let i = 0; i < 3; i++) n.push({ t: 'sph', c: [0, 0.4 - i * 0.055, -0.06], r: 0.011, m: P, k: 0.002 });
    for (const sx of [-1, 1]) n.push({ t: 'ell', c: [sx * 0.12, 0.47, 0.03], r: [0.06, 0.05, 0.055], m: Y, k: 0.02, n: [0.004, 50] });
    for (let k = 0; k < 18; k++) { const a = k / 18 * Math.PI * 2; n.push({ t: 'sph', c: [Math.cos(a) * 0.26, 0.03, 0.02 + Math.sin(a) * 0.25], r: 0.028, m: W, k: 0.01 }); }
    n.push({ t: 'ell', c: [-0.07, 0.3, 0.11], r: [0.07, 0.045, 0.025], rot: [0, 0, 0.4], m: W, k: 0.01 });
    n.push({ t: 'ell', c: [0.07, 0.3, 0.11], r: [0.07, 0.045, 0.025], rot: [0, 0, -0.4], m: W, k: 0.01 });
    n.push({ t: 'sph', c: [0, 0.3, 0.115], r: 0.025, m: W, k: 0.006 });
    for (const sx of [-1, 1]) { n.push({ t: 'cap', a: [sx * 0.05, 0.24, 0.11], b: [sx * 0.08, 0.14, 0.13], r: 0.014, m: W, k: 0.005 }); n.push({ t: 'cap', a: [sx * 0.05, 0.06, -0.35], b: [sx * 0.11, 0.06, -0.35], r: 0.008, m: B }); }
    return SDF.mesh(n, [-0.33, -0.02, -0.46], [0.33, 0.62, 0.3], 80);
  },
  // Marigold head: shattered porcelain face (a whole cheek missing, hollow socket, milky eye),
  // parted lips, matted raven hair hanging in clumps over one side
  mg_head: () => {
    // Posie: the RIGHT side of the skull is shattered inward (clockwork shows through, drawn in submitDoll),
    // the right socket is a hollow black void, the left keeps a glowing teal glass eye; rose yarn hair
    const P = MAT.porcelain, H = MAT.lining, D = MAT.rubber;
    const n = [
      { t: 'ell', c: [0, 0.035, 0.03], r: [0.16, 0.155, 0.155], m: H, n: [0.008, 50] },
      { t: 'ell', c: [0.02, -0.03, -0.12], r: [0.14, 0.14, 0.09], op: 's', k: 0.02, sm: H },
      { t: 'ell', c: [0, 0, 0], r: [0.14, 0.155, 0.135], m: P },
      { t: 'ell', c: [0.07, -0.05, -0.085], r: [0.05, 0.045, 0.045], m: P, k: 0.05 },
      { t: 'ell', c: [-0.07, -0.05, -0.085], r: [0.05, 0.045, 0.045], m: P, k: 0.05 },
      { t: 'sph', c: [0, -0.012, -0.136], r: 0.013, m: P, k: 0.012 },
      { t: 'sph', c: [-0.05, 0.016, -0.125], r: 0.036, op: 's', k: 0.008, sm: D },
      { t: 'sph', c: [0.05, 0.013, -0.125], r: 0.035, op: 's', k: 0.008, sm: D },
      { t: 'ell', c: [0, -0.072, -0.126], r: [0.026, 0.012, 0.02], op: 's', k: 0.004, sm: D },
      // shattered left cheek and temple: a jagged hole into the hollow head
      { t: 'box', c: [-0.11, 0.04, -0.075], h: [0.04, 0.05, 0.04], rot: [0.4, 0.5, 0.7], op: 's', k: 0.002, sm: D, n: [0.012, 70] },
      { t: 'ell', c: [0, 0, 0], r: [0.125, 0.14, 0.12], op: 's', k: 0.0, sm: D }
    ];
    // crack lines radiating from the hole
    const cr = [[-0.06, 0.09, -0.12, 0.02, 0.13, -0.11], [-0.04, -0.02, -0.13, 0.03, -0.09, -0.12], [-0.07, 0.11, -0.1, -0.03, 0.15, -0.03], [-0.02, 0.04, -0.14, 0.05, 0.08, -0.13]];
    for (const c of cr) n.push({ t: 'cap', a: [c[0], c[1], c[2]], b: [c[3], c[4], c[5]], r: 0.0026, op: 's', sm: D, n: [0.0015, 140] });
    // matted clumps of hair hanging down the back and over the right side of the face
    // pink painted lipstick on a small porcelain mouth: a cupid's-bow upper lip and a fuller lower lip
    for (const sx of [-1, 1]) n.push({ t: 'ell', c: [sx * 0.01, -0.066, -0.132], r: [0.015, 0.0065, 0.008], rot: [0, 0, sx * -0.3], m: MAT.lining, k: 0.002 });
    n.push({ t: 'ell', c: [0, -0.079, -0.131], r: [0.021, 0.0085, 0.009], m: MAT.lining, k: 0.002 });
    // the parting between her lips
    n.push({ t: 'cap', a: [-0.019, -0.0725, -0.142], b: [0.019, -0.0725, -0.142], r: 0.0022, op: 's', sm: D });
    // rose-red rouge painted on both cheeks
    for (const sx of [-1, 1]) n.push({ t: 'ell', c: [sx * 0.078, -0.042, -0.122], r: [0.03, 0.021, 0.008], rot: [sx * 0.55, 0, 0], m: MAT.lining, k: 0.006, n: [0.0015, 90] });
    // porcelain ears; the left one has a chip knocked out of its rim
    for (const s of [-1, 1]) n.push({ t: 'ell', c: [s * 0.142, -0.005, 0.005], r: [0.022, 0.045, 0.03], m: P, k: 0.012 });
    n.push({ t: 'box', c: [0.165, 0.03, -0.005], h: [0.02, 0.02, 0.025], rot: [0.3, 0.2, 0.6], op: 's', k: 0.002, sm: D, n: [0.004, 90] });
    // a patch of hair torn out at the side, leaving scraped bare porcelain (clumps 3-5 are missing)
    for (let r = 0; r < 14; r++) {
      if (r >= 3 && r <= 5) continue;
      const ang = Math.PI * 0.2 + (r / 13) * Math.PI * 1.6;
      const bx = Math.sin(ang) * 0.15, bz = -Math.cos(ang) * 0.14 + 0.03;
      const len = 0.16 + ((r * 37) % 7) * 0.025;
      n.push({ t: 'cap', a: [bx, 0.06, bz], b: [bx * 1.12 + Math.sin(r) * 0.015, 0.06 - len, bz * 1.1 + 0.02], r: 0.03, r2: 0.012, m: H, k: 0.025, n: [0.006, 70] });
    }
    n.push({ t: 'cap', a: [0.08, 0.1, -0.12], b: [0.1, -0.08, -0.15], r: 0.022, r2: 0.01, m: H, k: 0.02, n: [0.004, 80] });
    // a web of fine red-brown cracks spreading across the face from the break
    const WEB = [[0.0, 0.13, -0.09, -0.06, 0.04, -0.135], [-0.02, 0.07, -0.13, -0.09, 0.08, -0.11], [-0.03, -0.01, -0.14, -0.1, -0.06, -0.11], [0.0, -0.04, -0.14, -0.05, -0.11, -0.12],
      [-0.06, 0.04, -0.13, -0.12, 0.0, -0.08], [-0.05, 0.11, -0.1, -0.11, 0.1, -0.06], [0.02, 0.03, -0.14, 0.0, -0.09, -0.13], [-0.08, -0.03, -0.12, -0.12, -0.08, -0.07],
      [0.03, 0.1, -0.12, 0.06, 0.15, -0.07], [0.01, -0.1, -0.12, -0.06, -0.13, -0.09]];
    for (const c of WEB) n.push({ t: 'cap', a: [c[0], c[1], c[2]], b: [c[3], c[4], c[5]], r: 0.0018, op: 's', sm: MAT.lining, n: [0.0012, 150] });
    // mirror the whole sculpt so the damage sits on her right side (+x)
    for (const k of n) {
      for (const f of ['c', 'a', 'b']) if (k[f]) k[f] = [-k[f][0], k[f][1], k[f][2]];
      if (k.rot) k.rot = [k.rot[0], -k.rot[1], -k.rot[2]];
    }
    // a bigger, deeper break into the right temple
    n.push({ t: 'ell', c: [0.12, 0.06, -0.04], r: [0.035, 0.05, 0.05], op: 's', k: 0.003, sm: D, n: [0.012, 70] });
    // a faded teal ribbon bow on the left side of her hair, thin painted brows and lashes
    n.push({ t: 'ell', c: [-0.1, 0.16, -0.02], r: [0.05, 0.03, 0.02], rot: [0, 0.3, 0.5], m: MAT.handTeal, k: 0.006 });
    n.push({ t: 'ell', c: [-0.15, 0.12, 0.0], r: [0.05, 0.03, 0.02], rot: [0, 0.6, -0.4], m: MAT.handTeal, k: 0.006 });
    n.push({ t: 'sph', c: [-0.125, 0.14, -0.012], r: 0.018, m: MAT.handTeal, k: 0.004 });
    for (const sx of [-1, 1]) {
      n.push({ t: 'cap', a: [sx * 0.025, 0.065, -0.135], b: [sx * 0.075, 0.07, -0.125], r: 0.004, m: D });
      for (let k = 0; k < 3; k++) n.push({ t: 'cap', a: [sx * (0.03 + k * 0.017), 0.046, -0.142], b: [sx * (0.032 + k * 0.019), 0.056, -0.149], r: 0.0025, m: D });
    }
    return SDF.mesh(n, [-0.24, -0.26, -0.22], [0.24, 0.22, 0.24], 110);
  },
  // her navy hooded cloak (Deep Works only): a deep hood with a pointed back and a dark lining, its brim folded
  // forward (origin at the head's centre, face toward -z)...
  mg_hood: () => {
    const NB = -1, IN = MAT.canvas, n = [
      { t: 'ell', c: [0, 0.03, 0.03], r: [0.215, 0.225, 0.22], m: NB, n: [0.005, 30] },
      { t: 'cap', a: [0, 0.06, 0.12], b: [0, 0.0, 0.3], r: 0.12, r2: 0.03, m: NB, k: 0.06, n: [0.005, 30] },
      { t: 'ell', c: [0, 0.0, 0.0], r: [0.18, 0.2, 0.19], op: 's', k: 0.01, sm: IN },
      { t: 'ell', c: [0.0, -0.035, -0.2], r: [0.125, 0.16, 0.16], op: 's', k: 0.025, sm: IN },
      { t: 'tor', c: [0.0, -0.01, -0.1], R: 0.15, r: 0.022, rot: [0, Math.PI / 2 - 0.12, 0], m: NB, k: 0.03, n: [0.004, 40] },
      { t: 'box', c: [0, -0.24, 0], h: [0.3, 0.06, 0.3], op: 's', k: 0.02, sm: NB }
    ];
    // soft folds over the crown
    for (let k = 0; k < 5; k++) { const x = -0.12 + k * 0.06; n.push({ t: 'cap', a: [x, 0.2, -0.06], b: [x * 1.2, 0.05, 0.2], r: 0.016, m: NB, k: 0.03 }); }
    return SDF.mesh(n, [-0.27, -0.24, -0.27], [0.27, 0.29, 0.34], 66);
  },
  // and the cloak itself: a high collar, a shoulder cape falling past her knees in soft vertical folds, open down
  // the front in a widening V over her dress, pewter buttons down both edges and a ragged hem (origin at her seat)
  mg_cape: () => {
    // one continuous bell of heavy cloth, wide enough to clear her dress all the way down (nothing pokes
    // through), open down the front in a V that widens toward the hem; folds are ridges laid ON the shell
    const NB = -1, P = MAT.steel, IN = MAT.canvas, n = [];
    const rOut = y => 0.125 + (0.6 - y) / 0.58 * 0.235, rIn = y => rOut(y) - 0.022;   // radius at height y
    n.push({ t: 'cap', a: [0, 0.6, 0.03], b: [0, 0.02, 0.04], r: rOut(0.6), r2: rOut(0.02), m: NB, n: [0.004, 26] });
    n.push({ t: 'cap', a: [0, 0.64, 0.03], b: [0, -0.02, 0.04], r: rIn(0.64), r2: rIn(-0.02), op: 's', k: 0.004, sm: IN });
    n.push({ t: 'tor', c: [0, 0.57, 0.03], R: 0.112, r: 0.032, m: NB, k: 0.02 });
    n.push({ t: 'box', c: [0, -0.06, 0], h: [0.6, 0.07, 0.6], op: 's', sm: NB });
    // the front: closed, with only a narrow buttoned gap down the middle (barely wider at the hem)
    n.push({ t: 'cap', a: [0, 0.5, 0.03 - rOut(0.5)], b: [0, 0.0, 0.04 - rOut(0.0)], r: 0.008, r2: 0.022, op: 's', k: 0.004, sm: IN });
    // soft vertical folds round the sides and back, half sunk into the shell (none across the opening)
    for (let k = 0; k < 13; k++) {
      const a = Math.PI * 1.5 + 0.3 + k / 12 * (Math.PI * 2 - 0.6);
      const top = 0.5, bot = 0.06, rt = rOut(top) - 0.006, rb = rOut(bot) - 0.008;
      n.push({ t: 'cap', a: [Math.cos(a) * rt, top, 0.03 + Math.sin(a) * rt], b: [Math.cos(a) * rb, bot, 0.04 + Math.sin(a) * rb], r: 0.01, r2: 0.022, m: NB, k: 0.025, n: [0.002, 40] });
    }
    // a frayed hem: shallow bites out of the bottom edge
    for (let k = 0; k < 18; k++) { const a = k / 18 * Math.PI * 2, rr = rOut(0.02); n.push({ t: 'sph', c: [Math.cos(a) * rr, 0.02, 0.04 + Math.sin(a) * rr], r: 0.026 + (k % 3) * 0.008, op: 's', k: 0.008, sm: NB }); }
    // pewter buttons down both edges of the opening
    for (const sx of [-1, 1]) for (let i = 0; i < 7; i++) {
      const y = 0.52 - i * 0.07, half = 0.008 + (0.5 - y) / 0.5 * 0.014 + 0.013, ro = rOut(y);
      const x = sx * Math.min(half, ro * 0.9), z = 0.035 - Math.sqrt(Math.max(0.0001, ro * ro - x * x));
      n.push({ t: 'sph', c: [x, y, z], r: 0.011, m: P, k: 0.002 });
    }
    return SDF.mesh(n, [-0.42, -0.02, -0.42], [0.42, 0.7, 0.42], 74);
  },
  // Mister Thimble (ally): soft, round, well-loved plush bear in auburn/chestnut fur, a slate vest with
  // brass buttons, a pale belly, sewn-on patches and cross-stitched seams, chubby legs and bean-toed feet
  th_body: () => {
    const F = MAT.furTan, R = MAT.lining, W = MAT.furTan, D = MAT.rubber, V = MAT.clothTeal, n = [
      { t: 'ell', c: [0, 1.0, 0], r: [0.41, 0.5, 0.34], m: F, n: [0.018, 9] },
      { t: 'ell', c: [0, 0.92, -0.17], r: [0.27, 0.32, 0.16], m: W, k: 0.08, n: [0.008, 30] },
      { t: 'ell', c: [0, 1.08, 0], r: [0.43, 0.41, 0.36], m: V, k: 0.01, n: [0.006, 30] },
      { t: 'box', c: [0, 0.62, 0], h: [0.6, 0.2, 0.6], op: 's', k: 0.01, sm: F },
      { t: 'ell', c: [0, 1.44, -0.3], r: [0.13, 0.15, 0.14], op: 's', k: 0.03, sm: W },
      // (the vest buttons up the front: one edge laid over the other, a loose hem)
      { t: 'box', c: [0.075, 1.0, -0.352], h: [0.012, 0.26, 0.012], rr: 0.006, rot: [0, 0, 0.02], m: V, k: 0.02 },
      { t: 'tor', c: [0, 0.8, 0], R: 0.345, r: 0.02, m: MAT.vest, k: 0.02, n: [0.01, 14] },
      { t: 'cap', a: [-0.3, 1.27, 0], b: [-0.42, 1.08, 0], r: 0.12, op: 's', k: 0.04, sm: F },
      { t: 'cap', a: [0.3, 1.27, 0], b: [0.42, 1.08, 0], r: 0.12, op: 's', k: 0.04, sm: F },
      { t: 'box', c: [0.1, 1.5, 0.2], h: [0.04, 0.055, 0.004], rot: [0.3, 0.4, 0.2], m: W, k: 0.004 }
    ];
    for (let i = 0; i < 4; i++) for (const sx of [-1, 1]) n.push({ t: 'cyl', c: [sx * 0.125, 1.32 - i * 0.13, -0.33 + i * 0.012], r: 0.019, h: 0.006, rot: [0, Math.PI / 2, 0], m: MAT.copper, k: 0.004 });
    // sewn-on patches and cross-stitched side seams
    n.push({ t: 'box', c: [-0.25, 0.78, -0.25], h: [0.09, 0.075, 0.015], rr: 0.014, rot: [0.5, -0.5, 0.2], m: MAT.clothWine, k: 0.008 });
    n.push({ t: 'box', c: [0.28, 0.82, -0.2], h: [0.08, 0.08, 0.015], rr: 0.014, rot: [0.4, 0.6, -0.3], m: W, k: 0.008 });
    for (let i = 0; i < 8; i++) {
      const yy = 0.68 + i * 0.09, side = i % 2 ? 1 : -1;
      const rr = Math.sqrt(Math.max(0.05, 1 - ((yy - 1.0) / 0.5) ** 2));
      const cx = side * 0.41 * rr, m = i % 3 ? MAT.paint : R;
      n.push({ t: 'cap', a: [cx, yy - 0.018, -0.018], b: [cx, yy + 0.018, 0.018], r: 0.005, m, k: 0.002 });
      n.push({ t: 'cap', a: [cx, yy + 0.018, -0.018], b: [cx, yy - 0.018, 0.018], r: 0.005, m, k: 0.002 });
    }
    // chubby legs: round thighs blending into the hips, short shins, big soft feet with pale soles and bean toes
    for (const sx of [-1, 1]) {
      n.push({ t: 'ell', c: [sx * 0.2, 0.62, 0], r: [0.19, 0.2, 0.19], m: F, k: 0.1, n: [0.012, 10] });
      n.push({ t: 'cap', a: [sx * 0.21, 0.5, 0], b: [sx * 0.23, 0.18, -0.02], r: 0.155, r2: 0.14, m: F, k: 0.08, n: [0.012, 10] });
      n.push({ t: 'ell', c: [sx * 0.24, 0.1, -0.1], r: [0.17, 0.11, 0.24], m: MAT.burnt, k: 0.07, n: [0.005, 30] });
      for (const t of [-1, 0, 1]) n.push({ t: 'cap', a: [sx * 0.24 + t * 0.055, 0.2, -0.24], b: [sx * 0.24 + t * 0.055, 0.12, -0.33], r: 0.005, m: MAT.paint });
      n.push({ t: 'cap', a: [sx * 0.4, 0.55, -0.02], b: [sx * 0.42, 0.68, -0.02], r: 0.004, m: MAT.paint, k: 0.002 });
    }
    // grey stripes running down the green vest
    for (let i = -3; i <= 3; i++) {
      const x = i * 0.1 + (i > 0 ? 0.03 : i < 0 ? -0.03 : 0);
      if (Math.abs(x) < 0.08) continue;
      for (let j = 0; j < 6; j++) {
        const y0 = 0.75 + j * 0.12, y1 = y0 + 0.12;
        const z0 = -0.362 * Math.sqrt(Math.max(0.02, 1 - (x / 0.43) ** 2 - ((y0 - 1.08) / 0.41) ** 2)), z1 = -0.362 * Math.sqrt(Math.max(0.02, 1 - (x / 0.43) ** 2 - ((y1 - 1.08) / 0.41) ** 2));
        n.push({ t: 'cap', a: [x, y0, z0], b: [x, y1, z1], r: 0.008, m: MAT.vest, k: 0.002 });
      }
    }
    // a dark grey neckerchief knotted at the collar, with red fur tufts poking out round the neck
    n.push({ t: 'tor', c: [0, 1.5, -0.02], R: 0.2, r: 0.04, m: MAT.vest, k: 0.02, n: [0.004, 40] });
    for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; n.push({ t: 'cap', a: [Math.cos(a) * 0.2, 1.52, Math.sin(a) * 0.2], b: [Math.cos(a) * 0.27, 1.5, Math.sin(a) * 0.26], r: 0.025, r2: 0.006, m: MAT.hairRed, k: 0.008 }); }
    // the satchel strap: a worn leather belt from the +x shoulder down across the chest to the -x hip, a big
    // gold coin badge with a smiley face pinned on it, and a brown leather satchel hanging at the hip
    for (let i = 0; i < 8; i++) {
      const t0 = i / 8, t1 = (i + 1) / 8, P0 = [0.3 - t0 * 0.7, 1.46 - t0 * 0.7], P1 = [0.3 - t1 * 0.7, 1.46 - t1 * 0.7];
      const zf = (x, y) => -0.375 * Math.sqrt(Math.max(0.05, 1 - (x / 0.45) ** 2 - ((y - 1.08) / 0.43) ** 2));
      n.push({ t: 'cap', a: [P0[0], P0[1], zf(P0[0], P0[1])], b: [P1[0], P1[1], zf(P1[0], P1[1])], r: 0.036, m: MAT.vest, k: 0.006 });
      if (i % 2) n.push({ t: 'cap', a: [P0[0] + 0.012, P0[1] + 0.012, zf(P0[0], P0[1]) - 0.034], b: [P0[0] - 0.02, P0[1] - 0.02, zf(P0[0], P0[1]) - 0.034], r: 0.004, m: MAT.porcelain });
    }
    // its buckle, two big sewn buttons down the vest, staples up the breastbone, red fur out of the armholes
    for (const [a, b] of [[[-0.03, 1.06], [0.05, 1.14]], [[0.05, 1.14], [0.0, 1.19]], [[0.0, 1.19], [-0.08, 1.11]], [[-0.08, 1.11], [-0.03, 1.06]]]) n.push({ t: 'cap', a: [a[0], a[1], -0.405], b: [b[0], b[1], -0.405], r: 0.011, m: MAT.steel, k: 0.002 });
    for (const y of [0.98, 0.84]) { const z = -0.34 - 0.02 * (y > 0.9 ? 1 : 0); n.push({ t: 'cyl', c: [0.02, y, z - 0.012], r: 0.034, h: 0.01, rr: 0.004, rot: [0, Math.PI / 2, 0], m: MAT.copper, k: 0.003 }); for (const e of [-0.01, 0.01]) n.push({ t: 'sph', c: [0.02 + e, y, z - 0.026], r: 0.006, op: 's', sm: D }); }
    for (let i = 0; i < 26; i++) { const sx = i % 2 ? 1 : -1, a = (i >> 1) / 13 * Math.PI * 2; n.push({ t: 'cap', a: [sx * 0.37, 1.3 + Math.cos(a) * 0.12, Math.sin(a) * 0.12], b: [sx * (0.42 + (i % 3) * 0.012), 1.3 + Math.cos(a) * 0.17, Math.sin(a) * 0.17], r: 0.022, r2: 0.006, m: MAT.hairRed, k: 0.01, n: [0.006, 60] }); }
    n.push({ t: 'tor', c: [0.13, 1.28, -0.384], R: 0.074, r: 0.011, rot: [0, Math.PI / 2, 0], m: MAT.copper, k: 0.004 });
    n.push({ t: 'cyl', c: [0.13, 1.28, -0.372], r: 0.076, h: 0.014, rot: [0.25, Math.PI / 2, 0], m: MAT.copper, k: 0.004 });
    for (const ex of [-0.018, 0.018]) n.push({ t: 'sph', c: [0.13 + ex, 1.295, -0.385], r: 0.008, m: D });
    n.push({ t: 'tor', c: [0.13, 1.272, -0.384], R: 0.022, r: 0.005, rot: [0, Math.PI / 2, 0], m: D });
    n.push({ t: 'box', c: [-0.43, 0.8, -0.02], h: [0.06, 0.13, 0.16], rr: 0.035, m: MAT.burnt, k: 0.02, n: [0.004, 40] });
    n.push({ t: 'box', c: [-0.45, 0.88, -0.02], h: [0.05, 0.06, 0.165], rr: 0.03, m: MAT.burnt, k: 0.01 });
    n.push({ t: 'box', c: [-0.5, 0.82, -0.02], h: [0.008, 0.02, 0.025], m: MAT.copper, k: 0.002 });
    n.push({ t: 'cap', a: [-0.38, 0.92, -0.12], b: [-0.42, 1.2, 0.18], r: 0.024, m: MAT.burnt, k: 0.006 });
    n.push({ t: 'box', c: [-0.2, 1.2, -0.33], h: [0.065, 0.05, 0.012], rr: 0.008, rot: [0.25, -0.3, 0], m: V, k: 0.006 });
    n.push({ t: 'box', c: [-0.2, 1.255, -0.33], h: [0.04, 0.02, 0.01], rr: 0.005, rot: [0.25, -0.3, 0.2], m: MAT.lining, k: 0.003 });
    n.push({ t: 'sph', c: [0, 0.78, 0.33], r: 0.09, m: F, k: 0.04, n: [0.012, 12] });
    for (const [x, y, z] of [[0.3, 0.5, -0.12], [-0.28, 0.42, -0.14], [0.22, 0.25, -0.17], [-0.2, 0.2, -0.16], [0.36, 1.2, 0.2], [-0.35, 1.0, 0.24]]) {
      n.push({ t: 'cap', a: [x - 0.014, y - 0.014, z], b: [x + 0.014, y + 0.014, z], r: 0.005, m: MAT.paint, k: 0.002 });
      n.push({ t: 'cap', a: [x - 0.014, y + 0.014, z], b: [x + 0.014, y - 0.014, z], r: 0.005, m: MAT.paint, k: 0.002 });
    }
    for (const [x, y, z] of [[0.33, 0.62, -0.1], [-0.12, 0.3, -0.18]]) n.push({ t: 'sph', c: [x, y, z], r: 0.022, op: 's', k: 0.006, sm: D });
    n.push({ t: 'cap', a: [-0.02, 0.86, -0.33], b: [0.02, 0.9, -0.33], r: 0.005, m: MAT.paint }); n.push({ t: 'cap', a: [0.02, 0.86, -0.33], b: [-0.02, 0.9, -0.33], r: 0.005, m: MAT.paint });
    return SDF.mesh(n, [-0.62, -0.05, -0.62], [0.62, 1.62, 0.52], 88);
  },
  th_head_shut: () => sculptThimbleHead(0),
  th_head_smile: () => sculptThimbleHead(1),
  th_head_talk: () => sculptThimbleHead(2),
  th_ear_l: () => sculptMorselEar(-1),
  th_ear_r: () => sculptMorselEar(1),
  // Mister Thimble's arm: soft fur sleeve, round paw with a pale pad
  th_arm: () => {
    const n = [
      { t: 'cap', a: [0, 0.04, 0], b: [0, 0.78, 0], r: 0.125, r2: 0.105, m: MAT.furTan, n: [0.012, 12] },
      // a patched, mismatched work glove: grey-green palm, mustard, maroon and teal patches, stitched fingers
      { t: 'ell', c: [0, 0.9, -0.01], r: [0.15, 0.14, 0.12], m: MAT.vest, k: 0.06, n: [0.004, 40] },
      { t: 'tor', c: [0, 0.78, 0], R: 0.12, r: 0.03, m: MAT.paint, k: 0.02 },
      { t: 'ell', c: [0.07, 0.93, -0.09], r: [0.06, 0.06, 0.03], m: MAT.paint, k: 0.01 },
      { t: 'ell', c: [-0.08, 0.86, -0.08], r: [0.05, 0.05, 0.03], m: MAT.lining, k: 0.01 },
      { t: 'ell', c: [-0.04, 0.96, 0.09], r: [0.06, 0.05, 0.03], m: MAT.handTeal, k: 0.01 },
      { t: 'cap', a: [-0.07, 1.0, -0.03], b: [-0.09, 1.13, -0.05], r: 0.04, r2: 0.034, m: MAT.paint, k: 0.02 },
      { t: 'cap', a: [0.0, 1.02, -0.03], b: [0.0, 1.16, -0.05], r: 0.04, r2: 0.034, m: MAT.vest, k: 0.02 },
      { t: 'cap', a: [0.07, 1.0, -0.03], b: [0.09, 1.12, -0.05], r: 0.038, r2: 0.032, m: MAT.lining, k: 0.02 },
      { t: 'cap', a: [0.13, 0.9, -0.04], b: [0.19, 0.98, -0.08], r: 0.036, r2: 0.03, m: MAT.vest, k: 0.02 },
      { t: 'cap', a: [0.11, 0.3, -0.05], b: [0.11, 0.6, -0.06], r: 0.004, m: MAT.paint, k: 0.002 },
      // raised pink veins running down to the glove
      { t: 'cap', a: [-0.05, 0.36, -0.112], b: [-0.02, 0.5, -0.112], r: 0.0075, m: MAT.handRose, k: 0.003 }, { t: 'cap', a: [-0.02, 0.5, -0.112], b: [-0.05, 0.64, -0.1], r: 0.0075, m: MAT.handRose, k: 0.003 },
      { t: 'cap', a: [-0.02, 0.5, -0.112], b: [0.04, 0.6, -0.1], r: 0.006, m: MAT.handRose, k: 0.003 }, { t: 'cap', a: [0.04, 0.24, -0.115], b: [0.06, 0.38, -0.105], r: 0.006, m: MAT.handRose, k: 0.003 }
    ];
    // staples up the seam, a ragged fur cuff, stitches round every fingertip
    for (let i = 0; i < 6; i++) n.push({ t: 'cap', a: [0.085, 0.2 + i * 0.09, -0.09], b: [0.125, 0.205 + i * 0.09, -0.045], r: 0.0065, m: MAT.paint, k: 0.002 });
    for (let i = 0; i < 11; i++) { const a = i / 11 * Math.PI * 2; n.push({ t: 'cap', a: [Math.cos(a) * 0.1, 0.72, Math.sin(a) * 0.1], b: [Math.cos(a) * 0.155, 0.69 - (i % 3) * 0.02, Math.sin(a) * 0.155], r: 0.026, r2: 0.007, m: i % 3 ? MAT.furLight : MAT.hairRed, k: 0.01, n: [0.006, 50] }); }
    for (const x of [-0.085, 0, 0.085]) n.push({ t: 'tor', c: [x, 1.085, -0.045], R: 0.034, r: 0.0055, m: MAT.rubber, k: 0.002 });
    return SDF.mesh(n, [-0.24, -0.08, -0.2], [0.26, 1.24, 0.2], 58);
  },
  // The Usher's robe (ground origin): tapered, layered, frayed hem
  us_robe: () => {
    const C = MAT.canvas, n = [
      { t: 'cap', a: [0, 0.35, 0], b: [0, 1.95, 0], r: 0.52, r2: 0.2, m: C, n: [0.03, 7] },
      { t: 'ell', c: [0, 1.82, 0.02], r: [0.38, 0.18, 0.24], m: C, k: 0.12 },
      { t: 'box', c: [0, 0.1, 0], h: [0.8, 0.28, 0.8], op: 's', k: 0.02, sm: C, n: [0.12, 6] },
      { t: 'cap', a: [0, 0.2, -0.2], b: [0, 1.3, -0.45], r: 0.08, op: 's', k: 0.05, sm: C }
    ];
    return SDF.mesh(n, [-0.65, 0.2, -0.65], [0.65, 2.2, 0.65], 60);
  },
  // The Usher's hood (head origin), opening facing -z
  us_hood: () => {
    const C = MAT.canvas, n = [
      { t: 'ell', c: [0, 0.03, 0.05], r: [0.29, 0.36, 0.32], m: C, n: [0.012, 16] },
      { t: 'cap', a: [0, 0.18, 0.22], b: [0, 0.45, 0.42], r: 0.1, r2: 0.02, m: C, k: 0.1 },
      { t: 'ell', c: [0, 0, 0.0], r: [0.24, 0.31, 0.27], op: 's', k: 0.02, sm: MAT.rubber },
      { t: 'box', c: [0, -0.03, -0.3], h: [0.2, 0.25, 0.18], rr: 0.06, op: 's', k: 0.04, sm: MAT.rubber }
    ];
    return SDF.mesh(n, [-0.35, -0.4, -0.35], [0.35, 0.55, 0.6], 52);
  },
  // SCYTHE-HOUND SAMUEL ---------------------------------------------------------------------------------
  // his head (head centre at origin, facing -z): a round furry dog head (drawn in brown fur) with a pale painted
  // MASK of a face on the front - two round hollow black eyes, a small black dog nose, round red cheeks and a
  // huge black grin from cheek to cheek with a row of square white teeth top and bottom. The long floppy ears
  // and the party hat are drawn live so they swing
  cherub_head: () => {
    const M = -1, D = MAT.rubber, W = MAT.plastic, F = MAT.furTan, n = [
      { t: 'ell', c: [0, 0.015, 0.05], r: [0.195, 0.2, 0.19], m: F, n: [0.012, 22] },
      { t: 'ell', c: [0, -0.01, -0.035], r: [0.185, 0.195, 0.14], m: M, k: 0.03, n: [0.0015, 30] },
      { t: 'ell', c: [0, -0.07, -0.07], r: [0.15, 0.1, 0.12], m: M, k: 0.05 }
    ];
    const zf = (x, y) => -0.035 - 0.14 * Math.sqrt(Math.max(0.02, 1 - (x / 0.185) ** 2 - ((y + 0.01) / 0.195) ** 2)) - (y < -0.04 ? 0.02 * Math.min(1, (-0.04 - y) / 0.05) : 0);
    // the eyes: round hollow black sockets
    for (const sx of [-1, 1]) n.push({ t: 'ell', c: [sx * 0.07, 0.05, zf(sx * 0.07, 0.05) + 0.012], r: [0.044, 0.047, 0.04], op: 's', k: 0.008, sm: D });
    // the small black dog nose, glossy, and the red cheeks
    n.push({ t: 'ell', c: [0, -0.01, zf(0, -0.01) - 0.008], r: [0.026, 0.018, 0.016], m: D, k: 0.005 });
    n.push({ t: 'sph', c: [-0.008, -0.002, zf(0, -0.002) - 0.02], r: 0.005, m: W });
    for (const sx of [-1, 1]) n.push({ t: 'ell', c: [sx * 0.122, -0.032, zf(sx * 0.122, -0.032) - 0.002], r: [0.032, 0.03, 0.008], m: MAT.lining, k: 0.004 });
    // the grin: a wide black crescent painted on, square white teeth along the top and the bottom
    const g = t => { const x = -0.135 + t * 0.27; return [x, -0.052 - Math.sin(t * Math.PI) * 0.06]; };
    for (let i = 0; i < 14; i++) {
      const [x0, y0] = g(i / 14), [x1, y1] = g((i + 1) / 14), th = 0.012 + Math.sin((i + 0.5) / 14 * Math.PI) * 0.03;
      n.push({ t: 'cap', a: [x0, y0 - th * 0.5, zf(x0, y0) - 0.003], b: [x1, y1 - th * 0.5, zf(x1, y1) - 0.003], r: th, m: D, k: 0.003 });
      if (i > 1 && i < 12) {
        const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
        n.push({ t: 'box', c: [cx, cy - 0.006, zf(x0, y0) - 0.008], h: [0.0085, 0.009, 0.004], rr: 0.002, m: W, k: 0.001 });
        if (i > 2 && i < 11) n.push({ t: 'box', c: [cx, cy - th + 0.004, zf(x0, cy - th) - 0.008], h: [0.0075, 0.008, 0.004], rr: 0.002, m: W, k: 0.001 });
      }
    }
    // a crack across the mask from the brow
    n.push({ t: 'cap', a: [0.05, 0.19, -0.08], b: [0.12, 0.08, -0.14], r: 0.0035, op: 's', sm: D, n: [0.003, 70] });
    // shaggy fur round the back of the mask's rim
    for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; n.push({ t: 'cap', a: [Math.cos(a) * 0.16, Math.sin(a) * 0.17, 0.02], b: [Math.cos(a) * 0.22, Math.sin(a) * 0.22 - 0.02, 0.06], r: 0.04, r2: 0.008, m: F, k: 0.02, n: [0.01, 24] }); }
    return SDF.mesh(n, [-0.3, -0.3, -0.26], [0.3, 0.28, 0.28], 96);
  },
  // the ruff on its own (head origin, below the chin): a blue band and big pointed white pleats
  cherub_ruff: () => {
    const n = [{ t: 'tor', c: [0, 0, 0], R: 0.12, r: 0.035, m: MAT.furBlue, n: [0.004, 40] }];
    for (let k = 0; k < 18; k++) { const a = k / 18 * Math.PI * 2, up = k % 2 ? 0.025 : -0.01; n.push({ t: 'cap', a: [Math.sin(a) * 0.08, 0.01, Math.cos(a) * 0.08], b: [Math.sin(a) * 0.26, up, Math.cos(a) * 0.26], r: 0.038, r2: 0.006, m: MAT.porcelain, k: 0.01 }); }
    return SDF.mesh(n, [-0.3, -0.06, -0.3], [0.3, 0.08, 0.3], 56);
  },
  // one armoured body segment of Samuel's long back (facing -z): a rounded shell drawn in the draw colour, steel
  // rim plates front and back, and a steel hub on each side for the legs
  cherub_seg: () => {
    const M = -1, n = [
      { t: 'ell', c: [0, 0, 0], r: [0.3, 0.23, 0.27], m: M, n: [0.002, 40] },
      { t: 'ell', c: [0, 0.03, -0.05], r: [0.31, 0.22, 0.12], m: M, k: 0.04 },
      { t: 'tor', c: [0, 0.0, -0.2], R: 0.22, r: 0.025, rot: [0, Math.PI / 2, 0], m: MAT.steel, k: 0.01 },
      { t: 'tor', c: [0, 0.0, 0.2], R: 0.2, r: 0.022, rot: [0, Math.PI / 2, 0], m: MAT.steel, k: 0.01 }
    ];
    for (const sx of [-1, 1]) {
      n.push({ t: 'cyl', c: [sx * 0.29, -0.04, 0], r: 0.07, h: 0.03, rot: [0, 0, Math.PI / 2], rr: 0.01, m: MAT.steel, k: 0.01 });
      for (let i = 0; i < 3; i++) n.push({ t: 'sph', c: [sx * 0.2, 0.12 - i * 0.07, -0.21], r: 0.012, m: MAT.copper, k: 0.003 });
    }
    // shaggy fur bursting out between the plates and down the sides: matted tufts of beige plush
    const FU = MAT.furLight;
    for (let k = 0; k < 14; k++) {
      const a = -Math.PI * 0.95 + k / 13 * Math.PI * 1.9, ca = Math.cos(a), sa = Math.sin(a), z = (k % 3 - 1) * 0.12;
      n.push({ t: 'cap', a: [sa * 0.22, ca * 0.17, z], b: [sa * 0.36, ca * 0.25 - 0.04, z + (k % 2 ? 0.05 : -0.05)], r: 0.06, r2: 0.008, m: FU, k: 0.02, n: [0.012, 22] });
    }
    for (let k = 0; k < 6; k++) { const x = -0.2 + k * 0.08; n.push({ t: 'cap', a: [x, 0.2, 0.18], b: [x + 0.02, 0.24, 0.3], r: 0.045, r2: 0.006, m: FU, k: 0.015, n: [0.012, 22] }); }
    return SDF.mesh(n, [-0.42, -0.3, -0.36], [0.42, 0.34, 0.36], 52);
  },
  // CHUMLEY (an original big plush): a tall body of shaggy red fur rising straight into a tall head with a tuft
  // on top, short thick legs, and a big vertical oval MOUTH in his belly - dark red inside, a pink gum rim -
  // hollowed out of the front (origin at his feet, facing -z). Arms, eyes, fangs and the yellow belly flap
  // that closes over the mouth are drawn live, so they move
  chum_fur: () => {
    const F = -1, n = [
      { t: 'ell', c: [0, 0.98, 0.04], r: [0.56, 0.82, 0.46], m: F, n: [0.035, 14] },
      { t: 'ell', c: [0, 1.95, 0.02], r: [0.3, 0.56, 0.3], m: F, k: 0.22, n: [0.035, 14] },
      { t: 'ell', c: [0, 2.3, -0.02], r: [0.24, 0.24, 0.26], m: F, k: 0.1, n: [0.03, 16] },
      // the mouth: a deep oval pit in the belly, lined dark red, with a raised pink gum rim round it
      { t: 'ell', c: [0, 1.0, -0.34], r: [0.3, 0.44, 0.34], op: 's', k: 0.05, sm: MAT.clothWine },
      { t: 'ell', c: [0, 1.0, -0.12], r: [0.2, 0.3, 0.3], op: 's', k: 0.05, sm: MAT.clothWine }
    ];
    for (const sx of [-1, 1]) n.push({ t: 'cap', a: [sx * 0.24, 0.42, 0.06], b: [sx * 0.27, 0.12, 0.08], r: 0.18, r2: 0.16, m: F, k: 0.08, n: [0.03, 16] });
    for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2; n.push({ t: 'cap', a: [0, 2.48, -0.02], b: [Math.cos(a) * 0.1, 2.72 + Math.sin(k * 1.7) * 0.06, -0.02 + Math.sin(a) * 0.1], r: 0.045, r2: 0.005, m: F, k: 0.02 }); }
    return SDF.mesh(n, [-0.85, 0, -0.75], [0.85, 2.85, 0.6], 76);
  },
  // the yellow belly flap: a thick, rounded, slightly cupped shield of yellow fur, hinged along its bottom edge
  // (origin on the hinge, the flap rising +y and facing -z); closed, it covers the mouth
  chum_flap: () => {
    const T = -1, n = [
      { t: 'ell', c: [0, 0.42, -0.02], r: [0.38, 0.46, 0.07], m: T, n: [0.014, 20] },
      { t: 'ell', c: [0, 0.42, 0.06], r: [0.32, 0.4, 0.06], op: 's', k: 0.02, sm: T },
      { t: 'cap', a: [-0.3, 0.02, 0.0], b: [0.3, 0.02, 0.0], r: 0.06, m: T, k: 0.05 }
    ];
    return SDF.mesh(n, [-0.45, -0.08, -0.12], [0.45, 0.92, 0.12], 56);
  },
  // his yellow feet with fat toes
  chum_tan: () => {
    const T = -1, n = [];
    for (const sx of [-1, 1]) {
      n.push({ t: 'ell', c: [sx * 0.28, 0.07, -0.04], r: [0.2, 0.08, 0.25], m: T, k: 0.02 });
      for (let i = 0; i < 4; i++) n.push({ t: 'sph', c: [sx * (0.17 + i * 0.068), 0.065, -0.27], r: 0.06, m: T, k: 0.015 });
    }
    return SDF.mesh(n, [-0.52, 0, -0.4], [0.52, 0.2, 0.25], 48);
  },
  // Samuel's one gloved hand (his right): a white cartoon glove, wrist at the origin, palm down, fingers
  // forward (-z) and curled round his watch chain, thumb on the left; a rolled cuff and three stitched lines
  cherub_glove: () => {
    const W = -1, K = MAT.rubber, n = [
      { t: 'cyl', c: [0, 0, 0.035], r: 0.082, h: 0.03, rr: 0.022, rot: [0, Math.PI / 2, 0], m: W, n: [0.003, 50] },
      { t: 'tor', c: [0, 0, 0.005], R: 0.07, r: 0.022, rot: [0, Math.PI / 2, 0], m: W, k: 0.01 },
      { t: 'cap', a: [0, 0, 0.07], b: [0, 0, -0.03], r: 0.052, m: W, k: 0.02 },
      { t: 'ell', c: [0, -0.005, -0.1], r: [0.088, 0.05, 0.088], m: W, k: 0.03, n: [0.003, 50] }
    ];
    for (const x of [-0.032, 0, 0.032]) n.push({ t: 'cap', a: [x, 0.047, -0.06], b: [x, 0.046, -0.135], r: 0.0065, m: K, k: 0.002 });
    // four fat fingers, each in two curled sections
    [[-0.052, 0.029, 1], [-0.018, 0.03, 1.08], [0.018, 0.029, 1.02], [0.052, 0.025, 0.88]].forEach(([x, r, l]) => {
      n.push({ t: 'cap', a: [x, 0.0, -0.165], b: [x * 1.05, -0.035, -0.165 - 0.075 * l], r, m: W, k: 0.016 });
      n.push({ t: 'cap', a: [x * 1.05, -0.035, -0.165 - 0.075 * l], b: [x * 1.05, -0.1, -0.2 - 0.04 * l], r: r * 0.95, m: W, k: 0.012 });
    });
    n.push({ t: 'cap', a: [-0.07, -0.01, -0.07], b: [-0.115, -0.035, -0.15], r: 0.031, m: W, k: 0.02 });
    n.push({ t: 'cap', a: [-0.115, -0.035, -0.15], b: [-0.085, -0.075, -0.19], r: 0.028, m: W, k: 0.012 });
    return SDF.mesh(n, [-0.17, -0.16, -0.32], [0.13, 0.11, 0.1], 64);
  },
  // rafter dolls: little cracked porcelain baby-doll heads with hollow black eyes and an O mouth
  doll_head: () => {
    const P = -1, D = MAT.rubber, n = [
      { t: 'sph', c: [0, 0, 0], r: 0.17, m: P, n: [0.002, 40] },
      { t: 'ell', c: [0, -0.06, -0.08], r: [0.13, 0.1, 0.1], m: P, k: 0.05 },
      { t: 'ell', c: [0, 0.1, 0.02], r: [0.12, 0.06, 0.12], m: MAT.hairDark, k: 0.02, n: [0.01, 30] },
      { t: 'sph', c: [-0.06, 0.01, -0.155], r: 0.036, op: 's', k: 0.01, sm: D },
      { t: 'sph', c: [0.06, 0.01, -0.155], r: 0.036, op: 's', k: 0.01, sm: D },
      { t: 'tor', c: [0, -0.085, -0.165], R: 0.022, r: 0.009, rot: [0, Math.PI / 2, 0], m: P, k: 0.006 },
      { t: 'sph', c: [0, -0.085, -0.17], r: 0.017, op: 's', sm: D },
      { t: 'cap', a: [0.03, 0.16, -0.08], b: [0.07, 0.04, -0.15], r: 0.004, op: 's', sm: D, n: [0.003, 80] },
      { t: 'cap', a: [-0.12, -0.02, -0.1], b: [-0.08, -0.12, -0.12], r: 0.004, op: 's', sm: D, n: [0.003, 80] }
    ];
    return SDF.mesh(n, [-0.22, -0.22, -0.24], [0.22, 0.22, 0.22], 52);
  },
  // CHERUBIN CLARA (the Guardian Angel doll) ------------------------------------------------------------
  // her face (head centre at origin, facing -z), drawn in cloth with a tan tint: a round stitched-cloth face with
  // two BIG round hollow black eyes, small red lips and a stitched seam down one cheek
  cherub_doll_face: () => {
    const P = -1, D = MAT.rubber, n = [
      { t: 'ell', c: [0, 0, 0], r: [0.158, 0.152, 0.146], m: P, n: [0.0022, 70] },
      { t: 'ell', c: [0, -0.05, -0.03], r: [0.13, 0.1, 0.11], m: P, k: 0.05 }
    ];
    const zf = (x, y) => -0.146 * Math.sqrt(Math.max(0.02, 1 - (x / 0.158) ** 2 - (y / 0.152) ** 2)) - (y < -0.02 ? 0.01 : 0);
    for (const sx of [-1, 1]) n.push({ t: 'ell', c: [sx * 0.06, 0.008, -0.13], r: [0.05, 0.056, 0.05], op: 's', k: 0.008, sm: D });
    n.push({ t: 'ell', c: [0, -0.082, zf(0, -0.082) + 0.003], r: [0.024, 0.01, 0.011], m: MAT.lining, k: 0.006 });
    n.push({ t: 'ell', c: [0, -0.098, zf(0, -0.098) + 0.003], r: [0.02, 0.011, 0.011], m: MAT.lining, k: 0.006 });
    n.push({ t: 'ell', c: [0, -0.09, zf(0, -0.09) - 0.004], r: [0.015, 0.004, 0.02], op: 's', sm: D });
    let px = 0.08, py = 0.09;
    for (let i = 0; i < 6; i++) {
      const nx = 0.08 + Math.sin(i * 0.7) * 0.012 + i * 0.004, ny = 0.09 - (i + 1) * 0.032;
      n.push({ t: 'cap', a: [px, py, zf(px, py) - 0.001], b: [nx, ny, zf(nx, ny) - 0.001], r: 0.0026, m: D, k: 0.001 });
      const mx = (px + nx) / 2, my = (py + ny) / 2;
      n.push({ t: 'cap', a: [mx - 0.011, my - 0.004, zf(mx - 0.011, my) - 0.002], b: [mx + 0.011, my + 0.004, zf(mx + 0.011, my) - 0.002], r: 0.0022, m: D, k: 0.001 });
      px = nx; py = ny;
    }
    return SDF.mesh(n, [-0.2, -0.19, -0.2], [0.2, 0.19, 0.18], 72);
  },
  // the rest of her head (same origin): a round blue bonnet with a rolled brim framing the face and a soft beret
  // puff on top, blonde curls spilling out at the sides and down the back. The red flower is drawn live
  cherub_doll_head: () => {
    const B = MAT.furBlue, Y = MAT.paint, n = [];
    n.push({ t: 'ell', c: [0, 0.035, 0.05], r: [0.188, 0.182, 0.168], m: B, n: [0.004, 30] });
    n.push({ t: 'tor', c: [0, 0.015, -0.1], R: 0.15, r: 0.031, rot: [0, Math.PI / 2, 0], m: B, k: 0.02, n: [0.003, 40] });
    n.push({ t: 'ell', c: [0.015, 0.158, 0.02], r: [0.205, 0.078, 0.195], rot: [0, 0, -0.12], m: B, k: 0.04, n: [0.005, 22] });
    n.push({ t: 'ell', c: [0, 0.03, -0.06], r: [0.15, 0.15, 0.16], op: 's', k: 0.01, sm: B });
    n.push({ t: 'box', c: [0, -0.2, 0.05], h: [0.3, 0.05, 0.3], op: 's', k: 0.02, sm: B });
    for (const sx of [-1, 1]) {
      for (let k = 0; k < 5; k++) n.push({ t: 'sph', c: [sx * (0.152 + (k % 2) * 0.022), 0.04 - k * 0.044, -0.03 + (k % 2) * 0.03], r: 0.036 + (k === 4 ? -0.006 : 0), m: Y, k: 0.012, n: [0.006, 45] });
      for (let k = 0; k < 3; k++) n.push({ t: 'sph', c: [sx * (0.1 - k * 0.03), -0.09 - k * 0.012, 0.12], r: 0.042, m: Y, k: 0.015, n: [0.006, 45] });
    }
    return SDF.mesh(n, [-0.25, -0.2, -0.22], [0.25, 0.27, 0.25], 76);
  },
  // her body (feet level at y 0, facing -z, neck at y ~0.66): a long blue coat-dress flaring out to a white lace
  // petticoat showing at the hem, a white collar, a gold crown crest on the chest, a dark strap across it, puffed
  // shoulders, and a brass socket for her winding key between the shoulder blades. Arms, legs, wings and the
  // key itself are drawn live so they move
  cherub_doll_body: () => {
    const B = MAT.furBlue, W = MAT.clothCream, G = MAT.paint, D = MAT.rubber;
    const rad = y => y > 0.47 ? 0.1 + (0.082 - 0.1) * (y - 0.47) / 0.175 : 0.25 + (0.1 - 0.25) * (y - 0.18) / 0.29 + 0.006;
    const n = [
      { t: 'cap', a: [0, 0.45, 0], b: [0, 0.645, 0], r: 0.1, r2: 0.082, m: B, n: [0.003, 30] },
      { t: 'cap', a: [0, 0.2, 0], b: [0, 0.47, 0], r: 0.25, r2: 0.1, m: B, k: 0.04, n: [0.007, 18] },
      { t: 'cyl', c: [0, 0.168, 0], r: 0.262, h: 0.034, rr: 0.012, m: W, k: 0.01 }
    ];
    // the coat-dress's front opening and a row of buttons down it
    for (let i = 0; i < 4; i++) { const y = 0.6 - i * 0.075; n.push({ t: 'sph', c: [0, y, -rad(y) - 0.004], r: 0.011, m: W, k: 0.003 }); }
    // lace scallops round the petticoat hem
    for (let k = 0; k < 18; k++) { const a = k / 18 * Math.PI * 2; n.push({ t: 'sph', c: [Math.sin(a) * 0.262, 0.142, Math.cos(a) * 0.262], r: 0.024, m: W, k: 0.008 }); }
    n.push({ t: 'box', c: [0, -0.07, 0], h: [0.4, 0.2, 0.4], op: 's', k: 0.008, sm: W });
    // white collar, puffed shoulders
    n.push({ t: 'tor', c: [0, 0.64, 0], R: 0.072, r: 0.024, m: W, k: 0.012 });
    for (const sx of [-1, 1]) n.push({ t: 'ell', c: [sx * 0.045, 0.625, -0.07], r: [0.045, 0.02, 0.03], rot: [0, 0, sx * 0.3], m: W, k: 0.01 });
    for (const sx of [-1, 1]) n.push({ t: 'sph', c: [sx * 0.1, 0.615, 0], r: 0.05, m: B, k: 0.03, n: [0.004, 30] });
    // the gold crown crest: a band with three points, a bead on each
    const fz = y => -rad(y) - 0.006;
    n.push({ t: 'box', c: [-0.045, 0.535, fz(0.535) + 0.004], h: [0.036, 0.011, 0.007], rr: 0.003, m: G, k: 0.003 });
    for (const [x, h] of [[-0.075, 0.035], [-0.045, 0.045], [-0.015, 0.035]]) {
      n.push({ t: 'cap', a: [x, 0.54, fz(0.55)], b: [x, 0.54 + h, fz(0.56)], r: 0.011, r2: 0.003, m: G, k: 0.004 });
      n.push({ t: 'sph', c: [x, 0.545 + h, fz(0.56) - 0.002], r: 0.007, m: MAT.lining, k: 0.002 });
    }
    // the strap: left shoulder down to the right hip, lying on the dress
    let prev = null;
    for (let i = 0; i <= 6; i++) {
      const tt = i / 6, y = 0.64 - tt * 0.27, ang = 0.75 - tt * 1.25, r = rad(y) + 0.006;
      const pt = [Math.sin(ang) * r, y, -Math.cos(ang) * r];
      if (prev) n.push({ t: 'cap', a: prev, b: pt, r: 0.011, m: D, k: 0.004 });
      prev = pt;
    }
    // the key socket on her back
    n.push({ t: 'tor', c: [0, 0.55, 0.098], R: 0.022, r: 0.008, rot: [0, Math.PI / 2, 0], m: MAT.copper, k: 0.004 });
    return SDF.mesh(n, [-0.32, 0.1, -0.32], [0.32, 0.7, 0.32], 64);
  },
  // LOVEY (our own rose-pink plush ally, drawn in rose-tinted shaggy fur): very tall (about 3.4 m to the top of
  // her head), skinny and long-limbed, badly hurt - her left arm torn clean off at the shoulder (a ragged
  // stump spilling stuffing, bound in bandages), a sewn heart patch on her chest, a split seam on her side,
  // bandages round her middle and her left leg, patched knees. Origin at her feet; shoulders at y 2.75.
  lv_body: () => sculptLoveyBody(false),
  // her head (origin at the neck), after the reference: a broad furry head whose top corners rise into two
  // pointed tufts, big glossy black eyes in white rims with three lashes each, and a huge red sausage-lipped
  // smile right across the face. Her injuries stay: a bloody bandage round the left tuft, a stitched cut over
  // the brow, a torn patch on the cheek.
  lv_head: () => sculptLoveyHead(false),
  lv_head_snarl: () => sculptLoveyHead(true),
  // her one remaining arm: very long and thin, hanging from the shoulder (y 0) down past her knee to a big soft
  // mitten (y -2.0), shaggy rose fur, a bandaged forearm
  lv_arm: () => {
    const F = -1, W = MAT.porcelain, fur = [0.016, 30], n = [
      { t: 'cap', a: [0, 0, 0], b: [0, -1.65, -0.03], r: 0.082, r2: 0.066, m: F, n: fur },
      { t: 'cap', a: [0, -1.6, -0.03], b: [0, -1.7, -0.035], r: 0.07, m: F, k: 0.03, n: fur }
    ];
    for (let i = 0; i < 5; i++) n.push({ t: 'tor', c: [0, -1.05 - i * 0.07, -0.02], R: 0.075, r: 0.015, rot: [0.15 * (i % 2 ? 1 : -1), 0, 0], m: W, k: 0.006, n: [0.004, 50] });
    return SDF.mesh(n, [-0.2, -2.05, -0.18], [0.2, 0.12, 0.16], 84);
  },
  // Lovey's hand (same origin as lv_arm): a big soft red felt mitten with stitched finger lines and a worn
  // black square patch on the palm
  lv_hand: () => {
    // a big yellow plush hand hanging with its palm turned in to her leg (-x): a padded palm with a worn black
    // square patch IN the palm, four long stitched fingers hanging down side by side front to back, and a thumb
    // out of the front edge curling in toward the palm
    const Y = -1, K = MAT.rubber, n = [
      { t: 'ell', c: [0, -1.82, -0.04], r: [0.065, 0.13, 0.115], m: Y, n: [0.006, 40] },
      { t: 'box', c: [-0.058, -1.82, -0.04], h: [0.012, 0.055, 0.055], rr: 0.008, m: K, k: 0.004 }
    ];
    for (let i = 0; i < 4; i++) {
      const z = -0.115 + i * 0.05, len = i === 1 || i === 2 ? 0.2 : 0.16;
      n.push({ t: 'cap', a: [0, -1.93, z], b: [-0.03, -1.93 - len, z * 1.1], r: 0.026, r2: 0.022, m: Y, k: 0.02, n: [0.004, 40] });
      n.push({ t: 'cap', a: [0.026 - 0.015 * 0.5, -1.95 - len * 0.5, z - 0.012], b: [0.022, -1.95 - len * 0.5, z + 0.012], r: 0.004, m: K });
    }
    n.push({ t: 'cap', a: [-0.01, -1.78, -0.14], b: [-0.07, -1.9, -0.2], r: 0.03, r2: 0.025, m: Y, k: 0.03 });
    return SDF.mesh(n, [-0.2, -2.2, -0.3], [0.16, -1.62, 0.16], 70);
  },
  // HUGSLEY: the same plush body and head as Lovey (her partner, made on the same pattern), in his own colours:
  // matted teal fur, khaki felt feet and hand, a mustard scarf instead of her bow, his torn-off arm the right one
  hg_body: () => sculptLoveyBody(true),
  hg_head: () => sculptLoveyHead(false, true),
  hg_head_snarl: () => sculptLoveyHead(true, true)
};
const SCULPT_ORDER = Object.keys(SCULPTS);

const Sculpt = {
  built: 0,
  // Build one model per call (the loader calls this once per frame); returns true when done.
  step() {
    if (this.built >= SCULPT_ORDER.length) return true;
    const name = SCULPT_ORDER[this.built++];
    PRIM[name] = SCULPTS[name]();
    if (Renderer.ok) Renderer.meshes[name] = Renderer.uploadMesh(PRIM[name]);
    return this.built >= SCULPT_ORDER.length;
  },
  ready(name) { return !!Renderer.meshes[name]; }
};
