// =====================================================================================
// THE LOST GRABPACK. The system overload takes it off you: a roof beam comes down on the raised arms, the straps
// go, and the whole pack is torn away, Starby with it. You come round in the Ward with nothing on your arms.
//   THE MISSION: Harlan had his night porter put it away "with your effects". The night sister's property book (her
//     office, off Ward 9) says where: the morgue, drawer 5. The mortuary key hangs by the scrub-room doors in the
//     operating theatre (its keypad: the call bells). Lift the bar, go through the scrub room, find the drawer with
//     your own name already on it, and roll it out.
//   Until then: no hands, no Starby, no blacklight - only a penlight - and the coolant hatch in the prep room is
//     frozen too hard for bare fingers, so the vault, the fuse and the blast doors all wait for the pack.
// Game.checkpoint.flags.pack: 1 once you have it back.
// =====================================================================================
const LOSTPACK = {
  wall: 14.5, drawer: [1.27, -241.25],           // the morgue's west wall; the middle of drawer 5 (y, z)
  bank: { z0: -242.4, dz: 1.15, y0: 0.45, dy: 0.82 },
  roll: 1.42,                                    // how far its tray rolls out
  key: [11.78, 1.46, -229.95],                   // the hook by the scrub-room doors, on the theatre side
  book: NOTES.length - 1                         // (Ward 9's property book: 54_ward.js wrote it just before this)
};
LOSTPACK.book = NOTES.findIndex(n => /NIGHT SISTER/.test(n.title));
PICKUP_SPOTS.push({ kind: 'key', key: 'MORGUE_KEY', label: 'MORTUARY KEY', sector: 0, pos: LOSTPACK.key, hide: true, found: 'FOUND: THE MORTUARY KEY - it opens the cold drawers in the morgue, through the scrub room' });

// the pack itself: a dark riveted case, the cable drum across its top, a pressure bottle strapped down each side,
// a gauge and a vent in its face, canvas straps off its back. +z is its face, +y its top; about half a metre tall
// Source: [ASSUMED] our own pack, made to go with the launcher arms (25_launcher.js)
SCULPTS.gp_pack = () => {
  const S = MAT.steel, K = MAT.rubber, C = MAT.copper, H = MAT.chrome, P = MAT.paintMetal, N = MAT.canvas, n = [
    { t: 'box', c: [0, -0.02, 0], h: [0.15, 0.2, 0.062], rr: 0.03, m: P, n: [0.002, 40] },
    { t: 'box', c: [0, -0.03, 0.058], h: [0.122, 0.158, 0.016], rr: 0.014, m: S, k: 0.004, n: [0.0015, 50] },
    // the drum in its cradle, its cable wound on
    { t: 'cyl', c: [0, 0.2, 0.0], r: 0.066, h: 0.135, rr: 0.006, rot: [0, 0, Math.PI / 2], m: S, k: 0.006 },
    { t: 'cyl', c: [-0.128, 0.2, 0], r: 0.082, h: 0.01, rr: 0.004, rot: [0, 0, Math.PI / 2], m: C, k: 0.002 },
    { t: 'cyl', c: [0.128, 0.2, 0], r: 0.082, h: 0.01, rr: 0.004, rot: [0, 0, Math.PI / 2], m: C, k: 0.002 }
  ];
  for (let i = 0; i < 9; i++) n.push({ t: 'tor', c: [-0.1 + i * 0.025, 0.2, 0], R: 0.066, r: 0.0105, rot: [0, 0, Math.PI / 2], m: MAT.cable, k: 0.002 });
  for (const s of [-1, 1]) {
    // a bottle, its cap, its neck and its two straps
    n.push({ t: 'cyl', c: [s * 0.196, -0.04, 0.008], r: 0.044, h: 0.13, rr: 0.03, m: MAT.toyRed, k: 0.002 }, { t: 'cyl', c: [s * 0.196, 0.108, 0.008], r: 0.017, h: 0.03, m: C, k: 0.004 }, { t: 'cap', a: [s * 0.196, 0.13, 0.008], b: [s * 0.11, 0.135, 0.03], r: 0.009, m: C, k: 0.004 });
    for (const y of [-0.12, 0.04]) n.push({ t: 'tor', c: [s * 0.196, y, 0.008], R: 0.046, r: 0.007, m: H, k: 0.002 });
    // the two ports the arms' hoses run into, low on its flanks
    n.push({ t: 'cyl', c: [s * 0.105, -0.215, 0.03], r: 0.042, h: 0.03, rr: 0.006, m: H, k: 0.004 }, { t: 'cyl', c: [s * 0.105, -0.24, 0.03], r: 0.034, h: 0.02, m: K, k: 0.002 });
    // the harness: a padded strap off the back, looping out from the shoulder and in again at the hip
    const q = [[s * 0.09, 0.17, -0.06], [s * 0.18, 0.2, -0.1], [s * 0.27, 0.1, -0.115], [s * 0.285, -0.04, -0.115], [s * 0.21, -0.16, -0.1], [s * 0.1, -0.19, -0.06]];
    for (let i = 0; i < 5; i++) n.push({ t: 'cap', a: q[i], b: q[i + 1], r: i === 1 || i === 2 ? 0.02 : 0.013, m: N, k: 0.012, n: [0.002, 60] });
    n.push({ t: 'box', c: [s * 0.285, 0.0, -0.115], h: [0.02, 0.018, 0.016], rr: 0.004, m: H, k: 0.002 });
    for (const y of [-0.165, 0.105]) n.push({ t: 'sph', c: [s * 0.108, y, 0.074], r: 0.0085, m: C, k: 0.002 });
  }
  // the gauge, the vent's slots, the lamp's cage, a dent and a torn seam from the fall
  n.push({ t: 'cyl', c: [-0.05, 0.052, 0.078], r: 0.041, h: 0.01, rot: [0, Math.PI / 2, 0], m: H, k: 0.002 }, { t: 'cyl', c: [-0.05, 0.052, 0.084], r: 0.033, h: 0.007, rot: [0, Math.PI / 2, 0], m: MAT.clothCream }, { t: 'cap', a: [-0.05, 0.052, 0.093], b: [-0.03, 0.072, 0.093], r: 0.003, m: MAT.toyRed });
  for (let i = 0; i < 5; i++) n.push({ t: 'box', c: [0.002, -0.06 - i * 0.023, 0.078], h: [0.08, 0.006, 0.012], op: 's', k: 0.002, sm: K });
  n.push({ t: 'cyl', c: [0.062, 0.052, 0.076], r: 0.024, h: 0.012, rot: [0, Math.PI / 2, 0], m: MAT.toyYellow, k: 0.002 });
  n.push({ t: 'sph', c: [0.13, 0.12, 0.095], r: 0.045, op: 's', k: 0.02, sm: S }, { t: 'cap', a: [-0.12, -0.12, 0.084], b: [-0.06, -0.17, 0.08], r: 0.004, op: 's', k: 0.002, sm: K, n: [0.004, 70] });
  return SDF.mesh(n, [-0.33, -0.29, -0.15], [0.33, 0.3, 0.12], 110);
};
SCULPT_ORDER.push('gp_pack');

const LostPack = {
  gone: false,          // the pack is not on you
  have: false,          // you have been without it, and got it back
  open: 0, roll: 0,     // drawer 5: its door (0-1), its tray (0-1)
  t: -1, tear: -1,      // the drawer scene's clock; the overload's
  hit: -1, cry: 0, knock: 0, knocked: false, wake: 0, prompt: '', sel: 0, said: {}, tried: {}, bankA: null, faceA: null, prevInv: false,
  a: V3.create(), b: V3.create(), c: V3.create(), d: V3.create(), e: V3.create(), f: V3.create(), g: V3.create(), x: V3.create(), m: M4.create(),

  reset() {
    if (this.t >= 0 && Cine.on) Cine.stop();
    this.gone = false; this.have = false; this.open = this.roll = 0; this.t = -1; this.tear = -1; this.hit = -1; this.cry = 2; this.knock = 0; this.knocked = false; this.wake = 0; this.prompt = ''; this.sel = 0; this.said = {}; this.tried = {}; this.bookT = 0; this.stage = -1; this.knockAt = 0; this.lampT = 0;
  },
  flag() { return Game.stage > 0 || this.have ? 1 : 0; },
  // back from a checkpoint in the Ward: with it, or still without
  restore() {
    this.reset();
    if (Game.stage !== 0) return;
    if (Game.checkpoint.flags.pack) { this.have = true; this.open = this.roll = 1; } else this.lose();
  },
  lose() { this.gone = true; this.have = false; Gear.handsLost = true; Gear.wheelOpen = false; Gear.blacklight = false; for (const h of GrabPack.hands) GrabPack.dock(h); },
  // (an admin or a test hands it straight back)
  give() { if (this.t >= 0) { this.t = -1; Cine.stop(); Dialogue.scriptOnly = false; Game.invulnerable = this.prevInv; } this.gone = false; this.have = true; this.open = this.roll = 1; Gear.handsLost = false; },
  read() { return Gear.pickups.some(p => p.kind === 'note' && p.note === LOSTPACK.book && p.taken); },
  goal() {
    return Gear.hasKey('MORGUE_KEY') ? 'RECOVER YOUR GRABPACK. Lift the bar off the scrub-room doors, go through to the MORGUE and unlock DRAWER 5.'
      : this.read() ? 'RECOVER YOUR GRABPACK. It is in the morgue, DRAWER 5. The mortuary key hangs by the scrub-room doors in the operating theatre, off Ward 9.'
        : 'RECOVER YOUR GRABPACK. It was put away with your effects. Find the property book in the night sister\'s office, off Ward 9.';
  },
  holding() { return this.t >= 0; },

  // ---------------------------------------------------------------- the overload takes it
  // b: seconds since the blast (56_control.js). Your arms go up against the roof; the beam comes down on them
  overload(b) {
    const t0 = this.tear; this.tear = b;
    if (t0 < 1.15 && b >= 1.15 && !this.gone) {
      const e = Renderer.camPos, f = Renderer.camFwd; V3.addScaled(this.a, e, f, 0.6);
      sfx('metalCrush', this.a); sfx('snap', this.a); sfx('cloth', this.a); Particles.burst(this.a, 34, 'spark'); Particles.burst(this.a, 14, 'debris'); Lights.pulse(this.a, 1.0, 0.75, 0.4, 6, 9, 0.3, 0);
      Pip.react('panic', 6); Cine.shake = Math.max(Cine.shake, 1.2); Player.addTrauma(0.8); Renderer.post.flash = 0.35; V3.set(Renderer.post.flashTint, 1, 0.8, 0.55);
      this.lose();
    }
  },
  // the arms, the hands, Starby and the pack behind them, seen from under the beam: thrown up, then torn off and away
  drawTear() {
    const b = this.tear, e = Renderer.camPos, R = Renderer.camRight, U = Renderer.camUp, F = Renderer.camFwd, k = Math.max(0, b - 1.15), up = smoothstep(0.1, 0.65, b);
    if (b < 0.05 || k > 1.5) return;
    const at = (o, r, u, f) => { for (let i = 0; i < 3; i++) o[i] = e[i] + R[i] * r + U[i] * u + F[i] * f; return o; }, dir = (o, r, u, f) => { for (let i = 0; i < 3; i++) o[i] = R[i] * r + U[i] * u + F[i] * f; return V3.normalize(o, o); };
    const sh = k ? 0 : Math.sin(b * 41) * 0.012 * up;
    for (const s of [-1, 1]) {
      // where it goes once the straps have gone: out over your right shoulder, turning over
      const fx = k * (1.5 + s * 0.35), fy = k * 0.9 - k * k * 1.9, fz = k * 0.75, tw = k * (3.4 + s * 0.9);
      const r = s * (0.3 - 0.06 * up) + fx + sh, u = -0.62 + 0.6 * up + fy, f = 0.56 + fz;
      const cr = Math.sin(tw) * 0.9 - s * 0.28 * (1 - Math.min(1, k * 3)), cu = Math.cos(tw), cf = 0.25 - k * 0.4;
      at(this.a, r, u, f); dir(this.f, cr, cu, cf); dir(this.g, -Math.cos(tw) * 0.1 - cf * cr, 0.2 * Math.sin(tw), -1);
      Game.drawHand(this.a, this.f, this.g, s < 0 ? 0 : 1, k ? 0.65 : 0.1, 1, false, GrabPack.hands[s < 0 ? 0 : 1], true, VM_ONE);
      V3.addScaled(this.b, this.a, this.f, -0.085); LAUNCHER.draw(this.b, this.f, b * 9);
      if (s < 0) { V3.addScaled(this.c, this.a, this.f, -0.075); at(this.d, 0, 0, 0); V3.sub(this.d, this.d, this.c); V3.normalize(this.d, this.d); V3.addScaled(this.c, this.c, this.d, 0.075); V3.cross(this.x, this.f, this.d); Gear.submitPip(this.c, this.f, this.d, this.x, STARBY_AT.size); }
    }
    // the pack comes over after them, its straps still on it
    if (k > 0.02 && Sculpt.ready('gp_pack')) {
      const a = k * 3.1; at(this.a, 0.75 + k * 1.3, -0.3 + k * 1.25 - k * k * 1.9, 0.5 + k * 0.9); dir(this.g, Math.sin(a) * 0.6, 0.3, -Math.cos(a)); dir(this.f, Math.cos(a) * 0.4, 1, 0.3); V3.cross(this.x, this.f, this.g); V3.normalize(this.x, this.x); V3.cross(this.f, this.g, this.x);
      const it = RenderQueue.push('gp_pack', MAT.paintMetal, false); if (it) { basisMatrix(it.model, this.a, this.x, this.f, this.g, 1, 1, 1); it.tint[0] = it.tint[1] = it.tint[2] = 0.8; }
    }
  },

  // ---------------------------------------------------------------- the cold drawers
  // which drawer you are looking at (1-9, top left to bottom right), or 0
  aimed() {
    const e = Player.eyePos, f = Renderer.camFwd, B = LOSTPACK.bank, d = e[0] - (LOSTPACK.wall + 0.06);
    if (d < 0.2 || d > 2.3 || f[0] > -0.25 || e[2] > -234.5 || e[2] < -244.1) return 0;
    const k = d / -f[0], y = e[1] + f[1] * k, z = e[2] + f[2] * k; if (k > 2.8) return 0;
    const c = Math.round((z - B.z0) / B.dz), r = Math.round((y - B.y0) / B.dy);
    if (c < 0 || c > 2 || r < 0 || r > 2 || Math.abs(z - B.z0 - c * B.dz) > 0.54 || Math.abs(y - B.y0 - r * B.dy) > 0.4) return 0;
    return (2 - r) * 3 + (2 - c) + 1;
  },
  use(press) {
    this.prompt = ''; if (!this.gone || this.t >= 0 || Game.stage !== 0 || Streaming.current !== 0 || !Game.isGameplay() || Collapse.holding()) return;
    const n = this.sel = this.aimed(); if (!n) return;
    const key = Gear.hasKey('MORGUE_KEY'), B = LOSTPACK.bank, z = B.z0 + (2 - (n - 1) % 3) * B.dz, y = B.y0 + (2 - Math.floor((n - 1) / 3)) * B.dy;
    this.prompt = n === 5 && key ? '[E] UNLOCK DRAWER 5' : '[E] TRY DRAWER ' + n;
    if (!press) return;
    V3.set(this.a, LOSTPACK.wall + 0.1, y, z);
    if (n === 5 && key) { this.start(); return; }
    sfx('doorLocked', this.a); sfx('metalHit', this.a, { vol: 0.35 });
    if (n === 5) { GrabPack.showHint('LOCKED. The card in the frame says LOVEITZ, R. - that is your name'); this.friend(); }
    else if (n === 8 && !this.knocked) { this.knock = 0.001; this.knocked = true; }
    else GrabPack.showHint(this.tried[n] ? 'LOCKED' : ['', 'LOCKED. The card has been scratched out', 'LOCKED. The card says FOR THE LITTLE ONE', 'LOCKED. The card says DO NOT RETURN', 'LOCKED. The card is blank', '', 'LOCKED. The card says OLIVER, crossed out twice', 'LOCKED. The frame is empty', 'LOCKED. It has gone very quiet in there', 'LOCKED. The card says SEE DRAWER 8'][n]);
    this.tried[n] = true;
  },
  // Mr. Morsel, if he has already found you, reads the card too
  friend() { const P = Cast.plush; if (this.said.card || !P || P.hidden || !Collapse.joined || Math.hypot(P.pos[0] - 15.6, P.pos[2] + 241.2) > 9) return; this.said.card = true; Dialogue.say('THIMBLE', '(whispering) Bud. That\'s YOUR name on that drawer. Why has it already got your name on it?', DLG_WALK); },

  // rolling it out, held: the lock, the door, the tray coming out of the dark with everything on it
  start() {
    this.t = 0; this.prevInv = !!Game.invulnerable; Game.invulnerable = true; this.prompt = ''; Dialogue.clear(); V3.set(Player.body.vel, 0, 0, 0);
    const z = LOSTPACK.drawer[1]; this.friend();
    Cine.shot({ eye: () => [Player.cam.eye[0], Player.cam.eye[1], Player.cam.eye[2]], look: [14.6, 1.28, z], d: 1, fov: 60, hand: 0.6, key: 0.7, rim: 0.6 });
    Cine.rush([16.05, 1.52, z + 0.5], [14.62, 1.24, z + 0.1], 0.8);
  },
  scene(dt) {
    const t0 = this.t, t = this.t += dt, z = LOSTPACK.drawer[1], y = LOSTPACK.drawer[0], x = LOSTPACK.wall, at = q => t0 < q && t >= q, P = V3.set(this.a, x + 0.12, y, z);
    if (at(0.35)) sfx('click', P);
    if (at(0.75)) { sfx('clamp', P); sfx('doorLocked', P); }
    if (at(1.05)) { sfx('lockerOpen', P); sfx('steamHiss', P); Particles.burst(P, 26, 'steam'); }
    this.open = smoothstep(1.0, 2.2, t);
    if (at(1.9)) { sfx('gearRatchet', P); sfx('creak', P); Cine.shot({ eye: [17.55, 1.72, z + 0.62], look: [15.0, 1.1, z], eye2: [17.2, 1.62, z + 0.5], look2: [15.35, 1.04, z], d: 3.4, ease: 'out', fov: 52, fov2: 46, hand: 0.6, key: 1.7, rim: 1.5, tint: [0.8, 0.92, 1.0], rtint: [0.6, 0.8, 1.0] }); }
    this.roll = 0.02 * this.open + 0.98 * smoothstep(2.0, 4.3, t);
    if (t > 1.1 && t < 4.6 && Math.floor(t * 7) !== Math.floor(t0 * 7)) { V3.set(this.b, x + 0.15 + this.roll * 0.9, y - 0.22, z + (gameRng() - 0.5) * 0.7); Particles.burst(this.b, 5, 'steam'); }
    if (at(4.25)) { sfx('clamp', V3.set(this.b, x + LOSTPACK.roll, y - 0.2, z)); Cine.shake = Math.max(Cine.shake, 0.3); }
    if (at(4.6)) Dialogue.say('RADIO', '(thin, from the old set on the desk) Ah. You found it. What a shame. That drawer was made up for you. Clean sheet and everything.', DLG_FORCE);
    // Starby: dark, then a flicker, then your face in his glass
    if (at(5.6)) { sfx('starbyCry', V3.set(this.b, x + 1.0, y, z)); Cine.shot({ eye: [16.35, 1.62, z + 0.72], look: () => this.starbyAt(this.e), eye2: [16.22, 1.5, z + 0.62], d: 5, ease: 'out', fov: 40, fov2: 32, hand: 0.5, key: 1.5, rim: 1.3, tint: [0.85, 0.95, 1.0], rtint: [0.6, 0.8, 1.0] }); }
    if (at(6.6)) { this.wake = 0.001; sfx('capsuleHum', this.b); }
    if (this.wake > 0) this.wake = Math.min(1, this.wake + dt * 0.9);
    if (at(7.7)) Pip.react('scared', 1.2);
    if (at(8.9)) { Pip.react('happy', 6); Dialogue.say('RICH', '(quietly) There you are.', DLG_FORCE); }
    // on with it: the dark of the straps going over your head, and both arms coming up
    if (t > 10.4) Game.fadeIn = Math.max(Game.fadeIn, smoothstep(10.4, 10.8, t) * (1 - smoothstep(12.2, 12.9, t)));
    if (at(10.6)) { sfx('cloth', Player.body.pos); sfx('zip', Player.body.pos); }
    if (at(10.9)) sfx('packOn', Player.body.pos);
    if (at(11.7)) { sfx('servoWhine', Player.body.pos); sfx('dock', Player.body.pos); }
    if (at(12.0)) this.finish();
  },
  finish() {
    this.t = -1; this.gone = false; this.have = true; this.open = this.roll = 1; this.wake = 1; Gear.handsLost = false; Squeeze.lowerK = 1; Gear.packShowT = 1.2;
    V3.set(Player.body.pos, 16.9, 0, LOSTPACK.drawer[1] + 0.35); Player.yaw = 2.2; Player.pitch = -0.05; Player.updateCamera(0); Cine.stop();
    Game.invulnerable = this.prevInv; sfx('dock', null); Pip.react('stars', 3);
    GrabPack.showHint('YOUR GRABPACK - look at something and fire: left click the blue hand, right click the red one');
    // from one of the other drawers: three, and then nothing
    this.knock = 0.001; this.knockAt = 2.2;
    Dialogue.say('RADIO', '(static) Very well. You have your hands again. The prep room, Mr. Loveitz. East door of the trauma ward. Bring them both.');
    UI.setObjective('THE WARD. You have your GrabPack back. The fuse for the blast doors is locked in the prep-room vault, through the east door of the trauma ward.');
    Game.saveCheckpoint(0);
  },
  skip() { if (this.t < 0) return; Dialogue.clear(true); this.finish(); },
  // ADMIN > SCENES: bare-handed in the Ward, or in front of the drawer with its key
  jump(k) {
    if (Collapse.holding()) Collapse.skip();
    if (Ward.holding()) return false;   // (let the waking up play)
    this.lose(); this.open = this.roll = 0; this.stage = -1;
    if (k === 'drawer') { const p = Gear.pickups.find(q => q.key === 'MORGUE_KEY'); if (p) p.taken = true; this.said.key = this.said.book = true; Dialogue.clear(true); __adminPose(16.6, LOSTPACK.drawer[1], Math.PI / 2); }
    return true;
  },

  // ---------------------------------------------------------------- every frame
  update(dt) {
    document.body.classList.toggle('nopack', this.gone);
    if (Control.boomT < 0 || Collapse.phase !== 'overload') { if (this.tear >= 0) this.tear = -1; } else this.overload(Control.boomT);
    if (Game.stage !== 0) return;
    if (this.t >= 0) this.scene(dt);
    // the knock from drawer 8: three slow ones, close together
    if (this.knock > 0) {
      const o = this.knockAt || 0.9, t0 = this.knock; this.knock += dt;
      for (const q of [o, o + 0.42, o + 0.84]) if (t0 < q && this.knock >= q) { sfx('metalHit', V3.set(this.b, LOSTPACK.wall + 0.05, 0.45, LOSTPACK.bank.z0 + LOSTPACK.bank.dz)); Player.addTrauma(0.08); }
      if (t0 < o + 1.1 && this.knock >= o + 1.1) { if (!this.gone) Pip.react('spooked', 2.5); else GrabPack.showHint('SOMETHING KNOCKED BACK'); }
      if (this.knock > o + 1.2) { this.knock = 0; this.knockAt = 0; }
    }
    if (!this.gone || this.t >= 0 || !Game.isGameplay() || Collapse.holding() || Ward.holding()) return;
    // the mission moves on as you learn where it is
    const st = Gear.hasKey('MORGUE_KEY') ? 2 : this.read() ? 1 : 0;
    if (st !== this.stage) {
      this.stage = st; UI.setObjective(this.goal());
      if (st === 1 && !this.said.book) { this.said.book = true; this.bookT = 0.6; }
      if (st === 2 && !this.said.key) {
        this.said.key = true; Dialogue.say('RADIO', '(static) The mortuary key. Oh, he will be upset about that. My porter is very particular about his keys.');
        // and there he is, in the theatre's doorway, looking at the empty hook
        const S = Ward.surgeon(); if (S && !Ward.flags.fuse && S.mode !== 'GLIMPSE') { S.gone = 0; V3.set(S.pos, 13.2, 0, -214.6); S.yaw = Math.atan2(13.2 - 11.8, -214.6 + 229.9); S.mode = 'GLIMPSE'; S.t = 0; S.watched2 = 0; S.speed = 0; S.glimpsed = false; sfx('surgeonWheeze', V3.set(this.b, 13.2, 2.1, -214.6)); }
      }
    }
    if (this.bookT > 0 && state === STATE.GAMEPLAY_ACTIVE) { this.bookT -= dt; if (this.bookT <= 0) Dialogue.say('RADIO', '(static) So you can read. Drawer five. I had the card written out before you ever set foot in my building. The porter keeps the key on a hook in the theatre, by the scrub-room doors.'); }
    // somebody small is crying in the wall
    const b = Player.body.pos, d = Math.hypot(b[0] - 14.6, b[2] - LOSTPACK.drawer[1]);
    if (b[2] < -234.6 && b[2] > -244 && b[0] > 2 && b[0] < 21.6 && d < 11) { this.cry -= dt; if (this.cry < 0) { this.cry = 4.6 + gameRng() * 2.5; sfx('starbyCry', V3.set(this.b, 14.7, LOSTPACK.drawer[0], LOSTPACK.drawer[1])); } }
  },
  starbyAt(o) { return V3.set(o, LOSTPACK.wall + LOSTPACK.roll * this.roll - 0.36, LOSTPACK.drawer[0] - 0.09, LOSTPACK.drawer[1] + 0.24); },

  // ---------------------------------------------------------------- the picture
  // the painted numbers and the cards in their frames: all nine drawers on one sheet, drawer 5 on its own (it moves)
  paint() {
    const W = 1024, Hh = 768, pz = W / 3.45, py = Hh / 2.46, cv = document.createElement('canvas'); cv.width = W; cv.height = Hh; const c = cv.getContext('2d'); c.clearRect(0, 0, W, Hh);
    const one = (g, cx, cy, s, n, card) => {
      g.save(); g.translate(cx, cy); g.fillStyle = 'rgba(26,30,34,0.82)'; g.font = 'bold ' + Math.round(0.27 * s) + 'px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), 0.0, -0.17 * s);
      g.fillStyle = 'rgb(214,203,172)'; g.fillRect(-0.365 * s, 0.11 * s, 0.13 * s, 0.08 * s); g.strokeStyle = 'rgba(70,62,50,0.9)'; g.lineWidth = Math.max(1, 0.004 * s); g.strokeRect(-0.365 * s, 0.11 * s, 0.13 * s, 0.08 * s);
      g.fillStyle = 'rgb(38,32,40)'; g.font = 'italic bold ' + Math.round(card.length > 9 ? 0.021 * s : 0.026 * s) + 'px Georgia, serif'; g.fillText(card, -0.3 * s, 0.15 * s); g.restore();
    };
    const cards = ['', '~~~~~', 'little one', 'do not ret.', '', '', 'Oliver', '', 'quiet', 'see 8'];
    for (let n = 1; n < 10; n++) if (n !== 5) { const col = (n - 1) % 3, row = Math.floor((n - 1) / 3); one(c, W / 2 + (col - 1) * 1.15 * pz, Hh / 2 + (row - 1) * 0.82 * py, pz, n, cards[n]); }
    this.bankA = Gear.canvasQuad(cv, 'morgue-bank', 0, true); this.bankA.materials[0].rough = 0.7;
    const d = document.createElement('canvas'); d.width = 512; d.height = 356; const g = d.getContext('2d'); g.clearRect(0, 0, 512, 356); one(g, 256, 178, 512 / 1.04, 5, 'Loveitz, R.');
    this.faceA = Gear.canvasQuad(d, 'morgue-five', 0, true); this.faceA.materials[0].rough = 0.7;
  },
  submit(vis) {
    if (this.tear >= 0 && Collapse.phase === 'overload') this.drawTear();
    if (vis[0] !== 1 || Player.body.pos[2] > -190) return;
    this.drawKey();
    const e = Player.body.pos; if (Math.hypot(e[0] - 15, e[2] + 241) > 24) return;
    if (!this.bankA) this.paint();
    const R = RenderQueue, X = LOSTPACK.wall + 0.06, [y, z] = LOSTPACK.drawer, B = LOSTPACK.bank, quad = (A, x, yy, zz, w, h, nx, nz) => { V3.set(this.x, -nz, 0, nx); V3.set(this.g, -nx, 0, -nz); basisMatrix(this.m, V3.set(this.d, x, yy, zz), this.x, V3.set(this.f, 0, 1, 0), this.g, w, h, 1); AssetQueue.push(A, this.m, false); };
    quad(this.bankA, X + 0.0035, B.y0 + B.dy, B.z0 + B.dz, 3.45, 2.46, 1, 0);
    // drawer 5's door, hinged on its north edge
    const a = this.open * 1.95, hz = z - 0.52, cz = Math.cos(a), sx = Math.sin(a), put = (mesh, mat, u, v, w, su, sv, sw, k) => {   // u along the door from the hinge, v up, w out of its face
      const it = R.push(mesh, mat); if (!it) return; V3.set(this.x, sx, 0, cz); V3.set(this.g, cz, 0, -sx); basisMatrix(it.model, V3.set(this.d, X - 0.03 + sx * u + cz * w, y + v, hz + cz * u - sx * w), this.x, V3.set(this.f, 0, 1, 0), V3.scale(this.g, this.g, -1), su, sv, sw); if (k !== undefined) it.tint[0] = it.tint[1] = it.tint[2] = k;
    };
    put('box', MAT.panelWhite, 0.52, 0, 0, 1.04, 0.72, 0.06);
    for (const u of [0.06, 0.98]) put('box', MAT.steel, u, 0, 0.04, 0.05, 0.6, 0.02);
    put('box', MAT.steel, 0.52, 0, -0.035, 0.9, 0.6, 0.02, 0.5);
    put('box', MAT.chrome, 0.52, 0.12, 0.055, 0.4, 0.03, 0.03); for (const u of [0.34, 0.7]) put('box', MAT.chrome, u, 0.12, 0.04, 0.025, 0.025, 0.04);
    { V3.set(this.x, sx, 0, cz); V3.set(this.g, -cz, 0, sx); basisMatrix(this.m, V3.set(this.d, X - 0.03 + sx * 0.52 + cz * 0.0335, y, hz + cz * 0.52 - sx * 0.0335), this.x, V3.set(this.f, 0, 1, 0), this.g, 1.04, 0.72, 1); AssetQueue.push(this.faceA, this.m, false); }
    if (this.open < 0.01) return;
    // the dark behind it, and the tray
    const r = this.roll * LOSTPACK.roll, box = (mat, x0, y0, z0, x1, y1, z1, k) => { const it = R.trs('box', mat, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, 0, 0, 0, x1 - x0, y1 - y0, z1 - z0); if (it && k !== undefined) it.tint[0] = it.tint[1] = it.tint[2] = k; return it; };
    box(MAT.rubber, X - 0.055, y - 0.34, z - 0.5, X - 0.05, y + 0.34, z + 0.5, 0.03);
    if (r < 0.03) return;
    const x0 = X - 0.04, x1 = X + r, ty = y - 0.25;
    box(MAT.steel, x0, ty - 0.03, z - 0.4, x1, ty, z + 0.4, 0.8); for (const s of [-1, 1]) { box(MAT.chrome, x0, ty - 0.02, z + s * 0.4 - 0.012, x1, ty + 0.05, z + s * 0.4 + 0.012); box(MAT.steel, x0, ty - 0.09, z + s * 0.44 - 0.02, X + r * 0.5, ty - 0.04, z + s * 0.44 + 0.02, 0.5); }
    box(MAT.chrome, x1 - 0.012, ty - 0.02, z - 0.41, x1 + 0.012, ty + 0.06, z + 0.41);
    const sheet = box(MAT.clothCream, x0, ty, z - 0.36, x1 - 0.1, ty + 0.012, z + 0.36); if (sheet) { sheet.tint[0] = 1.15; sheet.tint[1] = 1.25; sheet.tint[2] = 1.4; }
    if (!this.gone) return;
    this.drawPack(x1, ty + 0.012, z);
  },
  // your pack on the tray: on its back, its two arms laid out beside it toward you, Starby on the left one
  drawPack(x1, y, z) {
    const R = RenderQueue;
    if (Sculpt.ready('gp_pack')) { const it = R.push('gp_pack', MAT.paintMetal); if (it) { basisMatrix(it.model, V3.set(this.d, x1 - 0.78, y + 0.13, z), V3.set(this.x, 0, 0, 1), V3.set(this.f, -1, 0, 0), V3.set(this.g, 0, 1, 0), 1, 1, 1); it.tint[0] = it.tint[1] = it.tint[2] = 1.25; } }
    for (const s of [-1, 1]) {
      // (fingers toward the front of the tray; seen from the front your left hand is on the south side)
      const zz = z - s * 0.24; V3.set(this.f, 1, 0, -s * 0.12); V3.normalize(this.f, this.f); V3.set(this.g, 0, 1, 0); V3.set(this.a, x1 - 0.3, y + 0.05, zz);
      Game.drawHand(this.a, this.f, this.g, s < 0 ? 0 : 1, 0.45, 1, true, GrabPack.hands[s < 0 ? 0 : 1], false, VM_ONE);
      V3.addScaled(this.b, this.a, this.f, -0.085);
      const fw = V3.copy(this.e, Renderer.camUp); V3.set(Renderer.camUp, 0, 1, 0); LAUNCHER.draw(this.b, this.f, 0.4); V3.copy(Renderer.camUp, fw);
    }
    // Starby, face up, his glass dark until he hears you
    this.starbyAt(this.c); V3.set(this.d, 0.28, 1, 0.1); V3.normalize(this.d, this.d); V3.set(this.f, -1, 0.28, 0); V3.set(this.x, 0, 0, -1);
    const keep = Gear.pipAsset, lit = this.wake > 0 && (this.wake > 0.5 || Math.sin(Game.time * 47) * Math.sin(Game.time * 19) > 0.1); if (!lit) Gear.pipAsset = null;
    Gear.submitPip(this.c, this.f, this.d, this.x, 1.0); Gear.pipAsset = keep;
    if (lit) { const L = this.wake; Lights.pulse(this.c, 0.5 * L, 0.8 * L, 1.0 * L, 1.8, 1.1, 0.05, 0); }
  },
  // the hook board by the scrub-room doors: a row of brass hooks with one key on them
  drawKey() {
    const R = RenderQueue, K = LOSTPACK.key, p = Gear.pickups.find(q => q.kind === 'key' && q.key === 'MORGUE_KEY'); if (Math.hypot(Player.body.pos[0] - K[0], Player.body.pos[2] - K[2]) > 20) return;
    const bd = R.trs('box', MAT.wood, K[0], K[1] + 0.13, -229.985, 0, 0, 0, 0.42, 0.13, 0.025); if (bd) bd.tint[0] = bd.tint[1] = bd.tint[2] = 0.7;
    for (let i = -1; i < 2; i++) { R.trs('cylLow', MAT.copper, K[0] + i * 0.13, K[1] + 0.125, -229.955, 0, Math.PI / 2, 0, 0.007, 0.05, 0.007, false); R.trs('sphereLow', MAT.copper, K[0] + i * 0.13, K[1] + 0.13, -229.93, 0, 0, 0, 0.011, 0.011, 0.011, false); }
    if (!p || p.taken) return;
    const sw = Math.sin(Game.time * 1.3) * 0.05, it = Sculpt.ready('key_brass') ? R.trs('key_brass', MAT.copper, K[0], K[1] + 0.02, -229.93, 0, 0, Math.PI / 2 + sw, 1.6, 1.6, 1.6) : null; if (it) { it.tint[0] = 1.45; it.tint[1] = 1.12; it.tint[2] = 0.5; }
    const tg = R.trs('box', MAT.porcelain, K[0] + 0.045, K[1] - 0.02, -229.94, 0, 0, sw - 0.2, 0.06, 0.09, 0.004); if (tg) { tg.tint[0] = 1.1; tg.tint[1] = 1.0; tg.tint[2] = 0.8; }
    const g = R.trs('sphereLow', MAT.screen, K[0], K[1] + 0.05, -229.9, 0, 0, 0, 0.011, 0.011, 0.011, false); if (g) { const q = 0.6 + 0.4 * Math.sin(Game.time * 3); g.emis[0] = 1.2 * q; g.emis[1] = 1.1 * q; g.emis[2] = 0.8 * q; }
  }
};
// Starby crying somewhere behind steel: two falling notes and a hiccup, from where he is
SFX.starbyCry = function (t, pos) {
  const o = Audio.dest(pos, 'sfx', 2.2, 1.2);
  Audio.tone(t, 'triangle', 930, 470, 0.5, 0.16, o, 0.12); Audio.tone(t + 0.04, 'sine', 700, 350, 0.5, 0.09, o, 0.16);
  Audio.tone(t + 0.72, 'triangle', 820, 390, 0.62, 0.13, o, 0.15); Audio.noise(t + 1.36, 0.05, 0.05, 1500, 'bandpass', o); Audio.tone(t + 1.5, 'triangle', 620, 560, 0.1, 0.07, o, 0.02);
};
