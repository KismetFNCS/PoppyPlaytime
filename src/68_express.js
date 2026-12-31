// =====================================================================================
// THE SUNNYSIDE EXPRESS: the ride (Escape, 67_escape.js, builds the station and the tunnel and holds the train's
// place; this drives it, draws it, and runs the chase).
//   wind the key (6 turns) -> 0 out of the station, calm -> 1 the chase: cut the three drums loose onto him, duck
//   -> 2 he is aboard: Lovey and Hugsley have his arms, pull the coupling pin -> 3 the wagon goes with him
//   -> 4 no brakes -> 5 the wall of the Core.
// The wagons are toys grown up: red engine, yellow, mint and blue wagons, sun-faced wheels, bunting on hoops; all
// of it faded, chipped and thirty years unwashed.
// =====================================================================================
const EXP = { turns: 6, top: 14, fast: 23, hitGap: 6.9, pulls: 7, pinTime: 13 };

const Express = {
  p: V3.create(), q: V3.create(), u: V3.create(), beams: [], fire: null, click: 0,

  // ---------------------------------------------------------------- getting on, and the key
  use(press) {
    const E = Escape, b = Player.body.pos, X0 = ESC.track - ESC.wide / 2, on = b[0] > X0 && b[1] > -0.4;
    if (E.st === 6 && !E.ride) {
      if (on && !E.board) { E.board = 1; this.boardFriends(); }
      if (on && b[2] > E.endZ() - 0.9) {
        const n = Math.round(E.key * EXP.turns); let s = ''; for (let i = 0; i < EXP.turns; i++) s += i < n ? '\u25a0 ' : '\u25a1 ';
        E.prompt = '[E] WIND THE KEY   ' + s;
        if (press && !(this.turnT > 0)) {
          this.turnT = 0.34; E.key = Math.min(1, (n + 1) / EXP.turns); sfx('gearRatchet', this.keyAt(this.p)); sfx('servoWhine', this.p);
          if (n + 1 === 3) { sfx('bells', V3.set(this.p, 4, 2, -369)); Dialogue.say('MARIGOLD', '(whispering) Bells. Rich, that\'s bells. Faster!', DLG_FORCE); }
          if (n + 1 >= EXP.turns) this.depart();
        }
      }
      return;
    }
    const D = E.ride; if (!D || E.st !== 7) return;
    const w0 = E.wagZ(0);
    if (D.ph === 1 && b[2] < w0 + 1.9 && D.hits < 3) {
      const close = D.gap < EXP.hitGap && D.mode !== 'fall';
      E.prompt = close ? '[E] CUT THE DRUM LOOSE!' : 'WAIT UNTIL HE IS CLOSE . . .';
      if (press && close) this.cutDrum();
    } else if (D.ph === 2 && !D.hold && b[2] < E.wagZ(1) - 0.9) {
      let s = ''; for (let i = 0; i < EXP.pulls; i++) s += i < D.pull ? '\u25a0 ' : '\u25a1 ';
      E.prompt = '[E] PULL THE COUPLING PIN   ' + s;
      if (press) { D.pull++; sfx(D.pull % 2 ? 'metalHit' : 'creak', V3.set(this.p, ESC.track, 0.1, E.wagZ(1) - 2.8)); Player.addTrauma(0.12); if (D.pull >= EXP.pulls) this.uncouple(); }
    } else if (D.ph === 4 && !D.brake && b[2] > E.endZ() - 0.9) {
      E.prompt = '[E] PULL THE BRAKE';
      if (press) { D.brake = 1; D.t = 0; sfx('lever', V3.set(this.p, ESC.track - 0.7, 1.2, E.endZ() + 1.3)); sfx('snap', this.p); sfx('clamp', this.p); Dialogue.say('MARIGOLD', '...That was the brake, Rich. You\'re holding the brake.', DLG_FORCE); }
    }
  },
  keyAt(o) { return V3.set(o, ESC.track, 1.35, Escape.endZ() + 1.42); },
  boardFriends() {
    const E = Escape, z = E.T;
    // (still out on the grass: through the shutter first)
    const out = f => f.x < 10 ? [[8.6, -369.4], [11.4, -369.4]] : [];
    E.go(E.hugP, out(E.hugP).concat([[12.6, z], [14.4, z], [14.02, z - 1.5]]), 2.6); E.go(E.lovP, out(E.lovP).concat([[12.4, z + 0.4], [14.6, z + 0.1], [15.5, z - 0.7]]), 2.5);
    Dialogue.say('MARIGOLD', 'It\'s clockwork. All of it. There\'s a key in the back of the engine, as big as you are. Wind it!', DLG_FORCE);
  },
  // the last turn: the whistle, and the platform begins to slide
  depart() {
    const E = Escape;
    E.st = 7; E.t = 0; E.ride = { ph: 0, t: 0, cut: 0, gap: 30, mode: 'far', mt: 0, hits: 0, pull: 0, hold: false, sway: 0, scroll: 0, swing: 0, beamT: 5, sayI: 0 };
    E.drums.forEach(d => { d.on = true; d.fly = 0; });
    sfx('trainHorn', V3.set(this.p, ESC.track, 2, E.endZ() + 4)); sfx('pipWhir', this.p); sfx('cableBell', this.p);
    E.door.target = 0; UI.setObjective('');
    // (anybody still on the platform steps aboard)
    for (const [f, x, dz] of [[E.hugP, 14.02, -1.5], [E.lovP, 15.5, -0.7]]) { f.path = null; if (f.x < ESC.track - ESC.wide / 2) { f.x = x; f.z = E.T + dz; } f.ax = x; f.az = dz; }
    Dialogue.say('MARIGOLD', 'It\'s going! Hold on to something!', DLG_FORCE);
    E.place();
  },

  // ---------------------------------------------------------------- update
  update(dt) {
    if (this.afterCrash(dt)) return;
    const E = Escape, D = E.ride;
    this.turnT = Math.max(0, (this.turnT || 0) - dt); if (this.turnT > 0) E.keyA += dt * 4.6;
    if (!D) { if (E.board) for (const f of [E.hugP, E.lovP]) if (!f.path) f.face = null; return; }
    D.t += dt; const t = D.t;
    // the speed, and how far that takes it: out of the station for real, then the tunnel comes past
    const want = D.ph === 0 ? 2 + Math.min(12, E.t * 1.5) : D.ph >= 4 ? EXP.fast : EXP.top;
    E.speed = damp(E.speed, want, D.ph >= 4 ? 0.35 : 0.8, dt); const dz = E.speed * dt, b = Player.body.pos;
    const real = Math.min(dz, Math.max(0, ESC.t1 - E.T)); E.T += real; D.scroll += dz - real; E.keyA -= dt * E.speed * 0.25;
    if (real > 0) { b[2] += real; for (const f of [E.hugP, E.lovP]) f.z += real; }
    // nobody falls off: you stay on the boards
    const X0 = ESC.track - ESC.wide / 2 + 0.36, X1 = ESC.track + ESC.wide / 2 - 0.36;
    b[0] = clamp(b[0], X0, X1); if (b[1] < 0.02) { b[1] = 0.02; Player.body.vel[1] = Math.max(0, Player.body.vel[1]); }
    b[2] = clamp(b[2], (D.cut > 0 ? E.wagZ(1) : E.wagZ(0)) - ESC.len / 2 + 0.35, E.endZ() + 1.05);
    E.place();
    // the joints in the rail, the sway
    this.click += dz; if (this.click > 5.7) { this.click -= 5.7; sfx('clamp', V3.set(this.p, b[0], -1, b[2] + 1), 0.25); sfx('thump', this.p, 0.2); }
    D.sway = Math.sin(E.t * 2.1) * 0.012 + Math.sin(E.t * 5.3) * 0.005; if (!Cine.holding()) Player.roll += (D.sway * Math.min(1, E.speed / 10) - Player.roll) * Math.min(1, dt * 6);
    if (E.speed > 12 && gameRng() < dt * 1.5) Player.addTrauma(0.05);
    this.friends(dt, D); this.lampsBy(D);
    this['ph' + D.ph](dt, D, t);
    this.beamsBy(dt, D);
    if (this.fire) { this.fire.t += dt; if (this.fire.t > 2.4) this.fire = null; }
  },
  next(ph) { const D = Escape.ride; D.ph = ph; D.t = 0; D.mt = 0; },
  // your own eyes, held by the scene
  pov(x, y, z, look, k) {
    V3.set(Cine.eye, x, y, z); V3.copy(Cine.focus, look); Cine.S = null; Cine.moveDur = 0; Cine.track = null; Cine.on = true; Cine.w = 1; Cine.wTarget = 1;
    const [yw, p] = Cine.aim(Cine.eye, look); Cine.yaw += wrapAngle(yw - Cine.yaw) * k; Cine.pitch += (p - Cine.pitch) * k; Cine.roll = Escape.ride ? Escape.ride.sway : 0;
  },
  friends(dt, D) {
    const E = Escape, H = E.hugP, V = E.lovP;
    for (const f of [H, V]) { if (f.path || f.mv) continue; if (f.ax !== undefined && D.ph !== 2 && D.ph !== 3) { f.x = f.ax; f.z = E.T + f.az; } f.face = D.ph >= 1 && D.ph < 4 ? [ESC.track, E.T - 30] : [ESC.track, E.T + 30]; }
    // they duck for the beams
    let low = 0; for (const m of this.beams) if (Math.abs(m.z - E.T) < 7) low = 1;
    for (const f of [H, V]) if (D.ph === 1 || D.ph === 4) f.lean = damp(f.lean || 0, low ? 1.05 : 0, 7, dt);
  },
  // the lamps along the wall: five lights ride with the ribs that carry them. Once he is behind you they go out as
  // they reach him
  lampAt(k) { const D = Escape.ride, sc = D ? D.scroll : 0, per = 12, z0 = ESC.tunnel[2] + 4, o = sc % per; return z0 + k * per + (per - o) % per; },
  lampsBy(D) {
    const E = Escape, dead = D.ph >= 1 && D.ph <= 2 ? E.wagZ(0) - 5.5 : -1e9; let i = 0;
    for (let k = 0; k < 7 && i < E.lamps.length; k++) { const z = this.lampAt(k); if (Math.abs(z - E.T) > 27) continue; const l = E.lamps[i++]; l.pos[2] = z; l.base = z < dead ? 0 : 1.5; }
    for (; i < E.lamps.length; i++) E.lamps[i].base = 0;
  },
  beamsBy(dt, D) {
    const E = Escape, b = Player.body.pos;
    if (D.ph === 1 || D.ph === 4 && !D.brake) {
      D.beamT -= dt;
      if (D.beamT <= 0) { D.beamT = 8 + gameRng() * 3; this.beams.push({ z: E.T + 34, hit: false }); sfx('klaxon', V3.set(this.p, ESC.track, 2, b[2] + 6)); if (!Dialogue.busy()) Dialogue.say('MARIGOLD', ['Low beam! Duck!', 'Down! Get down!', 'Head! Mind your head!'][(D.sayI++) % 3], DLG_FORCE); GrabPack.showHint('LOW BEAM - CROUCH'); }
    }
    for (const m of this.beams) {
      const was = m.z; m.z -= E.speed * dt;
      if (!m.hit && was >= b[2] - 0.2 && m.z <= b[2] + 0.2) { m.hit = true; if (Player.crouch < 0.5) { Player.hurt(34, 'BEAM'); Player.addTrauma(0.7); sfx('metalHit', b); } else sfx('pipWhir', b, 0.5); }
    }
    this.beams = this.beams.filter(m => m.z > ESC.tunnel[2]);
  },

  // ---------------------------------------------------------------- 0: out of the station
  ph0(dt, D, t) {
    const at = s => t - dt < s && t >= s;
    if (at(3.2)) Dialogue.say('MARIGOLD', 'They used to sing. The whole way up, every one of them, and Mr. Morsel would pretend he hated it.');
    if (at(9.0)) Dialogue.say('MARIGOLD', 'Oliver always had the last seat. He liked to look out of the back and watch the lamps go away.');
    if (t > 15.5 && !Dialogue.busy()) {
      this.next(1); this.dark = 0; D.gap = 26; D.mode = 'far'; D.mt = 0;
      Dialogue.say('MARIGOLD', '...Rich. The lamps. Look behind us. The lamps are going out.', DLG_FORCE); sfx('power', V3.set(this.p, ESC.track, 2, Escape.T - 24));
    }
  },
  // his place: gap metres behind the last wagon, on the bed, running
  runner(dt, D, sp) {
    const E = Escape, M = Monster, z = E.wagZ(0) - ESC.len / 2 - D.gap - 1.1;
    if (!M.active) { Cages.puppet(ESC.track, z, Math.PI); M.tuck = 0.72; M.groundAt = () => ESC.bed; M.pos[1] = ESC.bed; M.snapLegs(); }
    M.pos[0] = ESC.track + Math.sin(E.t * 1.9) * 0.22; M.pos[1] = ESC.bed; M.pos[2] = z; M.yaw = Math.PI + Math.sin(E.t * 2.6) * 0.06; M.speed = 7; M.vel[0] = 0; M.vel[2] = 7;
    // (the tunnel is too low for him: he runs folded over, his long neck stretched out ahead at the height of the wagon)
    M.sizeTo = 1.45; if (D.mode === 'fall') M.bow(-0.1, 1.5, dt, 5); else M.bow(-0.5, 1.05, dt, 5);
    // the ground runs back under him
    for (const l of M.legs) { l.foot[2] -= sp * dt; l.from[2] -= sp * dt; if (l.foot[2] < z - 3.4) { M.footHome(l, l.foot); l.stepping = false; l.t = 1; } }
    M.lookAt = V3.copy(this.look || (this.look = V3.create()), Player.cam.eye);
  },
  // ---------------------------------------------------------------- 1: the chase
  ph1(dt, D, t) {
    const E = Escape, M = Monster, at = s => t - dt < s && t >= s, b = Player.body.pos;
    if (at(2.2)) sfx('bells', V3.set(this.p, ESC.track, 1, E.T - 24));
    if (at(3.4)) { Dialogue.say('SPOOLWRIGHT', '(far down the tunnel, in unison) Is that the last train? Wait for me. Wait for me!', DLG_FORCE); UI.setObjective('HE IS BEHIND YOU. Get to the LAST WAGON. When he is close, cut the drums loose onto him.'); }
    if (at(8.5)) Dialogue.say('MARIGOLD', 'The drums, on the back wagon! Let him get close, and cut one loose!', DLG_FORCE);
    D.mt += dt; const m = D.mt;
    if (D.mode === 'far') { D.gap = damp(D.gap, 11.5, t < 6 ? 0.55 : 1.6, dt); if (t > 7 && m > 3.6) { D.mode = 'charge'; D.mt = 0; sfx('protoWindUp', M.pos); } }
    else if (D.mode === 'charge') { D.gap = damp(D.gap, 2.6, 1.0, dt); if (m > 3.8) { D.mode = 'swing'; D.mt = 0; D.swung = false; sfx('protoWindUp', M.pos); if (!Dialogue.busy()) Dialogue.say('MARIGOLD', 'His arm! Get down!', DLG_FORCE); GrabPack.showHint('HIS CLAW - CROUCH'); } }
    else if (D.mode === 'swing') {
      D.gap = damp(D.gap, 1.9, 2, dt); D.swing = clamp((m - 0.95) / 0.28, 0, 1);
      if (!D.swung && m > 1.05) { D.swung = true; sfx('glassScrape', M.pos); if (b[2] < E.wagZ(0) + 1.6 && Player.crouch < 0.5) { Player.hurt(45, 'EPXIRTYPE'); Player.addTrauma(0.9); sfx('stab', b); } }
      if (m > 2.1) { D.mode = 'far'; D.mt = 1.2; D.swing = 0; }
    } else if (D.mode === 'fall') {
      D.gap = damp(D.gap, 17, 1.6, dt); D.swing = 0;
      if (m > 2.6) { if (D.hits >= 3) { this.aboard(); return; } D.mode = 'far'; D.mt = 0; }
    }
    if (t > 1.6) this.runner(dt, D, E.speed);
    // his arms: reaching out ahead of him as he runs; the claw back, then across the wagon at head height
    if (M.active) {
      const s = Math.sin(E.t * 9), c = M.cine = M.cine || {}, sw = D.mode === 'swing', wind = sw ? smoothstep(0, 0.8, m) : 0, y = 2.65;
      const x = sw ? (1.7 * wind + 0.8 * (1 - wind)) * (1 - D.swing) - 1.6 * D.swing : 0.85, z = sw ? -1.4 - 2.4 * D.swing * (1 - Math.abs(D.swing - 0.5)) - 0.9 * wind : -1.3 + s * 0.35;
      c.r = [x, sw ? y + 0.5 * wind * (1 - D.swing) : 1.7, z, x - (sw ? 0.6 : 0), sw ? y - 0.2 : 1.35, z - 0.5, sw ? 0.15 : 0]; c.l = [-0.85, 1.65, -1.3 - s * 0.35, -0.85, 1.3, -1.9 - s * 0.35, 0.3];
      // (the swing crosses the wagon at the same height and as far in, however big he is)
      if (sw) for (const i of [0, 3]) {
        const cy = Math.cos(M.yaw), sy = Math.sin(M.yaw), w = V3.set(this.p, M.pos[0] + c.r[i] * cy + c.r[i + 2] * sy, M.pos[1] + c.r[i + 1], M.pos[2] - c.r[i] * sy + c.r[i + 2] * cy), o = Cages.local(this.q || (this.q = V3.create()), w);
        c.r[i] = o[0]; c.r[i + 1] = o[1]; c.r[i + 2] = o[2];
      }
      if (D.mode === 'fall') { M.lookRoll = damp(M.lookRoll || 0, Math.sin(m * 17) * 0.9, 9, dt); }
      if (gameRng() < dt * 9) { this.p[0] = M.pos[0]; this.p[1] = ESC.bed + 0.1; this.p[2] = M.pos[2]; Particles.burst(this.p, 3, 'spark'); }
      Lights.pulse(V3.set(this.p, ESC.track, 1.6, M.pos[2] + 2.2), 1.0, 0.2, 0.1, 6, 1.1, 0.1, 0);
    }
    this.drumsBy(dt, D);
  },
  cutDrum() {
    const E = Escape, D = E.ride, d = E.drums.find(q => q.on); if (!d) return;
    d.on = false; d.fly = 0.001; d.z = E.wagZ(0) - 1.95; d.y = 0.42; D.pend = d;
    sfx('snap', V3.set(this.p, ESC.track, 0.6, d.z)); sfx('gearRatchet', this.p); Player.addTrauma(0.15);
  },
  drumsBy(dt, D) {
    const E = Escape, M = Monster;
    for (const d of E.drums) if (d.fly) {
      d.fly += dt; d.z -= dt * (4 + d.fly * 14); d.y = Math.max(ESC.bed + 0.36, 0.42 - Math.max(0, d.fly - 0.12) * 4.2); d.r += dt * 14;
      if (D.pend === d && M.active && d.z < M.pos[2] + 0.9) {
        D.pend = null; d.fly = 0; D.hits++; D.mode = 'fall'; D.mt = 0;
        const p = V3.set(this.p, ESC.track, 0.4, M.pos[2] + 0.8); Particles.burst(p, 40, 'spark'); Particles.burst(p, 20, 'debris'); Particles.burst(p, 16, 'ember'); Lights.pulse(p, 1.0, 0.6, 0.25, 9, 7, 0.4, 0);
        sfx('metalCrush', p); sfx('crash', p); sfx('monsterHurt', p); Player.addTrauma(0.45);
        if (D.hits < 3) Dialogue.say('MARIGOLD', ['That hurt him! He\'s falling back. There are two more!', 'Again! One left. Make it count!'][D.hits - 1], DLG_FORCE);
        else Dialogue.say('MARIGOLD', '...Is he down? I can\'t see him. I can\'t see his eye.', DLG_FORCE);
      } else if (d.fly > 3) d.fly = 0;
    }
  },

  // ---------------------------------------------------------------- 2: he is aboard
  aboard() {
    const E = Escape, D = E.ride, M = Monster, b = Player.body.pos;
    this.next(2); D.hold = true; D.pull = 0; D.left = EXP.pinTime; D.swing = 0; this.beams.length = 0; UI.setObjective('');
    M.cine = null; M.lookRoll = 0;
    V3.set(b, ESC.track, 0.02, E.wagZ(1) - 1.0); Player.yaw = 0; Player.pitch = 0;
    V3.set(Cine.eye, ESC.track, 1.62, b[2]); Cine.yaw = 0; Cine.pitch = 0; Cine.fov = 0;
    for (const f of [E.hugP, E.lovP]) { f.mv = true; f.lean = 0; }
  },
  ph2(dt, D, t) {
    const E = Escape, M = Monster, at = s => t - dt < s && t >= s, W0 = E.wagZ(0), H = E.hugP, V = E.lovP, b = Player.body.pos;
    const sit = W0 - 1.15, land = 1.75;
    // the leap: out of the dark, off the wall, onto the boards
    if (t < land) {
      const k = clamp((t - 0.85) / 0.9, 0, 1); D.gap = damp(D.gap, 5.5, 3, dt); this.runner(dt, D, E.speed);
      if (k > 0) { M.pos[2] += (sit - M.pos[2]) * k; M.pos[1] = ESC.bed * (1 - k) + Math.sin(k * Math.PI) * 0.9; M.groundAt = () => M.pos[1] * 0.9; for (const l of M.legs) { M.footHome(l, l.foot); } }
      const s = k; M.cine = { r: [1.0, 2.6 + s * 0.3, -1.3, 1.0, 2.2, -2.2, 0], l: [-1.0, 2.6 + s * 0.3, -1.3, -1.0, 2.2, -2.2, 0.2] };
    } else { M.pos[0] = ESC.track; M.pos[1] = 0; M.pos[2] = sit; M.yaw = Math.PI; M.speed = 0; M.vel[2] = 0; M.groundAt = null; M.tuck = 0.5; M.sizeTo = 1.3; M.bow(-0.42, 0.95, dt, 4); }
    if (at(0.85)) { sfx('screech', M.pos); }
    if (at(land)) { M.snapLegs(); sfx('crash', M.pos); sfx('metalCrush', M.pos); Player.addTrauma(1); Cine.shake = 1.2; Particles.burst(M.pos, 30, 'debris'); Particles.burst(M.pos, 24, 'spark'); }
    M.lookAt = V3.copy(this.look || (this.look = V3.create()), Player.cam.eye);
    if (at(2.4)) Dialogue.say('SPOOLWRIGHT', '(every voice, delighted) Last seat. My seat.', DLG_FORCE);
    // Lovey and Hugsley go past you, over the coupling, and take an arm each
    const g = smoothstep(2.6, 3.7, t), hz = W0 + 0.95;
    H.x = 14.02 + 0.0 * g; V.x = 15.5; H.z = (E.T - 1.5) + (hz - (E.T - 1.5)) * g; V.z = (E.T - 0.7) + (hz - (E.T - 0.7)) * g; H.w = V.w = g > 0 && g < 1 ? 1 : 0; if (H.w) { H.ph += dt * 2.4; V.ph += dt * 2.4; }
    H.face = V.face = [ESC.track, M.pos[2]]; H.snarl = V.snarl = g > 0.3; H.look = V.look = M.pos;
    if (at(2.6)) { sfx('loveySnarl', V3.set(this.p, 15, 2.6, E.T)); sfx('loveyGrowl', this.p); }
    if (t > land) {
      const st = Math.sin(t * 11) * 0.12, st2 = Math.cos(t * 9.2) * 0.12, h = g;
      M.cine = { r: [1.15 + st * h, 2.35 + st2, -1.2 - 0.25 * h, 1.0 + st * h, 2.1, -2.0, 0.1], l: [-1.15 + st2 * h, 2.35 + st, -1.2 - 0.25 * h, -1.0, 2.1, -2.0, 0.2] };
      H.grip = V.grip = g > 0.85 ? 3 : null;
      H.hand = M.bodyPoint(H.hand || V3.create(), 1.12 + st * h, 2.2 + st2, -1.05); V.hand = M.bodyPoint(V.hand || V3.create(), -1.12 + st2 * h, 2.2 + st, -1.05);
      H.shake = V.shake = 1; if (at(3.75)) { sfx('grab', M.pos); sfx('protoGrind', M.pos); Player.addTrauma(0.4); }
      if (gameRng() < dt * 7) { M.bodyPoint(this.p, gameRng() - 0.5, 2.3, -0.8); Particles.burst(this.p, 5, 'spark'); }
      Lights.pulse(V3.set(this.p, ESC.track, 2.9, W0 + 0.6), 1.0, 0.55, 0.3, 6, 1.7, 0.1, 0);
    }
    if (D.hold) {
      this.pov(ESC.track + 0.25, 1.62, E.wagZ(1) - 1.0, V3.set(this.p, ESC.track, 1.9, W0 - 1.2), Math.min(1, dt * 8));
      if (at(4.4)) Dialogue.say('MARIGOLD', 'They\'ve got him! They can\'t hold him! The coupling, Rich, between the wagons! Pull the pin!', DLG_FORCE);
      if (t > 5.4) { D.hold = false; D.left = EXP.pinTime; Cine.release(0.4); Player.yaw = 0; Player.pitch = -0.7; UI.setObjective('THE COUPLING PIN. It is on the floor between the wagons. PULL IT before he gets an arm free.'); }
      return;
    }
    // the clock
    D.left -= dt;
    if (D.left < 6 && !D.w1) { D.w1 = true; Dialogue.say('MARIGOLD', 'Hugsley\'s slipping! Pull! PULL!', DLG_FORCE); }
    if (D.left <= 0) { M.cine = null; Player.kill('EPXIRTYPE'); }
  },
  uncouple() {
    const E = Escape, D = E.ride;
    this.next(3); D.hold = true; UI.setObjective(''); E.ride.cut = 0.001; E.place();
    sfx('lever', Player.cam.eye); sfx('metalCrush', Player.cam.eye); sfx('clamp', Player.cam.eye); Player.addTrauma(0.5);
    V3.set(Cine.eye, Player.cam.eye[0], Player.cam.eye[1], Player.cam.eye[2]); Cine.yaw = Player.yaw; Cine.pitch = Player.pitch;
    Dialogue.say('MARIGOLD', 'It\'s out! Lovey! Hugsley! JUMP!', DLG_FORCE);
  },
  // ---------------------------------------------------------------- 3: the wagon goes, and takes him with it
  ph3(dt, D, t) {
    const E = Escape, M = Monster, at = s => t - dt < s && t >= s, H = E.hugP, V = E.lovP, was = D.cut;
    D.cut = Math.max(0.001, t < 0.7 ? t * 0.35 : 0.245 + (t - 0.7) * 1.1 + (t - 0.7) * (t - 0.7) * (t < 3.6 ? 0.85 : 0.85 + (t - 3.6) * 2));
    const d = D.cut - was, W0 = E.wagZ(0), k = clamp((t - 0.35) / 0.75, 0, 1), W1 = E.wagZ(1);
    // the two of them let go and come back across the gap
    for (const [f, x, z1] of [[H, 14.02, W1 - 1.3], [V, 15.5, W1 - 0.9]]) { const z0 = D.z0 === undefined ? f.z : D.z0; f.x = x; f.z = z0 + (z1 - z0) * k; f.hop = Math.sin(k * Math.PI) * 0.75; f.grip = null; f.shake = 0; f.snarl = k < 1; }
    if (D.z0 === undefined) D.z0 = W0 + 0.95;
    if (at(1.1)) { sfx('thump', V3.set(this.p, 14.7, 0, W1)); Player.addTrauma(0.35); }
    if (M.active) {
      M.pos[2] -= d; for (const l of M.legs) { l.foot[2] -= d; l.from[2] -= d; l.to[2] -= d; }
      const r = clamp((t - 0.6) / 0.5, 0, 1) * (1 - clamp((t - 1.7) / 0.5, 0, 1)); M.lookAt = V3.copy(this.look, Player.cam.eye);
      M.cine = { r: [0.55, 2.0 + 0.3 * r, -1.2 - 1.9 * r, 0.3, 1.8, -2.4 - 1.9 * r, 0.3], l: [-0.9, 2.2, -1.2 - 0.6 * r, -0.8, 2.0, -2.2 - 0.6 * r, 0.1] };
      if (at(0.75)) { sfx('screech', M.pos); sfx('glassScrape', Player.cam.eye); Cine.shake = 0.8; }
      if (at(1.9)) Dialogue.say('SPOOLWRIGHT', '(his own voice, small, getting further away) No. No, wait! Don\'t leave me at the back! POSIE!', DLG_FORCE);
    }
    // (then the camera is yours again)
    if (t < 7.6) this.pov(ESC.track + 0.2, 1.55, W1 - 0.9, V3.set(this.p, ESC.track, 1.7 - 0.5 * smoothstep(1.5, 3.6, t), Math.max(W0, W1 - 16)), Math.min(1, dt * 6));
    // the wagon jumps the rails, and thirty-year-old lamp oil goes up
    if (at(3.6)) {
      const p = V3.set(this.p, ESC.track, 0.6, W0 - 0.6); this.fire = { t: 0, z: W0 - 0.6 };
      for (const n of ['spark', 'ember', 'debris']) Particles.burst(p, 60, n); Lights.pulse(p, 1.0, 0.55, 0.2, 40, 16, 1.6, 0);
      sfx('crash', p); sfx('collapse', p); sfx('shatter', p); Player.addTrauma(1); Cine.shake = 1.6; Dialogue.clear(true);
      M.active = false; M.visible = false; M.cine = null; M.tuck = 0; M.groundAt = null; M.hunch = 0; M.lean = 0; M.sizeTo = 0; D.gone0 = true;
    }
    if (at(5.4)) Dialogue.say('MARIGOLD', '(a long breath) ...Is it over?', DLG_FORCE);
    if (at(7.6)) { Cine.release(0.8); D.hold = false; Player.yaw = 0; Player.pitch = 0; }
    if (t > 8.2 && !Dialogue.busy()) {
      this.next(4); D.beamT = 99; H.mv = V.mv = false; H.look = V.look = null; H.az = -1.5; V.az = -0.7;
      Dialogue.say('MARIGOLD', 'Rich? We\'re not slowing down. That wagon was the brake van. Try the lever, in the engine!', DLG_FORCE); UI.setObjective('THE EXPRESS WON\'T STOP. Get to the engine and pull the BRAKE.'); sfx('klaxon', V3.set(this.p, ESC.track, 1.5, E.endZ() + 2));
    }
  },
  // ---------------------------------------------------------------- 4: no brakes; 5: the wall
  ph4(dt, D, t) {
    const E = Escape;
    if (gameRng() < dt * 12) Particles.burst(V3.set(this.p, ESC.track + (gameRng() < 0.5 ? -1 : 1) * 0.8, ESC.bed + 0.15, E.T + gameRng() * 6 - 3), 4, 'spark');
    this.green = clamp((D.brake ? t : 0) / 5, 0, 1);
    if (D.brake) {
      const at = s => t - dt < s && t >= s;
      if (at(2.6)) Dialogue.say('MARIGOLD', 'That\'s the Core. That\'s the green light. Oh no. Everybody down! Hold on to me!', DLG_FORCE);
      if (at(1.2) || at(3.0) || at(4.6)) sfx('trainHorn', V3.set(this.p, ESC.track, 2, E.endZ() + 5));
      if (t > 5.6) this.next(5);
    } else if (t > 26 && !D.w4) { D.w4 = true; Dialogue.say('MARIGOLD', 'The brake, Rich! The lever on the right!', DLG_FORCE); }
  },
  ph5(dt, D, t) {
    const E = Escape, at = s => t - dt < s && t >= s, P = Renderer.post;
    if (at(dt * 0.5) || !D.boom) {
      D.boom = true; D.hold = true; sfx('crash', Player.cam.eye); sfx('collapse', Player.cam.eye); sfx('metalCrush', Player.cam.eye); sfx('glassShatter', Player.cam.eye); Player.addTrauma(1);
      Dialogue.clear(); V3.copy(Cine.eye, Player.cam.eye); Cine.yaw = Player.yaw; Cine.pitch = Player.pitch;
    }
    this.pov(ESC.track + 0.3, 1.5, E.endZ() + 0.6, V3.set(this.p, ESC.track, 1.2, E.endZ() + 20), Math.min(1, dt * 12)); Cine.roll = t * 0.8; Cine.shake = 2;
    P.flash = Math.max(P.flash || 0, Math.min(1, t * 5)); P.flashTint[0] = 0.8; P.flashTint[1] = 1; P.flashTint[2] = 0.9;
    if (t > 0.42) this.arrive();
  },
  // after the crash: dark, a last creak, a heartbeat, and the Core (75_finale.js). True while it runs
  afterCrash(dt) {
    if (!this.over) return false;
    const t0 = this.over, t = (this.over += dt), at = s => t0 < s && t >= s, e = Player.cam.eye;
    Renderer.post.fade = Game.fadeIn = 1; Renderer.post.flash = 0;
    if (at(0.5)) sfx('collapse', e); if (at(1.8)) sfx('pipeGroan', e); if (at(2.6) || at(3.7)) sfx('heartbeat', e);
    if (t > 5) { this.over = 0; Monster.reset(); Ending.begin(); }
    return true;
  },
  arrive() {
    const E = Escape; if (E.ride) E.ride.gone = true;
    for (const l of E.lamps) l.base = 0; this.green = 0;
    // (black, the wreck settling; then the Core)
    this.over = 0.001; Renderer.post.flash = 0; Cine.stop(); Dialogue.clear();
  },

  // ---------------------------------------------------------------- drawing
  box(mat, x0, y0, z0, x1, y1, z1, c) { const it = RenderQueue.trs('box', mat, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, 0, 0, 0, x1 - x0, y1 - y0, z1 - z0); if (it && c) { it.tint[0] = c[0]; it.tint[1] = c[1]; it.tint[2] = c[2]; } return it; },
  draw() {
    const E = Escape, X = ESC.track, hw = ESC.wide / 2, X0 = X - hw, X1 = X + hw, L = ESC.len / 2, B = (m, a, b, c, d, e, f, k) => this.box(m, a, b, c, d, e, f, k), D = E.ride;
    if (D && D.gone) return;
    const old = [0.62, 0.6, 0.56], mats = [MAT.toyBlue, MAT.toyMint, MAT.toyYellow], roll = E.keyA;
    for (let i = 0; i < 3; i++) {
      if (i === 0 && D && D.gone0) continue;
      const z = E.wagZ(i), za = z - L, zb = z + L, m = mats[i], y = D ? Math.sin(E.t * 9 + i) * 0.008 : 0;
      B(MAT.wood, X0, -0.12 + y, za, X1, y, zb, old); B(MAT.steel, X0 + 0.25, -0.42, za + 0.1, X1 - 0.25, -0.12, zb - 0.1, [0.4, 0.4, 0.42]);
      const h = i === 0 ? 0.62 : 0.86;
      B(m, X1 - 0.07, y, za, X1, h + y, zb, old); B(MAT.clothCream, X1 - 0.1, h + y, za, X1 + 0.03, h + 0.07 + y, zb, old);
      for (const [a, b] of i === 1 ? [[za, z - 0.8], [z + 0.8, zb]] : [[za, zb]]) { B(m, X0, y, a, X0 + 0.07, h + y, b, old); B(MAT.clothCream, X0 - 0.03, h + y, a, X0 + 0.1, h + 0.07 + y, b, old); }
      if (i === 0) B(m, X0, y, za, X1, 0.3 + y, za + 0.07, old);
      if (i === 1 && D) for (const q of [0.35, 0.8]) RenderQueue.seg('cylLow', MAT.steel, V3.set(this.p, X0 + 0.03, q, z - 0.8), V3.set(this.q, X0 + 0.03, q, z + 0.8), 0.018);
      // wheels: a red tyre, a yellow sun on the hub
      for (const wz of [za + 0.95, zb - 0.95]) for (const s of [-1, 1]) this.wheel(X + s * 0.95, wz, s, 0.42, -(D ? D.scroll + E.T : E.T) / 0.42);
      // hoops with bunting between them
      if (i > 0) {
        for (const hz of [za + 0.12, zb - 0.12]) { for (const hx of [X0 + 0.05, X1 - 0.05]) B(MAT.toyRed, hx - 0.035, y, hz - 0.035, hx + 0.035, 2.35 + y, hz + 0.035, old); B(MAT.toyRed, X0 + 0.02, 2.33 + y, hz - 0.035, X1 - 0.02, 2.4 + y, hz + 0.035, old); }
        for (const hx of [X0 + 0.05, X1 - 0.05]) for (let k = 0; k < 9; k++) { const u = (k + 0.5) / 9, sg = Math.sin(u * Math.PI) * 0.22, w = D ? Math.sin(E.t * 11 + k) * 0.25 : 0; const it = RenderQueue.trs('box', [MAT.toyRed, MAT.toyYellow, MAT.toyBlue][k % 3], hx, 2.22 - sg + y, za + 0.12 + u * (ESC.len - 0.24), 0, w, 0.785, 0.17, 0.17, 0.01, false); if (it) { it.tint[0] = it.tint[1] = it.tint[2] = 0.6; } }
        // a bench down each side, clear of the doorway
        for (const bz of i === 1 ? [1.7] : [-1.4, 1.4]) for (const s of [-1, 1]) { const bx = X + s * (hw - 0.3); B(MAT.wood, bx - 0.2, 0.36 + y, z + bz - 0.8, bx + 0.2, 0.42 + y, z + bz + 0.8, old); for (const q of [-0.7, 0.7]) B(MAT.steel, bx - 0.15, y, z + bz + q - 0.03, bx + 0.15, 0.36 + y, z + bz + q + 0.03, [0.5, 0.5, 0.5]); }
        const bl = RenderQueue.trs('sphere', MAT.lens, X, 2.2 + y, z, 0, 0, 0, 0.07, 0.07, 0.07, false); if (bl) { bl.emis[0] = 1.5; bl.emis[1] = 1.1; bl.emis[2] = 0.6; } B(MAT.rubber, X - 0.01, 2.26, za + 0.12, X + 0.01, 2.28, zb - 0.12);
      }
      // the coupling to the next one ahead, its pin
      if (!(i === 0 && D && D.cut > 0)) { B(MAT.steel, X - 0.07, -0.18, zb, X + 0.07, -0.08, zb + 0.5, [0.5, 0.5, 0.52]); B(MAT.steel, X0 + 0.5, -0.06, zb - 0.02, X1 - 0.5, 0.01, zb + 0.52, [0.55, 0.55, 0.55]); if (i === 0) { const lift = D ? D.pull * 0.05 : 0; RenderQueue.trs('cyl', MAT.toyRed, X, -0.1 + lift, zb + 0.25, 0, 0, 0, 0.03, 0.34, 0.03); const it = RenderQueue.push('torus', MAT.toyRed); if (it) ringMatrix(it.model, V3.set(this.p, X, 0.31 + lift, zb + 0.25), V3.set(this.q, 0, 0, 1), 0.075); } }
    }
    // the drums on the last wagon, lashed on their sides
    if (!(D && D.gone0)) for (const d of E.drums) {
      if (!d.on && !d.fly) continue;
      const z = d.on ? E.wagZ(0) - 1.95 + d.i * 0.92 : d.z, y = d.on ? 0.42 : d.y;
      let it = RenderQueue.trs('cyl', MAT.rustIron, X - 0.62, y, z, 0, 0, -Math.PI / 2, 0.4, 1.24, 0.4); if (it) { it.tint[0] = 1.1; it.tint[1] = 0.62; it.tint[2] = 0.5; }
      for (const q of [-0.3, 0.3]) { it = RenderQueue.push('torus', MAT.steel, false); if (it) ringMatrix(it.model, V3.set(this.p, X + q, y, z), V3.set(this.q, 1, 0, 0), 0.4); }
      if (d.on) for (const q of [-0.45, 0.45]) this.box(MAT.canvas, X + q - 0.04, y + 0.36, z - 0.42, X + q + 0.04, y + 0.42, z + 0.42, [0.8, 0.7, 0.4]);
    }
    this.engine(E.endZ(), old, D); this.tunnel(D);
    for (const m of this.beams) { this.box(MAT.hazard, ESC.tunnel[0], 1.36, m.z - 0.1, ESC.tunnel[1], 1.62, m.z + 0.1); for (const s of [-0.9, 0.9]) { const it = RenderQueue.trs('sphere', MAT.lens, X + s, 1.72, m.z, 0, 0, 0, 0.09, 0.09, 0.09, false); if (it) { const k = Math.sin(E.t * 18) > 0 ? 1.7 : 0.3; it.emis[0] = k; it.emis[1] = 0.08; it.emis[2] = 0.05; } } Lights.pulse(V3.set(this.p, X, 1.8, m.z), 1, 0.15, 0.1, 6, 1.6, 0.08, 0); }
    if (this.fire) this.blaze(this.fire);
  },
  wheel(x, z, s, r, a) {
    const R = RenderQueue; let it = R.trs('cyl', MAT.toyRed, x, ESC.bed + 0.14 + r, z, 0, 0, s * -Math.PI / 2, r, 0.12, r); if (it) it.tint[0] = it.tint[1] = it.tint[2] = 0.55;
    it = R.trs('cyl', MAT.toyYellow, x, ESC.bed + 0.14 + r, z, 0, 0, s * -Math.PI / 2, r * 0.45, 0.15, r * 0.45, false); if (it) it.tint[0] = it.tint[1] = it.tint[2] = 0.6;
    for (let k = 0; k < 3; k++) { it = R.trs('box', MAT.toyYellow, x + s * 0.125, ESC.bed + 0.14 + r, z, 0, a + k * Math.PI / 3, 0, 0.012, r * 1.6, 0.06, false); if (it) it.tint[0] = it.tint[1] = it.tint[2] = 0.6; }
  },
  // the engine: a footplate you stand on, the boiler ahead of it with the great key in its back
  engine(z, old, D) {
    const E = Escape, R = RenderQueue, k0 = 1.35, X = ESC.track, hw = ESC.wide / 2, X0 = X - hw, X1 = X + hw, B = (m, a, b, c, d, e, f, k) => this.box(m, a, b, c, d, e, f, k), red = [0.72, 0.62, 0.6];
    B(MAT.wood, X0, -0.12, z, X1, 0, z + 1.75, old); B(MAT.steel, X0 + 0.2, -0.45, z, X1 - 0.2, -0.12, z + 5.2, [0.4, 0.4, 0.42]);
    for (const [a, b] of [[X0, X0 + 0.07], [X1 - 0.07, X1]]) { B(MAT.toyRed, a, 0, z + 0.1, b, 1.0, z + 1.75, red); for (const q of [z + 0.12, z + 1.68]) B(MAT.toyRed, a, 1.0, q, b, 2.55, q + 0.07, red); }
    B(MAT.toyRed, X0 - 0.1, 2.55, z - 0.05, X1 + 0.1, 2.65, z + 1.95, red); B(MAT.toyYellow, X0 - 0.12, 2.5, z - 0.07, X1 + 0.12, 2.56, z - 0.03, old);
    // the boiler, its bands, funnel, dome, the smiling lamp on the front
    const cyl = (m, x, y, a, b, r, c) => { const it = R.seg('cyl', m, V3.set(this.p, x, y, a), V3.set(this.q, x, y, b), r); if (it && c) { it.tint[0] = c[0]; it.tint[1] = c[1]; it.tint[2] = c[2]; } return it; };
    cyl(MAT.toyRed, X, 0.95, z + 1.75, z + 5.3, 0.86, red); cyl(MAT.clothCream, X, 0.95, z + 1.72, z + 1.78, 0.9, [0.78, 0.74, 0.66]); cyl(MAT.toyRed, X, k0, z + 1.69, z + 1.73, 0.16, red);
    for (const q of [2.4, 3.5, 4.6]) cyl(MAT.toyYellow, X, 0.95, z + q, z + q + 0.1, 0.885, old);
    cyl(MAT.steel, X, 0.95, z + 5.3, z + 5.5, 0.8, [0.3, 0.3, 0.32]); cyl(MAT.toyYellow, X, 0.95, z + 5.5, z + 5.55, 0.66, old);
    let it = cyl(MAT.lens, X, 0.95, z + 5.55, z + 5.66, 0.3); if (it) { it.emis[0] = 1.6; it.emis[1] = 1.4; it.emis[2] = 1.0; }
    for (const [y, r, h] of [[1.7, 0.2, 0.9], [2.55, 0.32, 0.12]]) { it = R.trs('cyl', MAT.copper, X, y, z + 4.7, 0, 0, 0, r, h, r); if (it) { it.tint[0] = 0.9; it.tint[1] = 0.75; it.tint[2] = 0.55; } }
    it = R.trs('sphere', MAT.copper, X, 1.8, z + 3.0, 0, 0, 0, 0.3, 0.34, 0.3); if (it) { it.tint[0] = 0.9; it.tint[1] = 0.75; it.tint[2] = 0.55; }
    for (const s of [-1, 1]) { this.wheel(X + s * 0.98, z + 1.0, s, 0.52, -(D ? D.scroll + E.T : E.T) / 0.52); this.wheel(X + s * 0.98, z + 3.2, s, 0.52, -(D ? D.scroll + E.T : E.T) / 0.52); this.wheel(X + s * 0.98, z + 4.6, s, 0.52, -(D ? D.scroll + E.T : E.T) / 0.52); }
    // the key: a brass shaft out of the boiler's back, two great loops
    const k = this.keyAt(this.u), a = E.keyA; cyl(MAT.copper, X, k[1], z + 1.36, z + 1.76, 0.055, [1.2, 0.95, 0.5]);
    for (const s of [-1, 1]) { it = R.push('torus', MAT.copper); if (it) { const cx = X + Math.cos(a) * 0.25 * s, cy = k[1] + Math.sin(a) * 0.25 * s; ringMatrix(it.model, V3.set(this.p, cx, cy, z + 1.38), V3.set(this.q, 0, 0, 1), 0.21); it.tint[0] = 1.25; it.tint[1] = 1.0; it.tint[2] = 0.5; } }
    // the brake: a red-handled lever on the right, until you have it in your hand
    if (!(D && D.brake)) { R.seg('cylLow', MAT.steel, V3.set(this.p, X - 0.85, 0.9, z + 1.7), V3.set(this.q, X - 0.8, 1.45, z + 1.42), 0.022); it = R.trs('sphere', MAT.toyRed, X - 0.8, 1.47, z + 1.41, 0, 0, 0, 0.055, 0.055, 0.055); }
    it = R.trs('cyl', MAT.porcelain, X + 0.62, 1.55, z + 1.72, 0, -Math.PI / 2, 0, 0.14, 0.04, 0.14, false); if (it) { it.emis[0] = 0.14; it.emis[1] = 0.12; it.emis[2] = 0.08; }
  },
  // the tunnel going by: ribs, sleepers, lamps on every third rib, painted boards the children made
  tunnel(D) {
    const E = Escape, R = RenderQueue, sc = D ? D.scroll : 0, [tx0, tx1, z0, z1, h] = ESC.tunnel, n0 = Math.floor(sc / 4), o = sc % 4, c = [0.45, 0.42, 0.4];
    for (let k = 0; k * 4 < z1 - z0 + 4; k++) {
      const z = z0 + 4 + k * 4 - o; if (z < z0 + 0.3 || z > z1 - 0.5 || Math.abs(z - E.T) > 34) continue;
      this.box(MAT.rustIron, tx0, ESC.bed, z - 0.14, tx0 + 0.16, h, z + 0.14, c); this.box(MAT.rustIron, tx1 - 0.16, ESC.bed, z - 0.14, tx1, h, z + 0.14, c); this.box(MAT.rustIron, tx0, h - 0.22, z - 0.14, tx1, h, z + 0.14, c);
      const id = n0 + k; if (id % 2 === 1) this.box([MAT.toyYellow, MAT.toyRed, MAT.toyBlue, MAT.toyMint, MAT.toyPurple][(id * 7) % 5], tx1 - 0.05, 0.7, z + 1.1, tx1 - 0.01, 1.7, z + 2.9, [0.4, 0.4, 0.4]);
      for (const m of [0.55, 0.85]) if (m) this.box(MAT.clothCream, tx0 + 0.005, 1.1 + m, z + 0.3, tx0 + 0.015, 1.14 + m, z + 3.6, [0.35, 0.33, 0.3]);
    }
    for (let k = 0; k < 7; k++) { const z = D ? this.lampAt(k) : z0 + 4 + k * 12; if (z > z1 || Math.abs(z - E.T) > 34) continue; const on = D ? !(D.ph >= 1 && D.ph <= 2 && z < E.wagZ(0) - 5.5) : false; this.box(MAT.steel, tx0 + 0.02, 2.5, z - 0.12, tx0 + 0.3, 2.56, z + 0.12); const it = R.trs('sphere', MAT.lens, tx0 + 0.28, 2.42, z, 0, 0, 0, 0.1, 0.1, 0.1, false); if (it && on) { it.emis[0] = 1.6; it.emis[1] = 1.1; it.emis[2] = 0.55; } }
    const p = 1.3, os = sc % p; for (let z = Math.max(ESC.hall[1], E.T - 32) - ((Math.max(ESC.hall[1], E.T - 32) + os) % p + p) % p; z < Math.min(z1, E.T + 30); z += p) if (z > ESC.hall[1]) this.box(MAT.wood, ESC.track - 1.1, ESC.bed, z, ESC.track + 1.1, ESC.bed + 0.05, z + 0.24, [0.4, 0.36, 0.32]);
    // the light at the end of it
    if (this.green > 0) { const g = this.green, it = R.trs('sphere', MAT.coreGlow, ESC.track, 1.2, z1 - 1.5 - 14 * g, 0, 0, 0, 0.3 + 1.6 * g, 0.3 + 1.6 * g, 0.1, false); if (it) { it.emis[0] = 0.8 * g; it.emis[1] = 1.8 * g; it.emis[2] = 1.4 * g; } Lights.pulse(V3.set(this.p, ESC.track, 1.4, E.endZ() + 6), 0.4, 1.0, 0.8, 16, 5 * g, 0.1, 0); }
  },
  blaze(f) {
    const R = RenderQueue, t = f.t, sp = Escape.ride ? Escape.speed : 0; f.z -= sp * 0.5 / 60;
    for (let i = 0; i < 9; i++) { const a = i * 2.4, r = (0.4 + (i % 4) * 0.25) * Math.min(1, t * 5) * (1 + t * 0.8), it = R.trs('sphere', MAT.coreGlow, ESC.track + Math.cos(a) * r * 0.8, 0.4 + (i % 3) * 0.6 * Math.min(1, t * 4) + t * 0.4, f.z + Math.sin(a) * r, 0, 0, 0, r * 0.9, r * 0.9, r * 0.9, false); const k = Math.max(0, 1 - t / 2.2); if (it) { it.tint[0] = 1; it.tint[1] = 0.4; it.tint[2] = 0.1; it.emis[0] = 1.8 * k; it.emis[1] = (0.9 - (i % 3) * 0.25) * k; it.emis[2] = 0.15 * k; } }
    Lights.pulse(V3.set(this.p, ESC.track, 1.4, f.z + 1), 1, 0.5, 0.2, 26, 7 * Math.max(0, 1 - t / 2.4), 0.12, 0);
  },
  reset() {
    this.over = 0; this.beams.length = 0; this.fire = null; this.click = 0; this.turnT = 0; this.green = 0; }
};
