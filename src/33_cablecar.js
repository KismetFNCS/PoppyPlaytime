// =====================================================================================
// THE CABLE CAR: a heavy three-car train hanging from a steel haul cable, painted in the company's red,
// yellow and blue and filthy with years of soot, rust and grease. It runs from the station yard's east
// platform out through the yard wall, over the rocky chasm under the factory and across to the landing at
// A BETTER PLACE (45_rescue.js), and back.
//   RED   (lead, east end)   the drive car: motor housing, headlamp, grille and buffers
//   YELLOW (middle)          the passenger car you ride in: open sides with waist panels, the drive lever
//   BLUE  (trail, west end)  the power and brake car: the power cell pack, a brake drum, a red tail lamp
// Step into the yellow car, press [E] at the lever and it rides the cable to the other station. Its floor
// carries you; while it moves its sides hold you in. It dips low over the middle of the chasm between the two
// pylons and climbs back up to the far landing. Colours: red #b8241c, yellow #e8b417, blue #1f4fb8 (tints
// over the white painted-metal material), grime in burnt and rust.
// =====================================================================================
// the line: yellow car's floor at station A (yard) and station B (A Better Place), how far it dips, how long
const CABLE_LINES = [
  { sector: 6, a: [12.4, 0.35, -172.0], b: [88.0, 0.35, -172.0], sag: 3.4, time: 24 }
];
const CAR_W = 2.4, CAR_L = 2.8, CAR_H = 2.8, CAR_PITCH = 3.3, HANG = 1.25;
// tints (linear-ish multipliers on the near-white painted metal)
const CAR_TINT = { red: [0.46, 0.045, 0.03], yellow: [0.4, 0.27, 0.025], blue: [0.05, 0.12, 0.44] };
// how far down the line dips at progress t: level for the first and last stretch (in and out of the stations),
// deepest halfway across
const cableDip = (t) => { const u = clamp((t - 0.12) / 0.76, 0, 1), s = Math.sin(u * Math.PI); return s * s; };
const CableCar = {
  cars: [], target: null, tmp: V3.create(), rode: false,
  build(L) {
    this.cars.length = 0;
    for (const ln of CABLE_LINES) {
      const c = { sector: ln.sector, a: V3.create(ln.a[0], ln.a[1], ln.a[2]), b: V3.create(ln.b[0], ln.b[1], ln.b[2]), sag: ln.sag, time: ln.time,
        t: 0, dir: 1, moving: false, lever: 0, hum: 0, pos: V3.create(ln.a[0], ln.a[1], ln.a[2]), roll: 0, rollV: 0 };
      // the yellow car's floor (it carries you) and four side walls (only solid while it moves, but the door
      // side is open at a station); the red and blue cars are solid boxes either end
      c.floor = Physics.addBox(0, 0, 0, 0.1, 0.1, 0.1, LAYER.WORLD_STATIC, SURFACE.METAL, -1, true, ln.sector);
      c.walls = [0, 1, 2, 3].map(() => Physics.addBox(0, 0, 0, 0.1, 0.1, 0.1, LAYER.WORLD_STATIC, SURFACE.METAL, -1, true, ln.sector));
      c.ends = [0, 1].map(() => Physics.addBox(0, 0, 0, 0.1, 0.1, 0.1, LAYER.WORLD_STATIC, SURFACE.METAL, -1, true, ln.sector));
      // the red car's headlamp: a pool of light that travels with the train over the gap (so you see the rock go by)
      c.lamp = L.light(20, ln.a[0], ln.a[1] + 2, ln.a[2], LIGHTING.flashColor, 1.9, 13, 0, 'none', 0.45);
      this.cars.push(c); this.place(c);
      // the haul cable: a smooth curve from the yard's bull wheel to the far one, the same dip as the car
      c.cable = [];
      const x0 = ln.a[0] - CAR_PITCH - 2.0, x1 = ln.b[0] + CAR_PITCH + 2.6, N = 40;
      for (let i = 0; i <= N; i++) {
        const x = x0 + (x1 - x0) * i / N;
        const y = this.yAt(c, x) + CAR_H + HANG;
        c.cable.push(V3.create(x, y, ln.a[2]));
      }
      // the two pylons out in the chasm: steel lattice towers standing on rock spires, a saddle wheel on top
      c.pylons = [];
      for (const f of [0.34, 0.66]) {
        const x = ln.a[0] + (ln.b[0] - ln.a[0]) * f, top = this.yAt(c, x) + CAR_H + HANG, z = ln.a[2], S = 20;
        c.pylons.push([x, top]);
        // legs splayed out at the foot, a cross brace every 3 m, a hazard band at the head
        for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
          for (let y = -34; y < top - 0.6; y += 3) {
            const k0 = 1 - (y + 34) / (top + 34), k1 = 1 - (y + 3 + 34) / (top + 34);
            const ax = x + dx * (0.7 + 1.6 * k0), az = z + dz * (1.9 + 1.6 * k0), bx = x + dx * (0.7 + 1.6 * k1), bz = z + dz * (1.9 + 1.6 * k1);
            L.geom(S, Math.min(ax, bx) - 0.12, y, Math.min(az, bz) - 0.12, Math.max(ax, bx) + 0.12, Math.min(y + 3, top - 0.6), Math.max(az, bz) + 0.12, MAT.rustIron);
          }
        }
        for (let y = -31; y < top - 1; y += 3) {
          const k = 1 - (y + 34) / (top + 34), hx = 0.7 + 1.6 * k, hz = 1.9 + 1.6 * k;
          L.geom(S, x - hx, y, z - hz - 0.06, x + hx, y + 0.14, z - hz + 0.06, MAT.steel);
          L.geom(S, x - hx, y, z + hz - 0.06, x + hx, y + 0.14, z + hz + 0.06, MAT.steel);
          L.geom(S, x - hx - 0.06, y + 1.5, z - hz, x - hx + 0.06, y + 1.64, z + hz, MAT.steel);
          L.geom(S, x + hx - 0.06, y + 1.5, z - hz, x + hx + 0.06, y + 1.64, z + hz, MAT.steel);
        }
        // the cross-arm the cable rides on, hung well clear of the cars to one side (the hangers pass under it)
        L.geom(S, x - 0.9, top - 0.6, z - 2.2, x + 0.9, top - 0.35, z - 1.75, MAT.hazard);
        L.geom(S, x - 0.9, top - 0.6, z + 1.75, x + 0.9, top - 0.35, z + 2.2, MAT.hazard);
        L.geom(S, x - 0.25, top + 0.5, z - 2.2, x + 0.25, top + 0.7, z + 2.2, MAT.steel);
        // a red warning lamp on the head of each pylon
        L.light(S, x, top + 1.2, z, LIGHTING.emergencyColor, 2.4, 9, 0, 'none', 0.35);
      }
    }
  },
  // the yellow car's floor height at track x (the line dips over the chasm)
  yAt(c, x) {
    const t = clamp((x - c.a[0]) / (c.b[0] - c.a[0]), 0, 1);
    return c.a[1] + (c.b[1] - c.a[1]) * t - c.sag * cableDip(t);
  },
  reset() { for (const c of this.cars) { c.t = 0; c.dir = 1; c.moving = false; c.lever = 0; c.roll = 0; c.rollV = 0; this.place(c); } this.target = null; },
  // the train's position for its progress t (0 = station A, 1 = station B)
  place(c) {
    c.pos[0] = c.a[0] + (c.b[0] - c.a[0]) * c.t; c.pos[2] = c.a[2]; c.pos[1] = this.yAt(c, c.pos[0]);
    const p = c.pos, hx = CAR_L / 2, hz = CAR_W / 2;
    if (c.lamp) V3.set(c.lamp.pos, p[0] + CAR_PITCH + CAR_L / 2 + 1.4, p[1] + 1.1, p[2]);
    DeepWorks.setBox(c.floor, p[0], p[1] - 0.12, p[2], hx, 0.12, hz);
    const T = 0.06, on = c.moving;
    DeepWorks.setBox(c.walls[0], p[0] - hx, p[1], p[2], T, CAR_H, hz); DeepWorks.setBox(c.walls[1], p[0] + hx, p[1], p[2], T, CAR_H, hz);
    DeepWorks.setBox(c.walls[2], p[0], p[1], p[2] - hz, hx, CAR_H, T); DeepWorks.setBox(c.walls[3], p[0], p[1], p[2] + hz, hx, CAR_H, T);
    // the door is the +z side (the station platforms are on that side at both ends)
    for (let i = 0; i < 4; i++) c.walls[i].enabled = on || i !== 3;
    // the red and blue cars, at their own heights on the dip
    for (let k = 0; k < 2; k++) {
      const x = p[0] + (k ? CAR_PITCH : -CAR_PITCH), y = this.yAt(c, x);
      DeepWorks.setBox(c.ends[k], x, y + CAR_H / 2, p[2], CAR_L / 2, CAR_H / 2, CAR_W / 2);
    }
  },
  inside(c) {
    const b = Player.body.pos, p = c.pos;
    return Math.abs(b[0] - p[0]) < CAR_L / 2 && Math.abs(b[2] - p[2]) < CAR_W / 2 && b[1] > p[1] - 0.4 && b[1] < p[1] + 1.2;
  },
  riding() { return this.cars.find(c => c.moving && this.inside(c)) || null; },
  update(use, dt) {
    this.target = null;
    for (const c of this.cars) {
      c.lever = damp(c.lever, c.moving ? 1 : 0, 6, dt);
      // it swings on its hangers: a kick when it starts and stops, a slow sway as it goes, more over the gap
      c.rollV += (-c.roll * 9 - c.rollV * 1.6) * dt; c.roll += c.rollV * dt;
      if (c.moving) {
        const was = V3.copy(this.tmp, c.pos), carry = this.inside(c);
        // eases out of the station, runs, eases in at the other end
        const edge = Math.min(c.t, 1 - c.t), sp = 0.35 + 0.65 * clamp(edge / 0.06, 0, 1);
        c.t = clamp(c.t + c.dir * dt / c.time * sp, 0, 1);
        this.place(c);
        c.rollV += Math.sin(Game.time * 1.3) * 0.05 * dt * (0.4 + cableDip(c.t));
        if (carry) { Player.body.pos[0] += c.pos[0] - was[0]; Player.body.pos[1] = Math.max(Player.body.pos[1] + c.pos[1] - was[1], c.pos[1]); Player.body.pos[2] += c.pos[2] - was[2]; Player.body.vel[1] = Math.max(0, Player.body.vel[1]); }
        c.hum -= dt; if (c.hum <= 0) { c.hum = 0.45; sfx('cableHum', c.pos); }
        // rattling over each pylon's wheels
        for (const [px] of c.pylons) if (Math.abs(c.pos[0] - px) < 0.12) { if (!c.overP) { c.overP = true; sfx('cableBell', c.pos); sfx('wrap', c.pos); c.rollV += 0.25; if (carry) Player.addTrauma(0.22); } } else if (Math.abs(c.pos[0] - px) > 1) c.overP = false;
        if (c.t <= 0 || c.t >= 1) { c.moving = false; c.dir = -c.dir; this.place(c); c.rollV -= 0.3; sfx('cableBell', c.pos); sfx('doorSlam', c.pos); if (carry) Player.addTrauma(0.2); }
        continue;
      }
      if (!this.inside(c)) continue;
      this.target = c;
      if (use) {
        c.moving = true; this.place(c); c.rollV += 0.35; sfx('lever', c.pos); sfx('cableStart', c.pos); Player.addTrauma(0.15);
        if (!this.rode) { this.rode = true; GrabPack.showHint('THE CABLE CAR - hold on, it sways over the gap'); }
      }
    }
  },
  submit(vis) {
    const R = RenderQueue, t = Game.time;
    for (const c of this.cars) {
      if (!vis[c.sector] && !vis[20]) continue;
      // the haul cable along its whole length, and the two bull wheels it turns round at each end
      for (let i = 0; i < c.cable.length - 1; i++) R.seg('cylLow', MAT.steel, c.cable[i], c.cable[i + 1], 0.035);
      for (const P of [c.cable[0], c.cable[c.cable.length - 1]]) {
        R.trs('cyl', MAT.rustIron, P[0], P[1] - 0.06, P[2], 0, Math.PI / 2, 0, 0.9, 0.12, 0.9);
        R.trs('cyl', MAT.steel, P[0], P[1] - 0.1, P[2], 0, Math.PI / 2, 0, 0.2, 0.2, 0.2);
        R.trs('box', MAT.steel, P[0], P[1] + 0.55, P[2], 0, 0, 0, 0.5, 1.1, 0.5);
      }
      // pylon saddle wheels, turning while the car runs
      for (const [px, top] of c.pylons) for (const dz of [-0.35, 0.35]) R.trs('cyl', MAT.steel, px, top + 0.1, c.a[2] + dz, 0, Math.PI / 2, 0, 0.3, 0.08, 0.3);
      // the three cars: blue (trail, west), yellow (passengers), red (lead, east)
      const rl = c.roll;
      for (let k = -1; k <= 1; k++) this.drawCar(R, c, k, c.pos[0] + k * CAR_PITCH, rl, t);
      // couplings between the cars
      for (const k of [-0.5, 0.5]) {
        const x = c.pos[0] + k * CAR_PITCH, y = this.yAt(c, x);
        R.trs('box', MAT.steel, x, y + 0.55, c.pos[2], 0, 0, 0, CAR_PITCH - CAR_L + 0.3, 0.16, 0.22);
        R.trs('cyl', MAT.rubber, x, y + 0.55, c.pos[2], 0, 0, Math.PI / 2, 0.14, 0.3, 0.14);
      }
    }
  },
  // one car of the train. k = -1 blue, 0 yellow, 1 red. roll = sway about the track (radians)
  drawCar(R, c, k, x, roll, t) {
    const y = this.yAt(c, x), z = c.pos[2], tint = k < 0 ? CAR_TINT.blue : k > 0 ? CAR_TINT.red : CAR_TINT.yellow;
    const cr = Math.cos(roll), sr = Math.sin(roll), hx = CAR_L / 2, hz = CAR_W / 2;
    // body point (lx along the track, ly up, lz across), swung about the hanger's pivot at the roof
    const P = (lx, ly, lz, o) => { const dy = ly - (CAR_H + HANG), oy = dy * cr - lz * sr, oz = dy * sr + lz * cr; o[0] = x + lx; o[1] = y + CAR_H + HANG + oy; o[2] = z + oz; return o; };
    const box = (mat, lx, ly, lz, sx, sy, sz, tn, castShadow) => { P(lx, ly, lz, _cc.a); const it = R.trs('box', mat, _cc.a[0], _cc.a[1], _cc.a[2], 0, roll, 0, sx, sy, sz, castShadow); if (it && tn) { it.tint[0] = tn[0]; it.tint[1] = tn[1]; it.tint[2] = tn[2]; } return it; };
    const paint = (lx, ly, lz, sx, sy, sz) => box(MAT.paintMetal, lx, ly, lz, sx, sy, sz, tint);
    const grime = [tint[0] * 0.45 + 0.03, tint[1] * 0.45 + 0.03, tint[2] * 0.45 + 0.03];
    // underframe, floor and roof (heavy, with a dark grease line)
    box(MAT.steel, 0, -0.1, 0, CAR_L + 0.1, 0.22, CAR_W + 0.1);
    box(MAT.rubber, 0, -0.24, 0, CAR_L - 0.3, 0.08, CAR_W - 0.5);
    paint(0, CAR_H, 0, CAR_L + 0.22, 0.18, CAR_W + 0.22);
    box(MAT.paintMetal, 0, CAR_H + 0.11, 0, CAR_L - 0.2, 0.05, CAR_W - 0.2, grime);
    // corner posts
    for (const [px, pz] of [[-hx, -hz], [hx, -hz], [-hx, hz], [hx, hz]]) paint(px, CAR_H / 2, pz, 0.14, CAR_H, 0.14);
    if (k === 0) {
      // YELLOW: waist-high panels all round with a dark trim (none on the door side at a station), bars above
      for (const [lx, lz, sx, sz, side] of [[-hx, 0, 0.06, CAR_W, 0], [hx, 0, 0.06, CAR_W, 1], [0, -hz, CAR_L, 0.06, 2], [0, hz, CAR_L, 0.06, 3]]) {
        if (!c.moving && side === 3) continue;
        paint(lx, 0.55, lz, sx + 0.01, 1.1, sz + 0.01);
        box(MAT.steel, lx, 1.12, lz, sx + 0.05, 0.07, sz + 0.05);
        for (let j = 1; j < 5; j++) { const f = j / 5 - 0.5; box(MAT.steel, lx + (sx > 0.1 ? f * CAR_L : 0), 1.95, lz + (sz > 0.1 ? f * CAR_W : 0), 0.035, 1.6, 0.035); }
        // soot and rust streaks running down the panels
        for (let j = 0; j < 3; j++) { const f = (j - 1) * 0.3; box(MAT.burnt, lx + (sx > 0.1 ? f * CAR_L : (lx > 0 ? 0.035 : -0.035)), 0.35 + j * 0.07, lz + (sz > 0.1 ? f * CAR_W : 0) + (sz > 0.1 ? (lz > 0 ? 0.035 : -0.035) : 0), sx > 0.1 ? 0.12 : 0.015, 0.6, sz > 0.1 ? 0.12 : 0.015); }
        box(MAT.rustIron, lx + (sx > 0.1 ? 0.6 : 0), 0.1, lz, sx > 0.1 ? 0.5 : 0.07, 0.2, sz > 0.1 ? 0.5 : 0.07);
      }
      // the drive lever on its pedestal by the back wall, a bench, a crate of cargo, a roof lamp
      box(MAT.steel, hx - 0.35, 0.5, -hz + 0.35, 0.24, 1.0, 0.2);
      P(hx - 0.35, 1.0, -hz + 0.35, _cc.a); P(hx - 0.35 - 0.3 * (c.lever - 0.5), 1.4, -hz + 0.35, _cc.b);
      R.seg('cyl', MAT.hazard, _cc.a, _cc.b, 0.03);
      R.trs('sphereLow', MAT.rubber, _cc.b[0], _cc.b[1], _cc.b[2], 0, 0, 0, 0.06, 0.06, 0.06);
      box(MAT.wood, -hx + 0.3, 0.45, 0, 0.4, 0.08, CAR_W - 0.5);
      box(MAT.wood, -hx + 0.55, 0.3, -hz + 0.45, 0.5, 0.6, 0.5);
      P(0, CAR_H - 0.12, 0, _cc.a);
      const lm = R.trs('sphereLow', MAT.screen, _cc.a[0], _cc.a[1], _cc.a[2], 0, 0, 0, 0.12, 0.06, 0.12, false);
      if (lm) { const f = c.moving ? 0.8 + 0.2 * Math.sin(t * 9) : 0.5; lm.emis[0] = 1.1 * f; lm.emis[1] = 0.8 * f; lm.emis[2] = 0.35 * f; }
    } else {
      // RED / BLUE: closed bodies with a window band, rivet seams, soot and rust
      for (const [lx, lz, sx, sz] of [[-hx, 0, 0.08, CAR_W], [hx, 0, 0.08, CAR_W], [0, -hz, CAR_L, 0.08], [0, hz, CAR_L, 0.08]]) {
        paint(lx, 0.75, lz, sx, 1.5, sz);
        paint(lx, CAR_H - 0.3, lz, sx, 0.6, sz);
        { const w = box(MAT.screen, lx, 1.85, lz, sx * 0.6, 0.6, sz * 0.6); if (w) { w.emis[0] = 0.05; w.emis[1] = 0.045; w.emis[2] = 0.03; } }   // dirty glass, a dim cab light behind it
        box(MAT.steel, lx, 1.52, lz, sx + 0.03, 0.06, sz + 0.03);
        for (let j = 0; j < 4; j++) { const f = (j / 3 - 0.5) * 0.8; box(MAT.burnt, lx + (sx > 0.1 ? f * CAR_L : (lx > 0 ? 0.045 : -0.045)), 0.5 + (j % 2) * 0.2, lz + (sz > 0.1 ? f * CAR_W : 0) + (sz > 0.1 ? (lz > 0 ? 0.045 : -0.045) : 0), sx > 0.1 ? 0.1 : 0.01, 0.9, sz > 0.1 ? 0.1 : 0.01); }
        box(MAT.rustIron, lx, 0.12, lz, sx > 0.1 ? CAR_L * 0.9 : 0.1, 0.22, sz > 0.1 ? CAR_W * 0.9 : 0.1);
      }
      const end = k > 0 ? 1 : -1;
      if (k > 0) {
        // RED drive car: the motor housing on the roof, a big headlamp and a grille on the nose, buffers
        P(0, CAR_H + 0.45, 0, _cc.a); const mh = R.trs('cyl', MAT.paintMetal, _cc.a[0], _cc.a[1], _cc.a[2], 0, roll, Math.PI / 2, 0.55, CAR_L * 0.38, 0.55); if (mh) { mh.tint[0] = tint[0] * 0.8; mh.tint[1] = tint[1] * 0.8; mh.tint[2] = tint[2] * 0.8; }
        for (let j = -3; j <= 3; j++) box(MAT.steel, j * 0.3, CAR_H + 0.45, 0, 0.05, 1.15, 1.15);
        for (let j = 0; j < 5; j++) box(MAT.steel, end * (hx + 0.06), 0.4 + j * 0.16, 0, 0.04, 0.06, CAR_W * 0.6);
        P(end * (hx + 0.1), 1.25, 0, _cc.a); const hl = R.trs('sphereLow', MAT.screen, _cc.a[0], _cc.a[1], _cc.a[2], 0, 0, 0, 0.16, 0.16, 0.16, false);
        if (hl) { const f = c.moving ? 3.2 : 1.2; hl.emis[0] = 2.2 * f; hl.emis[1] = 1.9 * f; hl.emis[2] = 1.3 * f; }
      } else {
        // BLUE power and brake car: the power cell pack on the roof, a brake drum, a red tail lamp
        for (const dz of [-0.55, 0, 0.55]) { P(0, CAR_H + 0.42, dz, _cc.a); const pc = R.trs('cyl', MAT.paintMetal, _cc.a[0], _cc.a[1], _cc.a[2], 0, roll, 0, 0.22, 0.6, 0.22); if (pc) { pc.tint[0] = 0.12; pc.tint[1] = 0.45; pc.tint[2] = 0.9; pc.emis[2] = c.moving ? 0.25 : 0.08; } }
        box(MAT.steel, 0, CAR_H + 0.15, 0, 1.4, 0.12, 1.7);
        P(end * (hx + 0.08), 0.6, 0, _cc.a); R.trs('cyl', MAT.rustIron, _cc.a[0], _cc.a[1], _cc.a[2], 0, Math.PI / 2, 0, 0.42, 0.16, 0.42);
        P(end * (hx + 0.1), 1.25, 0.7, _cc.a); const tl = R.trs('sphereLow', MAT.screen, _cc.a[0], _cc.a[1], _cc.a[2], 0, 0, 0, 0.09, 0.09, 0.09, false);
        if (tl) { const f = 0.7 + 0.5 * Math.max(0, Math.sin(t * 4)); tl.emis[0] = 3.5 * f; tl.emis[1] = 0.2 * f; tl.emis[2] = 0.15 * f; }
      }
      // spring buffers on the outer end
      for (const dz of [-0.7, 0.7]) { P(end * (hx + 0.2), 0.45, dz, _cc.a); R.trs('cyl', MAT.steel, _cc.a[0], _cc.a[1], _cc.a[2], 0, roll, Math.PI / 2, 0.14, 0.4, 0.14); }
    }
    // the hanger up to its trolley on the cable, with two wheels riding it
    P(0, CAR_H + 0.1, 0, _cc.a); V3.set(_cc.b, x, y + CAR_H + HANG - 0.08, z);
    R.segBox(MAT.steel, _cc.a, _cc.b, 0.08);
    for (const dx of [-0.32, 0.32]) R.trs('cyl', MAT.rustIron, x + dx, _cc.b[1] + 0.1, z, 0, Math.PI / 2, 0, 0.15, 0.12, 0.15);
    box(MAT.paintMetal, 0, CAR_H + HANG - 0.02, 0, 0.95, 0.2, 0.34, grime);
  }
};
const _cc = { a: V3.create(), b: V3.create() };
