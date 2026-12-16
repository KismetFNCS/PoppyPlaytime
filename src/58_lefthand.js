// =====================================================================================
// THE LEFT HAND: your old BLUE hand, and the PACK 4.0's GEAR hand
//   Before the collapse the old GrabPack wears your worn BLUE hand. The collapse tears both hands off. The PACK
//   4.0 in the hospital comes with a scrap left hand hard-wired into it - the GEAR hand: the shell of a blue
//   glove with its armour plating gone, brass gears turning in the open back, the palm plate missing, blue tape
//   wound round the wrist. Its teeth bite seized valve wheels and winches (the hospital's GEAR puzzles), and it
//   hits harder (a longer stun, more kick).
//   In the station yard Mr. Morsel gives you back the BLUE hand he dug out of the control-room rubble - with an
//   upgrade: three short, fat grey pressure cylinders stand up off the back of its knuckles. It replaces the GEAR hand
//   for good (no swapping back):
//     BLUE   the only hand the blue scanners read, and the pressure hand: clamp it onto a green mark, hold fire
//            to build pressure, let go to blast (glass, vent covers, cracked boards, heavy crates)
//   Colours: the cylinders are painted steel, olive-grey (0.5 / 0.49 / 0.41) with lighter cut ends, the gears brass (copper tinted 1.35 / 1.05 /
//   0.5), the tape the worn royal-blue rubber.
// =====================================================================================
const LSWAP_TIME = 0.75;
// the name of the BLUE hand's pressure upgrade (the banner when it goes on: BLUE HAND UPGRADE: "PISTON PRESS" ACQUIRED)
const BLUE_UPGRADE_NAME = 'PISTON PRESS';
// where Mr. Morsel's gift lies until he hands it over (out of the world)
PICKUP_SPOTS.push({ kind: 'lefthand', label: 'YOUR OLD BLUE HAND', sector: 6, pos: [0, -40, 0] });

// the three PRESSURE cylinders on the blue hand's knuckles, in glove space (x across, the thumb on -x; y out of
// the back of the hand; z toward the fingertips): length, radius, how far they lift off the back, their knuckle
// ends (x, y, z) and how much each fans out
const KNUCKLE_TUBES = { L: 0.06, R: 0.018, lift: 0.35, x: [-0.04, -0.009, 0.022], y: 0.03, z: [0.03, 0.036, 0.032], fan: [0.12, 0, -0.12] };
const LeftHand = {
  blue: true, gear: false, cur: 'BLUE', swapT: 0, swapTo: 'BLUE', pack40: false, swapDur: LSWAP_TIME, bannerDue: false, bannerT: 0,
  spin: 0, spinV: 0, crankT: 0, kick: 0, giveT: 0, given: false, tickT: 0,
  L: M4.create(), W: M4.create(), a: V3.create(), b: V3.create(), c: V3.create(), p: V3.create(), tmp: V3.create(),

  // a new game: the old GrabPack, your blue hand on it
  reset() {
    this.blue = true; this.gear = false; this.cur = this.swapTo = 'BLUE'; this.swapT = 0; this.pack40 = false; this.swapDur = LSWAP_TIME; this.bannerDue = false; this.banner(false);
    this.spin = 0; this.spinV = 0; this.crankT = 0; this.kick = 0; this.giveT = 0; this.given = false;
    const p = this.pickup(); if (p) V3.set(p.pos, 0, -40, 0);
  },
  pickup() { return typeof Gear !== 'undefined' && Gear.pickups ? Gear.pickups.find(p => p.kind === 'lefthand') : null; },
  // the PACK 4.0 goes on: its own scrap GEAR hand on the left rail
  onPack() { this.pack40 = true; this.gear = true; this.blue = false; this.cur = this.swapTo = 'GEAR'; this.swapT = 0; this.spinV = 18; },
  // after a checkpoint load, or a jump from the level select: worked out from the stage and the pickup
  sync() {
    const pre = Game.stage === 5 && typeof Prologue !== 'undefined' && Prologue.on() && Prologue.part < 3;
    const p = this.pickup();
    this.swapT = 0; this.crankT = 0; this.given = false; this.giveT = 0; this.swapDur = LSWAP_TIME; this.bannerDue = false; this.banner(false);
    if (pre) { this.blue = true; this.gear = false; this.pack40 = false; this.cur = this.swapTo = 'BLUE'; return; }
    this.blue = !!(p && p.taken); this.pack40 = true; this.gear = !this.blue;
    this.cur = this.swapTo = this.blue ? 'BLUE' : 'GEAR';
    if (p && !p.taken) V3.set(p.pos, 0, -40, 0);
  },
  // the old blue hand back on your arm
  takeBlue(quiet) {
    const p = this.pickup(); if (p) { p.taken = true; V3.set(p.pos, 0, -40, 0); }
    this.blue = true; this.gear = false;   // the GEAR hand comes off for good
    // a slow swap: the GEAR hand dips down out of sight, the blue one rises and clamps onto the grey lines, and
    // then the upgrade banner (quiet: a checkpoint or the lift fitting it - no ceremony)
    this.swap('BLUE', true);
    if (!quiet) { this.swapDur = this.swapT = 1.7; this.bannerDue = true; }
    GrabPack.showHint('YOUR OLD BLUE HAND - with the PRESSURE upgrade. Fire it at a green mark, HOLD to build pressure, let go to blast. It reads the blue scanners too');
    if (!quiet) {
      Dialogue.say('RICH', '(quietly) ...Hey. You.');
      Dialogue.say('THIMBLE', 'Look at that, it still fits! And those three cylinders on the knuckles? Pressure. Clamp it on something green and squeeze.');
    }
  },
  // [Z]: the other left hand (if you have both)
  swap(to, force) {
    if (Gear.handsLost) return;
    const target = to || (this.swapTo === 'BLUE' ? 'GEAR' : 'BLUE');
    if (!force && !(this.blue && this.gear)) {
      GrabPack.showHint(this.gear ? 'GEAR HAND ONLY - your old blue hand is gone (for now)' : this.pack40 ? 'YOUR BLUE HAND IS ON FOR GOOD - the pressure lines are plugged into it' : 'ONE LEFT HAND - the old GrabPack only takes your blue hand');
      sfx('deny'); return;
    }
    if (target === this.swapTo && this.swapT <= 0 && this.cur === target) return;
    const h = GrabPack.hands[0];
    if (h.state !== HAND.DOCKED) GrabPack.release(h, false);
    this.swapTo = target; this.swapT = this.swapDur = LSWAP_TIME;
    sfx('leftSwap', Player.body.pos);
    if (!force) GrabPack.showHint('L HAND: ' + (target === 'BLUE' ? 'BLUE - the blue scanners read it' : 'GEAR - bites seized valves and winches, hits harder'));
  },
  // 0..1 through the swap (for the viewmodel), -1 when not swapping
  swapK() { return this.swapT > 0 ? clamp(1 - this.swapT / this.swapDur, 0, 1) : -1; },
  // BLUE HAND UPGRADE: "PISTON PRESS" ACQUIRED - over the middle of the screen for a few seconds
  banner(on) {
    const b = typeof document !== 'undefined' ? document.getElementById('upgradeBanner') : null; if (!b) return;
    if (on) { b.querySelector('.k').textContent = 'BLUE HAND UPGRADE'; b.querySelector('.n').textContent = '"' + BLUE_UPGRADE_NAME + '" ACQUIRED'; }
    b.classList.toggle('on', !!on);
  },
  // the blue scanners only read the blue hand - once you have it back
  needBlue() { return this.gear && this.blue && this.cur === 'GEAR'; },
  // a seized valve or winch: the GEAR hand's teeth (or anything, before you ever had the GEAR hand)
  canCrank() { return !this.gear || this.cur === 'GEAR'; },
  crank(t) { this.crankT = Math.max(this.crankT, t || 1.2); sfx('gearRatchet', Player.body.pos); },
  stun() { return this.cur === 'GEAR' ? 2.2 : 1.3; },
  // the green-marked glass, vent covers and heavy crates: the upgraded BLUE hand (its three grey pressure tubes)
  // clamps on, holding fire builds the pressure, letting go blasts it
  pressing() { return this.pack40 && this.blue && this.cur === 'BLUE' && this.swapT <= 0; },
  // the GEAR hand fires with a heavier kick and a clatter of gears
  onFire() {
    if (this.cur !== 'GEAR') return;
    this.kick = 1; this.spinV = Math.max(this.spinV, 22);
    Player.addTrauma(0.05); sfx('gearRatchet', Player.body.pos);
  },

  update(dt) {
    if (!Game.isGameplay()) return;
    if (Input.justPressed.has('KeyZ') && !Gear.wheelOpen) this.swap();
    if (this.swapT > 0) {
      const was = this.swapT; this.swapT -= dt;
      // halfway: the old hand is off at the bottom, the new one clamps on with a burst of steam from the rig
      if (was > this.swapDur / 2 && this.swapT <= this.swapDur / 2) {
        this.cur = this.swapTo; sfx('dock', Player.body.pos);
        Particles.burst(GrabPack.muzzle[0], 8, 'steam');
        if (this.cur === 'GEAR') this.spinV = 16;
      }
    }
    // the upgrade has clamped on: the banner, a hiss from the three lines and the blue hand flexing
    if (this.bannerDue && this.swapT <= 0) { this.bannerDue = false; this.bannerT = 4.2; this.banner(true); sfx('upgrade', null); this.kick = 0.6; Particles.burst(GrabPack.muzzle[0], 14, 'steam'); }
    if (this.bannerT > 0) { this.bannerT -= dt; if (this.bannerT <= 0) this.banner(false); }
    this.kick = Math.max(0, this.kick - dt * 4);
    this.crankT = Math.max(0, this.crankT - dt);
    // the gears: idle tick, spun up by a shot, a swap or a crank
    const want = this.crankT > 0 ? 14 : this.swapT > 0 ? 9 : 0.6;
    this.spinV += (want - this.spinV) * Math.min(1, dt * (this.crankT > 0 ? 6 : 2.5));
    this.spin = (this.spin + this.spinV * dt) % (Math.PI * 2000);
    if (this.crankT > 0) { this.tickT -= dt; if (this.tickT <= 0) { this.tickT = 0.11; sfx('click', Player.body.pos); } }
    // the station yard: Mr. Morsel gives you back your old blue hand
    if (this.pack40 && !this.blue) {
      if (Game.stage === 5 && !(typeof Prologue !== 'undefined' && Prologue.on())) {
        if (!this.given) {
          this.giveT += dt;
          if (this.giveT > 3.5 && !Dialogue.busy() && !Game.cutsceneActive() && !(typeof CableCar !== 'undefined' && CableCar.riding())) this.give();
        }
      } else if (Game.stage !== 5) this.takeBlue(true);   // (left the yard without it: he fits it on the lift)
    }
  },
  // Morsel drops it at your feet, a step ahead of you
  give() {
    this.given = true;
    const p = this.pickup(); if (!p) return;
    const b = Player.body.pos, f = Renderer.camFwd, l = Math.hypot(f[0], f[2]) || 1;
    let x = b[0] + f[0] / l * 1.3, z = b[2] + f[2] / l * 1.3;
    if (Level.sectorAt(x, z) !== Streaming.current) { x = b[0] + f[0] / l * 0.5; z = b[2] + f[2] / l * 0.5; }
    V3.set(p.pos, x, b[1] + 0.05, z); p.sector = Streaming.current;
    sfx('metalHit', p.pos);
    Dialogue.say('THIMBLE', '(digging in his patchwork) Wait, wait - bud. Before they dragged you off, I went back into that control room. Into the rubble.');
    Dialogue.say('THIMBLE', '(he drops it at your feet) Your hand. Your OLD one. I rigged it for the 4.0 - and gave it a little something extra.');
  },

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
  // the glove's tint and its fittings: the three pressure tubes (grey, then green once you find the negation formula) (the upgrade on your blue hand, once Morsel
  // gives it back), and on the GEAR hand the open back with its brass gears, the missing plating and the blue tape
  fittings(M, it, shadow) {
    const gear = this.cur === 'GEAR';
    if (it && gear) { it.tint[0] = 0.62; it.tint[1] = 0.66; it.tint[2] = 0.76; }
    if (this.pack40 && this.blue && !gear) this.tubes(M, shadow);
    if (!gear) return;
    // (in first person Starby rides over the wrist end of the back, so everything sits up by the knuckles,
    // where you can see it; the model's back is at y ~0.019 there, its thumb on -x)
    // the open back: a dark cavity where the armour plate was, its torn edge in bare steel
    const cav = this.part(M, 'box', MAT.rubber, 0.006, 0.017, 0.012, 0, 0.05, 0, 0.078, 0.006, 0.056, shadow);
    if (cav) { cav.tint[0] = cav.tint[1] = cav.tint[2] = 0.7; }
    for (const sx of [-1, 1]) this.part(M, 'box', MAT.steel, 0.006 + sx * 0.04, 0.019, 0.012, 0, 0.05, sx * 0.25, 0.004, 0.008, 0.058, shadow);
    // three brass gears meshing, each turning against the last, on steel hubs
    this.cog(M, 0.01, 0.025, 0.004, 0.019, 10, this.spin, shadow);
    this.cog(M, -0.024, 0.023, 0.022, 0.013, 7, -this.spin * 1.46 + 0.3, shadow);
    this.cog(M, 0.036, 0.022, 0.027, 0.009, 6, -this.spin * 2.1, shadow);
    // the blue tape wound round the wrist and once round the knuckles
    for (const [z, w, rx, rz] of [[-0.1, 0.014, 0.062, 0.045], [-0.06, 0.01, 0.064, 0.042], [0.036, 0.009, 0.07, 0.03]]) {
      const t = this.part(M, 'torus', MAT.rubberBlue, 0.004, 0.003, z, 0, Math.PI / 2, 0, rx, w / 0.44, rz, shadow);
      if (t) { t.tint[0] = 1.15; t.tint[1] = 1.15; t.tint[2] = 1.2; }
    }
  },
  cog(M, x, y, z, r, teeth, ang, shadow) {
    const BR = [1.35, 1.05, 0.5];
    const ring = this.part(M, 'torus', MAT.copper, x, y, z, ang, 0, 0, r * 0.86, r * 0.35, r * 0.86, shadow);
    if (ring) { ring.tint[0] = BR[0]; ring.tint[1] = BR[1]; ring.tint[2] = BR[2]; }
    // the web across the middle and the hub
    const web = this.part(M, 'cyl', MAT.copper, x, y - 0.0015, z, ang, 0, 0, r * 0.7, 0.003, r * 0.7, shadow);
    if (web) { web.tint[0] = BR[0] * 0.8; web.tint[1] = BR[1] * 0.8; web.tint[2] = BR[2] * 0.8; }
    this.part(M, 'cyl', MAT.steel, x, y - 0.002, z, 0, 0, 0, r * 0.22, 0.008, r * 0.22, shadow);
    for (let k = 0; k < teeth; k++) {
      const a = ang + k / teeth * Math.PI * 2;
      const t = this.part(M, 'box', MAT.copper, x + Math.cos(a) * r, y, z + Math.sin(a) * r, -a, 0, 0, r * 0.34, r * 0.3, r * 0.26, shadow);
      if (t) { t.tint[0] = BR[0]; t.tint[1] = BR[1]; t.tint[2] = BR[2]; }
    }
  },
  // the PRESSURE upgrade (ref 298): three fat grey cylinders, about a finger wide, one on the knuckle of each of
  // the index, middle and ring fingers, lying back along the back of the hand toward the wrist and lifted a
  // little off it, fanning out slightly. Each has a rounded end on the knuckle, a steel collar, a dark band, a
  // bright rim and a flat cut end with its bore toward the wrist. They flush warmer as you build pressure.
  tubes(M, shadow) {
    const pr = typeof Gear !== 'undefined' ? clamp(Gear.pressure || 0, 0, 1) : 0, K = KNUCKLE_TUBES;
    // (the thumb is on -x: the index knuckle is the -x one). The axis runs from the knuckle toward the wrist
    // (-z), tipped up out of the back of the hand by K.lift
    const L = K.L, R = K.R, PIT = -(Math.PI / 2 - K.lift), sp = Math.sin(PIT), cp = Math.cos(PIT);
    // grey until you find the negation formula (the blueprint note on the Prototype's workbench in the Heart);
    // from then on they hold it: bottle green, brightening and glowing as you build pressure
    if (this.negNote === undefined) this.negNote = NOTES.findIndex(n => n.title.indexOf('NEGATION COMPOUND') === 0);
    const neg = this.negNote >= 0 && Inventory.hasNote(this.negNote);
    const body = neg ? [0.2 + 0.08 * pr, 0.62 + 0.25 * pr, 0.26 + 0.06 * pr] : [0.5 + 0.28 * pr, 0.49 - 0.04 * pr, 0.41 - 0.1 * pr], glow = neg ? 0.05 + 0.3 * pr : 0;
    for (let i = 0; i < 3; i++) {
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
  // (standing on its wrist, fingers up, turning slowly like every hand pickup, a soft blue glint on it)
  drawPickup(R, p, bob, t) {
    const A = Models.glove('BLUE', 0.15), a = t * 0.8;
    const u = V3.set(this.a, Math.sin(a), 0.18, Math.cos(a)); V3.normalize(u, u);
    const f = V3.set(this.b, -u[0] * 0.18, 1, -u[2] * 0.18); V3.normalize(f, f);
    const r = V3.cross(this.c, u, f); V3.normalize(r, r);
    V3.set(this.p, p.pos[0], p.pos[1] + 0.2 + bob, p.pos[2]);
    if (A) { basisMatrix(this.W, this.p, r, u, f, 1.5, 1.5, 1.5); const it = AssetQueue.push(A, this.W, true); if (it) { it.emis[2] = 0.12; } }
    else R.trs('sphere', MAT.rubberBlue, this.p[0], this.p[1], this.p[2], a, 0, 0, 0.08, 0.12, 0.05);
  }
};
