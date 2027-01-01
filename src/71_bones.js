// =====================================================================================
// BONES: skeletons for the cast's own sculpts, and the legs that walk them about.
//   R3      small rotation matrices (9 numbers, column by column: where x, y and z go)
//   Bones   a skeleton is a list of joints in the sculpt's resting shape. A pose turns each one (put / from /
//           limb), and the renderer bends the mesh round them on the graphics card (RenderQueue items' `skin`,
//           06_renderer.js). SKINS gives, for every sculpt that has one, which bones each point of it follows
//   Gait    two feet that stand on the floor. Each one is planted where it lands and stays there, in the world,
//           while the body goes over it, then swings on to where the next step will fall. The speed is read off how
//           the root moves, so anything that slides a character along makes them walk: a follow, a scene, a push
//   Spring  a value with weight: it lags, passes where it is going a little, and settles
// Everything is in the sculpt's own units unless it says metres.
// =====================================================================================
const SKINS = {};

const R3 = {
  make: () => new Float32Array([1, 0, 0, 0, 1, 0, 0, 0, 1]),
  // yaw, then pitch (+ tips the front up), then roll, like M4.compose
  euler(o, yaw, pitch, roll) {
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), cr = Math.cos(roll), sr = Math.sin(roll);
    o[0] = cy * cr + sy * sp * sr; o[1] = cp * sr; o[2] = -sy * cr + cy * sp * sr;
    o[3] = -cy * sr + sy * sp * cr; o[4] = cp * cr; o[5] = sy * sr + cy * sp * cr;
    o[6] = sy * cp; o[7] = -sp; o[8] = cy * cp; return o;
  },
  mul(o, a, b) {
    const t = _r3t;
    for (let c = 0; c < 3; c++) { const x = b[c * 3], y = b[c * 3 + 1], z = b[c * 3 + 2]; for (let r = 0; r < 3; r++) t[c * 3 + r] = a[r] * x + a[3 + r] * y + a[6 + r] * z; }
    o.set(t); return o;
  },
  apply(o, R, x, y, z) { o[0] = R[0] * x + R[3] * y + R[6] * z; o[1] = R[1] * x + R[4] * y + R[7] * z; o[2] = R[2] * x + R[5] * y + R[8] * z; return o; },
  // the frame whose first axis is u and whose second lies toward v
  basis(o, u, v) {
    let l = Math.hypot(u[0], u[1], u[2]) || 1; const a = u[0] / l, b = u[1] / l, c = u[2] / l, d = v[0] * a + v[1] * b + v[2] * c;
    let x = v[0] - a * d, y = v[1] - b * d, z = v[2] - c * d; l = Math.hypot(x, y, z);
    if (l < 1e-4) { const k = Math.abs(b) < 0.9; x = k ? -a * b : 1 - a * a; y = k ? 1 - b * b : -a * b; z = k ? -c * b : -a * c; l = Math.hypot(x, y, z) || 1; }
    x /= l; y /= l; z /= l;
    o[0] = a; o[1] = b; o[2] = c; o[3] = x; o[4] = y; o[5] = z; o[6] = b * z - c * y; o[7] = c * x - a * z; o[8] = a * y - b * x; return o;
  },
  // the turn that takes the pair (u0, v0) to the pair (u1, v1)
  align(o, u0, v0, u1, v1) {
    const A = this.basis(_r3a, u0, v0), B = this.basis(_r3b, u1, v1);
    for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) o[c * 3 + r] = B[r] * A[c] + B[3 + r] * A[3 + c] + B[6 + r] * A[6 + c];
    return o;
  },
  // part of the way from a to b (squared up again)
  mix(o, a, b, k) {
    for (let i = 0; i < 9; i++) _r3c[i] = a[i] + (b[i] - a[i]) * k;
    V3.set(_bu, _r3c[3], _r3c[4], _r3c[5]); V3.set(_bv, _r3c[6], _r3c[7], _r3c[8]); this.basis(_r3a, _bu, _bv);
    // (basis gives y, z, x: put them back in their places)
    o[3] = _r3a[0]; o[4] = _r3a[1]; o[5] = _r3a[2]; o[6] = _r3a[3]; o[7] = _r3a[4]; o[8] = _r3a[5]; o[0] = _r3a[6]; o[1] = _r3a[7]; o[2] = _r3a[8]; return o;
  }
};
const _r3t = new Float32Array(9), _r3a = new Float32Array(9), _r3b = new Float32Array(9), _r3c = new Float32Array(9), _bu = V3.create(), _bv = V3.create();

const Bones = {
  // def: a list of [parent, x, y, z] joints
  make(def) {
    const n = def.length, r = { n, par: Int8Array.from(def, d => d[0]), at: new Float32Array(n * 3), rot: new Float32Array(n * 9), pos: new Float32Array(n * 3), mat: new Float32Array(n * 12) };
    def.forEach((d, i) => { r.at[i * 3] = d[1]; r.at[i * 3 + 1] = d[2]; r.at[i * 3 + 2] = d[3]; });
    r.R = Array.from({ length: n }, (_, i) => r.rot.subarray(i * 9, i * 9 + 9)); for (const R of r.R) R[0] = R[4] = R[8] = 1;
    return r;
  },
  // bone b turned by R (in the model's space) with its joint at x, y, z; sx, sy, sz stretch it along its own axes
  put(r, b, R, x, y, z, sx, sy, sz) {
    const o = r.R[b], m = r.mat, i = b * 12, A = r.at, j = b * 3; if (o !== R) o.set(R);
    r.pos[j] = x; r.pos[j + 1] = y; r.pos[j + 2] = z; if (sx === undefined) sx = sy = sz = 1;
    for (let k = 0; k < 3; k++) { const a = o[k] * sx, c = o[3 + k] * sy, d = o[6 + k] * sz; m[i + k * 4] = a; m[i + k * 4 + 1] = c; m[i + k * 4 + 2] = d; m[i + k * 4 + 3] = r.pos[j + k] - (a * A[j] + c * A[j + 1] + d * A[j + 2]); }
  },
  // bone b carried by its parent (and that one's stretch), turned by L on top
  from(r, b, L, sx, sy, sz) {
    const p = r.par[b], A = r.at, m = r.mat, i = p * 12, j = b * 3, x = A[j], y = A[j + 1], z = A[j + 2];
    R3.mul(_r3L, r.R[p], L || _r3I);
    this.put(r, b, _r3L, m[i] * x + m[i + 1] * y + m[i + 2] * z + m[i + 3], m[i + 4] * x + m[i + 5] * y + m[i + 6] * z + m[i + 7], m[i + 8] * x + m[i + 9] * y + m[i + 10] * z + m[i + 11], sx, sy, sz);
  },
  // where bone b has carried the resting point x, y, z
  at(o, r, b, x, y, z) { const m = r.mat, i = b * 12; o[0] = m[i] * x + m[i + 1] * y + m[i + 2] * z + m[i + 3]; o[1] = m[i + 4] * x + m[i + 5] * y + m[i + 6] * z + m[i + 7]; o[2] = m[i + 8] * x + m[i + 9] * y + m[i + 10] * z + m[i + 11]; return o; },
  // the middle joint of a limb from a to b with bones l1 and l2, bending toward pole; b is drawn in when it is too far
  knee(out, a, b, l1, l2, pole) {
    let dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], d = Math.hypot(dx, dy, dz) || 1e-4; const mx = (l1 + l2) * 0.999, mn = Math.abs(l1 - l2) + 0.02;
    dx /= d; dy /= d; dz /= d; const D = clamp(d, mn, mx); b[0] = a[0] + dx * D; b[1] = a[1] + dy * D; b[2] = a[2] + dz * D;
    const c = (l1 * l1 + D * D - l2 * l2) / (2 * D), h = Math.sqrt(Math.max(0, l1 * l1 - c * c)), k = pole[0] * dx + pole[1] * dy + pole[2] * dz;
    let px = pole[0] - dx * k, py = pole[1] - dy * k, pz = pole[2] - dz * k; const l = Math.hypot(px, py, pz) || 1; px /= l; py /= l; pz /= l;
    out[0] = a[0] + dx * c + px * h; out[1] = a[1] + dy * c + py * h; out[2] = a[2] + dz * c + pz * h; return out;
  },
  // two bones and the half-turned one between them: from a by way of k to b, resting along (x0..) and (x1..), the bend
  // facing `pole`; v0 is where the pole pointed at rest
  limb(r, q0, qm, q1, a, k, b, pole, x0, y0, z0, x1, y1, z1, v0, s) {
    const u = this._u, w = this._w, R = this._R, Q = this._Q; V3.set(u, x0, y0, z0); V3.sub(w, k, a); R3.align(R, u, v0, w, pole); this.put(r, q0, R, a[0], a[1], a[2], s, s, s);
    V3.set(u, x1, y1, z1); V3.sub(w, b, k); R3.align(Q, u, v0, w, pole); this.put(r, q1, Q, k[0], k[1], k[2], s, s, s); R3.mix(this._N, R, Q, 0.5); this.put(r, qm, this._N, k[0], k[1], k[2], s * 1.03, s, s * 1.03);
  },
  _u: V3.create(), _w: V3.create(), _R: R3.make(), _Q: R3.make(), _N: R3.make(),
  // ---------------------------------------------------------------- the mesh's own bone numbers and weights
  // SKINS[name](x, y, z, w): add bones with w(bone, amount). The four strongest are kept
  bind(name, mesh) {
    const f = SKINS[name]; if (!f || !mesh) return; const v = mesh.vertices, n = v.length / VERT_FLOATS, out = new Uint8Array(n * 8), B = [], W = []; let m = 0;
    const add = (b, a) => { if (a > 0.004) { B[m] = b; W[m++] = a; } };
    for (let i = 0; i < n; i++) {
      m = 0; f(v[i * VERT_FLOATS], v[i * VERT_FLOATS + 1], v[i * VERT_FLOATS + 2], add);
      let sum = 0; const pick = [];
      for (let k = 0; k < 4; k++) { let best = -1; for (let j = 0; j < m; j++) if (W[j] > 0 && (best < 0 || W[j] > W[best])) best = j; if (best < 0) break; pick.push([B[best], W[best]]); sum += W[best]; W[best] = 0; }
      if (!pick.length) { pick.push([0, 1]); sum = 1; }
      let left = 255; for (let k = 0; k < pick.length; k++) { const q = k === pick.length - 1 ? left : Math.min(left, Math.round(pick[k][1] / sum * 255)); out[i * 8 + k] = pick[k][0]; out[i * 8 + 4 + k] = q; left -= q; }
    }
    mesh.skin = out;
  },
  // the same mesh the other way round (a left hand from a right one)
  mirror(mesh) {
    if (!mesh) return mesh;
    const v = Float32Array.from(mesh.vertices), t = mesh.indices.slice();
    for (let i = 0; i < v.length; i += VERT_FLOATS) { v[i] = -v[i]; v[i + 3] = -v[i + 3]; }
    for (let i = 0; i < t.length; i += 3) { const q = t[i + 1]; t[i + 1] = t[i + 2]; t[i + 2] = q; }
    return Object.assign({}, mesh, { vertices: v, indices: t, skin: undefined });
  },
  // draws a sculpt in this skeleton's pose: M carries the model's space into the world
  draw(name, mat, r, M, tint, shadow) { if (!Sculpt.ready(name)) return null; const it = RenderQueue.push(name, mat, shadow); if (!it) return null; it.model.set(M); it.skin = r.mat; RenderQueue.skins++; if (tint) { it.tint[0] = tint[0]; it.tint[1] = tint[1]; it.tint[2] = tint[2]; } return it; }
};
const _r3I = R3.make(), _r3L = R3.make();

// ------------------------------------------------------------------------------------- a value with weight
const Spring = {
  make: v => ({ x: v || 0, v: 0 }),
  // f: how quick (turns a second), z: 1 settles without passing, under 1 passes and comes back
  to(s, want, f, z, dt) {
    const w = f * Math.PI * 2; let t = Math.min(dt, 0.1);
    while (t > 1e-5) { const h = Math.min(t, 0.012); s.v += (w * w * (want - s.x) - 2 * z * w * s.v) * h; s.x += s.v * h; t -= h; }
    return s.x;
  }
};

// ------------------------------------------------------------------------------------- walking
// everything here is in metres and seconds
const Gait = {
  // w: half the width between the feet, hip: how high the hips stand, travel: how far a planted foot goes under them,
  // s0 + s1 * speed: a step's length (at most smax), lift: how high a foot comes, run: the speed it turns into a run at
  make(o) {
    const foot = s => ({ s, p: V3.create(), from: V3.create(), to: V3.create(), yaw: 0, fy: 0, sw: false, u: 0, pitch: 0, y: 0, hit: 0 });
    return Object.assign({ w: 0.12, hip: 0.38, travel: 0.28, s0: 0.2, s1: 0.11, smax: 1, lift: 0.07, run: 3, slack: 0.09, toe: 0.12, on: false, px: 0, py: 0, pz: 0, pyaw: 0, vx: 0, vz: 0, ax: 0, az: 0, ph: 0, move: 0, runK: 0, v: 0, fwd: 0, side: 0, turn: 0, bob: 0, sway: 0, step: null, f: [foot(-1), foot(1)] }, o);
  },
  _a: V3.create(), _b: V3.create(),
  home(o, G, f, p, yaw) { const c = Math.cos(yaw), s = Math.sin(yaw), w = f.s * G.w * (1 - 0.35 * G.runK); return V3.set(o, p[0] + c * w, p[1], p[2] - s * w); },
  // the floor under a point near the root's own height (stairs, kerbs); only looked for as a foot lifts and lands
  floor(G, x, y, z) {
    if (!G.feel || typeof Physics === 'undefined') return y;
    V3.set(this._a, x, y + 0.45, z); V3.set(this._b, 0, -1, 0); const h = this._h || (this._h = { t: 0, normal: V3.create(), point: V3.create() });
    return Physics.raycast(this._a, this._b, 0.95, LAYER.SOLID, h) ? this._a[1] - h.t : y;
  },
  reset(G, p, yaw) { G.on = true; G.px = p[0]; G.py = p[1]; G.pz = p[2]; G.pyaw = yaw; G.vx = G.vz = G.ax = G.az = 0; G.move = 0; for (const f of G.f) { this.home(f.p, G, f, p, yaw); f.yaw = f.fy = yaw; f.sw = false; f.u = 0; f.pitch = 0; } },
  update(G, p, yaw, dt) {
    if (!(dt > 0)) return G; dt = Math.min(dt, 0.1);
    const dx = p[0] - G.px, dz = p[2] - G.pz, d = Math.hypot(dx, dz);
    if (!G.on || d > 1.4 || Math.abs(p[1] - G.py) > 1.4) { this.reset(G, p, yaw); return G; }
    const ov = G.vx, ow = G.vz; G.vx = damp(G.vx, dx / dt, 13, dt); G.vz = damp(G.vz, dz / dt, 13, dt); G.ax = damp(G.ax, (G.vx - ov) / dt, 7, dt); G.az = damp(G.az, (G.vz - ow) / dt, 7, dt);
    G.turn = damp(G.turn, wrapAngle(yaw - G.pyaw) / dt, 8, dt); G.px = p[0]; G.py = p[1]; G.pz = p[2]; G.pyaw = yaw;
    const v = G.v = Math.hypot(G.vx, G.vz), c = Math.cos(yaw), s = Math.sin(yaw); G.fwd = -(G.vx * s + G.vz * c); G.side = G.vx * c - G.vz * s;
    const going = v > 0.22; G.move = damp(G.move, going ? 1 : 0, 9, dt); G.runK = damp(G.runK, smoothstep(G.run * 0.72, G.run * 1.15, v), 8, dt);
    const len = Math.min(G.smax, G.s0 + v * G.s1), tS = clamp(len / Math.max(v, 0.1), 0.1, 0.62), stance = Math.min(tS * 1.22, G.travel / Math.max(v, 0.1)), cyc = tS * 2, sf = stance / cyc, air = cyc - stance;
    if (going && !G.was) { const a = G.f[0], b = G.f[1], k = ((a.p[0] - p[0]) * G.vx + (a.p[2] - p[2]) * G.vz) < ((b.p[0] - p[0]) * G.vx + (b.p[2] - p[2]) * G.vz) ? 0 : 1; G.ph = (sf + (k ? 0.5 : 0)) % 1; }
    G.was = going; if (going) G.ph = (G.ph + dt / cyc) % 1;
    const H = this._b2 || (this._b2 = V3.create());
    for (let i = 0; i < 2; i++) {
      const f = G.f[i], o = G.f[1 - i]; this.home(H, G, f, p, yaw);
      if (going) {
        const q = (G.ph + i * 0.5) % 1;
        if (q >= sf) {
          if (!f.sw) { f.sw = true; V3.copy(f.from, f.p); f.fy = f.yaw; f.look = 0; f.to[1] = p[1]; }
          f.u = Math.min(1, (q - sf) / (1 - sf)); const left = (1 - f.u) * air + stance * 0.5;
          f.to[0] = H[0] + G.vx * left; f.to[2] = H[2] + G.vz * left;
          if (f.look < 1 && f.u > 0.45) { f.look = 1; f.to[1] = this.floor(G, f.to[0], p[1] + (p[1] - f.from[1]) * 0.5, f.to[2]); }
          this.swing(G, f, yaw, G.lift * (0.7 + 0.5 * Math.min(1, v / G.run) + 0.5 * G.runK));
        } else { if (f.sw) this.land(G, f, i); }
        // the heel comes up behind him before the foot leaves; nothing drags further than the leg reaches
        if (!f.sw) { const back = -((f.p[0] - H[0]) * G.vx + (f.p[2] - H[2]) * G.vz) / Math.max(v, 0.1); f.pitch = damp(f.pitch, -0.75 * clamp(back / (G.travel * 0.5) - 0.1, 0, 1) * Math.min(1, v), 20, dt); f.y = 0; }
      } else {
        if (f.sw) { f.u = Math.min(1, f.u + dt / 0.24); V3.set(f.to, H[0], f.to[1], H[2]); this.swing(G, f, yaw, G.lift * 0.8); if (f.u >= 1) this.land(G, f, i); }
        else {
          f.pitch = damp(f.pitch, 0, 14, dt); f.y = 0; const e = Math.hypot(H[0] - f.p[0], H[2] - f.p[2]), t = Math.abs(wrapAngle(yaw + f.s * -G.toe - f.yaw));
          if (!o.sw && (e > G.slack || t > 0.55)) { f.sw = true; f.u = 0; V3.copy(f.from, f.p); f.fy = f.yaw; f.to[1] = this.floor(G, H[0], p[1], H[2]); }
        }
      }
    }
    // the body over them: lowest as a foot takes the weight; running, lowest in the middle of a stride and off the
    // floor between; and over to whichever foot it is standing on
    const T4 = Math.PI * 4, w1 = -Math.cos(T4 * (G.ph - 0.04)), w2 = -Math.cos(T4 * (G.ph - sf * 0.5)), k = G.move;
    G.bob = k * (w1 * (1 - G.runK) * G.hip * 0.045 * Math.min(1, 0.4 + v / G.run) + w2 * G.runK * G.hip * 0.1);
    G.sway = -Math.cos(Math.PI * 2 * (G.ph - sf * 0.5)) * k * (1 - 0.6 * G.runK);
    G.sf = sf; return G;
  },
  // feet that just stand under them (in a cage, say); and feet the floor carries along with it (a lift, a train)
  stand(G, p, yaw, wide) { G.on = false; G.move = G.runK = G.sway = G.bob = G.turn = G.v = 0; for (const f of G.f) { this.home(f.p, G, f, p, yaw); const c = Math.cos(yaw), s = Math.sin(yaw), e = f.s * (wide || 0); f.p[0] += c * e; f.p[2] -= s * e; f.yaw = yaw - f.s * G.toe; f.pitch = f.y = 0; f.sw = false; } return G; },
  carry(G, p) { if (!G.on) return; const x = p[0] - G.px, y = p[1] - G.py, z = p[2] - G.pz; if (Math.abs(x) + Math.abs(y) + Math.abs(z) > 1.2) return; G.px += x; G.py += y; G.pz += z; for (const f of G.f) for (const q of [f.p, f.from, f.to]) { q[0] += x; q[1] += y; q[2] += z; } },
  swing(G, f, yaw, lift) {
    const u = f.u, e = u * u * (3 - 2 * u), h = Math.sin(Math.min(1, u * 1.08) * Math.PI);
    f.p[0] = f.from[0] + (f.to[0] - f.from[0]) * e; f.p[2] = f.from[2] + (f.to[2] - f.from[2]) * e;
    f.y = lift * Math.max(0, h); f.p[1] = f.from[1] + (f.to[1] - f.from[1]) * smoothstep(0, 0.7, u);
    f.yaw = f.fy + wrapAngle(yaw + f.s * -G.toe - f.fy) * e;
    // toe down as it leaves, up as it reaches for the floor
    f.pitch = (-0.8 * (1 - u) * (1 - u) + 0.42 * u * u * (1 - smoothstep(0.9, 1, u))) * Math.min(1, 0.25 + G.v / 1.6);
  },
  land(G, f, i) { f.sw = false; f.u = 0; f.p[0] = f.to[0]; f.p[1] = f.to[1]; f.p[2] = f.to[2]; f.y = 0; f.hit = Game.time; if (G.step) G.step(f.p, G, i); }
};
