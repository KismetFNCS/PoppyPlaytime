// =====================================================================================
// PROPS built to the player's reference sheets (procedural, no model files):
//   HAND SCANNER   a warm-grey steel cabinet: a deep header box on top with a dot-matrix LED sign (SCANNING in
//                  the hand's colour, VERIFIED in green, ERROR! in red), two bent steel straps holding it to
//                  the body, a big square dot-grid screen (the glowing hand outline with its circuit lines while
//                  it reads, a green ":)" once it lets you through, a red X on the wrong hand), and along the
//                  foot a red rocker switch, a printed instruction label and a key lock.
//   CONDUIT BEACON the chamfered hazard plate: mustard yellow with worn white diagonal stripes, white arrow
//                  marks and screw holes, a dark recess, and in it the round core - three rounded pads in the
//                  element's colour between steel spokes, a steel ring round the emblem (a smiling snowflake,
//                  flame or bolt), and three stubby pipe nubs.
//   POWER TERMINAL the same plate with pale cyan pads and a hazard-striped ring round a red lamp that turns
//                  green once its cell is in.
//   LEVER          a steel housing with a red CLOSE sign and an up arrow on its drum, a bent steel U-frame and a
//                  ribbed red rubber grip.
// =====================================================================================
const PROP_FONT = {
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'], C: ['01110', '10001', '10000', '10000', '10000', '10001', '01110'],
  D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'], E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  F: ['11111', '10000', '10000', '11110', '10000', '10000', '10000'], G: ['01110', '10001', '10000', '10111', '10001', '10001', '01111'],
  I: ['01110', '00100', '00100', '00100', '00100', '00100', '01110'], N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'], R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'], V: ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
  Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'], '!': ['00100', '00100', '00100', '00100', '00100', '00000', '00100'],
  ' ': ['00000', '00000', '00000', '00000', '00000', '00000', '00000']
};
// Source: [ASSUMED] scanner LED colours: red rgb(255,52,40) (#ff3428), blue rgb(70,140,255) (#468cff), green
// rgb(90,255,120) (#5aff78); beacon plate mustard rgb(190,160,74) (#bea04a), worn stripe rgb(214,214,204)
// (#d6d6cc); recess rgb(36,40,40) (#242828)
const PROP_RGB = { red: [255, 52, 40], blue: [70, 140, 255], green: [90, 255, 120] };

const Props = {
  ready: false, cv: {}, m: M4.create(), q: V3.create(), q2: V3.create(), X: V3.create(), Y: V3.create(0, 1, 0), N: V3.create(), B: V3.create(),

  // the canvases, made the first time anything draws (the GL context is up by then)
  init() {
    if (this.ready || typeof Gear === 'undefined' || !Gear.canvasQuad || !Renderer.gl) return this.ready;
    const Q = (cv, name, emis, cut) => { const a = Gear.canvasQuad(cv, name, emis, cut); a.materials[0].rough = 0.85; return a; };
    this.scr = {}; this.sign = {};
    for (const col of ['red', 'blue']) {
      this.scr[col] = { idle: Q(this.screenCanvas(col, 'idle', 0), 'sc-' + col + '-i', 0.6, false), scan: [0, 1, 2, 3, 4, 5].map(k => Q(this.screenCanvas(col, 'scan', k), 'sc-' + col + '-s' + k, 1.8, false)) };
      this.sign[col] = [0, 1, 2, 3].map(k => Q(this.signCanvas('SCANNING', col, k), 'sg-' + col + k, 2.2, false));
    }
    this.scr.ok = Q(this.screenCanvas('green', 'ok', 0), 'sc-ok', 1.8, false);
    this.scr.deny = Q(this.screenCanvas('red', 'deny', 0), 'sc-deny', 1.8, false);
    this.sign.ok = Q(this.signCanvas('VERIFIED', 'green', -1), 'sg-ok', 2.2, false);
    this.sign.deny = Q(this.signCanvas('ERROR!', 'red', -1), 'sg-deny', 2.2, false);
    this.sign.idle = Q(this.signCanvas('', 'red', -1), 'sg-idle', 0, false);
    this.label = Q(this.labelCanvas(), 'scan-label', 0, false);
    this.plate = Q(this.plateCanvas(), 'beacon-plate', 0, true);
    this.emblem = {};
    for (const el of ['ICE', 'FIRE', 'SHOCK', 'TERM', 'TERMON']) this.emblem[el] = Q(this.emblemCanvas(el), 'emblem-' + el, el === 'TERM' || el === 'TERMON' ? 1.2 : 0.9, true);
    this.close = Q(this.leverCanvas(), 'lever-close', 0, false);
    this.ready = true;
    return true;
  },

  // ---------------------------------------------------------------- canvases
  // a dot-matrix sign: every LED drawn, the lit ones bright with a halo, the rest dim in the same colour;
  // k >= 0 runs a bright band across SCANNING (four frames)
  signCanvas(text, col, k) {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 128;
    const c = cv.getContext('2d'), rgb = PROP_RGB[col];
    c.fillStyle = 'rgb(16,10,10)'; c.fillRect(0, 0, 512, 128);
    const cols = Math.max(1, text.length * 6 - 1), pitch = Math.min(8.6, 480 / 59), r = pitch * 0.36;
    const gx = Math.floor(512 / pitch), gy = 13, x0 = (512 - gx * pitch) / 2 + pitch / 2, y0 = (128 - gy * pitch) / 2 + pitch / 2;
    const lit = new Set(), off = Math.floor((gx - cols) / 2);
    for (let i = 0; i < text.length; i++) {
      const g = PROP_FONT[text[i]] || PROP_FONT[' '];
      for (let y = 0; y < 7; y++) for (let x = 0; x < 5; x++) if (g[y][x] === '1') lit.add((off + i * 6 + x) + ',' + (y + 3));
    }
    const band = k >= 0 ? (k / 4) * gx : -99;
    for (let y = 0; y < gy; y++) for (let x = 0; x < gx; x++) {
      const on = lit.has(x + ',' + y), b = k >= 0 ? Math.max(0, 1 - Math.abs(x - band) / 9) : 0;
      const a = on ? 0.82 + 0.18 * b : 0.1 + 0.08 * b;
      c.fillStyle = 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',' + (text ? a : 0.07) + ')';
      if (on) { c.shadowColor = 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',1)'; c.shadowBlur = 8; } else c.shadowBlur = 0;
      c.beginPath(); c.arc(x0 + x * pitch, y0 + y * pitch, r, 0, Math.PI * 2); c.fill();
    }
    return cv;
  },
  // the scanner's screen: a fine dot grid lit from behind, and over it the hand outline with circuit traces (one
  // frame per step of the sweep), the green ":)" or the red pixel X
  screenCanvas(col, mode, k) {
    const cv = document.createElement('canvas'); cv.width = cv.height = 256;
    const c = cv.getContext('2d'), rgb = PROP_RGB[col], C = a => 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',' + a + ')';
    const idle = mode === 'idle';
    c.fillStyle = 'rgb(' + (rgb[0] * 0.08 | 0) + ',' + (rgb[1] * 0.08 | 0) + ',' + (rgb[2] * 0.08 | 0) + ')'; c.fillRect(0, 0, 256, 256);
    const g = c.createRadialGradient(128, 128, 10, 128, 128, 170);
    g.addColorStop(0, C(idle ? 0.16 : 0.42)); g.addColorStop(1, C(idle ? 0.04 : 0.12));
    c.fillStyle = g; c.fillRect(0, 0, 256, 256);
    // the dot grid
    c.fillStyle = 'rgba(0,0,0,0.55)';
    for (let y = 2; y < 256; y += 5) for (let x = 2; x < 256; x += 5) c.fillRect(x, y, 2, 2);
    if (mode === 'ok' || mode === 'deny') {
      // big blocky pixels, every block built from the same dots
      const px = (gx, gy) => { c.fillRect(gx * 16 + 2, gy * 16 + 2, 13, 13); };
      c.shadowColor = C(1); c.shadowBlur = 16; c.fillStyle = 'rgba(' + Math.min(255, rgb[0] + 90) + ',' + Math.min(255, rgb[1] + 40) + ',' + Math.min(255, rgb[2] + 60) + ',1)';
      if (mode === 'ok') {
        for (const [x, y] of [[4, 5], [5, 5], [4, 6], [5, 6], [4, 9], [5, 9], [4, 10], [5, 10]]) px(x, y);
        for (const [x, y] of [[9, 3], [10, 4], [11, 5], [11, 6], [11, 7], [11, 8], [11, 9], [11, 10], [10, 11], [9, 12]]) px(x, y);
      } else for (let i = 0; i < 10; i++) { px(3 + i, 3 + i); px(12 - i, 3 + i); if (i < 9) { px(4 + i, 3 + i); px(11 - i, 3 + i); } }
      return cv;
    }
    // the hand: palm and four fingers and a thumb, a glowing outline with a node on every fingertip and a ring
    // in the palm wired to them
    const rr = (x, y, w, h, r) => { c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
    const fx = [76, 102, 128, 154], fh = [70, 92, 96, 80], tipY = fx.map((x, i) => 132 - fh[i]);
    c.lineWidth = idle ? 3 : 4.5; c.strokeStyle = C(idle ? 0.35 : 1); c.shadowColor = C(1); c.shadowBlur = idle ? 0 : 14;
    c.beginPath(); rr(70, 124, 116, 100, 30); for (let i = 0; i < 4; i++) rr(fx[i], tipY[i], 24, fh[i] + 16, 12); c.stroke();
    c.save(); c.translate(186, 178); c.rotate(-0.75); c.beginPath(); rr(-12, -56, 24, 66, 12); c.restore(); c.stroke();
    if (!idle) {
      c.lineWidth = 2.5; c.shadowBlur = 8;
      const cx = 128, cy = 176;
      c.beginPath(); c.arc(cx, cy, 13, 0, Math.PI * 2); c.stroke();
      for (let i = 0; i < 4; i++) {
        const tx = fx[i] + 12, ty = tipY[i] + 14;
        c.beginPath(); c.moveTo(cx + (tx - cx) * 0.18, cy - 12); c.lineTo(tx, cy - 40); c.lineTo(tx, ty); c.stroke();
        c.beginPath(); c.arc(tx, ty, 5, 0, Math.PI * 2); c.stroke();
      }
      c.beginPath(); c.moveTo(cx + 13, cy); c.lineTo(196, 150); c.stroke(); c.beginPath(); c.arc(200, 146, 5, 0, Math.PI * 2); c.stroke();
      c.beginPath(); c.moveTo(cx, cy + 13); c.lineTo(cx, 218); c.moveTo(cx - 13, cy); c.lineTo(96, cy); c.lineTo(96, 210); c.stroke();
      // the sweep, moving down the hand
      const y = 30 + k * 40;
      const s = c.createLinearGradient(0, y - 34, 0, y + 3); s.addColorStop(0, C(0)); s.addColorStop(1, C(0.55));
      c.shadowBlur = 0; c.fillStyle = s; c.fillRect(0, y - 34, 256, 37);
      c.shadowBlur = 12; c.fillStyle = 'rgba(255,255,255,0.85)'; c.fillRect(0, y, 256, 3);
    }
    return cv;
  },
  // the instruction label under the screen: a cream sticker, a little black hand and two lines of print
  labelCanvas() {
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64;
    const c = cv.getContext('2d');
    c.fillStyle = 'rgb(222,218,204)'; c.fillRect(0, 0, 256, 64);
    c.fillStyle = 'rgb(20,20,20)';
    c.beginPath(); c.ellipse(26, 36, 12, 13, 0, 0, Math.PI * 2); c.fill();
    for (let i = 0; i < 4; i++) c.fillRect(15 + i * 6, 12 + Math.abs(1.5 - i) * 3, 5, 18);
    c.font = 'bold 13px sans-serif'; c.fillText('Gently place GrabPack hand on', 48, 24);
    c.fillText('Scanner and wait.', 48, 40); c.font = '10px sans-serif'; c.fillText('For approved GrabPacks only.', 48, 55);
    return cv;
  },
  // the beacon's plate face (see-through outside the plate's outline)
  plateCanvas() {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 461;
    const c = cv.getContext('2d'), W = 512, H = 461;
    const P = [[-0.19, 0.45], [-0.5, -0.12], [-0.5, -0.38], [-0.45, -0.45], [0.45, -0.45], [0.5, -0.38], [0.5, -0.12], [0.19, 0.45]];
    const to = (x, y, s, oy) => [W / 2 + x * W * s, H / 2 - (y - (oy || 0)) * W * s];
    const path = (s, oy) => { c.beginPath(); P.forEach(([x, y], i) => { const [a, b] = to(x, y, s, oy); if (i) c.lineTo(a, b); else c.moveTo(a, b); }); c.closePath(); };
    c.clearRect(0, 0, W, H);
    path(0.985); c.fillStyle = 'rgb(190,160,74)'; c.fill();
    // worn white stripes running diagonally across the shoulders and the foot, clipped to the plate
    c.save(); path(0.985); c.clip();
    c.fillStyle = 'rgba(214,214,204,0.5)';
    for (let i = -6; i < 12; i++) { c.save(); c.translate(i * 64, 0); c.rotate(0.62); c.fillRect(0, -200, 26, 900); c.restore(); }
    // grime: blotches of dirt and lighter scuffs
    let sd = 911; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 90; i++) { c.fillStyle = 'rgba(' + (r() < 0.5 ? '60,50,30' : '235,230,210') + ',' + (r() * 0.12) + ')'; c.beginPath(); c.arc(r() * W, r() * H, 4 + r() * 30, 0, Math.PI * 2); c.fill(); }
    c.restore();
    // the bevelled edge and the raised rim round the recess
    c.lineWidth = 10; c.strokeStyle = 'rgba(120,98,40,0.9)'; path(0.985); c.stroke();
    c.lineWidth = 4; c.strokeStyle = 'rgba(240,215,140,0.55)'; path(0.94); c.stroke();
    c.lineWidth = 16; c.strokeStyle = 'rgb(150,126,58)'; path(0.66, -0.025); c.stroke();
    c.lineWidth = 4; c.strokeStyle = 'rgba(80,70,40,0.9)'; path(0.62, -0.025); c.stroke();
    path(0.6, -0.025); c.fillStyle = 'rgb(36,40,40)'; c.fill();
    // screw holes, and the three white arrow marks
    c.fillStyle = 'rgb(28,26,22)';
    for (const [x, y] of [[-0.35, 0.33], [0.35, 0.33], [-0.18, 0.21], [0.18, 0.21], [-0.47, -0.08], [-0.38, -0.1], [0.38, -0.1], [0.47, -0.08], [-0.4, -0.4], [-0.25, -0.33], [0.25, -0.33], [0.4, -0.4]]) { const [a, b] = to(x, y, 1); c.beginPath(); c.arc(a, b, 5, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = 'rgb(236,236,232)';
    const tri = (x, y, s, up) => { const [a, b] = to(x, y, 1); c.beginPath(); c.moveTo(a - s, b + (up ? s * 0.8 : -s * 0.8)); c.lineTo(a + s, b + (up ? s * 0.8 : -s * 0.8)); c.lineTo(a, b + (up ? -s : s)); c.closePath(); c.fill(); };
    tri(0, 0.39, 20, false); tri(-0.41, -0.35, 18, true); tri(0.41, -0.35, 18, true);
    return cv;
  },
  // the emblem in the middle of the core: round, a pale inked icon on its own colour, a little face on it
  emblemCanvas(el) {
    const cv = document.createElement('canvas'); cv.width = cv.height = 128;
    const c = cv.getContext('2d'), cx = 64, cy = 64;
    c.clearRect(0, 0, 128, 128);
    if (el === 'TERM' || el === 'TERMON') {
      // the power terminal: a yellow and black hazard ring round a lamp, red until the cell is in
      c.save(); c.beginPath(); c.arc(cx, cy, 62, 0, Math.PI * 2); c.arc(cx, cy, 34, 0, Math.PI * 2, true); c.clip();
      c.fillStyle = 'rgb(30,30,30)'; c.fillRect(0, 0, 128, 128);
      c.fillStyle = 'rgb(220,180,40)';
      for (let i = 0; i < 16; i++) { c.save(); c.translate(cx, cy); c.rotate(i * Math.PI / 8); c.fillRect(30, -6, 40, 12); c.restore(); }
      c.restore();
      c.beginPath(); c.arc(cx, cy, 34, 0, Math.PI * 2); c.fillStyle = 'rgb(40,46,48)'; c.fill();
      c.beginPath(); c.arc(cx, cy, 10, 0, Math.PI * 2); c.fillStyle = el === 'TERMON' ? 'rgb(90,255,120)' : 'rgb(255,60,30)'; c.shadowColor = c.fillStyle; c.shadowBlur = 12; c.fill();
      return cv;
    }
    const bg = { ICE: 'rgb(150,215,232)', FIRE: 'rgb(214,70,52)', SHOCK: 'rgb(120,226,110)' }[el];
    const ink = { ICE: 'rgb(240,250,252)', FIRE: 'rgb(255,196,168)', SHOCK: 'rgb(228,255,210)' }[el];
    const ec = { ICE: 'rgb(90,150,175)', FIRE: 'rgb(150,40,28)', SHOCK: 'rgb(60,140,52)' }[el];
    c.beginPath(); c.arc(cx, cy, 62, 0, Math.PI * 2); c.fillStyle = bg; c.fill();
    c.fillStyle = ink; c.strokeStyle = ink; c.lineCap = 'round'; c.lineJoin = 'round';
    if (el === 'ICE') {
      c.lineWidth = 9;
      for (let k = 0; k < 6; k++) {
        const a = k * Math.PI / 3 - Math.PI / 2, ex = cx + Math.cos(a) * 46, ey = cy + Math.sin(a) * 46;
        c.beginPath(); c.moveTo(cx, cy); c.lineTo(ex, ey); c.stroke();
        for (const s of [-1, 1]) { const mx = cx + Math.cos(a) * 30, my = cy + Math.sin(a) * 30; c.beginPath(); c.moveTo(mx, my); c.lineTo(mx + Math.cos(a + s * 0.8) * 13, my + Math.sin(a + s * 0.8) * 13); c.stroke(); }
      }
      c.beginPath(); c.arc(cx, cy, 22, 0, Math.PI * 2); c.fill();
    } else if (el === 'FIRE') {
      c.beginPath(); c.moveTo(cx + 2, cy - 48); c.bezierCurveTo(cx + 40, cy - 10, cx + 40, cy + 40, cx, cy + 44); c.bezierCurveTo(cx - 40, cy + 40, cx - 38, cy - 2, cx - 14, cy - 22);
      c.quadraticCurveTo(cx - 8, cy - 6, cx + 2, cy - 48); c.fill();
    } else {
      c.beginPath(); c.moveTo(cx + 10, cy - 50); c.lineTo(cx - 28, cy + 4); c.lineTo(cx - 4, cy + 4); c.lineTo(cx - 12, cy + 50); c.lineTo(cx + 30, cy - 10); c.lineTo(cx + 6, cy - 10); c.closePath(); c.fill();
    }
    // the little face
    c.fillStyle = ec; c.beginPath(); c.ellipse(cx - 9, cy + 4, 3.5, 5, 0, 0, Math.PI * 2); c.ellipse(cx + 9, cy + 4, 3.5, 5, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = ec; c.lineWidth = 4; c.beginPath(); c.arc(cx, cy + 10, 9, 0.25, Math.PI - 0.25); c.stroke();
    return cv;
  },
  // the lever drum's red sign: CLOSE in white with a white arrow pointing up under it
  leverCanvas() {
    const cv = document.createElement('canvas'); cv.width = 128; cv.height = 160;
    const c = cv.getContext('2d');
    c.fillStyle = 'rgb(200,40,36)'; c.fillRect(0, 0, 128, 160);
    c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 3; c.strokeRect(6, 6, 116, 148);
    c.fillStyle = 'rgb(250,246,240)'; c.font = 'bold 30px sans-serif'; c.textAlign = 'center'; c.fillText('CLOSE', 64, 44);
    c.fillRect(60, 62, 8, 70); c.beginPath(); c.moveTo(48, 74); c.lineTo(64, 54); c.lineTo(80, 74); c.closePath(); c.fill();
    let sd = 5; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 50; i++) { c.fillStyle = 'rgba(70,20,10,' + r() * 0.18 + ')'; c.fillRect(r() * 128, r() * 160, 2 + r() * 10, 1 + r() * 3); }
    return cv;
  },

  // ---------------------------------------------------------------- drawing helpers
  // a frame on the wall at p facing n: X to the viewer's right, Y up, N out of the wall
  frame(p, n) {
    V3.copy(this.N, n); this.N[1] = 0; V3.normalize(this.N, this.N);
    V3.cross(this.X, this.Y, this.N); V3.normalize(this.X, this.X);
    this.P = p;
  },
  at(x, y, z, o) { const P = this.P, X = this.X, N = this.N; return V3.set(o || this.q, P[0] + X[0] * x + N[0] * z, P[1] + y, P[2] + X[2] * x + N[2] * z); },
  box(mat, x, y, z, sx, sy, sz, col, cast) {
    const it = RenderQueue.push('box', mat, !!cast);
    if (it) { basisMatrix(it.model, this.at(x, y, z), this.X, this.Y, this.N, sx, sy, sz); if (col) { it.tint[0] = col[0]; it.tint[1] = col[1]; it.tint[2] = col[2]; } }
    return it;
  },
  // a mesh whose own z runs out of the wall (cylinders, the plate, the pads): rotated by a round N
  outward(mesh, mat, x, y, z, sx, sy, sz, rot, col) {
    const it = RenderQueue.push(mesh, mat, false);
    if (!it) return null;
    const c = Math.cos(rot || 0), s = Math.sin(rot || 0), X = this.X, Y = this.Y;
    const ux = V3.set(this.q2, X[0] * c, s, X[2] * c), uy = V3.set(this.B, -X[0] * s, c, -X[2] * s);
    basisMatrix(it.model, this.at(x, y, z), ux, uy, this.N, sx, sy, sz);
    if (col) { it.tint[0] = col[0]; it.tint[1] = col[1]; it.tint[2] = col[2]; }
    return it;
  },
  // a cylinder (its axis out of the wall) from depth z0 to z1
  disc(mat, x, y, z0, z1, r, col) {
    const it = RenderQueue.push('cyl', mat, false);
    if (!it) return null;
    const a = this.at(x, y, z0, this.q), b = this.at(x, y, z1, this.q2);
    M4.segment(it.model, a, b, r);
    if (col) { it.tint[0] = col[0]; it.tint[1] = col[1]; it.tint[2] = col[2]; }
    return it;
  },
  quad(A, x, y, z, w, h, k) {
    if (!A) return null;
    V3.scale(this.B, this.X, -1);
    const back = V3.scale(this.tmpN || (this.tmpN = V3.create()), this.N, -1);
    basisMatrix(this.m, this.at(x, y, z), this.B, this.Y, back, w, h, 1);
    const it = AssetQueue.push(A, this.m, false);
    if (it && k !== undefined) { it.tint[0] = it.tint[1] = it.tint[2] = k; it.tint[3] = 0.05; }
    return it;
  },

  // ---------------------------------------------------------------- HAND SCANNER
  // p: the middle of its screen on the wall face, n: out of the wall; col 'red' or 'blue'; mode 'idle', 'scan'
  // (frame k 0..5), 'ok' or 'deny'
  scanner(p, n, col, mode, k, t) {
    if (!this.init()) return false;
    this.frame(p, n);
    const HOUSE = [0.5, 0.48, 0.45], EDGE = [0.6, 0.58, 0.55], DARK = [0.08, 0.08, 0.09], STRAP = [0.66, 0.66, 0.68];
    // the body, its front bevel, the screen's black bezel and the screen (a hand-width margin over it)
    this.box(MAT.paintMetal, 0, -0.055, 0.032, 0.44, 0.63, 0.064, HOUSE, true);
    this.box(MAT.paintMetal, 0, -0.055, 0.068, 0.425, 0.615, 0.01, EDGE);
    this.box(MAT.rubber, 0, 0.0, 0.074, 0.36, 0.36, 0.008, DARK);
    const S = mode === 'ok' ? this.scr.ok : mode === 'deny' ? this.scr.deny : mode === 'scan' ? this.scr[col].scan[Math.min(5, k | 0)] : this.scr[col].idle;
    this.quad(S, 0, 0.0, 0.0785, 0.33, 0.33, mode === 'idle' ? 0.8 + 0.2 * Math.sin(t * 2) : 1.1);
    // the header: a deep box with the LED window in a black surround
    this.box(MAT.paintMetal, 0, 0.37, 0.05, 0.46, 0.19, 0.1, HOUSE, true);
    this.box(MAT.paintMetal, 0, 0.37, 0.101, 0.445, 0.175, 0.006, EDGE);
    this.box(MAT.rubber, 0, 0.37, 0.105, 0.4, 0.12, 0.004, DARK);
    const G = mode === 'ok' ? this.sign.ok : mode === 'deny' ? (Math.sin(t * 12) > -0.3 ? this.sign.deny : this.sign.idle) : mode === 'scan' ? this.sign[col][Math.floor(t * 10) % 4] : this.sign.idle;
    this.quad(G, 0, 0.37, 0.108, 0.38, 0.095, 1);
    // the straps: bent steel bands from the header's face down over the join onto the body, and one round the
    // foot at the right
    this.box(MAT.paintMetal, -0.035, 0.302, 0.108, 0.055, 0.035, 0.006, STRAP);
    this.box(MAT.paintMetal, -0.035, 0.28, 0.092, 0.055, 0.01, 0.036, STRAP);
    this.box(MAT.paintMetal, -0.035, 0.24, 0.076, 0.055, 0.075, 0.006, STRAP);
    this.box(MAT.paintMetal, 0.165, -0.33, 0.076, 0.05, 0.08, 0.006, STRAP);
    this.box(MAT.paintMetal, 0.165, -0.371, 0.04, 0.05, 0.008, 0.074, STRAP);
    for (const [x, y, z] of [[-0.035, 0.305, 0.112], [-0.035, 0.22, 0.08], [0.165, -0.305, 0.08]]) { const s = this.at(x, y, z); RenderQueue.trs('sphereLow', MAT.steel, s[0], s[1], s[2], 0, 0, 0, 0.007, 0.007, 0.007, false); }
    // the foot: the red rocker switch in its black bezel, the instruction label, the key lock
    this.box(MAT.rubber, -0.155, -0.29, 0.076, 0.05, 0.07, 0.01, DARK);
    const sw = RenderQueue.push('box', MAT.plastic, false);
    if (sw) { const c = Math.cos(0.25), s = Math.sin(0.25); V3.set(this.B, this.N[0] * -s, c, this.N[2] * -s); const zz = V3.set(this.tmpZ || (this.tmpZ = V3.create()), this.N[0] * c, s, this.N[2] * c); basisMatrix(sw.model, this.at(-0.155, -0.29, 0.088), this.X, this.B, zz, 0.034, 0.05, 0.018); sw.tint[0] = 1.2; sw.tint[1] = 0.14; sw.tint[2] = 0.1; sw.emis[0] = 0.15; }
    this.quad(this.label, 0.0, -0.29, 0.0745, 0.2, 0.05, 0.95);
    this.disc(MAT.steel, 0.155, -0.29, 0.064, 0.082, 0.022, [0.75, 0.75, 0.78]);
    this.box(MAT.rubber, 0.155, -0.29, 0.083, 0.004, 0.018, 0.002, DARK);
    // corner screws
    for (const [x, y] of [[-0.195, 0.23], [0.195, 0.23], [-0.195, -0.345], [0.195, -0.345], [-0.21, 0.445], [0.21, 0.445]]) { const s = this.at(x, y, y > 0.3 ? 0.104 : 0.074); RenderQueue.trs('sphereLow', MAT.steel, s[0], s[1], s[2], 0, 0, 0, 0.008, 0.008, 0.004, false); }
    return true;
  },

  // ---------------------------------------------------------------- CONDUIT BEACON / POWER TERMINAL
  // P: the plate's middle on the wall, n: out of the wall; el 'ICE' 'FIRE' 'SHOCK' or 'TERM' (lit: its cell is
  // in); s: its width in metres. Returns how far the core's face stands out of the wall
  beacon(P, n, el, s, t, lit) {
    if (!this.init()) return 0;
    this.frame(P, n);
    const W = s || 0.62;
    const pad = { ICE: [0.5, 0.82, 0.95], FIRE: [0.95, 0.15, 0.1], SHOCK: [0.35, 0.95, 0.3], TERM: [0.5, 0.82, 0.92] }[el];
    // the plate: a mustard slab, its printed face, and the dark recess
    this.outward('hexplate', MAT.paintMetal, 0, 0, 0, W, W, 0.035, 0, [0.66, 0.54, 0.24]);
    this.quad(this.plate, 0, 0, 0.0355, W, W * 0.9, 1);
    const cy = -0.025 * W, R = W * 0.29;
    // the core: a dark drum, the steel ring round it, three pads, three spokes, the centre ring and its emblem
    this.disc(MAT.paintMetal, 0, cy, 0.03, 0.06, R * 1.0, [0.5, 0.52, 0.54]);
    this.disc(MAT.rubber, 0, cy, 0.03, 0.062, R * 0.93, [0.1, 0.11, 0.12]);
    const glow = el === 'TERM' ? (lit ? 0.35 : 0.08) : 0.16 + 0.05 * Math.sin(t * 3 + P[0]);
    for (let i = 0; i < 3; i++) {
      const it = this.outward('arcpad', MAT.plastic, 0, cy, 0.045, R * 0.94, R * 0.94, 0.04, i * Math.PI * 2 / 3, pad);
      if (it) { it.emis[0] = pad[0] * glow; it.emis[1] = pad[1] * glow; it.emis[2] = pad[2] * glow; }
    }
    for (let i = 0; i < 3; i++) {
      const a = Math.PI / 2 + Math.PI / 3 + i * Math.PI * 2 / 3, c = Math.cos(a), sn = Math.sin(a);
      this.outward('box', MAT.paintMetal, c * R * 0.7, cy + sn * R * 0.7, 0.088, R * 0.46, R * 0.09, 0.012, a, [0.48, 0.5, 0.52]);
      const sc = this.at(c * R * 0.88, cy + sn * R * 0.88, 0.095); RenderQueue.trs('sphereLow', MAT.steel, sc[0], sc[1], sc[2], 0, 0, 0, 0.008, 0.008, 0.008, false);
    }
    const inner = RenderQueue.push('torus', MAT.paintMetal, false);
    if (inner) { basisMatrix(inner.model, this.at(0, cy, 0.09), this.X, this.N, V3.scale(this.B, this.Y, -1), R * 0.47, R * 0.47, R * 0.47); inner.tint[0] = 0.45; inner.tint[1] = 0.47; inner.tint[2] = 0.49; }
    this.disc(MAT.rubber, 0, cy, 0.05, 0.088, R * 0.45, [0.1, 0.11, 0.12]);
    this.quad(this.emblem[el === 'TERM' && lit ? 'TERMON' : el], 0, cy, 0.0895, R * 0.86, R * 0.86, el === 'TERM' ? 1.1 : 0.95 + 0.1 * Math.sin(t * 3));
    // the three nubs: stubby pipes in the pad colour standing out of the core, each in a steel collar
    for (const a of [Math.PI / 2, Math.PI * 7 / 6 + 0.1, -Math.PI / 6 - 0.1]) {
      const c = Math.cos(a), sn = Math.sin(a);
      const c0 = this.at(c * R * 0.98, cy + sn * R * 0.98, 0.06, this.q), c1 = this.at(c * R * 1.32, cy + sn * R * 1.32, 0.06, this.q2);
      const nub = RenderQueue.seg('cyl', MAT.plastic, c0, c1, R * 0.12, false); if (nub) { nub.tint[0] = pad[0]; nub.tint[1] = pad[1]; nub.tint[2] = pad[2]; nub.emis[0] = pad[0] * glow * 0.6; nub.emis[1] = pad[1] * glow * 0.6; nub.emis[2] = pad[2] * glow * 0.6; }
      const cap = RenderQueue.trs('sphereLow', MAT.plastic, c1[0], c1[1], c1[2], 0, 0, 0, R * 0.12, R * 0.12, R * 0.12, false); if (cap) { cap.tint[0] = pad[0]; cap.tint[1] = pad[1]; cap.tint[2] = pad[2]; }
      const c2 = this.at(c * R * 1.08, cy + sn * R * 1.08, 0.06, this.B);
      const col = RenderQueue.seg('cyl', MAT.paintMetal, c0, c2, R * 0.16, false); if (col) { col.tint[0] = 0.45; col.tint[1] = 0.47; col.tint[2] = 0.49; }
    }
    return 0.095;
  },

  // ---------------------------------------------------------------- LEVER
  // p: the pivot on the wall, n: out of the wall; ang: 0 up .. its throw (radians, the handle swinging down
  // toward you)
  lever(p, n, ang) {
    if (!this.init()) return false;
    this.frame(p, n);
    const HOUSE = [0.5, 0.48, 0.44], STEEL = [0.55, 0.56, 0.58];
    // the housing: a back plate with a rusty red rim, two cheeks the drum turns between, and the drum with its
    // red CLOSE sign
    this.box(MAT.paintMetal, 0, -0.02, 0.02, 0.36, 0.44, 0.04, [0.62, 0.24, 0.16], true);
    this.box(MAT.paintMetal, 0, -0.02, 0.045, 0.32, 0.4, 0.012, HOUSE);
    for (const sx of [-1, 1]) this.box(MAT.paintMetal, sx * 0.135, 0, 0.1, 0.035, 0.3, 0.14, HOUSE, true);
    const drum = RenderQueue.push('cyl', MAT.paintMetal, true);
    if (drum) { const a = this.at(-0.118, 0, 0.1, this.q), b = this.at(0.118, 0, 0.1, this.q2); M4.segment(drum.model, a, b, 0.1); drum.tint[0] = 0.55; drum.tint[1] = 0.53; drum.tint[2] = 0.5; }
    // the sign on the drum's face, turning with it (ang 0: the handle straight up, the sign facing you)
    {
      const c = Math.cos(ang), s = Math.sin(ang);
      const hd = V3.set(this.B, this.N[0] * s, c, this.N[2] * s), out = V3.set(this.tmpZ || (this.tmpZ = V3.create()), this.N[0] * c, -s, this.N[2] * c);
      const ctr = this.at(0, 0, 0.1, this.q);
      V3.addScaled(ctr, ctr, out, 0.101);
      V3.scale(this.q2, this.X, -1); const back = V3.scale(this.tmpN || (this.tmpN = V3.create()), out, -1);
      basisMatrix(this.m, ctr, this.q2, hd, back, 0.2, 0.17, 1);
      const it = AssetQueue.push(this.close, this.m, false); if (it) { it.tint[0] = it.tint[1] = it.tint[2] = 0.95; it.tint[3] = 0.05; }
      // the U-frame: two bent steel arms from the drum's ends out along the handle to the grip, and the grip
      const hub = this.at(0, 0, 0.1, this.tmpH || (this.tmpH = V3.create()));
      const tip = V3.addScaled(this.tmpT || (this.tmpT = V3.create()), hub, hd, 0.5);
      for (const sx of [-1, 1]) {
        const a = V3.addScaled(this.tmpA || (this.tmpA = V3.create()), hub, this.X, sx * 0.13);
        const b = V3.addScaled(this.tmpB || (this.tmpB = V3.create()), a, hd, 0.32);
        const e = V3.addScaled(this.tmpE || (this.tmpE = V3.create()), tip, this.X, sx * 0.075);
        let it2 = RenderQueue.seg('box', MAT.paintMetal, a, b, 0.012, true); if (it2) { it2.tint[0] = STEEL[0]; it2.tint[1] = STEEL[1]; it2.tint[2] = STEEL[2]; }
        it2 = RenderQueue.seg('box', MAT.paintMetal, b, e, 0.012, true); if (it2) { it2.tint[0] = STEEL[0]; it2.tint[1] = STEEL[1]; it2.tint[2] = STEEL[2]; }
      }
      const g0 = V3.addScaled(this.tmpA, tip, this.X, -0.085), g1 = V3.addScaled(this.tmpB, tip, this.X, 0.085);
      const grip = RenderQueue.seg('cyl', MAT.rubber, g0, g1, 0.028, true); if (grip) { grip.tint[0] = 1.2; grip.tint[1] = 0.2; grip.tint[2] = 0.14; }
      for (let i = 0; i < 6; i++) {
        const r = V3.lerp(this.tmpE, g0, g1, 0.1 + i * 0.16);
        const rib = RenderQueue.push('torus', MAT.rubber, false);
        if (rib) { V3.scale(this.tmpN, this.N, -1); basisMatrix(rib.model, r, this.Y, this.X, this.tmpN, 0.029, 0.029, 0.029); rib.tint[0] = 0.9; rib.tint[1] = 0.12; rib.tint[2] = 0.09; }
      }
    }
    return true;
  }
};
