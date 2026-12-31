// =====================================================================================
// THE CHASM AND THE CABLE CAR: the way out of the Ward. A door in the east wall of the ward store opens onto a
// station platform cut into the rock; below it the ground falls away forty metres into a chasm. A heavy
// three-car train hangs from a steel haul cable, painted in the company's red, yellow and blue and filthy with
// years of soot, rust and grease. It runs out over the chasm, past two lattice pylons standing on rock spires,
// to the far landing - and the door there opens into A BETTER PLACE (24_chapter.js moves the stage on when you
// step through it).
//   RED   (lead, east end)   the drive car: motor housing, headlamp, grille and buffers
//   YELLOW (middle)          the passenger car you ride in: open sides with waist panels, the drive lever
//   BLUE  (trail, west end)  the power and brake car: the power cell pack, a brake drum, a red tail lamp
// Step into the yellow car, press [E] at the lever and it rides the cable to the other station; at a platform
// with no car, [E] at the boarding gate calls it over. Its floor carries you; while it moves its sides hold you
// in. A safety bar closes each boarding gap whenever the car is not docked there. It dips low over the middle of
// the chasm between the pylons and climbs back up to the far landing. Colours: red #b8241c, yellow #e8b417,
// blue #1f4fb8 (tints over the white painted-metal material), grime in burnt and rust; the rock is MAT.rock.
// =====================================================================================
const CHASM_SECTOR = 6;
// the cave: its box [x0, z0, x1, z1], the pit floor far below, the rock roof, where the line runs (z), and the
// two station platforms [x0, x1] (each z PLAT_Z0..PLAT_Z1, top at y 0), the doorway at each end [z0, z1, height]
const CHASM = { box: [44.25, -266, 120.25, -226], pit: -42, roof: 17, lineZ: -246, stA: [44.25, 58.6], stB: [105.9, 120.25], door: [-243.5, -241.3, 2.7] };
const PLAT_Z0 = -244.75, PLAT_Z1 = -237.5;
// the line: the yellow car's floor at station A (the Ward side) and station B (A Better Place), how far it dips,
// how long a crossing takes
const CABLE_LINES = [
  { sector: CHASM_SECTOR, a: [53.6, 0.02, CHASM.lineZ], b: [111.0, 0.02, CHASM.lineZ], sag: 3.4, time: 22 }
];
// the cave's own air: a colder, slightly brighter ambient than the factory's (sky #161b21, ground #0b0d10) so
// the rock reads as shapes out in the dark, eased in as you step through either doorway
const CHASM_ATMOS = { fogColor: LIGHTING.fogColor, ambientSky: '#161b21', ambientGround: '#0b0d10', ambientIntensity: LIGHTING.ambientIntensity };
const CC_W = 2.4, CC_L = 2.8, CC_H = 2.8, CC_PITCH = 3.3, CC_HANG = 1.25;
// tints (linear-ish multipliers on the near-white painted metal)
const CC_TINT = { red: [0.46, 0.045, 0.03], yellow: [0.4, 0.27, 0.025], blue: [0.05, 0.12, 0.44] };
// how far down the line dips at progress t: level for the first and last stretch (in and out of the stations),
// deepest halfway across
const cableDip = (t) => { const u = clamp((t - 0.12) / 0.76, 0, 1), s = Math.sin(u * Math.PI); return s * s; };
// a seeded random for the rock (the same cave every time)
const chasmRand = (() => { let s = 90217; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; })();

// one rock for the frame: skipped when it is off screen, and the coarse mesh once it is far enough off that the
// detail can't be seen (each fine one is tens of thousands of triangles; a cave wall is a hundred of them).
// r: [x, y, z, yaw, sx, sy, sz, pitch (PI hangs it from a roof)]
const _rock = V3.create();
function drawRock(R, r, e) {
  V3.set(_rock, r[0], r[1] + (r[7] ? -r[5] : r[5]), r[2]);
  if (!Renderer.sphereVisible(_rock, r[4] + r[5] * 1.1 + r[6])) return null;
  const d = V3.dist(_rock, e) - r[5];
  return R.trs(d > 14 && Sculpt.ready('chasm_rock_lo') ? 'chasm_rock_lo' : 'chasm_rock', MAT.rock, r[0], r[1], r[2], r[3], r[7] || 0, 0, r[4], r[5], r[6], false);
}
const CableCar = {
  cars: [], rocks: [], gates: [], target: null, callAt: null, tmp: V3.create(), rode: false,

  // ---------------------------------------------------------------- the cave, the stations, the line
  build(L) {
    const S = CHASM_SECTOR, [X0, Z0, X1, Z1] = CHASM.box, P = CHASM.pit, Y1 = CHASM.roof, D = CHASM.door;
    const sec = L.sector(S, 'THE CHASM', X0, Z0, X1, Z1, Y1);
    sec.min[1] = P - 2;   // (the batch bounds reach down into the pit)
    this.cars.length = 0; this.rocks.length = 0; this.gates.length = 0;
    // the rock shell: roof, pit floor, the two long walls, and the end walls with a doorway at platform height
    L.geom(S, X0, Y1, Z0, X1, Y1 + 1, Z1, MAT.rock);
    L.solid(S, X0, P - 1, Z0, X1, P, Z1, MAT.rock, SURFACE.CONCRETE);
    L.solid(S, X0, P, Z0, X1, Y1, Z0 + 0.5, MAT.rock, SURFACE.CONCRETE);
    L.solid(S, X0, P, Z1 - 0.5, X1, Y1, Z1, MAT.rock, SURFACE.CONCRETE);
    for (const [wx0, wx1] of [[X0, X0 + 0.5], [X1 - 0.5, X1]]) {
      L.solid(S, wx0, P, Z0, wx1, Y1, D[0], MAT.rock, SURFACE.CONCRETE);
      L.solid(S, wx0, P, D[1], wx1, Y1, Z1, MAT.rock, SURFACE.CONCRETE);
      L.solid(S, wx0, D[2], D[0], wx1, Y1, D[1], MAT.rock, SURFACE.CONCRETE);
      L.solid(S, wx0, P, D[0], wx1, 0, D[1], MAT.rock, SURFACE.CONCRETE);
    }
    // each station: a concrete platform on a rock shelf cut back into the north wall, a hazard edge, railings
    // with a boarding gap opposite the yellow car, a steel roof on posts over the platform and the line, and
    // warm lamps under it
    const ln = CABLE_LINES[0];
    for (const [k, st] of [[0, CHASM.stA], [1, CHASM.stB]]) {
      const [sx0, sx1] = st, carX = k ? ln.b[0] : ln.a[0], g0 = carX - 1.2, g1 = carX + 1.2, inner = k ? sx0 : sx1;
      L.solid(S, sx0, -1.4, PLAT_Z0, sx1, 0, PLAT_Z1, MAT.concrete, SURFACE.CONCRETE);
      L.solid(S, sx0, P, PLAT_Z1, sx1, Y1, Z1, MAT.rock, SURFACE.CONCRETE);
      L.geom(S, sx0, 0, PLAT_Z0, sx1, 0.012, PLAT_Z0 + 0.3, MAT.hazard);
      // steel beams under the slab down into the rock face
      for (let x = sx0 + 1.5; x < sx1 - 0.5; x += 3.2) L.geom(S, x - 0.12, -6, PLAT_Z0 + 0.2, x + 0.12, -1.4, PLAT_Z0 + 0.5, MAT.rustIron);
      // the railing along the edge (posts and a top rail), broken by the boarding gap; one across the open end
      const rail = (a, b) => {
        if (b - a < 0.2) return;
        L.solid(S, a, 1.0, PLAT_Z0 + 0.02, b, 1.08, PLAT_Z0 + 0.1, MAT.hazard, SURFACE.METAL);
        L.geom(S, a, 0.5, PLAT_Z0 + 0.04, b, 0.55, PLAT_Z0 + 0.08, MAT.steel);
        L.solid(S, a, 0, PLAT_Z0 + 0.02, b, 1.0, PLAT_Z0 + 0.1, MAT.steel, SURFACE.METAL, undefined, true);
        for (let x = a; x <= b + 0.01; x += Math.max(0.5, (b - a) / Math.max(1, Math.round((b - a) / 1.5)))) L.geom(S, x - 0.04, 0, PLAT_Z0 + 0.02, x + 0.04, 1.0, PLAT_Z0 + 0.1, MAT.steel);
      };
      rail(sx0 + 0.5, g0); rail(g1, sx1 - 0.5);
      // the railing across the open end of the platform (the chasm side): posts, a mid rail and a striped top rail
      const ex = k ? sx0 + 0.05 : sx1 - 0.15;
      L.solid(S, ex, 1.0, PLAT_Z0, ex + 0.1, 1.08, PLAT_Z1, MAT.hazard, SURFACE.METAL);
      L.geom(S, ex + 0.02, 0.5, PLAT_Z0, ex + 0.08, 0.55, PLAT_Z1, MAT.steel);
      L.solid(S, ex, 0, PLAT_Z0, ex + 0.1, 1.0, PLAT_Z1, MAT.steel, SURFACE.METAL, undefined, true);
      for (let z = PLAT_Z0 + 0.05; z <= PLAT_Z1; z += 1.45) L.geom(S, ex + 0.01, 0, z - 0.04, ex + 0.09, 1.0, z + 0.04, MAT.steel);
      // the roof and its posts (the posts stand at the back of the platform, clear of the cars)
      L.geom(S, sx0, 6.0, CHASM.lineZ - 2.4, sx1, 6.3, PLAT_Z1, MAT.rustIron);
      for (let x = sx0 + 1.2; x < sx1; x += 4.4) L.solid(S, x - 0.14, 0, PLAT_Z1 - 0.32, x + 0.14, 6.0, PLAT_Z1 - 0.04, MAT.steel, SURFACE.METAL);
      for (let x = sx0 + 2.2; x < sx1 - 1; x += 4.4) L.light(S, x, 5.6, (PLAT_Z0 + PLAT_Z1) / 2, [1.0, 0.8, 0.52], 2.2, 9, x % 3 < 0.5 ? 2 : 0, 'cage', 0.4);
      // the safety bar across the boarding gap (raised while the car is docked here)
      const bar = Physics.addBox(g0, 0, PLAT_Z0 + 0.02, g1, 1.08, PLAT_Z0 + 0.1, LAYER.WORLD_STATIC, SURFACE.METAL, -1, true, S);
      this.gates.push({ k, x0: g0, x1: g1, col: bar, up: 0, pivot: inner });
    }
    // a cold glow far down in the pit, so you can tell how deep it goes
    for (const x of [64, 82, 98]) L.light(S, x, P + 3, CHASM.lineZ + (x % 2 ? 4 : -5), [0.45, 0.62, 0.7], 2.4, 20, 0, 'none', 0.6);
    // grey light off the rock faces either side of the line (the walls catch the station lamps and the pit glow)
    for (const x of [66, 82, 98]) for (const z of [Z0 + 5, Z1 - 5]) L.light(S, x + (z > CHASM.lineZ ? 8 : 0), -5, z, [0.5, 0.56, 0.6], 1.5, 15, 0, 'none', 0.3);
    // the crags: big lumps of rock stood along both walls and down in the pit (drawn as instances, below)
    for (let x = X0 + 4; x < X1 - 2; x += 3.2 + chasmRand() * 2.6) {
      for (const side of [-1, 1]) {
        const atStation = (x < CHASM.stA[1] + 2 || x > CHASM.stB[0] - 2) && side > 0;
        const z = side < 0 ? Z0 + 1.2 + chasmRand() * 2.2 : (atStation ? PLAT_Z1 + 1.5 : Z1 - 1.2 - chasmRand() * 2.2);
        // (tall enough to stand from the pit floor up past the line, so the walls are all crag, never a flat face;
        // under a landing they stay short, below the slab)
        const h = atStation ? 10 + chasmRand() * 14 : 36 + chasmRand() * 22;
        this.rocks.push([x, P - 2, z, chasmRand() * 6.28, 2.2 + chasmRand() * 2.4, h / 2, 2.0 + chasmRand() * 2]);
        if (!atStation && chasmRand() < 0.6) this.rocks.push([x + 1.2, P - 2 + h * (0.5 + chasmRand() * 0.4), z + side * 0.6, chasmRand() * 6.28, 1.4 + chasmRand(), 4 + chasmRand() * 6, 1.4 + chasmRand()]);
      }
    }
    // rock hanging from the roof over the line, and crags banked up under both landings against the end walls
    for (let x = X0 + 9; x < X1 - 8; x += 5 + chasmRand() * 4) {
      const z = CHASM.lineZ + (chasmRand() < 0.5 ? -1 : 1) * (6 + chasmRand() * 9);
      this.rocks.push([x, Y1 + 0.5, z, chasmRand() * 6.28, 2 + chasmRand() * 2.5, 3 + chasmRand() * 5, 2 + chasmRand() * 2, Math.PI]);
    }
    for (const ex of [X0 + 2.5, X1 - 2.5]) for (let z = Z0 + 3; z < Z1 - 2; z += 4.5 + chasmRand() * 2) this.rocks.push([ex, P - 2, z, chasmRand() * 6.28, 2.6 + chasmRand() * 1.5, 18 + chasmRand() * 2, 2.4 + chasmRand() * 1.5]);
    for (let i = 0; i < 9; i++) this.rocks.push([X0 + 10 + chasmRand() * (X1 - X0 - 20), P - 1, Z0 + 6 + chasmRand() * (Z1 - Z0 - 12), chasmRand() * 6.28, 1.5 + chasmRand() * 2, 1 + chasmRand() * 2.5, 1.5 + chasmRand() * 2]);
    // the line itself
    for (const ln of CABLE_LINES) {
      const c = { sector: ln.sector, a: V3.create(ln.a[0], ln.a[1], ln.a[2]), b: V3.create(ln.b[0], ln.b[1], ln.b[2]), sag: ln.sag, time: ln.time,
        t: 0, dir: 1, moving: false, lever: 0, hum: 0, pos: V3.create(ln.a[0], ln.a[1], ln.a[2]), roll: 0, rollV: 0, overP: false, empty: false };
      // the yellow car's floor (it carries you) and four side walls (the door side is open at a station); the red
      // and blue cars are solid boxes either end
      c.floor = Physics.addBox(0, 0, 0, 0.1, 0.1, 0.1, LAYER.WORLD_STATIC, SURFACE.METAL, -1, true, ln.sector);
      c.walls = [0, 1, 2, 3].map(() => Physics.addBox(0, 0, 0, 0.1, 0.1, 0.1, LAYER.WORLD_STATIC, SURFACE.METAL, -1, true, ln.sector));
      c.ends = [0, 1].map(() => Physics.addBox(0, 0, 0, 0.1, 0.1, 0.1, LAYER.WORLD_STATIC, SURFACE.METAL, -1, true, ln.sector));
      // the red car's headlamp: a pool of light that travels with the train over the gap (so you see the rock go by)
      c.lamp = L.light(ln.sector, ln.a[0], ln.a[1] + 2, ln.a[2], LIGHTING.flashColor, 1.9, 13, 0, 'none', 0.45);
      // and a dim bulb in the yellow car's roof, so the cab is never pitch black out over the gap
      c.cab = L.light(ln.sector, ln.a[0], ln.a[1] + 2.4, ln.a[2], [1.0, 0.78, 0.5], 0.9, 4.5, 2, 'none', 0.2);
      this.cars.push(c); this.place(c);
      // the haul cable: a smooth curve from the station A bull wheel to the far one, the same dip as the car
      c.cable = [];
      const x0 = ln.a[0] - CC_PITCH - 2.0, x1 = ln.b[0] + CC_PITCH + 2.6, N = 40;
      for (let i = 0; i <= N; i++) { const x = x0 + (x1 - x0) * i / N; c.cable.push(V3.create(x, this.yAt(c, x) + CC_H + CC_HANG, ln.a[2])); }
      // the two pylons out in the chasm: steel lattice towers standing on rock spires, a saddle wheel on top
      c.pylons = [];
      for (const f of [0.34, 0.66]) {
        const x = ln.a[0] + (ln.b[0] - ln.a[0]) * f, top = this.yAt(c, x) + CC_H + CC_HANG, z = ln.a[2], foot = -16;
        c.pylons.push([x, top]);
        this.rocks.push([x, P - 2, z, f * 9, 3.6, (foot - P + 3) / 2, 3.2], [x - 1.5, P - 2, z + 2, f * 5, 2.4, (foot - P - 4) / 2, 2.2]);
        // legs splayed out at the foot, a cross brace every 3 m, a hazard band at the head
        const span = top - foot;
        for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
          for (let y = foot; y < top - 0.6; y += 3) {
            const k0 = 1 - (y - foot) / span, k1 = 1 - (y + 3 - foot) / span;
            const ax = x + dx * (0.7 + 1.6 * k0), az = z + dz * (1.9 + 1.6 * k0), bx = x + dx * (0.7 + 1.6 * k1), bz = z + dz * (1.9 + 1.6 * k1);
            L.geom(S, Math.min(ax, bx) - 0.12, y, Math.min(az, bz) - 0.12, Math.max(ax, bx) + 0.12, Math.min(y + 3, top - 0.6), Math.max(az, bz) + 0.12, MAT.rustIron);
          }
        }
        // (the braces across the track stop below the cars: the train passes between the legs)
        const under = top - CC_H - CC_HANG - 0.8;
        for (let y = foot + 3; y < top - 1; y += 3) {
          const k = 1 - (y - foot) / span, hx = 0.7 + 1.6 * k, hz = 1.9 + 1.6 * k;
          L.geom(S, x - hx, y, z - hz - 0.06, x + hx, y + 0.14, z - hz + 0.06, MAT.steel);
          L.geom(S, x - hx, y, z + hz - 0.06, x + hx, y + 0.14, z + hz + 0.06, MAT.steel);
          if (y + 1.64 > under) continue;
          L.geom(S, x - hx - 0.06, y + 1.5, z - hz, x - hx + 0.06, y + 1.64, z + hz, MAT.steel);
          L.geom(S, x + hx - 0.06, y + 1.5, z - hz, x + hx + 0.06, y + 1.64, z + hz, MAT.steel);
        }
        // the cross-arm the cable rides on, hung well clear of the cars to one side (the hangers pass under it)
        L.geom(S, x - 0.9, top - 0.6, z - 2.2, x + 0.9, top - 0.35, z - 1.75, MAT.hazard);
        L.geom(S, x - 0.9, top - 0.6, z + 1.75, x + 0.9, top - 0.35, z + 2.2, MAT.hazard);
        L.geom(S, x - 0.25, top + 0.5, z - 2.2, x + 0.25, top + 0.7, z + 2.2, MAT.steel);
        // a red warning lamp on the head of each pylon, and a work flood under the cross-arm lighting the line
        L.light(S, x, top + 1.2, z, LIGHTING.emergencyColor, 2.4, 9, 0, 'none', 0.35);
        L.light(S, x + 0.6, top - 1.0, z + 2.6, [1.0, 0.86, 0.62], 2.8, 16, 0, 'cage', 0.45);
      }
    }
    // the two doorways count as open portals: the Ward sees into the chasm, the chasm into A Better Place
    Level.portals.push({ sectorA: 0, sectorB: S, open: 1 }, { sectorA: S, sectorB: 1, open: 1 });
  },
  // the yellow car's floor height at track x (the line dips over the chasm)
  yAt(c, x) {
    const t = clamp((x - c.a[0]) / (c.b[0] - c.a[0]), 0, 1);
    return c.a[1] + (c.b[1] - c.a[1]) * t - c.sag * cableDip(t);
  },
  setBox(col, cx, cy, cz, hx, hy, hz) { V3.set(col.min, cx - hx, cy - hy, cz - hz); V3.set(col.max, cx + hx, cy + hy, cz + hz); },
  // which end it waits at: the Ward side until you have reached A Better Place
  reset() {
    const atB = typeof Game !== 'undefined' && Game.stage >= 1;
    for (const c of this.cars) { c.t = atB ? 1 : 0; c.dir = atB ? -1 : 1; c.moving = false; c.empty = false; c.lever = 0; c.roll = 0; c.rollV = 0; this.place(c); }
    for (const g of this.gates) g.up = this.docked(g.k) ? 1 : 0;
    this.target = null; this.callAt = null;
  },
  docked(k) { const c = this.cars[0]; return !!c && !c.moving && (k ? c.t >= 1 : c.t <= 0); },
  // the train's position for its progress t (0 = station A, 1 = station B)
  place(c) {
    c.pos[0] = c.a[0] + (c.b[0] - c.a[0]) * c.t; c.pos[2] = c.a[2]; c.pos[1] = this.yAt(c, c.pos[0]);
    const p = c.pos, hx = CC_L / 2, hz = CC_W / 2;
    if (c.lamp) V3.set(c.lamp.pos, p[0] + CC_PITCH + CC_L / 2 + 1.4, p[1] + 1.1, p[2]);
    if (c.cab) V3.set(c.cab.pos, p[0], p[1] + 2.45, p[2]);
    this.setBox(c.floor, p[0], p[1] - 0.12, p[2], hx, 0.12, hz);
    const T = 0.06, on = c.moving;
    this.setBox(c.walls[0], p[0] - hx, p[1] + CC_H / 2, p[2], T, CC_H / 2, hz); this.setBox(c.walls[1], p[0] + hx, p[1] + CC_H / 2, p[2], T, CC_H / 2, hz);
    this.setBox(c.walls[2], p[0], p[1] + CC_H / 2, p[2] - hz, hx, CC_H / 2, T); this.setBox(c.walls[3], p[0], p[1] + CC_H / 2, p[2] + hz, hx, CC_H / 2, T);
    // the door is the +z side (the platforms are on that side at both ends)
    for (let i = 0; i < 4; i++) c.walls[i].enabled = on || i !== 3;
    // the red and blue cars, at their own heights on the dip
    for (let k = 0; k < 2; k++) {
      const x = p[0] + (k ? CC_PITCH : -CC_PITCH), y = this.yAt(c, x);
      this.setBox(c.ends[k], x, y + CC_H / 2, p[2], CC_L / 2, CC_H / 2, CC_W / 2);
    }
  },
  inside(c) {
    const b = Player.body.pos, p = c.pos;
    return Math.abs(b[0] - p[0]) < CC_L / 2 && Math.abs(b[2] - p[2]) < CC_W / 2 && b[1] > p[1] - 0.4 && b[1] < p[1] + 1.2;
  },
  riding() { return this.cars.find(c => c.moving && this.inside(c)) || null; },
  // the platform you are standing on, at its boarding gate (0 = station A, 1 = B), or -1
  atGate() {
    const b = Player.body.pos;
    if (Streaming.current !== CHASM_SECTOR || b[1] < -0.3 || b[1] > 1.5 || b[2] < PLAT_Z0 || b[2] > PLAT_Z0 + 1.6) return -1;
    for (const g of this.gates) if (b[0] > g.x0 - 0.4 && b[0] < g.x1 + 0.4) return g.k;
    return -1;
  },
  depart(c, empty) {
    // standing in the doorway when the lever goes: you are pulled in, clear of the door rail that closes behind you
    // (otherwise it shoves you back onto the platform and the train leaves without you)
    if (!empty) {
      const P = Player.body.pos, r = SCALE.playerRadius + 0.08;
      P[0] = clamp(P[0], c.pos[0] - CC_L / 2 + r, c.pos[0] + CC_L / 2 - r);
      P[2] = clamp(P[2], c.pos[2] - CC_W / 2 + r, c.pos[2] + CC_W / 2 - r);
    }
    c.moving = true; c.empty = !!empty; this.place(c); c.rollV += 0.35;
    sfx('lever', c.pos); sfx('cableStart', c.pos);
    if (!empty) { Player.addTrauma(0.15); if (!this.rode) { this.rode = true; GrabPack.showHint('THE CABLE CAR - hold on, it sways over the gap'); } }
  },
  // [E]: the lever in the yellow car, or the call button at an empty platform (sets Chapter.prompt)
  use(use) {
    if (!Game.isGameplay()) return false;
    const c = this.cars[0];
    if (!c) return false;
    if (!c.moving && this.inside(c)) {
      Chapter.prompt = '[E] PULL THE LEVER - RIDE THE CABLE CAR ' + (c.t <= 0 ? 'ACROSS' : 'BACK');
      if (use) this.depart(c, false);
      return true;
    }
    const k = this.atGate();
    if (k >= 0 && !c.moving && !this.docked(k)) {
      Chapter.prompt = '[E] CALL THE CABLE CAR';
      if (use) { this.depart(c, true); sfx('cableBell', Player.body.pos); }
      return true;
    }
    return false;
  },
  update(dt) {
    // the haze thins out in here (a big cold cave, not a stuffy room): eased in and out across the doorways
    const inCave = Streaming.current === CHASM_SECTOR;
    // (A Better Place's cavern sets its own: BP_FOG_K; the big halls of the later levels thin it too: their fog)
    const lv = CHAPTER_LEVELS[Streaming.current], fk = inCave ? 0.55 : Control.on() ? 0.42 : Streaming.current === BP_S ? BP_FOG_K : (lv && lv.fog) || 1;
    Game.scene.fogDensity = damp(Game.scene.fogDensity, LIGHTING.fogDensity * fk, 1.5, dt);
    const A = CHASM_ATMOS;
    // (it fades back to the factory's level before the colour swaps back, so nothing pops at the door)
    A.ambientIntensity = damp(A.ambientIntensity, LIGHTING.ambientIntensity * (inCave ? 1.5 : 1), 1.5, dt);
    if (inCave) Game.scene.atmos = A;
    else if (Game.scene.atmos === A && A.ambientIntensity < LIGHTING.ambientIntensity * 1.05) Game.scene.atmos = null;
    for (const g of this.gates) {
      g.up = damp(g.up, this.docked(g.k) ? 1 : 0, 4, dt);
      g.col.enabled = !this.docked(g.k);
    }
    for (const c of this.cars) {
      c.lever = damp(c.lever, c.moving ? 1 : 0, 6, dt);
      // it swings on its hangers: a kick when it starts and stops, a slow sway as it goes, more over the gap
      c.rollV += (-c.roll * 9 - c.rollV * 1.6) * dt; c.roll += c.rollV * dt;
      if (!c.moving) continue;
      const was = V3.copy(this.tmp, c.pos), carry = this.inside(c);
      // eases out of the station, runs, eases in at the other end
      const edge = Math.min(c.t, 1 - c.t), sp = 0.35 + 0.65 * clamp(edge / 0.06, 0, 1);
      c.t = clamp(c.t + c.dir * dt / c.time * sp * (c.empty ? 1.6 : 1), 0, 1);
      this.place(c);
      c.rollV += Math.sin(Game.time * 1.3) * 0.05 * dt * (0.4 + cableDip(c.t));
      if (carry) {
        Player.body.pos[0] += c.pos[0] - was[0]; Player.body.pos[2] += c.pos[2] - was[2];
        Player.body.pos[1] = Math.max(Player.body.pos[1] + c.pos[1] - was[1], c.pos[1]); Player.body.vel[1] = Math.max(0, Player.body.vel[1]);
      }
      c.hum -= dt; if (c.hum <= 0) { c.hum = 0.45; sfx('cableHum', c.pos); }
      // rattling over each pylon's wheels
      for (const [px] of c.pylons) {
        if (Math.abs(c.pos[0] - px) < 0.12) { if (!c.overP) { c.overP = true; sfx('cableBell', c.pos); sfx('wrap', c.pos); c.rollV += 0.25; if (carry) Player.addTrauma(0.22); } }
        else if (Math.abs(c.pos[0] - px) > 1) c.overP = false;
      }
      if (c.t <= 0 || c.t >= 1) { c.moving = false; c.empty = false; c.dir = -c.dir; this.place(c); c.rollV -= 0.3; sfx('cableBell', c.pos); sfx('doorSlam', c.pos); if (carry) Player.addTrauma(0.2); }
    }
  },

  // ---------------------------------------------------------------- drawing
  submit(vis) {
    if (!vis[CHASM_SECTOR]) return;
    const R = RenderQueue, t = Game.time;
    // the crags
    if (Sculpt.ready('chasm_rock')) for (const r of this.rocks) drawRock(R, r, Player.eyePos);
    // the safety bars: a striped bar on a pivot post at the inner end of each gap, swinging up when the car docks
    for (const g of this.gates) {
      const len = g.x1 - g.x0, a = g.up * 1.35, dir = g.pivot === g.x0 ? 1 : (g.pivot < g.x0 ? 1 : -1), px = dir > 0 ? g.x0 : g.x1, z = PLAT_Z0 + 0.06;
      R.trs('box', MAT.steel, px, 0.55, z, 0, 0, 0, 0.12, 1.1, 0.12);
      V3.set(_cc.a, px, 1.04, z); V3.set(_cc.b, px + dir * Math.cos(a) * len, 1.04 + Math.sin(a) * len, z);
      R.segBox(MAT.hazard, _cc.a, _cc.b, 0.05);
      const lm = R.trs('sphereLow', MAT.screen, px, 1.2, z, 0, 0, 0, 0.05, 0.05, 0.05, false);
      if (lm) { const ok = g.up > 0.9; lm.emis[0] = ok ? 0.2 : (Math.sin(t * 5) > 0 ? 2.2 : 0.4); lm.emis[1] = ok ? 1.8 : 0.1; lm.emis[2] = 0.1; }
    }
    for (const c of this.cars) {
      // the haul cable along its whole length, and the two bull wheels it turns round at each end
      for (let i = 0; i < c.cable.length - 1; i++) R.seg('cylLow', MAT.steel, c.cable[i], c.cable[i + 1], 0.035);
      for (const P of [c.cable[0], c.cable[c.cable.length - 1]]) {
        R.trs('cyl', MAT.rustIron, P[0], P[1] - 0.06, P[2], c.moving ? t * 2 : 0, Math.PI / 2, 0, 0.9, 0.12, 0.9);
        R.trs('cyl', MAT.steel, P[0], P[1] - 0.1, P[2], 0, Math.PI / 2, 0, 0.2, 0.2, 0.2);
        R.trs('box', MAT.steel, P[0], P[1] + 0.55, P[2], 0, 0, 0, 0.5, 1.1, 0.5);
      }
      // pylon saddle wheels
      for (const [px, top] of c.pylons) for (const dz of [-0.35, 0.35]) R.trs('cyl', MAT.steel, px, top + 0.1, c.a[2] + dz, 0, Math.PI / 2, 0, 0.3, 0.08, 0.3);
      // the three cars: blue (trail, west), yellow (passengers), red (lead, east)
      for (let k = -1; k <= 1; k++) this.drawCar(R, c, k, c.pos[0] + k * CC_PITCH, c.roll, t);
      // couplings between the cars
      for (const k of [-0.5, 0.5]) {
        const x = c.pos[0] + k * CC_PITCH, y = this.yAt(c, x);
        R.trs('box', MAT.steel, x, y + 0.55, c.pos[2], 0, 0, 0, CC_PITCH - CC_L + 0.3, 0.16, 0.22);
        R.trs('cyl', MAT.rubber, x, y + 0.55, c.pos[2], 0, 0, Math.PI / 2, 0.14, 0.3, 0.14);
      }
    }
  },
  // one car of the train. k = -1 blue, 0 yellow, 1 red. roll = sway about the track (radians)
  drawCar(R, c, k, x, roll, t) {
    const y = this.yAt(c, x), z = c.pos[2], tint = k < 0 ? CC_TINT.blue : k > 0 ? CC_TINT.red : CC_TINT.yellow;
    const cr = Math.cos(roll), sr = Math.sin(roll), hx = CC_L / 2, hz = CC_W / 2;
    // body point (lx along the track, ly up, lz across), swung about the hanger's pivot at the roof
    const P = (lx, ly, lz, o) => { const dy = ly - (CC_H + CC_HANG), oy = dy * cr - lz * sr, oz = dy * sr + lz * cr; o[0] = x + lx; o[1] = y + CC_H + CC_HANG + oy; o[2] = z + oz; return o; };
    const box = (mat, lx, ly, lz, sx, sy, sz, tn, castShadow) => { P(lx, ly, lz, _cc.a); const it = R.trs('box', mat, _cc.a[0], _cc.a[1], _cc.a[2], 0, roll, 0, sx, sy, sz, castShadow); if (it && tn) { it.tint[0] = tn[0]; it.tint[1] = tn[1]; it.tint[2] = tn[2]; } return it; };
    const paint = (lx, ly, lz, sx, sy, sz) => box(MAT.paintMetal, lx, ly, lz, sx, sy, sz, tint);
    const grime = [tint[0] * 0.45 + 0.03, tint[1] * 0.45 + 0.03, tint[2] * 0.45 + 0.03];
    // underframe, floor and roof (heavy, with a dark grease line)
    box(MAT.steel, 0, -0.1, 0, CC_L + 0.1, 0.22, CC_W + 0.1);
    box(MAT.rubber, 0, -0.24, 0, CC_L - 0.3, 0.08, CC_W - 0.5);
    paint(0, CC_H, 0, CC_L + 0.22, 0.18, CC_W + 0.22);
    box(MAT.paintMetal, 0, CC_H + 0.11, 0, CC_L - 0.2, 0.05, CC_W - 0.2, grime);
    // corner posts
    for (const [px, pz] of [[-hx, -hz], [hx, -hz], [-hx, hz], [hx, hz]]) paint(px, CC_H / 2, pz, 0.14, CC_H, 0.14);
    if (k === 0) {
      // YELLOW: waist-high panels all round with a dark trim (none on the door side at a station), bars above
      for (const [lx, lz, sx, sz, side] of [[-hx, 0, 0.06, CC_W, 0], [hx, 0, 0.06, CC_W, 1], [0, -hz, CC_L, 0.06, 2], [0, hz, CC_L, 0.06, 3]]) {
        if (!c.moving && side === 3) continue;
        paint(lx, 0.55, lz, sx + 0.01, 1.1, sz + 0.01);
        box(MAT.steel, lx, 1.12, lz, sx + 0.05, 0.07, sz + 0.05);
        for (let j = 1; j < 5; j++) { const f = j / 5 - 0.5; box(MAT.steel, lx + (sx > 0.1 ? f * CC_L : 0), 1.95, lz + (sz > 0.1 ? f * CC_W : 0), 0.035, 1.6, 0.035); }
        // soot and rust streaks running down the panels
        for (let j = 0; j < 3; j++) { const f = (j - 1) * 0.3; box(MAT.burnt, lx + (sx > 0.1 ? f * CC_L : (lx > 0 ? 0.035 : -0.035)), 0.35 + j * 0.07, lz + (sz > 0.1 ? f * CC_W : 0) + (sz > 0.1 ? (lz > 0 ? 0.035 : -0.035) : 0), sx > 0.1 ? 0.12 : 0.015, 0.6, sz > 0.1 ? 0.12 : 0.015); }
        box(MAT.rustIron, lx + (sx > 0.1 ? 0.6 : 0), 0.1, lz, sx > 0.1 ? 0.5 : 0.07, 0.2, sz > 0.1 ? 0.5 : 0.07);
      }
      // the drive lever on its pedestal by the back wall, a bench, a crate of cargo, a roof lamp
      box(MAT.steel, hx - 0.35, 0.5, -hz + 0.35, 0.24, 1.0, 0.2);
      P(hx - 0.35, 1.0, -hz + 0.35, _cc.a); P(hx - 0.35 - 0.3 * (c.lever - 0.5), 1.4, -hz + 0.35, _cc.b);
      R.seg('cyl', MAT.hazard, _cc.a, _cc.b, 0.03);
      R.trs('sphereLow', MAT.rubber, _cc.b[0], _cc.b[1], _cc.b[2], 0, 0, 0, 0.06, 0.06, 0.06);
      box(MAT.wood, -hx + 0.3, 0.45, 0, 0.4, 0.08, CC_W - 0.5);
      box(MAT.wood, -hx + 0.55, 0.3, -hz + 0.45, 0.5, 0.6, 0.5);
      P(0, CC_H - 0.12, 0, _cc.a);
      const lm = R.trs('sphereLow', MAT.screen, _cc.a[0], _cc.a[1], _cc.a[2], 0, 0, 0, 0.12, 0.06, 0.12, false);
      if (lm) { const f = c.moving ? 0.8 + 0.2 * Math.sin(t * 9) : 0.5; lm.emis[0] = 1.1 * f; lm.emis[1] = 0.8 * f; lm.emis[2] = 0.35 * f; }
    } else {
      // RED / BLUE: closed bodies with a window band, rivet seams, soot and rust
      for (const [lx, lz, sx, sz] of [[-hx, 0, 0.08, CC_W], [hx, 0, 0.08, CC_W], [0, -hz, CC_L, 0.08], [0, hz, CC_L, 0.08]]) {
        paint(lx, 0.75, lz, sx, 1.5, sz);
        paint(lx, CC_H - 0.3, lz, sx, 0.6, sz);
        { const w = box(MAT.screen, lx, 1.85, lz, sx * 0.6, 0.6, sz * 0.6); if (w) { w.emis[0] = 0.05; w.emis[1] = 0.045; w.emis[2] = 0.03; } }   // dirty glass, a dim cab light behind it
        box(MAT.steel, lx, 1.52, lz, sx + 0.03, 0.06, sz + 0.03);
        for (let j = 0; j < 4; j++) { const f = (j / 3 - 0.5) * 0.8; box(MAT.burnt, lx + (sx > 0.1 ? f * CC_L : (lx > 0 ? 0.045 : -0.045)), 0.5 + (j % 2) * 0.2, lz + (sz > 0.1 ? f * CC_W : 0) + (sz > 0.1 ? (lz > 0 ? 0.045 : -0.045) : 0), sx > 0.1 ? 0.1 : 0.01, 0.9, sz > 0.1 ? 0.1 : 0.01); }
        box(MAT.rustIron, lx, 0.12, lz, sx > 0.1 ? CC_L * 0.9 : 0.1, 0.22, sz > 0.1 ? CC_W * 0.9 : 0.1);
      }
      const end = k > 0 ? 1 : -1;
      if (k > 0) {
        // RED drive car: the motor housing on the roof, a big headlamp and a grille on the nose
        P(0, CC_H + 0.45, 0, _cc.a); const mh = R.trs('cyl', MAT.paintMetal, _cc.a[0], _cc.a[1], _cc.a[2], 0, roll, Math.PI / 2, 0.55, CC_L * 0.38, 0.55); if (mh) { mh.tint[0] = tint[0] * 0.8; mh.tint[1] = tint[1] * 0.8; mh.tint[2] = tint[2] * 0.8; }
        for (let j = -3; j <= 3; j++) box(MAT.steel, j * 0.3, CC_H + 0.45, 0, 0.05, 1.15, 1.15);
        for (let j = 0; j < 5; j++) box(MAT.steel, end * (hx + 0.06), 0.4 + j * 0.16, 0, 0.04, 0.06, CC_W * 0.6);
        P(end * (hx + 0.1), 1.25, 0, _cc.a); const hl = R.trs('sphereLow', MAT.screen, _cc.a[0], _cc.a[1], _cc.a[2], 0, 0, 0, 0.16, 0.16, 0.16, false);
        if (hl) { const f = c.moving ? 3.2 : 1.2; hl.emis[0] = 2.2 * f; hl.emis[1] = 1.9 * f; hl.emis[2] = 1.3 * f; }
      } else {
        // BLUE power and brake car: the power cell pack on the roof, a brake drum, a red tail lamp
        for (const dz of [-0.55, 0, 0.55]) { P(0, CC_H + 0.42, dz, _cc.a); const pc = R.trs('cyl', MAT.paintMetal, _cc.a[0], _cc.a[1], _cc.a[2], 0, roll, 0, 0.22, 0.6, 0.22); if (pc) { pc.tint[0] = 0.12; pc.tint[1] = 0.45; pc.tint[2] = 0.9; pc.emis[2] = c.moving ? 0.25 : 0.08; } }
        box(MAT.steel, 0, CC_H + 0.15, 0, 1.4, 0.12, 1.7);
        P(end * (hx + 0.08), 0.6, 0, _cc.a); R.trs('cyl', MAT.rustIron, _cc.a[0], _cc.a[1], _cc.a[2], 0, Math.PI / 2, 0, 0.42, 0.16, 0.42);
        P(end * (hx + 0.1), 1.25, 0.7, _cc.a); const tl = R.trs('sphereLow', MAT.screen, _cc.a[0], _cc.a[1], _cc.a[2], 0, 0, 0, 0.09, 0.09, 0.09, false);
        if (tl) { const f = 0.7 + 0.5 * Math.max(0, Math.sin(t * 4)); tl.emis[0] = 3.5 * f; tl.emis[1] = 0.2 * f; tl.emis[2] = 0.15 * f; }
      }
      // spring buffers on the outer end
      for (const dz of [-0.7, 0.7]) { P(end * (hx + 0.2), 0.45, dz, _cc.a); R.trs('cyl', MAT.steel, _cc.a[0], _cc.a[1], _cc.a[2], 0, roll, Math.PI / 2, 0.14, 0.4, 0.14); }
    }
    // the hanger up to its trolley on the cable, with two wheels riding it
    P(0, CC_H + 0.1, 0, _cc.a); V3.set(_cc.b, x, y + CC_H + CC_HANG - 0.08, z);
    R.segBox(MAT.steel, _cc.a, _cc.b, 0.08);
    for (const dx of [-0.32, 0.32]) R.trs('cyl', MAT.rustIron, x + dx, _cc.b[1] + 0.1, z, 0, Math.PI / 2, 0, 0.15, 0.12, 0.15);
    box(MAT.paintMetal, 0, CC_H + CC_HANG - 0.02, 0, 0.95, 0.2, 0.34, grime);
  }
};
const _cc = { a: V3.create(), b: V3.create() };
