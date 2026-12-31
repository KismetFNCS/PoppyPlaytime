// =====================================================================================
// THE ENDING: what happens after the cages.
//   LETTING THEM DOWN (Sunnyside, st 0-3): the cages hang on winches with no steam. Open the boiler's valve, find
//     the loose winch handle, let Posie and Hugsley down. Hugsley bends Lovey's bars. A minute at Mr. Morsel's cage.
//     Oliver has gone back up to burn the Core; the three doses in your blue hand are the only thing that ends it.
//   THE CLIMB (the Core again, st 10-12): the reactor is coming apart. He tears up through the floor behind you,
//     burnt to the frame since the overcharge, and chases you up the east stair to the top platform.
//   THREE DOSES (st 13): he has you by the coat. You inject him three times: the mask, the open chest, and a joint
//     you choose. He freezes, his head drops, and then he takes you over the rail with him.
//   THE COURTYARD (st 20): through Sunnyside's glass. What is left of the machine opens, and Oliver crawls out.
//   THE WAY OUT (st 21): Posie drags you across the floor under the falling dome.
//   WAKING UP (st 22): a spring bed, a hand mirror, a yellow suit. The family stands behind you. The credits.
// Checkpoints remember how far it got (Game.checkpoint.flags.ending: 1 friends down, 2 back in the Core, 3 fallen).
// =====================================================================================

// ---------------------------------------------------------------- the burnt machine, sculpted
// Source: [ASSUMED] our own burnt version of the game's own Prototype: same skeleton, mask and hat as before.
(() => {
  // the nodes of a sculpt that already exists (its mesh is not built)
  const nodesOf = name => { const keep = SDF.mesh; let got = null; SDF.mesh = (n, a, b, r) => { got = [n, a, b, r]; return null; }; try { SCULPTS[name](); } finally { SDF.mesh = keep; } return got; };
  // a small generic toy's face, half melted: k 0 bear, 1 rabbit, 2 doll
  const face = (n, c, r, yaw, pitch, k) => {
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), M = k === 2 ? MAT.porcelain : MAT.burnt, D = MAT.rubber;
    // the face looks along -z before it is turned
    const at = (x, y, z) => { const y1 = y * cp - z * sp, z1 = y * sp + z * cp; return [c[0] + (x * cy + z1 * sy) * r, c[1] + y1 * r, c[2] + (-x * sy + z1 * cy) * r]; };
    n.push({ t: 'ell', c: at(0, 0, 0), r: [r, r * 0.95, r * 0.8], rot: [yaw, pitch, 0], m: M, k: 0.05, n: [0.012, 26] });
    if (k === 0) for (const s of [-1, 1]) n.push({ t: 'sph', c: at(s * 0.75, 0.78, 0.1), r: r * 0.32, m: M, k: 0.03 }, { t: 'sph', c: at(s * 0.78, 0.8, -0.2), r: r * 0.17, op: 's', k: 0.01, sm: D });
    if (k === 1) { n.push({ t: 'cap', a: at(-0.35, 0.8, 0), b: at(-0.55, 1.9, 0.1), r: r * 0.2, r2: r * 0.12, m: M, k: 0.03 }); n.push({ t: 'cap', a: at(0.35, 0.8, 0), b: at(0.9, 1.25, 0.2), r: r * 0.2, r2: r * 0.09, m: M, k: 0.03 }); }
    for (const s of [-1, 1]) n.push({ t: 'sph', c: at(s * 0.36, 0.16, -0.78), r: r * 0.2, op: 's', k: 0.012, sm: D });
    if (k !== 2) n.push({ t: 'ell', c: at(0, -0.22, -0.72), r: [r * 0.36, r * 0.26, r * 0.24], rot: [yaw, pitch, 0], m: M, k: 0.03 });
    // the mouth, run down one side
    n.push({ t: 'cap', a: at(-0.3, -0.42, -0.86), b: at(0.36, -0.62, -0.78), r: r * 0.07, op: 's', k: 0.01, sm: D });
    n.push({ t: 'cap', a: at(0.4, -0.5, -0.6), b: at(0.45, -1.35, -0.4), r: r * 0.13, r2: r * 0.04, m: M, k: 0.05 });
  };
  const parts = {
    // what is left of the mask: exactly half of it, the half with the live eye, broken off along a jagged line from
    // the crown down the nose to the chin, with cracks running back from the break
    rn_mask: () => {
      const [n, a, b, r] = nodesOf('sp_mask'), D = MAT.rubber;
      n.push({ t: 'box', c: [-0.5, 0.05, -0.05], h: [0.49, 0.72, 0.7], op: 's', k: 0.002, sm: D, n: [0.012, 22] });
      // the teeth of the break: triangles bitten out of the edge, and points left standing past the middle
      for (const [y, w, h] of [[0.36, 0.085, 0.07], [0.24, 0.045, 0.05], [0.12, 0.05, 0.05], [-0.04, 0.045, 0.05]])
        n.push({ t: 'box', c: [0, y, -0.2], h: [w * 0.72, h * 0.72, 0.4], rot: [0, 0, Math.PI / 4 + y], op: 's', k: 0.002, sm: D });
      for (const P of [[[0.05, 0.34], [0.12, 0.305], [0.17, 0.34], [0.24, 0.29]], [[0.02, -0.03], [0.07, -0.075], [0.12, -0.06], [0.17, -0.095]], [[0.26, 0.1], [0.3, 0.07], [0.31, 0.02]]])
        for (let i = 1; i < P.length; i++) n.push({ t: 'cap', a: [P[i - 1][0], P[i - 1][1], -0.33], b: [P[i][0], P[i][1], -0.33 + P[i][0] * 0.35], r: 0.0085, op: 's', k: 0.002, sm: D });
      return SDF.mesh(n, a, b, r);
    },
    // the hood goes right round what is left of his head, mask and skull alike: scorched, with holes burnt through it and
    // its edge eaten away in bites
    rn_hood: () => {
      const [all, a, b, r] = nodesOf('sp_hood'), T = MAT.clothTeal, G = MAT.paint, W = MAT.clothWine, D = MAT.burnt;
      // (his old hood without its flat patches and its thin rim: this one has a thick padded rim, drawn up close round the bone)
      const n = all.filter(q => !(q.t === 'box' && q.h[2] < 0.02) && !(q.t === 'cap' && q.r === 0.0405));
      n.push({ t: 'tor', c: [0, 0.0, -0.1], R: 0.39, r: 0.085, rot: [0, Math.PI / 2, 0], m: W, k: 0.08, n: [0.014, 16] });
      const SEG = 30, at = q => [Math.cos(q) * 0.385, 0.01 + Math.sin(q) * 0.435, -0.2 - 0.03 * Math.sin(q)];
      for (let i = 0; i < SEG; i++) { const q = i / SEG * 2 * Math.PI, d = q / Math.PI; n.push({ t: 'cap', a: at(q), b: at((i + 1) / SEG * 2 * Math.PI), r: 0.064 + 0.006 * Math.sin(i * 2.4), m: d > 0.3 && d < 0.7 ? T : d >= 0.7 && d < 1.5 ? G : W, k: 0.03, n: [0.009, 30] }); }
      for (const q of [0.3, 0.7, 1.5]) for (const w of [-0.05, 0, 0.05]) { const v = at((q + w * 0.6) * Math.PI), c = Math.cos(q * Math.PI), e = Math.sin(q * Math.PI); n.push({ t: 'cap', a: [v[0] - c * 0.05, v[1] - e * 0.05, v[2] - 0.05], b: [v[0] + c * 0.045, v[1] + e * 0.045, v[2] - 0.045], r: 0.007, m: MAT.canvas, k: 0.002 }); }
      for (const [x, y, z, q] of [[-0.4, 0.3, 0.12, 0.09], [-0.3, -0.16, 0.36, 0.12], [0.12, 0.34, 0.42, 0.1], [0.42, -0.1, 0.22, 0.09], [0.1, -0.32, 0.5, 0.11]]) n.push({ t: 'sph', c: [x, y, z], r: q, op: 's', k: 0.004, sm: MAT.rubber, n: [0.045, 14] });
      // bites burnt out of the rim's outer edge
      for (const [q, w] of [[2.35, 0.05], [3.3, 0.04], [4.1, 0.05], [0.35, 0.04], [5.5, 0.05]]) n.push({ t: 'sph', c: [Math.cos(q) * 0.46, 0.01 + Math.sin(q) * 0.51, -0.23], r: w, op: 's', k: 0.004, sm: D, n: [0.03, 18] });
      return SDF.mesh(n, [Math.min(a[0], -0.56), a[1], Math.min(a[2], -0.36)], [Math.max(b[0], 0.56), Math.max(b[1], 0.62), b[2]], r);
    },
    // the skull behind it, where the mask has gone: a real skull, with its own round socket, the hole of its nose, a
    // cheekbone, sunk cheeks and a narrow jaw full of short close teeth. It sits exactly behind the face: the socket is
    // level with the mask's eye, and where the mask breaks off the line between its teeth runs on into the line between
    // the skull's. Old dirty bone, sooted in every hollow. (x < 0 is the bare half)
    rn_skull: () => {
      const S = MAT.plaster, E = MAT.enamel, D = MAT.rubber, C = MAT.copper, G = MAT.burnt, n = [
        { t: 'ell', c: [0, 0.14, 0.03], r: [0.3, 0.285, 0.3], m: S, n: [0.003, 34] },
        { t: 'ell', c: [0, 0.0, -0.08], r: [0.215, 0.15, 0.2], m: S, k: 0.07 },
        { t: 'box', c: [0, -0.085, -0.15], h: [0.15, 0.07, 0.13], rr: 0.06, m: S, k: 0.05 },
        // the jaw, a little open under it: up behind the teeth to the ear, and the chin
        { t: 'cap', a: [-0.25, -0.02, 0.03], b: [-0.215, -0.285, -0.09], r: 0.034, r2: 0.044, m: S, k: 0.03 },
        { t: 'cap', a: [0.2, -0.02, 0.08], b: [0.17, -0.27, -0.03], r: 0.03, r2: 0.03, m: S, k: 0.03 },
        { t: 'cap', a: [-0.215, -0.285, -0.095], b: [-0.06, -0.352, -0.2], r: 0.044, m: S, k: 0.045 },
        { t: 'cap', a: [-0.06, -0.352, -0.2], b: [0.1, -0.345, -0.12], r: 0.042, r2: 0.026, m: S, k: 0.045 },
        { t: 'ell', c: [-0.045, -0.375, -0.205], r: [0.08, 0.036, 0.045], m: S, k: 0.035 }
      ];
      for (const s of [-1, 1]) {
        const q = s > 0 ? 0.075 : 0;   // (kept back behind the half of the mask that is left)
        n.push({ t: 'cap', a: [s * 0.055, 0.232, -0.262 + q], b: s > 0 ? [0.12, 0.28, -0.12] : [-0.25, 0.2, -0.165], r: 0.036, m: S, k: 0.05 });   // the brow
        n.push({ t: 'cap', a: [s * 0.08, -0.025, -0.25 + q], b: [s * 0.25, 0.01, -0.13 + q], r: 0.034, m: S, k: 0.04 });         // the cheekbone
        n.push({ t: 'cap', a: [s * 0.25, 0.01, -0.13 + q], b: [s * 0.278, 0.04, 0.02 + q], r: 0.024, m: S, k: 0.03 });
        n.push({ t: 'ell', c: [s * 0.25, 0.075, -0.12], r: [0.045, 0.08, 0.1], op: 's', k: 0.03, sm: S });                      // sunk in at the temple
        n.push({ t: 'ell', c: [s * 0.24, -0.09, -0.12], r: [0.06, 0.055, 0.1], op: 's', k: 0.025, sm: S });                    // and under the cheek
      }
      n.push(
        // the sockets: deep, empty, a little square, tipped down at the outside; level with each other
        { t: 'ell', c: [-0.143, 0.108, -0.265], r: [0.106, 0.108, 0.175], rot: [0, 0, 0.22], op: 's', k: 0.014, sm: D },
        { t: 'ell', c: [0.144, 0.11, -0.24], r: [0.128, 0.166, 0.17], rot: [0, 0, -0.3], op: 's', k: 0.012, sm: D },
        // the nose
        { t: 'cap', a: [-0.014, 0.055, -0.32], b: [-0.034, -0.005, -0.32], r: 0.015, r2: 0.025, op: 's', k: 0.008, sm: D },
        { t: 'cap', a: [0.014, 0.055, -0.31], b: [0.03, -0.005, -0.31], r: 0.015, r2: 0.022, op: 's', k: 0.008, sm: D },
        // the split down the temple with its works showing
        { t: 'box', c: [-0.28, 0.25, 0.06], h: [0.07, 0.08, 0.085], rot: [0.3, 0.2, 0.2], op: 's', k: 0.004, sm: D },
        { t: 'cyl', c: [-0.245, 0.26, 0.05], r: 0.058, h: 0.018, rot: [0, 0, Math.PI / 2], m: C, k: 0.003 },
        { t: 'cyl', c: [-0.25, 0.2, 0.09], r: 0.036, h: 0.02, rot: [0, 0, Math.PI / 2], m: C, k: 0.003 }
      );
      // the teeth. They go on from the mask's: the first are as big, come out of the bone on the line of its lip and end
      // on the line its own end on; then they get smaller and climb, back along the jaw. The row below stands behind them
      const up = [[-0.031, 0.0285], [-0.086, 0.0245], [-0.134, 0.0215], [-0.174, 0.0185], [-0.206, 0.0165], [-0.23, 0.015]], lo = [[0.012, 0.018], [-0.027, 0.0185], [-0.066, 0.018], [-0.104, 0.0175], [-0.14, 0.017], [-0.173, 0.016], [-0.2, 0.015]];
      const zt = x => -0.302 + x * x * 3.1, y1 = x => -0.132 + x * x * 0.95, y0 = x => -0.268 + x * x * 1.75, ry = x => -x * 4.6;
      for (let i = 0; i < 10; i++) { const x = 0.03 - i * 0.027; n.push({ t: 'ell', c: [x, y0(x) - 0.012, zt(x) + 0.05], r: [0.022, 0.05 - Math.abs(x) * 0.05, 0.085], rot: [ry(x), 0, 0], op: 's', k: 0.006, sm: D }); }   // the dark behind them
      up.forEach(([x, w], i) => {
        const t = y1(x), b = y0(x) + (i === 2 ? 0.045 : (i % 2) * 0.005), h = (t - b) / 2, z = zt(x), r = ry(x);
        n.push({ t: 'box', c: [x, (t + b) / 2, z], h: [w, h + 0.004, 0.0165], rr: 0.0115, rot: [r, 0, (i % 3 - 1) * 0.025], m: E, k: 0.0015 }, { t: 'ell', c: [x, t - h * 0.7, z - 0.006 * Math.cos(r)], r: [w * 0.78, h * 0.85, 0.0145], rot: [r, 0, 0], m: E, k: 0.012 });
        // the bone swells over the root, and is black where the tooth goes in
        n.push({ t: 'cap', a: [x, t + 0.012, z + 0.012], b: [x * 0.98, t + 0.055, z + 0.026], r: w * 0.86, r2: w * 0.55, m: S, k: 0.02 }, { t: 'ell', c: [x, t + 0.001, z - 0.01], r: [w * 1.02, 0.007, 0.012], rot: [r, 0, 0], op: 's', k: 0.002, sm: G });
      });
      lo.forEach(([x, w], i) => {
        const z = zt(x) + 0.03, r = ry(x), t = y0(x) - 0.006 + (i % 3 - 1) * 0.004, h = 0.036 - i * 0.0016; if (i === 4) return;
        n.push({ t: 'ell', c: [x, t - h, z], r: [w, h * 1.15, 0.0165], rot: [r, 0, (i % 3 - 1) * 0.06], m: E, k: 0.002 }, { t: 'cap', a: [x, t - h * 1.9, z + 0.01], b: [x * 0.98, t - h * 1.9 - 0.03, z + 0.02], r: w * 0.98, r2: w * 0.7, m: S, k: 0.016 }, { t: 'ell', c: [x, t - h * 1.72, z - 0.009], r: [w, 0.0065, 0.011], rot: [r, 0, 0], op: 's', k: 0.002, sm: G });
      });
      // cracks over the crown and down past the socket, from where the blast took the mask off
      for (const P of [[[-0.03, 0.42, -0.05], [-0.09, 0.355, -0.17], [-0.05, 0.3, -0.235], [-0.11, 0.245, -0.285]], [[-0.09, 0.355, -0.17], [-0.17, 0.325, -0.13], [-0.21, 0.27, -0.13]], [[-0.17, 0.01, -0.24], [-0.12, -0.05, -0.26], [-0.14, -0.09, -0.23]], [[-0.12, -0.3, -0.215], [-0.13, -0.34, -0.2], [-0.11, -0.38, -0.17]]])
        for (let i = 1; i < P.length; i++) n.push({ t: 'cap', a: P[i - 1], b: P[i], r: 0.0075, op: 's', k: 0.002, sm: D });
      // soot and old damp in the bone's own surface: scraped in no deeper than a scratch, so it is colour and not lumps.
      // Round the socket's rim, up the forehead, in the cheek and along the jaw
      for (const [x, y, z, a, b, r, m] of [[-0.09, 0.4, -0.2, 0.09, 0.05, 0.5, 0], [-0.262, 0.115, -0.215, 0.03, 0.075, 0.1, 0], [-0.15, 0.225, -0.312, 0.08, 0.024, -0.15, 0], [-0.15, -0.02, -0.29, 0.07, 0.022, 0.15, 0], [-0.24, -0.09, -0.16, 0.05, 0.05, 0.3, 0], [-0.06, -0.4, -0.265, 0.08, 0.026, 0.1, 0], [-0.24, 0.34, -0.14, 0.07, 0.06, 0, 1], [-0.022, 0.13, -0.315, 0.018, 0.05, 0.1, 1], [0.0, 0.32, -0.262, 0.04, 0.07, 0.2, 1], [-0.19, -0.325, -0.165, 0.06, 0.03, -0.35, 0], [-0.32, 0.18, 0.02, 0.06, 0.12, 0.3, 1], [-0.14, 0.42, 0.05, 0.12, 0.05, 0.1, 1], [-0.27, -0.16, -0.06, 0.04, 0.06, 0.2, 1]])
        n.push({ t: 'ell', c: [x, y, z], r: [a, b, 0.045], rot: [-Math.atan2(x, -z - 0.02) * 0.9, 0, r], op: 's', k: 0.002, sm: m ? MAT.canvas : G, n: [0.022, 30] });
      return SDF.mesh(n, [-0.36, -0.44, -0.36], [0.34, 0.46, 0.36], 108);
    },
    // the lower chassis: a charred keel and hoops with the harvested toys burnt into it (origin 1.35 m up)
    rn_chassis: () => {
      const S = MAT.steel, B = MAT.burnt, D = MAT.rubber, C = MAT.copper, n = [
        { t: 'cap', a: [0, 0.12, -0.45], b: [0, 0.02, 1.15], r: 0.085, m: S, n: [0.004, 30] },
        { t: 'cyl', c: [0, 0.1, 0], r: 0.13, h: 0.55, rr: 0.02, rot: [0, 0, Math.PI / 2], m: S, k: 0.03 },
        { t: 'ell', c: [0, 0.06, 0.62], r: [0.27, 0.22, 0.42], m: B, k: 0.12, n: [0.03, 11] },
        { t: 'ell', c: [0.12, -0.08, 0.2], r: [0.24, 0.16, 0.24], m: B, k: 0.1, n: [0.03, 13] }
      ];
      for (const [z, r, s] of [[-0.28, 0.4, 1], [0.02, 0.44, 1], [0.34, 0.42, 1], [0.66, 0.37, 1], [0.95, 0.27, 1]]) n.push({ t: 'tor', c: [0, 0.04, z], R: r, r: 0.026, rot: [0, Math.PI / 2, 0], m: S, k: 0.02, n: [0.006, 22] });
      // the hoops are torn open underneath and along one flank
      n.push({ t: 'box', c: [0.32, -0.42, 0.4], h: [0.2, 0.2, 0.5], rot: [0, 0, 0.5], op: 's', k: 0.006, sm: D, n: [0.05, 9] });
      n.push({ t: 'box', c: [-0.4, 0.3, 0.75], h: [0.16, 0.16, 0.26], rot: [0.2, 0.1, 0.4], op: 's', k: 0.006, sm: D, n: [0.05, 9] });
      for (const [x, y, z, r, a] of [[-0.47, 0.1, 0, 0.27, 0], [0.47, 0.1, 0, 0.27, 0], [-0.33, -0.12, 0.5, 0.15, 0.2]]) {
        n.push({ t: 'cyl', c: [x, y, z], r, h: 0.03, rot: [0, a, Math.PI / 2], m: C, k: 0.004 });
        for (let i = 0; i < 12; i++) { const q = i / 12 * Math.PI * 2; n.push({ t: 'box', c: [x, y + Math.cos(q) * r, z + Math.sin(q) * r], h: [0.028, 0.03, 0.026], rot: [0, q, 0], m: C, k: 0.002 }); }
      }
      face(n, [-0.3, 0.36, 0.42], 0.17, 0.9, 0.35, 0);
      face(n, [0.3, 0.33, 0.66], 0.15, -1.1, 0.5, 1);
      face(n, [0.02, -0.22, -0.3], 0.14, 0.15, -0.25, 2);
      face(n, [0.36, -0.02, 0.02], 0.13, -1.4, -0.1, 0);
      face(n, [-0.05, 0.42, 0.98], 0.13, 2.7, 0.6, 2);
      // small arms and legs sticking out of the burn, their paws curled
      for (const [a, b, c] of [[[-0.3, -0.1, 0.25], [-0.52, -0.38, 0.12], [-0.46, -0.56, 0.02]], [[0.25, -0.16, 0.5], [0.42, -0.46, 0.62], [0.36, -0.66, 0.5]], [[0.1, 0.36, 0.3], [0.2, 0.66, 0.2], [0.08, 0.8, 0.1]], [[-0.12, 0.34, 0.75], [-0.3, 0.62, 0.86], [-0.24, 0.76, 1.0]], [[0, -0.2, 0.85], [0.06, -0.52, 1.0], [-0.04, -0.68, 1.1]]])
        n.push({ t: 'cap', a, b, r: 0.05, r2: 0.04, m: B, k: 0.05, n: [0.008, 24] }, { t: 'cap', a: b, b: c, r: 0.04, r2: 0.036, m: B, k: 0.02, n: [0.008, 24] }, { t: 'sph', c, r: 0.062, m: B, k: 0.02 });
      // melted plastic hanging off it in strings
      for (let i = 0; i < 9; i++) { const x = -0.34 + (i * 0.31) % 0.7, z = -0.2 + i * 0.14; n.push({ t: 'cap', a: [x, -0.14, z], b: [x + 0.02, -0.34 - (i % 3) * 0.12, z + 0.03], r: 0.04, r2: 0.008, m: i % 2 ? MAT.rubberRed : B, k: 0.05 }); }
      return SDF.mesh(n, [-0.72, -0.78, -0.55], [0.72, 0.9, 1.3], 112);
    },
    // the upper chest: a charred spine and ribs, the breastplates burst outward on their hinges (origin 2.25 m up)
    rn_chest: () => {
      const S = MAT.steel, B = MAT.burnt, D = MAT.rubber, C = MAT.copper, n = [
        { t: 'cap', a: [0, -0.5, 0.12], b: [0, 0.3, 0.1], r: 0.05, m: S, n: [0.004, 30] },
        { t: 'cap', a: [-0.32, 0.16, 0.02], b: [0.32, 0.16, 0.02], r: 0.055, m: S, k: 0.03, n: [0.004, 30] }
      ];
      for (let i = 0; i < 5; i++) { const y = 0.08 - i * 0.115, R = 0.29 - Math.abs(i - 1.4) * 0.026; n.push({ t: 'tor', c: [0, y, -0.02], R, r: 0.021, rot: [0, 0.16, 0], m: S, k: 0.012, n: [0.004, 26] }); }
      // open down the front: the ribs are cut away where the plates were
      n.push({ t: 'box', c: [0.0, -0.14, -0.3], h: [0.17, 0.3, 0.17], rot: [0, 0, 0.08], op: 's', k: 0.006, sm: D, n: [0.03, 14] });
      for (let i = 0; i < 6; i++) n.push({ t: 'box', c: [0, 0.2 - i * 0.12, 0.17], h: [0.05, 0.03, 0.05], rr: 0.01, m: i % 2 ? C : S, k: 0.006 });
      // the two plates, bent back and torn
      for (const s of [-1, 1]) {
        n.push({ t: 'box', c: [s * 0.32, -0.12, -0.32], h: [0.15, 0.25, 0.014], rr: 0.008, rot: [s * 1.02, 0, s * 0.14], m: S, k: 0.004, n: [0.012, 12] });
        n.push({ t: 'cap', a: [s * 0.24, 0.08, -0.2], b: [s * 0.24, -0.34, -0.2], r: 0.018, m: C, k: 0.004 });
        n.push({ t: 'sph', c: [s * 0.41, -0.36, -0.44], r: 0.09, op: 's', k: 0.004, sm: D });
        n.push({ t: 'ell', c: [s * 0.3, 0.17, 0.03], r: [0.12, 0.1, 0.12], m: B, k: 0.04, n: [0.02, 18] });
      }
      face(n, [-0.25, -0.34, 0.1], 0.11, 1.1, -0.2, 0);
      face(n, [0.2, 0.0, 0.19], 0.1, -2.5, 0.1, 1);
      // burnt skin of the coat, hanging in rags off the back
      for (let i = 0; i < 6; i++) { const x = -0.25 + i * 0.1; n.push({ t: 'box', c: [x, -0.42 - (i % 3) * 0.06, 0.16], h: [0.045, 0.2, 0.01], rot: [0, 0.12, 0.1 * ((i % 3) - 1)], m: MAT.canvas, k: 0.01, n: [0.02, 15] }); }
      return SDF.mesh(n, [-0.62, -0.72, -0.62], [0.62, 0.4, 0.34], 100);
    },
    // his chest as it is after the fall: on its back, sprung open like a trap, the ribs on your side snapped off short and
    // the plates folded out on their hinges, and in the bottom of it the padded hollow somebody lay in all these years.
    // (metres, lying down: x toward the head, y up, z toward you)
    wk_chest: () => {
      const S = MAT.steel, B = MAT.burnt, D = MAT.rubber, C = MAT.copper, L = MAT.lining, n = [
        { t: 'box', c: [0, 0.13, 0], h: [0.95, 0.09, 0.44], rr: 0.07, m: B, n: [0.02, 12] },
        { t: 'cap', a: [-1.12, 0.16, 0], b: [1.2, 0.2, 0], r: 0.1, m: S, k: 0.03, n: [0.005, 24] },
        { t: 'cap', a: [0.98, 0.36, -0.72], b: [0.98, 0.36, 0.72], r: 0.092, m: S, k: 0.04, n: [0.005, 24] },
        { t: 'ell', c: [0.98, 0.36, -0.74], r: [0.2, 0.18, 0.19], m: B, k: 0.05, n: [0.03, 14] }, { t: 'ell', c: [0.98, 0.34, 0.74], r: [0.2, 0.18, 0.19], m: B, k: 0.05, n: [0.03, 14] },
        // the hollow, its padding split
        { t: 'ell', c: [-0.02, 0.27, 0], r: [0.76, 0.17, 0.4], m: L, k: 0.03, n: [0.014, 16] },
        { t: 'ell', c: [-0.02, 0.42, 0], r: [0.6, 0.19, 0.29], op: 's', k: 0.05, sm: L }
      ];
      for (let i = 0; i < 7; i++) n.push({ t: 'box', c: [-0.92 + i * 0.3, 0.1, 0], h: [0.05, 0.1, 0.13], rr: 0.02, m: i % 2 ? C : S, k: 0.008 });
      const run = (P, r0, r1, m) => { for (let i = 1; i < P.length; i++) n.push({ t: 'cap', a: P[i - 1], b: P[i], r: r0 + (r1 - r0) * (i - 1) / (P.length - 1), r2: r0 + (r1 - r0) * i / (P.length - 1), m, k: 0.012, n: [0.005, 24] }); };
      for (let i = 0; i < 6; i++) {
        const x = -0.72 + i * 0.29, q = Math.sin(i * 2.7);
        // the far side stands up and leans out, every rib at its own angle
        run([[x, 0.17, -0.1], [x, 0.22, -0.42], [x + 0.03 * q, 0.48, -0.66], [x + 0.07 * q, 0.84, -0.78 - 0.05 * q], [x + 0.13 * q, 1.12 + 0.07 * q, -0.76 - 0.11 * q], [x + 0.2 * q, 1.34 + 0.05 * q, -0.62 - 0.13 * q]], 0.05, 0.026, S);
        // the near side is broken: two stumps where he comes out, the others bent flat
        const cut = i === 2 || i === 3; run(cut ? [[x, 0.17, 0.1], [x, 0.22, 0.42], [x + 0.02, 0.46, 0.62], [x + 0.05 * q, 0.66, 0.7]] : [[x, 0.17, 0.1], [x, 0.22, 0.42], [x, 0.48, 0.65], [x + 0.06 * q, 0.76, 0.82], [x + 0.14 * q, 0.92 + 0.1 * q, 1.04]], 0.05, cut ? 0.04 : 0.024, S);
      }
      // what held the front together, torn down the middle: half of it still on the far ribs
      n.push({ t: 'box', c: [0.12, 1.16, -0.8], h: [0.7, 0.05, 0.03], rr: 0.015, rot: [0.05, 0.3, 0.05], m: C, k: 0.004, n: [0.014, 14] });
      // the plates: one stands open behind, the other is folded down like the side of a cart, on the floor
      n.push({ t: 'box', c: [-0.08, 0.98, -1.05], h: [0.56, 0.42, 0.018], rr: 0.01, rot: [0.05, -0.42, 0.12], m: S, k: 0.004, n: [0.022, 9] });
      n.push({ t: 'box', c: [0.02, 0.34, 1.02], h: [0.5, 0.4, 0.02], rr: 0.01, rot: [-0.04, 0.72, -0.04], m: S, k: 0.004, n: [0.02, 9] });
      n.push({ t: 'cap', a: [-0.5, 0.64, 0.74], b: [0.52, 0.66, 0.74], r: 0.026, m: C, k: 0.004 });
      for (const [x, y, z, q] of [[0.44, 1.32, -1.2, 0.17], [-0.62, 1.2, -1.14, 0.14], [0.5, 0.08, 1.3, 0.14]]) n.push({ t: 'sph', c: [x, y, z], r: q, op: 's', k: 0.004, sm: D, n: [0.03, 14] });
      // the straps that held him in, bitten through
      for (const [x, z] of [[-0.3, 0.3], [0.22, 0.32], [-0.26, -0.32], [0.28, -0.3]]) run([[x, 0.34, z * 0.9], [x + 0.02, 0.44, z * 1.05], [x + 0.05, 0.4, z * 1.4], [x + 0.09, 0.28, z * 1.62]], 0.028, 0.02, MAT.canvas);
      // hoses and wires pulled out of him with it, hanging over the edge
      for (const [x, m, e] of [[-0.56, MAT.rubberRed, 0.4], [-0.44, D, 0.52], [0.36, MAT.rubberRed, 0.48], [0.5, D, 0.36], [0.62, C, 0.5]]) run([[x, 0.3, 0.2], [x + 0.03, 0.56, 0.5], [x - 0.02, 0.7, 0.78], [x + 0.05, 0.5, 0.98 + e * 0.2], [x + 0.1, 0.2, 1.05 + e * 0.5], [x + 0.02, 0.05, 1.12 + e * 0.8]], 0.026, 0.017, m);
      face(n, [-0.86, 0.42, 0.42], 0.2, 0.4, 0.9, 0); face(n, [0.76, 0.46, -0.5], 0.18, -0.6, 1.1, 1);
      return SDF.mesh(n, [-1.26, -0.06, -1.42], [1.3, 1.52, 1.72], 128);
    },
    // the brain in it: two folded lobes in a copper cradle (unit size: about 0.2 across)
    rn_brain: () => {
      const M = MAT.rubberRed, C = MAT.copper, D = MAT.rubber, n = [];
      for (const s of [-1, 1]) {
        n.push({ t: 'ell', c: [s * 0.05, 0, 0], r: [0.066, 0.075, 0.1], m: M, k: 0.004 });
        for (let i = 0; i < 9; i++) { const a = i * 0.7; n.push({ t: 'cap', a: [s * (0.05 + 0.055 * Math.cos(a)), 0.062 * Math.sin(a), -0.08 + i * 0.02], b: [s * (0.05 + 0.055 * Math.cos(a + 0.9)), 0.066 * Math.sin(a + 0.9), -0.06 + i * 0.02], r: 0.015, m: M, k: 0.006 }); }
        for (let i = 0; i < 5; i++) n.push({ t: 'cap', a: [s * 0.03, 0.08, -0.07 + i * 0.035], b: [s * 0.12, 0.0, -0.075 + i * 0.037], r: 0.005, op: 's', k: 0.004, sm: D });
      }
      n.push({ t: 'tor', c: [0, 0, 0], R: 0.118, r: 0.009, m: C, k: 0.002 }, { t: 'tor', c: [0, 0, 0.02], R: 0.105, r: 0.008, rot: [0, Math.PI / 2, 0], m: C, k: 0.002 });
      n.push({ t: 'cap', a: [0, -0.07, 0.02], b: [0, -0.15, 0.05], r: 0.02, m: C, k: 0.01 });
      return SDF.mesh(n, [-0.15, -0.17, -0.14], [0.15, 0.13, 0.15], 72);
    }
  };
  // THE TOYS IN HIM: everything he tore up to mend himself with, still more or less whole. Each is modelled life size
  // about its own middle, looking along -z (Ruin.toys says where they are stuck in him)
  const btn = (n, x, y, z, r, m) => { n.push({ t: 'cyl', c: [x, y, z], r, h: 0.007, rr: 0.003, rot: [0, Math.PI / 2, 0], m: m || MAT.rubber, k: 0.002 }); for (const [a, b] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) n.push({ t: 'sph', c: [x + a * r * 0.3, y + b * r * 0.3, z - 0.008], r: r * 0.13, op: 's', k: 0.001, sm: MAT.steel }); };
  const wheel = (n, x, y, z, r, m) => n.push({ t: 'cyl', c: [x, y, z], r, h: 0.014, rr: 0.005, rot: [0, 0, Math.PI / 2], m, k: 0.001 }, { t: 'cyl', c: [x, y, z], r: r * 0.4, h: 0.019, rr: 0.004, rot: [0, 0, Math.PI / 2], m: MAT.toyYellow, k: 0.001 });
  Object.assign(parts, {
    // a teddy bear's head: one button eye, the other torn out with the stuffing showing
    rt_bear: () => {
      const F = MAT.furTan, C = MAT.clothCream, D = MAT.rubber, n = [
        { t: 'ell', c: [0, 0, 0], r: [0.15, 0.138, 0.128], m: F, n: [0.006, 34] },
        { t: 'ell', c: [0, -0.042, -0.1], r: [0.068, 0.052, 0.055], m: C, k: 0.012, n: [0.004, 40] }, { t: 'ell', c: [0, -0.016, -0.152], r: [0.024, 0.017, 0.014], m: D, k: 0.003 },
        { t: 'cap', a: [0, -0.03, -0.158], b: [0, -0.062, -0.152], r: 0.0045, m: D, k: 0.001 }, { t: 'cap', a: [0, -0.062, -0.152], b: [0.026, -0.072, -0.143], r: 0.0045, m: D, k: 0.001 }, { t: 'cap', a: [0, -0.062, -0.152], b: [-0.026, -0.072, -0.143], r: 0.0045, m: D, k: 0.001 },
        { t: 'cap', a: [0, 0.138, -0.03], b: [0, 0.03, -0.124], r: 0.004, op: 's', k: 0.002, sm: D },
        { t: 'ell', c: [0.056, 0.034, -0.118], r: [0.03, 0.026, 0.04], op: 's', k: 0.006, sm: C, n: [0.01, 40] }, { t: 'sph', c: [0.058, 0.03, -0.096], r: 0.026, m: C, k: 0.01, n: [0.012, 40] }, { t: 'sph', c: [0.044, 0.05, -0.102], r: 0.016, m: C, k: 0.008, n: [0.01, 44] }
      ];
      btn(n, -0.056, 0.034, -0.117, 0.021);
      for (const q of [-1, 1]) n.push({ t: 'sph', c: [q * 0.115, 0.112, 0.01], r: 0.052, m: F, k: 0.014, n: [0.005, 36] }, { t: 'sph', c: [q * 0.117, 0.113, -0.036], r: 0.03, op: 's', k: 0.008, sm: C });
      return SDF.mesh(n, [-0.19, -0.17, -0.19], [0.19, 0.19, 0.15], 72);
    },
    // a rabbit's: one long ear up, one snapped over
    rt_rabbit: () => {
      const F = MAT.furBlue, C = MAT.clothCream, D = MAT.rubber, n = [
        { t: 'ell', c: [0, 0, 0], r: [0.112, 0.12, 0.108], m: F, n: [0.005, 36] }, { t: 'ell', c: [0.034, -0.034, -0.088], r: [0.042, 0.034, 0.03], m: C, k: 0.012 }, { t: 'ell', c: [-0.034, -0.034, -0.088], r: [0.042, 0.034, 0.03], m: C, k: 0.012 },
        { t: 'ell', c: [0, -0.008, -0.118], r: [0.014, 0.01, 0.01], m: MAT.toyRed, k: 0.002 }, { t: 'box', c: [0, -0.07, -0.104], h: [0.014, 0.018, 0.006], rr: 0.003, m: C, k: 0.001 }, { t: 'cap', a: [0, -0.052, -0.114], b: [0, -0.09, -0.112], r: 0.0025, op: 's', k: 0.001, sm: D },
        { t: 'cap', a: [-0.045, 0.09, 0], b: [-0.075, 0.3, 0.015], r: 0.032, r2: 0.022, m: F, k: 0.014, n: [0.004, 36] }, { t: 'cap', a: [-0.048, 0.12, -0.032], b: [-0.074, 0.28, -0.01], r: 0.013, r2: 0.009, m: C, k: 0.004 },
        { t: 'cap', a: [0.045, 0.09, 0], b: [0.09, 0.2, 0.0], r: 0.032, r2: 0.026, m: F, k: 0.014, n: [0.004, 36] }, { t: 'cap', a: [0.09, 0.2, 0], b: [0.18, 0.13, -0.03], r: 0.027, r2: 0.02, m: F, k: 0.01, n: [0.004, 36] }
      ];
      btn(n, 0.046, 0.026, -0.1, 0.019); n.push({ t: 'sph', c: [-0.046, 0.026, -0.108], r: 0.024, op: 's', k: 0.004, sm: D });
      for (const a of [0.8, -0.8]) n.push({ t: 'cap', a: [-0.046 - 0.018, 0.026 - 0.018 * a, -0.092], b: [-0.046 + 0.018, 0.026 + 0.018 * a, -0.092], r: 0.0045, m: MAT.toyRed, k: 0.001 });
      return SDF.mesh(n, [-0.15, -0.15, -0.15], [0.23, 0.35, 0.14], 76);
    },
    // a china doll's head, bald at the crown, one eye asleep and one gone
    rt_doll: () => {
      const P = MAT.porcelain, D = MAT.rubber, H = MAT.hairDark, n = [
        { t: 'ell', c: [0, 0, 0], r: [0.092, 0.11, 0.094], m: P }, { t: 'ell', c: [0, -0.05, -0.02], r: [0.07, 0.062, 0.072], m: P, k: 0.03 }, { t: 'cyl', c: [0, -0.12, 0.01], r: 0.036, h: 0.03, m: P, k: 0.02 },
        { t: 'ell', c: [0, 0.03, 0.03], r: [0.104, 0.112, 0.094], m: H, n: [0.009, 40] }, { t: 'box', c: [0, -0.02, -0.12], h: [0.076, 0.085, 0.09], rr: 0.03, op: 's', k: 0.004, sm: P },
        { t: 'ell', c: [0, -0.004, -0.018], r: [0.084, 0.1, 0.08], m: P, k: 0.002 }, { t: 'sph', c: [0, -0.024, -0.099], r: 0.011, m: P, k: 0.012 },
        { t: 'ell', c: [0.036, 0.006, -0.098], r: [0.02, 0.017, 0.03], op: 's', k: 0.003, sm: D }, { t: 'cap', a: [-0.054, 0.004, -0.086], b: [-0.018, 0.002, -0.097], r: 0.0045, m: D, k: 0.001 },
        { t: 'ell', c: [0, -0.058, -0.088], r: [0.018, 0.008, 0.01], m: MAT.toyRed, k: 0.003 }, { t: 'sph', c: [0.03, 0.085, -0.05], r: 0.045, op: 's', k: 0.003, sm: D, n: [0.016, 30] }
      ];
      for (const a of [[0.036, 0.02, 0.05, 0.07], [0.05, 0.0, 0.082, -0.03], [0.03, -0.012, 0.04, -0.075]]) n.push({ t: 'cap', a: [a[0], a[1], -0.1], b: [a[2], a[3], -0.075], r: 0.0035, op: 's', k: 0.001, sm: D });
      return SDF.mesh(n, [-0.13, -0.16, -0.13], [0.13, 0.16, 0.14], 76);
    },
    // a jointed doll's arm, shoulder at the top (0), hand at the bottom, fingers spread; and a leg in a red shoe
    rt_arm: () => {
      const P = MAT.porcelain, S = MAT.steel, n = [{ t: 'sph', c: [0, 0, 0], r: 0.036, m: S }, { t: 'cap', a: [0, -0.035, 0], b: [0.012, -0.17, 0], r: 0.032, r2: 0.026, m: P, k: 0.002 }, { t: 'sph', c: [0.014, -0.2, 0], r: 0.026, m: S, k: 0.001 }, { t: 'cap', a: [0.014, -0.228, -0.004], b: [0.01, -0.36, -0.045], r: 0.026, r2: 0.018, m: P, k: 0.002 }, { t: 'ell', c: [0.01, -0.4, -0.058], r: [0.026, 0.032, 0.015], m: P, k: 0.012 }];
      for (let i = 0; i < 4; i++) n.push({ t: 'cap', a: [-0.01 + i * 0.013, -0.42, -0.062], b: [-0.024 + i * 0.024, -0.475 + Math.abs(i - 1.5) * 0.008, -0.085], r: 0.0075, r2: 0.0055, m: P, k: 0.004 });
      n.push({ t: 'cap', a: [-0.012, -0.392, -0.06], b: [-0.05, -0.42, -0.08], r: 0.008, r2: 0.006, m: P, k: 0.005 });
      return SDF.mesh(n, [-0.07, -0.5, -0.11], [0.07, 0.05, 0.05], 92);
    },
    rt_leg: () => {
      const P = MAT.porcelain, S = MAT.steel, R = MAT.toyRed, C = MAT.clothCream, n = [{ t: 'sph', c: [0, 0, 0], r: 0.042, m: S }, { t: 'cap', a: [0, -0.04, 0], b: [0, -0.2, 0], r: 0.044, r2: 0.034, m: P, k: 0.002 }, { t: 'sph', c: [0, -0.232, 0], r: 0.031, m: S, k: 0.001 }, { t: 'cap', a: [0, -0.262, 0], b: [0, -0.42, 0.012], r: 0.034, r2: 0.024, m: P, k: 0.002 },
        { t: 'cyl', c: [0, -0.4, 0.011], r: 0.031, h: 0.04, rr: 0.008, m: C, k: 0.004 }, { t: 'ell', c: [0, -0.465, -0.028], r: [0.036, 0.03, 0.07], m: R, k: 0.01 }, { t: 'box', c: [0, -0.49, -0.026], h: [0.034, 0.008, 0.064], rr: 0.006, m: MAT.rubber, k: 0.002 }, { t: 'cap', a: [-0.03, -0.443, -0.01], b: [0.03, -0.443, -0.01], r: 0.007, m: R, k: 0.002 }];
      return SDF.mesh(n, [-0.07, -0.52, -0.12], [0.07, 0.05, 0.08], 92);
    },
    // a tin robot's head: dial eyes, a grille of a mouth, one aerial left
    rt_robot: () => {
      const T = MAT.toyMint, S = MAT.steel, C = MAT.copper, D = MAT.rubber, n = [{ t: 'box', c: [0, 0, 0], h: [0.12, 0.1, 0.092], rr: 0.02, m: T }, { t: 'box', c: [0, -0.114, 0], h: [0.06, 0.02, 0.05], rr: 0.006, m: S, k: 0.002 }, { t: 'box', c: [0, -0.054, -0.09], h: [0.066, 0.02, 0.012], rr: 0.004, op: 's', k: 0.002, sm: D }];
      for (let i = 0; i < 6; i++) n.push({ t: 'box', c: [-0.055 + i * 0.022, -0.054, -0.088], h: [0.004, 0.022, 0.006], m: S, k: 0.001 });
      for (const q of [-1, 1]) n.push({ t: 'cyl', c: [q * 0.05, 0.03, -0.094], r: 0.034, h: 0.012, rr: 0.003, rot: [0, Math.PI / 2, 0], m: S, k: 0.001 }, { t: 'cyl', c: [q * 0.05, 0.03, -0.108], r: 0.025, h: 0.012, rot: [0, Math.PI / 2, 0], op: 's', k: 0.001, sm: q > 0 ? D : MAT.toyYellow }, { t: 'cyl', c: [q * 0.13, 0, 0], r: 0.034, h: 0.016, rr: 0.004, rot: [0, 0, Math.PI / 2], m: C, k: 0.002 });
      n.push({ t: 'cap', a: [-0.05, 0.03, -0.1], b: [-0.04, 0.046, -0.1], r: 0.004, m: MAT.toyRed, k: 0.001 }, { t: 'cap', a: [0.06, 0.1, 0], b: [0.075, 0.2, 0.0], r: 0.005, m: S, k: 0.002 }, { t: 'sph', c: [0.075, 0.206, 0], r: 0.015, m: MAT.toyRed, k: 0.001 }, { t: 'sph', c: [-0.08, 0.095, -0.05], r: 0.038, op: 's', k: 0.003, sm: D, n: [0.02, 26] });
      for (const [x, y] of [[-0.1, 0.08], [0.1, 0.08], [-0.1, -0.082], [0.1, -0.082]]) n.push({ t: 'sph', c: [x, y, -0.09], r: 0.007, m: S, k: 0.001 });
      return SDF.mesh(n, [-0.17, -0.15, -0.13], [0.17, 0.24, 0.11], 78);
    },
    // a pull-along duck
    rt_duck: () => {
      const Y = MAT.toyYellow, R = MAT.toyRed, D = MAT.rubber, n = [{ t: 'ell', c: [0, 0, 0.02], r: [0.078, 0.07, 0.12], m: Y }, { t: 'cap', a: [0, 0.03, 0.12], b: [0, 0.075, 0.16], r: 0.03, r2: 0.012, m: Y, k: 0.03 }, { t: 'sph', c: [0, 0.11, -0.065], r: 0.062, m: Y, k: 0.03 }, { t: 'ell', c: [0, 0.1, -0.135], r: [0.034, 0.012, 0.03], m: R, k: 0.004 }, { t: 'box', c: [0, -0.078, 0.02], h: [0.05, 0.012, 0.12], rr: 0.006, m: R, k: 0.002 }];
      for (const q of [-1, 1]) { n.push({ t: 'sph', c: [q * 0.034, 0.126, -0.115], r: 0.0105, m: D, k: 0.001 }, { t: 'ell', c: [q * 0.076, 0.004, 0.035], r: [0.016, 0.04, 0.07], rot: [0, 0.2, 0], m: Y, k: 0.006 }); for (const z of [-0.055, 0.1]) wheel(n, q * 0.064, -0.092, z, 0.034, MAT.toyBlue); }
      return SDF.mesh(n, [-0.12, -0.14, -0.18], [0.12, 0.19, 0.19], 72);
    },
    // a wooden engine from a nursery floor
    rt_train: () => {
      const B = MAT.toyBlue, R = MAT.toyRed, Y = MAT.toyYellow, n = [{ t: 'box', c: [0, -0.03, 0.01], h: [0.055, 0.014, 0.16], rr: 0.005, m: R }, { t: 'cyl', c: [0, 0.035, -0.05], r: 0.05, h: 0.09, rr: 0.008, rot: [0, Math.PI / 2, 0], m: B, k: 0.002 }, { t: 'box', c: [0, 0.06, 0.1], h: [0.055, 0.076, 0.055], rr: 0.006, m: R, k: 0.002 }, { t: 'box', c: [0, 0.144, 0.1], h: [0.07, 0.01, 0.07], rr: 0.005, m: Y, k: 0.002 }, { t: 'box', c: [0, 0.085, 0.1], h: [0.09, 0.028, 0.03], rr: 0.004, op: 's', k: 0.002, sm: MAT.rubber },
        { t: 'cap', a: [0, 0.07, -0.1], b: [0, 0.13, -0.1], r: 0.016, r2: 0.024, m: Y, k: 0.003 }, { t: 'sph', c: [0, 0.088, -0.03], r: 0.018, m: Y, k: 0.004 }, { t: 'cyl', c: [0, 0.035, -0.145], r: 0.03, h: 0.008, rot: [0, Math.PI / 2, 0], m: Y, k: 0.001 }];
      for (const q of [-1, 1]) for (const z of [-0.1, -0.015, 0.1]) wheel(n, q * 0.066, -0.045, z, z > 0.05 ? 0.045 : 0.034, B);
      return SDF.mesh(n, [-0.11, -0.11, -0.18], [0.11, 0.18, 0.19], 72);
    },
    // an alphabet block, a P cut into every face
    rt_block: () => {
      const W = MAT.toyYellow, R = MAT.toyRed, n = [{ t: 'box', c: [0, 0, 0], h: [0.07, 0.07, 0.07], rr: 0.008, m: W }];
      const P = (f) => { for (const [x, y, w, h] of [[-0.02, 0, 0.008, 0.036], [0.002, 0.028, 0.018, 0.008], [0.002, -0.002, 0.018, 0.008], [0.02, 0.013, 0.008, 0.016]]) n.push(f(x, y, w, h)); };
      for (const s of [-1, 1]) { P((x, y, w, h) => ({ t: 'box', c: [x * s, y, s * 0.07], h: [w, h, 0.006], op: 's', k: 0.001, sm: R })); P((x, y, w, h) => ({ t: 'box', c: [s * 0.07, y, x * -s], h: [0.006, h, w], op: 's', k: 0.001, sm: MAT.toyBlue })); P((x, y, w, h) => ({ t: 'box', c: [x, s * 0.07, y], h: [w, 0.006, h], op: 's', k: 0.001, sm: R })); }
      return SDF.mesh(n, [-0.085, -0.085, -0.085], [0.085, 0.085, 0.085], 56);
    },
    // a great wind-up key: the shaft along z, its two loops at +z
    rt_key: () => {
      const C = MAT.copper, n = [{ t: 'cyl', c: [0, 0, 0.12], r: 0.022, h: 0.13, rot: [0, Math.PI / 2, 0], m: C }, { t: 'box', c: [0, 0, 0.255], h: [0.05, 0.026, 0.018], rr: 0.01, m: C, k: 0.01 }];
      for (const q of [-1, 1]) n.push({ t: 'tor', c: [q * 0.1, 0, 0.27], R: 0.062, r: 0.02, rot: [0, Math.PI / 2, 0], m: C, k: 0.014 });
      return SDF.mesh(n, [-0.2, -0.11, -0.03], [0.2, 0.11, 0.31], 72);
    }
  });
  for (const k in parts) { SCULPTS[k] = parts[k]; SCULPT_ORDER.push(k); }
})();
// where the toys are: [sculpt, frame, x, y, z, yaw, pitch, roll, size, tint, sway]. Frame 0: the lower body (x to his
// right, y up from his feet, z behind him); 1: the chest and shoulders (they rise and sink with his spine)
const RUIN_TOYS = [
  ['rt_bear', 0, -0.44, 1.52, -0.42, 0.45, 0.05, 0.25, 1.35, [0.86, 0.72, 0.6]], ['rt_rabbit', 0, 0.46, 1.5, -0.38, -0.5, 0.1, -0.3, 1.3, [0.72, 0.8, 1.0]], ['rt_doll', 0, 0.02, 1.02, -0.62, 0.1, -0.18, 0.16, 1.35, [0.82, 0.78, 0.72]],
  ['rt_robot', 0, 0.56, 1.42, 0.42, -1.35, 0, 0.2, 1.3, [0.75, 0.8, 0.78]], ['rt_duck', 0, -0.56, 1.36, 0.5, 1.2, 0.1, -0.35, 1.3, [0.9, 0.8, 0.62]], ['rt_train', 0, 0.06, 1.86, 0.52, 2.8, 0.25, 0.2, 1.35, [0.8, 0.78, 0.76]],
  ['rt_bear', 0, 0.2, 1.62, 0.98, 2.7, 0.25, -0.35, 1.2, [0.62, 0.42, 0.44]], ['rt_block', 0, -0.26, 1.02, 0.02, 0.5, 0.4, 0.3, 1.2, [0.86, 0.8, 0.7]], ['rt_block', 0, 0.3, 1.02, 0.7, 0.9, -0.3, 0.7, 1.1, [0.7, 0.74, 0.8]], ['rt_doll', 0, -0.36, 1.66, 0.86, 2.0, 0.3, 0.6, 1.1, [0.74, 0.7, 0.66]],
  ['rt_arm', 0, -0.3, 1.08, -0.3, 0.3, 0.5, -0.35, 1.25, [0.8, 0.76, 0.7], 1], ['rt_arm', 0, 0.34, 1.04, -0.16, -0.4, 0.75, 0.4, 1.2, [0.78, 0.74, 0.68], 2], ['rt_leg', 0, 0.1, 0.98, 0.62, 0.7, -0.4, 0.3, 1.3, [0.8, 0.74, 0.7], 3], ['rt_leg', 0, -0.2, 1.0, 1.0, 2.8, 0.5, -0.2, 1.2, [0.76, 0.7, 0.66], 4], ['rt_arm', 0, -0.16, 1.9, 0.22, 2.4, 2.5, 0.3, 1.2, [0.78, 0.74, 0.7], 5],
  ['rt_rabbit', 1, -0.4, 2.52, -0.36, 0.55, 0.05, 0.35, 0.95, [0.95, 0.62, 0.7]], ['rt_robot', 1, 0.42, 2.5, -0.3, -0.35, 0.05, -0.2, 0.8, [0.8, 0.78, 0.7]], ['rt_duck', 1, 0.24, 2.6, 0.02, -2.4, 0.1, -0.2, 0.9, [0.88, 0.78, 0.6]],
  ['rt_arm', 1, -0.36, 2.06, -0.3, 0.4, 0.35, -0.45, 1.05, [0.8, 0.76, 0.7], 6], ['rt_block', 1, 0.3, 2.06, -0.56, 0.3, 0.1, 0.5, 0.8, [0.84, 0.78, 0.7]], ['rt_doll', 1, -0.26, 2.08, 0.12, 2.6, 0.1, -0.3, 1.0, [0.8, 0.76, 0.7]]
];

// the wrecked machine's state and drawing (Monster.ruined turns it on; Monster.submit hands over to it)
const RUIN = {
  // his dead arms: where each hangs from, in the body frame
  arms: [[-0.4, 1.25, -0.1], [0.42, 1.2, 0.05], [0.1, 1.05, -0.4]],
  // the three rods on the right of his back: how high each stands (radians above level), evenly spaced
  rods: [0.24, 0.72, 1.2]
};
const Ruin = {
  eyeA: 0, eyeK: 0,          // the iris: where it points in its socket (an angle and how far off centre 0-1)
  dark: 0,                   // 1: the eye has gone out
  head: { yaw: 0, pitch: 0, roll: 0, own: false },   // own: a scene poses the head (relative to the body)
  veins: [0, 0, 0],          // the green spreading from each injection: mask, chest, joint
  joint: null, beat: 0, sparkT: 0, wing: 0,
  eyeAt: V3.create(), brainAt: V3.create(), joints: { neck: V3.create(), elbow: V3.create(), hip: V3.create() },
  uw: V3.create(), a: V3.create(), b: V3.create(), c: V3.create(), d: V3.create(), e: V3.create(), m: M4.create(), f: V3.create(), r: V3.create(), u: V3.create(),
  reset() { this.eyeA = 0; this.eyeK = 0; this.dark = 0; this.head.own = false; this.head.yaw = this.head.pitch = this.head.roll = 0; this.veins[0] = this.veins[1] = this.veins[2] = 0; this.joint = null; this.wing = 0; },
  tint(it, r, g, b) { if (it) { it.tint[0] = r; it.tint[1] = g === undefined ? r : g; it.tint[2] = b === undefined ? r : b; } return it; },
  glow(it, r, g, b) { if (it) { it.emis[0] = r; it.emis[1] = g; it.emis[2] = b; } return it; },
  // loose wires from a torn joint, jittering when it sparks
  wires(p, n, len, seed) {
    const R = RenderQueue, t = Game.time;
    for (let i = 0; i < n; i++) {
      const a = seed + i * 2.4, w = Math.sin(t * (2.2 + i * 0.4) + a) * 0.04;
      V3.set(this.d, p[0] + Math.cos(a) * 0.05 + w, p[1] - len * (0.4 + 0.12 * (i % 3)), p[2] + Math.sin(a) * 0.05);
      V3.set(this.e, this.d[0] + Math.cos(a) * 0.08 + w, p[1] - len * (0.8 + 0.2 * (i % 2)), this.d[2] + Math.sin(a) * 0.08);
      this.tint(R.seg('cylLow', MAT.rubber, p, this.d, 0.008), i % 2 ? 2.2 : 0.7, 0.3, 0.25);
      this.tint(R.seg('cylLow', MAT.rubber, this.d, this.e, 0.007), i % 2 ? 2.2 : 0.7, 0.3, 0.25);
    }
  },
  // his hands now: longer and blockier than they were - a square palm and four square fingers of three blocks, and a
  // thumb. p the wrist, f along the fingers, u out of the back of the hand, curl 0 open - 1 closed
  hand(p, f, u, curl, side, s) {
    const R = RenderQueue, r = V3.cross(this.r, u, f); V3.normalize(r, r); V3.cross(this.u, f, r); V3.normalize(this.u, this.u);
    s = s || 1;
    const U = this.u, F = V3.copy(this.f, f), put = (x, y, z, F2, U2, sx, sy, sz, k) => {
      V3.set(this.d, p[0] + r[0] * x + U[0] * y + F[0] * z, p[1] + r[1] * x + U[1] * y + F[1] * z, p[2] + r[2] * x + U[2] * y + F[2] * z);
      const it = R.push('box', MAT.steel); if (it) basisMatrix(it.model, this.d, r, U2, F2, sx, sy, sz); this.tint(it, k, k * 0.97, k * 0.94); return it;
    };
    put(0, 0, 0.1 * s, F, U, 0.19 * s, 0.07 * s, 0.21 * s, 0.5);
    put(0, 0.04 * s, 0.1 * s, F, U, 0.12 * s, 0.02 * s, 0.13 * s, 0.9);
    const Fk = this.fk || (this.fk = V3.create()), Uk = this.uk || (this.uk = V3.create());
    for (let i = 0; i < 4; i++) {
      let y = 0, z = 0.205 * s; const x = (-0.072 + i * 0.048) * s, L = [0.12, 0.1, 0.085].map(v => v * s * (i === 0 || i === 3 ? 0.88 : 1));
      for (let j = 0; j < 3; j++) {
        const a = curl * (0.55 + j * 0.62), c = Math.cos(a), sn = Math.sin(a);
        for (let q = 0; q < 3; q++) { Fk[q] = F[q] * c - U[q] * sn; Uk[q] = U[q] * c + F[q] * sn; }
        put(x, y - sn * L[j] * 0.5, z + c * L[j] * 0.5, Fk, Uk, 0.038 * s, 0.04 * s, L[j] * 0.92, 0.42 + 0.1 * j);
        y -= sn * L[j]; z += c * L[j];
      }
    }
    const a = 0.5 + curl * 0.7, c = Math.cos(a), sn = Math.sin(a), tx = -side;
    for (let q = 0; q < 3; q++) { Fk[q] = (F[q] * c - U[q] * sn * 0.7 + r[q] * tx * 0.5); Uk[q] = U[q]; } V3.normalize(Fk, Fk);
    V3.cross(this.e, Uk, Fk); V3.cross(Uk, Fk, this.e); V3.normalize(Uk, Uk);
    put(tx * 0.12 * s, -0.02 * s, 0.11 * s, Fk, Uk, 0.044 * s, 0.044 * s, 0.13 * s, 0.45);
    put(tx * 0.15 * s, -0.05 * s, 0.2 * s, Fk, Uk, 0.04 * s, 0.04 * s, 0.1 * s, 0.5);
  },
  // an arm of bare rods from the shoulder to a wrist, with its elbow thrown out to the side
  arm(M, side, w, f, u, curl, s) {
    const R = RenderQueue, A = this.a, E = this.b, X = this.c;
    M.bodyPoint(A, side * 0.34, 2.4 + M.riseNow, -0.45);
    V3.copy(X, w);
    M.bodyPoint(E, side * 1.0, 2.0 + M.riseNow, -0.6);
    for (let q = 0; q < 3; q++) E[q] = E[q] * 0.55 + (A[q] + X[q]) * 0.225;
    E[1] -= 0.12;
    this.tint(R.trs('sphere', MAT.steel, A[0], A[1], A[2], 0, 0, 0, 0.12, 0.12, 0.12), 0.35);
    this.tint(R.seg('box', MAT.steel, A, E, 0.05), 0.35);
    this.tint(R.seg('cylLow', MAT.copper, [A[0], A[1] - 0.07, A[2]], [E[0], E[1] - 0.05, E[2]], 0.02), 0.6);
    this.tint(R.trs('cyl', MAT.steel, E[0], E[1] - 0.05, E[2], M.yaw, 0, Math.PI / 2, 0.085, 0.12, 0.085), 0.5);
    this.tint(R.seg('box', MAT.steel, E, X, 0.042), 0.32);
    V3.lerp(this.d, E, X, 0.15); V3.lerp(this.e, E, X, 0.75); this.d[1] += 0.06; this.e[1] += 0.05;
    this.tint(R.seg('cylLow', MAT.copper, this.d, this.e, 0.018), 0.7, 0.62, 0.5);
    this.tint(R.trs('sphere', MAT.steel, X[0], X[1], X[2], 0, 0, 0, 0.07, 0.07, 0.07), 0.5);
    if (side === -1) V3.copy(this.joints.elbow, E);
    this.wires(E, 3, 0.4, side * 2);
    this.hand(X, f, u, curl, side, s || 1.15);
  },
  // where a hand rests when nothing poses it: long arms hanging forward, reaching when he runs
  rest(M, side) {
    const w = this.w || (this.w = V3.create()), t = M.breathe * 3 + side * 1.4, k = M.armReach, sw = Math.sin(t) * 0.06;
    M.bodyPoint(w, side * (0.78 - k * 0.3), 1.5 + M.riseNow * 0.4 + k * 0.95 + sw, -1.05 - k * 0.95);
    M.bodyPoint(this.a, side * (0.72 - k * 0.34), 1.18 + M.riseNow * 0.4 + k * 1.0 + sw, -1.35 - k * 1.3);
    const f = this.ff || (this.ff = V3.create()); V3.sub(f, this.a, w); V3.normalize(f, f);
    const u = this.uu || (this.uu = V3.create()); M.bodyPoint(this.b, 0, 1.35, 0); M.bodyPoint(u, side * 0.35, 2.05, -0.5); V3.sub(u, u, this.b);
    this.arm(M, side, w, f, u, 0.25 + 0.2 * Math.sin(t * 0.7) + k * 0.15);
  },
  // the whole of him
  draw(M) {
    const R = RenderQueue, q0 = R.count, yaw = M.yaw, lean = M.lean, t = Game.time; let it;
    const A = this.a, B = this.b, X = this.c;
    M.rise(); M.trophyFrom = M.trophyTo = -1;
    // the chassis and the chest on their pole of a spine
    it = R.push('rn_chassis', MAT.burnt); if (it) M4.compose(it.model, M.pos[0], M.pos[1] + 1.35 + M.bodyBob - M.drop, M.pos[2], yaw, lean * 0.32 + (M.spineJerk || 0) * 0.1, (M.spineJerk || 0) * 0.08, 1, 1, 1); this.tint(it, 0.42, 0.39, 0.37);
    M.low(B, 0, 1.55, -0.34); M.bodyPoint(M.chest, 0, 2.25 + M.rise(), -0.48);
    this.tint(R.seg('cyl', MAT.steel, B, M.chest, 0.05), 0.35);
    for (let k = 1; k < 7; k++) { V3.lerp(X, B, M.chest, k / 7); this.tint(R.trs('box', k % 2 ? MAT.steel : MAT.copper, X[0], X[1], X[2], yaw, lean, Math.sin(k * 7) * 0.12, k % 2 ? 0.14 : 0.18, 0.045, 0.1), 0.4); }
    const cp = lean * 0.6 - 0.06, cr = Math.sin(M.headTilt) * 0.08 + (M.spineJerk || 0) * 0.12, cy = yaw + Math.sin(M.breathe * 1.1) * 0.04;
    it = R.push('rn_chest', MAT.steel); if (it) M4.compose(it.model, M.chest[0], M.chest[1], M.chest[2], cy, cp, cr, 1, 1, 1); this.tint(it, 0.45, 0.42, 0.4);
    // the brain beating in the open chest (it goes green as the formula takes)
    const v1 = this.veins[1], beat = Math.pow(0.5 + 0.5 * Math.sin(t * (5.2 + v1 * 6)), 3), bs = 1.25 * (1 + beat * 0.09);
    if (it) { V3.set(_mh.local, 0, -0.13, -0.17); M4.transformPoint(this.brainAt, it.model, _mh.local); }
    it = R.push('rn_brain', MAT.rubberRed); if (it) M4.compose(it.model, this.brainAt[0], this.brainAt[1], this.brainAt[2], cy, cp, cr, bs, bs, bs);
    const g = (0.05 + beat * 0.16) * (1 - this.dark * 0.9); this.glow(it, g * (1 - v1 * 0.8), g * (0.12 + v1 * 0.8), g * 0.05); if (it) this.tint(it, 1.0 - v1 * 0.6, 0.5 + v1 * 0.5, 0.42);
    this.tint(R.seg('cylLow', MAT.rubber, this.brainAt, M.chest, 0.014), 1.6, 0.3, 0.25);
    // three rods in place of wings, on the right of his back only
    for (let i = 0; i < 3; i++) {
      const el = RUIN.rods[i] + Math.sin(t * 1.3 + i) * 0.03 + this.wing * (0.2 + i * 0.1), y0 = 2.12 + i * 0.11 + M.riseNow, L = 1.35;
      M.bodyPoint(A, 0.14, y0, -0.3); M.bodyPoint(B, 0.14 + Math.cos(el) * L, y0 + Math.sin(el) * L, -0.02); M.bodyPoint(X, 0.14 + Math.cos(el - 0.35) * L * 1.85, y0 + Math.sin(el - 0.2) * L * 1.8, 0.28);
      const top = M.pos[1] + (M.room || 99) / M.kd - 0.08; B[1] = Math.min(B[1], top - 0.12 * i); X[1] = Math.min(X[1], top - 0.12 * i);   // (folded down under a low roof)
      this.tint(R.seg('cyl', MAT.steel, A, B, 0.021), 0.16); this.tint(R.seg('cyl', MAT.steel, B, X, 0.014), 0.16);
      this.tint(R.trs('sphereLow', MAT.steel, B[0], B[1], B[2], 0, 0, 0, 0.036, 0.036, 0.036), 0.3); this.tint(R.trs('sphereLow', MAT.steel, A[0], A[1], A[2], 0, 0, 0, 0.05, 0.05, 0.05), 0.3);
    }
    // the three stolen arms: grey, washed out and quite dead
    const from = R.count;
    for (let k = 0; k < 3; k++) {
      const h = RUIN.arms[k], smooth = k === 2, AW = 1.2, sw = Math.sin(t * 1.1 + k * 2) * 0.03, nm = smooth ? 'sp_trophyArmSmooth' : 'sp_trophyArm';
      if (!Sculpt.ready(nm)) continue;
      M.low(A, h[0], h[1], h[2]); M.low(B, h[0] * 1.25 + sw, h[1] - 1.3, h[2] - 0.12 + Math.min(1, M.speed / 6) * 0.7); B[1] = Math.max(M.pos[1] + 0.05, B[1]);
      V3.sub(this.d, B, A); const L = V3.len(this.d); V3.scale(this.d, this.d, 1 / L);
      it = R.push(nm, smooth ? MAT.handRose : k === 1 ? MAT.furMagenta : MAT.furLight); if (it) M4.segment(it.model, A, B, AW);
      this.tint(it, smooth ? 0.5 : k === 1 ? 0.62 : 0.3, smooth ? 0.44 : k === 1 ? 0.5 : 0.36, smooth ? 0.46 : k === 1 ? 0.54 : 0.44);
      const hs = 1.35, hm = smooth ? 'sp_trophyHandSmooth' : 'sp_trophyHand'; V3.addScaled(X, A, this.d, 0.77 * L - 0.76 * hs); V3.addScaled(this.e, X, this.d, hs);
      it = Sculpt.ready(hm) ? R.push(hm, smooth ? MAT.handRose : MAT.furLight) : null; if (it) M4.segment(it.model, X, this.e, hs); this.tint(it, 0.5, 0.47, 0.44);
    }
    M.trophyFrom = from; M.trophyTo = R.count;
    // the neck: a burnt cable bundle with half its strands hanging loose
    M.bodyPoint(B, 0, 2.49 + M.riseNow, -0.5); M.bodyPoint(M.head, 0, 3.33 + M.riseNow + M.flinchAmt * 0.2, -0.74);
    const H = this.head, my = clamp((M.servo(), M.sv[0]), -0.9, 0.9), mp = clamp(M.sv[1], -0.7, 0.7);
    const hy = H.own ? yaw + H.yaw : yaw + my, hp = H.own ? H.pitch : -0.15 + lean * 0.5 + mp, hr = H.own ? H.roll : M.sv[2];
    // (a head thrown back swings on the end of its neck)
    if (H.own && H.pitch > 0.3) { const k = Math.min(1, (H.pitch - 0.3) / 1.0); M.bodyPoint(M.head, 0, 3.33 + M.riseNow - 0.26 * k, -0.74 + 0.55 * k); }
    this.tint(R.seg('cyl', MAT.rubber, B, M.head, 0.055), 0.6);
    for (let i = 0; i < 4; i++) { const a = i * 1.57 + 0.4; V3.set(A, B[0] + Math.cos(a) * 0.07, B[1], B[2] + Math.sin(a) * 0.07); V3.set(X, M.head[0] + Math.cos(a + 1) * 0.08, M.head[1] - 0.2, M.head[2] + Math.sin(a + 1) * 0.08); this.tint(R.seg('cylLow', MAT.rubber, A, X, 0.015), i % 2 ? 2.4 : 0.8, 0.32, 0.28); }
    V3.lerp(this.joints.neck, B, M.head, 0.4); this.wires(this.joints.neck, 4, 0.45, 1);
    this.drawHead(M, hy, hp, hr, 1.26);
    // arms: posed by a scene (M.ruinArms: {l, r} = {w, f, u, curl}), or hanging and reaching
    // (M.cine: the needle claw and the bony hand of the scenes before the ending, see Cages.local)
    const P = M.ruinArms, K = M.cine;
    if (M.kill.on) M.submitKillArms();
    else if (K && (K.r || K.l) && !P) {
      const r = K.r, l = K.l;
      if (r) M.drawKillArm(1, r[0], r[1], r[2], r[3], r[4], r[5], r[6], false); else this.rest(M, 1);
      if (l) M.drawKillArm(-1, l[0], l[1], l[2], l[3], l[4], l[5], 0, true, l[6]); else this.rest(M, -1);
    }
    else for (const side of [-1, 1]) { const p = P && (side < 0 ? P.l : P.r); if (p) this.arm(M, side, M.un(p.w, this.uw), p.f, p.u, p.curl, p.s); else this.rest(M, side); }
    M.submitLegs();
    M.low(this.joints.hip, 0.36, 1.42, 0.05);
    // burnt black all over: what the fire left has no colour but its glow (the stolen arms were tinted above)
    for (let i = q0; i < R.count; i++) { if (i >= from && i < M.trophyTo) continue; const c = R.items[i].tint, mk = R.items[i].mat === MAT.porcelain, l = 0.3 * c[0] + 0.5 * c[1] + 0.2 * c[2], k = mk ? 0.9 : 0.62; for (let j = 0; j < 3; j++) c[j] = (c[j] * 0.35 + l * 0.65) * k; }
    this.toys(M);
    // the injected joints: the formula creeping out of the wound in green threads
    for (let i = 0; i < 3; i++) if (this.veins[i] > 0.01) this.vein(i === 0 ? this.eyeAt : i === 1 ? this.brainAt : this.joints[this.joint || 'neck'], this.veins[i], i);
  },
  // the toys stuck in him, keeping what colour the fire left them; loose arms and legs swing as he goes. On the legs:
  // a bear hugging one, blocks and a doll's shoe jammed in the others. And a wind-up key in his back, still turning
  toys(M) {
    const R = RenderQueue, t = Game.time, m = this.tm || (this.tm = M4.create()), q = this.a, jerk = Math.min(1, M.speed / 5) + Math.abs(M.spineJerk || 0) * 0.6;
    const put = (nm, x, y, z, yw, pt, rl, s, c) => { if (!Sculpt.ready(nm)) return; const it = R.push(nm, MAT.porcelain); if (!it) return; M4.compose(it.model, x, y, z, yw, pt, rl, s, s, s); this.tint(it, c[0], c[1], c[2]); };
    for (const T of RUIN_TOYS) {
      if (T[1]) M.bodyPoint(q, T[2], T[3] + M.riseNow, T[4]); else M.low(q, T[2], T[3], T[4]); const w = T[10] ? Math.sin(t * (2.1 + T[10] * 0.23) + T[10] * 1.7) * (0.07 + 0.3 * jerk) : Math.sin(t * 1.3 + T[2] * 9) * 0.015;
      put(T[0], q[0], q[1], q[2], M.yaw + T[5], M.lean * (T[1] ? 1 : 0.32) + T[6] + w, T[7] + w * 0.5, T[8], T[9]);
    }
    M.bodyPoint(q, 0, 2.18 + M.riseNow, -0.2); put('rt_key', q[0], q[1], q[2], M.yaw, M.lean, t * 1.4 + (M.spineJerk || 0) * 2, 1.5, [0.95, 0.8, 0.55]);
    const L = this.legs; for (let i = 0; i < L.length; i++) { const o = L[i], T = [['rt_bear', 1.05, [0.8, 0.6, 0.5]], ['rt_block', 1.05, [0.84, 0.76, 0.66]], ['rt_robot', 0.85, [0.72, 0.76, 0.74]], ['rt_doll', 1.0, [0.8, 0.75, 0.68]], ['rt_rabbit', 0.95, [0.7, 0.8, 0.95]], ['rt_block', 1.1, [0.7, 0.74, 0.82]]][i]; V3.lerp(q, o.h, o.k, 0.5 + 0.08 * (i % 3)); q[1] += 0.13; put(T[0], q[0], q[1], q[2], M.yaw + (i % 2 ? -0.6 : 0.6) + i * 0.3, -0.15, (i % 2 ? -1 : 1) * 0.35, T[1], T[2]); }
  },
  legs: [],
  vein(p, k, seed) {
    if (seed === 0) return;   // (the face: they run over the mask itself, see faceVeins)
    const R = RenderQueue, t = Game.time;
    for (let i = 0; i < 9; i++) {
      let a = seed * 1.7 + i * 0.7; V3.copy(this.d, p);
      for (let j = 0; j < 5; j++) {
        const w = Math.max(0, Math.min(1, k * 5 - j)); if (w <= 0) break;
        a += Math.sin(i * 3.1 + j * 2.3) * 0.75; const L = (0.055 + 0.02 * Math.sin(i * 5 + j)) * w;
        V3.set(this.e, this.d[0] + Math.cos(a) * L, this.d[1] + Math.sin(a * 1.3) * L - 0.008, this.d[2] + Math.sin(a) * L * 0.6);
        const it = R.seg('cylLow', MAT.rubber, this.d, this.e, 0.0052 - j * 0.0008, false), g = 0.6 + 0.4 * Math.sin(t * 5 - j * 1.3 + i);
        this.tint(it, 0.1, 0.5, 0.18); this.glow(it, 0.02 * g, 0.42 * g, 0.12 * g); V3.copy(this.d, this.e);
      }
    }
  },
  // the first dose: green creeping out of the mask's eye along the cracks of the porcelain (m: the head)
  faceVeins(m, k) {
    const R = RenderQueue, t = Game.time, at = (o, x, y) => { const q = 1 - (x / 0.39) ** 2 - (y / 0.4) ** 2; V3.set(_mh.local, x, y, -0.334 * Math.sqrt(Math.max(0.02, q)) - 0.002); return M4.transformPoint(o, m, _mh.local); };
    for (let i = 0; i < 10; i++) {
      let a = i * 0.628 + 0.2, x = 0.144 + Math.cos(a) * 0.118, y = 0.11 + Math.sin(a) * 0.152; at(this.d, x, y);
      for (let j = 0; j < 6; j++) {
        const w = Math.max(0, Math.min(1, k * 6 - j)); if (w <= 0) break; a += Math.sin(i * 4.7 + j * 2.9) * 0.62; const L = (0.03 + 0.012 * Math.sin(i * 7 + j * 3)) * w; x += Math.cos(a) * L; y += Math.sin(a) * L; if ((x / 0.39) ** 2 + (y / 0.4) ** 2 > 0.86) break;
        at(this.e, x, y); const it = R.seg('cylLow', MAT.rubber, this.d, this.e, 0.0046 - j * 0.0006, false), g = 0.6 + 0.4 * Math.sin(t * 5 - j * 1.1 + i); this.tint(it, 0.1, 0.5, 0.18); this.glow(it, 0.02 * g, 0.5 * g, 0.14 * g); V3.copy(this.d, this.e);
      }
    }
  },
  // half a mask, half a skull, one orange iris
  drawHead(M, yaw, pitch, roll, s) {
    const R = RenderQueue, m = M.m, p = M.head; let it;
    M4.compose(m, p[0], p[1], p[2], yaw, pitch, roll, s, s, s);
    it = R.push('rn_skull', MAT.porcelain); if (it) it.model.set(m); this.tint(it, 0.6, 0.49, 0.33);
    it = R.push('rn_mask', MAT.porcelain); if (it) it.model.set(m); this.tint(it, 0.66, 0.55, 0.42);
    const put = (x, y, z) => { V3.set(_mh.local, x, y, z); return M4.transformPoint(this.d, m, _mh.local); };
    // the mask's eye, on your left as you face him: set where it always was (Monster.submitHead), but what was a dull yellow
    // ring burns orange now, round a black pupil. And here the iris can run about in its socket
    let q = put(0.144, 0.11, -0.19); R.trs('sphere', MAT.rubber, q[0], q[1], q[2], yaw, pitch, roll, 0.1 * s, 0.13 * s, 0.03 * s, false);
    const ex = Math.cos(this.eyeA) * this.eyeK * 0.052, ey = Math.sin(this.eyeA) * this.eyeK * 0.06, on = 1 - this.dark, fl = 0.92 + 0.08 * Math.sin(Game.time * 31);
    q = put(0.137 + ex, 0.1 + ey, -0.236 + this.eyeK * 0.012); V3.copy(this.eyeAt, q);
    it = R.trs('sphere', MAT.screen, q[0], q[1], q[2], yaw, pitch, roll, 0.035 * s, 0.035 * s, 0.014 * s, false); this.tint(it, 1, 0.24, 0.02); this.glow(it, 1.5 * on * fl, 0.2 * on * fl, 0);
    q = put(0.137 + ex * 1.04, 0.1 + ey * 1.04, -0.244 + this.eyeK * 0.012); it = R.trs('sphere', MAT.rubber, q[0], q[1], q[2], yaw, pitch, roll, 0.0155 * s, 0.0155 * s, 0.01 * s, false); this.tint(it, 0.02);
    if (this.veins[0] > 0.01) this.faceVeins(m, this.veins[0]);
    // the rag of the hood still caught behind the crown, and what is left of the hat's tails
    it = R.push('rn_hood', MAT.clothWine); if (it) it.model.set(m); this.tint(it, 0.34, 0.3, 0.27);
    M.hatTails(m, s, yaw);
  }
};
