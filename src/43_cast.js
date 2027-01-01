// =====================================================================================
// THE FAMILY, AS THE PRINT SHOP DREW THEM: every toy of the house as a full figure in ink and flat colour, for the
// posters (43_posters.js) and the cardboard displays (84_standees.js). A figure is a list of shapes in its own space,
// 512 wide, drawn back to front; Inked.draw(c, who, x, y, h, o) stands it on (x, y), h tall.
// =====================================================================================
const Inked = {
  seed: 7,
  rnd() { this.seed = (this.seed * 16807) % 2147483647; return this.seed / 2147483647; },
  INK: 'rgb(24,18,20)', W: 'rgb(255,253,246)', RED: 'rgb(214,42,40)', BLUE: 'rgb(38,92,178)', YEL: 'rgb(246,196,56)', CREAM: 'rgb(250,234,200)',
  // ---------------------------------------------------------------- shapes
  ell(x, y, rx, ry, a) { const p = new Path2D(); p.ellipse(x, y, rx, ry, a || 0, 0, 6.2832); return p; },
  circ(x, y, r) { return this.ell(x, y, r, r); },
  poly(P, open) { const p = new Path2D(); P.forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y)); if (!open) p.closePath(); return p; },
  rr(x, y, w, h, r) { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; },
  // points along a smooth curve through P
  walk(P, n, open) {
    const N = P.length, O = [], S = open ? N - 1 : N;
    for (let i = 0; i < S; i++) { const g = k => open ? P[clamp(k, 0, N - 1)] : P[(k + N) % N], a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2); for (let j = 0; j < n; j++) { const t = j / n, u = t * t, v = u * t; O.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * v))); } }
    if (open) O.push(P[N - 1].slice(0, 2)); return O;
  },
  sm(P, open) { return this.poly(this.walk(P, 8, open), open); },
  // the same with a shaggy edge: tufts l long, leaning down
  shag(P, l, n) { const O = this.walk(P, n || 6), N = O.length; return this.poly(O.map((p, i) => { const a = O[(i + N - 1) % N], b = O[(i + 1) % N], dx = b[0] - a[0], dy = b[1] - a[1], q = Math.hypot(dx, dy) || 1, k = i % 2 ? l * (0.6 + this.rnd() * 0.6) : 0; return [p[0] + dy / q * k, p[1] - dx / q * k + k * 0.35]; })); },
  // a limb along P, w0 wide at the start and w1 at the end, shaggy by l
  tube(P, w0, w1, l) {
    const O = this.walk(P, 9, true), N = O.length, A = [], B = [];
    for (let i = 0; i < N; i++) { const a = O[Math.max(0, i - 1)], b = O[Math.min(N - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], q = Math.hypot(dx, dy) || 1, w = (w0 + (w1 - w0) * i / (N - 1)) / 2, k = (i % 2 ? l || 0 : 0) * (0.6 + this.rnd() * 0.5), nx = -dy / q, ny = dx / q; A.push([O[i][0] + nx * (w + k), O[i][1] + ny * (w + k) + k * 0.5]); B.unshift([O[i][0] - nx * (w + k), O[i][1] - ny * (w + k) + k * 0.5]); }
    const cap = (e, q, r) => { const a = Math.atan2(e[1] - q[1], e[0] - q[0]), P = []; for (let i = 1; i < 8; i++) { const t = a + 1.5708 - i * 0.3927; P.push([e[0] + Math.cos(t) * r, e[1] + Math.sin(t) * r]); } return P; };
    return this.poly([...A, ...cap(O[N - 1], O[N - 2], w1 / 2), ...B, ...cap(O[0], O[1], w0 / 2)]);
  },
  star(x, y, r, a, n, k) { n = n || 5; const P = []; for (let i = 0; i < n * 2; i++) { const t = (a || 0) - 1.5708 + i / n * 3.14159, q = i % 2 ? r * (k || 0.45) : r; P.push([x + Math.cos(t) * q, y + Math.sin(t) * q]); } return this.poly(P); },
  heart(x, y, w) { const p = new Path2D(), s = w / 2; p.moveTo(x, y + s * 0.95); p.bezierCurveTo(x - s * 1.25, y + s * 0.1, x - s * 0.95, y - s * 0.95, x, y - s * 0.42); p.bezierCurveTo(x + s * 0.95, y - s * 0.95, x + s * 1.25, y + s * 0.1, x, y + s * 0.95); p.closePath(); return p; },
  scal(x, y, rx, ry, n, b) { const p = new Path2D(); for (let i = 0; i <= n; i++) { const a = i / n * 6.2832, X = x + Math.cos(a) * rx, Y = y + Math.sin(a) * ry; if (!i) { p.moveTo(X, Y); continue; } const m = (i - 0.5) / n * 6.2832; p.quadraticCurveTo(x + Math.cos(m) * rx * (1 + b), y + Math.sin(m) * ry * (1 + b), X, Y); } p.closePath(); return p; },
  spark(c, x, y, r, col) { c.fillStyle = col; c.beginPath(); c.moveTo(x, y - r); for (const [a, b] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) c.quadraticCurveTo(x + (a || 0) * r * 0.12 + (b ? 0.12 * r * -b * -1 * 0 : 0), y + b * r * 0.12, x + a * r, y + b * r); c.fill(); },
  // ---------------------------------------------------------------- the press: fills, a shadow side, ink lines
  // e: { p path, f colour, k ink width, d(c) details inside, s: no shading, mir: mirrored across x = 256 }
  ink(c, list, o) {
    o = o || {}; const each = (e, fn) => { c.save(); if (e.mir) { c.translate(512, 0); c.scale(-1, 1); } fn(); c.restore(); }; c.lineJoin = c.lineCap = 'round';
    if (o.edge) for (const e of list) each(e, () => { c.strokeStyle = c.fillStyle = o.edgeCol || 'rgb(250,246,236)'; c.lineWidth = o.edge * 2; c.fill(e.p); c.stroke(e.p); });
    if (o.flat) { for (const e of list) each(e, () => { c.fillStyle = c.strokeStyle = o.flat; c.lineWidth = 4; c.fill(e.p); c.stroke(e.p); }); return; }
    for (const e of list) each(e, () => {
      c.fillStyle = e.f; c.fill(e.p); c.save(); c.clip(e.p); if (e.d) e.d(c);
      if (!e.s) { c.save(); c.translate(e.mir ? 13 : -13, -9); const q = new Path2D(); q.rect(-900, -900, 2400, 2600); q.addPath(e.p); c.fillStyle = 'rgba(40,10,30,0.25)'; c.fill(q, 'evenodd'); c.restore(); }
      c.restore(); if (e.k !== 0) { c.strokeStyle = this.INK; c.lineWidth = (e.k || 5) * (o.line || 1); c.stroke(e.p); }
    });
  },
  // tufts of fur inside a shape
  fur(c, x, y, rx, ry, n, col) { c.strokeStyle = col; c.lineWidth = 3; c.lineCap = 'round'; for (let i = 0; i < n; i++) { const a = this.rnd() * 6.283, r = Math.sqrt(this.rnd()), X = x + Math.cos(a) * rx * r, Y = y + Math.sin(a) * ry * r, l = 9 + this.rnd() * 9; c.beginPath(); c.moveTo(X, Y); c.quadraticCurveTo(X + 1, Y + l * 0.6, X + (X < x ? -4 : 4), Y + l); c.stroke(); } },
  eye(c, x, y, rx, ry, a, b, side, lash) {
    c.fillStyle = this.W; c.fill(this.ell(x, y, rx, ry)); c.save(); c.clip(this.ell(x, y, rx, ry)); const r = rx * 0.8, Y = y + ry * 0.1, g = c.createRadialGradient(x, Y + r * 0.5, r * 0.1, x, Y, r); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fill(this.circ(x, Y, r)); c.strokeStyle = 'rgba(10,10,30,0.6)'; c.lineWidth = 2; c.stroke(this.circ(x, Y, r));
    c.fillStyle = 'rgb(14,12,24)'; c.fill(this.circ(x, Y, r * 0.5)); c.fillStyle = this.W; c.fill(this.ell(x - r * 0.36, Y - r * 0.42, r * 0.34, r * 0.28, -0.4)); c.fill(this.circ(x + r * 0.42, Y + r * 0.38, r * 0.14)); c.restore();
    c.strokeStyle = this.INK; c.lineWidth = 3; c.stroke(this.ell(x, y, rx, ry)); c.lineWidth = 6; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 3.39, 6.03); c.stroke();
    if (lash) { c.lineWidth = 4; for (let k = 0; k < 3; k++) { const t = side < 0 ? 3.39 + k * 0.28 : 6.03 - k * 0.28, X = x + Math.cos(t) * rx, Y2 = y + Math.sin(t) * ry; c.beginPath(); c.moveTo(X, Y2); c.lineTo(X + Math.cos(t) * 11 + side * 4, Y2 + Math.sin(t) * 11 - 2); c.stroke(); } }
  },

  // ---------------------------------------------------------------- the figures: each returns its shapes, its height and what it stands on
  // LOVEY and HUGSLEY: long arms, a wedge of a head with two tufts for ears, a great red smile, yellow mitts
  big(who, o) {
    this.seed = 77; const P = who === 'lovey', F = P ? 'rgb(236,112,170)' : 'rgb(46,112,196)', D = P ? 'rgb(190,62,128)' : 'rgb(24,66,140)', H = P ? 'rgb(252,164,204)' : 'rgb(104,164,232)', M = this.YEL, L = [], pose = o.pose || 'hug', T = this;
    const A = { hug: [[196, 296], [110, 300], [38, 236], [8, 166]], down: [[200, 296], [150, 380], [136, 500], [144, 588]], up: [[200, 300], [130, 250], [104, 130], [120, 30]], hips: [[198, 296], [110, 350], [96, 430], [176, 470]], front: [[200, 300], [150, 360], [168, 424], [232, 436]] };
    const arm = (k, mir) => { const Q = A[k], e = Q[3], f = Q[2], a = Math.atan2(e[1] - f[1], e[0] - f[0]), hand = () => { const X = e[0] + Math.cos(a) * 20, Y = e[1] + Math.sin(a) * 20, p = new Path2D(); p.addPath(T.ell(X, Y, 34, 27, a)); return [X, Y, p]; }; const [X, Y, p] = hand(), b = a + (k === 'down' ? -1.2 : 1.2), th = T.ell(X + Math.cos(b) * 27 - Math.cos(a) * 12, Y + Math.sin(b) * 27 - Math.sin(a) * 12, 18, 11, b); L.push({ p: T.tube(Q, 50, 44, 8), f: F, mir, d: c => { for (let i = 0; i < 4; i++) T.fur(c, Q[i][0], Q[i][1], 26, 34, 7, i % 2 ? D : H); } }); L.push({ p: th, f: M, mir }, { p, f: M, mir, d: c => { c.strokeStyle = T.INK; c.lineWidth = 3.5; for (const q of [-9, 3, 14]) { c.beginPath(); c.moveTo(X + Math.cos(a) * 34 - Math.sin(a) * q, Y + Math.sin(a) * 34 + Math.cos(a) * q); c.lineTo(X + Math.cos(a) * 12 - Math.sin(a) * q, Y + Math.sin(a) * 12 + Math.cos(a) * q); c.stroke(); } } }); };
    for (const mir of [false, true]) { L.push({ p: T.tube([[226, 470], [218, 580], [212, 700]], 62, 58, 8), f: F, mir, d: c => T.fur(c, 216, 590, 26, 110, 26, D) }, { p: T.sm([[172, 738], [180, 706], [214, 696], [246, 708], [250, 738], [212, 746]]), f: M, mir, d: c => { c.strokeStyle = T.INK; c.lineWidth = 3.5; for (const x of [192, 212, 232]) { c.beginPath(); c.moveTo(x, 748); c.lineTo(x + 2, 726); c.stroke(); } } }); }
    const late = pose === 'front' || pose === 'hips'; const pr = typeof pose === 'string' ? [pose, pose] : pose; if (!late) pr.forEach((k, i) => arm(k, !!i));
    L.push({ p: T.shag([[186, 272], [256, 252], [326, 272], [330, 360], [338, 462], [310, 510], [256, 520], [202, 510], [174, 462], [182, 360]], 10), f: F, d: c => { T.fur(c, 256, 380, 76, 130, 60, D); T.fur(c, 226, 340, 40, 90, 24, H); } });
    if (P) L.push({ p: T.heart(256, 356, 56), f: T.RED, k: 4, d: c => { c.strokeStyle = T.CREAM; c.lineWidth = 3; c.setLineDash([6, 5]); c.stroke(T.heart(256, 356, 42)); } }); else L.push({ p: T.poly([[276, 330], [318, 326], [322, 372], [280, 376]]), f: 'rgb(226,170,92)', k: 4, d: c => { c.strokeStyle = T.INK; c.lineWidth = 2.5; c.setLineDash([5, 5]); c.strokeRect(282, 334, 34, 34); } });
    if (late) pr.forEach((k, i) => arm(k, !!i));
    // the head
    const h = [[-112, -128], [-70, -78], [-34, -92], [0, -94], [34, -92], [70, -78], [112, -128], [110, -62], [100, 0], [76, 66], [38, 104], [0, 112], [-38, 104], [-76, 66], [-100, 0], [-110, -62]].map(([x, y]) => [256 + x * 1.12, 154 + y * 1.02]);
    L.push({ p: T.shag(h, 11, 5), f: F, d: c => {
      T.fur(c, 256, 96, 110, 40, 34, D); T.fur(c, 200, 80, 60, 40, 18, H); T.fur(c, 256, 244, 60, 24, 20, D);
      for (const s of [-1, 1]) { const x = 256 + s * 46, y = 120; c.fillStyle = T.INK; c.fill(T.circ(x, y, 37)); c.fillStyle = T.W; c.fill(T.circ(x, y, 33)); c.fillStyle = 'rgb(16,12,18)'; c.fill(T.circ(x - s * 2 + (o.look || 0) * 8, y + 2, 22)); c.fillStyle = T.W; c.fill(T.circ(x - 9 - s * 2 + (o.look || 0) * 8, y - 7, 7)); c.fill(T.circ(x + 7 - s * 2, y + 10, 3)); if (o.sleep) { c.fillStyle = D; c.fill(T.circ(x, y, 36)); c.strokeStyle = T.INK; c.lineWidth = 6; c.beginPath(); c.arc(x, y - 4, 26, 0.4, 2.74); c.stroke(); } if (P) { c.strokeStyle = T.INK; c.lineWidth = 6; for (let k = 0; k < 3; k++) { const a = -1.15 + k * 0.42, q = s < 0 ? 3.1416 - a : a; c.beginPath(); c.moveTo(x + Math.cos(q) * 34, y + Math.sin(q) * 34); c.lineTo(x + Math.cos(q) * 54, y + Math.sin(q) * 52); c.stroke(); } } }
      const m = T.sm(o.small ? [[206, 186], [256, 196], [306, 186], [292, 220], [256, 232], [220, 220]] : [[154, 172], [206, 186], [256, 190], [306, 186], [358, 172], [330, 226], [292, 250], [256, 256], [220, 250], [182, 226]]);
      c.strokeStyle = T.INK; c.lineWidth = 30; c.stroke(m); c.strokeStyle = T.RED; c.lineWidth = 21; c.stroke(m); c.fillStyle = 'rgb(70,10,24)'; c.fill(m); c.save(); c.clip(m); c.fillStyle = 'rgb(232,96,112)'; c.fill(T.ell(256, 262, 52, 26)); c.fillStyle = T.W; c.strokeStyle = T.INK; c.lineWidth = 3;
      for (let i = -4; i <= 4; i++) { const x = 256 + i * 21, y = 181 - i * i * 0.9, t = o.mean ? T.poly([[x - 10, y - 6], [x + 10, y - 6], [x + 1, y + 34]]) : T.rr(x - 10, y - 8, 20, 32, 7); c.fill(t); c.stroke(t); if (o.mean) { const b = T.poly([[x - 9, 262 - i * i * 2], [x + 9, 262 - i * i * 2], [x, 232 - i * i * 2]]); c.fill(b); c.stroke(b); } } c.restore();
      c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 5; c.beginPath(); c.arc(256, 130, 122, 1.0, 1.28); c.stroke();
      if (P) { c.fillStyle = 'rgba(255,70,120,0.45)'; for (const s of [-1, 1]) c.fill(T.ell(256 + s * 92, 158, 18, 12)); }
    } });
    if (P) { for (const mir of [false, true]) L.push({ p: T.sm([[256, 280], [214, 258], [196, 268], [198, 300], [216, 306]]), f: 'rgb(34,150,160)', mir }); L.push({ p: T.ell(256, 282, 13, 12), f: 'rgb(34,150,160)' }); }
    else { L.push({ p: T.tube([[192, 268], [256, 292], [320, 268]], 28, 28, 0), f: 'rgb(238,178,40)' }, { p: T.poly([[214, 282], [246, 292], [238, 388], [202, 380]]), f: 'rgb(238,178,40)', d: c => { c.fillStyle = T.RED; c.fillRect(190, 340, 70, 12); c.fillRect(190, 360, 70, 7); } }); }
    if (o.hat) o.hat(L, T);
    return { L, top: 12, foot: 748 };
  },
  // MR. MORSEL: a stitched-up muncher in blue overalls
  morsel(o) {
    this.seed = 31; const T = this, F = 'rgb(222,112,44)', D = 'rgb(160,64,24)', H = 'rgb(248,164,92)', L = [], pink = 'rgb(250,178,170)', BL = 'rgb(44,120,190)';
    for (const mir of [false, true]) { L.push({ p: T.tube([[222, 520], [214, 570], [212, 604]], 72, 66, 7), f: F, mir, d: c => T.fur(c, 214, 560, 30, 50, 16, D) }, { p: T.sm([[166, 640], [172, 608], [212, 596], [246, 610], [250, 640], [208, 650]]), f: D, mir, d: c => { c.fillStyle = T.YEL; for (const x of [182, 206, 230]) c.fill(T.ell(x, 640, 8, 12)); } }); }
    const arm = (Q, mir, paw) => { const e = Q[Q.length - 1]; L.push({ p: T.tube(Q, 52, 44, 7), f: F, mir, d: c => { for (const q of Q) T.fur(c, q[0], q[1], 24, 30, 8, D); } }, { p: T.circ(e[0], e[1], 27), f: T.YEL, mir }, { p: T.circ(e[0] + paw[0], e[1] + paw[1], 27), f: 'rgb(40,44,70)', mir, d: c => { c.fillStyle = T.YEL; for (let k = -1; k <= 1; k++) c.fill(T.ell(e[0] + paw[0] * 1.9 - paw[1] * k * 0.55, e[1] + paw[1] * 1.9 + paw[0] * k * 0.55, 7, 7)); } }); };
    const B = { stand: [[[178, 372], [120, 430], [112, 496]], [-4, 30]], cheer: [[[180, 374], [104, 350], [62, 280]], [-10, -28]], hold: [[[180, 374], [124, 426], [170, 462]], [30, 2]], tummy: [[[178, 374], [112, 420], [168, 480]], [30, 4]] }, pose = typeof o.pose === 'string' || !o.pose ? [o.pose || 'stand', o.pose || 'stand'] : o.pose;
    const arms = () => pose.forEach((k, i) => arm(B[k][0], !!i, B[k][1]));
    const front = pose.some(k => k === 'hold' || k === 'tummy'); if (!front) arms();
    L.push({ p: T.shag([[176, 340], [256, 324], [336, 340], [358, 430], [350, 510], [306, 556], [256, 562], [206, 556], [162, 510], [154, 430]], 9), f: F, d: c => T.fur(c, 256, 440, 90, 110, 50, D) });
    L.push({ p: T.sm([[196, 396], [256, 404], [316, 396], [350, 440], [352, 512], [306, 562], [256, 568], [206, 562], [160, 512], [162, 440]]), f: BL, d: c => { c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 2; for (let i = 0; i < 14; i++) { c.beginPath(); c.moveTo(150 + i * 16, 390); c.lineTo(150 + i * 16, 570); c.stroke(); } c.fillStyle = T.RED; c.fillRect(214, 438, 84, 60); c.strokeStyle = T.YEL; c.lineWidth = 4; c.setLineDash([8, 6]); c.strokeRect(219, 443, 74, 50); c.setLineDash([]); c.fillStyle = F; c.fill(T.poly([[306, 510], [342, 500], [346, 536], [314, 544]])); } });
    for (const mir of [false, true]) L.push({ p: T.poly([[192, 344], [216, 340], [220, 412], [196, 412]]), f: BL, mir }, { p: T.circ(208, 412, 12), f: T.YEL, k: 4, mir });
    if (front) arms(); if (o.held) o.held(L, T);
    for (const mir of [false, true]) L.push({ p: T.sm([[160, 150], [120, 84], [44, 40], [6, 46], [20, 104], [76, 176], [132, 214]]), f: F, mir, d: c => { c.fillStyle = pink; c.fill(T.sm([[140, 156], [104, 102], [50, 66], [28, 68], [44, 110], [90, 164], [126, 190]])); T.fur(c, 60, 60, 60, 30, 12, D); if (!mir) { c.fillStyle = T.INK; c.fill(T.circ(96, 128, 6)); } } });
    L.push({ p: T.poly([[226, 104], [214, 46], [240, 78], [244, 14], [262, 70], [288, 24], [282, 80], [312, 56], [292, 106]]), f: T.RED });
    const hp = [[112, 200], [132, 128], [190, 92], [256, 84], [322, 92], [380, 128], [400, 200], [386, 270], [326, 318], [256, 330], [186, 318], [126, 270]];
    L.push({ p: T.shag(hp, 9, 6), f: F, d: c => {
      T.fur(c, 256, 130, 120, 40, 36, D); T.fur(c, 190, 110, 60, 20, 14, H); c.fillStyle = H; c.globalAlpha = 0.6; c.fill(T.ell(256, 272, 112, 52)); c.globalAlpha = 1;
      // his button eye and his flower eye
      c.fillStyle = T.INK; c.fill(T.circ(188, 168, 41)); c.fillStyle = 'rgb(70,74,88)'; c.fill(T.circ(188, 168, 36)); c.strokeStyle = T.CREAM; c.lineWidth = 7; c.setLineDash([11, 9]); c.stroke(T.circ(188, 168, 39)); c.setLineDash([]); c.fillStyle = T.INK; for (const [a, b] of [[-10, -10], [10, -10], [-10, 10], [10, 10]]) c.fill(T.circ(188 + a, 168 + b, 5)); c.strokeStyle = T.CREAM; c.lineWidth = 3; T.line(c, [[178, 158], [198, 178]]); T.line(c, [[198, 158], [178, 178]]);
      c.fillStyle = T.INK; c.fill(T.circ(322, 166, 42)); c.fillStyle = T.CREAM; c.fill(T.circ(322, 166, 37)); for (let i = 0; i < 5; i++) { c.fillStyle = 'rgb(140,66,190)'; c.fill(T.circ(322 + Math.cos(i * 1.2566 - 1.57) * 14, 166 + Math.sin(i * 1.2566 - 1.57) * 14, 12)); } c.fillStyle = T.YEL; c.fill(T.circ(322, 166, 7));
      c.strokeStyle = T.YEL; c.lineWidth = 6; for (const y of [122, 142, 162]) T.line(c, [[244, y], [268, y + 4]]); T.line(c, [[256, 108], [256, 178]]);
      c.fillStyle = pink; c.fill(T.ell(256, 204, 19, 13)); c.strokeStyle = T.INK; c.lineWidth = 4; c.stroke(T.ell(256, 204, 19, 13));
      if (o.open) { const m = T.sm([[150, 228], [200, 240], [256, 244], [312, 240], [362, 228], [336, 284], [256, 312], [176, 284]]); c.fillStyle = 'rgb(84,14,24)'; c.fill(m); c.save(); c.clip(m); c.fillStyle = T.RED; c.fill(T.ell(256, 312, 62, 30)); c.fillStyle = 'rgb(250,232,170)'; for (let i = -4; i <= 4; i++) { c.fill(T.rr(256 + i * 24 - 10, 226 - i * i * 0.6, 20, 26, 5)); if (Math.abs(i) < 4) c.fill(T.rr(256 + i * 24 - 10, 290 - i * i * 2.4, 20, 30, 5)); } c.restore(); c.lineWidth = 7; c.stroke(m); }
      else { const m = T.walk([[138, 214], [176, 258], [256, 282], [336, 258], [374, 214]], 6, true); c.strokeStyle = T.INK; c.lineWidth = 8; c.stroke(T.poly(m, true)); c.strokeStyle = T.YEL; c.lineWidth = 7; m.forEach(([x, y], i) => { if (i % 2) T.line(c, [[x - 4, y - 15], [x + 4, y + 15]]); }); }
    } });
    return { L, top: 14, foot: 650 };
  },
  line(c, P) { c.beginPath(); P.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); },
  // POSIE: porcelain, red ringlets, a navy frock with a cream apron
  posie(o) {
    this.seed = 19; const T = this, R = 'rgb(206,44,36)', RD = 'rgb(140,20,24)', S = 'rgb(255,234,218)', N = 'rgb(34,60,128)', L = [], pose = typeof o.pose === 'string' || !o.pose ? [o.pose || 'stand', o.pose || 'stand'] : o.pose;
    const curl = (x, y, rx, ry, mir) => L.push({ p: T.ell(x, y, rx, ry, 0.1), f: R, mir, d: c => { c.strokeStyle = RD; c.lineWidth = 4; c.beginPath(); c.ellipse(x + 2, y + 2, rx * 0.56, ry * 0.5, 0.1, 0.4, 4.4); c.stroke(); c.strokeStyle = 'rgba(255,190,150,0.8)'; c.beginPath(); c.ellipse(x, y, rx * 0.74, ry * 0.7, 0.1, 3.6, 4.6); c.stroke(); } });
    L.push({ p: T.scal(256, 190, 138, 136, 13, 0.16), f: RD });
    for (const mir of [false, true]) for (let k = 0; k < 5; k++) curl(126 - (k % 2) * 10 + k * 3, 190 + k * 44, 36 - k * 2, 30, mir);
    for (const mir of [false, true]) L.push({ p: T.rr(218, 560, 26, 62, 8), f: T.W, mir, d: c => { c.fillStyle = N; c.fillRect(210, 576, 40, 7); c.fillRect(210, 592, 40, 7); } }, { p: T.sm([[196, 644], [202, 616], [232, 608], [250, 622], [252, 644], [224, 650]]), f: 'rgb(36,28,34)', mir, d: c => { c.fillStyle = 'rgba(255,255,255,0.75)'; c.fill(T.ell(216, 626, 10, 5, -0.4)); } });
    const frock = T.sm([[214, 338], [256, 332], [298, 338], [326, 430], [372, 548], [316, 576], [256, 582], [196, 576], [140, 548], [186, 430]]);
    L.push({ p: frock, f: N, d: c => { c.strokeStyle = 'rgba(10,20,60,0.7)'; c.lineWidth = 5; for (const x of [170, 196, 316, 342]) T.line(c, [[256 + (x - 256) * 0.4, 410], [x, 580]]); c.strokeStyle = T.CREAM; c.lineWidth = 8; c.stroke(T.sm([[120, 540], [196, 562], [256, 566], [316, 562], [392, 540]], true)); } });
    L.push({ p: T.sm([[226, 348], [286, 348], [292, 420], [316, 520], [256, 540], [196, 520], [220, 420]]), f: T.CREAM, d: c => { c.strokeStyle = 'rgb(196,150,100)'; c.lineWidth = 3; c.setLineDash([7, 6]); c.stroke(T.sm([[214, 506], [256, 522], [298, 506]], true)); c.setLineDash([]); c.fillStyle = T.RED; for (const y of [366, 390]) c.fill(T.circ(256, y, 6)); } });
    L.push({ p: T.rr(206, 412, 100, 20, 6), f: N });
    const A = { stand: [[190, 366], [150, 420], [134, 472]], wave: [[190, 364], [130, 330], [92, 270]], lap: [[190, 366], [160, 424], [220, 452]], shush: [[190, 372], [150, 400], [240, 292]] };
    const arm = (k, mir) => { const Q = A[k], e = Q[2]; L.push({ p: T.tube(Q, 24, 19, 0), f: S, mir }, { p: T.circ(e[0], e[1], 15), f: S, mir }); if (k === 'shush') L.push({ p: T.tube([[e[0], e[1]], [e[0] + 12, e[1] - 34]], 11, 9, 0), f: S, mir }); L.push({ p: T.scal(196, 368, 34, 28, 7, 0.16), f: N, mir }); };
    if (!pose.includes('shush')) pose.forEach((k, i) => arm(k, !!i));
    for (const mir of [false, true]) L.push({ p: T.ell(232, 344, 28, 13, 0.3), f: T.CREAM, mir });
    L.push({ p: T.sm([[168, 190], [172, 130], [212, 96], [256, 90], [300, 96], [340, 130], [344, 190], [330, 262], [292, 306], [256, 316], [220, 306], [182, 262]]), f: S, d: c => {
      const ir = o.shut ? null : ['rgb(96,214,224)', 'rgb(16,104,140)'];
      for (const s of [-1, 1]) { const x = 256 + s * 42; if (ir && !(o.broken && s > 0)) T.eye(c, x, 206, 25, 28, ir[0], ir[1], s, true); else if (!ir) { c.strokeStyle = T.INK; c.lineWidth = 6; c.beginPath(); c.arc(x, 200, 22, 0.35, 2.8); c.stroke(); for (let k = 0; k < 3; k++) T.line(c, [[x + s * (4 + k * 8), 221 - k * 3], [x + s * (9 + k * 11), 232 - k * 4]]); } c.strokeStyle = RD; c.lineWidth = 5; c.beginPath(); c.arc(x, 180, 20, 3.9, 5.5); c.stroke(); c.fillStyle = 'rgba(240,90,90,0.5)'; c.fill(T.ell(256 + s * 62, 250, 20, 13)); c.fillStyle = 'rgb(190,110,80)'; for (const [a, b] of [[30, 240], [42, 246], [34, 252]]) c.fill(T.circ(256 + s * a, b, 2.6)); }
      c.strokeStyle = 'rgb(190,110,90)'; c.lineWidth = 3.5; c.beginPath(); c.arc(256, 240, 6, 0.3, 2.8); c.stroke(); c.fillStyle = T.RED; c.fill(T.sm([[236, 270], [248, 262], [256, 267], [264, 262], [276, 270], [264, 282], [256, 285], [248, 282]])); c.strokeStyle = RD; c.lineWidth = 3; c.stroke(T.sm([[236, 270], [256, 274], [276, 270]], true));
      if (o.broken) { c.fillStyle = 'rgb(20,8,10)'; c.fill(T.poly([[278, 160], [306, 150], [350, 170], [350, 270], [318, 250], [306, 262], [288, 240], [272, 232], [282, 210], [268, 190]])); c.strokeStyle = T.INK; c.lineWidth = 4; for (const P of [[[278, 160], [262, 130], [270, 96]], [[288, 240], [270, 262], [276, 300]], [[268, 190], [246, 180]]]) T.line(c, P); c.fillStyle = T.RED; c.fill(T.circ(310, 206, 7)); }
    } });
    for (const [x, y, rx, ry, a] of [[176, 138, 34, 46, 0.7], [214, 108, 42, 38, 0.3], [262, 98, 44, 32, 0], [308, 112, 40, 38, -0.4], [338, 146, 30, 44, -0.6]]) L.push({ p: T.ell(x, y, rx, ry, a), f: R, d: c => { c.strokeStyle = RD; c.lineWidth = 4; for (const q of [0.35, 0.7]) { c.beginPath(); c.ellipse(x, y + ry * 0.3, rx * q, ry * 0.9, a, 3.5, 5.9); c.stroke(); } } });
    for (const s of [0, 1]) L.push({ p: T.sm([[256, 56], [200, 22], [178, 44], [190, 82], [214, 88]]), f: 'rgb(54,110,206)', mir: !!s }); L.push({ p: T.ell(256, 60, 16, 14), f: 'rgb(54,110,206)' });
    if (pose.includes('shush')) pose.forEach((k, i) => arm(k, !!i));
    return { L, top: 24, foot: 650 };
  },
  // OLIVER, the laughing jester: the toy he was sold as
  oliver(o) {
    this.seed = 13; const T = this, L = [], R = T.RED, B = T.BLUE, Y = T.YEL, pose = typeof o.pose === 'string' || !o.pose ? [o.pose || 'ta', o.pose || 'ta'] : o.pose;
    const bell = (x, y, mir) => L.push({ p: T.circ(x, y, 17), f: Y, mir, d: c => { c.strokeStyle = T.INK; c.lineWidth = 4; T.line(c, [[x - 11, y + 3], [x + 11, y + 3]]); c.fillStyle = T.INK; c.fill(T.circ(x, y + 9, 4)); } });
    L.push({ p: T.sm([[226, 110], [236, 54], [270, 8], [318, 2], [300, 34], [298, 74], [292, 116]]), f: B }); bell(322, 10);
    for (const mir of [false, true]) L.push({ p: T.tube([[226, 520], [214, 570], [210, 612]], 44, 30, 0), f: mir ? R : B, mir, d: c => { c.fillStyle = Y; for (let y = 530; y < 620; y += 26) c.fill(T.poly([[213, y], [224, y + 13], [213, y + 26], [202, y + 13]])); } }, { p: T.sm([[240, 624], [214, 606], [176, 618], [146, 604], [130, 572], [116, 600], [140, 642], [196, 650], [240, 648]]), f: mir ? B : R, mir }), bell(122, 576, mir);
    L.push({ p: T.sm([[198, 346], [256, 336], [314, 346], [330, 430], [338, 520], [256, 548], [174, 520], [182, 430]]), f: R, d: c => { c.fillStyle = B; c.fillRect(256, 300, 200, 300); c.fillStyle = Y; for (let j = 0; j < 4; j++) for (let i = -2; i <= 2; i++) { const x = 256 + i * 44 + (j % 2) * 22, y = 366 + j * 52; if ((i + j) % 2 === 0) c.fill(T.poly([[x, y - 24], [x + 15, y], [x, y + 24], [x - 15, y]])); } } });
    const A = { ta: [[200, 372], [130, 392], [78, 340]], hips: [[200, 372], [120, 420], [176, 480]], up: [[200, 370], [140, 320], [108, 250]], hush: [[200, 372], [140, 400], [214, 300]] };
    pose.forEach((k, i) => { const Q = A[k], e = Q[2], mir = !!i; L.push({ p: T.tube(Q, 46, 34, 0), f: mir ? R : B, mir }, { p: T.scal(e[0], e[1], 24, 22, 8, 0.2), f: T.CREAM, mir }); const a = Math.atan2(e[1] - Q[1][1], e[0] - Q[1][0]); for (const q of [-0.6, -0.1, 0.4]) L.push({ p: T.tube([[e[0] + Math.cos(a) * 14, e[1] + Math.sin(a) * 14], [e[0] + Math.cos(a + q) * 44, e[1] + Math.sin(a + q) * 44]], 13, 9, 0), f: T.W, mir, k: 4 }); });
    L.push({ p: T.scal(256, 340, 104, 34, 13, 0.3), f: Y }, { p: T.scal(256, 330, 88, 26, 11, 0.3), f: T.CREAM });
    L.push({ p: T.circ(256, 216, 104), f: 'rgb(252,244,224)', d: c => {
      for (const s of [-1, 1]) { const x = 256 + s * 42, y = 190; c.fillStyle = T.INK; c.fill(T.circ(x, y, 31)); c.fillStyle = s < 0 ? 'rgb(240,128,30)' : 'rgb(240,128,30)'; c.fill(T.circ(x, y, 20)); c.fillStyle = T.INK; c.fill(T.circ(x, y, 9)); c.fillStyle = T.W; c.fill(T.circ(x - 8, y - 8, 6)); c.fillStyle = R; c.fill(T.poly([[x, y + 34], [x + 9, y + 50], [x, y + 70], [x - 9, y + 50]])); c.fill(T.circ(256 + s * 82, 236, 13)); }
      const m = T.sm([[170, 234], [210, 258], [256, 264], [302, 258], [342, 234], [318, 290], [256, 314], [194, 290]]); c.fillStyle = T.W; c.fill(m); c.save(); c.clip(m); c.strokeStyle = T.INK; c.lineWidth = 4; for (let i = -7; i <= 7; i++) T.line(c, [[256 + i * 14, 220], [256 + i * 12.5, 320]]); c.stroke(T.sm([[160, 262], [256, 290], [352, 262]], true)); c.restore(); c.strokeStyle = T.INK; c.lineWidth = 8; c.stroke(m); c.fillStyle = R; c.fill(T.poly([[256, 210], [266, 232], [246, 232]]));
    } });
    L.push({ p: T.sm([[256, 92], [190, 84], [112, 100], [58, 172], [44, 262], [74, 250], [102, 206], [150, 184], [204, 142], [256, 134]]), f: R, d: c => { c.strokeStyle = 'rgba(255,255,255,0.4)'; c.lineWidth = 6; c.stroke(T.sm([[220, 100], [130, 118], [78, 190]], true)); } }, { p: T.sm([[256, 92], [190, 84], [112, 100], [58, 172], [44, 262], [74, 250], [102, 206], [150, 184], [204, 142], [256, 134]]), f: Y, mir: true }); bell(56, 272, false); bell(56, 272, true);
    L.push({ p: T.tube([[168, 158], [256, 122], [344, 158]], 26, 26, 0), f: T.CREAM });
    return { L, top: 2, foot: 650 };
  },
  // SAMUEL, the parade pup
  samuel(o) {
    this.seed = 11; const T = this, tan = 'rgb(236,184,118)', tanD = 'rgb(192,126,70)', cream = 'rgb(255,238,206)', pink = 'rgb(252,146,160)', L = [], beans = (c, x, y, k) => { c.fillStyle = pink; for (const d of [-12, 0, 12]) c.fill(T.circ(x + d * k, y - 9 * k - (d ? 0 : 3 * k), 5 * k)); c.fill(T.ell(x, y + 5 * k, 10 * k, 7 * k)); };
    for (const mir of [false, true]) { L.push({ p: T.tube([[196, 500], [146, 540], [120, 520]], 34, 32, 4), f: tanD, mir }, { p: T.ell(112, 512, 25, 22, -0.4), f: cream, mir, d: c => beans(c, 112, 514, 0.9) }); }
    L.push({ p: T.shag([[256, 360], [330, 392], [364, 470], [330, 546], [256, 566], [182, 546], [148, 470], [182, 392]], 9), f: tan, d: c => { T.fur(c, 256, 440, 100, 90, 50, tanD); c.fillStyle = cream; c.fill(T.ell(256, 488, 64, 62)); } });
    for (const mir of [false, true]) L.push({ p: T.ell(210, 566, 36, 25), f: tan, mir, d: c => { c.fillStyle = cream; c.fill(T.ell(210, 574, 24, 14)); beans(c, 210, 574, 0.7); } });
    L.push({ p: T.star(256, 444, 24), f: T.YEL, k: 4 });
    const pose = typeof o.pose === 'string' || !o.pose ? [o.pose || 'wave', o.pose || 'wave'] : o.pose, A = { wave: [[196, 408], [146, 392], [112, 340]], drum: [[196, 408], [140, 440], [172, 478]] };
    pose.forEach((k, i) => { const Q = A[k], e = Q[2]; L.push({ p: T.tube(Q, 36, 32, 5), f: tan, mir: !!i }, { p: T.circ(e[0], e[1], 25), f: cream, mir: !!i, d: c => beans(c, e[0], e[1], 0.9) }); });
    L.push({ p: T.scal(256, 364, 80, 22, 12, 0.26), f: 'rgb(74,142,226)', d: c => { c.fillStyle = T.W; for (let k = 0; k < 8; k++) c.fill(T.circ(188 + k * 20, 374 + (k % 2) * 5, 4)); } });
    L.push({ p: T.shag([[256, 150], [340, 176], [368, 250], [338, 324], [256, 354], [174, 324], [144, 250], [172, 176]], 8), f: tan, d: c => {
      T.fur(c, 256, 210, 100, 50, 30, tanD); c.fillStyle = cream; c.fill(T.ell(256, 302, 68, 50)); for (const s of [-1, 1]) { T.eye(c, 256 + s * 44, 248, 25, 30, 'rgb(190,120,60)', 'rgb(70,36,20)', s, false); c.strokeStyle = tanD; c.lineWidth = 5; c.beginPath(); c.arc(256 + s * 44, 212, 18, 3.8, 5.6); c.stroke(); c.fillStyle = 'rgba(250,100,110,0.5)'; c.fill(T.ell(256 + s * 82, 294, 20, 12)); }
      const m = T.sm([[222, 306], [256, 314], [290, 306], [280, 344], [256, 354], [232, 344]]); c.fillStyle = 'rgb(140,28,44)'; c.fill(m); c.save(); c.clip(m); c.fillStyle = pink; c.fill(T.ell(256, 348, 24, 17)); c.restore(); c.strokeStyle = T.INK; c.lineWidth = 4; c.stroke(m); T.line(c, [[256, 294], [256, 312]]); c.fillStyle = T.INK; c.fill(T.sm([[236, 280], [256, 272], [276, 280], [268, 296], [256, 299], [244, 296]])); c.fillStyle = T.W; c.fill(T.ell(250, 280, 6, 3.4));
    } });
    for (const mir of [false, true]) L.push({ p: T.poly([[256, 368], [218, 350], [214, 388]]), f: T.RED, mir }, { p: T.sm([[198, 188], [150, 190], [118, 260], [116, 334], [146, 366], [176, 334], [186, 264], [206, 214]]), f: tanD, mir, d: c => { c.fillStyle = pink; c.fill(T.ell(149, 306, 15, 44, 0.08)); } }); L.push({ p: T.circ(256, 368, 11), f: T.RED });
    L.push({ p: T.poly([[212, 172], [306, 158], [300, 46]]), f: T.RED, d: c => { c.strokeStyle = T.YEL; c.lineWidth = 11; for (const y of [150, 112, 76]) T.line(c, [[190, y + 8], [330, y - 10]]); } }, { p: T.shag([[301, 22], [322, 44], [301, 66], [280, 44]], 6), f: T.YEL });
    return { L, top: 18, foot: 590 };
  },
  // CHERUBIN CLARA, the angel doll
  clara(o) {
    this.seed = 23; const T = this, B = 'rgb(96,154,236)', BD = 'rgb(44,92,186)', S = 'rgb(255,224,200)', G = T.YEL, HA = 'rgb(252,206,96)', L = [];
    const tips = [[30, 180], [20, 244], [30, 306], [54, 362], [90, 404], [134, 430], [184, 440], [222, 430]], wing = new Path2D(); wing.moveTo(230, 352); wing.bezierCurveTo(190, 270, 120, 190, 30, 180); for (let i = 1; i < 8; i++) { const [a, b] = tips[i - 1], [x, y] = tips[i], mx = (a + x) / 2 - 226, my = (b + y) / 2 - 392, l = Math.hypot(mx, my); wing.quadraticCurveTo(226 + mx + mx / l * 26, 392 + my + my / l * 26, x, y); } wing.closePath();
    for (const mir of [false, true]) L.push({ p: wing, f: T.W, mir, d: c => { c.strokeStyle = 'rgb(120,156,214)'; c.lineWidth = 4; for (const [x, y] of tips.slice(1, 7)) { c.beginPath(); c.moveTo(226, 380); c.quadraticCurveTo((226 + x) / 2 + 6, (380 + y) / 2 - 10, x + 8, y - 6); c.stroke(); } } });
    for (const mir of [false, true]) L.push({ p: T.rr(220, 580, 26, 54, 9), f: T.W, mir }, { p: T.ell(230, 638, 28, 16), f: T.RED, mir, d: c => { c.fillStyle = 'rgba(255,255,255,0.75)'; c.fill(T.ell(220, 632, 10, 4, -0.2)); } });
    L.push({ p: T.scal(256, 570, 132, 24, 16, 0.3), f: T.W }, { p: T.sm([[214, 346], [256, 340], [298, 346], [334, 440], [388, 564], [256, 588], [124, 564], [178, 440]]), f: B, d: c => { c.strokeStyle = BD; c.lineWidth = 5; for (const x of [176, 212, 300, 336]) T.line(c, [[256 + (x - 256) * 0.35, 420], [x + (x - 256) * 0.3, 594]]); c.fillStyle = T.W; for (let i = 0; i < 20; i++) c.fill(T.star(150 + T.rnd() * 212, 440 + T.rnd() * 110, 6)); c.strokeStyle = T.W; c.lineWidth = 9; c.stroke(T.sm([[120, 540], [256, 566], [392, 540]], true)); } });
    for (const mir of [false, true]) L.push({ p: T.scal(198, 374, 34, 29, 7, 0.18), f: B, mir });
    if (!o.nohug) L.push({ p: T.heart(256, 470, 128), f: T.RED, d: c => { c.fillStyle = 'rgba(255,255,255,0.6)'; c.fill(T.ell(222, 442, 17, 9, -0.6)); } });
    for (const mir of [false, true]) L.push({ p: T.tube([[186, 390], [172, 446], [212, 480]], 25, 22, 0), f: S, mir }, { p: T.circ(214, 480, 17), f: S, mir }, { p: T.ell(234, 348, 28, 15, 0.25), f: T.W, mir });
    L.push({ p: T.circ(256, 232, 124), f: BD }); for (const mir of [false, true]) for (let k = 0; k < 5; k++) { const x = 150 + (k % 2) * 10, y = 226 + k * 27; L.push({ p: T.circ(x, y, 22 - (k > 3 ? 3 : 0)), f: HA, mir, d: c => { c.strokeStyle = 'rgb(206,136,40)'; c.lineWidth = 4; c.beginPath(); c.arc(x, y, 10, 0.5, 4); c.stroke(); } }); }
    L.push({ p: T.circ(256, 250, 98), f: S, d: c => { c.fillStyle = HA; for (const [x, r] of [[190, 34], [234, 36], [280, 36], [322, 34]]) c.fill(T.circ(x, 166, r)); for (const s of [-1, 1]) { if (o.shut) { c.strokeStyle = T.INK; c.lineWidth = 6; c.beginPath(); c.arc(256 + s * 42, 250, 22, 0.35, 2.8); c.stroke(); } else T.eye(c, 256 + s * 42, 258, 26, 31, 'rgb(130,204,255)', 'rgb(28,84,200)', s, true); c.fillStyle = 'rgba(250,90,120,0.5)'; c.fill(T.ell(256 + s * 74, 302, 20, 12)); } const m = T.sm([[236, 304], [256, 310], [276, 304], [268, 326], [256, 331], [244, 326]]); c.fillStyle = T.RED; c.fill(m); c.strokeStyle = T.INK; c.lineWidth = 3.5; c.stroke(m); c.strokeStyle = 'rgb(206,120,96)'; c.beginPath(); c.arc(256, 286, 5, 0.3, 2.8); c.stroke(); } });
    const brim = new Path2D(); brim.arc(256, 246, 116, 2.92, 6.5); brim.arc(256, 252, 95, 6.5, 2.92, true); brim.closePath(); L.push({ p: brim, f: B, d: c => { c.strokeStyle = T.W; c.lineWidth = 4; c.setLineDash([8, 7]); c.beginPath(); c.arc(256, 249, 106, 3.1, 6.3); c.stroke(); c.setLineDash([]); } });
    for (let k = 0; k < 5; k++) { const a = k * 1.2566 - 0.3; L.push({ p: T.circ(334 + Math.cos(a) * 19, 148 + Math.sin(a) * 19, 15), f: T.RED, k: 4 }); } L.push({ p: T.circ(334, 148, 11), f: G, k: 4 });
    const halo = new Path2D(); halo.ellipse(256, 62, 78, 20, 0, 0, 6.2832); halo.ellipse(256, 62, 56, 9, 0, 0, 6.2832, true); L.push({ p: halo, f: G });
    return { L, top: 42, foot: 654 };
  },
  // a teddy off the line: everybody's first one
  bear(o) {
    this.seed = 41; const T = this, F = o.col || 'rgb(190,122,62)', D = 'rgb(120,68,32)', M = 'rgb(240,206,150)', L = [];
    for (const mir of [false, true]) L.push({ p: T.circ(176, 96, 42), f: F, mir, d: c => { c.fillStyle = M; c.fill(T.circ(178, 100, 24)); } }, { p: T.tube([[182, 320], [122, 370], [100, 430]], 62, 54, 4), f: F, mir, d: c => { c.fillStyle = M; c.fill(T.circ(98, 440, 16)); } });
    L.push({ p: T.shag([[256, 262], [336, 300], [360, 400], [326, 484], [256, 504], [186, 484], [152, 400], [176, 300]], 6), f: F, d: c => { T.fur(c, 256, 380, 90, 110, 40, D); c.fillStyle = M; c.fill(T.ell(256, 404, 58, 66)); c.strokeStyle = D; c.lineWidth = 4; c.setLineDash([9, 7]); T.line(c, [[256, 300], [256, 500]]); } });
    for (const mir of [false, true]) L.push({ p: T.ell(170, 500, 54, 46, -0.3), f: F, mir, d: c => { c.fillStyle = M; c.fill(T.ell(166, 506, 30, 27, -0.3)); } });
    L.push({ p: T.shag([[256, 74], [344, 104], [372, 180], [338, 252], [256, 280], [174, 252], [140, 180], [168, 104]], 6), f: F, d: c => { T.fur(c, 256, 130, 90, 50, 30, D); c.fillStyle = M; c.fill(T.ell(256, 220, 54, 42)); c.fillStyle = T.INK; for (const s of [-1, 1]) c.fill(T.circ(256 + s * 48, 166, 14)); c.fill(T.sm([[236, 200], [256, 194], [276, 200], [266, 214], [256, 217], [246, 214]])); c.fillStyle = T.W; for (const s of [-1, 1]) c.fill(T.circ(251 + s * 48, 161, 5)); c.strokeStyle = T.INK; c.lineWidth = 5; T.line(c, [[256, 216], [256, 232]]); c.beginPath(); c.arc(240, 230, 16, 0.2, 2.6); c.stroke(); c.beginPath(); c.arc(272, 230, 16, 0.5, 2.9); c.stroke(); } });
    for (const mir of [false, true]) L.push({ p: T.sm([[256, 290], [212, 268], [200, 290], [212, 314]]), f: o.bow || T.RED, mir }); L.push({ p: T.circ(256, 291, 12), f: o.bow || T.RED });
    return { L, top: 52, foot: 546 };
  },
  // HIM, as only the night shift saw him: a hat, a grin and far too much arm (a silhouette with one eye)
  him(o) {
    const T = this, K = o.col || T.INK, L = [], q = { f: K, s: true, k: 3 };
    L.push({ ...q, p: T.sm([[256, 60], [150, 66], [60, 150], [30, 260], [64, 246], [110, 190], [176, 166], [256, 150]]) }, { ...q, mir: true, p: T.sm([[256, 60], [150, 66], [60, 150], [30, 260], [64, 246], [110, 190], [176, 166], [256, 150]]) }, { ...q, p: T.circ(40, 272, 17) }, { ...q, mir: true, p: T.circ(40, 272, 17) }, { ...q, p: T.sm([[232, 90], [240, 20], [296, -20], [280, 30], [290, 90]]) });
    for (const mir of [false, true]) { L.push({ ...q, mir, p: T.tube([[200, 420], [70, 450], [20, 620]], 34, 20, 0) }, { ...q, mir, p: T.tube([[20, 620], [60, 740], [70, 790]], 20, 16, 0) }); for (const [a, b] of [[30, 880], [66, 896], [104, 880]]) L.push({ ...q, mir, p: T.poly([[60, 776], [84, 780], [a, b]]) }); L.push({ ...q, mir, p: T.tube([[220, 620], [150, 700], [190, 900]], 36, 18, 0) }); }
    L.push({ ...q, p: T.sm([[190, 330], [256, 316], [322, 330], [340, 440], [300, 560], [310, 650], [256, 680], [202, 650], [212, 560], [172, 440]]) }, { ...q, p: T.tube([[256, 250], [256, 340]], 30, 34, 0) });
    L.push({ ...q, p: T.circ(256, 190, 88), d: c => { if (o.blank) return; c.fillStyle = o.eye || 'rgb(246,140,30)'; c.fill(T.circ(292, 176, 17)); c.fillStyle = K; c.fill(T.circ(292, 176, 6)); c.strokeStyle = o.teeth || T.CREAM; c.lineWidth = 5; c.beginPath(); c.arc(256, 180, 60, 0.35, 2.79); c.stroke(); for (let i = 0; i < 11; i++) { const a = 0.4 + i * 0.234; T.line(c, [[256 + Math.cos(a) * 50, 180 + Math.sin(a) * 50], [256 + Math.cos(a) * 68, 180 + Math.sin(a) * 68]]); } } });
    return { L, top: -16, foot: 900 };
  },
  fig(who, o) { return who === 'lovey' || who === 'hugsley' ? this.big(who, o) : this[who](o); },
  // o: pose, edge (die-cut border), flat (one colour), line (ink weight), clip(c, fig), only the bust: 'bust' (y is then the cut)
  draw(c, who, x, y, h, o) {
    o = o || {}; const f = this.fig(who, o), cut = o.cut || f.foot, k = h / (cut - f.top); c.save(); c.translate(x, y); if (o.turn) c.rotate(o.turn); c.scale(k * (o.flip ? -1 : 1), k); c.translate(-256, -cut);
    if (o.cut) { c.beginPath(); c.rect(-400, f.top - 60, 1312, cut - f.top + 60); c.clip(); } this.ink(c, f.L, o); c.restore(); return k;
  }
};
