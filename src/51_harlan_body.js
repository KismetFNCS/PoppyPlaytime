// =====================================================================================
// HARLAN SMITHERS, IN THE FLESH (your wanderer model: a long coat on a frame of steel, a television for a
// head, his face on the glass). He is with you for the whole of Act II - and then he is not.
//   ALLY     (Fabrication Line, Drainage Catacombs, Sorting Hub, Core Vault) he steps out of the dark and
//            walks with you: he leads you to whatever you need next and points at it, waits when you fall
//            behind, holds his glowing screen up in the dark like a lamp, chases the Surgeon back into his
//            hole, and talks - helpful, a little too helpful.
//   BETRAY   (the end of the Core Vault) he betrays you for himself: the camera cuts from his face on the vault
//            screens to his body at the cradle's power lever, and he hauls it down to take the cradle's power.
//            He hates the Epxirtype - when it tears free he goes for it, and it flings him aside.
//   WATCH    (the Heart) far off in the dark, his screen glowing, watching you work. Look too long, or walk
//            at him, and he is gone in a burst of static.
//   HUNT     (the escape) the boss of the run out. He only creeps while you are not looking at him (look and
//            he freezes, fizzing) - but get within sight of him up close and his screen floods red and he
//            RUNS. He hears you sprinting, firing your hands, knocking things over. Caught = dead.
//            Fight back: the NEGATION drops him for 6 s and splits his screen; a FLARE stuns him; any hand
//            into his screen while he is stunned splits it too; the PRESSURE hand shoves him back. Three
//            cracks and his screen caves in for good.
// =====================================================================================
const HB_LEVER = [-3.4, 0, -309.4];        // where he stands at the cradle's power lever (Core Vault)
const HB_LINES = {
  intro: [
    '(a figure steps out of the dark - a long coat on a frame of steel, and on its shoulders a television, his face on the glass) Surprised, Rich? They took the rest of me for parts. This is what was left over.',
    'I cannot open these doors any more than you can. But I know where everything is down here. Walk with me.'
  ],
  lead: [
    'This way. That panel has been dead since the night it all went wrong.',
    '(his arm creaks up, pointing) There. Get that running and the floor opens up.',
    'Fuses go missing down here. People do too. Look - over there.'
  ],
  chat: [
    'I ran security on this whole floor. Every camera. Every door. Every child on every list.',
    '(the picture rolls) Don\'t mind the static. My face slips when I think too hard.',
    'When this is over, I am going to need a few things from the Core Vault. Nothing important.',
    'Trust is a lovely word, Rich. So is containment.',
    'Keep that star of yours charged. I would hate to lose sight of you.',
    'The big one hates fire, you know. Most of the things down here do.',
    '(a dry, crackling laugh) Look at us. A man with a pack full of hands, and a television in a coat. What a team.',
    'You walk like a man who has been down here before. Careful. Always looking at the exits.'
  ],
  surgeon: ['(his screen flares white; the thing in the dark flinches back) Back in your hole, Doctor. This one is mine.'],
  poked: ['Careful where you point that thing, Rich.', '(the picture jumps) Was that meant for me?'],
  watch: ['(far off in the dark, a screen glows) Still running, Rich?', '(static) I can see you. I can always see you.', 'Go on. Kill it for me. You are so good at doing what you are told.'],
  hunt: ['(every screen in the Heart flares at once - then the one on his shoulders) You are not leaving, Rich. Nobody leaves. I made sure of that a long time ago.'],
  chase: ['(the screen floods red) THERE you are.', 'Don\'t run. It only makes it worse.', 'I held every door for you, Rich. Every single one.'],
  crack: ['(the glass splits) You... you broke my face.', '(the picture tearing in two) Stop - STOP - I can still see you-'],
  down: ['(the screen caves in; the coat folds at the knees) A... better... place...']
};
const HarlanBody = {
  C: null, grace: 0, phase: 'NONE', met: false, betrayed: false, defeated: false, chatT: 30, sayT: 0, pokeT: 0, scareT: 0, lampT: 0,
  leadKey: '', watchT: 20, watchOn: false, sub: 'STALK', stun: 0, cracks: 0, lostT: 0, heard: null, heardT: 99, grabT: 0,
  chaseSaid: 0, crackFx: 0, listening: false, head: V3.create(), tmp: V3.create(), tmp2: V3.create(), tmp3: V3.create(), m: M4.create(),
  path: new Float32Array(400),

  ready() { return typeof Models !== 'undefined' && Models.booted && !!Models.get('wanderer'); },
  say(key, i) {
    const L = HB_LINES[key];
    if (!L || !L.length) return;
    Dialogue.say('USHER', L[i === undefined ? Math.floor(gameRng() * L.length) % L.length : Math.min(i, L.length - 1)], key === 'intro' || key === 'hunt' || key === 'down' ? undefined : DLG_BARK);
  },
  reset() {
    if (!this.listening && typeof EventBus !== 'undefined') {
      this.listening = true;
      EventBus.on(EV.NOISE, (x, y, z, r) => {
        const C = this.C;
        if (!C || this.phase !== 'HUNT') return;
        if (Math.hypot(x - C.pos[0], z - C.pos[2]) < (r || 8) * 1.8) { this.heard = this.heard || V3.create(); V3.set(this.heard, x, 0, z); this.heardT = 0; }
      });
    }
    this.C = Models.makeCreature('wanderer', 7, [[0, 0]]);
    Object.assign(this.C, { point: 0, leverArm: 0, run: 0, down: 0 });
    this.phase = 'NONE'; this.sub = 'STALK'; this.stun = 0; this.grabT = 0; this.watchOn = false; this.watchT = 18;
    this.chatT = 40; this.leadKey = ''; this.heard = null; this.heardT = 99; this.lostT = 0; this.crackFx = 0;
    if (Game.stage < 6) { this.met = false; this.betrayed = false; }
    if (Game.stage < 11) this.defeated = false;
    this.cracks = 0;
  },
  // which part of the story are we in?
  phaseNow() {
    if (Act3.betrayal >= 0) return 'BETRAY';
    const st = Game.stage;
    if (st >= 6 && st <= 9) return this.betrayed ? 'NONE' : 'ALLY';
    if (st === 10) return 'WATCH';
    if (st === 11 && Act3.escape) return this.defeated ? 'DOWN' : 'HUNT';
    return 'NONE';
  },
  // a reachable spot about `dist` metres from the player, toward (dx, dz) if it can: the far end of a nav path.
  // A wall in that direction? it swings round, either side in turn, and keeps the farthest end it finds
  spot(dx, dz, dist, out) {
    const b = Player.body.pos, a0 = Math.atan2(dx, dz);
    let best = -1;
    for (let k = 0; k < 9; k++) {
      const a = a0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.7;
      const n = NavGrid.findPath(b[0], b[2], b[0] + Math.sin(a) * dist, b[2] + Math.cos(a) * dist, this.path, 200);
      if (n < 1) continue;
      const ex = this.path[(n - 1) * 2], ez = this.path[(n - 1) * 2 + 1], d = Math.hypot(ex - b[0], ez - b[2]);
      if (d > best) { best = d; V3.set(out, ex, 0, ez); }
      if (d >= dist * 0.7) break;
    }
    if (best < 0) V3.set(out, b[0] + Math.sin(a0) * 3, 0, b[2] + Math.cos(a0) * 3);
    return out;
  },
  place(p, sector) { const C = this.C; V3.copy(C.pos, p); C.pos[1] = 0; C.pathLen = 0; C.repath = 0; C.sector = sector; C.speed = 0; },
  faceTo(dt, x, z, k) { const C = this.C; C.yaw += wrapAngle(Math.atan2(-(x - C.pos[0]), -(z - C.pos[2])) - C.yaw) * Math.min(1, dt * (k || 4)); },
  headTo(dt, k) {
    const C = this.C, b = Player.body.pos;
    C.head = damp(C.head, clamp(wrapAngle(Math.atan2(-(b[0] - C.pos[0]), -(b[2] - C.pos[2])) - C.yaw), -1.1, 1.1), k || 3, dt);
  },
  // can he see you (for the hunt)? his screen's eye line, a wide cone, or right on top of you
  seesYou() {
    const C = this.C, e = Player.eyePos;
    if (Player.hidden) return false;
    const dx = e[0] - C.pos[0], dz = e[2] - C.pos[2], d = Math.hypot(dx, dz);
    if (d > 26) return false;
    const fx = -Math.sin(C.yaw), fz = -Math.cos(C.yaw);
    if (d > 3.5 && (dx * fx + dz * fz) / (d || 1) < 0.25) return false;
    V3.set(this.tmp, C.pos[0], 1.95, C.pos[2]);
    return Enemies.clearLine(this.tmp, e);
  },

  // ---------------------------------------------------------------- update
  update(dt) {
    if (!this.C || !this.ready() || !Game.isGameplay()) return;
    // a scene moving him by hand (Collapse: pushing your stretcher), or a scene that wants him gone
    if (this.puppet) {
      const C = this.C; this.puppet(C, dt); C.t += dt; C.sndT -= dt;
      V3.set(this.head, C.pos[0], 1.95, C.pos[2]);
      if (C.speed > 0.4 && C.sndT <= 0) { C.sndT = 0.9 + gameRng() * 0.6; sfx('wandererShuffle', C.pos); }
      return;
    }
    if (this.away) return;
    const ph = this.phaseNow();
    if (ph !== this.phase) this.enter(ph);
    const C = this.C;
    C.t += dt; C.sndT -= dt; C.twitch = Math.max(0, C.twitch - dt); this.sayT -= dt; this.pokeT -= dt; this.scareT -= dt;
    if (this.flick > 0) this.flick = Math.max(0, this.flick - dt);
    const seen = this.phase !== 'NONE' && Models.seen(C);
    C.watched = seen ? C.watched + dt : Math.max(0, C.watched - dt * 0.5);
    C.point = damp(C.point, 0, 3, dt); C.run = damp(C.run, 0, 3, dt);
    V3.set(this.head, C.pos[0], 1.95 - C.down * 0.8, C.pos[2]);
    switch (this.phase) {
      case 'ALLY': this.updateAlly(dt); break;
      case 'BETRAY': this.updateBetray(dt); break;
      case 'WATCH': this.updateWatch(dt, seen); break;
      case 'HUNT': this.updateHunt(dt, seen); break;
      case 'DOWN': C.speed = 0; C.down = damp(C.down, 1, 3, dt); break;
    }
    // his steps: a dragging shuffle walking, a heavy clatter running
    if (C.speed > 0.4) {
      const k = C.speed > 3 ? 4.2 : 2.2; C.ph += dt * C.speed * k * 0.5;
      if (C.sndT <= 0) { C.sndT = C.speed > 3 ? 0.32 : 0.9 + gameRng() * 0.6; sfx(C.speed > 3 ? 'harlanRun' : 'wandererShuffle', C.pos); }
    }
  },
  enter(ph) {
    const C = this.C, b = Player.body.pos, f0 = -Math.sin(Player.yaw), f1 = -Math.cos(Player.yaw);
    if (this.phase === 'BETRAY' && ph !== 'BETRAY') this.betrayed = true;
    if (this.phase === 'HUNT' && Game.chaseActive && ph !== 'HUNT') Game.chaseActive = false;
    this.phase = ph; C.mode = ph; C.t = 0; C.down = 0; C.lunge = 0; this.stun = 0; this.grabT = 0;
    if (ph === 'ALLY') {
      // he steps out of the dark a few metres ahead of you
      this.place(this.spot(f0, f1, 5, this.tmp), Streaming.current);
      C.yaw = Math.atan2(-(b[0] - C.pos[0]), -(b[2] - C.pos[2]));
      if (!this.met) { this.met = true; sfx('usherGlitch', C.pos); sfx('wandererStatic', C.pos); this.say('intro', 0); this.say('intro', 1); }
    } else if (ph === 'BETRAY') {
      this.thrown = false; C.leverArm = 0;
      V3.set(this.tmp, HB_LEVER[0], 0, HB_LEVER[2]); this.place(this.tmp, 10);
      C.yaw = Math.atan2(-(0 - HB_LEVER[0]), -(-313 - HB_LEVER[2]));
    } else if (ph === 'WATCH') { this.watchOn = false; this.watchT = 14 + gameRng() * 10; }
    else if (ph === 'HUNT') this.startHunt();
  },

  // ---- ALLY: walking with you
  updateAlly(dt) {
    const C = this.C, b = Player.body.pos, sec = Streaming.current;
    const calm = Buddy.calm(), dP = Math.hypot(b[0] - C.pos[0], b[2] - C.pos[2]);
    // left behind (a new floor, a lift, a long run)? he catches you up through a side door while calm
    if (calm && (C.sector !== sec || dP > 24)) {
      this.place(this.spot(Math.sin(Player.yaw), Math.cos(Player.yaw), 3.5, this.tmp), sec);
      sfx('wandererStatic', C.pos);
    }
    // his screen is a lamp in the dark
    this.lampT -= dt;
    if (this.lampT <= 0) { this.lampT = 0.3; V3.set(this.tmp, C.pos[0], 2.05, C.pos[2]); Lights.pulse(this.tmp, 0.55, 0.8, 1.0, 6, 1.1, 0.42, 0); }
    // the Surgeon: he sends him back into the dark
    const S = Models.creatures[0];
    if (S && this.scareT <= 0 && sec === 8 && S.gone <= 0 && (S.mode === 'PATROL' || S.mode === 'WATCH') &&
      Math.hypot(S.pos[0] - b[0], S.pos[2] - b[2]) < 12 && Math.hypot(S.pos[0] - C.pos[0], S.pos[2] - C.pos[2]) < 16) {
      this.scareT = 45; this.say('surgeon', 0); C.point = 1.4; C.twitch = 0.4;
      S.mode = 'FLEE'; S.t = 0; S.wp = (S.wp + 3) % S.route.length; sfx('surgeonSkitter', S.pos);
      V3.set(this.tmp, C.pos[0], 2.05, C.pos[2]); Lights.pulse(this.tmp, 1, 1, 1, 10, 4, 0.5, 0);
    }
    if (!calm) {
      // trouble: he stays put and keeps his head down
      C.speed = damp(C.speed, 0, 6, dt); this.headTo(dt, 2); return;
    }
    const goal = Buddy.goal();
    const far = goal && Math.hypot(goal[0] - b[0], goal[2] - b[2]) > 4;
    if (far) {
      // LEAD: to just short of what you need, then point at it; he waits for you if you lag
      const gx = goal[0], gz = goal[2], key = Math.round(gx) + ',' + Math.round(gz);
      const dG = Math.hypot(gx - C.pos[0], gz - C.pos[2]);
      if (dP > 10) { C.speed = damp(C.speed, 0, 6, dt); this.faceTo(dt, b[0], b[2], 3); C.point = Math.max(C.point, 0.8); }
      else if (dG > 1.6) Models.walk(C, gx, gz, 1.8, dt);
      else {
        C.speed = damp(C.speed, 0, 6, dt); this.faceTo(dt, gx, gz, 3); C.point = 1.2;
        if (this.leadKey !== key && this.sayT <= 0) { this.leadKey = key; this.sayT = 20; this.say('lead'); }
      }
    } else if (dP > 3.6) Models.walk(C, b[0], b[2], Math.min(3.6, 1 + dP * 0.35), dt);
    else { C.speed = damp(C.speed, 0, 6, dt); this.faceTo(dt, b[0], b[2], 1.5); }
    this.headTo(dt, 3);
    this.chatT -= dt;
    if (this.chatT <= 0 && this.sayT <= 0 && !Dialogue.busy()) { this.chatT = 50 + gameRng() * 35; this.sayT = 8; this.say('chat'); }
  },

  // ---- BETRAY: at the cradle's power lever (the beats are Act3's BETRAY_T times)
  // he hauls the lever and the cradle's power pours into him (his frame shudders, his screen burns white); the
  // moment the thing in the cradle stirs he lets go and goes for it, arms out - and it flings him across the floor
  updateBetray(dt) {
    const C = this.C, b = Act3.betrayal;
    C.mode = 'BETRAY';
    if (b < BETRAY_T.cradle) {
      C.speed = 0;
      C.yaw = Math.atan2(-(0 - HB_LEVER[0]), -(-313 - HB_LEVER[2]));
      // his arm up on the handle; at BETRAY_T.thunk he hauls it down
      C.leverArm = b < BETRAY_T.thunk ? Math.min(1.25, b * 0.5) : Math.max(0.35, 1.25 - (b - BETRAY_T.thunk) * 6);
      C.head = damp(C.head, b > BETRAY_T.thunk + 0.3 ? -0.5 : 0, 3, dt);
      if (b > BETRAY_T.thunk) C.twitch = Math.max(C.twitch, 0.05);   // the power going into him
    } else if (!this.thrown) {
      // he goes for it: off the lever, two quick steps at the cradle, both arms up to tear it down
      C.leverArm = damp(C.leverArm, 0, 8, dt); C.head = damp(C.head, 0.15, 4, dt);
      this.faceTo(dt, 0, -313, 6);
      const d = Math.hypot(C.pos[0], C.pos[2] + 313);
      // (up against the cradle's ribs at the plinth's edge, not inside it: he reaches in for it)
      C.speed = d > 3.6 ? 2.6 : damp(C.speed, 0, 8, dt);
      if (d > 3.6) { const fx = -Math.sin(C.yaw), fz = -Math.cos(C.yaw); C.pos[0] += fx * C.speed * dt; C.pos[2] += fz * C.speed * dt; }
      C.lunge = damp(C.lunge, 1, 5, dt);
      // at it: both hands on the thing, tearing - it thrashes and his frame shakes with it
      if (d <= 3.7) {
        C.twitch = Math.max(C.twitch, 0.08);
        if (gameRng() < dt * 3) { sfx('metalHit', C.pos); V3.set(this.tmp, C.pos[0] * 0.5, 1.6, (C.pos[2] - 313) * 0.5); Particles.burst(this.tmp, 6, 'spark'); }
      }
    } else {
      // flung: skidding back across the floor, then down on one knee, fizzing, getting up slowly
      const k = Math.max(0, 1 - (b - this.thrownAt) * 1.6);
      C.pos[0] += this.thrownV[0] * k * dt; C.pos[2] += this.thrownV[2] * k * dt;
      C.speed = 0; C.lunge = damp(C.lunge, 0, 6, dt);
      C.down = b - this.thrownAt < 2.2 ? damp(C.down, 0.7, 8, dt) : damp(C.down, 0.2, 1.2, dt);
      if (gameRng() < dt * 5) { V3.set(this.tmp, C.pos[0], 1.9 - C.down * 0.6, C.pos[2]); Particles.burst(this.tmp, 3, 'spark'); }
      C.head = damp(C.head, wrapAngle(Math.atan2(-(13 - C.pos[0]), -(-333 - C.pos[2])) - C.yaw), 2, dt);
    }
    // his screen lights him up (and the lever) for the camera - white-hot while the power pours into him
    this.lampT -= dt;
    if (this.lampT <= 0) {
      this.lampT = 0.25; V3.set(this.tmp, C.pos[0] + 0.4, 2.2, C.pos[2] - 0.2);
      const hot = b > BETRAY_T.thunk && b < BETRAY_T.drop ? 1 : 0;
      Lights.pulse(this.tmp, 0.65 + hot * 0.35, 0.85 + hot * 0.15, 1.0, 5 + hot * 3, 2.2 + hot * 2, 0.35, 0);
    }
  },
  // the thing tearing out of the cradle swats him aside (Act3's betrayal, at BETRAY_T.drop)
  flung(from) {
    const C = this.C;
    if (!C) return;
    const dx = C.pos[0] - from[0], dz = C.pos[2] - from[2], d = Math.hypot(dx, dz) || 1;
    this.thrown = true; this.thrownAt = Act3.betrayal;
    this.thrownV = [dx / d * 5.5, 0, dz / d * 5.5];
    C.twitch = 0.6; C.lunge = 0;
    sfx('metalHit', C.pos); sfx('wandererStatic', C.pos); sfx('screenCrack', C.pos);
    V3.set(this.tmp, C.pos[0], 1.8, C.pos[2]); Particles.burst(this.tmp, 24, 'spark');
    this.flick = 0.8;
  },
  // the cut to his body at the lever (Act3's betrayal calls this just before the switch thunks)
  leverShot() {
    if (!this.C || !this.ready()) return false;
    const C = this.C, fx = -Math.sin(C.yaw), fz = -Math.cos(C.yaw), rx = -fz, rz = fx;
    V3.set(this.tmp, C.pos[0] + rx * 2.1 + fx * 1.3, 1.75, C.pos[2] + rz * 2.1 + fz * 1.3);
    V3.set(this.tmp2, C.pos[0] + fx * 0.5, 1.25, C.pos[2] + fz * 0.5);
    Cine.cut(this.tmp, this.tmp2);
    return true;
  },

  // ---- WATCH: far off in the Heart's dark
  updateWatch(dt, seen) {
    const C = this.C, b = Player.body.pos;
    if (!this.watchOn) {
      this.watchT -= dt;
      if (this.watchT <= 0 && !Boss.active) {
        const a = Player.yaw + Math.PI * (0.55 + gameRng() * 0.9);
        this.place(this.spot(-Math.sin(a), -Math.cos(a), 17, this.tmp), Streaming.current);
        if (Math.hypot(C.pos[0] - b[0], C.pos[2] - b[2]) < 9) { this.watchT = 6; return; }
        this.watchOn = true; C.t = 0; C.watched = 0; sfx('wandererStatic', C.pos);
      }
      return;
    }
    C.speed = 0; this.faceTo(dt, b[0], b[2], 2); this.headTo(dt, 2);
    if (C.sndT <= 0) { C.sndT = 1.8 + gameRng(); sfx('wandererStatic', V3.set(this.tmp, C.pos[0], 1.9, C.pos[2])); }
    if (C.watched > 0.8 && this.sayT <= 0) { this.sayT = 40; this.say('watch'); }
    if (C.watched > 1.8 || Math.hypot(C.pos[0] - b[0], C.pos[2] - b[2]) < 7 || C.t > 10) this.vanish(28 + gameRng() * 20);
  },
  vanish(after) {
    const C = this.C;
    V3.set(this.tmp, C.pos[0], 1.6, C.pos[2]); Particles.burst(this.tmp, 24, 'spark'); sfx('usherGlitch', C.pos);
    Lights.pulse(this.tmp, 0.6, 0.8, 1.0, 7, 4, 0.3, 1);
    this.watchOn = false; this.watchT = after;
  },

  // ---- HUNT: the escape
  startHunt() {
    const C = this.C, E = Act3.escape;
    // behind you, out of the dark, as the alarms start
    this.place(this.spot(Math.sin(Player.yaw), Math.cos(Player.yaw), 16, this.tmp), Streaming.current);
    this.sub = 'STALK'; this.stun = 0; this.cracks = 0; this.lostT = 0; this.heard = null; this.chaseSaid = 0; this.grace = 4;
    if (E && !E.harlan) { E.harlan = true; E.t += 35; }
    sfx('usherGlitch', C.pos); sfx('harlanScreech', C.pos);
    this.say('hunt', 0);
    GrabPack.showHint('HARLAN IS HUNTING YOU - he only moves while you look away. NEGATION or a FLARE stuns him; hit his screen while he is down to break it.');
  },
  updateHunt(dt, seen) {
    const C = this.C, b = Player.body.pos, dP = Math.hypot(b[0] - C.pos[0], b[2] - C.pos[2]);
    C.sector = Streaming.current;
    this.heardT += dt; this.crackFx = Math.max(0, this.crackFx - dt);
    if (this.grabT > 0) { this.updateGrab(dt); return; }
    // the first few seconds: he picks himself up out of the dark, his screen warming up
    if (this.grace > 0) { this.grace -= dt; C.speed = 0; C.down = Math.max(0, this.grace / 4) * 0.6; this.headTo(dt, 2); return; }
    if (this.stun > 0) {
      // stunned: slumped, his screen guttering
      this.stun -= dt; C.speed = damp(C.speed, 0, 8, dt); C.down = damp(C.down, 0.55, 6, dt); C.twitch = 0.1;
      if (gameRng() < dt * 6) { V3.set(this.tmp, C.pos[0], 1.9 - C.down * 0.6, C.pos[2]); Particles.burst(this.tmp, 3, 'spark'); }
      if (this.stun <= 0) { this.sub = 'STALK'; sfx('harlanScreech', C.pos); }
      if (Game.chaseActive) Game.chaseActive = false;
      return;
    }
    C.down = damp(C.down, 0, 4, dt);
    const sees = this.seesYou();
    if (sees) { this.lostT = 0; V3.copy(this.tmp2, b); }
    else this.lostT += dt;
    // up close and in sight: he runs at you
    if (this.sub !== 'CHASE' && sees && dP < 11) {
      this.sub = 'CHASE'; C.t = 0; Game.chaseActive = true; sfx('harlanScreech', C.pos); Player.addTrauma(0.35);
      if (Game.time - this.chaseSaid > 14) { this.chaseSaid = Game.time; this.say('chase'); }
    }
    if (this.sub === 'CHASE') {
      if (this.lostT > 2.2 || C.t > 9) { this.sub = 'STALK'; Game.chaseActive = false; }
      Models.walk(C, b[0], b[2], 5.1, dt); C.run = 1; this.headTo(dt, 6);
    } else {
      // STALK: he always knows roughly where you are; he follows a noise first. He only moves while you are
      // not looking - look at him and he freezes, fizzing
      if (seen && dP < 30) {
        C.speed = damp(C.speed, 0, 14, dt); this.headTo(dt, 2);
        if (C.sndT <= 0) { C.sndT = 1.4 + gameRng(); sfx('wandererStatic', V3.set(this.tmp, C.pos[0], 1.9, C.pos[2])); }
      } else {
        let tx = b[0], tz = b[2];
        if (this.heard && this.heardT < 6) { tx = this.heard[0]; tz = this.heard[2]; }
        Models.walk(C, tx, tz, dP > 22 ? 4.4 : 3.2, dt); C.run = dP > 22 ? 0.6 : 0.2; this.headTo(dt, 2);
        // a long way behind? he flickers nearer through the dark (never where you are looking)
        if (dP > 34) { this.place(this.spot(Math.sin(Player.yaw), Math.cos(Player.yaw), 18, this.tmp), C.sector); sfx('usherGlitch', C.pos); }
      }
    }
    // caught
    if (dP < 1.35 && !Player.hidden) { this.grabT = 0.001; C.lunge = 0; sfx('scream', this.head); sfx('grab', b); Game.chaseActive = false; }
  },
  updateGrab(dt) {
    const C = this.C, b = Player.body.pos;
    this.grabT += dt;
    C.speed = 0; C.lunge = Math.min(1, this.grabT / 0.2); this.faceTo(dt, b[0], b[2], 12); this.headTo(dt, 10);
    V3.set(Player.body.vel, 0, 0, 0);
    Player.lockTarget = this.head; Player.lockAmt = Math.min(1, Player.lockAmt + dt * 8);
    Player.addTrauma(dt * 2.5); Renderer.post.redWave = Math.max(Renderer.post.redWave, 0.35); Renderer.post.fear = 1;
    if (this.grabT > 1.25) {
      this.grabT = 0; C.lunge = 0; Player.lockAmt = 0; Player.lockTarget = null;
      if ((typeof Admin !== 'undefined' && Admin.god) || Game.invulnerable) { this.stun = 3; this.sub = 'STALK'; return; }
      DeepWorks.kill('HARLAN SMITHERS');
    }
  },

  // ---------------------------------------------------------------- your hands
  // a flying hand along o + d * [0, len]: true = it hit him (the hand comes straight back)
  handHit(h, o, d, len) {
    const C = this.C;
    if (!C || !this.ready()) return false;
    const live = this.phase === 'ALLY' || this.phase === 'HUNT' || (this.phase === 'WATCH' && this.watchOn);
    if (!live || !Streaming.visible[C.sector]) return false;
    const hit = (y, r) => {
      const px = C.pos[0] - o[0], py = y - o[1], pz = C.pos[2] - o[2];
      const t = clamp(px * d[0] + py * d[1] + pz * d[2], 0, len);
      const qx = px - d[0] * t, qy = py - d[1] * t, qz = pz - d[2] * t;
      return qx * qx + qy * qy + qz * qz < r * r;
    };
    const top = 1.95 - C.down * 0.8, onScreen = hit(top, 0.32);
    if (!onScreen && !hit(1.45 - C.down * 0.5, 0.36) && !hit(0.85 - C.down * 0.3, 0.34)) return false;
    const type = h.side === 1 ? HAND_TYPES[Gear.cur].id : 'ROSE';
    sfx('metalHit', h.pos); Particles.burst(h.pos, 8, 'spark'); C.twitch = 0.35;
    if (this.phase === 'ALLY') { if (this.pokeT <= 0) { this.pokeT = 12; this.say('poked'); } return true; }
    if (this.phase === 'WATCH') { this.vanish(30); return true; }
    if (this.grabT > 0) return true;
    if (type === 'NEGATION') {
      this.stun = 6; this.crack(); sfx('negationPulse', h.pos);
      V3.set(this.tmp, C.pos[0], 1.6, C.pos[2]); Lights.pulse(this.tmp, 0.7, 0.3, 1.0, 9, 6, 0.6, 1); Particles.burst(this.tmp, 30, 'spark');
    } else if (type === 'FLARE') {
      this.stun = Math.max(this.stun, 2.6); Act3.flareAt(h.pos);
    } else if (type === 'THUMPER') {
      // shoved back a couple of metres, winded
      const l = Math.hypot(d[0], d[2]) || 1;
      V3.set(this.tmp, C.pos[0] + d[0] / l * 2.4, 0, C.pos[2] + d[2] / l * 2.4);
      if (Enemies.clearLine(V3.set(this.tmp2, C.pos[0], 0.6, C.pos[2]), V3.set(this.tmp3, this.tmp[0], 0.6, this.tmp[2]))) { C.pos[0] = this.tmp[0]; C.pos[2] = this.tmp[2]; C.pathLen = 0; }
      this.stun = Math.max(this.stun, 1.4);
    } else if (this.stun > 0 && onScreen) {
      // a hand straight into his screen while he is down
      this.crack();
    } else this.stun = Math.max(this.stun, 0.35);
    if (this.stun > 0) this.sub = 'STUN';
    return true;
  },
  crack() {
    const C = this.C;
    this.cracks++; this.crackFx = 0.6;
    V3.set(this.tmp, C.pos[0], 1.9, C.pos[2]); Particles.burst(this.tmp, 20, 'debris'); sfx('screenCrack', this.tmp); Player.addTrauma(0.3);
    if (this.cracks >= 3) {
      this.defeated = true; this.phase = 'DOWN'; C.mode = 'DOWN'; this.stun = 0; Game.chaseActive = false;
      Particles.burst(this.tmp, 40, 'spark'); Lights.pulse(this.tmp, 1, 1, 1, 10, 8, 0.4, 1); sfx('bossDown', C.pos);
      Dialogue.clear(); this.say('down', 0);
      Dialogue.say('THIMBLE', 'He\'s down! He\'s DOWN! The lift, Bud - go, go, go!');
      GrabPack.showHint('HARLAN IS DOWN - get to the lift!');
    } else this.say('crack', this.cracks - 1);
  },

  // ---------------------------------------------------------------- drawing
  visible() {
    if (this.puppet) return true;
    if (this.away) return false;
    const p = this.phase;
    return p === 'ALLY' || p === 'BETRAY' || p === 'HUNT' || p === 'DOWN' || (p === 'WATCH' && this.watchOn);
  },
  submit(vis) {
    const C = this.C;
    if (!C || !this.ready()) return;
    // the power lever by the cradle (the Core Vault), whether or not he is at it
    if (vis[10] && Game.stage === 9) this.drawLever();
    if (!this.visible() || !vis[C.sector] || V3.dist(C.pos, Player.body.pos) > 70) return;
    const A = Models.get('wanderer');
    this.pose(C, A);
    const m = this.m, c = Math.cos(C.yaw), s = Math.sin(C.yaw);
    m[0] = c; m[1] = 0; m[2] = -s; m[3] = 0; m[4] = 0; m[5] = 1; m[6] = 0; m[7] = 0; m[8] = s; m[9] = 0; m[10] = c; m[11] = 0; m[12] = C.pos[0]; m[13] = C.pos[1]; m[14] = C.pos[2]; m[15] = 1;
    if (!AssetQueue.push(A, m, true)) return;
    // his face: on the TV's own glass (cut out of the model, self-lit - Models.splitScreen), else a card on it
    const glass = Models.screenOn(A) ? A.screenMat : null;
    const f = glass ? { tint: [1, 1, 1, 0], emis: [0, 0, 0] } : Models.harlanFace(C, A.rig, m);
    if (!f) return;
    // his face: red while he runs at you, guttering while stunned, darker with every crack, dead when down
    const t = Game.time;
    if (this.phase === 'DOWN') { f.tint[0] = f.tint[1] = f.tint[2] = 0.04; }
    else if (this.flick > 0) { const k = Math.sin(t * 47) * Math.sin(t * 13) > 0 ? 0.15 : 1.25; f.tint[0] = f.tint[1] = f.tint[2] = k; f.emis[0] = f.emis[1] = f.emis[2] = k > 1 ? 0.35 : 0; }
    else if (this.phase === 'HUNT') {
      const dim = 1 - this.cracks * 0.22, flick = this.stun > 0 ? (Math.sin(t * 40) > 0 ? 0.25 : 0.9) : 1;
      const red = this.sub === 'CHASE' || this.grabT > 0;
      f.tint[0] = (red ? 1.7 : 1) * dim * flick; f.tint[1] = (red ? 0.25 : 1) * dim * flick; f.tint[2] = (red ? 0.22 : 1) * dim * flick;
      if (red) { f.emis[0] = 0.5 + 0.2 * Math.sin(t * 17); f.emis[1] = 0.02; f.emis[2] = 0.02; }
      if (this.crackFx > 0) { f.emis[0] = f.emis[1] = f.emis[2] = this.crackFx; }
    }
    // (on the glass: the same tint and glow, through its material)
    if (glass) { for (let k = 0; k < 3; k++) { glass.baseColor[k] = f.tint[k]; glass.emissive[k] = f.emis[k]; } }
  },
  drawLever() {
    const R = RenderQueue, fx = Math.sin(Math.atan2(3.4, 3.6)), fz = -Math.cos(Math.atan2(3.4, 3.6));
    const px = HB_LEVER[0] + fx * 0.62, pz = HB_LEVER[2] + fz * 0.62, yaw = Math.atan2(-fx, -fz);
    R.trs('box', MAT.steel, px, 0.47, pz, yaw, 0, 0, 0.42, 0.94, 0.34);
    R.trs('box', MAT.hazard, px, 0.96, pz, yaw, 0, 0, 0.46, 0.04, 0.38, false);
    // the handle: up and leaning away toward the cradle until it is pulled, then down toward him
    const pulled = Act3.betrayal >= BETRAY_T.thunk || (Act3.betrayal < 0 && this.betrayed);
    const a = pulled ? 0.9 : -0.75;
    V3.set(this.tmp, px, 0.98, pz);
    V3.set(this.tmp2, px - fx * Math.sin(a) * 0.55, 0.98 + Math.cos(a) * 0.55, pz - fz * Math.sin(a) * 0.55);
    R.seg('cylLow', MAT.steel, this.tmp, this.tmp2, 0.025, false);
    const k = R.trs('sphereLow', MAT.paint, this.tmp2[0], this.tmp2[1], this.tmp2[2], 0, 0, 0, 0.06, 0.06, 0.06, false);
    if (k) { k.tint[0] = 1.2; k.tint[1] = 0.15; k.tint[2] = 0.1; }
  },
  // his pose: Models' walk cycle, with his own extras - pointing the way, the lever, running, the grab, down
  pose(C, A) {
    const rig = A.rig, M = Models, t = Game.time, ph = C.ph, mv = Math.min(1, C.speed / 1.4), run = C.run;
    const tw = C.twitch > 0 ? Math.sin(t * 60) * 0.25 : 0, sw = Math.sin(ph), cw = Math.cos(ph), breathe = Math.sin(t * 1.3) * 0.02;
    const H = rig.H, dn = C.down;
    M.setBone(rig, 0, -1, -0.12 * run - dn * 0.35, sw * 0.08 * mv, 0, 0, Math.abs(cw) * 0.03 * H * mv - dn * H * 0.24, 0);
    M.setBone(rig, 1, 0, -0.08 - 0.28 * run + breathe - dn * 0.55 - C.lunge * 0.2, -sw * 0.12 * mv, 0);
    M.setBone(rig, 2, 1, 0.05 + tw * 0.4 + dn * 0.7 + (run > 0.5 ? -0.2 : 0), C.head, Math.sin(t * 0.7) * 0.12 + tw + dn * 0.3);
    const legA = 0.42 + 0.4 * run;
    for (let sd = 0; sd < 2; sd++) {
      const s = sd ? -1 : 1;
      M.setBone(rig, 3 + sd * 2, 0, sw * s * legA * mv + dn * 1.35, 0, 0);
      M.setBone(rig, 4 + sd * 2, 3 + sd * 2, -Math.max(0, -Math.sin(ph + (sd ? Math.PI : 0) + 0.6)) * (0.9 + run * 0.5) * mv - dn * 2.0, 0, 0);
    }
    for (let sd = 0; sd < 2; sd++) {
      const s = sd ? -1 : 1, swing = -sw * s * (0.35 + 0.55 * run) * mv;
      const extra = sd === 0 ? C.point * 1.35 + C.leverArm : 0;
      M.setBone(rig, 7 + sd * 2, 1, swing + C.lunge * 1.4 + extra + dn * 0.2 + Math.sin(t * 0.9 + sd) * 0.03, 0, s * (0.04 + C.lunge * 0.3));
      M.setBone(rig, 8 + sd * 2, 7 + sd * 2, 0.25 + mv * 0.2 + run * 0.7 + C.lunge * 0.3 - (sd === 0 ? C.point * 0.2 : 0), 0, 0);
    }
    M.skin(A);
  }
};

Object.assign(SFX, {
  // his running steps: a heavy boot and the rattle of the steel frame under the coat
  harlanRun(t, pos) {
    const out = Audio.dest(pos, 'sfx', 3, 1.2);
    Audio.tone(t, 'sine', 90, 40, 0.18, 0.45, out); Audio.noise(t, 0.06, 0.2, 500, 'lowpass', out);
    Audio.noise(t + 0.03, 0.12, 0.08, 3200, 'bandpass', out, 6);
  },
  // the chase cue: the screen's speaker blown out - a static scream with a falling whine
  harlanScreech(t, pos) {
    const out = Audio.dest(pos, 'sfx', 3, 1.4);
    Audio.noise(t, 0.9, 0.35, 2400, 'bandpass', out, 1.5);
    Audio.tone(t, 'sawtooth', 1800, 300, 0.9, 0.12, out, 0.6);
    Audio.tone(t + 0.05, 'square', 60, 45, 0.7, 0.08, out);
  },
  // the glass of his screen splitting
  screenCrack(t, pos) {
    const out = Audio.dest(pos, 'sfx', 3, 1.3);
    Audio.noise(t, 0.05, 0.5, 5000, 'highpass', out); Audio.noise(t + 0.02, 0.3, 0.25, 2600, 'bandpass', out, 3);
    Audio.tone(t, 'triangle', 3200, 900, 0.25, 0.1, out);
  }
});
