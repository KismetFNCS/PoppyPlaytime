// =====================================================================================
// THE LEFT HAND: your BLUE hand on the GrabPack 3.0, the whole chapter through (there is no other left hand).
//   It is the only hand the blue scanners read. A plain blue glove, like the one in the player's picture, until you
//   take the negation formula off Harlan: from then on three short, fat tubes stand on its knuckles, loaded with it
//   (LeftHand.formula, 0-3 doses) - bottle green and glowing - and each dose you fire into the Prototype empties
//   one of them, grey.
//   Colours: the tubes are painted steel, olive-grey (0.5 / 0.49 / 0.41) with lighter cut ends; loaded, bottle
//   green (0.2 / 0.62 / 0.26).
// =====================================================================================
// the three tubes on the blue hand's knuckles, in glove space (x across, the thumb on -x; y out of the back of the
// hand; z toward the fingertips): length, radius, how far they lift off the back, their knuckle ends (x, y, z) and
// how much each fans out
const KNUCKLE_TUBES = { L: 0.06, R: 0.018, lift: 0.35, x: [-0.04, -0.009, 0.022], y: 0.03, z: [0.03, 0.036, 0.032], fan: [0.12, 0, -0.12] };
// the same tubes on the game's own sculpted blue glove (19_sculpt GLOVE: its index, middle and ring fingers
// stand at GLOVE.fx, the knuckles run across at z 0.018 and the back of the hand is at y 0.038),
// a little slimmer so each one sits within its finger's width
const SCULPT_TUBES = { L: 0.058, R: 0.0152, lift: 0.35, x: GLOVE.fx.slice(0, 3), y: 0.04, z: [0.012, 0.016, 0.012], fan: [0.1, 0, -0.1] };
const LeftHand = {
  blue: true, gear: false, cur: 'BLUE', swapT: 0, formula: 0, kick: 0,
  L: M4.create(), W: M4.create(), a: V3.create(), b: V3.create(), c: V3.create(), p: V3.create(), tmp: V3.create(),

  reset() { this.formula = 0; this.kick = 0; this.swapT = 0; },
  // (after a checkpoint load: the tubes are only ever loaded inside the fight, which loads them itself)
  sync() { this.formula = 0; this.kick = 0; this.swapT = 0; },
  // 0..1 through a left-hand swap for the viewmodel: there is only the one hand, so never
  swapK() { return -1; },
  needBlue() { return false; },
  canCrank() { return true; },
  crank() { sfx('gearRatchet', Player.body.pos); },
  stun() { return 1.3; },
  // (the green-marked targets take the PRESSURE hand on the right: the blue hand only latches and carries)
  pressing() { return false; },
  onFire() {},
  update(dt) { this.kick = Math.max(0, this.kick - dt * 4); },

  // ---------------------------------------------------------------- drawing
  // a part on the glove, in the glove model's own space (x across, y out of the back, z along the fingers;
  // the wrist at z -0.13), through the glove's world matrix M
  part(M, mesh, mat, x, y, z, yaw, pitch, roll, sx, sy, sz, shadow) {
    const it = RenderQueue.push(mesh, mat, shadow);
    if (!it) return null;
    M4.compose(this.L, x, y, z, yaw, pitch, roll, sx, sy, sz);
    M4.multiply(it.model, M, this.L);
    return it;
  },
  // the glove's fittings: the three tubes on its knuckles, once there is a formula to put in them
  tubed() { return this.formula > 0 || (typeof HarlanHost !== 'undefined' && HarlanHost.negation()); },
  fittings(M, it, shadow) { if (this.tubed()) this.tubes(M, shadow); },
  // on the game's own sculpted blue glove: the same tubes on its knuckles (SCULPT_TUBES)
  fittingsSculpt(M, shadow) { if (this.tubed()) this.tubes(M, shadow, SCULPT_TUBES); },
  // the three tubes (ref 298): fat cylinders, about a finger wide, one on the knuckle of each of the index, middle
  // and ring fingers, lying back along the back of the hand toward the wrist and lifted a little off it, fanning
  // out slightly. Each has a rounded end on the knuckle, a steel collar, a dark band, a bright rim and a flat cut
  // end with its bore toward the wrist.
  tubes(M, shadow, spec) {
    const pr = typeof Gear !== 'undefined' ? clamp(Gear.pressure || 0, 0, 1) : 0, K = spec || KNUCKLE_TUBES;
    // (the thumb is on -x: the index knuckle is the -x one). The axis runs from the knuckle toward the wrist
    // (-z), tipped up out of the back of the hand by K.lift
    const L = K.L, R = K.R, PIT = -(Math.PI / 2 - K.lift), sp = Math.sin(PIT), cp = Math.cos(PIT);
    // grey, except in the final fight: there the tubes hold the negation formula (LeftHand.formula, 0-3 doses),
    // bottle green and glowing, and each dose you fire into the Prototype empties one tube
    const doses = clamp(this.formula || 0, 0, 3);
    const green = [0.2 + 0.08 * pr, 0.62 + 0.25 * pr, 0.26 + 0.06 * pr], grey = [0.5 + 0.28 * pr, 0.49 - 0.04 * pr, 0.41 - 0.1 * pr];
    for (let i = 0; i < 3; i++) {
      const neg = i < doses, body = neg ? green : grey, glow = neg ? 0.05 + 0.3 * pr : 0;
      const yw = K.fan[i], ax = sp * Math.sin(yw), ay = cp, az = sp * Math.cos(yw), bx = K.x[i], by = K.y, bz = K.z[i];
      const at = (s, mat, r, h, k, mesh) => {
        const it = this.part(M, mesh || 'cyl', mat, bx + ax * s, by + ay * s, bz + az * s, yw, PIT, 0, r, h, r, shadow);
        if (it && k) { it.tint[0] = k[0]; it.tint[1] = k[1]; it.tint[2] = k[2]; }
        return it;
      };
      const g1 = at(0, MAT.paintMetal, R, R, body, 'sphereLow');              // the rounded end on the knuckle
      const g2 = at(L / 2, MAT.paintMetal, R, L, body);                       // the cylinder
      for (const g of [g1, g2]) if (g) { g.emis[0] = 0.1 * glow; g.emis[1] = glow; g.emis[2] = 0.25 * glow; }
      at(0.01, MAT.steel, R * 1.06, 0.006, [0.6, 0.6, 0.62]);                 // a steel collar near the knuckle
      at(L * 0.45, MAT.rubber, R * 1.04, 0.006, [0.55, 0.55, 0.5]);           // its dark band
      at(L - 0.006, MAT.steel, R * 1.04, 0.004, [0.8, 0.78, 0.7]);            // the rim
      at(L + 0.0015, MAT.paintMetal, R * 0.96, 0.003, neg ? [0.3, 0.7, 0.36] : [0.78, 0.75, 0.62]);   // the flat cut end
      at(L + 0.0028, MAT.rubber, R * 0.45, 0.002, [0.7, 0.7, 0.68]);          // and its bore
    }
  },
};
