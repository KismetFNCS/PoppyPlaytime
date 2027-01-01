// =====================================================================================
// PLUSH CRITTERS: the collectibles. Every lost toy in the factory is a little hand-sewn plush - a squat seated
// body, a round head, stubby paws - with the same marks on all of them: a brass ZIPPER down the belly with its
// pull tab, one eye a stitched X and the other a sewn-on button, a sewn-on PATCH in another cloth with its
// running stitch, and a stitched mouth. What makes each one its own is the animal (ears, tail, wings, antlers)
// and its cloth. Our own designs.
//   THE SACKS: a plush nobody has hidden behind a puzzle already is zipped inside a patchwork sack hanging on a
//   chain, out of reach. Fire a GrabPack hand at the sack's red ZIPPER PULL: it unzips, and the plush tumbles
//   out onto the floor below for you to pick up.
// Cloth colours are given as sRGB (0-1) and turned into tints over the plain light fur and cream cloth.
// =====================================================================================
// the ten critters: name, body cloth, patch cloth, the animal's parts (ears, tail, extra), muzzle/nose colour
const PLUSH_KINDS = [
  { name: 'BRAMBLE THE RABBIT', body: [0.86, 0.8, 0.7], patch: [0.8, 0.5, 0.54], ears: 'long', tail: 'puff', nose: [0.85, 0.55, 0.6] },
  { name: 'SOOT THE CAT', body: [0.37, 0.35, 0.35], patch: [0.8, 0.63, 0.26], ears: 'point', tail: 'long', nose: [0.75, 0.5, 0.55] },
  { name: 'MARROW THE BEAR', body: [0.7, 0.5, 0.3], patch: [0.36, 0.46, 0.64], ears: 'round', tail: 'none', nose: [0.25, 0.18, 0.14] },
  { name: 'THISTLE THE OWL', body: [0.5, 0.38, 0.27], patch: [0.88, 0.82, 0.7], ears: 'tuft', tail: 'none', extra: 'wings', nose: [0.85, 0.62, 0.25] },
  { name: 'NETTLE THE FROG', body: [0.42, 0.6, 0.33], patch: [0.72, 0.3, 0.28], ears: 'frog', tail: 'none', nose: [0.6, 0.3, 0.32] },
  { name: 'CINDER THE FOX', body: [0.84, 0.46, 0.2], patch: [0.24, 0.52, 0.52], ears: 'point', tail: 'bush', nose: [0.2, 0.15, 0.13] },
  { name: 'MOTH THE MOUSE', body: [0.64, 0.62, 0.64], patch: [0.66, 0.55, 0.78], ears: 'big', tail: 'string', nose: [0.85, 0.55, 0.6] },
  { name: 'RAGS THE PUP', body: [0.9, 0.87, 0.82], patch: [0.75, 0.24, 0.24], ears: 'flop', tail: 'stub', nose: [0.2, 0.15, 0.13], earCol: [0.46, 0.31, 0.2] },
  { name: 'HOLLY THE FAWN', body: [0.68, 0.49, 0.33], patch: [0.42, 0.55, 0.36], ears: 'point', tail: 'puff', extra: 'antlers', nose: [0.2, 0.15, 0.13] },
  { name: 'HUSH THE BAT', body: [0.4, 0.28, 0.45], patch: [0.6, 0.6, 0.62], ears: 'point', tail: 'none', extra: 'batwings', nose: [0.3, 0.2, 0.3] }
];
// which critter each collectible is (by its number), so no two in the game are the same
const PLUSH_OF = { 11: 0, 37: 6, 40: 2, 41: 4, 42: 5, 43: 3, 50: 1, 51: 7, 52: 8, 53: 9 };
// the cloths the tints go over (their base colours in linear light: light fur and cream cloth)
const PLUSH_FUR = [0.275, 0.223, 0.133], PLUSH_CLOTH = [0.672, 0.604, 0.479];
const plushLin = c => c.map(v => Math.pow(v, 2.2));
const plushTint = (c, base, k) => { const l = plushLin(c); return [l[0] / base[0] * (k || 1), l[1] / base[1] * (k || 1), l[2] / base[2] * (k || 1)]; };

// the sack's zipper ripping open (a fast run of little teeth), and a plush landing soft on the floor
SFX.zip = function (t, pos) {
  const out = Audio.dest(pos, 'sfx', 3, 0.7);
  for (let i = 0; i < 14; i++) Audio.noise(t + i * 0.026, 0.018, 0.35, 2400 + i * 160, 'bandpass', out, 6);
};
SFX.cloth = function (t, pos) { const out = Audio.dest(pos, 'sfx', 3, 0.7); Audio.noise(t, 0.16, 0.45, 700, 'lowpass', out); Audio.tone(t, 'sine', 140, 70, 0.12, 0.25, out); };

const Plush = {
  sacks: [], said: {}, hit: makeHit(), tmp: V3.create(), tmp2: V3.create(), tmp3: V3.create(), m: M4.create(),
  // the critter for collectible number c, and its name
  kind(c) { return PLUSH_KINDS[PLUSH_OF[c] !== undefined ? PLUSH_OF[c] : c % PLUSH_KINDS.length]; },
  name(c) { return this.kind(c).name; },
  // a collectible that is just lying about goes into a sack (Gear asks, as it lays out the pickups)
  adopt(p) {
    if (p.kind !== 'collect') return;
    p.label = this.name(p.c);
    if (p.plushSack === undefined) {
      p.plushSack = -1;
      if (!p.lockIf && !p.lock) { p.plushSack = this.sacks.length; p.lockIf = 'plush:' + p.plushSack; this.sacks.push({ p, sector: p.sector, open: 0, st: 0, fy: 0, fv: 0, spin: 0 }); }
    }
  },
  reset() { for (const s of this.sacks) { s.st = 0; s.open = 0; s.fy = 0; s.fv = 0; s.spin = 0; } this.said = {}; },
  // where a sack hangs: over its plush's spot, out of reach, under the ceiling
  hang(s) {
    if (s.cy === undefined) {
      // the ceiling straight above it (or a cable run up 6 m into the dark where there is none)
      const p = s.p.pos; let top = p[1] + 6;
      V3.set(this.tmp2, p[0], p[1] + 0.4, p[2]); V3.set(this.tmp3, 0, 1, 0);
      if (Physics.raycast(this.tmp2, this.tmp3, 8, LAYER.WORLD_STATIC, this.hit)) top = this.hit.point[1] - 0.02;
      s.top = top; s.cy = clamp(top - 0.75, p[1] + 1.5, p[1] + 2.6);
    }
    return s.cy;
  },
  pickup(s) { return Gear.pickups ? Gear.pickups.find(q => q.lockIf === 'plush:' + s.p.plushSack) : null; },
  // down on the floor (or already in your pocket): Gear can let you pick it up and draws it itself
  landed(i) { const s = this.sacks[i]; if (!s) return true; if (s.st >= 3) return true; const q = this.pickup(s); return !!(q && q.taken); },
  // the zipper pull, where a hand has to hit it
  pull(s, out) {
    const p = s.p.pos, cy = this.hang(s), k = s.st >= 1 ? Math.min(1, s.open) : 0;
    return V3.set(out, p[0], cy + 0.13 - k * 0.24, p[2] - 0.165);
  },
  // Mister Morsel is still with you (he is taken in Sunnyside)
  morsel() { return Game.stage < 5 && !(typeof Cages !== 'undefined' && Cages.st >= 1); },
  open(s) {
    if (s.st) return;
    s.st = 1; s.open = 0;
    V3.copy(this.tmp3, this.pull(s, this.tmp));
    sfx('zip', this.tmp3); sfx('clamp', this.tmp3);
    if (!this.said.open && this.morsel()) { this.said.open = true; Dialogue.say('THIMBLE', 'Ha! Look at it go! Catch it, bud!', DLG_AMBIENT); }
  },

  update(dt) {
    if (!this.sacks.length || !Game.isGameplay()) return;
    const vis = Streaming.visible, e = Player.eyePos, f = Renderer.camFwd;
    for (const s of this.sacks) {
      if (!vis[s.sector]) continue;
      if (s.st === 0) {
        if (this.landed(s.p.plushSack)) { s.st = 3; s.open = 1; continue; }
        // a hand flying past the pull (checked along the stretch it covered this frame)
        const P = this.pull(s, this.tmp);
        for (const h of GrabPack.hands) {
          if (h.state !== HAND.FLYING) continue;
          const lx = h.pos[0] - h.vel[0] * dt, ly = h.pos[1] - h.vel[1] * dt, lz = h.pos[2] - h.vel[2] * dt;
          const dx = h.pos[0] - lx, dy = h.pos[1] - ly, dz = h.pos[2] - lz, L2 = dx * dx + dy * dy + dz * dz || 1;
          const u = clamp(((P[0] - lx) * dx + (P[1] - ly) * dy + (P[2] - lz) * dz) / L2, 0, 1);
          if (Math.hypot(lx + dx * u - P[0], ly + dy * u - P[1], lz + dz * u - P[2]) < 0.42) { this.open(s); GrabPack.release(h, true); break; }
        }
        // the first time you see one: what it is and what to do
        const dxp = P[0] - e[0], dyp = P[1] - e[1], dzp = P[2] - e[2], d = Math.hypot(dxp, dyp, dzp);
        if (s.st === 0 && d < 9 && (dxp * f[0] + dyp * f[1] + dzp * f[2]) / d > 0.9 && !this.said['see' + s.p.plushSack]) {
          this.said['see' + s.p.plushSack] = true;
          GrabPack.showHint('A PATCHWORK SACK, zipped shut, with something small inside. Fire a hand at its red ZIPPER PULL.');
          if (!this.said.see && this.morsel()) { this.said.see = true; Dialogue.say('THIMBLE', 'Bud, look up! Somethin\'s zipped up in that sack. Give the zipper a yank with one of your hands!', DLG_AMBIENT); }
        }
      } else if (s.st === 1) {
        // unzipping, top to bottom
        s.open = Math.min(1, s.open + dt / 0.45);
        if (s.open >= 1) { s.st = 2; s.fy = this.hang(s) - 0.05; s.fv = 0; s.spin = 0; }
      } else if (s.st === 2) {
        // out it falls, turning over, and bumps down onto the floor
        const y0 = s.p.pos[1] + 0.02;
        s.fv -= 9.8 * dt; s.fy += s.fv * dt; s.spin += dt * 6;
        if (s.fy <= y0) {
          s.fy = y0;
          if (Math.abs(s.fv) > 1.6) { s.fv = -s.fv * 0.28; V3.set(this.tmp, s.p.pos[0], y0, s.p.pos[2]); sfx('thump', this.tmp); }
          else { s.st = 3; sfx('cloth', V3.set(this.tmp, s.p.pos[0], y0, s.p.pos[2])); }
        }
      }
    }
  },

  // ---------------------------------------------------------------- drawing
  // a part of the critter, placed in its own frame (x across, y up, z forward is -z) and turned with it
  part(R, mesh, mat, o, lx, ly, lz, yo, pitch, roll, sx, sy, sz, tint, shadow) {
    const c = Math.cos(o.yaw), sn = Math.sin(o.yaw), s = o.s;
    const x = o.x + (lx * c + lz * sn) * s, z = o.z + (-lx * sn + lz * c) * s, y = o.y + ly * s;
    const it = R.trs(mesh, mat, x, y, z, o.yaw + (yo || 0), pitch || 0, roll || 0, sx * s, sy * s, sz * s, shadow !== false && s > 0.6);
    if (it && tint) { it.tint[0] = tint[0]; it.tint[1] = tint[1]; it.tint[2] = tint[2]; }
    return it;
  },
  // one critter sitting at (x, y, z) facing yaw, about 0.3 m tall at s = 1
  draw(R, c, x, y, z, yaw, s) {
    const K = this.kind(c), o = { x, y, z, yaw, s: s || 1 };
    const fur = K._fur || (K._fur = plushTint(K.body, PLUSH_FUR));
    const fur2 = K._fur2 || (K._fur2 = plushTint(K.earCol || K.body, PLUSH_FUR, K.earCol ? 1 : 0.82));
    const pat = K._pat || (K._pat = plushTint(K.patch, PLUSH_CLOTH));
    const nose = K._nose || (K._nose = plushTint(K.nose, PLUSH_CLOTH));
    const thread = [0.5, 0.45, 0.42], F = MAT.furLight, C = MAT.clothCream, T = MAT.hairDark;
    // body, head, paws and feet
    this.part(R, 'sphere', F, o, 0, 0.095, 0, 0, 0, 0, 0.085, 0.095, 0.078, fur);
    this.part(R, 'sphere', F, o, 0, 0.222, -0.004, 0, 0, 0, 0.074, 0.068, 0.07, fur);
    for (const sd of [-1, 1]) {
      this.part(R, 'sphere', F, o, sd * 0.088, 0.105, -0.022, 0, 0.3, sd * 0.5, 0.026, 0.05, 0.026, fur);
      this.part(R, 'sphere', F, o, sd * 0.045, 0.028, -0.06, 0, 0, 0, 0.032, 0.026, 0.045, fur);
      // the felt pad on each foot
      this.part(R, 'cyl', C, o, sd * 0.045, 0.028, -0.104, 0, Math.PI / 2, 0, 0.021, 0.002, 0.018, pat);
    }
    // the zipper down the belly: a strip of dark cloth tape following the tummy's curve, brass teeth either
    // side of the seam, the slider at the top and its pull tab hanging from it
    const brass = [1.5, 1.12, 0.45], tape = [0.22, 0.2, 0.2];
    for (let i = 0; i < 11; i++) {
      const v = 0.045 + i * 0.011, dy = (v - 0.095) / 0.095, cz = Math.sqrt(Math.max(0.05, 1 - dy * dy)), zf = -0.078 * cz - 0.0015;
      const tilt = Math.atan2(dy * 0.078, 0.095 * cz) * 0.9;
      this.part(R, 'box', T, o, 0, v, zf, 0, tilt, 0, 0.0065, 0.0058, 0.0012, tape, false);
      for (const sd of [-1, 1]) this.part(R, 'box', MAT.copper, o, sd * 0.0028, v + (sd > 0 ? 0.0028 : 0), zf - 0.0012, 0, tilt, 0, 0.0026, 0.0018, 0.0016, brass, false);
    }
    this.part(R, 'box', MAT.copper, o, 0, 0.162, -0.073, 0, -0.45, 0, 0.0075, 0.0065, 0.0035, brass, false);
    this.part(R, 'box', MAT.copper, o, 0, 0.146, -0.079, 0, -0.2, 0, 0.0045, 0.012, 0.0015, brass, false);
    // the patch, sewn on at the shoulder (turned to lie flat on the tummy's curve there), and the running
    // stitch along its four edges, sitting on the patch itself
    const pa = 0.64, pc = Math.cos(pa), ps = Math.sin(pa);
    this.part(R, 'box', C, o, 0.05, 0.12, -0.062, -pa, 0, 0, 0.024, 0.024, 0.002, pat, false);
    for (const [dx, dy, vert] of [[-0.014, 0.02, 0], [0, 0.02, 0], [0.014, 0.02, 0], [-0.014, -0.02, 0], [0, -0.02, 0], [0.014, -0.02, 0],
      [-0.02, -0.012, 1], [-0.02, 0.004, 1], [0.02, -0.012, 1], [0.02, 0.004, 1]]) {
      this.part(R, 'box', T, o, 0.05 + dx * pc + 0.0024 * ps, 0.12 + dy, -0.062 + dx * ps - 0.0024 * pc, -pa, 0, vert ? Math.PI / 2 : 0, 0.0042, 0.0011, 0.0008, thread, false);
    }
    // the face: one stitched X, one sewn-on button with its four thread holes, the nose and a stitched smile
    // (all sitting on the surface of the head, which is about 0.07 across at eye height)
    for (const r of [0.785, -0.785]) this.part(R, 'box', T, o, -0.026, 0.234, -0.0695, 0, 0, r, 0.017, 0.0035, 0.0025, [0.25, 0.22, 0.22], false);
    this.part(R, 'cyl', MAT.plastic, o, 0.026, 0.234, -0.0695, 0, Math.PI / 2, 0, 0.0145, 0.0025, 0.0145, [0.3, 0.17, 0.1], false);
    for (const [hx, hy] of [[-0.004, 0.004], [0.004, 0.004], [-0.004, -0.004], [0.004, -0.004]]) this.part(R, 'sphereLow', T, o, 0.026 + hx, 0.234 + hy, -0.0725, 0, 0, 0, 0.0022, 0.0022, 0.0012, [1.4, 1.3, 1.15], false);
    this.part(R, 'sphere', C, o, 0, 0.212, -0.0705, 0, 0, 0, 0.012, 0.009, 0.0075, nose, false);
    for (const sd of [-1, 1]) this.part(R, 'box', T, o, sd * 0.009, 0.196, -0.0655, 0, 0, sd * 0.35, 0.011, 0.0018, 0.0018, [0.25, 0.22, 0.22], false);
    this.part(R, 'box', T, o, 0, 0.203, -0.069, 0, 0, 0, 0.0016, 0.007, 0.0016, [0.25, 0.22, 0.22], false);
    // the animal
    switch (K.ears) {
      case 'long': for (const sd of [-1, 1]) { this.part(R, 'sphere', F, o, sd * 0.03, 0.33, 0.005, 0, -0.1, sd * -0.18, 0.018, 0.075, 0.012, fur); this.part(R, 'sphere', C, o, sd * 0.03, 0.33, -0.006, 0, -0.1, sd * -0.18, 0.01, 0.058, 0.004, pat); } break;
      case 'point': for (const sd of [-1, 1]) this.part(R, 'cone', F, o, sd * 0.042, 0.288, 0, 0, 0, sd * -0.3, 0.026, 0.04, 0.012, fur2); break;
      case 'round': for (const sd of [-1, 1]) { this.part(R, 'sphere', F, o, sd * 0.055, 0.282, 0.004, 0, 0, 0, 0.024, 0.024, 0.012, fur); this.part(R, 'sphere', C, o, sd * 0.055, 0.282, -0.006, 0, 0, 0, 0.013, 0.013, 0.004, pat); } break;
      case 'tuft': for (const sd of [-1, 1]) this.part(R, 'cone', F, o, sd * 0.05, 0.28, 0, 0, 0, sd * -0.55, 0.016, 0.03, 0.01, fur2); break;
      case 'frog': for (const sd of [-1, 1]) this.part(R, 'sphere', F, o, sd * 0.034, 0.282, -0.02, 0, 0, 0, 0.026, 0.024, 0.024, fur); break;
      case 'big': for (const sd of [-1, 1]) { this.part(R, 'sphere', F, o, sd * 0.062, 0.29, 0.006, 0, 0, sd * -0.3, 0.036, 0.036, 0.01, fur); this.part(R, 'sphere', C, o, sd * 0.062, 0.29, -0.003, 0, 0, sd * -0.3, 0.024, 0.024, 0.004, pat); } break;
      case 'flop': for (const sd of [-1, 1]) this.part(R, 'sphere', F, o, sd * 0.072, 0.21, 0.004, 0, 0, sd * 0.25, 0.016, 0.05, 0.026, fur2); break;
    }
    switch (K.tail) {
      case 'puff': this.part(R, 'sphere', F, o, 0, 0.05, 0.082, 0, 0, 0, 0.024, 0.024, 0.022, fur); break;
      case 'long': this.part(R, 'cyl', F, o, 0.03, 0.05, 0.1, 0, 1.0, 0.3, 0.011, 0.07, 0.011, fur); break;
      case 'bush': this.part(R, 'sphere', F, o, 0.04, 0.06, 0.11, 0.3, 0.9, 0, 0.03, 0.07, 0.03, fur); this.part(R, 'sphere', C, o, 0.06, 0.1, 0.16, 0.3, 0.9, 0, 0.018, 0.026, 0.018, [1.3, 1.3, 1.25]); break;
      case 'string': this.part(R, 'cyl', T, o, 0.02, 0.03, 0.13, 0, 1.35, 0.2, 0.003, 0.06, 0.003, [0.9, 0.7, 0.72]); break;
      case 'stub': this.part(R, 'sphere', F, o, 0, 0.06, 0.08, 0, -0.6, 0, 0.012, 0.03, 0.012, fur2); break;
    }
    if (K.extra === 'wings') for (const sd of [-1, 1]) this.part(R, 'sphere', F, o, sd * 0.085, 0.11, 0.01, 0, 0, sd * 0.25, 0.012, 0.065, 0.05, fur2);
    if (K.extra === 'batwings') for (const sd of [-1, 1]) this.part(R, 'box', C, o, sd * 0.13, 0.14, 0.02, 0, 0, sd * -0.35, 0.06, 0.04, 0.002, pat);
    if (K.extra === 'antlers') for (const sd of [-1, 1]) {
      this.part(R, 'cyl', MAT.hairDark, o, sd * 0.03, 0.31, 0.01, 0, 0, sd * -0.35, 0.005, 0.03, 0.005, [1.6, 1.2, 0.8]);
      this.part(R, 'cyl', MAT.hairDark, o, sd * 0.045, 0.33, 0.005, 0, 0, sd * -1.0, 0.004, 0.016, 0.004, [1.6, 1.2, 0.8]);
    }
  },
  // the sack: burlap, two patches, a cinched neck on a chain, the zipper down its front and the red pull
  drawSack(R, s) {
    const p = s.p.pos, cy = this.hang(s), x = p[0], z = p[2], k = s.st >= 1 ? Math.min(1, s.open) : 0;
    const burlap = [0.95, 0.82, 0.62], o = { x, y: cy, z, yaw: 0, s: 1 };
    this.part(R, 'sphere', MAT.clothCream, o, 0, 0, 0, 0, 0, 0, 0.17, 0.2 - k * 0.02, 0.16, burlap);
    this.part(R, 'cyl', MAT.clothCream, o, 0, 0.2, 0, 0, 0, 0, 0.05, 0.04, 0.05, burlap);
    this.part(R, 'torus', MAT.hairDark, o, 0, 0.215, 0, 0, 0, 0, 0.055, 0.055, 0.055, [1.4, 1.1, 0.7]);
    this.part(R, 'box', MAT.clothCream, o, -0.11, 0.03, -0.11, 0.8, 0, 0.2, 0.05, 0.045, 0.002, plushTint([0.72, 0.4, 0.45], PLUSH_CLOTH));
    this.part(R, 'box', MAT.clothCream, o, 0.12, -0.08, -0.095, -0.9, 0, -0.1, 0.045, 0.05, 0.002, plushTint([0.35, 0.45, 0.62], PLUSH_CLOTH));
    // the zipper: its teeth, then the dark gap it leaves as it opens
    const brass = [1.5, 1.12, 0.45];
    for (let i = 0; i < 12; i++) {
      const v = 0.13 - i * 0.022, dy = v / 0.2, cz = Math.sqrt(Math.max(0.05, 1 - dy * dy)), zf = -0.16 * cz - 0.003;
      const tilt = Math.atan2(dy * 0.16, 0.2 * cz) * 0.9;
      this.part(R, 'box', MAT.hairDark, o, 0, v, zf + 0.001, 0, tilt, 0, 0.013, 0.0115, 0.0015, [0.3, 0.25, 0.22], false);
      for (const sd of [-1, 1]) this.part(R, 'box', MAT.copper, o, sd * 0.005, v + (sd > 0 ? 0.005 : 0), zf - 0.0015, 0, tilt, 0, 0.0045, 0.003, 0.002, brass, false);
    }
    if (k > 0) this.part(R, 'box', MAT.hairDark, o, 0, 0.13 - k * 0.12, -0.163, 0, 0, 0, 0.018 * k + 0.004, k * 0.12, 0.004, [0.2, 0.18, 0.18], false);
    // the pull: a red tab on a brass slider, with a soft glint so it reads from across the room
    const P = this.pull(s, this.tmp);
    const sl = R.trs('box', MAT.copper, P[0], P[1] + 0.012, P[2] + 0.004, 0, 0, 0, 0.012, 0.01, 0.006, false); if (sl) { sl.tint[0] = 1.5; sl.tint[1] = 1.12; sl.tint[2] = 0.45; }
    // a red leather tab, big enough to see from the floor, with a ring through it
    const tab = R.trs('box', MAT.plastic, P[0], P[1] - 0.035, P[2], 0, 0, 0, 0.026, 0.045, 0.007, false); if (tab) { tab.tint[0] = 2.0; tab.tint[1] = 0.25; tab.tint[2] = 0.2; }
    R.trs('torus', MAT.copper, P[0], P[1] - 0.004, P[2], 0, Math.PI / 2, 0, 0.012, 0.012, 0.012, false);
    if (s.st === 0) { const g = R.trs('sphereLow', MAT.screen, P[0], P[1] - 0.035, P[2] - 0.01, 0, 0, 0, 0.016, 0.016, 0.016, false); if (g) { const pu = 0.6 + 0.4 * Math.sin(Game.time * 3); g.emis[0] = 1.8 * pu; g.emis[1] = 0.4 * pu; g.emis[2] = 0.3 * pu; } }
    // the chain up to the hook: links near the sack, a steel cable on up into the dark
    let y = cy + 0.23;
    for (let i = 0; i < 6; i++, y += 0.05) R.trs('torus', MAT.steel, x, y, z, i % 2 ? Math.PI / 2 : 0, Math.PI / 2, 0, 0.022, 0.022, 0.022, false);
    const L = Math.max(0.05, s.top - y);
    R.trs('cyl', MAT.steel, x, y, z, 0, 0, 0, 0.006, L, 0.006, false);
  },
  submit(vis) {
    if (!this.sacks.length) return;
    const R = RenderQueue;
    for (const s of this.sacks) {
      if (!vis[s.sector]) continue;
      this.drawSack(R, s);
      // falling out of it
      if (s.st === 2) this.draw(R, s.p.c, s.p.pos[0], s.fy, s.p.pos[2], s.spin, 1);
    }
  }
};
