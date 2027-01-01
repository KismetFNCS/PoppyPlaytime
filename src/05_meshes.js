// =====================================================================================
// MESH SYNTHESIS: primitive builders writing interleaved [pos3, normal3, mat1] vertices.
// Static level geometry is batched per sector into one VBO; dynamic props use shared
// unit primitives drawn with per-instance model matrices.
// =====================================================================================

const VERT_FLOATS = 7; // px py pz nx ny nz mat

function makeMeshBuilder() {
  return {
    v: [], idx: [],
    vertCount() { return this.v.length / VERT_FLOATS; },
    vert(px, py, pz, nx, ny, nz, mat) { this.v.push(px, py, pz, nx, ny, nz, mat); return this.vertCount() - 1; },
    tri(a, b, c) { this.idx.push(a, b, c); },
    // Axis-aligned box (flat normals). Optional transform matrix m applies to positions and normals.
    box(mnx, mny, mnz, mxx, mxy, mxz, mat, m) {
      const faces = [
        [1, 0, 0, [mxx, mny, mxz], [mxx, mny, mnz], [mxx, mxy, mnz], [mxx, mxy, mxz]],
        [-1, 0, 0, [mnx, mny, mnz], [mnx, mny, mxz], [mnx, mxy, mxz], [mnx, mxy, mnz]],
        [0, 1, 0, [mnx, mxy, mxz], [mxx, mxy, mxz], [mxx, mxy, mnz], [mnx, mxy, mnz]],
        [0, -1, 0, [mnx, mny, mnz], [mxx, mny, mnz], [mxx, mny, mxz], [mnx, mny, mxz]],
        [0, 0, 1, [mnx, mny, mxz], [mxx, mny, mxz], [mxx, mxy, mxz], [mnx, mxy, mxz]],
        [0, 0, -1, [mxx, mny, mnz], [mnx, mny, mnz], [mnx, mxy, mnz], [mxx, mxy, mnz]]
      ];
      for (const f of faces) this.quad(f[3], f[4], f[5], f[6], f[0], f[1], f[2], mat, m);
    },
    quad(a, b, c, d, nx, ny, nz, mat, m) {
      const p = _mb.p, n = _mb.n;
      if (m) {
        n[0] = m[0] * nx + m[4] * ny + m[8] * nz; n[1] = m[1] * nx + m[5] * ny + m[9] * nz; n[2] = m[2] * nx + m[6] * ny + m[10] * nz;
        V3.normalize(n, n);
      } else V3.set(n, nx, ny, nz);
      // (which corner this is travels in the fraction of the material: the shader rounds and wears the edges of every
      // face that is the size of a thing, not of a wall)
      const base = this.vertCount(), sg = mat < 0 ? -1 : 1, big = Math.max(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), Math.hypot(d[0] - a[0], d[1] - a[1], d[2] - a[2])) > 3.4 && !m; let k = 0;
      for (const q of [a, b, c, d]) {
        if (m) M4.transformPoint(p, m, q); else V3.copy(p, q); k++;
        this.vert(p[0], p[1], p[2], n[0], n[1], n[2], big ? mat : mat + sg * k / 16);
      }
      this.tri(base, base + 1, base + 2); this.tri(base, base + 2, base + 3);
    },
    // Cylinder along +Y from y0 to y1 (smooth sides, flat caps).
    cylinder(cx, cz, y0, y1, r, seg, mat, m, caps) {
      const base = this.vertCount();
      const p = _mb.p, n = _mb.n, tmp = _mb.q;
      for (let i = 0; i <= seg; i++) {
        const a = (i / seg) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
        for (let k = 0; k < 2; k++) {
          V3.set(tmp, cx + ca * r, k ? y1 : y0, cz + sa * r);
          if (m) { M4.transformPoint(p, m, tmp); n[0] = m[0] * ca + m[8] * sa; n[1] = m[1] * ca + m[9] * sa; n[2] = m[2] * ca + m[10] * sa; V3.normalize(n, n); }
          else { V3.copy(p, tmp); V3.set(n, ca, 0, sa); }
          this.vert(p[0], p[1], p[2], n[0], n[1], n[2], mat);
        }
      }
      for (let i = 0; i < seg; i++) {
        const a = base + i * 2;
        this.tri(a, a + 1, a + 3); this.tri(a, a + 3, a + 2);
      }
      if (caps !== false) {
        for (let k = 0; k < 2; k++) {
          const y = k ? y1 : y0, ny = k ? 1 : -1;
          let nx = 0, nyy = ny, nz = 0;
          if (m) { nx = m[4] * ny; nyy = m[5] * ny; nz = m[6] * ny; const l = Math.hypot(nx, nyy, nz) || 1; nx /= l; nyy /= l; nz /= l; }
          V3.set(tmp, cx, y, cz); if (m) M4.transformPoint(p, m, tmp); else V3.copy(p, tmp);
          const c = this.vert(p[0], p[1], p[2], nx, nyy, nz, mat);
          const ring = this.vertCount();
          for (let i = 0; i <= seg; i++) {
            const a = (i / seg) * Math.PI * 2;
            V3.set(tmp, cx + Math.cos(a) * r, y, cz + Math.sin(a) * r);
            if (m) M4.transformPoint(p, m, tmp); else V3.copy(p, tmp);
            this.vert(p[0], p[1], p[2], nx, nyy, nz, mat);
          }
          for (let i = 0; i < seg; i++) { if (k) this.tri(c, ring + i + 1, ring + i); else this.tri(c, ring + i, ring + i + 1); }
        }
      }
    },
    // UV sphere (smooth), optionally squashed by (sx, sy, sz).
    // (optional m: a transform applied after, to positions and normals, as for box)
    sphere(cx, cy, cz, r, segU, segV, mat, sx, sy, sz, m) {
      sx = sx || 1; sy = sy || 1; sz = sz || 1;
      const base = this.vertCount(), p = _mb.p, q = _mb.q;
      for (let j = 0; j <= segV; j++) {
        const v = j / segV, phi = v * Math.PI;
        for (let i = 0; i <= segU; i++) {
          const u = i / segU, th = u * Math.PI * 2;
          const nx = Math.sin(phi) * Math.cos(th), ny = Math.cos(phi), nz = Math.sin(phi) * Math.sin(th);
          let gx = nx / sx, gy = ny / sy, gz = nz / sz; const l = Math.hypot(gx, gy, gz) || 1;
          if (!m) { this.vert(cx + nx * r * sx, cy + ny * r * sy, cz + nz * r * sz, gx / l, gy / l, gz / l, mat); continue; }
          V3.set(q, cx + nx * r * sx, cy + ny * r * sy, cz + nz * r * sz); M4.transformPoint(p, m, q);
          gx /= l; gy /= l; gz /= l;
          const ox = m[0] * gx + m[4] * gy + m[8] * gz, oy = m[1] * gx + m[5] * gy + m[9] * gz, oz = m[2] * gx + m[6] * gy + m[10] * gz, ol = Math.hypot(ox, oy, oz) || 1;
          this.vert(p[0], p[1], p[2], ox / ol, oy / ol, oz / ol, mat);
        }
      }
      for (let j = 0; j < segV; j++) for (let i = 0; i < segU; i++) {
        const a = base + j * (segU + 1) + i, b = a + segU + 1;
        this.tri(a, a + 1, b); this.tri(a + 1, b + 1, b);
      }
    },
    // Cone along +Y (tip at y1). Optional transform matrix m, as for box and cylinder.
    cone(cx, cz, y0, y1, r, seg, mat, m) {
      const base = this.vertCount(), h = y1 - y0, sl = Math.hypot(r, h) || 1, p = _mb.p, n = _mb.n, tmp = _mb.q;
      const put = (x, y, z, nx, ny, nz) => {
        if (!m) { this.vert(x, y, z, nx, ny, nz, mat); return; }
        V3.set(tmp, x, y, z); M4.transformPoint(p, m, tmp);
        n[0] = m[0] * nx + m[4] * ny + m[8] * nz; n[1] = m[1] * nx + m[5] * ny + m[9] * nz; n[2] = m[2] * nx + m[6] * ny + m[10] * nz; V3.normalize(n, n);
        this.vert(p[0], p[1], p[2], n[0], n[1], n[2], mat);
      };
      for (let i = 0; i <= seg; i++) {
        const a = (i / seg) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
        const nx = ca * h / sl, ny = r / sl, nz = sa * h / sl;
        put(cx + ca * r, y0, cz + sa * r, nx, ny, nz);
        put(cx, y1, cz, nx, ny, nz);
      }
      for (let i = 0; i < seg; i++) { const a = base + i * 2; this.tri(a, a + 1, a + 2); }
    },
    // Torus around Y axis.
    // (optional arc: how much of the ring, in radians (a full ring if not given); optional m, as for sphere)
    torus(cx, cy, cz, R, r, segU, segV, mat, m, arc) {
      const base = this.vertCount(), p = _mb.p, q = _mb.q, A = arc || Math.PI * 2;
      for (let j = 0; j <= segV; j++) {
        const v = (j / segV) * Math.PI * 2, cv = Math.cos(v), sv = Math.sin(v);
        for (let i = 0; i <= segU; i++) {
          const u = (i / segU) * A, cu = Math.cos(u), su = Math.sin(u);
          if (!m) { this.vert(cx + (R + r * cv) * cu, cy + r * sv, cz + (R + r * cv) * su, cv * cu, sv, cv * su, mat); continue; }
          V3.set(q, cx + (R + r * cv) * cu, cy + r * sv, cz + (R + r * cv) * su); M4.transformPoint(p, m, q);
          const gx = cv * cu, gy = sv, gz = cv * su;
          const ox = m[0] * gx + m[4] * gy + m[8] * gz, oy = m[1] * gx + m[5] * gy + m[9] * gz, oz = m[2] * gx + m[6] * gy + m[10] * gz, ol = Math.hypot(ox, oy, oz) || 1;
          this.vert(p[0], p[1], p[2], ox / ol, oy / ol, oz / ol, mat);
        }
      }
      for (let j = 0; j < segV; j++) for (let i = 0; i < segU; i++) {
        const a = base + j * (segU + 1) + i, b = a + segU + 1;
        this.tri(a, b, a + 1); this.tri(a + 1, b, b + 1);
      }
    },
    finish() {
      return { vertices: new Float32Array(this.v), indices: this.vertCount() > 65535 ? new Uint32Array(this.idx) : new Uint16Array(this.idx) };
    }
  };
}
const _mb = { p: V3.create(), n: V3.create(), q: V3.create() };

// Unit primitive library used for dynamic objects (monster, hands, doors, props with animation).
// Material comes from a per-draw override uniform, so these carry mat = -1.
const PRIM = {};
function buildPrimitives() {
  let b = makeMeshBuilder(); b.box(-0.5, -0.5, -0.5, 0.5, 0.5, 0.5, -1); PRIM.box = b.finish();
  b = makeMeshBuilder(); b.cylinder(0, 0, 0, 1, 1, 14, -1, null, true); PRIM.cyl = b.finish();
  b = makeMeshBuilder(); b.cylinder(0, 0, 0, 1, 1, 8, -1, null, false); PRIM.cylLow = b.finish();
  b = makeMeshBuilder(); b.sphere(0, 0, 0, 1, 18, 12, -1); PRIM.sphere = b.finish();
  b = makeMeshBuilder(); b.sphere(0, 0, 0, 1, 8, 6, -1); PRIM.sphereLow = b.finish();
  b = makeMeshBuilder(); b.cone(0, 0, 0, 1, 1, 10, -1); PRIM.cone = b.finish();
  b = makeMeshBuilder(); b.torus(0, 0, 0, 1, 0.22, 20, 8, -1); PRIM.torus = b.finish();
  // Spool: drum with flanges, the Spoolwright's body segment
  b = makeMeshBuilder();
  b.cylinder(0, 0, -0.5, 0.5, 0.78, 16, -1);
  b.cylinder(0, 0, -0.58, -0.5, 1.0, 16, -1);
  b.cylinder(0, 0, 0.5, 0.58, 1.0, 16, -1);
  PRIM.spool = b.finish();
  // the CONDUIT beacon's plate (the reference's chamfered hexagon: a narrow top edge, long sloping shoulders, a
  // wide flat foot), one unit wide, its back at z 0 and its face at z 1
  const plate = [[-0.19, 0.45], [-0.5, -0.12], [-0.5, -0.38], [-0.45, -0.45], [0.45, -0.45], [0.5, -0.38], [0.5, -0.12], [0.19, 0.45]];
  const cham = [];
  for (let i = 0; i < plate.length; i++) {
    const [ax, ay] = plate[(i + plate.length - 1) % plate.length], [px, py] = plate[i], [bx, by] = plate[(i + 1) % plate.length];
    const la = Math.hypot(ax - px, ay - py), lb = Math.hypot(bx - px, by - py), c = 0.035;
    cham.push([px + (ax - px) / la * c, py + (ay - py) / la * c], [px + (bx - px) / lb * c, py + (by - py) / lb * c]);
  }
  b = makeMeshBuilder(); prismMesh(b, cham, 0, 1); PRIM.hexplate = b.finish();
  // one of the beacon core's three pads: a 104-degree slice of a ring (inner radius 0.5, outer 1), centred on +y,
  // its back at z 0 and its face at z 1
  b = makeMeshBuilder(); arcPadMesh(b, 0.5, 1, (90 - 52) * Math.PI / 180, (90 + 52) * Math.PI / 180, 12); PRIM.arcpad = b.finish();
}
// an extruded convex polygon ([x, y] points counter-clockwise seen from +z) from z0 back to z1 front
function prismMesh(b, pts, z0, z1) {
  const n = pts.length, f0 = b.vertCount();
  for (const [x, y] of pts) b.vert(x, y, z1, 0, 0, 1, -1);
  for (let i = 1; i + 1 < n; i++) b.tri(f0, f0 + i, f0 + i + 1);
  const k0 = b.vertCount();
  for (const [x, y] of pts) b.vert(x, y, z0, 0, 0, -1, -1);
  for (let i = 1; i + 1 < n; i++) b.tri(k0, k0 + i + 1, k0 + i);
  for (let i = 0; i < n; i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % n], l = Math.hypot(bx - ax, by - ay);
    b.quad([ax, ay, z0], [bx, by, z0], [bx, by, z1], [ax, ay, z1], (by - ay) / l, -(bx - ax) / l, 0, -1);
  }
}
// a slice of a flat ring between radii r0 and r1, angles a0..a1 (from +x, counter-clockwise), z 0..1
function arcPadMesh(b, r0, r1, a0, a1, seg) {
  const P = (r, a, z) => [Math.cos(a) * r, Math.sin(a) * r, z];
  for (let i = 0; i < seg; i++) {
    const a = a0 + (a1 - a0) * i / seg, c = a0 + (a1 - a0) * (i + 1) / seg, m = (a + c) / 2;
    b.quad(P(r0, a, 1), P(r1, a, 1), P(r1, c, 1), P(r0, c, 1), 0, 0, 1, -1);
    b.quad(P(r0, c, 0), P(r1, c, 0), P(r1, a, 0), P(r0, a, 0), 0, 0, -1, -1);
    b.quad(P(r1, a, 0), P(r1, c, 0), P(r1, c, 1), P(r1, a, 1), Math.cos(m), Math.sin(m), 0, -1);
    b.quad(P(r0, c, 0), P(r0, a, 0), P(r0, a, 1), P(r0, c, 1), -Math.cos(m), -Math.sin(m), 0, -1);
  }
  b.quad(P(r0, a0, 0), P(r1, a0, 0), P(r1, a0, 1), P(r0, a0, 1), Math.sin(a0), -Math.cos(a0), 0, -1);
  b.quad(P(r1, a1, 0), P(r0, a1, 0), P(r0, a1, 1), P(r1, a1, 1), -Math.sin(a1), Math.cos(a1), 0, -1);
}
