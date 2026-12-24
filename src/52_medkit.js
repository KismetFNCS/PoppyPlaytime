// =====================================================================================
// MEDKIT: the Ward's hospital furniture, modelled part by part straight into the sector's static mesh (nothing
// to draw each frame), each piece with a plain box collider. A piece is built in its own frame: the origin on
// the floor under its middle, x across it, z along it (its head end at -z), y up, turned by yaw (and tipped
// over by pitch and roll, for the ones lying on their sides).
//   OPERATING TABLE  a cream enamel pedestal: a heavy base with cross feet and levelling pads, a flared column
//                    with a chrome ram, the hydraulic pump pedal, a carriage with chrome accessory rails on
//                    standoffs, a sectioned top (head, back, seat, and the leg section tipped down on its hinge)
//                    in cracked green vinyl on chrome-rimmed plates, a ring head rest, two arm boards swung out
//                    with wrist straps, restraint straps with buckles (one hanging loose), the anaesthetist's
//                    screen bar with a surgical drape thrown over it, a drip pole clamped on, old stains
//   STRETCHER        a chrome tube trolley: four swivel castors (brake pedals on two), a lower frame with a
//                    steel shelf, legs and cross braces, the upper frame and its pan, a vinyl mattress (a sheet
//                    over it), a pillow, push handles at both ends, one side rail up and one folded down, straps;
//                    or a covered body on it under the sheet, a paper tag hanging off the end
//   WARD BED         an iron bedstead in chipped cream enamel: head and foot ends with arched top rails,
//                    spindles and ball finials, angle-iron sides over a sprung wire base, castors, the foot
//                    crank, a chart on a clipboard; a ticking mattress, sheet, a grey blanket turned down,
//                    a pillow (or stripped bare, or with the straps on)
//   DRIP STAND       a five-spoke castor base, a chrome pole with its height clamp, four ram's-horn hooks,
//                    a bag (or an old glass bottle upside down in its sling) and the line hanging down
//   TROLLEY          a two-tier chrome instrument trolley with rimmed trays: a kidney dish, scalpels, forceps,
//                    scissors, a bone saw, gauze, a bowl, a bottle, a green towel over the edge
//   SURGICAL LAMP    a ceiling plate, a drop column and jointed arms out to one or two big domed heads with
//                    chrome rims, centre handles and their glass (the glass is lit from Ward.submit)
//   WHEELCHAIR       two big spoked wheels with push rims, front castors, a chrome frame, a sagging vinyl seat
//                    and back, padded arms, footplates, rubber hand grips
//   LOCKER           a bedside locker on feet: drawer and door with chrome pulls, a rail round its top, a jug,
//                    a glass, a pill bottle
//   CURTAINS         a ceiling rail on drop rods, and the curtain hung from it in pleats (bunched up where it
//                    is drawn back, ragged where it is torn)
//   CRASH CART       a drawer cabinet on castors with a defibrillator on top (dials, a screen, two paddles on
//                    their hooks) and an oxygen bottle strapped to its side
//   GAS MACHINE      the anaesthetic machine: a wheeled base, gas cylinders with brass valves, a flowmeter
//                    bank of glass tubes, gauges, a vaporiser jar, the black breathing bag and its corrugated
//                    hose with the mask
//   SCRUB TROUGH     a long porcelain trough on chrome legs with gooseneck taps and elbow levers, soap
//                    dispensers on the splashback
//   GLASS CABINET    a tall enamel instrument cabinet, its glass long gone: frames, shelves and bottles
//   AUTOCLAVE        a steel steriliser drum on a stand, its round door with a locking wheel, gauges and pipes
//   SCREEN           a three-leaf folding screen: chrome frames on little feet and the cloth between them
//   CYLINDERS        a rack of gas cylinders chained to the wall
// Colours are the materials' own: enamel cream, chrome, vinyl green, the linen and curtains, rubber black,
// stains in the dried-blood lining red.
// =====================================================================================
const MedKit = {
  L: null, S: 0, B: null, R: null, F: null, st: [], seed: 4711, pool: [], pi: 0, _a: V3.create(), _b: V3.create(), _p: V3.create(),

  // a seeded random for the build (the same ward every time)
  rand() { this.seed = (this.seed * 16807) % 2147483647; return this.seed / 2147483647; },
  // a scratch matrix (handed out again from the start of each piece)
  mtx() { return this.pool[this.pi++] || (this.pool[this.pi - 1] = M4.create()); },
  // start a piece: into sector S's static mesh, or (L null) drawn this frame through the RenderQueue
  begin(L, S, x, z, yaw, y, pitch, roll) {
    this.L = L; this.S = S; this.B = L ? L.builders[S] : null; this.R = L ? null : RenderQueue; this.st.length = 0; this.pi = 0;
    this.F = M4.compose(this.mtx(), x, y || 0, z, yaw || 0, pitch || 0, roll || 0, 1, 1, 1);
  },
  push(cx, cy, cz, ry, rx, rz) { this.st.push(this.F); this.F = this.at(cx, cy, cz, ry, rx, rz); },
  pop() { this.F = this.st.pop(); },
  // the transform of a part at local (cx, cy, cz), turned (ry, rx, rz), scaled (sx, sy, sz)
  at(cx, cy, cz, ry, rx, rz, sx, sy, sz) { return M4.multiply(this.mtx(), this.F, M4.compose(this.mtx(), cx, cy, cz, ry || 0, rx || 0, rz || 0, sx || 1, sy || 1, sz || 1)); },
  // a local point in the world
  world(x, y, z, o) { return M4.transformPoint(o || V3.create(), this.F, [x, y, z]); },

  // ---------------------------------------------------------------- parts
  box(cx, cy, cz, sx, sy, sz, mat, ry, rx, rz) {
    if (this.R) { const it = this.R.push('box', mat, false); if (it) M4.copy(it.model, this.at(cx, cy, cz, ry, rx, rz, sx, sy, sz)); return; }
    this.B.box(-sx / 2, -sy / 2, -sz / 2, sx / 2, sy / 2, sz / 2, mat, this.at(cx, cy, cz, ry, rx, rz));
  },
  // a round bar from a to b
  rod(ax, ay, az, bx, by, bz, r, mat, seg, caps) {
    const a = M4.transformPoint(this._a, this.F, [ax, ay, az]), b = M4.transformPoint(this._b, this.F, [bx, by, bz]);
    if (this.R) { const it = this.R.push(r < 0.02 ? 'cylLow' : 'cyl', mat, false); if (it) M4.segment(it.model, a, b, r); return; }
    this.B.cylinder(0, 0, 0, 1, 1, seg || 8, mat, M4.segment(this.mtx(), a, b, r), caps);
  },
  ball(cx, cy, cz, r, mat, sx, sy, sz, ry, rx, rz, su, sv) {
    if (this.R) { const it = this.R.push('sphereLow', mat, false); if (it) M4.copy(it.model, this.at(cx, cy, cz, ry, rx, rz, r * (sx || 1), r * (sy || 1), r * (sz || 1))); return; }
    this.B.sphere(0, 0, 0, r, su || 10, sv || 7, mat, sx || 1, sy || 1, sz || 1, this.at(cx, cy, cz, ry, rx, rz));
  },
  // a ring round local y (turned as asked); arc: part of a ring (drawn this frame: a whole ring, near enough)
  ring(cx, cy, cz, R, r, mat, ry, rx, rz, arc, su, sv) {
    if (this.R) { const it = this.R.push('torus', mat, false); if (it) M4.copy(it.model, this.at(cx, cy, cz, ry, rx, rz, R, r / 0.22, R)); return; }
    this.B.torus(0, 0, 0, R, r, su || 18, sv || 6, mat, this.at(cx, cy, cz, ry, rx, rz), arc);
  },
  // a short cylinder centred on c along local y (turned as asked)
  disc(cx, cy, cz, r, h, mat, ry, rx, rz, seg) {
    if (this.R) { const it = this.R.push('cyl', mat, false); if (it) M4.multiply(it.model, this.at(cx, cy, cz, ry, rx, rz), M4.compose(this.mtx(), 0, -h / 2, 0, 0, 0, 0, r, h, r)); return; }
    this.B.cylinder(0, 0, -h / 2, h / 2, r, seg || 14, mat, this.at(cx, cy, cz, ry, rx, rz), true);
  },
  // round bar through a list of points, a ball at each bend
  poly(pts, r, mat, seg) {
    for (let i = 0; i + 1 < pts.length; i++) {
      const p = pts[i], q = pts[i + 1];
      this.rod(p[0], p[1], p[2], q[0], q[1], q[2], r, mat, seg || 8);
      if (i > 0) this.ball(p[0], p[1], p[2], r, mat, 1, 1, 1, 0, 0, 0, 8, 5);
    }
  },
  // a pad with rounded long sides (it runs along local z)
  pad(cx, cy, cz, sx, sy, sz, mat, ry, rx, rz) {
    this.push(cx, cy, cz, ry, rx, rz);
    const r = sy / 2, e = sx / 2 - r;
    this.box(0, 0, 0, sx - sy, sy, sz, mat);
    for (const s of [-1, 1]) this.rod(s * e, 0, -sz / 2, s * e, 0, sz / 2, r, mat, 10, true);
    this.pop();
  },
  // a blot of something dark (old blood) lying on a surface at height y: overlapping thin flakes
  blot(cx, y, cz, size, n) {
    for (let i = 0; i < (n || 5); i++) {
      const a = this.rand() * 6.28, d = this.rand() * size * 0.5, w = size * (0.25 + this.rand() * 0.45);
      this.box(cx + Math.cos(a) * d, y, cz + Math.sin(a) * d, w, 0.003, w * (0.4 + this.rand() * 0.6), i % 3 === 0 ? MAT.lining : MAT.burnt, this.rand() * 3.14);
    }
  },
  // collision: a box in the piece's frame, as the world box round it
  solid(x0, y0, z0, x1, y1, z1, surface) {
    if (this.R) return;
    const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9], p = this._p;
    for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) {
      M4.transformPoint(p, this.F, [x, y, z]);
      for (let i = 0; i < 3; i++) { mn[i] = Math.min(mn[i], p[i]); mx[i] = Math.max(mx[i], p[i]); }
    }
    Physics.addBox(mn[0], mn[1], mn[2], mx[0], mx[1], mx[2], LAYER.WORLD_STATIC, surface || SURFACE.METAL, -1, false, this.S);
  },
  // a swivel castor under a frame at local (cx, top, cz): its stem, swivel plate, fork, rubber wheel and hub
  // (the wheel trails the stem, turned by `turn`); brake: a pedal on it
  castor(cx, cz, top, r, w, turn, brake) {
    const h = 2 * r + 0.03;
    this.rod(cx, h, cz, cx, top, cz, 0.011, MAT.chrome, 8);
    this.disc(cx, h, cz, r * 0.6, 0.012, MAT.chrome);
    this.push(cx, 0, cz, turn || 0);
    const zc = r * 0.4;
    for (const s of [-1, 1]) this.box(s * (w / 2 + 0.006), (r + h) / 2, zc * 0.5, 0.008, h - r + 0.02, r * 0.95, MAT.chrome);
    this.disc(0, r, zc, r, w, MAT.rubber, 0, 0, Math.PI / 2, 14);
    this.disc(0, r, zc, r * 0.42, w + 0.018, MAT.chrome, 0, 0, Math.PI / 2, 10);
    if (brake) { this.rod(0, h - 0.01, -0.01, 0, h - 0.03, -0.09, 0.006, MAT.chrome); this.box(0, h - 0.035, -0.1, 0.05, 0.012, 0.035, MAT.rubber); }
    this.pop();
  },
  // a big spoked wheel, its axle along local x at (cx, r, cz): tyre, rim, spokes, hub, and the push rim on the
  // outside (side: +1 for a wheel on the +x side)
  bigWheel(cx, cz, r, side) {
    this.push(cx, r, cz, 0, 0, Math.PI / 2);
    this.ring(0, 0, 0, r - 0.017, 0.017, MAT.rubber, 0, 0, 0, 0, 28, 6);
    this.ring(0, 0, 0, r - 0.04, 0.008, MAT.chrome, 0, 0, 0, 0, 28, 5);
    this.ring(0, -side * 0.045, 0, r - 0.06, 0.007, MAT.chrome, 0, 0, 0, 0, 24, 5);
    for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + 0.3; this.rod(0, -side * 0.012, 0, Math.cos(a) * (r - 0.07), -side * 0.04, Math.sin(a) * (r - 0.07), 0.004, MAT.chrome, 4); }
    for (let k = 0; k < 18; k++) { const a = k * Math.PI / 9, s = k % 2 ? 1 : -1; this.rod(0, s * 0.02, 0, Math.cos(a) * (r - 0.045), 0, Math.sin(a) * (r - 0.045), 0.0025, MAT.chrome, 4, false); }
    this.disc(0, 0, 0, 0.035, 0.07, MAT.chrome, 0, 0, 0, 10);
    this.pop();
  },

  // ---------------------------------------------------------------- the operating table
  // o.wheel: a bare shaft on the foot of the column where its height handwheel was (Ward draws the wheel that
  // is on it, the valve wheel), returned as { pos, axis } in the world. o.blood: old stains on the top.
  surgicalTable(L, S, x, z, yaw, o) {
    o = o || {}; this.begin(L, S, x, z, yaw);
    const E = MAT.enamel, C = MAT.chrome, V = MAT.vinyl, K = MAT.rubber;
    // the base: a heavy plate with cross feet at both ends, levelling pads, a chrome kick strip
    this.box(0, 0.06, 0.05, 0.4, 0.1, 1.0, E);
    for (const zz of [-0.42, 0.52]) {
      this.box(0, 0.05, zz, 0.7, 0.09, 0.16, E);
      for (const s of [-1, 1]) { this.disc(s * 0.31, 0.014, zz, 0.045, 0.028, K); this.rod(s * 0.31, 0.02, zz, s * 0.31, 0.11, zz, 0.012, C); }
    }
    this.box(0, 0.11, 0.05, 0.412, 0.012, 1.012, C);
    // the column: a flared skirt, the painted barrel, a collar, the chrome ram
    this.disc(0, 0.14, 0.05, 0.2, 0.06, E, 0, 0, 0, 22);
    this.ring(0, 0.17, 0.05, 0.17, 0.02, E, 0, 0, 0, 0, 22, 6);
    this.rod(0, 0.14, 0.05, 0, 0.6, 0.05, 0.13, E, 20);
    this.ring(0, 0.6, 0.05, 0.13, 0.016, C, 0, 0, 0, 0, 22, 5);
    this.rod(0, 0.6, 0.05, 0, 0.82, 0.05, 0.088, C, 18);
    // the hydraulic pump pedal; the release lever
    this.rod(0.12, 0.18, 0.05, 0.42, 0.11, 0.05, 0.014, C);
    this.box(0.47, 0.1, 0.05, 0.11, 0.022, 0.13, K);
    this.rod(-0.12, 0.2, 0.0, -0.34, 0.16, -0.06, 0.01, C); this.ball(-0.35, 0.16, -0.065, 0.025, K);
    // the height handwheel's shaft out of the foot of the column (the wheel on it is drawn by the Ward)
    this.rod(0, 0.42, 0.16, 0, 0.42, 0.29, 0.016, C);
    let wheel = null;
    if (o.wheel) wheel = { pos: this.world(0, 0.42, 0.3), axis: V3.normalize(V3.create(), V3.sub(V3.create(), this.world(0, 0.42, 1), this.world(0, 0.42, 0))) };
    // the carriage under the top, its tilt bracket, and the chrome accessory rails down both sides
    this.box(0, 0.83, 0, 0.44, 0.08, 1.56, E);
    this.box(0, 0.79, 0.05, 0.32, 0.03, 0.5, C);
    for (const s of [-1, 1]) {
      this.rod(s * 0.31, 0.865, -0.93, s * 0.31, 0.865, 0.93, 0.011, C, 8, true);
      for (const zz of [-0.86, -0.3, 0.3, 0.86]) this.box(s * 0.29, 0.865, zz, 0.04, 0.02, 0.025, C);
    }
    // the top, in sections on chrome-rimmed plates: head, back, seat; the leg section tipped down on its hinge
    const sect = (z0, z1) => { const zc = (z0 + z1) / 2, n = z1 - z0; this.box(0, 0.886, zc, 0.55, 0.022, n, C); this.pad(0, 0.932, zc, 0.53, 0.07, n - 0.016, V); };
    sect(-1.0, -0.7); sect(-0.68, 0.1); sect(0.12, 0.42);
    for (const s of [-1, 1]) this.ball(s * 0.27, 0.886, 0.43, 0.018, C);
    this.push(0, 0.886, 0.44, 0, 0.17);
    this.box(0, 0, 0.29, 0.55, 0.022, 0.58, C); this.pad(0, 0.046, 0.29, 0.53, 0.07, 0.565, V);
    // (the ankle cuffs on the leg section)
    for (const s of [-1, 1]) { this.box(s * 0.12, 0.084, 0.42, 0.13, 0.01, 0.06, K); this.box(s * 0.12 + 0.04, 0.09, 0.42, 0.035, 0.012, 0.07, C); }
    this.pop();
    // the ring head rest
    this.ring(0, 0.982, -0.86, 0.075, 0.03, V, 0, 0, 0, 0, 16, 6);
    // the arm boards, swung out on their clamps with a strut under each; a wrist strap on each
    for (const s of [-1, 1]) {
      this.box(s * 0.31, 0.865, -0.3, 0.05, 0.05, 0.06, C);
      const a = s * (Math.PI / 2 - 0.18), cx = s * (0.33 + 0.3 * Math.cos(0.18)), cz = -0.3 - 0.3 * Math.sin(0.18);
      this.rod(s * 0.33, 0.87, -0.3, cx, 0.9, cz, 0.012, C);
      this.box(cx, 0.885, cz, 0.13, 0.016, 0.58, C, a);
      this.pad(cx, 0.917, cz, 0.15, 0.048, 0.58, V, a);
      const ex = s * (0.33 + 0.5 * Math.cos(0.18)), ez = -0.3 - 0.5 * Math.sin(0.18);
      this.box(ex, 0.944, ez, 0.06, 0.008, 0.17, K, a);
    }
    // the restraint straps: over the chest (buckled) and the thighs (undone: one end hanging down the side)
    this.box(0, 0.97, -0.28, 0.54, 0.008, 0.075, K);
    for (const s of [-1, 1]) this.box(s * 0.272, 0.92, -0.28, 0.008, 0.1, 0.075, K);
    this.box(0.16, 0.977, -0.28, 0.06, 0.012, 0.09, C); this.box(0.16, 0.983, -0.28, 0.04, 0.004, 0.06, K);
    this.box(-0.272, 0.92, 0.28, 0.008, 0.1, 0.075, K);
    this.box(0.29, 0.66, 0.29, 0.008, 0.5, 0.07, K, 0, 0, -0.06); this.box(0.3, 0.41, 0.29, 0.016, 0.05, 0.085, C);
    // the anaesthetist's screen bar at the head, a green drape thrown over it
    this.poly([[-0.31, 0.865, -0.66], [-0.31, 1.44, -0.66], [0.31, 1.44, -0.66], [0.31, 0.865, -0.66]], 0.011, C);
    this.box(0, 1.25, -0.61, 0.6, 0.4, 0.012, MAT.clothGreen, 0, -0.18);
    this.box(0, 1.3, -0.7, 0.58, 0.28, 0.012, MAT.clothGreen, 0, 0.25);
    // a drip pole clamped to the head corner: its hooks, a bottle upside down in its sling, the line
    this.box(0.33, 0.865, -0.94, 0.05, 0.06, 0.05, C);
    this.rod(0.34, 0.83, -0.94, 0.34, 2.02, -0.94, 0.012, C);
    for (const a of [0, Math.PI]) this.ring(0.34 + Math.cos(a) * 0.05, 2.02, -0.94, 0.05, 0.006, C, a, Math.PI / 2, 0, Math.PI);
    this.disc(0.39, 1.86, -0.94, 0.045, 0.14, MAT.screen, 0, 0, 0, 12); this.ball(0.39, 1.785, -0.94, 0.044, MAT.screen, 1, 0.6, 1);
    this.rod(0.39, 1.93, -0.94, 0.39, 2.02, -0.94, 0.004, C);
    this.poly([[0.39, 1.75, -0.94], [0.37, 1.5, -0.92], [0.3, 1.2, -0.85], [0.2, 1.0, -0.76]], 0.004, MAT.plastic, 5);
    // old stains on the top
    if (o.blood) { this.blot(0.05, 0.969, -0.2, 0.32, 7); this.blot(-0.1, 0.969, 0.25, 0.2, 4); this.blot(0.02, 1.018, -0.86, 0.12, 3); }
    this.solid(-0.37, 0, -1.0, 0.37, 0.98, 1.02);
    return { wheel };
  },

  // ---------------------------------------------------------------- the stretcher
  // o.sheet: a sheet over the mattress; o.body: someone under it; o.rails: both rails folded down; o.bare: no
  // mattress (the bare pan); o.straps: its straps across
  stretcher(L, S, x, z, yaw, o) {
    o = o || {}; this.begin(L, S, x, z, yaw, o.y, o.pitch, o.roll);
    const C = MAT.chrome, V = MAT.vinyl, K = MAT.rubber, W = 0.29, H = 0.8;
    // castors (brake pedals on the head pair), the lower frame and its steel shelf
    for (const [cx, cz, t] of [[-0.25, -0.8, 0.3], [0.25, -0.8, -0.2], [-0.25, 0.8, 2.6], [0.25, 0.8, 0.1]]) this.castor(cx, cz, 0.24, 0.07, 0.035, t, cz < 0);
    for (const s of [-1, 1]) this.rod(s * 0.25, 0.24, -0.86, s * 0.25, 0.24, 0.86, 0.016, C, 8, true);
    for (const zz of [-0.86, 0.86]) this.rod(-0.25, 0.24, zz, 0.25, 0.24, zz, 0.016, C);
    this.box(0, 0.262, 0, 0.48, 0.012, 1.6, MAT.steel);
    // the legs and a cross brace each side; the upper frame and the pan
    for (const s of [-1, 1]) {
      for (const zz of [-0.78, 0.78]) this.rod(s * 0.25, 0.24, zz, s * 0.27, H - 0.02, zz, 0.016, C);
      this.rod(s * 0.25, 0.26, -0.76, s * 0.27, H - 0.04, 0.76, 0.009, C);
      this.rod(s * W, H, -0.95, s * W, H, 0.95, 0.017, C, 8, true);
    }
    for (const zz of [-0.95, 0, 0.95]) this.rod(-W, H, zz, W, H, zz, 0.014, C);
    this.box(0, H + 0.012, 0, 0.56, 0.012, 1.86, MAT.steel);
    // the push handles at both ends
    for (const e of [-1, 1]) this.poly([[-0.24, H, e * 0.95], [-0.24, H + 0.14, e * 1.06], [0.24, H + 0.14, e * 1.06], [0.24, H, e * 0.95]], 0.013, C);
    for (const e of [-1, 1]) this.rod(-0.16, H + 0.14, e * 1.06, 0.16, H + 0.14, e * 1.06, 0.019, K, 8, true);
    // the side rails: one up on its posts, the other folded down flat along the frame
    if (!o.rails) {
      for (const zz of [-0.55, 0, 0.55]) this.rod(W + 0.01, H, zz, W + 0.01, H + 0.3, zz, 0.01, C);
      this.rod(W + 0.01, H + 0.3, -0.65, W + 0.01, H + 0.3, 0.65, 0.012, C, 8, true);
      this.rod(W + 0.01, H + 0.17, -0.6, W + 0.01, H + 0.17, 0.6, 0.008, C, 8, true);
    }
    this.rod(-W - 0.02, H - 0.05, -0.6, -W - 0.02, H - 0.05, 0.6, 0.011, C, 8, true);
    for (const zz of [-0.55, 0.55]) this.rod(-W - 0.02, H - 0.05, zz, -W, H, zz, 0.008, C);
    // the IV socket at the head corner
    this.disc(W - 0.02, H + 0.03, -0.92, 0.018, 0.08, C);
    if (!o.bare) {
      this.pad(0, H + 0.06, 0, 0.56, 0.085, 1.82, V);
      if (o.sheet || o.body) {
        this.box(0, H + 0.105, 0, 0.6, 0.008, 1.84, MAT.clothCream);
        for (const s of [-1, 1]) this.box(s * 0.3, H + 0.06, 0.02, 0.008, 0.1, 1.82, MAT.clothCream, 0, 0, s * 0.08);
      }
      if (!o.body) this.ball(0, H + 0.14, -0.7, 0.2, MAT.clothCream, 1.25, 0.32, 0.7, 0.08);
    } else this.blot(0.04, H + 0.02, 0.1, 0.4, 6);
    // someone under the sheet: head, shoulders, chest, hips, legs, feet, and the paper tag off the end
    if (o.body) {
      const y = H + 0.12, F = MAT.clothCream;
      this.ball(0, y + 0.05, -0.72, 0.11, F, 1, 0.9, 1.1);
      this.ball(0, y + 0.03, -0.44, 0.24, F, 1.0, 0.36, 0.55);
      this.ball(0, y + 0.06, -0.2, 0.2, F, 1.0, 0.5, 1.0);
      this.ball(0, y + 0.05, 0.08, 0.2, F, 1.05, 0.45, 0.8);
      for (const s of [-1, 1]) { this.ball(s * 0.1, y + 0.03, 0.42, 0.09, F, 1, 0.75, 2.8); this.ball(s * 0.1, y + 0.1, 0.8, 0.06, F, 0.9, 1.4, 0.8); }
      for (const s of [-1, 1]) this.ball(s * 0.23, y + 0.01, -0.12, 0.07, F, 0.8, 0.5, 3.0);
      this.box(0, y - 0.01, -0.1, 0.62, 0.012, 1.86, F);
      this.rod(0.1, y + 0.08, 0.92, 0.12, y - 0.05, 0.99, 0.002, MAT.plastic, 4);
      this.box(0.12, y - 0.1, 1.0, 0.06, 0.1, 0.004, MAT.clothCream, 0.3, 0, 0.15);
    }
    // its straps across the chest and knees
    if (o.straps) for (const zz of [-0.35, 0.4]) {
      this.box(0, H + (o.body ? 0.27 : 0.107), zz, 0.6, 0.008, 0.06, K);
      for (const s of [-1, 1]) this.box(s * 0.3, H + 0.04, zz, 0.008, o.body ? 0.42 : 0.14, 0.06, K);
      this.box(0.18, H + (o.body ? 0.278 : 0.114), zz, 0.05, 0.012, 0.075, C);
    }
    this.solid(-0.33, 0, -1.08, 0.33, H + 0.2, 1.08);
  },

  // ---------------------------------------------------------------- the ward bed
  // o.made: sheet, blanket turned down and pillow; o.bare: the stained mattress alone; o.straps: restraints;
  // o.rumpled: the bedclothes thrown back and the pillow on the floor; o.chart: the chart on the foot end
  bed(L, S, x, z, yaw, o) {
    o = o || {}; this.begin(L, S, x, z, yaw);
    const E = MAT.enamel, C = MAT.chrome, W = 0.47;
    // the head and foot ends: posts with finials, an arched top rail, a straight rail below, spindles
    const end = (zz, top, low) => {
      for (const s of [-1, 1]) { this.rod(s * W, 0.1, zz, s * W, top + 0.04, zz, 0.022, E, 10, true); this.ball(s * W, top + 0.07, zz, 0.034, C); }
      const arch = []; for (let k = 0; k <= 8; k++) { const u = k / 8, xx = -W + u * 2 * W; arch.push([xx, top - 0.06 + Math.sin(u * Math.PI) * 0.09, zz]); }
      this.poly(arch, 0.014, E, 8);
      this.rod(-W, low, zz, W, low, zz, 0.014, E, 8);
      for (let k = 1; k < 9; k++) { const xx = -W + k * 2 * W / 9, ty = top - 0.06 + Math.sin(k / 9 * Math.PI) * 0.09; this.rod(xx, low, zz, xx, ty, zz, 0.008, E, 6); }
    };
    end(-1.0, 1.18, 0.62); end(1.0, 0.92, 0.56);
    for (const [cx, cz] of [[-W, -1.0], [W, -1.0], [-W, 1.0], [W, 1.0]]) this.castor(cx, cz, 0.1, 0.045, 0.028, this.rand() * 6, false);
    // the angle-iron sides and the sprung wire base between them
    for (const s of [-1, 1]) { this.box(s * (W - 0.01), 0.44, 0, 0.03, 0.05, 1.98, E); this.box(s * (W - 0.03), 0.465, 0, 0.03, 0.006, 1.96, E); }
    this.box(0, 0.47, 0, 0.88, 0.012, 1.94, MAT.grating);
    for (const zz of [-0.6, 0, 0.6]) this.box(0, 0.452, zz, 0.9, 0.03, 0.03, E);
    // the foot crank
    this.rod(0.2, 0.4, 1.0, 0.2, 0.4, 1.12, 0.012, C); this.rod(0.2, 0.4, 1.12, 0.2, 0.3, 1.14, 0.01, C); this.rod(0.2, 0.3, 1.14, 0.2, 0.3, 1.2, 0.016, MAT.rubber);
    // the chart on its clipboard, hooked over the foot rail
    if (o.chart !== false) {
      this.box(0.1, 0.76, 1.025, 0.23, 0.31, 0.008, MAT.wood, 0, 0.08);
      this.box(0.1, 0.75, 1.031, 0.2, 0.27, 0.004, MAT.clothCream, 0, 0.08);
      this.box(0.1, 0.9, 1.02, 0.08, 0.03, 0.018, C);
    }
    // the mattress and what is on it
    const ticking = MAT.clothCream, top = 0.62;
    this.pad(0, 0.55, 0, 0.88, 0.15, 1.92, ticking);
    if (o.bare) { this.blot(0.06, top + 0.007, -0.1, 0.5, 7); this.blot(-0.18, top + 0.007, 0.45, 0.22, 4); }
    else if (o.rumpled) {
      this.box(0, top + 0.012, 0, 0.9, 0.01, 1.9, MAT.clothCream);
      this.pad(0.12, top + 0.07, 0.55, 0.95, 0.09, 0.9, MAT.vest, 0.5, 0.05);
      this.pad(-0.38, top - 0.05, 0.2, 0.3, 0.06, 1.2, MAT.clothCream, 0, 0, 1.2);
      this.ball(-0.75, 0.08, -0.6, 0.22, MAT.clothCream, 1.3, 0.38, 0.7, 0.6);
    } else {
      this.box(0, top + 0.012, 0, 0.92, 0.01, 1.92, MAT.clothCream);
      // the grey blanket, turned down with the sheet over its edge, hanging a little over the sides
      this.box(0, top + 0.03, 0.3, 0.94, 0.025, 1.3, MAT.vest);
      for (const s of [-1, 1]) this.box(s * 0.47, top - 0.06, 0.3, 0.02, 0.2, 1.3, MAT.vest);
      this.rod(-0.46, top + 0.05, -0.35, 0.46, top + 0.05, -0.35, 0.035, MAT.clothCream, 10, true);
      this.ball(0, top + 0.08, -0.72, 0.24, MAT.clothCream, 1.35, 0.32, 0.65);
      if (o.lump) {
        // something lying under the blanket, curled on its side
        this.ball(0.05, top + 0.13, 0.15, 0.32, MAT.vest, 0.75, 0.42, 1.2, 0.2);
        this.ball(0.0, top + 0.1, 0.62, 0.2, MAT.vest, 0.9, 0.5, 1.4, -0.3);
      }
    }
    if (o.straps) for (const zz of [-0.3, 0.45]) {
      for (const s of [-1, 1]) this.box(s * 0.47, top - 0.08, zz, 0.012, 0.28, 0.06, MAT.rubber, 0, 0, s * 0.05);
      this.box(0.47, top - 0.24, zz, 0.03, 0.04, 0.08, C);
    }
    this.solid(-0.5, 0, -1.03, 0.5, 0.75, 1.03);
  },

  // ---------------------------------------------------------------- the drip stand
  // o.bottle: an old glass bottle upside down in a sling (else a bag); o.empty: nothing hung on it
  dripStand(L, S, x, z, o) {
    o = o || {}; this.begin(L, S, x, z, this.rand() * 6.28);
    const C = MAT.chrome;
    for (let k = 0; k < 5; k++) {
      const a = k * Math.PI * 2 / 5, cx = Math.cos(a) * 0.27, cz = Math.sin(a) * 0.27;
      this.rod(0, 0.085, 0, cx, 0.07, cz, 0.012, C); this.castor(cx, cz, 0.07, 0.024, 0.016, a + 1.2, false);
    }
    this.disc(0, 0.085, 0, 0.04, 0.05, C);
    this.rod(0, 0.08, 0, 0, 1.3, 0, 0.016, C, 10);
    this.disc(0, 1.3, 0, 0.022, 0.05, C); this.rod(0.02, 1.3, 0, 0.07, 1.3, 0, 0.005, C); this.ball(0.075, 1.3, 0, 0.014, MAT.rubber);
    this.rod(0, 1.3, 0, 0, 1.98, 0, 0.011, C, 10);
    // the four ram's-horn hooks
    for (let k = 0; k < 4; k++) {
      const a = k * Math.PI / 2, ca = Math.cos(a), sa = Math.sin(a);
      this.rod(0, 1.96, 0, ca * 0.07, 1.98, sa * 0.07, 0.006, C);
      this.ring(ca * 0.1, 1.98, sa * 0.1, 0.03, 0.006, C, -a, Math.PI / 2, 0, Math.PI * 1.3, 10, 4);
    }
    this.ball(0, 1.99, 0, 0.016, C);
    if (o.empty) { this.solid(-0.25, 0, -0.25, 0.25, 2.0, 0.25); return; }
    const hx = 0.13;
    if (o.bottle) {
      this.ring(hx, 1.86, 0, 0.05, 0.004, C, 0, 0, 0, 0, 12, 3); this.rod(hx, 1.97, 0, hx, 1.86, 0, 0.003, C, 4);
      this.disc(hx, 1.79, 0, 0.048, 0.16, MAT.screen, 0, 0, 0, 12); this.ball(hx, 1.7, 0, 0.047, MAT.screen, 1, 0.6, 1);
      this.disc(hx, 1.67, 0, 0.018, 0.04, MAT.rubber, 0, 0, 0, 8);
    } else {
      this.ball(hx, 1.8, 0, 0.1, MAT.plastic, 0.75, 1.25, 0.28);
      this.box(hx, 1.82, -0.026, 0.09, 0.07, 0.003, MAT.clothCream);
      this.rod(hx, 1.92, 0, hx, 1.97, 0, 0.004, C, 4);
      this.rod(hx, 1.68, 0, hx, 1.64, 0, 0.008, MAT.plastic, 6);
    }
    this.disc(hx, 1.6, 0, 0.012, 0.06, MAT.plastic, 0, 0, 0, 8);
    this.poly([[hx, 1.57, 0], [hx + 0.02, 1.3, 0.02], [hx + 0.08, 1.0, 0.06], [hx + 0.06, 0.75, 0.1], [hx - 0.04, 0.62, 0.14]], 0.004, MAT.plastic, 5);
    this.solid(-0.25, 0, -0.25, 0.25, 2.0, 0.25);
  },

  // ---------------------------------------------------------------- the instrument trolley
  // o.tipped: the top tray swept: its instruments on the floor round it
  trolley(L, S, x, z, yaw, o) {
    o = o || {}; this.begin(L, S, x, z, yaw);
    const C = MAT.chrome, w = 0.26, l = 0.42;
    for (const [cx, cz] of [[-w, -l], [w, -l], [-w, l], [w, l]]) { this.rod(cx, 0.06, cz, cx, 0.88, cz, 0.012, C); this.castor(cx, cz, 0.06, 0.028, 0.02, this.rand() * 6, false); }
    for (const y of [0.42, 0.86]) {
      this.box(0, y, 0, 2 * w + 0.03, 0.012, 2 * l + 0.03, MAT.steel);
      for (const s of [-1, 1]) { this.rod(s * (w + 0.015), y + 0.015, -l - 0.015, s * (w + 0.015), y + 0.015, l + 0.015, 0.007, C); this.rod(-w - 0.015, y + 0.015, s * (l + 0.015), w + 0.015, y + 0.015, s * (l + 0.015), 0.007, C); }
    }
    // the push handle at one end
    this.poly([[-w, 0.86, l], [-w, 0.95, l + 0.08], [w, 0.95, l + 0.08], [w, 0.86, l]], 0.009, C);
    // on the lower tray: folded green towels, a stack of steel bowls, a bottle
    this.box(-0.1, 0.45, -0.1, 0.3, 0.05, 0.25, MAT.clothGreen); this.box(-0.1, 0.49, -0.12, 0.28, 0.03, 0.22, MAT.clothGreen, 0.1);
    for (let k = 0; k < 3; k++) this.ring(0.12, 0.44 + k * 0.025, 0.2, 0.075, 0.01, C, 0, 0, 0, 0, 14, 4);
    this.disc(0.15, 0.5, -0.25, 0.035, 0.14, MAT.screen, 0, 0, 0, 10); this.disc(0.15, 0.58, -0.25, 0.018, 0.03, MAT.rubber, 0, 0, 0, 8);
    // on the top: a green towel spread out and hanging over the edge, a kidney dish, the instruments laid out
    const y = 0.872;
    this.box(0, y, -0.05, 0.5, 0.006, 0.66, MAT.clothGreen);
    this.box(0, y - 0.1, -l - 0.02, 0.5, 0.2, 0.006, MAT.clothGreen, 0, 0.1);
    if (!o.tipped) {
      this.ring(-0.13, y + 0.015, 0.22, 0.08, 0.012, MAT.enamel, 0, 0, 0, 0, 14, 4); this.box(-0.13, y + 0.006, 0.22, 0.14, 0.006, 0.1, MAT.enamel);
      for (let k = 0; k < 4; k++) {
        const xx = -0.18 + k * 0.08;
        this.box(xx, y + 0.008, -0.12, 0.012, 0.008, 0.14, C); this.box(xx, y + 0.008, -0.23, 0.008, 0.004, 0.08, C);
      }
      // forceps and scissors (their finger rings)
      for (const [xx, zz] of [[0.12, -0.2], [0.18, -0.05]]) {
        this.box(xx - 0.01, y + 0.008, zz, 0.008, 0.006, 0.16, C, 0.08); this.box(xx + 0.01, y + 0.008, zz, 0.008, 0.006, 0.16, C, -0.08);
        for (const s of [-1, 1]) this.ring(xx + s * 0.02, y + 0.008, zz + 0.1, 0.014, 0.003, C, 0, 0, 0, 0, 10, 3);
      }
      // the bone saw, and a bowl of something gone brown
      this.box(0.12, y + 0.01, 0.15, 0.06, 0.004, 0.24, C, 0.2); this.box(0.15, y + 0.03, 0.29, 0.03, 0.05, 0.08, MAT.wood, 0.2);
      this.ring(0.0, y + 0.03, 0.05, 0.06, 0.012, C, 0, 0, 0, 0, 14, 4); this.disc(0.0, y + 0.02, 0.05, 0.058, 0.01, MAT.burnt);
      this.box(-0.12, y + 0.012, -0.3, 0.1, 0.018, 0.1, MAT.clothCream, 0.4);
    } else {
      // swept off: the dish upturned and the instruments across the floor
      this.ring(0.45, 0.012, 0.2, 0.08, 0.012, MAT.enamel, 0, 0, 0, 0, 14, 4);
      for (let k = 0; k < 6; k++) this.box(0.3 + this.rand() * 0.6, 0.006, -0.3 + this.rand() * 0.8, 0.012, 0.008, 0.14, C, this.rand() * 3);
      this.box(0.55, 0.01, -0.2, 0.06, 0.004, 0.24, C, 1.2);
    }
    this.solid(-w - 0.03, 0, -l - 0.03, w + 0.03, 0.95, l + 0.1);
  },

  // ---------------------------------------------------------------- the surgical lamp
  // hung from a ceiling at height h: arms out to n heads (1 or 2); returns each head's glass (middle, facing
  // down, its radius) in the world, for Ward.submit to light
  surgicalLamp(L, S, x, z, h, n, yaw, hy) {
    this.begin(L, S, x, z, yaw || 0);
    const E = MAT.enamel, C = MAT.chrome, heads = [];
    hy = hy || h - 1.55;
    // (the drop column comes down to just over the heads' yokes, however high the ceiling is)
    const cy = Math.max(hy + 1.05, h - 0.6);
    this.disc(0, h - 0.02, 0, 0.22, 0.04, E, 0, 0, 0, 20);
    this.rod(0, h - 0.04, 0, 0, cy, 0, 0.045, C, 12);
    this.disc(0, cy, 0, 0.07, 0.1, E, 0, 0, 0, 14);
    const arms = n === 2 ? [[0.95, 0.4, -0.25], [-0.85, -0.3, 0.3]] : [[0.75, 0.2, 0]];
    for (const [ax, az, tilt] of arms) {
      const ex = ax * 0.55, ez = az * 0.55, ey = cy - 0.08;
      // the arm out to its elbow, a knuckle, and the drop to the head's yoke
      this.rod(0, cy - 0.02, 0, ex, ey, ez, 0.03, E, 10); this.ball(ex, ey, ez, 0.045, C);
      const hx = ax, hz = az;
      this.rod(ex, ey, ez, hx, hy + 0.5, hz, 0.026, E, 10); this.ball(hx, hy + 0.5, hz, 0.04, C);
      // the yoke (a half ring over the head) and the head: a broad shallow dome, its chrome rim, the glass, the
      // sterile handle in the middle
      this.push(hx, hy, hz, 0, tilt, 0);
      this.ring(0, 0.06, 0, 0.44, 0.018, C, 0, Math.PI / 2, 0, Math.PI, 16, 5);
      this.rod(0, 0.18, 0, 0, 0.5, 0, 0.022, C);
      this.ball(0, 0.04, 0, 0.42, E, 1, 0.38, 1, 0, 0, 0, 20, 9);
      this.ring(0, 0, 0, 0.41, 0.025, C, 0, 0, 0, 0, 26, 5);
      this.disc(0, -0.004, 0, 0.38, 0.012, MAT.screen, 0, 0, 0, 24);
      this.rod(0, -0.01, 0, 0, -0.14, 0, 0.022, MAT.enamel, 10); this.ball(0, -0.15, 0, 0.03, C);
      for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; this.ring(Math.cos(a) * 0.22, -0.006, Math.sin(a) * 0.22, 0.07, 0.006, C, 0, 0, 0, 0, 12, 3); }
      heads.push({ pos: this.world(0, -0.012, 0), down: V3.normalize(V3.create(), V3.sub(V3.create(), this.world(0, -1, 0), this.world(0, 0, 0))), r: 0.37, tilt, yaw: yaw || 0 });
      this.pop();
    }
    return heads;
  },

  // ---------------------------------------------------------------- the autopsy table
  // a steel slab with a raised lip on a pedestal, a drain at its foot, a hose off a tap, the hanging scale
  autopsyTable(L, S, x, z, yaw) {
    this.begin(L, S, x, z, yaw);
    const C = MAT.chrome;
    this.disc(0, 0.05, 0.1, 0.3, 0.1, MAT.steel, 0, 0, 0, 18);
    this.rod(0, 0.1, 0.1, 0, 0.82, 0.1, 0.12, MAT.porcelain, 16);
    this.box(0, 0.86, 0, 0.7, 0.05, 2.1, C);
    for (const s of [-1, 1]) this.box(s * 0.34, 0.91, 0, 0.03, 0.06, 2.1, C);
    for (const e of [-1, 1]) this.box(0, 0.91, e * 1.04, 0.7, 0.06, 0.03, C);
    this.box(0, 0.887, 0, 0.62, 0.004, 1.96, MAT.steel);
    for (let k = 0; k < 9; k++) this.box(0, 0.89, -0.85 + k * 0.2, 0.5, 0.003, 0.012, MAT.rubber);
    this.disc(0, 0.89, 0.95, 0.04, 0.006, MAT.rubber);
    this.rod(0, 0.86, 0.95, 0.05, 0.3, 0.95, 0.025, MAT.steel);
    // the head block, and the tap and hose at the head end
    this.box(0, 0.94, -0.85, 0.16, 0.06, 0.12, MAT.rubber);
    this.rod(0.28, 0.9, -1.06, 0.28, 1.15, -1.06, 0.015, C); this.rod(0.28, 1.15, -1.06, 0.28, 1.15, -0.95, 0.012, C);
    this.poly([[0.28, 1.14, -0.95], [0.2, 0.98, -0.85], [0.1, 0.93, -0.6], [-0.05, 0.92, -0.4], [-0.12, 0.93, -0.2]], 0.012, MAT.rubberRed, 6);
    // the scale hanging over it on a chain: a round dial and a steel pan
    this.rod(0.55, 3.2, 0.35, 0.55, 1.95, 0.35, 0.004, C, 4);
    this.disc(0.55, 1.85, 0.35, 0.12, 0.05, MAT.enamel, 0, Math.PI / 2, 0, 18); this.disc(0.55, 1.85, 0.32, 0.1, 0.012, MAT.plastic, 0, Math.PI / 2, 0, 18);
    this.box(0.55, 1.87, 0.31, 0.004, 0.08, 0.004, MAT.rubber, 0, 0, 0.7);
    for (const a of [0, 2.1, 4.2]) this.rod(0.55, 1.73, 0.35, 0.55 + Math.cos(a) * 0.15, 1.45, 0.35 + Math.sin(a) * 0.15, 0.002, C, 4);
    this.disc(0.55, 1.44, 0.35, 0.17, 0.02, C, 0, 0, 0, 18); this.ring(0.55, 1.455, 0.35, 0.17, 0.012, C, 0, 0, 0, 0, 18, 4);
    this.solid(-0.36, 0, -1.06, 0.36, 0.95, 1.06);
  },

  // ---------------------------------------------------------------- the wheelchair
  wheelchair(L, S, x, z, yaw, o) {
    o = o || {}; this.begin(L, S, x, z, yaw, o.y, o.pitch, o.roll);
    const C = MAT.chrome, V = MAT.vinyl, R = 0.3;
    // (it faces -z: the big wheels at the back, the castors at the front)
    for (const s of [-1, 1]) {
      this.bigWheel(s * 0.31, 0.12, R, s);
      this.castor(s * 0.22, -0.32, 0.2, 0.065, 0.025, this.rand() * 0.6 - 0.3, false);
      // the side frame: front post, seat rail, back post up to the bent push handle, the lower rail to the axle
      this.poly([[s * 0.22, 0.2, -0.32], [s * 0.22, 0.5, -0.3], [s * 0.22, 0.5, 0.16], [s * 0.22, 0.96, 0.22], [s * 0.22, 0.99, 0.34]], 0.013, C);
      this.rod(s * 0.22, 0.25, -0.3, s * 0.22, 0.27, 0.12, 0.011, C);
      this.rod(s * 0.22, 0.3, 0.12, s * 0.31, R, 0.12, 0.012, C);
      this.rod(s * 0.22, 0.99, 0.34, s * 0.22, 0.99, 0.44, 0.019, MAT.rubber, 8, true);
      // the padded arm on its loop
      this.poly([[s * 0.24, 0.5, -0.2], [s * 0.24, 0.7, -0.17], [s * 0.24, 0.7, 0.14], [s * 0.24, 0.5, 0.15]], 0.01, C);
      this.pad(s * 0.24, 0.72, -0.02, 0.06, 0.035, 0.34, V);
      // the footplate on its hanger, folded up on one side
      this.rod(s * 0.2, 0.32, -0.32, s * 0.18, 0.12, -0.45, 0.01, C);
      if (s < 0) this.box(s * 0.12, 0.11, -0.47, 0.14, 0.01, 0.12, MAT.steel, 0, 0.1);
      else this.box(s * 0.13, 0.17, -0.46, 0.12, 0.12, 0.01, MAT.steel, 0, 0.15);
    }
    // the cross brace, the sagging seat sling and the back
    this.rod(-0.22, 0.25, 0.0, 0.22, 0.48, -0.1, 0.008, C); this.rod(-0.22, 0.48, -0.1, 0.22, 0.25, 0.0, 0.008, C);
    this.box(0, 0.49, -0.07, 0.44, 0.018, 0.42, V, 0, 0.0); this.box(0, 0.47, -0.07, 0.4, 0.02, 0.3, V);
    this.box(0, 0.74, 0.2, 0.44, 0.42, 0.014, V, 0, -0.14);
    this.solid(-0.35, 0, -0.5, 0.35, 0.95, 0.45);
  },

  // ---------------------------------------------------------------- the bedside locker
  locker(L, S, x, z, yaw, o) {
    o = o || {}; this.begin(L, S, x, z, yaw);
    const E = MAT.enamel, C = MAT.chrome;
    for (const [cx, cz] of [[-0.18, -0.17], [0.18, -0.17], [-0.18, 0.17], [0.18, 0.17]]) this.rod(cx, 0, cz, cx, 0.08, cz, 0.014, C);
    this.box(0, 0.44, 0, 0.42, 0.72, 0.4, E);
    this.box(0, 0.81, 0, 0.44, 0.02, 0.42, E);
    // the drawer (pulled out a little on some) and the door, their pulls and a keyhole
    const dz = o.open ? -0.12 : 0;
    this.box(0, 0.7, -0.2 + dz, 0.38, 0.14, 0.012, E); this.rod(-0.06, 0.7, -0.215 + dz, 0.06, 0.7, -0.215 + dz, 0.008, C);
    if (o.open) { this.box(0, 0.66, -0.08, 0.36, 0.08, 0.24, E); this.box(0.05, 0.64, -0.08, 0.1, 0.03, 0.12, MAT.clothCream, 0.3); }
    this.box(0, 0.36, -0.202, 0.38, 0.46, 0.012, E); this.rod(0.14, 0.42, -0.215, 0.14, 0.52, -0.215, 0.008, C);
    this.disc(0.14, 0.38, -0.21, 0.008, 0.008, MAT.steel, 0, Math.PI / 2, 0, 6);
    // the rail round its top, and a jug, a glass and a pill bottle
    this.poly([[-0.2, 0.82, 0.19], [-0.2, 0.86, 0.19], [-0.2, 0.86, -0.19], [0.2, 0.86, -0.19], [0.2, 0.86, 0.19], [0.2, 0.82, 0.19]], 0.006, C);
    if (!o.empty) {
      this.disc(-0.08, 0.92, 0.05, 0.06, 0.2, E, 0, 0, 0, 12); this.ring(-0.08, 1.02, 0.05, 0.058, 0.008, E, 0, 0, 0, 0, 12, 3);
      this.ring(-0.15, 0.93, 0.05, 0.04, 0.006, E, 0, 0, Math.PI / 2, Math.PI, 10, 3);
      this.disc(0.1, 0.87, 0.06, 0.03, 0.09, MAT.screen, 0, 0, 0, 10);
      this.disc(0.1, 0.85, -0.08, 0.02, 0.06, MAT.plastic, 0, 0, 0, 8); this.disc(0.1, 0.885, -0.08, 0.021, 0.012, MAT.rubberRed, 0, 0, 0, 8);
    }
    this.solid(-0.22, 0, -0.21, 0.22, 0.83, 0.21);
  },

  // ---------------------------------------------------------------- the curtains
  // a rail at height y from (x0, z0) to (x1, z1) on drop rods up to the ceiling ch; the curtain hangs from it,
  // drawn back to bunch at the ends listed in o.bunch ([from, to] fractions of the rail that hang open), torn
  // where o.torn says (fractions), in o.mat
  curtain(L, S, x0, z0, x1, z1, y, ch, o) {
    o = o || {}; const len = Math.hypot(x1 - x0, z1 - z0);
    this.begin(L, S, x0, z0, Math.atan2(-(x1 - x0), -(z1 - z0)));
    const C = MAT.chrome, M = o.mat || MAT.clothTeal;
    // (the rail runs along local -z from the start)
    this.rod(0, y, 0, 0, y, -len, 0.014, C, 8, true);
    for (let d = 0.3; d < len; d += 1.4) this.rod(0, y, -d, 0, ch, -d, 0.008, C, 6);
    const open = (f) => (o.bunch || []).some(b => f >= b[0] && f <= b[1]);
    const torn = (f) => (o.torn || []).some(b => f >= b[0] && f <= b[1]);
    let d = 0.04, k = 0;
    while (d < len - 0.04) {
      const f = d / len, bunched = open(f);
      if (bunched) {
        // drawn back: tight pleats in a narrow bundle, its hooks close together
        const w = 0.05, a = 1.2 * (k % 2 ? 1 : -1);
        this.box(0, (y + 0.3) / 2 + 0.05, -d, 0.012, y - 0.4, w, M, a);
        d += w * Math.cos(1.2) + 0.004;
      } else {
        const w = 0.16, a = 0.55 * (k % 2 ? 1 : -1), bot = torn(f) ? 0.7 + this.rand() * 0.6 : 0.3 + this.rand() * 0.05;
        this.box(0, (y - 0.03 + bot) / 2, -d - w * Math.cos(0.55) / 2, 0.012, y - 0.03 - bot, w, M, a);
        this.ring(0, y - 0.01, -d, 0.018, 0.003, C, Math.PI / 2, 0, Math.PI / 2, 0, 8, 3);
        d += w * Math.cos(0.55);
      }
      k++;
    }
  },

  // ---------------------------------------------------------------- the crash cart
  crashCart(L, S, x, z, yaw) {
    this.begin(L, S, x, z, yaw);
    const E = MAT.enamel, C = MAT.chrome, K = MAT.rubber;
    for (const [cx, cz] of [[-0.26, -0.2], [0.26, -0.2], [-0.26, 0.2], [0.26, 0.2]]) this.castor(cx, cz, 0.12, 0.04, 0.025, this.rand() * 6, cz < 0);
    this.box(0, 0.55, 0, 0.62, 0.86, 0.46, E);
    for (let k = 0; k < 4; k++) { const y = 0.3 + k * 0.2; this.box(0, y, -0.232, 0.56, 0.17, 0.008, E); this.rod(-0.12, y + 0.03, -0.245, 0.12, y + 0.03, -0.245, 0.008, C); }
    this.box(0, 0.99, 0, 0.66, 0.02, 0.5, MAT.steel);
    this.poly([[-0.32, 0.99, 0.24], [-0.32, 1.06, 0.24], [0.32, 1.06, 0.24], [0.32, 0.99, 0.24]], 0.01, C);
    // the defibrillator: a black case, a little screen, dials, two paddles hung on its side
    this.box(-0.08, 1.12, 0.02, 0.36, 0.22, 0.3, K);
    this.box(-0.12, 1.16, -0.132, 0.14, 0.09, 0.006, MAT.screen);
    for (const [dx, dy] of [[0.04, 1.18], [0.04, 1.09], [-0.12, 1.06]]) this.disc(dx, dy, -0.135, 0.022, 0.02, MAT.plastic, 0, Math.PI / 2, 0, 10);
    for (const s of [-1, 1]) {
      this.box(0.15, 1.12 + s * 0.06, 0.02, 0.07, 0.05, 0.12, MAT.plastic);
      this.box(0.18, 1.12 + s * 0.06, 0.02, 0.02, 0.04, 0.04, K);
    }
    this.poly([[0.16, 1.06, 0.06], [0.25, 0.9, 0.1], [0.2, 0.75, 0.05], [0.12, 1.03, 0.0]], 0.006, K, 5);
    // the oxygen bottle strapped to its side
    this.disc(0.36, 0.62, 0.0, 0.06, 0.7, K, 0, 0, 0, 12); this.ball(0.36, 0.97, 0, 0.06, MAT.plastic, 1, 0.6, 1);
    this.disc(0.36, 1.04, 0, 0.018, 0.08, MAT.copper, 0, 0, 0, 8); this.ring(0.36, 1.06, 0, 0.03, 0.006, MAT.copper, 0, 0, 0, 0, 10, 3);
    for (const y of [0.45, 0.8]) this.box(0.33, y, 0, 0.02, 0.03, 0.14, MAT.steel);
    this.solid(-0.33, 0, -0.26, 0.43, 1.25, 0.26);
  },

  // ---------------------------------------------------------------- the anaesthetic machine
  gasMachine(L, S, x, z, yaw) {
    this.begin(L, S, x, z, yaw);
    const E = MAT.enamel, C = MAT.chrome, K = MAT.rubber;
    for (const [cx, cz] of [[-0.25, -0.22], [0.25, -0.22], [-0.25, 0.22], [0.25, 0.22]]) this.castor(cx, cz, 0.12, 0.045, 0.025, this.rand() * 6, false);
    this.box(0, 0.17, 0, 0.62, 0.1, 0.52, E);
    for (const s of [-1, 1]) this.rod(s * 0.27, 0.2, 0.2, s * 0.27, 1.55, 0.2, 0.02, C);
    this.rod(-0.27, 1.55, 0.2, 0.27, 1.55, 0.2, 0.02, C);
    // the gas cylinders standing at the back, their brass valves and handwheels
    for (const [cx, mat] of [[-0.18, K], [0, MAT.rubberBlue], [0.18, K]]) {
      this.disc(cx, 0.68, 0.17, 0.075, 0.9, mat, 0, 0, 0, 14); this.ball(cx, 1.13, 0.17, 0.075, mat === K ? MAT.plastic : mat, 1, 0.55, 1);
      this.disc(cx, 1.2, 0.17, 0.02, 0.07, MAT.copper, 0, 0, 0, 8); this.ring(cx, 1.24, 0.17, 0.035, 0.007, MAT.copper, 0, 0, 0, 0, 12, 3);
      this.rod(cx, 1.2, 0.17, cx, 1.28, 0.02, 0.008, MAT.copper);
    }
    // the table top and the flowmeter bank: glass tubes with bobbins in a steel panel, knobs under them
    this.box(0, 0.88, -0.05, 0.6, 0.03, 0.42, MAT.steel);
    this.box(0, 1.3, -0.02, 0.44, 0.46, 0.04, MAT.steel);
    for (let k = 0; k < 4; k++) {
      const xx = -0.15 + k * 0.1;
      this.rod(xx, 1.12, -0.045, xx, 1.46, -0.045, 0.014, MAT.screen, 8, true);
      this.ball(xx, 1.18 + ((k * 37) % 5) * 0.05, -0.045, 0.01, MAT.copper);
      this.disc(xx, 1.08, -0.05, 0.018, 0.02, MAT.plastic, 0, Math.PI / 2, 0, 10);
    }
    // two gauges, a vaporiser jar, the breathing bag and its corrugated hose out to the mask
    for (const s of [-1, 1]) { this.disc(s * 0.22, 1.62, -0.01, 0.06, 0.03, MAT.plastic, 0, Math.PI / 2, 0, 16); this.ring(s * 0.22, 1.62, -0.03, 0.06, 0.01, C, 0, Math.PI / 2, 0, 0, 16, 4); this.box(s * 0.22, 1.63, -0.03, 0.004, 0.05, 0.004, K, 0, 0, s * 0.6); }
    this.disc(0.22, 0.98, -0.12, 0.05, 0.16, MAT.screen, 0, 0, 0, 12); this.disc(0.22, 1.07, -0.12, 0.052, 0.03, MAT.copper, 0, 0, 0, 12);
    this.ball(-0.32, 0.72, -0.18, 0.11, K, 0.8, 1.3, 0.8);
    this.disc(-0.32, 0.88, -0.18, 0.025, 0.05, K, 0, 0, 0, 8);
    const hose = [[-0.32, 0.9, -0.18], [-0.34, 1.0, -0.3], [-0.3, 0.95, -0.45], [-0.18, 0.82, -0.55], [-0.05, 0.85, -0.6]];
    this.poly(hose, 0.022, K, 8);
    for (let i = 0; i + 1 < hose.length; i++) for (let k = 1; k < 4; k++) {
      const p = hose[i], q = hose[i + 1], u = k / 4, cx = p[0] + (q[0] - p[0]) * u, cy = p[1] + (q[1] - p[1]) * u, cz = p[2] + (q[2] - p[2]) * u;
      this.ring(cx, cy, cz, 0.024, 0.006, K, Math.atan2(q[0] - p[0], q[2] - p[2]), Math.PI / 2, 0, 0, 10, 3);
    }
    this.ball(0.0, 0.86, -0.63, 0.07, K, 1, 0.8, 0.7); this.ring(0.0, 0.86, -0.67, 0.05, 0.008, MAT.plastic, 0, Math.PI / 2, 0, 0, 12, 3);
    this.solid(-0.36, 0, -0.3, 0.36, 1.6, 0.3);
  },

  // ---------------------------------------------------------------- the scrub trough
  // against a wall (its back to +z), len long, n taps
  scrubTrough(L, S, x, z, yaw, len, n) {
    this.begin(L, S, x, z, yaw);
    const P = MAT.porcelain, C = MAT.chrome, hl = len / 2;
    this.box(0, 0.68, 0, len, 0.04, 0.55, P);
    this.box(0, 0.8, -0.27, len, 0.28, 0.04, P);
    for (const s of [-1, 1]) this.box(s * (hl - 0.02), 0.8, 0, 0.04, 0.28, 0.55, P);
    this.box(0, 0.94, -0.28, len + 0.02, 0.03, 0.08, P);
    this.box(0, 0.71, 0, len - 0.08, 0.02, 0.47, MAT.steel);
    for (let k = 0; k < Math.round(len / 0.7); k++) this.box(-hl + 0.35 + k * 0.7, 0.722, 0.0, 0.12, 0.004, 0.12, MAT.grating);
    for (const s of [-1, 1]) for (const zz of [-0.22, 0.2]) this.rod(s * (hl - 0.1), 0, zz, s * (hl - 0.1), 0.66, zz, 0.02, C);
    // the taps: a gooseneck spout off the splashback and a long elbow lever
    for (let k = 0; k < n; k++) {
      const xx = -hl + (k + 0.5) * len / n;
      this.rod(xx, 1.12, 0.27, xx, 1.12, 0.2, 0.02, C);
      this.ring(xx, 1.22, 0.1, 0.1, 0.012, C, Math.PI / 2, 0, Math.PI / 2, Math.PI, 12, 4);
      this.rod(xx, 1.22, 0.0, xx, 1.17, 0.0, 0.01, C);
      this.rod(xx + 0.08, 1.0, 0.27, xx + 0.08, 1.0, 0.18, 0.012, C);
      this.rod(xx + 0.08, 1.0, 0.18, xx + 0.32, 1.03, 0.14, 0.008, C);
      this.box(xx - 0.2, 1.35, 0.25, 0.09, 0.16, 0.06, MAT.enamel); this.rod(xx - 0.2, 1.27, 0.23, xx - 0.2, 1.25, 0.21, 0.006, C);
    }
    this.solid(-hl, 0, -0.3, hl, 0.96, 0.3);
  },

  // ---------------------------------------------------------------- the glass cabinet (its glass gone)
  glassCabinet(L, S, x, z, yaw) {
    this.begin(L, S, x, z, yaw);
    const E = MAT.enamel, C = MAT.chrome, w = 0.45, d = 0.2;
    this.box(0, 0.06, 0, 2 * w, 0.12, 2 * d, E);
    this.box(0, 1.92, 0, 2 * w + 0.04, 0.05, 2 * d + 0.04, E);
    this.box(0, 1.0, d - 0.01, 2 * w, 1.8, 0.02, E);
    for (const s of [-1, 1]) this.box(s * (w - 0.01), 1.0, 0, 0.02, 1.8, 2 * d, E);
    for (const y of [0.55, 0.95, 1.35, 1.72]) this.box(0, y, 0, 2 * w - 0.04, 0.012, 2 * d - 0.02, MAT.steel);
    // the two door frames, one hanging open, a few glass teeth left in them
    for (const s of [-1, 1]) {
      const a = s < 0 ? 0 : -1.1, hx = s * w;
      this.push(hx, 0, -d, a * s);
      const wx = -s * w / 2;
      for (const y of [0.15, 1.88]) this.box(wx, y, 0, w, 0.03, 0.02, E);
      for (const xx of [0, -s * w]) this.box(xx, 1.0, 0, 0.03, 1.76, 0.02, E);
      this.box(wx + s * 0.08, 1.75, 0.0, 0.12, 0.2, 0.004, MAT.screen, 0, 0, 0.4);
      this.disc(-s * (w - 0.04), 1.0, -0.02, 0.012, 0.03, C, 0, Math.PI / 2, 0, 8);
      this.pop();
    }
    // bottles and jars on the shelves
    for (const y of [0.55, 0.95, 1.35]) for (let k = 0; k < 6; k++) {
      if (this.rand() < 0.3) continue;
      const xx = -w + 0.1 + k * 0.14 + this.rand() * 0.03, h = 0.08 + this.rand() * 0.12, r = 0.025 + this.rand() * 0.02;
      const m = [MAT.screen, MAT.plastic, MAT.gel, MAT.screen, MAT.copper][Math.floor(this.rand() * 5)];
      if (this.rand() < 0.12) this.disc(xx, y + 0.012 + r, -0.02, r, h, m, 0, 0, Math.PI / 2, 10);
      else { this.disc(xx, y + 0.006 + h / 2, 0, r, h, m, 0, 0, 0, 10); this.disc(xx, y + 0.012 + h, 0, r * 0.55, 0.03, MAT.rubber, 0, 0, 0, 8); }
    }
    // broken glass on the floor in front of it
    for (let k = 0; k < 7; k++) this.box(-0.3 + this.rand() * 0.6, 0.003, -0.35 - this.rand() * 0.35, 0.03 + this.rand() * 0.06, 0.004, 0.02 + this.rand() * 0.05, MAT.screen, this.rand() * 3);
    this.solid(-w, 0, -d, w, 1.95, d);
  },

  // ---------------------------------------------------------------- the autoclave
  autoclave(L, S, x, z, yaw) {
    this.begin(L, S, x, z, yaw);
    const C = MAT.chrome, K = MAT.rubber;
    for (const s of [-1, 1]) for (const zz of [-0.45, 0.45]) this.rod(s * 0.3, 0, zz, s * 0.3, 0.5, zz, 0.025, MAT.steel);
    this.box(0, 0.52, 0, 0.7, 0.05, 1.1, MAT.steel);
    // the drum lying along z, its bands, the door on the front with its locking wheel and handles
    this.rod(0, 0.95, -0.5, 0, 0.95, 0.55, 0.4, C, 22, true);
    for (const zz of [-0.3, 0.1, 0.45]) this.ring(0, 0.95, zz, 0.4, 0.018, MAT.steel, 0, Math.PI / 2, 0, 0, 24, 4);
    this.disc(0, 0.95, -0.54, 0.42, 0.07, MAT.steel, 0, Math.PI / 2, 0, 24);
    this.ring(0, 0.95, -0.58, 0.36, 0.02, C, 0, Math.PI / 2, 0, 0, 24, 4);
    this.ring(0, 0.95, -0.64, 0.16, 0.015, MAT.rubberRed, 0, Math.PI / 2, 0, 0, 18, 4);
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.4; this.rod(0, 0.95, -0.62, Math.cos(a) * 0.16, 0.95 + Math.sin(a) * 0.16, -0.64, 0.01, MAT.rubberRed); }
    this.disc(0, 0.95, -0.61, 0.04, 0.06, MAT.steel, 0, Math.PI / 2, 0, 10);
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; this.disc(Math.cos(a) * 0.39, 0.95 + Math.sin(a) * 0.39, -0.58, 0.022, 0.04, MAT.steel, 0, Math.PI / 2, 0, 6); }
    // the gauges and the steam pipe up into the ceiling
    this.disc(0.22, 1.42, 0.0, 0.07, 0.03, MAT.plastic, 0, 0, 0, 16); this.ring(0.22, 1.44, 0.0, 0.07, 0.01, C, 0, 0, 0, 0, 16, 4); this.rod(0.22, 1.32, 0, 0.22, 1.4, 0, 0.012, C);
    this.poly([[-0.1, 1.33, 0.3], [-0.1, 1.6, 0.3], [-0.1, 1.6, 0.7], [-0.1, 3.5, 0.7]], 0.03, MAT.copper, 10);
    this.ring(-0.1, 1.6, 0.48, 0.045, 0.012, MAT.copper, 0, Math.PI / 2, 0, 0, 10, 3);
    this.solid(-0.45, 0, -0.68, 0.45, 1.4, 0.6);
  },

  // ---------------------------------------------------------------- the folding screen
  foldScreen(L, S, x, z, yaw, mat) {
    this.begin(L, S, x, z, yaw);
    const C = MAT.chrome, w = 0.55, a = [0.5, 0, -0.5];
    let px = -w * 1.4, pz = 0;
    for (let k = 0; k < 3; k++) {
      const ca = Math.cos(a[k]), sa = Math.sin(a[k]), qx = px + ca * w, qz = pz + sa * w;
      for (const [ex, ez] of [[px, pz], [qx, qz]]) { this.rod(ex, 0.02, ez, ex, 1.75, ez, 0.012, C); this.ball(ex, 1.76, ez, 0.018, C); this.disc(ex, 0.01, ez, 0.025, 0.02, MAT.rubber); }
      this.rod(px, 1.72, pz, qx, 1.72, qz, 0.009, C); this.rod(px, 0.25, pz, qx, 0.25, qz, 0.009, C);
      this.box((px + qx) / 2, 0.98, (pz + qz) / 2, w - 0.03, 1.4, 0.008, mat || MAT.clothCream, -a[k]);
      px = qx; pz = qz;
    }
    this.solid(-w * 1.4, 0, -0.3, px, 1.76, 0.3);
  },

  // ---------------------------------------------------------------- gas cylinders chained in a rack
  cylinders(L, S, x, z, yaw, n) {
    this.begin(L, S, x, z, yaw);
    const C = MAT.chrome;
    for (let k = 0; k < n; k++) {
      const xx = (k - (n - 1) / 2) * 0.2, m = k % 3 === 1 ? MAT.rubberBlue : MAT.rubber;
      this.disc(xx, 0.62, 0, 0.085, 1.24, m, 0, 0, 0, 14); this.ball(xx, 1.24, 0, 0.085, k % 3 === 1 ? m : MAT.plastic, 1, 0.6, 1);
      this.disc(xx, 1.32, 0, 0.022, 0.08, MAT.copper, 0, 0, 0, 8); this.ring(xx, 1.36, 0, 0.035, 0.007, MAT.copper, 0, 0, 0, 0, 10, 3);
    }
    const hw = n * 0.1 + 0.05;
    for (const y of [0.5, 1.0]) { this.box(0, y, 0.1, 2 * hw, 0.04, 0.02, MAT.steel); this.poly([[-hw, y, 0.1], [-hw + 0.05, y, -0.1], [hw - 0.05, y, -0.1], [hw, y, 0.1]], 0.006, C, 4); }
    this.solid(-hw, 0, -0.12, hw, 1.4, 0.12);
  },

  // ---------------------------------------------------------------- the night sister's office
  // a desk in cream enamel with a worn wooden top, a drawer pedestal, a blotter, an in-tray, a desk lamp, a
  // telephone and a spike of old notes
  desk(L, S, x, z, yaw) {
    this.begin(L, S, x, z, yaw);
    const E = MAT.enamel, C = MAT.chrome;
    this.box(0, 0.76, 0, 1.5, 0.04, 0.75, MAT.wood);
    this.box(0.45, 0.38, 0, 0.5, 0.72, 0.7, E);
    for (let k = 0; k < 3; k++) { const y = 0.6 - k * 0.22; this.box(0.45, y, -0.352, 0.46, 0.19, 0.008, E); this.rod(0.38, y + 0.05, -0.362, 0.52, y + 0.05, -0.362, 0.007, C); }
    for (const zz of [-0.32, 0.32]) this.rod(-0.68, 0, zz, -0.68, 0.74, zz, 0.02, E);
    this.box(-0.68, 0.06, 0, 0.03, 0.03, 0.64, E);
    this.box(0, 0.4, 0.34, 0.85, 0.5, 0.012, E);
    this.box(-0.1, 0.783, -0.05, 0.55, 0.006, 0.4, MAT.clothGreen);
    this.box(0.5, 0.8, 0.1, 0.32, 0.05, 0.25, MAT.steel); this.box(0.5, 0.815, 0.1, 0.28, 0.02, 0.21, MAT.clothCream, 0.05);
    // the lamp: a weighted foot, a bent arm and a shade
    this.disc(-0.55, 0.795, 0.2, 0.08, 0.03, E); this.rod(-0.55, 0.81, 0.2, -0.5, 1.12, 0.12, 0.01, C); this.rod(-0.5, 1.12, 0.12, -0.38, 1.1, -0.02, 0.01, C);
    this.ball(-0.36, 1.07, -0.04, 0.09, MAT.clothGreen, 1, 0.75, 1);
    // the telephone: a black body, its dial and the handset on its cradle
    this.box(0.15, 0.82, 0.18, 0.2, 0.08, 0.22, MAT.rubber, 0.2); this.disc(0.14, 0.865, 0.14, 0.055, 0.012, MAT.plastic, 0.2);
    this.pad(0.16, 0.89, 0.22, 0.05, 0.04, 0.22, MAT.rubber, 1.77);
    this.disc(-0.25, 0.8, 0.22, 0.04, 0.012, MAT.steel); this.rod(-0.25, 0.8, 0.22, -0.25, 0.95, 0.22, 0.003, C);
    for (let k = 0; k < 5; k++) this.box(-0.25, 0.82 + k * 0.022, 0.22, 0.09, 0.002, 0.12, MAT.clothCream, k * 0.5);
    this.solid(-0.75, 0, -0.38, 0.75, 0.8, 0.38);
  },
  // a bentwood chair: a round seat, splayed legs with a ring between them, a hooped back
  chair(L, S, x, z, yaw, o) {
    o = o || {}; this.begin(L, S, x, z, yaw, o.y, o.pitch, o.roll);
    const W = MAT.wood;
    this.disc(0, 0.45, 0, 0.21, 0.035, W, 0, 0, 0, 16);
    for (const [cx, cz] of [[-0.15, -0.15], [0.15, -0.15], [-0.15, 0.15], [0.15, 0.15]]) this.rod(cx * 0.8, 0.44, cz * 0.8, cx * 1.2, 0, cz * 1.2, 0.016, W);
    this.ring(0, 0.18, 0, 0.17, 0.008, W, 0, 0, 0, 0, 14, 4);
    this.poly([[-0.17, 0.45, 0.12], [-0.18, 0.75, 0.18], [-0.1, 0.9, 0.2], [0.1, 0.9, 0.2], [0.18, 0.75, 0.18], [0.17, 0.45, 0.12]], 0.014, W, 6);
    for (const xx of [-0.06, 0.06]) this.rod(xx, 0.46, 0.15, xx, 0.88, 0.2, 0.008, W);
    this.solid(-0.22, 0, -0.22, 0.22, 0.9, 0.22, SURFACE.WOOD);
  },
  // a four-drawer filing cabinet, one drawer pulled out and its folders in it
  filing(L, S, x, z, yaw) {
    this.begin(L, S, x, z, yaw);
    const E = MAT.enamel, C = MAT.chrome;
    this.box(0, 0.66, 0, 0.46, 1.32, 0.62, E);
    for (let k = 0; k < 4; k++) {
      const y = 1.15 - k * 0.31, out = k === 1 ? -0.3 : 0;
      this.box(0, y, -0.312 + out, 0.42, 0.28, 0.012, E); this.rod(-0.07, y + 0.06, -0.322 + out, 0.07, y + 0.06, -0.322 + out, 0.008, C);
      this.box(0, y + 0.1, -0.318 + out, 0.08, 0.035, 0.004, MAT.clothCream);
      if (out) { this.box(0, y - 0.02, -0.16, 0.38, 0.22, 0.3, E); for (let j = 0; j < 7; j++) this.box(0, y + 0.06, -0.28 + j * 0.035, 0.34, 0.2, 0.006, j % 3 ? MAT.clothCream : MAT.paint); }
    }
    this.solid(-0.23, 0, -0.31, 0.23, 1.32, 0.31);
  },
  // a bentwood coat stand, a long dark cape and a nurse's cap on its hooks
  coatStand(L, S, x, z) {
    this.begin(L, S, x, z, this.rand() * 6.28);
    const W = MAT.wood;
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; this.rod(0, 0.25, 0, Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3, 0.015, W); }
    this.rod(0, 0, 0, 0, 1.8, 0, 0.022, W, 10); this.ball(0, 1.82, 0, 0.035, W);
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.4; this.poly([[0, 1.62, 0], [Math.cos(a) * 0.15, 1.66, Math.sin(a) * 0.15], [Math.cos(a) * 0.2, 1.75, Math.sin(a) * 0.2]], 0.01, W, 6); }
    this.box(0.12, 1.15, 0.05, 0.36, 0.95, 0.06, MAT.clothWine, 0.4, 0.04, 0.03);
    this.ball(0.12, 1.6, 0.05, 0.1, MAT.clothWine, 1.2, 0.5, 0.5, 0.4);
    this.ball(-0.15, 1.72, -0.08, 0.07, MAT.clothCream, 1.2, 0.5, 0.9, -0.6);
    this.solid(-0.25, 0, -0.25, 0.25, 1.85, 0.25, SURFACE.WOOD);
  },
  // a steel kick bucket on its castor ring
  bucket(L, S, x, z) {
    this.begin(L, S, x, z, 0);
    this.ring(0, 0.05, 0, 0.18, 0.012, MAT.chrome, 0, 0, 0, 0, 16, 4);
    for (let k = 0; k < 3; k++) { const a = k * 2.1; this.castor(Math.cos(a) * 0.18, Math.sin(a) * 0.18, 0.05, 0.02, 0.014, a, false); }
    this.disc(0, 0.22, 0, 0.17, 0.3, MAT.chrome, 0, 0, 0, 16); this.ring(0, 0.37, 0, 0.17, 0.01, MAT.chrome, 0, 0, 0, 0, 16, 4);
    this.disc(0, 0.365, 0, 0.16, 0.006, MAT.burnt, 0, 0, 0, 14);
    this.solid(-0.2, 0, -0.2, 0.2, 0.38, 0.2);
  }
};
