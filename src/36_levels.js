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
    for (const sx of [-1, 1]) L.solid(S, x + sx * 1.0 - 0.18, 0.9, z - 0.25, x + sx * 1.0 + 0.18, 4.6, z + 0.25, MAT.paintMetal, SURFACE.METAL);
    L.solid(S, x - 1.3, 4.6, z - 0.9, x + 1.3, 5.6, z + 0.9, MAT.paintMetal, SURFACE.METAL);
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
    L.screen(S, 25.4, 1.8, -58.6, -Math.PI / 2, 0.8);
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
  }
};
