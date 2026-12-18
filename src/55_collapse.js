// =====================================================================================
// THE COLLAPSE (the Ward's opening, brought back from the master doc's prologue at the player's call): before
// you come round on the ward floor, you come round strapped flat on a gurney in the corridor.
//   STRETCHER: THE SURGEON - Harlan's "Doctor", eight feet of him stooped over the rails - wheels you up the
//     corridor and the link hall while Harlan talks over the intercom. Mr. Morsel ("Giblet") comes running down
//     the corridor after you, shouting; the Doctor shoves the gurney through the link door and it slams in his
//     face (three heavy stages). The pounding fades behind you.
//   THE TRAUMA WARD: the questioning - where is the Omni Hand? - Harlan's calm cracking, the Doctor sweeping the
//     instrument tray through one of the twenty screens (that set stays dead), the calm coming back. "Doctor,
//     help him sleep." His porcelain face, close. Black.
//   Then the Ward's own wake-up on the floor (Ward.wakeUp). Mr. Morsel is shut out behind the link door until
//     you have the fuse out of the vault - then he breaks the door open and comes with you (or, if you get out to
//     the corridor another way first, he is waiting for you there).
// Skippable like every scene; plays once per new game (the level select's WARD plays it too).
// =====================================================================================
const COLLAPSE = {
  // the gurney's path: east along the corridor, round the corner, north up the link hall into the trauma ward
  path: [[17.2, -246.75], [23.2, -246.75], [23.2, -245.3], [23.2, -236.5], [23.05, -229.6], [22.95, -227.6]],
  doorZ: -241.6,                         // the gurney past here (the Doctor through too): the link door slams
  doctor: [21.75, -227.9],               // where he stands over you in the ward
  tray: [24.6, 1.2, -218.4],             // aimed at the far wall's heap: the set nearest this goes dead
  morselRun: [[15.0, -246.9], [22.6, -246.9], [23.2, -245.45]],   // Giblet's run, to the door's south face
  morselLeft: [23.2, -246.6]             // where he is left, on the far side of the door
};

const Collapse = {
  phase: '', steps: null, si: 0, st0: false, wt: 0, open: {}, g: null, fadeK: 0, pound: 0, tray: -1, prevInv: false,
  mo: null, joined: false, tmp: V3.create(), tmp2: V3.create(), tmp3: V3.create(), look: V3.create(),

  reset() {
    this.phase = ''; this.steps = null; this.si = 0; this.st0 = false; this.wt = 0; this.open = {}; this.g = null;
    this.fadeK = 0; this.pound = 0; this.tray = -1; this.mo = null; this.joined = false; this.shut = false; this.deadSet = null;
    const C = this.doctor(); if (C) C.puppet = null;
    if (typeof Ward !== 'undefined') for (const e of Ward.eyes || []) e.dead = false;
  },
  holding() { return this.phase !== '' && this.phase !== 'done'; },
  done() { return this.phase === 'done'; },
  doctor() { return typeof Ward !== 'undefined' ? Ward.surgeon() : null; },

  // ---------------------------------------------------------------- the script, one step at a time
  // a step says its lines and waits for them to finish, waits a while, or waits until something is true;
  // `open` marks a gate the gurney is waiting at
  run(dt) {
    const st = this.steps && this.steps[this.si];
    if (!st) return;
    if (!this.st0) { this.st0 = true; this.wt = 0; if (st.fn) st.fn.call(this); if (st.say) for (const [s, l] of st.say) Dialogue.say(s, l); }
    this.wt += dt;
    const idle = !Dialogue.current && !Dialogue.queue.length;
    const ok = st.say ? idle && this.wt > 0.3 : st.wait !== undefined ? this.wt >= st.wait : st.until ? st.until.call(this) : true;
    if (ok || this.wt > (st.max || 70)) { if (st.open) this.open[st.open] = true; this.si++; this.st0 = false; }
  },

  start() {
    this.reset();
    this.phase = 'black'; this.fadeK = 1; this.shut = true;
    this.prevInv = !!Game.invulnerable; Game.invulnerable = true;
    for (const h of GrabPack.hands) GrabPack.dock(h);
    Ward.wakeT = -1;
    const U = 'USHER', T = 'THIMBLE', D = 'SURGEON';
    this.steps = [
      { fn() { sfx('heartbeat', null); }, wait: 1.6 },
      { fn() { this.stretcherStart(); },
        say: [[U, '(over the intercom) Look what the dark dragged into my ward. Broken. Bleeding on my floor.'],
              [U, '(a strap pulls tight) Gently, Doctor. Gently. Don\'t close your eyes just yet, Mr. Loveitz. We have a great deal of work to do.']], open: 'corner' },
      { until() { return this.g && this.g.seg >= 1; } },
      { fn() { this.morselStart(); },
        say: [[T, '(far behind, echoing down the corridor) Hey! HEY! You put him down! He\'s not one of your experiments!'],
              [U, '(quietly) Ah. The little one followed. Of course he did.'],
              [U, 'Doctor. The door.']], open: 'door' },
      { fn() { this.g.boost = 1; Dialogue.say(T, '(running, closer) Stop! Stop the stretcher! BUD!'); }, until() { return this.g.slammed; }, max: 20 },
      { say: [[T, '(behind the steel) Bud—!']] },
      { wait: 0.8 },
      { say: [[U, 'He\'ll tire himself out. They always do. That door is rated for a freight loader. His little fists will give out long before the hinges do.'],
              [U, 'Now. Where were we.']], open: 'park' },
      { until() { return this.g.parked; }, max: 30 },
      // the trauma ward
      { fn() { this.phase = 'room'; this.g.roomT = 0; Ward.sync = 1; sfx('usherGlitch', V3.set(this.tmp, 24, 2.4, -219)); sfx('staticBurst', this.tmp); },
        say: [[U, 'Before we begin, I need you to answer a question. And I need you to be honest with me, because I will know if you are not.'],
              [U, 'The Omni Hand. Where is it?']] },
      { fn() { sfx('heartbeat', null); }, wait: 2.0 },
      { say: [[U, 'Don\'t insult me by playing dead. You were carrying its signature when the Doctor found you. The hand that opens everything. Every lock, every grid, every door.'],
              [U, 'It was in the containment wing, and now it isn\'t, and you are the only thing down here I can\'t account for.'],
              [U, '(the calm cracking) Answer me. Where. Is. The. Omni Hand.']] },
      { fn() { sfx('heartbeat', null); }, wait: 1.3 },
      { fn() { this.tray = 0; }, wait: 1.3 },
      { say: [[U, '(shouting) Do you have any idea what that hand cost me? I built this place from the sub-floor up, and they took it from me. All of it. And the one thing I kept, the one thing that was mine, is gone, and you are going to tell me where it is!']] },
      { wait: 1.2 },
      { fn() { this.g.calm = 1; },
        say: [[U, '(quiet again, almost embarrassed) No. No, that\'s not how this works. Forgive me. I\'ve been awake for a very long time, and I am not at my best.'],
              [U, 'You\'re no good to me dead, and you\'re no good to me like this. We\'ll do it properly. Doctor - help him sleep.']] },
      { fn() { this.g.lean = 0.0001; }, say: [[D, '(whispering, very close) Shhh. Count backwards from ten.']] },
      { say: [[U, '(softly, almost kind) Rest. When you wake up, we\'ll try again. And this time, you\'ll have had time to think about your answer.']] },
      { fn() { this.phase = 'out'; sfx('heartbeat', null); }, wait: 2.4 },
      { fn() { this.finish(); } }
    ];
  },

  // ---------------------------------------------------------------- the pieces of it
  stretcherStart() {
    this.phase = 'stretcher';
    const p = COLLAPSE.path;
    this.g = { seg: 0, s: 0, v: 0, boost: 0, slammed: false, parked: false, pos: V3.set(V3.create(), p[0][0], 0, p[0][1]), dir: V3.set(V3.create(), 1, 0, 0), roomT: -1, calm: 0, lean: 0, back: 0, look: null };
    const C = this.doctor();
    if (C) { C.puppet = (c, dt) => this.puppetDoctor(c, dt); C.gone = 0; C.sector = 0; C.mode = 'PUPPET'; C.eyes = 0; C.lock = 0; C.lunge = 0; C.lift = 0; C.eat = 0; }
    const d = Level.doorById('WL'); if (d) { d.locked = false; Doors.setOpen('WL', true); d.open = d.target = 1; }
  },
  // Mr. Morsel comes running down the corridor after you
  morselStart() {
    const P = typeof Cast !== 'undefined' && Cast.plush; if (!P) return;
    const r = COLLAPSE.morselRun[0];
    P.mode = 'REUNION'; P.hidden = false; V3.set(P.pos, r[0], 0, r[1]); P.sector = 0; P.yaw = -Math.PI / 2; P.walk = 1;
    this.mo = { seg: 0, s: 0, beat: 0 };
    this.g.back = 1;
  },
  // he is left behind the link door: out of sight, until you come back for him (joinMorsel)
  parkMorsel() {
    const P = typeof Cast !== 'undefined' && Cast.plush; if (!P) return;
    const m = COLLAPSE.morselLeft;
    P.mode = 'REUNION'; P.hidden = true; V3.set(P.pos, m[0], 0, m[1]); P.sector = 0; P.yaw = 0; P.walk = 0;
    this.mo = null;
  },
  // Mr. Morsel with you from here on: through the door he forced, or waiting in the corridor
  joinMorsel(how) {
    if (this.joined) return;
    this.joined = true;
    const P = typeof Cast !== 'undefined' && Cast.plush; if (!P) return;
    const b = Player.body.pos;
    if (how === 'door') { V3.set(P.pos, 23.2, 0, -243.6); P.yaw = Math.PI; }
    else if (how === 'hall') { V3.set(P.pos, 23.2, 0, -246.4); P.yaw = Math.atan2(-(b[0] - 23.2), -(b[2] + 246.4)); }
    else { const t = Companion.trailPoint(2.5, this.tmp); V3.copy(P.pos, t); }
    P.sector = Level.sectorAt(P.pos[0], P.pos[2]); P.hidden = false; P.talked = true; P.wave = 1;
    if (typeof Buddy !== 'undefined') Buddy.end(P, true); else { P.mode = 'FOLLOW'; }
    if (how === 'door') {
      Dialogue.say('THIMBLE', '(running in, out of breath) BUD! Bud, I heard the latch go - are you okay? I banged on that thing till my stitches came loose!');
      Dialogue.say('THIMBLE', '(quieter) That tall one... the Doctor. He went right past me like I was a sock on the floor. We stick together now. No more corridors on your own.');
    } else if (how === 'hall') {
      Dialogue.say('THIMBLE', '(jumping up off the floor) Bud! How did you - never mind! I\'ve been hammering on that door for ages! My poor stitches!');
      Dialogue.say('THIMBLE', 'We stick together now. No more corridors on your own.');
    }
  },
  // the dark: then the Ward's own wake-up, on the floor by the screens
  finish() {
    this.phase = 'done'; this.g = null; this.tray = -1;
    const C = this.doctor(); if (C) { C.puppet = null; C.mode = 'PATROL'; C.gone = 1; C.eyes = 0; C.lunge = 0; }
    this.parkMorsel();
    const d = Level.doorById('WL'); if (d) { Doors.setOpen('WL', false, true); d.open = d.target = 0; d.locked = true; }
    Game.invulnerable = this.prevInv;
    Cine.stop(); Ward.sync = 0; Ward.after = true;
    const w = CHECKPOINT_POSES[0];
    V3.set(Player.body.pos, w.pos[0], 0, w.pos[2]); V3.set(Player.body.vel, 0, 0, 0); Player.yaw = w.yaw; Player.pitch = 0; Player.updateCamera(0);
    Ward.wakeUp();
  },
  skip() {
    if (!this.holding()) return;
    Dialogue.clear();
    this.steps = null; this.pound = 0;
    if (!this.deadSet) this.killSet();
    this.finish();
  },
  // the set the tray goes through: dead from then on (the far wall's, nearest COLLAPSE.tray)
  killSet() {
    const T = COLLAPSE.tray; let best = null, bd = 1e9;
    for (const e of Ward.eyes || []) { if (!e.H.harlan || e.live) continue; const d = Math.hypot(e.x - T[0], e.y - T[1], e.z - T[2]); if (d < bd) { bd = d; best = e; } }
    if (best) { best.dead = true; this.deadSet = best; }
    return best;
  },

  // ---------------------------------------------------------------- every frame
  update(dt) {
    if (!this.holding()) { this.afterwards(); return; }
    if (!Game.isGameplay()) return;
    this.run(dt);
    if (this.phase === 'stretcher' || this.phase === 'room' || this.phase === 'out') this.updateGurney(dt);
    if (this.mo) this.updateMorsel(dt);
    // the fades: in on the corridor ceiling, out at the end
    if (this.phase === 'black' || this.phase === 'out') this.fadeK = Math.min(1, this.fadeK + dt * (this.phase === 'out' ? 0.5 : 1.2));
    else this.fadeK = Math.max(0, this.fadeK - dt * 0.45);
    Renderer.post.fade = Game.fadeIn = Math.max(Game.fadeIn, this.fadeK);
    Renderer.post.hurt = Math.max(Renderer.post.hurt || 0, 0.3);
    // Harlan's navy-and-dark-red tape grade while he has you
    if (this.phase === 'stretcher' || this.phase === 'room') Renderer.post.navyWant = 1;
    // you are on the gurney: your body waits where you will wake
    const w = CHECKPOINT_POSES[0]; V3.set(Player.body.pos, w.pos[0], 0, w.pos[2]); V3.set(Player.body.vel, 0, 0, 0);
    // the pounding on the far side of the link door, fading as you go
    if (this.pound > 0) {
      const p0 = this.pound; this.pound -= dt;
      if (Math.floor(p0 / 0.62) !== Math.floor(this.pound / 0.62)) sfx('metalHit', V3.set(this.tmp, 23.2, 1.2, -244.6), { vol: clamp(this.pound / 9, 0.15, 1) });
    }
    // the tray, swept off its stand across the room into a screen
    if (this.tray >= 0) {
      const t0 = this.tray; this.tray += dt;
      const C = this.doctor();
      if (t0 === 0) { sfx('crateScrape', V3.set(this.tmp, 22.2, 1.3, -227.4)); if (C) { C.eyes = 1; sfx('surgeonOptic', V3.set(this.tmp, C.pos[0], 2.2, C.pos[2])); } }
      if (t0 < 0.45 && this.tray >= 0.45) {
        const e = this.killSet(), T = COLLAPSE.tray;
        V3.set(this.tmp, e ? e.x : T[0], e ? e.y : T[1], e ? e.z : T[2]);
        sfx('glassShatter', this.tmp); sfx('shock', this.tmp); sfx('staticBurst', this.tmp); Particles.burst(this.tmp, 24, 'spark'); Particles.burst(this.tmp, 16, 'debris');
        Player.addTrauma(0.3);
      }
      if (this.tray > 1.6) { this.tray = -1; if (C) C.eyes = 0; }
    }
  },
  // after it: Mr. Morsel shut out behind the link door until you have the fuse out of the vault (then he breaks
  // it open) or you reach the corridor some other way (he is waiting there). Past the Ward - a later level from
  // the level select, a checkpoint - he is simply with you.
  afterwards() {
    if (this.joined || !Game.isGameplay() || typeof Cast === 'undefined' || !Cast.plush) return;
    if (Game.stage > 0) { this.joinMorsel('quiet'); return; }
    if (Streaming.current !== 0 || Ward.holding()) return;
    if (!this.shut) {
      // (back into the Ward from a checkpoint, no scene: things stand as they would after it)
      this.shut = true;
      if (Ward.flags.fuse) { this.joinMorsel('quiet'); return; }
      this.parkMorsel();
      const d = Level.doorById('WL'); if (d) { Doors.setOpen('WL', false, true); d.open = d.target = 0; d.locked = true; }
    }
    const b = Player.body.pos;
    if (Ward.flags.fuse && !Dialogue.current && !Dialogue.queue.length) { this.breakDoor(); this.joinMorsel('door'); }
    else if (b[2] < -244.6 && b[2] > -249.2 && b[0] > 14.5 && b[0] < 34.2) this.joinMorsel('hall');
  },
  // the link door, forced: a last bang and it grinds open (and stays open)
  breakDoor() {
    const d = Level.doorById('WL'); if (!d) return;
    d.locked = false; Doors.setOpen('WL', true);
    V3.set(this.tmp, 23.2, 1.2, -244.35);
    sfx('metalHit', this.tmp); sfx('doorStart', this.tmp); Particles.burst(this.tmp, 10, 'debris');
  },
  // Mr. Morsel running after the gurney, then beating on the shut door
  updateMorsel(dt) {
    const P = Cast.plush, M = this.mo, R = COLLAPSE.morselRun;
    if (M.seg < R.length - 1) {
      const a = R[M.seg], b = R[M.seg + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      M.s += dt * (this.g && this.g.boost ? 3.4 : 2.6);
      if (M.s >= L) { M.s -= L; M.seg++; }
      const A = R[Math.min(M.seg, R.length - 2)], B = R[Math.min(M.seg + 1, R.length - 1)], LL = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, k = M.seg >= R.length - 1 ? 1 : Math.min(1, M.s / LL);
      V3.set(P.pos, A[0] + (B[0] - A[0]) * k, 0, A[1] + (B[1] - A[1]) * k);
      P.yaw = Math.atan2(-(B[0] - A[0]), -(B[1] - A[1])); P.walk = 1;
    } else {
      // at the door: fists on the steel
      P.yaw = Math.PI; P.walk = 0; M.beat += dt; P.wave = 0.6 + 0.4 * Math.abs(Math.sin(M.beat * 5));
      if (this.phase === 'room') this.parkMorsel();
    }
    P.sector = 0;
  },

  // the gurney: along the path, waiting at the gates for Harlan to finish, fast through the door
  updateGurney(dt) {
    const G = this.g, P = COLLAPSE.path;
    if (!G) return;
    if (this.phase === 'stretcher' && !G.parked) {
      const gate = G.seg === 0 ? 'corner' : G.seg === 1 ? 'door' : G.seg >= 3 ? 'park' : null;
      const a = P[G.seg], bb = P[G.seg + 1], len = Math.hypot(bb[0] - a[0], bb[1] - a[1]);
      const left = len - G.s, waiting = gate && !this.open[gate];
      const want = G.boost ? 1.8 : waiting ? Math.min(0.7, Math.max(0, left - 0.4) * 0.9) : 0.8;
      G.v = damp(G.v, want, G.boost ? 2.5 : 1.6, dt);
      G.s += G.v * dt;
      if (G.s >= len) {
        if (G.seg + 1 >= P.length - 1) { G.s = len; G.parked = true; G.v = 0; }
        else { G.s -= len; G.seg++; }
      }
      const A = P[G.seg], B = P[G.seg + 1], L = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1;
      const k = Math.min(1, G.s / L);
      V3.set(G.pos, A[0] + (B[0] - A[0]) * k, 0, A[1] + (B[1] - A[1]) * k);
      // the heading turns smoothly round the corners
      const dx = (B[0] - A[0]) / L, dz = (B[1] - A[1]) / L;
      G.dir[0] = damp(G.dir[0], dx, 5, dt); G.dir[2] = damp(G.dir[2], dz, 5, dt); V3.normalize(G.dir, G.dir);
      // through the link door at a run: it slams shut behind the Doctor, in Mr. Morsel's face
      if (G.boost && G.seg >= 2 && G.pos[2] > COLLAPSE.doorZ && !G.slammed) {
        G.slammed = true; G.boost = 0; G.back = 0;
        const d = Level.doorById('WL'); if (d) { Doors.setOpen('WL', false, true); d.locked = true; }
        for (const [k2, dl] of [[0, 0], [1, 0.3], [2, 0.6]]) setTimeout(() => { if (this.phase === 'stretcher') { sfx('piston', V3.set(this.tmp3, 23.2, 1.5, -244.35)); sfx('doorSlam', this.tmp3); Cine.shake = Math.max(Cine.shake, 0.35 + k2 * 0.15); } }, dl * 1000);
        this.pound = 9;
      }
      // the wheels squeak
      if (G.v > 0.2 && Math.sin(Game.time * 9) > 0.995) sfx('creak', G.pos, { vol: 0.3 });
    }
    if (G.lean > 0) G.lean = Math.min(1, G.lean + dt * 0.5);
    // the camera: your head on the pillow end, looking up and back at him; back down the corridor at Mr.
    // Morsel while he runs after you; at the screen the tray goes into; at his face coming down over you
    const d = G.dir, head = V3.set(this.tmp, G.pos[0] - d[0] * 0.72, 1.06 + Math.sin(Game.time * 7.3) * 0.006 * Math.min(1, G.v), G.pos[2] - d[2] * 0.72);
    // straining up against the straps and round to the left to see back past him (eased in and out)
    G.peek = damp(G.peek || 0, G.back > 0 && this.mo ? 1 : 0, 3, dt);
    head[0] += d[2] * 0.26 * G.peek; head[1] += 0.13 * G.peek; head[2] -= d[0] * 0.26 * G.peek;
    const C = this.doctor();
    let face = null;
    if (C) { face = Models.surgeonAt(C, SURGEON_FACE.eyes[0], this.tmp3); }
    const e = this.deadSet, T = COLLAPSE.tray;
    if (this.tray >= 0 && this.tray < 1.2) V3.set(this.tmp2, e ? e.x : T[0], e ? e.y : T[1], e ? e.z : T[2]);
    else if (G.back > 0 && this.mo) V3.set(this.tmp2, head[0] - d[0] * 8 + d[2] * 1.6, 0.75, head[2] - d[2] * 8 - d[0] * 1.6);
    // his face, held a little above the middle of the view so his shoulders and arm come into it too
    else if (face) V3.set(this.tmp2, face[0], face[1] - (this.phase === 'room' ? 0.22 : 0.1), face[2]);
    else V3.set(this.tmp2, head[0] - d[0] * 1.5, 2.2, head[2] - d[2] * 1.5);
    if (!G.look) G.look = V3.copy(V3.create(), this.tmp2);
    const k = Math.min(1, dt * (this.tray >= 0 && this.tray < 0.5 ? 8 : 3));
    for (let i = 0; i < 3; i++) G.look[i] += (this.tmp2[i] - G.look[i]) * k;
    Cine.cut(head, G.look);
  },
  // the Doctor: pushing (behind your head), then standing over you, then bending down to your face
  puppetDoctor(C, dt) {
    const G = this.g;
    if (!G) return;
    C.sector = 0; C.twitch = Math.max(0, (C.twitch || 0) - dt); C.breath = Math.max(0, (C.breath || 0) - dt * 0.55);
    C.sndT = (C.sndT || 0) - dt;
    if (C.sndT <= 0) { C.sndT = 2.5 + gameRng() * 2.5; C.breath = 1; sfx('surgeonWheeze', V3.set(this.tmp3, C.pos[0], 2.1, C.pos[2])); }
    let face;
    if (this.phase === 'stretcher') {
      // off the gurney's corner (to its right), one long arm on the bar: so that from the pillow you can see past
      // him, back down the corridor
      G.side = damp(G.side || 0.45, G.back > 0 ? 0.78 : 0.45, 2, dt);
      V3.set(C.pos, G.pos[0] - G.dir[0] * 1.5 - G.dir[2] * G.side, 0, G.pos[2] - G.dir[2] * 1.5 + G.dir[0] * G.side);
      face = Math.atan2(-G.dir[0], -G.dir[2]);
      C.speed = G.v; C.lunge = 0.3;
    } else {
      const R = COLLAPSE.doctor, dx = R[0] - C.pos[0], dz = R[1] - C.pos[2], dd = Math.hypot(dx, dz);
      if (dd > 0.03) { const st = Math.min(dd, dt * 0.9); C.pos[0] += dx / dd * st; C.pos[2] += dz / dd * st; C.speed = 0.9; } else C.speed = 0;
      // toward you (lying east of him); round to the screens as he sweeps the tray at them; bending over you
      face = this.tray >= 0 && this.tray < 1.2 ? Math.atan2(-(COLLAPSE.tray[0] - C.pos[0]), -(COLLAPSE.tray[2] - C.pos[2])) : -Math.PI / 2;
      C.lunge = this.tray >= 0 && this.tray < 0.6 ? 0.9 : 0.25 + G.lean * 0.5;
    }
    C.yaw += wrapAngle(face - C.yaw) * Math.min(1, dt * 5);
    const dph = dt * C.speed * 2.4 * (Math.sin(C.ph) > 0 ? 1.3 : 0.72);
    C.ph = (C.ph || 0) + dph;
    if (Math.sin(C.ph) * Math.sin(C.ph - dph) < 0) sfx('surgeonStep', C.pos);
    C.head = damp(C.head || 0, 0, 3, dt);
  },

  // ---------------------------------------------------------------- drawing
  submit(vis) {
    if (!vis[0]) return;
    const R = RenderQueue, G = this.g;
    // the gurney (and the tray he sweeps off its stand)
    if (G && (this.phase === 'stretcher' || this.phase === 'room' || this.phase === 'out')) {
      const yaw = Math.atan2(G.dir[0], G.dir[2]), c = G.pos;
      R.trs('box', MAT.steel, c[0], 0.78, c[2], yaw, 0, 0, 0.68, 0.05, 1.95, true);
      const mt = R.trs('box', MAT.clothCream, c[0], 0.86, c[2], yaw, 0, 0, 0.62, 0.1, 1.86, false); if (mt) { mt.tint[0] = 0.8; mt.tint[1] = 0.78; mt.tint[2] = 0.72; }
      const rx = Math.cos(yaw), rz = -Math.sin(yaw), fx = Math.sin(yaw), fz = Math.cos(yaw);
      for (const sd of [-1, 1]) R.trs('box', MAT.steel, c[0] + rx * sd * 0.36, 1.0, c[2] + rz * sd * 0.36, yaw, 0, 0, 0.03, 0.03, 1.5, false);
      for (const a of [-0.85, 0.85]) for (const sd of [-1, 1]) {
        const x = c[0] + fx * a + rx * sd * 0.28, z = c[2] + fz * a + rz * sd * 0.28;
        R.trs('box', MAT.steel, x, 0.42, z, yaw, 0, 0, 0.035, 0.72, 0.035, false);
        R.trs('sphereLow', MAT.rubber, x, 0.07, z, 0, 0, 0, 0.07, 0.07, 0.07, false);
      }
      // the push bar at the head end, and the leather straps across you
      R.trs('box', MAT.steel, c[0] - fx * 1.02, 1.02, c[2] - fz * 1.02, yaw, 0, 0, 0.66, 0.03, 0.03, false);
      for (const a of [-0.35, 0.2, 0.7]) { const st = R.trs('box', MAT.rubber, c[0] + fx * a, 0.93, c[2] + fz * a, yaw, 0, 0, 0.66, 0.025, 0.07, false); if (st) { st.tint[0] = 0.32; st.tint[1] = 0.22; st.tint[2] = 0.15; } }
      // the instrument stand beside the head end, its tray until he sweeps it off
      if (this.phase !== 'stretcher') {
        const sx = 21.9, sz = -226.3;
        R.trs('cylLow', MAT.steel, sx, 0.5, sz, 0, 0, 0, 0.02, 1.0, 0.02, false);
        if (this.tray < 0 && !this.deadSet) R.trs('box', MAT.steel, sx, 1.02, sz, 0.3, 0, 0, 0.46, 0.025, 0.32, true);
      }
    }
    if (this.tray >= 0 && this.tray < 0.45) {
      const k = this.tray / 0.45, e = this.deadSet, T = COLLAPSE.tray, x0 = 21.9, y0 = 1.02, z0 = -226.3;
      const tx = e ? e.x : T[0], ty = e ? e.y : T[1], tz = e ? e.z : T[2];
      R.trs('box', MAT.steel, x0 + (tx - x0) * k, y0 + (ty - y0) * k + Math.sin(k * Math.PI) * 0.6, z0 + (tz - z0) * k, k * 9, k * 3, 0, 0.46, 0.025, 0.32, true);
    }
  }
};
