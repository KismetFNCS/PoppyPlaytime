// =====================================================================================
// THE FINALE, what it looks like: the yellow suit (sculpted here), the glass in front of your eyes (Lens: cracks,
// the goo, the dark closing in, the helmet's visor), the fires, the wreck of the train, the hole he comes out of, the
// pillar that falls, Oliver's doll, the mirrors. The scenes themselves are in 75_finale.js and 77_finalehome.js.
// =====================================================================================

// ---------------------------------------------------------------- the yellow suit, in parts
// Source: [ASSUMED] a heavy yellow hazard suit: toyYellow cloth with a black rubber harness, belt and gloves, a steel
// collar; behind the visor the empty face of a toy (painted, cracked, two dark holes for eyes, nothing in them)
(function () {
  const X = Math.PI / 2, Y = MAT.toyYellow, K = MAT.rubber, S = MAT.steel, D = MAT.screen;
  // the front (s -1) or back (s 1) of the chest at (x, y): where a strap lies on the cloth
  const front = (x, y, s) => { const q = (c, r) => { const k = 1 - (x / r[0]) ** 2 - ((y - c) / r[1]) ** 2; return k > 0 ? r[2] * Math.sqrt(k) : 0; }; return s * (Math.max(q(0.56, [0.33, 0.32, 0.25]), q(0.2, [0.3, 0.28, 0.24]), q(-0.02, [0.31, 0.17, 0.25])) + 0.014); };
  const strap = (n, pts, s, r) => { for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; n.push({ t: 'cap', a: [x0, y0, front(x0, y0, s)], b: [x1, y1, front(x1, y1, s)], r, m: K, k: 0.004 }); } };
  const parts = {
    // the body of it: origin at the hips, the collar at 0.86
    su_torso: () => {
      const n = [{ t: 'ell', c: [0, 0.56, 0], r: [0.33, 0.32, 0.25], m: Y, n: [0.01, 11] }, { t: 'ell', c: [0, 0.2, 0], r: [0.3, 0.28, 0.24], m: Y, k: 0.12, n: [0.012, 14] }, { t: 'ell', c: [0, -0.02, 0], r: [0.31, 0.17, 0.25], m: Y, k: 0.1 }];
      for (const q of [-1, 1]) { n.push({ t: 'ell', c: [q * 0.29, 0.7, 0], r: [0.14, 0.13, 0.15], m: Y, k: 0.1 }, { t: 'ell', c: [q * 0.15, -0.14, 0], r: [0.15, 0.13, 0.19], m: Y, k: 0.08 }); }
      // the harness: down over the shoulders, across the chest, a ring to be lifted by
      for (const s of [-1, 1]) for (const q of [-1, 1]) strap(n, [[q * 0.19, 0.82], [q * 0.185, 0.7], [q * 0.17, 0.56], [q * 0.155, 0.4], [q * 0.15, 0.24], [q * 0.15, 0.1]], s, 0.024);
      strap(n, [[-0.17, 0.52], [-0.06, 0.52], [0.06, 0.52], [0.17, 0.52]], -1, 0.022);
      for (const q of [-1, 1]) n.push({ t: 'cap', a: [q * 0.19, 0.82, -0.14], b: [q * 0.2, 0.845, 0.12], r: 0.026, m: K, k: 0.006 }, { t: 'box', c: [q * 0.165, 0.5, front(0.165, 0.5, -1) - 0.012], h: [0.03, 0.024, 0.01], rr: 0.004, m: S, k: 0.002 });
      n.push({ t: 'tor', c: [0, 0.5, -0.285], R: 0.036, r: 0.009, rot: [0, X, 0], m: S, k: 0.002 });
      // the flap over the zip
      for (let i = 0; i < 6; i++) { const y = 0.14 + i * 0.06; n.push({ t: 'box', c: [0, y, front(0, y, -1) + 0.004], h: [0.03, 0.034, 0.012], rr: 0.006, m: Y, k: 0.006 }); }
      // the belt, its buckle and pouches
      for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2, x = Math.cos(a) * 0.318, z = Math.sin(a) * 0.258; n.push({ t: 'box', c: [x, 0.07, z], h: [0.05, 0.036, 0.014], rr: 0.006, rot: [Math.atan2(x / 0.318, z / 0.258), 0, 0], m: K, k: 0.003 }); }
      n.push({ t: 'box', c: [0, 0.07, -0.274], h: [0.05, 0.042, 0.012], rr: 0.006, m: S, k: 0.002 });
      for (const [a, w] of [[-0.72, 0.05], [-2.42, 0.05], [0.1, 0.044], [3.04, 0.044]]) { const x = Math.cos(a) * 0.35, z = Math.sin(a) * 0.29; n.push({ t: 'box', c: [x, 0.04, z], h: [w, 0.062, 0.034], rr: 0.012, rot: [Math.atan2(x, z), 0, 0], m: K, k: 0.004 }, { t: 'box', c: [x * 1.03, 0.078, z * 1.03], h: [w + 0.006, 0.02, 0.04], rr: 0.008, rot: [Math.atan2(x, z), 0, 0], m: K, k: 0.002 }); }
      // the pack on the back: two bottles and the hose
      n.push({ t: 'box', c: [0, 0.5, 0.3], h: [0.17, 0.2, 0.05], rr: 0.02, m: K, k: 0.01 });
      for (const q of [-1, 1]) n.push({ t: 'cap', a: [q * 0.085, 0.34, 0.37], b: [q * 0.085, 0.62, 0.37], r: 0.07, m: S, k: 0.004 }, { t: 'cyl', c: [q * 0.085, 0.72, 0.37], r: 0.022, h: 0.03, m: MAT.copper, k: 0.006 });
      n.push({ t: 'cap', a: [0.1, 0.74, 0.37], b: [0.22, 0.78, 0.2], r: 0.02, m: K, k: 0.01 }, { t: 'cap', a: [0.22, 0.78, 0.2], b: [0.2, 0.85, 0.02], r: 0.02, m: K, k: 0.01 });
      n.push({ t: 'tor', c: [0, 0.86, 0], R: 0.2, r: 0.034, m: S, k: 0.01 }, { t: 'cyl', c: [0, 0.85, 0], r: 0.18, h: 0.03, m: K, k: 0.01 });
      return SDF.mesh(n, [-0.47, -0.3, -0.36], [0.47, 0.92, 0.47], 132);
    },
    // the helmet: a stiff yellow hood with a black window, the breathing mask under it. Origin on the collar
    su_helmet: () => {
      const n = [{ t: 'ell', c: [0, 0.25, 0.01], r: [0.25, 0.29, 0.26], m: Y, n: [0.006, 12] }, { t: 'cyl', c: [0, 0.02, 0], r: 0.2, h: 0.04, rr: 0.02, m: Y, k: 0.05 }, { t: 'cap', a: [0, 0.5, 0.16], b: [0, 0.545, -0.06], r: 0.018, m: Y, k: 0.03 },
        { t: 'ell', c: [0, 0.27, -0.17], r: [0.186, 0.146, 0.2], op: 's', k: 0.008, sm: D }];
      const P = []; for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2, x = Math.cos(a) * 0.192, y = 0.27 + Math.sin(a) * 0.15; P.push([x, y, 0.01 - 0.26 * Math.sqrt(Math.max(0.05, 1 - (x / 0.25) ** 2 - ((y - 0.25) / 0.29) ** 2)) - 0.006]); }
      for (let i = 0; i < 22; i++) n.push({ t: 'cap', a: P[i], b: P[(i + 1) % 22], r: 0.021, m: K, k: 0.004 });
      for (let i = 0; i < 22; i += 2) n.push({ t: 'sph', c: [P[i][0] * 1.03, 0.27 + (P[i][1] - 0.27) * 1.04, P[i][2] - 0.018], r: 0.0085, m: S, k: 0.001 });
      n.push({ t: 'cyl', c: [0, 0.07, -0.235], r: 0.062, h: 0.045, rr: 0.01, rot: [0, X, 0], m: K, k: 0.01 }, { t: 'cyl', c: [0, 0.07, -0.285], r: 0.05, h: 0.012, rr: 0.003, rot: [0, X, 0], m: S, k: 0.002 });
      for (let i = 0; i < 5; i++) n.push({ t: 'box', c: [0, 0.045 + i * 0.0125, -0.297], h: [0.036, 0.003, 0.004], op: 's', k: 0.001, sm: D });
      for (const q of [-1, 1]) n.push({ t: 'cyl', c: [q * 0.118, 0.065, -0.2], r: 0.052, h: 0.03, rr: 0.008, rot: [q * -0.75, X, 0], m: K, k: 0.008 }, { t: 'cyl', c: [q * 0.14, 0.065, -0.224], r: 0.043, h: 0.012, rr: 0.003, rot: [q * -0.75, X, 0], m: MAT.panelOlive, k: 0.002 }, { t: 'cap', a: [q * 0.16, 0.08, -0.17], b: [q * 0.24, 0.14, 0.02], r: 0.013, m: K, k: 0.005 });
      return SDF.mesh(n, [-0.29, -0.06, -0.33], [0.29, 0.58, 0.31], 128);
    },
    // the face behind the glass: a hollow toy's. It doesn't move, and there is nothing behind its eyes
    su_face: () => {
      const P = MAT.porcelain, n = [{ t: 'ell', c: [0, 0, 0], r: [0.13, 0.148, 0.09], m: P }, { t: 'sph', c: [0, -0.012, -0.092], r: 0.018, m: P, k: 0.02 }, { t: 'ell', c: [0, 0.01, 0.05], r: [0.115, 0.13, 0.085], op: 's', k: 0.004, sm: D }];
      for (const q of [-1, 1]) {
        n.push({ t: 'ell', c: [q * 0.066, -0.042, -0.058], r: [0.04, 0.034, 0.03], m: P, k: 0.02 }, { t: 'ell', c: [q * 0.05, 0.036, -0.08], r: [0.029, 0.037, 0.05], op: 's', k: 0.006, sm: D });
        n.push({ t: 'cap', a: [q * 0.022, 0.092, -0.082], b: [q * 0.078, 0.086, -0.07], r: 0.0058, m: MAT.hairDark, k: 0.002 });
        n.push({ t: 'ell', c: [q * 0.082, -0.046, -0.076], r: [0.019, 0.016, 0.014], m: MAT.toyRed, k: 0.004 });
        n.push({ t: 'cap', a: [q * 0.032, -0.087, -0.069], b: [q * 0.03, -0.128, -0.045], r: 0.0026, op: 's', k: 0.002, sm: D });
      }
      for (let i = 0; i < 6; i++) { const u = -0.05 + i * 0.02, v = u + 0.02, y = w => -0.075 - 0.02 * Math.cos(w * 24), z = w => -0.081 + w * w * 5; n.push({ t: 'cap', a: [u, y(u), z(u)], b: [v, y(v), z(v)], r: 0.0062, m: MAT.clothWine, k: 0.002 }); }
      // the crack down one side, a chip out of the brow
      let a = [0.05, 0.13, -0.045]; for (const b of [[0.066, 0.1, -0.066], [0.06, 0.076, -0.076], [0.078, 0.05, -0.072]]) { n.push({ t: 'cap', a, b, r: 0.003, op: 's', k: 0.001, sm: D }); a = b; }
      n.push({ t: 'sph', c: [0.07, 0.115, -0.066], r: 0.018, op: 's', k: 0.002, sm: D });
      return SDF.mesh(n, [-0.15, -0.17, -0.13], [0.15, 0.17, 0.1], 104);
    },
    // a sleeve or a trouser leg: one thick, creased tube, 1 round and 1 long (M4.segment stretches it)
    su_limb: () => {
      const n = [{ t: 'cyl', c: [0, 0.5, 0], r: 0.94, h: 0.5, rr: 0.1, m: Y, n: [0.05, 5] }];
      for (const [y, r, x, z] of [[0.1, 0.09, 0.03, 0], [0.24, 0.07, -0.05, 0.03], [0.42, 0.1, 0.05, -0.04], [0.6, 0.07, -0.03, 0.05], [0.78, 0.09, 0.02, -0.03], [0.93, 0.07, 0, 0.02]]) n.push({ t: 'tor', c: [x, y, z], R: 0.93, r, m: Y, k: 0.09 });
      return SDF.mesh(n, [-1.16, -0.05, -1.16], [1.16, 1.05, 1.16], 74);
    },
    // the boot: black, thick in the sole. Origin at the ankle, the toe toward -z
    su_boot: () => SDF.mesh([{ t: 'ell', c: [0, -0.02, -0.075], r: [0.082, 0.072, 0.15], m: K }, { t: 'cap', a: [0, -0.02, 0.015], b: [0, 0.09, 0.012], r: 0.083, r2: 0.09, m: K, k: 0.05 }, { t: 'tor', c: [0, 0.1, 0.012], R: 0.086, r: 0.014, m: K, k: 0.006 },
      { t: 'box', c: [0, -0.088, -0.065], h: [0.088, 0.018, 0.16], rr: 0.03, m: K, k: 0.012 }, { t: 'box', c: [0, -0.1, 0.04], h: [0.076, 0.016, 0.055], rr: 0.01, m: K, k: 0.006 }], [-0.13, -0.13, -0.27], [0.13, 0.14, 0.13], 60)
  };
  for (const k in parts) { SCULPTS[k] = parts[k]; SCULPT_ORDER.push(k); }
})();

// a breath inside the helmet: in through the valve, a click, and out over the glass
SFX.suitBreath = function (t) {
  const o = Audio.dest(null, 'sfx');
  Audio.noise(t, 1.0, 0.075, 1500, 'bandpass', o, 1.3); Audio.noise(t + 0.12, 0.8, 0.05, 620, 'bandpass', o, 2.2); Audio.noise(t + 1.02, 0.04, 0.12, 2600, 'highpass', o);
  Audio.noise(t + 1.22, 1.5, 0.085, 480, 'lowpass', o, 0.9); Audio.noise(t + 1.3, 1.1, 0.03, 2100, 'bandpass', o, 1.1);
};

// ---------------------------------------------------------------- what is on your glasses
// A sheet over the picture, under the words: cracked glass, the dark goo that burst over you, the grey tunnel your
// sight goes down, and the yellow suit's visor. Drawn only while one of them is there.
const Lens = {
  cv: null, x: null, W: 960, H: 540, crackT: 0, crackO: 0, rays: null, blobs: [], gooT: 0, tun: 0, vis: 0, br: 0, brT: 0, shown: false, soft: 0,
  ready() {
    if (this.cv) return true; const g = document.getElementById('game'); if (!g) return false;
    const c = this.cv = document.createElement('canvas'); c.id = 'lens'; c.width = this.W; c.height = this.H; c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;display:none';
    g.parentNode.insertBefore(c, g.nextSibling); this.x = c.getContext('2d'); return true;
  },
  clear() { this.crackT = this.crackO = this.gooT = this.tun = this.vis = this.soft = 0; this.blobs.length = 0; if (this.cv && this.shown) { this.shown = false; this.cv.style.display = 'none'; } },
  // the whole view shatters from one point, all at once; it stays for `hold` seconds and then falls away
  crack(hold) {
    this.crackT = 0.001; this.hold = hold || 3; const R = makeRng(77), cx = this.W * 0.54, cy = this.H * 0.46; this.rays = [];
    for (let i = 0; i < 17; i++) { let a = i / 17 * 6.283 + (R() - 0.5) * 0.24, x = cx, y = cy, r = 0; const p = [[x, y]]; while (r < 1150) { const d = 24 + R() * 70 + r * 0.12; a += (R() - 0.5) * 0.3; x += Math.cos(a) * d; y += Math.sin(a) * d; r += d; p.push([x, y]); } this.rays.push(p); }
    this.rings = []; for (let k = 0; k < 6; k++) for (let i = 0; i < 17; i++) if (R() < 0.82 - k * 0.07) { const A = this.rays[i], B = this.rays[(i + 1) % 17], a = A[Math.min(A.length - 1, k + 1)], b = B[Math.min(B.length - 1, k + 1)], q = 0.4 + R() * 0.2; this.rings.push([a, [(a[0] * (1 - q) + b[0] * q) * 0.985 + cx * 0.015 + (R() - 0.5) * 12, (a[1] * (1 - q) + b[1] * q) * 0.985 + cy * 0.015], b, k]); }
  },
  // the goo: it hits, and then it runs down the glass
  goo(k) {
    this.gooT = 0.001; this.blobs.length = 0; const R = makeRng(41), cx = this.W * 0.47, cy = this.H * 0.55;
    for (let i = 0; i < 46 * k; i++) { const a = R() * 6.283, d = Math.pow(R(), 0.7) * this.H * 0.72, r = (R() < 0.2 ? 26 + R() * 44 : 5 + R() * 18) * (1 - d / this.H * 0.5); this.blobs.push({ x: cx + Math.cos(a) * d * 1.35, y: cy + Math.sin(a) * d, r, a, d, v: (r > 16 ? 9 + R() * 26 : R() * 7), l: 0, w: R() * 6 }); }
  },
  tick(dt) {
    if (this.crackT) { this.crackT += dt; if (this.crackT > this.hold + 1.2) this.crackT = 0; }
    if (this.gooT) { this.gooT += dt; for (const b of this.blobs) { b.y += b.v * dt; b.l += b.v * dt; b.v *= Math.exp(-dt * 0.12); } if (this.gooT > 12) { this.gooT = 0; this.blobs.length = 0; } }
    if (this.vis > 0) { this.brT += dt; if (this.brT > 3.7) { this.brT = 0; sfx('suitBreath'); } const q = this.brT; this.br = q > 1.2 && q < 3 ? Math.sin((q - 1.2) / 1.8 * Math.PI) : 0; }
    const on = this.crackT || this.gooT || this.tun > 0.001 || this.vis > 0 || this.soft > 0.001;
    if (!on) { if (this.shown) { this.shown = false; this.cv.style.display = 'none'; } return; }
    if (!this.ready()) return; if (!this.shown) { this.shown = true; this.cv.style.display = 'block'; }
    this.cv.style.opacity = String(clamp(1 - Math.max(Renderer.post.fade || 0, Game.fadeIn || 0), 0, 1)); this.draw();
  },
  draw() {
    const x = this.x, W = this.W, H = this.H; x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, W, H);
    if (this.soft > 0) { x.fillStyle = 'rgba(12,13,16,' + this.soft * 0.6 + ')'; x.fillRect(0, 0, W, H); }
    if (this.gooT) this.drawGoo(x);
    if (this.crackT) this.drawCrack(x);
    if (this.vis > 0) this.drawVisor(x);
    if (this.tun > 0.001) {
      // everything at the edge goes grey, then black; what is left is a small round window
      const k = this.tun, r1 = lerp(W * 0.86, W * 0.05, Math.pow(k, 0.7)), r0 = r1 * lerp(0.5, 0.12, k), g = x.createRadialGradient(W / 2, H * 0.48, Math.max(1, r0), W / 2, H * 0.48, r1);
      g.addColorStop(0, 'rgba(66,68,74,' + 0.42 * k * k + ')'); g.addColorStop(0.45, 'rgba(26,27,31,' + Math.min(0.9, 0.35 + k * 0.6) + ')'); g.addColorStop(1, 'rgba(0,0,0,' + Math.min(1, 0.3 + k * 1.4) + ')'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    }
  },
  drawCrack(x) {
    const k = smoothstep(0, 0.09, this.crackT), al = 1 - smoothstep(this.hold, this.hold + 1.2, this.crackT), W = this.W, H = this.H; if (al <= 0) return;
    const line = (p, n, w, c, o) => { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.moveTo(p[0][0] + o, p[0][1] + o); for (let i = 1; i < n; i++) x.lineTo(p[i][0] + o, p[i][1] + o); x.stroke(); };
    x.globalAlpha = al; x.lineJoin = 'miter';
    // a few of the pieces catch the light
    for (let i = 0; i < this.rings.length; i += 4) { const [a, m, b, q] = this.rings[i]; if (q / 6 > k) continue; x.fillStyle = i % 8 ? 'rgba(210,225,235,0.055)' : 'rgba(0,0,0,0.2)'; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(m[0], m[1]); x.lineTo(b[0], b[1]); x.lineTo(W * 0.54, H * 0.46); x.fill(); }
    for (const p of this.rays) { const n = Math.max(2, Math.ceil(p.length * k)); line(p, n, 2.6, 'rgba(0,0,0,0.55)', 1.4); line(p, n, 1.3, 'rgba(232,240,246,0.82)', 0); }
    for (const [a, m, b, q] of this.rings) if (q / 6 <= k) { line([a, m, b], 3, 1.8, 'rgba(0,0,0,0.45)', 1.2); line([a, m, b], 3, 0.9, 'rgba(228,236,242,0.65)', 0); }
    const g = x.createRadialGradient(W * 0.54, H * 0.46, 2, W * 0.54, H * 0.46, 70); g.addColorStop(0, 'rgba(240,246,250,0.75)'); g.addColorStop(0.3, 'rgba(225,235,242,0.28)'); g.addColorStop(1, 'rgba(225,235,242,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.globalAlpha = 1;
  },
  drawGoo(x) {
    const t = this.gooT, k = smoothstep(0, 0.13, t), al = 1 - smoothstep(8.5, 12, t), cx = this.W * 0.47, cy = this.H * 0.55; x.globalAlpha = al;
    for (let pass = 0; pass < 2; pass++) for (const b of this.blobs) {
      const X = lerp(cx, b.x, k), Y0 = lerp(cy, b.y, k), r = b.r * (0.5 + 0.5 * k), sw = Math.sin(b.w + b.l * 0.03) * 3;
      if (!pass) {
        x.fillStyle = 'rgba(7,10,6,0.93)'; x.beginPath(); x.ellipse(X + sw, Y0, r, r * 1.1, 0, 0, 6.284); x.fill();
        if (b.l > 3) { x.beginPath(); x.moveTo(X - r * 0.42, Y0 - b.l * k); x.quadraticCurveTo(X - r * 0.5 + sw, Y0 - b.l * 0.4, X - r * 0.85 + sw, Y0); x.lineTo(X + r * 0.85 + sw, Y0); x.quadraticCurveTo(X + r * 0.5 + sw, Y0 - b.l * 0.4, X + r * 0.42, Y0 - b.l * k); x.fill(); }
      } else if (r > 7) { x.strokeStyle = 'rgba(120,190,96,0.4)'; x.lineWidth = r * 0.09; x.beginPath(); x.arc(X + sw, Y0, r * 0.72, 2.5, 4.4); x.stroke(); x.fillStyle = 'rgba(225,245,215,0.45)'; x.beginPath(); x.ellipse(X + sw - r * 0.34, Y0 - r * 0.42, r * 0.13, r * 0.08, -0.7, 0, 6.284); x.fill(); }
    }
    x.globalAlpha = 1;
  },
  // the inside of the helmet: the rubber round the window, its curve catching the light, your breath on the glass
  drawVisor(x) {
    const W = this.W, H = this.H, k = this.vis, w = W * 0.472, h = H * 0.455, cx = W / 2, cy = H * 0.485, path = (e) => { x.beginPath(); for (let i = 0; i <= 72; i++) { const a = i / 72 * 6.284, c = Math.cos(a), s = Math.sin(a), f = q => Math.sign(q) * Math.pow(Math.abs(q), 0.62); const X = cx + f(c) * (w + e), Y = cy + f(s) * (h + e) + (s > 0 ? Math.abs(c) * -14 : 0); if (i) x.lineTo(X, Y); else x.moveTo(X, Y); } x.closePath(); };
    x.save(); x.globalAlpha = k; x.fillStyle = 'rgb(9,9,10)'; path(0); x.rect(W + 40, -40, -W - 80, H + 80); x.fill('evenodd');
    for (const [e, lw, c] of [[-1, 9, 'rgba(38,38,41,0.95)'], [-4, 2.4, 'rgba(120,122,128,0.5)'], [11, 5, 'rgba(26,26,28,1)'], [22, 3, 'rgba(48,46,40,0.9)'], [-13, 1, 'rgba(160,205,190,0.2)']]) { x.strokeStyle = c; x.lineWidth = lw; path(e); x.stroke(); }
    // the suit's own faint marks round the edge
    x.strokeStyle = 'rgba(150,205,185,0.24)'; x.lineWidth = 1.2; for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const y = cy + (i - 3) * 26, l = i % 3 ? 7 : 15; x.beginPath(); x.moveTo(cx + s * (w - 34), y); x.lineTo(cx + s * (w - 34 - l), y); x.stroke(); }
    // the curve of the glass: two long soft streaks, a haze low down that comes and goes
    path(-6); x.clip(); let g = x.createLinearGradient(W * 0.1, 0, W * 0.42, H * 0.6); g.addColorStop(0, 'rgba(210,225,235,0.1)'); g.addColorStop(0.35, 'rgba(210,225,235,0.03)'); g.addColorStop(0.36, 'rgba(210,225,235,0)'); g.addColorStop(1, 'rgba(210,225,235,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    g = x.createRadialGradient(cx, H * 0.98, 20, cx, H * 0.98, H * 0.62); g.addColorStop(0, 'rgba(205,212,216,' + (0.1 + 0.3 * this.br) + ')'); g.addColorStop(1, 'rgba(205,212,216,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    g = x.createRadialGradient(cx, cy, H * 0.42, cx, cy, W * 0.52); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.62)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.restore();
  }
};

// ---------------------------------------------------------------- everything drawn in the finale
// where the wreck lies (FinaleArt.wreck): the middle of his chest on the floor, the way his head points, the way to you
const WRECK = (() => {
  const h = V3.normalize(V3.create(), V3.set(V3.create(), -0.985, 0, -0.17)), n = V3.create(); V3.cross(n, h, V3.set(V3.create(), 0, 1, 0));
  return { at: [-15.25, 0.02, -370.85], h, n, up: V3.set(V3.create(), 0, 1, 0), down: V3.set(V3.create(), 0, -1, 0), head: [2.45, 0.98, 0.35], face: [-0.12, 0.3, 0.95],
    legs: [
      [-1.5, 1.2, 0.55, [0.25, 0.9, 0.62], [-0.35, 0.62, -0.75], 1.75, 1.9], [-1.5, 1.25, -0.7, [0.3, 0.95, -0.5], [-0.2, 0.45, 0.9], 1.75, 1.9], [-2.3, 1.2, 0.62, [-0.28, 0.75, 0.75], [0.42, 0.75, -0.6], 1.75, 1.85],
      [-2.35, 1.25, -0.72, [-0.45, 0.85, -0.45], [0.5, 0.3, 0.75], 1.75, 1.85], [-3.0, 0.95, 0.35, [-0.8, 0.35, 0.6], [-0.42, -0.62, 0.55], 1.6, 1.7]
    ],
    arms: [[1, [1.0, 0.36, 0.82], [1.3, 0.5, 1.6], [1.95, 0.17, 2.45], [0.45, 0.12, 0.88], 0.62], [-1, [1.0, 0.4, -0.82], [1.7, 0.62, -1.6], [2.4, 0.16, -2.2], [0.8, -0.05, -0.5], 0.4]],
    rods: [[[0.6, 0.12, -0.4], [0.5, 1.5, -1.7], [0.95, 2.9, -1.9]], [[0.75, 0.12, -0.4], [1.3, 1.2, -1.9], [2.2, 2.2, -2.3]], [[0.5, 0.1, -0.4], [-0.3, 0.3, -2.0], [-0.9, 1.5, -2.6]]],
    dead: [[[-1.2, 0.75, 0.7], [-0.75, 0.14, 1.95]], [[-2.0, 0.6, 0.85], [-1.85, 0.12, 2.1]], [[-1.1, 0.85, -0.6], [-0.5, 0.2, -1.8]]],
    toys: [['rt_bear', -1.75, 1.78, 0.2, 2.7, 0.3, 0.4, 2.2, [0.86, 0.72, 0.6]], ['rt_rabbit', -2.55, 1.72, 0.1, 3.3, -0.2, -0.5, 2.1, [0.72, 0.8, 1.0]], ['rt_duck', 0.9, 0.2, 1.55, 2.6, 0.2, 1.4, 1.9, [0.9, 0.8, 0.62]], ['rt_block', -0.35, 0.16, 1.9, 0.5, 0.2, 0.0, 1.7, [0.86, 0.8, 0.7]], ['rt_robot', -1.35, 0.3, 1.5, 3.5, 0.5, 1.3, 1.9, [0.75, 0.8, 0.78]], ['rt_doll', 1.75, 0.2, 1.5, 2.9, -1.3, 0.3, 1.9, [0.84, 0.78, 0.7]], ['rt_block', 2.9, 0.15, 1.7, 1.1, 0.0, 0.0, 1.6, [0.7, 0.74, 0.82]]]
  };
})();
const _fa = { m: M4.create(), n: M4.create(), o: M4.create(), w: M4.create(), p: V3.create(), q: V3.create(), r: V3.create(), u: V3.create(), f: V3.create(), z: [0, 0, 0] };
const FinaleArt = {
  ch: [], scorch: [], fires: [], pl: null, plT: 0, rub: null, wreckM: null, hot: 0, pil: 0, hole5: 0, ox: null, mir: 0, bits: [],
  reset() { this.ch.length = 0; this.scorch.length = 0; this.fires.length = 0; this.bits.length = 0; this.pl = null; this.plT = 0; this.hot = 0; this.pil = 0; this.hole5 = 0; this.t = 0; this.T5 = null; },
  tint(it, r, g, b) { if (it) { it.tint[0] = r; it.tint[1] = g === undefined ? r : g; it.tint[2] = b === undefined ? r : b; } return it; },
  glow(it, r, g, b) { if (it) { it.emis[0] = r; it.emis[1] = g; it.emis[2] = b; } return it; },
  // everything pushed since n0, carried by the matrix M
  carry(n0, M) { const R = RenderQueue; for (let i = n0; i < R.count; i++) { M4.multiply(_fa.o, M, R.items[i].model); R.items[i].model.set(_fa.o); } },
  // and all of it once more behind a mirror standing in the plane x = X (queue: sculpts, then models)
  mirror(n0, a0, X, only) {
    const R = RenderQueue, A = AssetQueue, n1 = R.count, a1 = A.count, flip = (o, m) => { for (let i = 0; i < 16; i++) o[i] = i % 4 ? m[i] : -m[i]; o[12] += 2 * X; };
    for (let i = n0; i < n1; i++) {
      const s = R.items[i]; if (only) { _fa.o.set(s.model); flip(s.model, _fa.o); s.flip = true; s.castShadow = false; continue; }
      const d = R.push(s.mesh, s.mat, false); if (!d) return; flip(d.model, s.model); d.tint.set(s.tint); d.emis.set(s.emis); d.tk = s.tk; if (s.skin) { d.skin = s.skin; R.skins++; } d.flip = true;
    }
    for (let i = a0; i < a1; i++) {
      const s = A.items[i], d = only ? s : A.items[A.count]; if (!only) { if (A.count >= A.cap) return; A.count++; d.asset = s.asset; d.tint.set(s.tint); d.emis.set(s.emis); }
      _fa.o.set(s.matrix); flip(d.matrix, _fa.o); d.shadow = false; d.flip = true;
    }
  },

  // ---------------------------------------------------------------- built once
  build5(L, S) {
    // the P pillar, on its own so that it can come down: its foot at the origin
    const B = makeMeshBuilder(), b = (x0, y0, z0, x1, y1, z1, m) => B.box(x0, y0, z0, x1, y1, z1, m), Y = MAT.toyYellow, R = MAT.toyRed;
    b(-0.7, 0, -0.7, 0.7, 12.5, 0.7, Y); for (let y = 1.5; y < 12; y += 1.5) b(-0.73, y, -0.73, 0.73, y + 0.35, 0.73, R);
    b(-1.0, 12.3, -1.0, 1.0, 12.5, 1.0, R); b(-0.86, 0.5, -0.86, 0.86, 0.8, 0.86, MAT.wood);
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, x = Math.cos(a) * 0.95, z = Math.sin(a) * 0.95; b(x - 0.06, 12.5, z - 0.06, x + 0.06, 12.62, z + 0.06, MAT.lens); }
    b(-1.55, 12.5, -0.3, -0.7, 16.7, 0.3, R); b(-0.7, 15.85, -0.3, 0.85, 16.7, 0.3, R); b(-0.7, 14.05, -0.3, 0.85, 14.9, 0.3, R); b(0.85, 14.25, -0.3, 1.55, 16.5, 0.3, R); b(-1.4, 12.65, -0.32, -0.85, 16.55, 0.32, Y);
    PRIM.fin_pillar = B.finish();
    // the dome's glass, all over the courtyard: thin bent splinters, thick near where he came down
    const G = makeMeshBuilder(), rn = makeRng(509);
    for (let i = 0; i < 420; i++) {
      const a = rn() * 6.283, d = Math.pow(rn(), 0.75) * 9.5, x = Math.cos(a) * d, z = Math.sin(a) * d, y = 0.035 + rn() * 0.03, s = 0.04 + Math.pow(rn(), 2.2) * 0.34, h = rn() * 6.283, tl = (rn() - 0.3) * 0.5 * s, P = [];
      for (let k = 0; k < 3; k++) { const q = h + k * 2.1 + rn() * 0.7, e = s * (0.5 + rn() * 0.8); P.push([x + Math.cos(q) * e, y + (k === 0 ? Math.max(0, tl) : 0), z + Math.sin(q) * e]); }
      const ux = P[1][0] - P[0][0], uy = P[1][1] - P[0][1], uz = P[1][2] - P[0][2], vx = P[2][0] - P[0][0], vy = P[2][1] - P[0][1], vz = P[2][2] - P[0][2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1, sg = ny < 0 ? -1 : 1; nx *= sg / l; ny *= sg / l; nz *= sg / l;
      const v = P.map(p => G.vert(p[0], p[1], p[2], nx, ny, nz, MAT.enamel)); if (sg > 0) G.tri(v[0], v[1], v[2]); else G.tri(v[0], v[2], v[1]);
    }
    PRIM.fin_glass = G.finish();
    // (the renderer sent its shapes up before any level was built: these two go up here)
    if (Renderer.ok) for (const n of ['fin_pillar', 'fin_glass']) Renderer.meshes[n] = Renderer.uploadMesh(PRIM[n]);
  },

  // ---------------------------------------------------------------- each frame
  tick(dt) {
    this.t = (this.t || 0) + dt; Lens.tick(dt); this.plT = Math.min(1, this.plT + dt * 1.9);
    for (const c of this.ch) { if (c.rest) continue; c.v[1] -= 13 * dt; V3.addScaled(c.p, c.p, c.v, dt); c.a += c.w * dt; if (c.p[1] < c.y + c.s * 0.4 && c.v[1] < 0) { c.p[1] = c.y + c.s * 0.4; if (Math.abs(c.v[1]) < 2.2) c.rest = true; else if (c.s > 0.4 && c.v[1] < -7) { sfx('thump', c.p); Particles.burst(c.p, 8, 'debris'); if (V3.dist(c.p, Player.cam.eye) < 9) Player.addTrauma(0.16); } c.v[1] *= -0.28; c.v[0] *= 0.5; c.v[2] *= 0.5; c.w *= 0.4; } }
    for (const f of this.fires) if (f[4] !== undefined) f[4] -= dt;
    for (let i = this.fires.length - 1; i >= 0; i--) if (this.fires[i][4] !== undefined && this.fires[i][4] <= 0) this.fires.splice(i, 1);
  },
  chunk(x, y, z, vx, vy, vz, s, fl, mat) { if (this.ch.length > 34) this.ch.shift(); this.ch.push({ p: V3.set(V3.create(), x, y, z), v: V3.set(V3.create(), vx, vy, vz), a: gameRng() * 6, w: (gameRng() - 0.5) * 12, s, y: fl || 0, k: gameRng(), m: mat || MAT.concrete }); },
  blast(x, y, z, k) {
    for (let i = 0; i < 6 * k; i++) { const a = gameRng() * 6.28, v = 1.5 + gameRng() * 4; this.chunk(x, y + 0.2, z, Math.cos(a) * v, 4 + gameRng() * 5 * k, Math.sin(a) * v, 0.1 + gameRng() * 0.26 * k, y > 1 ? -9 : 0, gameRng() < 0.3 ? MAT.steel : MAT.concrete); }
    if (y < 1) { this.scorch.push([x, z, 0.8 + k * 0.9, gameRng() * 6]); if (this.scorch.length > 9) this.scorch.shift(); this.fires.push([x, 0, z, 0.8 + k * 0.5, 7 + gameRng() * 5]); }
  },
  // the floor over him goes up in slabs
  plates(bx, bz) {
    const R = makeRng(88); this.pl = []; this.plT = 0;
    for (let i = 0; i < 13; i++) { const a = i / 13 * 6.283 + (R() - 0.5) * 0.3, r = 2.05 + R() * 0.5; this.pl.push([bx + Math.cos(a) * r, bz + Math.sin(a) * r, a, 0.9 + R() * 0.7, 0.7 + R() * 0.7, 0.55 + R() * 0.75, R() < 0.35 ? 1 : 0]); }
    for (let i = 0; i < 12; i++) { const a = R() * 6.28, v = 2 + R() * 4; this.chunk(bx, 0.4, bz, Math.cos(a) * v, 6 + R() * 5, Math.sin(a) * v, 0.16 + R() * 0.4); }
  },
  // (him: what ran out of the wound stays on his stomach and goes down it; none of it comes your way)
  gush(p, him) { if (him) { this.belly = Array.from({ length: 26 }, (_, i) => { const a = gameRng() * 6.28, r = 0.05 + 0.3 * Math.sqrt(gameRng()); return [Math.cos(a) * r, Math.sin(a) * r * 0.8, 0.05 + gameRng() * 0.1, 0.1 + gameRng() * 0.5, gameRng()]; }); this.bellyT = 0; Particles.burst(p, 6, 'steam'); return; } for (let i = 0; i < 3; i++) Particles.burst(p, 8, 'steam'); this.bits.length = 0; for (let i = 0; i < 16; i++) this.bits.push({ p: V3.copy(V3.create(), p), v: V3.set(V3.create(), (gameRng() - 0.5) * 3, 1 + gameRng() * 2.4, 1.4 + gameRng() * 2.6), r: 0.02 + gameRng() * 0.045, t: 0 }); },

  // ---------------------------------------------------------------- flames: tongues, a glow at the root and smoke
  list() {
    const s = Ending.st, F = this.fires.slice(); if (s >= 10 && s < 20) F.push(...FIN.fires4); else if (s >= 20 && s < 23 && this.hole5) F.push(...FIN.fires5);
    if (s === 18 || (s >= 12 && s < 20)) F.push([FIN.pit[0] - 1.2, -0.4, FIN.pit[1] + 0.6, 1.5], [FIN.pit[0] + 1.0, -0.4, FIN.pit[1] - 0.8, 1.7]);
    return F;
  },
  sprites() {
    const e = Player.cam.eye, T = Game.time, F = this.list().filter(f => Math.hypot(f[0] - e[0], f[1] - e[1], f[2] - e[2]) < 48).sort((a, b) => Math.hypot(a[0] - e[0], a[2] - e[2]) - Math.hypot(b[0] - e[0], b[2] - e[2])).slice(0, 15), Z = _fa.z, up = _fa.u, W = SpriteWriter, fr = q => q - Math.floor(q);
    // (the fire up the shaft, behind the broken dome: soft, and never still)
    if (this.hole5 && Ending.st >= 20) for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.4, g = 0.6 + 0.4 * noise1(T * 2.1 + i * 9); W.put(-14 + Math.cos(a) * 1.7, 21.3, -368.4 + Math.sin(a) * 1.5, 1.4, 0.46, 0.1, -0.16 * g, 2.6 + g, 0, 0, i * 0.17, 0.4, Z); }
    const lit = this.hot;
    for (let i = 0; i < F.length; i++) {
      const [x, y, z, s] = F[i], left = F[i][4] === undefined ? 1 : Math.min(1, F[i][4] / 3), k = s * left, sd = fr(x * 3.17 + z * 1.71); if (W.n > PARTICLE_MAX - 12) return;
      // smoke behind, rolling up and off
      for (let j = 0; j < 3; j++) { const u = fr(T * 0.16 + j / 3 + sd), a = Math.sin(u * Math.PI) * 0.34 * left; W.put(x + Math.sin(T * 0.7 + j * 2 + sd * 9) * 0.3 * k * u, y + k * (0.8 + u * 3.1), z + Math.cos(T * 0.6 + j * 3) * 0.25 * k * u, 0.09 + 0.12 * (1 - u), 0.07 + 0.05 * (1 - u), 0.06, a, k * (0.7 + u * 1.5), u * 2 + j, 1, fr(sd + j * 0.37), u, Z); }
      W.put(x, y + 0.35 * k, z, 1.3, 0.5, 0.13, -0.17 * left * (0.85 + 0.15 * Math.sin(T * 17 + sd * 40)), 2.1 * k, 0, 0, sd, 0.4, Z);
      for (let j = 0; j < 7; j++) {
        const u = fr(T * (0.95 + 0.25 * fr(sd + j * 0.31)) + j / 7 + sd * 3), o = fr(sd * 7 + j * 0.618) - 0.5, o2 = fr(sd * 5 + j * 0.387) - 0.5, w = 1 - u * 0.75, a = smoothstep(0, 0.12, u) * (1 - u) * 1.05;
        W.put(x + o * 1.15 * k * w, y + k * (0.24 + u * 1.05), z + o2 * 1.0 * k * w, 2.5, 2.2, 1.9, -a * left, k * (0.62 - 0.3 * u) * (1 - Math.abs(o) * 0.5), (o - 0.0) * 0.5, 4, fr(sd + j * 0.173), 0.15 + u * 0.7, up);
      }
      if (fr(T * 3.1 + sd * 11) < 0.25) { const u = fr(T * 0.9 + sd); W.put(x + Math.sin(T * 5 + i) * 0.5 * k, y + k * (0.8 + u * 2.2), z + Math.cos(T * 4 + i) * 0.4 * k, 3, 1.3, 0.4, -(1 - u), 0.03, 0, 5, sd, u, Z); }
    }
  },

  // ---------------------------------------------------------------- submit
  submit(vis) {
    if (!Sculpt.ready('po_head')) return; const s = Ending.st;
    if (s < 20 && vis[4]) this.core(s); else if (s >= 20 && vis[5]) this.home(s);
    if (s === 11 || s === 13 || s === 14) Escape.drawPosie();
    const R = RenderQueue;
    if (this.belly && s >= 16 && s <= 18) { const M = Monster, k = M.k, p = this.bq || (this.bq = V3.create()), t = (this.bellyT += 1 / 60); for (const [x, y, r, v, f] of this.belly) { const g = smoothstep(0, 0.25, t - f * 0.2), d = Math.min(0.75, v * Math.max(0, t - 0.3) * 0.32); if (g <= 0) continue; M.low(p, x, 1.62 + y - d, -0.5 - 0.07 * f + d * 0.12); const q = this.tint(R.trs('sphereLow', MAT.gel, p[0], p[1], p[2], M.yaw, 0, 0, r * k * g, r * k * g * (1 + 1.2 * d), r * k * g * 0.6, false), 0.1, 0.42, 0.13); if (q) this.glow(q, 0.004, 0.03, 0.008); if (d > 0.1) { M.low(p, x, 1.62 + y - d * 0.5, -0.49 + d * 0.06); const w = this.tint(R.trs('sphereLow', MAT.gel, p[0], p[1], p[2], M.yaw, 0, 0, r * k * 0.34, d * k * 0.55, r * k * 0.25, false), 0.1, 0.42, 0.13); if (w) this.glow(w, 0.004, 0.03, 0.008); } } }
    for (const c of this.ch) this.tint(R.trs('box', c.m, c.p[0], c.p[1], c.p[2], c.a, c.a * 0.7, c.a * 0.4, c.s * (1 + c.k * 0.7), c.s * (0.5 + c.k * 0.4), c.s), 0.62 + 0.3 * c.k);
    for (let i = this.bits.length - 1; i >= 0; i--) { const b = this.bits[i], dt = 1 / 60; b.v[1] -= 9 * dt; V3.addScaled(b.p, b.p, b.v, dt); b.t += dt; if (b.t > 1.2) { this.bits.splice(i, 1); continue; } this.tint(R.trs('sphereLow', MAT.gel, b.p[0], b.p[1], b.p[2], 0, 0, 0, b.r, b.r * 1.3, b.r, false), 0.12, 0.2, 0.1); }
  },
  core(s) {
    const R = RenderQueue, H = FIN.hole, E = Ending, T = Game.time, m = _fa.m;
    // ---- the way in: the engine through the wall, on its side a little, and the wall round it
    if (!this.rub) {
      const r = makeRng(66); this.rub = [];
      for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283, d = 2.25 + r() * 0.35, y = 1.5 + Math.sin(a) * d; if (y < 0.1) continue; this.rub.push([7.86 + r() * 0.16, y, H + Math.cos(a) * d * 1.05, 0.34 + r() * 0.4, 0.42 + r() * 0.42, 0.4 + r() * 0.44, r() * 0.5 - 0.25, r() * 0.4, a, r() < 0.4 ? MAT.brick : MAT.concrete, 0.7 + r() * 0.3]); }
      for (let i = 0; i < 46; i++) { const a = r() * 6.28, d = Math.pow(r(), 0.7) * 4.2, x = 7.3 - Math.abs(Math.cos(a)) * d * 1.25, z = H + Math.sin(a) * d, q = 0.1 + Math.pow(r(), 2) * 0.55; if (Math.hypot(x - FIN.lie[0], z - FIN.lie[1]) < 1.1) continue; this.rub.push([x, q * 0.32, z, q * (0.8 + r() * 0.8), q * 0.7, q, r() * 6, r() * 0.8, r() * 0.8, r() < 0.5 ? MAT.brick : r() < 0.7 ? MAT.concrete : MAT.wood, 0.6 + r() * 0.4]); }
    }
    let it = R.push('cyl', MAT.screen, false); if (it) { M4.segment(it.model, V3.set(_fa.p, 7.99, 1.5, H), V3.set(_fa.q, 7.95, 1.5, H), 2.42); this.tint(it, 0.05); }
    for (const q of this.rub) this.tint(R.trs('box', q[9], q[0], q[1], q[2], q[6], q[7], q[8], q[3], q[4], q[5]), q[10], q[10] * 0.96, q[10] * 0.9);
    const n0 = R.count, X = ESC.track; Express.engine(0, [0.5, 0.47, 0.42], null);
    // (its nose, +z in its own space, points west into the Core; the tail stays in the dark of the tunnel)
    M4.compose(m, FIN.wreck[0], 0.42, FIN.wreck[1], -Math.PI / 2, 0.09, 0.2, 1, 1, 1); M4.compose(_fa.n, -X, 0, 0, 0, 0, 0, 1, 1, 1); M4.multiply(_fa.w, m, _fa.n); this.carry(n0, _fa.w);
    for (let i = n0; i < R.count; i++) { const e = R.items[i].emis; if (e[0] > 0.5) { const f = noise1(T * 13) > 0.1 ? 0.75 : 0.1; e[0] *= f; e[1] *= f; e[2] *= f; } }
    // ---- the two of them under the lintel, holding it up
    const sh = Math.sin(T * 13) * 0.012; if (s <= 14) { Escape.drawBig('hg', Escape.hugP, V3.set(_fa.p, 7.62, 3.36 + sh, H - 1.15)); Escape.drawBig('lv', Escape.lovP, V3.set(_fa.q, 7.62, 3.3 - sh, H + 1.2)); }
    this.tint(R.trs('box', MAT.concrete, 7.66, 3.72 + sh * 0.5, H, 0, 0, 0.03, 0.5, 0.5, 5.4), 0.8); this.tint(R.trs('box', MAT.steel, 7.5, 3.44 + sh * 0.5, H, 0, 0, 0.03, 0.16, 0.12, 5.6), 0.5);
    // ---- Posie, beside you on the floor until you are up
    if (s === 10 && (E.b === 'dark' || E.b === 'wake' || E.b === 'rise')) { const [x, z] = FIN.lie, up = E.b === 'rise' ? smoothstep(0, 1.5, E.bt) : 0; this.doll(x + 0.62, 0, z - 0.52, Math.atan2(0.62 - 0.5 * up, -0.52), 0.05 * Math.sin(T * 0.9), -0.1 + 0.45 * up + 0.04 * Math.sin(T * 1.6), E.b === 'rise' ? 0 : -0.24); }
    // ---- where he comes up, and the slabs of it
    for (const [x, z, r, a] of this.scorch) this.tint(R.trs('cyl', MAT.burnt, x, 0.008, z, a, 0, 0, r, 0.006, r * 0.85, false), 0.24);
    if (E.burst) this.pitAt(FIN.burst[0], FIN.burst[1], 1.95, this.pl, this.plT, 0.35);
    else if (s === 12) { const k = clamp(E.t / 0.8, 0, 1); for (let i = 0; i < 5; i++) { const a = i * 1.257; this.tint(R.trs('box', MAT.concrete, FIN.burst[0] + Math.cos(a) * 0.8, 0.02 + 0.1 * k + 0.05 * k * Math.sin(T * 40 + i), FIN.burst[1] + Math.sin(a) * 0.8, a, 0.12 * k, 0.1 * k, 1.2, 0.08, 1.1), 0.6); } }
    if (s >= 12) { if (!this.pp) { const r = makeRng(31); this.pp = []; for (let i = 0; i < 17; i++) { const a = i / 17 * 6.283 + (r() - 0.5) * 0.2; this.pp.push([FIN.pit[0] + Math.cos(a) * 3.35, FIN.pit[1] + Math.sin(a) * 3.35, a, 1.1 + r() * 0.8, 0.8 + r() * 0.8, -0.2 + r() * 0.7, r() < 0.4 ? 1 : 0]); } } this.pitAt(FIN.pit[0], FIN.pit[1], 3.3, this.pp, 1, 1); }
    if (s === 13 && E.gird) this.girder();
  },
  // a hole burnt through the floor: black, something hot a long way down in it, broken slabs standing round the edge
  pitAt(x, z, r, slabs, k, hot) {
    const R = RenderQueue, T = Game.time; this.tint(R.trs('cyl', MAT.screen, x, 0.012, z, 0, 0, 0, r, 0.004, r * 0.95, false), 0.03);
    if (hot > 0) for (let i = 0; i < 6; i++) { const a = i * 1.047 + 0.4, d = r * (i % 2 ? 0.5 : 0.24), g = hot * (0.55 + 0.45 * noise1(T * 2.3 + i * 7)); this.glow(this.tint(R.trs('cyl', MAT.burnt, x + Math.cos(a) * d, 0.017 + i * 0.0015, z + Math.sin(a) * d, a, 0, 0, r * 0.26, 0.002, r * 0.13, false), 0.1), 1.3 * g, 0.36 * g, 0.06 * g); }
    if (slabs) for (const [sx, sz, a, w, l, tl, st] of slabs) { const u = 1 - Math.pow(1 - k, 3), t = tl * u; this.tint(R.trs('box', st ? MAT.steel : MAT.concrete, sx + Math.cos(a) * 0.1, 0.06 + Math.sin(Math.max(0, t)) * l * 0.42, sz + Math.sin(a) * 0.1, Math.PI / 2 - a, t, 0, w, 0.11, l), st ? 0.4 : 0.66); }
  },
  girder() {
    const R = RenderQueue, E = Ending, [x0, x1, y, z] = FIN.girder, f = E.gfall, o = E.gout, n0 = R.count, c = [0.62, 0.5, 0.42], L = 3.7;
    this.tint(R.trs('box', MAT.rustIron, 0, 0, 0, 0, 0, 0, L, 0.05, 0.34), ...c); this.tint(R.trs('box', MAT.rustIron, 0, 0.42, 0, 0, 0, 0, L, 0.05, 0.34), ...c); this.tint(R.trs('box', MAT.rustIron, 0, 0.21, 0, 0, 0, 0, L, 0.4, 0.05), ...c);
    for (const q of [-1.5, -0.5, 0.5, 1.5]) this.tint(R.trs('box', MAT.steel, q, 0.21, 0, 0, 0, 0, 0.05, 0.37, 0.28), 0.5);
    this.tint(R.trs('cyl', MAT.rubber, -1.5, 0.44, 0.05, 0, 0.4, 1.1, 0.02, 1.2, 0.02), 1.6, 0.3, 0.25);
    const dx = -0.3 * E.gk + 0.12 * E.gkick * Math.sin(Game.time * 40), px = 6.55 + dx - 2.4 * Math.min(1, o * 1.4), py = y + 0.5 + (1 - f) * (1 - f) * 7 - 14 * Math.max(0, o - 0.42) ** 2;
    if (py < -1) { R.count = n0; return; }
    M4.compose(_fa.m, px, py, z, 0.12 + 0.5 * o, 0.06 * E.gkick, 0.13 + 0.05 * E.gk - 0.9 * Math.max(0, o - 0.25), 1, 1, 1); this.carry(n0, _fa.m);
  },
  // Posie standing free. lean: tips her over at the feet (negative = toward what she faces)
  doll(x, y, z, yaw, hy, hp, lean, roll) {
    const D = Cast.doll, sp = V3.copy(_fa.r, D.pos), a = D.yaw, b = D.headYaw, c = D.headPitch, bl = D.blink, n0 = RenderQueue.count; V3.set(D.pos, 0, 0, 0); D.yaw = 0; D.headYaw = hy || 0; D.headPitch = hp || 0; const q = Game.time % 4.3; D.blink = q < 0.16 ? 1 - Math.abs(q - 0.08) / 0.08 : 0;
    Cast.submitDoll(); V3.copy(D.pos, sp); D.yaw = a; D.headYaw = b; D.headPitch = c; D.blink = bl;
    M4.compose(_fa.m, x, y, z, yaw, lean || 0, roll || 0, 1, 1, 1); this.carry(n0, _fa.m);
  }
};
Object.assign(FinaleArt, {
  // ---------------------------------------------------------------- Sunnyside Home
  home(s) {
    const R = RenderQueue, T = Game.time, E = Ending, H = FIN.hulk;
    // the pillar: standing, or on its way down (pil: how far it has tipped)
    const py = this.pil > 1.2 ? 0.75 : 0; let it = R.push('fin_pillar', MAT.toyRed); if (it) M4.compose(it.model, -15, py, -366, -0.1 * this.pil, -this.pil, 0.05 * this.pil, 1, 1, 1);
    if (this.hole5) this.broken(H, T);
    if (E.ol) this.oliver(E.ol);
    if (E.ps5 && !(s >= 24 || E.b === 'stand')) { const p = E.ps5; this.doll(p.x, p.y || 0, p.z, p.yaw, p.hy, p.hp, p.lean, p.roll); }
    if (E.block) { const b = E.block; it = R.push('rt_block', MAT.wood); if (it) M4.compose(it.model, b.p[0], b.p[1], b.p[2], b.a, b.a * 1.7, b.a * 0.6, 1.15, 1.15, 1.15); }
    if (E.mir5) this.handMirror(E.mir5);
    if (s >= 23) this.gather(s);
  },
  // what is left of the machine: flat on its back where it came down, legs curled up in the air like a dead spider's, one
  // of them torn off, its chest sprung open to the ceiling, its head turned to you. A along him (toward his head), up, C
  // toward you, in metres from the middle of his chest
  wreck() {
    const R = RenderQueue, T = Game.time, M = Monster, k = Monster.BURNT, O = WRECK.at, H = WRECK.h, N = WRECK.n, q0 = R.count, V = this.wv || (this.wv = Array.from({ length: 8 }, () => V3.create())), [a, b, c, d, e, f, g, u] = V; let it;
    const P = (o, x, y, z) => V3.set(o, O[0] + H[0] * x + N[0] * z, O[1] + y, O[2] + H[2] * x + N[2] * z), D = (o, x, y, z) => V3.normalize(V3.set(o, H[0] * x + N[0] * z, y, H[2] * x + N[2] * z), o), UP = WRECK.up, DN = WRECK.down;
    const rod = (p, q, w, mat, l) => this.tint(R.seg('box', mat || MAT.steel, p, q, w), l || 0.35);
    it = R.push('wk_chest', MAT.steel); if (it) basisMatrix(it.model, P(a, 0, 0, 0), H, UP, N, 1, 1, 1); this.tint(it, 0.46, 0.42, 0.4);
    // the body behind it, belly up. (its own down is up, its tail points away from his head)
    V3.set(e, -H[0], 0, -H[2]); V3.cross(f, DN, e); const cr = 0.16; for (let i = 0; i < 3; i++) { g[i] = DN[i] * Math.cos(cr) + f[i] * Math.sin(cr); u[i] = f[i] * Math.cos(cr) - DN[i] * Math.sin(cr); }
    it = R.push('rn_chassis', MAT.burnt); if (it) { basisMatrix(it.model, P(a, -1.95, 0.98, -0.1), u, g, e, k, k, k); _fa.o.set(it.model); } this.tint(it, 0.42, 0.39, 0.37);
    rod(P(a, -0.95, 0.2, 0), P(b, -1.7, 0.8, -0.05), 0.1); for (let i = 0; i < 3; i++) { P(a, -1.1 - i * 0.2, 0.3 + i * 0.17, 0); this.tint(R.trs('box', i % 2 ? MAT.copper : MAT.steel, a[0], a[1], a[2], 0.3, 0.2 * i, 0.4, 0.26, 0.1, 0.22), 0.4); }
    // the legs. (hip, then which way the thigh and the shin go: all measured along him, up, toward you)
    WRECK.legs.forEach(([hx, hy, hz, t, s, lt, ls], i) => {
      P(a, hx, hy, hz); D(e, ...t); D(f, ...s); const tw = i === 1 && Ending.st >= 20 ? 0.05 * Math.max(0, noise1(T * 3.1) - 0.72) * 6 : 0; f[1] += tw; V3.normalize(f, f); V3.addScaled(b, a, e, lt); V3.addScaled(c, b, f, ls);
      this.tint(R.trs('sphere', MAT.steel, a[0], a[1], a[2], 0, 0, 0, 0.23, 0.23, 0.23), 0.3);
      V3.set(g, 0, 1, 0.12); this.tint(Proto.seg('pt_femur', MAT.spiderIron, a, b, 1.35, 1.14 * k, g), 0.5, 0.46, 0.44); this.tint(Proto.seg('pt_shin', MAT.spiderIron, b, c, 1.65, 1.2 * k, g), 0.5, 0.46, 0.44);
    });
    // the one that came off, across the boards
    P(a, -2.3, 0.16, 2.5); P(b, -4.0, 0.2, 2.3); P(c, -5.2, 0.08, 1.1); V3.set(g, 0, 1, 0.3); this.tint(Proto.seg('pt_femur', MAT.spiderIron, a, b, 1.35, 1.14 * k, g), 0.5, 0.46, 0.44); this.tint(Proto.seg('pt_shin', MAT.spiderIron, b, c, 1.65, 1.15 * k, g), 0.5, 0.46, 0.44);
    P(a, -2.2, 0.18, 2.5); Ruin.wires(a, 4, 0.12, 2);
    // the arms, thrown out: one toward you with its fingers curled up, one behind him
    for (const [s, sh, el, wr, fd, cu] of WRECK.arms) {
      P(a, ...sh); P(b, ...el); P(c, ...wr); rod(a, b, 0.088); rod(b, c, 0.074, MAT.steel, 0.32); V3.lerp(d, a, b, 0.12); V3.lerp(g, a, b, 0.9); d[1] -= 0.11; g[1] -= 0.09; this.tint(R.seg('cylLow', MAT.copper, d, g, 0.035), 0.6);
      this.tint(R.trs('sphere', MAT.steel, a[0], a[1], a[2], 0, 0, 0, 0.21, 0.21, 0.21), 0.35); this.tint(R.trs('sphere', MAT.steel, b[0], b[1], b[2], 0, 0, 0, 0.14, 0.14, 0.14), 0.45); D(e, ...fd); Ruin.hand(c, e, DN, cu, s, 1.95);
    }
    // the rods that were his wings, bent under him and up behind; the three dead arms lying as they fell
    for (const [p, q, w] of WRECK.rods) { P(a, ...p); P(b, ...q); P(c, ...w); this.tint(R.seg('cyl', MAT.steel, a, b, 0.037), 0.16); this.tint(R.seg('cyl', MAT.steel, b, c, 0.025), 0.16); this.tint(R.trs('sphereLow', MAT.steel, b[0], b[1], b[2], 0, 0, 0, 0.063, 0.063, 0.063), 0.3); }
    const from = R.count;
    WRECK.dead.forEach(([p, q], i) => {
      const nm = 'sp_trophyArmSmooth', hm = 'sp_trophyHandSmooth', hs = 1.35 * k; P(a, ...p); P(b, ...q); if (i < 2) { Proto.lay(i ? 0 : 1, a, b, i ? [0.52, 0.46, 0.48] : [0.55, 0.6, 0.72]); return; } if (!Sculpt.ready(nm)) return; V3.sub(d, b, a); const L = V3.len(d); V3.scale(d, d, 1 / L);
      it = R.push(nm, MAT.handRose); if (it) M4.segment(it.model, a, b, 1.2 * k); this.tint(it, 0.5, 0.44, 0.46);
      if (Sculpt.ready(hm)) { V3.addScaled(c, a, d, 0.77 * L - 0.76 * hs); V3.addScaled(e, c, d, hs); it = R.push(hm, MAT.handRose); if (it) M4.segment(it.model, c, e, hs); this.tint(it, 0.5, 0.47, 0.44); }
    });
    const to = R.count;
    // his heart of a brain, thrown clear of the hollow and gone grey, still on its lead
    P(a, 0.72, 0.62, 0.5); it = R.push('rn_brain', MAT.rubberRed); if (it) M4.compose(it.model, a[0], a[1], a[2], 0.7, 0.9, 0.3, 2.1, 2.1, 2.1); this.tint(it, 0.34, 0.5, 0.3); this.tint(R.seg('cylLow', MAT.rubber, a, P(b, 0.4, 0.3, 0.1), 0.024), 1.5, 0.3, 0.25);
    // the neck, pulled long, and the head on its side, facing you
    P(a, 1.1, 0.36, 0); P(b, 1.5, 0.34, 0.1); P(c, ...WRECK.head); this.tint(R.seg('cyl', MAT.rubber, a, b, 0.095), 0.6); this.tint(R.seg('cyl', MAT.rubber, b, c, 0.095), 0.6); for (let i = 0; i < 4; i++) { const z = i * 1.57 + 0.4; V3.set(d, a[0], a[1] + Math.cos(z) * 0.13, a[2] + Math.sin(z) * 0.13); V3.set(g, c[0] * 0.75 + b[0] * 0.25, b[1] + 0.12 + Math.cos(z + 1) * 0.2, c[2] * 0.75 + b[2] * 0.25 + Math.sin(z + 1) * 0.2); this.tint(R.seg('cylLow', MAT.rubber, d, g, 0.026), i % 2 ? 2.4 : 0.8, 0.32, 0.28); }
    M.ruined = true; V3.copy(M.head, c); D(e, ...WRECK.face); const yaw = Math.atan2(-e[0], -e[2]), pitch = Math.asin(clamp(e[1], -1, 1)); V3.cross(f, e, UP); V3.normalize(f, f); V3.cross(g, f, e); const roll = Math.atan2(-V3.dot(H, f), V3.dot(H, g)); Ruin.drawHead(M, yaw, pitch, roll, Proto.HEAD * k);
    for (let i = q0; i < R.count; i++) { if (i >= from && i < to) continue; const t = R.items[i].tint, mk = R.items[i].mat === MAT.porcelain, l = 0.3 * t[0] + 0.5 * t[1] + 0.2 * t[2], z = mk ? 0.9 : 0.66; for (let j = 0; j < 3; j++) t[j] = (t[j] * 0.35 + l * 0.65) * z; }
    // the toys that were in him, those that held on and those that didn't
    for (const [nm, x, y, z, yw, pt, rl, s, t] of WRECK.toys) { if (!Sculpt.ready(nm)) continue; P(a, x, y, z); it = R.push(nm, MAT.porcelain); if (it) { M4.compose(it.model, a[0], a[1], a[2], yw, pt, rl, s, s, s); this.tint(it, t[0], t[1], t[2]); } }
  },
  // the dome after he has come through it, and what is under it
  broken(H, T) {
    const R = RenderQueue; let it; this.wreck();
    // the dome, broken: the dark of the shaft over it, the Core burning at the top, ribs bent down out of the gap
    this.tint(R.trs('cyl', MAT.screen, -14, 21.9, -368.4, 0, 0, 0, 4.3, 0.03, 3.9, false), 0.02);
    for (let i = 0; i < 9; i++) { const a = i * 2.4, d = 0.35 * i, g = 0.5 + 0.5 * noise1(T * 1.9 + i * 5); this.glow(this.tint(R.trs('cyl', MAT.burnt, -14 + Math.cos(a) * d, 21.88 - i * 0.004, -368.4 + Math.sin(a) * d, a, 0, 0, 1.25, 0.002, 0.8, false), 0.05), 0.34 * g, 0.085 * g, 0.012 * g); }
    if (!this.h5) { const r = makeRng(23); this.h5 = []; for (let i = 0; i < 15; i++) { const a = i / 15 * 6.283, q = 3.7 + r() * 0.5; this.h5.push([-14 + Math.cos(a) * q, 21.75 - r() * 0.3, -368.4 + Math.sin(a) * q, a, 1 + r() * 0.9, 0.3 + r() * 0.3, 0.8 + r() * 0.7, r() * 0.8 - 0.4, r() * 0.8 - 0.4]); } }
    for (const [x, y, z, a, w, h, d, p, q] of this.h5) this.tint(R.trs('box', MAT.concrete, x, y, z, a, p, q, w, h, d, false), 0.3);
    for (let i = 0; i < 6; i++) {
      const a = i * 1.047 + 0.3, x0 = -14 + Math.cos(a) * 4.1, z0 = -368.4 + Math.sin(a) * 3.8, sw = 0.05 * Math.sin(T * 1.1 + i * 2), l = 1.6 + (i * 37 % 10) * 0.18; V3.set(_fa.p, x0, 21.4, z0); V3.set(_fa.q, x0 - Math.cos(a) * 1.0 + sw, 21.0 - l * 0.55, z0 - Math.sin(a) * 1.0); V3.set(_fa.u, x0 - Math.cos(a) * 1.25 + sw * 2, 20.7 - l * 1.4, z0 - Math.sin(a) * 1.2);
      this.tint(R.seg('cylLow', MAT.steel, _fa.p, _fa.q, 0.075, false), 0.35); this.tint(R.seg('cylLow', MAT.steel, _fa.q, _fa.u, 0.07, false), 0.35);
    }
    it = R.push('fin_glass', MAT.enamel, false); if (it) { M4.compose(it.model, -15.2, 0, -372.4, 0, 0, 0, 1, 1, 1); this.tint(it, 0.62, 0.74, 0.82); }
    // the floor broken up under him, the lawn scorched round it
    this.tint(R.trs('cyl', MAT.burnt, H[0], 0.03, H[2] + 1.4, 0, 0, 0, 3.3, 0.004, 3.9, false), 0.26);
    if (!this.bk) { const r = makeRng(12); this.bk = []; for (let i = 0; i < 20; i++) { const a = r() * 6.28, q = 2.0 + r() * 2.0; this.bk.push([H[0] + Math.cos(a) * q, H[2] + 1.4 + Math.sin(a) * q * 1.15, 0.3 + r() * 0.8, r() * 6, r() * 0.6 - 0.1, r() * 0.7 - 0.35, r()]); } }
    for (const [x, z, w, a, p, q, k] of this.bk) if (z > FIN.land[1] + 2.2) this.tint(R.trs('box', k < 0.5 ? MAT.wood : k < 0.75 ? MAT.concrete : MAT.steel, x, 0.06 + w * 0.1, z, a, p, q, w, 0.09, w * (0.3 + k * 0.4)), 0.5);
  },
  // ---------------------------------------------------------------- the yellow suit. o: x y z, yaw, lean, hy hp hr the
  // helmet, ph/w the walk, l/r the hands (world points; nothing: they hang), curl, bare: only what you see of yourself
  suit(o) {
    if (!Sculpt.ready('su_torso')) return;
    const R = RenderQueue, Y = MAT.toyYellow, K = MAT.rubber, H = o.hip || 1.06, c = Math.cos(o.yaw), s = Math.sin(o.yaw), y0 = o.y || 0, w = o.w || 0, ph = o.ph || 0, bob = Math.abs(Math.cos(ph)) * 0.035 * w - 0.02 * w, sway = Math.sin(ph) * 0.03 * w, V = this.sv || (this.sv = Array.from({ length: 8 }, () => V3.create())), [a, b, k, u, f, q, g, h] = V;
    const W = (out, x, y, z) => V3.set(out, o.x + x * c + z * s, y0 + y, o.z - x * s + z * c), lean = o.lean || 0, cl = Math.cos(lean), sl = Math.sin(lean), up = (out, x, y, z) => W(out, x + sway, H + bob + y * cl - z * sl, y * sl + z * cl), D = [0.94, 0.9, 0.84];
    let it;
    if (!o.bare) {
      up(a, 0, 0, 0); it = R.push('su_torso', Y); if (it) { M4.compose(it.model, a[0], a[1], a[2], o.yaw, lean, -sway, 1, 1, 1); this.tint(it, ...D); }
      up(a, 0, 0.87, 0); const hy = o.yaw + (o.hy || 0), hp = o.hp || 0, hr = (o.hr || 0) - sway;
      it = R.push('su_helmet', Y); if (it) { M4.compose(it.model, a[0], a[1], a[2], hy, hp, hr, 1.06, 1.06, 1.06); _fa.m.set(it.model); this.tint(it, ...D); }
      it = R.push('su_face', MAT.porcelain); if (it) { M4.compose(_fa.n, 0, 0.268, -0.075, 0, 0.02, 0, 1.12, 1.12, 1.12); M4.multiply(it.model, _fa.m, _fa.n); const l = o.face === undefined ? 0.5 : o.face; this.tint(it, l, l * 0.98, l * 0.95); }
    }
    for (const q0 of [-1, 1]) {
      // a leg: the foot goes forward on its own half of the step
      const p = ph + (q0 > 0 ? 0 : Math.PI), fz = -Math.sin(p) * 0.3 * w, fy = Math.max(0, Math.cos(p)) * 0.11 * w; up(a, q0 * 0.165, -0.06, 0); W(b, q0 * 0.19, 0.12 + fy, fz + 0.02); W(u, 0, 0, -1); V3.set(q, u[0] - o.x, 0, u[2] - o.z); if (o.legs) V3.copy(b, o.legs[q0 > 0 ? 1 : 0]); if (o.pole) V3.copy(q, o.pole);
      Bones.knee(k, a, b, 0.5, 0.48, q); this.tint(R.seg('su_limb', Y, a, k, 0.128), ...D); this.tint(R.seg('su_limb', Y, k, b, 0.112), ...D); it = R.push('su_boot', K); if (it) { M4.compose(it.model, b[0], b[1], b[2], o.yaw - q0 * 0.12, (o.toe || 0) - Math.max(0, Math.sin(p)) * 0.3 * w * (Math.cos(p) > 0 ? 1 : 0), 0, 1.12, 1.12, 1.12); this.tint(it, 0.5); }
      // an arm
      up(a, q0 * 0.36, 0.7, 0); const hand = q0 > 0 ? o.r : o.l; if (hand) V3.copy(b, hand); else up(b, q0 * 0.47, 0.0 - 0.02 * Math.abs(Math.sin(p)), -0.1 + Math.sin(p) * 0.2 * w); W(u, q0 * 0.9, -0.4, 1); V3.set(q, u[0] - o.x, u[1] - y0, u[2] - o.z);
      Bones.knee(k, a, b, 0.4, 0.38, q); this.tint(R.seg('su_limb', Y, a, k, 0.108), ...D); this.tint(R.seg('su_limb', Y, k, b, 0.094), ...D); V3.sub(f, b, k); V3.normalize(f, f); if (o.point) V3.copy(f, o.point); this.glove(b, f, W(u, q0, 0, 0), q0, o.curl === undefined ? 1 : o.curl, 1.3, o);
    }
  },
  // one heavy black glove: at the wrist p, along f; side -1 left, 1 right (the thumb comes round to the front)
  glove(p, f, _u, side, curl, sc) {
    const R = RenderQueue, m = curl > 0.5 ? 'grip' : 'open', G = this.gv || (this.gv = [V3.create(), V3.create(), V3.create()]), [u, r, a] = G, name = 'glove_' + (side < 0 ? 'R' : 'L') + '_' + m; if (!Sculpt.ready(name)) return;
    V3.copy(u, _u); V3.addScaled(u, u, f, -V3.dot(u, f)); if (V3.len(u) < 0.01) V3.set(u, 0, 1, 0); V3.normalize(u, u); V3.cross(r, u, f); V3.normalize(r, r); V3.addScaled(a, p, f, 0.115 * sc);
    for (const st of ['', '_st']) { const it = R.push(name + st, MAT.rubber); if (it) { basisMatrix(it.model, a, r, u, f, sc, sc, sc); this.tint(it, st ? 0.45 : 0.42); } }
    V3.addScaled(a, p, f, 0.05); this.tint(R.seg('cyl', MAT.rubber, p, a, 0.088), 0.5); V3.addScaled(u, p, f, -0.03); V3.addScaled(a, p, f, 0.0); this.tint(R.seg('cyl', MAT.steel, u, a, 0.094), 0.7);
  },
  // ---------------------------------------------------------------- Oliver's doll: o = { x, y, z, yaw, pitch, roll, and what
  // his joints do } (see Models.rigDoll). hands: where each hand is in the world, or nothing
  oliver(o) {
    const A = Models.get('oliver'); if (!A || !A.rig || o.hide) return; const M = _fa.m; M4.compose(_fa.n, o.x, o.y, o.z, o.yaw, o.pitch, o.tip || 0, 1, 1, 1); /* (tip: over sideways; roll: round its own spine) */ M4.compose(_fa.o, 0, 0, 0, o.roll || 0, 0, 0, 1, 1, 1); M4.multiply(M, _fa.n, _fa.o);
    Models.poseDoll(A, o, M); const it = AssetQueue.push(A, M, true); if (it) { const k = o.lit === undefined ? 0.72 : o.lit; it.tint[0] = k; it.tint[1] = k * 0.95; it.tint[2] = k * 0.9; }
    // where his head and hands ended up, for the camera and the sounds
    const g = (out, b, p) => { Models.bonePoint(_fa.p, A.rig, b, p); return M4.transformPoint(out, M, _fa.p); }; g(o.head || (o.head = V3.create()), 1, [0, 0.92, -0.08]); g(o.rh || (o.rh = V3.create()), 3, [0.52, 0.65, 0]); g(o.lh || (o.lh = V3.create()), 5, [-0.52, 0.65, 0]);
  },
  // the tarnished hand mirror: p its middle, d the way its glass faces, k how big; the helmet in it is yours
  handMirror(o) {
    const R = RenderQueue, G = this.gm || (this.gm = [V3.create(), V3.create(), V3.create(), V3.create()]), [u, r, a, b] = G, p = o.p, d = o.d, k = o.k || 1; V3.normalize(d, d);
    V3.set(u, o.ux || 0, 1, 0); V3.addScaled(u, u, d, -V3.dot(u, d)); V3.normalize(u, u); V3.cross(r, u, d); V3.normalize(r, r);
    const W = 0.15 * k, C = [0.8, 0.7, 0.52]; V3.addScaled(a, p, d, -0.16 * k); V3.addScaled(b, p, d, -0.15 * k);
    let it = R.push('torus', MAT.copper); if (it) { ringMatrix(it.model, p, d, W); this.tint(it, ...C); }
    this.tint(R.seg('cyl', MAT.wood, V3.addScaled(a, p, d, -0.155 * k), V3.addScaled(b, p, d, -0.14 * k), W * 1.04), 0.36); this.tint(R.seg('cyl', MAT.screen, V3.addScaled(a, p, d, -0.14 * k), V3.addScaled(b, p, d, -0.136 * k), W * 1.02, false), 0.5);
    for (let i = 0; i < 16; i++) { const t = i / 16 * 6.283, x = Math.cos(t) * W * 1.03, y = Math.sin(t) * W * 1.03; V3.set(a, p[0] + r[0] * x + u[0] * y, p[1] + r[1] * x + u[1] * y, p[2] + r[2] * x + u[2] * y); V3.addScaled(b, a, d, -0.15 * k); this.tint(R.segBox(MAT.copper, a, b, 0.032 * k, false), C[0] * 0.55, C[1] * 0.55, C[2] * 0.55); }
    V3.addScaled(a, p, u, -W * 1.12); V3.addScaled(b, p, u, -W * 2.35); this.tint(R.seg('cyl', MAT.copper, b, a, 0.016 * k), ...C); this.tint(R.trs('sphere', MAT.copper, b[0], b[1], b[2], 0, 0, 0, 0.026 * k, 0.026 * k, 0.026 * k), ...C);
    // what is in it: the visor, and the toy's face behind it
    if (o.blank) return; const q = 0.4 * k; V3.addScaled(a, p, d, -0.062 * k); V3.addScaled(a, a, u, -0.27 * q); V3.addScaled(a, a, r, (o.off || 0) * W); V3.scale(b, d, -1);
    it = R.push('su_helmet', MAT.toyYellow, false); if (it) { basisMatrix(it.model, a, V3.scale(this.gr || (this.gr = V3.create()), r, -1), u, b, q, q, q * 0.42); this.tint(it, 0.9, 0.86, 0.8); _fa.m.set(it.model); }
    it = R.push('su_face', MAT.porcelain, false); if (it) { M4.compose(_fa.n, 0, 0.268, -0.09, 0, 0, 0, 1.15, 1.15, 1.15); M4.multiply(it.model, _fa.m, _fa.n); this.tint(it, 0.95, 0.92, 0.88); }
  },
  // one of the pups (the small Samuels). o: x y z yaw, nod, turn, tilt, hop, wag
  pup(i, o) {
    const A = Models.instance('samuel_toy', i); if (!A || !A.rig) return; const g = A.rig, T = Game.time + i * 1.7, set = (b, p, x, y, z) => Models.setBone(g, b, p, x, y, z, 0, 0, 0), h = o.hop || 0;
    set(0, -1, -0.12 * h, 0, Math.sin(T * 1.1) * 0.02); set(1, 0, (o.nod || 0) + Math.sin(T * 1.7) * 0.03, o.turn || 0, (o.tilt || 0) + Math.sin(T * 0.8) * 0.05); set(2, 1, 0, 0, Math.sin(T * 1.3) * 0.05);
    for (const q of [0, 1]) set(3 + q, 1, 0, 0, (q ? -1 : 1) * (0.08 * Math.sin(T * 2.1 + q) - 0.5 * h - (o.back || 0) * 0.5)); for (let b = 5; b < 9; b++) set(b, 0, 0.35 * h * (b < 7 ? -1 : 1), 0, 0); set(9, 0, 0, Math.sin(T * (o.wag || 9)) * 0.5, 0);
    Models.skin(A); M4.compose(_fa.m, o.x, (o.y || 0) + h * 0.28, o.z, o.yaw, 0, 0, 1, 1, 1); const it = AssetQueue.push(A, _fa.m, true); if (it) { const k = o.lit || 0.8; it.tint[0] = it.tint[1] = it.tint[2] = k; }
  },
  // the maintenance room when you wake: all of them, the mirror on the wall and everything in it
  gather(s) {
    const E = Ending, n0 = RenderQueue.count, a0 = AssetQueue.count, W = E.wk; if (!W) return;
    for (let i = 0; i < 3; i++) this.pup(i + 1, W.pups[i]);
    Escape.drawBig('hg', W.hug, W.hug.on || null); Escape.drawBig('lv', W.lov, W.lov.on || null);
    // (Posie and the hand mirror were drawn just before; only the ones here and she are in the glass)
    if (s >= 24 || E.b === 'stand') { const p = E.ps5; if (p) this.doll(p.x, p.y || 0, p.z, p.yaw, p.hy, p.hp, p.lean, p.roll); this.mirror(n0, a0, FIN.mirrorX); const n1 = RenderQueue.count, a1 = AssetQueue.count; this.suit(W.me); this.mirror(n1, a1, FIN.mirrorX, true); }
    if (s === 23) this.suit(W.me);
  }
});
FIN.mirrorX = -16.95;
FIN.fires5 = [[-25.6, 1.7, -357.2, 2.4], [-24.4, 0, -355.6, 1.5], [-4.6, 1.8, -357.4, 2.5], [-6.2, 0, -355.2, 1.4], [-13.2, 19.6, -368.0, 2.2], [-17.0, 19.9, -366.4, 1.8], [-9.2, 0, -368.2, 1.2], [-21.5, 0, -366.0, 1.5], [-13.6, 0, -368.9, 1.3], [-16.9, 0, -369.3, 0.9]];
