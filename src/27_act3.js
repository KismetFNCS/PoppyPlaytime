// =====================================================================================
// ACT III: THE HEART (stages 10-12) - after the betrayal at the Core Vault
//   Harlan opens the cradle and lets the Epxirtype out; it runs through the vault's far door into the Heart.
//   10 THE HEART        the final showdown, straight off the Core Vault: three reactor clamps, Lovey and Morsel
//                       fight beside you, then the takedown - both hands into the Epxirtype's exposed core.
//                       The ANCHOR hand lies on a crate just inside the door, by the workbench with the workshop reel.
//   11 SELF-DESTRUCT    the reactor goes critical: run for the freight lift through the north door.
//   12 ENDING           outside at golden hour, the factory goes up while you watch with your friends.
//   Colours: reactor rose #ff3c6e; fire #ff7a28.
// =====================================================================================
const A3 = { S: [17, 18], Z: [-330, -376, -388] };
const A3_OBJECTIVES = [
  'THE HEART. Pull all three reactor clamps while Lovey and Morsel hold it off - then finish it.',
  'SELF-DESTRUCT. 40 SECONDS - RUN FOR THE FREIGHT LIFT!',
  'It is over.'
];
// just inside the door from the Core Vault
const A3_POSES = [{ pos: [13.1, 0, -331.6], yaw: 0 }, { pos: [13.1, 0, -331.6], yaw: 0 }];
// the betrayal's beats, in seconds from its start (Harlan's body keys off the same times - 51_harlan_body.js)
const BETRAY_T = { cut: 4.6, thunk: 6.9, cradle: 8.2, drop: 11.1, back: 15.0, you: 23.6, end: 24.6 };
// when each of the betrayal's lines is said (seconds into it, set from the recordings' lengths): a line that is
// waited for in the queue hangs on for reading after the voice stops, and would drift seconds behind the cuts.
// [time, speaker, line, line without Harlan's body (or null: the same)]
const BETRAY_LINES = [
  [0, 'USHER', '(every screen in the vault flickers on at once) Thank you. You did exactly what I needed.', null],
  [3.0, 'USHER', 'All that power, wasted on a cage. Not any more.', null],
  [6.75, 'USHER', '(and down by the cradle, his own body takes hold of the power lever) Mine.', '(he reaches for something just off the screen) Mine.'],
  [8.25, 'USHER', '(his body lets go of the lever and goes for it) No - stay DOWN, you miserable heap of scrap -', '(the screens flaring) No - stay DOWN, you miserable heap of scrap -'],
  // his own words, in his own voice, thrown back at him (a sample of him - the doc's warning fragment)
  [11.6, 'SPOOLWRIGHT', '(in Harlan\'s voice, perfectly) Thank you. You did exactly what I needed.', null],
  [15.1, 'USHER', '(the picture shaking) Let it run. Go on, Rich - kill it for me. I have waited years to watch that thing die.', null],
  [20.95, 'USHER', '(his face brighter than it has ever been) And I have what I came for.', null],
  [23.65, 'THIMBLE', 'It\'s loose! Through the far door - it went for the Heart! After it, Bud, now!', null]
];
const A3_COL = { core: '#ff3c6e', fire: '#ff7a28' };

const Act3 = {
  built: false, tmp: V3.create(), tmp2: V3.create(), tmp3: V3.create(), m: M4.create(),
  flares: [], heart: null, escape: null, ending: null, betrayal: -1, scene: null,
  // Posie stays on Lovey's shoulder through Act III now; the cast code still asks about these
  posieTaken: false, den: null, posie: null,

  // ---------------------------------------------------------------- build
  build(L) {
    const DH = SCALE.doorHeight, S = A3.S, Z = A3.Z;
    // the Heart opens straight off the Core Vault's far door (x 11.8 - 14.4); the freight lift is through its north door
    L.sector(S[0], 'THE HEART', -16, Z[1], 16, Z[0], 18);
    L.room(S[0], -16, Z[1], 16, Z[0], 18, MAT.grating, MAT.steel, MAT.steel, { s: [[11.8, 14.4, DH]], n: [[-1.3, 1.3, DH]] }, SURFACE.CONCRETE);
    L.sector(S[1], 'FREIGHT LIFT', -4, Z[2], 4, Z[1], 6);
    L.room(S[1], -4, Z[2], 4, Z[1], 6, MAT.grating, MAT.steel, MAT.steel, { s: [[-1.3, 1.3, DH]] }, SURFACE.CONCRETE);
    L.door('D10', 10, S[0], 'z', Z[0], 11.8, 14.4, DH, false);
    L.door('D11', S[0], S[1], 'z', Z[1], -1.3, 1.3, DH, false);
    this.buildHeart(L); this.buildLift(L);
    this.built = true;
  },
  // ---------- THE HEART ----------
  buildHeart(L) {
    const S = 17, cz = -353;
    // the reactor in the middle: a cradle ring and a glowing rose core
    L.solid(S, -2.2, 0, cz - 2.2, 2.2, 1.2, cz + 2.2, MAT.steel, SURFACE.METAL);
    L.navBlocks.push([-2.4, cz - 2.4, 2.4, cz + 2.4]);
    for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; L.builders[S].cylinder(Math.cos(a) * 3, cz + Math.sin(a) * 3, 0, 14, 0.25, 10, MAT.copper); }
    this.heartLight = L.light(S, 0, 4, cz, A3_COL.core, 10, 22, 2, 'none', 0.9);
    // three reactor clamps on pillars, four vents, cover pillars, a catwalk ring
    const clamps = [[-11, -342], [11, -346], [0, -369]];
    clamps.forEach(([x, z], i) => { L.solid(S, x - 0.8, 0, z - 0.8, x + 0.8, 3.2, z + 0.8, MAT.steel, SURFACE.METAL); L.lever(S, x, 1.6, z + (i === 2 ? 0.82 : 0), i === 2 ? 0 : (x < 0 ? 1 : -1), i === 2 ? 1 : 0, 'H_CLAMP'); });
    for (const [x, z] of [[-8, -360], [8, -362], [-6, -336], [6, -335]]) L.solid(S, x - 0.6, 0, z - 0.6, x + 0.6, 6, z + 0.6, MAT.concrete);
    // four thick rubber mats on the floor beside the cover pillars: the only safe ground when the reactor surges
    this.heartMats = [[-8, -357.6], [8, -359.6], [-6, -338.6], [6, -337.6]];
    for (const [x, z] of this.heartMats) { L.geom(S, x - 0.85, 0, z - 0.85, x + 0.85, 0.05, z + 0.85, MAT.rubber); L.geom(S, x - 0.88, 0, z - 0.88, x + 0.88, 0.02, z + 0.88, MAT.hazard); }
    this.heartVents = [L.vents.length, L.vents.length + 1, L.vents.length + 2, L.vents.length + 3];
    L.vent(S, -15.8, 1.2, -349, 1, 0); L.vent(S, 15.8, 1.2, -356, -1, 0); L.vent(S, -15.8, 1.2, -364, 1, 0); L.vent(S, 15.8, 1.2, -339, -1, 0);
    for (const [x, z] of [[-12, -334], [12, -334], [-12, -370], [12, -370]]) L.emergency(S, x, 8, z);
    for (let k = 0; k < 4; k++) L.light(S, Math.cos(k * 1.57) * 9, 14, cz + Math.sin(k * 1.57) * 9, A3_COL.core, 4, 16, 1, 'cage', 0.5);
    // by the door, in the south-west corner: the ANCHOR hand on a scrap crate, and the Epxirtype's old workbench
    // with its workshop reel
    L.crate(S, -12.5, -333.2, 0.9, 1);
    L.desk(S, -9.4, -331.0, true); L.tape(S, -9.4, 1.0, -331.0, 5);
  },
  // ---------- THE FREIGHT LIFT (escape) ----------
  buildLift(L) {
    const S = 18;
    L.geom(S, -3.9, 0, -387.9, 3.9, 0.12, -376.2, MAT.grating);
    for (let x = -3.6; x <= 3.6; x += 1.2) L.geom(S, x - 0.04, 0, -387.8, x + 0.04, 6, -387.7, MAT.steel);
    L.light(S, 0, 5.4, -382, LIGHTING.hazardColor, 4, 9, 2, 'cage', 0.4);
    L.trigger(-3.5, -387, 3.5, -379, 'A3_LIFT');
  },

  // ---------------------------------------------------------------- state
  reset() {
    this.betrayal = -1; this.scene = null;
    this.flares.length = 0; this.ending = null; this.escape = null;
    if (Game.scene && Game.scene.atmos) { Game.scene.atmos = null; Game.scene.fogDensity = LIGHTING.fogDensity; }
    this.heart = { clamps: 0, mode: 'WAIT', t: 0, hits: [false, false], hp: 6, loveyHit: false }; this.gibs = null; this.crawlers = null;
  },
  restore() {
    this.reset();
    const st = Game.stage;
    if (st === 10) this.startHeart();
    if (st === 11) { this.heart.mode = 'DONE'; this.startEscape(); }
  },
  objective(st) { return A3_OBJECTIVES[st - 10] || ''; },
  pose(st) { return A3_POSES[st - 10]; },
  // stage change: objective, checkpoint
  setStage(st) {
    Game.stage = st; UI.setObjective(this.objective(st));
    Game.saveCheckpoint(st);
  },
  posieDown() { return false; },

  // ---------------------------------------------------------------- betrayal (Core Vault end)
  // Harlan betrays you for himself. He never wanted the Epxirtype loose - he hates the thing - he wanted the
  // power the cradle burns to hold it. The camera rushes up to his face on the nearest vault screen while he
  // thanks you; CUT to his own body at the cradle's power lever: he hauls it down and the cradle's power pours
  // into him. With nothing left holding it, the Epxirtype tears itself free. Harlan's body goes for it - and is
  // flung aside. It throws his own words back at him in his own voice and scuttles out through the far door
  // into the Heart. CUT back to Harlan: let it go, he says - you can kill it for him.
  betray() {
    this.betrayal = 0; this.scene = 'betray'; this.runDoor = false;
    Dialogue.clear();
    const S = this.vaultScreen();
    this.harlanShot = S;
    Cine.rush(S.eye, S.look, 0.7); Cine.shake = 0.4;
    sfx('tapeGlitch'); sfx('usherGlitch');
    this.betrayLine = 0; this.sayBetrayLines(0);
  },
  // the betrayal's lines that are due by b: each one clears what is still on screen (the voice before it has
  // finished by then) and is said at its time
  sayBetrayLines(b) {
    while (this.betrayLine < BETRAY_LINES.length && BETRAY_LINES[this.betrayLine][0] <= b) {
      const [, who, line, alt] = BETRAY_LINES[this.betrayLine++];
      Dialogue.clear();
      Dialogue.say(who, alt && !HarlanBody.ready() ? alt : line);
    }
  },
  // the vault screen nearest you, and where the camera sits to look Harlan in the eye
  vaultScreen() {
    const e = Player.eyePos;
    let best = null, bd = 1e9;
    for (const [x, y, z, yaw] of [[-15.75, 6.2, -311, -Math.PI / 2], [15.75, 6.2, -311, Math.PI / 2], [0, 4.6, -292.35, 0]]) {
      const d = Math.hypot(x - e[0], z - e[2]); if (d < bd) { bd = d; best = [x, y, z, yaw]; }
    }
    const [x, y, z, yaw] = best, fx = -Math.sin(yaw), fz = -Math.cos(yaw);
    return { eye: V3.create(x + fx * 3.3, y - 0.15, z + fz * 3.3), look: V3.create(x, y, z) };
  },
  // ---------------------------------------------------------------- actions
  action(id) {
    switch (id) {
      case 'H_CLAMP': this.clampOut(); return true;
      case 'A3_LIFT': if (this.escape && !this.ending) this.startEnding(); return true;
    }
    return false;
  },

  // ---------------------------------------------------------------- hands
  handIs(id) { return HAND_TYPES[Gear.cur] && HAND_TYPES[Gear.cur].id === id; },
  // called from the GrabPack when a hand hits something; true = handled (the hand comes straight back)
  handImpact(h, kind) {
    if (h.side !== 1) return false;
    if (this.handIs('FLARE')) { this.flareAt(h.pos); h.state = HAND.RETRACTING; h.retractT = 0; return true; }
    return false;
  },
  flareAt(pos) {
    this.flares.push({ pos: V3.create(pos[0], pos[1], pos[2]), t: 7 });
    sfx('lanternBurst', pos); Particles.burst(pos, 26, 'ember');
    Lights.pulse(pos, 1.0, 0.45, 0.15, 7, 6, 7, 2);
    // the Epxirtype hates fire: caught near the flames it recoils
    if (Monster.active && Monster.visible && V3.dist(Monster.pos, pos) < 3) { Monster.stunTimer = Math.max(Monster.stunTimer, 1.5); Monster.flinchAmt = 1; }
  },
  // creature hits along a flying hand's path: nothing of Act III's own is left to hit
  handHit(h, o, d, len) { return false; },

  // ---------------------------------------------------------------- update
  update(dt) {
    if (!this.built) return;
    if (this.betrayal >= 0) this.updateBetrayal(dt);
    if (this.ending) { this.updateEnding(dt); return; }
    for (let i = this.flares.length - 1; i >= 0; i--) { const f = this.flares[i]; f.t -= dt; if (gameRng() < dt * 12) Particles.burst(f.pos, 2, 'ember'); if (f.t <= 0) this.flares.splice(i, 1); }
    if (!Game.isGameplay()) return;
    const sec = Streaming.current;
    if (sec === 17 || sec === 18) this.updateHeart(dt);
    if (this.escape) this.updateEscape(dt);
  },
  kill(reason) { DeepWorks.kill(reason); },

  updateBetrayal(dt) {
    const b0 = this.betrayal; this.betrayal += dt;
    const M = Monster, b = this.betrayal, at = t => b0 < t && b >= t;
    this.sayBetrayLines(b);
    // 0 - BETRAY_T.cradle: on Harlan's face; at BETRAY_T.cut CUT to his body at the cradle's power lever; at BETRAY_T.thunk he
    // hauls it down and the cradle's power drains into him - the cradle starts to crack as its hold dies
    if (at(BETRAY_T.cut)) HarlanBody.leverShot();
    if (at(BETRAY_T.thunk)) { sfx('lever', Player.body.pos); sfx('power', Player.body.pos); Audio.boom(); Player.addTrauma(0.3); Cine.shake = 0.6; }
    if (b < BETRAY_T.drop) {
      // the cradle's hold failing: sparks, shaking, the creature twitching awake
      if (b > BETRAY_T.thunk && gameRng() < dt * 14) { V3.set(this.tmp, (gameRng() - 0.5) * 3, 1 + gameRng() * 3, -313 + (gameRng() - 0.5) * 2); Particles.burst(this.tmp, 6, 'spark'); }
      Player.addTrauma(dt * 0.25);
      // the cradle lights the thing in it as it fails: cold flashes off the rings, brighter as it wakes
      if (b > BETRAY_T.thunk && gameRng() < dt * 5) { V3.set(this.tmp, (gameRng() - 0.5) * 1.5, 0.9, -313 + (gameRng() - 0.5) * 1.5); Lights.pulse(this.tmp, 0.55, 0.8, 1.0, 7, b > BETRAY_T.cradle ? 3.2 : 1.8, 0.22, 0); }
      M.visible = true; M.active = true; M.bossHold = true; M.airborne = true; M.pos[0] = 0; M.pos[2] = -313; M.yaw = Math.PI * 0.85;
      const wake = b > BETRAY_T.cradle ? 3 : b > BETRAY_T.thunk ? 2 : 1;
      M.pos[1] = 1.3 + Math.sin(b * 9) * 0.05 * wake; M.lean = -0.3 + Math.sin(b * 13) * 0.05 * wake * 1.5;
      // Lovey stands guard with Posie on her shoulder, between the cradle and the far door
      if (Lovey.active) { V3.set(Lovey.pos, 5.6, 0, -320.5); Lovey.yaw = Math.atan2(-(0 - 5.6), -(-313 + 320.5)); Lovey.sector = 10; Lovey.mode = 'FOLLOW'; Lovey.walk = 0; }
    }
    // the power running out of the cradle and into him: a crawl of sparks along the floor cable to his body
    if (b > BETRAY_T.thunk && b < BETRAY_T.cradle + 0.4 && HarlanBody.C) {
      const C = HarlanBody.C, k = ((b - BETRAY_T.thunk) * 1.7) % 1;
      V3.set(this.tmp, k * C.pos[0], 0.08, -313 + k * (C.pos[2] + 313));
      if (gameRng() < dt * 30) Particles.burst(this.tmp, 3, 'spark');
      if (gameRng() < dt * 6) { V3.set(this.tmp2, C.pos[0], 2.1, C.pos[2]); Lights.pulse(this.tmp2, 0.7, 0.85, 1.0, 7, 3, 0.25, 0); }
    }
    // BETRAY_T.cradle: CUT to the cradle - wide enough for both of them: the thing waking and thrashing, and Harlan's
    // body tearing at it, until BETRAY_T.drop when it breaks free
    if (at(BETRAY_T.cradle)) {
      // (side on to the two of them: him at the rings on the left, it in the middle)
      V3.set(this.tmp, -5.6, 2.3, -316.8);
      Cine.follow(this.tmp, () => {
        const C = HarlanBody.C, both = this.betrayal < BETRAY_T.drop + 0.6 && C && HarlanBody.ready();
        if (both) V3.set(this.tmp2, (M.pos[0] + C.pos[0]) * 0.5, 1.9, (M.pos[2] + C.pos[2]) * 0.5);
        else V3.set(this.tmp2, M.pos[0], 2.3, M.pos[2]);
        return this.tmp2;
      });
      sfx('overload', M.pos); Player.addTrauma(0.5);
    }
    if (b >= BETRAY_T.drop && b < BETRAY_T.back) {
      // it tears out of the cradle broken and glitching - flickering, pulsing red, jerking - swats Harlan's body
      // aside and scuttles low for the far door, out into the Heart
      if (at(BETRAY_T.drop)) {
        Doors.setOpen('D10', true); Audio.boom(); sfx('bossDown', M.pos); Particles.burst(M.pos, 30, 'spark');
        HarlanBody.flung(M.pos);
      }
      // (still on the script: its own hunting would see you, start a chase and pull it off its run)
      M.airborne = false; M.pos[1] = 0; M.bossHold = true;
      // round the generators, not through them: to the floor in front of the door, then through it into the Heart
      if (!this.runDoor && Math.hypot(13 - M.pos[0], -326 - M.pos[2]) < 0.35) this.runDoor = true;
      const tx = 13, tz = this.runDoor ? -342 : -326;
      const dx = tx - M.pos[0], dz = tz - M.pos[2], d = Math.hypot(dx, dz) || 1, v = 7.5 * dt;
      if (d > 0.2) { M.pos[0] += dx / d * Math.min(v, d) + (gameRng() - 0.5) * 0.05; M.pos[2] += dz / d * Math.min(v, d) + (gameRng() - 0.5) * 0.05; }
      M.speed = 7; M.yaw = M.yaw + wrapAngle(Math.atan2(-dx, -dz) - M.yaw) * Math.min(1, dt * 8);
      M.lean = 0.7 + Math.sin(b * 23) * 0.1; M.bodyBob = -0.45; M.jaw = Math.abs(Math.sin(b * 17));
      M.visible = gameRng() > 0.12;
      if (gameRng() < dt * 8) { Lights.pulse(M.head, 1.0, 0.15, 0.2, 6, 4, 0.3, 0); sfx('tapeGlitch', M.pos); }
      // its own red pulse lights it as it runs (it is black on a dark floor)
      if (gameRng() < dt * 12) { V3.set(this.tmp, M.pos[0], 1.4, M.pos[2]); Lights.pulse(this.tmp, 1.0, 0.18, 0.16, 5.5, 2.6, 0.28, 0); }
      // CUT low by the far door (on its far side from the generators, whose cores would fill the shot): it comes
      // straight at the camera, swerves past and is gone into the Heart
      if (at(BETRAY_T.drop + 1.0)) {
        V3.set(this.tmp, 15.4, 1.1, -322.8);
        Cine.follow(this.tmp, () => V3.set(this.tmp2, M.pos[0], 1.5, M.pos[2]));
        Cine.shake = 0.3;
      }
    }
    // BETRAY_T.back: CUT back to Harlan's screen - his face shaking, the power in him; let it run, you can kill it
    if (at(BETRAY_T.back)) {
      M.visible = false; M.active = false; M.boss = false; M.cardHold = false;
      const S = this.harlanShot || this.vaultScreen();
      Cine.cut(S.eye, S.look); sfx('usherGlitch');
    }
    if (b >= BETRAY_T.back) M.visible = false;
    // BETRAY_T.you: back to you
    if (at(BETRAY_T.you)) {
      Cine.release(0.8);
      if (Lovey.active) Lovey.patT = 1;
    }
    if (b >= BETRAY_T.end) this.endBetrayal();
  },
  endBetrayal() {
    const M = Monster;
    M.visible = false; M.active = false; M.boss = false; M.cardHold = false; M.bossHold = false; M.airborne = false;
    this.betrayal = -1; this.scene = null;
    if (Cine.holding()) Cine.release(0.5);
    Doors.setOpen('D10', true);
    Game.invulnerable = false; Game.chaseActive = false;
    this.setStage(10);
    this.startHeart();
  },
  // the skip button during a scene: jump to its end state
  skipScene() {
    Dialogue.clear();
    // (the containment before it: straight to the sealed moment, where the betrayal begins)
    if (DeepWorks.vault.mode === 'CONTAIN') DeepWorks.vault.t = Math.max(DeepWorks.vault.t, CONTAIN_END);
    else if (this.scene === 'betray') this.endBetrayal();
  },

  // ---------------------------------------------------------------- the final showdown
  startHeart() {
    const H = this.heart; if (H.mode !== 'WAIT') return;
    H.mode = 'INTRO'; H.t = 0;
  },
  updateHeart(dt) {
    const H = this.heart, M = Monster;
    H.t += dt;
    if (H.mode === 'INTRO' && Streaming.current === 17) {
      if (!H.said) {
        H.said = true;
        Dialogue.say('USHER', '(over the reactor PA) Welcome to the Heart. Overload it and the whole factory goes with it. I wonder which of you breaks first.');
        Dialogue.say('THIMBLE', 'Three clamps hold the reactor shut - pull them and the surge will fry it! Lovey, keep it busy!');
      }
      if (H.t > 3) {
        M.startScriptedChase(this.heartVents[0]);
        M.boss = true; M.bossHold = false; M.bossSpeed = 4.4;
        H.mode = 'FIGHT'; H.t = 0;
        Game.chaseActive = true;
      }
    }
    if (H.mode === 'FIGHT') {
      M.bossSpeed = 4.6 + H.clamps * 0.5;
      // REACTOR SURGES: every so often (more often with each clamp pulled) the floor is electrified for a
      // moment - a hum and blue sparks for two seconds first. Only the rubber mats are safe. Lure him off the
      // mats when it comes and the surge stuns him: the time to pull a clamp
      const mats = this.heartMats || [], onMat = (p) => mats.some(([x, z]) => Math.abs(p[0] - x) < 0.9 && Math.abs(p[2] - z) < 0.9);
      H.surgeT = (H.surgeT === undefined ? 12 : H.surgeT) - dt;
      if (H.surgeT <= 2 && !H.warned) {
        H.warned = true; sfx('overload', V3.set(this.tmp, 0, 1, -353)); sfx('seraphHum', this.tmp);
        GrabPack.showHint('REACTOR SURGE COMING - get onto a rubber mat!');
        if (!H.surgeTold) { H.surgeTold = true; Dialogue.say('MARIGOLD', 'The floor - it is going to surge! The black mats, Rich, stand on the mats!'); }
      }
      if (H.surgeT <= 2 && H.surgeT > 0 && gameRng() < dt * 30) { V3.set(this.tmp, (gameRng() - 0.5) * 28, 0.05, -353 + (gameRng() - 0.5) * 34); Particles.burst(this.tmp, 3, 'spark'); }
      if (H.surgeT <= 0) {
        H.surgeT = Math.max(7, 15 - H.clamps * 3); H.warned = false; H.surge = 1.6; H.surgeHit = false;
        sfx('shock', V3.set(this.tmp, 0, 1, -353)); sfx('overload', this.tmp); Player.addTrauma(0.4);
        const P = Renderer.post; P.flash = 0.45; P.flashTint[0] = 0.4; P.flashTint[1] = 0.75; P.flashTint[2] = 1.0;
        if (M.active && M.visible && !onMat(M.pos)) { M.stunTimer = Math.max(M.stunTimer, 3.6); M.flinchAmt = 1; sfx('monsterHurt', M.pos); GrabPack.showHint('THE SURGE CAUGHT HIM - pull a clamp, NOW!'); }
      }
      if (H.surge > 0) {
        H.surge -= dt;
        for (let k = 0; k < 6; k++) { V3.set(this.tmp, (gameRng() - 0.5) * 30, 0.08, -353 + (gameRng() - 0.5) * 36); if (!onMat(this.tmp)) Particles.burst(this.tmp, 2, 'spark'); }
        Lights.pulse(V3.set(this.tmp2, 0, 0.5, -353), 0.4, 0.7, 1.0, 3, 18, 0.1, 0);
        if (!H.surgeHit && Player.body.grounded && !onMat(Player.body.pos) && !Game.invulnerable) { H.surgeHit = true; DeepWorks.hurt(30, 'FRIED BY THE REACTOR SURGE'); }
      }
      // Lovey and Morsel fight beside you (Lovey's own slam is in Lovey.update)
      if (Cast.plush.mode === 'FOLLOW' && M.active && !M.inVent && V3.dist(M.pos, Cast.plush.pos) < 3 && (this.morselCd = (this.morselCd || 0) - dt) <= 0) {
        this.morselCd = 16; M.stunTimer = Math.max(M.stunTimer, 2); Companion.plasmaBurst(Cast.plush.pos); sfx('shock', M.pos);
      }
    }
    if (H.mode === 'SWARM') {
      // it fights them off: thrashing, flinging toys across the room - but there are too many
      M.bossHold = true; M.stunTimer = 2; M.active = true; M.visible = true; M.inVent = false;
      M.pos[0] = damp(M.pos[0], 0, 2, dt); M.pos[2] = damp(M.pos[2], -349.6, 2, dt);
      M.lean = Math.sin(H.t * 7) * 0.35; M.jaw = Math.abs(Math.sin(H.t * 9)); M.lookYaw = Math.sin(H.t * 5) * 0.9;
      this.updateSwarm(dt, M);
      if (H.t > 9) {
        H.mode = 'TAKEDOWN'; H.t = 0; H.hits[0] = H.hits[1] = false; H.hp = 1;
        Dialogue.say('THIMBLE', 'It\'s buried in them! Lovey, hold it! Partner - BOTH HANDS, into its core!');
        GrabPack.showHint('FINAL BLOW: fire BOTH hands into its exposed core');
        // Lovey pins it, Morsel braces with his staff
        if (Lovey.active) { V3.set(Lovey.pos, 1.6, 0, -348.4); Lovey.yaw = Math.atan2(-(M.pos[0] - 1.6), -(M.pos[2] + 348.4)); Lovey.mode = 'FOLLOW'; Lovey.swingT = 3; Lovey.cool = 99; }
        const P = Cast.plush; if (P) { V3.set(P.pos, -1.6, 0, -348.2); P.yaw = Math.atan2(-(M.pos[0] + 1.6), -(M.pos[2] + 348.2)); }
      }
    }
    if (H.mode === 'TAKEDOWN' && this.crawlers) this.updateSwarm(dt, M);
    if (H.mode === 'TAKEDOWN') {
      // pinned in the cradle, its core exposed: both hands into the core finishes it
      M.bossHold = true; M.stunTimer = 2; M.active = true; M.visible = true; M.inVent = false;
      M.pos[0] = damp(M.pos[0], 0, 3, dt); M.pos[2] = damp(M.pos[2], -349.6, 3, dt);
      if (H.hits[0] && H.hits[1]) this.finish();
    }
    if (H.mode === 'DYING') {
      // THIRD AND LAST DEFEAT: it shakes itself to pieces in the surge - then it is RIPPED APART: mask, hood,
      // coat, every leg and bell flung across the Heart in a burst of stuffing and sparks
      M.bossHold = true; M.jaw = 1; M.lean = damp(M.lean, -0.6, 2, dt);
      if (H.t < 1.4) { M.pos[0] += (gameRng() - 0.5) * 0.08; M.pos[2] += (gameRng() - 0.5) * 0.08; M.lookRoll = Math.sin(H.t * 40) * 0.4; }
      if (gameRng() < dt * 25) { V3.set(this.tmp, M.pos[0] + (gameRng() - 0.5), 1.5 + gameRng() * 2, M.pos[2] + (gameRng() - 0.5)); Particles.burst(this.tmp, 5, 'spark'); }
      if (H.t > 1.4 && !this.gibs) this.ripApart();
      if (this.gibs) this.updateGibs(dt);
      if (H.t > 4.2) { M.active = false; M.boss = false; H.mode = 'DONE'; this.startEscape(); }
    }
    if (this.gibs && H.mode !== 'DYING') this.updateGibs(dt);
  },
  // every broken toy in the walls: they pour out of the four vents, crawl across the floor and climb onto it;
  // it flings some off, they crawl straight back
  startSwarm() {
    this.crawlers = [];
    for (let i = 0; i < 22; i++) {
      const v = Level.vents[this.heartVents[i % 4]];
      this.crawlers.push({ mesh: 'doll_head', pos: V3.create(v.exit[0], 0.3, v.exit[2]), vel: V3.create(), delay: i * 0.25, on: false, off: V3.create((gameRng() - 0.5) * 0.9, 0.4 + gameRng() * 2.4, (gameRng() - 0.5) * 0.9), fly: 0, yaw: 0 });
    }
    for (const id of this.heartVents) sfx('ventBurst', Level.vents[id].pos);
  },
  updateSwarm(dt, M) {
    for (const c of this.crawlers) {
      if (c.delay > 0) { c.delay -= dt; continue; }
      if (c.fly > 0) {
        // flung off: tumbling through the air, landing, then crawling back
        c.fly -= dt; c.vel[1] -= 9.8 * dt; V3.addScaled(c.pos, c.pos, c.vel, dt);
        if (c.pos[1] < 0.15) { c.pos[1] = 0.15; c.vel[1] = 0; c.vel[0] *= 0.5; c.vel[2] *= 0.5; }
        continue;
      }
      if (c.on) {
        c.pos[0] = M.pos[0] + c.off[0] + Math.sin(Game.time * 9 + c.off[1] * 7) * 0.04; c.pos[1] = M.pos[1] + c.off[1]; c.pos[2] = M.pos[2] + c.off[2];
        if (this.heart.mode === 'SWARM' && gameRng() < dt * 0.35) {
          c.on = false; c.fly = 1.2; const a = gameRng() * Math.PI * 2; V3.set(c.vel, Math.cos(a) * 6, 4, Math.sin(a) * 6);
          sfx('shatter', c.pos); Particles.burst(c.pos, 8, 'debris');
        } else if (gameRng() < dt * 1.5) { Particles.burst(c.pos, 2, 'debris'); if (gameRng() < 0.2) sfx('cherubBite', c.pos); }
        continue;
      }
      const dx = M.pos[0] - c.pos[0], dz = M.pos[2] - c.pos[2], d = Math.hypot(dx, dz) || 1;
      c.yaw = Math.atan2(-dx, -dz);
      if (d < 1.1) { c.on = true; sfx('cherubBite', c.pos); }
      else { c.pos[0] += dx / d * 4.2 * dt; c.pos[2] += dz / d * 4.2 * dt; c.pos[1] = 0.15 + Math.abs(Math.sin(Game.time * 14 + c.off[0] * 9)) * 0.08; }
    }
  },
  submitSwarm(R) {
    for (const c of this.crawlers) {
      if (c.delay > 0 || !Sculpt.ready(c.mesh)) continue;
      const sc = 0.9, spin = c.fly > 0 ? Game.time * 9 : 0;
      const it = R.trs(c.mesh, MAT.porcelain, c.pos[0], c.pos[1], c.pos[2], c.yaw + spin, c.on ? 0.8 : spin, 0, sc, sc, sc);
      if (it) { it.tint[0] = 0.9; it.tint[1] = 0.85; it.tint[2] = 0.8; }
    }
  },
  // tear the Epxirtype apart into flying pieces (each drawn with its own sculpt, tumbling, bouncing, settling)
  ripApart() {
    const M = Monster, c = M.chest, h = M.head;
    M.visible = false;
    if (this.crawlers) for (const k of this.crawlers) { k.on = false; k.fly = 2; const a = gameRng() * Math.PI * 2; V3.set(k.vel, Math.cos(a) * 7, 5, Math.sin(a) * 7); }
    sfx('collapse', c); sfx('shatter', c); sfx('screech', h); sfx('bossDown', c); Audio.boom(); Player.addTrauma(1);
    for (let k = 0; k < 6; k++) { V3.set(this.tmp, c[0] + (gameRng() - 0.5), c[1] - 0.6 + gameRng(), c[2] + (gameRng() - 0.5)); Particles.burst(this.tmp, 30, 'debris'); Particles.burst(this.tmp, 14, 'spark'); }
    const P = Renderer.post; P.flash = 0.9; P.flashTint[0] = 1; P.flashTint[1] = 0.35; P.flashTint[2] = 0.5;
    const parts = [
      ['sp_mask', MAT.porcelain, h, 1.26, [0.9, 0.87, 0.8]], ['sp_hood', MAT.clothWine, h, 1.26, [0.74, 0.66, 0.6]], ['sp_coat', MAT.clothWine, c, 1, [0.9, 0.74, 0.64]],
      ['sp_body', MAT.furViolet, M.pos, 0.8, [0.72, 0.66, 0.62]]
    ];
    for (let k = 0; k < 4; k++) parts.push(['sp_femur', MAT.steel, M.pos, 1.1, [1, 1, 1]], ['sp_tibia', MAT.steel, M.pos, 1.1, [1, 1, 1]]);
    for (let k = 0; k < 3; k++) parts.push(['sp_bell', MAT.copper, h, 1.8, [1.7, 1.35, 0.6]]);
    for (let k = 0; k < 6; k++) parts.push(['sphere', k % 2 ? MAT.furViolet : MAT.furBlue, c, 0.18, [0.8, 0.75, 0.8]]);
    this.gibs = parts.map(([mesh, mat, at, sc, tint], i) => {
      const a = i * 2.39996 + gameRng(), up = 4 + gameRng() * 5, out = 3 + gameRng() * 5;
      return { mesh, mat, sc, tint, p: V3.create(at[0], Math.max(0.6, at[1] - (mesh === 'sp_body' ? 1.0 : 0)), at[2]), v: V3.create(Math.cos(a) * out, up, Math.sin(a) * out),
        r: V3.create(gameRng() * 6, gameRng() * 6, gameRng() * 6), w: V3.create((gameRng() - 0.5) * 12, (gameRng() - 0.5) * 12, (gameRng() - 0.5) * 12), rest: false };
    });
  },
  updateGibs(dt) {
    for (const g of this.gibs) {
      if (g.rest) continue;
      g.v[1] -= 9.8 * dt;
      V3.addScaled(g.p, g.p, g.v, dt); V3.addScaled(g.r, g.r, g.w, dt);
      if (Math.abs(g.p[0]) > 15.5) { g.p[0] = Math.sign(g.p[0]) * 15.5; g.v[0] *= -0.4; }
      if (g.p[2] > -332 || g.p[2] < -374) { g.p[2] = clamp(g.p[2], -374, -332); g.v[2] *= -0.4; }
      const floor = g.mesh === 'sphere' ? g.sc : 0.15;
      if (g.p[1] < floor) {
        g.p[1] = floor; if (g.v[1] < -1.5) sfx('thump', g.p);
        g.v[1] *= -0.3; g.v[0] *= 0.6; g.v[2] *= 0.6; V3.scale(g.w, g.w, 0.5);
        if (Math.hypot(g.v[0], g.v[1], g.v[2]) < 0.4) g.rest = true;
      }
    }
  },
  submitGibs(R) {
    for (const g of this.gibs) {
      if (g.mesh !== 'sphere' && !Sculpt.ready(g.mesh)) continue;
      const it = R.trs(g.mesh, g.mat, g.p[0], g.p[1], g.p[2], g.r[0], g.r[1], g.r[2], g.sc, g.sc, g.sc);
      if (it) { it.tint[0] = g.tint[0] * 0.6; it.tint[1] = g.tint[1] * 0.55; it.tint[2] = g.tint[2] * 0.5; }
    }
  },
  clampOut() {
    const H = this.heart, M = Monster;
    if (H.mode !== 'FIGHT') return;
    H.clamps++; H.hp = Math.max(1, H.hp - 1);
    sfx('overload', Player.body.pos); Player.addTrauma(0.5); Audio.boom();
    const P = Renderer.post; P.flash = 0.5; P.flashTint[0] = 1; P.flashTint[1] = 0.25; P.flashTint[2] = 0.45;
    if (M.active && !M.inVent) { M.stunTimer = 3; M.flinchAmt = 1; }
    if (H.clamps >= 3) {
      // the surge wakes every broken toy in the walls: they come crawling out of the vents and pipes and swarm it
      H.mode = 'SWARM'; H.t = 0; H.hp = 2; this.startSwarm();
      Dialogue.clear();
      Dialogue.say('MARIGOLD', 'Listen... the vents. Something is coming out of the walls.');
      Dialogue.say('THIMBLE', 'It\'s the toys! Every toy it ever broke - they\'re coming for it!');
      Dialogue.say('SPOOLWRIGHT', '(thrashing) GET OFF - get OFF me - I made you - I MADE you -');
    } else Dialogue.say('MARIGOLD', H.clamps === 1 ? 'One clamp! The reactor is screaming!' : 'Two! One more!');
  },
  // a hand reached the Epxirtype during the takedown
  takedownHit(side) {
    const H = this.heart;
    if (!H || H.mode !== 'TAKEDOWN') return false;
    H.hits[side] = true; sfx('shock', Monster.pos); Particles.burst(Monster.hitPoint, 20, 'spark');
    return true;
  },
  finish() {
    const H = this.heart;
    H.mode = 'DYING'; H.t = 0;
    // everyone strikes at once: Lovey's swat, Morsel's purple blast, Posie's needle, your two hands
    if (Lovey.active) { Lovey.swingT = 0.6; sfx('boom'); }
    if (Cast.plush) Companion.plasmaBurst(Monster.chest);
    sfx('bossDown', Monster.pos); Audio.boom(); Player.addTrauma(1);
    const P = Renderer.post; P.flash = 1; P.flashTint[0] = 1; P.flashTint[1] = 0.6; P.flashTint[2] = 0.5;
    Dialogue.clear();
    Dialogue.say('SPOOLWRIGHT', '(its own voice at last, very small) ...it was... so... cold...');
    Dialogue.say('THIMBLE', 'Lovey - pull! PULL! Tear it apart so it can never sew itself back together!');
    Game.chaseActive = false; Game.invulnerable = true;
  },
  startEscape() {
    this.escape = { t: 40, boomT: 0 };
    Game.invulnerable = false;
    Doors.setOpen('D11', true);
    this.setStage(11);
    Dialogue.say('USHER', '(the screens bursting one by one) What have you DONE - the core - you have killed us ALL -');
    Dialogue.say('MARIGOLD', 'The whole factory is going to blow! The freight lift - north door - RUN!');
    sfx('klaxon', Player.body.pos);
  },
  updateEscape(dt) {
    const E = this.escape;
    E.t -= dt; E.boomT -= dt;
    Lights.threatLevel = 1;
    if (E.boomT <= 0) {
      E.boomT = 0.7 + gameRng() * 1.2;
      V3.set(this.tmp, Player.body.pos[0] + (gameRng() - 0.5) * 16, 3 + gameRng() * 8, Player.body.pos[2] + (gameRng() - 0.5) * 16);
      Particles.burst(this.tmp, 30, 'ember'); Particles.burst(this.tmp, 20, 'debris');
      Lights.pulse(this.tmp, 1, 0.5, 0.2, 10, 8, 0.8, 2);
      Audio.boom(); Player.addTrauma(0.35);
    }
    // (the countdown, unless another hint has just come up - Clara's, the pups' - which keeps the line for 2 s)
    const other = GrabPack.hint && GrabPack.hint.indexOf('SELF-DESTRUCT') !== 0 && GrabPack.hintTimer > 1.2;
    if (!other) GrabPack.showHint('SELF-DESTRUCT: ' + Math.max(0, Math.ceil(E.t)) + ' s');
    if (E.t <= 0 && !this.ending) { this.escape = null; this.kill('THE FACTORY WENT UP WITH YOU INSIDE'); }
  },
  // the lift rises; cut outside to golden hour as the factory explodes
  startEnding() {
    this.escape = null;
    this.ending = { t: 0 };
    Game.invulnerable = true; Game.chaseActive = false;
    Game.stage = 12; UI.setObjective(this.objective(12));
    save('checkpoint', '');
    sfx('doorSlam', Player.body.pos);
    Dialogue.clear();
  },
  // THE ENDING, in three movements:
  //   1. BETRAYAL at the freight lift: you collapse; Posie tells you what she found - the transfer sheets were
  //      countersigned by Supervisor Oliver (the man they turned into the Epxirtype), and the children were
  //      escorted down by R. Loveitz: you, Rich. She pulls the emergency brake: the lift rises with her and Lovey
  //      while your floor sinks into the sub-level.
  //   2. ESCAPE (4:30): with Mr. Morsel, up through the flooded maintenance shafts, the toy recycling furnace,
  //      and the broken intake fan (both hands on the axle, reverse it, out through the glass skylight).
  //   3. Out into the SNOW as the factory goes up; then the ending tape and Harlan's post-credits upload.
  updateEnding(dt) {
    const E = this.ending, b = Player.body.pos;
    E.t += dt;
    E.phase = E.phase || 'betray';
    if (E.phase === 'betray') {
      if (!E.said) {
        E.said = true;
        Dialogue.say('MARIGOLD', 'Stay down. I found the transfer sheets in the vault. Fourteen children sent down to Sector 06. Countersigned: Supervisor Oliver. The prototype was a man once...');
        Dialogue.say('MARIGOLD', 'And the man who walked us down to him? "Escorted by R. Loveitz." That is you, Rich. You held my hand all the way down.');
        Dialogue.say('THIMBLE', 'Posie - what are you DOING? That\'s our Bud! That\'s RICH!');
        Dialogue.say('MARIGOLD', 'Lovey. We are going up. He stays down here, with everything else he helped make.');
        sfx('hurt', b); Player.addTrauma(0.5);
      }
      // you collapse to the floor of the lift cage
      const c = clamp(E.t / 1.4, 0, 1);
      V3.set(this.tmp, b[0], 0.35 + 1.25 * (1 - c), b[2]);
      Game.applyCamera(this.tmp, Player.yaw, 0.3 * c, 0.55 * c);
      Renderer.post.hurt = 0.5 + 0.2 * Math.sin(E.t * 5);
      if (E.t > 5 && (!Dialogue.busy() || E.t > 45)) {
        // she pulls the emergency brake: the lift goes up without you, and your floor drops
        E.phase = 'sink'; E.t0 = E.t;
        sfx('lever', b); sfx('klaxon', b); sfx('collapse', b); Player.addTrauma(0.9);
        GrabPack.showHint('EMERGENCY BRAKE - the lift rises without you. The floor gives way.');
        Lovey.active = false;
      }
      return;
    }
    if (E.phase === 'sink') {
      const k = E.t - E.t0;
      V3.set(this.tmp, b[0], 0.35 - k * 1.2, b[2]);
      Game.applyCamera(this.tmp, Player.yaw, 0.3 - k * 0.2, 0.55);
      Renderer.post.fade = Game.fadeIn = clamp(k / 2.5, 0, 1);
      if (k > 2.8) { E.phase = 'escape'; E.t0 = E.t; E.seg = -1; }
      return;
    }
    if (E.phase === 'escape') {
      // the escape, told in the dark as the clock runs down from 4:30
      Renderer.post.fade = Game.fadeIn = 1;
      const k = E.t - E.t0, SEGS = [
        ['FLOODED MAINTENANCE SHAFTS', 'This way, Bud - through the shafts! Duck the crane hooks, mind the pink mist!', ['steamBurst', 'ventBurst']],
        ['TOY RECYCLING FURNACE', 'Furnace! Up the emergency ladders - don\'t touch the rails, they\'re white-hot!', ['blast', 'lanternBurst']],
        ['BROKEN INTAKE FAN', 'The fan! Both hands on the axle - reverse it! NOW - through the skylight!', ['grind', 'shatter']]
      ], seg = Math.min(SEGS.length - 1, Math.floor(k / 4.2));
      const left = Math.max(12, Math.round(270 - k / (4.2 * SEGS.length) * 258));
      GrabPack.showHint('ESCAPE  ' + Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0') + '   -   ' + SEGS[seg][0]);
      if (seg !== E.seg) { E.seg = seg; Dialogue.say('THIMBLE', SEGS[seg][1]); for (const n of SEGS[seg][2]) sfx(n, b); Player.addTrauma(0.3); }
      if (k > 4.2 * SEGS.length) { E.phase = 'outside'; E.t0 = E.t; Dialogue.clear(); }
      return;
    }
    // out into the snow
    const t = E.t - E.t0;
    if (!E.outside) {
      E.outside = true; Renderer.post.fade = 0; Game.fadeIn = 0;
      Game.scene.atmos = TITLE_ATMOS; Game.scene.fogDensity = TITLE_ATMOS.fogDensity;
      sfx('shatter', b);
      Dialogue.say('THIMBLE', 'Snow... real snow, Bud. We made it. We actually made it.');
      Dialogue.say('THIMBLE', 'There it goes. All of it. Goodbye, old factory.');
    }
    V3.set(this.tmp, 0, 1.7, 112 - Math.min(10, t * 0.6));
    Game.applyCamera(this.tmp, 0, 0.16, 0);
    Streaming.visible.fill(0); Streaming.visible[11] = 1;
    Lights.threatLevel = 0; Lights.update(dt, Game.time, Streaming.visible);
    if (gameRng() < dt * (t < 6 ? 6 : 2.5)) {
      V3.set(this.tmp2, (gameRng() - 0.5) * 100, 6 + gameRng() * 22, 30 + gameRng() * 26);
      Particles.burst(this.tmp2, 40, 'ember'); Particles.burst(this.tmp2, 26, 'debris');
      Lights.pulse(this.tmp2, 1, 0.5, 0.2, 40, 30, 1.2, 2); Audio.boom();
    }
    for (let k = 0; k < 3; k++) {
      const p = Particles.spawn(PKIND.STEAM, (gameRng() - 0.5) * 90, 10 + gameRng() * 10, 36 + gameRng() * 20);
      if (p) { V3.set(p.vel, 0.6, 3 + gameRng() * 2, 0); p.size = 3; p.grow = 3; p.max = 8; p.alpha = 0.4; V3.set(p.color, 0.12, 0.08, 0.07); }
    }
    // falling snow round the camera
    for (let k = 0; k < 6; k++) {
      const p = Particles.spawn(PKIND.STEAM, this.tmp[0] + (gameRng() - 0.5) * 24, this.tmp[1] + 6 + gameRng() * 4, this.tmp[2] - 2 - gameRng() * 18);
      if (p) { V3.set(p.vel, 0.4 + (gameRng() - 0.5) * 0.6, -1.4 - gameRng() * 0.6, 0); p.size = 0.05; p.grow = 0; p.max = 7; p.alpha = 0.9; V3.set(p.color, 0.95, 0.96, 1.0); }
    }
    Particles.update(dt, this.tmp);
    if (t > 11 && !E.tape) { E.tape = true; VHS.play(2, () => setState(STATE.VICTORY)); setState(STATE.CINEMATIC_VHS); }
  },

  // ---------------------------------------------------------------- render
  submit(vis) {
    if (!this.built) return;
    const R = RenderQueue, t = Game.time;
    if (this.ending) { this.submitEnding(); return; }
    // fires: a cluster of flickering flame tongues that grow, burn and die down
    for (const f of this.flares) {
      const life = Math.min(1, f.t / 2) * Math.min(1, (7 - f.t) * 3 + 0.3);
      for (let k = 0; k < 5; k++) {
        const a = k * 1.256 + f.pos[0], fl = 0.7 + 0.3 * Math.sin(t * (13 + k * 3) + k), h = (0.35 + (k === 0 ? 0.25 : 0)) * fl * life;
        const it = R.trs('sphereLow', MAT.screen, f.pos[0] + Math.cos(a) * 0.12 * (k ? 1 : 0), f.pos[1] + h * 0.5, f.pos[2] + Math.sin(a) * 0.12 * (k ? 1 : 0), 0, 0, 0, 0.09 * life + 0.02, h * 0.6 + 0.02, 0.09 * life + 0.02, false);
        if (it) { const g = 3.2 * fl; it.emis[0] = g; it.emis[1] = g * (k ? 0.38 : 0.6); it.emis[2] = g * 0.08; }
      }
    }
    if (vis[17]) this.submitHeart(R, t);
  },
  submitHeart(R, t) {
    const H = this.heart, cz = -353;
    if (this.gibs) this.submitGibs(R);
    if (this.crawlers) this.submitSwarm(R);
    const pulse = 1 + Math.sin(t * (2 + H.clamps * 2)) * 0.25 + H.clamps * 0.4;
    const core = R.trs('sphere', MAT.screen, 0, 3.2, cz, t * 0.4, 0, 0, 1.4, 1.4, 1.4, false); if (core) { core.emis[0] = 2.2 * pulse; core.emis[1] = 0.25 * pulse; core.emis[2] = 0.6 * pulse; }
    for (let k = 0; k < 3; k++) R.trs('torus', MAT.copper, 0, 3.2, cz, t * (0.3 + k * 0.2), k * 1.05, 0, 2.0 + k * 0.25, 0.6, 2.0 + k * 0.25);
    if (this.heartLight) this.heartLight.base = 10 * pulse;
    // the exposed core in the Epxirtype's chest during the takedown
    if (H.mode === 'TAKEDOWN' && Monster.visible) { const c = Monster.chest; const it = R.trs('sphere', MAT.screen, c[0], c[1] - 0.15, c[2], 0, 0, 0, 0.28, 0.28, 0.28, false); if (it) { const g = 2 + Math.sin(t * 12); it.emis[0] = g; it.emis[1] = g * 0.2; it.emis[2] = g * 0.4; } }
  },
  submitEnding() {
    const R = RenderQueue, t = this.ending.t - 2;
    if (t < 0) return;
    TitleScene.submit();
    // the whole skyline burning: fire glow behind the buildings
    for (let k = 0; k < 9; k++) { const it = R.trs('sphereLow', MAT.screen, -48 + k * 12, 10 + Math.sin(t * 3 + k) * 2, 44, 0, 0, 0, 7, 6 + Math.sin(t * 5 + k) * 1.5, 3, false); if (it) { const g = Math.min(1, t / 3) * (1.6 + Math.sin(t * 7 + k) * 0.4); it.emis[0] = 3 * g; it.emis[1] = 1.0 * g; it.emis[2] = 0.2 * g; } }
    // your friends on the road, watching
    const P = Cast.plush;
    if (Sculpt.ready('lv_body')) { const it = R.trs('lv_body', MAT.furMagenta, 2.2, 0, 104, Math.PI, 0, 0, 1, 1, 1); if (it) { it.tint[0] = LOVEY_TINT[0]; it.tint[1] = LOVEY_TINT[1]; it.tint[2] = LOVEY_TINT[2]; } const h = R.trs('lv_head', MAT.furMagenta, 2.2, 2.94, 104, Math.PI, 0.1, 0.12, 1.5, 1.5, 1.5); if (h) { h.tint[0] = LOVEY_TINT[0]; h.tint[1] = LOVEY_TINT[1]; h.tint[2] = LOVEY_TINT[2]; } }
    if (Sculpt.ready('th_body')) R.trs('th_body', MAT.burnt, -1.4, 0, 105, Math.PI, 0, 0, 1, 1, 1);
  }
};
// Act III extends the story's objectives and checkpoint spots (stages 10-12)
OBJECTIVES.splice(10, OBJECTIVES.length - 10, ...A3_OBJECTIVES);
for (let i = 0; i < A3_POSES.length; i++) CHECKPOINT_POSES[10 + i] = A3_POSES[i];
