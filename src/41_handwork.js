// =====================================================================================
// HAND WORK: the MAGNET PLATES and the MAGNET TROLLEYS.
//   A PLATE is a round electromagnet bolted to the wall over a steel ledge, one half of its face red and one half
//   blue. Fire either hand at it: the hand locks on to its own colour, the winch in the pack reels you up off the
//   floor and sets you down on the ledge. The ledges go up the wall in flights, each with the next plate over it.
//   A TROLLEY hangs on a steel cable from the top ledge of a flight to another ledge far across the hall, the same
//   magnet on both its faces. Lock a hand on and it carries you over, hanging under it. [SPACE] lets go on the way.
// The red hand also has a job of its own here: clamp it on a green-marked crate and it drags the crate to you
// (the PRESSURE hand shoves them away).
// Everything is laid out in its wall's own frame: u along the wall (to your right as you face it), v out of it.
// =====================================================================================
const HW_FLIGHTS = [
  // S the level; w the foot of the wall it starts from; n the way out of that wall; steps: each ledge's u and height;
  // ride: the far wall, its way out, the ledge there and the sag of the cable; loot: what lies on the top ledge and
  // on the far one
  { id: 'abp', S: 1, w: [188.5, -208], n: [-1, 0], steps: [[-4, 3.0], [0, 6.0], [4, 9.0]], ride: { w: [162, -286], n: [0, 1], y: 6.8 }, far: { kind: 'collect', c: 50, label: 'PLUSH' } },
  { id: 'prod', S: 2, w: [-19, -110], n: [0, 1], steps: [[-4, 2.8], [0, 5.1], [4, 7.3]], ride: { w: [-7.5, -52], n: [0, -1], y: 6.3 }, top: 'cell0', far: { kind: 'collect', c: 53, label: 'PLUSH' } },
  { id: 'lab', S: 3, w: [16, -161.3], n: [-1, 0], steps: [[0, 1.95]], low: true, top: { kind: 'collect', c: 51, label: 'PLUSH' } },
  { id: 'core', S: 4, w: [-40, -306], n: [1, 0], steps: [[6, 3.2], [2, 6.3], [-2, 9.4], [-6, 12.5]], ride: { w: [-24.6, -262], n: [0, -1], y: 9.2 }, top: 'cell1', far: { kind: 'upgrade', up: 'legs' } },
  { id: 'home', S: 5, w: [-31, -340], n: [0, -1], steps: [[4, 3.1], [0, 6.1], [-4, 9.1]], ride: { w: [10, -381], n: [-1, 0], y: 6.6 }, far: { kind: 'collect', c: 52, label: 'PLUSH' } }
];
// the plates' height over their ledge (in the low rooms of the Lower Lab: just over your head), how far under a
// trolley you hang, and how deep the ledges are
const HW = { plate: 2.35, low: 1.45, hang: 2.3, deep: 1.55, half: 1.5 };
// (the tints collectibles used to have, before they were all plush)
COLLECT_TINT.push([1.3, 1.05, 0.4], [0.55, 0.6, 0.65], [1.4, 1.2, 0.5], [1.2, 0.3, 0.4], [0.5, 1.2, 1.4], [0.9, 1.3, 1.5], [1.4, 0.6, 1.1], [0.95, 0.7, 0.45], [1.1, 0.85, 0.3], [0.9, 0.25, 0.3], [1.3, 1.3, 1.25], [1.4, 0.9, 0.55]);

// ---------------------------------------------------------------- the magnet
// Facing +z, 1.1 m across:
//   mag_base    the riveted back plate, the steel drum and its copper windings, the terminal box over it
//   mag_pole    one half of the face (x > 0), painted; turned half a turn it is the other one
//   mag_lamp    the lit strip round that half
(() => {
  const PI = Math.PI, S = MAT.steel, parts = {
    mag_base: () => {
      const g = Tailor.make(), sq = (h, z, r, m) => { const p = []; for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2; p.push([Math.cos(a) * h * 1.414, Math.sin(a) * h * 1.414, z]); } g.tube(p, r, m, true, 8); };
      const box = (x0, x1, y0, y1, z, m) => { const c = [(x0 + x1) / 2, (y0 + y1) / 2], hx = (x1 - x0) / 2, hy = (y1 - y0) / 2, rr = 0.03; g.sheet({ nu: 48, nv: 7, wrap: true, solid: true, mat: () => m, at: (u, v, o) => { const a = u * 2 * PI, q = Math.pow(Math.pow(Math.abs(Math.cos(a)), 14) + Math.pow(Math.abs(Math.sin(a)), 14), -1 / 14), e = v < 0.5 ? 1 : 1 - (v - 0.5) * 2, k = v < 0.5 ? 1 : v < 0.75 ? 1 - rr / Math.max(hx, hy) * (v - 0.5) * 4 : Math.max(0, 1 - (v - 0.75) * 4) * 0.97; o[0] = c[0] + Math.cos(a) * q * hx * k; o[1] = c[1] + Math.sin(a) * q * hy * k; o[2] = z[0] + (z[1] - z[0]) * Math.min(1, v * 2); return o; } }); };
      box(-0.56, 0.56, -0.56, 0.56, [0, 0.035], S); sq(0.52, 0.036, 0.014, MAT.rustIron);
      // the drum, the windings round it in three thick turns, a clamp band over them
      const ring = (R, z, r, m, k) => g.tube(Array.from({ length: k || 44 }, (_, i) => [Math.cos(i / (k || 44) * 2 * PI) * R, Math.sin(i / (k || 44) * 2 * PI) * R, z]), r, m, true, 8);
      g.disc([0, 0, 0.065], [0, 0, 1], 0.455, 0.07, S); for (let i = 0; i < 4; i++) ring(0.462 - (i % 2) * 0.01, 0.052 + i * 0.022, 0.0155, MAT.copper);
      g.disc([0, 0, 0.125], [0, 0, 1], 0.438, 0.03, MAT.spiderIron); ring(0.436, 0.137, 0.011, S);
      for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2, c = Math.cos(a), s = Math.sin(a); g.tube([[c * 0.4, s * 0.4, 0.145], [c * 0.5, s * 0.5, 0.128], [c * 0.56, s * 0.56, 0.05]], 0.024, S, false, 7); g.disc([c * 0.64, s * 0.64, 0.048], [0, 0, 1], 0.036, 0.03, MAT.rustIron); g.disc([c * 0.64, s * 0.64, 0.066], [0, 0, 1], 0.02, 0.012, S); }
      for (let i = 0; i < 12; i++) { const k = i % 4, q = -0.3 + Math.floor(i / 4) * 0.3, p = k === 0 ? [q, 0.52] : k === 1 ? [q, -0.52] : k === 2 ? [0.52, q] : [-0.52, q]; g.disc([p[0], p[1], 0.042], [0, 0, 1], 0.017, 0.014, S); }
      // the terminal box, two bushings on it and the leads down into the windings
      box(-0.23, 0.23, 0.6, 0.86, [0, 0.16], MAT.panelWhite); g.tube([[-0.23, 0.565, 0.02], [-0.23, 0.6, 0.02]], 0.02, S); g.tube([[0.23, 0.565, 0.02], [0.23, 0.6, 0.02]], 0.02, S);
      for (const x of [-0.13, 0.13]) { for (let i = 0; i < 3; i++) g.disc([x, 0.68, 0.17 + i * 0.022], [0, 0, 1], 0.038 - i * 0.005, 0.014, MAT.porcelain); g.tube([[x, 0.68, 0.225], [x * 1.1, 0.62, 0.25], [x * 1.3, 0.53, 0.22], [x * 1.45, 0.45, 0.12]], 0.013, x < 0 ? MAT.rubberBlue : MAT.rubberRed, false, 7); }
      g.tube([[0, 0.86, 0.07], [0, 0.9, 0.07]], 0.04, MAT.spiderIron, false, 9);
      return g.mesh();
    },
    mag_pole: () => {
      // a half round, 3 cm short of the middle: its face slightly domed, its edges rounded, three bolts sunk in it
      const g = Tailor.make(), X0 = 0.03, R = 0.405;
      const out = u => { if (u < 0.68) { const a = -PI / 2 + 0.075 + (u / 0.68) * (PI - 0.15); return [Math.cos(a) * R, Math.sin(a) * R]; } const t = (u - 0.68) / 0.32, y = Math.sin(PI / 2 - 0.075) * R; return [X0, y - 2 * y * t]; };
      const C = [0.17, 0];
      g.sheet({ nu: 110, nv: 12, wrap: true, solid: true, mat: () => MAT.screen, at: (u, v, o) => { const p = out(u % 1), k = v < 0.3 ? 1 : v < 0.5 ? 1 - 0.035 * (v - 0.3) / 0.2 : 0.965 * (1 - (v - 0.5) / 0.5), z = v < 0.3 ? 0.13 + 0.05 * v / 0.3 : v < 0.5 ? 0.18 + 0.012 * Math.sin((v - 0.3) / 0.2 * PI / 2) : 0.192 + 0.004 * Math.sin((v - 0.5) * PI); o[0] = C[0] + (p[0] - C[0]) * k; o[1] = C[1] + (p[1] - C[1]) * k; o[2] = z; return o; } });
      const m = g.mesh(); for (let i = 6; i < m.vertices.length; i += 7) if (m.vertices[i] === MAT.screen) m.vertices[i] = -1;
      const b = Tailor.make(); b.add(m); for (const p of [[0.12, 0.27], [0.28, 0], [0.12, -0.27]]) { b.disc([p[0], p[1], 0.197], [0, 0, 1], 0.03, 0.01, S); b.disc([p[0], p[1], 0.204], [0, 0, 1], 0.016, 0.006, MAT.spiderIron); }
      return b.mesh();
    },
    mag_lamp: () => { const g = Tailor.make(), p = []; for (let i = 0; i <= 26; i++) { const a = -PI / 2 + 0.13 + i / 26 * (PI - 0.26); p.push([Math.cos(a) * 0.418, Math.sin(a) * 0.418, 0.16]); } g.tube(p, 0.0095, MAT.screen, false, 6); return g.mesh(); },
    // the trolley: two grooved wheels on the cable (along x), side plates, a hanger down to the magnet's axle and the
    // two stub grips either side. Its magnet hangs at 0
    mag_trolley: () => {
      const g = Tailor.make(), Y = 0.86, tor = (c, R, r, m) => g.tube(Array.from({ length: 22 }, (_, i) => [c[0] + Math.cos(i / 22 * 2 * PI) * R, c[1] + Math.sin(i / 22 * 2 * PI) * R, c[2]]), r, m, true, 7);
      for (const x of [-0.24, 0.24]) { const c = [x, Y + 0.085, 0]; tor([c[0], c[1], -0.032], 0.082, 0.014, S); tor([c[0], c[1], 0.032], 0.082, 0.014, S); g.disc([x, c[1], 0], [0, 0, 1], 0.07, 0.05, MAT.spiderIron); g.disc([x, c[1], 0.075], [0, 0, 1], 0.026, 0.05, S); g.disc([x, c[1], -0.075], [0, 0, -1], 0.026, 0.05, S); }
      for (const z of [-0.062, 0.062]) { g.tube([[-0.34, Y + 0.085, z], [0.34, Y + 0.085, z]], 0.03, MAT.toyYellow, false, 6); g.tube([[-0.26, Y + 0.08, z], [0, Y - 0.2, z], [0.26, Y + 0.08, z]], 0.024, MAT.toyYellow, false, 6); }
      g.tube([[0, Y - 0.16, 0], [0, 0.5, 0]], 0.042, S, false, 9); g.tube([[0, 0.53, -0.16], [0, 0.53, 0.16]], 0.03, MAT.spiderIron, false, 8); g.disc([0, Y - 0.2, 0], [0, 0, 1], 0.06, 0.16, MAT.rustIron);
      return g.mesh();
    }
  };
  for (const k in parts) { SCULPTS[k] = parts[k]; SCULPT_ORDER.push(k); }
})();
// the winch hauling you (a motor taking the load, its ratchet ticking over), the magnet biting, the trolley's wheels
SFX.magBite = function (t, pos) { const o = Audio.dest(pos, 'sfx', 4, 0.6); Audio.noise(t, 0.05, 0.7, 320, 'lowpass', o); Audio.tone(t, 'sine', 96, 48, 0.22, 0.5, o); Audio.tone(t + 0.02, 'sawtooth', 100, 100, 0.5, 0.05, o); };
SFX.haul = function (t, pos) { const o = Audio.dest(pos, 'sfx', 4, 0.6); Audio.tone(t, 'sawtooth', 70, 170, 0.9, 0.06, o); for (let i = 0; i < 12; i++) Audio.noise(t + i * 0.07, 0.014, 0.2, 2100, 'bandpass', o, 5); };
SFX.trolley = function (t, pos, k) { const o = Audio.dest(pos, 'sfx', 5, 0.5), g = k === undefined ? 1 : k; Audio.noise(t, 0.24, 0.16 * g, 700 + 900 * g, 'bandpass', o, 2.5); Audio.noise(t + 0.05, 0.02, 0.12 * g, 2600, 'bandpass', o, 7); };

const HandWork = {
  spots: [], ledges: [], rides: [], said: {}, haul: null, tmp: V3.create(), tmp2: V3.create(), tmp3: V3.create(),
  // a point in a wall's frame
  at(w, n, u, y, v, o) { return V3.set(o || V3.create(), w[0] + n[1] * u + n[0] * v, y, w[1] - n[0] * u + n[1] * v); },

  // ---------- build (from Level.build) ----------
  build(L) {
    this.spots = []; this.ledges = []; this.rides = []; this.haul = null;
    for (const F of HW_FLIGHTS) {
      const S = F.S; if (!L.sectors[S]) continue;
      F.steps.forEach(([u, y], i) => {
        const w = this.at(F.w, F.n, u, 0, 0), sp = this.ledge(L, S, [w[0], w[2]], F.n, y, F.low);
        sp.F = F; sp.i = i; this.addPlate(L, sp, y + (F.low ? HW.low : HW.plate));
      });
      if (F.ride) {
        const top = this.ledges[this.ledges.length - 1], R = F.ride, end = this.ledge(L, S, R.w, R.n, R.y, false);
        end.F = F; end.end = true; this.addRide(L, F, top, end);
      }
    }
    Climb.plates(L);
  },
  // a box given in a wall's frame (u0..u1 along it, v0..v1 out of it)
  box(L, S, w, n, u0, u1, v0, v1, y0, y1, mat) { const a = this.at(w, n, u0, y0, v0, this.tmp), b = this.at(w, n, u1, y1, v1, this.tmp2); L.geom(S, a[0], a[1], a[2], b[0], b[1], b[2], mat); },
  // a steel ledge on its brackets: a grating deck, a hand rail with a gap in front to step off by, a lamp
  ledge(L, S, w, n, y, low) {
    const H = HW.half, D = HW.deep, B = (u0, u1, v0, v1, y0, y1, m) => this.box(L, S, w, n, u0, u1, v0, v1, y0, y1, m), a = this.at(w, n, -H, 0, 0.0), b = this.at(w, n, H, 0, D);
    L.catwalk(S, Math.min(a[0], b[0]), Math.min(a[2], b[2]), Math.max(a[0], b[0]), Math.max(a[2], b[2]), y);
    for (const u of [-H + 0.25, H - 0.25]) { B(u - 0.04, u + 0.04, 0, 0.05, y - 1.25, y - 0.2, MAT.steel); for (let k = 0; k < 7; k++) { const t = k / 7, t1 = (k + 1) / 7; B(u - 0.03, u + 0.03, 0.02 + t * (D - 0.2), 0.08 + t1 * (D - 0.2), y - 0.26 - (1 - t) * 0.95, y - 0.26 - (1 - t1) * 0.95 + 0.07, MAT.steel); } }
    B(-H, H, D - 0.03, D + 0.015, y - 0.13, y + 0.035, MAT.hazard);
    const rail = (u0, u1, v0, v1) => { B(u0, u1, v0, v1, y + 0.99, y + 1.05, MAT.hazard); B(u0, u1, v0 + 0.01, v1 - 0.01, y + 0.5, y + 0.54, MAT.steel); }, post = (u, v) => B(u - 0.028, u + 0.028, v - 0.028, v + 0.028, y, y + 1.0, MAT.steel), G = 0.55;
    rail(-H, -G, D - 0.07, D - 0.01); rail(G, H, D - 0.07, D - 0.01); rail(-H, -H + 0.06, 0, D); rail(H - 0.06, H, 0, D);
    for (const u of [-H + 0.03, -G, G, H - 0.03]) post(u, D - 0.04);
    const wall = (u0, u1, v0, v1) => { const p = this.at(w, n, u0, y, v0, this.tmp), q = this.at(w, n, u1, y + 1.05, v1, this.tmp2); L.solid(S, Math.min(p[0], q[0]), p[1], Math.min(p[2], q[2]), Math.max(p[0], q[0]), q[1], Math.max(p[2], q[2]), MAT.steel, SURFACE.METAL, LAYER.PLAYER_ONLY, true); };
    wall(-H - 0.04, -H + 0.04, 0, D); wall(H - 0.04, H + 0.04, 0, D); wall(-H, -G, D - 0.06, D); wall(G, H, D - 0.06, D);
    const lp = this.at(w, n, H - 0.35, 0, 0.16); if (!low) L.hazardLamp(S, lp[0], y + 2.05, lp[2]);
    const sp = { S, w, n, y, low: !!low, end: false, done: false, glow: 0, blue: 0, red: 0, plate: null, col: null, X: V3.create(n[1], 0, -n[0]), N: V3.create(n[0], 0, n[1]) };
    this.ledges.push(sp); return sp;
  },
  grab(S, x, y, z, hx, hy, hz, ref) { const c = Physics.addBox(x - hx, y - hy, z - hz, x + hx, y + hy, z + hz, LAYER.GRAB_RECEPTACLE, SURFACE.METAL, -1, !!ref.ride, S); c.kind = 'work'; c.ref = ref; return c; },
  addPlate(L, sp, py) {
    const P = this.at(sp.w, sp.n, 0, py, 0.02), c = this.at(sp.w, sp.n, 0, py, 0.12, this.tmp), ax = Math.abs(sp.n[0]) > 0.5;
    sp.plate = P; sp.col = this.grab(sp.S, c[0], c[1], c[2], ax ? 0.14 : 0.6, 0.6, ax ? 0.6 : 0.14, sp);
    const f = this.at(sp.w, sp.n, 0, py, 0.07, this.tmp), top = Math.min(Level.sectors[sp.S].max[1] || 9, L.ceilingAt(P[0] + sp.n[0], P[2] + sp.n[1]));
    L.pipeY(sp.S, f[0], f[2], py + 0.88, Math.min(top - 0.02, py + 5), 0.032, MAT.cable);
    this.spots.push(sp);
  },
  addRide(L, F, a, b) {
    // from over the top ledge to over the far one; the trolley runs between the two, short of both walls
    const A = this.at(a.w, a.n, 0, a.y + HW.hang + 1.3, 0.12), B = this.at(b.w, b.n, 0, b.y + HW.hang + 1.3, 0.12), d = Math.hypot(B[0] - A[0], B[2] - A[2]);
    const T = { ride: true, S: F.S, F, a, b, A, B, d, s0: 2.5, s1: d - 2.3, s: 2.5, v: 0, sag: 0.0062 * d, dir: V3.create((B[0] - A[0]) / d, 0, (B[2] - A[2]) / d), pos: V3.create(), col: null, idle: 0, glow: 0, blue: 0, red: 0, tick: 0, swing: 0 };
    this.cable(T, T.s, T.pos); T.col = this.grab(F.S, T.pos[0], T.pos[1], T.pos[2], 0.55, 0.55, 0.55, T);
    for (const [q, e] of [[a, A], [b, B]]) { const u = (e[0] - q.w[0]) * q.n[1] - (e[2] - q.w[1]) * q.n[0]; this.box(L, F.S, q.w, q.n, u - 0.16, u + 0.16, 0, 0.1, e[1] + 0.62, e[1] + 1.1, MAT.steel); this.box(L, F.S, q.w, q.n, u - 0.05, u + 0.05, 0.1, 0.2, e[1] + 0.78, e[1] + 0.94, MAT.rustIron); }
    this.rides.push(T);
  },
  // the trolley's magnet, s metres along its cable (the cable itself runs HW_T over that)
  cable(T, s, o) { const k = s / T.d; return V3.set(o, T.A[0] + (T.B[0] - T.A[0]) * k, T.A[1] + (T.B[1] - T.A[1]) * k - T.sag * 4 * k * (1 - k), T.A[2] + (T.B[2] - T.A[2]) * k); },
  // what lies on the ledges (after every other pickup is down, so an older save still fits)
  place() {
    for (const q of this.ledges) {
      const top = !q.end && q.i === q.F.steps.length - 1, item = q.end ? q.F.far : top ? q.F.top : null; if (!item || typeof item === 'string') continue;
      const p = this.at(q.w, q.n, q.end ? -0.95 : 0.95, q.y + (item.kind === 'upgrade' ? 0.62 : 0.02), 0.55);
      PICKUP_SPOTS.push(Object.assign({ sector: q.S, pos: [p[0], p[1], p[2]], plushSack: -1 }, item, item.up ? { key: item.up, label: Upgrades.DEF[item.up].name } : {}));
    }
  },
  // the top ledge a power cell stands on ('cell0', 'cell1'), for ElementKit
  cellLedge(k) { const q = this.ledges.find(l => !l.end && l.F.top === k && l.i === l.F.steps.length - 1); return q ? { at: this.at(q.w, q.n, 0.95, q.y, 0.5), y0: q.y, yaw: Math.atan2(q.n[0], q.n[1]) } : null; },

  // ---------- state ----------
  reset() {
    for (const q of this.ledges) { q.done = false; q.glow = q.blue = q.red = 0; }
    for (const T of this.rides) { T.s = T.s0; T.v = 0; T.idle = 0; T.glow = T.blue = T.red = 0; T.swing = 0; this.moveRide(T); }
    this.haul = null; this.said = {};
  },
  sync() { this.reset(); },
  isDone(id) { return this.ledges.some(q => q.F.id === id && q.done); },
  moveRide(T) { this.cable(T, T.s, T.pos); const c = T.col; for (let i = 0; i < 3; i++) { c.min[i] = T.pos[i] - 0.55; c.max[i] = T.pos[i] + 0.55; } },

  // ---------- the hands ----------
  // a hand hit a magnet (GrabPack.onImpact): true = it stays locked on until the haul is over
  handHit(h, M) {
    if (!M || Player.zip) return false;
    M[h.side ? 'red' : 'blue'] = 1; M.glow = 1; sfx('magBite', h.pos); Lights.pulse(h.pos, h.side ? 1 : 0.3, 0.35, h.side ? 0.3 : 1, 3, 4, 0.3, 0); Particles.burst(h.pos, 14, 'spark'); Player.addTrauma(0.12);
    return M.ride ? this.takeRide(h, M) : this.takePlate(h, M);
  },
  rate() { return Upgrades.has('reel') ? 0.72 : 1; },
  takePlate(h, q) {
    const P = Player.body.pos, from = V3.create(P[0], P[1], P[2]), to = q.to ? V3.copy(V3.create(), q.to) : this.at(q.w, q.n, 0, q.y + 0.02, 0.85);
    // (already standing on this ledge: there is nowhere to go)
    if (Math.abs(from[1] - q.y) < 0.4 && Math.hypot(from[0] - to[0], from[2] - to[2]) < 2) { GrabPack.showHint('YOU\'RE UP HERE ALREADY - look for the next plate'); return false; }
    const mid = q.mid ? V3.copy(V3.create(), q.mid) : this.at(q.w, q.n, 0, q.y + 0.7, 2.6), d = V3.dist(from, to), lean = h.side ? 0.24 : -0.24;
    V3.lerp(mid, mid, from, 0.12); mid[1] = Math.max(mid[1], q.y + 0.6);
    Player.zip = { from, mid, to, t: 0, dur: (0.75 + d * 0.055) * this.rate(), ease: k => k * k * (3 - 2 * k) };
    this.haul = { h, zip: Player.zip, M: q, at: o => this.at(q.w, q.n, lean, q.plate[1], 0.24, o) };
    sfx('haul', P); q.done = true;
    GrabPack.showHint(q.i === 0 && q.F.steps.length > 1 ? 'MAGNET LOCK - the winch hauls you up. Another plate over this ledge: keep climbing' : 'MAGNET LOCK - the winch hauls you up');
    return true;
  },
  takeRide(h, T) {
    const P = Player.body.pos, from = V3.create(P[0], P[1], P[2]), back = T.s > T.d / 2, s0 = T.s, s1 = back ? T.s0 : T.s1, far = back ? T.a : T.b, to = this.at(far.w, far.n, 0, far.y + 0.02, 0.8);
    const k0 = 0.8 * this.rate(), R = (1.2 + Math.abs(s1 - s0) / 10.5) * (Upgrades.has('reel') ? 0.85 : 1), k2 = 0.75, hang = V3.create(), m = V3.create(), q = this.tmp3, self = this;
    const under = (s, o) => { self.cable(T, s, o); o[1] -= HW.hang; o[0] -= T.dir[0] * (T.swing + 0.25) * (back ? -1 : 1); o[2] -= T.dir[2] * (T.swing + 0.25) * (back ? -1 : 1); return o; };
    const bez = (a, b, c, k, o) => { const u = 1 - k; for (let i = 0; i < 3; i++) o[i] = u * u * a[i] + 2 * u * k * b[i] + k * k * c[i]; return o; };
    const Z = Player.zip = {
      t: 0, dur: k0 + R + k2, drop: true, from, to, leave: V3.create(),
      at(t, o) {
        if (t < k0) { const k = smoothstep(0, 1, t / k0); under(s0, hang); V3.lerp(m, from, hang, 0.5); m[1] = Math.max(from[1], hang[1]) + 0.3; return bez(from, m, hang, k, o); }
        if (t < k0 + R) {
          // off slowly, flat out over the middle, braked in to the far end; you swing back as it pulls and forward as it brakes
          const k = (t - k0) / R, e = k * k * k * (k * (k * 6 - 15) + 10), v = 30 * k * k * (k - 1) * (k - 1) * (s1 - s0) / R, a = (60 * k - 180 * k * k + 120 * k * k * k) / 5.8;
          T.s = s0 + (s1 - s0) * e; T.v = v; T.swing = a * 0.55 + Math.sin(t * 2.1) * 0.05; self.moveRide(T); V3.set(Z.leave, T.dir[0] * v, 0, T.dir[2] * v);
          return under(T.s, o);
        }
        T.v = 0; T.s = s1; under(s1, hang); const k = smoothstep(0, 1, (t - k0 - R) / k2); V3.lerp(m, hang, to, 0.45); m[1] = Math.max(hang[1], to[1]) + 0.35; return bez(hang, m, to, k, o);
      }
    };
    this.haul = { h, zip: Z, M: T, ride: true, till: k0 + R + 0.1, at: o => { V3.copy(o, T.pos); const q2 = back ? 1 : -1, l = (h.side ? 0.2 : -0.2) * (back ? -1 : 1); o[0] += T.dir[0] * 0.22 * q2 - T.dir[2] * l; o[2] += T.dir[2] * 0.22 * q2 + T.dir[0] * l; return o; } };
    sfx('haul', P); GrabPack.showHint('MAGNET TROLLEY - hold on tight.  [' + Settings.keyName(Settings.bindOf('jump')) + '] LET GO');
    if (!this.said.ride && this.morsel()) { this.said.ride = true; Dialogue.say('THIMBLE', 'Waaah-hoo! Look at you go! Don\'t look down, bud! ...I said don\'t!', DLG_BARK); }
    return true;
  },
  morsel() { return typeof Cast !== 'undefined' && Cast.plush && !Cast.plush.hidden && !Dialogue.noMorsel('ambient'); },
  // is this hand still holding a magnet? (GrabPack.latched) It sits on its own half of the face while it is
  hold(h) {
    const H = this.haul; if (!H || H.h !== h) return false;
    if (Player.zip !== H.zip || (H.till && H.zip.t > H.till)) { this.haul = null; return false; }
    H.at(this.tmp); V3.lerp(h.pos, h.pos, this.tmp, H.ride ? 1 : 0.35); H.M.glow = Math.max(H.M.glow, 0.7); H.M[h.side ? 'red' : 'blue'] = 1;
    return true;
  },
  // the red hand on a green-marked crate: it drags the crate toward you (stopping short of you and of walls)
  pullCrate(p, hdir) {
    if (p.t < 1) return;
    const ax = Math.abs(hdir[0]) > Math.abs(hdir[2]), sg = (ax ? hdir[0] : hdir[2]) > 0 ? -1 : 1;
    const half = ax ? p.hx : p.hz, side = ax ? p.hz : p.hx, toMe = ax ? (Player.body.pos[0] - p.x) * sg : (Player.body.pos[2] - p.z) * sg;
    let free = Math.min(2.6, toMe - half - 1.0);
    V3.set(this.tmp2, ax ? sg : 0, 0, ax ? 0 : sg);
    p.collider.enabled = false;
    const hit = this.hit || (this.hit = { hit: false, t: 0, point: V3.create(), normal: V3.create(), collider: null });
    for (const o of [-0.85, 0, 0.85]) for (const y of [0.25, p.hgt - 0.15]) {
      V3.set(this.tmp, p.x + (ax ? sg * half : o * side), y, p.z + (ax ? o * side : sg * half));
      if (Physics.raycast(this.tmp, this.tmp2, Math.max(0.1, free) + 0.05, LAYER.SOLID, hit)) free = Math.min(free, hit.t - 0.05);
    }
    p.collider.enabled = true;
    V3.set(this.tmp, p.x, 0.6, p.z);
    if (free < 0.15) { sfx('thump', this.tmp); GrabPack.showHint('IT WON\'T COME ANY CLOSER'); return; }
    p.fx = p.x; p.fz = p.z; p.tx = p.x + (ax ? sg * free : 0); p.tz = p.z + (ax ? 0 : sg * free); p.t = 0;
    sfx('crateScrape', this.tmp); sfx('cableDrag', this.tmp); Particles.burst(this.tmp, 10, 'debris'); EventBus.emit(EV.NOISE, p.x, 0.5, p.z, 9, 0);
    GrabPack.showHint('RED HAND - hauling the crate to you');
    if (!this.said.pull) { this.said.pull = true; Dialogue.say('THIMBLE', 'Ha! The red hand clamps on and drags it right over. Push with the PRESSURE hand, pull with the red one, bud.', DLG_TEACH); }
  },

  // ---------- update ----------
  update(dt) {
    const b = Player.body.pos, st = Streaming.current;
    for (const q of this.spots) {
      q.glow = Math.max(0, q.glow - dt * 1.5); q.blue = Math.max(0, q.blue - dt * 1.5); q.red = Math.max(0, q.red - dt * 1.5);
      // Mister Morsel points the first one of each flight out
      if (q.S !== st || q.i || this.said[q.F.id] || Gear.handsLost || Game.cutsceneActive() || !this.morsel()) continue;
      if (Math.hypot(b[0] - q.plate[0] - q.n[0] * 2, b[2] - q.plate[2] - q.n[1] * 2) > 8) continue;
      this.said[q.F.id] = true;
      if (!this.said.plate) { this.said.plate = true; Dialogue.say('THIMBLE', 'Ooh, magnets! The big round ones, half red, half blue. Fire a hand at it, bud - it grabs on, and your pack hauls you straight up the wall.', DLG_TEACH); }
      else if (q.F.ride) Dialogue.say('THIMBLE', 'More magnets, bud. And there\'s a cable right at the top of \'em. I bet you could ride that thing clean across!', DLG_AMBIENT);
    }
    for (const T of this.rides) {
      T.glow = Math.max(0, T.glow - dt * 1.5); T.blue = Math.max(0, T.blue - dt * 1.5); T.red = Math.max(0, T.red - dt * 1.5);
      const mine = this.haul && this.haul.M === T && Player.zip === this.haul.zip;
      if (!mine) {
        // nobody on it: it waits a little, then rolls back to whichever end you could take it from
        T.swing = damp(T.swing, 0, 2, dt); T.v = 0;
        const nearB = b[1] > T.b.y - 0.6 && Math.hypot(b[0] - T.B[0], b[2] - T.B[2]) < 6, want = nearB ? T.s1 : T.s0;
        if (T.s !== want) { T.idle += dt; if (T.idle > 2.2) { const m = 9 * dt * smoothstep(2.2, 3.4, T.idle); T.v = Math.sign(want - T.s) * 6; T.s = Math.abs(want - T.s) <= m ? want : T.s + Math.sign(want - T.s) * m; this.moveRide(T); } } else T.idle = 0;
      } else T.idle = 0;
      T.tick -= dt; if (Math.abs(T.v) > 0.6 && T.tick <= 0 && T.S === st) { T.tick = 0.2; sfx('trolley', T.pos, clamp(Math.abs(T.v) / 14, 0.15, 1)); if (Math.abs(T.v) > 9 && gameRng() < 0.35) { V3.set(this.tmp, T.pos[0], T.pos[1] + 0.95, T.pos[2]); Particles.burst(this.tmp, 2, 'spark'); } }
    }
  },

  // ---------- drawing ----------
  // a magnet in the frame X (along), up, N (its way out) at P: steel, windings, the blue half on the left and the red
  // one on the right as you face it, each half's strip lit when a hand of its colour is on it
  magnet(P, X, N, M, k) {
    const R = RenderQueue, t = Game.time, up = this.up || (this.up = V3.create(0, 1, 0)), nx = this.nx || (this.nx = V3.create()), dn = this.dn || (this.dn = V3.create(0, -1, 0)); V3.scale(nx, X, -1);
    let q = R.push('mag_base', MAT.steel, true); if (q) { basisMatrix(q.model, P, X, up, N, k, k, k); q.tint[0] = q.tint[1] = 0.8; q.tint[2] = 0.84; }
    for (const s of [0, 1]) {
      const on = s ? M.red : M.blue, e = 0.5 + 0.22 * Math.sin(t * 2.4 + P[0] + s * 2) + on * (2.6 + Math.sin(t * 46) * 0.5), c = s ? [1, 0.16, 0.1] : [0.12, 0.42, 1];
      q = R.push('mag_pole', MAT.paintMetal, false); if (q) { basisMatrix(q.model, P, s ? X : nx, s ? up : dn, N, k, k, k); q.tint[0] = s ? 0.5 : 0.02; q.tint[1] = s ? 0.02 : 0.08; q.tint[2] = s ? 0.015 : 0.42; q.emis[0] = c[0] * on * 0.14; q.emis[1] = c[1] * on * 0.14; q.emis[2] = c[2] * on * 0.14; }
      q = R.push('mag_lamp', MAT.screen, false); if (q) { basisMatrix(q.model, P, s ? X : nx, s ? up : dn, N, k, k, k); for (let i = 0; i < 3; i++) { q.tint[i] = c[i]; q.emis[i] = c[i] * e; } }
    }
  },
  submit(vis) {
    if (!Sculpt.ready('mag_base')) return;
    const R = RenderQueue, t = Game.time, a = this.tmp, b = this.tmp2, E = Renderer.eyeAt;
    for (const q of this.spots) { if (!vis[q.S]) continue; this.magnet(q.plate, q.X, q.N, q, 1); const on = q.glow > 0 || Math.sin(t * 3 + q.plate[0]) > 0; this.at(q.w, q.n, 0, q.plate[1] + 0.79, 0.19, a); const l = R.trs('sphereLow', MAT.screen, a[0], a[1], a[2], 0, 0, 0, 0.02, 0.02, 0.02, false); if (l) { l.tint[0] = 0.5; l.tint[1] = 1; l.tint[2] = 0.45; l.emis[1] = on ? 1.6 : 0.1; l.emis[0] = on ? 0.5 : 0; } }
    for (const T of this.rides) {
      if (!vis[T.S]) continue;
      // the cable, sagging, and dipping under the trolley's weight
      const n = 22, w = (s, o) => { this.cable(T, s, o); o[1] += 0.86; const g = Math.abs(s - T.s); o[1] -= 0.1 * Math.max(0, 1 - g / 9); return o; }; w(0, a);
      for (let i = 1; i <= n; i++) { w(T.d * i / n, b); const c = R.seg('cylLow', MAT.steel, a, b, 0.019, false); if (c) c.tint[0] = c.tint[1] = c.tint[2] = 0.55; V3.copy(a, b); }
      const X = this.tx || (this.tx = V3.create()), Z = this.tz || (this.tz = V3.create()), Zb = this.tzb || (this.tzb = V3.create()), up = this.tu || (this.tu = V3.create()), p = T.pos, lean = clamp(T.swing * 0.22, -0.3, 0.3), c = Math.cos(lean), s = Math.sin(lean);
      V3.copy(X, T.dir); V3.set(up, 0, 1, 0); V3.set(Z, -X[2], 0, X[0]);
      let q = R.push('mag_trolley', MAT.steel, true); if (q) { V3.set(a, p[0], p[1] - 0.1 * 0, p[2]); basisMatrix(q.model, a, X, up, Z, 1, 1, 1); }
      // two magnets back to back, one facing each way along the cable
      for (const g of [1, -1]) { V3.set(Zb, X[0] * g, 0, X[2] * g); V3.set(Z, Zb[2], 0, -Zb[0]); V3.addScaled(a, p, Zb, 0.005); this.magnet(a, Z, Zb, T, 0.72); }
    }
  }
};
