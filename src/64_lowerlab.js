// =====================================================================================
// THE LOWER LAB'S TWO SCENES (level 3): the man behind the glass, and the capsule.
//   THE MAN: somebody is talking in Observation. From the dark booth you can only watch, through toughened,
//     smudged glass: Alden Prewitt, Director of Subject Welfare, cross-legged on a bare concrete floor under one
//     harsh lamp, slumped forward, his wrists tied and a laundry sack over his head. Oliver is in the ceiling over
//     him: only his claws ever come down out of the vent. Every time Oliver speaks the lamp gutters, rust sifts out
//     of the vents and the pipes groan.
//       The questions (his name, what he has done), the business (what he thinks he is worth), the breaking point
//       (the lamp sinks to red and the claws open over him), and the end: they have him by the chest, put him on
//       his back and drag him off into the dark; the lamp bursts, and all you get after that is what you can hear.
//     He leaves the sack, a shoe and his card on the floor: break the window with PRESSURE, climb in and take the
//     card, and unbolt the cell door to get out.
//   THE CAPSULE: the card wakes the console and the bars slide open. Ring the bell inside, get out, get to the red
//     lever. He comes through the ceiling hatch, folds himself in after the bell, finds nothing there - and sees
//     you. Throw the lever while he is inside (the lamp over it turns green) or he comes out for you.
//   THE OVERCHARGE: the leaves slam on him, and Harlan takes the needle up: four thousand, ten, forty. Everyone he
//     ever took comes loose in his mouth, one voice after another. Then Harlan cuts the line and it does not stop:
//     it is coming out of HIM. Every loose piece of steel in the room flies to the bars, the crown bursts, the
//     lights go - and when the red ones come up the capsule is empty and he is in the room with you, in a corner,
//     counting beds. Oliver tells you to run; the rest of him doesn't agree. He goes back up through the hatch,
//     burnt and sparking, and keeps that damage for the rest of the chapter (LowerLab.hurt()).
//   THE FIT: he comes down again through the corridor's ceiling, between you and the lift. While he sparks he
//     can't see; when he stops sparking he can, and what he sees is whatever moves. Get by him (unstable()).
// The freight lift out waits on it. Checkpoints keep it in Game.checkpoint.flags.lab (1: Prewitt has been taken,
// 2: you have his card, 3: the capsule is armed, 4: he is loose, 5: you are past him).
// =====================================================================================
const LAB = {
  S: 3,
  K: [11.4, -133.8, 2.1], gap: 0.66,               // the capsule: centre and radius, half its doorway's angle (it faces south)
  hatch: [11.4, -138.2, 0.95],                      // the ceiling hatch: middle and half-width
  bell: [12.35, 1.42, -132.55],                     // the supper bell on its post, inside at the back
  slot: [8.45, 1.2, -129.04],                       // the card slot on the console's face
  lever: [11.1, 1.22, -128.44],                     // the red lever on its panel (it faces south)
  spot: [-15.5, -146.0],                            // where Prewitt sits on the floor, his back to the west wall, facing east
  lampAt: [-15.24, -146.0],                         // the lamp on its cord, straight over him
  drop: [-13.5, -146.0],                            // where what is left of him lands, under the hole
  door: [-8.5, -151.6, 1.2],                        // the cell door: its hinge (x, z) and width
  air: [6.0, -136.4, -135.1],                       // the airlock's inner opening
  vents: [[-12.75, -146.0], [-10.6, -143.4], [-10.6, -148.8]],   // the cell's ceiling vents: rust sifts out of them
  hole: [-12.75, -146.0, 0.78]                      // the vent in the cell's ceiling, in front of him: middle and half-width
};

// ---------------------------------------------------------------- ALDEN PREWITT, sculpted in parts
// Source: [ASSUMED] his colours: skin and white hair are tinted plastic (#f4f1ea), the suit is vest slate (#3d4247)
// over a dark canvas waistcoat (#211d1a), cream shirt (#d6ccb8), a dark red tie (#7a1a1c)
(function () {
  const X = Math.PI / 2, SK = MAT.plastic, SU = MAT.vest, WC = MAT.canvas, SH = MAT.plastic, TI = MAT.lining;
  const parts = {
    // his head without the jaw: long and thin-skinned, a high creased forehead, hollow cheeks, a big old nose
    ex_head() {
      const n = [
        { t: 'ell', c: [0, 0.036, 0.014], r: [0.077, 0.084, 0.097], m: SK },
        { t: 'ell', c: [0, -0.022, -0.022], r: [0.063, 0.066, 0.071], m: SK, k: 0.035 },
        { t: 'cap', a: [0, -0.05, 0.03], b: [0, -0.17, 0.035], r: 0.049, r2: 0.056, m: SK, k: 0.034 },
        { t: 'cap', a: [-0.018, -0.07, -0.02], b: [-0.02, -0.16, 0.0], r: 0.011, m: SK, k: 0.02 },
        { t: 'cap', a: [0.018, -0.07, -0.02], b: [0.02, -0.16, 0.0], r: 0.011, m: SK, k: 0.02 },
        { t: 'ell', c: [0, -0.052, -0.066], r: [0.036, 0.016, 0.028], m: SK, k: 0.014 }
      ];
      for (const s of [-1, 1]) n.push(
        { t: 'ell', c: [s * 0.045, -0.02, -0.066], r: [0.02, 0.013, 0.018], m: SK, k: 0.016 },
        { t: 'cap', a: [s * 0.008, 0.026, -0.09], b: [s * 0.05, 0.024, -0.072], r: 0.0095, m: SK, k: 0.014 },
        { t: 'sph', c: [s * 0.0315, 0.004, -0.1], r: 0.0185, op: 's', k: 0.011, sm: SK },
        { t: 'ell', c: [s * 0.043, -0.046, -0.078], r: [0.014, 0.018, 0.018], op: 's', k: 0.02, sm: SK },
        // the lids: a heavy upper one, a bag under each eye
        { t: 'cap', a: [s * 0.018, 0.013, -0.0895], b: [s * 0.046, 0.0105, -0.081], r: 0.0058, m: SK, k: 0.004 },
        { t: 'cap', a: [s * 0.019, -0.0085, -0.088], b: [s * 0.045, -0.0085, -0.0795], r: 0.0045, m: SK, k: 0.004 },
        { t: 'cap', a: [s * 0.02, -0.018, -0.087], b: [s * 0.044, -0.0155, -0.0785], r: 0.0045, m: SK, k: 0.005 },
        { t: 'cap', a: [s * 0.017, -0.033, -0.099], b: [s * 0.035, -0.06, -0.082], r: 0.003, op: 's', k: 0.006, sm: SK },
        { t: 'ell', c: [s * 0.079, -0.002, 0.014], r: [0.008, 0.029, 0.018], m: SK, k: 0.008 },
        { t: 'ell', c: [s * 0.0865, 0.0, 0.01], r: [0.006, 0.018, 0.01], op: 's', k: 0.004, sm: SK });
      n.push(
        { t: 'cap', a: [0, 0.012, -0.092], b: [0, -0.028, -0.117], r: 0.0085, r2: 0.0135, m: SK, k: 0.012 },
        { t: 'sph', c: [-0.0125, -0.032, -0.103], r: 0.0085, m: SK, k: 0.006 }, { t: 'sph', c: [0.0125, -0.032, -0.103], r: 0.0085, m: SK, k: 0.006 },
        { t: 'cap', a: [-0.036, 0.056, -0.0775], b: [0.036, 0.057, -0.0775], r: 0.0022, op: 's', k: 0.005, sm: SK },
        { t: 'cap', a: [-0.032, 0.07, -0.0725], b: [0.03, 0.069, -0.0735], r: 0.002, op: 's', k: 0.005, sm: SK },
        { t: 'cap', a: [-0.004, 0.024, -0.1], b: [-0.005, 0.038, -0.0945], r: 0.0018, op: 's', k: 0.004, sm: SK },
        { t: 'cap', a: [0.005, 0.024, -0.1], b: [0.005, 0.036, -0.0945], r: 0.0018, op: 's', k: 0.004, sm: SK });
      return SDF.mesh(n, [-0.1, -0.19, -0.14], [0.1, 0.13, 0.12], 118);
    },
    // the cord round the sack's neck: two turns of it, a knot under his ear and the loose ends
    ex_cord() {
      const n = [], N = 26, at = (i, y) => { const a = i / N * Math.PI * 2; return [Math.sin(a) * 0.0815, y + 0.0025 * Math.sin(a * 2 + 1), -Math.cos(a) * 0.0885 + 0.0235]; }, C = MAT.clothCream;
      for (const y of [-0.103, -0.112]) for (let i = 0; i < N; i++) n.push({ t: 'cap', a: at(i, y), b: at(i + 1, y), r: 0.0046, m: C, k: 0.0008, n: [0.0011, 210] });
      n.push({ t: 'ell', c: [0.05, -0.108, -0.05], r: [0.013, 0.0115, 0.011], m: C, k: 0.003, n: [0.0012, 200] },
        { t: 'cap', a: [0.05, -0.11, -0.056], b: [0.044, -0.142, -0.077], r: 0.0042, m: C, k: 0.003, n: [0.001, 210] }, { t: 'cap', a: [0.044, -0.142, -0.077], b: [0.046, -0.196, -0.094], r: 0.0042, r2: 0.0062, m: C, k: 0.002, n: [0.0016, 190] },
        { t: 'cap', a: [0.055, -0.11, -0.053], b: [0.067, -0.14, -0.069], r: 0.0042, m: C, k: 0.003, n: [0.001, 210] }, { t: 'cap', a: [0.067, -0.14, -0.069], b: [0.072, -0.175, -0.083], r: 0.0042, r2: 0.0066, m: C, k: 0.002, n: [0.0016, 190] });
      return SDF.mesh(n, [-0.1, -0.21, -0.11], [0.1, -0.085, 0.125], 150);
    },
    // wire glasses: two thin round rims and the bridge (the arms and the crack in the left lens are drawn on)
    ex_specs: () => SDF.mesh([
      { t: 'tor', c: [-0.033, -0.002, 0], R: 0.0245, r: 0.0019, rot: [0.12, X, 0], m: MAT.copper },
      { t: 'tor', c: [0.033, 0.002, 0], R: 0.0245, r: 0.0019, rot: [-0.12, X, 0], m: MAT.copper },
      { t: 'cap', a: [-0.0095, 0.004, -0.001], b: [0, 0.0085, -0.004], r: 0.0017, m: MAT.copper, k: 0.001 },
      { t: 'cap', a: [0, 0.0085, -0.004], b: [0.0095, 0.006, -0.001], r: 0.0017, m: MAT.copper, k: 0.001 }
    ], [-0.063, -0.031, -0.008], [0.063, 0.031, 0.008], 104),
    // the body from the hips to the collar: a clean office shirt pulled out of shape, the collar sprung, the tie
    // dragged round and loosened, a belt and the top of his dress trousers (origin at the middle of the hips)
    ex_torso() {
      const n = [
        { t: 'ell', c: [0, 0.17, 0.008], r: [0.158, 0.2, 0.128], m: SH, n: [0.0022, 13] },
        { t: 'ell', c: [0, 0.335, 0.016], r: [0.174, 0.165, 0.121], m: SH, k: 0.05, n: [0.002, 15] },
        { t: 'cap', a: [-0.148, 0.442, 0.022], b: [0.148, 0.442, 0.022], r: 0.056, m: SH, k: 0.04, n: [0.002, 17] },
        { t: 'cap', a: [0, 0.48, 0.02], b: [0, 0.545, 0.024], r: 0.06, r2: 0.056, m: SH, k: 0.02 },
        { t: 'cyl', c: [0, 0.575, 0.022], r: 0.046, h: 0.05, op: 's', k: 0.004, sm: SH },
        // the shirt bagging out over the belt, and its creases
        { t: 'tor', c: [0, 0.075, 0.006], R: 0.137, r: 0.03, m: SH, k: 0.03, n: [0.004, 19] },
        { t: 'cap', a: [-0.13, 0.36, -0.07], b: [-0.03, 0.24, -0.125], r: 0.0045, op: 's', k: 0.012, sm: SH },
        { t: 'cap', a: [0.135, 0.34, -0.07], b: [0.035, 0.2, -0.13], r: 0.0045, op: 's', k: 0.012, sm: SH },
        { t: 'cap', a: [-0.14, 0.2, -0.05], b: [-0.04, 0.12, -0.13], r: 0.005, op: 's', k: 0.014, sm: SH },
        { t: 'cap', a: [0.14, 0.17, -0.05], b: [0.05, 0.1, -0.13], r: 0.005, op: 's', k: 0.014, sm: SH },
        { t: 'cap', a: [-0.12, 0.38, 0.12], b: [0.1, 0.2, 0.135], r: 0.005, op: 's', k: 0.014, sm: SH },
        // the button placket
        { t: 'box', c: [0, 0.23, -0.122], h: [0.014, 0.16, 0.006], rr: 0.003, m: SH, k: 0.004 },
        // trousers and belt
        { t: 'ell', c: [0, -0.01, 0.006], r: [0.168, 0.105, 0.14], m: SU, k: 0.004, n: [0.0022, 14] },
        { t: 'tor', c: [0, 0.052, 0.006], R: 0.142, r: 0.0135, m: MAT.rubber, k: 0.003 },
        { t: 'box', c: [0, 0.052, -0.152], h: [0.02, 0.015, 0.005], rr: 0.003, m: MAT.copper, k: 0.001 },
        // collar wings, one up and one down
        { t: 'box', c: [-0.036, 0.528, -0.04], h: [0.024, 0.017, 0.004], rr: 0.003, rot: [0.55, 0.35, 0.35], m: SH, k: 0.003 },
        { t: 'box', c: [0.04, 0.545, -0.032], h: [0.022, 0.016, 0.004], rr: 0.003, rot: [-0.7, -0.2, -0.5], m: SH, k: 0.003 },
        // the tie: its knot pulled down to one side, the blade hanging crooked
        { t: 'box', c: [0.012, 0.468, -0.1], h: [0.016, 0.015, 0.01], rr: 0.006, rot: [0, 0.1, 0.25], m: TI, k: 0.003 },
        { t: 'cap', a: [0.012, 0.455, -0.106], b: [0.034, 0.27, -0.137], r: 0.012, r2: 0.022, m: TI, k: 0.004 },
        { t: 'cap', a: [0.034, 0.27, -0.137], b: [0.042, 0.15, -0.134], r: 0.022, r2: 0.017, m: TI, k: 0.004 },
        { t: 'cap', a: [0.012, 0.48, -0.09], b: [-0.03, 0.525, -0.05], r: 0.0065, m: TI, k: 0.003 },
        { t: 'cap', a: [0.012, 0.48, -0.09], b: [0.044, 0.525, -0.045], r: 0.0065, m: TI, k: 0.003 },
        // the breast pocket his card hangs from
        { t: 'box', c: [-0.092, 0.31, -0.105], h: [0.034, 0.036, 0.005], rr: 0.003, rot: [0.42, 0, 0], m: SH, k: 0.003 }
      ];
      for (let i = 0; i < 4; i++) n.push({ t: 'sph', c: [-0.004, 0.36 - i * 0.075, -0.129], r: 0.0052, m: SH, k: 0.0006 });
      return SDF.mesh(n, [-0.24, -0.13, -0.17], [0.24, 0.6, 0.17], 128);
    },
    // the limbs run up +y from their first joint
    ex_uparm: () => SDF.mesh([
      { t: 'cap', a: [0, 0, 0], b: [0, 0.275, 0], r: 0.056, r2: 0.045, m: SH, n: [0.0028, 21] },
      { t: 'tor', c: [0, 0.225, 0], R: 0.046, r: 0.008, rot: [0, 0.35, 0.2], m: SH, k: 0.012 },
      { t: 'tor', c: [0, 0.15, 0], R: 0.049, r: 0.007, rot: [0, -0.3, 0.3], m: SH, k: 0.014 }
    ], [-0.075, -0.07, -0.075], [0.075, 0.33, 0.075], 66),
    // (the cuff buttoned, a steel watch pushed up his arm)
    ex_forearm: () => SDF.mesh([
      { t: 'cap', a: [0, 0, 0], b: [0, 0.205, 0], r: 0.047, r2: 0.037, m: SH, n: [0.0024, 23] },
      { t: 'cyl', c: [0, 0.225, 0], r: 0.036, h: 0.028, rr: 0.004, m: SH, k: 0.004 },
      { t: 'tor', c: [0, 0.055, 0], R: 0.045, r: 0.0075, rot: [0, 0.3, -0.3], m: SH, k: 0.012 },
      { t: 'tor', c: [0, 0.13, 0], R: 0.041, r: 0.006, rot: [0, -0.3, 0.2], m: SH, k: 0.012 },
      { t: 'sph', c: [0.036, 0.225, 0], r: 0.0055, m: MAT.copper, k: 0.001 }
    ], [-0.062, -0.06, -0.062], [0.062, 0.27, 0.062], 62),
    ex_hand_r: () => exHand(1), ex_hand_l: () => exHand(-1),
    ex_thigh: () => SDF.mesh([
      { t: 'cap', a: [0, 0, 0], b: [0, 0.42, 0], r: 0.084, r2: 0.061, m: SU, n: [0.0028, 18] },
      { t: 'cap', a: [0, 0.03, -0.085], b: [0, 0.4, -0.064], r: 0.004, m: SU, k: 0.008 },
      { t: 'tor', c: [0, 0.37, 0], R: 0.063, r: 0.007, rot: [0, 0.35, 0], m: SU, k: 0.014 }
    ], [-0.1, -0.095, -0.1], [0.1, 0.495, 0.1], 72),
    ex_shin: () => SDF.mesh([
      { t: 'cap', a: [0, 0, 0], b: [0, 0.335, 0], r: 0.062, r2: 0.05, m: SU, n: [0.0028, 18] },
      { t: 'cyl', c: [0, 0.36, 0], r: 0.056, h: 0.025, rr: 0.006, m: SU, k: 0.012, n: [0.002, 22] },
      { t: 'cap', a: [0, 0.02, -0.062], b: [0, 0.36, -0.054], r: 0.004, m: SU, k: 0.008 },
      { t: 'cyl', c: [0, 0.4, 0], r: 0.036, h: 0.03, rr: 0.004, m: WC, k: 0.002 }
    ], [-0.08, -0.075, -0.08], [0.08, 0.44, 0.08], 66),
    // a leather loafer, the ankle at its origin, the toe forward (-z): a stitched apron, a strap across it
    ex_shoe: () => SDF.mesh([
      { t: 'ell', c: [0, -0.034, 0.012], r: [0.04, 0.036, 0.058], m: MAT.rubber },
      { t: 'ell', c: [0, -0.047, -0.085], r: [0.044, 0.029, 0.105], m: MAT.rubber, k: 0.028 },
      { t: 'cyl', c: [0, 0.0, 0.006], r: 0.034, h: 0.03, op: 's', k: 0.006, sm: MAT.rubber },
      { t: 'box', c: [0, -0.074, -0.062], h: [0.04, 0.007, 0.118], rr: 0.006, m: MAT.wood, k: 0.002 },
      { t: 'box', c: [0, -0.07, 0.035], h: [0.035, 0.012, 0.03], rr: 0.004, m: MAT.wood, k: 0.002 },
      { t: 'tor', c: [0, -0.024, -0.105], R: 0.032, r: 0.0034, rot: [0.0, 0.28, 0], m: MAT.rubber, k: 0.003 },
      { t: 'cap', a: [-0.037, -0.03, -0.05], b: [0.037, -0.03, -0.05], r: 0.009, m: MAT.rubber, k: 0.003 },
      { t: 'box', c: [0, -0.018, -0.052], h: [0.012, 0.005, 0.009], rr: 0.002, m: MAT.copper, k: 0.001 }
    ], [-0.055, -0.09, -0.2], [0.055, 0.025, 0.08], 74)
  };
  // a thin old hand, palm toward +z, the thumb on side s: knuckles, tendons, slightly curled fingers
  function exHand(s) {
    const n = [
      { t: 'cap', a: [0, -0.02, 0], b: [0, 0.02, 0], r: 0.024, r2: 0.026, m: SK },
      { t: 'box', c: [0, 0.052, 0], h: [0.036, 0.036, 0.011], rr: 0.01, m: SK, k: 0.018 }
    ];
    const L = [0.056, 0.07, 0.076, 0.069];
    for (let i = 0; i < 4; i++) {
      const x = s * (-0.029 + i * 0.0195), l = L[i], y = 0.086 + (i === 0 ? -0.006 : 0), sp = x * 1.16;
      n.push({ t: 'cap', a: [x, y, 0], b: [sp, y + l * 0.52, 0.004], r: 0.0088, r2: 0.0078, m: SK, k: 0.007 },
        { t: 'cap', a: [sp, y + l * 0.52, 0.004], b: [sp * 1.02, y + l, 0.017], r: 0.0078, r2: 0.0062, m: SK, k: 0.004 },
        { t: 'sph', c: [x, y, -0.006], r: 0.0092, m: SK, k: 0.005 },
        { t: 'cap', a: [x * 0.4, 0.02, -0.011], b: [x, y, -0.01], r: 0.003, m: SK, k: 0.006 });
    }
    n.push({ t: 'cap', a: [s * 0.03, 0.022, 0.006], b: [s * 0.055, 0.058, 0.013], r: 0.0125, r2: 0.0095, m: SK, k: 0.012 },
      { t: 'cap', a: [s * 0.055, 0.058, 0.013], b: [s * 0.061, 0.09, 0.014], r: 0.009, r2: 0.0068, m: SK, k: 0.005 });
    return SDF.mesh(n, [-0.078, -0.05, -0.03], [0.078, 0.18, 0.036], 92);
  }
  for (const k in parts) { SCULPTS[k] = parts[k]; SCULPT_ORDER.push(k); }
})();

// ---------------------------------------------------------------- sounds
// ears after a blast: a thin high tone and your own heart, and nothing else
SFX.earRing = function (t) {
  const out = Audio.dest(null, 'sfx'); Audio.tone(t + 0.05, 'sine', 5900, 5750, 6.2, 0.06, out, 0.05); Audio.tone(t + 0.05, 'sine', 7420, 7300, 4.4, 0.025, out, 0.05);
  for (let i = 0; i < 7; i++) for (const d of [0, 0.24]) Audio.tone(t + 0.8 + i * 0.86 + d, 'sine', d ? 46 : 58, 34, 0.24, 0.5 - i * 0.03, out, 0.02);
};
// a hand bell: a clear cracked brass note, swung twice
SFX.supperBell = function (t, pos) {
  const out = Audio.dest(pos, 'sfx', 7, 0.45);
  for (let k = 0; k < 6; k++) Audio.ring(t + k * 0.21 + (k % 2) * 0.03, [1490 + (k % 2) * 14, 3010, 4470, 5730], 1.1 - (k % 2) * 0.2, 0.2 - k * 0.012, out);
};
// old pipework taking a strain somewhere over the ceiling: a long bending groan, a knock at the end of it
SFX.pipeGroan = function (t, pos) {
  const out = Audio.dest(pos, 'sfx', 7, 0.5), f = 52 + Math.random() * 14, d = 1.5 + Math.random() * 0.7;
  Audio.tone(t, 'sawtooth', f, f * 0.78, d, 0.16, out, 0.35); Audio.tone(t + 0.08, 'triangle', f * 3.02, f * 2.2, d * 0.9, 0.12, out, 0.4); Audio.tone(t + 0.2, 'sine', f * 5.1, f * 4.4, d * 0.7, 0.06, out, 0.3);
  Audio.noise(t, d, 0.12, 380, 'bandpass', out, 9); Audio.tone(t + d * 0.9, 'sine', 128, 60, 0.18, 0.4, out); Audio.ring(t + d * 0.9, [310, 742], 0.4, 0.07, out);
};
// the weight under his voice: more felt than heard
SFX.protoSub = function (t, pos) {
  const out = Audio.dest(pos, 'sfx', 9, 0.4);
  Audio.tone(t, 'sine', 41, 31, 2.3, 0.6, out, 0.3); Audio.tone(t, 'sawtooth', 34, 27, 2.1, 0.09, out, 0.4); Audio.noise(t + 0.1, 1.9, 0.14, 150, 'lowpass', out);
  for (let i = 0; i < 9; i++) Audio.noise(t + 0.15 + i * 0.2 + Math.random() * 0.08, 0.07, 0.1, 240 + Math.random() * 160, 'bandpass', out, 7);
};
// finger nails on concrete
SFX.nails = function (t, pos) {
  const out = Audio.dest(pos, 'sfx', 4, 0.6);
  for (let i = 0; i < 26; i++) Audio.noise(t + i * 0.024 + Math.random() * 0.012, 0.03, 0.26 * (1 - i / 34), 2100 + Math.random() * 1700, 'bandpass', out, 5);
  Audio.noise(t, 0.6, 0.24, 420, 'lowpass', out);
};
// cloth going, in one long pull
SFX.clothRip = function (t, pos) {
  const out = Audio.dest(pos, 'sfx', 6, 0.45);
  for (let i = 0; i < 34; i++) Audio.noise(t + i * 0.013 + Math.random() * 0.005, 0.022, 0.35 + 0.4 * (i / 34), 900 + i * 44 + Math.random() * 500, 'bandpass', out, 2.4);
};
// sheet steel folded up by something strong
SFX.metalCrush = function (t, pos) {
  const out = Audio.dest(pos, 'sfx', 8, 0.4);
  for (const d of [0, 0.11, 0.2, 0.36]) { Audio.ring(t + d, [96 + Math.random() * 40, 217, 463, 990], 0.5, 0.26, out); Audio.noise(t + d, 0.16, 0.6, 520, 'lowpass', out); }
  Audio.tone(t, 'sawtooth', 88, 39, 0.8, 0.22, out, 0.02);
};
// steel needles dragged down a pane
SFX.glassScrape = function (t, pos) {
  const out = Audio.dest(pos, 'sfx', 6, 0.5);
  for (const [f, d] of [[2950, 0], [3420, 0.05], [2480, 0.11]]) Audio.tone(t + d, 'sawtooth', f, f * 0.72, 1.05, 0.035, out, 0.05);
  for (let i = 0; i < 18; i++) Audio.noise(t + i * 0.06 + Math.random() * 0.03, 0.05, 0.2, 3600 + Math.random() * 2600, 'bandpass', out, 6);
};
// the capsule's current: a transformer's hum winding up, tearing at its edges (dur seconds)
SFX.capsuleHum = function (t, pos) {
  const out = Audio.dest(pos, 'sfx', 9, 0.35);
  for (const [f, v] of [[60, 0.4], [120, 0.3], [181, 0.16], [363, 0.07]]) Audio.tone(t, 'sawtooth', f, f * 1.7, 5.6, v, out, 1.2);
  for (let i = 0; i < 26; i++) Audio.noise(t + 0.3 + i * 0.2 + Math.random() * 0.1, 0.05 + Math.random() * 0.08, 0.25 + i * 0.012, 2600 + Math.random() * 3000, 'bandpass', out, 1.2);
};

// ---------------------------------------------------------------- THE SACK on Prewitt's head
// A coarse laundry sack from his own department, pulled down over his head and tied at the neck. Its square corners
// stick out at the top, it hangs on his nose and sucks in at his mouth, and Oliver has drawn a smile on it in wax
// crayon. One mesh (rings of points from the crown down to the hem), one painted cloth texture.
// Source: [ASSUMED] Oliver's crayons: black #17110f for the eyes, brick red #b5241a for the smile and its stitches.
const Sack = {
  asset: null, m: M4.create(), t: M4.create(),
  // height, half width, half depth, how far back its middle sits, the pleats' depth
  RINGS: [[0.134, 0.0, 0.0, 0.006, 0], [0.134, 0.045, 0.03, 0.005, 0.01], [0.121, 0.085, 0.074, 0.004, 0.012], [0.09, 0.1, 0.1, 0.002, 0.01], [0.04, 0.105, 0.118, 0.001, 0.008], [-0.015, 0.1, 0.119, 0.001, 0.012],
    [-0.065, 0.087, 0.101, 0.008, 0.035], [-0.1, 0.08, 0.088, 0.021, 0.085], [-0.112, 0.08, 0.087, 0.024, 0.09], [-0.128, 0.093, 0.099, 0.023, 0.1], [-0.155, 0.112, 0.112, 0.021, 0.1], [-0.186, 0.121, 0.117, 0.018, 0.12]],
  // a point on the cloth: u runs round it (0.5 is the front), k down the rings
  point(o, u, k) {
    const G = this.RINGS, i = Math.min(G.length - 2, Math.floor(k)), f = k - i, a = G[Math.max(0, i - 1)], b = G[i], c = G[i + 1], d = G[Math.min(G.length - 1, i + 2)];
    const q = (j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f * f * f);
    const th = (u - 0.5) * Math.PI * 2, sn = Math.sin(th), cs = Math.cos(th), g = (x, w) => Math.exp(-(x * x) / (w * w));
    let y = q(0); const pl = q(4), on = clamp(k / 2, 0, 1);
    // the pleats the cord pulls in, long soft creases over the rest of it
    let e = 1 + pl * (0.55 * Math.sin(11 * th + 1.3 * Math.sin(2 * th)) + 0.45 * Math.sin(17 * th + 2 * Math.sin(3 * th + 1)));
    let r = on * (0.0032 * Math.sin(5 * th + y * 46 + 0.7) + 0.0022 * Math.sin(8 * th - y * 74 + 2) + 0.0016 * Math.sin(13 * th + y * 95));
    // his face under it: a nose, two hollows, the mouth it is drawn into
    r += 0.008 * g(th, 0.15) * g(y + 0.018, 0.026) - 0.006 * (g(th - 0.36, 0.17) + g(th + 0.36, 0.17)) * g(y - 0.006, 0.02) - 0.011 * g(th, 0.3) * g(y + 0.058, 0.016);
    // the two sewn corners: the left one stands, the right one has flopped
    const L = g(th - Math.PI / 2, 0.2) * g(k - 2.1, 0.62), R = g(th + Math.PI / 2, 0.22) * g(k - 2.2, 0.66);
    r += 0.052 * L + 0.056 * R; y += 0.016 * L - 0.026 * R + (k > 9 ? (k - 9) * 0.007 * Math.sin(6 * th + 0.6) : 0);
    return V3.set(o, -sn * (q(1) * e + r), y, -cs * (q(2) * e + r) + q(3));
  },
  mesh() {
    const U = 132, K = 66, kM = this.RINGS.length - 1, v = [], idx = [], p = V3.create(), a = V3.create(), b = V3.create(), n = V3.create(), len = [0];
    // (the texture runs down it by length, so the weave stays even)
    let l = 0; V3.set(a, 0, 0, 0); this.point(a, 0.5, 0);
    for (let j = 1; j <= K; j++) { this.point(b, 0.62, j / K * kM); if (j === 1) this.point(a, 0.62, 0); l += V3.dist(a, b); len.push(l); V3.copy(a, b); }
    for (let j = 0; j <= K; j++) for (let i = 0; i <= U; i++) {
      const u = i / U, k = j / K * kM, h = 0.004;
      this.point(p, u, k); this.point(a, u + h, Math.max(k, 0.05)); this.point(b, u - h, Math.max(k, 0.05)); V3.sub(a, a, b);
      const x = V3.create(); this.point(x, u, Math.min(kM, k + 0.05)); this.point(b, u, Math.max(0, k - 0.05)); V3.sub(b, x, b);
      V3.cross(n, b, a); V3.normalize(n, n); if (j < 2) V3.set(n, 0, 1, 0);
      v.push(p[0], p[1], p[2], n[0], n[1], n[2], u, len[j] / l);
      if (i < U && j < K) { const q = j * (U + 1) + i; idx.push(q, q + U + 1, q + 1, q + 1, q + U + 1, q + U + 2); }
    }
    this.len = l; this.lens = len; this.K = K; this.kM = kM;
    return { vertices: new Float32Array(v), indices: new Uint16Array(idx) };
  },
  // where height y on the front falls on the texture (0 at the crown, 1 at the hem)
  row(y) { const p = V3.create(); for (let j = 6; j <= this.K; j++) { this.point(p, 0.62, j / this.K * this.kM); if (p[1] <= y) return this.lens[j] / this.len; } return 1; },
  paint() {
    const W = 1024, H = 640, cv = document.createElement('canvas'), wax = document.createElement('canvas'); cv.width = wax.width = W; cv.height = wax.height = H;
    const c = cv.getContext('2d'), w = wax.getContext('2d'), px = (m) => m / 0.69 * W, Y = (y) => this.row(y) * H, X = W / 2;
    // Oliver's drawing, in wax: two lopsided eyes, scribbled round and round, and a great wide smile with stitches
    w.lineCap = 'round'; w.lineJoin = 'round';
    const scrib = (x, y, r, n, col) => { w.strokeStyle = col; w.lineWidth = px(0.0042); w.beginPath(); for (let i = 0; i <= n * 26; i++) { const a = i / 26 * Math.PI * 2, q = r * (0.72 + 0.28 * Math.sin(i * 0.37 + r)) * (1 - 0.35 * (i / (n * 26))); const X1 = x + Math.cos(a) * q, Y1 = y + Math.sin(a) * q * 1.08; if (i) w.lineTo(X1, Y1); else w.moveTo(X1, Y1); } w.stroke(); };
    scrib(X - px(0.037), Y(0.014), px(0.019), 4, '#17110f'); scrib(X + px(0.04), Y(0.02), px(0.0145), 3, '#17110f');
    w.strokeStyle = '#b5241a'; w.lineWidth = px(0.0072);
    for (const [dy, x0, x1] of [[0, -0.076, 0.08], [0.004, -0.07, 0.076]]) { w.beginPath(); for (let i = 0; i <= 24; i++) { const f = i / 24, x = lerp(x0, x1, f), y = Y(-0.022 - 0.034 * Math.sin(f * Math.PI) - dy + 0.0016 * Math.sin(i * 1.9)); if (i) w.lineTo(X + px(x), y); else w.moveTo(X + px(x), y); } w.stroke(); }
    w.lineWidth = px(0.0046);
    for (let i = 1; i < 9; i++) { const f = i / 9, x = lerp(-0.076, 0.08, f), y = -0.022 - 0.034 * Math.sin(f * Math.PI); w.beginPath(); w.moveTo(X + px(x + 0.002 * Math.sin(i * 5)), Y(y + 0.008)); w.lineTo(X + px(x - 0.002 * Math.sin(i * 3)), Y(y - 0.0095)); w.stroke(); }
    // the laundry's own stencil across the forehead, worn nearly away
    const T = document.createElement('canvas'); T.width = W; T.height = H; const s = T.getContext('2d');
    s.translate(X + px(0.004), Y(0.083)); s.rotate(-0.045); s.fillStyle = '#000'; s.textAlign = 'center'; s.textBaseline = 'middle';
    s.font = '900 ' + px(0.0165) + 'px "Arial Narrow", Arial, sans-serif'; s.fillText('SUBJECT WELFARE', 0, 0, px(0.13)); s.font = '900 ' + px(0.0085) + 'px "Arial Narrow", Arial, sans-serif'; s.fillText('MERRIWEATHER WORKS LAUNDRY  14', 0, px(0.0155), px(0.125));
    const wd = w.getImageData(0, 0, W, H).data, sd = s.getImageData(0, 0, W, H).data, im = c.createImageData(W, H), D = im.data;
    const hs = (a, b) => { const q = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return q - Math.floor(q); }, nz = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return lerp(lerp(hs(i, j), hs(i + 1, j), u), lerp(hs(i, j + 1), hs(i + 1, j + 1), u), v); };
    const P = 5, warp = [], weft = []; for (let i = 0; i < W / P; i++) warp.push(0.82 + hs(i, 1) * 0.3); for (let j = 0; j < H / P; j++) weft.push(0.82 + hs(j, 2) * 0.3);
    const my = Y(-0.056), nk = Y(-0.108);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const o = (y * W + x) * 4, wx = x + (nz(x * 0.02, y * 0.05) - 0.5) * 3, wy = y + (nz(x * 0.05 + 9, y * 0.02) - 0.5) * 3, i = Math.floor(wx / P), j = Math.floor(wy / P), fx = wx / P - i, fy = wy / P - j;
      // over and under: whichever thread is on top here, round across its width, slubbed along its length
      const over = (i + j) & 1, ac = over ? fx : fy, al = over ? fy : fx, th = over ? warp[Math.max(0, i) % warp.length] : weft[Math.max(0, j) % weft.length], rd = Math.sin(ac * Math.PI) * (0.72 + 0.28 * Math.sin(al * Math.PI));
      let k = (0.34 + 0.72 * rd) * th * (0.88 + 0.24 * nz(over ? x * 0.4 : x * 0.05, over ? y * 0.05 : y * 0.4));
      // dirt: blotches, a grey band where the cord bites, darker to the hem; the wet patch his breath has made
      const bl = nz(x * 0.012, y * 0.014) * 0.6 + nz(x * 0.05, y * 0.045) * 0.4, dirt = clamp((bl - 0.42) * 1.9, 0, 0.55) + 0.3 * Math.exp(-(((y - nk) / 22) ** 2)) + Math.max(0, y / H - 0.8) * 0.9;
      const wd2 = Math.hypot((x - X) / px(0.036), (y - my) / px(0.03)) + (nz(x * 0.06, y * 0.06) - 0.5) * 0.55, wet = clamp((1.12 - wd2) * 5, 0, 1), rim = Math.exp(-(((wd2 - 1.16) / 0.07) ** 2)) * 0.22;
      k *= (1 - dirt * 0.62) * (1 - 0.3 * wet - rim);
      let r = 176 * k, g = (143 - 10 * dirt) * k, b = (97 - 12 * dirt) * k;
      // the stencil's ink and the wax sit on the tops of the threads
      const ink = sd[o + 3] / 255 * clamp(rd * 1.5 - 0.15, 0, 1) * (0.35 + 0.5 * nz(x * 0.03 + 4, y * 0.05)); r *= 1 - ink; g *= 1 - ink; b *= 1 - ink * 0.95;
      const wa = wd[o + 3] / 255 * clamp(rd * 2.2 - 0.1, 0, 1) * (0.82 + 0.18 * nz(x * 0.2, y * 0.2)); r = lerp(r, wd[o] * (0.7 + 0.4 * rd), wa); g = lerp(g, wd[o + 1] * (0.7 + 0.4 * rd), wa); b = lerp(b, wd[o + 2] * (0.7 + 0.4 * rd), wa);
      D[o] = r; D[o + 1] = g; D[o + 2] = b; D[o + 3] = 255;
    }
    c.putImageData(im, 0, 0);
    // the seam over the crown, sewn through with thick thread
    c.strokeStyle = 'rgba(30,22,14,0.7)'; c.lineWidth = 3; for (const u of [0.25, 0.75]) for (let y = 4; y < Y(-0.09); y += 11) { c.beginPath(); c.moveTo(u * W - 5, y); c.lineTo(u * W + 5, y + 4); c.stroke(); }
    return cv;
  },
  ready() {
    if (this.asset) return true;
    const gl = Renderer.gl; if (!gl || typeof Gear === 'undefined' || !Gear.canvasQuad) return false;
    const g = this.mesh(), A = Gear.canvasQuad(this.paint(), 'prewitt-sack', 0, false), m = A.materials[0];
    A.prims = [{ vertices: g.vertices, indices: g.indices, node: M4.create(), material: m, gpu: null, tris: g.indices.length / 3 }];
    const tx = m.tex; Assets.upload(A); m.tex = tx; m.rough = 0.96;
    gl.bindTexture(gl.TEXTURE_2D, tx); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    this.asset = A; return true;
  },
  // on = the head's matrix; or lying where it was dropped
  draw(M, x, y, z, ya, pi, ro, sx, sy, sz, cord) {
    if (!this.ready()) return;
    M4.compose(this.t, x, y, z, ya, pi, ro, sx, sy, sz); if (M) M4.multiply(this.m, M, this.t); else this.m.set(this.t);
    AssetQueue.push(this.asset, this.m, true);
    if (!cord) return;
    const q = RenderQueue.push('ex_cord', MAT.clothCream); if (q) { q.model.set(this.m); q.tint[0] = 0.62; q.tint[1] = 0.5; q.tint[2] = 0.34; }
  }
};

const LowerLab = {
  // (volt: how hard the current is on him 0..1, kv: the dial's needle, flyT: the loose steel's clock, fit: how badly
  // he is sparking, rs: the corridor - 0 not yet, 1 waiting for you, 2 falling, 3 in your way, 4 at you, 5 awake
  // and after you, 6 down, 7 over)
  volt: 0, kv: 0, kvTo: 0, flyT: -1, fit: 0, rs: 0, rt: 0, rm: 0, fz: -152.6, fw: 0, cutT: 0, k7: 0, j8: 0, cueC: null,
  st: 0, tt: 0, ph: '', q: null, qi: 0, q0: false, qt: 0, said: {}, prompt: '', target: null, built: false,
  lamp: null, cap: null, red: null, lever: null, cols: [], doorCol: null, airCol: null,
  leaf: 0, leafTo: 0, leafSp: 1, crown: 0, air: 0, airTo: 0, cellDoor: 0, cellDoorTo: 0, card: 0, inside: false, bellT: 9, knockT: 0,
  grate: 0, gv: 0, ct: 0, beat: 0, bt: 0, b0: false, hurtT: 0,
  // the man: tk (-1 not running, 1 it is happening), the lamp's level, its flicker and whether it has burst, the
  // vent's grate, Oliver's arms [hand x, y, z, target x, y, z, join or grab], where the sack is (sackS: 0 on his
  // head, 2 gone with him, 3 falling, 4 on the floor)
  tk: -1, lampB: 1.6, flk: 0, burst: 0, kn: 0, lens: 0, omenT: 0, dustT: 0, line: null, vent: 0, ventTo: 0, aR: null, aL: null, sackS: 0, sackT: 0, shoeT: -1, cardT: -1, win: null, smudge: null, outside: false, hot: 0, leapt: 0, fall: 0, work: null,
  // (slump: how far he hangs forward, tip: how far he has been put on his back, shake: shaking his head)
  man: { mode: 'floor', x: 0, z: 0, yaw: 0, t: 0, tied: true, jaw: 0, hy: 0, hp: 0, slump: 1, tip: 0, cough: 0, shake: 0, fear: 0, card: true, shoe: true },
  a: V3.create(), b: V3.create(), c: V3.create(), d: V3.create(), e: V3.create(), f: V3.create(), g: V3.create(), h: V3.create(), look: V3.create(),
  P: V3.create(), X: V3.create(), Y: V3.create(), Z: V3.create(),

  // ---------------------------------------------------------------- built with the level (Layouts.L3 calls this)
  build(L, S) {
    const [KX, KZ, KR] = LAB.K;
    this.cap = L.light(S, KX, 3.1, KZ, [1.0, 0.55, 0.28], 1.8, 7, 1, 'none', 0.35);
    this.red = L.light(S, 8.6, 3.9, -136.6, LIGHTING.emergencyColor, 0, 10, 3, 'cage', 0.32);
    // your flashlight, knocked out of your hand and lying on the floor: it lights him from below
    this.torch = L.light(S, 10.9, 0.3, -135.9, [1.0, 0.93, 0.8], 0, 8, 0, 'none', 0.25);
    this.work = L.light(S, 9.0, 2.6, -130.2, [0.95, 0.86, 0.66], 1.1, 5, 0, 'none', 0.25);
    // the doorway's collider (three posts across it), the airlock's shutter, the cell door
    this.cols = [];
    for (const k of [-0.66, 0, 0.66]) this.cols.push(Physics.addBox(KX + k * 1.25 - 0.45, 0, KZ - KR - 0.02, KX + k * 1.25 + 0.45, 3.95, KZ - KR + 0.4, LAYER.WORLD_STATIC, SURFACE.METAL, -1, false, S));
    const A = LAB.air; this.airCol = Physics.addBox(A[0] - 0.12, 0, A[1], A[0] + 0.12, 2.4, A[2], LAYER.WORLD_STATIC, SURFACE.METAL, -1, false, S);
    this.airCol.enabled = false;
    const D = LAB.door; this.doorCol = Physics.addBox(D[0] - 0.08, 0, D[1], D[0] + 0.08, 2.2, D[1] + D[2], LAYER.WORLD_STATIC, SURFACE.METAL, -1, false, S);
    // the post the bell hangs on
    const B = LAB.bell; L.pipeY(S, B[0] + 0.16, B[2] + 0.1, 0.06, 1.72, 0.022, MAT.steel);
    const l = LAB.lever; this.lever = L.lever(S, l[0], l[1], l[2], 0, -1, 'LAB_LEVER');
    this.lever.stuck = () => !(this.st === 9 && this.landed());
    this.lever.capHint = () => GrabPack.showHint(this.st < 8 ? 'DEAD - the console has no card in it' : this.st === 8 ? 'NOT YET - the capsule is empty. Ring the bell inside it first.' : this.st === 9 ? 'NOT YET - let him go IN' : 'IT WON\'T MOVE');
    // the window: it won't give until he is gone (see guard)
    this.win = Level.breakables.find(b => b.kind === 'glass' && b.sector === S && Math.abs(b.c[0] + 8.5) < 0.1) || null;
    if (this.win) { this.win.guard = (b, ch, at) => this.guard(b, ch, at); this.win.dirty = true; }
    if (Renderer.gl) { Sack.ready(); this.smudges(); }
    this.built = true;
  },
  landed() { return this.st === 9 && this.ph !== 'wait' && this.ph !== 'drop'; },

  // ---------------------------------------------------------------- state
  reset() {
    this.st = 0; this.tt = 0; this.ph = ''; this.q = null; this.said = {}; this.prompt = ''; this.target = null;
    this.leaf = this.leafTo = 0; this.leafSp = 1; this.crown = 0; this.air = this.airTo = 0; this.cellDoor = this.cellDoorTo = 0;
    this.card = 0; this.inside = false; this.bellT = 9; this.knockT = 0; this.grate = 0; this.gv = 0; this.ct = 0; this.beat = 0; this.bt = 0; this.b0 = false; this.hurtT = 0; this.outside = false; this.hot = 0; this.leapt = 0;
    const m = this.man; m.mode = 'floor'; m.x = LAB.spot[0]; m.z = LAB.spot[1]; m.yaw = -Math.PI / 2; m.t = 0; m.tied = true; m.fear = 0; m.card = true; m.shoe = true; m.hy = m.hp = 0; m.slump = 1; m.tip = m.cough = m.shake = 0;
    this.tk = -1; this.flk = 0; this.line = null; this.vent = this.ventTo = 0; this.aR = this.aL = null; this.sackS = 0; this.sackT = 0; this.shoeT = this.cardT = -1; this.burst = 0; this.kn = 0; Voices.glass = false; this.volt = this.kv = this.kvTo = this.fit = this.rs = this.rt = this.fw = 0; this.flyT = -1; this.cueC = null;
    this.lampB = 2.4; if (this.lamp) { this.lamp.base = 2.4; this.lamp.flicker = 1; this.lampCol(1, 0.93, 0.8); }
    if (this.cap) { this.cap.base = 0.9; this.cap.color[0] = 1.0; this.cap.color[1] = 0.55; this.cap.color[2] = 0.28; this.red.base = 0; this.torch.base = 0; this.work.base = 1.1; }
  },
  restore() {
    this.reset();
    if (Game.stage !== LAB.S) return;
    const v = (Game.checkpoint.flags && Game.checkpoint.flags.lab) | 0;
    if (v >= 1) { this.st = 6; this.gone(); }
    if (v >= 2) { this.st = 7; this.cellDoor = this.cellDoorTo = 1; }
    if (v >= 3) {
      // beaten to it: back at the console with the capsule open and nobody in it
      this.st = 8; this.card = 1; this.leaf = this.leafTo = 1; Monster.reset();
      if (v === 3) Player.reset(V3.set(this.a, 7.7, 0, -132.4), -Math.PI / 2);
    }
    if (v >= 4) { this.finish(true); if (v >= 5) this.rs = 7; return; }
    // (the level puts its own objective up and mends its glass after this: say it again on the next frame)
    if (v >= 1) this.again = 2;
  },
  flag() { return this.st >= 11 ? (this.rs === 7 ? 5 : 4) : this.st >= 8 ? 3 : this.st >= 7 ? 2 : this.st >= 6 ? 1 : 0; },
  // the freight lift out waits on the capsule
  blocks() { return Game.stage === LAB.S && this.built && this.st < 11; },
  lampCol(r, g, b) { const c = this.lamp && this.lamp.color; if (c) { c[0] = r; c[1] = g; c[2] = b; } },
  // is this sound on the far side of the observation glass from you?
  behind(p) { const b = Player.body.pos; return Game.stage === LAB.S && this.built && p[0] < -8.62 && p[2] > -151.9 && p[2] < -140.1 && b[0] > -8.5 && !(this.win && this.win.broken); },
  // the overcharge happened: he is burnt and sparking from here on
  hurt() { return Game.stage > LAB.S || (Game.stage === LAB.S && (this.st >= 11 || (this.st === 10 && this.beat >= this.LOOSE))); },
  holding() { return this.st === 10 || this.tk === 1; },
  // one of the scenes is talking or running (Harlan keeps his asides to himself)
  busy() { return Game.stage === LAB.S && (!!this.q || (this.st >= 1 && this.st < 6) || this.st === 9 || this.st === 10 || (this.rs > 1 && this.rs < 7)); },
  say(id, who, line) { if (this.said[id]) return false; this.said[id] = true; Dialogue.say(who, line); return true; },
  objective() {
    const s = this.st;
    UI.setObjective(s === 0 ? 'THE LOWER LAB. Somebody is talking in OBSERVATION, on the west side of the corridor.'
      : s < 6 ? ''
      : s === 6 ? 'OBSERVATION. His CARD is on the floor of the cell. Break the window with the PRESSURE hand and climb through.'
      : s === 7 ? 'THE TEST CAPSULE. It\'s across the corridor, through the airlock. Prewitt\'s card wakes its CONSOLE.'
      : s === 8 ? 'THE TEST CAPSULE. Ring the supper BELL inside the capsule. Then get out, and get to the red LEVER.'
      : s === 9 ? (this.inside ? 'HE IS IN THE CAPSULE. PULL THE LEVER!' : 'Get to the red LEVER. Wait until he is INSIDE the capsule, then pull it.')
      : this.rs > 1 && this.rs < 7 ? 'HE\'S IN THE CORRIDOR. When he SPARKS he can\'t see: get past him. When he stops, STAND STILL.'
      : OBJECTIVES[LAB.S]);
  },
  run(steps) { this.q = steps; this.qi = 0; this.q0 = false; this.qt = 0; },
  tickQ(dt) {
    const s = this.q && this.q[this.qi];
    if (!s) { this.q = null; return; }
    if (!this.q0) { this.q0 = true; this.qt = 0; if (s.fn) s.fn.call(this); if (this.q && s.say) for (const [w, l] of s.say) Dialogue.say(w, l); }
    if (!this.q) return;
    this.qt += dt;
    if (!(s.say && Dialogue.busy()) && !(s.wait && this.qt < s.wait) && !(s.until && !s.until.call(this) && this.qt < (s.max || 30))) { this.qi++; this.q0 = false; }
  },

  // ---------------------------------------------------------------- SCENE ONE: the man behind the glass
  // voices through a wall: something low, and somebody answering it
  knock(dt) {
    const p = Player.body.pos;
    this.knockT -= dt;
    if (Math.hypot(p[0] + 2.5, p[2] + 142.7) > 9 || this.knockT > 0 || Dialogue.busy()) return;
    this.knockT = 7;
    sfx('ceilingScrape', V3.set(this.a, -10, 4.2, -146)); this.flk = 0.5;
    if (this.say('knock', 'THIMBLE', '(whispering) You hear that? There\'s somebody talking in there. Two somebodies.')) this.objective();
  },
  // into the booth: from here to the end of it you can only watch
  booth() {
    this.st = 1; this.tk = 1; this.beat = 0; this.bt = 0; this.b0 = false; this.q = null; Dialogue.clear(); UI.setObjective('');
    const M = Monster, H = LAB.hole;
    // Oliver, over the vent: his arms first (drawArms), then all of him
    this.proto(H[0], 2.66, H[1], Math.PI / 2); M.hideBody = true; M.airborne = true; M.bodyBob = 0; M.lean = 0;
    this.aR = this.aL = null; this.maskK = this.maskTo = 0; Voices.glass = true; if (this.lamp) this.lamp.scatter = 0.22;
  },
  // the window: toughened, and it won't give while he is in there
  guard(b, charge, at) {
    if (Game.stage !== LAB.S || this.st >= 6) return true;
    sfx('glassCrack', at || b.c); GrabPack.showHint('TOUGHENED GLASS - it holds.');
    return false;
  },
  // his arms: ease a hand toward (x, y, z), its fingers toward (tx, ty, tz); g = pressed together (r) or closed (l)
  limb(k, x, y, z, tx, ty, tz, g, f) {
    const q = this[k] || (this[k] = [LAB.hole[0], 5.0, LAB.hole[1] + (k === 'aR' ? 0.25 : -0.25), LAB.hole[0], 4.4, LAB.hole[1], 0]), v = [x, y, z, tx, ty, tz, g];
    for (let i = 0; i < 7; i++) q[i] += (v[i] - q[i]) * f;
    return q;
  },
  // the scruff of his coat, where it is held
  scruff(o) { const m = this.man; return V3.set(o, m.x + 0.1, 0.13 + (m.y || 0) + 0.56, m.z); },
  // where Prewitt's head was drawn last
  headAt(o) { const h = this.hm; return h && this.man.mode !== 'gone' ? V3.set(o, h[12], h[13], h[14]) : V3.set(o, LAB.spot[0], 0.8, LAB.spot[1]); },
  // the watcher's eye: back from the glass, leaning in as it gets worse (fov is the lens, k how fast it leans)
  watch(dt, x, y, z, lx, ly, lz, fov, k) {
    const f = Math.min(1, dt * k), t = Game.time;
    V3.set(this.c, x + Math.sin(t * 0.7) * 0.012, y + Math.sin(t * 1.1) * 0.01, z + Math.sin(t * 0.53) * 0.016); V3.set(this.d, lx, ly, lz);
    if (!this.lens) this.lens = 62;
    this.lens += (fov - this.lens) * f; const [yw, pi] = Cine.aim(this.c, this.d);
    for (let i = 0; i < 3; i++) Cine.eye[i] += (this.c[i] - Cine.eye[i]) * f;
    Cine.yaw += wrapAngle(yw - Cine.yaw) * f; Cine.pitch += (pi - Cine.pitch) * f; Cine.fov = this.lens;
  },
  // everything the claws do between lines: hanging over him, working their fingers; low is how far down they are
  hover(dt, low, open, near) {
    const e = this.headAt(this.e), t = Game.time, f = Math.min(1, dt * 2.4), y = lerp(3.6, e[1] + 1.0, low), g = Math.sin(t * 0.9) * 0.1, w = 0.5 + open * 0.2;
    this.limb('aR', lerp(LAB.hole[0], e[0], near) + g * 0.6, y + Math.sin(t * 1.3) * 0.07, e[2] + w, e[0] + g, e[1] - 0.1, e[2] + w * (0.15 + open * 0.4), 0.85 - 0.8 * open, f);
    this.limb('aL', lerp(LAB.hole[0], e[0], near) - 0.08, y + 0.14 + Math.sin(t * 1.1 + 2) * 0.07, e[2] - w, e[0] - g, e[1] - 0.1, e[2] - w * (0.15 + open * 0.4), 0.85 - 0.8 * open, f);
  },
  // he is in the room: behind Prewitt, bent down under the ceiling. lean and hunch: how low his face comes to him
  inRoom(dt, lean, hunch, x, z) {
    const M = Monster, t = Game.time; M.active = M.visible = true; M.bossHold = true; M.hideBody = false; M.sizeTo = 1.16; M.tuck = 0.5; M.airborne = false; M.groundAt = () => 0; M.pos[1] = 0;
    const sx = damp(M.pos[0], x === undefined ? -12.7 : x, 2.2, dt), sz = damp(M.pos[2], z === undefined ? -146 : z, 2.2, dt); M.speed = damp(M.speed, Math.hypot(sx - M.pos[0], sz - M.pos[2]) / Math.max(dt, 1e-3), 6, dt); M.pos[0] = sx; M.pos[2] = sz;
    M.yaw += wrapAngle(Cages.yawTo([M.pos[0], M.pos[2]], { x: LAB.spot[0], z: LAB.spot[1] }) - M.yaw) * Math.min(1, dt * 3); M.bow(lean + 0.02 * Math.sin(t * 0.9), hunch, dt, 2.4); M.lookAt = this.headAt(this.lk || (this.lk = V3.create())); M.jaw = damp(M.jaw, Dialogue.current && Dialogue.current.speaker === 'SPOOLWRIGHT' ? 0.55 + 0.3 * Math.sin(t * 15) : 0.06, 14, dt);
  },
  // one of his hands goes to (x, y, z) in the room, its fingers toward (tx, ty, tz); g: pressed together (r), closed (l)
  handTo(k, x, y, z, tx, ty, tz, g, f) {
    const M = Monster, C = M.cine || (M.cine = {}), a = Cages.local(V3.create(), [x, y, z]), b = Cages.local(V3.create(), [tx, ty, tz]), q = C[k] || (C[k] = [k === 'r' ? 0.9 : -0.9, 1.6, -0.9, k === 'r' ? 0.7 : -0.7, 1.0, -1.3, 0]), v = [a[0], a[1], a[2], b[0], b[1], b[2], g];
    for (let i = 0; i < 7; i++) q[i] += (v[i] - q[i]) * Math.min(1, f);
  },
  // the two of them beside his head, working their fingers (near: how close)
  loom(dt, near, open) {
    const e = this.headAt(this.e), t = Game.time, f = dt * 3, w = lerp(1.15, 0.42, near), y = e[1] + lerp(0.55, 0.3, near);
    this.handTo('r', e[0] + 0.45, y + 0.06 * Math.sin(t * 1.3), e[2] - w, e[0] + 0.02, e[1], e[2] - w * 0.2, 0.8 - 0.75 * open, f); this.handTo('l', e[0] + 0.5, y + 0.1 + 0.06 * Math.sin(t * 1.1 + 2), e[2] + w, e[0] + 0.02, e[1], e[2] + w * 0.2, 0.8 - 0.75 * open, f);
  },
  // the cameras in the room with them: eye, what it looks at (m: his mask, p: the sack), lens. Each line of it gets its own
  ANG: {
    wide: [[-10.0, 1.5, -141.9], [-13.9, 1.45, -146.1], 60], low: [[-15.2, 0.5, -142.0], [-13.5, 1.75, -146.1], 62], two: [[-15.3, 1.3, -141.9], [-14.2, 1.42, -146], 50], far: [[-15.25, 1.3, -150.0], [-14.2, 1.4, -146], 50],
    up: [[-15.62, 1.16, -145.62], 'm', 66], close: [[-14.55, 1.02, -144.75], 'p', 42], over: [[-13.25, 1.95, -144.7], 'p', 46], mask: [[-15.66, 1.42, -146.05], 'm', 58], knee: [[-14.35, 0.5, -147.2], 'p', 46]
  },
  lightUp() { const red = this.beat === 4 || this.beat === 5; Cine.setLight(red ? 1.0 : 0.8, 1.0, red ? [1, 0.55, 0.42] : [1, 0.94, 0.84], red ? [1, 0.3, 0.14] : [0.72, 0.84, 1]); },
  angle(dt, k) {
    const A = this.ANG[k], L = this.look2 || (this.look2 = V3.create()), cut = this.angK !== k; if (A[1] === 'm') V3.copy(L, Monster.head); else if (A[1] === 'p') { this.headAt(L); L[1] -= 0.08; } else V3.set(L, A[1][0], A[1][1], A[1][2]);
    if (cut) { this.angK = k; this.angT = 0; V3.copy(this.lk2 || (this.lk2 = V3.create()), L); } this.angT += dt; const q = 1 - 0.1 * smoothstep(0, 9, this.angT), E = A[0]; V3.lerp(this.lk2, this.lk2, L, Math.min(1, dt * 4));
    const f = this.lk2, x = f[0] + (E[0] - f[0]) * q, y = f[1] + (E[1] - f[1]) * q, z = f[2] + (E[2] - f[2]) * q;
    if (cut) { this.shot([x, y, z], [f[0], f[1], f[2]], A[2]); this.lens = A[2]; this.lightUp(); } else this.watch(dt, x, y, z, f[0], f[1], f[2], A[2], 4);
  },
  TAKE: [
    // 0. inside the cell: a man on a bare floor with his back to the wall, one lamp over him. Something is in the ceiling
    { d: 3.4, talk: 24, start() {
        const m = this.man; this.lens = 0; this.angK = ''; Monster.hideBody = true; this.hoist = 0;
        m.fear = 0.4; this.lampB = 3.0; this.lamp.pulse = 0.6; sfx('relay', this.lamp.pos);
        for (const [w, l] of [['THIMBLE', '(whispering) Whoa. Bud. That\'s a guy. An actual, alive guy.'], ['HARLAN', '(from Starby, hushed) Alden Prewitt. Director of Subject Welfare. Stay down, Mr. Loveitz, and not a sound. He is not alone in there.']]) Dialogue.say(w, l, DLG_FORCE);
      },
      tick(t, at, dt) { const H = LAB.hole; if (at(0.9)) { this.ventTo = 1; V3.set(this.a, H[0], 4.4, H[1]); sfx('ceilingScrape', this.a); Particles.burst(this.a, 14, 'debris'); } if (at(2.4) || at(4.2)) { V3.set(this.a, H[0], 4.4, H[1]); sfx('protoBody', this.a); Particles.burst(this.a, 10, 'dust'); this.flk = 0.5; } this.man.slump = damp(this.man.slump, t > 4.2 ? -0.05 : 0.5, 3, dt); this.angle(dt, t < 4.6 ? 'wide' : 'close'); if (t > 1.4) this.hover(dt, 0.12, 0, 0.1); } },
    // 1. HE COMES DOWN: the arms take hold of the rim, the lamp goes, and when it comes back he is standing in front of him
    { d: 5.6, start() { Dialogue.clear(); this.kn = 0; const P = V3.set(this.a, LAB.hole[0], 4.4, LAB.hole[1]); sfx('metalCrush', P); Particles.burst(P, 26, 'debris'); Cine.shake = 0.6; },
      tick(t, at, dt) {
        const m = this.man, H = LAB.hole, M = Monster, P = V3.set(this.a, H[0], 0.3, H[1]);
        if (t < 0.75) { const f = Math.min(1, dt * 12); this.limb('aR', H[0] + 0.15, 4.1, H[1] + 1.0, H[0] + 0.1, 4.5, H[1] + 1.25, 0.4, f); this.limb('aL', H[0] + 0.15, 4.1, H[1] - 1.0, H[0] + 0.1, 4.5, H[1] - 1.25, 0.4, f); }
        if (at(0.75)) { this.lampB = 0; this.aR = this.aL = null; sfx('relay', this.lamp.pos); sfx('crash', P); }
        if (at(1.05)) { sfx('protoStep', P); sfx('bells', P); Cine.shake = 1.5; Player.addTrauma(0.3); Particles.burst(P, 26, 'dust'); Particles.burst(P, 14, 'debris'); this.proto(-12.4, 0, H[1], Math.PI / 2); M.hideBody = false; M.hunch = 1.0; M.lean = -0.3; this.inRoom(0.016, -0.3, 1.0); M.snapLegs(); this.holeT = 1; }
        if (at(1.75)) { this.lampB = 3.0; this.flk = 0.9; sfx('relay', this.lamp.pos); } if (at(2.0)) sfx('protoGrind', P); if (at(2.3)) sfx('servo', P); if (at(3.5)) sfx('servoWhine', P);
        // he folds down, and down, until the mask is level with the sack
        if (t > 1.05) this.inRoom(dt, lerp(-0.25, -0.62, smoothstep(2.2, 4.6, t)), lerp(0.7, 1.15, smoothstep(2.2, 4.6, t)), -12.6);
        m.fear = damp(m.fear, t > 1 ? 0.9 : 0.4, 3, dt); m.slump = damp(m.slump, -0.08, 4, dt); this.angle(dt, t < 3.4 ? 'low' : 'two');
      } },
    // 2. THE QUESTIONS, face to face: who are you, and what did you do
    { d: 2.0, talk: 55, start() {
        this.kn = 0;
        for (const [w, l] of [['SPOOLWRIGHT', '(low, bending down to him) Say who you are.'], ['PREWITT_SACK', '(gasping for breath) Prewitt. Alden... Prewitt.'],
          ['SPOOLWRIGHT', 'And what have you done, Alden Prewitt?'], ['PREWITT_SACK', '(a short, bitter chuckle) Done? You\'ll have to narrow it down. I keep a very full filing cabinet.']]) Dialogue.say(w, l, DLG_FORCE);
      },
      tick(t, at, dt) {
        const x = Dialogue.current ? Dialogue.current.text : '', ask = /what have you done/.test(x); if (ask && !this.kn) { this.kn = 1; sfx('servoWhine', Monster.head); sfx('steamBurst', Monster.pos); }
        this.man.slump = damp(this.man.slump, /narrow/.test(x) ? 0.1 : 0.0, 2.5, dt); this.inRoom(dt, this.kn ? -0.7 : -0.62, this.kn ? 1.25 : 1.15, this.kn ? -12.8 : -12.6, this.kn ? -146.3 : -146); this.loom(dt, this.kn ? 0.35 : 0.1, 0.2);
        this.angle(dt, /Say who/.test(x) ? 'up' : /Alden\.\.\./.test(x) ? 'over' : ask ? 'mask' : /narrow/.test(x) ? 'close' : this.angK || 'two');
      } },
    // 3. THE BUSINESS: what he thinks he is
    { d: 1.0, talk: 60, start() {
        for (const [w, l] of [['PREWITT_SACK', '(coughing hard) One more quarter. That\'s all we needed. One more quarter, and they\'d have hung my portrait in every nursery in the country.'],
          ['PREWITT_SACK', '(proud) And in twenty years, who would have asked where the toys came from? Nobody asks. Not while the children are quiet.'],
          ['PREWITT_SACK', '(shaking his head) So. Name your figure, whoever you are. I\'ve bought bigger men than you over lunch.']]) Dialogue.say(w, l, DLG_FORCE);
      },
      tick(t, at, dt) {
        const m = this.man, c = Dialogue.current, x = c ? c.text : '', big = /figure|bigger/.test(x); if (at(0.2)) { m.cough = 1; } if (big && this.kn !== 2) { this.kn = 2; sfx('protoClicks', Monster.head); }
        m.slump = damp(m.slump, /quarter/.test(x) ? 0.3 : -0.1, 2, dt); m.shake = damp(m.shake || 0, big ? 1 : 0, 4, dt);
        this.inRoom(dt, big ? -0.45 : -0.66, big ? 0.85 : 1.2, -12.6, big ? -146 : -145.7); this.loom(dt, 0.2, 0.15); this.angle(dt, /quarter/.test(x) ? 'far' : /twenty/.test(x) ? 'knee' : big ? 'two' : this.angK || 'far');
      } },
    // 4. THE BREAKING POINT: the lamp sinks to a dull red, and the mask comes right up against the sack
    { d: 1.2, talk: 75, start() {
        const L = this.lamp; this.lampCol(1, 0.2, 0.1); this.lampB = 2.9; sfx('relay', L.pos); sfx('servoWhine', Monster.head); this.man.shake = 0; this.kn = 0;
        for (const [w, l] of [['SPOOLWRIGHT', 'You think somebody is coming for you.'], ['PREWITT_SACK', '(lifting his chin) I sign the cheques in this building. Somebody always comes for the man who signs the cheques.'],
          ['SPOOLWRIGHT', '(his own voice, very small) You signed me in.'], ['PREWITT_SACK', '(he goes very still) ...Oliver?'],
          ['SPOOLWRIGHT', 'I asked you to stop. Every night, I asked you. Now I\'ll teach you how to ask.']]) Dialogue.say(w, l, DLG_FORCE);
      },
      tick(t, at, dt) {
        const m = this.man, x = Dialogue.current ? Dialogue.current.text : ''; if (/signed me/.test(x)) this.kn = 1;
        m.slump = damp(m.slump, this.kn ? 0 : -0.08, 3, dt); m.fear = damp(m.fear, this.kn ? 1 : 0.3, 2, dt);
        this.inRoom(dt, this.kn ? -0.8 : -0.66, this.kn ? 1.35 : 1.15, this.kn ? -13.0 : -12.7, -146); this.loom(dt, this.kn ? 0.85 : 0.5, /teach/.test(x) ? 1 : 0.4);
        this.angle(dt, /somebody is/.test(x) ? 'mask' : /cheques/.test(x) ? 'over' : /signed me/.test(x) ? 'two' : /Oliver/.test(x) ? 'close' : /teach/.test(x) ? 'up' : this.angK || 'two');
      } },
    // 5. TAKEN: by the collar, up the wall off the floor, his legs kicking, and up into the ceiling with him - and the lamp bursts
    { d: 5.4, start() {
        Dialogue.say('PREWITT_SACK', '(screaming) Get it off me! Do you know who I am? Get your filthy claws off me! No! No, wait! WAIT!', DLG_FORCE); this.kn = 0;
      },
      tick(t, at, dt) {
        const m = this.man, L = this.lamp, C = LAB.spot, M = Monster, H = LAB.hole, up = smoothstep(0.5, 1.5, t), go = smoothstep(2.7, 4.0, t); m.slump = damp(m.slump, 0, 9, dt);
        if (at(0.1)) sfx('servoWhine', M.head);
        if (at(0.3)) { m.mode = 'taken'; m.t = 0; m.fear = 1; sfx('clamp', V3.set(this.a, C[0], 0.9, C[1])); sfx('stab', this.a); Cine.shake = 1.1; sfx('laugh', M.head); }
        if (at(0.55)) { m.tied = false; m.hang = true; sfx('cloth', V3.set(this.a, C[0], 1, C[1])); } if (at(1.5)) { m.shoe = false; this.shoeT = 0; }
        m.tip = smoothstep(0.5, 0.9, t); m.x = lerp(C[0], -14.75, up) + (H[0] - 0.9 + 14.75) * smoothstep(2.5, 3.0, t); m.z = C[1] + Math.sin(t * 8) * 0.06 * up; m.y = 1.3 * up + 4.4 * go; m.hang = t > 0.5;
        // up on his legs with him, his mask right against the sack; then both of them go
        if (t < 2.7) { this.inRoom(dt, -0.3, lerp(1.2, 0.6, up), -12.35, -146); if (at(1.9)) sfx('protoWindUp', M.head); }
        else { if (at(2.72)) { sfx('crash', M.head); sfx('screech', M.head); Particles.burst(V3.set(this.a, H[0], 4.4, H[1]), 30, 'debris'); Cine.shake = 1.6; } M.airborne = true; M.groundAt = null; M.pos[0] = damp(M.pos[0], H[0] + 0.1, 5, dt); M.pos[1] = 5.2 * go; M.tuck = lerp(0.5, 0.3, go); M.speed = 0; M.bow(-0.1, 0.9, dt, 5); }
        const g = this.scruff(this.g), q = t < 0.3 ? 16 : 40; this.handTo('r', g[0] + 0.32, g[1] + 0.1, g[2] - 0.12, g[0], g[1], g[2], t < 0.28 ? 0.1 : 0.7, dt * q);
        if (t > 1.0) this.handTo('l', g[0] + 0.4, g[1] - 0.3, g[2] + 0.5, g[0], g[1] - 0.45, g[2] + 0.1, 0.5, dt * 8);
        for (const T of [1.2, 2.1, 2.9]) if (at(T)) { sfx('servoWhine', M.head); Cine.shake = Math.max(Cine.shake, 0.6); }
        if (at(3.5)) {
          V3.set(this.a, L.pos[0], 2.4, L.pos[2]); sfx('shatter', this.a); sfx('cableArc', this.a); Particles.burst(this.a, 30, 'spark'); Particles.burst(this.a, 12, 'debris'); this.lampB = 0; this.flk = 0; this.burst = 1; Cine.shake = 1.4;
          Lights.pulse(this.a, 1, 0.9, 0.75, 7, 7, 0.3);
        }
        if (at(4.1)) { m.mode = 'gone'; m.hang = false; m.y = 0; M.active = M.visible = false; M.cine = null; Lights.blackout = 1; }
        if (t > 4.1) Lights.blackout = 1;
        if (t < 2.5) this.angle(dt, 'two'); else { if (at(2.5) || this.angK !== 'rise') { this.angK = 'rise'; this.shot([-15.3, 0.55, -142.0], [-13.6, 1.9, -146], 64); this.lens = 64; this.lightUp(); } this.watch(dt, -15.3, 0.55, -142.0, -13.4, 1.9 + 1.5 * go, -146, 64, 3); }
      } },
    // 6. black. What can be heard through the glass
    { d: 5.2, start() { Lights.blackout = 1; Monster.active = Monster.visible = false; Monster.cine = null; this.man.hang = false; this.man.y = 0; Dialogue.clear(); this.sackS = 2; this.kn = 0; this.burst = 1; this.man.mode = 'gone'; this.aR = this.aL = null; if (this.shoeT < 0) this.shoeT = 9; },
      tick(t, at, dt) {
        const H = LAB.hole; Lights.blackout = t < 4.5 ? 1 : Math.max(0, 1 - (t - 4.5) / 0.5);
        V3.set(this.a, H[0] - 1.2, 1.2, H[1]);
        for (const T of [0.35, 0.95, 1.5]) if (at(T)) sfx('clothRip', this.a);
        for (const T of [0.75, 1.75, 2.15]) if (at(T)) { sfx('metalCrush', this.a); Cine.shake = 0.5; }
        if (at(2.9)) { sfx('ceilingScrape', V3.set(this.b, H[0], 4.5, H[1])); }
        if (at(3.5)) sfx('doorSlam', V3.set(this.b, H[0], 4.6, H[1]));
      } },
    // 7. nothing. Then he shows you that he knows you are there
    { d: 4.3, start() {
        Lights.blackout = 0; this.shot([-7.72, 1.5, -145.3], [-8.6, 1.5, -145.42]); this.kn = 0;
      },
      tick(t, at, dt) {
        const b = this.win, z = -145.42;
        if (at(1.55)) {
          V3.set(this.a, -8.44, 1.72, z); if (b) { b.cracks = 2; V3.copy(b.hp, this.a); } sfx('glassCrack', this.a); sfx('thump', this.a); sfx('crash', this.a); sfx('stab'); Cine.shake = 1.7; Particles.burst(this.a, 18, 'spark');
          Lights.pulse(V3.set(this.b, -7.7, 2.2, z + 0.5), 1.0, 0.62, 0.46, 4.5, 4.2, 2.6); this.aL = [-8.66, 2.25, z, -8.62, 1.4, z, 0]; this.aR = null; Player.addTrauma(0.4);
        }
        if (at(2.0)) sfx('glassScrape', V3.set(this.a, -8.6, 1.5, z));
        if (t > 1.55) { const y = 2.25 - 0.55 * smoothstep(2.0, 3.0, t) + 3.2 * smoothstep(3.25, 3.75, t); this.limb('aL', -8.66 - 0.5 * smoothstep(3.25, 3.6, t), y, z, -8.62 - 0.5 * smoothstep(3.25, 3.6, t), y - 0.85, z, 0, 1); }
      } },
    // 8. the broken lamp spits a little light over an empty floor. The sack comes down, and then his card
    { d: 4.6, start() { this.shot([-10.6, 1.1, -143.4], [LAB.drop[0], 0.45, LAB.drop[1] - 0.1], 50); this.aR = this.aL = null; this.kn = 0; sfx('cableArc', this.lamp.pos); },
      tick(t, at, dt) {
        if (at(0.9)) { this.sackS = 3; this.sackT = 0; }
        if (at(1.85)) sfx('cloth', V3.set(this.a, LAB.drop[0], 0.1, LAB.drop[1]));
        if (at(2.0)) this.cardT = 0;
        if (at(3.1)) sfx('click', V3.set(this.a, LAB.drop[0], 0.1, LAB.drop[1]));
      } }
  ],
  takeScene(dt) {
    const B = this.TAKE[this.beat]; if (!B) return this.taken(false);
    if (!this.b0) { this.b0 = true; if (B.start) B.start.call(this); }
    const t0 = this.bt, t = (this.bt += dt), n = this.beat;
    B.tick.call(this, t, T => t0 < T && t >= T, dt);
    if (this.tk !== 1 || this.beat !== n) return;
    if (t >= B.d && !(B.talk && Dialogue.busy() && t < B.talk)) { this.beat++; this.bt = 0; this.b0 = false; }
  },
  // it is over: the empty floor, and the window ready to go
  taken(quiet) {
    Dialogue.clear(true); this.st = 6; this.gone();
    Cine.shake = 0; Lights.blackout = 0; if (quiet) Cine.stop(); else Cine.release(0.7);
    this.objective(); Game.saveCheckpoint(LAB.S);
    this.run([
      { wait: 0.7 },
      { say: [['THIMBLE', '(very small) He took him. Bud, he just took him.'],
              ['HARLAN', '(unmoved) The Director of Subject Welfare. He was so very fond of that title.'],
              ['THIMBLE', 'How do we fight THAT?'],
              ['HARLAN', 'We don\'t. There is one room on this floor he has never once walked into gladly. The test capsule, across the corridor. And the Director has dropped his card.']] }
    ]);
  },
  // everything as he left it
  gone() {
    const m = this.man, L = this.lamp; m.mode = 'gone'; m.card = false; m.tied = false;
    if (Monster.hideBody || this.tk === 1) { Monster.hideBody = false; Monster.reset(); }
    this.tk = -1; this.aR = this.aL = null; this.vent = this.ventTo = 1; this.sackS = 4; this.shoeT = this.cardT = 9; this.burst = 1; this.lampB = 0; Voices.glass = false;
    if (L) { this.lampCol(1, 0.5, 0.22); L.flicker = 0; L.scatter = 1; }
    if (this.win && !this.win.broken) { this.win.cracks = 2; V3.set(this.win.hp, -8.44, 1.72, -145.42); }
  },
  // his card, off the floor
  pickCard() {
    this.st = 7; sfx('pickup'); GrabPack.showHint('PREWITT\'S CARD - it wakes the test capsule\'s console'); this.objective(); Game.saveCheckpoint(LAB.S);
    this.run([
      { say: [['THIMBLE', 'His shoe\'s still here, bud. I don\'t wanna look at it.'],
              ['HARLAN', 'Turn the card over. A body number. Six. Never worn. So they did keep the good one, down in the Core.'],
              ['HARLAN', 'At least he was useful at the end. The capsule, Mr. Loveitz. Across the corridor.']] }
    ]);
  },
  unbolt() { this.cellDoorTo = 1; sfx('lockerOpen', V3.set(this.a, LAB.door[0], 1, -151)); sfx('creak', this.a); },

  // ---------------------------------------------------------------- SCENE TWO: the capsule
  arm() {
    this.st = 8; this.card = 1; this.leafTo = 1; this.leafSp = 0.55; this.objective();
    V3.set(this.a, LAB.slot[0], LAB.slot[1], LAB.slot[2]); sfx('scanner', this.a); sfx('power', this.a);
    sfx('grind', V3.set(this.b, LAB.K[0], 1, LAB.K[1] - 2)); this.cap.pulse = 1; Player.addTrauma(0.12);
    Game.saveCheckpoint(LAB.S);
    this.run([
      { wait: 0.8 },
      { say: [['HARLAN', 'There she goes. Forty thousand volts. They used to run it at four.'],
              ['THIMBLE', 'Okay. So how do we get HIM in there?'],
              ['HARLAN', 'The way they always did. There\'s a bell on a post inside it. Ring it, get out, and get to the lever.'],
              ['THIMBLE', 'Inside the giant zapper. Sure. Love that for us.']] }
    ]);
  },
  ring() {
    this.st = 9; this.tt = 0; this.ph = 'wait'; this.inside = false; this.bellT = 0; this.q = null; this.airTo = 1; this.outside = false; this.grate = 0; this.gv = 0;
    Dialogue.clear(); this.objective();
    V3.set(this.a, LAB.bell[0], LAB.bell[1], LAB.bell[2]); sfx('supperBell', this.a);
    sfx('doorSlam', V3.set(this.b, LAB.air[0], 1, -135.7));
    GrabPack.showHint('GET OUT OF THE CAPSULE - get to the red lever');
    this.run([
      { wait: 1.7 },
      { say: [['HARLAN', '(hushed) Thirty years. Let\'s see if he still comes when he\'s called.']] },
      { say: [['THIMBLE', 'Above us. He\'s in the ceiling! Move, bud, move!']] }
    ]);
  },
  // Oliver as a puppet of the scene (see Cages.puppet)
  proto(x, y, z, yaw) {
    const M = Monster;
    M.active = true; M.bossHold = true; M.inVent = false; M.visible = true; M.lean = 0; M.speed = 0; M.cine = null; M.lookAt = null; M.tuck = 1; M.hunch = 0.35; M.riseNow = -0.2;
    V3.set(M.pos, x, y, z); V3.set(M.vel, 0, 0, 0); M.yaw = yaw; M.airborne = y > 0.1; M.snapLegs();
  },
  // walk him toward (x, z); true when he is there
  step(x, z, sp, dt, yaw) {
    const M = Monster, dx = x - M.pos[0], dz = z - M.pos[2], d = Math.hypot(dx, dz);
    if (d < 0.05) { M.speed = damp(M.speed, 0, 8, dt); if (yaw !== undefined) M.yaw += wrapAngle(yaw - M.yaw) * Math.min(1, dt * 5); return true; }
    const k = Math.min(d, sp * dt) / d; M.pos[0] += dx * k; M.pos[2] += dz * k; M.speed = damp(M.speed, sp, 8, dt);
    M.yaw += wrapAngle(Math.atan2(-dx, -dz) - M.yaw) * Math.min(1, dt * 6);
    return false;
  },
  phase(p) { this.ph = p; this.tt = 0; },
  trap(dt) {
    const M = Monster, b = Player.body.pos, [KX, KZ, KR] = LAB.K, t0 = this.tt, t = (this.tt += dt), at = T => t0 < T && t >= T, H = LAB.hatch;
    const dP = M.active ? Math.hypot(b[0] - M.pos[0], b[2] - M.pos[2]) : 99;
    // (in the open he takes you the moment he can reach you)
    if (this.landed() && !this.inside && this.ph !== 'sniff' && dP < 1.75) return this.take();
    if (this.ph === 'wait') {
      // he comes along the ducts from the corridor to the hatch
      for (const [T, x, z] of [[2.4, 3, -133], [3.3, 6, -135], [4.1, 9, -137], [4.8, 11.4, -138]]) if (at(T)) {
        V3.set(this.a, x, 4.5, z); sfx(T < 3 ? 'ceilingScrape' : 'thump', this.a); Player.addTrauma(0.05 + T * 0.02);
        Particles.burst(V3.set(this.a, x, 4.35, z), 8, 'debris'); Game.pulseLightsNear(x, 4, z, -1);
      }
      if (t > 5.7) { this.phase('drop'); this.gv = 0.01; sfx('ventBurst', V3.set(this.a, H[0], 4.4, H[1])); sfx('crash', this.a); Particles.burst(this.a, 24, 'debris'); this.proto(H[0], 4.9, H[1], Math.PI); this.fall = 0; }
      return;
    }
    if (this.ph === 'drop') {
      this.fall += dt * 14; M.pos[1] -= this.fall * dt; M.airborne = true;
      if (M.pos[1] <= 0) { M.pos[1] = 0; M.airborne = false; M.snapLegs(); this.phase('sniff'); sfx('land', M.pos); sfx('thump', M.pos); sfx('bells', M.head); Player.addTrauma(0.4); Game.pulseLightsNear(H[0], 3, H[1], 1.4); this.objective(); }
      return;
    }
    V3.set(this.look, LAB.bell[0], LAB.bell[1], LAB.bell[2]);
    if (this.ph === 'sniff') {
      M.lookAt = this.look; M.speed = damp(M.speed, 0, 8, dt);
      if (at(0.7)) sfx('monsterSniff', M.head);
      if (t > 1.7) this.phase('walk');
      return;
    }
    if (this.ph === 'walk') {
      M.lookAt = this.look; M.tuck = damp(M.tuck, 0.62, 2.2, dt);
      if (this.step(KX, KZ - KR - 0.6, 1.5, dt, Math.PI) && t > 1.9) { this.phase('in'); sfx('protoClicks', M.head); }
      return;
    }
    if (this.ph === 'in') {
      M.tuck = damp(M.tuck, 0.55, 4, dt);
      if (this.step(KX, KZ - 0.25, 1.25, dt, Math.PI)) {
        this.phase('reach'); this.inside = true; this.objective(); sfx('checkpoint', V3.set(this.a, LAB.lever[0], 2, LAB.lever[2]));
        GrabPack.showHint('HE IS INSIDE - PULL THE LEVER');
        this.q = null; Dialogue.say('SPOOLWRIGHT', '(a small, flat child\'s voice - his own voice) ...Supper?', DLG_FORCE);
      }
      return;
    }
    if (this.ph === 'reach') {
      // the claw goes out to the bell, very gently
      const L = this.localOf(this.look), k = Math.min(1, t / 1.6), e = k * k * (3 - 2 * k);
      M.cine = { r: [0.75 + (L[0] * 0.8 - 0.75) * e, 1.75 + (L[1] + 0.12 - 1.75) * e, -0.9 + (L[2] + 0.35 + 0.9) * e, L[0], L[1] + 0.06, L[2], 0.35 * e], l: null };
      if (at(1.7)) { this.bellT = 1.4; sfx('bells', this.look); this.say('now', 'HARLAN', '(a hiss) Now. Now, Mr. Loveitz!'); }
      if (t > 3.4) { this.phase('rage'); M.cine = null; M.lookAt = null; M.snapTimer = 0; sfx('headSnap', M.head); sfx('boneCrack', M.head); Dialogue.say('SPOOLWRIGHT', 'There is no supper. There was NEVER any supper!', DLG_FORCE); }
      return;
    }
    if (this.ph === 'rage') {
      // at you, through the bars
      if (at(0.5)) { sfx('screech', M.pos); sfx('protoWindUp', M.pos); }
      M.yaw += wrapAngle(Math.atan2(-(b[0] - M.pos[0]), -(b[2] - M.pos[2])) - M.yaw) * Math.min(1, dt * 5);
      M.armReach = damp(M.armReach, t > 0.5 ? 0.7 + 0.3 * Math.sin(t * 17) : 0, 9, dt);
      for (const T of [0.9, 1.5, 2.1, 2.7]) if (at(T)) { sfx('clamp', M.pos); sfx('clamp', V3.set(this.a, KX, 1.5, KZ + KR)); Player.addTrauma(0.22); Particles.burst(this.a, 6, 'spark'); }
      if (t > 3.3) { this.phase('out'); this.inside = false; this.objective(); GrabPack.showHint('TOO SLOW - HE IS COMING OUT'); }
      return;
    }
    // out of the doorway and round the outside after you: too slow, or you threw it before he was in
    if (this.ph === 'out') {
      M.armReach = damp(M.armReach, 0.6, 4, dt);
      if (Math.hypot(M.pos[0] - KX, M.pos[2] - KZ) < KR + 0.7 && !this.outside) { this.step(KX, KZ - KR - 0.95, 3.6, dt); if (M.pos[2] < KZ - KR - 0.75) this.outside = true; return; }
      this.outside = true; M.tuck = damp(M.tuck, 0.8, 3, dt);
      const a = Math.atan2(M.pos[2] - KZ, M.pos[0] - KX), ap = Math.atan2(b[2] - KZ, b[0] - KX), da = wrapAngle(ap - a), sp = 4.4 + t * 0.7;
      if (Math.abs(da) > 0.6) { const n = a + Math.sign(da) * 0.35, R = KR + 1.15; this.step(clamp(KX + Math.cos(n) * R, 7.0, 15.0), clamp(KZ + Math.sin(n) * R, -139.0, -129.9), sp, dt); }
      else this.step(b[0], b[2], sp, dt);
      if (t > 14) this.take();
    }
  },
  // he has you (or, in god mode, he gives up and goes)
  take() {
    const M = Monster; M.cine = null; M.lookAt = null; M.armReach = 0; M.tuck = 1; M.hunch = 0;
    if (Admin.god || Admin.freeze) { M.active = false; M.visible = false; M.bossHold = false; this.st = 8; this.ph = ''; this.airTo = 0; this.leafTo = 1; this.grate = 0; this.gv = 0; this.outside = false; this.lever.pulled = false; this.lever.wrench = 0; this.lever.angle = LEVER_UP; this.objective(); return; }
    this.q = null; this.ph = 'took'; M.bossHold = false; M.setState(MSTATE.JUMPSCARE_EXECUTION);
  },
  // a world point in his own frame, as Monster.cine wants it
  localOf(w) {
    const M = Monster, c = Math.cos(M.yaw), s = Math.sin(M.yaw), dx = w[0] - M.pos[0], dz = w[2] - M.pos[2];
    return V3.set(this.h, dx * c - dz * s, w[1] - M.pos[1] - (M.bodyBob || 0), dx * s + dz * c);
  },
  // the lever
  action(id) {
    if (id !== 'LAB_LEVER') return false;
    if (this.st !== 9) return true;
    if (this.inside) { this.overcharge(); return true; }
    // thrown on an empty capsule: it slams shut on nothing, and he turns round
    this.leafTo = 0; this.leafSp = 7; sfx('doorSlam', V3.set(this.a, LAB.K[0], 1.5, LAB.K[1] - 2)); sfx('shock', this.a); this.cap.pulse = 1.5;
    this.q = null; Dialogue.say('HARLAN', 'Too soon! He wasn\'t in it!', DLG_FORCE); GrabPack.showHint('TOO SOON - wait until the lamp over the lever turns GREEN');
    Monster.cine = null; this.outside = true; this.phase('out'); sfx('screech', Monster.pos);
    return true;
  },

  // ---------------------------------------------------------------- THE OVERCHARGE
  overcharge() {
    const M = Monster; this.st = 10; this.ct = 0; this.beat = 0; this.bt = 0; this.b0 = false; this.q = null; Dialogue.clear(); UI.setObjective('');
    M.cine = null; M.armReach = 0.3; M.tuck = 0.55; V3.set(M.pos, LAB.K[0], 0, LAB.K[1]);
    this.leafTo = 0; this.leafSp = 6; sfx('overload', this.lever.pos); this.volt = 0; this.kv = this.kvTo = 0; this.flyT = -1; this.fit = 0; this.lens = 0;
  },
  shot(e, l, fov) { V3.set(this.c, e[0], e[1], e[2]); V3.set(this.d, l[0], l[1], l[2]); Cine.cut(this.c, this.d); Cine.fov = fov || 0; },
  // a slow push of the camera from one place to another over the shot (k 0..1)
  push(e0, e1, l0, l1, k, fov) {
    const q = clamp(k, 0, 1), f = q * q * (3 - 2 * q);
    for (let i = 0; i < 3; i++) { this.c[i] = lerp(e0[i], e1[i], f); this.d[i] = lerp(l0[i], l1[i], f); }
    V3.copy(Cine.eye, this.c); V3.copy(Cine.focus, this.d); const [y, p] = Cine.aim(this.c, this.d); Cine.yaw = y; Cine.pitch = p; if (fov) Cine.fov = fov;
  },
  // the line being said, and whether it has just changed
  cue() { const c = Dialogue.current, n = c !== this.cueC; this.cueC = c; return [c ? c.text : '', n && !!c, c ? c.speaker : '']; },
  // where he hurts the room when he hits it
  blow(x, y, z, k) { V3.set(this.a, x, y, z); sfx('crash', this.a); sfx('clamp', this.a); Particles.burst(this.a, 14, 'spark'); Particles.burst(this.a, 10, 'debris'); Cine.shake = Math.max(Cine.shake, k); },
  LOOSE: 6,
  BEATS: [
    // 0. the leaves slam behind him; he comes round on them
    { d: 2.4, start() { this.shot([8.0, 1.45, -138.7], [11.35, 2.1, -134.2]); },
      tick(t, at, dt) {
        const M = Monster;
        if (at(0.18)) { sfx('doorSlam', V3.set(this.a, LAB.K[0], 1.5, LAB.K[1] - 2)); sfx('crash', this.a); Cine.shake = 1; Particles.burst(this.a, 22, 'spark'); }
        M.yaw += wrapAngle(0.25 - M.yaw) * Math.min(1, dt * (t > 0.35 ? 7 : 0));
        if (at(0.9) || at(1.35) || at(1.7)) { sfx('clamp', this.a); Cine.shake = 0.7; Particles.burst(this.a, 8, 'spark'); }
        M.armReach = damp(M.armReach, t > 0.7 ? 1 : 0.2, 12, dt); M.lookAt = V3.set(this.look, 11.2, 2.4, -138);
      } },
    // 1. he asks nicely. He knows that voice
    { d: 2.0, talk: 40, say: [['SPOOLWRIGHT', '(his own voice, very polite) Excuse me. Somebody\'s shut the door.'], ['HARLAN', '(softly) Hello, Oliver. Shall we go on from where we stopped?'],
        ['SPOOLWRIGHT', '(his own voice, very small) ...Doctor?'], ['HARLAN', 'Four thousand volts. That was Mondays.']],
      start() { const M = Monster; M.yaw = Math.PI + 0.12; M.armReach = 0; M.hunch = 0.85; M.tuck = 0.5; this.shot([11.0, 1.75, -129.3], [11.38, 2.62, -133.3], 60); this.kn = 0; },
      tick(t, at, dt) {
        const M = Monster, [x, nw] = this.cue(), v = /Mondays/.test(x);
        // down on his haunches with his mask against the bars, both hands round them
        M.hunch = damp(M.hunch, v ? 0.4 : 0.95, 3, dt); M.pos[2] = damp(M.pos[2], v ? LAB.K[1] : LAB.K[1] + 0.55, 3, dt); M.headTilt = 0.22 * Math.sin(t * 0.7); M.jaw = 0.1; M.lookAt = V3.set(this.look, 11.1, 1.6, -129.6);
        this.push([11.0, 1.75, -129.3], [11.2, 2.0, -130.6], [11.38, 2.62, -133.3], [11.4, 2.72, -133.3], t / 13, 60);
        if (nw && /Doctor/.test(x)) sfx('bells', M.head);
        if (v && !this.kn) { this.kn = 1; this.kvTo = 0.1; this.volt = 0.25; sfx('capsuleHum', V3.set(this.a, LAB.K[0], 3, LAB.K[1])); sfx('relay', this.lever.pos); }
        if (v) this.jolt(dt, 0.35);
      } },
    // 2. the needle
    { d: 2.4, talk: 30, say: [['THIMBLE', 'You did that to him every MONDAY?'], ['HARLAN', 'Ten. That was for biting the night sister.'], ['HARLAN', '(very quietly) And this is forty. This one is for me.']],
      start() { this.shot([8.62, 1.62, -129.75], [8.45, 1.66, -128.6], 48); this.kn = 0; },
      tick(t, at, dt) {
        const [x] = this.cue(); if (/night sister/.test(x) && this.kn < 1) { this.kn = 1; this.kvTo = 0.25; this.volt = 0.5; sfx('protoWindUp', LAB.K3 || (LAB.K3 = V3.create(LAB.K[0], 3, LAB.K[1]))); }
        if (/forty/.test(x) && this.kn < 2) { this.kn = 2; this.kvTo = 0.94; this.volt = 0.9; sfx('capsuleHum', LAB.K3 || (LAB.K3 = V3.create(LAB.K[0], 3, LAB.K[1]))); sfx('monsterHurt', Monster.pos); }
        this.push([8.62, 1.62, -129.75], [8.5, 1.66, -129.3], [8.45, 1.66, -128.6], [8.45, 1.66, -128.6], t / 9, 48);
        this.jolt(dt, 0.3 + this.kn * 0.35);
      } },
    // 3. everyone he ever took, coming loose: a different view of him for every voice, and the lights out between
    { d: 2.0, talk: 50, say: [['SPOOLWRIGHT', '(in Posie\'s voice) Let him out! Please, he\'s only little!'], ['SPOOLWRIGHT', '(in Morsel\'s voice) Bud! Bud, it\'s me! Open up!'], ['THIMBLE', '(shaken) That\'s my voice. Why\'s he got MY voice?'],
        ['SPOOLWRIGHT', '(in Clara\'s voice) Is it morning yet?'], ['HARLAN', 'Everyone he ever took. They come loose when he\'s hot.'], ['SPOOLWRIGHT', '(every voice at once) WE WANT TO GO HOME!']],
      start() { Monster.yaw = Math.PI - 0.5; this.kn = 0; this.cutT = 9; this.shot([9.35, 1.3, -130.2], [11.45, 2.75, -133.8]); },
      tick(t, at, dt) {
        const M = Monster, [x, nw, who] = this.cue(), V = [[[7.6, 1.3, -131.0], [11.4, 2.5, -133.8], 44], [[12.1, 0.6, -139.0], [11.4, 2.4, -133.8], 52], [[15.5, 3.0, -137.4], [11.4, 2.2, -133.8], 50], [[8.5, 2.5, -130.3], [11.4, 2.75, -133.8], 34], [[15.0, 0.5, -131.0], [11.3, 2.4, -133.8], 60], [[11.3, 1.9, -129.5], [11.4, 2.5, -133.8], 52]];
        if (nw) { const v = V[this.kn % 6]; this.kn++; this.cutT = 0; this.shot(v[0], v[1], v[2]); Lights.blackout = 1; sfx('headSnap', M.head); sfx('boneCrack', M.head); M.twitch = 1; M.twitchPart = this.kn % 3; M.twitchAx = -(M.twitchAx || 1); M.yaw = Math.atan2(-(v[0][0] - LAB.K[0]), -(v[0][2] - LAB.K[1])) + (this.kn % 2 ? 0.55 : -0.55); Cine.shake = 0.6; }
        this.cutT += dt; Lights.blackout = this.cutT < 0.13 ? 1 : 0;
        const his = who === 'SPOOLWRIGHT', all = /HOME/.test(x); M.lookAt = all ? V3.set(this.look, 11.5, 2.2, -131) : null; this.volt = all ? 1 : 0.7; M.tuck = 0.55; M.hunch = all ? 0 : 0.35 + 0.3 * Math.sin(this.kn * 2.1);
        // (at his full height for this one: the view climbs with him)
        if (all) { V3.set(this.d, 11.4, 3.05, -133.8); const [y, p] = Cine.aim(Cine.eye, this.d); Cine.yaw = y; Cine.pitch += (p - Cine.pitch) * Math.min(1, dt * 6); Cine.fov = 64; }
        this.jolt(dt, all ? 1.2 : his ? 0.35 : 0.85); if (his && !all) { M.jaw = 0.25 + 0.6 * Math.abs(Math.sin(Game.time * 9)); M.headTilt = 0.35 * Math.sin(this.kn * 1.9); }
      } },
    // 4. Harlan cuts it, and it does not stop. Everything steel in the room goes to him
    { d: 4.6, talk: 26, say: [['THIMBLE', 'Harlan! Turn it OFF! He\'s had ENOUGH!'], ['HARLAN', '(shouting over it) It IS off! I cut it at forty! That isn\'t the line any more! That\'s HIM!']],
      start() { this.shot([6.75, 1.55, -139.2], [11.0, 1.9, -133.9], 82); this.flyT = 0; this.volt = 1; this.kvTo = 1.12; sfx('capsuleHum', V3.set(this.a, LAB.K[0], 3, LAB.K[1])); },
      tick(t, at, dt) {
        this.jolt(dt, 1.3); Cine.shake = Math.max(Cine.shake, 0.25);
        for (const T of [0.5, 1.2, 2.0, 2.9, 3.7]) if (at(T)) { Game.pulseLightsNear(7 + T * 2, 3, -134, -1); sfx('shatter', V3.set(this.a, 6 + T * 2.4, 3.6, -129)); Particles.burst(this.a, 16, 'spark'); }
      } },
    // 5. the crown: white hot, then gone
    { d: 3.4, talk: 9, say: [['SPOOLWRIGHT', '(screaming) Open it! OPEN IT! I was good! I was GOOD!']],
      start() { this.shot([14.6, 1.1, -138.6], [11.2, 3.35, -134.0]); sfx('protoWindUp', V3.set(this.a, LAB.K[0], 4, LAB.K[1])); this.kn = 0; },
      tick(t, at, dt) {
        this.jolt(dt, 1.5); if (this.kn === 0) { this.hot = Math.min(1, t / 2.4); Cine.shake = Math.max(Cine.shake, 0.3 + Math.min(1, t * 0.35)); }
        // (it goes when he has got the last word out)
        if (this.kn === 0 && t > 2.4 && (!Dialogue.busy() || t > 7)) {
          this.kn = 1; this.bt = 2.7; V3.set(this.a, LAB.K[0], 4.0, LAB.K[1]); sfx('blast', this.a); sfx('collapse', this.a); sfx('shatter', this.a); sfx('earRing');
          for (const [x, z] of [[0, 0], [1.4, -1], [-1.4, 0.8], [0.6, 1.6]]) { V3.set(this.b, LAB.K[0] + x, 3.9, LAB.K[1] + z); Particles.burst(this.b, 26, 'spark'); Particles.burst(this.b, 16, 'debris'); Particles.burst(this.b, 10, 'ember'); }
          this.crown = 0.01; this.hot = 0; this.volt = 0; this.kvTo = 0; Cine.shake = 2.4; Renderer.post.flash = 1; Lights.blackout = 1; Dialogue.clear(true);
        } else if (this.kn === 0) this.bt = Math.min(this.bt, 2.65 + (t > 2.6 ? 0 : 0));
        if (this.kn) Lights.blackout = 1;
      } },
    // 6. black. You are on the floor. The red lights come up on an empty cage
    { d: 6.6, talk: 24, start() {
        const M = Monster; this.kn = 0; this.shot([9.3, 0.32, -130.4], [11.2, 1.0, -134.4], 84); Cine.roll = 0.5; this.red.base = 0; this.cap.base = 0; this.leaf = this.leafTo = 1; Lights.blackout = 1; this.flyT = 99;
        this.proto(7.7, 0, -138.1, -1.35); M.tuck = 0.5; M.hunch = 1.25; M.riseNow = -1.2; M.lookAt = null; this.fit = 0.4;
      },
      tick(t, at, dt) {
        Lights.blackout = t < 1.7 ? 1 : Math.max(0, 1 - (t - 1.7) / 1.4); this.red.base = t < 1.6 ? 0 : 4; this.torch.base = t < 2.6 ? 0 : t < 3.4 && Math.random() < 0.4 ? 0 : 2.6;
        if (at(1.65)) sfx('relay', this.red.pos);
        if (at(2.2)) { Dialogue.say('THIMBLE', '(whispering) Bud? You alive? ...Where is he? Where\'d he GO?', DLG_FORCE); Dialogue.say('HARLAN', '(crackling badly) The capsule is empty. He\'s in the room with us.', DLG_FORCE); }
        if (at(1.0) || at(3.6)) sfx('cableArc', V3.set(this.a, LAB.K[0], 3.6, LAB.K[1]));
        // getting up on one elbow
        this.push([9.3, 0.32, -130.4], [9.2, 0.75, -130.6], [11.2, 1.0, -134.4], [11.6, 1.6, -135.5], (t - 2.4) / 4, 84); Cine.roll = 0.5 * (1 - smoothstep(2.4, 5.6, t));
      } },
    // 7. down in the corner with his head bowed, counting on his fingers
    { d: 3.2, talk: 30, say: [['SPOOLWRIGHT', '(his own voice, counting under his breath) One bed. Two beds. Three beds. Four beds. Nobody in the five bed.']],
      start() { this.kn = 0; this.shot([12.4, 1.15, -135.9], [7.8, 2.35, -138.2], 60); },
      tick(t, at, dt) {
        const M = Monster, [x] = this.cue(), stop = !Dialogue.busy() && t > 1;
        if (!this.kn) { this.push([12.4, 1.15, -135.9], [10.5, 1.2, -136.9], [7.8, 2.35, -138.2], [8.0, 2.6, -138.2], t / 9, 60); this.bt = Math.min(this.bt, stop ? 9 : 99); }
        M.hunch = 1.1; M.tuck = 0.5; M.armReach = 0; M.lean = 0.12 * Math.sin(t * 2.6); M.jaw = 0.12;
        // counting them off on his own long fingers
        const f = 0.05 * Math.sin(t * 5.2); M.cine = { r: [0.2, 1.72 + f, -0.95, 0.0, 1.8, -1.2, 0], l: [-0.16, 1.78 - f, -0.92, 0.05, 1.85, -1.3, 0] }; M.lookAt = V3.set(this.look, 8.9, 0.7, -138.5); M.spineJerk = Math.random() < 0.06 ? (Math.random() - 0.5) * 3 : (M.spineJerk || 0) * 0.8; M.flinchAmt = 0;
        // he stops. Only his head comes round
        if (stop && !this.kn) { this.kn = 1; this.k7 = 0; sfx('headSnap', M.head); sfx('bells', M.head); }
        if (this.kn) { this.k7 += dt; M.lean = 0; M.lookAt = V3.set(this.look, 9.9, 1.4, -137.2); M.headTilt = 0.5; if (this.k7 < 1.7) this.bt = 1; else this.bt = 99; }
      } },
    // 8. two of them in there, and only one of them wants you alive
    { d: 2.0, talk: 40, say: [['SPOOLWRIGHT', '(his own voice, crying) Run. Please run. I can\'t hold them.'], ['SPOOLWRIGHT', '(every voice at once) THERE IS NO OLIVER. THERE IS ONLY US.']],
      start() { this.kn = 0; this.cutT = 0; Monster.snapTimer = 0; this.shot([10.3, 1.15, -136.9], [7.8, 2.72, -138.1], 78); },
      tick(t, at, dt) {
        const M = Monster, [x] = this.cue(), us = /ONLY US/.test(x), j = Math.floor(t * 9), r = Math.sin(j * 12.9898) * 0.5;
        if (us && !this.kn) { this.kn = 1; sfx('screech', M.head); Lights.blackout = 1; this.cutT = 0; this.shot([10.0, 0.7, -136.8], [7.8, 2.75, -138.1], 80); Cine.shake = 1; }
        this.cutT += dt; Lights.blackout = us && this.cutT < 0.12 ? 1 : 0;
        // he gets up in jerks, like film with frames missing; his left hand has his right by the wrist, holding it back
        M.yaw += wrapAngle(-2.18 - M.yaw) * (j !== this.j8 ? 0.35 : 0); this.j8 = j;
        const h = us ? 0 : 0.95 - 0.35 * smoothstep(0, 3, t); M.hunch = h + r * 0.14; M.spineJerk = r * (us ? 1.6 : 0.9); M.headTilt = us ? 0 : 0.4 + r * 0.3; M.lookAt = V3.set(this.look, 10.1, 1.0, -136.8); M.jaw = us ? 1 : 0.2 + Math.abs(r) * 0.4; M.tuck = us ? 0.9 : 0.6; this.fit = us ? 1 : 0.55;
        const pull = us ? 0.75 + 0.25 * Math.sin(t * 21) : 0.35 + 0.15 * Math.sin(t * 13), y = 1.9 - M.hunch * 0.75; M.cine = { r: [0.45, y + pull * 0.35, -0.75 - pull * 0.55, 0.1, y - 0.1, -3, 0.2], l: us ? [-0.75, y + 0.35, -1.0, -0.4, y, -3, 0] : [0.28, y + pull * 0.3 + 0.06, -0.62 - pull * 0.4, 0.5, y + pull * 0.35, -0.85 - pull * 0.5, 1] };
        if (us && Math.random() < 0.2) sfx('cableArc', M.head);
      } },
    // 9. at you: three jumps with the lights out between them - and the fit takes him an arm's length away
    { d: 5.4, start() { this.kn = 0; Monster.cine = null; this.shot([11.7, 1.45, -136.0], [8.0, 2.1, -138.4], 80); },
      tick(t, at, dt) {
        const M = Monster, P = [[8.3, -138.0], [9.2, -137.45], [9.95, -137.0]];
        for (let i = 0; i < 3; i++) { const T = 0.35 + i * 0.42; if (at(T)) { M.pos[0] = P[i][0]; M.pos[2] = P[i][1]; M.snapLegs(); M.snapTimer = 0; this.cutT = 0; sfx('protoStep', M.pos); sfx('servoWhine', M.pos); Cine.shake = 0.7 + i * 0.3; if (i === 2) sfx('screech', M.head); } }
        this.cutT += dt; Lights.blackout = t < 1.6 && this.cutT < 0.16 ? 1 : 0; M.yaw = Math.atan2(-(11.7 - M.pos[0]), -(-136.0 - M.pos[2])); M.lookAt = V3.set(this.look, 11.7, 1.45, -136.0); M.tuck = 0.8;
        if (t < 1.75) { M.hunch = 0.95; M.riseNow = -0.45; M.armReach = 1; M.jaw = 1; }
        if (t < 3.5) { M.bodyPoint(this.d, 0, 3.12 + M.riseNow, -0.74); const [y, p] = Cine.aim(Cine.eye, this.d); Cine.yaw = y; Cine.pitch = p; }
        if (at(1.75)) { this.fit = 2; sfx('monsterHurt', M.head); sfx('shock', M.head); sfx('overload', M.head); Renderer.post.flash = 0.5; }
        if (t > 1.75 && t < 3.6) { this.jolt(dt, 1.4); M.hunch = 0.85 + 0.25 * Math.sin(t * 19); M.lookAt = null; }
        // he throws himself off you: the wall, the bars
        if (t > 3.5) { M.lookAt = null; this.fit = 1.2; const k = smoothstep(3.5, 4.1, t); M.pos[0] = lerp(9.95, 13.3, k); M.pos[2] = lerp(-137.0, -138.6, k); this.push([11.7, 1.45, -136.0], [11.2, 1.3, -135.3], [8.0, 2.1, -138.4], [13.3, 1.5, -138.8], (t - 3.45) / 0.5, 80); M.yaw += dt * 6 * (1 - k); M.armReach = 1; M.hunch = 0.5; }
        if (at(4.05)) { this.blow(13.6, 1.8, -139.6, 2); sfx('collapse', this.a); M.snapLegs(); }
        if (at(4.7)) this.blow(13.4, 0.6, -139.4, 1);
      } },
    // 10. he hauls himself up through the hatch
    { d: 5.6, talk: 12, start() {
        const M = Monster; this.shot([7.9, 0.75, -134.9], [11.6, 2.0, -137.9]); this.proto(13.3, 0, -138.5, 0.6); M.tuck = 0.7; M.hunch = 0.75; M.riseNow = -0.5; M.airborne = false; this.leapt = 0; this.fit = 0.7; Lights.blackout = 0;
      },
      tick(t, at, dt) {
        const M = Monster, H = LAB.hatch;
        M.lookAt = V3.set(this.look, H[0], 4.5, H[1]); M.spineJerk = Math.random() < 0.1 ? (Math.random() - 0.5) * 3 : (M.spineJerk || 0) * 0.85;
        if (t < 2.9) { if (t > 0.3) this.step(H[0], H[1], 1.35, dt); M.armReach = 0.15; }
        else { if (!this.leapt) { this.leapt = 1; sfx('servoWhine', M.pos); sfx('protoStep', M.pos); sfx('bells', M.pos); M.airborne = true; } M.pos[1] += dt * (1.2 + (t - 2.9) * 3.2); M.armReach = damp(M.armReach, 1, 6, dt); if (M.pos[1] > 5.2) { M.visible = false; M.active = false; } }
        if (at(1.2)) sfx('monsterHurt', M.pos);
        if (at(2.4)) Dialogue.say('SPOOLWRIGHT', '(his own voice, small, going away overhead) It hurts. It hurts. It hurts...', DLG_FORCE);
        if (at(4.2)) sfx('ceilingScrape', V3.set(this.a, 9, 4.5, -136));
      } }
  ],
  // the current through him: jerks, flung arms, light
  jolt(dt, k) {
    const M = Monster;
    M.flinchAmt = 0.4 * k * Math.random(); M.armReach = Math.random() * k; M.lean = (Math.random() - 0.5) * 0.22 * k; M.jaw = 1; M.spineJerk = (Math.random() - 0.5) * 2.4 * k;
    if (Math.random() < 0.25) { M.twitch = 1; M.twitchPart = Math.floor(Math.random() * 3); M.twitchAx = -(M.twitchAx || 1); }
    Cine.shake = Math.max(Cine.shake, 0.22 * k);
    this.zapT = (this.zapT || 0) - dt;
    if (this.zapT <= 0) { this.zapT = 0.16 + Math.random() * 0.3; sfx(Math.random() < 0.6 ? 'cableArc' : 'shock', M.head); V3.set(this.e, LAB.K[0] + (Math.random() - 0.5) * 2, 1 + Math.random() * 2.4, LAB.K[1] + (Math.random() - 0.5) * 2); Particles.burst(this.e, 7, 'spark'); }
  },
  scene(dt) {
    const B = this.BEATS[this.beat]; if (!B) return this.finish(false);
    if (!this.b0) { this.b0 = true; if (B.start) B.start.call(this); if (B.say) for (const [w, l] of B.say) Dialogue.say(w, l, DLG_FORCE); }
    const t0 = this.bt, t = (this.bt += dt);
    B.tick.call(this, t, T => t0 < T && t >= T, dt);
    Monster.sizeTo = this.beat < this.LOOSE ? 1.08 : 0;   // (folded up small inside the bars)
    this.kv += (this.kvTo - this.kv) * Math.min(1, dt * 1.6); if (this.flyT >= 0 && this.flyT < 20) this.flying(dt);
    if (this.cap && this.crown === 0) this.cap.base = 1.6 + this.volt * (2 + Math.random() * 5);
    if (this.volt > 0 && this.crown === 0) { this.cap.color[0] = 0.62; this.cap.color[1] = 0.85; this.cap.color[2] = 1; }
    if (t >= B.d && !(B.talk && Dialogue.busy() && t < B.talk)) { this.beat++; this.bt = 0; this.b0 = false; }
  },
  skip() { if (this.tk === 1) { this.taken(true); return; } if (this.st === 10) { Dialogue.clear(true); this.finish(false); } },
  finish(quiet) {
    const M = Monster; this.st = 11; this.ph = ''; this.inside = false; this.q = null;
    M.reset(); this.card = 1; this.leaf = this.leafTo = 1; this.crown = 1; this.hot = 0; this.volt = 0; this.kv = this.kvTo = 0; this.flyT = 99; this.fit = 0; this.rs = 1; this.grate = 1; this.air = quiet ? 0 : this.air; this.airTo = 0;
    if (this.man.mode !== 'gone' && quiet) this.gone();
    this.cap.base = 0; this.red.base = 4; this.torch.base = 0; this.work.base = 0.6; Lights.blackout = 0; Renderer.post.flash = 0;
    this.lever.pulled = true; this.lever.wrench = 1; this.lever.angle = LEVER_DOWN;
    this.objective();
    if (quiet) return;
    Cine.stop(); Cine.shake = 0;
    V3.copy(this.a, Player.body.pos); Game.saveCheckpoint(LAB.S);
    this.run([
      { wait: 0.8 },
      { say: [['THIMBLE', '(very quiet) That was a kid, bud. Somewhere in there, that was a kid.'],
              ['HARLAN', 'That was the thing that will kill you if you let it. And now it\'s hurt. Remember that. It will matter.'],
              ['THIMBLE', '...You liked that.'],
              ['HARLAN', 'The freight lift, Mr. Loveitz. South end of the corridor.']] }
    ]);
  },

  // ---------------------------------------------------------------- THE FIT: he comes down between you and the lift
  // sparking he is blind (rm > 0), and you can walk right by him. Awake (rm < 0) he sees what moves, and has
  // whatever is close enough to touch
  unstable(dt) {
    const M = Monster, b = Player.body.pos, t0 = this.rt, t = (this.rt += dt), at = T => t0 < T && t >= T, cor = Math.abs(b[0]) < 2.4 && b[2] > -164;
    let Z = this.fz;
    const d = Math.hypot(b[0] - M.pos[0], b[2] - M.pos[2]), go = (n) => { this.rs = n; this.rt = 0; };
    if (this.rs === 1) {
      // (out in the corridor; he waits for whoever is talking, but not for long)
      if (!cor || b[2] > -139 || !Game.isGameplay()) { this.rt = 0; if (cor && b[2] < -158) go(7); return; }
      if (t < 1.4 && Dialogue.busy()) { this.fw = (this.fw || 0) + dt; if (this.fw < 3) { this.rt = 0; return; } Dialogue.clear(); }
      if (b[2] < -154.5 && t < 1.4) { go(7); return; }
      this.fz = Z = clamp(b[2] - 7.5, -158, -149);
      if (at(0.4)) { sfx('ceilingScrape', V3.set(this.a, 0, 4.4, b[2] - 5)); Game.pulseLightsNear(0, 4, b[2] - 5, -1); }
      if (at(1.5)) { V3.set(this.a, 0.1, 4.4, Z); sfx('ventBurst', this.a); sfx('crash', this.a); Particles.burst(this.a, 26, 'debris'); Player.addTrauma(0.35); this.proto(0.1, 4.7, Z, Math.PI); this.fall = 0; this.fit = 1.4; go(2); }
      return;
    }
    if (this.rs === 2) {
      this.fall += dt * 14; M.pos[1] -= this.fall * dt; M.airborne = true;
      if (M.pos[1] <= 0) {
        M.pos[1] = 0; M.airborne = false; M.snapLegs(); sfx('land', M.pos); sfx('thump', M.pos); sfx('monsterHurt', M.head); Player.addTrauma(0.5); go(3); this.rm = 6; this.objective();
        GrabPack.showHint('WHILE HE SPARKS HE CAN\'T SEE - when he stops, STAND STILL');
        Dialogue.say('THIMBLE', '(whispering) He\'s right in the way! What\'s WRONG with him?', DLG_FORCE); Dialogue.say('HARLAN', '(low) A fit. While he sparks, he\'s blind. When it stops, don\'t move a finger.', DLG_FORCE);
      }
      return;
    }
    const seize = (k) => { this.jolt(dt, k); this.fit = 1.6 * k; M.lookAt = null; M.hunch = damp(M.hunch, 0.75, 4, dt); M.tuck = damp(M.tuck, 0.6, 4, dt); M.speed = 0; };
    if (this.rs === 3) {
      const was = this.rm; this.rm -= dt;
      if (was > 0 && this.rm <= 0) { this.rm = -0.001; this.rt = 0; this.fit = 0.15; sfx('headSnap', M.head); sfx('protoClicks', M.head); M.yaw = Math.atan2(-(b[0] - M.pos[0]), -(b[2] - M.pos[2])) + (Math.random() < 0.5 ? 1.1 : -1.1); }
      if (this.rm > 0) {
        seize(0.9); M.pos[0] = 0.1 + Math.sin(Game.time * 1.7) * 0.35; M.pos[2] = Z + Math.sin(Game.time * 1.1) * 0.5; M.yaw += dt * 1.4 * Math.sin(Game.time * 0.9);
        if (this.rm < 3.2 && !Dialogue.busy()) this.say('notme', 'SPOOLWRIGHT', '(his own voice, under his breath) It\'s not me. It\'s not me. It\'s not me...');
        if (Math.random() < dt * 1.4) { const s = Math.random() < 0.5 ? -1 : 1; this.blow(s * 2.3, 1 + Math.random() * 1.6, M.pos[2], 0); Player.addTrauma(clamp(0.3 - d * 0.02, 0, 0.3)); }
      } else {
        // awake: upright, very still, listening with his whole head
        M.hunch = damp(M.hunch, 0.1, 5, dt); M.armReach = damp(M.armReach, 0.15, 5, dt); M.lean = damp(M.lean, 0, 5, dt); M.spineJerk = 0; M.jaw = 0.1; M.yaw += Math.sin(t * 1.3) * dt * 0.9; M.lookAt = null; M.headTilt = 0.3 * Math.sin(t * 2.1);
        const mv = Player.horizontalSpeed() > (Player.crouching ? 1.9 : 0.6);
        if (t > 0.55 && (d < 1.5 || (mv && d < 13))) { sfx('screech', M.head); go(4); return; }
        if (t > 3.4) this.rm = 4.4;
      }
      // by him, and well by him
      if (b[2] < M.pos[2] - 3.4 && this.rm > 0) this.rm = Math.min(this.rm, 0.9);
      if (b[2] < M.pos[2] - 3.4 && this.rm <= 0) { go(5); Dialogue.clear(true); Dialogue.say('SPOOLWRIGHT', '(every voice at once) THERE YOU ARE.', DLG_FORCE); sfx('screech', M.head); sfx('protoWindUp', M.head); GrabPack.showHint('RUN - GET TO THE LIFT'); }
      return;
    }
    if (this.rs === 4) {
      // it only lasts until the next fit
      this.fit = 0.4; M.armReach = damp(M.armReach, 1, 8, dt); M.jaw = 1; M.hunch = damp(M.hunch, 0.2, 5, dt); M.lookAt = V3.copy(this.look, Player.eyePos); M.lean = 0.3;
      if (t > 0.35) this.step(b[0], b[2], 5.4, dt);
      if (d < 1.55) return this.grab();
      if (t > 2.6 || !cor) { this.step(0.1, Z, 0, dt); go(3); this.rm = 4.2; sfx('monsterHurt', M.head); M.lean = 0; }
      return;
    }
    if (this.rs === 5) {
      this.fit = 0.5 + 0.5 * Math.max(0, Math.sin(t * 5)); M.armReach = damp(M.armReach, 1, 8, dt); M.jaw = 1; M.hunch = damp(M.hunch, 0.15, 5, dt); M.lookAt = V3.copy(this.look, Player.eyePos); M.lean = 0.32; M.spineJerk = Math.sin(t * 13) * 0.5;
      if (t > 0.5) this.step(b[0], b[2], 4.7 + Math.sin(t * 4) * 0.9, dt); if (Math.floor(t * 3.2) !== Math.floor(t0 * 3.2)) sfx('protoStep', M.pos);
      if (d < 1.5) return this.grab();
      if (t > 5.5 || b[2] < -163.2) { go(6); M.lean = 0; sfx('monsterHurt', M.head); sfx('overload', M.head); sfx('collapse', M.pos); Dialogue.clear(true); Dialogue.say('SPOOLWRIGHT', '(his own voice, very small) ...Go. Go now.', DLG_FORCE); }
      return;
    }
    // down: he holds himself to the floor with his own hands, then drags himself back up out of sight
    if (this.rs === 6) {
      if (t < 4.2) { seize(t < 2.4 ? 1.1 : 0.4); M.hunch = damp(M.hunch, 1.25, 4, dt); M.tuck = 0.5; }
      else { M.airborne = true; M.pos[1] += dt * (1 + (t - 4.2) * 3); M.armReach = 1; if (at(4.3)) { sfx('servoWhine', M.pos); sfx('ventBurst', V3.set(this.a, M.pos[0], 4.4, M.pos[2])); } }
      if (M.pos[1] > 5) { this.fit = 0; M.reset(); go(7); this.objective(); Game.saveCheckpoint(LAB.S); }
    }
  },
  // he has you (in god mode he only goes)
  grab() {
    const M = Monster; M.cine = null; M.lookAt = null; M.armReach = 0; M.tuck = 1; M.hunch = 0; M.lean = 0; this.fit = 0;
    if (Admin.god || Admin.freeze) { M.reset(); this.rs = 7; this.objective(); return; }
    this.rs = 7.5; M.bossHold = false; M.setState(MSTATE.JUMPSCARE_EXECUTION);
  },
  // the loose steel in the room, and where on the bars each piece ends up: [mesh, x, y, z, yaw, sx, sy, sz, when, angle, height]
  FLY: [
    ['cyl', 6.75, 0.0, -133.5, 0, 0.16, 0.3, 0.16, 0.25, 3.3, 1.2], ['box', 7.85, 1.17, -128.72, 0.2, 0.42, 0.025, 0.28, 0.5, 2.3, 2.6], ['box', 10.0, 1.17, -128.66, 0.5, 0.34, 0.03, 0.06, 0.62, 1.6, 1.7],
    ['cyl', 13.9, 0.0, -131.2, 0, 0.19, 0.5, 0.19, 0.8, 0.8, 1.0], ['box', 13.2, 0.12, -130.5, 0.4, 0.46, 0.23, 0.22, 1.05, 1.2, 2.2], ['box', 7.3, 0.02, -137.5, 0.7, 0.8, 0.02, 0.6, 1.3, 3.7, 2.0],
    ['cyl', 6.5, 0.0, -138.9, 0, 0.045, 1.3, 0.045, 1.5, 4.1, 1.3], ['box', 15.2, 0.35, -135.2, 0.1, 0.5, 0.7, 0.4, 1.8, 6.1, 1.5], ['box', 7.1, 1.17, -128.8, 1.2, 0.3, 0.02, 0.05, 1.9, 2.7, 3.1], ['cyl', 15.4, 0.0, -137.0, 0, 0.13, 0.26, 0.13, 2.3, 5.8, 2.7]
  ],
  flying(dt) {
    const t0 = this.flyT, t = (this.flyT += dt);
    for (const f of this.FLY) if (t0 < f[8] + 0.42 && t >= f[8] + 0.42) { V3.set(this.a, LAB.K[0] + Math.cos(f[9]) * 2.25, f[10], LAB.K[1] + Math.sin(f[9]) * 2.25); sfx('clamp', this.a); if (f[5] > 0.3 || f[6] > 0.3) sfx('crash', this.a); Particles.burst(this.a, 8, 'spark'); Cine.shake = Math.max(Cine.shake, 0.6); }
  },
  drawLoose() {
    const R = RenderQueue, T = this.flyT;
    for (const f of this.FLY) {
      const g = clamp((T - f[8]) / 0.42, 0, 1), down = T >= 99 || this.crown > 0 ? 1 : 0, k = g * g, q = LAB.K[2] + 0.2 + (down ? 0.35 + f[5] : 0), hx = LAB.K[0] + Math.cos(f[9]) * q, hz = LAB.K[1] + Math.sin(f[9]) * q, hy = down ? (f[0] === 'cyl' ? f[5] : 0.02) : f[10];
      const jig = g >= 1 && !down ? (Math.random() - 0.5) * 0.03 : 0, x = lerp(f[1], hx, k) + jig, y = lerp(f[2], hy, k) + Math.sin(g * Math.PI) * 0.5, z = lerp(f[3], hz, k) + jig, a = -f[9] + Math.PI / 2;
      this.tint(R.trs(f[0], MAT.steel, x, y, z, lerp(f[4], a, k), down ? (f[0] === 'cyl' ? Math.PI / 2 : 0.04) : k * (f[0] === 'cyl' ? 0.4 : Math.PI / 2) + (g < 1 ? g * 7 : 0), down ? 0.1 : 0, f[5], f[6], f[7]), 1.1, 1.05, 1.0);
    }
  },
  // the dial on the console: how many thousand volts they are giving him
  // Source: [ASSUMED] an old instrument face, cream #e8dcc0, its danger band brick red #b5241a, ink #17110f
  dialFace() {
    if (this.dialA) return this.dialA;
    if (!Renderer.gl || !Gear.canvasQuad) return null;
    const cv = document.createElement('canvas'), N = 512; cv.width = cv.height = N; const c = cv.getContext('2d'), P = (v) => (-0.75 + v * 1.5) * Math.PI;
    c.translate(N / 2, N / 2); c.fillStyle = '#e8dcc0'; c.beginPath(); c.arc(0, 0, 250, 0, 7); c.fill();
    c.lineWidth = 30; c.strokeStyle = '#b5241a'; c.beginPath(); c.arc(0, 0, 214, P(0.75) - Math.PI / 2, P(1.12) - Math.PI / 2); c.stroke();
    c.strokeStyle = c.fillStyle = '#17110f'; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let i = 0; i <= 40; i += 2) { const a = P(i / 40 * 0.94), big = i % 10 === 0; c.lineWidth = big ? 8 : 4; c.beginPath(); c.moveTo(Math.sin(a) * 232, -Math.cos(a) * 232); c.lineTo(Math.sin(a) * (big ? 190 : 208), -Math.cos(a) * (big ? 190 : 208)); c.stroke(); if (big) { c.font = 'bold 54px Georgia, serif'; c.fillText(String(i), Math.sin(a) * 146, -Math.cos(a) * 146); } }
    c.font = 'bold 30px Georgia, serif'; c.fillText('kV', 0, -62); c.font = 'bold 21px Georgia, serif'; c.fillText('THOUSAND', 0, 60); c.fillText('VOLTS', 0, 84); c.font = '17px Georgia, serif'; c.fillText('Merriweather', 0, 176); c.fillText('Works', 0, 196);
    // yellowed, and a thumb's worth of dirt round the rim
    const g = c.createRadialGradient(0, 0, 120, 0, 0, 250); g.addColorStop(0, 'rgba(90,60,20,0)'); g.addColorStop(1, 'rgba(60,38,14,0.55)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 250, 0, 7); c.fill();
    const A = Gear.canvasQuad(cv, 'lab-dial', 0.5, true); A.materials[0].rough = 0.6; return (this.dialA = A);
  },
  drawDial() {
    const R = RenderQueue, x = 8.45, y = 1.66, z = -128.62, A = this.dialFace(), m = this.dm || (this.dm = M4.create());
    this.tint(R.trs('box', MAT.steel, x, 1.32, z + 0.06, 0, 0, 0, 0.07, 0.36, 0.05), 0.9, 0.9, 0.9);
    R.trs('cyl', MAT.paintMetal, x, y, z + 0.1, 0, -Math.PI / 2, 0, 0.29, 0.1, 0.29); this.tint(R.trs('torus', MAT.copper, x, y, z, 0, Math.PI / 2, 0, 0.285, 0.05, 0.285), 0.9, 0.75, 0.5);
    if (A) { M4.compose(m, x, y, z - 0.004, 0, 0, 0, 0.55, 0.55, 1); AssetQueue.push(A, m, false); }
    const v = this.kv + (this.volt > 0.6 ? (Math.random() - 0.5) * 0.05 : 0), th = (-0.75 + clamp(v, 0, 1.16) * 1.5) * Math.PI;
    V3.set(this.a, x + Math.sin(th) * 0.05, y - Math.cos(th) * 0.05, z - 0.02); V3.set(this.b, x - Math.sin(th) * 0.215, y + Math.cos(th) * 0.215, z - 0.02); this.tint(R.seg('cylLow', MAT.plastic, this.a, this.b, 0.0045), 0.6, 0.06, 0.05); this.tint(R.trs('sphereLow', MAT.steel, x, y, z - 0.02, 0, 0, 0, 0.018, 0.018, 0.012), 0.6, 0.6, 0.6);
  },

  // ADMIN > SCENES
  jump(k) {
    if (Game.stage !== LAB.S || !this.built) return false;
    Dialogue.clear(true); this.reset(); Monster.reset();
    if (k === 'booth') { __adminPose(-1.2, -141.6, 0.9); return true; }
    if (k === 'taken') { this.said.knock = true; __adminPose(-6.9, -145.5, Math.PI / 2); this.booth(); this.beat = 4; this.proto(-12.6, 0, -146, Math.PI / 2); Monster.hideBody = false; this.man.slump = 0; this.angK = ''; this.inRoom(0.016, -0.5, 1); Monster.snapLegs(); this.vent = this.ventTo = 1; this.angle(0.016, 'two'); return true; }
    this.gone(); this.st = 7; this.cellDoor = this.cellDoorTo = 1;
    if (k === 'fit') { this.finish(true); this.rs = 1; this.objective(); __adminPose(0, -140.5, 0); return true; }
    if (k === 'capsule') { this.objective(); __adminPose(8.4, -131.2, Math.PI); return true; }
    this.st = 9; this.ph = 'reach'; this.inside = true; this.card = 1; this.leaf = this.leafTo = 1; this.grate = 1;
    __adminPose(11.1, -130.6, Math.PI); this.proto(LAB.K[0], 0, LAB.K[1], Math.PI); this.overcharge();
    return true;
  },

  // ---------------------------------------------------------------- [E]
  use(use) {
    this.prompt = ''; this.target = null;
    if (Game.stage !== LAB.S || !this.built || !Game.isGameplay() || this.st >= 9) return;
    const eye = Player.eyePos, f = Renderer.camFwd, near = (p, r) => {
      const x = p[0] - eye[0], y = p[1] - eye[1], z = p[2] - eye[2], d = Math.hypot(x, y, z) || 1;
      return d < r && (x * f[0] + y * f[1] + z * f[2]) / d > 0.72;
    };
    const m = this.man; let act = null;
    if (this.st === 6 && eye[0] < -8.8 && near([LAB.drop[0], 0.05, LAB.drop[1]], 3.0)) act = ['[E] TAKE PREWITT\'S CARD', 'take'];
    else if (eye[0] < -8.6 && this.cellDoorTo === 0 && near([LAB.door[0] - 0.1, 1.1, LAB.door[1] + 0.6], 2.0)) act = ['[E] DRAW THE BOLTS', 'bolts'];
    if (!act && this.st >= 1 && near(LAB.slot, 2.3) && !this.card) act = this.st >= 7 ? ['[E] SWIPE PREWITT\'S CARD', 'card'] : ['THE CONSOLE WANTS A DIRECTOR\'S CARD', null];
    if (!act && this.st === 8 && this.leaf > 0.9 && near(LAB.bell, 1.9)) act = ['[E] RING THE SUPPER BELL', 'bell'];
    if (!act) return;
    this.prompt = act[0]; this.target = act[1];
    if (!use || !act[1]) return;
    if (act[1] === 'card') this.arm();
    else if (act[1] === 'bell') this.ring();
    else if (act[1] === 'take') this.pickCard();
    else if (act[1] === 'bolts') this.unbolt();
  },

  // ---------------------------------------------------------------- every frame
  update(dt) {
    if (Game.stage !== LAB.S || !this.built) return;
    const b = Player.body.pos, play = Game.isGameplay() && !Chapter.riding();
    if (this.q) this.tickQ(dt);
    if (this.again > 0 && --this.again === 0) { this.objective(); if (this.st === 6 && this.win && !this.win.broken) { this.win.cracks = 2; V3.set(this.win.hp, -8.44, 1.72, -145.42); } }
    this.leaf = this.leaf < this.leafTo ? Math.min(this.leafTo, this.leaf + dt * this.leafSp) : Math.max(this.leafTo, this.leaf - dt * this.leafSp);
    for (const c of this.cols) c.enabled = this.leaf < 0.55;
    this.air += (this.airTo - this.air) * Math.min(1, dt * 7); this.airCol.enabled = this.airTo > 0.5 && this.air > 0.3;
    this.cellDoor = damp(this.cellDoor, this.cellDoorTo, 3, dt); this.doorCol.enabled = this.cellDoor < 0.3;
    this.bellT += dt;
    if (this.gv > 0 && this.grate < 1) { this.gv += dt * 9.8; this.grate = Math.min(1, this.grate + this.gv * dt / 4.4); if (this.grate >= 1) sfx('crash', V3.set(this.a, LAB.hatch[0] - 1.6, 0.1, LAB.hatch[1])); }
    if (this.crown > 0 && this.crown < 1) this.crown = Math.min(1, this.crown + dt * 2.6);
    if (play && this.st === 0) {
      this.knock(dt);
      if (b[0] > -8.3 && b[0] < -2.9 && b[2] > -151.9 && b[2] < -140.1) this.booth();
    }
    if (this.tk === 1) this.takeScene(dt);
    this.lampTick(dt);
    if (this.st === 9 && this.ph !== 'took') this.trap(dt);
    if (this.st === 10) this.scene(dt);
    if (this.st < 9 && this.cap) { this.cap.base = this.st === 8 ? 2.2 : 0.9; }
    this.tickMan(dt);
    if (this.st === 11) {
      if (this.rs > 0 && this.rs < 7) this.unstable(dt);
      this.hurtT -= dt;
      if (this.hurtT <= 0) { this.hurtT = 0.7 + Math.random() * 2.2; V3.set(this.a, LAB.K[0] + (Math.random() - 0.5) * 3, 3.7, LAB.K[1] + (Math.random() - 0.5) * 3); Particles.burst(this.a, 5, Math.random() < 0.5 ? 'spark' : 'steam'); if (Math.random() < 0.4) sfx('cableArc', this.a); }
    }
  },
  // the lamp over him. While Oliver speaks it gutters and dims, rust sifts out of the vents and the pipes groan.
  // Once it has burst there is only what is left of the filament, spitting
  lampTick(dt) {
    const L = this.lamp; if (!L) return;
    const c = Dialogue.current, H = LAB.hole, his = this.tk === 1 && !this.burst && c && c.speaker === 'SPOOLWRIGHT', t = Game.time;
    if (c !== this.line) {
      this.line = c;
      if (his) { V3.set(this.g, H[0], 4.3, H[1]); sfx('pipeGroan', this.g); sfx('protoSub', this.g); sfx('servoWhine', this.g); this.flk = 0.9; this.dustT = 0; Cine.shake = Math.max(Cine.shake, 0.35); }
    }
    this.flk = Math.max(0, this.flk - dt);
    if (this.burst) {
      this.omenT -= dt; if (this.omenT <= 0) { this.omenT = 0.5 + Math.random() * 2.4; if (Lights.blackout < 0.1) { this.flk = 0.12 + Math.random() * 0.2; if (Math.random() < 0.4) sfx('cableArc', L.pos); } }
      L.base = 0.55 + 0.12 * Math.sin(t * 23) + (this.flk > 0 ? 1.5 * Math.random() : 0);
    } else {
      const v = Math.sin(t * 53) + Math.sin(t * 31 + 1) + Math.sin(t * 17.3 + 2) * 0.6;
      L.base = this.lampB * (this.flk > 0 ? (v > 0.2 ? 0.1 : 0.85) : his ? (v > 1.1 ? 0.16 : 0.55 + 0.08 * v) : 1);
      if (his) { this.dustT -= dt; if (this.dustT <= 0) { this.dustT = 0.3 + Math.random() * 0.4; const k = Math.floor(Math.random() * 3), V = LAB.vents[k]; V3.set(this.g, V[0] + (Math.random() - 0.5) * 0.8, 4.35, V[1] + (Math.random() - 0.5) * 0.8); Particles.burst(this.g, 5, 'debris'); } }
    }
    this.vent += (this.ventTo - this.vent) * Math.min(1, dt * 5);
    if (this.sackS === 3) { this.sackT += dt; if (this.sackT > 0.95) this.sackS = 4; }
    if (this.shoeT >= 0 && this.shoeT < 9) this.shoeT += dt;
    if (this.cardT >= 0 && this.cardT < 9) this.cardT += dt;
  },
  // Prewitt on the floor: he can only turn toward what he hears, late and never quite right
  tickMan(dt) {
    const m = this.man; if (m.mode === 'gone') return;
    const c = Dialogue.current, talk = c && c.speaker === 'PREWITT_SACK', his = c && c.speaker === 'SPOOLWRIGHT', t = Game.time;
    m.t += dt; m.jaw = damp(m.jaw, talk ? 0.35 + 0.65 * Math.abs(Math.sin(t * 9.5) * Math.sin(t * 3.7 + 1)) : 0, 16, dt);
    m.cough = Math.max(0, m.cough - dt * 0.55);
    // up and round toward the voice over him; dead ahead, proud, while he talks business
    m.hy = damp(m.hy, (his ? 0.7 * Math.sin(t * 0.8 + 1) : 0.16 * Math.sin(t * 0.7) * Math.sin(t * 0.33 + 1)) + m.shake * 0.42 * Math.sin(t * 6.2), m.shake > 0.3 ? 12 : 2.6, dt);
    m.hp = damp(m.hp, his ? 0.42 : m.slump < 0.3 ? 0.12 : 0, 3, dt);
  },

  // ---------------------------------------------------------------- drawing
  submit(vis) {
    if (!this.built) return;
    if (this.hurt()) this.burns();
    if (!vis[LAB.S]) return;
    this.drawCell(); this.drawCapsule(); this.drawLoose(); this.drawDial();
    if (this.man.mode !== 'gone' && Sculpt.ready('ex_shoe')) this.drawMan();
    this.drawVent(); this.drawArms(); this.drawLeft(); this.drawSmudge();
  },
  // the observation window, never once cleaned: hand prints, wiped arcs, grime in along the frame. A stipple of
  // dirt, so you still see through it (one sheet, laid three times along the pane)
  smudges() {
    if (this.smudge) return this.smudge;
    if (!Renderer.gl || typeof Gear === 'undefined' || !Gear.canvasQuad) return null;
    const W = 2100, H = 1350, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'), rn = (k) => { const q = Math.sin(k * 91.7 + 4.1) * 43758.5453; return q - Math.floor(q); }, S = 1.5;
    c.lineCap = 'round'; c.scale(S, S);
    // the dirt lies thick along the frame and thins toward the middle
    let w = W / S, h = H / S, g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(0,0,0,0.42)'); g.addColorStop(0.16, 'rgba(0,0,0,0.1)'); g.addColorStop(0.5, 'rgba(0,0,0,0.035)'); g.addColorStop(0.82, 'rgba(0,0,0,0.12)'); g.addColorStop(1, 'rgba(0,0,0,0.6)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    // somebody's sleeve, wiped round and round
    for (let i = 0; i < 9; i++) { c.strokeStyle = 'rgba(0,0,0,' + (0.05 + rn(i) * 0.08) + ')'; c.lineWidth = 26 + rn(i + 20) * 60; c.beginPath(); c.ellipse(w * (i % 2 ? 0.1 + 0.12 * rn(i + 40) : 0.78 + 0.12 * rn(i + 40)), h * (0.32 + 0.4 * rn(i + 60)), 90 + rn(i + 80) * 190, 60 + rn(i + 90) * 110, rn(i) * 3, rn(i + 7) * 6, rn(i + 7) * 6 + 1.4 + rn(i + 9) * 2.4); c.stroke(); }
    // hand prints, some of them dragged down (either side of each pane: its middle is what you watch him through)
    for (let i = 0; i < 7; i++) {
      const u = rn(i + 110), x = w * (u < 0.5 ? 0.04 + u * 0.44 : 0.74 + (u - 0.5) * 0.44), y = h * (0.36 + 0.34 * rn(i + 130)), k = 0.8 + rn(i + 150) * 0.35, dr = i % 3 === 0 ? 120 + rn(i) * 160 : 0;
      c.save(); c.translate(x, y); c.rotate((rn(i + 170) - 0.5) * 0.7); c.scale(i % 2 ? -k : k, k); c.fillStyle = c.strokeStyle = 'rgba(0,0,0,0.42)';
      c.beginPath(); c.ellipse(0, 22, 27, 30, 0, 0, 7); c.fill();
      for (let f = 0; f < 4; f++) { c.lineWidth = 13; c.beginPath(); c.moveTo((f - 1.5) * 16, -12); c.lineTo((f - 1.5) * 21, -44 - (f === 1 || f === 2 ? 14 : 0)); c.stroke(); }
      c.lineWidth = 14; c.beginPath(); c.moveTo(28, 16); c.lineTo(50, -6); c.stroke();
      if (dr) for (let f = 0; f < 4; f++) { c.strokeStyle = 'rgba(0,0,0,0.13)'; c.lineWidth = 12; c.beginPath(); c.moveTo((f - 1.5) * 20, -30); c.lineTo((f - 1.5) * 22 + 5, dr); c.stroke(); }
      c.restore();
    }
    for (let i = 0; i < 12; i++) { c.strokeStyle = 'rgba(0,0,0,0.16)'; c.lineWidth = 2 + rn(i + 200) * 3; const x = w * rn(i + 210); c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 4, h * (0.15 + 0.5 * rn(i + 230))); c.stroke(); }
    // the stipple: a fleck where the dirt is thicker than chance
    const im = c.getImageData(0, 0, W, H), D = im.data;
    for (let i = 0; i < W * H; i++) { const a = D[i * 4 + 3] / 255, on = Math.random() < a * a * 1.1 + a * 0.12, v = 120 + Math.random() * 60; D[i * 4] = v * 1.02; D[i * 4 + 1] = v; D[i * 4 + 2] = v * 0.9; D[i * 4 + 3] = on ? 255 : 0; }
    c.putImageData(im, 0, 0);
    const A = Gear.canvasQuad(cv, 'booth-smudge', 0.05, true); A.materials[0].rough = 0.95;
    return (this.smudge = A);
  },
  drawSmudge() {
    const b = this.win; if (!b || b.broken) return;
    const A = this.smudges(); if (!A) return;
    const w = b.h[2] * 2 / 3, m = this.sm || (this.sm = M4.create());
    for (let i = 0; i < 3; i++) { M4.compose(m, b.c[0] + b.h[0] + 0.006, b.c[1], b.c[2] + (i - 1) * w, -Math.PI / 2, 0, 0, i === 1 ? -w : w, b.h[1] * 2, 1); AssetQueue.push(A, m, false); }
  },
  // the vent over his chair: a black duct behind a grate, until the grate goes up out of sight
  drawVent() {
    const R = RenderQueue, H = LAB.hole, w = H[2] * 2;
    R.trs('box', MAT.screen, H[0], 4.492, H[1], 0, 0, 0, w, 0.012, w, false);
    for (const s of [-1, 1]) { R.trs('box', MAT.steel, H[0] + s * (H[2] + 0.04), 4.465, H[1], 0, 0, 0, 0.1, 0.07, w + 0.18); R.trs('box', MAT.steel, H[0], 4.465, H[1] + s * (H[2] + 0.04), 0, 0, 0, w, 0.07, 0.1); }
    if (this.vent > 0.96) return;
    const o = this.vent * w * 0.96;
    for (let i = -4; i <= 4; i++) { const x = H[0] + i / 4.4 * H[2] - o; if (x > H[0] - H[2]) R.trs('box', MAT.grating, x, 4.47, H[1], 0, 0, 0.5, 0.05, 0.014, w, false); }
  },
  // Oliver, out of the vent: only ever his arms. Each is a hydraulic limb as thick as a man's leg: an oily steel
  // barrel and its chrome ram, wet red muscle strung inside a frame of rails, red wire looping back up into the
  // dark, and a claw of five steel talons
  drawArms() {
    if (this.tk !== 1) return;
    if (this.aR) this.claw(this.aR, 1); if (this.aL) this.claw(this.aL, -1);
  },
  CL: null,
  claw(q, s) {
    const R = RenderQueue, H = LAB.hole, t = Game.time, V = this.CL || (this.CL = Array.from({ length: 10 }, () => V3.create())), [A, E, W, D, U, N, a, b, c, d] = V, near = this.beat === 7;
    const OIL = [0.62, 0.56, 0.5], CHR = [2.5, 2.4, 2.3], RED = [4.2, 0.5, 0.45];
    const rod = (m, p, o, r, k, mt) => this.tint(R.seg(m, mt || MAT.steel, p, o, r), k[0], k[1], k[2]), ball = (p, r, k, mt) => this.tint(R.trs('sphere', mt || MAT.steel, p[0], p[1], p[2], 0, 0, 0, r, r, r), k[0], k[1], k[2]);
    V3.set(W, q[0], q[1], q[2]); V3.set(D, q[3] - q[0], q[4] - q[1], q[5] - q[2]); V3.normalize(D, D);
    // shoulder up inside the duct, the elbow thrown out to the side and up
    if (near) V3.set(A, W[0] - 1.6, 4.4, W[2] + 0.3); else V3.set(A, H[0] - 0.12, 4.95, H[1] + s * 0.32);
    V3.lerp(E, A, W, 0.5); const span = V3.dist(A, W), bend = Math.sqrt(Math.max(0.02, 1.75 * 1.75 - span * span / 4)) * 0.55; E[2] += s * bend * 0.8; E[0] -= bend * 0.25; E[1] += bend * 0.2;
    // the upper half: barrel, collar, ram; the lower half: two rails with the muscle between them
    V3.lerp(a, A, E, 0.62); rod('cyl', A, a, 0.105, OIL); this.tint(R.trs('sphere', MAT.steel, a[0], a[1], a[2], 0, 0, 0, 0.125, 0.07, 0.125), 0.9, 0.82, 0.74); rod('cyl', a, E, 0.052, CHR); ball(E, 0.13, [0.8, 0.74, 0.68]); ball(E, 0.09, [1.5, 1.2, 0.8], MAT.copper);
    V3.sub(b, W, E); const lx = -b[2], lz = b[0], ll = Math.hypot(lx, lz) || 1, nx = lx / ll, nz = lz / ll;
    const on = (o, P, Q, k, side, y) => V3.set(o, P[0] + (Q[0] - P[0]) * k + nx * side, P[1] + (Q[1] - P[1]) * k + y, P[2] + (Q[2] - P[2]) * k + nz * side);
    for (const e of [-1, 1]) {
      on(a, E, W, 0.03, e * 0.1, 0); on(b, E, W, 0.95, e * 0.08, 0); rod('cyl', a, b, 0.026, [1.0, 0.92, 0.84]);
      on(a, E, W, 0.08, e * 0.05, 0.1); on(b, E, W, 0.55, e * 0.055, 0.115); on(c, E, W, 0.94, e * 0.045, 0.08); rod('cyl', a, b, 0.038, OIL); rod('cylLow', b, c, 0.018, CHR); ball(b, 0.046, [0.85, 0.8, 0.74]);
    }
    for (const k of [0.3, 0.66]) { on(a, E, W, k, -0.11, 0.02); on(b, E, W, k, 0.11, 0.02); rod('cylLow', a, b, 0.02, OIL); }
    for (let i = 0; i < 6; i++) {
      const pull = 0.5 + 0.5 * Math.sin(t * 1.9 + i * 1.3 + s), up = i > 2, P = up ? A : E, Q = up ? E : W, e = ((i % 3) - 1) * (up ? 0.1 : 0.045), y = up ? -0.09 : -0.035 - (i % 2) * 0.03, r = 0.03 + pull * 0.012;
      on(a, P, Q, up ? 0.3 : 0.05, e * 0.8, y * 0.6); on(b, P, Q, 0.55, e * 1.25, y * (1.1 + pull * 0.3)); on(c, P, Q, 0.97, e * 0.4, y * 0.3);
      rod('cylLow', a, b, r, [3.0, 0.5, 0.42], MAT.rubber); rod('cylLow', b, c, r * 0.85, [2.6, 0.42, 0.36], MAT.rubber); ball(b, r * 1.12, [3.3, 0.6, 0.5], MAT.rubber);
    }
    // the wires
    for (let i = 0; i < 4; i++) {
      const sw = Math.sin(t * 1.3 + i * 2 + s) * 0.05; if (near) break;
      V3.set(a, H[0] + 0.4 - i * 0.22, 4.55, H[1] + s * (0.2 + i * 0.13)); V3.lerp(c, E, W, 0.12 + i * 0.26); V3.lerp(b, a, c, 0.5); b[1] -= 0.4 + i * 0.12; b[2] += s * (0.12 + i * 0.05) + sw; b[0] += sw * 0.7;
      rod('cylLow', a, b, 0.015, RED, MAT.rubber); rod('cylLow', b, c, 0.015, RED, MAT.rubber); ball(b, 0.015, RED, MAT.rubber);
    }
    // the claw: a bolted hub, five talons round it in two bones each. g: 0 thrown wide, 1 shut to a point
    const g = q[6]; if (Math.abs(D[1]) > 0.97) V3.set(U, 1, 0, 0); else V3.set(U, 0, 1, 0); V3.cross(N, D, U); V3.normalize(N, N); V3.cross(U, N, D);
    V3.addScaled(a, W, D, -0.12); V3.addScaled(b, W, D, 0.05); rod('cyl', a, b, 0.088, [0.95, 0.87, 0.78]); ball(b, 0.1, OIL); ball(W, 0.115, [0.72, 0.66, 0.6]);
    const talk = Dialogue.current && Dialogue.current.speaker === 'SPOOLWRIGHT' ? 1 : 0;
    for (let i = 0; i < 5; i++) {
      const an = i / 5 * Math.PI * 2 + 0.3, ca = Math.cos(an), sa = Math.sin(an), work = Math.max(0, Math.sin(t * (1.3 + talk * 3) - i * 1.1 + s)) ** 5 * (0.1 + talk * 0.12), w1 = lerp(0.95, 0.3, g) - work, w2 = lerp(0.35, -0.28, g) - work * 2;
      const out = (o, p, ang, l) => { const cc = Math.cos(ang) * l, ss = Math.sin(ang) * l; return V3.set(o, p[0] + D[0] * cc + (N[0] * ca + U[0] * sa) * ss, p[1] + D[1] * cc + (N[1] * ca + U[1] * sa) * ss, p[2] + D[2] * cc + (N[2] * ca + U[2] * sa) * ss); };
      out(a, W, 0.9, 0.12); out(b, a, w1, 0.36); out(c, b, w2, 0.46);
      ball(a, 0.052, [1.3, 1.2, 1.1]); rod('cyl', a, b, 0.034, [1.2, 1.1, 1.0]); ball(b, 0.045, [1.7, 1.55, 1.4]); rod('cone', b, c, 0.036, [1.9, 1.75, 1.6]);
      // (its little ram, along the back)
      out(d, W, 1.25, 0.15); V3.lerp(b, a, b, 0.72); b[0] += (N[0] * ca + U[0] * sa) * 0.035; b[1] += (N[1] * ca + U[1] * sa) * 0.035; b[2] += (N[2] * ca + U[2] * sa) * 0.035; rod('cylLow', d, b, 0.013, CHR);
    }
  },
  // what he leaves: the sack, a shoe, the card
  drawLeft() {
    const R = RenderQueue, H = LAB.hole, C = LAB.drop;
    if (this.sackS === 3) {
      const f = clamp(this.sackT / 0.95, 0, 1), d = f * f;
      Sack.draw(null, lerp(H[0], C[0] + 0.42, f) + Math.sin(f * 7) * 0.09, lerp(4.4, 0.045, d), lerp(H[1], C[1] - 0.62, f), lerp(-1.6, 0.9, f), lerp(0.2, Math.PI / 2, d), Math.sin(f * 9) * 0.3 * (1 - f) + 0.06, 1, 1.08, lerp(0.7, 0.34, f), false);
    } else if (this.sackS === 4) Sack.draw(null, C[0] + 0.42, 0.045, C[1] - 0.62, 0.9, Math.PI / 2, 0.06, 1.08, 1, 0.34, false);
    if (this.shoeT >= 0) {
      const f = clamp(this.shoeT / 0.62, 0, 1), it = R.push('ex_shoe', MAT.rubber);
      if (it) M4.compose(it.model, lerp(C[0] + 0.25, C[0] + 0.95, f), 0.046 + f * (1 - f) * 0.7, lerp(C[1] + 0.2, C[1] + 0.62, f), 0.7 + f * 1.2, f * 6.1 * (1 - f), f * 1.45, 1, 1, 1);
    }
    if (this.cardT >= 0 && this.st < 7) {
      const f = clamp(this.cardT / 1.1, 0, 1), y = lerp(4.3, 0.02, f), x = C[0] + 0.2 + Math.sin(f * 11) * 0.22 * (1 - f), z = C[1] + Math.cos(f * 9) * 0.2 * (1 - f), ro = Math.sin(f * 13) * 0.9 * (1 - f), yw = 0.5 + (1 - f) * 5;
      const c = Math.cos(yw), s = Math.sin(yw), up = Math.cos(ro);
      this.tint(R.trs('box', MAT.plastic, x, y, z, yw, 0, ro, 0.086, 0.004, 0.056), 0.95, 0.9, 0.8);
      this.glow(this.tint(R.trs('box', MAT.toyMint, x - 0.029 * c, y + 0.0025 * up, z + 0.029 * s, yw, 0, ro, 0.02, 0.003, 0.05, false), 1, 1, 1), 0, 0.05 + 0.05 * Math.sin(Game.time * 3), 0.03);
      R.trs('box', MAT.screen, x + 0.012 * c, y + 0.0025 * up, z - 0.012 * s, yw, 0, ro, 0.026, 0.003, 0.032, false);
    }
    // (and under the hatch the capsule room's grate comes out of, his glasses)
    if (this.grate >= 1 && this.st >= 9) { const it = R.push('ex_specs', MAT.copper); if (it) { M4.compose(it.model, LAB.hatch[0] + 0.55, 0.012, LAB.hatch[1] + 1.05, 0.6, Math.PI / 2 - 0.12, 0, 1.05, 1.05, 1.05); this.tint(it, 1.1, 0.95, 0.6); } }
  },
  tint(it, r, g, b) { if (it) { it.tint[0] = r; it.tint[1] = g; it.tint[2] = b; } return it; },
  glow(it, r, g, b) { if (it) { it.emis[0] = r; it.emis[1] = g; it.emis[2] = b; } return it; },
  // the damage he carries: current still crawling over him, smoke off his shoulders
  burns() {
    const M = Monster; if (!M.active || !M.visible || M.hideBody) return;
    const r = Math.random;
    const fit = this.fit; if (fit > 0.3) for (let i = 0; i < 1 + fit * 3; i++) { if (r() > 0.5) continue; const s = r() < 0.5 ? 1 : -1; M.bodyPoint(this.a, s * r() * 0.6, 1.0 + r() * 2.0 + (M.riseNow || 0), -0.7 + r() * 0.7); M.bodyPoint(this.b, s * (0.8 + r() * 1.6), r() < 0.6 ? 0.05 : 2.6 * r(), -1.2 + r() * 2.2); Reactor.arc(this.a, this.b, 7, 0.3, 0.8 + r() * fit); }
    for (let i = 0; i < 3; i++) {
      if (r() > 0.34 + fit * 0.3) continue;
      const s = r() < 0.7 ? 1 : -1, y = 1.4 + r() * 1.6;
      M.bodyPoint(this.a, s * (0.2 + r() * 0.35), y + (M.riseNow || 0), -0.65 + r() * 0.5); M.bodyPoint(this.b, s * (0.15 + r() * 0.5), y + (r() - 0.3) * 0.7 + (M.riseNow || 0), -0.65 + r() * 0.6);
      Reactor.arc(this.a, this.b, 5, 0.12, 0.5 + r() * 0.8);
    }
    const n = Game.time; if (n - (this.smokeT || 0) > 0.22 || n < (this.smokeT || 0)) { this.smokeT = n; M.bodyPoint(this.a, (r() - 0.5) * 0.7, 2.5 + (M.riseNow || 0), -0.3); Particles.burst(this.a, 2, r() < 0.2 ? 'spark' : 'steam'); }
  },
  drawCell() {
    const R = RenderQueue, D = LAB.door, th = this.cellDoor * 1.75, w = D[2], dx = Math.sin(th), dz = Math.cos(th), nx = Math.cos(th), nz = -Math.sin(th), yaw = th - Math.PI / 2;
    const at = (o, s, y, n) => V3.set(o, D[0] + dx * s + nx * n, y, D[1] + dz * s + nz * n);
    // the cell door: riveted steel, a slit of a window, two bolts on the cell side
    at(this.a, w / 2, 1.1, 0); R.trs('box', MAT.paintMetal, this.a[0], this.a[1], this.a[2], yaw, 0, 0, w - 0.02, 2.18, 0.07);
    for (const n of [-0.04, 0.04]) {
      for (const [y, h] of [[0.12, 0.2], [2.08, 0.16], [1.1, 0.12]]) { at(this.a, w / 2, y, n); this.tint(R.trs('box', MAT.steel, this.a[0], this.a[1], this.a[2], yaw, 0, 0, w - 0.04, h, 0.02), 1.6, 1.6, 1.6); }
      at(this.a, w / 2, 1.62, n); R.trs('box', MAT.screen, this.a[0], this.a[1], this.a[2], yaw, 0, 0, 0.42, 0.12, 0.012);
    }
    for (const y of [0.7, 1.35]) { at(this.a, w * 0.62, y, -0.07); at(this.b, w * (this.cellDoorTo ? 0.86 : 1.02), y, -0.07); R.seg('cylLow', MAT.chrome, this.a, this.b, 0.016); }
    // the lamp's bulb: a long halogen tube in its reflector, or two stubs and its glass on the floor
    const L = this.lamp.current || 0, C = LAB.lampAt, col = this.lamp.color, y = 2.52;
    if (!this.burst) this.glow(R.trs('cylLow', MAT.plastic, C[0], y, C[1] - 0.12, 0, Math.PI / 2, 0, 0.026, 0.24, 0.026, false), L * 2.2 * col[0], L * 2.2 * col[1], L * 2.2 * col[2]);
    else {
      for (const k of [-1, 1]) this.glow(R.trs('sphereLow', MAT.plastic, C[0], y, C[1] + k * 0.1, 0, 0, 0, 0.02, 0.016, 0.03, false), L * 2.4, L * 1.1, L * 0.4);
      for (let i = 0; i < 9; i++) { const q = Math.sin(i * 12.9) * 0.5, w = Math.sin(i * 7.7 + 1) * 0.55; this.tint(R.trs('box', MAT.plastic, C[0] + q, 0.022, C[1] + w, i * 1.3, 0.1, 0.12, 0.05 + 0.02 * (i % 3), 0.003, 0.03, false), 0.5, 0.55, 0.55); }
    }
  },
  drawCapsule() {
    const R = RenderQueue, [KX, KZ, KR] = LAB.K, r = KR + 0.09, A = LAB.gap, bust = this.crown;
    // the two leaves: four bars each on three curved rails, sliding round the ring
    for (const s of [-1, 1]) {
      const off = s * this.leaf * (A + 0.02), blown = bust > 0 && s < 0 ? bust : 0;
      const pt = (o, u, y) => { const a = -Math.PI / 2 + s * u * A + off, lean = blown * (0.12 + y * 0.13), rr = r + lean; return V3.set(o, KX + Math.cos(a) * rr, y * (1 - blown * 0.03), KZ + Math.sin(a) * rr); };
      for (let i = 0; i < 5; i++) { const u = 0.03 + i / 4 * 0.97; pt(this.a, u, 0.12); pt(this.b, u + (blown ? Math.sin(i * 2.3) * 0.06 : 0), 3.85); const it = R.seg('cylLow', MAT.steel, this.a, this.b, i === 0 ? 0.042 : 0.028); if (blown) this.tint(it, 0.5, 0.42, 0.38); }
      for (const y of [0.16, 1.5, 2.75, 3.8]) for (let i = 0; i < 4; i++) { pt(this.a, 0.03 + i / 4 * 0.97, y); pt(this.b, 0.03 + (i + 1) / 4 * 0.97, y); R.seg('cylLow', MAT.steel, this.a, this.b, 0.034); }
    }
    // the crown of coils: a painted drum, copper windings under it, insulators; after, it hangs by its cables
    const e = bust * bust * (3 - 2 * bust), roll = e * 0.2, pit = e * -0.13, y0 = 3.95 - e * 0.28, hot = this.hot || 0, live = this.st === 8 || this.st === 9 ? 0.25 : this.st === 10 && !bust ? 1 : 0;
    let it = R.trs('cyl', MAT.paintMetal, KX, y0, KZ, 0, pit, roll, KR + 0.28, 0.35, KR + 0.28); if (e > 0) this.tint(it, 0.3, 0.26, 0.24); this.glow(it, hot * 1.4, hot * 1.0, hot * 0.7);
    it = R.trs('cyl', MAT.hazard, KX, y0 + 0.12, KZ, 0, pit, roll, KR + 0.29, 0.07, KR + 0.29, false); if (e > 0) this.tint(it, 0.25, 0.2, 0.15);
    // the plate the coils hang from, baked black
    this.tint(R.trs('cyl', MAT.burnt, KX, y0 - 0.012, KZ, 0, pit, roll, KR + 0.24, 0.02, KR + 0.24, false), 0.5, 0.45, 0.42);
    for (const [q, w] of [[KR - 0.25, 0.16], [KR - 0.75, 0.15], [KR - 1.25, 0.14]]) {
      it = R.trs('torus', MAT.rustIron, KX, y0 - 0.03, KZ, 0, pit, roll, q, w * 2.2, q, false);
      if (e > 0) this.tint(it, 0.35, 0.3, 0.28); else { const v = live * (0.25 + 0.75 * this.volt) * (0.7 + 0.3 * Math.random()); this.tint(it, 1.5, 0.85, 0.5); this.glow(it, 0.04 * v + hot * 5, 0.09 * v + hot * 4, 0.18 * v + hot * 3); }
    }
    if (bust > 0) for (const [a, l] of [[0.9, 1.5], [2.6, 0.9], [4.4, 1.9]]) {
      V3.set(this.a, KX + Math.cos(a) * 1.3, y0, KZ + Math.sin(a) * 1.3); V3.set(this.b, this.a[0] + Math.sin(Game.time * 1.3 + a) * 0.08, y0 - l * e, this.a[2] + Math.cos(Game.time * 1.1 + a) * 0.06); R.seg('cylLow', MAT.cable, this.a, this.b, 0.03);
      if (Math.random() < 0.05) { V3.set(this.d, this.b[0] + (Math.random() - 0.5) * 0.5, this.b[1] - Math.random() * 0.4, this.b[2] + (Math.random() - 0.5) * 0.5); Reactor.arc(this.b, this.d, 4, 0.1, 1); }
    }
    // the current
    if (this.st === 10 && !bust) {
      const n = 1 + Math.round(this.volt * 8), M = Monster;
      for (let i = 0; i < n; i++) {
        const a = Math.random() * 6.283, q = Math.random() * KR * 0.8; V3.set(this.a, KX + Math.cos(a) * q, 3.9, KZ + Math.sin(a) * q);
        if (i % 3 === 0) V3.set(this.b, KX + Math.cos(a) * KR, 0.8 + Math.random() * 2.2, KZ + Math.sin(a) * KR);
        else M.bodyPoint(this.b, (Math.random() - 0.5) * 0.9, 1.2 + Math.random() * 2.1, -0.7 + Math.random() * 1.1);
        Reactor.arc(this.a, this.b, 7, 0.3, 0.9 + Math.random());
      }
    } else if (live && Math.random() < 0.06) { const a = Math.random() * 6.283; V3.set(this.a, KX + Math.cos(a) * 1.7, 3.9, KZ + Math.sin(a) * 1.7); V3.set(this.b, KX + Math.cos(a) * KR, 3.4, KZ + Math.sin(a) * KR); Reactor.arc(this.a, this.b, 4, 0.12, 0.6); }
    // the supper bell: brass, on a bracket, a frayed cord from its clapper
    const B = LAB.bell, sw = this.bellT < 2.6 ? Math.sin(this.bellT * 15) * 0.55 * Math.exp(-this.bellT * 1.3) : 0, bx = B[0], by = B[1] + 0.2, bz = B[2];
    V3.set(this.a, bx + 0.16, by + 0.06, bz + 0.1); V3.set(this.b, bx, by + 0.06, bz); R.seg('cylLow', MAT.steel, this.a, this.b, 0.014);
    const pb = (o, d) => V3.set(o, bx + Math.sin(sw) * d * 0.85, by + 0.05 - Math.cos(sw) * d, bz + Math.sin(sw) * d * 0.5);
    const br = [1.55, 1.15, 0.5];
    pb(this.a, 0.0); pb(this.b, 0.06); R.seg('cylLow', MAT.steel, this.a, this.b, 0.008);
    pb(this.a, 0.13); this.tint(R.trs('sphere', MAT.copper, this.a[0], this.a[1], this.a[2], 0, 0, sw, 0.062, 0.075, 0.062), ...br);
    pb(this.a, 0.12); pb(this.b, 0.225); this.tint(R.seg('cyl', MAT.copper, this.a, this.b, 0.064), ...br);
    pb(this.a, 0.225); this.tint(R.trs('torus', MAT.copper, this.a[0], this.a[1], this.a[2], 0, 0, sw, 0.07, 0.07, 0.07), ...br);
    pb(this.a, 0.25); this.tint(R.trs('sphereLow', MAT.steel, this.a[0], this.a[1], this.a[2], 0, 0, 0, 0.02, 0.02, 0.02), 1.5, 1.5, 1.5); V3.set(this.b, this.a[0], this.a[1] - 0.17, this.a[2]); this.tint(R.seg('cylLow', MAT.wood, this.a, this.b, 0.007), 1.4, 1.2, 0.9);
    // the card slot; the two lamps over the lever: amber while it is empty, green when he is in it
    const S = LAB.slot; R.trs('box', MAT.steel, S[0], S[1], S[2] + 0.02, 0, 0, 0, 0.2, 0.17, 0.05); R.trs('box', MAT.screen, S[0], S[1] + 0.02, S[2] - 0.006, 0, 0, 0, 0.12, 0.012, 0.006, false);
    if (this.card) this.tint(R.trs('box', MAT.plastic, S[0], S[1] + 0.05, S[2] - 0.01, 0, 0.12, 0, 0.085, 0.07, 0.004), 0.9, 0.85, 0.75);
    this.glow(this.tint(R.trs('sphereLow', MAT.plastic, S[0] + 0.07, S[1] - 0.05, S[2] - 0.006, 0, 0, 0, 0.01, 0.01, 0.01, false), 0.3, 0.3, 0.3), this.card ? 0.1 : 3, this.card ? 3 : 0.2, 0.2);
    const l = LAB.lever, armed = this.st === 8 || this.st === 9 || this.st === 10, blink = Math.sin(Game.time * 14) > 0;
    R.trs('box', MAT.steel, l[0], 2.06, l[2] - 0.02, 0, 0, 0, 0.62, 0.3, 0.06);
    this.glow(this.tint(R.trs('sphere', MAT.plastic, l[0] - 0.15, 2.06, l[2] - 0.06, 0, 0, 0, 0.075, 0.075, 0.05, false), 0.5, 0.3, 0.1), armed && !this.inside ? 3.4 : 0.05, armed && !this.inside ? 1.5 : 0.03, 0.05);
    this.glow(this.tint(R.trs('sphere', MAT.plastic, l[0] + 0.15, 2.06, l[2] - 0.06, 0, 0, 0, 0.075, 0.075, 0.05, false), 0.1, 0.45, 0.15), 0.1, this.inside ? (blink ? 5 : 2) : 0.05, this.inside ? (blink ? 0.9 : 0.35) : 0.03);
    // the hatch in the ceiling: a dark duct, a steel frame, and the grate (down on the floor once he is through it)
    const H = LAB.hatch, w = H[2] * 2; R.trs('box', MAT.screen, H[0], 4.49, H[1], 0, 0, 0, w, 0.012, w, false);
    for (const s of [-1, 1]) { R.trs('box', MAT.steel, H[0] + s * (H[2] + 0.05), 4.46, H[1], 0, 0, 0, 0.12, 0.08, w + 0.22); R.trs('box', MAT.steel, H[0], 4.46, H[1] + s * (H[2] + 0.05), 0, 0, 0, w, 0.08, 0.12); }
    const g = this.grate, gx = H[0] - g * 2.35, gy = 4.45 - g * 4.4 + Math.sin(g * Math.PI) * 0.2, gz = H[1] - g * 0.35, gr = g * 0.12, gyaw = g * 0.5, c = Math.cos(gyaw), sn = Math.sin(gyaw);
    for (let i = -4; i <= 4; i++) { const u = i / 4 * H[2]; R.trs('box', MAT.grating, gx + u * c, gy + u * gr, gz - u * sn, gyaw, 0, 0, 0.03, 0.05, w, false); }
    for (const q of [-0.6, 0, 0.6]) R.trs('box', MAT.grating, gx + q * sn, gy, gz + q * c, gyaw, 0, 0, w, 0.03, 0.03, false);
    // your flashlight on the floor, still burning
    if (this.torch && this.torch.base > 0) { V3.set(this.a, 11.12, 0.05, -135.78); V3.set(this.b, 10.94, 0.045, -135.88); R.seg('cyl', MAT.steel, this.a, this.b, 0.028); V3.set(this.a, 10.9, 0.05, -135.9); R.seg('cyl', MAT.steel, this.b, this.a, 0.042); it = R.trs('sphereLow', MAT.lens, 10.89, 0.05, -135.905, 0, 0, 0, 0.034, 0.034, 0.034, false); this.glow(it, 4, 3.6, 3); }
    // the airlock's inner shutter
    if (this.air > 0.01) { const Q = LAB.air, y = 2.4 * (1 - this.air), zc = (Q[1] + Q[2]) / 2, zw = Q[2] - Q[1]; for (let i = 0; i < 8; i++) { const yy = y + 0.15 + i * 0.3; if (yy < 2.45) R.trs('box', i === 0 ? MAT.hazard : MAT.steel, Q[0], yy, zc, 0, 0, 0, 0.07 + (i % 2) * 0.02, 0.29, zw); } }
  },

  // ---------------------------------------------------------------- PREWITT, posed every frame
  // a point in his own frame (x to his right, y up from the floor, z behind him)
  lp(o, x, y, z) { const m = this.man, c = Math.cos(m.yaw), s = Math.sin(m.yaw); return V3.set(o, m.x + x * c + z * s, y + (m.y || 0), m.z - x * s + z * c); },
  // the joint between a and b for bones of length la and lb, bent toward pole p (a direction)
  joint(o, a, b, la, lb, p) {
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], d = Math.min(Math.hypot(dx, dy, dz), la + lb - 0.002) || 0.01, l = Math.hypot(dx, dy, dz) || 1, ux = dx / l, uy = dy / l, uz = dz / l;
    const k = (la * la - lb * lb + d * d) / (2 * d), h = Math.sqrt(Math.max(0, la * la - k * k)), pd = p[0] * ux + p[1] * uy + p[2] * uz;
    let qx = p[0] - ux * pd, qy = p[1] - uy * pd, qz = p[2] - uz * pd; const ql = Math.hypot(qx, qy, qz) || 1;
    return V3.set(o, a[0] + ux * k + qx / ql * h, a[1] + uy * k + qy / ql * h, a[2] + uz * k + qz / ql * h);
  },
  // a sculpted bone from a toward b, its +z side turned toward direction z
  bone(name, a, b, z, sc) {
    const it = RenderQueue.push(name, MAT.vest); if (!it) return null;
    const X = this.X, Y = this.Y, Z = this.Z, m = it.model, k = sc || 1;
    V3.sub(Y, b, a); V3.normalize(Y, Y); V3.cross(X, Y, z); V3.normalize(X, X); V3.cross(Z, X, Y);
    m[0] = X[0] * k; m[1] = X[1] * k; m[2] = X[2] * k; m[3] = 0; m[4] = Y[0] * k; m[5] = Y[1] * k; m[6] = Y[2] * k; m[7] = 0; m[8] = Z[0] * k; m[9] = Z[1] * k; m[10] = Z[2] * k; m[11] = 0; m[12] = a[0]; m[13] = a[1]; m[14] = a[2]; m[15] = 1;
    return it;
  },
  // cross-legged on the concrete, his tied wrists in his lap, hanging forward over them (slump); on his back with
  // everything kicking once the claws have put him there (tip)
  drawMan() {
    const m = this.man, R = RenderQueue, t = Game.time, tip = m.tip * m.tip * (3 - 2 * m.tip), sh = m.fear * 0.004;
    const SKIN = [0.66, 0.42, 0.315], tr = () => (Math.random() - 0.5) * sh, c = Math.cos(m.yaw), sn = Math.sin(m.yaw);
    // hips, spine
    const br = Math.sin(t * (1.6 + m.fear * 2.4)) * 0.006, hipY = 0.13, ck = m.cough * Math.abs(Math.sin(t * 13)) * 0.16;
    const lean = lerp(-0.05 - 0.6 * m.slump - ck + Math.sin(t * 0.8) * 0.02, m.hang ? Math.sin(t * 6.1) * 0.16 : 1.42 + Math.sin(t * 9.3) * 0.1, tip), cl = Math.cos(lean), sl = Math.sin(lean), tw = tip * Math.sin(t * 7.7) * 0.16;
    const tp = (o, x, y, z) => { const y1 = y * cl - z * sl, z1 = y * sl + z * cl; return this.lp(o, x, hipY + y1, z1); };
    this.lp(this.P, 0, hipY, 0);
    let it = R.push('ex_torso', MAT.vest); if (it) M4.compose(it.model, this.P[0] + tr(), this.P[1], this.P[2] + tr(), m.yaw + tw, lean, tw * 0.4, 1, 1, 1);
    // the head, in its sack (only his neck shows, and nothing may come through the cloth): it hangs when he slumps
    const H = tp(this.a, 0, 0.652 + br, -0.012 - 0.03 * m.slump), hy = m.yaw + m.hy * (1 - tip) + tip * Math.sin(t * 8.1) * 0.5, hp = lerp(m.hp - 0.62 * Math.max(0, m.slump) - ck * 1.4 + m.jaw * 0.03, m.hang ? 0.25 + Math.sin(t * 9.7) * 0.25 : 1.0 + Math.sin(t * 10.7) * 0.2, tip), hr = Math.sin(t * 0.8) * 0.04 + m.slump * 0.1 + (m.fear > 0.6 ? tr() * 6 : 0);
    const M = this.hm || (this.hm = M4.create()); M4.compose(M, H[0] + tr(), H[1], H[2] + tr(), hy, hp, hr, 1, 1, 1);
    const q = R.push('ex_head', MAT.plastic); if (q) { M4.compose(this.tm || (this.tm = M4.create()), 0, 0, 0.0032, 0, 0, 0, 0.84, 1, 0.84); M4.multiply(q.model, M, this.tm); this.tint(q, SKIN[0], SKIN[1], SKIN[2]); }
    // it draws in and out with his breath and flaps when he shouts
    const bz = Math.sin(t * (2.2 + m.fear * 3.4)) * (0.018 + m.fear * 0.016) - m.jaw * 0.05;
    Sack.draw(M, 0, 0, 0, 0, 0, 0, 1 - bz * 0.35, 1, 1 + bz, true);
    // his card, clipped to his breast pocket
    if (m.card) {
      tp(this.b, -0.092, 0.29, -0.121); this.tint(R.trs('box', MAT.plastic, this.b[0], this.b[1], this.b[2], m.yaw + 0.2, lean, 0, 0.055, 0.075, 0.004), 0.95, 0.9, 0.8);
      tp(this.c, -0.0925, 0.312, -0.1235); R.trs('box', MAT.toyMint, this.c[0], this.c[1], this.c[2], m.yaw + 0.2, lean, 0, 0.05, 0.016, 0.004, false);
      tp(this.c, -0.1025, 0.282, -0.1225); R.trs('box', MAT.screen, this.c[0], this.c[1], this.c[2], m.yaw + 0.2, lean, 0, 0.022, 0.028, 0.004, false);
    }
    // arms: the wrists roped together in his lap; or loose, clawing at the floor he is dragged over
    const W0 = this.wr || (this.wr = [V3.create(), V3.create()]);
    for (const i of [0, 1]) {
      const s = i ? 1 : -1, A = tp(this.a, s * 0.172, 0.445, 0.02), W = this.b, k = m.tied ? 0 : tip, ph = t * 11 + i * 2.3;
      this.lp(W, s * 0.04, 0.215 + 0.03 * (1 - m.slump) + br * 2 + Math.abs(tr()) * 2, -0.25 - 0.02 * m.slump);
      if (k > 0) { const w0 = W[0], w1 = W[1], w2 = W[2], up = Math.max(0, Math.sin(ph)); if (m.hang) this.lp(W, s * (0.2 + 0.05 * Math.cos(ph)), 0.86 + 0.08 * up, 0.12 - 0.06 * Math.cos(ph)); else this.lp(W, s * (0.36 + 0.06 * Math.cos(ph)), 0.05 + 0.34 * up, 0.12 - 0.2 * Math.cos(ph)); W[0] = lerp(w0, W[0], k); W[1] = lerp(w1, W[1], k); W[2] = lerp(w2, W[2], k); }
      V3.copy(W0[i], W);
      // pole: elbows out and back, up off the floor when he is on his back
      V3.set(this.d, s * 0.9 * c + 0.5 * sn, lerp(-0.45, 0.8, k), -s * 0.9 * sn + 0.5 * c);
      const E = this.joint(this.c, A, W, 0.275, 0.255, this.d); V3.set(this.f, sn, 0, c);
      this.bone('ex_uparm', A, E, this.f); this.bone('ex_forearm', E, W, this.f);
      V3.sub(this.e, W, E); V3.normalize(this.e, this.e);
      // the hands hang from the rope, palm to palm; loose, the fingers go flat to the floor and hook
      V3.set(this.g, W[0] + this.e[0] * 0.6 - sn * 0.6 * (1 - k), W[1] + this.e[1] * 0.6 - 0.35 * (1 - k), W[2] + this.e[2] * 0.6 - c * 0.6 * (1 - k));
      V3.set(this.f, -s * c * (1 - k), -k - 0.01, s * sn * (1 - k)); const hn = this.bone(i ? 'ex_hand_l' : 'ex_hand_r', W, this.g, this.f); this.tint(hn, SKIN[0], SKIN[1], SKIN[2]);
    }
    if (m.tied) {
      // the rope: four turns round both wrists, and a loose end
      const x = (W0[0][0] + W0[1][0]) / 2, y = (W0[0][1] + W0[1][1]) / 2, z = (W0[0][2] + W0[1][2]) / 2;
      for (let k = 0; k < 4; k++) this.tint(R.trs('torus', MAT.clothCream, x + sn * (0.012 + k * 0.012) , y + 0.004 + k * 0.012, z + c * (0.012 + k * 0.012), m.yaw + (k - 1.5) * 0.06, 0.55, (k % 2) * 0.08, 0.083, 0.062, 0.05), 0.62, 0.5, 0.34);
      V3.set(this.a, x - sn * 0.05, y, z - c * 0.05); this.lp(this.b, 0.05, 0.1, -0.33); this.lp(this.d, 0.16, 0.018, -0.42); this.tint(R.seg('cylLow', MAT.clothCream, this.a, this.b, 0.007), 0.62, 0.5, 0.34); this.tint(R.seg('cylLow', MAT.clothCream, this.b, this.d, 0.007), 0.62, 0.5, 0.34);
    }
    // legs: folded, the shins crossed in front of him, each shoe on its side; or kicking
    for (const i of [0, 1]) {
      const s = i ? 1 : -1, ph = t * 12 + (i ? Math.PI : 0), A = this.lp(this.a, s * 0.095, hipY - 0.012, -0.03), W = this.b, up = Math.max(0, Math.sin(ph));
      this.lp(W, -s * 0.15, 0.082 + (i ? 0.035 : 0), -0.3 - (i ? 0.09 : 0));
      if (tip > 0) { const w0 = W[0], w1 = W[1], w2 = W[2]; if (m.hang) this.lp(W, s * 0.12, -0.62 + 0.22 * up, -0.28 * Math.cos(ph) - 0.05); else this.lp(W, s * (0.14 + 0.05 * Math.cos(ph * 0.7)), 0.12 + 0.42 * up, -0.6 - 0.1 * Math.cos(ph)); W[0] = lerp(w0, W[0], tip); W[1] = lerp(w1, W[1], tip); W[2] = lerp(w2, W[2], tip); }
      const px = s * (1 - tip) * 1.0, pz = -0.55 * (1 - tip) - 0.1, py = 0.3 + tip * 0.9; V3.set(this.d, px * c + pz * sn, py, -px * sn + pz * c);
      const K = this.joint(this.c, A, W, 0.425, 0.42, this.d); if (K[1] < 0.09) K[1] = 0.09;
      V3.set(this.f, sn * 0.3, -1, c * 0.3); this.bone('ex_thigh', A, K, this.f); this.bone('ex_shin', K, W, this.f);
      if (i && !m.shoe) { this.tint(R.trs('sphere', MAT.canvas, W[0] - sn * 0.06, W[1] - 0.02, W[2] - c * 0.06, m.yaw, 0.5, 0, 0.034, 0.03, 0.1), 0.7, 0.7, 0.7); continue; }
      it = R.push('ex_shoe', MAT.rubber); if (it) { M4.compose(it.model, W[0], W[1], W[2], m.yaw + s * lerp(0.95, -0.1, tip), lerp(0, 0.5 - up * 0.7, tip), s * lerp(1.15, 0, tip), 1, 1, 1); this.tint(it, 1.5, 1.15, 0.9); }
    }
  }
};
