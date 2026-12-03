// =====================================================================================
// CABLE CARS: a little gondola hanging from a steel cable on a trolley. Step in, press [E] at the lever and
// it rides the cable to the other station (and back). Its floor carries you; while it moves, its sides hold
// you in. The station yard's car runs from the west catwalk landing up to the high north-west platform -
// where Posie's hut is. She is not in it: the Prototype dragged her out (you find her in his fist down in the
// dark corner by the gate - A BETTER PLACE, 45_rescue.js). The hut is left as he left it.
// =====================================================================================
// sector, station A (x, floor y, z), station B, car facing yaw
const CABLE_LINES = [
  [6, [-12.8, 3.35, -158.95], [-12.8, 6.0, -170.45], 0]
];
const CAR_W = 1.7, CAR_L = 2.0, CAR_H = 2.3, CAR_TIME = 9.0;
const CableCar = {
  cars: [], target: null, tmp: V3.create(),
  build(L) {
    this.cars.length = 0;
    for (const [sector, a, b, yaw] of CABLE_LINES) {
      const c = { sector, a: V3.create(a[0], a[1], a[2]), b: V3.create(b[0], b[1], b[2]), yaw, t: 0, dir: 1, moving: false, lever: 0, hum: 0, pos: V3.create(a[0], a[1], a[2]) };
      // its floor (carries you) and four side walls (only solid while it moves)
      c.floor = Physics.addBox(0, 0, 0, 0.1, 0.1, 0.1, LAYER.WORLD_STATIC, SURFACE.METAL, -1, true, sector);
      c.walls = [0, 1, 2, 3].map(() => Physics.addBox(0, 0, 0, 0.1, 0.1, 0.1, LAYER.WORLD_STATIC, SURFACE.METAL, -1, true, sector));
      this.cars.push(c); this.place(c);
    }
    // the high north-west platform with railings, a toolbox seat and a hazard lamp
    const S = 6, Y = 6.0;
    L.catwalk(S, -14, -176, -10.5, -171.4, Y);
    L.rail(S, -10.5, -176, -10.5, -171.5, Y); L.rail(S, -14, -171.4, -13.75, -171.4, Y); L.rail(S, -11.85, -171.4, -10.5, -171.4, Y);
    L.solid(S, -13.2, Y, -175.4, -12.0, Y + 0.45, -174.6, MAT.paint, SURFACE.METAL);
    for (const x of [-13.9, -10.6]) for (const z of [-175.9, -171.5]) L.pipeY(S, x, z, 0, Y - 0.12, 0.08, MAT.steel);
    L.hazardLamp(S, -10.8, Y + 2.4, -171.7);
    // a little desk up there with a tape on it: EXPERIMENT 1188 (its TV hangs on the wall beside it)
    L.solid(S, -11.75, Y, -175.9, -10.7, Y + 0.95, -175.0, MAT.wood, SURFACE.WOOD);
    L.tape(S, -11.2, Y + 1.0, -175.45, 7);
    // POSIE'S HUT: an old crane operator's hut in the corner of the platform that she had made her own - a
    // corrugated shell with a curtained doorway facing the cable car, a blanket nest, candle light, her
    // drawings pinned all over the walls, a stash of salvaged toys and a little tea set on an upturned crate.
    // Empty now: claw gouges down the door frame, the curtain torn, a shred of her cloak on the boards.
    const X0 = -14, X1 = -11.9, Z0 = -176, Z1 = -173.2, H = 2.3, T = 0.08;
    L.solid(S, X1 - T, Y, Z0, X1, Y + H, Z1, MAT.rustIron, SURFACE.METAL);                       // east wall
    L.solid(S, X0, Y, Z1 - T, -13.3, Y + H, Z1, MAT.rustIron, SURFACE.METAL);                    // north wall, west of the door
    L.solid(S, -12.45, Y, Z1 - T, X1, Y + H, Z1, MAT.rustIron, SURFACE.METAL);                   // north wall, east of the door
    L.solid(S, -13.3, Y + 1.9, Z1 - T, -12.45, Y + H, Z1, MAT.rustIron, SURFACE.METAL);          // over the door
    L.solid(S, X0, Y + H, Z0, X1 + 0.15, Y + H + 0.08, Z1 + 0.15, MAT.steel, SURFACE.METAL);    // roof (a lip over the door)
    // corrugation ribs on the outside, a window in the east wall with a cross-bar and a rag for a curtain
    for (let z = Z0 + 0.2; z < Z1; z += 0.28) L.geom(S, X1, Y + 0.1, z, X1 + 0.03, Y + H - 0.1, z + 0.06, MAT.rustIron);
    L.geom(S, X1 + 0.005, Y + 1.15, -175.2, X1 + 0.04, Y + 1.75, -174.3, MAT.rubber);
    L.geom(S, X1 + 0.04, Y + 1.43, -175.2, X1 + 0.06, Y + 1.47, -174.3, MAT.steel);
    L.geom(S, X1 - T - 0.01, Y + 1.1, -175.25, X1 - T, Y + 1.8, -174.75, MAT.clothWine);
    // the doorway: a curtain half drawn across it, and KEEP OUT scrawled above it in red paint
    L.geom(S, -13.3, Y + 0.2, Z1 + 0.01, -12.95, Y + 1.9, Z1 + 0.03, MAT.clothWine);
    for (const [x0, x1] of [[-13.25, -13.05], [-12.98, -12.82], [-12.75, -12.6]]) L.geom(S, x0, Y + 2.0, Z1 + 0.01, x1, Y + 2.18, Z1 + 0.02, MAT.lining);
    // where he reached in for her: needle-claw gouges down both sides of the doorway, a shred of navy cloak
    // caught on the frame and another on the boards outside
    for (const [x, d] of [[-13.32, 0], [-13.27, 0.12], [-12.43, 0.05], [-12.38, -0.1]]) L.geom(S, x, Y + 0.7 + d, Z1 + 0.012, x + 0.018, Y + 1.75 + d, Z1 + 0.022, MAT.rubber);
    L.geom(S, -12.5, Y + 1.2, Z1 + 0.01, -12.42, Y + 1.42, Z1 + 0.03, MAT.furBlue);
    L.geom(S, -12.9, Y, -172.6, -12.6, Y + 0.012, -172.35, MAT.furBlue);
    // inside: a nest of blankets and a pillow in the back corner
    L.geom(S, -13.9, Y, -175.9, -13.0, Y + 0.12, -174.9, MAT.clothWine);
    L.geom(S, -13.85, Y + 0.12, -175.85, -13.25, Y + 0.2, -175.35, MAT.clothCream);
    L.geom(S, -13.7, Y + 0.12, -175.2, -13.1, Y + 0.17, -174.95, MAT.canvas);
    // her drawings pinned to the walls: sheets of paper with crayon scribbles (a sun, a house, five figures)
    for (const [z, y] of [[-175.6, 1.3], [-175.1, 1.55], [-174.5, 1.25], [-173.9, 1.5]]) {
      L.geom(S, X0 + 0.01, Y + y, z - 0.15, X0 + 0.02, Y + y + 0.3, z + 0.15, MAT.porcelain);
      L.geom(S, X0 + 0.02, Y + y + 0.08, z - 0.1, X0 + 0.025, Y + y + 0.1, z + 0.08, MAT.lining);
      L.geom(S, X0 + 0.02, Y + y + 0.16, z - 0.06, X0 + 0.025, Y + y + 0.24, z + 0.02, MAT.paint);
    }
    for (const x of [-13.6, -13.05, -12.5]) { L.geom(S, x - 0.15, Y + 1.35, Z0 + 0.01, x + 0.15, Y + 1.65, Z0 + 0.02, MAT.porcelain); L.geom(S, x - 0.1, Y + 1.45, Z0 + 0.02, x + 0.06, Y + 1.47, Z0 + 0.025, MAT.handTeal); }
    // the toy stash: a box of salvaged toys, a ball, a one-eared bear; tea set on an upturned crate
    L.geom(S, -12.55, Y, -173.9, -12.05, Y + 0.32, -173.4, MAT.wood);
    L.geom(S, -12.5, Y + 0.32, -173.85, -12.1, Y + 0.4, -173.45, MAT.furBlue);
    L.builders[S].cylinder(-12.25, -174.4, Y, Y + 0.38, 0.2, 10, MAT.wood);
    for (const [dx, dz] of [[-0.08, 0.04], [0.07, -0.05], [0.0, 0.09]]) { L.builders[S].cylinder(-12.25 + dx, -174.4 + dz, Y + 0.38, Y + 0.44, 0.03, 8, MAT.porcelain); }
    L.builders[S].cylinder(-12.25, -174.4, Y + 0.38, Y + 0.5, 0.045, 8, MAT.porcelain);
    // candles on the floor by the nest, and their light
    for (const [x, z] of [[-13.0, -175.7], [-12.85, -175.55], [-13.75, -174.6]]) { L.builders[S].cylinder(x, z, Y, Y + 0.12, 0.022, 8, MAT.porcelain); L.geom(S, x - 0.006, Y + 0.12, z - 0.006, x + 0.006, Y + 0.15, z + 0.006, MAT.hazard); }
    L.light(S, -13.1, Y + 0.6, -175.3, LIGHTING.flashColor, 1.4, 3.2, 1, 'none', 0.2);
    // the cable itself, anchored to the yard walls, and the pulley stations at each end
    for (const c of this.cars) {
      const hx = c.a[0], y0 = c.a[1] + CAR_H + 0.6, y1 = c.b[1] + CAR_H + 0.6;
      c.cableA = V3.create(hx, y0 - (y1 - y0) * 0.12, c.a[2] + (c.a[2] - c.b[2]) * 0.12);
      c.cableB = V3.create(hx, y1, c.b[2] - 0.6);
      // the trolley rides the cable between the two stations
      c.railA = V3.create(hx, y0, c.a[2]); c.railB = V3.create(hx, y1, c.b[2]);
    }
  },
  reset() { for (const c of this.cars) { c.t = 0; c.dir = 1; c.moving = false; c.lever = 0; this.place(c); } this.target = null; },
  // the car's floor position for its progress t (0 = station A, 1 = station B)
  place(c) {
    V3.lerp(c.pos, c.a, c.b, c.t);
    const p = c.pos, hx = Math.abs(Math.cos(c.yaw)) > 0.5 ? CAR_W / 2 : CAR_L / 2, hz = Math.abs(Math.cos(c.yaw)) > 0.5 ? CAR_L / 2 : CAR_W / 2;
    DeepWorks.setBox(c.floor, p[0], p[1] - 0.12, p[2], hx, 0.12, hz);
    const T = 0.06, on = c.moving;
    DeepWorks.setBox(c.walls[0], p[0] - hx, p[1], p[2], T, CAR_H, hz); DeepWorks.setBox(c.walls[1], p[0] + hx, p[1], p[2], T, CAR_H, hz);
    DeepWorks.setBox(c.walls[2], p[0], p[1], p[2] - hz, hx, CAR_H, T); DeepWorks.setBox(c.walls[3], p[0], p[1], p[2] + hz, hx, CAR_H, T);
    // the three closed sides always hold you in; the door side opens at a station
    const door = c.t < 0.5 ? 3 : 2;
    for (let i = 0; i < 4; i++) c.walls[i].enabled = on || i !== door;
  },
  inside(c) {
    const b = Player.body.pos, p = c.pos;
    return Math.abs(b[0] - p[0]) < CAR_W / 2 && Math.abs(b[2] - p[2]) < CAR_L / 2 && b[1] > p[1] - 0.4 && b[1] < p[1] + 1.2;
  },
  update(use, dt) {
    this.target = null;
    for (const c of this.cars) {
      c.lever = damp(c.lever, c.moving ? 1 : 0, 6, dt);
      if (c.moving) {
        const was = V3.copy(this.tmp, c.pos), carry = this.inside(c);
        c.t = clamp(c.t + c.dir * dt / CAR_TIME, 0, 1);
        this.place(c);
        // carry you with it
        if (carry) { Player.body.pos[0] += c.pos[0] - was[0]; Player.body.pos[1] = Math.max(Player.body.pos[1] + c.pos[1] - was[1], c.pos[1]); Player.body.pos[2] += c.pos[2] - was[2]; Player.body.vel[1] = Math.max(0, Player.body.vel[1]); }
        c.hum -= dt; if (c.hum <= 0) { c.hum = 0.45; sfx('cableHum', c.pos); }
        if (c.t <= 0 || c.t >= 1) { c.moving = false; c.dir = -c.dir; this.place(c); sfx('cableBell', c.pos); sfx('doorSlam', c.pos); }
        continue;
      }
      if (c.sector !== Streaming.current || !this.inside(c)) continue;
      this.target = c;
      if (use) { c.moving = true; this.place(c); sfx('lever', c.pos); sfx('cableStart', c.pos); Player.addTrauma(0.15); if (!this.rode) { this.rode = true; GrabPack.showHint('THE CABLE CAR - hold on, it sways'); } }
    }
  },
  submit(vis) {
    const R = RenderQueue, t = Game.time;
    for (const c of this.cars) {
      if (!vis[c.sector]) continue;
      // the cable and its end pulleys
      R.seg('cylLow', MAT.steel, c.cableA, c.cableB, 0.025);
      for (const P of [c.cableA, c.cableB]) { R.trs('cyl', MAT.rustIron, P[0] - 0.12, P[1], P[2], 0, 0, Math.PI / 2, 0.22, 0.24, 0.22); R.trs('box', MAT.steel, P[0], P[1] + 0.35, P[2], 0, 0, 0, 0.4, 0.5, 0.4); }
      // sway while it moves
      const sw = c.moving ? Math.sin(t * 2.2) * 0.035 : Math.sin(t * 0.8) * 0.008, p = c.pos, yaw = c.yaw;
      const cy = Math.cos(yaw), sy = Math.sin(yaw);
      const L = (lx, ly, lz, o) => { o[0] = p[0] + lx * cy + lz * sy + sw * ly * 0.4; o[1] = p[1] + ly; o[2] = p[2] - lx * sy + lz * cy; return o; };
      const hx = CAR_W / 2, hz = CAR_L / 2;
      // floor, roof, corner posts, waist-high red panels with yellow trim, window bars
      L(0, -0.06, 0, _cc.a); R.trs('box', MAT.steel, _cc.a[0], _cc.a[1], _cc.a[2], yaw, 0, sw, CAR_W, 0.12, CAR_L);
      L(0, CAR_H, 0, _cc.a); R.trs('box', MAT.lining, _cc.a[0], _cc.a[1], _cc.a[2], yaw, 0, sw, CAR_W + 0.16, 0.14, CAR_L + 0.16);
      for (const [x, z] of [[-hx, -hz], [hx, -hz], [-hx, hz], [hx, hz]]) { L(x, 0, z, _cc.a); L(x, CAR_H, z, _cc.b); R.segBox(MAT.paint, _cc.a, _cc.b, 0.08); }
      for (const [x, z, w, d] of [[-hx, 0, 0.05, CAR_L], [hx, 0, 0.05, CAR_L], [0, -hz, CAR_W, 0.05], [0, hz, CAR_W, 0.05]]) {
        if (!c.moving && ((c.t < 0.5 && z > 0) || (c.t >= 0.5 && z < 0))) continue;   // the door side is open at a station
        L(x, 0.5, z, _cc.a); R.trs('box', MAT.lining, _cc.a[0], _cc.a[1], _cc.a[2], yaw, 0, sw, w + 0.01, 1.0, d + 0.01);
        L(x, 1.02, z, _cc.a); R.trs('box', MAT.paint, _cc.a[0], _cc.a[1], _cc.a[2], yaw, 0, sw, w + 0.03, 0.06, d + 0.03);
        for (let k = 1; k < 4; k++) { const f = k / 4 - 0.5; L(x + (w > 0.1 ? f * CAR_W : 0), 1.05, z + (d > 0.1 ? f * CAR_L : 0), _cc.a); L(x + (w > 0.1 ? f * CAR_W : 0), CAR_H, z + (d > 0.1 ? f * CAR_L : 0), _cc.b); R.seg('cylLow', MAT.steel, _cc.a, _cc.b, 0.015); }
      }
      // hanger arm up to the trolley, two wheels riding the cable
      L(0, CAR_H, 0, _cc.a); V3.lerp(_cc.b, c.railA, c.railB, c.t); _cc.b[1] -= 0.08;
      R.segBox(MAT.steel, _cc.a, _cc.b, 0.07);
      for (const dz of [-0.25, 0.25]) R.trs('cyl', MAT.rustIron, _cc.b[0] - 0.05, _cc.b[1] + 0.06, _cc.b[2] + dz, 0, 0, Math.PI / 2, 0.11, 0.1, 0.11);
      // the lever by the back wall, and a lamp in the roof
      L(hx - 0.25, 0.9, hz - 0.3, _cc.a); R.trs('box', MAT.steel, _cc.a[0], _cc.a[1], _cc.a[2], yaw, 0, 0, 0.2, 0.3, 0.12);
      L(hx - 0.25, 0.95, hz - 0.3, _cc.a); L(hx - 0.25, 1.3, hz - 0.3 - 0.35 * (c.lever - 0.5), _cc.b); R.seg('cyl', MAT.hazard, _cc.a, _cc.b, 0.025);
      R.trs('sphereLow', MAT.rubber, _cc.b[0], _cc.b[1], _cc.b[2], 0, 0, 0, 0.05, 0.05, 0.05);
      L(0, CAR_H - 0.1, 0, _cc.a); const lm = R.trs('sphereLow', MAT.screen, _cc.a[0], _cc.a[1], _cc.a[2], 0, 0, 0, 0.09, 0.05, 0.09, false);
      if (lm) { const k = c.moving ? 1.6 + 0.4 * Math.sin(t * 9) : 0.9; lm.emis[0] = 1.8 * k; lm.emis[1] = 1.3 * k; lm.emis[2] = 0.6 * k; }
    }
  }
};
const _cc = { a: V3.create(), b: V3.create() };
