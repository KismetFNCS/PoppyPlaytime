// =====================================================================================
// LEVEL: "Posie Playwright" Chapter 6: A Better Place - the builders every level is made with, and the build.
//   S0 The Ward -> S1 A Better Place -> S2 The Production Floor -> S3 The Lower Lab Corridors
//   -> S4 The Core Reactor -> S5 Sunnyside Home  (Ward and Chapter build them; freight lifts join them)
// Geometry is batched per sector (streaming unit); colliders feed the BVH; gameplay objects
// are ECS entities.
// =====================================================================================

// lever handle angles: 0 = straight up, positive tilts out toward the player (pulling it DOWN toward you)
const LEVER_UP = -0.3, LEVER_DOWN = 2.3;
// how far out from a receptacle's point the face the hand lands on sits (the player's socket models are placed so
// their front is here, at their full depth); a power node's arc box hangs with its back this far behind its point
const SOCKET_FACE = 0.08, NODE_BACK = -0.11;
// the power poles - the relay posts you wrap the blue cable round - are your lamp post: this tall, its pole
// thickened by POLE_W so the cable sits on it
const POLE_H = 2.1, POLE_W = 1.35;
const SECTOR_NAMES = ['THE WARD', 'A BETTER PLACE', 'THE PRODUCTION FLOOR', 'THE LOWER LAB CORRIDORS', 'THE CORE REACTOR', 'SUNNYSIDE HOME', 'THE CHASM'];

const Level = {
  sectors: [], doors: [], batches: [], builders: [], portals: [],
  pegs: [], sources: [], receptacles: [], levers: [], tapes: [], steam: [], vents: [], triggers: [], lockers: [],
  lightEntities: [], fixtures: [], decor: [], breakables: [], namedPanels: {}, cages: [], ducts: [], screens: [],
  spawn: { pos: V3.create(0, 0, 5.5), yaw: 0 },
  // the menu backdrop: the Epxirtype standing in the Lower Lab Corridors
  menuCam: { pos: V3.create(-1.1, 1.2, -146), yaw: -0.02, pitch: 0.12 },
  menuMonster: { pos: V3.create(0.9, 0, -151), yaw: 0 },
  nav: null,

  reset() {
    this.sectors.length = 0; this.doors.length = 0; this.batches.length = 0; this.builders.length = 0; this.portals.length = 0;
    this.pegs.length = 0; this.sources.length = 0; this.receptacles.length = 0; this.levers.length = 0; this.tapes.length = 0;
    this.steam.length = 0; this.vents.length = 0; this.triggers.length = 0; this.lockers.length = 0; this.lightEntities.length = 0; this.fixtures.length = 0;
    this.decor.length = 0; this.breakables.length = 0; this.namedPanels = {}; this.pushables.length = 0; this.namedPush = {}; this.elements.length = 0; this.cages.length = 0; this.ducts.length = 0; this.screens.length = 0;
  },
  // things the PRESSURE hand breaks. kind:
  //   'panel' - a cracked board over a gap: a charged (yellow or red) hit smashes it
  //   'vent'  - a closed steel vent cover: same, a charged hit bursts it off its screws
  //   'glass' - a clear pane or display case you see straight through; every hit cracks it a little more (a
  //             weak hit one step, yellow two, red all three) and on the third step it shatters. The cracks are
  //             only drawn once you have started cracking it, spreading from where it was hit.
  breakable(sector, x0, y0, z0, x1, y1, z1, kind) {
    const k = kind || 'panel';
    const c = Physics.addBox(x0, y0, z0, x1, y1, z1, k === 'glass' ? LAYER.INTERACTIVE_PUZZLE : LAYER.WORLD_STATIC, k === 'panel' ? SURFACE.WOOD : SURFACE.METAL, -1, true, sector);
    const b = { sector, kind: k, collider: c, broken: false, t: 0, cracks: 0, hp: V3.create(), c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], h: [(x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2] };
    this.breakables.push(b);
    return b;
  },
  breakableFor(col) { for (const b of this.breakables) if (b.collider === col) return b; return null; },
  breakPanel(b) {
    b.broken = true; b.collider.enabled = false; b.t = 0;
    V3.set(_lv.p, b.c[0], b.c[1], b.c[2]);
    if (b.kind === 'glass') { sfx('glassShatter', _lv.p); Particles.burst(_lv.p, 46, 'spark'); Particles.burst(_lv.p, 14, 'debris'); }
    else if (b.kind === 'gel') { sfx('glassShatter', _lv.p); sfx('gelSquelch', _lv.p); Particles.burst(_lv.p, 40, 'steam'); Particles.burst(_lv.p, 30, 'spark'); Particles.burst(_lv.p, 20, 'debris'); GrabPack.showHint('THE FROZEN GEL SHATTERS'); }
    else { sfx(b.kind === 'vent' ? 'ventBurst' : 'shatter', _lv.p); Particles.burst(_lv.p, 40, 'debris'); Particles.burst(_lv.p, 16, 'spark'); }
    EventBus.emit(EV.NOISE, b.c[0], b.c[1], b.c[2], 14, 0);
  },
  // one hit from the PRESSURE hand with this much charge (0..1), landing at 'at'
  hitBreakable(b, charge, at) {
    if (b.broken) return;
    // (a scene can hold a pane together until it is ready for you to come through it: LowerLab.guard)
    if (b.guard && !b.guard(b, charge, at)) return;
    // rose gel: soft, it swallows any blast; frozen solid (the CONDUIT's ICE) a PRESSURE blast shatters it
    if (b.kind === 'gel') {
      if (b.frozenT > 0 && charge >= 0.3) this.breakPanel(b);
      else if (b.frozenT > 0) { sfx('glassCrack', at || b.c); GrabPack.showHint('IT CRACKS - hold longer, more pressure'); }
      else ElementKit.gelHit(b, at || V3.set(_lv.p, b.c[0], b.c[1], b.c[2]));
      return;
    }
    if (b.kind === 'glass') {
      if (!b.cracks) V3.copy(b.hp, at || V3.set(_lv.p, b.c[0], b.c[1], b.c[2]));
      b.cracks += charge >= 0.85 ? 3 : charge >= 0.45 ? 2 : 1;
      if (b.cracks >= 3) this.breakPanel(b);
      else { sfx('glassCrack', b.hp); Particles.burst(b.hp, 6, 'spark'); }
      return;
    }
    if (charge >= 0.45) { this.breakPanel(b); return; }
    sfx('thump', at || b.c);
    GrabPack.showHint(b.kind === 'vent' ? 'THE COVER HOLDS - hold fire longer to build up pressure' : 'NOT ENOUGH PRESSURE - hold fire longer');
  },
  resetBreakables() {
    for (const b of this.breakables) { b.broken = false; b.cracks = 0; b.collider.enabled = true; if (b.kind === 'gel') b.frozenT = 0; }
    for (const p of this.pushables) this.placePushable(p, p.home[0], p.home[1]);
  },
  // a CONDUIT beacon on the wall (its face points along n): 'FIRE', 'SHOCK' or 'ICE' - see ElementKit
  elements: [],
  elementSource(sector, x, y, z, nx, nz, el) {
    const o = { sector, el, pos: V3.create(x, y, z), n: V3.create(nx, 0, nz) };
    // (a flat hazard plate on the wall now: its box stands only as far out as the plate's core)
    o.collider = Physics.addBox(x - 0.36 - nx * 0.22, y - 0.45, z - 0.36 - nz * 0.22, x + 0.36 - nx * 0.22, y + 0.45, z + 0.36 - nz * 0.22, LAYER.GRAB_RECEPTACLE, SURFACE.METAL, -1, true, sector);
    o.collider.kind = 'element'; o.collider.ref = o;
    this.elements.push(o);
    return o;
  },
  // the CONDUIT's beacons and the closets they open, on six floors (ElementKit)
  placeElementSources() { ElementKit.place(this); },
  // a heavy crate stamped with the green hand-scanner mark: too heavy to move by hand, but a charged PRESSURE
  // hit shoves it a few metres along whichever way you hit it (straight along a wall, it never twists)
  pushables: [], namedPush: {},
  pushable(sector, x, z, hx, hz, hy, name) {
    const c = Physics.addBox(x - hx, 0, z - hz, x + hx, hy * 2, z + hz, LAYER.WORLD_STATIC, SURFACE.WOOD, -1, true, sector);
    const p = { sector, collider: c, home: [x, z], x, z, hx, hz, hgt: hy * 2, fx: x, fz: z, tx: x, tz: z, t: 1, moved: false };
    this.pushables.push(p);
    if (name) this.namedPush[name] = p;
    return p;
  },
  pushableFor(col) { for (const p of this.pushables) if (p.collider === col) return p; return null; },
  placePushable(p, x, z) {
    p.x = p.fx = p.tx = x; p.z = p.fz = p.tz = z; p.t = 1; p.moved = Math.hypot(x - p.home[0], z - p.home[1]) > 0.5;
    V3.set(p.collider.min, x - p.hx, 0, z - p.hz); V3.set(p.collider.max, x + p.hx, p.hgt, z + p.hz);
  },
  // (cap: the furthest it may go - a crate yanked toward you stops short of your feet)
  pushCrate(p, dir, charge, cap) {
    if (p.t < 1) return;
    if (charge < 0.45) { sfx('thump', V3.set(_lv.p, p.x, 0.6, p.z)); GrabPack.showHint('TOO HEAVY - build up pressure, then let go'); return; }
    // slide along the main axis of the hit; stop short of whatever is in the way (checked along both edges)
    const ax = Math.abs(dir[0]) > Math.abs(dir[2]), sg = (ax ? dir[0] : dir[2]) > 0 ? 1 : -1;
    const want = 1.2 + charge * 2.2, half = ax ? p.hx : p.hz, side = ax ? p.hz : p.hx;
    V3.set(_lv.d, ax ? sg : 0, 0, ax ? 0 : sg);
    let free = cap === undefined ? want : Math.min(want, cap);
    p.collider.enabled = false;
    for (const o of [-0.85, 0, 0.85]) for (const y of [0.25, p.hgt - 0.15]) {
      V3.set(_lv.p, p.x + (ax ? sg * half : o * side), y, p.z + (ax ? o * side : sg * half));
      if (Physics.raycast(_lv.p, _lv.d, want + 0.05, LAYER.SOLID, _lv.hit)) free = Math.min(free, _lv.hit.t - 0.05);
    }
    p.collider.enabled = true;
    V3.set(_lv.p, p.x, 0.6, p.z);
    if (free < 0.15) { sfx('thump', _lv.p); Player.addTrauma(0.1); return; }
    p.fx = p.x; p.fz = p.z; p.tx = p.x + (ax ? sg * free : 0); p.tz = p.z + (ax ? 0 : sg * free); p.t = 0;
    sfx('crateScrape', _lv.p); Particles.burst(_lv.p, 10, 'debris'); EventBus.emit(EV.NOISE, p.x, 0.5, p.z, 9, 0);
  },
  updatePushables(dt) {
    for (const p of this.pushables) {
      if (p.t >= 1) continue;
      p.t = Math.min(1, p.t + dt / 0.55);
      const e = 1 - (1 - p.t) * (1 - p.t) * (1 - p.t);
      p.x = p.fx + (p.tx - p.fx) * e; p.z = p.fz + (p.tz - p.fz) * e;
      V3.set(p.collider.min, p.x - p.hx, 0, p.z - p.hz); V3.set(p.collider.max, p.x + p.hx, p.hgt, p.z + p.hz);
      if (p.t >= 1) { p.moved = Math.hypot(p.x - p.home[0], p.z - p.home[1]) > 0.5; V3.set(_lv.p, p.x, 0.3, p.z); sfx('thump', _lv.p); Particles.burst(_lv.p, 8, 'debris'); }
    }
  },
  // a crawl duct: a low steel tunnel (1.3 m high - crouch to get through). axis 'x' or 'z' = its long direction;
  // open: the side ('n'|'s'|'e'|'w') that has the entrance (the rest is closed)
  // clad / cladTop: build it INTO the wall - the duct is cased in the room's wall material up to cladTop, so
  // all you see is a thick section of wall with a framed vent opening at floor level (its grate kicked out
  // onto the floor) and a dim caged bulb down inside
  duct(sector, x0, z0, x1, z1, open, openA, openB, clad, cladTop) {
    const H = 1.55, T = 0.1;   // crawl spaces: roomy enough to crawl on hands and knees (crouched you stand 1.15 tall)
    this.solid(sector, x0, H, z0, x1, H + T, z1, MAT.steel, SURFACE.METAL);
    const wall = (side, a0, a1) => {
      if (side === 'w') this.solid(sector, x0 - T, 0, a0, x0, H + T, a1, MAT.steel, SURFACE.METAL);
      if (side === 'e') this.solid(sector, x1, 0, a0, x1 + T, H + T, a1, MAT.steel, SURFACE.METAL);
      if (side === 'n') this.solid(sector, a0, 0, z0 - T, a1, H + T, z0, MAT.steel, SURFACE.METAL);
      if (side === 's') this.solid(sector, a0, 0, z1, a1, H + T, z1 + T, MAT.steel, SURFACE.METAL);
    };
    for (const side of ['w', 'e', 'n', 's']) {
      const lo = side === 'w' || side === 'e' ? z0 : x0, hi = side === 'w' || side === 'e' ? z1 : x1;
      if (side !== open) { wall(side, lo, hi); continue; }
      wall(side, lo, openA); wall(side, openB, hi);
    }
    for (let k = 0; k < 6; k++) { const t = (k + 0.5) / 6; this.geom(sector, x0 + (x1 - x0) * t - 0.02, H - 0.04, z0, x0 + (x1 - x0) * t + 0.02, H, z1, MAT.rustIron); }
    if (clad) {
      const top = cladTop || H + 1.5, e = 0.03;
      // the mass of wall over the duct
      this.solid(sector, x0 - T, H + T, z0 - T, x1 + T, top, z1 + T, clad, SURFACE.CONCRETE);
      // facings on every side, leaving the entrance open
      const face = (side, a0, a1, y0, y1) => {
        if (side === 'w') this.geom(sector, x0 - T - e, y0, a0, x0 - T, y1, a1, clad);
        if (side === 'e') this.geom(sector, x1 + T, y0, a0, x1 + T + e, y1, a1, clad);
        if (side === 'n') this.geom(sector, a0, y0, z0 - T - e, a1, y1, z0 - T, clad);
        if (side === 's') this.geom(sector, a0, y0, z1 + T, a1, y1, z1 + T + e, clad);
      };
      for (const side of ['w', 'e', 'n', 's']) {
        const lo = (side === 'w' || side === 'e' ? z0 : x0) - T, hi = (side === 'w' || side === 'e' ? z1 : x1) + T;
        if (side !== open) { face(side, lo, hi, 0, top); continue; }
        face(side, lo, openA, 0, top); face(side, openB, hi, 0, top); face(side, openA, openB, H, top);
        // the vent frame: two steel posts and a lintel standing proud of the wall, with a row of bolts
        const o = 0.07, xz = side === 'w' ? x0 - T - o : side === 'e' ? x1 + T : side === 'n' ? z0 - T - o : z1 + T;
        const post = (a) => side === 'w' || side === 'e' ? this.geom(sector, xz, 0, a - 0.05, xz + o, H + 0.08, a + 0.05, MAT.steel) : this.geom(sector, a - 0.05, 0, xz, a + 0.05, H + 0.08, xz + o, MAT.steel);
        post(openA); post(openB);
        if (side === 'w' || side === 'e') this.geom(sector, xz, H, openA - 0.05, xz + o, H + 0.1, openB + 0.05, MAT.steel); else this.geom(sector, openA - 0.05, H, xz, openB + 0.05, H + 0.1, xz + o, MAT.steel);
        // its grate, knocked out and lying on the floor in front of the hole
        const mid = (openA + openB) / 2, out = side === 'w' || side === 'n' ? -1 : 1;
        if (side === 'w' || side === 'e') this.geom(sector, xz + out * 0.5 - 0.45, 0.01, mid - 0.45, xz + out * 0.5 + 0.45, 0.045, mid + 0.45, MAT.grating);
        else this.geom(sector, mid - 0.45, 0.01, xz + out * 0.5 - 0.45, mid + 0.45, 0.045, xz + out * 0.5 + 0.45, MAT.grating);
      }
      // a caged bulb down inside, so you can see the way in
      this.light(sector, (x0 + x1) / 2, H - 0.15, (z0 + z1) / 2, LIGHTING.fillColor, 0.9, 2.6, 1, 'bulb', 0.2);
    }
    this.ducts.push({ sector, x0, z0, x1, z1, y0: 0 });
  },
  // a barred cage over a pickup (drawn until its lock receptacle is powered)
  // barred cage / portcullis: lock = the receptacle that lifts it; door = (optional) a door whose opening lifts it
  // too; solid = the bars block you while they are down
  cage(sector, x0, z0, x1, z1, h, lock, door, solid) {
    const C = { sector, x0, z0, x1, z1, h, lock, door: door || null, lift: 0, col: null };
    if (solid) C.col = Physics.addBox(x0 - 0.05, 0, z0 - 0.05, x1 + 0.05, h, z1 + 0.05, LAYER.WORLD_STATIC, SURFACE.METAL, -1, true, sector);
    this.cages.push(C);
    return C;
  },

  sector(id, name, x0, z0, x1, z1, h) {
    const s = { id, name, min: V3.create(x0, -0.5, z0), max: V3.create(x1, h + 0.5, z1), h, monsterActive: false };
    this.sectors[id] = s;
    this.builders[id] = makeMeshBuilder();
    return s;
  },

  // sector ids need not be contiguous: a removed area leaves a gap (Act III keeps the Heart at 17)
  // (the boxes of two levels can overlap on the plan: then it is the level you are in)
  inSector(s, x, z) { return s && x >= s.min[0] - 0.01 && x <= s.max[0] + 0.01 && z >= s.min[2] - 0.01 && z <= s.max[2] + 0.01; },
  sectorAt(x, z) {
    const g = typeof Game !== 'undefined' ? Game.stage : 0; if (this.inSector(this.sectors[g], x, z)) return g;
    for (let i = 0; i < this.sectors.length; i++) {
      const s = this.sectors[i];
      if (this.inSector(s, x, z)) return i;
    }
    return -1;
  },

  // Solid box: geometry in the sector batch + a static collider.
  // (mat may be a two-tone wall: [below, above, the height they meet at, the rail's material])
  solid(sector, x0, y0, z0, x1, y1, z1, mat, surface, layer, noGeom) {
    if (Array.isArray(mat)) {
      const ys = mat[2], lo = Math.min(y0, y1), hi = Math.max(y0, y1), ax = Math.min(x0, x1), bx = Math.max(x0, x1), az = Math.min(z0, z1), bz = Math.max(z0, z1);
      if (hi <= ys) this.geom(sector, ax, lo, az, bx, hi, bz, mat[0]); else if (lo >= ys) this.geom(sector, ax, lo, az, bx, hi, bz, mat[1]);
      else { this.geom(sector, ax, lo, az, bx, ys, bz, mat[0]); this.geom(sector, ax, ys, az, bx, hi, bz, mat[1]); this.geom(sector, ax - 0.014, ys - 0.045, az - 0.014, bx + 0.014, ys + 0.03, bz + 0.014, mat[3] === undefined ? MAT.steel : mat[3]); }
      return Physics.addBox(x0, y0, z0, x1, y1, z1, layer || LAYER.WORLD_STATIC, surface || SURFACE.CONCRETE, -1, false, sector);
    }
    if (!noGeom) this.builders[sector].box(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1), Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1), mat);
    return Physics.addBox(x0, y0, z0, x1, y1, z1, layer || LAYER.WORLD_STATIC, surface || SURFACE.CONCRETE, -1, false, sector);
  },
  geom(sector, x0, y0, z0, x1, y1, z1, mat) {
    this.builders[sector].box(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1), Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1), mat);
  },

  // Room shell with 0.25 m half-walls per room (shared walls are two halves, no z-fighting).
  // openings: { n|s|e|w: [ [a, b, height], ... ] }  (n = min z side, s = max z side)
  // ceiling height over a point (rooms built with room(); open areas count as tall)
  ceilingAt(x, z) {
    let h = 99;
    if (this.roomBoxes) for (const b of this.roomBoxes) if (x >= b[0] && x <= b[2] && z >= b[1] && z <= b[3]) h = Math.min(h, b[4]);
    return h;
  },
  room(id, x0, z0, x1, z1, h, floorMat, wallMat, ceilMat, openings, floorSurface) {
    const T = 0.25, s = this.sectors[id];
    (this.roomBoxes || (this.roomBoxes = [])).push([x0, z0, x1, z1, h, id]);
    this.solid(id, x0 - T, -0.5, z0 - T, x1 + T, 0, z1 + T, floorMat, floorSurface);
    this.solid(id, x0 - T, h, z0 - T, x1 + T, h + 0.4, z1 + T, ceilMat);
    const wall = (side, a0, a1) => {
      const ops = (openings && openings[side]) || [];
      const sorted = ops.slice().sort((p, q) => p[0] - q[0]);
      let cursor = a0;
      const piece = (p0, p1, y0, y1) => {
        if (p1 - p0 < 0.01 || y1 - y0 < 0.01) return;
        if (side === 'n') this.solid(id, p0, y0, z0 - T, p1, y1, z0, wallMat);
        else if (side === 's') this.solid(id, p0, y0, z1, p1, y1, z1 + T, wallMat);
        else if (side === 'w') this.solid(id, x0 - T, y0, p0, x0, y1, p1, wallMat);
        else this.solid(id, x1, y0, p0, x1 + T, y1, p1, wallMat);
      };
      for (const o of sorted) {
        piece(cursor, o[0], 0, h);
        piece(o[0], o[1], o[2], h);
        cursor = o[1];
      }
      piece(cursor, a1, 0, h);
      // baseboard hazard trim along the wall (visual only)
      const trimMat = MAT.rustIron;
      if (side === 'n') this.geom(id, a0, 0, z0, a1, 0.18, z0 + 0.04, trimMat);
      else if (side === 's') this.geom(id, a0, 0, z1 - 0.04, a1, 0.18, z1, trimMat);
      else if (side === 'w') this.geom(id, x0, 0, a0, x0 + 0.04, 0.18, a1, trimMat);
      else this.geom(id, x1 - 0.04, 0, a0, x1, 0.18, a1, trimMat);
    };
    wall('n', x0 - T, x1 + T); wall('s', x0 - T, x1 + T); wall('w', z0, z1); wall('e', z0, z1);
    // ceiling beams every 4 m (visual depth cues)
    for (let z = z0 + 2; z < z1 - 1; z += 4) this.geom(id, x0, h - 0.45, z - 0.18, x1, h, z + 0.18, MAT.steel);
    return s;
  },

  // Vertical shutter door filling an opening on a wall line. axis 'z' = wall runs along x at z = line.
  // style 'ward': a pair of hospital swing doors in a plain enamel frame (Doors.submitWard), not a shutter
  door(id, sectorA, sectorB, axis, line, a, b, height, startOpen, style) {
    const e = World.create();
    const thick = 0.3;
    const c = axis === 'z'
      ? Physics.addBox(a, 0, line - thick / 2, b, height, line + thick / 2, LAYER.DOOR, SURFACE.METAL, e, true, sectorA)
      : Physics.addBox(line - thick / 2, 0, a, line + thick / 2, height, b, LAYER.DOOR, SURFACE.METAL, e, true, sectorA);
    const d = {
      id, entity: e, sectorA, sectorB, axis, line, a, b, height, thick, collider: c,
      open: startOpen ? 1 : 0, target: startOpen ? 1 : 0, speed: 0.55, locked: false, slamSpeed: 3.5, moving: false,
      initialOpen: startOpen ? 1 : 0, style: style || ''
    };
    World.add(e, 'door', d);
    this.doors.push(d);
    this.portals.push(d);
    // hazard-striped jambs, both sectors (a ward door: a slim cream frame with a chrome edge)
    for (const s of [sectorA, sectorB]) {
      if (s < 0) continue;
      if (style === 'ward') {
        const F = MAT.enamel, f = 0.09, dp = 0.3;
        if (axis === 'z') { this.geom(s, a - f, 0, line - dp, a, height + f, line + dp, F); this.geom(s, b, 0, line - dp, b + f, height + f, line + dp, F); this.geom(s, a, height, line - dp, b, height + f, line + dp, F); }
        else { this.geom(s, line - dp, 0, a - f, line + dp, height + f, a, F); this.geom(s, line - dp, 0, b, line + dp, height + f, b + f, F); this.geom(s, line - dp, height, a, line + dp, height + f, b, F); }
        continue;
      }
      if (axis === 'z') {
        this.geom(s, a - 0.22, 0, line - 0.32, a, height + 0.2, line + 0.32, MAT.hazard);
        this.geom(s, b, 0, line - 0.32, b + 0.22, height + 0.2, line + 0.32, MAT.hazard);
        this.geom(s, a - 0.22, height, line - 0.32, b + 0.22, height + 0.25, line + 0.32, MAT.hazard);
      } else {
        this.geom(s, line - 0.32, 0, a - 0.22, line + 0.32, height + 0.2, a, MAT.hazard);
        this.geom(s, line - 0.32, 0, b, line + 0.32, height + 0.2, b + 0.22, MAT.hazard);
        this.geom(s, line - 0.32, height, a - 0.22, line + 0.32, height + 0.25, b + 0.22, MAT.hazard);
      }
    }
    return d;
  },
  doorById(id) { for (const d of this.doors) if (d.id === id) return d; return null; },

  light(sector, x, y, z, colorHex, intensity, radius, flicker, fixture, scatter) {
    const e = World.create();
    const L = C.light(colorHex, intensity, radius, flicker, sector);
    L.pos = V3.create(x, y, z);
    L.base = intensity;
    L.scatter = scatter === undefined ? 1.0 : scatter;
    L.fixture = fixture || 'none';
    L.entity = e;
    L.colorHex = colorHex;
    World.add(e, 'light', L);
    this.lightEntities.push(L);
    return L;
  },
  tube(sector, x, y, z, alongX, flicker) {
    const L = this.light(sector, x, y - 0.2, z, LIGHTING.fillColor, 7.5, 11, flicker, alongX ? 'tubeX' : 'tubeZ', 0.22);
    return L;
  },
  emergency(sector, x, y, z) { return this.light(sector, x, y, z, LIGHTING.emergencyColor, 6.0, 9, 3, 'cage', 0.32); },
  hazardLamp(sector, x, y, z) { return this.light(sector, x, y, z, LIGHTING.hazardColor, 3.0, 5, 0, 'bulb', 0.4); },

  peg(sector, x, z, relay, label) {
    const e = World.create();
    const p = { id: this.pegs.length, entity: e, sector, x, z, pos: V3.create(x, 0, z), radius: relay ? 0.085 : 0.22, height: relay ? POLE_H * 0.86 : 3.4, relay, linked: false, label: label || '' };
    World.add(e, 'peg', p);
    this.pegs.push(p);
    this.solid(sector, x - p.radius, 0, z - p.radius, x + p.radius, p.height, z + p.radius, MAT.copper, SURFACE.METAL, LAYER.INTERACTIVE_PUZZLE, true);
    // (the light is the lamp post's globe)
    if (relay) p.light = this.light(sector, x, POLE_H * 0.915, z, PALETTE.sourceGlow, 0, 3.5, 0, 'none', 0.25);   // dark until powered
    return p;
  },
  // nx/nz: outward wall normal the node faces
  powerSource(sector, x, y, z, nx, nz) {
    const e = World.create();
    const s = { entity: e, sector, pos: V3.create(x, y, z), n: V3.create(nx, 0, nz), id: this.sources.length };
    s.collider = Physics.addBox(x - 0.45 + nx * 0.2, y - 0.45, z - 0.45 + nz * 0.2, x + 0.45 + nx * 0.2, y + 0.45, z + 0.45 + nz * 0.2, LAYER.GRAB_RECEPTACLE, SURFACE.METAL, e, false, sector);
    s.collider.kind = 'source'; s.collider.ref = s;
    World.add(e, 'source', s);
    this.sources.push(s);
    s.light = this.light(sector, x + nx * 0.6, y, z + nz * 0.6, PALETTE.sourceGlow, 3.0, 5, 0, 'none', 0.5);
    return s;
  },
  // a receptacle: needs no power = a HAND SCANNER (blue unless its maker sets scanCol 'red' - it never flips on its
  // own); needs power = a POWER SOCKET for a live cable (or, with r.charge, an ELECTRIC SCANNER, or with r.cellKey
  // a POWER TERMINAL)
  receptacle(sector, x, y, z, nx, nz, requiresPower, requires, action, label) {
    const e = World.create();
    const r = { entity: e, sector, pos: V3.create(x, y, z), n: V3.create(nx, 0, nz), requiresPower, requires: requires || [], action, powered: false, label: label || '', denyFlash: 0, scanT: -1, scanPending: false, scanOk: false, scanCol: 'blue' };
    r.collider = Physics.addBox(x - 0.4 + nx * 0.18, y - 0.4, z - 0.4 + nz * 0.18, x + 0.4 + nx * 0.18, y + 0.4, z + 0.4 + nz * 0.18, LAYER.GRAB_RECEPTACLE, SURFACE.METAL, e, false, sector);
    r.collider.kind = 'receptacle'; r.collider.ref = r;
    World.add(e, 'receptacle', r);
    this.receptacles.push(r);
    r.light = this.light(sector, x + nx * 0.5, y + 0.55, z + nz * 0.5, PALETTE.receptacleIdle, 1.4, 3, 0, 'none', 0.3);
    return r;
  },
  lever(sector, x, y, z, nx, nz, action) {
    const e = World.create();
    const l = { entity: e, sector, pos: V3.create(x, y, z), n: V3.create(nx, 0, nz), pulled: false, angle: LEVER_UP, action, wrench: 0, grab: null };
    l.collider = Physics.addBox(x - 0.32 + nx * 0.3, y - 0.32, z - 0.32 + nz * 0.3, x + 0.32 + nx * 0.3, y + 0.42, z + 0.32 + nz * 0.3, LAYER.GRAB_RECEPTACLE, SURFACE.METAL, e, false, sector);
    l.collider.kind = 'lever'; l.collider.ref = l;
    World.add(e, 'lever', l);
    this.levers.push(l);
    return l;
  },
  // world position of a lever's handle knob for its current angle
  leverKnob(l, out) {
    const p = l.pos, n = l.n;
    out[0] = p[0] + n[0] * (0.1 + Math.sin(l.angle) * 0.5); out[1] = p[1] + Math.cos(l.angle) * 0.5; out[2] = p[2] + n[2] * (0.1 + Math.sin(l.angle) * 0.5);
    return out;
  },
  tape(sector, x, y, z, tapeId) {
    const e = World.create();
    const t = { entity: e, sector, pos: V3.create(x, y, z), tapeId, collected: false };
    World.add(e, 'tape', t);
    this.tapes.push(t);
    t.light = this.light(sector, x, y + 0.5, z, LIGHTING.hazardColor, 1.2, 2.5, 0, 'none', 0.2);
    return t;
  },
  // Hide locker against a wall; yaw = direction the door faces (0 = -z)
  locker(sector, x, z, yaw) {
    const fx = -Math.sin(yaw), fz = -Math.cos(yaw);
    const L = { id: this.lockers.length, sector, pos: V3.create(x, 0, z), yaw, front: V3.create(x + fx * 0.75, 0, z + fz * 0.75), door: 0, doorTarget: 0, occupied: false };
    const hx = Math.abs(fx) > 0.5 ? 0.3 : 0.38, hz = Math.abs(fx) > 0.5 ? 0.38 : 0.3;
    L.collider = Physics.addBox(x - hx, 0, z - hz, x + hx, 2.05, z + hz, LAYER.WORLD_STATIC, SURFACE.METAL, -1, false, sector);
    this.lockers.push(L);
    return L;
  },
  steamVent(sector, x, z, period, duty, phase) {
    const e = World.create();
    const s = { entity: e, sector, pos: V3.create(x, 0.15, z), period, duty, phase, active: true, burst: 0, emitAcc: 0 };
    World.add(e, 'steam', s);
    this.steam.push(s);
    this.solid(sector, x - 0.35, 0, z - 0.35, x + 0.35, 0.18, z + 0.35, MAT.grating, SURFACE.METAL);
    return s;
  },
  vent(sector, x, y, z, nx, nz) {
    const v = { id: this.vents.length, sector, pos: V3.create(x, y, z), exit: V3.create(x + nx * 0.9, 0, z + nz * 0.9), n: V3.create(nx, 0, nz) };
    // grate panel in the wall (visual)
    if (Math.abs(nx) > 0.5) this.geom(sector, x - 0.06, y - 0.55, z - 0.6, x + 0.06, y + 0.55, z + 0.6, MAT.grating);
    else if (Math.abs(nz) > 0.5) this.geom(sector, x - 0.6, y - 0.55, z - 0.06, x + 0.6, y + 0.55, z + 0.06, MAT.grating);
    else this.geom(sector, x - 0.7, y - 0.06, z - 0.7, x + 0.7, y + 0.06, z + 0.7, MAT.grating);
    this.vents.push(v);
    return v;
  },
  trigger(x0, z0, x1, z1, action, once) {
    const t = { min: V3.create(Math.min(x0, x1), -1, Math.min(z0, z1)), max: V3.create(Math.max(x0, x1), 5, Math.max(z0, z1)), action, once: once !== false, fired: false };
    this.triggers.push(t);
    return t;
  },

  // ---------- props ----------
  crate(sector, x, z, s, stack) {
    const n = stack || 1;
    for (let i = 0; i < n; i++) {
      const o = (i % 2) * 0.12;
      this.solid(sector, x - s / 2 + o, i * s, z - s / 2 - o, x + s / 2 + o, (i + 1) * s, z + s / 2 - o, MAT.wood, SURFACE.WOOD, 0, true);
      Dress.on(this, sector, x * 3 + z + i).at(x + o, z - o, i * 0.06, i * s).crate1(s, i + Math.round(Math.abs(x)));
    }
  },
  tank(sector, x, z, r, h) {
    const s = this.sectors[sector]; Dress.on(this, sector, x + z).at(x, z, Math.atan2((s.min[0] + s.max[0]) / 2 - x, (s.min[2] + s.max[2]) / 2 - z)).tank1(r, h);
    this.solid(sector, x - r * 0.85, 0, z - r * 0.85, x + r * 0.85, h, z + r * 0.85, MAT.steel, SURFACE.METAL, LAYER.WORLD_STATIC, true);
  },
  pipeX(sector, x0, x1, y, z, r, mat) {
    const m = M4.create();
    M4.compose(m, x0, y, z, 0, 0, -Math.PI / 2, 1, 1, 1);
    this.builders[sector].cylinder(0, 0, 0, x1 - x0, r, 10, mat || MAT.rustIron, m, false);
  },
  pipeZ(sector, z0, z1, y, x, r, mat) {
    const m = M4.create();
    M4.compose(m, x, y, z0, 0, Math.PI / 2, 0, 1, 1, 1);
    this.builders[sector].cylinder(0, 0, 0, z1 - z0, r, 10, mat || MAT.rustIron, m, false);
  },
  pipeY(sector, x, z, y0, y1, r, mat) { this.builders[sector].cylinder(x, z, y0, y1, r, 10, mat || MAT.rustIron, null, false); },
  conveyor(sector, x0, z0, x1, z1) {
    this.solid(sector, x0, 0, z0, x1, 0.85, z1, MAT.steel, SURFACE.METAL, 0, true);
    const alongX = (x1 - x0) > (z1 - z0);
    Dress.on(this, sector, x0).at((x0 + x1) / 2, (z0 + z1) / 2, alongX ? Math.PI / 2 : 0).belt1(alongX ? z1 - z0 : x1 - x0, alongX ? x1 - x0 : z1 - z0);
  },
  spoolMachine(sector, x, z) {
    this.solid(sector, x - 1.0, 0, z - 0.8, x + 1.0, 1.1, z + 0.8, MAT.steel, SURFACE.METAL);
    const m = M4.create();
    M4.compose(m, x - 0.75, 1.75, z, 0, 0, -Math.PI / 2, 1, 1, 1);
    this.builders[sector].cylinder(0, 0, 0, 1.5, 0.55, 16, MAT.furViolet, m);
    M4.compose(m, x - 0.85, 1.75, z, 0, 0, -Math.PI / 2, 1, 1, 1);
    this.builders[sector].cylinder(0, 0, 0, 0.1, 0.75, 16, MAT.copper, m);
    M4.compose(m, x + 0.75, 1.75, z, 0, 0, -Math.PI / 2, 1, 1, 1);
    this.builders[sector].cylinder(0, 0, 0, 0.1, 0.75, 16, MAT.copper, m);
    this.solid(sector, x - 0.9, 1.1, z - 0.6, x + 0.9, 2.5, z + 0.6, MAT.steel, SURFACE.METAL, LAYER.WORLD_STATIC, true);
  },
  // an extra CRT (no tape): yaw = the way its screen faces; it shows static, or the tape playing in this room
  // (tv: which of the six kinds of set, TVS; left out, they take turns)
  screen(sector, x, y, z, yaw, sc, tv) { this.screens.push({ sector, x, y, z, yaw, sc, tv: tv === undefined ? (this.screens.length * 5 + 2) % 6 : tv }); },
  // a straight flight of stairs from (x0..x1) rising along z from za (bottom, floor y0) to zb (top, height y1);
  // every riser stays under the step height
  stairs(sector, x0, x1, za, zb, y0, y1, mat) {
    const n = Math.ceil((y1 - y0) / 0.3), dz = (zb - za) / n;
    for (let i = 0; i < n; i++) {
      const z0 = za + dz * i, z1 = za + dz * (i + 1), top = y0 + (y1 - y0) * (i + 1) / n;
      this.solid(sector, x0, 0, Math.min(z0, z1), x1, top, Math.max(z0, z1), mat || MAT.steel, SURFACE.METAL);
      this.geom(sector, x0, top - 0.02, Math.min(z0, z1), x1, top + 0.005, Math.min(z0, z1) + 0.05, MAT.hazard);
    }
  },
  // a guard rail along a walkway edge (solid, so you cannot walk off): posts, a top rail and a mid rail
  // (look 'wood': a timber hand rail on square posts, for places that are not a factory)
  rail(sector, x0, z0, x1, z1, y, look) {
    const wood = look === 'wood', post = wood ? MAT.wood : MAT.steel, pw = wood ? 0.05 : 0.03;
    this.solid(sector, x0 - 0.03, y, z0 - 0.03, x1 + 0.03, y + 1.05, z1 + 0.03, post, wood ? SURFACE.WOOD : SURFACE.METAL, LAYER.WORLD_STATIC, true);
    this.geom(sector, x0 - (wood ? 0.06 : 0.03), y + 1.0, z0 - (wood ? 0.06 : 0.03), x1 + (wood ? 0.06 : 0.03), y + (wood ? 1.08 : 1.06), z1 + (wood ? 0.06 : 0.03), wood ? MAT.wood : MAT.hazard);
    this.geom(sector, x0 - 0.02, y + 0.5, z0 - 0.02, x1 + 0.02, y + 0.54, z1 + 0.02, post);
    const along = Math.abs(x1 - x0) > Math.abs(z1 - z0), len = along ? x1 - x0 : z1 - z0, n = Math.max(1, Math.round(len / 1.2));
    for (let i = 0; i <= n; i++) { const t = i / n, px = along ? x0 + len * t : x0, pz = along ? z0 : z0 + len * t; this.geom(sector, px - pw, y, pz - pw, px + pw, y + 1.0, pz + pw, post); }
  },
  // a grating catwalk deck with its under-frame
  catwalk(sector, x0, z0, x1, z1, y) {
    this.solid(sector, x0, y - 0.12, z0, x1, y, z1, MAT.grating, SURFACE.METAL);
    this.geom(sector, x0, y - 0.24, z0, x0 + 0.08, y - 0.12, z1, MAT.steel); this.geom(sector, x1 - 0.08, y - 0.24, z0, x1, y - 0.12, z1, MAT.steel);
    if (x1 - x0 < z1 - z0) for (let z = z0; z < z1; z += 1.5) this.geom(sector, x0, y - 0.24, z, x1, y - 0.12, z + 0.06, MAT.steel);
    else for (let x = x0; x < x1; x += 1.5) this.geom(sector, x, y - 0.24, z0, x + 0.06, y - 0.12, z1, MAT.steel);
  },
  shelf(sector, x0, z0, x1, z1, h) {
    this.solid(sector, x0, 0, z0, x1, h, z1, MAT.rustIron, SURFACE.METAL, LAYER.WORLD_STATIC, true);
    const alongX = (x1 - x0) > (z1 - z0);
    Dress.on(this, sector, x0 * 13 + z0 * 7).at((x0 + x1) / 2, (z0 + z1) / 2, alongX ? 0 : Math.PI / 2).shelf1(alongX ? x1 - x0 : z1 - z0, alongX ? z1 - z0 : x1 - x0, h);
  },
  desk(sector, x, z, bare) {
    this.solid(sector, x - 0.8, 0, z - 0.45, x + 0.8, 0.95, z + 0.45, MAT.wood, SURFACE.WOOD, 0, true);
    Dress.on(this, sector, x * 5 + z).at(x, z, 0).desk(bare ? 'bare' : Math.round(Math.abs(x + z)) % 2 ? 'type' : 'phone');
  },

  // ---------- build the whole level ----------
  // the six levels of the chapter (the Ward is sector 0, the rest are Chapter's), the factory exterior for the
  // title screen (sector 11), then the things that sit on top of the levels
  build() {
    this.reset(); Dress.begin();
    Ward.build(this);
    Chapter.build(this);
    HandWork.build(this);
    Squeeze.build(this);
    Models.build(this);
    Puzzles.build(this); Gel.build(this);

    Physics.buildBVH();
    this.placeElementSources();
    Puzzles.place(this);
    HandWork.place(); Vaults.place(this);
    for (const t of this.tapes) this.mountTv(t);
    // (now everything you use has its place: dress the rooms round it)
    Dress.build(this); this.finishBatches(); Physics.buildBVH();
    this.nav = NavGrid.build();
  },
  // every tape's TV is hooked onto the nearest wall on a heavy steel shelf-bracket, big enough to watch from
  // across the room, with the VCR and the tape sitting right beside it on the same shelf. The tape's pickup
  // point moves up onto the shelf with them.
  mountTv(t) {
    if (t.mount) return t.mount;
    const o = _lv.p, d = _lv.d, hit = _lv.hit || (_lv.hit = { hit: false, t: 0, point: V3.create(), normal: V3.create(), collider: null });
    let best = null;
    for (let k = 0; k < 4; k++) {
      const yw = k * Math.PI / 2;
      V3.set(o, t.pos[0], t.pos[1] + 0.9, t.pos[2]); V3.set(d, -Math.sin(yw), 0, -Math.cos(yw));
      if (!Physics.raycast(o, d, 5, LAYER.WORLD_STATIC, hit) || hit.t < 0.3) continue;
      const c = hit.collider; if (!c || c.max[1] - c.min[1] < 2.2 || c.max[1] < t.pos[1] + 2) continue;   // only real walls
      if (!best || hit.t < best.dist) best = { dist: hit.t, wx: hit.point[0], wz: hit.point[2], nx: -d[0], nz: -d[2] };
    }
    // as high as the room allows (rabbit ears clear the ceiling), never below the old desk top
    const SC = 1.45;
    let ceil = this.ceilingAt(t.pos[0], t.pos[2]);
    V3.set(o, t.pos[0], t.pos[1] + 0.5, t.pos[2]); V3.set(d, 0, 1, 0);
    if (Physics.raycast(o, d, 12, LAYER.WORLD_STATIC, hit)) ceil = Math.min(ceil, hit.point[1]);
    const m = { sc: SC, y: Math.max(t.pos[1] + 0.1, Math.min(t.pos[1] + 0.6, ceil - 0.05 - 1.16 * SC)), wall: !!best };
    if (best) { m.nx = best.nx; m.nz = best.nz; m.wx = best.wx; m.wz = best.wz; }
    else { m.nx = 0; m.nz = 1; m.wx = t.pos[0]; m.wz = t.pos[2] - 0.5; }
    m.yaw = Math.atan2(-m.nx, -m.nz);
    // local frame on the wall: right = (cos yaw, -sin yaw), out = n
    const rx = Math.cos(m.yaw), rz = -Math.sin(m.yaw);
    m.tv = [m.wx + m.nx * (0.62 * SC + 0.06) + rx * 0.42, m.y, m.wz + m.nz * (0.62 * SC + 0.06) + rz * 0.42];
    // the VCR sits up on a little riser at the front of the shelf, right beside the set, so you see the tape
    m.riser = 0.26;
    m.vcr = [m.wx + m.nx * 0.85 - rx * (0.5 * SC + 0.32), m.y + m.riser, m.wz + m.nz * 0.85 - rz * (0.5 * SC + 0.32)];
    m.depth = 1.0 * SC + 0.14; m.width = 1.0 * SC + 1.25;
    V3.set(t.pos, m.vcr[0], m.vcr[1] + 0.15, m.vcr[2]);
    if (t.light) V3.set(t.light.pos, m.vcr[0] + m.nx * 0.5, m.y + 0.6, m.vcr[2] + m.nz * 0.5);
    t.mount = m;
    return m;
  },

  finishBatches() {
    this.batches.length = 0;
    for (let i = 0; i < this.builders.length; i++) {
      if (!this.builders[i]) continue;
      const data = this.builders[i].finish();
      this.builders[i].v = []; this.builders[i].idx = [];   // (the loose numbers it was built from are a hundred megabytes: let them go)
      const s = this.sectors[i];
      this.batches.push({ sector: i, data, mesh: null, min: V3.create(s.min[0] - 1, s.min[1] - 1, s.min[2] - 1), max: V3.create(s.max[0] + 1, s.max[1] + 1, s.max[2] + 1) });
    }
  },
  uploadBatches() {
    for (const b of this.batches) b.mesh = Renderer.uploadMesh(b.data);
  }
};

// =====================================================================================
// NAVIGATION GRID + A* (allocation-free search over typed arrays)
// =====================================================================================
const NavGrid = {
  x0: -46, z0: -392, wide: 92, deep: 404, cell: 0.75, w: 0, h: 0, blocked: null, g: null, f: null, parent: null, closed: null, heap: null, stamp: null,
  searchId: 0,
  build() {
    if (this === NavGrid && typeof NavVillage !== 'undefined') NavVillage.build();
    this.w = Math.ceil(this.wide / this.cell); this.h = Math.ceil(this.deep / this.cell);
    const n = this.w * this.h;
    this.blocked = new Uint8Array(n);
    this.g = new Float32Array(n); this.f = new Float32Array(n); this.parent = new Int32Array(n);
    this.closed = new Uint32Array(n); this.stamp = new Uint32Array(n); this.heap = new Int32Array(n);
    this.doorCells = [];
    const pad = 0.38;
    for (let j = 0; j < this.h; j++) for (let i = 0; i < this.w; i++) {
      const cx = this.x0 + (i + 0.5) * this.cell, cz = this.z0 + (j + 0.5) * this.cell;
      const idx = j * this.w + i;
      if (Level.sectorAt(cx, cz) < 0) { this.blocked[idx] = 1; continue; }
      if (Level.navBlocks && Level.navBlocks.some(r => cx > r[0] && cx < r[2] && cz > r[1] && cz < r[3])) { this.blocked[idx] = 1; continue; }
      const hc = this.cell / 2 + pad;
      const cnt = Physics.queryBox(cx - hc, 0.25, cz - hc, cx + hc, 1.9, cz + hc, LAYER.WORLD_STATIC | LAYER.INTERACTIVE_PUZZLE);
      if (cnt > 0) this.blocked[idx] = 1;
      // remember cells under doors: dynamic blocking
      for (const d of Level.doors) {
        const c = d.collider;
        if (cx + hc > c.min[0] && cx - hc < c.max[0] && cz + hc > c.min[2] && cz - hc < c.max[2]) this.doorCells.push(idx, Level.doors.indexOf(d));
      }
    }
    return this;
  },
  index(x, z) {
    const i = Math.floor((x - this.x0) / this.cell), j = Math.floor((z - this.z0) / this.cell);
    if (i < 0 || j < 0 || i >= this.w || j >= this.h) return -1;
    return j * this.w + i;
  },
  cellX(idx) { return this.x0 + ((idx % this.w) + 0.5) * this.cell; },
  cellZ(idx) { return this.z0 + (Math.floor(idx / this.w) + 0.5) * this.cell; },
  isBlocked(idx) {
    if (this.blocked[idx]) return true;
    const dc = this.doorCells;
    for (let k = 0; k < dc.length; k += 2) if (dc[k] === idx && Level.doors[dc[k + 1]].open < 0.85) return true;
    return false;
  },
  nearestOpen(idx) {
    if (idx < 0) return -1;
    if (!this.isBlocked(idx)) return idx;
    const ci = idx % this.w, cj = Math.floor(idx / this.w);
    for (let r = 1; r < 5; r++) for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) {
      const i = ci + di, j = cj + dj;
      if (i < 0 || j < 0 || i >= this.w || j >= this.h) continue;
      const k = j * this.w + i;
      if (!this.isBlocked(k)) return k;
    }
    return -1;
  },
  // A* from world point a to b. Writes up to maxPts path points (x,z pairs) into out; returns count.
  findPath(ax, az, bx, bz, out, maxPts) {
    const start = this.nearestOpen(this.index(ax, az)), goal = this.nearestOpen(this.index(bx, bz));
    if (start < 0 || goal < 0) return 0;
    const sid = ++this.searchId;
    const W = this.w, heap = this.heap;
    let hs = 0;
    const gx = goal % W, gz = Math.floor(goal / W);
    const H = k => { const dx = Math.abs((k % W) - gx), dz = Math.abs(Math.floor(k / W) - gz); return (dx + dz) + (1.4142 - 2) * Math.min(dx, dz); };
    const push = k => {
      let i = hs++; heap[i] = k;
      while (i > 0) { const p = (i - 1) >> 1; if (this.f[heap[p]] <= this.f[heap[i]]) break; const t = heap[p]; heap[p] = heap[i]; heap[i] = t; i = p; }
    };
    const pop = () => {
      const top = heap[0]; heap[0] = heap[--hs];
      let i = 0;
      for (;;) {
        const l = i * 2 + 1, r = l + 1; let m = i;
        if (l < hs && this.f[heap[l]] < this.f[heap[m]]) m = l;
        if (r < hs && this.f[heap[r]] < this.f[heap[m]]) m = r;
        if (m === i) break;
        const t = heap[m]; heap[m] = heap[i]; heap[i] = t; i = m;
      }
      return top;
    };
    this.stamp[start] = sid; this.g[start] = 0; this.f[start] = H(start); this.parent[start] = -1;
    push(start);
    let found = false, iter = 0;
    while (hs > 0 && iter++ < 6000) {
      const cur = pop();
      if (cur === goal) { found = true; break; }
      if (this.closed[cur] === sid) continue;
      this.closed[cur] = sid;
      const ci = cur % W, cj = Math.floor(cur / W);
      for (let d = 0; d < 8; d++) {
        const di = NAV_DIRS[d * 2], dj = NAV_DIRS[d * 2 + 1];
        const ni = ci + di, nj = cj + dj;
        if (ni < 0 || nj < 0 || ni >= W || nj >= this.h) continue;
        const nk = nj * W + ni;
        if (this.closed[nk] === sid || this.isBlocked(nk)) continue;
        if (di !== 0 && dj !== 0 && (this.isBlocked(cj * W + ni) || this.isBlocked(nj * W + ci))) continue; // no corner cutting
        const ng = this.g[cur] + (di !== 0 && dj !== 0 ? 1.4142 : 1);
        if (this.stamp[nk] !== sid || ng < this.g[nk]) {
          this.stamp[nk] = sid; this.g[nk] = ng; this.f[nk] = ng + H(nk); this.parent[nk] = cur;
          push(nk);
        }
      }
    }
    if (!found) return 0;
    // walk back, then reverse into out (x,z pairs)
    let n = 0, k = goal;
    while (k >= 0 && n < maxPts) { out[n * 2] = this.cellX(k); out[n * 2 + 1] = this.cellZ(k); n++; k = this.parent[k]; }
    for (let i = 0; i < n >> 1; i++) {
      const j = n - 1 - i;
      let t = out[i * 2]; out[i * 2] = out[j * 2]; out[j * 2] = t;
      t = out[i * 2 + 1]; out[i * 2 + 1] = out[j * 2 + 1]; out[j * 2 + 1] = t;
    }
    return n;
  }
};
const _lv = { p: V3.create(), d: V3.create(), hit: { hit: false, t: 0, point: V3.create(), normal: V3.create(), collider: null } };
const NAV_DIRS = new Int8Array([1, 0, -1, 0, 0, 1, 0, -1, 1, 1, 1, -1, -1, 1, -1, -1]);
