// =====================================================================================
// A BETTER PLACE - how you find Posie (station yard, stage 5).
//   She is not waiting for you anywhere. The Prototype dragged her out of her hut on the high platform and
//   carried her down to the dark north-east corner of the yard, by the gate: a nest he has made over into a
//   nursery (a painted sign, a barred cot with a ribbon on it, candles). He stands under a hanging work lamp
//   holding her up by her head like a toy in a shop window. Her voice carries across the yard until you come.
//   INTRO     the camera finds them; he talks (in her voice, then his own); she shouts about the junction box
//   STANDOFF  you have control. He holds her and watches you; get too close and he swats you away. Close the
//             circuit: put a hand in the live junction box on the wall behind him (or hit HIM with a charged
//             hand) and the current runs down the lamp line into his raised steel hand.
//   SHOCK     every joint locks, the claw springs open, she drops, and he scrambles up the wall into the roof
//   then      she gets up and comes with you - from here on she follows you round the yard and down the lift.
// =====================================================================================
const RESCUE = {
  den: { x: 12.3, y: 0.35, z: -172.2, yaw: 2.3 },              // where he stands, facing out over the yard
  box: [12.95, 2.4, -175.86],                                    // the live junction box on the north wall
  lamp: [11.35, 5.0, -171.8],                                    // the work lamp he holds her up to
  climb: [13.35, -175.1],                                        // the corner he climbs out of
  line: [[12.95, 2.8, -175.9], [12.95, 8.88, -175.9], [12.95, 8.88, -171.8], [11.35, 8.88, -171.8], [11.35, 5.25, -171.8]]
};
const RESCUE_OBJECTIVE = 'A BETTER PLACE. The Prototype has Posie. Fire a hand into the live junction box on the wall behind him - its line runs down the lamp, right over his raised hand. Do not get too close.';
// Posie calling across the yard before you get there
const RESCUE_CALLS = [
  '(muffled, from the dark corner past the tracks) Hello? HELLO? Is someone there? Help - he has got me - !',
  '(from the far corner, by the gate) Over here! The north-east corner, past the second line! Please hurry!',
  '(a choked whisper from the dark) He is holding me up to the light like a toy in a shop window. Please... please be you.',
  '(from the corner, kicking at something) Let GO of me! ...Somebody! Down by the bench!',
  '(quietly, from the dark) I can see your light. Keep coming. ...Do not let him see you coming.'
];
// the Prototype, while you work out what to do
const RESCUE_TAUNTS = [
  'Closer, employee. Closer. ...Not THAT close.',
  'She squeaks when I squeeze. Did you know that? Of course you did. You built the squeak.',
  '(in Morsel\'s voice) Bud! Bud, help me! ...(his own) Ha. He sounds just like that, does he not?',
  'Everything you ever made, I keep. Everything you ever lost, I found first.',
  'Go on. Throw your little hands at me. I have had worse from better.'
];
const RESCUE_HINTS = [
  '(kicking) Rich - not HIM! The BOX! On the wall behind him - put a hand in it!',
  '(choking) The lamp line... it runs from the junction box straight down over his hand...',
  '(weakly) Please, Rich... the box. Behind him. On the wall.'
];

const Rescue = {
  tmp: V3.create(), tmp2: V3.create(), tmp3: V3.create(), m: M4.create(),
  scene: null, done: false, posie: 'HELD', callT: 4, callN: 0, tauntT: 6, tauntN: 0, hintT: 9, hintN: 0, swatCool: 0,
  vy: 0, fall: null, dim: [], lampL: null, sign: null, signM: null, flinchSeen: false,

  // ---------------------------------------------------------------- build (called from DeepWorks.buildYard)
  build(L) {
    const S = 6, D = RESCUE.den, Y = D.y;
    // the junction box: a grey steel case on the north wall with a hazard band; its line climbs the wall, runs
    // across the roof and drops down the lamp's chain
    L.solid(S, 12.6, 2.0, -176, 13.3, 2.8, -175.74, MAT.steel, SURFACE.METAL);
    L.geom(S, 12.6, 2.62, -175.74, 13.3, 2.7, -175.72, MAT.hazard);
    L.geom(S, 12.68, 2.08, -175.74, 12.74, 2.5, -175.73, MAT.rubber);
    L.geom(S, 12.92, 2.8, -175.98, 12.98, 8.9, -175.92, MAT.cable);
    L.geom(S, 12.92, 8.84, -175.98, 12.98, 8.9, -171.78, MAT.cable);
    L.geom(S, 11.33, 8.84, -171.84, 12.98, 8.9, -171.78, MAT.cable);
    // a barred cot with a ribbon on the rail - a cage with a ribbon on it
    const cx = 13.25, cz = -169.6;
    L.geom(S, cx - 0.35, Y + 0.29, cz - 0.55, cx + 0.35, Y + 0.35, cz + 0.55, MAT.wood);
    L.geom(S, cx - 0.29, Y + 0.35, cz - 0.49, cx + 0.29, Y + 0.43, cz + 0.49, MAT.clothCream);
    for (const [px, pz] of [[-0.33, -0.53], [0.33, -0.53], [-0.33, 0.53], [0.33, 0.53]]) L.geom(S, cx + px - 0.03, Y, cz + pz - 0.03, cx + px + 0.03, Y + 0.92, cz + pz + 0.03, MAT.wood);
    for (const y of [0.5, 0.88]) {
      for (const sx of [-0.33, 0.33]) L.geom(S, cx + sx - 0.025, Y + y - 0.025, cz - 0.53, cx + sx + 0.025, Y + y + 0.025, cz + 0.53, MAT.wood);
      for (const sz of [-0.53, 0.53]) L.geom(S, cx - 0.33, Y + y - 0.025, cz + sz - 0.025, cx + 0.33, Y + y + 0.025, cz + sz + 0.025, MAT.wood);
    }
    for (let k = -4; k <= 4; k++) for (const sx of [-0.33, 0.33]) L.builders[S].cylinder(cx + sx, cz + k * 0.11, Y + 0.5, Y + 0.88, 0.012, 6, MAT.steel);
    L.geom(S, cx - 0.36, Y + 0.8, cz + 0.12, cx - 0.33, Y + 0.96, cz + 0.28, MAT.lining);   // the ribbon
    // candles on the boards round the cot (their flames are drawn in submit)
    this.candles = [[12.2, -169.4, 0.14], [12.45, -169.05, 0.1], [11.95, -168.85, 0.18], [13.7, -170.85, 0.12], [13.45, -171.25, 0.16]];
    for (const [x, z, h] of this.candles) L.builders[S].cylinder(x, z, Y, Y + h, 0.025, 8, MAT.porcelain);
    // crayon drawings pinned along the east wall: five little figures, a house, a sun
    for (const [z, y] of [[-170.6, 1.45], [-171.3, 1.75], [-172.0, 1.4], [-172.8, 1.7]]) {
      L.geom(S, 13.98, y, z - 0.16, 13.99, y + 0.32, z + 0.16, MAT.porcelain);
      L.geom(S, 13.975, y + 0.1, z - 0.1, 13.98, y + 0.12, z + 0.09, MAT.lining);
      L.geom(S, 13.975, y + 0.18, z - 0.07, 13.98, y + 0.26, z + 0.02, MAT.paint);
    }
    // the floor of his nest: gouges where his needle fingers dragged, shreds of her navy cloak, a lost shoe
    for (const [x, z, w] of [[11.6, -170.2, 0.9], [11.9, -170.5, 0.7], [12.4, -170.1, 0.8]]) L.geom(S, x - w / 2, Y, z - 0.015, x + w / 2, Y + 0.008, z + 0.015, MAT.rubber);
    L.geom(S, 10.95, Y, -170.4, 11.25, Y + 0.012, -170.15, MAT.furBlue);
    L.geom(S, 9.3, 0, -167.3, 9.55, 0.012, -167.1, MAT.furBlue);
    L.geom(S, 12.0, Y, -173.6, 12.12, Y + 0.06, -173.38, MAT.rubber);
    // the board the sign is painted on (the lettering is a canvas, drawn in submit)
    L.geom(S, 9.75, 3.22, -176, 11.95, 3.88, -175.96, MAT.wood);
    // the lamp's own light: a dim warm pool, flickering
    this.lampL = L.light(S, RESCUE.lamp[0], RESCUE.lamp[1] - 0.25, RESCUE.lamp[2], LIGHTING.flashColor, 1.6, 5.5, 1, 'none', 0.35);
    // the yard lights over this corner are dying: dark until she is free
    this.dim.length = 0;
    for (const Lt of Level.lightEntities) if (Lt.sector === 6 && Lt !== this.lampL && Math.hypot(Lt.pos[0] - 10.5, Lt.pos[2] + 172) < 6.5) this.dim.push({ L: Lt, base: Lt.base });
  },

  // ---------------------------------------------------------------- state
  reset() {
    this.scene = null; this.done = false; this.posie = 'HELD'; this.fall = null; this.vy = 0;
    this.callT = 4; this.callN = 0; this.tauntT = 6; this.tauntN = 0; this.hintT = 9; this.hintN = 0; this.swatCool = 0; this.flinchSeen = false;
    for (const d of this.dim) d.L.base = d.base;
  },
  active() { return !!this.scene; },
  // Posie belongs to this scene for the whole of stage 5: in his fist, falling, or following you
  ownsDoll(dt) {
    if (Game.stage !== 5) return false;
    const D = Cast.doll;
    if (this.posie === 'HELD') { D.sector = -1; D.headYaw = damp(D.headYaw, 0, 4, dt); D.headPitch = damp(D.headPitch, 0.1, 4, dt); }
    else if (this.posie === 'FALL') this.updateFall(D, dt);
    else this.follow(D, dt);
    D.blink = Math.max(0, D.blink - dt * 5); if (gameRng() < dt * (this.posie === 'HELD' ? 0.3 : 0.12)) D.blink = 1;
    return true;
  },
  // where his raised claw is: Posie dangles just under it
  handPoint(out) {
    const M = Monster, cy = 2.25 + M.rise();
    return M.bodyPoint(out, 0.5, cy + 0.55 - 1.12, -1.3);
  },

  // ---------------------------------------------------------------- update (from DeepWorks.update, stage 5)
  update(dt) {
    if (Game.stage !== 5) return;
    this.swatCool -= dt;
    const b = Player.body.pos, D = RESCUE.den;
    // the corner stays dark (but for his lamp) until she is free
    const lit = this.done ? 1 : 0.12;
    for (const d of this.dim) d.L.base = d.base * lit;
    if (this.lampL) this.lampL.base = this.done ? 0.6 : 1.6 * (0.75 + 0.25 * Math.sin(Game.time * 13) * Math.sin(Game.time * 3.1));
    if (this.done || DeepWorks.broadcastLocked()) return;
    if (!this.scene) {
      // her voice across the yard
      this.callT -= dt;
      if (this.callT <= 0 && !Dialogue.busy()) { this.callT = 22; Dialogue.say('MARIGOLD', RESCUE_CALLS[this.callN++ % RESCUE_CALLS.length]); Pip.react('sonar', 2.5); }
      // close enough to see into the corner: the scene
      if (Streaming.current === 6 && Game.isGameplay() && Math.hypot(b[0] - D.x, b[2] - D.z) < 11.5 && b[0] > 1.5 && b[2] < -162) this.begin();
      return;
    }
    const Q = this.scene, t0 = Q.t; Q.t += dt;
    const at = k => t0 < k && Q.t >= k;
    if (Q.mode === 'INTRO') this.updateIntro(Q, at, dt);
    else if (Q.mode === 'STANDOFF') this.updateStandoff(Q, dt);
    else if (Q.mode === 'SHOCK') this.updateShock(Q, at, dt);
  },

  placeMonster() {
    const M = Monster, D = RESCUE.den;
    M.active = true; M.visible = true; M.inVent = false; M.boss = false; M.bossHold = true; M.airborne = false; M.cardHold = true;
    M.scripted = true; M.creeping = false; M.stunTimer = 0; M.retreatAfterStun = false; M.stunImmune = 0;
    if (M.state !== MSTATE.DORMANT) M.setState(MSTATE.DORMANT);
    V3.set(M.pos, D.x, D.y, D.z); M.yaw = D.yaw; M.lean = 0.1; M.jaw = 0; M.sector = 6;
    M.snapLegs && M.snapLegs();
  },
  begin() {
    this.scene = { mode: 'INTRO', t: 0 };
    Dialogue.clear();
    UI.showAreaTitle && UI.showAreaTitle('A BETTER PLACE');
    this.placeMonster();
    Game.invulnerable = true;
    V3.set(this.tmp, 6.8, 1.9, -165.6); V3.set(this.tmp2, 11.4, 3.0, -171.6);
    Cine.rush(this.tmp, this.tmp2, 0.9);
    sfx('screech', Monster.pos); sfx('dollTick', Monster.pos); Audio.boom && Audio.boom();
    Player.addTrauma(0.35); Pip.react('scared', 3);
    Dialogue.say('SPOOLWRIGHT', '(in Posie\'s own voice, small and sweet) Rich? Rich, is that you? ...(then his own) Hello again, employee.');
    Dialogue.say('SPOOLWRIGHT', 'Look what I found, tucked away in her little tin hut up on the platform. She was always my favourite. I am taking her somewhere better.');
    Dialogue.say('SPOOLWRIGHT', 'A better place. No shifts. No whistles. No Harlan. No one ever leaves a better place.');
    Dialogue.say('MARIGOLD', '(dangling from his fist, kicking) Rich! The junction box on the wall behind him - the lamp line runs right over his hand! USE IT!');
  },
  updateIntro(Q, at, dt) {
    const M = Monster;
    this.hold(dt);
    if (at(4.8)) { V3.set(this.tmp, 9.2, 1.6, -168.9); V3.set(this.tmp2, 11.1, 2.8, -171.8); Cine.rush(this.tmp, this.tmp2, 1.6); }
    if (at(9.6)) { V3.set(this.tmp, 8.6, 3.4, -171.2); V3.set(this.tmp2, 12.1, 2.9, -173.9); Cine.rush(this.tmp, this.tmp2, 1.0); }
    if (Q.t >= 13.2) this.toStandoff(false);
    M.jaw = Dialogue.current && Dialogue.current.speaker === 'SPOOLWRIGHT' ? Math.abs(Math.sin(Q.t * 9)) * 0.6 : 0.1;
  },
  toStandoff(skipped) {
    this.scene = { mode: 'STANDOFF', t: 0 };
    if (Cine.holding()) Cine.release(skipped ? 0.3 : 0.8);
    Game.invulnerable = false;
    this.tauntT = 7; this.hintT = skipped ? 1.5 : 11;
    UI.setObjective(RESCUE_OBJECTIVE);
    GrabPack.showHint('FIRE A HAND INTO THE JUNCTION BOX ON THE WALL BEHIND HIM');
  },
  // he holds her up to the lamp and sways; his head snaps round to watch you
  hold(dt) {
    const M = Monster, D = RESCUE.den, t = Game.time;
    M.pos[0] = D.x; M.pos[1] = D.y; M.pos[2] = D.z; M.yaw = D.yaw;
    M.lean = 0.1 + Math.sin(t * 1.3) * 0.04;
    M.armReach = damp(M.armReach || 0, 0, 4, dt);
    M.updateLook && M.updateLook(dt);
  },
  updateStandoff(Q, dt) {
    const M = Monster, b = Player.body.pos;
    this.hold(dt);
    M.jaw = Dialogue.current && Dialogue.current.speaker === 'SPOOLWRIGHT' ? Math.abs(Math.sin(Q.t * 9)) * 0.6 : damp(M.jaw, 0.1, 4, dt);
    // the circuit: a hand clamped in the junction box (or a charged hand straight into him)
    const B = RESCUE.box;
    for (const h of GrabPack.hands) {
      if (h.state === HAND.LATCHED && Math.abs(h.pos[0] - B[0]) < 0.6 && Math.abs(h.pos[1] - B[1]) < 0.65 && Math.abs(h.pos[2] - B[2]) < 0.5) { this.shock(h); return; }
    }
    if (M.retreatAfterStun) { this.shock(null); return; }
    // a plain hand off him: he barely notices
    if (M.state === MSTATE.STUNNED) {
      M.setState(MSTATE.DORMANT); M.stunTimer = 0; M.stunImmune = 0;
      if (!this.flinchSeen || gameRng() < 0.5) { Dialogue.clear(); Dialogue.say('SPOOLWRIGHT', this.flinchSeen ? '(not even looking) Again? Really?' : '(a dry, rattling laugh) Is that it? That tickled, employee. Think HARDER.'); }
      if (!this.flinchSeen) Dialogue.say('MARIGOLD', '(kicking) Not HIM, Rich - the BOX!');
      this.flinchSeen = true;
    }
    // too close: the free arm sweeps you away
    const dx = b[0] - M.pos[0], dz = b[2] - M.pos[2], d = Math.hypot(dx, dz) || 1;
    if (d < 2.5 && Math.abs(b[1] - M.pos[1]) < 2.5 && this.swatCool <= 0) {
      this.swatCool = 1.6; M.armReach = 1;
      Player.body.vel[0] = dx / d * 9; Player.body.vel[2] = dz / d * 9; Player.body.vel[1] = 3.6;
      sfx('thump', b); sfx('monsterHurt', M.pos); Player.addTrauma(0.55);
      DeepWorks.hurt(18, 'SWATTED BY THE PROTOTYPE');
      if (!Dialogue.busy()) Dialogue.say('SPOOLWRIGHT', '(swatting you away like a fly) Ah-ah. No touching the merchandise.');
    }
    // his talk, and her hints
    this.tauntT -= dt; this.hintT -= dt;
    if (this.tauntT <= 0 && !Dialogue.busy()) { this.tauntT = 10 + gameRng() * 5; Dialogue.say('SPOOLWRIGHT', RESCUE_TAUNTS[this.tauntN++ % RESCUE_TAUNTS.length]); }
    if (this.hintT <= 0 && !Dialogue.busy()) { this.hintT = 16; Dialogue.say('MARIGOLD', RESCUE_HINTS[this.hintN++ % RESCUE_HINTS.length]); if (this.hintN > 1) GrabPack.showHint('THE JUNCTION BOX - north wall, behind him, under the cable that runs to his lamp'); }
  },

  // ---------------------------------------------------------------- the circuit
  shock(h) {
    const M = Monster, B = RESCUE.box;
    this.scene = { mode: 'SHOCK', t: 0, bead: 0 };
    Dialogue.clear();
    Game.invulnerable = true;
    M.retreatAfterStun = false; M.stunTimer = 0; if (M.state !== MSTATE.DORMANT) M.setState(MSTATE.DORMANT);
    V3.set(this.tmp, B[0], B[1], B[2]);
    sfx('handHit', this.tmp); sfx('power', this.tmp);
    Particles.burst(this.tmp, 24, 'spark'); Lights.pulse(this.tmp, 0.5, 0.8, 1.0, 8, 4, 0.4, 0);
    if (h) { GrabPack.release(h, false); }
    V3.set(this.tmp, 8.6, 3.4, -171.2); V3.set(this.tmp2, 12.0, 3.6, -173.4);
    Cine.rush(this.tmp, this.tmp2, 0.45);
  },
  updateShock(Q, at, dt) {
    const M = Monster, D = RESCUE.den, t = Q.t;
    // 0 - 0.7: the current races up the wall, across the roof and down the lamp line
    Q.bead = Math.min(1, t / 0.7);
    if (t < 0.7) { this.hold(dt); return; }
    // 0.7: it jumps from the lamp into his raised steel hand
    if (at(0.7)) {
      sfx('overload', M.pos); sfx('shock', M.pos); sfx('monsterHurt', M.pos); Audio.boom && Audio.boom();
      const P = Renderer.post; P.flash = 1; P.flashTint[0] = 0.5; P.flashTint[1] = 0.8; P.flashTint[2] = 1;
      Lights.pulse(M.head, 0.5, 0.8, 1.0, 14, 7, 1.4, 0); Cine.shake = 1; Player.addTrauma(0.5);
      Dialogue.say('SPOOLWRIGHT', '(convulsing, every joint locked) GHH- GAAAHH! My HAND - no - the DOLL - !');
    }
    if (t < 2.8) {
      M.pos[0] = D.x + (gameRng() - 0.5) * 0.06; M.pos[1] = D.y; M.pos[2] = D.z; M.yaw = D.yaw;
      M.lean = Math.sin(t * 61) * 0.25; M.jaw = 1; M.lookRoll = Math.sin(t * 47) * 0.8;
      if (gameRng() < dt * 30) { V3.set(this.tmp, D.x + (gameRng() - 0.5) * 1.2, D.y + 1 + gameRng() * 2.4, D.z + (gameRng() - 0.5) * 1.2); Particles.burst(this.tmp, 5, 'spark'); }
      if (gameRng() < dt * 10) Lights.pulse(M.head, 0.5, 0.8, 1.0, 6, 5, 0.15, 0);
    }
    // 1.3: the claw springs open and she drops
    if (at(1.3)) {
      this.handPoint(this.tmp);
      M.cardHold = false;
      const Dl = Cast.doll; V3.copy(Dl.pos, this.tmp); Dl.yaw = D.yaw; Dl.sector = 6;
      this.posie = 'FALL'; this.vy = 0;
      sfx('dollTick', Dl.pos);
    }
    // 2.8: he scrambles back into the corner and up the wall into the roof
    if (at(2.8)) {
      Dialogue.say('SPOOLWRIGHT', '(smoking, hissing, backing into the dark) This was MY place. MINE. Keep her, then, employee. ...For now. I will be downstairs.');
      sfx('protoWindUp', M.pos);
      V3.set(this.tmp, 8.4, 1.5, -167.6); V3.set(this.tmp2, 12.6, 4.6, -174.4); Cine.rush(this.tmp, this.tmp2, 0.8);
    }
    if (t >= 2.8 && t < 5.0) {
      const C = RESCUE.climb, k = (t - 2.8) / 2.2, k1 = Math.min(1, k / 0.4), k2 = clamp((k - 0.4) / 0.6, 0, 1);
      M.pos[0] = lerp(D.x, C[0], k1); M.pos[2] = lerp(D.z, C[1], k1);
      M.pos[1] = D.y + k2 * k2 * 9.5;
      M.airborne = k2 > 0;
      M.yaw = D.yaw + wrapAngle(Math.atan2(-(C[0] - D.x), -(C[1] - D.z)) - D.yaw) * k1;   // turns to the wall and climbs it
      M.lean = k2 > 0 ? -0.5 : 0.6; M.jaw = 1;
      if (k2 > 0 && gameRng() < dt * 8) { V3.set(this.tmp, M.pos[0], M.pos[1] + 2, M.pos[2]); Particles.burst(this.tmp, 3, 'debris'); }
    }
    if (at(5.0)) {
      M.visible = false; M.active = false; M.bossHold = false; M.airborne = false; M.scripted = false;
      V3.set(this.tmp, RESCUE.climb[0], 8.7, RESCUE.climb[1]); Particles.burst(this.tmp, 30, 'debris');
      sfx('ventBurst', this.tmp); Player.addTrauma(0.25);
      const Dl = Cast.doll; V3.set(this.tmp, 9.5, 1.35, -169.3); V3.set(this.tmp2, Dl.pos[0], Dl.pos[1] + 0.55, Dl.pos[2]); Cine.rush(this.tmp, this.tmp2, 0.9);
      Dialogue.say('MARIGOLD', '(scrambling up off the boards, shaking) You came. ...You actually came for me.');
      Dialogue.say('MARIGOLD', 'He pulled me out of my hut up on the high platform and carried me down here like a prize. He kept calling it a better place.');
      Dialogue.say('MARIGOLD', 'Look at it, Rich. It is a cage with a ribbon on it.');
      Dialogue.say('THIMBLE', 'Posie! Sparks and all, bud - nice shot! You stick with us now, okay? Nobody goes anywhere alone this time.');
      Dialogue.say('MARIGOLD', 'Together, then. The gate needs current - the node is in the signal box by the west wall.');
    }
    if (t >= 8.2) this.finish();
  },
  finish() {
    const M = Monster, Dl = Cast.doll;
    // skipped before she fell: put her down under where his claw was
    if (this.posie === 'HELD') { M.pos[1] = RESCUE.den.y; this.handPoint(this.tmp); V3.copy(Dl.pos, this.tmp); Dl.yaw = RESCUE.den.yaw; }
    if (this.posie !== 'FOLLOW') this.landPosie(Dl);
    M.visible = false; M.active = false; M.bossHold = false; M.cardHold = false; M.airborne = false; M.scripted = false; M.boss = false;
    if (M.state !== MSTATE.DORMANT) M.setState(MSTATE.DORMANT);
    V3.set(M.pos, 0, -50, 0);
    this.scene = null; this.done = true;
    if (Cine.holding()) Cine.release(0.8);
    Game.invulnerable = false;
    DeepWorks.met = true;
    // Morsel back out at your side if he ducked into the vents
    const P = Cast.plush;
    if (P.mode === 'HIDE') { P.mode = 'FOLLOW'; P.hidden = false; Companion.trailPoint(2.4, this.tmp); V3.copy(P.pos, this.tmp); P.vy = 0; }
    P.wave = 1; Pip.react('happy', 2);
    UI.setObjective(OBJECTIVE_YARD_GATE);
    if (typeof Companion !== 'undefined') Companion.record(true);
  },
  // the skip button: jump to the end of whichever part is playing
  skip() {
    const Q = this.scene; if (!Q) return false;
    Dialogue.clear();
    if (Q.mode === 'INTRO') { this.toStandoff(true); Dialogue.say('MARIGOLD', RESCUE_HINTS[0]); return true; }
    if (Q.mode === 'SHOCK') {
      this.finish();
      Dialogue.say('MARIGOLD', 'You came for me. ...The gate needs current - the node is in the signal box by the west wall.');
      return true;
    }
    return false;
  },

  // ---------------------------------------------------------------- Posie, after
  updateFall(Dl, dt) {
    this.vy -= 12 * dt; Dl.pos[1] += this.vy * dt;
    if (Dl.pos[1] <= RESCUE.den.y) this.landPosie(Dl);
    Dl.headPitch = damp(Dl.headPitch, -0.3, 4, dt);
  },
  landPosie(Dl) {
    const D = RESCUE.den;
    // on the boards of his platform, clear of the bench
    Dl.pos[0] = clamp(Dl.pos[0], 9.4, 13.4); Dl.pos[2] = clamp(Dl.pos[2], -171.6, -168.4);
    if (Dl.pos[0] < 11.0 && Dl.pos[2] < -171.9) Dl.pos[0] = 11.0;
    Dl.pos[1] = D.y; this.vy = 0; Dl.vy = 0; Dl.sector = 6;
    if (this.posie === 'FALL') { sfx('land', Dl.pos); Particles.burst(Dl.pos, 8, 'debris'); }
    this.posie = 'FOLLOW';
  },
  // she walks with you: a few steps behind Morsel on your trail; out of sight and far behind, she catches up
  follow(Dl, dt) {
    const b = Player.body.pos;
    if (this.scene) {
      // still on her feet in the nest while the scene finishes
      Dl.headYaw = damp(Dl.headYaw, 0, 3, dt); Dl.headPitch = damp(Dl.headPitch, 0, 3, dt); Dl.sector = 6;
      return;
    }
    const target = Companion.trailPoint(4.0, this.tmp);
    const dx = target[0] - Dl.pos[0], dz = target[2] - Dl.pos[2], dist = Math.hypot(dx, dz);
    const dp = Math.hypot(b[0] - Dl.pos[0], b[2] - Dl.pos[2]);
    V3.set(this.tmp2, Dl.pos[0] - Player.eyePos[0], 0.6, Dl.pos[2] - Player.eyePos[2]);
    const seen = V3.dot(this.tmp2, Renderer.camFwd) / (Math.hypot(this.tmp2[0], this.tmp2[2]) || 1) > 0.35;
    if ((dp > 12 && !seen) || dp > 26 || Dl.fell) {
      const back = Companion.trailPoint(5.0, this.tmp2);
      V3.copy(Dl.pos, back); Dl.vy = 0; Dl.fell = false;
    } else if (dist > 0.3 && dp > 2.6) {
      const sp = Math.min(dist * 2.0, dp > 7 ? 5.8 : 3.6);
      CharPhys.move(Dl, Dl.pos, dx / dist * sp * dt, dz / dist * sp * dt, 0.28, dt);
      Dl.yaw = Dl.yaw + wrapAngle(Math.atan2(-dx, -dz) - Dl.yaw) * Math.min(1, dt * 6);
    } else {
      CharPhys.move(Dl, Dl.pos, 0, 0, 0.28, dt);
      Dl.yaw = Dl.yaw + wrapAngle(Math.atan2(-(b[0] - Dl.pos[0]), -(b[2] - Dl.pos[2])) - Dl.yaw) * Math.min(1, dt * 2.5);
    }
    CharPhys.shove(Dl, Dl.pos, 0.3, dt);
    Dl.sector = Level.sectorAt(Dl.pos[0], Dl.pos[2]);
    // she keeps looking at you
    const want = clamp(wrapAngle(Math.atan2(-(Player.eyePos[0] - Dl.pos[0]), -(Player.eyePos[2] - Dl.pos[2])) - Dl.yaw), -1.2, 1.2);
    Dl.headYaw = damp(Dl.headYaw, want, 3, dt); Dl.headPitch = damp(Dl.headPitch, -0.1, 3, dt);
  },

  // ---------------------------------------------------------------- drawing
  submit(vis) {
    if (!vis[6]) return;
    const R = RenderQueue, t = Game.time, a = this.tmp, c = this.tmp3;
    // the sign on the north wall, A BETTER PLACE painted in a careful, childish hand
    if (!this.sign && typeof Gear !== 'undefined' && Gear.canvasQuad) this.sign = Gear.canvasQuad(this.signCanvas(), 'better-place-sign', 0.15, false);
    if (this.sign) { const m = this.signM || (this.signM = M4.create()); V3.set(a, 10.85, 3.55, -175.95); basisMatrix(m, a, [-1, 0, 0], [0, 1, 0], [0, 0, -1], 2.1, 0.6, 1); AssetQueue.push(this.sign, m, false); }
    // the junction box's red pilot lamp: steady until the circuit closes
    const live = this.scene && this.scene.mode === 'SHOCK';
    const pl = R.trs('sphereLow', MAT.screen, 13.15, 2.25, -175.72, 0, 0, 0, 0.03, 0.03, 0.03, false);
    if (pl) { const k = live ? 1 + Math.abs(Math.sin(t * 40)) * 2 : 1; pl.emis[0] = 3 * k; pl.emis[1] = 0.2 * k; pl.emis[2] = 0.1 * k; }
    // the work lamp on its chain, swaying a little, with its cable alongside
    const L = RESCUE.lamp, sw = Math.sin(t * 0.9) * 0.05;
    V3.set(a, L[0], 8.88, L[2]); V3.set(c, L[0] + sw, L[1] + 0.3, L[2] + sw * 0.4);
    R.seg('cylLow', MAT.steel, a, c, 0.012);
    R.trs('cone', MAT.rustIron, c[0], c[1] - 0.12, c[2], 0, 0, 0, 0.22, 0.18, 0.22);
    for (let k = 0; k < 4; k++) R.trs('box', MAT.steel, c[0] + Math.cos(k * Math.PI / 2) * 0.1, c[1] - 0.32, c[2] + Math.sin(k * Math.PI / 2) * 0.1, k * Math.PI / 2, 0, 0, 0.012, 0.22, 0.012);
    const fl = this.done ? 0.6 : 0.75 + 0.25 * Math.sin(t * 13) * Math.sin(t * 3.1);
    const bulb = R.trs('sphereLow', MAT.screen, c[0], c[1] - 0.3, c[2], 0, 0, 0, 0.08, 0.1, 0.08, false);
    if (bulb) { bulb.emis[0] = 3.2 * fl; bulb.emis[1] = 2.2 * fl; bulb.emis[2] = 0.9 * fl; }
    // candle flames round the cot
    for (let k = 0; k < (this.candles ? this.candles.length : 0); k++) {
      const [x, z, h] = this.candles[k], f = 0.8 + 0.2 * Math.sin(t * (11 + k * 2.3) + k);
      const fm = R.trs('sphereLow', MAT.screen, x, RESCUE.den.y + h + 0.03, z, 0, 0, 0, 0.012, 0.03 * f, 0.012, false);
      if (fm) { fm.emis[0] = 3.2 * f; fm.emis[1] = 1.6 * f; fm.emis[2] = 0.3; }
    }
    const Q = this.scene;
    if (!Q || Q.mode !== 'SHOCK') return;
    // the current: a white-blue bead racing along the line, then arcs from the lamp into his hand
    const P = RESCUE.line, total = P.length - 1, u = Q.bead * total, i = Math.min(total - 1, Math.floor(u)), f = u - i;
    if (Q.t < 0.75) {
      V3.set(a, lerp(P[i][0], P[i + 1][0], f), lerp(P[i][1], P[i + 1][1], f), lerp(P[i][2], P[i + 1][2], f));
      const bd = R.trs('sphereLow', MAT.screen, a[0], a[1], a[2], 0, 0, 0, 0.09, 0.09, 0.09, false);
      if (bd) { bd.emis[0] = 5; bd.emis[1] = 8; bd.emis[2] = 10; }
      return;
    }
    if (Q.t > 2.8) return;
    const M = Monster; this.handPoint(this.tmp2); this.tmp2[1] += 1.1;
    for (let br = 0; br < 3; br++) {
      V3.set(a, c[0], c[1] - 0.35, c[2]); const N = 7;
      for (let s = 1; s <= N; s++) {
        const k = s / N, j = s === N ? 0 : 0.22 * Math.sin(k * Math.PI) * (br ? 0.7 : 1);
        V3.set(this.tmp, lerp(c[0], this.tmp2[0], k) + (gameRng() - 0.5) * j, lerp(c[1] - 0.35, this.tmp2[1], k) + (gameRng() - 0.5) * j, lerp(c[2], this.tmp2[2], k) + (gameRng() - 0.5) * j);
        const sg = R.seg('cyl', MAT.screen, a, this.tmp, br ? 0.006 : 0.013);
        if (sg) { sg.emis[0] = 1.4 * (br ? 2 : 4); sg.emis[1] = 3.3 * (br ? 2 : 4); sg.emis[2] = 4 * (br ? 2 : 4); }
        V3.copy(a, this.tmp);
      }
    }
    // and crawling over him
    if (M.visible) for (let k = 0; k < 2; k++) {
      V3.set(a, M.pos[0] + (gameRng() - 0.5) * 0.9, M.pos[1] + 1.2 + gameRng() * 2.2, M.pos[2] + (gameRng() - 0.5) * 0.9);
      V3.set(this.tmp, a[0] + (gameRng() - 0.5) * 0.6, a[1] + (gameRng() - 0.5) * 0.6, a[2] + (gameRng() - 0.5) * 0.6);
      const sg = R.seg('cyl', MAT.screen, a, this.tmp, 0.006);
      if (sg) { sg.emis[0] = 2.8; sg.emis[1] = 6.6; sg.emis[2] = 8; }
    }
  },
  signCanvas() {
    const cv = document.createElement('canvas'); cv.width = 640; cv.height = 180; const c = cv.getContext('2d');
    c.fillStyle = 'rgb(236,226,204)'; c.fillRect(0, 0, 640, 180);
    for (let i = 0; i < 900; i++) { c.fillStyle = 'rgba(120,90,60,' + (Math.random() * 0.06) + ')'; c.fillRect(Math.random() * 640, Math.random() * 180, 2 + Math.random() * 30, 1); }
    // painted letters, a different colour each, wobbling up and down like a child did them
    const word = 'A BETTER PLACE', cols = ['rgb(200,40,90)', 'rgb(240,160,48)', 'rgb(26,165,154)', 'rgb(110,70,170)'];
    // (shrunk to fit the board when the fallback font runs wide)
    const face = '"Comic Sans MS", "Chalkboard SE", "Marker Felt", sans-serif';
    c.font = 'bold 92px ' + face; c.textBaseline = 'middle';
    const fit = Math.min(92, Math.floor(92 * 560 / Math.max(1, c.measureText(word).width)));
    c.font = 'bold ' + fit + 'px ' + face;
    let x = (640 - c.measureText(word).width) / 2;
    for (let i = 0; i < word.length; i++) {
      const ch = word[i], w = c.measureText(ch).width;
      c.save(); c.translate(x + w / 2, 92 + Math.sin(i * 1.7) * 7); c.rotate(Math.sin(i * 2.3) * 0.12);
      c.fillStyle = cols[i % cols.length]; c.fillText(ch, -w / 2, 0);
      c.restore(); x += w;
    }
    c.fillStyle = 'rgba(200,40,90,0.85)'; for (const dx of [140, 330, 505]) c.fillRect(dx, 120, 5, 22 + (dx % 17));
    c.beginPath(); c.moveTo(600, 150); c.bezierCurveTo(585, 132, 570, 150, 600, 170); c.bezierCurveTo(630, 150, 615, 132, 600, 150); c.fill();
    return cv;
  }
};
