// =====================================================================================
// THE THINGS ON THE TAPES, FILMED. The creatures on Dr. Varga's logs and the R&D files, and the GrabPack on the
// training reel, were flat drawings too. Now each is modelled in 3D (signed distance fields, like the people in
// src/91_vhsreal.js), stood on a turntable under a work lamp, lit and rendered once, in slices between frames:
//   THE JESTER (Experiment 1006, on the logs and its file)  a porcelain mask crazed with cracks and grime, two deep black
//        eye holes with one small light far back in the right, a wide grin of little square teeth, a teal jester's
//        hat slumped over to one side with a ball on its tip, a ribbed black neck, the shoulders of a stained coat
//   CHERUBIN CLARA (Experiment 1105)  a guardian-angel doll: a stitched tan face, big hollow eyes, small red lips,
//        blonde curls under a blue bonnet with a red flower, a blue dress with a gold crest, grey feathered wings
//   SCYTHE-HOUND SAMUEL (Experiment 1104)  a dog's white mask with round black eyes, red cheeks and a toothy grin,
//        floppy ears and a striped party hat, a white ruff, a brown upright body with a grey chest sensor and its red
//        light, pink moth wings, the round striped abdomen behind, and his legs ending in black curved blades
//   THE GRABPACK  the pack itself (a steel case, its strap buckles, a cyan gauge glowing in its window), the two
//        cable hoses rising from it and the two hands at their ends, blue and red, in rubber gloves
// Until a shot is ready the old drawing stands in. The hand demonstrations (the hands firing and grabbing) stay as
// they were: they are moving diagrams, not footage.
// Source: [ASSUMED] the look of a product or specimen shot on a turntable under one hard lamp; our own creatures.
// =====================================================================================
const PROP_RES = 52;
const RealProps = {
  shots: {}, queue: [],
  // ---------------------------------------------------------------- shared shapes
  cone(x, y, z, ax, ay, az, bx, by, bz, r1, r2) {
    // a rounded cone from a (radius r1) to b (radius r2)
    const px = x - ax, py = y - ay, pz = z - az, dx = bx - ax, dy = by - ay, dz = bz - az, L2 = dx * dx + dy * dy + dz * dz;
    const h = Math.max(0, Math.min(1, (px * dx + py * dy + pz * dz) / L2)), qx = px - dx * h, qy = py - dy * h, qz = pz - dz * h;
    return Math.sqrt(qx * qx + qy * qy + qz * qz) - (r1 + (r2 - r1) * h);
  },
  // the turntable the subject stands on: a dark steel disc with a rim
  table(x, y, z, top) { return Math.max(Math.hypot(x, z) - 1.6, Math.abs(y - top + 0.09) - 0.09); },

  // ---------------------------------------------------------------- the subjects
  // each: its extent [x from, x to, y from, y to] in units, how it is turned, its field (writes R.d and R.m) and its
  // materials: [albedo (0..1 linear), shine, tightness, wrap, emission]
  SUBJ: {
    jester: {
      box: [-2.0, 2.0, -2.9, 2.35], yaw: 0.28, key: [-0.35, 0.85, 0.4], mats: {
        mask: [[0.72, 0.68, 0.58], 0.5, 40, 0.15], void: [[0.004, 0.003, 0.003], 0, 1, 0], teeth: [[0.62, 0.58, 0.46], 0.5, 50, 0.1],
        gum: [[0.16, 0.02, 0.02], 0.2, 20, 0.1], hat: [[0.06, 0.24, 0.26], 0.06, 8, 0.3], band: [[0.03, 0.05, 0.05], 0.1, 10, 0.2],
        bell: [[0.55, 0.42, 0.14], 0.9, 60, 0], neck: [[0.02, 0.02, 0.022], 0.5, 30, 0], coat: [[0.07, 0.06, 0.055], 0.05, 6, 0.3],
        steel: [[0.08, 0.08, 0.085], 0.6, 40, 0], glint: [[0, 0, 0], 0, 1, 0, [1.6, 1.3, 0.35]]
      },
      field(x, y, z, R) {
        const RC = RealCast, ax = Math.abs(x);
        let d = 9, m = 'mask';
        const put = (v, n) => { if (v < d) { d = v; m = n; } };
        // the mask: a long egg of porcelain, flatter across the face
        let mask = RC.ell(x, y - 0.1, z, 0.82, 1.0, 0.72);
        mask = RC.smin(mask, RC.ell(x, y + 0.55, z - 0.12, 0.62, 0.5, 0.56), 0.25);
        // the eye holes, and the grin cut into it
        const eyeL = RC.ell(ax - 0.36, y - 0.22, z - 0.55, 0.24, 0.31, 0.55);
        const grin = Math.max(RC.ell(x, y + 0.44 - x * x * 0.32, z - 0.55, 0.56, 0.17, 0.5), -RC.ell(x, y + 0.2 - x * x * 0.5, z - 0.55, 0.8, 0.12, 0.6));
        mask = RC.smax(mask, -Math.min(eyeL, grin), 0.03);
        put(mask, 'mask');
        // the dark inside the holes (a shell behind the face), and the one light far back in the right eye
        put(Math.max(RC.ell(x, y - 0.05, z + 0.05, 0.75, 0.92, 0.62), -RC.ell(x, y - 0.05, z + 0.05, 0.7, 0.88, 0.58)) + 0.001, 'void');
        put(RC.sph(x - 0.33, y - 0.18, z - 0.56, 0.03), 'glint');
        // the teeth: two rows of little blocks along the curve of the grin, the gum behind them
        put(RC.ell(x, y + 0.45 - x * x * 0.32, z - 0.54, 0.55, 0.15, 0.06), 'gum');
        for (let k = -6; k <= 6; k++) {
          const tx = k * 0.075, ty = -0.39 + tx * tx * 0.32, by = -0.5 + tx * tx * 0.34;
          put(Math.max(Math.abs(x - tx) - 0.028, Math.abs(y - ty) - 0.045, Math.abs(z - 0.56 - (1 - ax) * 0.06) - 0.05) - 0.006, 'teeth');
          put(Math.max(Math.abs(x - tx) - 0.028, Math.abs(y - by) - 0.04, Math.abs(z - 0.56 - (1 - ax) * 0.06) - 0.05) - 0.006, 'teeth');
        }
        // the hat: a band round the crown, a soft cone slumped to one side, a ball on its tip
        put(Math.max(RC.ell(x, y - 0.62, z + 0.02, 0.9, 0.28, 0.8), Math.abs(y - 0.62) - 0.1), 'band');
        const hat = RC.smin(RC.ell(x, y - 0.88, z + 0.04, 0.84, 0.36, 0.76), this.bend(x, y, z), 0.25);
        put(Math.max(hat, 0.6 - y), 'hat');
        put(RealProps.cone(x, y, z, 0.95, 1.62, -0.15, 1.22, 1.32, -0.2, 0.12, 0.13) + 0.0, 'bell');
        // the neck: rubber rings stacked down into the collar, a steel rod up the back
        let neck = RealProps.cone(x, y, z, 0, -0.75, -0.15, 0, -1.65, -0.2, 0.3, 0.36);
        neck += 0.02 * Math.max(0, Math.sin(y * 34));
        put(neck, 'neck');
        put(RC.cap(x, y, z, 0.2, -0.6, -0.42, 0.22, -1.7, -0.45, 0.05), 'steel');
        // the stained coat over the shoulders, its collar turned up
        let coat = RC.ell(x, y + 2.15, z + 0.2, 1.62, 0.7, 0.62);
        coat = RC.smin(coat, RC.ell(x, y + 2.75, z + 0.02, 1.36, 0.95, 0.62), 0.2);
        coat = RC.smin(coat, Math.max(RealProps.cone(x, y, z, 0, -1.9, -0.2, 0, -1.3, -0.22, 0.62, 0.5), -RealProps.cone(x, y, z, 0, -2.0, -0.2, 0, -1.2, -0.22, 0.52, 0.42), 0.35 - z + (y + 1.6) * 0.6), 0.05);
        put(coat, 'coat');
        R.d = d; R.m = m; return d;
      },
      // the hat's cone, bent over from the crown to the right and down
      bend(x, y, z) {
        let best = 9; const N = 6;
        for (let i = 0; i < N; i++) {
          const a = i / N, b = (i + 1) / N, P = u => [Math.sin(u * 1.9) * 0.95, 0.95 + Math.sin(u * 2.6) * 0.75, -0.1 - u * 0.05];
          const p0 = P(a), p1 = P(b);
          best = Math.min(best, RealProps.cone(x, y, z, p0[0], p0[1], p0[2], p1[0], p1[1], p1[2], 0.6 * (1 - a) + 0.06, 0.6 * (1 - b) + 0.06));
        }
        return best;
      },
      tint(m, x, y, z, a) {
        if (m === 'mask') {
          // crazing, a brown grime in the hollows, a chip off the cheek
          const cr = Math.abs(RealCast.noise(x * 9, y * 9, z * 9) - 0.5) < 0.018 ? 0.45 : 1, grime = 0.75 + 0.3 * RealCast.noise(x * 4, y * 4 + 7, z * 4);
          return [a[0] * cr * grime, a[1] * cr * grime * 0.96, a[2] * cr * grime * 0.86];
        }
        if (m === 'hat') { const f = 0.8 + 0.35 * RealCast.noise(x * 30, y * 6, z * 30); return [a[0] * f, a[1] * f, a[2] * f]; }
        if (m === 'coat') { const f = 0.8 + 0.4 * RealCast.noise(x * 12, y * 12, z * 12); return [a[0] * f, a[1] * f * 0.95, a[2] * f * 0.9]; }
        return a;
      }
    },
    cherub: {
      box: [-2.0, 2.0, -2.9, 2.2], yaw: -0.25, key: [-0.5, 0.7, 0.55], mats: {
        face: [[0.62, 0.44, 0.3], 0.1, 12, 0.35], void: [[0.004, 0.003, 0.003], 0, 1, 0], lips: [[0.5, 0.04, 0.05], 0.4, 30, 0.2],
        curls: [[0.78, 0.6, 0.22], 0.35, 14, 0.2], bonnet: [[0.1, 0.2, 0.55], 0.08, 10, 0.3], flower: [[0.6, 0.04, 0.04], 0.1, 10, 0.3],
        dress: [[0.08, 0.16, 0.48], 0.08, 10, 0.3], crest: [[0.7, 0.5, 0.12], 0.9, 50, 0], lace: [[0.8, 0.78, 0.72], 0.05, 8, 0.4],
        wing: [[0.36, 0.36, 0.38], 0.08, 8, 0.4], stitch: [[0.2, 0.1, 0.06], 0, 1, 0.3]
      },
      field(x, y, z, R) {
        const RC = RealCast, ax = Math.abs(x);
        let d = 9, m = 'face';
        const put = (v, n) => { if (v < d) { d = v; m = n; } };
        // the doll's face: round, a button nose, the eye holes deep and wide
        let face = RC.ell(x, y, z, 0.78, 0.82, 0.74);
        face = RC.smin(face, RC.sph(x, y + 0.1, z - 0.74, 0.07), 0.05);
        face = RC.smax(face, -RC.ell(ax - 0.3, y - 0.12, z - 0.6, 0.2, 0.24, 0.4), 0.03);
        put(face, 'face');
        put(Math.max(RC.ell(x, y, z + 0.02, 0.7, 0.75, 0.62), -RC.ell(x, y, z + 0.02, 0.66, 0.71, 0.58)), 'void');
        put(RC.ell(x, y + 0.36, z - 0.68, 0.12, 0.05, 0.08), 'lips');
        // the curls round her face, the bonnet over them tied under the chin, the flower on its brim
        let curls = 9; for (let k = 0; k < 14; k++) { const a = Math.PI * (0.12 + k / 13 * 0.76) + Math.PI, r = 0.86; curls = Math.min(curls, RC.sph(x - Math.cos(a) * r * (k % 2 ? 1 : 0.95), y + Math.sin(a) * -0.9 * -1 - 0.15 - (k % 2) * 0.05, z + 0.05, 0.19)); }
        for (const s of [-1, 1]) for (let k = 0; k < 4; k++) curls = Math.min(curls, RC.sph(ax - 0.8 - k * 0.03, y + 0.2 + k * 0.2, z + 0.1 - k * 0.04, 0.17));
        put(curls, 'curls');
        let bon = Math.max(RC.ell(x, y - 0.18, z + 0.08, 1.02, 1.02, 0.98), -RC.ell(x, y - 0.18, z + 0.14, 0.94, 0.94, 0.96), z - 0.2 + (y - 0.2) * 0.35);
        bon = Math.min(bon, RC.cap(x, y, z, -0.55, -0.6, 0.25, 0.55, -0.6, 0.25, 0.04));
        put(bon, 'bonnet');
        put(RC.sph(x + 0.6, y - 0.62, z - 0.45, 0.13) - 0.02 * Math.sin(Math.atan2(y - 0.62, x + 0.6) * 5), 'flower');
        // the neck ruffle, the dress, the gold crest on it, the wings behind
        put(RC.ell(x, y + 0.98, z + 0.05, 0.62, 0.12, 0.5) - 0.03 * Math.sin(Math.atan2(z, x) * 14), 'lace');
        let dress = RealProps.cone(x, y, z, 0, -1.0, -0.05, 0, -2.6, 0.0, 0.5, 1.25);
        put(dress, 'dress');
        put(RC.ell(x, y + 1.45, z - 0.72 - (y + 1.45) * 0.05, 0.16, 0.2, 0.05), 'crest');
        for (const s of [-1, 1]) { const wx = x - s * 0.95, wy = y + 1.2; put(Math.max(RC.ell(wx * Math.cos(0.5) - wy * Math.sin(0.5) * s, wx * Math.sin(0.5) * s + wy * Math.cos(0.5), z + 0.55, 0.42, 0.95, 0.08), -z - 0.2 - 0.4) - 0.03 * Math.sin(wy * 18), 'wing'); }
        R.d = d; R.m = m; return d;
      },
      tint(m, x, y, z, a) {
        if (m === 'face') { const st = Math.abs(x - 0.02 * Math.sin(y * 9)) < 0.012 && y > 0.3 ? 0.4 : Math.abs(y - 0.45) < 0.01 && Math.abs(x) < 0.5 ? 0.55 : 1, blush = Math.max(0, 1 - Math.hypot(Math.abs(x) - 0.42, y + 0.2) / 0.18) * 0.35, f = 0.9 + 0.15 * RealCast.noise(x * 20, y * 20, z * 20); return [a[0] * st * f * (1 + blush), a[1] * st * f * (1 - blush * 0.3), a[2] * st * f * (1 - blush * 0.3)]; }
        if (m === 'curls') { const f = 0.75 + 0.45 * RealCast.noise(x * 25, y * 25, z * 25); return [a[0] * f, a[1] * f, a[2] * f]; }
        if (m === 'dress' || m === 'bonnet') { const f = 0.82 + 0.3 * RealCast.noise(x * 14, y * 14, z * 14); return [a[0] * f, a[1] * f, a[2] * f]; }
        return a;
      }
    },
    hound: {
      box: [-2.4, 2.4, -2.8, 2.3], yaw: 0.35, key: [-0.4, 0.8, 0.5], mats: {
        mask: [[0.74, 0.72, 0.66], 0.3, 30, 0.2], void: [[0.004, 0.003, 0.003], 0, 1, 0], cheek: [[0.55, 0.06, 0.06], 0.2, 20, 0.2],
        teeth: [[0.66, 0.62, 0.5], 0.5, 50, 0.1], gum: [[0.14, 0.02, 0.02], 0.1, 10, 0.1], ear: [[0.36, 0.22, 0.12], 0.05, 8, 0.4],
        hat: [[0.55, 0.05, 0.05], 0.15, 20, 0.3], stripe: [[0.75, 0.72, 0.66], 0.15, 20, 0.3], ruff: [[0.78, 0.76, 0.7], 0.05, 8, 0.4],
        body: [[0.3, 0.17, 0.08], 0.1, 12, 0.3], sensor: [[0.3, 0.31, 0.33], 0.8, 60, 0], red: [[0.2, 0, 0], 0.5, 40, 0, [1.5, 0.15, 0.08]],
        wing: [[0.48, 0.2, 0.42], 0.1, 10, 0.4], abdomen: [[0.42, 0.3, 0.16], 0.15, 14, 0.3], band: [[0.12, 0.07, 0.04], 0.15, 14, 0.3],
        blade: [[0.015, 0.015, 0.018], 0.9, 80, 0], wrap: [[0.62, 0.58, 0.48], 0.05, 6, 0.4], leg: [[0.34, 0.24, 0.14], 0.1, 10, 0.3]
      },
      field(x, y, z, R) {
        const RC = RealCast, ax = Math.abs(x), hy = y - 0.55;
        let d = 9, m = 'mask';
        const put = (v, n) => { if (v < d) { d = v; m = n; } };
        // the dog's head: a white mask, a muzzle, the round black eyes, red cheeks, the grin full of teeth
        let head = RC.ell(x, hy, z, 0.72, 0.66, 0.66);
        head = RC.smin(head, RC.ell(x, hy + 0.25, z - 0.5, 0.42, 0.3, 0.36), 0.2);
        head = RC.smax(head, -RC.sph(ax - 0.3, hy - 0.12, z - 0.72, 0.15), 0.03);
        const grin = RC.ell(x, hy + 0.36 - x * x * 0.4, z - 0.8, 0.36, 0.1, 0.25);
        head = RC.smax(head, -grin, 0.02);
        put(head, 'mask');
        put(Math.max(RC.ell(x, hy + 0.1, z - 0.15, 0.62, 0.56, 0.56), -RC.ell(x, hy + 0.1, z - 0.15, 0.58, 0.52, 0.52)), 'void');
        put(RC.ell(x, hy + 0.36 - x * x * 0.4, z - 0.66, 0.34, 0.08, 0.06), 'gum');
        for (let k = -4; k <= 4; k++) { const tx = k * 0.07; put(Math.max(Math.abs(x - tx) - 0.026, Math.abs(y - 0.55 + 0.32 - tx * tx * 0.4) - 0.04, Math.abs(z - 0.72) - 0.04) - 0.005, 'teeth'); }
        for (const s of [-1, 1]) put(RC.ell(x - s * 0.44, hy + 0.12, z - 0.5, 0.13, 0.1, 0.08), 'cheek');
        put(RC.sph(x - 0.3, hy - 0.11, z - 0.69, 0.025), 'red');
        // the floppy ears
        for (const s of [-1, 1]) put(RC.ell(x - s * 0.72, hy + 0.2, z + 0.05, 0.14, 0.42, 0.24) - 0.0, 'ear');
        // the party hat, striped, tipped back, a pompom
        const hx = x + 0.1, hyy = hy - 0.5, hz = z + 0.1;
        const hat = RealProps.cone(hx, hyy, hz, 0, 0, 0, 0.15, 0.95, -0.15, 0.36, 0.03);
        put(hat, Math.sin((hyy + hx * 0.15) * 22) > 0 ? 'hat' : 'stripe');
        put(RC.sph(hx - 0.16, hyy - 1.02, hz + 0.16, 0.11), 'hat');
        // the ruff under the chin
        put(RC.ell(x, y + 0.25, z, 0.86, 0.16, 0.72) - 0.05 * Math.sin(Math.atan2(z, x) * 16), 'ruff');
        // the upright body, its chest sensor and the red light in it
        put(RC.ell(x, y + 0.95, z, 0.52, 0.75, 0.45), 'body');
        put(RC.ell(x, y + 0.82, z - 0.42, 0.2, 0.2, 0.08), 'sensor');
        put(RC.sph(x, y + 0.82, z - 0.5, 0.05), 'red');
        // the moth wings behind the shoulders
        for (const s of [-1, 1]) put(RC.ell(x - s * 0.9, y + 0.55, z + 0.45, 0.62, 0.42, 0.04), 'wing');
        // the round striped abdomen behind and below
        put(RC.ell(x + 0.2, y + 1.55, z + 1.0, 0.95, 0.7, 0.85), Math.sin((z + 1.0) * 12) > 0.4 ? 'band' : 'abdomen');
        // the legs: bandaged, jointed high, each ending in a black blade to the floor
        const legs = [[-0.5, -1.3, 0.3, -1.1, -0.6, 0.9], [0.5, -1.3, 0.3, 1.1, -0.6, 0.9], [-0.7, -1.8, 0.9, -1.55, -1.0, 0.8], [0.9, -1.8, 0.9, 1.75, -1.0, 0.8], [-0.2, -1.9, 1.5, -0.9, -1.1, 2.0], [0.6, -1.9, 1.5, 1.3, -1.1, 2.0]];
        for (const [x0, y0, z0, kx, ky, kz] of legs) {
          const sx = Math.sign(kx);
          const up = RC.cap(x, y, z, x0, y0, z0, kx, ky, kz - 1.0, 0.07), low = RC.cap(x, y, z, kx, ky, kz - 1.0, kx + sx * 0.3, -2.3, kz - 1.1, 0.06);
          const lg = Math.min(up, low); put(lg, Math.sin(y * 40 + x * 8) > 0.3 ? 'wrap' : 'leg');
          put(Math.max(RC.ell(x - kx - sx * 0.35, y + 2.45, z - kz + 1.1, 0.3, 0.2, 0.03), -RC.ell(x - kx - sx * 0.2, y + 2.35, z - kz + 1.1, 0.3, 0.18, 0.2)), 'blade');
        }
        R.d = d; R.m = m; return d;
      },
      tint(m, x, y, z, a) {
        if (m === 'mask') { const f = 0.85 + 0.2 * RealCast.noise(x * 8, y * 8, z * 8); return [a[0] * f, a[1] * f, a[2] * f * 0.95]; }
        if (m === 'wing') { const v = Math.abs(Math.sin(Math.atan2(y + 0.55, Math.abs(x) - 0.9) * 7)) < 0.08 ? 0.5 : 1; return [a[0] * v, a[1] * v, a[2] * v]; }
        if (m === 'ruff' || m === 'wrap' || m === 'body') { const f = 0.82 + 0.3 * RealCast.noise(x * 18, y * 18, z * 18); return [a[0] * f, a[1] * f, a[2] * f]; }
        return a;
      }
    },
    pack: {
      box: [-2.4, 2.4, -2.5, 2.6], yaw: 0.5, key: [-0.5, 0.75, 0.45], mats: {
        case: [[0.1, 0.095, 0.09], 0.55, 30, 0.1], trim: [[0.2, 0.19, 0.18], 0.8, 60, 0], screen: [[0.0, 0.02, 0.03], 0.9, 90, 0, [0.15, 0.75, 0.95]],
        strap: [[0.05, 0.035, 0.025], 0.15, 12, 0.3], buckle: [[0.45, 0.44, 0.42], 0.9, 70, 0], hose: [[0.02, 0.02, 0.022], 0.35, 20, 0.1],
        blue: [[0.04, 0.1, 0.5], 0.5, 35, 0.2], red: [[0.55, 0.08, 0.1], 0.5, 35, 0.2], bolt: [[0.35, 0.3, 0.2], 0.8, 50, 0]
      },
      field(x, y, z, R) {
        const RC = RealCast;
        let d = 9, m = 'case';
        const put = (v, n) => { if (v < d) { d = v; m = n; } };
        const box = (px, py, pz, bx, by, bz, r) => { const qx = Math.abs(px) - bx, qy = Math.abs(py) - by, qz = Math.abs(pz) - bz; return Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0) - r; };
        // the case: a rounded steel box, its rim, the window with the gauge, bolts at its corners
        put(box(x, y + 0.6, z, 0.7, 0.9, 0.35, 0.12), 'case');
        put(Math.max(box(x, y + 0.6, z, 0.74, 0.94, 0.36, 0.12), -box(x, y + 0.6, z - 0.1, 0.66, 0.86, 0.4, 0.1)), 'trim');
        put(box(x, y - 0.0, z - 0.44, 0.46, 0.15, 0.02, 0.02), 'screen');
        for (const sx of [-1, 1]) for (const sy of [-1, 1]) put(RC.sph(x - sx * 0.6, y + 0.6 - sy * 0.8, z - 0.47, 0.05), 'bolt');
        // the straps over the top and their buckles
        for (const sx of [-1, 1]) { put(box(x - sx * 0.45, y + 0.5, z + 0.5, 0.12, 0.95, 0.03, 0.01), 'strap'); put(box(x - sx * 0.45, y - 0.15, z + 0.56, 0.15, 0.08, 0.03, 0.01), 'buckle'); }
        // the hoses: each a curve of short pieces from the shoulder of the case up to its hand
        for (const s of [-1, 1]) {
          let hose = 9; const P = u => [s * (0.6 + Math.sin(u * 2.2) * 0.75), 0.3 + u * 1.6 - u * u * 0.2, 0.1 - u * 0.2]; let p0 = P(0);
          for (let i = 1; i <= 7; i++) { const p1 = P(i / 7); hose = Math.min(hose, RC.cap(x, y, z, p0[0], p0[1], p0[2], p1[0], p1[1], p1[2], 0.075)); p0 = p1; }
          hose += 0.012 * Math.max(0, Math.sin((y) * 40));
          put(hose, 'hose');
          // the hand: a rubber glove, palm forward, fingers together and a thumb out
          const e = P(1), hx = x - e[0], hy = y - e[1] - 0.35, hz = z - e[2];
          let hand = RC.ell(hx, hy, hz, 0.3, 0.34, 0.13);
          for (let f = 0; f < 4; f++) hand = RC.smin(hand, RC.cap(hx, hy, hz, -0.2 + f * 0.13, 0.22, 0, -0.22 + f * 0.135, 0.56 - Math.abs(f - 1.5) * 0.07, 0.02, 0.058), 0.05);
          hand = RC.smin(hand, RC.cap(hx, hy, hz, -s * 0.22, -0.05, 0.03, -s * 0.42, 0.18, 0.1, 0.065), 0.05);
          hand = RC.smin(hand, RC.cap(hx, hy, hz, 0, -0.25, 0, 0, -0.42, 0, 0.16), 0.05);
          put(hand, s < 0 ? 'blue' : 'red');
        }
        R.d = d; R.m = m; return d;
      },
      tint(m, x, y, z, a) {
        if (m === 'case' || m === 'trim') { const f = 0.75 + 0.45 * RealCast.noise(x * 10, y * 10, z * 10), scr = Math.abs(RealCast.noise(x * 40, y * 3, z * 40) - 0.5) < 0.02 ? 1.8 : 1; return [a[0] * f * scr, a[1] * f * scr, a[2] * f * scr]; }
        if (m === 'screen') return Math.abs(y - 0.0) < 0.04 && x < 0.2 ? a : [a[0], a[1], a[2]];
        return a;
      }
    }
  },
  // which subject a tape's shot is
  of(who) { return who === 'monster' || who === 'monster:epx' ? 'jester' : who === 'monster:cherub' ? 'cherub' : who === 'monster:seraph' ? 'hound' : who === 'item:pack' ? 'pack' : null; },

  // ---------------------------------------------------------------- rendering (the same way as the people)
  want(who) {
    const k = this.of(who); if (!k || this.shots[k]) return;
    const S = this.SUBJ[k], W = Math.round((S.box[1] - S.box[0]) * PROP_RES), H = Math.round((S.box[3] - S.box[2]) * PROP_RES);
    this.shots[k] = { ready: false, cv: null };
    this.queue.push({ k, S, W, H, row: 0, data: new Uint8ClampedArray(W * H * 4), R: { d: 0, m: '' }, out: [0, 0, 0] });
  },
  ready(who) { const k = this.of(who); return !!(k && this.shots[k] && this.shots[k].ready); },
  pump(ms) {
    const clock = typeof performance !== 'undefined' && performance.now ? () => performance.now() : () => Date.now(), t0 = clock();
    while (this.queue.length && clock() - t0 < ms) {
      const J = this.queue[0];
      if (this.row(J)) { this.queue.shift(); this.finish(J); }
    }
  },
  f(J, x, y, z) { const cy = Math.cos(J.S.yaw), sy = Math.sin(J.S.yaw); return J.S.field(x * cy - z * sy, y, x * sy + z * cy, J.R); },
  row(J) {
    const S = J.S, y = S.box[3] - (J.row + 0.5) / PROP_RES;
    for (let i = 0; i < J.W; i++) {
      const x = S.box[0] + (i + 0.5) / PROP_RES, o = (J.row * J.W + i) * 4;
      let z = 2.6, hit = false;
      for (let k = 0; k < 80; k++) { const d = this.f(J, x, y, z); if (d < 0.002) { hit = true; break; } z -= Math.max(0.004, d * 0.9); if (z < -2.6) break; }
      if (!hit) { J.data[o + 3] = 0; continue; }
      this.shade(J, x, y, z);
      J.data[o] = J.out[0]; J.data[o + 1] = J.out[1]; J.data[o + 2] = J.out[2]; J.data[o + 3] = 255;
    }
    return ++J.row >= J.H;
  },
  shade(J, px, py, pz) {
    const S = J.S, R = J.R, f = (x, y, z) => this.f(J, x, y, z);
    f(px, py, pz); const m = R.m, M = S.mats[m] || S.mats[Object.keys(S.mats)[0]];
    const e = 0.004, n = [
      f(px + e, py - e, pz - e) - f(px - e, py - e, pz + e) - f(px - e, py + e, pz - e) + f(px + e, py + e, pz + e),
      -f(px + e, py - e, pz - e) - f(px - e, py - e, pz + e) + f(px - e, py + e, pz - e) + f(px + e, py + e, pz + e),
      -f(px + e, py - e, pz - e) + f(px - e, py - e, pz + e) - f(px - e, py + e, pz - e) + f(px + e, py + e, pz + e)];
    const nl = Math.hypot(n[0], n[1], n[2]) || 1; n[0] /= nl; n[1] /= nl; n[2] /= nl;
    const cyw = Math.cos(S.yaw), syw = Math.sin(S.yaw), mx = px * cyw - pz * syw, mz = px * syw + pz * cyw;
    const a = S.tint ? S.tint(m, mx, py, mz, M[0]) : M[0], spec = M[1], gloss = M[2], wrap = M[3], emit = M[4];
    let ao = 0; for (let k = 1; k <= 4; k++) { const h = 0.04 * k * k; ao += (h - f(px + n[0] * h, py + n[1] * h, pz + n[2] * h)) / (k * k); }
    ao = Math.max(0.1, 1 - ao * 2.6);
    // one hard work lamp overhead (its shadow), a dim cold fill, a rim from behind
    const K = S.key, lights = [[K[0], K[1], K[2], 1.0, 0.92, 0.8, 1.6, 1], [0.8, 0.1, 0.4, 0.55, 0.65, 0.85, 0.16, 0], [0.5, 0.4, -0.75, 0.8, 0.85, 1.0, 0.55, 0]];
    let r = 0, g = 0, b = 0;
    for (const L of lights) {
      const ll = Math.hypot(L[0], L[1], L[2]), lx = L[0] / ll, ly = L[1] / ll, lz = L[2] / ll, nd = n[0] * lx + n[1] * ly + n[2] * lz;
      let dif = Math.max(0, (nd + wrap) / (1 + wrap));
      if (L[7] && dif > 0) { let sh = 1, t = 0.04; for (let i = 0; i < 20 && t < 3.5; i++) { const h = f(px + lx * t, py + ly * t, pz + lz * t); if (h < 0.002) { sh = 0; break; } sh = Math.min(sh, 5 * h / t); t += Math.max(0.03, h); } dif *= 0.08 + 0.92 * Math.max(0, sh); }
      const hx = lx, hy = ly, hz = lz + 1, hl = Math.hypot(hx, hy, hz), nh = Math.max(0, (n[0] * hx + n[1] * hy + n[2] * hz) / hl);
      const sp = spec * Math.pow(nh, gloss) * (nd > 0 ? 1 : 0) * (0.3 + Math.pow(1 - Math.max(0, n[2]), 4));
      r += L[3] * L[6] * (a[0] * dif + sp); g += L[4] * L[6] * (a[1] * dif + sp); b += L[5] * L[6] * (a[2] * dif + sp);
    }
    r += a[0] * 0.1 * ao; g += a[1] * 0.1 * ao; b += a[2] * 0.11 * ao;
    r *= 0.5 + 0.5 * ao; g *= 0.5 + 0.5 * ao; b *= 0.5 + 0.5 * ao;
    if (emit) { r += emit[0]; g += emit[1]; b += emit[2]; }
    const tone = v => { v *= 0.95; if (v > 0.78) v = 0.78 + 0.22 * (1 - Math.exp(-(v - 0.78) / 0.22)); return 255 * Math.pow(Math.max(0, v), 1 / 2.2); };
    J.out[0] = tone(r); J.out[1] = tone(g); J.out[2] = tone(b);
  },
  finish(J) {
    const cv = document.createElement('canvas'); cv.width = J.W; cv.height = J.H; cv.setAttribute('width', J.W); cv.setAttribute('height', J.H); cv._wantReal = true;
    const c = cv.getContext('2d'), img = c.createImageData(J.W, J.H); img.data.set(J.data); c.putImageData(img, 0, 0);
    // where it stands: the lowest row with anything in it (it is stood on the turntable there)
    let foot = J.H - 1; for (; foot > 0; foot--) { let any = false; for (let i = 0; i < J.W; i++) if (J.data[(foot * J.W + i) * 4 + 3]) { any = true; break; } if (any) break; }
    this.shots[J.k].foot = foot + 1; this.shots[J.k].cv = cv; this.shots[J.k].ready = true;
  },

  // ---------------------------------------------------------------- the shot: the room, the turntable, the subject
  draw(c, x, y, w, h, who, t) {
    const k = this.of(who), S = this.SUBJ[k], cv = this.shots[k].cv;
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    // a dark workshop wall, the lamp's pool of light on it, the bench
    let g = c.createRadialGradient(x + w * 0.5, y + h * 0.25, 10, x + w * 0.5, y + h * 0.5, w * 0.7);
    g.addColorStop(0, 'rgb(78,68,56)'); g.addColorStop(0.6, 'rgb(30,26,22)'); g.addColorStop(1, 'rgb(10,9,8)');
    c.fillStyle = g; c.fillRect(x, y, w, h);
    c.fillStyle = 'rgba(0,0,0,0.25)'; for (let i = 0; i < 9; i++) c.fillRect(x + i * w / 9, y, 2, h * 0.78);
    g = c.createLinearGradient(0, y + h * 0.78, 0, y + h); g.addColorStop(0, 'rgb(46,38,30)'); g.addColorStop(1, 'rgb(16,13,11)');
    c.fillStyle = g; c.fillRect(x, y + h * 0.78, w, h * 0.22);
    // the turntable, its shadow
    const cx = x + w * 0.5, fy = y + h * 0.86;
    c.fillStyle = 'rgba(0,0,0,0.55)'; c.beginPath(); c.ellipse(cx + 8, fy + 6, w * 0.3, h * 0.06, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgb(34,32,30)'; c.beginPath(); c.ellipse(cx, fy, w * 0.28, h * 0.055, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgb(60,56,52)'; c.beginPath(); c.ellipse(cx, fy - 4, w * 0.27, h * 0.05, 0, 0, Math.PI * 2); c.fill();
    // the subject, turning a little on the table, breathing if it lives
    const unit = h / (S.box[3] - S.box[2]) * 0.8, sw = cv.width / PROP_RES * unit, sh = cv.height / PROP_RES * unit;
    const breathe = k === 'pack' ? 1 : 1 + Math.sin(t * 1.4) * 0.008;
    c.translate(cx, fy - 6); c.rotate(Math.sin(t * 0.6) * 0.035); c.scale(breathe, breathe);
    c.imageSmoothingEnabled = true; c.drawImage(cv, S.box[0] * unit, -this.shots[k].foot / PROP_RES * unit, sw, sh);
    c.restore();
    // the lamp's glare across the lens
    g = c.createRadialGradient(x + w * 0.5, y, 4, x + w * 0.5, y, w * 0.45); g.addColorStop(0, 'rgba(255,230,190,0.18)'); g.addColorStop(1, 'rgba(255,230,190,0)'); c.fillStyle = g; c.fillRect(x, y, w, h);
  }
};

(() => {
  // the tapes' full-frame shots of these subjects use the models as soon as they are ready
  const old = drawPortrait;
  drawPortrait = function (c, x, y, w, h, who, t, talking, hide) {
    if (x === 0 && y === 0 && w === VHS_W && RealProps.of(who)) { RealProps.want(who); if (RealProps.ready(who)) { RealProps.draw(c, x, y, w, h, who, t); return; } }
    return old.apply(this, arguments);
  };
  const play = VHS.play, draw = VHS.draw;
  VHS.play = function (id, onDone) { const r = play.call(this, id, onDone); const tp = TAPES[id]; if (tp && tp.people) for (const w of tp.people) RealProps.want(w); return r; };
  VHS.draw = function () { RealProps.pump(this.time < 1.6 ? 20 : 8); return draw.apply(this, arguments); };
})();
