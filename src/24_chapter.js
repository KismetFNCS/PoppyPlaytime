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
// the ride's beats (seconds): the car moves off, the levels swap over (halfway), it stops, the gates open, done;
// its top speed (m/s); the passing landing's place (a fraction of the way) and its lamp's height above the sill
const CAR_UP = V3.create(0, 1, 0);
const RIDE = { go: 1.1, swap: 3.9, stop: 6.6, open: 6.95, end: 8.0, v: 4.2, mid: 0.5, landY: 3.35 };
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
    arrive: { car: [-16.5, -342.6, -13.5, -340], gate: 'n' }, exit: null, openings: { e: [[-371.4, -367.4, 3.4]] } }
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
      // THE PRODUCTION FLOOR: a stained slab, sooty brick with corrugated sheet above it; sodium-orange work lamps
      [MAT.slab, [MAT.brick, MAT.corrug, 6, MAT.rustIron], MAT.steel, SURFACE.CONCRETE, [1.0, 0.76, 0.48]],
      // THE LOWER LAB CORRIDORS: linoleum, white tile to head height and damp plaster over it; cold strip light
      [MAT.lino, [MAT.tileWhite, MAT.plaster, 2.2, MAT.steel], MAT.concrete, SURFACE.CONCRETE, [0.78, 0.92, 1.0]],
      // THE CORE REACTOR: a poured slab, concrete walls sheeted from seven metres up, a steel roof far above
      [MAT.slab, [MAT.concrete, MAT.corrug, 7, MAT.rustIron], MAT.steel, SURFACE.METAL, [0.8, 0.95, 0.88]],
      // SUNNYSIDE HOME: boards, a mint dado and cream plaster under the dome
      [MAT.wood, [MAT.toyMint, MAT.plaster, 1.3, MAT.clothCream], MAT.steel, SURFACE.WOOD, [1.0, 0.9, 0.75]]
    ][S], [pow, reach] = [[], [], [11.5, 18], [4.2, 13], [19, 25], []][S];
    L.room(S, x0, z0, x1, z1, h, look[0], look[1], look[2], lv.openings || {}, look[3]);
    // the lights: a grid of them across the ceiling, hung a little below it
    const nx = Math.max(1, Math.round((x1 - x0) / 14)), nz = Math.max(1, Math.round((z1 - z0) / 14)), ly = lv.lightY || Math.min(h - 0.4, 7);
    if (lv.lights !== false) for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) {
      const x = x0 + (x1 - x0) * (i + 0.5) / nx, z = z0 + (z1 - z0) * (k + 0.5) / nz;
      L.light(S, x, ly, z, look[4], pow, reach, 0, h > 8 ? 'cage' : 'none', 0.3).grid = true;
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
    const lamp0 = L.light(S, cx, H - 0.25, cz, [1.0, 0.82, 0.55], 1.4, 4.5, 0, 'cage', 0.25);
    // (the shaft lamp: a landing's light sliding past the gate while the car rides; dark at rest)
    const shaft = L.light(S, cx, 1.5, cz, [1.0, 0.62, 0.3], 0, 5.5, 0, 'none', 0.15);
    // the gate's line across the opening (just inside), and the call panel on the flank beside it
    const a = V3.create(), b = V3.create(), lamp = V3.create(), ln = V3.create();
    if (g === 'n') { V3.set(a, x0 + W, 0, z0 + 0.07); V3.set(b, x1 - W, 0, z0 + 0.07); V3.set(lamp, x1 - W - 0.01, 1.45, z0 + 0.4); V3.set(ln, -1, 0, 0); }
    if (g === 's') { V3.set(a, x0 + W, 0, z1 - 0.07); V3.set(b, x1 - W, 0, z1 - 0.07); V3.set(lamp, x0 + W + 0.01, 1.45, z1 - 0.4); V3.set(ln, 1, 0, 0); }
    if (g === 'w') { V3.set(a, x0 + 0.07, 0, z0 + W); V3.set(b, x0 + 0.07, 0, z1 - W); V3.set(lamp, x0 + 0.4, 1.45, z0 + W + 0.01); V3.set(ln, 0, 0, 1); }
    if (g === 'e') { V3.set(a, x1 - 0.07, 0, z0 + W); V3.set(b, x1 - 0.07, 0, z1 - W); V3.set(lamp, x1 - 0.4, 1.45, z1 - W - 0.01); V3.set(ln, 0, 0, -1); }
    // the car's own frame: out through the gate, and right for someone facing out of it (the ride carries you from
    // one car to the next in this frame, so the swap between levels can't be seen)
    const out = V3.create(g === 'w' ? -1 : g === 'e' ? 1 : 0, 0, g === 'n' ? -1 : g === 's' ? 1 : 0), right = V3.create(-out[2], 0, out[0]);
    const mid = V3.create((a[0] + b[0]) / 2, 0, (a[2] + b[2]) / 2), ctr = V3.create(cx, 0, cz);
    const c = { sector: S, kind, box: spec.car, gate: g, a, b, lamp, ln, open: 1, target: 1, out, right, mid, ctr, lamp0, shaft, W: ns ? x1 - x0 : z1 - z0 };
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
    if (typeof Reactor !== 'undefined' && c.sector === REACTOR.S && Reactor.blocks()) { this.prompt = 'NOT YET - HARLAN IS WAITING ON YOU IN THE TRANSFER BAY'; return; }
    if (typeof LowerLab !== 'undefined' && c.sector === LAB.S && LowerLab.blocks()) { this.prompt = LowerLab.st >= 7 ? 'NOT YET - THE TEST CAPSULE IS WAITING' : 'NOT YET - SOMEBODY IS TALKING IN OBSERVATION'; return; }
    this.prompt = '[E] TAKE THE FREIGHT LIFT ' + (this.liftUp(c.sector) ? 'UP' : 'DOWN');
    if (use) this.go(c);
  },
  // out of the village cavern the lift climbs to the factory floor; from there every ride goes deeper
  liftUp(S) { return S === BP_S; },
  // THE RIDE (no cut to black): the car's lattice gate and the landing's roller shutter close, the car lurches off
  // and rides the shaft - beams and a lit landing sliding past the gate - and halfway down, behind a flicker of the
  // car's lamp, you are carried into the matching car on the next level (same spot, same way round). The next
  // landing slides into place, the car settles, the shutter rolls up and the gate folds open.
  go(c) {
    const to = this.carOf(Game.stage + 1, 'arrive');
    this.ride = { t: 0, from: c, to: Game.stage + 1, car: c, toCar: to, dir: this.liftUp(c.sector) ? 1 : -1, s: 0, swapped: false };
    GrabPack.reset();
    this.boardFriend(c);
    c.target = 0;
    sfx('lever', c.lamp); sfx('doorStart', this.gateMid(c, this.tmp));
  },
  // Mr. Morsel never misses the lift: wherever he had got to, he is in the car with you when the gate shuts (nipping in
  // at the last second, in the back corner across from you)
  boardFriend(c) {
    const P = typeof Cast !== 'undefined' && Cast.plush, b = Player.body.pos;
    if (!P || P.hidden && P.mode !== 'OPEN' || !(P.mode === 'FOLLOW' || Buddy.owns(P.mode)) || Math.hypot(P.pos[0] - b[0], P.pos[2] - b[2]) > 70) return;
    Buddy.end(P, true);
    if (this.inCar(c, P.pos)) return;
    const B = c.box, m = 0.62;
    V3.set(P.pos, b[0] > (B[0] + B[2]) / 2 ? B[0] + m : B[2] - m, b[1], b[2] > (B[1] + B[3]) / 2 ? B[1] + m : B[3] - m);
    P.vy = 0; P.yaw = Math.atan2(-(b[0] - P.pos[0]), -(b[2] - P.pos[2])); P.sector = Level.sectorAt(P.pos[0], P.pos[2]); Walker.forget(P);
  },
  gateMid(c, o) { return V3.set(o, (c.a[0] + c.b[0]) / 2, 1.5, (c.a[2] + c.b[2]) / 2); },
  // how far down (or up) the shaft the car has come: speeds up over a second, rides, slows over the last second
  rideS(t) {
    const V = RIDE.v, a = RIDE.go, b = RIDE.stop;
    if (t <= a) return 0;
    if (t < a + 1) { const u = t - a; return V * u * u / 2; }
    if (t < b - 1) return V / 2 + V * (t - a - 1);
    const u = Math.min(1, t - (b - 1)); return V / 2 + V * (b - a - 2) + V * (u - u * u / 2);
  },
  update(dt) {
    for (const c of this.cars) c.open = damp(c.open, c.target, 2.6, dt);
    CableCar.update(dt);
    BetterPlace.update(dt);
    // off the cable car and in through the doorway: that is the arrival at A Better Place
    if (Game.stage === 0 && Game.isGameplay() && Streaming.current === 1) this.walkIn(1);
    const R = this.ride;
    if (!R) return;
    const t0 = R.t; R.t += dt;
    const t = R.t, at = k => t0 < k && t >= k, P = Player.body.pos, T = RIDE;
    R.s = this.rideS(t);
    if (at(0.8)) { sfx('doorStop', this.gateMid(R.car, this.tmp)); sfx('clamp', P); }
    // the car lurches off; it hums and shivers on its rails; brakes; a clank as it settles
    if (at(T.go)) { sfx('grind', P); sfx('piston', P); Player.addTrauma(0.22); }
    if (t > T.go && t < T.stop) { Player.addTrauma(dt * 0.1); if (Math.floor(t / 1.35) !== Math.floor(t0 / 1.35)) sfx('creak', P); }
    if (at(T.swap - 0.12)) { sfx('relay', P); sfx('clamp', P); }
    if (at(T.swap) && !R.swapped) this.swap(R);
    if (at(T.stop - 0.7)) sfx('grind', P);
    if (at(T.stop)) { sfx('clamp', P); sfx('metalHit', P); Player.addTrauma(0.28); }
    // the car's lamp dips as it passes the floor between (that is when the levels change over)
    const dip = Math.abs(t - T.swap) < 0.2 ? 0.2 + 0.25 * Math.abs(Math.sin(t * 60)) : 1;
    for (const c of [R.from, R.toCar]) if (c) c.lamp0.base = 1.4 * dip;
    // the shaft lamp: the passing landing's light, sliding past the gate
    const c = R.swapped ? R.toCar : R.car;
    if (c) {
      const y = T.landY + T.mid * R.dir * this.rideD() - R.dir * R.s;
      const k = clamp(1 - Math.abs(y - 1.6) / 6, 0, 1);
      V3.set(c.shaft.pos, c.mid[0] + c.out[0] * 0.55, y, c.mid[2] + c.out[2] * 0.55);
      c.shaft.base = 2.4 * k * k;
    }
    if (at(T.open)) { const g = R.swapped ? R.toCar : null; if (g) { g.target = 1; sfx('doorStart', this.gateMid(g, this.tmp)); } else if (!R.swapped) this.arriveOld(R); }
    if (at(T.open + 0.3) && R.swapped) UI.showAreaTitle(CHAPTER_LEVELS[R.to].name);
    if (at(T.open + 0.9) && R.toCar) sfx('doorStop', this.gateMid(R.toCar, this.tmp));
    if (t > T.end) { for (const c of this.cars) { c.shaft.base = 0; c.lamp0.base = 1.4; } this.ride = null; }
  },
  rideD() { return this.rideS(RIDE.stop + 1); },
  // the swap: from one car into the matching car on the next level, the same place in it and facing the same way
  // relative to its gate (Mr. Morsel too, if he rode with you)
  swap(R) {
    const A = R.car, B = R.toCar, st = R.to, lv = CHAPTER_LEVELS[st];
    R.swapped = true;
    if (!B || !lv) { this.arrive(st); return; }
    const move = (p, o) => {
      const dx = p[0] - A.ctr[0], dz = p[2] - A.ctr[2], u = dx * A.right[0] + dz * A.right[2], v = dx * A.out[0] + dz * A.out[2];
      return V3.set(o, B.ctr[0] + B.right[0] * u + B.out[0] * v, p[1], B.ctr[2] + B.right[2] * u + B.out[2] * v);
    };
    const turn = Math.atan2(-B.out[0], -B.out[2]) - Math.atan2(-A.out[0], -A.out[2]);
    const pl = typeof Cast !== 'undefined' ? Cast.plush : null, withMe = pl && !pl.hidden && this.inCar(A, pl.pos);
    if (withMe) { move(pl.pos, this.tmp2); V3.copy(pl.pos, this.tmp2); pl.yaw += turn; pl.vy = 0; }
    Monster.reset();
    Game.stage = st;
    B.open = 0; B.target = 0;
    move(Player.body.pos, this.tmp); V3.copy(Player.body.pos, this.tmp); V3.set(Player.body.vel, 0, 0, 0);
    Player.yaw = wrapAngle(Player.yaw + turn); Player.updateCamera(0);
    if (typeof Companion !== 'undefined') { Companion.count = 0; Companion.head = 0; Companion.record(true); }
    Streaming.update(Player.body.pos);
    UI.setObjective(OBJECTIVES[st]); Game.saveCheckpoint(st);
  },
  // (a level with no car to ride into: the old way, straight out on the next level)
  arriveOld(R) { this.arrive(R.to); const c = this.carOf(R.to, 'arrive'); if (c) c.target = 1; },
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
    if (!R.swapped) { R.swapped = true; this.arrive(R.to); }
    const c = this.carOf(R.to, 'arrive'); if (c) c.target = 1;
    for (const k of this.cars) { k.shaft.base = 0; k.lamp0.base = 1.4; }
    this.ride = null; Game.fadeIn = 1;
  },
  reset() { this.ride = null; this.prompt = ''; for (const c of this.cars) { c.open = 1; c.target = 1; c.shaft.base = 0; c.lamp0.base = 1.4; } CableCar.reset(); BetterPlace.reset(); },
  // a level's own actions (its gates, panels and lifts)
  action(id) {
    if (typeof Reactor !== 'undefined' && Reactor.action(id)) return true;
    if (typeof LowerLab !== 'undefined' && LowerLab.action(id)) return true;
    if (typeof Escape !== 'undefined' && Escape.action(id)) return true;
    if (id.indexOf('LIFT_FUSE:') === 0) {
      const S = +id.slice(10), lv = CHAPTER_LEVELS[S];
      Dialogue.say('THIMBLE', ['Lights! The lift\'s got its juice back, bud. Let\'s get out of here.', 'That\'s the breaker! Hear it hum? Lift\'s live.', 'Power\'s on. Up we go, before something down here notices.'][(S - 2) % 3]);
      UI.setObjective(lv.name + '. The lift has power. Ride it up.');
      return true;
    }
    return BetterPlace.action(id);
  },

  // ---------------------------------------------------------------- drawing: the gates and the call panels
  // a box in a car's own frame: u across the opening (to the right facing out), y up, v out through the gate from
  // the gate line; sizes the same way; k: a grey tint (-1 keeps the material's own colour)
  carBox(R, c, mat, u, y, v, su, sy, sv, k) {
    const m = c.mid, X = c.right, Z = this.inn || (this.inn = V3.create());
    V3.scale(Z, c.out, -1);
    V3.set(this.tmp, m[0] + X[0] * u + c.out[0] * v, y, m[2] + X[2] * u + c.out[2] * v);
    const it = R.push('box', mat, false);
    if (!it) return null;
    basisMatrix(it.model, this.tmp, X, CAR_UP, Z, su, sy, sv);
    if (k >= 0) { it.tint[0] = k; it.tint[1] = k; it.tint[2] = k * 1.03; }
    return it;
  },
  // THE SHAFT, seen through the closed gate while the car rides: a concrete wall a hand's breadth beyond the sill,
  // with steel beams across it every few metres and three landings - the one you left, one between and the one
  // you arrive at - each a roller shutter in its opening (the first rolls down as you leave, the last rolls up as
  // you arrive). Everything is drawn in the car's frame, scrolled by how far the car has come; only the strip you
  // can see through the gate (sill to header) is drawn.
  drawShaft(R, Rd, t) {
    const c = Rd.swapped ? Rd.toCar : Rd.car;
    if (!c) return;
    const T = RIDE, D = this.rideD(), dir = Rd.dir, s = Rd.s, Y0 = 0, Y1 = 3.45, OPEN = 3.1, hw = c.W / 2 - CAR_W;
    const lands = [
      { y: 0 - dir * s, k: smoothstep(0.15, 0.85, t) },
      { y: dir * D * T.mid - dir * s, k: 1, lamp: true },
      { y: dir * D - dir * s, k: 1 - smoothstep(T.stop + 0.1, T.open + 0.6, t) }
    ];
    // the wall: the visible strip less the landings' openings
    let spans = [[Y0, Y1]];
    for (const L of lands) {
      const a = L.y, b = L.y + OPEN, next = [];
      for (const [p, q] of spans) { if (b <= p || a >= q) next.push([p, q]); else { if (a > p) next.push([p, a]); if (b < q) next.push([b, q]); } }
      spans = next;
    }
    for (const [p, q] of spans) if (q - p > 0.01) this.carBox(R, c, MAT.concrete, 0, (p + q) / 2, 0.43, c.W + 0.4, q - p, 0.16, 0.3);
    // the beams (none across a landing)
    const B = 2.4, j0 = Math.floor((Math.min(0, dir * D) - 4) / B), j1 = Math.ceil((Math.max(0, dir * D) + 4) / B);
    for (let j = j0; j <= j1; j++) {
      const H = j * B + 1.2, y = H - dir * s;
      if (y < Y0 - 0.1 || y > Y1 + 0.1 || lands.some(L => y > L.y - 0.3 && y < L.y + OPEN + 0.3)) continue;
      this.carBox(R, c, MAT.rustIron, 0, y, 0.3, c.W + 0.4, 0.16, 0.1, 0.55);
      this.carBox(R, c, MAT.steel, 0, y + 0.1, 0.33, c.W + 0.4, 0.03, 0.14, 0.4);
    }
    // the landings: a striped header over the opening, the shutter's slats down to where it has rolled, its lamp
    for (const L of lands) {
      if (L.y > Y1 + 0.5 || L.y + OPEN + 0.4 < Y0) continue;
      const hy = L.y + OPEN + 0.12;
      if (hy > Y0 && hy < Y1 + 0.2) this.carBox(R, c, MAT.hazard, 0, hy, 0.36, c.W + 0.3, 0.24, 0.12, -1);
      const bottom = L.y + OPEN * (1 - L.k);
      for (let y = L.y + OPEN - 0.06; y > bottom - 0.001; y -= 0.13) {
        if (y < Y0 + 0.05 || y > Y1) continue;
        this.carBox(R, c, MAT.steel, 0, y, 0.31, 2 * hw + 0.1, 0.11, 0.03, 0.42);
        this.carBox(R, c, MAT.steel, 0, y - 0.058, 0.3, 2 * hw + 0.1, 0.012, 0.035, 0.22);
      }
      if (L.k > 0.02 && bottom > Y0 && bottom < Y1) this.carBox(R, c, MAT.rustIron, 0, bottom + 0.03, 0.3, 2 * hw + 0.14, 0.06, 0.05, 0.5);
      if (L.lamp) {
        const ly = L.y + OPEN + 0.32;
        if (ly > Y0 && ly < Y1 + 0.3) {
          const m = c.mid, X = c.right, u = hw - 0.4;
          const b = R.trs('sphereLow', MAT.lens, m[0] + X[0] * u + c.out[0] * 0.26, ly, m[2] + X[2] * u + c.out[2] * 0.26, 0, 0, 0, 0.07, 0.07, 0.07, false);
          if (b) { b.emis[0] = 2.6; b.emis[1] = 1.5; b.emis[2] = 0.5; }
          this.carBox(R, c, MAT.rustIron, u, ly + 0.09, 0.3, 0.2, 0.03, 0.14, 0.4);
        }
      }
    }
  },
  submit(vis) {
    CableCar.submit(vis);
    BetterPlace.submit(vis);
    const R = RenderQueue, t = Game.time, e = Player.eyePos;
    if (this.ride) this.drawShaft(R, this.ride, t);
    for (const c of this.cars) {
      if (!vis[c.sector] || Math.hypot(c.lamp[0] - e[0], c.lamp[2] - e[2]) > 30) continue;
      // the landing's frame round the gate: a steel sill out to the shaft line, a post each side, a striped header
      const hw = c.W / 2;
      this.carBox(R, c, MAT.steel, 0, 0.02, 0.205, c.W + 0.1, 0.04, 0.27, 0.42);
      for (const sd of [-1, 1]) this.carBox(R, c, MAT.steel, sd * (hw + 0.02), 1.72, 0.205, 0.2, 3.44, 0.27, 0.34);
      this.carBox(R, c, MAT.hazard, 0, 3.24, 0.205, c.W + 0.24, 0.42, 0.27, -1);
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
