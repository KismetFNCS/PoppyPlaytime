// =====================================================================================
// THE GRABPACK'S ARMS, piece by piece after the player's in-game picture. From the hand back toward you: a black
// rubber cup that swallows the socket on the back of the glove; a worn brass collar, strapped; a dark barrel with
// brass patches drawing in to a narrow neck with a toothed cog; three leads wound round it, red, orange and blue; a
// long dark cage with steel rails, chrome hoops and bolted plates, a gearbox riding along its underside; a worn white
// sleeve with raised ribs; and the ribbed black hose out of the edge of the view.
// (arm space: z from the hand back toward you, y the arm's top; metres. The cog is its own mesh: it turns while a
// hand's cable runs.)
// =====================================================================================
const LAUNCHER = {
  // the way each arm runs, hand-ward: forward, up, and in toward the middle of the view; where its cup lands on the
  // glove, measured from the socket on its back (out of the back, along the fingers) and how far short of that it stops;
  // each arm's step to the right (left, right); the ball joint in the cup (radius, how far back); how thick and how
  // long it is drawn; where its cog sits
  f: 1, u: 0.24, in: 0.4, at: [0.046, -0.012], sink: 0, off: [0.004, 0.016], boot: [0.036, 0.004], size: [1.15, 1.15], neck: 0.066,
  make() {
    const V = [], I = [], SEG = 40;
    const vert = (x, y, z, nx, ny, nz, m) => { V.push(x, y, z, nx, ny, nz, m); return V.length / 7 - 1; };
    // one band of the turned shape, from radius r0 at z0 to r1 at z1
    const band = (r0, z0, r1, z1, m) => {
      const l = Math.hypot(r1 - r0, z1 - z0) || 1, nr = (z1 - z0) / l, nz = -(r1 - r0) / l, o = V.length / 7;
      for (let i = 0; i <= SEG; i++) { const a = i / SEG * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); vert(c * r0, s * r0, z0, c * nr, s * nr, nz, m); vert(c * r1, s * r1, z1, c * nr, s * nr, nz, m); }
      for (let i = 0; i < SEG; i++) { const q = o + i * 2; I.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); }
    };
    const turn = (m, ...p) => { for (let i = 0; i + 3 < p.length; i += 2) band(p[i], p[i + 1], p[i + 2], p[i + 3], m); };
    // a block standing on the arm at angle a (0 = its right side, a quarter turn = its top): from radius r out by h, w wide, z0 to z1,
    // its outer edges bevelled by b
    const block = (a, r, w, h, z0, z1, m, b = 0.0008) => {
      const c = Math.cos(a), s = Math.sin(a), P = (t, d, z) => [c * d - s * t, s * d + c * t, z];
      const q = (A, B, C, D) => {
        const u = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], v = [D[0] - A[0], D[1] - A[1], D[2] - A[2]], n = [u[2] * v[1] - u[1] * v[2], u[0] * v[2] - u[2] * v[0], u[1] * v[0] - u[0] * v[1]], l = Math.hypot(...n) || 1;
        const k = [A, B, C, D].map(e => vert(e[0], e[1], e[2], n[0] / l, n[1] / l, n[2] / l, m)); I.push(k[0], k[2], k[1], k[0], k[3], k[2]);
      };
      const e = w / 2, R = r + h, lo = [[-e, r, z0], [e, r, z0], [e, r, z1], [-e, r, z1]], mi = [[-e, R - b, z0], [e, R - b, z0], [e, R - b, z1], [-e, R - b, z1]], hi = [[-e + b, R, z0 + b], [e - b, R, z0 + b], [e - b, R, z1 - b], [-e + b, R, z1 - b]];
      const F = L => L.map(v => P(...v)), A = F(lo), B = F(mi), C = F(hi);
      q(C[3], C[2], C[1], C[0]);
      for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; q(A[j], A[i], B[i], B[j]); q(B[j], B[i], C[i], C[j]); }
    };
    // a lead wound once round the arm
    const lead = (z, R, r, m) => { for (let i = 0; i < 6; i++) { const a = -0.3 + i / 6 * (Math.PI + 0.6), b = -0.3 + (i + 1) / 6 * (Math.PI + 0.6); band(R + r * Math.sin(a), z - r * Math.cos(a), R + r * Math.sin(b), z - r * Math.cos(b), m); } };
    const done = () => ({ vertices: new Float32Array(V), indices: V.length / 7 > 65535 ? new Uint32Array(I) : new Uint16Array(I) });
    return { band, turn, block, lead, done };
  },
  arm() {
    const g = this.make(), T = Math.PI * 2, K = MAT.rubber, ST = MAT.steel, BR = MAT.paint, CH = MAT.chrome, W = MAT.panelWhite;
    // the cup: a thick black lip with the dark well the cable comes out of
    g.turn(K, 0, 0.006, 0.026, 0.006, 0.03, -0.002, 0.0365, -0.0055, 0.0425, -0.0045, 0.0455, -0.001, 0.046, 0.003, 0.0445, 0.0068, 0.0425, 0.0075);
    // the brass collar: plates between dark straps, a steel hoop at each end
    g.turn(BR, 0.0425, 0.0065, 0.0442, 0.0085, 0.0452, 0.018, 0.0448, 0.0315);
    for (let i = 0; i < 6; i++) g.block(i * T / 6 + 0.35, 0.0415, 0.0028, 0.0044, 0.0075, 0.033, ST);
    g.turn(ST, 0.044, 0.0215, 0.0458, 0.0218, 0.0458, 0.0228, 0.044, 0.0231);
    g.turn(CH, 0.0448, 0.0315, 0.0468, 0.0322, 0.0468, 0.0345, 0.0456, 0.035);
    // the dark barrel, brass patches left on it, drawing in to the neck
    g.turn(ST, 0.0452, 0.0368, 0.0462, 0.043, 0.0445, 0.05, 0.0395, 0.0565, 0.034, 0.0605, 0.029, 0.062);
    for (const [a, z0, z1, w] of [[1.95, 0.0425, 0.0515, 0.02], [1.25, 0.0425, 0.0495, 0.012], [0.5, 0.0425, 0.052, 0.018], [3.0, 0.0425, 0.0505, 0.02], [4.1, 0.0425, 0.052, 0.018], [5.3, 0.0425, 0.051, 0.018]]) g.block(a, 0.0425, w, 0.0038, z0, z1, BR);
    g.turn(K, 0.0465, 0.0405, 0.0472, 0.0408, 0.0472, 0.0416, 0.0462, 0.042);
    // the neck (the cog turns on it), then the three leads
    g.turn(ST, 0.0265, 0.06, 0.0265, 0.078);
    g.lead(0.0775, 0.0305, 0.0026, MAT.rubberRed); g.lead(0.0818, 0.0315, 0.0025, MAT.toyRed); g.lead(0.0868, 0.0325, 0.0032, MAT.toyBlue);
    // the cage: a dark ribbed core
    for (let z = 0.089; z < 0.158; z += 0.0058) g.turn(K, 0.0285, z, 0.0308, z + 0.001, 0.0308, z + 0.0036, 0.0285, z + 0.0046, 0.0285, z + 0.0058);
    // its hoops, rails and plates
    for (const z of [0.0935, 0.1185, 0.1435]) g.turn(CH, 0.0305, z, 0.0338, z + 0.0004, 0.0344, z + 0.0014, 0.0344, z + 0.0032, 0.0338, z + 0.0042, 0.0305, z + 0.0046);
    for (let i = 0; i < 6; i++) g.block(i * T / 6 + 0.15, 0.029, 0.0046, 0.0068, 0.089, 0.161, ST);
    for (const [a, z] of [[1.72, 0.0965], [2.77, 0.0965], [0.67, 0.0965], [1.72, 0.1215], [3.82, 0.1215], [0.67, 0.1465], [2.77, 0.1465]]) {
      g.block(a, 0.0315, 0.0165, 0.0026, z, z + 0.012, CH); g.block(a, 0.034, 0.005, 0.0012, z + 0.0036, z + 0.0084, K);
    }
    // the gearbox along its underside: a dark rail, two bright brackets, a bolt on each
    g.block(-2.1, 0.03, 0.0185, 0.0175, 0.092, 0.166, ST, 0.002); g.block(-2.1, 0.0465, 0.008, 0.0028, 0.099, 0.16, K);
    for (const z of [0.101, 0.129]) { g.block(-2.1, 0.0365, 0.0225, 0.0085, z, z + 0.013, CH, 0.0016); g.block(-1.78, 0.036, 0.006, 0.0085, z + 0.0035, z + 0.0095, K); }
    g.block(-1.05, 0.0305, 0.006, 0.0075, 0.09, 0.164, ST);
    // the worn white sleeve: a dark lip, the shell, long raised ribs in dark beds
    g.turn(ST, 0.03, 0.158, 0.0405, 0.1585, 0.0422, 0.1605, 0.0422, 0.1645, 0.0405, 0.1655);
    g.turn(W, 0.0405, 0.1655, 0.0418, 0.168, 0.0424, 0.205, 0.0424, 0.226, 0.041, 0.2285);
    for (const a of [0.55, 1.02, 2.35, 2.85, 4.3, 5.4]) { g.block(a, 0.0415, 0.0108, 0.0014, 0.177, 0.222, K, 0.0006); g.block(a, 0.0418, 0.0068, 0.0046, 0.1795, 0.2195, W, 0.0022); }
    g.turn(MAT.toyYellow, 0.041, 0.2285, 0.0422, 0.229, 0.0422, 0.2308, 0.04, 0.2312);
    // the hose
    for (let z = 0.2312; z < 0.86; z += 0.017) g.turn(K, 0.0365, z, 0.0392, z + 0.002, 0.0392, z + 0.0095, 0.0365, z + 0.0115, 0.0365, z + 0.017);
    return g.done();
  },
  cog() {
    const g = this.make(), T = Math.PI * 2;
    g.turn(MAT.steel, 0.026, -0.006, 0.03, -0.0058, 0.03, 0.0058, 0.026, 0.006);
    for (let i = 0; i < 16; i++) g.block(i * T / 16, 0.0285, 0.0058, 0.0052, -0.0055, 0.0055, i % 4 ? MAT.steel : MAT.chrome);
    return g.done();
  },
  // both meshes at P (the cup's mouth), the arm running hand-ward along d; roll: how far its cog has turned
  draw(P, d, roll) {
    const R = RenderQueue, A = _arm, up = Renderer.camUp;
    const w = this.size[0], l = this.size[1];
    V3.scale(A.d, d, -1);
    V3.addScaled(A.u, up, A.d, -V3.dot(up, A.d)); if (V3.len(A.u) < 1e-3) V3.copy(A.u, Renderer.camFwd); V3.normalize(A.u, A.u);
    V3.cross(A.c, A.u, A.d); V3.normalize(A.c, A.c);
    const q = R.push('gp_launcher', MAT.steel, false); if (q) basisMatrix(q.model, P, A.c, A.u, A.d, w, w, l);
    const cs = Math.cos(roll), sn = Math.sin(roll);
    V3.addScaled(A.e, P, A.d, this.neck * l);
    for (let i = 0; i < 3; i++) { A.a[i] = A.c[i] * cs + A.u[i] * sn; A.b[i] = A.u[i] * cs - A.c[i] * sn; }
    const k = R.push('gp_cog', MAT.steel, false); if (k) basisMatrix(k.model, A.e, A.a, A.b, A.d, w, w, l);
  }
};
SCULPTS.gp_launcher = () => LAUNCHER.arm(); SCULPT_ORDER.push('gp_launcher');
SCULPTS.gp_cog = () => LAUNCHER.cog(); SCULPT_ORDER.push('gp_cog');
