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
    // what is left of the mask: the half with the live eye, broken off along a ragged line down the nose
    rn_mask: () => {
      const [n, a, b, r] = nodesOf('sp_mask');
      n.push({ t: 'box', c: [-0.27, 0.12, -0.05], h: [0.26, 0.62, 0.6], rot: [0, 0, 0.16], op: 's', k: 0.004, sm: MAT.rubber, n: [0.035, 13] });
      for (const [x, y, q] of [[0.03, 0.3, 0.09], [-0.03, 0.02, 0.08], [0.0, -0.2, 0.07], [0.06, -0.36, 0.08]]) n.push({ t: 'box', c: [x, y, -0.2], h: [q, q * 0.6, 0.3], rot: [0.2, 0.1, 0.5 + x * 9], op: 's', k: 0.003, sm: MAT.rubber, n: [0.02, 30] });
      return SDF.mesh(n, a, b, r);
    },
    // the hood and the crown of the hat, burnt away on the broken side
    rn_hood: () => {
      const [n, a, b, r] = nodesOf('sp_hood');
      n.push({ t: 'box', c: [-0.8, 0.1, 0.1], h: [0.8, 1.2, 1.2], rot: [0.12, 0, 0.13], op: 's', k: 0.004, sm: MAT.rubber, n: [0.06, 9] });
      for (const [x, y, z] of [[0.02, 0.5, -0.1], [0.06, 0.1, 0.4], [0.02, -0.3, 0.3], [0.1, 0.75, 0.1]]) n.push({ t: 'sph', c: [x, y, z], r: 0.13, op: 's', k: 0.004, sm: MAT.rubber, n: [0.04, 14] });
      return SDF.mesh(n, a, b, r);
    },
    // the machine's own skull behind it: riveted cranium, brow and cheek plates, a dead socket, steel teeth
    rn_skull: () => {
      const S = MAT.steel, D = MAT.rubber, C = MAT.copper, n = [
        { t: 'ell', c: [0, 0.09, 0.02], r: [0.29, 0.29, 0.29], m: S, n: [0.004, 40] },
        { t: 'box', c: [0, -0.16, -0.03], h: [0.17, 0.14, 0.18], rr: 0.05, m: S, k: 0.06 },
        { t: 'box', c: [0, -0.33, -0.06], h: [0.14, 0.045, 0.17], rr: 0.03, m: S, k: 0.02 },
        { t: 'cap', a: [-0.26, 0.17, -0.17], b: [-0.03, 0.2, -0.27], r: 0.035, m: S, k: 0.03 },
        { t: 'cap', a: [-0.27, -0.04, -0.13], b: [-0.08, -0.1, -0.25], r: 0.034, m: S, k: 0.03 },
        // the dead socket, and a ring of cut wires round the lamp that used to be in it
        { t: 'ell', c: [-0.14, 0.08, -0.27], r: [0.1, 0.105, 0.16], op: 's', k: 0.012, sm: D },
        { t: 'tor', c: [-0.14, 0.08, -0.21], R: 0.1, r: 0.014, rot: [0, Math.PI / 2, 0], m: C, k: 0.004 },
        { t: 'ell', c: [0.14, 0.09, -0.26], r: [0.1, 0.12, 0.14], op: 's', k: 0.02, sm: D },
        // the split down the temple with its works showing
        { t: 'box', c: [-0.26, 0.12, 0.02], h: [0.07, 0.1, 0.09], rot: [0.3, 0.2, 0.2], op: 's', k: 0.004, sm: D },
        { t: 'cyl', c: [-0.23, 0.13, 0.02], r: 0.07, h: 0.018, rot: [0, 0, Math.PI / 2], m: C, k: 0.003 },
        { t: 'cyl', c: [-0.24, 0.06, 0.07], r: 0.045, h: 0.02, rot: [0, 0, Math.PI / 2], m: C, k: 0.003 },
        { t: 'box', c: [-0.05, -0.12, -0.28], h: [0.035, 0.05, 0.1], rot: [0, 0, 0.25], op: 's', k: 0.01, sm: D },
        { t: 'box', c: [0, -0.255, -0.17], h: [0.18, 0.016, 0.16], op: 's', k: 0.004, sm: D }
      ];
      for (let i = 0; i < 9; i++) { const x = -0.148 + i * 0.037, z = -0.2 + x * x * 2.2; n.push({ t: 'box', c: [x, -0.222, z], h: [0.0145, 0.036, 0.015], rr: 0.004, m: S, k: 0.001 }); n.push({ t: 'box', c: [x, -0.3, z + 0.004], h: [0.0135, 0.032, 0.014], rr: 0.004, m: S, k: 0.001 }); }
      // the jaw's rams, rivets over the crown, a snapped seam
      for (const s of [-1, 1]) n.push({ t: 'cap', a: [s * 0.2, 0.0, 0.02], b: [s * 0.16, -0.32, -0.06], r: 0.022, m: C, k: 0.006 }, { t: 'sph', c: [s * 0.21, 0.0, 0.02], r: 0.04, m: S, k: 0.01 });
      for (let i = 0; i < 7; i++) { const a = -0.9 + i * 0.3; n.push({ t: 'sph', c: [Math.sin(a) * 0.285, 0.09 + Math.cos(a) * 0.285, -0.04], r: 0.016, m: C, k: 0.004 }); }
      n.push({ t: 'cap', a: [-0.02, 0.4, -0.02], b: [-0.12, 0.27, -0.25], r: 0.012, op: 's', sm: D, n: [0.008, 40] });
      return SDF.mesh(n, [-0.36, -0.42, -0.34], [0.36, 0.42, 0.34], 84);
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
  for (const k in parts) { SCULPTS[k] = parts[k]; SCULPT_ORDER.push(k); }
})();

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
  a: V3.create(), b: V3.create(), c: V3.create(), d: V3.create(), e: V3.create(), m: M4.create(), f: V3.create(), r: V3.create(), u: V3.create(),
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
    it = R.push('rn_chassis', MAT.burnt); if (it) M4.compose(it.model, M.pos[0], M.pos[1] + 1.35 + M.bodyBob, M.pos[2], yaw, lean + (M.spineJerk || 0) * 0.1, (M.spineJerk || 0) * 0.08, 1, 1, 1); this.tint(it, 0.42, 0.39, 0.37);
    M.bodyPoint(B, 0, 1.55, -0.34); M.bodyPoint(M.chest, 0, 2.25 + M.rise(), -0.48);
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
      this.tint(R.seg('cyl', MAT.steel, A, B, 0.021), 0.16); this.tint(R.seg('cyl', MAT.steel, B, X, 0.014), 0.16);
      this.tint(R.trs('sphereLow', MAT.steel, B[0], B[1], B[2], 0, 0, 0, 0.036, 0.036, 0.036), 0.3); this.tint(R.trs('sphereLow', MAT.steel, A[0], A[1], A[2], 0, 0, 0, 0.05, 0.05, 0.05), 0.3);
    }
    // the three stolen arms: grey, washed out and quite dead
    const from = R.count;
    for (let k = 0; k < 3; k++) {
      const h = RUIN.arms[k], smooth = k === 2, AW = 1.2, sw = Math.sin(t * 1.1 + k * 2) * 0.03, nm = smooth ? 'sp_trophyArmSmooth' : 'sp_trophyArm';
      if (!Sculpt.ready(nm)) continue;
      M.bodyPoint(A, h[0], h[1], h[2]); M.bodyPoint(B, h[0] * 1.25 + sw, h[1] - 1.3, h[2] - 0.12 + Math.min(1, M.speed / 6) * 0.7); B[1] = Math.max(M.pos[1] + 0.05, B[1]);
      V3.sub(this.d, B, A); const L = V3.len(this.d); V3.scale(this.d, this.d, 1 / L);
      it = R.push(nm, smooth ? MAT.handRose : k === 1 ? MAT.furMagenta : MAT.furLight); if (it) M4.segment(it.model, A, B, AW);
      this.tint(it, smooth ? 0.5 : k === 1 ? 0.62 : 0.3, smooth ? 0.44 : k === 1 ? 0.5 : 0.36, smooth ? 0.46 : k === 1 ? 0.54 : 0.44);
      const hs = 1.35, hm = smooth ? 'sp_trophyHandSmooth' : 'sp_trophyHand'; V3.addScaled(X, A, this.d, 0.77 * L - 0.76 * hs); V3.addScaled(this.e, X, this.d, hs);
      it = Sculpt.ready(hm) ? R.push(hm, smooth ? MAT.handRose : MAT.furLight) : null; if (it) M4.segment(it.model, X, this.e, hs); this.tint(it, 0.5, 0.47, 0.44);
    }
    M.trophyFrom = from; M.trophyTo = R.count;
    // the neck: a burnt cable bundle with half its strands hanging loose
    M.bodyPoint(B, 0, 2.49 + M.riseNow, -0.5); M.bodyPoint(M.head, 0, 3.33 + M.riseNow + M.flinchAmt * 0.2, -0.74);
    const H = this.head, my = clamp(M.lookYaw, -0.9, 0.9), mp = clamp(M.lookPitch, -0.7, 0.7);
    const hy = H.own ? yaw + H.yaw : yaw + my, hp = H.own ? H.pitch : -0.15 + lean * 0.5 + mp, hr = H.own ? H.roll : M.lookRoll;
    // (a head thrown back swings on the end of its neck)
    if (H.own && H.pitch > 0.3) { const k = Math.min(1, (H.pitch - 0.3) / 1.0); M.bodyPoint(M.head, 0, 3.33 + M.riseNow - 0.26 * k, -0.74 + 0.55 * k); }
    this.tint(R.seg('cyl', MAT.rubber, B, M.head, 0.055), 0.6);
    for (let i = 0; i < 4; i++) { const a = i * 1.57 + 0.4; V3.set(A, B[0] + Math.cos(a) * 0.07, B[1], B[2] + Math.sin(a) * 0.07); V3.set(X, M.head[0] + Math.cos(a + 1) * 0.08, M.head[1] - 0.2, M.head[2] + Math.sin(a + 1) * 0.08); this.tint(R.seg('cylLow', MAT.rubber, A, X, 0.015), i % 2 ? 2.4 : 0.8, 0.32, 0.28); }
    V3.lerp(this.joints.neck, B, M.head, 0.4); this.wires(this.joints.neck, 4, 0.45, 1);
    this.drawHead(M, hy, hp, hr, 1.26);
    // arms: posed by a scene (M.ruinArms: {l, r} = {w, f, u, curl}), or hanging and reaching
    const P = M.ruinArms;
    if (M.kill.on) M.submitKillArms();
    else for (const side of [-1, 1]) { const p = P && (side < 0 ? P.l : P.r); if (p) this.arm(M, side, p.w, p.f, p.u, p.curl, p.s); else this.rest(M, side); }
    M.submitLegs();
    M.bodyPoint(this.joints.hip, 0.36, 1.42, 0.05);
    // burnt black all over: what the fire left has no colour but its glow (the stolen arms were tinted above)
    for (let i = q0; i < R.count; i++) { if (i >= from && i < M.trophyTo) continue; const c = R.items[i].tint, mk = R.items[i].mat === MAT.porcelain, l = 0.3 * c[0] + 0.5 * c[1] + 0.2 * c[2], k = mk ? 0.9 : 0.62; for (let j = 0; j < 3; j++) c[j] = (c[j] * 0.35 + l * 0.65) * k; }
    // the injected joints: the formula creeping out of the wound in green threads
    for (let i = 0; i < 3; i++) if (this.veins[i] > 0.01) this.vein(i === 0 ? this.eyeAt : i === 1 ? this.brainAt : this.joints[this.joint || 'neck'], this.veins[i], i);
  },
  vein(p, k, seed) {
    const R = RenderQueue, t = Game.time;
    for (let i = 0; i < 9; i++) {
      const a = seed * 1.7 + i * 0.7; V3.copy(this.d, p);
      for (let j = 0; j < 3; j++) {
        const w = Math.max(0, Math.min(1, k * 3 - j)); if (w <= 0) break;
        const b = a + Math.sin(i * 3.1 + j * 2.3) * 0.7, L = 0.12 * w;
        V3.set(this.e, this.d[0] + Math.cos(b) * L, this.d[1] + Math.sin(b * 1.3) * L, this.d[2] + Math.sin(b) * L);
        const it = R.seg('cylLow', MAT.screen, this.d, this.e, 0.007 - j * 0.0015, false); const g = 0.7 + 0.5 * Math.sin(t * 9 - j * 2 + i);
        this.tint(it, 0.2, 0.9, 0.35); this.glow(it, 0.1 * g, 1.3 * g, 0.35 * g); V3.copy(this.d, this.e);
      }
    }
  },
  // half a mask, half a skull, one orange iris
  drawHead(M, yaw, pitch, roll, s) {
    const R = RenderQueue, m = M.m, p = M.head; let it;
    M4.compose(m, p[0], p[1], p[2], yaw, pitch, roll, s, s, s);
    it = R.push('rn_skull', MAT.steel); if (it) it.model.set(m); this.tint(it, 1.5, 1.42, 1.36);
    it = R.push('rn_mask', MAT.porcelain); if (it) it.model.set(m); this.tint(it, 1.0, 0.95, 0.86);
    const put = (x, y, z) => { V3.set(_mh.local, x, y, z); return M4.transformPoint(this.d, m, _mh.local); };
    let q = put(0.14, 0.1, -0.23); this.tint(R.trs('sphere', MAT.rubber, q[0], q[1], q[2], yaw, pitch, roll, 0.1 * s, 0.125 * s, 0.04 * s, false), 0.3);
    // the iris rides on the front of a ball in the socket
    const ex = Math.cos(this.eyeA) * this.eyeK * 0.052, ey = Math.sin(this.eyeA) * this.eyeK * 0.06, on = 1 - this.dark, fl = 0.92 + 0.08 * Math.sin(Game.time * 31);
    q = put(0.14 + ex, 0.095 + ey, -0.268); V3.copy(this.eyeAt, q);
    it = R.trs('sphere', MAT.screen, q[0], q[1], q[2], yaw, pitch, roll, 0.036 * s, 0.036 * s, 0.02 * s, false); this.tint(it, 1, 0.24, 0.02); this.glow(it, 1.8 * on * fl, 0.24 * on * fl, 0);
    q = put(0.14 + ex * 1.08, 0.095 + ey * 1.08, -0.284); it = R.trs('sphere', MAT.rubber, q[0], q[1], q[2], yaw, pitch, roll, 0.0155 * s, 0.0155 * s, 0.012 * s, false); this.tint(it, 0.02);
    // the rag of the hood still caught behind the crown, and what is left of the hat's tails
    it = R.push('rn_hood', MAT.clothWine); if (it) it.model.set(m); this.tint(it, 0.34, 0.3, 0.27);
    M.hatTails(m, s, yaw);
  }
};
