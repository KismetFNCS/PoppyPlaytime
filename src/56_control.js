// =====================================================================================
// SYSTEM CONTROL (the chapter's opening, to the player's own four pictures): a new game opens in the factory's
// control hall, sealed off north of the Ward's corridor. It starts by itself, at once, on Harlan.
//   THE HALL: 34 m long, 18 m wide, 9 m high and nearly dark. Down both sides stand great stacks, pale blue-white
//     below and olive green above with yellow stencilled codes (C01 C02, B01 B02...). In the gaps between them the
//     server racks: black shelves of tiny lights, olive posts, a painted floor and a chain-link gate at the end with
//     a bright strip of light on each post. A yellow container, cameras with red eyes, small square lamps by the floor.
//   THE CONTROL WALL (the west end): a row of white cabinets. SECTOR CONTROL plates with their six lamps, columns
//     of SECTOR modules, keypads, twin doors. In the middle a lit bay with the beige computer: OVERRIDE REQUIRED.
//     On either side of it a window of broken glass with a lever behind it, pulled down.
//   THE SCENE: his face takes the screen. "Well now. This is a rather interesting turn of events." Mr. Morsel
//     shouts back, and from there on you are loose: walk about, use your hands, while the two of them have it out
//     (Collapse.talk runs the lines). Then "Forcing a system overload. Three... two... one": the hall goes red,
//     the blast, the roof comes down where you stand. Black - and you come round on a gurney in the Ward.
// =====================================================================================
const CONTROL = {
  room: [10, -268, 44, -249.5, 9],        // x0, z0, x1, z1, height
  zc: -258.75, D: 0.9, H: 2.75,           // the middle of the control wall, its cabinets' depth and height
  aisle: [-262, -255.5],                  // the stacks' fronts: north side, south side
  stacks: [[18.4, 22.6], [26.0, 30.2], [33.6, 37.8]], low: 3.9, top: 8.5,
  codes: [['F01', 'F02'], ['E01', 'E02'], ['D01', 'D02'], ['C01', 'C02'], ['B01', 'B02'], ['A01', 'A02']],
  spawn: [15.7, -258.45, Math.PI / 2],    // facing the control wall
  crt: [10.52, 1.36, -258.8],             // the middle of the computer's glass (set from the model once it is in)
  gaze: [10.5, 0.94, 0.64],               // where it stands (x, y) and its height
  morsel: [13.1, -257.55],
  // the row of cabinets, left to right as you face it: D doors, M sector modules, W a broken window, K the lit
  // bay with the computer, Q the bay beside it (its door is the one that hangs open)
  units: [['D', -8.72, -7.42], ['M', -7.42, -6.02], ['D', -6.02, -4.72], ['M', -4.72, -3.32], ['W', -3.32, -2.02], ['M', -2.02, -0.62], ['K', -0.62, 0.62],
    ['Q', 0.62, 1.92], ['W', 1.92, 3.22], ['M', 3.22, 4.62], ['D', 4.62, 5.92], ['M', 5.92, 7.32], ['D', 7.32, 8.72]]
};

// Source: [ASSUMED] the hall's own dim, a cold blue-grey (#070b10 haze, #121922 above, #0c1013 below) where the rest of the
// factory leans red
const CONTROL_ATMOS = { fogColor: '#070b10', ambientSky: '#121922', ambientGround: '#0c1013', ambientIntensity: LIGHTING.ambientIntensity };

const Control = {
  stage: 0, hack: 0, hackT: 0, red: 0, boomT: -1, op: -1, beat: 0, blown: false, sparkT: 0, falls: [], pend: [], small: [],
  crtCv: null, crtC: null, lo: null, loC: null, assets: null, paintAt: -1,
  tmp: V3.create(), tmp2: V3.create(), look: V3.create(), eye0: V3.create(), p: V3.create(), E: V3.create(1, 0, 0), Np: V3.create(0, 0, 1), Sp: V3.create(0, 0, -1), up: V3.create(0, 1, 0), ax: V3.create(1, 0, 0), az: V3.create(0, 0, 1),

  // ---------------------------------------------------------------- build (Ward.build calls this)
  build(L) {
    const S = 0, C = CONTROL, [x0, z0, x1, z1, h] = C.room, W = MAT.panelWhite, O = MAT.panelOlive, K = MAT.rubber, T = MAT.steel;
    L.room(S, x0, z0, x1, z1, h, MAT.slab, MAT.concrete, T, {}, SURFACE.CONCRETE);
    // every wall white to 4 m and green above it, in tall sheets with dark seams
    const wall = (a0, a1, box) => {
      box(a0, 0.12, a1, 4.0, 0.03, W); box(a0, 4.0, a1, h, 0.045, O); box(a0, 3.97, a1, 4.03, 0.06, K); box(a0, 2.02, a1, 2.045, 0.034, K); box(a0, 0, a1, 0.12, 0.05, K);
      for (let a = a0 + 2.1; a < a1 - 0.3; a += 2.1) { box(a - 0.02, 0.12, a + 0.02, 4.0, 0.034, K); box(a - 0.03, 4.0, a + 0.03, h, 0.06, T); }
    };
    wall(z0, z1, (a, y0, b, y1, t, m) => L.geom(S, x1 - t, y0, a, x1, y1, b, m));
    wall(z0, z1, (a, y0, b, y1, t, m) => L.geom(S, x0, y0, a, x0 + t, y1, b, m));
    wall(x0, x1, (a, y0, b, y1, t, m) => L.geom(S, a, y0, z0, b, y1, z0 + t, m));
    wall(x0, x1, (a, y0, b, y1, t, m) => L.geom(S, a, y0, z1 - t, b, y1, z1, m));
    this.buildStacks(L); this.buildWall(L); this.buildFloor(L);
    // ---- the lamps: four round ones hung high over the aisle, the small square ones by the floor, the strips on the gates
    const A = [0.66, 0.82, 1.0];
    this.pend = [15.2, 24.2, 32.0, 40.8].map((x, i) => L.light(S, x, 7.1, C.zc + (i % 2 ? 0.5 : -0.4), A, 4.4, 13, i === 2 ? 1 : 0, 'lamp', 0.55));
    for (const l of this.pend) { L.geom(S, l.pos[0] - 0.012, 7.35, l.pos[2] - 0.012, l.pos[0] + 0.012, h, l.pos[2] + 0.012, K); L.builders[S].cylinder(l.pos[0], l.pos[2], 7.12, 7.36, 0.3, 20, T, null, true); }
    this.smallAt = [];
    C.stacks.forEach(([a, b], i) => { for (const [z, n] of [[C.aisle[0], 1], [C.aisle[1], -1]]) this.smallAt.push([i % 2 ? a + 0.35 : b - 0.35, 0.42, z, n]); });
    this.small = [0, 1, 2, 3, 4, 5].map(i => { const q = this.smallAt[i]; return L.light(S, q[0], q[1], q[2] + q[3] * 0.35, [0.85, 0.94, 1.0], 1.7, 3.4, 0, 'none', 0.25); });
    this.bay = L.light(S, 10.72, 1.86, C.zc, [0.9, 0.97, 1.0], 0.8, 3.2, 0, 'none', 0.1);
    this.crtLight = L.light(S, 11.5, 1.35, C.zc, [0.35, 1.0, 0.3], 0.5, 3.0, 0, 'none', 0);
    this.winL = L.light(S, 10.74, 1.2, C.zc + 2.8, [1.0, 0.14, 0.06], 2.0, 3.4, 3, 'none', 0.2);
    this.winR = L.light(S, 10.78, 1.9, C.zc - 2.57, [0.6, 0.75, 1.0], 0.55, 1.8, 2, 'none', 0.1);
    this.gateL = [[24.3, C.aisle[1] + 4.0], [31.9, C.aisle[0] - 4.0]].map(([x, z]) => L.light(S, x, 1.9, z, [0.86, 0.95, 1.0], 2.4, 5.5, 0, 'none', 0.5));
    this.endL = L.light(S, x1 - 0.6, 5.7, C.zc, [0.75, 0.95, 0.85], 2.4, 7, 1, 'none', 0.4);
    this.fallL = L.light(S, 20, 3.4, C.zc, [1.5, 0.62, 0.26], 0, 12, 0, 'none', 0.35);      // (the fire's light on what comes down)
    this.lamps = [this.fallL, ...this.pend, ...this.small, this.bay, this.crtLight, this.winL, this.winR, ...this.gateL, this.endL];
    for (const l of this.lamps) { l.col0 = Float32Array.from(l.color); l.base0 = l.base; l.fl0 = l.flicker; l.rad0 = l.radius; }
  },
  // the stacks down both sides, and the server racks in the gaps between them
  buildStacks(L) {
    const S = 0, C = CONTROL, [x0, z0, x1, z1, h] = C.room, W = MAT.panelWhite, O = MAT.panelOlive, K = MAT.rubber, T = MAT.steel, B = L.builders[S];
    let seed = 11; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (const side of [0, 1]) {
      const zf = C.aisle[side], zb = side ? z1 : z0, n = side ? -1 : 1, za = Math.min(zf, zb), zq = Math.max(zf, zb), F = (d0, d1) => side ? [zf - d1, zf - d0] : [zf + d0, zf + d1];
      for (const [a, b] of C.stacks) {
        L.solid(S, a, 0, za, b, C.low, zq, W, SURFACE.METAL); L.solid(S, a + 0.05, C.low, za + 0.05, b - 0.05, C.top, zq - 0.05, O, SURFACE.METAL);
        const m = (a + b) / 2, [f0, f1] = F(0, 0.02), [k0, k1] = F(0, 0.03), [r0, r1] = F(-0.05, 0.012), [t0, t1] = F(0, 0.055);
        for (const x of [a + 0.02, m, b - 0.02]) L.geom(S, x - 0.028, 0.1, k0, x + 0.028, C.low, k1, T);        // the upright seams
        L.geom(S, a, 2.0, f0, b, 2.022, f1, K); L.geom(S, a, C.low - 0.05, k0, b, C.low + 0.02, k1, K);          // the level ones
        L.geom(S, a - 0.02, 0, k0, b + 0.02, 0.1, k1, K);
        for (const x of [a + 0.08, m, b - 0.08]) L.geom(S, x - 0.035, C.low, r0, x + 0.035, C.top, r1, T);        // ribs up the green
        L.geom(S, a - 0.06, C.top - 0.12, side ? t0 : za, b + 0.06, C.top, side ? zq : t1, T);
        for (const x of [a + 0.35, m + 0.35]) L.geom(S, x, 1.02, k0, x + 0.03, 1.3, side ? k1 - 0.05 + 0.02 : k1 + 0.03, K);
        for (const x of [a - 0.012, b + 0.012]) { L.geom(S, x - 0.012, 1.98, za, x + 0.012, 2.0, zq, K); for (let z = za + 1.5; z < zq - 0.4; z += 1.5) L.geom(S, x - 0.014, 0.1, z - 0.02, x + 0.014, C.low, z + 0.02, K); }
      }
      // the gaps: a rack against each stack, open shelves all the way up, olive posts, and a walkway between them
      for (const [ga, gb] of [[C.stacks[0][1], C.stacks[1][0]], [C.stacks[1][1], C.stacks[2][0]]]) for (const face of [1, -1]) {
        const xa = face > 0 ? ga + 0.03 : gb - 0.86, xb = xa + 0.83, zi = side ? zf + 0.18 : zf - 0.18, zo = zb, zA = Math.min(zi, zo), zB = Math.max(zi, zo);
        L.solid(S, xa, 0, zA, xb, C.top - 0.3, zB, K, SURFACE.METAL, undefined, true);
        L.geom(S, face > 0 ? xa : xb - 0.12, 0, zA, face > 0 ? xa + 0.12 : xb, C.top - 0.3, zB, K);
        for (let y = 0.14; y < C.top - 0.3; y += 0.3) {
          L.geom(S, xa + 0.02, y, zA + 0.02, xb - 0.02, y + 0.018, zB - 0.02, T);
          for (let z = zA + 0.07; z < zB - 0.4; z += 0.92) {                                             // the machines on the shelves
            if (R() < 0.16) continue;
            const d = 0.05 + R() * 0.16, t = 0.1 + R() * 0.12, l = 0.6 + R() * 0.24;
            L.geom(S, face > 0 ? xa + 0.1 : xa + d, y + 0.02, z, face > 0 ? xb - d : xb - 0.1, y + 0.02 + t, z + l, R() < 0.75 ? K : T);
          }
        }
        for (let z = zA; z < zB + 0.02; z += (zB - zA - 0.07) / 6) for (const x of [xa, xb - 0.07]) L.geom(S, x, 0, z, x + 0.07, C.top - 0.3, z + 0.07, O);
      }
      // the gate across each gap, 4 m in; behind it the dark, a pipe and the wall
      for (const [ga, gb] of [[C.stacks[0][1], C.stacks[1][0]], [C.stacks[1][1], C.stacks[2][0]]]) {
        const zg = side ? zf + 4.0 : zf - 4.0, a = ga + 0.86, b = gb - 0.86;
        L.solid(S, a, 0, zg - 0.04, b, 3.0, zg + 0.04, K, SURFACE.METAL, undefined, true);
        for (const x of [a, b - 0.08, (a + b) / 2 - 0.025]) L.geom(S, x, 0, zg - 0.035, x + (x === a || x === b - 0.08 ? 0.08 : 0.05), 3.0, zg + 0.035, T);
        for (const y of [0.08, 1.45, 2.95]) L.geom(S, a, y, zg - 0.025, b, y + 0.05, zg + 0.025, T);
        L.geom(S, (a + b) / 2 - 0.05, 1.2, zg - 0.06, (a + b) / 2 + 0.05, 1.42, zg + 0.06, MAT.chrome);
      }
    }
    // cables and pipes across the roof
    L.pipeX(S, x0, x1, h - 0.7, C.aisle[0] + 0.6, 0.16, MAT.rustIron); L.pipeX(S, x0, x1, h - 0.9, C.aisle[1] - 0.5, 0.1, T); L.pipeX(S, x0, x1, h - 0.75, C.aisle[1] - 0.8, 0.07, MAT.copper);
    L.geom(S, x0, h - 1.3, C.zc - 1.6, x1, h - 0.8, C.zc - 0.8, T);
    // two cameras on brackets at the stacks' corners, looking down the aisle
    this.cams = [[C.stacks[0][0] + 0.12, 3.35, C.aisle[1], -1], [C.stacks[1][1] - 0.12, 3.5, C.aisle[0], 1]];
    for (const [x, y, z, n] of this.cams) { L.geom(S, x - 0.03, y, z, x + 0.03, y + 0.06, z + n * 0.22, T); L.geom(S, x - 0.17, y + 0.05, z + n * 0.14, x + 0.13, y + 0.2, z + n * 0.3, T); L.geom(S, x - 0.21, y + 0.075, z + n * 0.17, x - 0.17, y + 0.175, z + n * 0.27, K); }
    // the end wall: a lamp behind a grille, a vent, a yellow door that has not opened for years
    L.geom(S, x1 - 0.18, 5.5, C.zc - 0.34, x1 - 0.045, 5.95, C.zc + 0.34, T);
    L.geom(S, x1 - 0.1, 1.5, C.zc - 2.9, x1 - 0.03, 2.3, C.zc - 1.7, T); for (let y = 1.56; y < 2.26; y += 0.085) L.geom(S, x1 - 0.13, y, C.zc - 2.84, x1 - 0.09, y + 0.03, C.zc - 1.76, K);
    L.solid(S, x1 - 0.14, 0, C.zc - 1.1, x1, 2.7, C.zc + 1.1, MAT.panelYellow, SURFACE.METAL); L.geom(S, x1 - 0.16, 0, C.zc - 0.02, x1 - 0.13, 2.7, C.zc + 0.02, K);
    for (const [a, b] of [[-1.25, -1.1], [1.1, 1.25]]) L.geom(S, x1 - 0.2, 0, C.zc + a, x1, 2.7, C.zc + b, T); L.geom(S, x1 - 0.2, 2.7, C.zc - 1.25, x1, 2.88, C.zc + 1.25, T);
  },
  // the floor: pale patches, yellow lines, the painted lanes of the rack aisles; the yellow container and the litter
  buildFloor(L) {
    const S = 0, C = CONTROL, [x0, z0, x1, z1] = C.room, W = MAT.panelWhite, Y = MAT.paint, K = MAT.rubber, T = MAT.steel, zc = C.zc;
    const flat = (a, b, c, d, m, y) => L.geom(S, a, 0, b, c, y || 0.008, d, m);
    for (const z of [C.aisle[0] + 0.55, C.aisle[1] - 0.55]) for (let x = 17.6; x < 41; x += 3.8) flat(x, z - 0.05, x + 3.1, z + 0.05, Y);
    flat(12.6, zc - 3.6, 12.68, zc + 3.6, Y); for (let z = zc - 3.6; z < zc + 3.6; z += 0.6) flat(12.68, z, 12.95, z + 0.28, Y);
    for (const [x, z, w, d] of [[17.0, -257.2, 1.5, 0.75], [19.4, -258.9, 1.5, 0.75], [23.0, -256.9, 1.5, 0.75], [25.4, -259.6, 1.5, 0.75], [28.0, -257.6, 1.5, 0.75], [30.6, -260.2, 1.5, 0.75], [34.4, -258.2, 1.5, 0.75], [37.6, -260.0, 1.5, 0.75], [39.2, -256.6, 1.5, 0.75]]) flat(x, z, x + w, z + d, W, 0.006);
    for (const side of [0, 1]) for (const [ga, gb] of [[C.stacks[0][1], C.stacks[1][0]], [C.stacks[1][1], C.stacks[2][0]]]) {
      const m = (ga + gb) / 2, zf = C.aisle[side], s = side ? 1 : -1;
      for (const x of [m - 0.62, m + 0.62]) for (let q = 0.1; q < 5.6; q += 0.5) flat(x - 0.16, Math.min(zf + s * q, zf + s * (q + 0.24)), x + 0.16, Math.max(zf + s * q, zf + s * (q + 0.24)), W, 0.006);
      for (const x of [m - 0.35, m + 0.35]) for (let q = 0; q < 5.6; q += 0.9) flat(x - 0.03, Math.min(zf + s * q, zf + s * (q + 0.6)), x + 0.03, Math.max(zf + s * q, zf + s * (q + 0.6)), Y);
    }
    // the container: yellow sheet in a grey frame, its long side to the aisle, latches down the end
    const a = 13.6, b = 17.9, za = -266.9, zb = -263.1, H = 3.1;
    L.solid(S, a, 0, za, b, H, zb, MAT.panelYellow, SURFACE.METAL);
    for (const y of [0, H - 0.22]) { L.geom(S, a - 0.05, y, za - 0.05, b + 0.05, y + 0.26, zb + 0.05, T); }
    for (const x of [a, b - 0.16]) L.geom(S, x - 0.045, 0, za - 0.045, x + 0.205, H, zb + 0.045, T);
    for (let x = a + 0.75; x < b - 0.5; x += 0.7) L.geom(S, x, 0.26, za - 0.02, x + 0.09, H - 0.22, zb + 0.025, MAT.panelYellow);
    for (const x of [a + 1.6, a + 2.5]) { L.geom(S, x, 0.1, zb + 0.03, x + 0.05, H - 0.1, zb + 0.09, MAT.chrome); L.geom(S, x - 0.02, 1.2, zb + 0.08, x + 0.3, 1.26, zb + 0.12, MAT.chrome); }
    // a cage crate lying on its side by the C stack, a pallet of cartons at the far end, cable run out over the floor
    for (const y of [0.02, 0.24, 0.46]) L.geom(S, 22.0, y, -256.6, 23.2, y + 0.03, -255.75, T);
    for (let x = 22.0; x < 23.22; x += 0.2) { L.geom(S, x, 0.02, -256.6, x + 0.02, 0.49, -256.58, T); L.geom(S, x, 0.02, -255.77, x + 0.02, 0.49, -255.75, T); }
    L.crate(S, 41.8, -263.6, 0.95, 2); L.crate(S, 42.0, -253.0, 0.9, 1); L.crate(S, 40.6, -252.2, 0.8, 1);
    L.solid(S, 41.2, 0, -256.4, 42.9, 1.15, -255.0, MAT.panelYellow, SURFACE.METAL); L.geom(S, 41.15, 1.15, -256.45, 42.95, 1.24, -254.95, T); L.geom(S, 41.15, 0, -256.45, 42.95, 0.12, -254.95, T);
    for (const [p, q] of [[[10.95, -261.0], [13.4, -261.6]], [[13.4, -261.6], [13.5, -263.0]], [[10.95, -256.0], [12.2, -254.4]], [[12.2, -254.4], [16.9, -254.1]]]) {
      const dx = q[0] - p[0], dz = q[1] - p[1], l = Math.hypot(dx, dz), n = Math.ceil(l / 0.22);
      for (let i = 0; i < n; i++) { const t = i / n, x = p[0] + dx * t, z = p[1] + dz * t + Math.sin(i * 0.7) * 0.05; L.geom(S, x - 0.02, 0, z - 0.02, x + Math.abs(dx / n) + 0.03, 0.04, z + Math.abs(dz / n) + 0.05, MAT.cable); }
    }
    // the operator's chair, thrown back from the desk
    L.geom(S, 12.9, 0.42, -260.9, 13.4, 0.5, -260.4, K); L.geom(S, 13.36, 0.5, -260.9, 13.44, 1.0, -260.4, K); L.geom(S, 13.13, 0.05, -260.67, 13.17, 0.42, -260.63, T); L.geom(S, 12.88, 0.02, -260.68, 13.42, 0.06, -260.62, T); L.geom(S, 13.12, 0.02, -260.92, 13.18, 0.06, -260.38, T);
  },
  // the white cabinets of the control wall
  buildWall(L) {
    const S = 0, C = CONTROL, [x0] = C.room, D = C.D, H = C.H, zc = C.zc, W = MAT.panelWhite, K = MAT.rubber, T = MAT.steel, Ch = MAT.chrome;
    const g = (u0, y0, v0, u1, y1, v1, m) => L.geom(S, x0 + v0, y0, zc - u1, x0 + v1, y1, zc - u0, m), G = 0.007;
    const plate = (u0, y0, u1, y1, m, v) => g(u0 + G, y0 + G, (v || D) - 0.035, u1 - G, y1 - G, v || D, m === undefined ? W : m);
    const doors = (u0, y0, u1, y1) => {                              // twin doors, their handles side by side
      const m = (u0 + u1) / 2; plate(u0, y0, m, y1); plate(m, y0, u1, y1);
      const y = y1 - Math.min(0.42, (y1 - y0) * 0.62), l = Math.min(0.26, (y1 - y0) * 0.42);
      for (const u of [m - 0.075, m + 0.055]) { g(u, y, D, u + 0.02, y + l, D + 0.035, Ch); }
    };
    // one solid body behind the whole row (nothing walks into it), a dark kick along its foot
    L.solid(S, x0, 0, zc - 8.72, x0 + D + 0.01, H, zc + 8.72, W, SURFACE.METAL, undefined, true);
    g(-8.72, 0, 0, 8.72, 0.08, D - 0.04, K);
    for (const [t, a, b] of C.units) {
      const m = (a + b) / 2;
      if (t === 'M') {
        // two columns of modules, six high, standing a little proud, with a dark box of cable on top
        const v = D + 0.05; g(a, 0.06, 0, b, H, v - 0.03, K);
        for (let c = 0; c < 2; c++) for (let r = 0; r < 6; r++) {
          const u = a + c * (b - a) / 2, y1 = H - 0.03 - r * 0.3, y0 = y1 - 0.3, w = (b - a) / 2; plate(u, y0, u + w, y1, W, v);
          if (c === 1 && r > 1 && r < 4) for (let i = 0; i < 10; i++) g(u + w * 0.55 + (i % 2) * 0.075, y1 - 0.075 - Math.floor(i / 2) * 0.042, v, u + w * 0.55 + (i % 2) * 0.075 + 0.05, y1 - 0.047 - Math.floor(i / 2) * 0.042, v + 0.012, MAT.enamel);
          else { g(u + w * 0.62, y0 + 0.1, v, u + w * 0.62 + 0.034, y0 + 0.134, v + 0.028, K); }
        }
        for (const u of [a, m]) plate(u, 0.08, u + (b - a) / 2, 0.92, W, v);
        for (const u of [m - 0.07, m + 0.05]) g(u, 0.55, v, u + 0.02, 0.8, v + 0.035, Ch);
        g(a + 0.18, H, 0.1, b - 0.18, H + 0.2, D - 0.1, T); g(a + 0.14, H + 0.2, 0.06, b - 0.14, H + 0.23, D - 0.06, K);
      } else {
        // the plate across the top: SECTOR CONTROL, tipped out a touch over the ones below
        const yt = 2.06; g(a, yt, 0, b, H, D - 0.03, K); plate(a, yt, b, H); g(a, yt - 0.035, D - 0.2, b, yt, D + 0.02, W);
        if (t === 'D') { g(a, 0.06, 0, b, yt, D - 0.03, K); doors(a, 0.08, b, yt - 0.04); for (const u of [a + 0.14, m + 0.14]) for (let y = 1.62; y < 1.86; y += 0.05) g(u, y, D, u + 0.36, y + 0.02, D + 0.006, K); continue; }
        // below it an opening y 0.94..2.02 between two stiles, and twin doors under that
        const st = t === 'W' ? 0.11 : 0.09, y0 = 0.94;
        g(a, 0.06, 0, b, y0 - 0.03, D - 0.03, K); doors(a, 0.08, b, y0 - 0.02);
        plate(a, y0 - 0.02, a + st, yt - 0.03); plate(b - st, y0 - 0.02, b, yt - 0.03);
        const back = t === 'W' ? MAT.panelWhite : W, bv = t === 'W' ? 0.24 : 0.12;
        g(a, y0 - 0.03, 0, b, yt, bv + (t === 'W' ? 0.08 : 0), back); g(a, y0 - 0.03, bv, a + st, yt, D - 0.035, W); g(b - st, y0 - 0.03, bv, b, yt, D - 0.035, W); g(a + st, y0 - 0.03, bv, b - st, y0, D + (t === 'K' ? 0.1 : 0.02), t === 'K' ? MAT.enamel : W);
        if (t === 'W') { // the window's dark frame
          g(a + st - 0.02, y0, D - 0.05, a + st + 0.035, yt - 0.03, D + 0.012, T); g(b - st - 0.035, y0, D - 0.05, b - st + 0.02, yt - 0.03, D + 0.012, T); g(a + st, y0, D - 0.05, b - st, y0 + 0.05, D + 0.012, T); g(a + st, yt - 0.09, D - 0.05, b - st, yt - 0.03, D + 0.012, T);
          for (const [u, l] of [[a + 0.26, 0.5], [a + 0.33, 0.32], [b - 0.3, 0.42]]) g(u, yt - 0.06 - l, 0.5, u + 0.018, yt - 0.06, 0.52, MAT.cable);
        }
        if (t === 'K') { g(a + st + 0.1, yt - 0.07, 0.3, b - st - 0.1, yt - 0.035, 0.68, MAT.enamel); }
        if (t === 'Q') { for (let i = 0; i < 7; i++) g(a + 0.12 + i * 0.16, 1.36, bv, a + 0.2 + i * 0.16, 1.44, bv + 0.01, i % 2 ? K : MAT.panelYellow); g(a + 0.2, 1.55, bv, a + 0.8, 1.86, bv + 0.12, T); }
      }
    }
    // the bay's door, swung wide open on the right-hand edge: dark blue, a hand's width of steel along its lip
    // (the leaf itself is drawn in submit: it needs its own blue)
    const uh = 0.64;
    L.solid(S, x0 + D, 0.86, zc - uh - 0.05, x0 + D + 1.12, 2.04, zc - uh, T, SURFACE.METAL, undefined, true);
    // planks above the row, conduits running up out of it
    for (let y = 3.1; y < 4; y += 0.3) g(-9.2, y, 0, 9.2, y + 0.012, 0.045, K);
    for (const u of [-8.0, -5.1, -4.0, -1.3, 3.9, 4.6, 6.6]) { g(u, H, 0.05, u + 0.07, 8.9, 0.13, T); g(u - 0.02, 4.4, 0.03, u + 0.09, 4.46, 0.15, K); }
    g(-9.2, 0.0, 0, -8.72, H, D - 0.1, W); g(8.72, 0.0, 0, 9.2, H, D - 0.1, W);
  },

  // ---------------------------------------------------------------- the story
  reset() {
    this.stage = 0; this.hack = 0; this.hackT = 0; this.red = 0; this.boomT = -1; this.op = -1; this.beat = 0; this.blown = false; this.falls.length = 0; this.sparkT = 0;
    for (const l of this.lamps || []) { for (let i = 0; i < 3; i++) l.color[i] = l.col0[i]; l.base = l.base0; l.flicker = l.fl0; l.radius = l.rad0; }
  },
  on() { return this.stage > 0 && this.stage < 6; },
  glass(out) { return V3.set(out, CONTROL.crt[0], CONTROL.crt[1], CONTROL.crt[2]); },
  // his voice comes out of the computer, and out of the hall's own speakers when you are far down it: never more
  // than a few metres off, on the computer's side of you
  voiceAt(out) {
    this.glass(out); const e = Player.cam.eye, dx = out[0] - e[0], dy = out[1] - e[1], dz = out[2] - e[2], d = Math.hypot(dx, dy, dz);
    if (d > 5) V3.set(out, e[0] + dx / d * 5, e[1] + dy / d * 5 + 1, e[2] + dz / d * 5);
    return out;
  },
  // a new game (Collapse.start): the hall, the computer's one green line, and then him
  begin() {
    this.reset(); this.stage = 1;
    const C = CONTROL;
    V3.set(this.tmp, C.spawn[0], 0, C.spawn[1]); Player.reset(this.tmp, C.spawn[2]); Player.flashOn = false; Game.scene.atmos = CONTROL_ATMOS;
    const P = typeof Cast !== 'undefined' && Cast.plush;
    if (P) { P.mode = 'REUNION'; P.hidden = false; V3.set(P.pos, C.morsel[0], 0, C.morsel[1]); P.sector = 0; P.yaw = Math.PI / 2; P.walk = 0; P.wave = 0; P.stance = 'ready'; }
    UI.setObjective('SYSTEM CONTROL. Harlan Smithers is in the machine.');
    this.op = 0; this.beat = 0;
  },
  act() { return null; }, use() {},

  // ---------------------------------------------------------------- every frame (Collapse.update)
  update(dt) {
    if (!this.on()) return;
    const C = CONTROL, P = typeof Cast !== 'undefined' && Cast.plush;
    if (this.op >= 0) this.opening(dt);
    if (this.hack) this.hackT += dt;
    // sparks out of the red window: a spit now and then, with its flash
    this.sparkT -= dt;
    if (this.sparkT <= 0 && this.boomT < 0) {
      this.sparkT = 0.5 + gameRng() * (this.red > 0 ? 0.5 : 1.7);
      const left = this.red <= 0 || gameRng() < 0.5; V3.set(this.tmp, C.room[0] + 0.75, 1.05 + gameRng() * 0.7, C.zc + (left ? 2.67 : -2.57) + (gameRng() - 0.5) * 0.5);
      Particles.burst(this.tmp, 7, 'spark'); Lights.pulse(this.tmp, 1.0, 0.55, 0.2, 3.2, 4, 0.16, 0); if (Math.hypot(Player.body.pos[0] - this.tmp[0], Player.body.pos[2] - this.tmp[2]) < 9) sfx('shock', this.tmp, { vol: 0.25 });
    }
    // Mr. Morsel stands his ground in front of the screen, the bat up; now and then he looks round for you
    if (P && !P.hidden) { P.sector = 0; P.yaw += wrapAngle(Math.atan2(-(C.crt[0] - P.pos[0]), -(C.crt[2] - P.pos[2])) - P.yaw) * Math.min(1, dt * 2.5); P.walk = 0; }
    if (this.red > 0 || this.boomT >= 0) this.updateOverload(dt);
  },
  // the first thing in the game: the hall, the screen, him. Then it lets go of you
  opening(dt) {
    const C = CONTROL, o0 = this.op, o = (this.op += dt), at = s => o0 < s && o >= s, c = this.glass(this.tmp), cur = Dialogue.current, l = this.crtLight, P = Cast.plush;
    if (this.beat === 0) {
      this.beat = 1;
      Cine.shot({ eye: [30.5, 2.75, C.zc + 0.35], look: [10.5, 1.75, C.zc], eye2: [22.5, 2.0, C.zc + 0.1], look2: [10.5, 1.5, C.zc], d: 3.4, ease: 'out', fov: 60, fov2: 52, hand: 0.6, key: 0, rim: 0 });
    }
    if (at(1.0)) { this.hack = 1; this.hackT = 0; l.base = 1.0; l.color[0] = l.color[1] = l.color[2] = 0.9; sfx('staticBurst', c); Pip.react('spooked', 3); }
    if (at(1.7)) { this.hack = 2; this.hackT = 0; l.color[0] = 0.95; l.color[1] = 0.88; sfx('usherGlitch', c); Dialogue.say('USHER', 'Well now. This is a rather interesting turn of events.', DLG_HOLD); }
    if (at(2.7)) Cine.shot({ eye: [12.15, 1.5, C.zc - 0.28], look: C.crt, eye2: [11.32, 1.4, C.zc - 0.1], d: 6, ease: 'out', fov: 54, fov2: 46, hand: 0.5, key: 0, rim: 0 });
    if (this.beat === 1 && o > 4.4 && !(cur && cur.speaker === 'USHER') || this.beat === 1 && o > 13) {
      this.beat = 2; this.b2 = o;
      this.answer();
      Cine.shot({ eye: [11.5, 0.86, C.zc + 0.15], look: () => P ? V3.set(this.look, P.pos[0], 0.82, P.pos[2]) : c, eye2: [11.35, 0.95, C.zc - 0.2], d: 3, fov: 50, fov2: 44, hand: 0.8, key: 0.5, rim: 0.7, tint: [0.75, 0.9, 1.0], rtint: [1.0, 0.35, 0.2] });
    }
    if (this.beat === 2 && o > this.b2 + 2.7) this.openingOver();
    if (Input.justPressed.has('Enter') || Input.padJust(1)) Dialogue.skip();
  },
  answer() { Dialogue.say('THIMBLE', 'Harlan! I\'d know that crackly voice anywhere! You\'re supposed to be rotting down here with the rest of the junk!', DLG_WALK); },
  // from here on you are loose in the hall (Collapse.talk has the rest of the conversation)
  openingOver() {
    if (this.op < 0) return;
    this.op = -1; if (this.beat < 2) { this.hack = 2; const l = this.crtLight; l.base = 1.0; l.color[0] = 0.95; l.color[1] = 0.88; l.color[2] = 0.9; this.answer(); }
    this.beat = 3; Cine.release(1.1); Collapse.talk();
  },
  // Collapse's cues
  cue(what) {
    if (what === 'count') { this.red = 0.0001; this.stage = 5; sfx('protoKlaxon', this.voiceAt(this.tmp)); Pip.react('scared', 8); }
    else if (what === 'boom') { this.boomT = 0; V3.copy(this.eye0, Renderer.camPos); V3.set(this.look, Renderer.camPos[0] + Renderer.camFwd[0] * 4, Renderer.camPos[1] + Renderer.camFwd[1] * 4, Renderer.camPos[2] + Renderer.camFwd[2] * 4); }
    else if (what === 'dark') { this.stage = 6; if (Game.scene.atmos === CONTROL_ATMOS) Game.scene.atmos = null; Player.flashOn = true; for (const l of this.lamps) l.base = 0; const P = Cast.plush; if (P) P.stance = ''; }
  },
  // the overload: every lamp to red while he counts; then the blast, and the roof on top of you
  updateOverload(dt) {
    const C = CONTROL, t = Game.time, e = Player.cam.eye;
    if (this.boomT < 0) {
      this.red = Math.min(1, this.red + dt * 0.4);
      const k = this.red, pu = 0.45 + 0.55 * Math.max(0, Math.sin(t * 8.6));
      for (const l of [...this.pend, ...this.small, ...this.gateL, this.endL, this.bay]) { l.color[0] = l.col0[0] + (1.25 - l.col0[0]) * k; l.color[1] = l.col0[1] * (1 - 0.9 * k); l.color[2] = l.col0[2] * (1 - 0.94 * k); l.base = l.base0 * (1 - k + k * (0.35 + 1.5 * pu)); l.flicker = 0; }
      if (Math.floor(t * 1.37) !== Math.floor((t - dt) * 1.37)) sfx('protoKlaxon', this.voiceAt(this.tmp));
      if (gameRng() < dt * 7 * k) { const b = C.units[(gameRng() * C.units.length) | 0]; V3.set(this.tmp, C.room[0] + C.D + 0.08, 1.2 + gameRng() * 1.3, C.zc - b[1] - gameRng() * (b[2] - b[1])); Particles.burst(this.tmp, 6, 'spark'); Lights.pulse(this.tmp, 1, 0.6, 0.25, 4, 5, 0.12, 0); sfx('shock', this.tmp, { vol: 0.3 }); }
      if (gameRng() < dt * 1.2 * k) { V3.set(this.tmp, e[0] + (gameRng() - 0.5) * 7, 7.5, e[2] + (gameRng() - 0.5) * 5); Particles.burst(this.tmp, 5, 'debris'); }
      Player.addTrauma(dt * 0.5 * k);
      return;
    }
    const b0 = this.boomT; this.boomT += dt;
    if (b0 === 0) {
      const c = this.glass(this.tmp); sfx('blast', c); sfx('glassShatter', c); Particles.burst(c, 34, 'spark'); Particles.burst(c, 18, 'debris'); Lights.pulse(c, 1.4, 0.7, 0.3, 22, 22, 0.5, 0);
      this.blown = true; this.hack = 3; this.bay.base = 0;
      const l = this.crtLight; l.color[0] = 1.6; l.color[1] = 0.55; l.color[2] = 0.12; l.base = 4.5; l.radius = 10; l.flicker = 3;
      Cine.shake = Math.max(Cine.shake, 1.0); Player.addTrauma(0.9);
      // what comes down round you: roof beams, ducting, a lamp, and last the piece that has your name on it
      const f = this.eye0, dx = this.look[0] - f[0], dz = this.look[2] - f[2], n = Math.hypot(dx, dz) || 1, ux = dx / n, uz = dz / n;
      V3.set(this.fallL.pos, f[0] + ux * 1.4, 2.6, f[2] + uz * 1.4);
      this.falls = [[2.6, 1.3, 0.05, 3.2, 0.16, 0.3, MAT.steel], [3.3, -1.2, 0.3, 1.5, 0.05, 1.1, MAT.grating], [1.9, 0.7, 0.55, 1.2, 0.04, 0.9, MAT.steel], [2.3, -0.8, 0.8, 0.5, 0.4, 0.5, MAT.rubber], [1.5, -0.1, 1.05, 2.4, 0.2, 0.34, MAT.rustIron], [0.35, 0.1, 1.5, 2.2, 0.12, 1.5, MAT.steel]]
        .map(([fw, sd, at, w, th, d, m]) => ({ x: f[0] + ux * fw - uz * sd, z: f[2] + uz * fw + ux * sd, at, w, th, d, m, y: C.room[4] - 0.4, v: 5, rot: gameRng() * 3, tip: 0.5 + gameRng(), hit: false }));
    }
    this.pend.forEach((l, i) => { const at = 0.35 + i * 0.34; if (b0 < at && this.boomT >= at) { sfx('glassShatter', V3.set(this.tmp, l.pos[0], l.pos[1], l.pos[2])); Particles.burst(this.tmp, 20, 'spark'); l.base = 0; } else if (this.boomT < at) l.base = l.base0 * (1.1 + 0.6 * Math.sin(t * 37 + i * 2)); });
    this.fallL.base = 5.5 * (0.7 + 0.3 * Math.sin(t * 21) * Math.sin(t * 8.3)) * smoothstep(0.1, 0.5, this.boomT) * (1 - smoothstep(2.2, 2.7, this.boomT));
    if (this.boomT > 0.3 && Math.floor(t * 9) !== Math.floor((t - dt) * 9)) { const L = this.look; Particles.burst(V3.set(this.tmp, L[0] + (gameRng() - 0.5) * 3, 6.4, L[2] + (gameRng() - 0.5) * 3), 7, gameRng() < 0.6 ? 'spark' : 'debris'); }
    for (const l of [...this.small, ...this.gateL, this.endL]) l.base = l.base0 * (Math.sin(t * 31 + l.pos[0]) > 0.1 ? 1.4 : 0.1) * Math.max(0, 1 - this.boomT / 2.4);
    for (let i = 0; i < C.units.length; i++) { const at = 0.05 + Math.abs(i - 6) * 0.08; if (b0 < at && this.boomT >= at) { const u = C.units[i]; Particles.burst(V3.set(this.tmp, C.room[0] + C.D + 0.1, 1.8, C.zc - (u[1] + u[2]) / 2), 12, 'spark'); if (i % 3 === 0) sfx('shock', this.tmp); } }
    for (const f of this.falls) {
      if (this.boomT < f.at || f.hit) continue;
      f.v += 9.8 * dt; f.y -= f.v * dt; f.tip += dt * 1.4;
      if (f.y <= f.th / 2 + 0.05) { f.y = f.th / 2 + 0.05; f.hit = true; f.tip = 0.12; V3.set(this.tmp, f.x, 0.1, f.z); sfx(f.w > 2 ? 'metalCrush' : 'metalHit', this.tmp); Particles.burst(this.tmp, 14, 'debris'); Cine.shake = Math.max(Cine.shake, 0.7); }
    }
    if (b0 < 0.2 && this.boomT >= 0.2) { sfx('creak', V3.set(this.tmp, e[0], 6, e[2])); sfx('collapse', this.tmp); }
  },
  // the view once it blows: thrown back off your feet, up at the roof as it comes, down to the floor under it
  camera(dt) {
    const b = this.boomT; if (b < 0) return;
    const f = this.eye0, L = this.look, k = Math.min(1, dt * 4.5);
    const n = Math.hypot(CONTROL.crt[0] - f[0], CONTROL.crt[2] - f[2]) || 1, bx = (f[0] - CONTROL.crt[0]) / n, bz = (f[2] - CONTROL.crt[2]) / n, thr = smoothstep(0, 0.6, b) * 0.9, dn = smoothstep(0.25, 1.0, b);
    V3.set(this.tmp2, clamp(f[0] + bx * thr, 11.6, 43), f[1] - 0.95 * dn, clamp(f[2] + bz * thr, -267, -250.5));
    const tx = this.tmp2[0] - bx * 3.2, tz = this.tmp2[2] - bz * 3.2, ty = b < 0.35 ? f[1] : 4.4;
    L[0] += (tx - L[0]) * k; L[1] += (ty - L[1]) * k; L[2] += (tz - L[2]) * k;
    Cine.cut(this.tmp2, L); Cine.setLight(0.25, 0.3, [1.0, 0.6, 0.35], [1.0, 0.4, 0.2]); Cine.roll = 0.16 * dn; V3.set(Cine.focus, L[0], L[1], L[2]);
  },

  // ---------------------------------------------------------------- the canvases: ink and lamps laid on the static panels
  init() {
    if (this.assets) return true;
    if (typeof Gear === 'undefined' || !Gear.canvasQuad || !Renderer.gl) return false;
    const Q = (cv, name, emis, cut) => { const a = Gear.canvasQuad(cv, name, emis, cut !== false); a.materials[0].rough = 0.8; return a; }, A = this.assets = {};
    A.top = Q(this.topInk(), 'ctl-top', 0); A.topL = [0, 1, 2].map(k => Q(this.topLamps(k), 'ctl-topL' + k, 2.4));
    A.mod = [0, 1].map(k => Q(this.modInk(k), 'ctl-mod' + k, 0)); A.modL = [0, 1, 2].map(k => Q(this.modLamps(k), 'ctl-modL' + k, 2.4));
    A.code = CONTROL.codes.map((c, i) => Q(this.codeInk(c, i), 'ctl-code' + i, 0));
    A.shards = [0, 1].map(k => Q(this.shardCanvas(k), 'ctl-glass' + k, 0)); for (const a of A.shards) a.materials[0].rough = 0.08;
    A.litter = Q(this.litterCanvas(), 'ctl-litter', 0); A.litter.materials[0].rough = 0.08;
    A.leds = [0, 1, 2].map(k => Q(this.ledCanvas(k), 'ctl-leds' + k, 1.7)); A.link = Q(this.linkCanvas(), 'ctl-link', 0);
    const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    this.crtCv = cv(256, 192); this.crtC = this.crtCv.getContext('2d'); this.lo = cv(128, 96); this.loC = this.lo.getContext('2d');
    this.crtC.fillStyle = 'rgb(3,5,3)'; this.crtC.fillRect(0, 0, 256, 192);
    A.crt = Gear.canvasQuad(this.crtCv, 'ctl-crt', 1.5, false); A.crt.materials[0].rough = 0.7;
    return true;
  },
  cv(w, h) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return [cv, cv.getContext('2d')]; },
  // a little block of print, too small to read
  print(c, x, y, w, n) { for (let i = 0; i < n; i++) for (let q = 0; q < w; q += 4 + (i * 7 + q) % 5) c.fillRect(x + q, y + i * 5, 2 + (q * 3 + i) % 4, 2); },
  // where the six lamps of a SECTOR CONTROL plate sit (canvas px)
  topAt(k) { return [206 + (k % 3) * 62, k < 3 ? 70 : 118]; },
  topInk() {
    const [cv, c] = this.cv(512, 256); c.fillStyle = c.strokeStyle = 'rgb(26,30,38)';
    for (const [x, y] of [[16, 16], [496, 16], [16, 240], [496, 240]]) { c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill(); }
    c.fillRect(30, 26, 22, 14); this.print(c, 58, 27, 60, 3); this.print(c, 30, 48, 74, 3);
    c.lineWidth = 3; const L = (...p) => { c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); };
    L([60, 118], [150, 118], [150, 70], [392, 70], [392, 118], [206, 118]); L([206, 70], [206, 118]); L([392, 94], [452, 94], [452, 150]);
    for (let k = 0; k < 6; k++) { const [x, y] = this.topAt(k); c.beginPath(); c.arc(x, y, 14, 0, 7); c.fill(); c.fillRect(x - 13, y - 25, 26, 4); }
    c.font = 'bold 25px "Arial Black", Arial, sans-serif'; c.textAlign = 'center'; const s = 'SECTOR CONTROL'; let x = 256 - (s.length - 1) * 11.5; for (const ch of s) { c.fillText(ch, x, 214); x += 23; }
    c.fillRect(24, 176, 460, 3); return cv;
  },
  // state: 0 and 1 the two beats of the working lamps, 2 the overload's (all red)
  topLamps(st) {
    const [cv, c] = this.cv(512, 256), on = [['g', 'g', '', '', '', 'r'], ['g', 'g', '', 'g', '', '']][st];
    for (let k = 0; k < 6; k++) { const v = st === 2 ? 'r' : on[k]; if (!v) continue; const [x, y] = this.topAt(k); this.lamp(c, x, y, 9, v); }
    return cv;
  },
  lamp(c, x, y, r, v) { const g = c.createRadialGradient(x - r * 0.2, y - r * 0.2, 1, x, y, r); if (v === 'g') { g.addColorStop(0, 'rgb(225,255,170)'); g.addColorStop(1, 'rgb(96,214,40)'); } else if (v === 'r') { g.addColorStop(0, 'rgb(255,170,140)'); g.addColorStop(1, 'rgb(240,40,24)'); } else { g.addColorStop(0, 'rgb(255,236,170)'); g.addColorStop(1, 'rgb(236,160,40)'); } c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); },
  // the two columns of six modules: SECTOR n under its pair of lamps; the third and fourth on the right are keypads
  modInk(v) {
    const [cv, c] = this.cv(512, 660); c.textAlign = 'left';
    for (let q = 0; q < 2; q++) for (let r = 0; r < 6; r++) {
      const x = q * 256, y = r * 110, n = 1 + (r * 2 + q + v * 5) % 12, pad = q === 1 && r > 1 && r < 4;
      c.fillStyle = c.strokeStyle = 'rgb(26,30,38)';
      for (const [a, b] of [[12, 12], [244, 12], [12, 98], [244, 98]]) { c.beginPath(); c.arc(x + a, y + b, 3.4, 0, 7); c.fill(); }
      c.font = 'bold 17px "Arial Black", Arial, sans-serif'; let tx = x + 26; for (const ch of 'SECTOR ' + n) { c.fillText(ch, tx, y + 100); tx += 15.5; }
      this.print(c, x + 24, y + 16, 44, 3);
      if (pad) { c.fillStyle = 'rgb(150,30,26)'; c.fillRect(x + 24, y + 40, 62, 13); c.fillRect(x + 24, y + 60, 62, 13); continue; }
      c.lineWidth = 2.5; c.beginPath(); c.moveTo(x + 150, y + 30); c.lineTo(x + 206, y + 30); c.lineTo(x + 206, y + 46); c.moveTo(x + 178, y + 30); c.lineTo(x + 178, y + 58); c.stroke();
      for (const a of [150, 206]) { c.beginPath(); c.arc(x + a, y + 30, 11, 0, 7); c.fill(); }
      c.lineWidth = 3; c.beginPath(); c.arc(x + 165, y + 66, 17, 0, 7); c.stroke();
    }
    return cv;
  },
  modLamps(st) {
    const [cv, c] = this.cv(512, 660);
    for (let q = 0; q < 2; q++) for (let r = 0; r < 6; r++) {
      if (q === 1 && r > 1 && r < 4) continue;
      const h = (r * 5 + q * 3 + 2) % 7, x = q * 256, y = r * 110;
      if (st === 2) { this.lamp(c, x + 150, y + 30, 8, 'r'); this.lamp(c, x + 206, y + 30, 8, 'r'); }
      else { if (h !== 3 || st) this.lamp(c, x + 150, y + 30, 8, h % 3 === 2 ? 'a' : 'g'); if (h % 2 === 0 && (h !== 4 || !st)) this.lamp(c, x + 206, y + 30, 8, 'r'); }
    }
    return cv;
  },
  // the yellow stencils along the foot of the green, worn thin
  codeInk(two, i) {
    const [cv, c] = this.cv(1024, 192); c.fillStyle = 'rgb(196,170,58)'; c.font = 'bold 150px "DIN Condensed", "Arial Narrow", Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    two.forEach((s, k) => { let x = 256 + k * 512 - 96; for (const ch of s) { c.fillText(ch, x, 100); x += 98; } });
    c.globalCompositeOperation = 'destination-out'; let s = 7 + i * 31; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let k = 0; k < 2; k++) { let x = 256 + k * 512 - 96; for (let q = 0; q < 3; q++) { c.fillRect(x - 5, 0, 9, 192); x += 98; } }     // the stencil's bridges
    for (let k = 0; k < 260; k++) { c.beginPath(); c.ellipse(R() * 1024, R() * 192, 1 + R() * 5, 1 + R() * 3, R() * 3, 0, 7); c.fill(); }
    c.globalCompositeOperation = 'source-over'; return cv;
  },
  // what is left of a pane: teeth of glass all round the frame, bright along their broken edges
  shardCanvas(v) {
    const [cv, c] = this.cv(512, 512); let s = 91 + v * 77; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const at = u => { u = ((u % 4) + 4) % 4; const k = Math.floor(u), f = (u - k) * 512; return k === 0 ? [f, 0] : k === 1 ? [512, f] : k === 2 ? [512 - f, 512] : [0, 512 - f]; };
    for (let u = 0; u < 4;) {
      const w = 0.07 + R() * 0.17, [ax, ay] = at(u), [bx, by] = at(u + w), m = u + w * (0.2 + R() * 0.6), [mx, my] = at(m), len = R() < 0.3 ? 14 : 34 + R() * (R() < 0.22 ? 120 : 52);
      const dx = 256 - mx, dy = 256 - my, d = Math.hypot(dx, dy), sk = (R() - 0.5) * 60, tx = mx + dx / d * len - dy / d * sk * 0.4, ty = my + dy / d * len + dx / d * sk * 0.4;
      const g = c.createLinearGradient(mx, my, tx, ty); g.addColorStop(0, 'rgb(92,106,120)'); g.addColorStop(0.6, 'rgb(140,156,170)'); g.addColorStop(1, 'rgb(205,220,230)');
      c.fillStyle = g; c.beginPath(); c.moveTo(ax, ay); if (Math.floor(u) !== Math.floor(u + w)) { const [qx, qy] = at(Math.floor(u) + 1); c.lineTo(qx, qy); } c.lineTo(bx, by); c.lineTo(tx, ty); c.closePath(); c.fill();
      c.strokeStyle = 'rgb(232,242,248)'; c.lineWidth = 3; c.beginPath(); c.moveTo(bx, by); c.lineTo(tx, ty); c.lineTo(ax, ay); c.stroke();
      c.strokeStyle = 'rgb(70,82,94)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(mx, my); c.lineTo(mx + (tx - mx) * 0.7, my + (ty - my) * 0.7); c.stroke();
      u += w;
    }
    return cv;
  },
  // splinters on the floor under the windows
  litterCanvas() {
    const [cv, c] = this.cv(512, 512); let s = 41; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 120; i++) {
      const a = R() * 7, r = Math.pow(R(), 0.7) * 235, x = 256 + Math.cos(a) * r, y = 256 + Math.sin(a) * r, q = 3 + R() * R() * 26, g = 130 + R() * 110; c.fillStyle = 'rgb(' + (g | 0) + ',' + (g + 10 | 0) + ',' + (g + 14 | 0) + ')';
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + q, y + q * (R() - 0.3)); c.lineTo(x + q * R(), y + q); c.closePath(); c.fill();
    }
    return cv;
  },
  // a rack's face: hundreds of pinpricks, amber and white, some blue; the second picture has others lit
  ledCanvas(st) {
    const [cv, c] = this.cv(1024, 1024); let s = 1234 + (st === 1 ? 5 : 0); const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let y = 18; y < 1010; y += 37) for (let x = 14; x < 1010;) {
      if (R() < 0.42) { x += 60 + R() * 60; continue; }
      const n = 2 + R() * 7 | 0, k = R(), col = st === 2 ? 'rgb(255,46,28)' : k < 0.5 ? 'rgb(255,190,96)' : k < 0.86 ? 'rgb(226,238,255)' : 'rgb(96,168,255)';
      for (let i = 0; i < n; i++) { x += 9; if (R() < 0.7) { c.fillStyle = col; c.fillRect(x, y + (R() < 0.2 ? 6 : 0), 3, 3); } } x += 20 + R() * 46;
    }
    return cv;
  },
  linkCanvas() {
    const [cv, c] = this.cv(512, 1024); c.strokeStyle = 'rgb(96,102,108)'; c.lineWidth = 4.2;
    for (let k = -1024; k < 1536; k += 34) { c.beginPath(); c.moveTo(k, 0); c.lineTo(k + 1024, 1024); c.stroke(); c.beginPath(); c.moveTo(k + 1024, 0); c.lineTo(k, 1024); c.stroke(); }
    return cv;
  },
  // the computer's picture, ~15 times a second: its one green line; snow; Harlan; dead and cracked. Painted small and
  // blown up blocky, with scan lines and the glass's vignette over it
  paintCRT(t) {
    const c = this.crtC, s = this.loC, W = 256, H = 192, hk = this.hack;
    s.fillStyle = 'rgb(3,5,3)'; s.fillRect(0, 0, 128, 96);
    if (hk === 0) {
      s.fillStyle = 'rgb(120,255,70)'; s.font = 'bold 15px "Courier New", monospace'; s.textAlign = 'center';
      s.fillText('OVERRIDE', 64, 44); s.fillText('REQUIRED', 64, 62); if (Math.sin(t * 7) > 0) s.fillRect(106, 53, 7, 10);
    } else if (hk === 1) {
      const img = this.snow || (this.snow = s.createImageData(128, 96)), d = img.data;
      for (let i = 0; i < d.length; i += 4) { const v = (gameRng() * 255) | 0; d[i] = v; d[i + 1] = v; d[i + 2] = Math.min(255, v + 20); d[i + 3] = 255; }
      s.putImageData(img, 0, 0);
    } else if (hk === 2) {
      if (typeof HarlanTV !== 'undefined' && HarlanTV.ready) HarlanTV.draw(s, 0, 0, 128, 96, Cast.usher);
      else if (Cast.screenCanvas) { Cast.drawScreen(t); s.drawImage(Cast.screenCanvas, 0, 0, 128, 96); }
      if (this.hackT < 0.5) { s.fillStyle = 'rgba(230,235,240,' + (1 - this.hackT / 0.5) + ')'; s.fillRect(0, 0, 128, 96); }
    }
    if (this.red > 0 && !this.blown) {
      s.fillStyle = 'rgba(255,20,10,' + (0.32 * this.red * (0.6 + 0.4 * Math.sin(t * 9))) + ')'; s.fillRect(0, 0, 128, 96);
      if (Math.sin(t * 8.6) > -0.2) { s.fillStyle = 'rgb(255,60,40)'; s.fillRect(0, 78, 128, 14); s.fillStyle = 'rgb(10,2,2)'; s.font = 'bold 12px "Courier New", monospace'; s.textAlign = 'center'; s.fillText('SYSTEM OVERLOAD', 64, 89); }
    }
    c.imageSmoothingEnabled = false; c.drawImage(this.lo, 0, 0, W, H);
    if (this.blown) {
      c.strokeStyle = 'rgba(200,210,220,0.55)'; c.lineWidth = 1.5;
      for (let k = 0; k < 9; k++) { const a = k * 0.7 + 0.3; c.beginPath(); c.moveTo(150, 80); c.lineTo(150 + Math.cos(a) * 60, 80 + Math.sin(a) * 50); c.lineTo(150 + Math.cos(a + 0.2) * 140, 80 + Math.sin(a + 0.2) * 120); c.stroke(); }
      return;
    }
    c.fillStyle = 'rgba(0,0,0,0.25)'; for (let y = 0; y < H; y += 3) c.fillRect(0, y, W, 1);
    c.fillStyle = 'rgba(255,255,255,0.05)'; c.fillRect(0, (t * 40) % (H + 40) - 20, W, 14);
    const g = c.createRadialGradient(W / 2, H / 2, H * 0.32, W / 2, H / 2, W * 0.62);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.4)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  },
  inRoom(p, m) { const R = CONTROL.room; return p[0] > R[0] - m && p[0] < R[2] + m && p[2] > R[1] - m && p[2] < R[3] + m; },

  // ---------------------------------------------------------------- drawing
  submit(vis) {
    if (!vis[0] || !this.inRoom(Renderer.camPos, 0.5) || !this.init() || !Props.init()) return;
    const C = CONTROL, t = Game.time, A = this.assets, R = RenderQueue, PR = Props, X0 = C.room[0], zc = C.zc, D = C.D, dead = this.stage === 6 || this.boomT > 1.6, red = this.red > 0 || this.boomT >= 0;
    if (Math.abs(t - this.paintAt) >= 1 / 15) {
      this.paintAt = t; this.paintCRT(t);
      const gl = Renderer.gl; gl.bindTexture(gl.TEXTURE_2D, A.crt.materials[0].tex);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, this.crtCv); gl.generateMipmap(gl.TEXTURE_2D);
    }
    // ---- the control wall: x is along the row to your right as you face it, z out of the wall
    PR.frame(V3.set(this.p, X0, 0, zc), this.E);
    const blink = red ? (dead || Math.sin(t * 8.6) < -0.1 ? -1 : 2) : -2;
    C.units.forEach(([ty, a, b], i) => {
      const m = (a + b) / 2, w = b - a, fr = blink === -2 ? (Math.floor(t * 0.7 + i * 0.37) % 2) : blink;
      if (ty === 'M') { PR.quad(A.mod[i % 4 === 1 ? 0 : 1], m, C.H - 0.03 - 0.9, D + 0.0525, w - 0.014, 1.8); if (fr >= 0) PR.quad(A.modL[fr], m, C.H - 0.93, D + 0.056, w - 0.014, 1.8); }
      else { PR.quad(A.top, m, (2.06 + C.H) / 2, D + 0.0025, w - 0.014, C.H - 2.06 - 0.014); if (fr >= 0) PR.quad(A.topL[fr], m, (2.06 + C.H) / 2, D + 0.006, w - 0.014, C.H - 2.074); }
    });
    // the two broken windows: teeth of glass in the frames, splinters below, and in each its lever, pulled down
    for (const [u, k] of [[-2.67, 0], [2.57, 1]]) {
      PR.frame(V3.set(this.p, X0, 0, zc), this.E);
      PR.quad(A.shards[k], u, 1.485, D - 0.02, 1.06, 1.05);
      const kq = this.kq || (this.kq = [M4.create(), M4.create()]); basisMatrix(kq[k], V3.set(this.tmp, X0 + D + 0.55, 0.012, zc - u), this.az, this.ax, V3.set(this.tmp2, 0, -1, 0), 1.7, 1.2, 1); AssetQueue.push(A.litter, kq[k], false);
      PR.lever(V3.set(this.p, X0 + 0.34, 1.62, zc - u), this.E, LEVER_DOWN);
    }
    // the bay: the tube on its ceiling, and the computer
    PR.frame(V3.set(this.p, X0, 0, zc), this.E);
    { const it = PR.box(MAT.screen, 0, 1.984, 0.49, 0.78, 0.014, 0.3), on = this.blown || dead ? 0.02 : 1; if (it) { const q = red ? [1.6, 0.1, 0.05] : [1.5, 1.62, 1.7]; for (let i = 0; i < 3; i++) it.emis[i] = q[i] * on; } }
    const G = typeof Models !== 'undefined' && Models.get('gaze');
    if (G) {
      // (the player's own model, turned to face down the hall; the picture lies on its glass, a few mm off it)
      const H = C.gaze[2], k = H / G.def.h, m = this.gm || (this.gm = M4.create());
      M4.identity(m); m[0] = 0; m[2] = -k; m[5] = k; m[8] = k; m[10] = 0; m[12] = C.gaze[0]; m[13] = C.gaze[1]; m[14] = zc - 0.11 * H;
      const it = AssetQueue.push(G, m, true); if (it) { const q = this.blown ? 0.4 : 1; it.tint[0] = 1.5 * q; it.tint[1] = 1.62 * q; it.tint[2] = 1.0 * q; }   // (from its lilac to old beige)
      const B = G.screenBox; let sw = 0.52 * H, sh = 0.4 * H;
      if (B) { V3.set(C.crt, m[12] + (B[4] + 0.005) * k, m[13] + (B[2] + B[3]) / 2 * k, m[14] - (B[0] + B[1]) / 2 * k); sw = (B[1] - B[0]) * k * 1.04; sh = (B[3] - B[2]) * k * 1.04; }
      PR.frame(V3.set(this.p, C.crt[0], C.crt[1], C.crt[2]), this.E); this.screen(PR.quad(A.crt, 0, 0, 0, sw, sh), t);
    } else {
      PR.frame(V3.set(this.p, C.crt[0], C.crt[1], C.crt[2]), this.E);
      PR.box(MAT.enamel, 0, -0.01, -0.19, 0.5, 0.42, 0.34, null, true); PR.box(MAT.rubber, 0, 0.01, -0.016, 0.41, 0.315, 0.012); this.screen(PR.quad(A.crt, 0, 0.01, 0, 0.37, 0.28), t);
    }
    PR.frame(V3.set(this.p, X0 + D, 0, zc - 0.665), this.Np); PR.box(MAT.paintMetal, 0.55, 1.45, 0, 1.1, 1.18, 0.04, [0.075, 0.13, 0.27], true); PR.box(MAT.paintMetal, 1.1, 1.45, 0, 0.03, 1.2, 0.055, [0.2, 0.23, 0.28]); PR.box(MAT.paintMetal, 0.95, 1.4, 0.03, 0.03, 0.2, 0.03, [0.4, 0.42, 0.45]);
    // ---- the hall: stencils, small square lamps, camera eyes, the racks' lights, the gates, the round lamps
    C.stacks.forEach(([a, b], i) => { for (const s of [0, 1]) { PR.frame(V3.set(this.p, (a + b) / 2, 0, C.aisle[s]), s ? this.Sp : this.Np); PR.quad(A.code[s * 3 + i], 0, C.low + 0.62, -0.044, b - a - 0.3, 0.72); } });
    const lit = (it, l, k) => { if (it) { const q = l.base0 ? l.current / l.base0 * k : 0; it.emis[0] = l.color[0] * q; it.emis[1] = l.color[1] * q; it.emis[2] = l.color[2] * q; } };
    this.small.forEach((l, i) => { const q = this.smallAt[i]; PR.frame(V3.set(this.p, q[0], q[1], q[2]), q[3] > 0 ? this.Np : this.Sp); PR.box(MAT.steel, 0, 0, 0.02, 0.17, 0.2, 0.04); lit(PR.box(MAT.screen, 0, 0, 0.042, 0.115, 0.145, 0.006), l, 1.7); });
    for (const [x, y, z, n] of this.cams) { const it = R.trs('box', MAT.screen, x - 0.212, y + 0.085, z + n * 0.19, 0, 0, 0, 0.012, 0.02, 0.02, false); if (it && Math.sin(t * 3.3 + x) > -0.6 && !dead) { it.emis[0] = 1.8; it.emis[1] = 0.05; it.emis[2] = 0.03; } }
    const e = Renderer.camPos;
    for (const s of [0, 1]) [[C.stacks[0][1], C.stacks[1][0]], [C.stacks[1][1], C.stacks[2][0]]].forEach(([ga, gb], g) => {
      const zf = C.aisle[s], zm = zf + (s ? 1 : -1) * 3.1; if (Math.abs(e[0] - (ga + gb) / 2) > 22) return;
      for (const f of [1, -1]) { const x = f > 0 ? ga + 0.79 : gb - 0.79; PR.frame(V3.set(this.p, x, 0, zm), f > 0 ? this.E : this.W || (this.W = V3.create(-1, 0, 0))); if (!dead) PR.quad(A.leds[red ? 2 : Math.floor(t * 1.7 + g + f + s * 3) % 2], 0, 4.1, 0, 5.8, 8.0); }
      const zg = zf + (s ? 4 : -4), w = gb - ga - 1.72; PR.frame(V3.set(this.p, (ga + gb) / 2, 0, zg), s ? this.Sp : this.Np); PR.quad(A.link, 0, 1.5, 0, w - 0.1, 2.9);
      // the two bright strips on the posts of the gate at the end (one gate a side has them)
      const l = this.gateL[s ? 0 : 1]; if (g === (s ? 0 : 1)) for (const q of [-1, 1]) { PR.box(MAT.steel, q * (w / 2 - 0.02), 1.6, 0.05, 0.12, 2.5, 0.05); lit(PR.box(MAT.screen, q * (w / 2 - 0.02), 1.6, 0.078, 0.07, 2.4, 0.012), l, 1.7); }
    });
    for (const l of this.pend) lit(R.trs('cyl', MAT.screen, l.pos[0], 7.115, l.pos[2], 0, 0, 0, 0.255, 0.012, 0.255, false), l, 1.8);
    lit(R.trs('box', MAT.screen, C.room[2] - 0.185, 5.725, zc, 0, 0, 0, 0.012, 0.36, 0.58, false), this.endL, 1.4);
    // what comes down in the overload
    for (const f of this.falls) if (this.boomT >= f.at) R.trs('box', f.m, f.x, f.y, f.z, f.rot, f.tip, f.tip * 0.4, f.w, f.th, f.d, true);
  },
  screen(q, t) { if (!q) return; const f = this.blown ? 0.25 : 0.9 + 0.1 * Math.sin(t * 29) * Math.sin(t * 5); q.tint[0] = q.tint[1] = q.tint[2] = f; q.tint[3] = this.blown ? 0 : 0.1; }
};
