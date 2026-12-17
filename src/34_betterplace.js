// =====================================================================================
// A BETTER PLACE (sector 1): the toy village in the cavern.
// You come in off the cable car through a doorway in the west wall of a big red-rock cave. Across a flagstone
// path stands the village wall - a shanty of stacked toy-block houses in faded paint - with a stone arch gate in
// the middle under a cloth banner, A BETTER PLACE, a round lookout tower with a dark canvas roof on its left and
// a tall stacked block tower roped to the cave on its right. Bunting and strings of little bulbs run between
// them; giant soft toy balls lie spilled in heaps in the dark corners.
//   THE GATE      striped double doors, shut by an ELECTRIC SCANNER. The beacon on the lookout tower holds a
//                 green bolt: charge the CONDUIT there and fire it into the scanner.
//   THE STREET    the boardwalk runs straight from the gate to the freight lift in the east wall, past a dry
//                 fountain in the square. The lift's breaker is empty: its fuse is in the lodge's secret room.
//   THE LODGE     the managers' lounge on the north side (wood panels, sofas, a bar) - and behind its back office,
//                 through a vent cover only the PRESSURE hand can burst, the room it was built to hide.
//   THE YARD      behind the south row, through an alley blocked by green-marked crates (PRESSURE shoves them):
//                 a playground, the CONDUIT's FIRE and ICE stores (ElementKit), and the stairs up onto the
//                 rooftops, which lead along to a little toy left on the block tower's balcony.
// Colours: the atmosphere's fog #070a12, ambient sky #2a2a44 and ground #24140f (dusky blue over warm rock).
// =====================================================================================
const BP_S = 1;
// the cave: its box and height; the village wall's west face (x), the gate's span along it (z) and its doors
const BP = { x0: 120.5, z0: -286, x1: 188.5, z1: -198, h: 26, wx: 150, wd: 4, g0: -245, g1: -239.8, gh: 5.0, gx: 152.0 };
const BP_ATMOS = { fogColor: '#070a12', ambientSky: '#2a2a44', ambientGround: '#24140f', ambientIntensity: LIGHTING.ambientIntensity };
const BP_FOG_K = 0.4;
const bpRand = (() => { let s = 4441; const f = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; f.seed = v => { s = v; }; return f; })();
const _bp = { m: M4.create(), a: V3.create(), b: V3.create(), c: V3.create(), x: V3.create(), y: V3.create(), z: V3.create(), p: V3.create() };
// the lodge's notes, and the one in the cottage by the gate
const BP_NOTE0 = NOTES.length;
NOTES.push(
  { title: 'A BETTER PLACE - HOUSE RULES', stamp: 'PINNED', text: 'Welcome home!\n\n1. Lights out at nine.\n2. Smile at the windows. Someone is always glad to see you.\n3. If you hear the lift at night, stay in bed.\n4. Good toys do not go to the lodge on their own.\n\nEverybody here is somebody\'s favourite.\n\n- The Management' },
  { title: 'LODGE - WEEKEND ROTA', stamp: 'MANAGERS ONLY', text: 'Donors arrive Friday on the cable car. Keep the bar stocked and the fountain running (it does not run - just keep them away from it).\n\nEvaluation sessions in the back room as usual. Do NOT walk donors past the back office. The vent rattles when something is awake behind it.\n\nThe lift fuse stays in the back room with the rest of the equipment. Nobody leaves early.' },
  { title: 'SUBJECT REVIEW - BETTER PLACE PROGRAMME', stamp: 'CONFIDENTIAL', text: 'Week 31.\n\nThe village works. Placed among "neighbours", the subjects settle within days: they keep house, they wave, they wait to be chosen. Contentment readings at a record high.\n\nThe ones who stop smiling are brought here for review. If review fails they go down in the lift and do not come back up.\n\nRecommendation: more bunting. They respond to bunting.' }
);

const BetterPlace = {
  gate: null, gateOpen: 0, gateCol: null, scan: null, lift: null, said: {}, rocks: [], windows: [], bannerAsset: null, signAsset: null,

  // ---------------------------------------------------------------- building
  build(L) {
    const S = BP_S, B = L.builders[S], R = bpRand;
    R.seed(4441); this.rocks.length = 0; this.windows.length = 0;
    const g = (x0, y0, z0, x1, y1, z1, m) => L.geom(S, Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1), Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1), m);
    const sol = (x0, y0, z0, x1, y1, z1, m, surf) => L.solid(S, Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1), Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1), m, surf || SURFACE.WOOD);
    const block = (x0, y0, z0, x1, y1, z1) => Physics.addBox(Math.min(x0, x1), y0, Math.min(z0, z1), Math.max(x0, x1), y1, Math.max(z0, z1), LAYER.WORLD_STATIC, SURFACE.WOOD, -1, false, S);
    // a box turned about its own centre (yaw, then pitch about x, then roll about z), and a rod between two points
    const rbox = (cx, cy, cz, sx, sy, sz, yaw, pitch, roll, m) => { M4.compose(_bp.m, cx, cy, cz, yaw || 0, pitch || 0, roll || 0, sx, sy, sz); B.box(-0.5, -0.5, -0.5, 0.5, 0.5, 0.5, m, _bp.m); };
    const rod = (a, b, r, m, seg) => {
      V3.sub(_bp.y, b, a); const len = V3.len(_bp.y); if (len < 1e-4) return; V3.scale(_bp.y, _bp.y, 1 / len);
      V3.set(_bp.x, 0, 1, 0); if (Math.abs(_bp.y[1]) > 0.9) V3.set(_bp.x, 1, 0, 0);
      V3.cross(_bp.z, _bp.x, _bp.y); V3.normalize(_bp.z, _bp.z); V3.cross(_bp.x, _bp.y, _bp.z);
      basisMatrix(_bp.m, a, _bp.x, _bp.y, _bp.z, 1, 1, 1);
      B.cylinder(0, 0, 0, len, r, seg || 6, m, _bp.m, false);
    };
    const TOY = [MAT.toyYellow, MAT.toyBlue, MAT.toyPurple, MAT.toyRed, MAT.toyMint];
    const pick = a => a[Math.floor(R() * a.length) % a.length];

    // ---- the cave shell: rock floor, walls and roof, the doorway in from the cable car in the west wall
    sol(BP.x0 - 0.25, -0.5, BP.z0 - 0.25, BP.x1 + 0.25, 0, BP.z1 + 0.25, MAT.rock, SURFACE.CONCRETE);
    sol(BP.x0 - 0.25, BP.h, BP.z0 - 0.25, BP.x1 + 0.25, BP.h + 0.4, BP.z1 + 0.25, MAT.rock, SURFACE.CONCRETE);
    sol(BP.x0 - 0.25, 0, BP.z0 - 0.25, BP.x1 + 0.25, BP.h, BP.z0, MAT.rock, SURFACE.CONCRETE);
    sol(BP.x0 - 0.25, 0, BP.z1, BP.x1 + 0.25, BP.h, BP.z1 + 0.25, MAT.rock, SURFACE.CONCRETE);
    sol(BP.x1, 0, BP.z0, BP.x1 + 0.25, BP.h, BP.z1, MAT.rock, SURFACE.CONCRETE);
    sol(BP.x0 - 0.25, 0, BP.z0, BP.x0, BP.h, -243.5, MAT.rock, SURFACE.CONCRETE);
    sol(BP.x0 - 0.25, 0, -241.3, BP.x0, BP.h, BP.z1, MAT.rock, SURFACE.CONCRETE);
    sol(BP.x0 - 0.25, 2.7, -243.5, BP.x0, BP.h, -241.3, MAT.rock, SURFACE.CONCRETE);
    // a timber frame round that doorway, like the mouth of a mine
    g(BP.x0, 0, -243.85, BP.x0 + 0.35, 3.05, -243.5, MAT.wood); g(BP.x0, 0, -241.3, BP.x0 + 0.35, 3.05, -240.95, MAT.wood);
    g(BP.x0, 2.7, -243.85, BP.x0 + 0.4, 3.1, -240.95, MAT.wood);

    // ---- the rock: crags up every wall (kept clear of the doorway and of the stores' back wall in the yard), the
    // roof hung with more, a few boulders out on the floor of the approach
    const crag = (x, z, h, w) => this.rocks.push([x, -1.5, z, R() * 6.28, w + R() * 1.5, h / 2, w * 0.9 + R() * 1.4]);
    for (let z = BP.z0 + 2; z < BP.z1 - 1; z += 3.6 + R() * 1.8) if (z < -247.5 || z > -237.2) crag(BP.x0 + 1.4 + R() * 1.2, z, 16 + R() * 14, 2.4);
    for (let x = BP.x0 + 3; x < BP.wx - 1; x += 3.8 + R() * 1.6) { crag(x, BP.z0 + 1.6 + R(), 14 + R() * 14, 2.4); crag(x, BP.z1 - 1.6 - R(), 14 + R() * 14, 2.4); }
    // behind the village (high up, so the roofs stand against rock), and the corners inside it
    for (let x = BP.wx + 6; x < BP.x1; x += 4.5 + R() * 2) { this.rocks.push([x, 9 + R() * 4, BP.z0 + 1.2, R() * 6.28, 2.6 + R(), 8 + R() * 5, 2.2]); this.rocks.push([x, 9 + R() * 4, BP.z1 - 1.2, R() * 6.28, 2.6 + R(), 8 + R() * 5, 2.2]); }
    for (let z = BP.z0 + 3; z < BP.z1 - 2; z += 4.5 + R() * 2) this.rocks.push([BP.x1 - 1.2, 8 + R() * 5, z, R() * 6.28, 2.4 + R(), 9 + R() * 5, 2.2]);
    for (let i = 0; i < 26; i++) this.rocks.push([BP.x0 + 4 + R() * (BP.x1 - BP.x0 - 8), BP.h + 0.6, BP.z0 + 4 + R() * (BP.z1 - BP.z0 - 8), R() * 6.28, 2.2 + R() * 2.4, 2 + R() * 4.5, 2 + R() * 2, Math.PI]);
    for (const [x, z, s] of [[127, -268, 1.6], [131, -217, 1.3], [141, -279, 1.8], [138, -206, 1.4], [124.5, -254, 1.1]]) {
      this.rocks.push([x, -0.6, z, R() * 6.28, s * 1.4, s, s * 1.2]); block(x - s, 0, z - s, x + s, s * 1.3, z + s);
    }
    // the flagstone path from the doorway to the gate
    for (let x = BP.x0 + 0.4; x < BP.wx - 0.6; x += 1.15) for (let z = BP.g0 + 0.05; z < BP.g1 - 0.3; z += 1.3) g(x, 0, z, x + 1.05 - R() * 0.1, 0.03 + R() * 0.02, z + 1.2, MAT.concrete);

    // ---- the giant soft toy balls, spilled in heaps
    const balls = (cx, cz, n, spread) => {
      for (let i = 0; i < n; i++) {
        const r = 0.55 + R() * 0.55, a = R() * 6.28, d = R() * spread, x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d;
        const y = r * 0.92 + (i > n * 0.6 ? r * 1.1 : 0);
        B.sphere(x, y, z, r, 14, 10, pick(TOY));
        if (y < r * 1.5) block(x - r * 0.75, 0, z - r * 0.75, x + r * 0.75, y + r * 0.6, z + r * 0.75);
      }
    };
    balls(131.5, -252.5, 11, 2.7); balls(136.5, -231.5, 10, 2.5);
    balls(126.5, -276, 14, 3.6); balls(127.5, -208, 12, 3.2); balls(144.5, -262, 9, 2.4); balls(145, -222, 9, 2.4); balls(176, -207, 8, 2.6);

    // ---- the village wall: toy-block houses stacked two and three high, either side of the gate
    const W0 = BP.wx, W1 = BP.wx + BP.wd;
    const windowAt = (x, y, z, nx, w, h, lit) => {
      // a frame standing proud of the wall and dark glass set in it (a lit one glows from inside, drawn per frame)
      const f = nx * 0.05;
      g(x + f, y - h / 2 - 0.08, z - w / 2 - 0.08, x + f * 1.6, y + h / 2 + 0.08, z + w / 2 + 0.08, MAT.wood);
      g(x + f * 1.6, y - h / 2, z - w / 2, x + f * 2.2, y + h / 2, z + w / 2, MAT.screen);
      g(x + f * 1.6, y - 0.03, z - w / 2, x + f * 2.6, y + 0.03, z + w / 2, MAT.wood);
      g(x + f * 1.6, y - h / 2, z - 0.03, x + f * 2.6, y + h / 2, z + 0.03, MAT.wood);
      if (lit) this.windows.push([x + f * 2.25, y, z, nx, w, h]);
    };
    const houseRow = (za, zb) => {
      let z = za;
      while (z < zb - 0.5) {
        const w = Math.min(zb - z, 3.8 + R() * 2.4), zc = z + w / 2;
        let y = 0, x0 = W0, x1 = W1, h = 3.0 + R() * 0.7, ww = w;
        const tiers = R() < 0.45 ? 3 : 2;
        for (let t = 0; t < tiers; t++) {
          const m = pick(TOY), lo = zc - ww / 2, hi = zc + ww / 2;
          if (t === 0) sol(x0, y, lo, x1, y + h, hi, m); else g(x0, y, lo, x1, y + h, hi, m);
          // a dark trim board between storeys, windows front and back, a plank or two nailed over a gap
          g(x0 - 0.04, y + h - 0.14, lo - 0.02, x1 + 0.04, y + h, hi + 0.02, MAT.wood);
          const nw = ww > 4.4 ? 2 : 1;
          for (let k = 0; k < nw; k++) {
            const wz = nw === 1 ? zc + (R() - 0.5) * 0.8 : zc + (k ? 1 : -1) * ww * 0.22;
            windowAt(x0, y + h * 0.56, wz, -1, 0.8, 1.0, R() < 0.35);
            windowAt(x1, y + h * 0.56, wz + 0.3, 1, 0.8, 1.0, R() < 0.3);
          }
          if (R() < 0.3) rbox(x0 - 0.05, y + h * 0.3, zc + (R() - 0.5) * ww * 0.5, 0.05, 0.22, ww * 0.5, 0, 0, 0.25 * (R() - 0.5), MAT.wood);
          y += h; h = 2.4 + R() * 0.6;
          const sh = (R() - 0.5) * 0.7; x0 = W0 + sh; x1 = W1 + sh * 0.5; ww = Math.max(2.6, ww * (0.75 + R() * 0.3));
        }
        // the roof: a plank slab with an overhang, sometimes a little chimney pipe
        g(W0 - 0.35, y, zc - ww / 2 - 0.3, W1 + 0.3, y + 0.16, zc + ww / 2 + 0.3, MAT.wood);
        if (R() < 0.4) L.pipeY(S, W0 + 1.2, zc + (R() - 0.5) * ww * 0.4, y, y + 1.2, 0.14, MAT.rustIron);
        z += w;
      }
    };
    houseRow(BP.z0, -253.4);
    houseRow(-232.6, BP.z1);

    // ---- the round lookout tower, left of the gate: mint and yellow drum, a dark plank lookout, a canvas roof
    const TX = 151.9, TZ = -250.3, TH = 9.4;
    B.cylinder(TX, TZ, 0, 4.6, 3.0, 24, MAT.toyMint); B.cylinder(TX, TZ, 4.6, TH, 2.9, 24, MAT.toyYellow);
    for (const y of [0, 4.5, TH - 0.15]) B.cylinder(TX, TZ, y, y + 0.16, 3.07, 24, MAT.wood);
    block(TX - 2.85, 0, TZ - 2.85, TX + 2.85, TH, TZ + 2.85);
    // the lookout: a plank deck wider than the drum, a dark cabin on it ringed by posts and a rail, a lantern
    // inside (it lights the posts and the underside of the roof), its window glowing toward the approach
    B.cylinder(TX, TZ, TH, TH + 0.3, 3.9, 24, MAT.wood);
    B.cylinder(TX, TZ, TH + 0.3, TH + 2.4, 3.15, 20, MAT.canvas);
    for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; g(TX + Math.cos(a) * 3.75 - 0.07, TH + 0.3, TZ + Math.sin(a) * 3.75 - 0.07, TX + Math.cos(a) * 3.75 + 0.07, TH + 2.5, TZ + Math.sin(a) * 3.75 + 0.07, MAT.wood); }
    B.torus(TX, TH + 1.3, TZ, 3.75, 0.05, 32, 6, MAT.wood);
    windowAt(TX - 3.15, TH + 1.35, TZ, -1, 0.9, 0.9, true);
    L.light(S, TX - 3.6, TH + 1.4, TZ, [1.0, 0.72, 0.4], 2.4, 7.5, 0, 'bulb', 0.45);
    // the roof: a tall dark cone, a cloth valance hung round its eave with the hem cut in cream and red scallops
    // (discs on edge, half hanging below the band), a flag on a pole at its tip
    B.cone(TX, TZ, TH + 2.4, TH + 7.6, 4.6, 16, MAT.wood);
    B.cylinder(TX, TZ, TH + 1.95, TH + 2.42, 4.52, 40, MAT.clothCream, null, false);
    for (let i = 0; i < 26; i++) {
      const a = (i + 0.5) / 26 * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a);
      M4.compose(_bp.m, TX + c * 4.55, TH + 1.98, TZ + sn * 4.55, Math.atan2(c, sn), Math.PI / 2, 0, 1, 1, 1);
      B.cylinder(0, 0, -0.025, 0.025, 0.29, 12, i % 2 ? MAT.toyRed : MAT.clothCream, _bp.m);
    }
    B.cylinder(TX, TZ, TH + 7.3, TH + 9.6, 0.05, 6, MAT.steel);
    rbox(TX, TH + 9.2, TZ + 0.5, 0.03, 0.6, 0.95, 0, 0, 0, MAT.toyRed);
    L.light(S, TX - 5, TH + 9, TZ + 1, [0.5, 0.58, 1.0], 1.6, 10, 0, 'none', 0.2);
    for (const [wy, wz] of [[2.4, -1.2], [2.4, 1.2], [6.6, 0]]) windowAt(TX - Math.sqrt(2.9 * 2.9 - wz * wz) + 0.03, wy, TZ + wz, -1, 0.7, 1.0, wy > 5);
    // ---- the tall block tower, right of the gate: blocks stacked a little askew, a red pointed cap
    const KX = 152.3, KZ = -235.3, KS = 4.6;
    let ky = 0;
    for (const [m, hh, s, yaw] of [[MAT.toyBlue, 3.4, 1, 0], [MAT.toyYellow, 3.4, 0.97, 0.05], [MAT.toyPurple, 3.3, 0.95, -0.04], [MAT.toyYellow, 3.3, 0.92, 0.06], [MAT.toyMint, 2.4, 0.8, 0]]) {
      rbox(KX, ky + hh / 2, KZ, KS * s, hh, KS * s, yaw, 0, 0, m);
      rbox(KX, ky + hh - 0.07, KZ, KS * s + 0.1, 0.14, KS * s + 0.1, yaw, 0, 0, MAT.wood);
      windowAt(KX - KS * s / 2, ky + hh * 0.55, KZ, -1, 0.8, 1.1, ky > 4 && ky < 11);
      ky += hh;
    }
    block(KX - KS / 2, 0, KZ - KS / 2, KX + KS / 2, ky, KZ + KS / 2);
    { M4.compose(_bp.m, KX, ky, KZ, Math.PI / 4, 0, 0, 1, 1, 1); B.cone(0, 0, 0, 4.2, 2.6, 4, MAT.toyRed, _bp.m); }
    this.towerTop = [KX, ky + 4.2, KZ];
    // ropes from its top down to stakes and up to the cave, like stays on a mast (all on its own side of the path)
    const top = V3.create(KX, ky - 0.4, KZ);
    for (const p of [[141, 0.2, -224], [141.5, 0.2, -230], [163, 21, BP.z1 + 0.5], [150, 21, BP.z1 + 0.5]]) { rod(top, V3.create(p[0], p[1], p[2]), 0.035, MAT.cable, 5); if (p[1] < 1) g(p[0] - 0.12, 0, p[2] - 0.12, p[0] + 0.12, 0.5, p[2] + 0.12, MAT.wood); }
    // its little balcony on the village side (the rooftops lead to it), with the toy someone left there
    g(KX + KS / 2, 3.25, KZ - 1.5, KX + KS / 2 + 1.4, 3.4, KZ + 1.5, MAT.wood); block(KX + KS / 2, 3.25, KZ - 1.5, KX + KS / 2 + 1.4, 3.4, KZ + 1.5);
    L.rail(S, KX + KS / 2 + 1.35, KZ - 1.5, KX + KS / 2 + 1.4, KZ + 1.5, 3.4, 'wood');
    PICKUP_SPOTS.push({ kind: 'collect', c: 11, label: 'TIN SAILOR', sector: S, pos: [KX + KS / 2 + 0.45, 3.75, KZ + 0.9], lockIf: null });

    // ---- the gate: stone piers, an arch of dressed stones, a plank lunette over the doors, the doors themselves
    const GM = (BP.g0 + BP.g1) / 2, GR = (BP.g1 - BP.g0) / 2;
    sol(W0 - 0.5, 0, BP.g0 - 1.5, W1 + 0.5, BP.gh, BP.g0, MAT.concrete, SURFACE.CONCRETE);
    sol(W0 - 0.5, 0, BP.g1, W1 + 0.5, BP.gh, BP.g1 + 1.5, MAT.concrete, SURFACE.CONCRETE);
    // (the house rows end 0.8 m short of the piers either side: the gap is filled to the eaves)
    sol(W0, 0, -253.4, W1, 3.4, BP.g0 - 1.5, MAT.toyBlue); sol(W0, 0, BP.g1 + 1.5, W1, 3.4, -232.6, MAT.toyPurple);
    const N = 13, ri = GR, ro = GR + 1.45;
    for (let i = 0; i < N; i++) {
      const a = (i + 0.5) / N * Math.PI, rm = (ri + ro) / 2, len = rm * Math.PI / N * 1.06;
      rbox((W0 + W1) / 2, BP.gh + Math.sin(a) * rm, GM + Math.cos(a) * rm, BP.wd + 1.0, ro - ri, len, 0, Math.PI / 2 - a, 0, MAT.concrete);
    }
    block(W0 - 0.5, BP.gh, BP.g0 - 1.5, W1 + 0.5, BP.gh + ro, BP.g1 + 1.5);
    for (let y = BP.gh; y < BP.gh + ri - 0.05; y += 0.42) { const hw = Math.sqrt(Math.max(0, ri * ri - (y + 0.21 - BP.gh) * (y + 0.21 - BP.gh))); g(BP.gx - 0.12, y, GM - hw, BP.gx + 0.12, y + 0.38, GM + hw, MAT.wood); }
    this.gateCol = Physics.addBox(BP.gx - 0.2, 0, BP.g0, BP.gx + 0.2, BP.gh, BP.g1, LAYER.WORLD_STATIC, SURFACE.WOOD, -1, true, S);
    // the banner on two poles over the arch, stars along its top edge, and a lamp hung on each pier
    for (const z of [BP.g0 - 0.9, BP.g1 + 0.9]) g(W0 - 0.15, BP.gh + 2, z - 0.1, W0 + 0.05, 11.2, z + 0.1, MAT.wood);
    this.banner = { x: W0 - 0.2, y: 10.0, z: GM, w: 7.2, h: 1.8 };
    const star = (x, y, z, s) => { for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; rbox(x, y + Math.cos(a) * s * 0.32, z + Math.sin(a) * s * 0.32, 0.08, s * 0.64, s * 0.24, 0, a, 0, MAT.toyYellow); } };
    star(W0 - 0.25, 11.55, GM, 1.0); star(W0 - 0.25, 11.3, GM - 3.0, 0.7); star(W0 - 0.25, 11.3, GM + 3.0, 0.7);
    for (const z of [BP.g0 - 0.75, BP.g1 + 0.75]) {
      g(W0 - 0.95, 3.6, z - 0.06, W0 - 0.5, 3.72, z + 0.06, MAT.steel);
      L.light(S, W0 - 0.95, 3.25, z, [1.0, 0.7, 0.38], 2.6, 9, 1, 'bulb', 0.35);
    }
    // the ELECTRIC SCANNER on the right pier and the green-bolt beacon on the lookout tower
    this.scan = L.receptacle(S, W0 - 0.52, 1.55, BP.g1 + 0.75, -1, 0, true, [], 'ABP_GATE', 'VILLAGE GATE');
    this.scan.charge = true; this.scan.scanCol = 'blue';
    L.elementSource(S, TX - 3.02, 1.7, TZ - 0.6, -1, 0, 'SHOCK');

    // ---- strings of bulbs and bunting, sagging between the towers, the gate and the lamp posts
    const strand = (a, b, sag, bulbs, flags) => {
      const n = Math.max(6, Math.round(V3.dist(a, b) / 0.7)), P = [];
      for (let i = 0; i <= n; i++) { const t = i / n; P.push(V3.create(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t)); }
      for (let i = 0; i < n; i++) rod(P[i], P[i + 1], 0.012, MAT.cable, 4);
      for (let i = 1; i < n; i++) {
        if (bulbs && i % 2 === 0) B.sphere(P[i][0], P[i][1] - 0.07, P[i][2], 0.055, 6, 4, MAT.lens);
        if (flags && i % 2 === 1) {
          V3.sub(_bp.x, P[i + 1], P[i - 1]); V3.normalize(_bp.x, _bp.x); V3.set(_bp.y, 0, 1, 0); V3.cross(_bp.z, _bp.x, _bp.y); V3.normalize(_bp.z, _bp.z);
          V3.set(_bp.p, P[i][0], P[i][1] - 0.2, P[i][2]); basisMatrix(_bp.m, _bp.p, _bp.x, _bp.y, _bp.z, 0.3, 0.36, 0.012);
          B.box(-0.5, -0.5, -0.5, 0.5, 0.5, 0.5, TOY[i % TOY.length], _bp.m);
        }
      }
    };
    const post = (x, z, h) => { g(x - 0.08, 0, z - 0.08, x + 0.08, h, z + 0.08, MAT.wood); g(x - 0.35, h - 0.12, z - 0.05, x + 0.35, h, z + 0.05, MAT.wood); };
    post(134, -247.2, 4.2); post(134, -237.6, 4.2); post(127, -247.2, 4.2); post(127, -237.6, 4.2);
    L.light(S, 134, 3.7, -247.2, [1.0, 0.74, 0.42], 1.8, 8, 0, 'bulb', 0.3); L.light(S, 127, 3.7, -237.6, [1.0, 0.74, 0.42], 1.8, 8, 0, 'bulb', 0.3);
    strand(V3.create(150.6, 11.6, -253.4), V3.create(150.6, 12.6, -237.4), 1.9, true, false);
    strand(V3.create(148.4, 10.4, -249.8), V3.create(134, 4.1, -247.2), 1.6, true, true);
    strand(V3.create(150.0, 11.0, -236.0), V3.create(134, 4.1, -237.6), 1.4, true, true);
    strand(V3.create(134, 4.1, -247.2), V3.create(127, 4.1, -247.2), 0.5, true, true);
    strand(V3.create(134, 4.1, -237.6), V3.create(127, 4.1, -237.6), 0.5, true, true);
    strand(V3.create(150.5, 13.5, -237.2), V3.create(124, 15, -212), 3.2, true, false);
    strand(V3.create(150.5, 11.4, -253.6), V3.create(125, 14, -274), 3.2, true, false);
    strand(V3.create(150.8, 7.5, -270), V3.create(150.8, 7.2, -258), 0.8, false, true);
    strand(V3.create(150.8, 7.3, -228), V3.create(150.8, 7.8, -212), 0.8, false, true);

    // ---- the cave's light: cold fills washing the rock high up, warm uplights on the crags of the approach,
    // the glow of the strings over the gate
    for (const [x, y, z] of [[124, 15, -262], [124, 15, -222], [137, 18, BP.z0 + 3], [137, 18, BP.z1 - 3], [170, 19, BP.z0 + 3], [170, 19, BP.z1 - 3], [BP.x1 - 3, 18, -242]])
      L.light(S, x, y, z, [0.42, 0.5, 0.95], 2.4, 22, 0, 'none', 0.15);
    for (const [x, z] of [[123, -270], [123, -214], [132, BP.z0 + 2.5], [132, BP.z1 - 2.5]]) L.light(S, x, 1.2, z, [1.0, 0.45, 0.3], 2.4, 16, 0, 'none', 0.2);
    L.light(S, 147, 9.5, -245.5, [1.0, 0.78, 0.45], 2.0, 12, 0, 'none', 0.4);
    L.light(S, 147, 10.5, -239.5, [1.0, 0.78, 0.45], 2.0, 12, 0, 'none', 0.4);

    // ================================================================ inside the wall
    // the boardwalk from the gate to the lift
    for (let x = W1 + 0.2; x < BP.x1 - 2.7; x += 0.32) if (x < 167.6 || x > 173.4) g(x, 0, BP.g0 + 0.2, x + 0.28, 0.06, BP.g1 - 0.2, MAT.wood);
    // ---- the square and its dry fountain
    const FX = 170.5, FZ = GM;
    B.cylinder(FX, FZ, 0, 0.62, 2.7, 28, MAT.concrete); B.cylinder(FX, FZ, 0.55, 0.6, 2.35, 28, MAT.rock);
    B.torus(FX, 0.64, FZ, 2.62, 0.12, 28, 6, MAT.concrete);
    B.cylinder(FX, FZ, 0.6, 2.4, 0.35, 12, MAT.concrete); B.cylinder(FX, FZ, 2.4, 2.6, 0.8, 16, MAT.concrete);
    for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; rbox(FX, 3.6 + Math.cos(a) * 0.48, FZ + Math.sin(a) * 0.48, 0.24, 0.96, 0.36, 0, a, 0, MAT.toyYellow); }
    block(FX - 2.55, 0, FZ - 2.55, FX + 2.55, 0.7, FZ + 2.55); block(FX - 0.6, 0, FZ - 0.6, FX + 0.6, 4.2, FZ + 0.6);
    for (const [x, z] of [[164.5, -248.2], [164.5, -236.6], [176.5, -248.2], [176.5, -236.6]]) {
      g(x - 0.07, 0, z - 0.07, x + 0.07, 3.6, z + 0.07, MAT.steel); g(x - 0.18, 3.55, z - 0.18, x + 0.18, 3.9, z + 0.18, MAT.steel);
      L.light(S, x, 3.5, z, [1.0, 0.76, 0.46], 2.0, 10, x > 170 && z > -240 ? 1 : 0, 'bulb', 0.3);
    }
    // strings of bulbs criss-crossing the street from the wall to the lift, and two warm washes along it
    strand(V3.create(W1 + 0.1, 5.2, -247.0), V3.create(164.5, 3.8, -236.6), 0.7, true, true);
    strand(V3.create(W1 + 0.1, 5.2, -237.8), V3.create(164.5, 3.8, -248.2), 0.7, true, true);
    strand(V3.create(164.5, 3.8, -248.2), V3.create(176.5, 3.8, -248.2), 0.6, true, true);
    strand(V3.create(164.5, 3.8, -236.6), V3.create(176.5, 3.8, -236.6), 0.6, true, true);
    strand(V3.create(176.5, 3.8, -248.2), V3.create(BP.x1 - 0.2, 4.6, -238.5), 0.8, true, false);
    strand(V3.create(176.5, 3.8, -236.6), V3.create(BP.x1 - 0.2, 4.6, -246.5), 0.8, true, false);
    L.light(S, 159, 4.4, -242.4, [1.0, 0.76, 0.48], 2.0, 11, 0, 'none', 0.35);
    L.light(S, 182, 4.4, -242.4, [1.0, 0.76, 0.48], 2.0, 11, 0, 'none', 0.35);
    // ---- the north row: a cottage you can go into, a shut house, then the lodge
    const cottage = (x0, z0, x1, z1, h, m, dz) => {
      // four walls (a door gap in the south one), a plank floor, a flat roof, a window each side
      sol(x0, 0, z0, x1, h, z0 + 0.2, m); sol(x0, 0, z0, x0 + 0.2, h, z1, m); sol(x1 - 0.2, 0, z0, x1, h, z1, m);
      sol(x0, 0, z1 - 0.2, dz - 0.6, h, z1, m); sol(dz + 0.6, 0, z1 - 0.2, x1, h, z1, m); sol(dz - 0.6, 2.2, z1 - 0.2, dz + 0.6, h, z1, m);
      sol(x0 - 0.3, h, z0 - 0.3, x1 + 0.3, h + 0.2, z1 + 0.3, MAT.wood);
      g(x0 + 0.2, 0, z0 + 0.2, x1 - 0.2, 0.04, z1 - 0.2, MAT.wood);
      windowAt(x1, h * 0.55, (z0 + z1) / 2, 1, 0.8, 1.0, true);
      g(dz - 0.7, 0, z1, dz + 0.7, 2.3, z1 + 0.08, MAT.wood);
    };
    cottage(155.2, -259.2, 161.4, -253.2, 3.2, MAT.toyRed, 158.3);
    // inside: a bed, a little table with the house rules on it, a rug, a lamp
    g(155.5, 0, -258.9, 157.5, 0.55, -256.6, MAT.wood); g(155.6, 0.55, -258.8, 157.4, 0.7, -256.7, MAT.clothCream); g(155.6, 0.7, -258.8, 156.2, 0.85, -257.4, MAT.clothCream);
    g(159.4, 0, -258.6, 160.8, 0.75, -257.6, MAT.wood); g(157.4, 0.04, -256.2, 159.6, 0.06, -254.4, MAT.clothWine);
    PICKUP_SPOTS.push({ kind: 'note', note: BP_NOTE0, sector: S, pos: [160.1, 0.85, -258.1] });
    L.light(S, 158.3, 2.7, -256.2, [1.0, 0.72, 0.44], 1.2, 5.5, 0, 'bulb', 0.3);
    sol(162.2, 0, -259.4, 168.6, 3.4, -253.2, MAT.toyMint); g(162.2, 3.4, -259.0, 167.6, 6.0, -254.0, MAT.toyYellow);
    g(161.9, 6.0, -259.3, 167.9, 6.15, -253.7, MAT.wood); g(161.9, 3.25, -259.7, 168.9, 3.4, -252.9, MAT.wood);
    for (const [x, y] of [[163.6, 1.9], [167.2, 1.9], [164.4, 4.6], [166.6, 4.6]]) { g(x - 0.48, y - 0.58, -253.25, x + 0.48, y + 0.58, -253.15, MAT.wood); g(x - 0.4, y - 0.5, -253.15, x + 0.4, y + 0.5, -253.05, MAT.screen); if (y < 3) this.windows.push([x, y, -253.04, 0, 0.8, 1.0, 1]); }

    // ---- the lodge: panelled walls, a carpet, sofas round a low table, a bar, and its back office
    const LX0 = 170.2, LX1 = 186.2, LZ0 = -272.2, LZ1 = -253.2, LH = 4.2, LD = 178.2, VX0 = 181.0, VX1 = 182.6, VH = 1.5;
    sol(LX0, 0, LZ0, VX0, LH, LZ0 + 0.25, MAT.paint); sol(VX1, 0, LZ0, LX1, LH, LZ0 + 0.25, MAT.paint); sol(VX0, VH, LZ0, VX1, LH, LZ0 + 0.25, MAT.paint); sol(LX0, 0, LZ0, LX0 + 0.25, LH, LZ1, MAT.paint); sol(LX1 - 0.25, 0, LZ0, LX1, LH, LZ1, MAT.paint);
    sol(LX0, 0, LZ1 - 0.25, LD - 1.0, LH, LZ1, MAT.paint); sol(LD + 1.0, 0, LZ1 - 0.25, LX1, LH, LZ1, MAT.paint); sol(LD - 1.0, 2.5, LZ1 - 0.25, LD + 1.0, LH, LZ1, MAT.paint);
    sol(LX0 - 0.4, LH, LZ0 - 0.4, LX1 + 0.4, LH + 0.3, LZ1 + 0.6, MAT.wood);
    // (its front: a porch roof on posts, planters, a sign board over the door, warm windows)
    g(LD - 2.4, 2.9, LZ1, LD + 2.4, 3.05, LZ1 + 1.6, MAT.wood);
    for (const x of [LD - 2.2, LD + 2.2]) g(x - 0.08, 0, LZ1 + 1.4, x + 0.08, 2.9, LZ1 + 1.56, MAT.wood);
    this.lodgeSign = { x: LD, y: 3.55, z: LZ1 + 0.08, w: 3.6, h: 0.7 };
    g(LD - 1.95, 3.12, LZ1, LD + 1.95, 3.98, LZ1 + 0.06, MAT.wood);
    for (const x of [172.6, 175.0, 181.4, 183.8]) { g(x - 0.7, 1.0, LZ1 - 0.02, x + 0.7, 2.6, LZ1 + 0.08, MAT.wood); g(x - 0.6, 1.1, LZ1 + 0.08, x + 0.6, 2.5, LZ1 + 0.12, MAT.screen); this.windows.push([x, 1.8, LZ1 + 0.13, 0, 1.2, 1.4, 1]); }
    // inside: walnut panelling to dado height with a cream wall above, a wine carpet, a mid-century sofa set
    for (const [a, b, c, d] of [[LX0 + 0.25, LZ0 + 0.25, VX0, LZ0 + 0.3], [VX1, LZ0 + 0.25, LX1 - 0.25, LZ0 + 0.3], [LX0 + 0.25, LZ0 + 0.25, LX0 + 0.3, LZ1 - 0.25], [LX1 - 0.3, LZ0 + 0.25, LX1 - 0.25, LZ1 - 0.25]]) g(a, 0, b, c, 1.3, d, MAT.wood);
    g(LX0 + 0.25, 0, LZ0 + 0.25, LX1 - 0.25, 0.03, LZ1 - 0.25, MAT.clothWine);
    // a mid-century sofa: a frame on four short brass legs, loose seat cushions with gaps between them, a row of
    // back cushions against a firm back, and an arm at each end. Built in its own frame: u along it, v out from
    // its back (back 'n' means its back is on its north side)
    const sofa = (x0, z0, x1, z1, back) => {
      block(x0, 0, z0, x1, 0.5, z1);
      const ax = back === 'n' || back === 's', len = ax ? x1 - x0 : z1 - z0, dep = ax ? z1 - z0 : x1 - x0;
      const put = (u0, u1, v0, v1, y0, y1, m) => {
        if (back === 'n') g(x0 + u0, y0, z0 + v0, x0 + u1, y1, z0 + v1, m);
        else if (back === 's') g(x0 + u0, y0, z1 - v0, x0 + u1, y1, z1 - v1, m);
        else if (back === 'w') g(x0 + v0, y0, z0 + u0, x0 + v1, y1, z0 + u1, m);
        else g(x1 - v0, y0, z0 + u0, x1 - v1, y1, z0 + u1, m);
      };
      for (const u of [0.12, len - 0.12]) for (const v of [0.12, dep - 0.12]) put(u - 0.03, u + 0.03, v - 0.03, v + 0.03, 0, 0.14, MAT.copper);
      put(0, len, 0, dep, 0.14, 0.3, MAT.clothTeal);
      put(0, 0.18, 0, dep, 0.3, 0.62, MAT.clothTeal); put(len - 0.18, len, 0, dep, 0.3, 0.62, MAT.clothTeal);
      put(0, len, 0, 0.16, 0.3, 0.92, MAT.clothTeal);
      const n = Math.max(1, Math.round((len - 0.36) / 0.85)), cw = (len - 0.36) / n;
      for (let k = 0; k < n; k++) {
        const u0 = 0.18 + k * cw + 0.015, u1 = 0.18 + (k + 1) * cw - 0.015;
        put(u0, u1, 0.16, dep - 0.02, 0.3, 0.44, MAT.clothTeal);
        put(u0 + 0.02, u1 - 0.02, 0.16, 0.3, 0.44, 0.86, MAT.clothTeal);
      }
    };
    sofa(172.0, -264.4, 176.0, -263.4, 'n'); sofa(172.0, -259.4, 176.0, -258.4, 's'); sofa(171.0, -263.0, 172.0, -259.8, 'w');
    // a cream rug with a red border under the low table; the table on four legs, an ashtray and two glasses on it
    g(172.3, 0.03, -263.2, 175.9, 0.04, -259.6, MAT.clothCream); g(172.45, 0.04, -263.05, 175.75, 0.045, -259.75, MAT.toyRed); g(172.6, 0.045, -262.9, 175.6, 0.05, -259.9, MAT.clothCream);
    block(173.0, 0, -262.4, 175.2, 0.42, -260.4); g(173.0, 0.36, -262.4, 175.2, 0.42, -260.4, MAT.wood);
    for (const [x, z] of [[173.12, -262.28], [175.08, -262.28], [173.12, -260.52], [175.08, -260.52]]) g(x - 0.04, 0, z - 0.04, x + 0.04, 0.36, z + 0.04, MAT.wood);
    g(173.6, 0.42, -261.6, 174.0, 0.47, -261.2, MAT.porcelain);
    for (const [x, z] of [[174.5, -261.0], [174.75, -261.25]]) B.cylinder(x, z, 0.42, 0.53, 0.04, 10, MAT.screen);
    // the bar along the east wall, three stools, bottles on a shelf behind it
    sol(182.8, 0, -265.6, 183.6, 1.1, -256.6, MAT.wood); g(182.7, 1.1, -265.7, 183.8, 1.16, -256.5, MAT.porcelain);
    for (let z = -265.2; z < -256.8; z += 0.6) g(182.76, 0.15, z, 182.8, 0.95, z + 0.5, MAT.wood);
    rod(V3.create(182.55, 0.2, -265.4), V3.create(182.55, 0.2, -256.8), 0.025, MAT.copper, 8);
    for (const z of [-265.0, -261.1, -257.2]) g(182.55, 0, z - 0.02, 182.8, 0.2, z + 0.02, MAT.copper);
    for (const z of [-263.8, -261.4, -259.0]) { L.pipeY(S, 181.9, z, 0, 0.72, 0.04, MAT.steel); B.cylinder(181.9, z, 0.72, 0.8, 0.22, 12, MAT.clothWine); }
    g(185.9, 1.3, -265.3, 185.95, 2.55, -256.9, MAT.steel);
    for (const y of [1.4, 2.0]) g(185.45, y, -265.2, 185.95, y + 0.05, -257.0, MAT.wood);
    for (let z = -265, i = 0; z < -257.2; z += 0.42, i++) {
      const h = 0.2 + R() * 0.1, rose = R() < 0.35;
      for (const y of [1.45, 2.05]) {
        if (y > 2 && i % 3 === 1) continue;
        const bz = z + (y > 2 ? 0.2 : 0), m = rose ? MAT.gel : MAT.screen;
        B.cylinder(185.68, bz, y, y + h, 0.055, 10, m); B.cone(185.68, bz, y + h, y + h + 0.06, 0.055, 10, m); B.cylinder(185.68, bz, y + h + 0.04, y + h + 0.13, 0.018, 6, m);
        g(185.62, y + h * 0.3, bz - 0.04, 185.625, y + h * 0.7, bz + 0.04, MAT.clothCream);
      }
    }
    L.light(S, 185.2, 1.35, -261.1, [1.0, 0.72, 0.42], 0.9, 3.2, 0, 'none', 0.2);
    // a TV on a low cabinet, the managers' desk with the rota on it, plants, two framed paintings
    sol(170.5, 0, -270.6, 171.2, 0.7, -267.6, MAT.wood); L.screen(S, 170.95, 1.2, -269.1, Math.PI / 2, 0.9);
    L.desk(S, 176.4, -270.6, false);
    PICKUP_SPOTS.push({ kind: 'note', note: BP_NOTE0 + 1, sector: S, pos: [176.95, 1.0, -270.35] });
    for (const [x, z] of [[170.9, -254.2], [179.9, -254.1], [176.2, -266.6]]) { B.cylinder(x, z, 0, 0.5, 0.28, 10, MAT.porcelain); B.sphere(x, 0.95, z, 0.45, 10, 8, MAT.clothGreen, 1, 1.1, 1); }
    this.paintings = [];
    for (const [x, z, k] of [[173.4, LZ0 + 0.31, 0], [177.6, LZ0 + 0.31, 1]]) { g(x - 0.8, 1.7, z, x + 0.8, 2.8, z + 0.05, MAT.wood); this.paintings.push({ x, y: 2.25, z: z + 0.06, w: 1.4, h: 0.9, k }); }
    for (const [x, z, k] of [[174, -261.5, 2.2], [182, -261.0, 1.8]]) {
      L.light(S, x, 3.45, z, [1.0, 0.8, 0.55], k, 9, 0, 'none', 0.35);
      rod(V3.create(x, 3.68, z), V3.create(x, LH, z), 0.012, MAT.cable, 4);
      B.cone(x, z, 3.38, 3.72, 0.38, 18, MAT.copper); B.sphere(x, 3.42, z, 0.07, 8, 6, MAT.lens);
    }
    // the back office (a partition across the north-east corner, a door gap in it): a filing cabinet, and the
    // vent cover at the foot of its north wall
    sol(179.6, 0, LZ0 + 0.25, 179.8, LH, -267.2, MAT.paint); sol(179.6, 0, -267.4, 182.0, LH, -267.2, MAT.paint); sol(183.4, 0, -267.4, LX1 - 0.25, LH, -267.2, MAT.paint); sol(182.0, 2.3, -267.4, 183.4, LH, -267.2, MAT.paint);
    sol(184.9, 0, -271.8, 185.9, 1.4, -270.9, MAT.steel, SURFACE.METAL);
    L.light(S, 182.8, 3.5, -269.8, [0.86, 0.9, 1.0], 1.1, 5, 1, 'bulb', 0.3);
    // ---- the vent into the secret room: a crawl hole through the lodge's back wall and the room's front wall
    this.vent = L.breakable(S, VX0, 0, LZ0 + 0.26, VX1, VH, LZ0 + 0.42, 'vent');
    L.namedPanels.abpVent = this.vent;

    // ---- the secret room behind the lodge: white tile, a restraint chair under a cold lamp, a gurney, a tank of
    // gel, steel cabinets, the review notes - and the lift's fuse on an instrument tray
    const QX0 = 171.4, QX1 = 186.2, QZ0 = -284.6, QZ1 = -274.4, QH = 3.4;
    sol(QX0, 0, QZ0, QX1, QH, QZ0 + 0.2, MAT.porcelain); sol(QX0, 0, QZ0, QX0 + 0.2, QH, QZ1, MAT.porcelain); sol(QX1 - 0.2, 0, QZ0, QX1, QH, QZ1, MAT.porcelain);
    sol(QX0, 0, QZ1 - 0.2, VX0, QH, QZ1, MAT.porcelain); sol(VX1, 0, QZ1 - 0.2, QX1, QH, QZ1, MAT.porcelain); sol(VX0, VH, QZ1 - 0.2, VX1, QH, QZ1, MAT.porcelain);
    sol(QX0 - 0.3, QH, QZ0 - 0.3, QX1 + 0.3, QH + 0.3, QZ1 + 0.3, MAT.concrete, SURFACE.CONCRETE);
    g(QX0 + 0.2, 0, QZ0 + 0.2, QX1 - 0.2, 0.03, QZ1 - 0.2, MAT.porcelain);
    // the crawl between the two walls (sides and a low roof)
    sol(VX0 - 0.15, 0, QZ1, VX0, VH + 0.15, LZ0, MAT.steel, SURFACE.METAL); sol(VX1, 0, QZ1, VX1 + 0.15, VH + 0.15, LZ0, MAT.steel, SURFACE.METAL);
    sol(VX0 - 0.15, VH, QZ1, VX1 + 0.15, VH + 0.15, LZ0, MAT.steel, SURFACE.METAL);
    L.ducts.push({ sector: S, x0: VX0, z0: QZ1, x1: VX1, z1: LZ0 + 0.4, y0: 0 });
    // the restraint chair: a steel frame, a padded seat and back, straps, the lamp right over it
    const CX = 175.6, CZ = -279.6;
    block(CX - 0.45, 0, CZ - 0.45, CX + 0.45, 0.62, CZ + 0.45);
    g(CX - 0.32, 0, CZ - 0.32, CX + 0.32, 0.05, CZ + 0.32, MAT.steel); g(CX - 0.06, 0.05, CZ - 0.06, CX + 0.06, 0.48, CZ + 0.06, MAT.steel);
    g(CX - 0.4, 0.48, CZ - 0.4, CX + 0.4, 0.52, CZ + 0.4, MAT.steel); g(CX - 0.38, 0.52, CZ - 0.38, CX + 0.38, 0.64, CZ + 0.38, MAT.burnt);
    g(CX - 0.36, 0.64, CZ - 0.4, CX + 0.36, 1.7, CZ - 0.28, MAT.burnt); g(CX - 0.4, 0.6, CZ - 0.44, CX + 0.4, 1.75, CZ - 0.4, MAT.steel);
    g(CX - 0.16, 1.72, CZ - 0.4, CX + 0.16, 1.95, CZ - 0.3, MAT.burnt);
    for (const sx of [-1, 1]) {
      g(CX + sx * 0.42 - 0.04, 0.52, CZ - 0.4, CX + sx * 0.42 + 0.04, 0.86, CZ + 0.36, MAT.steel); g(CX + sx * 0.42 - 0.06, 0.86, CZ - 0.38, CX + sx * 0.42 + 0.06, 0.92, CZ + 0.38, MAT.burnt);
      g(CX + sx * 0.42 - 0.07, 0.88, CZ + 0.05, CX + sx * 0.42 + 0.07, 0.95, CZ + 0.18, MAT.rubber); g(CX + sx * 0.12 - 0.07, 0.08, CZ + 0.3, CX + sx * 0.12 + 0.07, 0.16, CZ + 0.44, MAT.rubber);
    }
    g(CX - 0.4, 1.25, CZ - 0.3, CX + 0.4, 1.33, CZ - 0.26, MAT.rubber); g(CX - 0.38, 0.66, CZ + 0.06, CX + 0.38, 0.7, CZ + 0.16, MAT.rubber);
    // the gurney and the tank
    block(179.0, 0, -283.6, 181.0, 0.95, -282.6);
    g(179.0, 0.72, -283.6, 181.0, 0.8, -282.6, MAT.steel); g(179.05, 0.8, -283.55, 180.95, 0.92, -282.65, MAT.clothCream); g(179.1, 0.92, -283.5, 179.5, 0.98, -282.7, MAT.clothCream);
    g(179.1, 0.22, -283.5, 180.9, 0.25, -282.7, MAT.steel);
    for (const [x, z] of [[179.08, -283.52], [180.92, -283.52], [179.08, -282.68], [180.92, -282.68]]) { g(x - 0.025, 0.1, z - 0.025, x + 0.025, 0.72, z + 0.025, MAT.steel); B.sphere(x, 0.06, z, 0.06, 8, 6, MAT.rubber); }
    B.cylinder(184.6, -278.0, 0, 0.3, 0.75, 16, MAT.steel); B.cylinder(184.6, -278.0, 0.3, 2.3, 0.62, 16, MAT.gel); B.cylinder(184.6, -278.0, 2.3, 2.55, 0.75, 16, MAT.steel);
    for (const y of [0.9, 1.6]) B.torus(184.6, y, -278.0, 0.66, 0.04, 16, 4, MAT.steel);
    block(183.85, 0, -278.75, 185.35, 2.55, -277.25);
    // two enamel medicine cabinets, glazed doors above (jars behind the glass) and steel drawers below
    for (const [z0, z1] of [[-284.4, -281.0], [-280.6, -278.2]]) {
      sol(171.6, 0, z0, 172.4, 1.9, z1, MAT.paintMetal, SURFACE.METAL); g(171.55, 1.9, z0 - 0.05, 172.45, 1.96, z1 + 0.05, MAT.paintMetal);
      const nd = Math.round((z1 - z0) / 0.85), dw = (z1 - z0) / nd;
      for (let k = 0; k < nd; k++) {
        const a = z0 + k * dw + 0.05, b = z0 + (k + 1) * dw - 0.05;
        g(172.4, 0.95, a, 172.42, 1.82, b, MAT.steel); g(172.42, 1.0, a + 0.05, 172.44, 1.77, b - 0.05, MAT.screen);
        g(172.44, 1.3, b - 0.12, 172.47, 1.45, b - 0.08, MAT.steel);
        for (const y of [0.1, 0.5]) { g(172.4, y, a, 172.43, y + 0.36, b, MAT.paintMetal); g(172.43, y + 0.15, (a + b) / 2 - 0.12, 172.46, y + 0.2, (a + b) / 2 + 0.12, MAT.steel); }
        B.cylinder(172.1, (a + b) / 2, 1.22, 1.42, 0.07, 8, MAT.gel);
      }
    }
    // the instrument tray (the fuse sits on it) and the review notes on the gurney
    block(177.6, 0, -283.4, 178.6, 0.9, -282.6);
    for (const y of [0.3, 0.86]) g(177.6, y, -283.4, 178.6, y + 0.04, -282.6, MAT.steel);
    for (const [x, z] of [[177.63, -283.37], [178.57, -283.37], [177.63, -282.63], [178.57, -282.63]]) g(x - 0.02, 0.05, z - 0.02, x + 0.02, 0.9, z + 0.02, MAT.steel);
    for (const [x, z, l] of [[177.85, -283.15, 0.2], [178.0, -283.25, 0.16], [178.35, -282.85, 0.18]]) g(x - 0.01, 0.9, z - l / 2, x + 0.01, 0.915, z + l / 2, MAT.steel);
    PICKUP_SPOTS.push({ kind: 'key', key: 'FUSE_ABP', label: 'FUSE', sector: S, pos: [178.1, 1.0, -283.0] });
    PICKUP_SPOTS.push({ kind: 'note', note: BP_NOTE0 + 2, sector: S, pos: [180.0, 1.0, -283.1] });
    L.light(S, CX, 3.1, CZ, [0.8, 0.9, 1.0], 1.9, 6, 2, 'cage', 0.5);
    // the lamp's arm and dish over the chair; a drain in the floor under it
    g(CX - 0.03, 2.9, CZ - 0.03, CX + 0.03, QH, CZ + 0.03, MAT.steel); B.cylinder(CX, CZ, 2.78, 2.92, 0.42, 16, MAT.paintMetal);
    B.cylinder(CX + 0.6, CZ + 0.4, 0.03, 0.035, 0.16, 12, MAT.rustIron);
    // shelves along the east wall: jars, boxes, a row of toy heads waiting for bodies
    L.shelf(S, QX1 - 0.7, -283.8, QX1 - 0.22, -279.6, 2.2); g(QX1 - 0.7, 2.14, -283.8, QX1 - 0.22, 2.2, -279.6, MAT.rustIron);
    for (let z = -283.5; z < -279.9; z += 0.45) { B.cylinder(QX1 - 0.46, z, 1.66, 1.66 + 0.28, 0.13, 10, MAT.gel); B.sphere(QX1 - 0.46, 2.34, z, 0.14, 10, 8, R() < 0.5 ? MAT.toyYellow : MAT.toyMint); }
    // an IV stand by the chair, its bag gone yellow
    L.pipeY(S, CX + 0.9, CZ - 0.5, 0, 2.0, 0.02, MAT.steel); B.cylinder(CX + 0.9, CZ - 0.5, 0, 0.04, 0.3, 10, MAT.steel);
    g(CX + 0.75, 1.75, CZ - 0.55, CX + 0.95, 2.0, CZ - 0.45, MAT.gel); g(CX + 0.6, 2.0, CZ - 0.52, CX + 1.2, 2.03, CZ - 0.48, MAT.steel);
    // a curtain half drawn round the gurney, on a rail from the ceiling
    g(178.6, QH - 0.12, -284.3, 178.66, QH - 0.08, -281.6, MAT.steel);
    for (let z = -284.2; z < -282.2; z += 0.36) rbox(178.63, 1.95, z, 0.05, 2.9, 0.38, 0.35 * ((Math.round(z * 3) % 2) ? 1 : -1), 0, 0, MAT.clothCream);
    // on the west wall over the cabinets, children's drawings pinned up in rows
    for (let i = 0; i < 14; i++) { const z = -283.6 + (i % 7) * 0.62, y = 2.25 + Math.floor(i / 7) * 0.6; rbox(QX0 + 0.21, y + (R() - 0.5) * 0.1, z, 0.01, 0.42, 0.52, 0, 0, (R() - 0.5) * 0.14, R() < 0.5 ? MAT.paint : MAT.clothCream); }
    this.secret = [QX0, QZ0, QX1, QZ1];

    // ---- the south row (an alley through it, blocked by two green-marked crates) and the rooftops above it
    const SZ0 = -231.8, SZ1 = -224.2, AX0 = 168.0, AX1 = 171.4;
    const srow = (x0, x1) => {
      let x = x0;
      while (x < x1 - 0.5) {
        const w = Math.min(x1 - x, 3.6 + R() * 2.2), m = pick(TOY);
        sol(x, 0, SZ0, x + w, 3.3, SZ1, m);
        g(x - 0.04, 3.16, SZ0 - 0.04, x + w + 0.04, 3.3, SZ1 + 0.04, MAT.wood);
        g(x + w / 2 - 0.48, 1.32, SZ0 - 0.1, x + w / 2 + 0.48, 2.48, SZ0 - 0.04, MAT.wood); g(x + w / 2 - 0.4, 1.4, SZ0 - 0.14, x + w / 2 + 0.4, 2.4, SZ0 - 0.1, MAT.screen);
        if (R() < 0.4) this.windows.push([x + w / 2, 1.9, SZ0 - 0.15, 0, 0.8, 1.0, 1]);
        g(x + w / 2 - 0.48, 1.32, SZ1 + 0.04, x + w / 2 + 0.48, 2.48, SZ1 + 0.1, MAT.wood); g(x + w / 2 - 0.4, 1.4, SZ1 + 0.1, x + w / 2 + 0.4, 2.4, SZ1 + 0.14, MAT.screen);
        x += w;
      }
    };
    srow(W1, AX0); srow(AX1, BP.x1);
    L.pushable(S, 168.9, -228.0, 0.78, 0.8, 0.8, 'abpCrateA');
    L.pushable(S, 170.5, -228.0, 0.78, 0.8, 0.8, 'abpCrateB');
    // the rooftop walk: a grating deck over both halves of the row and a plank bridge across the alley, up from
    // the yard by a flight of stairs, along to the block tower's balcony
    L.catwalk(S, W1 + 0.2, SZ0, AX0, SZ1, 3.4); L.catwalk(S, AX1, SZ0, 186.0, SZ1, 3.4);
    g(AX0, 3.25, -228.8, AX1, 3.4, -227.2, MAT.wood); block(AX0, 3.25, -228.8, AX1, 3.4, -227.2);
    L.rail(S, 156.2, SZ0, 186.0, SZ0 + 0.05, 3.4, 'wood');
    L.stairs(S, 184.0, 186.0, -214.0, -224.2, 0, 3.4, MAT.wood);
    // (from the deck's west end, a plank run up the side of the block tower onto its balcony)
    g(W1 + 0.2, 3.25, -233.9, KX + KS / 2 + 1.4, 3.4, -231.8, MAT.wood); block(W1 + 0.2, 3.25, -233.9, KX + KS / 2 + 1.4, 3.4, -231.8);

    // ---- the yard: a little merry-go-round, a swing frame, a sandpit, lamps; the FIRE and ICE stores
    const MX = 164.0, MZ = -210.5;
    B.cylinder(MX, MZ, 0, 0.35, 3.0, 24, MAT.wood); B.cylinder(MX, MZ, 0.35, 0.42, 3.05, 24, MAT.toyRed);
    B.cylinder(MX, MZ, 0.42, 2.6, 0.12, 8, MAT.steel); B.cone(MX, MZ, 2.6, 3.4, 3.2, 16, MAT.toyYellow);
    for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; g(MX + Math.cos(a) * 2.4 - 0.04, 0.42, MZ + Math.sin(a) * 2.4 - 0.04, MX + Math.cos(a) * 2.4 + 0.04, 2.7, MZ + Math.sin(a) * 2.4 + 0.04, MAT.steel); B.sphere(MX + Math.cos(a) * 2.0, 0.85, MZ + Math.sin(a) * 2.0, 0.35, 10, 8, TOY[k % 5], 1.3, 0.9, 1.3); }
    block(MX - 3.0, 0, MZ - 3.0, MX + 3.0, 0.42, MZ + 3.0);
    for (const x of [172, 176]) { rod(V3.create(x, 0, -205.0), V3.create(x, 2.8, -206.0), 0.06, MAT.steel); rod(V3.create(x, 0, -207.0), V3.create(x, 2.8, -206.0), 0.06, MAT.steel); }
    rod(V3.create(172, 2.8, -206), V3.create(176, 2.8, -206), 0.07, MAT.steel);
    for (const x of [173.3, 174.7]) { rod(V3.create(x - 0.25, 2.8, -206), V3.create(x - 0.25, 0.55, -206), 0.01, MAT.steel); rod(V3.create(x + 0.25, 2.8, -206), V3.create(x + 0.25, 0.55, -206), 0.01, MAT.steel); g(x - 0.3, 0.5, -206.15, x + 0.3, 0.56, -205.85, MAT.wood); }
    g(156.5, 0, -213.5, 160.5, 0.25, -209.5, MAT.wood); g(156.8, 0, -213.2, 160.2, 0.2, -209.8, MAT.paint);
    for (const x of [161, 180]) { g(x - 0.3, 2.9, -224.2, x + 0.3, 3.15, -223.8, MAT.steel); L.light(S, x, 2.8, -223.6, [1.0, 0.8, 0.55], 2.6, 14, 0, 'cage', 0.35); }
    for (const [x, z] of [[160, -219], [178, -219], [163.5, -202]]) { g(x - 0.07, 0, z - 0.07, x + 0.07, 3.4, z + 0.07, MAT.steel); L.light(S, x, 3.3, z, [1.0, 0.76, 0.46], 1.8, 10, 0, 'bulb', 0.3); }
    // bulbs and pennants strung between the yard's lamps, and from them to the merry-go-round's crown
    strand(V3.create(160, 3.3, -219), V3.create(178, 3.3, -219), 0.6, true, true);
    strand(V3.create(160, 3.3, -219), V3.create(163.5, 3.3, -202), 0.6, true, true);
    strand(V3.create(178, 3.3, -219), V3.create(163.5, 3.3, -202), 0.7, true, true);
    for (const [x, z] of [[160, -219], [178, -219], [163.5, -202]]) strand(V3.create(x, 3.3, z), V3.create(MX, 3.35, MZ), 0.35, true, false);
    L.light(S, 168, 3.0, -212, [1.0, 0.8, 0.52], 1.6, 12, 0, 'none', 0.3);
    // ---- the freight lift's breaker: a fuse box by the car on the street, the live node on the south row
    this.liftNode = L.powerSource(S, 176.6, 1.5, SZ0 - 0.02, 0, -1);
    this.lift = L.receptacle(S, BP.x1 - 0.05, 1.6, -248.6, -1, 0, true, [], 'ABP_LIFT', 'LIFT BREAKER');
    this.lift.needKey = 'FUSE_ABP';
  },

  // ---------------------------------------------------------------- the story beats and the gate
  say(key, who, line) { if (this.said[key]) return; this.said[key] = true; Dialogue.say(who, line); },
  action(id) {
    if (id === 'ABP_GATE') {
      sfx('doorStart', V3.set(_bp.p, BP.gx, 2, (BP.g0 + BP.g1) / 2));
      this.say('gate', 'RADIO', '(static) Hear that? Hinges nobody has oiled in years. Go on in. Don\'t touch anything that smiles at you.');
      UI.setObjective('A BETTER PLACE. Find a way to power the freight lift at the end of the street.');
      return true;
    }
    if (id === 'ABP_LIFT') {
      this.say('lift', 'RADIO', 'There. The lift has power. Whatever they did down here, it is somebody else\'s nightmare now. Get in.');
      UI.setObjective('A BETTER PLACE. The lift is live. Ride it up to the Production Floor.');
      return true;
    }
    return false;
  },
  liftReady() { return !this.lift || this.lift.powered; },
  reset() { this.gateOpen = 0; this.said = {}; },
  update(dt) {
    const here = Streaming.current === BP_S, b = Player.body.pos;
    // the cave's own air: dusky blue overhead, warm off the rock, the haze thinner than the factory's
    const A = BP_ATMOS;
    A.ambientIntensity = damp(A.ambientIntensity, LIGHTING.ambientIntensity * (here ? 1.7 : 1), 1.5, dt);
    if (here) Game.scene.atmos = A;
    else if (Game.scene.atmos === A && A.ambientIntensity < LIGHTING.ambientIntensity * 1.05) Game.scene.atmos = null;
    const open = this.scan && this.scan.powered;
    this.gateOpen = damp(this.gateOpen, open ? 1 : 0, 1.4, dt);
    if (this.gateCol) this.gateCol.enabled = this.gateOpen < 0.35;
    if (!here || !Game.isGameplay()) return;
    if (b[0] > 123) this.say('arrive', 'RADIO', '(static) There it is. A Better Place. They built a whole village down here for the toys that behaved. The gate was always locked. See the beacon on that tower? It still has a bolt in it.');
    if (b[0] > BP.wx + BP.wd + 1 && Math.abs(b[2] + 242.4) < 4 && b[0] > 180) {
      if (!this.liftReady()) this.say('dead', 'RADIO', 'The lift is dead. Its breaker is empty. The managers kept the spares in the lodge - they liked to keep the keys to everything.');
    }
    const S = this.secret;
    if (S && b[0] > S[0] && b[0] < S[2] && b[2] > S[1] && b[2] < S[3]) this.say('secret', 'RADIO', '...Ah. So that is what the lounge was for. I had hoped the rumours were only rumours.');
    if (b[0] > 170 && b[0] < 186 && b[2] > -272 && b[2] < -253.5) this.say('lodge', 'THIMBLE', 'Fancy. Fancy fancy. Nobody ever let us in here. Smells like cigars and lies.');
  },

  // ---------------------------------------------------------------- drawing
  submit(vis) {
    if (!vis[BP_S]) return;
    const R = RenderQueue, e = Player.eyePos, t = Game.time;
    if (Sculpt.ready('chasm_rock')) for (const r of this.rocks) {
      const it = drawRock(R, r, e);
      if (it) { it.tint[0] = 1.32; it.tint[1] = 0.78; it.tint[2] = 0.66; }
    }
    // the lit windows: a warm lamp glow behind the glass, flickering now and then
    for (let i = 0; i < this.windows.length; i++) {
      const w = this.windows[i], ax = w[6] ? 0 : 1;
      if (Math.hypot(w[0] - e[0], w[2] - e[2]) > 70) continue;
      const k = 0.55 + 0.45 * (noise1(t * 0.7 + i * 3.1) > 0.85 ? 0.3 : 1);
      const it = ax ? R.trs('box', MAT.screen, w[0], w[1], w[2], 0, 0, 0, 0.02, w[5] * 0.95, w[4] * 0.95, false) : R.trs('box', MAT.screen, w[0], w[1], w[2], 0, 0, 0, w[4] * 0.95, w[5] * 0.95, 0.02, false);
      if (it) { it.emis[0] = 1.5 * k; it.emis[1] = 0.85 * k; it.emis[2] = 0.32 * k; }
    }
    // the gate's doors: two leaves of planks in faded teal and cream stripes, iron straps across their outer
    // faces, a ring handle each; open, they swing in toward the village
    const sw = smoothstep(0, 1, this.gateOpen) * 1.5, GW = (BP.g1 - BP.g0) / 2 - 0.08;
    for (const side of [-1, 1]) {
      // the hinge just inside its pier; along the leaf (dx, dz); its outer face's normal (nx, nz)
      const hz = side < 0 ? BP.g0 + 0.08 : BP.g1 - 0.08, dx = Math.sin(sw), dz = -side * Math.cos(sw);
      const nx = side * dz, nz = -side * dx, yaw = Math.atan2(dx, dz);
      for (let k = 0; k < 6; k++) {
        const u = (k + 0.5) / 6 * GW;
        R.trs('box', k % 2 ? MAT.clothCream : MAT.toyMint, BP.gx + dx * u, BP.gh / 2, hz + dz * u, yaw, 0, 0, 0.16, BP.gh - 0.06, GW / 6 - 0.015, true);
      }
      for (const y of [0.75, BP.gh / 2, BP.gh - 0.75]) R.trs('box', MAT.rustIron, BP.gx + dx * GW * 0.47 + nx * 0.1, y, hz + dz * GW * 0.47 + nz * 0.1, yaw, 0, 0, 0.04, 0.14, GW * 0.9, false);
      R.trs('torus', MAT.rustIron, BP.gx + dx * GW * 0.85 + nx * 0.13, 2.1, hz + dz * GW * 0.85 + nz * 0.13, Math.atan2(nx, nz), Math.PI / 2, 0, 0.12, 0.12, 0.12, false);
    }
    // the banner over the arch and the lodge's sign board (a quad faces its local -z: turned by yaw to face n)
    if (!this.bannerAsset && Gear.canvasQuad) { this.bannerAsset = Gear.canvasQuad(this.paintBanner(), 'bp-banner', 0.25, true); this.signAsset = Gear.canvasQuad(this.paintSign(), 'bp-sign', 0.3, false); }
    if (this.bannerAsset) {
      const B = this.banner;
      M4.compose(_bp.m, B.x, B.y + Math.sin(t * 0.6) * 0.03, B.z, Math.PI / 2, 0, Math.sin(t * 0.45) * 0.006, B.w, B.h, 1);
      AssetQueue.push(this.bannerAsset, _bp.m, true);
    }
    if (!this.paintAssets && Gear.canvasQuad && this.paintings) this.paintAssets = [0, 1].map(k => Gear.canvasQuad(this.paintPicture(k), 'bp-painting' + k, 0.05, false));
    if (this.paintAssets) for (const P of this.paintings) {
      M4.compose(_bp.m, P.x, P.y, P.z, Math.PI, 0, 0, P.w, P.h, 1);
      AssetQueue.push(this.paintAssets[P.k], _bp.m, false);
    }
    if (this.signAsset) {
      const G = this.lodgeSign;
      M4.compose(_bp.m, G.x, G.y, G.z, Math.PI, 0, 0, G.w, G.h, 1);
      AssetQueue.push(this.signAsset, _bp.m, false);
    }
  },
  // the banner: a ragged cloth in faded orange, its letters each a different toy colour, a little crooked
  paintBanner() {
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 256;
    const c = cv.getContext('2d');
    c.fillStyle = 'rgb(178,104,52)';
    c.beginPath(); c.moveTo(10, 18); c.quadraticCurveTo(512, 46, 1014, 18); c.lineTo(1004, 236);
    for (let x = 1004; x > 20; x -= 46) c.lineTo(x - 23, 236 + ((x / 46) % 2 ? 12 : -4));
    c.lineTo(20, 236); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(70,32,14,0.7)'; c.lineWidth = 6; c.stroke();
    // grime and stains
    for (let i = 0; i < 140; i++) { c.fillStyle = 'rgba(60,30,12,' + (0.04 + Math.random() * 0.08) + ')'; c.beginPath(); c.arc(Math.random() * 1024, Math.random() * 256, 6 + Math.random() * 30, 0, 6.3); c.fill(); }
    const cols = ['rgb(236,196,70)', 'rgb(96,150,214)', 'rgb(214,92,80)', 'rgb(120,196,164)', 'rgb(176,126,214)'];
    const txt = 'A BETTER PLACE';
    let fs = 128; c.textBaseline = 'middle';
    const width = () => { c.font = 'bold ' + fs + 'px Georgia, serif'; let w = 0; for (const ch of txt) w += c.measureText(ch).width + 6; return w; };
    let w = width(); while (w > 900 && fs > 40) { fs -= 4; w = width(); }
    let x = 512 - w / 2;
    for (let i = 0; i < txt.length; i++) {
      const ch = txt[i], cw = c.measureText(ch).width;
      c.save(); c.translate(x + cw / 2, 132 + Math.sin(i * 1.7) * 7); c.rotate(Math.sin(i * 2.3) * 0.09);
      c.fillStyle = 'rgba(40,20,10,0.6)'; c.fillText(ch, -cw / 2 + 4, 5);
      c.fillStyle = cols[i % cols.length]; c.fillText(ch, -cw / 2, 0);
      c.restore(); x += cw + 6;
    }
    return cv;
  },
  // the lodge's two paintings: the village at night as a child would paint it (houses in toy colours, a moon
  // with a face, everyone at the windows smiling), and a donor's portrait in oils, its face scraped off the canvas
  paintPicture(k) {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 330;
    const c = cv.getContext('2d');
    if (k === 0) {
      const sky = c.createLinearGradient(0, 0, 0, 330); sky.addColorStop(0, 'rgb(18,22,58)'); sky.addColorStop(1, 'rgb(60,40,92)');
      c.fillStyle = sky; c.fillRect(0, 0, 512, 330);
      for (let i = 0; i < 60; i++) { c.fillStyle = 'rgba(255,240,190,' + (0.4 + Math.random() * 0.6) + ')'; c.fillRect(Math.random() * 512, Math.random() * 170, 3, 3); }
      c.fillStyle = 'rgb(246,226,150)'; c.beginPath(); c.arc(410, 70, 40, 0, 6.3); c.fill();
      c.fillStyle = 'rgb(60,40,30)'; c.beginPath(); c.arc(398, 62, 5, 0, 6.3); c.arc(424, 62, 5, 0, 6.3); c.fill();
      c.strokeStyle = 'rgb(60,40,30)'; c.lineWidth = 4; c.beginPath(); c.arc(411, 76, 16, 0.2, Math.PI - 0.2); c.stroke();
      const cols = ['rgb(214,92,80)', 'rgb(236,196,70)', 'rgb(96,150,214)', 'rgb(120,196,164)', 'rgb(176,126,214)'];
      let x = 14;
      for (let i = 0; x < 500; i++) {
        const w = 60 + (i * 37 % 30), h = 90 + (i * 53 % 70), y = 300 - h;
        c.fillStyle = cols[i % cols.length]; c.fillRect(x, y, w, h);
        c.fillStyle = 'rgb(70,40,30)'; c.beginPath(); c.moveTo(x - 6, y); c.lineTo(x + w / 2, y - 34); c.lineTo(x + w + 6, y); c.fill();
        for (const wy of [y + 18, y + 56]) if (wy < 280) {
          c.fillStyle = 'rgb(250,220,130)'; c.fillRect(x + w / 2 - 14, wy, 28, 24);
          c.fillStyle = 'rgb(60,40,30)'; c.fillRect(x + w / 2 - 6, wy + 7, 3, 3); c.fillRect(x + w / 2 + 3, wy + 7, 3, 3); c.fillRect(x + w / 2 - 6, wy + 15, 12, 2);
        }
        x += w + 10;
      }
      c.fillStyle = 'rgb(70,52,40)'; c.fillRect(0, 300, 512, 30);
      c.fillStyle = 'rgb(240,230,210)'; c.font = 'bold 22px Georgia, serif'; c.fillText('OUR HOME', 16, 324);
    } else {
      const bg = c.createRadialGradient(256, 140, 30, 256, 160, 300); bg.addColorStop(0, 'rgb(92,70,48)'); bg.addColorStop(1, 'rgb(26,18,14)');
      c.fillStyle = bg; c.fillRect(0, 0, 512, 330);
      c.fillStyle = 'rgb(24,24,30)'; c.beginPath(); c.moveTo(120, 330); c.quadraticCurveTo(140, 200, 256, 196); c.quadraticCurveTo(372, 200, 392, 330); c.fill();
      c.fillStyle = 'rgb(232,226,214)'; c.beginPath(); c.moveTo(228, 200); c.lineTo(256, 262); c.lineTo(284, 200); c.fill();
      c.fillStyle = 'rgb(120,28,30)'; c.beginPath(); c.moveTo(250, 206); c.lineTo(262, 206); c.lineTo(266, 270); c.lineTo(256, 286); c.lineTo(246, 270); c.fill();
      c.fillStyle = 'rgb(206,168,136)'; c.beginPath(); c.ellipse(256, 130, 56, 70, 0, 0, 6.3); c.fill();
      c.fillStyle = 'rgb(40,30,24)'; c.beginPath(); c.ellipse(256, 82, 60, 30, 0, Math.PI, 0); c.fill();
      // scraped off down to the weave, in long angry strokes
      for (let i = 0; i < 26; i++) {
        c.strokeStyle = 'rgba(' + (190 + Math.random() * 40) + ',' + (176 + Math.random() * 30) + ',150,0.85)'; c.lineWidth = 3 + Math.random() * 6;
        c.beginPath(); const y = 92 + Math.random() * 90; c.moveTo(206 + Math.random() * 20, y); c.lineTo(300 + Math.random() * 20, y + (Math.random() - 0.5) * 50); c.stroke();
      }
      c.fillStyle = 'rgb(150,120,64)'; c.fillRect(196, 300, 120, 20);
      c.fillStyle = 'rgb(40,30,20)'; c.font = 'bold 12px Georgia, serif'; c.textAlign = 'center'; c.fillText('OUR GENEROUS FRIEND', 256, 314);
    }
    return cv;
  },
  paintSign() {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 100;
    const c = cv.getContext('2d');
    c.fillStyle = 'rgb(44,30,22)'; c.fillRect(0, 0, 512, 100);
    c.strokeStyle = 'rgb(176,140,74)'; c.lineWidth = 5; c.strokeRect(8, 8, 496, 84);
    c.fillStyle = 'rgb(226,196,128)'; c.font = 'bold 46px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('THE  LODGE', 256, 52);
    return cv;
  }
};
