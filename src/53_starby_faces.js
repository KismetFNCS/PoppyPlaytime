// ============================================================================================================
// STARBY'S FACES ON HIS OWN MODEL. The player's star model (hand_blue.glb) comes with one face painted into its
// texture: two upright cream bars for eyes and a flat-bottomed smile on the round black glass. His everyday face
// is the little amber sun from the player's reference (a dotted ring and rays round those eyes and a smile); every
// other face is drawn in that same style and painted into the same texture, on the same texels, so it sits on the real
// screen of the model and nowhere else.
//
// How: once the model has loaded, every triangle of the mesh that faces forwards and lies inside the round
// black screen is rasterised in UV space. Each texel it covers gets the point of the glass it shows, as face
// coordinates (-1..1 across and up, the screen's centre and radius found from the black of the texture). After
// that, painting a face is a lookup: Pip draws the face into his 256 x 256 face canvas, and each screen texel
// copies its pixel (keeping the glass's own grain), and the texture goes back up to the GPU, about 12 times a
// second while he is on your wrist.
// ============================================================================================================
const StarbyFace = {
  ready: false, failed: false, asset: null, tex: null, W: 0, H: 0,
  idx: null, fx: null, fy: null, grain: null, img: null, base: null, bg: [12, 12, 14], timer: 0, used: false,
  // the moods that keep their own little screens (Pip.compose draws them in lit dots)
  DOTS: { arrow: 1, loading: 1, boot: 1, sonar: 1, static: 1, hacked: 1 },
  build(A) {
    if (this.ready || this.failed) return this.ready;
    const m = A.materials && A.materials[0];
    if (!m || !m.image || !m.tex || !A.prims || !A.prims.length) return false;
    try {
      const im = m.image, W = im.width, H = im.height;
      const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      const cx2 = cv.getContext('2d', { willReadFrequently: true }); cx2.drawImage(im, 0, 0);
      const base = cx2.getImageData(0, 0, W, H);
      const B = base.data, luma = (u, v) => { const x = clamp((u * W) | 0, 0, W - 1), y = clamp((v * H) | 0, 0, H - 1), o = (y * W + x) * 4; return 0.3 * B[o] + 0.59 * B[o + 1] + 0.11 * B[o + 2]; };
      // every triangle in the model's fitted space (where it faces -z), with its UVs
      const tris = [], M = M4.create(), p = V3.create();
      for (const pr of A.prims) {
        if (pr.material !== m) continue;
        M4.multiply(M, A.fit, pr.node);
        const V = pr.vertices, I = pr.indices, n = V.length / 8, P = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) { V3.set(p, V[i * 8], V[i * 8 + 1], V[i * 8 + 2]); M4.transformPoint(p, M, p); P[i * 3] = p[0]; P[i * 3 + 1] = p[1]; P[i * 3 + 2] = p[2]; }
        for (let k = 0; k < I.length; k += 3) {
          const a = I[k], b = I[k + 1], c = I[k + 2];
          const ux = P[b * 3] - P[a * 3], uy = P[b * 3 + 1] - P[a * 3 + 1], uz = P[b * 3 + 2] - P[a * 3 + 2];
          const vx = P[c * 3] - P[a * 3], vy = P[c * 3 + 1] - P[a * 3 + 1], vz = P[c * 3 + 2] - P[a * 3 + 2];
          const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, nl = Math.hypot(nx, ny, nz) || 1;
          if (nz / nl > -0.55) continue;   // only what faces forwards (-z)
          const t = { P: [P[a * 3], P[a * 3 + 1], P[a * 3 + 2], P[b * 3], P[b * 3 + 1], P[b * 3 + 2], P[c * 3], P[c * 3 + 1], P[c * 3 + 2]],
            UV: [V[a * 8 + 6], V[a * 8 + 7], V[b * 8 + 6], V[b * 8 + 7], V[c * 8 + 6], V[c * 8 + 7]], area: nl * 0.5 };
          t.x = (t.P[0] + t.P[3] + t.P[6]) / 3; t.y = (t.P[1] + t.P[4] + t.P[7]) / 3;
          t.dark = luma((t.UV[0] + t.UV[2] + t.UV[4]) / 3, (t.UV[1] + t.UV[3] + t.UV[5]) / 3) < 48;
          tris.push(t);
        }
      }
      // the screen: the big round patch of black glass. Its centre is where the black triangles' area is, its
      // radius where almost all of that area lies inside (twice, dropping stray dark bits far from it)
      let cx = 0, cy = 0, R = 1e9;
      for (let it = 0; it < 3; it++) {
        let sw = 0, sx = 0, sy = 0;
        for (const t of tris) if (t.dark && Math.hypot(t.x - cx, t.y - cy) < R * 1.25) { sw += t.area; sx += t.x * t.area; sy += t.y * t.area; }
        if (!sw) throw new Error('no screen');
        cx = sx / sw; cy = sy / sw;
        const ds = [];
        for (const t of tris) if (t.dark) { const d = Math.hypot(t.x - cx, t.y - cy); if (d < R * 1.25) ds.push([d, t.area]); }
        ds.sort((a, b) => a[0] - b[0]);
        let acc = 0; const tot = ds.reduce((s, d) => s + d[1], 0);
        for (const d of ds) { acc += d[1]; if (acc >= tot * 0.97) { R = d[0] / 0.985; break; } }
      }
      // rasterise the screen's triangles in texture space: each texel gets its point on the glass
      const mark = new Uint8Array(W * H), idx = [], fx = [], fy = [], R2 = R * 1.0, darkSum = [0, 0, 0, 0];
      for (const t of tris) {
        if (Math.hypot(t.x - cx, t.y - cy) > R * 1.02) continue;
        const ax = t.UV[0] * W, ay = t.UV[1] * H, bx = t.UV[2] * W, by = t.UV[3] * H, qx = t.UV[4] * W, qy = t.UV[5] * H;
        const den = (by - qy) * (ax - qx) + (qx - bx) * (ay - qy);
        if (Math.abs(den) < 1e-9) continue;
        const x0 = Math.max(0, Math.floor(Math.min(ax, bx, qx)) - 1), x1 = Math.min(W - 1, Math.ceil(Math.max(ax, bx, qx)) + 1);
        const y0 = Math.max(0, Math.floor(Math.min(ay, by, qy)) - 1), y1 = Math.min(H - 1, Math.ceil(Math.max(ay, by, qy)) + 1);
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
          const px = x + 0.5, py = y + 0.5;
          const l1 = ((by - qy) * (px - qx) + (qx - bx) * (py - qy)) / den, l2 = ((qy - ay) * (px - qx) + (ax - qx) * (py - qy)) / den, l3 = 1 - l1 - l2;
          const tol = -1.2 / Math.max(8, Math.sqrt(Math.abs(den)));   // about a texel of bleed so mips and filtering never show a seam
          if (l1 < tol || l2 < tol || l3 < tol) continue;
          const o = y * W + x; if (mark[o]) continue;
          const X = l1 * t.P[0] + l2 * t.P[3] + l3 * t.P[6], Y = l1 * t.P[1] + l2 * t.P[4] + l3 * t.P[7];
          const d = Math.hypot(X - cx, Y - cy); if (d > R2) continue;
          mark[o] = 1; idx.push(o);
          // seen from the front (looking down +z), the model's +x is on your left
          fx.push(-(X - cx) / R); fy.push((Y - cy) / R);
          const L = 0.3 * B[o * 4] + 0.59 * B[o * 4 + 1] + 0.11 * B[o * 4 + 2];
          if (L < 48) { darkSum[0] += B[o * 4]; darkSum[1] += B[o * 4 + 1]; darkSum[2] += B[o * 4 + 2]; darkSum[3]++; }
        }
      }
      if (idx.length < 200) throw new Error('screen too small');
      if (darkSum[3]) this.bg = [darkSum[0] / darkSum[3], darkSum[1] / darkSum[3], darkSum[2] / darkSum[3]];
      // the glass's own grain, kept under every face (and the painted smile's strokes taken out of it)
      const N = idx.length, grain = new Int16Array(N * 3);
      for (let i = 0; i < N; i++) {
        const o = idx[i] * 4, L = 0.3 * B[o] + 0.59 * B[o + 1] + 0.11 * B[o + 2];
        for (let k = 0; k < 3; k++) grain[i * 3 + k] = L < 48 ? B[o + k] - this.bg[k] : 0;
      }
      this.idx = Int32Array.from(idx); this.fx = Float32Array.from(fx); this.fy = Float32Array.from(fy); this.grain = grain;
      this.img = new ImageData(new Uint8ClampedArray(B), W, H); this.base = B;
      this.W = W; this.H = H; this.asset = A; this.tex = m.tex; this.screen = [cx, cy, R];
      this.ready = true;
    } catch (e) { this.failed = true; }
    return this.ready;
  },
  // Pip's face canvas onto the model's glass (called while the wrist star is drawn)
  update(dt, faceCanvas) {
    if (!this.ready || !faceCanvas) return;
    this.timer -= dt;
    if (this.timer > 0) return;
    this.timer = 1 / 12;
    const fc = faceCanvas.getContext('2d', { willReadFrequently: true }), FW = faceCanvas.width, FH = faceCanvas.height;
    const F = fc.getImageData(0, 0, FW, FH).data, D = this.img.data, I = this.idx, X = this.fx, Y = this.fy, G = this.grain;
    const hx = FW / 2, hy = FH / 2, sx = FW / 2 - 1, sy = FH / 2 - 1;
    for (let i = 0; i < I.length; i++) {
      const u = clamp((hx + X[i] * sx) | 0, 0, FW - 1), v = clamp((hy - Y[i] * sy) | 0, 0, FH - 1), s = (v * FW + u) * 4, o = I[i] * 4;
      D[o] = F[s] + G[i * 3]; D[o + 1] = F[s + 1] + G[i * 3 + 1]; D[o + 2] = F[s + 2] + G[i * 3 + 2];
    }
    const gl = Renderer.gl;
    gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, this.W, this.H, gl.RGBA, gl.UNSIGNED_BYTE, D);
    gl.generateMipmap(gl.TEXTURE_2D);
    this.used = true;
  },
  // ---- the faces, in the model's own style (the bars and the flat smile), lit as rows of LED dots ----
  // c: the 256 x 256 face canvas, already filled with the glass colour; P: Pip (time, blink, glance)
  draw(c, mood, col, P) {
    const S = 127, X = x => 128 + x * S, Y = y => 128 - y * S, t = P.time || 0;
    const bl = clamp(P.blink || 0, 0, 1), gx = P.glanceX || 0;
    let jx = 0, jy = 0;
    if (mood === 'panic' || mood === 'spooked' || mood === 'scared') { jx = (Math.sin(t * 53) > 0 ? 1 : -1) * 0.012; jy = Math.sin(t * 37) * 0.008; }
    if (mood === 'sad') col = 'rgb(205,62,58)';
    if (mood === 'cool') col = 'rgb(150,118,255)';
    const LW = 0.052 * S, GAP = 0.066 * S;
    c.save();
    c.strokeStyle = col; c.fillStyle = col; c.lineWidth = LW; c.lineCap = 'round'; c.lineJoin = 'round';
    c.setLineDash([0.01, GAP]);   // every stroke is a row of round LED dots
    c.shadowColor = col; c.shadowBlur = 6;
    // a filled shape as a grid of dots inside it (bx0..by1: its bounding box in face units)
    const dotFill = (build, bx0, by0, bx1, by1) => {
      c.save(); c.beginPath(); build(); c.clip(); c.beginPath();
      for (let y = Y(by1); y <= Y(by0); y += GAP) for (let x = X(bx0); x <= X(bx1); x += GAP) { c.moveTo(x + LW * 0.5, y); c.arc(x, y, LW * 0.5, 0, Math.PI * 2); }
      c.fill(); c.restore();
    };
    const line = (pts) => { c.beginPath(); c.moveTo(X(pts[0] + jx), Y(pts[1] + jy)); for (let i = 2; i < pts.length; i += 2) c.lineTo(X(pts[i] + jx), Y(pts[i + 1] + jy)); c.stroke(); };
    const arc = (x, y, r, a0, a1, fill) => { if (fill) { c.beginPath(); c.arc(X(x + jx), Y(y + jy), Math.max(r * S, LW * 0.5), a0, a1); c.fill(); return; } c.beginPath(); c.arc(X(x + jx), Y(y + jy), r * S, a0, a1); c.stroke(); };
    // the model's eyes: two upright bars (shut to a short line when he blinks)
    const bars = (h, dx, dy, lean) => {
      const half = Math.max(0.012, (h || 0.185) * (1 - bl * 0.94)), cy = 0.135 + (dy || 0);
      for (const s of [-1, 1]) { const x = s * 0.3 + (dx || 0) + gx; line([x - s * (lean || 0), cy + half, x + s * (lean || 0), cy - half]); }
    };
    // the model's smile: a flat bottom with its corners turned up
    const smile = (w, d, y) => {
      w = w || 0.3; d = d === undefined ? 0.14 : d; y = y === undefined ? -0.34 : y;
      c.beginPath(); c.moveTo(X(-w + jx + gx * 0.5), Y(y + d + jy));
      c.quadraticCurveTo(X(-w * 0.86 + jx + gx * 0.5), Y(y + jy), X(-w * 0.55 + jx + gx * 0.5), Y(y + jy));
      c.lineTo(X(w * 0.55 + jx + gx * 0.5), Y(y + jy));
      c.quadraticCurveTo(X(w * 0.86 + jx + gx * 0.5), Y(y + jy), X(w + jx + gx * 0.5), Y(y + d + jy));
      c.stroke();
    };
    const frown = (w, d, y) => { w = w || 0.26; d = d || 0.1; y = y === undefined ? -0.36 : y; c.beginPath(); c.moveTo(X(-w), Y(y)); c.quadraticCurveTo(X(0), Y(y + d * 2), X(w), Y(y)); c.stroke(); };
    const happyEyes = (dy) => { for (const s of [-1, 1]) arc(s * 0.3 + gx, 0.06 + (dy || 0), 0.12, Math.PI * 1.1, Math.PI * 1.9); };
    const heart = (x, y, r) => {
      const X0 = X(x + jx), Y0 = Y(y + jy), k = r * S;
      const path = () => { c.moveTo(X0, Y0 + k * 0.9); c.bezierCurveTo(X0 - k * 1.3, Y0 - k * 0.1, X0 - k * 0.7, Y0 - k * 1.1, X0, Y0 - k * 0.35); c.bezierCurveTo(X0 + k * 0.7, Y0 - k * 1.1, X0 + k * 1.3, Y0 - k * 0.1, X0, Y0 + k * 0.9); };
      dotFill(path, x - r * 1.4, y - r, x + r * 1.4, y + r * 1.2);
      c.beginPath(); path(); c.stroke();
    };
    const star = (x, y, r, rot) => {
      const path = () => { for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + rot + k * Math.PI / 5, rr = k % 2 ? r * 0.45 : r; c.lineTo(X(x + Math.cos(a) * rr), Y(y - Math.sin(a) * rr)); } c.closePath(); };
      dotFill(path, x - r, y - r, x + r, y + r); c.beginPath(); path(); c.stroke();
    };
    const teeth = (w, h, y) => { c.beginPath(); c.rect(X(-w), Y(y), 2 * w * S, h * S); c.stroke(); line([-w, y - h / 2, w, y - h / 2]); for (let k = 1; k < 4; k++) line([-w + k * w / 2, y, -w + k * w / 2, y - h]); };
    switch (mood) {
      case 'soft': case 'happy': happyEyes(); smile(0.34, 0.2); break;
      case 'smile': case 'sunny': {
        // his everyday face, as the player drew it: a little sun of lit dots - a ring round two bar eyes and a
        // smile, and short rays all round the rim of the glass (when the flashlight comes on, the rays turn)
        const spin = mood === 'sunny' ? t * 0.6 : 0, half = Math.max(0.012, 0.1 * (1 - bl * 0.94));
        arc(0, 0, 0.5, 0, Math.PI * 2);
        for (let k = 0; k < 12; k++) { const a = (k + 0.5) / 12 * Math.PI * 2 + spin; line([Math.cos(a) * 0.65, Math.sin(a) * 0.65, Math.cos(a) * 0.87, Math.sin(a) * 0.87]); }
        for (const s of [-1, 1]) line([s * 0.15 + gx, 0.13 + half, s * 0.15 + gx, 0.13 - half]);
        arc(gx * 0.5, 0.03, 0.26, Math.PI * 0.22, Math.PI * 0.78);
        break;
      }
      case 'battery': {
        // charging: happy eyes and a wide grin that fills up with green, left to right
        happyEyes(0.04);
        const path = () => { c.moveTo(X(-0.4), Y(-0.12)); c.lineTo(X(0.4), Y(-0.12)); c.quadraticCurveTo(X(0.4), Y(-0.56), X(0), Y(-0.56)); c.quadraticCurveTo(X(-0.4), Y(-0.56), X(-0.4), Y(-0.12)); c.closePath(); };
        const q = typeof Gear !== 'undefined' && Gear.charge > 0 ? clamp(Gear.charge, 0, 1) : (t * 0.5) % 1;
        c.save(); c.fillStyle = 'rgb(120,255,110)'; c.shadowColor = 'rgb(120,255,110)'; dotFill(path, -0.4, -0.56, -0.4 + 0.8 * q, -0.12); c.restore();
        c.strokeStyle = 'rgb(236,242,240)'; c.beginPath(); path(); c.stroke();
        break;
      }
      case 'uv': {
        // the blacklight: a glowing bulb
        c.beginPath(); c.arc(X(0), Y(0.14), 0.3 * S, Math.PI * 0.8, Math.PI * 2.2); c.stroke();
        line([-0.17, -0.12, -0.14, -0.3, 0.14, -0.3, 0.17, -0.12]); line([-0.13, -0.38, 0.13, -0.38]); line([-0.08, -0.46, 0.08, -0.46]);
        line([-0.08, -0.1, -0.08, 0.08, 0.08, 0.08, 0.08, -0.1]);
        break;
      }
      case 'wink': { const half = 0.185; line([-0.3 + gx, 0.135 + half, -0.3 + gx, 0.135 - half]); arc(0.3, 0.08, 0.12, Math.PI * 1.1, Math.PI * 1.9); smile(0.32, 0.18); break; }
      case 'love': c.shadowBlur = 12; heart(-0.3, 0.12, 0.15 * (1 + 0.08 * Math.sin(t * 6))); heart(0.3, 0.12, 0.15 * (1 + 0.08 * Math.sin(t * 6))); smile(0.3, 0.16); break;
      case 'sad': bars(0.15, 0, -0.03, -0.05); line([-0.44, 0.42, -0.18, 0.5]); line([0.44, 0.42, 0.18, 0.5]); frown(); break;
      case 'cry': {
        bars(0.15, 0, -0.03, -0.05); line([-0.44, 0.42, -0.18, 0.5]); line([0.44, 0.42, 0.18, 0.5]); frown(0.22, 0.12);
        c.shadowBlur = 4; c.fillStyle = 'rgb(150,200,255)';
        for (const s of [-1, 1]) for (let k = 0; k < 2; k++) {
          const q = ((t * 0.7 + k * 0.5 + (s > 0 ? 0.25 : 0)) % 1), x = s * 0.3, y = -0.08 - q * 0.6;
          c.globalAlpha = 1 - q; arc(x, y, 0.035 + 0.01 * (1 - q), 0, Math.PI * 2, true);
        }
        c.globalAlpha = 1;
        break;
      }
      case 'angry': bars(0.16, 0, -0.04); line([-0.46, 0.46, -0.16, 0.34]); line([0.46, 0.46, 0.16, 0.34]); line([-0.22, -0.38, 0.22, -0.38]); break;
      case 'grimace': bars(0.12, 0, -0.02, 0.04); line([-0.46, 0.4, -0.18, 0.34]); line([0.46, 0.4, 0.18, 0.34]); teeth(0.3, 0.2, -0.22); break;
      case 'panic': case 'scared': case 'spooked': {
        const r = mood === 'panic' ? 0.13 : 0.09;
        c.lineWidth = LW * 0.8;
        for (const s of [-1, 1]) { arc(s * 0.3, 0.16, r, 0, Math.PI * 2); arc(s * 0.3 + Math.sin(t * 31) * 0.02, 0.16, r * 0.32, 0, Math.PI * 2, true); }
        if (mood === 'panic') { c.beginPath(); for (let k = 0; k <= 12; k++) { const x = -0.3 + k * 0.05, y = -0.36 + (k % 2 ? 0.05 : -0.05); k ? c.lineTo(X(x + jx), Y(y + jy)) : c.moveTo(X(x + jx), Y(y + jy)); } c.stroke(); }
        else arc(0, -0.34, 0.07, 0, Math.PI * 2);
        break;
      }
      case 'surprised': bars(0.24, 0, 0.06); teeth(0.3, 0.22, -0.2); break;
      case 'sleepy': {
        line([-0.4, 0.1, -0.2, 0.1]); line([0.2, 0.1, 0.4, 0.1]); smile(0.2, 0.07, -0.3);
        c.lineWidth = LW * 0.55; const q = (t * 0.4) % 1, zx = 0.42 + q * 0.2, zy = 0.42 + q * 0.3, zs = 0.08 + q * 0.04;
        c.globalAlpha = 1 - q; line([zx, zy, zx + zs, zy, zx, zy - zs, zx + zs, zy - zs]); c.globalAlpha = 1;
        break;
      }
      case 'dizzy': {
        c.lineWidth = LW * 0.6;
        for (const s of [-1, 1]) { c.beginPath(); for (let k = 0; k <= 40; k++) { const a = k / 40 * Math.PI * 5 + t * 6 * s, r = 0.02 + k / 40 * 0.12; const x = s * 0.3 + Math.cos(a) * r, y = 0.15 + Math.sin(a) * r; k ? c.lineTo(X(x), Y(y)) : c.moveTo(X(x), Y(y)); } c.stroke(); }
        c.lineWidth = LW; c.beginPath(); for (let k = 0; k <= 16; k++) { const x = -0.3 + k * 0.0375, y = -0.36 + Math.sin(k * 0.9 + t * 5) * 0.04; k ? c.lineTo(X(x), Y(y)) : c.moveTo(X(x), Y(y)); } c.stroke();
        break;
      }
      case 'cool': {
        c.beginPath(); c.moveTo(X(-0.5), Y(0.26)); c.lineTo(X(0.5), Y(0.26)); c.stroke();
        for (const s of [-1, 1]) { const path = () => { c.moveTo(X(s * 0.08), Y(0.26)); c.lineTo(X(s * 0.46), Y(0.26)); c.quadraticCurveTo(X(s * 0.44), Y(0.02), X(s * 0.27), Y(0.04)); c.quadraticCurveTo(X(s * 0.1), Y(0.06), X(s * 0.08), Y(0.26)); c.closePath(); }; dotFill(path, s > 0 ? 0.08 : -0.46, 0.02, s > 0 ? 0.46 : -0.08, 0.26); }
        c.beginPath(); c.moveTo(X(-0.2), Y(-0.36)); c.lineTo(X(0.14), Y(-0.36)); c.quadraticCurveTo(X(0.26), Y(-0.36), X(0.3), Y(-0.24)); c.stroke();
        break;
      }
      case 'curious': {
        const half = 0.185 * (1 - bl * 0.94);
        line([-0.3 + gx, 0.135 + half, -0.3 + gx, 0.135 - half]); line([0.3 + gx, 0.1 + half * 0.6, 0.3 + gx, 0.1 - half * 0.6]);
        line([0.18, 0.42, 0.44, 0.48]); arc(0.08, -0.34, 0.06, 0, Math.PI * 2);
        break;
      }
      case 'stars': c.shadowBlur = 12; star(-0.3, 0.14, 0.17, t * 1.5); star(0.3, 0.14, 0.17, -t * 1.5); smile(0.34, 0.2); break;
      case 'talk': { bars(); const o = 0.04 + Math.abs(Math.sin(t * 13)) * 0.09; c.beginPath(); c.ellipse(X(gx * 0.5), Y(-0.34), 0.22 * S, o * S, 0, 0, Math.PI * 2); c.stroke(); break; }
      case 'threat': line([-0.44, 0.2, -0.16, 0.12]); line([0.44, 0.2, 0.16, 0.12]); line([-0.24, -0.36, 0.24, -0.36]); break;
      case 'grin': bars(); smile(0.38, 0.22); break;
      default: bars(); smile(); break;   // his own face, as the model has it
    }
    c.restore();
  }
};
