// =====================================================================================
// SET DRESSING: a dense, purely visual pass over every playable sector so the factory feels lived-in and
// abandoned - ceiling pipe runs with brackets, wall conduits and junction boxes, hanging cables, grime and
// rust streaks, toy debris and spilled parts, barrels and crate clusters in the corners, pools of Posie Gel,
// and faded factory posters. Everything hugs the walls and ceilings, never blocks a path, and keeps clear of
// doors and every puzzle object. Built once, deterministically, after the levels.
//   Poster palette: cream #efe3c4, faded rose #b8466a, teal #2a8f88, ink #1b1b1f.
// =====================================================================================
// how many Posie Gel pools (and wall runs) each floor gets
const GEL_DENSITY = { 0: 1, 1: 2, 2: 3, 3: 5, 5: 4, 6: 4, 7: 5, 8: 11, 9: 5, 10: 8, 12: 5, 13: 5, 14: 5, 15: 2, 16: 7, 17: 12 };
// what the PRESS HERE cutout says, one line per press: silly, goofy, then wrong, then RUN - and once it has said
// that, it is broken: it only stutters and loops
// the PRESS HERE recording: a cheery toy voice for three presses, then the tape drags, and the real Chuckles
// starts talking through the speaker - deep, raspy and quiet - until he roars RUN and the speaker blows
const CUTOUT_LINES = [
  ['CUTOUT', 'Hiya, hiya, HIYA! I\'m Chuckles the Cherub! Press me again - it TICKLES! Hee-hee-hee!'],
  ['CUTOUT', 'Wanna hear a joke? What\'s a cherub\'s favourite time of day? PLAYTIME! What\'s yours? Hee-hee!'],
  ['CUTOUT', 'Knock knock! Who\'s there? Tick. Tick who? Tick-tock, it\'s PLAYTIME o\'clock! HONK HONK!'],
  ['CUTOUT', '(the tape drags, slower and slower) Do you like new friends? We LOVE new friends... we love them so much... we keep them...'],
  ['CHERUB', '(deep and raspy, right up against the speaker) ...that isn\'t the tape anymore, little friend. That\'s me.'],
  ['CHERUB', '(quiet, slow) The last one pressed my button nine times. I counted every press. I\'m counting yours.'],
  ['CHERUB', '(roaring through the speaker until it crackles) ...run... RUN!']
];
const CUTOUT_BROKEN = [
  ['CUTOUT', '(crackling) Hiya, hi-hi-hi-hiya... I\'m Ch-Ch-Ch-Chuckles... hi-hi-hiya...'],
  ['CHERUB', '(a slow, raspy breath through the dead speaker) ...still pressing?'],
  ['CUTOUT', '(static) ...press me again... it tick- tick- tick- tock...'],
  ['CUTOUT', '(a long electronic giggle that winds down like a dying toy)']
];
// the "WATCH YOUR TIME AROUND CHERUBS!" warning poster (an extra poster kind after the missing-children ones)
const CHERUB_POSTER = 3 + MISSING_KIDS.length;
const Dressing = {
  gels: [], drips: [], posters: [], assets: null, cutouts: [], cutAssets: null, cables: [],
  // pipes, ducts, conduit and hanging cables through every factory room: a big square duct along one long
  // wall near the ceiling (flanges and hanger straps), a bundle of three pipes on brackets along the other,
  // grey electrical conduit with junction boxes and switch drops on the end walls, and cables sagging
  // across the ceiling (drawn live, so they hang in a curve)
  utilities(L) {
    this.cables.length = 0;
    for (const [x0, z0, x1, z1, h, id] of L.roomBoxes || []) {
      if (id === undefined || id === 11 || h < 3.9) continue;
      const S = id, alongX = (x1 - x0) >= (z1 - z0), rnd = makeRng(id * 977 + 13);
      const dy = Math.max(3.4, h - 0.8), dw = 0.7, dh = 0.5;
      const run = (a0, a1, fn) => { for (let a = a0; a < a1; a += 2.4) fn(a); };
      // the duct
      if (alongX) {
        const z = z0 + 0.45;
        L.geom(S, x0 + 0.3, dy, z - dw / 2, x1 - 0.3, dy + dh, z + dw / 2, MAT.steel);
        run(x0 + 1, x1 - 0.5, x => { L.geom(S, x, dy - 0.03, z - dw / 2 - 0.03, x + 0.08, dy + dh + 0.03, z + dw / 2 + 0.03, MAT.rustIron); L.geom(S, x + 0.02, dy + dh, z - 0.02, x + 0.06, h, z + 0.02, MAT.steel); });
      } else {
        const x = x0 + 0.45;
        L.geom(S, x - dw / 2, dy, z0 + 0.3, x + dw / 2, dy + dh, z1 - 0.3, MAT.steel);
        run(z0 + 1, z1 - 0.5, z => { L.geom(S, x - dw / 2 - 0.03, dy - 0.03, z, x + dw / 2 + 0.03, dy + dh + 0.03, z + 0.08, MAT.rustIron); L.geom(S, x - 0.02, dy + dh, z + 0.02, x + 0.02, h, z + 0.06, MAT.steel); });
      }
      // three pipes on brackets along the opposite long wall
      const py = Math.min(h - 1.6, Math.max(3.4, h * 0.62)), mats = [MAT.copper, MAT.steel, MAT.rustIron];
      for (let k = 0; k < 3; k++) {
        const r = 0.07 + k * 0.025, off = 0.2 + k * 0.22, y = py + k * 0.06;
        if (alongX) L.geom(S, x0 + 0.2, y - r, z1 - off - r, x1 - 0.2, y + r, z1 - off + r, mats[k]);
        else L.geom(S, x1 - off - r, y - r, z0 + 0.2, x1 - off + r, y + r, z1 - 0.2, mats[k]);
      }
      if (alongX) run(x0 + 1.2, x1 - 0.5, x => L.geom(S, x, py - 0.14, z1 - 0.8, x + 0.06, py - 0.1, z1, MAT.steel));
      else run(z0 + 1.2, z1 - 0.5, z => L.geom(S, x1 - 0.8, py - 0.14, z, x1, py - 0.1, z + 0.06, MAT.steel));
      // grey electrical conduit along the two end walls at 2.7 m, junction boxes, and a drop to a switch box
      for (const end of [0, 1]) {
        const cy = 2.7;
        if (alongX) {
          const x = end ? x1 - 0.06 : x0 + 0.06, sgn = end ? -1 : 1;
          L.geom(S, x - 0.03, cy, z0 + 0.6, x + 0.03, cy + 0.05, z1 - 0.6, MAT.steel);
          for (let z = z0 + 2; z < z1 - 1; z += 5) { L.geom(S, x - 0.02 + sgn * 0.02, cy - 0.12, z - 0.12, x + sgn * 0.1, cy + 0.14, z + 0.12, MAT.rustIron); if (rnd() < 0.5) { L.geom(S, x - 0.02, 1.4, z - 0.02, x + 0.02, cy - 0.12, z + 0.02, MAT.steel); L.geom(S, x - 0.02 + sgn * 0.02, 1.25, z - 0.08, x + sgn * 0.08, 1.45, z + 0.08, MAT.hazard); } }
        } else {
          const z = end ? z1 - 0.06 : z0 + 0.06, sgn = end ? -1 : 1;
          L.geom(S, x0 + 0.6, cy, z - 0.03, x1 - 0.6, cy + 0.05, z + 0.03, MAT.steel);
          for (let x = x0 + 2; x < x1 - 1; x += 5) { L.geom(S, x - 0.12, cy - 0.12, z - 0.02 + sgn * 0.02, x + 0.12, cy + 0.14, z + sgn * 0.1, MAT.rustIron); if (rnd() < 0.5) { L.geom(S, x - 0.02, 1.4, z - 0.02, x + 0.02, cy - 0.12, z + 0.02, MAT.steel); L.geom(S, x - 0.08, 1.25, z - 0.02 + sgn * 0.02, x + 0.08, 1.45, z + sgn * 0.08, MAT.hazard); } }
        }
      }
      // cables sagging across the ceiling, every 6-9 m
      const len = alongX ? x1 - x0 : z1 - z0;
      for (let a = 3 + rnd() * 3; a < len - 2; a += 6 + rnd() * 3) {
        const y = h - 0.25, sag = 0.5 + rnd() * 0.7;
        if (alongX) this.cables.push({ sector: S, a: V3.create(x0 + a, y, z0 + 0.3), b: V3.create(x0 + a + (rnd() - 0.5) * 1.5, y, z1 - 0.3), sag, mat: rnd() < 0.3 ? MAT.copper : MAT.cable });
        else this.cables.push({ sector: S, a: V3.create(x0 + 0.3, y, z0 + a), b: V3.create(x1 - 0.3, y, z0 + a + (rnd() - 0.5) * 1.5), sag, mat: rnd() < 0.3 ? MAT.copper : MAT.cable });
      }
    }
  },
  submitCables(vis) {
    const R = RenderQueue;
    for (const c of this.cables) {
      if (!vis[c.sector]) continue;
      for (let k = 0; k < 8; k++) {
        const u0 = k / 8, u1 = (k + 1) / 8;
        V3.lerp(_dr.a, c.a, c.b, u0); _dr.a[1] -= Math.sin(u0 * Math.PI) * c.sag;
        V3.lerp(_dr.b, c.a, c.b, u1); _dr.b[1] -= Math.sin(u1 * Math.PI) * c.sag;
        R.seg('cylLow', c.mat, _dr.a, _dr.b, 0.022, false);
      }
    }
  },
  // PRESSURE hand targets: clear display cases over three of the hidden toys (crack them open), two heavy
  // green-marked crates sat on top of two more (shove them off; the first is in the hall where you find the hand), and a closed vent cover over the Station
  // Yard's east crawl duct (burst it to get at the maintenance log inside)
  pressureProps(L) {
    for (const [S, x, z, name] of [[2, 8.6, -25.4, 'caseA'], [12, 14.5, -332.0, 'caseB'], [13, -14.5, -382.0, 'caseC']]) {
      L.namedPanels[name] = L.breakable(S, x - 0.28, 0.05, z - 0.28, x + 0.28, 0.8, z + 0.28, 'glass');
      L.geom(S, x - 0.32, 0, z - 0.32, x + 0.32, 0.05, z + 0.32, MAT.steel);
    }
    L.pushable(1, 10.8, -22.6, 0.5, 0.5, 0.55, 'crateA');
    L.pushable(5, 10.6, -108.0, 0.5, 0.5, 0.55, 'crateB');
    L.breakable(6, 12.9, 0, -158.62, 13.9, 1.3, -158.5, 'vent');
  },
  build(L) {
    this.gels.length = 0; this.drips.length = 0; this.posters.length = 0; this.cutouts.length = 0;
    this.utilities(L);
    this.pressureProps(L);
    // the subject-file tapes: Seraphim Sam's in the Pressure Gallery, the second hand catalogue in the hub
    L.desk(2, 8.0, -46.6, true); L.tape(2, 8.0, 1.0, -46.6, 8);
    L.desk(9, -6.5, -258.8, true); L.tape(9, -6.5, 1.0, -258.8, 9);
    let seed = 1337;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    // keep-outs: doors, levers, receptacles, sources, pegs, tapes, lockers, vents, pickups
    const keep = [];
    for (const d of Level.doors) { const c = d.collider; keep.push([(c.min[0] + c.max[0]) / 2, (c.min[2] + c.max[2]) / 2, Math.max(c.max[0] - c.min[0], c.max[2] - c.min[2]) / 2 + 1.6]); }
    for (const a of [Level.levers, Level.receptacles, Level.sources, Level.tapes, Level.lockers, Level.vents]) for (const o of a) { const p = o.pos || [o.x, 0, o.z]; keep.push([p[0], p[2], 1.6]); }
    for (const p of Level.pegs) keep.push([p.x, p.z, 1.2]);
    for (const p of PICKUP_SPOTS) keep.push([p.pos[0], p.pos[2], 1.4]);
    const clear = (x, z) => keep.every(k => Math.hypot(x - k[0], z - k[1]) > k[2]);
    const SECTORS = [1, 2, 3, 5, 6, 7, 8, 9, 10, 12, 13, 14, 15, 16, 17];
    for (const S of SECTORS) {
      const sec = Level.sectors[S]; if (!sec) continue;
      const B = sec.core || sec, x0 = B.min[0], x1 = B.max[0], z0 = B.min[2], z1 = B.max[2], h = Math.min(sec.h, Level.ceilingAt((x0 + x1) / 2, (z0 + z1) / 2));
      if (!(h > 3)) continue;
      // ceiling pipe runs along both long walls with hanging brackets, and cross-runs
      for (const [x, r, m] of [[x0 + 0.7, 0.16, MAT.rustIron], [x0 + 1.15, 0.09, MAT.copper], [x1 - 0.8, 0.2, MAT.steel]]) {
        L.pipeZ(S, z0 + 0.3, z1 - 0.3, h - 0.55, x, r, m);
        for (let z = z0 + 1.5; z < z1 - 1; z += 3.2) L.geom(S, x - 0.03, h - 0.55, z - 0.03, x + 0.03, h, z + 0.03, MAT.steel);
      }
      for (let z = z0 + 6; z < z1 - 3; z += 11 + rnd() * 4) L.pipeX(S, x0 + 0.3, x1 - 0.3, h - 0.95 - rnd() * 0.3, z, 0.12, rnd() < 0.5 ? MAT.rustIron : MAT.steel);
      // along each side wall: vertical conduits, junction boxes, grime streaks, debris and corner clutter
      for (const side of [-1, 1]) {
        const wx = side < 0 ? x0 + 0.12 : x1 - 0.12;
        for (let z = z0 + 1.2; z < z1 - 1.2; z += 1.6 + rnd() * 2.4) {
          if (!clear(wx, z)) continue;
          const r = rnd();
          if (r < 0.28) {   // vertical conduit with a junction box
            L.pipeY(S, wx + side * -0.06, z, 0, h - 0.4, 0.05, MAT.steel);
            const by = 1.2 + rnd() * 1.2;
            L.geom(S, wx - 0.16, by, z - 0.2, wx + 0.16, by + 0.4, z + 0.2, rnd() < 0.5 ? MAT.steel : MAT.paint);
          } else if (r < 0.5) {   // rust / grime streak down the wall
            const top = h * (0.5 + rnd() * 0.45);
            L.geom(S, wx - 0.02 * side - 0.01, top - 1.5 - rnd() * 2, z - 0.15 - rnd() * 0.3, wx - 0.02 * side + 0.01, top, z + 0.15, rnd() < 0.5 ? MAT.burnt : MAT.rustIron);
          } else if (r < 0.66) {   // a stack of small crates against the wall
            const s = 0.45 + rnd() * 0.3, cx = wx - side * (s / 2 + 0.05);
            L.geom(S, cx - s / 2, 0, z - s / 2, cx + s / 2, s, z + s / 2, MAT.wood);
            if (rnd() < 0.5) L.geom(S, cx - s * 0.35, s, z - s * 0.35, cx + s * 0.35, s * 1.7, z + s * 0.35, MAT.wood);
          } else if (r < 0.78) {   // a barrel or two
            const cx = wx - side * 0.42;
            L.builders[S].cylinder(cx, z, 0, 0.9, 0.3, 12, rnd() < 0.5 ? MAT.rustIron : MAT.hazard);
            L.builders[S].cylinder(cx, z, 0.88, 0.92, 0.32, 12, MAT.steel);
          } else if (r < 0.9) {   // spilled toy parts: little colourful blocks and a doll arm
            for (let k = 0; k < 4; k++) {
              const px = wx - side * (0.3 + rnd() * 0.8), pz = z + (rnd() - 0.5) * 1.2, ps = 0.06 + rnd() * 0.1;
              L.geom(S, px - ps, 0, pz - ps, px + ps, ps * 1.4, pz + ps, [MAT.handTeal, MAT.handRose, MAT.paint, MAT.porcelain][k % 4]);
            }
          } else {   // a hanging cable loop from the ceiling
            const cx = wx - side * 0.6;
            L.pipeY(S, cx, z, h - 2.2 - rnd() * 1.2, h, 0.025, MAT.cable);
          }
          // a faded poster now and then
          // (half of them are missing-children posters, each one a different Hollow Pines child)
          if (rnd() < 0.14) this.posters.push({ sector: S, x: wx - side * 0.05, y: 1.7 + rnd() * 0.4, z, yaw: side < 0 ? -Math.PI / 2 : Math.PI / 2, kind: rnd() < 0.5 ? 3 + ((rnd() * MISSING_KIDS.length) | 0) : (rnd() * 3) | 0 });
        }
      }
      // corner clutter
      for (const [cx, cz] of [[x0 + 0.9, z0 + 0.9], [x1 - 0.9, z0 + 0.9], [x0 + 0.9, z1 - 0.9], [x1 - 0.9, z1 - 0.9]]) {
        if (!clear(cx, cz)) continue;
        L.builders[S].cylinder(cx, cz, 0, 0.95, 0.32, 12, MAT.rustIron);
        L.geom(S, cx - 0.5, 0, cz - 0.15, cx - 0.05, 0.45, cz + 0.3, MAT.wood);
      }
      // a cherub warning poster on the floors they haunt
      if ([1, 2, 3, 12].includes(S)) for (let z = z0 + 3; z < z1 - 2; z += 1.3) { if (clear(x0 + 0.12, z)) { this.posters.push({ sector: S, x: x0 + 0.07, y: 1.85, z, yaw: -Math.PI / 2, kind: CHERUB_POSTER }); break; } }
      // Posie Gel everywhere, but how much depends on the floor: a trace in the clean upper floors and the
      // Executive Suite, more the deeper you go, the drains thick with it, the Heart drowning in it. Pools on
      // the floor by the walls, and runs of it oozing down the walls from the pipes.
      const dens = GEL_DENSITY[S] || 0;
      for (let k = 0; k < dens; k++) {
        const side = rnd() < 0.5 ? -1 : 1, gx = side < 0 ? x0 + 0.9 + rnd() : x1 - 0.9 - rnd(), gz = z0 + 2 + rnd() * (z1 - z0 - 4);
        if (clear(gx, gz)) this.gels.push({ sector: S, x: gx, z: gz, r: 0.5 + rnd() * 0.8 + dens * 0.03, ph: rnd() * 6 });
        if (rnd() < 0.6) { const wz = z0 + 1.5 + rnd() * (z1 - z0 - 3); if (clear(side < 0 ? x0 : x1, wz)) this.drips.push({ sector: S, x: side < 0 ? x0 + 0.13 : x1 - 0.13, z: wz, top: Math.min(h - 0.6, 2.2 + rnd() * 2.5), w: 0.12 + rnd() * 0.2, ph: rnd() * 6, side }); }
      }
    }
  },
  // a sloppy, chunky pile of Posie Gel: a wet glossy base pool, heaped lumps, and bubbles swelling and popping,
  // rose with orange streaks
  gelPile(R, x, z, r, ph, t) {
    let it = R.trs('sphere', MAT.gel, x, 0, z, ph, 0, 0, r * 1.45, 0.035, r * 1.1, false);
    if (it) { it.tint[0] = 1.2; it.tint[1] = 0.6; it.tint[2] = 0.3; }        // the thin orange-amber rim
    it = R.trs('sphere', MAT.gel, x, 0.005, z, ph, 0, 0, r * 1.3, 0.06, r, false);
    if (it) { it.tint[0] = 0.62; it.tint[1] = 0.16; it.tint[2] = 0.28; }      // the dark wine body
    for (let k = 0; k < 7; k++) {
      const a = ph * 3 + k * 2.4, d = r * (0.2 + (k % 3) * 0.25), lx = x + Math.cos(a) * d, lz = z + Math.sin(a) * d * 0.8;
      const s = r * (0.28 - (k % 3) * 0.05), h = s * (0.5 + 0.08 * Math.sin(t * 1.3 + k + ph));
      it = R.trs('sphere', MAT.gel, lx, h * 0.3, lz, a, 0, 0, s, h, s * 0.9, false);
      if (it) { const o = k % 3 === 1; it.tint[0] = o ? 0.85 : 0.6; it.tint[1] = o ? 0.25 : 0.15; it.tint[2] = o ? 0.32 : 0.27; }
    }
    for (let k = 0; k < 3; k++) {
      const bp = (t * 0.5 + k * 0.33 + ph) % 1, br = Math.sin(bp * Math.PI) * r * 0.14;
      const a = ph + k * 2.1, bx = x + Math.cos(a) * r * 0.5, bz = z + Math.sin(a) * r * 0.4;
      it = R.trs('sphereLow', MAT.gel, bx, 0.06 + br * 0.4, bz, 0, 0, 0, br, br, br, false);
      if (it) { it.tint[0] = 0.75; it.tint[1] = 0.22; it.tint[2] = 0.32; }
    }
  },
  // gel oozing down a wall from a pipe: a thick glossy run that sags and swells, pooling at the bottom
  gelDrip(R, d, t) {
    const sag = 0.5 + 0.5 * Math.sin(t * 0.7 + d.ph);
    let it = R.trs('sphere', MAT.gel, d.x, d.top * 0.5, d.z, 0, 0, 0, 0.04, d.top * 0.5, d.w, false);
    if (it) { it.tint[0] = 0.6; it.tint[1] = 0.15; it.tint[2] = 0.27; }
    for (let k = 0; k < 3; k++) {
      const y = d.top * (0.25 + k * 0.28) - sag * 0.1, w = d.w * (0.5 + 0.3 * ((k + 1) % 2));
      it = R.trs('sphereLow', MAT.gel, d.x - d.side * 0.02, y, d.z + (k - 1) * d.w * 0.3, 0, 0, 0, 0.05, 0.09 + sag * 0.05, w * 0.6, false);
      if (it) { it.tint[0] = 0.75; it.tint[1] = 0.2; it.tint[2] = 0.3; }
    }
    it = R.trs('sphere', MAT.gel, d.x - d.side * 0.15, 0, d.z, 0, 0, 0, 0.28, 0.04, d.w * 1.6, false);
    if (it) { it.tint[0] = 0.62; it.tint[1] = 0.16; it.tint[2] = 0.28; }
  },
  // after the fan poster: a gritty, speckled print in red, yellow and pale blue with black ink outlines and
  // hatching - the hand-lettered warning top left, the cherub leaning in from the right (a pale peanut head with
  // hatched ear flaps, glossy black heart eyes, a little heart nose, a huge black grin with a fat red tongue
  // lolling out, blush marks, a pleated ruff, a small striped jester hat with a red ball), its clawed arm and a
  // disc joint behind, and a grinning alarm clock in the corner (drawn in 128 x 176 units, at 2x)
  cherubPoster(c) {
    const ink = 'rgb(20,18,18)', red = 'rgb(186,40,36)', yellow = 'rgb(222,192,64)', blue = 'rgb(140,180,212)', cream = 'rgb(230,218,196)', beige = 'rgb(212,190,160)', white = 'rgb(238,234,226)';
    const line = (w) => { c.strokeStyle = ink; c.lineWidth = w || 1.2; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); };
    const hatch = (x0, y0, x1, y1, step, ang) => { c.save(); c.beginPath(); c.rect(x0, y0, x1 - x0, y1 - y0); c.clip(); c.strokeStyle = 'rgba(20,18,18,0.55)'; c.lineWidth = 0.5; for (let k = -200; k < 200; k += step) { c.beginPath(); c.moveTo(x0 + k, y0); c.lineTo(x0 + k + Math.tan(ang) * (y1 - y0), y1); c.stroke(); } c.restore(); };
    // colour blocks: yellow down the left, pale blue across the top right, red at the bottom left
    c.fillStyle = 'rgb(206,196,176)'; c.fillRect(0, 0, 128, 176);
    c.fillStyle = blue; c.beginPath(); c.moveTo(40, 0); c.lineTo(128, 0); c.lineTo(128, 120); c.bezierCurveTo(100, 110, 80, 60, 60, 40); c.bezierCurveTo(48, 28, 44, 12, 40, 0); c.fill();
    c.fillStyle = yellow; c.beginPath(); c.moveTo(0, 0); c.lineTo(44, 0); c.bezierCurveTo(30, 30, 62, 60, 50, 90); c.bezierCurveTo(40, 112, 30, 120, 0, 126); c.fill();
    c.fillStyle = red; c.beginPath(); c.moveTo(0, 118); c.bezierCurveTo(24, 112, 30, 140, 26, 176); c.lineTo(0, 176); c.fill();
    // behind the head: its beige arm reaching up the right side, a steel disc joint and claw shards
    c.fillStyle = beige; c.beginPath(); c.moveTo(96, 176); c.bezierCurveTo(104, 120, 112, 70, 128, 40); c.lineTo(128, 176); c.fill(); line(1.2);
    hatch(108, 60, 128, 176, 4, 0.3);
    c.fillStyle = 'rgb(160,160,160)'; c.beginPath(); c.arc(104, 32, 11, 0, 7); c.fill(); line(1.4); c.fillStyle = 'rgb(210,210,210)'; c.beginPath(); c.arc(104, 32, 6, 0, 7); c.fill(); line(1); c.fillStyle = 'rgb(90,90,90)'; c.beginPath(); c.arc(104, 32, 2.5, 0, 7); c.fill();
    for (const [x, y, r] of [[118, 66, 0.4], [112, 92, -0.3], [122, 112, 0.6]]) { c.save(); c.translate(x, y); c.rotate(r); c.fillStyle = 'rgb(170,176,180)'; c.beginPath(); c.moveTo(-5, -6); c.lineTo(6, -3); c.lineTo(0, 8); c.closePath(); c.fill(); line(1); c.restore(); }
    // the striped blue collar band under the ruff
    c.fillStyle = blue; c.beginPath(); c.ellipse(80, 146, 40, 14, -0.2, 0, 7); c.fill(); line(1); hatch(42, 134, 120, 160, 3, 0.8);
    // the ruff: white pleats fanned out under the chin, each inked and hatched
    c.save(); c.translate(70, 128);
    for (let k = 0; k < 16; k++) { const a = Math.PI * 0.05 + k / 15 * Math.PI * 1.05, a2 = a + 0.2; c.fillStyle = white; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 48, Math.sin(a) * 36); c.lineTo(Math.cos((a + a2) / 2) * 52, Math.sin((a + a2) / 2) * 40); c.lineTo(Math.cos(a2) * 48, Math.sin(a2) * 36); c.closePath(); c.fill(); line(0.9); c.strokeStyle = 'rgba(20,18,18,0.45)'; c.lineWidth = 0.5; c.beginPath(); c.moveTo(Math.cos(a) * 20, Math.sin(a) * 15); c.lineTo(Math.cos(a) * 44, Math.sin(a) * 33); c.stroke(); }
    c.restore();
    // the head: a pale, tilted peanut shape with hatched ear flaps hanging either side
    c.save(); c.translate(68, 104); c.rotate(-0.28);
    for (const sx of [-1, 1]) { c.fillStyle = beige; c.beginPath(); c.ellipse(sx * 30, 6, 11, 26, sx * 0.25, 0, 7); c.fill(); line(1.2); hatch(sx < 0 ? -42 : 19, -20, sx < 0 ? -19 : 42, 32, 3, 0.1); }
    c.fillStyle = cream; c.beginPath(); c.moveTo(0, -38); c.bezierCurveTo(26, -38, 30, -16, 26, 0); c.bezierCurveTo(32, 20, 22, 38, 0, 38); c.bezierCurveTo(-22, 38, -32, 20, -26, 0); c.bezierCurveTo(-30, -16, -26, -38, 0, -38); c.fill(); line(1.6);
    // glossy black heart eyes, each with two white glints
    const heart = (x, y, sz) => { c.beginPath(); c.moveTo(x, y + sz); c.bezierCurveTo(x - sz * 1.5, y - sz * 0.05, x - sz * 0.75, y - sz * 1.2, x, y - sz * 0.35); c.bezierCurveTo(x + sz * 0.75, y - sz * 1.2, x + sz * 1.5, y - sz * 0.05, x, y + sz); c.fill(); };
    c.fillStyle = ink; heart(-11, -6, 10); heart(12, -8, 10);
    c.fillStyle = white; for (const [x, y, r] of [[-15, -12, 2.8], [-8, -4, 1.4], [8, -14, 2.8], [15, -6, 1.4]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
    c.fillStyle = ink; heart(0, 6, 3.6);
    // blush marks
    c.fillStyle = 'rgb(210,70,70)'; c.beginPath(); c.arc(-23, 8, 2.2, 0, 7); c.arc(24, 4, 2.2, 0, 7); c.fill();
    // the grin: a huge black crescent from cheek to cheek
    c.fillStyle = ink; c.beginPath(); c.moveTo(-24, 12); c.bezierCurveTo(-18, 40, 18, 42, 26, 8); c.bezierCurveTo(14, 22, -10, 24, -24, 12); c.fill();
    // the fat red tongue lolling out of the corner, with its centre line and hatching
    c.fillStyle = red; c.beginPath(); c.ellipse(-16, 34, 10, 16, 0.6, 0, 7); c.fill(); line(1.2);
    c.beginPath(); c.moveTo(-12, 26); c.lineTo(-20, 44); c.strokeStyle = ink; c.lineWidth = 0.8; c.stroke();
    // a hairline crack on the brow
    c.beginPath(); c.moveTo(4, -36); c.lineTo(7, -28); c.lineTo(4, -22); c.strokeStyle = ink; c.lineWidth = 0.7; c.stroke();
    // the small jester hat perched on top, striped red, yellow, blue and white, with a red ball
    c.save(); c.translate(-6, -34); c.rotate(-0.5);
    const st = [red, yellow, blue, white, red];
    for (let i = 0; i < 5; i++) { c.fillStyle = st[i]; c.beginPath(); c.moveTo(-14 + i * 2.2, -i * 6); c.lineTo(14 - i * 2.2, -i * 6); c.lineTo(12 - i * 2.2, -(i + 1) * 6); c.lineTo(-12 + i * 2.2, -(i + 1) * 6); c.closePath(); c.fill(); line(0.8); }
    c.fillStyle = red; c.beginPath(); c.arc(0, -34, 5, 0, 7); c.fill(); line(1);
    c.restore();
    c.restore();
    // a grinning alarm clock in the bottom corner, bells on top
    c.fillStyle = 'rgb(120,96,150)'; c.beginPath(); c.arc(110, 160, 15, 0, 7); c.fill(); line(1.3);
    c.fillStyle = 'rgb(214,206,196)'; c.beginPath(); c.arc(110, 160, 11, 0, 7); c.fill(); line(1);
    c.fillStyle = yellow; c.beginPath(); c.arc(99, 145, 4.5, 0, 7); c.fill(); line(1); c.fillStyle = red; c.beginPath(); c.arc(121, 145, 4.5, 0, 7); c.fill(); line(1);
    c.beginPath(); c.moveTo(110, 160); c.lineTo(110, 151); c.strokeStyle = ink; c.lineWidth = 1.2; c.stroke();
    c.beginPath(); c.arc(106, 158, 1, 0, 7); c.arc(114, 158, 1, 0, 7); c.fillStyle = ink; c.fill();
    c.beginPath(); c.arc(110, 162, 6, 0.3, Math.PI - 0.3); c.strokeStyle = red; c.lineWidth = 1.2; c.stroke();
    // the hand-lettered warning: cream letters outlined in red, the middle line in red (drawn on top)
    c.textAlign = 'left'; c.lineJoin = 'round';
    const letters = (t, x, y, sz, fill, stroke, tilt) => {
      c.font = 'bold ' + sz + 'px "Comic Sans MS", "Chalkboard SE", "Marker Felt", Impact, sans-serif';
      let px = x;
      for (let i = 0; i < t.length; i++) {
        const ch = t[i], w = c.measureText(ch).width;
        c.save(); c.translate(px, y + Math.sin(i * 1.7) * 1.2); c.rotate(tilt + Math.sin(i * 2.3) * 0.08);
        c.lineWidth = 3; c.strokeStyle = stroke; c.strokeText(ch, 0, 0); c.fillStyle = fill; c.fillText(ch, 0, 0);
        c.restore(); px += w * 0.98;
      }
    };
    letters('WATCH YOUR', 5, 18, 13, cream, red, -0.04);
    letters('TIME AROUND', 6, 35, 12, red, cream, 0.0);
    letters('CHERUBS!', 5, 55, 17, cream, red, -0.03);
    // the print is old: speckled grime, scuffed edges and a faded wash
    for (let k = 0; k < 1600; k++) { const v = Math.random(); c.fillStyle = v < 0.5 ? 'rgba(30,26,24,' + (0.12 + Math.random() * 0.25) + ')' : 'rgba(240,236,228,' + (0.1 + Math.random() * 0.25) + ')'; c.fillRect(Math.random() * 128, Math.random() * 176, 0.6, 0.6); }
    c.fillStyle = 'rgba(40,34,30,0.25)'; for (let k = 0; k < 14; k++) c.fillRect(Math.random() * 128, Math.random() < 0.5 ? 0 : 174, 6 + Math.random() * 10, 2);
    c.fillStyle = 'rgba(220,210,190,0.1)'; c.fillRect(0, 0, 128, 176);
  },
  // where the red button sits on a cutout's sign (canvas 300, 262 on the 384 x 512 board)
  buttonPos(q, out) {
    const W = 1.29, H = 1.72, xl = -(300 / 384 - 0.5) * W, yl = (0.5 - 262 / 512) * H;
    const rx = Math.cos(q.yaw), rz = -Math.sin(q.yaw), fx = -Math.sin(q.yaw), fz = -Math.cos(q.yaw);
    out[0] = q.x + rx * xl + fx * 0.02; out[1] = H / 2 + 0.01 + yl; out[2] = q.z + rz * xl + fz * 0.02;
    return out;
  },
  // [E] on the PRESS HERE button: the next line - silly, then goofy, then wrong, then RUN... and then it breaks
  // Posie Gel: standing in it drags at your feet and it stings - you do not want to walk through it
  updateGel(dt) {
    const b = Player.body, sec = Streaming.current;
    if (!b.grounded || Admin.noclip) return;
    for (const g of this.gels) {
      if (g.frozenT > 0) g.frozenT -= dt;
      if (g.sector !== sec || g.burnt || g.frozenT > 0) continue;
      if (Math.hypot(b.pos[0] - g.x, b.pos[2] - g.z) > g.r * 0.85) continue;
      Player.gelT = 0.45;
      this.gelHurt = (this.gelHurt || 0) - dt;
      if (this.gelHurt <= 0) { this.gelHurt = 0.6; DeepWorks.hurt(4, 'SWALLOWED BY THE GEL', null, true); sfx('gelSquelch', b.pos); }
      return;
    }
  },
  updatePress(use, dt) {
    this.updateGel(dt);
    this.pressTarget = null;
    for (const q of this.cutouts) {
      q.talkT = Math.max(0, (q.talkT || 0) - dt);
      if (q.sector !== Streaming.current) continue;
      this.buttonPos(q, _dr.c);
      const d = V3.dist(_dr.c, Player.eyePos);
      if (d > 2.4) continue;
      V3.sub(_dr.a, _dr.c, Player.eyePos); V3.normalize(_dr.a, _dr.a);
      if (V3.dot(_dr.a, Renderer.camFwd) < 0.75) continue;
      this.pressTarget = q;
    }
    const q = this.pressTarget;
    if (!q || !use || q.talkT > 0) return;
    sfx('click', _dr.c); sfx('relay', _dr.c);
    if (q.broken) {
      const L = CUTOUT_BROKEN[(q.step++) % CUTOUT_BROKEN.length]; Dialogue.say(L[0], L[1]);
      sfx('usherGlitch', _dr.c); Particles.burst(_dr.c, 12, 'spark'); q.talkT = 2.5;
      return;
    }
    const step = q.step || 0;
    Dialogue.say(CUTOUT_LINES[step][0], CUTOUT_LINES[step][1]);
    q.step = step + 1; q.talkT = 2.2 + CUTOUT_LINES[step][1].length * 0.04;
    if (q.step >= CUTOUT_LINES.length) { q.broken = true; q.step = 0; sfx('overload', _dr.c); Particles.burst(_dr.c, 30, 'spark'); Lights.pulse(_dr.c, 1, 0.2, 0.1, 4, 3, 0.4, 0); }
  },
  // the cutout's printed face: the full cherub in the poster's colours and ink style, with the white die-cut
  // border all round, on a transparent sheet (256 x 512)
  cutoutCanvas() {
    const cv = document.createElement('canvas'); cv.width = 384; cv.height = 512;
    const c = cv.getContext('2d');
    const ink = 'rgb(20,18,18)', red = 'rgb(186,40,36)', yellow = 'rgb(222,192,64)', blue = 'rgb(110,150,196)', cream = 'rgb(232,222,200)', beige = 'rgb(212,186,150)', white = 'rgb(240,236,228)', steel = 'rgb(168,170,174)';
    const heart = (x, y, sz) => { c.beginPath(); c.moveTo(x, y + sz); c.bezierCurveTo(x - sz * 1.5, y - sz * 0.05, x - sz * 0.75, y - sz * 1.2, x, y - sz * 0.35); c.bezierCurveTo(x + sz * 0.75, y - sz * 1.2, x + sz * 1.5, y - sz * 0.05, x, y + sz); };
    // every shape is drawn twice: first fat and white (the die-cut border), then in colour with ink outlines.
    // The cherub curls down the board like the "Final Hour" sheet: the jester head and ruff on top, then its furry
    // segmented body snaking down to the floor on blade legs with disc joints.
    const shapes = [], segsC = [];
    for (let k = 0; k < 7; k++) { const t = k / 6; segsC.push([128 + Math.sin(t * 5.2 + 0.4) * 46 * (0.4 + t * 0.6), 200 + t * 270, 34 - t * 6]); }
    const blade = (x0, y0, x1, y1) => () => { c.beginPath(); c.moveTo(x0 - 5, y0); c.lineTo(x0 + 5, y0); c.lineTo(x1 + 2, y1); c.lineTo(x1 - 3, y1 - 8); c.closePath(); };
    for (const [x, y, r] of segsC) for (const sx of [-1, 1]) {
      const kx = x + sx * (r + 22), ky = y - 18, fx = x + sx * (r + 40), fy = Math.min(506, y + 46);
      shapes.push([blade(kx, ky, fx, fy), steel]); shapes.push([(() => { const X = kx, Y = ky; return () => { c.beginPath(); c.arc(X, Y, 9, 0, 7); }; })(), steel]);
    }
    for (let k = segsC.length - 1; k >= 0; k--) { const [x, y, r] = segsC[k]; shapes.push([(() => () => { c.beginPath(); for (let j = 0; j <= 28; j++) { const a = j / 28 * Math.PI * 2, rr = j % 2 ? 1 : 0.86; c.lineTo(x + Math.cos(a) * (r + 8) * rr, y + Math.sin(a) * (r * 0.75 + 6) * rr); } c.closePath(); })(), k % 3 === 0 ? beige : k % 3 === 1 ? 'rgb(222,198,160)' : 'rgb(204,178,140)']); }
    // the ruff
    shapes.push([() => { c.beginPath(); for (let k = 0; k <= 32; k++) { const a = k / 32 * Math.PI * 2, r = k % 2 ? 1 : 0.68; c.lineTo(128 + Math.cos(a) * 78 * r, 170 + Math.sin(a) * 30 * r); } c.closePath(); }, white]);
    // the head and its jester cap: three floppy points with red bells
    shapes.push([() => { c.beginPath(); c.ellipse(84, 118, 16, 36, 0.2, 0, 7); }, beige]);
    shapes.push([() => { c.beginPath(); c.ellipse(172, 118, 16, 36, -0.2, 0, 7); }, beige]);
    shapes.push([() => { c.beginPath(); c.moveTo(128, 52); c.bezierCurveTo(166, 52, 172, 80, 166, 104); c.bezierCurveTo(176, 134, 160, 160, 128, 160); c.bezierCurveTo(96, 160, 80, 134, 90, 104); c.bezierCurveTo(84, 80, 90, 52, 128, 52); }, cream]);
    const points = [[92, 62, 46, 30], [164, 62, 210, 30], [128, 56, 132, 8]];
    for (const [x0, y0, x1, y1] of points) { shapes.push([() => { c.beginPath(); c.moveTo(x0 - 16, y0 + 4); c.quadraticCurveTo((x0 + x1) / 2, y1 - 14, x1, y1); c.quadraticCurveTo((x0 + x1) / 2 + 6, y1 + 6, x0 + 16, y0 + 4); c.closePath(); }, red]); shapes.push([(() => () => { c.beginPath(); c.arc(x1, y1, 8, 0, 7); })(), red]); }
    shapes.push([() => { c.beginPath(); c.ellipse(128, 62, 42, 10, 0, 0, 7); }, yellow]);
    for (const [f] of shapes) { f(); c.fillStyle = white; c.fill(); c.strokeStyle = white; c.lineWidth = 14; c.lineJoin = 'round'; c.stroke(); }
    for (const [f, col] of shapes) { f(); c.fillStyle = col; c.fill(); c.strokeStyle = ink; c.lineWidth = 2.2; c.lineJoin = 'round'; c.stroke(); }
    // disc hubs, fur strokes on every segment, a stripe on each, ruff pleats, stripes on the cap points
    for (const [x, y, r] of segsC) for (const sx of [-1, 1]) { c.beginPath(); c.arc(x + sx * (r + 22), y - 18, 3.5, 0, 7); c.fillStyle = 'rgb(70,70,72)'; c.fill(); }
    c.strokeStyle = 'rgba(20,18,18,0.5)'; c.lineWidth = 1;
    segsC.forEach(([x, y, r], k) => {
      for (let j = 0; j < 10; j++) { const a = j * 2.3 + k; c.beginPath(); c.moveTo(x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 0.5); c.lineTo(x + Math.cos(a) * r * 0.7 + 4, y + Math.sin(a) * r * 0.5 + 7); c.stroke(); }
      c.beginPath(); c.ellipse(x, y - r * 0.15, r + 4, 4, 0, 0, 7); c.strokeStyle = k % 3 === 0 ? red : k % 3 === 1 ? yellow : blue; c.lineWidth = 3; c.stroke(); c.strokeStyle = 'rgba(20,18,18,0.5)'; c.lineWidth = 1;
    });
    for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; c.beginPath(); c.moveTo(128 + Math.cos(a) * 20, 170 + Math.sin(a) * 8); c.lineTo(128 + Math.cos(a) * 72, 170 + Math.sin(a) * 28); c.stroke(); }
    for (const [x0, y0, x1, y1] of points) for (let i = 1; i < 3; i++) { const t = i / 3; c.beginPath(); c.moveTo(x0 + (x1 - x0) * t - 8, y0 + (y1 - y0) * t); c.lineTo(x0 + (x1 - x0) * t + 8, y0 + (y1 - y0) * t + 4); c.strokeStyle = i % 2 ? blue : yellow; c.lineWidth = 4; c.stroke(); }
    // the face
    c.fillStyle = ink; heart(110, 98, 15); c.fill(); heart(146, 98, 15); c.fill();
    c.fillStyle = white; for (const [x, y, r] of [[104, 88, 4.5], [114, 102, 2], [140, 88, 4.5], [150, 102, 2]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
    c.fillStyle = ink; heart(128, 118, 5); c.fill();
    c.fillStyle = 'rgb(210,70,70)'; c.beginPath(); c.arc(96, 120, 3.5, 0, 7); c.arc(160, 120, 3.5, 0, 7); c.fill();
    c.fillStyle = ink; c.beginPath(); c.moveTo(96, 126); c.bezierCurveTo(104, 158, 152, 158, 160, 126); c.bezierCurveTo(146, 138, 110, 138, 96, 126); c.fill();
    c.fillStyle = red; c.beginPath(); c.ellipse(112, 152, 11, 17, 0.4, 0, 7); c.fill(); c.strokeStyle = ink; c.lineWidth = 1.6; c.stroke(); c.beginPath(); c.moveTo(114, 142); c.lineTo(110, 164); c.stroke();
    // the talking sign held out beside it: a rounded cream panel with a thumbs-up, PRESS HERE, an arrow, a big
    // red button and a speaker grille
    const panel = () => { c.beginPath(); c.moveTo(270, 170); c.lineTo(368, 170); c.quadraticCurveTo(378, 170, 378, 180); c.lineTo(378, 290); c.quadraticCurveTo(378, 300, 368, 300); c.lineTo(270, 300); c.quadraticCurveTo(260, 300, 260, 290); c.lineTo(260, 180); c.quadraticCurveTo(260, 170, 270, 170); c.closePath(); };
    panel(); c.fillStyle = white; c.fill(); c.strokeStyle = white; c.lineWidth = 14; c.stroke();
    panel(); c.fillStyle = 'rgb(236,214,150)'; c.fill(); c.strokeStyle = ink; c.lineWidth = 2.2; c.stroke();
    c.beginPath(); c.moveTo(226, 214); c.lineTo(262, 214); c.lineTo(262, 226); c.lineTo(226, 226); c.closePath(); c.fillStyle = steel; c.fill(); c.strokeStyle = ink; c.lineWidth = 1.6; c.stroke();
    c.fillStyle = beige; c.beginPath(); c.ellipse(344, 196, 14, 12, 0, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.ellipse(344, 180, 5, 10, 0.2, 0, 7); c.fill(); c.stroke();
    c.fillStyle = ink; c.font = 'bold 19px Impact, "Arial Black", sans-serif'; c.textAlign = 'left'; c.fillText('PRESS HERE', 266, 232);
    c.strokeStyle = ink; c.lineWidth = 2.4; c.beginPath(); c.moveTo(332, 238); c.quadraticCurveTo(350, 246, 336, 258); c.stroke(); c.beginPath(); c.moveTo(336, 258); c.lineTo(334, 250); c.moveTo(336, 258); c.lineTo(343, 254); c.stroke();
    c.beginPath(); c.arc(300, 262, 19, 0, 7); c.fillStyle = 'rgb(120,20,20)'; c.fill(); c.strokeStyle = ink; c.lineWidth = 2; c.stroke();
    c.beginPath(); c.arc(300, 262, 13, 0, 7); c.fillStyle = 'rgb(200,40,40)'; c.fill();
    c.beginPath(); c.arc(352, 266, 13, 0, 7); c.fillStyle = 'rgb(200,196,186)'; c.fill(); c.stroke();
    c.fillStyle = ink; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) if (i * i + j * j < 6) { c.beginPath(); c.arc(352 + i * 4, 266 + j * 4, 1.1, 0, 7); c.fill(); }
    // printed grain and scuffs, kept inside the print
    c.globalCompositeOperation = 'source-atop';
    for (let k = 0; k < 7000; k++) { c.fillStyle = Math.random() < 0.5 ? 'rgba(30,26,24,0.2)' : 'rgba(250,246,238,0.18)'; c.fillRect(Math.random() * 384, Math.random() * 512, 1, 1); }
    c.fillStyle = 'rgba(120,96,70,0.18)'; for (let k = 0; k < 10; k++) { c.beginPath(); c.ellipse(Math.random() * 384, Math.random() * 512, 6 + Math.random() * 14, 4 + Math.random() * 8, Math.random() * 3, 0, 7); c.fill(); }
    c.globalCompositeOperation = 'source-over';
    return cv;
  },
  // the cutout's back: the same silhouette in plain brown corrugated card with a stamped label
  cutoutBack(front) {
    const cv = document.createElement('canvas'); cv.width = 384; cv.height = 512;
    const c = cv.getContext('2d');
    c.drawImage(front, 0, 0); c.globalCompositeOperation = 'source-in';
    c.fillStyle = 'rgb(150,112,72)'; c.fillRect(0, 0, 384, 512);
    c.globalCompositeOperation = 'source-atop';
    c.strokeStyle = 'rgba(90,64,40,0.35)'; c.lineWidth = 1; for (let y = 0; y < 512; y += 5) { c.beginPath(); c.moveTo(0, y); c.lineTo(384, y); c.stroke(); }
    c.fillStyle = 'rgba(60,40,24,0.7)'; c.font = 'bold 14px sans-serif'; c.textAlign = 'center'; c.fillText('MERRIWEATHER DISPLAY CO.', 128, 280); c.fillText('THIS SIDE TO WALL', 128, 300);
    c.fillStyle = 'rgba(70,50,30,0.25)'; for (let k = 0; k < 8; k++) { c.beginPath(); c.ellipse(Math.random() * 256, Math.random() * 512, 8 + Math.random() * 16, 5 + Math.random() * 10, Math.random() * 3, 0, 7); c.fill(); }
    return cv;
  },
  posterCanvas(kind) {
    const cv = document.createElement('canvas'); cv.width = 128; cv.height = 176;
    const c = cv.getContext('2d');
    if (kind === CHERUB_POSTER) { cv.width = 256; cv.height = 352; const c2 = cv.getContext('2d'); c2.scale(2, 2); this.cherubPoster(c2); return cv; }
    c.fillStyle = 'rgb(214,200,168)'; c.fillRect(0, 0, 128, 176);
    const ink = 'rgb(27,27,31)', rose = 'rgb(184,70,106)', teal = 'rgb(42,143,136)';
    c.textAlign = 'center';
    if (kind === 0) { c.fillStyle = rose; c.fillRect(0, 0, 128, 40); c.fillStyle = 'rgb(239,227,196)'; c.font = 'bold 18px sans-serif'; c.fillText('SAFETY', 64, 27); c.fillStyle = ink; c.font = 'bold 13px sans-serif'; c.fillText('HANDS STAY', 64, 80); c.fillText('ON THE PACK', 64, 98); c.beginPath(); c.arc(64, 135, 22, 0, 7); c.strokeStyle = teal; c.lineWidth = 5; c.stroke(); }
    else if (kind === 1) { c.fillStyle = teal; c.fillRect(0, 0, 128, 176); c.fillStyle = 'rgb(239,227,196)'; c.font = 'bold 16px sans-serif'; c.fillText('SMILE!', 64, 40); c.font = '11px sans-serif'; c.fillText("YOU'RE ON THE LINE", 64, 60); c.beginPath(); c.arc(64, 112, 34, 0, 7); c.fill(); c.fillStyle = ink; c.beginPath(); c.arc(52, 104, 5, 0, 7); c.arc(76, 104, 5, 0, 7); c.fill(); c.beginPath(); c.arc(64, 116, 18, 0.2, Math.PI - 0.2); c.lineWidth = 4; c.strokeStyle = ink; c.stroke(); }
    else if (kind >= 3) {
      const [who, name, age, seen] = MISSING_KIDS[(kind - 3) % MISSING_KIDS.length];
      c.fillStyle = 'rgb(150,30,36)'; c.fillRect(0, 0, 128, 22); c.fillStyle = 'rgb(239,227,196)'; c.font = 'bold 15px sans-serif'; c.fillText('MISSING', 64, 17);
      c.fillStyle = ink; c.font = 'bold 10px sans-serif'; c.fillText('HAVE YOU SEEN THIS CHILD?', 64, 34);
      c.fillStyle = 'rgb(40,36,32)'; c.fillRect(27, 40, 74, 90);
      drawPortrait(c, 30, 43, 68, 84, who, 0, false);
      c.fillStyle = ink; c.font = 'bold 10px sans-serif'; c.fillText(name, 64, 142);
      c.font = '9px sans-serif'; c.fillText('AGE ' + age + ' - LAST SEEN: ' + seen, 64, 154); c.fillText('HOLLOW PINES HOME', 64, 166);
    }
    else if (kind === 2) { c.fillStyle = 'rgb(239,227,196)'; c.fillRect(0, 0, 128, 176); c.fillStyle = rose; c.font = 'bold 30px serif'; c.fillText('M', 64, 60); c.fillStyle = ink; c.font = 'bold 12px sans-serif'; c.fillText('MERRIWEATHER', 64, 92); c.fillText('TOY WORKS', 64, 108); c.font = '9px sans-serif'; c.fillText('EVERY TOY COMES HOME', 64, 140); }
    // age it: stains, tears and fading
    for (let i = 0; i < 400; i++) { c.fillStyle = 'rgba(60,40,20,' + (Math.random() * 0.08) + ')'; c.fillRect(Math.random() * 128, Math.random() * 176, 3, 3); }
    c.fillStyle = 'rgba(80,60,30,0.25)'; c.fillRect(0, 150 + Math.random() * 20, 128, 30);
    c.clearRect(100 + Math.random() * 20, 0, 30, 20);
    return cv;
  },
  submit(vis) {
    this.submitCables(vis);
    const R = RenderQueue, t = Game.time;
    if (!this.assets && typeof Gear !== 'undefined' && Gear.canvasQuad && Renderer.gl) { this.assets = [...Array(CHERUB_POSTER + 1).keys()].map(k => { const a = Gear.canvasQuad(this.posterCanvas(k), 'poster' + k, 0, false); a.materials[0].rough = 0.9; return a; }); }
    if (this.assets) for (const p of this.posters) {
      if (!vis[p.sector]) continue;
      M4.compose(_dr.m, p.x, p.y, p.z, p.yaw, 0, 0, 0.62, 0.85, 1);
      const q = AssetQueue.push(this.assets[p.kind], _dr.m, false); if (q) { q.tint[0] = 0.75; q.tint[1] = 0.72; q.tint[2] = 0.66; }
    }
    for (const g of this.gels) {
      if (!vis[g.sector]) continue;
      // burnt away by the FIRE CONDUIT: just a black scorch; frozen by the ICE one: a pale crust over it
      if (g.burnt) { const q = R.trs('sphere', MAT.burnt, g.x, 0, g.z, g.ph, 0, 0, g.r * 1.2, 0.012, g.r, false); if (q) { q.tint[0] = 0.25; q.tint[1] = 0.22; q.tint[2] = 0.2; } continue; }
      Dressing.gelPile(R, g.x, g.z, g.r, g.ph, t);
      if (g.frozenT > 0) { const q = R.trs('sphere', MAT.porcelain, g.x, 0.02, g.z, g.ph, 0, 0, g.r * 1.42, 0.09, g.r * 1.12, false); if (q) { q.tint[0] = 0.75; q.tint[1] = 0.9; q.tint[2] = 1.1; q.emis[0] = 0.02; q.emis[1] = 0.05; q.emis[2] = 0.08; } }
    }
    for (const d of this.drips) if (vis[d.sector]) Dressing.gelDrip(R, d, t);
    // the cardboard cutouts: the printed front, the brown back a card's thickness behind it, and an easel strut
    if (!this.cutAssets && typeof Gear !== 'undefined' && Gear.canvasQuad && Renderer.gl) {
      const f = this.cutoutCanvas();
      this.cutAssets = [Gear.canvasQuad(f, 'cherub-cutout', 0, true), Gear.canvasQuad(this.cutoutBack(f), 'cherub-cutout-back', 0, true)];
      for (const a of this.cutAssets) a.materials[0].rough = 0.95;
    }
    if (this.cutAssets) for (const q of this.cutouts) {
      if (!vis[q.sector]) continue;
      const fx = -Math.sin(q.yaw), fz = -Math.cos(q.yaw), W = 1.29, H = 1.72;
      M4.compose(_dr.m, q.x, H / 2 + 0.01, q.z, q.yaw, q.lean, 0, W, H, 1);
      let it = AssetQueue.push(this.cutAssets[0], _dr.m, true); if (it) { it.tint[0] = 0.95; it.tint[1] = 0.92; it.tint[2] = 0.88; }
      M4.compose(_dr.m, q.x - fx * 0.008, H / 2 + 0.01, q.z - fz * 0.008, q.yaw, q.lean, 0, W, H, 1);
      it = AssetQueue.push(this.cutAssets[1], _dr.m, false); if (it) { it.tint[0] = 0.8; it.tint[1] = 0.78; it.tint[2] = 0.75; }
      // the real red button on the sign: lit while it talks, dark once it has broken
      this.buttonPos(q, _dr.c);
      it = R.trs('cyl', MAT.lining, _dr.c[0], _dr.c[1], _dr.c[2], q.yaw, Math.PI / 2, 0, 0.034, 0.012, 0.034, false);
      if (it) { const lit = q.broken ? 0.05 : q.talkT > 0 ? 1.2 + 0.6 * Math.sin(t * 20) : 0.35 + 0.25 * Math.sin(t * 3); it.emis[0] = 1.6 * lit; it.emis[1] = 0.08 * lit; it.emis[2] = 0.06 * lit; }
      // the folding easel strut behind it, and a crease of card where it bends
      V3.set(_dr.a, q.x - fx * 0.05, 1.0, q.z - fz * 0.05); V3.set(_dr.b, q.x - fx * 0.55, 0.02, q.z - fz * 0.55);
      it = R.segBox(MAT.wood, _dr.a, _dr.b, 0.05, false); if (it) { it.tint[0] = 1.1; it.tint[1] = 0.85; it.tint[2] = 0.6; }
    }
  }
};
const _dr = { m: M4.create(), a: V3.create(), b: V3.create(), c: V3.create() };
