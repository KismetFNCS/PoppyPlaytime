// =====================================================================================
// THE CHAPTER: the six levels of "A Better Place", in order, and the freight lifts between them.
//   0 THE WARD                  the hospital wing you wake up in (its own module: Ward)
//   1 A BETTER PLACE            the pristine corporate lounge
//   2 THE PRODUCTION FLOOR      the conveyor halls
//   3 THE LOWER LAB CORRIDORS   the reinforced sub-basement (the menu backdrop stands in it)
//   4 THE CORE REACTOR          the last fight starts up on its scaffolding (Phases I-II)
//   5 SUNNYSIDE HOME            the playhouse under the glass dome (Phases III-V)
// Each level is one sector. A freight lift at the end of one carries you to the arrival lift of the next: step
// into the car, [E], the gate concertinas shut, the car rides up in the dark, and the next level's gate opens.
// The one exception is the first: the Ward's way out is the cable car over THE CHASM (33_cablecar.js, sector 6),
// and its far landing opens straight into A BETTER PLACE, which stands just east of it - walking in through
// that doorway is the arrival. The level you are on is Game.stage; every arrival saves a checkpoint.
// Also here: FuseBox, the cartridge fuse and the breaker panel that every fuse socket is drawn with.
// =====================================================================================
// the lift car: its height, its gate's height, its wall thickness
const CAR_H = 3.4, CAR_GATE = 3.0, CAR_W = 0.1;
// per level: its sector box [x0, z0, x1, z1, height]; the arrival car and the exit car as [x0, z0, x1, z1] with
// the side their gate is on (n = -z, s = +z, w = -x, e = +x). Where you stand when you arrive is the level's
// CHECKPOINT_POSES entry. (the Ward builds its own sector, and has no arrival car: you wake up there; A Better
// Place has none either - you walk in off the cable car, through the doorway 'openings' cuts in its west wall)
const CHAPTER_LEVELS = [
  { name: 'THE WARD', arrive: null, exit: null },
  { name: 'A BETTER PLACE', box: [120.5, -286, 188.5, -198, 26], own: true,
    arrive: null, exit: { car: [185.9, -244, 188.5, -241], gate: 'w' } },
  { name: 'THE PRODUCTION FLOOR', box: [-26, -110, 26, -52, 12],
    arrive: { car: [-1.5, -54.6, 1.5, -52], gate: 'n' }, exit: { car: [-1.5, -110, 1.5, -107.4], gate: 's' }, fuse: 'FUSE_L2', fog: 0.75 },
  { name: 'THE LOWER LAB CORRIDORS', box: [-16, -170, 16, -122, 4.5],
    arrive: { car: [-1.5, -124.6, 1.5, -122], gate: 'n' }, exit: { car: [-1.5, -170, 1.5, -167.4], gate: 's' }, fuse: 'FUSE_L3' },
  { name: 'THE CORE REACTOR', box: [-40, -320, 8, -262, 30],
    arrive: { car: [-17.5, -264.6, -14.5, -262], gate: 'n' }, exit: { car: [-17.5, -320, -14.5, -317.4], gate: 's' }, fuse: 'FUSE_L4', lightY: 10, fog: 0.6 },
  { name: 'SUNNYSIDE HOME', box: [-40, -390, 10, -340, 22], lights: false, fog: 0.5,
    arrive: { car: [-16.5, -342.6, -13.5, -340], gate: 'n' }, exit: null }
];

// the POWER CELL: a heavy industrial cell about 0.4 m tall (s = 1). From its base up: a gunmetal foot, a yellow
// hazard band, a steel collar, then the window section - a glowing blue core you see between four steel ribs and
// two clamp bands - another collar, a black rubber top cap with its two contact posts (red +, black -), a carry
// handle with a rubber grip, and a four-segment charge gauge on the upper collar (lit by glow). base: the middle of
// its foot; ax: the way its top points (unit); spin turns it round that axis.
const PC_UP = [0, 1, 0];
const PowerCell = {
  _p: [V3.create(), V3.create(), V3.create(), V3.create(), V3.create()],
  draw(R, base, ax, spin, glow, s) {
    s = s || 1;
    const [P0, P1, U, W, Q] = this._p;
    // a frame round the axis: U and W across it
    if (Math.abs(ax[1]) < 0.9) V3.set(Q, 0, 1, 0); else V3.set(Q, 1, 0, 0);
    V3.cross(U, ax, Q); V3.normalize(U, U); V3.cross(W, ax, U);
    const c = Math.cos(spin || 0), sn = Math.sin(spin || 0);
    for (let i = 0; i < 3; i++) { const u = U[i], w = W[i]; U[i] = u * c + w * sn; W[i] = w * c - u * sn; }
    const at = (o, h, du, dw) => V3.set(o, base[0] + (ax[0] * h + U[0] * du + W[0] * dw) * s, base[1] + (ax[1] * h + U[1] * du + W[1] * dw) * s, base[2] + (ax[2] * h + U[2] * du + W[2] * dw) * s);
    const tint = (it, r, g, b) => { if (it) { it.tint[0] = r; it.tint[1] = g; it.tint[2] = b; } return it; };
    const ring = (mat, h0, h1, r, col) => { at(P0, h0, 0, 0); at(P1, h1, 0, 0); const it = R.seg('cyl', mat, P0, P1, r * s); if (col) tint(it, col[0], col[1], col[2]); return it; };
    const g = Math.max(0, glow);
    ring(MAT.paintMetal, 0, 0.03, 0.082, [0.3, 0.31, 0.33]);          // the foot
    ring(MAT.paint, 0.03, 0.052, 0.078, [1.35, 1.05, 0.2]);           // the hazard band
    ring(MAT.rubber, 0.052, 0.058, 0.079, [0.15, 0.15, 0.15]);
    ring(MAT.steel, 0.058, 0.085, 0.077, [0.75, 0.76, 0.8]);          // the lower collar
    // the glowing core, brighter with the charge
    const core = ring(MAT.screen, 0.085, 0.29, 0.056, [0.35, 0.8, 1.0]);
    if (core) { core.emis[0] = 0.15 + 0.35 * g; core.emis[1] = 0.6 + 1.5 * g; core.emis[2] = 0.9 + 2.0 * g; }
    // an inner filament coil down the middle of it
    const fil = ring(MAT.screen, 0.095, 0.28, 0.012, [1, 1, 1]);
    if (fil) { fil.emis[0] = 0.6 + g; fil.emis[1] = 1.2 + 1.6 * g; fil.emis[2] = 1.6 + 1.6 * g; }
    // four ribs and two clamp bands holding it
    for (let k = 0; k < 4; k++) {
      const a = k * Math.PI / 2 + Math.PI / 4, du = Math.cos(a) * 0.066, dw = Math.sin(a) * 0.066;
      at(P0, 0.085, du, dw); at(P1, 0.29, du, dw);
      tint(R.seg('cyl', MAT.steel, P0, P1, 0.011 * s), 0.6, 0.61, 0.65);
    }
    for (const h of [0.15, 0.225]) ring(MAT.steel, h, h + 0.012, 0.069, [0.55, 0.56, 0.6]);
    ring(MAT.steel, 0.29, 0.318, 0.077, [0.75, 0.76, 0.8]);           // the upper collar
    ring(MAT.rubber, 0.318, 0.336, 0.07, [0.12, 0.12, 0.13]);         // the top cap
    // the contact posts: red + and black -
    for (const [du, col] of [[0.032, [1.3, 0.18, 0.14]], [-0.032, [0.12, 0.12, 0.12]]]) {
      at(P0, 0.336, du, 0.02); at(P1, 0.36, du, 0.02); tint(R.seg('cyl', MAT.copper, P0, P1, 0.011 * s), 1.4, 1.0, 0.5);
      at(P0, 0.36, du, 0.02); at(P1, 0.368, du, 0.02); tint(R.seg('cyl', MAT.plastic, P0, P1, 0.014 * s), col[0], col[1], col[2]);
    }
    // the carry handle: two posts and a bar with a rubber grip
    for (const du of [-0.05, 0.05]) { at(P0, 0.336, du, -0.03); at(P1, 0.395, du, -0.03); tint(R.seg('cyl', MAT.steel, P0, P1, 0.0065 * s), 0.7, 0.71, 0.75); }
    at(P0, 0.395, -0.056, -0.03); at(P1, 0.395, 0.056, -0.03); tint(R.seg('cyl', MAT.steel, P0, P1, 0.0075 * s), 0.7, 0.71, 0.75);
    at(P0, 0.395, -0.032, -0.03); at(P1, 0.395, 0.032, -0.03); tint(R.seg('cyl', MAT.rubber, P0, P1, 0.012 * s), 0.14, 0.14, 0.15);
    // the charge gauge: four little lamps on the upper collar, as many lit as it holds
    const lit = Math.round(Math.min(1, g) * 4);
    for (let k = 0; k < 4; k++) {
      at(P0, 0.304, -0.018 + k * 0.012, 0.077);
      const l = R.trs('sphereLow', MAT.screen, P0[0], P0[1], P0[2], 0, 0, 0, 0.0042 * s, 0.0042 * s, 0.0042 * s, false);
      if (l) { const on = k < lit; tint(l, 0.3, 0.9, 1.0); l.emis[0] = on ? 0.3 : 0.02; l.emis[1] = on ? 1.6 : 0.05; l.emis[2] = on ? 2.2 : 0.07; }
    }
  }
};

const FuseBox = {
  // a realistic cartridge fuse at p, its axis along (cos ky, 0, -sin ky): a ribbed ceramic body with an amber
  // glass window down it (the filament inside glows), knurled brass end caps, flat contact blades and a red
  // rating band. glow 0 is a dead fuse
  drawFuse(R, p, ky, glow, s) {
    s = s || 1;
    const ax = Math.cos(ky), az = -Math.sin(ky), P0 = this._f0 || (this._f0 = V3.create()), P1 = this._f1 || (this._f1 = V3.create());
    const at = (k, o, dy) => V3.set(o, p[0] + ax * k * s, p[1] + (dy || 0) * s, p[2] + az * k * s);
    at(-0.085, P0); at(0.085, P1); const body = R.seg('cyl', MAT.porcelain, P0, P1, 0.036 * s); if (body) { body.tint[0] = 0.92; body.tint[1] = 0.88; body.tint[2] = 0.8; }
    for (const k of [-0.06, 0.06]) { at(k - 0.004, P0); at(k + 0.004, P1); R.seg('cyl', MAT.porcelain, P0, P1, 0.0385 * s); }
    at(-0.015, P0); at(0.015, P1); const band = R.seg('cyl', MAT.lining, P0, P1, 0.0375 * s); if (band) { band.tint[0] = 1.3; band.tint[1] = 0.25; band.tint[2] = 0.2; }
    at(0, P0, 0.034); const win = R.trs('box', MAT.screen, P0[0], P0[1], P0[2], ky, 0, 0, 0.12 * s, 0.008 * s, 0.018 * s, false);
    if (win) { win.emis[0] = 2.2 * glow + 0.05; win.emis[1] = 1.2 * glow + 0.03; win.emis[2] = 0.25 * glow; }
    for (const k of [-1, 1]) {
      at(k * 0.085, P0); at(k * 0.112, P1); const c = R.seg('cyl', MAT.copper, P0, P1, 0.042 * s); if (c) { c.tint[0] = 1.5; c.tint[1] = 1.1; c.tint[2] = 0.5; }
      at(k * 0.13, P0); const bl = R.trs('box', MAT.copper, P0[0], P0[1], P0[2], ky, 0, 0, 0.04 * s, 0.032 * s, 0.007 * s, false); if (bl) { bl.tint[0] = 1.5; bl.tint[1] = 1.1; bl.tint[2] = 0.5; }
    }
  },
  // a breaker panel on the wall at p (its back on the wall), facing n - built like a real one: a hollow enamelled
  // steel cabinet (back and four walls) with a galvanised mounting plate inside; on it a DIN rail of four miniature
  // breakers under a copper busbar, the main cartridge fuse in brass clips on a ceramic base, and colour-coded
  // wiring looping down from the gland where the steel conduit comes in at the top. The door hangs on two barrel
  // hinges (open: 0 shut .. 1 wide) and closes over the cabinet's front, so the fuse always sits inside it - you see
  // it through a wired-glass window. A quarter-turn latch, a yellow lightning-bolt warning label and a rating plate
  // on the door; a throw handle with a rubber grip on the left side (thrown 0..1); a pilot lamp in a chrome bezel on
  // top (red dead, green live)
  drawPanel(R, p, n, open, fuseIn, live, thrown, t) {
    const Y = this._Y || (this._Y = V3.create(0, 1, 0)), X = V3.cross(this._X || (this._X = V3.create()), Y, n); V3.normalize(X, X);
    const at = (x, y, z, o) => V3.set(o, p[0] + X[0] * x + n[0] * z, p[1] + y, p[2] + X[2] * x + n[2] * z);
    const q = this._q || (this._q = V3.create()), q2 = this._q2 || (this._q2 = V3.create());
    const tint = (it, c) => { if (it && c) { it.tint[0] = c[0]; it.tint[1] = c[1]; it.tint[2] = c[2]; } return it; };
    const put = (mesh, mat, x, y, z, sx, sy, sz, c, cast) => { const it = R.push(mesh, mat, !!cast); if (it) basisMatrix(it.model, at(x, y, z, q), X, Y, n, sx, sy, sz); return tint(it, c); };
    const rod = (x0, y0, z0, x1, y1, z1, mat, r, c, cast) => { at(x0, y0, z0, q); at(x1, y1, z1, q2); return tint(R.seg('cyl', mat, q, q2, r, !!cast), c); };
    const wire = (pts, c, r) => { for (let i = 0; i + 5 < pts.length; i += 3) rod(pts[i], pts[i + 1], pts[i + 2], pts[i + 3], pts[i + 4], pts[i + 5], MAT.cable, r || 0.006, c); };
    const ENAMEL = [0.5, 0.53, 0.5], GALV = [0.8, 0.8, 0.77], BRASS = [1.4, 1.05, 0.5], RED = [0.55, 0.08, 0.06], BLK = [0.06, 0.06, 0.06];
    const W = 0.62, H = 0.82, D = 0.2, T = 0.02;
    // the cabinet: its back and four walls (hollow - the door closes over the front)
    put('box', MAT.paintMetal, 0, 0, T / 2, W, H, T, ENAMEL, true);
    for (const sx of [-1, 1]) put('box', MAT.paintMetal, sx * (W - T) / 2, 0, D / 2, T, H, D, ENAMEL, true);
    for (const sy of [-1, 1]) put('box', MAT.paintMetal, 0, sy * (H - T) / 2, D / 2, W, T, D, ENAMEL, true);
    // inside: the galvanised mounting plate, the copper busbar, the DIN rail and its four breakers (their toggles
    // up when the grid is live), each with a coloured rating flag
    put('box', MAT.steel, 0, 0, T + 0.004, W - 0.08, H - 0.08, 0.008, GALV);
    put('box', MAT.copper, 0, 0.3, 0.035, 0.44, 0.016, 0.008, BRASS);
    put('box', MAT.steel, 0, 0.19, 0.034, 0.48, 0.035, 0.01, [0.85, 0.86, 0.86]);
    for (let i = 0; i < 4; i++) {
      const bx = -0.135 + i * 0.09;
      put('box', MAT.plastic, bx, 0.19, 0.066, 0.07, 0.1, 0.056, [0.86, 0.85, 0.8]);
      put('box', MAT.plastic, bx, 0.19 + (live ? 0.014 : -0.014), 0.099, 0.018, 0.026, 0.016, BLK);
      put('box', MAT.plastic, bx, 0.228, 0.095, 0.05, 0.012, 0.002, i === 0 ? [0.85, 0.15, 0.1] : [0.15, 0.3, 0.75]);
    }
    // the fuse base: a ceramic block, the two brass clips on their stand-offs, a terminal screw under each
    put('box', MAT.porcelain, 0, -0.06, 0.038, 0.36, 0.11, 0.022, [0.9, 0.88, 0.82]);
    for (const sx of [-1, 1]) {
      put('box', MAT.porcelain, sx * 0.13, -0.06, 0.058, 0.05, 0.07, 0.03, [0.92, 0.9, 0.85]);
      put('box', MAT.copper, sx * 0.13, -0.06, 0.082, 0.035, 0.075, 0.026, BRASS);
      rod(sx * 0.13, -0.108, 0.05, sx * 0.13, -0.108, 0.066, MAT.steel, 0.009, [0.7, 0.7, 0.7]);
    }
    // the wiring: in through the gland at the top, round to the breakers, down to the fuse clips; the earth
    wire([0.2, 0.39, 0.06, 0.2, 0.33, 0.06, 0.135, 0.28, 0.06, 0.135, 0.245, 0.07], RED);
    wire([0.18, 0.39, 0.05, 0.18, 0.34, 0.05, 0.045, 0.28, 0.055, 0.045, 0.245, 0.07], BLK);
    wire([0.16, 0.39, 0.045, 0.16, 0.35, 0.045, -0.045, 0.29, 0.05, -0.045, 0.245, 0.07], [0.12, 0.25, 0.65]);
    wire([-0.135, 0.135, 0.07, -0.205, 0.07, 0.05, -0.205, -0.06, 0.05, -0.15, -0.06, 0.075], RED);
    wire([0.135, 0.135, 0.07, 0.205, 0.07, 0.05, 0.205, -0.06, 0.05, 0.15, -0.06, 0.075], BLK);
    wire([0.22, 0.39, 0.04, 0.24, 0.1, 0.035, 0.24, -0.3, 0.035, 0.2, -0.33, 0.035], [0.55, 0.62, 0.15], 0.005);
    // the conduit down the wall into the top, through a gland, with a coupling part-way up
    rod(0.18, H / 2 - 0.01, 0.07, 0.18, H / 2 + 1.2, 0.07, MAT.steel, 0.022, [0.6, 0.6, 0.62], true);
    rod(0.18, H / 2, 0.07, 0.18, H / 2 + 0.035, 0.07, MAT.steel, 0.03, [0.45, 0.45, 0.47]);
    rod(0.18, H / 2 + 0.45, 0.07, 0.18, H / 2 + 0.5, 0.07, MAT.steel, 0.028, [0.5, 0.5, 0.52]);
    // the fuse in its clips: it comes in from in front of the panel as fuseIn goes 0..1
    if (fuseIn > 0) {
      const k = Math.min(1, fuseIn), e = k * k * (3 - 2 * k);
      at(0, -0.06 + (1 - e) * 0.06, 0.09 + (1 - e) * 0.55, q);
      this.drawFuse(R, q, Math.atan2(-X[2], X[0]), live ? 0.75 + 0.25 * Math.sin(t * 7) : 0.08, 1.0);
    }
    // the door: hinged on its right edge (seen from the front), swinging out toward you
    const th = open * 1.95, hx = W / 2, ca = Math.cos(th), sa = Math.sin(th), z0 = D + 0.012;
    const DX = this._DX || (this._DX = V3.create()), DZ = this._DZ || (this._DZ = V3.create());
    V3.set(DX, X[0] * ca + n[0] * -sa, 0, X[2] * ca + n[2] * -sa);
    V3.set(DZ, n[0] * ca + X[0] * sa, 0, n[2] * ca + X[2] * sa);
    // a point on the door: u across from the hinge (0 .. -W), v up, w out of its face
    const onDoor = (u, v, w, o) => V3.set(o, p[0] + X[0] * hx + n[0] * z0 + DX[0] * u + DZ[0] * w, p[1] + v, p[2] + X[2] * hx + n[2] * z0 + DX[2] * u + DZ[2] * w);
    const A = this._DA || (this._DA = V3.create()), B = this._DB || (this._DB = V3.create());
    const dput = (mesh, mat, u, v, w, sx, sy, sz, c, cast, ang) => {
      const it = R.push(mesh, mat, !!cast); if (!it) return null;
      if (ang) { const c0 = Math.cos(ang), s0 = Math.sin(ang); V3.set(A, DX[0] * c0, s0, DX[2] * c0); V3.set(B, -DX[0] * s0, c0, -DX[2] * s0); basisMatrix(it.model, onDoor(u, v, w, q), A, B, DZ, sx, sy, sz); }
      else basisMatrix(it.model, onDoor(u, v, w, q), DX, Y, DZ, sx, sy, sz);
      return tint(it, c);
    };
    // the leaf round its window (0.34 x 0.28, 0.12 up)
    const WW = 0.34, WH = 0.28, WY = 0.12, DT = 0.022, dc = [0.55, 0.58, 0.55], top = WY + WH / 2, bot = WY - WH / 2;
    dput('box', MAT.paintMetal, -W / 2, (top + H / 2) / 2, 0, W, H / 2 - top, DT, dc, true);
    dput('box', MAT.paintMetal, -W / 2, (bot - H / 2) / 2, 0, W, bot + H / 2, DT, dc, true);
    for (const s of [-1, 1]) dput('box', MAT.paintMetal, -W / 2 + s * (WW + W) / 4, WY, 0, (W - WW) / 2, WH, DT, dc, true);
    // the glass: a black rubber gasket round it and the square wire mesh set in it
    for (const s of [-1, 1]) {
      dput('box', MAT.rubber, -W / 2, WY + s * WH / 2, 0.003, WW + 0.016, 0.012, DT + 0.006, [0.08, 0.08, 0.08]);
      dput('box', MAT.rubber, -W / 2 + s * WW / 2, WY, 0.003, 0.012, WH, DT + 0.006, [0.08, 0.08, 0.08]);
    }
    for (let v = bot + 0.035; v < top - 0.01; v += 0.035) dput('box', MAT.steel, -W / 2, v, 0, WW, 0.0018, 0.0018, [0.35, 0.35, 0.35]);
    for (let u = -W / 2 - WW / 2 + 0.034; u < -W / 2 + WW / 2 - 0.01; u += 0.034) dput('box', MAT.steel, u, WY, 0, 0.0018, WH, 0.0018, [0.35, 0.35, 0.35]);
    // the barrel hinges, the quarter-turn latch on the far edge
    for (const v of [-0.28, 0.28]) { onDoor(0.008, v - 0.05, 0.004, q); onDoor(0.008, v + 0.05, 0.004, q2); tint(R.seg('cyl', MAT.steel, q, q2, 0.011, false), [0.55, 0.55, 0.55]); }
    onDoor(-W + 0.05, -0.02, DT / 2, q); onDoor(-W + 0.05, -0.02, DT / 2 + 0.022, q2); tint(R.seg('cyl', MAT.steel, q, q2, 0.02, false), [0.75, 0.75, 0.77]);
    dput('box', MAT.steel, -W + 0.05, -0.02, DT / 2 + 0.03, 0.016, 0.07, 0.014, [0.75, 0.75, 0.77], false, 0.12);
    // the warning label: a yellow triangle with a black border and a black lightning bolt, and a rating plate
    const LV = -0.17, LU = -W / 2;
    dput('box', MAT.paint, LU, LV, DT / 2 + 0.001, 0.13, 0.115, 0.002, BLK);
    dput('box', MAT.paint, LU, LV - 0.002, DT / 2 + 0.002, 0.115, 0.1, 0.002, [1.25, 0.95, 0.12]);
    dput('box', MAT.paint, LU + 0.008, LV + 0.014, DT / 2 + 0.004, 0.012, 0.045, 0.002, BLK, false, -0.45);
    dput('box', MAT.paint, LU - 0.006, LV - 0.016, DT / 2 + 0.004, 0.012, 0.045, 0.002, BLK, false, -0.45);
    dput('box', MAT.paint, LU + 0.001, LV - 0.001, DT / 2 + 0.004, 0.03, 0.008, 0.002, BLK);
    dput('box', MAT.steel, LU, -0.31, DT / 2 + 0.001, 0.16, 0.05, 0.002, [0.9, 0.9, 0.88]);
    for (let i = 0; i < 3; i++) dput('box', MAT.paint, LU - 0.01 + (i === 2 ? -0.02 : 0), -0.297 - i * 0.013, DT / 2 + 0.003, i === 2 ? 0.08 : 0.12, 0.004, 0.001, BLK);
    // the throw handle on the left side, on its pivot plate: up (dead) to down (live), a black rubber grip
    const ha = (1 - thrown) * 0.9 - 0.45, hy = 0.12;
    put('box', MAT.steel, -W / 2 - 0.004, hy, 0.12, 0.008, 0.16, 0.1, [0.4, 0.4, 0.42]);
    rod(-W / 2 - 0.004, hy, 0.12, -W / 2 - 0.05, hy, 0.12, MAT.steel, 0.022, [0.55, 0.55, 0.57]);
    const HY = this._HY || (this._HY = V3.create()); const hz = Math.sin(ha);
    V3.set(HY, n[0] * hz, Math.cos(ha), n[2] * hz); V3.normalize(HY, HY);
    at(-W / 2 - 0.05, hy, 0.12, q);
    V3.set(q2, q[0] + HY[0] * 0.2, q[1] + HY[1] * 0.2, q[2] + HY[2] * 0.2); tint(R.seg('cyl', MAT.paintMetal, q, q2, 0.012, true), [1.1, 0.2, 0.15]);
    V3.set(q, q2[0], q2[1], q2[2]); V3.set(q2, q[0] + HY[0] * 0.08, q[1] + HY[1] * 0.08, q[2] + HY[2] * 0.08); tint(R.seg('cyl', MAT.rubber, q, q2, 0.019, false), [0.07, 0.07, 0.07]);
    // the pilot lamp on top: a chrome bezel and a coloured dome
    rod(-0.17, H / 2, 0.12, -0.17, H / 2 + 0.025, 0.12, MAT.steel, 0.032, [0.85, 0.85, 0.88]);
    const lp = put('sphereLow', MAT.screen, -0.17, H / 2 + 0.03, 0.12, 0.05, 0.04, 0.05);
    if (lp) { if (live) { lp.emis[1] = 2.0; lp.emis[0] = 0.2; } else { const b = Math.sin(t * 5) > 0 ? 2.2 : 0.4; lp.emis[0] = b; lp.emis[1] = 0.08; } }
  }
};

const Chapter = {
  cars: [], ride: null, prompt: '', tmp: V3.create(), tmp2: V3.create(),

  // ---------------------------------------------------------------- the levels' shells and their lifts
  build(L) {
    this.cars.length = 0;
    CHAPTER_LEVELS.forEach((lv, i) => {
      if (lv.box) {
        const [x0, z0, x1, z1, h] = lv.box;
        L.sector(i, lv.name, x0, z0, x1, z1, h);
        // (A Better Place builds its own cave and village; the rest get a plain room to build in)
        if (i === BP_S) BetterPlace.build(L); else this.shell(L, i, lv);
      }
      if (lv.arrive) this.car(L, i, lv.arrive, 'arrive');
      if (lv.exit) { const c = this.car(L, i, lv.exit, 'exit'); if (lv.fuse) this.liftFuse(L, i, c, lv.fuse); }
    });
    CableCar.build(L);
  },
  // each level's room, its lights and a vent for anything that crawls (the levels' own content goes on top)
  shell(L, S, lv) {
    const [x0, z0, x1, z1, h] = lv.box, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    const look = [
      null,
      // A BETTER PLACE: polished boards, cream walls, a warm lounge light
      [MAT.wood, MAT.paint, MAT.paintMetal, SURFACE.WOOD, [1.0, 0.86, 0.68]],
      // THE PRODUCTION FLOOR: concrete, rusted plate, a steel roof; sodium-orange work lamps
      [MAT.concrete, MAT.rustIron, MAT.steel, SURFACE.CONCRETE, [1.0, 0.72, 0.42]],
      // THE LOWER LAB CORRIDORS: concrete under white tile; cold strip light
      [MAT.concrete, MAT.porcelain, MAT.concrete, SURFACE.CONCRETE, [0.78, 0.92, 1.0]],
      // THE CORE REACTOR: grating over the drop, bare concrete, a steel roof far above
      [MAT.grating, MAT.concrete, MAT.steel, SURFACE.METAL, [0.7, 0.95, 0.85]],
      // SUNNYSIDE HOME: boards and painted walls under the dome
      [MAT.wood, MAT.paint, MAT.steel, SURFACE.WOOD, [1.0, 0.9, 0.75]]
    ][S];
    L.room(S, x0, z0, x1, z1, h, look[0], look[1], look[2], lv.openings || {}, look[3]);
    // the lights: a grid of them across the ceiling, hung a little below it
    const nx = Math.max(1, Math.round((x1 - x0) / 14)), nz = Math.max(1, Math.round((z1 - z0) / 14)), ly = lv.lightY || Math.min(h - 0.4, 7);
    if (lv.lights !== false) for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) {
      const x = x0 + (x1 - x0) * (i + 0.5) / nx, z = z0 + (z1 - z0) * (k + 0.5) / nz;
      L.light(S, x, ly, z, look[4], 2.6, 12, 0, h > 8 ? 'cage' : 'none', 0.3);
    }
    L.vent(S, x1 - 0.02, 0.7, cz + 4, -1, 0);
    L.vent(S, x0 + 0.02, 0.7, cz - 4, 1, 0);
    L.emergency(S, cx, Math.min(h - 0.5, 3.6), z0 + 0.4);
    Layouts.build(L, S);
  },
  // a freight lift car against a wall: three steel walls, a roof with its lamp, a grating floor, and the gate
  // side open (the gate itself is drawn: it concertinas shut for the ride)
  car(L, S, spec, kind) {
    const [x0, z0, x1, z1] = spec.car, g = spec.gate, W = CAR_W, H = CAR_H, ns = g === 'n' || g === 's';
    if (ns) {
      L.solid(S, x0, 0, z0, x0 + W, H, z1, MAT.steel, SURFACE.METAL);
      L.solid(S, x1 - W, 0, z0, x1, H, z1, MAT.steel, SURFACE.METAL);
      const bz = g === 'n' ? z1 - W : z0;
      L.solid(S, x0 + W, 0, bz, x1 - W, H, bz + W, MAT.steel, SURFACE.METAL);
      const hz = g === 'n' ? z0 : z1 - 0.14;
      L.geom(S, x0 + W, CAR_GATE, hz, x1 - W, H, hz + 0.14, MAT.hazard);
    } else {
      L.solid(S, x0, 0, z0, x1, H, z0 + W, MAT.steel, SURFACE.METAL);
      L.solid(S, x0, 0, z1 - W, x1, H, z1, MAT.steel, SURFACE.METAL);
      const bx = g === 'w' ? x1 - W : x0;
      L.solid(S, bx, 0, z0 + W, bx + W, H, z1 - W, MAT.steel, SURFACE.METAL);
      const hx = g === 'w' ? x0 : x1 - 0.14;
      L.geom(S, hx, CAR_GATE, z0 + W, hx + 0.14, H, z1 - W, MAT.hazard);
    }
    L.geom(S, x0, H, z0, x1, H + 0.12, z1, MAT.steel);
    L.geom(S, x0 + W, 0, z0 + W, x1 - W, 0.02, z1 - W, MAT.grating);
    // a rib round the inside at hand height, and a kick plate
    for (const [y0, y1, m] of [[1.0, 1.08, MAT.rustIron], [0, 0.3, MAT.hazard]]) {
      if (ns) { L.geom(S, x0 + W, y0, z0, x0 + W + 0.03, y1, z1, m); L.geom(S, x1 - W - 0.03, y0, z0, x1 - W, y1, z1, m); }
      else { L.geom(S, x0, y0, z0 + W, x1, y1, z0 + W + 0.03, m); L.geom(S, x0, y0, z1 - W - 0.03, x1, y1, z1 - W, m); }
    }
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    L.light(S, cx, H - 0.25, cz, [1.0, 0.82, 0.55], 1.4, 4.5, 0, 'cage', 0.25);
    // the gate's line across the opening (just inside), and the call panel on the flank beside it
    const a = V3.create(), b = V3.create(), lamp = V3.create(), ln = V3.create();
    if (g === 'n') { V3.set(a, x0 + W, 0, z0 + 0.07); V3.set(b, x1 - W, 0, z0 + 0.07); V3.set(lamp, x1 - W - 0.01, 1.45, z0 + 0.4); V3.set(ln, -1, 0, 0); }
    if (g === 's') { V3.set(a, x0 + W, 0, z1 - 0.07); V3.set(b, x1 - W, 0, z1 - 0.07); V3.set(lamp, x1 - W - 0.01, 1.45, z1 - 0.4); V3.set(ln, -1, 0, 0); }
    if (g === 'w') { V3.set(a, x0 + 0.07, 0, z0 + W); V3.set(b, x0 + 0.07, 0, z1 - W); V3.set(lamp, x0 + 0.4, 1.45, z1 - W - 0.01); V3.set(ln, 0, 0, -1); }
    if (g === 'e') { V3.set(a, x1 - 0.07, 0, z0 + W); V3.set(b, x1 - 0.07, 0, z1 - W); V3.set(lamp, x1 - 0.4, 1.45, z1 - W - 0.01); V3.set(ln, 0, 0, -1); }
    const c = { sector: S, kind, box: spec.car, gate: g, a, b, lamp, ln, open: 1, target: 1 };
    this.cars.push(c);
    return c;
  },
  // the lift's breaker: a fuse box on the end wall just past the car's flank, and a live power node further along
  // the same wall. Empty until you bring the floor's lift fuse; then run a cable from the node to it.
  liftFuse(L, S, c, key) {
    const [x0, z0, x1] = c.box;
    c.fuse = L.receptacle(S, x1 + 1.1, 1.5, z0 + 0.05, 0, 1, true, [], 'LIFT_FUSE:' + S, 'LIFT BREAKER');
    c.fuse.needKey = key;
    c.node = L.powerSource(S, x1 + 6, 1.5, z0 + 0.02, 0, 1);
  },
  carOf(stage, kind) { return this.cars.find(c => c.sector === stage && c.kind === kind) || null; },
  inCar(c, p) { const B = c.box; return p[0] > B[0] + 0.2 && p[0] < B[2] - 0.2 && p[2] > B[1] + 0.2 && p[2] < B[3] - 0.2; },

  // ---------------------------------------------------------------- the ride
  riding() { return !!this.ride; },
  use(use) {
    this.prompt = '';
    if (this.ride || !Game.isGameplay()) return;
    if (CableCar.use(use)) return;
    const c = this.carOf(Game.stage, 'exit');
    if (!c || Streaming.current !== c.sector || !this.inCar(c, Player.body.pos)) return;
    if ((c.sector === BP_S && !BetterPlace.liftReady()) || (c.fuse && !c.fuse.powered)) { this.prompt = 'THE LIFT HAS NO POWER - ITS BREAKER IS EMPTY'; return; }
    this.prompt = '[E] TAKE THE FREIGHT LIFT UP';
    if (use) this.go(c);
  },
  go(c) {
    this.ride = { t: 0, from: c, to: Game.stage + 1 };
    GrabPack.reset();
    c.target = 0;
    sfx('lever', c.lamp); sfx('doorStart', this.gateMid(c, this.tmp));
  },
  gateMid(c, o) { return V3.set(o, (c.a[0] + c.b[0]) / 2, 1.5, (c.a[2] + c.b[2]) / 2); },
  update(dt) {
    for (const c of this.cars) c.open = damp(c.open, c.target, 2.6, dt);
    CableCar.update(dt);
    BetterPlace.update(dt);
    // off the cable car and in through the doorway: that is the arrival at A Better Place
    if (Game.stage === 0 && Game.isGameplay() && Streaming.current === 1) this.walkIn(1);
    const R = this.ride;
    if (!R) return;
    const t0 = R.t; R.t += dt;
    const t = R.t, at = k => t0 < k && t >= k;
    if (at(0.8)) { sfx('doorStop', this.gateMid(R.from, this.tmp)); sfx('clamp', Player.body.pos); }
    if (at(1.0)) { sfx('grind', Player.body.pos); sfx('piston', Player.body.pos); }
    // the car lurches off; the light goes as it rides up the dark shaft
    if (t > 1.0 && t < 2.4) { Player.addTrauma(dt * 0.45); Game.fadeIn = Math.max(Game.fadeIn, smoothstep(1.1, 2.1, t)); }
    if (t >= 2.1 && t < 2.6) Game.fadeIn = 1;
    if (at(2.4)) this.arrive(R.to);
    if (at(2.9)) { const c = this.carOf(R.to, 'arrive'); if (c) { c.target = 1; sfx('doorStart', this.gateMid(c, this.tmp)); } }
    if (t > 3.6) this.ride = null;
  },
  // out of the car on the next level: the checkpoint, the objective, the level's name across the screen
  arrive(st) {
    const lv = CHAPTER_LEVELS[st];
    if (!lv) return;
    Monster.reset(); GrabPack.reset();
    Game.stage = st;
    const c = this.carOf(st, 'arrive'); if (c) { c.open = 0; c.target = 0; }
    const P = CHECKPOINT_POSES[st]; V3.set(this.tmp, P.pos[0], 0, P.pos[2]); Player.reset(this.tmp, P.yaw);
    Streaming.update(Player.body.pos);
    sfx('clamp', Player.body.pos);
    UI.setObjective(OBJECTIVES[st]); Game.saveCheckpoint(st);
    UI.showAreaTitle(lv.name);
  },
  // arriving on foot (no ride, no teleport): the checkpoint, the objective, the level's name across the screen
  walkIn(st) {
    const lv = CHAPTER_LEVELS[st];
    if (!lv) return;
    Game.stage = st;
    UI.setObjective(OBJECTIVES[st]); Game.saveCheckpoint(st);
    UI.showAreaTitle(lv.name);
  },
  // skipping the ride: straight out on the next level
  skip() {
    const R = this.ride; if (!R) return;
    if (R.t < 2.4) this.arrive(R.to);
    const c = this.carOf(R.to, 'arrive'); if (c) c.target = 1;
    this.ride = null; Game.fadeIn = 1;
  },
  reset() { this.ride = null; this.prompt = ''; for (const c of this.cars) { c.open = 1; c.target = 1; } CableCar.reset(); BetterPlace.reset(); },
  // a level's own actions (its gates, panels and lifts)
  action(id) {
    if (id.indexOf('LIFT_FUSE:') === 0) {
      const S = +id.slice(10), lv = CHAPTER_LEVELS[S];
      Dialogue.say('THIMBLE', ['Lights! The lift\'s got its juice back, bud. Let\'s get out of here.', 'That\'s the breaker! Hear it hum? Lift\'s live.', 'Power\'s on. Up we go, before something down here notices.'][(S - 2) % 3]);
      UI.setObjective(lv.name + '. The lift has power. Ride it up.');
      return true;
    }
    return BetterPlace.action(id);
  },

  // ---------------------------------------------------------------- drawing: the gates and the call panels
  submit(vis) {
    CableCar.submit(vis);
    BetterPlace.submit(vis);
    const R = RenderQueue, t = Game.time, e = Player.eyePos;
    for (const c of this.cars) {
      if (!vis[c.sector] || Math.hypot(c.lamp[0] - e[0], c.lamp[2] - e[2]) > 30) continue;
      // the collapsible gate: steel uprights, crossed lattice between them in three tiers, a track along the top;
      // open, it is folded up against one side of the car
      const N = 14, ax = c.a[0], az = c.a[2], dx = c.b[0] - ax, dz = c.b[2] - az, squeeze = 1 - c.open * 0.9;
      const P = this.tmp, Q = this.tmp2;
      for (let i = 0; i <= N; i++) {
        const u = (i / N) * squeeze;
        const it = R.trs('box', MAT.steel, ax + dx * u, CAR_GATE / 2, az + dz * u, 0, 0, 0, 0.03, CAR_GATE - 0.04, 0.03, false);
        if (it) it.tint[0] = it.tint[1] = it.tint[2] = 0.55;
        if (i === N) break;
        const u1 = ((i + 1) / N) * squeeze;
        for (let k = 0; k < 3; k++) {
          const y0 = 0.08 + k * 0.96, y1 = y0 + 0.96;
          V3.set(P, ax + dx * u, y0, az + dz * u); V3.set(Q, ax + dx * u1, y1, az + dz * u1);
          const s1 = R.seg('box', MAT.steel, P, Q, 0.012, false); if (s1) s1.tint[0] = s1.tint[1] = s1.tint[2] = 0.45;
          V3.set(P, ax + dx * u, y1, az + dz * u); V3.set(Q, ax + dx * u1, y0, az + dz * u1);
          const s2 = R.seg('box', MAT.steel, P, Q, 0.012, false); if (s2) s2.tint[0] = s2.tint[1] = s2.tint[2] = 0.45;
        }
      }
      V3.set(P, ax, CAR_GATE - 0.02, az); V3.set(Q, ax + dx, CAR_GATE - 0.02, az + dz); R.segBox(MAT.rustIron, P, Q, 0.035);
      // the call panel: a steel box with a big lamp (green: ready; amber: riding; dim: no lift from here)
      const L = c.lamp, n = c.ln, yaw = Math.atan2(n[0], n[2]);
      R.trs('box', MAT.paintMetal, L[0] + n[0] * 0.03, L[1], L[2] + n[2] * 0.03, yaw, 0, 0, 0.22, 0.34, 0.06);
      const lp = R.trs('sphereLow', MAT.screen, L[0] + n[0] * 0.07, L[1] + 0.07, L[2] + n[2] * 0.07, yaw, 0, 0, 0.05, 0.05, 0.03, false);
      if (lp) {
        const live = c.kind === 'exit' && c.sector === Game.stage, ride = this.ride && (this.ride.from === c || this.carOf(this.ride.to, 'arrive') === c);
        const k = ride ? (Math.sin(t * 9) > 0 ? 1.8 : 0.5) : live ? 1.2 + 0.3 * Math.sin(t * 3) : 0.15;
        lp.emis[0] = ride ? 1.6 * k : 0.25 * k; lp.emis[1] = ride ? 0.9 * k : 1.4 * k; lp.emis[2] = 0.15 * k;
      }
      const bt = R.trs('cyl', MAT.rubber, L[0] + n[0] * 0.07, L[1] - 0.08, L[2] + n[2] * 0.07, yaw, Math.PI / 2, 0, 0.04, 0.02, 0.04, false);
      if (bt) { bt.tint[0] = 0.8; bt.tint[1] = 0.12; bt.tint[2] = 0.1; }
    }
  }
};
