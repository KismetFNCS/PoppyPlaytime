// =====================================================================================
// LEVEL LAYOUTS: what stands inside the plain levels Chapter.shell builds (the Production Floor, the Lower Lab
// Corridors, the Core Reactor and Sunnyside Home). Each level is one sector; these are its partitions, rooms,
// machines, stairs, catwalks and props. The puzzles that place themselves - ElementKit's stores and beacons, the
// power cell's stand, the lift breaker - find their own walls in what is left, so every layout keeps long runs of
// its outer walls bare (ELEMENT_FLOORS / CELL_NEAR say which wall to look at first) and the floor in front of
// both lift cars clear.
// =====================================================================================
const Layouts = {
  build(L, S) { const f = this['L' + S]; if (f) f.call(this, L, S); },

  // ---------------------------------------------------------------- parts
  // a partition along x at z (0.3 thick) from x0 to x1, h tall, with door gaps [a, b, gap height]
  wallX(L, S, x0, x1, z, h, gaps, mat) {
    let c = x0;
    for (const [a, b, gh] of (gaps || []).slice().sort((p, q) => p[0] - q[0])) {
      if (a > c) L.solid(S, c, 0, z - 0.15, a, h, z + 0.15, mat || MAT.concrete);
      if (gh < h) L.solid(S, a, gh, z - 0.15, b, h, z + 0.15, mat || MAT.concrete);
      L.geom(S, a - 0.08, 0, z - 0.18, a, gh, z + 0.18, MAT.hazard); L.geom(S, b, 0, z - 0.18, b + 0.08, gh, z + 0.18, MAT.hazard);
      c = b;
    }
    if (x1 > c) L.solid(S, c, 0, z - 0.15, x1, h, z + 0.15, mat || MAT.concrete);
  },
  // the same along z at x
  wallZ(L, S, z0, z1, x, h, gaps, mat) {
    let c = z0;
    for (const [a, b, gh] of (gaps || []).slice().sort((p, q) => p[0] - q[0])) {
      if (a > c) L.solid(S, x - 0.15, 0, c, x + 0.15, h, a, mat || MAT.concrete);
      if (gh < h) L.solid(S, x - 0.15, gh, a, x + 0.15, h, b, mat || MAT.concrete);
      L.geom(S, x - 0.18, 0, a - 0.08, x + 0.18, gh, a, MAT.hazard); L.geom(S, x - 0.18, 0, b, x + 0.18, gh, b + 0.08, MAT.hazard);
      c = b;
    }
    if (z1 > c) L.solid(S, x - 0.15, 0, c, x + 0.15, h, z1, mat || MAT.concrete);
  },
  // a stamping press: a heavy bed, two columns, the crown on top and the ram half way down over the die
  press(L, S, x, z) {
    L.solid(S, x - 1.2, 0, z - 1.0, x + 1.2, 0.9, z + 1.0, MAT.steel, SURFACE.METAL);
    L.geom(S, x - 1.25, 0.9, z - 1.05, x + 1.25, 0.98, z + 1.05, MAT.hazard);
    for (const sx of [-1, 1]) L.solid(S, x + sx * 1.0 - 0.18, 0.9, z - 0.25, x + sx * 1.0 + 0.18, 4.6, z + 0.25, MAT.toyMint, SURFACE.METAL);
    L.solid(S, x - 1.3, 4.6, z - 0.9, x + 1.3, 5.6, z + 0.9, MAT.toyMint, SURFACE.METAL);
    L.geom(S, x - 0.6, 2.2, z - 0.6, x + 0.6, 2.6, z + 0.6, MAT.steel);
    L.pipeY(S, x, z, 2.6, 4.6, 0.22, MAT.steel);
    L.geom(S, x - 0.5, 0.98, z - 0.5, x + 0.5, 1.15, z + 0.5, MAT.rustIron);
    L.pipeY(S, x + 1.05, z + 0.6, 0.9, 5.6, 0.06, MAT.cable);
  },
  // boxed toys riding a conveyor (along z from z0 to z1 at x)
  boxesOn(L, S, x, z0, z1, step) {
    let k = 0;
    for (let z = z0 + 1; z < z1 - 0.5; z += step, k++) {
      const w = 0.32 + (k % 3) * 0.05, h = 0.26 + (k % 2) * 0.12;
      L.geom(S, x - w / 2, 0.9, z - w / 2, x + w / 2, 0.9 + h, z + w / 2, [MAT.paint, MAT.wood, MAT.toyRed, MAT.toyBlue][k % 4]);
    }
  },
  // a parked forklift facing +z or -z (dir): body, counterweight, cab cage, mast and forks
  forklift(L, S, x, z, dir) {
    L.solid(S, x - 0.65, 0.15, z - 1.0, x + 0.65, 1.2, z + 1.0, MAT.toyYellow, SURFACE.METAL);
    L.geom(S, x - 0.7, 0, z - 0.95, x + 0.7, 0.45, z - 0.55, MAT.rubber); L.geom(S, x - 0.7, 0, z + 0.55, x + 0.7, 0.45, z + 0.95, MAT.rubber);
    L.geom(S, x - 0.62, 1.2, z - dir * 1.0, x + 0.62, 1.55, z - dir * 0.55, MAT.paintMetal);
    for (const sx of [-0.6, 0.6]) for (const sz of [-0.55, 0.45]) L.geom(S, x + sx - 0.03, 1.2, z + sz * dir - 0.03, x + sx + 0.03, 2.3, z + sz * dir + 0.03, MAT.steel);
    L.geom(S, x - 0.65, 2.3, z - 0.6, x + 0.65, 2.36, z + 0.6, MAT.steel);
    const mz = z + dir * 1.05;
    for (const sx of [-0.4, 0.4]) L.geom(S, x + sx - 0.05, 0, mz - 0.05, x + sx + 0.05, 2.8, mz + 0.05, MAT.steel);
    for (const sx of [-0.3, 0.3]) L.geom(S, x + sx - 0.06, 0.05, Math.min(mz, mz + dir * 1.1), x + sx + 0.06, 0.1, Math.max(mz, mz + dir * 1.1), MAT.steel);
  },
  // a wooden pallet with a shrink-wrapped stack of cartons on it
  pallet(L, S, x, z, h) {
    L.geom(S, x - 0.6, 0, z - 0.5, x + 0.6, 0.14, z + 0.5, MAT.wood);
    if (h > 0) L.solid(S, x - 0.55, 0.14, z - 0.45, x + 0.55, 0.14 + h, z + 0.45, MAT.canvas, SURFACE.WOOD);
  },

  // a steel rack of specimen jars along x at z (0.5 deep): three shelves of lidded jars, some holding rose gel
  jarRack(L, S, x0, x1, z, h) {
    const B = L.builders[S];
    for (const px of [x0, x1 - 0.06]) for (const pz of [z - 0.25, z + 0.19]) L.geom(S, px, 0, pz, px + 0.06, h, pz + 0.06, MAT.steel);
    L.solid(S, x0, 0, z - 0.25, x1, h, z + 0.25, MAT.steel, SURFACE.METAL, LAYER.WORLD_STATIC, true);
    let k = 0;
    for (const y of [0.45, 1.15, 1.85]) {
      L.geom(S, x0, y - 0.04, z - 0.25, x1, y, z + 0.25, MAT.steel);
      for (let x = x0 + 0.3; x < x1 - 0.2; x += 0.42, k++) {
        if (k % 7 === 3) continue;                                  // a gap where a jar was taken
        const r = 0.1 + (k % 3) * 0.025, jh = 0.22 + (k % 4) * 0.05, zz = z + ((k % 2) ? 0.07 : -0.07);
        B.cylinder(x, zz, y, y + jh, r, 10, k % 3 === 1 ? MAT.gel : k % 3 ? MAT.plastic : MAT.porcelain);
        B.cylinder(x, zz, y + jh, y + jh + 0.04, r * 0.8, 10, MAT.steel);
      }
    }
  },
  // a bank of steel filing cabinets along x at z (0.6 deep), drawer lines on both faces
  files(L, S, x0, x1, z, h) {
    L.solid(S, x0, 0, z - 0.3, x1, h, z + 0.3, MAT.paintMetal, SURFACE.METAL);
    for (let x = x0 + 0.5; x < x1 - 0.05; x += 0.5) L.geom(S, x - 0.01, 0.02, z - 0.31, x + 0.01, h - 0.02, z + 0.31, MAT.steel);
    for (let y = 0.33; y < h - 0.1; y += 0.33) L.geom(S, x0 + 0.02, y - 0.01, z - 0.31, x1 - 0.02, y + 0.01, z + 0.31, MAT.steel);
  },

  // a yellow hazmat suit hung on a peg on a wall facing -z (the wall face at z): hood and dark visor, the body,
  // empty sleeves ending in black gloves, the legs, a black harness and belt; its boots on the floor under it
  suit(L, S, x, z) {
    const f = z - 0.33;
    L.geom(S, x - 0.03, 2.0, f + 0.1, x + 0.03, 2.08, z, MAT.steel);
    L.geom(S, x - 0.17, 1.68, f + 0.03, x + 0.17, 2.04, z - 0.02, MAT.toyYellow);
    L.geom(S, x - 0.11, 1.74, f, x + 0.11, 1.94, f + 0.03, MAT.rubber);
    L.geom(S, x - 0.24, 1.02, f + 0.02, x + 0.24, 1.7, z - 0.02, MAT.toyYellow);
    for (const sx of [-1, 1]) {
      L.geom(S, x + sx * 0.25 - 0.06, 1.02, f + 0.06, x + sx * 0.25 + 0.06, 1.66, z - 0.06, MAT.toyYellow);
      L.geom(S, x + sx * 0.25 - 0.065, 0.86, f + 0.07, x + sx * 0.25 + 0.065, 1.02, z - 0.07, MAT.rubber);
      L.geom(S, x + sx * 0.115 - 0.085, 0.32, f + 0.05, x + sx * 0.115 + 0.085, 1.04, z - 0.05, MAT.toyYellow);
      L.geom(S, x + sx * 0.12 - 0.07, 0, z - 0.42, x + sx * 0.12 + 0.07, 0.2, z - 0.12, MAT.rubber);
      L.geom(S, x + sx * 0.12 - 0.03, 1.1, f, x + sx * 0.12 + 0.03, 1.68, f + 0.02, MAT.rubber);
    }
    L.geom(S, x - 0.245, 1.1, f - 0.005, x + 0.245, 1.17, z - 0.02, MAT.rubber);
  },

  // a round bar from a to b (static): stair stringers, sloped hand rails, the dome's ribs
  _bm: null,
  beam(L, S, ax, ay, az, bx, by, bz, r, mat) {
    let dx = bx - ax, dy = by - ay, dz = bz - az; const len = Math.hypot(dx, dy, dz); if (len < 1e-4) return;
    dx /= len; dy /= len; dz /= len;
    // u across the bar, w = u x d (the same handedness as the unrotated cylinder)
    let ux, uy, uz; if (Math.abs(dy) < 0.9) { ux = -dz; uy = 0; uz = dx; } else { ux = 1; uy = 0; uz = 0; ux -= dx * dx; uy -= dx * dy; uz -= dx * dz; }
    const ul = Math.hypot(ux, uy, uz); ux /= ul; uy /= ul; uz /= ul;
    const wx = uy * dz - uz * dy, wy = uz * dx - ux * dz, wz = ux * dy - uy * dx;
    const m = this._bm || (this._bm = M4.create());
    m[0] = ux; m[1] = uy; m[2] = uz; m[3] = 0; m[4] = dx; m[5] = dy; m[6] = dz; m[7] = 0;
    m[8] = wx; m[9] = wy; m[10] = wz; m[11] = 0; m[12] = ax; m[13] = ay; m[14] = az; m[15] = 1;
    L.builders[S].cylinder(0, 0, 0, len, r, 8, mat || MAT.steel, m, false);
  },
  // an open steel stair flight running along z from za to zb (either way), rising y0 -> y1: grating treads with
  // striped noses on two stringers; open sides (side: -1 the -x side, 1 the +x side, 0 both) get a sloped hand rail
  // and an unseen barrier so you cannot step off it
  flight(L, S, x0, x1, za, zb, y0, y1, side) {
    const n = Math.ceil((y1 - y0) / 0.3), dz = (zb - za) / n;
    for (let i = 0; i < n; i++) {
      const zA = za + dz * i, zB = za + dz * (i + 1), top = y0 + (y1 - y0) * (i + 1) / n, lo = Math.min(zA, zB), hi = Math.max(zA, zB);
      L.solid(S, x0 + 0.05, top - 0.07, lo, x1 - 0.05, top, hi, MAT.grating, SURFACE.METAL);
      const nz = dz < 0 ? hi - 0.05 : lo; L.geom(S, x0 + 0.05, top - 0.065, nz, x1 - 0.05, top + 0.004, nz + 0.05, MAT.hazard);
    }
    for (const x of [x0 + 0.04, x1 - 0.04]) this.beam(L, S, x, y0 - 0.15, za, x, y1 - 0.15, zb, 0.07, MAT.steel);
    for (const sd of side ? [side] : [-1, 1]) {
      const x = sd < 0 ? x0 + 0.04 : x1 - 0.04;
      this.beam(L, S, x, y0 + 1.0, za, x, y1 + 1.0, zb, 0.025, MAT.hazard);
      this.beam(L, S, x, y0 + 0.5, za, x, y1 + 0.5, zb, 0.018, MAT.steel);
      for (let i = 0; i <= n; i += 4) { const z = za + dz * i, y = y0 + (y1 - y0) * i / n; L.geom(S, x - 0.025, y, z - 0.025, x + 0.025, y + 1.0, z + 0.025, MAT.steel); }
      L.solid(S, x - 0.06, Math.min(y0, y1), Math.min(za, zb), x + 0.06, Math.max(y0, y1) + 1.1, Math.max(za, zb), MAT.steel, SURFACE.METAL, LAYER.WORLD_STATIC, true);
    }
  },
  // a grating landing at y with four legs down to the floor
  landing(L, S, x0, z0, x1, z1, y) {
    L.catwalk(S, x0, z0, x1, z1, y);
    for (const x of [x0 + 0.12, x1 - 0.12]) for (const z of [z0 + 0.12, z1 - 0.12]) L.pipeY(S, x, z, 0, y - 0.24, 0.09, MAT.steel);
  },

  // a box from a to b of width w (across, level) and thickness t (static): a slide's chute, a ramp
  slab(L, S, ax, ay, az, bx, by, bz, w, t, mat) {
    let dx = bx - ax, dy = by - ay, dz = bz - az; const len = Math.hypot(dx, dy, dz); dx /= len; dy /= len; dz /= len;
    let ux = -dz, uy = 0, uz = dx; const ul = Math.hypot(ux, uz) || 1; ux /= ul; uz /= ul;
    const wx = uy * dz - uz * dy, wy = uz * dx - ux * dz, wz = ux * dy - uy * dx, m = this._bm || (this._bm = M4.create());
    m[3] = 0; m[7] = 0; m[11] = 0; m[15] = 1;
    m[0] = ux; m[1] = uy; m[2] = uz; m[4] = dx; m[5] = dy; m[6] = dz; m[8] = wx; m[9] = wy; m[10] = wz; m[12] = ax; m[13] = ay; m[14] = az;
    L.builders[S].box(-w / 2, 0, -t / 2, w / 2, len, t / 2, mat, m);
  },
  // a child's bed with its head against a wall: head at x (the wall side), running dir (+1 / -1) along x,
  // centred on z; a steel frame, mattress, pillow, a blanket in one of the toy colours, head and foot boards
  bed(L, S, x, z, dir, k) {
    const x0 = Math.min(x, x + dir * 2.0), x1 = Math.max(x, x + dir * 2.0), hx = x + dir * 0.06;
    L.solid(S, x0, 0.3, z - 0.48, x1, 0.45, z + 0.48, MAT.rustIron, SURFACE.METAL);
    for (const px of [x0 + 0.05, x1 - 0.1]) for (const pz of [z - 0.45, z + 0.4]) L.geom(S, px, 0, pz, px + 0.05, 0.3, pz + 0.05, MAT.steel);
    L.geom(S, x0 + 0.05, 0.45, z - 0.44, x1 - 0.05, 0.6, z + 0.44, MAT.clothCream);
    L.geom(S, Math.min(hx, hx + dir * 0.45), 0.6, z - 0.32, Math.max(hx, hx + dir * 0.45), 0.72, z + 0.32, MAT.clothCream);
    const bx = x + dir * 0.75, bx2 = x + dir * 2.02;
    L.geom(S, Math.min(bx, bx2), 0.44, z - 0.47, Math.max(bx, bx2), 0.64, z + 0.47, [MAT.toyBlue, MAT.toyRed, MAT.toyMint, MAT.clothWine, MAT.toyPurple, MAT.toyYellow, MAT.clothTeal][k % 7]);
    L.geom(S, Math.min(x, x + dir * 0.06), 0, z - 0.5, Math.max(x, x + dir * 0.06), 1.15, z + 0.5, MAT.wood);
    L.geom(S, Math.min(x + dir * 2.0, x + dir * 2.06), 0, z - 0.5, Math.max(x + dir * 2.0, x + dir * 2.06), 0.8, z + 0.5, MAT.wood);
  },
  // a toy-block playhouse (2.6 square) with a pyramid roof; its door faces (fx, fz)
  playhouse(L, S, x, z, fx, fz, wall, roof) {
    const h = 2.2, a = 1.3, t = 0.12;
    const side = (nx, nz) => {
      const door = nx === fx && nz === fz;
      if (nx) { const wx = x + nx * a; if (!door) L.solid(S, Math.min(wx, wx - nx * t), 0, z - a, Math.max(wx, wx - nx * t), h, z + a, wall); else { L.solid(S, Math.min(wx, wx - nx * t), 0, z - a, Math.max(wx, wx - nx * t), h, z - 0.45, wall); L.solid(S, Math.min(wx, wx - nx * t), 0, z + 0.45, Math.max(wx, wx - nx * t), h, z + a, wall); L.solid(S, Math.min(wx, wx - nx * t), 1.6, z - 0.45, Math.max(wx, wx - nx * t), h, z + 0.45, wall); } }
      else { const wz = z + nz * a; if (!door) L.solid(S, x - a, 0, Math.min(wz, wz - nz * t), x + a, h, Math.max(wz, wz - nz * t), wall); else { L.solid(S, x - a, 0, Math.min(wz, wz - nz * t), x - 0.45, h, Math.max(wz, wz - nz * t), wall); L.solid(S, x + 0.45, 0, Math.min(wz, wz - nz * t), x + a, h, Math.max(wz, wz - nz * t), wall); L.solid(S, x - 0.45, 1.6, Math.min(wz, wz - nz * t), x + 0.45, h, Math.max(wz, wz - nz * t), wall); } }
    };
    side(1, 0); side(-1, 0); side(0, 1); side(0, -1);
    const m = M4.create(); M4.compose(m, x, 0, z, Math.PI / 4, 0, 0, 1, 1, 1);
    L.builders[S].cone(0, 0, h, h + 1.4, a * 1.414 + 0.25, 4, roof, m);
    L.geom(S, x - a - 0.02, h - 0.12, z - a - 0.02, x + a + 0.02, h, z + a + 0.02, MAT.wood);
  },

  // ---------------------------------------------------------------- 2: THE PRODUCTION FLOOR
  // Box x -26..26, z -110..-52, 12 m high; you arrive at the north wall and leave from the south.
  //   THE LOADING BAY (north): pallets and crate stacks, the foreman's office in the north-east corner (desk,
  //     lockers to hide in, a set showing static, a window you can crack).
  //   THE CONVEYOR HALL: two long belts of boxed toys running south, stamping presses beside them, the winding
  //     machines down the middle, hoppers, pipes overhead; stairs up the west wall to a catwalk that runs the
  //     length of the hall, a bridge across it to the east catwalk (and a lost toy at the far end).
  //   DISPATCH (south, through two gaps in the divider wall): racks of boxed stock, packing tables, a forklift,
  //     and the freight lift with its empty breaker.
  L2(L, S) {
    // the loading bay
    for (const [x, z, n] of [[-19, -55.5, 2], [-17.6, -55.7, 1], [-19.2, -57.1, 3], [-12.5, -56, 1]]) L.crate(S, x, z, 1.2, n);
    for (const [x, z, h] of [[-8, -56.5, 1.3], [-8, -58, 0.9], [6.5, -56.2, 1.5], [8, -56.2, 0.8]]) this.pallet(L, S, x, z, h);
    L.geom(S, -24, 0.005, -61.9, 24, 0.012, -61.7, MAT.hazard);
    // the foreman's office: a block room against the north-east corner, a door in its west wall and a window
    // onto the hall; a desk, two lockers, a set and a shelf of ledgers
    const OX = 16;
    this.wallZ(L, S, -61, -52, OX, 3.2, [[-58.4, -57.0, 2.2]], MAT.paint);
    this.wallX(L, S, OX, 26, -61, 3.2, [[19.5, 22.5, 3.2]], MAT.paint);
    L.solid(S, 19.5, 0, -61.15, 22.5, 1.0, -60.85, MAT.paint);
    L.solid(S, 19.5, 2.4, -61.15, 22.5, 3.2, -60.85, MAT.paint);
    L.breakable(S, 19.5, 1.0, -61.06, 22.5, 2.4, -60.94, 'glass');
    L.solid(S, OX - 0.15, 3.2, -61.15, 26, 3.4, -52, MAT.steel);
    L.desk(S, 21, -59.6); L.locker(S, 25.4, -54.2, Math.PI / 2); L.locker(S, 25.4, -55.2, Math.PI / 2);
    L.shelf(S, 16.3, -53.0, 19.5, -52.3, 2.4);
    L.screen(S, 25.42, 1.8, -58.6, Math.PI / 2, 0.8, 0); L.geom(S, 25.2, 1.74, -58.95, 25.9, 1.8, -58.25, MAT.steel);
    L.light(S, 21, 3.0, -56.5, [1.0, 0.78, 0.5], 1.6, 7, 1, 'none', 0.3);
    // the conveyor hall: two belts, their loads, presses, the winding machines, hoppers
    L.conveyor(S, -9.2, -90, -7.8, -64); L.conveyor(S, 7.8, -90, 9.2, -64);
    this.boxesOn(L, S, -8.5, -90, -64, 2.3); this.boxesOn(L, S, 8.5, -90, -64, 2.7);
    for (const [x, z] of [[-13.5, -68], [-13.5, -81], [13.5, -72], [13.5, -85]]) this.press(L, S, x, z);
    L.spoolMachine(S, -3.4, -71); L.spoolMachine(S, 3.4, -83);
    L.tank(S, -19.5, -85, 1.3, 4.6); L.tank(S, 19, -68, 1.3, 4.6);
    for (const z of [-70, -86]) L.pipeX(S, -26, 26, 9.6, z, 0.24);
    for (const x of [-20, 20]) L.pipeZ(S, -110, -52, 9.1, x, 0.18, MAT.steel);
    for (const [x, z] of [[-19.5, -85], [19, -68]]) L.pipeY(S, x, z, 4.8, 9.6, 0.16);
    // the west stairs, the catwalks and the bridge between them (y 4)
    const CY = 4;
    L.stairs(S, -22.4, -21.0, -55, -62.5, 0, CY);
    L.catwalk(S, -25.75, -90, -22.4, -62.5, CY); L.catwalk(S, -22.4, -64.5, -21.0, -62.5, CY);
    L.catwalk(S, 22.4, -90, 25.75, -62.5, CY);
    L.catwalk(S, -22.4, -77, 22.4, -75.4, CY);
    L.rail(S, -22.4, -90, -22.4, -77, CY); L.rail(S, -22.4, -75.4, -22.4, -64.5, CY);
    L.rail(S, -22.4, -64.5, -21.0, -64.5, CY); L.rail(S, -21.0, -64.5, -21.0, -62.6, CY);
    L.rail(S, 22.4, -90, 22.4, -77, CY); L.rail(S, 22.4, -75.4, 22.4, -62.5, CY);
    L.rail(S, -22.4, -77, 22.4, -77, CY); L.rail(S, -22.4, -75.4, 22.4, -75.4, CY);
    L.rail(S, -25.75, -90, -22.4, -90, CY); L.rail(S, -25.75, -62.5, -22.4, -62.5, CY); L.rail(S, 22.4, -90, 25.75, -90, CY); L.rail(S, 22.4, -62.5, 25.75, -62.5, CY);
    // hangers holding the bridge up off the roof
    for (const x of [-14, -4, 6, 16]) for (const z of [-77, -75.4]) L.pipeY(S, x, z, CY, 12, 0.03, MAT.steel);
    L.crate(S, -24.5, -86.5, 0.9, 1);
    PICKUP_SPOTS.push({ kind: 'collect', c: 40, label: 'TIN WIND-UP MOUSE', sector: S, pos: [24.1, CY + 0.02, -88.8] });
    // the divider wall to DISPATCH, two wide gaps through it and a sign over each
    this.wallX(L, S, -26, 26, -92, 6, [[-14, -8, 3.4], [8, 14, 3.4]]);
    for (const x of [-11, 11]) L.geom(S, x - 1.4, 3.7, -91.8, x + 1.4, 4.3, -91.74, MAT.toyYellow);
    // dispatch: racks of stock on the west, packing tables and a forklift on the east
    for (const z of [-96.5, -100.5, -104.5]) L.shelf(S, -22, z - 0.8, -13.5, z, 3.2);
    L.desk(S, 14, -97.5, true); L.desk(S, 14, -101, true);
    for (const [x, z] of [[13.6, -97.6], [14.4, -101.2]]) L.geom(S, x - 0.3, 0.95, z - 0.2, x + 0.3, 1.25, z + 0.2, MAT.canvas);
    this.forklift(L, S, 20.5, -104, -1);
    for (const [x, z, h] of [[18, -97, 1.2], [19.4, -97, 0.6], [-9, -106.5, 1.4], [-10.5, -106.5, 0.7]]) this.pallet(L, S, x, z, h);
    // work lamps: sodium cages hung low over every machine, the racks, the tables and along the bridge
    const SOD = [1.0, 0.68, 0.36];
    for (const [x, z] of [[-13.5, -68], [-13.5, -81], [13.5, -72], [13.5, -85], [-3.4, -71], [3.4, -83]]) L.light(S, x, 6.2, z, SOD, 2.2, 10, 0, 'cage', 0.35);
    for (const x of [-15, 0, 15]) L.light(S, x, CY + 2.4, -76.2, [1.0, 0.8, 0.55], 1.4, 7, x === 0 ? 2 : 0, 'cage', 0.3);
    for (const [x, z] of [[-18, -98.5], [-18, -102.5], [16, -99], [16, -105]]) L.light(S, x, 4.0, z, SOD, 2.0, 9, 0, 'cage', 0.3);
    L.light(S, -11, 3.0, -94, [1.0, 0.7, 0.4], 1.6, 9, 0, 'cage', 0.3);
    L.light(S, 11, 3.0, -94, [1.0, 0.7, 0.4], 1.6, 9, 2, 'cage', 0.3);
    L.light(S, 0, 2.8, -86, [1.0, 0.72, 0.42], 1.8, 10, 0, 'cage', 0.3);
  },
  // ---------------------------------------------------------------- 3: THE LOWER LAB CORRIDORS
  // Box x -16..16, z -170..-122, 4.5 m high; one floor of white-tiled lab. You arrive in the north lobby and the
  // lift out is in the south lobby; a long corridor runs between them with three rooms off each side:
  //   west  SPECIMEN STORE (racks of jars, cold cabinets) / OBSERVATION (a booth looking through a window into
  //         the interrogation cell: crack the window with PRESSURE and climb through) / RECORDS (filing banks)
  //   east  THE TEST CAPSULE (through a decontamination airlock: the barred chamber they tested him in, its
  //         cables, transformer and console - 64_lowerlab.js runs both scenes) / SURGERY / STAFF OFFICE (lockers, desks, a vending machine)
  // The east walls of SURGERY and the STAFF OFFICE are left bare for ElementKit's stores.
  L3(L, S) {
    const H = 4.5, CW = 2.5, B = L.builders[S];
    // the lobbies' walls and the corridor
    this.wallX(L, S, -16, 16, -128, H, [[-CW + 0.15, CW - 0.15, 3.0]], MAT.porcelain);
    this.wallX(L, S, -16, 16, -164, H, [[-CW + 0.15, CW - 0.15, 3.0]], MAT.porcelain);
    this.wallZ(L, S, -164, -128, -CW, H, [[-133.4, -132.0, 2.4], [-143.4, -142.0, 2.4], [-157.4, -156.0, 2.4]], MAT.porcelain);
    this.wallZ(L, S, -164, -128, CW, H, [[-139.2, -137.8, 2.4], [-147.4, -146.0, 2.4], [-157.4, -156.0, 2.4]], MAT.porcelain);
    for (const z of [-140, -152]) { this.wallX(L, S, -16, -CW - 0.15, z, H, [], MAT.porcelain); this.wallX(L, S, CW + 0.15, 16, z, H, [], MAT.porcelain); }
    L.geom(S, -CW + 0.15, 0.004, -164, CW - 0.15, 0.012, -128, MAT.porcelain);
    for (const x of [-1.9, 1.9]) L.pipeZ(S, -164, -128, 4.1, x, 0.07, MAT.steel);
    L.geom(S, -1.6, 3.96, -164, -1.0, 4.0, -128, MAT.grating);
    for (const z of [-131, -138.5, -146, -153.5, -161]) L.tube(S, 0, 4.5, z, false, z === -146 ? 2 : 0);
    // the corridor: a gurney left against the wall, a wall set, drag marks of rose gel from the capsule room
    // to the lift
    L.solid(S, 1.45, 0, -151.6, 2.3, 0.72, -149.4, MAT.steel, SURFACE.METAL);
    L.geom(S, 1.5, 0.72, -151.55, 2.25, 0.86, -149.45, MAT.porcelain);
    L.screen(S, -CW + 0.54, 2.3, -149.5, -Math.PI / 2, 0.7, 2); L.geom(S, -CW + 0.15, 2.25, -149.8, -CW + 0.72, 2.3, -149.2, MAT.steel);
    for (let z = -139.5, k = 0; z > -164; z -= 1.7, k++) L.geom(S, 0.7 - (k % 3) * 0.35, 0.013, z - 0.6, 1.0 - (k % 3) * 0.35 + 0.12, 0.016, z, MAT.gel);

    // the north lobby: benches, a water cooler, the reception counter and its set
    for (const x of [-12.5, -9.5]) { L.solid(S, x - 1.2, 0, -123.0, x + 1.2, 0.45, -122.5, MAT.wood, SURFACE.WOOD); L.geom(S, x - 1.2, 0.45, -122.5, x + 1.2, 1.0, -122.35, MAT.wood); }
    L.solid(S, -15.6, 0, -127.6, -15.1, 1.0, -127.1, MAT.porcelain); B.cylinder(-15.35, -127.35, 1.0, 1.42, 0.16, 12, MAT.porcelain);
    L.solid(S, 7, 0, -126.0, 12.5, 1.05, -125.4, MAT.wood, SURFACE.WOOD); L.solid(S, 12.5, 0, -126.0, 13.1, 1.05, -123.4, MAT.wood, SURFACE.WOOD);
    L.geom(S, 6.95, 1.05, -126.05, 13.15, 1.1, -125.35, MAT.porcelain);
    L.screen(S, 9.5, 1.35, -125.55, 0, 0.45, 1);
    L.geom(S, -2.2, 3.15, -127.84, 2.2, 3.7, -127.8, MAT.toyYellow);

    // a storage loft over the west end of the lobby, its ladder long gone: gel from a split pipe pours down over the
    // end of it (GelWorks), and that is the only way up
    L.catwalk(S, -14.6, -127.85, -7.6, -126.4, 2.3); L.rail(S, -14.6, -126.4, -7.6, -126.4, 2.3); L.rail(S, -14.6, -127.85, -14.6, -126.4, 2.3);
    for (const x of [-14.5, -11.1, -7.8]) L.pipeY(S, x, -126.5, 0, 2.1, 0.05, MAT.steel);
    for (const [x, w, h, m] of [[-12.6, 0.5, 0.42, MAT.wood], [-11.9, 0.36, 0.3, MAT.canvas], [-10.2, 0.6, 0.5, MAT.wood], [-14.0, 0.4, 0.34, MAT.paintMetal]]) L.geom(S, x - w / 2, 2.3, -127.8, x + w / 2, 2.3 + h, -127.4, m);

    // SPECIMEN STORE (west, z -140..-128): two racks of jars, cold cabinets on the west wall, a tank in the corner
    this.jarRack(L, S, -13.6, -6.2, -131.6, 2.4); this.jarRack(L, S, -13.6, -6.2, -136.0, 2.4);
    for (let z = -129.4; z > -138.5; z -= 1.1) {
      L.solid(S, -15.85, 0, z - 0.5, -15.1, 2.2, z + 0.5, MAT.steel, SURFACE.METAL);
      L.geom(S, -15.12, 0.2, z - 0.42, -15.08, 2.0, z + 0.42, MAT.porcelain);
      L.geom(S, -15.1, 1.75, z - 0.08, -15.06, 1.85, z + 0.08, MAT.lens);
    }
    L.tank(S, -14.6, -139.0, 0.7, 2.6);
    L.solid(S, -6.0, 0, -139.6, -4.0, 0.9, -138.8, MAT.steel, SURFACE.METAL);
    L.geom(S, -5.6, 0.9, -139.4, -4.9, 1.02, -139.0, MAT.furBlue); L.geom(S, -4.8, 0.9, -139.3, -4.3, 0.92, -138.9, MAT.gel);
    L.light(S, -9.9, 1.4, -133.8, [1.0, 0.45, 0.6], 0.9, 4, 0, 'none', 0.2);

    // OBSERVATION (west, z -152..-140): the booth (x -8.5..-2.5) and, through the window, the interrogation cell
    const GX = -8.5;
    L.solid(S, GX - 0.15, 0, -152, GX + 0.15, H, -151.6, MAT.porcelain);
    L.solid(S, GX - 0.15, 2.2, -151.6, GX + 0.15, H, -150.4, MAT.porcelain);
    L.solid(S, GX - 0.15, 0, -150.4, GX + 0.15, H, -149.4, MAT.porcelain);
    L.solid(S, GX - 0.15, 0, -149.4, GX + 0.15, 0.8, -142.4, MAT.porcelain);
    L.solid(S, GX - 0.15, 2.3, -149.4, GX + 0.15, H, -142.4, MAT.porcelain);
    L.solid(S, GX - 0.15, 0, -142.4, GX + 0.15, H, -140, MAT.porcelain);
    L.breakable(S, GX - 0.06, 0.8, -149.4, GX + 0.06, 2.3, -142.4, 'glass');
    // (the cell's own door is steel, bolted from the cell side: only the window gets you in - LowerLab draws it)
    // the booth's console under the south half of the window: screens, a microphone, two chairs
    L.solid(S, GX + 0.15, 0, -149.3, GX + 0.95, 0.8, -146.6, MAT.paintMetal, SURFACE.METAL);
    L.geom(S, GX + 0.15, 0.8, -149.3, GX + 1.0, 0.84, -146.6, MAT.rubber);
    L.screen(S, GX + 0.42, 0.84, -148.75, -Math.PI / 2 + 0.12, 0.42, 4); L.screen(S, GX + 0.42, 0.84, -147.3, -Math.PI / 2 - 0.12, 0.42, 0);
    L.pipeY(S, GX + 0.6, -148.0, 0.84, 1.15, 0.012, MAT.steel); B.cylinder(GX + 0.6, -148.0, 1.15, 1.22, 0.03, 8, MAT.rubber);
    for (const z of [-148.6, -147.2]) { L.solid(S, GX + 1.25, 0, z - 0.25, GX + 1.75, 0.48, z + 0.25, MAT.rubber); L.geom(S, GX + 1.7, 0.48, z - 0.25, GX + 1.78, 1.0, z + 0.25, MAT.rubber); }
    L.light(S, -5.5, 3.2, -146, [0.62, 0.8, 0.95], 1.2, 6, 0, 'none', 0.25);
    // the cell: a bare concrete box with one lamp. Poured walls with the marks of the shuttering in them, beams
    // overhead, pipes, three vents in the ceiling (the one behind him is LowerLab's: its grate moves), a drain
    L.geom(S, -15.85, 0.0, -151.85, -8.65, 0.012, -140.15, MAT.concrete);
    L.geom(S, -15.86, 0.012, -151.85, -15.78, H, -140.15, MAT.concrete); L.geom(S, -15.78, 0.012, -140.23, -8.65, H, -140.14, MAT.concrete); L.geom(S, -15.78, 0.012, -151.86, -10.0, H, -151.77, MAT.concrete);
    for (let z = -149.6; z < -141; z += 2.4) { L.geom(S, -15.79, 0.012, z - 0.012, -15.765, H, z + 0.012, MAT.canvas); for (const y of [0.6, 1.9, 3.2]) L.geom(S, -15.79, y, z + 0.5, -15.768, y + 0.05, z + 0.55, MAT.canvas); }
    for (const y of [1.25, 2.55, 3.75]) L.geom(S, -15.79, y, -151.8, -15.766, y + 0.012, -140.2, MAT.canvas);
    for (const z of [-150.2, -141.8]) L.geom(S, -15.8, H - 0.42, z - 0.17, -8.65, H, z + 0.17, MAT.concrete);
    L.geom(S, -12.0, H - 0.34, -151.8, -11.7, H, -140.2, MAT.concrete);
    for (const [x, r, m] of [[-15.45, 0.13, MAT.rustIron], [-15.1, 0.08, MAT.steel], [-9.3, 0.1, MAT.rustIron]]) { L.pipeZ(S, -151.7, -140.2, 4.05 - r, x, r, m); for (const z of [-150, -146.6, -143.2]) L.pipeZ(S, z - 0.05, z + 0.05, 4.05 - r, x, r + 0.03, MAT.rustIron); }
    L.pipeY(S, -15.45, -150.9, 0.01, 3.95, 0.11, MAT.rustIron); L.pipeY(S, -15.1, -141.0, 0.01, 4.0, 0.07, MAT.steel); B.torus(-15.1, 1.35, -141.0, 0.15, 0.02, 14, 6, MAT.rustIron);
    for (const [x, z] of LAB.vents.slice(1)) {
      L.geom(S, x - 0.55, H - 0.02, z - 0.55, x + 0.55, H - 0.005, z + 0.55, MAT.screen);
      for (const s of [-1, 1]) { L.geom(S, x + s * 0.56 - 0.05, H - 0.07, z - 0.6, x + s * 0.56 + 0.05, H, z + 0.6, MAT.rustIron); L.geom(S, x - 0.6, H - 0.07, z + s * 0.56 - 0.05, x + 0.6, H, z + s * 0.56 + 0.05, MAT.rustIron); }
      for (let i = -3; i <= 3; i++) L.geom(S, x + i * 0.15 - 0.03, H - 0.05, z - 0.52, x + i * 0.15 + 0.03, H - 0.035, z + 0.52, MAT.grating);
    }
    L.geom(S, -11.35, 0.012, -144.75, -10.85, 0.02, -144.25, MAT.screen); for (let i = 0; i < 5; i++) L.geom(S, -11.33 + i * 0.1, 0.018, -144.75, -11.29 + i * 0.1, 0.03, -144.25, MAT.rustIron);
    // the lamp: one long halogen in a steel reflector, straight over him
    L.pipeY(S, LAB.spot[0], LAB.spot[1], 2.66, H, 0.012, MAT.cable); L.geom(S, LAB.spot[0] - 0.1, 2.58, LAB.spot[1] - 0.24, LAB.spot[0] + 0.1, 2.66, LAB.spot[1] + 0.24, MAT.paintMetal);
    for (const s of [-1, 1]) L.geom(S, LAB.spot[0] + s * 0.13 - 0.03, 2.5, LAB.spot[1] - 0.24, LAB.spot[0] + s * 0.13 + 0.03, 2.6, LAB.spot[1] + 0.24, MAT.paintMetal);
    LowerLab.lamp = L.light(S, LAB.spot[0], 2.44, LAB.spot[1], [1.0, 0.93, 0.8], 2.4, 5, 1, 'none', 0.5);
    PICKUP_SPOTS.push({ kind: 'collect', c: 41, label: 'CLOCKWORK OWL', sector: S, pos: [-14.7, 0.45, -150.6] });

    // RECORDS (west, z -164..-152): banks of filing cabinets, a clerk's desk, files spilled across the floor
    for (const z of [-154.8, -158.4]) this.files(L, S, -14.6, -6.8, z, 1.32);
    this.files(L, S, -15.8, -13.4, -161.4, 1.32);
    L.shelf(S, -15.75, -163.7, -10.5, -163.0, 2.6);
    L.desk(S, -5.6, -162.6); L.solid(S, -5.85, 0, -161.95, -5.35, 0.46, -161.45, MAT.rubber);
    for (const [x, z, w] of [[-8.0, -156.6, 0.3], [-9.1, -156.4, 0.22], [-6.6, -160.1, 0.3], [-10.4, -160.4, 0.26], [-12.2, -156.9, 0.24]]) L.geom(S, x - w, 0.005, z - w * 0.7, x + w, 0.012, z + w * 0.7, MAT.canvas);
    L.light(S, -5.6, 1.6, -162.6, [1.0, 0.85, 0.6], 0.9, 4, 0, 'none', 0.25);

    // THE TEST CAPSULE (east, z -140..-128), through the decontamination airlock in its south-west corner
    const AX = 6.0, AZ = -134.6;
    this.wallX(L, S, CW + 0.15, AX + 0.15, AZ, H, [], MAT.porcelain);
    this.wallZ(L, S, -139.85, AZ + 0.15, AX, H, [[-136.4, -135.1, 2.4]], MAT.porcelain);
    for (let z = -139.6; z < AZ - 0.2; z += 0.5) L.geom(S, CW + 0.2, 0.006, z, AX - 0.2, 0.012, z + 0.25, MAT.hazard);
    L.geom(S, CW + 0.9, 0.013, -137.9, CW + 2.5, 0.02, -136.3, MAT.grating);
    for (const [x, z] of [[3.4, -138.8], [5.1, -138.8], [4.25, -136.0]]) { L.pipeY(S, x, z, 2.9, H, 0.03, MAT.steel); B.cylinder(x, z, 2.8, 2.9, 0.09, 10, MAT.steel); }
    L.pipeX(S, CW + 0.2, AX - 0.2, 4.2, -138.8, 0.04, MAT.steel);
    L.light(S, 4.25, 3.6, -137.0, [1.0, 0.62, 0.2], 1.1, 4, 0, 'cage', 0.3);
    // the capsule: a low steel plate, a ring of bars 4.2 m across and nearly as high as the room - big enough for
    // what he had become by the end - with a doorway in its south side; the leaves that shut it, the crown of coils
    // over it, the supper bell inside it and the hatch in the ceiling are LowerLab's (they move)
    const [KX, KZ, KR] = LAB.K, KA = LAB.gap;
    B.cylinder(KX, KZ, 0, 0.05, KR + 0.35, 32, MAT.steel); B.cylinder(KX, KZ, 0.05, 0.055, KR + 0.28, 32, MAT.hazard); B.cylinder(KX, KZ, 0.055, 0.06, KR + 0.12, 32, MAT.steel);
    B.cylinder(KX, KZ, 0.06, 0.066, 1.25, 24, MAT.burnt); B.cylinder(KX, KZ, 0.066, 0.07, 0.55, 20, MAT.grating);
    const bars = [];
    for (let i = 0; i <= 26; i++) bars.push(-Math.PI / 2 + KA + i / 26 * (Math.PI * 2 - KA * 2));
    const bm = M4.create(), ring = (y, a0, a1, r) => {
      const x0 = KX + Math.cos(a0) * KR, z0 = KZ + Math.sin(a0) * KR, x1 = KX + Math.cos(a1) * KR, z1 = KZ + Math.sin(a1) * KR;
      M4.compose(bm, x0, y, z0, Math.atan2(x1 - x0, z1 - z0), Math.PI / 2, 0, 1, 1, 1); B.cylinder(0, 0, 0, Math.hypot(x1 - x0, z1 - z0), r, 8, MAT.steel, bm, false);
    };
    bars.forEach((a, i) => {
      const bx = KX + Math.cos(a) * KR, bz = KZ + Math.sin(a) * KR, end = i === 0 || i === 26;
      L.pipeY(S, bx, bz, 0.05, 3.95, end ? 0.055 : 0.03, MAT.steel);
      L.solid(S, bx - 0.13, 0, bz - 0.13, bx + 0.13, 3.95, bz + 0.13, MAT.steel, SURFACE.METAL, LAYER.WORLD_STATIC, true);
      if (i) for (const y of [0.35, 1.5, 2.75]) ring(y, bars[i - 1], a, 0.032);
    });
    B.cylinder(KX, KZ, 4.3, H, 0.55, 14, MAT.steel);
    for (const a of [0.4, 2.3, 4.1]) L.pipeY(S, KX + Math.cos(a) * 1.5, KZ + Math.sin(a) * 1.5, 4.28, H, 0.09, MAT.cable);
    // transformer and cables
    L.solid(S, 14.0, 0, -130.0, 15.85, 2.6, -128.2, MAT.toyMint, SURFACE.METAL);
    L.geom(S, 13.96, 2.0, -129.9, 14.0, 2.3, -128.3, MAT.hazard);
    for (const z of [-129.6, -128.9]) B.cylinder(14.9, z, 2.6, 3.1, 0.16, 12, MAT.porcelain);
    for (const [x0, z0, x1, z1] of [[13.9, -129.2, KX + 1.6, KZ + 1.6], [KX - 1.6, KZ + 1.6, 8.2, -128.9]]) {
      const n = 6;
      for (let k = 0; k < n; k++) { const ax = x0 + (x1 - x0) * k / n, az = z0 + (z1 - z0) * k / n, bx = x0 + (x1 - x0) * (k + 1) / n, bz = z0 + (z1 - z0) * (k + 1) / n; L.geom(S, Math.min(ax, bx) - 0.07, 0, Math.min(az, bz) - 0.07, Math.max(ax, bx) + 0.07, 0.12, Math.max(az, bz) + 0.07, MAT.cable); }
    }
    // three yellow hazmat suits hung by the airlock (black gloves, harness, a dark visor), their boots under them
    for (const x of [3.3, 4.2, 5.1]) this.suit(L, S, x, -128.15);
    // the console along the north wall: a desk of dials and two sets, a card slot; beside it the panel with the big
    // red lever
    L.solid(S, 6.4, 0, -129.0, 10.4, 0.95, -128.15, MAT.paintMetal, SURFACE.METAL);
    L.geom(S, 6.4, 0.95, -129.0, 10.4, 1.15, -128.4, MAT.steel);
    for (let x = 6.7; x < 10.2; x += 0.35) L.geom(S, x - 0.06, 1.0, -129.03, x + 0.06, 1.1, -128.99, (x * 10 | 0) % 3 ? MAT.lens : MAT.screen);
    L.screen(S, 7.3, 1.15, -128.5, 0.1, 0.6, 4); L.screen(S, 9.6, 1.15, -128.5, -0.1, 0.6, 5);
    L.solid(S, 10.5, 0, -128.42, 11.7, 2.35, -128.15, MAT.paintMetal, SURFACE.METAL);
    L.geom(S, 10.46, 0, -128.44, 11.74, 0.2, -128.42, MAT.hazard); L.geom(S, 10.62, 0.75, -128.44, 11.58, 1.75, -128.42, MAT.steel);
    LowerLab.build(L, S);

    // SURGERY (east, z -152..-140): the table under its lamp, a trolley, a drip stand, glass cabinets, a sink
    L.solid(S, 8.25, 0, -146.9, 8.75, 0.82, -146.5, MAT.steel, SURFACE.METAL);
    L.solid(S, 7.4, 0.82, -147.05, 9.6, 0.94, -146.35, MAT.porcelain, SURFACE.METAL);
    for (const x of [7.9, 9.1]) L.geom(S, x - 0.06, 0.94, -147.07, x + 0.06, 0.97, -146.33, MAT.rubber);
    L.pipeY(S, 8.5, -146.7, 2.75, H, 0.04, MAT.steel); B.cylinder(8.5, -146.7, 2.6, 2.75, 0.45, 18, MAT.porcelain);
    L.light(S, 8.5, 2.5, -146.7, [0.95, 0.97, 1.0], 2.4, 5, 0, 'none', 0.3);
    L.solid(S, 10.3, 0, -145.6, 11.1, 0.9, -145.1, MAT.steel, SURFACE.METAL);
    for (const x of [10.45, 10.65, 10.85]) L.geom(S, x, 0.9, -145.45, x + 0.12, 0.92, -145.25, MAT.steel);
    L.pipeY(S, 6.9, -145.4, 0, 1.9, 0.015, MAT.steel); L.geom(S, 6.8, 1.6, -145.45, 7.0, 1.85, -145.35, MAT.porcelain);
    for (let x = 3.6; x < 9.6; x += 1.5) { L.solid(S, x, 0, -151.85, x + 1.4, 2.2, -151.35, MAT.porcelain); L.geom(S, x + 0.08, 1.0, -151.37, x + 1.32, 2.1, -151.33, MAT.screen); }
    L.solid(S, CW + 0.15, 0.8, -142.9, 3.4, 0.95, -141.7, MAT.porcelain); L.pipeY(S, 2.95, -142.3, 0.95, 1.3, 0.02, MAT.steel);

    // STAFF OFFICE (east, z -164..-152): lockers to hide in, desks, a coffee corner, a vending machine
    for (const x of [4.0, 4.85, 5.7, 6.55]) L.locker(S, x, -163.55, Math.PI);
    L.desk(S, 8.4, -155.4); L.desk(S, 8.4, -159.4);
    for (const z of [-154.6, -158.6]) L.solid(S, 8.15, 0, z, 8.65, 0.46, z + 0.5, MAT.rubber);
    L.solid(S, CW + 0.15, 0, -153.4, 3.4, 0.95, -152.15, MAT.wood, SURFACE.WOOD); B.cylinder(3.0, -152.7, 0.95, 1.35, 0.12, 10, MAT.paintMetal);
    L.solid(S, 9.4, 0, -163.85, 10.6, 1.95, -163.0, MAT.paintMetal, SURFACE.METAL); L.geom(S, 9.5, 0.8, -163.02, 10.5, 1.85, -162.98, MAT.screen);
    L.screen(S, CW + 0.46, 2.2, -160.0, -Math.PI / 2, 0.55, 3); L.geom(S, CW + 0.15, 2.15, -160.25, CW + 0.62, 2.2, -159.75, MAT.steel);

    // the south lobby: benches facing the lift, the line you wait behind
    for (const x of [-11, -7, 11]) L.solid(S, x - 1.3, 0, -164.75, x + 1.3, 0.45, -164.25, MAT.wood, SURFACE.WOOD);
    L.geom(S, -3, 0.005, -166.9, 3, 0.013, -166.7, MAT.hazard);
  },
  // ---------------------------------------------------------------- 4: THE CORE REACTOR
  // Box x -40..8, z -320..-262, 30 m high. The reactor core stands in the middle (-16, -291): a steel drum 4.5 m
  // round ringed with glowing bands, on a plinth, its crown 24 m up carrying THE TOP PLATFORM under the glass
  // dome in the roof (where the Prototype takes you, Phases I and II of the ending).
  //   THE CLIMB: four switchback flights up the east wall (lanes x 3.4..5.4 and 5.6..7.6) with landings at 6, 12,
  //     18 and 24 m. From the 6 m landing a walkway runs west onto THE RING round the core; from the 24 m landing a
  //     high walkway runs west along the north wall and then south onto the top platform.
  //   THE GROUND: the control room in the north-west corner (window onto the core, consoles, lockers), coolant
  //     tanks on the west wall feeding the core, two generator housings in the south-west. The west wall south of
  //     the tanks and the east wall south of the stairs are left bare (ElementKit's stores, the power cell).
  L4(L, S) {
    const B = L.builders[S], CX = -16, CZ = -291, CR = 4.5, TOP = 24;
    // the core: plinth, drum, glowing bands, the crown under the platform
    B.cylinder(CX, CZ, 0, 0.02, CR + 2.3, 32, MAT.hazard);
    B.cylinder(CX, CZ, 0, 1.0, CR + 1.5, 32, MAT.steel); L.solid(S, CX - 4.3, 0, CZ - 4.3, CX + 4.3, 1.0, CZ + 4.3, MAT.steel, SURFACE.METAL, LAYER.WORLD_STATIC, true);
    B.cylinder(CX, CZ, 1.0, TOP - 0.3, CR, 32, MAT.steel); L.solid(S, CX - 3.6, 1.0, CZ - 3.6, CX + 3.6, TOP - 0.3, CZ + 3.6, MAT.steel, SURFACE.METAL, LAYER.WORLD_STATIC, true);
    for (let y = 2.6; y < TOP - 1; y += 2.6) { B.cylinder(CX, CZ, y, y + 0.22, CR + 0.06, 32, MAT.coreGlow); B.cylinder(CX, CZ, y - 0.12, y, CR + 0.12, 32, MAT.steel); B.cylinder(CX, CZ, y + 0.22, y + 0.34, CR + 0.12, 32, MAT.steel); }
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; L.pipeY(S, CX + Math.cos(a) * (CR + 0.1), CZ + Math.sin(a) * (CR + 0.1), 1.0, TOP - 0.3, 0.09, MAT.steel); }
    B.cylinder(CX, CZ, TOP - 1.2, TOP - 0.3, CR + 0.6, 32, MAT.toyMint);
    for (const [y, c] of [[3, 0], [11, 1], [19, 0]]) L.light(S, CX, y, CZ + CR + 1.5, [0.5, 1.0, 0.85], 2.2, 11, c, 'none', 0.4), L.light(S, CX, y, CZ - CR - 1.5, [0.5, 1.0, 0.85], 2.2, 11, 0, 'none', 0.4);
    // the top platform on the crown: a deck with rails, the glowing hatch ring in its middle, four housings at its
    // corners and a lectern of controls facing the way you come in
    const P0 = CX - 5.5, P1 = CX + 5.5, Q0 = CZ - 5.5, Q1 = CZ + 5.5;
    L.solid(S, P0, TOP - 0.3, Q0, P1, TOP, Q1, MAT.grating, SURFACE.METAL);
    B.cylinder(CX, CZ, TOP, TOP + 0.04, 2.2, 28, MAT.coreGlow); B.cylinder(CX, CZ, TOP, TOP + 0.08, 1.9, 28, MAT.steel);
    for (const [x, z] of [[P0 + 0.9, Q0 + 0.9], [P1 - 0.9, Q0 + 0.9], [P0 + 0.9, Q1 - 0.9], [P1 - 0.9, Q1 - 0.9]]) { L.solid(S, x - 0.6, TOP, z - 0.6, x + 0.6, TOP + 1.3, z + 0.6, MAT.toyMint, SURFACE.METAL); L.geom(S, x - 0.62, TOP + 1.0, z - 0.62, x + 0.62, TOP + 1.1, z + 0.62, MAT.hazard); }
    L.solid(S, CX - 0.6, TOP, Q1 - 2.6, CX + 0.6, TOP + 1.05, Q1 - 2.2, MAT.steel, SURFACE.METAL); for (let x = CX - 0.45; x < CX + 0.5; x += 0.3) L.geom(S, x - 0.05, TOP + 1.05, Q1 - 2.45, x + 0.05, TOP + 1.09, Q1 - 2.35, MAT.coreGlow);
    for (const [a, b, c, d] of [[P0, Q0, P1, Q0], [P0, Q0, P0, Q1], [P1, Q0, P1, Q1], [P0, Q1, CX - 0.75, Q1], [CX + 0.75, Q1, P1, Q1]]) L.rail(S, a, b, c, d, TOP);
    for (const [x, z] of [[P0 + 0.3, Q0 + 0.3], [P1 - 0.3, Q0 + 0.3], [P0 + 0.3, Q1 - 0.3], [P1 - 0.3, Q1 - 0.3]]) this.beam(L, S, x, TOP - 0.3, z, CX + (x - CX) * 0.75, TOP - 3.0, CZ + (z - CZ) * 0.75, 0.12, MAT.steel);
    // the glass dome in the roof over it: a ring of ribs from the roof down round the platform, two hoops
    const DR = 7, DY = 30 - 0.05, DL = 26.2;
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a); let px = CX + ca * DR, py = DL, pz = CZ + sa * DR;
      for (let k = 1; k <= 4; k++) { const t = k / 4, r = DR * Math.cos(t * Math.PI / 2), y = DL + (DY - DL) * Math.sin(t * Math.PI / 2), x = CX + ca * r, z = CZ + sa * r; this.beam(L, S, px, py, pz, x, y, z, 0.07, MAT.steel); px = x; py = y; pz = z; } }
    for (const [r, y] of [[DR, DL], [DR * 0.7, DL + (DY - DL) * 0.72]]) { for (let i = 0; i < 24; i++) { const a0 = i / 24 * Math.PI * 2, a1 = (i + 1) / 24 * Math.PI * 2; this.beam(L, S, CX + Math.cos(a0) * r, y, CZ + Math.sin(a0) * r, CX + Math.cos(a1) * r, y, CZ + Math.sin(a1) * r, 0.09, MAT.steel); } }
    L.light(S, CX, 29.2, CZ, [0.6, 0.72, 0.95], 2.0, 9, 0, 'none', 0.5);

    // THE CLIMB: four flights and their landings up the east wall
    const LA0 = 5.6, LA1 = 7.6, LB0 = 3.4, LB1 = 5.4, ZN = -270, ZS = -280;
    this.flight(L, S, LA0, LA1, ZN, ZS, 0, 6, -1);
    this.landing(L, S, LB0, -286, LA1, ZS, 6);
    this.flight(L, S, LB0, LB1, ZS, ZN, 6, 12, 0);
    this.landing(L, S, LB0, ZN, LA1, -266, 12);
    this.flight(L, S, LA0, LA1, ZN, ZS, 12, 18, -1);
    this.landing(L, S, LB0, -286, LA1, ZS, 18);
    this.flight(L, S, LB0, LB1, ZS, ZN, 18, 24, 0);
    this.landing(L, S, LB0, ZN, LA1, -264, 24);
    L.rail(S, LB0, -286, LA1, -286, 6); L.rail(S, LB0, -284, LB0, ZS, 6); L.rail(S, LB0, -286, LB0, -285.5, 6);
    L.rail(S, LB0, -266, LA1, -266, 12); L.rail(S, LB0, ZN, LB0, -266, 12);
    L.rail(S, LB0, -286, LA1, -286, 18); L.rail(S, LB0, -286, LB0, ZS, 18);
    L.rail(S, LB0, -264, LA1, -264, 24); L.rail(S, LB0, ZN, LB0, -266, 24); L.rail(S, LB0, -264.5, LB0, -264, 24);
    for (const y of [6, 12, 18, 24]) L.light(S, 5.5, y + 2.6, y % 12 ? -283 : -267.5, [1.0, 0.74, 0.45], 1.3, 6, y === 18 ? 1 : 0, 'cage', 0.3);
    L.geom(S, LA0, 0.004, -269.2, LA1, 0.012, -268.4, MAT.hazard);
    // the ring round the core at 6 m, and its walkway from the first landing
    const RY = 6, R0 = CX - 7, R1 = CX + 7, RZ0 = CZ - 7, RZ1 = CZ + 7, RW = 1.5;
    L.catwalk(S, R0, RZ1 - RW, LB0, RZ1, RY);
    L.catwalk(S, R0, RZ0, R1, RZ0 + RW, RY);
    L.catwalk(S, R0, RZ0 + RW, R0 + RW, RZ1 - RW, RY); L.catwalk(S, R1 - RW, RZ0 + RW, R1, RZ1 - RW, RY);
    L.rail(S, R0, RZ1, LB0, RZ1, RY); L.rail(S, R1, RZ1 - RW, LB0, RZ1 - RW, RY);
    L.rail(S, R0, RZ0, R1, RZ0, RY); L.rail(S, R0, RZ0, R0, RZ1, RY); L.rail(S, R1, RZ0, R1, RZ1 - RW, RY);
    L.rail(S, R0 + RW, RZ0 + RW, R1 - RW, RZ0 + RW, RY); L.rail(S, R0 + RW, RZ1 - RW, R1 - RW, RZ1 - RW, RY);
    L.rail(S, R0 + RW, RZ0 + RW, R0 + RW, RZ1 - RW, RY); L.rail(S, R1 - RW, RZ0 + RW, R1 - RW, RZ1 - RW, RY);
    for (const [x, z] of [[R0 + 0.1, RZ0 + 0.1], [R1 - 0.1, RZ0 + 0.1], [R0 + 0.1, RZ1 - 0.1], [-2, RZ1 - 0.75]]) L.pipeY(S, x, z, 0, RY - 0.24, 0.1, MAT.steel);
    PICKUP_SPOTS.push({ kind: 'collect', c: 42, label: 'TIN DIVER', sector: S, pos: [R0 + 0.75, RY + 0.02, RZ0 + 0.75] });
    // the high walkway at 24 m: west along the north wall, then south onto the platform
    const HW0 = CX - 0.75, HW1 = CX + 0.75;
    L.catwalk(S, HW0, -266, LB0, -264.5, TOP); L.catwalk(S, HW0, Q1, HW1, -266, TOP);
    L.rail(S, HW0, -264.5, LB0, -264.5, TOP); L.rail(S, HW1, -266, LB0, -266, TOP);
    L.rail(S, HW0, Q1, HW0, -264.5, TOP); L.rail(S, HW1, Q1, HW1, -266, TOP);
    for (const x of [-12, -4, 0]) L.pipeY(S, x, -265.25, TOP, 30, 0.03, MAT.steel);
    for (const z of [-270, -278]) L.pipeX(S, HW0, HW1, TOP - 0.2, z, 0.04, MAT.steel), L.pipeY(S, HW0, z, TOP, 30, 0.03, MAT.steel), L.pipeY(S, HW1, z, TOP, 30, 0.03, MAT.steel);
    L.light(S, CX, TOP + 2.4, -272, [1.0, 0.74, 0.45], 1.2, 6, 2, 'cage', 0.3);

    // THE CONTROL ROOM (north-west corner): a window onto the core, consoles under it, lockers, a door east
    const KX1 = -31, KZ0 = -270, KH = 3.4;
    L.solid(S, -40, 0, KZ0 - 0.15, -38, KH, KZ0 + 0.15, MAT.concrete); L.solid(S, -33, 0, KZ0 - 0.15, KX1 + 0.15, KH, KZ0 + 0.15, MAT.concrete);
    L.solid(S, -38, 0, KZ0 - 0.15, -33, 1.0, KZ0 + 0.15, MAT.concrete); L.solid(S, -38, 2.4, KZ0 - 0.15, -33, KH, KZ0 + 0.15, MAT.concrete);
    L.breakable(S, -38, 1.0, KZ0 - 0.06, -33, 2.4, KZ0 + 0.06, 'glass');
    this.wallZ(L, S, KZ0, -262, KX1, KH, [[-266.6, -265.2, 2.4]], MAT.concrete);
    L.solid(S, -40, KH, KZ0 - 0.15, KX1 + 0.15, KH + 0.2, -262, MAT.steel);
    L.solid(S, -38, 0, KZ0 + 0.15, -33, 0.95, KZ0 + 0.95, MAT.toyMint, SURFACE.METAL);
    for (let x = -37.7; x < -33.2; x += 0.3) L.geom(S, x - 0.05, 0.95, KZ0 + 0.3, x + 0.05, 1.0, KZ0 + 0.4, (x * 10 | 0) % 2 ? MAT.lens : MAT.coreGlow);
    L.screen(S, -36.5, 0.95, KZ0 + 0.62, Math.PI, 0.45, 4); L.screen(S, -34.5, 0.95, KZ0 + 0.62, Math.PI, 0.45, 2);
    for (const x of [-39.3, -38.5]) L.locker(S, x, -262.4, 0);
    L.desk(S, -34, -263.2); L.shelf(S, -39.85, -268.5, -39.2, -265.0, 2.4);
    L.light(S, -35.5, 3.1, -266, [0.8, 0.95, 0.9], 1.2, 6, 0, 'none', 0.25);
    // coolant tanks on the west wall, their pipes over the floor and into the core
    for (const z of [-282, -288.5]) { L.tank(S, -36.8, z, 1.6, 8); L.pipeY(S, -36.8, z, 8.25, 9.4, 0.35); }
    L.pipeX(S, -36.8, -26, 9.4, -282, 0.35); L.pipeZ(S, -291, -282, 9.4, -26, 0.35); L.pipeX(S, -26, CX - CR + 0.1, 9.4, -291, 0.35);
    L.pipeX(S, -36.8, CX - CR + 0.4, 9.4, -288.5, 0.35);
    for (const z of [-282, -288.5]) L.pipeY(S, -30, z, 0, 9.4, 0.12, MAT.steel);
    // the generators in the south-west: long housings with their drums, cable to the core
    for (const z of [-307.5, -313.5]) {
      L.solid(S, -30.5, 0, z - 1.2, -23.5, 0.6, z + 1.2, MAT.steel, SURFACE.METAL);
      const m = M4.create(), drum = (x0, x1, r, mat) => { M4.compose(m, x0, 1.8, z, 0, 0, -Math.PI / 2, 1, 1, 1); B.cylinder(0, 0, 0, x1 - x0, r, 22, mat, m); };
      drum(-30.2, -23.8, 1.1, MAT.toyMint); drum(-30.45, -30.2, 0.8, MAT.steel); drum(-23.8, -23.55, 0.8, MAT.steel);
      for (const x of [-29.3, -27.1, -24.9]) drum(x, x + 0.18, 1.16, MAT.hazard);
      for (const x of [-28.2, -26.0]) drum(x, x + 0.08, 1.14, MAT.steel);
      L.solid(S, -30.45, 0.6, z - 1.0, -23.55, 2.9, z + 1.0, MAT.steel, SURFACE.METAL, LAYER.WORLD_STATIC, true);
      L.geom(S, -23.55, 1.55, z - 0.3, -23.47, 2.05, z + 0.3, MAT.coreGlow);
      L.pipeY(S, -27.1, z, 2.9, 3.6, 0.25, MAT.steel);
    }
    L.pipeZ(S, -313.5, -291, 0.12, CX - 3, 0.12, MAT.cable); L.pipeX(S, -23.5, CX - 3, 0.12, -310.5, 0.12, MAT.cable);
    L.light(S, -27, 4.0, -310.5, [1.0, 0.74, 0.45], 1.6, 8, 0, 'cage', 0.3);
    // barrels and crates round the floor, a cart by the lift
    for (const [x, z] of [[-24, -272], [-23.2, -272.6], [-24.4, -273.4], [-8, -305], [-7.3, -305.7]]) { B.cylinder(x, z, 0, 0.9, 0.3, 12, MAT.rustIron); B.cylinder(x, z, 0.9, 0.92, 0.27, 12, MAT.steel); L.solid(S, x - 0.26, 0, z - 0.26, x + 0.26, 0.9, z + 0.26, MAT.steel, SURFACE.METAL, LAYER.WORLD_STATIC, true); }
    L.crate(S, -6, -270.5, 1.1, 2); L.crate(S, -4.6, -270.8, 1.1, 1);
    // lamp posts round the floor, sodium work lamps on top
    for (const [x, z] of [[-28, -275], [-3, -277], [-29, -298], [-3, -300], [-11, -314], [-34, -310]]) {
      L.pipeY(S, x, z, 0, 4.1, 0.07, MAT.steel); B.cylinder(x, z, 0, 0.25, 0.3, 10, MAT.steel);
      L.light(S, x, 4.3, z, [1.0, 0.72, 0.42], 2.0, 10, 0, 'cage', 0.3);
    }
    // THE TRANSFER BAY: the two rows of cradles either side of the core, the console, the feed switch
    Reactor.build(L, S);
  },
  // ---------------------------------------------------------------- 5: SUNNYSIDE HOME
  // Box x -40..10, z -390..-340, 22 m high: the children's home inside the factory, under a glass dome.
  //   THE ENTRY (north, where the lift comes in): cubbies and coat pegs, benches, the welcome arch.
  //   THE COURTYARD (round, centre -15, -366, under the dome): a lawn carpet ringed with boards, the giant P
  //     pillar in the middle (it comes down in Phase IV), swings, a slide, a roundabout, a sandbox, two playhouses,
  //     benches and planted trees.
  //   THE DORMITORY (west): fourteen small beds in two rows, lockers, a long rug.
  //   THE CLASSROOM (east, north half): little desks in rows, a chalkboard, toy shelves.
  //   THE MAINTENANCE ROOM (south-west, Phase V wakes you here): a rusty spring bed, a wall mirror, a workbench,
  //     a hand mirror on a crate; THE BOILER ROOM beside it (south). The east wall south of the classroom and the
  //     south wall east of the boiler room are left bare for ElementKit's stores.
  L5(L, S) {
    const B = L.builders[S], CX = -15, CZ = -366, CRAD = 12;
    // THE ENTRY: cubbies along the north wall, coat pegs with little coats, benches, the welcome arch
    for (let x = -34; x < -20.5; x += 0.7) for (const y of [0.1, 0.8]) {
      L.geom(S, x, y, -340.6, x + 0.66, y + 0.66, -340.0, MAT.wood);
      L.geom(S, x + 0.06, y + 0.06, -340.62, x + 0.6, y + 0.6, -340.58, [MAT.toyRed, MAT.toyBlue, MAT.toyYellow, MAT.toyMint, MAT.toyPurple][((x * 10 | 0) + (y > 0.5 ? 2 : 0)) % 5]);
    }
    L.solid(S, -34, 0, -340.6, -20.5, 1.5, -340.0, MAT.wood, SURFACE.WOOD, LAYER.WORLD_STATIC, true);
    for (let x = -10, k = 0; x < -1; x += 0.9, k++) {
      L.geom(S, x - 0.03, 1.5, -340.2, x + 0.03, 1.56, -340.0, MAT.steel);
      if (k % 3 !== 2) L.geom(S, x - 0.22, 0.85, -340.34, x + 0.22, 1.5, -340.08, [MAT.toyRed, MAT.clothTeal, MAT.toyYellow, MAT.clothWine][k % 4]);
    }
    for (const x of [-30, -25, -6]) { L.solid(S, x - 1.2, 0, -344.6, x + 1.2, 0.42, -344.1, MAT.wood, SURFACE.WOOD); }
    for (const x of [-19.5, -10.5]) { L.solid(S, x - 0.35, 0, -348.35, x + 0.35, 4.6, -347.65, MAT.toyYellow); L.geom(S, x - 0.4, 0, -348.4, x + 0.4, 0.3, -347.6, MAT.wood); }
    L.geom(S, -19.85, 4.6, -348.35, -10.15, 5.4, -347.65, MAT.toyYellow);
    L.geom(S, -18.6, 4.72, -348.42, -11.4, 5.28, -348.35, MAT.clothCream);
    for (let i = 0; i < 7; i++) L.geom(S, -18.3 + i * 1.0, 4.82, -348.45, -17.9 + i * 1.0, 5.18, -348.42, [MAT.toyRed, MAT.toyBlue, MAT.toyYellow, MAT.toyMint, MAT.toyPurple, MAT.toyRed, MAT.toyBlue][i]);
    // (the cages scene puts these out when Oliver comes for Mr. Morsel)
    Cages.entry = [
      L.light(S, -15, 5.8, -346, [1.0, 0.82, 0.58], 2.0, 10, 0, 'bulb', 0.3),
      L.light(S, -28, 3.5, -343.5, [1.0, 0.8, 0.55], 1.4, 7, 0, 'bulb', 0.3),
      L.light(S, -4, 3.5, -343.5, [1.0, 0.8, 0.55], 1.4, 7, 1, 'bulb', 0.3)
    ];

    // THE COURTYARD: boards, the lawn, the plaza round the pillar
    B.cylinder(CX, CZ, 0, 0.012, CRAD, 48, MAT.wood);
    B.cylinder(CX, CZ, 0, 0.02, CRAD - 2.4, 48, MAT.clothGreen);
    B.cylinder(CX, CZ, 0, 0.028, 3.2, 32, MAT.porcelain);
    // the P pillar: a striped column, a ring of bulbs round its head and the great P on top (both faces)
    L.solid(S, CX - 0.7, 0, CZ - 0.7, CX + 0.7, 12.5, CZ + 0.7, MAT.toyYellow);
    for (let y = 1.5; y < 12; y += 1.5) L.geom(S, CX - 0.73, y, CZ - 0.73, CX + 0.73, y + 0.35, CZ + 0.73, MAT.toyRed);
    L.solid(S, CX - 1.3, 0, CZ - 1.3, CX + 1.3, 0.5, CZ + 1.3, MAT.wood, SURFACE.WOOD);
    L.geom(S, CX - 1.0, 12.3, CZ - 1.0, CX + 1.0, 12.5, CZ + 1.0, MAT.toyRed);
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; L.geom(S, CX + Math.cos(a) * 0.95 - 0.06, 12.5, CZ + Math.sin(a) * 0.95 - 0.06, CX + Math.cos(a) * 0.95 + 0.06, 12.62, CZ + Math.sin(a) * 0.95 + 0.06, MAT.lens); }
    {
      const z0 = CZ - 0.3, z1 = CZ + 0.3, y0 = 12.5, px = CX - 1.55;
      L.geom(S, px, y0, z0, px + 0.85, y0 + 4.2, z1, MAT.toyRed);
      L.geom(S, px + 0.85, y0 + 3.35, z0, px + 2.4, y0 + 4.2, z1, MAT.toyRed);
      L.geom(S, px + 0.85, y0 + 1.55, z0, px + 2.4, y0 + 2.4, z1, MAT.toyRed);
      L.geom(S, px + 2.4, y0 + 1.75, z0, px + 3.1, y0 + 4.0, z1, MAT.toyRed);
      L.geom(S, px + 0.15, y0 + 0.15, z0 - 0.02, px + 0.7, y0 + 4.05, z1 + 0.02, MAT.toyYellow);
    }
    L.light(S, CX, 11.5, CZ + 2.5, [1.0, 0.82, 0.55], 2.2, 10, 0, 'none', 0.4);
    // the dome overhead
    const DR = 13.5, DL = 11, DY = 21.95;
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a); let px = CX + ca * DR, py = DL, pz = CZ + sa * DR;
      for (let k = 1; k <= 5; k++) { const t = k / 5, r = DR * Math.cos(t * Math.PI / 2), y = DL + (DY - DL) * Math.sin(t * Math.PI / 2), x = CX + ca * r, z = CZ + sa * r; this.beam(L, S, px, py, pz, x, y, z, 0.08, MAT.steel); px = x; py = y; pz = z; } }
    for (const t of [0, 0.4, 0.75]) { const r = DR * Math.cos(t * Math.PI / 2), y = DL + (DY - DL) * Math.sin(t * Math.PI / 2); for (let i = 0; i < 28; i++) { const a0 = i / 28 * Math.PI * 2, a1 = (i + 1) / 28 * Math.PI * 2; this.beam(L, S, CX + Math.cos(a0) * r, y, CZ + Math.sin(a0) * r, CX + Math.cos(a1) * r, y, CZ + Math.sin(a1) * r, 0.1, MAT.steel); } }
    for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + Math.PI / 4; this.beam(L, S, CX + Math.cos(a) * DR, 0, CZ + Math.sin(a) * DR, CX + Math.cos(a) * DR, DL, CZ + Math.sin(a) * DR, 0.16, MAT.steel); }
    L.light(S, CX, 19.5, CZ, [0.62, 0.72, 0.98], 3.0, 24, 0, 'none', 0.5);
    for (const [x, z] of [[-22, -363], [-9, -361], [-9, -371], [-21, -371]]) L.light(S, x, 3.2, z, [1.0, 0.84, 0.6], 1.5, 7, 0, 'none', 0.25);
    // the swings
    {
      const sz = -359.5, xa = -10.5, xb = -5.5, top = 2.7;
      for (const x of [xa, xb]) for (const dz of [-1, 1]) this.beam(L, S, x, 0, sz + dz * 0.95, x, top, sz, 0.06, MAT.toyBlue);
      this.beam(L, S, xa, top, sz, xb, top, sz, 0.07, MAT.toyBlue);
      for (const x of [-9.2, -6.8]) { for (const dx of [-0.24, 0.24]) L.pipeY(S, x + dx, sz, 0.52, top, 0.012, MAT.steel); L.geom(S, x - 0.28, 0.46, sz - 0.13, x + 0.28, 0.52, sz + 0.13, MAT.rubber); }
      for (const x of [xa, xb]) L.solid(S, x - 0.1, 0, sz - 1.0, x + 0.1, top, sz + 1.0, MAT.steel, SURFACE.METAL, LAYER.WORLD_STATIC, true);
    }
    // the slide: a platform on four legs, a ladder up its back, the chute down to the east
    {
      const px = -23.4, pz = -361.5, ph = 1.8;
      L.geom(S, px - 0.6, ph - 0.08, pz - 0.5, px + 0.6, ph, pz + 0.5, MAT.toyRed);
      for (const dx of [-0.55, 0.5]) for (const dz of [-0.45, 0.4]) L.geom(S, px + dx, 0, pz + dz, px + dx + 0.05, ph + 0.9, pz + dz + 0.05, MAT.toyYellow);
      for (let y = 0.35; y < ph; y += 0.35) L.geom(S, px - 0.62, y, pz - 0.45, px - 0.56, y + 0.04, pz + 0.45, MAT.steel);
      this.slab(L, S, px + 0.6, ph - 0.04, pz, px + 3.8, 0.35, pz, 0.7, 0.06, MAT.toyMint);
      for (const dz of [-0.36, 0.36]) this.beam(L, S, px + 0.6, ph + 0.3, pz + dz, px + 3.8, 0.6, pz + dz, 0.03, MAT.toyMint);
      L.solid(S, px - 0.65, 0, pz - 0.55, px + 0.65, ph + 0.9, pz + 0.55, MAT.steel, SURFACE.METAL, LAYER.WORLD_STATIC, true);
      L.solid(S, px + 0.65, 0, pz - 0.4, px + 2.3, 1.2, pz + 0.4, MAT.steel, SURFACE.METAL, LAYER.WORLD_STATIC, true);
    }
    // the roundabout
    {
      const x = -9, z = -372.5;
      B.cylinder(x, z, 0, 0.14, 0.3, 12, MAT.steel); B.cylinder(x, z, 0.14, 0.3, 1.6, 28, MAT.toyBlue); B.cylinder(x, z, 0.3, 0.32, 1.55, 28, MAT.toyYellow);
      for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2; L.pipeY(S, x + Math.cos(a) * 1.25, z + Math.sin(a) * 1.25, 0.3, 1.05, 0.03, MAT.toyRed); this.beam(L, S, x + Math.cos(a) * 1.25, 1.05, z + Math.sin(a) * 1.25, x, 1.15, z, 0.03, MAT.toyRed); }
      L.solid(S, x - 1.2, 0, z - 1.2, x + 1.2, 0.3, z + 1.2, MAT.steel, SURFACE.METAL, LAYER.WORLD_STATIC, true);
    }
    // the sandbox, a bucket and spade, blocks spilled out of it
    {
      const x = -21, z = -372.5, a = 1.6;
      for (const [x0, z0, x1, z1] of [[x - a, z - a, x + a, z - a + 0.15], [x - a, z + a - 0.15, x + a, z + a], [x - a, z - a, x - a + 0.15, z + a], [x + a - 0.15, z - a, x + a, z + a]]) L.solid(S, x0, 0, z0, x1, 0.3, z1, MAT.wood, SURFACE.WOOD);
      L.geom(S, x - a + 0.15, 0, z - a + 0.15, x + a - 0.15, 0.2, z + a - 0.15, MAT.paint);
      B.cylinder(x + 0.5, z - 0.4, 0.2, 0.42, 0.14, 10, MAT.toyRed);
      L.geom(S, x - 0.6, 0.2, z + 0.3, x - 0.1, 0.23, z + 0.42, MAT.toyBlue);
      for (const [bx, bz, k] of [[x + 2.0, z + 0.6, 0], [x + 2.3, z + 1.1, 1], [x + 1.9, z + 1.4, 2], [x + 2.6, z + 0.2, 3]]) L.geom(S, bx - 0.13, 0, bz - 0.13, bx + 0.13, 0.26, bz + 0.13, [MAT.toyRed, MAT.toyBlue, MAT.toyYellow, MAT.toyMint][k]);
      B.sphere(x + 2.8, 0.22, z - 1.2, 0.22, 12, 8, MAT.toyRed);
    }
    // two playhouses on the edge of the boards, their doors to the pillar
    this.playhouse(L, S, -25.2, -357.2, 1, 0, MAT.toyBlue, MAT.toyRed);
    this.playhouse(L, S, -4.8, -357.2, -1, 0, MAT.toyRed, MAT.toyBlue);
    // benches round the plaza and four planted trees
    for (const [dx, dz] of [[0, 4.2], [0, -4.2], [4.2, 0], [-4.2, 0]]) {
      const x = CX + dx, z = CZ + dz, alongX = dx === 0;
      if (alongX) L.solid(S, x - 1.1, 0, z - 0.25, x + 1.1, 0.42, z + 0.25, MAT.wood, SURFACE.WOOD); else L.solid(S, x - 0.25, 0, z - 1.1, x + 0.25, 0.42, z + 1.1, MAT.wood, SURFACE.WOOD);
    }
    for (let i = 0; i < 4; i++) {
      const a = i / 4 * Math.PI * 2 + Math.PI / 4, x = CX + Math.cos(a) * 7.5, z = CZ + Math.sin(a) * 7.5;
      B.cylinder(x, z, 0, 0.6, 0.6, 14, MAT.wood); B.cylinder(x, z, 0.6, 2.4, 0.11, 8, MAT.wood);
      B.sphere(x, 2.8, z, 0.95, 12, 8, MAT.clothGreen); B.sphere(x + 0.4, 2.4, z + 0.2, 0.6, 10, 6, MAT.clothGreen);
      L.solid(S, x - 0.6, 0, z - 0.6, x + 0.6, 0.6, z + 0.6, MAT.wood, SURFACE.WOOD, LAYER.WORLD_STATIC, true);
    }
    for (let i = 0; i < 4; i++) {
      const a = i / 4 * Math.PI * 2, x = CX + Math.cos(a) * (CRAD + 0.6), z = CZ + Math.sin(a) * (CRAD + 0.6);
      L.pipeY(S, x, z, 0, 3.6, 0.06, MAT.steel); B.cylinder(x, z, 3.6, 3.9, 0.22, 10, MAT.toyYellow);
      L.light(S, x, 3.4, z, [1.0, 0.8, 0.52], 2.4, 11, i === 2 ? 1 : 0, 'none', 0.3);
    }

    // THE DORMITORY (west): its walls and roof, fourteen beds, lockers, a rug, night lamps
    const DX = -29, DZ0 = -384, DZ1 = -350, DH = 4.5;
    this.wallX(L, S, -40, DX + 0.15, DZ1, DH, [], MAT.paint);
    this.wallX(L, S, -40, DX + 0.15, DZ0, DH, [], MAT.paint);
    this.wallZ(L, S, DZ0, DZ1, DX, DH, [[-357.2, -355.6, 2.4], [-376.2, -374.6, 2.4]], MAT.paint);
    L.solid(S, -40, DH, DZ0 - 0.15, DX + 0.15, DH + 0.2, DZ1 + 0.15, MAT.wood);
    let k = 0;
    for (const z of [-352.6, -356.6, -360.8, -365.0, -373.6, -378.0, -382.2]) this.bed(L, S, -39.85, z, 1, k++);
    for (const z of [-352.6, -360.8, -365.0, -369.4, -373.2, -378.6, -382.2]) this.bed(L, S, DX - 0.15, z, -1, k++);
    L.geom(S, -36.6, 0.005, -381.5, -32.4, 0.014, -352.5, MAT.clothWine);
    for (const x of [-35.4, -34.6]) L.locker(S, x, DZ1 - 0.45, 0);
    for (const z of [-353.5, -361, -368.5, -376, -381.5]) L.light(S, -34.5, 4.0, z, [1.0, 0.8, 0.55], 2.0, 8, z === -368.5 ? 1 : 0, 'bulb', 0.25);
    PICKUP_SPOTS.push({ kind: 'collect', c: 43, label: 'TIN BALLERINA', sector: S, pos: [DX - 0.5, 0.74, -382.2] });

    // THE CLASSROOM (east, north half)
    const EX = 0, EZ0 = -364, EZ1 = -348;
    this.wallX(L, S, EX - 0.15, 10, EZ1, DH, [], MAT.paint);
    this.wallX(L, S, EX - 0.15, 10, EZ0, DH, [], MAT.paint);
    this.wallZ(L, S, EZ0, EZ1, EX, DH, [[-357.4, -355.9, 2.4]], MAT.paint);
    L.solid(S, EX - 0.15, DH, EZ0 - 0.15, 10, DH + 0.2, EZ1 + 0.15, MAT.wood);
    L.geom(S, 2.0, 1.0, EZ1 - 0.2, 8.0, 2.3, EZ1 - 0.15, MAT.clothGreen); L.geom(S, 1.9, 0.95, EZ1 - 0.22, 8.1, 1.0, EZ1 - 0.12, MAT.wood);
    L.desk(S, 5.0, -350.4, true);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
      const x = 2.2 + c * 1.6, z = -353.2 - r * 2.0;
      L.solid(S, x - 0.35, 0, z - 0.25, x + 0.35, 0.6, z + 0.25, MAT.wood, SURFACE.WOOD);
      L.solid(S, x - 0.2, 0, z - 0.75, x + 0.2, 0.32, z - 0.4, [MAT.toyRed, MAT.toyBlue, MAT.toyYellow, MAT.toyMint][(r + c) % 4]);
      L.geom(S, x - 0.2, 0.32, z - 0.79, x + 0.2, 0.7, z - 0.75, [MAT.toyRed, MAT.toyBlue, MAT.toyYellow, MAT.toyMint][(r + c) % 4]);
    }
    L.shelf(S, 1.0, EZ0 + 0.15, 7.0, EZ0 + 0.75, 1.8);
    B.cylinder(8.8, -351, 0, 0.9, 0.05, 8, MAT.steel); B.sphere(8.8, 1.1, -351, 0.22, 14, 10, MAT.toyBlue);
    for (const z of [-352, -360]) L.light(S, 5, 3.9, z, [1.0, 0.86, 0.66], 1.3, 8, 0, 'bulb', 0.25);

    // THE MAINTENANCE ROOM (south-west): the spring bed, the wall mirror, a workbench, the hand mirror
    const MX0 = -27, MX1 = -17, MZ = -383, MH = 3.2;
    this.wallX(L, S, MX0 - 0.15, MX1 + 0.15, MZ, MH, [[-20.6, -19.4, 2.2]], MAT.concrete);
    this.wallZ(L, S, -390, MZ, MX0, MH, [], MAT.concrete); this.wallZ(L, S, -390, MZ, MX1, MH, [], MAT.concrete);
    L.solid(S, MX0 - 0.15, MH, -390, MX1 + 0.15, MH + 0.2, MZ + 0.15, MAT.concrete);
    {
      const bx0 = MX0 + 0.2, bx1 = MX0 + 2.2, bz = -387.2;
      L.solid(S, bx0, 0.38, bz - 0.5, bx1, 0.42, bz - 0.44, MAT.rustIron); L.solid(S, bx0, 0.38, bz + 0.44, bx1, 0.42, bz + 0.5, MAT.rustIron);
      L.solid(S, bx0, 0.38, bz - 0.5, bx0 + 0.06, 0.42, bz + 0.5, MAT.rustIron); L.solid(S, bx1 - 0.06, 0.38, bz - 0.5, bx1, 0.42, bz + 0.5, MAT.rustIron);
      for (const px of [bx0, bx1 - 0.05]) for (const pz of [bz - 0.5, bz + 0.45]) L.geom(S, px, 0, pz, px + 0.05, 0.42, pz + 0.05, MAT.rustIron);
      L.geom(S, bx0, 0, bz - 0.5, bx0 + 0.05, 1.0, bz + 0.5, MAT.rustIron); L.geom(S, bx0, 0.9, bz - 0.5, bx0 + 0.05, 1.0, bz + 0.5, MAT.rustIron);
      for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) B.cylinder(bx0 + 0.2 + i * 0.23, bz - 0.33 + j * 0.22, 0.36, 0.46, 0.05, 6, MAT.rustIron);
      L.geom(S, bx0 + 0.9, 0.46, bz - 0.42, bx1 - 0.05, 0.5, bz + 0.42, MAT.canvas);
      L.solid(S, bx0, 0, bz - 0.5, bx1, 0.46, bz + 0.5, MAT.rustIron, SURFACE.METAL, LAYER.WORLD_STATIC, true);
      // the crate beside it with the hand mirror on it
      L.crate(S, bx1 + 0.5, bz + 1.0, 0.55, 1);
      B.cylinder(bx1 + 0.5, bz + 1.0, 0.55, 0.57, 0.11, 14, MAT.wood); B.cylinder(bx1 + 0.5, bz + 1.0, 0.57, 0.575, 0.09, 14, MAT.screen);
      L.geom(S, bx1 + 0.48, 0.55, bz + 1.1, bx1 + 0.52, 0.57, bz + 1.3, MAT.wood);
    }
    // the wall mirror on the east wall, in a wooden frame
    L.geom(S, MX1 - 0.2, 0.55, -387.6, MX1 - 0.15, 2.35, -386.2, MAT.wood);
    L.geom(S, MX1 - 0.23, 0.65, -387.5, MX1 - 0.2, 2.25, -386.3, MAT.screen);
    // the workbench, tools, the pipes along the ceiling, two cushions in the corner, a bare bulb
    L.solid(S, -24, 0, -389.85, -19.5, 0.9, -389.1, MAT.wood, SURFACE.WOOD);
    for (const [x, w] of [[-23.4, 0.3], [-22.6, 0.15], [-21.5, 0.4], [-20.3, 0.2]]) L.geom(S, x, 0.9, -389.6, x + w, 0.97, -389.4, MAT.steel);
    L.shelf(S, -24, -389.9, -19.6, -389.6, 2.6);
    L.pipeX(S, MX0, MX1, 2.85, -389.5, 0.08); L.pipeX(S, MX0, MX1, 2.95, -389.2, 0.05, MAT.copper);
    for (const [x, z, m] of [[-18.0, -389.2, MAT.furBlue], [-18.6, -389.5, MAT.furMagenta]]) B.cylinder(x, z, 0, 0.16, 0.38, 14, m);
    L.light(S, -22, 2.85, -386.5, [1.0, 0.8, 0.5], 2.0, 7, 1, 'bulb', 0.3);

    // THE BOILER ROOM (south, beside it)
    const WX0 = -12, WX1 = -4;
    this.wallX(L, S, WX0 - 0.15, WX1 + 0.15, MZ, MH, [[-8.6, -7.4, 2.2]], MAT.concrete);
    this.wallZ(L, S, -390, MZ, WX0, MH, [], MAT.concrete); this.wallZ(L, S, -390, MZ, WX1, MH, [], MAT.concrete);
    L.solid(S, WX0 - 0.15, MH, -390, WX1 + 0.15, MH + 0.2, MZ + 0.15, MAT.concrete);
    L.tank(S, -8, -387.6, 1.2, 2.5); L.pipeY(S, -8, -387.6, 2.75, MH, 0.2);
    L.pipeX(S, WX0, -8, 1.6, -387.6, 0.12, MAT.copper); L.pipeY(S, -10.5, -389.6, 0, MH, 0.1, MAT.copper);
    B.cylinder(-6.75, -387.6, 1.5, 1.55, 0.16, 14, MAT.steel);
    L.light(S, -8, 2.8, -385, [1.0, 0.55, 0.25], 1.3, 6, 1, 'cage', 0.3);
    // the cages under the dome (and the scene in them)
    Cages.build(L, S);
    // the winches, the generator and the children's train behind the east wall
    Escape.build(L, S);
  },
};
