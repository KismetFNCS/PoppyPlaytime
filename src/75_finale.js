// =====================================================================================
// THE FINALE, from the crash of the Sunnyside Express to the credits. Everything after the train.
//   THE CORE (st 10-19, sector 4)
//     10 COMING ROUND: the wagon went through the wall. Lovey and Hugsley hold the tunnel up; Posie wants you to climb.
//     11 THE FLOOR: the reactor is coming apart. Get to the east stair.
//     12 HE COMES UP: the floor bursts and he climbs out of it, half his mask gone and the white skull bare.
//     13 THE CLIMB: four flights with him behind you. A girder comes down across the third (pull it clear).
//     14 THE PLATFORM: nowhere left to go. 15 HE HAS YOU: over the rail, into the light, and up by the coat.
//     16 THREE DOSES: aim at the mask, the open chest, and a joint you choose. A dose only takes while his eye is
//        running wild. 17 HE STOPS. 18 OVER THE RAIL: he takes you with him, down past the core, through the glass.
//   SUNNYSIDE HOME (st 20-25, sector 5)
//     20 THE FALL out of the broken dome, 21 THE COURTYARD: Oliver crawls out of the wreck. 22 THE WAY OUT: Posie
//     drags you while the factory comes down. 23 WAKING UP: the spring bed, the yellow suit, the hand mirror.
//     24 THE MIRROR ON THE WALL: walk to it. 25 all of them behind you. Black. The credits.
// Checkpoints remember how far it got (Game.checkpoint.flags.ending): 1 the foot of the climb, 2 the platform,
// 3 the fall, 4 waking up. The fires, the cracked glass and the suit are in
// 76_finaleart.js, the scenes of Sunnyside Home (20-25) in 77_finalehome.js.
// =====================================================================================
const FIN = {
  lie: [1.9, -289.2], wreck: [10.6, -290.4], hole: -290.4,   // where you lie; where the engine came through the east wall (x 8)
  burst: [-4.6, -281.2],                                    // where he comes up through the floor
  pit: [-16, -301.6],                                       // the hole burnt through the floor under the platform's south side
  // his way (and yours) up the east stair and along the high walkway: x, height, z
  path: [[-4.6, 0, -281.2], [6.6, 0, -268.7], [6.6, 0, -270], [6.6, 6, -280], [6.6, 6, -283], [4.4, 6, -283], [4.4, 6, -280], [4.4, 12, -270], [4.4, 12, -268], [6.6, 12, -268], [6.6, 12, -270],
    [6.6, 18, -280], [6.6, 18, -283], [4.4, 18, -283], [4.4, 18, -280], [4.4, 24, -270], [4.4, 24, -265.2], [-16, 24, -265.2], [-16, 24, -287]],
  girder: [5.35, 7.8, 12, -270.1],                          // x0, x1, its landing, z: across the foot of the third flight
  pulls: 4,
  stand: [-16, 25.66, -289.35],                             // your eyes on the platform when you turn round
  held: [-16, 27.0, -288.5], him: [-16, 24, -293.9],        // your eyes in his grip, out at the end of his arms, and where he stands: all of him is in front of you
  fires4: [[-1.2, 0, -291.5, 1.5], [-8.6, 0, -303.2, 1.8], [4.6, 0, -298.4, 1.3], [-22.4, 0, -279.4, 1.6], [-27.6, 0, -294.0, 1.9], [0.6, 0, -273.4, 1.1], [-12.6, 0, -276.2, 1.5]],
  // Sunnyside: where you land, the wreck of him, and where Posie drags you
  land: [-15, -377.9], hulk: [-15.4, -1.6, -372.4], drag: [-20, -382.0]
};

const Ending = {
  st: 0, t: 0, t0: 0, b: '', bt: 0, want: 0, q: null, qi: 0, q0: false, qt: 0, prompt: '', said: {},
  hs: 0, ps: 0, pi: 0, seg: 0, lens: null, gird: 0, gk: 0, gfall: 0, gout: 0, gkick: 0, fell: 0, dose: 0, ax: 0, ay: 0, cyc: 0, fly: -1, sink: 0, grip: 0, joint: null, aimed: false, boomT: 2, idle: 0, fo: 0,
  a: V3.create(), c: V3.create(), d: V3.create(), e: V3.create(), f: V3.create(), g: V3.create(), look: V3.create(), e0: V3.create(), tg: V3.create(), v: V3.create(),

  active() { return this.st > 0; },
  // (while a scene has you; the climb, the run to the stair and the walk to the mirror are yours)
  holding() { const s = this.st; return (s === 13 && Climb.holding()) || s === 10 || s === 12 || (s >= 15 && s <= 23) || s === 25; },
  suited() { return this.st >= 23; },
  flag() { return this.want; },
  // what a checkpoint made during the ending keeps of everything before it
  mark(f, stage) { f.ending = stage === 4 || stage === 5 ? this.want : 0; if (!f.ending) return; f.host = 1; f.morsel = 0; if (stage === 4) f.reactor = 3; else { f.cages = 2; f.escape = 4; } },

  // ---------------------------------------------------------------- build (Layouts.L4 and L5 call these)
  build4(L, S) {
    const [x0, x1, y, z] = FIN.girder;
    this.gcol = Physics.addBox(x0, y, z - 0.35, x1, y + 2.2, z + 0.35, LAYER.WORLD_STATIC, SURFACE.METAL, -1, true, S); this.gcol.enabled = false;
    // the light of the fires on the floor and of the pit, out until then
    this.fl4 = [[-6, 2.2, -297, 14], [2.5, 2.0, -295, 11], [-24, 2.4, -287, 14], [-8, 2.0, -277, 12], [FIN.pit[0], 1.2, FIN.pit[1], 18]].map(([x, h, q, r]) => L.light(S, x, h, q, [1.0, 0.45, 0.14], 0, r, 1, 'none', 0.35));
  },
  build5(L, S) {
    this.fl5 = [[-25.2, 2.6, -357.2, 13], [-4.8, 2.6, -357.2, 13], [-15, 18.5, -366, 26], [-9.5, 1.6, -374.5, 10], [-21.5, 1.6, -370.5, 10]].map(([x, h, q, r]) => L.light(S, x, h, q, [1.0, 0.47, 0.16], 0, r, 1, 'none', 0.35));
    FinaleArt.build5(L, S);
  },

  // ---------------------------------------------------------------- state
  reset() {
    this.st = 0; this.t = this.t0 = 0; this.b = ''; this.bt = 0; this.want = 0; this.q = null; this.prompt = ''; this.said = {}; this.hs = this.ps = 0; this.pi = this.seg = 0;
    this.gird = 0; this.gk = 0; this.gfall = 0; this.gout = 0; this.gkick = 0; this.fell = 0; this.dose = 0; this.ax = this.ay = 0; this.cyc = 0; this.fly = -1; this.sink = 0; this.grip = 0; this.joint = null; this.boomT = 2; this.idle = 0; this.fo = 0; this.burst = 0; this.dead = 0;
    if (this.gcol) this.gcol.enabled = false; Climb.reset(); Climb.sit = false; Climb.f0 = null; this.cover = 0; this.sag = 0; this.base = null; FinaleArt.belly = null;
    for (const l of (this.fl4 || []).concat(this.fl5 || [])) l.base = 0;
    this.alarm(0); FinaleArt.reset(); Lens.clear();
    document.body.classList.remove('suited');
  },
  // the lamps of the level turn red and unsteady (and back again: 0)
  alarm(S) {
    if (this.red) { for (const [l, c, b] of this.red) { V3.copy(l.color, c); l.base = b; } this.red = null; }
    if (!S) return;
    const mine = (this.fl4 || []).concat(this.fl5 || []); this.red = [];
    for (const l of Level.lightEntities) if (l.sector === S && !mine.includes(l)) { this.red.push([l, V3.copy(V3.create(), l.color), l.base]); const g = 0.3 + 0.16 * l.color[1]; V3.set(l.color, 1.0, g, g * 0.55); l.base *= 0.8; }
  },
  // the crash is over (68_express.js calls this from its black screen)
  begin() { this.goto(1); },
  // on to checkpoint v: save it, and come back in at it (everything of the level before is put away by that)
  goto(v) {
    const st = v <= 2 || v >= 5 ? 4 : 5; Dialogue.clear(true); this.want = v; Game.stage = st; Game.saveCheckpoint(st); Game.restoreCheckpoint();
    Streaming.update(Player.body.pos);
  },
  restore() {
    const v = (Game.checkpoint.flags && Game.checkpoint.flags.ending) | 0; this.reset();
    const core = v <= 2 || v >= 5; if (!v || core !== (Game.stage === 4)) return;
    this.want = v; const at = (x, y, z, yaw) => { V3.set(this.a, x, y, z); Player.reset(this.a, yaw); };
    HarlanHost.neg = true; HarlanHost.spent = true; LeftHand.formula = core ? 3 : 0; this.load = core ? 3 : 0;
    Escape.pos = 4; Escape.sh = 1;
    if (core) {
      this.alarm(4); this.fl4.forEach((l, i) => { l.base = i === 4 ? 0 : 2.6; });
      Escape.put(Escape.hugP, 6.6, -292.2, -Math.PI / 2); Escape.put(Escape.lovP, 6.6, -288.5, -Math.PI / 2);
      if (v === 1) { this.go(10); at(FIN.lie[0], 0, FIN.lie[1], -Math.PI / 2); } else if (v === 2) { at(...Climb.CORNER, 0); this.go(14); this.burst = 1; Climb.from(5); Climb.sit = true; }
      else { at(4.6, v === 5 ? 0 : 12.02, v === 5 ? -274.6 : -268, 0); LowerLab.proto(-0.5, 0, -277, -Math.PI / 2); Ruin.reset(); this.burst = 1; this.chase(); if (v === 6) Climb.from(2); this.want = v; }
    } else {
      Player.flashOn = false; this.alarm(5); this.fl5.forEach(l => { l.base = v === 3 ? 3.0 : 0; });
      if (v === 3) { this.go(20); at(FIN.land[0], 0, FIN.land[1], Math.PI); } else { this.alarm(0); this.go(23); at(-23.9, 0, -387.2, -Math.PI / 2); }
    }
  },
  go(st) { this.st = st; if (st === 14) this.saved2 = false; this.t = this.t0 = 0; this.b = ''; this.bt = 0; this.q = null; this.prompt = ''; },
  beat(b) { this.b = b; this.bt = 0; },
  at(s) { return this.t0 < s && this.t >= s; },
  run(steps) { this.q = steps; this.qi = 0; this.q0 = false; this.qt = 0; },
  tickQ(dt) {
    const s = this.q && this.q[this.qi]; if (!s) { this.q = null; return; }
    if (!this.q0) { this.q0 = true; this.qt = 0; if (s.b) this.beat(s.b); if (s.fn) s.fn.call(this); if (s.say) for (const [w, l] of s.say) Dialogue.say(w, l, DLG_FORCE); }
    this.qt += dt;
    if (s.until ? !(s.until.call(this) || this.qt > (s.max || 20)) : (s.say && Dialogue.busy()) || (s.wait && this.qt < s.wait)) return;
    this.qi++; this.q0 = false;
  },
  bark(id, who, line) { if (this.said[id]) return; this.said[id] = true; Dialogue.say(who, line, DLG_WALK); },
  objective() {
    const s = this.st;
    UI.setObjective(s === 11 ? 'THE CORE. It is coming apart. Climb the EAST STAIR to the platform over the core: make him follow you.'
      : s === 13 ? (Climb.ph === 1 || Climb.ph === 3 ? 'THE STAIRS ARE GONE. Fire a hand at the MAGNET PLATE over the next landing.' : Climb.ph === 2 && this.gird === 1 ? 'PULL THE GIRDER CLEAR.' : Climb.ph === 4 ? 'ALONG THE HIGH WALKWAY.' : 'CLIMB. Keep off the places that glow.') : s === 14 ? 'THE LAST PLATE. Over the platform, across the gap.' : s === 24 ? 'You can stand. The mirror is on the far wall.' : '');
  },
  // black, for as long as it is asked for each frame (Game lets go of it by itself afterwards)
  black(k, dt) { Game.fadeIn = Math.max(Game.fadeIn, Math.min(1, k) + dt * 1.6); },
  // your own eyes, held by the scene: at (x, y, z), turning toward look by k
  pov(x, y, z, look, k, roll) {
    V3.set(Cine.eye, x, y, z); V3.copy(Cine.focus, look); Cine.S = null; Cine.moveDur = 0; Cine.track = null; if (!Cine.on || Cine.w < 1) { Cine.fov = 0; Cine.keySide = 0; Cine.hand = 1; Cine.setLight(0.8, 0.6); }
    Cine.on = true; Cine.w = 1; Cine.wTarget = 1;
    const [yw, p] = Cine.aim(Cine.eye, look); Cine.yaw += wrapAngle(yw - Cine.yaw) * k; Cine.pitch += (p - Cine.pitch) * k; Cine.roll = roll || 0;
  },
  quake(k) { Player.addTrauma(k); Cine.shake = Math.max(Cine.shake, k * 1.6); },
  // the reactor letting go somewhere: a flash, sparks, a chunk of floor thrown up, the building jumping
  boom(x, y, z, k) {
    const p = V3.set(this.g, x, y + 0.2, z), d = V3.dist(p, Player.cam.eye); k = k || 1;
    sfx('blast', p); Lights.pulse(p, 1, 0.55, 0.2, 12 * k, 9 * k, 0.7, 0); Particles.burst(p, Math.round(26 * k), 'spark'); Particles.burst(p, Math.round(12 * k), 'debris'); Particles.burst(p, Math.round(12 * k), 'flame'); Particles.burst(p, 8, 'steam');
    FinaleArt.blast(x, y, z, k); this.quake(clamp(0.55 * k - d * 0.018, 0.08, 0.6));
  },
  rumble(dt, S) {
    this.boomT -= dt; if (this.boomT > 0) return;
    this.boomT = 1.6 + gameRng() * 2.6; const b = Player.body.pos;
    if (S === 4) { const a = gameRng() * 6.28, r = 7 + gameRng() * 9, x = clamp(b[0] + Math.cos(a) * r, -38, 6), z = clamp(b[2] + Math.sin(a) * r, -318, -264); this.boom(x, b[1] > 3 && gameRng() < 0.5 ? b[1] - 3 : 0, z, 0.7 + gameRng() * 0.5); if (gameRng() < 0.4) sfx('klaxon', V3.set(this.a, -16, 12, -291)); }
  },

  // ---------------------------------------------------------------- update
  update(dt) {
    if (!this.st) return;
    this.t0 = this.t; this.t += dt; this.bt += dt; this.prompt = '';
    if (LeftHand.formula !== this.load) LeftHand.formula = this.load;
    FinaleArt.tick(dt);
    const f = this['s' + this.st]; if (f) f.call(this, dt, this.t);
    if (this.q) this.tickQ(dt);
  },

  // ---- 10: coming round on the floor of the Core
  s10(dt, t) {
    const E = Player.cam.eye, [lx, lz] = FIN.lie, L = this.look, at = s => this.at(s), H = Escape.hugP, V = Escape.lovP;
    if (at(0.02) || (!this.q && !this.b)) {
      this.run([
        { b: 'dark', wait: 2.8 },
        { b: 'wake', wait: 1.4 },
        { say: [['MARIGOLD', 'Rich? Rich. Open your eyes. We\'re up. We\'re in the Core.']], wait: 0.6 },
        { b: 'rise', say: [['MARIGOLD', 'Lovey and Hugsley have the tunnel. If they let go of it, the only way out comes down with it. They can\'t come with us.']], wait: 3.2 },
        { b: 'voice', say: [['SPOOLWRIGHT', '(every voice, over the speakers) You came BACK. Everybody who ever got out of here did one clever thing, Loveitz. They kept going.']], wait: 1 },
        { b: 'plan', say: [['MARIGOLD', 'Harlan\'s three doses. They only bite while he\'s coming apart, when that eye of his runs wild. So we have to be close. Very close.'],
          ['MARIGOLD', 'The platform, right up over the core. He\'ll follow you. He never could let anybody leave a room.']] },
        { fn() { this.free(); } }
      ]);
    }
    if (at(0.3)) sfx('collapse', E); if (at(1.1) || at(2.1)) sfx('heartbeat', E); if (at(1.6)) sfx('earRing', E); if (at(2.4)) sfx('metalCrush', V3.set(this.a, 8, 2, FIN.hole));
    const strain = Math.sin(t * 5.3) * 0.03 + Math.sin(t * 13) * 0.012; H.lean = 0.34 + strain; V.lean = 0.3 - strain; H.shake = V.shake = 0.9; H.look = V.look = this.b === 'rise' || this.b === 'plan' ? E : null;
    if (at(4.4) || at(9.6) || at(16)) { sfx(at(9.6) ? 'loveyGrowl' : 'creak', V3.set(this.a, 6.8, 2.6, FIN.hole)); Particles.burst(V3.set(this.a, 7.4, 3.6, FIN.hole + 0.8), 12, 'debris'); }
    if (at(6.4) || at(12.2) || at(19.0)) { const k = at(6.4) ? 0 : at(12.2) ? 1 : 2; this.boom([-8, -2, -14][k], 0, [-300, -274, -276][k], 0.9); }
    const b = this.b, k = this.bt;
    if (b === 'dark') { this.black(1, dt); this.pov(lx, 0.24, lz, V3.set(L, lx + 0.55, 0.72, lz - 0.55), 1, 0.7); return; }
    if (b === 'wake') {
      this.black(1 - k / 1.6, dt); const s = smoothstep(0, 5, k);
      this.pov(lx, 0.24 + 0.05 * s, lz, V3.set(L, lx + 0.55, 0.72, lz - 0.55), 1, 0.62 - 0.2 * s + Math.sin(k * 1.3) * 0.03); Cine.fov = 64; Cine.setLight(0.42, 0.9, [1, 0.84, 0.68], [1, 0.45, 0.16], 1);
    } else if (b === 'rise') {
      const s = smoothstep(0.1, 2.2, k); this.pov(lx - 0.5 * s, 0.29 + 1.37 * s + Math.sin(s * Math.PI) * 0.06, lz - 0.6 * s, V3.set(L, 6.9, 1.9, FIN.hole + 0.1), Math.min(1, dt * 3.2), 0.42 * (1 - s) + Math.sin(k * 2.1) * 0.03 * (1 - s)); Cine.fov = 72;
    } else if (b === 'voice') this.pov(lx - 0.5, 1.66, lz - 0.6, V3.set(L, -16, 13 + Math.min(6, k * 1.2), -291), Math.min(1, dt * 2.4));
    else if (b === 'plan') this.pov(lx - 0.5, 1.66, lz - 0.6, k < 7 ? V3.set(L, 4.6, 3.5, -273) : V3.set(L, -12, 25, -282), Math.min(1, dt * 1.8));
  },
  free() {
    this.go(11); V3.set(this.a, FIN.lie[0] - 0.5, 0, FIN.lie[1] - 0.6); V3.copy(Player.body.pos, this.a); Player.yaw = Cine.on ? Cine.yaw : 2.6; Player.pitch = 0; Player.updateCamera(0);
    Dialogue.clear(true); Cine.release(0.5); Game.fadeIn = 0; this.objective(); this.boomT = 0.6;
  },

  // ---- 11: across the floor to the stair
  s11(dt, t) {
    const b = Player.body.pos; this.rumble(dt, 4); this.strain(t);
    if (t > 9) this.bark('stairs', 'MARIGOLD', 'The stairs, Rich! The east side, behind you, by the wall!');
    if ((b[2] > -276.5 && b[0] > 1) || (b[2] > -272.5) || t > 32 || b[1] > 0.6) { this.go(12); }
  },
  strain(t) { const H = Escape.hugP, V = Escape.lovP, s = Math.sin(t * 5.3) * 0.03; H.lean = 0.34 + s; V.lean = 0.3 - s; H.shake = V.shake = 0.9; H.look = V.look = null; },

  // ---- 12: he comes up through the floor
  s12(dt, t) {
    const M = Monster, [bx, bz] = FIN.burst, P = Player.body.pos, at = s => this.at(s);
    if (!this.b) {
      this.beat('up'); this.burst = 0.01; GrabPack.reset(); V3.set(Player.body.vel, 0, 0, 0);
      // (wherever you were: when it is your turn again you stand at the foot of the stair, with him behind you)
      if (P[2] < -276.5 || P[2] > -266.5 || P[0] < 1) V3.set(P, 4.6, 0, -274.6);
      LowerLab.proto(bx, -7.4, bz, -2.3); Ruin.reset(); Ruin.eyeK = 1; M.hunch = 0.1; M.tuck = 0.8; M.yaw = Math.atan2(-(P[0] - bx), -(P[2] - bz));
      sfx('metalCrush', V3.set(this.a, bx, 0, bz));
      Cine.shot({ eye: [bx + 7.4, 0.75, bz + 7.0], look: [bx, 0.8, bz], eye2: [bx + 6.4, 0.6, bz + 6.2], look2: [bx, 4.3, bz], d: 2.4, wait: 0.8, fov: 66, hand: 1.6, key: 1.4, rim: 1.4, tint: [1, 0.62, 0.36] });
    }
    M.active = M.visible = true; M.bossHold = true;
    if (at(0.35)) { Particles.burst(V3.set(this.a, bx, 0.1, bz), 16, 'steam'); sfx('steamBurst', this.a); }
    if (at(0.8)) { this.burst = 1; this.boom(bx, 0, bz, 1.6); FinaleArt.plates(bx, bz); sfx('collapse', this.g); sfx('screech', this.g); }
    this.burst = t > 0.8 ? 1 : this.burst;
    // two hands on the edge, then the rest of him
    const u = smoothstep(1.0, 2.9, t); M.pos[1] = -7.4 + 7.4 * u; M.speed = 0; M.airborne = t < 2.6; M.lean = -0.3 * (1 - u); M.spineJerk = Math.sin(t * 17) * 0.5 * (1 - u) * (t > 1 ? 1 : 0);
    Ruin.eyeA = t * 7; Ruin.eyeK = 0.9; Ruin.wing = clamp(t - 1.8, 0, 1);
    const yw = M.yaw, cs = Math.cos(yw), sn = Math.sin(yw), edge = (o, x, y, z) => V3.set(o, bx + x * cs + z * sn, y, bz - x * sn + z * cs);
    if (t > 1.0 && t < 2.5) {
      const g = smoothstep(1.0, 1.3, t); M.ruinArms = { l: { w: edge(this.c, -1.45, 0.34 * g - 0.6 * (1 - g), -1.6), f: V3.set(this.d, -Math.sin(yw), -0.35, -Math.cos(yw)), u: [0, 1, 0], curl: 0.45, s: 1.0 }, r: { w: edge(this.e, 1.45, 0.34 * g - 0.6 * (1 - g), -1.6), f: V3.set(this.f, -Math.sin(yw), -0.35, -Math.cos(yw)), u: [0, 1, 0], curl: 0.45, s: 1.0 } };
      if (at(1.2)) { sfx('metalHit', M.pos); sfx('glassScrape', M.pos); this.quake(0.3); }
    } else M.ruinArms = null;
    if (at(1.9)) sfx('protoGrind', M.pos);
    // his face: half a mask, half a skull
    if (at(2.95)) {
      M.snapLegs(); M.airborne = false; sfx('scream', M.pos); this.quake(0.35);
      Dialogue.say('SPOOLWRIGHT', '(his own voice, screaming) You don\'t get to LEAVE me!', DLG_FORCE);
      const h = M.head, fw = (d, s, y) => o => V3.set(o, h[0] - sn * d + cs * s, h[1] + y, h[2] - cs * d - sn * s);
      Cine.shot({ eye: fw(3.7, -0.8, -0.9), look: fw(0, 0, -0.1), eye2: fw(2.7, -0.55, -0.45), look2: fw(0, 0, 0), d: 2.2, fov: 52, fov2: 44, hand: 2.4, key: 1.5, rim: 1.4, side: 1, tint: [1, 0.8, 0.62], rtint: [1, 0.42, 0.16] });
    }
    if (t > 2.95) { M.armReach = damp(M.armReach, 0.7, 4, dt); M.jaw = 0.9; M.headTilt = Math.sin(t * 9) * 0.3; }
    if (t > 5.3) { this.chase(); Game.saveCheckpoint(4); }
  },
  chase() {
    const M = Monster; this.go(13); this.want = 5; this.burst = 1; M.armReach = 0.4; const b = Player.body.pos; Climb.from(0);
    Player.yaw = Math.atan2(-(6.6 - b[0]), -(-272 - b[2])); Player.pitch = 0.1; Player.updateCamera(0); Cine.release(0.25); this.objective();
    Dialogue.say('MARIGOLD', 'Up! Up the stairs! Don\'t look at him!', DLG_WALK);
    sfx('klaxon', V3.set(this.a, 6, 4, -270)); this.boomT = 1.2;
  },

  // ---- 13: the climb (83_climb.js)
  s13(dt, t) { Climb.tick(dt, t); },
  // the girder: four good heaves at the end of it, and it goes over the side of the stair
  pull(dt, b) {
    if (this.gfall) { const g0 = this.gfall; this.gfall = Math.min(1, g0 + dt * 2.6); if (g0 < 1 && this.gfall === 1) { V3.set(this.a, 6.5, 12.3, FIN.girder[3]); sfx('metalCrush', this.a); Particles.burst(this.a, 20, 'spark'); Particles.burst(this.a, 10, 'debris'); this.quake(0.4); } }
    this.gkick = Math.max(0, this.gkick - dt * 3.2); if (this.gird === 2) this.gout = Math.min(3, this.gout + dt);
    if (this.gird !== 1 || this.gfall < 1) return;
    const [x0, x1, y, z] = FIN.girder; if (Math.hypot(b[2] - z, Math.max(0, x0 - b[0], b[0] - x1)) > 2.6 || Math.abs(b[1] - y) > 1.2) return;
    this.prompt = '[E] PULL THE GIRDER  ' + this.gk + ' / ' + FIN.pulls;
    if (!Input.justPressed.has('KeyE') && !Input.padJust(2) || this.gkick > 0.25) return;
    this.gk++; this.gkick = 1; V3.set(this.a, x0 + 0.6, y + 0.5, z); sfx('metalTap', this.a); sfx('grind', this.a); Particles.burst(this.a, 10, 'spark'); this.quake(0.16);
    if (this.gk >= FIN.pulls) { this.gird = 2; this.gout = 0.001; this.gcol.enabled = false; sfx('metalCrush', this.a); this.objective(); Dialogue.say('MARIGOLD', 'It\'s clear! Go, go, go!', DLG_WALK); }
    else if (this.gk === 2) this.bark('heave', 'MARIGOLD', 'It\'s moving! Again!');
  },
  fv: V3.create(),

  // ---- 14: the end of the walkway. He is on the wall, watching; one plate left
  top() { this.want = 2; this.go(14); for (const c of Climb.stop[2]) c.enabled = true; this.objective(); Climb.sit = false; Climb.f0 = null; if (!this.red) this.alarm(4); },
  s14(dt, t) {
    const b = Player.body.pos; this.boomT = 9; Climb.wall(dt, t); Renderer.post.fear = 0.2; this.fl4[4].base = 5;
    if (Climb.sit && !this.saved2) { this.saved2 = true; Game.saveCheckpoint(4); }
    if (this.at(2.6)) this.bark('walk', 'MARIGOLD', 'The walkway! He\'s taken the whole walkway!');
    if (this.at(6.4)) this.bark('sits', 'MARIGOLD', '...Rich. He\'s just sitting there. Why is he just sitting there?');
    if (this.at(11.5)) this.bark('lastp', 'MARIGOLD', 'One plate left, right over the platform. Go. Go now, before he moves!');
    // the last haul: you never get to the end of it
    const Z = Player.zip; if (Z && Z.to && Z.to[2] < -286) { if (!Climb.sit) { Climb.sit = true; Climb.wall(0, t); } if (Z.t > Z.dur * 0.3) { this.go(15); V3.copy(this.e0, Player.cam.eye); } }
    else if (b[1] < 20 && !Z) { V3.set(b, ...Climb.CORNER); V3.set(Player.body.vel, 0, 0, 0); }
  },

  // ---- 15: he takes you out of the air, and comes down on the platform with you in his hand
  s15(dt, t) {
    const M = Monster, W = FIN.him, H = FIN.held, L = this.look, at = s => this.at(s), e = this.e, C = Climb.SIT, B = this.base || (this.base = { p: V3.create(), phi: 0 }), LEAP = 0.55, CATCH = 1.45, LAND = 2.75;
    if (at(0.02) || !this.b) { this.beat('air'); Climb.sit = true; Player.zip = null; HandWork.haul = null; this.c15 = V3.create(-16.4, 26.6, -275.2); this.p15 = V3.create(); }
    M.active = M.visible = true; M.speed = 0; M.bossHold = true; M.lookAt = null; Climb.fall(dt); M.whole = t < CATCH; M.sizeTo = t < CATCH ? 0 : this.HOLD; if (at(CATCH)) this.dh = null; M.jaw = t < CATCH ? 1 : 0.3; Ruin.eyeA = -Math.PI / 2; Ruin.eyeK = t < CATCH ? 0.9 : 0.12; Ruin.wing = t < LAND ? 1 : 0.3;
    const off = (o, phi) => { const x = H[0] - W[0], z = H[2] - W[2], c = Math.cos(phi), s = Math.sin(phi); return V3.set(o, x * c + z * s, H[1] - W[1], -x * s + z * c); }, f0 = -Math.PI / 2 - Math.PI;
    if (at(0.12)) sfx('headSnap', M.head); if (at(LEAP - 0.1)) { sfx('screech', M.head); sfx('scream', M.head); } if (at(LEAP)) { M.perch = null; M.airborne = true; M.groundAt = () => -99; this.p15 = V3.copy(V3.create(), M.pos); Particles.burst(M.pos, 20, 'debris'); sfx('crash', M.pos); }
    if (at(0.8)) Dialogue.say('MARIGOLD', '(screaming) RICH! LOOK OUT!', DLG_FORCE);
    if (at(CATCH)) { sfx('grab', e); sfx('hurt'); sfx('protoStep', M.pos); this.quake(0.9); GrabPack.reset(); const P = Renderer.post; P.flash = 0.35; P.flashTint[0] = 1; P.flashTint[1] = 0.4; P.flashTint[2] = 0.3; Cine.setLight(1.2, 1.3, [0.82, 0.92, 1.0], [1, 0.45, 0.2]); }
    if (at(LAND)) { M.airborne = false; M.groundAt = () => 24; M.snapLegs(); sfx('protoStep', M.pos); sfx('crash', M.pos); this.quake(0.7); Particles.burst(M.pos, 24, 'spark'); Particles.burst(M.pos, 12, 'debris'); }
    const k1 = clamp((t - LEAP) / (CATCH - LEAP), 0, 1), k2 = clamp((t - CATCH) / (LAND - CATCH), 0, 1), O = this.c;
    if (t < LEAP) { Climb.wall(0, t); M.bow(-0.55, 0.9, dt, 6); }
    else if (t < CATCH) { off(O, f0); V3.sub(this.d, this.c15, O); V3.lerp(M.pos, this.p15, this.d, k1); M.pos[1] += Math.sin(k1 * Math.PI) * 2.2; M.yaw = -Math.PI / 2; M.lean = lerp(-0.5, -0.3, k1); M.hunch = 0.6; B.phi = f0; }
    else { const s = k2 * k2 * (3 - 2 * k2); off(O, f0); V3.sub(this.d, this.c15, O); V3.lerp(M.pos, this.d, W, s); M.pos[1] += Math.sin(k2 * Math.PI) * 1.6; B.phi = lerp(f0, -Math.PI * 2, s); M.yaw = Math.PI + B.phi; M.lean = lerp(-0.35, -0.1, s); M.hunch = lerp(0.6, 0.2, s); }
    M.tuck = 0.72; if (t >= LEAP) { V3.copy(B.p, M.pos); this.holdArms(t < CATCH ? smoothstep(CATCH - 0.5, CATCH, t) * 0.6 : 1); }
    // your eyes: still on the cable, round to the wall, and then wherever he takes you
    const sw = smoothstep(LAND + 0.1, LAND + 1.4, t); Ruin.head.own = t > LAND; Ruin.head.yaw = 0.06 * Math.sin(t * 1.3); Ruin.head.pitch = 0; Ruin.head.roll = 0.22 * smoothstep(LAND + 1.5, LAND + 3, t);
    if (t < CATCH) V3.lerp(e, this.e0, this.c15, 1 - (1 - t / CATCH) * (1 - t / CATCH)); else { off(O, B.phi); V3.add ? V3.add(e, M.pos, O) : V3.addScaled(e, M.pos, O, 1); }
    this.pov(e[0], e[1] + 0.02 * Math.sin(t * 2.3), e[2], V3.set(L, lerp(M.head[0], M.pos[0], sw), lerp(M.head[1] - 0.05, M.pos[1] + 2.75, sw), lerp(M.head[2], M.pos[2], sw)), Math.min(1, dt * (t < CATCH ? 11 : 9)), Math.sin(t * 9) * 0.07 * (t < LAND ? 1 : 0) * (1 - sw)); Cine.fov = lerp(78, 68, smoothstep(CATCH, LAND + 1, t)); if (t > CATCH && t < LAND) Cine.shake = Math.max(Cine.shake, 0.5);
    // what he says, and what she does
    if (at(LAND + 0.9)) this.run([
      { say: [['SPOOLWRIGHT', '(his own voice, very quiet) There. ...Now nobody has to go anywhere.']], wait: 1.4 },
      { say: [['MARIGOLD', 'I tried to tell you... but you didn\'t listen.']], wait: 0.7 },
      { say: [['MARIGOLD', 'Whatever Pop\'s secret was, it died with him.']], wait: 1.0 },
      { fn() { this.doses(); } }]);
    if (t > 32) this.doses();
  },
  // his size while he has you: small enough to be seen whole at the end of his arms
  HOLD: 1.24,
  // both his hands on you: one in your coat, one on your shoulder (dh: where he has moved you since)
  holdArms(k) {
    const M = Monster, H = FIN.held, A = this.ha || (this.ha = [0, 1].map(() => ({ w: V3.create(), f: V3.create(), u: V3.create(), curl: 0.6, s: 0.85 }))), sh = Math.sin(Game.time * 7) * 0.012;
    V3.set(A[0].w, H[0] + 0.3, H[1] - 0.66 + sh - (1 - k) * 0.5, H[2] - 0.72 - (1 - k) * 0.7); V3.set(A[0].f, -0.28, 0.2, 1); V3.set(A[0].u, 0.2, 1, -0.2); A[0].curl = 0.25 + 0.55 * k;
    V3.set(A[1].w, H[0] - 0.62, H[1] - 0.36 - sh - (1 - k) * 0.6, H[2] - 0.62 - (1 - k) * 0.8); V3.set(A[1].f, 0.1, 0.28, 1); V3.set(A[1].u, -0.5, 1, -0.2); A[1].curl = 0.2 + 0.6 * k;
    // (wherever he is standing, and however low he has sunk: this.base, this.sag)
    for (const q of A) { q.w[1] -= this.sag || 0; if (this.dh) V3.addScaled(q.w, q.w, this.dh, 1); }
    const B = this.base; if (B && (Math.abs(wrapAngle(B.phi)) > 0.001 || V3.dist(B.p, FIN.him) > 0.01)) { const c = Math.cos(B.phi), s = Math.sin(B.phi), W = FIN.him; for (const q of A) { const x = q.w[0] - W[0], y = q.w[1] - W[1], z = q.w[2] - W[2]; V3.set(q.w, B.p[0] + x * c + z * s, B.p[1] + y, B.p[2] - x * s + z * c); for (const v of [q.f, q.u]) { const a = v[0], d = v[2]; v[0] = a * c + d * s; v[2] = -a * s + d * c; } } }
    // the first dose: one hand goes to his face, and stays there
    const cv = this.cover || 0; if (cv > 0) { const q = A[1], h = M.head, n = Math.sin(Game.time * 23) * 0.03 * cv; V3.set(this.v, h[0] + 0.12 + n, h[1] - 0.28, h[2] + 0.62); V3.lerp(q.w, q.w, this.v, cv); V3.set(this.v, 0.1, 1, -0.5); V3.lerp(q.f, q.f, this.v, cv); V3.set(this.v, 0, 0.5, 1); V3.lerp(q.u, q.u, this.v, cv); q.curl = lerp(q.curl, 0.42, cv); }
    M.ruinArms = { l: A[0], r: A[1] };
  },

  // ---- 16: three doses. You can look about in his grip; each dose has to go in where you are looking
  doses() {
    this.go(16); this.base = null; this.dh = null; this.kick = 0; Monster.sizeTo = this.HOLD; this.cover = 0; this.sag = 0; Monster.whole = false; Monster.perch = null; this.dose = 0; this.load = 3; this.ax = this.ay = 0; this.cyc = 0; this.fly = -1; this.sink = 0; this.grip = 0; Cine.S = null; Monster.hideBody = false; Dialogue.clear(true);
    Dialogue.say('MARIGOLD', 'The mask! Wait till his eye runs wild, Rich, then put it in the mask!', DLG_FORCE);
  },
  WHERE: ['mask', 'belly', 'legL', 'legR'],
  // where a dose can go in, in the world
  place(k, o) {
    const M = Monster, got = (v, x, y, z) => (v[1] > 20 ? V3.copy(o, v) : M.bodyPoint(o, x, y, z));
    return k === 'mask' ? got(Ruin.eyeAt, 0.1, 2.3, -1.1) : k === 'belly' ? M.low(o, 0, 1.62, -0.42) : k === 'legL' || k === 'legR' ? (Ruin.legs[this.fore(k === 'legL' ? -1 : 1)] ? M.up(V3.lerp(o, Ruin.legs[this.fore(k === 'legL' ? -1 : 1)].h, Ruin.legs[this.fore(k === 'legL' ? -1 : 1)].k, 0.62)) : M.low(o, k === 'legL' ? -0.8 : 0.8, 1.5, -0.6)) : got(Ruin.joints[k], k === 'neck' ? 0 : k === 'hip' ? 0.36 : -0.7, k === 'neck' ? 2.3 : k === 'hip' ? 1.42 : 1.6, -0.5);
  },
  // the front leg on that side of him
  fore(s) { let b = 0, v = 9; Monster.legs.forEach((l, i) => { if ((l.hip[0] < 0 ? -1 : 1) === s && l.rest[2] < v) { v = l.rest[2]; b = i; } }); return b; },
  wild() { return this.cyc > 1.5; },
  s16(dt, t) {
    const M = Monster, H = FIN.held, W = FIN.him, D = this.dose, T = Game.time; let look = this.look;
    V3.set(M.pos, W[0], 24, W[2]); M.active = M.visible = true; M.bossHold = true; M.airborne = false; M.groundAt = () => 24; M.speed = 0; M.yaw = Math.PI + Math.sin(T * 0.9) * 0.03; this.holdArms(1);
    // he comes and goes: steady, then shaking to bits
    if (this.sink <= 0 && this.fly < 0) { this.cyc += dt; if (this.cyc > 3.3) this.cyc = 0; }
    const wild = this.wild() || this.sink > 0, wq = this.wq = damp(this.wq || 0, wild ? 1 : 0, 10, dt);
    if (wild && !this.was) { sfx('staticBurst', M.head); sfx('protoClicks', M.head); Particles.burst(Ruin.joints.neck[1] > 20 ? Ruin.joints.neck : M.head, 10, 'spark'); } this.was = wild;
    Ruin.eyeA = wild ? T * 23 : -Math.PI / 2 + Math.sin(T) * 0.2; Ruin.eyeK = 0.1 + 0.9 * wq; M.lean = damp(M.lean, -0.1 + 0.04 * wq - 0.1 * this.kick, 6, dt); M.hunch = damp(M.hunch, 0.2 + 0.25 * this.kick, 6, dt); M.tuck = 0.72; M.spineJerk = wq * Math.sin(T * 31) * 0.35 + this.kick * Math.sin(T * 40); M.jaw = 0.25 + wq * 0.6; Ruin.wing = wq; M.shrug = wq * Math.sin(T * 27) * 0.4;
    if (gameRng() < dt * 9 * wq) { const j = [Ruin.joints.neck, Ruin.joints.elbow, Ruin.brainAt][Math.floor(gameRng() * 3)]; if (j[1] > 20) { Particles.burst(j, 5, 'spark'); Lights.pulse(j, 1, 0.5, 0.15, 5, 3, 0.15, 0); } }
    this.kick = Math.max(0, (this.kick || 0) - dt * 1.3); M.flinchAmt = this.kick * 0.5; Ruin.head.own = true; Ruin.head.yaw = Math.sin(T * 0.7) * 0.05 + Math.sin(T * 19) * 0.12 * wq + Math.sin(T * 13) * this.kick * 0.5; Ruin.head.pitch = 0.02 * Math.sin(T * 1.1) + this.kick * 0.6 + Math.sin(T * 24) * 0.06 * wq; Ruin.head.roll = 0.22 * (1 - wq) + Math.sin(T * 9) * 0.14 * wq + this.kick * 0.4;
    // your eyes
    const I = Input, key = (a, b) => (I.keys[a] ? 1 : 0) - (I.keys[b] ? 1 : 0), idle = !I.lookDX && !I.lookDY && !I.stick.x && !I.pad.rx;
    this.ax = clamp(this.ax - (I.lookDX || 0) * 0.0021 - dt * (key('KeyD', 'KeyA') + (I.stick.x || 0) + (I.pad.rx || 0)) * 0.8, -0.55, 0.55); this.ay = clamp(this.ay - (I.lookDY || 0) * 0.0021 + dt * (key('KeyW', 'KeyS') - (I.stick.y || 0) - (I.pad.ry || 0)) * 0.7, -1.05, 0.36); this.idle = idle ? this.idle + dt : 0;
    const e = this.e; V3.set(e, H[0] + Math.sin(T * 1.7) * 0.02, H[1] + Math.sin(T * 2.3) * 0.025, H[2] + 0.02 * Math.sin(T)); V3.set(look, -16, 26.75, W[2]);
    const [by, bp] = Cine.aim(e, look), sh = 0.012 + 0.02 * wq + this.kick * 0.05;
    // the place under your eye
    const names = D === 0 ? ['mask'] : D === 1 ? ['belly'] : ['legL', 'legR']; let best = 1e9, on = names[0];
    for (const n of names) { this.place(n, this.a); const [y, p] = Cine.aim(e, this.a), dy = wrapAngle(y - by - this.ax), dp = p - bp - this.ay, d = Math.hypot(dy, dp); if (d < best) { best = d; on = n; this.dy = dy; this.dp = dp; } }
    // (left alone, your eye finds it by itself)
    if (this.idle > 1.4 && best > 0.06) { this.ax += this.dy * Math.min(1, dt * 1.6); this.ay += this.dp * Math.min(1, dt * 1.6); }
    this.on = on; this.aimed = best < 0.2 || this.idle > 3; if (this.fly < 0 && this.sink <= 0) this.place(on, this.tg);
    V3.copy(Cine.eye, e); V3.copy(Cine.focus, M.head); if (!Cine.on || Cine.w < 1) Cine.setLight(1.2, 1.3, [0.82, 0.92, 1.0], [1, 0.45, 0.2]); Cine.on = true; Cine.w = 1; Cine.wTarget = 1; Cine.S = null; Cine.track = null; Cine.moveDur = 0; Cine.fov = 68;
    Cine.yaw = by + this.ax + Math.sin(T * 29) * sh * 0.4; Cine.pitch = bp + this.ay + Math.sin(T * 23) * sh * 0.5; Cine.roll = Math.sin(T * 1.1) * 0.03 + Math.sin(T * 17) * sh * 0.5;
    // squeezing, all the while
    this.grip += dt * (this.sink > 0 ? -1 : 1); this.grip = Math.max(0, this.grip); Renderer.post.fear = clamp((this.grip - 5) / 9, 0, 1); if (this.grip > 8 && Math.floor(this.grip) !== Math.floor(this.grip - dt)) { sfx('heartbeat', M.pos); this.quake(0.12); }
    if (this.at(5) && D === 0) Dialogue.say('MARIGOLD', 'Hold on! Hold on, wait for it... when it spins!', DLG_WALK);
    if (this.grip > 19 && !Admin.god) { sfx('boneCrack'); Drill.take(); return; }
    // the blue hand
    const press = (I.justPressed.has('KeyE') || I.mouseJust[0] || I.justPressed.has('KeyQ') || I.padJust(2) || I.padJust(6)) && t > 0.4;
    if (this.sink > 0) this.sinking(dt);
    else if (this.fly >= 0) { this.fly += dt / 0.15; if (this.fly >= 1) this.hit(); }
    else {
      const nm = { mask: 'HIS FACE', belly: 'HIS STOMACH', legL: 'HIS LEG', legR: 'HIS LEG' }[on];
      this.prompt = !this.aimed ? 'LOOK ' + (D ? 'DOWN ' : '') + 'AT ' + nm : this.wild() ? '[E] INJECT ' + nm : D === 2 ? nm + ' - WAIT FOR HIS EYE TO RUN WILD' : 'WAIT FOR HIS EYE TO RUN WILD';
      if (press) {
        if (!this.aimed) sfx('deny');
        else if (!this.wild()) { sfx('metalHit', M.pos); this.kick = 0.25; this.grip += 2.5; this.quake(0.25); GrabPack.showHint('He knocked it away. It only takes while his eye is running wild.'); }
        else { this.fly = 0; this.joint = on; sfx('tether', e); }
      }
    }
  },
  hit() {
    const D = this.dose, M = Monster; this.fly = -1; this.sink = 0.001; this.grip = 0; this.kick = 1; this.load = 2 - D; LeftHand.formula = this.load; if (D === 2) Ruin.joint = 'hip';
    sfx('stab', this.tg); sfx('gelPour', this.tg); sfx('monsterHurt', M.head); this.quake(0.45); Particles.burst(this.tg, 14, 'spark'); Lights.pulse(this.tg, 0.3, 1, 0.4, 7, 6, 0.8, 0);
    if (D === 0) Dialogue.say('SPOOLWRIGHT', '(every voice at once) What did you... what IS that? What did you PUT in me?', DLG_FORCE);
    else if (D === 1) { sfx('gelSquelch', this.tg); FinaleArt.gush(this.tg, true); Dialogue.say('SPOOLWRIGHT', '(his own voice, frightened) It\'s cold. Posie? Posie, it\'s cold.', DLG_FORCE); }
    else { sfx('scream', M.head); this.quake(0.6); }
  },
  sinking(dt) {
    const t0 = this.sink, t = (this.sink += dt), D = this.dose, M = Monster; if (D === 0) this.cover = smoothstep(0.25, 0.8, t); Ruin.veins[D] = Math.min(1, Ruin.veins[D] + dt / 1.3); if (gameRng() < dt * 14 && t < 1.4) Particles.burst(this.tg, 2, 'spark');
    if (t0 < 0.9 && t >= 0.9 && D < 2) { this.kick = Math.max(this.kick, 0.6); sfx('screech', M.head); }
    if (t > 2.2 && (D === 2 || !Dialogue.busy() || t > 7)) {
      this.sink = 0; this.dose++; this.cyc = 0; this.idle = 0;
      if (this.dose === 1) Dialogue.say('MARIGOLD', 'Again! Lower! Put it in his stomach!', DLG_FORCE);
      else if (this.dose === 2) Dialogue.say('MARIGOLD', 'One more. His legs, Rich. Take his legs out from under him. ...Please. Finish it.', DLG_FORCE);
      else this.stops();
    }
  },

  // ---- 17: he stops
  stops() { this.go(17); Dialogue.clear(true); Ruin.head.own = true; V3.copy(this.e0, Cine.eye); },
  s17(dt, t) {
    const M = Monster, T = Game.time, at = s => this.at(s), W = FIN.him, H = FIN.held; V3.set(M.pos, W[0], 24, W[2]); M.active = M.visible = true; M.groundAt = () => 24; this.cover = 1 - smoothstep(1.9, 2.7, t); this.sag = 1.15 * smoothstep(0.35, 0.95, t) + 0.05 * Math.sin(t * 2) * smoothstep(1, 2, t); if (at(0.9)) { sfx('protoStep', M.pos); sfx('crash', M.pos); this.quake(0.6); Particles.burst(M.pos, 16, 'debris'); } this.holdArms(1); Ruin.veins[2] = 1;
    // every joint of him lets go at once: the iris runs, the wiring spits, then the head drops back and hangs
    const run = 1 - smoothstep(1.4, 2.4, t), limp = smoothstep(2.1, 2.9, t), snap = smoothstep(6.3, 6.42, t), hd = limp * (1 - snap);
    Ruin.eyeA = T * (8 + 34 * run); Ruin.eyeK = snap ? 0.05 : 0.95 * run + 0.4 * limp; Ruin.dark = limp * 0.75 * (1 - snap); M.spineJerk = Math.sin(T * 43) * 0.6 * run + 0.5 * snap * (1 - smoothstep(6.4, 7, t)); M.shrug = Math.sin(T * 37) * 0.7 * run; Ruin.wing = run - 0.4 * hd;
    Ruin.head.yaw = Math.sin(T * 29) * 0.25 * run + 0.3 * hd; Ruin.head.pitch = 1.35 * hd + 0.03 * Math.sin(t * 2.4) * hd - 0.12 * snap; Ruin.head.roll = Math.sin(T * 33) * 0.3 * run + 0.5 * hd; M.jaw = 0.9 * run + 0.75 * hd + snap; M.lean = lerp(-0.1, -0.16, hd) - 0.22 * snap; M.hunch = 0.2 + 0.8 * smoothstep(0.35, 0.95, t);
    if (gameRng() < dt * 26 * run) { const j = [Ruin.joints.neck, Ruin.joints.elbow, Ruin.joints.hip, Ruin.brainAt][Math.floor(gameRng() * 4)]; if (j[1] > 20) { Particles.burst(j, 7, 'spark'); Lights.pulse(j, 1, 0.55, 0.2, 6, 4, 0.14, 0); if (gameRng() < 0.4) sfx('cableArc', j); } }
    if (at(0.1)) sfx('protoGrind', M.pos); if (at(1.3)) sfx('protoWindUp', M.pos); if (at(2.5)) { sfx('bossDown', M.pos); sfx('bells', M.head); } if (at(3.3)) sfx('tinSqueak', M.pos);
    if (at(3.9)) Dialogue.say('MARIGOLD', '...Oliver?', DLG_FORCE);
    if (at(6.3)) { sfx('headSnap', M.head); sfx('screech', M.head); this.quake(0.7); Dialogue.say('SPOOLWRIGHT', '(his own voice, right against your face) Then we ALL go home.', DLG_FORCE); Cine.setLight(1.4, 1.2, [1, 0.62, 0.3], [1, 0.4, 0.12]); }
    const e = this.e, sw = Math.sin(t * 1.3) * 0.03 * limp; V3.set(e, H[0] + sw, H[1] - this.sag - 0.16 * limp * (1 - snap) + 0.02 * Math.sin(T * 41) * run, H[2]);
    // and then he has pulled you right in, to his face
    const near = smoothstep(6.3, 6.62, t), D = this.dh || (this.dh = V3.create()); V3.copy(D, e); V3.set(this.v, M.head[0], M.head[1] - 0.1, M.head[2] + 1.5); V3.lerp(e, e, this.v, near); V3.sub(D, e, D); const far = (1 - near) * (1 - smoothstep(2.6, 4.4, t));
    this.pov(e[0], e[1], e[2], V3.set(this.look, M.head[0], M.head[1] - 0.04 - 1.3 * far, M.head[2]), Math.min(1, dt * (snap ? 14 : 3.4)), sw + Math.sin(T * 31) * 0.05 * run); Cine.fov = lerp(68, 50, smoothstep(3, 6.2, t)) + 10 * near - 4 * snap; Renderer.post.fear = 0.6 * run + 0.8 * snap;
    if (t > 7.9) { this.go(18); this.sag = this.cover = 0; this.dh = null; M.airborne = true; sfx('metalCrush', M.pos); this.quake(0.8); this.fv[1] = 3.4; }
  },

  // ---- 18: over the rail, and down past the core on your back with his face over yours
  s18(dt, t) {
    const M = Monster, at = s => this.at(s), T = Game.time; M.groundAt = null; M.airborne = true; M.active = M.visible = true; M.speed = 0;
    // one spring backward, then nothing under either of you
    const lift = smoothstep(0, 0.55, t); M.pos[2] = Math.max(FIN.pit[1], M.pos[2] - dt * (t < 0.8 ? 9.5 : 3.2)); this.fv[1] -= 15 * dt * (t < 0.12 ? 0 : 1); this.fv[1] = Math.max(-21, this.fv[1]); M.pos[1] += this.fv[1] * dt; M.lean = lerp(-0.35, -1.36, smoothstep(0.1, 1.15, t)); M.hunch = 0.6; M.yaw = Math.PI + 0.5 * smoothstep(0.6, 2.4, t);
    Ruin.eyeA = -Math.PI / 2; Ruin.eyeK = 0.08; Ruin.dark = 0; Ruin.head.own = true; Ruin.head.pitch = -1.38 * smoothstep(0.1, 1.15, t); Ruin.head.yaw = Math.sin(T * 7) * 0.06; Ruin.head.roll = Math.sin(T * 5) * 0.1; Ruin.wing = 1.2; M.jaw = 1;
    if (at(0.05)) sfx('crash', M.pos); if (at(0.5)) { sfx('scream', M.pos); Dialogue.say('MARIGOLD', '(screaming) RICH!', DLG_FORCE); } if (at(1.1)) this.boom(-11, clamp(M.pos[1] - 3, 2, 20), -296, 1.2);
    const e = this.e, hl = M.riseNow === undefined ? -0.5 : M.riseNow; M.bodyPoint(e, 0.05, 3.2 + hl, -1.95); M.bodyPoint(this.a, -0.3, 2.72 + hl, -1.5); M.bodyPoint(this.c, 0.42, 2.86 + hl, -1.5); M.bodyPoint(this.d, 0, 1.35, 0); M.bodyPoint(this.f, 0, 1.35, -1); V3.sub(this.f, this.f, this.d);
    const A = this.ha; if (A) { V3.copy(A[0].w, this.c); V3.copy(A[1].w, this.a); for (const q of A) { V3.copy(q.f, this.f); M.bodyPoint(q.u, 0, 2.35, 0); V3.sub(q.u, q.u, this.d); q.curl = 0.7; } M.ruinArms = { l: A[0], r: A[1] }; }
    this.pov(e[0], e[1], e[2], V3.copy(this.look, M.head), 1, Math.sin(t * 3.2) * 0.12 + t * 0.1); Cine.fov = lerp(62, 84, smoothstep(0.4, 2.2, t)); Cine.shake = Math.max(Cine.shake, 0.5 + 0.5 * lift); Renderer.post.fear = 0;
    if (M.pos[1] < 0.9 && !this.dead) { this.dead = this.t; Lens.crack(); sfx('glassShatter'); sfx('glassCrack'); sfx('shatter'); this.quake(1); const P = Renderer.post; P.flash = 0.9; P.flashTint[0] = 1; P.flashTint[1] = 0.8; P.flashTint[2] = 0.6; }
    // the glass goes, the view is punched down, and it is dark for a moment
    if (this.dead) { const k = this.t - this.dead; Cine.pitch -= 0.5 * smoothstep(0, 0.16, k); M.pos[1] = 0.9; this.fv[1] = 0; if (k > 0.24) { this.black(1, dt); M.visible = false; } if (k > 0.75) { Cine.stop(); this.goto(3); } }
  },

  // ---------------------------------------------------------------- skipping (ADMIN > SKIP SCENE)
  skip() {
    const s = this.st; Dialogue.clear(true);
    if (s === 10) this.free(); else if (s === 12) this.chase(); else if (s === 13) { Player.zip = null; V3.set(Player.body.pos, ...Climb.CORNER); Climb.from(5); Climb.sit = true; this.top(); Climb.sit = true; } else if (s === 14 || s === 15) { Player.zip = null; LowerLab.proto(FIN.him[0], 24, FIN.him[2], Math.PI); V3.copy(this.e0, Player.cam.eye); this.doses(); Dialogue.clear(true); } else if (s === 16) { this.dose = 3; this.load = 0; Ruin.veins[0] = Ruin.veins[1] = 1; Ruin.joint = 'neck'; this.stops(); } else if (s === 17 || s === 18) this.goto(3);
    else FinaleHome.skip(s);
  },
  // ADMIN > SCENES
  jump(k) {
    if (!this.fl4) return false; const v = { crash: 1, climb: 5, magnet: 6, platform: 2, doses: 2, fall: 3, court: 3, out: 3, wake: 4, mirror: 4 }[k]; if (!v) return false;
    Collapse.joined = true; this.goto(v); if (v >= 5) { /* already on the stair */ } else if (k === 'doses') { V3.copy(this.e0, Player.cam.eye); this.go(16); LowerLab.proto(FIN.him[0], 24, FIN.him[2], Math.PI); Ruin.reset(); Monster.lean = -0.1; Monster.hunch = 0.2; this.holdArms(1); this.doses(); }
    else FinaleHome.jump(k);
    return true;
  },
  submit(vis) { if (this.st) FinaleArt.submit(vis); }
};
