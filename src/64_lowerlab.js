// =====================================================================================
// THE LOWER LAB'S TWO SCENES (level 3): the man behind the glass, and the capsule.
//   THE MAN: somebody is knocking on the observation glass. Alden Prewitt, Director of Subject Welfare - an old
//     man in a ruined three-piece suit - is strapped to a chair in the interrogation cell. Harlan, riding in
//     Starby, wants a word: switch on the booth's microphone and he asks. When Prewitt lies, Harlan asks you to
//     put his lamp out (do it, or he does it himself). In the dark Prewitt tells the truth: the test capsule
//     across the corridor hurts Oliver, and they used to call him into it with his supper bell.
//   THE TAKING: you try to get him out. The first PRESSURE hit only cracks the window - and he tells you he never
//     knocked: his hands are strapped down. Oliver has been in the ceiling over him the whole time. The lamp
//     flickers on every line; claws come down out of the dark behind him, lift the sack off his head, and take
//     him up into the ceiling. All of it is watched through the smudged glass. He leaves the sack, a shoe, and
//     the card, on the empty chair: break the window, climb in and take it, and unbolt the cell door to get out.
//   THE CAPSULE: the card wakes the console and the bars slide open. Ring the bell inside, get out, get to the red
//     lever. He comes through the ceiling hatch, folds himself in after the bell, finds nothing there - and sees
//     you. Throw the lever while he is inside (the lamp over it turns green) or he comes out for you.
//   THE OVERCHARGE: the leaves slam on him and the current goes on past where it should have stopped. The crown
//     bursts, the lights go, and he drags himself back up through the hatch, burnt and sparking: he keeps that
//     damage for the rest of the chapter (LowerLab.hurt()).
// The freight lift out waits on it. Checkpoints keep it in Game.checkpoint.flags.lab (1: Prewitt has been taken,
// 2: you have his card, 3: the capsule is armed, 4: done).
// =====================================================================================
const LAB = {
  S: 3,
  K: [11.4, -133.8, 2.1], gap: 0.66,               // the capsule: centre and radius, half its doorway's angle (it faces south)
  hatch: [11.4, -138.2, 0.95],                      // the ceiling hatch: middle and half-width
  bell: [12.35, 1.42, -132.55],                     // the supper bell on its post, inside at the back
  slot: [8.45, 1.2, -129.04],                       // the card slot on the console's face
  lever: [11.1, 1.22, -128.44],                     // the red lever on its panel (it faces south)
  chair: [-14.0, -146.0],                           // where Prewitt sits, facing the glass (east)
  mic: [-7.9, 1.1, -148.0], lampSw: [-7.72, 0.9, -146.85],
  door: [-8.5, -151.6, 1.2],                        // the cell door: its hinge (x, z) and width
  air: [6.0, -136.4, -135.1],                       // the airlock's inner opening
  hole: [-14.62, -146.0, 0.72]                      // the vent in the cell's ceiling, just behind his chair: middle and half-width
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
    // the jaw, hinged under the ears (its origin is the hinge): a lower lip, a small pointed chin, loose jowls
    ex_jaw: () => SDF.mesh([
      { t: 'ell', c: [0, -0.036, -0.062], r: [0.04, 0.022, 0.036], m: SK },
      { t: 'ell', c: [0, -0.055, -0.088], r: [0.021, 0.017, 0.017], m: SK, k: 0.014 },
      { t: 'cap', a: [-0.046, -0.016, -0.02], b: [-0.03, -0.044, -0.066], r: 0.014, r2: 0.015, m: SK, k: 0.014 },
      { t: 'cap', a: [0.046, -0.016, -0.02], b: [0.03, -0.044, -0.066], r: 0.014, r2: 0.015, m: SK, k: 0.014 },
      { t: 'cap', a: [-0.015, -0.0255, -0.0955], b: [0.015, -0.0255, -0.0955], r: 0.0055, m: SK, k: 0.004 },
      { t: 'cap', a: [-0.013, -0.037, -0.101], b: [0.013, -0.037, -0.101], r: 0.0035, op: 's', k: 0.006, sm: SK }
    ], [-0.07, -0.085, -0.12], [0.07, 0.01, 0.0], 70),
    // white hair: thin on top, long and wild round the back and sides; a full moustache; thick brows
    ex_hair() {
      const W = MAT.plastic, n = [
        { t: 'ell', c: [0, 0.042, 0.028], r: [0.083, 0.083, 0.096], m: W, n: [0.0035, 46] },
        { t: 'ell', c: [0, 0.055, -0.062], r: [0.068, 0.1, 0.112], op: 's', k: 0.012, sm: W },
        { t: 'box', c: [0, -0.06, 0.0], h: [0.12, 0.055, 0.052], rr: 0.01, op: 's', k: 0.01, sm: W }
      ];
      for (const s of [-1, 1]) {
        for (const [a, b, r] of [[[0.072, 0.04, 0.02], [0.098, 0.01, 0.045], 0.017], [[0.07, 0.07, 0.03], [0.1, 0.055, 0.075], 0.016], [[0.06, 0.02, 0.07], [0.078, -0.035, 0.085], 0.018], [[0.03, 0.01, 0.1], [0.035, -0.05, 0.1], 0.019], [[0.066, 0.04, -0.02], [0.077, 0.02, -0.035], 0.01]])
          n.push({ t: 'cap', a: [s * a[0], a[1], a[2]], b: [s * b[0], b[1], b[2]], r, r2: r * 0.45, m: W, k: 0.012, n: [0.003, 60] });
        n.push({ t: 'cap', a: [s * 0.004, -0.047, -0.1005], b: [s * 0.033, -0.057, -0.0885], r: 0.0105, r2: 0.006, m: W, k: 0.004, n: [0.0018, 90] },
          { t: 'cap', a: [s * 0.033, -0.057, -0.0885], b: [s * 0.041, -0.071, -0.077], r: 0.006, r2: 0.003, m: W, k: 0.003, n: [0.0014, 90] },
          { t: 'cap', a: [s * 0.013, 0.0285, -0.1005], b: [s * 0.05, 0.0335, -0.0805], r: 0.0062, r2: 0.0042, m: W, k: 0.002, n: [0.0018, 90] });
      }
      for (const [x0, y0, z0, x1, y1, z1] of [[-0.062, 0.083, 0.02, -0.01, 0.122, -0.01], [-0.01, 0.122, -0.01, 0.045, 0.104, -0.018], [-0.05, 0.1, 0.04, 0.012, 0.123, 0.018], [0.012, 0.123, 0.018, 0.058, 0.09, 0.012]]) n.push({ t: 'cap', a: [x0, y0, z0], b: [x1, y1, z1], r: 0.0042, r2: 0.003, m: W, k: 0.004, n: [0.0012, 70] });
      return SDF.mesh(n, [-0.125, -0.085, -0.13], [0.125, 0.15, 0.15], 128);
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
    // the body from the hips to the collar: a jacket hanging open over a buttoned waistcoat, the shirt's collar
    // sprung, the tie dragged round and loosened (origin at the middle of the hips)
    ex_torso() {
      const n = [
        { t: 'ell', c: [0, 0.02, 0.005], r: [0.17, 0.13, 0.135], m: SU, n: [0.002, 14] },
        { t: 'ell', c: [0, 0.18, 0.01], r: [0.168, 0.17, 0.138], m: SU, k: 0.05, n: [0.0025, 14] },
        { t: 'ell', c: [0, 0.345, 0.018], r: [0.186, 0.16, 0.128], m: SU, k: 0.05, n: [0.002, 14] },
        { t: 'cap', a: [-0.155, 0.445, 0.022], b: [0.155, 0.445, 0.022], r: 0.062, m: SU, k: 0.04, n: [0.002, 16] },
        // the jacket's open front, cut away
        { t: 'box', c: [0, 0.14, -0.16], h: [0.05, 0.22, 0.09], rr: 0.01, op: 's', k: 0.01, sm: SU },
        { t: 'box', c: [0, 0.4, -0.13], h: [0.052, 0.12, 0.06], rr: 0.01, op: 's', k: 0.01, sm: SU },
        // the waistcoat, the shirt in its V
        { t: 'ell', c: [0, 0.2, 0.0], r: [0.142, 0.24, 0.124], m: WC, k: 0.004 },
        { t: 'ell', c: [0, 0.425, -0.012], r: [0.06, 0.115, 0.1], m: SH, k: 0.004, n: [0.0015, 30] },
        { t: 'cap', a: [0, 0.48, 0.02], b: [0, 0.545, 0.024], r: 0.06, r2: 0.056, m: SH, k: 0.02 },
        { t: 'cyl', c: [0, 0.575, 0.022], r: 0.046, h: 0.05, op: 's', k: 0.004, sm: SH },
        // lapels, folded back
        { t: 'box', c: [-0.066, 0.36, -0.107], h: [0.021, 0.1, 0.006], rr: 0.004, rot: [0.42, -0.1, -0.24], m: SU, k: 0.006 },
        { t: 'box', c: [0.066, 0.36, -0.107], h: [0.021, 0.1, 0.006], rr: 0.004, rot: [-0.42, -0.1, 0.24], m: SU, k: 0.006 },
        // collar wings, one up and one down
        { t: 'box', c: [-0.036, 0.528, -0.04], h: [0.024, 0.017, 0.004], rr: 0.003, rot: [0.55, 0.35, 0.35], m: SH, k: 0.003 },
        { t: 'box', c: [0.04, 0.545, -0.032], h: [0.022, 0.016, 0.004], rr: 0.003, rot: [-0.7, -0.2, -0.5], m: SH, k: 0.003 },
        // the tie: its knot pulled down to one side, the blade hanging crooked
        { t: 'box', c: [0.012, 0.468, -0.112], h: [0.016, 0.015, 0.01], rr: 0.006, rot: [0, 0.1, 0.25], m: TI, k: 0.003 },
        { t: 'cap', a: [0.012, 0.455, -0.115], b: [0.03, 0.3, -0.128], r: 0.012, r2: 0.021, m: TI, k: 0.004 },
        { t: 'cap', a: [0.012, 0.48, -0.1], b: [-0.03, 0.525, -0.05], r: 0.0065, m: TI, k: 0.003 },
        { t: 'cap', a: [0.012, 0.48, -0.1], b: [0.044, 0.525, -0.045], r: 0.0065, m: TI, k: 0.003 },
        // breast pocket, side pockets, creases at the elbows' side
        { t: 'box', c: [-0.105, 0.335, -0.1], h: [0.03, 0.006, 0.006], rr: 0.003, rot: [0.5, 0, 0], m: SU, k: 0.003 },
        { t: 'box', c: [-0.118, 0.09, -0.088], h: [0.035, 0.012, 0.006], rr: 0.004, rot: [0.75, 0, 0], m: SU, k: 0.004 },
        { t: 'box', c: [0.118, 0.09, -0.088], h: [0.035, 0.012, 0.006], rr: 0.004, rot: [-0.75, 0, 0], m: SU, k: 0.004 },
        { t: 'cap', a: [-0.15, 0.25, -0.06], b: [-0.08, 0.2, -0.11], r: 0.0045, op: 's', k: 0.01, sm: SU },
        { t: 'cap', a: [0.15, 0.23, -0.06], b: [0.08, 0.17, -0.112], r: 0.0045, op: 's', k: 0.01, sm: SU }
      ];
      for (let i = 0; i < 4; i++) n.push({ t: 'sph', c: [-0.006, 0.31 - i * 0.062, -0.121 - (i === 1 || i === 2 ? 0.003 : 0)], r: 0.0075, m: MAT.copper, k: 0.001 });
      return SDF.mesh(n, [-0.24, -0.13, -0.16], [0.24, 0.6, 0.17], 128);
    },
    // the limbs run up +y from their first joint
    ex_uparm: () => SDF.mesh([
      { t: 'cap', a: [0, 0, 0], b: [0, 0.275, 0], r: 0.06, r2: 0.049, m: SU, n: [0.0025, 22] },
      { t: 'tor', c: [0, 0.225, 0], R: 0.05, r: 0.007, rot: [0, 0.35, 0.2], m: SU, k: 0.012 },
      { t: 'tor', c: [0, 0.16, 0], R: 0.053, r: 0.006, rot: [0, -0.3, 0.3], m: SU, k: 0.014 }
    ], [-0.075, -0.07, -0.075], [0.075, 0.33, 0.075], 66),
    ex_forearm: () => SDF.mesh([
      { t: 'cap', a: [0, 0, 0], b: [0, 0.205, 0], r: 0.05, r2: 0.041, m: SU, n: [0.002, 24] },
      { t: 'cyl', c: [0, 0.21, 0], r: 0.042, h: 0.018, rr: 0.004, m: SU, k: 0.006 },
      { t: 'cyl', c: [0, 0.24, 0], r: 0.033, h: 0.017, rr: 0.004, m: SH, k: 0.002 },
      { t: 'tor', c: [0, 0.055, 0], R: 0.048, r: 0.0065, rot: [0, 0.3, -0.3], m: SU, k: 0.012 },
      { t: 'sph', c: [0.038, 0.24, 0], r: 0.006, m: MAT.copper, k: 0.001 }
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
    // a black oxford shoe, the ankle at its origin, the toe forward (-z)
    ex_shoe: () => SDF.mesh([
      { t: 'ell', c: [0, -0.03, 0.01], r: [0.04, 0.044, 0.06], m: MAT.rubber },
      { t: 'ell', c: [0, -0.045, -0.085], r: [0.043, 0.032, 0.105], m: MAT.rubber, k: 0.03 },
      { t: 'box', c: [0, -0.074, -0.062], h: [0.04, 0.007, 0.118], rr: 0.006, m: MAT.wood, k: 0.002 },
      { t: 'box', c: [0, -0.07, 0.035], h: [0.035, 0.012, 0.03], rr: 0.004, m: MAT.wood, k: 0.002 },
      { t: 'tor', c: [0, -0.043, -0.13], R: 0.034, r: 0.002, rot: [0, 0.35, 0], op: 's', k: 0.002, sm: MAT.rubber }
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
// a hand bell: a clear cracked brass note, swung twice
SFX.supperBell = function (t, pos) {
  const out = Audio.dest(pos, 'sfx', 7, 0.45);
  for (let k = 0; k < 6; k++) Audio.ring(t + k * 0.21 + (k % 2) * 0.03, [1490 + (k % 2) * 14, 3010, 4470, 5730], 1.1 - (k % 2) * 0.2, 0.2 - k * 0.012, out);
};
// knuckles on thick glass, heard through it
SFX.glassKnock = function (t, pos) {
  const out = Audio.dest(pos, 'sfx', 6, 0.5);
  for (const d of [0, 0.19, 0.4]) { Audio.tone(t + d, 'sine', 210, 120, 0.1, 0.5, out); Audio.noise(t + d, 0.05, 0.4, 900, 'lowpass', out); }
};
// the same three knocks, slower, on sheet steel overhead
SFX.ceilingKnock = function (t, pos) {
  const out = Audio.dest(pos, 'sfx', 8, 0.6);
  for (let i = 0; i < 3; i++) { const d = i * 0.62; Audio.tone(t + d, 'sine', 118, 62, 0.22, 0.8, out); Audio.ring(t + d, [213, 467, 811, 1290], 0.42, 0.16, out); Audio.noise(t + d, 0.05, 0.5, 620, 'lowpass', out); }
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
  st: 0, tt: 0, ph: '', q: null, qi: 0, q0: false, qt: 0, said: {}, prompt: '', target: null, built: false,
  lamp: null, cap: null, red: null, lever: null, cols: [], doorCol: null, airCol: null,
  leaf: 0, leafTo: 0, leafSp: 1, crown: 0, air: 0, airTo: 0, cellDoor: 0, cellDoorTo: 0, card: 0, inside: false, bellT: 9, knockT: 0,
  grate: 0, gv: 0, ct: 0, beat: 0, bt: 0, b0: false, hurtT: 0, swT: 0,
  // the taking: tk (-1 not yet, 0 you may try the window, 1 it is happening), the lamp's level and its flicker, the
  // vent's grate, his arms [hand x, y, z, target x, y, z, join or grab], the mask's way down, where the sack is
  // (sackS: 0 on his head, 1 in the claw, 2 up in the dark, 3 falling, 4 on the floor)
  tk: -1, rt: 0, lampB: 1.6, flk: 0, line: null, vent: 0, ventTo: 0, aR: null, aL: null, maskK: 0, maskTo: 0, mL: null, sackS: 0, sackT: 0, sackP: V3.create(), shoeT: -1, cardT: -1, win: null, smudge: null, darkK: 0, outside: false, hot: 0, leapt: 0, fall: 0, work: null,
  man: { mode: 'chair', x: 0, z: 0, yaw: 0, sit: 1, wp: 0, ph: 0, sp: 0, t: 0, straps: [1, 1], jaw: 0, hy: 0, hp: 0, blink: 3, reach: [0, 0], fear: 0, card: true, up: 0, grip: 0, shoe: true },
  a: V3.create(), b: V3.create(), c: V3.create(), d: V3.create(), e: V3.create(), f: V3.create(), g: V3.create(), h: V3.create(), look: V3.create(),
  P: V3.create(), X: V3.create(), Y: V3.create(), Z: V3.create(),

  // ---------------------------------------------------------------- built with the level (Layouts.L3 calls this)
  build(L, S) {
    const [KX, KZ, KR] = LAB.K;
    this.cap = L.light(S, KX, 3.1, KZ, [1.0, 0.55, 0.28], 1.8, 7, 1, 'none', 0.35);
    this.red = L.light(S, 8.6, 3.9, -136.6, LIGHTING.emergencyColor, 0, 10, 3, 'cage', 0.32);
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
    this.card = 0; this.inside = false; this.bellT = 9; this.knockT = 0; this.grate = 0; this.gv = 0; this.ct = 0; this.beat = 0; this.bt = 0; this.b0 = false; this.swT = 0; this.darkK = 0; this.hurtT = 0; this.outside = false; this.hot = 0; this.leapt = 0;
    const m = this.man; m.mode = 'chair'; m.x = LAB.chair[0]; m.z = LAB.chair[1]; m.yaw = -Math.PI / 2; m.sit = 1; m.wp = 0; m.ph = 0; m.sp = 0; m.t = 0; m.straps[0] = m.straps[1] = 1; m.reach[0] = m.reach[1] = 0; m.fear = 0; m.card = true; m.hy = m.hp = 0;
    this.tk = -1; this.rt = 0; this.flk = 0; this.line = null; this.vent = this.ventTo = 0; this.aR = this.aL = null; this.maskK = this.maskTo = 0; this.mL = null; this.sackS = 0; this.sackT = 0; this.shoeT = this.cardT = -1;
    m.up = 0; m.grip = 0; m.shoe = true;
    this.lampB = 1.6; if (this.lamp) { this.lamp.base = 1.6; this.lamp.flicker = 1; }
    if (this.cap) { this.cap.base = 0.9; this.cap.color[0] = 1.0; this.cap.color[1] = 0.55; this.cap.color[2] = 0.28; this.red.base = 0; this.work.base = 1.1; }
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
      Player.reset(V3.set(this.a, 7.7, 0, -132.4), -Math.PI / 2);
    }
    if (v >= 4) { this.finish(true); return; }
    // (the level puts its own objective up and mends its glass after this: say it again on the next frame)
    if (v >= 1) this.again = 2;
  },
  flag() { return this.st >= 11 ? 4 : this.st >= 8 ? 3 : this.st >= 7 ? 2 : this.st >= 6 ? 1 : 0; },
  // the freight lift out waits on the capsule
  blocks() { return Game.stage === LAB.S && this.built && this.st < 11; },
  // the overcharge happened: he is burnt and sparking from here on
  hurt() { return Game.stage > LAB.S || (Game.stage === LAB.S && (this.st >= 11 || (this.st === 10 && this.beat >= 3))); },
  holding() { return this.st === 10 || this.tk === 1; },
  // one of the scenes is talking or running (Harlan keeps his asides to himself)
  busy() { return Game.stage === LAB.S && (!!this.q || (this.st >= 1 && this.st < 6) || this.st === 9 || this.st === 10); },
  say(id, who, line) { if (this.said[id]) return false; this.said[id] = true; Dialogue.say(who, line); return true; },
  objective() {
    const s = this.st;
    UI.setObjective(s === 0 ? 'THE LOWER LAB. Somebody is knocking on glass, in OBSERVATION on the west side of the corridor.'
      : s <= 2 ? 'OBSERVATION. Harlan wants a word with the man behind the glass. Switch on the MICROPHONE on the booth\'s desk.'
      : s <= 5 ? (this.tk === 0 ? 'OBSERVATION. Get Prewitt out of that chair! Crack the window with the PRESSURE hand.' : 'OBSERVATION. Harlan is asking the questions.')
      : s === 6 ? 'OBSERVATION. His CARD is on the empty chair. Break the window with the PRESSURE hand and climb through.'
      : s === 7 ? 'THE TEST CAPSULE. It\'s across the corridor, through the airlock. Prewitt\'s card wakes its CONSOLE.'
      : s === 8 ? 'THE TEST CAPSULE. Ring the supper BELL inside the capsule. Then get out, and get to the red LEVER.'
      : s === 9 ? (this.inside ? 'HE IS IN THE CAPSULE. PULL THE LEVER!' : 'Get to the red LEVER. Wait until he is INSIDE the capsule, then pull it.')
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
  knock(dt) {
    const p = Player.body.pos;
    this.knockT -= dt;
    if (Math.hypot(p[0] + 2.5, p[2] + 142.7) > 9 || this.knockT > 0 || Dialogue.busy()) return;
    this.knockT = 7;
    sfx('glassKnock', V3.set(this.a, -8.4, 1.4, -146));
    if (this.say('knock', 'PREWITT_SACK', '(muffled, through glass) Hello? Is somebody out there? I can hear your boots! Please! In here!')) this.objective();
  },
  booth() {
    this.st = 1; this.objective();
    this.lampB = 0.15; this.lamp.pulse = 0;
    V3.set(this.a, -7.75, 1.56, -145.0); V3.set(this.b, -13.95, 1.32, -146.0); Cine.rush(this.a, this.b, 1.3);
    this.run([
      { fn() { sfx('relay', this.lamp.pos); }, wait: 0.7 },
      { fn() { this.lampB = 3.6; sfx('relay', this.lamp.pos); this.lamp.pulse = 0.8; }, wait: 0.9 },
      { fn() { V3.set(this.a, -12.55, 1.4, -145.42); V3.set(this.b, -14, 1.2, -146.02); Cine.cut(this.a, this.b); }, say: [['PREWITT_SACK', '(his head snaps round under the sack) That\'s not him. He doesn\'t walk like that. That\'s a person! Get this thing off my head! Please!']] },
      { fn() { this.lampB = 2.9; Cine.release(0.7); } },
      { say: [['THIMBLE', 'Whoa. That\'s a guy, bud. An actual, alive guy. Who puts a SACK on a guy?'],
              ['HARLAN', '(from Starby, very pleased) Alden Prewitt. Director of Subject Welfare. I\'d know that whimper through any amount of sacking.'],
              ['HARLAN', 'And Oliver has drawn him a smile. How thoughtful.'],
              ['HARLAN', 'There\'s a microphone on that desk, Mr. Loveitz. Switch it on for me. I\'d like a word with the Director.']] },
      { fn() { this.st = 2; this.objective(); } }
    ]);
  },
  // the microphone: Harlan asks
  mic() {
    this.st = 3; this.objective(); sfx('click', V3.set(this.a, LAB.mic[0], LAB.mic[1], LAB.mic[2])); sfx('staticBurst', this.a);
    this.run([
      { say: [['HARLAN', 'Good evening, Alden.'],
              ['PREWITT_SACK', '(he goes rigid) No. No, I know that voice. You\'re dead. I signed the certificate myself.'],
              ['HARLAN', 'You signed a great many things. How long has Oliver had you in that chair?'],
              ['PREWITT_SACK', 'I don\'t know. Weeks. He takes the sack off once a night, holds up the intake book, and makes me read it out. The names. Every child we ever took in.'],
              ['PREWITT_SACK', '(his voice cracking) If I skip one, he knows. He always knows. And then it goes back on.'],
              ['HARLAN', 'What hurts him, Alden?'],
              ['PREWITT_SACK', '(too quickly) Nothing. Nothing hurts him. We tried everything.'],
              ['HARLAN', 'He\'s lying. Do you see the lamp switch, Mr. Loveitz? End of the desk. Turn his light off.']] },
      { fn() { this.st = 4; this.tt = 0; GrabPack.showHint('The LAMP switch is at the end of the desk. You don\'t have to.'); } }
    ]);
  },
  // his lamp goes out: by your hand, or by Harlan's when you won't
  dark(byYou) {
    this.st = 5; this.swT = byYou ? 1 : 0;
    const L = this.lamp, off = () => { this.lampB = 0; sfx('relay', L.pos); sfx('click', V3.set(this.a, LAB.lampSw[0], LAB.lampSw[1], LAB.lampSw[2])); this.darkK = 1; };
    if (byYou) { Dialogue.clear(); off(); }
    this.run([
      { say: byYou ? [['HARLAN', 'Good man.']] : [['HARLAN', 'No? How soft of you. I\'ll do it myself, then. This little toy talks to every switch on the floor.']] },
      { fn() { if (!byYou) off(); this.swT = 1; }, wait: 0.9 },
      { say: [['PREWITT_SACK', '(panicking) No! No, no, I could see the light through the cloth! Put it back on! He comes when it\'s dark! Please!'],
              ['HARLAN', 'Then I should talk quickly, if I were you.'],
              ['PREWITT_SACK', 'The capsule! The test capsule, across the corridor! It was never a cell, Harlan, it was the only thing he was ever afraid of!']] },
      { fn() { this.lampB = 2.9; L.pulse = 0.6; this.darkK = 0; this.swT = 0; sfx('relay', L.pos); }, wait: 0.8 },
      { say: [['PREWITT_SACK', '(shaking) We had a bell for his supper. We\'d ring it, and he\'d walk in there all by himself. And then somebody threw the lever. Every time, he came. He was hungry.'],
              ['THIMBLE', '(very quietly) ...He was a kid.'],
              ['PREWITT_SACK', 'I only kept the log. I never touched the lever. I only ever kept the log.'],
              ['HARLAN', 'And body number six? Is it still in the Core?'],
              ['PREWITT_SACK', 'Never worn. The board said you weren\'t worth the good one.'],
              ['HARLAN', '(a long, slow crackle) Thank you, Alden. That will be all. Come along, Mr. Loveitz.'],
              ['PREWITT_SACK', 'What? No. No, wait! You can\'t leave me in here! Harlan!']] },
      { fn() { this.tk = 0; this.rt = 0; this.objective(); } },
      { say: [['THIMBLE', 'We\'re not leaving a guy strapped to a chair, bud. Crack that window with your PRESSURE hand and let\'s get him out.'],
              ['HARLAN', 'If you must. He\'ll have a card on him. The capsule won\'t wake without one.']] }
    ]);
  },

  // ---------------------------------------------------------------- THE TAKING
  // the window: toughened, and it won't give while he is in there. The hit that would have started to get him out
  // is the one that brings Oliver down
  guard(b, charge, at) {
    if (Game.stage !== LAB.S || this.st >= 6) return true;
    sfx('glassCrack', at || b.c);
    if (this.st === 5 && this.tk === 0) { b.cracks = 1; V3.copy(b.hp, at || V3.set(this.a, -8.44, 1.55, -146)); Particles.burst(b.hp, 10, 'spark'); this.taking(); }
    else if (this.tk < 0) { GrabPack.showHint('TOUGHENED GLASS - it holds. And Harlan isn\'t finished with him.'); if (this.st === 2 && !Dialogue.busy()) this.say('notyet', 'HARLAN', 'Not yet. I haven\'t asked him anything. The microphone, Mr. Loveitz.'); }
    return false;
  },
  // waiting for you to hit it: something shifts its weight up there; it won't wait for ever
  rescue(dt) {
    const t0 = this.rt, t = (this.rt += dt), at = T => t0 < T && t >= T, H = LAB.hole, b = Player.body.pos;
    if (at(6) || at(14) || at(21)) { V3.set(this.a, H[0], 4.4, H[1]); sfx('ceilingScrape', this.a); Particles.burst(this.a, 5, 'debris'); this.flk = 0.6; }
    if (t > 28 && !Dialogue.busy() && b[0] > -8.3 && b[0] < -2.9 && b[2] > -151.9 && b[2] < -140.1) this.taking();
  },
  taking() {
    const M = Monster, H = LAB.hole;
    this.tk = 1; this.beat = 0; this.bt = 0; this.b0 = false; this.q = null; Dialogue.clear(); UI.setObjective('');
    // Oliver, over the vent: only his arms and his mask are ever seen (drawArms)
    this.proto(H[0] - 0.42, 2.66, H[1], -Math.PI / 2); M.hideBody = true; M.airborne = true; M.bodyBob = 0; M.lean = 0;
    this.aR = this.aL = null; this.maskK = this.maskTo = 0;
  },
  // his arms: ease a hand toward (x, y, z), its fingers toward (tx, ty, tz); g = pressed together (r) or closed (l)
  limb(k, x, y, z, tx, ty, tz, g, f) {
    const q = this[k] || (this[k] = [LAB.hole[0], 5.0, LAB.hole[1] + (k === 'aR' ? 0.25 : -0.25), LAB.hole[0], 4.4, LAB.hole[1], 0]), v = [x, y, z, tx, ty, tz, g];
    for (let i = 0; i < 7; i++) q[i] += (v[i] - q[i]) * f;
    return q;
  },
  // where Prewitt's head was drawn last
  headAt(o) { const h = this.hm; return h && this.man.mode !== 'gone' ? V3.set(o, h[12], h[13], h[14]) : V3.set(o, LAB.chair[0], 1.27, LAB.chair[1]); },
  TAKE: [
    // 0. through the glass: he never knocked. Then the knocking again, over his head
    { d: 3.4, start() {
        this.shot([-7.85, 1.52, -145.6], [-14.0, 1.42, -146.0], 46);
        for (const [w, l] of [['THIMBLE', 'It\'s cracking! Hang on, mister! We heard you knocking! We\'re coming!'], ['PREWITT_SACK', '(he goes very still) Knocking? I never knocked. My hands are strapped down.']]) Dialogue.say(w, l, DLG_FORCE);
        this.kn = -1; this.mL = V3.set(this.look, -8.5, 1.4, -145.6);
      },
      tick(t, at, dt) {
        const H = LAB.hole;
        if (this.kn < 0) { if (t > 0.5 && !Dialogue.busy()) this.kn = 0; this.bt = Math.min(this.bt, 1.0); return; }
        const k0 = this.kn, k = (this.kn += dt), on = T => k0 < T && k >= T;
        if (on(0.3)) { sfx('ceilingKnock', V3.set(this.a, H[0], 4.4, H[1])); }
        // (your eyes go up)
        if (on(0.75)) { V3.set(this.c, -7.85, 1.52, -145.6); V3.set(this.d, -14.5, 3.7, -146.0); Cine.rush(this.c, this.d, 0.9); }
        for (const T of [0.3, 0.92, 1.54]) if (on(T)) { Cine.shake = 0.25; this.flk = 0.22; Particles.burst(V3.set(this.a, H[0] + 0.2, 4.35, H[1]), 6, 'debris'); }
      } },
    // 1. from inside the cell: the grate goes, and the claws come down behind him
    { d: 6.7, start() { this.shot([-10.3, 0.95, -144.75], [-14.25, 2.02, -146.05], 88); this.mL = V3.set(this.look, -11, 1.5, -145.4); this.kn = 0; },
      tick(t, at, dt) {
        const H = LAB.hole, e = this.headAt(this.e), ez = (a, b) => smoothstep(a, b, t);
        if (at(0.15)) { this.ventTo = 1; V3.set(this.a, H[0], 4.4, H[1]); sfx('ceilingScrape', this.a); Particles.burst(this.a, 14, 'debris'); }
        if (at(0.7)) Dialogue.say('PREWITT_SACK', '(whispering) Oh, no. It was him. He\'s been up there the whole time.', DLG_FORCE);
        if (at(1.0) || at(2.3)) sfx('servoWhine', V3.set(this.a, H[0], 4, H[1]));
        // the bony one feels its way down behind the chair's back
        const yl = lerp(5.0, 2.12, ez(0.9, 2.9)), sw = Math.sin(t * 1.7) * 0.05; this.limb('aL', -14.62 + sw, yl, -146.42, -14.5 + sw, yl - 1, -146.36, 0.15, 1);
        // the needles take the sack by its crown, and lift it off him, slowly, like a hat
        const dn = ez(2.2, 4.3), up = ez(4.75, 6.6), tip = lerp(lerp(4.6, e[1] + 0.15, dn), e[1] + 1.05, up), hx = lerp(H[0], e[0], dn) - up * 0.1;
        this.limb('aR', hx - 0.1, tip + 0.62, lerp(-145.7, e[2] + 0.05, dn) + up * 0.12, hx, tip, lerp(-145.75, e[2], dn) + up * 0.12, clamp(0.45 + ez(4.0, 4.6) * 0.55, 0, 1), 1);
        if (at(4.6)) { this.sackS = 1; this.sackT = 0; sfx('cloth', e); this.flk = 0.5; }
        if (at(5.2)) sfx('cloth', e);
      } },
    // 2. face to face: the intake book
    { d: 4.0, talk: 26, start() {
        this.shot([-12.4, 1.24, -145.42], [-14.15, 1.5, -146.0], 86); this.mL = V3.set(this.look, -12.6, 1.05, -145.7);
        for (const [w, l] of [['SPOOLWRIGHT', '(softly, from the dark over his head) You skipped one, Mister Prewitt.'], ['PREWITT', '(barely breathing) No. No, I read them all. I read every name in that book.'], ['SPOOLWRIGHT', '(his own voice, very small) You skipped mine.'], ['PREWITT', '(his eyes close) Oliver...']]) Dialogue.say(w, l, DLG_FORCE);
        sfx('bells', V3.set(this.a, LAB.hole[0], 3.6, LAB.hole[1]));
      },
      tick(t, at, dt) {
        const e = this.headAt(this.e), c = Dialogue.current, own = c && c.speaker === 'SPOOLWRIGHT' && /mine/.test(c.text), f = Math.min(1, dt * 2.6);
        if (own && this.maskTo < 1) { this.maskTo = 1; sfx('bells', e); }
        else if (this.maskTo < 0.3) this.maskTo = 0.3;
        this.limb('aR', -14.55, 2.85, -145.28, -14.4, 2.25, -145.3, 1, f);
        // the bony hand closes over his shoulder
        const k = this.maskTo >= 1 ? 1 : 0; this.limb('aL', e[0] - 0.32 + k * 0.1, e[1] + 0.72 - k * 0.32, e[2] - 0.32, e[0] + 0.06, e[1] - 0.3, e[2] - 0.2, 0.15, f);
      } },
    // 3. through the glass again: the lamp goes. What there is to see comes in flashes
    { d: 4.4, start() {
        const m = this.man; this.shot([-7.85, 1.5, -147.55], [-14.3, 2.25, -146.0], 58); this.lampB = 0; this.flk = 0; this.sackS = 2; sfx('relay', this.lamp.pos); this.maskTo = 0; m.fear = 1; this.mL = V3.set(this.look, -14.5, 4.4, -146);
        Dialogue.say('PREWITT', '(screaming) No! Oliver, please! I only kept the log! I only kept the—', DLG_FORCE); this.kn = 0;
      },
      tick(t, at, dt) {
        const m = this.man, e = this.headAt(this.e), H = LAB.hole, W = [0.3, 0.75, 1.15, 1.6, 2.1, 2.5, 2.95, 3.35];
        for (let i = 0; i < W.length; i++) if (at(W[i])) { Lights.pulse(V3.set(this.a, -12.3, 2.7, -145.7), 1.0, 0.86, 0.66, 6.5, 4.6 + (i % 3) * 1.4, 0.2 + (i % 2) * 0.1); sfx('cableArc', this.lamp.pos); }
        const jolt = [0.62, 1.5, 2.45]; for (const T of jolt) if (at(T)) { Cine.shake = 0.9; sfx('servoWhine', e); sfx('clamp', e); }
        if (at(0.55)) { m.straps[0] = m.straps[1] = 0; m.mode = 'taken'; m.t = 0; sfx('zip', V3.set(this.a, -13.8, 0.75, -146)); sfx('crash', this.a); Particles.burst(this.a, 14, 'debris'); }
        // up in three hauls
        m.up = 0.55 * smoothstep(0.62, 0.95, t) + 1.0 * smoothstep(1.5, 1.95, t) + 3.4 * smoothstep(2.45, 3.4, t);
        m.x = lerp(LAB.chair[0], H[0], smoothstep(0.62, 2.2, t)); m.yaw = -Math.PI / 2 + Math.sin(t * 8.5) * 0.3 * clamp(t - 0.6, 0, 1); m.grip = clamp((t - 0.5) / 0.35, 0, 1);
        if (at(1.55)) { m.shoe = false; this.shoeT = 0; }
        const f = Math.min(1, dt * (t < 0.6 ? 14 : 40));
        this.limb('aL', e[0] - 0.05, e[1] + 0.4, e[2] - 0.12, e[0], e[1] + 0.02, e[2], 1, f);
        this.limb('aR', e[0] - 0.12, e[1] + 0.2, e[2] + 0.42, e[0] + 0.12, e[1] - 0.42, e[2] + 0.02, 0, f);
        if (at(3.45)) { m.mode = 'gone'; this.aR = this.aL = null; Dialogue.clear(); sfx('doorSlam', V3.set(this.a, H[0], 4.6, H[1])); Cine.shake = 0.7; }
      } },
    // 4. nothing. Then he shows you that he knows you are there
    { d: 4.3, start() {
        this.shot([-7.72, 1.5, -145.3], [-8.6, 1.5, -145.42]); this.kn = 0;
        Monster.pos[0] = -9.95; Monster.pos[1] = 2.25; Monster.pos[2] = -145.42;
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
    // 5. the lamp comes back on over an empty chair. The sack comes down, and then his card
    { d: 5.0, start() { this.shot([-7.85, 1.52, -145.6], [-14.0, 1.35, -146.0], 48); this.aR = this.aL = null; this.lampB = 0; this.kn = 0; },
      tick(t, at, dt) {
        const H = LAB.hole;
        for (const T of [0.35, 0.62, 0.95]) if (at(T)) { this.lampB = T > 0.9 ? 2.9 : 1.2; sfx('relay', this.lamp.pos); this.lamp.pulse = 0.5; } if (at(0.45) || at(0.74)) this.lampB = 0;
        if (at(1.3)) { this.sackS = 3; this.sackT = 0; }
        if (at(2.25)) sfx('cloth', V3.set(this.a, -13.6, 0.1, -146.6));
        if (at(2.5)) { this.shot([-12.9, 1.5, -145.42], [-13.96, 0.42, -145.98], 76); this.lampB = 4.4; }
        if (at(2.7)) this.cardT = 0;
        if (at(3.8)) sfx('click', V3.set(this.a, LAB.chair[0], 0.5, LAB.chair[1]));
      } }
  ],
  takeScene(dt) {
    const B = this.TAKE[this.beat]; if (!B) return this.taken(false);
    if (!this.b0) { this.b0 = true; if (B.start) B.start.call(this); }
    const t0 = this.bt, t = (this.bt += dt), n = this.beat;
    B.tick.call(this, t, T => t0 < T && t >= T, dt);
    if (this.tk !== 1 || this.beat !== n) return;
    this.maskK = damp(this.maskK, this.maskTo, this.maskTo > 0.5 ? 1.5 : 3, dt);
    // hand the arms to him in his own frame, for drawing
    const M = Monster, conv = (q) => { if (!q) return null; const r = this.localOf(q), x = r[0], y = r[1], z = r[2], u = this.localOf([q[3], q[4], q[5]]); return [x, y, z, u[0], u[1], u[2], q[6]]; };
    M.cine = { r: conv(this.aR), l: conv(this.aL) };
    if (t >= B.d && !(B.talk && Dialogue.busy() && t < B.talk)) { this.beat++; this.bt = 0; this.b0 = false; }
  },
  // it is over: the empty chair, and the window ready to go
  taken(quiet) {
    Dialogue.clear(); this.st = 6; this.gone(); this.lampB = 2.9;
    Cine.shake = 0; if (quiet) Cine.stop(); else Cine.release(0.7);
    this.objective(); Game.saveCheckpoint(LAB.S);
    this.run([
      { wait: 0.7 },
      { say: [['THIMBLE', '(very small) He took him. Bud, he just took him.'],
              ['HARLAN', '(unmoved) And who did you suppose was knocking?'],
              ['THIMBLE', 'You KNEW he was up there?'],
              ['HARLAN', 'I knew he was listening. The Director has dropped his card, Mr. Loveitz. It\'s on the chair.']] }
    ]);
  },
  // everything as he left it
  gone() {
    const m = this.man; m.mode = 'gone'; m.card = false; m.up = 0; m.straps[0] = m.straps[1] = 0;
    if (Monster.hideBody || this.tk === 1) { Monster.hideBody = false; Monster.reset(); }
    this.tk = -1; this.aR = this.aL = null; this.maskK = this.maskTo = 0; this.vent = this.ventTo = 1; this.sackS = 4; this.shoeT = this.cardT = 9; this.lampB = 2.9; this.darkK = 0; this.swT = 0;
    if (this.win && !this.win.broken) { this.win.cracks = 2; V3.set(this.win.hp, -8.44, 1.72, -145.42); }
  },
  // his card, off the seat of the chair
  pickCard() {
    this.st = 7; sfx('pickup'); GrabPack.showHint('PREWITT\'S CARD - it wakes the test capsule\'s console'); this.objective(); Game.saveCheckpoint(LAB.S);
    this.run([
      { say: [['THIMBLE', 'His shoe\'s still here, bud. I don\'t wanna look at it.'],
              ['HARLAN', 'He was always going to leave that chair by the ceiling. At least he was useful first. The capsule, Mr. Loveitz. Across the corridor.']] }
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
    this.leafTo = 0; this.leafSp = 6; sfx('overload', this.lever.pos);
  },
  shot(e, l, fov) { V3.set(this.c, e[0], e[1], e[2]); V3.set(this.d, l[0], l[1], l[2]); Cine.cut(this.c, this.d); Cine.fov = fov || 0; },
  BEATS: [
    // 0. the leaves slam behind him; he comes round on them
    { d: 1.9, start() { this.shot([8.0, 1.45, -138.7], [11.35, 2.1, -134.2]); },
      tick(t, at, dt) {
        const M = Monster;
        if (at(0.18)) { sfx('doorSlam', V3.set(this.a, LAB.K[0], 1.5, LAB.K[1] - 2)); sfx('crash', this.a); Cine.shake = 1; Particles.burst(this.a, 22, 'spark'); }
        M.yaw += wrapAngle(0.25 - M.yaw) * Math.min(1, dt * (t > 0.35 ? 7 : 0));
        if (at(0.9) || at(1.35)) { sfx('clamp', this.a); Cine.shake = 0.7; Particles.burst(this.a, 8, 'spark'); }
        M.armReach = damp(M.armReach, t > 0.7 ? 1 : 0.2, 12, dt); M.lookAt = V3.set(this.look, 11.2, 2.4, -138);
      } },
    // 1. the current: forty thousand volts, and it doesn't stop
    { d: 5.4, talk: 15, say: [['SPOOLWRIGHT', '(screaming) Open it! OPEN IT! I was good! I was GOOD!'], ['THIMBLE', 'He\'s had enough! Harlan, he\'s had ENOUGH! Shut it off!'], ['HARLAN', '(softly) No. I don\'t believe he has.']],
      start() { this.shot([9.35, 1.3, -130.2], [11.45, 2.75, -133.8]); sfx('capsuleHum', V3.set(this.a, LAB.K[0], 3, LAB.K[1])); },
      tick(t, at, dt) {
        const M = Monster; this.jolt(dt, Math.min(1, 0.4 + t * 0.15));
        M.yaw += wrapAngle(Math.PI - 0.55 - M.yaw) * Math.min(1, dt * 4); M.lookAt = V3.set(this.look, 9.5, 1.6, -130);
        if (Math.floor(t / 5) !== Math.floor((t - dt) / 5)) sfx('capsuleHum', V3.set(this.a, LAB.K[0], 3, LAB.K[1]));
      } },
    // 2. the crown: white hot, then gone
    { d: 2.0, start() { this.shot([14.6, 1.1, -138.6], [11.2, 3.35, -134.0]); sfx('protoWindUp', V3.set(this.a, LAB.K[0], 4, LAB.K[1])); },
      tick(t, at, dt) {
        this.jolt(dt, 1.3); this.hot = Math.min(1, t / 1.2); Cine.shake = Math.max(Cine.shake, 0.3 + t * 0.4);
        if (at(1.25)) {
          V3.set(this.a, LAB.K[0], 4.0, LAB.K[1]); sfx('blast', this.a); sfx('collapse', this.a); sfx('shatter', this.a);
          for (const [x, z] of [[0, 0], [1.4, -1], [-1.4, 0.8], [0.6, 1.6]]) { V3.set(this.b, LAB.K[0] + x, 3.9, LAB.K[1] + z); Particles.burst(this.b, 26, 'spark'); Particles.burst(this.b, 16, 'debris'); Particles.burst(this.b, 10, 'ember'); }
          this.crown = 0.01; this.hot = 0; Cine.shake = 2.4; Renderer.post.flash = 1; Lights.blackout = 1;
        }
      } },
    // 3. red light, smoke: he hauls himself out through the burst leaf and up through the hatch
    { d: 5.4, talk: 12, start() {
        const M = Monster; this.shot([7.9, 0.75, -133.9], [11.3, 2.0, -137.6]); this.red.base = 5.5; this.cap.base = 0; this.leaf = this.leafTo = 1;
        this.proto(LAB.K[0], 0, LAB.K[1] - 1.6, 0); M.tuck = 0.7; M.hunch = 0.75; M.riseNow = -0.5; M.airborne = false; this.leapt = 0;
      },
      tick(t, at, dt) {
        const M = Monster, H = LAB.hatch;
        Lights.blackout = Math.max(0, 1 - t / 0.9);
        M.lookAt = V3.set(this.look, H[0], 4.5, H[1]);
        if (t < 2.7) { if (t > 0.5) this.step(H[0], H[1], 1.35, dt); M.armReach = 0.15; }
        else { if (!this.leapt) { this.leapt = 1; sfx('servoWhine', M.pos); sfx('protoStep', M.pos); sfx('bells', M.pos); M.airborne = true; } M.pos[1] += dt * (1.2 + (t - 2.7) * 3.2); M.armReach = damp(M.armReach, 1, 6, dt); if (M.pos[1] > 5.2) { M.visible = false; M.active = false; } }
        if (at(1.4)) sfx('monsterHurt', M.pos);
        if (at(2.4)) Dialogue.say('SPOOLWRIGHT', '(his own voice, small, going away overhead) It hurts. It hurts. It hurts...', DLG_FORCE);
        if (at(4.0)) sfx('ceilingScrape', V3.set(this.a, 9, 4.5, -136));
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
    if (this.cap && this.crown === 0) this.cap.base = this.beat >= 1 ? 3 + Math.random() * 5 : 2;
    if (this.beat >= 1 && this.crown === 0) { this.cap.color[0] = 0.62; this.cap.color[1] = 0.85; this.cap.color[2] = 1; }
    if (t >= B.d && !(B.talk && Dialogue.busy() && t < B.talk)) { this.beat++; this.bt = 0; this.b0 = false; }
  },
  skip() { if (this.tk === 1) { this.taken(true); return; } if (this.st === 10) { Dialogue.clear(); this.finish(false); } },
  finish(quiet) {
    const M = Monster; this.st = 11; this.ph = ''; this.inside = false; this.q = null;
    M.reset(); this.card = 1; this.leaf = this.leafTo = 1; this.crown = 1; this.hot = 0; this.grate = 1; this.air = quiet ? 0 : this.air; this.airTo = 0;
    if (this.man.mode !== 'gone' && quiet) this.gone();
    this.cap.base = 0; this.red.base = 4; this.work.base = 0.6; Lights.blackout = 0; Renderer.post.flash = 0;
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

  // ADMIN > SCENES
  jump(k) {
    if (Game.stage !== LAB.S || !this.built) return false;
    Dialogue.clear(); this.reset(); Monster.reset();
    if (k === 'booth') { __adminPose(-1.2, -141.6, 0.9); return true; }
    if (k === 'taken') { this.st = 5; this.said.knock = true; this.lampB = 2.9; this.tk = 0; this.objective(); __adminPose(-6.9, -146.0, Math.PI / 2); return true; }
    this.gone(); this.st = 7; this.cellDoor = this.cellDoorTo = 1;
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
    if (this.st === 2 && near(LAB.mic, 2.2)) act = ['[E] SWITCH ON THE MICROPHONE', 'mic'];
    else if (this.st === 4 && near(LAB.lampSw, 2.2)) act = ['[E] TURN OFF PREWITT\'S LAMP', 'lamp'];
    else if (this.st === 6 && eye[0] < -8.8 && near([LAB.chair[0], 0.5, LAB.chair[1]], 2.7)) act = ['[E] TAKE PREWITT\'S CARD', 'take'];
    else if (eye[0] < -8.6 && this.cellDoorTo === 0 && near([LAB.door[0] - 0.1, 1.1, LAB.door[1] + 0.6], 2.0)) act = ['[E] DRAW THE BOLTS', 'bolts'];
    if (!act && this.st >= 1 && near(LAB.slot, 2.3) && !this.card) act = this.st >= 7 ? ['[E] SWIPE PREWITT\'S CARD', 'card'] : ['THE CONSOLE WANTS A DIRECTOR\'S CARD', null];
    if (!act && this.st === 8 && this.leaf > 0.9 && near(LAB.bell, 1.9)) act = ['[E] RING THE SUPPER BELL', 'bell'];
    if (!act) return;
    this.prompt = act[0]; this.target = act[1];
    if (!use || !act[1]) return;
    if (act[1] === 'mic') this.mic();
    else if (act[1] === 'lamp') this.dark(true);
    else if (act[1] === 'card') this.arm();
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
    if (this.st === 4) { this.tt += dt; if (this.tt > 1.6) this.say('dont', 'THIMBLE', 'Bud... don\'t.'); if (this.tt > 11 && !Dialogue.busy()) this.dark(false); }
    if (this.st === 5 && this.tk === 0) this.rescue(dt);
    if (this.tk === 1) this.takeScene(dt);
    this.lampTick(dt);
    if (this.st === 9 && this.ph !== 'took') this.trap(dt);
    if (this.st === 10) this.scene(dt);
    if (this.st < 9 && this.cap) { this.cap.base = this.st === 8 ? 2.2 : 0.9; }
    this.tickMan(dt);
    if (this.st === 11) {
      this.hurtT -= dt;
      if (this.hurtT <= 0) { this.hurtT = 0.7 + Math.random() * 2.2; V3.set(this.a, LAB.K[0] + (Math.random() - 0.5) * 3, 3.7, LAB.K[1] + (Math.random() - 0.5) * 3); Particles.burst(this.a, 5, Math.random() < 0.5 ? 'spark' : 'steam'); if (Math.random() < 0.4) sfx('cableArc', this.a); }
    }
  },
  // his lamp: it dips on every line anybody says in there, and worse the nearer Oliver is
  lampTick(dt) {
    const L = this.lamp; if (!L) return;
    const c = Dialogue.current;
    if (c !== this.line) { this.line = c; if (c && this.st >= 3 && this.st < 6) this.flk = this.tk === 1 ? 0.55 : 0.32; }
    this.flk = Math.max(0, this.flk - dt);
    L.base = this.flk > 0 && Math.sin(Game.time * 53) + Math.sin(Game.time * 31 + 1) > 0.1 ? this.lampB * 0.14 : this.lampB;
    this.vent += (this.ventTo - this.vent) * Math.min(1, dt * 5);
    if (this.sackS === 1 || this.sackS === 3) this.sackT += dt;
    if (this.sackS === 3 && this.sackT > 0.95) this.sackS = 4;
    if (this.shoeT >= 0 && this.shoeT < 9) { const o = this.shoeT; this.shoeT += dt; if (o < 0.62 && this.shoeT >= 0.62) sfx('thump', V3.set(this.a, -13.8, 0.1, -145.3)); }
    if (this.cardT >= 0 && this.cardT < 9) this.cardT += dt;
  },
  // Prewitt: strapped in, and then taken
  tickMan(dt) {
    const m = this.man; if (m.mode === 'gone') return;
    const b = Player.body.pos, talk = Dialogue.current && (Dialogue.current.speaker === 'PREWITT' || Dialogue.current.speaker === 'PREWITT_SACK'), blind = this.sackS === 0 || (this.sackS === 1 && this.sackT < 0.6), L = this.mL;
    m.t += dt; m.jaw = damp(m.jaw, talk ? 0.35 + 0.65 * Math.abs(Math.sin(Game.time * 9.5) * Math.sin(Game.time * 3.7 + 1)) : 0, 16, dt);
    m.fear = damp(m.fear, this.darkK || this.st === 5 ? 1 : 0.25, 3, dt);
    m.blink -= dt; if (m.blink < -0.12) m.blink = 1.4 + gameRng() * 3;
    // (his eyes shut when he hears who it is)
    if (this.tk === 1 && this.beat === 2 && Dialogue.current && /eyes close/.test(Dialogue.current.text)) m.blink = -0.05;
    // he watches you, unless it is dark: then he watches the ceiling
    let tx = b[0], ty = Player.eyePos[1], tz = b[2];
    if (this.tk === 1 && L) { tx = L[0]; ty = L[1]; tz = L[2]; }
    else if (this.darkK) { tx = m.x + 2; ty = 4.5; tz = m.z + Math.sin(Game.time * 1.7) * 2; }
    const dx = tx - m.x, dz = tz - m.z, hy = clamp(wrapAngle(Math.atan2(-dx, -dz) - m.yaw), -1.05, 1.05), hp = clamp(Math.atan2(ty - 1.35, Math.hypot(dx, dz)), -0.5, 0.6);
    // (with the sack on he can only turn toward the sound of you, late and never quite right)
    const lk = blind ? 0.55 : 1; m.hy = damp(m.hy, hy * lk + (blind ? 0.22 * Math.sin(Game.time * 0.9) * Math.sin(Game.time * 0.37 + 1) : 0), blind ? 2.2 : 4, dt); m.hp = damp(m.hp, hp * lk, 4, dt);
    for (const i of [0, 1]) m.reach[i] = damp(m.reach[i], m.straps[i] ? 0 : 1, 4, dt);
    if (m.mode === 'taken') m.sit = Math.max(0.1, 1 - m.t / 0.5);
  },

  // ---------------------------------------------------------------- drawing
  submit(vis) {
    if (!this.built) return;
    if (this.hurt()) this.burns();
    if (!vis[LAB.S]) return;
    this.drawCell(); this.drawCapsule();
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
    for (let i = 0; i < 9; i++) { c.strokeStyle = 'rgba(0,0,0,' + (0.05 + rn(i) * 0.08) + ')'; c.lineWidth = 26 + rn(i + 20) * 60; c.beginPath(); c.ellipse(w * (0.18 + 0.68 * rn(i + 40)), h * (0.32 + 0.4 * rn(i + 60)), 90 + rn(i + 80) * 190, 60 + rn(i + 90) * 110, rn(i) * 3, rn(i + 7) * 6, rn(i + 7) * 6 + 1.4 + rn(i + 9) * 2.4); c.stroke(); }
    // hand prints, some of them dragged down
    for (let i = 0; i < 7; i++) {
      const x = w * (0.09 + 0.82 * rn(i + 110)), y = h * (0.36 + 0.34 * rn(i + 130)), k = 0.8 + rn(i + 150) * 0.35, dr = i % 3 === 0 ? 120 + rn(i) * 160 : 0;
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
  // Oliver, out of the vent: his two arms, and his mask on its neck of cable
  drawArms() {
    const M = Monster, R = RenderQueue;
    if (this.tk !== 1 || !M.active || !M.hideBody || !M.cine) return;
    const q0 = R.count, r = M.cine.r, l = M.cine.l;
    if (r) M.drawKillArm(1, r[0], r[1], r[2], r[3], r[4], r[5], r[6], false);
    if (l) M.drawKillArm(-1, l[0], l[1], l[2], l[3], l[4], l[5], 0, true, l[6]);
    if (this.maskK > 0.02 && this.beat === 2) {
      const H = LAB.hole, k = this.maskK, y = lerp(5.0, 2.27, k), x = H[0] - 0.1 - k * 0.12, z = H[1] + 0.02, sw = Math.sin(Game.time * 0.8) * 0.05;
      V3.set(M.head, x, y, z + sw); M.submitHead(M.head, -Math.PI / 2, -0.32, sw, 1.0, -Math.PI / 2, -0.42, 0.14 + sw * 1.6);
      for (const o of [-0.05, 0, 0.05]) {
        V3.set(this.a, x - 0.16, y - 0.05, z + o + sw); V3.set(this.b, x - 0.42, y + 0.55, z + o); V3.set(this.c, H[0] - 0.2, 4.75, H[1] + o);
        for (const [p, q] of [[this.a, this.b], [this.b, this.c]]) { const it = R.seg('cylLow', MAT.rubber, p, q, o ? 0.016 : 0.05); if (o) this.tint(it, 3.5, 0.5, 0.5); }
      }
    }
    M.trophyFrom = M.trophyTo = -1; M.scorch(q0);
  },
  // what he leaves: the sack, a shoe, the card
  drawLeft() {
    const R = RenderQueue, H = LAB.hole, C = LAB.chair;
    if (this.sackS === 1 && this.aR) {
      // hanging from the needles by its crown
      const q = this.aR, dx = q[3] - q[0], dy = q[4] - q[1], dz = q[5] - q[2], l = Math.hypot(dx, dy, dz) || 1, k = clamp(this.sackT / 1.2, 0, 1), sw = Math.sin(Game.time * 2.1) * 0.06 * k;
      V3.set(this.sackP, q[0] + dx / l * 0.6, q[1] + dy / l * 0.6, q[2] + dz / l * 0.6);
      Sack.draw(null, this.sackP[0], this.sackP[1] - 0.15 - k * 0.02, this.sackP[2], this.man.yaw + this.man.hy * (1 - k) + sw, 0.04 * k, sw, 1 - 0.14 * k, 1 + 0.1 * k, 1 - 0.3 * k, this.sackT < 0.25);
    } else if (this.sackS === 3) {
      const f = clamp(this.sackT / 0.95, 0, 1), d = f * f;
      Sack.draw(null, lerp(H[0], C[0] + 0.42, f) + Math.sin(f * 7) * 0.09, lerp(4.4, 0.045, d), lerp(H[1], C[1] - 0.62, f), lerp(-1.6, 0.9, f), lerp(0.2, Math.PI / 2, d), Math.sin(f * 9) * 0.3 * (1 - f) + 0.06, 1, 1.08, lerp(0.7, 0.34, f), false);
    } else if (this.sackS === 4) Sack.draw(null, C[0] + 0.42, 0.045, C[1] - 0.62, 0.9, Math.PI / 2, 0.06, 1.08, 1, 0.34, false);
    if (this.shoeT >= 0) {
      const f = clamp(this.shoeT / 0.62, 0, 1), it = R.push('ex_shoe', MAT.rubber);
      if (it) M4.compose(it.model, lerp(-14.2, -13.8, f), lerp(1.75, 0.046, f * f), lerp(-145.9, -145.3, f), 0.7 + f * 1.2, f * 6.1 * (1 - f), f * 1.45, 1, 1, 1);
    }
    if (this.cardT >= 0 && this.st < 7) {
      const f = clamp(this.cardT / 1.1, 0, 1), y = lerp(4.3, 0.503, f), x = C[0] + 0.03 + Math.sin(f * 11) * 0.22 * (1 - f), z = C[1] + Math.cos(f * 9) * 0.2 * (1 - f), ro = Math.sin(f * 13) * 0.9 * (1 - f), yw = 0.5 + (1 - f) * 5;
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
    for (let i = 0; i < 3; i++) {
      if (r() > 0.34) continue;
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
    // the microphone's lamp and the lamp switch at the end of the desk
    const on = this.st >= 3 && this.st < 7;
    this.glow(this.tint(R.trs('sphereLow', MAT.plastic, -7.98, 0.86, -147.86, 0, 0, 0, 0.012, 0.012, 0.012, false), 0.5, 0.1, 0.1), on ? 4 : 0.1, 0.05, 0.05);
    const S = LAB.lampSw, k = this.swT ? -0.5 : 0.5;
    R.trs('box', MAT.steel, S[0], S[1] - 0.045, S[2], 0, 0, 0, 0.13, 0.04, 0.13); R.trs('box', MAT.copper, S[0], S[1] - 0.022, S[2], 0, 0, 0, 0.09, 0.008, 0.09);
    V3.set(this.a, S[0], S[1] - 0.02, S[2]); V3.set(this.b, S[0], S[1] + 0.055, S[2] + k * 0.07); R.seg('cylLow', MAT.chrome, this.a, this.b, 0.008); this.tint(R.trs('sphere', MAT.plastic, this.b[0], this.b[1], this.b[2], 0, 0, 0, 0.018, 0.018, 0.018), 0.75, 0.12, 0.1);
    this.glow(this.tint(R.trs('sphereLow', MAT.plastic, S[0] + 0.045, S[1] - 0.018, S[2] + 0.045, 0, 0, 0, 0.009, 0.009, 0.009, false), 0.6, 0.5, 0.2), this.lamp.base > 0.5 ? 2.6 : 0, this.lamp.base > 0.5 ? 1.7 : 0, 0.2);
    // the bulb over the table
    const L = this.lamp.current || 0; this.glow(R.trs('sphereLow', MAT.plastic, -12.1, 2.44, -146, 0, 0, 0, 0.055, 0.07, 0.055, false), L * 1.6, L * 1.35, L * 0.9);
    // the straps on the chair's arms
    const m = this.man;
    for (const i of [0, 1]) {
      const z = LAB.chair[1] + (i ? 0.29 : -0.29);
      if (m.straps[i]) { this.tint(R.trs('torus', MAT.wood, -13.79, 0.735, z, 0, 0, Math.PI / 2, 0.052, 0.08, 0.045), 0.55, 0.4, 0.3); this.tint(R.trs('box', MAT.copper, -13.79, 0.787, z, 0, 0, 0, 0.03, 0.01, 0.026), 1.2, 1.1, 0.8); }
      else { V3.set(this.a, -13.79, 0.69, z + (i ? 0.045 : -0.045)); V3.set(this.b, -13.77, 0.47, z + (i ? 0.07 : -0.07)); this.tint(R.segBox(MAT.wood, this.a, this.b, 0.028), 0.55, 0.4, 0.3); }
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
      it = R.trs('torus', MAT.copper, KX, y0 - 0.03, KZ, 0, pit, roll, q, w * 2.2, q, false);
      if (e > 0) this.tint(it, 0.35, 0.3, 0.28); else this.glow(it, 0.3 * live + hot * 5, 0.55 * live + hot * 4, 0.9 * live + hot * 3);
    }
    if (bust > 0) for (const [a, l] of [[0.9, 1.5], [2.6, 0.9], [4.4, 1.9]]) {
      V3.set(this.a, KX + Math.cos(a) * 1.3, y0, KZ + Math.sin(a) * 1.3); V3.set(this.b, this.a[0] + Math.sin(Game.time * 1.3 + a) * 0.08, y0 - l * e, this.a[2] + Math.cos(Game.time * 1.1 + a) * 0.06); R.seg('cylLow', MAT.cable, this.a, this.b, 0.03);
      if (Math.random() < 0.05) { V3.set(this.d, this.b[0] + (Math.random() - 0.5) * 0.5, this.b[1] - Math.random() * 0.4, this.b[2] + (Math.random() - 0.5) * 0.5); Reactor.arc(this.b, this.d, 4, 0.1, 1); }
    }
    // the current
    if (this.st === 10 && !bust) {
      const n = this.beat >= 1 ? 7 : 2, M = Monster;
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
    // the airlock's inner shutter
    if (this.air > 0.01) { const Q = LAB.air, y = 2.4 * (1 - this.air), zc = (Q[1] + Q[2]) / 2, zw = Q[2] - Q[1]; for (let i = 0; i < 8; i++) { const yy = y + 0.15 + i * 0.3; if (yy < 2.45) R.trs('box', i === 0 ? MAT.hazard : MAT.steel, Q[0], yy, zc, 0, 0, 0, 0.07 + (i % 2) * 0.02, 0.29, zw); } }
  },

  // ---------------------------------------------------------------- PREWITT, posed every frame
  // a point in his own frame (x to his right, y up from the floor, z behind him)
  lp(o, x, y, z) { const m = this.man, c = Math.cos(m.yaw), s = Math.sin(m.yaw); return V3.set(o, m.x + x * c + z * s, y + m.up, m.z - x * s + z * c); },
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
  drawMan() {
    const m = this.man, R = RenderQueue, t = Game.time, sit = m.sit * m.sit * (3 - 2 * m.sit), F = Math.sin(m.ph), mv = Math.min(1, m.sp / 1.7), sh = m.fear * 0.004;
    const SKIN = [0.66, 0.42, 0.315], tr = () => (Math.random() - 0.5) * sh;
    // hips, spine
    const hipY = 0.9 + (0.585 - 0.9) * sit + Math.abs(Math.cos(m.ph)) * 0.025 * mv, br = Math.sin(t * (1.6 + m.fear * 2.4)) * 0.006, held = m.mode === 'taken' ? 1 : 0, lean = held ? Math.sin(t * 7.3) * 0.14 : -0.03 - 0.05 * m.fear * sit, cl = Math.cos(lean), sl = Math.sin(lean);
    const tp = (o, x, y, z) => { const y1 = y * cl - z * sl, z1 = y * sl + z * cl; return this.lp(o, x, hipY + y1, z1 + 0.05 * sit); };
    this.lp(this.P, 0, hipY, 0.05 * sit);
    let it = R.push('ex_torso', MAT.vest); if (it) M4.compose(it.model, this.P[0] + tr(), this.P[1] + br, this.P[2] + tr(), m.yaw + F * 0.06 * mv, lean, F * 0.03 * mv, 1, 1, 1);
    // head: the skull and jaw, hair, eyes behind cracked glasses
    const H = tp(this.a, 0, 0.652 + br, -0.012), hy = m.yaw + m.hy, hp = m.hp - 0.04 + m.jaw * 0.03, hr = Math.sin(t * 0.8) * 0.03 + (m.fear > 0.6 ? tr() * 6 : 0);
    const M = this.hm || (this.hm = M4.create()); M4.compose(M, H[0] + tr(), H[1], H[2] + tr(), hy, hp, hr, 1, 1, 1);
    const hq = (o, x, y, z) => { V3.set(this.g, x, y, z); return M4.transformPoint(o, M, this.g); };
    const put = (name, mat, x, y, z, ya, pi, ro, sx, sy, sz, tint, sd) => { const q = R.push(name, mat, sd); if (!q) return null; M4.compose(this.tm || (this.tm = M4.create()), x, y, z, ya, pi, ro, sx, sy, sz); M4.multiply(q.model, M, this.tm); if (tint) this.tint(q, tint[0], tint[1], tint[2]); return q; };
    // (drawn in small under the sack: only his neck shows, and nothing may come through the cloth)
    const under = this.sackS === 0 || (this.sackS === 1 && this.sackT < 0.75), hd = under ? 0.84 : 1; put('ex_head', MAT.plastic, 0, 0, (1 - hd) * 0.02, 0, 0, 0, hd, 1, hd, SKIN);
    if (under) {
      // the sack: it draws in and out with his breath and flaps when he shouts
      const bz = Math.sin(t * (2.2 + m.fear * 3.4)) * (0.018 + m.fear * 0.016) - m.jaw * 0.05;
      if (this.sackS === 0) Sack.draw(M, 0, 0, 0, 0, 0, 0, 1 - bz * 0.35, 1, 1 + bz, true);
    } else {
      put('ex_hair', MAT.plastic, 0, 0, 0, 0, 0, 0, 1, 1, 1, [0.78, 0.76, 0.72]);
      put('ex_jaw', MAT.plastic, 0, -0.03 - m.jaw * 0.002, 0, 0, -m.jaw * 0.24, 0, 1, 1, 1, SKIN);
      put('sphereLow', MAT.lining, 0, -0.055, -0.066, 0, 0, 0, 0.026, 0.016, 0.026, [0.25, 0.12, 0.12], false);
      const shut = m.blink < 0 ? 1 : 0, ex = clamp(m.hy * 0.004, -0.004, 0.004);
      for (const s of [-1, 1]) {
        put('sphere', MAT.plastic, s * 0.0315, 0.0025, -0.0765, 0, 0, 0, 0.0142, 0.0142, 0.0142, shut ? SKIN : [0.8, 0.74, 0.68], false);
        if (!shut) { put('sphereLow', MAT.toyBlue, s * 0.0315 + ex, 0.0025, -0.0877, 0, 0, 0, 0.0062, 0.0062, 0.0036, [0.8, 1.0, 0.9], false); put('sphereLow', MAT.screen, s * 0.0315 + ex, 0.0025, -0.0899, 0, 0, 0, 0.0028, 0.0028, 0.002, null, false); }
        // (the arms of his glasses)
        hq(this.b, s * 0.0565, 0.006, -0.101); hq(this.c, s * 0.083, 0.012, 0.012); this.tint(R.seg('cylLow', MAT.copper, this.b, this.c, 0.0017, false), 1.1, 0.95, 0.6);
      }
      put('ex_specs', MAT.copper, 0, 0, -0.1035, 0, 0, 0.03, 1, 1, 1, [0.9, 0.8, 0.55]);
      for (const [x0, y0, x1, y1] of [[0.022, 0.016, 0.034, 0.0], [0.034, 0.0, 0.051, -0.006], [0.034, 0.0, 0.03, -0.019], [0.034, 0.0, 0.046, 0.013]]) { hq(this.b, x0, y0, -0.1055); hq(this.c, x1, y1, -0.1055); this.tint(R.seg('cylLow', MAT.plastic, this.b, this.c, 0.0006, false), 1.2, 1.2, 1.2); }
    }
    // his card, clipped to his breast pocket
    if (m.card) { tp(this.b, -0.108, 0.3, -0.118); this.tint(R.trs('box', MAT.plastic, this.b[0], this.b[1], this.b[2], m.yaw + 0.45, lean, 0, 0.055, 0.075, 0.004), 0.95, 0.9, 0.8); tp(this.c, -0.1085, 0.322, -0.1205); R.trs('box', MAT.toyMint, this.c[0], this.c[1], this.c[2], m.yaw + 0.45, lean, 0, 0.05, 0.016, 0.004, false); tp(this.c, -0.1185, 0.292, -0.1165); R.trs('box', MAT.screen, this.c[0], this.c[1], this.c[2], m.yaw + 0.45, lean, 0, 0.02, 0.026, 0.0045, false); }
    // arms: strapped to the chair; loose, held in against him while he rubs his wrists; swinging as he walks
    for (const i of [0, 1]) {
      const s = i ? 1 : -1, A = tp(this.a, s * 0.178, 0.445, 0.02), W = this.b, q = m.reach[i], k = q * q * (3 - 2 * q);
      this.lp(W, s * 0.29, 0.752 + (m.straps[i] ? Math.abs(tr()) * 1.5 : 0), -0.16);
      const w0 = W[0], w1 = W[1], w2 = W[2];
      tp(W, s * 0.045, 0.235 + s * 0.02 + Math.sin(t * 5 + i) * 0.012 * k, -0.26);
      W[0] = w0 + (W[0] - w0) * k; W[1] = w1 + (W[1] - w1) * k; W[2] = w2 + (W[2] - w2) * k;
      // (both hands up, dragging at the thing that has him by the head)
      const up = m.grip; if (up > 0) { hq(this.g, s * 0.1, 0.16 + Math.sin(t * 17 + i * 2) * 0.02, -0.06); const e = up * up * (3 - 2 * up); for (let j = 0; j < 3; j++) W[j] += (this.g[j] - W[j]) * e; }
      // pole: elbows out and back
      const c = Math.cos(m.yaw), sn = Math.sin(m.yaw); V3.set(this.d, s * 0.7 * c + 0.7 * sn, -0.5, -s * 0.7 * sn + 0.7 * c); if (up > 0) { this.d[1] -= up * 0.9; this.d[0] -= up * 0.9 * sn; this.d[2] -= up * 0.9 * c; }
      const E = this.joint(this.c, A, W, 0.275, 0.255, this.d); V3.set(this.f, sn, 0, c);
      this.bone('ex_uparm', A, E, this.f); this.bone('ex_forearm', E, W, this.f);
      // the hand: flat on the chair's arm, or hanging in line with the forearm
      V3.sub(this.e, W, E); V3.normalize(this.e, this.e); const fx = -sn, fz = -c;
      V3.set(this.g, W[0] + (fx * (1 - k) + this.e[0] * k), W[1] + (-0.05 * (1 - k) + this.e[1] * k), W[2] + (fz * (1 - k) + this.e[2] * k));
      V3.set(this.f, -s * c * k, -(1 - k) - 0.01, s * sn * k); const hn = this.bone(i ? 'ex_hand_l' : 'ex_hand_r', W, this.g, this.f); this.tint(hn, SKIN[0], SKIN[1], SKIN[2]);
    }
    // legs
    for (const i of [0, 1]) {
      const s = i ? 1 : -1, ph = m.ph + (i ? Math.PI : 0), A = this.lp(this.a, s * 0.092, hipY - 0.02, 0.05 * sit), W = this.b, up = Math.max(0, Math.sin(ph)) * 0.09 * mv, limp = i ? 0.8 : 1;
      const zs = -0.42 + Math.sin(t * 7 + i) * 0.004 * m.fear, zw = Math.cos(ph) * 0.24 * mv * limp;
      this.lp(W, s * (0.095 + 0.035 * sit), 0.082 + up * (1 - sit), zs * sit + (zw + 0.0) * (1 - sit));
      // (kicking)
      const kc = held * (1 - sit); if (kc > 0) this.lp(W, s * 0.11, 0.1 + 0.2 * Math.max(0, Math.sin(t * 12 + ph)), lerp(zs, 0.05 + 0.3 * Math.sin(t * 12 + ph), kc));
      const c = Math.cos(m.yaw), sn = Math.sin(m.yaw); V3.set(this.d, -sn, 0.35 * sit, -c); const K = this.joint(this.c, A, W, 0.425, 0.42, this.d); V3.set(this.f, sn, 0.001, c);
      if (sit > 0.5) V3.set(this.f, sn * 0.2, -1, c * 0.2);
      this.bone('ex_thigh', A, K, this.f); V3.set(this.f, sn, 0.001, c); this.bone('ex_shin', K, W, this.f);
      if (i && !m.shoe) { this.tint(R.trs('sphere', MAT.canvas, W[0] - sn * 0.06, W[1] - 0.035, W[2] - c * 0.06, m.yaw, 0, 0, 0.034, 0.03, 0.1), 0.7, 0.7, 0.7); continue; }
      it = R.push('ex_shoe', MAT.rubber); if (it) M4.compose(it.model, W[0], W[1], W[2], m.yaw - s * 0.1, held ? -0.5 : -up * 3 * (1 - sit), 0, 1, 1, 1);
    }
  }
};
