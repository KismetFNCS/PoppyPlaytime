// =====================================================================================
// THE CRADLE: the containment rig in the middle of the Core Vault floor (24_deepworks.js), that the Epxirtype
// is sealed in at the end of the vault fight - and that Harlan Smithers drains for its power (27_act3.js).
//   - a stepped steel plinth with a seat in the middle (lit, under the creature, while it holds it)
//   - six curved steel ribs on hydraulic rams round the plinth: leaning open while the fight runs, swung shut
//     one after another to close the cage
//   - a heavy clamp crown hung on three cables from a winch in the roof gantry, dropped onto its shoulders
//   - three bands of cold light strung between the ribs' emitter coils: the field (the renderer has no
//     see-through surfaces, so the field is light between bars - you see the thing inside through it)
//   - the generators' power run up to the gantry on three sagging cables, beads of light riding them in
// Its states follow the fight and the betrayal (no state of its own to save): OPEN while the fight runs (the
// seat ring brightens with every core you pull), SEALING through DeepWorks' CONTAIN timeline, SEALED, then
// in the betrayal DRAINED (the field stutters out once Harlan's lever thunks) and THRASHING (the ribs judder
// as it wakes), and BROKEN from the moment it tears free: two ribs wrenched wide, the crown's cables snapped
// and the crown down across the plinth.
// Colours: the field's cold blue-white light #8fd8ff, the standby red of the seat ring #ff3a24, the crown's amber
// work lamp and warning beacons #ffb35a.
// =====================================================================================
const CRADLE = {
  x: 0, z: -313, hingeR: 3.0, hingeY: 1.0, open: 0.36, crownPark: 10.1, crownClamp: 4.35, crownRest: 0.92,
  // the containment timeline (seconds into DeepWorks' CONTAIN): when each rib starts to swing shut (each
  // takes RIB_DUR), the crown's drop, the clamp, the three bands of the field lighting bottom to top
  ribAt: [1.0, 1.17, 1.34, 1.51, 1.68, 1.85], RIB_DUR: 0.5, crownAt: 2.45, crownDur: 0.8, bandAt: [3.55, 3.67, 3.79]
};
// a rib's line when shut, from its hinge up and over: (out from the middle, height)
const CRADLE_RIB = [[3.0, 1.0], [3.24, 2.75], [3.08, 4.55], [2.5, 6.05], [1.6, 6.9]];
// the emitter coils sit at these points of the rib (index into CRADLE_RIB); the field's bands join them
const CRADLE_COILS = [1, 2, 3];

const Cradle = {
  tmp: V3.create(), tmp2: V3.create(), tmp3: V3.create(), m: M4.create(),
  // each rib's pose this frame: open angle (rad, out from shut), azimuth twist, and its points in the world
  ribs: [], crown: { y: 10.1, tilt: 0, tiltDir: 0, jaw: 0, cut: false, shake: 0 },
  field: 0, bands: [0, 0, 0], seat: 0, coil: 0, warm: 1, alarm: 0, beads: 0, beacon: 0, prevVt: -1, prevBt: -1, lamp: null, redLamp: null, crownLamp: null,

  build(L, S) {
    const B = L.builders[S], cx = CRADLE.x, cz = CRADLE.z, m = this.m;
    // the plinth: an outer step (a hazard band round its face), the drum, the grated deck and the seat
    B.cylinder(cx, cz, 0, 0.26, 3.35, 36, MAT.steel);
    B.cylinder(cx, cz, 0.05, 0.2, 3.37, 36, MAT.hazard, null, false);
    B.cylinder(cx, cz, 0.26, 0.5, 2.95, 36, MAT.steel);
    B.cylinder(cx, cz, 0.5, 0.52, 2.8, 36, MAT.grating);
    B.cylinder(cx, cz, 0.52, 0.66, 1.05, 24, MAT.rustIron);
    B.cylinder(cx, cz, 0.58, 0.63, 1.12, 24, MAT.copper, null, false);
    B.cylinder(cx, cz, 0.66, 0.7, 0.62, 18, MAT.steel);
    // bolts round the drum's rim
    for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2, bx = cx + Math.cos(a) * 2.88, bz = cz + Math.sin(a) * 2.88; B.box(bx - 0.045, 0.5, bz - 0.045, bx + 0.045, 0.56, bz + 0.045, MAT.steel); }
    // each rib's root housing (the hinge block and the ram's mount) on the outer step
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * Math.PI * 2;
      M4.compose(m, cx, 0, cz, -a, 0, 0, 1, 1, 1);
      B.box(2.62, 0.26, -0.38, 3.42, 1.12, 0.38, MAT.rustIron, m);
      B.box(2.6, 1.12, -0.4, 3.44, 1.17, 0.4, MAT.hazard, m);
      B.box(3.42, 0.26, -0.16, 3.62, 0.62, 0.16, MAT.steel, m);    // the ram's foot
      // (a simple box collider round each housing, so you can't walk through it)
      const hx = cx + Math.cos(a) * 3.02, hz = cz + Math.sin(a) * 3.02;
      Physics.addBox(hx - 0.42, 0, hz - 0.42, hx + 0.42, 1.17, hz + 0.42, LAYER.WORLD_STATIC, SURFACE.METAL, -1, false, S);
    }
    // the plinth's colliders: three boxes making a rough circle (each step is low enough to climb)
    for (const [hw, hd] of [[3.15, 1.25], [1.25, 3.15], [2.4, 2.4]]) Physics.addBox(cx - hw, 0, cz - hd, cx + hw, 0.26, cz + hd, LAYER.WORLD_STATIC, SURFACE.METAL, -1, false, S);
    for (const [hw, hd] of [[2.8, 1.1], [1.1, 2.8], [2.1, 2.1]]) Physics.addBox(cx - hw, 0.26, cz - hd, cx + hw, 0.5, cz + hd, LAYER.WORLD_STATIC, SURFACE.METAL, -1, false, S);
    L.navBlocks.push([cx - 3.7, cz - 3.7, cx + 3.7, cz + 3.7]);
    // the roof gantry over it: a square of girders, the winch housing in the middle, three cable pulleys
    for (const s of [-1, 1]) {
      B.box(cx - 3.4, 11.35, cz + s * 3.2 - 0.18, cx + 3.4, 11.75, cz + s * 3.2 + 0.18, MAT.steel);
      B.box(cx + s * 3.2 - 0.18, 11.35, cz - 3.4, cx + s * 3.2 + 0.18, 11.75, cz + 3.4, MAT.steel);
      B.box(cx - 3.4, 11.75, cz + s * 0.9 - 0.12, cx + 3.4, 12, cz + s * 0.9 + 0.12, MAT.steel);
    }
    B.box(cx - 0.95, 10.75, cz - 0.95, cx + 0.95, 11.75, cz + 0.95, MAT.rustIron);
    B.box(cx - 1.0, 10.68, cz - 1.0, cx + 1.0, 10.75, cz + 1.0, MAT.hazard);
    B.cylinder(cx, cz, 11.0, 11.6, 0.55, 16, MAT.copper);
    // the generators' feed cables: from the top of each generator's copper stack, sagging to the gantry
    for (const gx of VAULT_GENS) {
      V3.set(this.tmp, gx, 9.4, -328.3);
      V3.set(this.tmp2, cx + gx * 0.3, 11.4, cz - 3.2);
      this.staticCable(B, this.tmp, this.tmp2, 1.3, 0.09, MAT.cable);
    }
    // and the lever's line: from Harlan's power lever (51_harlan_body.js) along the floor into the plinth
    V3.set(this.tmp, HB_LEVER[0] + 0.45, 0.04, HB_LEVER[2] - 0.45);
    V3.set(this.tmp2, cx - 2.3, 0.04, cz + 2.45);
    M4.segment(m, this.tmp, this.tmp2, 0.06); B.cylinder(0, 0, 0, 1, 1, 8, MAT.cable, m, false);
    for (let i = 0; i < 6; i++) this.ribs.push({ th: CRADLE.open, tw: 0, p: [V3.create(), V3.create(), V3.create(), V3.create(), V3.create()], az: i / 6 * Math.PI * 2 });
    // its own light (pose() sets how bright): the field's cold light from inside the cage, on the side the
    // vault's entrance and the cutscene's cameras are on, so the thing it holds is lit from the front; and a low
    // standby red off the seat while the fight runs
    this.lamp = L.light(S, cx + 0.8, 3.3, cz + 2.1, '#8fd8ff', 0, 11, 0, 'none', 0.55);
    this.redLamp = L.light(S, cx, 1.1, cz + 1.4, '#ff3a24', 0, 6.5, 0, 'none', 0.4);
    // and an amber work lamp slung under the crown, riding down with it (so you see it coming)
    this.crownLamp = L.light(S, cx, 9.2, cz, '#ffb35a', 0, 7.5, 0, 'none', 0.45);
  },
  // a cable hanging between two points (a parabola sag), built into the static batch
  staticCable(B, a, b, sag, r, mat) {
    const n = 10, p = this.tmp3, q = V3.create();
    for (let i = 0; i < n; i++) {
      const s0 = i / n, s1 = (i + 1) / n;
      V3.lerp(p, a, b, s0); p[1] -= sag * 4 * s0 * (1 - s0);
      V3.lerp(q, a, b, s1); q[1] -= sag * 4 * s1 * (1 - s1);
      M4.segment(this.m, p, q, r); B.cylinder(0, 0, 0, 1, 1, 8, mat, this.m, false);
    }
  },
  cablePoint(out, gx, s) {
    V3.set(this.tmp, gx, 9.4, -328.3); V3.set(this.tmp2, CRADLE.x + gx * 0.3, 11.4, CRADLE.z - 3.2);
    V3.lerp(out, this.tmp, this.tmp2, s); out[1] -= 1.3 * 4 * s * (1 - s);
    return out;
  },

  // ---------------------------------------------------------------- state
  // where in its story it is (from the fight, the containment and the betrayal)
  phase() {
    const V = DeepWorks.vault, b = typeof Act3 !== 'undefined' ? Act3.betrayal : -1;
    if (b >= BETRAY_T.drop || (b < 0 && Game.stage >= 10)) return 'BROKEN';
    if (b >= 0) return 'BETRAY';
    if (V.mode === 'CONTAIN') return 'SEALING';
    if (V.mode === 'DONE') return 'SEALED';
    return 'OPEN';
  },
  // the rig's pose for this frame
  pose() {
    const V = DeepWorks.vault, t = Game.time, ph = this.phase(), C = this.crown;
    const b = typeof Act3 !== 'undefined' ? Act3.betrayal : -1;
    // seconds since it tore free (a long time ago, after the betrayal)
    const tb = ph === 'BROKEN' ? (b >= 0 ? b - BETRAY_T.drop : 99) : -1;
    for (let i = 0; i < 6; i++) {
      const R = this.ribs[i];
      let th = 0, tw = 0;
      if (ph === 'OPEN') th = CRADLE.open;
      else if (ph === 'SEALING') {
        const s = clamp((V.t - CRADLE.ribAt[i]) / CRADLE.RIB_DUR, 0, 1);
        // swung shut hard: past shut a touch on the slam, then settling
        const e = s < 1 ? 1 - Math.pow(1 - s, 3) : 1;
        th = CRADLE.open * (1 - e) - (s >= 1 ? 0.03 * Math.exp(-(V.t - CRADLE.ribAt[i] - CRADLE.RIB_DUR) * 9) * Math.cos((V.t - CRADLE.ribAt[i]) * 40) : 0);
      } else if (ph === 'SEALED') th = 0;
      else if (ph === 'BETRAY') {
        // the hold failing: the ribs judder in their rams, harder as it wakes
        const amp = b > BETRAY_T.cradle ? 0.085 : b > BETRAY_T.thunk ? 0.035 : 0;
        th = Math.max(0, Math.sin(b * 31 + i * 1.9) * Math.sin(b * 13 + i)) * amp;
      } else {
        // torn open: the two between it and the far door wrenched wide and bent aside, the rest knocked ajar
        const wide = i === 0 || i === 5, shove = i === 1 || i === 4;
        const to = wide ? 1.02 : shove ? 0.3 : 0.12, k = Math.min(1, tb / 0.2);
        th = to * (1 - Math.pow(1 - k, 2)) + (k < 1 ? 0 : Math.sin(Math.min(tb, 3) * 22) * Math.exp(-(tb - 0.2) * 5) * 0.06 * to);
        tw = wide ? (i === 0 ? 0.16 : -0.16) * k : 0;
      }
      R.th = th; R.tw = tw;
      this.ribPoints(R);
    }
    // the crown
    C.cut = ph === 'BROKEN'; C.shake = 0; C.tilt = 0; C.tiltDir = 0.4;
    if (ph === 'OPEN') { C.y = CRADLE.crownPark; C.jaw = 0; }
    else if (ph === 'SEALING') {
      const s = clamp((V.t - CRADLE.crownAt) / CRADLE.crownDur, 0, 1), after = V.t - CRADLE.crownAt - CRADLE.crownDur;
      C.y = lerp(CRADLE.crownPark, CRADLE.crownClamp, s * s) + (after > 0 ? Math.sin(after * 30) * Math.exp(-after * 8) * 0.1 : 0);
      C.jaw = clamp(after / 0.12, 0, 1);
    } else if (ph === 'SEALED' || ph === 'BETRAY') {
      C.y = CRADLE.crownClamp + Math.sin(t * 50) * 0.004; C.jaw = 1;
      if (ph === 'BETRAY' && b > BETRAY_T.cradle) { C.shake = 1; C.y += Math.sin(b * 27) * Math.sin(b * 9) * 0.06; C.tilt = Math.sin(b * 17) * 0.04; }
    } else {
      // the cables snap; it drops, slewing off the seat as it falls, hits the deck half on the seat, rocks and
      // lies there - tipped, jaws sprung
      const land = Math.sqrt((CRADLE.crownClamp - CRADLE.crownRest) / 4.9), k = Math.min(1, tb / land), af = tb - land;
      C.y = tb < land ? CRADLE.crownClamp - 4.9 * tb * tb : CRADLE.crownRest + Math.abs(Math.sin(af * 9)) * Math.exp(-af * 4) * 0.15;
      C.tilt = tb < land ? 0.3 * k : 0.07 + Math.sin(af * 7) * Math.exp(-af * 3) * 0.16;
      C.slide = k; C.jaw = 0.3;
    }
    // the field: bands lit bottom to top as it seals; out once Harlan's lever drains it
    const bt = b, dying = ph === 'BETRAY' && bt > BETRAY_T.thunk;
    const fade = dying ? clamp((bt - BETRAY_T.thunk) / (BETRAY_T.cradle - 0.2 - BETRAY_T.thunk), 0, 1) : 0;
    for (let k = 0; k < 3; k++) {
      let f = 0;
      if (ph === 'SEALING') f = clamp((V.t - CRADLE.bandAt[k]) / 0.08, 0, 1);
      else if (ph === 'SEALED') f = 1;
      else if (ph === 'BETRAY') f = fade >= 1 ? 0 : Math.sin(bt * 37 + k * 2.1) + Math.sin(bt * 23.3 + k) > fade * 2.6 - 0.9 ? 1 : 0;
      this.bands[k] = f;
    }
    // the coils and the seat ring: dim red on standby, warming with each core pulled; cold white-blue sealed
    // (warm: how red they are - all standby red in the fight, turning cold as the ribs slam home)
    const cores = V.coreN || 0;
    this.warm = ph === 'OPEN' ? 1 : ph === 'SEALING' ? 1 - clamp((V.t - CRADLE.ribAt[0]) / 1.4, 0, 1) : 0; this.alarm = 0;
    if (ph === 'OPEN') { this.coil = V.mode === 'P2' ? 0.2 + cores * 0.27 + (cores ? 0.12 * Math.sin(t * (4 + cores * 3)) : 0) : 0.1; this.seat = this.coil; }
    else if (ph === 'SEALING') { this.coil = clamp((V.t - 1.0) / 2.8, 0.2, 1); this.seat = 0.4 + this.coil * 0.6; }
    else if (ph === 'SEALED') { this.coil = 1; this.seat = 1; }
    else if (ph === 'BETRAY') {
      // drained: the cold dies out of it and it goes to its fault state - the rings flash alarm red
      this.coil = dying ? Math.max(0, 1 - fade) * (0.7 + 0.3 * this.bands[1]) : 1;
      this.alarm = dying ? fade * (0.3 + 0.7 * Math.pow(0.5 + 0.5 * Math.sin(t * 5.5), 2)) : 0;
      this.seat = Math.max(this.coil, this.alarm); this.warm = dying ? fade : 0;
    }
    else {
      // broken: the alarm keeps flashing a while after it tears free, then the neon only sputters now and then
      this.coil = 0; this.warm = 1;
      this.alarm = tb < 7 ? 0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(t * 5.5), 2) : noise1(t * 3.1) > 0.55 ? 0.35 + 0.3 * noise1(t * 40) : 0.04;
      this.seat = this.alarm;
    }
    // the beads of power riding the feed cables in: while it seals, and slowly while it holds
    this.beads = ph === 'SEALING' ? 1 : ph === 'SEALED' || (ph === 'BETRAY' && !dying) ? 0.35 : 0;
    // its lights: cold with the field (and the coils as they charge), red on standby
    if (this.lamp) {
      const bands = (this.bands[0] + this.bands[1] + this.bands[2]) / 3;
      this.lamp.base = (ph === 'BROKEN' ? 0 : bands * 3.6 + this.coil * (1 - this.warm) * 1.4) * (0.9 + 0.1 * Math.sin(t * 31));
      this.redLamp.base = this.warm * this.seat * 2.6;
      // the crown's lamp: a dim glow where it hangs parked, full while it comes down, out once it clamps
      const cd = ph === 'SEALING' ? V.t - CRADLE.crownAt : -9;
      // (and in the betrayal, once Harlan's lever drains it, the beacons turn again and its lamp lights the thing
      // waking under it; the alarm red is on the side the betrayal's camera is on)
      const fault = ph === 'BETRAY' && b > BETRAY_T.thunk;
      this.beacon = ph === 'OPEN' ? 0.25 : fault || (cd > -0.6 && cd < CRADLE.crownDur + 0.5) ? 1 : 0;
      V3.set(this.crownLamp.pos, CRADLE.x, C.y - 0.95, CRADLE.z);
      this.crownLamp.base = ph === 'OPEN' ? 0.5 : this.beacon * (fault ? 2.6 : 3.4);
      if (ph === 'BETRAY' || ph === 'BROKEN') { V3.set(this.redLamp.pos, CRADLE.x - 1.6, 2.4, CRADLE.z - 1.1); this.redLamp.base = this.alarm * (ph === 'BROKEN' ? 2.4 : 3.2); }
      else V3.set(this.redLamp.pos, CRADLE.x, 1.1, CRADLE.z + 1.4);
    }
  },
  // a rib's five points this frame: its shut line, swung out about the hinge by th, twisted by tw
  ribPoints(R) {
    const cx = CRADLE.x, cz = CRADLE.z, H0 = CRADLE.hingeR, H1 = CRADLE.hingeY, c = Math.cos(R.th), s = Math.sin(R.th);
    for (let j = 0; j < 5; j++) {
      const dr = CRADLE_RIB[j][0] - H0, dy = CRADLE_RIB[j][1] - H1;
      const r = H0 + dr * c + dy * s, y = H1 - dr * s + dy * c;
      // (the twist swings the upper rib sideways about its root, more the higher up it is)
      const a = R.az + R.tw * (j / 4);
      V3.set(R.p[j], cx + Math.cos(a) * r, y, cz + Math.sin(a) * r);
    }
  },

  // ---------------------------------------------------------------- events (sound, sparks, shake)
  update(dt) {
    if (!DeepWorks.built || !this.ribs.length) return;
    const V = DeepWorks.vault, b = typeof Act3 !== 'undefined' ? Act3.betrayal : -1;
    const vt = V.mode === 'CONTAIN' ? V.t : -1, pv = this.prevVt, pb = this.prevBt;
    const cross = (prev, now, at) => prev < at && now >= at;
    if (vt >= 0) {
      this.pose();
      for (let i = 0; i < 6; i++) {
        const R = this.ribs[i];
        if (cross(pv, vt, CRADLE.ribAt[i])) sfx('piston', R.p[0]);
        if (cross(pv, vt, CRADLE.ribAt[i] + CRADLE.RIB_DUR)) {
          sfx('doorSlam', R.p[2]); Player.addTrauma(0.18); Particles.burst(R.p[0], 10, 'spark');
          V3.set(this.tmp, CRADLE.x + Math.cos(R.az) * 3.3, 0.4, CRADLE.z + Math.sin(R.az) * 3.3); Particles.burst(this.tmp, 6, 'debris');
        }
      }
      if (cross(pv, vt, CRADLE.crownAt)) { V3.set(this.tmp, CRADLE.x, 10.8, CRADLE.z); sfx('grind', this.tmp); sfx('creak', this.tmp); }
      if (cross(pv, vt, CRADLE.crownAt + CRADLE.crownDur)) {
        V3.set(this.tmp, CRADLE.x, CRADLE.crownClamp, CRADLE.z);
        sfx('crash', this.tmp); sfx('steamBurst', this.tmp); Audio.boom(); Player.addTrauma(0.5); Cine.shake = Math.max(Cine.shake, 0.7);
        Particles.burst(this.tmp, 30, 'spark');
      }
      for (let k = 0; k < 3; k++) if (cross(pv, vt, CRADLE.bandAt[k])) { V3.set(this.tmp, CRADLE.x, 1 + k * 1.8, CRADLE.z); sfx('cableArc', this.tmp); if (k === 0) sfx('power', this.tmp); }
    }
    if (b >= 0) {
      this.pose();
      // the field and the crown spitting as the hold fails
      if (b > BETRAY_T.thunk && b < BETRAY_T.drop && gameRng() < dt * (b > BETRAY_T.cradle ? 9 : 4)) {
        const R = this.ribs[(gameRng() * 6) | 0], j = 1 + ((gameRng() * 3) | 0);
        Particles.burst(R.p[j], 4, 'spark'); if (gameRng() < 0.4) sfx('cableArc', R.p[j]);
      }
      if (b > BETRAY_T.cradle && b < BETRAY_T.drop && gameRng() < dt * 3) { V3.set(this.tmp, CRADLE.x, CRADLE.crownClamp, CRADLE.z); sfx('creak', this.tmp); }
      // torn free: the two ribs wrenched open, the crown's cables snapping
      if (cross(pb, b, BETRAY_T.drop)) {
        for (const i of [0, 5]) { const R = this.ribs[i]; sfx('crash', R.p[1]); Particles.burst(R.p[0], 26, 'spark'); Particles.burst(R.p[2], 14, 'debris'); }
        V3.set(this.tmp, CRADLE.x, 10.7, CRADLE.z); sfx('snap', this.tmp); sfx('cableArc', this.tmp); Particles.burst(this.tmp, 20, 'spark');
      }
      const land = BETRAY_T.drop + Math.sqrt((CRADLE.crownClamp - CRADLE.crownRest) / 4.9);
      if (cross(pb, b, land)) { V3.set(this.tmp, CRADLE.x, 0.8, CRADLE.z); sfx('collapse', this.tmp); Particles.burst(this.tmp, 24, 'debris'); Player.addTrauma(0.35); }
    }
    // broken and dead: now and then it still spits a spark
    if (b < 0 && Game.stage >= 10 && Streaming.current === 10 && gameRng() < dt * 0.6) { const R = this.ribs[gameRng() < 0.5 ? 0 : 5]; Particles.burst(R.p[0], 5, 'spark'); sfx('cableArc', R.p[0]); }
    this.prevVt = vt; this.prevBt = b;
  },

  // ---------------------------------------------------------------- drawing
  // a thin ring of light lying flat (n straight chords), f how bright, warm how red
  neonRing(x, y, z, r, n, th, f, warm) {
    if (f <= 0.02) return;
    const R = RenderQueue;
    for (let i = 0; i < n; i++) {
      const a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2;
      V3.set(this.tmp, x + Math.cos(a0) * r, y, z + Math.sin(a0) * r); V3.set(this.tmp2, x + Math.cos(a1) * r, y, z + Math.sin(a1) * r);
      const g = R.seg('cylLow', MAT.screen, this.tmp, this.tmp2, th, false);
      if (g) { g.emis[0] = (0.5 + 2.3 * warm) * f; g.emis[1] = (1.7 - 1.5 * warm) * f; g.emis[2] = (2.8 - 2.7 * warm) * f; }
    }
  },
  submit() {
    if (!this.ribs.length) return;
    this.pose();
    const R = RenderQueue, t = Game.time, cx = CRADLE.x, cz = CRADLE.z, C = this.crown;
    // the field's cold light and the standby red (as linear emission): warm 1 is all red
    const warm = this.warm;
    // neon lines let into the plinth: round the seat under the thing it holds, and two round the deck
    const fs = this.seat * (0.85 + 0.15 * Math.sin(t * 9));
    this.neonRing(cx, 0.672, cz, 1.09, 22, 0.03, fs, warm);
    this.neonRing(cx, 0.528, cz, 2.62, 40, 0.026, fs * 0.7, warm);
    this.neonRing(cx, 0.528, cz, 1.9, 30, 0.02, fs * 0.45, warm);
    let it;
    // the ribs: a steel beam along each, a hinge pin, the two-stage ram, and the coils on its inside face
    for (let i = 0; i < 6; i++) {
      const Rb = this.ribs[i], P = Rb.p;
      for (let j = 0; j < 4; j++) R.segBox(MAT.steel, P[j], P[j + 1], j < 2 ? 0.3 : j === 2 ? 0.26 : 0.22);
      // the hooked tip
      V3.set(this.tmp, P[4][0] + (cx - P[4][0]) * 0.16, P[4][1] - 0.42, P[4][2] + (cz - P[4][2]) * 0.16);
      R.segBox(MAT.steel, P[4], this.tmp, 0.18);
      // hinge pin across the root
      const ta = Rb.az + Math.PI / 2;
      V3.set(this.tmp, P[0][0] + Math.cos(ta) * 0.42, P[0][1], P[0][2] + Math.sin(ta) * 0.42);
      V3.set(this.tmp2, P[0][0] - Math.cos(ta) * 0.42, P[0][1], P[0][2] - Math.sin(ta) * 0.42);
      R.seg('cyl', MAT.copper, this.tmp2, this.tmp, 0.13, false);
      // the ram: from its foot on the step to a third of the way up the rib, cylinder then chromed rod
      V3.set(this.tmp, cx + Math.cos(Rb.az) * 3.52, 0.5, cz + Math.sin(Rb.az) * 3.52);
      V3.lerp(this.tmp2, P[1], P[2], 0.12);
      V3.lerp(this.tmp3, this.tmp, this.tmp2, 0.55);
      R.seg('cyl', MAT.rustIron, this.tmp, this.tmp3, 0.11);
      R.seg('cylLow', MAT.paintMetal, this.tmp3, this.tmp2, 0.055);
      // the coils, facing in, and their glow
      for (const j of CRADLE_COILS) {
        V3.set(this.tmp, P[j][0] + (cx - P[j][0]) * 0.07, P[j][1], P[j][2] + (cz - P[j][2]) * 0.07);
        R.seg('cyl', MAT.copper, P[j], this.tmp, 0.15, false);
        const g = R.trs('sphereLow', MAT.screen, this.tmp[0], this.tmp[1], this.tmp[2], 0, 0, 0, 0.11, 0.11, 0.11, false);
        if (g) { const f = this.coil * (0.8 + 0.2 * Math.sin(t * 13 + i * 2 + j)); g.emis[0] = (0.5 + 2.2 * warm) * f + 0.05; g.emis[1] = 1.7 * f * (1 - warm * 0.85); g.emis[2] = 2.8 * f * (1 - warm * 0.9); }
      }
      // a glowing seam along the inside of the rib while the field is up
      if (this.bands[1] > 0) {
        V3.set(this.tmp, P[1][0] + (cx - P[1][0]) * 0.05, P[1][1], P[1][2] + (cz - P[1][2]) * 0.05);
        V3.set(this.tmp2, P[3][0] + (cx - P[3][0]) * 0.05, P[3][1], P[3][2] + (cz - P[3][2]) * 0.05);
        const g = R.seg('cylLow', MAT.screen, this.tmp, this.tmp2, 0.03, false);
        if (g) { g.emis[0] = 0.6; g.emis[1] = 1.8; g.emis[2] = 3.0; }
      }
    }
    // the field: a band of light from each rib's coil to the next, at three heights
    for (let k = 0; k < 3; k++) {
      if (this.bands[k] <= 0) continue;
      const j = CRADLE_COILS[k], f = this.bands[k] * (0.85 + 0.15 * Math.sin(t * 31 + k * 2.3));
      for (let i = 0; i < 6; i++) {
        const A = this.ribs[i].p[j], Bp = this.ribs[(i + 1) % 6].p[j];
        V3.set(this.tmp, A[0] + (cx - A[0]) * 0.07, A[1], A[2] + (cz - A[2]) * 0.07);
        V3.set(this.tmp2, Bp[0] + (cx - Bp[0]) * 0.07, Bp[1], Bp[2] + (cz - Bp[2]) * 0.07);
        const g = R.seg('cylLow', MAT.screen, this.tmp, this.tmp2, 0.028 + 0.008 * Math.sin(t * 47 + i + k), false);
        if (g) { g.emis[0] = 0.75 * f; g.emis[1] = 1.9 * f; g.emis[2] = 3.0 * f; }
      }
    }
    // the crown: a heavy ring, six clamp jaws reaching in, a glowing inner lip while it holds
    const tilt = C.tilt, td = C.tiltDir, ct = Math.cos(tilt), st = Math.sin(tilt);
    // (tipped about a horizontal axis through its middle: a point on the ring at azimuth a drops by st * its reach)
    const ringPt = (out, a, rr, dy) => {
      const lx = Math.cos(a) * rr, lz = Math.sin(a) * rr, along = lx * Math.cos(td) + lz * Math.sin(td);
      return V3.set(out, cx + lx - Math.cos(td) * along * (1 - ct), C.y + dy - along * st, cz + lz - Math.sin(td) * along * (1 - ct));
    };
    // (down, it lies off to one side of the seat: the high side of its tilt over the seat)
    const px = C.cut ? Math.cos(td) * 0.45 * (C.slide || 0) : 0, pz = C.cut ? Math.sin(td) * 0.45 * (C.slide || 0) : 0;
    it = R.push('torus', MAT.steel, true);
    if (it) M4.compose(it.model, cx + px, C.y, cz + pz, 0, tilt * Math.sin(td), -tilt * Math.cos(td), 1.55, 1.4, 1.55);
    it = R.push('torus', MAT.rustIron, false);
    if (it) M4.compose(it.model, cx + px, C.y + 0.22, cz + pz, 0, tilt * Math.sin(td), -tilt * Math.cos(td), 1.42, 0.5, 1.42);
    it = R.push('torus', MAT.rubber, false);
    if (it) M4.compose(it.model, cx + px, C.y - 0.2, cz + pz, 0, tilt * Math.sin(td), -tilt * Math.cos(td), 1.3, 0.45, 1.3);
    // a thin line of the field's light round the crown's inner lip while it clamps
    if (C.jaw >= 1 && Math.abs(tilt) < 0.06) this.neonRing(cx + px, C.y - 0.3, cz + pz, 1.18, 26, 0.026, this.coil * (0.85 + 0.15 * Math.sin(t * 23)), 0);
    for (let i = 0; i < 6; i++) {
      const a = (i + 0.5) / 6 * Math.PI * 2, rIn = lerp(1.62, 1.08, C.jaw);
      ringPt(this.tmp, a, 1.72, 0); ringPt(this.tmp2, a, rIn, -0.05);
      this.tmp[0] += px; this.tmp[2] += pz; this.tmp2[0] += px; this.tmp2[2] += pz;
      R.segBox(MAT.steel, this.tmp, this.tmp2, 0.26);
      R.segBox(MAT.hazard, this.tmp2, V3.set(this.tmp3, this.tmp2[0] + (this.tmp2[0] - this.tmp[0]) * 0.12, this.tmp2[1], this.tmp2[2] + (this.tmp2[2] - this.tmp[2]) * 0.12), 0.27, false);
    }
    // three amber warning beacons on its rim, turning while it moves (a dim steady glow while it hangs parked)
    if (this.beacon > 0 && !C.cut) for (let i = 0; i < 3; i++) {
      ringPt(this.tmp, i / 3 * Math.PI * 2 + 1.35, 1.5, 0.36);
      const g = R.trs('sphereLow', MAT.screen, this.tmp[0] + px, this.tmp[1], this.tmp[2] + pz, 0, 0, 0, 0.09, 0.09, 0.09, false);
      const f = this.beacon >= 1 ? Math.pow(Math.max(0, Math.sin(t * 11 + i * 2.1)), 3) * 3 + 0.3 : this.beacon;
      if (g) { g.emis[0] = 3.0 * f; g.emis[1] = 1.4 * f; g.emis[2] = 0.35 * f; }
    }
    // its three cables to the winch - or, snapped, their ends swinging from the roof
    for (let i = 0; i < 3; i++) {
      const a = i / 3 * Math.PI * 2 + 0.3;
      V3.set(this.tmp, cx + Math.cos(a) * 0.5, 10.75, cz + Math.sin(a) * 0.5);
      if (C.cut) { const sw = Math.sin(t * 1.3 + i * 2) * 0.25; V3.set(this.tmp2, this.tmp[0] + Math.cos(a) * 0.4 + sw, 8.9 + i * 0.25, this.tmp[2] + Math.sin(a) * 0.4); }
      else ringPt(this.tmp2, a, 1.4, 0.25);
      R.seg('cylLow', MAT.cable, this.tmp, this.tmp2, 0.04);
    }
    // beads of power riding the feed cables from the generators to the gantry
    if (this.beads > 0) {
      for (let g = 0; g < VAULT_GENS.length; g++) for (let n = 0; n < 3; n++) {
        const s = ((t * (0.25 + this.beads * 0.55) + n / 3 + g * 0.17) % 1);
        this.cablePoint(this.tmp, VAULT_GENS[g], s);
        const b = R.trs('sphereLow', MAT.screen, this.tmp[0], this.tmp[1], this.tmp[2], 0, 0, 0, 0.13, 0.13, 0.13, false);
        if (b) { b.emis[0] = 0.8; b.emis[1] = 2.0; b.emis[2] = 3.2; }
      }
    }
  }
};
